import type { ChallengeVerdict } from './interaction/challenges.js';
import type { NumberCollection } from './interaction/numbers.js';
export class CollectionHud {
 private readonly last:HTMLElement|null;
 private readonly list:HTMLOListElement|null;
 private readonly toast:HTMLElement|null;
 private latest:HTMLElement|null=null;
 private remaining=0;
 constructor(host:HTMLElement){this.last=host.querySelector('[data-last-number]');this.list=host.querySelector('[data-number-history]');this.toast=host.querySelector('[data-number-message]');}
 collect(record:NumberCollection,verdict:ChallengeVerdict='neutral'):void {
  if(this.last)this.last.textContent=String(record.value);
  if(this.list){
   if(!this.latest)this.list.replaceChildren();else this.latest.classList.remove('is-latest');
   const chip=document.createElement('li');chip.textContent=String(record.value);chip.className='is-latest'+(verdict==='correct'?' is-correct':'');chip.dataset.collectionKey=record.id+':'+record.generation;chip.setAttribute('aria-label','Número '+record.value);this.list.append(chip);this.latest=chip;this.list.scrollLeft=this.list.scrollWidth;
  }
  if(verdict==='neutral'&&this.toast?.dataset.result==='correct'&&this.remaining>0)return;
  this.remaining=1.5;
  if(this.toast){
   this.toast.dataset.result=verdict;
   this.toast.textContent=verdict==='correct'?'Muito bem! Você encontrou o número '+record.value+'!':verdict==='wrong'?'O '+record.value+' não é o número pedido. Tente novamente!':'Você coletou o número '+record.value+'!';
  }
 }
 update(dt:number,impactActive:boolean):void {this.remaining=Math.max(0,this.remaining-dt);if(this.toast)this.toast.hidden=this.remaining===0||impactActive;}
 get active():boolean{return this.remaining>0;}
 dispose():void {this.remaining=0;this.latest=null;this.list?.replaceChildren();if(this.toast){this.toast.hidden=true;this.toast.textContent='';}}
}
