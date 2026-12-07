# 04 - Maquina De Estado E Ciclos

Objetivo: permitir idas e vindas no planejamento sem perder contexto.

## Macroetapas

```text
ideia_bruta -> conversa_exploratoria -> pesquisa_proporcional -> brainstorm
-> desenho_visual -> diagnostico -> critica_e_atrito -> cortes
-> convergencia -> proposta_final -> plano_detalhado
```

Task futura fica fora desta maquina e so nasce se Lucas pedir.

As macroetapas sao possibilidades de trabalho, nao uma lista obrigatoria.
Selecionar as pertinentes ao pedido; um plano curto nao precisa passar por
descoberta, desenho e proposta quando essas escolhas ja estiverem resolvidas.

## Nomes Antigos E Dimensoes

Preferir os nomes longos em novos registros. Somente no campo de macroetapa,
reconhecer estas equivalencias; nao substituir essas palavras no texto livre,
no tipo do documento ou na situacao de uma decisao:

| Nome antigo | Nome preferido |
|---|---|
| `pesquisa` | `pesquisa_proporcional` |
| `desenho` | `desenho_visual` |
| `critica` | `critica_e_atrito` |
| `proposta` | `proposta_final` |
| `plano` | `plano_detalhado` |

Distinguir situacao do planejamento, macroetapa/ciclo, situacao do documento,
veredito da avaliacao, estado do item transferido, conflito e decisao.
Explicitar o sujeito quando isso alterar a interpretacao; nao exigir sete
campos em toda resposta. Nenhuma mudanca de estado cria autorizacao.

## Ciclos

Repetir ou voltar a uma macroetapa quando houver uma questao necessaria a
resolver ou nova informacao que altere a entrega. Uma falha transitoria pode
justificar nova tentativa delimitada, sem inventar outra hipotese. Refinamento
opcional nao reabre entrega ja suficiente. Respeitar limites reais de tempo,
custo e tentativas; nao inventar limites universais.

Exemplos:

- voltar de convergencia para brainstorm;
- voltar de `plano_detalhado` para `proposta_final` se faltar decisao material;
- voltar de `diagnostico` para `pesquisa_proporcional` se a fonte necessaria for insuficiente;
- voltar de `cortes` para `critica_e_atrito` se o escopo ainda estiver vago.

## Registro Minimo De Transicao

Quando a transicao mudar o artefato ou a continuidade, registrar no controlador
ou registro ja usado, sem criar um arquivo por transicao:

- estado anterior;
- novo estado;
- motivo da transicao;
- decisao ou fonte que provocou a mudanca;
- impacto no artefato principal.

Use JSON de estado somente quando a continuidade justificar.

## Encerrar

Encerrar quando a entrega pedida estiver completa e conferida pelos criterios
aplicaveis. E valido registrar "concluido; nenhuma acao adicional necessaria".
Nao inventar tarefa, pesquisa, revisao ou sugestao para manter o ciclo aberto.

Se faltar requisito aceito, declarar conclusao parcial e a parte pendente,
bloqueio localizado ou resultado incerto. Prosseguir apenas nas partes
independentes autorizadas. A conclusao do plano comprova a entrega documental,
nao a execucao do trabalho planejado.
