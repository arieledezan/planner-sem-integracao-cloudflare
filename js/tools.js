'use strict';
/* ============ Planner 2027 — tools: pomodoro, countdowns (add / edit / delete), savings & age calculators ============ */
const PM={mode:'focus',left:25*60,run:false};
const PLEN={focus:25*60,break:5*60};
const fmtMS=s=>pad(Math.floor(s/60))+':'+pad(s%60);
function pomoToday(){return S.pomo&&S.pomo.date===todayK()?S.pomo.count:0;}
function pomoRender(){const el=$('#pomo-time');if(!el)return;
 el.textContent=fmtMS(PM.left);
 const total=PLEN[PM.mode],c=2*Math.PI*72,ring=$('#pomo-ring');
 ring.style.strokeDasharray=c;ring.style.strokeDashoffset=c*(1-PM.left/total);
 $('#pomo-start').innerHTML=PM.run?'<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-pause"/></svg> Pausar':'<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-play"/></svg> Iniciar';
 $('#pomo-mode').textContent=PM.mode==='focus'?'25 min de foco':'5 min de pausa';
 $('#pomo-sessions').textContent='Sessões de hoje: '+pomoToday();}
function pomoToggle(){PM.run=!PM.run;pomoRender();}
function pomoReset(){PM.run=false;PM.left=PLEN[PM.mode];pomoRender();}
function pomoSet(m){PM.mode=m;PM.run=false;PM.left=PLEN[m];pomoRender();}
function pomoTick(){PM.left--;
 if(PM.left<=0){beep();
  if(PM.mode==='focus'){S.pomo=S.pomo&&S.pomo.date===todayK()?S.pomo:{date:todayK(),count:0};S.pomo.count++;save();toast('Sessão concluída. Faça uma pausa de 5 minutos!');PM.mode='break';}
  else{toast('Pausa encerrada. Hora de voltar ao foco!');PM.mode='focus';}
  PM.left=PLEN[PM.mode];PM.run=false;}
 pomoRender();}
function beep(){try{const a=new (window.AudioContext||window.webkitAudioContext)();const o=a.createOscillator(),g=a.createGain();o.connect(g);g.connect(a.destination);o.type='sine';o.frequency.value=880;g.gain.setValueAtTime(.18,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+.5);o.start();o.stop(a.currentTime+.5);}catch(e){}}
/* ---------- custom countdowns ---------- */
function renderCds(){const el=$('#cd-list');if(!el)return;
 if(!S.countdowns.length){el.innerHTML='<div class="mini" style="padding:6px 2px">Adicione uma contagem regressiva acima <svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-timer"/></svg></div>';return;}
 el.innerHTML=S.countdowns.map(c=>{let ms=new Date(c.target)-new Date();if(isNaN(ms)||ms<0)ms=0;
  const d=Math.floor(ms/864e5),h=Math.floor(ms/36e5)%24,m=Math.floor(ms/6e4)%60,s=Math.floor(ms/1e3)%60;
  return '<div class="item"><div class="grow"><div class="ttl">'+esc(c.name)+'</div><div class="mini">'+esc(new Date(c.target).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'}))+'</div></div><b style="font-variant-numeric:tabular-nums;white-space:nowrap">'+d+'d '+pad(h)+':'+pad(m)+':'+pad(s)+'</b><button class="btn sm" onclick="editCd(\''+c.id+'\')" aria-label="Editar"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-edit"/></svg></button><button class="btn sm" onclick="delCd(\''+c.id+'\')" aria-label="Excluir"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-trash"/></svg></button></div>';}).join('');}
function addCd(e){e.preventDefault();const name=$('#cd-name').value.trim(),t=$('#cd-target').value;
 if(!name||!t)return false;
 S.countdowns.unshift({id:uid(),name:name,target:t});save();$('#cd-name').value='';renderCds();toast('Contagem regressiva adicionada');return false;}
function editCd(id){const c=S.countdowns.find(x=>x.id===id);if(!c)return;
 openForm('Editar contagem regressiva',[
  {key:'name',label:'Nome',value:c.name,ph:'Ex.: Viagem ao Japão'},
  {key:'target',label:'Data e horário',type:'datetime-local',value:c.target}
 ],v=>{if(!v.name.trim()||!v.target)return toast('Informe o nome e a data');
  c.name=v.name.trim();c.target=v.target;save();renderCds();toast('Contagem regressiva atualizada');});}
function delCd(id){if(!confirm('Excluir esta contagem regressiva?'))return;S.countdowns=S.countdowns.filter(c=>c.id!==id);save();renderCds();toast('Contagem regressiva excluída');}
/* ---------- calculators ---------- */
function calcSavings(){const t=+$('#sv-target').value,c=+$('#sv-saved').value,m=+$('#sv-monthly').value,r=+$('#sv-rate').value/100;const out=$('#sv-out');if(!out)return;
 if(!(t>0)){out.textContent='Informe o valor da meta e o depósito mensal.';return;}
 if(t<=c){out.innerHTML='<b> Meta já alcançada</b> — '+fmtMoney(c)+' guardados.';return;}
 if(!(m>0)){out.textContent='Informe quanto pode guardar por mês para estimar o prazo.';return;}
 const mr=r/12;let bal=c,mo=0;
 while(bal<t&&mo<1200){bal=bal*(1+mr)+m;mo++;}
 const y=Math.floor(mo/12),rem=mo%12,dt=new Date();dt.setMonth(dt.getMonth()+mo);
 out.innerHTML='<div class="big">'+(y?y+' a ':'')+rem+' meses</div><div class="mini" style="margin-top:4px">cerca de <b>'+mo+'</b> meses de depósitos. Previsão para atingir a meta: <b>'+dt.toLocaleString('pt-BR',{month:'long',year:'numeric'})+'</b>'+(r>0?' com '+(r*100).toFixed(1)+'% de rendimento anual, com capitalização mensal.':' com rendimento zero.')+'</div>';}
function calcAge(){const v=$('#age-dob').value;const out=$('#age-out');if(!out)return;
 if(!v){out.innerHTML='<div class="mini">Informe a data de nascimento.</div>';return;}
 const b=pD(v),n=new Date();
 let y=n.getFullYear()-b.getFullYear(),m=n.getMonth()-b.getMonth(),d=n.getDate()-b.getDate();
 if(d<0){m--;d+=new Date(n.getFullYear(),n.getMonth(),0).getDate();}
 if(m<0){y--;m+=12;}
 const nb=new Date(n.getFullYear(),b.getMonth(),b.getDate());if(nb<n)nb.setFullYear(nb.getFullYear()+1);
 const days=Math.ceil((nb-n)/864e5),lived=Math.floor((n-pD(v))/864e5);
 out.innerHTML='<div class="big">'+y+' anos, '+m+' meses, '+d+' dias</div><div class="mini" style="margin-top:6px"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-birthday"/></svg> Próximo aniversário em <b>'+days+'</b> dia'+(days===1?'':'s')+' · você já viveu cerca de <b>'+lived.toLocaleString('pt-BR')+'</b> dias.</div>';}
function renderTools(){pomoRender();renderCds();calcSavings();calcAge();}
