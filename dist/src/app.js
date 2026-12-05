import {ShapesTarget} from './games/corrida-formas/target.js';
import {installFullscreen} from './fullscreen.js';
import {ShapesCharacterSelection} from './games/corrida-formas/characters.js';
import {characterMenuPage} from './games/corrida-formas/character-menu-page.js';
import {shapesPage} from './games/corrida-formas/page.js';
import {CarSelection} from './games/corrida-numeros/car-selection.js';
import {raceLevelsPage,raceCarPage} from './games/corrida-numeros/levels-page.js';
import {RaceProgress} from './games/corrida-numeros/levels.js';
import { brand } from './config.js';
import { games } from './library/data.js';
import { renderLibrary, renderGamePreview } from './library/library.js';
import { racePage } from './games/corrida-numeros/page.js';
import { futPage } from './games/fut-letras/page.js';
import { futRoutes, futScreen, screenLevel } from './games/fut-letras/navigation.js';
import { LevelProgression } from './games/fut-letras/domain/progression.js';

const app = document.querySelector('#app');
installFullscreen(app);
const modal = document.querySelector('#modal');
let disposeScene = () => {};
let routeGeneration = 0;
let shapesStartRequested=false;
let shapesScenePromise=null;
function loadShapesScene(){return shapesScenePromise??=(import('./games/corrida-formas/scene.js').catch(error=>{shapesScenePromise=null;throw error;}));}
let raceScenePromise=null;
function loadRaceScene(){return raceScenePromise??=(import('./games/corrida-numeros/scene.js').catch(error=>{raceScenePromise=null;throw error;}));}
let progressStorage = null;
try { progressStorage = window.localStorage; } catch { /* Progresso permanece em memória se o armazenamento estiver bloqueado. */ }
const progression = new LevelProgression(progressStorage);
const shapesSelection=new ShapesCharacterSelection(progressStorage);
const raceProgress=new RaceProgress(progressStorage);const carSelection=new CarSelection(progressStorage);
const audioPreferences = { muted: false };
const raceAudioPreferences={muted:false,music:.12,engine:.25,effects:.55};
document.title = `${brand.name} — Um mundo de jogos`;
document.body.dataset.screen = 'biblioteca';

function render() {
  app.innerHTML = renderLibrary();
}

function openGame(id) {
  const game = games.find(game => game.id === id);
  if (game?.route) location.hash = game.route;
}

app.addEventListener('click', event => {
  if(event.target.closest('.shapes-menu-play'))shapesStartRequested=true;
  const game = event.target.closest('[data-game]');
  if (game) openGame(game.dataset.game);
});
modal.addEventListener('click', event => {
  if (event.target === modal || event.target.closest('[data-action="close-modal"]')) modal.close();
});

