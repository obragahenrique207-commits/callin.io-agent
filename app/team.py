"""Operadores e quadro local do CallSafe Desk."""
import hashlib
import hmac
import re
import secrets
import time
from html import escape
from typing import Literal

from fastapi import APIRouter, Depends, Header, HTTPException, Query
from fastapi.responses import HTMLResponse, FileResponse
from pydantic import BaseModel, Field

from .db import connection
from .config import settings
from .observability import HEADERS, ASSETS

router = APIRouter()
TITLES = {"open": "Novo", "in_progress": "Em atendimento", "waiting": "Aguardando retorno", "resolved": "Resolvido"}


def password_hash(password, salt):
    return hashlib.scrypt(password.encode(), salt=salt, n=16384, r=8, p=1)


def add_operator(name, password):
    if not re.fullmatch(r"[\w.-]{2,40}", name) or not 12 <= len(password) <= 128:
        raise ValueError("Use nome de 2 a 40 caracteres e senha de 12 a 128.")
    salt = secrets.token_bytes(16)
    with connection() as db:
        db.execute("INSERT INTO operators VALUES (?,?,?)", (name, salt, password_hash(password, salt)))


class Login(BaseModel):
    name: str = Field(min_length=2, max_length=40)
    password: str = Field(min_length=1, max_length=128)


def digest(value):
    return hashlib.sha256(value.encode()).hexdigest()


@router.post("/team/login")
def login(data: Login):
    with connection() as db:
        row = db.execute("SELECT * FROM operators WHERE name=?", (data.name,)).fetchone()
        candidate = password_hash(data.password, row["salt"] if row else bytes(16))
        if not row or not hmac.compare_digest(candidate, row["password_hash"]):
            raise HTTPException(401, "Login inválido")
        token = secrets.token_urlsafe(32)
        db.execute("DELETE FROM team_sessions WHERE expiry<=?", (time.time(),))
        db.execute("INSERT INTO team_sessions VALUES(?,?,?)", (digest(token), row["name"], time.time()+3600))
    return {"token": token, "name": row["name"]}


def operator(authorization: str = Header(default="")):
    if authorization.startswith("Bearer "):
        with connection() as db:
            row = db.execute("SELECT name FROM team_sessions WHERE id=? AND expiry>?",
                             (digest(authorization[7:]), time.time())).fetchone()
            if row:
                return row["name"]
    raise HTTPException(401, "Entre com sua conta")


@router.post("/team/logout")
def logout(name: str = Depends(operator), authorization: str = Header()):
    with connection() as db:
        db.execute("DELETE FROM team_sessions WHERE id=?", (digest(authorization[7:]),))
    return {"ok": True}


@router.get("/team/tickets")
def tickets(page: int = Query(1, ge=1), unassigned: bool = False, name: str = Depends(operator)):
    with connection() as db:
        rows = db.execute("""SELECT t.protocol,t.service_id,t.summary,t.priority,t.status,a.owner
          FROM tickets t LEFT JOIN assignments a ON a.protocol=t.protocol
          WHERE (?=0 OR a.owner IS NULL) ORDER BY t.id DESC LIMIT 51 OFFSET ?""",
          (int(unassigned), (page-1)*50)).fetchall()
    return {"tickets": [dict(r) for r in rows[:50]], "more": len(rows)>50}


class Move(BaseModel):
    previous: Literal["open","in_progress","waiting","resolved"]
    status: Literal["in_progress","waiting","resolved"]


@router.post("/team/tickets/{protocol}")
def move(protocol: str, change: Move, name: str = Depends(operator)):
    with connection() as db:
        db.execute("BEGIN IMMEDIATE")
        row = db.execute("""SELECT t.status,a.owner FROM tickets t LEFT JOIN assignments a USING(protocol)
                            WHERE t.protocol=?""", (protocol,)).fetchone()
        if not row:
            raise HTTPException(404, "Chamado ausente")
        if row["status"] != change.previous or row["status"] == change.status:
            raise HTTPException(409, "Chamado atualizado. Recarregue o quadro.")
        if row["owner"] is None:
            if (change.previous,change.status) != ("open","in_progress"):
                raise HTTPException(409, "Assuma o chamado primeiro")
            db.execute("INSERT INTO assignments VALUES(?,?)", (protocol,name))
        elif row["owner"] != name:
            raise HTTPException(403, "Somente o responsável pode mover")
        db.execute("UPDATE tickets SET status=?, updated_at=CURRENT_TIMESTAMP WHERE protocol=?", (change.status,protocol))
        db.execute("INSERT INTO ticket_moves(protocol,actor,previous,status) VALUES(?,?,?,?)",
                   (protocol,name,change.previous,change.status))
    return {"ok": True}


