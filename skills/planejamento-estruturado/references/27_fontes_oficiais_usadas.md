# 27 - Fontes Oficiais Usadas

Objetivo: manter trilha honesta de auditoria metodologica.

Este arquivo não é lido no uso diário. Consulte quando a alteração afetar
a autoridade ou definição de um método, quando Lucas pedir auditoria
metodológica, quando a classe de um recurso estiver em avaliação ou houver
dúvida concreta sobre sua origem. Outra manutenção não obriga esta leitura.

## Regra De Honestidade

Se a fonte for forte, usar classe A ou B conforme o grau de adaptacao.
Se a fonte for indireta, popularizada, incompleta ou aplicada fora do contexto
original, avaliar B, C ou D conforme o recurso e a fonte. Método interno é I.
A classe pertence ao recurso de origem; correção, bloqueio e remoção são
tratamentos, sem apagar a classe conhecida. X legado mantém a restrição de uso
no recorte afetado até a correção pertinente; mudar a representação não o
revalida. Se houver só X, recupere o motivo necessário antes do uso, sem inventar
origem nem bloquear partes independentes. Uma correção editorial comum não cria
essa restrição automaticamente. Veja `references/20_metodos_indice_e_classificacao.md`.

## Fontes Por Metodo Ou Familia

| Metodo/Familia | Classe V4 | Fontes usadas | Observacao de auditoria |
|---|---|---|---|
| PDCA/PDSA | A | Deming Institute, `https://deming.org/explore/pdsa/`; Moen, "Foundation and History of the PDSA Cycle", `https://deming.org/wp-content/uploads/2020/06/PDSA_History_Ron_Moen.pdf`; Langley et al., *The Improvement Guide* | A skill deve preferir PDSA quando falar de aprendizado; PDCA aparece como termo comum. |
| Double Diamond | B | Design Council, `https://www.designcouncil.org.uk/resources/the-double-diamond/`; Design Council Framework for Innovation, `https://www.designcouncil.org.uk/resources/framework-for-innovation/` | Usar como estrutura de divergencia/convergencia, nao como processo rigido universal. |
| Cynefin | B | Snowden e Boone, "A Leader's Framework for Decision Making", HBR 2007; Cognitive Edge/Cynefin video referenciado em Oxford GO Lab, `https://golab.bsg.ox.ac.uk/toolkit/wayfinder-assessment-resources/INDIGO-ARES-0031/` | Usar para enquadrar complexidade, nao para rotular problema decorativamente. |
| Lean / VSM | B | Lean Enterprise Institute VSM, `https://www.lean.org/lexicon-terms/value-stream-mapping/`; Rother e Shook, *Learning to See* | Exige processo real; nao usar VSM sem fluxo observavel. |
| A3 | B | Lean Enterprise Institute A3 Report, `https://www.lean.org/lexicon-terms/a3-report/`; Shook, *Managing to Learn* | Usar para pensamento causal e sintese, nao formulario bonito. |
| 5 Porques | B | ASQ Five Whys, `https://asq.org/quality-resources/five-whys`; Toyota/Lean literature as historical practice | Bom para problema simples; nao forcar causa unica em sistema complexo. |
| Ishikawa/Fishbone | B | ASQ Fishbone, `https://asq.org/quality-resources/fishbone`; Ishikawa, *Guide to Quality Control* | Organiza causas possiveis; nao prioriza por si so. |
| FMEA | B | ASQ FMEA fundamentals course, `https://asq.org/training/failure-mode-and-effects-analysis--fmea---a-hands-on-guide-to-the-fundamentals-vfmea`; AHRQ FMEA overview, `https://digital.ahrq.gov/health-it-tools-and-resources/evaluation-resources/workflow-assessment-health-it-toolkit/all-workflow-tools/fmea-analysis` | Usar quando falha, efeito e controle importam; nao inventar notas como fato. |
| DMAIC | B | EBSCO DMAIC overview, `https://www.ebsco.com/research-starters/social-sciences-and-humanities/dmaic-define-measure-analyze-improve-and-control`; literatura Lean Six Sigma | Usar para processo medido; nao usar sem dado ou problema definido. |
| SMART | D | Doran, "There's a S.M.A.R.T. Way to Write Management's Goals and Objectives", Management Review 1981; PDF de referencia, `https://www.eval.fr/wp-content/uploads/2020/01/S.M.A.R.T-Way-Management-Review-eval.fr_.pdf` | Checklist de qualidade de objetivo, nao metodo completo de planejamento. |
| JTBD | B | HBR "Know Your Customers' Jobs to Be Done", `https://hbr.org/2016/09/know-your-customers-jobs-to-be-done`; Christensen Institute, `https://www.christenseninstitute.org/theory/jobs-to-be-done/` | Nao inventar usuario; precisa evidencia de cliente/contexto. |
| Perguntas socraticas | C | Plato/Socratic dialogues como fonte historica; "Revisiting the Socratic Method as a Tool for Teaching Critical Thinking", `https://pmc.ncbi.nlm.nih.gov/articles/PMC4174386/`; literatura de Socratic questioning aplicada | Usar para revelar premissas e contradicoes; nao usar como interrogatorio agressivo nem vender como metodo operacional fechado. |
| TOWS/SWOT | B | Weihrich, "The TOWS Matrix - A Tool for Situational Analysis", Long Range Planning 1982, DOI `10.1016/0024-6301(82)90120-0`; referencia bibliografica, `https://www.scirp.org/reference/referencespapers?referenceid=3380668` | SWOT isolado vira lista; TOWS ajuda a cruzar fatores. |
| MoSCoW | C | Agile Business Consortium, `https://www.agilebusiness.org/resource/what-is-moscow-prioritization/`; DSDM practice references | Heuristica de priorizacao; nao esconde dependencia real. |
| MVP | C | Eric Ries, "The Minimum Viable Product: A Primer", `https://medium.com/galleys/the-minimum-viable-product-a-primer-3d9a76dd5213`; The Lean Startup principles, `https://theleanstartup.com/principles`; Ries, *The Lean Startup* | Usar como experimento minimo de aprendizado, nao como versao pobre ou incompleta do produto final. |
| OKR | B | Doerr, *Measure What Matters*; WhatMatters, `https://www.whatmatters.com/` | Usar para objetivo e resultados-chave, nao como lista de tarefas. |
| KPI / North Star | C | Amplitude North Star Metric guide, `https://amplitude.com/blog/product-north-star-metric`; Amplitude North Star Framework, `https://amplitude.com/books/north-star/about-north-star-framework`; literatura geral de metricas de produto e gestao | Usar para escolher indicador de acompanhamento e aprendizado; nao reduzir planejamento inteiro a uma metrica unica. |
| Kano | B | Kano et al., "Attractive Quality and Must-Be Quality", 1984; referencia bibliografica, `https://www.scirp.org/reference/referencespapers?referenceid=2074675` | Nao inventar desejo do usuario sem pesquisa. |
| RACI | D | Atlassian RACI guide, `https://www.atlassian.com/work-management/project-management/raci-chart`; praticas de matriz de responsabilidade | Checklist de responsabilidade; nao inventar responsaveis. |
| Premortem | B | Gary Klein, "Performing a Project Premortem", HBR 2007; literatura de tomada de decisao | Usar para risco antes de executar; nao dramatizar sem probabilidade. |
| Red Team | C | praticas de red teaming e revisao adversarial | Heuristica de refutacao; nao e decisao final. |
| WBS | D | praticas de gerenciamento de projetos/PMBOK | Decompoe trabalho aprovado; nao deve antecipar decisao. |
| 5W2H | D | praticas de checklist de acao e qualidade | Completa acao decidida; nao substitui plano. |
| Teoria das Restricoes | B | Goldratt, *The Goal*; TOC Institute, `https://www.tocinstitute.org/theory-of-constraints.html`; TOCICO Body of Knowledge, `https://www.tocico.org/toc-body-of-knowledge` | Usar para identificar gargalo principal; nao transformar todo problema em gargalo unico sem evidencia do sistema. |
| Impacto x esforco | C | pratica comum de priorizacao visual | Triagem inicial, nao decisao final isolada. |
| Matriz de decisao | C | analise multicriterio generica | Notas devem ser fonte, dado ou hipotese. |
| CSD | C | pratica de discovery em produto/design | Separar certeza, suposicao e duvida; nao tratar C como fato. |
| SCAMPER | C | Osborn/Eberle creative thinking literature | Gerar alternativas; nao decidir sozinho. |
| SIPOC | B | Six Sigma/process mapping literature | Mapeia alto nivel; nao detalha execucao cedo demais. |
| RAID | D | pratica de gestao de riscos/projetos | Na V4 e termo aceito de compatibilidade; preferir riscos, acoes, problemas, decisoes e dependencias. |
| Checklist de qualidade | D | Gawande, *The Checklist Manifesto*, `https://atulgawande.com/book/the-checklist-manifesto/`; WHO Surgical Safety Checklist implementation manual, `https://www.who.int/publications/i/item/9789241598590`; rubrica interna da V4 | Usar como guardrail de prontidao e consistencia; nao substituir julgamento, auditoria nem evidencia real. |
| Forward-test | I | `skill-creator` local do Codex, secao Forward-testing; OpenAI Codex Skills, `https://developers.openai.com/codex/skills`; pratica interna de validar skill em cenario realista sem vazar resposta esperada | Metodo interno/empirico da skill para reduzir falso pronto; precisa ser registrado como teste de comportamento, nao como fonte academica. |

## Metodos Internos/Empiricos

Classe `I`: anti-vagueza, proposta-controlador, arqueologia de prompts,
transferencia de contexto, leitura anti-fragmentacao, modo `somente_chat`,
registro forte de descartes, estado JSON proporcional e scores internos.

Esses metodos nascem do uso no harness e devem ser avaliados por teste de
comportamento, nao por autoridade externa.

## Pendencias De Auditoria Metodologica Futura

- Se um metodo for promovido de B/C/D para A, buscar fonte primaria adicional.
- Se uma fonte for apenas artigo secundario ou resumo comercial, manter classe
  conservadora.
- Se um metodo nao tiver utilidade recorrente, rebaixar ou remover.
