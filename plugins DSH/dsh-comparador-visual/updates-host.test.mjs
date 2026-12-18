import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fixture,option,request} from './fixture.mjs';
import {PRESENT,PROPOSE,UPDATE,GET} from './contract.js';
import {checkPacket,projection} from './host.js';

const initial=()=>({id:'exemplo',title:'Comparação em andamento',questions:[
  {id:'q1',theme:'Botões',title:'Ação principal',goal:'Clareza',reference:option('r1'),options:[option('a'),option('b')]},
  {id:'q2',theme:'Telas',title:'Outra comparação',goal:'Legibilidade',reference:option('r2'),options:[option('c'),option('d')]}
]});
const row=q=>({id:q.id,theme:q.theme,title:q.title,revision:q.revision||1,status:'Em análise',confirmed:false,favorite:null,
 decision:{mode:'pending',optionIds:[],includeReference:false,combination:'',notes:'',reviewedRevision:null},
 options:[q.reference,...q.options].map(c=>({id:c.id,title:c.title,version:'Proposta inicial',nature:'HTML interativo',review:'pending',note:'',points:[],criteria:{}})),rounds:[]});
const receipt=p=>({format:'gs-review/2',project:p.id,title:p.title,revision:1,notice:'Revisão humana de teste',questions:p.questions.map(row)});
const approve=(r,id)=>{r.decision={...r.decision,mode:'option',optionIds:[id],reviewedRevision:r.revision};r.confirmed=true;r.status='Aprovada';return r};
const save=async(f,ref,pkt,id='recibo_1',round=0)=>{const result=await f.host.exchange({...ref,op:'save',requestId:id,round,packet:pkt});assert(result.ok,result.reason);return result};
const patch=(operations,expectedRevision=1)=>({project:'exemplo',expectedRevision,operations});
const update=async(f,operations,revision=1)=>{const result=await f.present(UPDATE,patch(operations,revision));assert(result.result.ok,result.result.reason);return result};
const get=(f,args={project:'exemplo'})=>f.tools[GET].execute(args,{agent:{session:f.session}});

test('Obtém o mesmo projeto e acrescenta opção mantendo todas as perguntas e aprovação',async()=>{
 const f=fixture(),first=await f.present(PRESENT,initial());assert(first.result.ok,first.result.reason);
 const pkt=receipt(first.result.project);approve(pkt.questions[0],'a');pkt.questions[0].favorite='b';pkt.questions[0].options[1].note='Escolha já conferida';
 await save(f,first.ref,pkt);
 const changed=await update(f,[{op:'add_option',question:'q2',option:option('e')}]);
 const opened=await f.host.exchange({...changed.ref,op:'open'});assert(opened.ok,opened.reason);
 assert.equal(opened.doc.id,'exemplo');assert.equal(opened.doc.revision,2);
 const items=opened.doc.themes.flatMap(t=>t.items);assert.deepEqual(items.map(i=>i.id),['q1','q2']);
 assert.equal(items[0].decision.mode,'option');assert.equal(items[0].decision.reviewedRevision,items[0].revision);
 assert.equal(items[0].favoriteId,'b');assert.equal(items[0].options[0].feedback,'Escolha já conferida');
 assert.deepEqual(items[1].options.map(c=>c.id),['c','d','e']);
 const read=await get(f);assert(read.ok);assert.equal(read.revision,2);assert.equal(read.project.questions[0].options[0].media.type,'html');
 assert.equal(read.review.questions[0].confirmed,true);assert.equal(read.reviewSource,'registro-preservado');
 const compact=await get(f,{project:'exemplo',includeMedia:false});assert.equal(compact.project.questions[0].reference.media.content,undefined);
 const listing=await get(f,{});assert.deepEqual(listing.projects.map(p=>p.id),['exemplo']);
});

