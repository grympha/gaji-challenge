// Original short synthesized cues and a gentle, original instrumental game loop.
export const SETTINGS_KEY='gaji-sound-v1';
export const DEFAULTS=Object.freeze({v:1,effects:true,music:false,volume:.55});
export function normalizeSettings(raw){if(raw?.v!==1)return {...DEFAULTS};return {v:1,effects:typeof raw.effects==='boolean'?raw.effects:DEFAULTS.effects,music:typeof raw.music==='boolean'?raw.music:DEFAULTS.music,volume:Number.isFinite(raw.volume)?Math.max(0,Math.min(1,raw.volume)):DEFAULTS.volume}}
export function loadSoundSettings(storage){try{return normalizeSettings(JSON.parse(storage.getItem(SETTINGS_KEY)))}catch{return {...DEFAULTS}}}
export function persistSoundSettings(storage,settings){try{storage.setItem(SETTINGS_KEY,JSON.stringify(normalizeSettings(settings)));return true}catch{return false}}
const note=(frequency,at,duration,amplitude=.14,type='sine')=>({frequency,at,duration,amplitude,type});
// Original transaction sounds: neutral spending feedback, positive savings, gentle warning.
export const CUES=Object.freeze({
 tap:[note(460,0,.055,.075,'sine')],
 spend:[note(770,0,.04,.12,'triangle'),note(410,.043,.098,.092,'sine')],
 income:[note(740,0,.09,.16,'triangle'),note(1110,.062,.19,.13,'sine')],
 save:[note(523.25,0,.12,.14,'triangle'),note(659.25,.07,.16,.10,'sine'),note(880,.15,.19,.09,'sine')],
 withdraw:[note(650,0,.08,.11,'sine'),note(545,.08,.15,.095,'triangle')],
 decision:[note(480,0,.10,.10,'triangle'),note(660,.07,.12,.075,'sine')],
 day:[note(392,0,.07,.09,'sine'),note(523.25,.07,.11,.09,'triangle')],
 warning:[note(330,0,.16,.12,'sine'),note(293.66,.15,.20,.085,'sine')],
 month:[note(392,0,.19,.11,'triangle'),note(493.88,.15,.19,.13,'sine'),note(587.33,.30,.22,.11,'triangle'),note(739.99,.47,.30,.11,'sine')],
 career:[note(440,0,.12,.12,'triangle'),note(554.37,.10,.15,.14,'sine'),note(659.25,.22,.18,.13,'triangle'),note(880,.35,.32,.12,'sine'),note(554.37,.35,.27,.07,'sine')],
 milestone:[note(392,0,.14,.13,'triangle'),note(587.33,.13,.16,.12,'sine'),note(698.46,.27,.16,.12,'triangle'),note(783.99,.41,.35,.12,'sine'),note(1046.5,.53,.27,.07,'sine')]
});
export const cueLength=cue=>Math.max(0,...cue.map(n=>n.at+n.duration));
// Spending is not a wrong answer: highlight the result, not a judgment of the choice.
export function decisionCue(before,after,entry){
 if(before>=0&&after<0)return 'warning';
 const actual=entry?.eventCash??entry?.cash??0;
 return actual>0?'income':actual<0?'spend':'decision';
}
export function transferCue(amount){return amount>0?'save':amount<0?'withdraw':'decision'}
export const BEAT=60/86,LOOP_BEATS=32;
const hz=m=>440*Math.pow(2,(m-69)/12);
const mnote=(m,beat,dur,amp,type='sine',attack=.025)=>({...note(hz(m),beat*BEAT,dur*BEAT,amp,type),attack});
// Eight bars of an original soft lounge instrumental: warm bass, brushed keys,
// offbeat chord pulses and sparse high notes. No sampled or recognizable music.
const bars=[
 {bass:45,keys:[57,60,64,71],high:[76,null,71,74]},
 {bass:50,keys:[57,62,65,69],high:[null,72,69,null]},
 {bass:43,keys:[55,59,62,69],high:[74,null,71,67]},
 {bass:48,keys:[55,60,64,71],high:[null,76,null,72]},
 {bass:41,keys:[53,57,60,64],high:[69,72,null,76]},
 {bass:45,keys:[57,60,64,67],high:[null,74,72,null]},
 {bass:50,keys:[57,62,65,72],high:[77,null,74,69]},
 {bass:43,keys:[55,59,62,65],high:[71,67,null,null]}
];
export const MUSIC=Object.freeze(bars.flatMap((b,i)=>{
 const k=i*4;
 return [mnote(b.bass,k,1.45,.07,'sine',.04),mnote(b.bass+12,k+2.45,.87,.035,'sine',.035),
 ...[.34,2.15].flatMap((at,j)=>b.keys.flatMap((p,n)=>[
 mnote(p,k+at+n*.025,j?1.35:1.7,.023,'sine',.045),
 mnote(p+12,k+at+n*.025,.32,.006,'triangle',.012)
 ])),
 ...b.high.flatMap((p,n)=>p===null?[]:[mnote(p,k+n+.13,.58,.04,'sine',.025)])
 ];
}));
export function scheduleTones(ctx,bus,notes,start,volume=1){const nodes=[];for(const n of notes){const oscillator=ctx.createOscillator(),envelope=ctx.createGain();oscillator.type=n.type;oscillator.frequency.setValueAtTime(n.frequency,start+n.at);const s=start+n.at,end=s+n.duration,peak=Math.max(.00001,n.amplitude*volume);envelope.gain.setValueAtTime(.00001,s);envelope.gain.linearRampToValueAtTime(peak,s+Math.min(n.attack??.018,n.duration*.3));envelope.gain.exponentialRampToValueAtTime(.00001,end);oscillator.connect(envelope);envelope.connect(bus);oscillator.onended=()=>{try{oscillator.disconnect();envelope.disconnect()}catch{}};oscillator.start(s);oscillator.stop(end+.015);nodes.push(oscillator)}return nodes}
