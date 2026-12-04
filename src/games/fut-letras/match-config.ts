import type { Vowel } from './levels.js';

export interface VowelTargetConfig {
  readonly vowel: Vowel;
  readonly position: readonly [number, number, number];
  readonly radius: number;
  readonly color: string;
}
// Coordenadas em metros do mesmo campo já usado na seleção de níveis.
export const penaltySetup = Object.freeze({
  ball: [0, .6, -16] as const,
  character: [-2.35, 0, -14.8] as const,
  goalkeeper: [0, 0, -26.5] as const,
});
export const TARGET_PLANE_Z = -25.6;
export const initialTargetLayout: readonly VowelTargetConfig[] = Object.freeze([
  { vowel: 'A', position: [-4.6, 3.8, TARGET_PLANE_Z], radius: .83, color: '#ed525b' },
  { vowel: 'E', position: [-2.3, 2.8, TARGET_PLANE_Z], radius: .83, color: '#2b9cde' },
  { vowel: 'I', position: [4.6, 1.2, TARGET_PLANE_Z], radius: .83, color: '#7660d0' },
  { vowel: 'O', position: [2.3, 2.8, TARGET_PLANE_Z], radius: .83, color: '#e4a725' },
  { vowel: 'U', position: [4.6, 3.8, TARGET_PLANE_Z], radius: .83, color: '#2ca978' },
]);