test('Modificar conteúdo aprovado sinaliza revisão somente na pergunta afetada',async()=>{
 const f=fixture(),first=await f.present(PRESENT,initial()),pkt=receipt(first.result.project);
 approve(pkt.questions[0],'a');approve(pkt.questions[1],'c');await save(f,first.ref,pkt);
 const changed=await update(f,[{op:'update_option',question:'q1',option:'a',changes:{media:{type:'html',content:'<button>Novo conteúdo</button>'}}}]);
 const {doc}=await f.host.exchange({...changed.ref,op:'open'}),[q1,q2]=doc.themes.flatMap(t=>t.items);
 assert.equal(q1.decision.mode,'option');assert.notEqual(q1.decision.reviewedRevision,q1.revision);
 assert.equal(q2.decision.reviewedRevision,q2.revision);assert.equal(q2.decision.optionIds[0],'c');
 assert.equal(q1.archivedDecisions[0].decision.optionIds[0],'a');assert.equal(q1.archivedReviews,undefined,'avaliação individual vazia não ocupa histórico');
 const r=await get(f);checkPacket(r.project,r.review);assert.equal(r.review.questions[0].confirmed,false);
});

test('Editar uma alternativa não escolhida conserva aprovação e várias atualizações carregam o mesmo recibo',async()=>{
 const f=fixture(),first=await f.present(PRESENT,initial()),pkt=receipt(first.result.project);approve(pkt.questions[0],'a');await save(f,first.ref,pkt);
 await update(f,[{op:'update_option',question:'q1',option:'b',changes:{title:'Alternativa revisada'}}]);
 await update(f,[{op:'update_project',changes:{title:'Título atualizado'}}],2);
 const read=await get(f);assert(read.ok);assert.equal(read.project.id,'exemplo');assert.equal(read.revision,3);
 assert(read.review.questions[0].confirmed);assert.equal(read.review.questions[0].decision.optionIds[0],'a');
 assert.equal(read.project.questions[0].options[1].title,'Alternativa revisada');checkPacket(read.project,read.review);
 assert.equal(f.events.filter(e=>e.type==='command/done').length,1,'atualização não forja nova conferência humana');
});

test('Atualização com revisão antiga, repetida ou lote inválido não aplica nem duplica itens',async()=>{
 const f=fixture(),first=await f.present(PRESENT,initial());
 await update(f,[{op:'add_option',question:'q2',option:option('e')}]);const current=f.state().projects.exemplo;
 const repeated=await f.present(UPDATE,patch([{op:'add_option',question:'q2',option:option('e')}],1));assert(!repeated.result.ok);assert.equal(f.state().projects.exemplo,current);
 const invalid=await f.present(UPDATE,patch([{op:'add_option',question:'q2',option:option('f')},{op:'remove_option',question:'q1',option:'inexistente'}],2));assert(!invalid.result.ok);assert.equal(f.state().projects.exemplo,current);
 const aborted=await f.present(UPDATE,patch([{op:'add_option',question:'q2',option:option('g')}],2),false);assert(aborted.result.ok);assert.equal(f.state().projects.exemplo,current);
 assert.deepEqual((await get(f)).project.questions[1].options.map(c=>c.id),['c','d','e']);
 assert(!(await f.host.exchange({...first.ref,op:'open'})).ok);
});

test('Remoção é explícita; opção aprovada excluída fica no histórico e pergunta intacta permanece',async()=>{
 const f=fixture(),first=await f.present(PRESENT,initial()),pkt=receipt(first.result.project);approve(pkt.questions[0],'a');await save(f,first.ref,pkt);
 const changed=await update(f,[{op:'remove_option',question:'q1',option:'a'}]);
 const opened=await f.host.exchange({...changed.ref,op:'open'});assert(opened.ok,opened.reason);
 const [q1,q2]=opened.doc.themes.flatMap(t=>t.items);assert.equal(q1.decision.mode,'pending');assert.deepEqual(q1.options.map(c=>c.id),['b']);assert.equal(q1.archivedDecisions[0].decision.optionIds[0],'a');assert.equal(q2.options.length,2);
 const next=await update(f,[{op:'remove_option',question:'q1',option:'b'},{op:'remove_question',question:'q2'}],2);
 const {doc}=await f.host.exchange({...next.ref,op:'open'});assert.equal(doc.themes[0].items[0].options.length,0);assert.equal(doc.archivedQuestions[0].question.id,'q2');
 const r=await get(f);checkPacket(r.project,r.review);
});

