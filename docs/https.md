# Exposição de ferramentas por HTTPS

Execute o backend em 127.0.0.1:8000 e o gateway em 127.0.0.1:8001. O gateway aceita POST nas seis rotas de ferramentas com TOOL_API_KEY e, quando configurado, no caminho secreto do webhook descrito em docs/dashboard-webhook.md. Rotas administrativas, dashboard, documentação e OpenAPI ficam acessíveis apenas no backend local.

Em dois terminais PowerShell na pasta do projeto

```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --no-access-log
```

```powershell
.\.venv\Scripts\python.exe -m uvicorn app.gateway:app --host 127.0.0.1 --port 8001 --no-access-log --no-proxy-headers --limit-concurrency 64
```

Com cloudflared instalado, abra um terceiro terminal

```powershell
cloudflared tunnel --url http://127.0.0.1:8001
```

O endereço HTTPS temporário exibido pelo Cloudflare é a URL base das ferramentas na Callin. Configure o cabeçalho Authorization com Bearer e TOOL_API_KEY no painel. O endereço muda ao reiniciar o túnel.

O gateway limita o corpo a 8 KiB e aceita até 120 requisições autenticadas por minuto por processo. Para uso contínuo, configure um túnel gerenciado e controles de tráfego na borda. O túnel rápido é destinado a testes.

Documentação https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/
