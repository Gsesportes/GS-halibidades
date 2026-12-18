import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {createReceiptDurability} from './durability.js';
import {mergeDocumentReview} from './updates.js';

function storageFixture(){
  const session={id:'session',header:{id:'session',title:'Conversa'},inheritedEventCount:0};
  const receipt={sessionId:'session',reviewId:'project',requestId:'review_1',round:1,packet:{value:'aprovado'}};
  const storedHeader=structuredClone(session.header);
  const events=[{type:'command/run',seq:0,data:{}},{type:'command/done',seq:1,data:{receipt:structuredClone(receipt)}}];
  const writer={access:'write',id:session.id,header:session.header,inheritedEventCount:0,state:{cursor:2,materialized:true}};
  let reads=0,flushes=0,leases=0;
  let backend={name:'session-persistence-jsonl',identity:Symbol(),tracker:{writers:new Map([[session.id,writer]])},
    async requireStoredLog(){reads++;return {meta:structuredClone(storedHeader),inheritedEventCount:0,events:structuredClone(events),recoveredTail:[]}},
    async stat(){return {header:storedHeader,location:{kind:'jsonl',path:'/tmp/session.jsonl'}}},
    async acquireLease(){leases++;return {async release(){}}}};
  const projection={init:()=>({conflicts:{},byRequest:{},receipts:{}}),apply(s,e){if(e.type==='command/done'&&e.data.receipt){const r=e.data.receipt;s.byRequest[r.requestId]=r.requestId;s.receipts[r.requestId]=r}return s}};
  const durability=createReceiptDurability({get:()=>backend,sessions:{async flush(){flushes++;return true}}},projection);
  return {session,receipt,writer,events,storedHeader,durability,counts:()=>({reads,flushes,leases}),get backend(){return backend},replaceBackend(next){backend=next}};
}

test('Reabertura reutiliza somente a prova positiva do mesmo prefixo committed',async()=>{
  const f=storageFixture();
  for(let n=0;n<10;n++)assert(await f.durability.verify(f.session,structuredClone(f.receipt)));
  assert.equal(f.counts().reads,1,'Dez consultas iguais não devem reler o log dez vezes');
  assert.equal(f.counts().flushes,0,'Abrir/consultar não deve gravar');
  f.events.push({type:'message',seq:2,data:{text:'novo'}});f.writer.state.cursor=3;
  assert(await f.durability.verify(f.session,f.receipt));assert.equal(f.counts().reads,2);
  f.writer.state.cursor=1;assert.equal(await f.durability.verify(f.session,f.receipt),false);
  f.writer.state.cursor=3;assert(await f.durability.verify(f.session,f.receipt));assert.equal(f.counts().reads,4);
});

test('Cache não aceita recibo alterado, falhas, abortos ou commit sem nova leitura',async()=>{
  const f=storageFixture();assert(await f.durability.verify(f.session,f.receipt));
  const changed=structuredClone(f.receipt);changed.packet.value='outro';
  assert.equal(await f.durability.verify(f.session,changed),false);assert.equal(await f.durability.verify(f.session,changed),false);
  assert.equal(f.counts().reads,3,'Falhas não são memorizadas');
  const a=new AbortController();a.abort();assert.equal(await f.durability.verify(f.session,f.receipt,{signal:a.signal}),false);
  assert(await f.durability.verify(f.session,f.receipt,{commit:true}));
  assert.deepEqual(f.counts(),{reads:4,flushes:1,leases:0});
});

test('Header mutado, troca de writer/backend e fechamento invalidam a prova',async()=>{
  const f=storageFixture();assert(await f.durability.verify(f.session,f.receipt));
  f.session.header.title='modificado';assert.equal(await f.durability.verify(f.session,f.receipt),false);
  f.session.header.title='Conversa';assert(await f.durability.verify(f.session,f.receipt));assert.equal(f.counts().reads,3);
  const next={...f.writer,state:{...f.writer.state}};f.backend.tracker.writers.set(f.session.id,next);
  assert(await f.durability.verify(f.session,f.receipt));assert.equal(f.counts().reads,4);
  f.replaceBackend({...f.backend});assert(await f.durability.verify(f.session,f.receipt));assert.equal(f.counts().reads,5);
  next.closing=true;assert.equal(await f.durability.verify(f.session,f.receipt),false);delete next.closing;
  assert(await f.durability.verify(f.session,f.receipt));assert.equal(f.counts().reads,6);
});

