/* Arcane spells: play with bounces. How spells work: see the top of spells.js. */
const AI = {
    // pictures for the class and its trees
    dart: "M29 3l6 20 20 6-20 6-6 20-6-20-20-6 20-6zM46 6l2 6 6 2-6 2-2 6-2-6-6-2 6-2z",
    tether: "M13 32a9 9 0 1 0 1 0zM45 8a9 9 0 1 0 1 0zM19 33 37 17l3 4-18 16z",
    echo: "M29 23a6 6 0 1 0 1 0zM29 13a16 16 0 1 0 1 0zm0 4a12 12 0 1 1-1 0zM29 3a26 26 0 1 0 1 0zm0 4a22 22 0 1 1-1 0z",
    rune: "M29 5a24 24 0 1 0 1 0zm0 6a18 18 0 1 1-1 0zM29 16l9 13-9 13-9-13zm0 8-3 5 3 5 3-5z",
    figure: "M10 38l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1zM24 12l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1zM47 24l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z",
    note: "M22 8l26-4v32a8 7 0 1 1-5-6V15l-16 3v24a8 7 0 1 1-5-6z",
    lamp: "M29 5a16 16 0 0 1 9 29v6H20v-6a16 16 0 0 1 9-29m-9 38h18v4H20zm4 7h10v4H24z",
    flip: "M8 16a7 7 0 0 1 10-3l28 21a6 6 0 0 1-6 9L11 25a7 7 0 0 1-3-9",
    stars: "M18 6l4 11 11 4-11 4-4 11-4-11-11-4 11-4zM42 26l3 9 9 3-9 3-3 9-3-9-9-3 9-3z",
  },
  arPct = (v) => "+" + Math.round(v * 100) + "%",
  arShare = (v) => Math.round(v * 100) + "%";
// hurts everyone around a point and shows how far it reached
function arWave(k, x, y, r, d, c) {
  if (!can(k, "wave", 24)) return;
  r *= Math.sqrt(WS[k].size);
  rings.push({ x, y, r, c, l: 0.34, m: 0.34 });
  for (const e of within(x, y, r)) sting(k, e, d, { re: 1, aff: 1 });
}

/* ---------- Star darts: every bounce is a step. s.m.up counts the steps ---------- */
const dartStep = (s, w, n = 1) => {
    const a = s.m.up || 0;
    s.m.up = Math.min(5, a + n);
    if (w.gold && a < w.goldAt && s.m.up >= w.goldAt) {
      ring(s.x, s.y, 24, "#ffd45e");
      sfx("crystal", { x: s.x });
    }
  },
  isGold = (s, w) => w.gold > 0 && (s.m.up || 0) >= w.goldAt,
  // a small star from a point (or shot) at the closest enemy
  smallStar = (p, m, not, max = 2) => {
    const e = nearest(p.x, p.y, not, 900);
    return e && child(p, Math.atan2(e.y - p.y, e.x - p.x), m, { max, r: 5, life: 3, seen: not ? [not.id] : [] });
  };
