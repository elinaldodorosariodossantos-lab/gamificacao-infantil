import {CanvasTexture,MeshStandardMaterial,SRGBColorSpace,Group} from 'three';
import {box,paint} from './primitives.js';
/** Local artwork stays readable and preserves each logo's proportions. */
export function addShapesSponsorBoards(root:Group):void {
 const frame=paint('#123d69'),post=paint('#718b9b');
 for(const [index,file] of ['LOGO-FLITEC-2026.png','logo-semed.png'].entries()){
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=384;const ctx=canvas.getContext('2d')!;ctx.fillStyle='#ffffff';ctx.fillRect(0,0,1024,384);
  const texture=new CanvasTexture(canvas);texture.colorSpace=SRGBColorSpace;const image=new Image();let disposed=false;texture.addEventListener('dispose',()=>{disposed=true;image.onload=null;image.onerror=null;});
  image.onload=()=>{if(disposed)return;const scale=Math.min(950/image.naturalWidth,320/image.naturalHeight),w=image.naturalWidth*scale,h=image.naturalHeight*scale;ctx.fillStyle='#ffffff';ctx.fillRect(0,0,1024,384);ctx.drawImage(image,(1024-w)/2,(384-h)/2,w,h);texture.needsUpdate=true;texture.userData.loaded=true;};image.onerror=()=>{texture.userData.loaded=false;};image.src=new URL('assets/'+file,document.baseURI).href;
  const material=new MeshStandardMaterial({map:texture,roughness:.75});material.name='shapes-sponsor-'+index;
  for(let i=0;i<3;i++){const side=(i+index)%2?1:-1,x=side*10.5,z=-28-i*72-index*30;for(const dx of [-1.5,1.5])box(root,[.13,2,.13],[x+dx,1,z],post,.02);box(root,[4.6,1.9,.16],[x,2.65,z],frame,.08);box(root,[4.32,1.62,.03],[x,2.65,z+.1],material,.01);}
 }
 root.userData.sponsorBoards=6;
}
