import * as med from './medical.js';
const cash=n=>'RM'+n.toLocaleString('en-MY');
export function insuranceCard(s,lang){
 if(!s.medical||s.phase!=='plan')return '';
 const t=(ms,en)=>lang?en:ms,m=med.get(s),locked=med.required(s);
 return '<section class="adventure-card"><p class="journey-tag">🛡️ '+t('PERLINDUNGAN KESIHATAN','HEALTH PROTECTION')+'</p><h2>'+t('Insurans perubatan','Medical insurance')+'</h2><p><strong>'+t('Pelan aktif','Active plan')+': '+med.POLICIES[m.policy].title[lang]+'</strong> · '+cash(med.premium(s))+'/mo</p>'+(m.pending?'<p class="info">'+t('Perubahan berkuat kuasa bulan','Change effective month')+' '+m.pending.month+': '+med.POLICIES[m.pending.id].title[lang]+'</p>':'')+'<div class="adventure-choices">'+Object.entries(med.POLICIES).map(([id,p])=>'<button class="adventure-option '+((m.pending?.id||m.policy)===id?'selected':'')+'" data-action="medical-insurance" data-id="'+id+'" '+(locked?'disabled':'')+'><strong>'+p.title[lang]+'</strong><small>'+cash(p.premium)+'/mo · '+p.coverage+'% '+t('bil layak','eligible bill')+' · '+t('had setiap kemasukan','per-admission cap')+' '+cash(p.cap)+'</small></button>').join('')+'</div><p class="info">'+t('Pelan berbayar: RM200 deduktibel, kemudian tuntutan mengikut kadar dan had. Perubahan bermula bulan depan; kecemasan sedia ada menggunakan pelan aktif semasa kesihatan jatuh ke 0. Semua nilai adalah fiksyen.','Paid plans: RM200 deductible, then coverage at the stated rate and cap. Changes start next month; an existing emergency uses the cover active when health first reached zero. All amounts are fictional game rules.')+'</p>'+(locked?'<p class="challenge-note">'+t('Pelan tidak boleh ditukar ketika kecemasan.','Policy changes are locked during an emergency.')+'</p>':'')+(m.history.length?'<details><summary>'+t('Sejarah rawatan','Treatment history')+' ('+m.admissions+')</summary><ul class="life-history">'+m.history.slice(-6).reverse().map(r=>'<li><span>'+t('Bulan','Month')+' '+r.month+' · '+t('Bil','Bill')+' '+cash(r.bill)+' · '+t('Tuntutan','Claim')+' '+cash(r.insured)+'</span><b>'+cash(r.outOfPocket)+'</b></li>').join('')+'</ul></details>':'')+'</section>';
}
export function emergency(s,lang){
 if(!med.required(s))return '';
 const t=(ms,en)=>lang?en:ms;
 return '<div class="challenge-note medical-alert" role="alert"><strong>🏥 '+t('Kecemasan kesihatan','Critical health emergency')+'</strong><p>'+(s.plan?.id==='hospital'&&s.phase==='play'?t('Kesihatan sekurang-kurangnya 40 diperlukan untuk kembali bekerja.','Reach at least 40 health before returning to work.'):t('Rawatan hospital wajib. Kerjaya dan usaha sampingan dijeda sehingga pulih.','Hospital treatment is mandatory. Career and side work are paused until recovery.'))+'</p></div>';
}
export function quoteLabel(s,i,lang){
 const q=med.quote(s,i),t=(ms,en)=>lang?en:ms;
 return cash(q.bill)+' '+t('bil','bill')+' · '+cash(q.insured)+' '+t('ditanggung','covered')+' · '+cash(q.outOfPocket)+' '+t('bayar sendiri','out of pocket')
}
export function medicalLines(q,lang){
 const t=(ms,en)=>lang?en:ms;
 return '<div><span>'+t('Bil hospital','Hospital bill')+'</span><strong>'+cash(q.bill)+'</strong></div><div><span>'+t('Tuntutan insurans','Insurance claim')+'</span><strong>−'+cash(q.insured)+'</strong></div><div class="emph"><span>'+t('Bil dibayar sendiri','Out-of-pocket medical bill')+'</span><strong>−'+cash(q.outOfPocket)+'</strong></div>'
}
