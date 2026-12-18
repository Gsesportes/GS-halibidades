// Regressões R2 pela interface real: decisões atravessam novas rodadas e edições.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';

const base=import.meta.dirname,out=join(base,'test-results');
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,headless:true,args:['--disable-gpu','--disable-dev-shm-usage']});
const results=[];
const question=(doc,id)=>doc.themes.flatMap(t=>t.items).find(q=>q.id===id);
async function scene(){
  const context=await browser.newContext({offline:true,acceptDownloads:true,viewport:{width:1440,height:920}});
  const page=await context.newPage(),errors=[];
  page.setDefaultTimeout(12000);page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(join(base,'Comparador-GS-portatil.html')).href);
  await page.locator('#deck').waitFor();
  const act=(action,scope='')=>page.locator(`${scope}[data-action="${action}"]:visible`).first().click();
  const submit=()=>page.locator('#dialog-form [type=submit]').click();
  const item=id=>page.locator(`[data-action=go-item][data-id="${id}"]`).click();
  const download=async action=>{
    const pending=page.waitForEvent('download');await action();
    return readFile(await (await pending).path(),'utf8');
  };
  const snapshot=async()=>{await act('files');const doc=JSON.parse(await download(()=>act('export-json')));await act('close-modal');return doc};
  const saved=()=>page.waitForFunction(()=>document.querySelector('#save-state')?.textContent==='Rascunho salvo neste navegador');
  return {context,page,errors,act,submit,item,download,snapshot,saved};
}
try{
  const f=await scene();
  await f.item('oficina');await f.act('choose-option');
  await f.item('botao');await f.act('choose-option');
  const initial=await f.snapshot(),before=question(initial,'botao');
  await f.act('variation');
  await f.page.locator('#f-instruction').fill('Acrescentar uma alternativa mantendo a escolha atual.');
  await f.submit();
  const request=JSON.parse(await f.download(()=>f.act('save-request')));await f.act('close-modal');
  const pending=await f.snapshot(),requested=question(pending,'botao');
  assert.deepEqual(requested.decision,before.decision);
  assert.deepEqual(requested.options.map(c=>c.id),before.options.map(c=>c.id));
  assert.equal(requested.rounds.length,1);assert.equal(requested.rounds[0].cancelled,false);
  await f.act('files');
  const receipt=JSON.parse(await f.download(()=>f.act('export-receipt')));await f.act('close-modal');
  assert.equal(receipt.questions.find(q=>q.id==='botao').confirmed,true);
  assert.equal(receipt.questions.find(q=>q.id==='botao').rounds[0].pending,true);
  // O pedido já exportado continua utilizável depois de uma edição independente.
  await f.act('add-option');await f.page.locator('#f-title').fill('Opção independente durante o pedido');
  await f.page.locator('#f-media-type').selectOption('html');await f.page.locator('#f-media-content').fill('<button>Independente</button>');await f.submit();
  const rebased=question(await f.snapshot(),'botao');
  assert.equal(rebased.rounds[0].requestRevision,request.revision);
  assert.equal(rebased.rounds[0].revision,rebased.revision);
  assert.equal(rebased.rounds[0].invalidated,false);
  const reply=request.response;reply.options[0].title='Proposta adicional';reply.options[0].media.content='<button>Alternativa nova</button>';
  await f.page.locator('#reply-import').setInputFiles({name:'resposta.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(reply))});
  await f.submit();await f.saved();
  let after=await f.snapshot(),q=question(after,'botao');
  assert.equal(q.options.length,before.options.length+2);
  assert.deepEqual(q.decision.optionIds,before.decision.optionIds);
  assert.equal(q.decision.reviewedRevision,q.revision);assert.equal(q.decision.invalidated,false);
  assert.equal(q.rounds[0].answers.length,1);
  assert.equal(question(after,'oficina').decision.mode,'option');
  await f.saved();await f.page.reload();await f.page.locator('#deck').waitFor();await f.item('botao');
  after=await f.snapshot();q=question(after,'botao');
  assert.deepEqual(q.decision.optionIds,before.decision.optionIds);assert.equal(q.decision.reviewedRevision,q.revision);
  assert.deepEqual(f.errors,[]);results.push({case:'A10/A15',ok:true,detail:'Pedido, edição independente, resposta ao arquivo original e recarga preservam a escolha aprovada.'});
  await f.context.close();

  const g=await scene();await g.item('botao');await g.act('choose-option');
  const original=await g.snapshot(),old=question(original,'botao');
  await g.act('edit-item');await g.submit();
  const noop=await g.snapshot();assert.equal(noop.revision,original.revision);assert.deepEqual(question(noop,'botao'),old);
  await g.act('edit-tile','.active-tile ');await g.submit();
  const noopCandidate=await g.snapshot();assert.equal(noopCandidate.revision,original.revision);assert.deepEqual(question(noopCandidate,'botao'),old);
  await g.act('add-option');await g.page.locator('#f-title').fill('Alternativa independente');
  await g.page.locator('#f-media-type').selectOption('html');await g.page.locator('#f-media-content').fill('<button>Nova opção</button>');await g.submit();
  const added=await g.snapshot(),newQuestion=question(added,'botao');
  assert.equal(newQuestion.options.length,old.options.length+1);assert.equal(newQuestion.decision.reviewedRevision,newQuestion.revision);
  assert.deepEqual(newQuestion.decision.optionIds,old.decision.optionIds);assert.equal(newQuestion.decision.invalidated,false);
  // Alterar a alternativa escolhida continua exigindo nova aprovação.
  await g.page.locator(`.pill[data-id="${old.decision.optionIds[0]}"]`).click();
  await g.act('edit-tile','.active-tile ');await g.page.locator('#f-media-content').fill('<button>Conteúdo diferente</button>');await g.submit();
  const changed=await g.snapshot(),invalid=question(changed,'botao');
  assert.equal(invalid.decision.invalidated,true);assert.equal(invalid.decision.reviewedRevision,null);
  await g.act('edit-item');await g.submit();
  assert.equal(question(await g.snapshot(),'botao').decision.invalidated,true);
  await g.act('choose-option');
  const renewed=question(await g.snapshot(),'botao');assert.equal(renewed.decision.invalidated,false);assert.equal(renewed.decision.reviewedRevision,renewed.revision);
  assert.deepEqual(g.errors,[]);results.push({case:'A13/A01',ok:true,detail:'Salvar sem mudança e adicionar independente mantêm aprovação; mídia alterada fica invalidada até ação humana.'});
  await g.context.close();

  const h=await scene();await h.item('botao');const stale=await h.snapshot();
  await h.act('edit-tile','.active-tile ');await h.page.locator('#f-media-content').fill('<button>Atual corrigido pelo usuário</button>');await h.submit();await h.act('choose-option');
  const current=await h.snapshot();
  question(stale,'oficina').options.push({...structuredClone(question(stale,'oficina').options[0]),id:'opcao_copia_antiga',title:'Nova opção em cópia antiga'});
  await h.act('files');await h.page.locator('#json-import').setInputFiles({name:'antigo.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(stale))});
  await h.page.waitForFunction(()=>/revisão|antig/i.test(document.querySelector('#toast')?.textContent||''));
  assert.equal(await h.page.getByRole('heading',{name:'Conferir atualização do projeto'}).count(),0);
  await h.act('close-modal');
  const rejected=await h.snapshot();assert.deepEqual(rejected,current);
  const patch={format:'gs-update/2',project:current.id,expectedRevision:current.revision,operations:[{op:'add_option',question:'oficina',option:{id:'opcao_atualizada',title:'Atualização explícita',media:{type:'html',content:'<button>Acrescentada</button>'}}}]};
  await h.act('files');await h.page.locator('#json-import').setInputFiles({name:'atualizacao.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(patch))});
  await h.page.getByRole('heading',{name:'Conferir atualização do projeto'}).waitFor();await h.submit();await h.saved();
  const patched=await h.snapshot();assert(question(patched,'oficina').options.some(c=>c.id==='opcao_atualizada'));
  assert.deepEqual(question(patched,'botao'),question(current,'botao'));
  await h.act('files');await h.act('backup');await h.submit();await h.saved();
  const restored=await h.snapshot();assert.equal(question(restored,'oficina').options.some(c=>c.id==='opcao_atualizada'),false);
  assert.deepEqual(question(restored,'botao'),question(current,'botao'));
  assert.deepEqual(h.errors,[]);results.push({case:'A14/A08',ok:true,detail:'Cópia antiga recusada; atualização explícita e restauração preservam conteúdo e decisão atuais.'});
  await h.context.close();
}finally{
  await browser.close();
  await writeFile(join(out,'continuity.json'),JSON.stringify({tests:results,limitation:'Chromium local; não é a instalação DSH do usuário.'},null,2)+'\n');
}
console.log(JSON.stringify(results,null,2));
