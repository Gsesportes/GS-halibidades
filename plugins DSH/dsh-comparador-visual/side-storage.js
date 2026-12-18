// A aba manual não usa a sessão como autoridade. O único serviço do quadro é o
// rascunho local da conversa que o DSH associou a essa aba, nunca uma chamada ao Host.
function sidebarStore(){
  function request(op,suffix,doc,previous){
    return new Promise((resolve,reject)=>{
      const {port1,port2}=new MessageChannel();
      const timer=setTimeout(()=>finish({ok:false}),12000);
      function finish(reply){
        clearTimeout(timer);port1.close();
        if(reply?.ok)resolve(reply.value);else reject(Error(reply?.reason||'Não foi possível acessar a cópia local da barra lateral.'));
      }
      port1.onmessage=e=>finish(e.data);port1.onmessageerror=()=>finish({ok:false});
      parent.postMessage({gs:'local-project-v1',op,suffix,doc,previous},'*',[port2]);
    });
  }
  return {read:(suffix='')=>request('read',suffix),write:(doc,suffix='')=>request('write',suffix,doc),advance:(doc,previous)=>request('advance','',doc,previous)};
}
