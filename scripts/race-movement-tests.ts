import assert from 'node:assert/strict';
import { Box3 } from 'three';
import { LateralMovement, lateralMotion } from '../src/games/corrida-numeros/interaction/movement.js';
import { createCar,carRig } from '../src/games/corrida-numeros/three/car.js';
import { release } from '../src/games/corrida-numeros/three/model.js';
for(const fps of [30,60,120,144]){
 const fast=new LateralMovement();for(let j=0;j<Math.round(fps*.5);j++)fast.update(.5/Math.round(fps*.5),1);assert.ok(Math.abs(fast.x-3.2)<1e-8,'More responsive half-second lane change');
 const motion=new LateralMovement();
 for(let i=0;i<fps;i++)motion.update(1/fps,1);
 assert.ok(Math.abs(motion.x-Math.min(lateralMotion.limit,lateralMotion.speed))<1e-9,'Lateral distance must be independent of frame rate.');
 const held=motion.x;for(let i=0;i<fps*2;i++)motion.update(1/fps,0);
 assert.equal(motion.x,held,'Releasing direction must stop lateral displacement.');assert.equal(motion.yaw,0);assert.equal(motion.roll,0);assert.equal(motion.steer,0);assert.equal(motion.cameraX,motion.x);
 for(let i=0;i<fps*5;i++)motion.update(1/fps,-1);
 assert.equal(motion.x,-lateralMotion.limit);assert.equal(motion.canMove(-1),false);
 for(let i=0;i<fps*5;i++)motion.update(1/fps,1);
 assert.equal(motion.x,lateralMotion.limit);assert.equal(motion.canMove(1),false);
}
const m=new LateralMovement();m.update(0,1);m.update(NaN,1);assert.equal(m.x,0);
const car=createCar(),rig=carRig(car);assert.equal(rig.wheels.length,4);assert.equal(rig.front.length,2);
for(const direction of [-1,1]){
 car.position.x=direction*lateralMotion.limit;car.rotation.y=direction*.065;rig.body.rotation.z=direction*.025;
 for(const front of rig.front)front.rotation.y=direction*.24;
 const bounds=new Box3().setFromObject(car);assert.ok(bounds.min.x>-6&&bounds.max.x<6,'The entire car must remain on the asphalt, including animated yaw and roll.');
}
release(car);
console.log('PASSOU: delta time a 30/60/120/144 FPS, limites incluindo carroceria, parada lateral, retorno visual, camera e quatro rodas animaveis.');