spell("darts", {
  cl: "arcane",
  n: "Star darts",
  rn: "Dart",
  c: "#1b8f86",
  col: "#5ff5e0",
  i: AI.dart,
  t: "Three quick darts that hit harder with every bounce.",
  tier: 0,
  base: { cnt: 3, mul: 0.72, sharp: 0.15, slow: 1.15, goldAt: 4, star: 0.25 },
  tree: [
    [
      "Point",
      ["Sharper", "The first 5 bounces of a dart add 18% damage each instead of 15%", { sharp: 0.03 }],
      ["Golden", "After 4 bounces a dart turns gold, which adds another 15% damage", { gold: 0.15 }],
      ["Burst", "The first hit of a gold dart also deals 25% of its damage to everyone close by", { burst: 0.25 }],
      ["Quick gold", "Darts turn gold after 3 bounces", { goldAt: -1 }],
      ["Supernova", "The first gold dart to hit each cast sets off a huge blast for 1.2 times its damage", { nova: 1.2 }],
    ],
    [
      "Ricochet",
      ["Springy", "+1 bounce", { bnc: 1 }],
      ["Curve", "After a bounce, darts bend toward the nearest enemy", { curve: 1 }],
      ["Hopper", "Bouncing off an enemy counts as 2 bounces for the damage", { hop: 1 }],
      ["Comeback", "Darts that fall past you fly back up once, at 25% strength", { again: 0.25 }],
      ["Pinpoint", "The 3rd bounce of each dart sends it straight at the nearest enemy", { pin: 3 }],
    ],
    [
      "Flock",
      ["Stardust", "Every 4th bounce of your darts throws a small star at an enemy for 25% damage, 5 per cast", { dust: 1 }],
      ["Pass it on", "When any enemy dies, a small star leaps from it to the next one, 4 per cast", { pass: 1 }],
      ["Fourth dart", "+1 dart", { cnt: 1 }],
      ["Bright stars", "Small stars bounce 2 more times and get stronger with every bounce, like darts", { bright: 1 }],
      ["Finale", "Your cast ends with a volley of small stars, 1 for every 2 bounces your darts made, 6 at most", { finale: 1 }],
    ],
  ],
  icons: { sharp: AI.dart, gold: I.star, goldAt: I.star, burst: I.sun, nova: I.hit, curve: I.swirl, hop: I.zig, again: I.loop, pin: I.eye, dust: AI.stars, pass: I.fork, bright: AI.stars, finale: I.fan },
  show: [["Stronger per bounce", (w) => w.sharp, arPct]],
  bounce(s, w, b) {
    dartStep(s, w, b.t == "foe" && w.hop ? 2 : 1);
    cs.dn = (cs.dn || 0) + 1;
    s.m.cv = 0.3;
    s.m.pn = (s.m.pn || 0) + 1;
    if (w.pin && s.m.pn == w.pin) {
      const e = nearest(s.x, s.y, null, 700);
      if (e) turnTo(s, e);
    }
    if (w.dust && cs.dn % 4 == 0 && can(s.k, "dust", 5)) smallStar(s, w.star, b.t == "foe" ? b.o : null, 2 + 2 * (w.bright || 0));
  },
  step(s, w, dt) {
    if (!w.curve || !((s.m.cv = (s.m.cv || 0) - dt) > 0)) return;
    const e = nearest(s.x, s.y, null, 300);
    if (e) steer(s, e, 1.5, dt);
  },
  exit(s, w, why) {
    if (why != "out" || !w.again || s.m.ag) return;
    s.m.ag = 1;
    s.d *= w.again;
    s.b = Math.max(0, s.b - 3);
    const e = nearest(s.x, K, null, 900);
    s.y = K + 4;
    if (e) turnTo(s, e);
    else s.vy = -Math.abs(s.vy);
    ring(s.x, K + 6, 28, "#5ff5e0");
    return true;
  },
  power: (s, w) => 1 + w.sharp * (s.m.up || 0) + (isGold(s, w) ? w.gold : 0),
  hit(s, w, e, d) {
    if (!isGold(s, w)) return;
    const v = s.d * (1 + s.b * 0.1) * SPELLS.darts.power(s, w);
    if (w.nova && can(s.k, "nova", 1)) {
      fxWave(e.x, e.y, 150, "#5ff5e0", 0.5, 10);
      sfx("prism", { x: e.x });
      blast(s.k, e.x, e.y, v * w.nova, 95, { big: 1, aff: 1 });
    } else if (w.burst && !s.m.bu) arWave(s.k, e.x, e.y, 48, v * w.burst, "#ffd45e");
    s.m.bu = 1;
  },
  death(e, w) {
    if (w.pass && foes.length > 1 && can("darts", "pass", 4)) smallStar({ k: "darts", x: e.x, y: e.y, d: power("darts") }, w.star, e, 2 + 2 * (w.bright || 0));
  },
  end(w, k) {
    if (!w.finale) return;
    const n = Math.min(6, (cs.dn || 0) >> 1),
      L = foes.filter((e) => !e.dead).sort((a, b) => a.n - b.n || b.y - a.y);
    if (!n || !L.length) return;
    sfx("prism");
    for (let i = 0; i < n; i++)
      soon(0.05 * i, () => {
        const e = L[i % L.length];
        ring(PX, GY(), 22, "#5ff5e0");
        child({ k, x: PX, y: GY(), d: power(k) }, Math.atan2(e.y - GY(), e.x - PX), w.star, { max: 2 + 2 * (w.bright || 0), life: 3 });
      });
  },
  kid: {
    bounce(s, w) {
      if (w.bright) dartStep(s, { ...w, gold: 0 });
    },
    power: (s, w) => (w.bright ? 1 + w.sharp * (s.m.up || 0) : 1),
    art(s) {
      g.rotate(T * 9 + s.id);
      poly("#d9fff9", ...starPts(4, 8, 2.4));
    },
  },
  tail: 0.5,
  art(s, an, w) {
    // grows a longer point, a brighter coat and one spark per bounce
    const n = s.m.up || 0,
      au = isGold(s, w);
    g.save();
    g.rotate(an);
    const q = 1 + n * 0.05;
    poly(au ? "#a5600a" : "#0d5f5a", 17 * q, 0, 2, 6.4, -13, 9, -6, 0, -13, -9, 2, -6.4);
    poly(au ? "#ffd45e" : n > 1 ? "#9ffff0" : "#5ff5e0", 14 * q, 0, 1, 4, -9, 6, -3.5, 0, -9, -6, 1, -4);
    poly("#fff", 11 * q, 0, 0, 1.8, -3, 0, 0, -1.8);
    g.restore();
    for (let i = 0; i < Math.min(n, 5); i++) {
      const a = T * 7 + (i * TAU) / Math.min(n, 5);
      el(Math.cos(a) * 15, Math.sin(a) * 15, 1.8, 1.8, au ? "#fff3c4" : "#d9fff9");
    }
  },
});

