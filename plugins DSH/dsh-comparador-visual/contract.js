// Contrato compartilhado pelo Host e pelo cliente Web do DSH 0.2.2-rc.5.
export const PACKAGE='@genesis/dsh-comparador-visual', SERVICE='genesisComparadorGS',COMMAND='registrar-comparacao-gs';
export const META='genesisComparatorV2',TURN='genesis-comparador-v2';
export const PRESENT='comparador_apresentar',PROPOSE='comparador_propor',CONSULT='comparador_consultar';
export const GET='comparador_obter',UPDATE='comparador_atualizar';
export const validKey=v=>typeof v==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.-]{0,75}$/.test(v)&&!Object.hasOwn(Object.prototype,v)&&v!=='prototype';
export const wireId=v=>typeof v==='string'&&v.length>0&&v.length<=240&&!/[\s\p{Cc}]/u.test(v)&&!['__proto__','prototype','constructor'].includes(v);
export const invocation={id:`${PACKAGE}#exchange`,service:SERVICE,namespace:SERVICE,method:'exchange',invocation:{kind:'direct'},parameters:[{name:'request',wire:'request',source:'json',codec:{mode:'src-json'}}],cancellation:{parameter:'signal'},result:{mode:'src-json'}};
export function cardOf(e){
  const d=e?.data,m=d?.meta?.[META],ptc=e?.type==='tool/ptc-dispatch';
  if(!m||d.error||d.isError||!Number.isSafeInteger(m.turn)||!Number.isSafeInteger(e.seq)||!validKey(m.id)||typeof m.title!=='string'||!Array.isArray(m.questions))return null;
  if(ptc?![PRESENT,PROPOSE,UPDATE].includes(d.name)||e.surfaceOp&&e.surfaceOp!=='append':e.type!=='tool/result'||e.surfaceOp!=='append'||d.turn!==m.turn||d.message?.isError||d.message?.source?.kind!=='tool')return null;
  const id=ptc?d.subCallId:d.message.source.callId;
  return wireId(id)?{id,turn:m.turn,seq:e.seq,project:m}:null;
}
export const turnDefinition={kind:TURN,
  match(e){if(e.type==='turn/start')return {id:String(e.data.turn),role:'start'};const c=cardOf(e);return c?{id:String(c.turn),role:'update'}:null},
  start(_ctx,{event}){return {turn:event.data.turn,cards:[]}},
  update({state},{event}){const c=cardOf(event);if(!c||state.turn!==c.turn||state.cards.some(v=>v.id===c.id))return state;return {...state,cards:[...state.cards,c]}},
  buildLocationData({state},scope,previous){if(scope!=='turn'||!state)return null;return previous?.value===state.cards?previous:{kind:'turn',turn:state.turn,key:TURN,value:state.cards}}
};
