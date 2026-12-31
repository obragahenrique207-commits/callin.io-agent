# Dashboard e webhook pós-chamada

## Dashboard local

1. Inicie a API na porta 8000 conforme README.
2. Abra http://127.0.0.1:8000/dashboard.
3. Digite ADMIN_API_KEY e clique em Consultar. A página mostra serviços, contagens, últimos 50 chamados e eventos. Consulte novamente para atualizar.
4. Use Limpar sessão ao terminar. A chave permanece no campo da página durante a sessão e não é gravada em armazenamento do navegador. A página não mostra resumo, telefone ou transcrição.

O gateway da porta 8001 não publica o dashboard. A página local é pública para quem alcança a porta 8000, mas seus dados exigem a chave administrativa. Mantenha a API vinculada a 127.0.0.1.

## Webhook no laboratório

1. Configure WEBHOOK_TOKEN no .env com 32 ou mais caracteres aleatórios, exclusivos. Gere com `python -c "import secrets; print(secrets.token_hex(32))"`. Reinicie API e gateway após alterar o .env.
2. Inicie o túnel para a porta 8001 conforme docs/https.md. Na Callin, abra o agente, Call Action e Data Sync (Post-Call Webhook).
3. Informe a URL `https://SEU-TUNEL/events/post-call/SEU_WEBHOOK_TOKEN`, substituindo os dois valores. Salve. O gateway aceita POST JSON nesse caminho e encaminha à API local com autenticação Bearer.
4. Faça uma chamada autorizada e confira o evento no dashboard. O formato e a entrega reais precisam ser verificados na conta. O receptor aceita objetos JSON de até 32 KiB e responde 200 para eventos novos ou repetidos.

O token no caminho é uma credencial. O painel documentado oferece um campo de URL. Use `--no-access-log` no gateway e no backend. Proxies, túneis e a plataforma ainda podem registrar URLs. Restrinja o acesso a esses registros e faça rotação se houver exposição. Para produção, prefira assinatura verificável ou cabeçalho secreto se a Callin oferecer essa opção confirmada.

O receptor guarda somente uma impressão digital SHA-256, tipo e horário. Se houver identificador textual de chamada reconhecido, a mesma chamada é deduplicada. Sem identificador, o hash usa o JSON canônico completo, então alterações no conteúdo geram outro evento. Não há armazenamento de áudio ou transcrição. Confirme os nomes dos campos recebidos antes de usar a deduplicação em produção.

## Diagnóstico e recuperação

| Sintoma | Causa provável e impacto | Recuperação |
| --- | --- | --- |
| Dashboard 401 | Chave administrativa incorreta, dados ocultos | Confira ADMIN_API_KEY local e consulte novamente. |
| Webhook 404 | Token ausente ou incorreto, URL antiga ou rota bloqueada | Confira WEBHOOK_TOKEN e URL do túnel, reinicie os processos e atualize o painel. |
| 413 ou 415 | Evento grande ou tipo diferente de JSON, recebimento interrompido | Confira o contrato real da plataforma. Ajuste o emissor ou adapte o receptor com limites revisados. |
| 422 | Corpo não é objeto JSON válido | Confira o formato na conta e adapte o contrato com dados fictícios. |
| 429 ou 503 | Limite de tráfego ou API local indisponível | Confira processos e banco, aguarde o limite e reenvie se a plataforma permitir. |
| Evento repetido | Reenvio com mesmo identificador ou corpo | O receptor responde 200 com duplicate=true e não cria outra linha. |

## Evidências e limites

Os testes locais verificam acesso administrativo, bloqueio no gateway, autenticação, tamanho, JSON e deduplicação. A entrega da Callin, os campos reais, a política de reenvio e a eventual assinatura permanecem pendentes de uma chamada autorizada. A página local pode demonstrar rastreabilidade e recuperação, critérios relacionados à confiabilidade e qualidade técnica. A pontuação depende da avaliação oficial.

Referência https://support.callin.io/Create-AI-Agent/Agent-Tools-And-Call-Actions
