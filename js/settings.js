'use strict';
/* ============ Planner 2027 — settings, backup & restore, reset ============ */
function renderSettings(){$('#set-name').value=S.name||'';$('#set-water').value=S.waterGoal;applyTheme();renderStorageInfo();}
function setName(v){S.name=v.trim();save();if($('#view-dashboard').classList.contains('active'))renderDash();}
function setWaterGoal(v){S.waterGoal=Math.max(1,Math.min(20,+v||8));save();if($('#view-health').classList.contains('active'))renderHealth();}
function renderStorageInfo(){const el=$('#set-storage');if(!el)return;
 el.textContent='Espaço usado: '+(JSON.stringify(S).length/1024).toFixed(1)+' KB · alterações salvas automaticamente. Exporte um backup antes de trocar de aparelho ou limpar os dados do navegador.';}
function exportData(){const blob=new Blob([JSON.stringify(S,null,2)],{type:'application/json'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='planner-2027-backup-'+todayK()+'.json';
 document.body.appendChild(a);a.click();a.remove();toast('Backup exportado');}
function importData(inp){const f=inp.files&&inp.files[0];if(!f)return;
 const r=new FileReader();
 r.onload=()=>{try{const d=JSON.parse(r.result);
   if(!d||typeof d!=='object'||!('tasks'in d))throw new Error('bad');
   S=Object.assign(blank(),d);save();applyTheme();go('dashboard');toast('Backup importado');}
  catch(e){toast('Arquivo de backup inválido');}};
 r.readAsText(f);inp.value='';}
function resetAll(){if(!confirm('Apagar TODOS os dados deste planner?'))return;
 if(!confirm('Tem certeza? Essa ação é definitiva. Você pode exportar um backup antes.'))return;
 S=blank();S.theme=document.documentElement.dataset.theme;save();go('dashboard');toast('Dados apagados');}
