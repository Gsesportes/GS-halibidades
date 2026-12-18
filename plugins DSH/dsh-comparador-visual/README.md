# Comparador GS

**Plugin experimental para o DeepSeek Harness Web · 2.0.0-alpha.8 · português do Brasil**

Compare botões, imagens, páginas e protótipos HTML. Mantenha a referência à vista, marque detalhes, escolha uma proposta ou peça uma combinação. É possível trabalhar sozinho na barra direita ou responder a um cartão de comparação da conversa. O botão de registro não inicia o agente e não autoriza alterações.

## Revisão alpha.8 — continuidade, decisões e recuperação

- O agente pode **obter e atualizar o mesmo projeto**, usando operações explícitas por identificador. Adicionar uma alternativa conserva as outras perguntas, opções e escolhas independentes.
- Aprovação invalidada não volta a valer por coincidência de numeração. Identificadores de itens excluídos não são reutilizados. Uma nova escolha humana é necessária quando o conteúdo ou contexto aprovado muda.
- Pedir variações ou combinações conserva a escolha atual. Históricos locais acumulam entre cartões; excluir uma pergunta conserva o que já estava arquivado dentro dela.
- Editor manual e ferramentas usam a mesma conciliação. Salvar sem mudanças não cria nova revisão. Arquivo antigo não sobrescreve conteúdo atual; sem revisão de origem, a importação aceita somente acréscimos independentes.
- O banco do navegador é a autoridade de gravação em todos os modos. Duas janelas não sobrescrevem silenciosamente uma à outra; avanço e cópia anterior confirmam juntos. O envio da última escolha é imediato e o encerramento aguarda as gravações já recebidas.
- A estrutura aparece antes dos dados; leituras remota e local começam em paralelo. Ao ocultar a área manual, suas prévias executáveis são suspensas. Formulários, escolhas e notas do comparador permanecem; a interação interna de uma prévia HTML/3D reinicia na retomada.

Veja [a revisão técnica e os testes](REVISAO-2.0.0-alpha.8.md). Esta é uma candidata experimental validada em bancada. O tempo total de abertura e a integração ainda precisam ser conferidos na instalação DSH real do usuário.

## Requisitos

- **DSH Web 0.2.2-rc.5** e **Node.js 24.9.0 ou superior**. O cliente usa as abas e os cartões dessa versão do DSH. O recibo depende do mecanismo de persistência de conversas JSONL dessa versão. Não ignore um aviso de incompatibilidade.
- Navegador moderno. Prévia 3D opcional: navegador com WebGL. Para instalar, o gerenciador de plugins do DSH precisa ter acesso ao pnpm e às dependências compatíveis.
- O projeto manual não exige ferramentas do agente. Para os cartões é necessário um agente com as ferramentas do Comparador disponíveis. **Não é preciso instalar outro plugin de comparação.**

## Instalação a partir do repositório

1. Baixe ou clone a coleção. Abra um terminal **na pasta `plugins DSH/dsh-comparador-visual`**, não na raiz da coleção. Revise o código antes de instalar. Prefira um perfil de teste.
2. Gere e confira o cliente e empacote o plugin. Esses três comandos não exigem instalar as dependências de desenvolvimento:

   ```sh
   node build.mjs
   node build.mjs --check
   npm pack --offline --ignore-scripts
   ```

3. Guarde `genesis-dsh-comparador-visual-2.0.0-alpha.8.tgz` em uma pasta estável. No DSH Web, abra **Plugins → Adicionar plugin**. Informe `file:` seguido do caminho absoluto do arquivo `.tgz`. Exemplos de formato:

   ```text
   file:C:/plugins/genesis-dsh-comparador-visual-2.0.0-alpha.8.tgz
   file:/opt/plugins/genesis-dsh-comparador-visual-2.0.0-alpha.8.tgz
   ```

4. Ative **Comparador GS** e siga as orientações do DSH. Se a aba ainda exibir uma versão anterior, exporte seus rascunhos antes de recarregar. Não instale duas cópias do mesmo plugin. O endereço da coleção no GitHub não é um pacote de instalação. O modo offline dos comandos acima vale para gerar o arquivo. A primeira instalação no DSH pode precisar de internet para resolver dependências.

Para remover, exporte primeiro seus projetos, desative e remova `@genesis/dsh-comparador-visual` em **Plugins**. Para voltar à versão anterior, instale o pacote correspondente. Remover um plugin não apaga recibos já adicionados ao histórico nem é garantia de apagar os rascunhos locais.

## Experimente

