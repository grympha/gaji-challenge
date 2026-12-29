/* Install controls and offline status. No accounts, telemetry or player data in Cache Storage. */
(()=> {
 let deferred=null,registration=null,offlineReady=false,offlineFailed=false,installed=false,applying=false;
 const standalone=()=>installed||matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
 const $=id=>document.getElementById(id);
 const t=(ms,en)=>document.documentElement.lang==='en'?en:ms;
 function render(){
  const panel=$('pwa-panel');if(!panel)return;
  if($('pwa-install'))$('pwa-install').hidden=standalone();
  if($('pwa-install'))$('pwa-install').textContent=deferred?t('Pasang aplikasi','Install app'):t('Cara pasang','How to install');
  $('pwa-heading').textContent=standalone()?t('Gaji Challenge dipasang','Gaji Challenge installed'):t('Main seperti aplikasi','Play as an app');
  $('pwa-status').textContent=offlineReady?t('Sedia untuk main tanpa internet','Ready to play offline'):t('Menyediakan permainan luar talian…','Preparing offline play…');
  if(offlineFailed&&!offlineReady)$('pwa-status').textContent=t('Mod luar talian belum tersedia. Cuba muat semula semasa dalam talian.','Offline setup unavailable. Try refreshing while online.');
  if(!('serviceWorker' in navigator))$('pwa-status').textContent=t('Mod luar talian tidak disokong oleh pelayar ini.','Offline mode is not supported by this browser.');
  if($('pwa-update')){$('pwa-update').hidden=!registration?.waiting;$('pwa-update').textContent=t('Kemas kini permainan','Update game')}
  $('pwa-help').textContent=t('Chrome Android: buka menu ⋮, pilih Pasang aplikasi atau Tambah pada skrin utama, kemudian Pasang. iPhone/iPad: Safari, Kongsi, Tambah pada Skrin Utama. Mula-mula buka permainan dengan internet dan tunggu status sedia. Ranking global tidak tersedia dalam edisi ini. Jangan padam data pelayar jika mahu menyimpan kemajuan.','Android Chrome: open ⋮, choose Install app or Add to Home screen, then Install. iPhone/iPad: in Safari, Share, Add to Home Screen. Open the game online first and wait for the ready status. Global rankings are unavailable in this edition. Do not clear browser data if you want to keep your progress.');
 }
 addEventListener('beforeinstallprompt',e=>{if(!$('pwa-panel'))return;e.preventDefault();deferred=e;render()});
 addEventListener('appinstalled',()=>{deferred=null;installed=true;render()});
 matchMedia('(display-mode: standalone)').addEventListener?.('change',render);
 function watch(reg){registration=reg;const observe=()=>{const candidate=reg.installing;candidate?.addEventListener('statechange',()=>{if(candidate.state==='redundant'&&!reg.active)offlineFailed=true;render()});render()};reg.addEventListener('updatefound',observe);observe()}
 async function start(){
  const button=$('pwa-install');if(button)button.onclick=async()=>{if(deferred){const prompt=deferred;deferred=null;render();try{await prompt.prompt();await prompt.userChoice}catch{}finally{render()}}else{$('pwa-help').hidden=!$('pwa-help').hidden;button.setAttribute('aria-expanded',String(!$('pwa-help').hidden))}};
  if($('pwa-update'))$('pwa-update').onclick=()=>{if(registration?.waiting){applying=true;registration.waiting.postMessage({type:'ACTIVATE_UPDATE'})}};
  new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  render();
  if(!('serviceWorker' in navigator))return;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(applying)location.reload();else if(navigator.serviceWorker.controller){offlineReady=true;render()}});
  try{const reg=await navigator.serviceWorker.register('/gaji-challenge/sw.js',{scope:'/gaji-challenge/',updateViaCache:'none'});watch(reg);
   await navigator.serviceWorker.ready;offlineReady=true;render();
   reg.update().catch(()=>{});
  }catch{offlineFailed=true;render()}
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
