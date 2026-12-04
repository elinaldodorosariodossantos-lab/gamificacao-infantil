export interface AudioPreferences {muted:boolean}
export class AudioController {
  get muted():boolean {return this.preferences.muted;}
  set muted(value:boolean) {this.preferences.muted=value;}
  private context: AudioContext | null = null;
  private disposed = false;
  private utterance: SpeechSynthesisUtterance | null = null;
  private talking = false;
  private readonly celebration = new Audio('./assets/fut-letras/som/comemoracao.mpeg');
  private readonly defeat = new Audio('./assets/fut-letras/som/perdeu.mpeg');
  private readonly buffers=new Map<boolean,AudioBuffer>();
  private reactionSource: AudioBufferSourceNode | null=null;
  private loadingBuffers=false;
  private reactionTimer: ReturnType<typeof setTimeout> | null=null;
  private readonly audioFiles=[true,false].map(goal=>fetch(goal?'./assets/fut-letras/som/comemoracao.mpeg':'./assets/fut-letras/som/perdeu.mpeg').then(r=>{if(!r.ok)throw Error('Audio unavailable');return r.arrayBuffer();}).catch(()=>null));
  private reactionAudio: HTMLAudioElement | null = null;
  get speaking():boolean {return (this.talking || Boolean(this.reactionSource) || Boolean(this.reactionAudio && !this.reactionAudio.paused && !this.reactionAudio.ended))&&!this.muted;}
  private voices: SpeechSynthesisVoice[] = [];
  constructor(private readonly status: (available: boolean) => void,private readonly preferences:AudioPreferences={muted:false},private readonly canReact:()=>boolean=()=>false) {
    this.celebration.preload='auto';this.defeat.preload='auto';
    if ('speechSynthesis' in window) {
      this.voices = speechSynthesis.getVoices();speechSynthesis.addEventListener('voiceschanged', this.refreshVoices);
    } else status(false);
  }
  private refreshVoices = (): void => { this.voices = speechSynthesis.getVoices(); };
  unlock(): void {
    if (this.disposed || this.muted) return;
    try { this.context ??= new AudioContext();void this.context.resume().catch(() => {});this.prepareReactions(); } catch { /* A missão escrita permanece disponível. */ }
  }
  private prepareReactions():void {
    const context=this.context;if(!context||this.loadingBuffers)return;this.loadingBuffers=true;
    [true,false].forEach((goal,index)=>{void this.audioFiles[index].then(bytes=>bytes?context.decodeAudioData(bytes):null).then(buffer=>{if(buffer&&!this.disposed)this.buffers.set(goal,buffer);}).catch(()=>{});});
  }
  speak(text: string, delivery: {rate?:number;pitch?:number} = {}): void {
    if (this.disposed || this.muted || !('speechSynthesis' in window)) return;
    this.stopReaction();speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);utterance.lang = 'pt-BR';utterance.rate = delivery.rate ?? .86;utterance.pitch = delivery.pitch ?? 1.08;
    const voice = this.voices.find(v => /^pt[-_]BR$/i.test(v.lang)) ?? this.voices.find(v => /^pt/i.test(v.lang));
    if (voice) { try { utterance.voice = voice; } catch { /* Voz indisponível: usa a seleção nativa por idioma. */ } }
    utterance.onstart = () => {if(this.utterance===utterance){this.talking=true;this.status(true);}};
    utterance.onend = () => {if(this.utterance===utterance){this.talking=false;this.utterance=null;}};
    utterance.onerror = event => {if(this.utterance!==utterance)return;this.talking=false;if(event.error!=='canceled'&&event.error!=='interrupted')this.status(false);};
    this.utterance = utterance;this.talking=true;try { speechSynthesis.speak(utterance); } catch { this.talking=false;this.status(false); }
  }
  reaction(goal: boolean, message: string): void {
    if (this.disposed || this.muted || !this.canReact()) return;
    this.stop();
    this.unlock();
    const buffer=this.buffers.get(goal);
    if(buffer&&this.context){
      const source=this.context.createBufferSource();source.buffer=buffer;source.connect(this.context.destination);
      this.reactionSource=source;source.onended=()=>{source.disconnect();if(this.reactionSource===source)this.reactionSource=null;};
      // Skip leading silence while keeping a short natural attack.
      let onset=buffer.length;
      for(let channel=0;channel<buffer.numberOfChannels;channel++){
        const samples=buffer.getChannelData(channel);for(let i=0;i<onset;i++){if(Math.abs(samples[i])>.012){onset=i;break;}}
      }
      const offset=goal?Math.max(0,buffer.duration-3):Math.max(0,(onset===buffer.length?0:onset/buffer.sampleRate)-.01);
      source.start(0,offset);
    }else{
    const clip=goal ? this.celebration : this.defeat;
    this.reactionAudio=clip;
    const fallback=():void=>{if(this.reactionAudio!==clip||this.disposed||this.muted)return;this.stopReaction();this.speak(message);};
    clip.onended=()=>{if(this.reactionAudio===clip)this.reactionAudio=null;};
    clip.onerror=fallback;
    const start=():void=>{if(this.reactionAudio!==clip||this.disposed||this.muted)return;if(goal&&Number.isFinite(clip.duration))clip.currentTime=Math.max(0,clip.duration-3);try{void clip.play().catch(fallback);}catch{fallback();}};
    if(clip.readyState>=1)start();else clip.onloadedmetadata=start;
    }
    this.reactionTimer=setTimeout(()=>this.stopReaction(),2200);
    if ('vibrate' in navigator) {
      try { navigator.vibrate(goal ? [100, 60, 100, 60, 240] : [280, 100, 180]); } catch { /* Optional device feedback. */ }
    }
  }
  private stopReaction():void {
    if(this.reactionTimer!==null){clearTimeout(this.reactionTimer);this.reactionTimer=null;}
    const source=this.reactionSource;this.reactionSource=null;if(source){source.onended=null;source.stop();source.disconnect();}
    const clip=this.reactionAudio;this.reactionAudio=null;
    if(clip){clip.onended=null;clip.onerror=null;clip.onloadedmetadata=null;clip.pause();clip.currentTime=0;}
  }
  stop(): void { this.stopReaction(); if ('vibrate' in navigator) { try { navigator.vibrate(0); } catch {} } this.talking=false;if ('speechSynthesis' in window) speechSynthesis.cancel();this.utterance = null; }
  toggle(): void { this.muted = !this.muted;if (this.muted) { this.stop();void this.context?.suspend().catch(()=>{}); } else this.unlock(); }
  effect(kind: 'whistle' | 'kick' | 'save' | 'goal' | 'miss'): void {
    if (this.muted || this.disposed) return;
    this.unlock();const context = this.context;if (!context) return;
    const frequencies = kind === 'goal' ? [523,659,784,1047] : kind === 'whistle' ? [1600,1800] : kind === 'save' ? [180,90] : kind === 'kick' ? [110,55] : [330,294];
    const now = context.currentTime;
    frequencies.forEach((frequency, i) => {
      const oscillator = context.createOscillator(), gain = context.createGain();
      const start = now + i * .12;oscillator.type = kind === 'kick' ? 'triangle' : 'sine';
      oscillator.frequency.setValueAtTime(frequency, start);gain.gain.setValueAtTime(0, start);gain.gain.linearRampToValueAtTime(.07, start + .015);gain.gain.exponentialRampToValueAtTime(.001, start + .19);
      oscillator.connect(gain);gain.connect(context.destination);oscillator.start(start);oscillator.stop(start + .2);oscillator.onended = () => { oscillator.disconnect();gain.disconnect(); };
    });
    if (kind === 'goal') {
      const buffer = context.createBuffer(1, context.sampleRate, context.sampleRate), data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * .13;
      const noise = context.createBufferSource(), filter = context.createBiquadFilter(), gain = context.createGain();
      noise.buffer = buffer;filter.type = 'bandpass';filter.frequency.value = 900;filter.Q.value = .6;
      gain.gain.setValueAtTime(.001, now);gain.gain.linearRampToValueAtTime(.6, now + .2);gain.gain.exponentialRampToValueAtTime(.001, now + 1);
      noise.connect(filter);filter.connect(gain);gain.connect(context.destination);noise.start();noise.onended = () => { noise.disconnect();filter.disconnect();gain.disconnect(); };
    }
  }
  dispose(): void {
    this.disposed = true;this.stop();this.buffers.clear();
    for(const clip of [this.celebration,this.defeat]){clip.removeAttribute('src');clip.load();}
    if ('speechSynthesis' in window) speechSynthesis.removeEventListener('voiceschanged', this.refreshVoices);
    void this.context?.close().catch(() => {});this.context = null;
  }
}
