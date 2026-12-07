# 29 - Inventario De Mudancas Da Skill Original

Objetivo: rastrear o que mudou entre a skill viva e a V4 de laboratorio.

## Uso Restrito

Este arquivo serve somente para auditoria, manutencao e melhoria da propria
skill `planejamento-estruturado`.

Nao usar este arquivo no dia a dia para planejar projetos, criar propostas,
montar WBS, fazer RAID, escolher template ou transferir contexto entre proposta
e plano.

Se a V4 for promovida, este arquivo pode ficar no pacote apenas como referencia
de governanca da skill. Ele nao e regra operacional para usuarios nem fonte
canonica de planejamento.

Fonte inicial:

`../manifestos/04_matriz_arquivo_atual_para_destino_v4.md` no laboratorio V4.

Esse caminho identifica evidência histórica do laboratório, não regra portável.
O manifesto não está neste pacote e sua ausência limita a comprovação da
migração anterior. O registro desta manutenção documenta somente a revisão
2026-12-04; não recupera nem autentica retroativamente o manifesto ausente.

## Matriz De Mudanca

| Arquivo atual | Estado | Acao | Novo destino | Fonte | Validacao |
|---|---|---|---|---|---|
| `SKILL.md` | base viva | modificar | mesmo arquivo | proposta V4 + skill-creator | quick_validate + testes comportamentais |
| `references/00_roteador_de_planejamento.md` | roteador V2 | absorver/alias | `references/00_mapa_de_leitura.md` | proposta V4 | teste de leitura |
| `references/19_wbs_raid_plano_vivo.md` | misto | modificar | manter WBS, RAID alias | proposta V4 | teste RAID alias |
| `assets/templates/proposta_estruturada.md` | util | alias/evoluir | `assets/templates/proposta_controlador.md` | proposta V4 | teste proposta longa |
| `assets/templates/registro_raid.md` | preservar | template de apoio | riscos/acoes/problemas/decisoes | proposta V4 | teste RAID |

## Regra

O inventario completo fica no manifesto do laboratorio. Este arquivo e o ponto
de leitura rapido dentro da skill para auditoria e promocao futura.

Carregar este arquivo apenas quando o pedido for:

- melhorar a propria skill;
- auditar a migracao da skill instalada para a V4;
- preparar promocao;
- investigar regressao entre versoes.

Nao promover para producao se houver arquivo alterado sem fonte e validacao.
