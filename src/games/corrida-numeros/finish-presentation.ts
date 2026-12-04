export const finishDuration=1.45;
﻿/** Reusable presentation only. No victory rules, level changes or audio ownership. */
export class FinishPresentation {
 private remaining=0;private lastId:string|null=null;
 constructor(private readonly element:HTMLElement){}
 show(completionId:string):boolean{if(!completionId||completionId===this.lastId)return false;this.lastId=completionId;this.remaining=3;this.element.hidden=false;return true;}
 update(dt:number):void{this.remaining=Math.max(0,this.remaining-Math.max(0,dt));this.element.hidden=this.remaining===0;this.element.style.setProperty('--finish-progress',String(1-this.remaining/3));}
 dispose():void{this.remaining=0;this.element.hidden=true;}
}
export function finishMarkup():string{return `<section class="race-finish" data-race-finish role="status" hidden><div class="race-finish-flag" aria-hidden="true"></div><strong>CHEGADA!</strong><p>Muito bem! Que corrida!</p><div class="race-confetti" aria-hidden="true">${Array.from({length:12},(_,i)=>`<i style="--i:${i}"></i>`).join('')}</div></section>`;}
