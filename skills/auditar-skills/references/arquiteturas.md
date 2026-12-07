# Arquiteturas de skills: opções e reorganização

Usar em revisão arquitetural. Este catálogo é uma síntese de alternativas para análise, não uma taxonomia oficial da OpenAI ou Anthropic nem uma escala de maturidade. Uma skill compacta pode ser a melhor solução. Reutilizar o inventário e consultar as diretrizes oficiais pertinentes ao ambiente, já roteadas no arquivo principal.

## 1. Separar três decisões

- **Organização documental:** onde ficam entrada, instruções, referências, modelos e código; quem decide o que ler e qual documento tem autoridade.
- **Composição de capacidades:** uma skill, várias independentes, núcleo compartilhado ou coordenação entre especialidades; entradas, saídas, dependências e manutenção.
- **Execução:** um agente, sequência definida, seleção de rota, delegação, paralelismo, ferramentas ou laço de revisão. Várias skills não implicam vários agentes; vários arquivos não são várias skills.

Descrever primeiro o desenho efetivo e o problema observado. Comparar preservação e ajuste mínimo com alternativas plausíveis. Não preencher todas as opções nem inventar necessidades de expansão para justificar um framework (estrutura comum com contratos e pontos de extensão).

## 2. Comparar formas de organização e composição

| Forma | Quando pode ajudar | Risco ou custo principal | Menor mudança e verificação pertinentes |
|---|---|---|---|
| **Skill única compacta** | Um objetivo coeso e conteúdo quase sempre usado junto. | Entrada cresce ou reúne tarefas com critérios diferentes. | Consolidar somente o que é lido junto; conferir seleção, percurso simples e casos de fronteira. |
| **Skill única modular** | Um objetivo comum com rotas e detalhes condicionais. | Indireção, referência não descoberta ou regra duplicada. | Manter entrada como mapa e autoridade; extrair detalhe com condição explícita; conferir descoberta e instalação isolada. |
| **Coleção de skills independentes** | Objetivos, consumidores, acionamentos ou entregas realmente distintos. | Sobreposição de descrições, duplicação e custo de versões. | Extrair uma capacidade independente; testar uso isolado e convivência. |
| **Família com núcleo comum e especializações** | Contratos genuinamente compartilhados e variações de domínio/ambiente. | Núcleo ausente na instalação, versões incompatíveis ou acoplamento excessivo. | Compartilhar somente o contrato estável; definir distribuição e compatibilidade; conferir cada especialização. |
| **Orquestradora com skills especialistas** | Um pedido exige selecionar, ordenar ou combinar capacidades autônomas. | Contexto perdido, ciclos, trabalho duplicado e regras do domínio copiadas para a coordenação. | Definir despacho, entrada/saída, estado e consolidação; preservar autoridade dos especialistas; testar caminho simples e combinação. |
| **Framework extensível de skills** | Reuso demonstrado, várias extensões e necessidade concreta de contratos estáveis. | Abstração, configuração, migração e manutenção superam o benefício. | Começar por um contrato e uma extensão necessários; conferir descoberta, compatibilidade, isolamento de falha e opção simples. |

Uma arquitetura pode combinar formas, por exemplo uma orquestradora que usa uma coleção independente. Dizer qual problema cada camada resolve; não contar rótulos como melhorias.

## 3. Examinar a execução separadamente

| Mecanismo | Condição útil | Contrato a conferir |
|---|---|---|
| Agente único com leitura condicional | Tarefa coesa, pouco ganho de transferência. | Suficiência de contexto, limite e término. |
| Fluxo por etapas | Dependências reais e ordem relevante. | Entrada/saída de cada etapa, retomada e detecção antecipada; evitar etapa vazia. |
| Roteamento | Caminhos distintos identificáveis pelo pedido. | Critério de escolha, ambiguidade e recuperação de rota incorreta. |
| Delegação ou execução paralela | Subtarefas separáveis ou revisão adicional com valor concreto. | Capacidade real do ambiente, contexto enviado, independência, responsabilidade e consolidação; custo de coordenação. |
| Revisão e ajuste | Critério observável pode revelar defeito relevante. | Número orientado por necessidade, condição de saída e preservação dos critérios; sem ciclo infinito. |
| Scripts e ferramentas | Operação determinística ou integração necessária. | Interface, efeitos autorizados, erros, codificação e portabilidade; não substituir julgamento por checagem que mede outra coisa. |

Orquestração textual não cria capacidade de delegação. Confirmar suporte do aplicativo antes de escolher mecanismos; não exigir agentes adicionais quando seleção e sequência pelo mesmo agente resolvem.

## 4. Justificar a decisão e a migração

Comparar somente fatores decisivos: adequação ao objetivo; seleção; leitura/contexto; fronteiras e autoridade; instalação/dependências; compatibilidade; previsibilidade para os modelos-alvo; manutenção; tempo/custo; reversibilidade. Rotular benefícios ainda não medidos como hipóteses. Quantidade de arquivos ou texto, isoladamente, não justifica dividir nem juntar.

Quando a tarefa incluir desenvolver uma proposta de arquitetura, apresentar desenho recomendado, alternativas descartadas e razão, mapeamento origem → destino, contrato preservado, dependências, ordem de migração, retorno à base e aceitação verificável. Um ajuste mínimo sugerido no parecer não exige esse desenvolvimento completo. Em orquestradora, manter regras próprias das especialistas nas especialistas; coordenar seleção, contexto, ordem e consolidação.

Validar conforme a mudança: caminhos, descoberta, execução isolada, convivência, retomada, propagação de falha ou configuração do aplicativo. Preservar uma rota proporcional para pedidos simples. Uma análise de arquitetura sem execução comprova coerência documental, não desempenho. Encerrar quando houver decisão sustentada ou lacuna explícita que impeça escolhê-la.
