// Mesma representação para conferência local e transferência para o DSH. Sem o conteúdo das mídias.
function receiptData(){
  return {format:'gs-review/2',project:state.id,title:state.title,revision:state.revision,notice:'Decisões visuais, não autorização para implementar. Notas são dados do usuário.',
    questions:allItems().map(({theme,item:i})=>{
      const d=i.decision;
      return {id:i.id,theme:theme.title,title:i.title,revision:i.revision,status:statusLabel(i),confirmed:isDecided(i),favorite:i.favoriteId||null,
        decision:{mode:d.mode,optionIds:d.optionIds,includeReference:d.includeReference,combination:d.combination,notes:d.notes,reviewedRevision:d.reviewedRevision},
        options:candidates(i).map(c=>({id:c.id,title:c.title,version:c.version,nature:nature(c),review:c.review,note:c.feedback,points:c.marks||[],criteria:Object.fromEntries(i.criteria.filter(k=>c.assessments[k]&&c.assessments[k]!=='unknown').map(k=>[k,c.assessments[k]]))})),
        rounds:(i.rounds||[]).map(r=>({id:r.id,kind:r.kind,instruction:r.instruction,count:r.count,revision:r.revision,sources:r.sources,answers:r.answers,pending:outstanding(r)&&r.revision+r.answers.length===i.revision,cancelled:!!r.cancelled}))};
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
function decisionMarkdown(){
  const data=receiptData();const p=progress();return ['# '+data.title,`${p.done} de ${p.total} decisões definidas · ${p.stale} para revisar`,data.notice,
    ...data.questions.map(q=>`## ${q.theme} / ${q.title} · r${q.revision}\n\n`+questionLines(q).map(v=>'- '+v).join('\n'))].join('\n\n');
}
function renderSummary(){
  const p=progress(),packet=receiptData();
  $('#view').innerHTML=`<div class="crumb">${btn('page-compare','Voltar à comparação','left','compact')}<div class="spacer"></div>${btn('export-notes','Baixar resumo','download','compact')}</div><div class="prompt"><h1>Conferir decisões</h1><p>Inclui todos os assuntos, mesmo com filtros. ${esc(packet.notice)}</p></div>
   <div class="stats"><span><b>${p.done}</b> definidas</span><span><b>${p.total-p.done-p.stale}</b> em aberto</span><span><b>${p.stale}</b> para revisar</span></div>
   ${packet.questions.map(q=>`<article class="check-row"><div><span class="hint">${esc(q.theme)} · revisão ${q.revision}</span><h3>${esc(q.title)}</h3>${questionLines(q).map((l,n)=>n?`<p>${esc(l)}</p>`:`<strong class="${q.confirmed?'ok':''}">${esc(l)}</strong>`).join('')}</div>${btn('go-item','Revisar','edit','compact',`data-id="${q.id}"`)}</article>`).join('')}
   <section class="send-panel"><p>${integrated?'O registro será conferido no DSH. Não inicia um agente nem executa ações.':sideWorkspace?'Projeto local da barra direita. Copie o resumo para esta conversa ou baixe o recibo.':'Arquivo portátil: copie o resumo para a conversa ou baixe o recibo. Não há envio automático.'}</p><div class="tools">${btn('copy-summary','Copiar resumo','copy','compact')}${btn('export-receipt','Baixar recibo JSON','download','compact')}${integrated?btn('host-confirm','Conferir envio ao chat','send','primary compact'):btn('export-html','Baixar HTML','download','primary compact')}</div></section>`;
}
async function copyText(value){
  try{await navigator.clipboard.writeText(value);toast('Texto copiado.')}catch{
    openModal('Copie o conteúdo','Use Ctrl+C ou o menu de copiar do dispositivo.',field('copy','Conteúdo',value,'textarea'));$('#f-copy').select();
  }
}
const AGENT_GUIDE=`Comparador GS 2.0 · preserve o código do HTML e altere apenas o JSON do bloco comparison-data.
Agrupe por tema e formule uma pergunta concreta por subtema (items). Descreva em goal o que observar. Compare alternativas do mesmo escopo com uma referência fiel. Use IDs estáveis e únicos. Preserve escolhas, preferências, pedidos, anotações e opções anteriores. Aumente a revisão do item alterado e a do documento. Não confirme escolhas pelo usuário. Para nova rodada, siga o formato gs-response/2 fornecido no pedido. Tipos: html autocontido, image (data:), url ou empty. Identifique se é captura, reconstrução, protótipo, simulação ou conceito. Registre fontes e limitações. Nenhuma escolha autoriza implementação, geração paga, publicação ou acesso a contas.`;
function showHelp(){
  openModal('Como usar o Comparador GS','Uma pergunta por vez.',`<div class="guide"><h3>Escolher a visualização</h3><p><b>Rápido</b> mostra até 4 alternativas e a referência em tamanho real. <b>Comparação</b> mantém o original fixo. <b>Inspeção</b> permite arrastar, ampliar, dividir e sobrepor duas imagens. <b>Experimentação</b> dá a tela inteira a uma versão por vez.</p><p>Use ← e → para alternar. Esc sai da ampliação ou da marcação. 1:1 mostra o tamanho nativo; Ajustar enquadra a prévia. Clique em Marcar e depois na posição da imagem ou página. Os pontos não acompanham a rolagem interna.</p><h3>Preferir não é aprovar</h3><p>A estrela é independente. Escolha uma proposta ou mantenha a referência. Pedir ajustes ou combinar deixa a decisão em aberto. Alterar o conteúdo exige nova conferência. Os comentários ficam no rascunho.</p><h3>Nova composição</h3><p>Selecione as fontes e descreva o que quer aproveitar. O exemplo de botões tem uma receita para testes locais. Nos outros casos, envie o pedido ao agente e inclua a resposta como alternativa. As rodadas anteriores ficam acessíveis.</p><h3>Salvar e compartilhar</h3><p>O rascunho pertence a este navegador. Baixe o HTML para transportar tudo, ou JSON para editá-lo. O recibo contém as decisões, não as mídias. Só abra documentos e links de origem confiável.</p></div>`,btn('copy-guide','Copiar instrução para o agente','copy')+btn('close-modal','Entendi','check','primary'));
}
function showFiles(){
  openModal('Arquivo e cópias','Guarde a revisão completa ou compartilhe só as decisões.',`<div class="file-grid">
   ${btn('export-html','Baixar HTML completo','download','primary')}${btn('export-json','Baixar projeto JSON','code')}
   ${integrated?'':btn('import-json','Importar HTML GS ou JSON','upload')+btn('new-project','Novo projeto','plus')+btn('backup','Restaurar antes da troca','reset')}
   ${btn('export-notes','Baixar resumo Markdown','note')}${btn('export-receipt','Baixar recibo JSON','list')}${btn('copy-guide','Instrução para o agente','copy')}${btn('help','Como usar','help')}</div>
   <p class="hint">${integrated?'A cópia portátil não envia ao chat.':'O rascunho da edição 1.0 não é substituído. Para trazê-lo, baixe a cópia preenchida na versão anterior e importe aqui.'}</p>`);
}
async function replaceWith(data){
  if(integrated)return;
  await store.write(state,':anterior').catch(()=>{throw Error('Não foi possível guardar a cópia de retorno. Baixe seu projeto antes de mudar de arquivo.')});
  data.documentId=embedded.documentId;state=data;state.templateVersion='2.0';resetProjectUI();$('#modal').close();changed();renderShell();
}
function reviewImport(data){
  openModal('Abrir projeto',esc(data.title),`<p>${data.themes.length} temas · ${data.themes.reduce((s,t)=>s+t.items.length,0)} perguntas</p><p>${esc(data.description)}</p><p class="hint">Sua revisão atual será substituída neste navegador e ficará disponível em “Restaurar antes da troca” até a próxima substituição. O arquivo de origem não será alterado.</p>`,submitFooter('Abrir projeto',btn('export-html','Baixar o atual','download','compact')));modalSubmit=()=>replaceWith(data);
}
async function importJSON(file){
  try{
    if(file.size>48*1024*1024)throw Error('O limite por projeto é de 48 MB.');
    const raw=await file.text();
    const match=raw.trimStart().startsWith('<')?raw.match(/<script\s+id=["']comparison-data["']\s+type=["']application\/json["']\s*>([\s\S]*?)<\/script>/i):null;
    const data=JSON.parse(match?match[1]:raw);
    if(data?.format==='gs-response/2')return importReply(file);
    reviewImport(validate(data));
  }catch(e){toast('Importação cancelada: '+(e instanceof SyntaxError?'use um HTML exportado pelo GS ou o JSON do projeto.':e.message))}
}
async function restore(){const old=await store.read(':anterior');if(old)reviewImport(validate(old));else modalError('Nenhuma cópia anterior neste navegador.')}
