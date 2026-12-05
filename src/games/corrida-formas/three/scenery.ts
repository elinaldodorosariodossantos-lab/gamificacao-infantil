import {addShapesSponsorBoards} from './sponsor-boards.js';
﻿import {CanvasTexture,CylinderGeometry,ExtrudeGeometry,Group,MeshStandardMaterial,Shape,SphereGeometry,SRGBColorSpace,TorusGeometry} from 'three';
import {batch,box,paint,part} from './primitives.js';
function billboard():MeshStandardMaterial {
 const c=document.createElement('canvas');c.width=1024;c.height=600;const x=c.getContext('2d')!,g=x.createLinearGradient(0,0,1024,600);g.addColorStop(0,'#1599ff');g.addColorStop(1,'#0753bc');x.fillStyle=g;x.fillRect(0,0,1024,600);
 x.fillStyle='#ff263e';x.strokeStyle='#ffb4a0';x.lineWidth=8;x.beginPath();x.arc(210,125,63,0,Math.PI*2);x.fill();x.stroke();x.fillStyle='#ffe02b';x.beginPath();x.moveTo(515,50);x.lineTo(443,186);x.lineTo(587,186);x.closePath();x.fill();x.stroke();x.fillStyle='#20c7f7';x.strokeStyle='#8af5ff';x.fillRect(741,60,123,123);x.strokeRect(741,60,123,123);
 x.textAlign='center';x.lineJoin='round';x.font='900 88px Trebuchet MS';x.strokeStyle='#062963';x.lineWidth=14;x.strokeText('Corrida das',512,325);x.fillStyle='#fff';x.fillText('Corrida das',512,325);x.font='900 170px Trebuchet MS';x.strokeText('Formas',512,500);x.fillStyle='#ffe13e';x.fillText('Formas',512,500);
 const map=new CanvasTexture(c);map.colorSpace=SRGBColorSpace;return new MeshStandardMaterial({map,roughness:.55,emissive:'#2276ab',emissiveIntensity:.15});
}
export function createShapesScenery(onReady:()=>void=()=>{}):Group {
 const root=new Group();root.name='colorful-city';const grass=paint('#8bda18'),leaf=paint('#56b520'),lightLeaf=paint('#83d927'),deepLeaf=paint('#309930'),bark=paint('#845030'),navy=paint('#163e69'),blue=paint('#087be9',.35),white=paint('#fff9ed'),yellow=paint('#ffc922',.35),orange=paint('#ff9b25'),pink=paint('#df75bc'),purple=paint('#8954c8'),cyan=paint('#40bef2'),glass=paint('#2089c1',.32),cream=paint('#ffe2a3'),stone=paint('#c3b4bd');
 box(root,[400,.2,240],[0,-.3,-111],grass,.01);
 for(const side of [-1,1]){
  // Yellow safety rails and blue/white curbs give the route a clear boundary.
  for(let i=0;i<30;i++){const z=9-i*8;box(root,[.2,1.05,.2],[side*8.7,.72,z],yellow,.08);for(const y of [.55,1.25])box(root,[.18,.18,8],[side*8.7,y,z-4],yellow,.08);}
  for(let i=0;i<16;i++){
   const z=3-i*15,x=side*(23+(i%2)*2),h=3.7+(i%3)*.4;
   part(root,new CylinderGeometry(.2,.35,h,9),bark,[x,h/2-.15,z]);
   for(const [dx,dy,dz,r]of [[0,0,0,1.8],[-1.1,-.25,.1,1.25],[1.1,-.2,-.2,1.4],[.2,.9,-.2,1.25],[-.3,.1,1,1.3]]){const crown=part(root,new SphereGeometry(r,14,10),i%2?leaf:lightLeaf,[x+dx,h+dy,z+dz]);crown.scale.y=.95;}
   for(let shrub=0;shrub<3;shrub++)part(root,new SphereGeometry(.6,10,7),shrub%2?leaf:deepLeaf,[side*(10+shrub*.65),.35,z-5]);
   if(i%3===0){const b=new Group();for(const dx of [-.65,.65]){box(b,[.16,.7,.65],[dx,.35,0],navy,.03);const support=box(b,[.14,1,.14],[dx,.9,.3],navy,.03);support.rotation.x=-.2;}for(let slat=0;slat<3;slat++){box(b,[1.9,.12,.16],[0,.7,-.25+slat*.2],orange,.03);box(b,[1.9,.16,.12],[0,.95+slat*.18,.39],orange,.03);}b.position.set(side*10.1,0,z-6);root.add(b);}
   if(i%3===1){const rock=part(root,new SphereGeometry(1,7,5),stone,[side*10.7,.4,z-7]);rock.scale.set(1.4,.65,.9);}
  }
  for(let i=0;i<16;i++){
   const z=-8-i*15,x=side*(13+(i%3)*1.2),h=6+(i%5)*2.3,facade=[orange,purple,pink,blue,cyan][i%5];
   box(root,[6,h,8],[x,h/2-.2,z],facade,.15);box(root,[6.5,.3,8.5],[x,h,z],cream,.08);
   for(const dx of [-1.6,0,1.6])for(let row=0;row<Math.floor(h/2);row++){box(root,[1.15,1.3,.08],[x+dx,1.3+row*2,z+4.05],navy,.025);box(root,[.85,1.05,.1],[x+dx,1.4+row*2,z+4.11],glass,.02);}
   // Storefronts face the running route.
   box(root,[.08,2.6,3.8],[x-side*3.05,1.35,z],glass,.04);box(root,[1.4,.22,5],[x-side*3.4,3,z],i%2?yellow:white,.06);
   for(const level of [3.5,h-1])box(root,[.12,.16,8.1],[x-side*3.1,level,z],cream,.03);
  }
  for(let i=0;i<10;i++){
   const z=-18-i*24,x=side*9.5;part(root,new CylinderGeometry(.1,.16,5.7,9),navy,[x,2.85,z]);box(root,[.8,.14,.14],[x-side*.28,5.5,z],navy,.06);box(root,[.55,.64,.5],[x-side*.58,5.15,z],yellow,.14);box(root,[.78,.15,.72],[x-side*.58,5.53,z],navy,.07);
   box(root,[1.05,2,.08],[x+side*.72,3.8,z],i%2?cyan:blue,.06);
  }
 }
 // Overhead power frames define the original urban tram corridor.
 for(let i=0;i<10;i++){const z=7-i*24;for(const side of [-1,1]){box(root,[.18,11.7,.18],[side*7.3,5.85,z],navy,.02);box(root,[.5,.14,.5],[side*7.3,.12,z],yellow,.03);}box(root,[14.8,.18,.2],[0,11.6,z],navy,.02);for(const lane of [-4,0,4])box(root,[.06,.5,.08],[lane,11.3,z],yellow,.01);}
 for(const lane of [-4,0,4])box(root,[.035,.035,240],[lane,11.05,-111],navy,.008);
 // A layered round gateway, decorative and recycled with the city.
 const gateZ=-38;for(const side of [-1,1]){box(root,[.65,6.6,.7],[side*6.6,3.3,gateZ],pink,.1);box(root,[1.1,.35,1.15],[side*6.6,.15,gateZ],blue,.09);}
 part(root,new TorusGeometry(6.6,.54,8,32,Math.PI),blue,[0,6.6,gateZ]);part(root,new TorusGeometry(6.08,.25,6,32,Math.PI),yellow,[0,6.6,gateZ+.02]);
 const starPath=new Shape();for(let i=0;i<10;i++){const angle=Math.PI/2+i*Math.PI/5,r=i%2?.45:1;const x=Math.cos(angle)*r,y=Math.sin(angle)*r;if(i===0)starPath.moveTo(x,y);else starPath.lineTo(x,y);}starPath.closePath();part(root,new ExtrudeGeometry(starPath,{depth:.22,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:2,steps:1}),yellow,[0,13.2,gateZ+.3]);
 for(const side of [-1,1]){box(root,[.12,2.2,.12],[side*6.6,11.15,gateZ],navy,.03);for(let row=0;row<3;row++)for(let col=0;col<4;col++)box(root,[.36,.36,.06],[side*(6.8+col*.36),11.6-row*.36,gateZ],(row+col)%2?white:navy,.004);}
 const signX=-10.3,signZ=-8;for(const dx of [-2.3,2.3])box(root,[.25,2.6,.28],[signX+dx,1.3,signZ],navy,.03);box(root,[7.8,4.85,.35],[signX,4.65,signZ],navy,.2);box(root,[7.35,4.4,.08],[signX,4.65,signZ+.21],billboard(),.06);
 for(let i=0;i<13;i++){const z=-35-i*15;for(let j=0;j<3;j++){const cloud=part(root,new SphereGeometry(2.1,12,8),white,[(i%2?-1:1)*(18+i*2)+j*2.2,18+(i%3)*3,z]);cloud.scale.y=.7;}}
 for(const [x,y,z,r]of [[-22,24,-55,3.4],[21,29,-110,3]]){for(let panel=0;panel<8;panel++){const balloon=part(root,new SphereGeometry(r,12,12,panel*Math.PI/4,Math.PI/4),[yellow,orange,cyan,pink][panel%4],[x,y,z]);balloon.scale.y=1.35;}box(root,[1.2,.7,1.2],[x,y-r*1.65,z],bark,.1);for(const side of [-1,1])box(root,[.04,1.25,.04],[x+side*.5,y-r*1.42,z],navy,.01);}
 addShapesSponsorBoards(root,onReady);batch(root);return root;
}
