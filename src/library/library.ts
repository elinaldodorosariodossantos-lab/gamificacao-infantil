import { escapeHTML, icon } from '../../dist/src/components.js';
import { libraryHeader } from './header.js';
import { libraryGameCard } from './game-card.js';
import { libraryAssets } from './assets.js';
import { games, type LibraryGame } from './data.js';

export function renderLibrary(): string {
  const filtered = games;
  return `<main id="main" class="world library" tabindex="-1">
    ${libraryHeader()}
    <section class="world-library" aria-label="Biblioteca de jogos"><span class="game-count world-sr-only" role="status">${filtered.length} ${filtered.length === 1 ? 'jogo encontrado' : 'jogos encontrados'}</span><div class="game-grid">${filtered.length ? filtered.map(libraryGameCard).join('') : `<div class="world-empty"><span aria-hidden="true">${icon('sparkle')}</span><h2>Novas aventuras estão chegando!</h2><p>Os jogos de memória e lógica estão sendo preparados. Enquanto isso, que tal descobrir as vogais no Fut-Letras?</p><button type="button" class="world-empty-button" data-filter="Todos">Ver todos os jogos</button></div>`}</div></section>
    <footer class="world-footer">${icon('star')}<p>Aprender também é uma grande aventura!</p>${icon('star')}</footer>
  </main>`;
}

export function renderGamePreview(game:LibraryGame):string {
 return `<main id="main" class="game-preview" tabindex="-1"><img src="${libraryAssets.cover(game.illustration)}" alt="" width="1200" height="900"><h1>${escapeHTML(game.name)}</h1><p>Estamos preparando esta aventura para você!</p><a class="button primary" href="#biblioteca">Voltar aos jogos</a></main>`;
}
