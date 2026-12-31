# Mapa do código

Os números correspondem à versão atual dos módulos da aplicação.

## app/__init__.py


## app/callin_client.py

- Linhas 5–18, `read_platform`. Consulta a API Callin com timeout e tratamento de falha.

## app/config.py

- Linhas 5–16, `Settings`. Define configurações de ambiente e seus valores padrão.
  - Linha 7, `app_env`. Campo de configuração ou entrada com o tipo declarado.
  - Linha 8, `database_path`. Campo de configuração ou entrada com o tipo declarado.
  - Linha 9, `tool_api_key`. Campo de configuração ou entrada com o tipo declarado.
  - Linha 10, `admin_api_key`. Campo de configuração ou entrada com o tipo declarado.
  - Linha 12, `callin_api_key`. Campo de configuração ou entrada com o tipo declarado.
  - Linha 13, `callin_base_url`. Campo de configuração ou entrada com o tipo declarado.
  - Linha 14, `callin_agent_id`. Campo de configuração ou entrada com o tipo declarado.
  - Linha 15, `public_base_url`. Campo de configuração ou entrada com o tipo declarado.
  - Linha 16, `http_timeout_seconds`. Campo de configuração ou entrada com o tipo declarado.
- Linhas 20–21, `settings`. Reutiliza a configuração carregada.

## app/db.py

- Linhas 41–52, `connection`. Abre e fecha SQLite, aplicando chaves estrangeiras e transações.
- Linhas 55–68, `initialize`. Cria o esquema e insere serviços fictícios sem duplicar.

## app/main.py

- Linhas 23–34, `lifespan`. Valida configuração de produção e inicializa o banco.
- Linhas 42–43, `invalid_request`. Remove detalhes da entrada inválida da resposta.
- Linhas 47–67, `audit`. Registra rota, resultado e duração da requisição.
- Linhas 71–73, `database_error`. Retorna indisponibilidade do banco.
- Linhas 76–78, `normalize`. Normaliza texto para comparar nomes e aliases.
- Linhas 81–85, `service_record`. Confere a existência de um serviço.
- Linhas 88–91, `clean_summary`. Aplica filtros limitados de dados sensíveis.
- Linhas 94–105, `classify`. Aplica regras de prioridade com dados estruturados.
- Linhas 109–110, `health`. Informa se o processo está ativo.
- Linhas 114–117, `ready`. Consulta o esquema do banco.
- Linhas 125–136, `check_service`. Resolve nomes e informa status ou ambiguidade.
- Linhas 140–144, `classify_incident`. Valida serviço e calcula prioridade.
- Linhas 148–163, `prepare_ticket`. Valida e substitui o rascunho pendente da sessão.
- Linhas 167–188, `confirm_ticket`. Confirma em transação e reutiliza o protocolo em repetição.
- Linhas 192–198, `check_ticket`. Consulta dados operacionais vinculados à sessão.
- Linhas 202–203, `escalate`. Recomenda atendimento humano.
- Linhas 207–209, `services`. Lista o catálogo para administração.
- Linhas 213–219, `ticket`. Consulta um protocolo com acesso administrativo.
- Linhas 223–230, `metrics`. Agrega contagens e percentil de duração.

## app/schemas.py

- Linhas 5–6, `StrictModel`. Define o esquema de dados e seus campos.
- Linhas 9–10, `ServiceQuery`. Define o esquema de dados e seus campos.
  - Linha 10, `service_name`. Campo de configuração ou entrada com o tipo declarado.
- Linhas 13–19, `Incident`. Define o esquema de dados e seus campos.
  - Linha 14, `service_id`. Campo de configuração ou entrada com o tipo declarado.
  - Linha 15, `summary`. Campo de configuração ou entrada com o tipo declarado.
  - Linha 16, `scope`. Campo de configuração ou entrada com o tipo declarado.
  - Linha 17, `impact`. Campo de configuração ou entrada com o tipo declarado.
  - Linha 18, `workaround`. Campo de configuração ou entrada com o tipo declarado.
  - Linha 19, `security_suspected`. Campo de configuração ou entrada com o tipo declarado.
- Linhas 22–23, `Prepare`. Define o esquema de dados e seus campos.
  - Linha 34, `session`. Campo de configuração ou entrada com o tipo declarado.
- Linhas 26–29, `Confirm`. Define o esquema de dados e seus campos.
  - Linha 27, `draft_id`. Campo de configuração ou entrada com o tipo declarado.
  - Linha 34, `session`. Campo de configuração ou entrada com o tipo declarado.
  - Linha 29, `confirmed`. Campo de configuração ou entrada com o tipo declarado.
- Linhas 32–34, `TicketQuery`. Define o esquema de dados e seus campos.
  - Linha 33, `protocol`. Campo de configuração ou entrada com o tipo declarado.
  - Linha 34, `session`. Campo de configuração ou entrada com o tipo declarado.
- Linhas 37–38, `Escalate`. Define o esquema de dados e seus campos.
  - Linha 38, `reason`. Campo de configuração ou entrada com o tipo declarado.

## app/security.py

- Linhas 6–10, `authorize`. Compara a credencial recebida com a esperada.
- Linhas 13–14, `tool_access`. Exige a credencial da ferramenta.
- Linhas 17–18, `admin_access`. Exige a credencial administrativa.

## Linhas de apoio

Os imports carregam as dependências. Os decoradores de rota associam métodos HTTP às funções. As constantes SQL definem tabelas e restrições. Consulte as funções indicadas para acompanhar as entradas, as validações, a gravação e a resposta.

