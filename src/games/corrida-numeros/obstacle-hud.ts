export class ObstacleHud {
 private remaining=0;
 private readonly message:HTMLElement|null;
 constructor(host:HTMLElement){this.message=host.querySelector('[data-race-impact]');}
 impact():void {this.remaining=1.6;if(this.message){this.message.hidden=false;this.message.textContent='✦ Ops! Desvie dos obstáculos!';}}
 update(dt:number):void {if(this.remaining<=0)return;this.remaining=Math.max(0,this.remaining-dt);if(this.remaining===0&&this.message)this.message.hidden=true;}
 get active():boolean{return this.remaining>0;}
 dispose():void {this.remaining=0;if(this.message){this.message.hidden=true;this.message.textContent='';}}
}
