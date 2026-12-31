# Decisões do laboratório

- O dashboard consulta uma API administrativa local e omite textos de chamados e transcrições. O gateway público não publica a página.
- O webhook usa uma credencial exclusiva no caminho público para funcionar com um painel que fornece apenas URL. O gateway troca esse segredo por autenticação Bearer na API local. URLs podem aparecer em logs de intermediários, exigindo proteção e rotação. O receptor guarda apenas uma impressão digital para deduplicação e horário.

- Os quatro serviços dos Markdown originais alimentam o catálogo fictício.
- A classificação usa abrangência, impacto, alternativa e suspeita de segurança. Dados insuficientes exigem esclarecimento.
- A preparação cria um rascunho com validade de cinco minutos. Um novo rascunho da sessão invalida o anterior. A confirmação grava o chamado em transação com chave única.
- A Callin conduz a voz. A API controla a classificação e a persistência. HTTP atende às ferramentas atuais e reduz dependências.
- Os Markdown originais orientam o agente. O prompt principal contém as regras essenciais de confirmação e segurança.
- O laboratório foi criado com auxílio de IA antes da competição. Declare sua origem e uso de IA se houver reutilização na entrega oficial.

## Evidências e avaliação

A concorrência foi verificada em teste local. A demonstração de confiabilidade em chamadas reais depende da conta Callin. O fluxo de confirmação e a resposta a falhas podem ser apresentados nos critérios de confiabilidade e qualidade técnica após validação telefônica.

## Interface do dashboard

A interface usa recursos nativos locais e filtros sobre os dados recebidos. A autenticação mantém Bearer. Consulte mudanca-visual-dashboard.md para limites e recuperação.
