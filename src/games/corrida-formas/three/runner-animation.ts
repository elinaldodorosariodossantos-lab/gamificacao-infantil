import type {Group} from 'three';
import {type ShapesMovement} from '../interaction/movement.js';
import type {ShapesRunnerRig} from './runner-rig.js';
/** Alternating planted steps with knee flexion and opposite arm swing. */
export class ShapesRunnerAnimation {
 private slide=0;private lean=0;private gaitPhase=0;private lastMovementTime=0;private readonly baseX:number;private readonly baseY:number;private readonly baseZ:number;private readonly rig:ShapesRunnerRig|undefined;
 constructor(private readonly model:Group){this.baseX=model.scale.x;this.baseY=model.scale.y;this.baseZ=model.scale.z;this.rig=model.userData.runnerRig as ShapesRunnerRig|undefined;}
 update(dt:number,movement:ShapesMovement,reduced=false,speed=0):void {
  this.slide=movement.duck;const targetLean=Math.max(-.12,Math.min(.12,(movement.lane*4-movement.x)*.045));this.lean+=(targetLean-this.lean)*(1-Math.exp(-dt*14));
  const elapsed=Math.max(0,movement.time-this.lastMovementTime);this.lastMovementTime=movement.time;this.gaitPhase=(this.gaitPhase+elapsed*Math.min(3,1.6+speed*.03))%1;const running=movement.action==='run',phase=this.gaitPhase,bob=running&&!reduced?(1-Math.cos(phase*Math.PI*4))*.008:0;
  this.model.position.y=movement.y+(running?-.04+bob:0);this.model.rotation.z=reduced?0:-this.lean;this.model.rotation.y=reduced?0:Math.max(-.14,Math.min(.14,this.lean));this.model.rotation.x=0;
  this.model.scale.set(this.baseX*(1+movement.landing*.04),this.baseY*(1-movement.landing*.11),this.baseZ);if(!this.rig)return;this.rig.torso.rotation.x=-this.slide*1.35;
  for(let i=0;i<2;i++){
   let hip=0,knee=0,ankle=0,arm=0,elbow=0;
   if(running){const p=(phase+i*.5)%1,stride=reduced ? .13 : .22,stance=.58,recovery=Math.max(0,(p-stance)/(1-stance)),z=p<stance?-stride+2*stride*p/stance:stride*Math.cos(recovery*Math.PI),lift=p<stance?0:Math.sin(recovery*Math.PI)*(reduced ? .09 : .18),footY=.23-(this.model.position.y-movement.y)+lift,down=.99-footY,distance=Math.min(.759,Math.hypot(down,z)),upper=.39,lower=.37;
    hip=Math.atan2(-z,down)+Math.acos(Math.max(-1,Math.min(1,(upper*upper+distance*distance-lower*lower)/(2*upper*distance))));knee=-Math.acos(Math.max(-1,Math.min(1,(distance*distance-upper*upper-lower*lower)/(2*upper*lower))));ankle=-hip-knee;arm=-Math.cos(p*Math.PI*2)*(reduced ? .24 : .48);elbow=-.12-Math.max(0,Math.sin(p*Math.PI*2))*.16;
   }else if((movement.action==='jump'||movement.action==='fall')){hip=i===0 ? .28 : -.12;knee=i===0 ? -.65 : -.85;ankle=-hip-knee;arm=.4;elbow=-.25;}
   else if(movement.action==='slide'){hip=0;knee=0;ankle=0;arm=.3;elbow=-.4;}
   this.rig.hips[i].rotation.x=hip;this.rig.knees[i].rotation.x=knee;this.rig.ankles[i].rotation.x=ankle;this.rig.shoulders[i].rotation.x=arm;this.rig.elbows[i].rotation.x=elbow;
  }
 }
}
