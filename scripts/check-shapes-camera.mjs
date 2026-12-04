import assert from 'node:assert/strict';
import {build} from 'esbuild';
const b=await build({stdin:{contents:`export {ShapesMovement} from './src/games/corrida-formas/interaction/movement.ts';export {frameShapesCamera} from './src/games/corrida-formas/three/camera.ts';export {createShapesCharacter} from './src/games/corrida-formas/three/runner.ts';export {ShapesRunnerAnimation} from './src/games/corrida-formas/three/runner-animation.ts';export {PerspectiveCamera,Box3,Vector3} from 'three';export {release} from './src/games/corrida-formas/three/primitives.ts';`,resolveDir:process.cwd()},bundle:true,write:false,platform:'node',format:'esm'});
const T=await import('data:text/javascript;base64,'+Buffer.from(b.outputFiles[0].text).toString('base64'));
for(const id of ['ninja','menina','menino','princesa','huck'])for(const fps of [20,30,60,120])for(const [width,height]of [[360,740],[390,844],[768,1024],[844,390],[1440,900]])for(const direction of [-1,1]){
 const model=T.createShapesCharacter(id),animation=new T.ShapesRunnerAnimation(model),m=new T.ShapesMovement(),camera=new T.PerspectiveCamera(48,1,.1,250),box=new T.Box3(),point=new T.Vector3();model.position.z=2;m.lane=-direction;m.x=-direction*4;m.cameraX=-direction*3.4;const action=direction===1?'right':'left';m.command(action);m.command(action);m.command('jump');
 for(let i=0;i<fps*1.2;i++){m.update(1/fps);model.position.x=m.x;animation.update(1/fps,m);T.frameShapesCamera(camera,width,height,m.cameraX);camera.updateMatrixWorld(true);model.updateMatrixWorld(true);box.setFromObject(model);for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z]){point.set(x,y,z).project(camera);assert.ok(Math.abs(point.x)<=1&&Math.abs(point.y)<=1,JSON.stringify({id,fps,width,height,direction,x:point.x,y:point.y}));}}
 T.release(model);
}
console.log('PASSOU: cinco personagens enquadrados durante pulo e troca dupla rapida nas duas direcoes, cinco resolucoes e 20/30/60/120 FPS.');
