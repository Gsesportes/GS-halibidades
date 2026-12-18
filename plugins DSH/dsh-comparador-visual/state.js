const modes={quick:'Rápido',compare:'Comparação',inspect:'Inspeção',experiment:'Experimentação'};
const natures={auto:'Pelo tipo de mídia',capture:'Captura real',reconstruction:'Reconstrução visual',prototype:'Protótipo interativo',html:'HTML funcional',simulation:'Simulação',concept:'Proposta conceitual'};
const reviews={pending:'Não avaliada',liked:'Gostei',adjust:'Pedir ajustes',rejected:'Descartada',later:'Ver depois'};
const filters={all:'Todos os assuntos',pending:'Pendentes',unseen:'Sem avaliação',favorite:'Com preferida',approved:'Aprovados',kept:'Original mantido',adjust:'Aguardando ajustes',combine:'Combinações',later:'Adiados',stale:'Revisar alterações',rejected:'Com descartes'};
const selectOptions=(map,chosen)=>Object.entries(map).map(([value,label])=>`<option value="${esc(value)}" ${chosen===value?'selected':''}>${esc(label)}</option>`).join('');
const text=v=>typeof v==='string'?v:'';
const cap=(n,a,b)=>Math.min(b,Math.max(a,n));
const letter=k=>k<26?String.fromCharCode(65+k):String(k+1);
const candidates=i=>[i.reference,...i.options];
const byId=(i,id)=>candidates(i).find(o=>o.id===id);
const safeId=v=>typeof v==='string'&&/^[a-zA-Z0-9_.-]{1,96}$/.test(v)&&!['constructor','prototype','__proto__'].includes(v);
const sideWorkspace=!!document.querySelector('meta[name="gs-sidebar"]')&&parent!==window;
const integrated=!!document.querySelector('meta[name="gs-bridge"]')&&parent!==window;
// A identidade da janela não faz parte do projeto portátil.
const SHELL='<!doctype html>\n'+document.documentElement.outerHTML.replace(/<meta name="gs-(?:bridge|sidebar)"[^>]*>/,'').replace(/<meta data-gs-host[^>]*>/,'');
let embedded,state,store,storageOK=true,dirtyExport=false,saveTimer,toastTimer,modalDraft,modalSubmit,writing=0;
let lastSave='Arquivo pronto',temporary=null,locked=false;
const ui={page:'compare',itemId:null,optionByItem:Object.create(null),viewportByItem:Object.create(null),modes:Object.create(null),search:'',filter:'all',folded:new Set(),focus:false,mark:false,experiment:false,expanded:null};
function normalizeReview(i){
  i.navTitle=text(i.navTitle);i.preferredMode=Object.hasOwn(modes,i.preferredMode)?i.preferredMode:'auto';
  i.favoriteId=byId(i,i.favoriteId)?.id||null;
  const marks=m=>(Array.isArray(m)?m:[]).filter(x=>x&&Number.isFinite(x.x)&&Number.isFinite(x.y)&&text(x.text)).map(x=>({x:cap(x.x,0,1),y:cap(x.y,0,1),text:x.text,view:text(x.view)}));
  for(const c of candidates(i)){
    c.nature=Object.hasOwn(natures,c.nature)?c.nature:'auto';c.marks=marks(c.marks);c.archivedMarks=marks(c.archivedMarks);
    if(!safeId(c.roundId))delete c.roundId;
    if(c.parts&&!validParts(c.parts))delete c.parts;
  }
  if(i.rounds==null)i.rounds=[];
  if(!Array.isArray(i.rounds)||i.rounds.length>150)throw Error('Histórico de rodadas inválido.');
  const seen=new Set();
  for(const r of i.rounds){
    if(!r||!safeId(r.id)||seen.has(r.id)||!['combine','variation'].includes(r.kind)||!text(r.instruction)||!Number.isInteger(r.revision)||!Array.isArray(r.sources)||!r.sources.length||!r.sources.every(s=>s&&byId(i,s.id)&&typeof s.use==='string')||!Array.isArray(r.answers)||!r.answers.every(a=>i.options.some(o=>o.id===a)))throw Error('Confira a origem das alternativas na rodada importada.');
    if(r.requestRevision!==undefined&&(!Number.isInteger(r.requestRevision)||r.requestRevision<1||r.requestRevision>r.revision))throw Error('A revisão de origem do pedido é inválida.');
    seen.add(r.id);r.count=Number.isInteger(r.count)?cap(r.count,1,4):1;r.cancelled=!!r.cancelled;r.invalidated=!!r.invalidated;
  }
  for(const key of ['archivedRounds','archivedDecisions','archivedReviews']){
    if(i[key]==null)continue;
    if(!Array.isArray(i[key])||i[key].some(value=>!value||typeof value!=='object'||Array.isArray(value)))throw Error('Histórico arquivado inválido. A cópia anterior foi preservada.');
  }
}
const isStale=i=>['reference','option','combine'].includes(i.decision.mode)&&(i.decision.invalidated===true||i.decision.reviewedRevision!==i.revision);
const isDecided=i=>['reference','option'].includes(i.decision.mode)&&!isStale(i);
const outstanding=r=>!r.cancelled&&r.answers.length<r.count;
const roundStale=(i,r)=>r.invalidated===true||r.revision+r.answers.length!==i.revision;
const waiting=i=>i.rounds?.some(r=>outstanding(r)&&!roundStale(i,r));
function statusLabel(i){
  if(isStale(i))return 'Revisar alterações';
  if(isDecided(i))return i.decision.mode==='reference'?'Original mantido':'Aprovada';
  if(i.decision.mode==='later')return 'Adiada';
  if(i.rounds?.some(r=>outstanding(r)&&roundStale(i,r)))return 'Revisar pedido';
  if(waiting(i))return 'Aguardando proposta';
  if(i.decision.mode==='combine')return 'Combinação a conferir';
  if(i.options.some(c=>c.review==='adjust'))return 'Ajuste solicitado';
  return 'Em análise';
}
const statusClass=i=>isStale(i)?'warn':isDecided(i)?'good':'';
const progress=()=>{const items=allItems().map(c=>c.item);return {total:items.length,done:items.filter(isDecided).length,stale:items.filter(isStale).length}};
function match(theme,i){
  const q=ui.search.trim().toLocaleLowerCase('pt-BR');
  if(q&&![theme.title,i.navTitle,i.title,i.goal,i.id,...candidates(i).map(o=>o.title)].some(v=>v?.toLocaleLowerCase('pt-BR').includes(q)))return false;
  const assessed=type=>i.options.some(o=>o.review===type);
  switch(ui.filter){
    case 'pending':return !isDecided(i);
    case 'unseen':return !isDecided(i)&&(!i.options.length||assessed('pending'));
    case 'favorite':return !!i.favoriteId;
    case 'approved':return isDecided(i)&&i.decision.mode==='option';
    case 'kept':return isDecided(i)&&i.decision.mode==='reference';
    case 'adjust':return !isDecided(i)&&(waiting(i)||assessed('adjust'));
    case 'combine':return i.decision.mode==='combine'||i.rounds?.some(r=>r.kind==='combine'&&!r.cancelled);
    case 'later':return i.decision.mode==='later'||assessed('later');
    case 'stale':return isStale(i)||i.rounds?.some(r=>outstanding(r)&&roundStale(i,r));
    case 'rejected':return assessed('rejected');
    default:return true;
  }
}
const savingLabel='Salvando rascunho…';
function setSaveLabel(){const el=$('#save-state');if(!el)return;el.textContent=lastSave;el.classList.toggle('saving',lastSave===savingLabel);el.classList.toggle('warning',!storageOK);$('#storage-warning').hidden=storageOK}
function saved(n,ok){if(n!==writing)return;storageOK=ok;lastSave=ok?'Rascunho salvo neste navegador':'Rascunho não salvo · baixe uma cópia';setSaveLabel()}
function persist(){
  clearTimeout(saveTimer);if(!state||!dirtyExport||locked)return;
  const n=++writing;
  if(integrated){parent.postMessage({gs:'draft',doc:state,n},'*');return}
  return store.write(state).then(()=>saved(n,true),()=>saved(n,false));
}
function changed(content=false){
  if(content&&current())current().item.revision++;
  state.updatedAt=now();state.revision++;dirtyExport=true;writing++;lastSave=savingLabel;setSaveLabel();
  // Entregue o snapshot ao controlador enquanto o quadro ainda está conectado.
  // O armazenamento serializa as gravações; encerrar a lateral não perde uma
  // escolha que estava esperando um temporizador de envio.
  clearTimeout(saveTimer);persist();
}
function resetProjectUI(){
  closeExpansion();ui.itemId=allItems()[0]?.item.id||null;
  Object.assign(ui,{page:'compare',optionByItem:Object.create(null),viewportByItem:Object.create(null),modes:Object.create(null),filter:'all',search:'',folded:new Set()});
}
function locationKey(){const i=current()?.item;return i?'#'+new URLSearchParams({tema:current().theme.id,parte:i.id,...(currentOption()?{opcao:currentOption().id}:{})}).toString():''}
function rememberLocation(){
  if(integrated||sideWorkspace)return;
  const hash=locationKey();try{if(location.hash!==hash)history.replaceState(null,'',location.pathname+location.search+hash)}catch{if(hash&&location.hash!==hash)location.hash=hash}
}
function fromLocation(){
  if(integrated||sideWorkspace)return false;const p=new URLSearchParams(location.hash.slice(1));const c=allItems().find(({item})=>item.id===p.get('parte'));if(!c)return false;
  ui.itemId=c.item.id;if(c.item.options.some(o=>o.id===p.get('opcao')))ui.optionByItem[c.item.id]=p.get('opcao');return true;
}
function goItem(id,opt){
  if($('#toast'))$('#toast').hidden=true;
  const entry=allItems().find(c=>c.item.id===id);if(!entry)return;
  ui.itemId=id;if(opt&&entry.item.options.some(o=>o.id===opt))ui.optionByItem[id]=opt;
  ui.page='compare';ui.folded.delete(entry.theme.id);closeMenu();renderNav();renderView();
  $('#nav-groups [aria-current=page]')?.scrollIntoView({block:'nearest'});window.scrollTo({top:0,behavior:'instant'});
}
function advance(step,pending=false){
  const entries=allItems(),p=entries.findIndex(c=>c.item.id===ui.itemId);
  for(let n=1;n<=entries.length;n++){
    const {item,theme}=entries[(p+n*step+entries.length)%entries.length];
    if(item.id===ui.itemId&&ui.page==='compare')continue;
    if(pending?isDecided(item):!match(theme,item))continue;
    if(!match(theme,item)){ui.search='';ui.filter='all';$('#nav-search').value='';$('#nav-filter').value='all'}
    return goItem(item.id);
  }
  toast(pending?'Não há outra decisão pendente.':'Não há outra pergunta neste filtro.');
}
function setDecision(mode,ids=[],combination='',includeReference=false){
  const i=current().item;
  if(mode==='option'){
    const c=byId(i,ids[0]);if(!c||c===i.reference)return;
    if(['later','adjust','rejected'].includes(c.review))c.review='liked';
  }
  i.decision={...i.decision,mode,optionIds:ids,combination,includeReference,reviewedRevision:i.revision,invalidated:false,at:now()};
  if(isDecided(i))for(const r of i.rounds||[])if(outstanding(r))r.cancelled=true;
  changed();refresh();toast(mode==='pending'?'Pergunta reaberta.':mode==='later'?'Adiada para depois.':'Escolha local registrada. Nenhuma implementação autorizada.');
}
function setReview(c,value){
  if(!Object.hasOwn(reviews,value))return;const i=current().item;c.review=value;
  if(['adjust','rejected','later'].includes(value)&&i.decision.mode==='option'&&i.decision.optionIds.includes(c.id))i.decision={...defaultDecision(),notes:i.decision.notes};
  changed();refresh();if(value==='adjust')showNote(c);
}
function markFavorite(c){if(!c)return;const i=current().item;i.favoriteId=i.favoriteId===c.id?null:c.id;changed();refresh();toast(i.favoriteId?'Preferida marcada. A decisão é independente.':'Preferência removida.')}
