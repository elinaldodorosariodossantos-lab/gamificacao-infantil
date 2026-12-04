import {libraryReferenceArt} from './reference-art.js';
﻿import { escapeHTML, icon } from '../../dist/src/components.js';
import type { LibraryGame } from './data.js';

export function libraryGameCard(game: LibraryGame): string {
  const name = escapeHTML(game.name);
  const title = game.id === 'corrida-formas' ? 'Corrida das<br><span>Formas</span>' : game.id === 'fut-letras' ? 'Fut-<span>Letras</span>' : game.id === 'corrida-numeros' ? 'Corrida dos<br><span>Números</span>' : 'Caça às<br><span>Cores</span>';
  const action = `data-game="${game.id}" aria-label="Abrir ${name}"`;
  return `<article data-game-id="${game.id}" class="game-card world-card world-card-${game.color} is-available" aria-labelledby="game-${game.id}-title">
    <div class="world-card-status">${icon('check')} ${game.status === 'development' ? 'Em breve' : 'Disponível'}</div>
    <button class="world-card-cover card-illustration" type="button" ${action}>${game.id==='fut-letras'?'<img src="./assets/library/fut-letras-cover.png" alt="" width="1448" height="1086" decoding="async">':libraryReferenceArt(game.id)}</button>
    <div class="world-card-copy"><h2 id="game-${game.id}-title"><button type="button" ${action}><span class="world-title-lines">${title}</span></button></h2><span class="world-game-category">${escapeHTML(game.id==='fut-letras'?'Vogais':game.id==='corrida-formas'?'Cores e Formas':game.category)}</span><p>${escapeHTML(game.description)}</p><button type="button" class="world-play card-link" ${action}>${icon('play')}<span>${game.status === 'development' ? 'Conhecer' : 'Jogar'}</span></button></div>
  </article>`;
}
