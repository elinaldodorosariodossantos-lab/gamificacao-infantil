import { CylinderGeometry, Group, MeshPhysicalMaterial, SphereGeometry, TorusGeometry } from 'three';
import { batch,box,paint,part } from './model.js';
export function createCar(color='#087ef5'):Group {
 const car=new Group();car.name='aurora-racer';
 const wheels:Group[]=[];
 const blue=new MeshPhysicalMaterial({color,metalness:.38,roughness:.25,clearcoat:1,clearcoatRoughness:.18});
 const orange=paint('#ff9d16',.2,.3),white=paint('#f5f6df',.15,.3),dark=paint('#10243b',.35,.45),rubber=paint('#19202c',0,.95),glass=new MeshPhysicalMaterial({color:'#113d59',metalness:.5,roughness:.16,clearcoat:1}),metal=paint('#adcfdd',.75,.25),red=paint('#ff3c4b',.2,.25);
 box(car,[2.35,.48,4.5],[0,.7,0],blue,.22);box(car,[2.14,.42,3.55],[0,1,0],blue,.2);
 box(car,[1.72,.55,1.7],[0,1.4,.1],glass,.23);box(car,[1.65,.13,1.3],[0,1.72,.15],blue,.065);
 box(car,[2.03,.24,1.2],[0,1.05,-1.45],blue,.13);box(car,[2.02,.22,.85],[0,1.06,1.64],blue,.1);
 for(const x of [-.23,.23]){box(car,[.18,.018,1.05],[x,1.18,-1.47],white,.005);box(car,[.18,.018,1.15],[x,1.792,.15],white,.005);box(car,[.18,.018,.7],[x,1.18,1.67],white,.005);}
 for(const side of [-1,1]){
  box(car,[.12,.22,3.5],[side*1.17,.54,0],orange,.04);
  box(car,[.32,.18,.45],[side*1.04,1.4,-.4],blue,.06);
  for(const z of [-1.42,1.35]){
   const spin=new Group();spin.name='wheel-spin-'+side+'-'+z;
   const tire=part(spin,new CylinderGeometry(.56,.56,.39,24),rubber,[0,0,0]);tire.rotation.z=Math.PI/2;
   const rim=part(spin,new CylinderGeometry(.36,.36,.405,20),metal,[0,0,0]);rim.rotation.z=Math.PI/2;
   const hub=part(spin,new CylinderGeometry(.17,.17,.42,12),orange,[0,0,0]);hub.rotation.z=Math.PI/2;
   const edge=part(spin,new TorusGeometry(.435,.035,6,24),dark,[side*.21,0,0]);edge.rotation.y=Math.PI/2;
   for(let i=0;i<5;i++){const spoke=box(spin,[.025,.065,.62],[side*.214,0,0],dark,.01);spoke.rotation.x=i*Math.PI/5;}
   batch(spin);const pivot=new Group();pivot.name=(z<0?'front-steer-':'rear-wheel-')+side;pivot.position.set(side*1.13,.57,z);pivot.add(spin);wheels.push(pivot);
   const fender=part(car,new TorusGeometry(.6,.1,6,20,Math.PI),blue,[side*1.12,.6,z]);fender.rotation.y=Math.PI/2;
  }
  box(car,[.12,.48,.14],[side*.8,1.4,1.9],dark,.025);
  box(car,[.68,.12,.08],[side*.65,.91,2.26],red,.035);
  box(car,[.63,.13,.07],[side*.65,.94,-2.27],white,.03);
  part(car,new SphereGeometry(.065,8,6),orange,[side*.98,.91,2.27]);
  const exhaust=part(car,new CylinderGeometry(.11,.13,.25,12),metal,[side*.63,.46,2.22]);exhaust.rotation.x=Math.PI/2;
 }
 box(car,[2.65,.12,.48],[0,1.69,1.95],dark,.05);box(car,[2.67,.045,.1],[0,1.78,2.06],orange,.02);
 box(car,[1.75,.22,.1],[0,.55,2.28],dark,.035);for(const x of [-.45,0,.45])box(car,[.04,.19,.28],[x,.41,2.19],dark,.01);
 for(let i=0;i<4;i++)box(car,[.72,.025,.045],[0,1.19,1.4+i*.1],dark,.01);
 box(car,[.45,.13,.018],[0,.91,2.31],orange,.02);
 batch(car);const body=new Group();body.name='car-body';for(const child of [...car.children])body.add(child);car.add(body,...wheels);return car;
}

export interface CarAnimationRig {body:Group;front:Group[];wheels:Group[]}
export function carRig(car:Group):CarAnimationRig {const front:Group[]=[],wheels:Group[]=[];car.traverse(o=>{if(o instanceof Group&&o.name.startsWith('front-steer-'))front.push(o);if(o instanceof Group&&o.name.startsWith('wheel-spin-'))wheels.push(o);});return{body:car.getObjectByName('car-body') as Group,front,wheels};}
