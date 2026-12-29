// Fictional wellbeing, leave and month-opening life events. No real employment/health advice.
import * as assets from './portfolio.js';
import * as medical from './medical.js';
import * as events from './milestone-plans.js';
import * as emergency from './emergency-plans.js';
const int=(v,a,b)=>Number.isSafeInteger(v)&&v>=a&&v<=b,clamp=n=>Math.max(0,Math.min(100,n));
export const TYPES={annual:{label:['Cuti tahunan','Annual leave'],quota:14,h:3,m:4},sick:{label:['Cuti sakit','Sick leave'],quota:10,h:5,m:1},emergency:{label:['Cuti kecemasan','Emergency leave'],quota:3,h:1,m:3},unpaid:{label:['Cuti tanpa gaji','Unpaid leave'],quota:null,h:2,m:2}};
export const year=m=>Math.floor((m-1)/12)+1;
const full=()=>({annual:14,sick:10,emergency:3});
const opt=(ms,en,cash,h,m,type=null,days=0)=>({label:[ms,en],cash,h,m,type,days});
const ev=(id,icon,ms,en,desc,options,major=false)=>({id,icon,title:[ms,en],desc,options,major});
export const SITUATIONS=[
 ev('hospital','🏥','Kecemasan kesihatan','Medical emergency',['Kesihatan mencapai sifar. Rawatan wajib sebelum kembali bekerja.','Health reached zero. Hospital treatment and recovery are mandatory before returning to work.'],[
 opt('Hospital awam','Public hospital',-1200,65,10,'sick',14),
 opt('Hospital swasta','Private hospital',-4200,75,14,'sick',10),
 opt('Hospital awam + rehabilitasi','Public hospital + rehabilitation',-1800,85,16,'sick',16)],true),
 ev('health','🩺','Kesihatan merosot','Health setback',['Kesihatan rendah memerlukan perhatian.','Low simulated health requires attention.'],[opt('Dapatkan rawatan dan rehat','Get support and rest',-90,20,7,'sick',2),opt('Rehat di rumah','Rest at home',-25,12,4,'sick',1),opt('Teruskan tanpa rehat','Keep working without rest',0,-8,-6,'unpaid',2)],true),
 ev('burnout','🌧️','Keletihan emosi','Burnout warning',['Mood rendah memberi kesan kepada kehidupan dan prestasi.','Low simulated mood affects life and performance.'],[opt('Ambil rehat bersama keluarga','Take a restorative break',-30,8,20,'annual',2),opt('Dapatkan sokongan','Seek support',-70,10,16,'sick',1),opt('Teruskan rutin padat','Continue the demanding schedule',0,-5,-10,'unpaid',1)],true),
 ev('family-emergency','🏠','Kecemasan keluarga','Family emergency',['Ahli keluarga memerlukan masa dan bantuan.','A family member needs your time and help.'],[opt('Ambil cuti kecemasan dan bantu','Take emergency leave and help',-150,0,8,'emergency',2),opt('Atur bantuan dan lawatan','Arrange help and a visit',-90,2,3,'emergency',1),opt('Tanggung kos bantuan tambahan','Pay for extra assistance',-220,0,5)],true),
 ev('vehicle-repair','🔧','Kerosakan kenderaan','Vehicle breakdown',['Kenderaan memerlukan pembaikan di luar bajet biasa.','A vehicle needs an unexpected repair.'],[opt('Baiki segera','Repair now',-280,2,5),opt('Guna pengangkutan alternatif','Use alternative transport',-110,-2,-2),opt('Ambil masa urus pembaikan','Take time to arrange repair',-160,1,2,'emergency',1)],true),
 ev('property-repair','🏡','Pembaikan hartanah','Property maintenance surprise',['Kos hartanah meningkat bulan ini.','Unexpected property costs arise this month.'],[opt('Pembaikan lengkap','Complete repair',-350,1,8),opt('Pembaikan keutamaan','Prioritize essential repair',-180,0,3),opt('Atur bantuan sementara','Arrange temporary support',-120,-2,-3)],true),
 ev('inflation','🛒','Kos sara hidup meningkat','Cost-of-living pressure',['Kos harian mengalami kenaikan sementara.','Everyday costs rise temporarily.'],[opt('Susun semula bajet','Rework the budget',-75,0,1),opt('Belanja seperti biasa','Maintain usual spending',-150,2,3),opt('Kurangkan perbelanjaan pilihan','Cut optional spending',-30,-2,-4)]),
 ev('social','🎉','Jemputan keluarga','Family gathering',['Ada jemputan untuk meluangkan masa bersama.','You are invited to spend time with loved ones.'],[opt('Sambutan sederhana','Modest celebration',-45,4,9),opt('Raikan bersama','Celebrate together',-110,3,14),opt('Lawatan ringkas','Short visit',0,3,4)]),
 ev('opportunity','💼','Peluang tambahan','Extra income opportunity',['Ada tugasan kecil yang boleh menambah pendapatan.','A small extra assignment could increase income.'],[opt('Ambil tugasan penuh','Accept full assignment',150,-7,-3),opt('Ambil skop kecil','Accept smaller assignment',75,-2,2),opt('Utamakan rehat','Prioritize rest',0,8,7)]),
 ev('rest','🌿','Rancang masa peribadi','Personal time planning',['Jadual bulan ini memberi peluang untuk menyeimbangkan kehidupan.','This month offers a chance to balance your life.'],[opt('Rutin rehat dan aktiviti','Rest and local activity',-30,8,10),opt('Rehat di rumah','Recharge at home',0,6,5),opt('Fokus pendapatan','Focus on earning',80,-4,-3)]),
 ev('quiet','📒','Pelan bulan biasa','Routine monthly planning',['Tiada kecemasan besar. Pilih fokus tambahan bulan ini.','No major emergency. Choose an additional monthly focus.'],[opt('Jaga diri dan jadual','Protect wellbeing',-20,5,6),opt('Kawal kos','Keep costs low',0,2,2),opt('Tambah kerja sambilan','Take more side work',90,-4,-2)])
];
export const situationById=id=>SITUATIONS.find(x=>x.id===id);
const roll=(s,a=0)=>((Math.imul((s.seed^Math.imul(s.month,0x85ebca6b)^a)>>>0,1664525)+1013904223)>>>0);
const low=s=>s.health<=25?'health':s.happy<=25?'burnout':null;
export function situationFor(s){
 if(medical.required(s))return 'hospital';
 const urgent=low(s);if(urgent)return urgent;let a=s.adventure;if(a?.healthStreak>=2&&s.health<45)return 'health';if(a?.moodStreak>=2&&s.happy<45)return 'burnout';
 const n=roll(s)%100;
 if(n<9)return 'family-emergency';
 if(n<18&&(s.car||assets.get(s).items.some(x=>x.kind==='vehicle')))return 'vehicle-repair';
 if(n<25&&(s.house||assets.get(s).items.some(x=>x.kind==='home')))return 'property-repair';
 return n<40?'inflation':n<53?'social':n<67?'opportunity':n<83?'rest':'quiet';
}
export const get=s=>s.adventure;
export function prepare(s){
 if(!s.adventure||s.phase!=='plan'||s.ending)return s;
 s=medical.prepare(s);const old=s.adventure,y=year(s.month);let a={...old,year:y,remaining:old.year===y?{...old.remaining}:full(),bookings:old.bookings.filter(b=>b.month>=s.month&&s.level>=0)};
 if(!a.situation||a.situation.month!==s.month||medical.required(s)&&a.situation.id!=='hospital')a.situation={month:s.month,id:situationFor({...s,adventure:a}),choice:null};
 return {...s,adventure:a}
}
export function enable(s){if(!s||s.ending||s.adventure||s.phase==='play')return s;const a={v:1,year:year(s.month),remaining:full(),bookings:[],situation:null,healthStreak:0,moodStreak:0,history:[]};return prepare({...s,adventure:a,portfolio:s.portfolio||assets.empty()})}
export function current(s){return s.adventure?.situation?.month===s.month?situationById(s.adventure.situation.id):null}
export function choose(s,index){const e=current(s);if(!s.adventure||s.phase!=='plan'||s.ending||!e||!int(index,0,2))throw Error('Life event unavailable');const {response:ignored,...rest}=s.adventure.situation;return {...s,adventure:{...s.adventure,situation:{...rest,choice:index}}}}
export function editEmergency(s,index,value){
 const e=current(s),a=s.adventure;if(s.phase!=='plan'||s.ending||!e||!emergency.supported(e.id)||medical.required(s)||!int(index,0,2)||!int(value,0,emergency.CASES[e.id][index].options.length-1))throw Error('Emergency planner unavailable');
 const response={...(a.situation.response||emergency.defaults()),confirmed:false},choices=[...response.choices];choices[index]=value;
 return {...s,adventure:{...a,situation:{...a.situation,choice:null,response:{...response,choices}}}};
}
export function confirmEmergency(s){
 const e=current(s),a=s.adventure;if(s.phase!=='plan'||s.ending||!e||!emergency.valid(e.id,a.situation.response)||medical.required(s))throw Error('Emergency planner unavailable');
 return {...s,adventure:{...a,situation:{...a.situation,choice:0,response:{...a.situation.response,confirmed:true}}}};
}
export function beginEmergency(s){
 const e=current(s),a=s.adventure;if(s.phase!=='plan'||s.ending||!e||!emergency.supported(e.id)||medical.required(s))throw Error('Emergency planner unavailable');
 return {...s,adventure:{...a,situation:{...a.situation,choice:null,response:emergency.defaults()}}};
}
export function canStart(s){return !s.adventure||Boolean(current(s)&&(!medical.required(s)||current(s).id==='hospital')&&int(s.adventure.situation.choice,0,2))}
export function leaveRemaining(s,type,month=s.month){const a=get(s);if(!a||!TYPES[type])return 0;if(type==='unpaid')return 5;const y=year(month),available=y===a.year?a.remaining[type]:TYPES[type].quota;return Math.max(0,available-a.bookings.filter(b=>b.type===type&&year(b.month)===y&&b.month!==month).reduce((n,b)=>n+b.days,0))}
export function book(s,type,month,days){const a=get(s);if(!a||s.ending||s.phase!=='plan'||medical.required(s)||s.level<0||!TYPES[type]||!int(month,s.month,s.month+3)||!int(days,1,5)||type!=='annual'&&month!==s.month||days>leaveRemaining(s,type,month))throw Error('Leave is unavailable');
 return {...s,adventure:{...a,bookings:[...a.bookings.filter(b=>b.month!==month),{month,type,days}].sort((a,b)=>a.month-b.month)}}}