// Endereços antigos também abrem a biblioteca, sem reativar telas removidas.
function renderRoute(focus = false) {
  const generation = ++routeGeneration;
  disposeScene();
  disposeScene = () => {};
  if (modal.open) modal.close();
  const previewGame=games.find(game=>game.route===location.hash&&game.status==='development');
  if(previewGame){
    document.body.dataset.screen='game-preview';document.title=previewGame.name+' — '+brand.name;
    app.innerHTML=renderGamePreview(previewGame);
    if(focus){window.scrollTo(0,0);app.querySelector('main')?.focus({preventScroll:true});}
    return;
  }
  if (location.hash === '#corrida-numeros') {void loadRaceScene().catch(()=>{});document.body.dataset.screen='corrida-numeros';app.innerHTML=raceCarPage();import('./games/corrida-numeros/garage.js').then(({mountGarage})=>{if(generation===routeGeneration)disposeScene=mountGarage(app.querySelector('main'),carSelection);});if(focus)app.querySelector('main')?.focus({preventScroll:true});return;}
  if(location.hash==='#corrida-numeros/niveis'){void loadRaceScene().catch(()=>{});document.body.dataset.screen='corrida-numeros';app.innerHTML=raceLevelsPage(raceProgress,carSelection.hex);if(focus)app.querySelector('main')?.focus({preventScroll:true});return;}
  if(location.hash==='#corrida-formas/personagens'){void loadShapesScene().catch(()=>{});
    document.body.dataset.screen='corrida-formas-personagens';document.title='Escolha seu personagem!';app.innerHTML=characterMenuPage(shapesSelection);
    import('./games/corrida-formas/character-menu.js').then(({mountCharacterMenu})=>{if(generation===routeGeneration)disposeScene=mountCharacterMenu(app.querySelector('main'),shapesSelection);}).catch(()=>{if(generation===routeGeneration)app.querySelector('.shapes-character-gallery')?.classList.add('is-fallback');});
    if(focus){window.scrollTo(0,0);app.querySelector('main')?.focus({preventScroll:true});}return;
  }
  if(location.hash==='#corrida-formas'){
    const autoStart=shapesStartRequested;shapesStartRequested=false;
    document.body.dataset.screen='corrida-formas';document.title='Corrida das Formas — '+brand.name;const initialTarget=new ShapesTarget();app.innerHTML=shapesPage(initialTarget.target);
    const shapesUnavailable=()=>{if(generation!==routeGeneration)return;app.querySelector('[data-shapes-start]').hidden=true;app.querySelector('.shapes-canvas').hidden=true;app.querySelector('.shapes-error').hidden=false;app.querySelectorAll('[inert]').forEach(element=>{element.inert=false;});};
    loadShapesScene().then(({mountShapes})=>{requestAnimationFrame(()=>requestAnimationFrame(()=>{if(generation!==routeGeneration)return;try{disposeScene=mountShapes(app.querySelector('.shapes-canvas'),shapesSelection.id,{autoStart,target:initialTarget});}catch{shapesUnavailable();}}));}).catch(shapesUnavailable);
    if(focus){window.scrollTo(0,0);app.querySelector('main')?.focus({preventScroll:true});}return;
  }
  const raceMatch=/^#corrida-numeros\/nivel-([123])$/.exec(location.hash);
  if (raceMatch) {
    const level=Number(raceMatch[1]);if(!raceProgress.canPlay(level)){location.hash='#corrida-numeros/niveis';return;}
    document.body.dataset.screen='corrida-numeros';
    document.title='Corrida dos Números — '+brand.name;
    app.innerHTML=racePage();
    loadRaceScene().then(({mountRace})=>{if(generation===routeGeneration)disposeScene=mountRace(app.querySelector('.race-canvas'),raceAudioPreferences,{level,carColor:carSelection.hex,onWin:()=>raceProgress.complete(level),restart:()=>renderRoute(true)});}).catch(()=>{if(generation===routeGeneration)app.querySelector('.race-error').hidden=false;});
    if(focus){window.scrollTo(0,0);app.querySelector('main')?.focus({preventScroll:true});}
    return;
  }
  const screen = futScreen(location.hash);
  if (screen && screen !== 'home' && !progression.canPlay(screenLevel(screen))) {
    location.hash = futRoutes.home;
    return;
  }
  if (screen) {
    document.body.dataset.screen = `fut-letras-${screen}`;
    document.title = `${screen !== 'home' ? `Nível ${screenLevel(screen)} — ` : ''}Fut-Letras — ${brand.name}`;
    app.innerHTML = futPage(screen, progression.snapshot());
    import('./games/fut-letras/scene.js').then(({ mountScene }) => {
      if (generation === routeGeneration) disposeScene = mountScene(app.querySelector('.fl-canvas'), { level: screenLevel(screen), progression, audioPreferences });
    }).catch(() => {
      if (generation !== routeGeneration) return;
      const message = document.createElement('p');
      message.className = 'fl-scene-error';
      message.setAttribute('role', 'status');
      message.textContent = 'Não foi possível carregar o estádio. Recarregue a página para tentar novamente.';
      app.querySelector('.fl-page')?.append(message);
    });
  } else {
    if (location.hash !== '#biblioteca') history.replaceState(null, '', `${location.pathname}${location.search}#biblioteca`);
    document.body.dataset.screen = 'biblioteca';
    document.title = `${brand.name} — Um mundo de jogos`;
    render();
  }
  if (focus) { window.scrollTo(0, 0); app.querySelector('main')?.focus({ preventScroll: true }); }
}
window.addEventListener('hashchange', () => renderRoute(true));
renderRoute();