test('Fontes removidas de rodada são arquivadas sem tornar o projeto inválido',async()=>{
 const f=fixture(),first=await f.present();await save(f,first.ref,request());
 const changed=await update(f,[{op:'remove_option',question:'q1',option:'a'}]);
 const opened=await f.host.exchange({...changed.ref,op:'open'});assert(opened.ok,opened.reason);
 const item=opened.doc.themes[0].items[0];assert.equal(item.rounds.length,0);assert.equal(item.archivedRounds[0].id,'rodada_1');
 assert.equal(item.archivedRounds[0].sources[0].id,'a');assert.equal(item.favoriteId,null);
 const r=await get(f);checkPacket(r.project,r.review);
});

test('Rodada registrada continua respondível depois de atualizar outra pergunta',async()=>{
 const f=fixture(),first=await f.present(PRESENT,initial()),pkt=receipt(first.result.project);
 pkt.questions[0].rounds=[{id:'rodada_1',kind:'combine',instruction:'Cor de A e ícone de B',revision:1,count:1,sources:[{id:'a',use:'cor'},{id:'b',use:'ícone'}],answers:[],pending:true,cancelled:false}];
 approve(pkt.questions[1],'c');await save(f,first.ref,pkt);
 await update(f,[{op:'update_option',question:'q2',option:'d',changes:{summary:'Detalhe secundário'}}]);
 const result=await f.present(PROPOSE,{project:'exemplo',question:'q1',request:'rodada_1',options:[option('e')]});assert(result.result.ok,result.result.reason);
 const {doc}=await f.host.exchange({...result.ref,op:'open'}),items=doc.themes.flatMap(t=>t.items);
 assert.deepEqual(items[0].options.map(c=>c.id),['a','b','e']);assert.equal(items[0].rounds[0].answers[0],'e');assert.equal(items[1].decision.optionIds[0],'c');assert.equal(items[1].decision.reviewedRevision,items[1].revision);
});

test('Referência só muda explicitamente; agente não consegue fornecer avaliação ou aprovação',async()=>{
 const f=fixture(),first=await f.present(PRESENT,initial());const head=f.state().projects.exemplo;
 for(const operations of [
   [{op:'update_option',question:'q1',option:'r1',changes:{title:'Troca indevida'}}],
   [{op:'update_option',question:'q1',option:'a',changes:{review:'liked'}}],
   [{op:'add_option',question:'q1',option:{...option('e'),feedback:'Aprovado pelo usuário'}}],
   [{op:'replace_reference',question:'q1',reference:option('outro_id')}]
 ]){const result=await f.present(UPDATE,patch(operations));assert(!result.result.ok);assert.equal(f.state().projects.exemplo,head)}
 const changed=await update(f,[{op:'replace_reference',question:'q1',reference:option('r1','Referência atualizada')}]);assert.equal(changed.result.project.questions[0].reference.id,'r1');
 assert(projection.stateSchema.safeParse(f.state()).success);
});

test('R2 A01: Host recusa revisão aprovada do futuro e mantém invalidação em atualizações seguintes',async()=>{
 const f=fixture(),first=await f.present(PRESENT,initial()),pkt=receipt(first.result.project);approve(pkt.questions[0],'a');
 const future=structuredClone(pkt);future.questions[0].decision.reviewedRevision=3;future.questions[0].confirmed=false;
 assert.throws(()=>checkPacket(first.result.project,future),/revisão futura/);
 await save(f,first.ref,pkt);
 await update(f,[{op:'update_option',question:'q1',option:'a',changes:{media:{type:'html',content:'<b>Primeira mudança não aprovada</b>'}}}]);
 for(let n=2;n<=5;n++)await update(f,[{op:'update_option',question:'q1',option:'a',changes:{summary:'Revisão '+n}}],n);
 const current=await get(f);assert.equal(current.review.questions[0].confirmed,false);assert.equal(current.review.questions[0].decision.invalidated,true);assert.equal(current.review.questions[0].decision.reviewedRevision,null);
 checkPacket(current.project,current.review);assert.equal(f.events.filter(e=>e.type==='command/done').length,1);
});

