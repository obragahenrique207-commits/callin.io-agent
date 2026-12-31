import sqlite3
from contextlib import contextmanager
from pathlib import Path
from .config import settings

SCHEMA = """
CREATE TABLE IF NOT EXISTS operators(name TEXT PRIMARY KEY,salt BLOB NOT NULL,password_hash BLOB NOT NULL);
CREATE TABLE IF NOT EXISTS administrators(name TEXT PRIMARY KEY REFERENCES operators(name));
CREATE TABLE IF NOT EXISTS access_log(
 id INTEGER PRIMARY KEY,actor TEXT NOT NULL,action TEXT NOT NULL,target TEXT NOT NULL,
 created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS team_sessions(id TEXT PRIMARY KEY,name TEXT NOT NULL REFERENCES operators(name),expiry REAL NOT NULL);
CREATE TABLE IF NOT EXISTS assignments(protocol TEXT PRIMARY KEY REFERENCES tickets(protocol),owner TEXT NOT NULL REFERENCES operators(name));
CREATE TABLE IF NOT EXISTS ticket_moves(id INTEGER PRIMARY KEY,protocol TEXT NOT NULL REFERENCES tickets(protocol),actor TEXT NOT NULL REFERENCES operators(name),previous TEXT NOT NULL,status TEXT NOT NULL,created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS schema_version (version INTEGER PRIMARY KEY);
INSERT OR IGNORE INTO schema_version VALUES (1);
CREATE TABLE IF NOT EXISTS services (
 id TEXT PRIMARY KEY, name TEXT NOT NULL, aliases TEXT NOT NULL,
 status TEXT NOT NULL CHECK(status IN ('operational','degraded','outage')),
 description TEXT NOT NULL, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS ticket_drafts (
 id TEXT PRIMARY KEY, session TEXT NOT NULL, payload TEXT NOT NULL,
 expires_at REAL NOT NULL, state TEXT NOT NULL DEFAULT 'pending'
);
CREATE TABLE IF NOT EXISTS tickets (
 id INTEGER PRIMARY KEY, protocol TEXT NOT NULL UNIQUE,
 service_id TEXT NOT NULL REFERENCES services(id), summary TEXT NOT NULL,
 category TEXT NOT NULL, priority TEXT NOT NULL, status TEXT NOT NULL,
 session TEXT NOT NULL, idempotency_key TEXT NOT NULL UNIQUE,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS tickets_session ON tickets(session);
CREATE TABLE IF NOT EXISTS audit_events (
 id INTEGER PRIMARY KEY, request_id TEXT NOT NULL, operation TEXT NOT NULL,
 outcome TEXT NOT NULL, duration_ms REAL NOT NULL,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS webhook_events (
 id TEXT PRIMARY KEY, type TEXT NOT NULL, received_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 state TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS webhook_received_at ON webhook_events(received_at);
"""


@contextmanager
def connection():
    path = Path(settings().database_path)
    path.parent.mkdir(parents=True, exist_ok=True)
    db = sqlite3.connect(path, timeout=5)
    db.row_factory = sqlite3.Row
    db.execute("PRAGMA foreign_keys=ON")
    db.execute("PRAGMA busy_timeout=5000")
    try:
        with db:
            yield db
    finally:
        db.close()


def initialize():
    import json
    with connection() as db:
        db.execute("PRAGMA journal_mode=WAL")
        db.executescript(SCHEMA)
        services = [
            ("SVC-NET", "Rede Corporativa e Internet", ["rede", "internet", "wifi"], "operational"),
            ("SVC-M365", "Microsoft 365", ["teams", "outlook", "onedrive", "microsoft 365"], "degraded"),
            ("SVC-ERP", "ERP Corporativo", ["erp", "gestão"], "outage"),
            ("SVC-VPN", "Acesso Remoto VPN", ["vpn", "acesso remoto"], "operational"),
        ]
        for code, name, aliases, status in services:
            db.execute("INSERT OR IGNORE INTO services(id,name,aliases,status,description) VALUES(?,?,?,?,?)",
                       (code, name, json.dumps(aliases), status, "Serviço fictício de laboratório"))
