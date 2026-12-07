# Proposta Para Plano

## Regra Principal

Proposta nao e plano de execucao. Proposta e camada de decisao.

Use proposta quando ainda houver escolha material em aberto. Preserve este
arquivo como apoio de compatibilidade; a fronteira vigente está em
`references/01_fronteira_proposta_plano_task_execucao.md`. Não reinicie proposta
para trabalho definido ou apenas para reconhecer autorização já dada.

## Fluxo Possível, Não Sequência Obrigatória

```text
ideia
-> proposta estruturada
-> aprovacao de Lucas
-> plano tecnico ou plano de execucao
-> task, se Lucas pedir
-> execucao, se Lucas aprovar
```

## Fronteira

A proposta responde:

- o que esta sendo discutido;
- por que importa;
- quais caminhos existem;
- qual caminho e recomendado;
- quais decisoes Lucas precisa tomar.

A proposta nao deve responder em detalhe:

- como executar cada etapa;
- quais arquivos serao alterados em cada passo;
- qual sequencia operacional completa sera seguida;
- quais testes finais provam cada etapa;
- qual task executavel sera criada.

Esses itens pertencem ao plano depois da decisao.

## Conteúdo Da Proposta

Use os conteúdos aplicáveis ao pedido, pelo contrato em
`references/17_templates_de_planos.md`. Opções só quando houver escolha;
próximo artefato só se necessário. Uma sequência leve pode ajudar a escolha
sem exigir decomposição técnica nem autorizar execução.

- problema ou oportunidade;
- por que isso importa;
- objetivo;
- contexto e fonte;
- opcoes possiveis;
- recomendacao;
- escopo sugerido;
- fora de escopo;
- riscos e duvidas;
- impacto esperado;
- decisoes que Lucas precisa tomar;
- criterio para virar plano;
- proximo artefato recomendado.

## Criterio Para Virar Plano

A proposta so vira plano quando:

- Lucas aprovar o caminho;
- o escopo minimo estiver claro;
- houver fonte ou hipotese declarada;
- riscos principais estiverem registrados;
- a entrega solicitada estiver definida; não é necessário inventar outro artefato.

Ao virar plano, a proposta deve ser usada como fonte de decisao, nao como texto
para copiar. O plano deve herdar apenas decisoes, restricoes e detalhes tecnicos
que mudam a execução. Preserve também exemplos contratuais e texto protegido
literal, separados da interpretação, conforme
`references/14_transferencia_contexto_entre_documentos.md`.

## Travas

- Nao chamar proposta de plano aprovado.
- Nao criar task direto da proposta.
- Nao executar acao produtiva a partir da proposta.
- Nao incluir WBS detalhada como se a execucao ja estivesse aprovada.
- Nao transformar recomendacao em decisao sem aprovacao de Lucas.
