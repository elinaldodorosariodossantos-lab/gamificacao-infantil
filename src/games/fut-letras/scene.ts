import { ACESFilmicToneMapping, Box3, Color, DirectionalLight, Fog, HemisphereLight, PerspectiveCamera, PCFShadowMap, Scene, SRGBColorSpace, Vector3, WebGLRenderer } from 'three';
import { createBall } from './three/ball.js';
import { frameCamera } from './three/camera.js';
import { createField } from './three/field.js';
import { createGoal } from './three/goal.js';
import { createGoalkeeper } from './three/goalkeeper.js';
import { disposeSceneResources } from './three/resources.js';
import { createStadium } from './three/stadium.js';
import { createFootballCharacter, type FootballCharacter } from './three/character.js';
import { createVowelTargets, type VowelTargetsModel } from './three/targets.js';
import { initialTargetLayout, penaltySetup } from './match-config.js';
import { MatchController } from './match-controller.js';
import type { LevelId } from './levels.js';
import type { LevelProgression } from './domain/progression.js';
import type { AudioPreferences } from './interaction/audio-controller.js';
import { installStudio } from './three/studio.js';

const mounts = new WeakMap<HTMLCanvasElement, () => void>();
export interface SceneOptions {level?:LevelId;progression?:LevelProgression;audioPreferences?:AudioPreferences}
export function mountScene(canvas: HTMLCanvasElement, options:SceneOptions = {}): () => void {
  mounts.get(canvas)?.();
  const mode = canvas.dataset.scene === 'match' ? 'match' : 'home';
  const scene = new Scene();scene.background = new Color('#59bdf5');scene.fog = new Fog('#c1e4f3', 65, 120);
  let renderer: WebGLRenderer | undefined, resize: ResizeObserver | undefined, intersection: IntersectionObserver | undefined;
  let frame = 0, disposed = false, inViewport = true, lastFrame = 0, lastUpdate = performance.now();
  let match:MatchController|undefined;
  let disposeStudio=()=>{};
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const sceneHost = canvas.parentElement;
  const errorHost = sceneHost?.closest('.fl-page') ?? sceneHost;
  const canvasMessage = (message: string): void => {
    if (!sceneHost?.isConnected) return;
    canvas.hidden = true;
    const panel = document.createElement('div');panel.className = 'fl-scene-error';panel.setAttribute('role', 'status');
    const title = document.createElement('strong');title.textContent = 'O estádio precisa de uma pausa';
    const text = document.createElement('p');text.textContent = message;
    const retry = document.createElement('button');retry.type = 'button';retry.className = 'button primary';retry.textContent = 'Tentar novamente';
    retry.addEventListener('click', () => {
      const replacement = document.createElement('canvas');replacement.className = canvas.className;
      replacement.dataset.scene = mode;
      replacement.setAttribute('role', 'img');replacement.setAttribute('aria-label', canvas.getAttribute('aria-label') || 'Estádio de futebol 3D');
      replacement.dataset.level=String(options.level??1);
      canvas.replaceWith(replacement);panel.remove();mountScene(replacement,options);
    }, { once: true });
    panel.append(title, text, retry);errorHost?.append(panel);
  };
  function dispose(): void {
    if (disposed) return;disposed = true;
    cancelAnimationFrame(frame);resize?.disconnect();intersection?.disconnect();
    document.removeEventListener('visibilitychange', resume);
    motion.removeEventListener('change', resume);canvas.removeEventListener('webglcontextlost', lost);
    match?.dispose();
    const resources = disposeSceneResources(scene);
    disposeStudio();
    renderer?.renderLists.dispose();renderer?.dispose();renderer?.forceContextLoss();
    document.dispatchEvent(new CustomEvent('fut-scene-disposed', { detail: { resources, memory: renderer ? { ...renderer.info.memory } : null, animationStopped: true } }));
    renderer = undefined;
    // O retorno antigo continua cancelando uma eventual tentativa de recuperação.
    if (mounts.get(canvas) === dispose) mounts.delete(canvas);
  }
  function lost(event: Event): void {
    event.preventDefault();dispose();canvasMessage('A conexão gráfica foi interrompida. Toque abaixo para reabrir o cenário 3D.');
  }
  let draw = (_time: number): void => {};
  function resume(): void {
    cancelAnimationFrame(frame);
    lastUpdate = performance.now();
    if (!disposed && !document.hidden && inViewport) frame = requestAnimationFrame(draw);
  }
  mounts.set(canvas, dispose);
  try {
    const context = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'low-power' });
    if (!context) throw new Error('WebGL 2 indisponível.');
    renderer = new WebGLRenderer({ canvas, context, antialias: true, alpha: false, powerPreference: 'low-power' });
    renderer.outputColorSpace = SRGBColorSpace;renderer.toneMapping = ACESFilmicToneMapping;renderer.toneMappingExposure = 1.02;
    disposeStudio=installStudio(renderer,scene);
    renderer.shadowMap.enabled = true;renderer.shadowMap.type = PCFShadowMap;
    const camera = new PerspectiveCamera(40, 1, .1, 150);
    scene.add(new HemisphereLight('#d5edff', '#607c51', 1.0));
    const rim=new DirectionalLight('#c8e9ff',.7);rim.position.set(12,10,-20);scene.add(rim);
    const sun = new DirectionalLight('#fff0db', 2.6);sun.position.set(-12, 24, 3);sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);sun.shadow.camera.left = -17;sun.shadow.camera.right = 17;sun.shadow.camera.top = 28;sun.shadow.camera.bottom = -18;sun.shadow.camera.far = 75;
    sun.shadow.bias = -.00025;sun.shadow.normalBias = .022;sun.target.position.set(0, 0, -14);scene.add(sun, sun.target);
    const field = createField();scene.add(field);
    const goal = createGoal();scene.add(goal);
    const keeper = createGoalkeeper();scene.add(keeper.root);
    const ball = createBall();scene.add(ball);
    const stadium = createStadium(resume,renderer.capabilities.getMaxAnisotropy());scene.add(stadium.root);
    let character: FootballCharacter | undefined, targets: VowelTargetsModel | undefined;
    if (mode === 'match') {
      ball.position.set(...penaltySetup.ball);keeper.root.position.set(...penaltySetup.goalkeeper);
      character = createFootballCharacter();character.root.position.set(...penaltySetup.character);scene.add(character.root);
      targets = createVowelTargets(initialTargetLayout);scene.add(targets.root);
      ball.scale.setScalar(.72);
      match = new MatchController({canvas,camera,ball,keeper,character,targets,goal,stadium:stadium.root,level:options.level??1,progression:options.progression,audioPreferences:options.audioPreferences,wake:resume,layoutChanged:()=>{if(canvas.dataset.renderer==='three')diagnostics();}});
      scene.add(match.root);
    }
    // A interface possui o estado pedagógico; esta cena representa os modelos.
    const projected = (point: Vector3) => { const v = point.clone().project(camera);return { x: v.x, y: v.y, z: v.z }; };
    function diagnostics(): void {
      if (!renderer) return;
      canvas.dataset.renderer = 'three';
      canvas.dataset.drawCalls = String(renderer.info.render.calls);
      canvas.dataset.triangles = String(renderer.info.render.triangles);
      document.dispatchEvent(new CustomEvent('fut-scene-ready', { detail: {
        engine: 'Three.js', mode, camera: camera.type, objects: [field.name, goal.name, keeper.root.name, ball.name, stadium.root.name, ...(character && targets ? [character.root.name, targets.root.name] : [])],
        targets: targets?.targets.filter(target=>target.root.visible).map(target => ({ vowel: target.config.vowel, color: target.config.color, radius: target.collider.radius, center: target.collider.center.toArray(), depth: .2, point: projected(target.root.position), left: projected(target.root.position.clone().add(new Vector3(-target.config.radius, 0, 0))), right: projected(target.root.position.clone().add(new Vector3(target.config.radius, 0, 0))), top: projected(target.root.position.clone().add(new Vector3(0, target.config.radius, 0))), bottom: projected(target.root.position.clone().add(new Vector3(0, -target.config.radius, 0))) })),
        character: character ? (() => {
          const bounds = new Box3().setFromObject(character.root);
          return { rig: Object.keys(character.rig), center: projected(bounds.getCenter(new Vector3())), top: projected(new Vector3(penaltySetup.character[0], bounds.max.y, penaltySetup.character[2])), bottom: projected(new Vector3(penaltySetup.character[0], bounds.min.y, penaltySetup.character[2])), left: projected(new Vector3(bounds.min.x, 1.8, penaltySetup.character[2])), right: projected(new Vector3(bounds.max.x, 1.8, penaltySetup.character[2])) };
        })() : undefined,
        memory: { ...renderer.info.memory }, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles,
        points: { ball: projected(ball.position), ballTop: projected(ball.position.clone().add(new Vector3(0, mode==='match'?.6:.83, 0))), ballBottom: projected(ball.position.clone().add(new Vector3(0, mode==='match'?-.6:-.83, 0))), keeper: projected(keeper.root.position.clone().add(new Vector3(0, 2, 0))), goalLeft: projected(new Vector3(-6, 5.7, -27)), goalRight: projected(new Vector3(6, 5.7, -27)), goalBase: projected(new Vector3(0, 0, -27)) },
      } }));
    }
    function render(): void { if (renderer && !disposed) renderer.render(scene, camera); }
    const setSize = (): void => {
      if (!renderer || disposed) return;
      const width = canvas.clientWidth, height = canvas.clientHeight;if (!width || !height) return;
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, width < 700 ? 1.25 : 1.5, 1600 / width));
      renderer.setSize(width, height, false);frameCamera(camera, width, height, mode);
      render();diagnostics();resume();
    };
    const started = performance.now();
    draw = (time: number): void => {
      frame = 0;if (disposed || document.hidden || !inViewport) return;
      if (time - lastFrame >= 1000 / 30) {
        const seconds = (time - started) / 1000;
        const dt=Math.min(.08,Math.max(0,(time-lastUpdate)/1000));lastUpdate=time;
        match?.update(dt,motion.matches);
        if (!motion.matches && !match?.paused) {
          if(!match)keeper.updateIdle(seconds);
          stadium.flags.forEach((flag, i) => { const cloth = flag.getObjectByName('flag-cloth');if (cloth) cloth.rotation.y = Math.sin(seconds * 1.1 + i) * .12; });
        }
        render();lastFrame = time;
      }
      if ((!motion.matches && !match?.paused) || match?.needsAnimation) frame = requestAnimationFrame(draw);
    };
    resize = new ResizeObserver(setSize);resize.observe(canvas);
    intersection = new IntersectionObserver(entries => { inViewport = entries[0]?.isIntersecting ?? false;resume(); });intersection.observe(canvas);
    document.addEventListener('visibilitychange', resume);motion.addEventListener('change', resume);canvas.addEventListener('webglcontextlost', lost);
    setSize();
  } catch (error) {
    dispose();canvasMessage('Não foi possível iniciar o cenário 3D neste navegador. Verifique se a aceleração gráfica está disponível e tente novamente.');
    // Erros gráficos são tratados na interface sem quebrar a biblioteca ou os níveis.
    if (error instanceof Error) canvas.dataset.error = error.message;
  }
  return () => {
    const activeCanvas = sceneHost?.querySelector('canvas');
    if (activeCanvas) mounts.get(activeCanvas)?.();
    errorHost?.querySelector('.fl-scene-error')?.remove();
  };
}
