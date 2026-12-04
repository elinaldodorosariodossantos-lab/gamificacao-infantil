import type { LevelId } from './levels.js';
export type FutScreen = 'home' | 'level1' | 'level2' | 'level3';
export const futRoutes = Object.freeze({ home: '#fut-letras', level1: '#fut-letras/nivel-1', library: '#biblioteca' });
export const levelRoute = (id: LevelId): string => `#fut-letras/nivel-${id}`;
export function futScreen(hash: string): FutScreen | null {
  if (hash === futRoutes.home) return 'home';
  if (hash === futRoutes.level1) return 'level1';
  if (hash === '#fut-letras/nivel-2') return 'level2';
  if (hash === '#fut-letras/nivel-3') return 'level3';
  return null;
}
export function screenLevel(screen:FutScreen):LevelId {return screen==='level2'?2:screen==='level3'?3:1;}
