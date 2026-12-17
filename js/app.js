'use strict';
/* ============ Planner 2027 — boot: view registry & init ============ */
const R={dashboard:()=>renderDash(),tasks:()=>renderTasks(),habits:()=>renderHabits(),goals:()=>renderGoals(),calendar:()=>renderCal(),planner:()=>renderPlanner(),notes:()=>renderNotes(),journal:()=>renderJournal(),budget:()=>renderBudget(),health:()=>renderHealth(),work:()=>renderWork(),workouts:()=>renderWorkouts(),media:()=>renderMedia(),tools:()=>renderTools(),settings:()=>renderSettings()};
function init(){loadState();applyTheme();
 $$('.nav a').forEach(a=>a.addEventListener('click',()=>go(a.dataset.v)));
 const h=location.hash.slice(1);
 go(VIEWS[h] ? h : 'dashboard');
 setInterval(tick,1000);tick();
 if(FRESH)setTimeout(()=>toast('Boas-vindas! Seus registros são salvos automaticamente neste navegador.'),700);}
init();
