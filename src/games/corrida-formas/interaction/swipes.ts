import type {ShapesAction} from './movement.js';
export function shapesSwipeAction(dx:number,dy:number,duration:number):ShapesAction|null {
 if(!Number.isFinite(dx)||!Number.isFinite(dy)||!Number.isFinite(duration)||duration<0||duration>1500||Math.max(Math.abs(dx),Math.abs(dy))<36)return null;
 if(Math.abs(dx)>Math.abs(dy)*1.15)return dx<0?'left':'right';if(Math.abs(dy)>Math.abs(dx)*1.15)return dy<0?'jump':'slide';return null;
}
export class ShapesSwipes {
 private readonly abort=new AbortController();private start:{id:number;x:number;y:number;time:number}|null=null;private readonly previousTouchAction:string;
 constructor(private readonly canvas:HTMLCanvasElement,command:(action:ShapesAction)=>void){this.previousTouchAction=canvas.style.touchAction;canvas.style.touchAction='none';const options={signal:this.abort.signal};
  canvas.addEventListener('pointerdown',event=>{if(event.pointerType!=='touch'&&event.pointerType!=='pen')return;if(!event.isPrimary){this.reset();return;}this.start={id:event.pointerId,x:event.clientX,y:event.clientY,time:event.timeStamp};try{canvas.setPointerCapture(event.pointerId);}catch{}},options);
  canvas.addEventListener('pointerup',event=>{const start=this.start;if(!start||start.id!==event.pointerId)return;const action=shapesSwipeAction(event.clientX-start.x,event.clientY-start.y,event.timeStamp-start.time);this.reset();if(action){event.preventDefault();command(action);}},options);
  for(const type of ['pointercancel','lostpointercapture'])canvas.addEventListener(type,()=>this.reset(),options);
 }
 reset():void {const start=this.start;this.start=null;if(start&&this.canvas.hasPointerCapture(start.id))this.canvas.releasePointerCapture(start.id);}
 dispose():void {this.abort.abort();this.reset();this.canvas.style.touchAction=this.previousTouchAction;}
}
