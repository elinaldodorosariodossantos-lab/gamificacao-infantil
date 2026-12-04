/** Visual start clock. Focus loss freezes the countdown; a frame crossing emits once. */
export class RaceStart {
 remaining=3;running=false;banner=0;
 update(dt:number,active=true):boolean{if(!active||!Number.isFinite(dt)||dt<=0)return false;if(this.running){this.banner=Math.max(0,this.banner-dt);return false;}this.remaining=Math.max(0,this.remaining-dt);if(this.remaining>0)return false;this.running=true;this.banner=.85;return true;}
 get label():string{return this.running?(this.banner>0?'CORRIDA!':''):String(Math.ceil(this.remaining));}
}
