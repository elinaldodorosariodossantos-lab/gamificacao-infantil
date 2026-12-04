import { levelVowels, type LevelId, type Vowel } from '../levels.js';
import { initialTargetLayout, type VowelTargetConfig } from '../match-config.js';
export interface Round { readonly vowel: Vowel;readonly layout: readonly VowelTargetConfig[] }
function shuffle<T>(input: readonly T[], random: () => number): T[] {
  const list = [...input];
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1));[list[i], list[j]] = [list[j], list[i]]; }
  return list;
}
export function createRounds(level: LevelId, random: () => number = Math.random): Round[] {
  const sequence = [...levelVowels[level]];
  let previousLayout='';
  return sequence.map((vowel, round) => {
    const positions = level === 1 ? initialTargetLayout.map(target => target.position) : shuffle(initialTargetLayout.map(target => target.position), random);
    if(level>1&&positions.map(position=>position.join()).join('|')===previousLayout)positions.push(positions.shift()!);
    previousLayout=positions.map(position=>position.join()).join('|');
    return { vowel, layout: initialTargetLayout.map((target, index) => ({ ...target, position: [positions[index][0], positions[index][1] + (level === 3 && round % 2 ? .15 : 0), positions[index][2]] })) };
  });
}
