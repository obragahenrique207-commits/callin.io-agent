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
        with TestClient(app) as c:
            assert "tel:+15550100001" in c.get("/").text
            assert c.get("/team/tickets").status_code == 401
            assert c.get("/kanban").status_code == 200
            accounts = []
            for name in ("ana","bia"):
                add_operator(name,"senha-ficticia-lab")
                r=c.post("/team/login",json={"name":name,"password":"senha-ficticia-lab"})
                accounts.append({"Authorization":"Bearer "+r.json()["token"]})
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
