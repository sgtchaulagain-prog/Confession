/**
 * Gentle Web Audio API music-box chime synthesizer for optional ambient romance.
 * Uses zero external assets and starts only upon explicit user interaction.
 */

const PROGRESSION: number[][] = [
  // Fmaj9
  [349.23, 440.0, 523.25, 659.25, 783.99],
  // Cmaj9
  [261.63, 329.63, 392.0, 493.88, 587.33],
  // Dm9
  [293.66, 349.23, 440.0, 523.25, 659.25],
  // Bbmaj7
  [233.08, 293.66, 349.23, 440.0, 523.25],
];

class RomanticMusicBox {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private timer: number | null = null;
  private step = 0;
  private playing = false;

  public isPlaying(): boolean {
    return this.playing;
  }

  public start(): void {
    if (this.playing) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    this.playing = true;
    const now = this.ctx.currentTime;
    this.masterGain?.gain.cancelScheduledValues(now);
    this.masterGain?.gain.linearRampToValueAtTime(0.14, now + 1.2);

    this.playNextNote();
    this.timer = window.setInterval(() => {
      this.playNextNote();
    }, 680);
  }

  public stop(): void {
    this.playing = false;
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.5);
    }
  }

  public playChime(freq = 659.25, volume = 0.22): void {
    if (!this.playing || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const env = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.value = 0.14;

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(volume, now + 0.03);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);

    osc.connect(env);
    overtone.connect(overtoneGain);
    overtoneGain.connect(env);
    env.connect(this.masterGain);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + 2.5);
    overtone.stop(now + 2.5);
  }

  private playNextNote(): void {
    if (!this.playing || !this.ctx || !this.masterGain) return;
    const chordIndex = Math.floor(this.step / 8) % PROGRESSION.length;
    const notePattern = [0, 2, 1, 3, 2, 4, 3, 1];
    const patternStep = this.step % 8;
    const freq = PROGRESSION[chordIndex][notePattern[patternStep]];
    const octaveShift = patternStep === 5 ? 2 : 1;

    this.playChime(freq * octaveShift, patternStep === 0 ? 0.34 : 0.2);

    // Subtle warm bass note on the downbeat of each chord
    if (patternStep === 0) {
      this.playChime(PROGRESSION[chordIndex][0] * 0.5, 0.24);
    }

    this.step += 1;
  }
}

export const musicBox = new RomanticMusicBox();
