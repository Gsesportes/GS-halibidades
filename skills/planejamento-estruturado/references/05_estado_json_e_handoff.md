# 05 - Estado JSON E Handoff

Objetivo: preservar continuidade sem transformar todo pedido em burocracia.
JSON (JavaScript Object Notation) e um formato de dados estruturados; handoff e
passagem de contexto e responsabilidade para continuidade.

## Retomar Pelas Fontes Reais

Recuperar o indice preenchido, se existir, e a fonte controladora do recorte.
Ler as decisoes vigentes e os descartes, o estado e o plano pertinentes. Usar
registros separados somente quando o controlador nao preservar esse conteudo
suficientemente. Um modelo vazio define forma; nao contem as decisoes do
projeto e nao prova que a informacao esteja ausente. Abrir modelos apenas para
criar ou corrigir a representacao.

Conferir revisao da fonte e vigencia das decisoes quando puderem mudar a
proxima acao. Preservar autorizacao ainda valida no seu alcance. Se houver
divergencia, resolver pela fonte vigente e interromper apenas a parte que
depende dela. Resumo antigo, data e versao do formato nao substituem essa
conferencia. Nao pedir novamente uma autorizacao apenas por trocar de sessao.

## Quando Usar Estado Persistente

Usar quando a continuidade precisar preservar informacao que se perderia entre
turnos, arquivos, decisoes ou agentes: retorno entre etapas, risco de
compactacao, passagem de contexto ou projeto amplo sao sinais a considerar.
Reutilizar controlador ou registro suficiente; nao criar JSON somente pelo
numero de turnos ou pelo nome do projeto. Pedido curto e autocontido pode
terminar no chat, sem pacote persistente.

## Formato Do Estado

Modelo completo: `assets/templates/estado_planejamento.json`. Preservar as
chaves atuais e seus tipos. A extensao candidata 1.1 acrescenta somente
`revisoes_referenciadas`, opcional:

```json
{
  "versao_schema": "1.1",
  "tema": "",
  "status": "em_planejamento",
  "modo_atual": "",
  "macroetapa_atual": "",
  "proposta_controlador": "",
  "decisoes_aprovadas": [],
  "descartes": [],
  "questoes_abertas": [],
  "arquivos_principais": [],
  "proximo_passo_seguro": "",
  "nao_incluir_task": true,
  "nao_incluir_execucao": true,
  "ultima_atualizacao": "",
  "revisoes_referenciadas": []
}
```

Preencher revisoes somente quando conhecidas, como objetos com `caminho` e
`revisao`, ambos textos. Exemplo ilustrativo: `{"caminho": "controlador.md",
"revisao": "r3"}`. Nao fabricar uma revisao para preencher o campo.
`versao_schema` identifica o formato, nao a revisao do plano nem a vigencia de
uma decisao. Registrar a relacao "substitui" no registro de decisoes quando
necessaria, sem duplica-la obrigatoriamente no JSON.

Manter registros 1.0 legiveis. Campo ausente ou lista vazia significa vinculo
revisional nao declarado nesse resumo: consultar a fonte se necessario, sem
revogar autorizacao, inventar revisao ou migrar todos os registros antigos.
Nenhum consumidor automatico desse estado foi identificado no repositorio
nesta revisao. Isso nao comprova compatibilidade com consumidores externos.
Antes de adotar 1.1 num destino com leitor automatico, conferir seu contrato;
se exigir 1.0, manter o formato aceito e registrar revisoes no controlador ou
handoff ate adaptar e verificar o leitor.

Qualificar `status` como situacao do planejamento; reconhecer nomes antigos
somente em `macroetapa_atual`, conforme
`references/04_maquina_de_estado_e_ciclos.md`. Os sinalizadores
`nao_incluir_task` e `nao_incluir_execucao` delimitam o artefato planejado;
nao concedem permissao. Reconciliar seu preenchimento com o pedido vigente,
sem inferir autorizacao por um valor `false` ou por uma mudanca de estado.

## Passar Contexto

Carregar objetivo e escopo, fonte controladora real, revisoes conhecidas,
decisoes vigentes e origem, fora de escopo, arquivos pertinentes, pendencias e
alcance autorizado. Indicar o proximo passo seguro ou "nenhuma acao adicional
necessaria". Nao reinterpretar decisoes, copiar todo o debate ou converter
recomendacao em aprovacao. Usar somente os campos necessarios do modelo
`assets/templates/handoff_estado_planejamento.md`.

Se um trecho for protegido, conservar o original e identificar separadamente
a interpretacao. Conferir os vinculos entre decisao, entrega, criterio e
evidencia pertinente em
`references/14_transferencia_contexto_entre_documentos.md`. Evidencia esperada
no plano nao significa verificacao ja realizada.

Quando varios agentes escreverem no controlador, designar um consolidador,
ler a revisao atual antes de integrar e sinalizar conflitos. A referencia de
revisao nao funciona como bloqueio tecnico de escrita concorrente.
