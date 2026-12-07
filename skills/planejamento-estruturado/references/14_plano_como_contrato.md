# Plano Como Contrato

## Regra Principal

Plano bom preserva decisao e orienta execucao. Ele nao deve depender da memoria
do chat, mas tambem nao deve copiar a proposta inteira.

## O Contrato Deve Guardar

Aplique a correspondência em `references/17_templates_de_planos.md`. A lista
abaixo preserva dimensões possíveis; não exige todas as seções para qualquer
plano. Evidência esperada não é teste realizado; risco não determina tamanho.

- objetivo;
- proposta ou decisao aprovada de origem;
- resumo operacional curto da proposta aprovada;
- fonte controladora;
- fatos observados;
- inferencias;
- questoes abertas;
- decisoes aprovadas;
- detalhes tecnicos herdados da proposta;
- blocos aprovados por Lucas;
- proposto pela IA;
- exemplos concretos;
- escopo e fora de escopo;
- arquivos/pastas afetados;
- WBS;
- RAID;
- rollback ou plano de retorno;
- entregas esperadas;
- validacao;
- gates humanos;
- o que nao pode mudar sem aprovacao;
- handoff portavel.

## Separacao Obrigatoria

| Camada | Regra |
|---|---|
| Fato observado | Observação sustentada por fonte, arquivo ou teste. Uma decisão registrada prova a escolha, não a verdade factual da hipótese usada para justificá-la. |
| Inferencia | Conclusao do agente; deve ser marcada como inferencia. |
| Questao aberta | Duvida que ainda pode mudar escopo, risco ou execucao. |
| Bloco aprovado | Texto, nome, regra, caminho ou decisao aprovada por Lucas. |
| Proposto pela IA | Sugestao ainda nao aprovada. |
| Exemplo concreto | Caso usado para guiar entendimento; nao vira regra sozinho. |

Recomendacao da IA nao e decisao aprovada. Bloco aprovado nao deve ser
reescrito sem gate humano.

## Proposta, Plano, Task E Execucao

- proposta decide caminho;
- plano transforma caminho aprovado em ordem, local, dependencia, criterio de
  pronto e validacao;
- task rastreia execucao;
- execucao altera arquivos, sistemas ou estado.

Resolva dependências e decisões materiais antes da ação afetada. Reconheça
autorização existente; não crie proposta ou tarefa como etapa ritual.

## Regra De Heranca Da Proposta

O plano deve herdar da proposta somente o que afeta execucao:

- decisao aprovada;
- restricao;
- dependencia;
- risco;
- arquivo, pasta ou sistema afetado;
- criterio de pronto;
- validacao;
- gate humano.

O plano nao deve repetir alternativas rejeitadas, discussoes longas ou
justificativas que nao mudam a execucao. Use link, caminho ou resumo curto para
preservar a origem.

## Rollback E Entregas

Quando houver execução futura, declare entregas e destinos pertinentes.
Tratamento de retorno é exigível quando os efeitos pedirem conter, corrigir
ou desfazer; pode consistir em parar e esclarecer, sem exclusão automática:


- rollback ou plano de retorno;
- entregas esperadas;
- arquivos, pastas, relatorios ou pacotes previstos.

Se retorno não se aplicar, uma justificativa no ponto pertinente basta quando
necessária à conferência; não crie seção extensa vazia. Preserve literalmente
conteúdo protegido; resumo não substitui exemplo contratual autorizado.
