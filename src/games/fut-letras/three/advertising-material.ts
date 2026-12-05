import {CanvasTexture,MeshBasicMaterial,SRGBColorSpace} from 'three';
/** Shared, high-resolution official artwork; contrast follows each brand's actual colors. */
export function stadiumAdvertisingMaterial(url:string,onReady:()=>void,maxAnisotropy=4):MeshBasicMaterial {
 const canvas=document.createElement('canvas');canvas.width=1536;canvas.height=448;const ctx=canvas.getContext('2d')!,dark=/semed/i.test(url);
 const background=()=>{const gradient=ctx.createLinearGradient(0,0,0,448);gradient.addColorStop(0,dark?'#183e64':'#ffffff');gradient.addColorStop(1,dark?'#081d36':'#edf5fb');ctx.fillStyle=gradient;ctx.fillRect(0,0,1536,448);};background();
 const texture=new CanvasTexture(canvas);texture.colorSpace=SRGBColorSpace;texture.anisotropy=Math.min(8,Math.max(1,maxAnisotropy));const material=new MeshBasicMaterial({map:texture,toneMapped:false});material.name='stadium-ad-'+url.split('/').pop();material.userData.loaded=false;material.userData.brand=dark?'SEMED':'FLITEC';
 const image=new Image();let disposed=false;material.addEventListener('dispose',()=>{disposed=true;image.onload=null;image.onerror=null;});
 image.onload=()=>{
  if(disposed)return;
  // Ignore transparent outer padding for fitting only; the source PNG is never modified.
  const source=document.createElement('canvas');source.width=image.naturalWidth;source.height=image.naturalHeight;const sourceContext=source.getContext('2d')!;sourceContext.drawImage(image,0,0);let left=0,top=0,right=source.width-1,bottom=source.height-1;
  try{const pixels=sourceContext.getImageData(0,0,source.width,source.height).data;left=source.width;top=source.height;right=bottom=-1;for(let y=0;y<source.height;y++)for(let x=0;x<source.width;x++)if(pixels[(y*source.width+x)*4+3]>12){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}if(right<left){left=top=0;right=source.width-1;bottom=source.height-1;}}catch{left=top=0;right=source.width-1;bottom=source.height-1;}
  const sourceWidth=right-left+1,sourceHeight=bottom-top+1,scale=Math.min(1472/sourceWidth,408/sourceHeight),width=sourceWidth*scale,height=sourceHeight*scale;background();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.save();ctx.shadowColor=dark?'#00000055':'#102e5526';ctx.shadowBlur=4;ctx.shadowOffsetY=3;ctx.drawImage(image,left,top,sourceWidth,sourceHeight,(1536-width)/2,(448-height)/2,width,height);ctx.restore();texture.needsUpdate=true;material.userData.loaded=true;material.userData.fittedSize=[width,height];onReady();
 };image.onerror=()=>{if(!disposed)material.userData.loaded=false;};image.src=new URL(url,document.baseURI).href;
 return material;
}
