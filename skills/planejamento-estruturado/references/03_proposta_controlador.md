# 03 - Proposta-Controlador

Objetivo: manter uma fonte controladora para planejamentos grandes.

Use proposta-controlador quando houver conversa longa, varias decisoes, muitos
arquivos, risco de perda de contexto ou retorno entre etapas que justifique
fonte persistente. Execução futura ou tarefa possível, isoladamente, não exige
controlador; trabalho definido pode usar plano curto diretamente.

## Conteúdo Conforme O Pedido

Preserve os conteúdos aplicáveis abaixo, com representação suficiente. Não
crie opções, descartes, exemplos ou próximo artefato que não existam ou não
sejam necessários. O contrato por tipo está em `references/17_templates_de_planos.md`.

- objetivo atual;
- problema ou oportunidade;
- contexto e fonte;
- opcoes em discussao;
- recomendacao atual;
- decisoes aprovadas por Lucas;
- texto literal aprovado;
- descartes e motivo;
- requisitos obrigatorios;
- exemplos preservados;
- riscos e duvidas;
- fora de escopo;
- criterio para virar plano;
- proximo artefato recomendado.

## Regras

- A proposta-controlador nao e plano de execucao.
- Ao derivar plano, reconheça o pedido e as decisões já aprovadas no contexto;
  não solicite a mesma aprovação novamente. Nem todo plano precisa de controlador.
- Anexo nao substitui proposta-controlador.
- Se anexo contradiz o controlador, confira origem, revisão e decisão vigente
  pelo contrato `references/05_estado_json_e_handoff.md`; localize o conflito.
  Uma decisão atual não perde validade por ainda não constar num resumo antigo.
- Preserve literal e histórico; uma nova decisão autorizada substitui a anterior
  no alcance declarado, sem pedir nova confirmação do que já foi decidido.

## Criterio Para Virar Plano

A proposta pode virar plano quando:

- objetivo esta verificavel;
- escopo e fora de escopo estao claros;
- decisoes principais foram aprovadas;
- lacunas bloqueadoras foram marcadas;
- exemplos-contrato e texto literal foram preservados;
- Lucas pediu plano ou aprovou seguir para plano.
