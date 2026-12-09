export type SfxType =
  | 'step'
  | 'crouchStep'
  | 'jump'
  | 'bounce'
  | 'climb'
  | 'land'
  | 'dash'
  | 'stoneThrow'
  | 'stoneLand'
  | 'coin'
  | 'hide'
  | 'unhide'
  | 'checkpoint'
  | 'suspicious'
  | 'alert'
  | 'caught'
  | 'stageClear'
  | 'page'
  | 'victory'
  | 'ui'
  | 'navMove'
  | 'navBack';

declare global {
  interface Window {
    __audio?: {
      sfx: (type: SfxType) => void;
    };
  }
}

export type MusicMood = 'title' | 'explore' | 'sanctuary';

const MUSIC_STORAGE_KEY = 'zaqueu_music_enabled_v1';

// D Hijaz (Phrygian Dominant) frequencies for warm ancient Jericho vibe
const EXPLORE_MELODY: (number | null)[] = [
  587.33, null, 622.25, 739.99, 622.25, null, 587.33, null,
  739.99, 783.99, 880.0, null, 783.99, 739.99, 622.25, null,
  587.33, null, 739.99, 880.0, 932.33, null, 880.0, 783.99,
  739.99, null, 622.25, 587.33, 523.25, null, 587.33, null,
];

const EXPLORE_BASS: (number | null)[] = [
  146.83, null, null, null, 220.0, null, 146.83, null,
  146.83, null, null, null, 155.56, null, 220.0, null,
  146.83, null, null, null, 233.08, null, 220.0, null,
  196.0, null, 155.56, null, 130.81, null, 146.83, null,
];

// Serene D Major harp/lyre motif for the Sycamore tree & Jesus encounter
const SANCTUARY_MELODY: (number | null)[] = [
  587.33, null, 739.99, null, 880.0, null, 1174.66, null,
  987.77, null, 880.0, null, 739.99, null, 659.25, null,
  587.33, null, 659.25, null, 739.99, null, 880.0, null,
  739.99, null, 659.25, null, 587.33, null, null, null,
];

const SANCTUARY_BASS: (number | null)[] = [
  146.83, null, null, null, 220.0, null, null, null,
  196.0, null, null, null, 146.83, null, null, null,
  123.47, null, null, null, 164.81, null, null, null,
  196.0, null, 220.0, null, 146.83, null, null, null,
];

function loadSavedMusicPref(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const raw = window.localStorage.getItem(MUSIC_STORAGE_KEY);
    if (raw === '0') return false;
  } catch {
    // Ignore storage read errors
  }
  return true;
}

class RetroAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private sfxVolume = 0.85;
  private musicEnabled = loadSavedMusicPref();
  private musicVolume = 0.7;
  private menuSounds = true;
  private musicMood: MusicMood = 'title';
  private musicTimer: number | null = null;
  private musicStep = 0;
  private unlocked = false;
  private noiseBuffer: AudioBuffer | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      window.__audio = {
        sfx: (type: SfxType) => this.play(type),
      };
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.muted) {
      this.stopMusicLoop();
    } else if (this.unlocked && this.musicEnabled) {
      this.startMusicLoop();
    }
    return this.muted;
  }

  public toggleMusic(): boolean {
    this.musicEnabled = !this.musicEnabled;
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(MUSIC_STORAGE_KEY, this.musicEnabled ? '1' : '0');
      } catch {
        // Ignore storage write errors
      }
    }
    if (this.musicEnabled && !this.muted) {
      this.unlock();
      this.startMusicLoop();
    } else {
      this.stopMusicLoop();
    }
    return this.musicEnabled;
  }

  public applySettings(opts: {
    sfxEnabled: boolean;
    sfxVolume: number;
    musicEnabled: boolean;
    musicVolume: number;
    menuSounds: boolean;
  }): void {
    this.muted = !opts.sfxEnabled;
    this.sfxVolume = Math.max(0, Math.min(1, opts.sfxVolume / 100));
    this.musicEnabled = opts.musicEnabled;
    this.musicVolume = Math.max(0, Math.min(1, opts.musicVolume / 100));
    this.menuSounds = opts.menuSounds;

    if (!this.musicEnabled || this.musicVolume <= 0.001) {
      this.stopMusicLoop();
    } else if (this.unlocked) {
      this.startMusicLoop();
    }
  }

  public setMusicMood(mood: MusicMood): void {
    if (this.musicMood === mood) return;
    this.musicMood = mood;
    this.musicStep = 0;
    if (this.musicTimer !== null) {
      this.stopMusicLoop();
      this.startMusicLoop();
    }
  }

  public unlock(): void {
    this.unlocked = true;
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (this.musicEnabled && this.musicTimer === null) {
      this.startMusicLoop();
    }
  }

  private startMusicLoop(): void {
    if (typeof window === 'undefined' || !this.musicEnabled || this.musicVolume <= 0.001 || !this.unlocked) return;
    if (this.musicTimer !== null) return;
    const stepMs = this.musicMood === 'sanctuary' ? 255 : this.musicMood === 'title' ? 235 : 195;
    this.musicTimer = window.setInterval(() => {
      this.tickMusic();
    }, stepMs);
  }

  private stopMusicLoop(): void {
    if (this.musicTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private tickMusic(): void {
    if (!this.musicEnabled || this.musicVolume <= 0.001) return;
    if (typeof document !== 'undefined' && document.hidden) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;

    const now = ctx.currentTime + 0.015;
    const step = this.musicStep % 32;
    this.musicStep++;

    const isSanctuary = this.musicMood === 'sanctuary';
    const isTitle = this.musicMood === 'title';
    const volScale = (isTitle ? 0.55 : isSanctuary ? 0.72 : 0.75) * this.musicVolume;

    const melodyArr = isSanctuary ? SANCTUARY_MELODY : EXPLORE_MELODY;
    const bassArr = isSanctuary ? SANCTUARY_BASS : EXPLORE_BASS;

    const lead = melodyArr[step];
    if (lead) {
      const wave: OscillatorType = isSanctuary ? 'sine' : 'triangle';
      const dur = isSanctuary ? 0.42 : 0.17;
      this.playTone(ctx, now, wave, lead, lead, dur, 0.036 * volScale, true);
      if (isSanctuary) {
        // Gentle octave shimmer
        this.playTone(ctx, now + 0.02, 'triangle', lead * 0.5, lead * 0.5, 0.34, 0.016 * volScale, true);
      }
    }

    const bass = bassArr[step];
    if (bass) {
      this.playTone(ctx, now, 'triangle', bass, bass, 0.3, 0.032 * volScale, true);
    }

    // Soft ancient frame-drum / darbuka pulse in explore/title moods
    if (!isSanctuary) {
      const beat = step % 8;
      if (beat === 0 || beat === 3) {
        // Dum (low warm pulse)
        this.playTone(ctx, now, 'sine', 112, 62, 0.075, 0.038 * volScale, true);
      } else if (beat === 2 || beat === 6) {
        // Tek (crisp soft tap)
        this.playNoiseBurst(ctx, now, 0.025, 1350, 0.018 * volScale, 'bandpass', true);
      }
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer) return this.noiseBuffer;
    const len = Math.floor(ctx.sampleRate * 0.4);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  public play(type: SfxType): void {
    const isNavSound = type === 'ui' || type === 'navMove' || type === 'navBack';
    if (isNavSound && !this.menuSounds) return;
    if (this.muted || this.sfxVolume <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    switch (type) {
      case 'step': {
        this.playNoiseBurst(ctx, now, 0.035, 420, 0.035, 'bandpass');
        this.playTone(ctx, now, 'triangle', 130, 80, 0.04, 0.03);
        break;
      }
      case 'crouchStep': {
        this.playNoiseBurst(ctx, now, 0.025, 260, 0.015, 'lowpass');
        break;
      }
      case 'jump': {
        this.playTone(ctx, now, 'triangle', 220, 480, 0.11, 0.07);
        break;
      }
      case 'bounce': {
        // Aladdin SNES bouncy awning boing!
        this.playTone(ctx, now, 'sine', 190, 620, 0.16, 0.09);
        this.playTone(ctx, now + 0.04, 'triangle', 340, 740, 0.12, 0.06);
        break;
      }
      case 'climb': {
        this.playNoiseBurst(ctx, now, 0.035, 680, 0.03, 'bandpass');
        this.playTone(ctx, now, 'triangle', 190, 240, 0.04, 0.03);
        break;
      }
      case 'land': {
        this.playNoiseBurst(ctx, now, 0.045, 240, 0.045, 'lowpass');
        this.playTone(ctx, now, 'sine', 110, 58, 0.05, 0.04);
        break;
      }
      case 'dash': {
        this.playNoiseBurst(ctx, now, 0.11, 900, 0.07, 'bandpass');
        this.playTone(ctx, now, 'triangle', 320, 140, 0.1, 0.05);
        break;
      }
      case 'stoneThrow': {
        this.playNoiseBurst(ctx, now, 0.055, 1100, 0.045, 'highpass');
        this.playTone(ctx, now, 'triangle', 420, 260, 0.065, 0.045);
        break;
      }
      case 'stoneLand': {
        this.playTone(ctx, now, 'triangle', 980, 620, 0.05, 0.075);
        this.playTone(ctx, now + 0.045, 'sine', 1240, 820, 0.06, 0.05);
        this.playNoiseBurst(ctx, now, 0.035, 1800, 0.04, 'bandpass');
        break;
      }
      case 'coin': {
        this.playTone(ctx, now, 'triangle', 880, 880, 0.06, 0.065);
        this.playTone(ctx, now + 0.055, 'sine', 1318.5, 1318.5, 0.14, 0.065);
        break;
      }
      case 'hide': {
        this.playNoiseBurst(ctx, now, 0.1, 520, 0.065, 'bandpass');
        this.playTone(ctx, now, 'sine', 260, 165, 0.1, 0.045);
        break;
      }
      case 'unhide': {
        this.playNoiseBurst(ctx, now, 0.08, 620, 0.05, 'bandpass');
        this.playTone(ctx, now, 'sine', 185, 290, 0.085, 0.045);
        break;
      }
      case 'checkpoint': {
        this.playTone(ctx, now, 'triangle', 440, 440, 0.1, 0.06);
        this.playTone(ctx, now + 0.08, 'triangle', 554.37, 554.37, 0.12, 0.06);
        this.playTone(ctx, now + 0.16, 'sine', 659.25, 659.25, 0.2, 0.065);
        break;
      }
      case 'suspicious': {
        this.playTone(ctx, now, 'square', 330, 440, 0.09, 0.04);
        this.playTone(ctx, now + 0.09, 'triangle', 440, 494, 0.11, 0.04);
        break;
      }
      case 'alert': {
        this.playTone(ctx, now, 'sawtooth', 480, 720, 0.13, 0.075);
        this.playTone(ctx, now + 0.1, 'sawtooth', 660, 880, 0.16, 0.075);
        break;
      }
      case 'caught': {
        this.playTone(ctx, now, 'sawtooth', 220, 92, 0.24, 0.09);
        this.playTone(ctx, now + 0.11, 'triangle', 146, 70, 0.28, 0.075);
        this.playNoiseBurst(ctx, now, 0.16, 260, 0.075, 'lowpass');
        break;
      }
      case 'stageClear': {
        const chord = [392.0, 493.88, 587.33, 783.99];
        chord.forEach((f, idx) => {
          this.playTone(ctx, now + idx * 0.09, 'triangle', f, f, 0.22, 0.065);
        });
        break;
      }
      case 'page': {
        this.playTone(ctx, now, 'sine', 392.0, 493.88, 0.08, 0.045);
        break;
      }
      case 'victory': {
        const notes = [392.0, 493.88, 587.33, 659.25, 783.99, 987.77];
        notes.forEach((f, idx) => {
          this.playTone(ctx, now + idx * 0.11, 'triangle', f, f, 0.28, 0.07);
        });
        break;
      }
      case 'ui': {
        this.playTone(ctx, now, 'sine', 520, 680, 0.055, 0.048);
        break;
      }
      case 'navMove': {
        this.playTone(ctx, now, 'sine', 640, 740, 0.036, 0.03);
        break;
      }
      case 'navBack': {
        this.playTone(ctx, now, 'sine', 440, 310, 0.06, 0.042);
        break;
      }
    }
  }

  private playTone(
    ctx: AudioContext,
    startTime: number,
    wave: OscillatorType,
    freqStart: number,
    freqEnd: number,
    duration: number,
    peakGain: number,
    isMusic = false
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freqStart, startTime);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), startTime + duration);
    }
    const scaledPeak = Math.max(0.0002, isMusic ? peakGain : peakGain * this.sfxVolume);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(scaledPeak, startTime + Math.min(0.015, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  private playNoiseBurst(
    ctx: AudioContext,
    startTime: number,
    duration: number,
    centerFreq: number,
    peakGain: number,
    filterType: BiquadFilterType,
    isMusic = false
  ): void {
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(centerFreq, startTime);
    filter.Q.setValueAtTime(1.2, startTime);

    const scaledPeak = Math.max(0.0002, isMusic ? peakGain : peakGain * this.sfxVolume);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(scaledPeak, startTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(startTime);
    src.stop(startTime + duration + 0.02);
  }
}

export const gameAudio = new RetroAudioEngine();
