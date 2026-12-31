import {storage as profileStorage,keyFor} from './profile-store.js';
import {playSound} from './sound.js';
import {decisionCue,transferCue} from './sound-core.js';
import {MODES,CATS,getEvent,newGame,choice,advance,summary,restore,PROFILES,FUND_AMOUNTS,BADGES,budget,isReal,profileOf,transfer,previewChoice,optionOrder,incomeEvent} from './real.js';
import {malaysiaDate,dailyCode,newDaily,restoreDaily,readBests,recordBest} from './daily.js';
import {makeScorecard} from './scorecard.js';
import {inspect} from './backup-core.js';
import {recoveryPrompt,recoveryNotice,downloadRecovery} from './recovery-ui.js';
const $=id=>document.getElementById(id);
const KEY='gaji-challenge-v1', DAILY=KEY+'-daily', BEST=KEY+'-best', ACTIVE=KEY+'-active';
function get(k){try{return profileStorage.getItem(k)}catch{return null}}
function set(k,v){try{profileStorage.setItem(k,v)}catch{}}
function rm(k){try{profileStorage.removeItem(k)}catch{}}
let lang=get(KEY+'-lang')==='en'?1:0,selected='normal',selectedProfile='single',selectedFund=100,toast='';
let daily=restoreDaily(get(DAILY)),kind=get(ACTIVE)==='daily'&&daily?'daily':'regular',dailyDate=kind==='daily'?daily.date:null;
let state=kind==='daily'?daily.state:restore(get(KEY)),view=state?(state.phase==='end'?'end':'resume'):'home';

