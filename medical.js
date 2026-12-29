// Fictional game rules only. Medical treatment is mandatory after a simulated health collapse.
const int=(v,a,b)=>Number.isSafeInteger(v)&&v>=a&&v<=b;
export const POLICIES={
 none:{title:['Tiada insurans','No insurance'],premium:0,coverage:0,cap:0},
 basic:{title:['Perlindungan Asas','Basic cover'],premium:60,coverage:60,cap:2000},
 plus:{title:['Perlindungan Plus','Plus cover'],premium:120,coverage:85,cap:4000}
};
export const RECOVERY=[
 {bill:1200,days:14,health:65,mood:10},
 {bill:4200,days:10,health:75,mood:14},
 {bill:1800,days:16,health:85,mood:16}
];
export const empty=()=>({v:1,criticalMonth:null,criticalPolicy:null,policy:'none',pending:null,admissions:0,history:[]});
export const get=s=>s.medical||empty();
export const required=s=>Boolean(s.medical&&(s.medical.criticalMonth!==null||s.health===0));
export function observe(s){
 if(!s.medical||s.ending||s.health!==0||s.medical.criticalMonth!==null)return s;
 return {...s,...(s.phase==='play'&&s.plan?.medicalV===1?{plan:{...s.plan,medicalEmergency:1}}:{}),medical:{...s.medical,criticalMonth:s.month,criticalPolicy:s.medical.policy}}
}
export function enable(s){
 if(!s||s.ending||!s.adventure)return s;
 if(!s.medical&&s.phase==='play')return s;
 return observe(s.medical?s:{...s,medical:empty()})
}
export function prepare(s){
 if(!s.medical||s.phase!=='plan')return s;
 const m=get(s),p=m.pending;
 return observe(p&&p.month<=s.month?{...s,medical:{...m,policy:p.id,pending:null}}:s)
}
export function select(s,id){
 if(!s.medical||s.ending||s.phase!=='plan'||required(s)||!Object.hasOwn(POLICIES,id))throw Error('Insurance unavailable during a medical emergency');
 const m=get(s);
 return {...s,medical:{...m,pending:id===m.policy?null:{id,month:s.month+1}}}
}
export const premium=s=>POLICIES[get(s).policy].premium;
export function quote(s,i){
 const r=RECOVERY[i];if(!r)throw Error('Invalid hospital plan');
 const policy=get(s).criticalPolicy??get(s).policy,p=POLICIES[policy],insured=Math.min(p.cap,Math.floor(Math.max(0,r.bill-200)*p.coverage/100));
 return {...r,policy,insured,outOfPocket:r.bill-insured}
}
export function settle(s,p){
 if(!p?.medical||!s.medical)return s;
 const m=get(s),q=p.medical;
 return {...s,medical:{...m,admissions:m.admissions+1,history:[...m.history,{month:s.month,...q}].slice(-36)}}
}
export function close(s){
 if(!s.medical||s.plan?.medicalV!==1)return s;
 const out=observe(s);
 if(out.plan.adventure?.medical&&out.health>=40)return {...out,medical:{...out.medical,criticalMonth:null,criticalPolicy:null}};
 return out
}
export function valid(s){
 if(s.medical===undefined)return true;
 const m=s.medical;
 if(m?.v!==1||!(m.criticalMonth===null||int(m.criticalMonth,1,s.month))||!(m.criticalMonth===null?m.criticalPolicy===null:Object.hasOwn(POLICIES,m.criticalPolicy))||!Object.hasOwn(POLICIES,m.policy)||!int(m.admissions,0,s.month)||!Array.isArray(m.history)||m.history.length>36||m.history.length!==Math.min(36,m.admissions))return false;
 if(m.pending!==null&&(!Object.hasOwn(POLICIES,m.pending?.id)||!int(m.pending?.month,s.month,s.month+1)||m.pending.id===m.policy))return false;
 return m.history.every((r,i)=>int(r.month,1,s.month)&&(i===0||r.month>m.history[i-1].month)&&Object.hasOwn(POLICIES,r.policy)&&RECOVERY.some((x,j)=>{const q=quote({medical:{policy:r.policy}},j);return Object.entries(q).every(([k,v])=>r[k]===v)}));
}
