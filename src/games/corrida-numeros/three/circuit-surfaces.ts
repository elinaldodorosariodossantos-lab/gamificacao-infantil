import {CanvasTexture,RepeatWrapping,SRGBColorSpace} from 'three';
export function surfaceTexture(kind:'asphalt'|'grass'):CanvasTexture{
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512;const ctx=canvas.getContext('2d')!;ctx.fillStyle=kind==='asphalt'?'#454653':'#63b62c';ctx.fillRect(0,0,512,512);let seed=7183;const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<26000;i++){const x=random()*512,y=random()*512;ctx.fillStyle=kind==='asphalt'?(random()>.5?'rgba(211,215,223,.09)':'rgba(9,16,32,.12)'):(random()>.45?'rgba(208,240,78,.24)':'rgba(21,103,22,.2)');ctx.fillRect(x,y,kind==='asphalt'?1:1.1,kind==='asphalt'?1:2+random()*3);}
 const texture=new CanvasTexture(canvas);texture.colorSpace=SRGBColorSpace;texture.wrapS=texture.wrapT=RepeatWrapping;texture.anisotropy=4;return texture;
}
/** Local PNG on a dark board, fitted without stretching or cropping the logo. */
function sponsorTexture(width:number,height:number,brand:'SEMED'|'FLITEC'):CanvasTexture {
 const asset=brand==='SEMED'?'./assets/logo-semed.png':'./assets/LOGO-FLITEC-2026.png';
 const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;const x=canvas.getContext('2d')!;
 const paint=()=>{const g=x.createLinearGradient(0,0,0,height);g.addColorStop(0,brand==='FLITEC'?'#ffffff':'#153c68');g.addColorStop(1,brand==='FLITEC'?'#e4f3ff':'#081e39');x.fillStyle=g;x.fillRect(0,0,width,height);const edge=Math.max(3,height*.025);x.strokeStyle='#84d4ee';x.lineWidth=edge;x.strokeRect(edge/2,edge/2,width-edge,height-edge);};paint();
 const texture=new CanvasTexture(canvas);texture.colorSpace=SRGBColorSpace;texture.anisotropy=4;texture.userData.brand=brand;texture.userData.asset=asset;texture.userData.ready=false;
 const image=new Image();let disposed=false;texture.addEventListener('dispose',()=>{disposed=true;image.onload=null;image.onerror=null;});
 image.onload=()=>{if(disposed)return;paint();const padding=Math.max(12,height*.09),scale=Math.min((width-padding*2)/image.naturalWidth,(height-padding*2)/image.naturalHeight),w=image.naturalWidth*scale,h=image.naturalHeight*scale;x.drawImage(image,(width-w)/2,(height-h)/2,w,h);texture.userData.ready=true;texture.needsUpdate=true;};image.onerror=()=>{if(!disposed)texture.userData.failed=true;};image.src=asset;return texture;
}
export function gantryTexture():CanvasTexture{return sponsorTexture(2048,177,'SEMED');}
export function billboardTexture():CanvasTexture{return sponsorTexture(1024,469,'FLITEC');}
