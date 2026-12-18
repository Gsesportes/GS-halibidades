import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script,createContext} from 'node:vm';
import {randomUUID} from 'node:crypto';

const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const sources=['contract.js','core.js','parts.js','state.js','board.js','updates.js','review.js'].map(name=>read(name).replace(/^import .*;\s*$/gm,'').replace(/^export /gm,'')).join('\n');
const pending=()=>({mode:'pending',optionIds:[],includeReference:false,combination:'',notes:'',reviewedRevision:null,at:null});
const candidate=(id,title=id)=>({id,title,version:'v1',source:'origem',summary:'',changes:[],preserved:[],rationale:'',benefits:[],tradeoffs:[],evidence:'',recommended:false,media:{type:'html',content:'<button>'+title+'</button>',caption:'',width:300,height:240},review:'pending',feedback:'',assessments:{},marks:[],archivedMarks:[]});
function project(){return {schemaVersion:1,templateVersion:'2.0',id:'p1',documentId:'doc1',title:'Comparação persistente',description:'Projeto com decisões',revision:7,updatedAt:'2026-12-18T13:00:00.000Z',themes:[{id:'tema1',title:'Interface',items:[{id:'q1',title:'Botão aprovado',goal:'Clareza',constraints:'Manter a ação',criteria:['Clareza'],viewport:{width:300,height:240},revision:3,reference:candidate('ref1'),options:[{...candidate('a'),feedback:'Manter este texto',review:'liked',marks:[{x:.5,y:.5,text:'Ícone legível',view:'100%'}],assessments:{Clareza:'yes'}}],favoriteId:'a',rounds:[],decision:{...pending(),mode:'option',optionIds:['a'],reviewedRevision:3,notes:'Escolha do usuário'}},{id:'q2',title:'Outra pergunta',goal:'Organização',constraints:'',criteria:[],viewport:{width:300,height:240},revision:1,reference:candidate('ref2'),options:[candidate('b')],favoriteId:null,rounds:[],decision:pending()}]}]}}

function fixture({integrated=false}={}){
  const calls={modals:[],toasts:[],writes:[],advances:[],rendered:0,persisted:0},controls=[{disabled:false},{disabled:false}],dialog={open:false,querySelectorAll(){return controls},close(){this.open=false}};
  let form=null,gate=null;
  const win={addEventListener(){}};
  const doc={documentElement:{outerHTML:'<html><head></head><body></body></html>'},querySelector(selector){
    if(selector==='meta[name="gs-bridge"]')return integrated?{}:null;
    if(selector==='meta[name="gs-sidebar"]')return null;
    if(selector==='#modal')return dialog;
    if(selector==='#dialog-form')return form;
    return null;
  }};
  const context=createContext({document:doc,window:win,parent:integrated?{}:win,console,structuredClone,crypto:{randomUUID},URL,URLSearchParams,setTimeout,clearTimeout,TextEncoder,
    _modal:(title,subtitle,body,footer)=>{form={};dialog.open=true;calls.modals.push({title,subtitle,body,footer})},
    _toast:text=>calls.toasts.push(text),_render:()=>calls.rendered++,_persist:()=>calls.persisted++,
    _write:async(value,suffix)=>{calls.writes.push({value:structuredClone(value),suffix});if(gate)await gate},
    _advance:async(next,previous)=>{calls.advances.push({next:structuredClone(next),previous:structuredClone(previous)});if(gate)await gate},
  });
  new Script(sources+`\nopenModal=(...args)=>{modalSubmit=null;_modal(...args)};toast=_toast;renderShell=_render;setSaveLabel=()=>{};persist=_persist;resetProjectUI=()=>{ui.itemId=allItems()[0]?.item.id||null};
    store={write:_write,advance:_advance,read:async()=>null};
    globalThis.api={reviewImport,reviewUpdate,importJSON,restore,guide:AGENT_GUIDE,archived:archivedQuestionLines,markdown:decisionMarkdown,
      setup(value){state=validate(value);embedded=copy(state);ui.itemId=state.themes[0].items[0].id},
      get(){return copy(state)},submit(){return modalSubmit?.()},edit(fn){fn(state)},locked(){return locked},
      dismiss(){modalSubmit=null;document.querySelector('#modal').close()},
      openOther(){openModal('Outro formulário','','','')},setStored(value){store.read=async()=>copy(value)},
      signature:importedChanges};`).runInContext(context);
  context.api.setup(project());
  const api={...context.api,get:()=>structuredClone(context.api.get())};
  return {api,calls,controls,setGate(value){gate=value}};
}
const file=value=>({name:'atualizacao.json',size:JSON.stringify(value).length,text:async()=>JSON.stringify(value)});
const patch=(operations,expectedRevision=7)=>({format:'gs-update/2',project:'p1',expectedRevision,operations});
const add=()=>({op:'add_option',question:'q2',option:{id:'c',title:'Nova combinação',media:{type:'html',content:'<button>C</button>'}}});

