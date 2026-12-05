import { AudioManager,type AudioChannel,type AudioSnapshot } from './audio-manager.js';
export class AudioPanel {
 private readonly abort=new AbortController();
 private readonly panel:HTMLElement;
 private readonly toggle:HTMLButtonElement;
 private readonly start:HTMLButtonElement;
 private readonly mute:HTMLInputElement;
 private readonly status:HTMLElement;private iconMuted:boolean|null=null;
 constructor(private readonly host:HTMLElement,private readonly audio:AudioManager,snapshot:()=>AudioSnapshot){
  this.panel=host.querySelector('[data-audio-settings]')!;this.toggle=host.querySelector('[data-audio-toggle]')!;this.start=host.querySelector('[data-audio-start]')!;this.mute=host.querySelector('[data-audio-mute]')!;this.status=host.querySelector('[data-audio-status]')!;
  const options={signal:this.abort.signal};
  this.toggle.addEventListener('click',()=>this.setOpen(Boolean(this.panel.hidden)),options);
  host.querySelector('[data-audio-close]')!.addEventListener('click',()=>this.setOpen(false),options);
  this.start.addEventListener('click',()=>{void audio.start(snapshot()).then(()=>this.render());},options);
  this.mute.addEventListener('change',()=>audio.setMuted(this.mute.checked),options);
  for(const input of host.querySelectorAll<HTMLInputElement>('[data-audio-volume]'))input.addEventListener('input',()=>{audio.setVolume(input.dataset.audioVolume as AudioChannel,Number(input.value)/100);this.render();},options);
  this.panel.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();this.setOpen(false);}},options);
  audio.onChange=()=>this.render();this.render();
  let unlocking=false;const unlock=()=>{if(unlocking||audio.preferences.muted)return;const d=audio.diagnostics;if(d.started&&!d.failed&&d.context==='running')return;unlocking=true;void audio.start(snapshot()).finally(()=>{unlocking=false;this.render();});};
  const gesture=(event:Event)=>{if(!event.isTrusted)return;if(event.type==='pointerdown'&&event instanceof PointerEvent&&event.pointerType!=='mouse')return;unlock();};host.addEventListener('pointerdown',gesture,{capture:true,signal:this.abort.signal});host.addEventListener('pointerup',gesture,{capture:true,signal:this.abort.signal});host.addEventListener('click',gesture,{capture:true,signal:this.abort.signal});window.addEventListener('keydown',gesture,{capture:true,signal:this.abort.signal});
  if(navigator.userActivation?.hasBeenActive)unlock();
 }
 private setOpen(open:boolean):void{this.panel.hidden=!open;this.host.classList.toggle('audio-settings-open',open);this.toggle.setAttribute('aria-expanded',String(open));this.renderToggle();if(!open)this.toggle.focus({preventScroll:true});}
 private renderToggle():void {const muted=this.audio.preferences.muted;if(this.iconMuted!==muted){this.iconMuted=muted;this.toggle.innerHTML=`<svg viewBox="0 0 36 32" aria-hidden="true"><path d="M4 12h6l8-6v20l-8-6H4Z"/>${muted?'<path class="race-audio-muted-line" d="m5 3 26 26"/>':'<path d="M23 11q6 5 0 10m4-14q10 9 0 18"/>'}</svg>`;}this.toggle.classList.toggle('is-muted',muted);this.toggle.setAttribute('aria-label',`${this.panel.hidden?'Abrir':'Fechar'} ajustes de áudio. ${muted?'Som mudo':'Som ativado'}`);this.toggle.title=muted?'Som mudo: abrir ajustes':'Som ativado: abrir ajustes';}
 render():void{this.renderToggle();
  this.start.disabled=this.audio.started&&!this.audio.failed;this.start.textContent=this.audio.failed?'Tentar áudio':this.audio.started?'Áudio iniciado':'Iniciar áudio';this.mute.checked=this.audio.preferences.muted;
  this.status.textContent=this.audio.status;
  for(const input of this.host.querySelectorAll<HTMLInputElement>('[data-audio-volume]')){const value=Math.round(this.audio.preferences[input.dataset.audioVolume as AudioChannel]*100);input.value=String(value);const output=this.host.querySelector('[data-audio-output="'+input.dataset.audioVolume+'"]');if(output)output.textContent=value+'%';}
  this.diagnostics();
 }
 diagnostics():void{this.host.dataset.audio=JSON.stringify(this.audio.diagnostics);}
 dispose():void{this.abort.abort();this.audio.onChange=()=>{};this.host.classList.remove('audio-settings-open');}
}
export function audioPanelMarkup():string {
 const channels:[AudioChannel,string][]=[['music','Música'],['engine','Motor'],['effects','Efeitos']];
 return `<button type="button" class="race-audio-toggle" data-audio-toggle aria-expanded="false" aria-controls="race-audio-settings">Áudio</button><section id="race-audio-settings" class="race-audio-settings" data-audio-settings aria-label="Configurações de áudio" hidden><header><h2>Áudio da corrida</h2><button type="button" data-audio-close aria-label="Fechar configurações de áudio">Fechar</button></header><div class="race-audio-actions"><button type="button" data-audio-start>Iniciar áudio</button><label><input type="checkbox" data-audio-mute> Silenciar tudo</label></div><div class="race-audio-sliders">${channels.map(([channel,label])=>`<label for="race-volume-${channel}"><span>${label}</span><input id="race-volume-${channel}" type="range" min="0" max="100" step="5" data-audio-volume="${channel}"><output data-audio-output="${channel}"></output></label>`).join('')}</div><p data-audio-status role="status"></p></section>`;
}
