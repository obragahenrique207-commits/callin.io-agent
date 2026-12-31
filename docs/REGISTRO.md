# Registro de decisões e evidências

## Dashboard e webhook

- Implementados dashboard administrativo local e receptor pós-chamada com token exclusivo, limite de corpo e deduplicação.
- O gateway público não expõe o dashboard. O token no caminho exige controle de logs e rotação se exposto.
- Verificações automatizadas locais descritas em validation.md. Integração real e formato do evento aguardam teste na conta Callin.
- Explicação da mudança em mudanca-dashboard-webhook.md e operação em dashboard-webhook.md.

## Revisão do túnel

Consulte [achados, evidências e recuperação](revisao-tunel.md).

## Preparação da entrega

Criados roteiro, apresentação e declaração de IA. A equipe deve registrar a evolução dentro da janela oficial e as evidências da chamada autorizada.

A saudação explícita de IA foi reforçada no prompt local. A equipe deve copiá-la para o agente e verificar a fala em chamada consentida.

## Correção da declaração de origem

A declaração anterior dizia que a base havia sido desenvolvida durante o evento. O histórico registra preparação anterior ao kickoff. README e declaração foram corrigidos para refletir o trabalho prévio e o uso de Codex.

## Evolução visual do dashboard

Os commits 46a2a27 e c5720a8 atualizaram a interface. A revisão aprovou 14 testes locais com um aviso. Consulte [mudança](mudanca-visual-dashboard.md) e [mapa de linhas](mapa-visual-dashboard.md). A validação visual automatizada pelo Edge encontrou restrições do Windows.
