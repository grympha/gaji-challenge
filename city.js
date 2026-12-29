// Optional, fictional city day in Life Journey, separate from competitive daily challenge.
// A representative day each month: actions apply real local game-state effects before month planning.
import * as medical from './medical.js';
import * as adventure from './adventure.js';
import * as portfolio from './portfolio.js';
import * as market from './market.js';
import * as events from './milestone-plans.js';
import {pending as hustlePending} from './hustle.js';
const clamp=n=>Math.min(100,Math.max(0,n)),integer=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
export const TIMES=[['7 pagi','7 AM'],['12 tengah hari','Noon'],['5 petang','5 PM'],['9 malam','9 PM']];
export const LOCATIONS=[
 {id:'work',icon:'🏢',label:['Pejabat','Workplace'],x:0,y:0,desc:['Kerja dan cari peluang','Work and opportunities']},
 {id:'study',icon:'🎓',label:['Akademi','Academy'],x:1,y:0,desc:['Belajar kemahiran','Learn new skills']},
 {id:'clinic',icon:'🏥',label:['Klinik','Clinic'],x:2,y:0,desc:['Jaga kesihatan','Wellbeing']},
 {id:'market',icon:'🛒',label:['Pasar','Market'],x:0,y:1,desc:['Makan dan beli bekalan','Food and supplies']},
 {id:'home',icon:'🏠',label:['Rumah','Home'],x:1,y:1,desc:['Rehat dan keluarga','Rest and family']},
 {id:'park',icon:'🌳',label:['Taman','Park'],x:2,y:1,desc:['Aktiviti dan rehat','Exercise and unwind']},
 {id:'garage',icon:'🔧',label:['Garaj','Garage'],x:0,y:2,desc:['Urus kenderaan','Manage your ride']},
 {id:'bank',icon:'🏦',label:['Bank','Bank'],x:1,y:2,desc:['Simpan dan rancang','Saving and planning']},
 {id:'travel',icon:'✈️',label:['Perjalanan','Travel'],x:2,y:2,desc:['Rancang impian','Plan life goals']},
 {id:'dealer',icon:'🚘',label:['Pusat kenderaan','Dealership'],x:0,y:3,desc:['Pandu uji dan banding kenderaan','Test-drive and compare vehicles']},
 {id:'property',icon:'🏘️',label:['Hartanah','Property centre'],x:1,y:3,desc:['Lihat dan banding rumah','View and compare homes']},
 {id:'furniture',icon:'🛋️',label:['Perabot','Furniture store'],x:2,y:3,desc:['Beli hiasan untuk rumah','Shop for home furnishings']}
];
const act=(id,loc,icon,title,desc,energy,cash,h,m,skill,focus,extra={})=>({id,loc,icon,title,desc,energy,cash,h,m,skill,focus,...extra});
export const ACTIONS=[
 act('break','*','☕',['Berehat sebentar','Take a break'],['Rehat tanpa belanja.','Recharge without spending.'],22,0,2,1,0,'balance'),
 act('sleep','home','🛏️',['Tidur dan pulih','Sleep and recover'],['Rehat di rumah; pulihkan tenaga.','Rest at home; restore energy.'],32,0,4,3,0,'balance'),
 act('cook','home','🍳',['Masak di rumah','Cook at home'],['Bahan masakan tambahan; makan dan pulih.','Extra ingredients; eat and recharge.'],8,-8,3,2,0,'save'),
 act('family','home','🤝',['Masa bersama orang tersayang','Time with loved ones'],['Urus masa untuk hubungan, tanpa kos tambahan.','Make time for relationships, no extra cost.'],8,0,1,5,0,'balance'),
 act('shift','work','💼',['Tugasan sambilan','Complete a paid task'],['Satu tugasan tambahan, bukan gaji bulanan.','One extra paid task, not your monthly salary.'],-30,45,-3,-2,0,'save',{once:true}),
 act('portfolio','work','📋',['Bina kemahiran kerja','Build work skills'],['Siapkan kerja latihan dan bina kemahiran.','Complete practical work practice and gain skill.'],-22,0,-1,1,1,'skills',{once:true}),
 act('study','study','📚',['Sesi belajar','Study session'],['Latihan profesional percuma dalam simulasi.','Free professional practice in the simulation.'],-20,0,0,1,1,'skills',{once:true}),
 act('course','study','📝',['Bengkel kemahiran','Skills workshop'],['Bayar fi permainan untuk sesi latihan tambahan.','Pay a game fee for an extra workshop.'],-24,-25,-1,2,2,'skills',{once:true}),
 act('checkup','clinic','🩺',['Pemeriksaan & rehat','Checkup and rest'],['Rawatan kesejahteraan fiksyen; bukan rawatan hospital.','Fictional wellbeing support, not hospital care.'],10,-35,12,4,0,'balance',{once:true}),
 act('meal','market','🥘',['Makan tengah hari','Buy a meal'],['Makan pilihan tambahan — kos dikenakan sekali.','Optional meal; the extra cost is charged once.'],14,-12,4,3,0,'balance'),
 act('groceries','market','🧺',['Beli bekalan tambahan','Buy extra groceries'],['Tambah bekalan permainan untuk kemudian.','Add game food credits for later.'],-5,-22,1,2,0,'save',{pantry:2,once:true}),
 act('walk','park','🚶',['Berjalan di taman','Walk in the park'],['Aktiviti percuma dan peningkatan mood.','Free activity and mood boost.'],-8,0,3,5,0,'balance'),
 act('relax','park','🌿',['Berehat di taman','Relax in the park'],['Pulihkan tenaga dan mood.','Restore energy and mood.'],18,0,2,4,0,'balance'),
 act('care','garage','🧽',['Bersihkan kenderaan','Care for your vehicle'],['Belanja kecil untuk menjaga kenderaan.','Small optional vehicle-care expense.'],-12,-15,0,5,0,'balance',{vehicle:true,once:true}),
 act('deposit','bank','🛟',['Simpan RM25 kecemasan','Deposit RM25 emergency fund'],['Pindahkan tunai ke dana, bukan kos.','Transfer cash to your reserve, not an expense.'],-4,0,0,2,0,'save',{reserve:25,once:true}),
 act('travel-plan','travel','🧳',['Simpan RM25 untuk percutian','Save RM25 toward a holiday'],['Masuk ke matlamat percutian, bukan kos.','Transfer into your holiday goal, not an expense.'],-6,0,0,3,0,'save',{goal:25,once:true}),
 act('test-drive','dealer','🚘',['Pandu uji','Test-drive'],['Cuba kenderaan dalam simulasi.','Try a vehicle in the simulation.'],-8,0,0,3,0,'balance',{once:true}),
 act('home-tour','property','🏡',['Lawatan rumah','House viewing'],['Lihat rumah sebelum memilih.','Visit a home before choosing.'],-8,0,0,3,0,'balance',{once:true}),
 act('basket','market','🛒',['Belian pasar','Market basket'],['Belian sebenar dalam permainan.','In-game basket purchase.'],-6,0,0,0,0,'save',{once:true,hidden:true}),
 act('dream','travel','🗺️',['Rancang perjalanan','Plan a future trip'],['Lihat pilihan perjalanan dan pulihkan mood.','Plan travel options and boost mood.'],-5,0,0,4,0,'balance',{once:true})
];
export const location=id=>LOCATIONS.find(x=>x.id===id);
export const activity=id=>ACTIONS.find(x=>x.id===id);
export const available=s=>Boolean(s&&s.phase==='plan'&&!s.ending&&!medical.required(s)&&!hustlePending(s));
const blank=s=>({v:1,month:s.month,location:'home',energy:85,actions:[],trips:0});
export const get=s=>s?.city?.month===s.month?s.city:blank(s);
export const complete=s=>get(s).actions.length>=TIMES.length;
export function distance(from,to){let a=location(from),b=location(to);if(!a||!b)throw Error('Unknown location');return Math.abs(a.x-b.x)+Math.abs(a.y-b.y)}
export function travelCost(s,id){const c=get(s);return distance(c.location,id)*(s.car||portfolio.get(s).items.some(x=>x.kind==='vehicle')?2:4)}
export function move(s,id){
 if(!available(s)||complete(s)||!location(id))throw Error('City is unavailable');
 const c=get(s);if(c.location===id)return s;
 if(c.trips>=100)throw Error('End routine first');
 const energy=travelCost(s,id);
 return {...s,city:{...c,location:id,energy:clamp(c.energy-energy),trips:c.trips+1}};
}
export function allowed(s,a){
 if(!a||a.hidden||!available(s)||complete(s))return false;
 const c=get(s);if(a.loc!=='*'&&a.loc!==c.location||a.once&&c.actions.some(x=>x.id===a.id)||a.energy<0&&c.energy< -a.energy)return false;
 if(a.vehicle&&!s.car&&!portfolio.get(s).items.some(x=>x.kind==='vehicle'))return false;
 if(a.pantry&&s.pantry>=6)return false;
 if(a.goal&&(s.goals.holiday.done||s.goals.holiday.saved>=events.target(s,'holiday',800)))return false;
 const reserve=a.reserve||0,goal=a.goal?Math.min(a.goal,events.target(s,'holiday',800)-s.goals.holiday.saved):0;
 return s.cash>=Math.max(0,-a.cash)+reserve+goal||a.cash>=0&&!reserve&&!goal;
}
export function take(s,id){
 const a=activity(id);if(!allowed(s,a))throw Error('Activity unavailable');
 const c=get(s),reserve=a.reserve||0,goal=a.goal?Math.min(a.goal,events.target(s,'holiday',800)-s.goals.holiday.saved):0;
 const h=clamp(s.health+a.h),m=clamp(s.happy+a.m),pantry=Math.min(6,s.pantry+(a.pantry||0)),skill=Math.min(a.skill,100000-s.skills),energy=clamp(c.energy+a.energy);
 const log={id:a.id,location:c.location,cash:a.cash-reserve-goal,reserve,goal,health:h-s.health,mood:m-s.happy,skill,energy:energy-c.energy,pantry:pantry-s.pantry};
 let out={...s,cash:s.cash+log.cash,fund:s.fund+reserve,health:h,happy:m,skills:s.skills+skill,pantry,city:{...c,energy,actions:[...c.actions,log]}};
 if(goal)out={...out,goals:{...out.goals,holiday:{...out.goals.holiday,saved:out.goals.holiday.saved+goal}}};
 return adventure.prepare(medical.observe(out));
}
export const basket=s=>get(s).basket||market.empty();
export const basketQuote=s=>market.quote(s.seed,s.month,basket(s));
export const marketOpen=s=>available(s)&&!complete(s)&&get(s).location==='market'&&!get(s).actions.some(x=>x.id==='basket');
export function editBasket(s,id,delta){
 if(!marketOpen(s))throw Error('Market unavailable');
 const c=get(s),next=delta===0?market.empty():market.edit(basket(s),id,delta);
 return {...s,city:{...c,basket:next}};
}
export function canCheckout(s){
 if(!marketOpen(s))return false;const q=basketQuote(s);
 return q.units>0&&s.cash>=q.total&&s.pantry+q.pantry<=6&&get(s).energy>=6;
}
export function checkout(s){
 if(!canCheckout(s))throw Error('Basket cannot be purchased');
 const c=get(s),cart=basket(s),q=basketQuote(s),health=clamp(s.health+q.h),happy=clamp(s.happy+q.m);
 const log={id:'basket',location:'market',cash:-q.total,reserve:0,goal:0,health:health-s.health,mood:happy-s.happy,skill:0,energy:-6,pantry:q.pantry,cart:[...cart]};
 const {basket:ignored,...rest}=c;
 return adventure.prepare(medical.observe({...s,cash:s.cash-q.total,pantry:s.pantry+q.pantry,health,happy,city:{...rest,energy:c.energy-6,actions:[...c.actions,log]}}));
}
export function strategy(s){
 const actions=get(s).actions,counts={save:0,balance:0,skills:0};
 for(const x of actions)counts[activity(x.id).focus]++;
 return counts.save>counts.balance&&counts.save>=counts.skills?'save':counts.skills>counts.balance&&counts.skills>counts.save?'skills':'balance';
}
export function report(s){
 const c=get(s);if(!c.actions.length)return null;
 const sums=Object.fromEntries(['cash','reserve','goal','health','mood','skill','pantry'].map(k=>[k,c.actions.reduce((n,a)=>n+a[k],0)]));
 const purchase=c.actions.find(a=>a.id==='basket');return {month:s.month,actions:c.actions.map(a=>a.id),strategy:strategy(s),...sums,...(purchase?{basket:{cart:purchase.cart,total:-purchase.cash}}:{})};
}
export function valid(s){
 if(s.city===undefined)return true;const c=s.city;
 if(c?.v!==1||!integer(c.month,1,s.month)||!location(c.location)||!integer(c.energy,0,100)||!integer(c.trips,0,100)||!Array.isArray(c.actions)||c.actions.length>4)return false;
 if(c.basket!==undefined&&!market.valid(c.basket))return false;
 const seen=new Set();
 return c.actions.every(r=>{const a=activity(r?.id);if(!a||!location(r.location)||a.loc!=='*'&&a.loc!==r.location||a.once&&seen.has(r.id))return false;seen.add(r.id);
 if(r.id==='basket'){if(!market.valid(r.cart))return false;const q=market.quote(s.seed,c.month,r.cart);return q.units>0&&r.cash===-q.total&&r.reserve===0&&r.goal===0&&integer(r.health,0,q.h)&&integer(r.mood,0,q.m)&&r.skill===0&&r.energy===-6&&r.pantry===q.pantry&&r.pantry<=6;}
 return integer(r.cash,-100,100)&&integer(r.reserve,0,a.reserve||0)&&integer(r.goal,0,a.goal||0)&&r.cash===a.cash-r.reserve-r.goal&&integer(r.health,Math.min(0,a.h),Math.max(0,a.h))&&integer(r.mood,Math.min(0,a.m),Math.max(0,a.m))&&integer(r.skill,0,a.skill)&&integer(r.energy,Math.min(0,a.energy),Math.max(0,a.energy))&&integer(r.pantry,0,a.pantry||0)});
}
