# Matriz De Origem Dos Campos Do Template

Origem do template: `references/28_construcao_de_documentacao_e_templates.md`.

## Template Avaliado

<nome do template>

## Matriz

| Campo | Origem | Classe do recurso de origem, se houver | Tratamento | Obrigatorio? | Quando ocultar |
|---|---|---|---|---|---|
|  | fonte oficial / decisao Lucas / regra skill viva / teste / metodo interno | A/B/C/D/I; nao se aplica ou nao informada, com motivo | manter/corrigir/bloquear/trocar/remover, com motivo | sim/condicional/nao | condicao |

## Regras

- Campo sem origem precisa ser justificado ou removido na manutencao autorizada,
  preservando conteudo vinculante; nao apagar informacao por coluna vazia.
- Campo obrigatorio precisa aparecer no template final quando aplicavel.
- Campo opcional deve ter condicao de uso.
- Classe descreve recurso de origem; decisao direta de Lucas pode ter "nao se
  aplica: origem decisoria". Origem desconhecida fica nao informada.
- Metodo interno conserva classe I mesmo quando Tratamento indica correcao.
- X legado significa tratamento pendente. Preservar origem, classe e restricao
  conhecidas; nao usar como metodo valido no recorte afetado ate a correcao
  pertinente. Se X for o unico dado, recuperar o motivo antes do uso.
- Migrar a coluna nao revalida recurso X nem manda remove-lo automaticamente.
  Nao bloquear partes independentes; correcao editorial comum sem restricao X
  aplicavel nao cria esse bloqueio.
- Esta matriz e de manutencao; nao e formulario obrigatorio para todo plano.
