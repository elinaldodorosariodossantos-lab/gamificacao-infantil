import { icon } from '../../../dist/src/components.js';
import { levels, initialProgress, type LocalProgress } from './levels.js';
import { levelCard } from './level-card.js';
import { futRoutes, screenLevel, type FutScreen } from './navigation.js';
import { matchPage } from './match-page.js';

export function futPage(screen: FutScreen, progress:LocalProgress=initialProgress): string {
  if (screen !== 'home') return matchPage(screenLevel(screen));
  return `<main id="main" class="fl-page" tabindex="-1">
      <figure class="fl-stadium"><canvas class="fl-canvas" role="img" aria-label="Estádio tridimensional com campo de grama, gol com rede, goleiro e bola de futebol."></canvas><figcaption class="fl-sr-only">Estádio das Letras: o campo das grandes descobertas.</figcaption></figure>
      <section class="fl-intro"><h1><span class="fl-sr-only">Fut-Letras</span><img class="fl-title-art" src="./assets/fut-letras/title-badge.png" width="2172" height="724" alt="" fetchpriority="high"></h1><p class="fl-ribbon">Prepare-se para marcar um golaço com as <strong>vogais!</strong></p></section>
      <img class="fl-football-boy" src="./assets/fut-letras/football-boy.png" width="1024" height="1536" alt="" aria-hidden="true">
      <section class="fl-selection" aria-labelledby="fl-levels-title"><h2 id="fl-levels-title" class="fl-sr-only">Escolha seu desafio</h2><div class="fl-levels">${levels.map(level => levelCard(level, progress)).join('')}</div><p class="fl-unlock-note">${icon('lock')} Complete um nível para descobrir o próximo!</p></section>
      <nav class="fl-navigation" aria-label="Navegação do jogo"><a class="fl-back" href="${futRoutes.library}">${icon('home')}<span>Voltar para<br>os Jogos</span></a></nav>
    </main>`;
}
