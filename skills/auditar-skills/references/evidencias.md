# Evidência, cobertura e achados

## Fontes e cobertura

Fixar revisão, commit (revisão registrada), data ou hash (identificador do conteúdo) quando possível. Não transformar hash de uma cópia em prova de que ela é a instalação ativa. Registrar papel, autoridade, consumidor e referências dos arquivos no detalhe necessário ao recorte.

Distinguir obtenção de leitura: recuperado não significa lido. Classificar cada unidade descoberta em exatamente um estado: **lida integralmente, amostrada, inacessível, excluída com motivo ou pendente**. Informar a unidade usada, normalmente arquivo. Reconciliar:

`descobertas = integrais + amostradas + inacessíveis + excluídas + pendentes`

Adicionar novas referências ao inventário ou excluí-las com motivo. No pontual, reconciliar somente o percurso afetado; na ampla, o recorte; na completa, o pacote delimitado. Uma listagem ausente impede afirmar pacote completo. Pendências e amostras precisam aparecer no limite da conclusão; não renomear arquivo não lido como inacessível para encerrar.

Definir antes de amostrar o critério, as unidades e o limite de generalização. Arquivo ou rota não lida sustenta lacuna de cobertura ou hipótese, nunca defeito confirmado nem parecer limpo. Para afirmar ausência, demonstrar onde se procurou, capacidade de detecção e, em registros operacionais, janela e retenção.

Para fontes internas, citar caminho, revisão, seção, linha quando disponível e trecho curto realmente recuperado. Para P0/P1, manter referência ao registro de leitura e à substring relida. Se a fonte não puder ser conferida, rebaixar a afirmação. Para fontes externas, registrar organização/autor, título, data, endereço e acesso; preferir fonte primária. Buscar confirmação independente de afirmações críticas quando proporcional. Cópias da mesma origem constituem uma cadeia de evidência, não confirmações independentes.

## Tipos e estados

| Tipo | O que permite afirmar |
|---|---|
| Fato observado | Conteúdo presente em fonte ou resultado recuperado. Uma instrução escrita prova o texto, não seu cumprimento. |
| Inferência | Conclusão derivada de fatos identificados; explicitar a passagem e os limites. |
| Hipótese | Explicação ou previsão ainda sujeita a teste. |
| Questão aberta | Conclusão depende de informação ausente. |
| Proposta | Recomendação de mudança no alcance autorizado; não é decisão aprovada. |

Usar para alegações explicativas: **aberta, favorecida, enfraquecida, inconclusiva, refutada no escopo ou confirmada no escopo declarado**. Usar para observações: **observada, não observada com cobertura suficiente, contradita ou cobertura insuficiente**. Distinguir estado da alegação, situação da correção e estado da investigação.

Quando a causalidade importar, separar sintoma, ponto de detecção, mecanismo, causa proximal, condição contribuinte, condição sistêmica, barreira e consequência. Chamar de causa proximal a condição imediatamente ligada ao mecanismo; de contribuinte a que altera probabilidade/impacto local; de sistêmica a que persiste entre casos. Reservar “causa raiz no recorte” ao fator acionável cuja prevenção tenha sustentação para reduzir recorrência. Texto longo, duplicação e consequência não demonstram causa sozinhos.

## Ficha mínima do achado

Registrar título e ID; observação; fonte/revisão/evidência; consequência ou decisão afetada; estado e confiança; próximo passo ou condição de fechamento. Acrescentar mecanismo, prioridade, alternativa, refutação, tratamento, risco e validação somente quando ajudarem a decisão. Um parágrafo pode conter a ficha inteira.

Na análise isolada, a recomendação mínima pode integrar o achado, salvo diagnóstico explicitamente sem recomendações. Não apresentá-la como tratamento aprovado ou implementado. Descrever evidência adicional e decisão habilitada; formular uma verificação não autoriza executá-la. Diferenciar observação do problema, oportunidade e limitação.

Priorizar pelo impacto sustentado e pelas condições concretas:

