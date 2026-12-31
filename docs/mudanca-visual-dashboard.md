# Mudança do dashboard administrativo

## Antes e depois

A primeira versão tinha formulário e tabelas simples. Os commits 46a2a27 e c5720a8 evoluíram a interface em HTML, CSS e JavaScript. A versão atual inclui navegação lateral, indicadores, filtros locais, estados de carregamento, etiquetas e atualização manual. O histórico Git preserva a versão anterior. A API e o mecanismo de autenticação permanecem os mesmos.

## Entradas, saídas e decisões

O operador informa ADMIN_API_KEY no campo de senha. O JavaScript envia o cabeçalho Authorization para GET /api/v1/dashboard. A API retorna contagens, serviços, até 50 chamados e até 50 eventos. A interface monta os elementos com textContent e mantém os dados recebidos em memória para filtrar chamados e eventos. O botão Limpar apaga os dados exibidos e o campo.

O selo de sessão descreve o estado da consulta na página. A implementação atual não cria sessão autenticada por cookie. A chave permanece no campo enquanto a página está aberta para permitir atualização manual. A navegação usa âncoras e IntersectionObserver quando disponível.

O frontend usa HTML, CSS e JavaScript nativos. O servidor FastAPI entrega os recursos locais. A apresentação usa fontes do sistema, cores, espaçamento e etiquetas definidos no CSS. O histórico registra commits de frontend de Luan Castro. O Codex auxiliou a preparação e a documentação do projeto. A ferramenta e o modelo efetivamente usados nos commits de design devem ser confirmados pelo autor antes da declaração final.

## Falhas e limites

| Causa provável | Detecção e impacto | Comportamento e recuperação |
| --- | --- | --- |
| CSS ausente, URL incorreta ou HTML aberto diretamente | Página com fonte padrão e links azuis; estilos interrompidos | Abrir http://127.0.0.1:8000/dashboard. Conferir Network, style.css com 200 e text/css, e recarregar com Ctrl+F5. A causa exata do print não foi comprovada. |
| Chave inválida | API responde 401 e dados ficam ocultos | Conferir a chave local e consultar novamente. A página mostra erro de autenticação. |
| API indisponível | Fetch falha ou retorna erro HTTP, dados não são atualizados | A página mostra falha. Conferir /ready, processo e banco antes de repetir. |
| Consulta cancelada ou resposta atrasada | Atualizações concorrentes podem exibir dados antigos | AbortController cancela a consulta anterior. Limpar cancela a requisição e remove os dados exibidos. |
| Filtro sem resultados | Tabela sem linhas correspondentes | Ajustar busca ou seleção. A página apresenta estado vazio. |
| Serviço ou status desconhecido | Valor não consta nos mapas visuais | Exibir etiqueta neutra. Conferir catálogo e resposta da API. |
| JavaScript indisponível ou bloqueado pela CSP | Formulário e filtros deixam de funcionar | Conferir app.js em Network e erros no console. Abrir a rota do servidor e verificar recursos e política CSP. |

Em falhas de consulta, o agente de voz deve seguir seu próprio prompt e comunicar indisponibilidade. O dashboard não controla a voz. O gateway mantém o painel e seus dados fora das rotas públicas. Para produção, identidade individual, HTTPS e gestão de sessões exigem trabalho adicional.

## Critérios e evidências

O painel ajuda a demonstrar utilidade e qualidade técnica por meio de registros observáveis. A confiabilidade de voz depende de chamadas reais consentidas. A avaliação oficial atribui 30% à confiabilidade em chamadas reais, 25% à qualidade técnica e uso da Callin, 20% à utilidade, 15% à demonstração e 10% à originalidade.

A suíte pytest executada nesta revisão aprovou 14 testes com um aviso de descontinuação do cliente Starlette/httpx. Os testes verificam rotas, autenticação e recursos do dashboard. A consulta HTTP local confirmou 200 para HTML, CSS e JS com os tipos de conteúdo esperados. O usuário relatou melhora ao abrir a rota local. A captura automática do Edge falhou por restrições do ambiente Windows. A aparência em diferentes tamanhos e a interação completa no navegador ainda precisam de validação visual.

Referências [regulamento](https://callin.io/hackathon), [operação do dashboard](dashboard-webhook.md), [revisão do túnel](revisao-tunel.md) e [mapa de código](mapa-visual-dashboard.md).
