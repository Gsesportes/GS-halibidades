Object.assign(ICONS,{
  star:'M12 3l2.8 5.8 6.5.9-4.7 4.6 1.1 6.5-5.7-3-5.7 3 1.1-6.5-4.7-4.6 6.5-.9Z',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  screen:'M3 4h18v13H3zM12 17v3M8 20h8',minus:'M4 12h16',
  pin:'M12 22s7-7 7-13a7 7 0 1 0-14 0c0 6 7 13 7 13zM12 7a2 2 0 1 0 0 4 2 2 0 1 0 0-4',
  send:'m3 3 18 9-18 9 3-9-3-9ZM6 12h15', down:'m5 9 7 7 7-7', mix:'M3 6h4c5 0 5 12 10 12h4m-3-3 3 3-3 3M3 18h4c2 0 3-2 4-4m2-4c1-2 2-4 4-4h4m-3-3 3 3-3 3'
});
function renderShell(){
  disposeDeck();
  $('#app').innerHTML=`<a class="skip" href="#main-content">Ir para comparação</a><div class="shell">
  <aside class="sidebar" id="sidebar" aria-label="Assuntos e perguntas">
    <div class="brand"><div class="brand-mark"><i></i><i></i></div><div><div class="brand-name">Comparador <b>GS</b></div><small>${integrated?'Conversa · DSH':sideWorkspace?'Barra direita · DSH':'Edição portátil · 2.0'}</small></div>${iconBtn('close-menu','Fechar menu','close')}</div>
    <div class="find"><div class="search-box">${icon('search')}<input id="nav-search" type="search" aria-label="Buscar" placeholder="Buscar no projeto…"></div><select aria-label="Filtrar perguntas" id="nav-filter">${selectOptions(filters,ui.filter)}</select></div>
    <nav aria-label="Comparações"><div class="nav-head"><span class="eyebrow">Assuntos</span>${integrated?'':iconBtn('new-theme','Adicionar tema','plus')}</div><div id="nav-groups" class="nav-groups"></div></nav>
    <footer class="sidebar-footer" id="sidebar-footer"></footer>
  </aside><button id="menu-backdrop" class="menu-backdrop" aria-label="Fechar temas" data-action="close-menu"></button>
  <div class="workspace"><header class="topbar"><button class="btn ghost icon-btn mobile-menu" id="menu-toggle" aria-label="Abrir temas" aria-expanded="false" aria-controls="sidebar" data-action="menu">${icon('menu')}</button>
    <div class="project-block"><div class="project-title"><span id="project-title"></span>${integrated?'':iconBtn('project','Editar projeto','edit')}</div><div class="save-state" id="save-state" role="status"></div></div>
    <div class="top-actions">${iconBtn('help','Como usar','help')}${btn('files','Arquivo','folder','compact')}${btn('page-summary','Conferir','list','primary','id="summary-button"')}</div>
  </header><p class="notice global-warning" id="storage-warning" hidden>Rascunho não confirmado. Use Arquivo → Baixar HTML para guardar suas alterações.</p>
  <main class="main-content" id="main-content" tabindex="-1">${sideWorkspace?`<div class="gs-project-bar"><span>Projeto local</span>${btn('import-json','Importar','upload','compact')}${btn('new-project','Novo','plus','compact')}</div>`:''}<div id="view"></div></main></div></div>
  <dialog id="modal" aria-labelledby="modal-title"></dialog><div class="toast" id="toast" role="status" aria-live="polite" hidden></div>
  <input type="file" id="json-import" accept=".json,application/json,.html,.htm" hidden><input type="file" id="reply-import" accept=".json,application/json" hidden>`;
  $('#project-title').textContent=state.title;$('#nav-search').value=ui.search;setSaveLabel();
  $('#modal').addEventListener('close',()=>{if(!$('#modal').open){$('#modal').innerHTML='';modalSubmit=null;modalDraft=null}});
  $('#modal').addEventListener('cancel',e=>{if(locked)e.preventDefault()});
  $('#modal').addEventListener('submit',async e=>{e.preventDefault();if(locked)return;try{await modalSubmit?.(new FormData(e.target))}catch(err){if($('#modal')?.open)modalError(err.message);else toast(err.message)}});
  renderNav();renderView();
}
function renderNav(){
  const p=progress();const groups=$('#nav-groups');if(!groups)return;
  const scroll=groups.scrollTop;
  groups.innerHTML=state.themes.map(t=>{
    const found=t.items.filter(i=>match(t,i));if((ui.search||ui.filter!=='all')&&!found.length)return '';
    const folded=ui.folded.has(t.id)&&!ui.search&&ui.filter==='all';
    return `<div class="theme-group"><div class="theme-title"><button class="theme-name" data-action="fold" data-id="${t.id}" aria-expanded="${!folded}">${icon(folded?'chevron':'down')}<span>${esc(t.title)}</span><small>${found.length}</small></button>${integrated?'':iconBtn('edit-theme','Editar tema','edit',`data-id="${t.id}"`)}</div>
    <div class="theme-items" ${folded?'hidden':''}>${found.map(i=>`<button class="nav-item" data-action="go-item" data-id="${i.id}" ${ui.itemId===i.id&&ui.page==='compare'?'aria-current="page"':''} title="${esc(i.title+' · '+statusLabel(i))}"><span class="nav-state ${isStale(i)?'stale':isDecided(i)?'done':waiting(i)?'wait':''}"></span><span class="nav-text">${esc(i.navTitle||i.title)}</span>${i.favoriteId?'<span class="gold" aria-label="Com preferida">★</span>':''}<span class="sr-only">${esc(statusLabel(i))}</span></button>`).join('')}
    ${integrated||ui.search||ui.filter!=='all'?'':btn('new-item','Pergunta','plus','compact ghost muted',`data-theme="${t.id}"`)}</div></div>`;
  }).join('')||'<p class="hint">Nenhuma pergunta neste filtro.</p>';
  groups.scrollTop=scroll;
  $('#sidebar-footer').innerHTML=`<div class="status-line"><b>Decisões</b><span>${p.done} / ${p.total}</span></div><progress value="${p.done}" max="${p.total||1}" aria-label="Decisões confirmadas"></progress>${btn('next-pending','Próxima pendência','chevron','compact',p.done===p.total?'disabled':'')}`;
  $('#summary-button span').textContent=`Conferir (${p.done})`;
}
function renderView(){
  disposeDeck();if(ui.page==='summary')return renderSummary();
  const entry=current();if(!entry){$('#view').innerHTML=`<section class="empty-view"><h1>Comece pela referência</h1>${btn('new-theme','Criar tema','plus','primary')}</section>`;return}
  const {item:i,theme}=entry;const vp=ui.viewportByItem[i.id];
  $('#view').innerHTML=`<div class="crumb"><span>${esc(theme.title)}</span>${icon('chevron')}<span>Pergunta ${theme.items.indexOf(i)+1} de ${theme.items.length}</span><span class="chip" id="question-state"></span><div class="spacer"></div>${integrated||sideWorkspace?'':iconBtn('link','Copiar link desta pergunta','link')}${btn('focus',ui.focus?'Mostrar menu':'Foco','expand','compact ghost')}${integrated?'':iconBtn('edit-item','Organizar pergunta e critérios','edit')}</div>
    <section class="prompt"><h1>${esc(i.title)}</h1>${i.goal?`<p><strong>Observe:</strong> ${esc(i.goal.replace(/^observe:?\s+/i,''))}</p>`:''}</section>
    <section class="controls"><div id="mode-buttons" class="seg" aria-label="Modo de visualização"></div><div class="tools"><select id="viewport-select" aria-label="Enquadramento das prévias">${selectOptions({default:`Padrão · ${i.viewport.width} × ${i.viewport.height}`,'1440,900':'1440 × 900','1280,800':'1280 × 800','960,600':'960 × 600','768,1024':'Tablet · 768 × 1024','390,780':'Celular · 390 × 780'},vp?vp.width+','+vp.height:'default')}</select><div class="scale-tools"></div>${btn('mark','Marcar','pin','compact','id="mark-switch" title="Marcar um ponto com comentário"')}</div></section>
    <div id="inspect-tools" class="tools" hidden></div><p class="notice" id="mark-help" hidden>Toque na prévia para anotar. Pressione Esc para cancelar ou Enter no quadro para marcar o centro.</p>
    <div id="choices"></div><div id="deck" class="deck"></div>
    ${i.options.length>1?`<div id="option-edges" role="group" aria-label="Navegar pelas alternativas" hidden>
      <button type="button" data-action="prev-option" aria-label="Opção anterior" title="Opção anterior (←)" aria-controls="deck">${icon('left')}</button>
      <button type="button" data-action="next-option" aria-label="Próxima opção" title="Próxima opção (→)" aria-controls="deck">${icon('chevron')}</button>
    </div>`:''}
    <section id="action-bar" class="action-bar"></section>
    <div class="foot-actions">${btn('prev-item','Anterior','left','ghost compact')}${btn('next-pending','Próxima pendência','chevron','compact')}${btn('next-item','Próxima','chevron','ghost compact')}</div>
    <div id="rounds"></div><div id="details"></div>`;
  buildDeck();
}
function refresh(){
  renderNav();if(!deck||!current())return;const i=current().item,o=currentOption(),k=i.options.indexOf(o),d=i.decision;
  const status=$('#question-state');status.className='chip '+statusClass(i);status.textContent=statusLabel(i);
  for(const {c,el,ref} of deck.tiles.values()){
    const button=$('[data-action=favorite]',el);const on=i.favoriteId===c.id;button.setAttribute('aria-pressed',String(on));button.title=on?'Desmarcar preferida':'Marcar como preferida';button.setAttribute('aria-label',button.title);
    $('.marks-info',el).textContent=c.marks?.length?`${c.marks.length} ponto(s)`:'';
    if(integrated)$('[data-action=edit-tile]',el).hidden=true;
  }
  const original=deck.mode==='experiment'?btn('show-ref','Original','lock','compact '+(ui.experiment?'selected':'')):'';
  const chips=i.options.map((c,n)=>`<button type="button" data-action="pick-option" data-id="${c.id}" class="pill" aria-pressed="${!ui.experiment&&o===c}" title="${esc(c.title+' · '+reviews[c.review])}"><b>${letter(n)}</b><span>${esc(c.title.replace(/^[A-Z] · /,''))}</span>${i.favoriteId===c.id?'<em>★</em>':''}${isDecided(i)&&d.optionIds.includes(c.id)?icon('check'):c.review==='adjust'?icon('edit'):c.review==='rejected'?icon('close'):c.review==='later'?icon('clock'):''}</button>`).join('');
  $('#choices').innerHTML=`<div class="pick-strip">${original}${i.options.length>1||original?chips:`<span class="hint">${o?'Original e uma proposta':'Adicione a primeira alternativa'}</span>`}</div><div class="tools">${i.options.length>1?iconBtn('prev-option','Alternativa anterior','left',k<=0?'disabled':'')+`<small>${k+1} / ${i.options.length}</small>`+iconBtn('next-option','Próxima alternativa','chevron',k>=i.options.length-1?'disabled':''):''}${integrated?'':iconBtn('add-option','Nova alternativa','plus')}</div>`;
  const strip=$('.pick-strip');const active=$('.pill[aria-pressed=true]',strip);if(active)strip.scrollLeft=active.offsetLeft-(strip.clientWidth-active.clientWidth)/2;
  const edges=$('#option-edges');
  if(edges){
    edges.firstElementChild.disabled=k<=0;
    edges.lastElementChild.disabled=k>=i.options.length-1;
  }
  const selected=!ui.experiment&&o;const approved=selected&&isDecided(i)&&d.optionIds.includes(o.id);
  $('#action-bar').innerHTML=`${isStale(i)?`<div class="warning-line">O conteúdo mudou. Decisão anterior: ${esc(decisionText(i))}. Confira novamente.</div>`:''}
    <div class="action-line">${selected?`${btn('choose-option',approved?'Aprovada':'Aprovar '+letter(k),'check','primary compact')}${btn('request-adjust','Pedir ajustes','edit','compact '+(o.review==='adjust'?'selected':''))}${btn('reject','Descartar','close','compact '+(o.review==='rejected'?'selected':''))}`:''}
    ${btn('note','Comentar','note','compact')}${btn('keep-reference','Manter original','lock','compact '+(isDecided(i)&&d.mode==='reference'?'selected':''))}
    ${o?btn('combine','Combinar','mix','compact light'):''}${btn('variation','Nova rodada','spark','compact')}${btn('defer','Adiar','clock','compact ghost')}${d.mode!=='pending'?iconBtn('clear-decision','Reabrir pergunta','reset'):''}</div>
    ${d.mode!=='pending'||i.favoriteId?`<div class="hint">${i.favoriteId?`<b class="gold">★</b> Preferida: ${esc(byId(i,i.favoriteId)?.title)} · `:''}${esc(d.mode==='pending'?'Decisão em aberto':statusLabel(i)+(d.mode==='later'?'':' · '+decisionText(i)))}</div>`:''}</section>`;
  renderRounds(i);renderDetails(i,o);
}
function inspectCandidate(c,ref=false){
  const list=(label,arr)=>arr?.length?`<h4>${label}</h4>${listText(arr)}`:'';
  return `<section><h3>${esc(c.title)}</h3><p>${esc(c.version)} · ${esc(nature(c))}</p><p>${esc(c.summary)}</p>${list('Mudanças',c.changes)}${list('Preservado',c.preserved)}${c.rationale?`<p>${esc(c.rationale)}</p>`:''}${list('Benefícios',c.benefits)}${list('Limitações',c.tradeoffs)}<h4>Evidências</h4><p>${esc(c.evidence||'Sem verificação informada.')}</p>${sourceLine(c)}${c.feedback?`<p>Nota: ${esc(c.feedback)}</p>`:''}
  ${(c.marks||[]).map((p,n)=>`<button class="pin-note" data-action="edit-pin" data-id="${c.id}" data-index="${n}">${n+1}. ${esc(p.text)}</button>`).join('')}
  ${list('Pontos da versão anterior',c.archivedMarks?.map(p=>p.text))}</section>`;
}
function renderDetails(i,o){
  const opened=$$('#details details[open]').map(x=>x.id);
  $('#details').innerHTML=`<details id="evidence" class="fold"><summary>Comparação, fontes e limitações</summary><p>${esc(i.constraints)}</p><div class="analysis-grid">${inspectCandidate(i.reference,true)}${o?inspectCandidate(o):''}</div></details>
   <details id="criteria" class="fold"><summary>Critérios, avaliações e notas</summary>
   ${o?`<label class="line">Minha avaliação: ${esc(o.title)}<select id="option-review">${selectOptions(reviews,o.review)}</select></label>${i.criteria.map((q,n)=>`<label class="line">${esc(q)}<select data-criterion="${n}">${selectOptions({unknown:'Não avaliado',yes:'Atende',partial:'Atende em parte',no:'Não atende'},o.assessments[q]||'unknown')}</select></label>`).join('')}`:''}
   <p>${esc(i.decision.notes)}</p>${btn('note','Editar notas','note','compact')}</details>`;
  for(const id of opened)$('#'+id).open=true;
}
function showNote(c){
  const i=current().item;openModal('Notas e ajustes',esc(c.title),field('feedback','Comentário nesta proposta',c.feedback,'textarea')+field('notes','Observação para a decisão inteira',i.decision.notes,'textarea'),submitFooter('Salvar notas'));
  modalSubmit=f=>{c.feedback=f.get('feedback');i.decision.notes=f.get('notes');changed();$('#modal').close();refresh()};$('#f-feedback').focus();
}
