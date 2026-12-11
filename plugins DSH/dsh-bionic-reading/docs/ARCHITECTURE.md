# Arquitetura — 0.2.0-alpha.1

## Objetivo

Aplicar pontos visuais de fixação sem alterar o texto persistido, sem interferir no modelo e sem retirar do React os nós que ele controla.

## Entradas do bundle

- `index.js`: metade Host vazia; não existe estado de servidor.
- `client.js`: módulo do navegador carregado pelo `window.__ModuleLoader__`.
- `cordis.patch.yml`: insere uma única linha do plugin.
- `conversation.session.header.utilities`: espaço oficial da barra superior usado pelo controle, antes de Side.

## Contratos de DOM usados

A candidata depende de dois marcadores do DSH:

1. `data-chat-flow-kind="assistant-step"` — identifica o nó de resposta do agente;
2. `data-text-interaction-source` — identifica texto concluído elegível para seleção.

O marcador de conclusão sozinho não é suficiente porque ele também aparece em mensagens do usuário. O plugin verifica o **nó de fluxo mais próximo**, evitando transformar conteúdo de outro tipo mesmo que esteja aninhado.

O raciocínio é reconhecido pelos marcadores atuais:

- `data-variant="think"`;
- `data-chat-group-part="reasoning"`;
- `data-turn-process-inline`.

Esses atributos são contratos da implementação atual e devem ser retestados quando o `ui-chat` mudar.

## Preservação dos nós do React

A versão 0.1.0 substituía o nó original. A nova arquitetura mantém o nó conectado:

```html
<!-- nó original conhecido pelo React -->
#text ""

<!-- apresentação controlada pelo plugin -->
<span data-gs-reading-holder>
  <span data-gs-reading-fix>Lei</span>tura
</span>
```

Fluxo:

1. O plugin lê o texto do nó original.
2. Constrói um holder neutro.
3. Insere o holder ao lado do nó.
4. Esvazia o nó original, sem removê-lo.
5. Quando o React escreve novamente nesse nó, o plugin captura o novo texto, esvazia o nó e atualiza apenas o holder correspondente.

Se um componente externo remover o holder repetidamente, o plugin restaura texto normal e abandona aquele nó depois de duas tentativas. A prioridade é não quebrar a interface.

## Observação dirigida

O `MutationObserver` observa a página porque novos chats podem surgir depois do carregamento, mas não executa uma varredura global.

Ele reage somente a:

- nós adicionados dentro de uma resposta elegível;
- texto original atualizado pelo React;
- adição ou retirada do marcador `data-text-interaction-source`;
- mudança do tipo do nó de fluxo;
- mudança dos marcadores usados para identificar raciocínio;
- remoção dos nós ou holders controlados pelo plugin.

Enquanto o modo está desligado, o observador fica desconectado.

## Fila e divisão do trabalho

- Varreduras são limitadas à raiz ou subárvore afetada.
- Texto grande é processado em blocos de até 600 caracteres.
- Cada quadro possui orçamento aproximado de 2,5 ms.
- Mudanças de intensidade atualizam no máximo 40 palavras por operação.
- O mesmo holder é mantido na troca de intensidade.
- Registros de mutações criados pelo próprio plugin são descartados com `takeRecords()` antes do próximo ciclo.

## Estrutura visual

Cada palavra destacada cria somente:

- um `span` para o prefixo;
- um nó de texto para o restante.

Não existe wrapper por palavra. O holder é um único `span` por nó original.

Isso reduz aproximadamente pela metade os elementos em relação à versão 0.1.0.

## Segmentação segura

A candidata:

- usa grafemas para não separar acentos;
- reutiliza um único `Intl.Segmenter`;
- ignora palavras com até duas letras;
- ignora siglas curtas em maiúsculas;
- ignora palavras acima de 40 grafemas;
- ignora tokens adjacentes a números, ponto, sublinhado, arroba, barra, contrabarra ou dois-pontos;
- limita a transformação a palavras do alfabeto latino.

## Conteúdo excluído

Código, fórmulas, links, títulos, ênfases existentes, campos editáveis, controles, elementos ocultos e áreas explicitamente excluídas pelo DSH.

## Reversão

A limpeza atua somente em registros criados pelo plugin:

1. repõe o texto no nó original;
2. remove o holder;
3. remove atributos do plugin;
4. libera mapas e conjuntos.

Não existe chamada a `normalize()`, portanto o plugin não funde nós pertencentes ao host ou a outros plugins.

## Persistência

O navegador armazena somente:

```json
{
  "mode": "soft",
  "includeReasoning": false
}
```

A chave antiga da versão 0.1.0 é migrada uma vez.

## Limite arquitetural

A solução ainda modifica a camada de apresentação após o React renderizar. A opção ideal de longo prazo seria um ponto de extensão oficial no renderizador Markdown do DSH, eliminando a necessidade de um observador de DOM.
