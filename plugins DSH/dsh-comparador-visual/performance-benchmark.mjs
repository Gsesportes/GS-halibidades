// Microbenchmark do custo de verificar um recibo ao reabrir a MESMA conversa.
// Usa leitura/parse JSON em memória; não mede DSH real, rede ou renderização.
import {performance} from 'node:perf_hooks';
import {pathToFileURL} from 'node:url';
import {createReceiptDurability as current} from './durability.js';

const receipt={sessionId:'bench',reviewId:'project',requestId:'receipt',round:1,packet:{note:'Decisão preservada'}};
const header={id:'bench',title:'Conversa sintética'};
const records=Array.from({length:20000},(_,seq)=>({type:'message',seq,data:{text:'x'.repeat(320)}}));
records.push({type:'command/done',seq:records.length,data:{receipt}});
const bytes=JSON.stringify({meta:header,inheritedEventCount:0,events:records,recoveredTail:[]});
const projection={init:()=>({conflicts:{},byRequest:{},receipts:{}}),apply(s,e){const r=e.data.receipt;if(r){s.byRequest[r.requestId]=r.requestId;s.receipts[r.requestId]=r}return s}};
const median=list=>list.toSorted((a,b)=>a-b)[Math.floor(list.length/2)];
async function measure(create){
  const samples=[];let logReads;
  for(let sample=0;sample<6;sample++){
    let reads=0;const session={id:'bench',header,inheritedEventCount:0};
    const writer={access:'write',id:'bench',header,inheritedEventCount:0,state:{cursor:records.length,materialized:true}};
    const backend={name:'session-persistence-jsonl',identity:Symbol(),tracker:{writers:new Map([['bench',writer]])},stat(){},acquireLease(){},async requireStoredLog(){reads++;return JSON.parse(bytes)}};
    const service=create({get:()=>backend,sessions:{flush:async()=>true}},projection);
    const started=performance.now();
    for(let n=0;n<10;n++)if(!await service.verify(session,receipt))throw Error('A prova do recibo falhou');
    if(sample)samples.push(performance.now()-started);logReads=reads;
  }
  return {medianTenVerificationsMs:Math.round(median(samples)*100)/100,logReads,samplesMs:samples.map(n=>Math.round(n*100)/100)};
}
const arg=process.argv.find(v=>v.startsWith('--baseline='));
const result={kind:'synthetic-storage-proof-microbenchmark',messages:records.length-1,jsonBytes:Buffer.byteLength(bytes),iterationsPerSample:10,samples:5,notes:'Não representa a latência completa de abertura no DSH. Mede parse/replay do log repetido para o mesmo recibo e prefixo.'};
if(arg){const previous=await import(pathToFileURL(arg.slice('--baseline='.length)).href);result.baseline=await measure(previous.createReceiptDurability)}
result.current=await measure(current);
console.log(JSON.stringify(result,null,2));
