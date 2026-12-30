# Contratos HTTP do laboratório

Todas as ferramentas usam POST, JSON e Authorization Bearer com TOOL_API_KEY. O painel deve fornecer a sessão dinâmica para operações de chamado. Campos extras são rejeitados.

| Rota após /api/v1/tools/ | Campos | Retorno |
|---|---|---|
| check-service | service_name | verified, service_id, status ou candidatos |
| classify-incident | service_id, summary, scope, impact, workaround, security_suspected | category, priority, guidance |
| prepare-ticket | campos da classificação e session | draft_id, summary, expires_in |
| confirm-ticket | draft_id, session, confirmed | protocol, replayed |
| check-ticket | protocol, session | protocol, status, priority |
| escalate | reason | recommendation, transferred |

Exemplo de consulta

```json
{"service_name":"ERP"}
```

Exemplo de incidente

```json
{"service_id":"SVC-ERP","summary":"Faturamento bloqueado","scope":"department","impact":"significant","workaround":"unavailable","security_suspected":false}
```

scope aceita individual, department, company, unknown. impact aceita low, limited, significant, critical, unknown. workaround aceita available, unavailable, unknown.

prepare-ticket acrescenta session ao incidente. A resposta inclui draft_id. confirm-ticket recebe esse identificador, a mesma sessão e confirmed verdadeiro após confirmação verbal. Um segundo envio do mesmo rascunho retorna o protocolo original.

O contrato é interno. O backend confia na integração para a origem da sessão e a confirmação verbal. A autenticação compartilhada não comprova a identidade do solicitante.
