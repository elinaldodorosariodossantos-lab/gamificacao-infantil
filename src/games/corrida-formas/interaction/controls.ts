import {ShapesSwipes} from './swipes.js';
import type {ShapesAction} from './movement.js';
const keys:Readonly<Record<string,ShapesAction>>={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'jump',KeyW:'jump',ArrowDown:'slide',KeyS:'slide'};
/** One command per physical key press, or per swipe on the game canvas. */
export class ShapesControls {
 private readonly abort=new AbortController();private readonly down=new Set<string>();private disposed=false;private readonly swipes:ShapesSwipes|undefined;
 constructor(host:HTMLElement,private readonly command:(action:ShapesAction)=>void,private readonly interrupt:()=>void){
  const canvas=host.querySelector<HTMLCanvasElement>('.shapes-canvas');if(canvas)this.swipes=new ShapesSwipes(canvas,command);
  const options={signal:this.abort.signal};
  window.addEventListener('keydown',event=>{const action=keys[event.code];if(!action||event.altKey||event.ctrlKey||event.metaKey||event.target instanceof HTMLInputElement||event.target instanceof HTMLTextAreaElement||(event.target instanceof HTMLElement&&event.target.isContentEditable))return;event.preventDefault();if(event.repeat||this.down.has(event.code))return;this.down.add(event.code);this.command(action);},options);
  window.addEventListener('keyup',event=>{if(keys[event.code]){event.preventDefault();this.down.delete(event.code);}},options);
  window.addEventListener('blur',()=>this.reset(true),options);document.addEventListener('visibilitychange',()=>{if(document.hidden)this.reset(true);},options);
 }
 reset(interrupted=false):void {this.swipes?.reset();this.down.clear();if(interrupted)this.interrupt();}
 dispose():void {if(this.disposed)return;this.disposed=true;this.abort.abort();this.reset();this.swipes?.dispose();}
}
