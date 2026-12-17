'use strict';
/* ============ Planner 2027 — painel, minicalendário e progresso anual ============ */
function monthKeyOf(k){return k.slice(0,7);}
function sum(arr){return arr.reduce((a,b)=>a+b,0);}
function nextOccurrences(n){const out=[];const t=todayK();const y=new Date().getFullYear();
 for(const e of S.events){
  if(e.yearly){for(const yy of[y,y+1]){const k=yy+e.date.slice(4);if(k>=t)out.push(Object.assign({},e,{date:k}));}}
  else if(e.date>=t)out.push(Object.assign({},e));}
 return out.sort((a,b)=>(a.date+(a.time||'')).localeCompare(b.date+(b.time||''))).slice(0,n);}
function eventsOn(key){const md=key.slice(5);return S.events.filter(e=>e.date===key||(e.yearly&&e.date.slice(5)===md));}
function tasksDueOn(key){return S.tasks.filter(x=>x.due===key&&!x.done);}
function renderDash(){const n=new Date();const h=n.getHours();
 const nm=S.name?', '+S.name:'';
 $('#greet').textContent=(h<5?'Boa madrugada':h<12?'Bom dia':h<18?'Boa tarde':'Boa noite')+nm+'!';
 const t=todayK(),mk=monthKeyOf(t);
 const open=S.tasks.filter(x=>!x.done);
 const due=open.filter(x=>x.due&&x.due<=t).length;
 const todayCount=open.filter(task=>task.due===t).length;
 const overdue=due-todayCount;
 const eventCount=eventsOn(t).length;
 const parts=[
  todayCount?todayCount+(todayCount===1?' tarefa para hoje':' tarefas para hoje'):'',
  overdue?overdue+(overdue===1?' atrasada':' atrasadas'):'',
  eventCount?eventCount+(eventCount===1?' compromisso hoje':' compromissos hoje'):''
 ].filter(Boolean);
 $('#today-summary').textContent=parts.length?parts.join(' · '):'Nenhuma tarefa com prazo ou compromisso para hoje.';
 const priority={high:0,med:1,low:2};
 const focus=open.filter(task=>task.due && task.due<=t).sort((a,b)=>
  (priority[a.pri]??1)-(priority[b.pri]??1) || a.due.localeCompare(b.due)).slice(0,3);
 $('#day-focus-list').innerHTML=focus.length?focus.map(task=>{
  const late=task.due<t;
  return '<div class="focus-entry"><span>'+esc(task.title)+'</span><span class="focus-date" data-focus-state="'+
   (late?'late':'today')+'">'+(late?'Atrasada':'Hoje')+'</span></div>';
 }).join(''):'<p class="focus-empty">Quando houver tarefas com prazo para hoje ou atrasadas, até três prioridades aparecem aqui.</p>';
 const hbDone=S.habits.filter(x=>(S.hlog[t]||{})[x.id]).length;
 const water=S.water[t]||0;
 const inc=sum(S.budget.filter(e=>e.type==='income'&&e.date.startsWith(mk)).map(e=>e.amt));
 const exp=sum(S.budget.filter(e=>e.type==='expense'&&e.date.startsWith(mk)).map(e=>e.amt));
 $('#statcards').innerHTML=[
  {l:'Tarefas para hoje e atrasadas',v:due,h:open.length+' pendentes no total'},
  {l:'Hábitos de hoje',v:S.habits.length?hbDone+' / '+S.habits.length:'—',h:hbDone===S.habits.length&&S.habits.length?'todos concluídos ':'mantenha a frequência'},
  {l:'Água hoje',v:water+' / '+S.waterGoal,h:water>=S.waterGoal?'meta atingida':'copos de 250 ml'},
  {l:MONTHS[n.getMonth()]+' · saldo',v:fmtMoney(inc-exp),h:'receitas '+fmtMoney(inc)+' · despesas '+fmtMoney(exp)}
 ].map((c,index)=>'<div class="stat"><span class="stat-symbol">'+workoutIcon(['tasks','habits','water','budget'][index])+'</span><div class="lab">'+c.l+'</div><div class="val">'+c.v+'</div><div class="hint">'+c.h+'</div></div>').join('');
 const dueList=open.filter(x=>x.due&&x.due<=t).sort((a,b)=>a.due.localeCompare(b.due)).slice(0,6);
 $('#dash-tasks').innerHTML=dueList.length?dueList.map(x=>'<div class="item" data-urgency="'+(x.due<t?'late':x.pri==='high'?'high':'normal')+'"><input type="checkbox" class="cb" onchange="toggleTask(\''+x.id+'\')"><div class="grow"><div class="ttl">'+esc(x.title)+'</div><div class="mini">prazo: '+fmtD(x.due)+'</div></div><span class="pill '+(x.pri||'med')+'">'+({high:'Alta',med:'Média',low:'Baixa'}[x.pri]||'Média')+'</span></div>').join(''):'<div class="empty">Tudo em dia </div>';
 const occ=nextOccurrences(5);
 $('#dash-events').innerHTML=occ.length?occ.map(e=>'<div class="item" data-event-tone="'+dashboardEventTone(e.cat)+'"><div class="grow"><div class="ttl">'+esc(e.title)+(e.yearly?' <span class="pill">anual</span>':'')+'</div><div class="mini">'+fmtD(e.date)+(e.time?' · '+esc(e.time):'')+(e.cat?' · '+esc(e.cat):'')+'</div></div><span class="mini">em '+daysUntil(e.date)+'d</span></div>').join(''):'<div class="empty">Nenhum evento próximo. Adicione um no Calendário.</div>';
 $('#dash-habits').innerHTML=S.habits.length?S.habits.map(x=>{const on=!!(S.hlog[t]||{})[x.id];return '<button class="btn sm" style="'+(on?'background:var(--acc);color:#fff;border:none':'')+'" onclick="togHabit(\''+x.id+'\',\''+t+'\')">'+(x.emoji||'•')+' '+esc(x.name)+(on?' ✓':'')+'</button>';}).join(''):'<span class="muted">Adicione seus primeiros hábitos na aba Hábitos.</span>';
 const doy=Math.floor((n-new Date(n.getFullYear(),0,0))/864e5);
 $('#quote').textContent='“'+QUOTES[doy%QUOTES.length]+'”';
 renderDashboardWork();
 renderMiniCal();
 renderDashBudget(mk,inc,exp);}
