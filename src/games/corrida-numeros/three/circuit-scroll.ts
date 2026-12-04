import { Group, Vector3 } from 'three';
import { trackPath } from './track.js';
/** Reuses the complete closed circuit: its coordinate frame passes beneath the car. */
export class CircuitScroll {
 readonly length=trackPath.getLength();
 distance=0;
 private readonly start:number;
 private readonly point=new Vector3();
 private readonly tangent=new Vector3();
 constructor(private readonly world:Group){
  // Locate the existing start on the straight; keep the original track unchanged.
  let nearest=0,best=Infinity;
  for(let i=0;i<2048;i++){trackPath.getPointAt(i/2048,this.point);const d=this.point.lengthSq();if(d<best){best=d;nearest=i/2048;}}
  let left=Math.max(0,nearest-1/2048),right=Math.min(1,nearest+1/2048);
  for(let i=0;i<32;i++){const a=left+(right-left)/3,b=right-(right-left)/3;const da=trackPath.getPointAt(a,this.point).lengthSq(),db=trackPath.getPointAt(b,this.point).lengthSq();if(da<db)right=b;else left=a;}
  this.start=(left+right)/2;this.update(0);
 }
 update(metres:number):void {
  if(!Number.isFinite(metres)||metres<0)return;
  this.distance=(this.distance+metres)%this.length;
  const u=(this.start+this.distance/this.length)%1;
  trackPath.getPointAt(u,this.point);trackPath.getTangentAt(u,this.tangent);
  const angle=Math.atan2(this.tangent.x,-this.tangent.z),cos=Math.cos(angle),sin=Math.sin(angle);
  this.world.rotation.y=angle;
  this.world.position.set(-cos*this.point.x-sin*this.point.z,-this.point.y,sin*this.point.x-cos*this.point.z);
 }
 sampleAhead(metres:number,lane:number,position:Vector3,tangent:Vector3):void {
  const u=((this.start+(this.distance+metres)/this.length)%1+1)%1;
  trackPath.getPointAt(u,position);trackPath.getTangentAt(u,tangent);
  position.x-=tangent.z*lane;position.z+=tangent.x*lane;
 }
 get phase():number{return this.distance/this.length;}
}
