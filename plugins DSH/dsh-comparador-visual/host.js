import {createHash,randomUUID} from 'node:crypto';
import {z} from 'zod';
import {COMMAND,META,PRESENT,PROPOSE,CONSULT,UPDATE,GET,PACKAGE,cardOf,wireId,validKey} from './contract.js';
import {applyProjectUpdate,reconcileReview,DEFAULT_VIEWPORT,assertHistoryBudget,retiredIds} from './updates.js';
const hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
const size=v=>Buffer.byteLength(JSON.stringify(v),'utf8');
const fail=msg=>{throw Object.assign(new Error(msg),{gs:true})};
const check=(ok,msg='Dados inválidos para esta comparação.')=>{if(!ok)fail(msg)};
const bytes=144*1024, cap=48;
const key=z.string().refine(validKey), title=z.string().trim().min(1).max(140), note=z.string().max(2800);
const media=z.object({type:z.enum(['html','image']),content:z.string().min(1).max(98000)}).strict();
const candidate=z.object({id:key,title,media,version:title.optional(),summary:note.optional(),nature:z.enum(['capture','reconstruction','prototype','html','simulation','concept']).optional(),source:note.optional(),evidence:note.optional(),changes:z.array(note).max(12).optional(),tradeoffs:z.array(note).max(12).optional(),preserved:z.array(note).max(12).optional(),rationale:note.optional(),benefits:z.array(note).max(12).optional()}).strict();
const question=z.object({id:key,title,theme:title,goal:note,constraints:note.optional(),criteria:z.array(title).max(12).optional(),preferredMode:z.enum(['auto','quick','compare','inspect','experiment']).optional(),width:z.number().int().min(200).max(3840).optional(),height:z.number().int().min(200).max(3840).optional(),reference:candidate,options:z.array(candidate).min(1).max(12)}).strict();
const initial=z.object({id:key,title,questions:z.array(question).min(1).max(24)}).strict();
const proposal=z.object({project:key,question:key,request:z.string().max(96),options:z.array(candidate).min(1).max(4)}).strict();
const questionChanges=question.omit({id:true,reference:true,options:true}).partial().refine(v=>Object.keys(v).length>0);
const optionChanges=candidate.omit({id:true}).partial().refine(v=>Object.keys(v).length>0);
const updateOperation=z.discriminatedUnion('op',[
  z.object({op:z.literal('add_question'),question}).strict(),
  z.object({op:z.literal('update_question'),question:key,changes:questionChanges}).strict(),
  z.object({op:z.literal('remove_question'),question:key}).strict(),
  z.object({op:z.literal('add_option'),question:key,option:candidate}).strict(),
  z.object({op:z.literal('update_option'),question:key,option:key,changes:optionChanges}).strict(),
  z.object({op:z.literal('remove_option'),question:key,option:key}).strict(),
  z.object({op:z.literal('replace_reference'),question:key,reference:candidate}).strict(),
  z.object({op:z.literal('update_project'),changes:z.object({title}).strict()}).strict()
]);
const updateSchema=z.object({project:key,expectedRevision:z.number().int().positive(),operations:z.array(updateOperation).min(1).max(48)}).strict();
const rowKey=key.or(z.string().regex(/^rodada_[A-Za-z0-9_-]{1,80}$/));
const point=z.object({x:z.number().min(0).max(1),y:z.number().min(0).max(1),text:note,view:z.string().max(80)}).strict();
const reviewed=z.object({id:key,title,version:title,nature:title,review:z.enum(['pending','liked','adjust','later','rejected']),note,points:z.array(point).max(64),criteria:z.record(title,z.enum(['yes','no','partial']))}).strict();
const decision=z.object({mode:z.enum(['pending','reference','option','later']),optionIds:z.array(key).max(1),includeReference:z.literal(false),combination:z.literal(''),notes:note,reviewedRevision:z.number().int().positive().nullable(),invalidated:z.boolean().optional()}).strict();
const round=z.object({id:rowKey,kind:z.enum(['combine','variation']),instruction:note,count:z.number().int().min(1).max(4),revision:z.number().int().positive(),requestRevision:z.number().int().positive().optional(),sources:z.array(z.object({id:key,use:note}).strict()).min(1).max(64),answers:z.array(key).max(4),pending:z.boolean(),cancelled:z.boolean(),invalidated:z.boolean().optional()}).strict();
const packetSchema=z.object({format:z.literal('gs-review/2'),project:key,title,revision:z.number().int().min(1),notice:note,questions:z.array(z.object({id:key,theme:title,title,revision:z.number().int().min(1),status:title,confirmed:z.boolean(),favorite:key.nullable(),decision,options:z.array(reviewed).min(1).max(65),rounds:z.array(round).max(50)}).strict()).max(24)}).strict();
// JSON Schema descritivo para o modelo. A validação real ocorre no Host, inclusive em chamadas PTC.
// A projeção aceita somente JSON simples. A validação completa continua no .parse do Host.
const limits=new Set(['$schema','minLength','maxLength','minItems','maxItems','minimum','maximum','exclusiveMinimum','exclusiveMaximum']);
export function schemaFor(spec){
  const raw=z.toJSONSchema(spec,{target:'draft-7',unrepresentable:'any'});
  return JSON.parse(JSON.stringify(raw,(key,value)=>limits.has(key)?undefined:value));
}
function checkProject(p){
  const content=structuredClone(p);for(const field of ['review','archivedQuestions','retiredIds'])delete content[field];
  for(const q of content.questions){
    for(const field of ['archivedRounds','archivedDecisions','archivedReviews'])delete q[field];
    for(const c of [q.reference,...q.options])delete c.archivedMarks;
  }
  check(size(content)<=bytes,'Divida o conteúdo ativo ou use prévias menores. Limite: 144 KiB; avaliações e histórico possuem cotas separadas.');
  if(p.review)check(size(p.review)<=96*1024,'A avaliação preservada excede 96 KiB. A última versão foi mantida.');
  assertHistoryBudget(p);
  check(Array.isArray(p.questions)&&p.questions.length<=24,'Use até 24 perguntas por projeto.');
  const ids=new Set([p.id]);
  const add=id=>{check(validKey(id)&&!ids.has(id)&&!id.startsWith('temaGS_'),'Use identificadores únicos em todo o projeto.');ids.add(id)};
  for(const q of p.questions){add(q.id);check(q.options.length<=60);for(const c of [q.reference,...q.options]){
    add(c.id);if(c.media.type==='image')check(/^data:image\/(?:png|jpeg|webp|gif|avif);base64,[A-Za-z0-9+/]+=*$/i.test(c.media.content),'Use uma imagem incorporada ou HTML autocontido.');
  }}return p;
}
const receiptKey=(id,n)=>`${id}:${n}`;
function receiptOf(state,id){return state.receipts[receiptKey(id,state.latest[id])]||null}
const prefix='Comparador GS · Registro de decisões · somente para revisão\n';
function parseReceipt(str){
  if(typeof str!=='string'||!str.startsWith(prefix))return null;
  try{const r=JSON.parse(str.slice(prefix.length));return validKey(r.reviewId)&&wireId(r.requestId)&&Number.isInteger(r.round)&&r.packet?.project===r.reviewId&&packetSchema.safeParse(r.packet).success?r:null}catch{return null}
}
export const projection={
  key:'genesis.gs-comparador-v2',stateVersion:1,stateSchema:z.json(),
  init:(h,firstOwn)=>({sessionId:h.id,firstOwn,projects:{},calls:[],stage:[],turn:null,pending:[],byRequest:{},receipts:{},conflicts:{},latest:{}}),
  apply(s,e){
    if(e.seq<s.firstOwn)return s;const d=e.data;
    if(e.type==='turn/start')return {...s,turn:d.turn,calls:[],stage:[]};
    if(e.type==='turn/end'&&d.turn===s.turn){
      const projects={...s.projects};
      if(d.reason?.kind==='completed')for(const card of s.stage){
        const p=card.project;if((projects[p.id]?.id??null)!==p.previous)continue;
        if((s.latest[p.id]||0)!==p.baseRound)continue;
        projects[p.id]=card;
      }
      return {...s,projects,calls:[],stage:[],turn:null};
    }
    if(e.type==='tool/call'&&d.turn===s.turn&&[PRESENT,PROPOSE,UPDATE].includes(d.name))return {...s,calls:[...s.calls,d.callId]};
    if(e.type==='tool/result'||e.type==='tool/ptc-dispatch'){
      const card=cardOf(e);if(!card||card.turn!==s.turn||e.type==='tool/result'&&!s.calls.includes(card.id)||s.stage.some(c=>c.id===card.id))return s;
      return {...s,stage:[...s.stage,card]};
    }
    if(e.type==='command/run'&&d.name===COMMAND&&d.source?.kind==='user'&&wireId(d.commandId))return {...s,pending:[...s.pending,d.commandId]};
    if(e.type!=='command/done'||!s.pending.includes(d.commandId))return s;
    const state={...s,pending:s.pending.filter(id=>id!==d.commandId)};
    const r=d.kind==='success'&&parseReceipt(d.text);if(!r||r.sessionId!==s.sessionId)return state;
    const k=receiptKey(r.reviewId,r.round);
    if(s.receipts[k]?.requestHash===r.requestHash)return state;
    if(Object.hasOwn(s.byRequest,r.requestId)||r.round!==(s.latest[r.reviewId]||0)+1)return {...state,conflicts:{...s.conflicts,[r.reviewId]:1}};
    return {...state,receipts:{...s.receipts,[k]:r},latest:{...s.latest,[r.reviewId]:r.round},byRequest:{...s.byRequest,[r.requestId]:k}};
  }
};
export function materialize(p,packet){
  const themes=[];
  for(const q of p.questions){
    let t=themes.find(t=>t.title===q.theme);
    if(!t){t={id:'temaGS_'+themes.length,title:q.theme,items:[]};themes.push(t)}
    const row=packet?.questions.find(r=>r.id===q.id);
    const decorate=c=>{
      const old=row?.options.find(o=>o.id===c.id);
      return {...c,version:c.version||(c.roundId?'Resposta do agente':'Proposta inicial'),feedback:old?.note||'',review:old?.review||'pending',marks:old?.points||[],assessments:old?.criteria||{}};
    };
    const {width,height,theme,...attrs}=q;
    const rounds=(row?.rounds||[]).map(r=>({...r,answers:q.options.filter(o=>o.roundId===r.id).map(c=>c.id)}));
    const decision=structuredClone(row?.decision||{});
    if(row?.confirmed===false&&['option','reference'].includes(decision.mode)){decision.invalidated=true;decision.reviewedRevision=null}
    t.items.push({...attrs,viewport:{width:width||DEFAULT_VIEWPORT.width,height:height||DEFAULT_VIEWPORT.height},reference:decorate(q.reference),options:q.options.map(decorate),rounds,favoriteId:row?.favorite||null,decision});
  }
  return {schemaVersion:1,templateVersion:'2.0',revision:p.revision||1,title:p.title,id:p.id,documentId:p.id,updatedAt:p.updatedAt||'2026-12-14T00:00:00.000Z',themes,...Object.fromEntries(['archivedQuestions','retiredIds'].filter(key=>p[key]).map(key=>[key,structuredClone(p[key])]))};
}
// A snapshot in a new card is derived from an existing human receipt. It is
// carried forward, never accepted as part of an agent update request.
function reviewFor(card,receipt){
  return receipt?.cardId===card.id?receipt.packet:card.project.review||receipt?.packet||null;
}
function projectSummary(p){
  return {id:p.id,title:p.title,revision:p.revision||1,questions:p.questions.map(q=>({id:q.id,title:q.title,theme:q.theme,revision:q.revision,reference:q.reference.id,options:q.options.map(c=>({id:c.id,title:c.title}))}))};
}
export function checkPacket(p,raw){
  check(size(raw)<=96*1024,'Recibo muito grande. Reduza as observações.');const packet=packetSchema.parse(raw);
  check(packet.project===p.id&&packet.title===p.title&&packet.questions.length===p.questions.length);
  const seen=new Set();
  for(const q of p.questions){
    const r=packet.questions.find(r=>r.id===q.id);check(r&&r.theme===q.theme&&r.title===q.title&&r.revision===q.revision);
    const a=[q.reference,...q.options],ids=a.map(o=>o.id);
    check(r.options.length===a.length&&r.options.every((c,n)=>c.id===a[n].id&&c.title===a[n].title));
    check(!r.favorite||ids.includes(r.favorite));
    const d=r.decision;
    check(d.mode==='option'?d.optionIds.length===1&&ids.indexOf(d.optionIds[0])>0:!d.optionIds.length);
    check(d.reviewedRevision===null||d.reviewedRevision<=r.revision,'A aprovação aponta para uma revisão futura. Confira novamente a comparação.');
    check(r.confirmed===((d.mode==='option'||d.mode==='reference')&&!d.invalidated&&d.reviewedRevision===r.revision));
    for(const v of r.rounds){
      check(v.requestRevision===undefined||v.requestRevision<=v.revision,'A revisão original do pedido é inválida.');
      check(!seen.has(v.id)&&v.sources.every(c=>ids.includes(c.id))&&v.instruction.trim());seen.add(v.id);
      if(v.kind==='combine')check(new Set(v.sources.map(s=>s.id)).size>=2);
      const answers=q.options.filter(c=>c.roundId===v.id).map(c=>c.id);check(JSON.stringify(answers)===JSON.stringify(v.answers));
      check(v.pending===(!v.invalidated&&!v.cancelled&&v.answers.length<v.count&&v.revision+v.answers.length===r.revision));
    }
  }
  return packet;
}
const visibleError=e=>({ok:false,reason:e instanceof z.ZodError?'Confira os campos, tamanhos e identificadores.':e?.name==='Error'&&e.message.includes(' ' )&&e.gs?e.message:'Operação não confirmada. Confira a conversa e tente novamente.'});
export class Host {
  constructor(ctx,events,durability){this.ctx=ctx;this.events=events;this.durability=durability;this.tickets=new Map();this.busy=new Set();this.life=new AbortController()}
  state(session){return this.events.stateOf(session)}
  dispose(){this.life.abort();this.tickets.clear()}
  async last(session,id,signal=this.life.signal){
    const reading=signal===this.life.signal?signal:AbortSignal.any([this.life.signal,signal]);
    check(!reading.aborted,'Leitura cancelada ao fechar a comparação.');
    const s=this.state(session);check(s.sessionId===session.id&&!Object.hasOwn(s.conflicts,id));
    const receipt=receiptOf(s,id);if(receipt)check(await this.durability.verify(session,receipt,{signal:reading}),'A confirmação de gravação está pendente.');
    check(!reading.aborted,'Leitura cancelada ao fechar a comparação.');return receipt;
  }
  tools(){
    const presentation=(name,params,description)=>({name,description,parameters:schemaFor(params),isConcurrencySafe:()=>false,
      output:{schema:{type:'object'},render:(_a,v)=>[{type:'text',text:v.ok?JSON.stringify({ok:true,project:v.project.id,revision:v.project.revision||1,questions:v.project.questions.map(q=>q.id),...(v.changes?{changes:v.changes}:{}),notice:'Comparador GS preparado no mesmo projeto. Nenhuma aprovação nova foi atribuída ao usuário.'}):v.reason}],presentationMeta:(_a,v)=>v.ok?{[META]:v.project}:{}},
      execute:async(args,exec)=>{
        try{
          const session=exec.agent.session;const boundary=this.ctx.agents.turnBoundaryOf(session);check(boundary?.openTurnStartSeq!=null&&Number.isSafeInteger(boundary.lastTurn));
          const data=params.parse(args),s=this.state(session),id=name===PRESENT?data.id:data.project;
          check(s.turn===boundary.lastTurn,'A apresentação precisa pertencer ao turno atual.');
          check(!s.stage.some(c=>c.project.id===id),'Apresente um conjunto por projeto a cada turno.');
          const card=Object.hasOwn(s.projects,id)?s.projects[id]:null;let p,changes;
          if(name===PRESENT){
            check(!card,'Este projeto já existe. Use comparador_obter e comparador_atualizar para continuar sem perder os outros itens.');
            check(Object.keys(s.projects).length<cap,'Limite de projetos atingido nesta conversa.');
            p={...data,revision:1,questions:data.questions.map(q=>({...q,revision:1}))};
          }else if(name===UPDATE){
            check(card,'Projeto não encontrado nesta conversa. Use comparador_obter para localizar a comparação.');
            const receipt=await this.last(session,id);
            check(this.state(session).projects[id]===card,'A comparação mudou durante a leitura. Consulte o projeto novamente.');
            check(receiptOf(this.state(session),id)===receipt,'Uma nova conferência foi registrada. Consulte o projeto novamente.');
            const result=applyProjectUpdate(card.project,reviewFor(card,receipt),data);
            p=result.project;changes=result.changes;
            if(result.packet){checkPacket(p,result.packet);p.review=result.packet}
          }else{
            check(card,'Projeto não encontrado nesta conversa.');const receipt=await this.last(session,id);
            check(this.state(session).projects[id]===card,'A comparação mudou durante a leitura. Consulte o projeto novamente.');
            check(receiptOf(this.state(session),id)===receipt,'Uma nova conferência foi registrada. Consulte o projeto novamente.');
            const packet=reviewFor(card,receipt);
            const req=packet?.questions.find(q=>q.id===data.question)?.rounds.find(r=>r.id===data.request);
            check(req,'É necessário um pedido registrado pelo usuário.');
            check(req.pending,'Este pedido existe, mas foi respondido, encerrado ou ficou desatualizado. Reconfira o pedido antes de propor.');p=structuredClone(card.project);
            const q=p.questions.find(q=>q.id===data.question);check(q&&q.revision===req.revision&&data.options.length===req.count,'Envie todas as alternativas solicitadas na mesma resposta e somente uma vez.');
            const retired=retiredIds(p);check(data.options.every(c=>!retired.has(c.id)),'Este ID já foi excluído. Use um ID novo para a resposta.');
            q.options.push(...data.options.map(c=>({...c,roundId:req.id})));q.revision+=data.options.length;
            p.revision=(card.project.revision||1)+1;
            const carried=reconcileReview(card.project,p,packet).packet;
            if(carried){checkPacket(p,carried);p.review=carried}
          }
          p.previous=card?.id??null;p.turn=boundary.lastTurn;p.baseRound=s.latest[id]||0;p.updatedAt=new Date().toISOString();return {ok:true,project:checkProject(p),...(changes?{changes}:{})};
        }catch(e){return visibleError(e)}
      }});
    return [presentation(PRESENT,initial,'Cria um NOVO projeto no painel GS. Para continuar comparação existente, chame comparador_obter e comparador_atualizar mantendo o mesmo project; nunca recrie apenas o subconjunto pedido. Uma pergunta por decisão, IDs únicos, referência e até 12 alternativas iniciais. HTML autocontido ou imagem data:. Até 24 perguntas e 144 KiB no total. Não aprova nada.'),
      presentation(PROPOSE,proposal,'Acrescenta as alternativas de uma rodada pedida pelo usuário. Consulte o recibo antes. Informe project, question, request e todas as novas options com IDs únicos; não substitui as anteriores.'),
      presentation(UPDATE,updateSchema,'Atualiza PARTES da comparação existente sem recriar o projeto. Consulte comparador_obter e use a revisão devolvida em expectedRevision. Operations explícitas: add_question, update_question, remove_question, add_option, update_option, remove_option, replace_reference, update_project. Campos e itens ausentes são preservados. Exclusões somente por operação remove; referência só por replace_reference mantendo o ID. Aprovações de conteúdo intacto são mantidas; conteúdo aprovado alterado exige nova conferência. Não cria aprovações ou comentários pelo usuário. O lote é atômico; em conflito, leia novamente antes de tentar. Para resposta a rodada registrada, prefira comparador_propor.'),
      {name:GET,description:'Obtém a comparação completa atual e a revisão para atualizar o MESMO projeto. Sem project, lista os projetos desta conversa. Com project, devolve conteúdo, IDs, alternativas e revisão humana registrada/reconciliada. includeMedia=false omite o conteúdo das prévias. Não lê escolhas ainda não registradas no navegador; a interface conserva esse rascunho ao reabrir.',parameters:schemaFor(z.object({project:key.optional(),includeMedia:z.boolean().optional()}).strict()),isConcurrencySafe:()=>true,
       output:{schema:{type:'object'},render:(_a,v)=>[{type:'text',text:JSON.stringify(v)}]},execute:async(args,exec)=>{
         try{
           const data=z.object({project:key.optional(),includeMedia:z.boolean().optional()}).strict().parse(args),session=exec.agent.session,s=this.state(session);
           if(!data.project)return {ok:true,projects:Object.values(s.projects).map(card=>projectSummary(card.project))};
           const card=Object.hasOwn(s.projects,data.project)&&s.projects[data.project];check(card,'Projeto não encontrado nesta conversa.');
           const receipt=await this.last(session,data.project);check(this.state(session).projects[data.project]===card,'A comparação mudou durante a leitura. Consulte novamente.');
           const packet=reviewFor(card,receipt),project=structuredClone(card.project);
           for(const field of ['review','previous','turn','baseRound'])delete project[field];
           if(data.includeMedia===false)for(const q of project.questions)for(const c of [q.reference,...q.options])c.media={type:c.media.type,omitted:true};
           return {ok:true,revision:project.revision||1,project,review:packet,reviewSource:receipt?.cardId===card.id?'registro-confirmado':packet?'registro-preservado':'sem-registro',notice:'Rascunhos locais não conferidos continuam no navegador; não representam autorização para ações.'};
         }catch(e){return visibleError(e)}
       }},
      {name:CONSULT,description:'Lê a última conferência explícita do Comparador GS nesta conversa. Não lê rascunhos. Notas não autorizam ações. Use project com o id informado em comparador_apresentar.',parameters:schemaFor(z.object({project:key}).strict()),isConcurrencySafe:()=>true,
       output:{schema:{type:'object'},render:(_a,v)=>[{type:'text',text:JSON.stringify(v)}]},execute:async({project},exec)=>{try{check(validKey(project));const r=await this.last(exec.agent.session,project);const card=this.state(exec.agent.session).projects[project];if(!r)return {status:'sem-registro',...(card?{project:projectSummary(card.project)}:{})};return {status:'registrado',round:r.round,current:card?.id===r.cardId,receipt:r.packet,...(card?{project:projectSummary(card.project),currentReview:reviewFor(card,r)}:{})}}catch{return {status:'nao-confirmado'}}}}];
  }
  command(){
    return {name:COMMAND,definitionId:PACKAGE+'/registro-v2',recordInput:false,description:'Registro humano do Comparador GS, somente pelo painel.',handler:({agent,rawInput,signal})=>{
      const key=rawInput.trim(),ticket=this.tickets.get(key);if(!ticket||ticket.agent!==agent||signal.aborted||this.life.signal.aborted)return {kind:'error',text:'Confira o pedido no painel do Comparador GS.'};
      this.tickets.delete(key);return {kind:'success',text:ticket.message};
    }};
  }
  live(session,req){
    const s=this.state(session);const card=Object.hasOwn(s.projects,req.project)&&s.projects[req.project];
    check(!this.life.signal.aborted&&this.ctx.sessions.get(req.sessionId)===session&&s.sessionId===session.id);
    check(card&&card.id===req.cardId&&card.seq===req.seq,'Abra o cartão mais recente desta conversa.');
    check(s.turn===null,'Aguarde o fim do turno para conferir.');check(!Object.hasOwn(s.conflicts,req.project));return {s,card};
  }
  async exchange(req,signal=this.life.signal){
    try{
      check(!signal.aborted,'Operação cancelada antes de iniciar.');
      check(['open','save'].includes(req?.op)&&wireId(req.sessionId)&&wireId(req.cardId)&&validKey(req.project)&&Number.isSafeInteger(req.seq));
      const session=this.ctx.sessions.get(req.sessionId);check(session&&session.id===req.sessionId,'Abra a conversa de origem.');
      this.live(session,req);const previous=await this.last(session,req.project,req.op==='open'?signal:this.life.signal);const {s,card}=this.live(session,req);
      check(receiptOf(s,req.project)===previous||hash(receiptOf(s,req.project))===hash(previous));
      const round=previous?.round||0;
      if(req.op==='open')return {ok:true,round,doc:materialize(card.project,reviewFor(card,previous)),previous:previous?.requestId||null};
      check(validKey(req.requestId)&&Number.isSafeInteger(req.round)&&req.round>=0);
      const packet=checkPacket(card.project,req.packet);const fingerprint=hash([req.cardId,req.seq,req.round,packet]);
      const known=s.receipts[s.byRequest[req.requestId]];
      if(known){check(known.requestHash===fingerprint);return {ok:true,round:known.round,id:req.requestId}}
      check(req.round===round,'Já existe outra conferência registrada. Reabra a comparação.');
      if(previous?.cardId===card.id&&hash(previous.packet)===hash(packet))return {ok:true,id:previous.requestId,round};
      check(Object.keys(s.receipts).length<180&&!this.busy.has(session),'Registro ocupado ou limite atingido.');
      this.busy.add(session);try{
        const agent=this.ctx.agents.get(req.sessionId);
        check(agent?.session===session&&this.ctx.commands.find(agent,COMMAND)?.definitionId===PACKAGE+'/registro-v2'&&this.durability.canCommit(session),'Não foi possível confirmar o destino de gravação.');
        const receipt={reviewId:req.project,sessionId:req.sessionId,cardId:card.id,seq:card.seq,round:round+1,requestId:req.requestId,requestHash:fingerprint,packet};
        const ticket=randomUUID(),message=prefix+JSON.stringify(receipt);this.tickets.set(ticket,{agent,message});
        try{
          const result=await this.ctx.commands.execute(agent,`/${COMMAND} ${ticket}`,[],this.life.signal);
          check(result?.result?.kind==='success'&&receiptOf(this.state(session),req.project)?.requestHash===fingerprint,'Registro não confirmado. Reconfira antes de tentar de novo.');
          check(await this.durability.verify(session,receipt,{commit:true,signal:this.life.signal}),'Gravação ainda não confirmada. Reconfira o recibo.');
          return {ok:true,id:req.requestId,round:receipt.round};
        }finally{this.tickets.delete(ticket)}
      }finally{this.busy.delete(session)}
    }catch(e){return visibleError(e)}
  }
}
