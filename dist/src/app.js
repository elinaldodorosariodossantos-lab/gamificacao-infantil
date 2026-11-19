import { brand } from './config.js';
import { games } from './data.js';
import { icon, logo, button, mascot, art, gameCard, escapeHTML } from './components.js';

const app = document.querySelector('#app');
const modal = document.querySelector('#modal');
const categories = ['Todos', ...new Set(games.map(game => game.category))];
let selectedCategory = 'Todos';
let previousFocus;
document.title = `${brand.name} — Um mundo de jogos`;
document.body.dataset.screen = 'biblioteca';

function render() {
  const filtered = selectedCategory === 'Todos' ? games : games.filter(game => game.category === selectedCategory);
  app.innerHTML = `<header class="header"><div class="header-inner">${logo()}<span class="header-label">${icon('games')} Um mundo de jogos</span></div></header>
    <main id="main" class="page library" tabindex="-1">
      <div class="library-banner"><div><span class="eyebrow">ESCOLHA SUA PRÓXIMA DESCOBERTA</span><h1>Um mundo de jogos<span class="title-spark">✦</span></h1><p>Tem letras, números, cores e muita imaginação. Vamos explorar?</p></div><div class="library-mascot">${mascot({ expression: 'excited', decorative: true })}</div></div>
      <div class="library-toolbar"><div class="filters" role="group" aria-label="Filtrar jogos por tema">${categories.map(category => `<button type="button" data-filter="${escapeHTML(category)}" aria-pressed="${selectedCategory === category}">${category === 'Todos' ? icon('games') : ''}${category}</button>`).join('')}</div><span class="game-count" role="status">${filtered.length} ${filtered.length === 1 ? 'aventura' : 'aventuras'}</span></div>
      <div class="game-grid">${filtered.map(gameCard).join('')}</div>
      <div class="library-note">${icon('sparkle')}<p><strong>A imaginação está só começando.</strong> Nesta prévia, os jogos apresentam seus universos visuais. As atividades chegam nas próximas etapas.</p></div>
    </main>
    <footer class="footer"><span>${brand.name} <span class="footer-star">✦</span> Pequenas descobertas, grandes aventuras.</span></footer>`;
}

function openGame(id) {
  const game = games.find(game => game.id === id);
  if (!game) return;
  previousFocus = document.activeElement;
  modal.innerHTML = `<button type="button" class="icon-button modal-close" data-action="close-modal" aria-label="Fechar prévia">${icon('close')}</button><div class="modal-art ${game.color}">${art(game.art)}</div><span class="eyebrow">${game.category}</span><h2 id="modal-title">${game.name}</h2><div class="modal-copy"><p>${game.description}</p><p><strong>Uma nova aventura está chegando!</strong><br>As atividades deste jogo serão desenvolvidas nas próximas etapas.</p></div>${button('Voltar aos jogos', { action: 'close-modal' })}`;
  modal.showModal();
}

app.addEventListener('click', event => {
  const filter = event.target.closest('[data-filter]');
  if (filter) {
    const scroll = window.scrollY;
    selectedCategory = filter.dataset.filter;
    render();
    [...document.querySelectorAll('[data-filter]')].find(element => element.dataset.filter === selectedCategory)?.focus({ preventScroll: true });
    window.scrollTo(0, scroll);
  }
  const game = event.target.closest('[data-game]');
  if (game) openGame(game.dataset.game);
});
modal.addEventListener('click', event => {
  if (event.target === modal || event.target.closest('[data-action="close-modal"]')) modal.close();
});
modal.addEventListener('close', () => previousFocus?.focus({ preventScroll: true }));

// Endereços antigos também abrem a biblioteca, sem reativar telas removidas.
function normalizeLocation() {
  if (modal.open) modal.close();
  if (location.hash !== '#biblioteca') history.replaceState(null, '', `${location.pathname}${location.search}#biblioteca`);
}
window.addEventListener('hashchange', normalizeLocation);
normalizeLocation();
render();
