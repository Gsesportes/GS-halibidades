# Comparador GS para DeepSeek Harness — correção dos achados R2

**Versão:** 2.0.0-alpha.8. **Data:** 18/12/2026.
**Destino:** continuação da proposta de integração nº 2, sem criar uma segunda proposta para a mesma revisão.
**Estado:** correções implementadas; 102 testes automatizados e sete baterias de navegador aprovados em bancada. A instalação real do DeepSeek Harness e o Firefox do usuário ainda não foram validados.

## Resultado

A mesma comparação pode continuar por operações explícitas de acréscimo, edição, substituição e exclusão. A revisão trata os contraexemplos encontrados na rodada R2: aprovação antiga recuperando validade, histórico desaparecendo entre cartões, perda no encerramento, sobrescrita entre janelas, importação antiga e prévias ocultas em execução.

As correções alinham as regras do editor manual, das ferramentas e da conciliação. Pedir novas opções conserva a escolha atual; conteúdo relevante modificado exige nova aprovação humana. A aprovação invalidada não volta a valer por coincidência no número da revisão. Itens omitidos de uma atualização continuam preservados.

O armazenamento agora tem uma autoridade única e confirma versão atual e cópia anterior juntas. O painel começa as leituras remota e local em paralelo e suspende as prévias executáveis da área manual oculta. Isso remove causas concretas de trabalho desnecessário; não representa uma medição do tempo total de abertura na instalação do usuário.

## Tratamento dos 16 achados

| Achado R2 | Correção implementada | Evidência principal |
| --- | --- | --- |
| A01 — aprovação indevida | Invalidação persistente; revisão aprovada anulada; registros legados explicitamente não confirmados respeitados; identificadores excluídos não são reutilizados em atualização nem em resposta de rodada. | `updates.test.mjs`, `updates-host.test.mjs`, `host.test.mjs`, `continuity.test.mjs`, `legacy-view.test.mjs` |
| A02 — tamanho padrão divergente | Motor e serviço compartilham 1280×800 para novas comparações. Documentos legados sem dimensões materializam seu antigo 960×600, conservando o enquadramento já visto. | `updates.test.mjs`, `legacy-view.test.mjs` |
| A03 — histórico local não cumulativo | Conciliação reúne os históricos locais e os recebidos, sem depender de o próximo cartão reenviar a nota arquivada. | Sequência de quatro cartões em `updates.test.mjs` |
| A04 — exclusões encadeadas | A pergunta excluída leva os históricos que já estavam arquivados dentro dela. | Exclusão de alternativa seguida de pergunta em `updates.test.mjs` |
| A05 — última escolha no encerramento | Envio imediato do estado; controlador espera a fila; reabertura aguarda esse encerramento. Falha ou falta de confirmação preserva uma recuperação visível para exportação. | `persistence-ui.test.mjs` |
| A06 — duas áreas manuais | Comparação transacional do estado lido cobre todos os modos. Uma janela antiga recebe conflito sem substituir a primeira gravação confirmada. | `drafts.test.mjs`, `storage-browser.test.mjs`, `persistence-ui.test.mjs` |
| A07 — troca incorreta de origem | IndexedDB, banco do navegador, torna-se a autoridade de novas gravações. Migração conserva o legado e não publica destino antes da confirmação. | Falha grande→pequena→grande e falha de migração em `storage-browser.test.mjs` |
| A08 — recuperação consumida | Avanço, comparação da versão atual e cópia anterior confirmam em uma única transação. Interface só troca o documento depois dessa confirmação. | `drafts.test.mjs`, `imports.test.mjs`, `storage-browser.test.mjs`, `continuity.test.mjs` |
| A09 — cópia rápida antiga | O armazenamento simples deixa de ser autoridade de leitura depois da migração. Valores atrasados nele não escondem o banco atual. | `storage-browser.test.mjs` |
| A10 — pedido apaga escolha | Criar rodada mantém a decisão; acrescentar respostas independentes conserva a escolha válida. | Pedido, resposta, outra pergunta e recarga em `continuity.test.mjs`; integração em `bridge.test.mjs` |
| A11 — avaliação consome margem da mídia | Cotas de conteúdo ativo, avaliação e histórico são separadas. Projeto grande pode receber avaliação e continuar sendo editado. | `updates-host.test.mjs` |
| A12 — histórico vazio/repetido e orientação | Avaliações vazias não são arquivadas; entradas equivalentes consolidam revisões de origem; teto artificial de 150 registros removido. A mensagem de capacidade não promete desbloqueio por exportação. | Seis lotes de 48 alterações vazias, 170 alterações com nota e recusa atômica na cota em `updates.test.mjs` |
| A13 — invalidação desnecessária | Editor usa a mesma conciliação. Salvar sem mudança não cria revisão; nova alternativa independente conserva a escolha. Alterar a escolhida continua invalidando. | `continuity.test.mjs` |
| A14 — cópia antiga | Revisão de origem divergente é recusada. Arquivo sem revisão só permite acréscimos independentes; editar existentes exige a base atual. | `updates.test.mjs`, `imports.test.mjs`, `continuity.test.mjs` |
| A15 — pedido bloqueado por organização | Pedidos acompanham mudanças que preservam fontes e contexto. Alteração relevante invalida explicitamente. A revisão original do pedido permanece para aceitar uma resposta portátil já preparada. | `updates-host.test.mjs`, `continuity.test.mjs` |
| A16 — prévias ocultas executando | Área manual mantém formulário e decisões; quadros de prévia são suspensos ao ocultar e remontados ao voltar. Renderizar enquanto oculto não reinicia scripts. | `visibility.test.mjs`, `performance.test.mjs` |

