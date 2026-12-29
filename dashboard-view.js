import * as lifetime from './lifetime.js';
import {monthlySalary} from './life.js';
// Presentational Life Journey dashboard. No changes to game state or financial rules.
export const TABS=[
 {id:'home',icon:'⌂',label:['Utama','Home'],desc:['Rancang bulan','Month plan']},
 {id:'career',icon:'💼',label:['Kerjaya','Career'],desc:['Kerja & kemahiran','Job & skills']},
 {id:'finance',icon:'💳',label:['Wang','Finance'],desc:['Bajet & simpanan','Budget & savings']},
 {id:'health',icon:'💚',label:['Sihat','Health'],desc:['Cuti & insurans','Leave & insurance']},
 {id:'assets',icon:'🏡',label:['Aset','Assets'],desc:['Harta & matlamat','Property & goals']},
 {id:'lifestyle',icon:'🌿',label:['Gaya','Lifestyle'],desc:['Rumah & hiasan','Home & style']}
];
const t=(lang,ms,en)=>lang?en:ms;
const money=n=>(n<0?'−':'')+'RM'+Math.abs(n).toLocaleString('en-MY');
export const validTab=id=>TABS.some(x=>x.id===id);
export function navButton(id,label,lang,extra=''){return '<button type="button" class="dash-link '+extra+'" data-tab="'+id+'">'+label+'</button>'}
export function statusBar(s,lang){
 const v=[{label:t(lang,'Tunai','Cash'),value:money(s.cash),kind:'cash',alert:s.cash<0},{label:t(lang,'Dana','Reserve'),value:money(s.fund),kind:'fund'},{label:lifetime.retired(s)?t(lang,'Pengeluaran','Draw'):t(lang,'Gaji','Salary'),value:money(lifetime.retired(s)?lifetime.payout(s):monthlySalary(s)),kind:'pay'},{label:t(lang,'Sihat','Health'),value:s.health+'/100',kind:'health',alert:s.health<40},{label:t(lang,'Mood','Mood'),value:s.happy+'/100',kind:'mood',alert:s.happy<40}];
 return '<section class="dash-status" aria-label="'+t(lang,'Status kehidupan','Life status')+'"><div class="dash-month"><strong>'+t(lang,'Bulan','Month')+' '+s.month+'</strong><span>'+(s.phase==='recap'?t(lang,'Ringkasan','Summary'):t(lang,'Perancangan','Planning'))+'</span><span class="dash-mobile-pay">'+v[2].label+' <b>'+v[2].value+'</b></span></div><div class="dash-metrics">'+v.map(x=>'<div class="dash-metric '+x.kind+(x.alert?' attention':'')+'"><small>'+x.label+'</small><b>'+x.value+'</b></div>').join('')+'</div></section>'
}
export function navigation(tab,lang){
 return '<nav class="dashboard-nav" aria-label="'+t(lang,'Navigasi perjalanan hidup','Life Journey navigation')+'"><div class="dash-nav-title">'+t(lang,'PERJALANAN HIDUP','LIFE JOURNEY')+'</div>'+TABS.map(x=>'<button type="button" class="dash-tab '+(x.id===tab?'active':'')+'" data-tab="'+x.id+'" aria-current="'+(x.id===tab?'page':'false')+'"><span class="dash-tab-icon" aria-hidden="true">'+x.icon+'</span><span class="dash-tab-label">'+x.label[lang]+'</span><small>'+x.desc[lang]+'</small></button>').join('')+'</nav>'
}
export function dashboardShell(s,lang,tab,content,notice='',right=''){
 const current=TABS.find(x=>x.id===tab)||TABS[0];
 return statusBar(s,lang)+'<div class="dash-layout">'+navigation(tab,lang)+'<section class="dash-content tab-'+current.id+'" aria-label="'+current.label[lang]+'"><div class="dash-section-heading"><div><p>'+t(lang,'PUSAT PERJALANAN','JOURNEY CENTER')+'</p><h1 tabindex="-1">'+current.label[lang]+'</h1></div><span>'+t(lang,'Bulan','Month')+' '+s.month+'</span></div>'+notice+content+'</section><aside class="dash-rail" aria-label="'+t(lang,'Ringkasan perjalanan','Journey at a glance')+'">'+right+'</aside></div>'
}
export function compactPlan(s,lang,action,preview,bills){
 let left=preview?s.cash+preview.netSalary+preview.rental+preview.extraIncome-preview.expense-bills.total-action.cost-(lifetime.monthPreview(s,action,preview,bills)?.total||0):null;
 return '<section class="dash-card plan-overview"><h2>'+t(lang,'Pelan bulan semasa','This month’s plan')+'</h2><div class="dash-plan-row"><div><small>'+t(lang,'Pelan kerjaya','Career plan')+'</small><strong>'+action.title[lang]+'</strong></div>'+navButton('career',t(lang,'Ubah','Change'),lang)+'</div><div class="dash-plan-row"><div><small>'+t(lang,'Cuti & perlindungan','Leave & protection')+'</small><strong>'+t(lang,'Urus kesihatan','Manage wellbeing')+'</strong></div>'+navButton('health',t(lang,'Urus','Manage'),lang)+'</div><div class="dash-plan-row"><div><small>'+t(lang,'Tunai selepas komitmen','Cash after commitments')+'</small><strong class="'+(left!==null&&left<0?'neg':'')+'">'+(left===null?t(lang,'Pilih situasi dahulu','Choose a situation first'):money(left))+'</strong></div>'+navButton('finance',t(lang,'Bajet','Budget'),lang)+'</div><p class="info">'+t(lang,'Anggaran sebelum kos harian; pilihan harian berasingan.','Estimate before daily costs; daily choices are separate.')+'</p></section>'
}
export function atAGlance(s,lang,{role,salary,skills,goals,critical,ready,pending,net,expense}){
 const last=s.reports.at(-1);
 return '<section class="dash-card rail-head"><p class="dash-eyebrow">'+t(lang,'SEKILAS PANDANG','AT A GLANCE')+'</p><h2>'+role+'</h2><div class="rail-rows"><span>'+(lifetime.retired(s)?t(lang,'Pengeluaran bulanan','Monthly withdrawal'):t(lang,'Gaji bulanan','Monthly salary'))+'<b>'+money(salary)+'</b></span><span>'+t(lang,'Kemahiran','Skills')+'<b>'+skills+'</b></span><span>'+t(lang,'Simpanan keseluruhan','Total savings')+'<b>'+money(net)+'</b></span><span>'+t(lang,'Komitmen','Commitments')+'<b>'+money(expense)+'</b></span><span>'+t(lang,'Impian tercapai','Goals achieved')+'<b>'+goals+'/6</b></span></div></section><section class="dash-card"><p class="dash-eyebrow">'+t(lang,'LANGKAH SETERUSNYA','NEXT STEP')+'</p><h2>'+ (critical?t(lang,'Pemulihan diperlukan','Recovery required'):pending?t(lang,'Selesaikan tindakan','Resolve pending action'):s.phase==='recap'?t(lang,'Bulan selesai','Month complete'):ready?t(lang,'Sedia untuk mula','Ready to begin'):t(lang,'Pilih situasi bulan ini','Choose the monthly situation'))+'</h2>'+navButton('home',t(lang,'Buka pelan bulan','Open month plan'),lang)+'</section>'+(last?'<section class="dash-card"><p class="dash-eyebrow">'+t(lang,'BULAN TERAKHIR','LAST CLOSED MONTH')+'</p><h2 class="'+(last.change<0?'neg':'')+'">'+(last.change>=0?'+':'')+money(last.change)+'</h2><p class="info">'+t(lang,'Perubahan tunai dan dana','Cash and reserve change')+'</p>'+navButton('finance',t(lang,'Lihat penyata','View statement'),lang)+'</section>':'')
}
