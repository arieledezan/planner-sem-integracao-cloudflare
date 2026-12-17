'use strict';
/* ============ Planner 2027 — health: water, sleep, weight, BMI (edit & delete any log) ============ */
function renderHealth(){$('#w-goal').textContent=S.waterGoal;
 const t=todayK();const w=S.water[t]||0;
 $('#w-count').textContent=w;
 $('#w-pg').style.width=Math.min(100,w/(S.waterGoal||8)*100)+'%';
 const days=[];for(let i=6;i>=0;i--)days.push(dkey(addDays(new Date(),-i)));
 const lab=k=>DOW[pD(k).getDay()][0]+' '+k.slice(8);
 $('#w-chart').innerHTML=chartBars(days.map(k=>({l:lab(k),v:S.water[k]||0})),{h:145});
 if(!$('#w-date').value)$('#w-date').value=t;
 const wdays=Object.keys(S.water).sort().reverse().slice(0,8);
 $('#w-list').innerHTML=wdays.length?wdays.map(k=>'<div class="item"><div class="grow"><div class="ttl">'+fmtD(k)+'</div></div><b class="mini">'+S.water[k]+' copos</b><button class="btn sm" onclick="editWater(\''+k+'\')" aria-label="Editar"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-edit"/></svg></button><button class="btn sm" onclick="delWater(\''+k+'\')" aria-label="Excluir"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-trash"/></svg></button></div>').join(''):'<div class="mini" style="padding:2px">Nenhum registro de água.</div>';
 $('#sl-chart').innerHTML=chartBars(days.map(k=>({l:lab(k),v:S.sleep[k]||0})),{h:145});
 if(!$('#sl-date').value)$('#sl-date').value=t;
 const sdays=Object.keys(S.sleep).sort().reverse().slice(0,8);
 $('#sl-list').innerHTML=sdays.length?sdays.map(k=>'<div class="item"><div class="grow"><div class="ttl">'+fmtD(k)+'</div></div><b class="mini">'+S.sleep[k]+' h</b><button class="btn sm" onclick="editSleep(\''+k+'\')" aria-label="Editar"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-edit"/></svg></button><button class="btn sm" onclick="delSleep(\''+k+'\')" aria-label="Excluir"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-trash"/></svg></button></div>').join(''):'<div class="mini" style="padding:2px">Nenhum registro de sono.</div>';
 if(!$('#wt-date').value)$('#wt-date').value=t;
 const wt=S.weight.slice().sort((a,b)=>a.d.localeCompare(b.d));
 $('#wt-chart').innerHTML=wt.length>1?chartLine(wt.map(x=>({l:x.d.slice(5).split('-').reverse().join('/'),v:x.kg})),{h:150}):'<div class="empty">Faça pelo menos dois registros para ver a evolução.</div>';
 $('#wt-stats').textContent=wt.length?('último peso: '+wt[wt.length-1].kg+' kg · total change: '+(wt[wt.length-1].kg-wt[0].kg>0?'+':'')+(wt[wt.length-1].kg-wt[0].kg).toFixed(1)+' kg desde '+fmtD(wt[0].d)):'Nenhum registro de peso.';
 const wtl=wt.slice(-8).reverse();
 $('#wt-list').innerHTML=wtl.length?wtl.map(x=>'<div class="item"><div class="grow"><div class="ttl">'+fmtD(x.d)+'</div></div><b class="mini">'+x.kg+' kg</b><button class="btn sm" onclick="editWeight(\''+x.d+'\')" aria-label="Editar"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-edit"/></svg></button><button class="btn sm" onclick="delWeight(\''+x.d+'\')" aria-label="Excluir"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-trash"/></svg></button></div>').join(''):'<div class="mini" style="padding:2px">Nenhum registro de peso.</div>';
 calcBMI();}
