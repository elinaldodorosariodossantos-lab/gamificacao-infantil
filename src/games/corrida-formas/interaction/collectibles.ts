import {collectibleShapeKinds,collectibleShapeData,type CollectibleShapeKind} from '../collectible-data.js';
import {tramRide} from '../route-rules.js';
import {shapesObstacleExtent,type ShapesCollider,type ShapesLane,type ShapesObstacleSlot} from './obstacles.js';
export const endlessShapeKinds=collectibleShapeKinds;
export const collectibleShapeRules=Object.freeze({pool:36,firstDistance:40,introDistance:40,spawnAhead:90,minGap:14,obstacleClearance:8,recycleBehind:-14,height:.9,visualScale:1.4,pickupPadding:.6,vanishSeconds:.3,historyLimit:128});
export interface CollectibleShapeSlot {id:number;generation:number;kind:CollectibleShapeKind;lane:ShapesLane;distance:number;active:boolean;collected:boolean;vanish:number;phase:number;elevation:number}
export interface ShapeCollection {id:number;generation:number;sequence:number;kind:CollectibleShapeKind;lane:ShapesLane;height:number}
export const collectibleFloat=(time:number,phase:number,reduced=false)=>collectibleShapeRules.height+(reduced?0:.06*Math.sin(time*1.7+phase));
export function shapePickupContact(from:ShapesCollider,to:ShapesCollider,before:number,after:number,lane:ShapesLane,kind:CollectibleShapeKind,oldHeight:number,newHeight:number):boolean {
 const shape=collectibleShapeData[kind];let enter=0,exit=1;const clip=(a:number,b:number,min:number,max:number):boolean=>{const delta=b-a;if(Math.abs(delta)<1e-10)return a>=min&&a<=max;let first=(min-a)/delta,last=(max-a)/delta;if(first>last)[first,last]=[last,first];enter=Math.max(enter,first);exit=Math.min(exit,last);return enter<=exit;};
 return clip(before,after,-.53,.53)&&clip(from.x-lane*4,to.x-lane*4,-shape.halfWidth*collectibleShapeRules.visualScale-collectibleShapeRules.pickupPadding,shape.halfWidth*collectibleShapeRules.visualScale+collectibleShapeRules.pickupPadding)&&clip(from.y-oldHeight,to.y-newHeight,-Infinity,shape.halfHeight*collectibleShapeRules.visualScale)&&clip(from.y+from.height-oldHeight,to.y+to.height-newHeight,-shape.halfHeight*collectibleShapeRules.visualScale,Infinity);
}
export class ShapesCollectibleField {
 readonly slots:CollectibleShapeSlot[]=[];readonly history:ShapeCollection[]=[];readonly events:ShapeCollection[]=[];last:ShapeCollection|null=null;reducedMotion=false;time=0;sequence=0;private bag:CollectibleShapeKind[]=[];private obstacleStamp=-1;private target:CollectibleShapeKind|null=null;private mixBag:CollectibleShapeKind[]=[];private mixVersion=0;private distractorStreak=0;private targetStreak=0;private readonly assigned=new WeakMap<CollectibleShapeSlot,number>();
 constructor(obstacles:readonly ShapesObstacleSlot[],private readonly random:()=>number=Math.random){for(let id=0;id<collectibleShapeRules.pool;id++)this.slots.push({id,generation:-1,kind:'square',lane:0,distance:0,active:false,collected:false,vanish:0,phase:0,elevation:0});this.plan(obstacles,true);}
 setTarget(kind:CollectibleShapeKind):void {if(this.target===kind)return;this.target=kind;this.mixVersion++;this.mixBag=[];this.distractorStreak=0;this.targetStreak=0;this.ensureTarget();}
 // Assign each generation once: approaching shapes never turn into the target as ranks shift.
 private ensureTarget():void {if(!this.target)return;const ahead=this.slots.filter(s=>s.active&&!s.collected&&s.distance>=24&&s.elevation===0).sort((a,b)=>a.distance-b.distance);for(const slot of ahead)if(this.assigned.get(slot)!==this.mixVersion){slot.kind=this.nextChallengeKind();this.assigned.set(slot,this.mixVersion);}}
 private nextChallengeKind():CollectibleShapeKind {
  const target=this.target!;if(!this.mixBag.length){this.mixBag=[target,target,...endlessShapeKinds.filter(kind=>kind!==target)];for(let i=this.mixBag.length-1;i>0;i--){const j=Math.min(i,Math.floor(Math.max(0,this.random())*(i+1)));[this.mixBag[i],this.mixBag[j]]=[this.mixBag[j],this.mixBag[i]];}}
  let index=this.mixBag.length-1;if(this.distractorStreak>=3)index=this.mixBag.indexOf(target);else if(this.targetStreak>=2)index=this.mixBag.findIndex(kind=>kind!==target);
  let kind:CollectibleShapeKind;if(index>=0)kind=this.mixBag.splice(index,1)[0];else if(this.distractorStreak>=3)kind=target;else {const others=endlessShapeKinds.filter(kind=>kind!==target);kind=others[Math.min(others.length-1,Math.floor(Math.max(0,this.random())*others.length))];}
  this.distractorStreak=kind===target?0:this.distractorStreak+1;this.targetStreak=kind===target?this.targetStreak+1:0;return kind;
 }
 private nextKind():CollectibleShapeKind {if(!this.bag.length){this.bag=[...endlessShapeKinds];for(let i=this.bag.length-1;i>0;i--){const j=Math.min(i,Math.floor(Math.max(0,this.random())*(i+1)));[this.bag[i],this.bag[j]]=[this.bag[j],this.bag[i]];}}return this.bag.pop()!;}
 private place(slot:CollectibleShapeSlot,distance:number,lane:ShapesLane,elevation:number):void {this.assigned.delete(slot);slot.generation++;slot.kind=this.nextKind();slot.lane=lane;slot.distance=distance;slot.active=true;slot.collected=false;slot.vanish=0;slot.phase=this.random()*Math.PI*2;slot.elevation=elevation;}
 private available(distance:number):CollectibleShapeSlot|undefined {if(this.slots.some(s=>s.active&&Math.abs(s.distance-distance)<collectibleShapeRules.minGap-1e-6))return;return this.slots.find(s=>!s.active);}
 private plan(obstacles:readonly ShapesObstacleSlot[],initial=false):void {
  this.obstacleStamp=obstacles.reduce((n,o)=>n+o.generation,0);const ordered=[...obstacles].sort((a,b)=>a.distance-b.distance),minimum=initial?collectibleShapeRules.firstDistance:collectibleShapeRules.spawnAhead;
  for(const obstacle of ordered){if(obstacle.kind!=='ride')continue;for(const offset of [0]){const distance=obstacle.distance+offset;if(distance<minimum)continue;const slot=this.available(distance);if(slot)this.place(slot,distance,obstacle.lane,tramRide.height);}}
  for(let i=1;i<ordered.length;i++){const previous=ordered[i-1],next=ordered[i],low=previous.distance+shapesObstacleExtent(previous.kind)+8,high=next.distance-shapesObstacleExtent(next.kind)-8;if(high<low)continue;const middle=(low+high)/2,distances=Array.from({length:Math.floor((high-low)/collectibleShapeRules.minGap)+1},(_,i)=>low+i*collectibleShapeRules.minGap),choices=([-1,0,1] as ShapesLane[]).filter(lane=>lane!==previous.lane&&lane!==next.lane),lane=choices[Math.min(choices.length-1,Math.floor(Math.max(0,this.random())*choices.length))];
   for(const distance of distances){if(distance<minimum)continue;const slot=this.available(distance);if(slot)this.place(slot,distance,lane,0);}
  }
 }
 update(dt:number,metres:number,obstacles:readonly ShapesObstacleSlot[],from:ShapesCollider,to:ShapesCollider,blocked=false,airborne=false):readonly ShapeCollection[] {
  this.events.length=0;if(!Number.isFinite(dt)||!Number.isFinite(metres)||dt<0||metres<0)return this.events;const oldTime=this.time;this.time+=dt;
  for(const slot of this.slots){if(!slot.active)continue;const before=slot.distance;slot.distance-=metres;slot.vanish=Math.max(0,slot.vanish-dt);const oldHeight=slot.elevation+collectibleFloat(oldTime,slot.phase,this.reducedMotion),height=slot.elevation+collectibleFloat(this.time,slot.phase,this.reducedMotion);
   if(!slot.collected&&!blocked&&!airborne&&shapePickupContact(from,to,before,slot.distance,slot.lane,slot.kind,oldHeight,height)){slot.collected=true;slot.vanish=collectibleShapeRules.vanishSeconds;const record={id:slot.id,generation:slot.generation,sequence:++this.sequence,kind:slot.kind,lane:slot.lane,height};this.last=record;this.history.push(record);if(this.history.length>collectibleShapeRules.historyLimit)this.history.shift();this.events.push(record);}
   if(slot.distance<collectibleShapeRules.recycleBehind||(slot.collected&&slot.vanish===0))slot.active=false;
  }
  if(this.slots.some(s=>!s.active)&&obstacles.reduce((n,o)=>n+o.generation,0)!==this.obstacleStamp)this.plan(obstacles);this.ensureTarget();return this.events;
 }
}