test('R2 A11: conteúdo aceito continua editável depois de avaliação aceita em cota separada',async()=>{
 const data=initial();data.questions[0].reference.media.content='x'.repeat(90000);data.questions[0].options[0].media.content='';
 data.questions[0].options[0].media.content='y'.repeat(141200-Buffer.byteLength(JSON.stringify(data)));
 const f=fixture(),first=await f.present(PRESENT,data);assert(first.result.ok,first.result.reason);
 const pkt=receipt(first.result.project);for(const q of pkt.questions)for(const c of q.options)c.note='n'.repeat(1400);
 await save(f,first.ref,pkt);assert(Buffer.byteLength(JSON.stringify(first.result.project))+Buffer.byteLength(JSON.stringify(pkt))>144*1024);
 await update(f,[{op:'update_project',changes:{title:'Mesmo projeto depois da avaliação'}}]);
 const current=await get(f);assert(current.ok);assert.equal(current.project.title,'Mesmo projeto depois da avaliação');assert.equal(current.review.questions[0].options[0].note.length,1400);assert.equal(current.project.id,'exemplo');
});

test('R2 A15: renomear tema conserva pedido e aprovação de conteúdo intacto',async()=>{
 const f=fixture(),first=await f.present(),pkt=request();const q=pkt.questions[0];
 q.decision={...q.decision,mode:'option',optionIds:['a'],reviewedRevision:1};q.confirmed=true;
 await save(f,first.ref,pkt);
 await update(f,[{op:'update_question',question:'q1',changes:{theme:'Organização visual'}}]);
 const before=await get(f);assert.equal(before.review.questions[0].rounds[0].pending,true);assert.equal(before.review.questions[0].rounds[0].requestRevision,1);assert.equal(before.review.questions[0].rounds[0].revision,2);assert.equal(before.review.questions[0].confirmed,true);
 const proposed=await f.present(PROPOSE,{project:'exemplo',question:'q1',request:'rodada_1',options:[option('e'),option('f')]});assert(proposed.result.ok,proposed.result.reason);
 const after=await get(f);assert.equal(after.review.questions[0].confirmed,true);assert.deepEqual(after.review.questions[0].decision.optionIds,['a']);assert.deepEqual(after.project.questions[0].options.map(c=>c.id),['a','b','e','f']);
});

test('R2 A15: fonte alterada invalida pedido de forma permanente e erro distingue pedido existente',async()=>{
 const f=fixture(),first=await f.present();await save(f,first.ref,request());
 await update(f,[{op:'update_option',question:'q1',option:'a',changes:{media:{type:'html',content:'<b>Fonte alterada</b>'}}}]);
 await update(f,[{op:'update_question',question:'q1',changes:{theme:'Tema novo'}}],2);
 const current=await get(f);assert.equal(current.review.questions[0].rounds[0].invalidated,true);assert.equal(current.review.questions[0].rounds[0].pending,false);
 const rejected=await f.present(PROPOSE,{project:'exemplo',question:'q1',request:'rodada_1',options:[option('e'),option('f')]});assert.equal(rejected.result.ok,false);assert.match(rejected.result.reason,/pedido existe/);
});

test('R2 A01: resposta de rodada também recusa reutilização de ID excluído',async()=>{
 const f=fixture();await f.present();const removed=await update(f,[{op:'remove_option',question:'q1',option:'b'}]);
 const pkt=receipt(removed.result.project);pkt.questions[0].rounds=[{id:'rodada_nova',kind:'variation',instruction:'Outra versão de A',count:1,revision:2,sources:[{id:'a',use:''}],answers:[],pending:true,cancelled:false}];
 await save(f,removed.ref,pkt);
 const result=await f.present(PROPOSE,{project:'exemplo',question:'q1',request:'rodada_nova',options:[option('b')]});assert.equal(result.result.ok,false);assert.match(result.result.reason,/ID já foi excluído/);
 assert.deepEqual((await get(f)).project.questions[0].options.map(c=>c.id),['a']);
});
