// Quadros, temporizadores, formulários e armazenamento nativos do Chromium.
// Somente a seleção de componentes React é simulada; não é uma sessão DSH real.
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {chromium} from 'playwright';
import {fixture,option} from './fixture.mjs';
import {PRESENT} from './contract.js';

const base=import.meta.dirname;
const media=id=>({...option(id),media:{type:'html',content:'<p>Prévia sintética '+id+'</p><script>window.__ticks=0;setInterval(()=>window.__ticks++,25)</script>'}});
const f=fixture(),first=await f.present(PRESENT,{id:'visibility-project',title:'Continuidade da área local',questions:[{id:'q1',theme:'Ação',title:'Qual botão?',goal:'Comparar',preferredMode:'compare',reference:media('ref'),options:[media('a'),media('b')]}]});
assert(first.result.ok);const opened=await f.host.exchange({...first.ref,project:'visibility-project',op:'open'});assert(opened.ok,opened.reason);const doc=opened.doc;
let client=await readFile(join(base,'client.js'),'utf8');
const position=client.lastIndexOf('return client;');assert(position>0);
client=client.slice(0,position)+'window.__visibility={ComparisonTab,LocalWorkspace,LinkedReview,mountWorkspace,starter,draftStore};\n'+client.slice(position);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,headless:true,args:['--disable-background-networking','--renderer-process-limit=2','--disable-gpu','--disable-dev-shm-usage']});
const context=await browser.newContext({offline:true,viewport:{width:1280,height:900},locale:'pt-BR'});
const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
const report={browser:browser.version(),node:process.version,limitations:['Sem sessão DSH real; somente seleção React simulada.','Não mede CPU, FPS, GPU nem abertura no equipamento do usuário.','Dados e prévias sintéticos; nenhum acesso a conta ou conversa real.']};
try{
  await page.route('https://visibility.invalid/',route=>route.fulfill({contentType:'text/html',body:'<body><main id="manual" style="width:1200px;height:800px"></main></body>'}));
  await page.goto('https://visibility.invalid/');
  await page.evaluate(()=>{
    window.__states=[];window.__cursor=0;window.__effects=[];
    const React={createElement:(tag,props,...children)=>({tag,props,children}),useState(init){const n=window.__cursor++;if(!(n in window.__states))window.__states[n]=init;return [window.__states[n],value=>window.__states[n]=typeof value==='function'?value(window.__states[n]):value]},useCallback:fn=>fn,useEffect:fn=>window.__effects.push(fn)};
    window.__ModuleLoader__={load:def=>window.plugin=def.factory(key=>{if(key==='react')return React;throw Error(key)})};
  });
  await page.addScriptTag({content:client});
  report.componentSelection=await page.evaluate(()=>{
    const a=window.__visibility,linked={params:{project:'visibility-project',id:'tool-1',seq:2}};
    function render(navigation){window.__cursor=0;const v=a.ComparisonTab({sessionId:'visibility-session',useTabInfo:()=>({tab:{navigation}}),call:()=>{}}),locals=v.children.filter(c=>c?.tag===a.LocalWorkspace);const result={localCount:locals.length,linkedCount:v.children.filter(c=>c?.tag===a.LinkedReview).length,localHidden:locals[0]?.props.hidden??null};while(window.__effects.length)window.__effects.shift()();return result}
    return {firstLinked:render(linked),manualVisit:render(null),linkedAfterManual:render({...linked})};
  });
  assert.equal(report.componentSelection.firstLinked.localCount,0);assert.equal(report.componentSelection.linkedAfterManual.localHidden,true);
  await page.evaluate(async payload=>{
    payload.documentId=window.__visibility.starter.documentId;
    const store=window.__visibility.draftStore('gs-dsh:workspace:1:'+JSON.stringify('visibility-session'));
    await store.read();await store.write(payload);
    window.__manualStartedAt=performance.now();window.__manualReadyMs=null;
    window.addEventListener('message',e=>{if(e.source===window.__manualFrame?.contentWindow&&e.data?.gs==='workspace-ready')window.__manualReadyMs=performance.now()-window.__manualStartedAt});
    window.__workspace=window.__visibility.mountWorkspace(document.getElementById('manual'),'visibility-session');
    window.__manualFrame=document.querySelector('#manual > iframe');
  },doc);
  const manual=await (await page.locator('#manual > iframe').elementHandle()).contentFrame();
  await manual.locator('#deck').waitFor();await page.waitForFunction(()=>window.__manualReadyMs!==null);
  await manual.waitForFunction(()=>document.querySelectorAll('#deck iframe').length===2);
  const originalPreviews=manual.childFrames();
  for(const preview of originalPreviews)await preview.waitForFunction(()=>window.__ticks>0);
  await manual.locator('[data-action=choose-option]').click();
  await manual.waitForFunction(()=>document.getElementById('save-state')?.textContent.includes('Rascunho salvo'));
  await manual.locator('[data-action=note]:visible').first().click();
  await manual.locator('#f-feedback').fill('Comentário ainda em edição preservado na troca');
  await manual.locator('#f-notes').fill('Aprovação mantida ao voltar');
  const before=await Promise.all(originalPreviews.map(frame=>frame.evaluate(()=>window.__ticks)));
  await page.evaluate(()=>{document.getElementById('manual').style.display='none';window.__workspace.setHidden(true)});
  await manual.waitForFunction(()=>document.querySelectorAll('#deck iframe').length===0);
  assert(originalPreviews.every(frame=>frame.isDetached()),'Suspender destrói os contextos dos temporizadores');
  await page.waitForTimeout(200);
  assert.equal(manual.childFrames().length,0);
  report.hidden={beforeTicks:before,previewContextsRemoved:originalPreviews.every(frame=>frame.isDetached()),remainingPreviewFrames:manual.childFrames().length,...await page.evaluate(()=>({sameOuterFrame:window.__manualFrame===document.querySelector('#manual > iframe'),outerConnected:window.__manualFrame.isConnected}))};
  assert.equal(report.hidden.sameOuterFrame,true);assert.equal(report.hidden.outerConnected,true);
  await page.evaluate(()=>{document.getElementById('manual').style.display='block';window.__workspace.setHidden(false)});
  await manual.waitForFunction(()=>document.querySelectorAll('#deck iframe').length===2);
  assert.equal(await manual.locator('#modal').evaluate(el=>el.open),true);
  assert.equal(await manual.locator('#f-feedback').inputValue(),'Comentário ainda em edição preservado na troca');
  assert.equal(await manual.locator('#f-notes').inputValue(),'Aprovação mantida ao voltar');
  assert.equal((await manual.locator('[data-action=choose-option]').textContent()).trim(),'Aprovada');
  for(const preview of manual.childFrames())await preview.waitForFunction(()=>window.__ticks>0);
  await manual.locator('#dialog-form button[type=submit]').click();
  await manual.waitForFunction(()=>document.getElementById('save-state')?.textContent.includes('Rascunho salvo'));
  report.resumed={formPreserved:true,decisionPreserved:true,previewFrames:manual.childFrames().length,timersRestarted:true};
  // Uma renderização enquanto oculto também não pode reiniciar as prévias.
  await page.evaluate(()=>{document.getElementById('manual').style.display='none';window.__workspace.setHidden(true)});
  await manual.waitForFunction(()=>document.querySelectorAll('#deck iframe').length===0);
  await manual.evaluate(()=>document.querySelector('[data-action=mode][data-id=quick]').click());
  assert.equal(await manual.locator('#deck iframe').count(),0);
  await page.evaluate(()=>{document.getElementById('manual').style.display='block';window.__workspace.setHidden(false)});
  await manual.waitForFunction(()=>document.querySelectorAll('#deck iframe').length===3);
  report.renderWhileHidden={previewFramesWhileHidden:0,previewFramesAfterResume:3};
  report.saved=await page.evaluate(async()=>{
    const store=window.__visibility.draftStore('gs-dsh:workspace:1:'+JSON.stringify('visibility-session'));
    const saved=await store.read(),item=saved.themes[0].items[0];
    return {mode:item.decision.mode,optionIds:item.decision.optionIds,note:item.options[0].feedback,decisionNote:item.decision.notes};
  });
  assert.equal(report.saved.mode,'option');assert.deepEqual(report.saved.optionIds,['a']);assert.equal(report.saved.note,'Comentário ainda em edição preservado na troca');assert.equal(report.saved.decisionNote,'Aprovação mantida ao voltar');
  report.manualDomReadyInHarnessMs=await page.evaluate(()=>window.__manualReadyMs);
  report.errors=errors;assert.deepEqual(errors,[]);
  await page.evaluate(()=>window.__workspace());assert.equal(await page.locator('iframe').count(),0);
  await mkdir(join(base,'test-results'),{recursive:true});await writeFile(join(base,'test-results/visibility.json'),JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify(report,null,2));
}finally{await browser.close()}
