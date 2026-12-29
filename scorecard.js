import {summary,MODES,isReal,profileOf} from './real.js';
import {dailyCode} from './daily.js';
export function scorecardData(state,lang=0,date=null){
 const r=summary(state),m=MODES.find(x=>x.id===state.mode);
 const t=(ms,en)=>lang?en:ms,money=n=>(n<0?'−':'')+'RM'+Math.abs(n).toLocaleString('en-MY');
 return {mode:date?t('CABARAN HARIAN','DAILY CHALLENGE'):t('CABARAN GAJI','SALARY CHALLENGE'),code:date?dailyCode(date):t('30 HARI SELESAI','30 DAYS COMPLETED'),date:date||'',rank:r.rank[lang],score:r.score,total:money(r.total),salary:money(m.salary),days:t('30 HARI','30 DAYS'),profile:isReal(state)?profileOf(state).label[lang]:t('Klasik','Classic'),health:state.health,happy:state.happy,badges:r.badges.length,real:isReal(state),healthText:t('KESIHATAN','HEALTH'),moodText:t('GEMBIRA','MOOD'),totalText:t('BAKI AKHIR','FINAL BALANCE'),badgeText:t('PENCAPAIAN','ACHIEVEMENTS'),challenge:t('Boleh kalahkan saya?','Can you beat me?'),footer:t('Permainan simulasi • Bukan wang sebenar','Simulation game • No real money')};
}
function drawScorecard(canvas,d){
 canvas.width=1080;canvas.height=1350;
 const c=canvas.getContext('2d');if(!c)throw Error('Canvas unavailable');
 const r=(x,y,w,h,radius,color)=>{c.fillStyle=color;c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,radius);else c.rect(x,y,w,h);c.fill()};
 const txt=(s,x,y,size,color='#18372a',weight=700,align='left',max=940)=>{c.font=weight+' '+size+'px system-ui, sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;while(c.measureText(s).width>max&&size>18){size--;c.font=weight+' '+size+'px system-ui, sans-serif'}c.fillText(s,x,y)};
 r(0,0,1080,1350,0,'#f8f4e4');
 r(0,0,1080,278,0,'#142e25');r(60,55,105,105,24,'#ffd769');txt('RM',112,108,40,'#18372a',950,'center',100);txt('GAJI CHALLENGE',190,92,56,'#ffffff',950,'left',820);txt(d.mode,190,151,29,'#bcd9be',800);
 r(60,207,960,87,20,'#ffd769');txt(d.code,100,250,33,'#163529',850,'left',610);txt(d.date||d.profile,980,250,30,'#163529',750,'right',350);
 r(60,332,960,430,34,'#184b36');
 txt(d.rank,540,401,52,'#ffffff',850,'center',850);
 txt(String(d.score),540,553,194,'#ffd769',950,'center',700);
 txt('/ 100',540,660,39,'#d8e8d3',800,'center',350);txt(d.challenge,540,716,40,'#ffffff',850,'center',890);
 r(60,794,960,154,22,'#ffffff');txt(d.totalText,90,838,29,'#526a57',800);txt(d.total,90,899,65,'#18372a',950,'left',880);
 const cards=[{x:60,label:d.healthText,v:d.health+'/100'},{x:390,label:d.moodText,v:d.happy+'/100'},{x:720,label:d.real?d.badgeText:d.profile.toUpperCase(),v:d.real?d.badges+'/6':d.salary}];
 for(const q of cards){r(q.x,974,300,152,22,'#ffffff');txt(q.label,q.x+22,1014,24,'#526a57',800,'left',256);txt(q.v,q.x+22,1080,44,'#18372a',900,'left',256)}
 txt(d.salary+'  •  '+d.profile+'  •  '+d.days,540,1177,32,'#345442',750,'center',950);
 r(60,1233,960,4,2,'#cdd5bf');txt(d.footer,540,1290,26,'#526a57',600,'center',960);
 return canvas;
}
export async function makeScorecard(state,lang,date){
 const canvas=drawScorecard(document.createElement('canvas'),scorecardData(state,lang,date));
 const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('PNG failed')),'image/png'));
 return blob;
}
