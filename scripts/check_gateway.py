import subprocess
import sys
import time

import httpx
from app.config import settings

processes = []
try:
    for module, port in [("app.main:app", "8000"), ("app.gateway:app", "8001")]:
        processes.append(subprocess.Popen(
            [sys.executable, "-m", "uvicorn", module, "--host", "127.0.0.1", "--port", port, "--no-access-log"],
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
            creationflags=subprocess.CREATE_NO_WINDOW,
        ))
    for _ in range(40):
        if any(p.poll() is not None for p in processes):
            raise RuntimeError("Porta ocupada ou processo encerrado")
        try:
            if httpx.get("http://127.0.0.1:8000/health").status_code == 200:
                httpx.post("http://127.0.0.1:8001/api/v1/tools/check-service", json={})
                break
        except httpx.HTTPError:
            time.sleep(.25)
    else:
        raise RuntimeError("Servidores indisponíveis")
    headers = {"Authorization": "Bearer " + settings().tool_api_key}
    checks = [
        ("/api/v1/tools/check-service", {"service_name": "ERP"}, headers, 200),
        ("/api/v1/tools/check-service", {"service_name": "ERP"}, {}, 401),
        ("/api/v1/services", {}, headers, 404),
        ("/docs", {}, headers, 404),
    ]
    for path, body, auth, expected in checks:
        response = httpx.post("http://127.0.0.1:8001" + path, json=body, headers=auth)
        print(path, response.status_code)
        if response.status_code != expected:
            raise RuntimeError("Resposta inesperada")
finally:
    for process in processes:
        process.terminate()
        process.wait(timeout=10)
