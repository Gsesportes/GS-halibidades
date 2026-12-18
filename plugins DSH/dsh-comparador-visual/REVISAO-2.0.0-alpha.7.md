# Comparador GS para DeepSeek Harness — revisão 2.0.0-alpha.7

> **Registro histórico da alpha.7.** A rodada R2 encontrou contraexemplos às garantias gerais e reviu a conclusão de prontidão desta candidata. Consulte `REVISAO-2.0.0-alpha.8.md` para as correções, testes de regressão e limitações atuais. O restante deste arquivo conserva o relato da primeira implementação.

**Data:** 18 de dezembro de 2026.  
**Escopo:** abrir com menos trabalho repetido e continuar a mesma comparação, preservando itens, escolhas e histórico.  
**Estado:** implementação e validação de bancada concluídas; candidata experimental preparada para instalação. Não foi instalada na sessão real do usuário.

## Resultado

A revisão acrescenta leitura e atualização do projeto existente às ferramentas do agente. Uma combinação ou uma nova alternativa entra na comparação atual, mantendo o identificador do projeto. O conteúdo que não foi citado no pedido continua lá. Exclusões precisam ser operações explícitas.

As escolhas do usuário acompanham a comparação. A aprovação permanece válida quando a proposta aprovada, a referência e o contexto continuam iguais. Se um desses elementos mudar, o painel pede nova conferência da pergunta afetada. Isso evita apresentar uma proposta modificada como se já tivesse sido aprovada.

O trabalho de abertura também foi reduzido: o painel mostra a estrutura enquanto busca os dados, deixa de montar uma segunda instância invisível e reaproveita verificações de gravação ainda válidas. A abertura real no computador do usuário não foi cronometrada; as medidas abaixo são de um teste isolado e reproduzível.

## Problemas confirmados na alpha.6

| Problema no código | Consequência possível | Correção |
| --- | --- | --- |
| Havia criação, resposta de rodada e consulta de recibo, mas faltava obter e editar o projeto completo. A criação recusava o mesmo ID e sugeria outro identificador. | O agente podia recriar apenas as opções do pedido recente, deixando o restante na comparação anterior. | Novas ferramentas `comparador_obter` e `comparador_atualizar`, mantendo a identidade do projeto. |
| A importação de HTML/JSON substituía o documento inteiro, inclusive quando o ID era igual. | Um arquivo parcial fazia desaparecer itens que não tinham sido reenviados. | Mescla por identificadores para o mesmo projeto; omissão não significa exclusão. |
| A chave do rascunho incluía o cartão, a sequência e a rodada. | Um cartão novo não recuperava automaticamente as escolhas locais do cartão anterior. | Chave estável por conversa e projeto, migração do rascunho antigo e reconciliação do retorno humano. |
| O painel vinculado também montava uma área manual oculta. Leituras do banco e do histórico eram repetidas. | Trabalho adicional antes e durante a abertura. | Montagem somente quando necessária, estrutura imediata e cache de verificações positivas com invalidação. |
| Duas janelas podiam ter estados diferentes com revisões iguais, ou a janela antiga podia acumular mais edições. | Uma gravação atrasada podia sobrescrever uma escolha mais recente, mesmo com comparação de números de revisão. | A transação compara o estado efetivamente lido antes de aceitar a gravação. |

Os caminhos foram reproduzidos com projetos fictícios e testes. Não houve inspeção da conversa real em que o usuário perdeu itens; portanto, não se afirma qual desses caminhos causou cada ocorrência relatada, nem que dados já perdidos foram recuperados.

## O que o agente consegue fazer agora

O fluxo normal de continuação é:

1. `comparador_obter`: ler a comparação atual, seus identificadores, sua revisão e o retorno humano já registrado. Sem informar o projeto, lista as comparações da conversa.
2. `comparador_atualizar`: informar o mesmo projeto, a revisão que acabou de ler e somente as operações necessárias.
3. Se outra atualização tiver ocorrido, ler novamente. Uma atualização preparada sobre revisão antiga é recusada.

