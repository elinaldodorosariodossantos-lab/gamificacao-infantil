import { Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, OctahedronGeometry, RingGeometry, Vector3, Quaternion } from 'three';
export class ImpactEffect {
 readonly root=new Group();
 remaining=0;
 private readonly ringMaterial=new MeshBasicMaterial({color:'#ffe26a',transparent:true,opacity:0,depthWrite:false});
 private readonly ring=new Mesh(new RingGeometry(1.28,1.37,32),this.ringMaterial);
 private readonly sparkMaterial=new MeshBasicMaterial({color:'#ffe996',transparent:true,opacity:0,depthWrite:false});
 private readonly sparks=new InstancedMesh(new OctahedronGeometry(.105),this.sparkMaterial,6);
 private readonly matrix=new Matrix4();private readonly point=new Vector3();private readonly scale=new Vector3();private readonly rotation=new Quaternion();
 constructor(){
  this.root.name='impact-feedback';this.ring.rotation.x=-Math.PI/2;this.ring.position.y=.08;this.ring.frustumCulled=false;this.sparks.frustumCulled=false;
  this.root.add(this.ring,this.sparks);this.update(0,0);
 }
 trigger():void {this.remaining=.8;}
 update(dt:number,x:number):void {
  this.remaining=Math.max(0,this.remaining-dt);this.root.position.x=x;
  const strength=this.remaining/.8,progress=1-strength;
  this.ringMaterial.opacity=strength*.75;this.ring.scale.setScalar(1+progress*.8);this.sparkMaterial.opacity=strength;
  for(let i=0;i<6;i++){
   const angle=i*Math.PI/3;this.point.set(Math.cos(angle)*progress*1.6,.8+Math.sin(progress*Math.PI)*.6,-1.5+Math.sin(angle)*progress);
   this.scale.setScalar(strength);this.matrix.compose(this.point,this.rotation,this.scale);this.sparks.setMatrixAt(i,this.matrix);
  }
  this.sparks.instanceMatrix.needsUpdate=true;
 }
 get yaw():number{return Math.sin(this.remaining*32)*.025*this.remaining/.8;}
 get roll():number{return Math.sin(this.remaining*35)*.035*this.remaining/.8;}
 get bounce():number{return this.remaining>0?Math.sin((1-this.remaining/.8)*Math.PI)*.07:0;}
}
