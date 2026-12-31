from fastapi.testclient import TestClient
from app.config import settings
from app.gateway import app


def test_tool_boundary(monkeypatch):
    key = "isolated-tool-test-key-123456789"
    monkeypatch.setenv("TOOL_API_KEY", key)
    monkeypatch.setenv("ADMIN_API_KEY", key)
    settings.cache_clear()
    try:
        with TestClient(app) as gateway:
            path = "/api/v1/tools/check-service"
            auth = {"Authorization": "Bearer " + key}
            assert gateway.post(path, headers=auth, json={}).status_code == 503
            monkeypatch.setenv("ADMIN_API_KEY", "isolated-admin")
            settings.cache_clear()
            assert gateway.post(path, headers=auth, content="text").status_code == 415
            assert gateway.post(path, headers=auth, json={"text": "x" * 8200}).status_code == 413
            assert gateway.post("/dashboard", headers=auth).status_code == 404
    finally:
        settings.cache_clear()
