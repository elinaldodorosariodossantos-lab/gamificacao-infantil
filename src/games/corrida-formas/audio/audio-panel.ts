import {ShapesAudio,type ShapesAudioChannel} from './audio-manager.js';
const icons={music:'<path d="M12 23V7l14-3v16M12 11l14-3"/><ellipse cx="8" cy="24" rx="4" ry="3"/><ellipse cx="22" cy="21" rx="4" ry="3"/>',effects:'<path d="m4 12 6 0 8-6v20l-8-6H4zM23 11q6 5 0 10M27 7q10 9 0 18"/>'};
export function shapesAudioMarkup():string {return `<aside class="shapes-audio" aria-label="Áudio da corrida">${(['music','effects'] as const).map(channel=>`<button type="button" data-shapes-audio="${channel}" aria-pressed="true"><svg viewBox="0 0 36 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${icons[channel]}<path class="shapes-audio-slash" d="M5 3 30 29"/></svg></button>`).join('')}<p class="shapes-sr-only" data-shapes-audio-status role="status" aria-live="polite"></p></aside>`;}
export class ShapesAudioPanel {
 private readonly abort=new AbortController();private readonly status:HTMLElement;private key='';
 constructor(private readonly host:HTMLElement,private readonly audio:ShapesAudio){this.status=host.querySelector('[data-shapes-audio-status]')!;for(const button of host.querySelectorAll<HTMLButtonElement>('[data-shapes-audio]'))button.addEventListener('click',event=>{const channel=button.dataset.shapesAudio as ShapesAudioChannel;audio.setEnabled(channel,!audio.preferences[channel]);if(event.isTrusted)void audio.unlock();},{signal:this.abort.signal});audio.onChange=()=>this.render();this.render();}
 render():void {const d=this.audio.diagnostics,key=`${d.music}:${d.effects}:${d.unlocked}:${d.failed}`;this.host.dataset.shapesAudioInfo=JSON.stringify(d);if(key===this.key)return;this.key=key;
  for(const button of this.host.querySelectorAll<HTMLButtonElement>('[data-shapes-audio]')){const channel=button.dataset.shapesAudio as ShapesAudioChannel,on=this.audio.preferences[channel],name=channel==='music'?'Música':'Efeitos sonoros';button.setAttribute('aria-pressed',String(on));button.setAttribute('aria-label',`${name}: ${channel==='music'?(on?'ligada':'desligada'):(on?'ligados':'desligados')}`);button.title=`${on?'Desativar':'Ativar'} ${name.toLowerCase()}`;}
  this.status.textContent=d.failed?'Som indisponível. A corrida continua.':!d.music&&!d.effects?'Áudio desligado':!d.unlocked?'Toque para ouvir':'';
 }
 dispose():void {this.abort.abort();this.audio.onChange=()=>{};}
}
