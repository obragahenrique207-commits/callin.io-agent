# Mapa de código do dashboard e webhook

## Python

- `app/config.py:11` lê o token exclusivo. `app/main.py:17, 30–32, 38` importa o roteador, valida o token e registra as rotas. `app/db.py:36` indexa a data dos eventos.
- `app/webhook.py:1–8` importa validação e define o limite. `11–12` compara tokens em tempo constante. `15–23` exige JSON e limita a leitura. `26–33` rejeita JSON inválido ou vazio. `34–45` procura identificador textual na raiz ou em data. `46–50` usa o corpo canônico como alternativa, calcula SHA-256 e converte erros em 422.
- `app/observability.py:2–13` carrega dependências, roteador e pasta dos recursos. `14–20` restringe cache, scripts e enquadramento da página. `23–35` serve os três arquivos locais. `38–49` exige chave administrativa, consulta catálogo e registros limitados e agrega contagens. `52–63` autentica o webhook, calcula a impressão digital e grava uma única linha por identidade.
- `app/gateway.py:9` importa validação. `24–31` limita requisições por minuto. `34–50` verifica o segredo no caminho, limita o corpo e encaminha ao backend com Bearer. `53–78` mantém a lista de ferramentas, autenticação e encaminhamento com o mesmo limite de tráfego.

## Interface

- `app/dashboard.html:1–8` define idioma, título e recursos locais. `11–17` apresenta título, entrada de chave e ações. `18–26` reserva as áreas de indicadores e tabelas.
- `app/dashboard.css:1–7` define cores e títulos. `8–10` organiza formulário e botões. `11–17` estiliza cartões e tabelas com rolagem horizontal.
- `app/dashboard.js:1–2` localiza elementos e controla cancelamento. `3–13` monta tabelas usando texto seguro. `14–17` limpa os dados. `18–21` cancela e limpa a sessão. `22–33` consulta com Bearer e trata falhas. `34–39` cria indicadores. `40–43` preenche tabelas e informa o resultado. `44–47` trata erros de conexão.

## Testes

- `tests/test_observability.py:1–23` prepara banco temporário e credenciais fictícias. `26–38` verifica acesso e isolamento. `41–53` verifica autenticação, privacidade e duplicação. `56–65` verifica entradas inválidas e alternativa de identidade. `68–91` verifica encaminhamento. `94–106` percorre gateway e API com transporte local e confere persistência.

## Atualização visual posterior

Para as linhas atuais dos arquivos de interface, consulte [mapa-visual-dashboard.md](mapa-visual-dashboard.md).
