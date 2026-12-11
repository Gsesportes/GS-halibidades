# Foco de leitura para DeepSeek Harness

> Identificador técnico mantido nesta candidata: `dsh-bionic-reading`  
> Nome exibido na interface: **Foco de leitura**

Plugin experimental para adicionar **pontos visuais de fixação** ao texto concluído do agente no DeepSeek Harness (DSH).

A versão `0.2.0-alpha.10` preserva o texto mais recente ao mudar a intensidade, desligar ou descarregar o plugin enquanto um destaque ainda está sendo preparado. Se um trecho for esvaziado no chat, o destaque é removido sem trazer o texto antigo de volta. As quatro opções de destaque usam apenas o negrito da fonte, sem contorno. Em fontes com poucas variantes de negrito, duas opções vizinhas podem parecer semelhantes. O motor preserva os nós de texto controlados pelo React e divide trabalhos grandes entre vários quadros.

## O que mudou

- Não modifica mensagens do usuário.
- Aplica o efeito apenas às respostas concluídas do agente.
- O raciocínio concluído possui opção separada.
- Mantém o nó de texto original conectado para não romper o React.
- Não usa `<strong>`, `normalize()` ou `white-space: nowrap`.
- Não varre todo o histórico quando o compositor ou outro plugin muda.
- Desliga o observador quando o modo está desligado.
- Detecta quando uma resposta recebe ou perde o marcador de conclusão.
- Restaura conteúdo conectado e desmontado ao desligar ou descarregar.
- Ignora palavras de uma ou duas letras, siglas curtas e identificadores técnicos.
- Limita a primeira versão segura a palavras do alfabeto latino.
- Usa seleção direta de intensidade, sem passar por modos intermediários.

## Modos

O botão com ícone de **livro e nível atual** aparece no canto superior direito da conversa, imediatamente antes de **Side** quando o Sidenote está ativo (espaço oficial `conversation.session.header.utilities`). Clique nele para escolher o nível ou acessar a opção Raciocínio.

- **Desligado** — texto sem destaque.
- **Super suave** — nível 6, peso 500, aproximadamente 35% do início da palavra.
- **Suave** — nível 7, peso 525, aproximadamente 35% do início da palavra.
- **Médio** — nível 9, peso 575, aproximadamente 50%.
- **Forte** — nível 11, peso 625, aproximadamente 65%.

Super suave e Suave destacam a mesma extensão. Os pesos correspondem ao teste da versão anterior com **Contorno desligado**. O contorno e o botão de diagnóstico foram removidos.

A opção **Raciocínio** permite aplicar o mesmo efeito ao raciocínio concluído quando ele estiver visível.

## Código e empacotamento

O código completo desta candidata está nesta pasta do repositório. Os arquivos grandes gerados (`client.js` e `tests/browser_test.py`) são montados de partes verificadas pelo comando de build. Para gerar o pacote instalável localmente:

```bash
npm run build
npm run validate:core
npm pack
```

O comando cria `dsh-bionic-reading-0.2.0-alpha.10.tgz`.

## Instalação da candidata

### Pacote gerado com `npm pack`

1. Abra **Plugins → Adicionar plugin** no DSH.
2. Informe o caminho completo:

```text
file:C:\caminho\dsh-bionic-reading-0.2.0-alpha.10.tgz
```

3. Ative o plugin.
4. Reinicie o DSH quando solicitado.

### Pasta clonada para desenvolvimento

Monte primeiro o arquivo gerado:

```bash
npm run build
```

Depois use:

```text
link:C:\caminho\GS-halibidades\plugins DSH\dsh-bionic-reading
```

Não mantenha a versão `0.1.0` e esta candidata ativas ao mesmo tempo.

## Atualização da 0.1.0

O identificador do pacote foi preservado para facilitar a substituição. A preferência antiga de intensidade é migrada automaticamente do armazenamento `dsh.gs-bionic-reading.v1` para `dsh.gs-reading-focus.v2`.

Consulte [MIGRATION.md](docs/MIGRATION.md) para atualização e retorno à versão anterior.

## Compatibilidade declarada

- DSH: `>=0.2.2-rc.1 <0.2.3-0`
- Node.js para validação: `>=20`
- Superfície: Web
- Idiomas transformados nesta candidata: palavras do alfabeto latino

A faixa é deliberadamente estreita. Uma versão nova do DSH deve passar novamente pelos testes de contrato dos atributos utilizados.

## Validação

### Validação completa

```bash
npm run validate
```

Executa:

1. validação estrutural e de contrato;
2. testes unitários do algoritmo;
3. simulação de empacotamento;
4. testes reais em Chromium por meio do Playwright para Python.

Dependências do teste de navegador:

- Python 3;
- pacote Python `playwright`;
- Chromium do Playwright (`python -m playwright install chromium`) ou um executável local indicado em `DSH_TEST_CHROMIUM`.

O resultado de uma nova execução é gravado em `validation-output/browser-results.json`, sem sobrescrever a evidência histórica.

### Validação sem navegador

```bash
npm run validate:core
```

## Privacidade

O plugin:

- não faz chamadas de rede;
- não envia o conteúdo das mensagens;
- não guarda cópias da conversa;
- armazena somente intensidade e preferência de raciocínio no navegador.

## Aviso científico

Este é um recurso visual experimental. A literatura disponível apresenta resultados divergentes sobre velocidade, compreensão e conforto de leitura. O plugin não é tratamento para TDAH, dislexia ou qualquer condição de saúde. A utilidade deve ser avaliada individualmente.

## Estado desta candidata

A candidata passou em testes automatizados de navegador simulando os contratos relevantes do DSH, mas **ainda precisa ser instalada no ambiente real de teste** e validada com:

- Markdown Live;
- Sidenote;
- Whisper;
- temas claro e escuro;
- celular;
- conversas reais longas.

Não é uma versão estável nem uma recomendação de publicação pública.

## Documentação

- [Arquitetura](docs/ARCHITECTURE.md)
- [Detalhes de uso](docs/DETAIL.md)
- [Compatibilidade](docs/COMPATIBILITY.md)
- [Migração](docs/MIGRATION.md)
- [Validação](docs/VALIDATION.md)
- [Revisão consolidada R1 + R2](docs/revisoes/REVISAO-CONSOLIDADA-R1-R2.md)

## Licença

MIT.
