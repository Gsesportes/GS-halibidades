import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {fixture} from './fixture.mjs';

const raw=await readFile(new URL('./client.js',import.meta.url),'utf8');
assert.ok(raw.includes('closingDrafts'),'Recompile o cliente antes de executar a regressão de encerramento.');
const hook='globalThis.__storageAudit={openPanel,draftStore,linkedDraftKey,mountWorkspace,closingDrafts};\nreturn client;';
assert.equal(raw.split('\nreturn client;').length,2);
const client=raw.replace('\nreturn client;','\n'+hook);
const browser=await chromium.launch({executablePath:process.env.GS_BROWSER_PATH||'/tmp/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const results=[];
async function page(context){
  const p=await context.newPage(),errors=[];p.setDefaultTimeout(10000);p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://storage-ui-gs.invalid/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><main id="dock" style="height:900px"></main>'}));
  await p.goto('https://storage-ui-gs.invalid/');
  // Instalado antes do receptor do produto para simular perda da confirmação
  // pelo transporte, sem depender da ordem de listeners adicionados depois.
  await p.evaluate(()=>addEventListener('message',e=>{if(window.__dropGSFlush&&e.data?.gs==='flushed')e.stopImmediatePropagation()},true));
  await p.evaluate(()=>{window.__ModuleLoader__={load:def=>{window.__client=def.factory(k=>{if(k==='react')return {createElement:()=>{}};throw Error(k)})}}});
  await p.addScriptTag({content:client});return {p,errors};
}
async function open(p,first){
  await p.evaluate(async first=>{
    window.life=new AbortController();window.ref={sessionId:first.ref.sessionId,card:{id:first.ref.cardId,seq:first.ref.seq,project:{id:first.ref.project,title:'Persistência'}}};
    await __storageAudit.openPanel(ref,window.runGS,life.signal,{container:document.querySelector('#dock'),onReturn:()=>{}});
  },first);
  const iframe=await p.locator('#dock iframe').elementHandle(),f=await iframe.contentFrame();await f.locator('#deck').waitFor();return f;
}
async function stored(p){return p.evaluate(()=>__storageAudit.draftStore(__storageAudit.linkedDraftKey({sessionId:ref.sessionId,project:ref.card.project.id})).read())}
try{
  for(const path of ['lifecycle','button']){
    const context=await browser.newContext({viewport:{width:1280,height:1000}}),{p,errors}=await page(context),host=fixture(),first=await host.present();
    await p.exposeFunction('runGS',r=>host.host.exchange(r));const f=await open(p,first);
    await p.evaluate(path=>addEventListener('message',e=>{if(e.data?.gs==='abort-after-choice'){if(path==='lifecycle')life.abort();else document.querySelector('#dock > section > div > button').click()}}),path);
    await f.evaluate(()=>document.addEventListener('click',e=>{if(e.target.closest('[data-action="choose-option"]'))parent.postMessage({gs:'abort-after-choice'},'*')}));
    await f.locator('[data-action="choose-option"]:visible').first().click();
    await p.locator('#dock iframe').waitFor({state:'detached'});
    // Sem espera artificial de 180 ms: a reabertura deve aguardar o escoamento.
    const reopened=await open(p,first);assert.equal(await reopened.locator('#question-state').innerText(),'Aprovada');
    assert.equal((await stored(p)).doc.themes[0].items[0].decision.mode,'option');assert.deepEqual(errors,[]);
    results.push('Aprovação preservada após saída imediata: '+path);console.log('OK · '+results.at(-1));await context.close();
  }
  for(const failure of ['write','write-fallback','flush-timeout']){
    const context=await browser.newContext({viewport:{width:1280,height:1000}}),{p,errors}=await page(context),host=fixture(),first=await host.present();
    await p.exposeFunction('runGS',r=>host.host.exchange(r));const f=await open(p,first);
    await p.evaluate(failure=>{
      if(failure.startsWith('write')){
        if(failure==='write-fallback')document.body.moveBefore=undefined;
        const native=IDBObjectStore.prototype.put,key=__storageAudit.linkedDraftKey({sessionId:ref.sessionId,project:ref.card.project.id});
        IDBObjectStore.prototype.put=function(value,k){const req=native.call(this,value,k);if(k===key)this.transaction.abort();return req};
      }else{
        // Só a bancada acelera o prazo de 5 s; os outros timers são nativos.
        const native=setTimeout;window.setTimeout=(fn,delay,...args)=>native(fn,delay===5000?80:delay,...args);
        window.__dropGSFlush=true;
      }
      addEventListener('message',e=>{if(e.data?.gs==='abort-after-choice')life.abort()});
    },failure);
    await f.evaluate(()=>document.addEventListener('click',e=>{if(e.target.closest('[data-action="choose-option"]'))parent.postMessage({gs:'abort-after-choice'},'*')}));
    await f.locator('[data-action="choose-option"]:visible').first().click();
    const rescue=p.locator('body > section');await rescue.locator('[role="alert"]').waitFor();
    assert.equal(await rescue.locator('iframe').isVisible(),true);
    const recovered=await (await rescue.locator('iframe').elementHandle()).contentFrame();await recovered.locator('#deck').waitFor();
    assert.equal(await recovered.locator('#question-state').innerText(),'Aprovada');
    assert.equal(await rescue.getByRole('button',{name:'Fechar sem salvar',exact:true}).isEnabled(),true);
    assert.deepEqual(errors,[]);results.push('Falha no encerramento mantém edição recuperável visível: '+failure);console.log('OK · '+results.at(-1));await context.close();
  }
  {
    const context=await browser.newContext({viewport:{width:1280,height:1000}}),a=await page(context),b=await page(context);
    for(const {p} of [a,b])await p.evaluate(()=>{window.unmount=__storageAudit.mountWorkspace(document.querySelector('#dock'),'two-manual-pages')});
    const getFrame=async p=>(await p.locator('#dock iframe').elementHandle()).contentFrame();
    const fa=await getFrame(a.p),fb=await getFrame(b.p);await Promise.all([fa.locator('#deck').waitFor(),fb.locator('#deck').waitFor()]);
    await fa.locator('[data-action="choose-option"]:visible').first().click();await fa.locator('#save-state').filter({hasText:'Rascunho salvo'}).waitFor();
    await fb.locator('[data-action="note"]:visible').first().click();await fb.locator('#f-feedback').fill('Comentário da janela antiga');await fb.locator('#dialog-form [type="submit"]').click();
    await fb.locator('#save-state').filter({hasText:'Rascunho não salvo'}).waitFor();
    const saved=await a.p.evaluate(()=>__storageAudit.draftStore('gs-dsh:workspace:1:'+JSON.stringify('two-manual-pages')).read());
    assert.equal(saved.themes[0].items[0].decision.mode,'option');assert.deepEqual([...a.errors,...b.errors],[]);
    results.push('Duas áreas manuais: janela antiga informa conflito e aprovação gravada permanece');console.log('OK · '+results.at(-1));await context.close();
  }
  console.log(JSON.stringify({browser:browser.version(),passed:results.length,cases:results,scope:'Cliques, quadros, mensagens e banco nativos; montagem de componente e Host da bancada, sem instalação DSH real.'},null,2));
}finally{await browser.close()}
