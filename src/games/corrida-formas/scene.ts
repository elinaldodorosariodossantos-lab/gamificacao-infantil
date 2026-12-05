import {ShapesTarget} from './target.js';
import {ShapesEndlessHud} from './endless-hud.js';
import {ShapesSessionPanel} from './session-panel.js';
import {ShapesAudio} from './audio/audio-manager.js';
import {ShapesAudioPanel} from './audio/audio-panel.js';
import {ShapesCollectibleField} from './interaction/collectibles.js';
import {ShapesCollectibleView} from './three/collectibles.js';
import {ShapesCollectionHud} from './collection-hud.js';
import {ShapesObstacleField,shapesColliderHeight,type ShapesCollider} from './interaction/obstacles.js';
import {ShapesObstacleView} from './three/obstacles.js';
import {ShapesObstacleFeedback} from './obstacle-feedback.js';
import {ShapesRunSpeed,shapesSpeedRules} from './interaction/speed.js';
import {ShapesWorldScroll} from './three/world-scroll.js';
import type {ShapesCharacterId} from './characters.js';
import {ACESFilmicToneMapping,Box3,Color,DirectionalLight,Fog,Group,HemisphereLight,PCFSoftShadowMap,PerspectiveCamera,Scene,SRGBColorSpace,Vector3,WebGLRenderer} from 'three';
import {createShapesTrack,shapesTrack} from './three/track.js';
import {createShapesScenery} from './three/scenery.js';
import {createShapesCharacter} from './three/runner.js';
import {frameShapesCamera} from './three/camera.js';
import {release} from './three/primitives.js';
import {ShapesMovement} from './interaction/movement.js';
import {ShapesControls} from './interaction/controls.js';
import {ShapesRunnerAnimation} from './three/runner-animation.js';
const mounts=new WeakMap<HTMLCanvasElement,()=>void>();
/** The character stays in camera space while fixed world pools move toward it. */
export function mountShapes(canvas:HTMLCanvasElement,character:ShapesCharacterId='menino',options:{autoStart?:boolean;gesture?:Event;skipIntro?:boolean;target?:ShapesTarget}={}):()=>void {
 mounts.get(canvas)?.();
 const host=canvas.closest<HTMLElement>('.shapes-page')!;for(const selector of ['[data-shapes-last]','[data-shapes-collection]','[data-shapes-impact]','[data-shapes-challenge-feedback]']){const element=host.querySelector<HTMLElement>(selector);if(element)element.hidden=true;}host.classList.remove('is-shapes-impact','is-session-paused');const audioControls=host.querySelector<HTMLElement>('.shapes-audio');if(audioControls)audioControls.hidden=false;const errorMessage=host.querySelector<HTMLElement>('.shapes-error');if(errorMessage)errorMessage.hidden=true;
 const scene=new Scene(),camera=new PerspectiveCamera(48,1,.1,250),abort=new AbortController(),movement=new ShapesMovement(),speed=new ShapesRunSpeed(),obstacles=new ShapesObstacleField(),obstacleView=new ShapesObstacleView(),feedback=new ShapesObstacleFeedback(host),collectibles=new ShapesCollectibleField(obstacles.slots),collectibleView=new ShapesCollectibleView(),collectionHud=new ShapesCollectionHud(host),audio=new ShapesAudio(),audioPanel=new ShapesAudioPanel(host,audio),endlessHud=new ShapesEndlessHud(host,restartRace);
 const beforeBody:ShapesCollider={x:0,y:0,height:2.85},afterBody:ShapesCollider={x:0,y:0,height:2.85};const target=options.target??new ShapesTarget();collectibles.setTarget(target.target);endlessHud.target(target.target,target.progress,target.required);let impactCount=0,manualPaused=false,ended=false,cameraHeight=0;
 let renderer:WebGLRenderer|undefined,observer:ResizeObserver|undefined,controls:ShapesControls|undefined,disposed=false,renders=0,frame=0,lastTime=0,focused=true,width=0,height=0;
 const startOverlay=host.querySelector<HTMLElement>('[data-shapes-start]')!,startButton=host.querySelector<HTMLButtonElement>('[data-shapes-start-button]')!,speedValue=host.querySelector<HTMLElement>('[data-shapes-speed]')!,speedMeter=host.querySelector<HTMLElement>('.shapes-speed')!;let lastHudSpeed=-1;startOverlay.hidden=false;startButton.disabled=true;setIntro(true);
 const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
 scene.background=new Color('#20b6f8');scene.fog=new Fog('#a4def2',100,235);
 const fail=()=>{sessionPanel.show(false);const pauseButton=host.querySelector<HTMLButtonElement>('[data-shapes-pause]');if(pauseButton)pauseButton.disabled=true;const audioControls=host.querySelector<HTMLElement>('.shapes-audio');if(audioControls)audioControls.hidden=true;canvas.hidden=true;const error=host.querySelector<HTMLElement>('.shapes-error');if(error)error.hidden=false;const buttons=host.querySelector<HTMLElement>('.shapes-controls');if(buttons)buttons.hidden=true;startOverlay.hidden=true;};
 const sun=new DirectionalLight('#fff5df',2.8);sun.position.set(-18,30,12);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-28;sun.shadow.camera.right=28;sun.shadow.camera.top=32;sun.shadow.camera.bottom=-32;sun.shadow.camera.far=95;sun.shadow.normalBias=.035;sun.shadow.bias=-.00015;sun.target.position.set(0,0,-16);
 const runner=createShapesCharacter(character),animation=new ShapesRunnerAnimation(runner),anchor=new Group();anchor.name='controlled-runner';anchor.position.z=shapesTrack.playerZ;anchor.add(runner);
 const track=createShapesTrack(),scroll=new ShapesWorldScroll(track,createShapesScenery(render));
 scene.add(new HemisphereLight('#d5eeff','#729449',1.5),sun,sun.target,track,scroll.scenery,anchor,obstacleView.root,collectibleView.root);
 obstacleView.sync(obstacles.slots,0,0,0);collectibleView.sync(collectibles.slots,0,false,target.target);
 const bounds=new Box3(),points=Array.from({length:8},()=>new Vector3()),lanePoint=new Vector3();
 function setIntro(visible:boolean):void {host.classList.toggle('is-shapes-intro',visible);for(const selector of ['.shapes-controls','.shapes-audio','.shapes-back','.shapes-pause']){const element=host.querySelector<HTMLElement>(selector);if(element)element.inert=visible;}}
 function render():void {
  if(disposed||!renderer||document.hidden||!width||!height)return;
  frameShapesCamera(camera,width,height,movement.cameraX,cameraHeight);renderer.render(scene,camera);renders++;
  Object.assign(canvas.dataset,{renderer:'three',character,runPaused:String(manualPaused||!focused||document.hidden),runEnded:String(ended),collisionsLeft:String(2-impactCount),collections:String(target.total),pickups:String(collectibles.sequence),targetShape:target.target,targetProgress:String(target.progress),targetRequired:String(target.required),wrongShapes:String(target.mistakes),wrongShapesLeft:String(target.maxMistakes-target.mistakes),lastShape:collectibles.last?.kind??'',obstacleImpacts:String(impactCount),impactRemaining:String(obstacles.impactRemaining),lanes:'3',playerX:String(movement.x),playerY:String(movement.y),targetLane:String(movement.lane),action:movement.action,cameraX:String(movement.cameraX),static:'false',trackStatic:String(!speed.started),trackPhase:String(scroll.trackPhase),sceneryPhase:String(scroll.sceneryPhase),runStarted:String(speed.started),runStarts:String(speed.starts),runSpeed:String(speed.speed),runSpeedMax:String(shapesSpeedRules.max),runDistance:String(speed.distance),runElapsed:String(speed.elapsed),trackSegments:String(track.children.length),sceneryCopies:'2',renders:String(renders),calls:String(renderer.info.render.calls),triangles:String(renderer.info.render.triangles),geometries:String(renderer.info.memory.geometries)});
  canvas.dataset.obstacles=JSON.stringify(obstacles.slots.map(slot=>({id:slot.id,generation:slot.generation,kind:slot.kind,lane:slot.lane,distance:slot.distance,hit:slot.hit,passed:slot.passed})));
  const kmh=Math.round(speed.speed*3.6);if(kmh!==lastHudSpeed){lastHudSpeed=kmh;speedValue.textContent=String(kmh);speedValue.style.fontSize=kmh>=1000?'.95rem':kmh>=100?'1.2rem':'';speedMeter.setAttribute('aria-label',String(kmh)+' km/h');}
  if(renders===1||renders%4===0){
   host.dataset.shapesAudioInfo=JSON.stringify(audio.diagnostics);
   canvas.dataset.collectibles=JSON.stringify(collectibles.slots);
   bounds.setFromObject(anchor);let index=0;for(const x of [bounds.min.x,bounds.max.x])for(const y of [bounds.min.y,bounds.max.y])for(const z of [bounds.min.z,bounds.max.z])points[index++].set(x,y,z).project(camera);
   canvas.dataset.playerBounds=JSON.stringify({left:Math.min(...points.map(p=>(p.x+1)/2)),right:Math.max(...points.map(p=>(p.x+1)/2)),top:Math.min(...points.map(p=>(1-p.y)/2)),bottom:Math.max(...points.map(p=>(1-p.y)/2))});
   canvas.dataset.laneCenters=JSON.stringify(shapesTrack.laneCenters.map(x=>{lanePoint.set(x,.1,-6).project(camera);return{x:(lanePoint.x+1)/2,y:(1-lanePoint.y)/2};}));
  }
 }
 function endRace(reason:string):void {if(ended)return;ended=true;controls?.reset();sessionPanel.setStarted(false);feedback.update(0);audio.endRun();sessionPanel.show(false);endlessHud.over(target.total,reason);}
 function advance(dt:number):void {
  collectibles.reducedMotion=motionPreference.matches;beforeBody.x=movement.x;beforeBody.y=movement.y;beforeBody.height=shapesColliderHeight(movement.duck);
  const wasAirborne=!movement.grounded;const travelled=speed.update(dt);scroll.update(travelled);movement.update(dt,x=>obstacles.supportAt(x,travelled));cameraHeight+=(movement.viewHeight-cameraHeight)*(1-Math.exp(-dt*14));
  afterBody.x=movement.x;afterBody.y=movement.y;afterBody.height=shapesColliderHeight(movement.duck);
  for(const hit of obstacles.update(dt,travelled,speed.speed,beforeBody,afterBody)){impactCount++;endlessHud.impact(impactCount);document.dispatchEvent(new CustomEvent('shapes-obstacle-hit',{detail:hit}));
   if(impactCount>=2){endRace('Duas colisões com obstáculos.');break;}
   feedback.show(hit.kind);audio.play('impact');const escape=([-1,0,1] as const).filter(lane=>obstacles.slots.every(slot=>slot.lane!==lane||Math.abs(slot.distance)> (slot.kind==='ride'?21:3)+5)).sort((a,b)=>Math.abs(a-movement.lane)-Math.abs(b-movement.lane));if(escape.length)movement.lane=escape[0];
  }
  if(ended)return;
  for(const record of collectibles.update(dt,travelled,obstacles.slots,beforeBody,afterBody,obstacles.impactRemaining>0,wasAirborne||!movement.grounded)){const requested=target.target,correct=target.collect(record.kind);collectibleView.collect(record,collectibles.time);collectionHud.collect(record,correct?undefined:requested);if(correct){endlessHud.collect(target.total);endlessHud.target(target.target,target.progress,target.required);collectibles.setTarget(target.target);}else endlessHud.mistakes(target.mistakes);audio.play(correct?'correct':'other');document.dispatchEvent(new CustomEvent('shapes-shape-collected',{detail:{...record,requested,correct,progress:target.progress,required:target.required,mistakes:target.mistakes,total:target.total,target:target.target}}));if(target.failed){endRace('Você coletou 3 formas diferentes da indicada.');break;}}
  collectionHud.update(dt,obstacles.impactRemaining>0);anchor.position.x=movement.x;animation.update(dt,movement,motionPreference.matches,speed.speed);
 }
 function tick(time:number):void {
  frame=0;if(disposed||document.hidden||!focused||manualPaused||ended||!speed.started)return;let remaining=Math.max(0,Math.min(.25,(time-lastTime)/1000));lastTime=time;
  // Keep collision/movement steps small without slowing the simulation at 4?20 FPS.
  while(remaining>1e-8&&!ended){const dt=Math.min(.05,remaining);advance(dt);remaining-=dt;}
  if(obstacles.impactRemaining>0&&!motionPreference.matches){const strength=obstacles.impactRemaining/.7;runner.rotation.z+=Math.sin(obstacles.impactRemaining*35)*.065*strength;runner.position.y+=Math.sin((1-strength)*Math.PI)*.08;}
  collectibleView.sync(collectibles.slots,collectibles.time,motionPreference.matches,target.target);
  obstacleView.sync(obstacles.slots,obstacles.impactRemaining,movement.x,movement.y);feedback.update(obstacles.impactRemaining);host.classList.toggle('is-shapes-impact',obstacles.impactRemaining>0);render();if(!ended)frame=requestAnimationFrame(tick);
 }
 function wake():void {if(!disposed&&!document.hidden&&focused&&!manualPaused&&!ended&&speed.started&&!frame){lastTime=performance.now();audio.setRunning(true);frame=requestAnimationFrame(tick);}}
 function startRace(event?:Event):void {if(disposed||!speed.start())return;startButton.disabled=true;startOverlay.hidden=true;setIntro(false);canvas.tabIndex=-1;canvas.focus({preventScroll:true});controls?.reset();sessionPanel.setStarted(true);wake();render();if(event?.isTrusted)void audio.unlock();}
 function pause():void {audio.setRunning(false);controls?.reset(true);if(speed.started&&!ended)sessionPanel.show(true);cancelAnimationFrame(frame);frame=0;movement.cancelActions();animation.update(.05,movement,true,speed.speed);render();}
 function visibility():void {if(document.hidden)pause();else if(!manualPaused&&!ended&&focused){sessionPanel.show(false);wake();}}
 function resize():void {if(!renderer||disposed)return;const r=canvas.getBoundingClientRect();width=r.width;height=r.height;if(!width||!height)return;renderer.setPixelRatio(Math.min(devicePixelRatio,width<600?1.25:1.5));renderer.setSize(width,height,false);render();}
 function dispose():void {if(disposed)return;disposed=true;cancelAnimationFrame(frame);frame=0;controls?.dispose();sessionPanel.dispose();endlessHud.dispose();audioPanel.dispose();audio.dispose();setIntro(false);host.dataset.shapesAudioInfo=JSON.stringify(audio.diagnostics);observer?.disconnect();abort.abort();sun.shadow.dispose();release(scene);renderer?.renderLists.dispose();renderer?.dispose();renderer?.forceContextLoss();mounts.delete(canvas);canvas.dataset.disposed='true';}
 function restartRace(event:Event):void {if(disposed||!speed.started||(!manualPaused&&!ended))return;const fresh=document.createElement('canvas');fresh.className=canvas.className;fresh.setAttribute('role','img');fresh.setAttribute('aria-label',canvas.getAttribute('aria-label')??'Corrida das Formas');canvas.replaceWith(fresh);dispose();mountShapes(fresh,character,{autoStart:true,gesture:event,skipIntro:true});}
 const sessionPanel=new ShapesSessionPanel(host,{pause:()=>{if(!speed.started||disposed||ended)return;manualPaused=true;pause();sessionPanel.show(true,true);host.querySelector<HTMLButtonElement>('[data-shapes-resume]')?.focus({preventScroll:true});},resume:event=>{if(disposed||ended||!speed.started||document.hidden)return;manualPaused=false;focused=true;sessionPanel.show(false,true);controls?.reset();wake();if(event.isTrusted)void audio.unlock();},restart:restartRace});
 const lost=(event:Event)=>{event.preventDefault();dispose();fail();};
 mounts.set(canvas,dispose);
 try{
  renderer=new WebGLRenderer({canvas,antialias:true,powerPreference:'low-power'});renderer.outputColorSpace=SRGBColorSpace;renderer.toneMapping=ACESFilmicToneMapping;renderer.toneMappingExposure=1;renderer.shadowMap.enabled=true;renderer.shadowMap.type=PCFSoftShadowMap;
  controls=new ShapesControls(host,action=>{if(speed.started&&focused&&!manualPaused&&!ended&&!document.hidden&&movement.command(action)&&action==='jump')audio.play('jump');},()=>movement.cancelActions());
  const unlockAudio=(event:Event)=>{if(event.isTrusted&&speed.started&&focused&&!manualPaused&&!document.hidden)void audio.unlock();};for(const type of ['pointerdown','pointerup','click'])host.addEventListener(type,unlockAudio,{capture:true,signal:abort.signal});window.addEventListener('keydown',unlockAudio,{capture:true,signal:abort.signal});
  observer=new ResizeObserver(resize);observer.observe(canvas);canvas.addEventListener('webglcontextlost',lost,{signal:abort.signal});document.addEventListener('visibilitychange',visibility,{signal:abort.signal});window.addEventListener('blur',()=>{focused=false;pause();},{signal:abort.signal});window.addEventListener('focus',()=>{focused=true;if(!manualPaused&&!ended){sessionPanel.show(false);wake();}} ,{signal:abort.signal});startButton.addEventListener('click',startRace,{signal:abort.signal});startButton.disabled=false;resize();startOverlay.addEventListener('keydown',event=>{if(event.key!=='Tab')return;const back=startOverlay.querySelector<HTMLAnchorElement>('a')!;if(event.shiftKey&&document.activeElement===back){event.preventDefault();startButton.focus();}else if(!event.shiftKey&&document.activeElement===startButton){event.preventDefault();back.focus();}},{signal:abort.signal});if(options.autoStart&&options.skipIntro)startRace(options.gesture);else startButton.focus({preventScroll:true});
 }catch{dispose();fail();}
 return ()=>{const active=host.querySelector<HTMLCanvasElement>('.shapes-canvas');if(active)mounts.get(active)?.();};
}
