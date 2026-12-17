'use strict';
/* ============ Planner 2027 — budget (add / edit / delete entries, month nav, charts) ============ */
const BM={month:null};
function renderBudget(){const sel=$('#b-month');
 if(!BM.month)BM.month=todayK().slice(0,7);
 const months=[...new Set([
  ...PLANNER_YEARS.flatMap(year=>MONTHS.map((_,month)=>year+'-'+pad(month+1))),
  ...S.budget.map(entry=>entry.date.slice(0,7)),BM.month
 ])].sort();
 sel.innerHTML=months.map(month=>'<option value="'+month+'">'+MONTHS[+month.slice(5)-1]+' '+month.slice(0,4)+'</option>').join('');
 sel.value=BM.month;
 const mk=BM.month;
 const incs=S.budget.filter(e=>e.type==='income'&&e.date.startsWith(mk));
 const exps=S.budget.filter(e=>e.type==='expense'&&e.date.startsWith(mk));
 const inc=sum(incs.map(e=>e.amt)),exp=sum(exps.map(e=>e.amt));
 const balAll=sum(S.budget.filter(e=>e.type==='income').map(e=>e.amt))-sum(S.budget.filter(e=>e.type==='expense').map(e=>e.amt));
 $('#b-alltime').textContent='Saldo acumulado: '+fmtMoney(balAll);
 $('#b-cards').innerHTML=[
  {l:'Receitas',v:fmtMoney(inc),h:incs.length+' lançamentos'},
  {l:'Despesas',v:fmtMoney(exp),h:exps.length+' lançamentos'},
  {l:'Saldo',v:fmtMoney(inc-exp),h:inc-exp>=0?'saldo positivo no mês ':'saldo negativo no mês '},
  {l:'Total de lançamentos',v:S.budget.length,h:'em todos os meses'}
 ].map(c=>'<div class="stat"><div class="lab">'+c.l+'</div><div class="val">'+c.v+'</div><div class="hint">'+c.h+'</div></div>').join('');
 const byCat={};exps.forEach(e=>byCat[e.cat]=(byCat[e.cat]||0)+e.amt);
 const cats=Object.entries(byCat).sort((a,b)=>b[1]-a[1]);
 $('#b-catmonth').textContent=MONTHS[+mk.slice(5)-1]+' '+mk.slice(0,4);
 $('#b-cats').innerHTML=cats.length?'<ul class="budget-bars">'+cats.slice(0,8).map(([category,value])=>
  '<li><div class="budget-bar-label"><span>'+esc(category)+'</span><strong>'+fmtMoney(value)+'</strong></div>'+
  '<div class="pg" aria-hidden="true"><i style="width:'+pctBar(value,cats[0][1])+'%"></i></div></li>'
 ).join('')+'</ul>':'<div class="empty">Nenhuma despesa neste mês.</div>';
 $('#b-top').innerHTML=cats.length?cats.slice(0,5).map(c=>'<div class="statline"><span class="mini" style="width:96px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(c[0])+'</span><div class="pg"><i style="width:'+pctBar(c[1],cats[0][1])+'%"></i></div><b class="mini">'+fmtMoney(c[1])+'</b></div>').join(''):'<div class="mini">Registre despesas para ver as principais categorias.</div>';
 $('#b-listmonth').textContent=MONTHS[+mk.slice(5)-1]+' '+mk.slice(0,4);
 const list=S.budget.filter(e=>e.date.startsWith(mk)).sort((a,b)=>b.date.localeCompare(a.date));
 $('#b-list').innerHTML=list.length?list.map(e=>'<div class="item"><span style="font-size:17px">'+(e.type==='income'?'<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-plus"/></svg>':'<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-minus"/></svg>')+'</span><div class="grow"><div class="ttl">'+esc(e.cat)+(e.note?' <span class="mini">— '+esc(e.note)+'</span>':'')+'</div><div class="mini">'+fmtD(e.date)+'</div></div><b style="color:'+(e.type==='income'?'#10b981':'#ef4444')+'">'+(e.type==='income'?'+':'−')+fmtMoney(e.amt)+'</b><button class="btn sm" onclick="editEntry(\''+e.id+'\')" aria-label="Editar"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-edit"/></svg></button><button class="btn sm" onclick="delEntry(\''+e.id+'\')" aria-label="Excluir"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-trash"/></svg></button></div>').join(''):'<div class="empty">Nenhum lançamento neste mês.</div>';
 const date=$('#e-date');
 if(!date.value || date.value.slice(0,7)!==BM.month)date.value=BM.month===todayK().slice(0,7)?todayK():BM.month+'-01';}
function addEntry(e){e.preventDefault();
 const amt=+$('#e-amount').value;if(!(amt>0))return false;
 S.budget.unshift({id:uid(),type:$('#e-type').value,cat:$('#e-cat').value.trim()||'Outros',amt:amt,date:$('#e-date').value||todayK(),note:$('#e-note').value.trim()});
 BM.month=S.budget[0].date.slice(0,7);save();$('#e-amount').value='';$('#e-note').value='';renderBudget();toast('Lançamento adicionado');return false;}
function editEntry(id){const en=S.budget.find(x=>x.id===id);if(!en)return;
 openForm('Editar lançamento',[
  {key:'type',label:'Tipo',type:'select',value:en.type,options:[{v:'expense',l:'Despesa'},{v:'income',l:'Receita'}]},
  {key:'cat',label:'Categoria',value:en.cat},
  {key:'amount',label:'Valor',type:'number',value:en.amt},
  {key:'date',label:'Data',type:'date',value:en.date},
  {key:'note',label:'Observação',value:en.note}
 ],v=>{const amt=+v.amount;if(!(amt>0))return toast('Informe um valor válido');
  Object.assign(en,{type:v.type,cat:v.cat.trim()||'Outros',amt:amt,date:v.date||en.date,note:v.note.trim()});
  save();renderBudget();toast('Lançamento atualizado');});}
function delEntry(id){if(!confirm('Excluir este lançamento?'))return;S.budget=S.budget.filter(e=>e.id!==id);save();renderBudget();toast('Registro excluído');}
function budgetMonthShift(n){const y=+BM.month.slice(0,4),m=+BM.month.slice(5)-1+n;
 const d=new Date(y,m,1);BM.month=dkey(d).slice(0,7);renderBudget();}
