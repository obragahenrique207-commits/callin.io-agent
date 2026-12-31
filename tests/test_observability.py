import httpx
import pytest
from fastapi.testclient import TestClient

from app.config import settings
from app.main import app
from app.gateway import app as gateway

ADMIN = "test-admin-observability-1234567890123456"
TOOL = "test-tool-observability-1234567890123456"
TOKEN = "test-webhook-observability-1234567890123456"


@pytest.fixture
def clients(tmp_path, monkeypatch):
    monkeypatch.setenv("DATABASE_PATH", str(tmp_path / "observability.db"))
    monkeypatch.setenv("ADMIN_API_KEY", ADMIN)
    monkeypatch.setenv("TOOL_API_KEY", TOOL)
    monkeypatch.setenv("WEBHOOK_TOKEN", TOKEN)
    settings.cache_clear()
    with TestClient(app) as local, TestClient(gateway) as public:
        yield local, public
    settings.cache_clear()


def test_dashboard_local_and_authorized(clients):
    local, public = clients
    page = local.get("/dashboard")
    assert page.status_code == 200 and "Monitoramento" in page.text
    assert "frame-ancestors 'none'" in page.headers["content-security-policy"]
    assert local.get("/dashboard/assets/app.js").status_code == 200
    assert local.get("/dashboard/assets/style.css").status_code == 200
    assert local.get("/api/v1/dashboard").status_code == 401
    assert local.get("/api/v1/dashboard", headers={"Authorization": "Bearer " + TOOL}).status_code == 401
    data = local.get("/api/v1/dashboard", headers={"Authorization": "Bearer " + ADMIN}).json()
    assert len(data["services"]) == 4 and data["counts"]["tickets"] == 0
    assert public.get("/dashboard").status_code in (404, 405)
    assert public.post("/api/v1/dashboard").status_code == 404


def test_webhook_auth_dedup_and_privacy(clients):
    local, _ = clients
    path = "/events/post-call"
    body = {"call_id": "fictional-call-123", "transcript": "private test text"}
    assert local.post(path, json=body).status_code == 401
    assert local.post(path, json=body, headers={"Authorization": "Bearer " + TOOL}).status_code == 401
    headers = {"Authorization": "Bearer " + TOKEN}
    first = local.post(path, json=body, headers=headers)
    assert first.json() == {"ok": True, "duplicate": False}
    assert local.post(path, json={**body, "transcript": "changed"}, headers=headers).json()["duplicate"]
    data = local.get("/api/v1/dashboard", headers={"Authorization": "Bearer " + ADMIN}).json()
    assert data["counts"]["webhook_events"] == 1
    assert "private test text" not in str(data) and "fictional-call-123" not in str(data)


def test_webhook_invalid_and_fallback(clients):
    local, public = clients
    headers = {"Authorization": "Bearer " + TOKEN, "Content-Type": "application/json"}
    assert local.post("/events/post-call", content=b"[]", headers=headers).status_code == 422
    assert local.post("/events/post-call", content=b'{"x":NaN}', headers=headers).status_code == 422
    assert local.post("/events/post-call", content=b"x" * 32769, headers=headers).status_code == 413
    assert local.post("/events/post-call", content=b"text", headers={"Authorization": "Bearer " + TOKEN}).status_code == 415
    assert not local.post("/events/post-call", json={"status": "ended"}, headers=headers).json()["duplicate"]
    assert local.post("/events/post-call", json={"status": "ended"}, headers=headers).json()["duplicate"]
    assert public.post("/events/post-call/wrong", json={"id": "x"}).status_code == 404


def test_gateway_forwards_only_authenticated_webhook(clients, monkeypatch):
    _, public = clients
    seen = {}

    class FakeClient:
        def __init__(self, **kwargs):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *args):
            pass

        async def post(self, url, **kwargs):
            seen.update(url=url, **kwargs)
            return httpx.Response(200, json={"ok": True, "duplicate": False})

    monkeypatch.setattr("app.gateway.httpx.AsyncClient", FakeClient)
    result = public.post("/events/post-call/" + TOKEN, json={"call_id": "test-call"})
    assert result.status_code == 200
    assert seen["url"].endswith("/events/post-call")
    assert seen["headers"]["Authorization"] == "Bearer " + TOKEN
    assert public.post("/events/post-call/" + TOKEN + "?x=1", json={"id": "x"}).status_code == 404


def test_gateway_to_backend_persists_event(clients, monkeypatch):
    local, public = clients
    original_client = httpx.AsyncClient

    def internal_client(**kwargs):
        return original_client(transport=httpx.ASGITransport(app=app), **kwargs)

    monkeypatch.setattr("app.gateway.httpx.AsyncClient", internal_client)
    url = "/events/post-call/" + TOKEN
    assert public.post(url, json={"data": {"call_id": "simulated-123"}}).json()["duplicate"] is False
    assert public.post(url, json={"data": {"call_id": "simulated-123"}}).json()["duplicate"] is True
    data = local.get("/api/v1/dashboard", headers={"Authorization": "Bearer " + ADMIN}).json()
    assert data["counts"]["webhook_events"] == 1
