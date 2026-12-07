# Risco, Gates E Confirmacao

Confirmação humana significa autorização pertinente ao efeito, não repetição
de uma pergunta já respondida. Reconheça autorização ainda válida no seu alcance
conforme `references/01_fronteira_proposta_plano_task_execucao.md`. Risco define
controles; quantidade de relações e continuidade definem estrutura documental.

## Niveis De Risco

| Nivel | Exemplo | Gate |
|---|---|---|
| baixo | documento simples, plano local | pode seguir com registro |
| medio | skill, refatoracao, automacao, dependencia externa | validar antes de executar |
| alto | produção ou dados importantes | conferir autorização humana pertinente já existente ou obter a faltante |
| crítico | exclusão em massa, segredo, dinheiro, ação irreversível | parar só a parte sem autorização/controle necessário e obter o que falta |

## RAID

Use RAID para nao misturar problemas:

| Letra | Nome | Definicao |
|---|---|---|
| R | risco | pode acontecer |
| A | acao | resposta planejada |
| I | issue/problema | ja aconteceu |
| D | decisao | escolha que precisa ser feita ou foi aprovada |

## Gates Humanos

Confira autorização pertinente nos casos abaixo. Se já existe e o alcance não
mudou, não exija nova rodada. A dúvida bloqueia a ação dependente, não todo o
planejamento. Um pedido pode aprovar o conteúdo e autorizar a ação simultaneamente:


- houver risco alto ou critico;
- houver acao irreversivel;
- houver promocao para producao;
- houver alteracao global;
- houver dependencia externa obrigatoria;
- houver mudanca em nome, caminho, regra ou texto aprovado por Lucas;
- faltar decisão material para o caminho solicitado; um pedido já definido
  não precisa de proposta prévia só para gerar uma nova aprovação.

## Travas

- Rollback em plano e so planejamento; nao executar rollback real sem ordem.
- Nao apagar evidencia para deixar laboratorio limpo.
- Fallback precisa ser declarado.
