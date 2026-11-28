/**
 * Original, synthesized sound effects, music and ambient soundscapes (Web Audio API). No audio
 * files or third-party recordings are used, so there are no licensing concerns.
 *
 * Music: 5 generative tracks (plus shuffle). Ambience: soundscapes built from filtered noise and
 * small scheduled events (raindrops, crackles, typing, waves, crickets), which can follow the HQ
 * room the player is in.
 */
type Sfx = "click" | "coin" | "correct" | "wrong" | "levelup" | "open" | "close" | "purchase" | "achievement" | "page" | "whoosh";

export const MUSIC_TRACKS = [
  { id: "strategy", name: "Situation Report", mood: "Slow, thoughtful strategy pads" },
  { id: "lofi", name: "Late Desk", mood: "Lo-fi beat with warm keys" },
  { id: "nocturne", name: "Night Cable", mood: "Gentle piano arpeggios with echo" },
  { id: "dawn", name: "Morning Dispatch", mood: "Bright, hopeful chords and bells" },
  { id: "pulse", name: "Wire Service", mood: "Soft electronic pulse for focus" },
  { id: "shuffle", name: "Shuffle", mood: "A different track every few minutes" },
] as const;
export type MusicTrack = (typeof MUSIC_TRACKS)[number]["id"];

export const AMBIENCES = [
  { id: "off", name: "Off", icon: "🔇" },
  { id: "room", name: "Match my HQ room", icon: "🏢" },
  { id: "rain", name: "Rain on the window", icon: "🌧️" },
  { id: "fireplace", name: "Library fireplace", icon: "🔥" },
  { id: "newsroom", name: "Busy newsroom", icon: "⌨️" },
  { id: "ocean", name: "Harbour waves", icon: "🌊" },
  { id: "night", name: "Rooftop night", icon: "🌙" },
  { id: "control", name: "Control room hum", icon: "🛰️" },
] as const;
export type Ambience = (typeof AMBIENCES)[number]["id"];
type Scape = Exclude<Ambience, "off" | "room">;

/** The soundscape for each HQ room when ambience is set to "Match my HQ room". */
export const ROOM_SCAPE: Record<string, Scape> = { office: "rain", library: "fireplace", situation: "control", briefing: "newsroom", rooftop: "night" };

const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);

class SoundEngine {
  private ctx: AudioContext | null = null;
  private sfxGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private ambGain: GainNode | null = null;
  private musicTimer: ReturnType<typeof setInterval> | null = null;
  private ambTimer: ReturnType<typeof setInterval> | null = null;
  private ambNodes: AudioNode[] = [];
  private noise: AudioBuffer | null = null;
  private playingTrack: Exclude<MusicTrack, "shuffle"> | null = null;
  private playingScape: Scape | null = null;
  private shuffleAt = 0;
  sfxOn = true;
  musicOn = false;
  sfxVolume = 0.6;
  musicVolume = 0.35;
  musicTrack: MusicTrack = "strategy";
  ambience: Ambience = "off";
  ambienceVolume = 0.5;
  /** the HQ room on screen, for ambience "room" (null outside the HQ) */
  room: string | null = null;

  private ensure() {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.sfxGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.ambGain = this.ctx.createGain();
      this.sfxGain.connect(this.ctx.destination);
      this.musicGain.connect(this.ctx.destination);
      this.ambGain.connect(this.ctx.destination);
      const len = this.ctx.sampleRate * 2;
      this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.apply();
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
    return this.ctx;
  }

  configure(o: { sfxOn: boolean; musicOn: boolean; sfxVolume: number; musicVolume: number; musicTrack?: MusicTrack; ambience?: Ambience; ambienceVolume?: number }) {
    const prevTrack = this.musicTrack;
    Object.assign(this, o);
    this.apply();
    if (this.musicOn && this.ctx) {
      if (prevTrack !== this.musicTrack) this.stopMusic();
      this.startMusic();
    }
    if (!this.musicOn) this.stopMusic();
    this.syncAmbience();
  }

