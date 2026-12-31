# Conectar à Callin

1. Abra os [três terminais](../docs/https.md) em ordem. Backend em 8000, gateway em 8001 e túnel HTTPS apenas para 8001. Confira /ready localmente. Ao trocar a URL temporária, atualize as ferramentas e o webhook habilitado.
2. Em Tools & MCP → Tools, crie ferramentas HTTP POST com a URL HTTPS seguida de /api/v1/tools/ e do nome de cada [contrato](tool_contracts.md). Configure o cabeçalho Authorization com Bearer seguido do TOOL_API_KEY. Use um segredo exclusivo para ferramentas.
3. No editor do agente, adicione as ferramentas em Tools e cole callin_agent_prompt.md nas instruções. Confira na conta quais documentos de conhecimento foram aprovados e vinculados. Os dois arquivos mencionados no plano anterior não foram localizados neste repositório.
4. Para prepare-ticket, confirm-ticket e check-ticket, configure session como String, Dynamic Variable da conversa. Use o mesmo valor nas três etapas. A documentação cita system__conversation_id, cuja disponibilidade deve ser conferida na conta. Verifique que o valor vem do sistema e não da fala.
5. Configure o destino de transferência autorizado. A rota escalate recomenda encaminhamento e não transfere a ligação.
6. Faça uma chamada consentida e confira campos, resposta HTTP, tempo e protocolo. Verifique como a plataforma trata erros não 2xx. Registre os resultados em docs/validation.md.

As rotas são contratos do laboratório. Para habilitar o receptor pós-chamada, configure WEBHOOK_TOKEN e siga docs/dashboard-webhook.md. O formato efetivamente enviado pela Callin ainda precisa ser confirmado na conta.

A sessão do navegador e a chave administrativa não entram na Callin. Use Content-Type application/json e Authorization Bearer com TOOL_API_KEY. O gateway exige pelo menos 24 caracteres e chave distinta da administrativa e do webhook. Em confirm-ticket, confirmed é Boolean e draft_id vem de prepare-ticket. O rascunho vale 300 segundos. Em caso de timeout na confirmação, repita o mesmo draft_id e a mesma session. Não prepare outro rascunho sem reconciliar o anterior.

As antigas sugestões /tools/check_service e /tools/create_ticket não são rotas desta API. Se a conta ainda usar essas URLs, substitua-as pelos contratos atuais. Não é necessário adicionar MCP a esse fluxo HTTP.

Documentação oficial https://support.callin.io/Create-AI-Agent/Create-Tools
