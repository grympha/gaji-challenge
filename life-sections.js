// View-only disclosure preferences. Never included in gameplay/backup/cloud data.
const validKey=k=>typeof k==='string'&&/^[a-z][a-z0-9-]{0,63}$/.test(k);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function createLifeGroups(store,key){
 let opened={};
 try{const saved=JSON.parse(store?.getItem(key)||'{}');if(saved&&typeof saved==='object'&&!Array.isArray(saved))for(const [k,v] of Object.entries(saved))if(validKey(k)&&typeof v==='boolean')opened[k]=v}catch{}
 function set(id,value){if(!validKey(id))return;opened[id]=Boolean(value);try{store?.setItem(key,JSON.stringify(opened))}catch{}}
 function isOpen(id,initial=false){return Object.hasOwn(opened,id)?opened[id]:Boolean(initial)}
 function view(id,title,desc,body,{initial=false,icon='◇'}={}){if(!validKey(id))throw Error('Unknown disclosure');
  return '<details class="life-group" data-life-group="'+id+'"'+(isOpen(id,initial)?' open':'')+'><summary><span class="life-group-icon" aria-hidden="true">'+esc(icon)+'</span><span class="life-group-copy"><strong>'+esc(title)+'</strong><small>'+esc(desc)+'</small></span><span class="life-group-chevron" aria-hidden="true">⌄</span></summary><div class="life-group-body">'+body+'</div></details>';
 }
 return {isOpen,set,view};
}
