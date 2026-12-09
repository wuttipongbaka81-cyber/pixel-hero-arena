import { Rarity } from '../types/game';

class ChiptuneSoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private chipTone(
    freq: number,
    endFreq: number,
    duration: number,
    wave: OscillatorType = 'square',
    volume = 0.09,
    delay = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(24, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private chipNoise(duration: number, cutoffFreq: number, volume = 0.14, delay = 0) {
    const ctx = this.getContext();
    if (!ctx) return;
    const length = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    // Bitcrushed 8-bit style stepped noise
    let hold = 0;
    for (let i = 0; i < length; i++) {
      if (i % 6 === 0) hold = Math.random() * 2 - 1;
      data[i] = hold;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoffFreq, ctx.currentTime + delay);

    const gain = ctx.createGain();
    const now = ctx.currentTime + delay;
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  public playUiClick() {
    this.chipTone(740, 1080, 0.055, 'square', 0.07);
  }

  public playTargetSelect() {
    this.chipTone(520, 780, 0.05, 'square', 0.06);
  }

  public playAttackSlash() {
    this.chipNoise(0.09, 3200, 0.14);
    this.chipTone(580, 140, 0.11, 'square', 0.09);
  }

  public playMagicExplosion() {
    this.chipNoise(0.26, 950, 0.2);
    this.chipTone(180, 48, 0.28, 'sawtooth', 0.12);
    this.chipTone(520, 120, 0.2, 'square', 0.08, 0.03);
  }

  public playLightningZap() {
    this.chipTone(1240, 260, 0.14, 'sawtooth', 0.1);
    this.chipNoise(0.14, 4200, 0.14, 0.03);
    this.chipTone(880, 180, 0.14, 'square', 0.08, 0.07);
  }

  public playHealSparkle() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((n, i) => {
      this.chipTone(n, n, 0.11, 'square', 0.07, i * 0.055);
    });
  }

  public playShieldBuff() {
    this.chipTone(440, 660, 0.12, 'triangle', 0.11);
    this.chipTone(660, 880, 0.14, 'square', 0.07, 0.06);
  }

  public playUltimateTrigger() {
    const arpeggio = [261.63, 329.63, 392, 523.25, 659.25, 783.99, 1046.5];
    arpeggio.forEach((f, i) => {
      this.chipTone(f, f * 1.02, 0.12, 'square', 0.085, i * 0.045);
    });
    this.chipNoise(0.32, 1600, 0.16, 0.14);
  }

  public playSummonWhoosh(highestRarity: Rarity) {
    this.chipNoise(0.45, 1400, 0.14);
    this.chipTone(180, 720, 0.55, 'square', 0.09);
    if (highestRarity === 'SSR') {
      this.chipTone(523.25, 1046.5, 0.45, 'triangle', 0.12, 0.24);
    }
  }

  public playSummonReveal(rarity: Rarity) {
    if (rarity === 'R') {
      this.chipTone(523.25, 523.25, 0.1, 'square', 0.08);
      this.chipTone(659.25, 659.25, 0.15, 'square', 0.08, 0.08);
    } else if (rarity === 'SR') {
      [587.33, 739.99, 880, 1174.66].forEach((n, i) => {
        this.chipTone(n, n, 0.15, 'square', 0.085, i * 0.06);
      });
    } else {
      const fanfare = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5, 1318.51, 1567.98];
      fanfare.forEach((n, i) => {
        this.chipTone(n, n, 0.18, 'square', 0.09, i * 0.07);
        this.chipTone(n * 0.5, n * 0.5, 0.18, 'triangle', 0.09, i * 0.07);
      });
    }
  }

  public playVictory() {
    const melody = [
      { f: 523.25, d: 0.11, t: 0 },
      { f: 523.25, d: 0.11, t: 0.11 },
      { f: 523.25, d: 0.11, t: 0.22 },
      { f: 659.25, d: 0.16, t: 0.34 },
      { f: 587.33, d: 0.12, t: 0.5 },
      { f: 783.99, d: 0.42, t: 0.62 },
    ];
    melody.forEach((m) => {
      this.chipTone(m.f, m.f, m.d, 'square', 0.09, m.t);
      this.chipTone(m.f * 0.5, m.f * 0.5, m.d, 'triangle', 0.1, m.t);
    });
  }

  public playDefeat() {
    const notes = [392.0, 349.23, 311.13, 261.63];
    notes.forEach((f, i) => {
      this.chipTone(f, f * 0.94, 0.22, 'square', 0.08, i * 0.16);
    });
  }
}

export const sfx = new ChiptuneSoundEngine();
