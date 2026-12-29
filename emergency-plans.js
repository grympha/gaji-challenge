// Fictional coordination, not medical or mechanical advice. Each selected component has a concrete cost and effect.
const T=(ms,en)=>[ms,en],o=(ms,en,cost,h,m,days=0)=>({label:T(ms,en),cost,h,m,days}),g=(ms,en,options)=>({label:T(ms,en),options});
export const CASES={
 'family-emergency':[
  g('Pengangkutan','Transport',[o('Pengangkutan awam','Public transport',30,-1,0),o('Kenderaan sendiri','Own transport',55,0,2),o('Pengangkutan segera','Priority transport',95,1,3)]),
  g('Bantuan keluarga','Family support',[o('Bekalan asas','Basic supplies',50,0,2),o('Bantuan tambahan','Extra support',100,0,5),o('Bantuan penuh','Extended support',170,1,8)]),
  g('Masa bersama keluarga','Time with family',[o('Lawatan ringkas','Short visit',0,0,1,1),o('Sehari tambahan','Extra day',20,1,4,2),o('Tiga hari','Three days',40,2,6,3)])
 ],
 'vehicle-repair':[
  g('Perkhidmatan bengkel','Workshop service',[o('Pembaikan keutamaan','Essential repair',100,0,1),o('Pembaikan standard','Standard repair',180,0,4),o('Pembaikan lengkap','Complete repair',260,1,7)]),
  g('Pengangkutan sementara','Temporary transport',[o('Bas / kereta api','Bus / rail',25,-1,-1),o('Tumpang / kongsi','Shared ride',45,0,1),o('Sewa sementara','Temporary hire',90,1,3)]),
  g('Pengurusan jadual','Schedule coordination',[o('Urus selepas kerja','After work',0,-1,-1),o('Cuti kecemasan sehari','Emergency leave, one day',0,1,2,1),o('Cuti kecemasan dua hari','Emergency leave, two days',0,2,3,2)])
 ],
 'property-repair':[
  g('Skop kerja','Repair scope',[o('Keperluan penting','Essential work',110,0,1),o('Standard','Standard work',200,1,4),o('Lengkap','Full repair',320,2,7)]),
  g('Bantuan & bahan','Help & materials',[o('Bahan asas','Basic materials',35,0,0),o('Bantuan kontraktor','Contractor support',90,1,2),o('Bantuan dan kemasan','Support and finishing',150,1,4)]),
  g('Masa pengurusan','Coordination time',[o('Selepas kerja','After work',0,-1,-1),o('Cuti kecemasan sehari','Emergency leave, one day',0,1,2,1),o('Cuti kecemasan dua hari','Emergency leave, two days',0,2,3,2)])
 ]
};
export const supported=id=>Object.hasOwn(CASES,id);
export function valid(id,p){return supported(id)&&p?.v===1&&typeof p.confirmed==='boolean'&&Array.isArray(p.choices)&&p.choices.length===3&&p.choices.every((n,i)=>Number.isInteger(n)&&n>=0&&n<CASES[id][i].options.length)}
export function quote(id,p){
 if(!valid(id,p))throw Error('Invalid emergency response');
 const items=p.choices.map((n,i)=>CASES[id][i].options[n]),sum=k=>items.reduce((a,b)=>a+b[k],0);
 return {label:T('Pelan tindak balas anda','Your custom response'),cash:-sum('cost'),h:sum('h'),m:sum('m'),type:sum('days')?'emergency':null,days:sum('days'),items};
}
export const defaults=()=>({v:1,choices:[1,0,0],confirmed:false});
