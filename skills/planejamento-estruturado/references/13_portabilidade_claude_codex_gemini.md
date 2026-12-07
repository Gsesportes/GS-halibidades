# Portabilidade Claude Codex Gemini

Apoio de compatibilidade. Use `references/11_portabilidade_codex_claude_gemini.md`
como contrato atual. Ambiente de execução (runtime) e metadados precisam ser
conferidos no destino; semelhança de texto não é teste nativo.

## Regras

- Nao copiar configuracao Claude para Codex.
- Nao usar variaveis `CLAUDE_*` em Codex.
- Nao assumir que agente, skill e plugin sao equivalentes.
- Separar metodo portavel de comando/runtime especifico.
- Registrar quando algo e Codex-only, Claude-only ou Gemini/Antigravity-only.

## Exemplos Históricos De Formato

Estes exemplos não são capacidades universais, regras de tamanho nem prova de
compatibilidade atual. O destino Gemini desta distribuição continua pendente.

- Claude: planos longos, fases, auditorias, rollback, lista viva.
- Gemini: `User Review Required`, `Proposed Changes`, `Verification Plan`.
- Codex: skill com `SKILL.md`, referencias, assets, scripts e validacao.

## Saida

```text
Metodo portavel:
Parte Codex:
Parte Claude:
Parte Gemini:
Adaptacoes necessarias:
Bloqueios:
```
