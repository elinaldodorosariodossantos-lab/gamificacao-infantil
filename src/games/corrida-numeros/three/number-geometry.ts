import { ExtrudeGeometry, Float32BufferAttribute, ShapePath, type Shape } from 'three';
import { digitOutlines } from './digit-outlines.js';
export function numberShapes(value:number):Shape[] {
 if(!Number.isInteger(value)||value<1||value>20)throw Error('Only numbers from 1 to 20 are supported.');
 const path=new ShapePath();
 let commands:readonly (readonly number[])[]=digitOutlines[value];
 if(!commands){let cursor=0;const combined:number[][]=[];for(const digit of String(value)){let outline=digitOutlines[Number(digit)];if(digit==='0'){let active=false;outline=digitOutlines[10].filter(c=>{if(c[0]===0)active=c[1]>40;return active;});}const xs=outline.flatMap(c=>c.slice(1).filter((_,i)=>i%2===0)),min=Math.min(...xs),max=Math.max(...xs);for(const c of outline)combined.push(c.map((n,i)=>i>0&&i%2===1?n-min+cursor:n));cursor+=max-min+8;}commands=combined;}
 for(const c of commands){
  if(c[0]===0)path.moveTo(c[1],-c[2]);
  else if(c[0]===1)path.lineTo(c[1],-c[2]);
  else if(c[0]===3)path.bezierCurveTo(c[1],-c[2],c[3],-c[4],c[5],-c[6]);
  else if(c[0]===4)path.currentPath?.closePath();
 }
 return path.toShapes();
}
export function numberGeometry(value:number):ExtrudeGeometry {
 const shapes=numberShapes(value);
 // Normalize outline before beveling so edge width is consistent for 1 and 10.
 let minY=Infinity,maxY=-Infinity;
 for(const shape of shapes)for(const p of shape.getPoints(6)){minY=Math.min(minY,p.y);maxY=Math.max(maxY,p.y);}
 const scale=1.65/(maxY-minY);
 const raw=new ExtrudeGeometry(shapes,{depth:.32/scale,bevelEnabled:true,bevelThickness:.04/scale,bevelSize:.025/scale,bevelSegments:2,curveSegments:5,steps:1});
 // Merge cap/edge draw ranges across disconnected numeric contours.
 const ordered=[...raw.groups.filter(g=>g.materialIndex===0),...raw.groups.filter(g=>g.materialIndex===1)];
 const capCount=raw.groups.filter(g=>g.materialIndex===0).reduce((sum,g)=>sum+g.count,0);
 for(const [name,attribute]of Object.entries(raw.attributes)){
  const data=new Float32Array(attribute.array.length);let offset=0;
  for(const group of ordered){data.set((attribute.array as Float32Array).subarray(group.start*attribute.itemSize,(group.start+group.count)*attribute.itemSize),offset*attribute.itemSize);offset+=group.count;}
  raw.setAttribute(name,new Float32BufferAttribute(data,attribute.itemSize));
 }
 raw.clearGroups();raw.addGroup(0,capCount,0);raw.addGroup(capCount,raw.getAttribute('position').count-capCount,1);
 raw.scale(scale,scale,scale);raw.center();raw.computeBoundingBox();const width=raw.boundingBox!.max.x-raw.boundingBox!.min.x;if(width>1.94){raw.scale(1.94/width,1,1);raw.computeBoundingBox();}return raw;
}
