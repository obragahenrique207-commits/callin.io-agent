# Arquitetura

A Callin conduz a conversa e chama ferramentas HTTP. FastAPI valida as entradas. SQLite guarda catálogo, rascunhos, chamados e auditoria. A classificação usa regras locais determinísticas.

O rascunho expira em cinco minutos. A confirmação usa uma transação de escrita e uma chave única para evitar duplicação da mesma operação. A confirmação verbal depende do agente. Uma sessão informada por um cliente com a chave da ferramenta não constitui identidade autenticada.

O laboratório usa serviços fictícios. Em produção, são necessários identidade por usuário, autorização por cliente, validação de origem da sessão, controles de tráfego, retenção e monitoramento. O filtro de resumo é limitado e exige revisão para dados reais.