Os achados não eram todos perdas físicas nem todos regressões novas da alpha.7. A correção manteve essa distinção: versões no banco, histórico da conversa, rascunhos ainda locais e cópias anteriores têm responsabilidades diferentes.

## Aprovações, pedidos e identidade

`decision.invalidated` e `round.invalidated` são sinais explícitos de perda de validade. A igualdade dos números de revisão não remove esses sinais. A interface, o recibo e o serviço usam a mesma interpretação. A ação humana de escolher novamente pode restaurar a aprovação; a ferramenta do agente continua proibida de fornecer uma avaliação em nome do usuário.

Identificadores excluídos são mantidos em `retiredIds`. Para acrescentar um item realmente novo, use outro identificador. A alteração de um item existente continua usando seu identificador atual. A revisão aprovada não pode apontar para uma revisão futura.

Uma aprovação válida e um pedido pendente podem coexistir: a escolha atual continua sendo a base enquanto outras propostas são preparadas. `requestRevision` conserva a revisão original de um pedido portátil quando uma mudança independente exige ajustar sua revisão corrente. Uma alteração das fontes ou do contexto relevante continua recusando respostas ao pedido desatualizado.

## Gravação e migração

Todos os formatos usam IndexedDB. O envelope interno `gs-storage/2` contém um identificador de gravação para comparar a versão lida com a que existe no momento de salvar. O formato do projeto exportado permanece compatível.

`store.advance(next, previous)` confirma o próximo documento e a recuperação em uma transação. A cópia anterior pode incluir normalizações da migração ou a edição local preservada; a comparação com o identificador da cabeça impede uma janela antiga de substituir o banco. Falhar ao gravar qualquer uma das partes conserva o conjunto anterior.

O localStorage, armazenamento simples do navegador, é apenas uma fonte legada. Suas cópias não são apagadas durante a migração. Quando existem duas cópias divergentes sem ordem demonstrável, o produto informa a incerteza e impede sobrescrita silenciosa.

O envio da escolha ao controlador não espera mais 180 ms. No encerramento, a fila recebida continua até confirmação. Se a gravação falhar ou o quadro não confirmar o envio final, a edição fica disponível em uma recuperação visível. A movimentação que preserva o contexto do quadro é usada quando disponível; na alternativa de compatibilidade, a reconstrução usa o último estado recebido, nunca a base antiga. Esse caminho alternativo foi forçado e testado no Chromium; não equivale a testar outro navegador.

## Abertura e prévias

A estrutura de abertura aparece antes dos dados. A leitura remota e a leitura local estável começam em paralelo; a montagem aguarda ambas. Fechar durante essas leituras propaga cancelamento até o serviço e termina sem apresentar erro tardio de cancelamento. Gravações já iniciadas mantêm seu próprio ciclo de confirmação.

O reaproveitamento de provas de gravação da alpha.7 foi conservado. Ele continua dependendo da identidade do histórico e não garante ganho na primeira leitura. O serviço mantém o mesmo sinal nas consultas comuns para conservar o compartilhamento de verificações em andamento.

