export const shapesSpeedRules=Object.freeze({initial:55/3.6,acceleration:.12,max:Infinity});
/** One continuous, uncapped speed curve; collection never resets the pace. */
export class ShapesRunSpeed {
 started=false;elapsed=0;speed=0;distance=0;starts=0;
 start():boolean {if(this.started)return false;this.started=true;this.starts++;this.speed=shapesSpeedRules.initial;return true;}
 update(dt:number):number {if(!this.started||!Number.isFinite(dt)||dt<=0)return 0;const previous=this.distance;this.elapsed+=dt;this.speed=shapesSpeedRules.initial+shapesSpeedRules.acceleration*this.elapsed;this.distance=shapesSpeedRules.initial*this.elapsed+.5*shapesSpeedRules.acceleration*this.elapsed*this.elapsed;return this.distance-previous;}
}
