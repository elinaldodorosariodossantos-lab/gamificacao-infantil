import assert from 'node:assert/strict';
import { Group, Vector3 } from 'three';
import { SpeedController, raceSpeed } from '../src/games/corrida-numeros/interaction/speed.js';
import { CircuitScroll } from '../src/games/corrida-numeros/three/circuit-scroll.js';
let reference=0;
for(const fps of [10,20,30,60,120,144]){
 const speed=new SpeedController();assert.equal(speed.kmh,45);let distance=0;
 for(let i=0;i<fps*60;i++){const previous=speed.speed;distance+=speed.update(1/fps);assert.ok(speed.speed>=previous-1e-10);assert.ok(speed.speed<=raceSpeed.max);assert.ok(speed.speed-previous<=raceSpeed.ramp/fps+1e-9);}
 assert.equal(speed.kmh,100);if(reference)assert.ok(Math.abs(distance-reference)<1e-6,'Travel distance must be identical across frame rates.');else reference=distance;
 speed.setActive(false);for(let i=0;i<fps*6;i++){const previous=speed.speed;assert.ok(speed.update(1/fps)>=0);assert.ok(speed.speed<=previous);}
 assert.equal(speed.speed,0);assert.equal(speed.update(1),0);
 speed.setActive(true);assert.equal(speed.speed,0);speed.update(1/fps);assert.ok(speed.speed>0&&speed.speed<raceSpeed.ramp/fps);
}
const invalid=new SpeedController();assert.equal(invalid.update(NaN),0);assert.equal(invalid.update(-1),0);assert.equal(invalid.kmh,45);
const world=new Group(),scroll=new CircuitScroll(world);world.updateMatrixWorld(true);const initial=world.matrixWorld.clone();
scroll.update(scroll.length);world.updateMatrixWorld(true);for(let i=0;i<16;i++)assert.ok(Math.abs(world.matrixWorld.elements[i]-initial.elements[i])<1e-8,'A full circuit must return to exactly the same frame.');
scroll.update(scroll.length-.01);world.updateMatrixWorld(true);const before=new Vector3(3,0,-25).applyMatrix4(world.matrixWorld);
scroll.update(.02);world.updateMatrixWorld(true);const after=new Vector3(3,0,-25).applyMatrix4(world.matrixWorld);assert.ok(before.distanceTo(after)<.06,'The circuit wrap must not jump.');
for(let i=0;i<10000;i++)scroll.update(scroll.length+2.7);assert.ok(scroll.phase>=0&&scroll.phase<1);assert.ok(world.position.toArray().every(Number.isFinite));
console.log('PASSOU: velocidade inicial 45 km/h, aceleracao suave, teto 100 km/h, frenagem/retomada, delta time a 10-144 FPS e continuidade apos milhares de voltas virtuais.');
