import * as medical from './medical.js';
import * as adventure from './adventure.js';
import * as life from './life.js';
import * as core from './legacy-core.js';
import * as lifetime from './lifetime.js';
export * from './legacy-core.js';
export const PLANS=[
 {id:'save',icon:'🛟',title:['Utamakan simpanan','Prioritize savings'],desc:['Fokus tunai dan jaga kesihatan asas.','Favor cash while protecting basic wellbeing.']},
 {id:'balance',icon:'🌿',title:['Hidup seimbang','Balanced year'],desc:['Selang kerja dan rehat, utamakan kesejahteraan.','Alternate work and rest, favor wellbeing.']},
 {id:'skills',icon:'📚',title:['Bina kemahiran','Skill-building year'],desc:['Utamakan latihan jika bajet mengizinkan.','Favor training when the budget permits.']}
];
export function yearAvailable(s){
 return s?.phase==='plan'&&!s.ending&&!core.hasPending(s)&&(s.level>=0||lifetime.retired(s))&&core.completed(s)>=6&&s.month<=9988;
}
function optionScore(strategy,v,s){
 const low=s.health<40?3:1,mood=s.happy<35?2:1;
 const moneyWeight=strategy==='save'?1:strategy==='balance'?.35:.45;
 return v.cashChange*moneyWeight+v.h*3*low+v.m*2*mood+v.skill*(strategy==='skills'?70:20)+(v.lead?10:0);
}
export function simulateYear(s,strategy,withSecurity=false){
 if(!yearAvailable(s)||!PLANS.some(x=>x.id===strategy))throw Error('Year planning unavailable');
 let out=s,interrupted=null;const before={cash:s.cash,fund:s.fund,health:s.health,mood:s.happy,skills:s.skills,month:s.month};
 for(let m=0;m<12;m++){
  if(lifetime.childPending(out)&&!medical.required(out)){interrupted='child-stage';break}
  if(m>0&&out.lifetime&&!lifetime.retired(out)&&lifetime.age(out)>=60&&lifetime.age(out)-1===lifetime.age(s)){interrupted='retirement-age';break}
  if(out.adventure){const reason=adventure.interruptReason(out);if(reason){interrupted=reason;break}if(!adventure.canStart(out))out=adventure.choose(out,adventure.routineChoice(out,strategy));}
  const action=lifetime.retired(out)?'retire-life':out.health<40||out.happy<40||strategy==='balance'&&m%2===1?'rest':strategy==='skills'&&out.cash>=120?'train':'work';
  out=life.startMonth(out,action,'quick',false,withSecurity);
  while(out.phase==='play'){
   if(medical.required(out)&&out.plan.id!=='hospital'){out=life.emergencyTransition(out);break}
   const options=[0,1,2].map(i=>({i,score:optionScore(strategy,life.preview(out,i),out)})).sort((a,b)=>b.score-a.score||a.i-b.i);
   out=life.nextDay(life.decide(out,options[0].i))
  }
  // No automatic job change, promotion, salary negotiation, or performance-review reward.
  if(out.offer||out.careerReview)throw Error('Unexpected career decision');
  const crisis=out.reports.at(-1)?.security?.event;
  out=life.continueMonth(out);
  if(medical.required(out)){interrupted='hospital';break}
  if(crisis&&['redundancy','dismissal','paycut'].includes(crisis.type)){interrupted=crisis.type;break}
  if(out.adventure&&(out.cash<0||out.health<30||out.happy<30)){interrupted=out.cash<0?'cash-shortfall':'wellbeing-warning';break}
 }
 const result={strategy,from:before.month,to:out.month,...(interrupted?{interrupted}:{}),cash:out.cash-before.cash,fund:out.fund-before.fund,health:out.health-before.health,mood:out.happy-before.mood,skills:out.skills-before.skills};
 return {...out,yearPlans:[...(s.yearPlans||[]),result].slice(-12)};
}
