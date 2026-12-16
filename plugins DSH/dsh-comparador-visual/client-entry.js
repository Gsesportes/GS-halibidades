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
async function openPanel(ref,call,life,dock=null){
  const request={sessionId:ref.sessionId,project:ref.card.project.id,cardId:ref.card.id,seq:ref.card.seq};
  const base=await call({op:'open',...request});if(life.aborted)return;
  if(!base?.ok)throw Error(base?.reason||'Abra a comparação na conversa de origem.');
  const store=draftStore('gs-dsh:2:'+JSON.stringify([request,base.round]));
  const local=await store.read();if(life.aborted||dock&&!dock.container?.isConnected)return;
  const doc=local?.id===base.doc.id?local:base.doc;
  const modal=dock?node('section','',fill+';background:white;color:#172136;overflow:hidden'):node('dialog','','padding:0;width:98vw;max-width:98vw;height:96dvh;max-height:96dvh;border:1px solid #d7dbe5;border-radius:14px;background:#fff;color:#172136;box-shadow:0 12px 90px #10204042;overflow:hidden');
  const head=node('div','','display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 14px;height:52px;background:#f4f5fc');
  const label=node('strong','Comparador GS · '+base.doc.title,'font:600 14px system-ui;white-space:nowrap;overflow:hidden;text-overflow:ellipsis');const close=node('button',dock?'Área local':'Fechar',style+';flex:none');
  const frame=node('iframe','','display:block;width:100%;height:calc(100% - 52px);border:0');frame.title=dock?'Comparador GS · revisão do chat':'Comparador GS';frame.setAttribute('sandbox','allow-scripts allow-downloads allow-forms');frame.referrerPolicy='no-referrer';
  const review=confirmationView(),{confirm,back,submit}=review;
  head.append(label,close);modal.append(head,frame,confirm);
  let attempt=null,working=false,closing=false,waiting=Promise.resolve(),error=false;
  const tell=data=>frame.contentWindow?.postMessage(data,'*');
  let slowTimer;
  const done=()=>{clearTimeout(slowTimer);window.removeEventListener('message',receive);life.removeEventListener('abort',done);if(!dock)modal.close();modal.remove();if(dock&&!life.aborted)dock.onReturn()};
  async function receive(e){
    if(!frame.contentWindow||e.source!==frame.contentWindow||!modal.isConnected||!e.data)return;
    const m=e.data;
    if(m.gs==='draft'&&m.doc?.id===base.doc.id&&m.doc.documentId===base.doc.id){
      waiting=store.write(m.doc);try{await waiting;error=false;tell({gs:'stored',ok:true,n:m.n})}catch{error=true;tell({gs:'stored',ok:false,n:m.n})}
    }else if(m.gs==='flushed'&&closing){
      await waiting.catch(()=>{});if(error){closing=false;close.disabled=false;close.textContent='Fechar sem salvar';label.textContent='Não foi possível guardar o rascunho. Baixe o HTML.'}else done();
    }else if(m.gs==='confirm'&&!working&&!closing&&confirm.hidden&&m.packet?.project===base.doc.id){
      const pkt=m.packet;if(!Array.isArray(pkt.questions)||pkt.questions.length!==base.doc.themes.flatMap(t=>t.items).length)return;
      const json=JSON.stringify(pkt);
      if(!attempt||JSON.stringify(attempt.packet)!==json)attempt={...request,op:'save',round:base.round,packet:pkt,requestId:'r_'+crypto.randomUUID()};
      frame.style.display='none';review.prepare(pkt);
    }
  }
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
      label.textContent='Decisões registradas';review.received(answer);attempt=null;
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
  life.addEventListener('abort',done,{once:true});window.addEventListener('message',receive);
  frame.srcdoc=panelSource(doc);(dock?.container||document.body).append(modal);if(!dock)modal.showModal();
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
    const call=async request=>{const signal=AbortSignal.any([life.signal,AbortSignal.timeout(15000)]);try{const response=await child.remote[SERVICE].exchange(request,signal);if(response?.ok)return response.value}catch{}return {ok:false,reason:'Sem confirmação do DSH. Verifique a conexão e a conversa de origem.'}};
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
