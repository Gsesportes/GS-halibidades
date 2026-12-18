import {test} from 'node:test';
import assert from 'node:assert/strict';
import {applyProjectUpdate,reconcileReview,applyDocumentUpdate,mergeDocumentUpdate,mergeDocumentReview} from './updates.js';

const option=id=>({id,title:'Opção '+id,media:{type:'html',content:'<button>'+id+'</button>'}});
const question=(id='q1')=>({id,title:'Pergunta '+id,theme:'Interfaces',goal:'Manter a legibilidade.',criteria:['Contraste'],width:960,height:600,revision:1,reference:option(id+'r'),options:[option(id+'a'),option(id+'b')]});
const project=()=>({id:'project',title:'Comparação existente',revision:7,questions:[question(),question('q2')]});
const packet=p=>({format:'gs-review/2',project:p.id,title:p.title,revision:p.revision,notice:'Sem autorização de execução.',questions:p.questions.map(q=>({id:q.id,theme:q.theme,title:q.title,revision:q.revision,status:'Aprovada',confirmed:true,favorite:q.options[0].id,decision:{mode:'option',optionIds:[q.options[0].id],includeReference:false,combination:'',notes:'Manter esta escolha',reviewedRevision:q.revision},options:[q.reference,...q.options].map(c=>({id:c.id,title:c.title,version:'v1',nature:'HTML interativo',review:'liked',note:'Comentário '+c.id,points:[{x:.5,y:.5,text:'Verificar',view:'50%'}],criteria:{Contraste:'yes'}})),rounds:[]}))});
const apply=(p,review,operations)=>applyProjectUpdate(p,review,{project:p.id,expectedRevision:p.revision||1,operations});
const document=()=>{
  const p=project(),review=packet(p);
  return {id:p.id,documentId:'arquivo',schemaVersion:1,templateVersion:'2.0',title:p.title,revision:p.revision,updatedAt:'2026-12-18T00:00:00.000Z',themes:[{id:'tema',title:'Interfaces',items:p.questions.map(q=>{
    const row=review.questions.find(x=>x.id===q.id);return {...structuredClone(q),viewport:{width:q.width,height:q.height},decision:row.decision,favoriteId:row.favorite,rounds:[],reference:{...q.reference,feedback:'Nota da referência',marks:row.options[0].points},options:q.options.map(c=>({...c,review:'liked',feedback:'Comentário '+c.id,marks:row.options.find(x=>x.id===c.id).points,assessments:{Contraste:'yes'}}))};
  })}]};
};

