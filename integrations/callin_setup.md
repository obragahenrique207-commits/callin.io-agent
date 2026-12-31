# Conectar à Callin

1. Inicie a API local conforme o README. Para acesso externo, configure uma hospedagem HTTPS autorizada com autenticação e proteção de tráfego. A URL localhost funciona apenas na máquina local.
2. Em Tools & MCP → Tools, crie ferramentas HTTP POST com as URLs abaixo. Configure o cabeçalho Authorization com Bearer seguido do TOOL_API_KEY. Use um segredo exclusivo para ferramentas.
3. No editor do agente, adicione as ferramentas em Tools e cole callin_agent_prompt.md nas instruções. Associe os dois Markdown de conhecimento à base do agente.
4. Configure session como variável dinâmica da conversa. A documentação cita system__conversation_id, cuja disponibilidade deve ser conferida na conta. Verifique que o valor vem do sistema e não da fala.
5. Configure o destino de transferência autorizado. A rota escalate recomenda encaminhamento e não transfere a ligação.
6. Faça uma chamada consentida e confira campos, resposta HTTP, tempo e protocolo. Verifique como a plataforma trata erros não 2xx. Registre os resultados em docs/validation.md.

As rotas são contratos do laboratório. Para habilitar o receptor pós-chamada, configure WEBHOOK_TOKEN e siga docs/dashboard-webhook.md. O formato efetivamente enviado pela Callin ainda precisa ser confirmado na conta.

Documentação oficial https://support.callin.io/Create-AI-Agent/Create-Tools
