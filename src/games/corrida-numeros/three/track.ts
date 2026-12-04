import {surfaceTexture,gantryTexture} from './circuit-surfaces.js';
import { BufferGeometry, CatmullRomCurve3, Float32BufferAttribute, Group, Mesh, MeshStandardMaterial, Vector3 } from 'three';
import { batch,box,label,paint,part } from './model.js';
// Reserved road-space for future systems; no obstacles or collectibles are created here.
export const roadSpace=Object.freeze({laneWidth:3.4,lanes:3,startZ:0,forward:new Vector3(0,0,-1)});
export const trackPath=new CatmullRomCurve3([[0,0,55],[0,0,20],[0,0,-20],[0,0,-55],[15,0,-110],[55,0,-160],[115,0,-160],[165,0,-125],[195,0,-70],[180,0,-15],[145,0,20],[170,0,65],[140,0,115],[80,0,135],[30,0,105]].map(p=>new Vector3(...p)),true,'centripetal');
function ribbon(left:number,right:number,y:number):BufferGeometry {const positions:number[]=[],count=Math.ceil(trackPath.getLength()/1.4);for(let i=0;i<count;i++){const edge=(t:number,w:number)=>{const p=trackPath.getPointAt(t),d=trackPath.getTangentAt(t);return [p.x+d.z*w,y,p.z-d.x*w];};const a=edge(i/count,left),b=edge(i/count,right),c=edge((i+1)/count,left),d=edge((i+1)/count,right);positions.push(...a,...c,...b,...b,...c,...d);}const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(positions,3));g.setAttribute('uv',new Float32BufferAttribute(positions.flatMap((v,i)=>i%3===0?[v/8,positions[i+2]/8]:[]),2));g.computeVertexNormals();return g;}
export function createTrack():Group {const root=new Group();root.name='circuit';const asphalt=new MeshStandardMaterial({map:surfaceTexture('asphalt'),roughness:.96}),white=paint('#fffaf0'),orange=paint('#f24538'),blue=paint('#788eac',.45,.4);
 part(root,ribbon(-6,6,.025),asphalt);for(const side of [-1,1]){part(root,ribbon(side<0?-6.25:6,side<0?-6:6.25,.04),white);part(root,ribbon(side<0?-7:6.3,side<0?-6.3:7,.035),white);}
 const curbCount=Math.ceil(trackPath.getLength()/2.5);for(let i=0;i<curbCount;i++){const t=i/curbCount,p=trackPath.getPointAt(t),d=trackPath.getTangentAt(t);for(const w of [-7.4,7.4]){const curb=box(root,[.65,.12,trackPath.getLength()/curbCount+.08],[p.x+d.z*w,.08,p.z-d.x*w],i%2?white:orange);curb.rotation.y=Math.atan2(d.x,d.z);}}
 const dashCount=Math.ceil(trackPath.getLength()/4.4);for(let i=0;i<dashCount;i++){const t=i/dashCount,p=trackPath.getPointAt(t),d=trackPath.getTangentAt(t);for(const w of [-1.9,1.9]){const dash=box(root,[.1,.016,1.5],[p.x+d.z*w,.05,p.z-d.x*w],white);dash.rotation.y=Math.atan2(d.x,d.z);}}
 for(let row=0;row<3;row++)for(let col=0;col<16;col++)box(root,[.75,.018,.55],[-5.625+col*.75,.065,-5-row*.55],(row+col)%2?white:asphalt);
 for(const side of [-1,1]){box(root,[.24,7,.32],[side*7.7,3.5,-12],blue,.04);box(root,[.9,.18,1.1],[side*7.7,.1,-12],orange,.04);}
 box(root,[16.1,1.45,.38],[0,6.4,-12],blue,.1);
 const sign=new MeshStandardMaterial({map:gantryTexture(),roughness:.6});box(root,[15.65,1.35,.025],[0,6.4,-11.78],sign);
 for(let i=0;i<5;i++)box(root,[.2,.2,.18],[-.8+i*.4,5.52,-11.8],paint('#59f39a'),.06);
 batch(root);root.traverse(object=>{if(object instanceof Mesh&&[asphalt,white,orange].includes(object.material as MeshStandardMaterial))object.castShadow=false;});return root;}
