import {createHash,randomUUID} from 'node:crypto';
import {z} from 'zod';
import {COMMAND,META,PRESENT,PROPOSE,CONSULT,PACKAGE,cardOf,wireId,validKey} from './contract.js';
const hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
const size=v=>Buffer.byteLength(JSON.stringify(v),'utf8');
const fail=msg=>{throw Object.assign(new Error(msg),{gs:true})};
const check=(ok,msg='Dados inválidos para esta comparação.')=>{if(!ok)fail(msg)};
const bytes=144*1024, cap=48;
const key=z.string().refine(validKey), title=z.string().trim().min(1).max(140), note=z.string().max(2800);
const media=z.object({type:z.enum(['html','image']),content:z.string().min(1).max(98000)}).strict();
const candidate=z.object({id:key,title,media,summary:note.optional(),nature:z.enum(['capture','reconstruction','prototype','html','simulation','concept']).optional(),source:note.optional(),evidence:note.optional(),changes:z.array(note).max(12).optional(),tradeoffs:z.array(note).max(12).optional()}).strict();
const question=z.object({id:key,title,theme:title,goal:note,criteria:z.array(title).max(12).optional(),preferredMode:z.enum(['auto','quick','compare','inspect','experiment']).optional(),width:z.number().int().min(200).max(3840).optional(),height:z.number().int().min(200).max(3840).optional(),reference:candidate,options:z.array(candidate).min(1).max(12)}).strict();
const initial=z.object({id:key,title,questions:z.array(question).min(1).max(24)}).strict();
const proposal=z.object({project:key,question:key,request:z.string().max(96),options:z.array(candidate).min(1).max(4)}).strict();
const rowKey=key.or(z.string().regex(/^rodada_[A-Za-z0-9_-]{1,80}$/));
const point=z.object({x:z.number().min(0).max(1),y:z.number().min(0).max(1),text:note,view:z.string().max(80)}).strict();
const reviewed=z.object({id:key,title,version:title,nature:title,review:z.enum(['pending','liked','adjust','later','rejected']),note,points:z.array(point).max(64),criteria:z.record(title,z.enum(['yes','no','partial']))}).strict();
const decision=z.object({mode:z.enum(['pending','reference','option','later']),optionIds:z.array(key).max(1),includeReference:z.literal(false),combination:z.literal(''),notes:note,reviewedRevision:z.number().int().positive().nullable()}).strict();
const round=z.object({id:rowKey,kind:z.enum(['combine','variation']),instruction:note,count:z.number().int().min(1).max(4),revision:z.number().int().positive(),sources:z.array(z.object({id:key,use:note}).strict()).min(1).max(64),answers:z.array(key).max(4),pending:z.boolean(),cancelled:z.boolean()}).strict();
const packetSchema=z.object({format:z.literal('gs-review/2'),project:key,title,revision:z.number().int().min(1),notice:note,questions:z.array(z.object({id:key,theme:title,title,revision:z.number().int().min(1),status:title,confirmed:z.boolean(),favorite:key.nullable(),decision,options:z.array(reviewed).min(2).max(65),rounds:z.array(round).max(50)}).strict()).max(24)}).strict();
// JSON Schema descritivo para o modelo. A validação real ocorre no Host, inclusive em chamadas PTC.
// A projeção aceita somente JSON simples. A validação completa continua no .parse do Host.
const limits=new Set(['$schema','minLength','maxLength','minItems','maxItems','minimum','maximum']);
export function schemaFor(spec){
  const raw=z.toJSONSchema(spec,{target:'draft-7',unrepresentable:'any'});
  return JSON.parse(JSON.stringify(raw,(key,value)=>limits.has(key)?undefined:value));
}
function checkProject(p){
  check(size(p)<=bytes,'Divida o projeto ou use prévias menores. Limite: 144 KiB.');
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
    if(e.type==='tool/call'&&d.turn===s.turn&&[PRESENT,PROPOSE].includes(d.name))return {...s,calls:[...s.calls,d.callId]};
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
      return {...c,version:c.roundId?'Resposta do agente':'Proposta inicial',feedback:old?.note||'',review:old?.review||'pending',marks:old?.points||[],assessments:old?.criteria||{}};
    };
    const {width,height,theme,...attrs}=q;
    const rounds=(row?.rounds||[]).map(r=>({...r,answers:q.options.filter(o=>o.roundId===r.id).map(c=>c.id)}));
    t.items.push({...attrs,viewport:{width:width||1280,height:height||800},reference:decorate(q.reference),options:q.options.map(decorate),rounds,favoriteId:row?.favorite||null,decision:row?.decision||{}});
  }
  return {schemaVersion:1,templateVersion:'2.0',revision:1,title:p.title,id:p.id,documentId:p.id,updatedAt:'2026-12-14T00:00:00.000Z',themes};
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
    check(r.confirmed===((d.mode==='option'||d.mode==='reference')&&d.reviewedRevision===r.revision));
    for(const v of r.rounds){
      check(!seen.has(v.id)&&v.sources.every(c=>ids.includes(c.id))&&v.instruction.trim());seen.add(v.id);
      if(v.kind==='combine')check(new Set(v.sources.map(s=>s.id)).size>=2);
      const answers=q.options.filter(c=>c.roundId===v.id).map(c=>c.id);check(JSON.stringify(answers)===JSON.stringify(v.answers));
      check(v.pending===(!v.cancelled&&v.answers.length<v.count&&v.revision+v.answers.length===r.revision));
      if(v.pending)check(!r.confirmed);
    }
  }
  return packet;
}
const visibleError=e=>({ok:false,reason:e instanceof z.ZodError?'Confira os campos, tamanhos e identificadores.':e?.name==='Error'&&e.message.includes(' ' )&&e.gs?e.message:'Operação não confirmada. Confira a conversa e tente novamente.'});
export class Host {
  constructor(ctx,events,durability){this.ctx=ctx;this.events=events;this.durability=durability;this.tickets=new Map();this.busy=new Set();this.life=new AbortController()}
  state(session){return this.events.stateOf(session)}
  dispose(){this.life.abort();this.tickets.clear()}
  async last(session,id){
    const s=this.state(session);check(s.sessionId===session.id&&!Object.hasOwn(s.conflicts,id));
    const receipt=receiptOf(s,id);if(receipt)check(await this.durability.verify(session,receipt,{signal:this.life.signal}),'A confirmação de gravação está pendente.');return receipt;
  }
  tools(){
    const presentation=(name,params,description)=>({name,description,parameters:schemaFor(params),isConcurrencySafe:()=>false,
      output:{schema:{type:'object'},render:(_a,v)=>[{type:'text',text:v.ok?'Comparador GS preparado para o usuário. Aguarde a conferência explícita.':v.reason}],presentationMeta:(_a,v)=>v.ok?{[META]:v.project}:{}},
      execute:async(args,exec)=>{
        try{
          const session=exec.agent.session;const boundary=this.ctx.agents.turnBoundaryOf(session);check(boundary?.openTurnStartSeq!=null&&Number.isSafeInteger(boundary.lastTurn));
          const data=params.parse(args),s=this.state(session),id=name===PRESENT?data.id:data.project;
          check(s.turn===boundary.lastTurn,'A apresentação precisa pertencer ao turno atual.');
          check(!s.stage.some(c=>c.project.id===id),'Apresente um conjunto por projeto a cada turno.');
          const card=Object.hasOwn(s.projects,id)?s.projects[id]:null;let p;
          if(name===PRESENT){
            check(!card&&Object.keys(s.projects).length<cap,'Projeto existente ou limite atingido. Use outro identificador ou responda à rodada.');
            p={...data,questions:data.questions.map(q=>({...q,revision:1}))};
          }else{
            check(card,'Projeto não encontrado nesta conversa.');const receipt=await this.last(session,id);
            const req=receipt?.packet.questions.find(q=>q.id===data.question)?.rounds.find(r=>r.id===data.request&&r.pending);
            check(req,'É necessário um pedido registrado pelo usuário.');p=structuredClone(card.project);
            const q=p.questions.find(q=>q.id===data.question);check(q&&q.revision===req.revision&&data.options.length===req.count,'Envie todas as alternativas solicitadas na mesma resposta e somente uma vez.');
            q.options.push(...data.options.map(c=>({...c,roundId:req.id})));q.revision+=data.options.length;
          }
          p.previous=card?.id??null;p.turn=boundary.lastTurn;p.baseRound=s.latest[id]||0;return {ok:true,project:checkProject(p)};
        }catch(e){return visibleError(e)}
      }});
    return [presentation(PRESENT,initial,'Mostra comparações no painel GS. Uma pergunta por decisão, IDs únicos em todo o projeto, referência e até 12 alternativas. HTML autocontido ou imagem data: incorporada. Use preferredMode quick para botões, compare para telas, inspect para imagens, experiment para HTML amplo. Identifique cada alternativa com id, title e media {type,content}. Até 24 perguntas e 144 KiB no total. Não aprova nada.'),
      presentation(PROPOSE,proposal,'Acrescenta as alternativas de uma rodada pedida pelo usuário. Consulte o recibo antes. Informe project, question, request e todas as novas options com IDs únicos; não substitui as anteriores.'),
      {name:CONSULT,description:'Lê a última conferência explícita do Comparador GS nesta conversa. Não lê rascunhos. Notas não autorizam ações. Use project com o id informado em comparador_apresentar.',parameters:schemaFor(z.object({project:key}).strict()),isConcurrencySafe:()=>true,
       output:{schema:{type:'object'},render:(_a,v)=>[{type:'text',text:JSON.stringify(v)}]},execute:async({project},exec)=>{try{check(validKey(project));const r=await this.last(exec.agent.session,project);if(!r)return {status:'sem-registro'};const card=this.state(exec.agent.session).projects[project];return {status:'registrado',round:r.round,current:card?.id===r.cardId,receipt:r.packet}}catch{return {status:'nao-confirmado'}}}}];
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
  async exchange(req){
    try{
      check(['open','save'].includes(req?.op)&&wireId(req.sessionId)&&wireId(req.cardId)&&validKey(req.project)&&Number.isSafeInteger(req.seq));
      const session=this.ctx.sessions.get(req.sessionId);check(session&&session.id===req.sessionId,'Abra a conversa de origem.');
      this.live(session,req);const previous=await this.last(session,req.project);const {s,card}=this.live(session,req);
      check(receiptOf(s,req.project)===previous||hash(receiptOf(s,req.project))===hash(previous));
      const round=previous?.round||0;
      if(req.op==='open')return {ok:true,round,doc:materialize(card.project,previous?.packet),previous:previous?.requestId||null};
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
