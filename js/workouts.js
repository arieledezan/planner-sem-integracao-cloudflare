'use strict';

const exerciseKey = name => name.trim().toLocaleLowerCase('pt-BR');
const workoutNumber = value => Number(value.toString().replace(',', '.'));
const workoutFormat = new Intl.NumberFormat('pt-BR', {maximumFractionDigits: 2});

function renderWorkouts(){
 renderActiveWorkout();
 const {plans,scheduled}=S.workouts;
 $('#workout-plans').innerHTML=plans.map(plan=>`
  <article class="workout-plan">
   <div class="workout-plan-header">
    <h4>${esc(plan.name)}</h4>
    <div class="row">
     <button class="btn sm" onclick="editWorkoutPlan(${esc(JSON.stringify(plan.id))})" aria-label="Renomear ${esc(plan.name)}">${workoutIcon('edit')}</button>
     <button class="btn sm" onclick="deleteWorkoutPlan(${esc(JSON.stringify(plan.id))})" aria-label="Excluir ${esc(plan.name)}">${workoutIcon('trash')}</button>
    </div>
   </div>
   <div class="list">${plan.exercises.map(exercise=>`
    <div class="item workout-plan-exercise">
     <div class="grow"><strong>${esc(exercise.name)}</strong><div class="mini">${exercise.sets} × ${exercise.reps} · ${workoutFormat.format(exercise.load)} kg</div></div>
     <button class="btn sm" onclick="editWorkoutExercise(${esc(JSON.stringify(plan.id))},${esc(JSON.stringify(exercise.id))})" aria-label="Editar ${esc(exercise.name)}">${workoutIcon('edit')}</button>
     <button class="btn sm" onclick="deleteWorkoutExercise(${esc(JSON.stringify(plan.id))},${esc(JSON.stringify(exercise.id))})" aria-label="Remover ${esc(exercise.name)}">${workoutIcon('trash')}</button>
    </div>`).join('') || '<div class="mini">Adicione os exercícios da sua ficha.</div>'}
   </div>
   <div class="row wrap workout-actions">
    <button class="btn sm" onclick="editWorkoutExercise(${esc(JSON.stringify(plan.id))})">${workoutIcon('plus')} Exercício</button>
    <button class="btn sm" onclick="scheduleWorkout(${esc(JSON.stringify(plan.id))})"${plan.exercises.length?'':' disabled'}>${workoutIcon('calendar')} Agendar</button>
    <button class="btn pri sm" onclick="startWorkout(${esc(JSON.stringify(plan.id))})"${plan.exercises.length && !S.workouts.active?'':' disabled'}>${workoutIcon('play')} Iniciar treino</button>
   </div>
  </article>`).join('') || '<div class="empty">Crie uma ficha para começar.</div>';
 $('#workout-scheduled').innerHTML=scheduled.slice().sort((a,b)=>a.date.localeCompare(b.date)).map(item=>{
  const plan=plans.find(plan=>plan.id===item.planId);
  if(!plan)return '';
  return `<div class="item"><div class="grow"><strong>${esc(plan.name)}</strong><div class="mini">${fmtD(item.date)}</div></div>
   <button class="btn sm" onclick="startWorkout(${esc(JSON.stringify(plan.id))},${esc(JSON.stringify(item.id))})"${S.workouts.active || !plan.exercises.length?' disabled':''}>Iniciar</button>
   <button class="btn sm" onclick="removeScheduledWorkout(${esc(JSON.stringify(item.id))})" aria-label="Cancelar agendamento"${S.workouts.active?.scheduleId===item.id?' disabled':''}>${workoutIcon('trash')}</button>
  </div>`;
 }).join('') || '<div class="empty">Nenhum treino agendado.</div>';
 const select=$('#workout-history-select'), selected=select.value;
 const names=new Map(S.workouts.sessions.flatMap(session=>session.exercises.map(exercise=>[exerciseKey(exercise.name),exercise.name])));
 select.innerHTML=[...names].sort((a,b)=>a[1].localeCompare(b[1],'pt-BR')).map(([key,name])=>
  `<option value="${esc(key)}">${esc(name)}</option>`).join('');
 select.disabled=!names.size;
 if(names.has(selected))select.value=selected;
 renderWorkoutHistory();
}

