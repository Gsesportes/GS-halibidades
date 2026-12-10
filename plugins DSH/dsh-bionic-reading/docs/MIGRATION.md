# Migração da versão 0.1.0

## Antes de atualizar

1. Desative a versão `0.1.0`.
2. Reinicie o DSH para garantir que o descarregamento antigo tenha ocorrido.
3. Faça o teste inicialmente num perfil ou ambiente de teste.

Não mantenha as duas versões ativas ao mesmo tempo.

## Instalação

```text
file:C:\caminho\dsh-bionic-reading-0.2.0-alpha.1.tgz
```

O nome técnico do pacote foi mantido, portanto o gerenciador deve tratá-lo como nova versão do mesmo plugin.

## Preferências

A intensidade antiga é lida da chave:

```text
dsh.gs-bionic-reading.v1
```

E migrada para:

```text
dsh.gs-reading-focus.v2
```

A opção de raciocínio começa desligada.

## Mudanças visíveis

- O nome exibido passa a ser **Foco de leitura**.
- O botão cíclico passa a ser um seletor direto.
- Existe uma opção separada para raciocínio.
- Palavras curtas e tokens técnicos deixam de receber destaque.

## Retorno à versão anterior

1. Desative e remova a candidata.
2. Reinicie o DSH.
3. Instale novamente o pacote `0.1.0` somente se necessário.

A chave antiga não é apagada durante a migração, permitindo retorno. Porém, a versão 0.1.0 conserva os problemas registrados nas revisões e não é recomendada para uso principal.

## Possível renomeação futura

Para publicação pública, a recomendação continua sendo migrar o identificador para um nome genérico, por exemplo:

```text
@genesis/dsh-reading-focus
```

Essa mudança não foi aplicada nesta candidata para evitar quebrar o caminho de atualização privada antes do teste real.
