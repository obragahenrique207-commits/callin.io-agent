# CallSafe Desk Lab

Laboratório local de triagem de TI por voz. A API classifica incidentes e registra chamados fictícios após confirmação. A integração telefônica exige configuração na conta Callin.

## Instalação no PowerShell

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
Copy-Item .env.example .env
```

Edite .env e preencha TOOL_API_KEY e ADMIN_API_KEY com valores aleatórios distintos. Gere cada valor com o comando abaixo e mantenha o arquivo local.

```powershell
.\.venv\Scripts\python.exe -c "import secrets; print(secrets.token_hex(32))"
```

## Executar

```powershell
.\.venv\Scripts\python.exe -m scripts.seed_demo
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Abra http://127.0.0.1:8000/docs para explorar a API. GET /health verifica o processo e GET /ready consulta o banco.

O dashboard local está em http://127.0.0.1:8000/dashboard. Informe a ADMIN_API_KEY na página para consultar os indicadores. A chave permanece na memória da página e pode ser limpa pelo botão de sessão. Para configurar o webhook pós-chamada, consulte docs/dashboard-webhook.md.

## Verificar

```powershell
.\.venv\Scripts\python.exe -m pytest -q
.\.venv\Scripts\python.exe -m scripts.simulate_call
```

O simulador usa o cliente local da API e dados fictícios. Ele grava um chamado no banco configurado. Configure DATABASE_PATH para um arquivo de laboratório separado se quiser preservar os dados existentes.

## Organização

app contém configuração, banco, validação, autenticação e rotas. scripts contém a carga inicial e a simulação. tests contém os testes locais. integrations reúne o prompt do agente e os contratos. docs descreve decisões e verificações. Os dois Markdown na raiz são a base operacional e os guardrails originais.

## Conexão Callin

Siga integrations/callin_setup.md. Configure a URL HTTPS pública autorizada e as ferramentas HTTP no painel. A API key da Callin é separada das credenciais locais. A consulta de leitura da plataforma está em app/callin_client.py.

O laboratório exige revisão antes de exposição pública. Consulte docs/architecture.md para limites de autenticação, privacidade e confirmação.

## Entrega do hackathon

Consulte docs/ENTREGA.md, docs/DECLARACAO-IA.md, docs/apresentacao.md e docs/roteiro-video.md. A demonstração real e o vídeo aguardam validação na Callin.

### Declaração de trabalho prévio e IA

Antes do início oficial, o CallSafe Desk já incluía API FastAPI, triagem, catálogo e banco SQLite, confirmação de chamados, autenticação, gateway, dashboard, webhook, testes, prompts e documentação. O desenvolvimento e a preparação desses materiais tiveram auxílio do Codex, uma ferramenta de IA generativa. Foram realizados testes locais e verificações HTTPS sintéticas. Consulte docs/DECLARACAO-IA.md para o texto do formulário e o inventário, e docs/revisao-tunel.md para as evidências. A equipe registrará separadamente as contribuições realizadas nas 48 horas oficiais e o uso de IA nesse período.

### Dashboard atualizado

Abra http://127.0.0.1:8000/dashboard após iniciar a API. Consulte [operação](docs/dashboard-webhook.md), [decisões e falhas](docs/mudanca-visual-dashboard.md) e [mapa do frontend](docs/mapa-visual-dashboard.md).

## Início e equipe

Abra http://127.0.0.1:8000/ para acessar o console unificado do CallSafe Desk, com navegação integrada entre **Início & Voz** (`/`), **Monitoramento** (`/dashboard`) e **Quadro Kanban** (`/kanban`), todos servidos sob o mesmo layout e folha de estilo (`/dashboard/assets/style.css`, também espelhada em `/team/style.css`) e com alternância de idioma (`PT`, `EN`, `IT`) via parâmetro `lang`. Em `app/team.py`, apenas a casca HTML compartilhada (`page`, `home`, `board`) e o endpoint de estilo (`/team/style.css`) foram ajustados para unificar a interface; autenticação, tokens, banco e regras de negócio permanecem inalterados. Consulte [cadastro, telefone e operação](docs/kanban.md).
