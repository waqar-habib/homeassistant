/** Inline two-tap confirmation. The second tap must come after `minGapMs`, so a double tap never acts. */
export class Arm {
  private key: string | null = null;
  private at = 0;
  readonly windowMs: number;
  private minGapMs: number;
  private now: () => number;

  constructor(o: { windowMs?: number; minGapMs?: number; now?: () => number } = {}) {
    this.windowMs = o.windowMs ?? 4000;
    this.minGapMs = o.minGapMs ?? 350;
    this.now = o.now ?? (() => Date.now());
  }
  isArmed(key: string): boolean {
    return this.key === key && this.now() - this.at < this.windowMs;
  }
  press(key: string): 'armed' | 'confirmed' | 'ignored' {
    if (this.isArmed(key)) {
      if (this.now() - this.at < this.minGapMs) return 'ignored';
      this.clear();
      return 'confirmed';
    }
    this.key = key;
    this.at = this.now();
    return 'armed';
  }
  clear(): void {
    this.key = null;
  }
}
