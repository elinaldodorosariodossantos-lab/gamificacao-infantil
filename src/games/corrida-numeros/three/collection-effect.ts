import { Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, OctahedronGeometry, Quaternion, TorusGeometry, Vector3 } from 'three';
export class CollectionEffect {
 readonly root=new Group();
 remaining=0;
 private readonly ringMaterial=new MeshBasicMaterial({color:'#72ffe2',transparent:true,opacity:0,depthWrite:false});
 private readonly ring=new Mesh(new TorusGeometry(.5,.035,6,28),this.ringMaterial);
 private readonly sparkMaterial=new MeshBasicMaterial({color:'#baff85',transparent:true,opacity:0,depthWrite:false});
 private readonly sparks=new InstancedMesh(new OctahedronGeometry(.1),this.sparkMaterial,6);
 private readonly matrix=new Matrix4();private readonly point=new Vector3();private readonly scale=new Vector3();private readonly rotation=new Quaternion();
 constructor(){this.root.name='number-collection-effect';this.ring.position.set(0,1.4,-1.6);this.ring.frustumCulled=false;this.sparks.frustumCulled=false;this.root.add(this.ring,this.sparks);this.update(0);}
 trigger(x:number,success=false):void{this.ringMaterial.color.set(success?'#ffed83':'#72ffe2');this.sparkMaterial.color.set(success?'#fff4b1':'#baff85');this.remaining=.55;this.root.position.x=x;}
 update(dt:number):void{
  this.remaining=Math.max(0,this.remaining-dt);const strength=this.remaining/.55,progress=1-strength;
  this.ringMaterial.opacity=strength*.8;this.sparkMaterial.opacity=strength;this.ring.scale.setScalar(1+progress*1.8);
  for(let i=0;i<6;i++){const angle=i*Math.PI/3;this.point.set(Math.cos(angle)*progress*1.5,1.4+Math.sin(angle)*progress,-1.6);this.scale.setScalar(strength);this.matrix.compose(this.point,this.rotation,this.scale);this.sparks.setMatrixAt(i,this.matrix);}
  this.sparks.instanceMatrix.needsUpdate=true;
 }
}
