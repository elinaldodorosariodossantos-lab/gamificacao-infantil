import { libraryAssets } from './assets.js';
export function greeting(): string {
  return `<aside class="world-greeting" aria-label="Boas-vindas"><span class="world-avatar" aria-hidden="true"><img src="${libraryAssets.character}" width="1024" height="1536" alt=""></span><span><strong>Olá, Amigo!</strong><span>Vamos jogar?</span></span></aside>`;
}
