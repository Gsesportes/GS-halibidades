/* Base e editores do Comparador GS 1.0, migrados para o modelo portátil 2.0. */
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const copy = o => JSON.parse(JSON.stringify(o));
const uid = p => p+'_'+(globalThis.crypto?.randomUUID?.() || Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,10));
const now = () => new Date().toISOString();
const lines = s => String(s||'').split('\n').map(s=>s.trim()).filter(Boolean);
const safeWeb = s => { try { const u=new URL(s); return !u.username&&!u.password&&['https:','http:'].includes(u.protocol)?u.href:''; } catch {return '';} };
const safeImage = s => /^data:image\/(png|jpeg|jpg|gif|webp|avif|svg\+xml);/i.test(s||'') ? s : safeWeb(s);
const ICONS={
 plus:'M12 5v14M5 12h14',chevron:'m9 5 7 7-7 7',left:'m15 5-7 7 7 7',search:'M21 21l-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
 lock:'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',edit:'m15 5 4 4M4 20l4-1L20 7a2.8 2.8 0 0 0-4-4L4 15z',download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
 upload:'M12 16V4m-5 5 5-5 5 5M4 16v5h16v-5',folder:'M3 7V4h6l2 3h10v13H3z',check:'m5 12 4 4L19 6',close:'m6 6 12 12M6 18 18 6',image:'M3 3h18v18H3zM3 16l6-6 6 6 3-3 3 3M15 7h.01',
 code:'m8 6-6 6 6 6m8-12 6 6-6 6M14 3l-4 18',cube:'m12 2 10 5v10l-10 5L2 17V7zM2 7l10 5 10-5M12 12v10',expand:'M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5',
 help:'M9.1 9a3 3 0 1 1 5 2.3c-1.3.8-2.1 1.4-2.1 3.2M12 18h.01M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0',menu:'M4 6h16M4 12h16M4 18h16',list:'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
 compare:'M3 4h7v16H3zM14 4h7v16h-7z',link:'m10 13 4-4M8 16l-2 2a3 3 0 0 1-4-4l5-5a3 3 0 0 1 4 0m2 6a3 3 0 0 0 4 0l5-5a3 3 0 0 0-4-4l-2 2',
 alert:'m12 3 10 18H2zM12 9v5m0 3h.01',copy:'M8 8h13v13H8zM16 8V3H3v13h5',reset:'M3 4v6h6M3 10a9 9 0 1 1 1 8',trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M9 10v7m6-7v7',
 target:'M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 12h.01',note:'M4 3h16v18H4zM8 7h8M8 11h8M8 15h5',spark:'m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z',clock:'M12 7v5l3 2M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0'
};
function icon(name){return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[name]||ICONS.note}"/></svg>`;}
function btn(action,label,ico='',cls='',extra=''){return `<button type="button" class="btn ${cls}" data-action="${action}" ${label?`aria-label="${esc(label)}"`:""} ${extra}>${ico?icon(ico):''}${label?`<span>${label}</span>`:''}</button>`;}
function iconBtn(action,label,ico,extra=''){return `<button type="button" class="btn ghost compact icon-btn" data-action="${action}" aria-label="${esc(label)}" title="${esc(label)}" ${extra}>${icon(ico)}</button>`;}
function field(name,label,value='',type='input',help='',full=false){return `<div class="field ${full?'full':''}"><label for="f-${name}">${label}</label>${type==='textarea'?`<textarea id="f-${name}" name="${name}">${esc(value)}</textarea>`:`<input id="f-${name}" name="${name}" value="${esc(value)}" ${type==='number'?'type="number" min="1" max="3840"':'type="text"'}>`}${help?`<small>${help}</small>`:''}</div>`;}
const defaultDecision = ()=>({mode:'pending',optionIds:[],includeReference:false,combination:'',notes:'',reviewedRevision:null,invalidated:false,at:null});
const defaultMedia = ()=>({type:'empty',content:'',caption:'',...DEFAULT_VIEWPORT});
// Arquivos schemaVersion 1 anteriores usavam estas dimensões quando ausentes.
// Materializá-las preserva o enquadramento já visto; criações novas são explícitas.
const LEGACY_VIEWPORT=Object.freeze({width:960,height:600});
const defaultCandidate = (reference=false)=>({id:uid(reference?'ref':'op'),title:reference?'Referência original':'Nova alternativa',version:'v1',source:'',summary:'',changes:[],preserved:[],rationale:'',benefits:[],tradeoffs:[],evidence:'',recommended:false,media:defaultMedia(),review:'pending',feedback:'',assessments:{}});
const defaultItem = ()=>({id:uid('subtema'),title:'Novo subtema',goal:'',constraints:'',criteria:[],rounds:[],favoriteId:null,revision:1,reference:defaultCandidate(true),options:[],decision:defaultDecision(),viewport:{...DEFAULT_VIEWPORT}});
function validate(raw){
 if(!raw||typeof raw!=='object'||raw.schemaVersion!==1||!Array.isArray(raw.themes)) throw Error('Formato inválido. Use um arquivo JSON exportado pelo Comparador GS, versão 1.');
 const data=copy(raw), seen=new Set();
 function checkId(o){if(!o||typeof o.id!=='string'||!/^[a-zA-Z0-9_.-]{1,96}$/.test(o.id)||['constructor','prototype','__proto__'].includes(o.id)||seen.has(o.id)) throw Error('Há identificadores inválidos ou repetidos no projeto.');seen.add(o.id);}
 const str=(v,def='')=>typeof v==='string'?v:def;
 const arr=v=>{if(v==null)return [];if(!Array.isArray(v)||v.some(x=>typeof x!=='string'))throw Error('Uma lista contém valores que não são texto.');return v;};
 const dim=(v,f)=>Number.isFinite(+v)&&+v>=200&&+v<=3840?Math.round(+v):f;
 function candidate(c,ref=false){checkId(c); const d=defaultCandidate(ref);for(const k of ['title','version','source','summary','rationale','evidence','feedback'])c[k]=str(c[k],d[k]);for(const k of ['changes','preserved','benefits','tradeoffs'])c[k]=arr(c[k]);c.recommended=c.recommended===true;c.review=['pending','liked','adjust','rejected','later'].includes(c.review)?c.review:'pending';
 c.assessments=Object.fromEntries(Object.entries(c.assessments||{}).filter(([k,v])=>['unknown','yes','partial','no'].includes(v)));
 if(!c.media||!['empty','html','image','url'].includes(c.media.type))throw Error('Uma prévia está com tipo de mídia inválido.');
 c.media={type:c.media.type,content:str(c.media.content),caption:str(c.media.caption),width:dim(c.media.width,LEGACY_VIEWPORT.width),height:dim(c.media.height,LEGACY_VIEWPORT.height)};
 if(c.media.type==='url'&&c.media.content&&!safeWeb(c.media.content))throw Error('Use endereço http ou https para a prévia por link.');
 if(c.media.type==='image'&&c.media.content&&!safeImage(c.media.content))throw Error('Uma imagem tem endereço ou formato inválido.');return c;}
 checkId(data);data.documentId=/^[a-zA-Z0-9_.-]{1,96}$/.test(data.documentId||'')?data.documentId:uid('arquivo');data.title=str(data.title,'Meu comparador');data.description=str(data.description);data.revision=Number.isInteger(data.revision)?Math.max(1,data.revision):1;data.updatedAt=str(data.updatedAt,now());data.demo=data.demo===true;
 if(data.themes.length>100)throw Error('O projeto excede 100 temas. Divida em arquivos menores.');
 let total=0;
 data.themes.forEach(t=>{checkId(t);t.title=str(t.title,'Tema');if(!Array.isArray(t.items))throw Error('Um tema está sem a lista de subtemas.');t.items.forEach(i=>{checkId(i);if(++total>1000)throw Error('Use até 1.000 subtemas por arquivo.');i.title=str(i.title,'Subtema');i.goal=str(i.goal);i.constraints=str(i.constraints);i.criteria=arr(i.criteria);i.revision=Number.isInteger(i.revision)?Math.max(1,i.revision):1;i.reference=candidate(i.reference,true);if(!Array.isArray(i.options)||i.options.length>100)throw Error('Cada subtema precisa de uma lista com até 100 alternativas.');i.options=i.options.map(c=>candidate(c));const d=Object.assign(defaultDecision(),i.decision||{});if(!['pending','reference','option','combine','later'].includes(d.mode))throw Error('Um estado de decisão é inválido.');d.optionIds=arr(d.optionIds);if(d.optionIds.some(id=>!i.options.some(o=>o.id===id)))throw Error('Uma decisão aponta para uma alternativa inexistente.');d.includeReference=!!d.includeReference;d.notes=str(d.notes);d.combination=str(d.combination);d.reviewedRevision=Number.isInteger(d.reviewedRevision)&&d.reviewedRevision>0?d.reviewedRevision:null;d.invalidated=!!d.invalidated;
 if(d.reviewedRevision>i.revision||['reference','option','combine'].includes(d.mode)&&d.reviewedRevision!==i.revision)d.invalidated=true;
 if(d.invalidated)d.reviewedRevision=null;
 if(d.mode==='option'&&d.optionIds.length!==1)throw Error('Uma escolha de alternativa precisa ter exatamente uma opção.');if(d.mode==='combine'&&(new Set(d.optionIds).size+(d.includeReference?1:0)<2||!d.combination.trim()))throw Error('Uma combinação precisa indicar pelo menos duas partes e explicar o que usar.');i.decision=d;normalizeReview(i);i.viewport={width:dim(i.viewport?.width,LEGACY_VIEWPORT.width),height:dim(i.viewport?.height,LEGACY_VIEWPORT.height)};});});assertHistoryBudget(data);return data;
}
function allItems(){return state.themes.flatMap(t=>t.items.map(i=>({theme:t,item:i})));}
function current(){return allItems().find(x=>x.item.id===ui.itemId)||null;}
function activeViewport(){const i=current()?.item;return ui.viewportByItem[i?.id]||i?.viewport||{...DEFAULT_VIEWPORT};}
function currentOption(){const i=current()?.item;if(!i||!i.options.length)return null;const id=ui.optionByItem[i.id];return i.options.find(o=>o.id===id)||i.options[0];}
function decisionText(i){const d=i.decision;if(d.mode==='option')return i.options.find(o=>o.id===d.optionIds[0])?.title||'Opção removida';if(d.mode==='combine')return [...(d.includeReference?['Referência']:[]),...d.optionIds.map(id=>i.options.find(o=>o.id===id)?.title)].join(' + ');return {pending:'Você ainda não escolheu',reference:i.reference.title,later:'Decisão para depois'}[d.mode];}
function toast(text){const el=$('#toast');el.textContent=text;el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,4200);}
function closeMenu(){$('#sidebar')?.classList.remove('open');$('#menu-backdrop')?.classList.remove('open');$('#menu-toggle')?.setAttribute('aria-expanded','false');}
function sourceLine(c){const link=safeWeb(c.source);return `<div class="source-row">${icon('link')}<span>Origem: ${link?`<a class="source-link" href="${esc(link)}" target="_blank" rel="noopener noreferrer">${esc(c.source)}</a>`:esc(c.source||'Não informada')}</span></div>`;}
function mediaLabel(m){return {empty:'Sem prévia',html:'HTML interativo',image:'Imagem',url:'Página externa · precisa de internet'}[m.type];}
function externalMediaLink(c){return c.media.type==='url'&&safeWeb(c.media.content)?`<a href="${esc(safeWeb(c.media.content))}" target="_blank" rel="noopener noreferrer" class="small">Abrir prévia na origem</a>`:'';}
function listText(values,empty='Não informado'){return values?.length?`<ul>${values.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:`<p class="empty-value">${empty}</p>`;}
function section(title,html,ico=''){return `<section class="analysis-section"><h3>${ico?icon(ico):''}${title}</h3>${html}</section>`;}
function openModal(title,subtitle,body,footer='',wide=false){const d=$('#modal');if(d.open)d.close();d.className=wide?'wide':'';modalDraft=null;modalSubmit=null;d.innerHTML=`<form id="dialog-form"><div class="modal-header"><div><h2 id="modal-title">${title}</h2>${subtitle?`<p>${subtitle}</p>`:''}</div>${iconBtn('close-modal','Fechar janela','close')}</div><div class="modal-body">${body}<p class="error-msg" id="modal-error" role="alert" hidden></p></div><div class="modal-footer">${footer||btn('close-modal','Fechar')}</div></form>`;d.showModal();}
function modalError(message){$('#modal-error').textContent=message;$('#modal-error').hidden=false;$('#modal-error').scrollIntoView({block:'nearest'});}
function submitFooter(label='Salvar alterações',left=''){return `${left?`<span class="spacer">${left}</span>`:''}${btn('close-modal','Cancelar')}<button class="btn primary" type="submit">${icon('check')}<span>${label}</span></button>`;}
// Trocas do projeto só aparecem na interface depois de atual+anterior gravados.
async function commitLocalDocument(next,previous){
 if(locked)throw Error('Aguarde a gravação em andamento.');
 locked=true;
 const controls=$$('button,input,textarea,select',$('#modal')).filter(el=>!el.disabled);
 controls.forEach(el=>el.disabled=true);
 try{await store.advance(next,previous)}finally{locked=false;controls.forEach(el=>el.disabled=false)}
}
function editProject(newProject=false){
 openModal(newProject?'Novo projeto':'Dados do projeto',newProject?'Comece com a mesma estrutura e os seus próprios conteúdos.':'O título aparece no arquivo e nas exportações.',`<div class="form-grid">${field('title','Nome do projeto',newProject?'':state.title,'input','Ex.: Cartazes de uma oficina ou personagens de um jogo.',true)}${field('description','Contexto geral',newProject?'':state.description,'textarea','Qual é o objetivo deste conjunto de comparações?',true)}</div>${newProject?'<div class="notice">Para continuar usando o projeto atual depois, baixe o HTML antes de começar outro.</div>':''}`,submitFooter(newProject?'Criar projeto':'Salvar',newProject?btn('export-html','Baixar projeto atual','download','ghost compact'):''));
 modalSubmit=async f=>{
  const title=String(f.get('title')).trim();if(!title)throw Error('Dê um nome ao projeto.');
  if(newProject){
   const item=defaultItem();item.title='Primeira comparação';
   const next=validate({schemaVersion:1,templateVersion:'2.0',id:uid('projeto'),documentId:embedded.documentId,title,description:String(f.get('description')),revision:1,updatedAt:now(),demo:false,themes:[{id:uid('tema'),title:'Meu primeiro tema',items:[item]}]});
   await commitLocalDocument(next,copy(state));state=next;dirtyExport=true;storageOK=true;writing++;lastSave='Rascunho salvo neste navegador';resetProjectUI();ui.search='';
  }else{
   const description=String(f.get('description'));
   if(state.title===title&&state.description===description){$('#modal').close();return}
   state.title=title;state.description=description;changed();
  }
  $('#modal').close();renderShell();toast(newProject?'Projeto criado. Adicione a sua referência.':'Dados atualizados.');
 };
}
function editTheme(id=null){const theme=state.themes.find(t=>t.id===id);openModal(theme?'Editar tema':'Adicionar tema','Agrupe comparações relacionadas. Cada tema pode ter vários subtemas.',field('title','Nome do tema',theme?.title||'','input','Ex.: Interface, Personagens, Câmera ou Identidade visual.',true),submitFooter(theme?'Salvar tema':'Criar tema',theme&&!theme.items.length?btn('delete-theme','Excluir tema vazio','trash','ghost compact danger',`data-id="${esc(theme.id)}"`):''));modalSubmit=f=>{const title=String(f.get('title')).trim();if(!title)throw Error('Informe o nome do tema.');if(theme)theme.title=title;else{const item=defaultItem();item.title='Primeira comparação';const t={id:uid('tema'),title,items:[item]};state.themes.push(t);ui.itemId=item.id;ui.page='compare';}changed();$('#modal').close();renderNav();renderView();};}
function editItem(themeId=null){const existing=themeId?null:current()?.item,theme=themeId?state.themes.find(t=>t.id===themeId):current()?.theme;if(!theme)return;const i=existing||defaultItem();openModal(existing?'Organizar subtema':'Adicionar subtema','Cada subtema concentra uma decisão, uma referência e suas alternativas.',`<div class="form-grid">${field('title','Nome do subtema',existing?i.title:'','input','Ex.: Navegação lateral, Proporção do veículo ou Cores.',true)}${field('navTitle','Rótulo curto no menu',i.navTitle||'')}<div class="field"><label for="initial-mode">Modo inicial</label><select id="initial-mode" name="preferredMode">${selectOptions({auto:'Automático',...modes},i.preferredMode||'auto')}</select></div>${field('goal','O que observar?',i.goal,'textarea','Oriente a comparação em uma frase.',true)}${field('constraints','Limites: manter / pode mudar',i.constraints,'textarea','Ex.: manter conteúdo, botões e identidade; mudar apenas a organização.',true)}${field('criteria','Critérios comuns',i.criteria.join('\n'),'textarea','Um por linha. Ex.: legibilidade, fidelidade à referência, facilidade de uso.',true)}${field('width','Largura interna das prévias',i.viewport.width,'number','Entre 200 e 3.840 pixels.')}${field('height','Altura interna das prévias',i.viewport.height,'number','O mesmo tamanho será usado nas duas colunas.')}</div>`,submitFooter(existing?'Salvar subtema':'Criar subtema',existing?btn('duplicate-item','Duplicar','copy','ghost compact'):''),true);modalSubmit=f=>{
 const title=String(f.get('title')).trim();if(!title)throw Error('Informe o nome do subtema.');
 const w=Number(f.get('width')),h=Number(f.get('height'));if(!Number.isFinite(w)||!Number.isFinite(h)||w<200||w>3840||h<200||h>3840)throw Error('Use largura e altura de 200 a 3.840 pixels.');
 const previous=state,next=copy(state),targetTheme=next.themes.find(t=>t.id===theme.id),target=existing?targetTheme.items.find(q=>q.id===i.id):copy(i);
 Object.assign(target,{title,navTitle:String(f.get('navTitle')||'').trim(),preferredMode:String(f.get('preferredMode')||'auto'),goal:String(f.get('goal')),constraints:String(f.get('constraints')),criteria:lines(f.get('criteria')),viewport:{width:w,height:h}});
 if(existing&&equal(target,i)){$('#modal').close();toast('Nenhuma alteração no subtema.');return}
 if(existing)target.revision++;else targetTheme.items.push(target);
 state=validate(mergeDocumentReview(previous,next));
 if(!existing){ui.itemId=target.id;ui.page='compare'}
 delete ui.viewportByItem[target.id];delete ui.modes[target.id];changed();$('#modal').close();renderNav();renderView();
 };}

function editCandidate(reference=false,isNew=false,roundId=null){
 const i=current()?.item;if(!i)return;const original=reference?i.reference:isNew?defaultCandidate():currentOption();if(!original)return;const d=copy(original);
 const typeOptions=[['empty','Sem prévia por enquanto'],['image','Imagem'],['html','HTML — tela ou prévia 3D'],['url','Link de página / prévia externa']];
 openModal(reference?'Editar referência':isNew?'Adicionar alternativa':'Editar alternativa',reference?'A referência só muda por esta edição explícita.':'Preencha a proposta e explique as diferenças com o mesmo cuidado das outras opções.',`<div class="form-grid">${field('title','Título',isNew?'':d.title)}${field('version','Versão / identificação',d.version)}${field('summary',reference?'Descrição da referência':'Qual é a proposta?',d.summary,'textarea','',true)}${field('source','Origem / endereço da fonte',d.source,'input','Identifique o arquivo, autor, referência ou link. Pode ser texto.',true)}</div><section class="form-section"><h3>Conteúdo visual</h3><div class="field"><label for="nature">Natureza da prévia</label><select id="nature" name="nature">${selectOptions(natures,d.nature||'auto')}</select></div><div class="field"><label for="f-media-type">Tipo de prévia</label><select id="f-media-type" name="mediaType">${typeOptions.map(([v,l])=>`<option value="${v}" ${d.media.type===v?'selected':''}>${l}</option>`).join('')}</select></div><div class="media-content-editor" id="media-content-editor"></div><div class="form-grid" style="margin-top:16px">${field('caption','Legenda curta da prévia',d.media.caption,'input','Ex.: modelo 3D interativo · arraste para girar.',true)}</div></section>${reference?'':`<section class="form-section"><h3>Explicação da alternativa</h3><div class="form-grid">${field('changes','O que mudou em relação ao original',d.changes.join('\n'),'textarea','Uma diferença concreta por linha.')}${field('preserved','O que foi preservado',d.preserved.join('\n'),'textarea','Uma característica por linha.')}${field('rationale','Por que o agente propõe isso',d.rationale,'textarea','Explique a relação entre a mudança e o objetivo.',true)}${field('benefits','Benefícios esperados',d.benefits.join('\n'),'textarea','Um por linha. Identifique hipóteses.')}${field('tradeoffs','Limitações e dúvidas',d.tradeoffs.join('\n'),'textarea','O que se perde, precisa de teste ou ainda não se sabe.')}${field('evidence','Evidências / verificações realizadas',d.evidence,'textarea','Diferencie observado, hipótese e não verificado.',true)}</div><label class="check-label" style="margin-top:18px"><input type="checkbox" name="recommended" ${d.recommended?'checked':''}><span>Marcar como sugestão do agente. Isso não decide pelo usuário.</span></label></section>`}`,submitFooter(isNew?'Adicionar alternativa':'Salvar alterações'),true);
 modalDraft={candidate:d,reference,isNew,mediaType:d.media.type,mediaCache:{[d.media.type]:copy(d.media)}};renderMediaEditor();
 modalSubmit=f=>{const title=String(f.get('title')).trim();if(!title)throw Error('Informe um título.');const mtype=String(f.get('mediaType'));let content=mtype==='image'?modalDraft.candidate.media.content:mtype==='empty'?'':String(f.get('mediaContent')||'').trim();
 if(mtype==='image'){const url=String(f.get('imageUrl')||'').trim();if(url)content=url;if(content&&!safeImage(content))throw Error('Escolha uma imagem ou informe um endereço http/https válido.');}
 if(mtype==='url'&&!safeWeb(content))throw Error('Informe o endereço completo começando com https:// ou http://.');
 if(mtype==='html'&&!content.trim())throw Error('Cole um HTML completo ou importe um arquivo .html.');
 if(mtype==='image'&&!content)throw Error('Escolha um arquivo de imagem ou informe seu endereço.');
 Object.assign(d,{title,nature:String(f.get('nature')),version:String(f.get('version')).trim(),summary:String(f.get('summary')),source:String(f.get('source')),media:{type:mtype,content,caption:String(f.get('caption')),width:i.viewport.width,height:i.viewport.height}});
 if(!reference){for(const k of ['changes','preserved','benefits','tradeoffs'])d[k]=lines(f.get(k));for(const k of ['rationale','evidence'])d[k]=String(f.get(k));d.recommended=f.get('recommended')==='on';}
 if(isNew&&i.options.length>=100)throw Error('Limite de 100 alternativas por pergunta.');
 if(!isNew&&!roundId&&equal(d,original)){$('#modal').close();toast('Nenhuma alteração na alternativa.');return}
 if(!isNew&&(d.media.content!==original.media.content||d.media.type!==original.media.type))delete d.parts;
 const previous=state,next=copy(state),target=next.themes.flatMap(t=>t.items).find(q=>q.id===i.id);
 if(roundId){d.roundId=roundId;bindResponse(target,roundId,[d])}
 if(reference)target.reference=d;else if(isNew)target.options.push(d);else target.options[target.options.findIndex(x=>x.id===d.id)]=d;
 target.revision++;
 state=validate(mergeDocumentReview(previous,next));
 ui.optionByItem[i.id]=reference?currentOption()?.id:d.id;changed();$('#modal').close();renderNav();renderView();toast(reference?'Referência atualizada explicitamente.':'Alternativa salva.');};
}

function captureMediaDraft(){
 if(!modalDraft)return;const t=modalDraft.mediaType,m=copy(modalDraft.candidate.media);m.type=t;if(t==='html'||t==='url')m.content=$('#f-media-content')?.value||'';if(t==='image'){const url=$('#f-image-url')?.value.trim();if(url)m.content=url;}modalDraft.mediaCache[t]=m;
}
function renderMediaEditor(){
 if(!modalDraft)return;const t=$('#f-media-type').value,m=modalDraft.mediaCache[t]||{...defaultMedia(),type:t};modalDraft.candidate.media=m;modalDraft.mediaType=t;
 const upload=(accept,label)=>`<div class="upload-zone" id="drop-zone"><p>Escolha um arquivo ou arraste para esta área.<br><span class="tiny-note" id="loaded-filename">${m.content?'Há conteúdo preenchido.':''}</span></p><label class="btn" for="media-file">${icon('upload')}${label}</label><input id="media-file" type="file" accept="${accept}" hidden></div>`;
 $('#media-content-editor').innerHTML=t==='image'?`${upload('image/png,image/jpeg,image/webp,image/gif,image/svg+xml,image/avif','Escolher imagem')}<div class="field" style="margin-top:12px"><label for="f-image-url">Ou endereço da imagem</label><input id="f-image-url" name="imageUrl" type="text" value="${esc(safeWeb(m.content)||'')}" placeholder="https://…"><small>Arquivos escolhidos ficam incorporados. Imagens por link dependem da internet.</small></div>`:t==='html'?`${upload('.html,.htm,text/html','Importar HTML')}<div class="field" style="margin-top:12px"><label for="f-media-content">Código HTML completo</label><textarea id="f-media-content" class="code" name="mediaContent" spellcheck="false">${esc(m.type==='html'?m.content:'')}</textarea><small>Pode incluir estilos, scripts e uma cena 3D. Use HTML autocontido: recursos externos não são incorporados; a prévia local restringe a rede.</small></div>`:t==='url'?`<div class="field"><label for="f-media-content">Endereço da prévia</label><input id="f-media-content" name="mediaContent" value="${esc(m.type==='url'?m.content:'')}" placeholder="https://…"><small>Alguns sites bloqueiam exibição dentro de outra página. Nesses casos, use HTML próprio ou uma captura de tela.</small></div>`:'<p class="tiny-note">Você pode preencher a descrição agora e adicionar uma prévia depois.</p>';
 const drop=$('#drop-zone');if(drop){drop.addEventListener('dragover',e=>{e.preventDefault();drop.classList.add('drag-over');});drop.addEventListener('dragleave',()=>drop.classList.remove('drag-over'));drop.addEventListener('drop',e=>{e.preventDefault();drop.classList.remove('drag-over');if(e.dataTransfer.files[0])loadMediaFile(e.dataTransfer.files[0]);});}
}
async function loadMediaFile(file){
 const draft=modalDraft;if(!draft)return;const t=$('#f-media-type').value;
 try{
  if(file.size>16*1024*1024)throw Error('Use arquivos de até 16 MB. Para cenas maiores, incorpore uma versão otimizada ou use um link.');
  let content='';
  if(t==='html'){if(!/\.html?$/i.test(file.name)&&file.type!=='text/html')throw Error('Escolha um arquivo HTML.');content=await file.text();}
  else if(t==='image'){if(!/^image\/(png|jpeg|webp|gif|svg\+xml|avif)$/.test(file.type))throw Error('Use PNG, JPG, WebP, GIF, SVG ou AVIF.');content=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(Error('Falha ao ler imagem.'));r.readAsDataURL(file);});}
  else return;
  if(modalDraft!==draft)return;
  draft.mediaCache[t]={...(draft.mediaCache[t]||defaultMedia()),type:t,content};
  if($('#f-media-type').value!==t)return;
  draft.candidate.media=draft.mediaCache[t];if(t==='html')$('#f-media-content').value=content;else $('#f-image-url').value='';
  $('#loaded-filename').textContent='Carregado: '+file.name;$('#modal-error').hidden=true;
 }catch(err){if(modalDraft===draft)modalError(err.message);}
}
function download(name,content,type='application/octet-stream'){const blob=new Blob([content],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);}
function slug(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,80)||'Comparador';}
function htmlSnapshot(){const snap=copy(state);delete snap.hostDraft;snap.documentId=uid('arquivo');snap.exportedAt=now();const json=JSON.stringify(snap,null,2).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026');const block='<!-- COMPARADOR:DADOS:INICIO -->\n<script id="comparison-data" type="application/json">\n'+json+'\n<'+ '/script>\n<!-- COMPARADOR:DADOS:FIM -->';return SHELL.replace(/<!-- COMPARADOR:DADOS:INICIO -->[\s\S]*?<!-- COMPARADOR:DADOS:FIM -->/,()=>block);}
function exportHtml(){persist();download(slug(state.title)+'.html',htmlSnapshot(),'text/html;charset=utf-8');dirtyExport=false;toast('Download do HTML iniciado, com conteúdo e escolhas.');}
function exportData(){persist();download(slug(state.title)+'-dados.json',JSON.stringify(state,null,2),'application/json;charset=utf-8');toast('Download dos dados iniciado.');}