function editWorkoutPlan(id){
 const plan=S.workouts.plans.find(item=>item.id===id);
 openForm(plan?'Renomear ficha':'Nova ficha',[
  {key:'name',label:'Nome da ficha',value:plan?.name,ph:'Ex.: Treino A'}
 ], values=>{
  const name=values.name.trim();
  if(!name)return toast('Informe o nome da ficha.');
  if(plan)plan.name=name;
  else S.workouts.plans.push({id:uid(),name,exercises:[]});
  save();renderWorkouts();
 });
}

function deleteWorkoutPlan(id){
 if(S.workouts.active?.planId===id)return toast('Encerre o treino em andamento antes de excluir a ficha.');
 if(!confirm('Excluir esta ficha e seus agendamentos? O histórico será mantido.'))return;
 S.workouts.plans=S.workouts.plans.filter(plan=>plan.id!==id);
 S.workouts.scheduled=S.workouts.scheduled.filter(item=>item.planId!==id);
 save();renderWorkouts();
}

function editWorkoutExercise(planId,id){
 const plan=S.workouts.plans.find(item=>item.id===planId);
 const exercise=plan.exercises.find(item=>item.id===id);
 openForm(exercise?'Editar exercício':'Adicionar exercício',[
  {key:'name',label:'Nome do exercício',value:exercise?.name,ph:'Ex.: Supino'},
  {key:'sets',label:'Séries',type:'number',value:exercise?.sets ?? 3},
  {key:'reps',label:'Repetições por série',type:'number',value:exercise?.reps ?? 10},
  {key:'load',label:'Carga inicial em kg',value:exercise?.load ?? 0,ph:'Ex.: 12,5'}
 ], values=>{
  const name=values.name.trim(), sets=Number(values.sets), reps=Number(values.reps), load=workoutNumber(values.load);
  if(!name || !Number.isInteger(sets) || sets<1 || sets>30 ||
    !Number.isInteger(reps) || reps<1 || reps>999 || !Number.isFinite(load) || load<0){
   toast('Informe um nome, 1 a 30 séries, repetições e uma carga válida.');
   return editWorkoutExercise(planId,id);
  }
  if(exercise)Object.assign(exercise,{name,sets,reps,load});
  else plan.exercises.push({id:uid(),name,sets,reps,load});
  save();renderWorkouts();
 });
}

function deleteWorkoutExercise(planId,id){
 if(!confirm('Remover este exercício da ficha?'))return;
 const plan=S.workouts.plans.find(item=>item.id===planId);
 plan.exercises=plan.exercises.filter(item=>item.id!==id);
 save();renderWorkouts();
}

function scheduleWorkout(planId){
 openForm('Agendar treino',[{key:'date',label:'Data do treino',type:'date',value:todayK()}], values=>{
  if(!values.date)return toast('Escolha uma data.');
  if(S.workouts.scheduled.some(item=>item.planId===planId && item.date===values.date))return toast('Esta ficha já está agendada nessa data.');
  S.workouts.scheduled.push({id:uid(),planId,date:values.date});
  save();renderWorkouts();toast('Treino agendado no calendário.');
 });
}

function removeScheduledWorkout(id){
 S.workouts.scheduled=S.workouts.scheduled.filter(item=>item.id!==id);
 save();renderWorkouts();
}

