import {CanvasTexture,MeshBasicMaterial,SRGBColorSpace} from 'three';
/** One shared texture per logo; contain-fit preserves the original artwork. */
export function stadiumAdvertisingMaterial(url:string,onReady:()=>void):MeshBasicMaterial {
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=256;const ctx=canvas.getContext('2d')!;ctx.fillStyle='#ffffff';ctx.fillRect(0,0,1024,256);
 const texture=new CanvasTexture(canvas);texture.colorSpace=SRGBColorSpace;const material=new MeshBasicMaterial({map:texture,toneMapped:false});material.name='stadium-ad-'+url.split('/').pop();material.userData.loaded=false;
 const image=new Image();let disposed=false;material.addEventListener('dispose',()=>{disposed=true;image.onload=null;image.onerror=null;});
 image.onload=()=>{if(disposed)return;const scale=Math.min(960/image.naturalWidth,216/image.naturalHeight),width=image.naturalWidth*scale,height=image.naturalHeight*scale;ctx.drawImage(image,(1024-width)/2,(256-height)/2,width,height);texture.needsUpdate=true;material.userData.loaded=true;onReady();};image.onerror=()=>{if(!disposed)material.userData.loaded=false;};image.src=new URL(url,document.baseURI).href;
 return material;
}
