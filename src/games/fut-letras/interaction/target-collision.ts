import { Sphere, Vector3 } from 'three';
import type { VowelTargetModel } from '../three/targets.js';
import { BALL_RADIUS } from './ball-movement.js';

// Interseção contínua do segmento com a esfera expandida pelo raio da bola.
// Escolhe o primeiro contato, inclusive se uma atualização atravessar o alvo.
export function segmentSphere(from: Vector3, to: Vector3, sphere: Sphere, radius = BALL_RADIUS): number | null {
  const dx=to.x-from.x,dy=to.y-from.y,dz=to.z-from.z;
  const mx=from.x-sphere.center.x,my=from.y-sphere.center.y,mz=from.z-sphere.center.z,r=sphere.radius+radius;
  const c=mx*mx+my*my+mz*mz-r*r;if(c<=0)return 0;
  const a=dx*dx+dy*dy+dz*dz;if(a===0)return null;
  const b=mx*dx+my*dy+mz*dz,discriminant=b*b-a*c;if(discriminant<0)return null;
  const t = (-b - Math.sqrt(discriminant)) / a;
  return t >= 0 && t <= 1 ? t : null;
}
export function firstTarget(from: Vector3, to: Vector3, targets: readonly VowelTargetModel[]): VowelTargetModel | null {
  let first: VowelTargetModel | null = null, nearest = Infinity;
  for (const target of targets) {
    if(!target.root.visible)continue;
    const t = segmentSphere(from, to, target.collider);
    if (t !== null && t < nearest) { nearest = t;first = target; }
  }
  return first;
}
const frameAreas:{sphere:Sphere;normal:Vector3}[]=[];
for(const x of [-6,6])for(let y=.15;y<=5.7;y+=.2)frameAreas.push({sphere:new Sphere(new Vector3(x,y,-27),.14),normal:new Vector3(-Math.sign(x),.45,1).normalize()});
for(let x=-6;x<=6;x+=.2)frameAreas.push({sphere:new Sphere(new Vector3(x,5.7,-27),.14),normal:new Vector3(0,-.5,1).normalize()});
export function frameCollision(from: Vector3, to: Vector3): Vector3 | null {
  if(Math.min(from.z,to.z)>-26||Math.max(from.z,to.z)<-28)return null;
  for(const area of frameAreas)if(segmentSphere(from,to,area.sphere)!==null)return area.normal;
  return null;
}
