// Uma autoridade por chave: IndexedDB confirma cabeça e recuperação na mesma transação.
// localStorage é somente uma fonte legada de migração, nunca um cache autoritativo.
function draftStore(key) {
  let db,pending=Promise.resolve(),uncertain=false;
  const observed=new Map(),fingerprint=value=>value==null?null:JSON.stringify(value);
  const local=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
  const wrapped=v=>v?.format==='gs-storage/2'&&typeof v.token==='string'&&Object.hasOwn(v,'value');
  const unpack=v=>wrapped(v)?v.value:v??null;
  const identity=v=>wrapped(v)?v.token:fingerprint(v);
  const linked=v=>v?.format==='gs-draft/3';
  const same=(a,b)=>fingerprint(a)===fingerprint(b);
  const abortIf=signal=>{if(signal?.aborted)throw signal.reason||Error('Leitura cancelada.')};
  const wrap=value=>({format:'gs-storage/2',token:globalThis.crypto?.randomUUID?.()||Date.now()+':'+Math.random(),value});
  const conflict=()=>Error('Outra janela alterou o rascunho desde a abertura. Esta versão foi preservada na tela; baixe uma cópia e reabra antes de gravar.');
  const database=()=>{
    if(db)return db;
    const opening=new Promise((resolve,reject)=>{
      let req,ended=false;
      const timeout=setTimeout(()=>finish(null,Error('O armazenamento local não respondeu. O rascunho anterior foi preservado.')),2500);
      function finish(value,error){if(ended){value?.close?.();return}ended=true;clearTimeout(timeout);error?reject(error):resolve(value)}
      try{
        req=indexedDB.open('comparador-gs-v2',1);
        req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('projetos'))req.result.createObjectStore('projetos')};
        req.onsuccess=()=>finish(req.result);
        req.onerror=req.onblocked=()=>finish(null,Error('Armazenamento indisponível. O rascunho anterior foi preservado.'));
      }catch{finish(null,Error('Armazenamento indisponível. O rascunho anterior foi preservado.'))}
    });
    db=opening;opening.catch(()=>{if(db===opening)db=null});return opening;
  };
  function checkHead(current,next){
    if(!current||!linked(current)&&!linked(next))return;
    if(!linked(current)||!linked(next)||current.project!==next.project||current.sessionId!==next.sessionId)throw Error('O rascunho salvo tem outra identidade. Preserve uma cópia antes de continuar.');
    if(current.seq>next.seq||current.round>next.round||current.seq===next.seq&&current.round===next.round&&(current.doc?.revision||0)>(next.doc?.revision||0))throw Error('Já existe um rascunho mais recente. Reabra o cartão atual; esta janela não sobrescreveu suas escolhas.');
    if(current.seq===next.seq&&current.round===next.round&&current.doc?.revision===next.doc?.revision&&!same(current.doc,next.doc))throw Error('Duas janelas editaram a mesma revisão. A primeira cópia foi preservada; baixe esta versão antes de reabrir.');
  }
  function legacyValue(k,raw){
    if(wrapped(raw))return raw.value;
    const quick=local(k),large=raw??null;
    if(!quick)return large;if(!large||same(quick,large))return quick;
    // Marcadores alpha.7 podem ter sido publicados antes de uma falha. A data
    // confirmada do documento prevalece sobre aquele destino de tentativa.
    if(linked(quick)&&linked(large)){
      for(const field of ['seq','round'])if(quick[field]!==large[field])return quick[field]>large[field]?quick:large;
    }
    const a=Date.parse(quick.updatedAt||quick.doc?.updatedAt||''),b=Date.parse(large.updatedAt||large.doc?.updatedAt||'');
    if(Number.isFinite(a)&&Number.isFinite(b)&&a!==b)return a>b?quick:large;
    if(quick.id===large.id&&quick.revision!==large.revision&&Number.isSafeInteger(quick.revision)&&Number.isSafeInteger(large.revision))return quick.revision>large.revision?quick:large;
    if(linked(quick)&&linked(large)&&quick.doc?.revision!==large.doc?.revision)return (quick.doc?.revision||0)>(large.doc?.revision||0)?quick:large;
    throw Error('Há duas cópias legadas diferentes sem ordem confirmada. Ambas foram preservadas; recupere uma cópia antes de continuar.');
  }
  async function txn(k,next,previous,signal){
    abortIf(signal);const store=await database();abortIf(signal);
    return new Promise((resolve,reject)=>{
      // A leitura pode migrar um legado. A migração e sua autoridade também
      // confirmam juntas; nunca mudamos um marcador antes de gravar os dados.
      const write=next!==undefined,tx=store.transaction('projetos','readwrite'),objects=tx.objectStore('projetos');
      let result,record,error,ended=false;
      const finish=(value,err)=>{if(ended)return;ended=true;clearTimeout(timeout);signal?.removeEventListener('abort',cancel);err?reject(err):resolve(value)};
      const cancel=()=>{error=signal.reason||Error('Leitura cancelada.');try{tx.abort()}catch{}finish(null,error)};
      const timeout=setTimeout(()=>{error=Error('O armazenamento não confirmou a gravação. O rascunho anterior foi preservado.');try{tx.abort()}catch{}finish(null,error)},4000);
      signal?.addEventListener('abort',cancel,{once:true});
      const req=objects.get(k);
      req.onsuccess=()=>{
        try{
          const raw=req.result,current=legacyValue(k,raw);record=raw;result=current;
          if(write){
            if(!k.endsWith(':anterior'))checkHead(current,next);
            if(!same(current,next)&&identity(raw)!==(observed.has(k)?observed.get(k):null))throw conflict();
            if(!same(current,next)||!wrapped(raw)){
              if(previous!==undefined){
                // O controlador pode ter normalizado um arquivo legado ou
                // aberto uma cópia embutida mais recente. O token já protege a
                // cabeça; a recuperação deve conservar o snapshot visto por ele.
                const backup=previous??current;
                if(backup!=null)objects.put(wrap(structuredClone(backup)),key+':anterior');
              }
              record=wrap(next);objects.put(record,k);result=next;
            }
          }else if(current!=null&&!wrapped(raw)){
            record=wrap(current);objects.put(record,k);
          }
        }catch(e){error=e;try{tx.abort()}catch{finish(null,error)}}
      };
      tx.oncomplete=()=>{observed.set(k,identity(record));finish(structuredClone(result??null))};
      tx.onabort=tx.onerror=()=>finish(null,error||Error('Falha no rascunho. A cópia anterior foi preservada.'));
    });
  }
  async function storedKeys(signal){
    abortIf(signal);const store=await database();abortIf(signal);
    return new Promise((resolve,reject)=>{
      const tx=store.transaction('projetos','readonly'),req=tx.objectStore('projetos').getAllKeys();
      const cancel=()=>{try{tx.abort()}catch{}};
      const timeout=setTimeout(()=>{try{tx.abort()}catch{}reject(Error('Não foi possível localizar o rascunho anterior. Nenhuma cópia foi apagada.'))},4000);
      signal?.addEventListener('abort',cancel,{once:true});
      const cleanup=()=>{clearTimeout(timeout);signal?.removeEventListener('abort',cancel)};
      tx.oncomplete=()=>{cleanup();resolve(req.result||[])};
      tx.onabort=tx.onerror=()=>{cleanup();reject(signal?.aborted?signal.reason||Error('Leitura cancelada.'):Error('Não foi possível localizar o rascunho anterior. Nenhuma cópia foi apagada.'))};
    });
  }
  async function read(suffix='',signal){
    await pending.catch(()=>{});abortIf(signal);
    try{const value=await txn(key+suffix,undefined,undefined,signal);uncertain=false;return value}
    catch(e){if(!signal?.aborted)uncertain=true;throw e}
  }
  function write(doc,suffix='',previous){
    if(uncertain)return Promise.reject(Error('Recupere o rascunho anterior antes de gravar outra versão.'));
    const data=structuredClone(doc),backup=previous===undefined?undefined:structuredClone(previous);
    return pending=pending.catch(()=>{}).then(()=>txn(key+suffix,data,backup));
  }
  return {
    async findLegacy(request,signal){
      const keys=new Set(await storedKeys(signal));
      try{for(let n=0;n<localStorage.length;n++)keys.add(localStorage.key(n))}catch{}
      const candidates=[];
      for(const k of keys){
        if(typeof k!=='string'||!k.startsWith('gs-dsh:2:'))continue;
        let parts;try{parts=JSON.parse(k.slice('gs-dsh:2:'.length))}catch{continue}
        if(!Array.isArray(parts)||parts.length!==2)continue;
        const [ref,round]=parts;
        if(ref?.sessionId!==request.sessionId||ref?.project!==request.project||typeof ref.cardId!=='string'||!ref.cardId.length||ref.cardId.length>240||/[\s\p{Cc}]/u.test(ref.cardId)||['__proto__','prototype','constructor'].includes(ref.cardId)||!Number.isSafeInteger(ref.seq)||ref.seq<0||!Number.isSafeInteger(round)||round<0)continue;
        if(Number.isSafeInteger(request.seq)&&ref.seq>request.seq||Number.isSafeInteger(request.round)&&round>request.round)throw Error('Há um rascunho de um cartão mais recente. Abra o cartão atual; as cópias anteriores foram preservadas.');
        candidates.push({key:k,cardId:ref.cardId,seq:ref.seq,round});
      }
      candidates.sort((a,b)=>b.seq-a.seq||b.round-a.round);
      const selected=candidates[0];if(!selected)return null;
      const doc=await txn(selected.key,undefined,undefined,signal);
      if(!doc||doc.schemaVersion!==1||doc.id!==request.project||doc.documentId!==request.project||!Array.isArray(doc.themes))throw Error('O rascunho anterior precisa de recuperação. Nenhuma cópia foi substituída.');
      return {format:'gs-draft/3',sessionId:request.sessionId,project:request.project,cardId:selected.cardId,seq:selected.seq,round:selected.round,updatedAt:doc.updatedAt,doc};
    },
    read,
    write:(doc,suffix='')=>write(doc,suffix),
    // Confirmar o avanço não pode consumir o backup se a nova cabeça falhar.
    advance:(doc,previous)=>write(doc,'',previous),
    settled:()=>pending
  };
}
function findLinkedLegacy(request,signal){return draftStore('').findLegacy(request,signal)}
