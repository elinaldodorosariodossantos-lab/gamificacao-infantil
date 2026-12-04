import {Bone,BufferGeometry,Float32BufferAttribute,Group,Matrix4,Mesh,SkinnedMesh,Skeleton,Uint16BufferAttribute,type Material} from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export interface ShapesRunnerRig {torso:Bone;hips:Bone[];knees:Bone[];ankles:Bone[];shoulders:Bone[];elbows:Bone[]}
export function createRunnerRig(root:Group,width:number):{rig:ShapesRunnerRig;bones:Bone[]} {
 const body=new Bone();body.name='runner-body';root.add(body);const torso=new Bone();torso.name='runner-torso';torso.position.y=.99;body.add(torso);const bones=[body,torso],rig:ShapesRunnerRig={torso,hips:[],knees:[],ankles:[],shoulders:[],elbows:[]};
 const joint=(name:string,parent:Bone,x:number,y:number,z:number)=>{const bone=new Bone();bone.name=name;bone.position.set(x,y,z);parent.add(bone);bones.push(bone);return bone;};
 for(const side of [-1,1]){const hip=joint('hip-'+side,body,side*.22,.99,0),knee=joint('knee-'+side,hip,side*.01,-.39,0),ankle=joint('ankle-'+side,knee,side*.01,-.37,0);rig.hips.push(hip);rig.knees.push(knee);rig.ankles.push(ankle);}
 for(const side of [-1,1]){const shoulder=joint('shoulder-'+side,torso,side*.44*width,.66,0),elbow=joint('elbow-'+side,shoulder,side*.13*width,-.29,-.04);rig.shoulders.push(shoulder);rig.elbows.push(elbow);}
 root.userData.runnerRig=rig;return{rig,bones};
}
export function rigPart(root:Group,bones:Bone[],bone:Bone,name:string):Group {const group=new Group();group.name=name;group.userData.skinBone=bones.indexOf(bone);root.add(group);return group;}
/** Keep the existing material batching; the GPU moves each articulated part. */
export function skinRunner(root:Group,bones:Bone[]):void {
 root.updateMatrixWorld(true);const groups=new Map<Material,BufferGeometry[]>(),originals=new Set<BufferGeometry>(),meshes:Mesh[]=[];
 root.traverse(object=>{if(!(object instanceof Mesh)||Array.isArray(object.material))return;let parent=object.parent,index=bones.findIndex(bone=>bone.name==='runner-torso');while(parent&&parent!==root){if(typeof parent.userData.skinBone==='number'){index=parent.userData.skinBone;break;}parent=parent.parent;}
  const geometry=object.geometry.index?object.geometry.toNonIndexed():object.geometry.clone();geometry.applyMatrix4(object.matrixWorld);const count=geometry.attributes.position.count,indices=new Uint16Array(count*4),weights=new Float32Array(count*4);for(let i=0;i<count;i++){indices[i*4]=index;weights[i*4]=1;}geometry.setAttribute('skinIndex',new Uint16BufferAttribute(indices,4));geometry.setAttribute('skinWeight',new Float32BufferAttribute(weights,4));const list=groups.get(object.material)??[];list.push(geometry);groups.set(object.material,list);originals.add(object.geometry);meshes.push(object);
 });
 for(const mesh of meshes)mesh.removeFromParent();for(const child of [...root.children])if(child instanceof Group&&child.userData.skinBone!==undefined)root.remove(child);originals.forEach(g=>g.dispose());const skeleton=new Skeleton(bones),bind=new Matrix4();
 for(const [material,list]of groups){const geometry=mergeGeometries(list);list.forEach(g=>g.dispose());if(!geometry)throw Error('Unable to skin runner');const mesh=new SkinnedMesh(geometry,material);mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;root.add(mesh);mesh.bind(skeleton,bind);}
}
