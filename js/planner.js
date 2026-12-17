'use strict';
/* ============ Planner 2027 — hour-by-hour day planner (edit per hour, copy, clear day) ============ */
const P={date:todayK()};
function renderPlanner(){if(!$('#p-date').value)$('#p-date').value=P.date;P.date=$('#p-date').value||todayK();
 $('#p-label').textContent=fmtD(P.date);$('#p-dow').textContent=DOW[pD(P.date).getDay()];
 const day=S.planner[P.date]||{};let s='';
 for(let h=5;h<=23;h++){const v=day[h]||'';
  s+='<div class="prow"><span class="ht">'+pad(h)+':00</span><input value="'+esc(v)+'" placeholder="…" oninput="setPlan('+h+',this.value)"></div>';}
 $('#p-rows').innerHTML=s;}
function setPlan(h,v){const day=S.planner[P.date]=S.planner[P.date]||{};if(v.trim())day[h]=v;else delete day[h];save();}
function planShift(n){P.date=dkey(addDays(pD(P.date),n));$('#p-date').value=P.date;renderPlanner();}
function planToday(){P.date=todayK();$('#p-date').value=P.date;renderPlanner();}
function copyYesterday(){const prev=dkey(addDays(pD(P.date),-1));const src=S.planner[prev];
 if(!src||!Object.keys(src).length)return toast('O dia anterior está vazio');
 S.planner[P.date]=Object.assign({},src);save();renderPlanner();toast('Copiado de'+fmtD(prev)+' ⧉');}
function clearDay(){if(!confirm('Limpar tudo que foi planejado para '+fmtD(P.date)+'?'))return;
 delete S.planner[P.date];save();renderPlanner();toast('Planejamento do dia limpo');}
