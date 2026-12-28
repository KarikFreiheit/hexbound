/* ---------- Audio ----------
 No files: every sound is a recipe, rendered once into a buffer after the first tap, then replayed.
 Playing one costs two or three nodes, so a wild cast stays cheap. Everything is in D minor.
   sfx(name, { n, x, v, at })  n: steps up the scale, x: board x for panning, v: volume, at: delay in s
   snd(...) in game.js still works and goes through the same mixer.
 Safe to call before audio starts and where there is no AudioContext at all. */
const AUDIO = (() => {
  const SR = 32000,
    CAP = 22, // most effects sounding at once
    LOUD = 1.35,
    MUSIC = 0.64, // bus levels: music sits well under the spells
    N = (s) => 146.832 * 2 ** (s / 12), // semitones above D3
    PENTA = [0, 3, 5, 7, 10],
    deg = (n) => PENTA[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5),
    // a run climbs two octaves, then rolls around the top
    stair = (n) => (n < 10 ? n : 10 - Math.abs(((n - 10) % 6) - 3)),
    rnd = Math.random;
  let ac = null,
    bus = null,
    offline = 0,
    noise = null,
    timer = 0;
  const buf = {},
    runs = {},
    voices = [];
  let uiT = -1;

  /* ----- Building blocks for recipes. Times in seconds, pitches in Hz ----- */
  function kit(c, out) {
    const env = (t, a, d, v) => {
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, 0);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(v, t + a);
        g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
        g.connect(out);
        return g;
      },
      filt = (t, d, ty, f, to, q) => {
        const b = c.createBiquadFilter();
        b.type = ty;
        b.Q.value = q;
        b.frequency.setValueAtTime(f, t);
        if (to) b.frequency.exponentialRampToValueAtTime(to, t + d);
        return b;
      };
    // plain tone: to = glide target, cut = lowpass
    const o = (ty, f, t, d, v, p = {}) => {
      const a = p.a || 0.003,
        s = c.createOscillator();
      s.type = ty;
      s.frequency.setValueAtTime(f, t);
      if (p.to) s.frequency.exponentialRampToValueAtTime(p.to, t + (p.gl || a + d));
      if (p.det) s.detune.value = p.det;
      let e = s;
      if (p.cut) e = s.connect(filt(t, a + d, "lowpass", p.cut, p.cutTo, p.q || 0.7));
      e.connect(env(t, a, d, v));
      s.start(t);
      s.stop(t + a + d + 0.02);
    };
    // bell, glass or metal, depending on the ratio
    const fm = (f, r, i, t, d, v, a = 0.002) => {
      const s = c.createOscillator(),
        m = c.createOscillator(),
        g = c.createGain();
      s.frequency.value = f;
      m.frequency.value = f * r;
      g.gain.setValueAtTime(f * i, t);
      g.gain.exponentialRampToValueAtTime(f * i * 0.02 + 0.01, t + a + d * 0.6);
      m.connect(g).connect(s.frequency);
      s.connect(env(t, a, d, v));
      for (const q of [s, m]) {
        q.start(t);
        q.stop(t + a + d + 0.02);
      }
    };
    const n = (t, d, v, p = {}) => {
      const s = c.createBufferSource(),
        a = p.a || 0.002;
      s.buffer = noise;
      s.loop = true;
      s.connect(filt(t, a + d, p.ty || "bandpass", p.f || 1000, p.to, p.q || 0.8)).connect(env(t, a, d, v));
      s.start(t, (t * 0.37) % 1);
      s.stop(t + a + d + 0.02);
    };
    // several bells in a row
    const run = (L, t, gap, d, v, r = 2, i = 1.2) => L.forEach((s, j) => fm(N(s), r, i, t + j * gap, d, v));
    // soft held chord
    const pad = (L, t, a, d, v, cut = 1800) => {
      for (const s of L)
        for (const q of [-7, 6]) o("sawtooth", N(s), t, d, v / L.length, { a, det: q, cut, q: 0.5 });
    };
    return { o, fm, n, run, pad };
  }

  /* ----- Sounds: [length, volume, recipe, options] -----
   p: priority 0 to 3, gap: least time between two, up: climbs when repeated quickly, g: shares its climb with a group,
   wet: reverb, j: random detune in cents, duck: [music level, seconds], ui: counts as an answer to a tap */
  const HIT = { p: 0, gap: 0.034, up: 1, g: "hit", j: 8 },
    KILL = { p: 1, gap: 0.045, g: "kill", up: 1, wet: 1 },
    pop = (k) => {
      k.o("sine", N(12), 0, 0.13, 0.5, { to: N(24), gl: 0.05 });
      k.o("triangle", N(24), 0.03, 0.16, 0.22);
    };
  const SFX = {
    tap: [0.12, 0.13, (k) => (k.o("sine", N(24), 0, 0.06, 0.5), k.fm(N(36), 2, 0.5, 0, 0.04, 0.15)), { p: 1, gap: 0.05, ui: 1 }],
    no: [0.3, 0.2, (k) => (k.o("triangle", N(0), 0, 0.09, 0.5, { cut: 900 }), k.o("triangle", N(-5), 0.1, 0.13, 0.5, { cut: 700 })), { p: 2, gap: 0.12, ui: 1 }],
    cast: [
      0.6,
      0.3,
      (k) => {
        k.n(0, 0.26, 0.5, { f: 350, to: 3200, a: 0.07, q: 1.2 });
        k.o("sine", N(0), 0, 0.22, 0.6, { to: N(12), a: 0.02 });
        k.run([19, 24, 31], 0.05, 0.035, 0.3, 0.13);
      },
      { p: 2, gap: 0.1, wet: 1, ui: 1 },
    ],
    shot: [0.1, 0.1, (k) => (k.o("triangle", N(12), 0, 0.06, 0.5, { to: N(7) }), k.n(0, 0.025, 0.12, { f: 2600 })), { p: 0, gap: 0.05, up: 1 }],
    hit: [0.12, 0.13, (k) => (k.o("triangle", N(12), 0, 0.08, 0.5), k.n(0, 0.03, 0.25, { f: 1600 })), HIT],
    hit_flame: [
      0.2,
      0.17,
      (k) => {
        k.n(0, 0.12, 0.5, { ty: "lowpass", f: 2400, to: 300 });
        k.o("triangle", N(12), 0, 0.1, 0.5, { cut: 1500 });
        k.n(0.05, 0.02, 0.25, { f: 3600 });
      },
      HIT,
    ],
    hit_frost: [0.24, 0.12, (k) => (k.fm(N(24), 4, 0.7, 0, 0.18, 0.4), k.n(0, 0.025, 0.2, { ty: "highpass", f: 5500 })), HIT],
    hit_arcane: [0.18, 0.14, (k) => (k.fm(N(12), 2, 2.4, 0, 0.13, 0.5), k.o("sine", N(24), 0, 0.06, 0.2)), HIT],
    hit_shadow: [
      0.24,
      0.17,
      (k) => {
        for (const q of [-14, 13]) k.o("sawtooth", N(0), 0, 0.16, 0.3, { det: q, cut: 1500, cutTo: 200, q: 3 });
        k.o("sine", N(12), 0, 0.09, 0.3);
      },
      HIT,
    ],
    kill: [0.3, 0.2, pop, KILL],
    kill_flame: [0.4, 0.25, (k) => (pop(k), k.n(0, 0.26, 0.4, { ty: "lowpass", f: 2600, to: 180 }), k.o("sine", N(0), 0, 0.16, 0.4, { to: N(-12) })), KILL],
    kill_frost: [
      0.5,
      0.2,
      (k) => {
        pop(k);
        [36, 31, 43].forEach((s, i) => k.fm(N(s), 2.76, 0.5, 0.02 + i * 0.035, 0.24, 0.13));
        k.n(0, 0.07, 0.25, { ty: "highpass", f: 5000 });
      },
      KILL,
    ],
    kill_arcane: [0.45, 0.21, (k) => (pop(k), k.fm(N(24), 2, 1.8, 0, 0.3, 0.25), k.fm(N(31), 1, 1.2, 0.05, 0.3, 0.16)), KILL],
    kill_shadow: [
      0.5,
      0.23,
      (k) => {
        pop(k);
        for (const q of [-18, 17]) k.o("sawtooth", N(12), 0, 0.34, 0.2, { to: N(0), det: q, cut: 1800, cutTo: 160, q: 4 });
        k.n(0, 0.3, 0.12, { f: 900, to: 250, a: 0.05 });
      },
      KILL,
    ],
    bounce: [0.16, 0.1, (k) => (k.o("sine", N(12), 0, 0.11, 0.6), k.o("sine", N(36), 0, 0.03, 0.2), k.n(0, 0.012, 0.12, { f: 2200 })), { p: 0, gap: 0.045, up: 1, j: 6 }],
    crit: [
      0.4,
      0.24,
      (k) => {
        k.n(0, 0.05, 0.5, { ty: "highpass", f: 3000 });
        k.fm(N(31), 1.41, 2.2, 0, 0.26, 0.35);
        k.fm(N(24), 2, 1.5, 0.02, 0.3, 0.3);
        k.o("sine", N(0), 0, 0.1, 0.6, { to: N(-12) });
      },
      { p: 1, gap: 0.09, up: 1, wet: 1 },
    ],
    boom: [
      0.45,
      0.3,
      (k) => {
        k.o("sine", 150, 0, 0.32, 0.8, { to: 42, gl: 0.14 });
        k.n(0, 0.26, 0.55, { ty: "lowpass", f: 1500, to: 120 });
      },
      { p: 1, gap: 0.075, j: 130 },
    ],
    boom_big: [
      1.3,
      0.46,
      (k) => {
        k.o("sine", 120, 0, 1, 0.9, { to: 31, gl: 0.35 });
        k.n(0, 0.8, 0.6, { ty: "lowpass", f: 3200, to: 80 });
        k.n(0, 0.05, 0.4, { ty: "highpass", f: 2500 });
        [0.12, 0.21, 0.33].forEach((t) => k.n(t, 0.05, 0.12, { f: 1400 }));
      },
      { p: 2, gap: 0.16, j: 60, wet: 1, duck: [0.55, 0.3] },
    ],
    meteor: [
      0.9,
      0.38,
      (k) => {
        k.n(0, 0.07, 0.3, { f: 3800, to: 900, a: 0.03 });
        k.o("sine", 135, 0.05, 0.6, 0.9, { to: 36, gl: 0.22 });
        k.n(0.05, 0.5, 0.55, { ty: "lowpass", f: 2200, to: 100 });
      },
      { p: 1, gap: 0.09, j: 90, wet: 1 },
    ],
    lightning: [
      0.35,
      0.17,
      (k) => {
        [0, 0.03, 0.05, 0.1, 0.14].forEach((t, i) => k.n(t, 0.022, 0.5 - i * 0.08, { f: 4200 - i * 500, q: 0.6 }));
        k.o("sawtooth", N(36), 0, 0.09, 0.22, { to: N(12), cut: 5000 });
        k.fm(N(24), 1.41, 3, 0.02, 0.14, 0.12);
      },
      { p: 1, gap: 0.07, up: 1, j: 25 },
    ],
    freeze: [
      0.6,
      0.17,
      (k) => {
        [36, 43, 39, 48].forEach((s, i) => k.fm(N(s), 2.76, 0.4, i * 0.04, 0.3, 0.2));
        k.n(0, 0.3, 0.16, { ty: "highpass", f: 4000, to: 8000, a: 0.03 });
      },
      { p: 1, gap: 0.12, wet: 1 },
    ],
    ice: [0.35, 0.2, (k) => (k.n(0, 0.09, 0.4, { ty: "highpass", f: 3500 }), k.run([43, 36, 31], 0, 0.03, 0.18, 0.2, 2.76, 0.6)), { p: 1, gap: 0.06, wet: 1 }],
    miss: [0.2, 0.12, (k) => k.n(0, 0.13, 0.5, { f: 1200, to: 3400, a: 0.04, q: 2.5 }), { p: 1, gap: 0.08 }],
    portal: [
      0.5,
      0.17,
      (k) => {
        for (const q of [-9, 9]) k.o("sine", N(12), 0, 0.36, 0.3, { to: N(31), gl: 0.16, det: q });
        k.fm(N(24), 1.5, 2.5, 0.08, 0.3, 0.16);
        k.n(0, 0.2, 0.14, { f: 600, to: 3000, a: 0.05, q: 3 });
      },
      { p: 1, gap: 0.08, wet: 1, up: 1 },
    ],
    gate: [0.4, 0.17, (k) => k.run([24, 31, 36], 0, 0.045, 0.24, 0.3, 2, 0.9), { p: 1, gap: 0.09, wet: 1, up: 1 }],
    launcher: [
      0.4,
      0.22,
      (k) => {
        k.o("triangle", N(-5), 0, 0.24, 0.6, { to: N(24), gl: 0.13 });
        k.n(0, 0.16, 0.25, { f: 500, to: 2600, a: 0.02 });
      },
      { p: 1, gap: 0.08, up: 1 },
    ],
    rune: [0.5, 0.24, (k) => (k.o("sawtooth", N(0), 0, 0.3, 0.3, { to: N(12), gl: 0.12, cut: 900, cutTo: 2600 }), k.run([19, 24], 0.08, 0.05, 0.28, 0.25)), { p: 1, gap: 0.09, wet: 1, up: 1 }],
    prism: [0.5, 0.16, (k) => k.run([31, 36, 39, 43], 0, 0.03, 0.28, 0.24, 3, 0.6), { p: 1, gap: 0.09, wet: 1, up: 1 }],
    crystal: [0.6, 0.15, (k) => k.run([36, 43], 0, 0.05, 0.45, 0.35, 2.76, 0.5), { p: 1, gap: 0.09, wet: 1, up: 1 }],
    combo: [
      0.8,
      0.27,
      (k) => {
        k.run([12, 19, 24, 27, 31], 0, 0.045, 0.4, 0.26);
        k.n(0, 0.25, 0.1, { ty: "highpass", f: 5000, a: 0.12 });
      },
      { p: 2, gap: 0.3, wet: 1 },
    ],
    beam: [
      1.1,
      0.34,
      (k) => {
        for (const q of [-12, 0, 11]) k.o("sawtooth", N(0), 0, 0.7, 0.24, { to: N(24), gl: 0.13, det: q, cut: 4500, cutTo: 400, a: 0.02 });
        k.n(0, 0.6, 0.25, { f: 3000, to: 700, a: 0.02 });
        k.run([31, 36, 43], 0.08, 0.05, 0.5, 0.12);
      },
      { p: 2, gap: 0.25, wet: 1, duck: [0.6, 0.4] },
    ],
    wind: [1.1, 0.27, (k) => (k.n(0, 0.65, 0.6, { f: 500, to: 1500, a: 0.25, q: 1.6 }), k.n(0.1, 0.6, 0.3, { f: 1800, to: 600, a: 0.2, q: 3 })), { p: 2, gap: 0.2, wet: 1 }],
    step: [
      0.35,
      0.22,
      (k) =>
        [0, 0.11].forEach((t, i) => {
          k.o("sine", 105 - i * 14, t, 0.12, 0.7, { to: 48 });
          k.n(t, 0.06, 0.25, { ty: "lowpass", f: 700, to: 150 });
        }),
      { p: 1, gap: 0.2, j: 40 },
    ],
    hurt: [
      0.55,
      0.42,
      (k) => {
        k.o("sine", N(0), 0, 0.3, 0.9, { to: N(-19), gl: 0.16 });
        k.n(0, 0.14, 0.5, { ty: "lowpass", f: 1800, to: 200 });
        k.o("sawtooth", N(8), 0, 0.2, 0.22, { to: N(-4), cut: 1300 });
        k.o("sawtooth", N(7), 0, 0.2, 0.22, { to: N(-5), cut: 1300 });
      },
      { p: 3, gap: 0.09, j: 40, duck: [0.45, 0.35] },
    ],
    block: [0.4, 0.26, (k) => (k.fm(N(12), 1.41, 1.6, 0, 0.26, 0.45), k.o("sine", N(-5), 0, 0.12, 0.5), k.n(0, 0.03, 0.4, { f: 2600 })), { p: 2, gap: 0.09, wet: 1 }],
    heal: [0.6, 0.15, (k) => [12, 19, 24].forEach((s, i) => k.o("sine", N(s), i * 0.06, 0.34, 0.35, { a: 0.03 })), { p: 1, gap: 0.22, wet: 1 }],
    boss_arrive: [
      3,
      0.5,
      (k) => {
        [0, 0.75].forEach((t) => {
          k.o("sine", 80, t, 0.75, 0.8, { to: 33, gl: 0.3 });
          k.n(t, 0.3, 0.3, { ty: "lowpass", f: 600, to: 80 });
        });
        for (const s of [-24, -12, -5, -4])
          for (const q of [-10, 9]) k.o("sawtooth", N(s), 0.7, 1.7, 0.14, { a: 0.35, det: q, cut: 300, cutTo: 1400, q: 1.5 });
        k.fm(N(-12), 1.41, 2, 0.75, 1.9, 0.2);
      },
      { p: 3, gap: 1.5, wet: 1, duck: [0.2, 2.2] },
    ],
    boss_hit: [0.24, 0.24, (k) => (k.o("sine", N(0), 0, 0.14, 0.8, { to: N(-12) }), k.fm(N(12), 1.41, 1.5, 0, 0.14, 0.3), k.n(0, 0.05, 0.35, { f: 1200 })), { ...HIT, p: 1, gap: 0.05 }],
    boss_death: [
      3.4,
      0.62,
      (k) => {
        k.o("sine", 140, 0, 1.6, 0.9, { to: 27, gl: 0.7 });
        k.n(0, 1.3, 0.5, { ty: "lowpass", f: 5000, to: 90 });
        [0.16, 0.3, 0.42].forEach((t) => k.n(t, 0.14, 0.3, { ty: "lowpass", f: 1500, to: 150 }));
        k.pad([-12, 0, 7, 12, 16], 0.6, 0.5, 2, 0.8, 2200);
        k.run([24, 28, 31, 36, 40, 43, 48], 0.65, 0.09, 1, 0.13);
      },
      { p: 3, gap: 1, wet: 1, duck: [0.1, 3] },
    ],
    warning: [
      1.7,
      0.32,
      (k) =>
        [0, 0.55, 1.1].forEach((t) => {
          k.fm(N(-12), 1.41, 1.2, t, 0.5, 0.5);
          k.o("sawtooth", N(-12), t, 0.35, 0.25, { cut: 700 });
          k.o("sawtooth", N(-4), t, 0.35, 0.2, { cut: 700 });
        }),
      { p: 3, gap: 1, wet: 1, duck: [0.4, 1.6] },
    ],
    doom: [
      1.6,
      0.48,
      (k) => {
        for (const s of [-24, -17, -16]) k.o("sawtooth", N(s), 0, 0.7, 0.3, { to: N(s + 12), a: 0.6, cut: 250, cutTo: 2600, q: 2 });
        k.n(0, 0.4, 0.3, { f: 200, to: 2200, a: 0.65 });
        k.o("sine", 110, 0.62, 0.8, 0.8, { to: 30, gl: 0.3 });
      },
      { p: 3, gap: 1, wet: 1, duck: [0.2, 1.4] },
    ],
    board_clear: [
      1.4,
      0.34,
      (k) => {
        k.run([12, 15, 19, 24, 27, 31, 36], 0, 0.055, 0.7, 0.22);
        k.pad([0, 3, 7], 0, 0.1, 1, 0.3);
        k.o("sine", N(-12), 0, 0.4, 0.5);
      },
      { p: 3, gap: 0.5, wet: 1, duck: [0.4, 1] },
    ],
    stage_clear: [
      1.9,
      0.36,
      (k) => {
        [[-4, 12, 15], [-2, 14, 17], [3, 15, 19]].forEach((L, i) => {
          for (const s of L) k.o("triangle", N(s), i * 0.16, i == 2 ? 1.1 : 0.22, 0.24, { a: 0.012 });
        });
        k.run([31, 34, 39], 0.34, 0.07, 0.8, 0.16);
        k.pad([3, 7, 10, 14], 0.32, 0.15, 1.2, 0.3);
      },
      { p: 3, gap: 0.5, wet: 1, duck: [0.35, 1.3] },
    ],
    world_clear: [
      3.4,
      0.46,
      (k) => {
        [[-16, -4, 0, 3], [-14, -2, 2, 5], [-12, 0, 4, 7, 12]].forEach((L, i) => k.pad(L, i * 0.42, 0.06, i == 2 ? 1.9 : 0.42, 1, 2800));
        k.run([12, 16, 19, 24, 28, 31, 36], 0.84, 0.08, 1.2, 0.16);
        [0, 0.42, 0.84].forEach((t) => k.o("sine", 95, t, 0.4, 0.5, { to: 40 }));
      },
      { p: 3, gap: 1, wet: 1, duck: [0.12, 2.8] },
    ],
    drop: [0.7, 0.2, (k) => k.run([24, 19, 31, 36], 0, 0.06, 0.4, 0.25), { p: 2, gap: 0.25, wet: 1 }],
    chest_open: [
      0.9,
      0.3,
      (k) => {
        k.n(0, 0.06, 0.4, { f: 700 });
        k.o("sine", 130, 0, 0.12, 0.6, { to: 60 });
        k.o("sawtooth", N(-5), 0.06, 0.2, 0.1, { to: N(2), cut: 900, q: 6 });
        k.n(0.12, 0.35, 0.18, { ty: "highpass", f: 3000, to: 7000, a: 0.2 });
        k.run([12, 19, 24, 31], 0.2, 0.05, 0.4, 0.13);
      },
      { p: 3, gap: 0.3, wet: 1, duck: [0.45, 0.8] },
    ],
    reveal_0: [0.6, 0.22, (k) => k.run([12, 19], 0, 0.07, 0.4, 0.35), { p: 3, gap: 0.12, wet: 1 }],
    reveal_1: [0.9, 0.25, (k) => (k.run([12, 19, 24], 0, 0.07, 0.6, 0.28), k.o("sine", N(0), 0, 0.3, 0.3)), { p: 3, gap: 0.12, wet: 1 }],
    reveal_2: [
      1.4,
      0.31,
      (k) => {
        k.run([12, 15, 19, 24, 31], 0, 0.065, 0.8, 0.22);
        k.pad([0, 7, 14], 0.05, 0.15, 0.9, 0.35);
        k.n(0, 0.4, 0.07, { ty: "highpass", f: 6000, a: 0.2 });
      },
      { p: 3, gap: 0.12, wet: 1, duck: [0.45, 0.9] },
    ],
    reveal_3: [
      2.3,
      0.42,
      (k) => {
        k.n(0, 0.05, 0.25, { f: 800, to: 5000, a: 0.28 });
        k.o("sine", 110, 0.3, 0.7, 0.7, { to: 36, gl: 0.3 });
        k.pad([-9, 3, 7, 10, 14], 0.3, 0.06, 1.6, 0.75, 2600);
        k.run([15, 19, 22, 27, 31, 34, 39], 0.3, 0.06, 1, 0.18);
      },
      { p: 3, gap: 0.12, wet: 1, duck: [0.2, 1.8] },
    ],
    // mythic: the air is sucked in, a beat of silence, then the key turns from minor to major
    reveal_4: [
      4.6,
      0.6,
      (k) => {
        k.n(0, 0.06, 0.4, { f: 300, to: 6500, a: 0.85, q: 1.4 });
        k.pad([-4, 0, 3, 8], 0, 0.8, 0.1, 0.4, 1500);
        k.o("sine", N(-24), 0, 0.12, 0.3, { to: N(-12), a: 0.8 });
        const t = 1.08;
        k.o("sine", 130, t, 1.5, 0.9, { to: 29, gl: 0.6 });
        k.n(t, 1.1, 0.22, { ty: "lowpass", f: 7000, to: 200 });
        k.pad([-12, 0, 7, 12, 16, 19], t, 0.05, 2.7, 1.1, 3400);
        for (const s of [24, 28, 31]) for (const q of [-5, 5]) k.o("sine", N(s), t + 0.1, 2.3, 0.05, { a: 0.6, det: q });
        k.run([12, 16, 19, 24, 28, 31, 36, 40, 43, 48], t, 0.075, 1.5, 0.15);
        k.run([48, 43, 52, 55, 60], t + 1, 0.17, 0.9, 0.05, 2, 0.4);
      },
      { p: 3, gap: 0.12, wet: 1, duck: [0.03, 4.2] },
    ],
    gold: [
      1.7,
      0.4,
      (k) => {
        k.n(0, 0.04, 0.4, { ty: "highpass", f: 4000 });
        for (const s of [24, 28, 31]) k.fm(N(s), 1.41, 1.2, 0, 1.1, 0.16);
        k.run([12, 16, 19, 24, 28, 31, 36], 0.05, 0.05, 0.9, 0.2);
        k.pad([0, 4, 7], 0.05, 0.1, 1.3, 0.4, 2600);
      },
      { p: 3, gap: 0.4, wet: 1, duck: [0.3, 1.3] },
    ],
    learn: [
      1.3,
      0.32,
      (k) => {
        k.o("sine", N(0), 0, 0.5, 0.5, { to: N(12), a: 0.15 });
        k.run([12, 19, 27, 31], 0.1, 0.08, 0.8, 0.24, 3, 1);
        k.n(0, 0.3, 0.1, { f: 900, to: 4500, a: 0.25 });
      },
      { p: 3, gap: 0.15, wet: 1, ui: 1, duck: [0.5, 0.8] },
    ],
    buy: [0.5, 0.25, (k) => (k.run([12, 19, 24], 0, 0.045, 0.3, 0.3), k.o("sine", N(0), 0, 0.09, 0.45)), { p: 2, gap: 0.06, up: 1, win: 1.1, wet: 1, ui: 1 }],
    equip: [0.3, 0.22, (k) => (k.n(0, 0.04, 0.4, { f: 1500 }), k.fm(N(12), 2.76, 1, 0.02, 0.2, 0.35)), { p: 2, gap: 0.06, ui: 1 }],
    rank: [
      1.8,
      0.38,
      (k) => {
        [[0, 0], [7, 0.12], [12, 0.24]].forEach(([s, t], i) => {
          for (const q of [0, 12]) k.o("triangle", N(s + q), t, i == 2 ? 0.9 : 0.16, 0.28, { a: 0.01 });
        });
        k.run([24, 31, 36, 43], 0.26, 0.06, 0.9, 0.18);
        k.pad([0, 7, 14], 0.24, 0.08, 1.1, 0.35);
      },
      { p: 3, gap: 0.6, wet: 1, duck: [0.4, 1.2] },
    ],
    ready: [0.9, 0.26, (k) => (k.run([19, 24, 31], 0, 0.09, 0.5, 0.3, 1, 1.5), k.o("sawtooth", N(-12), 0, 0.5, 0.2, { a: 0.15, cut: 500, cutTo: 1500 })), { p: 3, gap: 1, wet: 1 }],
    death: [
      3,
      0.42,
      (k) => {
        [12, 10, 8, 7, 3, 0].forEach((s, i) => k.o("triangle", N(s), i * 0.19, 0.55, 0.28, { a: 0.02, cut: 1600 - i * 200 }));
        k.pad([-12, 0, 3], 0.9, 0.4, 1.5, 0.6, 700);
        k.o("sine", 90, 0, 1.4, 0.5, { to: 28, gl: 1 });
      },
      { p: 3, gap: 1, wet: 1, duck: [0.05, 3.2] },
    ],
    rewind: [
      0.9,
      0.28,
      (k) => {
        [36, 31, 27, 24, 19, 15, 12].forEach((s, i) => k.o("sine", N(s), i * 0.06, 0.03, 0.4, { a: 0.07 }));
        k.n(0, 0.08, 0.3, { f: 3500, to: 400, a: 0.45, q: 2 });
      },
      { p: 3, gap: 0.4, wet: 1 },
    ],
    phoenix: [
      2.3,
      0.46,
      (k) => {
        k.n(0, 0.8, 0.35, { ty: "lowpass", f: 400, to: 4500, a: 0.4 });
        k.o("sine", 60, 0, 0.7, 0.6, { to: 120, a: 0.2 });
        k.pad([-4, 0, 3, 8], 0.1, 0.3, 0.35, 0.4);
        k.pad([0, 4, 7, 12], 0.6, 0.1, 1.4, 0.7, 3000);
        k.run([12, 16, 19, 24, 31, 36], 0.55, 0.07, 0.9, 0.18);
      },
      { p: 3, gap: 0.5, wet: 1, duck: [0.15, 1.8] },
    ],
    path: [0.8, 0.22, (k) => (k.run([7, 12, 14], 0, 0.09, 0.5, 0.3, 1, 1), k.n(0, 0.3, 0.08, { f: 700, a: 0.15 })), { p: 2, gap: 0.3, wet: 1 }],
    pact: [
      1.8,
      0.34,
      (k) => {
        for (const s of [-12, -5, -4]) k.o("sawtooth", N(s), 0, 1.1, 0.24, { a: 0.3, cut: 900, cutTo: 250, q: 2 });
        k.fm(N(-12), 1.41, 2, 0, 1.4, 0.35);
      },
      { p: 3, gap: 0.5, wet: 1, duck: [0.35, 1.2] },
    ],
  };
  const ORDER = ["tap", "no", "cast", "shot", "bounce", "hit_arcane", "kill_arcane"];

  /* ----- Mixer ----- */
  function build(c) {
    const g = (v, to) => {
        const n = c.createGain();
        n.gain.value = v;
        if (to) n.connect(to);
        return n;
      },
      clip = c.createWaveShaper(),
      L = c.createDynamicsCompressor(),
      curve = new Float32Array(1025);
    for (let i = 0; i < 1025; i++) {
      const x = i / 512 - 1,
        a = Math.abs(x);
      curve[i] = Math.sign(x) * (a < 0.7 ? a : 0.7 + 0.25 * Math.tanh((a - 0.7) / 0.25));
    }
    clip.curve = curve;
    clip.connect(c.destination);
    L.threshold.value = -14;
    L.knee.value = 8;
    L.ratio.value = 12;
    L.attack.value = 0.002;
    L.release.value = 0.16;
    L.connect(g(0.72, clip));
    const master = g(0.62, L),
      rev = c.createConvolver();
    // room: 1.4 s of noise that darkens as it fades
    const len = (c.sampleRate * 1.4) | 0,
      ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      let y = 0;
      for (let i = 0; i < len; i++) {
        const u = i / len;
        y += (rnd() * 2 - 1 - y) * (0.65 - 0.55 * u);
        d[i] = y * (1 - u) ** 3 * Math.min(1, i / 300);
      }
    }
    rev.buffer = ir;
    rev.connect(g(0.5, master));
    const sfxB = g(LOUD, master),
      wet = g(1, sfxB);
    wet.connect(g(0.4, rev));
    const mus = g(MUSIC, master);
    mus.connect(g(0.45, rev));
    const duckG = g(1, mus),
      lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 2500;
    lp.Q.value = 0.3;
    lp.connect(duckG);
    return { dry: sfxB, wet, sfxB, mus, duck: duckG, lp };
  }

  /* ----- Rendering recipes to buffers, one at a time ----- */
  const Off = () => window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const queue = [];
  let busy = 0;
  function bake(name, dur, fn, sr = SR, first) {
    if (buf[name] !== undefined) return;
    buf[name] = null;
    queue[first ? "unshift" : "push"]([name, dur, fn, sr]);
    pump();
  }
  async function pump() {
    if (busy) return;
    busy = 1;
    while (queue.length) {
      const [name, dur, fn, sr] = queue.shift();
      try {
        const c = new (Off())(1, Math.ceil(dur * sr), sr);
        fn(kit(c, c.destination), c);
        const b = await c.startRendering(),
          d = b.getChannelData(0),
          fade = Math.min(400, d.length);
        let m = 0;
        for (let i = 0; i < d.length; i++) m = Math.max(m, Math.abs(d[i]));
        if (m > 0) for (let i = 0; i < d.length; i++) d[i] /= m; // every buffer peaks at 1; volume lives in the table
        for (let i = 0; i < fade; i++) d[d.length - 1 - i] *= i / fade;
        buf[name] = b;
      } catch (e) {
        /* this sound stays silent, the game goes on */
      }
    }
    busy = 0;
  }

  /* ----- Playing ----- */
  const live = () => ac && (offline || ac.state == "running");
  function room(p, now) {
    for (let i = voices.length; i--;) if (voices[i].e <= now) voices.splice(i, 1);
    if (voices.length < CAP) return 1;
    let q = null;
    for (const v of voices) if (!q || v.p < q.p || (v.p == q.p && v.t < q.t)) q = v;
    if (q.p > p || (q.p == p && now - q.t < 0.08)) return 0;
    q.g.gain.cancelScheduledValues(now);
    q.g.gain.setTargetAtTime(0, now, 0.008);
    q.s.stop(now + 0.05);
    voices.splice(voices.indexOf(q), 1);
    return 1;
  }
  function sfx(name, o = {}) {
    if (!ac) return;
    const D = SFX[name];
    if (!D) return;
    const [, vol, , q] = D,
      now = ac.currentTime;
    if (q.ui) uiT = now;
    if (S.mute || !live()) return;
    const b = buf[name];
    if (!b) return;
    const st = (runs[name] ??= { t: -9 }),
      gr = (runs["g:" + (q.g || name)] ??= { t: -9, n: 0 });
    let t = Math.max(now + (o.at || 0), st.t + q.gap);
    if (t > now + (o.at || 0) + 0.07) return; // too many at once: a short queue keeps the run even, the rest are dropped
    if (!room(q.p, now)) return;
    st.t = t;
    let semi = 0;
    if (o.n != null) semi = deg(stair(Math.max(0, o.n | 0)));
    else if (q.up) {
      gr.n = t - gr.t < (q.win || 0.28) ? gr.n + 1 : 0;
      gr.t = t;
      semi = deg(stair(gr.n));
    }
    const s = ac.createBufferSource(),
      g = ac.createGain(),
      r = 2 ** ((semi + ((rnd() - 0.5) * 2 * (q.j || 0)) / 100) / 12);
    s.buffer = b;
    s.playbackRate.value = r;
    // high notes sound louder, and a crowd adds up
    g.gain.value = (vol * (o.v ?? 1) * r ** -0.35) / (1 + voices.length / 26);
    s.connect(g);
    let end = g;
    if (o.x != null && ac.createStereoPanner) {
      end = ac.createStereoPanner();
      end.pan.value = Math.max(-0.6, Math.min(0.6, (o.x / 390 - 0.5) * 1.1));
      g.connect(end);
    }
    end.connect(q.wet ? bus.wet : bus.dry);
    s.start(t);
    voices.push({ s, g, p: q.p, t, e: t + b.duration / r });
    if (q.duck) duck(q.duck[0], q.duck[1], t);
  }
  // the old one-oscillator beep, for calls that have no sound of their own yet; snapped to the key
  function tone(f, d = 0.08, ty = "square", v = 0.05, to = f * 0.6) {
    if (!live() || S.mute) return;
    const now = ac.currentTime,
      k = "t:" + ty + ((f / 60) | 0),
      snap = (h) => {
        const s = Math.log2(Math.max(20, h) / 146.832) * 12,
          oct = Math.floor(s / 12) * 12;
        return N(oct + PENTA.reduce((a, q) => (Math.abs(q + oct - s) < Math.abs(a + oct - s) ? q : a), 12));
      };
    if (now - (runs[k]?.t ?? -9) < 0.045 || !room(0, now)) return;
    runs[k] = { t: now };
    const s = ac.createOscillator(),
      g = ac.createGain();
    s.type = ty;
    s.frequency.setValueAtTime(snap(f), now);
    s.frequency.exponentialRampToValueAtTime(snap(to), now + d);
    g.gain.setValueAtTime(v * 1.5, now);
    g.gain.exponentialRampToValueAtTime(0.0005, now + d);
    s.connect(g).connect(bus.dry);
    s.start(now);
    s.stop(now + d);
    voices.push({ s, g, p: 0, t: now, e: now + d });
  }
  let duckEnd = 0,
    duckLv = 1;
  function duck(lv, sec, t = ac?.currentTime) {
    if (!live()) return;
    if (t < duckEnd && lv > duckLv) return; // a deeper duck is still holding
    duckLv = lv;
    duckEnd = t + sec;
    const g = bus.duck.gain;
    g.cancelScheduledValues(t);
    g.setTargetAtTime(lv, t, 0.05);
    g.setTargetAtTime(1, duckEnd, 0.7);
  }

  /* ----- Music -----
   Each world has its own chords, speed and instrument. Slow pads always play. A short tune comes, varies and rests.
   Danger adds layers: a pulse (enemies one step away), drums and a riff (boss), a heartbeat (low health), ticking (last cast). */
  const Dm = [0, 3, 7, 14],
    F = [-9, 3, 7, 10],
    Bb = [-4, 0, 3, 7],
    C = [-2, 2, 5, 7],
    Gm = [-7, 0, 3, 8],
    Am = [-5, 2, 7, 10];
  // lead: [fm ratio, fm depth, decay], cut: pad brightness, dens: notes in a phrase
  const TRACKS = [
    { bpm: 74, ch: [Dm, F, Gm, Dm], lead: [3, 0.7, 0.7], cut: 700, dens: 5, oct: 0 }, // Gloomwood: kalimba
    { bpm: 64, ch: [Bb, F, Dm, C], lead: [4, 0.35, 2.2], cut: 1300, dens: 4, oct: 1 }, // Frostspire: glass
    { bpm: 80, ch: [Dm, C, Bb, C], lead: [1, 1.8, 0.9], cut: 600, dens: 5, oct: -1 }, // Cinderforge: brass embers
    { bpm: 62, ch: [Gm, Dm, Bb, Am], lead: [2, 0.8, 2.6], cut: 900, dens: 3, oct: 1 }, // Starless Court: far bells
    { bpm: 88, ch: [Dm, Am, Bb, F], lead: [5, 0.5, 0.8], cut: 850, dens: 7, oct: 1 }, // Clockwork Spire: music box
    { bpm: 70, ch: [Dm, Gm, Bb, Am], lead: [1.5, 1.1, 1.4], cut: 520, dens: 4, oct: 0 }, // Bloodmoon Keep: cracked bell
    { bpm: 92, ch: [Dm, Bb, Gm, C], lead: [3.5, 1.3, 1.1], cut: 760, dens: 6, oct: 0 }, // Stormcrown: struck wire
    { bpm: 58, ch: [Gm, Am, Dm, F], lead: [6, 0.3, 1.7], cut: 620, dens: 4, oct: 1 }, // The Unwritten Library: celesta
    { bpm: 62, ch: [Dm, Bb, F, C], lead: [2, 0.5, 1.8], cut: 800, dens: 4, oct: 0 }, // home
  ];
  function bakeTrack(i) {
    const q = TRACKS[i],
      [r, x, d] = q.lead;
    bake(
      "pad" + i,
      12,
      (_, c) => {
        const f = c.createBiquadFilter(),
          l = c.createOscillator(),
          lg = c.createGain();
        f.type = "lowpass";
        f.frequency.value = q.cut;
        f.Q.value = 0.8;
        l.frequency.value = 0.13;
        lg.gain.value = q.cut * 0.35;
        l.connect(lg).connect(f.frequency);
        l.start();
        f.connect(c.destination);
        for (const [ty, det, v] of [["sawtooth", -8, 0.2], ["sawtooth", 7, 0.2], ["triangle", 0, 0.4], ["sine", -1200, 0.2]]) {
          const o = c.createOscillator(),
            g = c.createGain();
          o.type = ty;
          o.frequency.value = N(0);
          o.detune.value = det;
          g.gain.value = v;
          o.connect(g).connect(f);
          o.start();
        }
      },
      22050,
    );
    bake("lead" + i, d + 0.3, (k) => (k.fm(N(12), r, x, 0, d, 0.5, 0.006), k.o("sine", N(12), 0, d * 0.7, 0.25, { a: 0.01 })), 22050);
  }
  function bakeKit() {
    bake("m_bass", 1.6, (k) => (k.o("sine", N(-12), 0, 1.3, 0.7, { a: 0.02 }), k.o("triangle", N(-12), 0, 0.9, 0.35, { a: 0.02, cut: 420 }), k.o("sine", N(0), 0, 0.8, 0.2, { a: 0.02 })), 22050);
    bake("m_riff", 0.5, (k) => k.o("sawtooth", N(-12), 0, 0.32, 0.5, { a: 0.01, cut: 900, cutTo: 180, q: 2 }), 22050);
    bake("m_tom", 0.6, (k) => (k.o("sine", 110, 0, 0.45, 0.8, { to: 46, gl: 0.14 }), k.n(0, 0.06, 0.15, { ty: "lowpass", f: 900 })), 22050);
    bake("m_heart", 0.3, (k) => (k.o("sine", 74, 0, 0.2, 0.7, { to: 44, a: 0.01 }), k.o("triangle", 190, 0, 0.09, 0.3, { to: 95, a: 0.008 })), 22050);
    bake("m_tick", 0.08, (k) => (k.n(0, 0.03, 0.4, { f: 3200, q: 4 }), k.o("sine", N(36), 0, 0.03, 0.2)), 22050);
  }
  const lay = { a: 0, boss: 0, low: 0, last: 0 };
  const M = { w: -1, i: 0, nt: 0, mel: [], cyc: 0, chg: 100, n: 0, hush: 0 };
  // what the game is doing right now, read only
  function mood() {
    const o = { w: TRACKS.length - 1, a: 0, boss: 0, low: 0, last: 0, menu: 0 };
    if (!run || mode == "home") return o;
    o.w = run.w % (TRACKS.length - 1);
    o.menu = mode == "menu" ? 1 : 0;
    if (menu && menu.dead) return o;
    const k = o.menu ? 0.35 : 1;
    o.a = foes.some((e) => !e.dead && e.n <= 1) ? k : 0;
    o.boss = foes.some((e) => !e.dead && e.k == "boss") ? k : 0;
    o.low = run.hp < maxHp() * 0.3 ? k : 0;
    o.last = !o.menu && run.r >= casts() - 1 ? 1 : 0;
    return o;
  }
  function note(name, semi, t, v, dur, a = 0, rel = 1.6) {
    const b = buf[name];
    if (!b || v < 0.002) return;
    const s = ac.createBufferSource(),
      g = ac.createGain();
    s.buffer = b;
    s.playbackRate.value = 2 ** (semi / 12);
    s.start(t);
    if (a) {
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(v, t + a);
      g.gain.setValueAtTime(v, t + dur);
      g.gain.linearRampToValueAtTime(0, t + dur + rel);
      s.stop(t + dur + rel + 0.05);
    } else g.gain.value = v;
    s.connect(g).connect(bus.lp);
    M.n++;
  }
  // a phrase: [eighth, step of the scale]
  function phrase(q) {
    const L = [];
    let d = 2 + ((rnd() * 4) | 0);
    const at = [0, 2, 3, 4, 6, 7, 8, 10, 11, 12, 14].sort(() => rnd() - 0.5).slice(0, q.dens).sort((a, b) => a - b);
    for (const i of at) {
      L.push([i, d]);
      d = Math.max(0, Math.min(8, d + [-2, -1, -1, 1, 1, 2][(rnd() * 6) | 0]));
    }
    return L;
  }
  function eighth(t, m, len) {
    const q = TRACKS[M.w],
      i = M.i % 16,
      bar = Math.floor(M.i / 16),
      ch = q.ch[bar % 4];
    if (i == 0) {
      if (bar % 4 == 0) {
        M.cyc++;
        M.mel = phrase(q);
        M.rest = M.cyc % 3 == 0; // every third time round, only the pads
      }
      for (const [j, s] of ch.entries()) {
        const f = s > 4 ? s - 12 : s; // close voicing, low
        note("pad" + M.w, f, t + j * 0.05, j ? 0.05 : 0.065, len * 16 - 0.3, 1.8);
      }
      note("m_bass", ch[0] < -6 ? ch[0] + 12 : ch[0], t, 0.1);
      if (rnd() < 0.5) note("pad" + M.w, PENTA[(rnd() * 5) | 0] , t + len * 8, 0.022, len * 6, 2.2); // a passing colour
    }
    // the tune: stated, answered, varied, then room to breathe
    const p = bar % 4;
    if (!M.rest && p < 3)
      for (const [at, d] of M.mel)
        if (at == i && !(p == 1 && at > 8)) {
          const v = p == 2 && at > 6 ? d + 1 : d;
          note("lead" + M.w, deg(v) + 12 * q.oct, t + rnd() * 0.012, (0.036 + rnd() * 0.02) * (q.oct > 0 ? 0.75 : 1) * (1 - lay.boss * 0.3));
        }
    const rt = ch[0] < -6 ? ch[0] + 12 : ch[0];
    if (lay.a > 0.05 && i % 2 == 0) note("m_bass", rt, t, (i % 4 ? 0.055 : 0.085) * lay.a);
    if (lay.boss > 0.05) {
      const R8 = [0, null, 0, 7, 0, null, 10, 7][i % 8];
      if (R8 != null) note("m_riff", rt + R8, t, 0.055 * lay.boss);
      if ([0, 3, 6, 8, 11, 14, 15].includes(i)) note("m_tom", i > 13 ? 5 : 0, t, (i % 8 ? 0.1 : 0.17) * lay.boss);
    }
    if (lay.low > 0.05 && i % 4 == 0) {
      note("m_heart", 0, t, 0.26 * lay.low);
      note("m_heart", -2, t + 0.17, 0.17 * lay.low);
    }
    if (lay.last > 0.05) note("m_tick", i % 2 ? -5 : 0, t, (i % 4 ? 0.022 : 0.04) * lay.last);
  }
  function tick() {
    if (!live()) return;
    const now = ac.currentTime;
    let m;
    try {
      m = mood();
      // the power is ready again
      if (run && mode != "home") {
        if (run.charge >= 100 && M.chg < 100 && !over_) sfx("ready");
        M.chg = run.charge;
      } else M.chg = 100;
    } catch (e) {
      return; // mid-change; try again next time
    }
    if (S.nomus) return;
    bakeTrack(m.w);
    if (M.w != m.w && buf["pad" + m.w] && buf["lead" + m.w]) {
      M.w = m.w;
      M.i = M.cyc = 0;
      M.nt = Math.max(M.nt, now + 0.1);
    }
    if (M.w < 0) return;
    const len = 30 / TRACKS[M.w].bpm;
    if (M.nt < now) M.nt = now + 0.08;
    while (M.nt < now + 0.35) {
      for (const k in lay) lay[k] += (m[k] - lay[k]) * (m[k] > lay[k] ? 0.3 : 0.15);
      eighth(M.nt, m, len);
      M.nt += len;
      M.i++;
    }
    bus.lp.frequency.setTargetAtTime(m.menu ? 900 : m.low ? 1100 : 2500 + 1500 * m.boss, now, 0.5);
  }

  /* ----- Starting, stopping, settings ----- */
  function levels() {
    if (!ac) return;
    const t = ac.currentTime;
    bus.sfxB.gain.setTargetAtTime(S.mute ? 0 : LOUD, t, 0.02);
    bus.mus.gain.setTargetAtTime(S.nomus ? 0 : MUSIC, t, 0.12);
  }
  function wake() {
    if (!ac || offline) return;
    try {
      const p = document.hidden || (S.mute && S.nomus) ? ac.suspend() : ac.state != "running" ? ac.resume() : 0;
      p?.catch?.(() => {}); // iOS refuses while a call is on; the next tap tries again
    } catch (e) {}
  }
  function start(c) {
    if (!ac) {
      try {
        ac = c || new (window.AudioContext || window.webkitAudioContext)({ latencyHint: "interactive" });
      } catch (e) {
        return;
      }
      offline = c ? 1 : 0;
      noise = ac.createBuffer(1, SR * 2, SR);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1;
      bus = build(ac);
      levels();
      for (const k of [...ORDER, ...Object.keys(SFX)]) bake(k, SFX[k][0], SFX[k][2]);
      bakeKit();
      if (!offline) timer = setInterval(tick, 110);
    }
    wake();
  }
  function toggle(k) {
    S[k] = S[k] ? 0 : 1;
    save();
    levels();
    wake();
    buttons();
  }
  // the two round buttons on the home screen
  function buttons() {
    for (const [id, k, n] of [["sfxb", "mute", "Sound"], ["musb", "nomus", "Music"]]) {
      const b = document.getElementById(id);
      if (!b) continue;
      b.classList.toggle("mut", !!S[k]);
      b.setAttribute("aria-label", n + (S[k] ? " off" : " on"));
    }
  }
  function init() {
    S.nomus ??= S.mute || 0; // older saves had one switch for everything
    for (const [id, k] of [["sfxb", "mute"], ["musb", "nomus"]]) {
      const b = document.getElementById(id);
      if (b) b.onclick = () => toggle(k);
    }
    buttons();
    for (const e of ["pointerup", "touchend", "keydown", "click"]) addEventListener(e, () => start(), { passive: true });
    document.addEventListener("visibilitychange", wake);
    addEventListener("pagehide", () => ac?.suspend());
    addEventListener("pageshow", wake);
    // any button without a sound of its own ticks; a dimmed one says no
    document.addEventListener("click", (e) => {
      const b = e.target?.closest?.("button");
      if (!b || !ac || ac.currentTime - uiT < 0.05) return;
      sfx(b.classList.contains("off") ? "no" : "tap");
    });
  }
  return { sfx, tone, duck, start, toggle, init, tick, SFX, buf, voices, M, lay, state: () => ({ ac, busy, left: queue.length }) };
})();
const sfx = AUDIO.sfx;
