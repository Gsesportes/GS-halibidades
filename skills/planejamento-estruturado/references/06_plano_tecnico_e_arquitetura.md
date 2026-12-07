# Plano Tecnico E Arquitetura

## Regra Principal

Produzir um plano que permita executar o caminho definido sem reinterpretar
escolhas materiais. Transformar as decisoes em entregas, ordem, dependencias e
verificacao. Repetir a proposta ou preencher secoes nao demonstra completude.

Usar `assets/templates/plano_detalhado.md` como modelo principal de plano amplo.
O modelo `assets/templates/plano_tecnico_completo.md` permanece utilizavel por
compatibilidade ou escolha expressa; nao exigir a leitura dos dois.
Aplicar o contrato de tipo em `references/17_templates_de_planos.md`.
Um trabalho tecnico conhecido pode caber em plano curto quando suas relacoes e
controles couberem nessa forma; efeito relevante exige controles pertinentes,
sem determinar sozinho o tamanho do documento.

Se uma escolha ainda aberta puder invalidar uma entrega, identificar a decisao
necessaria e manter pendente somente a parte dependente. Preservar o caminho e
a autorizacao ja definidos no seu alcance; nao reiniciar proposta por rotina.

## Conteudo Do Contrato

Representar os requisitos em texto, tabela ou vinculo conferivel. Usar o contexto
ja disponivel; nao transformar esta lista em perguntas ou documentos obrigatorios.

| Conteudo | Quando e como representar |
|---|---|
| Objetivo, entregas, escopo e fora de escopo | Sempre, em termos verificaveis e com limites materiais |
| Fonte controladora, decisoes herdadas e detalhes tecnicos | Preservar origem e autoridade; distinguir fato, hipotese, recomendacao e decisao |
| Resumo operacional e debate omitido | Resumir apenas o que pode ser resumido; conservar blocos literais, exemplos contratuais e limites protegidos |
| Arquitetura ou estrutura proposta | Explicitar quando as relacoes entre componentes, dados, interfaces ou areas afetarem a entrega; nao inventar arquitetura para tarefa simples |
| Traducao tecnica e decomposicao | Ligar decisao, consequencia tecnica, entrega, dependencia e validacao; detalhar no nivel necessario |
| Arquivos ou areas afetadas | Identificar destinos reais e itens que nao devem ser alterados, quando pertinentes |
| Pesquisa e verificacao previa de suficiencia (preflight) | Resolver duvidas e dependencias que possam invalidar o trabalho; reaproveitar fontes atuais adequadas; justificar dispensa pertinente |
| Perfis internos | Registrar os usados, se houver; perspectiva nao exige outro agente |
| Riscos, acoes, problemas, decisoes e dependencias | Tratar os aplicaveis; registro separado somente se ajudar a continuidade |
| Estimativas | Incluir somente quando uteis, com base e incerteza explicitas |
| Validacao | Dizer o que satisfaz cada entrega, como conferir e qual evidencia se espera; distinguir evidencia obtida de planejada |
| Interrupcao, contencao ou retorno | Planejar quando os efeitos exigirem; pode ser parar e esclarecer. Se a dispensa precisar ser registrada, justificar uma vez |
| Decisoes humanas e autorizacao | Identificar escolhas materiais ainda necessarias e alcance ja autorizado, sem repetir aprovacao valida |
| Continuidade e fechamento | Indicar pendencias, situacao real e passagem de contexto se outro executor precisar; admitir nenhuma acao adicional necessaria |
| Identificacao de documento salvo | Declarar tipo, caminho real, nome e modelo efetivamente usado; nao inventar arquivo para plano apenas no chat |

## Decomposicao E Traducao Tecnica

Para decomposicao detalhada, seguir o bloco autossuficiente de
`references/19_wbs_raid_plano_vivo.md`: ID, entrega, acao, dependencia,
arquivos ou areas, criterio de pronto e evidencia esperada.
Ligar cada decisao herdada que tenha consequencia tecnica aos itens afetados e
sua validacao. Subtarefas devem produzir resultado verificavel; nao decompor
apenas para aumentar a quantidade de etapas.

## Conferencia De Completude

Conferir fonte, contexto protegido, heranca, fronteira entre proposta e plano,
retorno aplicavel, entregas, escopo, representacao usada, pesquisa suficiente,
decomposicao, riscos, validacao, portabilidade, autorizacao e fechamento.
Essas conferencias preservam o conteudo da antiga tabela tecnica de 15 linhas;
nao constituem outra escala numerica.

Nao chamar de pronto um plano que omita requisito aceito, origem relevante,
dependencia impeditiva, validacao ou limite necessario. Ausencia de um titulo
ou de requisito inaplicavel nao basta para reprovar conteudo equivalente.
Se houver avaliacao formal, usar somente
`references/10_rubrica_de_qualidade_e_forward_test.md`.
