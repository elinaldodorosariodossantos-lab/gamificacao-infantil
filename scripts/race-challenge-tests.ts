import assert from 'node:assert/strict';
import { NumericChallenges } from '../src/games/corrida-numeros/interaction/challenges.js';
import { NumberField,numberRules,type CollectibleNumber,type NumberCollection } from '../src/games/corrida-numeros/interaction/numbers.js';
import { ObstacleField } from '../src/games/corrida-numeros/interaction/obstacles.js';
function seeded(seed:number){return()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);}
const c=new NumericChallenges(seeded(10)),target=c.target;
const record=(value:CollectibleNumber,sequence:number):NumberCollection=>({id:sequence%5,generation:Math.floor(sequence/5),sequence,value,lane:0});
const wrong=(target===1?2:1)as CollectibleNumber;
assert.equal(c.collect(record(wrong,1)),'wrong');assert.equal(c.phase,'active');assert.equal(c.index,1);assert.equal(c.target,target);
c.update(120);assert.equal(c.target,target);assert.equal(c.index,1,'No timeout may skip an unfinished challenge.');
assert.equal(c.collect(record(target,1)),'duplicate');assert.equal(c.phase,'active');
assert.equal(c.collect(record(target,2)),'correct');assert.equal(c.phase,'success');assert.equal(c.index,1);
c.update(.5);assert.equal(c.phase,'success');assert.equal(c.target,target);assert.equal(c.collect(record(wrong,3)),'neutral');
c.update(.749);assert.equal(c.index,1);c.update(.002);assert.equal(c.index,2);assert.notEqual(c.target,target);assert.equal(c.phase,'active');
assert.equal(c.collect(record(target,2)),'duplicate');
const sequence=(seed:number)=>{const game=new NumericChallenges(seeded(seed)),values:number[]=[];for(let i=1;i<=50;i++){values.push(game.target);assert.equal(game.collect(record(game.target,i)),'correct');game.update(1.25);}return values;};
const a=sequence(7);assert.deepEqual(a,sequence(7));for(let i=1;i<a.length;i++)assert.notEqual(a[i],a[i-1]);for(let i=0;i<50;i+=10)assert.equal(new Set(a.slice(i,i+10)).size,10);
for(let seed=1;seed<=12;seed++){
 const obstacles=new ObstacleField(seeded(seed)),numbers=new NumberField(obstacles.rows,seeded(seed+500));
 for(let step=0;step<3000;step++){
  obstacles.update(.1,2.78,0,0);numbers.update(.1,2.78,0,0,obstacles.rows);
  const requested=(1+Math.floor(step/30)%10)as CollectibleNumber;
  const visible=numbers.slots.filter(slot=>slot.distance<=numberRules.visibleAhead).map(slot=>({id:slot.id,generation:slot.generation,value:slot.value}));
  assert.equal(numbers.setTarget(requested),true,'Every active target must have a safe reusable slot.');
  assert.ok(numbers.slots.some(slot=>!slot.collected&&slot.value===requested&&slot.distance>6));
  for(const old of visible){const slot=numbers.slots.find(slot=>slot.id===old.id)!;assert.equal(slot.value,old.value,'Visible numbers must never change to a new target.');assert.equal(slot.generation,old.generation);}
  assert.equal(numbers.slots.length,numberRules.pool);
 }
}
console.log('PASSOU: alvo 1-10, distratores sem avancar, duplicacao ignorada, sucesso/espera/proximo, aleatoriedade reproduzivel sem repeticao imediata e alvo disponivel sem trocar objetos visiveis em 12 sementes.');
