import {cloudActions,COPY} from './cloud-view.js';
import {connect} from './cloud-api.js';
import {currentProfile,selectProfile,slot,meta,setMeta} from './profile-store.js';
import {pack,unpack,apply,hasProgress,summary} from './game-adapter.js';
const $=id=>document.getElementById(id);let api,user,remote,busy=false;
let lang=(slot(currentProfile()).getItem('gaji-challenge-v1-lang')||slot(null).getItem('gaji-challenge-v1-lang')||'ms')==='en'?'en':'ms';
const T=k=>COPY[lang][k]||COPY.en[k]||k;
let lastStatus='Connecting securely…';
const MS_STATUS={'Connecting securely…':'Menyambung dengan selamat…','Sign in to save progress across devices.':'Log masuk untuk menyimpan kemajuan pada semua peranti.','Choose the save you want to use.':'Pilih kemajuan yang ingin digunakan.','Signed in. Choose which progress to use.':'Anda telah log masuk. Pilih kemajuan anda.','Signed out. Guest progress is separate.':'Log keluar. Kemajuan tetamu kekal berasingan.','Cloud save status refreshed.':'Status simpanan awan dikemas kini.','Cloud saved.':'Kemajuan disimpan dalam awan.','Backup downloaded.':'Sandaran dimuat turun.','Cloud status unavailable':'Status awan tidak tersedia.','Cloud changed since loading. Refresh the account before choosing again.':'Simpanan awan telah berubah. Muat semula status sebelum memilih.'};
function status(s){lastStatus=s;text('status',lang==='ms'?(MS_STATUS[s]||s):s)}
function button(id,enable){$(id).disabled=!enable||busy}
function text(id,value){$(id).textContent=value}
function view(){
 document.documentElement.lang=lang;$('feedback-link').href='./feedback.html?lang='+lang;document.querySelectorAll('[data-copy]').forEach(el=>{if(el.id!=='status')el.textContent=T(el.dataset.copy)});status(lastStatus);text('cloud-lang',lang==='ms'?'EN':'BM');
 const logged=!!user,uid=user?.uid,account=uid&&slot(uid),local=logged&&hasProgress(account),guest=hasProgress(slot(null)),cloud=!!remote;
 const m=cloudActions({logged,local,guest,remote:cloud});
 text('who',logged?(user.email||T('accountTitle')):T('guestWho'));text('account-chip',T(logged?'signedChip':'guestChip'));
 $('login').hidden=logged;$('logout').hidden=!logged;$('actions').hidden=!logged;
 text('guest-summary',guest?summary(slot(null)):T('noGame'));text('account-summary',logged?(local?summary(account):T('noGame')):T('loginPrompt'));
 text('cloud-summary',remote?(T('cloudRevision')+' '+remote.revision+' · '+(remote.updatedAt?.toDate()?.toLocaleString()||T('saved'))):T('noCloud'));
 text('remote-chip',T(cloud?'savedChip':'noCloudChip'));
 text('next-title',T(m.next==='cloud'?'cloudNext':m.next==='local'?'localNext':m.next==='guest'?'guestNext':'startTitle'));
 text('next-desc',T(m.next==='cloud'?'cloudDesc':m.next==='local'?'localDesc':m.next==='guest'?'guestDesc':'startDesc'));
 for(const id of ['load','resume','copy','fresh','sync','export','delete']){
  $(id).hidden=!m[id];button(id,m[id]);
  if(['load','resume','copy','fresh'].includes(id))$(id).className=id===m.primary?'primary':'secondary';
 }
 $('manage').hidden=!m.manage;button('logout',logged);button('login',!logged);button('refresh',true);
}
$('cloud-lang').onclick=()=>{lang=lang==='ms'?'en':'ms';try{slot(currentProfile()).setItem('gaji-challenge-v1-lang',lang)}catch{}view()};
async function guard(fn){if(busy)return;busy=true;view();try{await fn()}catch(e){status(e.message==='CLOUD_CONFLICT'?'Cloud changed since loading. Refresh the account before choosing again.':e.message||'Cloud unavailable. Local progress is safe.')}finally{busy=false;view()}}
function uid(){if(!api?.user()||api.user().uid!==user?.uid)throw Error('Sign in to the intended Google account.');return user.uid}
async function refresh(){user=api.user();remote=user?await api.metadata(user.uid):null;view()}
async function saveSlot(id,storage,expected){if(!hasProgress(storage))throw Error('No progress to upload');const b=await pack(storage);const revision=await api.write(id,expected,b.text,b.hash);setMeta(id,{revision,hash:b.hash});remote={revision};return b}
function play(id){selectProfile(id);location.href='./index.html'}
$('login').onclick=()=>guard(async()=>{api=api||await connect();await api.signIn();await refresh();status('Signed in. Choose which progress to use.')});
$('logout').onclick=()=>guard(async()=>{const old=currentProfile();if(old&&meta(old)&&hasProgress(slot(old))&&!confirm('Sign out? Unsynced progress remains in this account’s local slot on this device.'))return;await api.signOut();selectProfile(null);for(const game of ['gaji-challenge','business-adventure','mathquest-applied','sciencequest-applied','scam-shield'])sessionStorage.removeItem('beyond-games-v1:'+game+':tab');user=null;remote=null;status('Signed out. Guest progress is separate.');view()});
$('refresh').onclick=()=>guard(async()=>{api=api||await connect();await refresh();status('Cloud save status refreshed.')});
$('guest').onclick=()=>play(null);
$('load').onclick=()=>guard(async()=>{const id=uid(),local=slot(id);if(hasProgress(local)&&!confirm('Replace this account’s local game progress with its cloud save? Guest progress is unchanged. Export a local backup first if needed.'))return;const b=await api.read(id);if(!b)throw Error('No cloud save found');const checked=await unpack(b.text);if(checked.hash!==b.meta.contentHash)throw Error('Cloud payload validation mismatch');if(uid()!==id)throw Error('Account changed');await apply(local,b.text);setMeta(id,{revision:b.meta.revision,hash:b.meta.contentHash});play(id)});
$('copy').onclick=()=>guard(async()=>{const id=uid(),local=slot(id);if(!confirm('Copy guest progress into this Google account? Existing guest progress is preserved. '+(remote?'This will replace the existing cloud save.':'New cloud save will be created.')))return;const b=await pack(slot(null));await unpack(b.text);const revision=await api.write(id,remote?.revision||0,b.text,b.hash);if(uid()!==id)throw Error('Account changed');await apply(local,b.text);setMeta(id,{revision,hash:b.hash});play(id)});
$('resume').onclick=()=>guard(async()=>{const id=uid(),local=slot(id),m=meta(id);if(!m||m.revision!==(remote?.revision||0)){if(!confirm('Cloud and local progress differ. Keep playing the local account save without overwriting the cloud until you resolve the conflict?'))return}play(id)});
$('fresh').onclick=()=>guard(async()=>{const id=uid();if(!confirm('Start a fresh game for this account? Guest progress remains separate.'))return;setMeta(id,{revision:0,hash:''});play(id)});
$('sync').onclick=()=>guard(async()=>{const id=uid(),local=slot(id);const m=meta(id);if(!m||m.revision!==(remote?.revision||0)){if(!confirm('Replace this account’s cloud save with the local account progress?'))return}await saveSlot(id,local,remote?.revision||0);await refresh();status('Cloud saved.')});
$('delete').onclick=()=>guard(async()=>{const id=uid();if(!confirm('Delete this game’s cloud save? Local account and guest data stay on this device.'))return;await api.erase(id,remote.revision);setMeta(id,{revision:null,hash:''});if(currentProfile()===id)selectProfile(null);await refresh();status('Cloud save deleted; local account progress retained. Choose guest or explicitly sync again.')});
$('export').onclick=()=>guard(async()=>{const id=uid(),local=slot(id);if(!hasProgress(local))throw Error('No local account save');const b=await pack(local);const u=URL.createObjectURL(new Blob([b.text],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='beyond-games-local-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);status('Backup downloaded.')});
view();guard(async()=>{api=await connect();await refresh();api.observe(async u=>{if(busy)return;if(u?.uid!==user?.uid){user=u;remote=null;view();try{await refresh()}catch{status('Cloud status unavailable')}}});status(user?'Choose the save you want to use.':'Sign in to save progress across devices.')})
