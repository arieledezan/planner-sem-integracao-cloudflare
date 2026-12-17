'use strict';
/* ============ Planner 2027 — shared helpers, date utils & tiny SVG charts ============ */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const pad=n=>String(n).padStart(2,'0');
const dkey=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const todayK=()=>dkey(new Date());
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x;};
const pD=k=>{const p=k.split('-').map(Number);return new Date(p[0],p[1]-1,p[2]);};
function fmtD(k){if(!k)return'';const d=pD(k),now=new Date();const o=d.getFullYear()===now.getFullYear()?{month:'short',day:'numeric'}:{month:'short',day:'numeric',year:'numeric'};return d.toLocaleDateString('pt-BR',o);}
const PLANNER_YEAR = 2027;
const PLANNER_YEARS = [2026, 2027, 2028, 2029, 2030];
const MONTHS=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const DOW=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
const categoryColors = new Map([
 ['financas','finance'], ['financeiro','finance'], ['saude','health'],
 ['trabalho','work'], ['carreira','work'], ['pessoal','personal'],
 ['familia','personal'], ['lazer','leisure'], ['estudos','study']
]);
function categoryTag(category){
 if(!category?.trim()) return '';
 const key=category.trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 return '<span class="tag category-tag" data-category-tone="'+(categoryColors.get(key)||'neutral')+'">'+esc(category)+'</span>';
}

const MOODS=['Muito ruim','Ruim','Neutro','Bom','Muito bom'];
function moodIcon(value){
 return '<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-mood-'+value+'"/></svg>';
}
const brl = new Intl.NumberFormat('pt-BR', {style:'currency', currency:'BRL'});
function fmtMoney(n){return brl.format(n);}
const QUOTES=[
 'Escolha uma prioridade para hoje.',
 'Reserve alguns minutos para revisar a semana.',
 'Divida uma tarefa grande em passos menores.',
 'Escolha um momento do dia para cuidar de um hábito.',
 'Anote o próximo passo antes de encerrar o dia.',
 'Revise seus gastos uma vez por semana.',
 'Deixe espaço na agenda para imprevistos.'
];
/* ---------- tiny SVG charts ---------- */
let bargSeq=0;
function chartBars(data,opts){opts=opts||{};const H=opts.h||150,W=Math.max(data.length*46,120);
 const max=Math.max(1,...data.map(d=>d.v));let gid='barg'+(++bargSeq);
 let s='<svg viewBox="0 0 '+W+' '+H+'" style="width:100%;height:'+H+'px">';
 s+='<defs><linearGradient id="'+gid+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b6bf0"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient></defs>';
 data.forEach((d,i)=>{const bw=W/data.length,bh=(d.v/max)*(H-34);
  s+='<rect x="'+(i*bw+bw*0.2).toFixed(1)+'" y="'+(H-24-bh).toFixed(1)+'" width="'+(bw*0.6).toFixed(1)+'" height="'+Math.max(bh,d.v>0?2:0).toFixed(1)+'" rx="4" fill="url(#'+gid+')"/>';
  s+='<text x="'+(i*bw+bw/2)+'" y="'+(H-28-bh)+'" font-size="11" text-anchor="middle" fill="currentColor" opacity="0.6">'+(d.v!=null?d.v:'')+'</text>';
  s+='<text x="'+(i*bw+bw/2)+'" y="'+(H-6)+'" font-size="11" text-anchor="middle" fill="currentColor" opacity="0.6">'+esc(d.l)+'</text>';});
 return s+'</svg>';}
function chartLine(data,opts){opts=opts||{};const H=opts.h||150;const vs=data.map(d=>d.v).filter(v=>v!=null);
 if(vs.length<1)return'<div class="empty">Nenhum dado ainda.</div>';
 const W=Math.max(data.length*46,140);
 let min=opts.min!=null?opts.min:Math.min(...vs),max=opts.max!=null?opts.max:Math.max(...vs);
 if(max===min)max=min+1;
 const px=i=>i*(W/Math.max(data.length-1,1)),py=v=>H-28-((v-min)/(max-min))*(H-42);
 let gid='barg'+(++bargSeq);
 let path='',dots='';
 data.forEach((d,i)=>{if(d.v==null)return;path+=(path?' L':'M')+px(i).toFixed(1)+' '+py(d.v).toFixed(1);
  dots+='<circle cx="'+px(i).toFixed(1)+'" cy="'+py(d.v).toFixed(1)+'" r="3.5" fill="url(#'+gid+')"/>';
  if(d.v!=null)dots+='<text x="'+px(i).toFixed(1)+'" y="'+(py(d.v)-8).toFixed(1)+'" font-size="10" text-anchor="middle" fill="currentColor" opacity="0.6">'+d.v+'</text>';});
 let s='<svg viewBox="0 0 '+W+' '+H+'" style="width:100%;height:'+H+'px">';
 s+='<defs><linearGradient id="'+gid+'" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5b6bf0"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient></defs>';
 s+='<path d="'+path+'" fill="none" stroke="url(#'+gid+')" stroke-width="2.5" stroke-linejoin="round"/>'+dots;
 data.forEach((d,i)=>{s+='<text x="'+px(i).toFixed(1)+'" y="'+(H-8)+'" font-size="10" text-anchor="middle" fill="currentColor" opacity="0.6">'+esc(d.l||'')+'</text>';});
 return s+'</svg>';}

const workoutIcon = name => '<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-'+name+'"/></svg>';
function workoutsOn(date){
 const {plans,scheduled,sessions,active}=S.workouts;
 const upcoming=scheduled.filter(item=>item.date===date &&
  (item.id!==active?.scheduleId || active.date!==date))
  .map(item=>({name:plans.find(plan=>plan.id===item.planId)?.name || 'Treino',status:'Agendado'}));
 const completed=sessions.filter(item=>item.date===date).map(item=>({name:item.name,status:'Concluído'}));
 if(active?.date===date)upcoming.push({name:active.name,status:'Em andamento'});
 return [...upcoming,...completed];
}

