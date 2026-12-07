# Rubrica De Qualidade E Bloqueios — Compatibilidade

A avaliação formal vigente está em
`references/10_rubrica_de_qualidade_e_forward_test.md`, representada por
`assets/templates/rubrica_qualidade_v4.md`. Use essa política para novas avaliações.
Não aplique duas escalas nem recalcule notas antigas como se fossem atuais.

## Escala Histórica — Somente Para Interpretar Registros Anteriores

A escala anterior avaliava dez critérios de 0 a 2:

| Critério antigo | 0 | 1 | 2 |
|---|---|---|---|
| fonte | ausente | fraca | controladora + auxiliares |
| escopo | vago | parcial | escopo e fora de escopo claros |
| template | ausente | citado sem regra | template usado e adequado |
| pesquisa | ausente | dispensa fraca | pesquisa ou dispensa justificada |
| decomposição | lista solta | parcial | WBS/sequência verificável |
| risco | genérico | riscos sem ação | RAID completo |
| validação | ausente | pouco verificável | critérios e testes claros |
| portabilidade | depende de externo | opcional confuso | autossuficiente |
| travas | ausentes | parciais | impede execução/promoção/destruição |
| completude | resumo | médio | completo e acionável após aprovação |

Os intervalos históricos eram: aprovado, 18–20 sem zero; ressalvas, 14–17 sem
bloqueio crítico; reprovado, até 13, zero crítico ou dependência externa obrigatória.
Esses intervalos não governam a revisão atual e não devem preencher novas tabelas.

## Preservar A Utilidade Das Conferências

Fonte, escopo, pesquisa, decomposição, risco, validação, portabilidade e travas
correspondem aos critérios atuais homônimos. Adequação do modelo entra em
especificidade/fechamento e no contrato do tipo; completude distribui-se entre
entregas, especificidade, decisão, transferência e validação. Use conteúdo e
relações, não só o nome da seção, para conferir cada requisito aplicável.

Informação necessária ausente, verificação omitida, falsa autorização e lacuna
oculta continuam falhas. Caminho/nome/modelo são exigíveis quando houver arquivo;
controle de risco quando aplicável. Ausência de formulário ou de pesquisa nova
não é falha quando a condição de dispensa foi atendida com base suficiente.
A fonte atual define bloqueios críticos; nenhuma soma compensa um bloqueio.
