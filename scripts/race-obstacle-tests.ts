import assert from 'node:assert/strict';
import { Group, InstancedMesh } from 'three';
import { ObstacleField, obstacleRules, obstacleSizes, sweptObstacle, type Lane } from '../src/games/corrida-numeros/interaction/obstacles.js';
import { ObstacleView } from '../src/games/corrida-numeros/three/obstacles.js';
import { CircuitScroll } from '../src/games/corrida-numeros/three/circuit-scroll.js';
import { SpeedController, raceSpeed } from '../src/games/corrida-numeros/interaction/speed.js';
import { lateralMotion } from '../src/games/corrida-numeros/interaction/movement.js';
import { release } from '../src/games/corrida-numeros/three/model.js';
function seeded(seed:number){return()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);}
for(const kind of ['cone','barrier','block']as const){
 assert.equal(sweptObstacle(0,0,20,-20,0,kind),true,'Fast frames must not tunnel through obstacles.');
 assert.equal(sweptObstacle(3.8,3.8,20,-20,0,kind),false,'The adjacent free lane must stay clear.');
 assert.equal(sweptObstacle(-4,4,1,1,0,kind),true,'Lateral movement can hit an obstacle alongside the car.');
 assert.equal(sweptObstacle(0,0,20,10,0,kind),false);
}
const allKinds=new Set<string>(),allLanes=new Set<number>();
for(let seed=1;seed<=20;seed++){
 const field=new ObstacleField(seeded(seed));let x=0,delay=0,current=-1,currentGeneration=-1,hits=0,previousGap=field.gap;
 for(let step=0;step<6000;step++){
  const upcoming=field.rows.filter(row=>row.distance>=-6).sort((a,b)=>a.distance-b.distance)[0];
  if(upcoming.id!==current||upcoming.generation!==currentGeneration){current=upcoming.id;currentGeneration=upcoming.generation;delay=obstacleRules.reactionSeconds;}
  const target=obstacleRules.lanes[upcoming.safeLane+1];const before=x;
  if(delay>0)delay-=.1;else x+=Math.sign(target-x)*Math.min(Math.abs(target-x),lateralMotion.speed*.1);
  const events=field.update(.1,raceSpeed.max*.1,before,x);hits+=events.filter(e=>e.type==='hit').length;
  assert.ok(field.gap<=previousGap+1e-9&&previousGap-field.gap<.03);previousGap=field.gap;
  for(const row of field.rows){assert.ok(row.lanes.length>=1&&row.lanes.length<=2);assert.ok(!row.lanes.includes(row.safeLane));assert.equal(new Set(row.lanes).size,row.lanes.length);for(const lane of row.lanes)allLanes.add(lane);for(const kind of row.kinds)allKinds.add(kind);}
  const sorted=field.rows.map(row=>row.distance).sort((a,b)=>a-b);for(let i=1;i<sorted.length;i++)assert.ok(sorted[i]-sorted[i-1]>=obstacleRules.minGap-1e-8);
 }
 assert.equal(hits,0,'A reaction-delayed safe path must remain possible even at maximum speed.');
 assert.equal(field.rows.length,obstacleRules.rows);assert.equal(field.gap,obstacleRules.minGap);
}
assert.equal(allKinds.size,3);assert.equal(allLanes.size,3);
const field=new ObstacleField(seeded(42)),row=field.rows[0];row.lanes=[0];row.kinds=['barrier'];row.distance=2.8;let hits=0;
for(let i=0;i<40;i++)hits+=field.update(.1,.001,0,0).filter(e=>e.type==='hit').length;
assert.equal(hits,1,'The same obstacle can apply only one penalty.');
const speed=new SpeedController();const before=speed.speed;speed.impact();assert.equal(speed.speed,before,'Impact must not jump speed instantly.');
speed.update(.5);assert.ok(speed.speed<before);for(let i=0;i<60;i++)speed.update(.1);assert.ok(speed.speed>before*.65&&speed.speed<=raceSpeed.max);
const travelTime=obstacleRules.minGap/raceSpeed.max,fullChange=7.6/lateralMotion.speed+obstacleRules.reactionSeconds+(obstacleRules.carHalfLength*2+obstacleSizes.block.halfLength*2)/raceSpeed.max;assert.ok(travelTime>fullChange);
const world=new Group(),scroll=new CircuitScroll(world),view=new ObstacleView(),pool=new ObstacleField(seeded(2));world.add(view.root);
const original=[...view.root.children];const names=new Set(original.map(mesh=>mesh.name));assert.ok([...names].some(n=>n.endsWith('cone'))&&[...names].some(n=>n.endsWith('barrier'))&&[...names].some(n=>n.endsWith('block')));
for(let i=0;i<10000;i++){scroll.update(2);pool.update(.1,2,0,0);view.sync(pool.rows,scroll);assert.equal(view.root.children.length,original.length);for(const mesh of original){assert.ok(mesh instanceof InstancedMesh);assert.ok(mesh.count<=obstacleRules.rows*2);}}
assert.ok(original.every(mesh=>view.root.children.includes(mesh)));release(world);
console.log('PASSOU: tres modelos/faixas, distribuicao controlada, caminho seguro com atraso de reacao em 20 sementes, dificuldade gradual, colisao continua, desvio, penalizacao unica, recuperacao e pool constante por 10 mil atualizacoes.');
