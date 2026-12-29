// Additional assets. Primary vehicle/home and their existing goal saves remain untouched.
import {VEHICLES,byId} from './vehicles.js';
export const HOMES=[
 {id:'apartment',icon:'🏢',label:['Apartmen','Apartment'],deposit:9000,payment:500,term:96,upkeep:150,rent:550},
 {id:'terrace',icon:'🏡',label:['Rumah teres','Terrace house'],deposit:12000,payment:700,term:120,upkeep:200,rent:750},
 {id:'family-home',icon:'🏘️',label:['Rumah keluarga','Family home'],deposit:18000,payment:1050,term:120,upkeep:300,rent:1050}
];
export const catalog=kind=>kind==='vehicle'?VEHICLES:kind==='home'?HOMES:[];
export const product=(kind,id)=>catalog(kind).find(x=>x.id===id);
export const empty=()=>({v:1,next:1,items:[]});
export const get=s=>s.portfolio||empty();
export const available=s=>!s.ending&&['plan','recap'].includes(s.phase);
const int=(v,a,b)=>Number.isSafeInteger(v)&&v>=a&&v<=b;
export function purchase(s,kind,id){const d=product(kind,id),p=get(s);if(!available(s)||!d||p.items.filter(x=>x.kind===kind).length>=3||s.cash<d.deposit)throw Error('Asset purchase unavailable');
 // A second asset is additional to the existing primary goal asset, not a replacement.
 if(kind==='vehicle'&&!s.car||kind==='home'&&!s.house)throw Error('Complete the primary asset goal first');
 const a={id:p.next,kind,product:id,term:d.term,bought:s.month,rented:false};return {...s,cash:s.cash-d.deposit,portfolio:{...p,next:p.next+1,items:[...p.items,a]},milestones:[...s.milestones,{month:s.month,id:'asset-purchase',title:['Beli tambahan: '+d.label[0],'Additional purchase: '+d.label[1]]}]}}
export function sellQuote(s,id){const a=get(s).items.find(x=>x.id===id);if(!a)return null;const d=product(a.kind,a.product);return {a,d,credit:Math.round(d.deposit*(a.kind==='home'?.6:.4))}}
export function sell(s,id){const q=sellQuote(s,id),p=get(s);if(!available(s)||!q||q.a.term!==0)throw Error('Pay off financing before sale');return {...s,cash:s.cash+q.credit,portfolio:{...p,items:p.items.filter(x=>x.id!==id)},milestones:[...s.milestones,{month:s.month,id:'asset-sale',title:['Jual '+q.d.label[0],'Sold '+q.d.label[1]]}]}}
export function setRental(s,id,value){const p=get(s),a=p.items.find(x=>x.id===id);if(!available(s)||!a||a.kind!=='home'||typeof value!=='boolean')throw Error('Rental unavailable');return {...s,portfolio:{...p,items:p.items.map(x=>x.id===id?{...x,rented:value}:x)}}}
const mix=(s,id)=>((Math.imul((s.seed^Math.imul(s.month,0x9e3779b9)^Math.imul(id,0x85ebca6b))>>>0,1664525)+1013904223)>>>0);
export function obligations(s){
 const rows=get(s).items.map(a=>{const d=product(a.kind,a.product),occupied=a.kind==='home'&&a.rented&&mix(s,a.id)%5!==0;return {id:a.id,kind:a.kind,label:d.label,term:a.term,payment:a.term?d.payment:0,upkeep:d.upkeep,rent:occupied?d.rent:0,vacant:a.rented&&!occupied}});
 return {rows,vehicleUpkeep:rows.filter(x=>x.kind==='vehicle').reduce((n,x)=>n+x.upkeep,0),vehiclePayments:rows.filter(x=>x.kind==='vehicle').reduce((n,x)=>n+x.payment,0),homeUpkeep:rows.filter(x=>x.kind==='home').reduce((n,x)=>n+x.upkeep,0),homePayments:rows.filter(x=>x.kind==='home').reduce((n,x)=>n+x.payment,0),rent:rows.reduce((n,x)=>n+x.rent,0),total:rows.reduce((n,x)=>n+x.upkeep+x.payment,0)};
}
export function settle(s){if(!s.portfolio)return s;let milestones=[...s.milestones];const p=get(s),items=p.items.map(a=>{if(a.term===1){const d=product(a.kind,a.product);milestones.push({month:s.month,id:'asset-paid',title:['Ansuran selesai: '+d.label[0],'Installments completed: '+d.label[1]]})}return {...a,term:Math.max(0,a.term-1)}});return {...s,portfolio:{...p,items},milestones}}
export function valid(s){if(s.portfolio===undefined)return true;const p=s.portfolio;if(p?.v!==1||!int(p.next,1,100000)||!Array.isArray(p.items)||p.items.length>6)return false;const ids=new Set();return p.items.filter(a=>a.kind==='vehicle').length<=3&&p.items.filter(a=>a.kind==='home').length<=3&&p.items.every(a=>{const d=product(a.kind,a.product);return d&&int(a.id,1,p.next-1)&&!ids.has(a.id)&&ids.add(a.id)&&int(a.term,0,d.term)&&int(a.bought,1,s.month)&&typeof a.rented==='boolean'&&(a.kind==='home'||!a.rented)&&(a.kind==='home'?s.house:s.car)})}