test('Importa atualização no mesmo projeto, exibe o resumo e só aplica após conferir',async()=>{
  const f=fixture(),before=f.api.get();
  await f.api.importJSON(file(patch([add()])));
  assert.deepEqual(f.api.get(),before);
  assert.match(f.calls.modals.at(-1).title,/atualização/);
  assert.match(f.calls.modals.at(-1).body,/Adicionar alternativa: Nova combinação/);
  await f.api.submit();
  const after=f.api.get();
  assert.equal(after.id,'p1');assert.equal(after.documentId,'doc1');assert.equal(after.revision,8);
  assert.equal(after.themes[0].items.length,2);
  assert.deepEqual(after.themes[0].items[0],before.themes[0].items[0]);
  assert.deepEqual(after.themes[0].items[1].options.map(x=>x.id),['b','c']);
  assert.deepEqual(f.calls.advances[0].previous,before);assert.deepEqual(f.calls.advances[0].next,after);
  assert.equal(f.calls.writes.length,0);assert.equal(f.calls.persisted,0,'atual e anterior foram gravados juntos, sem segunda escrita');
});

test('HTML/JSON parcial do mesmo ID mescla e conserva itens, original e feedback omitidos',async()=>{
  const f=fixture(),before=f.api.get();
  const partial={schemaVersion:1,id:'p1',themes:[{id:'tema1',title:'Interface',items:[{id:'q2',options:[candidate('c','Nova combinação')]}]}]};
  await f.api.importJSON(file(partial));
  assert.equal(f.calls.modals.length,1,f.calls.toasts.join('\n'));
  await f.api.submit();
  const after=f.api.get();
  assert.equal(after.title,before.title);
  assert.deepEqual(after.themes[0].items[0],before.themes[0].items[0]);
  assert.deepEqual(after.themes[0].items[1].reference,before.themes[0].items[1].reference);
  assert.deepEqual(after.themes[0].items[1].options.map(x=>x.id),['b','c']);
});

test('Rejeita revisão antiga sem substituir estado nem criar backup',async()=>{
  const f=fixture(),before=f.api.get();await f.api.importJSON(file(patch([add()],6)));
  assert.equal(f.calls.modals.length,0);assert.equal(f.calls.writes.length,0);assert.deepEqual(f.api.get(),before);
  assert.match(f.calls.toasts.at(-1),/revisão atual/);
});

test('Arquivo do mesmo projeto não substitui comentários, favorita ou aprovação locais',async()=>{
  const f=fixture(),before=f.api.get(),incoming=structuredClone(before);
  incoming.themes[0].items.pop();
  const item=incoming.themes[0].items[0];item.favoriteId=null;item.decision=pending();
  item.options[0].feedback='Comentário fornecido pelo arquivo';item.options[0].review='rejected';item.options[0].marks=[];item.options[0].assessments={};
  await f.api.importJSON(file(incoming));
  if(f.calls.modals.length)await f.api.submit();
  assert.deepEqual(f.api.get().themes[0].items,before.themes[0].items);
});

test('Alterar a mídia aprovada avisa que a decisão precisa de nova conferência',async()=>{
  const f=fixture();await f.api.importJSON(file(patch([{op:'update_option',question:'q1',option:'a',changes:{media:{type:'html',content:'<button>Versão alterada</button>'}}}])));
  assert.match(f.calls.modals.at(-1).body,/Decisões que precisam de nova conferência/);
  assert.match(f.calls.modals.at(-1).body,/Botão aprovado/);
  await f.api.submit();const item=f.api.get().themes[0].items[0];
  assert.notEqual(item.decision.reviewedRevision,item.revision);
  assert.equal(item.options[0].feedback,'Manter este texto');
  assert.equal(item.options[0].marks.length,0);assert.equal(item.options[0].archivedMarks.length,1);
});

