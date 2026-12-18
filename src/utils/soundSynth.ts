/**
 * Organic Web Audio API synthesizer for Simfoni Nusantara.
 * Produces warm wooden kentongan taps, soft paper page flips,
 * regional pentatonic instrument chimes, and gentle ambient gamelan pulses
 * so the app has zero audio 404s even before external .mp3 assets are added.
 */

class NusantaraSoundEngine {
  private ctx: AudioContext | null = null;
  private bgmTimer: number | null = null;
  private muted = false;
  private bgmStep = 0;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) {
      this.stopAmbientBgm();
    }
  }

  unlock(): void {
    this.ensureContext();
  }

  /** Hollow wood tap (kentongan) for UI buttons */
  playWoodTap(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(175, now + 0.065);

    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.085);
  }

  /** Soft filtered cotton-paper rustle for encyclopedia flips */
  playPageFlip(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 0.16);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100, now);
    filter.Q.setValueAtTime(1.2, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }

  /** Distinct pentatonic chime when hovering/selecting one of the 7 island clusters */
  playIslandPop(regionId: string): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const regionTuning: Record<string, { freqs: number[]; type: OscillatorType }> = {
      sumatra: { freqs: [392, 440, 523.25], type: 'sine' }, // Saluang breathy flute
      jawa: { freqs: [261.63, 293.66, 392], type: 'triangle' }, // Saron bronze
      'bali-nusra': { freqs: [523.25, 587.33, 783.99], type: 'sine' }, // Gender shimmering
      kalimantan: { freqs: [329.63, 392, 493.88], type: 'triangle' }, // Sape plucked
      sulawesi: { freqs: [440, 523.25, 659.25], type: 'triangle' }, // Kolintang wood
      maluku: { freqs: [196, 293.66], type: 'sine' }, // Tifa & Totobuang
      papua: { freqs: [164.81, 246.94], type: 'sine' }, // Tifa warm drum
    };

    const config = regionTuning[regionId] ?? { freqs: [329.63, 392], type: 'sine' };
    const now = ctx.currentTime;

    config.freqs.slice(0, 2).forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + idx * 0.065;

      osc.type = config.type;
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.11, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.38);
    });
  }

  /** Plays a short 4-note traditional motif for the province showcase */
  playInstrumentSample(regionId: string): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const scales: Record<string, number[]> = {
      sumatra: [392, 440, 523.25, 587.33, 523.25],
      jawa: [261.63, 293.66, 329.63, 392, 440],
      'bali-nusra': [523.25, 587.33, 659.25, 783.99, 659.25],
      kalimantan: [329.63, 392, 493.88, 587.33, 493.88],
      sulawesi: [440, 523.25, 587.33, 659.25, 523.25],
      maluku: [196, 261.63, 329.63, 392, 293.66],
      papua: [146.83, 220, 293.66, 220, 146.83],
    };

    const notes = scales[regionId] ?? scales.jawa;
    const now = ctx.currentTime;

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + i * 0.22;

      osc.type = i === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.12, t + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.48);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.52);
    });
  }

  playFeedback(isCorrect: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const freqs = isCorrect ? [392, 493.88, 587.33] : [220, 185];

    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + i * 0.09;

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.11, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.26);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.28);
    });
  }

  startAmbientBgm(): void {
    if (this.muted || this.bgmTimer !== null || typeof window === 'undefined') return;
    const slendro = [261.63, 293.66, 329.63, 392.0, 440.0, 392.0, 329.63, 293.66];

    this.bgmTimer = window.setInterval(() => {
      if (this.muted) return;
      const ctx = this.ensureContext();
      if (!ctx || ctx.state !== 'running') return;

      const freq = slendro[this.bgmStep % slendro.length];
      this.bgmStep += 1;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0005, now);
      gain.gain.linearRampToValueAtTime(0.022, now + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + 1.45);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.5);
    }, 1600);
  }

  stopAmbientBgm(): void {
    if (this.bgmTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }
}

export const soundEngine = new NusantaraSoundEngine();
