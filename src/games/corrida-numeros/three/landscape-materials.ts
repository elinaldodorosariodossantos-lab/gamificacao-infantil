import {CanvasTexture,MeshStandardMaterial,RepeatWrapping,SRGBColorSpace} from 'three';
// Local deterministic noise never consumes the gameplay random sequence.
function noise(seed:number):()=>number{return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
export function landscapeGrass():MeshStandardMaterial{
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512;const ctx=canvas.getContext('2d')!,random=noise(8719);
 ctx.fillStyle='#4d8b1b';ctx.fillRect(0,0,512,512);
 // Wrapped marks keep the tile seamless, including its bump detail.
 for(let i=0;i<23000;i++){const x=random()*512,y=random()*512,length=1+random()*6;ctx.strokeStyle=['#6ba331','#39761a','#83af35','#548d23'][i%4];ctx.lineWidth=.5+random()*.6;for(const ox of [0,...(x<length+2?[512]:x>510-length?[-512]:[])])for(const oy of [0,...(y<length+2?[512]:y>510?[-512]:[])]){ctx.beginPath();ctx.moveTo(x+ox,y+oy);ctx.lineTo(x+ox+length*.35,y+oy-length);ctx.stroke();}}
 const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace;map.wrapS=map.wrapT=RepeatWrapping;map.repeat.set(100,100);map.anisotropy=4;
 const bump=new CanvasTexture(canvas);bump.wrapS=bump.wrapT=RepeatWrapping;bump.repeat.copy(map.repeat);
 return new MeshStandardMaterial({map,bumpMap:bump,bumpScale:.035,color:'#ffffff',roughness:.96});
}
export function landscapeBark():MeshStandardMaterial{
 const canvas=document.createElement('canvas');canvas.width=128;canvas.height=256;const ctx=canvas.getContext('2d')!,random=noise(237);
 ctx.fillStyle='#835632';ctx.fillRect(0,0,128,256);for(let i=0;i<110;i++){const x=random()*128;ctx.strokeStyle=i%3?'#70472c':'#ad7948';ctx.lineWidth=.5+random()*2;ctx.beginPath();ctx.moveTo(x,0);for(let y=0;y<=256;y+=16)ctx.lineTo(x+Math.sin(y*.035+i)*2,y);ctx.stroke();}
 const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace;map.wrapS=map.wrapT=RepeatWrapping;return new MeshStandardMaterial({map,roughness:.94});
}
export function landscapeShadow():CanvasTexture{
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64;const ctx=canvas.getContext('2d')!,gradient=ctx.createRadialGradient(32,32,3,32,32,32);gradient.addColorStop(0,'rgba(18,43,12,.45)');gradient.addColorStop(.5,'rgba(18,43,12,.25)');gradient.addColorStop(1,'rgba(18,43,12,0)');ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64);return new CanvasTexture(canvas);
}
