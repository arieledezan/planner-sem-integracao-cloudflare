'use strict';
/* ============ Planner 2027 — state & localStorage persistence ============ */
const KEY='planner2027_v1';
let STO;
try{localStorage.setItem('__t','1');localStorage.removeItem('__t');STO=localStorage;}
catch(e){STO={getItem:()=>null,setItem:()=>{},removeItem:()=>{}};}
let S=null;
let FRESH=false;
function blank(){return{name:'',theme:null,waterGoal:8,seeded:false,tasks:[],habits:[],hlog:{},goals:[],events:[],notes:[],journal:{},budget:[],water:{},sleep:{},weight:[],planner:{},countdowns:[],media:[],work:{clients:[],deliveries:[]},workouts:{plans:[],scheduled:[],sessions:[],active:null},pomo:{date:todayK(),count:0}};}
function loadState(){let raw=null;try{raw=STO.getItem(KEY);}catch(e){}
 if(raw){try{S=Object.assign(blank(),JSON.parse(raw));}catch(e){S=blank();}}
 else{S=blank();FRESH=true;}
 if(!S.theme)S.theme=(window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light';
 save();}
function save(){try{STO.setItem(KEY,JSON.stringify(S));}catch(e){}}
