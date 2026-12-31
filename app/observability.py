"""Dashboard administrativo local e receptor autenticado de pós-chamada."""
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import FileResponse

from .config import settings
from .db import connection
from .security import authorize
from .sessions import dashboard_access
from .webhook import event_fingerprint, read_event_body

router = APIRouter()
ASSETS = Path(__file__).parent
HEADERS = {
    "Cache-Control": "no-store",
    "Content-Security-Policy": "default-src 'self'; script-src 'self'; style-src 'self'; "
                               "connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
}


@router.get("/dashboard", include_in_schema=False)
def dashboard_page():
    return FileResponse(ASSETS / "dashboard.html", media_type="text/html", headers=HEADERS)


@router.get("/dashboard/assets/app.js", include_in_schema=False)
def dashboard_script():
    return FileResponse(ASSETS / "dashboard.js", media_type="text/javascript", headers=HEADERS)


@router.get("/dashboard/assets/style.css", include_in_schema=False)
def dashboard_style():
    return FileResponse(ASSETS / "dashboard.css", media_type="text/css", headers=HEADERS)


@router.get("/api/v1/dashboard", dependencies=[Depends(dashboard_access)])
def dashboard_data():
    with connection() as db:
        services = [dict(r) for r in db.execute("SELECT id,name,status,updated_at FROM services ORDER BY id")]
        tickets = [dict(r) for r in db.execute(
            "SELECT protocol,service_id,priority,status,created_at FROM tickets ORDER BY id DESC LIMIT 50")]
        events = [dict(r) for r in db.execute(
            "SELECT type,state,received_at FROM webhook_events ORDER BY received_at DESC, id DESC LIMIT 50")]
        counts = {name: db.execute(f"SELECT count(*) FROM {name}").fetchone()[0]
                  for name in ("tickets", "webhook_events", "audit_events")}
        errors = db.execute("SELECT count(*) FROM audit_events WHERE outcome NOT LIKE '2%'").fetchone()[0]
    return {"counts": {**counts, "errors": errors}, "services": services, "tickets": tickets, "events": events}


@router.post("/events/post-call")
async def post_call(request: Request):
    token = settings().webhook_token
    if not token:
        raise HTTPException(404, "Webhook desabilitado")
    authorize(request.headers.get("authorization"), token)
    fingerprint = event_fingerprint(await read_event_body(request))
    with connection() as db:
        result = db.execute("INSERT OR IGNORE INTO webhook_events(id,type,state) VALUES(?,'post_call','received')",
                            (fingerprint,))
        duplicate = result.rowcount == 0
    return {"ok": True, "duplicate": duplicate}


@router.get("/dashboard/assets/motion.js", include_in_schema=False)
def motion_script():
    return FileResponse(ASSETS / "motion.js", media_type="text/javascript", headers=HEADERS)
