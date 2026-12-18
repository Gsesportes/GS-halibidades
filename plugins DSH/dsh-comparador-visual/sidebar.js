// Tipo de página da barra nativa. Uma abertura manual independe do preset e de um turno do agente.
const SIDE_KIND='genesis-comparador-gs',SIDE_TITLE='Comparador GS';
function CompareGlyph({size=22}){
  return h('svg',{viewBox:'0 0 24 24',width:size,height:size,fill:'none','aria-hidden':true},
    h('rect',{x:1,y:1,width:22,height:22,rx:6,fill:'#47399e'}),
    h('rect',{x:6,y:7,width:5,height:11,rx:1.3,fill:'#d2caff'}),
    h('rect',{x:13,y:5,width:5,height:14,rx:1.3,fill:'white'}));
}
const fill='width:100%;height:100%;min-width:0;min-height:0;border:0;display:block;box-sizing:border-box';
function mountWorkspace(container,sessionId,{hidden=false}={}){
  const store=draftStore('gs-dsh:workspace:1:'+JSON.stringify(sessionId));
  const frame=node('iframe','',fill);frame.title='Comparador GS · projeto local';
  frame.setAttribute('sandbox','allow-scripts allow-downloads allow-forms');frame.referrerPolicy='no-referrer';
  let concealed=!!hidden,disposed=false;
  const publishVisibility=()=>{if(!disposed)frame.contentWindow?.postMessage({gs:'workspace-visibility',visible:!concealed},'*')};
  frame.addEventListener('load',publishVisibility);
  async function receive(event){
    if(!frame.contentWindow||event.source!==frame.contentWindow||event.origin!=='null')return;
    const m=event.data;
    if(m?.gs==='workspace-ready'){publishVisibility();return}
    const port=event.ports[0];if(!port||m?.gs!=='local-project-v1')return;
    try{
      if(m.suffix!==''&&m.suffix!==':anterior')throw Error();
      if(m.op==='read')port.postMessage({ok:true,value:await store.read(m.suffix)});
      else if(m.op==='write'&&m.doc?.documentId===starter.documentId&&m.doc.schemaVersion===1&&Array.isArray(m.doc.themes)){
        await store.write(m.doc,m.suffix);port.postMessage({ok:true});
      }else if(m.op==='advance'&&m.suffix===''&&m.doc?.documentId===starter.documentId&&m.doc.schemaVersion===1&&Array.isArray(m.doc.themes)&&m.previous?.documentId===starter.documentId&&m.previous.schemaVersion===1&&Array.isArray(m.previous.themes)){
        await store.advance(m.doc,m.previous);port.postMessage({ok:true});
      }else throw Error();
    }catch(e){port.postMessage({ok:false,reason:e?.message||'Não foi possível acessar o rascunho local.'})}finally{port.close()}
  }
  window.addEventListener('message',receive);
  frame.srcdoc=panelSource(starter,'gs-sidebar');container.append(frame);
  const dispose=()=>{disposed=true;window.removeEventListener('message',receive);frame.removeEventListener('load',publishVisibility);frame.remove()};
  dispose.setHidden=value=>{concealed=!!value;publishVisibility()};
  return dispose;
}
function LocalWorkspace({sessionId,hidden}){
  const ref=React.useRef(null),workspace=React.useRef(null);
  React.useEffect(()=>{
    const mounted=mountWorkspace(ref.current,sessionId,{hidden});workspace.current=mounted;
    return ()=>{workspace.current=null;mounted()};
  },[sessionId]);
  React.useEffect(()=>workspace.current?.setHidden(hidden),[hidden]);
  return h('div',{ref,style:{height:'100%',width:'100%',minHeight:0,display:hidden?'none':'block'}});
}
function LinkedReview({sessionId,params,call,onReturn}){
  const target=React.useRef(null);const [message,setMessage]=React.useState(null);
  const {id,project,seq}=params;
  React.useEffect(()=>{
    const abort=new AbortController();const card={id,seq,project:{id:project}};
    setMessage(null);openPanel({sessionId,card},call,abort.signal,{container:target.current,onReturn,onOpening:()=>setMessage('')})
      .then(()=>{if(!abort.signal.aborted)setMessage('')})
      .catch(e=>{if(!abort.signal.aborted)setMessage(e.message)});
    return ()=>abort.abort();
  },[sessionId,id,seq,project,call,onReturn]);
  return h('div',{style:{height:'100%',minWidth:0,minHeight:0}},
    message!==''?h('div',{style:{padding:'14px'}},h('p',{role:'status'},message??'Abrindo comparação…'),
      message===null?h('div',activityProps('Abrindo comparação')):null,h('button',{type:'button',onClick:onReturn},'Área local')):null,
    h('div',{ref:target,style:{height:'100%',minHeight:0}}));
}
function ComparisonTab({sessionId,useTabInfo,call}){
  const {tab}=useTabInfo();const navigation=tab.navigation;
  const [returned,setReturned]=React.useState(null);
  const onReturn=React.useCallback(()=>setReturned(navigation),[navigation]);
  const params=navigation?.params;
  const linked=navigation!==returned&&validKey(params?.project)&&wireId(params?.id)&&Number.isSafeInteger(params?.seq);
  const [localSession,setLocalSession]=React.useState(null);
  React.useEffect(()=>{if(!linked&&wireId(sessionId))setLocalSession(sessionId)},[linked,sessionId]);
  if(!wireId(sessionId))return h('p',null,'Abra uma conversa para iniciar uma comparação.');
  return h('div',{'data-gs-sidebar':'true',style:{width:'100%',height:'100%',minWidth:0,minHeight:0,overflow:'hidden'}},
    // Do not boot an invisible second comparator while opening a chat review.
    // Keep controls/drafts when switching back, but suspend executable previews while hidden.
    !linked||localSession===sessionId?h(LocalWorkspace,{key:sessionId,sessionId,hidden:linked}):null,
    linked?h(LinkedReview,{key:JSON.stringify([sessionId,params.id,params.seq]),sessionId,params,call,onReturn}):null);
}
function registerSidebar(scope,call){
  // Painéis seguem o ciclo de vida dos serviços nativos, inclusive na recarga a quente.
  let controller=null;
  scope.inject(['sidebarRightTabs','sidebarRight'],child=>{
    const tabs=child.get?.('sidebarRightTabs'),right=child.get?.('sidebarRight');
    if(!tabs||!right)return;
    child.effect(()=>tabs.register({id:PACKAGE,kind:SIDE_KIND,priority:'extension',multiple:false,keepMounted:true,
      title:()=>SIDE_TITLE,guide:[{id:'comparar',order:35,title:()=>SIDE_TITLE,description:()=>'Compare imagens, páginas e componentes.',icon:CompareGlyph}]}),'Comparador GS: guia direito');
    const slot='sidebar.right.pane.tab';
    child.effect(()=>child.slots.inject(slot,()=>child.slots.register({name:slot,key:PACKAGE},props=>h(ComparisonTab,{...props,call}))), 'Comparador GS: aba direita');
    controller=right;child.effect(()=>()=>{if(controller===right)controller=null});
  });
  return card=>{
    if(!controller)return false;
    controller.openTab(SIDE_KIND,{params:{project:card.project.id,id:card.id,seq:card.seq}});return true;
  };
}