test('Adicionar alternativa preserva o projeto inteiro, IDs e aprovações existentes',()=>{
  const p=project(),r=packet(p),before=structuredClone([p,r]);
  const result=apply(p,r,[{op:'add_option',question:'q1',option:option('q1c')}]);
  assert.equal(result.project.id,p.id);assert.equal(result.project.revision,8);
  assert.deepEqual(result.project.questions[0].options.map(x=>x.id),['q1a','q1b','q1c']);
  assert.deepEqual(result.project.questions[1],p.questions[1]);
  assert.equal(result.packet.questions[0].decision.optionIds[0],'q1a');assert.equal(result.packet.questions[0].confirmed,true);
  assert.equal(result.packet.questions[0].decision.reviewedRevision,2);
  assert.equal(result.packet.questions[0].options[3].review,'pending');
  assert.deepEqual([p,r],before);
});
test('Alterar alternativa não escolhida mantém aprovação; escolhida modificada exige revisão',()=>{
  const p=project(),r=packet(p);
  const untouched=apply(p,r,[{op:'update_option',question:'q1',option:'q1b',changes:{summary:'Outra explicação'}}]);
  assert.equal(untouched.packet.questions[0].confirmed,true);
  const changed=apply(p,r,[{op:'update_option',question:'q1',option:'q1a',changes:{media:{type:'html',content:'<b>Novo</b>'}}}]);
  assert.equal(changed.packet.questions[0].confirmed,false);assert.equal(changed.packet.questions[0].decision.reviewedRevision,1);
  assert.equal(changed.packet.questions[1].confirmed,true);assert.deepEqual(changed.changes.invalidated,['q1']);
  assert.equal(changed.packet.questions[0].options[1].note,'Comentário q1a');
  assert.deepEqual(changed.packet.questions[0].options[1].points,[]);
  assert.equal(changed.project.questions[0].options[0].archivedMarks[0].text,'Verificar');
  assert.equal(changed.project.questions[0].archivedReviews[0].review.criteria.Contraste,'yes');
});
test('Critérios ou referência alterados invalidam apenas a pergunta envolvida',()=>{
  const p=project(),r=packet(p);
  const revised=apply(p,r,[{op:'update_question',question:'q1',changes:{criteria:['Tamanho']}}]);
  assert.equal(revised.packet.questions[0].confirmed,false);assert.equal(revised.packet.questions[1].confirmed,true);
  const ref=apply(p,r,[{op:'replace_reference',question:'q1',reference:{...option('q1r'),summary:'Nova base'}}]);
  assert.equal(ref.packet.questions[0].confirmed,false);
  assert.throws(()=>apply(p,r,[{op:'replace_reference',question:'q1',reference:option('outro')}]),/mantendo seu ID/);
  const title=apply(p,r,[{op:'update_question',question:'q1',changes:{title:'Qual é a pior proposta?'}}]);
  assert.equal(title.packet.questions[0].confirmed,false);assert.equal(title.packet.questions[1].confirmed,true);
});
test('Excluir escolha arquiva a decisão e o retorno, mantendo outras comparações',()=>{
  const p=project(),r=packet(p),result=apply(p,r,[{op:'remove_option',question:'q1',option:'q1a'}]);
  const q=result.project.questions[0];assert.equal(q.options.length,1);
  assert.equal(result.packet.questions[0].decision.mode,'pending');assert.equal(q.archivedDecisions[0].decision.optionIds[0],'q1a');
  assert.equal(q.archivedReviews[0].review.note,'Comentário q1a');assert.equal(result.packet.questions[1].confirmed,true);
});
test('Excluir origem de rodada arquiva a rodada completa e não deixa IDs inválidos ativos',()=>{
  const p=project(),r=packet(p);r.questions[0].rounds=[{id:'rodada_1',kind:'combine',instruction:'Cor de A + forma B',sources:[{id:'q1a',use:'Cor'},{id:'q1b',use:'Forma'}],answers:[],count:1,revision:1,cancelled:false,pending:true}];
  const result=apply(p,r,[{op:'remove_option',question:'q1',option:'q1b'}]);
  assert.deepEqual(result.packet.questions[0].rounds,[]);
  assert.equal(result.project.questions[0].archivedRounds[0].instruction,'Cor de A + forma B');
  assert.equal(result.project.questions[0].archivedRounds[0].sources[1].title,'Opção q1b');
});
test('Exclusão de pergunta é explícita e mantém histórico de revisão sem carregar mídias apagadas',()=>{
  const p=project(),r=packet(p),result=apply(p,r,[{op:'remove_question',question:'q1'}]);
  assert.deepEqual(result.project.questions.map(q=>q.id),['q2']);assert.equal(result.packet.questions[0].confirmed,true);
  assert.equal(result.project.archivedQuestions[0].review.decision.optionIds[0],'q1a');
  assert.equal(result.project.archivedQuestions[0].question.options[0].media,undefined);
});
test('Lote é atômico, recusa revisão antiga, projeto errado e IDs duplicados',()=>{
  const p=project(),r=packet(p),before=structuredClone([p,r]);
  assert.throws(()=>apply(p,r,[{op:'add_option',question:'q1',option:option('c')},{op:'remove_option',question:'q2',option:'inexistente'}]),/não encontrada/);
  assert.deepEqual([p,r],before);
  assert.throws(()=>applyProjectUpdate(p,r,{project:p.id,expectedRevision:6,operations:[{op:'remove_question',question:'q1'}]}),/mudou/);
  assert.throws(()=>applyProjectUpdate(p,r,{project:'outro',expectedRevision:7,operations:[]}),/outro projeto/);
  assert.throws(()=>apply(p,r,[{op:'add_option',question:'q1',option:option('q2a')}]),/IDs únicos/);
});
test('Agente não pode introduzir aprovação, feedback ou substituir referência implicitamente',()=>{
  const p=project(),r=packet(p);
  assert.throws(()=>apply(p,r,[{op:'add_option',question:'q1',option:{...option('new'),review:'liked'}}]),/não pode fornecer/);
  assert.throws(()=>apply(p,r,[{op:'update_option',question:'q1',option:'q1a',changes:{feedback:'Aprovado'}}]),/campo não permitido/);
  assert.throws(()=>apply(p,r,[{op:'update_question',question:'q1',changes:{reference:option('r2')}}]),/campo não permitido/);
});
test('Operação sem mudança não avança revisão e aprovação obsoleta não é reativada',()=>{
  const p=project(),r=packet(p);p.questions[0].revision=2;r.questions[0].revision=2;r.questions[0].confirmed=false;
  const result=apply(p,r,[{op:'update_project',changes:{title:p.title}}]);
  assert.equal(result.project.revision,7);assert.equal(result.changes.operations,0);assert.equal(result.packet.questions[0].confirmed,false);
});
test('Mescla de arquivo parcial de mesmo ID conserva itens omitidos, feedback e aprovação',()=>{
  const current=document(),incoming=structuredClone(current);incoming.themes[0].items=incoming.themes[0].items.slice(0,1);
  incoming.themes[0].items[0].options=[option('q1c')];delete incoming.title;
  const result=mergeDocumentUpdate(current,incoming);
  assert.equal(result.document.title,current.title);assert.equal(result.document.themes[0].items.length,2);
  const item=result.document.themes[0].items[0];assert.deepEqual(item.options.map(c=>c.id),['q1a','q1b','q1c']);
  assert.equal(item.options[0].feedback,'Comentário q1a');assert.equal(item.decision.mode,'option');assert.equal(item.decision.reviewedRevision,item.revision);
});
test('Mescla de mesmo ID recusa referência diferente e não adota escolhas vindas do arquivo',()=>{
  const current=document(),incoming=structuredClone(current);incoming.themes[0].items[0].options[1].review='rejected';incoming.themes[0].items[0].decision.optionIds=['q1b'];
  const result=mergeDocumentUpdate(current,incoming);assert.equal(result.document.themes[0].items[0].decision.optionIds[0],'q1a');
  incoming.themes[0].items[0].reference.media.content='<b>Outra referência</b>';
  assert.throws(()=>mergeDocumentUpdate(current,incoming),/replace_reference/);
  const old=structuredClone(current);old.expectedRevision=1;assert.throws(()=>mergeDocumentUpdate(current,old),/mudou/);
});
test('Atualização portátil usa mesmo ID, conserva temas e permite remover última alternativa',()=>{
  const current=document();const result=applyDocumentUpdate(current,{format:'gs-update/2',project:current.id,expectedRevision:7,operations:[{op:'remove_option',question:'q1',option:'q1a'},{op:'remove_option',question:'q1',option:'q1b'}]});
  assert.equal(result.document.id,current.id);assert.equal(result.document.documentId,current.documentId);assert.equal(result.document.themes[0].id,'tema');
  assert.equal(result.document.themes[0].items[0].options.length,0);assert.equal(result.document.themes[0].items[1].decision.mode,'option');
});
test('Rascunho do mesmo projeto é reconciliado com novo conteúdo sem substituir a base',()=>{
  const previous=document(),next=structuredClone(previous);next.revision=8;next.themes[0].items[0].revision=2;next.themes[0].items[0].options.push(option('q1c'));
  next.themes[0].items[0].options[0].feedback='';next.themes[0].items[0].decision={mode:'pending',optionIds:[],notes:'',reviewedRevision:null};
  const merged=mergeDocumentReview(previous,next);assert.equal(merged.revision,8);assert.equal(merged.updatedAt,next.updatedAt);
  const item=merged.themes[0].items[0];assert.equal(item.options.length,3);assert.equal(item.options[0].feedback,'Comentário q1a');assert.equal(item.decision.reviewedRevision,2);
  next.themes[0].items[0].options[0].media.content='<b>Modificado</b>';
  const stale=mergeDocumentReview(previous,next).themes[0].items[0];assert.equal(stale.options[0].media.content,'<b>Modificado</b>');assert.equal(stale.decision.reviewedRevision,1);
  assert.deepEqual(stale.options[0].marks,[]);assert.equal(stale.options[0].archivedMarks.length,1);
});
test('Resposta de rodada mantém outras perguntas e não reutiliza aprovação de conteúdo alterado',()=>{
  const before=project(),after=structuredClone(before),r=packet(before);after.revision++;after.questions[0].options.push({...option('new'),roundId:'rodada_1'});after.questions[0].revision++;
  const result=reconcileReview(before,after,r);assert.equal(result.packet.questions[1].confirmed,true);assert.equal(result.packet.questions[0].confirmed,true);assert.equal(result.packet.questions[0].options.at(-1).review,'pending');
});
test('Campos padrão do painel normalizado não invalidam retorno ao reabrir base crua do Host',()=>{
  const next=document(),previous=structuredClone(next);
  for(const t of next.themes)for(const i of t.items){delete i.criteria;delete i.constraints;i.options.forEach(c=>{delete c.feedback;delete c.marks;delete c.assessments;delete c.review})}
  for(const t of previous.themes)for(const i of t.items){i.criteria=[];i.constraints='';for(const c of [i.reference,...i.options])Object.assign(c,{nature:'auto',version:'Proposta inicial',source:'',summary:'',rationale:'',evidence:'',changes:[],tradeoffs:[],preserved:[],benefits:[],media:{...c.media,caption:'',width:960,height:600}})}
  const item=mergeDocumentReview(previous,next).themes[0].items[0];
  assert.equal(item.decision.reviewedRevision,item.revision);assert.equal(item.options[0].marks.length,1);assert.equal(item.options[0].review,'liked');
});
test('Arquivo mínimo de mesmo projeto pode acrescentar opção sem reenviar pergunta ou referência',()=>{
  const current=document();const incoming={schemaVersion:1,id:current.id,themes:[{id:'tema',title:'Interfaces',items:[{id:'q2',options:[option('q2c')]}]}]};
  const result=mergeDocumentUpdate(current,incoming).document;
  assert.equal(result.title,current.title);assert.equal(result.themes[0].items.length,2);
  assert.equal(result.themes[0].items[1].options.length,3);assert.equal(result.themes[0].items[1].reference.id,current.themes[0].items[1].reference.id);assert.deepEqual(result.themes[0].items[1].reference.media,current.themes[0].items[1].reference.media);assert.deepEqual(result.themes[0].items[1].reference.marks,current.themes[0].items[1].reference.marks);
  assert.equal(result.themes[0].items[1].goal,current.themes[0].items[1].goal);assert.deepEqual(result.themes[0].items[1].viewport,current.themes[0].items[1].viewport);
});
test('Novo cartão conserva em histórico o retorno local de opção e pergunta excluídas',()=>{
  const previous=document(),next=structuredClone(previous);next.revision=8;next.themes[0].items=next.themes[0].items.slice(0,1);next.themes[0].items[0].revision=2;next.themes[0].items[0].options=next.themes[0].items[0].options.slice(1);next.themes[0].items[0].decision={mode:'pending',optionIds:[],notes:'',reviewedRevision:null};
  const result=mergeDocumentReview(previous,next),item=result.themes[0].items[0];
  assert.equal(item.archivedDecisions[0].decision.optionIds[0],'q1a');assert.equal(item.archivedReviews[0].review.note,'Comentário q1a');assert.equal(item.archivedReviews[0].review.points[0].text,'Verificar');
  assert.equal(result.archivedQuestions[0].question.id,'q2');assert.equal(result.archivedQuestions[0].review.decision.optionIds[0],'q2a');
  const again=mergeDocumentReview(previous,result);assert.equal(again.themes[0].items[0].archivedDecisions.length,1);assert.equal(again.archivedQuestions.length,1);
});
