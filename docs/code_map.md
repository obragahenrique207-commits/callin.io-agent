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
