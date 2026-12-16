import {browser,page as p,errors,requests,wait,base,out} from './browser.mjs';
import {checkPacket} from './host.js';import {fixture,option} from './fixture.mjs';import {PROPOSE,SERVICE} from './contract.js';
import {readFile,writeFile} from 'node:fs/promises';import {join} from 'node:path';import assert from 'node:assert/strict';
const f=fixture(),first=await f.present(),proof={bancada:'Chromium sem rede, contrato simulado dos slots React, Host e cliente do pacote, sessão e persistência nativas simuladas',steps:[]};
const ok=label=>{console.log('OK',label);proof.steps.push(label)};
try{
 // O Host realmente grava; simulamos a perda da primeira resposta no transporte.
 const gate=Promise.withResolvers(),sent=[];
 const client=await readFile(join(base,'client.js'),'utf8');await p.exposeFunction('runGS',async req=>{
   if(req.op==='save'){
     checkPacket(f.state().projects[req.project].project,req.packet);sent.push(req.requestId);
     if(sent.length===1){await gate.promise;assert((await f.host.exchange(req)).ok);throw Error('Resposta perdida no teste')}
     if(sent.length===2)return {ok:true}; // Resposta incompleta nunca deve mostrar sucesso.
   }
   return f.host.exchange(req);
 });
 await p.route('https://bancada.invalid/',req=>req.fulfill({contentType:'text/html; charset=utf-8',body:'<body><main></main></body>'}));await p.goto('https://bancada.invalid/');
 await p.evaluate(()=>{
   // Minirreprodutor de slots; o conteúdo do painel, a conferência, o iframe e o clique são reais.
   const React={Fragment:'div',useState:init=>[init,()=>{}],createElement:(tag,props,...children)=>{
     if(typeof tag==='function')return tag(props);const el=document.createElement(tag);if(props?.onClick)el.addEventListener('click',ev=>props.onClick({nativeEvent:ev}));el.append(...children.flat().filter(Boolean));return el;
   }};window.__ModuleLoader__={load:def=>{window.plugin=def.factory(k=>{if(k==='react')return React;throw Error(k)})}};
 });
 await p.addScriptTag({content:client});
 await p.evaluate(async({SERVICE})=>{
   let reducer,tail;const ctrl={slots:{inject:(k,cb)=>cb(),register:(slot,fn)=>{if(slot.name==='conversation.chat.turnTail')tail=fn}},uiConversation:{events:{register:d=>reducer=d}},effect:()=>{},remote:{$mount:()=>{},[SERVICE]:{exchange:async r=>({ok:true,value:await window.runGS(r)})}}};ctrl.inject=(_,cb)=>cb(ctrl);await window.plugin.apply(ctrl);
   window.loadCard=({event,end})=>{const start={type:'turn/start',data:{turn:event.data.turn}};const state=reducer.update({state:reducer.start(null,{event:start})},{event});const v=reducer.buildLocationData({state},'turn');const card=tail({sessionId:'sessao-local',turn:{end,status:'closed',data:new Map([[v.key,v.value]])}});document.querySelector('main').replaceChildren(card)};
 },{SERVICE});
 const open=async({event,end})=>{await p.evaluate(d=>window.loadCard(d),{event,end});await p.getByRole('button',{name:'Abrir comparador'}).click()};await open(first);const doc=p.frameLocator('dialog iframe');const act=a=>doc.locator(`[data-action="${a}"]:visible`).first().click();await doc.locator('#deck').waitFor();assert.equal(await doc.locator('.pill').count(),2);ok('Ferramenta de apresentação → resultado do turno encerrado → painel isolado');
 await doc.locator('.active-tile [data-action=favorite]').click();await act('combine');await doc.locator('#f-instruction').fill('Cor de A e ícone de B.');await doc.locator('[type=submit]').click();await doc.locator('#modal [data-action=page-summary]').click();await act('host-confirm');const send=p.getByRole('button',{name:'Registrar no chat'});await send.waitFor();assert.equal((await f.consult()).status,'sem-registro');await send.evaluate(e=>e.click());await wait(100);assert.equal((await f.consult()).status,'sem-registro');ok('Rascunho e clique sintético não gravam decisão');
 const foot=p.locator('[data-gs-submit]'),body=p.locator('[data-gs-proof]'),bar=foot.getByRole('progressbar'),state=foot.getByRole('status');
 const back=p.getByRole('button',{name:'Revisar de novo'}),close=p.getByRole('button',{name:'Fechar',exact:true});
 const okState=foot.locator('[data-result="ok"]'),badState=foot.locator('[data-result="error"]');
 const capture=async(name,locator=foot)=>locator.screenshot({path:join(out,name+'.png')});
 const visible=async loc=>assert(await loc.evaluate(el=>{const r=el.getBoundingClientRect();return r.height>0&&r.top>=0&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}));
 await p.setViewportSize({width:620,height:620});await send.click();await bar.waitFor();
 assert.equal(await bar.getAttribute('aria-valuenow'),null);assert.equal(await bar.getAttribute('aria-label'),'Registrando no chat');
 assert.equal(await bar.evaluate(el=>getComputedStyle(el,'::before').animationName),'none');
 const sending=foot.getByRole('button',{name:'Registrando…'});assert(await sending.isDisabled());assert(await back.isDisabled());assert(await close.isDisabled());
 assert.equal(await foot.getByRole('group').getAttribute('aria-busy'),'true');assert.equal(await okState.count(),0);assert.equal((await f.consult()).status,'sem-registro');
 await p.keyboard.press('Escape');await bar.waitFor();await sending.click({force:true});await wait(50);assert.equal(sent.length,1);
 await p.emulateMedia({reducedMotion:'no-preference'});assert.equal(await bar.evaluate(el=>getComputedStyle(el,'::before').animationName),'gs-activity-sweep');
 await visible(bar);await capture('registrando',p.locator('dialog'));ok('Clique inicia a barra sem porcentagem. Acesso por teclado, movimento reduzido e clique repetido verificados');
 await body.locator('summary').click();assert(await body.evaluate(el=>el.scrollHeight>el.clientHeight));await p.setViewportSize({width:320,height:470});
 for(const bottom of [true,false]){await body.evaluate((el,b)=>{el.scrollTop=b?el.scrollHeight:0},bottom);await visible(bar);await visible(sending)}
 await state.filter({hasText:'Ainda aguardando'}).waitFor({timeout:8000});await visible(bar);await visible(sending);await capture('espera-estreita');assert.equal(sent.length,1);ok('Aviso após espera longa e ações no campo visível com dados expandidos e 320 px');
 gate.resolve();await badState.waitFor();assert.equal(await bar.count(),0);assert.equal(await okState.count(),0);assert(await back.isEnabled());assert(await close.isEnabled());
 const retry=foot.getByRole('button',{name:'Tentar novamente'});assert(await retry.isEnabled());await visible(retry);await visible(badState);await capture('sem-confirmacao');
 await retry.click();await badState.filter({hasText:'recibo válido'}).waitFor();assert.equal(await okState.count(),0);assert.equal(await bar.count(),0);assert.equal(sent.length,2);
 await retry.click();await okState.waitFor();assert.equal(sent.length,3);assert.equal(new Set(sent).size,1);assert.equal(f.events.filter(e=>e.type==='command/done').length,1);
 assert.equal(await bar.count(),0);assert.equal(await foot.getByRole('button').count(),0);assert(await close.isEnabled());await visible(okState);await capture('sucesso-estreito');
 ok('Perda de resposta e retorno incompleto não indicam êxito; nova tentativa com o mesmo ID, um só registro');
 await p.setViewportSize({width:1440,height:920});const result=await f.consult();assert.equal(result.status,'registrado');const q=result.receipt.questions[0];assert.equal(q.favorite,'a');assert(!q.confirmed);assert(q.rounds[0].pending);ok('Clique humano externo ao quadro → recibo verificável → consulta de pedido');
 await p.getByRole('button',{name:'Fechar',exact:true}).click();
 const answer=await f.present(PROPOSE,{project:'exemplo',question:'q1',request:q.rounds[0].id,options:[option('c','Nova combinação')]});assert(answer.result.ok,answer.result.reason);await open(answer);await doc.locator('#deck').waitFor();assert.equal(await doc.locator('.pill').count(),3);await doc.locator('.pill[data-id=c]').click();await doc.locator('.active-tile iframe').contentFrame().locator('button').click();await act('choose-option');await act('page-summary');await act('host-confirm');await send.click();await okState.waitFor();assert.equal(await bar.count(),0);assert.equal(f.events.filter(e=>e.type==='command/done').length,2);const follow=await f.consult();assert.equal(follow.round,2);assert.equal(follow.receipt.questions[0].decision.optionIds[0],'c');assert.equal(follow.receipt.questions[0].rounds[0].answers[0],'c');ok('Nova opção, aprovação em segunda rodada e preservação das alternativas');
 assert.deepEqual(errors,[]);assert.deepEqual(requests,['document']);proof.confirmed=follow.round;proof.erros=errors;proof.redeExterna=false;await writeFile(join(out,'validacao-ponte.json'),JSON.stringify(proof,null,2)+'\n');
}finally{console.log({errors,requests});await browser.close()}
