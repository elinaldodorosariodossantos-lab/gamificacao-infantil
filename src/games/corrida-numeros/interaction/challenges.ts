import type { CollectibleNumber,NumberCollection } from './numbers.js';
export type ChallengeVerdict='correct'|'wrong'|'neutral'|'duplicate';
export class NumericChallenges {
 target:CollectibleNumber;
 index=1;
 phase:'active'|'success'='active';
 feedback:'none'|'correct'|'wrong'='none';
 remaining=0;
 revision=0;
 private bag:CollectibleNumber[]=[];
 private processed=0;
 constructor(private readonly random:()=>number=Math.random){this.target=this.next();}
 private next(previous?:CollectibleNumber):CollectibleNumber {
  if(!this.bag.length){this.bag=Array.from({length:10},(_,i)=>(i+1)as CollectibleNumber);for(let i=9;i>0;i--){const j=Math.min(i,Math.floor(this.random()*(i+1)));[this.bag[i],this.bag[j]]=[this.bag[j],this.bag[i]];}}
  if(this.bag.at(-1)===previous){const alternative=this.bag.findIndex(n=>n!==previous);if(alternative>=0)[this.bag[alternative],this.bag[this.bag.length-1]]=[this.bag[this.bag.length-1],this.bag[alternative]];}
  return this.bag.pop()!;
 }
 collect(record:NumberCollection):ChallengeVerdict {
  if(record.sequence<=this.processed)return 'duplicate';this.processed=record.sequence;
  if(this.phase==='success')return 'neutral';
  if(record.value!==this.target){this.feedback='wrong';this.remaining=1.5;this.revision++;return 'wrong';}
  this.phase='success';this.feedback='correct';this.remaining=1.25;this.revision++;return 'correct';
 }
 update(dt:number):void {
  if(!Number.isFinite(dt)||dt<=0||this.remaining<=0)return;
  this.remaining=Math.max(0,this.remaining-dt);if(this.remaining>0)return;
  if(this.phase==='success'){this.target=this.next(this.target);this.index++;this.phase='active';}
  this.feedback='none';this.revision++;
 }
}
