import {test} from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('./drafts.js',import.meta.url),'utf8');
function fixture(blocked=false){
  const local=new Map(),data=new Map(),queue=[];let running=false,opens=0,transactions=0;
  function activate(){if(running||!queue.length)return;running=true;const tx=queue[0];tx.run()}
  const db={objectStoreNames:{contains:()=>true},close(){},transaction(){
    transactions++;let stopped=false;const pending=[],writes=new Map();
    const tx={run(){for(const task of pending)task()},abort(){if(stopped)return;stopped=true;queue.shift();running=false;queueMicrotask(()=>{tx.onabort?.();activate()})},objectStore(){return {
      get(key){const req={};pending.push(()=>queueMicrotask(()=>{if(stopped)return;req.result=structuredClone(data.get(key));req.onsuccess?.();queueMicrotask(()=>{if(stopped)return;stopped=true;for(const [k,v] of writes)data.set(k,structuredClone(v));queue.shift();running=false;tx.oncomplete?.();activate()})}));return req},
      getAllKeys(){const req={};pending.push(()=>queueMicrotask(()=>{if(stopped)return;req.result=[...data.keys()];req.onsuccess?.();queueMicrotask(()=>{if(stopped)return;stopped=true;queue.shift();running=false;tx.oncomplete?.();activate()})}));return req},
      put(value,key){writes.set(key,structuredClone(value));return {}}
    }}};queue.push(tx);queueMicrotask(activate);return tx;
  }};
  const localStorage={getItem:k=>local.get(k)||null,setItem:(k,v)=>{local.set(k,v)},removeItem:k=>local.delete(k),get length(){return local.size},key:n=>[...local.keys()][n]};
  const indexedDB={open(){opens++;const req={};queueMicrotask(()=>{if(blocked){req.onblocked?.();return}req.result=db;req.onsuccess?.()});return req}};
  const context=vm.createContext({localStorage,indexedDB,structuredClone,setTimeout,clearTimeout,console,crypto:globalThis.crypto});
  vm.runInContext(source+';globalThis.create=draftStore;globalThis.findLegacy=findLinkedLegacy',context);
  return {create:context.create,findLegacy:context.findLegacy,local,data,counts:()=>({opens,transactions})};
}
const linked=(seq=10,round=1,revision=3)=>({format:'gs-draft/3',project:'p',sessionId:'s',seq,round,doc:{id:'p',revision,updatedAt:'2026-12-18T01:00:00.000Z'}});
test('Cópia local com marcador autoritativo abre sem consultar IndexedDB',async()=>{
  const f=fixture(true),store=f.create('a');await store.write({id:'p',updatedAt:'2026-12-18T00:00:00.000Z'});
  assert.equal((await store.read()).id,'p');assert.deepEqual(f.counts(),{opens:0,transactions:0});
});
test('Cópias legadas com dois armazenamentos recuperam a mais recente',async()=>{
  const f=fixture(),store=f.create('a');f.local.set('a',JSON.stringify({id:'p',updatedAt:'2026-12-17'}));f.data.set('a',{id:'p',updatedAt:'2026-12-18',note:'Não perder'});
  assert.equal((await store.read()).note,'Não perder');assert.equal(f.counts().opens,1);
});
test('Leitura bloqueada informa incerteza e não permite sobrescrever o rascunho desconhecido',async()=>{
  const f=fixture(true),store=f.create('a');f.local.set('a',JSON.stringify({id:'p',updatedAt:'2026-12-17'}));
  await assert.rejects(store.read(),/indisponível/);await assert.rejects(store.write({id:'novo'}),/Recupere/);
  assert.equal(JSON.parse(f.local.get('a')).id,'p');
});
test('Rascunho vinculado grava com guarda atômica e depois reabre pelo cache',async()=>{
  const f=fixture(),store=f.create('a');await store.write(linked());const count=f.counts();
  assert.equal((await f.create('a').read()).seq,10);assert.deepEqual(f.counts(),count);
  assert.equal(f.data.get('a').doc.revision,3);
});
test('Janela antiga não sobrescreve seq, recibo ou revisão de rascunho mais recente',async()=>{
  const f=fixture();await f.create('a').write(linked(20,3,8));
  for(const older of [linked(19,3,9),linked(20,2,9),linked(20,3,7)])await assert.rejects(f.create('a').write(older),/mais recente/);
  assert.equal((await f.create('a').read()).doc.revision,8);assert.equal(f.data.get('a').seq,20);
});
test('Duas janelas usam a mesma transação de verificação antes de gravar',async()=>{
  const f=fixture(),one=f.create('a'),two=f.create('a');
  const result=await Promise.allSettled([one.write(linked(20,3,8)),two.write(linked(10,1,4))]);
  assert.equal(result[0].status,'fulfilled');assert.equal(result[1].status,'rejected');assert.equal(f.data.get('a').seq,20);
  assert.equal((await two.read()).seq,20);
});
test('Escolhas diferentes da mesma revisão não se sobrescrevem e repetição idêntica é idempotente',async()=>{
  const f=fixture(),one=linked(10,1,4),two=linked(10,1,4);one.doc.choice='a';two.doc.choice='b';
  const result=await Promise.allSettled([f.create('a').write(one),f.create('a').write(two)]);
  assert.equal(result[0].status,'fulfilled');assert.equal(result[1].status,'rejected');assert.match(result[1].reason.message,/mesma revisão/);
  assert.equal(f.data.get('a').doc.choice,'a');await f.create('a').write(one);assert.equal(f.data.get('a').doc.choice,'a');
});
test('Janela antiga com mais edições também recusa sobrescrever uma aprovação concorrente',async()=>{
  const f=fixture();await f.create('a').write(linked(10,1,3));
  const a=f.create('a'),b=f.create('a');await a.read();await b.read();
  const approval=linked(10,1,4);approval.doc.choice='a';await a.write(approval);
  const other=linked(10,1,5);other.doc.note='Duas edições na janela antiga';
  await assert.rejects(b.write(other),/Outra janela/);assert.equal(f.data.get('a').doc.choice,'a');
  const latest=await b.read();latest.doc.revision++;latest.doc.note='Edição reconciliada';await b.write(latest);assert.equal(f.data.get('a').doc.choice,'a');
});
test('Marcador de cache ausente não esconde envelope mais novo no banco',async()=>{
  const f=fixture();f.local.set('a',JSON.stringify(linked(10,1,3)));f.data.set('a',linked(20,2,4));
  assert.equal((await f.create('a').read()).seq,20);
});
const legacyKey=(project='p',sessionId='s',seq=10,round=0)=>'gs-dsh:2:'+JSON.stringify([{sessionId,project,seq,cardId:'call-'+seq},round]);
const legacyDoc=note=>({id:'p',documentId:'p',schemaVersion:1,themes:[],updatedAt:'2026-12-18',note});
test('Primeira abertura após atualização encontra legado do cartão anterior pelo projeto',async()=>{
  const f=fixture();f.local.set(legacyKey(),JSON.stringify(legacyDoc('Escolha anterior')));
  f.local.set(legacyKey('outro','s',100),JSON.stringify({id:'outro',themes:[]}));
  const r=await f.findLegacy({sessionId:'s',project:'p',seq:20,round:1});
  assert.equal(r.seq,10);assert.equal(r.doc.note,'Escolha anterior');assert(f.local.has(legacyKey()));
});
test('Migração busca valor grande mais novo e recusa legado de cartão futuro ou corrompido',async()=>{
  const f=fixture();f.local.set(legacyKey(),JSON.stringify({...legacyDoc('Antigo'),updatedAt:'2026-12-17'}));f.data.set(legacyKey(),legacyDoc('Novo'));
  assert.equal((await f.findLegacy({sessionId:'s',project:'p',seq:20,round:1})).doc.note,'Novo');
  f.local.set(legacyKey('p','s',30,0),JSON.stringify(legacyDoc('Futuro')));
  await assert.rejects(f.findLegacy({sessionId:'s',project:'p',seq:20,round:1}),/mais recente/);
  f.local.set(legacyKey('p','s',30,0),'{}');
  await assert.rejects(f.findLegacy({sessionId:'s',project:'p',seq:30,round:1}),/recuperação/);
});
test('Chave legada não pode redirecionar leitura nem selecionar cabeças inválidas',async()=>{
  const f=fixture(),key='gs-dsh:2:'+JSON.stringify([{sessionId:'s',project:'p',seq:10,cardId:'call-10',key:'desvio'},0]);
  f.local.set(key,JSON.stringify(legacyDoc('Origem correta')));f.local.set('desvio',JSON.stringify(legacyDoc('Errado')));
  for(const [seq,cardId] of [[-1,'call-1'],[100,''],[100,'call com espaço'],[100,'constructor']])f.local.set('gs-dsh:2:'+JSON.stringify([{sessionId:'s',project:'p',seq,cardId},0]),JSON.stringify(legacyDoc('Inválido')));
  const result=await f.findLegacy({sessionId:'s',project:'p',seq:20,round:1});assert.equal(result.doc.note,'Origem correta');assert.equal(result.seq,10);
});
