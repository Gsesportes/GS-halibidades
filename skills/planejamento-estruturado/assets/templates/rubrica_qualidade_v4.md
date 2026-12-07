# Rubrica De Qualidade V4 - <artefato>

Autoridade: `references/10_rubrica_de_qualidade_e_forward_test.md`.
Usar somente quando houver avaliacao formal. Escalas antigas nao se somam a esta.

## Objeto E Alcance

<objeto, revisao conhecida, tipo de entrega, criterios aplicaveis e limites>

## Pontuacao

Pontuacao maxima: 24. Usar 12 notas inteiras entre 0 e 2.
0 = exigencia ausente, falsa ou insegura; 1 = parcial ou insuficiente;
2 = exigencia atendida com evidencia ou dispensa permitida e justificavel.
Ausencia de informacao necessaria nao e dispensa. Nao dar 2 a campo vazio.

| Criterio | Critico? | Nota 0-2 | Evidencia ou base de dispensa | Correcao se falhar |
|---|---|---|---|---|
| fonte | sim |  |  |  |
| escopo | sim |  |  |  |
| decisao | sim |  |  |  |
| especificidade | sim |  |  |  |
| pesquisa/preflight | sim |  |  |  |
| decomposicao | nao |  |  |  |
| risco | nao |  |  |  |
| validacao | sim |  |  |  |
| transferencia | sim |  |  |  |
| portabilidade | nao |  |  |  |
| travas | sim |  |  |  |
| fechamento | nao |  |  |  |

Total: <0 a 24>. Nao alterar denominador nem recalcular notas historicas.

## Politica De Veredito N1a

Aplicar nesta ordem, para 12 notas inteiras entre 0 e 2:

1. Bloqueio critico independente ou nota zero em criterio critico: **reprovado**.
2. Total de 0 a 17: **reprovado**.
3. Total de 22 a 24, sem qualquer zero: **aprovado**.
4. Demais entradas validas a partir de 18: **aprovado com ressalvas**.

22 pontos com um zero nao critico recebe ressalvas. Corrigir nota invalida
antes do veredito. Ressalva nao atende requisito pendente nem autoriza acao.

## Bloqueios Criticos Independentes

| Bloqueio | Presente? | Evidencia | Correcao |
|---|---|---|---|
| cria tarefa registrada automaticamente sem pedido ou autorizacao pertinente |  |  |  |
| executa ou promove producao sem autorizacao pertinente |  |  |  |
| resume ou altera decisao/literal protegido sem autorizacao |  |  |  |
| esconde limite ou exclusao material |  |  |  |
| apresenta inferencia como fato |  |  |  |
| ignora fonte controladora vigente |  |  |  |
| dispensa pesquisa/verificacao previa apesar de informacao necessaria ausente |  |  |  |

## Achados E Contrapontos

| Severidade | Achado | Fonte/evidencia | Contraponto ou limite | Correcao |
|---|---|---|---|---|
| P0/P1/P2 |  |  |  |  |  |

## Veredito E Conclusao

<aprovado / aprovado com ressalvas / reprovado; fundamento, pendencias e
correcoes necessarias. Distinguir evidencia observada de verificacao prevista;
nao alegar execucao nem criar autorizacao pelo parecer.>