function startWorkout(planId,scheduleId){
 const {active,plans,sessions}=S.workouts;
 if(active)return toast('Já há um treino em andamento.');
 const plan=plans.find(item=>item.id===planId);
 if(!plan?.exercises.length)return toast('Adicione um exercício à ficha.');
 S.workouts.active={
  id:uid(),planId,scheduleId,name:plan.name,date:todayK(),
  exercises:plan.exercises.map(exercise=>{
   const previous=sessions.find(session=>session.exercises.some(item=>exerciseKey(item.name)===exerciseKey(exercise.name)));
   const sets=previous?.exercises.find(item=>exerciseKey(item.name)===exerciseKey(exercise.name)).sets || [];
   const last=sets.at(-1);
   return {name:exercise.name,sets:Array.from({length:exercise.sets},(_,index)=>({
    reps:sets[index]?.reps ?? last?.reps ?? exercise.reps,
    load:sets[index]?.load ?? last?.load ?? exercise.load,
    done:false
   }))};
  })
 };
 save();renderWorkouts();$('#workout-active').scrollIntoView({block:'start'});
}

function renderActiveWorkout(){
 const active=S.workouts.active;
 $('#workout-active').innerHTML=active?`
  <form class="card" id="workout-session-form">
   <h3>${workoutIcon('workouts')} ${esc(active.name)} · Em andamento</h3>
   ${active.exercises.map((exercise,index)=>`
    <fieldset class="workout-exercise">
     <legend>${esc(exercise.name)}</legend>
     ${exercise.sets.map((set,setIndex)=>`
      <div class="workout-set" data-exercise="${index}" data-set="${setIndex}">
       <span class="mini">Série ${setIndex+1}</span>
       <label>Reps<input data-field="reps" type="number" inputmode="numeric" min="1" max="999" required value="${esc(set.reps)}"></label>
       <label>Kg<input data-field="load" type="number" inputmode="decimal" min="0" step="0.01" required value="${esc(set.load)}"></label>
       <label class="workout-done">Feita<input data-field="done" type="checkbox"${set.done?' checked':''}></label>
      </div>`).join('')}
    </fieldset>`).join('')}
   <div class="row wrap workout-actions">
    <button class="btn pri" type="submit">${workoutIcon('check')} Finalizar treino</button>
    <button class="btn" type="button" onclick="cancelWorkout()">Descartar treino</button>
   </div>
  </form>`:'';
}

$('#workout-active').addEventListener('input',event=>{
 const field=event.target, row=field.closest('.workout-set');
 if(!row)return;
 const set=S.workouts.active.exercises[row.dataset.exercise].sets[row.dataset.set];
 set[field.dataset.field]=field.type==='checkbox'?field.checked:field.value;
 save();
});

$('#workout-active').addEventListener('submit',event=>{
 event.preventDefault();
 const active=S.workouts.active;
 const exercises=active.exercises.map(exercise=>({
  name:exercise.name,
  sets:exercise.sets.filter(set=>set.done).map(set=>({load:Number(set.load),reps:Number(set.reps)}))
 })).filter(exercise=>exercise.sets.length);
 if(!exercises.length)return toast('Marque pelo menos uma série como feita.');
 S.workouts.sessions.unshift({...active,exercises});
 S.workouts.scheduled=S.workouts.scheduled.filter(item=>item.id!==active.scheduleId);
 S.workouts.active=null;
 save();renderWorkouts();toast('Treino registrado no histórico.');
});

function cancelWorkout(){
 if(!confirm('Descartar as séries deste treino em andamento?'))return;
 S.workouts.active=null;
 save();renderWorkouts();
}

function renderWorkoutHistory(){
 const key=$('#workout-history-select').value;
 $('#workout-history').innerHTML=S.workouts.sessions.flatMap(session=>
  session.exercises.filter(exercise=>exerciseKey(exercise.name)===key).map(exercise=>`
   <div class="item"><div class="grow"><strong>${fmtD(session.date)}</strong> · ${esc(session.name)}
    <div class="mini">${exercise.sets.map(set=>`${set.reps} rep. × ${workoutFormat.format(set.load)} kg`).join(' · ')}</div>
   </div></div>`)).join('') || '<div class="empty">As séries concluídas aparecem aqui.</div>';
}
