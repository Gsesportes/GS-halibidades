# Decomposicao, Registro RAID E Plano Vivo

## Decomposicao Isolada

Usar WBS (Work Breakdown Structure, estrutura de decomposicao do trabalho) para
ligar entregas verificaveis ao trabalho necessario. Se o pedido for apenas
esta decomposicao, terminar nela, sem exigir plano amplo, pesquisa ou registros
adicionais que nao atendam a uma necessidade concreta.

Para decomposicao detalhada, representar sete componentes:

| ID | Entrega | Acao | Dependencia | Arquivos ou areas | Criterio de pronto | Evidencia esperada |
|---|---|---|---|---|---|---|
| Identificacao local | Resultado observavel | Trabalho necessario | Condicao ou entrega anterior | Destino afetado | Condicao verificavel | O que permitira conferir |

Usar identificador local junto da origem do plano. Declarar ausencia de
dependencia quando conhecida; nao inventar caminhos. Distinguir evidencia
esperada de resultado ja obtido. Preservar a relacao entre decisao/requisito,
entrega, dependencia e verificacao; decompor somente ate esse vinculo ficar
claro. Em sequencia curta, texto equivalente pode representar as relacoes.
A secao de decomposicao de `assets/templates/plano_detalhado.md` serve de modelo
sem obrigar suas demais secoes.

## Registro RAID E Dependencias

Conservar a variante local RAID: Risks, Actions, Issues, Decisions (riscos,
acoes, problemas e decisoes). Usar somente as categorias pertinentes.

| Tipo | Significado |
|---|---|
| Risco | Evento que pode acontecer |
| Acao | Resposta planejada, ligada ao item que atende |
| Problema (issue) | Situacao que ja aconteceu |
| Decisao | Escolha pendente ou vigente, com origem quando relevante |
| Dependencia | Condicao ou entrega de que outro item precisa; nao e risco por si |

Registrar dependencias separadamente, ligando item afetado, condicao de
liberacao e consequencia da falta. Quando necessario, identificar quem ou o que
pode resolver a condicao. Usar `assets/templates/registro_raid.md` para um
registro isolado; concluir o registro pedido sem gerar plano completo.

## Plano Vivo

Manter registro persistente quando o trabalho for longo, atravessar conversas
ou estiver sujeito a mudancas que afetem a continuidade. Reutilizar os
documentos reais; nao criar um registro separado para cada campo.

Representar situacao atual, objetivo vigente, revisao real do plano quando
conhecida, progresso, mudancas e seus motivos, impacto em escopo/prazo/risco/
validacao, decisao relacionada, pendencias e proximo ponto de conferencia se
necessario. A versao do formato do estado nao e a revisao do plano.

Antes de integrar mudanca, consultar a fonte atual da decisao e seus derivados
afetados. Preservar historico, literal, alcance e autorizacao validos. Mudanca
material em escolha humana, escopo, nome, caminho, risco aceito ou criterio
requer a decisao pertinente quando ainda nao autorizada; nao repetir uma
confirmacao ja dada nem reabrir todo o plano por rotina.

Registrar o que foi feito, o que falta e o que esta bloqueado apenas com base
no observado. Plano vivo nao autoriza execucao automatica. Quando requisitos
estiverem atendidos, encerrar; nenhuma acao adicional necessaria e uma saida
valida. Para regras de retomada, usar `references/05_estado_json_e_handoff.md`.
