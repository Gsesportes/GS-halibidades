# Matriz De Transferencia De Contexto

Origem do modelo: `references/14_transferencia_contexto_entre_documentos.md`.
Usar a matriz para tornar a heranca verificavel; pode integrar o documento
existente. Preencher somente condicoes pertinentes a conversao.

## Conversao

| Campo | Valor |
|---|---|
| Documento origem | <proposta/plano/task/handoff/outro + caminho> |
| Documento destino | <proposta/plano/task/handoff/outro + caminho> |
| Fonte controladora | <arquivo ou decisao> |
| Revisoes conhecidas | <origem e destino; nao inventar se ausentes> |
| Alcance da conversao | <recorte e autorizacao vigente com origem> |
| Data | <AAAA-MM-DD> |
| Responsavel | <agente/pessoa> |

## Matriz Principal

| ID | Item herdado | Origem | Tipo | Destino no novo documento | Status | Pode resumir? | Evidencia |
|---|---|---|---|---|---|---|---|
| T-001 | frase/regra/bloco | arquivo + secao + ID local; revisao conhecida | decisao/exemplo/restricao/caminho/criterio | secao/entrega/criterio do documento destino | preservado/perdido/adaptado/bloqueado | nao/sim | trecho ou link comparado |

Conservar texto literal no destino e separar interpretacao derivada. Ler cada
ID junto da origem. Usar decisoes vigentes; manter as substituidas no historico.
Preservar as relacoes entre decisao, entrega, criterio e evidencia pertinente.
Uma evidencia esperada no plano nao e evidencia ja obtida da execucao.

## Tipos Criticos

Marcar `Pode resumir? = nao` para:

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

## Resumos Permitidos

| Item resumido | Origem | Motivo do resumo | Onde a fonte completa fica |
|---|---|---|---|
|  |  | nao afeta execucao / debate longo / contexto narrativo |  |

## Conflitos Encontrados

| Conflito | Fonte A | Fonte B | Quem decide | Status |
|---|---|---|---|---|
|  |  |  | Lucas | aberto/resolvido |

## Bloqueios Antes De Qualquer Conversao

- [ ] Nao existe decisao aprovada sem destino.
- [ ] Nao existe texto literal aprovado reescrito sem aprovacao.
- [ ] Fora de escopo continua visivel.
- [ ] Exemplo-contrato virou requisito, restricao ou teste.
- [ ] Caminho, nome e bloco aprovado foram preservados.
- [ ] Criterios de pronto tem procedimento e evidencia esperada identificados.
- [ ] Se houver handoff, ele cita fonte controladora real, estado atual e proximo passo seguro ou encerramento.
- [ ] Task so aparece se Lucas pediu task explicitamente.
- [ ] Producao, execucao e promocao respeitam o alcance da autorizacao vigente; a conversao nao amplia permissoes.

## Veredito

```text
aprovado / corrigir antes de seguir / bloquear conversao
```

Veredito da transferencia; nao autoriza a acao nem supre requisito pendente.

## Proxima Acao

<seguir no alcance autorizado, corrigir a parte afetada, pedir decisao material
faltante, bloquear o recorte dependente ou nenhuma acao adicional necessaria>