- **P0 — crítica:** ruptura material de fronteira, autorização, identidade, segurança ou validade essencial, com consequência crítica sustentada; não atribuir só pelo tema.
- **P1 — alta:** falha material provável ou recorrente no recorte.
- **P2 — média:** problema de clareza, uso, manutenção ou eficiência com mecanismo identificado.
- **P3 — baixa:** melhoria localizada ou acabamento relevante ao pedido.

Não confundir prioridade com certeza. Atribuir confiança por achado ou afirmação delimitada, explicando fonte, contraprova, alcance e lacuna. Não atribuir uma porcentagem ao relatório ou parecer inteiro. Se usar porcentagem, tratá-la como estimativa de julgamento, não probabilidade estatisticamente calibrada.

## Refutação que informa uma decisão

Para cada suspeita material, buscar a defesa mais forte, barreira existente e explicação alternativa **da mesma observação e camada**. Registrar o resultado que faria retirar ou rebaixar o achado. Não inventar alternativa se uma triagem justificada não a encontrar. Uma defesa normativa ou um benefício do desenho não substitui hipótese causal alternativa.

Uma tentativa de refutação exige ação verificável distinta da argumentação inicial: releitura de regra específica, busca de exceção, contraexemplo, simulação discriminante ou teste. Registrar ação, modalidade/cobertura, previsões diferentes, resultado obtido e limite. Marcar como retrospectiva uma verificação cujo resultado já era conhecido. Sem ação, escrever “contraprova não testada”. Falhar em refutar não confirma a hipótese.

Preservar suspeitas refutadas e capacidades que a mudança deve manter. Relacionar achados sobrepostos; não somá-los como falhas independentes.

## Continuidade entre rodadas

Manter um único registro de achados, com identificadores estáveis e referência ao dossiê de origem. Uma nova ocorrência do mesmo mecanismo e tratamento amplia o achado existente; não conta como defeito independente. Criar outro identificador somente para uma afirmação materialmente distinta, com evidência e decisão ou tratamento próprios; registrar sua relação com o achado anterior. Ao combinar dossiês, conservar também a identidade de origem para evitar colisão entre identificadores iguais.

Registrar o que mudou na rodada: novo, ampliado, revisado, refutado ou fundido; agrupar os que permaneceram sem mudança. Esses rótulos descrevem a atualização do registro, não substituem os estados de alegação, observação, correção e investigação. Ao fundir, preservar os identificadores anteriores como referências ao canônico e a justificativa; não apagar o histórico nem reutilizar números. Relacionar apenas pares materiais por semelhança, recorrência, derivação, causa, consequência, propagação ou interação. A relação também exige fonte, modalidade, limite e contraprova pertinente.

Fixar a revisão de origem e a acessível na retomada. Revalidar a evidência afetada por mudança de conteúdo, dependência, ambiente ou autorização; não herdar confirmação nem encerramento automaticamente. Se não houver acesso à nova revisão, limitar a conclusão à revisão disponível. Fonte ausente gera limite de cobertura, não confirmação de defeito ou de correção.

## Modalidades e limites

| Modalidade | Evidência produzida | Limite principal |
|---|---|---|
| Análise documental | Regra, contradição ou relação entre artefatos | Não demonstra cumprimento por um modelo |
| Simulação | Percurso plausível ou contraexemplo construído | Não é comportamento observado |
| Programa executado | Saída reproduzível sob ambiente e entrada registrados | Só valida o que o programa mede |
| Agente executado | Comportamento observado naquela execução e configuração | Não generaliza para outros modelos ou tarefas |
| Operação real | Resultado observado no sistema autorizado | Exige alcance e efeitos autorizados; não é necessária para toda auditoria |

Escolher a menor modalidade capaz de mudar achado, decisão ou confiança, respeitando o alcance. Não escalar automaticamente. Registrar entrada, revisão, ambiente conhecido, ação, saída e limite dos testes. Não declarar sucesso por ausência de mensagem de erro: conferir o resultado pertinente.
