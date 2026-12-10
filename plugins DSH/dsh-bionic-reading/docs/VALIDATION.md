# Validação — 0.2.0-alpha.1

Data: 2026-12-10.

## Veredito

A candidata foi aprovada nos testes automatizados locais e está pronta para instalação **em ambiente de teste**.

Ela ainda não está aprovada para o DSH principal porque a convivência com as versões adaptadas dos plugins do usuário precisa ser confirmada no ambiente real.

## Comandos

```bash
npm run validate
```

Executa validação estrutural, testes Node, empacotamento simulado e testes em Chromium.

```bash
npm run validate:core
```

Executa a parte que não depende do Playwright para Python.

## Testes Node

**16 aprovados, 0 falhas.**

Cobertura:

- normalização de modos e preferências;
- preservação exata do texto;
- crescimento progressivo dos pontos de fixação;
- palavras curtas;
- siglas;
- grafemas acentuados;
- limitação ao alfabeto latino;
- identificadores técnicos;
- modo desligado;
- alinhamento de versão;
- faixa de compatibilidade;
- ausência de `<strong>` e `normalize()`;
- ausência de wrapper/`nowrap` por palavra;
- preservação do nó original;
- seleção direta de modo;
- observador desligado no modo normal.

## Testes de navegador

**18 aprovados, 0 falhas.**

1. Observador desconectado no modo desligado.
2. Escopo do agente e proteção de código, link e título.
3. Nó original do React preservado.
4. Atualização posterior do React refletida.
5. Tokens técnicos excluídos.
6. Seleção e cópia rica preservadas.
7. Palavra longa continua quebrando.
8. Mutações do compositor não varrem o histórico.
9. Adição e retirada do marcador de conclusão.
10. Preferência separada de raciocínio.
11. Seleção direta e restilização em lotes.
12. Remoção e reinserção do nó original.
13. Limpeza de subárvore desmontada.
14. Construção de 5.000 palavras em lotes.
15. Mudança de intensidade em 5.000 palavras.
16. Desligamento e descarregamento.
17. Recarga do controlador sem holders duplicados.
18. Ciclo de vida do slot, controle e folha de estilo.

## Métricas principais

### Vinte mudanças no compositor

| Métrica | Resultado |
|---|---:|
| Varreduras de raízes | 0 |
| Nós de resposta percorridos | 0 |
| Reconstruções | 0 |
| Maior fatia do motor | aproximadamente 0,1 ms |

### Mensagem sintética com 5.000 palavras

| Métrica | Resultado |
|---|---:|
| Holders | 1 |
| Spans de fixação | 5.000 |
| Blocos de renderização | aproximadamente 125 |
| Maior fatia medida | aproximadamente 3–4 ms |
| Limite da revisão | abaixo de 10 ms |

### Mudança de intensidade nas 5.000 palavras

| Métrica | Resultado |
|---|---:|
| Palavras restilizadas | 5.007, incluindo outros textos da página |
| Holders reconstruídos | 0 |
| Varreduras de raízes | 0 |
| Maior fatia medida | aproximadamente 3–4 ms |

## Critérios da revisão

| Critério | Resultado |
|---|:---:|
| Mensagens do usuário intactas | Aprovado |
| Streaming fora do escopo | Aprovado pelo contrato do marcador; requer confirmação real |
| Raciocínio separado | Aprovado |
| Nó original conectado | Aprovado |
| Atualização do React | Aprovado |
| Sem `NotFoundError` no cenário reproduzido | Aprovado |
| Sem `normalize()` | Aprovado |
| HMR sem duplicação | Aprovado no controlador simulado |
| Compositor não varre histórico | Aprovado |
| Observer desligado no modo normal | Aprovado |
| Tarefas abaixo de 10 ms no ensaio | Aprovado |
| Seleção direta | Aprovado |
| Redução de elementos | Aprovado: um span por palavra, em vez de wrapper + strong |
| Quebra de palavra longa | Aprovado |
| Sem `<strong>` | Aprovado |
| Seleção e cópia simples | Aprovado |
| Cópia rica sem strong semântico | Aprovado |
| DSH 0.2.2-rc.1 aceito pelo manifesto | Aprovado estruturalmente |
| Integração no DSH real | Pendente |
| Markdown Live real | Pendente |
| Sidenote real | Pendente |
| Whisper real | Pendente |
| Temas e celular | Pendente |

## Limitação da evidência

O Chromium foi executado com um harness que reproduz os atributos e ciclos relevantes do DSH. Isso comprova o comportamento do motor no navegador, mas não substitui a instalação no produto completo.

O arquivo bruto está em:

```text
docs/validacao/browser-results.json
```
