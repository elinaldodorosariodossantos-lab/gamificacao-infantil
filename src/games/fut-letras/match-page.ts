import { icon } from '../../../dist/src/components.js';
import type { LevelId } from './levels.js';
import { futRoutes } from './navigation.js';
const pauseIcon='<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="5" height="18" rx="2" fill="currentColor"/><rect x="14" y="3" width="5" height="18" rx="2" fill="currentColor"/></svg>';
export function matchPage(level:LevelId=1): string {
  return `<main id="main" class="fl-page fl-level-screen fl-match" tabindex="-1" data-phase="ready">
    <figure class="fl-stadium"><canvas class="fl-canvas" data-scene="match" data-level="${level}" role="img" aria-label="Campo de cobrança. Arraste a bola até a vogal solicitada e solte para chutar."></canvas><figcaption class="fl-sr-only">Estádio das Letras com robô jogador, bola, goleiro e cinco alvos.</figcaption></figure>
    <header class="fl-game-hud"><img class="fl-hud-brand" src="./assets/fut-letras/title-badge.png" width="2172" height="724" alt="Fut-Letras"><div class="fl-mission"><span class="fl-level-tab">Nível ${level}</span><h1>Acerte a letra <strong data-hud="vowel">A</strong></h1><span class="fl-round" data-hud="round">Rodada 1 de 5</span></div><div class="fl-counters"><div class="fl-counter">${icon('games')}<span>Tentativas<strong data-hud="attempts">3 / 3</strong></span></div><div class="fl-counter">${icon('star')}<span>Pontuação<strong data-hud="score">0</strong></span></div></div></header>
    <div class="fl-audio-controls"><button type="button" data-match-action="repeat" aria-label="Ouvir a missão">${icon('sound')}</button><button type="button" data-match-action="mute" aria-label="Silenciar som" aria-pressed="false">${icon('mute')}</button><span class="fl-sr-only" data-hud="audio-status"></span></div>
    <div class="fl-match-feedback" data-hud="feedback" role="status" aria-live="polite" hidden></div>
    <p class="fl-shot-hint" data-hud="hint">Arraste a bola até a vogal e solte para chutar.</p>
    <button type="button" class="fl-pause-button" data-match-action="pause" aria-label="Pausar jogo">${pauseIcon}</button>
    <aside class="fl-rewards" aria-label="Acertos e estrelas"><div class="fl-stars" aria-label="Estrelas conquistadas">${[0,1,2].map(index=>`<span data-star="${index}">${icon('star')}</span>`).join('')}</div><p>Acertos: <strong data-hud="correct">0</strong></p></aside>
    <dialog class="fl-pause-dialog" aria-labelledby="fl-pause-title"><h2 id="fl-pause-title">Uma pausa para respirar!</h2><button type="button" data-match-action="resume">Continuar jogo</button><button type="button" data-match-action="restart">Reiniciar desafio</button><a class="fl-back" href="${futRoutes.home}">Voltar aos níveis</a></dialog>
    <section class="fl-completion" aria-labelledby="fl-complete-title" hidden><div><div class="fl-complete-stars" aria-hidden="true">${icon('star')}${icon('star')}${icon('star')}</div><h2 id="fl-complete-title" tabindex="-1">Parabéns! Nível concluído!</h2><p data-hud="completion-score"></p><button type="button" class="button primary" data-match-action="restart" data-play-again hidden>Jogar novamente</button><a class="button primary" data-next-level href="${futRoutes.home}">Continuar</a><a href="${futRoutes.home}">Voltar aos níveis</a></div></section>
  </main>`;
}
