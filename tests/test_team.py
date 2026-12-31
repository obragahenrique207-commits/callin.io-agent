from concurrent.futures import ThreadPoolExecutor
from fastapi.testclient import TestClient
from app.main import app
from app.config import settings
from app.team import add_operator
from app.db import connection, initialize


def test_board_flow(tmp_path, monkeypatch):
    monkeypatch.setenv("DATABASE_PATH", str(tmp_path/"board.db"))
    monkeypatch.setenv("AGENT_PHONE", "+15550100001")
    settings.cache_clear()
    try:
        with TestClient(app, base_url="https://console.test", headers={"X-CallSafe":"console"}) as c:
            assert "tel:+15550100001" in c.get("/").text
            assert c.get("/team/tickets").status_code == 401
            assert c.get("/kanban").status_code == 200
            accounts = []
            for name in ("ana","bia"):
                add_operator(name,"senha-ficticia-lab")
                r=c.post("/team/login",json={"name":name,"password":"senha-ficticia-lab"})
                assert r.status_code == 200 and "token" not in r.json()
                accounts.append({"Cookie":"__Host-callsafe="+r.cookies["__Host-callsafe"]})
                c.cookies.clear()
            assert c.post("/team/login",json={"name":"ana","password":"errada"}).status_code == 401
            with connection() as db:
                db.execute("INSERT INTO tickets(protocol,service_id,summary,category,priority,status,session,idempotency_key) VALUES('CS-demo','SVC-ERP','Fictício','incidente','P2','open','sessao-lab','rascunho-lab')")
            initialize()
            assert c.get("/team/tickets?unassigned=true",headers=accounts[0]).json()["tickets"][0]["owner"] is None
            def claim(auth):
                return c.post("/team/tickets/CS-demo",headers=auth,json={"previous":"open","status":"in_progress"}).status_code
            with ThreadPoolExecutor(2) as pool:
                results=list(pool.map(claim,accounts))
            assert sorted(results)==[200,409]
            winner=results.index(200)
            move={"previous":"in_progress","status":"waiting"}
            assert c.post("/team/tickets/CS-demo",headers=accounts[1-winner],json=move).status_code==403
            assert c.post("/team/tickets/CS-demo",headers=accounts[winner],json=move).status_code==200
            assert c.post("/team/tickets/CS-demo",headers=accounts[winner],json={"previous":"waiting","status":"resolved"}).status_code==200
            assert not c.get("/team/tickets?unassigned=true",headers=accounts[0]).json()["tickets"]
            with connection() as db:
                assert db.execute("SELECT count(*) FROM ticket_moves").fetchone()[0]==3
            assert c.post("/team/logout",headers=accounts[winner]).status_code==200
            assert c.get("/team/tickets",headers=accounts[winner]).status_code==401
    finally:
        settings.cache_clear()


def test_roles_sessions_and_csrf(tmp_path, monkeypatch):
    monkeypatch.setenv("DATABASE_PATH", str(tmp_path/"roles.db"))
    settings.cache_clear()
    try:
        with TestClient(app, base_url="https://console.test") as c:
            add_operator("gestor", "senha-administrativa-demo", administrator=True)
            login = {"name":"gestor", "password":"senha-administrativa-demo"}
            assert c.get("/team/session").json() == {"role":"visitor"}
            assert c.get("/team/users").status_code == 401
            assert c.post("/team/login", json=login).status_code == 403
            c.headers["X-CallSafe"] = "console"
            assert c.post("/team/login", json=login, headers={"Origin":"https://outro.test"}).status_code == 403
            r = c.post("/team/login", json=login)
            assert all(flag in r.headers["set-cookie"].lower() for flag in ("httponly","secure","samesite=strict","max-age=3600"))
            assert c.get("/team/session").json()["role"] == "admin"
            assert c.get("/api/v1/dashboard").status_code == 200
            assert c.get("/team/tickets").status_code == 200
            assert "ADMIN_API_KEY" not in c.get("/dashboard").text
            account = {"name":"admin","password":"senha-operador-demo"}
            assert c.post("/team/users",json=account).status_code == 200
            assert c.post("/team/users",json=account).status_code == 409
            assert c.post("/team/users/access",json={"name":"gestor","action":"operator"}).status_code == 403
            admin_cookie = c.cookies["__Host-callsafe"]
            c.cookies.clear()
            assert c.post("/team/login",json=account).status_code == 200
            assert c.get("/team/session").json()["role"] == "operator"
            assert c.get("/api/v1/dashboard").status_code == 403
            assert c.get("/team/users").status_code == 403
            change = {"name":"admin","action":"admin"}
            assert c.post("/team/users/access",json=change).status_code == 403
            assert c.post("/team/logout",headers={"Sec-Fetch-Site":"cross-site"}).status_code == 403
            assert c.post("/team/users/access",json=change,headers={"Cookie":"__Host-callsafe="+admin_cookie}).status_code == 200
            assert c.get("/team/tickets").status_code == 401
            c.post("/team/login",json=account)
            assert c.get("/api/v1/dashboard").status_code == 200
            with connection() as db:
                db.execute("UPDATE team_sessions SET expiry=0")
            assert c.get("/api/v1/dashboard").status_code == 401
    finally:
        settings.cache_clear()


def test_console_transport(tmp_path, monkeypatch):
    monkeypatch.setenv("DATABASE_PATH", str(tmp_path/"transport.db"))
    monkeypatch.setenv("APP_ENV", "development")
    settings.cache_clear()
    try:
        with TestClient(app, base_url="http://192.168.1.2", headers={"X-CallSafe":"console"}) as c:
            assert c.post("/team/login",json={"name":"qa","password":"teste"}).status_code == 403
    finally:
        settings.cache_clear()
