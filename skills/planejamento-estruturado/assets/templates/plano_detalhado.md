# Plano Detalhado - <tema>

Modelo principal de plano amplo. Aplicar `references/17_templates_de_planos.md`
e, para tipo tecnico, `references/06_plano_tecnico_e_arquitetura.md`.
Representar apenas as condicoes aplicaveis; nao exigir outro modelo tecnico
completo, nem executar o alvo para declarar o plano pronto.

Conteudo: [Identificacao](#identificacao-do-plano) · [Origem](#origem-e-contexto-protegido) · [Escopo](#escopo-e-estrutura) · [Preparacao](#preparacao-suficiente) · [Entregas](#entregas-e-dependencias) · [Verificacao](#validacao-e-retorno) · [Fechamento](#autorizacao-qualidade-e-continuidade).

## Identificacao Do Plano

| Campo | Valor |
|---|---|
| Tema e tipo | tecnico/produto/operacional/validacao/outro |
| Data, autor e revisao conhecida |  |
| Situacao do documento | rascunho / pronto para validacao / aprovado / reprovado |
| Local e nome reais, se salvo |  |
| Template usado, se salvo | `assets/templates/plano_detalhado.md` |

## Origem E Contexto Protegido

**Objetivo verificavel:** <resultado completo e como reconhecer a entrega>.

**Proposta ou decisao de origem:** <fonte, secao, revisao conhecida e alcance>.

**Resumo operacional permitido:** <o que orienta o trabalho; distinguir debate
resumivel de detalhe herdado que muda a execucao>.

| Item de contexto | Conteudo e origem |
|---|---|
| Fatos observados |  |
| Hipoteses/inferencias e como conferir |  |
| Proposto pelo agente, ainda nao decidido |  |
| Detalhes tecnicos herdados |  |
| Questoes abertas e novas decisoes bloqueantes |  |
| Debate que pode ser omitido ou resumido |  |

### Literal E Interpretacao

| ID/origem | Bloco ou exemplo contratual literal | Interpretacao identificada | O que nao pode mudar |
|---|---|---|---|
|  | <copiar exatamente> | <derivada, sem substituir o original> |  |

Usar matriz de transferencia somente se necessaria: <caminho real e revisao
conhecida, ou contexto ja suficientemente preservado aqui>.

### Decisoes Herdadas E Traducao Tecnica

| ID e origem da decisao vigente | Decisao / pode resumir? | Consequencia tecnica, se houver | Entrega afetada | Dependencia | Validacao |
|---|---|---|---|---|---|
|  |  |  |  |  |  |

## Escopo E Estrutura

**Inclui:** <entregas e limites>.
**Fora de escopo:** <exclusoes e itens que nao devem ser alterados>.

### Arquitetura Ou Estrutura Proposta, Quando Aplicavel

<Componentes, dados, interfaces e relacoes que mudam a entrega; desenho somente
se ajudar. Nao inventar arquitetura para preencher o modelo.>

### Arquivos Ou Areas Afetadas

| Caminho ou area | Tipo de impacto | Limite/preservacao |
|---|---|---|
|  | criar/modificar/ler/validar/nao tocar |  |

## Preparacao Suficiente

| Item | Tratamento pertinente |
|---|---|
| Fonte controladora e fontes auxiliares |  |
| Pesquisa aplicada ou dispensa e base |  |
| Achados relevantes e fontes rejeitadas, se houver |  |
| Verificacao previa de suficiencia (preflight) | entradas, destino, limites e dependencias que podem invalidar a proxima acao |
| Protocolo interno e perfis utilizados, se houver |  |
| Dependencia externa obrigatoria e alternativa | manter suficiente sem plugin, outra skill global ou subagente real |
| Efeito destrutivo, risco aceito e sua origem, autorizacao necessaria |  |

| Pre-requisito, lacuna ou bloqueio | Parte dependente | Tratamento/condicao de liberacao |
|---|---|---|
|  |  |  |

## Entregas E Dependencias

### WBS Ou Sequencia

WBS significa estrutura de decomposicao do trabalho. Aplicar
`references/19_wbs_raid_plano_vivo.md`. Evidencia esperada nao e resultado obtido.

| ID | Entrega | Acao | Dependencia | Arquivos ou areas | Criterio de pronto | Evidencia esperada |
|---|---|---|---|---|---|---|
| WBS-001 |  |  |  |  |  |  |

### Riscos, Acoes, Problemas E Decisoes

| Tipo | ID | Item e impacto | Tratamento | Origem/entrega relacionada |
|---|---|---|---|---|
| risco/acao/problema/decisao |  |  |  |  |

### Dependencias E Estimativas

| Dependencia e tipo | Item afetado | Condicao de liberacao | Consequencia da falta | Estimativa, se util e sustentada |
|---|---|---|---|---|
|  |  |  |  |  |

Registros separados, inclusive `assets/templates/registro_raid.md`, somente se
ajudarem a continuidade; nao duplicar informacao ja suficiente no plano.

## Validacao E Retorno

### Validacao Por Entrega

| Entrega/requisito | Criterio de pronto | Procedimento | Resultado esperado | Evidencia esperada | Observado, somente se conferido |
|---|---|---|---|---|---|
|  |  |  |  |  |  |

Em repeticao com risco de propagacao, indicar primeira unidade valida
autorizada, conferencia antes da expansao e reconciliacao integral. Respeitar
unidade indivisivel e regras distintas entre grupos. Efeito incerto exige
esclarecimento, sem repeticao cega nem reversao automatica.

### Interrupcao, Contencao Ou Retorno

| Situacao aplicavel | Quando interromper | Como conter, esclarecer ou retornar | Evidencia necessaria |
|---|---|---|---|
|  |  |  |  |

<Se nao aplicavel e houver necessidade de registrar, justificar uma vez.>

**Entregas esperadas:** <arquivos, relatorios, alteracoes, validacoes ou outros
resultados; conferir cobertura de todo o acordo>.

## Autorizacao, Qualidade E Continuidade

**Decisoes humanas ainda necessarias:** <escolha, parte dependente e condicao>.
**Alcance ja autorizado:** <origem e limites; nao pedir confirmacao identica>.

Conferir o contrato do tipo e `assets/templates/checklist_pronto.md`. Fonte,
preservacao, heranca, fronteira, retorno aplicavel, entregas, escopo, modelo,
pesquisa, decomposicao, risco, validacao, portabilidade, autorizacao e
completude sao conferencias qualitativas, nao uma segunda soma. Se houver
avaliacao formal, usar `assets/templates/rubrica_qualidade_v4.md`.

**Situacao e passagem de contexto (handoff):** <fontes reais/revisoes conhecidas,
decisoes vigentes, pendencias e proximo passo somente se necessario>.

Admitir concluido; nenhuma acao adicional necessaria. Se faltar requisito,
identificar conclusao parcial, bloqueio localizado ou resultado incerto.
