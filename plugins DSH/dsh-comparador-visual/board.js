// Preservar documentos durante a comparação visível. Ocultar a área local suspende
// os quadros executáveis; controles, formulários e decisões permanecem no comparador.
let deck=null,ro=null,previewsSuspended=false;
function suspendedPreview(v){
  v.plane.innerHTML='<div class="preview-empty"><strong>Prévia pausada</strong><p>Ao voltar, a prévia será reiniciada.</p></div>';
}
function suspendPreviews(){
  previewsSuspended=true;
  if(edgeFrame){cancelAnimationFrame(edgeFrame);edgeFrame=0}
  for(const v of deck?.tiles.values()||[]){
    if(!v.frame)continue;
    // Removing the iframe destroys timers, media and WebGL contexts inside it.
    v.frame.remove();v.frame=null;v.loaded=false;v.suspended=true;suspendedPreview(v);
  }
}
function resumePreviews(){
  const wasSuspended=previewsSuspended;previewsSuspended=false;let restarted=false;
  for(const v of deck?.tiles.values()||[]){
    if(!v.suspended||v.el.hidden)continue;
    mount(v,v.consent);restarted=true;
  }
  if(wasSuspended){resizeDeck();if(restarted)toast('Prévias retomadas. A interação dentro delas foi reiniciada.')}
}
const pairImages=()=>current()?.item.reference.media.type==='image'&&currentOption()?.media.type==='image';
const activeMode=()=>deck?.mode;
function preferred(i){
  const selected=ui.modes[i.id]||i.preferredMode;
  if(Object.hasOwn(modes,selected))return selected==='inspect'&&!pairImages()?'compare':selected;
  if(!i.options.length)return 'compare';
  if(pairImages())return 'inspect';
  if(i.viewport.width<=550&&i.viewport.height<=400&&i.options.length<=4)return 'quick';
  if(i.viewport.width>=1200||i.options.length===1&&i.reference.media.type==='html')return 'experiment';
  return 'compare';
}
function nature(c){return c.nature&&c.nature!=='auto'?natures[c.nature]:({empty:'Conceito',html:'HTML interativo',image:'Imagem',url:'Página externa'})[c.media.type]}
function buildDeck(){
  const i=current().item;deck={mode:preferred(i),panX:0,panY:0,zoom:1,compare:'split',slide:50,real:false,tiles:new Map()};
  ui.mark=false;ui.experiment=false;deck.real=deck.mode==='quick';
  ro=new ResizeObserver(resizeDeck);layout();
  if($('#option-edges'))ro.observe($('#deck'));
}
function disposeDeck(){
  closeExpansion();ro?.disconnect();ro=null;deck=null;ui.mark=false;
}
function createTile(c){
  const i=current().item,ref=c===i.reference,tag=ref?'Atual':letter(i.options.indexOf(c));
  const el=document.createElement('article');el.className='tile';el.dataset.tile=c.id;el.setAttribute('aria-label',c.title);
  el.innerHTML=`<div class="tile-top"><button type="button" class="tile-name" data-action="${ref?'show-ref':'pick-option'}" data-id="${c.id}" title="${esc(c.title)}"><span class="tag">${tag}</span><strong>${esc(c.title)}</strong></button><div class="tile-tools">${iconBtn('favorite','Marcar como preferida','star',`data-id="${c.id}"`)}${iconBtn('edit-tile','Editar conteúdo','edit',`data-id="${c.id}"`)}${iconBtn('expand','Ampliar sem reiniciar','expand',`data-id="${c.id}"`)}</div></div>
    <div class="stage" tabindex="0" role="group" aria-label="Prévia: ${esc(c.title)}"><div class="plane"></div></div>
    <div class="tile-bottom"><span>${ref?icon('lock'):''}${esc(nature(c))}${c.recommended?' · Sugestão do agente':''}</span><span class="scale-label"></span><span class="marks-info"></span></div>`;
  const stage=$('.stage',el),plane=$('.plane',el);const v={el,c,stage,plane,ref,tag,loaded:false};deck.tiles.set(c.id,v);$('#deck').append(el);
  mount(v);ro.observe(stage);
  stage.addEventListener('pointerdown',e=>startPan(e,v));
  stage.addEventListener('keydown',e=>{
    if(e.target!==stage)return;
    if(ui.mark&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openMark(c,.5,.5);return}
    if(c.media.type!=='image')return;
    const key={ArrowLeft:[35,0],ArrowRight:[-35,0],ArrowUp:[0,35],ArrowDown:[0,-35]}[e.key];
    if(key){e.preventDefault();e.stopPropagation();pan(v,...key)}
  });
  stage.addEventListener('wheel',e=>{
    if(deck?.mode!=='inspect'||(!e.ctrlKey&&!e.altKey))return;
    e.preventDefault();adjustZoom(e.deltaY<0?1.2:1/1.2);
  },{passive:false});
  stage.addEventListener('dblclick',e=>{if(c.media.type==='image'&&!ui.mark&&!e.target.closest('button'))adjustZoom(deck.zoom>1?1/deck.zoom:2)});
  return v;
}
function mount(v,consent=false){
  const {c,plane}=v,m=c.media;plane.replaceChildren();v.loaded=false;v.frame=null;v.img=null;v.suspended=false;v.consent=!!consent;
  if(previewsSuspended&&m.content&&['html','url'].includes(m.type)){v.suspended=true;suspendedPreview(v);return}
  if(!m.content||m.type==='empty'){
    plane.innerHTML=`<div class="preview-empty">${icon('image')}<strong>${esc(c.summary||'Sem prévia')}</strong>${btn('edit-tile','Adicionar conteúdo','plus','compact',`data-id="${c.id}"`)}</div>`;return;
  }
  if((m.type==='url'||(m.type==='image'&&safeWeb(m.content)))&&!consent){
    const origin=new URL(m.content).origin;
    plane.innerHTML=`<div class="preview-empty">${icon('link')}<strong>${esc(origin)}</strong><p>${integrated||sideWorkspace?'Mídia externa desativada no painel. Use uma cópia local.':'O carregamento entra em contato com este endereço.'}</p>${integrated||sideWorkspace?'':btn('load-link','Carregar nesta prévia','link','compact',`data-id="${c.id}"`)}${externalMediaLink(c)}</div>`;return;
  }
  if(m.type==='image'){
    const image=new Image();image.draggable=false;image.alt=c.title;image.referrerPolicy='no-referrer';
    image.onload=()=>{if(!plane.isConnected)return;v.loaded=true;v.img=image;drawPins(v);resizeDeck()};
    image.onerror=()=>{plane.textContent='Não foi possível abrir a imagem. Edite a origem.'};
    plane.append(image);image.src=safeImage(m.content);return;
  }
  const frame=document.createElement('iframe');frame.title=c.title;frame.setAttribute('sandbox','allow-scripts');frame.referrerPolicy='no-referrer';
  if(m.type==='html'){
    const policy=`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data: blob:; font-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline' blob:; media-src data: blob:; connect-src 'none'; form-action 'none'; base-uri 'none'">`;
    frame.srcdoc='<!doctype html>'+policy+m.content.replace(/^\s*<!doctype[^>]*>/i,'');
  }else frame.src=safeWeb(m.content);
  v.frame=frame;v.loaded=true;plane.append(frame);drawPins(v);
}
function sizeStage(v){
  if(!v.stage.clientWidth||!v.stage.clientHeight)return;
  const {plane,stage,frame,img,el}=v,w=stage.clientWidth,h=stage.clientHeight;
  if(!v.loaded){Object.assign(plane.style,{width:w+'px',height:h+'px',left:'0',top:'0',transform:'none'});return}
  const view=activeViewport();const card=deck.mode==='quick'&&!ui.expanded;
  let width=img?img.naturalWidth:view.width,height=img?img.naturalHeight:view.height;
  if(frame&&card&&!ui.viewportByItem[current().item.id]){width=w;height=h}
  if(!width||!height)return;
  const scale=(deck.real?1:Math.min(w/width,h/height,frame?1:Infinity))*deck.zoom;
  v.scale=scale;v.w=width*scale;v.h=height*scale;
  const dx=Math.max(0,(v.w-w)/2),dy=Math.max(0,(v.h-h)/2);
  v.dx=dx;v.dy=dy;
  const x=(w-v.w)/2+(img?deck.panX:1)*dx,y=(h-v.h)/2+(img?deck.panY:1)*dy;
  // HTML à escala natural usa rolagem no próprio quadro; em Ajustar mantém a resolução declarada.
  stage.classList.toggle('scroll-doc',!!frame&&(dx>1||dy>1));
  Object.assign(plane.style,{width:width+'px',height:height+'px',left:x+'px',top:y+'px',transform:`scale(${scale})`});
  stage.style.setProperty('--pin-scale',1/scale);
  $('.scale-label',el).textContent=`${Math.round(scale*100)}% · ${width} × ${height}`;
  stage.classList.toggle('draggable',!!img&&(dx>0||dy>0));
}
function resizeDeck(){
  if(!deck||previewsSuspended)return;
  for(const tile of deck.tiles.values())if(!tile.el.hidden)sizeStage(tile);
  queueEdges();
}
// As duas setas acompanham a janela sem remontar os cartões ou a página.
let edgeFrame=0;
function queueEdges(){
  if(edgeFrame||!deck||previewsSuspended||!document.getElementById('option-edges'))return;
  edgeFrame=requestAnimationFrame(()=>{
    edgeFrame=0;
    const nav=$('#option-edges');if(!nav||!deck)return;
    const bounds=$('#deck').getBoundingClientRect(),h=document.documentElement.clientHeight;
    nav.hidden=ui.mark||!!ui.expanded||bounds.top>h-125;
    if(nav.hidden)return;
    const y=Math.round(Math.max(h/2,bounds.top+108));
    const stage=$('#deck .active-tile:not([hidden]) .stage')?.getBoundingClientRect();
    // No modo duplo, abrace a alternativa; abaixo dos cartões, libere o centro para a leitura.
    const paired=stage&&stage.left>bounds.left+bounds.width*.4&&stage.bottom>y+28&&
      (deck.mode==='compare'||deck.mode==='inspect'&&deck.compare==='split');
    const gutter=Math.min(20,bounds.left-4,document.documentElement.clientWidth-bounds.right-4);
    nav.style.left=Math.round(paired?stage.left-30:bounds.left-gutter)+'px';
    nav.style.right=Math.round(document.documentElement.clientWidth-bounds.right-gutter)+'px';
    nav.style.top=y+'px';
  });
}
window.addEventListener('scroll',queueEdges,{passive:true});
window.addEventListener('resize',queueEdges);
function pan(v,x,y){if(v.dx)deck.panX=cap(deck.panX+x/v.dx,-1,1);if(v.dy)deck.panY=cap(deck.panY+y/v.dy,-1,1);resizeDeck()}
function startPan(e,v){
  if(!deck||!v.loaded||e.target.closest('button')||e.button!==0)return;
  if(ui.mark){
    const box=v.plane.getBoundingClientRect();const x=(e.clientX-box.left)/box.width,y=(e.clientY-box.top)/box.height;
    if(x>=0&&x<=1&&y>=0&&y<=1){e.preventDefault();openMark(v.c,x,y)}else toast('Marque um ponto dentro da prévia.');return;
  }
  if(!v.img||(!v.dx&&!v.dy))return;
  const stage=v.stage;let x=e.clientX,y=e.clientY;stage.setPointerCapture(e.pointerId);
  stage.onpointermove=ev=>{if(!stage.hasPointerCapture(ev.pointerId))return;pan(v,ev.clientX-x,ev.clientY-y);x=ev.clientX;y=ev.clientY};
  stage.onlostpointercapture=()=>{stage.onpointermove=null};
}
function resetScale(real=false){Object.assign(deck,{real,zoom:1,panX:0,panY:0});resizeDeck();scaleBar()}
function adjustZoom(f){deck.zoom=cap(deck.zoom*f,.2,8);if(Math.abs(deck.zoom-1)<.001)deck.zoom=1;resizeDeck();scaleBar()}
function scaleBar(){
  if(!deck)return;
  for(const place of $$('.scale-tools'))place.innerHTML=`${btn('fit','Ajustar','','compact '+(!deck.real&&deck.zoom===1?'selected':''))}${btn('actual','1:1','','compact '+(deck.real&&deck.zoom===1?'selected':''),'title="Tamanho real"')}${iconBtn('zoom-out','Reduzir','minus')}${iconBtn('zoom-in','Ampliar escala','plus')}`;
}
function setMode(mode){if(!Object.hasOwn(modes,mode)||mode==='inspect'&&!pairImages())return;const i=current().item;ui.modes[i.id]=mode;deck.mode=mode;ui.experiment=false;deck.compare='split';ui.mark=false;resetScale(mode==='quick');layout()}
function layout(){
  const i=current().item,o=currentOption(),board=$('#deck');if(!deck||!board)return;
  if(deck.mode==='inspect'&&!pairImages())deck.mode='compare';
  const mode=deck.mode,stack=mode==='inspect'&&deck.compare!=='split';
  let visible=[i.reference,...(o?[o]:[])];
  if(mode==='quick'){const start=Math.floor(Math.max(0,i.options.indexOf(o))/4)*4;visible=[i.reference,...i.options.slice(start,start+4)]}
  if(mode==='experiment')visible=[ui.experiment?i.reference:o||i.reference];
  for(const c of visible){
    if(!deck.tiles.has(c.id))createTile(c);
    else{const tile=deck.tiles.get(c.id);if(tile.suspended&&!previewsSuspended)mount(tile,tile.consent)}
  }
  for(const {el,c} of deck.tiles.values()){
    el.hidden=!visible.includes(c);el.style.order=visible.indexOf(c);el.classList.toggle('active-tile',o===c);el.classList.toggle('original-tile',i.reference===c);
  }
  board.className=`deck ${mode} ${stack?'stacked '+deck.compare:''} ${ui.mark?'marking':''}`;
  board.style.setProperty('--count',visible.length);board.style.setProperty('--slide',deck.slide+'%');
  $('#inspect-tools').hidden=mode!=='inspect';
  $('#inspect-tools').innerHTML=`<div class="seg">${[['split','Lado a lado'],['wipe','Divisor'],['opacity','Sobrepor']].map(([k,l])=>btn('inspect-style',l,'','compact '+(deck.compare===k?'selected':''),`data-id="${k}"`)).join('')}</div>${stack?`<label class="range-label">${deck.compare==='wipe'?'Divisor':'Opacidade'} <input type="range" min="0" max="100" id="slide" value="${deck.slide}"><output id="slide-out">${deck.slide}%</output></label>`:'<span class="hint">Zoom e movimento sincronizados · arraste a imagem ampliada</span>'}`;
  if(stack){const handle=document.createElement('div');handle.className='split-line';if(deck.compare==='wipe'){handle.onpointerdown=e=>{handle.setPointerCapture(e.pointerId);e.preventDefault()};handle.onpointermove=e=>{if(handle.hasPointerCapture(e.pointerId)){const b=board.getBoundingClientRect();slide(Math.round(cap((e.clientX-b.left)/b.width,0,1)*100))}};board.querySelector('.split-line')?.remove();board.append(handle)}}
  if(!stack||deck.compare!=='wipe')board.querySelector('.split-line')?.remove();
  $('#mode-buttons').innerHTML=Object.entries(modes).map(([k,l],n)=>btn('mode',l,['grid','compare','search','screen'][n],'compact '+(k===mode?'selected':''),`data-id="${k}" aria-pressed="${k===mode}" ${k==='inspect'&&!pairImages()?'disabled title="Use duas imagens para inspecionar"':''}`)).join('');
  $('#viewport-select').hidden=!visible.some(c=>['html','url'].includes(c.media.type));
  $('#mark-switch').setAttribute('aria-pressed',String(ui.mark));$('#mark-switch').classList.toggle('selected',ui.mark);
  $('#mark-help').hidden=!ui.mark;$('#mark-switch').disabled=stack;
  refresh();scaleBar();resizeDeck();requestAnimationFrame(resizeDeck);rememberLocation();
}
function slide(value){deck.slide=Number(value);$('#deck').style.setProperty('--slide',value+'%');$('#slide').value=value;$('#slide-out').textContent=value+'%'}
function pick(id){const i=current().item;const c=i.options.find(c=>c.id===id);if(!c)return;ui.optionByItem[i.id]=id;ui.experiment=false;layout()}
function changeOption(n){const i=current()?.item;if(!i||i.options.length<2)return;const o=i.options[i.options.indexOf(currentOption())+n];if(o)pick(o.id)}
function expand(id){
  if(ui.expanded){closeExpansion();return}
  const v=deck.tiles.get(id);if(!v)return;
  ui.expanded=id;v.el.classList.add('expanded');document.body.classList.add('has-expanded');
  const bar=document.createElement('div');bar.className='expand-bar';bar.innerHTML=`<div class="scale-tools"></div>${btn('expand','Voltar à comparação','left','compact')}`;v.el.prepend(bar);scaleBar();
  for(const el of $$('.tile:not(.expanded),.sidebar,.topbar,.main-content > :not(#view),#view > :not(#deck)'))el.inert=true;
  bar.querySelector('[data-action=expand]').focus();resizeDeck();
}
function closeExpansion(){
  if(!ui.expanded)return;const prev=deck?.tiles.get(ui.expanded);ui.expanded=null;
  document.body.classList.remove('has-expanded');$('.expand-bar')?.remove();prev?.el.classList.remove('expanded');
  for(const e of $$('[inert]',$('#app')))e.inert=false;
  if(prev)$('[data-action=expand]',prev.el)?.focus({preventScroll:true});resizeDeck();
}
function drawPins(v){
  $$('.pin',v.plane).forEach(p=>p.remove());
  for(const [n,p] of (v.c.marks||[]).entries()){
    const b=document.createElement('button');b.className='pin';b.type='button';b.textContent=n+1;b.title=p.text;b.setAttribute('aria-label',`Anotação ${n+1}: ${p.text}`);b.style.left=p.x*100+'%';b.style.top=p.y*100+'%';b.onclick=()=>openMark(v.c,p.x,p.y,n);v.plane.append(b);
  }
}
function openMark(c,x,y,n=-1){
  const note=c.marks?.[n];openModal('Marcar detalhe',`${esc(c.title)} · ${Math.round(x*100)}% à direita, ${Math.round(y*100)}% abaixo do topo`,field('text','O que deve mudar neste ponto?',note?.text,'textarea')+'<p class="hint">O ponto é relativo à área visual, não a um elemento do código. A posição interna de uma página pode mudar.</p>',submitFooter('Salvar ponto',note?btn('drop-mark','Remover ponto','trash','danger'):''));
  const save=()=>{changed();$('#modal').close();ui.mark=false;drawPins(deck.tiles.get(c.id));layout()};
  if(note)$('[data-action=drop-mark]').onclick=()=>{c.marks.splice(n,1);save()};
  modalSubmit=f=>{const val=f.get('text').trim();if(!val)throw Error('Escreva a observação.');c.marks??=[];const pin={x,y,text:val,view:note?.view||$('.scale-label',deck.tiles.get(c.id).el).textContent};if(note)c.marks[n]=pin;else c.marks.push(pin);save()};
  $('#f-text').focus();
}
