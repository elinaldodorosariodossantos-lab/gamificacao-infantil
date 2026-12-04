import { escapeHTML } from '../../dist/src/components.js';
import { categories, type Filter } from './data.js';

export function categoryNavigation(selected: Filter): string {
  return `<nav class="world-categories" aria-label="Categorias de jogos"><div class="filters" role="group" aria-label="Filtrar jogos por tema">${categories.map(category => `<button type="button" data-filter="${escapeHTML(category)}" aria-pressed="${selected === category}"><span>${escapeHTML(category)}</span></button>`).join('')}</div></nav>`;
}
