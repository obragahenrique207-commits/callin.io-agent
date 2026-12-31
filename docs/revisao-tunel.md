# Revisão do túnel e do backend

## Estado observado antes da mudança

O cloudflared apontava para a porta 8001. O Windows mostrava o gateway escutando apenas em 127.0.0.1 e nenhum serviço na porta 8000. Nesse estado a chamada de ferramenta autenticada não alcança o backend. Inicie primeiro a API, confira GET /ready local e depois inicie o gateway conforme docs/https.md. A verificação foi local. A demonstração HTTPS e a chamada consentida continuam pendentes.

## Falhas, comportamento e recuperação

| Local e causa anterior | Detecção e efeito | Mudança e recuperação |
|---|---|---|
| Gateway aceitava chave curta ou compartilhada com administração em ambiente de desenvolvimento | Uma configuração incorreta permitia usar a mesma credencial em papéis distintos | A ferramenta retorna 503 com configuração inválida. Configure chaves distintas, use pelo menos 24 caracteres para a ferramenta e reinicie. |
| Gateway reclassificava qualquer conteúdo como JSON | Uma integração mal configurada podia chegar ao backend com tipo incorreto | Retorna 415. Configure application/json na ferramenta e tente novamente. |
| Os dois leitores copiavam o bloco antes de conferir o limite | O buffer da aplicação podia ultrapassar o limite durante a leitura | Conferem antes da cópia. Retornam 413 acima de 8 KiB nas ferramentas ou 32 KiB nos eventos. O servidor ainda recebe blocos de transporte. |
| Respostas administrativas JSON não indicavam política de cache | Um cliente intermediário podia conservar os dados | A API acrescenta Cache-Control no-store. |
| Configuração operacional sem limite explícito de concorrência | Requisições simultâneas podiam ocupar conexões | O comando do gateway limita concorrência a 64 e desativa interpretação de cabeçalhos de proxy. Em saturação, aguarde e repita uma consulta. Para confirmação, reconcilie o mesmo rascunho antes de anunciar protocolo. |
| URL secreta do webhook e normalização de caminho | Um redirecionamento poderia repetir um caminho sensível | Desabilitada a correção automática de barra no gateway. Configure a URL exata e preserve logs sem URL. Quem obtiver o endereço completo ainda pode enviar eventos. Rotacione WEBHOOK_TOKEN se divulgado. |

Ao receber falha, o agente deve informar indisponibilidade e só anunciar o protocolo devolvido pelo backend. Esse comportamento de voz exige evidência em chamada. A contagem de tráfego continua por processo. Um Quick Tunnel tem endereço temporário e depende do processo local.

## Mapa das alterações

- app/gateway.py linha 11 configura o roteador. Linhas 60–61 verificam a configuração antes da autenticação já existente. Linhas 66–67 verificam o tipo do corpo. Linhas 70–72 conferem o limite antes de copiar.
- app/webhook.py linhas 20–22 aplicam a mesma ordem ao corpo pós-chamada. app/main.py no middleware audit acrescenta a diretiva de cache imediatamente antes de X-Request-ID.
- tests/test_tunnel_security.py linhas 1–3 importam os componentes, 6–10 isolam as credenciais, 11–15 exercitam a configuração repetida, 16–20 verificam formato, tamanho e bloqueio administrativo, 21–22 liberam o cache de teste.
- docs/https.md linha 12 documenta o comando de inicialização do gateway. Os limites novos se aplicam após reinício.

## Evidência para a entrega

Execute python -m pytest -q na raiz. A suíte usa SQLite temporário e credenciais fictícias. Declare esta revisão de laboratório anterior ao evento e o auxílio do Codex. Foram reutilizados FastAPI, HTTPX e SQLite do projeto. A qualidade técnica pode ser demonstrada nos testes. A confiabilidade telefônica depende da chamada real com identificação do agente como IA.

[Regras do evento](https://callin.io/hackathon) · [Integração Callin](https://callin.io/developers) · [Quick Tunnels](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/)
Resultado observado no repositório após a alteração: 14 testes aprovados em 3,69 s. Um aviso de descontinuação do cliente Starlette/httpx. Processos ativos não reiniciados durante a revisão.

## Verificação operacional · 2026-12-31T00:15:21+00:00

- ERP local — HTTP 200 · SVC-ERP verificado · outage
- ERP público — HTTP 200 · SVC-ERP verificado · outage
- Dashboard local — HTTP 200
- Dashboard público — HTTP 405
- Dados administrativos públicos — HTTP 405

Backend e gateway reiniciados/iniciados em loopback. Consulta com dados do catálogo fictício. Verificação HTTP independente de chamada telefônica. Resultado global: aprovado .

## Teste de webhook pelo túnel · 2026-12-31T00:30:31+00:00

Evento sintético com identificador aleatório, enviado duas vezes por HTTPS. Token omitido.

- Primeira resposta (HTTP, duplicate) — (200, False)
- Segunda resposta — (200, True)
- Dashboard local autenticado, contagem de eventos antes — 0
- Contagem depois — 1
- Resultado — aprovado, um registro adicional.

A contagem foi consultada pela API que alimenta o dashboard. A entrega real pela Callin permanece pendente.