export function cancel(s,month){if(!s.adventure||s.phase!=='plan'||s.ending)throw Error('Cannot cancel leave');return {...s,adventure:{...s.adventure,bookings:s.adventure.bookings.filter(b=>b.month!==month)}}}
export function monthPreview(s,baseIncome){const a=get(s),e=current(s);if(!a||!e||!int(a.situation.choice,0,2))return null;
 const response=a.situation.response?.confirmed?a.situation.response:null,o=response?emergency.quote(e.id,response):e.options[a.situation.choice],remaining={...a.remaining},leave={annual:0,sick:0,emergency:0,unpaid:0};
 const hospital=e.id==='hospital',q=hospital?medical.quote(s,a.situation.choice):null;
 const planned=a.bookings.find(b=>b.month===s.month),requests=[];if(s.level>=0){if(planned&&!hospital)requests.push(planned);const eventDays=hospital?0:events.leaveDays(s),uncovered=Math.max(0,eventDays-(planned?.type==='annual'?planned.days:0));if(uncovered)requests.push({type:'annual',days:uncovered});if(o.type&&o.days)requests.push({type:o.type,days:o.days})}
 for(const req of requests){const n=req.type==='unpaid'?req.days:Math.min(remaining[req.type],req.days);leave[req.type]+=n;if(req.type!=='unpaid'){remaining[req.type]-=n;leave.unpaid+=req.days-n}}
 // Leave pay uses only the employee's fictional salary, not rental or side income.
 const unpaid=s.level>=0?Math.min(baseIncome,Math.round(baseIncome*leave.unpaid/22)):0,rental=assets.obligations(s).rent;
 const h=o.h+(hospital?0:Object.entries(leave).reduce((n,[k,v])=>n+TYPES[k].h*v,0)),m=o.m+(hospital?0:Object.entries(leave).reduce((n,[k,v])=>n+TYPES[k].m*v,0));
 return {id:e.id,choice:a.situation.choice,...(response?{response}:{}),major:e.major,leave,remaining,unpaid,rental,jobIncome:baseIncome,netSalary:baseIncome-unpaid,extraIncome:Math.max(0,o.cash),expense:q?q.outOfPocket:Math.max(0,-o.cash),...(q?{medical:q}:{}),h,m,health:clamp(s.health+h),happy:clamp(s.happy+m)};
}
export function commit(s,p){if(!p)return s;s=medical.settle(s,p);return {...s,adventure:{...s.adventure,remaining:p.remaining,bookings:s.adventure.bookings.filter(b=>b.month!==s.month),history:[...s.adventure.history,{month:s.month,id:p.id,choice:p.choice,...(p.response?{response:p.response}:{}),leave:p.leave,unpaid:p.unpaid,rental:p.rental,expense:p.expense,extraIncome:p.extraIncome}].slice(-36)}}}
export function settle(s){if(!s.adventure||s.plan?.adventureV!==1)return s;let a=s.adventure;return {...s,adventure:{...a,healthStreak:s.health<40?Math.min(12,a.healthStreak+1):0,moodStreak:s.happy<40?Math.min(12,a.moodStreak+1):0}}}
export function performancePenalty(s){if(s.plan?.adventureV!==1)return s.health<20?-4:0;return -(s.health<20?10:s.health<40?5:0)-(s.happy<20?10:s.happy<40?5:0)}
export function routineChoice(s,strategy){const e=current(s);if(!e)return null;const weight=strategy==='save'?1:.35;return e.options.map((o,i)=>({i,score:o.cash*weight+o.h*(s.health<45?10:4)+o.m*(s.happy<45?10:4)})).sort((a,b)=>b.score-a.score||a.i-b.i)[0].i}
export function interruptReason(s){if(!s.adventure)return null;if(medical.required(s))return 'hospital';const e=current(s);if(e?.major&&s.adventure.situation.choice===null)return e.id;if(s.cash<0)return 'cash-shortfall';if(events.due(s).length)return 'planned-event';return null}
export function valid(s){const a=s.adventure;if(a===undefined)return true;if(a?.v!==1||!int(a.year,1,834)||!int(a.healthStreak,0,12)||!int(a.moodStreak,0,12)||!a.remaining||!['annual','sick','emergency'].every(k=>int(a.remaining[k],0,TYPES[k].quota))||!Array.isArray(a.bookings)||a.bookings.length>4||!Array.isArray(a.history)||a.history.length>36)return false;
 if(a.bookings.some(b=>!int(b.month,s.month,s.month+3)||!Object.hasOwn(TYPES,b.type)||!int(b.days,1,5)))return false;
 if(a.situation!==null&&(!int(a.situation.month,1,s.month)||!situationById(a.situation.id)||!(a.situation.choice===null||int(a.situation.choice,0,2))))return false;
 if(s.phase==='plan'&&(!a.situation||a.situation.month!==s.month))return false;
 if(a.situation?.response!==undefined&&(!emergency.valid(a.situation.id,a.situation.response)||(a.situation.response.confirmed?a.situation.choice!==0:a.situation.choice!==null)))return false;
 return a.history.every(r=>int(r.month,1,s.month)&&situationById(r.id)&&int(r.choice,0,2)&&(r.response===undefined||emergency.valid(r.id,r.response)&&r.response.confirmed&&r.choice===0)&&Object.keys(TYPES).every(k=>int(r.leave?.[k],0,22))&&['unpaid','rental','expense','extraIncome'].every(k=>int(r[k],0,100000)));
}
