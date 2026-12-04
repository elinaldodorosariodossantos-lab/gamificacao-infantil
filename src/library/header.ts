import {libraryReferenceArt} from './reference-art.js';
import { greeting } from './greeting.js';
export function libraryHeader(): string {
  return `<header class="world-header"><h1><span class="world-sr-only">Mundo de Jogos</span>${libraryReferenceArt('title')}</h1>${greeting()}</header>`;
}
