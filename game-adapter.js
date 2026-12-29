import {encode,decode,replace,details,inspect} from './backup-core.js';
import {sha} from './cloud-wire.js';
export function hasProgress(s){return ['gaji-life-v1','gaji-challenge-v1','gaji-challenge-v1-daily','gaji-life-legacy-v1','gaji-challenge-v1-best'].some(k=>s.getItem(k)!==null)}
export async function pack(s){const text=await encode(s);return {text,hash:await sha(JSON.parse(text).payload)}}
export async function unpack(text){const data=await decode(text);return {data,hash:await sha(JSON.stringify(data))}}
export async function apply(s,text){const {data}=await unpack(text);replace(s,data)}
export function summary(s,lang='en'){const t=(en,ms)=>lang==='ms'?ms:en;try{const {validData,invalid}=inspect(s),d=details(validData);return [invalid.length?t('Recovery needed — unreadable save','Pemulihan diperlukan — simpanan tidak dapat dibaca'):null,d.life?t('Life month','Perjalanan bulan')+' '+d.life.month+' · RM'+d.life.cash:null,d.regular?t('Regular day','Bulan biasa hari')+' '+d.regular.day:null,d.daily?t('Daily','Harian')+' '+d.daily.date+' · '+t('day','hari')+' '+d.daily.day:null].filter(Boolean).join(' | ')||t('No active game','Tiada permainan aktif')}catch{return t('Local progress unavailable','Kemajuan tempatan tidak tersedia')}}
export function canPack(s){try{return !inspect(s).invalid.length}catch{return false}}
