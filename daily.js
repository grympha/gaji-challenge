import {createSchedule,newGame,restore,summary,isReal} from './real.js';
// Calendar resets at Malaysia midnight, regardless of player locale.
export function malaysiaDate(date=new Date()){
 const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kuala_Lumpur',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date);
 const p=Object.fromEntries(parts.map(x=>[x.type,x.value]));
 return p.year+'-'+p.month+'-'+p.day;
}
export function validDate(d){
 if(typeof d!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(d))return false;
 const x=new Date(d+'T00:00:00Z');return !Number.isNaN(x.valueOf())&&x.toISOString().slice(0,10)===d;
}
export function dailyCode(date){if(!validDate(date))throw Error('Invalid date');return 'GC04-'+date.replaceAll('-','')}
export function dailySeed(date){let h=2166136261;for(const ch of dailyCode(date)){h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;}return h;}
export function newDaily(date){return newGame('normal','single',100,createSchedule(dailySeed(date)));}
export function restoreDaily(raw){
 try{
  const d=JSON.parse(raw);if(!validDate(d.date))return null;
  const s=restore(JSON.stringify(d.state)),canonical=newDaily(d.date);
  if(!isReal(s)||s.mode!==canonical.mode||s.profile!==canonical.profile||s.startFund!==canonical.startFund||s.schedule.some((e,i)=>e!==canonical.schedule[i]))return null;
  return {date:d.date,state:s};
 }catch{return null}
}
export function readBests(raw){
 try{
  const records=JSON.parse(raw);
  return Object.fromEntries(Object.entries(records||{}).filter(([d,b])=>validDate(d)&&Number.isInteger(b?.score)&&b.score>=0&&b.score<=100&&Number.isSafeInteger(b.total)&&Number.isSafeInteger(b.attempts)&&b.attempts>0).sort(([a],[b])=>b.localeCompare(a)).slice(0,90));
 }catch{return {}}
}
export function recordBest(raw,date,state){
 const records=readBests(raw),d=restoreDaily(JSON.stringify({date,state}));
 if(!d||d.state.phase!=='end')return records;
 const r=summary(d.state),old=records[date];
 // Persist only the top result for this device. Ties use final balance.
 const better=!old||r.score>old.score||r.score===old.score&&r.total>old.total;
 records[date]=better?{score:r.score,total:r.total,attempts:(old?.attempts||0)+1}:{...old,attempts:old.attempts+1};
 return Object.fromEntries(Object.entries(records).sort(([a],[b])=>b.localeCompare(a)).slice(0,90));
}
