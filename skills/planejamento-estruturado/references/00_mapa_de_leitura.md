# 00 — Mapa De Leitura

Use este mapa como autoridade única das rotas completas. Selecione pelo pedido,
combinando atividade, restrição, método e continuidade. Nenhuma rota exige abrir
todas as demais; reutilize instruções vigentes já lidas.

Todos os caminhos `references/` e `assets/` abaixo partem da raiz da skill.
Use nomes completos: prefixos numéricos são duplicados. `docs/planos/` é destino
do projeto, não pasta desta skill. Respeite destino explícito e “somente chat”.

**Papéis:** referência define **regra**; template é **modelo**; fonte dá **origem**;
exemplo ilustra; arquivo de **compatibilidade** interpreta registros anteriores.
**Documento real** é a instância preenchida do projeto. Uma citação de origem
não exige seguir recursivamente todos os seus links.

## Selecionar A Leitura E O Término

| Pedido | Regra ou documento principal | Complemento condicionado | Encerrar em |
|---|---|---|---|
| Resposta ou plano curto suficiente | `SKILL.md` | Modelo `assets/templates/plano_base.md` se útil; regra da dúvida concreta | Resposta ou plano completo no seu alcance |
| Ideia, proposta, oficina, descoberta ou brainstorm | `references/03_proposta_controlador.md`; conversa em `references/02_modos_de_conversa_e_oficina.md` | Modelo `assets/templates/proposta_estruturada.md` se salvo; `references/21_metodos_descoberta_e_perguntas.md` se método ajudar; comandos em `references/13_comandos_de_conversa_e_sugestoes_finais.md` se pedidos | Proposta, alternativas ou decisão pedida |
| Plano amplo, técnico ou transformação de proposta | `references/17_templates_de_planos.md`; modelo `assets/templates/plano_detalhado.md` | Técnico: `references/06_plano_tecnico_e_arquitetura.md`; demais contratos do tipo indicados na referência 17; herança conforme bloco abaixo | Plano conferido; execução em seu fluxo |
| WBS ou decomposição isolada | Bloco autossuficiente em `references/19_wbs_raid_plano_vivo.md` | Só seção de decomposição de `assets/templates/plano_detalhado.md` se útil | Entregas decompostas solicitadas |
| RAID, riscos, ações, problemas, decisões ou dependências | Bloco de registro em `references/19_wbs_raid_plano_vivo.md`; modelo `assets/templates/registro_raid.md` | `references/25_metodos_risco_critica_e_validacao.md` se método adicional ajudar | Registro pedido |
| Comparação ou priorização no planejamento | `references/23_metodos_decisao_priorizacao_e_escopo.md` se precisar de apoio | Skill especializada disponível quando pertinente; índice se escolher método | Comparação ou recomendação, sem inventar decisão humana |
| Método específico ou auditoria metodológica | `references/20_metodos_indice_e_classificacao.md` e só a família escolhida | Origem `references/27_fontes_oficiais_usadas.md` se auditar método ou resolver autoridade; construção de campo em `references/28_construcao_de_documentacao_e_templates.md` quando esse for o objeto | Saída útil do método ou parecer solicitado |
| Auditoria, refutação ou avaliação formal | `references/10_rubrica_de_qualidade_e_forward_test.md`; contrato do objeto em `references/17_templates_de_planos.md` | Modelo `assets/templates/rubrica_qualidade_v4.md` se registrar; evidências do objeto; método crítico somente se necessário | Parecer e correções pertinentes |
| Retomada, handoff ou transferência de contexto | Documentos reais: índice preenchido, controlador, decisões vigentes e descartes, estado e plano pertinentes; registros separados só se o controlador não bastar | Regra `references/05_estado_json_e_handoff.md`; herança conforme bloco abaixo; modelos só para criar ou reparar representação | Estado recuperado ou passagem pedida |
| Manutenção da própria skill | `references/30_fluxos_essenciais_e_compatibilidade.md` e regras afetadas | Avaliação formal em `references/10_rubrica_de_qualidade_e_forward_test.md`; origem de método em `references/27_fontes_oficiais_usadas.md`, campos em `references/28_construcao_de_documentacao_e_templates.md`, história em `references/29_inventario_mudancas_skill_original.md`, só conforme a questão | Mudança ou análise autorizada e conferida |
| Capacidade nesta skill, em outra ou numa nova | `references/12_fronteira_com_skills_novas_e_skills_existentes.md` | `references/01_fronteira_proposta_plano_task_execucao.md` se houver dúvida de alcance | Recomendação de encaixe |
| Local, nome ou modelo de arquivo | `references/16_locais_nomes_e_ordenacao.md`; `references/17_templates_de_planos.md` | Modelo do tipo; destino explícito prevalece | Identificação do artefato solicitado |
| Perfis internos ou perspectivas | `references/20_perfis_internos_e_handoff_portavel.md` | Rubrica vigente só na avaliação formal; passagem de contexto se necessária | Perspectivas, sem alegar independência do mesmo agente |
| Preparação, preflight, pré-requisito, lacuna ou bloqueio | `references/07_pre_requisitos_lacunas_e_bloqueios.md` | Pesquisa necessária em `references/06_pesquisa_proporcional_e_fontes.md`; modelo `assets/templates/registro_lacunas.md` se houver continuidade | Dúvida resolvida ou pendência localizada |
| Plano vivo, decisão, status, checkpoint ou mudança | `references/19_wbs_raid_plano_vivo.md`; decisão atual e derivados afetados | `references/05_estado_json_e_handoff.md` se persistir estado; `references/04_maquina_de_estado_e_ciclos.md` para transição/ciclo; modelo `assets/templates/registro_transicao_planejamento.md` se registrar | Atualização no alcance pedido |
| Portabilidade entre ambientes | `references/11_portabilidade_codex_claude_gemini.md` | Metadados e capacidades efetivamente observados no destino | Adaptação ou verificação do destino identificado |

