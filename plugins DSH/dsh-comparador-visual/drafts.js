// Mesmo armazenamento isolado no HTML portátil e no cliente do DSH.
function draftStore(key) {
  let db, pending=Promise.resolve();
  const database=()=>db??=new Promise((resolve,reject)=>{
    const req=indexedDB.open('comparador-gs-v2',1);
    req.onupgradeneeded=()=>req.result.createObjectStore('projetos');
    req.onsuccess=()=>resolve(req.result);
    req.onerror=req.onblocked=()=>reject(Error('Armazenamento indisponível'));
  });
  async function txn(k,value){
    const store=await database();
    return new Promise((resolve,reject)=>{
      const tx=store.transaction('projetos',value?'readwrite':'readonly');
      const put=tx.objectStore('projetos');
      const req=value?put.put(value,k):put.get(k);
      tx.oncomplete=()=>resolve(req.result);tx.onabort=tx.onerror=()=>reject(Error('Falha no rascunho'));
    });
  }
  function local(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
  return {
    async read(suffix=''){
      await pending.catch(()=>{});const k=key+suffix, quick=local(k);
      const large=await txn(k).catch(()=>null);
      return large&&(!quick||large.updatedAt>quick.updatedAt)?large:quick;
    },
    write(doc,suffix=''){
      const k=key+suffix;
      try {localStorage.setItem(k,JSON.stringify(doc));return Promise.resolve()}
      catch {const data=structuredClone(doc);return pending=pending.catch(()=>{}).then(()=>txn(k,data))}
    }
  };
}
