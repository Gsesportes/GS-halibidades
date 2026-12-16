// Fora do iframe: uma prévia nunca escolhe o estado ou o texto do registro.
const activityProps=label=>({'data-gs-activity':'',role:'progressbar','aria-label':label});
function confirmationView(){
  const confirm=node('section'),body=node('div'),footer=node('div'),actions=node('div');
  confirm.dataset.gsConfirm='';confirm.hidden=true;body.dataset.gsProof='';footer.dataset.gsSubmit='';
  const title=node('h2','Registrar estas decisões nesta conversa?');
  const intro=node('p','Só o recibo abaixo será enviado, sem mídias e sem iniciar o agente. Uma escolha não autoriza execução.');
  const preview=node('pre'),more=node('details'),raw=node('pre');
  more.append(node('summary','Dados exatos do envio'),raw);body.append(title,intro,preview,more);
  const status=node('div');status.setAttribute('role','status');status.setAttribute('aria-atomic','true');
  const bar=node('div');
  for(const [name,value] of Object.entries(activityProps('Registrando no chat')))bar.setAttribute(name,value);
  // O aviso fica fora do grupo ocupado: leitores de tela podem anunciá-lo durante a espera.
  actions.setAttribute('role','group');actions.setAttribute('aria-label','Ações do registro');
  const back=node('button','Revisar de novo',style),submit=node('button','Registrar no chat',style+';background:#4d42ac;color:#fff');
  actions.append(back,submit);footer.append(status,actions);confirm.append(body,footer);
  function busy(value){
    actions.setAttribute('aria-busy',String(value));submit.disabled=back.disabled=value;
  }
  function prepare(packet){
    preview.textContent=humanPacket(packet);raw.textContent=JSON.stringify(packet,null,2);more.open=false;
    status.replaceChildren();delete status.dataset.result;submit.textContent='Registrar no chat';
    confirm.hidden=false;body.scrollTop=footer.scrollTop=0;back.focus({preventScroll:true});
  }
  function pending(){
    busy(true);delete status.dataset.result;submit.textContent='Registrando…';
    status.replaceChildren('Aguardando confirmação do DSH…',bar);footer.scrollTop=0;
  }
  function slow(){
    status.firstChild.textContent='Ainda aguardando o DSH. Não é preciso clicar de novo.';
  }
  function received(answer){
    title.textContent='Decisões registradas no chat';intro.textContent='O registro não inicia o agente nem autoriza a execução de ações.';
    actions.remove();status.dataset.result='ok';
    status.replaceChildren('Registro confirmado',node('small',`Recibo ${answer.round} · ${answer.id}`));footer.scrollTop=0;
  }
  function failed(reason){
    status.dataset.result='error';status.replaceChildren('Registro não confirmado',node('small',reason));
    busy(false);submit.textContent='Tentar novamente';footer.scrollTop=0;
  }
  return {confirm,submit,back,prepare,pending,slow,received,failed};
}