- **Projeto local:** abra a barra direita de uma conversa, clique em **+ → Comparador GS**. Em **Componentes**, experimente o botão. Marque a estrela ou aprove uma alternativa. Em **Combinar**, escolha cores e formato de fontes diferentes. Use **Arquivo** para iniciar em branco ou importar um projeto do Comparador. O modo manual permite copiar ou baixar a revisão; ele não envia o resultado ao chat.
- **Cartão na conversa:** use **Abrir na lateral** ou **Abrir comparador**. Após avaliar, escolha **Conferir → Conferir envio ao chat → Registrar no chat**. A barra indica atividade, não porcentagem. Espere **Registro confirmado** e o identificador do recibo. Sem confirmação, confira o chat antes de **Tentar novamente**. Repetir o mesmo pedido sem editá-lo usa o mesmo identificador.
- **Visualização:** Rápido para componentes, Comparação para original e candidata, Inspeção para imagens com divisor ou sobreposição, Experimentação para uma versão por vez. Use **1:1** para tamanho real, **Ajustar** para enquadrar, ←/→ para trocar de alternativa e Esc para sair da ampliação. A estrela não aprova a alternativa. Os exemplos são fictícios.

## O que fica salvo

- O rascunho usa IndexedDB (banco interno do navegador), separado por conversa. Cópias antigas no localStorage (armazenamento simples do navegador) são migradas sem apagar o legado. Se a ordem entre duas cópias antigas não puder ser determinada, o sistema preserva ambas e pede recuperação, em vez de escolher silenciosamente. Não há sincronização própria entre dispositivos. Exporte uma cópia antes de trocar de navegador ou limpar dados.
- Na revisão vinculada ao chat, o rascunho usa uma identidade estável de conversa + projeto. Um novo cartão do mesmo projeto recebe o retorno local sem substituir seu novo conteúdo pelo conteúdo antigo. Se surgir uma confirmação humana mais recente, ela é a base; a cópia local anterior continua recuperável pelo cabeçalho. Cartões mais antigos não podem sobrescrever uma base mais recente.
- O **HTML completo** e o JSON do projeto levam as mídias, versões e notas. O **recibo** leva decisões, títulos, comentários, pontos e pedidos de rodada, sem os arquivos de mídia. Quando registrado, passa a fazer parte da conversa e pode ser consultado pelo agente. Confira o conteúdo antes de compartilhar.
- Use apenas arquivos e protótipos de origem confiável. O importador de projetos aceita o bloco `comparison-data` de um HTML do Comparador ou o JSON exportado. Para prévias de HTML livre, use o editor de referência ou alternativa. As prévias podem executar JavaScript em quadros restritos; isso não torna todo conteúdo seguro. Prefira recursos autocontidos. O painel não oferece carregamento de links externos como prévias. No portátil, abrir links externos pode contatar terceiros.
- O plugin não exige chave de API própria. Usar um agente para criar propostas pode consumir os recursos do provedor configurado. O plugin não aciona automaticamente uma nova rodada.

## Ferramentas do agente

`comparador_apresentar` cria um projeto novo e publica um cartão em um turno concluído. Para continuar uma comparação, mantenha o ID e use as ferramentas de leitura e atualização abaixo. Exemplo mínimo de criação:

```json
{
  "id": "botoes",
  "title": "Revisão da ação principal",
  "questions": [{
    "id": "acao", "theme": "Botões", "title": "Qual rótulo é mais claro?",
    "goal": "Compare a intenção da ação.", "preferredMode": "quick", "width": 280, "height": 220,
    "reference": {"id":"original","title":"Atual","media":{"type":"html","content":"<button>OK</button>"}},
    "options": [{"id":"alternativa","title":"Verbo específico","media":{"type":"html","content":"<button>Confirmar</button>"}}]
  }]
}
```

Use identificadores únicos, até 24 perguntas, 1–12 opções iniciais por pergunta e até 60 alternativas após atualizações. As cotas são separadas: conteúdo ativo de até 144 KiB; avaliação de até 96 KiB; histórico arquivado de até 2 MiB. KiB equivale a 1.024 bytes e MiB a 1.048.576 bytes. Cada mídia aceita até 98.000 caracteres, como HTML autocontido ou imagem PNG, JPEG, WebP, GIF ou AVIF incorporada em `data:` base64. O histórico evita entradas vazias e consolida repetições preservando as revisões de origem. Ao atingir a cota de histórico único, a operação é recusada sem substituir a versão atual. Exportar conserva uma cópia; esta versão não oferece compactação de registros históricos únicos.

`comparador_consultar` recebe `{"project":"botoes"}` e lê o último registro confirmado da conversa, não o rascunho. Quando o usuário pedir novas versões, `comparador_propor` recebe `project`, `question`, `request` e `options` para responder a uma rodada pendente. Use o último cartão e entregue todas as propostas da rodada juntas (1–4). O registro exige conferência explícita pelo proprietário na conversa de origem.

### Atualizar sem recriar

