import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

// Executa os consumidores reais do portátil, sem carregar prévias nem simular
// regras de migração/aprovação. O documento mínimo apenas fornece o ambiente.
function consumers(){
  const surface={},document={querySelector:()=>null,documentElement:{outerHTML:'<html></html>'}};
  const context={document,parent:surface,window:surface,crypto:globalThis.crypto,URL,TextEncoder,structuredClone};
  const source=['updates','core','parts','state'].map(name=>readFileSync(new URL('./'+name+'.js',import.meta.url),'utf8').replace(/^export /gm,'')).join('\n');
  runInNewContext(source+'\nthis.api={validate,isDecided,defaultItem};',context);
  return context.api;
}
function legacyDocument(){
  const candidate=id=>({id,title:id,media:{type:'html',content:'<p>'+id+'</p>'}});
  return {schemaVersion:1,id:'project',documentId:'project',revision:1,title:'Legado sem dimensões',themes:[{id:'theme',title:'Tema',items:[{id:'q1',title:'Pergunta',revision:1,reference:candidate('ref'),options:[candidate('a')],decision:{mode:'option',optionIds:['a'],reviewedRevision:1}}]}]};
}
const plain=value=>JSON.parse(JSON.stringify(value));

test('Documento legado sem dimensões mantém 960×600 e a aprovação do enquadramento original',()=>{
  const api=consumers(),source=legacyDocument(),before=JSON.stringify(source);
  const item=api.validate(source).themes[0].items[0];
  assert.deepEqual(plain(item.viewport),{width:960,height:600});
  for(const candidate of [item.reference,...item.options]){
    assert.equal(candidate.media.width,960);assert.equal(candidate.media.height,600);
  }
  assert.equal(api.isDecided(item),true);assert.equal(item.decision.invalidated,false);assert.equal(item.decision.reviewedRevision,1);
  assert.equal(JSON.stringify(source),before,'A migração não altera o documento de entrada');
});

test('Dimensões explícitas 1280×800 não são convertidas para o padrão legado',()=>{
  const api=consumers(),source=legacyDocument(),item=source.themes[0].items[0];
  item.viewport={width:1280,height:800};
  for(const candidate of [item.reference,...item.options])Object.assign(candidate.media,item.viewport);
  const validated=api.validate(source).themes[0].items[0];
  assert.deepEqual(plain(validated.viewport),{width:1280,height:800});
  assert.equal(validated.reference.media.width,1280);assert.equal(validated.reference.media.height,800);assert.equal(api.isDecided(validated),true);
});

test('Nova comparação usa 1280×800 explícitos e começa pendente',()=>{
  const api=consumers(),item=api.defaultItem();
  assert.deepEqual(plain(item.viewport),{width:1280,height:800});
  assert.equal(item.reference.media.width,1280);assert.equal(item.reference.media.height,800);
  assert.equal(api.isDecided(item),false);assert.equal(item.decision.mode,'pending');
});

test('Invalidação persistida prevalece mesmo quando os números de revisão coincidem',()=>{
  const api=consumers(),source=legacyDocument();source.themes[0].items[0].decision.invalidated=true;
  const item=api.validate(source).themes[0].items[0];
  assert.deepEqual(plain(item.viewport),{width:960,height:600});
  assert.equal(item.decision.invalidated,true);assert.equal(item.decision.reviewedRevision,null);assert.equal(api.isDecided(item),false);
});
