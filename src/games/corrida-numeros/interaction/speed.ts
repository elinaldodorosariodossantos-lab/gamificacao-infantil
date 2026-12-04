export const raceSpeed=Object.freeze({initial:45/3.6,max:100/3.6,ramp:.65,response:2});
/** Longitudinal visual speed, independent from lateral input. No score or progression. */
export class SpeedController {
 speed=raceSpeed.initial;
 private cruiseTime=0;
 private cruiseBase=raceSpeed.initial;
 active=true;
 private impactRemaining=0;
 private impactTarget=0;
 constructor(private readonly fixedKmh?:number){}
 impact():void {this.impactRemaining=1.1;this.impactTarget=this.speed*.55;}
 setActive(active:boolean):void {if(active&&!this.active){this.cruiseBase=this.speed;this.cruiseTime=0;}this.active=active;}
 get kmh():number{return Math.round(this.speed*3.6);}
 /** Integrates a smooth response to a ramp target analytically, including travelled metres. */
 update(dt:number):number {
  if(!Number.isFinite(dt)||dt<=0)return 0;
  if(this.impactRemaining>0){
   const span=Math.min(dt,this.impactRemaining),target=this.active?Math.min(this.speed,this.impactTarget):0;
   const decay=Math.exp(-raceSpeed.response*span),distance=target*span+(this.speed-target)*(1-decay)/raceSpeed.response;
   this.speed=target+(this.speed-target)*decay;this.impactRemaining=Math.max(0,this.impactRemaining-span);
   if(this.impactRemaining===0){this.cruiseBase=this.speed;this.cruiseTime=0;}
   return distance+(dt>span?this.update(dt-span):0);
  }
  if(!this.active){
   const decay=Math.exp(-raceSpeed.response*dt),distance=this.speed*(1-decay)/raceSpeed.response;
   this.speed*=decay;if(this.speed<.01)this.speed=0;return distance;
  }
  if(this.fixedKmh!==undefined){const target=this.fixedKmh/3.6,k=raceSpeed.response,decay=Math.exp(-k*dt),distance=target*dt+(this.speed-target)*(1-decay)/k;this.speed=target+(this.speed-target)*decay;return Math.max(0,distance);}
  let distance=0,remaining=dt;
  const rampDuration=(raceSpeed.max-this.cruiseBase)/raceSpeed.ramp;
  while(remaining>1e-10){
   const ramp=this.cruiseTime<rampDuration?raceSpeed.ramp:0;
   const span=ramp?Math.min(remaining,rampDuration-this.cruiseTime):remaining;
   const target=Math.min(raceSpeed.max,this.cruiseBase+this.cruiseTime*raceSpeed.ramp);
   const k=raceSpeed.response,decay=Math.exp(-k*span),offset=this.speed-target+ramp/k;
   distance+=target*span+ramp*span*span/2-ramp*span/k+offset*(1-decay)/k;
   this.speed=Math.min(raceSpeed.max,Math.max(0,target+ramp*span-ramp/k+offset*decay));
   this.cruiseTime+=span;remaining-=span;
  }
  return Math.max(0,distance);
 }
}
