"""Public entry point for approved tool routes only."""
import httpx
import hmac
import time
from collections import deque
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse, Response
from .config import settings

app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
ALLOWED = {
    "/api/v1/tools/check-service",
    "/api/v1/tools/classify-incident",
    "/api/v1/tools/prepare-ticket",
    "/api/v1/tools/confirm-ticket",
    "/api/v1/tools/check-ticket",
    "/api/v1/tools/escalate",
}
BACKEND = "http://127.0.0.1:8000"
recent_requests = deque()


@app.post("/{path:path}")
async def forward(path: str, request: Request):
    route = "/" + path
    if route not in ALLOWED or request.url.query:
        return JSONResponse({"error": "not_found"}, status_code=404)
    authorization = request.headers.get("authorization", "")
    key = settings().tool_api_key
    if not key or not hmac.compare_digest(authorization.encode(), ("Bearer " + key).encode()):
        return JSONResponse({"error": "unauthorized"}, status_code=401)
    now = time.monotonic()
    while recent_requests and recent_requests[0] < now - 60:
        recent_requests.popleft()
    if len(recent_requests) >= 120:
        return JSONResponse({"error": "rate_limited"}, status_code=429)
    recent_requests.append(now)
    body = bytearray()
    async for chunk in request.stream():
        body.extend(chunk)
        if len(body) > 8192:
            return JSONResponse({"error": "payload_too_large"}, status_code=413)
    try:
        async with httpx.AsyncClient(timeout=7, follow_redirects=False, trust_env=False) as client:
            result = await client.post(
                BACKEND + route,
                content=bytes(body),
                headers={"Authorization": authorization, "Content-Type": "application/json"},
            )
        return Response(result.content, status_code=result.status_code, media_type="application/json")
    except httpx.HTTPError:
        return JSONResponse({"error": "backend_unavailable"}, status_code=503)
