import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright';

// Falhas e concorrência em IndexedDB/Storage nativos. Não depende da sessão DSH.
const source=await readFile(new URL('./drafts.js',import.meta.url),'utf8');
const browser=await chromium.launch({executablePath:process.env.GS_BROWSER_PATH||'/tmp/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const context=await browser.newContext();
async function page(){
  const p=await context.newPage();
  await p.route('https://storage-gs.invalid/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><title>Teste de armazenamento GS</title>'}));
  await p.goto('https://storage-gs.invalid/');
  await p.addScriptTag({content:source+';window.createDraft=draftStore;'});
  return p;
}
const results=[];
async function check(name,run){await run();results.push(name);console.log('OK · '+name)}
try{
  const a=await page(),b=await page();
  await check('Duas páginas manuais recusam nota obsoleta sem apagar a aprovação',async()=>{
    await a.evaluate(async()=>{window.manual=createDraft('manual-pages');await manual.write({id:'p',revision:1,decision:'pending',updatedAt:'2026-12-18T10:00:00Z'})});
    const old=await b.evaluate(async()=>{window.manual=createDraft('manual-pages');return manual.read()});
    await a.evaluate(async()=>{const v=await manual.read();await manual.write({...v,revision:2,decision:'approved'})});
    const result=await b.evaluate(async old=>{let error;try{await manual.write({...old,revision:3,note:'Outra anotação'})}catch(e){error=e.message}return {error,current:await createDraft('manual-pages').read()}},old);
    assert.match(result.error,/Outra janela/);assert.equal(result.current.decision,'approved');
  });
  await check('Falha grande→pequena→grande conserva a última versão confirmada',async()=>{
    const result=await a.evaluate(async()=>{
      const key='manual-size',store=createDraft(key),base={id:'p',revision:1,decision:'pending',updatedAt:'2026-12-18T10:00:00Z'};
      await store.write({...base,payload:'x'.repeat(6*1024*1024)});
      await store.write({...base,revision:2,decision:'approved',updatedAt:'2026-12-18T10:01:00Z'});
      const native=IDBObjectStore.prototype.put;let error;
      IDBObjectStore.prototype.put=function(value,k){const req=native.call(this,value,k);if(k===key)this.transaction.abort();return req};
      try{await store.write({...base,revision:3,payload:'x'.repeat(6*1024*1024),updatedAt:'2026-12-18T10:02:00Z'})}catch(e){error=e.message}finally{IDBObjectStore.prototype.put=native}
      return {error,current:await createDraft(key).read()};
    });
    assert.ok(result.error);assert.equal(result.current.revision,2);assert.equal(result.current.decision,'approved');
  });
  await check('Aborto em qualquer put do avanço preserva cabeça e backup juntos',async()=>{
    const results=await a.evaluate(async()=>{
      const output=[];
      for(const where of ['backup','head']){
        const key='advance-'+where,store=createDraft(key),v10={id:'p',revision:10,decision:'approved'},v20={id:'p',revision:20},v30={id:'p',revision:30};
        await store.write(v10);await store.advance(v20,v10);
        const native=IDBObjectStore.prototype.put;let error;
        IDBObjectStore.prototype.put=function(value,k){const req=native.call(this,value,k);if(k===(where==='backup'?key+':anterior':key))this.transaction.abort();return req};
        try{await store.advance(v30,v20)}catch(e){error=e.message}finally{IDBObjectStore.prototype.put=native}
        const fresh=createDraft(key);output.push({where,error,head:await fresh.read(),backup:await fresh.read(':anterior')});
      }
      return output;
    });
    for(const value of results){assert.ok(value.error,value.where);assert.equal(value.head.revision,20);assert.equal(value.backup.revision,10);assert.equal(value.backup.decision,'approved')}
  });
  await check('Cache legado atrasado não esconde a versão nova confirmada por outra página',async()=>{
    await a.evaluate(async()=>{window.race=createDraft('cache-race');await race.write({id:'p',revision:1});await race.write({id:'p',revision:2});window.oldCache=await race.read()});
    await b.evaluate(async()=>{const store=createDraft('cache-race'),current=await store.read();await store.write({...current,revision:3,decision:'approved'})});
    const value=await a.evaluate(async()=>{
      localStorage.setItem('cache-race',JSON.stringify(oldCache));
      localStorage.setItem('cache-race:storage-v1',JSON.stringify({format:'gs-storage/1',source:'local'}));
      return createDraft('cache-race').read();
    });
    assert.equal(value.revision,3);assert.equal(value.decision,'approved');
  });
  await check('Falha de migração preserva ambas as fontes legadas',async()=>{
    const result=await a.evaluate(async()=>{
      const key='failed-migration';localStorage.setItem(key,JSON.stringify({id:'p',revision:2,decision:'approved',updatedAt:'2026-12-18T10:01:00Z'}));
      const db=await new Promise((resolve,reject)=>{const req=indexedDB.open('comparador-gs-v2',1);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)});
      await new Promise((resolve,reject)=>{const tx=db.transaction('projetos','readwrite');tx.objectStore('projetos').put({id:'p',revision:1,updatedAt:'2026-12-18T10:00:00Z'},key);tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error)});db.close();
      const native=IDBObjectStore.prototype.put;let error;
      IDBObjectStore.prototype.put=function(value,k){const req=native.call(this,value,k);if(k===key)this.transaction.abort();return req};
      try{await createDraft(key).read()}catch(e){error=e.message}finally{IDBObjectStore.prototype.put=native}
      return {error,legacy:JSON.parse(localStorage.getItem(key)),recovered:await createDraft(key).read()};
    });
    assert.ok(result.error);assert.equal(result.legacy.decision,'approved');assert.equal(result.recovered.decision,'approved');
  });
  console.log(JSON.stringify({browser:browser.version(),passed:results.length,cases:results,scope:'IndexedDB e localStorage nativos; falhas de transação provocadas; não mede instalação DSH do usuário.'},null,2));
}finally{await context.close();await browser.close()}
