# Comparador GS

**Plugin experimental para o DeepSeek Harness Web · 2.0.0-alpha.6 · português do Brasil**

Compare botões, imagens, páginas e protótipos HTML. Mantenha a referência à vista, marque detalhes, escolha uma proposta ou peça uma combinação. É possível trabalhar sozinho na barra direita ou responder a um cartão de comparação da conversa. O botão de registro não inicia o agente e não autoriza alterações.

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

3. Guarde `genesis-dsh-comparador-visual-2.0.0-alpha.6.tgz` em uma pasta estável. No DSH Web, abra **Plugins → Adicionar plugin**. Informe `file:` seguido do caminho absoluto do arquivo `.tgz`. Exemplos de formato:

   ```text
   file:C:/plugins/genesis-dsh-comparador-visual-2.0.0-alpha.6.tgz
   file:/opt/plugins/genesis-dsh-comparador-visual-2.0.0-alpha.6.tgz
   ```

4. Ative **Comparador GS** e siga as orientações do DSH. Se a aba ainda exibir uma versão anterior, exporte seus rascunhos antes de recarregar. Não instale duas cópias do mesmo plugin. O endereço da coleção no GitHub não é um pacote de instalação. O modo offline dos comandos acima vale para gerar o arquivo. A primeira instalação no DSH pode precisar de internet para resolver dependências.

Para remover, exporte primeiro seus projetos, desative e remova `@genesis/dsh-comparador-visual` em **Plugins**. Para voltar à versão anterior, instale o pacote correspondente. Remover um plugin não apaga recibos já adicionados ao histórico nem é garantia de apagar os rascunhos locais.

## Experimente

- **Projeto local:** abra a barra direita de uma conversa, clique em **+ → Comparador GS**. Em **Componentes**, experimente o botão. Marque a estrela ou aprove uma alternativa. Em **Combinar**, escolha cores e formato de fontes diferentes. Use **Arquivo** para iniciar em branco ou importar um projeto do Comparador. O modo manual permite copiar ou baixar a revisão; ele não envia o resultado ao chat.
- **Cartão na conversa:** use **Abrir na lateral** ou **Abrir comparador**. Após avaliar, escolha **Conferir → Conferir envio ao chat → Registrar no chat**. A barra indica atividade, não porcentagem. Espere **Registro confirmado** e o identificador do recibo. Sem confirmação, confira o chat antes de **Tentar novamente**. Repetir o mesmo pedido sem editá-lo usa o mesmo identificador.
- **Visualização:** Rápido para componentes, Comparação para original e candidata, Inspeção para imagens com divisor ou sobreposição, Experimentação para uma versão por vez. Use **1:1** para tamanho real, **Ajustar** para enquadrar, ←/→ para trocar de alternativa e Esc para sair da ampliação. A estrela não aprova a alternativa. Os exemplos são fictícios.

## O que fica salvo

- O rascunho usa o armazenamento do navegador, separado por conversa. Não há sincronização própria entre dispositivos. Exporte uma cópia antes de trocar de navegador, limpar dados ou substituir o projeto.
- O **HTML completo** e o JSON do projeto levam as mídias, versões e notas. O **recibo** leva decisões, títulos, comentários, pontos e pedidos de rodada, sem os arquivos de mídia. Quando registrado, passa a fazer parte da conversa e pode ser consultado pelo agente. Confira o conteúdo antes de compartilhar.
- Use apenas arquivos e protótipos de origem confiável. O importador de projetos aceita o bloco `comparison-data` de um HTML do Comparador ou o JSON exportado. Para prévias de HTML livre, use o editor de referência ou alternativa. As prévias podem executar JavaScript em quadros restritos; isso não torna todo conteúdo seguro. Prefira recursos autocontidos. O painel não oferece carregamento de links externos como prévias. No portátil, abrir links externos pode contatar terceiros.
- O plugin não exige chave de API própria. Usar um agente para criar propostas pode consumir os recursos do provedor configurado. O plugin não aciona automaticamente uma nova rodada.

## Ferramentas do agente

`comparador_apresentar` publica um cartão em um turno concluído. Exemplo mínimo de argumentos:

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

Use IDs únicos, até 24 perguntas, 1–12 opções iniciais por pergunta e até 144 KiB no projeto do cartão. Cada mídia aceita até 98.000 caracteres, como HTML autocontido ou imagem PNG, JPEG, WebP, GIF ou AVIF em URL `data:` base64. O recibo tem limite de 96 KiB. Para material grande, divida a revisão.

`comparador_consultar` recebe `{"project":"botoes"}` e lê o último registro confirmado da conversa, não o rascunho. Quando o usuário pedir novas versões, `comparador_propor` recebe `project`, `question`, `request` e `options` para responder a uma rodada pendente. Use o último cartão e entregue todas as propostas da rodada juntas (1–4). O registro exige conferência explícita pelo proprietário na conversa de origem.

## Desenvolvimento

- `node build.mjs` regenera `client.js` a partir dos fontes. Não edite o gerado diretamente. `node build.mjs --portable` cria `Comparador-GS-portatil.html` para uso independente, sem registro no chat.
- Para desenvolver, instale as dependências de teste com `npm install --ignore-scripts`. `npm test` verifica Host e SDK. Para os testes de interface, instale o Chromium do Playwright com `npx playwright install chromium` ou defina `CHROMIUM_EXECUTABLE_PATH` para uma instalação compatível e execute `npm run test:browser`. A suíte usa projetos sintéticos e um serviço de teste; não precisa de conta, de conversa real nem de modelo. Saídas locais em `test-results/`.
- O pacote de instalação contém o cliente compilado com exemplos, o Host, metadados, o manual e a licença. Os arquivos de desenvolvimento ficam no repositório. Dependências do DSH não são incluídas no pacote.

## Licença

[MIT](LICENSE) · Copyright (c) 2026 Genesis Sports. Preserve o aviso de direitos autorais e o texto da licença ao redistribuir cópias ou partes substanciais do software. Bibliotecas externas mantêm suas próprias licenças.

O campo `private: true` evita publicar o pacote por engano no registro npm; não impede o uso do código público, o comando `npm pack` ou a instalação local.
