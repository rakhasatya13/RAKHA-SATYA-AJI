// Gentle romantic ambient piano & music-box synthesizer for "Sementara"
// Runs offline via Web Audio API so audio works immediately with no broken links.

interface ChordStep {
  bass: number;
  notes: number[];
  melody: Array<{ freq: number; beatOffset: number; duration: number }>;
}

// Warm dreamy progression in F Major / D Minor (64 BPM feeling, ~32s loop)
const SEMENTARA_PROGRESSION: ChordStep[] = [
  {
    bass: 174.61, // F3
    notes: [220.0, 261.63, 329.63, 392.0], // Fmaj9 shimmer
    melody: [
      { freq: 523.25, beatOffset: 0.0, duration: 1.5 }, // C5
      { freq: 587.33, beatOffset: 1.0, duration: 0.8 }, // D5
      { freq: 659.25, beatOffset: 1.75, duration: 1.6 }, // E5
      { freq: 523.25, beatOffset: 3.0, duration: 1.2 }, // C5
    ],
  },
  {
    bass: 164.81, // E3
    notes: [196.0, 246.94, 329.63, 392.0], // Em7
    melody: [
      { freq: 493.88, beatOffset: 0.0, duration: 1.4 }, // B4
      { freq: 523.25, beatOffset: 1.25, duration: 0.8 }, // C5
      { freq: 587.33, beatOffset: 2.0, duration: 1.4 }, // D5
      { freq: 440.0, beatOffset: 3.25, duration: 1.1 }, // A4
    ],
  },
  {
    bass: 146.83, // D3
    notes: [174.61, 220.0, 261.63, 329.63], // Dm9
    melody: [
      { freq: 440.0, beatOffset: 0.0, duration: 1.3 }, // A4
      { freq: 523.25, beatOffset: 1.0, duration: 0.9 }, // C5
      { freq: 587.33, beatOffset: 1.9, duration: 1.2 }, // D5
      { freq: 659.25, beatOffset: 3.0, duration: 1.3 }, // E5
    ],
  },
  {
    bass: 130.81, // C3
    notes: [196.0, 261.63, 293.66, 329.63], // Csus2/add9
    melody: [
      { freq: 587.33, beatOffset: 0.0, duration: 1.5 }, // D5
      { freq: 523.25, beatOffset: 1.5, duration: 1.1 }, // C5
      { freq: 392.0, beatOffset: 2.6, duration: 1.6 }, // G4
    ],
  },
  {
    bass: 116.54, // Bb2
    notes: [174.61, 220.0, 293.66, 349.23], // Bbmaj7
    melody: [
      { freq: 523.25, beatOffset: 0.0, duration: 1.2 }, // C5
      { freq: 440.0, beatOffset: 1.1, duration: 1.1 }, // A4
      { freq: 466.16, beatOffset: 2.2, duration: 1.0 }, // Bb4
      { freq: 523.25, beatOffset: 3.1, duration: 1.2 }, // C5
    ],
  },
  {
    bass: 110.0, // A2
    notes: [164.81, 220.0, 261.63, 329.63], // Am7
    melody: [
      { freq: 659.25, beatOffset: 0.0, duration: 1.6 }, // E5
      { freq: 587.33, beatOffset: 1.4, duration: 1.0 }, // D5
      { freq: 523.25, beatOffset: 2.4, duration: 1.8 }, // C5
    ],
  },
  {
    bass: 116.54, // Bb2
    notes: [174.61, 233.08, 293.66, 329.63], // Bb
    melody: [
      { freq: 440.0, beatOffset: 0.0, duration: 1.1 }, // A4
      { freq: 466.16, beatOffset: 1.0, duration: 1.0 }, // Bb4
      { freq: 523.25, beatOffset: 2.0, duration: 1.1 }, // C5
      { freq: 587.33, beatOffset: 3.0, duration: 1.2 }, // D5
    ],
  },
  {
    bass: 130.81, // C3
    notes: [174.61, 220.0, 261.63, 349.23], // F/C resolve
    melody: [
      { freq: 523.25, beatOffset: 0.0, duration: 2.2 }, // C5
      { freq: 440.0, beatOffset: 2.2, duration: 2.0 }, // A4
    ],
  },
];

const BEAT_SECONDS = 0.92;
const BAR_SECONDS = BEAT_SECONDS * 4;
export const SEMENTARA_DURATION_SECONDS = SEMENTARA_PROGRESSION.length * BAR_SECONDS;

export class SementaraSynth {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private timerId: number | null = null;
  private isPlaying = false;
  private elapsedSeconds = 0;
  private lastTickMs = 0;
  private nextBarTime = 0;
  private currentBarIndex = 0;
  private volume = 0.55;
  private onProgress?: (elapsed: number) => void;
  private onEnded?: () => void;
  private loop = true;

