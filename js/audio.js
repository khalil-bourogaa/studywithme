/* ==========================================================================
   Web Audio API Ambient Soundscape Mixer & Completion Chime
   Zero external audio assets needed — works completely offline!
   ========================================================================== */

export const AMBIENT_CHANNELS = [
  { id: 'rain', icon: '🌧️', labelEn: 'Soft Rain on Window', labelFr: 'Pluie douce sur la fenêtre' },
  { id: 'brown', icon: '🌊', labelEn: 'Warm Brown Noise', labelFr: 'Bruit brun apaisant' },
  { id: 'fire', icon: '🔥', labelEn: 'Library Fireplace', labelFr: 'Cheminée de bibliothèque' },
  { id: 'wind', icon: '🍃', labelEn: 'Evening Breeze', labelFr: 'Brise du soir' },
];

class AmbientMixer {
  constructor() {
    this.ctx = null;
    this.nodes = new Map();
    this.levels = {
      rain: 0,
      brown: 0,
      fire: 0,
      wind: 0,
    };
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  createNoiseBuffer(type) {
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * 3;
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    if (type === 'brown') {
      let lastOut = 0.0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 3.2;
      }
    } else if (type === 'pink') {
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.05;
        b6 = white * 0.115926;
      }
    } else {
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.45;
      }
    }
    return buffer;
  }

  buildChannel(id) {
    const gain = this.ctx.createGain();
    gain.gain.value = 0;
    gain.connect(this.ctx.destination);

    const src = this.ctx.createBufferSource();
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    if (id === 'rain') {
      src.buffer = this.createNoiseBuffer('pink');
      filter.type = 'bandpass';
      filter.frequency.value = 1100;
      filter.Q.value = 0.65;
    } else if (id === 'brown') {
      src.buffer = this.createNoiseBuffer('brown');
      filter.type = 'lowpass';
      filter.frequency.value = 340;
    } else if (id === 'fire') {
      src.buffer = this.createNoiseBuffer('brown');
      filter.type = 'bandpass';
      filter.frequency.value = 220;
      filter.Q.value = 1.1;
    } else {
      src.buffer = this.createNoiseBuffer('pink');
      filter.type = 'lowpass';
      filter.frequency.value = 520;
    }

    src.connect(filter);
    filter.connect(gain);
    src.start();

    this.nodes.set(id, { src, filter, gain });
  }

  setLevel(id, value) {
    const level = Math.max(0, Math.min(1, Number(value) || 0));
    this.levels[id] = level;

    if (level > 0) {
      this.ensureContext();
      if (!this.nodes.has(id)) {
        this.buildChannel(id);
      }
      const ch = this.nodes.get(id);
      ch.gain.gain.setTargetAtTime(level * 0.35, this.ctx.currentTime, 0.08);
    } else if (this.nodes.has(id) && this.ctx) {
      const ch = this.nodes.get(id);
      ch.gain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08);
    }
  }

  muteAll() {
    for (const id of Object.keys(this.levels)) {
      this.setLevel(id, 0);
    }
  }

  hasActiveSound() {
    return Object.values(this.levels).some((v) => v > 0);
  }

  playChime() {
    try {
      this.ensureContext();
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, now + idx * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.14 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 0.7);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + idx * 0.14);
        osc.stop(now + idx * 0.14 + 0.75);
      });
    } catch {
      // Audio playback blocked before interaction
    }
  }
}

export const ambientMixer = new AmbientMixer();
