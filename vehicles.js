// Fictional vehicle menu. Existing pre-v1.4 car owners are treated as sedan owners with unchanged terms.
export const VEHICLES=[
 {id:'motorbike',icon:'🏍️',label:['Motosikal','Motorcycle'],deposit:1600,payment:120,term:24,upkeep:45},
 {id:'hatchback',icon:'🚙',label:['Kereta kompak','Hatchback'],deposit:3000,payment:230,term:36,upkeep:70},
 {id:'sedan',icon:'🚗',label:['Sedan','Sedan'],deposit:4000,payment:300,term:36,upkeep:90},
 {id:'suv',icon:'🚙',label:['SUV','SUV'],deposit:7000,payment:500,term:48,upkeep:140}
];
export const byId=id=>VEHICLES.find(x=>x.id===id);
export const selected=s=>byId(s.vehicleKind)||byId(s.vehicleChoice)||byId('sedan');
export const owned=s=>s.car?byId(s.vehicleKind)||byId('sedan'):null;
export const planning=s=>!s.ending&&['plan','recap'].includes(s.phase);
export function choose(s,id){
 const v=byId(id);if(!planning(s)||s.car||!v)throw Error('Vehicle choice unavailable');
 const g=s.goals.car,refund=Math.max(0,g.saved-v.deposit);
 return {...s,vehicleChoice:id,cash:s.cash+refund,goals:{...s.goals,car:{...g,saved:g.saved-refund}}};
}
export function tradeQuote(s,id){
 const old=owned(s),v=byId(id);if(!old||!v||old.id===v.id)return null;
 const credit=Math.floor(old.deposit*.4/10)*10;
 return {old,v,credit,cost:Math.max(0,v.deposit-credit),refund:Math.max(0,credit-v.deposit)};
}
export function trade(s,id){
 const q=tradeQuote(s,id);if(!planning(s)||!q||s.carTerm!==0||s.cash<q.cost)throw Error('Trade-in unavailable');
 return {...s,cash:s.cash-q.cost+q.refund,vehicleKind:q.v.id,vehicleChoice:q.v.id,carTerm:q.v.term,goals:{...s.goals,car:{saved:0,done:true,month:s.month}},milestones:[...s.milestones,{month:s.month,id:'vehicle-upgrade',title:['Tukar kenderaan: '+q.v.label[0],'Changed vehicle: '+q.v.label[1]]}]};
}
export function valid(s){
 if(s.vehicleChoice!==undefined&&!byId(s.vehicleChoice))return false;
 if(s.vehicleKind!==undefined&&(!s.car||!byId(s.vehicleKind)))return false;
 const v=owned(s);
 if(s.carTerm>(v?.term??0))return false;
 return true;
}