test('Conversas frias continuam relendo sob lease, sem cache de autoridade',async()=>{
  const f=storageFixture();f.backend.tracker.writers.delete(f.session.id);
  assert(await f.durability.verify(f.session,f.receipt));assert(await f.durability.verify(f.session,f.receipt));
  assert.deepEqual(f.counts(),{reads:2,flushes:0,leases:2});
});

test('Leitura em andamento não é compartilhada com um cursor committed mais novo',async()=>{
  const f=storageFixture(),read=f.backend.requireStoredLog;let release,first=true;
  f.backend.requireStoredLog=async()=>{const result=await read();if(first){first=false;await new Promise(r=>release=r)}return result};
  const earlier=f.durability.verify(f.session,f.receipt);
  await new Promise(resolve=>setImmediate(resolve));
  const changed=structuredClone(f.receipt);changed.packet.value='modificado';
  f.events.push({type:'command/done',seq:2,data:{receipt:changed}});f.writer.state.cursor=3;
  assert.equal(await f.durability.verify(f.session,f.receipt),false);
  release();assert.equal(await earlier,true,'A primeira leitura testemunhou apenas o prefixo anterior');
  assert.equal(await f.durability.verify(f.session,f.receipt),false,'O prefixo antigo não pode entrar no cache como novo');
  assert.equal(f.counts().reads,3);
});

function sideHarness(){
  let cursor=0;const values=[],effects=[];
  const React={useState(init){const n=cursor++;if(!(n in values))values[n]=init;return [values[n],v=>values[n]=typeof v==='function'?v(values[n]):v]},useCallback:fn=>fn,useEffect:fn=>effects.push(fn)};
  const c={React,h:(tag,props,...children)=>({tag,props,children}),validKey:v=>typeof v==='string'&&!!v,wireId:v=>typeof v==='string'&&!!v};
  runInNewContext(readFileSync(new URL('./sidebar.js',import.meta.url),'utf8')+'\nthis.render=ComparisonTab;this.Local=LocalWorkspace;this.Linked=LinkedReview;',c);
  return {render(navigation,sessionId='session'){cursor=0;const v=c.render({sessionId,useTabInfo:()=>({tab:{navigation}}),call:()=>{}});return {v,local:v.children.filter(x=>x?.tag===c.Local),linked:v.children.filter(x=>x?.tag===c.Linked)}},flush(){while(effects.length)effects.shift()()}};
}

test('Aba linked inicial não monta segundo comparador; área local visitada conserva controles para suspensão das prévias',()=>{
  const h=sideHarness(),linked={params:{project:'project',id:'card',seq:3}};
  let x=h.render(linked);assert.equal(x.local.length,0);assert.equal(x.linked.length,1);h.flush();
  x=h.render(null);assert.equal(x.local.length,1);assert.equal(x.local[0].props.hidden,false);h.flush();
  x=h.render(linked);assert.equal(x.local.length,1);assert.equal(x.local[0].props.hidden,true);h.flush();
  x=h.render(linked,'another-session');assert.equal(x.local.length,0,'Não inicializar local de outra conversa enquanto oculto');
});

