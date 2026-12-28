import type { EngineLayout } from './types';

// Real-time procedural automotive sound engine (Web Audio API)
// Synthesizes engine note matching layout (I4, V6, V8, V10, V12, EV), tire screech, wind & shifts.

export class StreetAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private engineOsc1: OscillatorNode | null = null;
  private engineOsc2: OscillatorNode | null = null;
  private engineSub: OscillatorNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private engineGain: GainNode | null = null;

  private screechGain: GainNode | null = null;
  private screechFilter: BiquadFilterNode | null = null;
  private windGain: GainNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;

  private muted = false;
  private running = false;
  private layout: EngineLayout = 'V8';

  constructor(muted = false) {
    this.muted = muted;
  }

  public setMuted(m: boolean): void {
    this.muted = m;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(m ? 0 : 0.42, this.ctx.currentTime, 0.04);
    }
  }

  public start(layout: EngineLayout): void {
    this.layout = layout;
    if (this.running || typeof window === 'undefined') return;
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;

    const ctx = new Ctx();
    this.ctx = ctx;

    const master = ctx.createGain();
    master.gain.value = this.muted ? 0 : 0.42;
    master.connect(ctx.destination);
    this.master = master;

    // Engine harmonic stack
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 480;
    filter.Q.value = 2.2;

    const engGain = ctx.createGain();
    engGain.gain.value = 0.0;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const sub = ctx.createOscillator();

    const osc2Gain = ctx.createGain();
    const subGain = ctx.createGain();

    if (layout === 'EV') {
      osc1.type = 'sine';
      osc2.type = 'triangle';
      sub.type = 'sine';
      osc2Gain.gain.value = 0.35;
      subGain.gain.value = 0.12;
      filter.frequency.value = 1800;
    } else if (layout === 'V8') {
      osc1.type = 'sawtooth';
      osc2.type = 'sawtooth';
      sub.type = 'triangle';
      osc2Gain.gain.value = 0.48;
      subGain.gain.value = 0.55;
    } else if (layout === 'V10' || layout === 'V12') {
      osc1.type = 'sawtooth';
      osc2.type = 'triangle';
      sub.type = 'triangle';
      osc2Gain.gain.value = 0.52;
      subGain.gain.value = 0.28;
    } else {
      osc1.type = 'sawtooth';
      osc2.type = 'square';
      sub.type = 'triangle';
      osc2Gain.gain.value = 0.2;
      subGain.gain.value = 0.36;
    }

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    sub.connect(subGain);
    subGain.connect(filter);

    filter.connect(engGain);
    engGain.connect(master);

    osc1.start();
    osc2.start();
    sub.start();

    this.engineOsc1 = osc1;
    this.engineOsc2 = osc2;
    this.engineSub = sub;
    this.engineFilter = filter;
    this.engineGain = engGain;

    // Shared looped white-noise buffer for tire screech & wind rush
    const bufLen = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufLen; i++) data[i] = Math.random() * 2 - 1;

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const screechFilter = ctx.createBiquadFilter();
    screechFilter.type = 'bandpass';
    screechFilter.frequency.value = 1480;
    screechFilter.Q.value = 7.5;

    const screechGain = ctx.createGain();
    screechGain.gain.value = 0;

    noise.connect(screechFilter);
    screechFilter.connect(screechGain);
    screechGain.connect(master);

    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 420;
    windFilter.Q.value = 0.7;

    const windGain = ctx.createGain();
    windGain.gain.value = 0;

    noise.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(master);

    noise.start();
    this.noiseSource = noise;
    this.screechFilter = screechFilter;
    this.screechGain = screechGain;
    this.windFilter = windFilter;
    this.windGain = windGain;

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    this.running = true;
  }

  public update(rpm: number, maxRpm: number, throttle: number, speedKmh: number, slip: number): void {
    if (!this.ctx || !this.running) return;
    if (this.ctx.state === 'suspended' && !this.muted) {
      this.ctx.resume().catch(() => {});
    }
    const t = this.ctx.currentTime;
    const normRpm = Math.max(0.08, Math.min(1.08, rpm / Math.max(3000, maxRpm)));

    let baseHz = 45;
    let ratio2 = 1.5;
    if (this.layout === 'I4') {
      baseHz = 52 + normRpm * 165;
      ratio2 = 1.5;
    } else if (this.layout === 'V6') {
      baseHz = 48 + normRpm * 185;
      ratio2 = 1.333;
    } else if (this.layout === 'V8') {
      baseHz = 36 + normRpm * 155;
      ratio2 = 1.25;
    } else if (this.layout === 'V10') {
      baseHz = 56 + normRpm * 245;
      ratio2 = 1.5;
    } else if (this.layout === 'V12') {
      baseHz = 62 + normRpm * 290;
      ratio2 = 1.5;
    } else {
      // EV subtle high-tech motor whine
      baseHz = 120 + normRpm * 620;
      ratio2 = 2.02;
    }

    this.engineOsc1?.frequency.setTargetAtTime(baseHz, t, 0.03);
    this.engineOsc2?.frequency.setTargetAtTime(baseHz * ratio2, t, 0.03);
    this.engineSub?.frequency.setTargetAtTime(baseHz * 0.5, t, 0.03);

    const cutoff = this.layout === 'EV' ? 1400 + normRpm * 1800 : 280 + normRpm * 1150 + throttle * 650;
    this.engineFilter?.frequency.setTargetAtTime(cutoff, t, 0.04);

    const vol = this.layout === 'EV'
      ? Math.min(0.16, 0.02 + speedKmh * 0.00045 + throttle * 0.05)
      : 0.06 + throttle * 0.14 + normRpm * 0.08;
    this.engineGain?.gain.setTargetAtTime(vol, t, 0.04);

    // Tire screech based on lateral slip
    const screech = Math.max(0, Math.min(1, (slip - 0.18) * 1.45)) * Math.min(1, speedKmh / 45);
    this.screechGain?.gain.setTargetAtTime(screech * 0.16, t, 0.03);
    this.screechFilter?.frequency.setTargetAtTime(1250 + screech * 550, t, 0.05);

    // Wind rush above 70 km/h
    const wind = Math.max(0, Math.min(1, (speedKmh - 55) / 280));
    this.windGain?.gain.setTargetAtTime(wind * 0.18, t, 0.06);
    this.windFilter?.frequency.setTargetAtTime(320 + wind * 680, t, 0.08);
  }

  public shiftPop(): void {
    if (!this.ctx || !this.master || this.muted || this.layout === 'EV') return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(125, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.08);
    g.gain.setValueAtTime(0.16, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.095);
  }

  public turboWhoosh(): void {
    if (!this.ctx || !this.master || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.exponentialRampToValueAtTime(1950, t + 0.24);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.11, t + 0.06);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.36);
  }

  public crash(intensity: number): void {
    if (!this.ctx || !this.master || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(110, t);
    osc.frequency.exponentialRampToValueAtTime(32, t + 0.18);
    g.gain.setValueAtTime(Math.min(0.28, 0.08 + intensity * 0.2), t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.21);
  }

  public radarFlash(): void {
    if (!this.ctx || !this.master || this.muted) return;
    const t = this.ctx.currentTime;
    [880, 1320].forEach((hz, i) => {
      if (!this.ctx || !this.master) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(hz, t + i * 0.06);
      g.gain.setValueAtTime(0.12, t + i * 0.06);
      g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.06 + 0.2);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t + i * 0.06);
      osc.stop(t + i * 0.06 + 0.21);
    });
  }

  public dispose(): void {
    this.running = false;
    try {
      this.engineOsc1?.stop();
      this.engineOsc2?.stop();
      this.engineSub?.stop();
      this.noiseSource?.stop();
    } catch {
      // ignore already stopped
    }
    this.ctx?.close().catch(() => {});
    this.ctx = null;
    this.master = null;
  }
}
