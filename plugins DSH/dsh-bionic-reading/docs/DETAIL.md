![Prévia dos modos de foco de leitura](preview.svg)

# Foco de leitura

O plugin destaca visualmente o começo de palavras longas para criar pontos de fixação. O texto original, o histórico da conversa e a mensagem enviada ao modelo não são alterados.

## Controle

O controle possui duas partes:

1. **Intensidade**: Desligado, Super suave, Suave, Médio ou Forte. O destaque começa sem contorno. O botão **Contorno** alterna apenas o contorno naquele navegador, sem mudar o negrito ou os trechos destacados.
2. **Raciocínio**: aplica o efeito também ao raciocínio concluído quando ele estiver aberto.

A intensidade é escolhida diretamente. Não é necessário passar pelos modos intermediários.

## Escopo padrão

- Respostas concluídas do agente: incluídas.
- Raciocínio concluído: opcional.
- Mensagens do usuário: excluídas.
- Texto ainda sendo gerado: excluído.
- Resposta interrompida sem marcador de conclusão: excluída.

## Conteúdo protegido

O plugin não altera:

- código e terminal;
- fórmulas;
- links;
- títulos;
- texto já enfatizado;
- campos editáveis;
- botões e outros controles;
- conteúdo oculto.

## Regras de palavras

Nesta candidata:

- palavras de uma ou duas letras ficam normais;
- siglas como `TDAH`, `DSH` e `API` ficam normais;
- arquivos, versões, caminhos, e-mails e identificadores técnicos ficam normais;
- somente palavras do alfabeto latino são transformadas.

## Segurança visual

O prefixo usa um `span` neutro, não `<strong>`. Assim, o efeito não declara importância semântica para leitores de tela e não cria milhares de negritos semânticos numa cópia rica.

Palavras longas continuam podendo quebrar de linha conforme as regras do DSH.

## Privacidade

Nenhuma chamada de rede é criada. O plugin não salva mensagens nem cópias de texto.

## Aviso

Resultados científicos sobre esse tipo de formatação são divergentes. Algumas pessoas podem considerar o formato confortável; outras podem preferir o texto normal. O recurso não é tratamento para TDAH ou dislexia.
