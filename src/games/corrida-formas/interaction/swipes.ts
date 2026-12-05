import type {ShapesAction} from './movement.js';
export const shapesSwipeRules=Object.freeze({threshold:22,maxDuration:1500,directionRatio:1.15});
export function shapesSwipeAction(dx:number,dy:number,duration:number):ShapesAction|null {
 if(!Number.isFinite(dx)||!Number.isFinite(dy)||!Number.isFinite(duration)||duration<0||duration>shapesSwipeRules.maxDuration||Math.max(Math.abs(dx),Math.abs(dy))<shapesSwipeRules.threshold)return null;
 if(Math.abs(dx)>Math.abs(dy)*shapesSwipeRules.directionRatio)return dx<0?'left':'right';if(Math.abs(dy)>Math.abs(dx)*shapesSwipeRules.directionRatio)return dy<0?'jump':'slide';return null;
}
export class ShapesSwipes {
 private readonly abort=new AbortController();private start:{id:number;x:number;y:number;time:number;fired:boolean}|null=null;private readonly previousTouchAction:string;
 constructor(private readonly canvas:HTMLCanvasElement,command:(action:ShapesAction)=>void){this.previousTouchAction=canvas.style.touchAction;canvas.style.touchAction='none';const options={signal:this.abort.signal};
  const recognize=(event:PointerEvent)=>{const start=this.start;if(!start||start.id!==event.pointerId||start.fired)return;const action=shapesSwipeAction(event.clientX-start.x,event.clientY-start.y,event.timeStamp-start.time);if(action){start.fired=true;event.preventDefault();command(action);}};
  canvas.addEventListener('pointerdown',event=>{if(event.pointerType!=='touch'&&event.pointerType!=='pen')return;if(!event.isPrimary){this.reset();return;}this.start={id:event.pointerId,x:event.clientX,y:event.clientY,time:event.timeStamp,fired:false};try{canvas.setPointerCapture(event.pointerId);}catch{}},options);
  // Respond as soon as the gesture is clear; lifting the finger never repeats the command.
  canvas.addEventListener('pointermove',recognize,options);
  canvas.addEventListener('pointerup',event=>{if(this.start?.id!==event.pointerId)return;recognize(event);this.reset();},options);
  for(const type of ['pointercancel','lostpointercapture'])canvas.addEventListener(type,event=>{if(this.start?.id===(event as PointerEvent).pointerId)this.reset();},options);
 }
 reset():void {const start=this.start;this.start=null;if(start&&this.canvas.hasPointerCapture(start.id))this.canvas.releasePointerCapture(start.id);}
 dispose():void {this.abort.abort();this.reset();this.canvas.style.touchAction=this.previousTouchAction;}
}
