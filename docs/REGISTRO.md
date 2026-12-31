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

## Interface de voz e operação · preparação pré-evento com Codex (GPT-6)

Evolução do front-end existente em JavaScript, HTML, SVG e CSS, sem biblioteca nova. FastAPI entrega um arquivo estático adicional. Ver [mapa](code_map.md#interface-atual--navegação-e-movimento). Declarar a preparação e a assistência de IA na entrega.

Os atalhos herdavam o estilo padrão de links e não tinham espaçamento interno. A aba Acesso rápido permite conferir a correção. O link geral do terceiro passo filtrava protocolos atribuídos. Agora só o atalho da fila aplica o filtro. Uma falha ao assumir mantinha os botões bloqueados. A interface recupera os controles, exibe a falha e permite nova tentativa. Em disputa real, atualizar o quadro e conferir o responsável. A chamada e as regras do agente permanecem independentes dessas ações.

Evidências de usabilidade e recuperação local com Edge e Playwright, servidor temporário, SQLite descartável e dados fictícios. Sem excesso horizontal da página em 320, 390, 768, 1024, 1280 e 1440 px no início, atalhos, painel e Kanban, incluindo telas autenticadas. Alternância PT/IT/EN no início. Erro 409 simulado, nova tentativa, atribuição, resolução confirmada no banco e saída. Fila sem responsável removeu o cartão assumido. Movimento reduzido apresentou zero animações ativas nos atalhos. Pytest com 15 aprovações e um aviso. Limites da evidência incluem aparelho físico, carga real e ligação consentida com identificação da IA, ainda pendentes.

## Sessões e perfis · preparação pré-evento

Com auxílio do Codex (GPT-6), a autenticação individual passou a atender as três páginas. Contas antigas permanecem operadoras. Scripts locais criam administradores novos. Sem novas bibliotecas. [Decisões e falhas](sessoes.md). [Mapa atualizado](code_map.md).

Pytest em bancos temporários registrou 17 aprovações e um aviso de depreciação do cliente HTTPX no TestClient. Edge via Playwright confirmou login na página inicial, painel sem chave, cadastro de operadora, persistência ao recarregar o Kanban, resolução gravada no SQLite e saída em duas abas. A operadora acessou o quadro sem ver dados administrativos. Verificadas larguras de 320 a 1440 px no login, gestão e quadro. Servidor temporário encerrado. Não foram criados administradores na base pessoal. Sem evidência de chamada real, publicação do prompt ou HTTPS de produção nesta mudança.

## Revisão de compatibilidade após a sessão única

Conferidos [regulamento](https://callin.io/hackathon), [portal](https://callin.io/developers) e [Tools](https://support.callin.io/Create-AI-Agent/Create-Tools). As seis ferramentas mantêm rotas, autenticação e corpos JSON independentes do login humano. A [verificação local](validation.md) documenta a recusa e a repetição sem duplicação. São evidências técnicas de preparação. A confiabilidade em ligação real, o uso substancial da plataforma e a demonstração dependem de validação na conta. Reconfirmar regras e instruções recebidas no início do evento. Revisão com Codex, sem alterações no código da API.
