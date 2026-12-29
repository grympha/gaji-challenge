// Real-Life Mode. Keep the classic engine unchanged for v0.1/v0.2 saves.
import * as classic from './game.js';
export const {MODES,EVENTS,CATS,createSchedule,validSchedule,getEvent}=classic;
export const PROFILES=[
 {id:'single',icon:'🧍',label:['Bujang','Single'],fixed:0,daily:8,desc:['Komitmen sendiri','Your own commitments']},
 {id:'couple',icon:'👫',label:['Berpasangan','Couple'],fixed:140,daily:12,desc:['Keperluan dua orang','Two-person household']},
 {id:'family',icon:'🏡',label:['Keluarga','Family'],fixed:260,daily:16,desc:['Keperluan rumah dan anak','Household and children']}
];
export const FUND_AMOUNTS=[0,100,200];
export const isReal=s=>s?.v===3;
const limit=(v)=>Math.max(0,Math.min(100,v));
const grocery=new Set([0,21,30,34]);
const modeOf=s=>MODES.find(m=>m.id===s.mode);
export const profileOf=s=>PROFILES.find(p=>p.id===s.profile);
export const budget=(modeId,profileId,fund=0)=>{
 const m=MODES.find(x=>x.id===modeId),p=PROFILES.find(x=>x.id===profileId);
 if(!m||!p||!FUND_AMOUNTS.includes(fund))throw Error('Unknown budget');
 return {salary:m.salary,fixed:m.fixed+p.fixed,daily:p.daily,fund,cash:m.salary-m.fixed-p.fixed-fund};
};
export function newGame(modeId='normal',profileId='single',startFund=100,schedule=createSchedule()){
 const b=budget(modeId,profileId,startFund);
 if(!validSchedule(schedule)||b.cash<0)throw Error('Invalid new game');
 return {v:3,mode:modeId,profile:profileId,startFund,schedule:[...schedule],day:1,cash:b.cash,fund:startFund,health:75,happy:75,pantry:0,fatigue:0,history:[],transfers:[],phase:'choice'};
}
export function optionOrder(s){
 if(!isReal(s))return [0,1,2];
 const order=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
 return order[(s.schedule[s.day-1]*11+s.schedule[1]*7+s.day*3)%6];
}
// A one-time fictional payroll correction or small bonus, announced before choice.
export function incomeEvent(s){
 if(!isReal(s))return 0;
 const day=10+(s.schedule[4]+s.schedule[12])%9;
 return s.day===day?(s.schedule[7]%2===0?50:-40):0;
}
export function previewChoice(s,index){
 const event=getEvent(s),o=event.options[index];if(!o)throw Error('Unknown option');
 if(!isReal(s))return {eventCash:o.cash,daily:0,fundUsed:0,adjustment:0,discount:0,pantryGain:0,fatigueGain:0,cashChange:o.cash,h:o.h,m:o.m,health:limit(s.health+o.h),happy:limit(s.happy+o.m),pantry:0,fatigue:0,stress:0};
 const eventId=s.schedule[s.day-1],p=profileOf(s),daily=p.daily,adjustment=incomeEvent(s);
 const discount=event.cat===0&&!grocery.has(eventId)&&s.pantry>0&&o.cash<0?Math.min(8,-o.cash):0;
 const eventCash=o.cash+discount;
 const fundUsed=event.cat===4&&eventCash<0?Math.min(s.fund,-eventCash):0;
 const cashChange=eventCash-daily+fundUsed+adjustment;
 const pantryGain=grocery.has(eventId)?[3,2,1][index]:0;
 const fatigueGain=o.cash>0&&o.h<=-3?2:0;
 const stress=s.cash+cashChange<0?3:0;
 const health=limit(s.health+o.h-2-(s.fatigue>0?3:0));
 const happy=limit(s.happy+o.m-3-(s.fatigue>0?1:0)-stress);
 return {eventCash,daily,fundUsed,adjustment,discount,pantryGain,fatigueGain,cashChange,h:health-s.health,m:happy-s.happy,health,happy,pantry:Math.min(6,s.pantry-(discount>0?1:0)+pantryGain),fatigue:Math.min(3,Math.max(0,s.fatigue-1)+fatigueGain),stress};
}
export function choice(s,index){
 if(!isReal(s))return classic.choice(s,index);
 if(s.phase!=='choice'||!Number.isInteger(index)||index<0||index>2)throw Error('Invalid decision');
 const v=previewChoice(s,index),cash=s.cash+v.cashChange,fund=s.fund-v.fundUsed;
 return {...s,cash,fund,health:v.health,happy:v.happy,pantry:v.pantry,fatigue:v.fatigue,phase:'review',
  history:[...s.history,{day:s.day,index,cash:v.cashChange,eventCash:v.eventCash,daily:v.daily,fundUsed:v.fundUsed,adjustment:v.adjustment,discount:v.discount,pantryGain:v.pantryGain,fatigueGain:v.fatigueGain,h:v.h,m:v.m,stress:v.stress,balance:cash,fund}]};
}
export function advance(s){return classic.advance(s);}
export function transfer(s,amount){
 if(!isReal(s)||s.phase!=='choice'||!Number.isSafeInteger(amount)||amount===0||amount%50!==0||amount>0&&s.cash<amount||amount<0&&s.fund< -amount)throw Error('Invalid fund transfer');
 const list=s.transfers.filter(t=>t.day!==s.day),net=(s.transfers.find(t=>t.day===s.day)?.amount||0)+amount;
 if(net!==0)list.push({day:s.day,amount:net});
 return {...s,cash:s.cash-amount,fund:s.fund+amount,transfers:list};
}
export const BADGES=[
 {id:'budget',icon:'👑',title:['Raja Bajet','Budget Champion'],desc:['Simpan sekurang-kurangnya 20% gaji.','Keep at least 20% of salary.']},
 {id:'reserve',icon:'🛟',title:['Perisai Kecemasan','Emergency Shield'],desc:['Dana akhir sekurang-kurangnya RM100.','End with at least RM100 in the fund.']},
 {id:'hero',icon:'🛠️',title:['Wira Kecemasan','Emergency Hero'],desc:['Guna dana kecemasan dan tamat tanpa baki negatif.','Use the fund and finish without a shortfall.']},
 {id:'wellbeing',icon:'💚',title:['Survivor Sihat','Healthy Survivor'],desc:['Kesihatan ≥70 dan gembira ≥60.','Health ≥70 and mood ≥60.']},
 {id:'side',icon:'💼',title:['Rezeki Tambahan','Side Hustler'],desc:['Jana RM100 melalui peluang sampingan.','Earn RM100 from side opportunities.']},
 {id:'steady',icon:'⭐',title:['Kekal Stabil','Steady Survivor'],desc:['Baki wang tidak pernah negatif selepas keputusan.','Never finish a decision with negative cash.']}
];
export function summary(s){
 if(!isReal(s)){const old=classic.summary(s);return {...old,total:s.cash,fund:0,badges:[]};}
 const m=modeOf(s),b=budget(s.mode,s.profile,s.startFund),total=s.cash+s.fund;
 const earned=s.history.reduce((n,x)=>n+Math.max(0,x.eventCash)+Math.max(0,x.adjustment),0);
 const spent=b.fixed+s.history.reduce((n,x)=>n+Math.max(0,-x.eventCash)+Math.max(0,-x.adjustment)+x.daily,0);
 const moneyScore=limit(Math.max(0,total)/(m.salary*0.38)*100);
 const score=Math.round(Math.max(0,Math.min(100,moneyScore*0.5+s.health*0.25+s.happy*0.25-(s.cash<0?10:0))));
 const rank=s.cash<0||total<0?['Cuba Lagi','Try Again']:s.health<40||s.happy<40?['Cari Keseimbangan','Find Balance']:score>=85?['Raja Bajet','Budget Champion']:score>=70?['Bijak Berbelanja','Smart Spender']:['Survivor Gaji','Payday Survivor'];
 const badges=[];
 if(total>=m.salary*.2&&s.cash>=0)badges.push('budget');
 if(s.fund>=100&&s.cash>=0)badges.push('reserve');
 if(s.history.some(x=>x.fundUsed>0)&&s.cash>=0)badges.push('hero');
 if(s.health>=70&&s.happy>=60)badges.push('wellbeing');
 if(s.history.reduce((n,x)=>n+Math.max(0,x.eventCash),0)>=100)badges.push('side');
 if(s.history.length===30&&s.history.every(x=>x.balance>=0))badges.push('steady');
 return {score,rank,earned,spent,total,fund:s.fund,badges,essentials:s.history.reduce((n,x)=>n+x.daily,0),fundUsed:s.history.reduce((n,x)=>n+x.fundUsed,0),foodSavings:s.history.reduce((n,x)=>n+x.discount,0)};
}
export function restore(raw){
 try{
  const s=JSON.parse(raw);if(s.v!==3)return classic.restore(raw);
  if(!validSchedule(s.schedule)||!Array.isArray(s.history)||s.history.length>30||!Array.isArray(s.transfers)||s.transfers.length>30||!['choice','review','end'].includes(s.phase)||!Number.isInteger(s.day)||s.day<1||s.day>30)return null;
  let r=newGame(s.mode,s.profile,s.startFund,s.schedule);
  const byDay=new Map();
  for(const tx of s.transfers){
   if(!Number.isInteger(tx.day)||tx.day<1||tx.day>s.day||byDay.has(tx.day)||!Number.isSafeInteger(tx.amount)||tx.amount===0||tx.amount%50!==0)return null;
   byDay.set(tx.day,tx.amount);
  }
  for(let i=0;i<s.history.length;i++){
   if(s.history[i].day!==i+1)return null;
   if(byDay.has(r.day))r=transfer(r,byDay.get(r.day));
   r=choice(r,s.history[i].index);
   if(i<s.history.length-1||s.phase!=='review')r=advance(r);
  }
  if(r.phase==='choice'&&byDay.has(r.day))r=transfer(r,byDay.get(r.day));
  if(r.phase!==s.phase||r.day!==s.day)return null;
  return r;
 }catch{return null;}
}
