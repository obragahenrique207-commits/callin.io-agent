# Página inicial e Kanban de operadores

## Operação

1. No .env local configure AGENT_PHONE com o número atribuído ao agente Callin, incluindo + e código do país. Confirme o destino na conta. O número do participante autorizado a testar pode ser diferente. Sem um destino válido a página informa indisponibilidade. O botão tel abre o discador do dispositivo.
2. Na pasta do projeto, cadastre cada operador com uma senha individual no terminal. O cadastro local exige acesso à máquina e ao banco. Use o mesmo DATABASE_PATH do backend.

~~~powershell
.\.venv\Scripts\python.exe -m scripts.add_operator
~~~

3. Reinicie o backend conforme o README e abra http://127.0.0.1:8000/. Em /kanban, entre com a conta criada. Em /dashboard, administradores acessam os indicadores com a mesma sessão. Consulte [perfis](sessoes.md). Após consultar, use o link de chamados sem responsável para abrir a fila filtrada.
4. Um chamado confirmado pela ferramenta entra em Novo. Assumir chamado grava o nome do operador e muda o estado para Em atendimento. O responsável pode mover para Aguardando retorno ou Resolvido, ou retomar o atendimento. Atualizar consulta novamente. Os cartões são paginados em grupos de 50 no conjunto das colunas.
5. A sessão dura uma hora. O navegador mantém um cookie HttpOnly. Recarregar preserva a sessão e Sair a revoga no banco. Dashboard e Kanban são locais. A publicação da interface para usuários externos exige projeto de acesso HTTPS próprio.

## Implementação e decisões

O sistema anterior gravava protocolos confirmados em tickets e os listava no dashboard. O quadro usa esses mesmos registros. A inicialização acrescenta tabelas de operadores, sessões, atribuições e histórico. Chamados antigos em open sem atribuição entram em Novo. A transação de escrita verifica responsável e estado anterior antes de alterar tickets e registrar a movimentação. Nenhum cadastro de demonstração é criado na base real. A senha individual é derivada com scrypt e salt aleatório. O banco guarda apenas a impressão digital do token.

## Falhas e evidência

- 401 em consulta indica sessão inválida ou vencida. Entre novamente. O atendimento por voz continua independente.
- 403 ao mover indica outro responsável. Atualize o quadro e confira o cartão.
- 409 indica disputa de atribuição, estado já alterado ou tentativa de mover sem assumir. Atualize antes de repetir.
- Falta de telefone impede iniciar a ligação a partir da página. Confira AGENT_PHONE e reinicie a API.
- A suíte local usou banco temporário e contas fictícias. Verificou chamada tel configurada, recusa de acesso anônimo, login, disputa simultânea, movimentação, histórico e logout. A chamada real e o uso simultâneo por browsers de pessoas diferentes permanecem pendentes.

Evolução de laboratório pré-evento com auxílio do Codex, usando FastAPI, SQLite e recursos nativos do navegador. A demonstração de utilidade pode acompanhar um único protocolo da voz à resolução. Registrar separadamente o resultado da chamada consentida e a evolução nas 48 horas, conforme https://callin.io/hackathon.
