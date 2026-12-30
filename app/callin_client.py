import httpx
from .config import settings


def read_platform():
    config = settings()
    try:
        with httpx.Client(base_url=config.callin_base_url, timeout=config.http_timeout_seconds) as client:
            health = client.get("/public/health")
            health.raise_for_status()
            result = {"health": health.json()}
            if config.callin_api_key:
                agents = client.get("/public/v1/agents", headers={"x-api-key": config.callin_api_key})
                agents.raise_for_status()
                result["agents"] = agents.json()
            return result
    except (httpx.HTTPError, ValueError):
        return {"ok": False, "error": "CALLIN_UNAVAILABLE"}
