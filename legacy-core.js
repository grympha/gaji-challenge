import {required as medicalRequired} from './medical.js';
// Fictional journey goals and endings; all thresholds are game rules, not real retirement advice.
export const MODES=['chapter','retirement'];
export const OUTCOMES=['freedom','balance','career','dreams','saver','resilience','foundations'];
const int=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
export const completed=s=>s.reports.length;
export const journeyAge=s=>22+Math.floor(completed(s)/12);
export const goalsDone=s=>Object.values(s.goals).filter(x=>x.done).length;
export const monthlyBasics=bills=>bills.total+30*bills.daily;
export function readiness(s,bills){
 const basics=monthlyBasics(bills),available=s.cash+s.fund+(s.lifetime?.retirement||0),target=basics*24,months=Math.max(0,Math.floor(available/Math.max(1,basics)));
 return {basics,available,target,months,clear:s.cash>=0&&s.carTerm===0&&s.houseTerm===0&&!(s.portfolio?.items||[]).some(a=>a.term>0),ready:available>=target&&s.cash>=0&&s.carTerm===0&&s.houseTerm===0&&!(s.portfolio?.items||[]).some(a=>a.term>0)};
}
export function hasPending(s){return Boolean(s.offer||s.careerReview&&s.careerReview.answers.length<3||s.hustle?.status==='active')}
export function eligible(s,mode,bills){
 if(!MODES.includes(mode)||!['plan','recap'].includes(s.phase)||hasPending(s)||s.ending||medicalRequired(s))return false;
 if(mode==='chapter')return completed(s)>=12;
 return journeyAge(s)>=60||(journeyAge(s)>=40&&readiness(s,bills).ready);
}
export function stage(s){const a=journeyAge(s);return a<25?'start':a<30?'foundation':a<40?'building':a<50?'midlife':a<60?'planning':'retirement'}
function outcome(s,bills,mode){
 const r=readiness(s,bills),g=goalsDone(s);
 if(s.cash<0)return 'resilience';
 if(r.ready&&(mode==='retirement'||journeyAge(s)>=40))return 'freedom';
 if(s.health>=70&&s.happy>=70&&g>=2&&r.months>=3)return 'balance';
 if((s.lifetime?.peak??s.level)>=3&&s.skills>=12)return 'career';
 if(g>=3)return 'dreams';
 if(r.months>=6)return 'saver';
 return 'foundations';
}
export function snapshot(s,mode,bills){
 const r=readiness(s,bills);
 return {v:1,id:s.seed+'-'+completed(s)+'-'+mode,mode,outcome:outcome(s,bills,mode),months:completed(s),age:journeyAge(s),track:s.track,level:s.level,cash:s.cash,fund:s.fund,coverage:r.months,health:s.health,mood:s.happy,skills:s.skills,experience:s.experience,goals:goalsDone(s),house:s.house,car:s.car,carTerm:s.carTerm,houseTerm:s.houseTerm,married:s.married,children:s.children,...(s.lifetime?{retirementFund:s.lifetime.retirement,educationFund:s.lifetime.education,peakCareer:s.lifetime.peak,retired:Boolean(s.lifetime.retired),childAge:s.lifetime.child?Math.floor((s.month-s.lifetime.child.born)/12):null}:{})};
}
export function finish(s,mode,bills){if(!eligible(s,mode,bills))throw Error('Ending is not available');return {...s,ending:snapshot(s,mode,bills)}}
export function reopen(s){if(!s.ending)throw Error('Journey not finished');const out={...s};delete out.ending;return out}
export function validRecord(r){
 return r?.v===1&&typeof r.id==='string'&&/^\d+-\d+-(chapter|retirement)$/.test(r.id)&&MODES.includes(r.mode)&&OUTCOMES.includes(r.outcome)&&int(r.months,12,10000)&&int(r.age,23,900)&&r.age===22+Math.floor(r.months/12)&&['tech','ops','sales'].includes(r.track)&&int(r.level,-1,4)&&int(r.cash,-100000000,100000000)&&int(r.fund,0,100000000)&&int(r.coverage,0,1000000)&&int(r.health,0,100)&&int(r.mood,0,100)&&int(r.skills,0,100000)&&int(r.experience,0,10000)&&int(r.goals,0,6)&&int(r.carTerm,0,48)&&int(r.houseTerm,0,120)&&['house','car','married','children'].every(k=>typeof r[k]==='boolean')&&(r.retirementFund===undefined||int(r.retirementFund,0,100000000)&&int(r.educationFund,0,100000000)&&int(r.peakCareer,-1,4)&&typeof r.retired==='boolean'&&(r.childAge===null||int(r.childAge,0,900)));
}
export function validEnding(s,bills){
 if(s.ending===undefined)return true;
 const r=s.ending;if(!validRecord(r))return false;
 const copy={...s};delete copy.ending;
 return eligible(copy,r.mode,bills)&&JSON.stringify(snapshot(copy,r.mode,bills))===JSON.stringify(r);
}
export function archive(raw,record){
 const old=Array.isArray(raw)?raw.filter(validRecord):[];
 if(record===undefined)return old.slice(-12);
 if(!validRecord(record))throw Error('Invalid chapter record');
 return [...old.filter(r=>r.id!==record.id),record].slice(-12);
}
const badge=(id,icon,ms,en,md,ed,done)=>({id,icon,title:[ms,en],desc:[md,ed],done:Boolean(done)});
export function achievements(s,bills){const r=readiness(s,bills),g=goalsDone(s);return [
 badge('first-job','💼','Kerjaya bermula','Career begins','Terima pekerjaan tetap pertama.','Accept your first permanent job.',(s.lifetime?.peak??s.level)>=0),
 badge('promotion','📈','Naik pangkat','Promotion','Capai tahap kedua atau lebih.','Reach the second career level or beyond.',(s.lifetime?.peak??s.level)>=1),
 badge('year','🗓️','Tahun pertama','First year','Lengkapkan 12 bulan.','Complete 12 months.',completed(s)>=12),
 badge('five','🌳','Lima tahun','Five years','Lengkapkan 60 bulan.','Complete 60 months.',completed(s)>=60),
 badge('reserve','🛟','Dana kukuh','Strong reserve','Dana kecemasan menampung tiga bulan kos asas permainan.','Emergency fund covers three game months of basic costs.',s.fund>=r.basics*3),
 badge('car','🚗','Kunci kereta','Car keys','Capai matlamat kereta.','Complete the car goal.',s.car),
 badge('house','🏡','Rumah sendiri','Own home','Capai matlamat rumah.','Complete the home goal.',s.house),
 badge('holiday','🏝️','Kenangan perjalanan','Travel memories','Capai matlamat percutian.','Complete the holiday goal.',s.goals.holiday.done),
 badge('education','🎓','Pembelajaran berterusan','Lifelong learning','Capai matlamat sijil profesional.','Complete the certificate goal.',s.goals.education.done),
 badge('goals','⭐','Pembina impian','Dream builder','Capai tiga matlamat pilihan.','Complete three optional goals.',g>=3),
 badge('balance','🌿','Keseimbangan','Wellbeing balance','Kesihatan dan gembira sekurang-kurangnya 80 selepas setahun.','Health and mood reach 80 after one year.',completed(s)>=12&&s.health>=80&&s.happy>=80),
 badge('freedom','🌅','Bersedia untuk persaraan','Retirement ready','24 bulan kos asas dan tiada baki ansuran.','24 months of game basics and no outstanding installments.',r.ready)
]}

export function normalizeYearPlans(raw,month){
 if(!Array.isArray(raw))return [];
 return raw.filter(r=>r&&['save','balance','skills'].includes(r.strategy)&&int(r.from,1,9988)&&int(r.to,r.from+(r.interrupted?0:1),r.from+12)&&r.to<=month&&(!r.interrupted||['redundancy','dismissal','paycut','hospital','health','burnout','family-emergency','vehicle-repair','property-repair','cash-shortfall','wellbeing-warning','planned-event','child-stage','retirement-age'].includes(r.interrupted))&&int(r.cash,-200000000,200000000)&&int(r.fund,-100000000,100000000)&&int(r.health,-100,100)&&int(r.mood,-100,100)&&int(r.skills,0,100000)).slice(-12);
}