| Operação | Resultado |
| --- | --- |
| `add_question` | Acrescenta uma comparação/pergunta com referência e alternativas. |
| `update_question` | Edita os campos informados de uma pergunta existente. |
| `remove_question` | Exclui explicitamente uma pergunta e arquiva seu histórico de avaliação. |
| `add_option` | Acrescenta uma alternativa, incluindo uma combinação de ideias. |
| `update_option` | Edita uma alternativa pelo ID, inclusive substituindo seu conteúdo ou mídia. |
| `remove_option` | Exclui explicitamente uma alternativa e conserva o histórico relacionado. |
| `replace_reference` | Substitui explicitamente a referência da pergunta, mantendo seu ID. |
| `update_project` | Atualiza o título do projeto. |

As operações são aplicadas como um lote: se alguma for inválida, nenhuma delas é aplicada. Repetir uma adição com revisão antiga não duplica itens. O agente não pode enviar aprovação, favorito ou comentário em nome do usuário.

Exemplo: a comparação `botoes` já contém perguntas e alternativas aprovadas. O pedido é adicionar uma combinação à pergunta `acao`. Depois de consultar a revisão atual, o agente envia:

```json
{
  "project": "botoes",
  "expectedRevision": 1,
  "operations": [
    {
      "op": "add_option",
      "question": "acao",
      "option": {
        "id": "combinacao_1",
        "title": "Texto de A com o ícone de B",
        "media": {
          "type": "html",
          "content": "<button>✓ Confirmar</button>"
        }
      }
    }
  ]
}
```

O número `1` é apenas exemplo: `expectedRevision` precisa usar a revisão lida. A ferramenta publica um cartão atualizado para o mesmo projeto. O restante da comparação não precisa ser reenviado.

`comparador_propor` continua disponível para responder a uma rodada de combinação/variação registrada. `comparador_consultar` continua lendo o último recibo humano confirmado; não substitui a leitura completa de `comparador_obter`.

## Regras para conservar aprovações

| Mudança | Tratamento da decisão |
| --- | --- |
| Acrescentar uma alternativa independente | Mantém a aprovação existente, se conteúdo e contexto escolhidos continuam iguais. |
| Editar uma alternativa que não foi escolhida | Mantém a aprovação da alternativa intacta. |
| Alterar o conteúdo da alternativa aprovada | Mantém a decisão anterior como desatualizada e pede nova conferência. |
| Alterar referência, critérios, objetivo, restrições, enquadramento ou significado da pergunta | Pede nova conferência da pergunta afetada. |
| Renomear a organização por projeto/tema | Não invalida automaticamente escolhas independentes cujo contexto permaneceu igual. |
| Excluir a opção aprovada | Remove a aprovação ativa e conserva o registro no histórico. |
| Excluir uma pergunta ou a origem de uma rodada | Arquiva decisões, observações, pontos e rodadas relacionados, sem deixar referências ativas inválidas. |

Uma aprovação já desatualizada não volta a valer automaticamente. A estrela continua sendo preferência, sem equivaler a aprovação.

## Rascunhos, migração e duas janelas

O rascunho vinculado passa a usar uma chave estável de conversa + projeto. Ao abrir um cartão novo da mesma comparação, o conteúdo novo é conciliado com comentários, marcações, preferências e decisões locais compatíveis.

Na primeira abertura após atualizar o plugin, a migração procura também o rascunho do cartão anterior nos dois armazenamentos do navegador: armazenamento local e IndexedDB, que é o banco interno do navegador. A busca fica restrita à mesma conversa e ao mesmo projeto. As chaves antigas não são apagadas por essa migração.

Antes de avançar para um cartão ou registro humano mais novo, o cliente guarda uma cópia completa da versão local anterior. O cabeçalho permite **Baixar rascunho anterior** nas aberturas seguintes. Essa é a última cópia anterior, não um arquivo ilimitado de todas as versões.

Quando existe uma confirmação humana mais recente no histórico da conversa, ela prevalece sobre um rascunho antigo; esse rascunho fica recuperável. Abrir um cartão antigo não autoriza sobrescrever uma base mais nova.

