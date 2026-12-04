import {collectibleShapeKinds,type CollectibleShapeKind} from '../collectible-data.js';
import type {ShapeCollection} from './collectibles.js';
export const shapesChallengeRules=Object.freeze({required:3,completionSeconds:1.6,positiveSeconds:.9});
export type ChallengeResult='wrong'|'correct'|'complete'|'ignored';
/** One round at a time; collection IDs remain owned by the existing collectible field. */
export class ShapesChallenge {
 target:CollectibleShapeKind;progress=0;round=1;completionRemaining=0;positiveRemaining=0;
 private bag:CollectibleShapeKind[]=[];private lastSequence=0;
 constructor(private readonly random:()=>number=Math.random){this.target=this.nextTarget();}
 private nextTarget(previous?:CollectibleShapeKind):CollectibleShapeKind {
  if(!this.bag.length){this.bag=[...collectibleShapeKinds];for(let i=this.bag.length-1;i>0;i--){const j=Math.min(i,Math.floor(Math.max(0,this.random())*(i+1)));[this.bag[i],this.bag[j]]=[this.bag[j],this.bag[i]];}}
  if(this.bag.at(-1)===previous&&this.bag.length>1)[this.bag[0],this.bag[this.bag.length-1]]=[this.bag[this.bag.length-1],this.bag[0]];
  return this.bag.pop()!;
 }
 collect(record:ShapeCollection):ChallengeResult {
  if(record.sequence<=this.lastSequence)return 'ignored';this.lastSequence=record.sequence;
  if(this.completionRemaining>0)return 'ignored';
  if(record.kind!==this.target)return 'wrong';
  this.progress++;this.positiveRemaining=shapesChallengeRules.positiveSeconds;
  if(this.progress===shapesChallengeRules.required){this.completionRemaining=shapesChallengeRules.completionSeconds;return 'complete';}
  return 'correct';
 }
 update(dt:number):boolean {
  if(!Number.isFinite(dt)||dt<=0)return false;
  this.positiveRemaining=Math.max(0,this.positiveRemaining-dt);
  if(this.completionRemaining<=0)return false;
  this.completionRemaining=Math.max(0,this.completionRemaining-dt);
  if(this.completionRemaining>0)return false;
  this.target=this.nextTarget(this.target);this.progress=0;this.round++;this.positiveRemaining=0;return true;
 }
}
