import {restore} from './real.js';
import {restoreDaily,readBests} from './daily.js';
import {restoreLife} from './life.js';
import {validRecord} from './legacy-core.js';
import {normalizeSettings} from './sound-core.js';
export const FORMAT='gaji-challenge-save-v1',MAX=8*1024*1024;
export const KEYS=Object.freeze(['gaji-challenge-v1','gaji-challenge-v1-daily','gaji-challenge-v1-best','gaji-challenge-v1-active','gaji-challenge-v1-lang','gaji-life-v1','gaji-life-legacy-v1','gaji-life-pace-v1','gaji-sound-v1']);
const safe=(x,depth=0)=>{if(depth>60)return false;if(typeof x==='string')return x.length<=1000&&!/[<>"]/.test(x);if(x===null||typeof x==='boolean')return true;if(typeof x==='number')return Number.isFinite(x);if(Array.isArray(x))return x.every(v=>safe(v,depth+1));if(x&&typeof x==='object')return Object.entries(x).every(([k,v])=>!['__proto__','constructor','prototype'].includes(k)&&safe(k,depth+1)&&safe(v,depth+1));return false};
export const valid=(k,v)=>{
 if(v===null)return null;
 if(typeof v!=='string'||v.length>MAX)throw Error('Invalid progress value');
 const i=KEYS.indexOf(k);
 if(i===3||i===4||i===7){if(!(i===3?['regular','daily']:i===4?['ms','en']:['quick','full']).includes(v))throw Error('Invalid setting');return v}
 const obj=JSON.parse(v);if(!safe(obj))throw Error('Unsafe or malformed progress');
 let normalized;
 if(i===0)normalized=restore(v);
 if(i===1)normalized=restoreDaily(v);
 if(i===2){normalized=readBests(v);if(!obj||Array.isArray(obj)||Object.keys(obj).length!==Object.keys(normalized).length)throw Error('Invalid personal records');normalized=Object.fromEntries(Object.entries(normalized).map(([d,b])=>[d,{score:b.score,total:b.total,attempts:b.attempts}]))}
 if(i===5)normalized=restoreLife(v);
 if(i===6){if(!Array.isArray(obj)||obj.length>12||!obj.every(validRecord))throw Error('Invalid archived journeys');normalized=obj}
 if(i===8){if(obj?.v!==1)throw Error('Invalid sound settings');normalized=normalizeSettings(obj)}
 if(normalized==null)throw Error('Invalid saved game');
 return JSON.stringify(normalized)
};
// Keep unrecoverable original strings outside normal backups and cloud payloads.
export const RECOVERY_KEY='gaji-recovery-v1';
export function inspect(storage,keys=KEYS){
 const invalid=[],validData={};
 for(const key of keys){const raw=storage.getItem(key);try{validData[key]=valid(key,raw)}catch{invalid.push({key,raw});validData[key]=null}}
 return {invalid,validData};
}
export function recoveryRecords(storage){
 const raw=storage.getItem(RECOVERY_KEY);
 if(raw===null)return [];
 const records=JSON.parse(raw);
 if(!Array.isArray(records)||!records.every(r=>r&&KEYS.includes(r.key)&&typeof r.raw==='string'&&typeof r.savedAt==='string'))throw Error('Recovery archive unreadable');
 return records;
}
export function hasRecovery(storage){try{return storage.getItem(RECOVERY_KEY)!==null||inspect(storage).invalid.length>0}catch{return true}}
export function preserveInvalid(storage,keys=KEYS){
 const {invalid}=inspect(storage,keys);if(!invalid.length)return false;
 const records=recoveryRecords(storage),savedAt=new Date().toISOString();
 for(const r of invalid)if(!records.some(x=>x.key===r.key&&x.raw===r.raw))records.push({...r,savedAt});
 const serialized=JSON.stringify(records);
 storage.setItem(RECOVERY_KEY,serialized);
 if(storage.getItem(RECOVERY_KEY)!==serialized)throw Error('Recovery archive could not be saved');
 return true;
}
export function recoveryExport(storage){
 const archive=storage.getItem(RECOVERY_KEY);
 const {invalid}=inspect(storage);
 return JSON.stringify({format:'gaji-recovery-v1',createdAt:new Date().toISOString(),invalid,originalProfile:snapshot(storage),archivedRecovery:archive},null,2)
}
export function snapshot(storage){return Object.fromEntries(KEYS.map(k=>[k,storage.getItem(k)]))}
function validate(data){
 if(!data||typeof data!=='object'||Array.isArray(data)||Object.keys(data).length!==KEYS.length||KEYS.some(k=>!Object.hasOwn(data,k)))throw Error('Wrong save format or missing fields');
 const out=Object.fromEntries(KEYS.map(k=>[k,valid(k,data[k])]));
 if(out[KEYS[3]]==='daily'&&!out[KEYS[1]])out[KEYS[3]]='regular';
 return out;
}
async function digest(s){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
export async function encode(storage){const payload=JSON.stringify(validate(snapshot(storage)));if(payload.length>MAX)throw Error('Backup is too large');const out=JSON.stringify({format:FORMAT,payload,checksum:await digest(payload)});if(new TextEncoder().encode(out).length>MAX)throw Error('Backup is too large');return out}
export async function decode(text){if(typeof text!=='string'||text.length>MAX)throw Error('Backup is too large');const b=JSON.parse(text);if(b?.format!==FORMAT||typeof b.payload!=='string'||typeof b.checksum!=='string')throw Error('Not a Gaji Challenge backup');if(await digest(b.payload)!==b.checksum)throw Error('Backup checksum does not match');return validate(JSON.parse(b.payload))}
export function replace(storage,data){const before=snapshot(storage),next=validate(data);preserveInvalid(storage);try{for(const k of KEYS){if(next[k]===null)storage.removeItem(k);else storage.setItem(k,next[k])}return before}catch(e){try{for(const k of KEYS){if(before[k]===null)storage.removeItem(k);else storage.setItem(k,before[k])}}catch{throw Error('Storage rollback failed; keep your backup file')}throw Error('Storage unavailable; restore not completed')}}
export function details(data){const s=data[KEYS[5]]?JSON.parse(data[KEYS[5]]):null,r=data[KEYS[0]]?JSON.parse(data[KEYS[0]]):null,d=data[KEYS[1]]?JSON.parse(data[KEYS[1]]):null;return {life:s?{month:s.month,cash:s.cash,fund:s.fund}:null,regular:r?{day:r.day,cash:r.cash}:null,daily:d?{date:d.date,day:d.state.day}:null}}
