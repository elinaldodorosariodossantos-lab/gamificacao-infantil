import assert from 'node:assert/strict';
import { Group, InstancedMesh } from 'three';
import { NumberField, numberRules } from '../src/games/corrida-numeros/interaction/numbers.js';
import { ObstacleField, obstacleRules } from '../src/games/corrida-numeros/interaction/obstacles.js';
import { NumberView } from '../src/games/corrida-numeros/three/numbers.js';
import { numberGeometry, numberShapes } from '../src/games/corrida-numeros/three/number-geometry.js';
import { digitOutlines } from '../src/games/corrida-numeros/three/digit-outlines.js';
import { CircuitScroll } from '../src/games/corrida-numeros/three/circuit-scroll.js';
import { release } from '../src/games/corrida-numeros/three/model.js';
function seeded(seed:number){return()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);}
assert.deepEqual(Object.keys(digitOutlines).map(Number),[1,2,3,4,5,6,7,8,9,10]);
for(let value=1;value<=20;value++){
 const geometry=numberGeometry(value),bounds=geometry.boundingBox!;
 assert.ok(bounds.max.z-bounds.min.z>.3,'Every numeral must have actual depth.');assert.ok(bounds.max.y-bounds.min.y>1.3);assert.ok(bounds.max.x-bounds.min.x<2.1);
 assert.equal(geometry.groups.length,2);assert.ok(geometry.getAttribute('position').count>100);geometry.dispose();
}
assert.equal(numberShapes(8).length,1);assert.equal(numberShapes(8)[0].holes.length,2,'The 8 must retain both counters.');
assert.throws(()=>numberGeometry(0));assert.throws(()=>numberGeometry(21));assert.throws(()=>numberGeometry(NaN));
const seen=new Set<number>(),lanes=new Set<number>();
for(let seed=1;seed<=12;seed++){
 const obstacles=new ObstacleField(seeded(seed)),numbers=new NumberField(obstacles.rows,seeded(seed+100));
 for(let step=0;step<3000;step++){
  obstacles.update(.1,2.78,0,0);numbers.update(.1,2.78,0,0,obstacles.rows);
  const distances=numbers.slots.map(slot=>slot.distance).sort((a,b)=>a-b);for(let i=1;i<distances.length;i++)assert.ok(distances[i]-distances[i-1]>=numberRules.gap-1e-7);
  for(const slot of numbers.slots){
   seen.add(slot.value);lanes.add(slot.lane);assert.ok(slot.lane>=-1&&slot.lane<=1);assert.ok(slot.value>=1&&slot.value<=20);
   for(const row of obstacles.rows){assert.ok(Math.abs(slot.distance-row.distance)>=numberRules.obstacleClearance-1e-7,'A number cannot overlap or sit alongside an obstacle row.');if(Math.abs(slot.distance-row.distance)<numberRules.safeLaneRange-1e-7)assert.ok(!row.lanes.includes(slot.lane));}
  }
  assert.equal(numbers.slots.length,numberRules.pool);
 }
 assert.equal(new Set(numbers.history.map(r=>r.id+':'+r.generation)).size,numbers.history.length);
}
assert.equal(seen.size,20);assert.equal(lanes.size,3);
const numbers=new NumberField([],seeded(8));numbers.slots[0].distance=2;numbers.slots[0].lane=0;numbers.slots[0].value=5;
for(let i=0;i<100;i++)numbers.update(.01,0,0,0,[]);assert.equal(numbers.history.length,1);assert.equal(numbers.history[0].value,5);assert.equal(numbers.slots[0].vanish,0);
numbers.update(.1,20,0,0,[]);numbers.slots[0].distance=2;numbers.slots[0].lane=0;numbers.slots[0].value=5;numbers.update(.1,0,0,0,[]);assert.equal(numbers.history.length,2);assert.notEqual(numbers.history[0].generation,numbers.history[1].generation);
const missed=new NumberField([],seeded(2));missed.slots[0].distance=20;missed.slots[0].lane=0;missed.update(1,40,3.8,3.8,[]);assert.equal(missed.history.length,0);
const fast=new NumberField([],seeded(3));fast.slots[0].distance=20;fast.slots[0].lane=0;const expected=fast.slots[0].value;fast.update(1,40,0,0,[]);assert.equal(fast.history.length,1);assert.equal(fast.history[0].value,expected);
const pool=new NumberField([],seeded(4)),view=new NumberView(),world=new Group(),scroll=new CircuitScroll(world);world.add(view.root);view.sync(pool.slots,scroll,0);
const original=[...view.root.children];assert.equal(original.filter(mesh=>mesh.name.startsWith('collectible-number-')).length,20);
const first=original.find(mesh=>mesh instanceof InstancedMesh&&mesh.count>0)as InstancedMesh;const before=first.instanceMatrix.array.slice();view.sync(pool.slots,scroll,1);assert.notDeepEqual(first.instanceMatrix.array,before,'Float and yaw must animate the mesh.');
for(let i=0;i<1000;i++){scroll.update(2);pool.update(.1,2,0,0,[]);view.sync(pool.slots,scroll,pool.time);}
assert.ok(original.every(mesh=>view.root.children.includes(mesh)));release(world);
console.log('PASSOU: 1-20 com volume, tres faixas, distancia de obstaculos em 12 sementes, animacao, coleta continua, contato/desvio, nao duplicacao, historico, reciclagem e pool fixo.');
