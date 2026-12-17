/**
 * Launch Night's sounds, made in the browser (no audio files to download): flaps, floodlight
 * clunks, the drum, and the crowd. Browsers only allow sound after a click, so start() must be
 * called from one.
 */
export class StadiumSound {
  private ctx: AudioContext | null = null;
  private out: GainNode | null = null;
  private crowd: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  on = false;

  async start(): Promise<boolean> {
    try {
      if (!this.ctx) {
        this.ctx = new AudioContext();
        this.out = this.ctx.createGain();
        this.out.gain.value = 0.9;
        const limit = this.ctx.createDynamicsCompressor();
        this.out.connect(limit).connect(this.ctx.destination);
        const len = this.ctx.sampleRate * 4;
        this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const d = this.noise.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        this.murmur();
      }
      await this.ctx.resume();
      this.on = this.ctx.state === "running";
    } catch {
      this.on = false;
    }
    return this.on;
  }

  stop() {
    this.on = false;
    void this.ctx?.suspend();
  }

  close() {
    this.on = false;
    void this.ctx?.close();
    this.ctx = null;
  }

  private hiss(type: BiquadFilterType, freq: number, q: number, at: number, length: number, peak: number, attack = 0.002) {
    if (!this.on || !this.ctx || !this.noise || !this.out) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const f = this.ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(peak, at + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, at + length);
    src.connect(f).connect(g).connect(this.out);
    src.start(at, Math.random() * 3);
    src.stop(at + length + 0.05);
  }

  private thump(from: number, to: number, at: number, length: number, peak: number) {
    if (!this.on || !this.ctx || !this.out) return;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.frequency.setValueAtTime(from, at);
    o.frequency.exponentialRampToValueAtTime(to, at + length * 0.6);
    g.gain.setValueAtTime(peak, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + length);
    o.connect(g).connect(this.out);
    o.start(at);
    o.stop(at + length + 0.05);
  }

  /** A far-off crowd, barely there. */
  private murmur() {
    if (!this.ctx || !this.noise || !this.out) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const f = this.ctx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = 420;
    f.Q.value = 0.7;
    this.crowd = this.ctx.createGain();
    this.crowd.gain.value = 0.02;
    src.connect(f).connect(this.crowd).connect(this.out);
    src.start();
  }

  crowdLevel(level: number, seconds = 0.6) {
    if (!this.ctx || !this.crowd) return;
    this.crowd.gain.cancelScheduledValues(this.ctx.currentTime);
    this.crowd.gain.setTargetAtTime(level, this.ctx.currentTime, seconds / 3);
  }

  flap(loud = false) {
    if (this.ctx) this.hiss("bandpass", 1900 + Math.random() * 700, 1.2, this.ctx.currentTime, 0.03, loud ? 0.22 : 0.07);
  }

  /** A floodlight bank striking up. */
  clunk() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.thump(170, 70, t, 0.16, 0.5);
    this.hiss("bandpass", 950, 3, t, 0.09, 0.3);
    this.hiss("highpass", 5200, 0.5, t + 0.05, 0.22, 0.025);
  }

  drum(strong = false) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.thump(strong ? 120 : 95, 38, t, strong ? 1.1 : 0.6, strong ? 1 : 0.75);
    this.hiss("lowpass", 260, 0.7, t, 0.2, 0.35);
  }

  /** Zero: the stadium erupts, and the referee's whistle. */
  roar() {
    if (!this.on || !this.ctx || !this.out) return;
    const t = this.ctx.currentTime;
    this.thump(140, 30, t, 1.6, 1);
    this.hiss("bandpass", 700, 0.45, t, 5.5, 0.5, 0.35);
    this.hiss("bandpass", 1500, 0.6, t, 4.2, 0.22, 0.5);
    for (const [start, length] of [[0.35, 0.28], [0.72, 0.9]] as const) {
      const o = this.ctx.createOscillator();
      const trill = this.ctx.createOscillator();
      const depth = this.ctx.createGain();
      const g = this.ctx.createGain();
      o.type = "triangle";
      o.frequency.value = 2650;
      trill.frequency.value = 34;
      depth.gain.value = 190;
      trill.connect(depth).connect(o.frequency);
      g.gain.setValueAtTime(0.0001, t + start);
      g.gain.exponentialRampToValueAtTime(0.1, t + start + 0.03);
      g.gain.setValueAtTime(0.1, t + start + length - 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, t + start + length);
      o.connect(g).connect(this.out);
      o.start(t + start);
      trill.start(t + start);
      o.stop(t + start + length + 0.05);
      trill.stop(t + start + length + 0.05);
    }
  }

  /** An abort: the lights power down. */
  powerDown() {
    if (!this.ctx) return;
    this.thump(220, 32, this.ctx.currentTime, 1.4, 0.5);
    this.crowdLevel(0.02);
  }
}