test('Falha na gravação transacional deixa o projeto atual intacto',async()=>{
  const f=fixture(),before=f.api.get();await f.api.importJSON(file(patch([add()])));
  let reject;f.setGate(new Promise((_,fail)=>reject=fail));const pending=f.api.submit();reject(Error('Disco indisponível'));
  await assert.rejects(()=>pending,/Disco indisponível/);assert.deepEqual(f.api.get(),before);assert.equal(f.calls.rendered,0);assert.equal(f.api.locked(),false);assert(f.controls.every(c=>!c.disabled));
});

test('Exclusão explícita mantém a escolha anterior consultável no resumo histórico',async()=>{
  const f=fixture();await f.api.importJSON(file(patch([{op:'remove_question',question:'q1'}])));await f.api.submit();
  assert.equal(f.api.get().themes[0].items.length,1);
  const history=f.api.archived().join('\n');assert.match(history,/Botão aprovado/);assert.match(history,/Escolha anterior: a/);assert.match(history,/Escolha do usuário/);
  assert.match(f.api.markdown(),/Histórico de comparações excluídas/);
});

test('HTML completo é lido como dados e segue a atualização pelo mesmo ID',async()=>{
  const f=fixture(),incoming=f.api.get();incoming.themes[0].items[1].options.push(candidate('c','Alternativa no HTML'));
  const html='<!doctype html><script id="comparison-data" type="application/json">'+JSON.stringify(incoming)+'</script>';
  await f.api.importJSON({name:'comparacao.html',size:html.length,text:async()=>html});
  assert.match(f.calls.modals.at(-1).title,/atualização/);await f.api.submit();
  assert.deepEqual(f.api.get().themes[0].items[1].options.map(o=>o.id),['b','c']);
});

test('Recusa aplicação se o usuário alterar o projeto depois da conferência',async()=>{
  const f=fixture();await f.api.importJSON(file(patch([add()])));
  f.api.edit(state=>{state.revision++;state.themes[0].items[0].decision.notes='Nova observação'});
  const newer=f.api.get();await assert.rejects(()=>f.api.submit(),/comparação mudou/);
  assert.deepEqual(f.api.get(),newer);assert.equal(f.calls.writes.length,0);
});

test('Espera do commit mantém estado antigo, bloqueia controles e não duplica aplicação',async()=>{
  const f=fixture();await f.api.importJSON(file(patch([add()])));
  let release;f.setGate(new Promise(resolve=>release=resolve));const pending=f.api.submit();
  assert.equal(f.api.get().revision,7);assert.equal(f.api.locked(),true);assert(f.controls.every(c=>c.disabled));
  await f.api.submit();assert.equal(f.calls.advances.length,1);release();await pending;
  assert.equal(f.api.get().revision,8);assert.equal(f.api.locked(),false);assert(f.controls.every(c=>!c.disabled));assert.equal(f.calls.rendered,1);
});

test('Outro ID abre outro projeto somente após confirmação e conserva backup',async()=>{
  const f=fixture(),before=f.api.get(),other=project();other.id='p2';other.title='Outro projeto';
  await f.api.importJSON(file(other));assert.deepEqual(f.api.get(),before);assert.equal(f.calls.modals.at(-1).title,'Abrir outro projeto');
  await f.api.submit();assert.equal(f.api.get().id,'p2');assert.deepEqual(f.calls.advances[0].previous,before);
});

test('Restaurar cópia anterior permite substituição explícita do mesmo projeto',async()=>{
  const f=fixture(),old=project();old.themes[0].items.pop();old.revision=3;f.api.setStored(old);
  await f.api.restore();assert.equal(f.calls.modals.at(-1).title,'Restaurar cópia anterior');
  await f.api.submit();assert.equal(f.api.get().themes[0].items.length,1);assert.equal(f.api.get().revision,4);
});

test('Leitura atrasada não troca o projeto depois que outro arquivo foi escolhido',async()=>{
  const f=fixture();let release;const late={name:'antigo.json',size:200,text:()=>new Promise(resolve=>release=resolve)};
  const pending=f.api.importJSON(late);await f.api.importJSON(file(patch([add()])));const current=f.calls.modals.at(-1);
  const another=project();another.id='p2';release(JSON.stringify(another));await pending;
  assert.equal(f.calls.modals.at(-1),current);assert.equal(f.calls.modals.length,1);
});

test('Painel vinculado não aceita importação local e instrução ensina operações incrementais',async()=>{
  const f=fixture({integrated:true});await f.api.importJSON(file(patch([add()])));assert.equal(f.calls.modals.length,0);assert.equal(f.calls.writes.length,0);
  for(const word of ['comparador_obter','comparador_atualizar','gs-update/2','expectedRevision','gs-response/2','replace_reference'])assert(f.api.guide.includes(word));
});
