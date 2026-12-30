import os
from concurrent.futures import ThreadPoolExecutor

import pytest
from fastapi.testclient import TestClient

os.environ["TOOL_API_KEY"] = "test-tool-key-12345678901234567890"
os.environ["ADMIN_API_KEY"] = "test-admin-key-12345678901234567890"

from app.config import settings
from app.main import app

TOOL = {"Authorization": "Bearer " + os.environ["TOOL_API_KEY"]}
ADMIN = {"Authorization": "Bearer " + os.environ["ADMIN_API_KEY"]}
INCIDENT = {"service_id": "SVC-ERP", "summary": "Faturamento bloqueado",
            "scope": "department", "impact": "significant", "workaround": "unavailable"}


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("DATABASE_PATH", str(tmp_path / "test.db"))
    settings.cache_clear()
    with TestClient(app) as test_client:
        yield test_client
    settings.cache_clear()


def test_health_and_access(client):
    assert client.get("/health").status_code == 200
    assert client.get("/ready").status_code == 200
    assert client.post("/api/v1/tools/check-service", json={"service_name": "ERP"}).status_code == 401
    assert client.get("/api/v1/services", headers=TOOL).status_code == 401
    assert client.get("/api/v1/services", headers=ADMIN).status_code == 200


def test_catalog_and_validation(client):
    url = "/api/v1/tools/check-service"
    assert client.post(url, json={"service_name": "ERP"}, headers=TOOL).json()["status"] == "outage"
    assert client.post(url, json={"service_name": "inexistente"}, headers=TOOL).status_code == 404
    assert client.post(url, json={"service_name": "", "extra": 1}, headers=TOOL).status_code == 422


def test_classification(client):
    url = "/api/v1/tools/classify-incident"
    assert client.post(url, json=INCIDENT, headers=TOOL).json()["priority"] == "P2"
    assert client.post(url, json={**INCIDENT, "security_suspected": True}, headers=TOOL).json()["priority"] == "P1"
    assert client.post(url, json={**INCIDENT, "scope": "unknown"}, headers=TOOL).json()["priority"] is None


def test_confirmation_and_concurrency(client):
    session = "lab-session-001"
    response = client.post("/api/v1/tools/prepare-ticket", json={**INCIDENT, "session": session}, headers=TOOL)
    draft = response.json()["draft_id"]
    assert client.get("/api/v1/metrics", headers=ADMIN).json()["tickets"] == 0
    url = "/api/v1/tools/confirm-ticket"
    body = {"draft_id": draft, "session": session, "confirmed": True}
    assert client.post(url, json={**body, "confirmed": False}, headers=TOOL).status_code == 409
    assert client.post(url, json={**body, "session": "another-session"}, headers=TOOL).status_code == 404
    with ThreadPoolExecutor(max_workers=4) as pool:
        results = list(pool.map(lambda _: client.post(url, json=body, headers=TOOL), range(4)))
    assert all(r.status_code == 200 for r in results)
    protocols = {r.json()["protocol"] for r in results}
    assert len(protocols) == 1
    protocol = protocols.pop()
    assert client.post("/api/v1/tools/check-ticket", json={"protocol": protocol, "session": session}, headers=TOOL).status_code == 200
    assert client.post("/api/v1/tools/check-ticket", json={"protocol": protocol, "session": "other-session"}, headers=TOOL).status_code == 404
    assert client.get("/api/v1/metrics", headers=ADMIN).json()["tickets"] == 1


def test_expired_draft(client):
    from app.db import connection
    draft = client.post("/api/v1/tools/prepare-ticket", json={**INCIDENT, "session": "lab-session-001"}, headers=TOOL).json()
    with connection() as db:
        db.execute("UPDATE ticket_drafts SET expires_at=0 WHERE id=?", (draft["draft_id"],))
    result = client.post("/api/v1/tools/confirm-ticket",
                         json={"draft_id": draft["draft_id"], "session": "lab-session-001", "confirmed": True}, headers=TOOL)
    assert result.status_code == 409


def test_ambiguous_and_revised_draft(client):
    from app.db import connection
    with connection() as db:
        db.execute("UPDATE services SET aliases=? WHERE id IN (?,?)",
                   ('["sistema"]', "SVC-ERP", "SVC-M365"))
    result = client.post("/api/v1/tools/check-service", json={"service_name": "sistema"}, headers=TOOL)
    assert result.json()["code"] == "AMBIGUOUS"
    body = {**INCIDENT, "session": "lab-session-001"}
    first = client.post("/api/v1/tools/prepare-ticket", json=body, headers=TOOL).json()
    client.post("/api/v1/tools/prepare-ticket", json={**body, "impact": "critical"}, headers=TOOL)
    result = client.post("/api/v1/tools/confirm-ticket", headers=TOOL,
                         json={"draft_id": first["draft_id"], "session": body["session"], "confirmed": True})
    assert result.status_code == 409


def test_database_failure_and_redaction(client, monkeypatch):
    import sqlite3
    import app.main as main
    invalid = client.post("/api/v1/tools/check-service", headers=TOOL,
                          json={"service_name": "", "token": "sensitive-value"})
    assert "sensitive-value" not in invalid.text
    def unavailable():
        raise sqlite3.OperationalError("unavailable")
    monkeypatch.setattr(main, "connection", unavailable)
    result = client.post("/api/v1/tools/check-service", json={"service_name": "ERP"}, headers=TOOL)
    assert result.status_code == 503


def test_callin_timeout(monkeypatch):
    import httpx
    from app.callin_client import read_platform
    def timeout(*args, **kwargs):
        raise httpx.ConnectTimeout("timeout")
    monkeypatch.setattr(httpx, "Client", timeout)
    assert read_platform()["error"] == "CALLIN_UNAVAILABLE"