A gravação compara o estado lido dentro da mesma transação que escreve. Uma segunda janela não consegue substituir alterações concorrentes apenas por apresentar revisão igual ou maior. Se houver conflito, o painel informa a situação e conserva a versão na tela para que o usuário possa baixá-la e reabrir a comparação.

Escolhas ainda não registradas continuam locais ao navegador. O agente não consegue lê-las por `comparador_obter`; elas são preservadas e conciliadas ao abrir o cartão atualizado. Para o agente conhecer a decisão na conversa, o registro humano precisa ser concluído pelo painel. Não há sincronização própria de rascunhos entre dispositivos.

## Arquivos locais e HTML portátil

A importação de HTML/JSON com o mesmo ID agora faz uma mescla aditiva. Pode trazer somente as perguntas, alternativas ou campos alterados. Os itens omitidos e o retorno humano local permanecem.

O formato `gs-update/2` usa as mesmas operações e exige a revisão esperada. A interface mostra um resumo antes da aplicação. Uma referência diferente exige `replace_reference`, evitando trocá-la acidentalmente em uma importação parcial.

Um arquivo com outro ID continua sendo outro projeto. A restauração da cópia anterior continua sendo uma substituição explícita. Falha ao criar a cópia, revisão que mudou durante a importação ou arquivo inválido interrompem a troca sem substituir o estado atual.

O histórico arquivado guarda decisões, títulos, identificadores e avaliações; não duplica todos os bytes das mídias excluídas. Para manter todas as mídias de uma versão, exporte seu HTML completo. A cópia local anterior disponível após a troca também conserva o documento completo que foi efetivamente salvo.

## Otimização da abertura e medida realizada

Foram alterados quatro pontos:

1. A estrutura de abertura aparece antes de terminar as leituras remotas e locais. Continua possível fechar o painel durante a espera; uma resposta atrasada não o remonta depois de fechado.
2. Abrir um cartão vinculado deixa de montar um segundo comparador manual invisível. A área manual é criada quando visitada.
3. Uma cópia local identificada como atual abre sem esperar uma consulta redundante ao banco do navegador. Dados legados ainda verificam qual cópia é a mais recente; armazenamento indisponível não é tratado como projeto vazio.
4. A comprovação positiva de gravação do mesmo trecho do histórico pode ser reutilizada. Mudança no histórico, no escritor, no armazenamento ou na identidade do recibo invalida essa comprovação. Falhas não entram no cache.

O ensaio de desempenho usou **20.000 mensagens fictícias**, aproximadamente **7,39 MB de JSON**, dez verificações repetidas do mesmo registro e cinco amostras medidas após aquecimento:

| Medida isolada | Alpha.6 | Alpha.7 |
| --- | ---: | ---: |
| Leituras completas do histórico nas dez verificações | 10 | 1 |
| Mediana do total das dez verificações | 104,39 ms | 10,86 ms |

Isso mede somente a leitura, interpretação e reconstrução do histórico para comprovar o registro. **Não é o tempo total de abertura do DSH e não demonstra que a interface inteira ficou dez vezes mais rápida.** A primeira leitura e uma alteração de histórico continuam exigindo nova verificação. Rede, máquina, navegador e prévias HTML/3D podem dominar o tempo percebido.

O script `performance-benchmark.mjs` reproduz o ensaio. A comparação registrada usou `durability.js` da base alpha.6 como implementação anterior.

## Verificação concluída

**70 testes automatizados passaram, sem falhas:**

| Grupo | Quantidade |
| --- | ---: |
| Contrato original do serviço | 6 |
| Compatibilidade do kit de ferramentas do DSH | 2 |
| Atualizações pelo serviço real do plugin | 8 |
| Motor de atualização e conciliação | 17 |
| Importação e proteção de troca de documento | 14 |
| Abertura, armazenamento e desempenho | 11 |
| Rascunhos, migração e concorrência | 12 |
| **Total** | **70** |

