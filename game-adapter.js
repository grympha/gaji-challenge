import {encode,decode,replace,details,snapshot} from './backup-core.js';
import {sha} from './cloud-wire.js';
export function hasProgress(s){return !!(s.getItem('gaji-life-v1')||s.getItem('gaji-challenge-v1')||s.getItem('gaji-challenge-v1-daily')||s.getItem('gaji-life-legacy-v1')||s.getItem('gaji-challenge-v1-best'))}
export async function pack(s){const text=await encode(s);return {text,hash:await sha(JSON.parse(text).payload)}}
export async function unpack(text){const data=await decode(text);return {data,hash:await sha(JSON.stringify(data))}}
export async function apply(s,text){const {data}=await unpack(text);replace(s,data)}
export function summary(s){try{const d=details(snapshot(s));return [d.life?'Life month '+d.life.month+' · RM'+d.life.cash:null,d.regular?'Regular day '+d.regular.day:null,d.daily?'Daily '+d.daily.date+' · day '+d.daily.day:null].filter(Boolean).join(' | ')||'No active game'}catch{return 'Local progress unavailable'}}
