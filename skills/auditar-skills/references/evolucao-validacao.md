# Proposta, avaliação e entrega

## Confirmar o alcance vigente

Usar a autorização já dada para alvo, destino e efeitos. Não confundir análise favorável com permissão para editar ou publicar. Uma criação/correção pedida inclui preparação e verificações locais reversíveis necessárias, salvo restrição explícita; operação em serviço, teste com efeitos externos e publicação exigem alcance correspondente. Uma mudança material de alvo, destino ou consequência exige reavaliar autorização. Não inventar bloqueio por ajuste local dentro do pedido.

## Desenvolver proposta conforme o alcance

Uma recomendação mínima pode permanecer na ficha do achado, conforme a regra do `SKILL.md`. Aplicar o desenvolvimento abaixo quando esse trabalho estiver no alcance; a sugestão breve não exige mapa de migração, contestação extensa ou plano de implementação.

Agrupar achados relacionados em mudanças coerentes. Para cada mudança, indicar achados atendidos, arquivos/consumidores, capacidade preservada, custo, risco, dependências e aceitação. Incluir mapa arquivo atual → ação → destino → fonte → verificação no detalhe necessário. Separar correção mínima, simplificação, consolidação, novo mecanismo e preservação. Preferir solução clara, reversível e verificável; não acumular todas as alternativas pesquisadas.

Em reorganização arquitetural, registrar fronteiras, contratos de entrada/saída, descoberta de dependências, instalação e compatibilidade, sequência de migração e retorno à revisão anterior. Preservar o caminho simples e a responsabilidade das especialidades. Não acrescentar orquestração ou agentes só para demonstrar uma arquitetura.

## Comparar melhorias e consequências

Usar para a comparação breve das recomendações de uma rodada ou para um pedido específico de comparação. Vincular cada melhoria aos achados que atende. Comparar **manter o estado atual** com a **correção mínima viável**; acrescentar outra alternativa somente quando resolver uma diferença real de decisão. Se uma opção for inviável ou incompatível com o pedido, explicar o motivo sem apresentá-la como escolha aceitável. Não fabricar soluções para preencher a tabela nem transformar uma recomendação mínima em plano extenso.

| Alternativa | Achados e mudança | Ganho e capacidade preservada | Custo, dependência e esforço | Consequência indireta, regressão e risco residual | Evidência e verificação decisiva |
|---|---|---|---|---|---|
| Manter | [estado atual] | [benefício existente] | [custo de não mudar] | [efeito de permanecer] | [o que sustenta ou impede preservar] |
| Ajuste mínimo | [mecanismo alterado] | [resultado esperado] | [efeitos necessários] | [o que pode piorar ou continuar] | [modalidade, hipótese/resultado e critério] |
| Alternativa pertinente | [somente se útil] | [diferença decisiva] | [contrapartida] | [dependências e alcance] | [como decidir entre opções] |

Comparar benefícios e efeitos negativos, diretos e indiretos, no mesmo recorte. Distinguir previsão de efeito medido; indicar confiança por afirmação material e lacunas. Não inventar porcentagens, economia, pontuação ou prazo sem base. Para efeito em cadeia, registrar mecanismo, consumidor e condição; para regressão, indicar capacidade que pode ser perdida e como percebê-la. Uma mudança pode melhorar clareza e aumentar leitura; avaliar cada dimensão separadamente.

Investigar interações entre melhorias quando compartilham regra, consumidor, arquivo ou estado: reforço, conflito, dependência, ordem necessária ou alternativa excludente. Não avaliar todos os pares por obrigação nem somar benefícios sobrepostos. Comparar o conjunto mínimo coerente quando avaliar mudanças isoladas esconder o efeito. Dar uma recomendação fundamentada, que pode ser preservar, ajustar ou aguardar evidência; registrar o que faria mudar essa recomendação.

Uma rodada com recomendações permite esta comparação proporcional. Desenvolvimento extenso, execução de verificações, alteração do alvo e publicação continuam sujeitos ao alcance vigente; descrever a verificação não a executa. Se o usuário pediu diagnóstico sem sugestões, omitir este bloco. Se não surgiram mudanças justificadas, registrar isso sem fabricar uma proposta.

## Contestar a proposta

Percorrer fronteiras relevantes: contrato perdido, referência que deixa de ser descoberta, conceito divergente, compatibilidade, legado, instalação isolada, modelo limitado, portabilidade e custo. Registrar como análise documental ou simulação quando a candidata não tiver sido executada. Avaliar qualidade e eficiência separadamente. Ajustar somente o alcance afetado; repetir apenas verificações impactadas ou necessárias a risco concreto.

## Implementar e avaliar, quando autorizado e possível

Identificar revisão-base, área autorizada, destino seguro e efeitos permitidos. Usar cópia, ramo de trabalho ou instalação pessoal conforme o pedido e as ferramentas disponíveis. Preservar a base e registrar mudanças rastreáveis. Seguir a skill de criação/instalação disponível ao modificar uma skill; não alegar instalação por existir uma pasta temporária.

Conferir referências, configuração, modelos, scripts e resultado pertinente. Examinar os verificadores: o que medem, codificação, limites e falsos resultados possíveis. Em arquivos textuais versionados, usar codificação explícita quando criar leitores. Testar uma falha suspeita de modo seguro antes de declarar correção comprovada.

Em avaliações com agentes, usar contexto novo e tarefa realista; fornecer pacote e dados brutos, sem diagnóstico, resposta esperada ou critérios privados do avaliador. Não dizer ao agente que está sendo avaliado. Antes da execução, guardar o pedido e a mensagem de tarefa enviada, a revisão exata dos arquivos fornecidos e a configuração conhecida de modelo, aplicativo e ferramentas. Depois, preservar artefatos e resposta final integral, além dos registros de ações disponíveis que sustentem a conclusão; resumo editorial não substitui esses registros. Distinguir registros observados, configuração não informada e reconstrução posterior, sem inventar dados ausentes. Isolar artefatos de outras execuções. Sem agentes disponíveis ou autorização pertinente, registrar teste não realizado; não substituir por simulação e manter o rótulo.

Comparar versões somente com entradas e condições equivalentes, preservando as duas revisões. Não forçar a base a falhar. Julgar separadamente correção, qualidade, completude, experiência, eficiência, custo e portabilidade. Aceitar resultado inconclusivo. Não extrapolar para Luna, Haiku, Windows ou outro ambiente não testado.

Escolher verificações pelo contrato alterado: seleção explícita/implícita e casos em que não deve ativar; execução isolada; convivência; cumprimento; qualidade. Registrar versão/configuração do modelo e aplicativo, ferramentas e orçamento conhecidos; indisponibilidade de um modelo deixa a conclusão sobre ele em aberto. Comparar com/sem skill ou entre versões quando isso responder à dúvida; distinguir capacidade adicionada de processo/preferência que o usuário quer preservar. Validador de formato não comprova melhoria comportamental. Orientação oficial não substitui evidência da execução.

Publicar ou mesclar somente no destino e alcance autorizados e após conferir a revisão exata. Confirmar o estado na fonte efetiva. Sem capacidade, entregar apenas o que foi realmente produzido, marcando instruções, mudança ou teste não executados. Não transformar relatório de intenção em alegação de operação concluída.
