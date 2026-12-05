export const raceStartRules=Object.freeze({countdown:1.5,step:.5,banner:.45});
/** Active-time start clock, independent of simulation frame clamping. */
export class RaceStart {
 remaining:number=raceStartRules.countdown;running=false;banner=0;
 update(dt:number,active=true):boolean{if(!active||!Number.isFinite(dt)||dt<=0)return false;if(this.running){this.banner=Math.max(0,this.banner-dt);return false;}this.remaining=Math.max(0,this.remaining-dt);if(this.remaining>1e-9)return false;this.remaining=0;this.running=true;this.banner=raceStartRules.banner;return true;}
 get label():string{return this.running?(this.banner>0?'CORRIDA!':''):String(Math.min(3,Math.ceil(this.remaining/raceStartRules.step)));}
}
