import { BufferGeometry, ConeGeometry, Float32BufferAttribute, Group, InstancedMesh, Line, LineBasicMaterial, Matrix4, Mesh, Plane, Quaternion, Raycaster, RingGeometry, MeshBasicMaterial, Vector2, Vector3, type PerspectiveCamera } from 'three';
import { createFlight, flightPoint, type Flight } from './ball-movement.js';

import { TARGET_PLANE_Z } from '../match-config.js';

interface ShotCallbacks {
  canAim(): boolean;begin(): boolean;cancel(): void;
  shoot(flight: Flight): void;wake(): void;gesture(): void;
}
export class ShotController {
  readonly root = new Group();
  private readonly ray = new Raycaster();
  private readonly plane = new Plane(new Vector3(0, 0, 1), -TARGET_PLANE_Z);
  private readonly pointer = new Vector2();
  private readonly start = new Vector2();
  private pointerId: number | null = null;
  private preview: Flight | null = null;
  private readonly line: Line;
  private readonly ring: Mesh;
  private readonly arrows: InstancedMesh;
  private readonly abort = new AbortController();
  constructor(private readonly canvas: HTMLCanvasElement, private readonly camera: PerspectiveCamera, private readonly ball: Group, private readonly callbacks: ShotCallbacks) {
    this.root.name = 'shot-aim';
    const geometry = new BufferGeometry();geometry.setAttribute('position', new Float32BufferAttribute(new Float32Array(33 * 3), 3));
    this.line = new Line(geometry, new LineBasicMaterial({ color: '#8dffff', transparent: true, opacity: .95 }));this.line.visible = false;
    this.ring = new Mesh(new RingGeometry(.78, .87, 48), new MeshBasicMaterial({ color: '#95ffff', transparent: true, opacity: .9 }));
    this.arrows=new InstancedMesh(new ConeGeometry(.14,.4,3),new MeshBasicMaterial({color:'#8dffff',transparent:true,opacity:.85}),14);this.arrows.visible=false;this.arrows.frustumCulled=false;
    this.ring.rotation.x = -Math.PI / 2;this.ring.position.copy(ball.position);this.ring.position.y = .07;this.root.add(this.line, this.ring,this.arrows);
    const options = { signal: this.abort.signal };
    canvas.addEventListener('pointerdown', this.down, options);canvas.addEventListener('pointermove', this.move, options);
    canvas.addEventListener('pointerup', this.up, options);canvas.addEventListener('pointercancel', this.cancel, options);
    canvas.addEventListener('lostpointercapture', this.cancel, options);
  }
  private cast(event: PointerEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, -(event.clientY - rect.top) / rect.height * 2 + 1);
    this.ray.setFromCamera(this.pointer, this.camera);
  }
  private down = (event: PointerEvent): void => {
    if (this.pointerId !== null || !event.isPrimary || event.button !== 0 || !this.callbacks.canAim()) return;
    this.cast(event);
    const rect = this.canvas.getBoundingClientRect(), projected = this.ball.position.clone().project(this.camera);
    const screen = new Vector2(rect.left + (projected.x + 1) * rect.width / 2, rect.top + (1 - projected.y) * rect.height / 2);
    if (!this.ray.intersectObject(this.ball, true).length && screen.distanceTo(new Vector2(event.clientX, event.clientY)) > 32) return;
    if (!this.callbacks.begin()) return;
    event.preventDefault();this.pointerId = event.pointerId;this.start.set(event.clientX, event.clientY);
    this.canvas.setPointerCapture(event.pointerId);this.canvas.classList.add('is-aiming');this.callbacks.gesture();this.callbacks.wake();
  };
  private move = (event: PointerEvent): void => {
    if (event.pointerId !== this.pointerId) return;
    this.cast(event);
    const destination = this.ray.ray.intersectPlane(this.plane, new Vector3());if (!destination) return;
    destination.x = Math.max(-8, Math.min(8, destination.x));destination.y = Math.max(.15, Math.min(7.8, destination.y));
    const distance = this.start.distanceTo(new Vector2(event.clientX, event.clientY));
    const power = Math.min(1, distance / (this.canvas.clientHeight * .6));
    this.preview = createFlight(this.ball.position, destination, power);
    const attr = this.line.geometry.getAttribute('position');
    for (let i = 0; i <= 32; i++) { const p = flightPoint(this.preview, this.preview.duration * i / 32);attr.setXYZ(i, p.x, p.y, p.z); }
    attr.needsUpdate = true;this.line.geometry.computeBoundingSphere();this.line.visible = true;
    for(let i=0;i<14;i++){
      const t=this.preview.duration*(i+1)/15,p=flightPoint(this.preview,t),direction=flightPoint(this.preview,t+.01).sub(p).normalize();
      this.arrows.setMatrixAt(i,new Matrix4().compose(p,new Quaternion().setFromUnitVectors(new Vector3(0,1,0),direction),new Vector3(1,1,1)));
    }this.arrows.instanceMatrix.needsUpdate=true;this.arrows.visible=true;
    this.callbacks.wake();
  };
  private up = (event: PointerEvent): void => {
    if (event.pointerId !== this.pointerId) return;
    this.move(event);
    const distance = this.start.distanceTo(new Vector2(event.clientX, event.clientY));
    const shot = this.preview;this.release();
    if (distance >= 18 && shot) this.callbacks.shoot(shot);else this.callbacks.cancel();
    this.callbacks.wake();
  };
  private release(): void {
    const id = this.pointerId;this.pointerId = null;this.preview = null;this.line.visible = false;this.arrows.visible=false;this.canvas.classList.remove('is-aiming');
    if (id !== null && this.canvas.hasPointerCapture(id)) this.canvas.releasePointerCapture(id);
  }
  cancel = (): void => { if (this.pointerId !== null) { this.release();this.callbacks.cancel();this.callbacks.wake(); } };
  setReady(ready: boolean): void { this.ring.visible = ready; }
  dispose(): void { this.cancel();this.abort.abort(); }
}
