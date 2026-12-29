import * as medical from './medical.js';
import * as city from './city.js';
import * as adventure from './adventure.js';
import * as portfolio from './portfolio.js';
import * as homes from './homes.js';
import * as events from './milestone-plans.js';
import * as look from './lifestyle.js';
import * as lifetime from './lifetime.js';
// A separate continuous, fictional life journey. The daily competition stays unchanged.
import * as real from './real.js';
import * as fast from './life-events.js';
import * as career from './career.js';
import * as workshop from './workshop.js';
import {normalize as normalizeLifestyle} from './lifestyle.js';
import {pending as hustlePending,valid as validHustle} from './hustle.js';
import {validEnding,normalizeYearPlans} from './legacy-core.js';
import * as vehicle from './vehicles.js';
import * as employment from './employment.js';
const {MODES,PROFILES,createSchedule,validSchedule}=real;
export const getEvent=g=>fast.isFast(g)?fast.event(g):real.getEvent(g);
export const optionOrder=g=>fast.isFast(g)?fast.optionOrder(g):real.optionOrder(g);
export const isFast=fast.isFast;
export const decisionSpan=fast.span;
export const QUICK_DECISIONS=fast.DAYS.length;
export const reviewQuestion=career.reviewQuestion,reviewOptions=career.reviewOptions,reviewResult=r=>r.v===2?workshop.result(r):career.result(r);
export const reviewPending=s=>Boolean(s.careerReview&&!career.finished(s.careerReview));
export const TRACKS=[
 {id:'tech',icon:'💻',name:['Teknologi & Sokongan','Technology & Support'],roles:[['Pegawai Sokongan Junior','Junior IT Support',2200],['Pakar Sokongan','Support Specialist',3000],['Pakar Sokongan Kanan','Senior Support Specialist',4100],['Ketua Pasukan','Team Lead',5400],['Pengurus Operasi Teknologi','Technology Operations Manager',7200]]},
 {id:'ops',icon:'📋',name:['Operasi & Pentadbiran','Operations & Administration'],roles:[['Pembantu Operasi','Operations Assistant',2100],['Eksekutif Operasi','Operations Executive',2900],['Eksekutif Kanan','Senior Executive',3900],['Penyelia Operasi','Operations Supervisor',5200],['Pengurus Operasi','Operations Manager',6900]]},
 {id:'sales',icon:'🤝',name:['Jualan & Perkhidmatan','Sales & Service'],roles:[['Pembantu Jualan','Sales Assistant',2100],['Eksekutif Jualan','Sales Executive',2900],['Eksekutif Akaun Kanan','Senior Account Executive',4000],['Ketua Jualan','Sales Lead',5400],['Pengurus Jualan','Sales Manager',7100]]}
];
export const GOALS=[
 {id:'holiday',icon:'🏝️',title:['Percutian','Holiday'],target:800,desc:['Rehat dan cipta kenangan.','Take a break and make memories.']},
 {id:'wedding',icon:'💍',title:['Perkahwinan','Wedding'],target:5500,desc:['Raikan perkahwinan; komitmen pasangan bermula bulan depan.','Celebrate your wedding; couple commitments start next month.']},
 {id:'car',icon:'🚗',title:['Kereta','Car'],target:4000,desc:['Deposit permainan; RM300/bulan untuk 36 bulan + RM90 penyelenggaraan.','Game deposit; RM300/month for 36 months + RM90 upkeep.']},
 {id:'house',icon:'🏡',title:['Rumah','House'],target:12000,desc:['Deposit permainan; RM700/bulan untuk 120 bulan + RM200 kos rumah.','Game deposit; RM700/month for 120 months + RM200 home costs.']},
 {id:'umrah',icon:'🕌',title:['Umrah','Umrah'],target:8000,desc:['Simpan untuk perjalanan ibadah, jika ini matlamat anda.','Save for a pilgrimage, if this is your goal.']},
 {id:'education',icon:'🎓',title:['Sijil profesional','Professional certificate'],target:600,desc:['Naik taraf kemahiran (+3) apabila selesai.','Upgrade skills (+3) when completed.']}
];
const clamp=n=>Math.max(0,Math.min(100,n));
const int=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const track=id=>TRACKS.find(x=>x.id===id);
const goal=id=>GOALS.find(x=>x.id===id);
export function goalFor(s,id){const g=goal(id);if(g&&events.plan(s,id)&&events.hasGoal(id,events.plan(s,id)))return {...g,target:events.target(s,id,g.target),desc:['Bajet mengikut pelan acara anda.','Budget from your interactive event plan.']};if(id==='house'&&g&&(s.houseChoice||s.houseKind)){const h=homes.selected(s);return {...g,icon:h.icon,title:['Rumah: '+h.label[0],'Home: '+h.label[1]],target:h.deposit,desc:['Deposit RM'+h.deposit+' · RM'+h.payment+'/bulan × '+h.term+' bulan + RM'+h.upkeep+' kos rumah.','RM'+h.deposit+' deposit · RM'+h.payment+'/month × '+h.term+' months + RM'+h.upkeep+' upkeep.']}}if(id!=='car'||!g)return g;const v=vehicle.selected(s);return {...g,icon:v.icon,title:['Kenderaan: '+v.label[0],'Vehicle: '+v.label[1]],target:v.deposit,desc:['Deposit RM'+v.deposit+' · RM'+v.payment+'/bulan × '+v.term+' bulan + RM'+v.upkeep+' kos penjagaan.','RM'+v.deposit+' deposit · RM'+v.payment+'/month × '+v.term+' months + RM'+v.upkeep+' upkeep.']}}
export const goalsFor=s=>GOALS.map(g=>goalFor(s,g.id));
export const jobSecurity=employment.get;
export function enableAdventure(s){const n=medical.enable(adventure.enable(s));return n?.medical&&n.phase==='plan'?adventure.prepare(n):n}
export const monthAdventure=adventure.monthPreview;
export const profile=s=>s.children&&!lifetime.childIndependent(s)?'family':s.married?'couple':'single';
export const role=s=>lifetime.retired(s)?['Pesara','Retired']:s.level<0?employment.get(s).losses>0?['Mencari kerja semula','Seeking re-employment']:['Graduan mencari kerja','Graduate seeking work']:track(s.track).roles[s.level].slice(0,2);
export const monthlySalary=s=>s.level<0?0:Math.max(0,track(s.track).roles[s.level][2]+s.bonus-employment.get(s).payCut);
export const totalSavings=s=>s.cash+s.fund+Object.values(s.goals).reduce((n,g)=>n+g.saved,0)+events.additionalSavings(s)+lifetime.balance(s);
export const age=s=>22+Math.floor((s.month-1)/12);
export const enableLifetime=s=>lifetime.enable(s);
export const retirementPreview=(s,action,ap,bills)=>lifetime.monthPreview(s,action,ap,bills);
export const retireLife=s=>{if(medical.required(s))throw Error('Recovery required');return lifetime.retire(s,monthlyBills(s))};
const mark=(s,id,title)=>({...s,milestones:[...s.milestones,{month:s.month,id,title}]});
export function newLife(trackId='tech',seed=crypto.getRandomValues(new Uint32Array(1))[0]){
 if(!track(trackId)||!int(seed,0,4294967295))throw Error('Invalid life');
 return {v:1,seed,month:1,phase:'plan',track:trackId,level:-1,bonus:0,experience:0,monthsInRole:0,skills:0,jobChanges:0,company:0,applications:0,cash:650,fund:100,health:80,happy:75,pantry:0,fatigue:0,married:false,children:false,car:false,house:false,carTerm:0,houseTerm:0,goals:Object.fromEntries(GOALS.map(g=>[g.id,{saved:0,done:false,month:null}])),milestones:[{month:1,id:'graduate',title:['Tamat pengajian','Graduated']}],reports:[],game:null,start:null,plan:null,offer:null};
}
export function monthlyBills(s){
 const family=PROFILES.find(p=>p.id===profile(s)).fixed,child=lifetime.childCharge(s);
 const home=homes.owned(s),homePayment=s.houseTerm>0?(home?.payment||0):0;
 const housing=s.house?home.upkeep:s.level<0&&!lifetime.retired(s)&&employment.get(s).losses===0?280:600,v=vehicle.owned(s),upkeep=v?.upkeep||0,payment=s.carTerm>0?(v?.payment||0):0;
 const extras=portfolio.obligations(s),premium=medical.premium(s);return {housing,family,carUpkeep:upkeep,carInstallment:payment,houseInstallment:homePayment,total:housing+family+child+upkeep+payment+homePayment+extras.total+premium,...(lifetime.get(s)?{childCosts:child}:{}),...(s.medical?{insurance:premium}:{}),daily:PROFILES.find(p=>p.id===profile(s)).daily,...(s.portfolio?{extraAssets:extras}:{} )};
}
export function promotionRequirement(s){
 if(s.level<0||s.level>=4)return null;
 return {months:[2,3,4,5][s.level],skills:[3,7,12,18][s.level]};
}
export function careerActions(s){
 const mk=(id,icon,title,desc,cost,skill,income,available=true,extra={})=>({id,icon,title,desc,cost,skill,income,available,...extra});
 if(medical.required(s))return [mk('hospital','🏥',['Cuti rawatan & pemulihan','Hospital leave & recovery'],['Pulihkan kesihatan sebelum kembali bekerja; tiada kenaikan pangkat atau pengalaman kerja bulan ini.','Recover before returning to work; no promotion or work experience this month.'],0,0,lifetime.retired(s)?lifetime.payout(s):s.level>=0?monthlySalary(s):0,true,{recovery:true})];
 if(lifetime.retired(s))return [mk('retire-life','🌅',['Kehidupan persaraan','Retirement life'],['Tiada gaji. Gunakan pengeluaran dana persaraan yang dirancang dan pendapatan sewaan.','No salary. Use planned retirement fund withdrawals and rental income.'],0,0,lifetime.payout(s),true,{rest:true})];
 if(s.level<0)return [
 mk('apply','📨',['Mohon kerja & temuduga','Apply and interview'],employment.get(s).losses>0?['Gunakan pengalaman sebelum ini untuk mencari kerja baharu.','Use your past experience to find a new job.']:['Cari jawatan permulaan. Temuduga kerjaya selepas bulan ini.','Seek an entry role. Attend a career interview at month end.'],30,1,650,true,{offer:'job'}),
 mk('intern','🧑‍💻',['Latihan industri','Internship'],['Elaun latihan dan pengalaman. Penilaian kerjaya selepas bulan ini.','Training allowance and experience. Career assessment at month end.'],20,2,900,true,{offer:'job',work:true}),
 mk('portfolio','📚',['Bina portfolio','Build a portfolio'],['Tambah kemahiran sebelum mencari kerja.','Build skills before applying.'],80,3,650),
 mk('parttime','💼',['Kerja sambilan','Part-time work'],['Pendapatan sementara, tanpa tawaran tetap.','Temporary income, without a permanent offer.'],0,1,1100,true,{work:true})];
 const salary=monthlySalary(s),p=promotionRequirement(s),eligible=p&&s.monthsInRole>=p.months&&s.skills>=p.skills;
 const actions=[
 mk('work','🎯',['Fokus prestasi','Focus on performance'],['Bina pengalaman dan kemahiran melalui kerja.','Build experience and skills through work.'],0,1,salary),
 mk('train','📚',['Tingkatkan kemahiran','Upskill'],['Kursus permainan; +3 kemahiran selepas bulan ini.','Simulated course; +3 skills at month end.'],120,3,salary),
 mk('rest','🌿',['Seimbang kerja & hidup','Work-life balance'],['Mulakan bulan dengan tambahan kesihatan dan gembira.','Start the month with extra health and mood.'],0,0,salary,true,{rest:true})];
 if(employment.get(s).warnings>0||employment.get(s).performance<60)actions.push(mk('improve','📝',['Pelan penambahbaikan prestasi','Performance improvement plan'],['Bekerjasama dengan penyelia; tingkatkan prestasi.','Work with your supervisor to improve performance.'],40,2,salary));
 actions.push(mk('coast','⏳',['Abaikan maklum balas','Ignore feedback'],['Tiada kos, tetapi prestasi kerja menurun.','No extra cost, but job performance falls.'],0,0,salary));
 if(p)actions.push(mk('promote','📈',['Mohon kenaikan pangkat','Apply for promotion'],['Syarat: '+p.months+' bulan dalam jawatan, '+p.skills+' kemahiran.','Requires '+p.months+' months in role, '+p.skills+' skills.'],25,1,salary,Boolean(eligible),{offer:'promotion'}));
 actions.push(mk('new-company','🔄',['Tukar syarikat','Change company'],['Selepas 2 bulan pengalaman; jawatan sama, gaji baharu +RM200 (had bonus RM600).','After 2 months’ experience; same title, salary +RM200 (bonus cap RM600).'],35,1,salary,s.experience>=2&&(s.bonus<600||employment.get(s).payCut>0),{offer:'company'}));
 for(const tr of TRACKS.filter(x=>x.id!==s.track))actions.push(mk('switch-'+tr.id,tr.icon,['Tukar bidang: '+tr.name[0],'Change field: '+tr.name[1]],['Selepas 3 bulan pengalaman dan 3 kemahiran. Mungkin turun satu tahap.','After 3 months’ experience and 3 skills. May move down one level.'],45,1,salary,s.experience>=3&&s.skills>=3,{offer:'switch',target:tr.id}));
 return actions;
}
const monthlySeed=s=>(s.seed+Math.imul(s.month,0x9e3779b9))>>>0;
const finances=g=>({cash:g.cash,fund:g.fund,health:g.health,happy:g.happy,pantry:g.pantry,fatigue:g.fatigue});
function baseGame(start,schedule){
 const g=real.newGame('normal',start.profile,0,schedule);
 return {...g,cash:start.cash,fund:start.fund,health:start.health,happy:start.happy,pantry:start.pantry,fatigue:start.fatigue};
}
export function startMonth(s,actionId,pace='full',interactiveCareer=false,security=false){
 if(!['full','quick'].includes(pace))throw Error('Invalid pace');
 if(s.phase!=='plan'||hustlePending(s)||s.ending)throw Error('Finish active side mission before starting month');
 const a=careerActions(s).find(x=>x.id===actionId);if(!a?.available)throw Error('Career action unavailable');
 if(a.recovery||lifetime.retired(s))pace='quick';
 if(lifetime.childPending(s)&&!a.recovery)throw Error('Choose your child’s new life stage first');
 const bills=monthlyBills(s);
 if(!adventure.canStart(s))throw Error('Choose the monthly life situation first');
 const ap=adventure.monthPreview(s,a.income),income=ap?ap.netSalary+ap.rental+ap.extraIncome:a.income,savings=lifetime.monthPreview(s,a,ap,bills),cost=a.cost+(ap?.expense||0)+(savings?.total||0);
 const cityReport=city.report(s);
 s=lifetime.applyMonth(adventure.commit(s,ap),savings);
 const start={cash:s.cash+income-bills.total-cost,fund:s.fund,health:clamp(s.health+(a.rest?8:0)+(ap?.h||0)),happy:clamp(s.happy+(a.rest?8:0)+(ap?.m||0)),pantry:s.pantry,fatigue:a.rest||ap&&Object.values(ap.leave).some(n=>n>0)?0:s.fatigue,profile:profile(s)};
 if(pace==='quick'){start.context={...fast.contextFor(s),...(a.recovery?{recovery:true}:{})};start.daily=bills.daily;start.recent=s.reports.flatMap(r=>r.events||[]).slice(-16)}
 const game=pace==='quick'?fast.newGame(start,fast.schedule(monthlySeed(s),start.context,start.recent)):baseGame(start,createSchedule(monthlySeed(s)));
 return medical.observe({...s,...finances(game),phase:'play',game,start,offer:null,...(interactiveCareer?{careerReview:null}:{}),plan:{...(savings?{lifetime:savings}:{}),...(cityReport?{city:cityReport}:{}),...(s.medical?{medicalV:1}:{}),...(security?{securityV:1}:{}),...(interactiveCareer?{careerV:interactiveCareer===2?2:1}:{}),...(pace==='quick'?{pace:'quick'}:{}),...(ap?{adventureV:1,adventure:ap,jobIncome:a.income}:{}),id:a.id,title:a.title,income,cost,skill:a.skill,offer:a.offer||null,target:a.target||null,work:!a.recovery&&(s.level>=0||Boolean(a.work)),employed:s.level>=0,bills,opening:s.cash+s.fund,level:s.level,track:s.track}});
}
// Advance the existing eight-turn quick month from a completed city routine. No new
// accounting rules, no automatic career reviews/offers, and mandatory health recovery remains.
export function runCityMonth(s,actionId,careerVersion=true){
 if(!city.available(s)||!city.complete(s)||!adventure.canStart(s))throw Error('Finish routine and monthly plan first');
 const strategy=city.strategy(s);let out=startMonth(s,actionId,'quick',careerVersion,true);
 out={...out,plan:{...out.plan,cityRun:true}};
 while(out.phase==='play'){
  if(medical.required(out)&&out.plan.id!=='hospital'){out=emergencyTransition(out);break}
  const choice=[0,1,2].map(i=>{const v=preview(out,i),low=out.health<40?3:1,mood=out.happy<35?2:1;
   return {i,score:v.cashChange*(strategy==='save'?1:strategy==='balance'?.35:.45)+v.h*3*low+v.m*2*mood+v.skill*(strategy==='skills'?70:20)+(v.lead?10:0)}
  }).sort((a,b)=>b.score-a.score||a.i-b.i)[0].i;
  out=nextDay(decide(out,choice));
 }
 return out;
}
export function preview(s,i){if(s.phase!=='play')throw Error('Not playing');return fast.isFast(s.game)?fast.preview(s.game,i):real.previewChoice(s.game,i)}
export function decide(s,i){if(s.phase!=='play')throw Error('Not playing');const g=fast.isFast(s.game)?fast.decide(s.game,i):real.choice(s.game,i);return medical.observe({...s,...finances(g),game:g})}
// Complete only remaining budget turns, prioritising wellbeing. No new career assessment
// or offer is generated after a critical medical episode.
export function emergencyTransition(s){
 if(s.phase!=='play'||!medical.required(s)||s.plan.id==='hospital')throw Error('No emergency transition');
 let out=s;
 while(out.phase==='play'){
  if(out.game.phase==='choice'){
   const best=[0,1,2].map(i=>{const v=preview(out,i);return {i,score:v.h*25+v.m*6+Math.max(-300,Math.min(300,v.eventCash||0))*.12}}).sort((a,b)=>b.score-a.score||a.i-b.i)[0].i;
   out=decide(out,best);
  }
  out=nextDay(out);
 }
 return out
}
export function reserve(s,amount){
 if(s.ending)throw Error('Journey finished');
 if(!int(Math.abs(amount),50,50))throw Error('Invalid reserve transfer');
 if(s.phase==='play'){const g=fast.isFast(s.game)?fast.transfer(s.game,amount):real.transfer(s.game,amount);return {...s,...finances(g),game:g}}
 if(!['plan','recap'].includes(s.phase)||amount>0&&s.cash<amount||amount<0&&s.fund< -amount)throw Error('Insufficient cash or reserve');
 return {...s,cash:s.cash-amount,fund:s.fund+amount}
}
function offerFor(s){
 const p=s.plan;if(!p.offer||p.medicalV===1&&p.medicalEmergency===1)return null;
 if(p.offer==='job')return {type:'job',track:s.track,level:employment.recoveryLevel(s),bonus:0};
 if(p.offer==='promotion')return {type:'promotion',track:s.track,level:s.level+1,bonus:s.bonus,...(employment.get(s).payCut?{payCut:employment.get(s).payCut}:{})};
 if(p.offer==='company')return {type:'company',track:s.track,level:s.level,bonus:Math.min(600,s.bonus+200)};
 if(p.offer==='switch')return {type:'switch',track:p.target,level:Math.max(0,s.level-1),bonus:0};
 return null
}
export function offerSalary(o){return Math.max(0,track(o.track).roles[o.level][2]+o.bonus-(o.payCut||0))}
export function offerRole(o){return track(o.track).roles[o.level].slice(0,2)}
function expectedReview(s){
 if(![1,2].includes(s.plan?.careerV)||s.plan.medicalV===1&&(s.plan.id==='hospital'||s.plan.medicalEmergency===1))return null;
 const kind=s.plan.offer||(s.plan.employed&&s.month%3===0?'performance':null);
 return kind?(s.plan.careerV===2?workshop.create:career.createReview)(kind,kind==='switch'?s.plan.target:s.plan.track,(monthlySeed(s)^0x3ad1746b)>>>0):null;
}
export function nextDay(s){
 if(s.phase!=='play')throw Error('Not playing');
 const game=fast.isFast(s.game)?fast.advance(s.game):real.advance(s.game);if(game.phase!=='end')return medical.observe({...s,game,...finances(game)});
 const extra=game.history.reduce((n,x)=>n+Math.max(0,x.eventCash)+Math.max(0,x.adjustment),0);
 const expenses=game.history.reduce((n,x)=>n+Math.max(0,-x.eventCash)+Math.max(0,-x.adjustment)+x.daily,0);
 const spent=s.plan.bills.total+s.plan.cost+expenses,close=game.cash+game.fund;
 s=medical.observe({...s,...finances(game)});
 const review=expectedReview(s);
 const report={...(s.plan.lifetime?{lifetime:s.plan.lifetime}:{}),...(s.plan.city?{city:s.plan.city}:{}),...(s.plan.cityRun?{cityRun:true}:{}),...(s.plan.adventureV===1?{adventure:s.plan.adventure}:{}),...(fast.isFast(game)?{pace:'quick',events:[...game.schedule],eventSkills:game.skill,lead:game.lead}:{}),month:s.month,role:role(s),income:s.plan.income,extra,spent,opening:s.plan.opening,closing:close,change:close-s.plan.opening,health:game.health,happy:game.happy};
 let out={...s,game,...finances(game),phase:'recap',...(fast.isFast(game)?{lead:game.lead}:{}),skills:s.skills+s.plan.skill+(fast.isFast(game)&&s.plan.id!=='hospital'?game.skill:0),experience:s.experience+(s.plan.work?1:0),monthsInRole:s.monthsInRole+(s.plan.employed&&s.plan.id!=='hospital'?1:0),applications:s.applications+(s.plan.offer==='job'?1:0),reports:[...s.reports,report],offer:review?null:offerFor(s),...([1,2].includes(s.plan.careerV)?{careerReview:review}:{}),carTerm:Math.max(0,s.carTerm-1),houseTerm:Math.max(0,s.houseTerm-1)};
 if(s.carTerm===1)out=mark(out,'car-paid',['Bayaran kenderaan selesai','Vehicle installment term completed']);
 if(s.houseTerm===1)out=mark(out,'house-paid',['Bayaran rumah selesai','House installment term completed']);
 out=medical.close(adventure.settle(portfolio.settle(out)));return review?out:employment.apply(out)
}
export function answerCareer(s,index){
 if(s.phase!=='recap'||!reviewPending(s))throw Error('No pending career review');
 if(s.careerReview.v!==1)throw Error('Use practical task controls');
 return settleCareer(s,career.answer(s.careerReview,index));
}
export function editWorkshop(s,action,id){
 if(s.phase!=='recap'||!reviewPending(s)||s.careerReview.v!==2)throw Error('No practical task');
 return {...s,careerReview:workshop.edit(s.careerReview,action,id)};
}
export function submitWorkshop(s){
 if(s.phase!=='recap'||!reviewPending(s)||s.careerReview.v!==2)throw Error('No practical task');
 return settleCareer(s,workshop.submit(s.careerReview));
}
function settleCareer(s,r){
 const outcome=reviewResult(r);
 if(!outcome)return {...s,careerReview:r};
 const reports=s.reports.map((q,i)=>i===s.reports.length-1?{...q,career:{kind:r.kind,...outcome}}:q);
 return employment.apply({...s,careerReview:r,reports,skills:s.skills+outcome.skill,offer:outcome.passed&&r.kind!=='performance'?offerFor(s):null},outcome);
}
export function negotiateCareer(s,amount){
 const r=s.careerReview,outcome=r&&reviewResult(r);
 if(s.phase!=='recap'||!s.offer||!outcome?.passed||r.kind==='performance')throw Error('No negotiable offer');
 const offer=career.negotiatedBonus(s.offer,outcome.points,amount);
 const reports=s.reports.map((q,i)=>i===s.reports.length-1?{...q,negotiation:offer.negotiation}:q);
 return {...s,offer,reports};
}
export function resolveOffer(s,accept){
 if(s.phase!=='recap'||!s.offer||typeof accept!=='boolean')throw Error('No offer');
 const o=s.offer;if(!accept)return {...s,offer:null};
 const changed=o.type==='company'||o.type==='switch';
 let out={...s,offer:null,track:o.track,level:o.level,bonus:o.bonus,company:s.company+(o.type==='job'||changed?1:0),jobChanges:s.jobChanges+(changed?1:0),monthsInRole:o.type==='company'?s.monthsInRole:0};
 out=employment.onOfferAccepted(out,o);
 return mark(s.lifetime?lifetime.enable(out):out,o.type,o.type==='job'?['Kerja pertama: '+offerRole(o)[0],'First job: '+offerRole(o)[1]]:o.type==='promotion'?['Naik pangkat: '+offerRole(o)[0],'Promoted: '+offerRole(o)[1]]:['Kerjaya baharu: '+offerRole(o)[0],'New job: '+offerRole(o)[1]])
}
export function continueMonth(s){
 if(s.phase!=='recap'||s.offer||reviewPending(s)||hustlePending(s)||s.ending)throw Error('Resolve career review or offer first');
 return adventure.prepare({...s,month:s.month+1,phase:'plan',game:null,start:null,plan:null,offer:null,...(s.careerReview!==undefined?{careerReview:null}:{})})
}
export function allocateGoal(s,id,amount){
 if(s.ending)throw Error('Journey finished');
 const g=goalFor(s,id),record=s.goals[id];
 if(!['plan','recap'].includes(s.phase)||!g||record.done||!Number.isSafeInteger(amount)||amount===0||amount>0&&(amount>s.cash||record.saved+amount>g.target)||amount<0&&-amount>record.saved)throw Error('Invalid goal allocation');
 return {...s,cash:s.cash-amount,goals:{...s.goals,[id]:{...record,saved:record.saved+amount}}}
}
export function completeGoal(s,id,viaEvent=false){
 if(events.plan(s,id)&&!viaEvent)throw Error('Complete through event planner');
 if(s.ending||medical.required(s))throw Error('Recovery required before finishing goals');
 const g=goalFor(s,id),r=s.goals[id];
 if(!['plan','recap'].includes(s.phase)||!g||r.done||r.saved!==g.target)throw Error('Goal not funded');
 let out={...s,goals:{...s.goals,[id]:{saved:0,done:true,month:s.month}}};
 if(id==='wedding')out={...out,married:true,happy:clamp(out.happy+12)};
 if(id==='car'){const v=vehicle.selected(s);out={...out,car:true,carTerm:v.term,...(s.vehicleChoice?{vehicleKind:v.id,vehicleChoice:v.id}:{}),happy:clamp(out.happy+6)}}
 if(id==='house'){const h=homes.selected(s);out={...out,house:true,houseTerm:h.term,...(s.houseChoice?{houseKind:h.id,houseChoice:h.id}:{}),happy:clamp(out.happy+10)}}
 if(id==='holiday')out={...out,health:clamp(out.health+10),happy:clamp(out.happy+15),fatigue:0};
 if(id==='umrah')out={...out,happy:clamp(out.happy+10)};
 if(id==='education')out={...out,skills:out.skills+3};
 return mark(out,id,[g.title[0]+' tercapai',g.title[1]+' achieved'])
}
export function purchasePrimary(s,kind,id){
 if(!['plan','recap'].includes(s.phase)||s.ending||medical.required(s))throw Error('Purchase unavailable');
 const key=kind==='vehicle'?'car':kind==='home'?'house':null;
 if(!key||s.goals[key].done)throw Error('Primary asset already owned');
 const next=kind==='vehicle'?vehicle.choose(s,id):homes.choose(s,id),g=goalFor(next,key),remaining=g.target-next.goals[key].saved;
 if(next.cash<remaining)throw Error('Insufficient deposit');
 return completeGoal(remaining?allocateGoal(next,key,remaining):next,key);
}
export function growFamily(s,viaEvent=false){
 if(events.plan(s,'family')&&!viaEvent)throw Error('Complete family preparation first');
 if(s.ending)throw Error('Journey finished');
 if(!['plan','recap'].includes(s.phase)||!s.married||s.children)throw Error('Family choice unavailable');
 const out=mark({...s,children:true,happy:clamp(s.happy+6)},'family',['Mula keluarga','Family grows']);return s.lifetime?lifetime.enable(out):out
}
export function completeEvent(s,kind){
 const p=events.plan(s,kind);if(!events.ready(s,kind)||medical.required(s))throw Error('Event not ready');
 const q=events.quote(kind,p.choices),remaining=q.cost-events.saved(s,kind,p);
 let out=remaining?events.fund(s,kind,remaining):s;
 if(events.hasGoal(kind,p))out=completeGoal(out,events.PLANS[kind].goal,true);
 else {
  if(kind==='family')out=growFamily(out,true);
  else if(kind==='holiday')out=mark({...out,health:clamp(out.health+10),happy:clamp(out.happy+15),fatigue:0},'holiday-repeat',['Percutian baharu','New holiday']);
  else if(kind==='umrah')out=mark({...out,happy:clamp(out.happy+10)},'umrah-repeat',['Perjalanan Umrah','Umrah journey']);
 }
 if(kind==='holiday')out=look.choose(out,'holiday',['beach','highland','city'][p.choices[0]]);
 return events.finish(out,kind,p);
}
export function restoreLife(raw){
 try{
 const s=JSON.parse(raw);if(s?.v!==1||!track(s.track)||!int(s.seed,0,4294967295)||!int(s.month,1,10000)||!['plan','play','recap'].includes(s.phase)||!int(s.level,-1,4)||!int(s.bonus,0,600)||!int(s.skills,0,100000)||!int(s.experience,0,10000)||!int(s.monthsInRole,0,10000)||!int(s.cash,-100000000,100000000)||!int(s.fund,0,100000000)||!int(s.health,0,100)||!int(s.happy,0,100)||!int(s.pantry,0,6)||!int(s.fatigue,0,3)||!int(s.carTerm,0,48)||!int(s.houseTerm,0,120)||!Array.isArray(s.milestones)||!Array.isArray(s.reports))return null;
 for(const key of ['married','children','car','house'])if(typeof s[key]!=='boolean')return null;
 if(s.lead!==undefined&&typeof s.lead!=='boolean')return null;
 if(s.lifestyle!==undefined)s.lifestyle=normalizeLifestyle(s.lifestyle);
 if(!vehicle.valid(s)||!homes.valid(s)||!lifetime.valid(s)||!events.valid(s)||!employment.valid(s)||!portfolio.valid(s)||!adventure.valid(s)||!medical.valid(s))return null;
 if(!validHustle(s)||!city.valid(s))return null;
 if(s.yearPlans!==undefined)s.yearPlans=normalizeYearPlans(s.yearPlans,s.month);
 if(s.children&&!s.married||s.carTerm>0&&!s.car||s.houseTerm>0&&!s.house)return null;
 if(Object.keys(s.goals||{}).length!==GOALS.length)return null;
 for(const g of goalsFor(s)){const r=s.goals[g.id];if(!r||!int(r.saved,0,g.target)||typeof r.done!=='boolean'||r.done&&r.saved!==0||r.done&&!int(r.month,1,s.month)||!r.done&&r.month!==null)return null;}
 if(s.reports.length!==(s.phase==='recap'?s.month:s.month-1))return null;
 if(!validEnding(s,monthlyBills(s)))return null;
 if(s.phase==='plan'){if(s.game||s.start||s.plan||s.offer||s.careerReview)return null;return s;}
 if(!s.game||!s.start||!s.plan)return null;
 if(s.plan.lifetime!==undefined&&(!s.lifetime||!lifetime.validMonth(s.plan.lifetime)||s.phase==='recap'&&JSON.stringify(s.plan.lifetime)!==JSON.stringify(s.reports.at(-1)?.lifetime)))return null;
 if(s.plan.careerV!==undefined&&![1,2].includes(s.plan.careerV))return null;
 if(s.phase==='play'&&s.careerReview)return null;
 if(s.phase==='recap'){
  const expected=expectedReview(s),review=s.careerReview;
  if(Boolean(expected)!==Boolean(review))return null;
  if(review){
   if(review.v!==expected.v||!(review.v===2?workshop.valid(review):career.validReview(review))||review.kind!==expected.kind||review.track!==expected.track||review.seed!==expected.seed)return null;
   const outcome=reviewResult(review),record=s.reports.at(-1).career;
   if(!outcome&&(record||s.offer))return null;
   if(outcome&&JSON.stringify(record)!==JSON.stringify({kind:review.kind,...outcome}))return null;
   if(outcome&&(!outcome.passed||review.kind==='performance')&&s.offer)return null;
   if(s.offer?.negotiation){const n=s.offer.negotiation;if(![100,200].includes(n.request)||!int(n.raise,0,n.request)||JSON.stringify(n)!==JSON.stringify(s.reports.at(-1).negotiation))return null;}
  }
 }
 const quick=fast.isFast(s.game);
 if(quick!==(s.plan.pace==='quick'))return null;
 if(quick&&(!fast.validContext(s.start.context)||!Array.isArray(s.start.recent)||s.start.recent.length>16||s.start.recent.some(id=>typeof id!=='string'||!fast.EVENTS.some(e=>e.id===id))||s.start.daily!==PROFILES.find(p=>p.id===s.start.profile)?.daily))return null;
 const expectedSchedule=quick?fast.schedule(monthlySeed(s),s.start.context,s.start.recent):createSchedule(monthlySeed(s));
 const limit=quick?fast.DAYS.length:30;
 if(!Array.isArray(s.game.schedule)||s.game.schedule.length!==expectedSchedule.length||(!quick&&!validSchedule(s.game.schedule))||s.game.schedule.some((e,i)=>e!==expectedSchedule[i])||!Array.isArray(s.game.history)||s.game.history.length>limit||!Array.isArray(s.game.transfers)||s.game.transfers.length>limit)return null;
 let rebuilt=quick?fast.newGame(s.start,s.game.schedule):baseGame(s.start,s.game.schedule);
 const transfer=quick?fast.transfer:real.transfer,decide=quick?fast.decide:real.choice,advance=quick?fast.advance:real.advance;
 const moves=new Map();for(const x of s.game.transfers){if(!int(x.day,1,s.game.day)||moves.has(x.day)||!int(Math.abs(x.amount),1,100000000)||x.amount%50!==0||quick&&![1,5,9,13,17,21,25,29].includes(x.day))return null;moves.set(x.day,x.amount)}
 for(let i=0;i<s.game.history.length;i++){
  const x=s.game.history[i];if(x.day!==rebuilt.day)return null;
  if(moves.has(rebuilt.day))rebuilt=transfer(rebuilt,moves.get(rebuilt.day));
  rebuilt=decide(rebuilt,x.index);
  if(i<s.game.history.length-1||s.game.phase!=='review')rebuilt=advance(rebuilt)
 }
 if(rebuilt.phase==='choice'&&moves.has(rebuilt.day))rebuilt=transfer(rebuilt,moves.get(rebuilt.day));
 if(JSON.stringify(rebuilt)!==JSON.stringify(s.game))return null;
 if(s.phase==='play'&&s.game.phase==='end'||s.phase==='recap'&&s.game.phase!=='end')return null;
 if(s.phase==='play'&&Object.entries(finances(rebuilt)).some(([k,v])=>s[k]!==v))return null;
 if(quick&&s.phase==='recap'){const r=s.reports.at(-1);if(r.pace!=='quick'||JSON.stringify(r.events)!==JSON.stringify(rebuilt.schedule)||r.eventSkills!==rebuilt.skill||r.lead!==rebuilt.lead||s.lead!==rebuilt.lead)return null;}
 return s
 }catch{return null}
}
