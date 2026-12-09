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
  | 'ui';

declare global {
  interface Window {
    __audio?: {
      sfx: (type: SfxType) => void;
    };
  }
}

class RetroAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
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

  public toggleMute(): boolean {
    this.muted = !this.muted;
    return this.muted;
  }

  public unlock(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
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
    if (this.muted) return;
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
        this.playTone(ctx, now, 'triangle', 440, 520, 0.045, 0.04);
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
    peakGain: number
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freqStart, startTime);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), startTime + duration);
    }
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + Math.min(0.015, duration * 0.25));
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
    filterType: BiquadFilterType
  ): void {
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(centerFreq, startTime);
    filter.Q.setValueAtTime(1.2, startTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(startTime);
    src.stop(startTime + duration + 0.02);
  }
}

export const gameAudio = new RetroAudioEngine();
