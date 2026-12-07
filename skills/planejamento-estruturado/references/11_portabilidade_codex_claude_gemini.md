# 11 — Portabilidade Codex, Claude E Gemini

Preserve objetivo, decisões, limites, fontes, critérios, evidências e passagem
de contexto ao adaptar um plano. Comportamento textual portável não comprova
compatibilidade de instalação nem execução nativa.

## Núcleo E Adaptação

O núcleo contém contratos, modelos e referências de planejamento. Planejar não
depende de extensão, outro provedor ou subagente real. Declare separadamente
as capacidades que o executor realmente precisará; planejar o uso de uma
interface específica não torna o próprio planejamento inválido. Metadados de interface, variáveis
de ambiente, comandos exclusivos e formatos de agentes exigem verificação no
destino; não os copie por simetria entre ferramentas.

`agents/openai.yaml` apresenta a skill na interface OpenAI/Codex. Não é um
contrato de configuração Claude/Gemini nem uma segunda fonte de roteamento.
Outro adaptador só entra quando houver exigência observada no ambiente.

## Distribuição Declarada

No repositório `Gsesportes/gs-skill`, a fonte é
`skill/planejamento-estruturado/.agents/skills/planejamento-estruturado/` e o
espelho completo fica em
`skill/planejamento-estruturado/.claude/skills/planejamento-estruturado/`.
A revisão documental comum é **2026-12-04 — proporcionalidade r1**.
O destino Gemini permanece marcado pendente; não anuncie suporte validado.

No layout completo, a origem relativa à pasta da entrada Claude é
`../../../.agents/skills/planejamento-estruturado/SKILL.md`.
Confira que existe antes de usá-la. Uma instalação isolada só contém seu próprio
pacote: a ausência dessa origem não invalida os arquivos disponíveis, mas impede
presumir versão/sincronização. Identifique a distribuição e a revisão antes de
atualizar ou promover. Não procure automaticamente um caminho global pessoal.

## Conferir O Destino Pertinente

- Diferencie igualdade de conteúdo, resolução de caminhos e teste de uso nativo.
- Registre capacidades observadas e limitações, inclusive recurso indisponível.
- Adapte comandos somente a interfaces documentadas; não invente equivalências.
- Preserve autorizações válidas no seu alcance. Adaptação não autoriza instalação,
  execução ou promoção adicional; pedido que já as autorizou não exige repetição.

A política de espelhos e manutenção está em
`references/30_fluxos_essenciais_e_compatibilidade.md` quando esse for o trabalho.
