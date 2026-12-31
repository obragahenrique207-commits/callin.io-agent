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

## Sessão e acesso · mapa atual

As referências abaixo substituem as anteriores para a autenticação. A operação está em [sessões](sessoes.md).

- app/db.py 8–11 cria a lista de administradores e registra autor, ação, alvo e horário. A ausência de perfil administrativo preserva contas anteriores como operadoras.
- app/sessions.py 1–17 importa dependências de validação, banco e segurança. 18–22 inicializa roteador, duração e fila de tentativas. 25–27 limita entradas. 30–31 deriva o verificador da senha. 34–37 valida e gera salt. 38–45 cria conta, privilégio opcional e histórico na mesma transação.
- 47–52 escolhe o cookie conforme transporte. 55–61 confere origem e cabeçalho nas escritas. 64–65 separa identificadores atuais dos antigos. 68–72 detecta credencial. 73–80 confere vencimento e resolve perfil. 83–89 exige conta. 92–98 exige administrador. 101–105 preserva a chave técnica ou verifica sessão para o painel.
- 108–110 consulta sessão. 113–122 limita tentativas concorrentes. 123–127 compara a senha sem revelar se a conta existe. 128–131 troca a sessão. 132–134 define cookie e devolve nome. 137–143 remove sessão no banco e navegador.
- 146–155 lista contas e os dois históricos sem senhas. 158–166 cria operador e trata nome ou senha inválidos e duplicação. 169–171 limita ações. 174–177 protege a própria conta. 178–183 serializa mudanças e verifica administrador e alvo. 184–187 concede ou retira perfil. 188–190 revoga sessões e registra autoria.
- scripts/add_admin.py 1–5 importa cadastro e leitura sem eco. 7–12 inicializa e confirma os dados. 13–17 cria administrador novo ou relata recusa. app/observability.py 8–9 e 39 aplica a autorização híbrida só à consulta do painel.
- app/team.py 1–19 reutiliza sessões. 22–29 lista chamados, 32–56 valida movimentações. 59–65 carrega scripts compartilhados. 92–121 monta início. 124–138 conserva quadro sem formulário duplicado. 141–153 entrega recursos locais com cabeçalhos do console.
- app/session.js 1–6 identifica página e canal entre abas. 7–21 monta formulário e explicação com HTML fixo. 22–28 define idiomas. 29–36 prepara requisição de mesma origem. 37–40 trata falhas. 41–53 mostra perfil e restrições por idioma. 54–58 abre formulário. 59–68 evita reenvio, sincroniza abas e limpa senha. 69–76 envia login e saída e revalida restauração de página. 77–82 confere sessão ao voltar à aba. 83–94 escolhe controles, vencimento e sinaliza páginas prontas.
- 95–100 abre gestão sob demanda. 101–107 escreve texto seguro no histórico. 108–114 cria linhas por conta. 115–127 confirma ações e trata falhas. 128–134 mostra auditoria ao abrir. 135–145 cadastra operador e limpa segredo. 147 exibe falha de inicialização.
- app/board.js 494–510 usa cookie e cabeçalho nas escritas. 763–768 inicia o quadro somente com identidade. app/dashboard.html 10 importa sessão e 99–112 substitui o campo da chave por gestão e histórico. app/dashboard.js 460–478 consulta com cookie e revalida falhas. 548–553 dispara a consulta administrativa. Foram removidos os leitores da chave e o login isolado.
- app/dashboard.css 1612–1617 organiza perfil e explicação. 1618–1620 sinaliza erros. 1621–1624 alinha contas e registros. 1625–1628 adapta formulários ao celular.
- tests/test_team.py 14–25 separa cookies dos operadores concorrentes. 49–60 testa acesso anônimo, origem e cabeçalho. 61–68 confere atributos e dados. 69–78 verifica criação e restrições. 79–88 confirma revogação e expiração. 91–100 rejeita HTTP na rede local.

### Histórico visual anterior à sessão unificada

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
