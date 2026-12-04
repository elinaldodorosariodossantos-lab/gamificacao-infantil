import assert from 'node:assert/strict';
import {build} from 'esbuild';
const result=await build({stdin:{contents:`export {ObstacleField,obstacleKinds,sweptObstacle} from './src/games/corrida-numeros/interaction/obstacles.ts';export {CourseNumbers} from './src/games/corrida-numeros/interaction/course-numbers.ts';export {ObstacleView} from './src/games/corrida-numeros/three/obstacles.ts';`,resolveDir:process.cwd()},bundle:true,write:false,platform:'node',format:'esm'});
const {ObstacleField,obstacleKinds,sweptObstacle,ObstacleView,CourseNumbers}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
assert.equal(obstacleKinds.length,9);
for(const level of [1,2,3])for(let seed=1;seed<=40;seed++){let state=seed;const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/2**32),numbers=new CourseNumbers(1644,random),traffic=new ObstacleField(random,true,numbers.slots,level);assert.equal(traffic.rows[0].kinds[0],'car','Every race must begin with visible traffic');assert.ok(traffic.rows[0].distance<180);}
const field=new ObstacleField(()=>.4,true);
for(let i=0;i<20&&!field.rows.some(r=>r.kinds.includes('car'));i++)field.update(1,80,100,100);
const car=field.rows.find(r=>r.kinds.includes('car'));assert.ok(car,'Traffic must appear');assert.equal(car.lanes.length,1);assert.ok(!car.lanes.includes(car.safeLane));
for(const row of field.rows)if(row!==car)row.distance=car.distance+150;
const previous=car.distance;field.update(.1,3,100,100);assert.ok(Math.abs(car.distance-(previous-5.4))<1e-6,'Oncoming traffic approaches at 1.8 times road speed');
assert.ok(sweptObstacle(0,0,10,-10,0,'car'));assert.equal(sweptObstacle(-3.8,-3.8,10,-10,0,'car'),false);
car.distance=8;const x=car.lanes[0]*3.8;
const hit=field.update(.1,12,x,x).filter(e=>e.type==='hit'&&e.kind==='car');assert.equal(hit.length,1);assert.equal(field.update(.1,2,x,x).filter(e=>e.type==='hit').length,0);
const view=new ObstacleView();const parts=view.root.children.filter(m=>m.name==='obstacles-car');assert.ok(parts.length>0);assert.ok(parts.every(m=>m.geometry.attributes.position.count>0));
car.distance=40;view.sync([car],{sampleAhead(distance,lane,point,tangent){point.set(lane,0,-distance);tangent.set(0,0,-1);}});const matrix=parts[0].matrix.clone();parts[0].getMatrixAt(0,matrix);assert.ok(matrix.elements[0]<-.99&&matrix.elements[10]<-.99,'Traffic faces the player');
for(const fps of [30,60,120]){const f=new ObstacleField(()=>.4,true);for(const r of f.rows)if(r.id!==0)r.distance=1000+r.id*200;const initial=f.rows[0].distance;for(let i=0;i<fps;i++)f.update(1/fps,20/fps,100,100);assert.ok(Math.abs(f.rows[0].distance-(initial-36))<1e-6,'Oncoming speed must be frame independent');}
console.log('PASSOU: carros 3D, movimento relativo, duas faixas livres, colisao e desvio, impacto sem duplicacao e pools reutilizados.');