Ao ocultar a área manual, as prévias HTML/3D deixam de executar. O quadro externo, as escolhas e o formulário permanecem. Ao voltar, a interação interna da prévia reinicia; a interface avisa. Nos ensaios, duas prévias executáveis passaram a zero, o retorno conservou aprovação e campos ainda em edição, e uma renderização forçada enquanto oculto continuou sem executar prévias.

Cada cartão ainda carrega uma representação completa do projeto. Esta entrega não substitui o histórico de eventos por armazenamento de diferenças. O crescimento de conversas longas e a abertura completa precisam de medição na instalação real antes de outra mudança estrutural.

## Capacidade e limites explícitos

- Conteúdo ativo do cartão: **144 KiB**. Avaliação: **96 KiB**. Histórico arquivado: **2 MiB**. KiB equivale a 1.024 bytes; MiB, a 1.048.576 bytes.
- Histórico único continua limitado. Na capacidade máxima, a operação é recusada e a última versão permanece. Exportar conserva uma cópia, mas esta versão não oferece compactação de registros únicos nem uma arquitetura nova de arquivos históricos remotos.
- Armazenamento indisponível resulta em aviso e possibilidade de exportar a edição. Não existe uma gravação alternativa que retire silenciosamente a proteção entre janelas.
- Rascunhos ainda não registrados no chat continuam locais ao navegador. O agente consulta as decisões registradas; não há sincronização própria entre dispositivos.
- As cópias antigas continuam sendo dados históricos. A atualização não recupera automaticamente informação que já havia desaparecido de todas as cópias disponíveis, nem consegue inferir retroativamente a intenção de uma aprovação antiga ambígua.
- Não foi instalada esta candidata na sessão real do usuário nem medido o tempo total de abertura no equipamento dele. Firefox permanece sem validação nesta bancada.

## Validação final

Ambiente: Node.js 24.24.0, Chromium 158.0.8127.0, dependências de desenvolvimento já presentes. Dados fictícios e serviços de teste; sem conta DSH do usuário. Falhas de transação e falta de confirmação foram provocadas deliberadamente para cobrir os caminhos de recuperação.

| Verificação | Resultado |
| --- | --- |
| `npm test` | **102/102 aprovados**, nenhuma falha, nenhum teste ignorado |
| `npm run test:browser` | **Sete baterias concluídas**, nenhuma falha |
| Interface e navegação existentes | `ui.test.mjs` e `edges.test.mjs` aprovados |
| Registro humano, recibo, retentativa e segunda rodada | `bridge.test.mjs` aprovado |
| Continuidade, edição manual, arquivo antigo e restauração | `continuity.test.mjs` aprovado |
| Suspensão e retorno com formulário e decisão | `visibility.test.mjs` aprovado |
| Banco nativo, concorrência, migração e aborto | Cinco casos de `storage-browser.test.mjs` aprovados |
| Encerramento imediato, recuperação e duas áreas manuais | Seis casos de `persistence-ui.test.mjs` aprovados |
| Correspondência entre fontes e cliente gerado | `node build.mjs --check` aprovado |
| Integridade textual das alterações | `git diff --check` aprovado |

Os quatro testes de migração visual em `legacy-view.test.mjs`, os testes de armazenamento e os testes de desempenho integram os 102; não devem ser contados novamente como se fossem verificações independentes adicionais.

Saídas detalhadas em `test-results/alpha8-unit.log`, `test-results/alpha8-browser.log` e nos resultados estruturados gerados pelas baterias. Esses arquivos de execução ficam fora do pacote de instalação. O manifesto registra os códigos de integridade das fontes, e o pacote distribuído deve ser conferido separadamente.

## Referências e continuidade

- [Proposta de integração nº 2](https://github.com/Gsesportes/GS-halibidades/pull/2).
- [Fonte da candidata alpha.7 examinada na R2](https://github.com/Gsesportes/GS-halibidades/tree/e089ee9b0de1d7a4bbc46204c4741c89a0bf98cb/plugins%20DSH/dsh-comparador-visual).
- `REVISAO-2.0.0-alpha.7.md`: registro histórico da primeira implementação, cuja conclusão geral foi revista na R2.
- Dossiê R2 salvo na Biblioteca: `Dossie-Comparador-DSH-Aprofundamento-R2.md`, com os 16 achados e seus contraexemplos.

A proposta continua em rascunho até a validação da integração real. As correções e seus testes estão disponíveis na mesma linha de revisão; esta entrega não integra automaticamente a versão principal nem instala o plugin.
