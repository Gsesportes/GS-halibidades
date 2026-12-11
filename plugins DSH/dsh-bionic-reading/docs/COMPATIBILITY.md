# Compatibilidade

## Janela declarada

```text
>=0.2.2-rc.1 <0.2.3-0
```

A faixa inclui o ambiente registrado do usuário e exclui qualquer prévia da série `0.2.3` até que os contratos sejam novamente testados.

## Dependências reais

| Dependência | Uso | Tipo de risco |
|---|---|---|
| `conversation.session.header.utilities` | Controle visual | Baixo; slot oficial |
| `data-chat-flow-kind` | Diferenciar agente e usuário | Médio; contrato de DOM |
| `data-text-interaction-source` | Detectar texto concluído | Médio; contrato de DOM |
| Marcadores de raciocínio | Preferência separada | Médio; contrato de DOM |
| React já fornecido pelo DSH | Renderizar o controle | Baixo; não instala segunda cópia |
| `localStorage` | Preferências locais | Baixo; há fallback em memória |

## Plugins conhecidos

### Markdown Live

A versão corrigida não varre o histórico quando o compositor muda. Em teste automatizado, 20 mudanças no compositor produziram zero varreduras de raízes e zero nós de resposta percorridos.

A convivência real ainda precisa ser testada com a versão adaptada instalada pelo usuário.

### Sidenote

A seleção simples e a cópia preservaram exatamente o texto no Chromium. Ainda faltam testes reais de:

- seleção longa;
- abertura do painel;
- mudança de intensidade com menu de seleção aberto;
- retorno de conclusão para o chat.

### Whisper e plugins do compositor

Mutações fora das respostas são filtradas e não percorrem o histórico. Ainda falta o teste de integração no DSH real.

## Temas e celular

O controle usa variáveis visuais do DSH e controles nativos. Temas claro/escuro e celular ainda são critérios pendentes de integração real.

## Idiomas

A candidata transforma apenas palavras do alfabeto latino. Textos em árabe, hebraico, tailandês, chinês, japonês, coreano, cirílico e outros sistemas permanecem normais.
