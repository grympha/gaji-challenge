// Interactive fictional life-event budgets. No real bookings, payments or religious guidance.
const T=(ms,en)=>[ms,en],opt=(ms,en,cost,value=0)=>({label:T(ms,en),cost,value}),group=(ms,en,options)=>({label:T(ms,en),options});
export const PLANS={
 wedding:{icon:'💍',label:T('Perkahwinan','Wedding'),goal:'wedding',groups:[
  group('Tetamu','Guests',[opt('50 tetamu','50 guests',0,50),opt('100 tetamu','100 guests',0,100),opt('200 tetamu','200 guests',0,200)]),
  group('Tempat','Venue',[opt('Rumah / dewan komuniti','Home / community hall',350),opt('Dewan sederhana','Modest hall',900),opt('Dewan besar','Large hall',2200)]),
  group('Hidangan setiap tetamu','Catering per guest',[opt('Ringkas','Simple',15),opt('Buffet','Buffet',25),opt('Premium','Premium',40)]),
  group('Pakej gambar & hiasan','Photography & décor',[opt('Ringkas','Simple',250),opt('Klasik','Classic',650),opt('Lengkap','Full package',1300)]),
  group('Dana luar jangka','Contingency',[opt('Asas','Basic',150),opt('Sederhana','Moderate',300),opt('Lebih selesa','Extra buffer',500)])
 ],default:[1,1,1,1,1]},
 holiday:{icon:'🏝️',label:T('Percutian','Holiday'),goal:'holiday',repeatable:true,groups:[
  group('Destinasi','Destination',[opt('Pantai','Beach',100),opt('Tanah tinggi','Highlands',140),opt('Bandar','City break',180)]),
  group('Tempoh','Duration',[opt('2 malam','2 nights',0,2),opt('3 malam','3 nights',0,3),opt('5 malam','5 nights',0,5)]),
  group('Penginapan setiap malam','Accommodation per night',[opt('Bajet','Budget',65),opt('Selesa','Comfort',110),opt('Resort','Resort',230)]),
  group('Aktiviti & makanan','Activities & meals per day',[opt('Jimat','Economy',30),opt('Seimbang','Balanced',55),opt('Istimewa','Special',95)])
 ],default:[0,1,1,1]},
 umrah:{icon:'🕌',label:T('Umrah','Umrah'),goal:'umrah',repeatable:true,groups:[
  group('Pakej perjalanan (simulasi)','Travel package (simulated)',[opt('Asas','Standard',6200,5),opt('Selesa','Comfort',7800,7),opt('Tempoh lanjutan','Extended stay',9600,10)]),
  group('Keperluan peribadi','Personal essentials',[opt('Asas','Basic',200),opt('Tambahan','Extra',450),opt('Lebih lengkap','More complete',700)]),
  group('Dana luar jangka','Contingency',[opt('RM300','RM300',300),opt('RM600','RM600',600),opt('RM1000','RM1000',1000)])
 ],default:[0,1,1]},
 family:{icon:'👨‍👩‍👧',label:T('Persediaan keluarga','Family preparation'),groups:[
  group('Keperluan rumah','Home essentials',[opt('Keperluan asas','Essentials',250),opt('Pakej sederhana','Standard kit',550),opt('Pakej lengkap','Full kit',950)]),
  group('Penjagaan awal','Initial care',[opt('Sokongan keluarga','Family support',100),opt('Bantuan berkala','Occasional support',350),opt('Bantuan tambahan','Extra support',650)]),
  group('Dana luar jangka','Contingency',[opt('RM200','RM200',200),opt('RM400','RM400',400),opt('RM700','RM700',700)])
 ],default:[0,0,1]}
};
const int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
export const get=s=>s.milestonePlans||{v:1,plans:{},history:[]};
export const plan=(s,kind)=>get(s).plans[kind]||null;
export const hasGoal=(kind,p)=>Boolean(PLANS[kind]?.goal&&!p.repeat);
export const saved=(s,kind,p=plan(s,kind))=>p?hasGoal(kind,p)?s.goals[PLANS[kind].goal].saved:p.saved:0;
export function validChoices(kind,c){return Array.isArray(c)&&c.length===PLANS[kind]?.groups.length&&c.every((x,i)=>int(x,0,PLANS[kind].groups[i].options.length-1))}
export function quote(kind,c){
 if(!validChoices(kind,c))throw Error('Invalid event configuration');
 const a=PLANS[kind].groups.map((g,i)=>g.options[c[i]]);
 let rows,days;
 if(kind==='wedding'){rows=[a[1].cost,a[0].value*a[2].cost,a[3].cost,a[4].cost];days=2;}
 else if(kind==='holiday'){rows=[a[0].cost,a[1].value*a[2].cost,a[1].value*a[3].cost];days=a[1].value}
 else if(kind==='umrah'){rows=a.map(x=>x.cost);days=a[0].value}
 else{rows=a.map(x=>x.cost);days=2}
 return {cost:rows.reduce((n,x)=>n+x,0),days,options:a,rows};
}
const canEdit=s=>!s.ending&&['plan','recap'].includes(s.phase);
export function eligible(s,kind){
 const def=PLANS[kind];if(!def||!canEdit(s))return false;
 if(kind==='family')return s.married&&!s.children;
 if(kind==='wedding')return !s.married&&!s.goals.wedding.done;
 return !s.goals[def.goal].done||def.repeatable;
}
function put(s,kind,p){const st=get(s),plans={...st.plans};if(p)plans[kind]=p;else delete plans[kind];return {...s,milestonePlans:{...st,plans}}}
function adjusted(s,kind,p){
 const q=quote(kind,p.choices),amount=saved(s,kind,p),refund=Math.max(0,amount-q.cost);
 if(!refund)return put(s,kind,p);
 if(hasGoal(kind,p)){const key=PLANS[kind].goal;return put({...s,cash:s.cash+refund,goals:{...s.goals,[key]:{...s.goals[key],saved:amount-refund}}},kind,p)}
 return put({...s,cash:s.cash+refund},kind,{...p,saved:amount-refund});
}
export function start(s,kind){
 if(!eligible(s,kind)||plan(s,kind))throw Error('Event planner unavailable');
 const def=PLANS[kind],repeat=Boolean(def.goal&&s.goals[def.goal].done);
 return adjusted(s,kind,{date:s.month,choices:[...def.default],saved:0,repeat});
}
export function edit(s,kind,index,value){
 const p=plan(s,kind);if(!p||!eligible(s,kind)||!int(index,0,p.choices.length-1)||!int(value,0,PLANS[kind].groups[index].options.length-1))throw Error('Event edit unavailable');
 const choices=[...p.choices];choices[index]=value;return adjusted(s,kind,{...p,choices});
}
export function schedule(s,kind,date){
 const p=plan(s,kind);if(!p||!eligible(s,kind)||!int(date,s.month,Math.min(10000,s.month+12)))throw Error('Invalid event date');
 return put(s,kind,{...p,date});
}
export function fund(s,kind,amount){
 const p=plan(s,kind);if(!p||!eligible(s,kind)||!Number.isSafeInteger(amount)||!amount)throw Error('Funding unavailable');
 const n=saved(s,kind,p)+amount,q=quote(kind,p.choices);
 if(n<0||n>q.cost||amount>0&&s.cash<amount)throw Error('Insufficient funds');
 if(hasGoal(kind,p)){const key=PLANS[kind].goal;return {...s,cash:s.cash-amount,goals:{...s.goals,[key]:{...s.goals[key],saved:n}}}}
 return put({...s,cash:s.cash-amount},kind,{...p,saved:n});
}
export function cancel(s,kind){
 const p=plan(s,kind);if(!p||!canEdit(s))throw Error('No event plan');
 const amount=saved(s,kind,p);let n={...s,cash:s.cash+amount};
 if(hasGoal(kind,p)){const key=PLANS[kind].goal;n.goals={...s.goals,[key]:{...s.goals[key],saved:0}}}
 return put(n,kind,null);
}
export const target=(s,kind,fallback)=>{const p=plan(s,kind);return p&&hasGoal(kind,p)?quote(kind,p.choices).cost:fallback};
export const additionalSavings=s=>Object.entries(get(s).plans).reduce((n,[k,p])=>n+(hasGoal(k,p)?0:p.saved),0);
export const due=s=>Object.entries(get(s).plans).filter(([,p])=>p.date<=s.month);
export const leaveDays=s=>get(s).history.filter(x=>x.month===s.month).reduce((n,x)=>n+x.days,0);
export function ready(s,kind){
 const p=plan(s,kind);if(!p||!eligible(s,kind)||s.phase!=='plan'||p.date>s.month||get(s).history.some(x=>x.month===s.month))return false;
 return s.cash>=Math.max(0,quote(kind,p.choices).cost-saved(s,kind,p));
}
// Called AFTER accounting/goal completion; record the simulated purchase exactly once.
export function finish(s,kind,p){
 const q=quote(kind,p.choices),st=get(s),out=put(s,kind,null);
 return {...out,milestonePlans:{...out.milestonePlans,history:[...st.history,{kind,month:s.month,date:p.date,choices:[...p.choices],cost:q.cost,days:q.days,repeat:p.repeat}].slice(-36)}};
}
export function valid(s){
 if(s.milestonePlans===undefined)return true;
 const st=s.milestonePlans;if(st?.v!==1||!st.plans||typeof st.plans!=='object'||Array.isArray(st.plans)||!Array.isArray(st.history)||st.history.length>36)return false;
 try{
  for(const [kind,p] of Object.entries(st.plans)){
   const def=PLANS[kind];if(!def||!p||!int(p.date,1,Math.min(10000,s.month+12))||!validChoices(kind,p.choices)||typeof p.repeat!=='boolean'||p.repeat!==Boolean(def.goal&&s.goals[def.goal].done)||p.repeat&&!def.repeatable||kind==='family'&&(!s.married||s.children)||kind==='wedding'&&s.married)return false;
   const q=quote(kind,p.choices);if(!int(p.saved,0,hasGoal(kind,p)?0:q.cost)||hasGoal(kind,p)&&!int(s.goals[def.goal].saved,0,q.cost))return false;
  }
  return st.history.every((r,i)=>PLANS[r.kind]&&int(r.month,1,s.month)&&int(r.date,1,r.month)&&(!i||r.month>st.history[i-1].month)&&validChoices(r.kind,r.choices)&&r.cost===quote(r.kind,r.choices).cost&&r.days===quote(r.kind,r.choices).days&&typeof r.repeat==='boolean'&&(!r.repeat||PLANS[r.kind].repeatable));
 }catch{return false}
}
