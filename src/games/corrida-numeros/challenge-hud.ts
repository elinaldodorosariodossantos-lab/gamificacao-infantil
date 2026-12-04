import type { NumericChallenges } from './interaction/challenges.js';
export class ChallengeHud {
 private readonly panel:HTMLElement|null;
 private readonly counter:HTMLElement|null;
 private readonly target:HTMLElement|null;
 private readonly prompt:HTMLElement|null;
 private revision=-1;
 constructor(host:HTMLElement){this.panel=host.querySelector('.race-challenge');this.counter=host.querySelector('[data-challenge-index]');this.target=host.querySelector('[data-challenge-target]');this.prompt=host.querySelector('[data-challenge-prompt]');}
 render(challenge:NumericChallenges):void {
  if(this.revision===challenge.revision)return;this.revision=challenge.revision;
  if(this.panel){this.panel.dataset.result=challenge.feedback;this.panel.setAttribute('aria-label','Desafio '+challenge.index+': colete o número '+challenge.target);}
  if(this.target)this.target.textContent=String(challenge.target);
  if(this.counter)this.counter.textContent='Desafio '+challenge.index;
  if(this.prompt)this.prompt.textContent=challenge.feedback==='correct'?'Muito bem!':'Colete o n\u00famero';
 }
 dispose():void{this.revision=-1;}
}
