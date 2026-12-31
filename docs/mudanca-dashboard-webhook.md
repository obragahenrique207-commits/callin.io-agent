# Registro da mudança · Dashboard e webhook

## Antes e depois

Antes existia a tabela webhook_events, sem receptor, e não havia página visual. Agora a API local oferece /dashboard e /api/v1/dashboard. O gateway encaminha o POST autenticado do webhook para /events/post-call. O código anterior permanece no histórico Git. Foram usados FastAPI, SQLite, httpx e recursos nativos HTML, CSS e JavaScript. Não foi adicionado modelo de IA ao runtime. Houve auxílio de IA generativa na implementação, que deve ser declarado na entrega.

## Entradas, saídas e decisões

- Dashboard recebe ADMIN_API_KEY no cabeçalho da consulta e devolve contagens, catálogo e até 50 chamados e eventos. A chave permanece no campo da página. A API omite textos de incidentes e transcrições.
- Webhook recebe objeto JSON de até 32 KiB. O gateway verifica o token exclusivo no caminho e envia Bearer à API local. A resposta informa sucesso e se houve duplicação. O banco guarda hash, tipo e horário.
- O token no caminho permite configuração por URL no painel. A documentação pública consultada descreve esse campo. O formato real e eventuais mecanismos de assinatura ainda precisam de confirmação.
- A deduplicação usa identificador textual reconhecido ou hash do JSON canônico. Eventos diferentes sem identificador podem gerar registros distintos. O token no caminho pode aparecer nos logs do provedor ou proxy.

## Falhas e limites

Consulte a tabela de diagnóstico em dashboard-webhook.md. Uma falha de banco interrompe a gravação e pode gerar 503. O reenvio depende da Callin. O dashboard fica local, com autenticação para dados. O webhook não armazena conteúdo de chamadas e não comprova identidade do interlocutor.

## Critérios e evidências

O regulamento relaciona confiabilidade em chamadas reais, qualidade técnica e uso da plataforma, utilidade, demonstração e originalidade. O bloqueio de acesso, a deduplicação e a visualização local são demonstráveis em testes. A entrega real pela Callin e a qualidade da conversa permanecem pendentes. Nenhuma pontuação é garantida.

Referências https://callin.io/hackathon e https://support.callin.io/Create-AI-Agent/Agent-Tools-And-Call-Actions
