# Locais, Nomes E Ordenacao De Planos

## Local Padrao

Aplique estas convenções somente ao artefato que será salvo. Se o usuário não
indicar local, use `docs/planos/` no projeto. Destino explícito prevalece. Em
“somente chat”, não crie arquivo nem invente caminho para preencher metadados.
Declare caminho real, nome e modelo efetivamente usado (ou estrutura própria).

## Subpastas

| Tipo | Local |
|---|---|
| proposta | `docs/planos/propostas/` |
| pesquisa | `docs/planos/pesquisas/` |
| tecnico | `docs/planos/tecnicos/` |
| produto | `docs/planos/produto/` |
| operacional | `docs/planos/operacionais/` |
| validacao | `docs/planos/validacao/` |
| auditoria | `docs/planos/auditorias/` |
| multiagente | `docs/planos/multiagente/` |
| squad | `docs/planos/squads/` |
| portabilidade | `docs/planos/portabilidade/` |
| execucao | `docs/planos/execucao/` |
| mestre | `docs/planos/mestres/` |

## Nome

Padrao:

```text
plano-<tipo>-<tema>-<aaaammdd>.md
```

Para proposta:

```text
proposta-<tema>-<aaaammdd>.md
```

Convenções para novos nomes sem indicação explícita; preserve nomes e caminhos
aprovados e padrões vigentes do projeto:

- minusculo;
- sem acento;
- sem espaco;
- hifen como separador;
- tipo claro;
- tema claro;
- data quando puder evoluir.

## Ordenacao

Ordenar por tipo, tema e data. Quando houver varias versoes, usar `v01`,
`v02`, antes da data.
