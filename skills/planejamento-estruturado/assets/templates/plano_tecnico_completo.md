# Plano Tecnico Completo - [Tema]

Status: rascunho para validacao.

Modelo mantido para compatibilidade ou escolha expressa. Para novos planos
amplos, preferir `assets/templates/plano_detalhado.md`; nao ler os dois por
rotina. Este modelo continua completo e segue o contrato tecnico de
`references/06_plano_tecnico_e_arquitetura.md` e a aplicabilidade de
`references/17_templates_de_planos.md`. Omitir blocos inaplicaveis sem perder
requisitos aceitos; campos de salvamento somente se houver arquivo.

Conteudo: [Objetivo](#1-objetivo-verificavel) · [Contexto](#2-fonte-e-contexto) · [Preparacao](#5-pesquisa-aplicada) · [Identificacao](#7-identificacao-do-plano) · [Estrutura](#arquitetura-ou-estrutura-proposta-quando-aplicavel) · [Entregas](#12-wbs-ou-decomposicao-sequencial) · [Verificacao](#17-validacao-por-tipo) · [Fechamento](#20-handoff-portavel-ou-proximo-passo).

Camada: execucao planejada, nao decisao de caminho.

## 1. Objetivo Verificavel

[Resultado final em termos conferiveis.]

## 2. Fonte E Contexto

| Item | Valor |
|---|---|
| Proposta ou decisao aprovada de origem |  |
| Fonte controladora |  |
| Fontes auxiliares |  |
| Hipoteses |  |
| Decisoes ja aprovadas |  |
| Lacunas conhecidas |  |

## 3. Contrato De Contexto E Decisao

| Item | Valor |
|---|---|
| Fatos observados |  |
| Inferencias |  |
| Questoes abertas |  |
| Blocos aprovados por Lucas, em texto literal |  |
| Interpretacao derivada, separada do original |  |
| Proposto pela IA |  |
| Exemplos concretos |  |
| O que nao pode mudar sem aprovacao |  |

## 4. Heranca Da Proposta

| Item | Valor |
|---|---|
| Resumo operacional da proposta aprovada |  |
| Decisoes herdadas |  |
| Detalhes tecnicos herdados que afetam execucao |  |
| Itens da proposta que nao serao repetidos no plano |  |
| Novas decisoes bloqueantes | nenhuma / listar |

## 5. Pesquisa Aplicada

| Item | Valor |
|---|---|
| Nivel de pesquisa | aplicada / dispensada |
| Justificativa de dispensa |  |
| Achados principais |  |
| Fontes rejeitadas |  |

## 6. Preflight De Autossuficiencia

| Pergunta | Resposta |
|---|---|
| A propria skill tem protocolo interno? |  |
| Perfis internos usados |  |
| Existe dependencia externa obrigatoria? |  |
| O plano funciona sem plugin/subagente real? |  |
| Ha risco de acao destrutiva? |  |

## 7. Identificacao Do Plano

| Campo | Valor |
|---|---|
| Tipo de plano | tecnico |
| Local de salvamento | `docs/planos/tecnicos/` |
| Nome do arquivo | `plano-tecnico-[tema]-[aaaammdd].md` |
| Template usado | `assets/templates/plano_tecnico_completo.md` |

## 8. Escopo

- [inclui]

## 9. Fora De Escopo

- [nao inclui]

## Arquitetura Ou Estrutura Proposta, Quando Aplicavel

[Componentes, dados, interfaces e relacoes que afetam a entrega. Nao inventar
arquitetura para tarefa simples.]

## 10. Arquivos E Pastas Afetados

| Caminho | Tipo de impacto | Observacao |
|---|---|---|
|  | criar/alterar/consultar/nao tocar |  |

## 11. Traducao Tecnica Para Execucao

| Decisao herdada | Consequencia tecnica | Etapa/WBS afetada | Dependencia | Validacao |
|---|---|---|---|---|
|  |  |  |  |  |

## 12. WBS Ou Decomposicao Sequencial

| ID | Entrega | Acao | Dependencia | Arquivos ou areas | Criterio de pronto | Evidencia esperada |
|---|---|---|---|---|---|---|
| WBS-001 |  |  |  |  |  |  |

## 13. Dependencias E Estimativa

| Dependencia | Tipo | Item afetado e condicao de liberacao | Impacto | Estimativa, quando util e sustentada |
|---|---|---|---|---|
|  | arquivo/sistema/pessoa/ferramenta |  |  |  |

## 14. RAID

| Tipo | ID | Item | Impacto | Tratamento |
|---|---|---|---|---|
| Risco | R-001 |  |  |  |
| Acao | A-001 |  |  |  |
| Problema | P-001 |  |  |  |
| Decisao | D-001 |  |  |  |

## 15. Rollback Ou Plano De Retorno

| Situacao | Como voltar ou parar com seguranca | Evidencia |
|---|---|---|
|  |  |  |

Aplicar retorno ou contencao quando os efeitos exigirem. Pode ser parar e
esclarecer, sem excluir dados. Se for necessario registrar dispensa, justificar
uma vez; efeito incerto nao autoriza reversao automatica.

## 16. Entregas Esperadas

- [arquivo, pasta, relatorio, pacote ou decisao esperada]

## 17. Validacao Por Tipo

| Entrega/criterio | Como conferir | Resultado esperado | Evidencia esperada | Observado, somente se conferido |
|---|---|---|---|---|
|  |  |  |  |  |

## 18. Conferencias Qualitativas

| Criterio | Atendido ou condicao de dispensa | Evidencia/pendencia |
|---|---|---|
| Fonte |  |  |
| Contrato preservado |  |  |
| Heranca da proposta |  |  |
| Fronteira proposta/plano |  |  |
| Rollback declarado |  |  |
| Entregas esperadas |  |  |
| Escopo |  |  |
| Template |  |  |
| Pesquisa |  |  |
| Decomposicao |  |  |
| Risco |  |  |
| Validacao |  |  |
| Portabilidade |  |  |
| Travas |  |  |
| Completude |  |  |

As 15 linhas preservam conferencias do contrato tecnico, sem soma de notas.
Se houver avaliacao formal, usar somente
`references/10_rubrica_de_qualidade_e_forward_test.md` e
`assets/templates/rubrica_qualidade_v4.md`. Plano previsto nao e execucao feita.

## 19. Gates Humanos

- [decisao ainda necessaria, parte dependente e alcance ja autorizado; nao
  repetir aprovacao valida]

## 20. Handoff Portavel Ou Proximo Passo

[Contexto suficiente para continuidade, preservando fontes, decisoes, literal
protegido e pendencias. Se concluido, nenhuma acao adicional necessaria.]
