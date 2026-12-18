// Atualizações incrementais do projeto do Host. Nunca recebe avaliações do agente.
// Não altera os objetos de entrada: uma operação inválida aborta o lote inteiro.
const updateKey=v=>typeof v==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.-]{0,95}$/.test(v)&&!['__proto__','prototype','constructor'].includes(v);

export const UPDATE_OPS=Object.freeze(['update_project','add_question','update_question','remove_question','add_option','update_option','remove_option','replace_reference']);
export const QUESTION_FIELDS=Object.freeze(['title','theme','goal','constraints','criteria','preferredMode','width','height']);
export const CANDIDATE_FIELDS=Object.freeze(['title','media','summary','nature','source','evidence','changes','tradeoffs','preserved','rationale','benefits','version']);
const clone=value=>structuredClone(value);
const fail=message=>{throw Object.assign(new Error(message),{gs:true})};
const requireThat=(condition,message)=>{if(!condition)fail(message)};
const plain=value=>value&&typeof value==='object'&&!Array.isArray(value);
const canonical=value=>Array.isArray(value)?value.map(canonical):plain(value)?Object.fromEntries(Object.keys(value).sort().map(key=>[key,canonical(value[key])])):value;
const equal=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
const allCandidates=q=>[q.reference,...q.options];
const pendingDecision=notes=>({mode:'pending',optionIds:[],includeReference:false,combination:'',notes:notes||'',reviewedRevision:null});
const approved=row=>['option','reference'].includes(row?.decision?.mode)&&row.decision.reviewedRevision===row.revision;
const contextOf=q=>({title:q.title||'',goal:q.goal||'',criteria:q.criteria||[],constraints:q.constraints||'',width:q.width||960,height:q.height||600});
// O painel completa campos opcionais; isso não representa mudança da proposta.
// Dimensões de exibição pertencem ao contexto da pergunta, não aos bytes da mídia.
const mediaOf=c=>({type:c?.media?.type||'empty',content:c?.media?.content||'',caption:c?.media?.caption||''});
const contentOf=c=>c?{
  id:c.id,title:c.title||'',media:mediaOf(c),nature:c.nature||'auto',
  ...Object.fromEntries(['summary','source','evidence','rationale'].map(key=>[key,c[key]||''])),
  ...Object.fromEntries(['changes','tradeoffs','preserved','benefits'].map(key=>[key,c[key]||[]]))
}:null;
const hasChanged=(a,b)=>!a||!b||!equal(contentOf(a),contentOf(b));
const rowTitle=c=>c.roundId?'Resposta do agente':'Proposta inicial';
function emptyReview(c){return {id:c.id,title:c.title,version:c.version||rowTitle(c),nature:({capture:'Captura real',reconstruction:'Reconstrução visual',prototype:'Protótipo interativo',simulation:'Simulação',concept:'Proposta conceitual'})[c.nature]||(c.media.type==='image'?'Imagem':'HTML interativo'),review:'pending',note:'',points:[],criteria:{}}}
function selectedChanged(before,after,row){
  if(!equal(contextOf(before),contextOf(after))||hasChanged(before.reference,after.reference))return true;
  return row.decision.mode==='option'&&row.decision.optionIds.some(id=>hasChanged(before.options.find(c=>c.id===id),after.options.find(c=>c.id===id)));
}
function archive(target,key,value){
  const entries=target[key]??=[];
  if(entries.some(entry=>equal(entry,value)))return;
  requireThat(entries.length<150,'O histórico arquivado chegou a 150 entradas. Exporte uma cópia antes de continuar.');
  entries.push(clone(value));
}
function questionHistory(question,row,revision){
  return {question:{id:question.id,title:question.title,theme:question.theme,goal:question.goal,criteria:clone(question.criteria||[]),reference:{id:question.reference.id,title:question.reference.title},options:question.options.map(c=>({id:c.id,title:c.title}))},review:row?clone(row):null,reason:'Pergunta excluída explicitamente',atRevision:revision};
}
function archiveReviewChanges(before,after,row){
  if(!row)return;
  const ids=new Set(allCandidates(after).map(x=>x.id));
  for(const round of row.rounds||[])if(round.sources.some(s=>!ids.has(s.id))||round.answers.some(id=>!ids.has(id)))archive(after,'archivedRounds',{...round,reason:'Fonte ou resposta removida explicitamente',atRevision:after.revision,sources:round.sources.map(s=>({...s,title:allCandidates(before).find(c=>c.id===s.id)?.title||s.id})),answerTitles:Object.fromEntries(round.answers.map(id=>[id,before.options.find(c=>c.id===id)?.title||id]))});
  if(row.decision.optionIds.some(id=>!ids.has(id)))archive(after,'archivedDecisions',{decision:row.decision,revision:row.revision,reason:'Alternativa da decisão removida explicitamente',atRevision:after.revision,optionTitles:Object.fromEntries(row.decision.optionIds.map(id=>[id,before.options.find(c=>c.id===id)?.title||id]))});
  for(const old of before.options)if(!ids.has(old.id)){
    const review=row.options.find(x=>x.id===old.id);
    if(review)archive(after,'archivedReviews',{candidate:old.id,title:old.title,review:clone(review),reason:'Alternativa removida explicitamente',atRevision:after.revision});
  }
  for(const c of allCandidates(after)){
    const old=allCandidates(before).find(x=>x.id===c.id),review=row.options.find(x=>x.id===c.id);
    if(old&&review&&hasChanged(old,c)){
      if(!equal(mediaOf(old),mediaOf(c))&&review.points?.length){
        c.archivedMarks=clone(c.archivedMarks||old.archivedMarks||[]);
        for(const mark of review.points)if(!c.archivedMarks.some(value=>equal(value,mark)))c.archivedMarks.push(clone(mark));
      }
      archive(after,'archivedReviews',{candidate:c.id,title:old.title,review:clone(review),reason:'Conteúdo da alternativa alterado',atRevision:after.revision});
    }
  }
}

