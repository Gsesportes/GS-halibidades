# 14 - Transferencia De Contexto Entre Documentos

Conteudo: [Copiar Tudo Nao E Preservar Contexto](#copiar-tudo-nao-e-preservar-contexto) · [Itens Que Nunca Podem Ser Resumidos Sem Aprovacao](#itens-que-nunca-podem-ser-resumidos-sem-aprovacao) · [Itens Que Podem Ser Resumidos Com Fonte](#itens-que-podem-ser-resumidos-com-fonte) · [Proposta Para Plano](#proposta-para-plano) · [Plano Para Task](#plano-para-task) · [Planejamento Para Handoff](#planejamento-para-handoff) · [Conflito Entre Proposta, Plano E Anexo](#conflito-entre-proposta-plano-e-anexo) · [Exemplo Bom](#exemplo-bom) · [Exemplo Ruim](#exemplo-ruim) · [Gate De Bloqueio](#gate-de-bloqueio).

Sumario: [preservacao](#copiar-tudo-nao-e-preservar-contexto),
[proposta para plano](#proposta-para-plano), [plano para task](#plano-para-task),
[handoff](#planejamento-para-handoff), [conflitos](#conflito-entre-proposta-plano-e-anexo),
[exemplos](#exemplo-bom) e [bloqueios](#gate-de-bloqueio).

Objetivo: impedir que proposta boa vire plano resumido, que plano resumido vire
task incompleta e que a IA execute algo diferente do que Lucas aprovou.

Regra principal:

```text
Toda conversao entre proposta, plano, task, handoff ou documento derivado
precisa declarar o que foi herdado, onde entrou e o que foi resumido.
```

Transferencia de contexto e gate. Nao e auditoria opcional depois do erro.
Conferir a heranca na propria conversao, com registro proporcional. Isso nao
exige outro arquivo ou outra rodada quando o vinculo ja estiver verificavel.

## Copiar Tudo Nao E Preservar Contexto

Copiar tudo cria ruido. Resumir demais perde contrato.

Preservar contexto significa:

- manter decisoes aprovadas em forma executavel;
- manter texto literal quando Lucas aprovou texto literal;
- manter fora de escopo visivel;
- manter exemplos-contrato como requisito, restricao ou teste;
- manter caminho, nome, ordem e bloco aprovado sem reinterpretar;
- resumir apenas justificativas, debates e contexto que nao mudam execucao.

## Itens Que Nunca Podem Ser Resumidos Sem Aprovacao

- decisao aprovada por Lucas;
- texto literal aprovado;
- regra de comportamento;
- caminho de arquivo;
- nome aprovado;
- bloco de codigo aprovado;
- criterio de pronto;
- restricao;
- fora de escopo;
- exemplo marcado como contrato;
- dependencia, ordem ou validacao que afeta execucao.

## Itens Que Podem Ser Resumidos Com Fonte

- debate exploratorio;
- justificativa longa;
- alternativas nao escolhidas;
- contexto narrativo que nao muda execucao;
- opcoes descartadas, desde que o descarte e motivo fiquem preservados.

## Proposta Para Plano

Antes de criar plano:

1. Identificar proposta-controlador ou decisao vigente, com origem, alcance e
   revisao conhecida. Nao criar proposta para decisao ja suficientemente definida.
2. Listar decisoes aprovadas, textos literais, exemplos-contrato e fora de escopo.
3. Definir onde cada item entra no plano.
4. Declarar o que foi resumido e por que pode ser resumido.
5. Manter pendente a conversao afetada se alguma decisao aplicavel nao tiver destino.

Destino recomendado no plano:

| Origem | Destino no plano |
|---|---|
| decisao aprovada | decisoes herdadas, escopo, etapa ou gate |
| texto literal | bloco aprovado ou criterio de pronto |
| exemplo-contrato | requisito, restricao ou teste |
| fora de escopo | secao fora de escopo |
| caminho/nome | local, arquivo afetado ou entrega |
| ordem/dependencia | WBS, dependencia ou sequencia |

## Plano Para Task

Antes de criar task:

1. Confirmar que o plano cita a proposta ou decisao de origem.
2. Confirmar que as decisoes herdadas estao no plano.
3. Preencher ou revisar a matriz de transferencia pertinente ao fluxo da task.
4. Confirmar que cada criterio de pronto tem procedimento de verificacao e
   evidencia esperada, sem afirmar que a verificacao ja ocorreu.
5. Bloquear task se houver item aprovado sem destino.

Regra:

```text
Task nao corrige plano incompleto.
Plano incompleto volta para correcao antes da task.
```

## Planejamento Para Handoff

Antes de criar handoff:

1. Recuperar qual documento real e fonte controladora do recorte atual, com
   revisao quando conhecida; modelo vazio nao e fonte de estado.
2. Listar decisoes vigentes com origem e alcance, fora de escopo, arquivos
   principais, autorizacoes ainda validas e restricoes.
3. Indicar onde o debate completo vive, se ele nao couber no handoff.
4. Declarar o proximo passo seguro, ou nenhuma acao adicional necessaria, sem
   ampliar autorizacao nem pedir novamente uma autorizacao que continua valida.
5. Bloquear handoff se a proxima IA receberia uma versao resumida que muda
   decisao, escopo, ordem, caminho ou criterio de pronto.

Handoff deve preservar:

- objetivo vigente;
- fonte controladora;
- decisoes vigentes, sua origem, revisao conhecida e alcance;
- fora de escopo;
- arquivos principais;
- estado atual;
- proximo passo seguro;
- alcance autorizado e restricoes de task, execucao ou producao.

Handoff nao deve carregar debate inteiro, mas deve apontar onde o debate vive.
Preservar o vinculo entre decisao/requisito, entrega, criterio e evidencia
esperada ou obtida, qualificando o que ja foi conferido. Ler IDs locais junto
da origem. Uma decisao substituida fica no historico; um resumo antigo nao
prevalece sobre a decisao vigente disponivel.

## Conflito Entre Proposta, Plano E Anexo

Ordem de autoridade:

1. decisao explicita vigente de Lucas para o recorte;
2. proposta-controlador aprovada;
3. plano aprovado;
4. anexo/fonte auxiliar;
5. inferencia da IA.

Se um anexo contradiz proposta-controlador, conferir fonte, revisao e alcance.
Aplicar a decisao vigente quando ela resolver o conflito; senao, registrar a
divergencia e pedir a decisao material faltante. Bloquear somente a parte
dependente. Data do resumo e versao do formato nao provam vigencia.

## Exemplo Bom

Proposta aprovada:

```text
O modo completo sera sempre o principal. Nao e para resumir nada.
```

Plano derivado correto:

```text
Texto literal herdado: O modo completo sera sempre o principal. Nao e para resumir nada.
Interpretacao derivada: manter o modo completo como principal e preservar integralmente
o conteudo abrangido por essa decisao, sem substituir o original por esta interpretacao.
Verificacao planejada: comparar o conteudo derivado com a fonte aprovada e conferir
que nenhum requisito ou trecho protegido foi resumido ou omitido.
```

## Exemplo Ruim

Plano derivado ruim:

```text
Criar modo completo e modo resumido para facilitar uso.
```

Problema: reinterpretou decisao aprovada e criou comportamento oposto.

## Gate De Bloqueio

Bloquear qualquer conversao entre proposta, plano, task, handoff ou documento
derivado quando:

- item aprovado aparece como "talvez" sem motivo;
- texto literal aprovado foi reescrito;
- fora de escopo sumiu;
- exemplo-contrato virou exemplo opcional;
- criterio de pronto nao virou validacao;
- caminho aprovado mudou;
- task seria criada sem a matriz pertinente ou sem heranca conferida;
- handoff nao cita fonte controladora ou proximo passo seguro/encerramento;
- documento derivado troca ordem, nome, caminho, responsavel, gate ou criterio
  de pronto sem decisao explicita de Lucas.

Veredito permitido:

```text
aprovado
corrigir antes de seguir
bloquear conversao
```

O veredito se refere a transferencia, nao a autorizacao da acao. Corrigir ou
bloquear o recorte atingido, preservando partes independentes e permissoes
ainda validas. Nao declarar transferencia completa com item aceito perdido.
