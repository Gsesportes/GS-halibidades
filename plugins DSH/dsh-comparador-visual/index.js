import {TypertRemoteService} from '@deepseek-ai/dsh-typert-protocol';
import Schema from '@deepseek-ai/schemastery';
import {z} from 'zod';
import {SERVICE,PACKAGE,invocation} from './contract.js';
import {Host,projection} from './host.js';
import {createReceiptDurability} from './durability.js';
export const inject=['sessions','agents','commands','sessionProjections','tools','typert'];
export const Config=Schema.object({});
export class CompareRemote extends TypertRemoteService{
  constructor(ctx,host){super(ctx,SERVICE);this.host=host}
  exchange(request,signal){
    if(this.ctx.invocation?.peer?.principal?.kind!=='owner'||signal.aborted)return {ok:false,reason:'Abra o painel pela conta proprietária.'};
    return this.host.exchange(request,signal);
  }
}
const codec=name=>({mode:'strict',typeSymbol:`${PACKAGE}#${name}`,create:()=>z.json()});
export const contribution={package:PACKAGE,face:'host',schemas:[],invocations:[{...invocation,parameters:[{...invocation.parameters[0],codec:codec('Request')}],result:codec('Result')}],model:{services:[{key:SERVICE,exportName:'CompareRemote',tags:[],description:'Comparador GS: registro explícito de decisão, sem iniciar modelo.',members:[{kind:'method',name:'exchange',signature:'exchange(request: JsonValue, signal: AbortSignal): Promise<JsonValue>'}],types:[]}],events:[],objects:[]}};
export async function apply(ctx){
  const events=await ctx.sessionProjections.register(projection);
  const host=new Host(ctx,events,createReceiptDurability(ctx,projection));
  ctx.effect(()=>()=>host.dispose(),'Comparador GS: encerrar canal');
  ctx.commands.register(host.command());
  new CompareRemote(ctx,host);ctx.typert.register(contribution);
  for(const tool of host.tools())ctx.tools.register(tool);
}