test('Área manual comunica visibilidade no handshake e encaminha avanço atômico pelo canal validado',async()=>{
  const published=[],advances=[],listeners=new Map(),frameListeners=new Map();let removed=false;
  const frame={contentWindow:{postMessage:m=>published.push(m)},setAttribute(){},addEventListener:(n,f)=>frameListeners.set(n,f),removeEventListener:n=>frameListeners.delete(n),remove(){removed=true}};
  const store={async read(){return null},async write(){},async advance(next,previous){advances.push([next,previous])}};
  const env={React:{},h:()=>{},node:()=>frame,draftStore:()=>store,panelSource:()=>'<html></html>',starter:{documentId:'manual'},window:{addEventListener:(n,f)=>listeners.set(n,f),removeEventListener:n=>listeners.delete(n)}};
  runInNewContext(readFileSync(new URL('./sidebar.js',import.meta.url),'utf8')+'\nthis.mount=mountWorkspace;',env);
  const dispose=env.mount({append(){}},'session',{hidden:true});
  frameListeners.get('load')();assert.equal(published.at(-1).visible,false);
  const receive=listeners.get('message');
  await receive({source:{},origin:'null',data:{gs:'workspace-ready'},ports:[]});assert.equal(published.length,1);
  await receive({source:frame.contentWindow,origin:'null',data:{gs:'workspace-ready'},ports:[]});assert.equal(published.length,2);assert.equal(published.at(-1).visible,false);
  dispose.setHidden(false);assert.equal(published.at(-1).visible,true);
  const doc={documentId:'manual',schemaVersion:1,themes:[]},previous={...doc,revision:1},replies=[];
  await receive({source:frame.contentWindow,origin:'null',data:{gs:'local-project-v1',op:'advance',suffix:'',doc,previous},ports:[{postMessage:m=>replies.push(m),close(){}}]});
  assert.equal(advances.length,1);assert.equal(advances[0][0],doc);assert.equal(advances[0][1],previous);assert.equal(replies[0].ok,true);
  await receive({source:frame.contentWindow,origin:'null',data:{gs:'local-project-v1',op:'advance',suffix:'',doc,previous:{...previous,documentId:'other'}},ports:[{postMessage:m=>replies.push(m),close(){}}]});
  assert.equal(advances.length,1);assert.equal(replies.at(-1).ok,false);
  dispose();dispose.setHidden(true);assert.equal(removed,true);assert.equal(listeners.size,0);assert.equal(frameListeners.size,0);assert.equal(published.length,3);
});

class Element{
  constructor(tag){this.tag=tag;this.children=[];this.style={};this.attrs={};this.hidden=false;this.open=false;this.parent=null}
  append(...els){for(const el of els){el.remove();el.parent=this;this.children.push(el)}}
  setAttribute(k,v){this.attrs[k]=v}
  remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this);this.parent=null}
  get isConnected(){return this.tag==='body'||!!this.parent?.isConnected}
  showModal(){this.open=true}
  close(){this.open=false}
  focus(){}
}
function clientHarness({saved=null,legacy=null,read=null}={}){
  const body=new Element('body'),head=new Element('head');let reads=0,legacyReads=0;const listeners=new Set(),writes=[],writeSuffixes=[],advances=[],readSignals=[];
  function createElement(tag){
    const el=new Element(tag);
    if(tag==='iframe')el.contentWindow={postMessage(m){if(m.gs==='flush')queueMicrotask(()=>{for(const receive of listeners)receive({source:el.contentWindow,data:{gs:'flushed'}})})}};
    return el;
  }
  const env={React:{createElement:()=>{}},PACKAGE:'test',invocation:{parameters:[]},template:'<html><head></head><body>__GS_DATA__</body></html>',fill:'',panelCSS:'',
    document:{body,head,createElement},window:{addEventListener:(name,fn)=>listeners.add(fn),removeEventListener:(name,fn)=>listeners.delete(fn)},
    draftStore:()=>({async read(suffix='',signal){reads++;readSignals.push(signal);return read?read(suffix,signal):saved},async write(doc,suffix=''){writes.push(doc);writeSuffixes.push(suffix)},async advance(doc,previous){advances.push([doc,previous]);writes.push(previous,doc);writeSuffixes.push(':anterior','')}}),findLinkedLegacy:async request=>{legacyReads++;assert.equal(request.sessionId,'session');assert.equal(request.project,'project');return legacy},confirmationView:()=>({confirm:Object.assign(new Element('section'),{hidden:true}),back:new Element('button'),submit:new Element('button')}),
    setTimeout,clearTimeout,AbortController,AbortSignal,mergeDocumentReview,validKey:()=>true,wireId:()=>true};
  runInNewContext(readFileSync(new URL('./client-entry.js',import.meta.url),'utf8')+'\nthis.open=openPanel;this.selectDraft=selectLinkedDraft;this.draftKey=linkedDraftKey;this.envelope=draftEnvelope;',env);
  return {env,body,reads:()=>reads,legacyReads:()=>legacyReads,writes,writeSuffixes,advances,readSignals,listeners};
}
const nextTask=()=>new Promise(resolve=>setImmediate(resolve));

