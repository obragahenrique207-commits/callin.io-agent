# Registro de decisões e evidências

## Dashboard e webhook

- Implementados dashboard administrativo local e receptor pós-chamada com token exclusivo, limite de corpo e deduplicação.
- O gateway público não expõe o dashboard. O token no caminho exige controle de logs e rotação se exposto.
- Verificações automatizadas locais descritas em validation.md. Integração real e formato do evento aguardam teste na conta Callin.
- Explicação da mudança em mudanca-dashboard-webhook.md e operação em dashboard-webhook.md.

## Revisão do túnel

Consulte [achados, evidências e recuperação](revisao-tunel.md).
