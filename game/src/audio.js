// audio.js — all sound synthesised with WebAudio: waves, cast whoosh,
// bobber plip, bite splash, reel clicks and the catch chime. No files.

export class PondAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.waves = null;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") this.ctx.resume();
      return true;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.8;
    this.master.connect(this.ctx.destination);
    this.startWaves();
    return true;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.8;
    return this.muted;
  }

  noiseBuffer(seconds) {
    const rate = this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(1, rate * seconds, rate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  startWaves() {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer(4);
    src.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 420;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.045;
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.11;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 0.028;
    lfo.connect(lfoGain).connect(gain.gain);
    src.connect(filter).connect(gain).connect(this.master);
    src.start();
    lfo.start();
    this.waves = src;
  }

  tone(freq, dur, type, vol, slideTo) {
    if (!this.ensure()) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(this.master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  noiseBurst(dur, vol, filterFreq, type = "bandpass") {
    if (!this.ensure()) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer(dur + 0.05);
    const filter = this.ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = filterFreq;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filter).connect(gain).connect(this.master);
    src.start(t);
  }

  castWhoosh(power) { this.noiseBurst(0.35, 0.05 + power * 0.08, 700 + power * 900); }
  plip() { this.tone(620, 0.16, "sine", 0.14, 240); this.noiseBurst(0.12, 0.05, 1400); }
  nibble() { this.tone(880, 0.07, "sine", 0.05, 660); }
  biteSplash() { this.noiseBurst(0.4, 0.2, 900); this.tone(340, 0.22, "triangle", 0.12, 150); }
  hookSet() { this.tone(190, 0.14, "square", 0.06, 320); }
  reelClick() { this.noiseBurst(0.03, 0.035, 2600, "highpass"); }
  lineSnap() { this.tone(1400, 0.18, "sawtooth", 0.1, 220); this.noiseBurst(0.2, 0.1, 1800); }
  fishEscaped() { this.tone(392, 0.3, "sine", 0.09, 196); }
  catchChime(rare) {
    const notes = rare ? [523, 659, 784, 1047, 1319] : [523, 659, 784];
    notes.forEach((f, i) => setTimeout(() => this.tone(f, 0.34, "triangle", 0.11), i * 95));
    this.noiseBurst(0.5, 0.14, 1100);
  }
  coin() { this.tone(1319, 0.12, "square", 0.045); setTimeout(() => this.tone(1760, 0.2, "square", 0.045), 70); }
  denied() { this.tone(196, 0.18, "square", 0.05, 147); }
}