/** Deriva a revisão atual exclusivamente de uma revisão humana anterior. */
export function reconcileReview(previous,next,packet){
  const invalidated=[],retained=[];
  if(!packet)return {packet:null,invalidated,retained};
  requireThat(packet.project===previous.id&&next.id===previous.id,'O recibo pertence a outro projeto.');
  const review=clone(packet);review.title=next.title;review.revision=next.revision||1;
  review.questions=next.questions.map(q=>{
    const before=previous.questions.find(x=>x.id===q.id),old=packet.questions.find(x=>x.id===q.id);
    if(!before||!old)return {id:q.id,theme:q.theme,title:q.title,revision:q.revision||1,status:'Em análise',confirmed:false,favorite:null,decision:pendingDecision(),options:allCandidates(q).map(emptyReview),rounds:[]};
    const row=clone(old),ids=new Set(allCandidates(q).map(c=>c.id));
    Object.assign(row,{id:q.id,theme:q.theme,title:q.title,revision:q.revision});
    row.options=allCandidates(q).map(c=>{
      const oldCandidate=allCandidates(before).find(x=>x.id===c.id),saved=old.options.find(x=>x.id===c.id);
      const result=saved?{...clone(saved),id:c.id,title:c.title}:emptyReview(c);
      if(saved&&hasChanged(oldCandidate,c)){
        // Comentários permanecem, mas a avaliação e os pontos antigos não se aplicam à nova mídia.
        result.review='pending';result.criteria={};
        if(!equal(mediaOf(oldCandidate),mediaOf(c)))result.points=[];
      }
      return result;
    });
    row.favorite=ids.has(row.favorite)?row.favorite:null;
    const missingSelection=row.decision.optionIds.some(id=>!q.options.some(c=>c.id===id));
    const wasApproved=approved(old);
    if(missingSelection){
      row.decision=pendingDecision(row.decision.notes);row.confirmed=false;
      if(wasApproved)invalidated.push(q.id);
    }else if(wasApproved){
      if(selectedChanged(before,q,old)){row.confirmed=false;invalidated.push(q.id)}
      else{row.decision.reviewedRevision=q.revision;row.confirmed=true;retained.push(q.id)}
    }else row.confirmed=approved(row);
    row.rounds=(old.rounds||[]).filter(r=>r.sources.every(s=>ids.has(s.id))&&r.answers.every(id=>q.options.some(c=>c.id===id))).map(r=>{
      const value=clone(r);value.answers=q.options.filter(c=>c.roundId===r.id).map(c=>c.id);
      value.pending=!value.cancelled&&value.answers.length<value.count&&value.revision+value.answers.length===q.revision;
      // Uma aprovação anterior não é apagada pelo mero pedido de outras opções.
      return value;
    });
    row.status=row.confirmed?(row.decision.mode==='reference'?'Original mantido':'Aprovada'):['reference','option'].includes(row.decision.mode)?'Revisar alterações':row.rounds.some(r=>r.pending)?'Aguardando proposta':row.decision.mode==='later'?'Adiada':'Em análise';
    return row;
  });
  return {packet:review,invalidated,retained};
}

