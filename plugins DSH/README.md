# Plugins DSH

Plugins do DeepSeek Harness selecionados para compartilhamento pela Gênesis Sports.

## Publicados

| Plugin | Versão | Estado | Código |
| --- | --- | --- | --- |
| Foco de leitura | `0.2.0-alpha.1` | Candidata experimental | [Abrir pasta](dsh-bionic-reading/) |

## Foco de leitura

Adiciona pontos visuais de fixação às respostas concluídas do agente. A candidata
foi reconstruída depois de duas rodadas de revisão para preservar nós controlados
pelo React, reduzir varreduras desnecessárias e evitar alterações semânticas no texto.

Para gerar o pacote `.tgz`, execute `npm pack` dentro da pasta do plugin.

Ela ainda precisa de validação no DSH real com Markdown Live, Sidenote, Whisper,
temas e conversas longas antes de ser considerada estável.

Cada pasta de plugin deve identificar versão, compatibilidade, instalação,
licença, validações e limitações conhecidas.
