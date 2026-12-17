'use strict';
/* ============ Planner 2027 — goals per year, milestones, progress (full CRUD) ============ */
const G={year:String(new Date().getFullYear())};
function goalYears(){
 return [...new Set([...PLANNER_YEARS.map(String), ...S.goals.map(g=>String(g.year))])].sort();
}
function calendarDayDistance(from,to){
 const day=value=>Date.parse(value+'T00:00:00Z')/864e5;
 return day(to)-day(from);
}

function goalStart(goal){
 return goal.start || (goal.target && goal.target < goal.year+'-01-01' ? goal.target : goal.year+'-01-01');
}

function goalDeadline(goal,today=todayK()){
 if(!goal.target)return {remaining:null,percent:0};
 const start=goalStart(goal);
 const remaining=calendarDayDistance(today,goal.target);
 const duration=calendarDayDistance(start,goal.target);
 const elapsed=calendarDayDistance(start,today);
 const percent=remaining<=0?100:duration>0?Math.floor(Math.max(0,elapsed)/duration*100):0;
 return {remaining,percent};
}

function deadlineLabel(days){
 if(days===null)return 'Sem prazo definido';
 if(days===0)return 'Prazo termina hoje';
 if(days<0)return 'Prazo encerrado';
 return days===1?'Falta 1 dia':'Faltam '+days+' dias';
}

function renderGoals(){const ys=goalYears();if(!ys.includes(G.year))G.year=ys[0];
 $('#g-years').innerHTML=ys.map(y=>'<button data-y="'+y+'"'+(y===G.year?' class="on"':'')+' onclick="setGY(\''+y+'\')">'+y+'</button>').join('');
 const list=S.goals.filter(g=>g.year===G.year);
 $('#g-sum').textContent=list.length?list.length+' meta'+(list.length>1?'s':''):'nenhuma meta para '+G.year+' ainda';
 $('#g-list').innerHTML=list.length?list.map(g=>{const {remaining,percent}=goalDeadline(g);
  return '<div class="card"><div class="spread"><div class="ttl goal-title">'+esc(g.title)+'</div><div class="row"><button class="btn sm" onclick="editGoal(\''+g.id+'\')" aria-label="Editar"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-edit"/></svg></button><button class="btn sm" onclick="delGoal(\''+g.id+'\')" aria-label="Excluir"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-trash"/></svg></button></div></div>'+
  '<div class="row wrap" style="margin:6px 0 10px">'+categoryTag(g.cat)+'<span class="mini"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-goals"/></svg> '+(g.target?'Prazo: '+fmtD(g.target):'Sem prazo definido')+'</span></div>'+
  (remaining===null?'':'<div class="spread" style="margin:4px 0 8px"><span class="mini">'+deadlineLabel(remaining)+'</span><span class="pill">'+percent+'% do prazo</span></div>'+
  '<div class="pg" role="progressbar" aria-label="Tempo decorrido da meta" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+percent+'"><i style="width:'+percent+'%"></i></div>')+
  '<div class="mini" style="margin:12px 0 4px;font-weight:700">MARCOS</div>'+
  '<div class="list">'+(g.ms||[]).map(mm=>'<div class="item" style="padding:7px 10px"><input type="checkbox" class="cb"'+(mm.done?' checked':'')+' onchange="toggleMs(\''+g.id+'\',\''+mm.id+'\')"><div class="grow'+(mm.done?' done':'')+'"><div class="ttl" style="font-size:13.5px">'+esc(mm.t)+'</div></div><button class="btn sm" onclick="delMs(\''+g.id+'\',\''+mm.id+'\')" aria-label="Remover"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-close"/></svg></button></div>').join('')+'</div>'+
  '<form class="row" style="margin-top:8px" onsubmit="return addMs(event,\''+g.id+'\')"><input id="ms-'+g.id+'" placeholder="Adicionar um marco…"><button class="btn sm">Adicionar</button></form></div>';}).join(''):'<div class="card empty">Nenhuma meta para '+G.year+' ainda. Clique em “＋ Nova meta” para começar.</div>';}
function setGY(y){G.year=y;renderGoals();}
function editGoal(id,draft){const g=id?S.goals.find(x=>x.id===id):null;
 openForm(g?'Editar meta':'Nova meta para '+G.year,[
  {key:'title',label:'Meta',value:draft?.title ?? g?.title ?? '',ph:'Ex.: Guardar R$ 10 mil para emergências'},
  {key:'cat',label:'Categoria',value:draft?.cat ?? g?.cat ?? '',ph:'Finanças, saúde, carreira…'},
  {key:'year',label:'Ano',type:'select',value:draft?.year ?? g?.year ?? G.year,options:goalYears().map(y=>({v:y,l:y}))},
  {key:'start',label:'Data de início',type:'date',value:draft?.start ?? (g?goalStart(g):G.year===todayK().slice(0,4)?todayK():G.year+'-01-01')},
  {key:'target',label:'Data final',type:'date',value:draft?.target ?? (g?g.target:G.year+'-12-31')}
 ],v=>{if(!v.title.trim())return toast('Dê um título à meta');
  if(!v.start || !v.target || v.start>v.target){
   toast('Informe um período válido. A data final deve ser igual ou posterior ao início.');
   return editGoal(id,v);
  }
  if(g)Object.assign(g,{title:v.title.trim(),cat:v.cat.trim(),year:v.year,start:v.start,target:v.target});
  else S.goals.push({id:uid(),year:v.year,title:v.title.trim(),cat:v.cat.trim(),target:v.target,ms:[]});
  G.year=v.year;save();renderGoals();toast(g?'Meta atualizada':'Meta adicionada');});
 if(!g){
  const year=$('#mf-year');
  year.addEventListener('change',()=>{
   $('#mf-start').value=year.value===todayK().slice(0,4)?todayK():year.value+'-01-01';
   $('#mf-target').value=year.value+'-12-31';
  });
 }
}
function delGoal(id){if(!confirm('Excluir esta meta e seus marcos?'))return;S.goals=S.goals.filter(g=>g.id!==id);save();renderGoals();toast('Meta excluída');}
function addMs(e,gid){e.preventDefault();const inp=document.getElementById('ms-'+gid);const t=inp.value.trim();if(!t)return false;
 const g=S.goals.find(x=>x.id===gid);g.ms=g.ms||[];g.ms.push({id:uid(),t:t,done:false});save();renderGoals();return false;}
function toggleMs(gid,mid){const g=S.goals.find(x=>x.id===gid);const m=g.ms.find(x=>x.id===mid);m.done=!m.done;save();renderGoals();}
function delMs(gid,mid){const g=S.goals.find(x=>x.id===gid);g.ms=g.ms.filter(x=>x.id!==mid);save();renderGoals();}