test('Estrutura da comparação aparece antes da resposta remota, sem carregar iframe em espera',async()=>{
  const f=clientHarness(),abort=new AbortController();let resolve;
  const remote=new Promise(r=>resolve=r);
  const pending=f.env.open({sessionId:'session',card:{id:'card',seq:3,project:{id:'project',title:'Teste'}}},()=>remote,abort.signal);
  assert.equal(f.body.children[0].tag,'dialog');assert.equal(f.body.children[0].open,true);
  assert.equal(f.body.children[0].children.some(x=>x.tag==='iframe'),false);
  assert.equal(f.reads(),0);
  resolve({ok:true,round:0,doc:{id:'project',documentId:'project',title:'Teste',themes:[]}});await pending;
  assert.equal(f.body.children[0].children.filter(x=>x.tag==='iframe').length,1);assert.equal(f.reads(),1);assert.equal(f.legacyReads(),1,'Primeira abertura procura também o projeto nas chaves antigas');
  abort.abort();await nextTask();assert.equal(f.body.children.length,0);assert.equal(f.listeners.size,0);
});

test('Fechar durante a abertura não monta uma prévia atrasada nem perde controles',async()=>{
  const f=clientHarness();let resolve;const pending=f.env.open({sessionId:'session',card:{id:'card',seq:3,project:{id:'project'}}},()=>new Promise(r=>resolve=r),new AbortController().signal);
  await nextTask();
  f.body.children[0].children[0].children[1].onclick();assert.equal(f.body.children.length,0);
  resolve({ok:true,round:0,doc:{id:'project',title:'Teste'}});await pending;assert.equal(f.body.children.length,0);assert.equal(f.legacyReads(),0);assert.equal(f.writes.length,0);
});

test('Abertura inicia leitura remota e rascunho em paralelo, mas só monta depois das duas confirmações',async()=>{
  let releaseLocal,releaseRemote,remoteSignal;
  const f=clientHarness({read:()=>new Promise(resolve=>releaseLocal=resolve)}),abort=new AbortController();
  const pending=f.env.open({sessionId:'session',card:{id:'card',seq:3,project:{id:'project'}}},(request,signal)=>{remoteSignal=signal;return new Promise(resolve=>releaseRemote=resolve)},abort.signal);
  await nextTask();assert.equal(typeof releaseLocal,'function','A leitura local não deve esperar o remoto');assert.equal(typeof releaseRemote,'function');assert.equal(f.readSignals[0],remoteSignal);
  releaseLocal(null);await nextTask();assert.equal(f.body.children[0].children.some(el=>el.tag==='iframe'),false,'O rascunho local não autoriza montar sem o Host');
  releaseRemote({ok:true,round:0,doc:{id:'project',documentId:'project',title:'Teste',themes:[]}});await pending;
  assert.equal(f.body.children[0].children.filter(el=>el.tag==='iframe').length,1);
  abort.abort();await nextTask();assert.equal(f.body.children.length,0);
});

test('Fechar a abertura aborta o sinal compartilhado pelas duas leituras pendentes',async()=>{
  const signals=[];
  const pendingRead=signal=>{signals.push(signal);return new Promise((resolve,reject)=>signal.addEventListener('abort',()=>reject(Error('Leitura cancelada')),{once:true}))};
  const f=clientHarness({read:(_,signal)=>pendingRead(signal)});
  const pending=f.env.open({sessionId:'session',card:{id:'card',seq:3,project:{id:'project'}}},(_,signal)=>pendingRead(signal),new AbortController().signal);
  await nextTask();assert.equal(signals.length,2);
  f.body.children[0].children[0].children[1].onclick();await pending;
  assert(signals.every(signal=>signal.aborted));assert.equal(f.body.children.length,0);assert.equal(f.writes.length,0);
});

function projectDoc(){
  const candidate=id=>({id,title:id,media:{type:'html',content:'<p>'+id+'</p>'},review:'pending',feedback:'',marks:[],assessments:{}});
  const question=id=>({id,title:id,goal:'Escolher',criteria:['Clareza'],revision:1,reference:candidate(id+'_ref'),options:[candidate(id+'_a')],favoriteId:null,rounds:[],viewport:{width:960,height:600},decision:{mode:'pending',optionIds:[],includeReference:false,combination:'',notes:'',reviewedRevision:null}});
  const doc={schemaVersion:1,id:'project',documentId:'project',revision:1,title:'Projeto',updatedAt:'2026-12-18T12:00:00.000Z',themes:[{id:'theme',title:'Telas',items:[question('first'),question('second')]}]};
  Object.assign(doc.themes[0].items[0].decision,{mode:'option',optionIds:['first_a'],reviewedRevision:1});
  doc.themes[0].items[1].options[0].feedback='Manter este detalhe';return doc;
}

