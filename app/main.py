import json
import logging
import re
import sqlite3
import time
import unicodedata
import uuid
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from .config import settings
from .db import connection, initialize
from .schemas import Confirm, Escalate, Incident, Prepare, ServiceQuery, TicketQuery
from .security import admin_access, tool_access
from .observability import router as observability_router

logger = logging.getLogger("callsafe")


@asynccontextmanager
async def lifespan(app):
    config = settings()
    if config.app_env == "production" and (
        len(config.tool_api_key) < 24 or len(config.admin_api_key) < 24
        or config.tool_api_key == config.admin_api_key
    ):
        raise RuntimeError("Configure duas credenciais distintas de pelo menos 24 caracteres.")
    if config.webhook_token and (len(config.webhook_token) < 32 or config.webhook_token in
                                 (config.tool_api_key, config.admin_api_key)):
        raise RuntimeError("Configure WEBHOOK_TOKEN distinto e com pelo menos 32 caracteres.")
    initialize()
    yield


app = FastAPI(title="CallSafe Desk Lab", lifespan=lifespan)
from .team import router as team_router
app.include_router(team_router)
app.include_router(observability_router)


@app.exception_handler(RequestValidationError)
async def invalid_request(request, exc):
    return JSONResponse(status_code=422, content={"ok": False, "error": {"code": "INVALID_INPUT"}})


@app.middleware("http")
async def audit(request: Request, call_next):
    started = time.perf_counter()
    request_id = str(uuid.uuid4())
    outcome = "error"
    try:
        response = await call_next(request)
        outcome = str(response.status_code)
        response.headers["Cache-Control"] = "no-store"
        response.headers["X-Request-ID"] = request_id
        return response
    finally:
        route = request.scope.get("route")
        operation = getattr(route, "path", "unknown")
        duration = (time.perf_counter() - started) * 1000
        logger.info(json.dumps({"request_id": request_id, "operation": operation,
                                "outcome": outcome, "duration_ms": round(duration, 2)}))
        try:
            with connection() as db:
                db.execute("INSERT INTO audit_events(request_id,operation,outcome,duration_ms) VALUES(?,?,?,?)",
                           (request_id, operation, outcome, duration))
        except sqlite3.Error:
            logger.error("audit_database_unavailable")


@app.exception_handler(sqlite3.Error)
async def database_error(request, exc):
    from fastapi.responses import JSONResponse
    return JSONResponse(status_code=503, content={"ok": False, "error": {"code": "DATABASE_UNAVAILABLE"}})


def normalize(value):
    return "".join(c for c in unicodedata.normalize("NFKD", value.lower())
                   if not unicodedata.combining(c)).strip()


def service_record(db, service_id):
    row = db.execute("SELECT * FROM services WHERE id=?", (service_id,)).fetchone()
    if not row:
        raise HTTPException(404, "Serviço não cadastrado")
    return row


def clean_summary(value):
    value = re.sub(r"(?i)(senha|password|token|api[_ -]?key|código mfa)\s*[:=]\s*\S+", "[redigido]", value)
    value = re.sub(r"[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}", "[email]", value)
    return re.sub(r"\b\d{6,}\b", "[número]", value)


def classify(incident):
    if incident.security_suspected:
        return "seguranca", "P1", "Encaminhar imediatamente à equipe de segurança."
    if incident.impact == "unknown" or incident.scope == "unknown" or incident.workaround == "unknown":
        return "triagem", None, "Confirme abrangência, impacto e alternativa disponível."
    if incident.impact == "critical" and incident.workaround == "unavailable":
        return "incidente", "P1", "Encaminhar à equipe humana."
    if incident.impact in ("critical", "significant") and incident.scope in ("department", "company") and incident.workaround == "unavailable":
        return "incidente", "P2", "Registrar impacto e encaminhar à equipe."
    if incident.impact == "low":
        return "orientacao", "P4", "Oferecer orientação aprovada."
    return "incidente", "P3", "Registrar para acompanhamento."


@app.get("/health")
def health():
    return {"ok": True}


@app.get("/ready")
def ready():
    with connection() as db:
        db.execute("SELECT version FROM schema_version LIMIT 1").fetchone()
    return {"ok": True}


tools = [Depends(tool_access)]
admin = [Depends(admin_access)]


@app.post("/api/v1/tools/check-service", dependencies=tools)
def check_service(query: ServiceQuery):
    with connection() as db:
        rows = db.execute("SELECT * FROM services").fetchall()
    matches = [r for r in rows if normalize(query.service_name) in
               {normalize(r["id"]), normalize(r["name"]), *(normalize(a) for a in json.loads(r["aliases"]))}]
    if not matches:
        raise HTTPException(404, "SERVICE_NOT_FOUND")
    if len(matches) > 1:
        return {"ok": False, "code": "AMBIGUOUS", "candidates": [r["id"] for r in matches]}
    row = matches[0]
    return {"ok": True, "verified": True, "service_id": row["id"],
            "status": row["status"], "updated_at": row["updated_at"]}


