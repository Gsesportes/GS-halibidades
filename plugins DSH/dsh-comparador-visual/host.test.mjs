import {test} from 'node:test';import assert from 'node:assert/strict';import {fixture,request,option} from './fixture.mjs';import {projection} from './host.js';import {PRESENT,PROPOSE,turnDefinition} from './contract.js';import {CompareRemote} from './index.js';
const action=ref=>({...ref,op:'save',requestId:'req1',packet:request(),round:0});const response={project:'exemplo',question:'q1',request:'rodada_1',options:[option('c'),option('d')]};
test('Somente o turno concluído abre e apenas a conversa de origem',async()=>{
 const f=fixture();const wrong=await f.present(PRESENT,undefined,false);assert(!wrong.card);const {ref,result,event}=await f.present();assert(result.ok,result.reason);assert.equal(turnDefinition.match(event).role,'update');assert((await f.host.exchange({op:'open',...ref})).ok);assert(!(await f.host.exchange({op:'open',...ref,sessionId:'outro'})).ok);assert(!(await f.host.exchange({...action(ref),seq:1})).ok);assert.equal((await f.consult()).status,'sem-registro');assert.equal(f.events.filter(e=>e.type==='command/run').length,0);
});
test('Não registra convite sem conferência; principal diferente de proprietário não pode enviar',async()=>{
 const f=fixture(),{ref}=await f.present();assert.equal(f.cmd.handler({agent:{},rawInput:'teste',signal:new AbortController().signal}).kind,'error');const val=await CompareRemote.prototype.exchange.call({ctx:{invocation:{peer:{principal:{kind:'guest'}}}},host:f.host},action(ref),new AbortController().signal);assert(!val.ok);assert(!(await f.present(PROPOSE,response)).result.ok);assert.equal((await f.consult()).status,'sem-registro');
});
test('Recibo, repetição idempotente e duas respostas sem apagar originais ou preferência',async()=>{
 const f=fixture();const {ref}=await f.present();const body=action(ref);const registered=await f.host.exchange(body);assert(registered.ok,registered.reason);assert.deepEqual(await f.host.exchange(body),registered);
 const changed=structuredClone(body);changed.packet.questions[0].favorite='b';assert(!(await f.host.exchange(changed)).ok);assert(!(await f.host.exchange({...changed,requestId:'req2'})).ok);
 assert.equal(f.events.filter(e=>e.type==='command/run').length,1);const result=await f.consult();assert.equal(result.status,'registrado');assert.deepEqual(result.receipt,request());
 const wrong=await f.present(PROPOSE,{...response,options:[option('c')]});assert(!wrong.result.ok);const right=await f.present(PROPOSE,response);assert(right.result.ok,right.result.reason);assert(!(await f.host.exchange({op:'open',...ref})).ok);
 const open=await f.host.exchange({op:'open',...right.ref});assert(open.ok,open.reason);const item=open.doc.themes[0].items[0];assert.equal(item.favoriteId,'a');assert.deepEqual(item.options.map(o=>o.id),['a','b','c','d']);assert.deepEqual(item.rounds[0].answers,['c','d']);assert.equal(item.decision.mode,'pending');assert(!(await f.present(PROPOSE,response)).result.ok);assert(projection.stateSchema.safeParse(f.state()).success);
});
test('Não exibe êxito enquanto não há comprovação de gravação',async()=>{
 const f=fixture(),{ref}=await f.present();f.allowFlush(false);assert(!(await f.host.exchange(action(ref))).ok);assert.equal((await f.consult()).status,'nao-confirmado');f.checkpoint();assert((await f.host.exchange(action(ref))).ok);assert.equal(f.events.filter(e=>e.type==='command/run').length,1);
});
test('Recusa referências trocadas, notas excessivas, projeto repetido e resposta fora da rodada',async()=>{
 const f=fixture(),{ref}=await f.present();for(const patch of [{favorite:'outra'},{revision:9},{title:'Outra'},{confirmed:true},{options:[]}]){const a=action(ref);Object.assign(a.packet.questions[0],patch);assert(!(await f.host.exchange(a)).ok)}const a=action(ref);a.packet.questions[0].decision.notes='x'.repeat(9000);assert(!(await f.host.exchange(a)).ok);assert(!(await f.present()).result.ok);assert.equal(f.events.filter(e=>e.type==='command/run').length,0);
});
test('Pedido de rodada preserva aprovação anterior sem aprovar respostas nem misturar sessões',async()=>{
 const f=fixture(),{ref}=await f.present();const v=action(ref);const q=v.packet.questions[0];q.decision.mode='option';q.decision.reviewedRevision=1;q.decision.optionIds=['a'];q.confirmed=true;assert((await f.host.exchange(v)).ok);
 const proposed=await f.present(PROPOSE,response);assert(proposed.result.ok,proposed.result.reason);
 const opened=await f.host.exchange({...proposed.ref,op:'open'});assert(opened.ok);const i=opened.doc.themes[0].items[0];
 assert.deepEqual(i.decision.optionIds,['a']);assert.equal(i.decision.reviewedRevision,i.revision);assert.equal(i.options.find(c=>c.id==='c').review,'pending');
 assert(!(await f.present(PROPOSE,response)).result.ok);let s=projection.init({id:'outra'},f.events.length);for(const e of f.events)s=projection.apply(s,e);assert.deepEqual(s.receipts,{});assert.deepEqual(s.projects,{});
});

test('Fechar painel cancela comprovação de leitura e não devolve documento atrasado',async()=>{
 const f=fixture(),{ref}=await f.present();assert((await f.host.exchange(action(ref))).ok);
 const abort=new AbortController();let release,reading;
 f.host.durability.verify=async(_session,_receipt,{signal})=>{reading=signal;await new Promise(resolve=>release=resolve);return true};
 const opening=f.host.exchange({...ref,op:'open'},abort.signal);
 assert(reading&&!reading.aborted);abort.abort();assert(reading.aborted);release();
 const result=await opening;assert.equal(result.ok,false);assert.equal(result.doc,undefined);assert.match(result.reason,/cancelada/);
});

test('Cancelamento do painel não desfaz registro já iniciado',async()=>{
 const f=fixture(),{ref}=await f.present(),abort=new AbortController();let finish,committing;
 f.host.durability.verify=async(_session,_receipt,{commit,signal})=>{assert(commit);committing=signal;await new Promise(resolve=>finish=resolve);return true};
 const saving=f.host.exchange(action(ref),abort.signal);
 while(!committing)await new Promise(resolve=>setImmediate(resolve));
 abort.abort();assert.equal(committing.aborted,false);finish();assert((await saving).ok);
 assert.equal(f.events.filter(e=>e.type==='command/done').length,1);
});

test('Pedido já cancelado antes da chamada não inicia registro',async()=>{
 const f=fixture(),{ref}=await f.present(),abort=new AbortController();abort.abort();
 const result=await f.host.exchange(action(ref),abort.signal);assert.equal(result.ok,false);assert.equal(f.events.filter(e=>e.type==='command/run').length,0);
});