1. Chame `comparador_obter` com `{"project":"botoes"}`. O retorno contém os IDs, o conteúdo atual, a revisão e o retorno humano já registrado. Sem `project`, a ferramenta lista os projetos da conversa; `includeMedia:false` permite uma leitura menor.
2. Use `comparador_atualizar` com o **mesmo projeto** e a revisão retornada. Envie somente as operações necessárias.
3. Se a revisão mudou, leia novamente antes de preparar a atualização. Um lote inválido é recusado inteiro, sem aplicação parcial. Repetir uma adição com revisão antiga não duplica a alternativa.

```json
{
  "project": "botoes",
  "expectedRevision": 1,
  "operations": [
    {
      "op": "add_option",
      "question": "acao",
      "option": {
        "id": "combinacao_1",
        "title": "Texto claro com ícone",
        "media": {"type": "html", "content": "<button>✓ Confirmar</button>"},
        "summary": "Combina o texto da primeira opção com o ícone solicitado."
      }
    }
  ]
}
```

`expectedRevision` é a revisão que você leu, não um número fixo. As operações disponíveis são:

| Operação | Identificação e conteúdo |
| --- | --- |
| `add_question` | `question` com a nova pergunta completa, referência e opções. |
| `update_question` | `question` com o ID e `changes` com os campos alterados. |
| `remove_question` | `question` com o ID da pergunta explicitamente excluída. |
| `add_option` | `question` com o ID e `option` com a nova alternativa. |
| `update_option` | `question` e `option` com IDs existentes; `changes` altera somente os campos informados, inclusive a mídia. |
| `remove_option` | `question` e `option` com os IDs explicitamente excluídos. |
| `replace_reference` | `question` e `reference` completa, conservando o ID da referência. |
| `update_project` | `changes` com o novo título. |

Não envie aprovação, comentário, favorito ou avaliação em nome do usuário. As operações preservam esses dados a partir da revisão existente. Se a opção escolhida ou o contexto da decisão mudar, a aprovação anterior aparece como **Revisar alterações**. Adicionar uma alternativa independente não apaga a aprovação do conteúdo que permaneceu intacto.

Escolhas ainda não registradas no chat permanecem no rascunho do navegador e não são lidas pelo agente. Elas são reconciliadas ao abrir o cartão atualizado. Isso não equivale a criar um recibo confirmado nem inicia o agente automaticamente.

### Atualizar arquivo local ou HTML portátil

Use o mesmo objeto de operações com o campo adicional `"format":"gs-update/2"`. Importe em **Arquivo → Importar HTML GS ou JSON**. O comparador mostra o resumo antes de aplicar à mesma comparação. Para responder a uma rodada, continue usando `gs-response/2`.

Um HTML/JSON completo com o mesmo identificador segue a mescla aditiva e conserva os itens omitidos e o retorno local, desde que sua revisão de origem ainda seja a atual. Sem `revision` ou `expectedRevision`, somente acréscimos independentes são aceitos; editar itens existentes exige uma base atual. A referência só muda com `replace_reference`. Outro identificador abre outro projeto mediante a ação de abertura. **Restaurar antes da troca** continua sendo uma substituição explícita. A troca e sua cópia anterior são gravadas juntas antes de a interface apresentar o resultado.

Exclusões movem decisões, observações e rodadas relacionadas para o histórico arquivado. O histórico registra os IDs e títulos, sem manter outra cópia de todas as mídias removidas. Exporte o HTML completo antes de uma exclusão se precisar guardar também os arquivos de mídia anteriores.

## Desenvolvimento

- `node build.mjs` regenera `client.js` a partir dos fontes. Não edite o gerado diretamente. `node build.mjs --portable` cria `Comparador-GS-portatil.html` para uso independente, sem registro no chat.
- Para desenvolver, instale as dependências de teste com `npm install --ignore-scripts`. `npm test` verifica Host e SDK. Para os testes de interface, instale o Chromium do Playwright com `npx playwright install chromium` ou defina `CHROMIUM_EXECUTABLE_PATH` para uma instalação compatível e execute `npm run test:browser`. A suíte usa projetos sintéticos e um serviço de teste; não precisa de conta, de conversa real nem de modelo. Saídas locais em `test-results/`.
- `npm test` também verifica as operações incrementais, a reconciliação de rascunhos, as importações parciais e os caminhos de abertura. `node performance-benchmark.mjs` mede somente a prova de armazenamento; a opção `--baseline=/caminho/durability-anterior.mjs` compara com uma cópia da versão anterior.
- O pacote de instalação contém o cliente compilado com exemplos, o Host (serviço do plugin), metadados, o manual e a licença. Os arquivos de desenvolvimento ficam no repositório. Dependências do DSH não são incluídas no pacote.

## Licença

[MIT](LICENSE) · Copyright (c) 2026 Genesis Sports. Preserve o aviso de direitos autorais e o texto da licença ao redistribuir cópias ou partes substanciais do software. Bibliotecas externas mantêm suas próprias licenças.

O campo `private: true` evita publicar o pacote por engano no registro npm; não impede o uso do código público, o comando `npm pack` ou a instalação local.
