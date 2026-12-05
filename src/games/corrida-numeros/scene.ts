import {RacePausePanel} from './pause-panel.js';
import {FinishLineView} from './three/finish-line.js';
import {raceLevels,RaceLevelRun,type RaceLevelId} from './levels.js';
import {LevelRunHud} from './level-run-hud.js';
import {RaceStart} from './interaction/race-start.js';
﻿import { ACESFilmicToneMapping, Box3, Color, Group, Fog, PCFShadowMap, PerspectiveCamera, Scene, SRGBColorSpace, WebGLRenderer } from 'three';
import { createCar, carRig, type CarAnimationRig } from './three/car.js';
import { createTrack, roadSpace, trackPath } from './three/track.js';
import { createEnvironment } from './three/environment.js';
import { frameCamera, projectedBounds } from './three/camera.js';
import { lighting } from './three/lighting.js';
import { release } from './three/model.js';
import { LateralMovement, lateralMotion } from './interaction/movement.js';
import { RaceControls } from './interaction/controls.js';
import { SpeedController } from './interaction/speed.js';
import { CircuitScroll } from './three/circuit-scroll.js';
import { ObstacleField } from './interaction/obstacles.js';
import { ObstacleView } from './three/obstacles.js';
import { ImpactEffect } from './three/impact.js';
import { ObstacleHud } from './obstacle-hud.js';
import { CourseNumbers } from './interaction/course-numbers.js';
import { NumberView } from './three/numbers.js';
import { CollectionEffect } from './three/collection-effect.js';
import { CollectionHud } from './collection-hud.js';


import { AudioManager,type RaceAudioPreferences } from './audio/audio-manager.js';
import { AudioPanel } from './audio/audio-panel.js';

