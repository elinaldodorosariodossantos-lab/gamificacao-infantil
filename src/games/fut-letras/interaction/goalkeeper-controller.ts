import { MathUtils, Sphere, Vector3 } from 'three';
import type { GoalkeeperModel } from '../three/goalkeeper.js';
import { penaltySetup } from '../match-config.js';
import { segmentSphere } from './target-collision.js';
export class GoalkeeperController {
  private destination = new Vector3(...penaltySetup.goalkeeper);
  private elapsed = 0;
  private miss = false;
  private active = false;
  private catchHeight = 2.5;
  readonly catchArea = new Sphere(new Vector3(), .95);
  constructor(private readonly model: GoalkeeperModel) {}
  reset(): void {
    this.active = false;this.elapsed = 0;this.catchHeight=2.5;this.model.root.position.set(...penaltySetup.goalkeeper);this.model.root.rotation.set(0,0,0);
    this.model.torso.position.y = 0;this.model.leftArm.rotation.set(0,0,0);this.model.rightArm.rotation.set(0,0,0);
  }
  plan(intercept: Vector3, correctPrediction: boolean): void {
    this.active = true;this.elapsed = 0;this.miss = correctPrediction;
    const side = intercept.x >= 0 ? 1 : -1;
    this.destination.set(correctPrediction ? -side * 3.6 : MathUtils.clamp(intercept.x, -5.3, 5.3), Math.max(0, intercept.y - 2.5), -26.5);
    this.catchHeight=MathUtils.clamp(intercept.y,1,2.5);
  }
  update(dt: number, idleTime: number): void {
    if (!this.active) { this.model.updateIdle(idleTime);return; }
    this.elapsed += dt;
    const weight = 1 - Math.exp(-dt * 7);
    this.model.root.position.lerp(this.destination, weight);
    const side = this.destination.x >= 0 ? 1 : -1;
    this.model.root.rotation.z = MathUtils.lerp(this.model.root.rotation.z, -side * Math.min(.9, Math.abs(this.destination.x) * .21), weight);
    this.model.leftArm.rotation.z = -.45;this.model.rightArm.rotation.z = .45;
    this.model.torso.position.y=MathUtils.lerp(this.model.torso.position.y,this.catchHeight<1.8?-.55:0,weight);
    if (this.elapsed > .65 && this.miss) this.model.root.position.y = Math.max(0, this.model.root.position.y - dt * .8);
    this.catchArea.center.copy(this.model.root.position).add(new Vector3(0, this.catchHeight, 0));
  }
  intercept(from: Vector3, to: Vector3): boolean {
    if (!this.active || this.miss) return false;
    return segmentSphere(from, to, this.catchArea) !== null;
  }
  recover(amount: number): void {
    this.model.root.position.lerp(new Vector3(...penaltySetup.goalkeeper), amount);
    this.model.root.rotation.z *= 1 - amount;
  }
}
