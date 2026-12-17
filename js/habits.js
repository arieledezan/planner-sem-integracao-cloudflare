'use strict';
/* ============ Planner 2027 — habits (add / edit / delete / daily check) ============ */
function addHabit(e){e.preventDefault();const name=$('#h-name').value.trim();if(!name)return false;
 S.habits.push({id:uid(),name:name,emoji:$('#h-emoji').value.trim()||'•'});save();
 $('#h-name').value='';$('#h-emoji').value='';renderHabits();toast('Hábito adicionado');return false;}
function togHabit(id,k){const day=S.hlog[k]=S.hlog[k]||{};day[id]=!day[id];if(!day[id])delete day[id];save();
 if($('#view-habits').classList.contains('active'))renderHabits();else renderDash();}
function delHabit(id){if(!confirm('Excluir este hábito e seu histórico?'))return;S.habits=S.habits.filter(h=>h.id!==id);save();renderHabits();toast('Hábito excluído');}
function editHabit(id){const h=S.habits.find(x=>x.id===id);if(!h)return;
 openForm('Editar hábito',[
  {key:'emoji',label:'Emoji',value:h.emoji||'',ph:'📖'},
  {key:'name',label:'Nome do hábito',value:h.name,ph:'Ex.: Ler por 20 minutos'}
 ],v=>{if(!v.name.trim())return toast('Dê um nome ao hábito');
  h.name=v.name.trim();h.emoji=v.emoji.trim()||'•';save();renderHabits();toast('Hábito atualizado');});}
function streak(id){let s=0;const d=new Date();if(!((S.hlog[dkey(d)]||{})[id]))d.setDate(d.getDate()-1);
 while(((S.hlog[dkey(d)]||{})[id])){s++;d.setDate(d.getDate()-1);}return s;}
function renderHabits(){const days=[];for(let i=13;i>=0;i--)days.push(dkey(addDays(new Date(),-i)));
 let rows='';S.habits.forEach(hb=>{const st=streak(hb.id);
  const cells=days.map(k=>{const on=!!(S.hlog[k]||{})[hb.id];
   return '<td><button class="hcell'+(on?' on':'')+'" onclick="togHabit(\''+hb.id+'\',\''+k+'\')">'+(on?'✓':'')+'</button></td>';}).join('');
  rows+='<tr><td class="hname">'+(hb.emoji||'•')+' '+esc(hb.name)+'</td>'+cells+'<td class="mini"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-streak"/></svg> '+st+'</td><td><button class="btn sm" onclick="editHabit(\''+hb.id+'\')" aria-label="Editar"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-edit"/></svg></button></td><td><button class="btn sm" onclick="delHabit(\''+hb.id+'\')" aria-label="Excluir"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-trash"/></svg></button></td></tr>';});
 $('#h-grid').innerHTML=rows?'<div class="hg"><table><tr><th></th>'+days.map(k=>'<th>'+k.slice(8)+'</th>').join('')+'<th><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-streak"/></svg></th><th></th><th></th></tr>'+rows+'</table></div>':'<div class="empty">Adicione seu primeiro hábito acima </div>';
 const t=todayK();let done=0,tot=0;
 days.slice(-7).forEach(k=>S.habits.forEach(hb=>{tot++;if((S.hlog[k]||{})[hb.id])done++;}));
 const rate=tot?Math.round(done/tot*100):0;
 $('#h-overall').textContent='últimos 7 dias: '+rate+'% concluídos';
 const best=S.habits.length?Math.max(...S.habits.map(h=>streak(h.id))):0;
 const todayDone=S.habits.filter(h=>(S.hlog[t]||{})[h.id]).length;
 $('#h-stats').innerHTML=[
  {l:'Hábitos acompanhados',v:S.habits.length,h:'acompanhe de 3 a 8 para manter o foco'},
  {l:'Concluídos hoje',v:todayDone+' / '+S.habits.length,h:todayDone===S.habits.length&&S.habits.length?'todos feitos ':'cada ✓ conta'},
  {l:'Maior sequência atual',v:best+' dias',h:best>=7?'em ritmo forte':'constância vale mais que intensidade'}
 ].map(c=>'<div class="stat"><div class="lab">'+c.l+'</div><div class="val">'+c.v+'</div><div class="hint">'+c.h+'</div></div>').join('');}
