# Conversao Para Task

## Regra Principal

Proposta nao vira task diretamente.

Fluxo possível quando esses artefatos forem pedidos (não é sequência universal):

```text
proposta aprovada -> plano tecnico/execucao -> task -> execucao
```

## Condicao Para Virar Task

Use o contrato de `references/17_templates_de_planos.md`. O plano deve conter
os conteúdos aplicáveis abaixo, sem impor formulário técnico a trabalho curto.
Metadados de local/nome/modelo são necessários quando houver arquivo salvo;
riscos e autorização tratam efeitos pertinentes, sem repetir autorização válida:


- objetivo verificavel;
- fonte controladora;
- local, nome e template usado;
- escopo e fora de escopo;
- WBS ou subtarefas verificaveis;
- dependencias;
- RAID;
- validacao;
- criterio de pronto;
- gates humanos;
- o que nao pode mudar.

## Handoff Para Task

Usar `assets/templates/handoff_execucao.md`.

## Travas

- Nao criar task sem pedido de Lucas.
- Nao converter lacuna em tarefa como se fosse decisao.
- Não executar a tarefa por inferir permissão da sua criação. Se a execução já
  estiver autorizada no pedido ou contexto, respeite o alcance sem novo gate
  ritual. Esta skill entrega o planejamento e a passagem, não executa o alvo.
