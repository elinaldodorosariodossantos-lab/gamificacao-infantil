import {ExtrudeGeometry,Shape} from 'three';
import type {CollectibleShapeKind} from '../collectible-data.js';
export function collectibleShapeGeometry(kind:CollectibleShapeKind):ExtrudeGeometry {
 const shape=new Shape();
 if(kind==='circle'){shape.absarc(0,0,.55,0,Math.PI*2,false);}
 else{const points=kind==='square'?[[-.55,-.55],[.55,-.55],[.55,.55],[-.55,.55]]:kind==='triangle'?[[0,.65],[-.65,-.55],[.65,-.55]]:kind==='rectangle'?[[-.77,-.4],[.77,-.4],[.77,.4],[-.77,.4]]:[[0,.69],[-.48,0],[0,-.69],[.48,0]];points.forEach(([x,y],i)=>i===0?shape.moveTo(x,y):shape.lineTo(x,y));shape.closePath();}
 const geometry=new ExtrudeGeometry(shape,{depth:.24,bevelEnabled:true,bevelThickness:.035,bevelSize:.035,bevelSegments:2,curveSegments:24,steps:1});geometry.clearGroups();geometry.center();geometry.computeBoundingBox();return geometry;
}
