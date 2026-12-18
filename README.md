# GS-halibidades

Coleção da Gênesis Sports para compartilhar skills de agentes de inteligência
artificial e plugins selecionados para o DeepSeek Harness (DSH).

## Pastas

| Pasta | Conteúdo |
| --- | --- |
| [`skills`](skills/) | Skills completas, com instruções, referências e modelos. |
| [`plugins DSH`](plugins%20DSH/) | Plugins DSH publicados, com código, documentação e instruções de empacotamento. |

## Skills disponíveis

| Skill | Para que serve |
| --- | --- |
| [Análise Multiperspectiva](skills/analise-multiperspectiva/SKILL.md) | Examinar uma questão por diferentes perspectivas. |
| [Comparação](skills/comparacao/SKILL.md) | Comparar alternativas com critérios consistentes. |
| [Opções](skills/opcoes/SKILL.md) | Apresentar alternativas completas e suas diferenças. |
| [Planejamento Estruturado](skills/planejamento-estruturado/SKILL.md) | Organizar propostas, planos, dependências e continuidade. |
| [Auditar Skills](skills/auditar-skills/SKILL.md) | Auditar skills, aprofundar achados e comparar propostas de melhoria. |

## Plugins DSH disponíveis

| Plugin | Versão | Estado | Para que serve |
| --- | --- | --- | --- |
| [Foco de leitura](plugins%20DSH/dsh-bionic-reading/) | `0.2.0-alpha.1` | Candidata experimental | Adiciona pontos visuais de fixação às respostas concluídas do agente, com intensidades configuráveis. |
| [Comparador GS](plugins%20DSH/dsh-comparador-visual/) | `2.0.0-alpha.8` | Candidata experimental | Compara botões, telas, imagens e HTML na barra direita. Permite revisar e registrar decisões no chat. |

Os plugins incluem código-fonte, testes, instruções de empacotamento e manifestos de integridade. São versões experimentais; consulte os requisitos e limites de cada um antes de instalar.

## Como usar

Baixe o repositório ou a pasta desejada. Nas skills, mantenha `SKILL.md` e todos
os recursos auxiliares juntos. Nos plugins, consulte o `README.md` da pasta e gere o pacote instalável com o comando indicado quando necessário.

Algumas instruções ainda mencionam Lucas como responsável, principalmente em
Planejamento Estruturado. Considere essa personalização ao adaptar o material
para outra pessoa. Os arquivos desta publicação preservam o conteúdo da seleção
original.

## Licenciamento

Uma licença pública geral de reutilização e redistribuição ainda não foi
definida para toda a coleção. Cada plugin ou skill pode ter uma licença própria;
preserve os avisos existentes. Os plugins Foco de leitura e Comparador GS usam a licença MIT.

## Integridade

- [`manifesto.json`](manifesto.json) preserva o inventário detalhado do snapshot inicial das cinco skills, publicado em 7 de dezembro de 2026.
- [`manifesto-plugins.json`](manifesto-plugins.json) lista os plugins DSH publicados depois desse snapshot.
- Cada plugin pode manter um manifesto próprio com tamanho e SHA-256 de seus arquivos.

SHA-256 é uma impressão digital para detectar mudanças nos bytes. Não é uma
assinatura digital nem uma certificação de segurança de execução.
