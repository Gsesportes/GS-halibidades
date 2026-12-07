# Diretrizes oficiais e adequação a modelos

Usar na revisão ampla/completa e em dúvidas sobre comportamento por modelo. O catálogo abaixo incorpora orientações oficiais consultadas em **5 de dezembro de 2026**; não comprova que continuem atuais. Não abrir todos os endereços por rotina. Com pesquisa autorizada, conferir as fontes que sustentem a decisão e registrar a consulta efetiva; sem ela, usar o material disponível e explicitar a limitação de atualização.

## 1. Fixar o perfil e a autoridade

Identificar tarefa, resultado, modelo/versão, configuração, aplicativo executor, ferramentas, contexto disponível e restrições conhecidos. “Menor” e “de fronteira” são perfis aproximados, não garantias de capacidade. Não atribuir automaticamente comportamento a uma família inteira nem exigir todos os modelos em toda auditoria.

Separar três classes: **requisito do ambiente** que aceita/executa a skill; **recomendação oficial** sujeita à tarefa; **hipótese de melhoria local** a avaliar. Uma sugestão de tamanho, quantidade de casos ou organização não vira requisito universal. Quando guias divergem, conferir data, produto, modelo e propósito antes de declarar contradição. Preservar instruções do usuário e limites de autorização do ambiente.

## 2. Aplicar os critérios pertinentes

| Critério | Pergunta que orienta a revisão | Fundamentação |
|---|---|---|
| Seleção | A descrição identifica objetivo e limites? É distinguível de skills vizinhas, inclusive se o aplicativo abreviar a lista? | O-1, O-2, O-4, A-3 |
| Leitura sob demanda | A entrada conduz ao percurso necessário? Conteúdo específico fica acessível sem exigir a leitura de todo o pacote? | O-1, O-2, A-1 |
| Grau de direção | As restrições respondem a uma fragilidade real ou engessam decisões que o modelo resolve bem? Há passos ausentes que o modelo-alvo precisa? | O-1, A-1 |
| Instrução verificável | Resultado, limites, exemplos úteis, exceções e condição de parar estão claros? Conflitos com o pedido podem ser resolvidos? | O-2, A-1 |
| Valor acrescentado | A skill supre uma capacidade ausente ou codifica um processo/preferência que precisa continuar? A melhoria do modelo mudou esse valor? | A-3 |
| Avaliação | Seleção, execução, convivência, cumprimento e qualidade foram examinados conforme o contrato alterado? Há evidência além do formato dos arquivos? | O-2, O-3, A-2 |
| Composição | As fronteiras, dependências e regras concorrentes permitem uso isolado e combinado? A descrição provoca ativação excessiva? | O-2, A-2, A-4 |
| Portabilidade | A configuração e os recursos pertencem ao aplicativo realmente usado? Um recurso de um produto foi tratado indevidamente como universal? | O-4, A-4 |

**Modelos de fronteira:** investigar explicações genéricas redundantes, receitas excessivamente rígidas, leitura indiscriminada, revisões por quota e repetição de confirmações já resolvidas. O-1 alerta especificamente que orientações úteis a Sol/Luna podem restringir GPT-6 Astra. Isso fundamenta uma hipótese local, não demonstra que todo detalhe prejudique todo modelo avançado. Preservar passos necessários a operações frágeis, requisitos do domínio e preferências do usuário.

**Modelos com capacidade mais limitada:** investigar condições implícitas, dependências longas, conceitos ambíguos e decisões sem exemplos suficientes. Oferecer esclarecimentos locais ou recursos condicionais quando houver lacuna demonstrada; não expandir todas as instruções preventivamente. A-1 recomenda avaliar os modelos efetivamente usados, inclusive Haiku, Sonnet e Opus.

**Aplicativo executor:** verificar separadamente disponibilidade/seleção da skill, ferramentas, permissões e transporte de contexto. Em Claude Code, por exemplo, `context: fork` executa a skill em contexto de subagente sem o histórico da conversa (A-4). Essa configuração não prova que outro aplicativo implemente a mesma capacidade.

## 3. Validar a recomendação

Quando houver recomendação a avaliar, relacioná-la à observação local, à hipótese e à verificação pertinente. Descrever uma mudança ou verificação proposta não autoriza aplicá-la ou executá-la. Em avaliações de comportamento incluídas no alcance, usar cenários representativos, resultado esperado definido antes e contexto novo conforme `references/evolucao-validacao.md` (raiz da skill). Executar comparações entre versões ou com/sem skill quando necessárias e incluídas no alcance, considerando a fidelidade ao processo do usuário. Não chamar impressão de avaliação executada.

Registrar quais modelos e condições foram realmente exercitados. Um guia oficial e um teste em um modelo não validam Luna, Haiku, Claude ou outro modelo não executado. Separar qualidade, completude, uso de texto, tempo e custo. Não interpretar recomendação de autonomia como nova autorização para agir.

## 4. Fontes oficiais incorporadas

Datas sem publicação editorial identificável usam a data de consulta acima. Os nomes dos modelos nas fontes preservam seu contexto histórico; não são uma lista fixa de modelos obrigatórios.

| ID | Organização, título e endereço | Publicação | Uso e limite |
|---|---|---|---|
| O-1 | OpenAI — [Rethinking skills and prompts for GPT-6 Astra](https://developers.openai.com/blog/rethinking-skills-and-prompts-for-gpt-6-astra) (repensar skills e instruções para GPT-6 Astra) | 11/09/2026 | Direção, seleção e excesso de processo; orientação de engenharia para esse contexto, não prova universal de desempenho. |
| O-2 | OpenAI — [Build skills — Plugins](https://developers.openai.com/plugins/build/skills) (criar skills para plugins) | Não indicada | Estrutura, revisão de instruções e avaliação; aplicar requisitos do produto pertinente. |
| O-3 | OpenAI — [Testing Agent Skills Systematically with Evals](https://developers.openai.com/blog/eval-skills) (testar skills sistematicamente com avaliações) | 22/01/2026 | Critérios observáveis e avaliações; exemplos numéricos não são quotas obrigatórias. |
| O-4 | OpenAI — [Build skills](https://learn.chatgpt.com/docs/build-skills) (criar skills) | Não indicada | Descoberta, carregamento e configuração em ChatGPT/Codex; verificar a versão do aplicativo. |
| A-1 | Anthropic — [Skill authoring best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices) (boas práticas de criação de skills) | Não indicada | Concisão, direção proporcional e avaliação em modelos reais; distinguir sugestões de requisitos. |
| A-2 | Anthropic — [Skills for enterprise](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/enterprise) (skills para organizações) | Não indicada | Seleção, isolamento, convivência e qualidade; não importar governança empresarial para todo uso pessoal. |
| A-3 | Anthropic — [Improving skill-creator: Test, measure, and refine Agent Skills](https://claude.com/resources/articles/improving-skill-creator-test-measure-and-refine-agent-skills) (melhorar o criador de skills: testar, medir e refinar) | 03/03/2026 | Capacidade versus preferência, comparação e evolução; anúncio do produto, não estudo independente. |
| A-4 | Anthropic — [Extend Claude with skills](https://code.claude.com/docs/en/skills) (estender Claude com skills) | Não indicada | Composição e execução no Claude Code; suas extensões não são universais. |
