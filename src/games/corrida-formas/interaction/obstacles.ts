import {tramRide,tramSurface} from '../route-rules.js';
import type {ShapesSupport} from './movement.js';
export type ShapesObstacleKind='low'|'overhead'|'block'|'ride';
export type ShapesLane=-1|0|1;
export const shapesObstacleRules=Object.freeze({pool:14,firstDistance:60,recycleBehind:-14,visibleAhead:240,minGap:24,reactionSeconds:1.45,playerHalfWidth:.36,playerHalfDepth:.3,hitCooldown:1.1});
export const shapesObstacleBoxes=Object.freeze({low:{halfWidth:1.18,halfDepth:.24,bottom:.12,top:.8},overhead:{halfWidth:1.19,halfDepth:.22,bottom:2,top:3.4},block:{halfWidth:1.3,halfDepth:2.5,bottom:.08,top:3.6},ride:{halfWidth:1.3,halfDepth:21,bottom:0,top:3.56}});
export interface ShapesObstacleSlot {id:number;generation:number;kind:ShapesObstacleKind;lane:ShapesLane;distance:number;hit:boolean;passed:boolean;flash:number}
export interface ShapesCollider {x:number;y:number;height:number}
export interface ShapesObstacleHit {id:number;generation:number;kind:ShapesObstacleKind;lane:ShapesLane}
export const shapesObstacleExtent=(kind:ShapesObstacleKind)=>shapesObstacleBoxes[kind].halfDepth;
export function shapesColliderHeight(duck:number):number {const d=Math.max(0,Math.min(1,duck)),angle=d*.7;return 2.85*(1-.55*d)*Math.cos(angle)+.45*Math.sin(angle);}
function intervalContact(from:ShapesCollider,to:ShapesCollider,before:number,after:number,laneX:number,width:number,depth:number,bottom:number,topFrom:number,topTo=topFrom):boolean {
 let enter=0,exit=1;const clip=(a:number,b:number,min:number,max:number)=>{const delta=b-a;if(Math.abs(delta)<1e-10)return a>=min&&a<=max;let first=(min-a)/delta,last=(max-a)/delta;if(first>last)[first,last]=[last,first];enter=Math.max(enter,first);exit=Math.min(exit,last);return enter<=exit;};
 return clip(before,after,-depth-shapesObstacleRules.playerHalfDepth,depth+shapesObstacleRules.playerHalfDepth)&&clip(from.x-laneX,to.x-laneX,-width-shapesObstacleRules.playerHalfWidth,width+shapesObstacleRules.playerHalfWidth)&&clip(from.y-topFrom,to.y-topTo,-Infinity,-.06)&&clip(from.y+from.height,to.y+to.height,bottom+.025,Infinity);
}
export function shapesObstacleContact(from:ShapesCollider,to:ShapesCollider,before:number,after:number,laneX:number,kind:ShapesObstacleKind,post=0):boolean {
 if(kind==='ride'){
  const surface=tramSurface(before),nextSurface=tramSurface(after);if((surface!==null||nextSurface!==null)&&Math.abs(from.x-laneX)<=1.1&&Math.abs(to.x-laneX)<=1.1&&from.y>=(surface??0)-.07&&to.y>=(nextSurface??0)-.07)return false;if(surface!==null&&from.y>=surface-.07&&to.y<=from.y&&Math.abs(to.x-laneX)>Math.abs(from.x-laneX)+1e-6)return false;
  const cuts=[0,1],delta=after-before;for(const boundary of [-21,-9,9,21]){const t=(boundary-before)/delta;if(t>0&&t<1)cuts.push(t);}cuts.sort((a,b)=>a-b);
  for(let i=1;i<cuts.length;i++){const a=cuts[i-1],b=cuts[i],da=before+delta*a,db=before+delta*b;if(Math.abs((da+db)/2)>tramRide.halfSpan)continue;const body=(t:number):ShapesCollider=>({x:from.x+(to.x-from.x)*t,y:from.y+(to.y-from.y)*t,height:from.height+(to.height-from.height)*t});if(intervalContact(body(a),body(b),da,db,laneX,1.3,21,0,tramSurface(da)??0,tramSurface(db)??0))return true;}return false;
 }
 const box=shapesObstacleBoxes[kind];return intervalContact(from,to,before,after,laneX+post*1.32,post?.1:box.halfWidth,box.halfDepth,post?0:box.bottom,post?3.4:box.top);
}
export class ShapesObstacleField {
 readonly slots:ShapesObstacleSlot[]=[];readonly hits:ShapesObstacleHit[]=[];impactRemaining=0;lastHit:ShapesObstacleHit|null=null;private cooldown=0;private bag:ShapesObstacleKind[]=[];private previousLane:ShapesLane=0;private repeated=0;
 constructor(private readonly random:()=>number=Math.random){let end=32;for(let id=0;id<shapesObstacleRules.pool;id++){const slot=this.make(id,0);slot.distance=end+this.gap(60/3.6)+shapesObstacleExtent(slot.kind);this.slots.push(slot);end=slot.distance+shapesObstacleExtent(slot.kind);}}
 private gap(speed:number):number{return Math.max(shapesObstacleRules.minGap,speed*shapesObstacleRules.reactionSeconds)+4+Math.max(0,Math.min(.999999,this.random()))*7;}
 private make(id:number,generation:number):ShapesObstacleSlot {
  if(!this.bag.length){this.bag=['low','overhead','block','ride'];for(let i=3;i>0;i--){const j=Math.min(i,Math.floor(Math.max(0,this.random())*(i+1)));[this.bag[i],this.bag[j]]=[this.bag[j],this.bag[i]];}}
  let lane=([-1,0,1] as const)[Math.min(2,Math.floor(Math.max(0,this.random())*3))];if(lane===this.previousLane&&this.repeated>=2)lane=lane===1?-1:(lane+1) as ShapesLane;this.repeated=lane===this.previousLane?this.repeated+1:1;this.previousLane=lane;
  return{id,generation,kind:this.bag.pop()!,lane,distance:0,hit:false,passed:false,flash:0};
 }
 supportAt(x:number,forward=0):ShapesSupport {for(const slot of this.slots){if(slot.kind!=='ride'||Math.abs(x-slot.lane*4)>1.1)continue;const height=tramSurface(slot.distance-forward);if(height!==null)return{height,id:slot.id+':'+slot.generation,entry:slot.distance>=tramRide.halfSpan&&slot.distance-forward<=tramRide.halfSpan};}return{height:0,id:null};}
 update(dt:number,metres:number,speed:number,from:ShapesCollider,to:ShapesCollider):readonly ShapesObstacleHit[] {
  this.hits.length=0;if(!Number.isFinite(dt)||!Number.isFinite(metres)||!Number.isFinite(speed)||dt<0||metres<0||speed<0)return this.hits;this.cooldown=Math.max(0,this.cooldown-dt);this.impactRemaining=Math.max(0,this.impactRemaining-dt);
  for(const slot of this.slots){const before=slot.distance;slot.distance-=metres;slot.flash=Math.max(0,slot.flash-dt);if(!slot.hit&&!slot.passed&&this.cooldown===0){const laneX=slot.lane*4,contact=shapesObstacleContact(from,to,before,slot.distance,laneX,slot.kind)||(slot.kind==='overhead'&&(shapesObstacleContact(from,to,before,slot.distance,laneX,slot.kind,-1)||shapesObstacleContact(from,to,before,slot.distance,laneX,slot.kind,1)));if(contact){slot.hit=true;slot.flash=.7;this.cooldown=shapesObstacleRules.hitCooldown;this.impactRemaining=.7;const hit={id:slot.id,generation:slot.generation,kind:slot.kind,lane:slot.lane};this.lastHit=hit;this.hits.push(hit);}}if(slot.distance< -shapesObstacleExtent(slot.kind)-.5)slot.passed=true;}
  for(let i=0;i<this.slots.length;i++)if(this.slots[i].distance<shapesObstacleRules.recycleBehind-shapesObstacleExtent(this.slots[i].kind)){const old=this.slots[i],end=Math.max(...this.slots.map(s=>s.distance+shapesObstacleExtent(s.kind))),slot=this.make(old.id,old.generation+1);slot.distance=end+this.gap(speed)+shapesObstacleExtent(slot.kind);this.slots[i]=slot;}
  return this.hits;
 }
}