  constructor(options?: { onProgress?: (elapsed: number) => void; onEnded?: () => void }) {
    this.onProgress = options?.onProgress;
    this.onEnded = options?.onEnded;
  }

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume * 0.42;
      this.masterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  private playTone(freq: number, startTime: number, duration: number, peakGain: number, type: OscillatorType = 'sine'): void {
    if (!this.ctx || !this.masterGain) return;

    const osc = this.ctx.createOscillator();
    const harm = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, startTime);
    filter.frequency.exponentialRampToValueAtTime(520, startTime + duration);

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    harm.type = 'triangle';
    harm.frequency.setValueAtTime(freq * 2, startTime);

    const harmGain = this.ctx.createGain();
    harmGain.gain.value = 0.1;

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + 0.045);
    env.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);

    osc.connect(filter);
    harm.connect(harmGain);
    harmGain.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);

    osc.start(startTime);
    harm.start(startTime);
    osc.stop(startTime + duration + 0.08);
    harm.stop(startTime + duration + 0.08);
  }

  private scheduleBar(barIndex: number, startTime: number): void {
    const step = SEMENTARA_PROGRESSION[barIndex % SEMENTARA_PROGRESSION.length];

    // Warm low bass pad
    this.playTone(step.bass, startTime, BAR_SECONDS * 0.98, 0.28, 'sine');

    // Gentle arpeggiated piano chords
    step.notes.forEach((freq, idx) => {
      this.playTone(freq, startTime + idx * BEAT_SECONDS * 0.48, BEAT_SECONDS * 2.9, 0.13, 'triangle');
    });

    // Emotional music-box melody line
    step.melody.forEach((note) => {
      this.playTone(
        note.freq,
        startTime + note.beatOffset * BEAT_SECONDS,
        note.duration * BEAT_SECONDS,
        0.21,
        'sine'
      );
    });
  }

  public setVolume(nextVolume: number): void {
    this.volume = Math.max(0, Math.min(1, nextVolume));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.42, this.ctx.currentTime, 0.05);
    }
  }

  public setLoop(enabled: boolean): void {
    this.loop = enabled;
  }

  public seek(seconds: number): void {
    const clamped = Math.max(0, Math.min(SEMENTARA_DURATION_SECONDS, seconds));
    this.elapsedSeconds = clamped;
    this.currentBarIndex = Math.floor(clamped / BAR_SECONDS) % SEMENTARA_PROGRESSION.length;
    if (this.ctx && this.isPlaying) {
      this.nextBarTime = this.ctx.currentTime + 0.05;
      this.scheduleBar(this.currentBarIndex, this.nextBarTime);
      this.nextBarTime += BAR_SECONDS;
      this.currentBarIndex = (this.currentBarIndex + 1) % SEMENTARA_PROGRESSION.length;
    }
    this.onProgress?.(this.elapsedSeconds);
  }

  public async play(): Promise<void> {
    if (this.isPlaying) return;
    const ctx = this.ensureContext();
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        // Ignore resume rejection if blocked in headless environment
      }
    }

    this.isPlaying = true;
    this.lastTickMs = performance.now();
    this.currentBarIndex = Math.floor(this.elapsedSeconds / BAR_SECONDS) % SEMENTARA_PROGRESSION.length;
    this.nextBarTime = ctx.currentTime + 0.04;

    this.timerId = window.setInterval(() => {
      if (!this.isPlaying) return;
      const nowMs = performance.now();
      const dt = (nowMs - this.lastTickMs) / 1000;
      this.lastTickMs = nowMs;

      this.elapsedSeconds += dt;
      if (this.elapsedSeconds >= SEMENTARA_DURATION_SECONDS) {
        if (this.loop) {
          this.elapsedSeconds = this.elapsedSeconds % SEMENTARA_DURATION_SECONDS;
        } else {
          this.elapsedSeconds = 0;
          this.pause();
          this.onProgress?.(0);
          this.onEnded?.();
          return;
        }
      }

      if (this.ctx && this.ctx.currentTime + 0.25 >= this.nextBarTime) {
        this.scheduleBar(this.currentBarIndex, this.nextBarTime);
        this.nextBarTime += BAR_SECONDS;
        this.currentBarIndex = (this.currentBarIndex + 1) % SEMENTARA_PROGRESSION.length;
      }

      this.onProgress?.(this.elapsedSeconds);
    }, 120);
  }

  public pause(): void {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  public destroy(): void {
    this.pause();
    if (this.ctx) {
      this.ctx.close().catch(() => undefined);
      this.ctx = null;
      this.masterGain = null;
    }
  }
}

export function formatTrackTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
