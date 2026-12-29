import {HOMES} from './portfolio.js';
export const byId=id=>HOMES.find(h=>h.id===id);
export const selected=s=>byId(s.houseKind)||byId(s.houseChoice)||byId('terrace');
export const owned=s=>s.house?byId(s.houseKind)||byId('terrace'):null;
export function choose(s,id){
 const h=byId(id);if(!h||s.house||s.ending||!['plan','recap'].includes(s.phase))throw Error('Home choice unavailable');
 const g=s.goals.house,refund=Math.max(0,g.saved-h.deposit);
 return {...s,houseChoice:id,cash:s.cash+refund,goals:{...s.goals,house:{...g,saved:g.saved-refund}}};
}
export function valid(s){
 if(s.houseChoice!==undefined&&!byId(s.houseChoice))return false;
 if(s.houseKind!==undefined&&(!s.house||!byId(s.houseKind)))return false;
 return s.houseTerm<=(owned(s)?.term??0);
}
