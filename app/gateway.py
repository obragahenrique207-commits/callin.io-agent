"""Public entry point for approved tool routes only."""
import httpx
import hmac
import time
from collections import deque
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse, Response
from .config import settings
from .webhook import read_event_body, token_matches

app = FastAPI(redirect_slashes=False, docs_url=None, redoc_url=None, openapi_url=None)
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


def within_rate_limit():
    now = time.monotonic()
    while recent_requests and recent_requests[0] < now - 60:
        recent_requests.popleft()
    if len(recent_requests) >= 120:
        return False
    recent_requests.append(now)
    return True


@app.post("/events/post-call/{token}", include_in_schema=False)
async def forward_post_call(token: str, request: Request):
    config = settings()
    expected = config.webhook_token
    if (request.url.query or len(expected) < 32 or expected in (config.tool_api_key, config.admin_api_key)
            or not token_matches(token, expected)):
        return JSONResponse({"error": "not_found"}, status_code=404)
    if not within_rate_limit():
        return JSONResponse({"error": "rate_limited"}, status_code=429)
    body = await read_event_body(request)
    try:
        async with httpx.AsyncClient(timeout=7, follow_redirects=False, trust_env=False) as client:
            result = await client.post(BACKEND + "/events/post-call", content=body,
                                       headers={"Authorization": "Bearer " + expected, "Content-Type": "application/json"})
        return Response(result.content, status_code=result.status_code, media_type="application/json")
    except httpx.HTTPError:
        return JSONResponse({"error": "backend_unavailable"}, status_code=503)


@app.post("/{path:path}")
async def forward(path: str, request: Request):
    route = "/" + path
    if route not in ALLOWED or request.url.query:
        return JSONResponse({"error": "not_found"}, status_code=404)
    authorization = request.headers.get("authorization", "")
    key = settings().tool_api_key
    if len(key) < 24 or key in (settings().admin_api_key, settings().webhook_token):
        return JSONResponse({"error": "tool_configuration_invalid"}, status_code=503)
    if not hmac.compare_digest(authorization.encode(), ("Bearer " + key).encode()):
        return JSONResponse({"error": "unauthorized"}, status_code=401)
    if not within_rate_limit():
        return JSONResponse({"error": "rate_limited"}, status_code=429)
    if request.headers.get("content-type", "").partition(";")[0].strip().lower() != "application/json":
        return JSONResponse({"error": "json_required"}, status_code=415)
    body = bytearray()
    async for chunk in request.stream():
        if len(body) + len(chunk) > 8192:
            return JSONResponse({"error": "payload_too_large"}, status_code=413)
        body.extend(chunk)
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
