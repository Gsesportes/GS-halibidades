// Cache local explícito; IndexedDB guarda rascunhos grandes e serializa cabeças do chat.
function draftStore(key) {
  let db,pending=Promise.resolve(),uncertain=false;
  const observed=new Map(),fingerprint=value=>value==null?null:JSON.stringify(value);
  const marker=k=>k+':storage-v1';
  const local=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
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
  const linked=v=>v?.format==='gs-draft/3';
  const sameDraft=(a,b)=>linked(a)&&linked(b)&&a.sessionId===b.sessionId&&a.project===b.project&&a.seq===b.seq&&a.round===b.round&&a.cardId===b.cardId&&JSON.stringify(a.doc)===JSON.stringify(b.doc);
  function checkHead(current,next){
    if(!current)return;
    if(!linked(current)||!linked(next)||current.project!==next.project||current.sessionId!==next.sessionId)throw Error('O rascunho salvo tem outra identidade. Preserve uma cópia antes de continuar.');
    if(current.seq>next.seq||current.round>next.round||current.seq===next.seq&&current.round===next.round&&(current.doc?.revision||0)>(next.doc?.revision||0))throw Error('Já existe um rascunho mais recente. Reabra o cartão atual; esta janela não sobrescreveu suas escolhas.');
    if(current.seq===next.seq&&current.round===next.round&&current.doc?.revision===next.doc?.revision&&JSON.stringify(current.doc)!==JSON.stringify(next.doc))throw Error('Duas janelas editaram a mesma revisão. A primeira cópia foi preservada; baixe esta versão antes de reabrir.');
  }
  async function txn(k,value){
    const store=await database();
    return new Promise((resolve,reject)=>{
      const write=value!==undefined,tx=store.transaction('projetos',write?'readwrite':'readonly'),objects=tx.objectStore('projetos');
      let result,error;const timeout=setTimeout(()=>{error=Error('O armazenamento não confirmou a gravação. O rascunho anterior foi preservado.');try{tx.abort()}catch{}reject(error)},4000);
      const req=objects.get(k);
      req.onsuccess=()=>{
        result=req.result;
        if(write){
          try{
            if(linked(value)){
              checkHead(result,value);
              if(!k.endsWith(':anterior')&&!sameDraft(result,value)&&fingerprint(result)!==(observed.has(k)?observed.get(k):null))throw Error('Outra janela alterou o rascunho desde a abertura. Esta versão foi preservada na tela; baixe uma cópia e reabra antes de gravar.');
            }
            objects.put(value,k);result=value;
          }
          catch(e){error=e;tx.abort()}
        }
      };
      tx.oncomplete=()=>{clearTimeout(timeout);if(write)observed.set(k,fingerprint(result));resolve(result)};
      tx.onabort=tx.onerror=()=>{clearTimeout(timeout);reject(error||Error('Falha no rascunho. A cópia anterior foi preservada.'))};
    });
  }
  async function storedKeys(){
    const store=await database();
    return new Promise((resolve,reject)=>{
      const tx=store.transaction('projetos','readonly'),req=tx.objectStore('projetos').getAllKeys();
      const timeout=setTimeout(()=>{try{tx.abort()}catch{}reject(Error('Não foi possível localizar o rascunho anterior. Nenhuma cópia foi apagada.'))},4000);
      tx.oncomplete=()=>{clearTimeout(timeout);resolve(req.result||[])};
      tx.onabort=tx.onerror=()=>{clearTimeout(timeout);reject(Error('Não foi possível localizar o rascunho anterior. Nenhuma cópia foi apagada.'))};
    });
  }
  function pendingCache(k,token){
    try{localStorage.setItem(marker(k),JSON.stringify({format:'gs-storage/1',source:'database',token}));return token}
    catch{try{localStorage.removeItem(marker(k));return null}catch{throw Error('Não foi possível proteger a cópia local antes de gravar.')}}
  }
  function cache(k,value,token){
    const current=local(marker(k));
    // Outra janela começou uma gravação depois desta; ela concluirá o cache.
    if(token?current?.token!==token:current!==null)return;
    try{localStorage.setItem(k,JSON.stringify(value));localStorage.setItem(marker(k),JSON.stringify({format:'gs-storage/1',source:'local'}))}catch{}
  }
  return {
    async findLegacy(request){
      const keys=new Set(await storedKeys());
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
      const quick=local(selected.key),large=await txn(selected.key);
      const doc=large&&(!quick||large.updatedAt>quick.updatedAt)?large:quick;
      if(!doc||doc.schemaVersion!==1||doc.id!==request.project||doc.documentId!==request.project||!Array.isArray(doc.themes))throw Error('O rascunho anterior precisa de recuperação. Nenhuma cópia foi substituída.');
      return {format:'gs-draft/3',sessionId:request.sessionId,project:request.project,cardId:selected.cardId,seq:selected.seq,round:selected.round,updatedAt:doc.updatedAt,doc};
    },
    async read(suffix=''){
      await pending.catch(()=>{});const k=key+suffix,quick=local(k),location=local(marker(k));
      if(location?.format==='gs-storage/1'&&location.source==='local'&&quick){uncertain=false;observed.set(k,fingerprint(quick));return quick}
      try{
        const large=await txn(k);
        // Legados podem ter uma gravação grande mais recente no IndexedDB.
        const result=location?.source==='database'||linked(large)?large??quick:large&&(!quick||large.updatedAt>quick.updatedAt)?large:quick;
        uncertain=false;observed.set(k,fingerprint(result));return result;
      }catch(e){uncertain=true;throw e}
    },
    write(doc,suffix=''){
      if(uncertain)return Promise.reject(Error('Recupere o rascunho anterior antes de gravar outra versão.'));
      const k=key+suffix,data=structuredClone(doc);
      if(!linked(data)){
        try{localStorage.setItem(k,JSON.stringify(data));localStorage.setItem(marker(k),JSON.stringify({format:'gs-storage/1',source:'local'}));return Promise.resolve()}
        catch{}
      }
      const token=globalThis.crypto?.randomUUID?.()||Date.now()+':'+Math.random();let mark;
      try{mark=pendingCache(k,token)}catch(e){return Promise.reject(e)}
      return pending=pending.catch(()=>{}).then(async()=>{const result=await txn(k,data);cache(k,result,mark)});
    }
  };
}
function findLinkedLegacy(request){return draftStore('').findLegacy(request)}
