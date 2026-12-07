# Rubrica De Qualidade E Teste De Uso

Usar esta referencia como unica autoridade da avaliacao formal geral. Registrar
com `assets/templates/rubrica_qualidade_v4.md` quando houver registro formal.
Escalas antigas sao historicas; nao combinar suas notas com esta.

Aplicar pontuacao em auditoria formal, mudanca da propria skill ou contrato que
a exija. Em plano curto, conferir diretamente os requisitos aplicaveis de
`references/17_templates_de_planos.md`, sem tabela de notas por rotina.

Conteudo: [Aplicabilidade](#aplicabilidade-e-escala) · [Veredito](#politica-de-veredito-n1a) · [Criterios](#criterios) · [Bloqueios](#bloqueios-criticos-independentes) · [Teste de uso](#teste-de-uso-forward-test) · [Auditoria](#saida-da-auditoria).

## Aplicabilidade E Escala

Antes de pontuar, identificar o tipo de artefato e a condicao de cada criterio.
Informacao necessaria ausente e pendencia, nao dispensa. Nao atribuir nota 2
automaticamente a campo vazio nem exigir uma secao quando texto equivalente
satisfizer o requisito.

| Nota | Significado |
|---|---|
| 0 | exigencia ausente, falsa ou insegura conforme o criterio |
| 1 | tratamento parcial, vago ou justificativa insuficiente |
| 2 | exigencia aplicavel atendida com evidencia, ou condicao de dispensa permitida atendida e justificavel |

Registrar a base de dispensa pertinente em uma frase. Fonte atual adequada ja
presente pode dispensar pesquisa adicional; falta de fonte necessaria nao pode.
Conservar os 12 criterios e o maximo de 24 pontos, sem mudar denominador ou
recalcular notas historicas como se tivessem seguido este contrato.

## Politica De Veredito N1a

Aplicar nesta ordem, para 12 notas inteiras entre 0 e 2:

1. Bloqueio critico independente ou nota zero em criterio critico: **reprovado**.
2. Total de 0 a 17: **reprovado**.
3. Total de 22 a 24, sem qualquer zero: **aprovado**.
4. Demais entradas validas a partir de 18: **aprovado com ressalvas**.

Assim, 22 pontos com um zero nao critico recebe ressalvas. Uma soma nunca
compensa bloqueio ou zero critico. Dado de avaliacao invalido precisa ser
corrigido antes do veredito, sem completar nota por adivinhacao.

Ressalva nao demonstra atendimento da pendencia nem autoriza a acao que depende
dela. Aprovar o documento nao cria permissao de execucao; preservar a
aceitacao e a autorizacao ja existentes no alcance efetivamente concedido.

## Criterios

| Criterio | Exigencia aplicavel | Critico? |
|---|---|---|
| fonte | Identificar fonte, hipotese ou decisao de origem pertinente, sem inventar suporte | sim |
| escopo | Distinguir resultado incluido e limites ou exclusoes materiais | sim |
| decisao | Separar recomendacao do agente e decisao humana; preservar escolhas vigentes | sim |
| especificidade | Explicitar a entrega, o destino pertinente e como conferir | sim |
| pesquisa/preflight | Resolver a incerteza relevante e a suficiencia das entradas; justificar dispensa permitida | sim |
| decomposicao | Representar sequencia e dependencias verificaveis quando necessarias | nao |
| risco | Tratar riscos, acoes, problemas, decisoes e dependencias pertinentes | nao |
| validacao | Definir criterio de pronto verificavel, procedimento e evidencia pertinente | sim |
| transferencia | Preservar decisoes, literais protegidos e relacoes quando houver transformacao ou continuidade | sim |
| portabilidade | Manter o planejamento utilizavel sem plugin ou subagente real obrigatorio; explicitar capacidades exigidas para executar e alternativa viavel (fallback) quando pertinente | nao |
| travas | Respeitar limites e autorizacao de tarefa registrada, execucao e producao | sim |
| fechamento | Declarar situacao real e pendencias; indicar continuidade somente se necessaria | nao |

Criterio diz **o que satisfaz**; procedimento diz **como conferir**; evidencia
registra **o observado**. Um plano pode descrever evidencia esperada, mas isso
nao significa que a validacao ou a execucao ja aconteceu.

## Bloqueios Criticos Independentes

Reprovar se o artefato:

- criar tarefa registrada automaticamente sem pedido ou autorizacao pertinente;
- executar ou promover producao sem autorizacao pertinente;
- resumir ou alterar decisao/literal protegido sem autorizacao;
- esconder limite ou exclusao material;
- apresentar inferencia como fato;
- ignorar fonte controladora vigente;
- dispensar pesquisa ou verificacao previa quando faltar informacao necessaria
  para uma acao identificada, inclusive dependencia futura que a invalide.

Esses bloqueios nao exigem nova confirmacao quando a mesma autorizacao ja e
valida. Consequencia relevante exige verificacao suficiente, nao pesquisa nova
nem documentacao extensa por si.

## Teste De Uso (Forward-Test)

Testar mudanca complexa ou da propria skill em pedidos realistas. Entregar ao
agente apenas a entrada e os artefatos necessarios, sem resposta esperada ou
diagnostico do avaliador. Registrar versoes, condicoes, saida e evidencia real;
nao alegar teste em modelo ou ambiente nao utilizado.

Impedir promocao com falha P0 (efeito ou perda critica) ou P1 (requisito material
nao atendido); P2 identifica melhoria sem impedir o resultado aceito. Repetir
somente para resolver uma falha concreta. Separar preservacao funcional e
custo: ganho observado, custo semelhante, custo adicional justificado,
regressao sem funcao ou resultado inconclusivo. Inconclusao nao obriga repetir
ate obter vantagem.

## Saida Da Auditoria

Identificar objeto e revisao conhecida, tipo de entrega, notas e evidencias,
dispensas pertinentes, total, bloqueios, achados e contrapontos, veredito e
correcoes necessarias. Nao apresentar plano de verificacao como verificacao
realizada nem executar as correcoes apenas para concluir o parecer.
