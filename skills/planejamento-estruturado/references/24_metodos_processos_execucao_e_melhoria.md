# 24 - Metodos De Processos, Execucao E Melhoria

Objetivo: melhorar fluxo, processo e execucao planejada sem sair da camada de planejamento.

| Metodo | Classe | Uso ativo | Cuidado |
|---|---|---|---|
| Lean / VSM | B | enxergar fluxo, valor e desperdicio | precisa de processo real |
| Teoria das Restricoes | B | identificar gargalo principal | nao assumir gargalo sem dado |
| PDCA/PDSA | A | ciclo de melhoria ou teste | nao usar como plano generico |
| DMAIC | B | melhorar processo medido | precisa dado, escopo e problema definido |
| 5W2H | D | completar acao decidida | nao substituir plano |
| WBS | D | decompor trabalho definido e aprovado no alcance pertinente | nao impor nova proposta para trabalho ja definido nem inventar aprovacao |
| RACI | D | clarear papeis | nao inventar responsaveis |

## Fronteira E Proporcionalidade

Processo e execucao aqui significam planejar. Escrita em producao, automacao real,
envio, pagamento ou alteracao de sistema pertencem ao fluxo de execucao e a sua
autorizacao. Preservar autorizacao ja valida no alcance dado, sem pedir nova
confirmacao por formalidade; o plano, sozinho, nao cria permissao.

Ligar todos os requisitos aceitos a entregas e verificacoes reconheciveis.
Acrescimos opcionais do agente nao ampliam o escopo. Dimensionar separadamente
a estrutura do plano, a pesquisa da incerteza e os controles dos efeitos: uma
operacao conhecida com consequencia relevante pode ter plano curto e controles
fortes. Nao exigir um metodo da tabela quando a sequencia suficiente ja estiver
clara. Para decomposicao isolada, usar somente o bloco pertinente de
`references/19_wbs_raid_plano_vivo.md`.

## Planejar A Conferencia Cedo

Quando houver repeticao e risco de propagar um procedimento ainda nao comprovado:

1. Definir entradas, destino, limites, criterio e evidencia esperada da primeira
   unidade valida autorizada. Resolver antes a dependencia futura que possa
   invalidar essa acao, preservando cobertura do conjunto pedido.
2. Prever a conferencia do efeito dessa unidade antes de expandir. Respeitar a
   unidade indivisivel do sistema: ela pode ser o lote inteiro. Para item unico,
   primeira e ultima conferencia podem coincidir. Nao inventar fracionamento.
3. Prosseguir em grupos observaveis quando o resultado sustentar o procedimento.
   Grupos com regras diferentes precisam de cobertura pertinente; uma amostra
   nao valida automaticamente todos os grupos.
4. Interromper a propagacao no recorte afetado se a evidencia disponivel mostrar
   divergencia que exige correcao ou se o efeito ficar incerto. Definir como
   conter, consultar e liberar essa parte; manter independentes autorizadas.
5. Reconciliar todo o conjunto solicitado antes de declarar conclusao. Conferir
   identidade e resultado de cada entrega, alem da contagem quando pertinente:
   uma duplicacao e uma omissao podem compensar a contagem. O primeiro sucesso
   nao prova o restante.

Usar capacidades realmente disponiveis da ferramenta. No plano, descrever a
conferencia futura e sua evidencia esperada; nao executar para provar que o plano
esta pronto nem apresentar evidencia prevista como resultado observado.

## Efeito Incerto E Nova Tentativa

Resposta perdida ou tempo de espera esgotado nao demonstra falha da acao. Prever
estado incerto e consulta do efeito pelo recurso existente; nao inventar comando,
opcao da ferramenta ou registro que o sistema nao fornece.

Nova tentativa de acao com efeito exige ausencia de efeito demonstrada ou
repeticao segura conforme contrato real da ferramenta. Idempotencia significa
que repetir a mesma solicitacao nao produz efeito adicional; nao presumir seu
suporte, alcance ou chave. Nao planejar reenvio cego, exclusao ou reversao
automatica para resolver a duvida. Se nao for possivel esclarecer, registrar o
resultado incerto e a condicao necessaria para continuar.

Falha transitoria pode justificar tentativa delimitada quando essas condicoes
estiverem satisfeitas, sem exigir uma hipotese nova artificial. Respeitar limites
de tempo, custo e tentativas efetivamente fornecidos. Diante de limite atingido,
encerrar ou suspender a parte conforme o contrato e relatar seu estado; nao
inventar numero universal nem continuar tentando ate obter sucesso.

## Distinguir Os Ciclos De Melhoria

PDCA (*Plan, Do, Check, Act*: planejar, executar, verificar, agir) e PDSA
(*Plan, Do, Study, Act*: planejar, executar, estudar, agir) compartilham a linha
do catalogo, mas nao sao equivalentes em todo uso. Preferir PDSA quando o objetivo
for aprender com um teste: relacionar previsao, observacao e aprendizado. Usar
PDCA quando a referencia pertinente pedir a verificacao do processo; nao trocar
os nomes sem conferir a finalidade. A origem dessa distincao esta em
`references/27_fontes_oficiais_usadas.md`.

Outra rodada precisa resolver questao necessaria. Encerrar pesquisa, revisao ou
melhoria quando o resultado pedido estiver atendido; refinamento opcional nao
reabre entrega suficiente. Requisito exigivel pendente implica conclusao parcial,
bloqueio localizado ou resultado incerto, nunca conclusao integral por soma de
etapas realizadas. Usar `references/13_comandos_de_conversa_e_sugestoes_finais.md`
para o encerramento da conversa.
