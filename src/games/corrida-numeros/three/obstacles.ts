import {createCar} from './car.js';
﻿import { CircleGeometry, Color, CylinderGeometry, MeshBasicMaterial, MeshPhysicalMaterial, RingGeometry, SphereGeometry, TorusGeometry, Euler, Group, InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three';
import { batch,box,paint,part } from './model.js';
import { obstacleKinds,obstacleRules,type ObstacleKind,type ObstacleRow } from '../interaction/obstacles.js';
import type { CircuitScroll } from './circuit-scroll.js';
function templates():Record<ObstacleKind,Group> {
 const orange=paint('#ff851a',.12,.36),white=paint('#fff5db',.12,.38),dark=paint('#18334e',.25,.5),blue=paint('#139cdd',.2,.32);
 const cone=new Group();
 box(cone,[1.05,.16,1.05],[0,.1,0],dark,.07);
 part(cone,new CylinderGeometry(.1,.43,1.25,16),orange,[0,.8,0]);
 part(cone,new CylinderGeometry(.228,.277,.2,16),white,[0,.85,0]);
 part(cone,new CylinderGeometry(.139,.181,.17,16),white,[0,1.2,0]);
 const barrier=new Group();
 for(const side of [-1,1]){box(barrier,[.45,.16,.9],[side*.72,.1,0],dark,.045);box(barrier,[.12,1.25,.14],[side*.72,.73,0],white,.035);}
 box(barrier,[2.1,.72,.25],[0,1.12,0],orange,.08);
 for(const x of [-.7,-.24,.24,.7]){const stripe=box(barrier,[.15,.65,.02],[x,1.12,.14],white,.01);stripe.rotation.z=-Math.PI/4;}
 const block=new Group();
 box(block,[1.55,1.42,1.55],[0,.75,0],blue,.14);
 box(block,[1.62,.13,1.62],[0,.12,0],dark,.05);box(block,[1.62,.1,1.62],[0,1.46,0],white,.04);
 const diamond=box(block,[.64,.64,.04],[0,.8,.8],orange,.05);diamond.rotation.z=Math.PI/4;
 const inset=box(block,[.34,.34,.025],[0,.8,.83],white,.035);inset.rotation.z=Math.PI/4;
 const sign=new Group();box(sign,[.8,.16,.8],[0,.1,0],dark,.04);box(sign,[.12,1.6,.12],[0,.9,0],white,.02);const face=box(sign,[1.15,1.15,.16],[0,1.8,0],orange,.09);face.rotation.z=Math.PI/4;box(sign,[.13,.52,.04],[0,1.86,.1],dark,.02);box(sign,[.14,.14,.04],[0,1.47,.1],dark,.02);
 const pothole=new Group();
 const rim=paint('#6e737d',.05,.9),wall=paint('#202837',0,.95),pit=new MeshBasicMaterial({color:'#030811',toneMapped:false}),warning=new MeshBasicMaterial({color:'#ffda28',toneMapped:false}),stripe=new MeshBasicMaterial({color:'#192232',toneMapped:false});
 part(pothole,new CylinderGeometry(1.1,1.12,.12,16),rim,[0,.075,0]);
 const pitFloor=part(pothole,new CircleGeometry(.94,24),pit,[0,.142,0]);pitFloor.rotation.x=-Math.PI/2;
 for(let i=0;i<12;i++){const edge=part(pothole,new RingGeometry(.94,1.105,2,1,i*Math.PI/6,Math.PI/6),i%2?stripe:warning,[0,.15,0]);edge.rotation.x=-Math.PI/2;}
 const inner=part(pothole,new RingGeometry(.59,.88,20),wall,[0,.153,0]);inner.rotation.x=-Math.PI/2;
 const center=part(pothole,new CircleGeometry(.61,20),pit,[0,.156,0]);center.rotation.x=-Math.PI/2;

 const tires=new Group(),rubber=paint('#202732',0,.9);
 for(const x of [-.44,.44])for(let row=0;row<2;row++){const tire=part(tires,new TorusGeometry(.37,.17,8,16),rubber,[x,.23+row*.43,0]);tire.rotation.x=-Math.PI/2;}
 for(const x of [-.44,.44]){const band=part(tires,new RingGeometry(.28,.48,16),warning,[x,.84,0]);band.rotation.x=-Math.PI/2;}
 const oil=new Group(),wet=new MeshPhysicalMaterial({color:'#121b30',metalness:.6,roughness:.17,clearcoat:1}),sheen=new MeshBasicMaterial({color:'#5e6291',toneMapped:false});
 const slick=part(oil,new CircleGeometry(1,18),wet,[0,.085,0]);slick.rotation.x=-Math.PI/2;slick.scale.set(1.02,1.17,1);
 for(const [x,z,r]of [[-.6,.45,.45],[.54,-.5,.43],[-.2,-.72,.42]]){const edge=part(oil,new CircleGeometry(r,10),wet,[x,.086,z]);edge.rotation.x=-Math.PI/2;}
 const shine=part(oil,new RingGeometry(.35,.39,16,1,.1,Math.PI*1.25),sheen,[0,.092,0]);shine.rotation.x=-Math.PI/2;shine.scale.set(1.5,1,1);
 for(const x of [-.75,.75]){const marker=box(oil,[.14,.025,.5],[x,.1,0],warning);marker.rotation.y=.4;}
 const roadwork=new Group();for(const x of [-.72,.72]){for(const side of [-1,1]){const leg=box(roadwork,[.16,1.25,.16],[x,.62,side*.34],white);leg.rotation.x=side*.35;}box(roadwork,[.55,.12,1.1],[x,.08,0],dark);const lamp=part(roadwork,new SphereGeometry(.16,10,6),warning,[x,1.67,0]);lamp.name='warning-lamp';}
 box(roadwork,[2.02,.64,.2],[0,1.12,0],orange,.04);for(const x of [-.65,-.22,.22,.65]){const stripe=box(roadwork,[.14,.58,.025],[x,1.12,.116],white);stripe.rotation.z=-.5;}
 const car=createCar('#ffbc24');batch(car);for(const child of [...car.children])if(child instanceof Group)car.remove(child);
 for(const model of [cone,barrier,block,sign,pothole,tires,oil,roadwork])batch(model);
 return{cone,barrier,block,sign,pothole,tires,oil,roadwork,car};
}
/** Fixed instanced pools, packed to draw only visible objects. */
export class ObstacleView {
 readonly root=new Group();
 private readonly meshes:Record<ObstacleKind,InstancedMesh[]>=Object.fromEntries(obstacleKinds.map(kind=>[kind,[] as InstancedMesh[]])) as Record<ObstacleKind,InstancedMesh[]>;
 private readonly cache=Array.from({length:obstacleRules.rows*2},()=>({generation:-1,visible:false,matrix:new Matrix4()}));
 private readonly counts:Record<ObstacleKind,number>=Object.fromEntries(obstacleKinds.map(kind=>[kind,0])) as Record<ObstacleKind,number>;
 private readonly point=new Vector3();private readonly tangent=new Vector3();
 private readonly orientation=new Quaternion();private readonly euler=new Euler();private readonly scale=new Vector3(1,1,1);private readonly color=new Color();
 constructor(){
  this.root.name='race-obstacle-pool';const models=templates();
  for(const kind of obstacleKinds){
   for(const source of models[kind].children){
    const mesh=source as import('three').Mesh;
    const instances=new InstancedMesh(mesh.geometry,mesh.material,obstacleRules.rows*2);instances.name='obstacles-'+kind;instances.castShadow=true;instances.receiveShadow=true;instances.frustumCulled=false;
    for(let i=0;i<instances.count;i++)instances.setColorAt(i,this.color.set('#ffffff'));
    instances.count=0;this.meshes[kind].push(instances);this.root.add(instances);
   }
  }
 }
 sync(rows:readonly ObstacleRow[],scroll:CircuitScroll):void {
  for(const kind of obstacleKinds)this.counts[kind]=0;
  for(const row of rows)for(let slot=0;slot<row.lanes.length;slot++){
   const cache=this.cache[row.id*2+slot],kind=row.kinds[slot];
   const visible=row.distance<=obstacleRules.visibleAhead&&row.distance>=obstacleRules.despawnBehind;
   if(visible&&(kind==='car'||cache.generation!==row.generation||!cache.visible)){
    scroll.sampleAhead(row.distance,obstacleRules.lanes[row.lanes[slot]+1],this.point,this.tangent);
    this.euler.set(0,Math.atan2(-this.tangent.x,-this.tangent.z)+(kind==='car'?Math.PI:0),0);this.orientation.setFromEuler(this.euler);
    cache.matrix.compose(this.point,this.orientation,this.scale);
   }
   cache.generation=row.generation;cache.visible=visible;
   if(!visible)continue;
   const packed=this.counts[kind]++,flashing=row.hitSlot===slot&&row.flash>0;
   this.color.setRGB(1,flashing?.45:1,flashing?.2:1);
   for(const mesh of this.meshes[kind]){mesh.setMatrixAt(packed,cache.matrix);mesh.setColorAt(packed,this.color);}
  }
  for(const kind of obstacleKinds)for(const mesh of this.meshes[kind]){mesh.count=this.counts[kind];mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor!.needsUpdate=true;}
 }
}
