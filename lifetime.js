// All savings, school costs, ages and retirement thresholds are fictional game mechanics.
const T=(ms,en)=>[ms,en],o=(ms,en,monthly,setup)=>({label:T(ms,en),monthly,setup});
export const STAGES=[
 {id:'infant',age:0,icon:'🍼',label:T('Bayi & kanak-kanak kecil','Infant & toddler'),choices:[o('Keperluan asas','Basic care',50,0),o('Sokongan tambahan','Extra support',120,150),o('Penjagaan lengkap','Expanded care',220,300)]},
 {id:'preschool',age:4,icon:'🧸',label:T('Prasekolah','Preschool'),choices:[o('Komuniti','Community programme',40,0),o('Program biasa','Standard programme',100,180),o('Program tambahan','Enrichment programme',210,400)]},
 {id:'primary',age:7,icon:'📚',label:T('Sekolah rendah','Primary school'),choices:[o('Keperluan sekolah','School essentials',40,0),o('Belajar & aktiviti','Study & activities',100,200),o('Sokongan tambahan','Extra enrichment',200,450)]},
 {id:'secondary',age:13,icon:'🎒',label:T('Sekolah menengah','Secondary school'),choices:[o('Keperluan asas','Essentials',80,0),o('Aktiviti & latihan','Activities & tutoring',170,300),o('Sokongan intensif','Expanded support',300,600)]},
 {id:'tertiary',age:18,icon:'🎓',label:T('Pengajian & latihan','Further study & training'),choices:[o('Latihan sambilan','Work-study',120,0),o('Kolej tempatan','Local college',260,750),o('Pengajian lanjutan','Extended study',500,1500)]},
 {id:'adult',age:22,icon:'🌱',label:T('Dewasa berdikari','Independent adult'),choices:[o('Berdikari','Independent',0,0),o('Sokongan bulanan','Modest support',100,0),o('Sokongan tambahan','Extra support',200,0)]}
];
export const CONTRIB={retirement:[0,100,250,500],education:[0,50,100,200]};
export const DRAWS=[0,500,1000,1500,2000];
const int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
export const get=s=>s?.lifetime||null;
export const retired=s=>Boolean(get(s)?.retired);
export const age=s=>22+Math.floor((s.month-1)/12);
export const childAge=s=>get(s)?.child?Math.max(0,Math.floor((s.month-get(s).child.born)/12)):null;
export const childStage=s=>childAge(s)===null?null:[...STAGES].reverse().find(x=>x.age<=childAge(s));
export const childPending=s=>Boolean(childStage(s)&&get(s).child.stage!==childStage(s).id);
export const childIndependent=s=>childStage(s)?.id==='adult';
export const childCharge=s=>{const stage=childStage(s);return stage?stage.choices[childPending(s)?0:get(s).child.choice].monthly:0};
const born=s=>s.milestones?.filter(x=>x.id==='family').at(-1)?.month||s.milestonePlans?.history?.find(x=>x.kind==='family')?.month||s.month;
export function enable(s){
 if(!s||s.ending||s.phase==='play')return s;
 let p=get(s);
 if(!p)p={v:1,retirement:0,education:0,contribution:{retirement:0,education:0},withdrawal:1000,retired:null,peak:s.level,child:null};
 if(s.children&&!p.child){const b=Math.min(s.month,Math.max(1,born(s))),years=Math.floor((s.month-b)/12),stage=[...STAGES].reverse().find(x=>x.age<=years).id;p={...p,child:{born:b,stage,choice:0,history:[]}}}
 if(s.level>p.peak)p={...p,peak:s.level};
 return s.lifetime===p?s:{...s,lifetime:p};
}
export const balance=s=>(get(s)?.retirement||0)+(get(s)?.education||0);
const editable=s=>get(s)&&!s.ending&&['plan','recap'].includes(s.phase);
export function transfer(s,kind,n){
 if(!editable(s)||!Object.hasOwn(CONTRIB,kind)||!Number.isSafeInteger(n)||!n||n>0&&s.cash<n||n<0&&get(s)[kind]<-n)throw Error('Savings transfer unavailable');
 const p=get(s);if(!int(p[kind]+n,0,100000000))throw Error('Savings limit');return {...s,cash:s.cash-n,lifetime:{...p,[kind]:p[kind]+n}};
}
export function setContribution(s,kind,n){
 if(!editable(s)||retired(s)||!CONTRIB[kind]?.includes(n)||kind==='education'&&(!s.children||childIndependent(s)))throw Error('Contribution unavailable');
 const p=get(s);return {...s,lifetime:{...p,contribution:{...p.contribution,[kind]:n}}};
}
export function setWithdrawal(s,n){
 if(!editable(s)||!DRAWS.includes(n))throw Error('Withdrawal unavailable');
 return {...s,lifetime:{...get(s),withdrawal:n}};
}
export function childChoice(s,index){
 const stage=childStage(s),p=get(s);
 if(!editable(s)||s.phase!=='plan'||!childPending(s)||!stage||!int(index,0,stage.choices.length-1))throw Error('Child stage unavailable');
 const option=stage.choices[index],education=Math.min(p.education,option.setup),cash=option.setup-education;
 if(cash>0&&s.cash<cash)throw Error('Insufficient education funds');
 const child={...p.child,stage:stage.id,choice:index,history:[...p.child.history,{month:s.month,stage:stage.id,choice:index,setup:option.setup,education,cash}]};
 return {...s,cash:s.cash-cash,lifetime:{...p,education:p.education-education,child,...(stage.id==='adult'?{contribution:{...p.contribution,education:0}}:{})},milestones:[...s.milestones,{month:s.month,id:'child-'+stage.id,title:[stage.label[0],stage.label[1]]}]};
}
export function canRetire(s,bills){
 if(!editable(s)||s.phase!=='plan'||retired(s)||s.offer||s.careerReview||s.hustle?.status==='active'||childPending(s))return false;
 const clear=s.cash>=0&&!s.carTerm&&!s.houseTerm&&!(s.portfolio?.items||[]).some(a=>a.term>0);
 const basics=bills.total+30*bills.daily;
 return age(s)>=60||age(s)>=40&&clear&&s.cash+s.fund+get(s).retirement>=24*basics;
}
export function retire(s,bills){
 if(!canRetire(s,bills))throw Error('Retirement unavailable');
 const p=get(s),employment=s.employment?{...s.employment,payCut:0,warnings:0}:undefined;
 return {...s,level:-1,bonus:0,monthsInRole:0,lead:false,...(employment?{employment}:{}),lifetime:{...p,retired:{month:s.month,level:s.level,track:s.track},contribution:{retirement:0,education:0}},milestones:[...s.milestones,{month:s.month,id:'retired',title:T('Mula persaraan','Retirement begins')}]};
}
export const payout=s=>retired(s)?Math.min(get(s).withdrawal,get(s).retirement):0;
export function monthPreview(s,action,ap,bills){
 const p=get(s);if(!p)return null;
 const draw=retired(s)?payout(s):0;
 if(retired(s)||s.level<0||action.recovery)return {retirement:0,education:0,draw,total:0};
 const income=ap?ap.netSalary+ap.rental+ap.extraIncome:action.income,expense=action.cost+(ap?.expense||0);
 const spare=Math.max(0,s.cash+income-expense-bills.total-30*bills.daily);
 const retirement=Math.min(p.contribution.retirement,spare,100000000-p.retirement),education=s.children&&!childIndependent(s)?Math.min(p.contribution.education,Math.max(0,spare-retirement),100000000-p.education):0;
 return {retirement,education,draw,total:retirement+education};
}
export function applyMonth(s,q){
 if(!q)return s;const p=get(s);
 if(q.draw>p.retirement)throw Error('Insufficient retirement fund');
 return {...s,lifetime:{...p,retirement:p.retirement+q.retirement-q.draw,education:p.education+q.education}};
}
export function valid(s){
 if(s.lifetime===undefined)return true;const p=get(s);
 if(p?.v!==1||!int(p.retirement,0,100000000)||!int(p.education,0,100000000)||!CONTRIB.retirement.includes(p.contribution?.retirement)||!CONTRIB.education.includes(p.contribution?.education)||!DRAWS.includes(p.withdrawal)||!int(p.peak,-1,4)||p.peak<s.level)return false;
 if(p.retired!==null&&(!int(p.retired?.month,1,s.month)||!int(p.retired.level,-1,4)||!['tech','ops','sales'].includes(p.retired.track)||s.level!==-1||s.bonus!==0||p.contribution.retirement||p.contribution.education))return false;
 if(!s.children)return p.child===null;
 const c=p.child,st=STAGES.find(x=>x.id===c?.stage);if(!c||!st||!int(c.born,1,s.month)||st.age>childAge(s)||!int(c.choice,0,st.choices.length-1)||!Array.isArray(c.history)||c.history.length>STAGES.length)return false;
 return c.history.every((r,i)=>{const x=STAGES.find(a=>a.id===r.stage);return x&&int(r.month,c.born,s.month)&&(!i||r.month>c.history[i-1].month)&&int(r.choice,0,x.choices.length-1)&&r.setup===x.choices[r.choice].setup&&int(r.education,0,r.setup)&&int(r.cash,0,r.setup)&&r.cash+r.education===r.setup});
}

export const validMonth=q=>Boolean(q&&int(q.retirement,0,500)&&int(q.education,0,200)&&int(q.draw,0,2000)&&q.total===q.retirement+q.education&&(!q.draw||!q.total));
