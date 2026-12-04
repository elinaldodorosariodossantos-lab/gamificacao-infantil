import { Vector3 } from 'three';
export const BALL_RADIUS = .6;
export const GRAVITY = 9.81;
export interface Flight { readonly start: Vector3;readonly velocity: Vector3;readonly duration: number;readonly gravity?: number }
export function createFlight(start: Vector3, target: Vector3, power: number): Flight {
  const duration = 1.3 - Math.max(0, Math.min(1, power)) * .35;
  const velocity = target.clone().sub(start).divideScalar(duration);
  velocity.y += .5 * GRAVITY * duration;
  return { start: start.clone(), velocity, duration };
}
export function flightPoint(flight: Flight, seconds: number, target = new Vector3()): Vector3 {
  return target.copy(flight.start).addScaledVector(flight.velocity, seconds).addScaledVector(new Vector3(0, -(flight.gravity ?? GRAVITY) / 2, 0), seconds * seconds);
}
export function flightVelocity(flight: Flight, seconds: number): Vector3 { return flight.velocity.clone().add(new Vector3(0, -(flight.gravity ?? GRAVITY) * seconds, 0)); }
export function timeAtZ(flight: Flight, z: number): number { return (z - flight.start.z) / flight.velocity.z; }
