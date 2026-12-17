'use strict';
/* ============ Planner 2027 — notes (add / edit / delete / search) ============ */
function renderNotes(){const q=($('#n-search').value||'').toLowerCase();
 const list=S.notes.slice().sort((a,b)=>(b.upd||'').localeCompare(a.upd||''))
  .filter(n=>!q||(n.title+' '+n.body).toLowerCase().includes(q));
 const cards=list.map(note=>{
  const title=esc(note.title || 'Sem título');
  const body=note.body || '';
  return `<article class="card note-card">
   <button type="button" class="note-open" data-note-id="${esc(note.id)}" data-action="open">
    <strong>${title}</strong>
    <span class="prev">${esc(body.slice(0,160))}${body.length>160?'…':''}</span>
    <span class="mini">Atualizada em ${fmtD(note.upd)}</span>
   </button>
   <div class="row note-actions">
    <button type="button" class="btn sm" data-note-id="${esc(note.id)}" data-action="edit" aria-label="Editar anotação"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-edit"/></svg></button>
    <button type="button" class="btn sm" data-note-id="${esc(note.id)}" data-action="delete" aria-label="Excluir anotação"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-trash"/></svg></button>
   </div>
  </article>`;
 });
 $('#n-list').innerHTML=cards.join('') || '<div class="card empty">Nenhuma anotação encontrada.</div>';
}

const noteDialog=$('#note-dialog');
$('#n-list').addEventListener('click',event=>{
 const button=event.target.closest('button[data-note-id]');
 if(!button)return;
 const {noteId,action}=button.dataset;
 if(action==='edit')return editNote(noteId);
 if(action==='delete')return delNote(noteId);
 const note=S.notes.find(item=>item.id===noteId);
 if(!note)return;
 $('#note-dialog-title').textContent=note.title || 'Sem título';
 $('#note-dialog-body').textContent=note.body || 'Esta anotação está vazia.';
 noteDialog.showModal();
});

noteDialog.addEventListener('click',event=>{
 if(event.target!==noteDialog)return;
 const bounds=noteDialog.getBoundingClientRect();
 if(event.clientX<bounds.left || event.clientX>bounds.right ||
    event.clientY<bounds.top || event.clientY>bounds.bottom)noteDialog.close();
});

function editNote(id){const n=id?S.notes.find(x=>x.id===id):null;
 openForm(n?'Editar anotação':'Nova anotação',[
  {key:'title',label:'Título',value:n?n.title:'',ph:'Ideia, lista, plano…'},
  {key:'body',label:'Observação',type:'textarea',value:n?n.body:''}
 ],v=>{if(n){n.title=v.title.trim();n.body=v.body;n.upd=todayK();}
  else S.notes.unshift({id:uid(),title:v.title.trim(),body:v.body,upd:todayK()});
  save();renderNotes();toast(n?'Anotação atualizada':'Anotação adicionada');});}
function delNote(id){if(!confirm('Excluir esta anotação?'))return;S.notes=S.notes.filter(n=>n.id!==id);save();renderNotes();toast('Anotação excluída');}
