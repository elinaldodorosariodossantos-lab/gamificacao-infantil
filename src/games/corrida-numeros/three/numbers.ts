import { Color, Euler, Group, InstancedMesh, Matrix4, MeshBasicMaterial, MeshStandardMaterial, Quaternion, RingGeometry, Vector3 } from 'three';
import { numberGeometry } from './number-geometry.js';
import { numberRules,collectibleCount,type NumberSlot } from '../interaction/numbers.js';
import { obstacleRules } from '../interaction/obstacles.js';
import type { CircuitScroll } from './circuit-scroll.js';
export const numberColors=['#ffcd34','#ff65a7','#40dfbc','#b487ff','#55c9ff','#ff9a55','#bce65d','#e87de7','#78e7d2','#ffe26a']as const;
export class NumberView {
 readonly root=new Group();
 private readonly digits:InstancedMesh[]=[];
 private readonly cache:{generation:number;visible:boolean;point:Vector3;heading:number}[];
 private readonly counts=new Uint8Array(collectibleCount);
 private readonly matrix=new Matrix4();private readonly point=new Vector3();private readonly tangent=new Vector3();
 private readonly orientation=new Quaternion();private readonly euler=new Euler();private readonly scale=new Vector3();private readonly color=new Color();
 private readonly haloRotation=new Quaternion().setFromEuler(new Euler(-Math.PI/2,0,0));
 private readonly halo:InstancedMesh;
 constructor(capacity:number=numberRules.pool){
  this.cache=Array.from({length:capacity},()=>({generation:-1,visible:false,point:new Vector3(),heading:0}));this.halo=new InstancedMesh(new RingGeometry(.63,.83,32),new MeshBasicMaterial({color:'#79ffe1',transparent:true,opacity:.3,depthWrite:false}),capacity);
  this.root.name='number-collectible-pool';
  const face=new MeshStandardMaterial({color:'#ffffff',metalness:.2,roughness:.28,emissive:'#fff2c1',emissiveIntensity:.1});
  const edge=new MeshStandardMaterial({color:'#8294b2',metalness:.25,roughness:.36});
  for(let value=1;value<=collectibleCount;value++){
   const mesh=new InstancedMesh(numberGeometry(value),[face,edge],capacity);mesh.name='collectible-number-'+value;mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;
   for(let i=0;i<capacity;i++)mesh.setColorAt(i,this.color.set(numberColors[(value-1)%numberColors.length]));mesh.count=0;this.digits.push(mesh);this.root.add(mesh);
  }
  this.halo.count=0;this.halo.frustumCulled=false;this.halo.name='number-glow';this.root.add(this.halo);
 }
 sync(slots:readonly NumberSlot[],scroll:CircuitScroll,time:number):void {
  this.counts.fill(0);let halos=0;
  for(const slot of slots){
   const cache=this.cache[slot.id],visible=slot.distance<=numberRules.visibleAhead&&(slot.collected?slot.vanish>0:slot.distance>=-5);
   if(visible&&(cache.generation!==slot.generation||!cache.visible)){
    scroll.sampleAhead(slot.distance,obstacleRules.lanes[slot.lane+1],cache.point,this.tangent);cache.heading=Math.atan2(-this.tangent.x,-this.tangent.z);
   }
   cache.visible=visible;cache.generation=slot.generation;if(!visible)continue;
   const fade=slot.collected?slot.vanish/numberRules.vanishDuration:1;
   this.point.copy(cache.point);this.point.y+=1.45+.14*Math.sin(time*1.7+slot.phase)+(slot.collected?(1-fade)*.85:0);
   // Continuous gentle yaw keeps every numeral readable, including 10.
   this.euler.set(0,cache.heading+.32*Math.sin(time*.65+slot.phase)+(slot.collected?(1-fade)*.45:0),0);this.orientation.setFromEuler(this.euler);this.scale.setScalar(fade);
   this.matrix.compose(this.point,this.orientation,this.scale);
   const mesh=this.digits[slot.value-1];mesh.setMatrixAt(this.counts[slot.value-1]++,this.matrix);
   this.point.copy(cache.point);this.point.y+=.085;this.scale.setScalar(fade*(1+.08*Math.sin(time*2+slot.phase)));
   this.matrix.compose(this.point,this.haloRotation,this.scale);this.halo.setMatrixAt(halos++,this.matrix);
  }
  for(let i=0;i<collectibleCount;i++){this.digits[i].count=this.counts[i];this.digits[i].instanceMatrix.needsUpdate=true;}
  this.halo.count=halos;this.halo.instanceMatrix.needsUpdate=true;
 }
}
