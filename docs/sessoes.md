# Login único do CallSafe Desk

## Antes e depois

O navegador antes recebia uma chave administrativa digitada e o quadro perdia o login ao recarregar. Agora o backend valida uma conta, entrega um cookie temporário e consulta o perfil no SQLite a cada solicitação protegida. Um cookie é um valor que o navegador envia automaticamente ao mesmo host. O login por voz não existe.

| Perfil | Permissões |
| --- | --- |
| Visitante | Início, explicação de permissões e ligação quando AGENT_PHONE estiver configurado |
| Operador | Também lista o quadro, assume chamados livres e move os próprios |
| Administrador | Também consulta indicadores, cadastra operadores, altera perfis de terceiros, revoga sessões e lê auditoria |

## Operação

1. Siga o [primeiro acesso](../README.md#primeiro-acesso-administrativo) no PC que hospeda o backend. O comando cria as novas tabelas se necessário. Escolha uma conta individual nova. Não reutilize credenciais de demonstração.
2. Inicie a API na porta 8000. Use sempre o mesmo endereço, por exemplo http://127.0.0.1:8000/. A sessão de localhost é distinta. Acesse Entrar, depois Monitoramento. Se a página já estiver aberta ao atualizar o código, reinicie o backend e recarregue.
3. Em Equipe e auditoria, crie uma conta individual para cada operador. Só eleve contas confiáveis. Alterar perfil invalida as sessões anteriores. Para baixar seu próprio privilégio, outro administrador precisa fazer a alteração. Encerrar sessões permite novo login com a senha existente. O painel lista as 20 últimas mudanças de acesso e 20 movimentações, em UTC.
4. Para demonstrar, mantenha uma aba autenticada no painel e abra o Kanban em outra. Após chamada consentida, clique em Atualizar e confira o protocolo. Assuma e resolva o chamado. Sair invalida a sessão desse navegador. Use outro perfil de navegador para demonstrar o bloqueio do operador.

## Entradas, saídas e segurança

POST /team/login recebe name e password. A senha passa por scrypt com salt individual. O navegador recebe só nome e cookie HttpOnly, inacessível ao JavaScript. O banco guarda a impressão SHA-256 do identificador aleatório por uma hora. A troca de login rotaciona a sessão. O antigo token Bearer de operador deixa de ser aceito. GET /team/session retorna perfil e, quando autenticado, nome e vencimento. POST /team/logout revoga a sessão. GET e POST /team/users listam e criam contas. POST /team/users/access recebe name e action (operator, admin ou revoke). Os perfis são conferidos no servidor. A chave ADMIN_API_KEY continua disponível a clientes técnicos da API.

SameSite Strict restringe o envio do cookie entre sites. A defesa contra requisições forjadas (CSRF) exige o cabeçalho X-CallSafe com valor console em escritas e verifica Origin e Sec-Fetch-Site quando presentes. Manter a política de mesma origem. HTTPS usa cookie Secure com prefixo __Host-. HTTP é permitido para a sessão somente em desenvolvimento no endereço de loopback. Cookies não isolam portas. Use host dedicado e confiável em produção. O gateway não deve publicar o console. A mudança não instala certificado nem abre portas.

## Falhas e recuperação

| Detecção e causa | Impacto e recuperação |
| --- | --- |
| 401, login recusado ou sessão vencida | Dados bloqueados. Entre de novo com a conta individual. |
| 403, perfil insuficiente, origem divergente ou HTTP remoto | Confira o perfil e o endereço. Em produção, verifique HTTPS e configuração do proxy confiável. |
| 409, nome já cadastrado | Cadastro recusado. Escolha um nome livre. |
| 429, 20 tentativas em um minuto por processo | Novos logins aguardam até a janela liberar. O limite é compartilhado no laboratório. Antes de escalar, distribuir o controle entre instâncias. |
| Falha de rede ao sair | A revogação não está garantida. Restabeleça a rede e repita Sair ou solicite revogação por outro administrador. |

A IA continua a triagem pelas ferramentas independentes. Nunca peça senha por voz. A alteração do prompt local precisa ser publicada e testada na conta Callin. A revogação bloqueia novas consultas. Dados já exibidos em outro dispositivo podem permanecer até recarregar, voltar à aba ou expirar. Não há atualização contínua.

## Evidências

Ver [registro](REGISTRO.md) e [mapa](code_map.md). A separação de perfis e a recuperação de falhas são demonstráveis no console. A integração de voz exige uma chamada própria ou consentida, identificação da IA e confirmação. Rever [regras](https://callin.io/hackathon) e [integração](https://callin.io/developers) na entrega.
