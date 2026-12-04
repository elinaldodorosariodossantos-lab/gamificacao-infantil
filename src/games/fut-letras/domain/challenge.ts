import type { LevelId } from '../levels.js';
import { AttemptsManager } from './attempts.js';
import { ScoreManager } from './score.js';
import { createRounds } from './rounds.js';
import type { GameState, ShotResult } from './game-state.js';

export class ChallengeManager {
  readonly attempts = new AttemptsManager();
  readonly score = new ScoreManager();
  readonly rounds;
  readonly state: GameState = { phase: 'ready', paused: false, message: '', lastTarget: null, lastResult: null };
  roundIndex = 0;
  private shotId = 0;
  private resolvedId = 0;
  constructor(readonly level: LevelId, random: () => number = Math.random) { this.rounds = createRounds(level, random); }
  get round() { return this.rounds[Math.min(this.roundIndex, this.rounds.length - 1)]; }
  get completed(): boolean { return this.roundIndex === this.rounds.length; }
  beginAim(): boolean {
    if (this.state.paused || this.state.phase !== 'ready') return false;
    this.state.phase = 'aiming';return true;
  }
  cancelAim(): void { if (this.state.phase === 'aiming') this.state.phase = 'ready'; }
  beginShot(): number | null {
    if (this.state.paused || this.state.phase !== 'aiming') return null;
    this.state.phase = 'preparing';return ++this.shotId;
  }
  fly(): void { if (this.state.phase === 'preparing') this.state.phase = 'flying'; }
  resolve(id: number, result: ShotResult): boolean {
    if (id !== this.shotId || id <= this.resolvedId || this.state.phase !== 'flying') return false;
    this.resolvedId = id;this.state.lastTarget = this.round.vowel;this.state.lastResult = result;
    if (result === 'goal') {
      this.score.award();this.roundIndex++;
      this.state.message = this.completed ? 'Parabéns! Você concluiu o nível!' : `Parabéns! Você acertou a vogal ${this.state.lastTarget}!`;
    } else {
      const exhausted = this.attempts.miss();
      this.state.message = exhausted ? 'Vamos voltar ao início. Você pode tentar de novo!' : result === 'saved' ? 'O goleiro defendeu! Vamos tentar novamente!' : 'Ops! Tente novamente! Você consegue!';
    }
    this.state.phase = 'feedback';return true;
  }
  next(): void {
    if (this.state.phase !== 'feedback') return;
    if (this.completed) { this.state.phase = 'complete';return; }
    if(this.attempts.remaining===0){this.state.phase='exhausted';return;}
    this.state.phase = 'ready';this.state.message = '';
  }
  restartGame(): void {
    this.resolvedId=this.shotId;this.roundIndex=0;this.score.points=0;this.score.correct=0;this.attempts.reset();
    this.state.phase='ready';this.state.paused=false;this.state.message='';this.state.lastTarget=null;this.state.lastResult=null;
  }
  restartChallenge(): void {
    if (this.completed || this.attempts.remaining===0) return;
    this.resolvedId = this.shotId;this.attempts.reset();
    this.state.phase = 'ready';this.state.paused = false;this.state.message = '';
  }
}
