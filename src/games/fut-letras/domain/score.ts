export class ScoreManager {
  points = 0;
  correct = 0;
  award(): void { this.points += 10;this.correct++; }
  stars(totalRounds: number): number { return Math.min(3, Math.floor(this.correct * 3 / totalRounds)); }
}
