import type {ObstacleKind} from './interaction/obstacles.js';
import {collectibleCount,collectibleValues} from './interaction/numbers.js';
﻿import type {CollectibleNumber,NumberCollection} from './interaction/numbers.js';
import type {ChallengeVerdict} from './interaction/challenges.js';
export type RaceLevelId=1|2|3;
export const raceLevels=[{id:1,speed:80,title:'Primeira largada'},{id:2,speed:100,title:'Pé na estrada'},{id:3,speed:120,title:'Grande campeão'}] as const;
export class RaceProgress {
 private completed:RaceLevelId[]=[];
 constructor(private readonly storage:Pick<Storage,'getItem'|'setItem'>|null=null){try{const v:unknown=JSON.parse(storage?.getItem('corrida-numeros-progress-v1')??'null');if(Array.isArray(v))this.completed=([1,2,3]as RaceLevelId[]).filter(n=>v.includes(n));}catch{}}
 canPlay(id:RaceLevelId):boolean{return id===1||this.completed.includes((id-1)as RaceLevelId);}
 complete(id:RaceLevelId):void{if(!this.canPlay(id)||this.completed.includes(id))return;this.completed.push(id);try{this.storage?.setItem('corrida-numeros-progress-v1',JSON.stringify(this.completed));}catch{}}
 snapshot():readonly RaceLevelId[]{return [...this.completed];}
}
/** All twenty distinct numbers count, in any order. Repeated values never advance progress. */
export class RaceLevelRun {
 readonly found=new Set<CollectibleNumber>();
 hits=0;status:'playing'|'won'|'lost'='playing';revision=0;distance=0;lossReason:'collisions'|'missing'|null=null;lastObstacle:ObstacleKind|null=null;
 phase:'active'|'success'='active';feedback:'none'|'correct'|'wrong'='none';remaining=0;
 finishDistance:number|null=null;
 private processed=0;private readonly hitIds=new Set<string>();
 constructor(readonly level:RaceLevelId,readonly courseLength:number|null=null){}
 get remainingDistance():number{return this.finishDistance===null?Infinity:Math.max(0,this.finishDistance-this.distance);}
 advance(metres:number):void{if(this.status!=='playing'||!Number.isFinite(metres)||metres<0)return;this.distance+=Math.min(metres,this.remainingDistance);if(this.finishDistance!==null&&this.remainingDistance<1e-6){this.status='won';this.phase='success';this.revision++;}}
 get target():CollectibleNumber{return collectibleValues.find(n=>!this.found.has(n))??collectibleCount;}
 get index():number{return Math.min(collectibleCount,this.found.size+1);}
 collect(record:NumberCollection):ChallengeVerdict{if(this.status!=='playing'||record.sequence<=this.processed)return 'duplicate';this.processed=record.sequence;if(this.found.has(record.value))return 'neutral';this.found.add(record.value);this.feedback='correct';this.remaining=.8;this.revision++;if(this.found.size===collectibleCount){if(this.courseLength===null){this.status='won';this.phase='success';}else{this.finishDistance=this.distance+80;}}return 'correct';}
 hit(id:string,kind?:ObstacleKind):boolean{if(this.status!=='playing'||this.hitIds.has(id))return false;this.hitIds.add(id);if(kind)this.lastObstacle=kind;this.hits++;this.revision++;if(this.hits>=2){this.status='lost';this.lossReason='collisions';}return true;}
 update(dt:number):void{if(this.status!=='playing')return;this.remaining=Math.max(0,this.remaining-dt);if(this.remaining===0&&this.feedback!=='none'){this.feedback='none';this.revision++;}}
}
