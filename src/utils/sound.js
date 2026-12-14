// Web Audio API Procedural Sound Engine
// Standalone, zero external audio files, zero latency, highly reliable

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.volume = 0.5;
  }

  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        this.ctx = new AudioContext();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setMuted(muted) {
    this.muted = muted;
  }

  isMuted() {
    return this.muted;
  }

  // Realistic ratchet tick sound as wheel spins past each segment pin
  playTickSound(speedRatio = 1) {
    if (this.muted) return;
    try {
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      const baseFreq = 500 + Math.min(speedRatio * 300, 600);
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(80, now + 0.04);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1200, now);
      filter.Q.setValueAtTime(3, now);

      gain.gain.setValueAtTime(0.3 * this.volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.045);
    } catch (e) {
      // Audio context issues gracefully ignored
    }
  }

  // Victorious festive chime fanfare when winner is revealed
  playWinnerFanfare() {
    if (this.muted) return;
    try {
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      // Festive bell chord: C5, E5, G5, C6, E6
      const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51];
      
      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const noteStart = now + idx * 0.08;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, noteStart);

        gain.gain.setValueAtTime(0.001, noteStart);
        gain.gain.linearRampToValueAtTime(0.25 * this.volume, noteStart + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, noteStart + 1.2);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(noteStart);
        osc.stop(noteStart + 1.25);
      });

      // Shimmering sleigh bells
      for (let i = 0; i < 5; i++) {
        const bellStart = now + 0.35 + i * 0.1;
        const bellOsc = this.ctx.createOscillator();
        const bellGain = this.ctx.createGain();
        bellOsc.type = 'sine';
        bellOsc.frequency.setValueAtTime(2093.00, bellStart);

        bellGain.gain.setValueAtTime(0.12 * this.volume, bellStart);
        bellGain.gain.exponentialRampToValueAtTime(0.001, bellStart + 0.2);

        bellOsc.connect(bellGain);
        bellGain.connect(this.ctx.destination);
        bellOsc.start(bellStart);
        bellOsc.stop(bellStart + 0.22);
      }
    } catch (e) {
      // ignore
    }
  }

  // Subtle UI click
  playClick() {
    if (this.muted) return;
    try {
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, now);
      osc.frequency.exponentialRampToValueAtTime(400, now + 0.05);

      gain.gain.setValueAtTime(0.15 * this.volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.05);
    } catch (e) {
      // ignore
    }
  }

  // Sparkly reveal when a chit is opened
  playChitReveal() {
    if (this.muted) return;
    try {
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      // Paper "whoosh"
      const noise = this.ctx.createBufferSource();
      const buffer = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * 0.25), this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
      noise.buffer = buffer;
      const nf = this.ctx.createBiquadFilter();
      nf.type = 'highpass';
      nf.frequency.setValueAtTime(2500, now);
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.12 * this.volume, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      noise.connect(nf);
      nf.connect(ng);
      ng.connect(this.ctx.destination);
      noise.start(now);

      // Rising magical chime: G5 B5 D6 G6
      [783.99, 987.77, 1174.66, 1567.98].forEach((freq, i) => {
        const start = now + 0.12 + i * 0.09;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.2 * this.volume, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.7);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(start);
        osc.stop(start + 0.75);
      });
    } catch (e) {
      // ignore
    }
  }


  // Jingle Bells Melody
  playCelebrationJingle() {
    if (this.muted) return;
    try {
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      // "Jingle Bells" signature phrase notes
      const melody = [
        { note: 659.25, duration: 0.18, delay: 0 },
        { note: 659.25, duration: 0.18, delay: 0.22 },
        { note: 659.25, duration: 0.38, delay: 0.44 },
        { note: 659.25, duration: 0.18, delay: 0.88 },
        { note: 659.25, duration: 0.18, delay: 1.10 },
        { note: 659.25, duration: 0.38, delay: 1.32 },
        { note: 659.25, duration: 0.18, delay: 1.76 },
        { note: 783.99, duration: 0.18, delay: 1.98 },
        { note: 523.25, duration: 0.28, delay: 2.20 },
        { note: 587.33, duration: 0.18, delay: 2.55 },
        { note: 659.25, duration: 0.55, delay: 2.78 }
      ];

      melody.forEach(item => {
        const noteStart = now + item.delay;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(item.note, noteStart);

        gain.gain.setValueAtTime(0.001, noteStart);
        gain.gain.linearRampToValueAtTime(0.22 * this.volume, noteStart + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, noteStart + item.duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(noteStart);
        osc.stop(noteStart + item.duration + 0.05);
      });
    } catch (e) {
      // ignore
    }
  }

  // "We Wish You A Merry Christmas" signature tune
  playWishYouMerryChristmas() {
    if (this.muted) return;
    try {
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      // D4(293.66), G4(392), G4(392), A4(440), G4(392), F#4(369.99), E4(329.63), C4(261.63)...
      const tune = [
        { note: 293.66, duration: 0.25, delay: 0 },
        { note: 392.00, duration: 0.25, delay: 0.3 },
        { note: 392.00, duration: 0.15, delay: 0.6 },
        { note: 440.00, duration: 0.15, delay: 0.8 },
        { note: 392.00, duration: 0.15, delay: 1.0 },
        { note: 369.99, duration: 0.15, delay: 1.2 },
        { note: 329.63, duration: 0.30, delay: 1.4 },
        { note: 329.63, duration: 0.25, delay: 1.8 },
        { note: 440.00, duration: 0.25, delay: 2.1 },
        { note: 440.00, duration: 0.15, delay: 2.4 },
        { note: 493.88, duration: 0.15, delay: 2.6 },
        { note: 440.00, duration: 0.15, delay: 2.8 },
        { note: 392.00, duration: 0.15, delay: 3.0 },
        { note: 369.99, duration: 0.40, delay: 3.2 }
      ];

      tune.forEach(item => {
        const noteStart = now + item.delay;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(item.note, noteStart);

        gain.gain.setValueAtTime(0.001, noteStart);
        gain.gain.linearRampToValueAtTime(0.24 * this.volume, noteStart + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, noteStart + item.duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(noteStart);
        osc.stop(noteStart + item.duration + 0.05);
      });
    } catch (e) {
      // ignore
    }
  }
}

export const sound = new SoundEngine();