Também passaram as três baterias em Chromium:

- **Interface:** referência fixa, troca de alternativas, notas e marcações, escolhas, combinações, rodadas, importação parcial, exportação e reabertura, ampliação e larguras de 390, 768 e 1280 pixels.
- **Navegação:** setas, preservação da rolagem, referência intacta e visibilidade em foco, ampliação, marcação e celular. Um teste foi ajustado para aguardar o quadro de animação que atualiza a visibilidade, sem mudar o comportamento do produto.
- **Integração do painel:** apresentação, rascunho, confirmação humana, perda de resposta, repetição sem duplicação, resposta de combinação e aprovação na segunda rodada mantendo as alternativas anteriores.

As três baterias não registraram erro de execução do JavaScript. A integração utiliza o código do plugin com simulações dos serviços e espaços de montagem do DSH, sem conta ou conversa real. O navegador não fez acessos externos para carregar as prévias.

Uma revisão independente dirigida verificou a integração entre a proteção de gravação e o cliente: primeira abertura, gravações enfileiradas, cartão novo, registro humano mais recente e migração legada com cópia anterior. Nenhum bloqueador foi encontrado.

Geração e conferência de `client.js` passaram. O pacote inclui `updates.js`, necessário para executar as novas ferramentas, e este relatório. Dependências de desenvolvimento e dados dos ensaios não são incluídos no pacote instalável.

## Instalação e estado da entrega

O pacote é **`genesis-dsh-comparador-visual-2.0.0-alpha.7.tgz`**. A compatibilidade declarada permanece **DSH Web 0.2.2-rc.5** e **Node.js 24.9.0 ou superior**.

No gerenciador de plugins do DSH, use o pacote atualizado para `@genesis/dsh-comparador-visual`. O caminho local pode seguir o formato:

```text
file:C:/plugins/genesis-dsh-comparador-visual-2.0.0-alpha.7.tgz
```

Antes de recarregar uma aba com rascunhos importantes, exporte o projeto atual. Mantenha somente uma instalação ativa do Comparador GS. As instruções completas estão no README do plugin.

O pacote e as alterações de código foram preparados para revisão. Não foi feita instalação no DSH do usuário, integração automática na versão principal do repositório ou certificação de desempenho na máquina dele. As ferramentas novas descritas aqui pertencem à versão DSH; não se afirma que o conector do Comparador no ChatGPT passou a aceitar automaticamente o mesmo contrato.

## Fontes e reprodução

- Repositório: [Gsesportes/GS-halibidades](https://github.com/Gsesportes/GS-halibidades).
- Base examinada: [58a9e717c2830930fed9969c2d9eb2eb547df942](https://github.com/Gsesportes/GS-halibidades/tree/58a9e717c2830930fed9969c2d9eb2eb547df942/plugins%20DSH/dsh-comparador-visual), versão 2.0.0-alpha.6.
- Alterações: ramo `revisao/comparador-dsh-persistencia-desempenho-20261218`.
- Fontes centrais: `host.js`, `updates.js`, `client-entry.js`, `drafts.js`, `durability.js`, `review.js` e `sidebar.js`.
- Casos reproduzíveis: `updates-host.test.mjs`, `updates.test.mjs`, `drafts.test.mjs`, `imports.test.mjs`, `performance.test.mjs`, `ui.test.mjs`, `edges.test.mjs` e `bridge.test.mjs`.

Na pasta do plugin, com as dependências de desenvolvimento disponíveis:

```sh
npm test
node build.mjs
node build.mjs --check
npm run test:browser
npm pack --offline --ignore-scripts
```

Os testes de navegador requerem Chromium compatível ou a variável `CHROMIUM_EXECUTABLE_PATH` apontando para uma instalação existente. Não precisam de uma conta DSH ou de um modelo de IA.

**Princípio desta revisão:** a identidade da comparação deve sobreviver às rodadas. Uma atualização modifica o projeto existente; uma aprovação pertence ao conteúdo conferido e precisa continuar ligada a ele.
