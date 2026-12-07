# 07 - Pre-Requisitos, Lacunas E Bloqueios

Objetivo: reconhecer condicoes necessarias e localizar o que impede cada acao.

## Conferencia Inicial

Antes de detalhar o plano, aproveitar o contexto para conferir:

- qual e o objetivo verificavel;
- qual e a fonte controladora;
- qual decisao Lucas ja aprovou;
- quais entradas ainda faltam;
- quais dependencias externas existem;
- quais riscos exigem controle ou decisao humana ainda ausente;
- se o plano continua valido sem plugin, AIOX, skill global ou subagente real.

Esses pontos orientam a leitura; nao sao perguntas obrigatorias. Perguntar apenas
o que falta e pode mudar a entrega. Autorizacao ja valida continua no seu alcance.
Conferir tambem dependencias futuras capazes de invalidar a primeira acao.

## Classificacao

| Tipo | Significado | Efeito |
|---|---|---|
| pre-requisito | condicao necessaria antes de uma etapa identificada | indicar quando deve ser satisfeita |
| lacuna | informacao necessaria ausente ou insuficiente | identificar impacto e como obter ou validar |
| bloqueio | condicao nao satisfeita que impede uma acao identificada | manter pendente somente a parte dependente |
| risco | possibilidade de efeito indesejado | definir controle, verificacao ou contencao pertinente |
| dependencia | relacao com entrada, decisao, entrega ou recurso necessario, interno ou externo | ligar item afetado e condicao de liberacao |

Uma lacuna pode causar bloqueio, mas os termos nao sao sinonimos. Ausencia de
recurso opcional nao bloqueia quando houver alternativa adequada. Se nao houver
alternativa para dependencia obrigatoria, explicitar a condicao nao atendida;
uma ressalva textual nao a satisfaz.

## Tratar E Encerrar

Nao preencher lacuna com invencao nem classificar informacao necessaria ausente
como "nao aplicavel". Se uma inferencia for util para explorar opcoes, marcar
como provisoria, dizer como validar e nao executar como se estivesse confirmada.

Resolver a duvida material por fonte ou pergunta especifica. Enquanto isso,
prosseguir nas partes independentes autorizadas. Se a incerteza puder invalidar
uma primeira acao, mantê-la pendente mesmo que a dependencia apareca mais tarde
na sequencia. Nao declarar o conjunto pronto quando restar requisito exigivel.

Registrar lacuna, item afetado, impacto e tratamento no artefato existente. Usar
registro separado apenas quando necessario para continuidade. Encerrar com
condicao resolvida, conclusao parcial ou bloqueio localizado e sua liberacao;
nao abrir pesquisa geral por rotina. Para suficiência de pesquisa, usar
`references/06_pesquisa_proporcional_e_fontes.md`.
