// Optional cosmetic progression, paid only with fictional cash. No game advantage or recurring charges.
const style=(id,ms,en,color)=>({id,label:[ms,en],color});
export const STYLES=Object.freeze({
 room:[style('sage','Hijau sage','Sage green','#c1d9bd'),style('sand','Pasir hangat','Warm sand','#efd5ae'),style('sky','Biru lembut','Soft blue','#bedbe6'),style('rose','Merah jambu lembut','Soft rose','#e8c7c2')],
 house:[style('classic','Klasik','Classic','#e8d7b1'),style('modern','Moden','Modern','#d7e6e4'),style('tropical','Tropika','Tropical','#f1d0a5')],
 car:[style('forest','Hijau hutan','Forest green','#40765d'),style('navy','Biru navy','Navy blue','#365f86'),style('cream','Krim','Cream','#eadbbd'),style('red','Merah bata','Brick red','#b75f52')],
 wheels:[style('standard','Standard','Standard','#b2c1b8'),style('sport','Sport','Sport','#3a4c46'),style('silver','Perak','Silver','#e9ebea')],
 accessory:[style('none','Tiada','None','#d4d9cf'),style('stripe','Jalur','Stripe','#ffe0a0'),style('box','Kotak simpanan','Storage box','#8f7b64')],
 holiday:[style('beach','Pantai','Beach','#58b4b6'),style('highland','Tanah tinggi','Highlands','#6f9e76'),style('city','Bandar','City','#607f96')]
});
const item=(id,price,icon,ms,en,md,ed)=>({id,price,icon,label:[ms,en],desc:[md,ed]});
export const ITEMS=Object.freeze([
 item('plant',45,'🪴','Pokok hiasan','Indoor plant','Hijaukan ruang anda.','Bring some greenery into your room.'),
 item('rug',80,'▧','Permaidani','Rug','Tambah warna lembut pada lantai.','Add a warm touch to your floor.'),
 item('lamp',100,'💡','Lampu lantai','Floor lamp','Suasana ruang lebih selesa.','A cozy touch for your space.'),
 item('art',75,'🖼️','Seni dinding','Wall art','Hiasi dinding dengan lukisan abstrak.','Decorate the wall with an abstract print.'),
 item('books',120,'📚','Rak buku','Bookshelf','Paparkan koleksi buku anda.','Display your book collection.'),
 item('desk',250,'🖥️','Meja kerja','Work desk','Wujudkan sudut kerja sendiri.','Create your own workspace.'),
 item('sofa',420,'🛋️','Sofa premium','Premium sofa','Naik taraf ruang istirahat.','Upgrade your relaxation space.'),
 item('tv',390,'📺','Skrin hiburan','Entertainment screen','Tambahkan sudut hiburan.','Add an entertainment corner.')
]);
const find=id=>ITEMS.find(x=>x.id===id);
export const defaults=()=>({v:1,room:'sage',house:'classic',car:'forest',holiday:'beach',wheels:'standard',accessory:'none',owned:[],equipped:[]});
export function normalize(raw){
 const out=defaults();if(raw?.v!==1)return out;
 for(const group of Object.keys(STYLES))if(STYLES[group].some(x=>x.id===raw[group]))out[group]=raw[group];
 if(Array.isArray(raw.owned))out.owned=[...new Set(raw.owned.filter(id=>find(id)))];
 if(Array.isArray(raw.equipped))out.equipped=[...new Set(raw.equipped.filter(id=>out.owned.includes(id)))];
 return out;
}
export const get=s=>normalize(s?.lifestyle);
export const spent=s=>get(s).owned.reduce((sum,id)=>sum+find(id).price,0);
export const available=(s,group)=>group==='room'||group==='house'&&s.house===true||['car','wheels','accessory'].includes(group)&&s.car===true||group==='holiday'&&s.goals?.holiday?.done===true;
const planning=s=>!s?.ending&&(s?.phase==='plan'||s?.phase==='recap');
export function choose(s,group,id){
 if(!planning(s)||!Object.hasOwn(STYLES,group)||!available(s,group)||!STYLES[group].some(x=>x.id===id))throw Error('Style locked');
 return {...s,lifestyle:{...get(s),[group]:id}};
}
export function buy(s,id){
 const x=find(id),look=get(s);if(!planning(s)||!x||look.owned.includes(id)||s.cash<x.price)throw Error('Purchase unavailable');
 return {...s,cash:s.cash-x.price,lifestyle:{...look,owned:[...look.owned,id],equipped:[...look.equipped,id]}};
}
export function toggle(s,id){
 const look=get(s);if(!planning(s)||!look.owned.includes(id))throw Error('Item not owned');
 return {...s,lifestyle:{...look,equipped:look.equipped.includes(id)?look.equipped.filter(x=>x!==id):[...look.equipped,id]}};
}
export const color=(group,id)=>STYLES[group].find(x=>x.id===id)?.color||STYLES[group][0].color;
