# 28 - Construcao De Documentacao E Templates

Objetivo: impedir campo de template sem origem.

Regra:

```text
Nenhum campo novo de template entra sem origem declarada.
```

## Origens Permitidas

- fonte oficial do metodo;
- decisao explicita de Lucas;
- regra atual da skill viva;
- necessidade operacional provada por teste;
- metodo interno/empirico declarado como tal.

## Matriz De Campo

Cada template novo deve poder responder:

| Campo | Origem | Classe do recurso de origem, se houver | Tratamento | Obrigatorio? | Quando ocultar |
|---|---|---|---|---|---|
| nome do campo | fonte/decisao/regra/teste | A/B/C/D/I; nao se aplica ou nao informada, com motivo | manter/corrigir/bloquear/trocar/remover, com motivo | sim/condicional/nao | condicao |

Classe pertence ao recurso metodologico de origem, nao ao campo. Uma decisao
direta de Lucas pode ter classe nao aplicavel; origem metodologica desconhecida
deve ficar nao informada, sem inventar classificacao. Recurso interno `I` que
precisa de correcao conserva `I`, com a correcao registrada em Tratamento.

Manter `X` legado interpretavel como tratamento pendente, preservando classe,
origem e restricao conhecidas. Nao usar o recurso como metodo valido no recorte
afetado ate a correcao pertinente. Se houver somente `X`, recuperar o motivo
necessario antes do uso. Migrar colunas nao revalida o recurso nem autoriza sua
remocao automatica; nao bloquear partes independentes. A regra completa esta em
`references/20_metodos_indice_e_classificacao.md`.

Esta matriz serve a manutencao de modelos. Nao exige auditoria metodologica para
preencher campo de um plano nem registro novo em todo uso. Condicao de uso fica
junto do campo; informacao necessaria ausente e pendencia, nao dispensa. O modelo
materializa o contrato do tipo definido em `references/17_templates_de_planos.md`.

## Regra Anti-Fragmentacao

Preferir arquivos com funcao clara e origem recuperavel. Se um pacote grande
precisar de continuidade, usar indice de contexto preenchido e fonte controladora
para ligar suas partes; nao duplicar registros ja suficientes. Justificar novo
campo ou documento por requisito aceito ou risco concreto, sem aumentar o pacote
para cumprir a propria matriz.
