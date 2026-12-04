export type ShapesAction='left'|'right'|'jump'|'slide';
export interface ShapesSupport {height:number;id:string|null;entry?:boolean}
export const shapesMotion=Object.freeze({laneWidth:4,laneResponse:14,maxLateralSpeed:14,jumpHeight:2.1,jumpDuration:.8,slideDuration:.72,landingDuration:.16,gravity:26.25,jumpSpeed:10.5});
export class ShapesMovement {
 lane:-1|0|1=0;x=0;y=0;duck=0;cameraX=0;time=0;action:'run'|'jump'|'slide'|'land'|'fall'='run';actionTime=0;landing=0;groundY=0;grounded=true;private supportId:string|null=null;private velocity=0;private jumpOrigin=0;
 get viewHeight():number {return Math.max(0,this.action==='jump'?Math.min(this.y,this.jumpOrigin):this.y);}
 command(action:ShapesAction):boolean {if(action==='left'||action==='right'){const lane=Math.max(-1,Math.min(1,this.lane+(action==='left'?-1:1))) as -1|0|1;if(lane===this.lane)return false;this.lane=lane;return true;}if(!this.grounded||this.action!=='run')return false;this.action=action;this.actionTime=0;if(action==='jump'){this.velocity=shapesMotion.jumpSpeed;this.jumpOrigin=this.y;this.grounded=false;}return true;}
 update(dt:number,surface:(x:number)=>ShapesSupport=()=>({height:0,id:null})):void {
  if(!Number.isFinite(dt)||dt<=0)return;this.time+=dt;const step=(this.lane*shapesMotion.laneWidth-this.x)*(1-Math.exp(-dt*shapesMotion.laneResponse));this.x+=Math.max(-shapesMotion.maxLateralSpeed*dt,Math.min(shapesMotion.maxLateralSpeed*dt,step));if(Math.abs(this.lane*shapesMotion.laneWidth-this.x)<.0001)this.x=this.lane*shapesMotion.laneWidth;this.cameraX+=(this.x*.85-this.cameraX)*(1-Math.exp(-dt*18));this.actionTime+=dt;
  let support=surface(this.x);if(this.grounded&&support.id!==this.supportId&&!support.entry&&support.height>this.y+.4)support={height:0,id:null};this.groundY=!this.grounded&&this.y<support.height-.15?0:support.height;
  if(this.grounded){if(support.id===this.supportId||support.entry||Math.abs(support.height-this.y)<.16||support.height>this.y){this.y=support.height;}else{this.grounded=false;this.velocity=0;this.action='fall';this.actionTime=0;}}
  if(!this.grounded){const oldY=this.y,next=this.y+this.velocity*dt-.5*shapesMotion.gravity*dt*dt;this.velocity-=shapesMotion.gravity*dt;if(next<=0||(this.velocity<=0&&oldY>=support.height-.15&&next<=support.height)){if(next<=0)support={height:0,id:null};this.y=support.height;this.groundY=this.y;this.grounded=true;this.velocity=0;this.action='land';this.actionTime=0;}else this.y=next;}
  this.supportId=support.id;
  if(this.action==='slide'&&this.actionTime>=shapesMotion.slideDuration){this.action='run';this.actionTime=0;}else if(this.action==='land'&&this.actionTime>=shapesMotion.landingDuration){this.action='run';this.actionTime=0;}
  const targetDuck=this.action==='slide'?Math.sin(Math.PI*Math.min(1,this.actionTime/shapesMotion.slideDuration)):0;this.duck+=(targetDuck-this.duck)*(1-Math.exp(-dt*24));this.landing=this.action==='land'?Math.sin(Math.PI*Math.min(1,this.actionTime/shapesMotion.landingDuration)):0;
 }
 cancelActions():void {this.duck=0;this.y=this.groundY;if(this.groundY===0)this.supportId=null;this.velocity=0;this.grounded=true;this.action='run';this.actionTime=0;this.landing=0;}
}
