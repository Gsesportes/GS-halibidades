# Perfis Internos E Handoff Portavel

## Regra Principal

Perfis internos sao perspectivas de analise da propria skill. Eles nao dependem
de plugin, AIOX, skill global ou subagente real. Uma perspectiva assumida pelo
mesmo agente nao e outro ator nem uma revisao independente. Identificar quais
atores realmente participaram quando a independencia fizer parte da avaliacao.

## Perfis

| Perfil | Responsabilidade |
|---|---|
| pesquisador-de-fontes | fontes, achados, lacunas e qualidade da evidencia |
| analista-de-contexto | objetivo, destino, fonte, escopo e bloqueios |
| arquiteto-de-plano | estrutura tecnica, arquivos, dependencias e compensacoes entre escolhas |
| decompositor-wbs | entregas, ordem, dependencias e paralelizacao |
| analista-raid | riscos, acoes, problemas e decisoes |
| auditor-de-plano | criterios, lacunas, bloqueios e correcoes; nota somente em avaliacao formal |
| planejador-de-handoff | contrato de execucao portavel |

## Execucao Dos Perfis

Usar apenas as perspectivas pertinentes. Se houver subagente real, ele pode
assumir um perfil; se nao houver, o agente principal pode aplicar as perspectivas
necessarias. Nao exigir percorrer todos os perfis para cada pedido.

Quando usar perfis, registrar de forma proporcional no artefato existente:

- perfis usados;
- motivo;
- principais conclusoes;
- divergencias, se houver;
- conclusao consolidada, distinguindo recomendacao e decisao humana vigente.

Nao exigir documento separado nem fingir consenso entre revisores independentes
quando houve apenas perspectivas do mesmo agente.

## Handoff Portavel

Handoff (passagem de contexto) deve permitir continuidade por humano ou agente
generico sem reinterpretar escolhas materiais. Partir dos documentos reais e
decisoes vigentes, conforme `references/05_estado_json_e_handoff.md`.

Conteudo pertinente; usar texto, vinculo ou tabela sem preencher campos vazios:

```text
Objetivo aprovado
Fonte controladora
Arquivos/pastas alvo
Decisoes vinculantes
Escopo
Fora de escopo
Entregas ou etapas e suas dependencias
Riscos, acoes, problemas e decisoes pertinentes
Validacao esperada
Condicoes que dependem de decisao humana
O que nao pode mudar
Proximo passo necessario ou conclusao
```

## Travas

- Handoff nao executa.
- Handoff nao promove.
- Handoff nao apaga evidencia.
- Handoff preserva autorizacao valida no seu alcance; nao cria nem amplia
  permissao por estar completo e nao exige repeti-la por troca de agente.
