export type ShapesSound='correct'|'other'|'jump'|'impact'|'complete';
export type ShapesAudioChannel='music'|'effects';
export interface ShapesAudioPreferences {music:boolean;effects:boolean}
export const shapesAudioKey='corrida-formas-audio-v1';
export const shapesAudioRules=Object.freeze({musicVolume:.28,effectsVolume:.55,step:.3,ahead:.2,maxVoices:12});
// Original project composition, CC0: see docs/corrida-formas-audio-CC0.txt.
export const shapesMelody:readonly (number|null)[]=[72,null,76,79,74,null,76,72,69,null,72,76,74,72,null,69,65,null,69,72,76,null,74,72,67,71,null,74,79,76,74,null];
const cues:Record<ShapesSound,{notes:number[];spacing:number;duration:number;volume:number;type:OscillatorType;priority:number}>={
 correct:{notes:[659.25,880],spacing:.09,duration:.18,volume:.14,type:'sine',priority:3},
 other:{notes:[392],spacing:0,duration:.15,volume:.09,type:'sine',priority:1},
 jump:{notes:[330,494],spacing:.055,duration:.12,volume:.09,type:'triangle',priority:2},
 impact:{notes:[155,110],spacing:.065,duration:.14,volume:.13,type:'triangle',priority:4},
 complete:{notes:[523.25,659.25,783.99,1046.5],spacing:.11,duration:.2,volume:.14,type:'sine',priority:5},
};
type Voice={source:OscillatorNode;gain:GainNode;channel:ShapesAudioChannel};
export function readShapesAudioPreferences():ShapesAudioPreferences {try{const value=JSON.parse(localStorage.getItem(shapesAudioKey)??'{}');return{music:typeof value?.music==='boolean'?value.music:true,effects:typeof value?.effects==='boolean'?value.effects:true};}catch{return{music:true,effects:true};}}
/** One lazy graph, two independent buses; silence or audio failure never changes gameplay. */
export class ShapesAudio {
 readonly preferences:ShapesAudioPreferences;onChange=():void=>{};
 private context:AudioContext|null=null;private master:GainNode|null=null;private limiter:DynamicsCompressorNode|null=null;private music:GainNode|null=null;private effects:GainNode|null=null;
 private voices=new Set<Voice>();private timer:ReturnType<typeof setInterval>|null=null;private disposed=false;private running=false;private unlocked=false;private failed=false;private beat=0;private nextBeat=0;private effectUntil=0;private priority=0;private ended=false;private endTimer:ReturnType<typeof setTimeout>|null=null;private pending:Promise<void>|null=null;private pendingSound:{kind:ShapesSound;at:number}|null=null;private effectCount=0;private lastSound:ShapesSound|null=null;
 constructor(preferences=readShapesAudioPreferences()){this.preferences={...preferences};}
 private notify():void {if(!this.disposed)this.onChange();}
 private volume(channel:ShapesAudioChannel):number {return this.preferences[channel]?channel==='music'?shapesAudioRules.musicVolume:shapesAudioRules.effectsVolume:0;}
 private applyVolumes():void {const c=this.context;if(!c)return;for(const channel of ['music','effects'] as const){const gain=channel==='music'?this.music:this.effects;gain?.gain.cancelScheduledValues(c.currentTime);gain?.gain.setTargetAtTime(this.volume(channel),c.currentTime,.025);}}
 /** Called only from a user gesture; a rejected resume can be retried by the next gesture. */
 unlock():Promise<void> {
  if(this.disposed||(!this.preferences.music&&!this.preferences.effects))return Promise.resolve();
  if(this.unlocked&&this.context?.state==='running'){if(this.running)this.startClock();return Promise.resolve();}
  if(this.pending){if(this.context?.state==='suspended')void this.context.resume().catch(()=>{});return this.pending;}
  this.pending=this.open().finally(()=>{this.pending=null;});return this.pending;
 }
 private async open():Promise<void> {
  try{
   if(!this.context){const AudioClass=window.AudioContext??(window as unknown as {webkitAudioContext?:typeof AudioContext}).webkitAudioContext;if(!AudioClass)throw Error('Web Audio unavailable');const c=new AudioClass();this.context=c;this.master=c.createGain();this.master.gain.value=.8;this.limiter=c.createDynamicsCompressor();this.limiter.threshold.value=-14;this.limiter.knee.value=20;this.limiter.ratio.value=4;this.master.connect(this.limiter);this.limiter.connect(c.destination);this.music=c.createGain();this.effects=c.createGain();this.music.connect(this.master);this.effects.connect(this.master);this.music.gain.value=this.volume('music');this.effects.gain.value=this.volume('effects');}
   const c=this.context;await c.resume();if(this.disposed||c!==this.context)return;
   this.unlocked=c.state==='running';this.failed=false;this.applyVolumes();
   if(this.running&&(this.preferences.music||this.preferences.effects)){this.startClock();const waiting=this.pendingSound;this.pendingSound=null;if(waiting&&performance.now()-waiting.at<250)this.play(waiting.kind);}else this.silence();this.notify();
  }catch{if(!this.disposed){this.failed=true;this.unlocked=false;this.silence();this.closeGraph();this.notify();}}
 }
 setEnabled(channel:ShapesAudioChannel,enabled:boolean):void {if(this.disposed)return;this.preferences[channel]=enabled;try{localStorage.setItem(shapesAudioKey,JSON.stringify(this.preferences));}catch{}this.applyVolumes();if(!enabled){this.stopVoices(channel);if(channel==='effects'){this.pendingSound=null;this.effectUntil=0;this.priority=0;}}if(!this.preferences.music&&!this.preferences.effects)this.silence();else if(this.unlocked&&this.running&&this.context?.state==='running')this.startClock();this.notify();}
 setRunning(running:boolean):void {if(this.disposed||(this.ended&&running))return;this.running=running;if(!running)this.silence();else if(this.unlocked&&this.context&&(this.preferences.music||this.preferences.effects))void this.unlock();this.notify();}
 private startClock():void {if(this.ended||this.timer!==null)return;this.nextBeat=(this.context?.currentTime??0)+.035;this.timer=setInterval(()=>this.scheduleMusic(),100);this.scheduleMusic();}
 private silence():void {if(this.endTimer!==null)clearTimeout(this.endTimer);this.endTimer=null;this.pendingSound=null;if(this.timer!==null)clearInterval(this.timer);this.timer=null;this.stopVoices();this.effectUntil=0;this.priority=0;try{void this.context?.suspend().catch(()=>{});}catch{}}
 private stopVoices(channel?:ShapesAudioChannel):void {for(const voice of [...this.voices])if(!channel||voice.channel===channel){voice.source.onended=null;try{voice.source.stop();}catch{}voice.source.disconnect();voice.gain.disconnect();this.voices.delete(voice);}}
 private tone(frequency:number,start:number,duration:number,volume:number,channel:ShapesAudioChannel,type:OscillatorType):void {
  const c=this.context,bus=channel==='music'?this.music:this.effects;if(!c||!bus||this.voices.size>=shapesAudioRules.maxVoices)return;
  const source=c.createOscillator(),gain=c.createGain();source.type=type;source.frequency.setValueAtTime(frequency,start);gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(volume,start+.008);gain.gain.exponentialRampToValueAtTime(.0001,start+duration);source.connect(gain);gain.connect(bus);const voice:Voice={source,gain,channel};this.voices.add(voice);source.onended=()=>{source.disconnect();gain.disconnect();this.voices.delete(voice);};source.start(start);source.stop(start+duration+.015);
 }
 private scheduleMusic():void {
  const c=this.context;if(!c||!this.running||!this.unlocked||c.state!=='running'||!this.preferences.music)return;
  if(this.nextBeat<c.currentTime-.05)this.nextBeat=c.currentTime+.025;
  while(this.nextBeat<c.currentTime+shapesAudioRules.ahead){const step=this.beat%shapesMelody.length,note=shapesMelody[step];if(note!==null)this.tone(440*2**((note-69)/12),this.nextBeat,.25,.075,'music','triangle');if(step%8===0){const bass=[48,45,41,43][Math.floor(step/8)];this.tone(440*2**((bass-69)/12),this.nextBeat,.48,.055,'music','sine');}this.beat++;this.nextBeat+=shapesAudioRules.step;}
 }
 play(kind:ShapesSound):boolean {
  const c=this.context;if(this.disposed||!this.running||!this.preferences.effects||(this.ended&&kind!=='impact'))return false;if(!this.unlocked||c?.state!=='running'){if(this.pending&&(!this.pendingSound||cues[kind].priority>=cues[this.pendingSound.kind].priority))this.pendingSound={kind,at:performance.now()};return false;}
  const cue=cues[kind],now=c.currentTime;if(now<this.effectUntil&&cue.priority<this.priority)return false;
  if(now<this.effectUntil&&kind===this.lastSound)return false;
  this.stopVoices('effects');this.priority=cue.priority;this.effectUntil=now+cue.spacing*(cue.notes.length-1)+cue.duration;this.lastSound=kind;this.effectCount++;
  cue.notes.forEach((note,i)=>this.tone(note,now+i*cue.spacing,cue.duration,cue.volume,'effects',cue.type));document.dispatchEvent(new CustomEvent('shapes-audio-event',{detail:{kind}}));this.notify();return true;
 }
 get diagnostics(){return{music:this.preferences.music,effects:this.preferences.effects,unlocked:this.unlocked,failed:this.failed,running:this.running,context:this.context?.state??'none',voices:this.voices.size,musicVoices:[...this.voices].filter(v=>v.channel==='music').length,effectVoices:[...this.voices].filter(v=>v.channel==='effects').length,effectCount:this.effectCount,lastSound:this.lastSound,beat:this.beat,clock:this.timer!==null,disposed:this.disposed};}
 endRun():void {if(this.disposed||this.ended)return;this.ended=true;if(this.timer!==null)clearInterval(this.timer);this.timer=null;this.stopVoices('music');this.play('impact');this.endTimer=setTimeout(()=>this.setRunning(false),260);}
 private closeGraph():void {for(const node of [this.music,this.effects,this.master,this.limiter])node?.disconnect();try{void this.context?.close().catch(()=>{});}catch{}this.context=null;this.music=null;this.effects=null;this.master=null;this.limiter=null;this.unlocked=false;}
 dispose():void {if(this.disposed)return;this.disposed=true;this.silence();this.closeGraph();this.onChange=()=>{};}
}
