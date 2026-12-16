# Plugins DSH

Plugins do DeepSeek Harness selecionados para compartilhamento pela Gênesis Sports.

## Publicados

| Plugin | Versão | Estado | Código |
| --- | --- | --- | --- |
| Foco de leitura | `0.2.0-alpha.1` | Candidata experimental | [Abrir pasta](dsh-bionic-reading/) |
| Comparador GS | `2.0.0-alpha.6` | Candidata experimental | [Abrir pasta](dsh-comparador-visual/) |

## Foco de leitura

Adiciona pontos visuais de fixação às respostas concluídas do agente. A candidata
foi reconstruída depois de duas rodadas de revisão para preservar nós controlados
pelo React, reduzir varreduras desnecessárias e evitar alterações semânticas no texto.

Para gerar o pacote `.tgz`, execute `npm pack` dentro da pasta do plugin.

Ela ainda precisa de validação no DSH real com Markdown Live, Sidenote, Whisper,
temas e conversas longas antes de ser considerada estável.

## Comparador GS

Compare botões, imagens e protótipos HTML no DSH Web 0.2.2-rc.5. Use a barra direita para projetos locais ou abra um cartão da conversa para conferir as decisões antes de registrá-las no chat. Escolher uma proposta não autoriza sua implementação.

Consulte o [guia de instalação e uso](dsh-comparador-visual/README.md) para gerar o arquivo `.tgz` ou uma demonstração HTML independente. [Licença MIT](dsh-comparador-visual/LICENSE).

## Documentação

Cada pasta de plugin deve identificar versão, compatibilidade, instalação,
licença, validações e limitações conhecidas.