const t=(ms,en)=>lang?en:ms,L=a=>a[lang],money=n=>'RM'+Math.abs(n).toLocaleString('en-MY',{maximumFractionDigits:0}),cash=n=>(n<0?'−':'')+money(n),delta=n=>n===0?'RM0':(n<0?'−':'+')+money(n),sg=n=>n>0?'+'+n:String(n),getMode=()=>MODES.find(m=>m.id===selected),mode=()=>MODES.find(m=>m.id===state.mode);
function lifeLabel(){try{const r=inspect(profileStorage,['gaji-life-v1']);return r.invalid.length?t('Semak pemulihan perjalanan','Review Life Journey recovery'):r.validData['gaji-life-v1']?t('Sambung perjalanan hidup','Continue Life Journey'):t('Mulakan perjalanan hidup','Start Life Journey')}catch{return t('Semak perjalanan hidup','Review Life Journey')}}
const wallet='<svg class="wallet" viewBox="0 0 150 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M25 51 37 14 126 38 109 98Z" fill="#dcf1bb" stroke="#153b2d" stroke-width="4"/><path d="M39 27 111 46 99 80 31 62Z" fill="#9ccc79" stroke="#153b2d" stroke-width="2"/><circle cx="72" cy="54" r="14" fill="#edf6ce" stroke="#153b2d" stroke-width="2"/><text x="72" y="59" font-size="13" font-weight="900" text-anchor="middle" fill="#153b2d">RM</text><rect x="12" y="51" width="124" height="76" rx="13" fill="#ffda76" stroke="#153b2d" stroke-width="4"/><rect x="16" y="58" width="115" height="13" rx="4" fill="#dca951"/><rect x="90" y="80" width="48" height="30" rx="8" fill="#f7f0d9" stroke="#153b2d" stroke-width="3"/><circle cx="103" cy="95" r="4" fill="#1b5638"/><path d="M26 113h51" stroke="#a3772e" stroke-width="3" stroke-dasharray="3 5" stroke-linecap="round"/></svg>';
function persist(){
 if(!state)return;
 if(kind==='daily'){set(DAILY,JSON.stringify({date:dailyDate,state}));daily={date:dailyDate,state};}
 else set(KEY,JSON.stringify(state));
 set(ACTIVE,kind);
}
function bestFor(date){return readBests(get(BEST))[date]}
function dailyPanel(){
 const date=malaysiaDate(),b=bestFor(date),saved=restoreDaily(get(DAILY)),same=saved?.date===date;
 const status=same&&saved.state.phase!=='end'?t('Sambung hari','Continue day')+' '+saved.state.day:t('Main cabaran hari ini','Play today’s challenge');
 return `<section class="daily-card"><div class="daily-top"><span class="daily-kicker">${t('CABARAN HARIAN','DAILY CHALLENGE')}</span><span class="daily-date">${date}</span></div><h2>${t('Hari sama. Peluang sama.','Same day. Same chance.')}</h2><p>${t('RM2,000 · Bujang · Dana RM100. Semua pemain mendapat 30 situasi yang sama mengikut tarikh Malaysia.','RM2,000 · Single · RM100 reserve. Everyone gets the same 30 scenarios for the Malaysia date.')}</p><div class="daily-best"><span>${t('Rekod peribadi hari ini','Today’s personal best')}</span><strong>${b?b.score+'/100':'—'}</strong></div><button class="daily-action" data-action="daily-start">${status}</button>${same&&saved.state.phase==='end'?`<button class="daily-link" data-action="daily-result">${t('Lihat keputusan terakhir','View last result')}</button>`:''}${saved&&!same?`<button class="daily-link" data-action="daily-old">${t('Lihat cabaran','Open challenge')} ${saved.date}</button>`:''}<small>${t('Rekod peribadi disimpan pada peranti. Ranking global tidak tersedia dalam edisi ini.','Personal best stays on this device. Global rankings are unavailable in this edition.')}</small></section>`
}
function savedRegularPanel(){const regular=restore(get(KEY));return `${regular?`<section class="saved-regular"><div><strong>${t('Bulan biasa anda','Your regular month')}</strong><small>${regular.phase==='end'?t('Keputusan terakhir','Last result'):`${t('Hari','Day')} ${regular.day}/30 · ${cash(regular.cash)}`}</small></div><button data-action="regular-continue">${regular.phase==='end'?t('Lihat','View'):t('Sambung','Continue')}</button></section>`:''}`
}

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function update(){
 document.documentElement.lang=lang?'en':'ms';document.querySelector('.life-nav').textContent=lang?'Life Journey':'Hidup';$('language').textContent=lang?'BM':'EN';$('language').setAttribute('aria-label',lang?'Tukar ke Bahasa Melayu':'Switch to English');
 $('foot').textContent=t('Permainan fiksyen. Semua jumlah ialah contoh, bukan nasihat kewangan. Tiada wang sebenar.','Fictional game. All amounts are illustrative, not financial advice. No real money.');
 const root=$('game');root.dataset.view=view;root.innerHTML=(view==='home'?recoveryNotice(profileStorage,lang)+home():view==='resume'?resume():view==='end'?result():view==='leaderboard'?leaderboard():play());
}
function home(){const m=getMode(),b=budget(selected,selectedProfile,selectedFund);return `<section class="hero"><p class="eyebrow">${t('Mod kehidupan sebenar','Real-Life Mode')}</p><h1>${t('Boleh tahan sampai gaji?','Can you make it to payday?')}</h1><p>${t('30 hari. Satu gaji. Pilihan ada akibat.','30 days. One salary. Choices have consequences.')}</p>${wallet}</section>
<div class="home-mode-grid"><section class="life-entry"><div class="daily-top"><span class="daily-kicker">${t('BARU · PERJALANAN HIDUP','NEW · LIFE JOURNEY')}</span><span>🎓</span></div><h2>${t('Dari graduan ke impian hidup','From graduate to life goals')}</h2><p>${t('Bulan demi bulan: cari kerja, naik pangkat, simpan untuk perkahwinan, kereta, rumah, percutian dan Umrah.','Month by month: find work, earn promotions, save for a wedding, car, house, holidays and Umrah.')}</p><div class="life-roadmap" aria-label="${t('Peringkat perjalanan hidup','Life Journey stages')}"><div><span>🎓</span><b>${t('Graduan','Graduate')}</b><small>${t('Cari kerja','Find a job')}</small></div><div><span>💼</span><b>${t('Kerjaya','Career')}</b><small>${t('Naik pangkat','Earn promotions')}</small></div><div><span>🏡</span><b>${t('Impian','Life goals')}</b><small>${t('Bina keluarga','Build your family')}</small></div><div><span>🌅</span><b>${t('Persaraan','Retirement')}</b><small>${t('Rancang masa depan','Plan your future')}</small></div></div><a class="life-entry-action" href="./life.html">${lifeLabel()}</a></section>
<div class="home-daily">${dailyPanel()}</div></div>
${savedRegularPanel()}
<section class="ranking-entry"><div><strong>🏆 ${t('Statistik cabaran','Challenge stats')}</strong><small>${t('Lihat rekod peribadi anda.','View your personal records.')}</small></div><button data-action="leaderboard">${t('Lihat','View')}</button></section>
<section class="regular-setup"><p class="regular-title">${t('BULAN BIASA · PILIH PROFIL','REGULAR MONTH · CHOOSE PROFILE')}</p>
<div class="setup-grid"><div class="setup-controls"><h2 class="section-title">${t('Pilih profil kehidupan','Choose your life profile')}</h2>
<div class="profiles" role="group" aria-label="${t('Profil','Profile')}">${PROFILES.map(p=>`<button type="button" class="profile-card ${selectedProfile===p.id?'selected':''}" data-profile="${p.id}" aria-pressed="${selectedProfile===p.id}"><span class="profile-icon">${p.icon}</span><strong>${L(p.label)}</strong><small>${L(p.desc)}</small><span class="profile-cost">${p.fixed?'+':' '}${money(p.fixed)} ${t('komitmen','fixed')} · ${money(p.daily)}/${t('hari','day')}</span></button>`).join('')}</div>
<h2 class="section-title">${t('Pilih gaji bulanan isi rumah','Choose your household salary')}</h2><div class="modes" role="group" aria-label="${t('Tahap cabaran','Difficulty')}">${MODES.map(m=>`<button type="button" class="mode ${selected===m.id?'selected':''}" data-mode="${m.id}" aria-pressed="${selected===m.id}"><span class="radio"></span><span><strong>${L(m.label)}</strong><small>${L(m.desc)}</small></span><span class="amount">${money(m.salary)}</span></button>`).join('')}</div></div>
<div class="setup-budget"><h2 class="section-title">${t('Dana kecemasan awal','Initial emergency fund')}</h2><div class="fund-pick" role="group" aria-label="${t('Dana kecemasan','Emergency fund')}">${FUND_AMOUNTS.map(n=>`<button type="button" data-fund="${n}" class="fund-option ${n===selectedFund?'selected':''}" aria-pressed="${n===selectedFund}">${money(n)}</button>`).join('')}</div>
<div class="ledger setup-ledger"><div><span>${t('Gaji','Salary')}</span><strong>${money(b.salary)}</strong></div><div><span>${t('Sewa & komitmen awal','Rent & initial commitments')}</span><strong>−${money(b.fixed)}</strong></div><div><span>${t('Dana disimpan (bukan belanja)','Reserved (not an expense)')}</span><strong>−${money(b.fund)}</strong></div><div class="emph"><span>${t('Baki tunai mula','Starting cash')}</span><strong>${money(b.cash)}</strong></div></div>
<p class="info">${t('Kos asas lain setiap hari','Other daily basics')}: <b>${money(b.daily)}</b> · ${t('Kos pilihan harian berasingan.','Daily decision costs are separate.')}</p>
${b.salary-b.fixed-30*b.daily<350?`<p class="challenge-note">${t('Cabaran sangat ketat. Rancang pendapatan sampingan dan perbelanjaan dengan teliti.','Very tight challenge. Plan side income and spending carefully.')}</p>`:''}
<button class="primary" data-action="start">${t('Mula cabaran','Start challenge')}</button><p class="info">${t('Simpan wang kecemasan, jaga tenaga dan rancang makanan. Semua nilai ialah simulasi.','Save for emergencies, manage your energy and plan meals. All values are simulated.')}</p></div></div></section>`}
function resume(){return `<section class="hero small"><p class="eyebrow">${t('Selamat kembali','Welcome back')}</p><h1>${t('Sambung perjuangan!','Back to the challenge!')}</h1><p>${t('Kemajuan anda disimpan pada peranti ini.','Your progress is saved on this device.')}</p></section><p class="section-title">${t('Hari','Day')} ${state.day}/30 · ${cash(state.cash)}${kind==='daily'?' · '+dailyDate:isReal(state)?' · '+L(profileOf(state).label):' · '+t('Mod klasik','Classic mode')}</p><button class="primary" data-action="resume">${t('Sambung','Continue')}</button><button class="secondary" data-action="menu">${t('Menu utama','Main menu')}</button>`}
function stats(s){return `<div class="stats"><div class="stat cash ${s.cash<0?'negative':''}"><span class="stat-label">${t('Baki wang','Cash left')}</span><strong class="val">${cash(s.cash)}</strong></div><div class="stat"><span class="stat-label">💚 ${t('Sihat','Health')}</span><strong class="val">${s.health}<small>/100</small></strong><div class="meter" aria-hidden="true"><span style="width:${s.health}%"></span></div></div><div class="stat"><span class="stat-label">😊 ${t('Gembira','Mood')}</span><strong class="val">${s.happy}<small>/100</small></strong><div class="meter happy" aria-hidden="true"><span style="width:${s.happy}%"></span></div></div></div>`}
function resources(s,review=false){if(!isReal(s))return '';
 return `<section class="resources" aria-label="${t('Sumber tambahan','Additional resources')}"><div class="resource-row"><span>🛟 ${t('Dana kecemasan','Emergency fund')}</span><strong>${money(s.fund)}</strong></div><div class="resource-secondary"><span>🥬 ${t('Bekal','Food credits')}: <b>${s.pantry}</b></span><span>⚡ ${t('Letih','Fatigue')}: <b>${s.fatigue} ${t('hari','days')}</b></span></div>${!review?`<div class="fund-controls"><button data-action="save-fund" ${s.cash<50?'disabled':''}>${t('Simpan RM50','Save RM50')}</button><button data-action="withdraw-fund" ${s.fund<50?'disabled':''}>${t('Keluarkan RM50','Withdraw RM50')}</button></div><small>${t('Dana digunakan automatik untuk kejutan.','Fund automatically covers surprise costs.')}</small>`:''}</section>`
}
function play(){
 const event=getEvent(state),day=state.day,review=state.phase==='review',real=isReal(state);
 const last=review?state.history.at(-1):null,adjust=incomeEvent(state);
 return `<div class="month-layout"><aside class="month-summary">${kind==='daily'?`<div class="daily-game-tag"><b>${t('Cabaran harian','Daily challenge')}</b><span>${dailyDate} · ${dailyCode(dailyDate)}</span></div>`:''}<div class="dayrow"><strong>${t('Hari','Day')} ${day} <span class="dayspan">/ 30</span></strong><span class="dayspan">${30-day} ${t('hari lagi ke gaji','days till payday')}</span></div><div class="progress" role="progressbar" aria-label="${t('Kemajuan hari','Day progress')}" aria-valuenow="${state.history.length}" aria-valuemin="0" aria-valuemax="30"><span style="width:${state.history.length/30*100}%"></span></div>${stats(state)}${resources(state,review)}</aside><div class="month-stage">
<article class="event"><div class="event-head"><span class="event-icon" aria-hidden="true">${event.emoji}</span><div><p class="category">${L(CATS[event.cat])}</p><h1>${L(event.title)}</h1></div></div><p>${L(event.desc)}</p></article>
${!review&&real?`<div class="day-cost"><span>${t('Kos asas hari ini','Today’s basic costs')}: <b>−${money(profileOf(state).daily)}</b></span><span>${t('Tenaga harian','Daily energy')}: 💚 −2 · 😊 −3</span></div>${state.fatigue>0?`<p class="challenge-note">⚡ ${t('Keletihan akibat kerja tambahan: kesihatan −3, gembira −1 hari ini.','Overtime fatigue: health −3, mood −1 today.')}</p>`:''}${adjust?`<p class="challenge-note">${adjust>0?t('Bonus kecil hari ini','Small bonus today'):t('Pelarasan pendapatan hari ini','Income correction today')}: <b>${delta(adjust)}</b></p>`:''}`:''}
${!review?`<h2 class="section-title">${t('Apa pilihan anda?','What will you choose?')}</h2><div class="choices">${optionOrder(state).map((i,pos)=>{const o=event.options[i],preview=previewChoice(state,i),n=preview.eventCash;return `<button class="choice" data-choice="${i}"><span class="letter">${'ABC'[pos]}</span><span class="choice-label">${L(o.label)}${real&&(preview.discount||preview.pantryGain||preview.fatigueGain||preview.fundUsed)?`<small class="choice-hint">${preview.discount?'🥬 '+t('Jimat','Save')+' '+money(preview.discount):''}${preview.pantryGain?'🥬 +'+preview.pantryGain+' '+t('bekal','credits'):''}${preview.fatigueGain?'⚡ +'+preview.fatigueGain+' '+t('hari letih','fatigue days'):''}${preview.fundUsed?'🛟 '+money(preview.fundUsed)+' '+t('dari dana','from fund'):''}</small>`:''}</span><span class="money ${n>0?'plus':n===0?'zero':''}">${delta(n)}</span></button>`}).join('')}</div>`:`<section class="review"><strong>${t('Keputusan hari ini','Today’s decision')}</strong><p>${L(event.options[last.index].label)}</p><div class="deltas"><span class="chip ${last.cash<0?'bad':''}">${t('Tunai','Cash')} ${delta(last.cash)}</span><span class="chip ${last.h<0?'bad':''}">💚 ${sg(last.h)}</span><span class="chip ${last.m<0?'bad':''}">😊 ${sg(last.m)}</span></div>${real?`<ul class="effects"><li>${t('Pilihan','Decision')}: ${delta(last.eventCash)} · ${t('Kos asas','Basics')}: −${money(last.daily)}</li>${last.discount?`<li>🥬 ${t('Bekal menjimatkan','Food credit saved')} ${money(last.discount)}.</li>`:''}${last.pantryGain?`<li>🥬 +${last.pantryGain} ${t('bekal untuk makanan akan datang','credits for future meals')}.</li>`:''}${last.fatigueGain?`<li>⚡ ${t('Kerja tambahan menyebabkan keletihan kemudian','Extra work causes fatigue later')} (+${last.fatigueGain} ${t('hari','days')}).</li>`:''}${last.fundUsed?`<li>🛟 ${t('Dana menampung','Fund covered')} ${money(last.fundUsed)}.</li>`:''}${last.adjustment?`<li>${t('Pelarasan pendapatan','Income adjustment')}: ${delta(last.adjustment)}.</li>`:''}${last.stress?`<li>${t('Tekanan akibat baki negatif: gembira −3.','Shortfall stress: mood −3.')}</li>`:''}</ul>`:''}</section><button class="primary" data-action="next">${day===30?t('Lihat keputusan','See results'):t('Hari seterusnya','Next day')}</button>`}
${state.cash<0?`<p class="info neg">${t('Baki negatif: ini adalah kekurangan wang simulasi. Anda masih boleh tamatkan cabaran.','Negative balance: this is a simulated shortfall. You can still finish the challenge.')}</p>`:''}
<div class="bottomrow"><span>${L(mode().label)} · ${real?L(profileOf(state).label):t('Mod klasik','Classic mode')} · ${t('Simpan automatik','Autosaved')}</span><span class="bottom-actions"><button class="tiny-btn" data-action="menu">${t('Menu','Menu')}</button><button class="tiny-btn" data-action="restart">${t('Mula semula','Restart')}</button></span></div></div></div>`
}
function result(){const s=summary(state),positive=state.cash>=0,real=isReal(state),best=kind==='daily'?bestFor(dailyDate):null;return `<section class="result"><span class="result-badge">${kind==='daily'?t('CABARAN HARIAN','DAILY CHALLENGE')+' · '+dailyDate:positive?t('30 hari selesai!','30 days completed!'):t('Bulan selesai','Month completed')}</span><h1>${L(s.rank)}</h1><div class="score">${s.score}<small>/100</small></div><p>${t('Baki tunai akhir','Final cash left')}: <b>${cash(state.cash)}</b></p>${real?`<p>${t('Jumlah tunai + dana','Total cash + reserve')}: <b>${cash(s.total)}</b></p>`:''}<p>${t('Skor menggabungkan wang, kesihatan dan kebahagiaan.','Score combines money, health and happiness.')}</p>${kind==='daily'&&best?`<div class="best-result">${t('Rekod peribadi tarikh ini','Personal best for this date')}: <b>${best.score}/100</b> · ${t('Percubaan','Attempts')}: ${best.attempts}</div>`:''}</section><h2 class="section-title">${t('Ringkasan bulan','Monthly recap')}</h2>${stats(state)}${resources(state,true)}<div class="ledger"><div><span>${t('Gaji asal','Starting salary')}</span><strong>${money(mode().salary)}</strong></div><div><span>${t('Pendapatan tambahan','Extra income')}</span><strong>+${money(s.earned)}</strong></div><div><span>${t('Jumlah perbelanjaan','Total spending')}</span><strong>−${money(s.spent)}</strong></div>${real?`<div><span>${t('Termasuk kos asas harian','Including daily basics')}</span><strong>${money(s.essentials)}</strong></div><div><span>${t('Dana kecemasan akhir','Remaining emergency fund')}</span><strong>${money(s.fund)}</strong></div><div><span>${t('Dana digunakan','Emergency fund used')}</span><strong>${money(s.fundUsed)}</strong></div><div><span>${t('Penjimatan bekal','Food credit savings')}</span><strong>${money(s.foodSavings)}</strong></div>`:''}<div class="emph ${s.total<0?'neg':''}"><span>${t('Baki akhir keseluruhan','Final total balance')}</span><strong>${cash(s.total)}</strong></div></div>
${real?`<h2 class="section-title">${t('Pencapaian','Achievements')} · ${s.badges.length}/${BADGES.length}</h2><div class="badges">${BADGES.map(b=>`<div class="achievement ${s.badges.includes(b.id)?'unlocked':'locked'}"><span class="achievement-icon">${s.badges.includes(b.id)?b.icon:'🔒'}</span><div><strong>${L(b.title)}</strong><small>${L(b.desc)}</small><span>${s.badges.includes(b.id)?t('Dibuka!','Unlocked!'):t('Belum dibuka','Locked')}</span></div></div>`).join('')}</div>`:''}

<button class="secondary" data-action="leaderboard">${t('Lihat statistik peribadi','View personal stats')}</button>
<div class="share-section"><h2 class="section-title">${t('Cabarkan kawan anda','Challenge your friends')}</h2><button class="primary" data-action="card">${t('Kongsi kad skor','Share scorecard')}</button><div class="share-controls"><button class="secondary" data-action="download">${t('Muat turun PNG','Download PNG')}</button><button class="secondary" data-action="share">${t('Kongsi teks','Share text')}</button></div></div><div class="toast" id="toast" role="status">${toast}</div><button class="secondary" data-action="new">${t('Main sekali lagi','Play again')}</button><button class="tiny-btn endback" data-action="menu">${t('Menu utama','Main menu')}</button>
<details><summary>${t('Lihat sejarah 30 hari','View your 30-day history')}</summary><ol class="log">${state.history.map(x=>`<li><span>${x.day}.</span><span>${L(getEvent(state,x.day).options[x.index].label)}</span><b class="${x.cash<0?'neg':''}">${delta(x.cash)}</b></li>`).join('')}</ol>${real?`<p class="info">${t('Nilai ialah perubahan tunai setiap hari, termasuk kos asas dan dana yang digunakan.','Values show daily cash change, including basics and any emergency fund used.')}</p>`:''}</details>`}
function localStats(){
 const all=readBests(get(BEST)),days=Object.keys(all),scores=Object.values(all).map(b=>b.score);
 return {days:days.length,best:days.length?Math.max(...scores):null,average:days.length?Math.round(scores.reduce((a,b)=>a+b,0)/days.length):null,attempts:Object.values(all).reduce((a,b)=>a+b.attempts,0),recent:Object.entries(all).slice(0,7)}
}
function leaderboard(){
 const l=localStats();
 return `<section class="hero small"><p class="eyebrow">${t('Rekod peribadi','Personal records')}</p><h1>🏆 ${t('Statistik cabaran','Challenge stats')}</h1><p>${t('Rekod terbaik bagi setiap tarikh Malaysia pada peranti ini.','Your personal best for each Malaysia date on this device.')}</p></section>
 <h2 class="section-title">${t('Statistik peranti ini','This device’s stats')}</h2><div class="stats stats-four"><div class="stat"><span class="stat-label">${t('Hari','Days')}</span><strong class="val">${l.days}</strong></div><div class="stat"><span class="stat-label">${t('Terbaik','Best')}</span><strong class="val">${l.best??'—'}</strong></div><div class="stat"><span class="stat-label">${t('Purata','Average')}</span><strong class="val">${l.average??'—'}</strong></div><div class="stat"><span class="stat-label">${t('Percubaan','Attempts')}</span><strong class="val">${l.attempts}</strong></div></div>
 ${l.recent.length?`<details><summary>${t('7 rekod harian terakhir','Last 7 daily records')}</summary><ul class="log">${l.recent.map(([d,p])=>`<li class="recent-log"><span>${esc(d)}</span><span>${t('Skor','Score')} ${p.score}/100</span><b>${cash(p.total)}</b></li>`).join('')}</ul></details>`:''}
 <p class="info">${t('Edisi GitHub Pages tidak mempunyai pelayan ranking global. Rekod tempatan dan perkongsian kad skor masih tersedia.','The GitHub Pages edition has no global ranking server. Local records and scorecard sharing still work.')}</p><button class="secondary" data-action="menu">${t('Menu utama','Main menu')}</button>`
}
function goHome(){state=null;toast='';view='home';update();window.scrollTo(0,0)}
function nextView(v){view=v;toast='';update();window.scrollTo(0,0)}
function openCurrent(){if(!state)return;set(ACTIVE,kind);nextView(state.phase==='end'?'end':'play')}
function openRegular(){const s=restore(get(KEY));if(!s)return;kind='regular';dailyDate=null;state=s;openCurrent()}
function openDailySaved(){const s=restoreDaily(get(DAILY));if(!s)return;kind='daily';dailyDate=s.date;state=s.state;openCurrent()}
function startDaily(){
 const date=malaysiaDate(),saved=restoreDaily(get(DAILY));
 if(saved?.date===date&&saved.state.phase!=='end'){openDailySaved();return}
 if(saved&&saved.date!==date&&saved.state.phase!=='end'&&!confirm(t('Mulakan cabaran hari ini? Percubaan harian lama akan diganti. Bulan biasa kekal.','Start today’s challenge? The previous daily attempt will be replaced. Your regular month stays.')))return;
 if(!recoveryPrompt(profileStorage,[DAILY],lang))return;
 kind='daily';dailyDate=date;state=newDaily(date);globalThis.BeyondAnalytics?.track('game_start');persist();playSound('day');nextView('play')
}
function restartActive(){
 if(!state||!confirm(t('Mula semula? Kemajuan percubaan ini akan dipadam.','Restart? This attempt’s progress will be erased.')))return;
 if(kind==='daily'){state=newDaily(dailyDate);persist();nextView('play')}
 else {rm(KEY);goHome();}
}
function scoreText(){const s=summary(state),tag=kind==='daily'?' '+dailyCode(dailyDate):'';return t(`GAJI CHALLENGE${tag} 💸 Saya tamat 30 hari dengan gaji ${money(mode().salary)}! Baki akhir: ${cash(s.total)} · Skor: ${s.score}/100 · ${L(s.rank)}. Boleh kalahkan saya?`,`GAJI CHALLENGE${tag} 💸 I completed 30 days on ${money(mode().salary)}! Final balance: ${cash(s.total)} · Score: ${s.score}/100 · ${L(s.rank)}. Can you beat me?`)}
async function scorecard(downloadOnly){
 const s=state,challengeDate=kind==='daily'?dailyDate:null;
 const str=scoreText(),name='Gaji_Challenge_'+(challengeDate||'Result')+'.png';
 try{
 const blob=await makeScorecard(s,lang,challengeDate);
 const file=new File([blob],name,{type:'image/png'});
 if(!downloadOnly&&navigator.share&&navigator.canShare?.({files:[file]})){
  try{await navigator.share({title:'Gaji Challenge',text:str,files:[file]});toast=t('Kad skor dikongsi.','Scorecard shared.');return}catch(err){if(err.name==='AbortError')return;}
 }
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);
 toast=t('Kad skor PNG disediakan.','PNG scorecard prepared.');
 }catch{toast=t('Kad skor tidak dapat dibuat pada pelayar ini. Cuba kongsi teks.','Could not create a scorecard in this browser. Try sharing text.')}
 finally{if(view==='end'&&$('toast'))$('toast').textContent=toast}
}
document.querySelector('.brand').addEventListener('click',e=>{e.preventDefault();goHome()});
$('language').onclick=()=>{lang=1-lang;set(KEY+'-lang',lang?'en':'ms');toast='';update()};
$('game').addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.mode&&view==='home'){selected=b.dataset.mode;update();return}
 if(b.dataset.profile&&view==='home'){selectedProfile=b.dataset.profile;update();return}
 if(b.dataset.fund!==undefined&&view==='home'){selectedFund=Number(b.dataset.fund);update();return}
 if(b.dataset.choice!==undefined&&view==='play'&&state.phase==='choice'){const before=state.cash;state=choice(state,Number(b.dataset.choice));globalThis.BeyondAnalytics?.track('game_play');persist();playSound(decisionCue(before,state.cash,state.history.at(-1)));update();return}
 switch(b.dataset.action){
 case 'recovery-export':try{downloadRecovery(profileStorage)}catch{alert(t('Fail pemulihan tidak dapat dijana.','Recovery file could not be generated.'))}break;
 case 'start':if(view!=='home')return;{if(!recoveryPrompt(profileStorage,[KEY],lang))return;const previous=restore(get(KEY));if(previous&&previous.phase!=='end'&&!confirm(t('Bulan biasa sedia ada akan diganti. Teruskan?','Your existing regular month will be replaced. Continue?')))return;kind='regular';dailyDate=null;state=newGame(selected,selectedProfile,selectedFund);globalThis.BeyondAnalytics?.track('game_start');persist();playSound('day');nextView('play');}break;
 case 'menu':goHome();break;
 case 'leaderboard':nextView('leaderboard');break;
 case 'daily-start':startDaily();break;
 case 'daily-result':case 'daily-old':openDailySaved();break;
 case 'regular-continue':openRegular();break;
 case 'save-fund':if(view==='play'&&state.phase==='choice'&&isReal(state)&&state.cash>=50){state=transfer(state,50);persist();playSound(transferCue(50));update();}break;
 case 'withdraw-fund':if(view==='play'&&state.phase==='choice'&&isReal(state)&&state.fund>=50){state=transfer(state,-50);persist();playSound(transferCue(-50));update();}break;
 case 'resume':if(!state)return;nextView(state.phase==='end'?'end':'play');break;
 case 'restart':restartActive();break;
 case 'next':if(!state||state.phase!=='review')return;state=advance(state);globalThis.BeyondAnalytics?.track('game_play');persist();if(kind==='daily'&&state.phase==='end'&&recoveryPrompt(profileStorage,[BEST],lang))set(BEST,JSON.stringify(recordBest(get(BEST),dailyDate,state)));if(state.phase==='end')globalThis.BeyondAnalytics?.track('game_complete');playSound(state.phase==='end'?'month':'day');nextView(state.phase==='end'?'end':'play');break;
 case 'new':if(kind==='daily'){state=newDaily(dailyDate);persist();nextView('play')}else goHome();break;
 case 'card':if(view==='end')await scorecard(false);break;
 case 'download':if(view==='end')await scorecard(true);break;
 case 'share':{
  const str=scoreText();
  try{if(navigator.share){await navigator.share({title:'Gaji Challenge',text:str});toast=t('Keputusan dikongsi.','Result shared.')}else if(navigator.clipboard){await navigator.clipboard.writeText(str);toast=t('Keputusan disalin!','Result copied!')}else{window.prompt(t('Salin keputusan','Copy result'),str);toast=''}}catch(err){if(err.name!=='AbortError'){window.prompt(t('Salin keputusan','Copy result'),str)}}
  if(view==='end')$('toast').textContent=toast;break}
 }
});
update();

window.addEventListener("storage",event=>{if([KEY,DAILY,BEST,ACTIVE].some(k=>event.key===keyFor(k)))location.reload()});