/* ---------- water ---------- */
function drink(){const t=todayK();S.water[t]=Math.min(20,(S.water[t]||0)+1);save();renderHealth();}
function undrink(){const t=todayK();S.water[t]=Math.max(0,(S.water[t]||0)-1);if(!S.water[t])delete S.water[t];save();renderHealth();}
function setWaterLog(e){e.preventDefault();const k=$('#w-date').value||todayK();
 const v=Math.max(0,Math.min(20,Math.round(+$('#w-amt').value||0)));
 if(v===0)delete S.water[k];else S.water[k]=v;
 save();$('#w-amt').value='';renderHealth();toast('Consumo de água atualizado');return false;}
function editWater(k){$('#w-date').value=k;$('#w-amt').value=S.water[k]||0;$('#w-amt').focus();}
function delWater(k){if(!confirm('Limpar o registro de água de '+fmtD(k)+'?'))return;delete S.water[k];save();renderHealth();toast('Registro de água limpo');}
/* ---------- sleep ---------- */
function addSleep(e){e.preventDefault();const k=$('#sl-date').value||todayK();const v=+$('#sl-hours').value;
 if(!(v>0))return false;S.sleep[k]=v;save();$('#sl-hours').value='';renderHealth();toast('Sono registrado');return false;}
function editSleep(k){$('#sl-date').value=k;$('#sl-hours').value=S.sleep[k];$('#sl-hours').focus();}
function delSleep(k){if(!confirm('Excluir o registro de sono de '+fmtD(k)+'?'))return;delete S.sleep[k];save();renderHealth();toast('Registro de sono excluído');}
/* ---------- weight ---------- */
function addWeight(e){e.preventDefault();const k=$('#wt-date').value||todayK();const v=+$('#wt-kg').value;if(!(v>0))return false;
 S.weight=S.weight.filter(x=>x.d!==k);S.weight.push({d:k,kg:v});
 save();$('#wt-kg').value='';renderHealth();toast('Peso registrado');return false;}
function editWeight(d){$('#wt-date').value=d;const x=S.weight.find(w=>w.d===d);if(x)$('#wt-kg').value=x.kg;$('#wt-kg').focus();}
function delWeight(d){if(!confirm('Excluir o registro de peso de '+fmtD(d)+'?'))return;S.weight=S.weight.filter(x=>x.d!==d);save();renderHealth();toast('Registro de peso excluído');}
/* ---------- BMI ---------- */
const bmiFormat = new Intl.NumberFormat('pt-BR', {minimumFractionDigits:1,maximumFractionDigits:1});
function calcBMI(){
 const heightText=$('#bmi-h').value.trim(), weightText=$('#bmi-w').value.trim();
 const out=$('#bmi-out');
 const decimal=value=>/^\d+(?:[.,]\d+)?$/.test(value)?Number(value.replace(',','.')):NaN;
 const height=decimal(heightText), weight=decimal(weightText);
 const meters=height>=30?height/100:height;
 const reference='<p class="mini bmi-reference">Faixas de referência para adultos</p>'+
  '<ul class="mini bmi-ranges"><li>Abaixo do peso: menos de 18,5</li><li>Peso adequado: 18,5 a menos de 25</li>'+
  '<li>Sobrepeso: 25 a menos de 30</li><li>Obesidade: 30 ou mais</li></ul>';
 if(!heightText || !weightText){
  out.innerHTML='<div class="mini">Informe sua altura (ex.: 1,71 ou 171) e seu peso em kg.</div>'+reference;
  return;
 }
 if(!(meters>=0.3 && meters<=3 && Number.isFinite(weight) && weight>0)){
  out.innerHTML='<div class="mini">Confira os valores. Use metros ou centímetros para a altura e kg para o peso.</div>'+reference;
  return;
 }
 const bmi=weight/meters**2;
 const [label,style]=bmi<18.5?['Abaixo do peso','warn']:bmi<25?['Peso adequado','ok']:bmi<30?['Sobrepeso','warn']:['Obesidade','bad'];
 out.innerHTML='<div class="big">'+bmiFormat.format(bmi)+'</div><span class="pill '+style+'">'+label+'</span>'+reference;
}
