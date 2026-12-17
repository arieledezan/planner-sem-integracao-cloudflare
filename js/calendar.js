'use strict';
/* ============ Planner 2027 — month calendar & events (add / edit / delete, yearly repeat) ============ */
const C={y:new Date().getFullYear(),m:new Date().getMonth(),sel:todayK()};
function calMove(d){C.m+=d;if(C.m<0){C.m=11;C.y--;}if(C.m>11){C.m=0;C.y++;}C.sel=dkey(new Date(C.y,C.m,1));renderCal();}
function calToday(){const n=new Date();C.y=n.getFullYear();C.m=n.getMonth();C.sel=todayK();renderCal();}
function calJumpYear(v){C.y=+v;C.sel=dkey(new Date(C.y,C.m,1));renderCal();}
function renderCal(){
 $('#cal-label').textContent=MONTHS[C.m]+' '+C.y;
 const sel=$('#cal-year');
 const years=[...new Set([...PLANNER_YEARS,C.y,...S.events.map(event=>Number(event.date.slice(0,4)))])].sort((a,b)=>a-b);
 sel.innerHTML=years.map(year=>'<option value="'+year+'">'+year+'</option>').join('');
 sel.value=String(C.y);
 $('#cal-head').innerHTML=DOW.map(d=>'<div class="dow">'+d+'</div>').join('');
 const first=new Date(C.y,C.m,1),start=addDays(first,-first.getDay());const t=todayK();
 let s='';for(let i=0;i<42;i++){const d=addDays(start,i);const k=dkey(d);
  const evs=eventsOn(k),tks=tasksDueOn(k);
  const chips=evs.slice(0,2).map(e=>'<span class="chip'+(e.yearly?' yr':'')+'">'+esc(e.title)+'</span>').join('');
  const tchip=tks.length?'<span class="chip task">'+esc(tks[0].title)+'</span>':'';
  const more=Math.max(0,evs.length-2)+(tks.length?1:0);
  s+='<div class="cell'+(d.getMonth()!==C.m?' other':'')+(k===t?' today':'')+(k===C.sel?' sel':'')+'" onclick="calPick(\''+k+'\')"><span class="dnum">'+d.getDate()+'</span>'+chips+tchip+(more>0?'<span class="mini">+'+more+' a mais</span>':'')+'</div>';}
 $('#cal-grid').innerHTML=s;renderCalDay();renderCalWeek();}
function calPick(k){C.sel=k;renderCal();}
function renderCalDay(){const k=C.sel||todayK();
 const evs=eventsOn(k).sort((a,b)=>(a.time||'').localeCompare(b.time||''));
 const tks=tasksDueOn(k);
 $('#cal-day-card').innerHTML='<div class="spread wrap"><h3 style="margin:0">'+fmtD(k)+'</h3><span class="mini">'+DOW[pD(k).getDay()]+'</span></div>'+
  '<form class="row wrap" style="margin:12px 0" onsubmit="return addEvent(event)"><input id="ev-title" placeholder="Novo evento…" required><input id="ev-time" type="time" style="max-width:118px"><button class="btn pri sm">Adicionar</button><label class="mini" style="display:flex;align-items:center;gap:6px;margin-top:6px"><input type="checkbox" id="ev-yearly" class="cb"> repete todo ano</label></form>'+
  '<div class="mini" style="font-weight:700;margin-bottom:6px">EVENTOS</div>'+
  (evs.length?evs.map(e=>'<div class="item calendar-event"><div class="grow"><div class="ttl">'+esc(e.title)+(e.yearly?' <span class="pill">anual</span>':'')+'</div><div class="mini">'+(e.time?'<span>'+esc(e.time)+'</span>':'')+categoryTag(e.cat)+'</div></div><button class="btn sm" onclick="editEvent(\''+e.id+'\')" aria-label="Editar"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-edit"/></svg></button><button class="btn sm" onclick="delEvent(\''+e.id+'\')" aria-label="Excluir"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-trash"/></svg></button></div>').join(''):'<div class="mini" style="padding:6px 2px">Nenhum evento.</div>')+
  '<div class="mini" style="font-weight:700;margin:12px 0 6px">TAREFAS COM PRAZO</div>'+
  (tks.length?tks.map(x=>'<div class="item calendar-task"><input type="checkbox" class="cb" onchange="toggleTask(\''+x.id+'\')"><div class="grow"><div class="ttl">'+esc(x.title)+'</div></div><span class="pill '+(x.pri||'med')+'">'+({high:'Alta',med:'Média',low:'Baixa'}[x.pri]||'Média')+'</span></div>').join(''):'<div class="mini" style="padding:6px 2px">Nenhuma tarefa com prazo para este dia.</div>');}
