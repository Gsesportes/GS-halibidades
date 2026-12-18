function duplicateQuestion(){
  const {theme,item}=current(),fresh=copy(item);fresh.id=uid('pergunta');fresh.navTitle=(fresh.navTitle||fresh.title)+' · cópia';fresh.title+=' · cópia';fresh.favoriteId=null;fresh.revision=1;fresh.rounds=[];fresh.decision=defaultDecision();
  for(const c of candidates(fresh)){c.id=uid('fonte');c.feedback='';c.marks=[];c.archivedMarks=[];c.review='pending';c.assessments={};delete c.roundId}
  theme.items.push(fresh);changed();$('#modal').close();goItem(fresh.id);
}
const editOnly=new Set(['new-theme','edit-theme','delete-theme','new-item','edit-item','duplicate-item','project','new-project','edit-tile','add-option','reply-file','reply-add','import-json','backup']);
document.addEventListener('click',async e=>{
  const el=e.target.closest('[data-action]');if(!el||el.disabled||locked)return;
  const a=el.dataset.action,id=el.dataset.id,i=current()?.item,o=currentOption(),c=i&&byId(i,id);
  if(integrated&&editOnly.has(a))return;
  try{switch(a){
    case 'menu':$('#sidebar').classList.add('open');$('#menu-backdrop').classList.add('open');$('#menu-toggle').setAttribute('aria-expanded','true');break;
    case 'close-menu':closeMenu();break;
    case 'focus':ui.focus=!ui.focus;document.body.classList.toggle('focus-mode',ui.focus);el.querySelector('span').textContent=ui.focus?'Mostrar menu':'Foco';break;
    case 'fold':if(ui.folded.has(id))ui.folded.delete(id);else ui.folded.add(id);renderNav();break;
    case 'go-item':goItem(id);break;
    case 'prev-item':advance(-1);break;case 'next-item':advance(1);break;case 'next-pending':advance(1,true);break;
    case 'link':rememberLocation();await copyText(location.href);break;
    case 'page-summary':$('#modal').close();ui.page='summary';renderNav();renderView();closeMenu();window.scrollTo({top:0,behavior:'instant'});break;
    case 'page-compare':if(i)goItem(i.id);else{ui.page='compare';renderView()}break;
    case 'new-theme':editTheme();break;case 'edit-theme':editTheme(id);break;
    case 'delete-theme':{const t=state.themes.find(t=>t.id===id);if(t&&!t.items.length){state.themes=state.themes.filter(g=>g!==t);changed();$('#modal').close();renderNav();renderView()}break}
    case 'new-item':editItem(el.dataset.theme);break;case 'edit-item':editItem();break;
    case 'duplicate-item':duplicateQuestion();break;
    case 'project':editProject();break;case 'new-project':editProject(true);break;
    case 'edit-tile':if(c!==i.reference)pick(c.id);editCandidate(c===i.reference);break;
    case 'add-option':editCandidate(false,true);break;
    case 'prev-option':changeOption(-1);break;case 'next-option':changeOption(1);break;
    case 'pick-option':pick(id);break;case 'show-ref':if(deck.mode==='experiment'){ui.experiment=true;layout()}else showNote(i.reference);break;
    case 'zoom-in':adjustZoom(1.25);break;case 'zoom-out':adjustZoom(.8);break;
    case 'fit':resetScale();break;case 'actual':resetScale(true);break;
    case 'mode':setMode(id);break;case 'inspect-style':deck.compare=id;ui.mark=false;layout();break;
    case 'mark':ui.mark=!ui.mark;layout();break;
    case 'load-link':mount(deck.tiles.get(id),true);resizeDeck();break;
    case 'expand':expand(id);break;
    case 'favorite':markFavorite(c);break;
    case 'choose-option':if(o)setDecision('option',[o.id]);break;
    case 'keep-reference':setDecision('reference');break;
    case 'defer':setDecision('later');break;
    case 'clear-decision':setDecision('pending');break;
    case 'request-adjust':setReview(o,'adjust');break;
    case 'reject':setReview(o,o.review==='rejected'?'pending':'rejected');break;
    case 'note':showNote(ui.experiment?i.reference:o||i.reference);break;
    case 'edit-pin':{const n=+el.dataset.index;const p=c.marks[n];if(!deck.tiles.has(id))createTile(c).el.hidden=true;openMark(c,p.x,p.y,n);break}
    case 'combine':startRound('combine');break;case 'variation':startRound('variation');break;
    case 'end-round':i.rounds.find(r=>r.id===id).cancelled=true;changed();refresh();break;
    case 'request-info':showRequest(i.rounds.find(r=>r.id===id));break;
    case 'reply-add':editCandidate(false,true,id);break;
    case 'reply-file':$('#reply-import').click();break;
    case 'files':showFiles();break;case 'help':showHelp();break;case 'close-modal':$('#modal').close();break;
    case 'export-html':exportHtml();break;case 'export-json':exportData();break;
    case 'export-notes':download(slug(state.title)+'-decisoes.md',decisionMarkdown(),'text/markdown;charset=utf-8');break;
    case 'export-receipt':download(slug(state.title)+'-recibo.json',JSON.stringify(receiptData(),null,2),'application/json');break;
    case 'copy-summary':await copyText(decisionMarkdown());break;
    case 'copy-guide':await copyText(AGENT_GUIDE);break;
    case 'import-json':$('#json-import').click();break;case 'backup':await restore();break;
    case 'host-confirm':if(integrated&&ui.page==='summary'&&e.isTrusted){persist();parent.postMessage({gs:'confirm',packet:receiptData()},'*')}break;
  }}catch(err){if($('#modal').open)modalError(err.message);else toast(err.message)}
});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='nav-search'){ui.search=t.value;renderNav()}if(t.id==='slide')slide(t.value)});
document.addEventListener('change',async e=>{
  if(locked)return;
  const t=e.target;
  if(t.id==='nav-filter'){ui.filter=t.value;renderNav()}
  if(t.id==='option-review')setReview(currentOption(),t.value);
  if(t.hasAttribute('data-criterion')){const key=current().item.criteria[+t.dataset.criterion];currentOption().assessments[key]=t.value;changed()}
  if(t.id==='f-media-type'){captureMediaDraft();renderMediaEditor()}
  if(t.id==='media-file'&&t.files[0])loadMediaFile(t.files[0]);
  if(['json-import','reply-import'].includes(t.id)&&t.files[0]){const file=t.files[0];t.value='';if(!integrated)await (t.id==='json-import'?importJSON:importReply)(file)}
  if(t.id==='viewport-select'){
    const id=current().item.id;if(t.value==='default')delete ui.viewportByItem[id];else{const [width,height]=t.value.split(',').map(Number);ui.viewportByItem[id]={width,height}}
    resetScale(deck.mode==='quick');
  }
});
document.addEventListener('keydown',e=>{
  if($('#modal')?.open)return;
  if(e.key==='Escape'){if(ui.expanded)closeExpansion();else if(ui.mark){ui.mark=false;layout()}else closeMenu();return}
  if(ui.expanded||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||ui.page!=='compare'||e.target.closest('input,textarea,select,summary,[contenteditable]'))return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();changeOption(e.key==='ArrowRight'?1:-1)}
});
window.addEventListener('pagehide',persist);
window.addEventListener('beforeunload',e=>{persist();if(!storageOK&&dirtyExport){e.preventDefault();e.returnValue=''}});
window.addEventListener('hashchange',()=>{if(state&&fromLocation())goItem(ui.itemId)});
window.addEventListener('message',e=>{
  if(e.source!==parent||!e.data)return;
  if(sideWorkspace&&e.data.gs==='workspace-visibility'){
    e.data.visible===true?resumePreviews():suspendPreviews();return;
  }
  if(!integrated)return;
  if(e.data.gs==='stored')saved(e.data.n,!!e.data.ok);
  if(e.data.gs==='flush'){persist();parent.postMessage({gs:'flushed'},'*')}
});
async function boot(){
  try{
    embedded=validate(JSON.parse($('#comparison-data').textContent));state=copy(embedded);
    if(!integrated){
      store=sideWorkspace?sidebarStore():draftStore('gs:2:'+embedded.documentId);
      let draft;try{draft=await store.read()}catch{storageOK=false;lastSave='Não foi possível recuperar o rascunho'};
      if(draft&&draft.documentId===embedded.documentId&&draft.updatedAt>=embedded.updatedAt){
        try{state=validate(draft);lastSave='Rascunho restaurado'}catch{storageOK=false;lastSave='Rascunho inválido · usando cópia do arquivo'}
      }
    }else lastSave='No DSH · conferência antes do envio';
    state.templateVersion='2.0';resetProjectUI();fromLocation();renderShell();
    if(sideWorkspace)parent.postMessage({gs:'workspace-ready'},'*');
  }catch(e){$('#app').innerHTML=`<section class="empty-view"><h1>Não foi possível abrir o projeto</h1><p>${esc(e.message)}</p><p>Nenhuma decisão foi alterada.</p></section>`;console.error(e)}
}
boot();
