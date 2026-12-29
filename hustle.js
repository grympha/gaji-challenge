import {required as medicalRequired} from './medical.js';
// Versioned, deterministic side missions. All money is fictional; one settlement per journey month.
export const TYPES=['stall','budget','freelance'];
export const STOCK=[10,20,30],PRICES=[5,6,7],COST=3,FEE=10,RETURN=1;
export const TIME=6,STEP=50;
const clamp=n=>Math.max(0,Math.min(100,n));
const integer=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const planning=s=>!s?.ending&&(s?.phase==='plan'||s?.phase==='recap');
const hash=(x,n)=>(Math.imul((x^Math.imul(n+1,0x9e3779b9))>>>0,1664525)+1013904223)>>>0;
export const seedFor=(s)=>hash(s.seed,s.month);
export const pending=s=>s.hustle?.status==='active';
export const used=s=>s.hustle?.month===s.month;
export function canStart(s){return planning(s)&&!pending(s)&&!used(s)&&!medicalRequired(s)}
export function stallCost(stock){if(!STOCK.includes(stock))throw Error('Invalid stock');return stock*COST+FEE}
export function demand(seed,round,price){
 if(!integer(round,0,2)||!PRICES.includes(price))throw Error('Invalid price');
 // Known customer demand for a specific offer, not a random money outcome.
 const base=8+hash(seed,round)%7;
 return Math.max(1,base-(price-5)*(2+hash(seed,round+7)%2));
}
export function stallState(a){
 let remaining=a.stock,revenue=0;const rounds=[];
 for(const [round,price] of a.prices.entries()){
  const customers=demand(a.seed,round,price),sold=Math.min(remaining,customers);remaining-=sold;revenue+=sold*price;rounds.push({round:round+1,price,customers,sold,revenue:sold*price});
 }
 return {remaining,revenue,sold:a.stock-remaining,rounds};
}
export function budgetScenario(seed){
 const variation=seed%3,budget=600+variation*100;
 return {budget,targets:[250+variation*50,100+(hash(seed,2)%2)*50,100+variation*50,100]};
}
export const BUDGET_LABELS=[['Keperluan','Essentials'],['Pengangkutan','Transport'],['Dana kecemasan','Emergency savings'],['Kehendak','Wants']];
export const sum=a=>a.reduce((n,x)=>n+x,0);
export function budgetScore(a){
 const b=budgetScenario(a.seed),[e,t,r,w]=a.alloc;
 const checks=[e>=b.targets[0],t>=b.targets[1],r>=b.targets[2],w<=b.targets[3],sum(a.alloc)===b.budget];
 return {checks,score:checks.filter(Boolean).length};
}
const jobs={
 tech:[['Semak peranti','Device check'],['Panduan pengguna','User guide'],['Uji laman web','Website test'],['Baiki isu mudah','Basic troubleshooting'],['Susun fail','Organize files']],
 ops:[['Kemas kini inventori','Inventory update'],['Susun jadual','Schedule planning'],['Semak dokumen','Document review'],['Sediakan laporan','Report preparation'],['Susun fail','Organize files']],
 sales:[['Sediakan sebut harga','Prepare quotation'],['Susun senarai prospek','Organize leads'],['Sediakan demo','Prepare demo'],['Kaji produk','Product research'],['Susun kandungan','Organize content']]
};
export function freelanceJobs(a){
 const labels=jobs[a.track]||jobs.tech;
 return labels.map((label,i)=>{const hours=1+hash(a.seed,i+12)%4;return {id:i,label,hours,pay:hours*20+5*(hash(a.seed,i+20)%4)}});
}
export function freelanceTotals(a){const selected=freelanceJobs(a).filter(j=>a.selected.includes(j.id));return {hours:sum(selected.map(j=>j.hours)),pay:sum(selected.map(j=>j.pay)),jobs:selected.length}}
function newAttempt(s,kind,stock){
 if(!TYPES.includes(kind))throw Error('Invalid mission');
 const a={v:1,month:s.month,kind,seed:seedFor(s),track:s.track,status:'active'};
 if(kind==='stall')return {...a,stock,prices:[],cost:stallCost(stock)};
 if(kind==='budget')return {...a,alloc:[0,0,0,0],cost:0};
 return {...a,selected:[],cost:0};
}
function active(s,kind){if(!planning(s)||!pending(s)||s.hustle.month!==s.month||s.hustle.kind!==kind)throw Error('No active mission');return s.hustle}
export function start(s,kind,stock=10){
 if(!canStart(s))throw Error('Monthly mission already used');
 const a=newAttempt(s,kind,stock);if(s.cash<a.cost&&a.cost>0)throw Error('Insufficient capital');
 return {...s,cash:s.cash-a.cost,hustle:a};
}
export function price(s,value){
 const a=active(s,'stall');if(!PRICES.includes(value)||a.prices.length>=3)throw Error('Invalid sale');
 return {...s,hustle:{...a,prices:[...a.prices,value]}};
}
export function allocate(s,index,delta){
 const a=active(s,'budget'),b=budgetScenario(a.seed);if(!integer(index,0,3)||![-STEP,STEP].includes(delta))throw Error('Invalid allocation');
 const values=[...a.alloc];values[index]+=delta;
 if(values[index]<0||sum(values)>b.budget)throw Error('Budget exceeds available amount');
 return {...s,hustle:{...a,alloc:values}};
}
export function select(s,id){
 const a=active(s,'freelance');if(!integer(id,0,4))throw Error('Invalid job');
 const selected=a.selected.includes(id)?a.selected.filter(x=>x!==id):[...a.selected,id],next={...a,selected};
 if(freelanceTotals(next).hours>TIME)throw Error('Not enough time');
 return {...s,hustle:next};
}
export function outcome(a,abandoned=false){
 if(a.kind==='stall'){
  const st=stallState(a);if(!abandoned&&a.prices.length!==3)throw Error('Complete three sessions');
  const revenue=st.revenue+st.remaining*RETURN,profit=revenue-a.cost;
  return {income:revenue,net:profit,skill:!abandoned&&profit>0?1:0,health:-a.prices.length*2,mood:abandoned?-1:profit>0?4:-2,abandoned};
 }
 if(a.kind==='budget'){
  const {score}=budgetScore(a);const reward=abandoned?0:score===5?100:score===4?60:score===3?30:0;
  return {income:reward,net:reward,skill:!abandoned&&score===5?1:0,health:0,mood:!abandoned&&score===5?3:0,abandoned};
 }
 const t=freelanceTotals(a);if(!abandoned&&t.jobs===0)throw Error('Select at least one job');
 const reward=abandoned?0:t.pay;
 return {income:reward,net:reward,skill:!abandoned&&t.jobs>=2?1:0,health:abandoned?0:-2*t.hours,mood:abandoned?0:t.jobs>=2?3:1,abandoned};
}
export function settle(s,abandoned=false){
 if(!planning(s)||!pending(s)||s.hustle.month!==s.month)throw Error('Mission already settled');
 const a=s.hustle,result=outcome(a,abandoned);
 const record={month:s.month,kind:a.kind,...result,cost:a.cost};
 return {...s,cash:s.cash+result.income,skills:s.skills+result.skill,health:clamp(s.health+result.health),happy:clamp(s.happy+result.mood),hustle:{...a,status:'done',result},hustleHistory:[...(s.hustleHistory||[]),record].slice(-24)};
}
// Validate the attempt independent of the core month replay. No external transactions or score sync.
export function valid(s){
 const a=s.hustle;if(a===undefined)return s.hustleHistory===undefined||Array.isArray(s.hustleHistory)&&s.hustleHistory.length===0;
 try{
  if(a.v!==1||!TYPES.includes(a.kind)||!integer(a.month,1,s.month)||a.seed!==hash(s.seed,a.month)||!['tech','ops','sales'].includes(a.track)||!['active','done'].includes(a.status))return false;
  if(a.kind==='stall'){if(!STOCK.includes(a.stock)||a.cost!==stallCost(a.stock)||!Array.isArray(a.prices)||a.prices.length>3||a.prices.some(p=>!PRICES.includes(p)))return false}
  if(a.kind==='budget'){if(a.cost!==0||!Array.isArray(a.alloc)||a.alloc.length!==4||a.alloc.some(x=>!integer(x,0,800)||x%STEP)||sum(a.alloc)>budgetScenario(a.seed).budget)return false}
  if(a.kind==='freelance'){if(a.cost!==0||!Array.isArray(a.selected)||new Set(a.selected).size!==a.selected.length||a.selected.some(x=>!integer(x,0,4))||freelanceTotals(a).hours>TIME)return false}
  const h=s.hustleHistory??[];
  if(!Array.isArray(h)||h.length>24||h.some((x,i)=>!integer(x.month,1,s.month)||(i>0&&x.month<=h[i-1].month)||!TYPES.includes(x.kind)||!integer(x.income,0,500)||!integer(x.cost,0,100)||x.net!==x.income-x.cost||!integer(x.skill,0,1)))return false;
  if(a.status==='active')return a.month===s.month&&planning(s)&&a.result===undefined&&h.every(x=>x.month<a.month);
  if(typeof a.result?.abandoned!=='boolean')return false;
  const r=outcome(a,a.result.abandoned);
  return JSON.stringify(r)===JSON.stringify(a.result)&&JSON.stringify(h.at(-1))===JSON.stringify({month:a.month,kind:a.kind,...r,cost:a.cost});
 }catch{return false}
}
