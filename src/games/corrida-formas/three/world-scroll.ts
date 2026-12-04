import {Group,InstancedMesh,Matrix4,Mesh} from 'three';
import {shapesTrack} from './track.js';
export const shapesSceneryLoop=Object.freeze({length:240,copies:2});
/** Fixed pools: reposition existing track groups and two instanced city copies. */
export class ShapesWorldScroll {
 readonly scenery=new Group();distance=0;
 private readonly matrices=[new Matrix4(),new Matrix4()];private readonly meshes:InstancedMesh[]=[];
 constructor(readonly track:Group,sourceCity:Group){
  this.scenery.name='recycled-city';
  for(const object of sourceCity.children){if(!(object instanceof Mesh))continue;const mesh=new InstancedMesh(object.geometry,object.material,shapesSceneryLoop.copies);mesh.name='city-'+this.meshes.length;mesh.castShadow=object.castShadow;mesh.receiveShadow=object.receiveShadow;mesh.frustumCulled=false;this.meshes.push(mesh);this.scenery.add(mesh);}
  // Ownership of the shared geometry/materials passes to the instanced meshes.
  sourceCity.clear();this.update(0);
 }
 get trackPhase():number{return this.distance%(shapesTrack.segmentLength*shapesTrack.segments);}
 get sceneryPhase():number{return this.distance%shapesSceneryLoop.length;}
 update(metres:number):void {
  if(!Number.isFinite(metres)||metres<0)return;this.distance+=metres;const length=shapesTrack.segmentLength,total=length*shapesTrack.segments,phase=this.trackPhase;
  for(let index=0;index<this.track.children.length;index++)this.track.children[index].position.z=phase>(index+1)*length?phase-total:phase;
  for(let index=0;index<shapesSceneryLoop.copies;index++)this.matrices[index].makeTranslation(0,0,this.sceneryPhase-index*shapesSceneryLoop.length);
  for(const mesh of this.meshes){for(let index=0;index<shapesSceneryLoop.copies;index++)mesh.setMatrixAt(index,this.matrices[index]);mesh.instanceMatrix.needsUpdate=true;}
 }
}
