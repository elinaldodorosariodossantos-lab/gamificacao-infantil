import type { LevelId, LocalProgress } from '../levels.js';
export interface ProgressStorage { getItem(key: string): string | null;setItem(key: string, value: string): void }
const key = 'fut-letras.progress.v1';
export class LevelProgression {
  private completed = new Set<LevelId>();
  constructor(private readonly storage: ProgressStorage | null = null) {
    try {
      const data: unknown = JSON.parse(storage?.getItem(key) ?? 'null');
      if (data && typeof data === 'object' && 'completedLevels' in data && Array.isArray(data.completedLevels)) {
        for (const id of [1, 2, 3] as const) {
          if (data.completedLevels.includes(id) && (id === 1 || this.completed.has((id - 1) as LevelId))) this.completed.add(id);
        }
      }
    } catch { /* Armazenamento ausente ou inválido não impede jogar. */ }
  }
  canPlay(id: LevelId): boolean { return id === 1 || this.completed.has((id - 1) as LevelId); }
  complete(id: LevelId): void {
    if (!this.canPlay(id)) return;
    this.completed.add(id);
    try { this.storage?.setItem(key, JSON.stringify(this.snapshot())); } catch { /* Continua em memória. */ }
  }
  snapshot(): LocalProgress { return { completedLevels: [...this.completed] }; }
}