## Dashboard e webhook

Consulte [mapa-dashboard-webhook.md](mapa-dashboard-webhook.md) para a explicação das linhas novas, da interface e dos testes.

## Atualização do gateway

Consulte o [mapa da revisão de segurança](revisao-tunel.md).

## Interface atualizada

Use [mapa-visual-dashboard.md](mapa-visual-dashboard.md) para as linhas atuais de HTML, CSS e JavaScript. O mapa anterior em mapa-dashboard-webhook.md registra a versão inicial da interface.

## Atendimento e Kanban

app/team.py concentra o fluxo descrito em [kanban.md](kanban.md). Pontos de entrada desta versão:
- Linha 22 · def password_hash(password, salt):
- Linha 26 · def add_operator(name, password):
- Linha 34 · class Login(BaseModel):
- Linha 39 · def digest(value):
- Linha 44 · def login(data: Login):
- Linha 56 · def operator(authorization: str = Header(default="")):
- Linha 67 · def logout(name: str = Depends(operator), authorization: str = Header()):
- Linha 74 · def tickets(page: int = Query(1, ge=1), unassigned: bool = False, name: str = Depends(operator)):
- Linha 83 · class Move(BaseModel):
- Linha 89 · def move(protocol: str, change: Move, name: str = Depends(operator)):
- Linha 110 · def page(title, content):
- Linha 143 · def home():
- Linha 175 · def board():
- Linha 202 · def style():
- Linha 207 · def script():
app/board.js controla login, paginação, filtros e ações do responsável. app/dashboard.css apresenta a página inicial e o quadro responsivo. scripts/add_operator.py faz o cadastro local. tests/test_team.py verifica o fluxo em banco isolado.

### Histórico da interface anterior · linhas da versão prévia

- app/team.py 113–114 desenha escudo e navegação. 119–121 valida o telefone internacional e gera link tel ou aviso. 122–123 explica o atendimento por IA. 124–128 desenha a onda de voz com SVG (vetores locais). 129–132 orienta serviço, impacto e confirmação. 137 identifica a entrada do operador.
- app/team.css 90–100 alinha a marca sem o quadrado antigo. 150 destaca a rota. 151–154 organiza fundo, arte e tipografia. 155–159 diferencia ligação e indisponibilidade. 160–164 organiza instruções. 165–169 limita o formulário e permite quebra de texto. 170–176 reduz a composição para celular.
- app/dashboard.html 59–60 liga o painel ao quadro e ao início. app/dashboard.css 864–868 permite encolher a grade e seus filhos. 881–884 distribui os links em linhas.
- app/board.js 40 indica a busca na página. 101–115 bloqueia reenvio pelo mesmo controle e o libera ao terminar. 184–191 envia a transição e recupera controles em erro. 192–198 atualiza o cartão após confirmação e recarrega a fila filtrada. 287 remove espaços externos do nome. 299 limpa a sessão local mesmo com falha de rede. 305 impede página zero.

### Interface atual · navegação e movimento

- app/dashboard.html 9 e app/team.py 116 carregam o script local após os controladores. team.py 170 abre o quadro geral para acompanhar protocolos já atribuídos. app/observability.py 66–68 serve somente o arquivo de movimento, com os cabeçalhos de segurança existentes.
- app/motion.js 1–8 consulta a preferência de movimento e anima posição e opacidade. 9–23 separa as palavras mantendo os espaços e escalona a entrada. 24–25 repete após a tradução. 26–37 usa IntersectionObserver, recurso do navegador que avisa quando o elemento entra na tela, e libera cada observação após a entrada. 38–41 restringe o desenho à página de voz. 42–50 traça as linhas vetoriais atrás do círculo. 51–55 limita o efeito a ponteiros precisos. 56–60 calcula e desfaz o deslocamento conforme a posição do mouse.
- app/board.js 11, 83 e 155 definem textos em português, inglês e italiano. 271 e 463 compartilham a tradução do quadro com o seletor de idioma. 305–311 recompõem o terceiro passo sem perder os links. 341, 355–356 e 392–395 indicam a seleção e ignoram cliques repetidos. 365–367 associam destinos aos textos. 380–386 criam ícones vetoriais. 548–555 bloqueiam reenvio simultâneo pelo mesmo controle. 654–663 verificam a sessão e reconstroem ações após falha. 674 sincroniza a fila. 706 recupera o foco da aba.
- app/dashboard.css 66–76 simplifica o fundo. 278–286 permite encolher o conteúdo. 482–495 compõem o painel de voz. 496–509 dimensionam arte e ações. 531–550 sinalizam a modalidade. 551–566 hierarquizam título e texto. 623–626 distinguem telefone indisponível e links. 627–647 alinham cartões, ícones e estados interativos. 1265–1268 flexibilizam colunas. 1442–1464 alternam a grade por largura.
- Ainda em dashboard.css, 1537–1541 posicionam palavras e ícones. 1542–1549 ajustam contraste, cabeçalhos e acesso. 1550–1554 dimensionam entradas e foco. 1555–1560 estabilizam cartões e escalonam atalhos. 1561–1569 reorganizam tablets. 1570–1580 adaptam navegação, ações e login. 1581–1595 compactam indicadores e filtros. 1596–1599 desativam movimento. 1601–1604 ajustam contraste, controle de senha e títulos. 1605–1610 redistribuem ações em telas estreitas.
