import assert from 'node:assert/strict';
import { Group, Sphere, Vector3 } from 'three';
import { ChallengeManager } from '../src/games/fut-letras/domain/challenge.js';
import { LevelProgression } from '../src/games/fut-letras/domain/progression.js';
import { createRounds } from '../src/games/fut-letras/domain/rounds.js';
import { createFlight, flightPoint } from '../src/games/fut-letras/interaction/ball-movement.js';
import { segmentSphere, frameCollision, firstTarget } from '../src/games/fut-letras/interaction/target-collision.js';
import { initialTargetLayout, TARGET_PLANE_Z } from '../src/games/fut-letras/match-config.js';
import { CharacterAnimation } from '../src/games/fut-letras/interaction/character-animation.js';
const rig={torso:new Group(),head:new Group(),leftArm:new Group(),rightArm:new Group(),leftLeg:new Group(),rightLeg:new Group()};
const animation=new CharacterAnimation({root:new Group(),rig,updateIdle(){}});
animation.prepare(.48);assert.ok(Math.abs(rig.rightLeg.rotation.x+.65)<1e-9);
animation.kick(0);assert.ok(Math.abs(rig.rightLeg.rotation.x+.65)<1e-9,'A saída da bola coincide com o contato da perna, sem salto na pose.');
animation.kick(.24);assert.ok(Math.abs(rig.rightLeg.rotation.x+1.05)<1e-9);
for(const level of [1,2,3] as const){
  const game=new ChallengeManager(level,()=>.3);
  const expected=level===1?['A','E']:level===2?['I','O','U']:['A','E','I','O','U'];
  assert.deepEqual(game.rounds.map(round=>round.vowel),expected);
  for(let round=0;round<expected.length;round++){
    assert.ok(game.beginAim());const id=game.beginShot()!;assert.equal(game.beginShot(),null);game.fly();
    assert.ok(game.resolve(id,'goal'));assert.equal(game.resolve(id,'goal'),false);game.next();
  }
  assert.equal(game.score.points,expected.length*10);assert.equal(game.score.correct,expected.length);assert.equal(game.score.stars(expected.length),3);assert.equal(game.state.phase,'complete');
}
let retry=new ChallengeManager(1);
for(let i=0;i<3;i++){retry.beginAim();const id=retry.beginShot()!;retry.fly();retry.resolve(id,'saved');assert.equal(retry.attempts.remaining,2-i);retry.next();}
assert.equal(retry.roundIndex,0);assert.equal(retry.attempts.remaining,0);assert.equal(retry.score.points,0);assert.equal(retry.state.phase,'exhausted');assert.equal(retry.beginAim(),false);
retry.restartChallenge();assert.equal(retry.state.phase,'exhausted');
retry=new ChallengeManager(1);
retry.beginAim();let id=retry.beginShot()!;retry.fly();retry.resolve(id,'goal');retry.restartChallenge();
assert.equal(retry.roundIndex,1);assert.equal(retry.score.points,10);assert.equal(retry.attempts.remaining,3);
retry.state.paused=true;assert.equal(retry.beginAim(),false);retry.state.paused=false;
retry.beginAim();id=retry.beginShot()!;retry.restartChallenge();assert.equal(retry.resolve(id,'goal'),false);
for(let i=0;i<3;i++){retry.beginAim();const shot=retry.beginShot()!;retry.fly();retry.resolve(shot,'miss');retry.next();}
assert.equal(retry.roundIndex,1);assert.equal(retry.score.points,10);assert.equal(retry.attempts.remaining,0);assert.equal(retry.state.phase,'exhausted');
retry.restartGame();assert.equal(retry.score.points,0);assert.equal(retry.score.correct,0);assert.equal(retry.roundIndex,0);assert.equal(retry.attempts.remaining,3);assert.equal(retry.state.phase,'ready');
retry=new ChallengeManager(3);
for(const result of ['miss','goal','saved','goal','miss'] as const){retry.beginAim();const shot=retry.beginShot()!;retry.fly();retry.resolve(shot,result);retry.next();}
assert.equal(retry.state.phase,'exhausted');assert.equal(retry.score.correct,2);assert.equal(retry.score.points,20);assert.equal(retry.attempts.remaining,0);
const stored=new Map<string,string>();const storage={getItem:(key:string)=>stored.get(key)??null,setItem:(key:string,value:string)=>{stored.set(key,value);}};
const progress=new LevelProgression(storage);assert.ok(progress.canPlay(1));assert.equal(progress.canPlay(2),false);progress.complete(2);assert.equal(progress.canPlay(3),false);
progress.complete(1);assert.ok(new LevelProgression(storage).canPlay(2));progress.complete(2);assert.ok(new LevelProgression(storage).canPlay(3));
const corrupt=new LevelProgression({getItem:()=>'{"completedLevels":[2,3,"1"]}',setItem(){}});assert.equal(corrupt.canPlay(2),false);
const unavailable=new LevelProgression({getItem(){throw Error('blocked');},setItem(){throw Error('blocked');}});unavailable.complete(1);assert.ok(unavailable.canPlay(2));
for(const level of [2,3]as const){const rounds=createRounds(level,()=>.6);assert.equal(new Set(rounds.map(round=>round.vowel)).size,level===2?3:5);for(let index=0;index<rounds.length;index++){const round=rounds[index];assert.equal(new Set(round.layout.map(target=>target.position.join())).size,level===2?4:5);if(index)assert.notDeepEqual(round.layout.map(target=>target.position),rounds[index-1].layout.map(target=>target.position));}}
// The aiming plane must coincide with the visible targets, including the low I.
for(const config of initialTargetLayout)assert.equal(config.position[2],TARGET_PLANE_Z);
const targets=initialTargetLayout.map(config=>({config,root:new Group(),collider:new Sphere(new Vector3(...config.position),config.radius),feedback(){}}));
const lowI=targets.find(target=>target.config.vowel==='I')!;
for(const power of [0,.5,1])for(const [x,y] of [[0,0],[-.3,0],[.3,0],[0,-.3],[0,.3]]){
 const aim=lowI.collider.center.clone().add(new Vector3(x,y,0));
 const flight=createFlight(new Vector3(0,.6,-16),aim,power);
 assert.ok(flightPoint(flight,flight.duration).distanceTo(aim)<1e-9);
 let previous=flight.start,hit=null;
 for(let step=1;step<=160&&!hit;step++){const next=flightPoint(flight,flight.duration*step/160);hit=firstTarget(previous,next,targets);previous=next;}
 assert.equal(hit?.config.vowel,'I','A shot aimed inside I must hit I first at every power.');
}
const start=new Vector3(0,.6,-16),end=new Vector3(-4.6,3.8,-25.6);
const soft=createFlight(start,end,0),hard=createFlight(start,end,1);assert.ok(hard.duration<soft.duration);
assert.ok(flightPoint(hard,hard.duration).distanceTo(end)<1e-9);assert.ok(flightPoint(hard,hard.duration/2).y>(start.y+end.y)/2);
assert.ok(segmentSphere(new Vector3(-4.6,3.8,-20),new Vector3(-4.6,3.8,-30),new Sphere(end,.83))!==null);
assert.equal(segmentSphere(new Vector3(5,8,-20),new Vector3(5,8,-30),new Sphere(end,.83)),null);
assert.ok(frameCollision(new Vector3(6,3,-25),new Vector3(6,3,-29)));
assert.equal(frameCollision(new Vector3(0,3,-25),new Vector3(0,3,-29)),null);
console.log('PASSOU: trajetória, colisões, três tentativas com encerramento, reinício manual, bloqueio de chutes duplicados, níveis, estrelas e persistência.');

// Counts, requested vowels, distinct slots and guaranteed relocation after every goal.
for(const level of [1,2,3] as const)for(let seed=0;seed<200;seed++){
 let state=seed;const rounds=createRounds(level,()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/2**32;});
 for(let i=0;i<rounds.length;i++){const round=rounds[i],count=level===1?2:level===2?4:5;assert.equal(round.layout.length,count);assert.equal(new Set(round.layout.map(t=>t.vowel)).size,count);assert.ok(round.layout.some(t=>t.vowel===round.vowel));assert.equal(new Set(round.layout.map(t=>t.position.join())).size,count);if(i)for(const target of round.layout){const old=rounds[i-1].layout.find(t=>t.vowel===target.vowel);if(old)assert.notDeepEqual(target.position,old.position);}}
}
lowI.root.visible=false;assert.equal(firstTarget(lowI.collider.center,lowI.collider.center,[lowI]),null);lowI.root.visible=true;
console.log('PASSOU: 600 sequencias, alvos 2/4/5, vogal solicitada garantida, letras reposicionadas e alvos ocultos sem colisao.');
