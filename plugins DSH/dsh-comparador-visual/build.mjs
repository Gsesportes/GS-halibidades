import {readFileSync as readFile,writeFileSync as write} from 'node:fs';
import {join} from 'node:path';import assert from 'node:assert/strict';import {Script} from 'node:vm';
const base=import.meta.dirname;
const read=name=>readFile(join(base,name),'utf8').replaceAll('\r','');
const safe=d=>JSON.stringify(d,null,2).replaceAll('<','\\u003c').replaceAll('>','\\u003e').replaceAll('&','\\u0026');
const updates=read('updates.js').replace(/^export /gm,'');
const src=['core','parts','drafts','side-storage','state','board','view','rounds','review','app'].map(f=>read(f+'.js')).join('\n');
const appSrc=updates+'\n'+src;
new Script(`(()=>{'use strict';\n${appSrc}\n})();`);
assert(!appSrc.toLowerCase().includes('</script>'));
const activityCSS=read('activity.css');
const css=read('base.css')+read('v2.css')+activityCSS;
const page=`<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light"><meta name="referrer" content="no-referrer"><title>Comparador GS · 2.0</title><style>${css}</style></head>
<body><div id="app"><div style="padding:20px"><span role="status">Abrindo comparação…</span><div data-gs-activity role="progressbar" aria-label="Abrindo comparação"></div></div></div><noscript>Ative o JavaScript para usar o Comparador GS.</noscript>
<!-- Ao preparar uma revisão, substitua somente o JSON em comparison-data. -->
<!-- COMPARADOR:DADOS:INICIO -->
<script id="comparison-data" type="application/json">
__GS_DATA__
</script>
<!-- COMPARADOR:DADOS:FIM -->
<script>(()=>{'use strict';\n${appSrc}\n})();</script></body></html>`;
const examples=JSON.parse(read('examples.json'));
const {buttonDoc}=new Function(read('parts.js')+';return {buttonDoc}')();
const vp={width:280,height:200};
const choices=[['Texto simples','solid','none','rounded','normal'],['Ícone de confirmação','solid','check','rounded','normal'],['Fundo suave','soft','check','pill','normal'],['Contorno e seta','outline','arrow','square','large']].map(([title,colors,symbol,shape,size],n)=>{
  const parts={type:'button',label:'Confirmar',colors,symbol,shape,size};
  return {id:'botao_'+n,title,version:'Componente '+(n+1),nature:'prototype',source:'Exemplo interativo do Comparador GS',summary:['Ação principal sem ícone.','Texto acompanhado de confirmação.','Fundo claro e cantos arredondados.','Contorno, seta e maior área de toque.'][n],changes:[['Imagem inicial','Acrescenta ícone','Fundo suave e formato de cápsula','Altura de 50 px e seta'][n]],evidence:'Ação somente demonstrativa. Clique novamente para voltar.',parts,media:{...vp,type:'html',content:buttonDoc(parts),caption:title}};
});
examples.themes.splice(1,0,{id:'componentes',title:'Componentes',items:[{id:'botao',title:'Qual botão identifica melhor a ação?',navTitle:'Botão Confirmar',goal:'Clique para testar. Em Combinar, experimente cores, ícones e formatos de opções diferentes.',criteria:['Clareza do texto','Contraste','Área de toque'],reference:choices[0],options:choices.slice(1),preferredMode:'quick',viewport:vp,revision:1}]});
const generated=page.replace('__GS_DATA__',()=>safe(examples));
function put(p,v){if(process.argv.includes('--check'))assert.equal(readFile(p,'utf8')===v,true,'Regerar '+p);else write(p,v)}
// O portátil opcional é independente; a compilação normal atualiza apenas o plugin.
if(process.argv.includes('--portable'))put(join(base,'Comparador-GS-portatil.html'),generated);
console.log('Comparador GS: '+Buffer.byteLength(generated)+' bytes · '+examples.themes.length+' temas.');
if(!process.argv.includes('--portable')){
  const start={...examples,documentId:'gs4-sidebar-local',title:'Meu comparador',updatedAt:'2000-01-01T00:00:00.000Z',themes:[examples.themes[1],examples.themes[0],...examples.themes.slice(2)]};
  const client=`window.__ModuleLoader__.load({id:'@genesis/dsh-comparador-visual',factory(require){\n'use strict';\nconst React=require('react');\nconst panelCSS=${JSON.stringify(activityCSS+read('confirmation.css'))};\nconst template=${JSON.stringify(page)};\n${read('drafts.js')}\n${read('contract.js').replace(/^export /gm,'')}\n${updates}\nconst starter=${safe(start)};\n${read('confirmation.js')}\n${read('sidebar.js')}\n${read('client-entry.js')}\nreturn client;\n}});\n`;
  new Script(client);put(join(base,'client.js'),client);
}