  /** Called when the player enters or leaves an HQ room. */
  setRoom(room: string | null) {
    this.room = room;
    this.syncAmbience();
  }

  private apply() {
    if (this.sfxGain) this.sfxGain.gain.value = this.sfxOn ? this.sfxVolume * 0.5 : 0;
    if (this.musicGain) this.musicGain.gain.value = this.musicOn ? this.musicVolume * 0.18 : 0;
    if (this.ambGain) this.ambGain.gain.value = this.ambienceVolume * 0.5;
  }

  private tone(freq: number, start: number, dur: number, type: OscillatorType = "sine", vol = 0.5, dest?: AudioNode) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, start);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(vol, start + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    o.connect(g).connect(dest ?? this.sfxGain!);
    o.start(start);
    o.stop(start + dur + 0.05);
  }

  /** A short burst of filtered noise (drums, raindrops, crackles, typing). */
  private burst(start: number, dur: number, vol: number, filter: BiquadFilterType, freq: number, dest: AudioNode, q = 1) {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = filter;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(vol, start + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    src.connect(f).connect(g).connect(dest);
    src.start(start, Math.random() * 1.5);
    src.stop(start + dur + 0.05);
  }

  play(name: Sfx) {
    if (!this.sfxOn) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    switch (name) {
      case "click":
        this.tone(660, t, 0.07, "triangle", 0.25);
        break;
      case "open":
        this.tone(440, t, 0.09, "sine", 0.25);
        this.tone(660, t + 0.06, 0.12, "sine", 0.2);
        break;
      case "close":
        this.tone(520, t, 0.08, "sine", 0.18);
        this.tone(390, t + 0.05, 0.1, "sine", 0.15);
        break;
      case "coin":
        this.tone(988, t, 0.09, "square", 0.12);
        this.tone(1319, t + 0.07, 0.25, "square", 0.12);
        break;
      case "purchase":
        [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, t + i * 0.06, 0.2, "triangle", 0.25));
        break;
      case "correct":
        this.tone(659, t, 0.14, "sine", 0.35);
        this.tone(831, t + 0.09, 0.14, "sine", 0.35);
        this.tone(988, t + 0.18, 0.3, "sine", 0.35);
        break;
      case "wrong":
        this.tone(220, t, 0.18, "triangle", 0.3);
        this.tone(196, t + 0.12, 0.25, "triangle", 0.25);
        break;
      case "achievement":
        [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, t + i * 0.07, 0.35, "triangle", 0.25));
        break;
      case "levelup":
        [523, 659, 784, 1047].forEach((f, i) => this.tone(f, t + i * 0.11, 0.4, "square", 0.12));
        [1047, 1319, 1568].forEach((f) => this.tone(f, t + 0.5, 0.9, "sine", 0.18));
        break;
      case "page":
        this.burst(t, 0.18, 0.25, "bandpass", 2600, this.sfxGain!, 0.7);
        this.burst(t + 0.07, 0.14, 0.15, "highpass", 4000, this.sfxGain!);
        break;
      case "whoosh":
        this.burst(t, 0.35, 0.18, "bandpass", 900, this.sfxGain!, 0.6);
        break;
    }
  }

  // ---------------------------------------------------------------------------------- music

  startMusic() {
    const ctx = this.ensure();
    if (!ctx || this.musicTimer) return;
    const order: Exclude<MusicTrack, "shuffle">[] = ["strategy", "lofi", "nocturne", "dawn", "pulse"];
    const pick = () => {
      if (this.musicTrack !== "shuffle") return this.musicTrack;
      if (!this.playingTrack || Date.now() > this.shuffleAt) {
        const next = order.filter((x) => x !== this.playingTrack);
        this.shuffleAt = Date.now() + 3 * 60_000;
        return next[Math.floor(Math.random() * next.length)];
      }
      return this.playingTrack;
    };
    let bar = 0;
    const tick = () => {
      if (!this.ctx || !this.musicGain) return;
      this.playingTrack = pick();
      this.bar(this.playingTrack, bar++, this.ctx.currentTime + 0.05);
    };
    tick();
    // every track is written in 8-second bars
    this.musicTimer = setInterval(tick, 8000);
  }

  stopMusic() {
    if (this.musicTimer) clearInterval(this.musicTimer);
    this.musicTimer = null;
    this.playingTrack = null;
  }

  private pad(freqs: number[], t: number, dur: number, vol: number, type: OscillatorType, cutoff: [number, number]) {
    const ctx = this.ctx!;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(cutoff[0], t);
    filter.frequency.linearRampToValueAtTime(cutoff[1], t + dur / 2);
    filter.frequency.linearRampToValueAtTime(cutoff[0], t + dur);
    filter.connect(this.musicGain!);
    for (const f of freqs)
      for (const detune of [-6, 6]) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = type;
        o.frequency.value = f;
        o.detune.value = detune;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(vol, t + Math.min(2.5, dur / 3));
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.5);
        o.connect(g).connect(filter);
        o.start(t);
        o.stop(t + dur + 0.6);
      }
  }

  /** A plucked / keyed note with a soft echo, used by several tracks. */
  private key(freq: number, t: number, dur: number, vol: number, type: OscillatorType = "triangle", echo = 0) {
    const ctx = this.ctx!;
    let dest: AudioNode = this.musicGain!;
    if (echo) {
      const d = ctx.createDelay(1);
      d.delayTime.value = 0.375;
      const fb = ctx.createGain();
      fb.gain.value = echo;
      d.connect(fb).connect(d);
      const wet = ctx.createGain();
      wet.gain.value = 0.5;
      d.connect(wet).connect(this.musicGain!);
      const split = ctx.createGain();
      split.connect(this.musicGain!);
      split.connect(d);
      dest = split;
      setTimeout(() => {
        try {
          fb.disconnect();
          d.disconnect();
        } catch {
          /* already gone */
        }
      }, (t - ctx.currentTime + dur + 4) * 1000);
    }
    this.tone(freq, t, dur, type, vol, dest);
  }

  private bar(track: Exclude<MusicTrack, "shuffle">, n: number, t: number) {
    switch (track) {
      case "strategy": {
        const chords = [
          [146.83, 220, 293.66, 349.23],
          [130.81, 196, 261.63, 329.63],
          [116.54, 174.61, 233.08, 293.66],
          [110, 164.81, 220, 277.18],
        ];
        const c = chords[n % 4];
        this.pad(c, t, 8, 0.06, "sawtooth", [500, 1100]);
        for (let k = 0; k < 4; k++) this.tone(c[0] / 2, t + k * 2, 1.2, "sine", 0.12, this.musicGain!);
        break;
      }
      case "lofi": {
        // 16 eighth notes of 0.5s: a relaxed 60 bpm groove
        const prog = [
          [57, 60, 64, 67, 71], // Am9-ish
          [53, 57, 60, 64, 67], // Fmaj9
          [55, 59, 62, 65, 69], // G9
          [52, 55, 59, 62, 67], // Em
        ];
        const c = prog[n % 4];
        this.pad(c.map(midi), t, 7.6, 0.035, "triangle", [700, 1400]);
        for (let i = 0; i < 16; i++) {
          const s = t + i * 0.5;
          if (i % 8 === 0 || i % 8 === 5) this.tone(55, s, 0.35, "sine", 0.35, this.musicGain!); // kick
          if (i % 8 === 4) this.burst(s, 0.18, 0.12, "bandpass", 1800, this.musicGain!, 0.8); // snare
          this.burst(s + (i % 2 ? 0.06 : 0), 0.05, 0.05, "highpass", 7000, this.musicGain!); // hat (swung)
        }
        [0, 3, 6, 10, 13].forEach((step, i) => this.key(midi(c[(i + n) % c.length] + 12), t + step * 0.5, 0.9, 0.09, "sine"));
        break;
      }
      case "nocturne": {
        const prog = [
          [50, 57, 62, 65, 69],
          [46, 53, 58, 62, 65],
          [48, 55, 60, 64, 67],
          [45, 52, 57, 61, 64],
        ];
        const c = prog[n % 4];
        this.tone(midi(c[0] - 12), t, 7.5, "sine", 0.12, this.musicGain!);
        const pattern = [1, 2, 3, 4, 3, 2, 1, 2, 3, 4, 3, 2];
        pattern.forEach((p, i) => this.key(midi(c[p]), t + i * (8 / 12), 1.6, 0.08, "triangle", 0.35));
        break;
      }
      case "dawn": {
        const prog = [
          [60, 64, 67, 71],
          [57, 60, 64, 67],
          [53, 57, 60, 64],
          [55, 59, 62, 67],
        ];
        const c = prog[n % 4];
        this.pad(c.map(midi), t, 8, 0.045, "sawtooth", [900, 2000]);
        this.tone(midi(c[0] - 24), t, 7.5, "sine", 0.1, this.musicGain!);
        const melody = [76, 79, 74, 72, 76, 74, 71, 72];
        [0, 2.5, 4, 6].forEach((s, i) => this.key(midi(melody[(n * 2 + i) % melody.length]), t + s, 1.8, 0.07, "sine", 0.25));
        break;
      }
      case "pulse": {
        const roots = [57, 53, 55, 52];
        const r = roots[n % 4];
        const arp = [0, 7, 12, 15, 12, 7, 3, 7];
        for (let i = 0; i < 32; i++) {
          const s = t + i * 0.25;
          this.key(midi(r + arp[i % 8] + 12), s, 0.22, 0.045, "square");
          if (i % 4 === 0) this.tone(midi(r - 12), s, 0.5, "sine", 0.18, this.musicGain!);
        }
        this.pad([r, r + 3, r + 7].map(midi), t, 8, 0.025, "sawtooth", [400, 900]);
        break;
      }
    }
  }

  // -------------------------------------------------------------------------------- ambience

  private wantedScape(): Scape | null {
    if (this.ambience === "off") return null;
    if (this.ambience === "room") return this.room ? ROOM_SCAPE[this.room] ?? null : null;
    return this.ambience;
  }

  private syncAmbience() {
    const want = this.wantedScape();
    if (want === this.playingScape) return;
    this.stopAmbience();
    if (!want) return;
    const ctx = this.ensure();
    if (!ctx) return;
    this.playingScape = want;
    this.startScape(want);
  }

  private stopAmbience() {
    if (this.ambTimer) clearInterval(this.ambTimer);
    this.ambTimer = null;
    for (const n of this.ambNodes) {
      try {
        (n as AudioScheduledSourceNode).stop?.();
        n.disconnect();
      } catch {
        /* already stopped */
      }
    }
    this.ambNodes = [];
    this.playingScape = null;
  }

  /** A continuous filtered-noise bed, optionally swelling (wind, waves). */
  private bed(filter: BiquadFilterType, freq: number, vol: number, q = 0.7, lfo?: { rate: number; depth: number }) {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = filter;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.value = vol;
    src.connect(f).connect(g).connect(this.ambGain!);
    src.start();
    this.ambNodes.push(src, f, g);
    if (lfo) {
      const o = ctx.createOscillator();
      const og = ctx.createGain();
      o.frequency.value = lfo.rate;
      og.gain.value = lfo.depth;
      o.connect(og).connect(g.gain);
      o.start();
      this.ambNodes.push(o, og);
    }
  }

  private startScape(s: Scape) {
    const ctx = this.ctx!;
    const out = this.ambGain!;
    const every = (ms: number, fn: (t: number) => void) => {
      this.ambTimer = setInterval(() => {
        if (this.ctx) fn(this.ctx.currentTime);
      }, ms);
    };
    switch (s) {
      case "rain":
        this.bed("lowpass", 1200, 0.35);
        this.bed("highpass", 5000, 0.08);
        every(120, (t) => {
          for (let i = 0; i < 3; i++) if (Math.random() < 0.6) this.burst(t + Math.random() * 0.12, 0.03, 0.06 + Math.random() * 0.08, "bandpass", 2500 + Math.random() * 3000, out, 2);
          if (Math.random() < 0.004) this.burst(t, 3.5, 0.25, "lowpass", 120, out); // distant thunder
        });
        break;
      case "fireplace":
        this.bed("lowpass", 400, 0.35, 0.7, { rate: 0.2, depth: 0.08 });
        every(90, (t) => {
          if (Math.random() < 0.55) this.burst(t + Math.random() * 0.09, 0.02 + Math.random() * 0.03, 0.08 + Math.random() * 0.25, "highpass", 1500 + Math.random() * 3000, out);
          if (Math.random() < 0.03) this.burst(t, 0.15, 0.3, "bandpass", 700, out, 1.5); // log pop
        });
        break;
      case "newsroom":
        this.bed("bandpass", 450, 0.18, 0.8, { rate: 0.13, depth: 0.05 }); // murmur
        every(110, (t) => {
          if (Math.random() < 0.5) this.burst(t, 0.025, 0.1 + Math.random() * 0.06, "bandpass", 3200 + Math.random() * 1500, out, 3); // keys
          if (Math.random() < 0.006) [880, 1175].forEach((f, i) => this.tone(f, t + i * 0.15, 0.35, "sine", 0.04, out)); // a phone in the distance
          if (Math.random() < 0.01) this.burst(t, 0.3, 0.08, "bandpass", 1200, out, 0.5); // paper
        });
        break;
      case "ocean":
        this.bed("lowpass", 700, 0.25, 0.7, { rate: 0.09, depth: 0.22 });
        this.bed("bandpass", 2200, 0.05, 0.5, { rate: 0.09, depth: 0.04 });
        every(900, (t) => {
          if (Math.random() < 0.12) [1568, 1760].forEach((f, i) => this.tone(f + Math.random() * 80, t + i * 0.12, 0.12, "sine", 0.025, out)); // gulls
          if (Math.random() < 0.02) this.tone(73, t, 3, "sine", 0.06, out); // ship horn
        });
        break;
      case "night":
        this.bed("lowpass", 500, 0.22, 0.6, { rate: 0.07, depth: 0.16 }); // wind
        this.bed("bandpass", 300, 0.06, 0.4); // far traffic
        every(260, (t) => {
          if (Math.random() < 0.45) for (let k = 0; k < 3; k++) this.tone(4200 + Math.random() * 300, t + k * 0.05, 0.03, "sine", 0.02, out); // crickets
          if (Math.random() < 0.004) this.burst(t, 2.5, 0.06, "bandpass", 600, out, 0.4); // passing plane
        });
        break;
      case "control":
        {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = "sine";
          o.frequency.value = 60;
          g.gain.value = 0.05;
          o.connect(g).connect(out);
          o.start();
          this.ambNodes.push(o, g);
        }
        this.bed("lowpass", 250, 0.18);
        every(700, (t) => {
          if (Math.random() < 0.18) this.tone(1320, t, 0.08, "sine", 0.03, out); // console blip
          if (Math.random() < 0.05) [988, 1319].forEach((f, i) => this.tone(f, t + i * 0.1, 0.09, "square", 0.012, out));
          if (Math.random() < 0.08) this.burst(t, 0.6, 0.04, "bandpass", 1500, out, 0.6); // radio static
        });
        break;
    }
  }
}

export const sound = new SoundEngine();
