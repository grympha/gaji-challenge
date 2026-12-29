// Career practical assessments. Deterministic versioned tasks and bounded, replayable plans.
const kinds=['job','promotion','company','switch','performance'],tracks=['tech','ops','sales'];
const T=(ms,en)=>[ms,en];
const techNames=[T('Gangguan sistem','System outage'),T('Akaun terkunci','Account locked'),T('Kemas kini peranti','Device update'),T('Aplikasi perlahan','Slow application'),T('Sambungan terputus','Connection lost'),T('Semakan log','Log review'),T('Permintaan laporan','Report request')];
const opsNames=[T('Pesanan makanan','Food shipment'),T('Alat ganti','Spare parts'),T('Bekalan klinik','Clinic supplies'),T('Bungkusan runcit','Retail parcels'),T('Peralatan pejabat','Office equipment'),T('Stok restoran','Restaurant stock'),T('Bahan pembungkusan','Packing supplies')];
const bundles=[T('Pakej asas','Basic package'),T('Pakej profesional','Professional package'),T('Pakej premium','Premium package')];
function rng(seed){let n=seed>>>0;return k=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return (n>>>8)%k}}
function shuffled(a,rand){const v=[...a];for(let i=v.length-1;i>0;i--){let j=rand(i+1);[v[i],v[j]]=[v[j],v[i]]}return v}
export function create(kind,track,seed){if(!kinds.includes(kind)||!tracks.includes(track)||!Number.isInteger(seed)||seed<0||seed>0xffffffff)throw Error('Invalid workshop');return {v:2,kind,track,seed,answers:[],draft:[]}}
export const finished=r=>r.answers.length===3;
export function mission(r,round=r.answers.length){
 if(round<0||round>2)throw Error('Invalid mission');
 const rand=rng(r.seed^Math.imul(round+1,0x9e3779b1)^Math.imul(kinds.indexOf(r.kind)+1,0x85ebca6b));
 if(r.track==='tech'){
  const names=shuffled(techNames,rand).slice(0,5);
  const items=names.map((name,id)=>({id,name,time:15+5*rand(6),deadline:35+10*rand(7),value:2+rand(5)}));
  return {type:'tech',items,limit:100+10*rand(3)};
 }
 if(r.track==='ops'){
  const names=shuffled(opsNames,rand).slice(0,5);
  return {type:'ops',items:names.map((name,id)=>({id,name,space:2+rand(5),weight:20+10*rand(6),value:3+rand(7)})),space:10+rand(4),weight:120+10*rand(4)};
 }
 const items=bundles.map((name,id)=>{const cover=[2,3,5][id],price=[90,145,225][id]+5*rand(5),cost=price-([25,40,65][id]+5*rand(5));return {id,name,cover,price,cost}});
 // A guaranteed feasible quote; the customer budget varies with the generated catalogue.
 const target=7+rand(4),budget=items[2].price+items[1].price+items[0].price+25*rand(3);
 return {type:'sales',items,target,budget};
}
export function validPlan(m,p){
 if(!Array.isArray(p))return false;
 if(m.type==='sales')return p.length===3&&p.every(n=>Number.isInteger(n)&&n>=0&&n<=3);
 return p.length<=m.items.length&&new Set(p).size===p.length&&p.every(n=>Number.isInteger(n)&&n>=0&&n<m.items.length);
}
export function metrics(m,p){
 if(!validPlan(m,p))throw Error('Invalid plan');
 if(m.type==='tech'){
  let time=0,value=0,onTime=0;const rows=p.map(i=>{const x=m.items[i];time+=x.time;const met=time<=x.deadline&&time<=m.limit;if(met){value+=x.value;onTime++}return {id:i,end:time,met}});
  return {time,value,onTime,rows,feasible:time<=m.limit};
 }
 if(m.type==='ops'){
  const chosen=p.map(i=>m.items[i]),space=chosen.reduce((s,x)=>s+x.space,0),weight=chosen.reduce((s,x)=>s+x.weight,0),value=chosen.reduce((s,x)=>s+x.value,0);
  return {space,weight,value,feasible:space<=m.space&&weight<=m.weight};
 }
 const cover=p.reduce((s,n,i)=>s+n*m.items[i].cover,0),price=p.reduce((s,n,i)=>s+n*m.items[i].price,0),cost=p.reduce((s,n,i)=>s+n*m.items[i].cost,0);
 return {cover,price,cost,value:price-cost,feasible:cover>=m.target&&price<=m.budget};
}
export function optimal(m){
 let best=0,plan=m.type==='sales'?[0,0,0]:[];
 const consider=p=>{const v=metrics(m,p);if(v.feasible&&v.value>best){best=v.value;plan=[...p]}};
 if(m.type==='sales'){for(let a=0;a<=3;a++)for(let b=0;b<=3;b++)for(let c=0;c<=3;c++)consider([a,b,c])}
 else if(m.type==='ops'){for(let mask=0;mask<32;mask++)consider(m.items.filter(x=>mask&(1<<x.id)).map(x=>x.id))}
 else{const visit=p=>{consider(p);if(metrics(m,p).time>=m.limit)return;for(const x of m.items)if(!p.includes(x.id))visit([...p,x.id])};visit([])}
 return {value:best,plan};
}
export const currentPlan=r=>r.track==='sales'&&r.draft.length===0?[0,0,0]:r.draft;
export function score(m,p){const v=metrics(m,p),best=optimal(m).value;return !v.feasible||v.value===0?0:v.value===best||v.value>=best*.85?2:v.value>=best*.5?1:0}
export function edit(r,action,id){
 if(finished(r))throw Error('Assessment complete');
 const m=mission(r),p=[...currentPlan(r)];
 if(action==='reset')return {...r,draft:[]};
 if(!Number.isInteger(id)||!m.items[id])throw Error('Invalid task');
 if(m.type==='sales'){
  if(!['add','remove'].includes(action))throw Error('Invalid quote action');
  const n=p[id]+(action==='add'?1:-1);if(n<0||n>3)throw Error('Quantity limit');p[id]=n;
 }else{
  if(action==='add'&&!p.includes(id))p.push(id);
  else if(action==='remove'&&p.includes(id))p.splice(p.indexOf(id),1);
  else throw Error('Invalid task action');
 }
 return {...r,draft:p};
}
export function submit(r){if(finished(r))throw Error('Assessment complete');const p=currentPlan(r);if(!validPlan(mission(r),p))throw Error('Invalid plan');return {...r,answers:[...r.answers,[...p]],draft:[]}}
export function result(r){if(!finished(r))return null;const points=r.answers.reduce((sum,p,i)=>sum+score(mission(r,i),p),0);return {points,max:6,passed:points>=4,skill:r.kind==='performance'?(points>=5?2:points>=4?1:0):0}}
export function valid(r){
 try{if(r?.v!==2||!Array.isArray(r.answers)||r.answers.length>3||!Array.isArray(r.draft))return false;
 create(r.kind,r.track,r.seed);
 return r.answers.every((p,i)=>validPlan(mission(r,i),p))&&(finished(r)?r.draft.length===0:r.draft.length===0||validPlan(mission(r),r.draft));
 }catch{return false}
}
