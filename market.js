// Fictional market prices; stable for each journey month. No real purchases.
const T=(ms,en)=>[ms,en];
export const GOODS=[
 {id:'rice',icon:'🍚',label:T('Beras','Rice'),base:9,pantry:2,h:0,m:0},
 {id:'vegetables',icon:'🥬',label:T('Sayur segar','Fresh vegetables'),base:6,pantry:1,h:2,m:0},
 {id:'eggs',icon:'🥚',label:T('Telur','Eggs'),base:7,pantry:1,h:1,m:0},
 {id:'meal',icon:'🍜',label:T('Hidangan panas','Hot meal'),base:10,pantry:0,h:3,m:2},
 {id:'fruit',icon:'🍎',label:T('Buah','Fruit'),base:5,pantry:0,h:2,m:1},
 {id:'treat',icon:'🍰',label:T('Pencuci mulut','Sweet treat'),base:8,pantry:0,h:0,m:4}
];
export const empty=()=>Array(GOODS.length).fill(0);
export const valid=cart=>Array.isArray(cart)&&cart.length===GOODS.length&&cart.every(n=>Number.isInteger(n)&&n>=0&&n<=3)&&cart.reduce((a,b)=>a+b,0)<=6;
export function catalog(seed,month){
 let x=(seed^Math.imul(month,0x9e3779b9))>>>0;
 return GOODS.map(g=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return {...g,price:g.base+(x>>>16)%5-2}});
}
export function quote(seed,month,cart){
 if(!valid(cart))throw Error('Invalid basket');
 const items=catalog(seed,month).map((g,i)=>({...g,qty:cart[i]})).filter(x=>x.qty);
 const sum=k=>items.reduce((n,x)=>n+x.qty*x[k],0),subtotal=sum('price');
 const units=cart.reduce((a,b)=>a+b,0),discount=units>=4?3:0;
 return {items,units,subtotal,discount,total:subtotal-discount,pantry:sum('pantry'),h:sum('h'),m:sum('m')};
}
export function edit(cart,id,delta){const i=GOODS.findIndex(g=>g.id===id);if(i<0||![-1,1].includes(delta)||!valid(cart))throw Error('Invalid basket adjustment');const next=[...cart];next[i]+=delta;if(!valid(next))throw Error('Basket limit');return next}
