import {inspect,preserveInvalid,hasRecovery,recoveryExport} from './backup-core.js';
import {currentProfile,setMeta} from './profile-store.js';
export function recoveryPrompt(storage,keys,english){
 const t=(ms,en)=>english?en:ms;
 try{
  if(!inspect(storage,keys).invalid.length)return true;
  if(!confirm(t('Simpanan lama tidak dapat dibaca. Simpan salinan pemulihan pada peranti dan teruskan dengan permainan baharu? Untuk menyimpan salinan luar peranti, pilih Muat turun data pemulihan dahulu. Kemajuan lain tidak diganti.','An existing save cannot be read. Keep a recovery copy on this device and continue with a new game? To keep a separate file, choose Download recovery data first. Other progress will not be replaced.')))return false;
  preserveInvalid(storage,keys);
  const uid=currentProfile();if(uid)setMeta(uid,{revision:null,hash:''});
  return true;
 }catch{alert(t('Salinan pemulihan tidak dapat disimpan. Permainan lama tidak diganti. Muat turun fail pemulihan dan kosongkan ruang peranti sebelum cuba lagi.','The recovery copy could not be stored. The old save has not been replaced. Download recovery data and free device space before trying again.'));return false}
}
export function recoveryNotice(storage,english){
 const t=(ms,en)=>english?en:ms;
 try{
  if(!hasRecovery(storage))return '';
  const invalid=inspect(storage).invalid.length>0;
  return '<section class="recovery-notice" role="status"><h2>'+t('Pemulihan simpanan','Save recovery')+'</h2><p>'+ (invalid?t('Satu atau lebih simpanan lama tidak dapat dibaca. Simpanan asal tidak dipadam. Muat turun data pemulihan sebelum memulakan permainan baharu atau mengganti kemajuan.','One or more old saves cannot be read. Original data has not been deleted. Download recovery data before starting a new game or replacing progress.'):t('Salinan simpanan lama disimpan pada peranti ini. Muat turun jika diperlukan.','A recovery copy of an old save is stored on this device. Download it if needed.'))+'</p><button class="secondary" data-action="recovery-export">'+t('Muat turun data pemulihan','Download recovery data')+'</button><small>'+t('Fail pemulihan adalah data asal, bukan sandaran permainan yang boleh diimport terus.','A recovery file contains original data, not a normal importable game backup.')+'</small></section>';
 }catch{return '<section class="recovery-notice">'+t('Simpanan peranti tidak tersedia.','Device storage unavailable.')+'</section>'}
}
export function downloadRecovery(storage){
 const url=URL.createObjectURL(new Blob([recoveryExport(storage)],{type:'application/json'})),a=document.createElement('a');
 a.href=url;a.download='gaji-recovery-'+new Date().toISOString().slice(0,10)+'.json';
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);
}
