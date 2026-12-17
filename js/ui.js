'use strict';
/* ============ Planner 2027 — theme, toast, modal form, router, clock ============ */
function applyTheme(){const root=document.documentElement;
 root.dataset.theme=S.theme||'light';
 const themeColor=$('meta[name="theme-color"]');
 if(themeColor) themeColor.content=getComputedStyle(root).getPropertyValue('--bg').trim();
 const b=$('#theme-btn');if(b)b.innerHTML=S.theme==='dark'?'<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-sun"/></svg>':'<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-moon"/></svg>';const tb=$('#theme-btns');if(tb)$$('#theme-btns button').forEach(x=>x.classList.toggle('on',x.dataset.t===S.theme));}
function toggleTheme(){S.theme=S.theme==='dark'?'light':'dark';save();applyTheme();}
function setTheme(t){S.theme=t;save();applyTheme();}
let toastT=null;
function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove('show'),2600);}
/* ---------- generic modal form (used by every edit dialog) ---------- */
const MODAL={onSave:null};
function closeModal(){$('#modal-bg').classList.remove('open');MODAL.onSave=null;}
function openForm(title,fields,onSave,submitLabel){
 $('#modal-title').textContent=title;const f=$('#modal-fields');f.innerHTML='';
 fields.forEach(fd=>{const w=document.createElement('div');w.className='frow';
  const v=fd.value==null?'':fd.value;let inner='<label>'+esc(fd.label)+'</label>';
  if(fd.type==='textarea')inner+='<textarea id="mf-'+fd.key+'">'+esc(v)+'</textarea>';
  else if(fd.type==='select')inner+='<select id="mf-'+fd.key+'">'+fd.options.map(o=>{const ov=o.v!=null?o.v:o,ol=o.l!=null?o.l:o;return '<option value="'+esc(ov)+'"'+(String(ov)===String(v)?' selected':'')+'>'+esc(ol)+'</option>';}).join('')+'</select>';
  else if(fd.type==='range')inner+='<div class="row"><input type="range" id="mf-'+fd.key+'" min="0" max="100" value="'+(v===''?0:v)+'" oninput="document.getElementById(\'mf-'+fd.key+'-v\').textContent=this.value+\'%\'" style="flex:1"><b id="mf-'+fd.key+'-v" style="min-width:44px;text-align:right">'+(v===''?0:v)+'%</b></div>';
  else if(fd.type==='check')inner='<label style="display:flex;align-items:center;gap:8px;font-weight:600;color:var(--text)"><input type="checkbox" id="mf-'+fd.key+'"'+(v?' checked':'')+' style="width:18px;height:18px"> '+esc(fd.label)+'</label>';
  else inner+='<input type="'+(fd.type||'text')+'" id="mf-'+fd.key+'" value="'+esc(v)+'" placeholder="'+esc(fd.ph||'')+'">';
  w.innerHTML=inner;f.appendChild(w);});
 MODAL.onSave=()=>{const vals={};fields.forEach(fd=>{const el=$('#mf-'+fd.key);vals[fd.key]=fd.type==='check'?el.checked:el.value;});closeModal();onSave(vals);};
 $('#modal-save').textContent=submitLabel||'Salvar';
 $('#modal-bg').classList.add('open');
 const first=f.querySelector('input,textarea,select');if(first)setTimeout(()=>first.focus(),60);}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();});
/* ---------- router ---------- */
const VIEWS={dashboard:'Painel',tasks:'Tarefas',habits:'Hábitos',goals:'Metas',calendar:'Calendário',planner:'Planejador diário',notes:'Anotações',journal:'Diário e humor',budget:'Finanças',health:'Saúde',work:'Trabalho',workouts:'Treinos',media:'Leituras e mídia',tools:'Ferramentas',settings:'Configurações'};
function toggleSide(force){const sb=$('#sidebar'),on=force!=null?force:!sb.classList.contains('open');sb.classList.toggle('open',on);$('#scrim').classList.toggle('show',on);}
function go(v){
 $$('.view').forEach(x=>x.classList.remove('active'));const el=$('#view-'+v);if(el)el.classList.add('active');
 $$('.nav a').forEach(a=>a.classList.toggle('active',a.dataset.v===v));
 $('#tb-title').textContent=VIEWS[v]||v;toggleSide(false);
 if(history.replaceState)history.replaceState(null,'','#'+v);
 (R[v]||function(){})();if(v==='dashboard')tickYear();window.scrollTo({top:0});}
/* ---------- topbar & ticking clock ---------- */
function tick(){const n=new Date();const t=n.toLocaleTimeString('pt-BR',{hour12:false});
 $('#tb-time').textContent=t;$('#tb-date').textContent=n.toLocaleDateString('pt-BR',{weekday:'short',month:'short',day:'numeric',year:'numeric'});
 if($('#view-dashboard').classList.contains('active'))tickYear();
 if($('#view-tools').classList.contains('active'))renderCds();
 if($('#view-settings').classList.contains('active'))renderStorageInfo();
 if(typeof PM !== 'undefined' && PM.run)pomoTick();}
