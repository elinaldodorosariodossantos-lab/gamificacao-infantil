import {landscapeGrass} from './landscape-materials.js';
import {addRoadsideGarden} from './roadside-garden.js';
import {addSponsorBoards} from './sponsor-boards.js';
﻿import {BackSide,CanvasTexture,CircleGeometry,CylinderGeometry,Group,Mesh,MeshBasicMaterial,MeshStandardMaterial,SphereGeometry,SRGBColorSpace,Vector3} from 'three';
import {batch,box,paint,part} from './model.js';
import {trackPath} from './track.js';
import {addBalloon,addControlTower,addFencePanel,addGrandstand,addTireStack,fenceMaterial} from './scenery-props.js';
export function createEnvironment():Group{
 const root=new Group();root.name='turbo-landscape';const grass=landscapeGrass(),leaf=paint('#61b523'),lime=paint('#a1dc36'),trunk=paint('#8c6435'),steel=paint('#7e9eae',.45,.5),white=paint('#f7f1df'),red=paint('#e84232'),rubber=paint('#242932'),wire=fenceMaterial();
 box(root,[650,.25,650],[20,-.18,-20],grass);
 const finishGarden=addRoadsideGarden(root);
 const point=new Vector3(),tangent=new Vector3();
 const fenceCount=Math.ceil(trackPath.getLength()/4.5);for(let i=0;i<fenceCount;i++){trackPath.getPointAt(i/fenceCount,point);trackPath.getTangentAt(i/fenceCount,tangent);const angle=Math.atan2(tangent.x,tangent.z);for(const side of [-1,1]){const offset=side*9.4;addFencePanel(root,point.x-tangent.z*offset,point.z+tangent.x*offset,angle,steel,wire);}}
 for(const side of [-1,1])for(let i=0;i<6;i++)addTireStack(root,side*(8.4+(i%2)*.9),-3-i*.95,[red,white,rubber][i%3],rubber,3+(i%2));
 for(let i=0;i<30;i++){trackPath.getPointAt((i+.5)/30,point);trackPath.getTangentAt((i+.5)/30,tangent);const side=i%2?-1:1;addTireStack(root,point.x-tangent.z*side*8.7,point.z+tangent.x*side*8.7,[red,white,rubber][i%3],rubber,2);}
 addGrandstand(root);addControlTower(root);addBalloon(root);addSponsorBoards(root);
 // Distant skyline, safely beyond the road and playable corridor.
 const buildings=[paint('#77bde2'),paint('#94b5df'),paint('#a2cde9')],window=paint('#d6f4ff');for(let i=0;i<14;i++){const x=-58+i*12,z=-225-Math.sin(i)*12,h=10+(i%4)*4;box(root,[7,h,7],[x,h/2,z],buildings[i%3],.15);for(let row=0;row<4;row++)for(let col=0;col<3;col++)box(root,[.65,1.2,.03],[x-2+col*2,2+row*(h-3)/4,z+3.52],window);}
 // Four simple clouds per cluster keep their silhouettes rounded at low cost.
 const cloud=paint('#fffef1');for(let i=0;i<11;i++)for(let puff=0;puff<3;puff++){const mesh=part(root,new SphereGeometry(1,10,7),cloud,[-95+i*24+(puff-1)*3,27+(i%3)*4+(puff===1?1.5:0),-110-(i%3)*19]);mesh.scale.set(4+(puff===1?1.5:0),2.5+(puff===1?1:0),3.1);}
 batch(root);root.traverse(object=>{if(object instanceof Mesh)object.castShadow=false;});finishGarden();
 // Sky is kept outside the static geometry bake so it never casts shadows.
 const skyCanvas=document.createElement('canvas');skyCanvas.width=8;skyCanvas.height=512;const ctx=skyCanvas.getContext('2d')!,gradient=ctx.createLinearGradient(0,0,0,512);gradient.addColorStop(0,'#0489f7');gradient.addColorStop(.55,'#4dc2ff');gradient.addColorStop(1,'#d7f3ff');ctx.fillStyle=gradient;ctx.fillRect(0,0,8,512);const skyTexture=new CanvasTexture(skyCanvas);skyTexture.colorSpace=SRGBColorSpace;const sky=new Mesh(new SphereGeometry(600,24,16),new MeshBasicMaterial({map:skyTexture,side:BackSide,fog:false,depthWrite:false,toneMapped:false}));sky.position.set(25,0,-25);sky.renderOrder=-2;root.add(sky);const sun=new Mesh(new SphereGeometry(4,16,10),new MeshBasicMaterial({color:'#fff299',fog:false,toneMapped:false}));sun.position.set(-35,18,-95);root.add(sun);
 return root;
}
