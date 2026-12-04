import { icon } from '../../../dist/src/components.js';
import { isLevelUnlocked, type LevelConfig, type LocalProgress } from './levels.js';
import { levelRoute } from './navigation.js';
import { levelArt, lockArt } from './card-art.js';
export function levelCard(level: LevelConfig, progress: LocalProgress): string {
  const unlocked = isLevelUnlocked(level, progress);
  const content = `<span class="fl-level-label">NÍVEL ${level.id}</span><span class="fl-card-title">${level.title}</span>
    <span class="fl-emblem fl-emblem-${level.id}" aria-hidden="true">${levelArt(level.id)}${unlocked ? '' : lockArt(level.id)}</span>
    <span class="fl-card-description">${level.description}</span>
    <span class="fl-card-cta">${unlocked ? `${icon('play')} JOGAR` : `${icon('lock')} Bloqueado`}</span>`;
  return `<article class="fl-level ${unlocked ? 'is-available' : 'is-locked'}">${unlocked ? `<a href="${levelRoute(level.id)}" aria-label="Nível ${level.id}: ${level.title}. ${level.description}">${content}</a>` : `<button type="button" disabled aria-label="Nível ${level.id}: ${level.title}. Bloqueado. Complete o nível ${level.prerequisite}.">${content}</button>`}</article>`;
}
