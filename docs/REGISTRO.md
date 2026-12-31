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

## Atendimento e Kanban

Implementação pré-evento com Codex. O quadro utiliza o protocolo existente e registra atribuição individual e movimentações em transação. Consulte [decisões, falhas e testes](kanban.md).


## Conta de demonstracao

Criado operador local admin por solicitacao do responsavel, com senha fornecida por ele e armazenada como hash scrypt com salt. Verificacao local da senha aprovada. Nenhuma senha registrada na documentacao. O nome admin nao concede privilegios administrativos extras. Cadastro executado com auxilio de Codex antes do evento. Login pelo navegador e demonstracao com Callin continuam pendentes.


## Verificação do operador local

Auditoria mostrou recusas 401 no Kanban, sem dados para concluir a causa. Conferir usuário e espaços da senha. Com a porta 8000 indisponível, reiniciamos o backend local. Login, consulta de chamados e saída via HTTP retornaram 200. Com pasta temporária própria após erro de permissão do Windows, 15 testes passaram com um aviso. Verificação com Codex sem alterar código, sem testar navegador ou chamada.

## Início, dashboard e Kanban · preparação anterior ao evento

Codex concluiu as alterações parciais de interface existentes usando HTML, CSS, JavaScript e FastAPI. Ver [mapa](code_map.md). A grade do dashboard excedia a tela de 360 px em 354 px. O menu agora quebra linha. Uma resposta de erro deixava ações de movimentação desabilitadas. O quadro recompõe os botões e mostra o erro. Em conflito real, atualize antes de tentar novamente. A IA não participa dessa operação. Para reduzir tráfego, a movimentação confirmada atualiza o cartão localmente. Use Atualizar para ver mudanças de colegas.

Edge via Playwright, SQLite temporário e dados fictícios. Sem excesso horizontal em 320, 360, 768 e 1366 px no início, painel antes e após autenticação e quadro antes e após login. Link telefônico presente com número fictício. Em 360 px, conflito 409 simulado, nova tentativa, atribuição, resolução e saída passaram. Evidência local de usabilidade e recuperação. Faltam chamada consentida com apresentação da IA, medição de carga e aparelho físico.
Suíte local · 15 passed, 1 warning in 10.27s