/* ---------- Tether: the thread is a thing on the board between two orbs (t.p and t.q), so other spells can touch it ---------- */
// what the thread does to one enemy
function threadCut(t, e, w, m) {
  if (!can(t.k, "thread", 70)) return;
  t.hot = 0.16;
  puff(e.x, e.y, "#e6d8ff", 3, 110);
  sting(t.k, e, t.d * m * (1 + (w.chord || 0) * Math.min(5, cs.pl || 0)), { re: 1, aff: 1 });
}
const onThread = (t, w) => foes.filter((e) => !e.dead && segD(e.x, e.y, t.x, t.y, t.x2, t.y2) < e.r + w.thick);
function snapThread(t, w) {
  if (t.off) return;
  if (w.snap && t.on && can(t.k, "snap", 3)) {
    beams.push({ p: [t.x, t.y, t.x2, t.y2], l: 0.32, m: 0.32, w: 9, c: "#c79bff" });
    sfx("lightning", { x: t.x });
    for (const e of onThread(t, w)) threadCut(t, e, w, w.snap);
  }
  fade(t);
}
spell("tether", {
  cl: "arcane",
  n: "Tether",
  rn: "Thread",
  c: "#7348b8",
  col: "#c79bff",
  i: AI.tether,
  t: "Two orbs joined by a thread of light that cuts everything between them.",
  tier: 1,
  base: { cnt: 1, mul: 0.92, prc: 1, thread: 0.8, reach: 240, open: 0.16, thick: 4 },
  most: 6,
  tree: [
    [
      "Light",
      ["Bright", "The thread cuts for 100% of an orb's damage instead of 80%", { thread: 0.2 }],
      ["Taut", "The longer the thread, the harder it cuts: up to 40% more at full stretch", { taut: 0.4 }],
      ["Thick", "The thread is much thicker and catches more enemies", { thick: 9 }],
      ["Snap", "When an orb goes out, the thread snaps and cuts everyone on it for 100%, 3 snaps per cast", { snap: 1 }],
      ["Flare", "Once per cast, the thread flares when it holds 3 enemies at once: 4 times an orb's damage to each", { flare: 4 }],
    ],
    [
      "Span",
      ["Long", "The thread reaches 100 further before it goes dim", { reach: 100 }],
      ["Anchor", "When one orb goes out, it stays as a knot and the thread cuts on until the other is gone", { anchor: 1 }],
      ["Springy", "+1 bounce for the orbs", { bnc: 1 }],
      ["Elastic", "At full stretch the orbs spring back together", { elastic: 1 }],
      ["Triangle", "A third orb with a quarter of the strength joins them, and 3 threads make a triangle", { tri: 0.25 }],
    ],
    [
      "Strings",
      ["Pluck", "When a shot of another spell crosses the thread, it rings and cuts everyone on it for 60%, 8 times per cast", { pluck: 0.6 }],
      ["Snare", "Enemies touched by the thread take 10% more damage from everything", { mark: 0.1 }],
      ["Loose end", "An enemy killed by Tether throws a thread at its nearest neighbour for 60%, 6 per cast", { loose: 0.6 }],
      ["Chord", "Each pluck makes the thread cut 10% harder this cast, 5 times at most", { chord: 0.1 }],
      ["Harp", "Your cast ends with 5 strings that sweep over the thickest crowd, each cutting for 75%", { harp: 0.75 }],
    ],
  ],
  icons: { thread: AI.tether, taut: AI.tether, thick: I.line, snap: I.bolt, flare: I.sun, reach: I.arrow, anchor: I.lock, elastic: I.loop, tri: I.orbs, pluck: AI.note, loose: I.fork, chord: AI.note, harp: I.gate },
  show: [
    ["Thread damage", (w, k) => power(k) * w.thread, (v) => fmt(v)],
    ["Thread reach", (w) => w.reach, String],
    ["Thread width", (w) => w.thick * 2, String],
  ],
  spawn(s, w) {
    const a = Math.atan2(s.vy, s.vx),
      q = twin(s, a + w.open),
      z = w.tri && twin(s, a, w.tri);
    if (!q) return;
    s.vx = Math.cos(a - w.open) * s.v;
    s.vy = Math.sin(a - w.open) * s.v;
    const cd = {}, // one enemy is cut by one thread of the triangle at a time
      L = z ? [[s, z], [z, q], [q, s]] : [[s, q]];
    for (const [A, B] of L) put(s.k, "thread", { x: s.x, y: s.y, x2: s.x, y2: s.y, r: w.pluck ? 5 : 0, p: A, q: B, d: s.d, cd, on: 1, hot: 0 });
  },
  kill(e, w, s) {
    if (!w.loose || s?.sub || !can("tether", "loose", 6)) return;
    const t = nearest(e.x, e.y, e, 260);
    if (!t) return;
    beams.push({ p: [e.x, e.y, t.x, t.y], l: 0.3, m: 0.3, w: 5, c: "#c79bff" });
    soon(0.12, () => sting("tether", t, power("tether") * w.loose, { re: 1 }));
  },
  end(w, k) {
    const c = w.harp && crowd(110);
    if (!c) return;
    sfx("prism", { x: c.x });
    for (let i = 0; i < 5; i++)
      soon(0.1 + i * 0.09, () => {
        const x = cl(c.x - 72 + i * 36, XL + 6, XR - 6);
        cut(k, x - 26, c.y + 105, x + 26, c.y - 105, power(k) * w.harp, { w: 6, c: "#c79bff" });
        sfx("crystal", { x });
      });
  },
  things: {
    thread: {
      cap: 18,
      tick: 0.03,
      ticks: 999,
      pulse(t, w) {
        const p = t.p,
          q = t.q;
        if (p.dead && !t.k1) {
          if (!w.anchor || q.dead) return snapThread(t, w);
          t.k1 = 1;
        }
        if (q.dead && !t.k2) {
          if (!w.anchor || p.dead) return snapThread(t, w);
          t.k2 = 1;
        }
        if (p.dead && q.dead) return snapThread(t, w);
        t.x = p.x;
        t.y = Math.min(p.y, K);
        t.x2 = q.x;
        t.y2 = Math.min(q.y, K);
        t.d = p.dead ? q.d : q.dead ? p.d : Math.min(p.d, q.d);
        t.hot = Math.max(0, t.hot - 0.03);
        const l = hyp(p.x - q.x, p.y - q.y);
        t.on = l < w.reach ? 1 : 0;
        if (w.elastic && l > w.reach * 0.8) {
          if (!p.dead) steer(p, q, 2.6, 0.03);
          if (!q.dead) steer(q, p, 2.6, 0.03);
        }
        if (!t.on) return;
        const L = onThread(t, w),
          m = w.thread * (1 + (w.taut || 0) * Math.min(1, l / w.reach));
        if (w.flare && L.length > 2 && can(t.k, "flare", 1)) {
          beams.push({ p: [t.x, t.y, t.x2, t.y2], l: 0.4, m: 0.4, w: 11, c: "#c79bff" });
          sfx("beam", { x: t.x });
          fxQuake(5);
          for (const e of L) threadCut(t, e, w, w.flare);
        }
        for (const e of L)
          if (!(t.cd[e.id] > t.age)) {
            t.cd[e.id] = t.age + 0.35;
            threadCut(t, e, w, m);
          }
      },
      touch(t, s, w) {
        if (!w.pluck || !t.on || s.k == t.k || !can(t.k, "pluck", 8)) return;
        cs.pl = (cs.pl || 0) + 1;
        t.pl = t.age;
        sfx("crystal", { x: s.x });
        ring(s.x, s.y, 24, "#e6d8ff");
        for (const e of onThread(t, w)) threadCut(t, e, w, w.pluck);
      },
      draw(t, w) {
        const x = t.p.x,
          y = Math.min(t.p.y, K),
          x2 = t.q.x,
          y2 = Math.min(t.q.y, K),
          dx = x2 - x,
          dy = y2 - y,
          l = hyp(dx, dy) || 1;
        for (const [k, X, Y_] of [[t.k1, x, y], [t.k2, x2, y2]])
          if (k) {
            circ(X, Y_, 8, "#c79bff", 2.5);
            el(X, Y_, 3.5, 3.5, "#fff");
          }
        if (!t.on) {
          g.globalAlpha = t.a * 0.35;
          ln("#c79bff", 1.2, x, y, x2, y2);
          return;
        }
        // a plucked or cutting string swings
        const pl = t.pl != null ? Math.max(0, 1 - (t.age - t.pl) / 0.5) : 0,
          sw = (calm ? 1 : 2.5) + pl * 11 + t.hot * 14,
          n = 14;
        add(1);
        const f = (z) => {
          const o = Math.sin(z * Math.PI) * Math.sin(z * Math.PI * 3 + T * 26) * sw;
          return [x + dx * z - (dy / l) * o, y + dy * z + (dx / l) * o];
        };
        g.globalAlpha = t.a * (0.3 + t.hot);
        wave(n, f);
        stroke("#8a4dff", w.thick * 1.3 + 4);
        g.globalAlpha = t.a;
        wave(n, f);
        stroke(pl > 0.2 ? "#fff" : "#e6d8ff", 2.2 + t.hot * 8);
      },
    },
  },
  tail: 0.4,
  art() {
    el(0, 0, 10, 10, "#33156e");
    el(0, 0, 7.4, 7.4, "#8a55e0");
    el(-2, -2.4, 3.6, 3, "#efe2ff");
    g.rotate(T * 4);
    circ(0, 0, 12.5, "#c79bff", 1.6, [7, 6]);
  },
});

