import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {browser,page as p,start,wait,out,base,url,errors,requests} from './browser.mjs';
const data=async file=>(await readFile(file,'utf8')).match(/<script id="comparison-data" type="application\/json">([\s\S]*?)<\/script>/)[1];
const embedded=JSON.parse(await data(new URL(url)));
const original=JSON.parse(await readFile(join(base,'examples.json'),'utf8'));
assert.deepEqual({...embedded,themes:embedded.themes.filter(t=>t.id!=='componentes')},original);
const btn=(dir,area='#option-edges')=>p.locator(`${area} [data-action="${dir}-option"]`);
const next=btn('next'),prev=btn('prev'),results=[];
async function read(){return p.evaluate(()=>{
  const rect=s=>document.querySelector(s).getBoundingClientRect(); const b=rect('#option-edges button:last-child');
  return {scrollY,top:Math.round(b.top),width:b.width,height:b.height,option:document.querySelector('.pill[aria-pressed="true"] b')?.textContent,
    topVisible:rect('#choices').bottom>0,inside:b.bottom<=innerHeight&&b.top>=0&&b.right<=innerWidth&&b.width>0,
    widthFits:document.documentElement.scrollWidth<=innerWidth+1};
})}
async function scrollTo(y){await p.evaluate(y=>window.scrollTo({top:y,behavior:'instant'}),y);await wait(135)}
async function clickStay(control,letter){const a=await read();await control.click();await wait(165);const b=await read();assert.equal(b.option,letter);assert.equal(b.scrollY,a.scrollY,`Posição ao ir para ${letter}`);assert(b.inside&&b.widthFits);return b}
try{
  await start();assert(await next.isVisible());assert(await prev.isDisabled());assert(await btn('next','#choices').isEnabled());const ref=await p.locator('.original-tile img').getAttribute('src');await clickStay(btn('next','#choices'),'B');
  const opening=await read();assert(opening.width>=44&&opening.height>=56);await writeFile(join(out,'setas-laterais.png'),await p.screenshot());
  await p.locator('#evidence summary').click();await scrollTo(345);const mid=await read();console.log('Centro da prévia',mid);assert(!mid.topVisible);const c=await clickStay(next,'C');await writeFile(join(out,'setas-rolagem.png'),await p.screenshot());const d=await clickStay(next,'D');assert(await next.isDisabled());assert(await btn('next','#choices').isDisabled());await clickStay(prev,'C');assert.equal(await p.locator('.original-tile img').getAttribute('src'),ref);
  await scrollTo(715);const deep=await clickStay(prev,'B');console.log('Durante a leitura',deep);assert(await p.locator('#evidence').evaluate(el=>el.open));results.push({opening,mid,c,d,deep});
  await scrollTo(0);await p.locator('[data-action=focus]').click();await wait(270);assert((await read()).inside);
  await p.locator('.active-tile [data-action=expand]').click();await next.waitFor({state:'hidden'});assert(!await next.isVisible());
  await p.keyboard.press('Escape');await next.waitFor({state:'visible'});assert(await next.isVisible());
  await p.locator('[data-action=focus]').click();await p.locator('#mark-switch').click();
  // A posição/visibilidade das setas é atualizada no próximo quadro de animação.
  await next.waitFor({state:'hidden'});assert(!await next.isVisible());
  await p.locator('#mark-switch').click();await next.waitFor({state:'visible'});
  await p.setViewportSize({width:390,height:844});await scrollTo(625);const mobile=await clickStay(next,'C');assert(!mobile.topVisible);console.log('Celular',mobile);await writeFile(join(out,'setas-celular.png'),await p.screenshot());const mobileBack=await clickStay(prev,'B');results.push({mobile,mobileBack});
  await p.setViewportSize({width:1366,height:768});await scrollTo(0);for(const id of ['subtema_composicao','botao','subtema_tela']){
    await p.locator(`[data-action=go-item][data-id=${id}]`).click();await wait(160);await scrollTo(100);const res=await clickStay(next,'B');results.push({id,res});await clickStay(prev,'A');
  }
  await p.locator('[data-action=go-item][data-id=subtema_volume]').click();assert.equal(await next.count(),0);assert.equal(await btn('next','#choices').count(),0);
  await p.locator('#summary-button').click();assert.equal(await next.count(),0);assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
  await writeFile(join(out,'teste-setas.json'),JSON.stringify({dataUnchanged:true,results,errors,requests,referenceUnchanged:true,singleOptionHidden:true,summaryHidden:true,focus:true,expandedHidden:true,markHidden:true},null,2)+'\n');console.log('Setas, rolagem, estados, dados e referência: OK');
}finally{await browser.close()}
