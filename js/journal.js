'use strict';
/* ============ Planner 2027 — journal & mood (save / edit / delete entries) ============ */
const J={date:todayK(),mood:0};
function renderJournal(){if(!$('#j-date').value)$('#j-date').value=J.date;J.date=$('#j-date').value||todayK();
 const e=S.journal[J.date];J.mood=e?e.m:0;
 $('#j-mood').innerHTML=MOODS.map((label,i)=>'<button data-mood="'+(i+1)+'" aria-label="'+label+'" aria-pressed="'+(J.mood===i+1)+'"'+(J.mood===i+1?' class="on"':'')+' onclick="setMood('+(i+1)+')">'+moodIcon(i+1)+'</button>').join('');
 $('#j-text').value=e?e.t:'';
 $('#j-saved-info').textContent=e?'Registro salvo para '+fmtD(J.date):'Nenhum registro para '+fmtD(J.date)+' ainda.';
 let st=0;const d=new Date();if(!S.journal[dkey(d)])d.setDate(d.getDate()-1);
 while(S.journal[dkey(d)]){st++;d.setDate(d.getDate()-1);}
 $('#j-streak').innerHTML=st>0?'<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-streak"/></svg> '+st+' dias seguidos de diário':'Comece sua sequência hoje';
 const days=[];for(let i=13;i>=0;i--)days.push(dkey(addDays(new Date(),-i)));
 $('#j-chart').innerHTML=chartLine(days.map(k=>({l:k.slice(8),v:S.journal[k]?S.journal[k].m:null})),{min:1,max:5,h:150});
 const entries=Object.keys(S.journal).sort().reverse();
 $('#j-list').innerHTML=entries.length?entries.map(k=>{const en=S.journal[k];
  const mood=MOODS[en.m-1]?Number(en.m):3;
  return '<div class="item" style="cursor:pointer" onclick="openJournal(\''+k+'\')"><span class="mood-mark" data-mood="'+mood+'" title="'+MOODS[mood-1]+'" aria-label="Humor: '+MOODS[mood-1]+'" role="img">'+moodIcon(mood)+'</span><div class="grow"><div class="ttl">'+fmtD(k)+'</div><div class="mini">'+esc((en.t||'').slice(0,64))+((en.t||'').length>64?'…':'')+'</div></div><button class="btn sm" onclick="event.stopPropagation();delJournalEntry(\''+k+'\')" aria-label="Excluir"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-trash"/></svg></button></div>';}).join(''):'<div class="mini">Nenhum registro.</div>';}
function setMood(m){J.mood=m;$$('#j-mood button').forEach((b,i)=>{b.classList.toggle('on',i+1===m);b.setAttribute('aria-pressed',i+1===m);});}
function journalPickDate(){J.date=$('#j-date').value;renderJournal();}
function saveJournal(){const txt=$('#j-text').value.trim();
 if(!txt&&J.mood===0){delete S.journal[J.date];save();renderJournal();return toast('Registro limpo');}
 S.journal[J.date]={m:J.mood||3,t:txt,ts:Date.now()};save();renderJournal();toast('Registro salvo');}
function openJournal(k){J.date=k;$('#j-date').value=k;renderJournal();window.scrollTo({top:0,behavior:'smooth'});}
function delJournalEntry(k){if(!confirm('Excluir o registro do diário de '+fmtD(k)+'?'))return;
 delete S.journal[k];save();renderJournal();toast('Registro excluído');}
