# Mapa visual do dashboard

Linhas referentes aos arquivos atuais. Atualize este mapa quando editar os recursos.

## HTML

| Linhas de app/dashboard.html | Finalidade |
| --- | --- |
| 1–9 | Define idioma, viewport, título e carregamento externo de CSS e JS. |
| 10–24 | Abre a estrutura e apresenta identidade com ícone vetorial. |
| 26–59 | Cria links de navegação para as seções e ícones decorativos. |
| 61–68 | Apresenta contexto do ambiente local. |
| 70–88 | Exibe título, estado visual e ação de atualização. |
| 90–120 | Monta formulário de chave, botão de visibilidade e limpeza. |
| 122–129 | Reserva mensagem acessível e área de indicadores. |
| 131–140 | Reserva tabela de serviços e contagem. |
| 142–161 | Reserva chamados, busca e filtro de prioridade. |
| 163–183 | Reserva eventos, filtro de estado e encerra a estrutura. |

## CSS

| Linhas de app/dashboard.css | Finalidade |
| --- | --- |
| 1–77 | Define cores, tipografia, sombras, base e grade principal. |
| 79–208 | Estiliza barra lateral, marca, links e indicação do ambiente. |
| 210–293 | Organiza cabeçalho, título e estado da consulta. |
| 295–466 | Estiliza formulário administrativo, campo e botões. |
| 468–530 | Define apresentação das mensagens de estado. |
| 532–600 | Distribui cartões de indicadores e valores. |
| 602–708 | Organiza painéis, filtros, tabelas e datas. |
| 710–758 | Define etiquetas de status e prioridade com cores. |
| 760–782 | Estiliza estados vazios e respeita o atributo hidden. |
| 784–838 | Ajusta grade e navegação para tablet e celular. |

## JavaScript

| Linhas de app/dashboard.js | Finalidade |
| --- | --- |
| 1–41 | Localiza elementos, mantém estado em memória e define mapas e formato de data. |
| 43–64 | Formata datas e cria etiquetas com nós de texto. |
| 66–98 | Atualiza mensagens, selo e controles de carregamento. |
| 100–148 | Renderiza estados vazios e tabelas com texto seguro. |
| 150–188 | Atualiza contagens e cria cartões de indicadores. |
| 190–219 | Renderiza serviços e seus estados. |
| 221–277 | Filtra chamados por busca e prioridade e apresenta a tabela. |
| 279–317 | Filtra e renderiza eventos pós-chamada. |
| 319–328 | Limpa dados e oculta a área de resultados. |
| 330–382 | Valida presença da chave, consulta a API, trata erros e atualiza a tela. |
| 384–412 | Controla destaque da navegação por clique e seção visível. |
| 414–432 | Vincula limpeza, envio do formulário e atualização manual. |
| 434–446 | Alterna visibilidade da chave, vincula filtros e inicia navegação. |

## Backend relacionado

app/observability.py serve os arquivos e protege a consulta de dados com admin_access. app/security.py valida o Bearer. app/gateway.py restringe a exposição pública. Consulte mudanca-visual-dashboard.md para decisões, falhas e evidências.
