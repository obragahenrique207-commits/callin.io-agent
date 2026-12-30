# Validação local

## Resultados observados

Python 3.12.13 no Windows. A execução final de pytest terminou com **8 testes aprovados e 1 aviso**. O aviso informa que o cliente de testes Starlette está descontinuando a integração com httpx. A compatibilidade atual foi confirmada pela execução.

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

O webhook pós-chamada não está implementado. O painel deve confirmar o contrato e a autenticação disponíveis. Os cenários RG-01 a RG-13 exigem evidência de conversa para validar comportamento do modelo.

## Limites do laboratório

A confirmação booleana depende da conduta do agente. O backend vincula o rascunho à sessão informada e impede repetição concorrente do mesmo rascunho. A identidade do usuário exige autenticação adicional em produção. O filtro de dados sensíveis é parcial. Configure limites de tráfego, retenção e proteção HTTPS antes de exposição pública.

As métricas disponíveis são locais e agregadas. A qualidade da voz, a taxa de sucesso telefônica e o p95 de chamadas reais ainda precisam ser medidos.
