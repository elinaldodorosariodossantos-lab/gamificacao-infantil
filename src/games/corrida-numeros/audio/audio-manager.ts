export type AudioChannel='music'|'engine'|'effects';
export interface RaceAudioPreferences {muted:boolean;music:number;engine:number;effects:number}
export const createAudioPreferences=():RaceAudioPreferences=>({muted:false,music:.25,engine:.25,effects:.55});
export interface AudioSnapshot {speed:number;target:number;index:number;running:boolean;phase?:'active'|'success'}
type Voice={source:OscillatorNode|AudioBufferSourceNode;gain:GainNode;channel:'music'|'effects'};
/** Owns one graph per mounted race, unlocked only after a user interaction. */
export class AudioManager {
 readonly preferences:RaceAudioPreferences;
 started=false;failed=false;private ended=false;
 onChange=():void=>{};
 private context:AudioContext|null=null;
 private master:GainNode|null=null;
 private music:GainNode|null=null;private engine:GainNode|null=null;private effects:GainNode|null=null;
 private engineLevel:GainNode|null=null;private engineFilter:BiquadFilterNode|null=null;
 private engineNodes:OscillatorNode[]=[];
 private readonly nodes:AudioNode[]=[];private readonly voices=new Set<Voice>();
 private readonly clips=new Map<string,{buffer:AudioBuffer;offset:number}>();
 private readonly abort=new AbortController();
 private disposed=false;private running=false;private raceStarted=false;private startedCue=false;
 private suspendTimer:ReturnType<typeof setTimeout>|null=null;
 private index=0;private target=1;
 private background:AudioBufferSourceNode|null=null;private musicStarts=0;private lastHz=0;private lastLevel=0;
 private lastAcceleration=0;private accelerationSpeed=0;private lastEffect=-10;
 private engineStarts=0;private effectCount=0;
 status='O áudio começa somente quando você iniciar.';
 constructor(preferences=createAudioPreferences()){
  this.preferences=preferences;
 }
 private emit(kind:string):void {document.dispatchEvent(new CustomEvent('race-audio-event',{detail:{kind}}));}
 private notify():void {if(!this.disposed)this.onChange();}
 private cancelSuspend():void {if(this.suspendTimer!==null){clearTimeout(this.suspendTimer);this.suspendTimer=null;}}
 private applyVolumes():void {
  const context=this.context;if(!context)return;const time=context.currentTime;
  this.master?.gain.setTargetAtTime(this.preferences.muted||!this.running?0:1,time,.035);
  this.music?.gain.setTargetAtTime((this.ended?0:this.preferences.music),time,.05);
  this.engine?.gain.setTargetAtTime((this.ended?0:this.preferences.engine),time,.05);
  this.effects?.gain.setTargetAtTime(this.preferences.effects,time,.03);
 }
 async start(snapshot:AudioSnapshot):Promise<void>{
  if(this.disposed||this.ended)return;snapshot={...snapshot,target:Number.isInteger(snapshot.target)&&snapshot.target>=1&&snapshot.target<=20?snapshot.target:1};
  if(snapshot.running)this.raceStarted=true;
  if(this.started&&this.context&&!this.failed){this.setChallenge(snapshot.target,snapshot.index);this.setRunning(snapshot.running);if(this.context.state==='suspended'&&snapshot.running&&!this.preferences.muted){try{await this.context.resume();this.applyVolumes();this.ensureMusic();this.notify();}catch{this.status='Toque no jogo para ouvir a música.';this.notify();}}return;}
  this.running=snapshot.running;this.target=snapshot.target;this.index=snapshot.index;
  this.started=true;
  try{
   if(!this.context){
    const context=new AudioContext();this.context=context;
    const master=context.createGain(),limiter=context.createDynamicsCompressor();limiter.threshold.value=-16;limiter.knee.value=25;limiter.ratio.value=4;
    master.gain.value=0;master.connect(limiter);limiter.connect(context.destination);this.master=master;
    this.music=context.createGain();this.engine=context.createGain();this.effects=context.createGain();
    for(const bus of [this.music,this.engine,this.effects])bus.connect(master);
    const filter=context.createBiquadFilter();filter.type='lowpass';filter.frequency.value=400;filter.Q.value=.5;
    const level=context.createGain();level.gain.value=0;filter.connect(level);level.connect(this.engine);
    this.engineFilter=filter;this.engineLevel=level;
    const motor=context.createOscillator(),harmonic=context.createOscillator(),harmonicLevel=context.createGain();
    motor.type='sawtooth';motor.frequency.value=45;harmonic.type='triangle';harmonic.frequency.value=90;harmonicLevel.gain.value=.3;
    motor.connect(filter);harmonic.connect(harmonicLevel);harmonicLevel.connect(filter);motor.start();harmonic.start();
    this.engineNodes=[motor,harmonic];this.engineStarts++;this.nodes.push(master,limiter,this.music,this.engine,this.effects,filter,level,motor,harmonic,harmonicLevel);
    void this.loadSound('correct','./assets/corrida-numeros/audio/correct.mpeg');void this.loadSound('wrong','./assets/corrida-numeros/audio/wrong.mpeg');void this.loadSound('background','./assets/corrida-numeros/audio/background.mpeg');
   }
   this.cancelSuspend();await this.context.resume();if(this.disposed)return;
   this.failed=false;this.status='Áudio pronto.';this.applyVolumes();this.ensureMusic();
   if(!this.preferences.muted&&this.running){
    if(!this.startedCue){this.cue('start');this.startedCue=true;}
   }else this.pauseGraph();
   this.accelerationSpeed=snapshot.speed;this.lastAcceleration=this.context.currentTime;this.update(snapshot.speed);
  }catch{
   this.failed=true;this.status='Áudio indisponível neste navegador. A corrida continua normalmente.';
   if(this.context){void this.context.close().catch(()=>{});this.context=null;}
  }
  this.notify();
 }
 async loadSound(name:string,url:string):Promise<void>{
  const context=this.context;if(!context)return;
  try{
   const response=await fetch(url,{signal:this.abort.signal});if(!response.ok)throw Error('Unavailable sound');
   const buffer=await context.decodeAudioData(await response.arrayBuffer());if(this.disposed||context!==this.context)return;
   let first=buffer.length;
   for(let channel=0;channel<buffer.numberOfChannels;channel++){const data=buffer.getChannelData(channel);for(let i=0;i<first;i++)if(Math.abs(data[i])>.012){first=i;break;}}
   this.clips.set(name,{buffer,offset:Math.max(0,(first===buffer.length?0:first/buffer.sampleRate)-.01)});if(name==='background')this.ensureMusic();this.notify();
  }catch{if(!this.disposed&&!this.abort.signal.aborted){this.status='Sinais sonoros disponíveis; alguns arquivos locais não puderam ser carregados.';this.notify();}}
 }
 private ensureMusic():void {const c=this.context,clip=this.clips.get('background');if(this.background||!c||!clip||!this.music||!this.raceStarted||this.ended||!this.audible()||this.preferences.music===0)return;const source=c.createBufferSource();source.buffer=clip.buffer;source.loop=true;source.connect(this.music);source.start();this.background=source;this.musicStarts++;}
 private stopMusic():void {const source=this.background;this.background=null;if(source){try{source.stop();}catch{}source.disconnect();}}
 private tone(frequency:number,start:number,duration:number,amplitude:number,channel:'music'|'effects',type:OscillatorType='sine'):void {
  const c=this.context,bus=channel==='music'?this.music:this.effects;if(!c||!bus)return;
  const source=c.createOscillator(),gain=c.createGain();source.type=type;source.frequency.setValueAtTime(frequency,start);
  gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(amplitude,start+.012);gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
  source.connect(gain);gain.connect(bus);const voice={source,gain,channel};this.voices.add(voice);
  source.onended=()=>{source.disconnect();gain.disconnect();this.voices.delete(voice);};source.start(start);source.stop(start+duration+.01);
 }
 private clip(name:string,delay:number,duration:number):boolean {
  const c=this.context,clip=this.clips.get(name);if(!c||!clip||!this.effects)return false;
  const offset=name==='correct'?Math.max(0,clip.buffer.duration-3):clip.offset;
  const span=Math.min(duration,clip.buffer.duration-offset),start=c.currentTime+delay;
  const source=c.createBufferSource(),gain=c.createGain();source.buffer=clip.buffer;
  gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(.25,start+.02);gain.gain.setValueAtTime(.25,start+Math.max(.03,span-.06));gain.gain.linearRampToValueAtTime(0,start+span);
  source.connect(gain);gain.connect(this.effects);const voice:Voice={source,gain,channel:'effects'};this.voices.add(voice);
  source.onended=()=>{source.disconnect();gain.disconnect();this.voices.delete(voice);};source.start(start,offset,span);return true;
 }
 private stopVoices(channel?:'music'|'effects'):void {
  for(const voice of [...this.voices])if(!channel||voice.channel===channel){try{voice.source.stop();}catch{}voice.source.onended=null;voice.source.disconnect();voice.gain.disconnect();this.voices.delete(voice);}
 }
 private audible():boolean{return this.started&&!this.disposed&&!this.preferences.muted&&this.running&&this.context?.state==='running';}
 private cue(kind:'start'|'acceleration'|'collect'|'correct'|'wrong'|'impact'|'next'):void{
  if(!this.audible()||this.preferences.effects===0||!this.context)return;
  const now=this.context.currentTime;
  if(kind==='acceleration'&&now-this.lastEffect<.7)return;
  if(kind!=='acceleration')this.stopVoices('effects');this.lastEffect=now;this.effectCount++;this.emit(kind);
  const notes=kind==='correct'?[523,659,784]:kind==='wrong'?[330,294]:kind==='impact'?[140,95]:kind==='start'?[392,523,659]:kind==='next'?[659,784]:kind==='acceleration'?[180,220]:[784,1047];
  notes.forEach((f,i)=>this.tone(f,now+i*.085,kind==='impact'?.14:.16,kind==='acceleration'?.035:.12,'effects',kind==='impact'?'triangle':'sine'));
  if(kind==='correct')this.clip('correct',.08,.95);if(kind==='wrong')this.clip('wrong',.04,.75);
 }
 setChallenge(target:number,index:number):void {if(this.ended||target<1||target>20||!Number.isInteger(target))return;if(this.target===target&&this.index===index)return;this.target=target;this.index=index;if(this.started)this.cue('next');}
 collection(verdict:'correct'|'wrong'|'neutral'|'duplicate',value:number,levelMode=false):void{
  if(!this.started||this.disposed||verdict==='duplicate'||!Number.isInteger(value)||value<1||value>20)return;
  this.cue(verdict==='neutral'?'collect':verdict);if(verdict!=='neutral')this.emitIfAudible('collect');
  if(verdict==='correct')this.emitIfAudible('complete');
 }
 private emitIfAudible(kind:string):void{if(this.audible()&&this.preferences.effects>0)this.emit(kind);}
 endRace(won:boolean,_missing=0):void{if(this.ended)return;this.ended=true;this.raceStarted=false;this.stopMusic();this.stopVoices();this.engineLevel?.gain.setTargetAtTime(0,this.context?.currentTime??0,.04);this.applyVolumes();this.cue(won?'correct':'wrong');}
 impact():void{if(this.started)this.cue('impact');}
 setVolume(channel:AudioChannel,value:number):void{
  if(!Number.isFinite(value))return;this.preferences[channel]=Math.max(0,Math.min(1,value));
  this.applyVolumes();this.ensureMusic();this.notify();
 }
 setMuted(muted:boolean):void{
  this.preferences.muted=muted;if(muted){this.pauseGraph();}else if(this.started&&this.running&&!this.ended){this.resumeGraph();}
  this.applyVolumes();this.notify();
 }
 private pauseGraph():void{
  this.cancelSuspend();this.master?.gain.setTargetAtTime(0,this.context?.currentTime??0,.025);
  this.suspendTimer=setTimeout(()=>{this.suspendTimer=null;this.stopVoices();void this.context?.suspend().catch(()=>{});this.notify();},130);
 }
 private resumeGraph():void{
  if(this.disposed||this.ended||!this.raceStarted)return;this.cancelSuspend();this.stopVoices();if(this.context){void this.context.resume().then(()=>{if(!this.disposed){if(this.running&&!this.preferences.muted&&!this.ended){this.applyVolumes();this.ensureMusic();}else this.pauseGraph();}}).catch(()=>{this.failed=true;this.status='Toque em Iniciar áudio para retomar o som.';this.notify();});}
 }
 beginRace():void {
  if(this.disposed||this.ended)return;this.raceStarted=true;
  if(this.started&&!this.startedCue){this.running=true;this.startedCue=true;if(this.preferences.muted){this.pauseGraph();this.notify();return;}this.cancelSuspend();const context=this.context;if(context)void context.resume().then(()=>{if(this.disposed||this.ended||!this.running||this.preferences.muted)return;this.applyVolumes();this.ensureMusic();this.cue('start');this.notify();}).catch(()=>{if(this.disposed||this.ended)return;this.failed=true;this.status='Toque no jogo para retomar o som.';this.notify();});}
  else this.setRunning(true);
 }
 setRunning(running:boolean):void {
  running=running&&this.raceStarted&&!this.ended&&!this.disposed;if(this.running===running)return;this.running=running;
  if(this.started){if(running&&!this.preferences.muted){this.resumeGraph();}else this.pauseGraph();}this.notify();
 }
 update(speed:number):void {
  const c=this.context;if(this.ended||!this.started||!c||!this.audible())return;
  const ratio=Math.max(0,Math.min(1,speed/(100/3.6))),hz=45+ratio*60,level=speed>.1?.045+ratio*.025:0;
  if(Math.abs(hz-this.lastHz)>.15){this.lastHz=hz;this.engineNodes[0]?.frequency.setTargetAtTime(hz,c.currentTime,.15);this.engineNodes[1]?.frequency.setTargetAtTime(hz*2,c.currentTime,.15);this.engineFilter?.frequency.setTargetAtTime(260+ratio*380,c.currentTime,.2);}
  if(Math.abs(level-this.lastLevel)>.0001){this.lastLevel=level;this.engineLevel?.gain.setTargetAtTime(level,c.currentTime,.12);}
  if(speed>=this.accelerationSpeed+2.5&&c.currentTime-this.lastAcceleration>4){this.cue('acceleration');this.lastAcceleration=c.currentTime;this.accelerationSpeed=speed;}
  if(speed<this.accelerationSpeed)this.accelerationSpeed=speed;
  this.ensureMusic();
 }
 get diagnostics(){return{started:this.started,raceStarted:this.raceStarted,ended:this.ended,disposed:this.disposed,failed:this.failed,muted:this.preferences.muted,running:this.running,context:this.context?.state??'none',engineStarts:this.engineStarts,engineHz:this.lastHz,voices:this.voices.size,musicLoaded:this.clips.has('background'),musicPlaying:Boolean(this.background&&!this.ended&&this.audible()&&this.preferences.music>0),musicLoop:this.background?.loop??false,musicStarts:this.musicStarts,musicDuration:this.clips.get('background')?.buffer.duration??0,effects:this.effectCount,clips:[...this.clips.keys()],volumes:{music:this.preferences.music,engine:this.preferences.engine,effects:this.preferences.effects}};}
 dispose():void{
  if(this.disposed)return;this.disposed=true;this.cancelSuspend();this.abort.abort();this.stopMusic();this.stopVoices();
  for(const osc of this.engineNodes){try{osc.stop();}catch{}}for(const node of this.nodes)node.disconnect();this.nodes.length=0;this.engineNodes=[];this.clips.clear();
  void this.context?.close().catch(()=>{});this.context=null;this.onChange=()=>{};
 }
}
