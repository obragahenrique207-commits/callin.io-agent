# Declaração de código prévio e IA

## Texto para o formulário de entrega

O projeto CallSafe Desk já possuía uma base antes do início oficial do hackathon. Essa preparação utilizou o Codex, uma ferramenta de IA generativa, para auxiliar na implementação, nos prompts, nos testes e na documentação. A base prévia inclui a API FastAPI, classificação de incidentes, catálogo fictício, persistência SQLite, rascunhos e confirmação de chamados, login unificado, perfis e auditoria, gateway HTTPS, dashboard, receptor de webhook com deduplicação, testes automatizados e documentação de integração. Também foram realizados testes HTTP locais e pelo túnel Cloudflare com dados fictícios. O histórico Git e os relatórios registram essa preparação. As contribuições realizadas durante o evento serão discriminadas com seus commits e evidências na entrega.

## Materiais prévios

- API e regras de triagem em app/main.py, schemas.py e security.py.
- Banco e catálogo fictício em app/db.py.
- Gateway, limites de tráfego e autenticação em app/gateway.py.
- Sessões, Kanban e gestão de acesso com auxílio do Codex (GPT-6), testes locais com pytest e Playwright no Edge.
- Dashboard e dados administrativos em app/observability.py e app/dashboard.*.
- Webhook e deduplicação em app/webhook.py e app/observability.py.
- Cliente de leitura Callin, scripts de simulação, testes em tests e configuração local.
- Prompts e instruções de integração em integrations, documentação e relatórios em docs.
- Testes sintéticos de consulta ERP e webhook repetido pelo túnel, registrados em docs/revisao-tunel.md.

## Histórico e período do evento

O histórico Git anterior ao kickoff registra a preparação. Durante as 48 horas, registrar novas mudanças, horários, commits, autores, ferramentas e modelos de IA efetivamente usados. Atualizar esta declaração e o formulário antes da entrega. A configuração final na conta Callin, chamadas consentidas e vídeo precisam de evidências próprias.

Bibliotecas principais usadas incluem FastAPI, Pydantic, HTTPX e SQLite. A declaração deve ser complementada com outras ferramentas ou modelos efetivamente utilizados pela equipe.

O material prévio também inclui a página inicial, cadastro individual, Kanban e teste de disputa, implementados com auxílio do Codex.
