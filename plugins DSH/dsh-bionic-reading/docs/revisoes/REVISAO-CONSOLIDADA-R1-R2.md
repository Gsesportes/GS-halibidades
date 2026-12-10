# Revisão consolidada R1 + R2 e pacote de correção

Versão corrigida: `dsh-bionic-reading 0.2.0-alpha.1`  
Nome exibido: **Foco de leitura**  
Data: 2026-12-10

## Veredito

As duas revisões mostraram que a versão 0.1.0 era uma prova de conceito útil, mas seu motor de DOM não era seguro para instalação principal. Esta candidata substitui o motor e aplica as correções técnicas possíveis antes do teste no DSH real.

Resultado da consolidação:

- **8 achados da R1 tratados**;
- **22 dos 24 achados da R2 tratados na candidata automatizada**;
- **2 pontos permanecem parciais**:
  - renomeação do identificador técnico antes de publicação pública;
  - validação real com o conjunto de plugins instalado pelo usuário.

A candidata está aprovada para **teste controlado**, não para publicação estável.

## Decisões consolidadas

1. O nome visível passa a ser **Foco de leitura**.
2. O identificador `dsh-bionic-reading` é mantido temporariamente para permitir atualização privada da 0.1.0.
3. Resposta final é o escopo padrão.
4. Raciocínio concluído é opção separada.
5. O controle usa seleção direta de intensidade.
6. O nó original do React nunca é removido pelo plugin.
7. O observador fica desconectado no modo desligado.
8. Trabalhos grandes são divididos entre quadros.
9. A faixa de compatibilidade fica limitada à série testada do DSH.
10. A documentação não promete benefício clínico ou cognitivo.

# Matriz da primeira revisão

| ID | Achado da R1 | Tratamento na 0.2.0-alpha.1 | Estado |
|---|---|---|:---:|
| A-001 | DSH 0.2.2-rc.1 excluído | `engines.dsh` alterado para `>=0.2.2-rc.1 <0.2.3-0` | ✅ |
| A-002 | Mutação alheia varria respostas | Observador direcionado; teste com 20 mudanças no compositor teve zero varreduras | ✅ |
| A-003 | `<strong>` adicionava semântica | Prefixo usa `span` neutro | ✅ |
| A-004 | Raciocínio entrava sem decisão explícita | Preferência separada e desligada por padrão | ✅ |
| A-005 | Validação não executava navegador | `npm run validate` inclui Chromium automatizado | ✅ |
| A-006 | Palavras de duas letras geravam ruído | Palavras com até dois grafemas são ignoradas | ✅ |
| A-007 | DOM controlado pelo React era substituído | Nó original permanece conectado e vazio | ✅ |
| A-008 | Testes não cobriam o mecanismo arriscado | Adicionados testes de React, atributos, remoção, seleção, desempenho e HMR | ✅ |
| A-009 | Pontos positivos da prova de conceito | Privacidade, reversão, Unicode e proteção de conteúdo foram preservados | ✅ |

# Matriz da segunda revisão

| ID | Achado da R2 | Correção aplicada | Estado |
|---|---|---|:---:|
| R2-001 | Faixa recusava o ambiente real | Inclusão de `0.2.2-rc.1` e limite estreito | ✅ |
| R2-002 | Mensagens do usuário eram transformadas | Verificação do fluxo mais próximo exige `assistant-step` | ✅ |
| R2-003 | React perdia seus nós | Arquitetura source vazio + holder adjacente | ✅ |
| R2-004 | `normalize()` alterava nós do host | Removido completamente | ✅ |
| R2-005 | Nome público associado a marca de terceiro | Nome visível e documentação genéricos; identificador legado mantido só para migração privada | ⚠️ |
| R2-006 | Observador varria todo o histórico | Processamento somente do nó, subárvore ou atributo afetado | ✅ |
| R2-007 | Dois elementos ou mais por palavra | Um `span` de prefixo por palavra e um holder por nó | ✅ |
| R2-008 | Troca de intensidade reconstruía o conteúdo | Restilização dos segmentos existentes em lotes | ✅ |
| R2-009 | Conclusão podia não ser detectada | Observação filtrada de `data-text-interaction-source` | ✅ |
| R2-010 | Retirada do marcador não restaurava | Restauração imediata da raiz | ✅ |
| R2-011 | `nowrap` quebrava layout | Wrapper por palavra e `nowrap` removidos | ✅ |
| R2-012 | Conteúdo desmontado podia ficar alterado | Registros rastreados e restaurados mesmo fora da página | ✅ |
| R2-013 | `<strong>` poluía acessibilidade e cópia | `span` neutro com peso visual | ✅ |
| R2-014 | Quatro estados eram apresentados como binários | `select` nativo com quatro opções | ✅ |
| R2-015 | Validação superestimava a cobertura | Relatório separa simulação automatizada e teste real pendente | ✅ |
| R2-016 | Plugins que atualizam a interface ampliavam custo | Mutações externas são filtradas; integração real ainda pendente | ⚠️ |
| R2-017 | Palavras curtas geravam ruído | Até dois grafemas ficam normais | ✅ |
| R2-018 | Tokens técnicos recebiam destaque estranho | Exclusão por contexto de número, ponto, caminho, e-mail e identificador | ✅ |
| R2-019 | Outros sistemas de escrita podiam ser quebrados | Primeira candidata limitada ao alfabeto latino | ✅ |
| R2-020 | Segmentador era recriado por palavra | Instância de `Intl.Segmenter` reutilizada | ✅ |
| R2-021 | CSS do Markdown podia vencer o peso do plugin | Remoção de `<strong>` elimina o conflito específico | ✅ |
| R2-022 | `registrant` manual podia divergir | Campo removido; o DSH registra o proprietário automaticamente | ✅ |
| R2-023 | `<0.3.0` admitia prévias da 0.3 | Limite alterado para `<0.2.3-0` | ✅ |
| R2-024 | Palavras-chave pediam aviso científico | Metadados médicos removidos e aviso explícito adicionado | ✅ |

