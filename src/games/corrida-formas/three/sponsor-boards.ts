import {CanvasTexture,MeshBasicMaterial,SRGBColorSpace,Group} from 'three';
import {box,paint} from './primitives.js';
/** Shared, high-resolution official artwork; contrast follows each brand's actual colors. */
export function shapesSponsorMaterial(url:string,onReady:()=>void,maxAnisotropy=4):MeshBasicMaterial {
 const canvas=document.createElement('canvas');canvas.width=1536;canvas.height=576;const ctx=canvas.getContext('2d')!,dark=/semed/i.test(url);
 const background=()=>{const gradient=ctx.createLinearGradient(0,0,0,576);gradient.addColorStop(0,dark?'#183e64':'#ffffff');gradient.addColorStop(1,dark?'#081d36':'#edf5fb');ctx.fillStyle=gradient;ctx.fillRect(0,0,1536,576);};background();
 const texture=new CanvasTexture(canvas);texture.colorSpace=SRGBColorSpace;texture.anisotropy=Math.min(8,Math.max(1,maxAnisotropy));const material=new MeshBasicMaterial({map:texture,toneMapped:false});material.name='shapes-sponsor-'+url.split('/').pop();material.userData.loaded=false;material.userData.brand=dark?'SEMED':'FLITEC';
 const image=new Image();let disposed=false;material.addEventListener('dispose',()=>{disposed=true;image.onload=null;image.onerror=null;});
 image.onload=()=>{
  if(disposed)return;
  // Ignore transparent outer padding for fitting only; the source PNG is never modified.
  const source=document.createElement('canvas');source.width=image.naturalWidth;source.height=image.naturalHeight;const sourceContext=source.getContext('2d')!;sourceContext.drawImage(image,0,0);let left=0,top=0,right=source.width-1,bottom=source.height-1;
  try{const pixels=sourceContext.getImageData(0,0,source.width,source.height).data;left=source.width;top=source.height;right=bottom=-1;for(let y=0;y<source.height;y++)for(let x=0;x<source.width;x++)if(pixels[(y*source.width+x)*4+3]>12){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}if(right<left){left=top=0;right=source.width-1;bottom=source.height-1;}}catch{left=top=0;right=source.width-1;bottom=source.height-1;}
  const sourceWidth=right-left+1,sourceHeight=bottom-top+1,scale=Math.min(1472/sourceWidth,512/sourceHeight),width=sourceWidth*scale,height=sourceHeight*scale;background();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.save();ctx.shadowColor=dark?'#00000055':'#102e5526';ctx.shadowBlur=4;ctx.shadowOffsetY=3;ctx.drawImage(image,left,top,sourceWidth,sourceHeight,(1536-width)/2,(576-height)/2,width,height);ctx.restore();texture.needsUpdate=true;material.userData.loaded=true;material.userData.fittedSize=[width,height];onReady();
 };image.onerror=()=>{if(!disposed)material.userData.loaded=false;};image.src=new URL(url,document.baseURI).href;
 return material;
}

/** Six boards share two textures and keep the existing placement and dimensions. */
export function addShapesSponsorBoards(root:Group,onReady:()=>void=()=>{}):void {
 const frame=paint('#123d69'),post=paint('#718b9b');
 for(const [index,file] of ['LOGO-FLITEC-2026.png','logo-semed.png'].entries()){
  const material=shapesSponsorMaterial('assets/'+file,onReady);
  for(let i=0;i<3;i++){const side=(i+index)%2?1:-1,x=side*10.5,z=-28-i*72-index*30;for(const dx of [-1.5,1.5])box(root,[.13,2,.13],[x+dx,1,z],post,.02);box(root,[4.6,1.9,.16],[x,2.65,z],frame,.08);box(root,[4.32,1.62,.03],[x,2.65,z+.1],material,.01);}
 }
 root.userData.sponsorBoards=6;
}