function assignFields(target,changes,allowed){
  requireThat(plain(changes)&&Object.keys(changes).length>0,'Informe os campos que precisam mudar.');
  requireThat(Object.keys(changes).every(key=>allowed.includes(key)),'A atualização contém um campo não permitido.');
  for(const [key,value] of Object.entries(changes))target[key]=clone(value);
}
function candidate(candidate){
  requireThat(plain(candidate)&&updateKey(candidate.id)&&typeof candidate.title==='string'&&plain(candidate.media),'Informe id, título e mídia da opção.');
  requireThat(Object.keys(candidate).every(key=>['id',...CANDIDATE_FIELDS].includes(key)),'Uma nova proposta não pode fornecer decisões ou comentários do usuário.');
  return clone(candidate);
}
function verifyIds(project){
  const ids=new Set([project.id]);
  for(const q of project.questions){
    requireThat(updateKey(q.id)&&!ids.has(q.id),'Use IDs únicos. Para alterar um item existente, use update.');ids.add(q.id);
    for(const c of allCandidates(q)){requireThat(updateKey(c.id)&&!ids.has(c.id),'Use IDs únicos. Para alterar uma opção existente, use update_option.');ids.add(c.id)}
  }
}

export function applyProjectUpdate(current,packet,input){
  requireThat(plain(input)&&input.project===current.id,'A atualização pertence a outro projeto.');
  requireThat(Number.isSafeInteger(input.expectedRevision)&&input.expectedRevision===(current.revision||1),'A comparação mudou. Use comparador_obter e confira a revisão atual antes de atualizar.');
  requireThat(Array.isArray(input.operations)&&input.operations.length>0&&input.operations.length<=100,'Informe de uma a 100 operações por atualização.');
  const next=clone(current),removedQuestions=[];
  for(const operation of input.operations){
    requireThat(plain(operation)&&UPDATE_OPS.includes(operation.op),'Operação de atualização desconhecida.');
    if(operation.op==='update_project'){assignFields(next,operation.changes,['title']);continue}
    if(operation.op==='add_question'){
      const q=operation.question;
      requireThat(plain(q)&&updateKey(q.id)&&typeof q.title==='string'&&typeof q.theme==='string'&&typeof q.goal==='string'&&Array.isArray(q.options),'Informe a pergunta completa para adicioná-la.');
      requireThat(Object.keys(q).every(key=>['id',...QUESTION_FIELDS,'reference','options'].includes(key)),'Uma nova pergunta não pode fornecer decisões ou histórico do usuário.');
      next.questions.push({...clone(q),reference:candidate(q.reference),options:q.options.map(candidate),revision:1});continue;
    }
    const q=next.questions.find(q=>q.id===operation.question);
    requireThat(q,'Pergunta não encontrada. Use o ID devolvido por comparador_obter.');
    if(operation.op==='remove_question'){
      const row=packet?.questions.find(row=>row.id===q.id);
      archive(next,'archivedQuestions',questionHistory(q,row,(current.revision||1)+1));
      next.questions=next.questions.filter(x=>x!==q);removedQuestions.push(q.id);continue;
    }
    if(operation.op==='update_question'){assignFields(q,operation.changes,QUESTION_FIELDS);continue}
    if(operation.op==='replace_reference'){
      requireThat(operation.reference?.id===q.reference.id,'Substitua explicitamente o conteúdo da referência mantendo seu ID.');q.reference=candidate(operation.reference);continue;
    }
    if(operation.op==='add_option'){q.options.push(candidate(operation.option));continue}
    const option=q.options.find(c=>c.id===operation.option);
    requireThat(option,'Alternativa não encontrada. A referência só muda com replace_reference.');
    if(operation.op==='update_option'){assignFields(option,operation.changes,CANDIDATE_FIELDS);continue}
    if(operation.op==='remove_option'){q.options=q.options.filter(c=>c!==option);continue}
  }
  verifyIds(next);
  const questionsChanged=[];
  for(const q of next.questions){
    const before=current.questions.find(x=>x.id===q.id);
    if(!before){questionsChanged.push(q.id);continue}
    if(equal(q,before))continue;
    questionsChanged.push(q.id);q.revision=(before.revision||1)+1;
    archiveReviewChanges(before,q,packet?.questions.find(x=>x.id===q.id));
  }
  const changed=questionsChanged.length>0||removedQuestions.length>0||next.title!==current.title;
  next.revision=(current.revision||1)+(changed?1:0);
  const result=reconcileReview(current,next,packet);
  return {project:next,packet:result.packet,changes:{operations:changed?input.operations.length:0,questionsChanged,removedQuestions,invalidated:result.invalidated,retained:result.retained}};
}