const mounts = new WeakMap<HTMLCanvasElement, () => void>();
export function mountRace(canvas: HTMLCanvasElement,audioPreferences?:RaceAudioPreferences,options:{carColor?:string;level:RaceLevelId;onWin?:()=>void;restart?:()=>void}={level:1}): () => void {
  mounts.get(canvas)?.();
  const scene = new Scene();
  scene.background = new Color('#39b9ff');scene.fog = new Fog('#b5e5ff', 125, 280);
  const camera = new PerspectiveCamera(45, 1, .1, 900);
  const movement = new LateralMovement();
  const levelSpeed=raceLevels[options.level-1].speed;const speed = new SpeedController(levelSpeed);let endedTime=3.5,finished=false;
  const start=new RaceStart();speed.speed=0;speed.setActive(false);let visualSpeed=0;
  const courseLength=trackPath.getLength()*2;const numbers=new CourseNumbers(courseLength);
  const obstacles = new ObstacleField(Math.random,true,numbers.slots,options.level);
  const challenge=new RaceLevelRun(options.level,courseLength);
  let numberView:NumberView|undefined,collectionEffect:CollectionEffect|undefined;
  let obstacleView:ObstacleView|undefined,impact:ImpactEffect|undefined;
  let scroll: CircuitScroll | undefined, wheelPhase=0, focused=true, manualPaused=false, lastSpeed=-1;
  const finishLine=new FinishLineView();const carBounds=new Box3();let canvasWidth=0,canvasHeight=0;
  let renderer: WebGLRenderer | undefined, observer: ResizeObserver | undefined, controls: RaceControls | undefined;
  let car: Group | undefined, rig: CarAnimationRig | undefined;
  let disposeLight = () => {}, disposed = false, frame = 0, lastTime:number|null = null, frames = 0;
  const host = canvas.parentElement!;host.classList.add('race-level-game');
  const startOverlay=host.querySelector<HTMLElement>('[data-race-start]');const startLabel=host.querySelector<HTMLElement>('[data-start-label]');let lastStartLabel='';
  const obstacleHud=new ObstacleHud(host);
  const collectionHud=new CollectionHud(host);
  const challengeHud=new LevelRunHud(host,challenge,()=>options.restart?.());
  const audio=new AudioManager(audioPreferences);audio.setChallenge(numbers.next?.value??1,1);
  const audioPanel=new AudioPanel(host,audio,()=>({speed:speed.speed,target:numbers.next?.value??20,index:(numbers.next?.id??19)+1,running:!manualPaused&&start.running&&challenge.status==='playing'&&focused&&!document.hidden,phase:challenge.phase}));
  const pausePanel=new RacePausePanel(host,setPaused);
  const routeHint=host.querySelector<HTMLElement>('.race-drive-hint');let shownMetres=-1;if(routeHint){routeHint.innerHTML='<span data-course-distance></span><span class="race-course-meter" aria-hidden="true"><i data-course-fill></i></span>';routeHint.setAttribute('role','progressbar');routeHint.setAttribute('aria-label','N\u00fameros encontrados');routeHint.setAttribute('aria-valuemin','0');routeHint.setAttribute('aria-valuemax','20');}
  const courseDistance=host.querySelector<HTMLElement>('[data-course-distance]'),courseFill=host.querySelector<HTMLElement>('[data-course-fill]');
  const speedValue=host.querySelector<HTMLElement>('[data-race-speed]');
  const speedMeter=host.querySelector<HTMLElement>('.race-speed');
  const fail = (): void => {
    canvas.hidden = true;
    const error = host.querySelector<HTMLElement>('.race-error');if (error) error.hidden = false;
    const buttons = host.querySelector<HTMLElement>('.race-controls');if (buttons) buttons.hidden = true;
  };
  const dispose = (): void => {
    if (disposed) return;disposed = true;
    cancelAnimationFrame(frame);frame = 0;controls?.dispose();observer?.disconnect();obstacleHud.dispose();collectionHud.dispose();challengeHud.dispose();pausePanel.dispose();audioPanel.dispose();audio.dispose();
    document.removeEventListener('visibilitychange', visibility);window.removeEventListener('blur',blur);window.removeEventListener('focus',focus);canvas.removeEventListener('webglcontextlost', lost);
    disposeLight();release(scene);renderer?.renderLists.dispose();renderer?.dispose();renderer?.forceContextLoss();
    mounts.delete(canvas);canvas.dataset.disposed = 'true';document.dispatchEvent(new CustomEvent('race-scene-disposed'));
  };
  const lost = (event: Event): void => { event.preventDefault();dispose();fail(); };
  function render(): void {
    if (disposed || !renderer || !car || document.hidden) return;
    if (!canvasWidth || !canvasHeight) return;
    frameCamera(camera, canvasWidth, canvasHeight, movement.cameraX,visualSpeed);
    renderer.render(scene, camera);frames++;
    Object.assign(canvas.dataset, {
      racePhase:manualPaused?'paused':start.running?'running':'countdown',paused:String(manualPaused||!focused||document.hidden), countdown:String(start.remaining), cameraFov:String(camera.fov), finishLineVisible:String(finishLine.root.visible),scenery:'turbo',renderer: 'three', calls: String(renderer.info.render.calls), triangles: String(renderer.info.render.triangles),
      carBounds: JSON.stringify(projectedBounds(camera, carBounds.setFromObject(car))),
      x: String(movement.x), cameraX: String(movement.cameraX), yaw: String(movement.yaw), roll: String(movement.roll),
      steer: String(movement.steer), wheelAngle: String(movement.wheelAngle+wheelPhase), direction: String(controls?.direction ?? 0),
      limit: String(lateralMotion.limit), frames: String(frames),
      speed: String(speed.speed), level:String(options.level),levelStatus:challenge.status,levelHits:String(challenge.hits),foundNumbers:JSON.stringify([...challenge.found]),speedMax: String(levelSpeed/3.6), routeDistance:String(challenge.distance),routeRemaining:String(challenge.remainingDistance),routeLength:String(courseLength),trackLength:String(scroll?.length??0),trackPhase: String(scroll?.phase??0),
      geometries: String(renderer.info.memory.geometries), textures: String(renderer.info.memory.textures),
    });
    if(frames===1||frames%4===0)canvas.dataset.obstacles=JSON.stringify(obstacles.rows.map(row=>({id:row.id,generation:row.generation,distance:row.distance,lanes:row.lanes,kinds:row.kinds,safeLane:row.safeLane,hitSlot:row.hitSlot,passed:row.passed})));
    if(frames===1||frames%4===0)canvas.dataset.numbers=JSON.stringify(numbers.slots.map(slot=>({id:slot.id,generation:slot.generation,value:slot.value,lane:slot.lane,distance:slot.distance,collected:slot.collected,vanish:slot.vanish})));
    canvas.dataset.challengeTarget=String(challenge.target);canvas.dataset.challengeIndex=String(challenge.index);canvas.dataset.challengePhase=challenge.phase;
    canvas.dataset.collectionCount=String(numbers.history.length);canvas.dataset.numberTime=String(numbers.time);
    if(frames===1||frames%10===0)audioPanel.diagnostics();
    const metres=Math.round(challenge.distance);if(metres!==shownMetres){shownMetres=metres;if(courseDistance)courseDistance.textContent=challenge.finishDistance===null?'Encontre os 20 n\u00fameros':'Chegada em '+Math.ceil(challenge.remainingDistance)+' m';courseFill?.style.setProperty('transform','scaleX('+challenge.found.size/20+')');routeHint?.setAttribute('aria-valuenow',String(challenge.found.size));}
    canvas.dataset.impact=String(impact?.remaining??0);canvas.dataset.obstacleGap=String(obstacles.gap);canvas.dataset.obstaclePairChance=String(obstacles.pairChance);
    if(lastSpeed!==speed.kmh){lastSpeed=speed.kmh;if(speedValue)speedValue.textContent=String(lastSpeed);speedMeter?.setAttribute('aria-valuemax',String(levelSpeed));speedMeter?.setAttribute('aria-valuenow',String(lastSpeed));speedMeter?.style.setProperty('--speed-progress',String(lastSpeed/levelSpeed));}
  }
  function tick(time: number): void {
    frame = 0;if (disposed || document.hidden || manualPaused || !focused) return;
    const elapsed=lastTime===null?0:Math.max(0,(time-lastTime)/1000),dt=Math.min(.1,elapsed);lastTime=time;
    const launched=start.update(elapsed,focused);if(launched){speed.speed=levelSpeed/3.6;speed.setActive(true);audio.beginRace();document.dispatchEvent(new CustomEvent('race-started'));}
    if(lastStartLabel!==start.label){lastStartLabel=start.label;const caption=startOverlay?.querySelector('span');if(caption)caption.textContent='Prepare-se!';if(startLabel)startLabel.textContent=lastStartLabel;if(startOverlay)startOverlay.hidden=!lastStartLabel;host.classList.toggle('is-counting',!start.running);}
    if(!start.running){render();frame=requestAnimationFrame(tick);return;}
    if(challenge.status!=='playing'){endedTime=Math.max(0,endedTime-dt);const coast=challenge.status==='won'?finishLine.update(dt):0;if(coast>0){scroll?.update(coast);wheelPhase=(wheelPhase-coast/lateralMotion.wheelRadius)%(Math.PI*2);if(rig)for(const wheel of rig.wheels)wheel.rotation.x=movement.wheelAngle+wheelPhase;}speed.speed=dt>0?coast/dt:0;challengeHud.update(dt);impact?.update(dt,movement.x);collectionEffect?.update(dt);render();if(endedTime>0)frame=requestAnimationFrame(tick);return;}
    visualSpeed+=(Math.min(1,speed.speed/(100/3.6))-visualSpeed)*(1-Math.exp(-dt*2));host.classList.toggle('is-top-speed',speed.speed>=(levelSpeed-.5)/3.6);host.style.setProperty('--race-rush',String(Math.max(0,(visualSpeed-.55)*.22)));
    challenge.update(dt);if(numbers.next)audio.setChallenge(numbers.next.value,numbers.next.id+1);
    const previousX=movement.x;const direction = controls?.direction ?? 0;movement.update(dt, direction);
    const travelled=Math.min(speed.update(dt),challenge.remainingDistance);scroll?.update(travelled);wheelPhase=(wheelPhase-travelled/lateralMotion.wheelRadius)%(Math.PI*2);
    if(scroll){
      const events=obstacles.update(dt,travelled,previousX,movement.x,numbers.slots);
      for(const event of events){
        if(event.type==='hit'&&challenge.hit(event.row+':'+event.generation,event.kind)){speed.impact();impact?.trigger();obstacleHud.impact();audio.impact();}
        document.dispatchEvent(new CustomEvent('race-obstacle-'+event.type,{detail:{...event,speed:speed.speed}}));
      }
      obstacleView?.sync(obstacles.rows,scroll);
      const collected=numbers.update(dt,travelled,previousX,movement.x,obstacles.rows);
      for(const record of collected){
        const speedBefore=speed.speed;const verdict=challenge.collect(record);audio.collection(verdict,record.value,true);collectionHud.collect(record,verdict);collectionEffect?.trigger(record.lane*3.8,verdict==='correct');
        document.dispatchEvent(new CustomEvent('race-challenge-collection',{detail:{...record,verdict,target:challenge.target,index:challenge.index,phase:challenge.phase,speedBefore,speedAfter:speed.speed}}));
        document.dispatchEvent(new CustomEvent('race-number-collected',{detail:record}));
      }
      challenge.advance(travelled);if(challenge.remainingDistance<=180&&!finishLine.root.visible)finishLine.show(scroll,challenge.remainingDistance,3);numberView?.sync(numbers.slots,scroll,numbers.time);challengeHud.render();
    }
    impact?.update(dt,movement.x);obstacleHud.update(dt);collectionEffect?.update(dt);collectionHud.update(dt,obstacleHud.active);
    if (car && rig) {
      car.position.x = movement.x;car.rotation.y = movement.yaw+(impact?.yaw??0);rig.body.rotation.z = movement.roll+(impact?.roll??0);rig.body.position.y=impact?.bounce??0;
      for (const front of rig.front) front.rotation.y = movement.steer;
      for (const wheel of rig.wheels) wheel.rotation.x = movement.wheelAngle+wheelPhase;
    }
    if(challenge.status!=='playing'&&!finished){finished=true;pausePanel.setEnabled(false);speed.speed=0;speed.setActive(false);controls?.setEnabled(false);if(challenge.status==='won'){if(scroll)finishLine.show(scroll,0,3);if(numberView)numberView.root.visible=false;if(obstacleView)obstacleView.root.visible=false;options.onWin?.();}audio.endRace(challenge.status==='won',challenge.lossReason==='missing'?20-challenge.found.size:0);challengeHud.render();document.dispatchEvent(new CustomEvent('race-level-ended',{detail:{level:options.level,status:challenge.status,found:[...challenge.found],hits:challenge.hits}}));}
    audio.update(speed.speed);render();
    if (challenge.status!=='playing' || speed.active || challenge.remaining>0 || collectionHud.active || (collectionEffect?.remaining??0)>0 || obstacleHud.active || (impact?.remaining??0)>0 || speed.speed>0 || movement.canMove(direction) || movement.settling) frame = requestAnimationFrame(tick);
  }
  function wake(): void {
    if (!disposed && !document.hidden && focused && !manualPaused && !frame) { lastTime = null;frame = requestAnimationFrame(tick); }
  }
  function setPaused(paused:boolean):void {if(disposed||challenge.status!=='playing')return;manualPaused=paused;controls?.setEnabled(!paused&&focused&&!document.hidden);speed.setActive(!paused&&focused&&!document.hidden&&start.running);audio.setRunning(!paused&&focused&&!document.hidden&&start.running);pausePanel.show(paused);if(paused){cancelAnimationFrame(frame);frame=0;render();audioPanel.diagnostics();}else wake();}
  function blur():void {focused=false;controls?.setEnabled(false);speed.setActive(false);audio.setRunning(false);cancelAnimationFrame(frame);frame=0;render();}
  function focus():void {focused=true;controls?.setEnabled(!manualPaused);speed.setActive(!manualPaused&&start.running&&challenge.status==='playing'&&!document.hidden);audio.setRunning(!manualPaused&&start.running&&challenge.status==='playing'&&!document.hidden);wake();}
  function visibility(): void {controls?.setEnabled(!manualPaused&&!document.hidden&&focused);speed.setActive(!manualPaused&&start.running&&challenge.status==='playing'&&!document.hidden&&focused);audio.setRunning(!manualPaused&&start.running&&challenge.status==='playing'&&!document.hidden&&focused);cancelAnimationFrame(frame);frame=0;if(!document.hidden)wake();}
  function resize(): void {
    if (!renderer || disposed) return;
    const rect = canvas.getBoundingClientRect();canvasWidth=rect.width;canvasHeight=rect.height;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));renderer.setSize(rect.width, rect.height, false);render();
  }
  mounts.set(canvas, dispose);
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' });
    renderer.outputColorSpace = SRGBColorSpace;renderer.toneMapping = ACESFilmicToneMapping;renderer.toneMappingExposure = .95;
    renderer.shadowMap.enabled = true;renderer.shadowMap.type = PCFShadowMap;
    disposeLight = lighting(scene, renderer);
    car = createCar(options.carColor);canvas.dataset.carColor=options.carColor??'#087ef5';rig = carRig(car);
    const world=new Group();world.name='moving-race-world';world.add(createEnvironment(),createTrack());
    scene.add(world,car);scroll=new CircuitScroll(world);world.add(finishLine.root);
    obstacleView=new ObstacleView();world.add(obstacleView.root);obstacleView.sync(obstacles.rows,scroll);
    impact=new ImpactEffect();scene.add(impact.root);
    numberView=new NumberView(numbers.slots.length);world.add(numberView.root);numberView.sync(numbers.slots,scroll,0);
    collectionEffect=new CollectionEffect();scene.add(collectionEffect.root);
    const anchors = new Group();anchors.name = 'future-race-objects';world.add(anchors);
    canvas.dataset.lanes = String(roadSpace.lanes);
    controls = new RaceControls(host, wake);
    observer = new ResizeObserver(resize);observer.observe(canvas);
    document.addEventListener('visibilitychange', visibility);window.addEventListener('blur',blur);window.addEventListener('focus',focus);canvas.addEventListener('webglcontextlost', lost);
    pausePanel.setEnabled(true);resize();wake();
  } catch { dispose();fail(); }
  return dispose;
}
