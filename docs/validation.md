# Validação local

## Verificação após o login único

A suíte mais recente registrada em [REGISTRO](REGISTRO.md) tem 17 testes aprovados e um aviso. As contagens abaixo pertencem a etapas anteriores.

Nova verificação independente com dois servidores HTTP no mesmo processo Python, em threads Uvicorn separadas, portas temporárias de loopback, chave fictícia e SQLite descartável. Sem cookie ou chave de administrador, POST das seis rotas passou pelo gateway. Consulta ERP, classificação, preparação, confirmação, consulta de protocolo e recomendação de encaminhamento retornaram 200. confirmed=false retornou 409 com zero registros. Duas confirmações positivas do mesmo rascunho produziram o mesmo protocolo e apenas um registro. A recomendação não transferiu a chamada. Sem chave, consulta recusada com 401. Dashboard, API administrativa, sessão e login não foram expostos pelo gateway. Servidores encerrados.

Para reproduzir, siga [configuração](../integrations/callin_setup.md) e [contratos](../integrations/tool_contracts.md) com dados fictícios. No painel real, verificar se a variável dinâmica chega igual nas três ferramentas, se o agente aproveita o draft_id retornado, se respeita a recusa e se pronuncia o protocolo correto. Registrar horário, latência, resultado e correção sem dados pessoais. Nenhum túnel ou chamada real foi usado nesta verificação.

## Histórico do dashboard e webhook

A suíte daquela etapa executou 13 testes com sucesso e um aviso de descontinuação do cliente de testes Starlette/httpx. Os testes novos verificaram autenticação administrativa, isolamento do gateway, limite e formato do corpo, deduplicação e encaminhamento até SQLite com transporte HTTP local simulado. A entrega real da Callin continua pendente.

## Resultados observados

Python 3.12.13 no Windows. A execução inicial de pytest terminou com **8 testes aprovados e 1 aviso**. O aviso informa que o cliente de testes Starlette está descontinuando a integração com httpx. A compatibilidade atual foi confirmada pela execução.

Os testes cobriram saúde, autenticação separada, catálogo, dados inválidos, classificação, expiração, sessão incorreta, concorrência, ambiguidade, substituição de rascunho, falha de banco e timeout simulado do cliente Callin. Também verificaram que o erro de validação não devolve o segredo de exemplo.

Uvicorn respondeu com ok em /health e /ready na porta local 18765. O processo de validação foi encerrado após a consulta. O simulador local criou um protocolo no banco de laboratório.

## Comandos executados

```powershell
python -m pytest -q --basetemp=data/pytest-lab-run-04 --tb=short
python -m scripts.simulate_call
python -m uvicorn app.main:app --host 127.0.0.1 --port 18765
```

Os comandos usaram o Python da pasta .venv. O servidor foi iniciado em processo separado e consultado por HTTP. A primeira execução de pytest encontrou erro de acesso ao diretório temporário do Windows. A execução posterior usou uma pasta temporária exclusiva.

## Pendências da Callin

Ainda falta vincular ferramentas e documentos ao agente na conta, configurar HTTPS acessível e verificar a origem da sessão. Testar chamadas autorizadas, confirmação verbal, comportamento diante de HTTP não 2xx, latência e transferência humana. A consulta autenticada à API Callin foi testada com timeout simulado e aguarda credencial para validação real.

O dashboard local e o receptor pós-chamada foram implementados. Consulte docs/dashboard-webhook.md para as verificações locais. O painel deve confirmar o formato de envio e a entrega real do webhook. Os cenários RG-01 a RG-13 exigem evidência de conversa para validar comportamento do modelo.

## Limites do laboratório

A confirmação booleana depende da conduta do agente. O backend vincula o rascunho à sessão informada e impede repetição concorrente do mesmo rascunho. A identidade do usuário exige autenticação adicional em produção. O filtro de dados sensíveis é parcial. Configure limites de tráfego, retenção e proteção HTTPS antes de exposição pública.

As métricas disponíveis são locais e agregadas. A qualidade da voz, a taxa de sucesso telefônica e o p95 de chamadas reais ainda precisam ser medidos.
