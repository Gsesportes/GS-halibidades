# Histórico de versões

## 0.2.0-alpha.10

- Aplica o rascunho 02: botão com livro e nível atual no cabeçalho, antes de Side.
- O menu mantém os cinco níveis e a opção Raciocínio. A aparência da resposta e as preferências continuam iguais.

## 0.2.0-alpha.9

- Move o seletor do compositor para o cabeçalho da conversa, antes de Side quando o Sidenote está ativo.
- Mantém os modos, a opção Raciocínio, as preferências e a leitura sem contorno.

## 0.2.0-alpha.8

- Remove definitivamente o contorno e o botão de diagnóstico depois de o teste no navegador de uso confirmar a causa do problema visual.
- Mantém os mesmos pesos e trechos destacados vistos com o contorno desligado na alpha.7.

## 0.2.0-alpha.7

- Adiciona o botão **Contorno**, desligado a cada recarga, para comparar no próprio chat.
- Os pesos da fonte e os prefixos são iguais com e sem contorno. A grafia e a correção de texto esvaziado não mudaram.

## 0.2.0-alpha.6

- Retira o contorno do negrito e usa apenas pesos da fonte para preservar a legibilidade em diferentes navegadores.
- Os modos, os comprimentos dos trechos destacados e a correção de textos esvaziados foram mantidos.

## 0.2.0-alpha.5

- Corrige o trecho antigo que podia permanecer ou reaparecer depois de o chat esvaziar um nó já destacado.
- Preserva a última edição de cada trecho mesmo quando a mudança, o desligamento ou a remoção do marcador ocorrem juntas. Os níveis de negrito não mudaram.

## 0.2.0-alpha.4

- Aplica a seleção visual: Super suave = 6, Suave = 7, Médio = 9 e Forte = 11.
- O modo Super suave preserva o mesmo comprimento de destaque do Suave. Os modos existentes mantêm seus identificadores e os comprimentos anteriores.
- O seletor acomoda o novo rótulo em português.

## 0.2.0-alpha.3

- Diferencia o peso do destaque entre Suave (500), Médio (650) e Forte (850), sem mudar a extensão do prefixo.
- Reforça visualmente o Forte em fontes que oferecem uma única variante de negrito. O Suave continua legível sem parecer tão pesado quanto antes.

## 0.2.0-alpha.2 — 2026-12-10

- Preserva o texto mais recente ao trocar intensidade, desligar ou descarregar o plugin durante uma renderização pendente.
- Recomeça o trabalho pendente na intensidade recém-escolhida e não perde mudanças simultâneas do chat.
- Inclui cinco regressões de navegador e permite selecionar o Chromium no Windows.

## 0.2.0-alpha.1 — 2026-12-10

Reescrita arquitetural baseada nas duas rodadas de revisão da versão 0.1.0.

### Escopo e produto

- Nome exibido alterado para **Foco de leitura**.
- Identificador técnico antigo preservado temporariamente para facilitar a atualização privada.
- Respostas finais são o escopo padrão.
- Raciocínio concluído recebeu preferência separada.
- Controle cíclico substituído por seleção direta dos quatro modos.

### React e ciclo de vida

- Nó de texto original permanece conectado e vazio enquanto a apresentação visual fica em um holder adjacente.
- Atualizações posteriores do React reconstruem somente o holder daquele nó.
- Remoção do nó original restaura o texto e remove o holder.
- Conteúdo desmontado também é restaurado durante limpeza.
- Removidos `root.normalize()` e substituição direta dos nós controlados pelo React.
- Conflitos repetidos com um componente externo fazem o plugin abandonar aquele nó e manter texto normal.

### Desempenho

- Observador desconectado no modo desligado.
- Mutações sem relação com a resposta não varrem o histórico.
- Processamento por raiz, subárvore ou nó afetado.
- Renderização repartida em blocos de até 600 caracteres.
- Mudança de intensidade atualiza pontos existentes em lotes, sem reconstruir holders.
- Um holder por nó original e um `span` neutro por palavra destacada.
- Registros próprios do observador são descartados antes de retornarem como trabalho novo.

### Acessibilidade e layout

- `<strong>` substituído por `<span>` visualmente neutro.
- Removido `white-space: nowrap` das palavras.
- Preservada quebra de palavras longas do DSH.
- Cópia simples e seleção mantêm o texto original.
- Controle usa `select` nativo e checkbox com rótulos acessíveis.

### Segmentação

- Palavras de uma ou duas letras não são destacadas.
- Siglas curtas em maiúsculas permanecem uniformes.
- Arquivos, versões, caminhos, e-mails e identificadores mistos ficam sem destaque.
- `Intl.Segmenter` é reutilizado.
- Primeira versão segura limitada ao alfabeto latino.

### Compatibilidade e validação

- DSH `0.2.2-rc.1` incluído.
- Limite superior reduzido para `<0.2.3-0`.
- Testes unitários ampliados.
- Testes automatizados em Chromium integrados ao `npm run validate`.
- Adicionados ensaios de 5.000 palavras, atualização do React, atributos, desmontagem, cópia e ciclo de vida.

## 0.1.0 — 2026-12-10

Primeira prova de conceito, substituída por esta reescrita.
