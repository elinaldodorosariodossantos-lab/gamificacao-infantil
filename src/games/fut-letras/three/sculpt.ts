import { CapsuleGeometry, CatmullRomCurve3, CanvasTexture, Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, PlaneGeometry, Quaternion, SphereGeometry, SRGBColorSpace, TubeGeometry, Vector3, type ColorRepresentation, type Material } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mesh, type Vec3 } from './primitives.js';

export function finish(color:ColorRepresentation, kind:'shell'|'fabric'|'skin'|'rubber'='shell'):MeshPhysicalMaterial {
  return new MeshPhysicalMaterial({color,roughness:kind==='fabric'?.78:kind==='skin'?.63:kind==='rubber'?.68:.28,metalness:kind==='shell'?.13:0,clearcoat:kind==='shell'?.7:0,clearcoatRoughness:.25,sheen:kind==='fabric'?.55:0,sheenColor:kind==='fabric'?color:'#ffffff',sheenRoughness:.8});
}
export function round(parent:Group,size:Vec3,position:Vec3,material:Material,radius=.15,name=''):Mesh {
  return mesh(parent,new RoundedBoxGeometry(...size,Math.max(...size)>1&&radius>.045?2:1,radius),material,position,name);
}
export function oval(parent:Group,size:Vec3,position:Vec3,material:Material,detail=16):Mesh {
  const object=mesh(parent,new SphereGeometry(1,detail,Math.max(10,Math.round(detail*.65))),material,position);
  object.scale.set(size[0]/2,size[1]/2,size[2]/2);return object;
}
export function limb(parent:Group,from:Vec3,to:Vec3,radius:number,material:Material):Mesh {
  const a=new Vector3(...from),b=new Vector3(...to),direction=b.clone().sub(a);
  const object=mesh(parent,new CapsuleGeometry(radius,Math.max(.01,direction.length()-radius*2),4,12),material,a.clone().add(b).multiplyScalar(.5).toArray() as [number,number,number]);
  object.quaternion.copy(new Quaternion().setFromUnitVectors(new Vector3(0,1,0),direction.normalize()));return object;
}
export function stroke(parent:Group,points:readonly Vec3[],radius:number,material:Material):Mesh {
  return mesh(parent,new TubeGeometry(new CatmullRomCurve3(points.map(point=>new Vector3(...point))),radius>.06?12:10,radius,radius>.06?8:6,false),material,[0,0,0]);
}
export function numberPatch(parent:Group,value:string,position:Vec3,size:number,color='#ffffff',back=false):Mesh {
  const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
  const context=canvas.getContext('2d')!;context.fillStyle=color;context.font='900 106px Trebuchet MS';context.textAlign='center';context.textBaseline='middle';context.fillText(value,64,72);
  const texture=new CanvasTexture(canvas);texture.colorSpace=SRGBColorSpace;
  const object=mesh(parent,new PlaneGeometry(size,size),new MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}),position,'uniform-number');
  if(back)object.rotation.y=Math.PI;return object;
}
// Agrupa superfícies estáticas por material dentro de cada articulação.
// O rig continua independente, enquanto detalhes não multiplicam draw calls.
export function optimizeSculpt(root:Group):void {
  const groups:Group[]=[];root.traverse(object=>{if(object instanceof Group)groups.push(object);});
  for(const group of groups.reverse()) {
    const batches=new Map<Material,Mesh[]>();
    for(const child of group.children)if(child instanceof Mesh&&!Array.isArray(child.material)){
      const list=batches.get(child.material)??[];list.push(child);batches.set(child.material,list);
    }
    for(const [material,parts]of batches) {
      if(parts.length<2)continue;
      const transformed=parts.map(part=>{
        part.updateMatrix();const copy=part.geometry.clone();
        const geometry=copy.index?copy.toNonIndexed():copy;if(geometry!==copy)copy.dispose();
        return geometry.applyMatrix4(part.matrix);
      });
      const geometry=mergeGeometries(transformed,false);transformed.forEach(item=>item.dispose());
      if(!geometry)continue;
      const combined=new Mesh(geometry,material);combined.name='sculpted-surface';combined.castShadow=true;combined.receiveShadow=true;
      parts.forEach(part=>{group.remove(part);part.geometry.dispose();});group.add(combined);
    }
  }
  root.traverse(object=>{if(object instanceof Mesh){object.castShadow=true;object.receiveShadow=true;}});
}
