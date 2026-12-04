import { BufferGeometry, Float32BufferAttribute, Group, LineSegments, Points, PointsMaterial, Vector3 } from 'three';
export class MatchEffects {
  readonly root = new Group();
  private readonly particles: Points;
  private readonly velocities: Vector3[] = [];
  private readonly originalNet: Float32Array | null;
  private time = -1;
  private impact = new Vector3();
  constructor(private readonly net: LineSegments | undefined, private readonly crowd: Group) {
    this.root.name = 'match-effects';
    const geometry = new BufferGeometry(), positions = new Float32Array(120 * 3), colors = new Float32Array(120 * 3);
    for (let i = 0; i < 120; i++) { colors.set(i % 3 === 0 ? [1,.8,.12] : i % 3 === 1 ? [.2,1,1] : [.8,.4,1], i*3);this.velocities.push(new Vector3()); }
    geometry.setAttribute('position', new Float32BufferAttribute(positions,3));geometry.setAttribute('color',new Float32BufferAttribute(colors,3));
    this.particles = new Points(geometry,new PointsMaterial({size:.11,vertexColors:true}));this.particles.frustumCulled = false;this.particles.visible = false;this.root.add(this.particles);
    this.originalNet = net ? new Float32Array(net.geometry.getAttribute('position').array) : null;
  }
  goal(point: Vector3): void {
    this.time = 0;this.impact.copy(point);this.particles.visible = true;
    const attr = this.particles.geometry.getAttribute('position');
    for(let i=0;i<120;i++) { attr.setXYZ(i,point.x,point.y,point.z);this.velocities[i].set((Math.random()-.5)*6,2+Math.random()*4,(Math.random()-.5)*4); }attr.needsUpdate=true;
  }
  update(dt: number, reduced: boolean): void {
    if(this.time<0)return;this.time+=dt;
    if(this.net && this.originalNet) {
      const attr=this.net.geometry.getAttribute('position');
      for(let i=0;i<attr.count;i++) {
        const x=this.originalNet[i*3],y=this.originalNet[i*3+1],z=this.originalNet[i*3+2];
        const distance=Math.hypot(x-this.impact.x,y-this.impact.y);
        attr.setZ(i,z-(reduced?0:Math.sin(this.time*18)*Math.exp(-this.time*4)*.45*Math.exp(-distance*.45)));
      }attr.needsUpdate=true;
    }
    if(!reduced) {
      const attr=this.particles.geometry.getAttribute('position');
      for(let i=0;i<120;i++) { const v=this.velocities[i];v.y-=dt*5;attr.setXYZ(i,attr.getX(i)+v.x*dt,attr.getY(i)+v.y*dt,attr.getZ(i)+v.z*dt); }attr.needsUpdate=true;
      for(const name of ['instanced-crowd-heads','instanced-crowd-shirts']) {const part=this.crowd.getObjectByName(name);if(part)part.position.y=Math.abs(Math.sin(this.time*8))*.12;}
    }
    this.particles.visible=!reduced&&this.time<1.7;
    if(this.time>2) {
      this.time=-1;
      if(this.net&&this.originalNet){this.net.geometry.getAttribute('position').array.set(this.originalNet);this.net.geometry.getAttribute('position').needsUpdate=true;}
      for(const name of ['instanced-crowd-heads','instanced-crowd-shirts']){const p=this.crowd.getObjectByName(name);if(p)p.position.y=0;}
    }
  }
}
