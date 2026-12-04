import {BoxGeometry,CanvasTexture,Group,Mesh,RepeatWrapping,SRGBColorSpace} from 'three';
import {batch,box,paint,part} from './primitives.js';
export const shapesTrack=Object.freeze({laneCenters:[-4,0,4] as const,width:12,segmentLength:24,segments:11,playerZ:2});
export function createShapesTrack():Group {
 const root=new Group();root.name='shapes-track';
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const ctx=canvas.getContext('2d')!;ctx.fillStyle='#a69378';ctx.fillRect(0,0,256,256);let seed=123;for(let i=0;i<10000;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const x=(seed>>>16)%256;seed=(Math.imul(seed,1664525)+1013904223)>>>0;ctx.fillStyle=i%2?'#ffffff0a':'#080b1912';ctx.fillRect(x,(seed>>>16)%256,1,1);}const texture=new CanvasTexture(canvas);texture.colorSpace=SRGBColorSpace;texture.wrapS=texture.wrapT=RepeatWrapping;texture.repeat.set(3,6);
 const road=paint('#ffffff',.92);road.map=texture;const white=paint('#fff9ee'),blue=paint('#087be9',.4),paving=paint('#745443');
 for(let index=0;index<shapesTrack.segments;index++){
  const segment=new Group();segment.name='track-segment-'+index;const z=12-index*24;
  box(segment,[12,.1,24],[0,-.06,z-12],road,.02);
  for(const side of [-1,1]){
   box(segment,[.12,.022,24],[side*5.94,.084,z-12],white,.008);

   box(segment,[2.5,.23,24],[side*7.75,.02,z-12],paving,.035);
   for(let curb=0;curb<12;curb++)box(segment,[.65,.4,2],[side*6.35,.18,z-1-curb*2],curb%2?white:blue,.055);
  }
  for(const lane of shapesTrack.laneCenters){for(let sleeper=0;sleeper<16;sleeper++)part(segment,new BoxGeometry(2.15,.035,.22),paving,[lane,.028,z-.75-sleeper*1.5]);for(const side of [-1,1])part(segment,new BoxGeometry(.105,.055,24),white,[lane+side*.86,.052,z-12]);}
  batch(segment);root.add(segment);
 }
 root.traverse(object=>{if(object instanceof Mesh)object.castShadow=false;});
 return root;
}
