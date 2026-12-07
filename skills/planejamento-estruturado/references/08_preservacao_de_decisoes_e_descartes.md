# 08 - Preservacao De Decisoes E Descartes

Objetivo: impedir perda do que Lucas aprovou ou descartou.

## Itens Fortes

Preservar sem reescrever:

- decisao aprovada por Lucas;
- texto literal aprovado;
- nome aprovado;
- caminho de arquivo;
- regra de comportamento;
- bloco de codigo aprovado;
- criterio de pronto;
- restricao;
- fora de escopo;
- exemplo marcado como contrato.

## Separacao Obrigatoria

Todo documento importante deve diferenciar:

- fato observado;
- inferencia;
- questao aberta;
- decisao aprovada;
- proposta da IA;
- exemplo;
- descarte.

Manter a distincao no ponto em que ela importa, sem criar sete secoes vazias.
Interpretacao ou proposta do agente nao substitui texto literal aprovado.

## Vigencia, Origem E Substituicao

Ler cada identificador junto da origem: `D-004` em dois projetos nao identifica
a mesma decisao. Preservar ID, literal, origem, data conhecida e impacto. Quando
houver atualizacao, registrar situacao/vigencia, alcance e qual decisao ela
substitui em `assets/templates/registro_decisoes_lucas.md`, se esse registro
for necessario. A decisao anterior permanece como historico.

Usar a decisao explicita vigente no recorte, nao a data do resumo ou a versao
do formato como prova de autoridade. Confirmar a revisao da fonte quando uma
divergencia puder mudar a proxima acao. Nao inventar data, revisao, aprovacao ou
relacao de substituicao. Se a fonte ja resolve a divergencia, aplicar a decisao
sem pedir a mesma aprovacao novamente; se nao resolve, manter pendente somente
a parte dependente.

Quando houver escrita compartilhada, designar um consolidador do controlador,
ler a versao atual antes de integrar e sinalizar divergencias. Campos de revisao
documentam a origem, mas nao impedem tecnicamente gravacoes concorrentes.

## Descartes

Opcao descartada nao desaparece. Registrar:

- opcao;
- motivo do descarte;
- quem decidiu;
- data ou contexto;
- condicao para reabrir.

Sem isso, a IA tende a reintroduzir opcoes abandonadas em outro documento.
