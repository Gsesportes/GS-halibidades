import {test} from 'node:test';
import assert from 'node:assert/strict';
import {assertObjectJsonSchema,assertSupportedJsonSchema,projectToolSchema} from '@deepseek-ai/dsh-tools';
import {Host} from './host.js';
import {fixture,option} from './fixture.mjs';
import {PRESENT} from './contract.js';

test('SDK de ferramentas instalado consegue projetar e validar os cinco contratos',()=>{
  const tools=new Host().tools();assert.equal(tools.length,5);
  for(const tool of tools){
    const projected=projectToolSchema(tool,true);
    assertObjectJsonSchema(projected.parameters);assertSupportedJsonSchema(tool.output.schema);
    assert.deepEqual(projected.parameters,tool.parameters);
  }
});
test('A normalização para o SDK não remove limites da validação do Host',async()=>{
  const q={id:'q',theme:'Teste',title:'Escolher',goal:'Compare',reference:option('o'),options:[option('a')]};
  for(const fields of [{options:[]},{width:10},{goal:'x'.repeat(2801)},{options:[option('o')]},{id:'__proto__'},{options:[{...option('a'),media:{type:'image',content:'https://example.invalid/'}}]}]){
    const reply=await fixture().present(PRESENT,{id:'exemplo',title:'Teste',questions:[{...q,...fields}]});assert.equal(reply.result.ok,false);
  }
});
