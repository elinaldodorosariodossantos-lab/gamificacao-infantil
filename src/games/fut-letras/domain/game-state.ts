import type { Vowel } from '../levels.js';
export type GamePhase = 'ready' | 'aiming' | 'preparing' | 'flying' | 'feedback' | 'complete' | 'exhausted';
export type ShotResult = 'goal' | 'saved' | 'miss' | 'post';
export interface GameState {
  phase: GamePhase;
  paused: boolean;
  message: string;
  lastTarget: Vowel | null;
  lastResult: ShotResult | null;
}
