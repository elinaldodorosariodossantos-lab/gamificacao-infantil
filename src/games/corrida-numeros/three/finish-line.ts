import {Group,MeshBasicMaterial,MeshStandardMaterial,Vector3} from 'three';
import {batch,box,label,paint} from './model.js';
import type {CircuitScroll} from './circuit-scroll.js';
import {finishDuration} from '../finish-presentation.js';
/** Fixed course finish, placed once when the end of the route comes into view. */
export class FinishLineView {
 readonly root=new Group();
 private shown=false;private elapsed=0;private distance=0;private coastDistance=12;
 constructor(){this.root.name='earned-finish-line';this.root.visible=false;}
 show(scroll:Pick<CircuitScroll,'sampleAhead'>,metresAhead=8,coastDistance=12):boolean{
  if(this.shown)return false;this.shown=true;this.coastDistance=coastDistance;const white=new MeshBasicMaterial({color:'#fffdf2',toneMapped:false}),black=new MeshBasicMaterial({color:'#10182a',toneMapped:false}),gold=paint('#ffd22e',.2,.35),steel=paint('#acd7ef',.5,.3);
  for(let row=0;row<3;row++)for(let col=0;col<16;col++)box(this.root,[.75,.025,.5],[-5.625+col*.75,.09,row*.5],(row+col)%2?white:black);
  for(const side of [-1,1]){box(this.root,[.2,5.5,.2],[side*6.6,2.75,0],steel,.04);box(this.root,[.65,.18,.7],[side*6.6,.1,0],gold,.04);}
  box(this.root,[13.6,1.05,.3],[0,5.15,0],gold,.06);const face=new MeshStandardMaterial({map:label('CHEGADA!',1024,160),roughness:.7});box(this.root,[10.8,.84,.025],[0,5.15,.17],face);
  for(const side of [-1,1])for(let r=0;r<3;r++)for(let c=0;c<3;c++)box(this.root,[.36,.29,.025],[side*6.05+(c-1)*.36,4.86+r*.29,.18],(r+c)%2?white:black);
  const parent=this.root.parent;this.root.removeFromParent();batch(this.root);parent?.add(this.root);const p=new Vector3(),t=new Vector3();scroll.sampleAhead(metresAhead,0,p,t);this.root.position.copy(p);this.root.rotation.y=Math.atan2(-t.x,-t.z);this.root.visible=true;return true;
 }
 update(dt:number):number{if(!this.shown||!Number.isFinite(dt)||dt<=0)return 0;this.elapsed=Math.min(finishDuration,this.elapsed+dt);const t=this.elapsed/finishDuration,next=this.coastDistance*(2*t-t*t),travelled=next-this.distance;this.distance=next;return travelled;}
}