function projectFromDocument(doc){
  requireThat(doc?.schemaVersion===1&&Array.isArray(doc.themes),'Arquivo do Comparador GS inválido.');
  const p=clone(doc);delete p.themes;
  p.questions=doc.themes.flatMap(t=>t.items.map(i=>{
    const q={...clone(i),theme:t.title,_themeId:t.id,width:i.viewport?.width||960,height:i.viewport?.height||600};
    for(const key of ['viewport','decision','rounds','favoriteId'])delete q[key];
    return q;
  }));
  return p;
}
function packetFromDocument(doc){
  return {format:'gs-review/2',project:doc.id,title:doc.title,revision:doc.revision||1,notice:'Revisão local preservada; não representa autorização de execução.',questions:doc.themes.flatMap(t=>t.items.map(i=>({
    id:i.id,theme:t.title,title:i.title,revision:i.revision||1,status:'Em análise',confirmed:approved(i),favorite:i.favoriteId||null,decision:clone(i.decision||pendingDecision()),
    options:allCandidates(i).map(c=>({...emptyReview(c),review:c.review||'pending',note:c.feedback||'',points:clone(c.marks||[]),criteria:clone(c.assessments||{})})),rounds:clone(i.rounds||[])
  })))};
}
function documentFromProject(project,packet,base){
  const doc={...clone(base),title:project.title,revision:project.revision||1,updatedAt:new Date().toISOString()};
  for(const field of ['archivedQuestions'])if(project[field])doc[field]=clone(project[field]);
  doc.themes=base.themes.map(t=>({...clone(t),items:[]}));
  const ids=new Set([doc.id,...doc.themes.map(t=>t.id),...project.questions.flatMap(q=>[q.id,...allCandidates(q).map(c=>c.id)])]);
  for(const q of project.questions){
    let theme=doc.themes.find(t=>t.id===q._themeId&&t.title===q.theme)||doc.themes.find(t=>t.title===q.theme);
    if(!theme){let n=doc.themes.length,id;do{id='temaGS_update_'+n++}while(ids.has(id));ids.add(id);theme={id,title:q.theme,items:[]};doc.themes.push(theme)}
    const row=packet?.questions.find(x=>x.id===q.id),item=clone(q);
    for(const key of ['theme','_themeId','width','height'])delete item[key];
    item.viewport={width:q.width||960,height:q.height||600};
    item.decision=clone(row?.decision||pendingDecision());item.favoriteId=row?.favorite||null;item.rounds=clone(row?.rounds||[]);
    for(const c of allCandidates(item)){
      const review=row?.options.find(r=>r.id===c.id);
      Object.assign(c,{review:review?.review||'pending',feedback:review?.note||'',marks:clone(review?.points||[]),assessments:clone(review?.criteria||{})});
    }
    theme.items.push(item);
  }
  return doc;
}

/** Retorno local pode atravessar cartões novos, sem substituir o conteúdo do Host. */
export function mergeDocumentReview(previousDoc,nextDoc){
  requireThat(previousDoc?.id===nextDoc?.id,'Os rascunhos pertencem a projetos diferentes.');
  const previous=projectFromDocument(previousDoc),next=projectFromDocument(nextDoc);
  const packet=packetFromDocument(previousDoc);
  for(const before of previous.questions){
    const after=next.questions.find(q=>q.id===before.id),row=packet.questions.find(q=>q.id===before.id);
    if(after)archiveReviewChanges(before,after,row);
    else archive(next,'archivedQuestions',questionHistory(before,row,next.revision||1));
  }
  const review=reconcileReview(previous,next,packet);
  const doc=documentFromProject(next,review.packet,nextDoc);
  // A revisão e a data da base não viram uma gravação nova por simples reabertura.
  doc.revision=nextDoc.revision;doc.updatedAt=nextDoc.updatedAt;
  return doc;
}

