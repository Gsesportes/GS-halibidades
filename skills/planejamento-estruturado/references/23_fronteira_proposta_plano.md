# Fronteira Proposta Plano

## Regra Principal

Proposta é camada de decisão. Plano organiza a execução futura; não a realiza.
Este apoio preserva conteúdo anterior; a autoridade vigente é
`references/01_fronteira_proposta_plano_task_execucao.md`.

```text
proposta decide o que e por que fazer
plano define como, onde, em qual ordem, com quais limites e como validar
```

## O Que Fica Na Proposta

- problema ou oportunidade;
- contexto e fonte;
- opcoes possiveis;
- criterios de escolha;
- recomendacao;
- riscos e duvidas;
- impacto esperado;
- decisoes que Lucas precisa tomar;
- criterio para virar plano.

A proposta pode sugerir caminho e sequência leve para apoiar a escolha, sem
exigir WBS detalhada nem criar tarefa, retorno real ou execução autorizada.

## O Que Vai Para O Plano

O plano deve ser suficiente para executar sem reinterpretar a proposta.

Preserve os conteúdos abaixo quando aplicáveis ao tipo e ao trabalho, conforme
`references/17_templates_de_planos.md`. Conteúdo equivalente em texto é aceito;
não imponha seções vazias, RAID completo ou plano amplo a uma operação simples:


- proposta ou decisao aprovada de origem;
- resumo operacional curto da proposta aprovada;
- decisoes herdadas;
- fatos observados, inferencias e questoes abertas;
- blocos aprovados por Lucas;
- proposto pela IA separado de decisao aprovada;
- detalhes tecnicos da proposta que afetam execucao;
- escopo e fora de escopo ja fechados;
- ordem de trabalho;
- arquivos, pastas, sistemas ou documentos afetados;
- dependencias;
- riscos, acoes, problemas e decisoes;
- rollback ou plano de retorno;
- entregas esperadas;
- o que nao pode mudar sem aprovacao;
- criterios de pronto;
- validacao;
- gates humanos.

## Regra De Heranca

Nem tudo da proposta deve ser repetido no plano.

Levar para o plano apenas o que mudar:

- acao;
- ordem;
- arquivo ou pasta;
- dependencia;
- risco;
- criterio de pronto;
- validacao;
- gate humano;
- limite de escopo.
- limite de mudanca aprovado.

Comparativos, debates, alternativas rejeitadas e justificativas longas devem
ficar na proposta. No plano, use referência suficiente para impedir
reinterpretação; texto protegido e exemplos contratuais mantêm o literal.

## Quando Voltar Para Proposta

Resolva somente o recorte afetado, preservando decisões e autorizações válidas,
quando:


- surgir escolha material necessária fora do acordo; mera alternativa opcional
  não reabre trabalho já suficiente;
- a decisao aprovada ficar ambigua;
- aparecer risco que muda escopo;
- o plano precisar escolher algo que Lucas ainda nao aprovou;
- houver conflito entre proposta, fonte e execucao.

## Anti-Padroes

- proposta com WBS fingindo plano aprovado;
- plano que apenas resume proposta;
- plano que reabre comparacao ja decidida;
- plano que cria nova recomendacao sem pedir decisao;
- task criada direto da proposta;
- execucao iniciada porque o plano parece bom.
