// Executado no cliente DSH. O iframe interno não possui acesso ao Host, à conversa ou ao armazenamento dela.
const h=React.createElement;
const wire={package:PACKAGE,descriptors:[{...invocation,parameters:invocation.parameters.map(p=>({...p,codec:{mode:'strict',typeSymbol:`${PACKAGE}#Request`,create:()=>({parse:r=>r})}}))}]};
const asData=x=>JSON.stringify(x).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026');
function panelSource(doc,mode='gs-bridge'){return template.replace('<head>',`<head><meta name="${mode}" content="2"><meta data-gs-host http-equiv="Content-Security-Policy" content="form-action 'none'; connect-src 'none'; img-src data: blob:; base-uri 'none'">`).replace('__GS_DATA__',()=>asData(doc))}
const humanPacket=packet=>packet.questions.map(row=>{
  const c=id=>row.options.find(o=>o.id===id)?.title||'—';const d=row.decision;
  const labels={liked:'Gostei',adjust:'Pedir ajuste',later:'Ver depois',rejected:'Descartada'};
  return [`${row.theme} / ${row.title}`,row.status+(d.mode==='reference'?' · '+row.options[0].title:d.optionIds.length?' · '+d.optionIds.map(c).join(', '):''),row.favorite?'★ Preferida: '+c(row.favorite):'',d.notes,
    ...row.options.flatMap(o=>[o.review!=='pending'||o.note?o.title+': '+[labels[o.review],o.note].filter(Boolean).join(' · '):'',...o.points.map(p=>`${o.title} (${Math.round(p.x*100)}%, ${Math.round(p.y*100)}%): ${p.text}`),...Object.keys(o.criteria).map(k=>`${o.title}: ${k} — ${o.criteria[k]}`)]),
    ...row.rounds.map(r=>`${r.pending?'Pedido de '+r.count+' proposta(s)':r.cancelled?'Pedido encerrado':'Rodada anterior'}: ${r.sources.map(s=>c(s.id)+(s.use?': '+s.use:'')).join(' + ')} → ${r.instruction}`)].filter(Boolean).join('\n');
}).join('\n\n');
const style='border:1px solid #cfd4e0;border-radius:8px;padding:9px 12px;cursor:pointer;font:600 14px system-ui;color:#303255;background:white';
function node(tag,label='',css=''){const el=document.createElement(tag);el.textContent=label;el.style.cssText=css;return el}
const linkedDraftKey=request=>'gs-dsh:project:3:'+JSON.stringify([request.sessionId,request.project]);
// Uma reabertura aguarda o último envio do quadro em encerramento. O controlador
// sobrevive à desmontagem React apenas até a fila de gravação se confirmar.
const closingDrafts=new Map();
function draftEnvelope(doc,request,round,hasPrevious=false){
  return {format:'gs-draft/3',sessionId:request.sessionId,project:request.project,cardId:request.cardId,
    seq:request.seq,round,updatedAt:doc.updatedAt,hasPrevious,doc};
}
function selectLinkedDraft(saved,base,request){
  if(!saved)return {doc:base.doc};
  const valid=saved.format==='gs-draft/3'&&saved.sessionId===request.sessionId&&saved.project===request.project
    &&wireId(saved.cardId)&&Number.isSafeInteger(saved.seq)&&saved.seq>=0&&Number.isSafeInteger(saved.round)&&saved.round>=0
    &&saved.doc?.schemaVersion===1&&saved.doc.id===base.doc.id&&saved.doc.documentId===base.doc.id&&Array.isArray(saved.doc.themes);
  if(!valid)throw Error('O rascunho desta comparação precisa ser recuperado. Ele foi preservado; nenhuma cópia foi substituída.');
  if(saved.seq>request.seq||saved.round>base.round||saved.seq===request.seq&&saved.cardId!==request.cardId)
    throw Error('Há uma versão mais recente desta comparação. Abra o cartão mais recente; seu rascunho foi preservado.');
  if(saved.round<base.round)return {doc:base.doc,previous:saved};
  if(saved.seq===request.seq)return {doc:saved.doc};
  // A new agent card keeps the same project. Merge only human review fields
  // into the new content, never replace the server document with old media.
  return {doc:mergeDocumentReview(saved.doc,base.doc),previous:saved};
}
async function openPanel(ref,call,life,dock=null){
  if(life.aborted||dock&&!dock.container?.isConnected)return;
  const request={sessionId:ref.sessionId,project:ref.card.project.id,cardId:ref.card.id,seq:ref.card.seq};
  const modal=dock?node('section','',fill+';background:white;color:#172136;overflow:hidden'):node('dialog','','padding:0;width:98vw;max-width:98vw;height:96dvh;max-height:96dvh;border:1px solid #d7dbe5;border-radius:14px;background:#fff;color:#172136;box-shadow:0 12px 90px #10204042;overflow:hidden');
  const head=node('div','','display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 14px;height:52px;background:#f4f5fc');
  const label=node('strong',ref.card.project.title?'Comparador GS · '+ref.card.project.title:'Comparador GS','font:600 14px system-ui;white-space:nowrap;overflow:hidden;text-overflow:ellipsis');const close=node('button',dock?'Área local':'Fechar',style+';flex:none');
  const frame=node('iframe','','display:block;width:100%;height:calc(100% - 52px);border:0');frame.title=dock?'Comparador GS · revisão do chat':'Comparador GS';frame.setAttribute('sandbox','allow-scripts allow-downloads allow-forms');frame.referrerPolicy='no-referrer';
  const review=confirmationView(),{confirm,back,submit}=review;
  const opening=node('div','','padding:20px;font:14px system-ui');opening.setAttribute('role','status');
  const openingLabel=node('p','Carregando a comparação salva…');const activity=node('div');
  activity.setAttribute('data-gs-activity','');activity.setAttribute('role','progressbar');activity.setAttribute('aria-label','Abrindo comparação');
  opening.append(openingLabel,activity);head.append(label,close);modal.append(head,opening);
  let base,store,latestDoc,previousDraft=null,attempt=null,working=false,closing=false,closed=false,waiting=Promise.resolve(),error=false,retiring=false,drainResolve,drainTimer;
  const reading=new AbortController(),draftKey=linkedDraftKey(request);
  const tell=data=>frame.contentWindow?.postMessage(data,'*');
  let slowTimer;
  const dispose=()=>{if(closed)return;closed=true;reading.abort();clearTimeout(slowTimer);clearTimeout(drainTimer);window.removeEventListener('message',receive);life.removeEventListener('abort',retire);if(!dock&&modal.open)modal.close();modal.remove();drainResolve?.()};
  const done=()=>{if(closed)return;dispose();if(dock&&!life.aborted)dock.onReturn()};
  function recoverClosing(message){
    clearTimeout(drainTimer);closing=false;error=true;close.disabled=false;close.textContent='Fechar sem salvar';label.textContent=message;label.setAttribute('role','alert');
    // A edição ainda incerta continua no próprio quadro, disponível para
    // exportação. Só o usuário pode descartá-la fechando sem salvar.
    modal.style.cssText=fill+';position:fixed;inset:16px;width:calc(100% - 32px);height:calc(100% - 32px);background:white;z-index:2147483647';drainResolve?.();
  }
  function retire(){
    reading.abort();
    if(closed||retiring)return;
    if(!frame.isConnected||!base){done();return}
    retiring=true;closing=true;
    // React pode remover o alvo assim que sua limpeza retornar. Preserve o
    // quadro e seu receptor por este curto envio, fora daquele alvo.
    if(dock){
      modal.style.cssText+=';position:fixed;left:-10000px;top:0;width:1px;height:1px;visibility:hidden;pointer-events:none';
      if(typeof document.body.moveBefore==='function')document.body.moveBefore(modal,null);
      else{
        // append reinicia iframes em navegadores sem movimentação preservada.
        // Recrie com o último snapshot já recebido, nunca com a base antiga.
        frame.srcdoc=panelSource(latestDoc);frame.addEventListener('load',()=>{if(!closed&&closing)tell({gs:'flush'})},{once:true});document.body.append(modal);
      }
    }
    const drained=new Promise(resolve=>{drainResolve=resolve});closingDrafts.set(draftKey,drained);
    drained.finally(()=>{if(closingDrafts.get(draftKey)===drained)closingDrafts.delete(draftKey)});
    tell({gs:'flush'});
    // Um quadro travado não bloqueia toda abertura indefinidamente. Torne a
    // edição recuperável visível em vez de apagar silenciosamente sua janela.
    drainTimer=setTimeout(async()=>{
      await waiting.catch(()=>{});
      if(!closed)recoverClosing('Encerramento sem confirmação. Esta edição foi mantida na tela; baixe uma cópia antes de fechar.');
    },5000);
  }
  async function receive(e){
    if(!frame.contentWindow||e.source!==frame.contentWindow||!modal.isConnected||!e.data)return;
    const m=e.data;
    if(m.gs==='draft'&&m.doc?.id===base.doc.id&&m.doc.documentId===base.doc.id){
      latestDoc=m.doc;waiting=store.write(draftEnvelope(m.doc,request,base.round,!!previousDraft));try{await waiting;error=false;tell({gs:'stored',ok:true,n:m.n})}catch{error=true;tell({gs:'stored',ok:false,n:m.n})}
    }else if(m.gs==='flushed'&&closing){
      await waiting.catch(()=>{});if(error){
        closing=false;close.disabled=false;close.textContent='Fechar sem salvar';label.textContent='Não foi possível guardar o rascunho. Baixe o HTML.';
        if(retiring)recoverClosing('A última edição não foi gravada. Esta janela foi preservada; baixe uma cópia antes de fechar.');
      }else done();
    }else if(m.gs==='confirm'&&!working&&!closing&&confirm.hidden&&m.packet?.project===base.doc.id){
      const pkt=m.packet;if(!Array.isArray(pkt.questions)||pkt.questions.length!==base.doc.themes.flatMap(t=>t.items).length)return;
      const json=JSON.stringify(pkt);
      if(!attempt||JSON.stringify(attempt.packet)!==json)attempt={...request,op:'save',round:base.round,packet:pkt,requestId:'r_'+crypto.randomUUID()};
      frame.style.display='none';review.prepare(pkt);
    }
  }
  close.onclick=done;modal.oncancel=e=>{e.preventDefault();done()};
  life.addEventListener('abort',retire,{once:true});
  (dock?.container||document.body).append(modal);if(!dock)modal.showModal();dock?.onOpening?.();
  // The shell is visible and can be closed while remote/local reads run.
  // No iframe or starter project is initialized until the actual doc arrives.
  try{
    await closingDrafts.get(draftKey);if(closed||life.aborted)return;
    store=draftStore(linkedDraftKey(request));
    const [opened,savedHead]=await Promise.all([call({op:'open',...request},reading.signal),store.read('',reading.signal)]);
    base=opened;if(closed||life.aborted)return;
    if(!base?.ok)throw Error(base?.reason||'Abra a comparação na conversa de origem.');
    openingLabel.textContent='Recuperando suas alterações locais…';
    let saved=savedHead,migrating=false;
    if(!saved){
      // A first upgraded opening may already be a NEW agent card. Locate the
      // last legacy draft for this project, not only the current card's key.
      saved=await findLinkedLegacy({...request,round:base.round},reading.signal);migrating=!!saved;
    }
    if(closed||life.aborted||dock&&!dock.container?.isConnected){dispose();return}
    const {doc,previous}=selectLinkedDraft(saved,base,request);latestDoc=doc;
    previousDraft=previous||(saved?.hasPrevious?await store.read(':anterior',reading.signal):null);
    if(closed||life.aborted||dock&&!dock.container?.isConnected){dispose();return}
    if(!saved||migrating||saved.seq!==request.seq||saved.round!==base.round){
      const next=draftEnvelope(doc,request,base.round,!!previousDraft);
      waiting=previous?store.advance(next,previous):store.write(next);
      await waiting;
      if(closed||life.aborted){dispose();return}
    }
    if(previousDraft?.doc){
      const recovery=node('button','Baixar rascunho anterior',style+';flex:none');recovery.title='A versão anterior desta comparação foi preservada com suas escolhas, anotações e mídias.';
      recovery.onclick=()=>{
        const url=URL.createObjectURL(new Blob([JSON.stringify(previousDraft.doc,null,2)],{type:'application/json'}));
        const link=node('a');link.href=url;link.download='Comparador-GS-rascunho-anterior.json';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
      };
      head.append(recovery);
    }
    label.textContent='Comparador GS · '+base.doc.title;
    frame.srcdoc=panelSource(doc);opening.remove();modal.append(frame,confirm);
  }catch(e){const cancelled=closed||life.aborted;dispose();if(cancelled)return;throw e}
  back.onclick=()=>{if(working)return;confirm.hidden=true;frame.style.display='block';frame.focus()};
  submit.onclick=async e=>{
    if(!e.isTrusted||!attempt||confirm.hidden||working||life.aborted)return;
    working=true;close.disabled=true;review.pending();slowTimer=setTimeout(review.slow,4000);
    try{
      const answer=await call(attempt);
      if(life.aborted||!modal.isConnected)return;
      if(!answer?.ok||!validKey(answer.id)||!Number.isSafeInteger(answer.round)||answer.round<1){
        review.failed(answer?.reason||'O DSH não devolveu um recibo válido. Confira a conversa antes de tentar de novo.');
        return;
      }
      label.textContent='Decisões registradas';review.received(answer);attempt=null;base.round=answer.round;
      waiting=store.write(draftEnvelope(latestDoc,request,base.round,!!previousDraft));
      waiting.catch(()=>{error=true;if(!closed)label.textContent='Decisões registradas · cópia local pendente'});
    }catch{
      if(!life.aborted&&modal.isConnected)review.failed('Confira a conversa e a conexão antes de tentar de novo.');
    }finally{clearTimeout(slowTimer);working=false;close.disabled=false}
  };
  close.onclick=()=>{
    if(working)return;if(!confirm.hidden&&!attempt||error||closing)return done();
    closing=true;close.disabled=true;tell({gs:'flush'});
    setTimeout(()=>{if(modal.isConnected&&closing){close.disabled=false;close.textContent='Fechar sem confirmação'}},3000);
  };
  modal.oncancel=e=>{e.preventDefault();if(!working&&!closing)close.click()};
  window.addEventListener('message',receive);
}
function CommandRow({node,sessionId}){
  let receipt;
  try{if(node?.outcome?.kind==='success')receipt=JSON.parse(node.outcome.text.split('\n').slice(1).join('\n'))}catch{}
  if(!receipt||receipt.packet?.format!=='gs-review/2')return h('span',null,'Comparador GS · registro não confirmado');
  return h('details',null,h('summary',null,`Comparador GS · ${receipt.packet.title} · registro ${receipt.round}${receipt.sessionId===sessionId?'':' (conversa de origem)'}`),h('pre',{style:{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}},humanPacket(receipt.packet)));
}
const client={inject:['slots','remote','uiConversation'],async apply(ctx){
  const life=new AbortController();const sheet=node('style',panelCSS);document.head.append(sheet);
  ctx.effect(()=>()=>{life.abort();sheet.remove()});ctx.uiConversation.events.register(turnDefinition);await ctx.remote.$mount(wire);if(life.signal.aborted)return;
  await ctx.inject(['slots','remote',`remote.${SERVICE}`],child=>{
    const call=async(request,readSignal)=>{const signal=AbortSignal.any([life.signal,...(request.op==='open'&&readSignal?[readSignal]:[]),AbortSignal.timeout(15000)]);try{const response=await child.remote[SERVICE].exchange(request,signal);if(response?.ok)return response.value}catch(e){if(readSignal?.aborted)throw readSignal.reason||e}return {ok:false,reason:'Sem confirmação do DSH. Verifique a conexão e a conversa de origem.'}};
    const openSide=registerSidebar(child,call);
    function Launcher({card,sessionId}){
      const [status,setStatus]=React.useState('');const [busy,setBusy]=React.useState(false);
      const launch=async e=>{if(!e.nativeEvent?.isTrusted||busy)return;setBusy(true);setStatus('');try{await openPanel({card,sessionId},call,life.signal)}catch(err){setStatus(err.message)}finally{setBusy(false)}};
      return h('section',{style:{padding:'12px',border:'1px solid #8885',borderRadius:'10px',margin:'8px 0'}},h('strong',null,card.project.title),h('p',null,`Comparador GS · ${card.project.questions.length} pergunta(s). Nada será enviado sem conferência.`),h('button',{type:'button',disabled:busy,onClick:launch,style:{padding:'8px 14px',background:'#5145b6',borderRadius:'7px',color:'white',border:'0',cursor:'pointer'}},busy?'Abrindo…':'Abrir comparador'),
        h('button',{type:'button',disabled:busy,style:{margin:'4px 0 4px 8px',padding:'8px 12px',border:'1px solid #8886',borderRadius:'7px',color:'inherit',background:'transparent',cursor:'pointer'},onClick:e=>{
          if(!e.nativeEvent?.isTrusted||busy)return;
          try{setStatus(openSide(card)?'':'Barra direita indisponível. Use Abrir comparador.')}catch{setStatus('Não foi possível abrir a aba nesta conversa.')}
        }},'Abrir na lateral'),busy?h('div',activityProps('Abrindo comparação')):null,status?h('p',{role:'status'},status):null);
    }
    const slot={name:'conversation.chat.turnTail',id:TURN,order:17};
    child.slots.inject(slot.name,()=>child.slots.register(slot,function Tail({sessionId,turn}){
      if(!wireId(sessionId)||turn?.status!=='closed'||turn.end?.data?.reason?.kind!=='completed')return null;
      const cards=turn.data.get(TURN)||[];return h(React.Fragment,null,...cards.filter(c=>c.seq<turn.end.seq).map(card=>h(Launcher,{card,sessionId,key:JSON.stringify([sessionId,card.id])})));
    }));
    child.slots.inject('conversation.chat.commandview',()=>child.slots.register({name:'conversation.chat.commandview',key:COMMAND,id:TURN+'-recibo'},CommandRow));
  });
}};
