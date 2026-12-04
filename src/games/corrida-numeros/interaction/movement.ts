// Lateral motion only. Margin includes the wing, visual yaw and tire width.
export const lateralMotion=Object.freeze({limit:4.1,speed:6.4,wheelRadius:.56});
const damp=(value:number,target:number,rate:number,dt:number)=>target+(value-target)*Math.exp(-rate*dt);
export class LateralMovement {
 x=0;yaw=0;roll=0;steer=0;wheelAngle=0;cameraX=0;
 update(dt:number,direction:number):void {
  if(!Number.isFinite(dt)||dt<=0)return;
  const before=this.x;
  this.x=Math.max(-lateralMotion.limit,Math.min(lateralMotion.limit,this.x+Math.sign(direction)*lateralMotion.speed*dt));
  const moving=Math.sign(this.x-before);
  this.yaw=damp(this.yaw,-moving*.065,12,dt);
  this.roll=damp(this.roll,moving*.025,14,dt);
  this.steer=damp(this.steer,-moving*.24,18,dt);
  this.wheelAngle+=(this.x-before)/lateralMotion.wheelRadius;
  this.cameraX=damp(this.cameraX,this.x,12,dt);
  if(Math.abs(this.cameraX-this.x)<.0001)this.cameraX=this.x;
  if(!moving){if(Math.abs(this.yaw)<.0001)this.yaw=0;if(Math.abs(this.roll)<.0001)this.roll=0;if(Math.abs(this.steer)<.0001)this.steer=0;}
 }
 get settling():boolean{return Math.abs(this.yaw)+Math.abs(this.roll)+Math.abs(this.steer)+Math.abs(this.cameraX-this.x)>.0001;}
 canMove(direction:number):boolean{return direction<0?this.x>-lateralMotion.limit:direction>0?this.x<lateralMotion.limit:false;}
}
