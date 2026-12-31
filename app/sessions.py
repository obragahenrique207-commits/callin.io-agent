"""Sessões do console. A API de ferramentas continua independente."""
import hashlib
import hmac
import re
import secrets
import sqlite3
import time
from collections import deque
from threading import Lock
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from pydantic import BaseModel, Field

from .config import settings
from .db import connection
from .security import authorize

router = APIRouter()
TTL = 3600
attempts = deque()
attempt_lock = Lock()


class Login(BaseModel):
    name: str = Field(min_length=2, max_length=40)
    password: str = Field(min_length=1, max_length=128)


def password_hash(password, salt):
    return hashlib.scrypt(password.encode(), salt=salt, n=16384, r=8, p=1)


def add_operator(name, password, *, administrator=False, actor="local"):
    if not re.fullmatch(r"[\w.-]{2,40}", name) or not 12 <= len(password) <= 128:
        raise ValueError("Use nome de 2 a 40 caracteres e senha de 12 a 128.")
    salt = secrets.token_bytes(16)
    with connection() as db:
        db.execute("INSERT INTO operators(name,salt,password_hash) VALUES (?,?,?)",
                   (name, salt, password_hash(password, salt)))
        if administrator:
            db.execute("INSERT INTO administrators VALUES (?)", (name,))
        db.execute("INSERT INTO access_log(actor,action,target) VALUES (?,?,?)",
                   (actor, "create_admin" if administrator else "create_operator", name))


def cookie_name(request):
    if request.url.scheme == "https":
        return "__Host-callsafe"
    if settings().app_env != "development" or request.url.hostname not in ("127.0.0.1", "localhost", "::1"):
        raise HTTPException(403, "Use HTTPS ou desenvolvimento local.")
    return "callsafe_local"


def check_write(request: Request):
    cookie_name(request)
    origin = request.headers.get("origin")
    if (request.headers.get("x-callsafe") != "console" or
            (origin and origin != str(request.base_url).rstrip("/")) or
            request.headers.get("sec-fetch-site", "same-origin") != "same-origin"):
        raise HTTPException(403, "Origem inválida")


def digest(value):
    return hashlib.sha256(("console-v2:" + value).encode()).hexdigest()


def current(request: Request):
    if not request.cookies:
        return {"role": "visitor"}
    token = request.cookies.get(cookie_name(request))
    if token:
        with connection() as db:
            row = db.execute("""SELECT s.name,s.expiry,
                CASE WHEN a.name IS NULL THEN 'operator' ELSE 'admin' END AS role
                FROM team_sessions s LEFT JOIN administrators a ON a.name=s.name
                WHERE s.id=? AND s.expiry>?""", (digest(token), time.time())).fetchone()
            if row:
                return dict(row)
    return {"role": "visitor"}


def operator(request: Request):
    if request.method != "GET":
        check_write(request)
    user = current(request)
    if user["role"] == "visitor":
        raise HTTPException(401, "Entre com sua conta")
    return user["name"]


def admin(request: Request):
    if request.method != "GET":
        check_write(request)
    user = current(request)
    if user["role"] != "admin":
        raise HTTPException(401 if user["role"] == "visitor" else 403, "Acesso administrativo necessário")
    return user["name"]


def dashboard_access(request: Request):
    if "authorization" in request.headers:
        authorize(request.headers["authorization"], settings().admin_api_key)
    else:
        admin(request)


@router.get("/team/session")
def session(request: Request):
    return current(request)


@router.post("/team/login", dependencies=[Depends(check_write)])
def login(data: Login, request: Request, response: Response):
    key = cookie_name(request)
    now = time.monotonic()
    with attempt_lock:
        while attempts and attempts[0] <= now - 60:
            attempts.popleft()
        if len(attempts) >= 20:
            raise HTTPException(429, "Aguarde um minuto para tentar novamente.")
        attempts.append(now)
    with connection() as db:
        row = db.execute("SELECT * FROM operators WHERE name=?", (data.name,)).fetchone()
        candidate = password_hash(data.password, row["salt"] if row else bytes(16))
        if not row or not hmac.compare_digest(candidate, row["password_hash"]):
            raise HTTPException(401, "Login inválido")
        token = secrets.token_urlsafe(32)
        db.execute("DELETE FROM team_sessions WHERE expiry<=? OR id=?",
                   (time.time(), digest(request.cookies.get(key, ""))))
        db.execute("INSERT INTO team_sessions VALUES(?,?,?)", (digest(token), row["name"], time.time()+TTL))
    response.set_cookie(key, token, max_age=TTL, httponly=True, samesite="strict",
                        secure=request.url.scheme == "https", path="/")
    return {"name": row["name"]}


@router.post("/team/logout", dependencies=[Depends(check_write)])
def logout(request: Request, response: Response):
    key = cookie_name(request)
    with connection() as db:
        db.execute("DELETE FROM team_sessions WHERE id=?", (digest(request.cookies.get(key, "")),))
    response.delete_cookie(key, secure=request.url.scheme == "https", httponly=True, samesite="strict")
    return {"ok": True}


@router.get("/team/users")
def users(actor: str = Depends(admin)):
    with connection() as db:
        rows = db.execute("""SELECT o.name, a.name IS NOT NULL AS administrator
                             FROM operators o LEFT JOIN administrators a USING(name) ORDER BY o.name""")
        return {"users": [dict(r) for r in rows],
                "audit": [dict(r) for r in db.execute(
                    "SELECT actor,action,target,created_at FROM access_log ORDER BY id DESC LIMIT 20")],
                "moves": [dict(r) for r in db.execute(
                    "SELECT actor,protocol,previous,status,created_at FROM ticket_moves ORDER BY id DESC LIMIT 20")]}


@router.post("/team/users")
def create_user(data: Login, actor: str = Depends(admin)):
    try:
        add_operator(data.name, data.password, actor=actor)
    except ValueError as exc:
        raise HTTPException(422, str(exc)) from exc
    except sqlite3.IntegrityError as exc:
        raise HTTPException(409, "Conta existente") from exc
    return {"ok": True}


class Change(BaseModel):
    name: str
    action: Literal["operator", "admin", "revoke"]


@router.post("/team/users/access")
def change_access(data: Change, actor: str = Depends(admin)):
    if actor == data.name:
        raise HTTPException(403, "Use outra conta administrativa.")
    with connection() as db:
        db.execute("BEGIN IMMEDIATE")
        if not db.execute("SELECT 1 FROM administrators WHERE name=?", (actor,)).fetchone():
            raise HTTPException(403)
        if not db.execute("SELECT 1 FROM operators WHERE name=?", (data.name,)).fetchone():
            raise HTTPException(404)
        if data.action == "admin":
            db.execute("INSERT OR IGNORE INTO administrators VALUES (?)", (data.name,))
        elif data.action == "operator":
            db.execute("DELETE FROM administrators WHERE name=?", (data.name,))
        db.execute("DELETE FROM team_sessions WHERE name=?", (data.name,))
        db.execute("INSERT INTO access_log(actor,action,target) VALUES (?,?,?)", (actor, data.action, data.name))
    return {"ok": True}
