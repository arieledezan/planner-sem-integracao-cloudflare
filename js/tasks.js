'use strict';
/* ============ Planner 2027 — tasks (add / edit / delete / complete) ============ */
let TF='all',TQ='';
function setTF(f){TF=f;renderTasks();}
function addTask(e){e.preventDefault();
 S.tasks.unshift({id:uid(),title:$('#t-title').value.trim(),due:$('#t-due').value||todayK(),pri:$('#t-pri').value,cat:$('#t-cat').value.trim(),done:false});
 save();$('#t-title').value='';$('#t-cat').value='';renderTasks();toast('Tarefa adicionada');return false;}
function toggleTask(id){const x=S.tasks.find(t=>t.id===id);if(!x)return;x.done=!x.done;save();
 if($('#view-tasks').classList.contains('active'))renderTasks();else renderDash();}
function delTask(id){if(!confirm('Excluir esta tarefa?'))return;S.tasks=S.tasks.filter(t=>t.id!==id);save();renderTasks();toast('Tarefa excluída');}
function editTask(id){const x=S.tasks.find(t=>t.id===id);if(!x)return;
 openForm('Editar tarefa',[
  {key:'title',label:'Tarefa',value:x.title},
  {key:'due',label:'Prazo',type:'date',value:x.due},
  {key:'pri',label:'Prioridade',type:'select',value:x.pri,options:[{v:'high',l:'Alta'},{v:'med',l:'Média'},{v:'low',l:'Baixa'}]},
  {key:'cat',label:'Categoria',value:x.cat}
 ],v=>{Object.assign(x,{title:v.title.trim()||x.title,due:v.due||x.due,pri:v.pri,cat:v.cat.trim()});save();renderTasks();toast('Tarefa atualizada');});}
function renderTasks(){const t=todayK();let list=S.tasks.slice();
 if(TF==='today')list=list.filter(x=>!x.done&&x.due===t);
 else if(TF==='up')list=list.filter(x=>!x.done&&x.due>t);
 else if(TF==='over')list=list.filter(x=>!x.done&&x.due&&x.due<t);
 else if(TF==='done')list=list.filter(x=>x.done);
 if(TQ){const q=TQ.toLowerCase();list=list.filter(x=>((x.title||'')+' '+(x.cat||'')).toLowerCase().includes(q));}
 const po={high:0,med:1,low:2};
 list.sort((a,b)=>a.done!==b.done?(a.done?1:-1):((a.due||'9999').localeCompare(b.due||'9999'))||(po[a.pri]-po[b.pri]));
 const dn=S.tasks.filter(x=>x.done).length;
 $('#task-pg').style.width=(S.tasks.length?dn/S.tasks.length*100:0)+'%';
 $('#task-stats').textContent=dn+' de '+S.tasks.length+' concluídas · '+S.tasks.filter(x=>!x.done&&x.due&&x.due<t).length+' atrasadas';
 $('#task-list').innerHTML=list.length?list.map(x=>'<div class="item'+(x.done?' done':'')+'"><input type="checkbox" class="cb"'+(x.done?' checked':'')+' onchange="toggleTask(\''+x.id+'\')"><div class="grow"><div class="ttl">'+esc(x.title)+'</div><div class="mini">prazo: '+fmtD(x.due)+'</div><div class="row wrap task-details"><span class="pill '+(x.pri||'med')+'">'+({high:'Alta',med:'Média',low:'Baixa'}[x.pri]||'Média')+'</span>'+(x.cat?'<span class="tag">'+esc(x.cat)+'</span>':'')+'</div></div>'+'<button class="btn sm" onclick="editTask(\''+x.id+'\')" aria-label="Editar"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-edit"/></svg></button><button class="btn sm" onclick="delTask(\''+x.id+'\')" aria-label="Excluir"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-trash"/></svg></button></div>').join(''):'<div class="empty">Adicione sua primeira tarefa acima </div>';
 $$('#task-filters button').forEach(b=>b.classList.toggle('on',b.dataset.f===TF));}
