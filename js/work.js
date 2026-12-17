'use strict';

const WORK_STATUSES={pending:'A fazer',progress:'Em andamento',done:'Entregue'};

function workClientName(id){
 return S.work.clients.find(client=>client.id===id)?.name || '';
}

function workDeliveries(){
 return S.work.deliveries.slice().sort((a,b)=>a.due.localeCompare(b.due));
}

function workAction(action,id,label,icon){
 return '<button class="btn sm" data-work-action="'+action+'" data-id="'+esc(id)+'" aria-label="'+esc(label)+'">'+workoutIcon(icon)+'</button>';
}

function workDeliveryCard(delivery,actions){
 const client=workClientName(delivery.clientId);
 const overdue=delivery.status!=='done' && delivery.due<todayK();
 const badge=overdue?'bad':delivery.status==='done'?'ok':delivery.status==='progress'?'warn':'';
 const tone=overdue?'pink':delivery.status==='progress'?'lavender':delivery.status==='done'?'lime':'peach';
 return '<div class="item" data-delivery-tone="'+tone+'"><div class="grow"><div class="ttl">'+esc(delivery.title)+'</div>'+
  '<div class="mini">'+(client?esc(client)+' · ':'')+'Prazo: '+fmtD(delivery.due)+'</div>'+
  '<div class="row wrap work-details"><span class="pill '+badge+'">'+(overdue?'Atrasada':WORK_STATUSES[delivery.status])+'</span></div>'+
  (actions && delivery.note?'<div class="mini">'+esc(delivery.note)+'</div>':'')+'</div>'+
  (actions?'<div class="row work-actions">'+
   (delivery.status!=='done'?workAction('complete',delivery.id,'Marcar como entregue','check'):'')+
   workAction('edit-delivery',delivery.id,'Editar entrega','edit')+
   workAction('delete-delivery',delivery.id,'Excluir entrega','trash')+'</div>':'')+'</div>';
}

function renderDashboardWork(){
 const pending=workDeliveries().filter(delivery=>delivery.status!=='done').slice(0,3);
 $('#dash-work').innerHTML=pending.map(delivery=>workDeliveryCard(delivery,false)).join('') ||
  '<div class="empty">As próximas entregas aparecem aqui quando você cadastrá-las.</div>';
}

function renderWork(){
 const filter=$('#work-filter').value;
 const deliveries=workDeliveries().filter(item=>filter==='all' || (filter==='done' ? item.status==='done' : item.status!=='done'));
 $('#work-deliveries').innerHTML=deliveries.map(delivery=>workDeliveryCard(delivery,true)).join('') ||
  '<div class="empty">Nenhuma entrega nesta lista.</div>';
 const clients=S.work.clients.slice().sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));
 $('#work-clients').innerHTML=clients.map(client=>'<div class="item"><div class="grow"><div class="ttl">'+esc(client.name)+'</div>'+
  (client.contact?'<div class="mini">'+esc(client.contact)+'</div>':'')+
  (client.note?'<div class="mini">'+esc(client.note)+'</div>':'')+'</div>'+
  '<div class="row work-actions">'+workAction('edit-client',client.id,'Editar cliente','edit')+
  workAction('delete-client',client.id,'Excluir cliente','trash')+'</div></div>').join('') ||
  '<div class="empty">Nenhum cliente cadastrado.</div>';
}

function editWorkClient(id,draft){
 const client=S.work.clients.find(item=>item.id===id);
 const values=draft || client || {};
 openForm(client?'Editar cliente':'Novo cliente',[
  {key:'name',label:'Nome',value:values.name},
  {key:'contact',label:'Contato (opcional)',value:values.contact},
  {key:'note',label:'Anotações (opcional)',type:'textarea',value:values.note}
 ],fields=>{
  if(!fields.name.trim()){toast('Informe o nome do cliente.');return editWorkClient(id,fields);}
  const changes={name:fields.name.trim(),contact:fields.contact.trim(),note:fields.note.trim()};
  if(client)Object.assign(client,changes);
  else S.work.clients.push({id:uid(),...changes});
  save();renderWork();
 });
}

function editWorkDelivery(id,draft){
 const delivery=S.work.deliveries.find(item=>item.id===id);
 const values=draft || delivery || {};
 openForm(delivery?'Editar entrega':'Nova entrega',[
  {key:'title',label:'Entrega',value:values.title},
  {key:'clientId',label:'Cliente',type:'select',value:values.clientId,
   options:[{v:'',l:'Sem cliente'},...S.work.clients.map(client=>({v:client.id,l:client.name}))]},
  {key:'due',label:'Prazo',type:'date',value:values.due ?? todayK()},
  {key:'status',label:'Status',type:'select',value:values.status ?? 'pending',
   options:Object.entries(WORK_STATUSES).map(([v,l])=>({v,l}))},
  {key:'note',label:'Detalhes (opcional)',type:'textarea',value:values.note}
 ],fields=>{
  if(!fields.title.trim() || !fields.due){toast('Informe o nome e o prazo da entrega.');return editWorkDelivery(id,fields);}
  const changes={...fields,title:fields.title.trim(),note:fields.note.trim()};
  if(delivery)Object.assign(delivery,changes);
  else S.work.deliveries.push({id:uid(),...changes});
  $('#work-filter').value=changes.status==='done'?'done':'pending';
  save();renderWork();
 });
}

$('#view-work').addEventListener('click',event=>{
 const button=event.target.closest('[data-work-action]');
 if(!button)return;
 const {workAction:action,id}=button.dataset;
 if(action==='edit-client')return editWorkClient(id);
 if(action==='edit-delivery')return editWorkDelivery(id);
 if(action==='delete-client'){
  if(!confirm('Excluir este cliente? As entregas serão mantidas sem vínculo.'))return;
  S.work.clients=S.work.clients.filter(client=>client.id!==id);
  S.work.deliveries.filter(delivery=>delivery.clientId===id).forEach(delivery=>{delivery.clientId='';});
 }else if(action==='delete-delivery'){
  if(!confirm('Excluir esta entrega?'))return;
  S.work.deliveries=S.work.deliveries.filter(delivery=>delivery.id!==id);
 }else if(action==='complete'){
  const delivery=S.work.deliveries.find(item=>item.id===id);
  if(!delivery)return;
  delivery.status='done';
  toast('Entrega concluída.');
 }else return;
 save();renderWork();
});
