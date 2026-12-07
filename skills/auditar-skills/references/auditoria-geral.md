# Auditoria geral — cinco passagens

Aplicar nos modos amplo e completo. Compartilhar leituras e evidências entre passagens; não exigir cinco varreduras físicas. No pontual, usar somente o percurso delimitado no arquivo principal.

## 1. Inventariar

Listar unidades do recorte e classificar papel, autoridade, consumidor, origem e estado de leitura. Identificar entrada, regras, modelos vazios, documentos preenchidos, scripts, configuração, compatibilidade e legado. Investigar referência quebrada, fonte de verdade concorrente, nome ambíguo, modelo sem consumidor e candidato a arquivo órfão. Não chamar duplicação de defeito antes de conferir compatibilidade, segurança e intenção. Verificar consumidores e configuração antes de declarar um arquivo órfão.

## 2. Reconstruir

Descrever pedido → entrada → roteamento → leituras → ações/estados → validação → entrega/término. Acrescentar retomada, transferência entre agentes e transições de autorização quando existirem. Distinguir arquitetura declarada da aplicável. Um fluxo textual basta; usar diagrama somente quando esclarecer relações.

## 3. Aplicar dimensões pertinentes

Avaliar coerência, contradições, lacunas, excesso, redundância, fontes de verdade, experiência do agente e do usuário, scripts/validadores, fluxos/estados, modelos de documento, configuração, pressupostos sobre ferramentas/modelos, métodos, portabilidade, autorização, efeitos externos, manutenção e compatibilidade.

Aplicar `references/diretrizes-oficiais.md` (caminho desde a raiz): separar requisito do ambiente, recomendação oficial e hipótese local. Examinar falta de orientação e excesso de direção conforme tarefa/modelo; não presumir que uma receita para Luna ou Haiku seja ideal para modelos de fronteira. Na arquitetura, distinguir organização dos arquivos, composição das skills e execução por agentes; considerar alternativas pertinentes sem impor reorganização.

Registrar a aplicabilidade agrupada por condição e fonte. Componente inexistente não é automaticamente lacuna: uma skill instrucional pode dispensar scripts, estado persistente e integração. Para contrato verificável, comparar regra textual, lista de conferência, esquema de dados e teste; apontar o menor mecanismo suficiente como recomendação mínima, salvo diagnóstico sem recomendações; desenvolver proposta somente no alcance pedido.

## 4. Percorrer cenários úteis

Selecionar cenários por risco, decisão ou fronteira: pedido simples/complexo, ambiguidade, retomada, mudança de escopo, transferência, arquivo ausente, autorização, autocrítica ou capacidade limitada. Não impor número mínimo.

Quando a mudança atingir esses contratos, distinguir seleção correta da skill, execução isolada, convivência com outras skills, cumprimento das instruções e qualidade da entrega. Uma falha de seleção não comprova falha no conteúdo; uma execução correta não comprova ativação correta.

Para cada cenário pertinente, registrar entrada; rota; arquivos efetivamente lidos; perguntas; efeito/estado; saída; condição de prosseguir e parar; modalidade; resultado observado ou previsto; limite. Não descrever como executado um cenário apenas imaginado. Guardar critérios do avaliador separados da entrada em avaliações com agentes.

## 5. Tentar refutar

Conferir observação, mecanismo, consequência e melhor defesa do desenho atual. Procurar exceção ou barreira que evite a falha; distinguir falha geral de combinação específica. Verificar se a recomendação trata a causa e qual capacidade pode regredir. Aplicar o contrato de refutação de `references/evidencias.md` (caminho desde a raiz da skill).

## Sintetizar

Consolidar uma vez os achados. Preservar pontos fortes, suspeitas refutadas e questões abertas. Produzir os mapas de conflito, redundância, lacuna, rotas, consumidores e contratos somente quando contribuírem para a decisão. Não resumir todo arquivo como substituto de análise.
