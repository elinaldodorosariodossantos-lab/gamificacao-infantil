import { challengeRules } from '../levels.js';
export class AttemptsManager {
  readonly maximum = challengeRules.attemptsPerChallenge;
  remaining: number = this.maximum;
  reset(): void { this.remaining = this.maximum; }
  miss(): boolean { this.remaining = Math.max(0, this.remaining - 1);return this.remaining === 0; }
}