function daysUntil(key){return Math.max(0,Math.round((pD(key)-pD(todayK()))/864e5));}
function dashboardEventTone(category){
 return ({Trabalho:'lavender',Saúde:'lime',Pessoal:'pink',Estudos:'blue'})[category] || 'blue';
}
function renderMiniCal(){const n=new Date();const y=n.getFullYear(),m=n.getMonth();
 const first=new Date(y,m,1),start=addDays(first,-first.getDay());
 let s=DOW.map(d=>'<div class="dow">'+d.slice(0,2)+'</div>').join('');
 for(let i=0;i<42;i++){const d=addDays(start,i);const k=dkey(d);
  const event=eventsOn(k)[0];
  const tone=event?dashboardEventTone(event.cat):tasksDueOn(k).length?'peach':'';
  s+='<div class="cell'+(d.getMonth()!==m?' other':'')+(k===todayK()?' today':'')+'"'+(tone?' data-event-tone="'+tone+'"':'')+' onclick="calGoto('+d.getFullYear()+','+d.getMonth()+',\''+k+'\')"><span class="dnum">'+d.getDate()+'</span>'+ (tone?'<div class="dots"><span class="dot"></span></div>':'')+'</div>';}
 $('#mini-cal').innerHTML=s;}
function calGoto(y,m,k){C.y=y;C.m=m;C.sel=k;go('calendar');}
function renderDashBudget(mk,inc,exp){
 const byCat={};S.budget.filter(e=>e.type==='expense'&&e.date.startsWith(mk)).forEach(e=>byCat[e.cat]=(byCat[e.cat]||0)+e.amt);
 const top=Object.entries(byCat).sort((a,b)=>b[1]-a[1]).slice(0,4);
 const mx=top.length?top[0][1]:1;
 $('#dash-budget').innerHTML=
  '<div class="statline finance-income"><span class="mini" style="width:92px">Receitas</span><div class="pg"><i style="width:'+pctBar(inc,Math.max(inc,exp))+'%"></i></div><b class="mini">'+fmtMoney(inc)+'</b></div>'+
  '<div class="statline finance-expenses"><span class="mini" style="width:92px">Despesas</span><div class="pg"><i style="width:'+pctBar(exp,Math.max(inc,exp))+'%"></i></div><b class="mini">'+fmtMoney(exp)+'</b></div>'+
  '<div class="statline finance-balance '+(inc>=exp?'positive':'negative')+'"><span class="mini" style="width:92px">Saldo</span><div class="pg"><i style="width:'+(inc>=exp?100:12)+'%"></i></div><b class="mini">'+fmtMoney(inc-exp)+'</b></div>'+
  (top.length?'<div class="mini" style="margin-top:10px">Principais categorias: '+top.map(x=>esc(x[0])+' '+fmtMoney(x[1])).join(' · ')+'</div>':'<div class="mini" style="margin-top:10px">Nenhuma despesa registrada neste mês.</div>');}
function pctBar(v,mx){return mx>0?Math.max(v>0?6:0,Math.round(v/mx*100)):0;}
function tickYear(){
 const now = new Date();
 const year = Math.max(PLANNER_YEAR, Math.min(PLANNER_YEARS.at(-1), now.getFullYear()));
 const start = new Date(year, 0, 1);
 const end = new Date(year + 1, 0, 1);
 const before = now < start;
 const target = before ? start : end;
 const ms = Math.max(0, target - now);
 const remaining = [['dias', Math.floor(ms / 864e5)], ['horas', Math.floor(ms / 36e5) % 24],
  ['minutos', Math.floor(ms / 6e4) % 60], ['segundos', Math.floor(ms / 1e3) % 60]];
 $('#year-countdown').innerHTML = remaining.map(([label, value]) =>
  '<div class="cdb"><b>'+value+'</b><span>'+label+'</span></div>').join('');
 const progress = Math.max(0, Math.min(100, (now - start) / (end - start) * 100));
 $('#year-progress').style.width = progress + '%';
 $('#cd-flag').textContent = year;
 $('#year-progress-label').textContent = before ? 'Tempo até o início de '+year :
  now >= end ? year+' concluído' : 'Progresso de '+year+': ' + progress.toLocaleString('pt-BR', {maximumFractionDigits:1}) + '%';
}
