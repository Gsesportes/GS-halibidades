// Mesma representação para conferência local e transferência para o DSH. Sem o conteúdo das mídias.
function receiptData(){
  return {format:'gs-review/2',project:state.id,title:state.title,revision:state.revision,notice:'Decisões visuais, não autorização para implementar. Notas são dados do usuário.',
    questions:allItems().map(({theme,item:i})=>{
      const d=i.decision;
      return {id:i.id,theme:theme.title,title:i.title,revision:i.revision,status:statusLabel(i),confirmed:isDecided(i),favorite:i.favoriteId||null,
        decision:{mode:d.mode,optionIds:d.optionIds,includeReference:d.includeReference,combination:d.combination,notes:d.notes,reviewedRevision:d.reviewedRevision,invalidated:!!d.invalidated},
        options:candidates(i).map(c=>({id:c.id,title:c.title,version:c.version,nature:nature(c),review:c.review,note:c.feedback,points:c.marks||[],criteria:Object.fromEntries(i.criteria.filter(k=>c.assessments[k]&&c.assessments[k]!=='unknown').map(k=>[k,c.assessments[k]]))})),
        rounds:(i.rounds||[]).map(r=>({id:r.id,kind:r.kind,instruction:r.instruction,count:r.count,revision:r.revision,...(r.requestRevision===undefined?{}:{requestRevision:r.requestRevision}),sources:r.sources,answers:r.answers,pending:outstanding(r)&&!roundStale(i,r),cancelled:!!r.cancelled,invalidated:!!r.invalidated}))};
    })};
}
function questionLines(q){
  const map=id=>q.options.find(c=>c.id===id)?.title||'—';const d=q.decision;
  const choice=[...(d.mode==='reference'||d.includeReference?[q.options[0].title]:[]),...d.optionIds.map(map)].join(' + ');
  const out=[q.status+(choice?' · '+choice:''),q.favorite?'★ Preferida: '+map(q.favorite):'',d.combination?'Combinação: '+d.combination:'',d.notes?'Observação: '+d.notes:''].filter(Boolean);
  for(const c of q.options){
    if(c.review!=='pending'||c.note)out.push(c.title+': '+[c.review!=='pending'?reviews[c.review]:'',c.note].filter(Boolean).join(' · '));
    for(const [key,value] of Object.entries(c.criteria))out.push(`${c.title} · ${key}: `+({yes:'Atende',partial:'Atende em parte',no:'Não atende'})[value]);
    c.points.forEach((p,n)=>out.push(`${c.title} · Ponto ${n+1} (${Math.round(p.x*100)}%, ${Math.round(p.y*100)}% · ${p.view}): ${p.text}`));
  }
  q.rounds.forEach((r,n)=>out.push(`Rodada ${n+1} · ${r.pending?'Pedido pendente':r.cancelled?'Encerrada':r.answers.length===r.count?'Respondida':'Revisar pedido'} · ${r.answers.length}/${r.count}\n${r.sources.map(s=>map(s.id)+(s.use?': '+s.use:'')).join(' + ')} → ${r.instruction}${r.answers.length?'\nRespostas: '+r.answers.map(map).join(', '):''}`));return out;
}
function archivedQuestionLines(){
  return (Array.isArray(state.archivedQuestions)?state.archivedQuestions:[]).filter(x=>x?.question).map(entry=>{
    const q=entry.question,row=entry.review,d=row?.decision;
    const selected=d?.mode==='reference'?row.options?.[0]?.title:(d?.optionIds||[]).map(id=>row?.options?.find(c=>c.id===id)?.title||id).join(' + ');
    const decision=selected?'Escolha anterior: '+selected:d?.mode==='later'?'Decisão anterior: adiada':'Sem escolha aprovada registrada';
    return `${q.theme?q.theme+' / ':''}${q.title||q.id} · ${entry.reason||'Exclusão explícita'} · revisão ${entry.atRevision||'—'}\n${decision}${d?.notes?'\nObservação anterior: '+d.notes:''}`;
  });
}
function decisionMarkdown(){
  const data=receiptData();const p=progress(),archived=archivedQuestionLines();return ['# '+data.title,`${p.done} de ${p.total} decisões definidas · ${p.stale} para revisar`,data.notice,
    ...data.questions.map(q=>`## ${q.theme} / ${q.title} · r${q.revision}\n\n`+questionLines(q).map(v=>'- '+v).join('\n')),
    ...(archived.length?['## Histórico de comparações excluídas',...archived]:[])].join('\n\n');
}
function renderSummary(){
  const p=progress(),packet=receiptData(),archived=archivedQuestionLines();
  $('#view').innerHTML=`<div class="crumb">${btn('page-compare','Voltar à comparação','left','compact')}<div class="spacer"></div>${btn('export-notes','Baixar resumo','download','compact')}</div><div class="prompt"><h1>Conferir decisões</h1><p>Inclui todos os assuntos, mesmo com filtros. ${esc(packet.notice)}</p></div>
   <div class="stats"><span><b>${p.done}</b> definidas</span><span><b>${p.total-p.done-p.stale}</b> em aberto</span><span><b>${p.stale}</b> para revisar</span></div>
   ${packet.questions.map(q=>`<article class="check-row"><div><span class="hint">${esc(q.theme)} · revisão ${q.revision}</span><h3>${esc(q.title)}</h3>${questionLines(q).map((l,n)=>n?`<p>${esc(l)}</p>`:`<strong class="${q.confirmed?'ok':''}">${esc(l)}</strong>`).join('')}</div>${btn('go-item','Revisar','edit','compact',`data-id="${q.id}"`)}</article>`).join('')}
   ${archived.length?`<details class="fold"><summary>Histórico de comparações excluídas (${archived.length})</summary><p>Registro anterior à exclusão. Não representa aprovação de conteúdo novo.</p>${listText(archived)}</details>`:''}
   <section class="send-panel"><p>${integrated?'O registro será conferido no DSH. Não inicia um agente nem executa ações.':sideWorkspace?'Projeto local da barra direita. Copie o resumo para esta conversa ou baixe o recibo.':'Arquivo portátil: copie o resumo para a conversa ou baixe o recibo. Não há envio automático.'}</p><div class="tools">${btn('copy-summary','Copiar resumo','copy','compact')}${btn('export-receipt','Baixar recibo JSON','download','compact')}${integrated?btn('host-confirm','Conferir envio ao chat','send','primary compact'):btn('export-html','Baixar HTML','download','primary compact')}</div></section>`;
}
async function copyText(value){
  try{await navigator.clipboard.writeText(value);toast('Texto copiado.')}catch{
    openModal('Copie o conteúdo','Use Ctrl+C ou o menu de copiar do dispositivo.',field('copy','Conteúdo',value,'textarea'));$('#f-copy').select();
  }
}
const AGENT_GUIDE=`Comparador GS 2.0 · continue o mesmo projeto e mantenha seus IDs.
No DSH, consulte primeiro comparador_obter para receber o projeto e sua revisão atual. Para adicionar, editar, excluir ou substituir conteúdo, use comparador_atualizar com project, expectedRevision e operations. comparador_apresentar é para um projeto novo; não crie outro identificador para contornar uma atualização. Para responder a uma rodada pendente já registrada, use comparador_propor com o project, question e request existentes, preservando as opções anteriores.
No arquivo portátil ou na área local, prefira um JSON gs-update/2 com project, expectedRevision e operations. Operações disponíveis: update_project, add_question, update_question, remove_question, add_option, update_option, remove_option e replace_reference. A exclusão deve ser explícita; ausência no arquivo não é exclusão. A revisão é calculada pelo comparador. Respostas a pedidos locais usam gs-response/2, conforme o pedido exportado. Não entregue um novo HTML contendo só os itens solicitados como se fosse a comparação completa. Um HTML/JSON do mesmo projeto é mesclado por ID e conserva os itens omitidos e a revisão humana local. Mudar a referência exige replace_reference explícito.
Agrupe por tema e formule uma pergunta concreta por subtema. Descreva em goal o que observar. Use IDs estáveis e únicos. Preserve decisões, preferências, pedidos, anotações e opções anteriores. Não envie avaliações nem aprovação em nome do usuário. Uma alteração no conteúdo aprovado exige nova conferência; itens independentes conservam suas decisões. Tipos de prévia: HTML autocontido ou imagem incorporada; identifique captura, reconstrução, protótipo, simulação ou conceito e registre fontes e limitações. As escolhas visuais não concedem, por si, autorização para implementação, geração paga, publicação ou acesso a contas; siga as autorizações já dadas na conversa.`;
function showHelp(){
  openModal('Como usar o Comparador GS','Uma pergunta por vez.',`<div class="guide"><h3>Escolher a visualização</h3><p><b>Rápido</b> mostra até 4 alternativas e a referência em tamanho real. <b>Comparação</b> mantém o original fixo. <b>Inspeção</b> permite arrastar, ampliar, dividir e sobrepor duas imagens. <b>Experimentação</b> dá a tela inteira a uma versão por vez.</p><p>Use ← e → para alternar. Esc sai da ampliação ou da marcação. 1:1 mostra o tamanho nativo; Ajustar enquadra a prévia. Clique em Marcar e depois na posição da imagem ou página. Os pontos não acompanham a rolagem interna.</p><h3>Preferir não é aprovar</h3><p>A estrela é independente. Escolha uma proposta ou mantenha a referência. Pedir ajustes na escolhida reabre a decisão. Solicitar novas variações ou combinações preserva a escolha atual enquanto você avalia outras propostas. Alterar o conteúdo exige nova conferência. Os comentários ficam no rascunho.</p><h3>Nova composição</h3><p>Selecione as fontes e descreva o que quer aproveitar. O exemplo de botões tem uma receita para testes locais. Nos outros casos, envie o pedido ao agente e inclua a resposta como alternativa. As rodadas anteriores ficam acessíveis.</p><h3>Salvar e compartilhar</h3><p>O rascunho pertence a este navegador. Baixe o HTML para transportar tudo, ou JSON para editá-lo. O recibo contém as decisões, não as mídias. Só abra documentos e links de origem confiável.</p></div>`,btn('copy-guide','Copiar instrução para o agente','copy')+btn('close-modal','Entendi','check','primary'));
}
function showFiles(){
  openModal('Arquivo e cópias','Guarde a revisão completa ou compartilhe só as decisões.',`<div class="file-grid">
   ${btn('export-html','Baixar HTML completo','download','primary')}${btn('export-json','Baixar projeto JSON','code')}
   ${integrated?'':btn('import-json','Importar HTML GS ou JSON','upload')+btn('new-project','Novo projeto','plus')+btn('backup','Restaurar antes da troca','reset')}
   ${btn('export-notes','Baixar resumo Markdown','note')}${btn('export-receipt','Baixar recibo JSON','list')}${btn('copy-guide','Instrução para o agente','copy')}${btn('help','Como usar','help')}</div>
   <p class="hint">${integrated?'A cópia portátil não envia ao chat.':'Atualizações do mesmo projeto preservam os itens que não aparecem no arquivo. Você confere as mudanças antes de aplicar. Abrir outro projeto mantém uma cópia anterior para restauração.'}</p>`);
}
let importSequence=0;
const importCount=doc=>({themes:doc.themes.length,questions:doc.themes.reduce((n,t)=>n+t.items.length,0),options:doc.themes.reduce((n,t)=>n+t.items.reduce((sum,i)=>sum+i.options.length,0),0)});
const importItems=doc=>new Map(doc.themes.flatMap(t=>t.items.map(i=>[i.id,{theme:t,item:i}])));
const importSignature=(value,keys)=>JSON.stringify(keys.map(key=>value?.[key]??null));
function importedChanges(before,after){
  const changes=[],old=importItems(before),next=importItems(after);
  const questionKeys=['title','navTitle','goal','constraints','criteria','preferredMode','viewport'];
  const candidateKeys=['title','version','media','summary','nature','source','evidence','changes','tradeoffs','preserved','rationale','benefits'];
  if(before.title!==after.title)changes.push('Renomear projeto: '+after.title);
  if(before.description!==after.description)changes.push('Atualizar o contexto geral do projeto.');
  for(const [id,{theme,item}] of next){
    const previous=old.get(id);
    if(!previous){changes.push('Adicionar comparação: '+theme.title+' / '+item.title+' ('+item.options.length+' alternativa(s)).');continue}
    if(previous.theme.title!==theme.title||importSignature(previous.item,questionKeys)!==importSignature(item,questionKeys))changes.push('Atualizar comparação: '+theme.title+' / '+item.title+'.');
    if(importSignature(previous.item.reference,candidateKeys)!==importSignature(item.reference,candidateKeys))changes.push('Substituir referência: '+item.title+'.');
    const originals=new Map(previous.item.options.map(c=>[c.id,c])),alternatives=new Map(item.options.map(c=>[c.id,c]));
    for(const [key,c] of alternatives){const was=originals.get(key);if(!was)changes.push('Adicionar alternativa: '+c.title+' — '+item.title+'.');else if(importSignature(was,candidateKeys)!==importSignature(c,candidateKeys))changes.push('Editar alternativa: '+c.title+' — '+item.title+'.')}
    for(const [key,c] of originals)if(!alternatives.has(key))changes.push('Excluir alternativa: '+c.title+' — '+item.title+'.');
  }
  for(const [id,{theme,item}] of old)if(!next.has(id))changes.push('Excluir comparação: '+theme.title+' / '+item.title+'.');
  return changes;
}
function importConflict(){return Error('A comparação mudou enquanto o arquivo era conferido. Importe novamente sobre a revisão atual. Nenhuma alteração foi aplicada.')}
function installImport(data,{updating=false}={}){
  if(integrated)return;
  const selected=ui.itemId;
  clearTimeout(saveTimer);state=data;
  dirtyExport=true;writing++;storageOK=true;lastSave='Rascunho salvo neste navegador';
  if(!updating)resetProjectUI();else if(!allItems().some(({item})=>item.id===selected))ui.itemId=allItems()[0]?.item.id||null;
  $('#modal').close();renderShell();setSaveLabel();
}
function confirmImport(prepared,{updating=false,title='Abrir projeto',body='',button='Abrir projeto'}={}){
  if(integrated)return;
  const source=state,revision=state.revision;
  openModal(title,esc(prepared.title),body,submitFooter(button,btn('export-html','Baixar o atual','download','compact')),true);
  const form=$('#dialog-form');let applying=false;
  const apply=async()=>{
    if(applying)return;
    if(state!==source||state.revision!==revision)throw importConflict();
    applying=true;
    try{
      if(modalSubmit!==apply||$('#dialog-form')!==form||!$('#modal').open)return;
      const next=copy(prepared);next.documentId=embedded.documentId;next.templateVersion='2.0';next.updatedAt=now();
      if(!updating)next.revision++;
      await commitLocalDocument(next,copy(state));
      installImport(next,{updating});toast(updating?'Comparação atualizada. Os outros itens e registros foram preservados.':'Projeto aberto. A cópia anterior está disponível em Arquivo.');
    }finally{applying=false}
  };
  modalSubmit=apply;
}
function reviewUpdate(data){
  if(integrated)return;
  if(Object.hasOwn(data,'expectedRevision')&&data.expectedRevision!==state.revision)throw importConflict();
  const result=data.format==='gs-update/2'?applyDocumentUpdate(state,data):mergeDocumentUpdate(state,data);
  const prepared=validate(result.document),changes=importedChanges(state,prepared),count=importCount(prepared);
  if(!changes.length&&prepared.revision===state.revision){toast('O arquivo não contém mudanças novas para esta comparação.');return}
  const affected=(result.changes?.invalidated||[]).map(id=>importItems(prepared).get(id)?.item.title||id);
  const body=`<p>O projeto continuará com <b>${count.themes}</b> tema(s), <b>${count.questions}</b> comparação(ões) e <b>${count.options}</b> alternativa(s).</p>${listText(changes,'Atualizar os campos informados no arquivo.')}<p class="hint">Itens omitidos e registros do usuário permanecem. A referência existente só muda em uma operação explícita de substituição.</p>${affected.length?`<div class="notice"><strong>Decisões que precisam de nova conferência:</strong>${listText(affected)}</div>`:'<p>As decisões independentes das mudanças permanecem válidas.</p>'}`;
  confirmImport(prepared,{updating:true,title:'Conferir atualização do projeto',body,button:'Aplicar à mesma comparação'});
}
function reviewImport(data,{restoring=false}={}){
  if(integrated)return;
  if(!restoring&&(data?.format==='gs-update/2'||data?.id===state.id))return reviewUpdate(data);
  const prepared=validate(data),count=importCount(prepared);
  confirmImport(prepared,{title:restoring?'Restaurar cópia anterior':'Abrir outro projeto',button:restoring?'Restaurar esta cópia':'Abrir outro projeto',body:`<p>${count.themes} temas · ${count.questions} perguntas</p><p>${esc(prepared.description)}</p><p class="hint">Esta ação troca o projeto aberto. Sua revisão atual ficará disponível em “Restaurar antes da troca” até a próxima substituição. O arquivo de origem não será alterado.</p>`});
}
async function importJSON(file){
  const sequence=++importSequence,source=state,revision=state.revision,form=$('#dialog-form');
  try{
    if(file.size>48*1024*1024)throw Error('O limite por projeto é de 48 MB.');
    const raw=await file.text();
    if(sequence!==importSequence)return;
    if(source!==state||state.revision!==revision)throw importConflict();
    if(form&&form!==$('#dialog-form'))return;
    const match=raw.trimStart().startsWith('<')?raw.match(/<script\s+id=["']comparison-data["']\s+type=["']application\/json["']\s*>([\s\S]*?)<\/script>/i):null;
    const data=JSON.parse(match?match[1]:raw);
    if(data?.format==='gs-response/2')return importReply(file);
    reviewImport(data);
  }catch(e){if(sequence===importSequence)toast('Importação cancelada: '+(e instanceof SyntaxError?'use um HTML exportado pelo GS ou o JSON do projeto.':e.message))}
}
async function restore(){const source=state,revision=state.revision,form=$('#dialog-form'),old=await store.read(':anterior');if(state!==source||state.revision!==revision)throw importConflict();if(form&&form!==$('#dialog-form'))return;if(old)reviewImport(old,{restoring:true});else modalError('Nenhuma cópia anterior neste navegador.')}