## Aplicar Complementos Sem Abrir Outro Pacote

- **Preservar e transformar:** use `references/08_preservacao_de_decisoes_e_descartes.md`
  para decisões/descartes e `references/14_transferencia_contexto_entre_documentos.md`
  para herança entre documentos. Modelo `assets/templates/matriz_transferencia_contexto.md`
  só quando precisar representar relações; mantenha literal separado de interpretação.
- **Fronteira e pré-plano:** consulte `references/01_fronteira_proposta_plano_task_execucao.md`
  se precisar distinguir aprovação, tarefa e execução; recupere a proposta real.
  Não reinicie proposta para trabalho definido nem peça autorização idêntica novamente.
- **Qualidade:** `assets/templates/checklist_pronto.md` confere requisitos aplicáveis.
  Pronto não exige pontuação em toda interação; avaliação formal usa uma só rubrica.
- **Execução planejada:** detalhe primeira conferência, efeito incerto, repetição e
  reconciliação em `references/24_metodos_processos_execucao_e_melhoria.md` quando
  pertinentes; represente em `assets/templates/plano_execucao.md` ou
  `assets/templates/handoff_execucao.md` se esse for o artefato pedido.

O modelo principal incorpora os conteúdos úteis do técnico anterior.
`assets/templates/plano_tecnico_completo.md` continua disponível por escolha
expressa ou compatibilidade, sem segunda leitura obrigatória. O contrato técnico
continua vigente no arquivo nominal da rota de plano amplo. Não use risco,
implementação futura, refatoração, automação, migração, skill, agente ou squad
como motivo isolado para carregar dois modelos completos.

Declare modo e referências somente se isso esclarecer a entrega. Não transforme
o mapa em formulário de saída nem sugira arquivo ou comando adicional quando o
pedido já estiver atendido.
