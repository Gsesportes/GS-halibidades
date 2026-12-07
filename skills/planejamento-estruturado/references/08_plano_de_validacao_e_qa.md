# Plano De Validação E QA (Garantia Da Qualidade)

## Objetivo

Definir como provar que plano, proposta ou skill nao estao falsamente prontos.

## Tipos De Validacao

| Tipo | Quando usar |
|---|---|
| leitura estrutural | documentos, planos, propostas |
| busca textual | nomenclatura, termos proibidos, duplicacao |
| comparacao de fonte | aderencia a spec, proposta ou plano |
| teste manual | comportamento de skill ou fluxo |
| teste automatizado | scripts e ferramentas |
| revisão por perfil interno | outra perspectiva do mesmo agente; não é revisão independente |

## Saida

- criterios avaliados;
- metodo usado;
- evidencia;
- resultado;
- falhas bloqueantes;
- correcoes exigidas;
- status: aprovado, aprovado com ressalvas ou reprovado.

## Bloqueios

Aplique o contrato do tipo em `references/17_templates_de_planos.md`. Ausência
de fonte necessária, escopo ou verificação pertinente continua falha; modelo e
local são metadados de arquivo salvo. Não imponha infraestrutura externa nem
execução real para preparar um plano de validação.

Critério define o que satisfaz; procedimento, como conferir; evidência, o que
foi observado. Separe previsto, realizado e pendente. Avaliação formal usa
somente `references/10_rubrica_de_qualidade_e_forward_test.md`; o veredito do
artefato não autoriza ação nem dispensa requisito material pendente.