/* ---------- Echo: s.m.f marks the faint voices, s.m.mir the mirrored ones, s.m.back the way home ---------- */
const mirX = (x) => XL + XR - x;
function playNote(t, w, m) {
  if (t.off) return;
  fade(t);
  cs.nt ??= [];
  if (cs.nt.length < 10) cs.nt.push(t.x, t.y, t.d);
  sfx("crystal", { x: t.x });
  arWave(t.k, t.x, t.y, w.nr, t.d * m, "#9fd0ff");
}
spell("echo", {
  cl: "arcane",
  n: "Echo",
  rn: "Echo",
  c: "#2f7fb0",
  col: "#9fd0ff",
  i: AI.echo,
  t: "Flies the same path as your first shot, a moment later, straight through enemies.",
  tier: 2,
  base: { cnt: 1, mul: 4.4, sz: 1.3, wait: 0.35, nr: 52 },
  noRel: ["bnc"],
  most: 6,
  noLead: 1,
  tree: [
    [
      "Voice",
      ["Louder", "+10% damage", { mul: 0.1 }],
      ["Crescendo", "6% stronger with every hit it lands, up to 30%", { cresc: 0.06 }],
      ["Deep voice", "The echo is 15% bigger", { sz: 0.195 }],
      ["Reverb", "Every hit sounds again a moment later for 15%", { verb: 0.15 }],
      ["Thunderclap", "At the end of its path the echo bursts in a wide blast for 30% of its damage", { clap: 0.3 }],
    ],
    [
      "Chorus",
      ["Second voice", "A faint echo follows the first for 12% of its damage", { voices: 1 }],
      ["Way back", "At the end the echo turns around and flies the path home for 25%", { back: 0.25 }],
      ["Third voice", "Another faint echo follows", { voices: 1 }],
      ["Clear voices", "Faint echoes deal 20% instead of 12%", { faint: 0.08 }],
      ["Mirror choir", "A mirror image of the echo flies on the other side of the board for 25%", { mirror: 0.25 }],
    ],
    [
      "Hall",
      ["Notes", "The echo leaves a note at each bounce, 8 per cast. A shot of another spell plays it: 15% to all close by", { notes: 0.15 }],
      ["Fade out", "Notes that nobody played sound at the end of the cast, half as strong", { fade: 0.5 }],
      ["Loud notes", "Notes reach 30% further and hit for 20% instead of 15%", { nr: 16, notes: 0.05 }],
      ["Harmony", "A shot that plays a note hits 15% harder from then on, up to 3 notes", { harm: 0.15 }],
      ["Grand chord", "Your cast ends with every note played or left behind sounding once more, all together, at half strength", { chordEnd: 0.5 }],
    ],
  ],
  icons: { cresc: I.arrow, verb: AI.echo, clap: I.hit, voices: AI.echo, back: I.loop, faint: AI.echo, mirror: I.mirror, notes: AI.note, fade: AI.note, nr: AI.note, harm: I.star, chordEnd: I.crown },
  show: [
    ["Faint echoes", (w) => w.voices || 0, String],
    ["Note damage", (w, k) => w.notes && power(k) * w.notes, (v) => fmt(v)],
  ],
  launch(q, w) {
    const go = (j, m, o = {}) =>
      soon(w.wait * (1 + q.i * 0.5 + j * 0.6), () => {
        if (!can(q.k, "voice", 18)) return;
        const s = shot(q.k, q.a, q.d * m, { rs: q.rs * (m < 1 ? 0.75 : 1), x: q.x, y: q.y, path: o.mir ? cs.path && [mirX(cs.path[0]), cs.path[1], 0] : cs.path, max: 60 });
        if (!s) return;
        Object.assign(s.m, o);
        if (!cs.path) s.max = w.max;
        if (!o.f && !o.mir) ring(s.x, s.y, 30, "#9fd0ff");
      });
    go(0, 1);
    for (let j = 1; j <= (w.voices || 0); j++) go(j, 0.12 + (w.faint || 0), { f: 1 });
    if (w.mirror) go(0, w.mirror, { mir: 1 });
  },
  step(s) {
    // the mirrored path grows while the first shot is still flying
    if (!s.m.mir || !s.path || !cs.path) return;
    for (let i = s.path.length; i < cs.path.length; i += 3) s.path.push(mirX(cs.path[i]), cs.path[i + 1], cs.path[i + 2]);
  },
  bounce(s, w) {
    if (s.m.f || s.m.mir || s.m.back) return;
    if (w.notes && can(s.k, "note", 8)) put(s.k, "note", { x: s.x, y: s.y, d: s.d * w.notes });
  },
  power: (s, w) => 1 + Math.min(0.3, (w.cresc || 0) * (s.m.n || 0)),
  hit(s, w, e) {
    s.m.n = (s.m.n || 0) + 1;
    ring(s.x, s.y, 22 * Math.sqrt(w.size), "#9fd0ff");
    if (w.verb && !e.dead && can(s.k, "verb", 20)) {
      const d = s.d * w.verb;
      soon(0.22, () => {
        if (e.dead) return;
        ring(e.x, e.y, e.r * 1.7, "#dbeeff");
        sting(s.k, e, d);
      });
    }
  },
  exit(s, w, why) {
    if (s.m.f || s.m.mir || s.m.back || !s.path) return;
    if (w.clap && can(s.k, "clap", 3)) blast(s.k, s.x, Math.min(s.y, K - 60), s.d * w.clap, 80, { big: 1, aff: 1 });
    if (!w.back || s.path.length < 30 || !can(s.k, "back", 4)) return;
    // the same path the other way round
    const p = s.path,
      m = p[p.length - 1],
      o = [];
    for (let i = p.length - 3; i >= 0; i -= 3) o.push(p[i], Math.min(p[i + 1], K + 8), m - p[i + 2]);
    const q = shot(s.k, 0, s.d * w.back, { x: o[0], y: o[1], path: o, max: 60, rs: 0.8 });
    if (q) q.m.back = 1;
  },
  end(w, k) {
    const L = [...(cs.nt || [])];
    for (const t of thingsOf(k, "note")) {
      L.push(t.x, t.y, t.d);
      if (w.fade) playNote(t, w, w.fade);
    }
    if (!w.chordEnd || !L.length) return;
    soon(0.35, () => {
      sfx("beam");
      for (let i = 0; i < Math.min(L.length, 30); i += 3) {
        for (let j = 1; j < 3; j++) rings.push({ x: L[i], y: L[i + 1], r: w.nr * (0.4 + j * 0.3), c: "#fff3c4", l: 0.3 + j * 0.12, m: 0.3 + j * 0.12 });
        arWave(k, L[i], L[i + 1], w.nr, L[i + 2] * w.chordEnd, "#9fd0ff");
      }
    });
  },
  things: {
    note: {
      r: 17,
      cap: 8,
      touch(t, s, w) {
        if (s.k == t.k) return;
        if (w.harm && !s.sub && (s.one.hm = (s.one.hm || 0) + 1) < 4) pump(s, 1 + w.harm);
        playNote(t, w, 1);
      },
      draw(t) {
        const y = t.y + Math.sin(T * 4 + t.id) * 2.5;
        circ(t.x, t.y, 13, "#9fd0ff88", 1.6);
        el(t.x - 3, y + 4.5, 4.4, 3.4, "#dbeeff", -0.4);
        ln("#dbeeff", 2.2, t.x + 1, y + 4, t.x + 1, y - 8, t.x + 6.5, y - 5);
      },
    },
  },
  tail: 0.35,
  trail(s) {
    // the path it is about to repeat
    if (!s.path || s.m.f || calm) return;
    const p = s.path,
      n = Math.min(p.length, (s.pi || 0) + 3 * 130);
    for (let i = Math.ceil(((s.pi || 0) + 15) / 24) * 24; i < n; i += 24) {
      g.globalAlpha = 0.95 * (1 - (i - s.pi) / 420);
      el(p[i], p[i + 1], 2.8, 2.8, "#9fd0ff");
    }
  },
  art(s) {
    const f = s.m.f || s.m.mir || s.m.back ? 0.55 : 1;
    g.globalAlpha = f;
    g.scale(1.25, 1.25);
    el(0, 0, 7, 7, "#1d5f94");
    el(0, 0, 5, 5, "#e8f4ff");
    for (let i = 0; i < 3; i++) {
      const q = (T * 1.6 + i / 3) % 1;
      g.globalAlpha = f * (1 - q);
      circ(0, 0, 5 + q * 10, "#9fd0ff", 2.4 - q);
    }
  },
});

