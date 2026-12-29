import test from 'node:test';
import assert from 'node:assert/strict';
import {newLife,enableAdventure,enableLifetime,restoreLife} from '../life.js';
import {newGame} from '../real.js';
import {newDaily} from '../daily.js';
import {inspect,encode,decode,replace,preserveInvalid,recoveryExport,RECOVERY_KEY} from '../backup-core.js';
import {summary,canPack,pack} from '../game-adapter.js';
import {slot} from '../profile-store.js';
const LIFE='gaji-life-v1', REG='gaji-challenge-v1', DAILY='gaji-challenge-v1-daily', BEST='gaji-challenge-v1-best';
const broken='{"month":457,"cash":27878}';
function fixture(){const data=new Map;const base={getItem:k=>data.has(k)?data.get(k):null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};return {base,guest:slot(null,base),account:slot('synthetic-account',base)}}
const good=JSON.stringify(enableLifetime(enableAdventure(newLife('tech')))),regular=JSON.stringify(newGame('normal','single',100)),daily=JSON.stringify({date:'2026-12-29',state:newDaily('2026-12-29')});
test('Absent storage, valid and invalid Life saves distinguish in both languages',()=>{const {guest}=fixture();assert.equal(summary(guest),'No active game');guest.setItem(LIFE,good);assert(restoreLife(good));assert.match(summary(guest,'ms'),/Perjalanan bulan 1/);guest.setItem(LIFE,broken);assert.equal(restoreLife(broken),null);assert.match(summary(guest,'ms'),/Pemulihan diperlukan/);assert.doesNotMatch(summary(guest),/457/);assert.equal(canPack(guest),false)});
test('Malformed save plus valid modes: export raw and block cloud upload without deleting data',async()=>{const {guest}=fixture();guest.setItem(LIFE,broken);guest.setItem(REG,regular);guest.setItem(DAILY,daily);guest.setItem(BEST,'{"2026-12-29":{"score":70,"total":500,"attempts":1}}');assert.match(summary(guest),/Regular day 1/);assert.deepEqual(inspect(guest).invalid,[{key:LIFE,raw:broken}]);let out=JSON.parse(recoveryExport(guest));assert.deepEqual(out.invalid,[{key:LIFE,raw:broken}]);await assert.rejects(pack(guest));assert.equal(guest.getItem(LIFE),broken);assert.equal(guest.getItem(REG),regular)});
test('Archive before replacement keeps original, deduplicates and isolates account profile',async()=>{const {guest,account}=fixture();guest.setItem(LIFE,broken);guest.setItem(REG,regular);account.setItem(LIFE,good);preserveInvalid(guest,[LIFE]);preserveInvalid(guest,[LIFE]);assert.equal(JSON.parse(guest.getItem(RECOVERY_KEY)).length,1);guest.setItem(LIFE,good);const exported=JSON.parse(recoveryExport(guest));assert.equal(JSON.parse(exported.archivedRecovery)[0].raw,broken);assert.equal(guest.getItem(REG),regular);assert.equal(account.getItem(RECOVERY_KEY),null);const packed=await pack(guest);assert(!packed.text.includes('gaji-recovery-v1'));assert.equal(guest.getItem(LIFE),good)});
test('Cloud/backup replace preserves raw invalid target without touching guest',async()=>{const {guest,account}=fixture();guest.setItem(LIFE,good);guest.setItem(REG,regular);account.setItem(LIFE,broken);const backup=await decode(await encode(guest));replace(account,backup);assert.equal(JSON.parse(account.getItem(RECOVERY_KEY))[0].raw,broken);assert.equal(account.getItem(LIFE),good);assert.equal(guest.getItem(RECOVERY_KEY),null);assert.equal(guest.getItem(REG),regular)});
test('Quota failure and malformed recovery archive block replacement, keep old data intact',async()=>{const {guest,account}=fixture();guest.setItem(LIFE,good);account.setItem(LIFE,broken);const backup=await decode(await encode(guest));const fail={...account,setItem(k,v){if(k===RECOVERY_KEY)throw Error('quota');account.setItem(k,v)}};assert.throws(()=>replace(fail,backup),/quota/);assert.equal(account.getItem(LIFE),broken);account.setItem(RECOVERY_KEY,'malformed archive');assert.throws(()=>replace(account,backup));assert.equal(account.getItem(LIFE),broken)});

test('Actual Home and Life entry modules: warning, cancel, confirmation, reload; offline mock browser boundary',async()=>{
 const {base,guest,account}=fixture();globalThis.localStorage=base;globalThis.sessionStorage={getItem:()=>null};globalThis.window={addEventListener(){},dispatchEvent(){},scrollTo(){}};let nodes=new Map;
 const node=()=>({dataset:{},innerHTML:'',textContent:'',setAttribute(){},classList:{toggle(){}},addEventListener(name,fn){this[name]=fn}});
 const get=id=>{if(id==='sound-controls')return null;if(!nodes.has(id))nodes.set(id,node());return nodes.get(id)};
 globalThis.document={getElementById:get,querySelector:get,documentElement:{lang:'en'},addEventListener(){},readyState:'complete'};
 guest.setItem('gaji-challenge-v1-lang','en');guest.setItem(LIFE,broken);account.setItem(LIFE,good);
 await import('../app.js');assert.match(get('game').innerHTML,/Review Life Journey recovery/);assert.match(get('game').innerHTML,/Download recovery data/);
 await import('../life-app.js');assert.match(get('life').innerHTML,/old saves cannot be read/);assert.match(get('life').innerHTML,/Start my life journey/);
 let confirmCount=0;globalThis.confirm=()=>{confirmCount++;return false};globalThis.alert=msg=>{throw Error(msg)};
 const event={target:{closest:()=>({dataset:{action:'start-life'}})}};get('life').click(event);assert.equal(confirmCount,1);assert.equal(guest.getItem(LIFE),broken);assert.equal(guest.getItem(RECOVERY_KEY),null);
 globalThis.confirm=()=>true;get('life').click(event);assert.equal(JSON.parse(guest.getItem(LIFE)).month,1);assert.equal(JSON.parse(guest.getItem(RECOVERY_KEY))[0].raw,broken);assert.equal(account.getItem(LIFE),good);assert.match(get('life').innerHTML,/Month 1/);
 assert(restoreLife(guest.getItem(LIFE)));await import('../life-app.js?reload');assert.match(get('life').innerHTML,/Month 1/);assert.doesNotMatch(get('life').innerHTML,/Start my life journey/);
});
