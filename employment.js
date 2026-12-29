import {performancePenalty} from './adventure.js';
// Simulated job-risk model, not employment/legal advice. Company events are independent of performance.
const clamp=n=>Math.max(0,Math.min(100,n));
const int=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
export const TYPES=['warning','improving','improved','dismissal','redundancy','paycut','recovery','crisis'];
export const defaultState=()=>({v:1,performance:75,warnings:0,losses:0,priorLevel:-1,payCut:0,history:[]});
export const get=s=>s.employment??defaultState();
const hash=(s)=>(Math.imul((s.seed^Math.imul(s.month,0x9e3779b9)^Math.imul(s.company+1,0x85ebca6b))>>>0,1664525)+1013904223)>>>0;
export function companySignal(s){
 if(s.plan?.level<0||s.experience<2)return null;
 const roll=hash(s)%19;
 return roll===0?'redundancy':roll===1?'paycut':roll===2?'crisis':roll===3&&get(s).payCut>0?'recovery':null;
}
export function apply(s,assessment=null){
 if(s.plan?.securityV!==1||!s.plan.employed||s.reports.at(-1)?.security)return s;
 const old=get(s),id=s.plan.id;
 const action=id==='improve'?24:id==='work'?6:id==='train'?4:id==='rest'?4:id==='coast'?-22:2;
 // Poor assessment responses and neglecting agreed improvements affect performance.
 const review=assessment?(assessment.points>=5?12:assessment.points>=4?5:-22):0;
 const recovering=s.plan.id==='hospital',wellbeing=recovering?0:performancePenalty(s);
 let performance=clamp(old.performance+(recovering?0:action)+review+wellbeing),warnings=old.warnings,event=null,payCut=old.payCut,priorLevel=old.priorLevel,losses=old.losses;
 const signal=companySignal(s);
 const record=type=>({month:s.month,type,performance,payCut:0,severance:0});
 if(signal==='redundancy'){event=record('redundancy');event.severance=Math.max(0,s.plan.jobIncome??s.plan.income);event.payCut=0}
 else if(signal==='paycut'&&old.payCut===0){event=record('paycut');payCut=Math.max(50,Math.round((s.plan.jobIncome??s.plan.income)*.1/50)*50);event.payCut=payCut}
 else if(signal==='crisis'){event=record('crisis');event.payCut=payCut}
 else if(signal==='recovery'){event=record('recovery');payCut=0}
 // Performance warnings remain separate from company financial conditions.
 if(id==='improve'&&warnings>0&&performance>old.performance&&performance<60){if(!event){event=record('improving');event.payCut=payCut}}
 else if(!recovering&&performance<45){warnings=Math.min(3,warnings+1);if(!event&&warnings>=3){event=record('dismissal')}else if(!event){event=record('warning');event.payCut=payCut}}
 else if(warnings>0&&performance>=60){warnings=0;if(!event){event=record('improved');event.payCut=payCut}}
 let out=s;
 if(event&&['redundancy','dismissal'].includes(event.type)){
  priorLevel=Math.max(s.level,old.priorLevel);losses++;warnings=0;payCut=0;
  out={...s,level:-1,bonus:0,monthsInRole:0,cash:s.cash+event.severance,happy:clamp(s.happy-12),offer:null,
   milestones:[...s.milestones,{month:s.month,id:event.type,title:event.type==='redundancy'?['Jawatan dimansuhkan','Role made redundant']:['Pekerjaan tamat','Employment ended']}]};
 }
 const history=event?[...old.history,event].slice(-24):old.history;
 const employment={v:1,performance,warnings,losses,priorLevel,payCut,history};
 const reports=s.reports.map((r,i)=>i===s.reports.length-1?{...r,security:{performance,event}}:r);
 return {...out,employment,reports};
}
export function recoveryLevel(s){const e=get(s);return e.losses>0?Math.max(0,e.priorLevel-1):0}
export function onOfferAccepted(s,o){
 if(!s.employment)return s;
 const old=get(s);
 if(['job','company','switch'].includes(o.type))return {...s,employment:{...old,performance:75,warnings:0,payCut:0}};
 return s;
}
export function valid(s){
 if(s.employment===undefined)return true;const e=s.employment;
 if(e?.v!==1||!int(e.performance,0,100)||!int(e.warnings,0,3)||!int(e.losses,0,10000)||!int(e.priorLevel,-1,4)||!int(e.payCut,0,1000)||!Array.isArray(e.history)||e.history.length>24)return false;
 if(s.level<0&&e.payCut!==0)return false;
 return e.history.every((r,i)=>int(r.month,1,s.month)&&TYPES.includes(r.type)&&int(r.performance,0,100)&&int(r.payCut,0,1000)&&int(r.severance,0,10000)&&(i===0||r.month>e.history[i-1].month));
}