/* ---------- Runeball: s.m.c is the charge, one lit rune each ---------- */
function charge(s, w, n = 1) {
  const a = s.m.c || 0;
  s.m.c = Math.min(w.hold, a + n);
  if (a < w.hold && s.m.c >= w.hold) {
    ring(s.x, s.y, 34, "#ffe07a");
    sfx("rune", { x: s.x });
  }
}
spell("pinball", {
  cl: "arcane",
  n: "Runeball",
  rn: "Rune",
  c: "#3a5fc0",
  col: "#8fb4ff",
  i: AI.rune,
  t: "Bouncing off obstacles is free and lights its runes. The next enemy it hits takes the whole charge.",
  tier: 3,
  base: { cnt: 1, mul: 4.3, sz: 1.5, chg: 0.35, hold: 5 },
  most: 6,
  tree: [
    [
      "Charge",
      ["Brighter runes", "Each lit rune adds 40% damage instead of 35%", { chg: 0.05 }],
      ["Spill", "Letting go of a charge also hits everyone close by, for 6% per rune", { spill: 0.06 }],
      ["Sixth rune", "Holds 6 runes instead of 5", { hold: 1 }],
      ["Afterglow", "Keeps 1 rune lit after it lets go", { keep: 1 }],
      ["Jackpot", "Once per cast, a hit with 5 or more runes lit sets off a huge blast for 60% of its damage", { jack: 0.6 }],
    ],
    [
      "Tilt",
      ["Warm start", "Starts with 1 rune lit", { warm: 1 }],
      ["Nudge", "Bouncing off an obstacle bends its path a little toward the nearest enemy", { nudge: 0.25 }],
      ["Rails", "Every second bounce off the board's edges lights a rune too", { rails: 1 }],
      ["Flippers", "Once per ball, flippers knock it back up when it falls past you, at 30% strength", { flip: 0.3 }],
      ["Live wire", "Enemies count as obstacles: bouncing off one is free and lights a rune, 2 times per ball", { live: 2 }],
    ],
    [
      "Multiball",
      ["Zap", "Each obstacle it hits shocks the nearest enemy for 15%, 8 per cast", { zap: 0.15 }],
      ["Lamps", "Obstacles it hits light up. The next shot of another spell to fly past takes the lamp and hits 20% harder", { lamp: 0.2 }],
      ["Spare balls", "Letting go of a charge throws out a small ball for 15%, 4 per cast", { spare: 0.15 }],
      ["Tuned balls", "Small balls bounce 3 more times and home in on enemies", { tuned: 1 }],
      ["Multiball", "The 3rd time it lights a rune, 2 copies break off with 20% of its damage", { multi: 0.2 }],
    ],
  ],
  icons: { chg: AI.rune, spill: I.sun, hold: AI.rune, keep: AI.lamp, jack: I.crown, warm: AI.lamp, nudge: I.eye, rails: I.gate, flip: AI.flip, live: I.bolt, zap: I.bolt, lamp: AI.lamp, spare: I.orbs, tuned: I.eye, multi: I.orbs },
  show: [
    ["Damage per rune", (w) => w.chg, arPct],
    ["Runes", (w) => w.hold, String],
  ],
  spawn(s, w) {
    if (w.warm) s.m.c = w.warm;
  },
  bounce(s, w, b) {
    const foe_ = b.t == "foe";
    if (foe_ && (!w.live || s.m.cp || (s.m.lv = (s.m.lv || 0) + 1) > w.live)) return;
    if (b.t == "edge") {
      if (w.rails && (s.m.rl = (s.m.rl || 0) + 1) % 2 == 0) charge(s, w);
      return;
    }
    // bumpers are free for every spell already, and make it stronger. It finds them so often that only the first 2 count
    if (b.t == "bump") {
      s.max--;
      if ((s.m.bp = (s.m.bp || 0) + 1) > 2) s.d = Math.min(s.d, s.m.bd);
      else s.m.bd = s.d;
    }
    if ((s.m.free = (s.m.free || 0) + 1) <= 12) s.b--;
    charge(s, w);
    sfx("gate", { x: s.x });
    if (w.multi && !s.m.cp && (s.m.lit = (s.m.lit || 0) + 1) == 3 && can(s.k, "multi", 2)) {
      const a = Math.atan2(s.vy, s.vx);
      sfx("prism", { x: s.x });
      ring(s.x, s.y, 44, "#8fb4ff");
      for (const f of [-0.45, 0.45]) {
        const q = twin(s, a + f, w.multi, 0.8);
        if (q) q.m.cp = 1;
      }
    }
    if (foe_) return;
    if (w.zap && can(s.k, "zap", 8)) bolt(s.x, s.y, 1, s.d * w.zap, 230, null, s.k);
    if (w.lamp && !thingsOf(s.k, "lamp").some((t) => hyp(t.x - s.x, t.y - s.y) < 30)) put(s.k, "lamp", { x: s.x, y: s.y, by: s });
    if (w.nudge) {
      const e = nearest(s.x, s.y, null, 420);
      if (e) steer(s, e, w.nudge, 1);
    }
  },
  power: (s, w) => 1 + (s.m.c || 0) * w.chg,
  hit(s, w, e) {
    const c = s.m.c || 0;
    if (!c) return;
    s.m.c = Math.min(c, w.keep || 0);
    const v = s.d * (1 + s.b * 0.1);
    rings.push({ x: e.x, y: e.y, r: 24 + c * 8, c: c > 3 ? "#ffe07a" : "#8fb4ff", l: 0.35, m: 0.35, dia: 1 });
    if (c > 2) fxQuake(2 + c * 0.7);
    if (w.jack && c >= 5 && can(s.k, "jack", 1)) {
      say("Jackpot", e.x, e.y - e.r - 16, "#ffe07a", 24, 1);
      fxChips(e.x, e.y, "#ffe07a", 16, 420, 0, TAU, 6);
      sfx("beam", { x: e.x });
      blast(s.k, e.x, e.y, v * w.jack, 90, { big: 1, aff: 1 });
    } else if (c > 2) sfx("boom", { x: e.x });
    if (w.spill)
      if (can(s.k, "wave", 24)) for (const f of within(e.x, e.y, 58 * Math.sqrt(w.size) * 0.8)) if (f != e) sting(s.k, f, v * w.spill * c, { re: 1, aff: 1 });
    if (w.spare && can(s.k, "spare", 4)) {
      const n = nearest(e.x, e.y, e, 400),
        a = n ? Math.atan2(n.y - e.y, n.x - e.x) : -Math.PI / 2;
      child(s, a, w.spare, { x: e.x, y: e.y, max: 3 + 3 * (w.tuned || 0), r: 6, seen: [e.id], life: 4 });
    }
  },
  exit(s, w, why) {
    if (why != "out" || !w.flip || s.m.fl || s.m.cp) return;
    s.m.fl = 1;
    s.d *= w.flip;
    s.y = K + 4;
    s.b = Math.max(0, s.b - 3);
    const e = nearest(s.x, s.y, null, 900);
    if (e) turnTo(s, e);
    else s.vy = -Math.abs(s.vy);
    put(s.k, "flip", { x: cl(s.x, XL + 40, XR - 40), y: K + 6 });
    sfx("launcher", { x: s.x });
    return true;
  },
  kid: {
    bounce(s, w) {
      const e = w.tuned && nearest(s.x, s.y, null, 500);
      if (e) turnTo(s, e);
    },
    art() {
      el(0, 0, 6, 6, "#1c2f6e");
      circ(0, 0, 4.6, "#8fb4ff", 1.8);
      el(-1.6, -1.8, 1.6, 1.6, "#fff");
    },
  },
  things: {
    lamp: {
      r: 26,
      cap: 6,
      max: 16,
      touch(t, s, w) {
        if (s.k == t.k || s.sub) return;
        fade(t);
        pump(s, 1 + w.lamp);
        ring(s.x, s.y, 28, "#ffe07a");
        sfx("crystal", { x: s.x });
      },
      draw(t) {
        add(1);
        glow("#ffe07a", t.x, t.y, 30 + Math.sin(T * 9 + t.id) * 3, 0.5 * t.a);
        circ(t.x, t.y, 12, "#ffe07a", 2);
        el(t.x, t.y, 4, 4, "#fff3c4");
      },
    },
    flip: {
      life: 0.45,
      cap: 3,
      over: 1,
      draw(t) {
        const q = Math.sin(Math.min(1, t.age / 0.12) * 1.57) * 0.9 - 0.45;
        for (const z of [-1, 1]) {
          g.save();
          g.translate(t.x + z * 42, t.y + 4);
          g.scale(z, 1);
          g.rotate(q);
          box("#120a1c", -40, -7, 46, 14, 7);
          box("#8fb4ff", -38, -5, 42, 10, 5);
          el(0, 0, 3, 3, "#1c2f6e");
          g.restore();
        }
      },
    },
  },
  art(s, an, w) {
    const c = s.m.c || 0,
      full = c >= w.hold;
    g.scale(1.35, 1.35);
    el(0, 0, 10, 10, full ? "#6e4a10" : "#16265c");
    el(0, 0, 8.4, 8.4, full ? "#c98a00" : "#3a5fc0");
    el(-3, -3.4, 2.8, 2.2, "#ffffffaa");
    poly(c ? "#ffe07a" : "#8fb4ff", 0, -4.6, 3.4, 0, 0, 4.6, -3.4, 0);
    g.rotate(T * (1.5 + c * 0.6));
    for (let i = 0; i < w.hold; i++) {
      const a = (i * TAU) / w.hold;
      el(Math.cos(a) * 13.4, Math.sin(a) * 13.4, i < c ? 2.3 : 1.2, i < c ? 2.3 : 1.2, i < c ? "#ffe07a" : "#8fb4ffaa");
    }
  },
});

