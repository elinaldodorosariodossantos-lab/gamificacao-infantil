import {collectibleShapeData} from './collectible-data.js';
import {shapeIcon} from './shape-icon.js';
import {shapesChallengeRules,type ShapesChallenge} from './interaction/challenges.js';
export class ShapesChallengeHud {
 private readonly panel:HTMLElement;private readonly icon:HTMLElement;private readonly instruction:HTMLElement;private readonly progress:HTMLElement;private readonly feedback:HTMLElement;private key='';
 constructor(host:HTMLElement){this.panel=host.querySelector('[data-shapes-challenge]')!;this.icon=host.querySelector('[data-shapes-target-icon]')!;this.instruction=host.querySelector('[data-shapes-target-instruction]')!;this.progress=host.querySelector('[data-shapes-target-progress]')!;this.feedback=host.querySelector('[data-shapes-challenge-feedback]')!;}
 sync(challenge:ShapesChallenge,impact=false):void {
  const complete=challenge.completionRemaining>0,positive=challenge.positiveRemaining>0;
  const key=`${challenge.round}:${challenge.progress}:${complete}:${positive}:${impact}`;if(key===this.key)return;this.key=key;
  const name=collectibleShapeData[challenge.target].name;this.icon.innerHTML=shapeIcon(challenge.target);this.instruction.textContent=`Colete o ${name}!`;this.progress.innerHTML=`<span aria-hidden="true" class="shapes-challenge-dots">${Array.from({length:shapesChallengeRules.required},(_,i)=>`<i class="${i<challenge.progress?'is-filled':''}"></i>`).join('')}</span><strong>${challenge.progress} de ${shapesChallengeRules.required}</strong>`;
  this.panel.setAttribute('aria-label',`Colete o ${name}! ${challenge.progress} de ${shapesChallengeRules.required}`);this.panel.classList.toggle('is-correct',positive||complete);this.panel.classList.toggle('is-complete',complete);
  this.feedback.hidden=impact||(!positive&&!complete);this.feedback.textContent=complete?'Desafio concluído! Muito bem!':'Muito bem!';
 }
}
