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


def page(title, content, active="home"):
    def nav_cls(item):
        return "nav-link active" if active == item else "nav-link"

    return HTMLResponse(f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1"><title>{title} · CallSafe Desk</title>
    <link rel="stylesheet" href="/dashboard/assets/style.css"><script src="/team/board.js" defer></script><script src="/dashboard/assets/motion.js" defer></script></head>
    <body data-page="{active}"><div class="shell"><aside class="sidebar" aria-label="Barra lateral">
    <a href="/" class="brand"><span class="mark" aria-hidden="true">
      <svg viewBox="0 0 32 32" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M16 3L5 7.5v7.5c0 7.1 4.7 13.5 11 15 6.3-1.5 11-7.9 11-15V7.5L16 3z"/>
        <path d="M11 16h2l1.5-3.5 3 7 1.5-3.5h2"/>
      </svg></span>
      <div class="brand-text"><strong>CallSafe Desk</strong><small>Suporte por voz • Callin.io</small></div></a>
    <div class="navlabel">SISTEMA CALLSAFE</div>
    <nav aria-label="Navegação principal" id="sidebar-nav">
      <a href="/" class="{nav_cls('home')}" data-nav="home">
        <svg class="nav-icon" viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 9.5L10 4l6.5 5.5V16a1 1 0 0 1-1 1h-3.5v-4.5h-4V17H4.5a1 1 0 0 1-1-1V9.5z"/></svg>
        <span>Início &amp; Voz</span></a>
      <a href="/dashboard" class="{nav_cls('dashboard')}" data-nav="dashboard">
        <svg class="nav-icon" viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="6" height="6" rx="1.5"/><rect x="11" y="3" width="6" height="6" rx="1.5"/><rect x="3" y="11" width="6" height="6" rx="1.5"/><rect x="11" y="11" width="6" height="6" rx="1.5"/></svg>
        <span>Monitoramento</span></a>
      <a href="/kanban" class="{nav_cls('kanban')}" data-nav="kanban">
        <svg class="nav-icon" viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="4" height="12" rx="1"/><rect x="8" y="4" width="4" height="9" rx="1"/><rect x="13" y="4" width="4" height="11" rx="1"/></svg>
        <span>Quadro Kanban</span></a>
    </nav>
    <div class="sidefoot"><a href="/" class="side-cta" id="side-voice-cta">Atendimento por voz →</a>
    <div class="env-pill"><span class="dot" aria-hidden="true"></span><span>Ambiente local seguro</span></div>
    <p class="sidefoot-note">Console único de atendimento, triagem e operação.</p></div>
    </aside><main>{content}</main></div></body></html>""", headers=HEADERS)


@router.get("/")
def home():
    number = settings().agent_phone
    action = (f'<div class="hero-actions"><a class="cta" id="call-cta" href="tel:{escape(number)}">Ligar para o agente · {escape(number)}</a>'
              f'<a class="cta-secondary" id="open-kanban-cta" href="/kanban">Abrir quadro Kanban</a>'
              f'<a class="cta-secondary" id="open-dash-cta" href="/dashboard">Ver monitoramento</a></div>'
              if re.fullmatch(r"\+[1-9]\d{6,14}", number, re.ASCII)
              else '<p class="hero-unavailable" id="phone-unavailable">Telefone de atendimento ainda indisponível.</p>'
                   '<div class="hero-actions"><a class="cta" id="open-kanban-cta" href="/kanban">Abrir quadro Kanban</a>'
                   '<a class="cta-secondary" id="open-dash-cta" href="/dashboard">Ver monitoramento</a></div>')
    return page("Suporte", f"""<header class="page-header"><div class="header-copy">
    <div class="eyebrow" id="home-eyebrow">OPERAÇÕES / ATENDIMENTO POR VOZ</div>
    <h1 id="home-title">Central CallSafe Desk</h1>
    <p class="subtitle" id="home-subtitle">Canal unificado de suporte por voz, monitoramento e resposta rápida a incidentes.</p></div>
    <div class="header-actions"><div id="lang-switch" class="lang-switch" role="group" aria-label="Idioma / Language">
    <button type="button" class="lang-btn is-active" data-lang="pt">PT</button>
    <button type="button" class="lang-btn" data-lang="en">EN</button>
    <button type="button" class="lang-btn" data-lang="it">IT</button></div></div></header>
    <section class="hero"><div><span class="hero-badge" id="hero-badge">SUPORTE POR VOZ · CALLIN.IO</span>
    <h2 id="hero-heading">Como podemos ajudar você?</h2><p id="hero-copy">Conte à nossa IA o que aconteceu. Ela consulta o serviço e pede sua confirmação antes de abrir um chamado.</p>{action}</div>
    <svg class="hero-art" viewBox="0 0 420 310" aria-hidden="true" fill="none" stroke="#38bdf8">
    <circle cx="210" cy="155" r="150" opacity=".22"/><circle cx="210" cy="155" r="117" opacity=".38"/>
    <circle cx="210" cy="155" r="82" fill="#0099ff" stroke="#7dd3fc"/>
    <path stroke-width="6" stroke-linecap="round" d="M12 151v8m13-20v32m13-46v60m13-94v128m13-88v48m13-34v20m13-52v84m13-109v134m13-83v32 M304 139v32m13-74v116m13-89v62m13-40v18m13-37v56m13-87v118m13-86v54m13-40v26m13-17v8"/>
    <path stroke="white" stroke-width="7" stroke-linecap="round" d="M166 146v18m15-34v50m15-70v90m15-67v44m15-60v76m15-56v36m15-26v16"/></svg></section>
    <section class="home-grid" aria-label="Módulos e orientações">
      <article class="guide-card" data-step="01"><span class="guide-step">01</span><h3>Identifique o serviço</h3><p>Informe se o problema afeta a rede, VPN, Microsoft 365 ou ERP.</p></article>
      <article class="guide-card" data-step="02"><span class="guide-step">02</span><h3>Descreva o impacto</h3><p>Diga quem foi afetado e o que parou de funcionar. Evite compartilhar senhas.</p></article>
      <article class="guide-card" data-step="03"><span class="guide-step">03</span><h3>Confirme e acompanhe</h3><p>Revise o resumo com a IA e acompanhe o protocolo no <a href="/kanban">Kanban</a> ou no <a href="/dashboard">Monitoramento</a>.</p></article>
    </section>""", active="home")


@router.get("/kanban")
def board():
    return page("Kanban", """<header class="page-header"><div class="header-copy">
    <div class="eyebrow" id="kanban-eyebrow">OPERAÇÕES / RESPOSTA A INCIDENTES</div>
    <h1 id="kanban-title">Quadro de chamados</h1>
    <p class="subtitle" id="kanban-subtitle">Assuma, priorize e mitigue incidentes abertos pelo atendimento por voz.</p></div>
    <div class="header-actions"><div id="lang-switch" class="lang-switch" role="group" aria-label="Idioma / Language">
    <button type="button" class="lang-btn is-active" data-lang="pt">PT</button>
    <button type="button" class="lang-btn" data-lang="en">EN</button>
    <button type="button" class="lang-btn" data-lang="it">IT</button></div></div></header>
    <section class="access" id="kanban-access"><div class="access-info"><div class="access-icon" aria-hidden="true">
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
    <path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg></div>
    <div><h2 id="kanban-auth-title">Acesso do operador</h2>
    <p id="kanban-auth-desc">Entre com sua conta local para assumir e mover chamados no quadro.</p></div></div>
    <form id="login" class="login-form"><label>Operador
    <input id="name" required autocomplete="username"></label><label>Senha
    <input id="password" type="password" required autocomplete="current-password"></label><button class="primary">Entrar</button></form></section>
    <p id="message" role="status"></p><section id="workspace" hidden>
    <div id="board-kpis" class="cards"></div>
    <div class="controls">
    <label><input type="checkbox" id="free"> Somente sem responsável</label><button id="refresh" class="btn-secondary">Atualizar</button>
    <button id="back" class="btn-secondary">Anterior</button><button id="next" class="btn-secondary">Próxima</button><button id="exit" class="btn-danger">Sair</button></div>
    <div id="columns"></div></section>""", active="kanban")


@router.get("/team/style.css")
def style():
    return FileResponse(ASSETS/"dashboard.css", media_type="text/css", headers=HEADERS)


@router.get("/team/board.js")
def script():
    return FileResponse(ASSETS/"board.js", media_type="text/javascript", headers=HEADERS)
