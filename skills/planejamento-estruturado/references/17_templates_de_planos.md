# Contratos Por Tipo E Modelos De Planos

Conteudo: [Regra Principal](#regra-principal) · [Nucleo Comum](#nucleo-comum) · [Contrato Por Tipo](#contrato-por-tipo) · [Contratos Especializados, Somente No Tipo Pertinente](#contratos-especializados-somente-no-tipo-pertinente) · [Correspondencia Entre Modelos E Contratos](#correspondencia-entre-modelos-e-contratos) · [Preservacao E Aplicabilidade](#preservacao-e-aplicabilidade) · [Completude Proporcional](#completude-proporcional).

## Regra Principal

Escolher a menor representacao suficiente para a entrega pedida. Modelo
(template) organiza o conteudo; preencher secoes nao prova que o contrato foi
cumprido. Usar texto, tabela ou vinculos verificaveis equivalentes.
Esta referencia governa completude e correspondencia por tipo; a navegacao
completa pertence a `references/00_mapa_de_leitura.md`.

Conservar proposta, plano, tarefa registrada e execucao como camadas distintas.
Uma proposta pode trazer sequencia leve para apoiar uma escolha; nao precisa
virar plano detalhado. Um plano traduz o caminho definido em entregas, ordem,
dependencias e verificacao; nao reabre escolhas ja aceitas por rotina.

## Nucleo Comum

Preservar resultado, alcance e limites, origem das decisoes quando relevante,
incertezas materiais, forma pertinente de conferir a entrega e situacao real de
conclusao. Aproveitar o contexto disponivel: esses elementos nao sao seis
perguntas nem seis secoes obrigatorias.

Informacao necessaria ausente permanece pendente. Registro de risco, retorno,
transferencia literal ou revisao adicional atende ao efeito e ao requisito
concreto que o torna necessario; nao exigir por estar no modelo.

## Contrato Por Tipo

| Saida | Conteudo necessario | Conteudo condicionado |
|---|---|---|
| Proposta | Objetivo/problema, opcoes quando houver escolha, recomendacao distinta de decisao, limites, riscos materiais e escolhas pendentes | Sequencia leve se ajudar; sem decomposicao detalhada ou comandos por rotina |
| Plano curto | Resultado completo, entradas e destino pertinentes, sequencia suficiente, dependencias que mudam a acao, criterio e evidencia esperada | Riscos, interrupcao/retorno, preservacao e continuidade somente no alcance necessario |
| Plano amplo | Entregas, vinculos, ordem, dependencias, areas afetadas, decisoes herdadas, validacao e tratamento dos riscos aplicaveis | Arquitetura/estrutura conforme tipo; estado, indices e registros separados conforme continuidade |
| Pesquisa | Perguntas, fontes pertinentes, suficiencia, observado separado de inferido, limites e impacto esperado na decisao | Retorno somente se houver acao com efeito; nao inventar operacao produtiva |
| Auditoria | Objeto e revisao conhecida, criterios, evidencias, contrapontos, conclusao e situacao dos apontamentos | Nota formal conforme contrato; corrigir o objeto exige pedido pertinente |
| Passagem de contexto | Resultado e escopo, fontes reais, revisoes conhecidas, decisoes vigentes, pendencias e alcance autorizado | Estado e historico que alterem a continuidade; conservar literal protegido sem copiar debate sem funcao |

O tipo tecnico conserva o contrato de
`references/06_plano_tecnico_e_arquitetura.md`. O operacional deve representar
entradas, saidas, papeis pertinentes, procedimento, excecoes e verificacao. O
plano mestre liga fases, entregas, dependencias e criterios entre niveis; nao
duplica todos os planos filhos.

## Contratos Especializados, Somente No Tipo Pertinente

| Tipo | Complemento de requisitos |
|---|---|
| Pesquisa | `references/04_plano_de_pesquisa.md` |
| Produto | `references/05_plano_de_produto_e_prd.md` |
| Técnico | `references/06_plano_tecnico_e_arquitetura.md` |
| Operacional | `references/07_plano_operacional_e_sop.md` |
| Validação | `references/08_plano_de_validacao_e_qa.md` |
| Multiagente | `references/09_plano_multiagente.md` |
| Squad/time de agentes | `references/10_plano_de_squad.md` |

São contratos condicionais do assunto, não novas etapas. O pedido determina
qual requisito precisa de representação; não abra todos os complementos.

## Correspondencia Entre Modelos E Contratos

Todos os caminhos abaixo partem da raiz da skill. Escolher o modelo pertinente,
sem carregar os demais. Caminhos de saida pertencem ao projeto.

| Modelo | Contrato ou funcao |
|---|---|
| `assets/templates/proposta_estruturada.md` | Proposta e decisao ainda aberta |
| `assets/templates/plano_base.md` | Plano curto, inclusive trabalho conhecido com execucao futura |
| `assets/templates/plano_detalhado.md` | Principal para plano amplo; contrato tecnico quando aplicavel |
| `assets/templates/plano_tecnico_completo.md` | Compatibilidade ou escolha expressa; mesmo contrato tecnico, sem segunda leitura obrigatoria |
| `assets/templates/plano_operacional_completo.md` | Plano operacional com procedimento e excecoes |
| `assets/templates/plano_mestre_tecnico.md` | Plano amplo de fases relacionadas |
| `assets/templates/plano_pesquisa_tecnica.md` | Plano de pesquisa |
| `assets/templates/achados_de_pesquisa.md` | Registro de fontes, achados e lacunas da pesquisa |
| `assets/templates/plano_validacao_auditoria.md` | Plano ou registro de auditoria, distinguindo previsto de observado |
| `assets/templates/rubrica_qualidade_v4.md` | Registro formal regido por `references/10_rubrica_de_qualidade_e_forward_test.md` |
| `assets/templates/plano_execucao.md` | Execucao planejada a partir do caminho e alcance autorizados |
| `assets/templates/registro_raid.md` | Riscos, acoes, problemas, decisoes e dependencias; contrato em `references/19_wbs_raid_plano_vivo.md` |
| `assets/templates/handoff_execucao.md` | Passagem de contexto ao executor; regras de continuidade em `references/05_estado_json_e_handoff.md` |

`assets/templates/rubrica_qualidade_plano.md` permanece historico para leitura
de registros antigos; nao constitui escala vigente nem nota adicional.

## Preservacao E Aplicabilidade

Quando houver proposta ou decisao de origem, preservar o resumo operacional
permitido, decisoes, detalhes que mudam a acao, blocos literais, exemplos
contratuais, limites e novas escolhas bloqueantes. Distinguir fatos, hipoteses,
recomendacoes e decisoes humanas. Vincular esses itens a entregas e verificacao;
nao copiar a proposta inteira nem descartar conteudo vinculante ao resumir.

Quando houver arquivo salvo, declarar caminho real, nome e modelo efetivamente
usado. Se a representacao for propria, declarar isso. Plano apenas no chat nao
precisa inventar arquivo ou metadados de salvamento.

Planejar interrupcao, contencao ou retorno quando os efeitos exigirem: pode ser
parar e esclarecer, sem excluir dados. Se houver necessidade de registrar uma
dispensa, justificar uma vez. Ausencia de informacao necessaria nao e dispensa.
Nao exigir execucao do alvo para concluir o plano que a descreve.

## Completude Proporcional

Permitir plano curto para operacao conhecida com execucao futura, inclusive
quando seu efeito requer controles fortes. Quantidade de relacoes, incerteza e
continuidade determinam a organizacao; risco isolado nao impoe pacote amplo.
Nao usar a forma curta para omitir dependencias, entregas ou verificacoes.

Antes de acrescentar campo, documento ou revisao, identificar qual requisito
aceito ou risco concreto ele atende. Conferir com
`assets/templates/checklist_pronto.md`. Reprovar perda de requisito material,
falsa conclusao, reinterpretacao de decisao protegida ou acao sem autorizacao;
nao reprovar uma entrega suficiente apenas por usar outra representacao.