/* ---------- Constellation: stars carry the id of their shot (of), 0 means the next figure that is drawn takes them ---------- */
const inFig = (p, x, y) => {
  let c = 0;
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if (p[i + 1] > y != p[j + 1] > y && x < ((p[j] - p[i]) * (y - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]) c ^= 1;
  return c;
};
// where two lines cross, or null
const crossAt = (a, b, c, d, e, f, h, i) => {
  const q = (c - a) * (i - f) - (d - b) * (h - e);
  if (Math.abs(q) < 1) return null;
  const t = ((e - a) * (i - f) - (f - b) * (h - e)) / q,
    u = ((e - a) * (d - b) - (f - b) * (c - a)) / q;
  return t > 0.03 && t < 0.97 && u > 0.03 && u < 0.97 ? [a + (c - a) * t, b + (d - b) * t] : null;
};
function drawFigure(k, w, L, d, again) {
  let i = 0;
  const P = [],
    gold = again ? "#ffd45e" : "#ffe9a8",
    n = Math.min(L.length, 14),
    shut = w.shut && n > 6;
  for (; i < n + (shut ? 1 : 0); i++) {
    const A = L[(i || 1) - 1],
      B = L[i % n];
    if (i)
      soon(i * 0.045, () => {
        const l = hyp(B.x - A.x, B.y - A.y),
          far = w.far && l > 200;
        cut(k, A.x, A.y, B.x, B.y, d * w.lines * (far ? 1 + w.far : 1) * (B.au ? 1 + w.guide : 1), { w: far ? 10 : 6, c: B.au ? "#ffb52e" : gold, quiet: 1 });
        beams.push({ p: [A.x, A.y, B.x, B.y], l: 0.62, m: 0.62, w: far ? 9 : 6, c: B.au ? "#ffb52e" : gold });
        puff(B.x, B.y, "#fff3c4", 4, 130);
        sfx("crystal", { x: B.x });
        if (w.glint && !again) arWave(k, B.x, B.y, 40, d * w.glint, "#ffe9a8");
        if (w.slowb && !again) put(k, "ember", { x: A.x, y: A.y, x2: B.x, y2: B.y, d: d * w.slowb });
        if (w.cross && !again)
          for (let j = 0; j + 3 < P.length; j += 4) {
            const q = crossAt(A.x, A.y, B.x, B.y, P[j], P[j + 1], P[j + 2], P[j + 3]);
            if (q && can(k, "cross", 5)) blast(k, q[0], q[1], d * w.cross, 44, { aff: 1 });
          }
        P.push(A.x, A.y, B.x, B.y);
      });
  }
  const end = n * 0.045 + 0.1;
  if (shut && !again)
    soon(end, () => {
      const p = L.slice(0, n).flatMap((t) => [t.x, t.y]);
      put(k, "sky", { x: p[0], y: p[1], p, r: 900 });
      sfx("beam");
      fxQuake(7);
      for (const e of [...foes]) if (!e.dead && inFig(p, e.x, e.y)) sting(k, e, d * w.shut, { re: 1, aff: 1 });
    });
  return end;
}
spell("constellation", {
  cl: "arcane",
  n: "Constellation",
  rn: "Astral",
  c: "#5a3fb0",
  col: "#ffe9a8",
  i: AI.figure,
  t: "Leaves a star at every bounce, even at the bottom. Then light joins the stars and cuts all it crosses.",
  tier: 4,
  base: { cnt: 1, mul: 4.5, sz: 1.2, lines: 0.6, guide: 0 },
  most: 4,
  tree: [
    [
      "Stars",
      ["One more star", "+1 bounce", { bnc: 1 }],
      ["First light", "Your staff counts as the first star", { first: 1 }],
      ["Glint", "Each star flashes as it is joined, for 10% to everyone close by", { glint: 0.1 }],
      ["Wide sky", "Another bounce, and the ball is 10% bigger", { bnc: 1, sz: 0.12 }],
      ["Whole figure", "With 7 stars or more the figure closes, and everyone inside it takes 30% of its damage", { shut: 0.3 }],
    ],
    [
      "Lines",
      ["Bright lines", "Lines cut for 80% damage instead of 60%", { lines: 0.2 }],
      ["Crossings", "Where two lines cross, a blast goes off for 30%, 5 per cast", { cross: 0.3 }],
      ["Long lines", "Long lines are wider and cut 25% harder", { far: 0.25 }],
      ["Embers", "The lines glow on for one enemy turn and hurt whoever steps through for 25%", { slowb: 0.25 }],
      ["Second tracing", "The whole figure is drawn a second time in gold for 35%", { again: 0.35 }],
    ],
    [
      "Sky",
      ["Guide star", "A star touched by another spell turns gold. The line to it cuts 50% harder", { guide: 0.5 }],
      ["Fallen stars", "An enemy killed by another spell becomes a star of the figure, 3 per cast", { fallen: 3 }],
      ["Star power", "A shot that turns a star gold hits 20% harder", { boost: 0.2 }],
      ["Shooting stars", "A star that turns gold throws a small star at the nearest enemy for 35%, 6 per cast", { shoot: 0.35 }],
      ["Zodiac", "Up to 5 stars of each figure stay for your next cast and join its figure", { zodiac: 5 }],
    ],
  ],
  icons: { first: I.hat, glint: AI.stars, shut: AI.figure, lines: I.line, cross: I.hit, far: I.arrow, slowb: I.flame, again: I.loop, guide: I.star, fallen: I.moon, boost: I.arrow, shoot: AI.stars, zodiac: AI.figure },
  show: [["Line damage", (w, k) => power(k) * w.lines, (v) => fmt(v)]],
  spawn(s, w) {
    if (w.first) put(s.k, "star", { x: s.x, y: s.y, of: s.id, by: s });
    s.m.sid = s.id;
  },
  bounce(s) {
    const L = thingsOf(s.k, "star").filter((t) => t.of == s.id),
      p = L[L.length - 1];
    if (L.length < 14) put(s.k, "star", { x: s.x, y: s.y, of: s.id, by: s, lx: p?.x, ly: p?.y });
  },
  death(e, w, o) {
    if (w.fallen && o.w && o.w != "constellation" && can("constellation", "fallen", w.fallen)) put("constellation", "star", { x: e.x, y: e.y, of: 0 });
  },
  exit(s, w, why) {
    if (why == "out" && s.b < s.max && !(s.lives > 2)) {
      // the bottom of the board is one more wall for it
      s.b++;
      s.y = K - 8;
      s.vy = -Math.abs(s.vy);
      if (Math.abs(s.vy) < s.v * 0.35) s.vy = -s.v * 0.35;
      SPELLS.constellation.bounce(s, w, { t: "edge", x: s.x, y: s.y, nx: 0, ny: -1 });
      sfx("bounce", { n: s.b, x: s.x });
      return true;
    }
    const L = thingsOf(s.k, "star").filter((t) => t.of == s.id || !t.of);
    if (L.length < 2 || !can(s.k, "figure", 5)) {
      for (const t of L) if (t.of) fade(t);
      return;
    }
    L.sort((a, b) => (a.of ? 1 : 0) - (b.of ? 1 : 0) || a.id - b.id);
    const D_ = L.map((t) => ({ x: t.x, y: t.y, au: t.au })),
      d = s.d;
    for (const t of L) {
      t.of = -1;
      t.l = 0.9;
    }
    const end = drawFigure(s.k, w, D_, d);
    if (w.again)
      soon(end + 0.25, () => {
        sfx("prism");
        drawFigure(s.k, w, D_, d * w.again, 1);
      });
    if (w.zodiac) (cs.zo ??= []).push(...L.filter((t) => !t.old).slice(-w.zodiac).map((t) => [t.x, t.y]));
  },
  end(w, k) {
    for (const [x, y] of (cs.zo || []).slice(-20)) put(k, "star", { x, y: cl(y, FT + 20, K - 20), of: 0, old: 1, steps: 2 });
  },
  kid: {
    art(s) {
      g.rotate(T * 9 + s.id);
      poly("#ffe9a8", ...starPts(5, 8, 3.2));
    },
  },
  things: {
    star: {
      r: 15,
      cap: 40,
      touch(t, s, w) {
        if (!w.guide || t.au || t.of == -1 || s.k == t.k) return;
        t.au = 1;
        ring(t.x, t.y, 22, "#ffb52e");
        sfx("crystal", { x: t.x });
        if (w.boost && !s.sub) pump(s, 1 + w.boost);
        const e = w.shoot && nearest(t.x, t.y, null, 700);
        if (e && can(t.k, "shoot", 6)) child({ k: t.k, x: t.x, y: t.y, d: power(t.k) }, Math.atan2(e.y - t.y, e.x - t.x), w.shoot, { max: 1, life: 2.5 });
      },
      draw(t) {
        const q = 1 + 0.18 * Math.sin(T * 6 + t.id),
          c = t.au ? "#ffb52e" : "#ffe9a8",
          o = t.old ? 0.6 : 1;
        if (t.lx != null && t.of != -1) {
          g.setLineDash([2, 7]);
          ln("#ffe9a866", 1.5, t.lx, t.ly, t.x, t.y);
          g.setLineDash([]);
        }
        add(1);
        glow(c, t.x, t.y, (t.au ? 19 : 15) * q, 0.8 * t.a * o);
        g.globalAlpha = t.a * o;
        g.translate(t.x, t.y);
        g.rotate(0.3 + t.id);
        poly(t.au ? "#ffd45e" : "#fff8e0", ...starPts(4, 9 * q, 2.4));
      },
    },
    ember: {
      r: 5,
      cap: 14,
      steps: 1,
      walk: (t, e) => sting(t.k, e, t.d),
      draw(t) {
        g.globalAlpha = 0.55 * t.a;
        ln("#b8862e", 3.5, t.x, t.y, t.x2, t.y2);
        ln("#ffe9a8", 1.2, t.x, t.y, t.x2, t.y2);
      },
    },
    sky: {
      life: 0.6,
      hold: 1,
      cap: 3,
      draw(t) {
        add(1);
        g.globalAlpha = 0.5 * t.a * cl(1 - t.age / 0.7, 0, 1);
        g.fillStyle = "#6a4be0";
        g.beginPath();
        for (let i = 0; i < t.p.length; i += 2) g.lineTo(t.p[i], t.p[i + 1]);
        g.closePath();
        g.fill("evenodd");
      },
    },
  },
  tail: 0.5,
  drip: ["#ffe9a8", 0.2],
  trail(s) {
    // a faint line from the last star, so you see the figure grow
    let p;
    for (const t of things) if (t.k == s.k && t.kind == "star" && t.of == s.id && !t.off) p = t;
    if (!p) return;
    g.setLineDash([2, 7]);
    ln("#ffe9a866", 1.5, p.x, p.y, s.x, s.y);
    g.setLineDash([]);
  },
  art() {
    g.rotate(T * 3);
    g.scale(1.15, 1.15);
    poly("#33206e", ...starPts(5, 15, 6.6));
    poly("#8a6ae0", ...starPts(5, 12.4, 5.4));
    poly("#ffe9a8", ...starPts(5, 8, 3.4));
    el(0, 0, 2.2, 2.2, "#fff");
  },
});
