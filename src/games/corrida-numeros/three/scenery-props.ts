import {CanvasTexture,CylinderGeometry,DoubleSide,Float32BufferAttribute,Group,MeshBasicMaterial,MeshStandardMaterial,SphereGeometry,SRGBColorSpace,TorusGeometry} from 'three';
import {box,paint,part} from './model.js';
import {billboardTexture} from './circuit-surfaces.js';
export function addGrandstand(root:Group):void{
 const concrete=paint('#dfebec'),steel=paint('#7f9db7',.5,.4),blue=paint('#148cde'),yellow=paint('#ffc52a'),red=paint('#f25b4e'),purple=paint('#9064d9'),green=paint('#69c936');const shirts=[blue,yellow,red,purple,green,paint('#f8f2da')],skins=[paint('#f5b878'),paint('#c78c59'),paint('#8d593c')];
 for(let row=0;row<5;row++){const x=-12.8-row*1.7,y=.65+row*.72;box(root,[1.75,y*2,37],[x,y,-26],concrete);for(let seat=0;seat<24;seat++){const z=-8.5-seat*1.5;box(root,[1.2,.16,1.12],[x,y*2+.08,z],(row+seat)%3?blue:yellow);part(root,new CylinderGeometry(.2,.26,.65,7),shirts[(seat+row*2)%shirts.length],[x,y*2+.55,z]);part(root,new SphereGeometry(.25,8,6),skins[(seat+row)%3],[x,y*2+1.1,z]);}}
 for(const z of [-7,-26,-45])for(const x of [-11.7,-22.5])box(root,[.25,9.5,.25],[x,4.75,z],steel);
 box(root,[13,.35,42],[-17.2,9.5,-26],blue,.08);box(root,[13.2,.36,.35],[-17.2,9.7,-4.9],yellow,.05);box(root,[.18,.25,39],[-11.7,2.3,-26],steel);
 const lens=new MeshBasicMaterial({color:'#fff2ac'});for(let i=0;i<9;i++){box(root,[.35,.7,.75],[-12,10.15,-8-i*4.3],steel,.03);const light=part(root,new CylinderGeometry(.28,.28,.15,12),lens,[-11.75,10.2,-8-i*4.3]);light.rotation.z=Math.PI/2;}
}
export function addControlTower(root:Group):void{
 const cream=paint('#fff1d5'),yellow=paint('#fbc02c'),steel=paint('#7495b9',.5,.35),glass=paint('#269dd0',.45,.2),black=paint('#183144'),white=paint('#fffbea');const x=15,z=-42;
 box(root,[6.1,1.3,6.1],[x,.65,z],steel,.12);box(root,[5.3,7.1,5.3],[x,4.65,z],cream,.06);for(const y of [2.3,5.5]){box(root,[5.55,.65,5.55],[x,y,z],yellow,.04);box(root,[4.5,1.9,.08],[x,y+1.35,z+2.69],glass,.03);for(const a of [-1.45,0,1.45])box(root,[.12,1.9,.12],[x+a,y+1.35,z+2.76],cream);}
 for(let i=0;i<8;i++)for(let row=0;row<2;row++){box(root,[.7,.65,.04],[x-2.45+i*.7,7.9+row*.65,z+2.69],(i+row)%2?white:black);box(root,[.04,.65,.7],[x-2.69,7.9+row*.65,z-2.45+i*.7],(i+row)%2?black:white);}
 box(root,[6.9,.6,6.9],[x,9.2,z],yellow,.08);box(root,[6,2.4,6],[x,10.65,z],glass,.15);for(const dx of [-2.95,0,2.95])for(const dz of [-2.95,2.95])box(root,[.19,2.7,.19],[x+dx,10.6,z+dz],cream);box(root,[7.2,.5,7.2],[x,12.1,z],paint('#b88378'),.1);
 const signMaterial=new MeshStandardMaterial({map:billboardTexture(),roughness:.65});for(const dx of [-2.5,2.5])box(root,[.18,3.3,.2],[18.5+dx,1.65,-32],steel);const board=box(root,[8.6,4.1,.25],[18.5,5.1,-32],steel,.08);const face=box(root,[8.3,3.8,.035],[18.5,5.1,-31.84],signMaterial);board.rotation.y=face.rotation.y=-.15;
}
export function addBalloon(root:Group):void{
 const geometry=new SphereGeometry(2.6,24,16),position=geometry.getAttribute('position'),colors:number[]=[];for(let i=0;i<position.count;i++){const a=Math.atan2(position.getX(i),position.getZ(i));const red=(Math.floor((a+Math.PI)/(Math.PI/4))%2)===0;colors.push(red?.94:.99,red?.1:.96,red?.23:.87);}geometry.setAttribute('color',new Float32BufferAttribute(colors,3));const balloon=part(root,geometry,new MeshStandardMaterial({vertexColors:true,roughness:.45}),[35,21,-85]);balloon.scale.y=1.35;const rope=paint('#af9b72');for(const a of [-1,1])box(root,[.04,2,.04],[35+a*.55,17.1,-85],rope);box(root,[1.1,.8,1.1],[35,16,-85],paint('#d49b4c'),.08);
}
export function addTireStack(root:Group,x:number,z:number,color:ReturnType<typeof paint>,rubber:ReturnType<typeof paint>,height=3):void{
 for(let i=0;i<height;i++){const y=.24+i*.43;const tire=part(root,new TorusGeometry(.57,.22,8,20),color,[x,y,z]);tire.rotation.x=Math.PI/2;if(i===height-1){const hole=part(root,new CylinderGeometry(.35,.35,.08,12),rubber,[x,y-.05,z]);hole.receiveShadow=true;}}
}
export function addFencePanel(root:Group,x:number,z:number,angle:number,steel:ReturnType<typeof paint>,_wire:MeshStandardMaterial):void{
 const fence=new Group();fence.position.set(x,0,z);fence.rotation.y=angle;part(fence,new CylinderGeometry(.085,.085,1.95,8),steel,[0,.975,0]);box(fence,[.3,.1,.3],[0,.05,0],steel);for(const y of [.40,.95,1.50]){const rail=part(fence,new CylinderGeometry(.065,.065,4.6,8),steel,[0,y,2.3]);rail.rotation.x=Math.PI/2;}root.add(fence);
}
export function fenceMaterial():MeshStandardMaterial{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d')!;x.strokeStyle='#738896';x.lineWidth=3;for(let i=-128;i<256;i+=32){x.beginPath();x.moveTo(i,0);x.lineTo(i+128,128);x.moveTo(i,0);x.lineTo(i-128,128);x.stroke();}const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;return new MeshStandardMaterial({map:t,transparent:true,alphaTest:.4,side:DoubleSide,roughness:.8,depthWrite:true});}
