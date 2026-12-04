export type LevelId = 1 | 2 | 3;
export type Vowel = 'A' | 'E' | 'I' | 'O' | 'U';
export interface LevelConfig {
  readonly id: LevelId;
  readonly title: string;
  readonly description: string;
  readonly content: string;
  readonly emblem: 'A' | 'AEIOU' | 'trophy';
  readonly prerequisite: LevelId | null;
}
export interface LocalProgress { readonly completedLevels: readonly LevelId[] }
export const vowels: readonly Vowel[] = Object.freeze(['A', 'E', 'I', 'O', 'U']);
export const levelVowels: Readonly<Record<LevelId,readonly Vowel[]>> = Object.freeze({
  1: Object.freeze(['A','E'] as Vowel[]),
  2: Object.freeze(['I','O','U'] as Vowel[]),
  3: vowels,
});
export const levels: readonly LevelConfig[] = Object.freeze([
  { id: 1, title: 'Vogais A e E', description: 'Acerte A e E para completar o nível.', content: 'Dois acertos: A e E.', emblem: 'A', prerequisite: null },
  { id: 2, title: 'Vogais I, O e U', description: 'Acerte I, O e U para completar o nível.', content: 'Três acertos: I, O e U.', emblem: 'AEIOU', prerequisite: 1 },
  { id: 3, title: 'Desafio das vogais', description: 'Complete o desafio e marque seus gols!', content: 'Reconhecimento das vogais em rodadas variadas, com maior dificuldade.', emblem: 'trophy', prerequisite: 2 },
]);
// Estado inicial quando ainda não existe progresso; LevelProgression administra as conclusões.
export const initialProgress: LocalProgress = Object.freeze({ completedLevels: Object.freeze([]) });
export function isLevelUnlocked(level: LevelConfig, progress: LocalProgress = initialProgress): boolean {
  return level.prerequisite === null || progress.completedLevels.includes(level.prerequisite);
}
// GameState/ChallengeManager representam o estado real da partida.
export const challengeRules = Object.freeze({ attemptsPerChallenge: 3 as const });
