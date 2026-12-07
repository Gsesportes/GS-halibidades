# 30 — Fluxos Essenciais E Compatibilidade

Use esta política na manutenção da skill, sem carregá-la no planejamento diário.
Revisão documental: **2026-12-04 — proporcionalidade r1**. O catálogo V4 e seus
caminhos continuam reconhecíveis; idade do arquivo não determina sua validade.

## Autoridade E Papéis

`references/00_mapa_de_leitura.md` é a única autoridade das rotas completas.
`SKILL.md` mantém entrada, limites e encerramento, sem tabela concorrente.
WBS, RAID, plano vivo, perfis, preparação, qualidade, locais, modelos e
transferência continuam capacidades atuais. O mapa seleciona suas condições.

| Assunto | Autoridade atual | Apoio anterior preservado |
|---|---|---|
| Fronteiras e autorização | `references/01_fronteira_proposta_plano_task_execucao.md` | `references/23_fronteira_proposta_plano.md` |
| Pesquisa | `references/06_pesquisa_proporcional_e_fontes.md` | `references/18_pesquisa_preflight_autossuficiencia.md` |
| Lacunas | `references/07_pre_requisitos_lacunas_e_bloqueios.md` | `references/15_pre_requisitos_e_lacunas.md` |
| Rubrica formal | `references/10_rubrica_de_qualidade_e_forward_test.md` | Escalas antigas em `references/21_rubrica_qualidade_e_bloqueios.md` e `references/12_auditoria_de_plano.md` |
| Tipo e requisitos aplicáveis | `references/17_templates_de_planos.md` | Modelos especializados e contratos de cada tipo |
| Contrato técnico | `references/06_plano_tecnico_e_arquitetura.md` | Conteúdo útil técnico incorporado ao modelo principal |
| Decomposição e dependências | `references/19_wbs_raid_plano_vivo.md` | Famílias de método só quando úteis |
| Revisão, vigência e retomada | `references/05_estado_json_e_handoff.md` | Estados 1.0 continuam legíveis; extensão 1.1 opcional |
| Herança documental | `references/14_transferencia_contexto_entre_documentos.md` | `references/14_plano_como_contrato.md` |

Esta tabela relaciona autoridades e compatibilidade; as rotas por pedido ficam
somente no mapa. Use nomes completos relativos à raiz da skill. Não use número
curto como identidade nem confunda caminho da skill com documento real do projeto.

## Modelos E Escalas

`assets/templates/plano_detalhado.md` é o modelo principal do plano amplo.
Ele incorpora os conteúdos úteis de `assets/templates/plano_tecnico_completo.md`,
que permanece completo para escolha expressa e documentos anteriores. Não exija
os dois. Contratos técnicos e conteúdos condicionais continuam exigíveis quando
aplicáveis; representação equivalente é aceita.

Use apenas `assets/templates/rubrica_qualidade_v4.md` para a pontuação formal
vigente. As escalas anteriores explicam notas históricas; não some escalas, não
converta notas antigas automaticamente e não descarte conferências úteis por
retirar sua pontuação paralela. Mudança de representação não comprova qualidade.

## Manter Sem Transferir Custo Ao Uso Diário

Trabalhe em candidata isolada, compare com a revisão real de origem e relacione
arquivo, motivo, destino e verificação. Verifique contratos, caminhos e diferenças
relevantes; faça avaliação comportamental proporcional à mudança, sem resposta
esperada no contexto do executor. Preserve o que não precisa mudar.

Separe preservação funcional de eficiência: registre ganho observado, custo
semelhante, aumento por garantia demonstrável, regressão sem função ou resultado
inconclusivo. Corrija perda de requisito e custo sem função no percurso afetado.
Não repita ensaios automaticamente até obter vantagem. Menos texto não comprova
menor tempo nem melhor resultado em outro modelo.

Guarde cenários, critérios do avaliador e resultados fora das raízes instaladas,
em `skill/planejamento-estruturado/manutencao/validacao/` no repositório. Não crie
arquivo operacional novo para cada achado nem um motor de estados sem necessidade.
Não promova a outros destinos sem autorização correspondente já existente ou nova.

Consulte `references/27_fontes_oficiais_usadas.md` para autoridade metodológica,
`references/28_construcao_de_documentacao_e_templates.md` para origem de campos,
e `references/29_inventario_mudancas_skill_original.md` para história da migração.
São papéis distintos, não leituras obrigatórias de toda manutenção. O manifesto
histórico citado na migração não está neste pacote; um registro novo não prova
aquela migração. Preserve essa limitação sem bloquear correções independentes.

## Distribuição E Espelhos

No repositório, a fonte canônica é
`skill/planejamento-estruturado/.agents/skills/planejamento-estruturado/`.
O espelho completo é
`skill/planejamento-estruturado/.claude/skills/planejamento-estruturado/`.
Sincronize o conteúdo comum da mesma revisão; a diferença de entrada é o aviso
de espelho. `agents/openai.yaml` é apresentação, sem roteador próprio.

No layout completo, a entrada Claude encontra a origem por
`../../../.agents/skills/planejamento-estruturado/SKILL.md`, relativo à sua pasta.
Teste esse caminho no layout declarado. Em instalação isolada, a origem pode
não existir: use o pacote completo disponível e identifique origem/revisão antes
de atualizar. Não substitua por uma cópia presumida nem bloqueie o uso corrente
somente pela ausência do repositório. Não grave caminho fixo de computador.

`skill/planejamento-estruturado/.gemini/PENDENTE.md` continua pendente. Igualdade
de texto não demonstra funcionamento nativo em Claude, Codex ou Gemini; informe
o que foi de fato conferido no ambiente. Limpeza, renumeração ou remoção futura
exige pedido pertinente, inventário de destino e validação; não faça nesta revisão.
