import os
import secrets
from fastapi.testclient import TestClient

os.environ.setdefault("TOOL_API_KEY", secrets.token_hex(32))
os.environ.setdefault("ADMIN_API_KEY", secrets.token_hex(32))
from app.config import settings
from app.main import app

with TestClient(app) as client:
    headers = {"Authorization": "Bearer " + settings().tool_api_key}
    incident = {"service_id": "SVC-ERP", "summary": "Faturamento indisponível",
                "scope": "department", "impact": "significant", "workaround": "unavailable"}
    status = client.post("/api/v1/tools/check-service", json={"service_name": "ERP"}, headers=headers)
    status.raise_for_status()
    draft = client.post("/api/v1/tools/prepare-ticket", json={**incident, "session": "lab-session-001"}, headers=headers)
    draft.raise_for_status()
    result = client.post("/api/v1/tools/confirm-ticket",
                         json={"draft_id": draft.json()["draft_id"], "session": "lab-session-001", "confirmed": True},
                         headers=headers)
    result.raise_for_status()
    print("Simulação local:", status.json()["status"], result.json()["protocol"])