function addEvent(e){e.preventDefault();const title=$('#ev-title').value.trim();if(!title)return false;
 S.events.push({id:uid(),title:title,date:C.sel||todayK(),time:$('#ev-time').value,cat:'',yearly:$('#ev-yearly').checked,note:''});
 save();$('#ev-title').value='';$('#ev-time').value='';$('#ev-yearly').checked=false;renderCal();toast('Evento adicionado');return false;}
function editEvent(id){const e=S.events.find(x=>x.id===id);if(!e)return;
 openForm('Editar evento',[
  {key:'title',label:'Evento',value:e.title},
  {key:'date',label:'Data',type:'date',value:e.date},
  {key:'time',label:'Horário',type:'time',value:e.time},
  {key:'cat',label:'Categoria',value:e.cat,ph:'Trabalho, família, lazer…'},
  {key:'anual',label:'Repete todo ano (aniversários e datas comemorativas)',type:'check',value:e.yearly},
  {key:'note',label:'Anotações',type:'textarea',value:e.note}
 ],v=>{Object.assign(e,{title:v.title.trim()||e.title,date:v.date||e.date,time:v.time,cat:v.cat.trim(),yearly:v.yearly,note:v.note});save();renderCal();toast('Evento atualizado');});}
function delEvent(id){if(!confirm('Excluir este evento?'))return;S.events=S.events.filter(e=>e.id!==id);save();renderCal();toast('Evento excluído');}

function calWeek(offset){
 const selected=addDays(pD(C.sel||todayK()),offset*7);
 calGoto(selected.getFullYear(),selected.getMonth(),dkey(selected));
}

function renderCalWeek(){
 const selected=pD(C.sel||todayK());
 const monday=addDays(selected,-((selected.getDay()+6)%7));
 $('#week-range').textContent=fmtD(dkey(monday))+' a '+fmtD(dkey(addDays(monday,6)));
 $('#cal-week').innerHTML=Array.from({length:7},(_,index)=>{
  const day=addDays(monday,index), date=dkey(day);
  const items=[
   ...eventsOn(date).map(item=>({type:'calendar',name:item.title,detail:item.time,category:item.cat})),
   ...tasksDueOn(date).map(item=>({type:'tasks',name:item.title,detail:'Prazo'})),
   ...workoutsOn(date).map(item=>({type:'workouts',name:item.name,detail:item.status,category:"Saúde"}))
  ];
  return `<div class="week-day${date===todayK()?' week-today':''}">
   <button class="btn sm week-date" onclick="calGoto(${day.getFullYear()},${day.getMonth()},'${date}')"
    ${date===todayK()?'aria-current="date"':''}>${DOW[day.getDay()]} · ${day.getDate()}</button>
   ${items.map(item=>`<div class="week-item week-item--${item.type}">${workoutIcon(item.type)} <span>${esc(item.name)}</span>
    ${item.detail?`<span class="mini">${esc(item.detail)}</span>`:''}${categoryTag(item.category)}</div>`).join('') || '<div class="mini">Sem registros</div>'}
  </div>`;
 }).join('');
}
