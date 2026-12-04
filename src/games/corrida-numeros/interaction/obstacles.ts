import { sweptContact } from './contact.js';
﻿export const obstacleKinds=['cone','tires','pothole','oil','car','barrier','roadwork','sign','block'] as const;
export type ObstacleKind=typeof obstacleKinds[number];
export type Lane=-1|0|1;
export const oncomingTrafficFactor=1.8;
export const collectibleObstacleSpace=Object.freeze({clearance:22,safeRange:52});
type ReservedNumber={distance:number;lane:Lane;collected?:boolean};
export const obstacleRules=Object.freeze({lanes:[-3.8,0,3.8] as const,rows:6,firstDistance:80,visibleAhead:180,despawnBehind:-22,initialGap:136,minGap:104,reactionSeconds:.85,carHalfWidth:1.55,carHalfLength:2.45});
export const obstacleDifficulty=Object.freeze({
 1:{firstDistance:90,initialGap:40,minGap:38,pairChance:.45,maxPairChance:.55},
 2:{firstDistance:85,initialGap:40,minGap:38,pairChance:.65,maxPairChance:.80},
 3:{firstDistance:80,initialGap:40,minGap:38,pairChance:.95,maxPairChance:.98},
} as const);
export const obstacleSizes:Readonly<Record<ObstacleKind,{halfWidth:number;halfLength:number}>>=Object.freeze({car:{halfWidth:1.3,halfLength:2.35},cone:{halfWidth:.55,halfLength:.55},barrier:{halfWidth:1.05,halfLength:.48},block:{halfWidth:.83,halfLength:.83},sign:{halfWidth:.65,halfLength:.55},pothole:{halfWidth:1,halfLength:.9},tires:{halfWidth:1.05,halfLength:.7},oil:{halfWidth:1.05,halfLength:1.2},roadwork:{halfWidth:1.02,halfLength:.75}});
export interface ObstacleRow {id:number;generation:number;distance:number;lanes:Lane[];kinds:ObstacleKind[];safeLane:Lane;hitSlot:number|null;passed:boolean;flash:number}
export interface ObstacleEvent {type:'hit'|'pass';row:number;generation:number;slot:number;kind:ObstacleKind;lane:Lane;hit:boolean}
export function sweptObstacle(fromX:number,toX:number,fromDistance:number,toDistance:number,laneX:number,kind:ObstacleKind):boolean {
 const size=obstacleSizes[kind];return sweptContact(fromX,toX,fromDistance,toDistance,laneX,obstacleRules.carHalfWidth+size.halfWidth,obstacleRules.carHalfLength+size.halfLength);
}
export class ObstacleField {
 readonly rows:ObstacleRow[]=[];
 readonly events:ObstacleEvent[]=[];
 elapsed=0;
 private serial=0;
 private safe:Lane=0;
 private cooldown=0;private lastTrafficLane:Lane|null=null;
 constructor(private readonly random:()=>number=Math.random,private readonly dense=false,reserved:readonly ReservedNumber[]=[],readonly level:1|2|3=3){let distance=this.dense?obstacleDifficulty[this.level].firstDistance:obstacleRules.firstDistance;for(let id=0;id<obstacleRules.rows;id++){const row=this.makeRow(id,0,distance,reserved);this.rows.push(row);distance=row.distance+this.gap;}}
 get gap():number{if(this.dense){const p=obstacleDifficulty[this.level];return p.initialGap-(p.initialGap-p.minGap)*Math.min(1,this.elapsed/180);}return obstacleRules.initialGap-(obstacleRules.initialGap-obstacleRules.minGap)*Math.min(1,this.elapsed/180);}
 get pairChance():number{if(!this.dense)return Math.min(.45,Math.max(0,(this.elapsed-45)/240));const p=obstacleDifficulty[this.level];return p.pairChance+(p.maxPairChance-p.pairChance)*Math.min(1,this.elapsed/180);}
 private pick<T>(values:readonly T[]):T{return values[Math.min(values.length-1,Math.floor(Math.max(0,this.random())*values.length))];}
 private makeRow(id:number,generation:number,distance:number,reserved:readonly ReservedNumber[]=[]):ObstacleRow {
  for(let attempt=0;!this.dense&&attempt<20;attempt++){const conflict=reserved.find(n=>Math.abs(n.distance-distance)<collectibleObstacleSpace.clearance);if(!conflict)break;distance=conflict.distance+collectibleObstacleSpace.clearance+.05;}
  const protectedLanes=new Set(reserved.filter(n=>Math.abs(n.distance-distance)<collectibleObstacleSpace.safeRange).map(n=>n.lane));
  const candidates=([-1,0,1] as Lane[]).filter(lane=>Math.abs(lane-this.safe)<=1),preferred=candidates.filter(lane=>protectedLanes.has(lane));
  const safe=this.pick(preferred.length?preferred:candidates);this.safe=safe;
  const options=([-1,0,1] as Lane[]).filter(lane=>lane!==safe&&!protectedLanes.has(lane)),first=options.length?this.pick(options):safe;
  const pairChance=this.pairChance;
  const lanes=options.length>1&&this.random()<pairChance?[first,options.find(lane=>lane!==first)!]:options.length?[first]:[];
  const available=this.dense?obstacleKinds:(['cone','barrier','block'] as const);
  const kinds=lanes.map((_,index)=>available[(this.serial+index)%available.length]);
  // Guarantee traffic in the first visible row, then repeat throughout the course.
  if(this.dense&&(this.serial===0||this.serial%(this.level+1)!==this.level)&&lanes.length){kinds[0]='car';}
  this.serial++;
  // Traffic occupies one lane, leaving two lanes for dodging.
  if(kinds.includes('car')){const trafficOptions=([-1,0,1] as Lane[]).filter(lane=>!reserved.some(n=>!n.collected&&Math.abs(n.distance-distance/oncomingTrafficFactor)<collectibleObstacleSpace.safeRange&&n.lane===lane)),varied=trafficOptions.filter(lane=>lane!==this.lastTrafficLane),trafficLane=trafficOptions.length?this.pick(varied.length?varied:trafficOptions):undefined;if(trafficLane===undefined||this.rows.some(row=>Math.abs(row.distance/(row.kinds[0]==='car'?oncomingTrafficFactor:1)-distance/oncomingTrafficFactor)<24)){for(let i=0;i<kinds.length;i++)if(kinds[i]==='car')kinds[i]='cone';}else{this.lastTrafficLane=trafficLane;lanes.splice(0,lanes.length,trafficLane);kinds.splice(0,kinds.length,'car');}}
  const carTarget=kinds[0]==='car'?reserved.filter(n=>Math.abs(n.distance-distance/oncomingTrafficFactor)<collectibleObstacleSpace.safeRange).sort((a,b)=>b.distance-a.distance)[0]:undefined;
  return{id,generation,distance,lanes,kinds,safeLane:carTarget?.lane??(lanes.includes(safe)?([-1,0,1] as Lane[]).find(lane=>!lanes.includes(lane))!:safe),hitSlot:null,passed:false,flash:0};
 }
 update(dt:number,metres:number,fromX:number,toX:number,reserved:readonly ReservedNumber[]=[]):readonly ObstacleEvent[] {
  this.events.length=0;if(!Number.isFinite(dt)||!Number.isFinite(metres)||dt<0||metres<0)return this.events;
  if(metres>0)this.elapsed+=dt;this.cooldown=Math.max(0,this.cooldown-dt);
  for(const row of this.rows){
   const previous=row.distance;
   // Relative speed combines the player and oncoming traffic speeds.
   row.distance-=metres*(row.kinds[0]==='car'?oncomingTrafficFactor:1);
   if(row.kinds[0]==='car'){const next=reserved.filter(n=>!n.collected&&n.distance>0&&Math.abs(n.distance-row.distance)<70&&!row.lanes.includes(n.lane)).sort((a,b)=>a.distance-b.distance)[0];if(next)row.safeLane=next.lane;}row.flash=Math.max(0,row.flash-dt);
   if(!row.passed&&row.hitSlot===null&&this.cooldown===0){
    for(let slot=0;slot<row.lanes.length;slot++){
     const lane=row.lanes[slot],kind=row.kinds[slot];
     if(sweptObstacle(fromX,toX,previous,row.distance,obstacleRules.lanes[lane+1],kind)){
      row.hitSlot=slot;row.flash=.8;this.cooldown=1.2;this.events.push({type:'hit',row:row.id,generation:row.generation,slot,kind,lane,hit:true});break;
     }
    }
   }
   if(!row.passed&&row.distance< -6){row.passed=true;if(row.kinds.length)this.events.push({type:'pass',row:row.id,generation:row.generation,slot:row.hitSlot??0,kind:row.kinds[row.hitSlot??0],lane:row.lanes[row.hitSlot??0],hit:row.hitSlot!==null});}
  }
  // Refill behind the entire queue; never respawn a row next to the car.
  for(let index=0;index<this.rows.length;index++)if(this.rows[index].distance<obstacleRules.despawnBehind){const old=this.rows[index],furthest=Math.max(...this.rows.map(row=>row.distance));this.rows[index]=this.makeRow(old.id,old.generation+1,furthest+this.gap,reserved.filter(n=>!n.collected&&n.distance-metres>0).map(n=>({lane:n.lane,distance:n.distance-metres})));}
  return this.events;
 }
}