test('Chave estável e nova base preservam aprovações/notas sem devolver conteúdo antigo',()=>{
  const f=clientHarness(),req={sessionId:'session',project:'project',cardId:'card1',seq:5},nextReq={...req,cardId:'card2',seq:9};
  const old=projectDoc(),next=structuredClone(old);next.revision=2;
  const q=next.themes[0].items[1];q.revision++;q.options.push({id:'second_b',title:'Combinação',media:{type:'html',content:'<b>Nova</b>'}});q.options[0].feedback='';
  const saved=f.env.envelope(old,req,1),before=JSON.stringify(saved);
  assert.equal(f.env.draftKey(req),f.env.draftKey(nextReq));
  const result=f.env.selectDraft(saved,{round:1,doc:next},nextReq);
  assert.equal(result.doc.themes[0].items.length,2);assert.equal(result.doc.themes[0].items[1].options.length,2);
  assert.equal(result.doc.themes[0].items[1].options[1].media.content,'<b>Nova</b>');
  assert.equal(result.doc.themes[0].items[0].decision.mode,'option');assert.equal(result.doc.themes[0].items[0].decision.reviewedRevision,1);
  assert.equal(result.doc.themes[0].items[1].options[0].feedback,'Manter este detalhe');assert.equal(JSON.stringify(saved),before);
});

test('Recibo humano mais novo prevalece com cópia antiga recuperável; bases antigas são recusadas',()=>{
  const f=clientHarness(),req={sessionId:'session',project:'project',cardId:'card1',seq:5};
  const old=projectDoc(),saved=f.env.envelope(old,req,1),next=structuredClone(old);next.themes[0].items[0].decision.mode='reference';
  const result=f.env.selectDraft(saved,{round:2,doc:next},req);
  assert.equal(result.doc,next);assert.equal(result.previous,saved);
  for(const bad of [{...saved,seq:7},{...saved,seq:-1},{...saved,round:3},{...saved,cardId:'different'},{...saved,doc:{...old,id:'other'}}]){
    assert.throws(()=>f.env.selectDraft(bad,{round:2,doc:next},req),/preservad/);
  }
});

test('Primeira abertura no cartão novo recupera legado do cartão anterior e cria chave estável',async()=>{
  const previous=projectDoc(),legacy={format:'gs-draft/3',sessionId:'session',project:'project',cardId:'old-card',seq:5,round:1,doc:previous};
  const next=structuredClone(previous);next.revision=2;next.themes[0].items[1].revision++;
  next.themes[0].items[1].options[0].feedback='';next.themes[0].items[1].options.push({id:'new-option',title:'Nova combinação',media:{type:'html',content:'<b>Nova opção</b>'}});
  const f=clientHarness({legacy}),abort=new AbortController();
  await f.env.open({sessionId:'session',card:{id:'new-card',seq:9,project:{id:'project'}}},async()=>({ok:true,round:1,doc:next}),abort.signal);
  assert.equal(f.legacyReads(),1);assert.equal(f.writes.length,2);assert.deepEqual(f.writeSuffixes,[':anterior','']);
  assert.equal(f.advances.length,1,'Cabeça e recuperação devem avançar numa chamada atômica');
  assert.equal(f.writes[0],legacy,'A cópia anterior completa precisa permanecer recuperável');
  const saved=f.writes[1];assert.equal(saved.cardId,'new-card');assert.equal(saved.seq,9);assert.equal(saved.format,'gs-draft/3');assert.equal(saved.hasPrevious,true);
  assert.equal(saved.doc.themes[0].items[0].decision.mode,'option');
  assert.equal(saved.doc.themes[0].items[1].options[0].feedback,'Manter este detalhe');
  assert.equal(saved.doc.themes[0].items[1].options.length,2);assert.equal(legacy.cardId,'old-card');
  abort.abort();await nextTask();
});
