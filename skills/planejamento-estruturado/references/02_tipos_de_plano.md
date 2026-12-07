# Tipos De Plano

## Regra Principal

Tipo define o assunto; atividade, restrição, método e continuidade podem
coexistir. A correspondência atual de requisitos é
`references/17_templates_de_planos.md`; o mapa de leitura governa a navegação.

## Tipos

| Tipo | Quando usar | Template ou referencia |
|---|---|---|
| proposta | ideia, melhoria, comparacao ou decisao ainda nao aprovada | `assets/templates/proposta_estruturada.md` |
| pesquisa | falta fonte, comparativo ou decisao | `assets/templates/achados_de_pesquisa.md` |
| tecnico | implementacao, refatoracao, migracao, skill ou arquitetura | `assets/templates/plano_detalhado.md` com `references/06_plano_tecnico_e_arquitetura.md` |
| produto | requisito, PRD, usuario, backlog | `references/05_plano_de_produto_e_prd.md` |
| operacional | rotina, processo, SOP, manutencao | `assets/templates/plano_operacional_completo.md` |
| validacao | QA, teste, aceite, falso pronto | `assets/templates/plano_validacao_auditoria.md` |
| auditoria | revisar plano, skill, processo ou codigo | `assets/templates/rubrica_qualidade_v4.md` |
| multiagente | varias perspectivas ou papeis | `references/20_perfis_internos_e_handoff_portavel.md` |
| squad | squad, agentes, papeis e fronteiras | `references/10_plano_de_squad.md` |
| portabilidade | adaptar entre ambientes ou ferramentas | `references/11_portabilidade_codex_claude_gemini.md` |
| execucao | plano aprovado que pode virar task | `assets/templates/handoff_execucao.md` |
| plano-mestre | projeto grande com fases e gates | `assets/templates/plano_mestre_tecnico.md` |
| plano vivo | trabalho longo ou replanejavel | `references/19_wbs_raid_plano_vivo.md` |

## Criterio

Se faltar escolha material, localize a dúvida e apoie sua decisão. Se o
trabalho já estiver definido ou o usuário pediu plano, não reinicie proposta.
Planejamento não autoriza executar o alvo; aproveite decisões válidas.

## Fronteira Por Tipo

| Camada | Funcao | Nao pode virar |
|---|---|---|
| proposta | apoiar escolha; sequência leve se útil | tarefa ou execução automática |
| plano | executar caminho aprovado no papel | nova comparacao ou resumo raso |
| task | rastrear execucao aprovada | decisao de escopo |
| execucao | alterar arquivos, sistema ou estado | planejamento sem aprovacao |

Plano tecnico deve incluir detalhes tecnicos suficientes para execucao, mas
apenas os detalhes herdados ou derivados da decisao aprovada.