export function applyDocumentUpdate(doc,update){
  requireThat(update?.format==='gs-update/2','Use o formato gs-update/2 para atualizar um projeto existente.');
  const result=applyProjectUpdate(projectFromDocument(doc),packetFromDocument(doc),update);
  return {document:documentFromProject(result.project,result.packet,doc),changes:result.changes};
}

/** Importação de uma cópia de mesmo ID é aditiva: ausência nunca significa exclusão. */
export function mergeDocumentUpdate(current,incoming){
  requireThat(current?.id===incoming?.id,'Para mesclar, use o mesmo ID de projeto.');
  if(Object.hasOwn(incoming,'expectedRevision'))requireThat(incoming.expectedRevision===(current.revision||1),'A comparação mudou. Confira a revisão atual antes de mesclar.');
  requireThat(Array.isArray(incoming.themes),'Informe os temas dos itens que deseja mesclar.');
  const old=projectFromDocument(current),operations=[];
  const clean=c=>Object.fromEntries(['id',...CANDIDATE_FIELDS].filter(key=>Object.hasOwn(c,key)).map(key=>[key,clone(c[key])]));
  if(typeof incoming.title==='string'&&incoming.title!==old.title)operations.push({op:'update_project',changes:{title:incoming.title}});
  for(const theme of incoming.themes){
    requireThat(plain(theme)&&Array.isArray(theme.items),'Informe a lista de itens do tema.');
    for(const item of theme.items){
    requireThat(plain(item)&&updateKey(item.id),'Informe um ID válido para cada comparação.');
    const q={...item};
    if(typeof theme.title==='string')q.theme=theme.title;
    if(Object.hasOwn(item.viewport||{},'width'))q.width=item.viewport.width;
    if(Object.hasOwn(item.viewport||{},'height'))q.height=item.viewport.height;
    const before=old.questions.find(i=>i.id===q.id);
    if(!before){
      requireThat(q.reference&&Array.isArray(q.options)&&typeof q.title==='string'&&typeof q.theme==='string','Uma pergunta nova precisa de título, tema, referência e alternativas.');
      operations.push({op:'add_question',question:{id:q.id,goal:q.goal||'',...Object.fromEntries(QUESTION_FIELDS.filter(key=>Object.hasOwn(q,key)).map(key=>[key,clone(q[key])])),reference:clean(q.reference),options:q.options.map(clean)}});continue;
    }
    if(Object.hasOwn(q,'reference'))requireThat(equal(contentOf(before.reference),contentOf(q.reference)),'A referência original é diferente. Use uma atualização replace_reference explícita para substituí-la.');
    const changes=Object.fromEntries(QUESTION_FIELDS.filter(key=>Object.hasOwn(q,key)&&!equal(q[key],before[key])).map(key=>[key,clone(q[key])]));
    if(Object.keys(changes).length)operations.push({op:'update_question',question:q.id,changes});
    if(Object.hasOwn(q,'options'))requireThat(Array.isArray(q.options),'Alternativas precisam ser uma lista.');
    for(const c of q.options||[]){
      requireThat(plain(c)&&updateKey(c.id),'Informe um ID válido para cada alternativa.');
      const original=before.options.find(o=>o.id===c.id);
      if(!original)operations.push({op:'add_option',question:q.id,option:clean(c)});
      else{
        const fields=Object.fromEntries(CANDIDATE_FIELDS.filter(key=>Object.hasOwn(c,key)&&!equal(c[key],original[key])).map(key=>[key,clone(c[key])]));
        if(Object.keys(fields).length)operations.push({op:'update_option',question:q.id,option:c.id,changes:fields});
      }
    }
    }
  }
  if(!operations.length)return {document:clone(current),changes:{operations:0,questionsChanged:[],removedQuestions:[],invalidated:[],retained:[]}};
  return applyDocumentUpdate(current,{format:'gs-update/2',project:current.id,expectedRevision:current.revision||1,operations});
}