def page(title, content):
    return HTMLResponse(f"""<!doctype html><html lang="pt-BR"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1"><title>{title} · CallSafe Desk</title>
    <link rel="stylesheet" href="/team/style.css"><header><b><svg width="27" height="30" viewBox="0 0 32 32" fill="none" stroke="#51bdff" stroke-width="2" aria-hidden="true"><path d="M16 2 4 7v8q0 11 12 15 12-4 12-15V7Z M8 16h5l2-5 3 10 2-5h4"/></svg>CallSafe Desk</b><nav aria-label="Principal"><a href="/">Início</a>
    <a href="/dashboard">Dashboard</a><a href="/kanban">Kanban</a></nav></header><main>{content}</main></html>""", headers=HEADERS)


@router.get("/")
def home():
    number = settings().agent_phone
    action = (f'<a class="cta" href="tel:{escape(number)}">Ligar para o agente ↗</a> <span>{escape(number)}</span>'
              if re.fullmatch(r"\+[1-9]\d{6,14}", number, re.ASCII) else '<strong class="offline">Telefone de atendimento ainda indisponível.</strong>')
    return page("Suporte", f"""<section class="hero"><div><small>SUPORTE POR VOZ · CALLIN.IO</small>
    <h1>Como podemos<br>ajudar você?</h1><p>Conte à nossa IA o que aconteceu. Ela consulta o serviço e pede sua confirmação antes de abrir um chamado.</p>{action}</div>
    <svg viewBox="0 0 420 310" aria-hidden="true" fill="none" stroke="#77cdff">
    <circle cx="210" cy="155" r="150" opacity=".16"/><circle cx="210" cy="155" r="117" opacity=".3"/>
    <circle cx="210" cy="155" r="82" fill="#0564cd" stroke="#59bcff"/>
    <path stroke-width="6" stroke-linecap="round" d="M12 151v8m13-20v32m13-46v60m13-94v128m13-88v48m13-34v20m13-52v84m13-109v134m13-83v32 M304 139v32m13-74v116m13-89v62m13-40v18m13-37v56m13-87v118m13-86v54m13-40v26m13-17v8"/>
    <path stroke="white" stroke-width="7" stroke-linecap="round" d="M166 146v18m15-34v50m15-70v90m15-67v44m15-60v76m15-56v36m15-26v16"/></svg></section>
    <h2 class="guide">Antes de ligar</h2><div class="steps">
    <article><small>01</small><h3>Identifique o serviço</h3>Informe se o problema afeta a rede, VPN, Microsoft 365 ou ERP.</article>
    <article><small>02</small><h3>Descreva o impacto</h3>Diga quem foi afetado e o que parou de funcionar. Evite compartilhar senhas.</article>
    <article><small>03</small><h3>Confirme os detalhes</h3>Revise o resumo com a IA. Se o chamado for aberto, anote o protocolo.</article></div>""")


@router.get("/kanban")
def board():
    return page("Kanban", """<small class="team-label">ÁREA DO OPERADOR</small><h1>Quadro de chamados</h1><form id="login"><h2>Entre para assumir e atualizar chamados</h2><label>Operador
    <input id="name" required autocomplete="username"></label><label>Senha
    <input id="password" type="password" required autocomplete="current-password"></label><button>Entrar</button></form>
    <p id="message" role="status"></p><section id="workspace" hidden><div class="controls">
    <label><input type="checkbox" id="free"> Somente sem responsável</label><button id="refresh">Atualizar</button>
    <button id="back">Anterior</button><button id="next">Próxima</button><button id="exit">Sair</button></div>
    <div id="columns"></div></section><script src="/team/board.js" defer></script>""")


@router.get("/team/style.css")
def style():
    return FileResponse(ASSETS/"team.css", media_type="text/css", headers=HEADERS)


@router.get("/team/board.js")
def script():
    return FileResponse(ASSETS/"board.js", media_type="text/javascript", headers=HEADERS)