# Consequências das correções

| Correção | Ganho | Consequência ou custo assumido |
|---|---|---|
| Preservar o nó original | Evita `NotFoundError` e atualizações perdidas | Motor de sincronização mais complexo |
| Holder por nó | Reduz interferência no React | Adiciona uma camada visual adjacente |
| Processamento por lotes | Evita tarefas longas | Textos extremos podem ganhar o efeito progressivamente |
| Restilização em lotes | Evita reconstrução de 5.000 palavras | Durante poucos quadros pode existir mistura temporária de intensidades |
| Restrição ao agente | Impede alterar mensagens do usuário | Depende do atributo `data-chat-flow-kind` |
| Marcador de conclusão | Evita streaming e interrupções | Depende do contrato `data-text-interaction-source` |
| Raciocínio opcional | Escopo explícito | Depende de marcadores adicionais do DSH |
| Sem `<strong>` | Semântica e cópia mais limpas | Leitores sem CSS veem texto normal, o que é desejado |
| Sem `nowrap` | Preserva responsividade | Prefixo e sufixo podem separar em palavras muito longas |
| Exclusão de tokens técnicos | Melhora legibilidade de código e versões | Algumas palavras próximas de pontuação técnica ficam sem efeito |
| Apenas alfabeto latino | Evita quebrar escrita cursiva ou sem espaços | Cobertura de idiomas reduzida |
| Faixa estreita do DSH | Menos risco de quebra silenciosa | Exige nova validação para cada série |
| Nome visível genérico | Reduz risco de confusão comercial | Identificador técnico legado ainda precisa ser migrado antes de publicação |

# Resultados automatizados da candidata

## Testes de código

- 16 testes unitários e de contrato aprovados.
- Sintaxe de `client.js` e `index.js` aprovada.
- Estrutura e manifesto aprovados.

## Testes em Chromium

- 18 cenários aprovados.
- Mensagem do usuário: zero palavras modificadas.
- Resposta final: modificada.
- Raciocínio: somente quando a opção é ativada.
- Código, link e título: preservados.
- Nó original: permaneceu conectado.
- Atualização do React: refletida na tela.
- Remoção e reinserção: sem holder duplicado.
- Conteúdo desmontado: restaurado.
- Seleção simples: texto exato.
- Cópia rica: sem `<strong>`.
- Palavra longa: manteve quebra de linha.
- 20 mutações do compositor: zero raízes e zero nós de resposta varridos.
- 5.000 palavras: um holder, 5.000 spans de fixação e fatias de aproximadamente 3–4 ms.
- Troca de intensidade em 5.000 palavras: sem reconstrução de holder e fatias inferiores a 10 ms.

# Pendências antes da aprovação no DSH real

- [ ] instalar num perfil de teste do DSH 0.2.2-rc.1;
- [ ] validar Markdown Live adaptado;
- [ ] validar Sidenote e menus de seleção;
- [ ] validar Whisper;
- [ ] validar temas claro e escuro;
- [ ] validar celular;
- [ ] testar troca de sessões e carregamento de histórico antigo;
- [ ] confirmar uso de memória numa conversa real longa;
- [ ] decidir o identificador genérico para publicação pública.

# Decisão

A `0.2.0-alpha.1` substitui a `0.1.0` como candidata técnica. Ela pode seguir para **instalação de teste**, mas não deve ser promovida como estável até fechar as pendências de integração real.