@app.post("/api/v1/tools/classify-incident", dependencies=tools)
def classify_incident(incident: Incident):
    with connection() as db:
        service_record(db, incident.service_id)
    category, priority, guidance = classify(incident)
    return {"ok": priority is not None, "category": category, "priority": priority, "guidance": guidance}


@app.post("/api/v1/tools/prepare-ticket", dependencies=tools)
def prepare_ticket(data: Prepare):
    with connection() as db:
        service_record(db, data.service_id)
        category, priority, guidance = classify(data)
        if priority is None:
            raise HTTPException(422, guidance)
        payload = data.model_dump()
        payload["summary"] = clean_summary(data.summary)
        payload.update(category=category, priority=priority)
        draft_id = str(uuid.uuid4())
        db.execute("BEGIN IMMEDIATE")
        db.execute("UPDATE ticket_drafts SET state='superseded' WHERE session=? AND state='pending'",
                   (data.session,))
        db.execute("INSERT INTO ticket_drafts(id,session,payload,expires_at) VALUES(?,?,?,?)",
                   (draft_id, data.session, json.dumps(payload), time.time() + 300))
    return {"ok": True, "draft_id": draft_id, "summary": payload, "expires_in": 300}


@app.post("/api/v1/tools/confirm-ticket", dependencies=tools)
def confirm_ticket(data: Confirm):
    if not data.confirmed:
        raise HTTPException(409, "Confirmação explícita necessária")
    with connection() as db:
        db.execute("BEGIN IMMEDIATE")
        draft = db.execute("SELECT * FROM ticket_drafts WHERE id=? AND session=?",
                           (data.draft_id, data.session)).fetchone()
        if not draft:
            raise HTTPException(404, "Rascunho não encontrado para a sessão")
        existing = db.execute("SELECT protocol FROM tickets WHERE idempotency_key=?", (data.draft_id,)).fetchone()
        if existing:
            return {"ok": True, "protocol": existing["protocol"], "replayed": True}
        if draft["expires_at"] < time.time() or draft["state"] != "pending":
            raise HTTPException(409, "Rascunho expirado ou inválido")
        payload = json.loads(draft["payload"])
        protocol = "CS-" + uuid.uuid4().hex
        db.execute("""INSERT INTO tickets(protocol,service_id,summary,category,priority,status,session,idempotency_key)
                      VALUES(?,?,?,?,?,'open',?,?)""",
                   (protocol, payload["service_id"], payload["summary"], payload["category"],
                    payload["priority"], data.session, data.draft_id))
        db.execute("UPDATE ticket_drafts SET state='confirmed' WHERE id=?", (data.draft_id,))
    return {"ok": True, "protocol": protocol, "replayed": False}


@app.post("/api/v1/tools/check-ticket", dependencies=tools)
def check_ticket(data: TicketQuery):
    with connection() as db:
        row = db.execute("SELECT protocol,status,priority FROM tickets WHERE protocol=? AND session=?",
                         (data.protocol, data.session)).fetchone()
    if not row:
        raise HTTPException(404, "Chamado não encontrado")
    return {"ok": True, **dict(row)}


@app.post("/api/v1/tools/escalate", dependencies=tools)
def escalate(data: Escalate):
    return {"ok": True, "recommendation": "Encaminhar para atendimento humano", "transferred": False}


@app.get("/api/v1/services", dependencies=admin)
def services():
    with connection() as db:
        return [dict(r) for r in db.execute("SELECT * FROM services")]


@app.get("/api/v1/tickets/{protocol}", dependencies=admin)
def ticket(protocol: str):
    with connection() as db:
        row = db.execute("SELECT protocol,service_id,category,priority,status FROM tickets WHERE protocol=?",
                         (protocol,)).fetchone()
    if not row:
        raise HTTPException(404, "Chamado não encontrado")
    return dict(row)


@app.get("/api/v1/metrics", dependencies=admin)
def metrics():
    with connection() as db:
        durations = [r[0] for r in db.execute("SELECT duration_ms FROM audit_events ORDER BY duration_ms")]
        errors = db.execute("SELECT count(*) FROM audit_events WHERE outcome NOT LIKE '2%'").fetchone()[0]
        count = db.execute("SELECT count(*) FROM tickets").fetchone()[0]
    import math
    return {"requests": len(durations), "errors": errors, "tickets": count,
            "p95_ms": durations[math.ceil(len(durations) * .95) - 1] if durations else None}
