import { collectibleObstacleSpace,obstacleRules,type ObstacleRow,type Lane } from './obstacles.js';
import { sweptContact } from './contact.js';
import { lateralMotion } from './movement.js';
import { raceSpeed } from './speed.js';
export type CollectibleNumber=1|2|3|4|5|6|7|8|9|10|11|12|13|14|15|16|17|18|19|20;
export const collectibleCount=20;
export const collectibleValues=Array.from({length:collectibleCount},(_,i)=>(i+1) as CollectibleNumber);
export const numberRules=Object.freeze({pool:5,firstDistance:32,gap:58,visibleAhead:180,obstacleClearance:collectibleObstacleSpace.clearance,safeLaneRange:collectibleObstacleSpace.safeRange,despawnBehind:-16,vanishDuration:.42});
export interface NumberSlot {id:number;generation:number;value:CollectibleNumber;lane:Lane;distance:number;collected:boolean;vanish:number;phase:number}
export interface NumberCollection {id:number;generation:number;value:CollectibleNumber;lane:Lane;sequence:number}
export class NumberField {
 readonly slots:NumberSlot[]=[];
 readonly history:NumberCollection[]=[];
 readonly events:NumberCollection[]=[];
 time=0;
 private bag:CollectibleNumber[]=[];
 private requestedTarget:CollectibleNumber|null=null;
 constructor(rows:readonly ObstacleRow[],private readonly random:()=>number=Math.random){
  let previous={distance:0,lane:0 as Lane};
  for(let id=0;id<numberRules.pool;id++){const slot=this.create(id,0,id===0?numberRules.firstDistance:previous.distance+numberRules.gap,rows,previous);this.slots.push(slot);previous=slot;}
 }
 setTarget(target:CollectibleNumber|null,initial=false):boolean {
  this.requestedTarget=target;if(target===null)return true;
  if(this.slots.some(slot=>!slot.collected&&slot.value===target&&slot.distance>6))return true;
  const candidates=this.slots.filter(slot=>!slot.collected&&slot.distance>(initial?12:numberRules.visibleAhead)).sort((a,b)=>a.distance-b.distance);
  const slot=candidates[0];if(!slot)return false;
  slot.value=target;slot.generation++;return true;
 }
 private nextValue():CollectibleNumber {
  if(!this.bag.length){this.bag=Array.from({length:collectibleCount},(_,i)=>(i+1)as CollectibleNumber);for(let i=collectibleCount-1;i>0;i--){const j=Math.min(i,Math.floor(this.random()*(i+1)));[this.bag[i],this.bag[j]]=[this.bag[j],this.bag[i]];}}
  return this.bag.pop()!;
 }
 private create(id:number,generation:number,requested:number,rows:readonly ObstacleRow[],previous:{distance:number;lane:Lane},value?:CollectibleNumber):NumberSlot {
  let distance=requested,lane=previous.lane,planned=false;
  for(let attempt=0;attempt<160;attempt++){
   const conflict=rows.find(row=>Math.abs(row.distance-distance)<numberRules.obstacleClearance);
   if(conflict){distance=conflict.distance+numberRules.obstacleClearance+.05;continue;}
   const maxMove=Math.max(0,((distance-previous.distance)/raceSpeed.max-.7)*lateralMotion.speed);
   const choices=([-1,0,1]as Lane[]).filter(candidate=>Math.abs(candidate-previous.lane)*3.8<=maxMove+1e-9&&rows.every(row=>Math.abs(row.distance-distance)>=numberRules.safeLaneRange||!row.lanes.includes(candidate)));
   if(choices.length){lane=choices[Math.min(choices.length-1,Math.floor(this.random()*choices.length))];planned=true;break;}
   distance+=4;
  }
  if(!planned)throw Error('Unable to plan a safe collectible position.');
  return{id,generation,value:value??this.nextValue(),lane,distance,collected:false,vanish:0,phase:this.random()*Math.PI*2};
 }
 update(dt:number,metres:number,fromX:number,toX:number,rows:readonly ObstacleRow[]):readonly NumberCollection[] {
  this.events.length=0;if(!Number.isFinite(dt)||!Number.isFinite(metres)||dt<0||metres<0)return this.events;
  this.time+=dt;
  for(const slot of this.slots){
   const previous=slot.distance;slot.distance-=metres;slot.vanish=Math.max(0,slot.vanish-dt);
   if(!slot.collected&&sweptContact(fromX,toX,previous,slot.distance,obstacleRules.lanes[slot.lane+1],obstacleRules.carHalfWidth+1,obstacleRules.carHalfLength+.65)){
    slot.collected=true;slot.vanish=numberRules.vanishDuration;
    const record={id:slot.id,generation:slot.generation,value:slot.value,lane:slot.lane,sequence:this.history.length+1};this.history.push(record);this.events.push(record);
   }
  }
  for(let index=0;index<this.slots.length;index++){
   const slot=this.slots[index];
   const unsafeFuture=slot.distance>numberRules.visibleAhead&&rows.some(row=>Math.abs(row.distance-slot.distance)<numberRules.obstacleClearance||(Math.abs(row.distance-slot.distance)<numberRules.safeLaneRange&&row.lanes.includes(slot.lane)));
   if(slot.distance<numberRules.despawnBehind||unsafeFuture){
    const others=this.slots.filter(other=>other.id!==slot.id),last=others.reduce((a,b)=>a.distance>b.distance?a:b);
    this.slots[index]=this.create(slot.id,slot.generation+1,last.distance+numberRules.gap,rows,last,unsafeFuture?slot.value:undefined);
   }
  }
  this.setTarget(this.requestedTarget);
  return this.events;
 }
}
