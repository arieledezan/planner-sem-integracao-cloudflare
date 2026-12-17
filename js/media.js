'use strict';
/* ============ Planner 2027 — reading & watchlist (add / edit / delete / rate / filter) ============ */
const MEDIA_LABELS = {Book:'Livro', Movie:'Filme', Series:'Série', Game:'Jogo', Course:'Curso',
 Planned:'Planejado', 'In progress':'Em andamento', Completed:'Concluído'};
const mediaLabel = value => MEDIA_LABELS[value] || value;
let MF='all',MS='all';
function setMF(f){MF=f;renderMedia();}
function setMS(f){MS=f;renderMedia();}
function renderMedia(){let list=S.media.slice();
 if(MF!=='all')list=list.filter(m=>m.type===MF);
 if(MS!=='all')list=list.filter(m=>m.status===MS);
 $('#m-list').innerHTML=list.length?list.map(m=>'<div class="card"><div class="spread"><div style="min-width:0"><span class="tag">'+esc(mediaLabel(m.type))+'</span> <b style="font-size:15.5px;overflow-wrap:anywhere">'+esc(m.title)+'</b></div><div class="row"><button class="btn sm" onclick="editMedia(\''+m.id+'\')" aria-label="Editar"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-edit"/></svg></button><button class="btn sm" onclick="delMedia(\''+m.id+'\')" aria-label="Excluir"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-trash"/></svg></button></div></div><div class="row" style="margin-top:8px"><span class="pill '+(m.status==='Completed'?'ok':m.status==='In progress'?'warn':'')+'">'+esc(mediaLabel(m.status))+'</span>'+(m.rating?'<span class="stars">'+'★'.repeat(m.rating)+'☆'.repeat(5-m.rating)+'</span>':'')+'</div>'+(m.note?'<div class="mini" style="margin-top:6px">'+esc(m.note)+'</div>':'')+'</div>').join(''):'<div class="card empty">Nenhum item nesta lista.</div>';
 $$('#m-filters button').forEach(b=>b.classList.toggle('on',b.dataset.f===MF));
 $$('#m-sfilters button').forEach(b=>b.classList.toggle('on',b.dataset.f===MS));}
function addMedia(e){e.preventDefault();
 S.media.unshift({id:uid(),type:$('#m-type').value,title:$('#m-title').value.trim(),status:$('#m-status').value,rating:0,note:''});
 save();$('#m-title').value='';renderMedia();toast('Adicionado à sua lista');return false;}
function editMedia(id){const m=S.media.find(x=>x.id===id);if(!m)return;
 openForm('Editar item',[
  {key:'title',label:'Título',value:m.title},
  {key:'type',label:'Tipo',type:'select',value:m.type,options:['Book','Movie','Series','Game','Course'].map(v=>({v,l:mediaLabel(v)}))},
  {key:'status',label:'Status',type:'select',value:m.status,options:['Planned','In progress','Completed'].map(v=>({v,l:mediaLabel(v)}))},
  {key:'rating',label:'Avaliação',type:'select',value:m.rating||'',options:[{v:'',l:'— sem avaliação —'},{v:'1',l:'★☆☆☆☆'},{v:'2',l:'★★☆☆☆'},{v:'3',l:'★★★☆☆'},{v:'4',l:'★★★★☆'},{v:'5',l:'★★★★★'}]},
  {key:'note',label:'Anotações',type:'textarea',value:m.note}
 ],v=>{Object.assign(m,{title:v.title.trim()||m.title,type:v.type,status:v.status,rating:v.rating?+v.rating:0,note:v.note});save();renderMedia();toast('Item atualizado');});}
function delMedia(id){if(!confirm('Remover este item?'))return;S.media=S.media.filter(m=>m.id!==id);save();renderMedia();toast('Item removido');}
