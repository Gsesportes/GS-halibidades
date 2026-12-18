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
const unpack=value=>value?.format==='gs-storage/2'?value.value:value;
const linked=(seq=10,round=1,revision=3)=>({format:'gs-draft/3',project:'p',sessionId:'s',seq,round,doc:{id:'p',revision,updatedAt:'2026-12-18T01:00:00.000Z'}});
test('Banco indisponível não confirma escrita nem troca autoridade por cache local',async()=>{
  const f=fixture(true),store=f.create('a');f.local.set('a',JSON.stringify({id:'p',updatedAt:'2026-12-18'}));
  await assert.rejects(store.read(),/indisponível/);
  await assert.rejects(store.write({id:'novo'}),/Recupere/);
  assert.equal(JSON.parse(f.local.get('a')).id,'p');assert.equal(f.data.size,0);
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
test('Rascunho vinculado grava com guarda atômica e reabre pela autoridade do banco',async()=>{
  const f=fixture(),store=f.create('a');await store.write(linked());const count=f.counts();
  assert.equal((await f.create('a').read()).seq,10);assert.equal(f.counts().transactions,count.transactions+1);
  assert.equal(unpack(f.data.get('a')).doc.revision,3);assert.equal(f.local.has('a'),false);
});
test('Janela antiga não sobrescreve seq, recibo ou revisão de rascunho mais recente',async()=>{
  const f=fixture();await f.create('a').write(linked(20,3,8));
  for(const older of [linked(19,3,9),linked(20,2,9),linked(20,3,7)])await assert.rejects(f.create('a').write(older),/mais recente/);
  assert.equal((await f.create('a').read()).doc.revision,8);assert.equal(unpack(f.data.get('a')).seq,20);
});
test('Duas janelas usam a mesma transação de verificação antes de gravar',async()=>{
  const f=fixture(),one=f.create('a'),two=f.create('a');
  const result=await Promise.allSettled([one.write(linked(20,3,8)),two.write(linked(10,1,4))]);
  assert.equal(result[0].status,'fulfilled');assert.equal(result[1].status,'rejected');assert.equal(unpack(f.data.get('a')).seq,20);
  assert.equal((await two.read()).seq,20);
});
test('Escolhas diferentes da mesma revisão não se sobrescrevem e repetição idêntica é idempotente',async()=>{
  const f=fixture(),one=linked(10,1,4),two=linked(10,1,4);one.doc.choice='a';two.doc.choice='b';
  const result=await Promise.allSettled([f.create('a').write(one),f.create('a').write(two)]);
  assert.equal(result[0].status,'fulfilled');assert.equal(result[1].status,'rejected');assert.match(result[1].reason.message,/mesma revisão/);
  assert.equal(unpack(f.data.get('a')).doc.choice,'a');await f.create('a').write(one);assert.equal(unpack(f.data.get('a')).doc.choice,'a');
});
test('Janela antiga com mais edições também recusa sobrescrever uma aprovação concorrente',async()=>{
  const f=fixture();await f.create('a').write(linked(10,1,3));
  const a=f.create('a'),b=f.create('a');await a.read();await b.read();
  const approval=linked(10,1,4);approval.doc.choice='a';await a.write(approval);
  const other=linked(10,1,5);other.doc.note='Duas edições na janela antiga';
  await assert.rejects(b.write(other),/Outra janela/);assert.equal(unpack(f.data.get('a')).doc.choice,'a');
  const latest=await b.read();latest.doc.revision++;latest.doc.note='Edição reconciliada';await b.write(latest);assert.equal(unpack(f.data.get('a')).doc.choice,'a');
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

const manual=(revision,decision='pending')=>({schemaVersion:1,documentId:'manual',id:'m',revision,updatedAt:'2026-12-18T12:00:00.000Z',themes:[],decision});
test('Manual usa CAS: anotação de janela antiga não apaga aprovação confirmada',async()=>{
  const f=fixture(),seed=f.create('manual');await seed.write(manual(1));
  const a=f.create('manual'),b=f.create('manual');const first=await a.read(),second=await b.read();
  await a.write({...first,revision:2,decision:'approved'});
  await assert.rejects(b.write({...second,revision:3,note:'Outra anotação'}),/Outra janela/);
  assert.equal((await f.create('manual').read()).decision,'approved');
});
test('Legado local mais novo vence marcador de tentativa e passa a ter autoridade única',async()=>{
  const f=fixture();f.data.set('m',{...manual(1),updatedAt:'2026-12-18T10:00:00Z'});
  f.local.set('m',JSON.stringify({...manual(2,'approved'),updatedAt:'2026-12-18T10:01:00Z'}));
  f.local.set('m:storage-v1',JSON.stringify({format:'gs-storage/1',source:'database',token:'failed'}));
  assert.equal((await f.create('m').read()).decision,'approved');assert.equal(f.data.get('m').format,'gs-storage/2');
  f.local.set('m',JSON.stringify({...manual(99),updatedAt:'2099-01-01'}));
  assert.equal((await f.create('m').read()).decision,'approved');
});
test('Migração ambígua preserva ambas as cópias e impede gravar sobre elas',async()=>{
  const f=fixture(),store=f.create('m');f.data.set('m',manual(1,'a'));f.local.set('m',JSON.stringify(manual(1,'b')));
  await assert.rejects(store.read(),/duas cópias legadas/);await assert.rejects(store.write(manual(2)),/Recupere/);
  assert.equal(f.data.get('m').decision,'a');assert.equal(JSON.parse(f.local.get('m')).decision,'b');
});
test('Avanço confirma cabeça e cópia anterior na mesma transação',async()=>{
  const f=fixture(),store=f.create('m');const previous=manual(1,'approved');await store.write(previous);
  const count=f.counts().transactions;await store.advance(manual(2),previous);
  assert.equal(f.counts().transactions,count+1);assert.equal((await store.read()).revision,2);
  assert.equal((await store.read(':anterior')).decision,'approved');
});
test('Avanço de janela antiga não substitui cabeça nem recuperação',async()=>{
  const f=fixture(),store=f.create('m');await store.write(manual(1));
  const old=f.create('m'),before=await old.read();await store.advance(manual(2,'approved'),manual(1));
  await assert.rejects(old.advance(manual(3),before),/Outra janela/);
  assert.equal((await store.read()).decision,'approved');assert.equal((await store.read(':anterior')).revision,1);
});
test('Avanço preserva a normalização do documento lido sem confundi-la com concorrência',async()=>{
  const f=fixture(),store=f.create('m');f.data.set('m',manual(1,'approved'));
  const previous=await store.read();previous.normalized={invalidated:false};
  await store.advance(manual(2),previous);
  const backup=await store.read(':anterior');assert.equal(backup.decision,'approved');assert.equal(backup.normalized.invalidated,false);
});
