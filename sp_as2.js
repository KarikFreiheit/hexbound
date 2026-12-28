/* Hexbound: ten more spells. Arcane plays with paths, edges, copies and time; shadow turns the enemies against each other.
   How spells work: see the top of spells.js. Loaded after the older spells. At the end of the file: the fourth branch, "Wild",
   for all arcane and shadow spells, added with s7wild(). */
const S7I = {
  drops: "M29 5q12 15 12 23a12 12 0 0 1-24 0Q17 20 29 5M13 34q6 8 6 13a6 6 0 0 1-12 0q0-5 6-13m32 0q6 8 6 13a6 6 0 0 1-12 0q0-5 6-13",
  bone: "M29 5a13 13 0 0 1 8 23v7H21v-7a13 13 0 0 1 8-23m-5 10a3 4 0 1 0 1 0zm9 0a3 4 0 1 0 1 0zM10 38h38v5H32v4h10v5H16v-5h10v-4H10z",
  eye: "M4 8h7v42H4zM14 29q18-20 40 0-22 20-40 0m13 0a8 8 0 1 0 16 0 8 8 0 0 0-16 0m5 0a3 3 0 1 0 6 0 3 3 0 0 0-6 0",
  beam: "M4 14h7v30H4zM14 25h40v8H14zM47 14h7v30h-7z",
  foot: "M22 16q11-4 15 8 3 12-1 22-3 8-10 6-7-3-6-12 0-7-3-12-2-9 5-12M17 6a4 5 0 1 0 1 0zM26 4a4 4 0 1 0 1 0zM35 6a3 4 0 1 0 1 0zM42 11a3 3 0 1 0 1 0z",
  quake: "M4 40l10-8 8 6 7-14 8 14 8-6 9 8v8H4zM27 6h5v12h-5zM12 12l4-3 6 9-4 3zM42 9l4 3-6 9-4-3z",
  clock: "M29 5a24 24 0 1 0 1 0zm0 6a18 18 0 1 1-1 0zM26 15h6v13l9 6-3 5-12-8z",
  cuckoo: "M29 4 8 22h6v28h30V22h6zM29 24a9 9 0 0 1 9 9l5 2-5 3a9 9 0 1 1-9-14m2 6a2 2 0 1 0 1 0z",
  glass: "M29 4a17 24 0 1 0 1 0zm0 5a12 19 0 1 1-1 0zM22 24l10-10 3 3-13 13zM25 34l11-11 2 3-12 12zM25 50h9v5h-9z",
  shard: "M30 4l10 20-7 30-12-24zM12 20l7 8-4 14-8-10zM46 26l6 12-6 12-4-12z",
  grave: "M14 50V24a15 16 0 0 1 30 0v26h6v5H8v-5zM26 20v6h-6v5h6v12h6V31h6v-5h-6v-6z",
  ghost: "M29 6a16 16 0 0 1 16 16v28l-6-5-5 5-5-5-5 5-5-5-6 5V22A16 16 0 0 1 29 6m-7 13a3 4 0 1 0 1 0zm13 0a3 4 0 1 0 1 0z",
  puppet: "M10 5h38v6H10zM15 11h3v18h-3zM40 11h3v18h-3zM28 11h3v8h-3zM29 18a7 7 0 0 1 4 13l9-3 2 5-10 5v5l5 10-5 2-5-10-5 10-5-2 5-10v-5l-10-5 2-5 9 3a7 7 0 0 1 4-13",
  curtain: "M6 6h46v7H6zM8 15h16q0 18-14 30H8zM50 15H34q0 18 14 30h2z",
  sun: "M29 15a14 14 0 1 0 1 0zm0 5a9 9 0 1 1-1 0zM27 3h4v8h-4zM8 11l3-3 6 6-3 3zM50 11l-3-3-6 6 3 3zM3 27h8v4H3zM47 27h8v4h-8zM12 44h34l6 9H6z",
  shade: "M29 6a8 8 0 0 1 5 14v12H24V20a8 8 0 0 1 5-14M20 36h18l14 16H6z",
  maw: "M5 29Q29 2 53 29 29 56 5 29m7-3 5 9 5-12 5 14 4-14 5 14 5-13 5 5-6-7Q29 12 12 26",
};
const s7n = (k, tag) => (cs["s7" + tag + k] ??= { n: 0, b: 0 }), // counters that start fresh with each cast
  s7seen = (e) => !e.dead && e.k != "image",
  s7soft = (e) => s7seen(e) && e.k != "boss",
  s7row = (n) => foes.filter(s7seen).sort((a, b) => a.n - b.n || b.y - a.y).slice(0, n); // who reaches you first
// the way a shot would take from here, as points [x, y, bounces], one every px pixels
function s7way(a, x, y, n, px, far = 9999) {
  const o = { x, y, vx: Math.cos(a) * TUNE.speed, vy: Math.sin(a) * TUNE.speed, r: 9, ...FLY },
    P = [];
  let b = 0,
    d = 0;
  for (let i = 0; i < 1800 && P.length < far; i++) {
    if (move(o, STEP / TUNE.speed) && ++b > n) break;
    if (o.y > K + 12 || o.sunk) break;
    if ((d += STEP) >= px) ((d -= px), P.push([o.x, o.y, b]));
  }
  return P;
}
// everyone around a point, once each
function s7hit(k, x, y, r, d, not) {
  let n = 0;
  for (const e of within(x, y, r)) if (e != not) (sting(k, e, d, { re: 1, aff: 1 }), n++);
  return n;
}
const s7flash = (x, y, x2, y2, w, c, l = 0.3) => beams.push({ p: [x, y, x2, y2], l, m: l, w, c });

/* ---------- Quicksilver: s.m.w is the weight of a drop. Drops that end lie as "pool" until all of them rush back together ---------- */
function s7gather(k, w, m = 1) {
  const L = thingsOf(k, "pool").filter((t) => !t.go);
  if (!L.length) return;
  let x = 0,
    y = 0,
    d = 0;
  for (const t of L) ((x += t.x / L.length), (y += t.y / L.length), (d = Math.max(d, t.d)));
  if (w.lure) {
    const c = crowd(80);
    if (c) ((x = c.x), (y = c.y));
  }
  const n = Math.min(L.length, 12),
    seen = [[], [], []];
  L.forEach((t, i) => {
    Object.assign(t, { go: t.age, gx: x, gy: y, l: 0.5 });
    soon(0.16, () => cut(k, t.x, t.y, x, y, d * w.rush * m, { w: 7 + (w.fat || 0), quiet: 1, seen: seen[w.each ? i % 3 : 0] }));
  });
  soon(0.32, () => {
    sfx(n > 5 ? "boom_big" : "wet", { x });
    if (n > 5) fxQuake(6);
    ring(x, y, w.pop + n * 5, "#e8f0ff", 1);
    s7hit(k, x, y, (w.pop + n * 5) * Math.sqrt(w.size), d * w.melt * n * m);
    if (w.spray) for (let i = 0; i < 8; i++) child({ k, x, y, d }, (i / 8) * TAU + 0.2, w.spray, { max: 1, life: 1.2 });
    // the great drop rolls on once more
    if (w.whole && n > 3 && can(k, "whole", 1)) {
      const e = nearest(x, y, null, 900) || s7row(1)[0],
        s = e && shot(k, Math.atan2(e.y - y, e.x - x), d * w.whole * Math.min(8, n), { x, y, rs: 2, pc: 9, max: 4 });
      if (s) s.m.whole = 1;
    }
  });
}
spell("silver", {
  cl: "arcane",
  n: "Quicksilver",
  rn: "Silver",
  c: "#5a7fb0",
  col: "#dfeaff",
  i: S7I.drops,
  t: "Splits in two at every bounce. When all drops lie still they rush back together and burst, harder for every drop.",
  tier: 1,
  base: { cnt: 1, mul: 1.3, drops: 6, rush: 0.3, melt: 0.14, pop: 44, sz: 1.2 },
  most: 3,
  tree: [
    [
      "Drops",
      ["Loose", "Up to 8 drops instead of 6", { drops: 2 }],
      ["Slippery", "Drops fly through the first enemy they hit", { prc: 1 }],
      ["Never still", "+1 bounce", { bnc: 1 }],
      ["Heavy metal", "A new drop has 85% of the strength of the one it came from, not 70%", { even: 1 }],
      ["Cascade", "Up to 9 drops, and the first bounce throws off 3 at once", { drops: 1, casc: 1 }],
    ],
    [
      "Rush",
      ["Quick return", "Drops rushing back cut for 45% instead of 30%", { rush: 0.15 }],
      ["Wide splash", "The burst reaches 30% further", { pop: 13 }],
      ["Drawn in", "They meet in the thickest crowd, not halfway between them", { lure: 1 }],
      ["Many cuts", "One enemy can be cut by 3 of the drops rushing back, not only by one", { each: 1 }],
      ["Made whole", "4 drops or more become one great drop that rolls on through everyone for 8% per drop", { whole: 0.08 }],
    ],
    [
      "Alloy",
      ["Coated", "Another spell that flies over a still drop takes it along: 10% stronger, up to 3 drops", { coat: 0.1 }],
      ["Sticky", "Enemies hit by a drop take 8% more damage from everything", { mark: 0.08 }],
      ["Spatter", "The burst throws 8 small drops for 20%", { spray: 0.2 }],
      ["Pools", "The burst also hits everyone standing by a still drop, for 40%", { pools: 0.4 }],
      ["Second tide", "After the burst the drops flow out again and rush back once more at 35%", { tide: 0.35 }],
    ],
  ],
  icons: { drops: S7I.drops, even: S7I.drops, rush: I.arrow, pop: I.sun, lure: I.eye, each: I.line, whole: I.orbs, coat: I.shield, spray: I.hit, pools: S7I.drops, tide: I.loop },
  show: [
    ["Drops", (w) => w.drops || 0, String],
    ["Burst per drop", (w, k) => w.melt && power(k) * w.melt, (v) => fmt(v)],
  ],
  bounce(s, w, b) {
    const c = s7n(s.k, "dr");
    if (s.m.whole) return;
    if (s.m.sp == null) s.m.sp = 0;
    const n = w.casc && !c.casc ? ((c.casc = 1), 3) : 1,
      a = Math.atan2(s.vy, s.vx);
    for (let i = 0; i < n && c.n < w.drops - 1; i++) {
      const q = twin(s, a + (i % 2 ? -1 : 1) * (0.42 + 0.3 * (i >> 1)), w.even ? 0.85 : 0.7, 0.92);
      if (!q) return;
      c.n++;
      if (b.o && b.t == "foe") q.seen = [b.o.id];
    }
    if (n) puff(s.x, s.y, "#dfeaff", 4, 110);
  },
  exit(s, w, why) {
    if (s.m.whole) return;
    put(s.k, "pool", { x: cl(s.x, XL + 10, XR - 10), y: Math.min(s.y, K - 16), d: s.d });
  },
  end(w, k) {
    const L = thingsOf(k, "pool").map((t) => [t.x, t.y, t.d]);
    if (w.pools) for (const [x, y, d] of L) soon(0.3, () => s7hit(k, x, y, 34, d * w.pools));
    s7gather(k, w);
    if (w.tide && L.length > 1)
      soon(0.75, () => {
        for (const [x, y, d] of L) put(k, "pool", { x, y, d });
        soon(0.25, () => s7gather(k, w, w.tide));
      });
  },
  things: {
    pool: {
      cap: 14,
      r: 14,
      touch(t, s, w) {
        if (!w.coat || s.k == t.k || s.sub || (s.one.coat = (s.one.coat || 0) + 1) > 3) return;
        pump(s, 1 + w.coat);
        t.hop = t.age;
      },
      draw(t) {
        let { x, y } = t;
        if (t.go != null) {
          const q = cl((t.age - t.go) / 0.32, 0, 1) ** 2;
          x += (t.gx - x) * q;
          y += (t.gy - y) * q;
          if (q >= 1) return;
          g.globalAlpha = 0.7 * t.a;
          ln("#a9c3f5", 4, t.x + (x - t.x) * 0.6, t.y + (y - t.y) * 0.6, x, y);
        }
        g.globalAlpha = t.a;
        const z = 1 + 0.12 * Math.sin(T * 5 + t.id) + 0.5 * cl(1 - (t.age - (t.hop ?? -9)) * 4, 0, 1);
        el(x, y, 10 * z, 7.5 / z, "#2a3f6e");
        el(x, y, 8.4 * z, 6 / z, "#a9c3f5");
        el(x - 2.5, y - 2, 3, 1.6, "#ffffff");
      },
    },
  },
  kid: {
    art() {
      el(0, 0, 5, 5, "#2a3f6e");
      el(0, 0, 3.8, 3.8, "#dfeaff");
    },
  },
  tail: 0.5,
  art(s, an) {
    g.rotate(an);
    const z = 1 + 0.12 * Math.sin(T * 14 + s.id);
    el(-1, 0, 12.5 * z, 10 / z, "#2a3f6e");
    el(-1, 0, 11 * z, 8.6 / z, "#9cbcf2");
    el(1, -2, 6 * z, 3.6 / z, "#eef4ff");
    el(3, -3, 2, 1.4, "#ffffff");
  },
});

/* ---------- Wall eyes: things of the kind "eye" are the line an eye looks along, from the wall to the far side ---------- */
function s7stare(t, w, m = 1) {
  const k = t.k;
  if (t.off || !can(k, "stare", 26)) return;
  const c = s7n(k, "st"),
    evil = ++c.b == 8 && w.evil,
    d = power(k) * w.beam * m * (evil ? w.evil : 1),
    wd = (5 + (w.wideb || 0)) * (evil ? 3 : 1);
  let duel = 1;
  if (w.duel && !t.up) for (const q of thingsOf(k, "eye")) if (q != t && !q.up && q.x != t.x && Math.abs(q.y - t.y) < 45) duel = 1 + w.duel;
  t.lk = t.age;
  if (w.spread7 && m == 1 && can(k, "spread", 6)) {
    const o = thingsOf(k, "eye").filter((q) => q != t && q.x == t.x).sort((a, b) => Math.abs(a.y - t.y) - Math.abs(b.y - t.y))[0];
    if (o) soon(0.12, () => s7stare(o, w, w.spread7));
  }
  sfx(evil ? "beam" : "crystal", { x: t.x });
  if (evil) fxQuake(7);
  cut(k, t.x, t.y, t.x2, t.y2, d * duel, { w: wd * (duel > 1 ? 1.4 : 1), c: duel > 1 || evil ? "#ffd45e" : "#7ff0ff" });
  if (w.rebound) {
    const e = nearest(t.x2, t.y2, null, 700);
    if (!e) return;
    const l = hyp(e.x - t.x2, e.y - t.y2) || 1,
      z = (l + 130) / l;
    soon(0.1, () => cut(k, t.x2, t.y2, t.x2 + (e.x - t.x2) * z, t.y2 + (e.y - t.y2) * z, d * w.rebound, { w: wd * 0.7, c: "#7ff0ff" }));
  }
}
function s7eye(s, w, x, y, x2, y2) {
  const k = s.k;
  if (thingsOf(k, "eye").some((t) => hyp(t.x - x, t.y - y) < 24)) return;
  const t = put(k, "eye", { x, y, x2, y2, up: x == x2 ? 1 : 0, n1: 0, steps: 2 + (w.watch || 0) });
  if (!t) return;
  puff(x, y, "#7ff0ff", 5, 90);
  const c = s7n(k, "op");
  if (w.wake3 && ++c.n <= w.wake3) soon(0.12, () => s7stare(t, w));
}
spell("eyes", {
  cl: "arcane",
  n: "Wall eyes",
  rn: "Eye",
  c: "#1f7f94",
  col: "#7ff0ff",
  i: S7I.eye,
  t: "Opens an eye where it hits the side of the board. Whatever flies past an eye makes it fire a beam straight across.",
  tier: 2,
  base: { cnt: 2, mul: 1.3, beam: 0.7, looks: 2, sz: 1.1, bnc: 2 },
  tree: [
    [
      "Stare",
      ["Wide stare", "Beams are twice as wide", { wideb: 5 }],
      ["Hard stare", "Beams do 85% of its damage instead of 70%", { beam: 0.15 }],
      ["Staring match", "Two eyes that look at each other hit 60% harder", { duel: 0.6 }],
      ["Glance", "Each beam bounces back from the far side at the nearest enemy, half as strong", { rebound: 0.5 }],
      ["Evil eye", "The 8th beam of a cast is 3 times as wide and does 4 times the damage", { evil: 4 }],
    ],
    [
      "Watch",
      ["Springy", "+1 bounce", { bnc: 1 }],
      ["Wide awake", "The first 3 eyes of a cast fire as they open", { wake3: 3 }],
      ["Night watch", "Eyes stay open for 1 more cast", { watch: 1 }],
      ["Skylight", "It also opens eyes in the far edge. They look straight down the board", { sky: 1 }],
      ["All awake", "Your cast ends with every eye firing at once", { allsee: 1 }],
    ],
    [
      "Wink",
      ["Wink", "A shot that wakes an eye hits 8% harder, up to 4 times", { nod: 0.08 }],
      ["Never blink", "Each eye can fire 1 more time per cast", { looks: 1 }],
      ["Tears", "An enemy killed by this spell throws a spark at another for 30%, up to 6 per cast", { tear: 0.3 }],
      ["Eyes everywhere", "Walls and pieces on the board get eyes too, looking to both sides", { inner: 1 }],
      ["First light", "Every cast begins with all open eyes firing at 60%", { dawn: 0.6 }],
    ],
  ],
  icons: { wideb: S7I.beam, beam: S7I.beam, duel: S7I.eye, rebound: I.zig, evil: S7I.eye, wake3: S7I.eye, watch: I.moon, sky: S7I.eye, allsee: I.sun, nod: I.arrow, looks: S7I.eye, tear: I.drop, inner: S7I.eye, dawn: I.sun },
  show: [
    ["Beam damage", (w, k) => w.beam && power(k) * w.beam, (v) => fmt(v)],
    ["Beams per eye", (w) => w.looks || 0, String],
  ],
  start(w, k) {
    if (w.dawn) thingsOf(k, "eye").forEach((t, i) => soon(0.12 + i * 0.05, () => s7stare(t, w, w.dawn)));
  },
  bounce(s, w, b) {
    if (b.t == "edge") {
      const side = s.x < XL + 40 && b.nx >= -0.5 ? 0 : s.x > XR - 40 && b.nx <= 0.5 ? 1 : -1;
      if (s.y < FT + 24 && side < 0) return w.sky && s7eye(s, w, s.x, FT + 6, s.x, K - 20);
      if (side >= 0) s7eye(s, w, side ? XR - 6 : XL + 6, cl(s.y, FT + 12, K - 30), side ? XL + 6 : XR - 6, cl(s.y, FT + 12, K - 30));
    } else if (w.inner && b.t != "foe") s7eye(s, w, s.x, s.y, XL + 6, s.y);
  },
  kill(e, w, s) {
    if (!w.tear || s?.sub || !can("eyes", "tear", 6)) return;
    const f = nearest(e.x, e.y, e, 420),
      k = "eyes";
    if (f) child({ k, x: e.x, y: e.y, d: power(k) }, Math.atan2(f.y - e.y, f.x - e.x), w.tear, { max: 1, life: 2, seen: [e.id] });
  },
  end(w, k) {
    if (w.allsee) thingsOf(k, "eye").forEach((t, i) => soon(0.08 + i * 0.03, () => s7stare(t, w)));
  },
  things: {
    eye: {
      cap: 9,
      r: 4,
      steps: 2,
      touch(t, s, w) {
        // the shot that opens an eye is still on top of it
        if (t.age < 0.22) return void delete s.one["t" + t.id];
        if (s.sub || t.age - (t.lk ?? -9) < 0.16 || (t.fc != run.casts ? ((t.fc = run.casts), (t.n1 = 0)) : t.n1) >= w.looks) return;
        t.n1++;
        if (w.nod && (s.one.nod = (s.one.nod || 0) + 1) <= 4) pump(s, 1 + w.nod);
        s7stare(t, w);
        if (w.inner && !t.up && t.x > XL + 40 && t.x < XR - 40) cut(t.k, t.x, t.y, XR - 6, t.y, power(t.k) * w.beam, { w: 5 + (w.wideb || 0), c: "#7ff0ff" });
      },
      draw(t, w) {
        const f = cl(1 - (t.age - (t.lk ?? -9)) / 0.35, 0, 1),
          tired = mode == "fire" && t.fc == run.casts && t.n1 >= w.looks,
          op = cl(t.age * 5, 0, 1) * (tired ? 0.25 : 1);
        g.globalAlpha = t.a * 0.16;
        g.setLineDash([2, 9]);
        ln("#7ff0ff", 1.4, t.x, t.y, t.x2, t.y2);
        g.setLineDash([]);
        g.globalAlpha = t.a;
        g.translate(t.x, t.y);
        if (t.up) g.rotate(Math.PI / 2);
        el(0, 0, 10 + 3 * f, 15 + 3 * f, "#06222b");
        el(0, 0, 8 + 3 * f, (12 + 3 * f) * op, f ? "#ffffff" : "#c9fbff");
        el(0, 0, 4.4, 7 * op, "#14697c");
        el(0, 0, 2, 4.4 * op, "#02141a");
      },
    },
  },
  tail: 0.4,
  kid: {
    art(s) {
      el(0, 0, 5, 5, "#14697c");
      el(0, 0, 2.6, 2.6, "#c9fbff");
    },
  },
  art(s, an) {
    // an eyeball that looks where it flies
    el(0, 0, 11, 11, "#06222b");
    el(0, 0, 9.4, 9.4, "#e6fdff");
    g.rotate(an);
    el(3.2, 0, 5.4, 5.8, "#1f8fa6");
    el(4.6, 0, 2.6, 3.4, "#02141a");
    el(5.6, -1.6, 1.1, 1.1, "#fff");
  },
});

/* ---------- Unseen giant: no shot at all, only footsteps along the aim line ---------- */
function s7stomp(k, w, x, y, d, r, a, o = {}) {
  if (!can(k, "stomp", 34)) return;
  r *= Math.sqrt(w.size);
  const n = s7hit(k, x, y, r, d);
  ring(x, y, r, "#d9c4ff");
  puff(x, y, "#a99ac9", o.big ? 14 : 6, 150);
  if (can(k, "thump", 12)) sfx(o.big ? "boom_big" : "boom", { x, v: 0.7 });
  if (n || o.big) fxQuake(o.big ? 9 : 2.5);
  if (w.kickb) for (const e of within(x, y, r)) if (s7soft(e)) push(e, w.kickb);
  if (w.tremor) for (const e of within(x, y, r * 2)) if (hyp(e.x - x, e.y - y) >= r + e.r) sting(k, e, d * w.tremor);
  put(k, "print", { x, y, r: r * 0.72, an: a, d, big: o.big ? 1 : 0, foot: o.f || 0 });
  if (w.stones && (s7n(k, "sn").n += 1) % 3 == 0) for (let i = 0; i < 3; i++) child({ k, x, y, d }, a + (i - 1) * 2.1, w.stones, { max: 1, life: 1, r: 5 });
}
function s7walk(k, w, q, m, a = q.a, back) {
  const P = s7way(a, q.x, q.y, w.max, w.pace, w.walk);
  if (back) P.reverse();
  P.forEach(([x, y, b], i) => {
    const [x0, y0] = P[i - 1] || [q.x, q.y],
      an = Math.atan2(y - y0, x - x0),
      f = i % 2 ? 1 : -1;
    soon(0.1 + (back || 0) + i * w.stepT, () =>
      s7stomp(k, w, x - Math.sin(an) * 11 * f, y + Math.cos(an) * 11 * f, q.d * m * (1 + (TUNE.bank + (w.bank || 0)) * b) * (1 + (w.march || 0) * i), w.foot, an, { f }),
    );
  });
  return 0.1 + P.length * w.stepT;
}
spell("giant", {
  cl: "arcane",
  n: "Unseen giant",
  rn: "Giant",
  c: "#6a5a9a",
  col: "#d9c4ff",
  i: S7I.foot,
  t: "A giant nobody can see walks along your aim line. Every footstep crushes whoever is under it.",
  tier: 3,
  base: { cnt: 1, mul: 2.2, foot: 38, walk: 14, pace: 84, stepT: 0.13 },
  most: 3,
  tree: [
    [
      "Weight",
      ["Heavier", "+20% damage", { mul: 0.2 }],
      ["Flat feet", "Footsteps are 20% wider", { foot: 7.6 }],
      ["Flattened", "Enemies stepped on hit you half as hard", { weak: 1 }],
      ["Tremor", "Each step also shakes everyone up to twice as far away for 25%", { tremor: 0.25 }],
      ["Great leap", "The walk ends with a leap onto the thickest crowd: 90% damage, twice as wide", { leapg: 0.9 }],
    ],
    [
      "Stride",
      ["Long walk", "+2 bounces and 4 more steps", { bnc: 2, walk: 4 }],
      ["Running start", "Each step is 3% stronger than the one before", { march: 0.03 }],
      ["Small steps", "The steps are closer together, so there are more of them", { pace: -14, walk: 3 }],
      ["Kick", "Each step kicks enemies a little way back", { kickb: 26 }],
      ["Company", "A second giant walks the mirrored way at 45%", { friend: 0.45 }],
    ],
    [
      "Prints",
      ["Deep prints", "Another spell that flies over a footprint shakes it again for 30%, once each", { prints: 0.3 }],
      ["Loose stones", "Every 3rd step throws up 3 stones for 20%", { stones: 0.2 }],
      ["In its steps", "A shot that shakes a footprint hits 8% harder, up to 4 times", { trackb: 0.08 }],
      ["Lasting prints", "Footprints stay for your next cast", { deepp: 1 }],
      ["Earthquake", "When your cast ends, every footprint shakes once more for 45%", { quake: 0.45 }],
    ],
  ],
  icons: { foot: S7I.foot, tremor: S7I.quake, leapg: S7I.foot, bnc: S7I.foot, march: I.arrow, pace: S7I.foot, kickb: I.swirl, friend: I.mirror, prints: S7I.foot, stones: I.hit, trackb: I.arrow, deepp: I.lock, quake: S7I.quake },
  show: [
    ["Steps, at most", (w) => w.walk || 0, String],
    ["Foot size", (w) => w.foot, (v) => Math.round(v) + ""],
  ],
  launch(q, w) {
    soon(q.i * 0.25, () => {
      const t = s7walk(q.k, w, q, 1);
      if (w.friend) s7walk(q.k, w, q, w.friend, -Math.PI - q.a);
      if (w.leapg && can(q.k, "leap", 1))
        soon(Math.min(2.6, t), () => {
          const c = crowd(70);
          if (!c) return;
          put(q.k, "drop", { x: c.x, y: c.y });
          soon(0.32, () => s7stomp(q.k, w, c.x, c.y, q.d * w.leapg, w.foot * 2, -Math.PI / 2, { big: 1 }));
        });
    });
  },
  end(w, k) {
    if (!w.quake) return;
    const L = thingsOf(k, "print").slice(-16);
    L.forEach((t, i) =>
      soon(0.1 + (i % 4) * 0.06, () => {
        t.pl = t.age;
        s7hit(k, t.x, t.y, t.r / 0.72, t.d * w.quake);
      }),
    );
    if (L.length) (sfx("boom_big"), fxQuake(9));
  },
  things: {
    print: {
      cap: 22,
      max: 34,
      touch(t, s, w) {
        if (!w.prints || s.k == t.k || s.sub || t.us == run.casts) return;
        t.us = run.casts;
        t.pl = t.age;
        if (w.trackb && (s.one.trk = (s.one.trk || 0) + 1) <= 4) pump(s, 1 + w.trackb);
        s7hit(t.k, t.x, t.y, t.r / 0.72, t.d * w.prints);
        ring(t.x, t.y, t.r / 0.72, "#d9c4ff");
      },
      end(t, w) {
        if (w.deepp && !t.old) ((t.old = 1), (t.steps = 2));
      },
      draw(t) {
        const f = cl(1 - t.age / 0.25, 0, 1) + cl(1 - (t.age - (t.pl ?? -9)) / 0.3, 0, 1),
          z = t.r / 24;
        g.translate(t.x, t.y);
        g.rotate(t.an + Math.PI / 2);
        g.scale(z * (t.foot < 0 ? -1 : 1), z);
        for (const [c, o, a] of [
          ["#d9c4ff", 1.6, 0.3 + 0.7 * f],
          ["#0d0818", 0, 0.75],
        ]) {
          g.globalAlpha = t.a * a;
          el(0, -4, 11 + o, 13 + o, c);
          el(1, 13, 8 + o, 10 + o, c);
          for (let i = 0; i < 5; i++) el(-10 + i * 5, -21 + Math.abs(i - 1) * 1.6, 3.6 - i * 0.35 + o, 4.2 - i * 0.35 + o, c);
        }
      },
    },
    drop: {
      life: 0.4,
      cap: 2,
      over: 1,
      draw(t) {
        const q = cl(t.age / 0.32, 0, 1);
        g.globalAlpha = 0.65 * q;
        el(t.x, t.y, 74 * q, 60 * q, "#0d0818");
        circ(t.x, t.y, 90 - 14 * q, "#d9c4ff", 2, [8, 8]);
      },
    },
  },
  kid: {
    art() {
      poly("#5a4d80", 7, 0, 1, 6, -6, 3, -5, -5, 3, -6);
      poly("#d9c4ff", 4, -1, 0, 3, -3, 1, -2, -3);
    },
  },
  art() {},
});

/* ---------- Great clock: one face behind the board that keeps its hour from cast to cast ---------- */
const s7face = (k) => {
  const t = things.find((q) => q.k == k && q.kind == "face" && !q.off);
  return t || put(k, "face", { x: GX, y: K - 330, h: WS[k].early || 0, st: 0, r: 9999 });
};
function s7tick(k, w, n = 1) {
  const t = s7face(k);
  if (!t) return;
  for (; n-- > 0; ) {
    t.h++;
    t.mv = t.age;
    if (w.sweep && can(k, "sweep", 14)) {
      const a = (t.h / 12) * TAU - Math.PI / 2,
        l = 230;
      cut(k, t.x, t.y, cl(t.x + Math.cos(a) * l, XL + 4, XR - 4), t.y + Math.sin(a) * l, power(k) * w.sweep, { w: 7, c: "#ffd98a" });
    }
    if (w.quart && t.h % 3 == 0 && t.h % 12) {
      const e = s7row(1)[0];
      if (e && can(k, "quart", 6)) {
        s7flash(t.x, t.y, e.x, e.y, 6, "#ffd98a");
        sting(k, e, power(k) * w.quart, { re: 1, aff: 1 });
      }
    }
    if (t.h % 12 == 0) s7twelve(k, w, t);
  }
}
function s7twelve(k, w, t) {
  if (!can(k, "twelve", 4)) return;
  const m = w.strike * (1 + (w.later || 0) * Math.min(10, t.st));
  t.st++;
  t.dg = t.age;
  sfx("rewind", { v: 0.6 });
  sfx("beam");
  say("Twelve", GX, cl(t.y, cam + 150, cam + H - 200), "#ffd98a", 30, 1);
  fxWave(t.x, t.y, 330, "#ffd98a", 0.6, 9);
  fxQuake(6);
  const near = w.halt && s7n(k, "hl").n++ < 1 ? s7row(w.halt + 4).filter((e) => s7soft(e) && !(run.casts - e.hz < 2)).slice(0, w.halt) : [];
  for (const e of near) ((e.rsh = e.hz = run.casts), say("stopped", e.x, e.y - e.r - 12, "#ffd98a", 14));
  soon(0.12, () => {
    for (const e of [...foes]) {
      if (e.dead) continue;
      if (w.tardy) vuln(e, "tardy", w.tardy);
      sting(k, e, power(k) * m * (w.urgs && e.n <= 1 ? 1 + w.urgs : 1), { re: 1, aff: 1 });
    }
  });
  if (w.cuckoo)
    for (let i = 0; i < w.cuckoo; i++)
      soon(0.25 + i * 0.06, () => {
        const q = child({ k, x: t.x, y: t.y, d: power(k) }, (i / w.cuckoo) * TAU, 0.3, { max: 2, life: 2.5, r: 6 });
        if (q) q.m.i = i;
      });
  if (w.wind && can(k, "wind", 1)) {
    say("Again", GX, cl(t.y + 40, cam + 190, cam + H - 160), "#fff3c4", 22, 1);
    for (const s of shots) if (!s.sub) ((s.b = Math.max(0, s.b - w.wind)), ring(s.x, s.y, 26, "#ffd98a"));
  }
}
spell("clock", {
  cl: "arcane",
  n: "Great clock",
  rn: "Clock",
  c: "#9a7430",
  col: "#ffd98a",
  i: S7I.clock,
  t: "Each bounce moves the great clock one hour on. At twelve it strikes everyone on the board. It keeps its hour between casts.",
  tier: 4,
  base: { cnt: 1, mul: 2.6, strike: 0.9, sz: 1.2 },
  tree: [
    [
      "Strike",
      ["Louder", "Twelve strikes for 110% of its damage instead of 90%", { strike: 0.2 }],
      ["Running late", "Twelve hits enemies one step from you half as hard again", { urgs: 0.5 }],
      ["Quarters", "At 3, 6 and 9 it strikes the enemy closest to you for 120%", { quart: 1.2 }],
      ["Overdue", "Enemies struck at twelve take 12% more damage from everything", { tardy: 0.12 }],
      ["Later and later", "Each twelve of a stage strikes 20% harder than the one before", { later: 0.2 }],
    ],
    [
      "Hands",
      ["Springy", "+1 bounce", { bnc: 1 }],
      ["Cogs", "Bouncing off a wall or piece on the board counts as 2 hours", { cog: 1 }],
      ["Overtime", "Each enemy it kills moves the clock 1 hour on", { over: 1 }],
      ["Sweeping hand", "The hand is sharp: every hour it cuts whoever it points at for 30%", { sweep: 0.3 }],
      ["Cuckoo", "At twelve, 8 small birds fly out at your enemies for 30%", { cuckoo: 8 }],
    ],
    [
      "Time",
      ["Shared time", "Every 4th bounce of your other spells moves it on too", { share: 4 }],
      ["Set early", "Every stage starts at 6 o'clock", { early: 6 }],
      ["Common time", "Every 2nd bounce of your other spells, not every 4th", { share: -2 }],
      ["Stopped", "At twelve, the 2 enemies closest to you miss their next step", { halt: 2 }],
      ["Wound back", "Once per cast, at twelve, everything in flight gets 4 bounces back", { wind: 4 }],
    ],
  ],
  icons: { strike: S7I.clock, urgs: I.eye, quart: I.bolt, tardy: I.ring, later: I.crown, cog: I.gear, over: I.skull, sweep: I.line, cuckoo: S7I.cuckoo, share: S7I.clock, early: S7I.clock, halt: I.glass, wind: I.loop },
  show: [
    ["Twelve strikes for", (w, k) => w.strike && power(k) * w.strike, (v) => fmt(v)],
    ["Starts at", (w) => w.early || 0, (v) => v + " hours"],
  ],
  start(w, k) {
    s7face(k);
  },
  bounce(s, w, b) {
    s7tick(s.k, w, 1 + (w.cog && b.t != "edge" && b.t != "foe" ? 1 : 0));
  },
  kill(e, w, s) {
    if (w.over && can("clock", "over", 8)) s7tick("clock", w);
  },
  things: {
    face: {
      cap: 1,
      steps: 95,
      draw(t) {
        const fl = cl(1 - (t.age - (t.dg ?? -9)) / 0.7, 0, 1),
          go = cl((t.age - (t.mv ?? -9)) / 0.14, 0, 1),
          h = t.h - 1 + go,
          R_ = 92,
          a = (h / 12) * TAU - Math.PI / 2,
          n = t.h % 12 || (t.h ? 12 : 0);
        add(1);
        g.translate(t.x, t.y);
        g.globalAlpha = t.a * (0.2 + 0.6 * fl);
        circ(0, 0, R_, "#ffd98a", 2.5);
        circ(0, 0, R_ - 9, "#ffd98a", 1);
        for (let i = 1; i < 13; i++) {
          const q = (i / 12) * TAU - Math.PI / 2,
            on = i <= n;
          g.globalAlpha = t.a * (on ? 0.6 + 0.4 * fl : 0.2);
          ln(on ? "#ffe9a8" : "#ffd98a", i % 3 ? 2 : 4.5, Math.cos(q) * (R_ - 20), Math.sin(q) * (R_ - 20), Math.cos(q) * (R_ - 9), Math.sin(q) * (R_ - 9));
        }
        g.globalAlpha = t.a * (0.4 + 0.6 * fl);
        g.rotate(a);
        poly("#ffe9a8", -14, 0, 0, -5, R_ - 24, 0, 0, 5);
        el(0, 0, 5, 5, "#ffe9a8");
      },
    },
  },
  kid: {
    step(s, w, dt) {
      const L = foes.filter((e) => !e.dead && !s.seen.includes(e.id)),
        e = L[(s.m.i || 0) % L.length];
      if (e && s.life < 2.3) steer(s, e, 9, dt);
    },
    art(s, an) {
      g.rotate(an);
      const f = Math.sin(T * 22 + s.id) * 4;
      poly("#7a5a1c", -4, 0, 1, -7 - f, 4, 0, 1, 7 + f);
      el(0, 0, 6, 3.4, "#ffd98a");
      poly("#ff8a3c", 5, -1.6, 9, 0, 5, 1.6);
    },
  },
  tail: 0.4,
  art() {
    g.rotate(T * 5);
    const p = [];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU,
        r = (i >> 1) % 2 ? 12.5 : 9.5;
      p.push(Math.cos(a) * r, Math.sin(a) * r);
    }
    poly("#3e2c0c", ...p.map((v) => v * 1.15));
    poly("#e0ad4a", ...p);
    el(0, 0, 6, 6, "#3e2c0c");
    el(0, 0, 3.6, 3.6, "#fff3c4");
  },
});

/* ---------- Looking glass: your reflection at the far end repeats the whole cast ---------- */
function s7glassAt(k, x, y, d, a, l = 1.5) {
  put(k, "glass", { x, y, an: a, l });
  ring(x, y, 40, "#c4f0e8");
}
spell("mirror", {
  cl: "arcane",
  n: "Looking glass",
  rn: "Glass",
  c: "#3f8f84",
  col: "#c4f0e8",
  i: S7I.glass,
  t: "Your reflection stands at the far end. It throws a glass shard back at you, and a copy of every other spell you carry.",
  tier: 4,
  base: { cnt: 1, mul: 1.9, sz: 1.3, refl: 0.3 },
  most: 4,
  noLead: 1,
  tree: [
    [
      "Glass",
      ["Clear glass", "Copies of your spells have 38% of their damage instead of 30%", { refl: 0.08 }],
      ["Good likeness", "Your strongest other spell is copied twice", { like: 1 }],
      ["Polished", "Copies start as if they had already bounced twice", { warm2: 2 }],
      ["Half way", "Where a shard meets one of your other shots, both flash for 60%, up to 5 times per cast", { meet: 0.6 }],
      ["Step through", "The first 2 shots of a cast that fall past you come back out of the mirror", { thru: 2 }],
    ],
    [
      "Shard",
      ["Sharp edge", "+20% shard damage", { edge: 0.2 }],
      ["Splinters", "The first hit of a shard breaks off 3 splinters for 20%", { splin: 3 }],
      ["Dazzled", "Enemies hit by a shard hit you half as hard", { weak: 1 }],
      ["There and back", "A shard that falls past you flies back up once at 50%", { backg: 0.5 }],
      ["Seven years", "Your cast ends with the mirror breaking: 7 long shards cut down across the board for 40%", { seven: 0.4 }],
    ],
    [
      "Hall",
      ["Own will", "The reflection aims its shard at the thickest crowd", { will: 1 }],
      ["Glare", "It appears with a flash: everyone in the far half of the board takes 20%", { glareg: 0.2 }],
      ["Spare shard", "+1 shard", { cnt: 1 }],
      ["Side mirror", "A second reflection stands at the left edge and throws a shard for 20%", { sides: 1 }],
      ["Hall of mirrors", "Two more stand at the right and behind you, and the whole hall throws twice", { sides: 2, hall: 1 }],
    ],
  ],
  icons: { refl: S7I.glass, like: S7I.glass, warm2: I.zig, meet: I.hit, thru: I.gate, edge: S7I.shard, splin: S7I.shard, backg: I.loop, seven: S7I.shard, will: I.eye, glareg: I.sun, sides: S7I.glass },
  show: [
    ["Copies have", (w) => w.refl || 0, arShare],
    ["Shard damage", (w, k) => w.refl && power(k) * (1 + (w.edge || 0)), (v) => fmt(v)],
  ],
  launch(q, w) {
    const k = q.k,
      top = FT + 26,
      x = PX,
      far = q.y < FT + 60, // a twist can already have put you up there
      y = far ? K - 30 : top,
      down = far ? -Math.PI / 2 : Math.PI / 2,
      sh = (x, y, a, m) => {
        const s = can(k, "shard", 14) && shot(k, a, q.d * m * (1 + (w.edge || 0)), { x, y, rs: q.rs });
        return s;
      },
      at = (x, y, a) => {
        const c = w.will && crowd(80);
        return c ? Math.atan2(c.y - y, c.x - x) : a;
      };
    if (!q.i) {
      s7glassAt(k, x, y, 0, down);
      sfx("prism", { x });
      if (w.glareg) for (const e of [...foes]) if (!e.dead && e.y < (FT + K) / 2) sting(k, e, q.d * w.glareg, { re: 1, aff: 1 });
      if (w.thru) put(k, "through", { x: 0, y: K + 9, x2: W, y2: K + 9, use: w.thru, l: 12 });
      // every other spell once more, all its shots in one
      const L = slots().filter((z) => z != k && !z.split("+").includes("mirror") && WS[z].cnt > 0).slice(0, 6),
        best_ = [...L].sort((a, b) => power(b) * WS[b].cnt - power(a) * WS[a].cnt)[0];
      if (w.like && best_) L.push(best_);
      L.forEach((z, i) =>
        soon(0.22 + i * 0.09, () => {
          if (!WS[z]) return;
          const n = Math.min(3, WS[z].cnt),
            d = (power(z) * WS[z].cnt * w.refl) / n;
          for (let j = 0; j < n; j++) {
            const n0 = shots.length;
            const e7 = w.aimc && foes.filter(s7seen).sort((a, b) => hyp(a.x - x, a.y - y) - hyp(b.x - x, b.y - y))[i + j];
            launch(z, e7 ? Math.atan2(e7.y - y, e7.x - x) : -q.a + (j - (n - 1) / 2) * 0.13, d, { x, y, rs: 0.85, copy: 1 }, 0);
            if (w.warm2 && shots.length > n0) for (const s of shots.slice(n0)) ((s.b += w.warm2), (s.max += w.warm2));
          }
        }),
      );
      const S_ = [[XL + 20, (cam + K) / 2 - 40, 0], [XR - 20, (cam + K) / 2 - 90, Math.PI], [x, K - 14, -Math.PI / 2]].slice(0, w.sides || 0);
      for (let r = 0; r < 1 + (w.hall || 0); r++)
        S_.forEach(([a, b, c], i) =>
          soon(0.35 + r * 0.45 + i * 0.1, () => {
            if (!r) s7glassAt(k, a, b, 0, c, 1.4);
            sh(a, b, at(a, b, c + (r ? 0.35 : -0.2)), 0.2);
          }),
        );
    }
    soon(0.12 + q.i * 0.1, () => sh(x, y, at(x, y, -q.a + q.i * 0.09), 1));
  },
  step(s, w) {
    if (!w.meet) return;
    for (const o of shots)
      if (o.k != s.k && !o.sub && !s.one["m" + o.id] && hyp(o.x - s.x, o.y - s.y) < s.r + o.r + 10) {
        s.one["m" + o.id] = 1;
        if (can(s.k, "meet", 5)) (blast(s.k, s.x, s.y, s.d * w.meet, 58, { aff: 1 }), sfx("crystal", { x: s.x }));
      }
  },
  hit(s, w, e) {
    if (!w.splin || s.m.sp) return;
    s.m.sp = 1;
    const a = Math.atan2(s.vy, s.vx);
    for (let i = 0; i < w.splin; i++) child(s, a + (i - 1) * 0.6, 0.2, { max: 1, life: 1.3, seen: [e.id], v: 1.2 });
  },
  exit(s, w, why) {
    if (why != "out" || !w.backg || s.m.bk) return;
    s.m.bk = 1;
    s.d *= w.backg;
    s.y = K - 8;
    s.vy = -Math.abs(s.vy);
    s.b = Math.max(0, s.b - 4);
    return true;
  },
  end(w, k) {
    if (!w.seven) return;
    put(k, "glass", { x: PX, y: FT + 26, an: Math.PI / 2, l: 0.8, brk: 1 });
    sfx("ice");
    for (let i = 0; i < 7; i++)
      soon(0.15 + ((i * 3) % 7) * 0.06, () => {
        const x = XL + 28 + (i * (XR - XL - 56)) / 6,
          x2 = cl(x + (i % 2 ? 46 : -46), XL + 5, XR - 5);
        cut(k, x, FT, x2, K - 20, power(k) * w.seven, { w: 7, c: "#c4f0e8" });
        sfx("crystal", { x });
      });
  },
  things: {
    glass: {
      cap: 6,
      over: 1,
      draw(t) {
        const q = cl(t.age * 6, 0, 1);
        g.translate(t.x, t.y);
        g.rotate(t.an - Math.PI / 2);
        g.scale(q, 1);
        // a tall frame with a pale wizard in it
        el(0, 0, 24, 31, "#0a2a27");
        el(0, 0, 21, 28, "#3f8f84");
        el(0, 0, 18, 25, "#12403b");
        g.globalAlpha = t.a * 0.95;
        poly("#c4f0e8", -11, 16, -6, 0, 6, 0, 11, 16, 0, 22);
        el(0, -2, 5, 5, "#e8fffb");
        poly("#8fdccf", -11, -4, 11, -4, 3, -9, 1, -21, -4, -9);
        g.globalAlpha = t.a * 0.35;
        poly("#fff", -13, 8, 6, -21, 10, -18, -10, 14);
        if (t.brk) {
          g.globalAlpha = t.a;
          ln("#fff", 2, -14, -14, 0, 0, -6, 20);
          ln("#fff", 2, 0, 0, 15, -10);
          ln("#fff", 2, 0, 0, 12, 14);
        }
      },
    },
    through: {
      cap: 1,
      r: 8,
      touch(t, s) {
        if (s.sub || !(s.vy > 0) || s.path || t.use < 1) return;
        t.use--;
        s.y = FT + 14;
        s.b = Math.max(0, s.b - 4);
        s.tr = [];
        s.seen = [];
        s.wall = s.bmp = null;
        ring(s.x, s.y, 44, "#c4f0e8", 1);
        sfx("portal", { x: s.x });
      },
      draw(t) {
        if (t.use < 1) return;
        g.globalAlpha = 0.5 * t.a;
        ln("#c4f0e8", 3, 0, K + 6, W, K + 6);
      },
    },
  },
  kid: {
    art(s, an) {
      g.rotate(an);
      poly("#c4f0e8", 9, 0, -3, 4, -7, 0, -2, -4);
    },
  },
  tail: 0.35,
  art(s, an) {
    g.rotate(an);
    poly("#0a2a27", 19, 0, 2, 8.6, -13, 4, -9, -6, 3, -8.6);
    poly("#8fdccf", 16, 0, 2, 6.4, -10, 2.6, -7, -4, 3, -6.4);
    poly("#f2fffd", 16, 0, 1, 1.5, -8, 0, 2, -5);
  },
});

/* ================================================ Shadow ================================================ */

/* ---------- Open graves: every death leaves a grave, and shots that fly over one wake its ghost ---------- */
function s7dig(k, w, x, y) {
  if (y > K - 40 || thingsOf(k, "grave").some((t) => hyp(t.x - x, t.y - y) < 26)) return;
  const t = put(k, "grave", { x, y, n1: 0, steps: 2 + (w.old || 0) });
  if (!t) return;
  puff(x, y, "#8fa0b8", 5, 80);
  if (w.eager && can(k, "eager", w.eager)) soon(0.25, () => s7wake(t, w));
}
function s7wake(t, w, m = 1) {
  const k = t.k,
    c = s7n(k, "gh");
  if (t.off || !can(k, "wake", 16)) return;
  t.lk = t.age;
  c.n++;
  const big = w.haunt && c.n == 6,
    e = nearest(t.x, t.y, null, 900) || s7row(1)[0],
    q = e && child({ k, x: t.x, y: t.y, d: power(k) }, Math.atan2(e.y - t.y, e.x - t.x), Math.min(0.5, w.ghost * m), { max: 2, life: big ? 4 : 3, r: big ? 17 : 7, pc: big ? 20 : w.pass1 || 0, v: 0.75 });
  if (!q) return;
  if (big) ((q.d *= w.haunt), (q.m.big = 1), fxQuake(5), sfx("portal", { x: t.x }));
  else if (can(k, "boo", 5)) sfx("wind", { x: t.x, v: 0.5 });
}
spell("graves", {
  cl: "shadow",
  n: "Open graves",
  rn: "Grave",
  c: "#4f6078",
  col: "#c4d6f2",
  i: S7I.grave,
  t: "Its first hit and every death leave a grave. Fly a shot over a grave and a ghost rushes out at the nearest enemy.",
  tier: 1,
  base: { cnt: 2, mul: 1.1, ghost: 0.4, dig: 1 },
  kids: 26,
  tree: [
    [
      "Ghosts",
      ["Restless", "Ghosts do 50% of its damage instead of 40%", { ghost: 0.1 }],
      ["Right through", "Ghosts fly on through the first enemy they hit", { pass1: 1 }],
      ["Chilling touch", "Enemies touched by a ghost hit you half as hard", { boo: 1 }],
      ["Wail", "A ghost's hit also hurts everyone close by for 40% of it", { wail: 0.4 }],
      ["Old spirit", "The 6th ghost of a cast is a giant that flies through everyone at 3 times the damage", { haunt: 3 }],
    ],
    [
      "Graves",
      ["Digger", "Each shot digs a grave at its first 2 hits", { dig: 1 }],
      ["Old stones", "Graves stay open for 2 more turns", { old: 2 }],
      ["Cold hands", "Hands reach out at enemies who step over a grave, for 50%", { hands: 0.5 }],
      ["Uneasy", "The first 4 graves of a cast send out a ghost at once", { eager: 4 }],
      ["Judgement day", "Your cast ends with every grave opening at once", { doom: 1 }],
    ],
    [
      "Rites",
      ["Last blessing", "A shot that wakes a ghost hits 8% harder, up to 4 times", { bless: 0.08 }],
      ["One more skull", "+1 shot", { cnt: 1 }],
      ["Twice as deep", "A grave can wake 3 times per cast instead of 2", { deep2: 1 }],
      ["Tithe", "Enemies killed by ghosts give you 1 health, up to 4 per cast", { tithe2: 4 }],
      ["Procession", "Your cast ends with a row of ghosts marching up the whole board, for 45%", { parade: 0.45 }],
    ],
  ],
  icons: { ghost: S7I.ghost, pass1: S7I.ghost, boo: I.shield, wail: S7I.ghost, haunt: S7I.ghost, dig: S7I.grave, old: S7I.grave, hands: SH.I.hand, eager: S7I.grave, doom: I.sun, bless: I.arrow, deep2: S7I.grave, tithe2: I.heart, parade: S7I.ghost },
  show: [["Ghost damage", (w, k) => w.ghost && power(k) * w.ghost, (v) => fmt(v)]],
  hit(s, w, e) {
    if ((s.m.dg = (s.m.dg || 0) + 1) <= w.dig && !e.dead) s7dig(s.k, w, e.x, e.y);
  },
  death(e, w, o) {
    s7dig("graves", w, e.x, e.y);
    if (w.tithe2 && o.w == "graves" && o.s?.kid && can("graves", "tithe", w.tithe2)) heal(1);
  },
  end(w, k) {
    if (w.doom) for (const t of thingsOf(k, "grave")) soon(0.05 + R() * 0.2, () => s7wake(t, w));
    if (!w.parade) return;
    put(k, "parade", { x: GX, y: K, l: 1.1, r: 60 });
    sfx("rewind");
    for (const e of foes) if (!e.dead) soon(0.1 + 0.9 * ((K - e.y) / (K - FT)), () => sting(k, e, power(k) * w.parade, { re: 1, aff: 1 }));
  },
  kid: {
    step(s, w, dt) {
      const e = nearest(s.x, s.y, null, 500);
      if (e && !s.seen.includes(e.id)) steer(s, e, 7, dt);
    },
    hit(s, w, e) {
      if (w.boo) e.weak = 1;
      if (w.wail) for (const f of within(e.x, e.y, 46)) if (f != e) sting(s.k, f, s.d * w.wail);
    },
    art(s, an) {
      const f = Math.sin(T * 12 + s.id) * 2;
      g.rotate(an);
      poly("#33425c", 9, 0, 5, -7, -3, -7, -14, -5 + f, -9, 0, -14, 5 + f, -3, 7, 5, 7);
      poly("#d6e4fb", 7.4, 0, 4, -5.4, -3, -5.4, -11, -4 + f, -7, 0, -11, 4 + f, -3, 5.4, 4, 5.4);
      el(3, -2.2, 1.6, 1.4, "#1a2438");
      el(3, 2.2, 1.6, 1.4, "#1a2438");
    },
  },
  things: {
    grave: {
      cap: 8,
      r: 15,
      steps: 2,
      touch(t, s, w) {
        if (t.age < 0.2) return void delete s.one["t" + t.id];
        if (s.sub) return;
        if (t.fc != run.casts) ((t.fc = run.casts), (t.n1 = 0));
        if (t.n1 >= 2 + (w.deep2 || 0)) return;
        t.n1++;
        if (w.bless && (s.one.bls = (s.one.bls || 0) + 1) <= 4) pump(s, 1 + w.bless);
        s7wake(t, w);
      },
      walk(t, e, w) {
        if (w.hands) sting(t.k, e, power(t.k) * w.hands, { aff: 1 });
      },
      draw(t) {
        const f = cl(1 - (t.age - (t.lk ?? -9)) / 0.4, 0, 1);
        g.translate(t.x, t.y);
        el(0, 9, 15, 5.5, "#0c1018");
        el(0, 9, 12, 3.6, f ? "#c4d6f2" : "#1c2536");
        box("#0c1018", -9, -14, 18, 23, 8);
        box("#7286a3", -7.4, -12.4, 14.8, 20, 7);
        box("#b7c8e0", -7.4, -12.4, 5, 19, 3);
        ln("#33425c", 2.2, 0, -8, 0, 3);
        ln("#33425c", 2.2, -4, -4.6, 4, -4.6);
        if (f) glow("#c4d6f2", 0, 0, 30, 0.7 * f * t.a);
      },
    },
    parade: {
      cap: 1,
      hold: 1,
      over: 1,
      draw(t) {
        const y = K + (FT - K) * cl((t.age - 0.1) / 0.9, 0, 1);
        for (let i = 0; i < 7; i++) {
          g.save();
          g.translate(28 + i * 56, y + Math.sin(T * 9 + i) * 6 + (i % 2) * 14);
          g.rotate(-Math.PI / 2);
          g.scale(1.7, 1.7);
          SPELLS.graves.kid.art({ id: i }, 0);
          g.restore();
        }
      },
    },
  },
  tail: 0.4,
  art(s, an) {
    g.rotate(an + Math.PI / 2);
    el(0, -1, 10, 9.6, "#141b28");
    box("#141b28", -6, 4, 12, 9, 3);
    el(0, -1, 8.4, 8, "#dbe5f5");
    box("#dbe5f5", -4.6, 4, 9.2, 7, 2);
    el(-3.4, 0, 2.4, 2.8, "#141b28");
    el(3.4, 0, 2.4, 2.8, "#141b28");
    ln("#141b28", 1.2, -1.6, 7, -1.6, 11);
    ln("#141b28", 1.2, 1.6, 7, 1.6, 11);
  },
});

/* ---------- Puppet strings: the thing "pup" hangs on an enemy (m: its id) and throws it at its neighbours ---------- */
const s7foe = (id) => foes.find((e) => e.id == id && !e.dead);
function s7string(k, w, e, d, n, m = 1) {
  if (e.dead || thingsOf(k, "pup").some((t) => t.m == e.id) || !can(k, "pup", 12)) return null;
  if (w.fright) e.weak = 1;
  sfx("rune", { x: e.x });
  return put(k, "pup", { e, m: e.id, d: d * m, left: n, n1: 0, l: Math.min(4.8, 0.3 + n * 0.24 + 0.6) });
}
function s7throw(t, w, m = 1) {
  const e = s7foe(t.m),
    k = t.k,
    f = e && foes.filter((q) => q != e && s7seen(q) && hyp(q.x - e.x, q.y - e.y) < w.reach).sort((a, b) => (a.id == t.last) - (b.id == t.last) || hyp(a.x - e.x, a.y - e.y) - hyp(b.x - e.x, b.y - e.y))[0];
  if (!e) return;
  t.la = t.age;
  t.lx = f ? f.x - e.x : 0;
  t.ly = f ? f.y - e.y : -30;
  const d = t.d * w.arm * m * (1 + (w.clap || 0) * Math.min(8, t.n1++)) * (w.star2 && (e.el || e.k == "boss") ? 1 + w.star2 : 1);
  soon(0.08, () => {
    if (f && !f.dead) {
      t.last = f.id;
      if (w.tangle) vuln(f, "tangle", w.tangle);
      sting(k, f, d, { re: 1, aff: 1 });
      if (w.crowd2) for (const q of within(f.x, f.y, 44)) if (q != f && q != e) sting(k, q, d * w.crowd2);
      puff(f.x, f.y, "#e79ad0", 4, 120);
      if (can(k, "thud", 8)) sfx("boom", { x: f.x, v: 0.4 });
    }
    if (!e.dead) sting(k, e, d * 0.5);
  });
}
spell("puppet", {
  cl: "shadow",
  n: "Puppet strings",
  rn: "Puppet",
  c: "#8a3a78",
  col: "#f0a8dc",
  i: S7I.puppet,
  t: "The first enemy it hits fights for you: strings lift it and throw it at its neighbours, 4 times.",
  tier: 2,
  base: { cnt: 1, mul: 2.3, arm: 0.4, throws: 4, reach: 150, cast2: 1 },
  tree: [
    [
      "Strings",
      ["Strong arms", "Throws do 50% of its damage instead of 40%", { arm: 0.1 }],
      ["Encore", "2 more throws", { throws: 2 }],
      ["Dropped", "When the strings let go, the puppet falls for 80% damage", { drop2: 0.8 }],
      ["Next, please", "If a puppet dies, its strings catch the nearest enemy, up to 4 times per cast", { next2: 4 }],
      ["Puppet master", "The first 3 enemies each shot hits become puppets, not just 1", { cast2: 2 }],
    ],
    [
      "Stage",
      ["Stage fright", "Puppets hit you half as hard", { fright: 1 }],
      ["Tangled", "Enemies hit by a puppet take 10% more damage from everything", { tangle: 0.1 }],
      ["Applause", "Each throw of a puppet is 8% stronger than the last", { clap: 0.08 }],
      ["Into the crowd", "A throw also hurts everyone next to its target for 40%", { crowd2: 0.4 }],
      ["Curtain", "Your cast ends with a heavy curtain falling on the thickest crowd for 120%", { fall2: 1.2 }],
    ],
    [
      "Show",
      ["On cue", "Another spell that touches a puppet makes it strike once more, up to 6 times per cast", { cue: 6 }],
      ["Big names", "Elites and bosses make puppets that hit 50% harder", { star2: 0.5 }],
      ["Prompter", "The shot that gives the cue hits 12% harder", { prompt: 0.12 }],
      ["Longer strings", "Puppets reach half as far again", { reach: 75 }],
      ["Full cast", "Your cast ends with the 6 enemies closest to you all turning on their neighbours", { all2: 6 }],
    ],
  ],
  icons: { arm: S7I.puppet, throws: S7I.puppet, drop2: I.hit, next2: S7I.puppet, cast2: S7I.puppet, fright: I.shield, tangle: I.ring, clap: I.star, crowd2: I.orbs, fall2: S7I.curtain, cue: AI.note, star2: I.crown, prompt: I.arrow, reach: I.line, all2: S7I.puppet },
  show: [
    ["Throw damage", (w, k) => w.arm && power(k) * w.arm, (v) => fmt(v)],
    ["Throws", (w) => w.throws || 0, String],
  ],
  hit(s, w, e) {
    if (e.dead || (s.m.pu || 0) >= w.cast2) return;
    if (s7string(s.k, w, e, s.d, w.throws, s.m.pu ? 0.6 : 1)) s.m.pu = (s.m.pu || 0) + 1;
  },
  death(e, w) {
    if (!w.next2) return;
    const t = thingsOf("puppet", "pup").find((q) => q.m == e.id && q.left > 0);
    if (!t || !can("puppet", "next", w.next2)) return;
    const f = foes.filter((q) => s7seen(q) && q != e).sort(SH.by(e))[0];
    if (f) s7string("puppet", w, f, t.d, Math.max(2, t.left));
    t.left = 0;
  },
  end(w, k) {
    if (w.all2) for (const e of s7row(w.all2)) s7string(k, w, e, power(k), 1);
    const c = w.fall2 && crowd(75);
    if (!c) return;
    put(k, "drape", { x: c.x, y: c.y, l: 0.9 });
    soon(0.35, () => {
      sfx("boom_big", { x: c.x });
      fxQuake(7);
      s7hit(k, c.x, c.y, 78, power(k) * w.fall2);
    });
  },
  things: {
    pup: {
      cap: 12,
      r: 24,
      over: 1,
      hold: 1,
      tick: 0.24,
      ticks: 30,
      touch(t, s, w) {
        if (!w.cue || s.k == t.k || s.sub || !can(t.k, "cue", w.cue)) return;
        if (w.prompt) pump(s, 1 + w.prompt);
        s7throw(t, w);
      },
      pulse(t, w) {
        if (t.left > 0 && s7foe(t.m)) {
          t.left--;
          return s7throw(t, w);
        }
        if (t.dn) return;
        t.dn = 1;
        const e = s7foe(t.m);
        if (w.drop2 && e) (sting(t.k, e, t.d * w.drop2, { re: 1 }), ring(e.x, e.y, 34, "#f0a8dc"));
        t.l = Math.min(t.l, 0.15);
      },
      draw(t) {
        const q = cl((t.age - (t.la ?? -9)) / 0.2, 0, 1),
          z = q < 1 ? Math.sin(q * Math.PI) * 0.8 : 0,
          x = t.x + (t.lx || 0) * z,
          y = t.y + (t.ly || 0) * z,
          top = Math.max(FT - 20, t.y - 190),
          r = 13;
        g.globalAlpha = 0.75 * t.a;
        for (const i of [-1, 0, 1]) ln("#f0a8dc", 1.3, t.x + i * 15, top, x + i * r, y - (i ? 2 : r));
        ln("#2a0c24", 7, t.x - 22, top, t.x + 22, top);
        ln("#c98ab8", 3.4, t.x - 21, top, t.x + 21, top);
        if (!z) return;
        // the thrown body, as a dark double
        g.globalAlpha = 0.85 * t.a;
        el(x, y, r + 3, r + 3, "#f0a8dc");
        el(x, y, r + 1, r + 1, "#2a0c24");
        el(x - 4, y - 2, 2.6, 2.6, "#ffd3f2");
        el(x + 4, y - 2, 2.6, 2.6, "#ffd3f2");
      },
    },
    drape: {
      cap: 1,
      over: 1,
      hold: 1,
      draw(t) {
        const q = cl(t.age / 0.35, 0, 1) ** 2,
          h = 170 * q;
        g.globalAlpha = 0.85 * t.a;
        box("#2a0c24", t.x - 82, t.y + 78 - 170 - 8, 164, h + 8, 6);
        for (let i = 0; i < 8; i++) box(i % 2 ? "#8a2a5a" : "#6a1c46", t.x - 78 + i * 19.6, t.y + 78 - 170, 19, h, 5);
        box("#ffcf7a", t.x - 80, t.y + 78 - 170 + h - 7, 160, 6, 3);
      },
    },
  },
  tail: 0.35,
  art(s, an) {
    // the wooden cross that holds the strings
    g.rotate(T * 5);
    for (const [c, z] of [["#2a0c24", 7], ["#c98ab8", 3.6]]) {
      ln(c, z, -12, 0, 12, 0);
      ln(c, z, 0, -12, 0, 12);
    }
    for (const [x, y] of [[-12, 0], [12, 0], [0, -12], [0, 12]]) el(x, y, 2.6, 2.6, "#ffd3f2");
  },
});

/* ---------- Bone guard: soldiers that march the other way, up the board, one row each enemy turn ---------- */
function s7raise(k, w, x, y, o = {}) {
  y = Math.min(y, K - 70);
  if (thingsOf(k, "bone").some((t) => hyp(t.x - x, t.y - y) < 24) || !can(k, "raise", 8)) return null;
  puff(x, y, "#e8e0c8", 8, 110);
  sfx("rune", { x, v: 0.6 });
  return put(k, "bone", { x, y, d: 1, lv: 0, steps: 3 + (w.long || 0), ...o });
}
// a soldier strikes everyone next to it. f: how hard
function s7slash(t, w, f = 1) {
  if (t.off || !can(t.k, "slash", 40)) return;
  t.sw = t.age;
  s7hit(t.k, t.x, t.y, (w.arc || 34) * (t.kg ? 1.5 : 1), power(t.k) * w.blade * f * t.d * (1 + (w.vet || 0) * Math.min(5, t.lv)));
}
spell("bones", {
  cl: "shadow",
  n: "Bone guard",
  rn: "Bone",
  c: "#8a7f62",
  col: "#f0e6c8",
  i: S7I.bone,
  t: "A bone soldier climbs out where it first hits. Every enemy turn it marches one row up and strikes all it meets.",
  tier: 3,
  base: { cnt: 1, mul: 2.1, blade: 1, arc: 34, men: 1 },
  tree: [
    [
      "Blades",
      ["Sharpened", "Soldiers strike for 120% of its damage instead of 100%", { blade: 0.2 }],
      ["Long blades", "Soldiers reach 30% further", { arc: 10 }],
      ["Shield wall", "Enemies who meet a soldier hit you half as hard", { wall2: 1 }],
      ["Veterans", "Each turn a soldier survives makes it 25% stronger", { vet: 0.25 }],
      ["Charge", "Your cast ends with every soldier charging up one row, striking all the way", { charge2: 1 }],
    ],
    [
      "Ranks",
      ["Recruit", "A second soldier climbs out at the second hit", { men: 1 }],
      ["Tireless", "Soldiers march for 2 more turns", { long: 2 }],
      ["Fallen in", "Every 3rd enemy it or its soldiers kill joins as a soldier", { join: 3 }],
      ["Bodyguard", "Each cast a soldier also stands up in front of you", { guard2: 1 }],
      ["Bone king", "The first soldier of each stage is a king: twice the damage, wider, and it never tires", { king: 1 }],
    ],
    [
      "Drill",
      ["Salute", "Another spell that flies past a soldier makes it strike at once for 40%, once per soldier each cast", { salute: 0.4 }],
      ["Spare bones", "A soldier whose march is over falls apart and throws 5 bones for 25%", { scrap: 0.25 }],
      ["Borrowed blade", "The spell that a soldier salutes hits 12% harder", { lend: 0.12 }],
      ["Double drill", "Each soldier salutes 2 times per cast", { drill: 1 }],
      ["War drums", "Soldiers strike all around them when your cast begins, and again when it ends", { drums: 1 }],
    ],
  ],
  icons: { blade: S7I.bone, arc: SH.I.scythe, wall2: I.shield, vet: I.star, charge2: I.arrow, men: S7I.bone, long: I.glass, join: I.skull, guard2: I.shield, king: I.crown, salute: I.hit, scrap: I.hit, lend: I.arrow, drill: S7I.bone, drums: I.ring },
  show: [
    ["Soldier strike", (w, k) => w.blade && power(k) * w.blade, (v) => fmt(v)],
    ["Marches for", (w) => w.blade && 3 + (w.long || 0), (v) => v + " turns"],
  ],
  start(w, k) {
    if (w.drums) thingsOf(k, "bone").forEach((t, i) => soon(0.1 + i * 0.05, () => s7slash(t, w, 0.6)));
    if (w.guard2) s7raise(k, w, GX + (run.casts % 2 ? 60 : -60), K - 90);
  },
  hit(s, w, e) {
    if ((s.m.bn || 0) >= w.men) return;
    const old = thingsOf(s.k, "bone"),
      kg = w.king && !old.some((t) => t.kg) && run.s7kg != D() ? 1 : 0,
      t = s7raise(s.k, w, e.x, e.y, kg ? { kg, d: 2, steps: 95 } : {});
    if (!t) return;
    if (kg) ((run.s7kg = D()), say("Bone king", e.x, e.y - 34, "#ffe9a8", 20, 1));
    s.m.bn = (s.m.bn || 0) + 1;
  },
  death(e, w, o) {
    if (w.join && o.w == "bones" && (run.s7jn = (run.s7jn || 0) + 1) % w.join == 0) s7raise("bones", w, e.x, e.y);
  },
  march(w, k) {
    // up one row. They strike where they stand, on the way and where they arrive
    const [a, b] = [Y(band(1)[0]), Y(band(2)[0])],
      up = cl(a - b, 60, 130);
    for (const t of thingsOf(k, "bone")) {
      const y = t.y - up;
      s7slash(t, w);
      if (y < FT + 20) {
        t.steps = 1;
        continue;
      }
      t.y0 = t.y;
      t.y = y;
      t.mv = t.age;
      t.lv++;
      s7slash(t, w, 0.6);
      if (w.scrap && t.steps == 1) for (let i = 0; i < 5; i++) sting(k, foes.filter(s7seen).sort(SH.by(t))[i] || { dead: 1 }, power(k) * w.scrap);
    }
  },
  end(w, k) {
    const L = thingsOf(k, "bone");
    if (w.drums) L.forEach((t, i) => soon(0.05 + i * 0.05, () => s7slash(t, w, 0.6)));
    if (!w.charge2 || !L.length) return;
    sfx("launcher");
    L.forEach((t, i) =>
      soon(0.3 + i * 0.05, () => {
        const y = Math.max(FT + 30, t.y - 95);
        cut(k, t.x, t.y, t.x, y, power(k) * w.blade * 0.6 * t.d, { w: 16, quiet: 1 });
        t.y0 = t.y;
        t.y = y;
        t.mv = t.sw = t.age;
      }),
    );
  },
  things: {
    bone: {
      cap: 7,
      r: 22,
      over: 1,
      touch(t, s, w) {
        if (!w.salute || s.k == t.k || s.sub) return;
        if (t.fc != run.casts) ((t.fc = run.casts), (t.n1 = 0));
        if (t.n1++ > (w.drill || 0)) return;
        if (w.lend && !s.one.lend) ((s.one.lend = 1), pump(s, 1 + w.lend));
        s7slash(t, w, w.salute);
      },
      walk(t, e, w) {
        if (w.wall2) e.weak = 1;
        sting(t.k, e, power(t.k) * w.blade * 0.6 * t.d, { aff: 1 });
      },
      draw(t, w) {
        const q = cl((t.age - (t.mv ?? -9)) / 0.35, 0, 1),
          y = t.y0 != null && q < 1 ? t.y0 + (t.y - t.y0) * q : t.y,
          a = cl(1 - (t.age - (t.sw ?? -9)) / 0.25, 0, 1),
          z = (t.kg ? 1.45 : 1) * cl(t.age * 4, 0.2, 1);
        g.translate(t.x, y - (q < 1 ? Math.abs(Math.sin(q * 9)) * 5 : 0));
        if (a) {
          g.globalAlpha = 0.8 * a;
          SH.moon(0, 0, (w.arc || 34) * (t.kg ? 1.5 : 1), -1.57 + (1 - a) * 3, "#fff6da", 0.25);
          g.globalAlpha = t.a;
        }
        g.scale(z, z);
        el(0, 15, 11, 4, "#00000066");
        for (const [c, o] of [["#241c10", 3.4], ["#efe5c9", 0]]) {
          ln(c, 3 + o, -4, 14, -2, 5, 2, 5, 4, 14);
          ln(c, 3 + o, 0, 6, 0, -4);
          ln(c, 2.4 + o, -5, -1, 5, -1);
          ln(c, 2.4 + o, -4, 2.4, 4, 2.4);
          ln(c, 2.6 + o, 5, -1, 11, -6);
          ln(o ? c : "#a9c0d8", 3 + o, 11, -4, 15, -20);
          el(0, -10, 6.4 + o / 2, 6 + o / 2, c);
        }
        el(-2.4, -10, 1.8, 2, "#241c10");
        el(2.4, -10, 1.8, 2, "#241c10");
        if (t.kg) poly("#ffcf5a", -7, -14, -7, -21, -3, -17, 0, -23, 3, -17, 7, -21, 7, -14);
      },
    },
  },
  tail: 0.35,
  art() {
    g.rotate(T * 11);
    for (const [c, z] of [["#241c10", 8.5], ["#efe5c9", 5]]) {
      ln(c, z, -9, 0, 9, 0);
      for (const [x, y] of [[-11, -3], [-11, 3], [11, -3], [11, 3]]) el(x, y, z * 0.62, z * 0.62, c);
    }
  },
});

/* ---------- Black sun: enemies throw shadows away from it, and shadows hurt whoever stands in them ---------- */
// one shadow: from e away from the sun at x, y
const s7shade = (e, x, y, l) => {
  const d = hyp(e.x - x, e.y - y) || 1;
  return [e.x, e.y, e.x + ((e.x - x) / d) * (l + e.r), e.y + ((e.y - y) / d) * (l + e.r)];
};
const s7lit = (x, y, r) => foes.filter((e) => s7seen(e) && hyp(e.x - x, e.y - y) < r).slice(0, 26);
function s7dark(k, w, x, y, d, cd, now, r = w.glow1, len = w.cast1) {
  for (const e of s7lit(x, y, r)) {
    const [a, b, c, f] = s7shade(e, x, y, len);
    let n = 0;
    for (const q of foes)
      if (q != e && !q.dead && !(cd[q.id] > now) && segD(q.x, q.y, a, b, c, f) < q.r + e.r * 0.6) {
        cd[q.id] = now + 0.3;
        if (n++ > 4 || !can(k, "shade", 90)) break;
        if (w.gloom) vuln(q, "gloom", w.gloom);
        sting(k, q, d, { re: 1, aff: 1 });
      }
    if (!n && w.lone && !(cd[e.id] > now) && can(k, "shade", 90)) ((cd[e.id] = now + 0.3), sting(k, e, d * w.lone, { re: 1 }));
  }
}
spell("blacksun", {
  cl: "shadow",
  n: "Black sun",
  rn: "Eclipse",
  c: "#4a2f6e",
  col: "#c08bff",
  i: S7I.sun,
  t: "Every enemy it passes throws a long shadow away from it. Whoever stands in the shadow of another is hurt.",
  tier: 4,
  base: { cnt: 1, mul: 1.7, sz: 1.7, slow: 0.72, glow1: 130, cast1: 80, shade: 0.3, prc: 99 },
  most: 3,
  noRel: [],
  tree: [
    [
      "Shadows",
      ["Long shadows", "Shadows are 40% longer", { cast1: 32 }],
      ["Deep shadows", "Shadows hurt for 38% of its damage instead of 30%", { shade: 0.08 }],
      ["Own shadow", "An enemy whose shadow falls on nobody is hurt by it itself, at 60%", { lone: 0.6 }],
      ["Gloom", "Enemies hurt by a shadow take 10% more damage from everything", { gloom: 0.1 }],
      ["Shadows rise", "When your cast ends the shadow of every enemy it passed stands up and strikes its owner for 80%", { rise3: 0.8 }],
    ],
    [
      "Orbit",
      ["Low sun", "It reaches enemies 25% further away", { glow1: 32 }],
      ["Slow dusk", "It flies slower, so shadows fall more often", { slow: -0.14 }],
      ["Long evening", "+2 bounces", { bnc: 2 }],
      ["Standstill", "At its 3rd bounce it hangs still for a moment and its shadows turn twice as long", { still: 1 }],
      ["Totality", "Once per cast, at its 5th bounce, the whole board goes dark: every enemy throws a shadow, 3 times over", { total: 1 }],
    ],
    [
      "Corona",
      ["Rim of light", "Your other shots close to the black sun hit 15% harder, once per shot", { rim: 0.15 }],
      ["Hidden", "Enemies hurt by a shadow hit you half as hard", { weak: 1 }],
      ["Black flares", "Every 2nd bounce throws a dark flare at 2 enemies for 25%", { flare2: 2 }],
      ["Drawn along", "Your other shots that touch the sun turn to the nearest enemy, once each", { draw2: 1 }],
      ["Two suns", "A second, smaller sun flies the mirrored way at 45%", { two2: 0.45 }],
    ],
  ],
  icons: { cast1: S7I.shade, shade: S7I.shade, lone: S7I.shade, gloom: I.ring, rise3: S7I.shade, glow1: S7I.sun, slow: I.glass, still: S7I.sun, total: S7I.sun, rim: I.sun, flare2: I.fork, draw2: I.eye, two2: S7I.sun },
  show: [
    ["Shadow damage", (w, k) => w.shade && power(k) * w.shade, (v) => fmt(v)],
    ["Shadow length", (w) => w.cast1 || 0, (v) => Math.round(v) + ""],
  ],
  spawn(s, w) {
    const q = w.two2 && twin(s, -Math.PI - Math.atan2(s.vy, s.vx), w.two2, 0.75);
    for (const z of [s, q]) if (z) put(s.k, "umbra", { s: z, x: z.x, y: z.y, r: 260, l: 40, cd: {} });
  },
  bounce(s, w) {
    const n = (s.m.bc = (s.m.bc || 0) + 1),
      k = s.k;
    if (w.still && n == 3) {
      s.m.st = 0.75;
      s.m.v0 = s.v;
      sfx("portal", { x: s.x });
    }
    if (w.flare2 && n % 2 == 0)
      for (const e of foes.filter(s7seen).sort(SH.by(s)).slice(0, w.flare2)) child(s, Math.atan2(e.y - s.y, e.x - s.x), 0.25, { max: 1, life: 2, r: 6 });
    if (w.total && n == 5 && can(k, "total", 1)) {
      put(k, "night", { x: GX, y: GY(), l: 1.3 });
      sfx("rewind");
      fxQuake(8);
      for (let i = 0; i < 3; i++) soon(0.15 + i * 0.35, () => s7dark(k, w, s.x, s.y, s.d * w.shade * 1.2, {}, 0, 9999, w.cast1 * 1.6));
    }
  },
  step(s, w, dt) {
    if (s.m.st > 0) {
      // it hangs in the air: the flight is paid back in place
      s.m.st -= dt;
      s.acc = -s.v * dt;
    }
  },
  hit: () => "pass",
  end(w, k) {
    if (!w.rise3) return;
    const L = foes.filter((e) => !e.dead && e.s7u == run.casts).slice(0, 30);
    if (!L.length) return;
    sfx("portal");
    for (const e of L) {
      put(k, "riser", { x: e.x, y: e.y - e.r, r: e.r, l: 0.6 });
      soon(0.35, () => sting(k, e, power(k) * w.rise3, { re: 1, aff: 1 }));
    }
  },
  things: {
    umbra: {
      cap: 4,
      tick: 0.09,
      ticks: 999,
      pulse(t, w) {
        const s = t.s;
        if (!s) return fade(t);
        const long = s.m.st > 0 ? 2 : 1;
        for (const e of s7lit(s.x, s.y, w.glow1)) e.s7u = run.casts;
        s7dark(t.k, w, s.x, s.y, s.d * w.shade * (1 + s.b * (TUNE.bank + (w.bank || 0))), t.cd, t.age, w.glow1, w.cast1 * long);
        if (w.rim || w.draw2)
          for (const o of shots) {
            if (o.sub || o.k == s.k) continue;
            const d = hyp(o.x - s.x, o.y - s.y);
            if (w.rim && d < 75 && !o.one.rim) ((o.one.rim = 1), pump(o, 1 + w.rim), ring(o.x, o.y, 20, "#c08bff"));
            if (w.draw2 && d < 45 && !o.one.drw && !o.path) {
              const e = nearest(o.x, o.y, null, 500);
              if (e) ((o.one.drw = 1), turnTo(o, e));
            }
          }
      },
      draw(t, w) {
        const s = t.s;
        if (!s) return;
        const len = w.cast1 * (s.m.st > 0 ? 2 : 1);
        for (const e of s7lit(s.x, s.y, w.glow1)) {
          const [a, b, c, d] = s7shade(e, s.x, s.y, len),
            l = hyp(c - a, d - b) || 1,
            nx = (-(d - b) / l) * e.r,
            ny = ((c - a) / l) * e.r;
          g.globalAlpha = 0.8 * t.a;
          poly("#08030f", a + nx, b + ny, c + nx * 1.3, d + ny * 1.3, c - nx * 1.3, d - ny * 1.3, a - nx, b - ny);
          g.globalAlpha = 0.75 * t.a;
          ln("#9a5cf0", 1.6, a + nx, b + ny, c + nx * 1.3, d + ny * 1.3, c - nx * 1.3, d - ny * 1.3, a - nx, b - ny);
        }
        g.globalAlpha = 0.25 * t.a;
        circ(s.x, s.y, w.glow1, "#c08bff", 1.2, [3, 9]);
      },
    },
    night: {
      cap: 1,
      hold: 1,
      draw(t, w) {
        g.globalAlpha = 0.55 * Math.min(1, t.age * 5) * t.a;
        g.fillStyle = "#08030f";
        g.fillRect(0, FT - 60, W, K - FT + 80);
      },
    },
    riser: {
      cap: 30,
      over: 1,
      hold: 1,
      draw(t) {
        const q = cl(t.age / 0.35, 0, 1);
        g.globalAlpha = 0.85 * t.a;
        g.translate(t.x, t.y);
        poly("#9a5cf0", -t.r - 2, 6, -t.r * 0.7, -34 * q - 2, 0, -46 * q - 3, t.r * 0.7, -34 * q - 2, t.r + 2, 6);
        poly("#08030f", -t.r, 6, -t.r * 0.6, -33 * q, 0, -44 * q, t.r * 0.6, -33 * q, t.r, 6);
        el(-4, -30 * q, 2, 2, "#e4c8ff");
        el(4, -30 * q, 2, 2, "#e4c8ff");
      },
    },
  },
  kid: {
    art(s, an) {
      g.rotate(an);
      poly("#9a5cf0", 9, 0, -2, 5, -9, 0, -2, -5);
      poly("#08030f", 6, 0, -1, 3, -6, 0, -1, -3);
    },
  },
  tail: 0,
  art() {
    g.rotate(T * 0.8);
    for (let i = 0; i < 10; i++) {
      g.rotate(TAU / 10);
      poly(i % 2 ? "#c08bff" : "#7a3fd0", 9, -2.6, 15 + (i % 2) * 2.5 + Math.sin(T * 8 + i) * 1.2, 0, 9, 2.6);
    }
    el(0, 0, 10.6, 10.6, "#e4c8ff");
    el(0, 0, 9.4, 9.4, "#08030f");
  },
});

/* ---------- Hungry dark: one "maw" on the board. t.f counts what it has eaten this stage ---------- */
const s7maw = (k) => things.find((t) => t.k == k && t.kind == "maw" && !t.off && !t.pet),
  s7mawR = (t, w) => (w.gape + (w.grow3 || 0) * Math.min(w.full, t.f)) * Math.sqrt(w.size) * (t.pet ? 0.6 : 1);
function s7feed(t, w, n = 1) {
  const a = t.f;
  t.f = Math.min(w.full, t.f + n);
  t.r = s7mawR(t, w);
  t.gl = t.age;
  if (w.burp && Math.floor(a / 10) < Math.floor(t.f / 10)) {
    say("Burp", t.x, t.y - t.r, "#ff8aa8", 22, 1);
    sfx("boom_big", { x: t.x });
    fxWave(t.x, t.y, 190, "#ff5f86", 0.5, 10);
    soon(0.1, () => s7hit(t.k, t.x, t.y, 180, power(t.k) * w.burp));
  }
}
function s7bite(t, w, m = 1) {
  if (t.off || !can(t.k, "bite", 12)) return;
  const k = t.k,
    r = s7mawR(t, w);
  t.bt = t.age;
  sfx("boom", { x: t.x, v: 0.8 });
  const n = s7hit(k, t.x, t.y, r, power(k) * w.bite * m * (1 + (w.fed3 || 0) * t.f) * (t.pet ? 0.5 : 1));
  if (n > 2) fxQuake(4);
  if (w.suck) for (const e of within(t.x, t.y, r + 70)) if (s7soft(e)) ((e.x = e.tx = cl(e.x + cl(t.x - e.x, -w.suck, w.suck), XL + e.r + 4, XR - e.r - 4)));
}
function s7crawl(t, x, y, w, q = 0.5) {
  t.x0 = t.x;
  t.y0 = t.y;
  t.x = x;
  t.y = y;
  t.mv = t.age;
  if (w.trailb) cut(t.k, t.x0, t.y0, x, y, power(t.k) * w.trailb, { w: s7mawR(t, w) * 0.6, quiet: 1 });
  soon(q, () => s7bite(t, w));
}
spell("maw", {
  cl: "shadow",
  n: "Hungry dark",
  rn: "Maw",
  c: "#7a2440",
  col: "#ff7f9c",
  i: S7I.maw,
  t: "A mouth in the ground. It crawls to where this shot ends and bites. Every death on the board makes it grow, all stage long.",
  tier: 4,
  base: { cnt: 1, mul: 2.4, gape: 40, grow3: 2.6, full: 25, bite: 0.7, sz: 1.2 },
  most: 3,
  tree: [
    [
      "Teeth",
      ["Sharp teeth", "It bites for 85% of its damage instead of 70%", { bite: 0.15 }],
      ["Well fed", "Everything it has eaten makes its bite 3% stronger", { fed3: 0.03 }],
      ["Sticky tongue", "It drags enemies close by into its middle", { suck: 26 }],
      ["Chew", "It bites a second time for 50%", { chew: 0.5 }],
      ["Burp", "Each time it has eaten 10, a burp shakes everyone far around it for 250%", { burp: 2.5 }],
    ],
    [
      "Belly",
      ["Big mouth", "It starts 20% wider", { gape: 8 }],
      ["Long crawl", "Enemies it crawls over are hurt for 60%", { trailb: 0.6 }],
      ["Midnight snack", "It bites at each enemy who steps into it, for 60%", { snack: 0.6 }],
      ["Leftovers", "Half of what it has eaten is still there in the next stage", { left2: 1 }],
      ["Bottomless", "It can grow without end, and grows 50% faster", { full: 975, grow3: 1.3 }],
    ],
    [
      "Offerings",
      ["Offering", "Another spell that flies into it feeds it as much as a kill, up to 3 per cast", { offer: 3 }],
      ["Spit", "It spits that spell on: 12% stronger, at an enemy", { spit: 0.12 }],
      ["Hungry eyes", "It also bites once when your cast begins, at 60%", { early3: 0.6 }],
      ["Second helping", "Elites and bosses hurt near it feed it: 1 for each bite", { taste: 1 }],
      ["Litter", "2 small mouths follow it. They share its hunger and bite for half", { litter: 2 }],
    ],
  ],
  icons: { bite: S7I.maw, fed3: I.arrow, suck: I.swirl, chew: S7I.maw, burp: I.sun, gape: S7I.maw, trailb: I.line, snack: S7I.maw, left2: I.moon, full: S7I.maw, offer: I.heart, spit: I.arrow, early3: I.eye, taste: I.crown, litter: S7I.maw },
  show: [
    ["Bite", (w, k) => w.bite && power(k) * w.bite, (v) => fmt(v)],
    ["Grows until", (w) => w.full || 0, (v) => (v > 500 ? "no end" : v + " meals")],
  ],
  start(w, k) {
    let t = s7maw(k);
    if (!t) {
      const c = crowd(70);
      t = put(k, "maw", { x: c ? c.x : GX, y: c ? c.y : K - 250, f: w.left2 ? (run.s7mf || 0) >> 1 : 0 });
      if (!t) return;
      t.r = s7mawR(t, w);
    }
    const n = things.filter((q) => q.k == k && q.kind == "maw" && q.pet && !q.off).length;
    for (let i = n; i < (w.litter || 0); i++) put(k, "maw", { x: cl(t.x + (i % 2 ? 80 : -80), 30, W - 30), y: t.y + 30, f: t.f, pet: i + 1, r: 20 });
    if (w.early3) soon(0.15, () => s7bite(t, w, w.early3));
  },
  death(e, w) {
    const t = s7maw("maw");
    if (!t || !can("maw", "eat", 14)) return;
    s7feed(t, w);
    run.s7mf = t.f;
    for (const q of thingsOf("maw", "maw")) if (q.pet) q.f = t.f;
    beams.push({ p: [e.x, e.y, t.x, t.y], l: 0.25, m: 0.25, w: 3, c: "#ff7f9c" });
  },
  exit(s, w) {
    if (!s.sub && !s.m.cp) ((s7n(s.k, "go").x = s.x), (s7n(s.k, "go").y = s.y));
  },
  end(w, k) {
    const t = s7maw(k),
      c = s7n(k, "go");
    if (!t) return;
    const x = c.x ?? t.x,
      y = c.y ?? t.y,
      best1 = crowd(60),
      ty = y > K - 70 && best1 ? best1 : { x, y }; // a shot that fell past you: it follows its nose
    for (const q of [t, ...thingsOf(k, "maw").filter((z) => z.pet)]) {
      const o = q.pet ? (q.pet % 2 ? -1 : 1) * (s7mawR(t, w) + 26) : 0;
      s7crawl(q, cl(ty.x + o, XL + 24, XR - 24), cl(ty.y + (q.pet ? 24 : 0), FT + 30, K - 60), w);
      if (w.chew) soon(0.85, () => s7bite(q, w, w.chew));
    }
    put(k, "wait", { x, y, l: 0.75 });
    if (w.taste) soon(0.6, () => within(t.x, t.y, s7mawR(t, w)).some((e) => e.el || e.k == "boss") && s7feed(t, w));
  },
  things: {
    wait: { cap: 1, hold: 1, draw() {} },
    maw: {
      cap: 3,
      steps: 95,
      touch(t, s, w) {
        if (!w.offer || t.pet || s.sub || s.k == t.k || !can(t.k, "offer", w.offer)) return;
        s7feed(t, w);
        const e = w.spit && nearest(t.x, t.y, null, 600);
        if (!e || s.path) return;
        pump(s, 1 + w.spit);
        turnTo(s, e);
        sfx("launcher", { x: t.x });
      },
      walk(t, e, w) {
        if (w.snack) (sting(t.k, e, power(t.k) * w.snack * (t.pet ? 0.5 : 1), { aff: 1 }), (t.bt = t.age));
      },
      draw(t, w) {
        const q = cl((t.age - (t.mv ?? -9)) / 0.45, 0, 1),
          x = q < 1 ? t.x0 + (t.x - t.x0) * q : t.x,
          y = q < 1 ? t.y0 + (t.y - t.y0) * q : t.y,
          b = (t.age - (t.bt ?? -9)) / 0.35,
          open1 = b < 1 ? Math.abs(1 - b * 2) : 0.55 + 0.07 * Math.sin(T * 2.4),
          r = s7mawR(t, w) * (1 + 0.12 * cl(1 - (t.age - (t.gl ?? -9)) * 4, 0, 1)),
          n = 9;
        g.translate(x, y);
        g.globalAlpha = 0.8 * t.a;
        el(0, 0, r + 4, r * 0.8 + 4, "#ff7f9c");
        g.globalAlpha = t.a;
        el(0, 0, r + 2, r * 0.8 + 2, "#2a0713");
        el(0, 0, r * 0.94, r * 0.76 * open1 + 1, "#0a0105");
        el(0, r * 0.2 * open1, r * 0.4, r * 0.3 * open1, "#7a1c38");
        // teeth stand on the rim and close when it bites
        for (let i = 0; i < n; i++)
          for (const v of [-1, 1]) {
            const u = ((i + 0.5) / n) * 2 - 1,
              X = u * r * 0.86,
              Y_ = v * r * 0.76 * open1 * Math.sqrt(Math.max(0, 1 - u * u * 0.8)),
              z = r * 0.1;
            poly("#ffe9ee", X - z, Y_, X + z, Y_, X, Y_ - v * r * (0.24 + 0.05 * (i % 2)));
          }
      },
    },
  },
  tail: 0.4,
  art(s, an) {
    // a small mouth that snaps as it flies
    g.rotate(an);
    const a = 0.35 + 0.3 * Math.sin(T * 18);
    for (const v of [-1, 1]) {
      g.save();
      g.rotate(v * a);
      g.fillStyle = "#2a0713";
      g.beginPath();
      g.arc(0, 0, 12, v > 0 ? 0 : Math.PI, v > 0 ? Math.PI : TAU);
      g.fill();
      g.fillStyle = "#e0506f";
      g.beginPath();
      g.arc(0, 0, 10, v > 0 ? 0 : Math.PI, v > 0 ? Math.PI : TAU);
      g.fill();
      for (let i = 0; i < 3; i++) poly("#fff", 1 + i * 3, 0, 4 + i * 3, 0, 2.5 + i * 3, -v * 4);
      g.restore();
    }
    el(-3, -6, 2, 2, "#fff");
  },
});

/* ================================================ Wild ================================================
   The fourth branch of all arcane and shadow spells: five steps that change how a spell behaves.
   s7wild(id, icons, steps, hooks) adds the branch and hangs its hooks behind the ones the spell has. */
function s7wild(id, icons, steps, hooks = {}) {
  const z = SPELLS[id],
    mix = (o, h) => {
      for (const n in h) {
        const a = o[n],
          b = h[n];
        if (typeof b == "function")
          o[n] = !a
            ? b
            : n == "power"
              ? (...q) => (a(...q) ?? 1) * (b(...q) ?? 1)
              : n == "exit"
                ? (...q) => a(...q) || b(...q)
                : (...q) => {
                    const x = a(...q);
                    return b(...q) ?? x;
                  };
        else if (b && typeof b == "object") mix((o[n] ??= {}), b);
        else o[n] = b;
      }
    };
  z.tree.push(["Wild", ...steps]);
  Object.assign((NODE_ICON[id] ??= {}), icons);
  mix(z, hooks);
}
const s7turn = (s, far = 700) => {
    const e = nearest(s.x, s.y, null, far);
    if (e) turnTo(s, e);
    return e;
  },
  s7slide = (e, x, px) => {
    if (s7soft(e)) e.x = e.tx = cl(e.x + cl(x - e.x, -px, px), XL + e.r + 4, XR - e.r - 4);
  },
  // the next enemy turn does nothing to it, never twice in a row
  s7hold = (e) => {
    if (!s7soft(e) || run.casts - e.hz < 2) return 0;
    e.rsh = e.hz = run.casts;
    return 1;
  };

/* ---------- Star darts ---------- */
s7wild(
  "darts",
  { stick: I.lock, blinkd: I.swirl, stones7: AI.stars, breath: I.glass, shower: AI.stars },
  [
    ["Stuck", "A spent dart stays stuck in the air. When your cast ends it leaps at the nearest enemy for 30%", { stick: 0.3 }],
    ["Blink", "After a kill a dart vanishes and appears beside the next enemy, 2 times per dart", { blinkd: 2 }],
    ["Stepping stars", "Every 2nd bounce leaves a star. A dart that flies through one gets stronger, as if it had bounced", { stones7: 1 }],
    ["Held breath", "At its 4th bounce a dart hangs still, then shoots off at the nearest enemy, twice as fast", { breath: 1 }],
    ["Meteor shower", "Once per cast, after 14 bounces, the sky opens and 12 darts rain down the board for 40%", { shower: 0.4 }],
  ],
  {
    bounce(s, w) {
      if (w.stones7 && cs.dn % 2 == 0) put("darts", "stone7", { x: s.x, y: s.y, by: s });
      if (w.breath && s.m.pn == 4) s.m.br = 0.3;
      if (w.shower && cs.dn >= 14 && can("darts", "shower", 1)) {
        sfx("prism");
        for (let i = 0; i < 12; i++) soon(0.1 + i * 0.06, () => child({ k: "darts", x: XL + 20 + ((i * 137) % (XR - XL - 40)), y: FT + 10, d: power("darts") }, Math.PI / 2 + (i % 3 - 1) * 0.12, w.shower, { max: 3, life: 4, r: 6, v: 1.3 }));
      }
    },
    step(s, w, dt) {
      if (!(s.m.br > 0)) return;
      s.acc = -s.v * dt;
      if ((s.m.br -= dt) <= 0) (s7turn(s, 900), swift(s, 2), ring(s.x, s.y, 26, "#5ff5e0"));
    },
    hit(s, w, e) {
      if (!w.blinkd || !e.dead || (s.m.bl || 0) >= w.blinkd) return;
      const f = nearest(e.x, e.y, e, 600);
      if (!f) return;
      s.m.bl = (s.m.bl || 0) + 1;
      ring(s.x, s.y, 20, "#5ff5e0");
      s.x = cl(f.x + (f.x > GX ? -1 : 1) * (f.r + 16), XL + 10, XR - 10);
      s.y = f.y + 14;
      s.tr = [];
      s.wall = s.bmp = null;
      turnTo(s, f);
      ring(s.x, s.y, 20, "#5ff5e0");
    },
    exit(s, w, why) {
      if (w.stick && why != "out") put("darts", "stuck7", { x: s.x, y: s.y, d: s.d * w.stick * (1 + w.sharp * (s.m.up || 0)), an: Math.atan2(s.vy, s.vx) });
    },
    things: {
      stuck7: {
        cap: 10,
        end(t) {
          const e = nearest(t.x, t.y, null, 900);
          fade(t);
          if (!e) return;
          s7flash(t.x, t.y, e.x, e.y, 4, "#5ff5e0", 0.2);
          sting(t.k, e, t.d, { re: 1, aff: 1 });
        },
        draw(t) {
          g.translate(t.x, t.y);
          g.rotate(t.an + Math.sin(T * 30 + t.id) * 0.06);
          poly("#0d5f5a", 14, 0, -11, 7, -5, 0, -11, -7);
          poly("#5ff5e0", 11, 0, -8, 4.6, -3, 0, -8, -4.6);
        },
      },
      stone7: {
        cap: 8,
        r: 13,
        touch(t, s, w) {
          if (s.k != "darts" || s.sub) return;
          dartStep(s, w, 1);
          fade(t);
          sfx("crystal", { x: t.x });
        },
        draw(t) {
          g.translate(t.x, t.y);
          g.rotate(T + t.id);
          poly("#5ff5e0", ...starPts(4, 8, 2.4));
        },
      },
    },
  },
);

/* ---------- Tether ---------- */
s7wild(
  "tether",
  { spk7: I.bolt, trip7: I.line, yoyo: I.loop, web7: AI.tether, cradle: I.gate },
  [
    ["Tripwire", "When it goes out, the thread stays where it was for one enemy turn and cuts who steps over it for 60%", { trip7: 0.6 }],
    ["Live wire", "Each bounce of an orb sends lightning from it at an enemy for 20%", { spk7: 0.2 }],
    ["Yo-yo", "An orb that falls past you is pulled back up to the other one, once each", { yoyo: 1 }],
    ["Web", "Every 2nd bounce leaves a thread between the orbs that cuts for 12% until the cast ends", { web7: 0.12 }],
    ["Cat's cradle", "Your cast ends with threads joining 7 enemies into one net that pulls tight for 90%", { cradle: 0.9 }],
  ],
  {
    bounce(s, w) {
      if (w.spk7 && can("tether", "spk", 10)) bolt(s.x, s.y, 1, s.d * w.spk7, 200, null, "tether");
      if (!w.web7 || (s.m.wb = (s.m.wb || 0) + 1) % 2) return;
      const t = thingsOf("tether", "thread").find((q) => (q.p == s || q.q == s) && q.on);
      if (t) put("tether", "web7", { x: t.x, y: t.y, x2: t.x2, y2: t.y2, d: s.d * w.web7 });
    },
    exit(s, w, why) {
      const t = thingsOf("tether", "thread").find((q) => q.p == s || q.q == s);
      if (!t) return;
      const o = t.p == s ? t.q : t.p;
      if (w.yoyo && why == "out" && !s.m.yy && !o.dead) {
        s.m.yy = 1;
        s.y = K - 8;
        s.b = Math.max(0, s.b - 2);
        s.tr = [];
        turnTo(s, o);
        ring(s.x, K, 24, "#c79bff");
        return true;
      }
      if (w.trip7 && o.dead && can("tether", "trip", 3)) {
        const c = cl(140 / (hyp(t.x2 - t.x, t.y2 - t.y) || 1), 0, 1);
        put("tether", "trip7", { x: t.x, y: Math.min(t.y, K - 70), x2: t.x + (t.x2 - t.x) * Math.max(c, 0.99), y2: Math.min(t.y2, K - 70), d: s.d * w.trip7, steps: 1 });
      }
    },
    end(w, k) {
      const L = w.cradle ? s7row(7).sort((a, b) => a.x - b.x) : [];
      if (L.length < 2) return;
      sfx("prism");
      for (let i = 0; i < L.length; i++)
        soon(0.08 + i * 0.05, () => {
          const a = L[i],
            b = L[(i + 3) % L.length] == a ? L[(i + 1) % L.length] : L[(i + 3) % L.length];
          cut(k, a.x, a.y, b.x, b.y, (power(k) * w.cradle) / 2, { w: 6, c: "#e6d8ff" });
        });
    },
    things: {
      web7: {
        cap: 5,
        r: 5,
        tick: 0.4,
        ticks: 8,
        foe: (t, e) => sting(t.k, e, t.d),
        draw(t) {
          g.globalAlpha = 0.7 * t.a;
          ln("#5a33a8", 4, t.x, t.y, t.x2, t.y2);
          ln("#e6d8ff", 1.3, t.x, t.y, t.x2, t.y2);
        },
      },
      trip7: {
        cap: 3,
        r: 5,
        steps: 1,
        walk: (t, e) => sting(t.k, e, t.d, { aff: 1 }),
        draw(t) {
          g.globalAlpha = 0.8 * t.a;
          ln("#7a4ad0", 3, t.x, t.y, t.x2, t.y2);
          for (const [x, y] of [[t.x, t.y], [t.x2, t.y2]]) el(x, y, 4, 4, "#e6d8ff");
        },
      },
    },
  },
);

/* ---------- Echo. s7past: where the lead shot of the cast before flew. It is fine to lose it when the game closes ---------- */
let s7past = null;
s7wild(
  "echo",
  { frames: AI.echo, runon: I.arrow, call7: I.ring, memo: I.glass, loop7: I.loop },
  [
    ["Run on", "At the end of its path the echo does not stop: it bounces on by itself at 35%", { runon: 0.35 }],
    ["Freeze frames", "It leaves 4 still pictures of itself along the way. They burst at the end of the cast for 15%", { frames: 0.15 }],
    ["Call out", "An enemy killed by the echo cries out: 30% to everyone close by, up to 6 times", { call7: 0.3 }],
    ["Memory", "It also flies the path of your last cast once more, for 30%", { memo: 0.3 }],
    ["Time loop", "The echo is caught in time: it flies the whole path 3 more times, each faster, for 30%", { loop7: 0.3 }],
  ],
  {
    start(w) {
      const p = w.memo && s7past;
      if (p?.length > 60 && p.k0 == K + "," + FT)
        soon(0.3, () => {
          const s = shot("echo", 0, power("echo") * w.memo, { x: p[0], y: p[1], path: [...p], max: 60, rs: 0.8 });
          if (s) s.m.f = 1;
        });
    },
    hit(s, w) {
      if (w.frames && !s.m.f && !s.m.mir && !s.m.back && s.m.n % 2 && (s.m.fr = (s.m.fr || 0) + 1) < 5) put("echo", "frame7", { x: s.x, y: s.y, d: s.d * w.frames });
    },
    kill(e, w) {
      if (w.call7 && can("echo", "call", 6)) arWave("echo", e.x, e.y, 70, power("echo") * w.call7, "#9fd0ff");
    },
    exit(s, w) {
      if (s.m.f || s.m.mir || s.m.back || !s.path || s.m.lp) return;
      if (w.loop7 && s.path.length > 60 && can("echo", "loop", 1))
        for (let i = 1; i < 4; i++)
          soon(i * 0.35, () => {
            const q = shot("echo", 0, s.d * w.loop7, { x: s.path[0], y: s.path[1], path: s.path, max: 60, rs: 0.7 });
            if (q) (swift(q, 1 + i * 0.3), (q.m.f = q.m.lp = 1));
          });
      if (w.runon && s.y < K - 10 && can("echo", "runon", 3)) {
        const q = shot("echo", Math.atan2(s.vy, s.vx), s.d * w.runon, { x: s.x, y: s.y, rs: 0.8 });
        if (q) q.m.f = 1;
      }
    },
    end(w) {
      for (const t of thingsOf("echo", "frame7")) {
        fade(t);
        soon(0.1, () => arWave("echo", t.x, t.y, 48, t.d, "#dbeeff"));
      }
      s7past = cs.path?.length < 4500 ? [...cs.path] : null;
      if (s7past) s7past.k0 = K + "," + FT;
    },
    things: {
      frame7: {
        cap: 8,
        draw(t) {
          g.globalAlpha = 0.5 * t.a;
          circ(t.x, t.y, 12, "#9fd0ff", 2);
          circ(t.x, t.y, 7, "#dbeeff", 1.5);
          el(t.x, t.y, 3, 3, "#dbeeff");
        },
      },
    },
  },
);

/* ---------- Runeball ---------- */
s7wild(
  "pinball",
  { unspent: I.bolt, plate7: AI.rune, runes7: I.fork, ghost7: I.arrow, tilt7: I.swirl },
  [
    ["Never wasted", "A ball that is lost with runes still lit sends each one as lightning at an enemy, 15% per rune", { unspent: 0.15 }],
    ["Rune plates", "The first 3 enemies it hits leave a rune on the ground. Flying over one lights a rune", { plate7: 3 }],
    ["Unstoppable", "Fully lit, it breaks straight through whoever it hits", { ghost7: 1 }],
    ["Side shots", "Each obstacle it hits also throws 2 small runes to the sides for 15%, up to 8 per cast", { runes7: 0.15 }],
    ["Tilt", "Once per cast, when it is fully lit, the whole board tilts: everyone slides to one side and takes 90%", { tilt7: 0.9 }],
  ],
  {
    bounce(s, w, b) {
      if (w.runes7 && b.t != "edge" && b.t != "foe" && can("pinball", "side", 4)) {
        const a = Math.atan2(s.vy, s.vx);
        for (const q of [-1.57, 1.57]) child(s, a + q, w.runes7, { max: 1, life: 2 });
      }
      if (w.tilt7 && (s.m.c || 0) >= w.hold && can("pinball", "tilt", 1)) {
        const to = s.x < GX ? XR : XL;
        say("Tilt", GX, cl(s.y, cam + 150, cam + H - 200), "#ffe07a", 30, 1);
        sfx("boom_big");
        fxQuake(12);
        for (const e of [...foes]) {
          if (e.dead) continue;
          s7slide(e, to, 34);
          sting("pinball", e, s.d * w.tilt7, { re: 1, aff: 1 });
        }
      }
    },
    power(s, w) {
      s.m.gh = w.ghost7 && (s.m.c || 0) >= w.hold ? 1 : 0;
    },
    hit(s, w, e) {
      if (w.plate7 && !s.m.cp && (s.m.pt = (s.m.pt || 0) + 1) <= w.plate7) put("pinball", "plate7", { x: e.x, y: e.y });
      if (s.m.gh) return "pass";
    },
    exit(s, w) {
      const c = s.m.c || 0;
      if (w.unspent && c) for (const e of s7row(c)) (s7flash(s.x, Math.min(s.y, K), e.x, e.y, 4, "#8fb4ff", 0.25), sting("pinball", e, s.d * w.unspent, { re: 1 }));
      s.m.c = 0;
    },
    things: {
      plate7: {
        cap: 6,
        r: 16,
        touch(t, s, w) {
          if (t.age < 0.25) return void delete s.one["t" + t.id];
          if (s.k != "pinball" || s.sub) return;
          charge(s, w);
          t.pl = t.age;
          sfx("gate", { x: t.x });
        },
        draw(t) {
          const f = cl(1 - (t.age - (t.pl ?? -9)) * 3, 0, 1);
          g.globalAlpha = (0.5 + 0.5 * f) * t.a;
          circ(t.x, t.y, 15, "#8fb4ff", 1.8);
          poly(f ? "#ffe07a" : "#8fb4ff", t.x, t.y - 8, t.x + 6, t.y, t.x, t.y + 8, t.x - 6, t.y);
        },
      },
    },
  },
);

/* ---------- Constellation ---------- */
s7wild(
  "constellation",
  { live7: I.line, hunts7: I.eye, tri7: AI.figure, guest: I.star, comet7: I.flame },
  [
    ["Quick light", "The first 5 lines already flash while it flies, for 15%", { live7: 0.15 }],
    ["Star gazer", "From its 3rd star on, it turns to an enemy at each bounce", { hunts7: 1 }],
    ["Guest stars", "The first 4 enemies hit by the figure's ball get a star of their own", { guest: 4 }],
    ["Triangles", "Every 3 stars in a row close a triangle at once: 12% to everyone inside", { tri7: 0.12 }],
    ["Comet", "When the figure is done a comet races along all its lines for 15% and bursts at the last star", { comet7: 0.15 }],
  ],
  {
    bounce(s, w) {
      const L = thingsOf(s.k, "star").filter((t) => t.of == s.id),
        n = L.length,
        [a, b, c] = L.slice(-3);
      if (w.live7 && n > 1 && can(s.k, "live", 5)) cut(s.k, L[n - 2].x, L[n - 2].y, L[n - 1].x, L[n - 1].y, s.d * w.live7, { c: "#ffe9a8" });
      if (w.tri7 && n > 2 && n % 2 && can(s.k, "tri", 6)) {
        const p = [a.x, a.y, b.x, b.y, c.x, c.y];
        put(s.k, "sky", { x: a.x, y: a.y, p, r: 900, l: 0.4 });
        for (const e of [...foes]) if (!e.dead && inFig(p, e.x, e.y)) sting(s.k, e, s.d * w.tri7, { re: 1, aff: 1 });
      }
      if (w.hunts7 && n > 2) s7turn(s);
    },
    hit(s, w, e) {
      if (w.guest && can(s.k, "guest", w.guest)) put(s.k, "star", { x: e.x, y: e.y, of: s.id, by: s });
    },
    exit(s, w) {
      if (!w.comet7 || !can(s.k, "comet", 1)) return;
      const L = thingsOf(s.k, "star").filter((t) => t.of == -1).slice(0, 14).map((t) => [t.x, t.y]);
      L.slice(1).forEach(([x, y], i) =>
        soon(0.9 + i * 0.08, () => {
          const [a, b] = L[i];
          cut(s.k, a, b, x, y, s.d * w.comet7, { w: 9, c: "#ffb52e" });
          if (i == L.length - 2) blast(s.k, x, y, s.d * w.comet7 * 2, 80, { big: 1, aff: 1 });
        }),
      );
    },
  },
);

/* ---------- Quicksilver ---------- */
s7wild(
  "silver",
  { hopd: I.arrow, arc7: I.bolt, ripple7: I.ring, bud: S7I.drops, sea: I.swirl },
  [
    ["Skipping stone", "A drop that falls past you skips back up once", { hopd: 1 }],
    ["Ripples", "Where a drop comes to rest it sends out a ring for 12%", { ripple7: 0.12 }],
    ["Sparks", "Drops that pass close to each other join with a flash that cuts for 25%, up to 10 times", { arc7: 0.25 }],
    ["Budding", "A drop that kills splits once more, even past the limit, up to 5 times per cast", { bud: 5 }],
    ["Silver tide", "With 5 drops or more, the burst sends a wave from you up the whole board: 35%, and it carries enemies back", { sea: 0.35 }],
  ],
  {
    exit(s, w, why) {
      if (s.m.whole) return;
      if (w.ripple7 && can("silver", "rip", 10)) (ring(s.x, Math.min(s.y, K - 16), 50, "#dfeaff"), s7hit("silver", s.x, Math.min(s.y, K - 16), 50, s.d * w.ripple7));
      if (!w.hopd || why != "out" || s.m.hp) return;
      s.m.hp = 1;
      const t = thingsOf("silver", "pool").pop();
      if (t) fade(t);
      s.y = K - 8;
      s.vy = -Math.abs(s.vy);
      s.b = Math.max(0, s.b - 2);
      return true;
    },
    step(s, w) {
      if (!w.arc7) return;
      for (const o of shots)
        if (o.k == s.k && o.id > s.id && !o.sub && !s.one["a" + o.id] && hyp(o.x - s.x, o.y - s.y) < 95 && hyp(o.x - s.x, o.y - s.y) > 30) {
          s.one["a" + o.id] = 1;
          if (can("silver", "arc", 10)) cut("silver", s.x, s.y, o.x, o.y, s.d * w.arc7, { w: 6, c: "#dfeaff" });
        }
    },
    kill(e, w, s) {
      if (w.bud && s && !s.sub && !s.m.whole && can("silver", "bud", w.bud)) twin(s, Math.atan2(s.vy, s.vx) + 0.6, 0.7, 0.9);
    },
    end(w) {
      if (!w.sea || thingsOf("silver", "pool").length < 5) return;
      put("silver", "sea7", { x: GX, y: K, l: 1.3 });
      soon(0.35, () => sfx("wet"));
      for (const e of foes)
        if (!e.dead)
          soon(0.35 + 0.8 * ((K - e.y) / (K - FT)), () => {
            sting("silver", e, power("silver") * w.sea, { re: 1, aff: 1 });
            push(e, 24);
          });
    },
    things: {
      sea7: {
        cap: 1,
        hold: 1,
        draw(t) {
          const y = K + 10 + (FT - K) * cl((t.age - 0.35) / 0.8, 0, 1);
          if (t.age < 0.3) return;
          for (let i = 0; i < 2; i++) {
            g.globalAlpha = (i ? 0.95 : 0.4) * t.a;
            wave(14, (q) => [q * W, y + i * 0 + Math.sin(q * 16 + T * 9) * 7 + (i ? 0 : 9)]);
            stroke(i ? "#f2f6ff" : "#6f95e8", i ? 4 : 16);
          }
        },
      },
    },
  },
);

/* ---------- Wall eyes ---------- */
s7wild(
  "eyes",
  { guard7: I.shield, rove: S7I.eye, spread7: I.fork, lids: I.moon, third: S7I.eye },
  [
    ["On watch", "Eyes also fire when an enemy steps across their line, once per turn, for 60%", { guard7: 0.6 }],
    ["Roving", "After each cast every eye slides along its wall to face the nearest enemy", { rove: 1 }],
    ["Pass it on", "Each beam wakes the next eye along the wall at half strength, up to 6 per cast", { spread7: 0.5 }],
    ["Last look", "An eye that closes for good fires twice", { lids: 1 }],
    ["Third eye", "Once per cast, after 5 beams, a great eye opens in the middle and turns a beam all around for 80%", { third: 0.8 }],
  ],
  {
    bounce(s, w) {
      if (!w.third || s7n("eyes", "st").b < 5 || !can("eyes", "third", 1)) return;
      const x = GX,
        y = cl(s.y, FT + 120, K - 220);
      put("eyes", "great7", { x, y, l: 1.4 });
      sfx("portal");
      for (let i = 0; i < 9; i++)
        soon(0.3 + i * 0.09, () => {
          const a = (i / 9) * TAU;
          cut("eyes", x, y, x + Math.cos(a) * 300, y + Math.sin(a) * 300, power("eyes") * w.third, { w: 9, c: "#7ff0ff" });
        });
    },
    march(w) {
      for (const t of thingsOf("eyes", "eye")) {
        if (w.lids && t.steps == 1) (s7stare(t, w), s7stare(t, w));
        if (!w.rove || t.up) continue;
        const e = foes.filter(s7seen).sort((a, b) => Math.abs(a.y - t.y) - Math.abs(b.y - t.y))[0];
        if (e) t.y = t.y2 = cl(e.ty ?? e.y, FT + 12, K - 30);
      }
    },
    things: {
      eye: {
        walk(t, e, w) {
          if (!w.guard7 || t.up || t.wk == run.casts) return;
          t.wk = run.casts;
          s7stare(t, w, w.guard7);
        },
      },
      great7: {
        cap: 1,
        hold: 1,
        draw(t) {
          const q = cl(t.age * 4, 0, 1),
            a = (cl((t.age - 0.3) / 0.8, 0, 1)) * TAU;
          g.translate(t.x, t.y);
          el(0, 0, 50, 32 * q + 1, "#06222b");
          el(0, 0, 46, 28 * q + 1, "#d8fbff");
          el(Math.cos(a) * 14, Math.sin(a) * 8 * q, 17, 17 * q, "#1f8fa6");
          el(Math.cos(a) * 18, Math.sin(a) * 10 * q, 8, 9 * q, "#02141a");
        },
      },
    },
  },
);

/* ---------- Unseen giant ---------- */
s7wild(
  "giant",
  { pit7: S7I.foot, stamp7: S7I.quake, seek7: I.eye, bould: I.orbs, sit: S7I.quake },
  [
    ["Pitfalls", "Enemies who step into a footprint stumble and take 35%", { pit7: 0.35 }],
    ["Boulder", "It picks up a boulder and throws it at the farthest crowd for 60%", { bould: 0.6 }],
    ["Curious", "After its walk it takes 3 more steps, onto the enemies closest to you", { seek7: 3 }],
    ["Stumble", "Where its way bounces it stumbles: that step is half as wide again and shoves enemies back", { stamp7: 1 }],
    ["Take a seat", "Your cast ends with the giant sitting down on the thickest crowd for 90%, wider than any foot", { sit: 0.9 }],
  ],
  {
    launch(q, w) {
      if (q.i) return;
      const P = w.stamp7 ? s7way(q.a, q.x, q.y, w.max, 12, 300) : [];
      let n = 0;
      P.forEach(([x, y, b], i) => {
        if (i && b > P[i - 1][2] && n < 5)
          soon(0.2 + (i * 12 * w.stepT) / w.pace, () => {
            s7stomp(q.k, w, x, y, q.d * 0.4, w.foot * 1.5, 0, { big: 1 });
            for (const e of within(x, y, w.foot * 1.5)) push(e, 30);
          }, n++);
      });
      if (w.bould) {
        const L = foes.filter(s7seen).sort((a, b) => a.y - b.y)[0];
        if (L)
          soon(0.3, () => {
            put(q.k, "rock7", { x: q.x, y: q.y, x2: L.x, y2: L.y, l: 0.65 });
            soon(0.55, () => (s7hit(q.k, L.x, L.y, 62, q.d * w.bould), sfx("boom_big", { x: L.x }), fxQuake(6), puff(L.x, L.y, "#a99ac9", 14, 200)));
          });
      }
      if (w.seek7) soon(2.1, () => s7row(w.seek7).forEach((e, i) => soon(i * w.stepT, () => s7stomp(q.k, w, e.x, e.y, q.d, w.foot, -1.57, { f: i % 2 ? 1 : -1 }))));
    },
    end(w, k) {
      const c = w.sit && crowd(90);
      if (!c) return;
      put(k, "drop", { x: c.x, y: c.y });
      soon(0.34, () => s7stomp(k, w, c.x, c.y, power(k) * w.sit, 92, -1.57, { big: 1 }));
    },
    things: {
      print: {
        steps: 1,
        walk(t, e, w) {
          if (w.pit7) sting(t.k, e, power(t.k) * w.pit7, { aff: 1 });
        },
      },
      rock7: {
        cap: 2,
        over: 1,
        r: 1,
        draw(t) {
          const q = cl(t.age / 0.55, 0, 1),
            z = 1 + Math.sin(q * Math.PI) * 1.1;
          g.translate(t.x + (t.x2 - t.x) * q, t.y + (t.y2 - t.y) * q - Math.sin(q * Math.PI) * 60);
          g.rotate(t.age * 7);
          g.scale(z, z);
          poly("#2a2140", 18, 2, 10, 15, -7, 16, -17, 5, -14, -10, 0, -17, 14, -11);
          poly("#8f7fb8", 14, 1, 8, 11, -6, 12, -13, 4, -11, -8, 0, -13, 11, -8);
          poly("#c9b9ee", 4, -3, 0, -11, 9, -7);
        },
      },
    },
  },
);

/* ---------- Great clock ---------- */
s7wild(
  "clock",
  { six7: I.eye, pend: I.line, borrow: I.glass, ball12: S7I.clock, stopall: I.glass },
  [
    ["Half past", "At 6 o'clock all your shots in flight turn to their nearest enemy", { six7: 1 }],
    ["Pendulum", "Each cast begins with a pendulum swinging over the rows closest to you for 50%", { pend: 0.5 }],
    ["Footsteps", "Every 4th step an enemy takes moves the clock 1 hour on", { borrow: 4 }],
    ["New day", "At twelve a fresh cog drops out of the clock and bounces on at 45%", { ball12: 0.45 }],
    ["Time stands still", "Every 2nd twelve of a stage, the whole board misses its next step. Never twice in a row", { stopall: 1 }],
  ],
  {
    start(w, k) {
      if (!w.pend) return;
      put(k, "pend7", { x: GX, y: K - 360, l: 0.8 });
      for (let i = 0; i < 5; i++)
        soon(0.12 + i * 0.1, () => {
          const a = Math.PI / 2 + (run.casts % 2 ? 1 : -1) * (0.62 - i * 0.31);
          s7hit(k, GX + Math.cos(a) * 270, K - 360 + Math.sin(a) * 270, 38, power(k) * w.pend);
        });
    },
    bounce(s, w) {
      const t = s7face("clock");
      if (!t) return;
      const h = t.h,
        a = t.sn ?? h - 1;
      t.sn = h;
      const at = (n) => Math.floor((h - n) / 12) > Math.floor((a - n) / 12);
      if (w.six7 && at(6) && can("clock", "six", 2)) for (const q of shots) if (!q.sub && !q.path) (s7turn(q), ring(q.x, q.y, 22, "#ffd98a"));
      if (!at(0)) return;
      if (w.ball12 && can("clock", "ball", 2)) {
        const e = nearest(t.x, t.y, null, 700),
          q = shot("clock", e ? Math.atan2(e.y - t.y, e.x - t.x) : 1, power("clock") * w.ball12, { x: t.x, y: t.y, rs: 0.8 });
        if (q) q.m.nb = 1;
      }
      if (w.stopall && Math.floor(h / 12) % 2 == 0 && can("clock", "stop", 1)) {
        let n = 0;
        for (const e of foes) n += s7hold(e);
        if (n) (say("Time stands still", GX, cl(t.y + 60, cam + 210, cam + H - 150), "#fff3c4", 26, 1.4), fxWave(t.x, t.y, 500, "#fff3c4", 0.9, 14));
      }
    },
    march(w, k) {
      if (!w.borrow) return;
      const t = s7face(k);
      if (!t) return;
      t.fs = (t.fs || 0) + foes.filter((e) => s7soft(e) && !e.frz && e.rsh != run.casts).length;
      const n = Math.min(4, Math.floor(t.fs / w.borrow));
      t.fs %= w.borrow;
      if (n) s7tick(k, w, n);
    },
    things: {
      pend7: {
        cap: 1,
        over: 1,
        draw(t) {
          const q = cl((t.age - 0.08) / 0.5, 0, 1),
            a = Math.PI / 2 + (run.casts % 2 ? 1 : -1) * (0.62 - q * 1.24);
          const x = t.x + Math.cos(a) * 270,
            y = t.y + Math.sin(a) * 270;
          ln("#6e5218", 4, t.x, t.y, x, y);
          el(x, y, 34, 34, "#3e2c0c");
          el(x, y, 30, 30, "#e0ad4a");
          el(x - 8, y - 9, 11, 8, "#fff3c4");
        },
      },
    },
  },
);

/* ---------- Looking glass ---------- */
s7wild(
  "mirror",
  { aimc: I.eye, crack: I.zig, rethrow: I.loop, wave7: S7I.glass, duel2: S7I.beam },
  [
    ["Knows better", "The reflection does not copy your aim: its copies fly straight at the nearest enemies", { aimc: 1 }],
    ["Cracks", "From its 2nd bounce on, a shard draws a crack from bounce to bounce that cuts for 15%", { crack: 0.15 }],
    ["Caught again", "The reflection catches each spent shard and throws it once more at 40%", { rethrow: 0.4 }],
    ["Waves back", "In the enemies' turn it throws one more shard at the enemy closest to you for 90%", { wave7: 0.9 }],
    ["Face to face", "Your cast ends with you and your reflection sending one wide beam at each other for 100%", { duel2: 1 }],
  ],
  {
    bounce(s, w) {
      if (!w.crack) return;
      if (s.m.cx != null && can("mirror", "crack", 10)) cut("mirror", s.m.cx, s.m.cy, s.x, s.y, s.d * w.crack, { w: 5, c: "#e8fffb" });
      s.m.cx = s.x;
      s.m.cy = s.y;
    },
    exit(s, w) {
      if (!w.rethrow || s.m.rt || !can("mirror", "again", 3)) return;
      soon(0.25, () => {
        const e = nearest(PX, FT + 26, null, 2000),
          q = shot("mirror", e ? Math.atan2(e.y - FT - 26, e.x - PX) : Math.PI / 2, s.d * w.rethrow, { x: PX, y: FT + 26, rs: 0.85 });
        if (q) q.m.rt = q.m.bk = 1;
      });
    },
    march(w, k) {
      const e = w.wave7 && s7row(1)[0];
      if (!e) return;
      put(k, "glass", { x: PX, y: FT + 26, an: Math.PI / 2, l: 0.6 });
      s7flash(PX, FT + 26, e.x, e.y, 6, "#c4f0e8", 0.35);
      sting(k, e, power(k) * w.wave7, { re: 1, aff: 1 });
    },
    end(w, k) {
      if (!w.duel2) return;
      put(k, "glass", { x: PX, y: FT + 26, an: Math.PI / 2, l: 1 });
      soon(0.3, () => {
        sfx("beam");
        fxQuake(8);
        cut(k, PX, K, PX, FT + 26, power(k) * w.duel2, { w: 30, c: "#c4f0e8" });
      });
    },
  },
);

/* ---------- Ravens ---------- */
s7wild(
  "raven",
  { perch: SH.I.raven, shy: I.shield, flit: I.swirl, sentry7: I.eye, sweep7: SH.I.omen },
  [
    ["Perch", "A tired raven sits down. When your cast ends it dives once more for 40%", { perch: 0.4 }],
    ["Pick apart", "The first peck of each raven tears off a whole shield", { shy: 1 }],
    ["Flit", "After a kill a raven appears right above its next prey, 2 times each", { flit: 2 }],
    ["Sentry", "In the enemies' turn a raven dives at each of the 2 enemies closest to you for 120%", { sentry7: 1.2 }],
    ["One great wing", "At the 9th peck of a cast the flock melts into one shape and sweeps through 7 enemies for 180%", { sweep7: 1.8 }],
  ],
  {
    power(s, w, e) {
      if (w.shy && !s.m.hit && e.gn > 0) (e.gn = 0, puff(e.x, e.y, "#fff", 8, 160));
    },
    hit(s, w, e) {
      cs.s7pk = (cs.s7pk || 0) + 1;
      if (w.sweep7 && cs.s7pk >= 9 && can("raven", "sweep", 1)) {
        const L = [{ x: PX, y: K }, ...s7row(7)];
        sfx("boom_big");
        L.slice(1).forEach((f, i) =>
          soon(0.1 + i * 0.07, () => {
            put("raven", "wing7", { x: L[i].x, y: L[i].y, x2: f.x, y2: f.y, l: 0.12, r: 1 });
            sting("raven", f, power("raven") * w.sweep7, { re: 1, aff: 1 });
            puff(f.x, f.y, "#8f7bd8", 7, 170);
          }),
        );
      }
      if (!w.flit || !e.dead || (s.m.fl = (s.m.fl || 0) + 1) > w.flit) return;
      const f = SH.prey([e.id]);
      if (!f) return;
      puff(s.x, s.y, "#8f7bd8", 6, 120);
      s.x = f.x;
      s.y = Math.max(FT + 10, f.y - f.r - 26);
      s.tr = [];
      s.wall = s.bmp = null;
      turnTo(s, f);
    },
    exit(s, w, why) {
      if (w.perch && why == "bounces") put("raven", "perch7", { x: s.x, y: s.y, d: s.d * w.perch });
    },
    march(w, k) {
      if (w.sentry7)
        for (const e of s7row(2)) {
          put(k, "wing7", { x: PX, y: K, x2: e.x, y2: e.y, l: 0.3, r: 1 });
          sting(k, e, power(k) * w.sentry7, { re: 1, aff: 1 });
        }
    },
    things: {
      perch7: {
        cap: 8,
        end(t) {
          fade(t);
          const e = SH.prey();
          if (!e) return;
          put("raven", "wing7", { x: t.x, y: t.y, x2: e.x, y2: e.y, l: 0.25, r: 1 });
          soon(0.2, () => sting("raven", e, t.d, { re: 1, aff: 1 }));
        },
        draw(t) {
          g.translate(t.x, t.y);
          g.scale(0.7, 0.7);
          el(0, 0, 8, 11, "#150d26");
          el(0, 0, 6, 9, "#6a55b8");
          el(3, -10, 5, 5, "#6a55b8");
          poly("#ffd98a", 7, -11, 14, -9, 7, -7);
          el(4, -11, 1.4, 1.4, "#ff4a6a");
        },
      },
      wing7: {
        cap: 8,
        hold: 1,
        over: 1,
        draw(t) {
          const q = cl(t.age / 0.14, 0, 1);
          g.translate(t.x + (t.x2 - t.x) * q, t.y + (t.y2 - t.y) * q);
          g.rotate(Math.atan2(t.y2 - t.y, t.x2 - t.x));
          g.scale(1.7, 1.7);
          SH.bird("#7a63c4", "#ff4a6a");
        },
      },
    },
  },
);

/* ---------- Hex doll ---------- */
s7wild(
  "doll",
  { huddle: I.swirl, bare: I.shield, snip: I.line, hopn: SH.I.pin, bigdoll: SH.I.doll },
  [
    ["Huddle", "The threads pull tied enemies closer to the doll", { huddle: 24 }],
    ["Undone", "Tied enemies lose their shields", { bare: 1 }],
    ["Snip", "Your cast ends with the threads cut: each one lashes out for 6% along its length", { snip: 0.06 }],
    ["Next victim", "When the pinned enemy dies, the needle flies on to the nearest free one, up to 2 times per cast", { hopn: 2 }],
    ["The big doll", "Your cast ends with a huge doll dropping on the thickest crowd for 15%, and all it hits feel it twice", { bigdoll: 0.15 }],
  ],
  {
    hit(s, w, e) {
      if (!e.ln || (!w.huddle && !w.bare)) return;
      for (const f of foes)
        if (!f.dead && f.lg == e.lg && f.ln) {
          if (w.huddle && f != e) s7slide(f, e.x, w.huddle);
          if (w.bare && f.gn > 0) f.gn = 0;
        }
    },
    death(e, w) {
      if (!w.hopn || !thingsOf("doll", "doll").some((t) => t.m == e.id && !t.rag) || !can("doll", "hopn", w.hopn)) return;
      const f = foes.filter((q) => s7seen(q) && !q.ln && q != e).sort(SH.by(e))[0];
      if (!f) return;
      s7flash(e.x, e.y, f.x, f.y, 4, "#ff9ad0");
      soon(0.15, () => {
        sting("doll", f, power("doll") * 0.3, { re: 1 });
        hexPin(f, w, power("doll") * 0.5, w.pins);
      });
    },
    end(w, k) {
      if (w.snip)
        for (const t of thingsOf(k, "doll"))
          for (const f of foes) if (!f.dead && f.ln && f.lg == t.lg && f.id != t.m) soon(0.05, () => cut(k, t.x, t.y, f.x, f.y, power(k) * w.snip, { w: 6, c: "#ff9ad0" }));
      const c = w.bigdoll && crowd(80);
      if (!c) return;
      put(k, "fall7", { x: c.x, y: c.y, l: 0.95 });
      for (const [a, m] of [[0.4, 1], [0.7, 1]]) soon(a, () => (s7hit(k, c.x, c.y, 80, power(k) * w.bigdoll * m), sfx("boom_big", { x: c.x }), fxQuake(7)));
    },
    things: {
      fall7: {
        cap: 1,
        hold: 1,
        over: 1,
        draw(t) {
          const q = cl(t.age / 0.4, 0, 1) ** 2,
            h = t.age > 0.4 && t.age < 0.7 ? Math.sin(((t.age - 0.4) / 0.3) * Math.PI) * 26 : 0;
          g.globalAlpha = 0.92 * t.a;
          el(t.x, t.y + 40, 50 * q, 14 * q, "#00000077");
          g.translate(t.x, t.y - 260 * (1 - q) - h);
          g.scale(5, 5);
          hexDoll();
        },
      },
    },
  },
);

/* ---------- Shadow hook ---------- */
s7wild(
  "hook",
  { line7: SH.I.chain, swing7: I.swirl, fling: I.hit, ceil7: I.gate, kraken: SH.I.hook },
  [
    ["Taut chain", "When the hook is spent, its chain snaps tight between you and it and cuts everyone on it for 50%", { line7: 0.5 }],
    ["Swing", "At each bounce the hook swings toward the enemy closest to you", { swing7: 0.6 }],
    ["Dead weight", "An enemy killed by the hook is flung at the next one for 60%, up to 5 per cast", { fling: 0.6 }],
    ["Against the wall", "At the end of the cast, enemies it caught are slammed against the side of the board for 40%", { ceil7: 0.4 }],
    ["From below", "Your cast ends with 5 chains shooting up the board, each hurting for 40% and dragging what it finds", { kraken: 0.4 }],
  ],
  {
    bounce(s, w) {
      const e = w.swing7 && SH.prey();
      if (e) steer(s, e, w.swing7, 1);
    },
    hit(s, w, e) {
      if (w.ceil7) e.s7h = run.casts;
    },
    kill(e, w) {
      const f = w.fling && nearest(e.x, e.y, e, 260);
      if (!f || !can("hook", "fling", 5)) return;
      put("hook", "body7", { x: e.x, y: e.y, x2: f.x, y2: f.y, l: 0.25, r: 1 });
      soon(0.2, () => (sting("hook", f, power("hook") * w.fling, { re: 1 }), ring(f.x, f.y, 30, "#c9b4ff")));
    },
    exit(s, w) {
      if (w.line7 && s.y < K - 40 && !s.m.two && can("hook", "line", 3)) cut("hook", PX, K - 10, s.x, s.y, s.d0 * w.line7, { w: 9, c: "#a88bff" });
    },
    end(w, k) {
      if (w.ceil7)
        for (const e of foes)
          if (!e.dead && e.s7h == run.casts) {
            s7slide(e, e.x < GX ? XL : XR, 40);
            soon(0.1, () => sting(k, e, power(k) * w.ceil7));
          }
      if (!w.kraken) return;
      sfx("launcher");
      for (let i = 0; i < 5; i++)
        soon(0.15 + ((i * 2) % 5) * 0.07, () => {
          const x = XL + 40 + (i * (XR - XL - 80)) / 4,
            seen = [];
          put(k, "arm7", { x, y: K, l: 0.7, r: 900 });
          cut(k, x, K, x, FT + 10, power(k) * w.kraken, { w: 14, quiet: 1, seen });
          for (const e of foes) if (seen.includes(e.id) && !e.dead) put(k, "grab", { e, px: 40, sec: 0.35, l: 0.4, hid: 1 });
        });
    },
    things: {
      body7: {
        cap: 6,
        over: 1,
        draw(t) {
          const q = cl(t.age / 0.2, 0, 1);
          el(t.x + (t.x2 - t.x) * q, t.y + (t.y2 - t.y) * q, 11, 11, "#a88bff");
          el(t.x + (t.x2 - t.x) * q, t.y + (t.y2 - t.y) * q, 9, 9, "#1d1140");
        },
      },
      arm7: {
        cap: 6,
        hold: 1,
        over: 1,
        draw(t) {
          const q = Math.sin(cl(t.age / 0.6, 0, 1) * Math.PI) ** 0.6,
            y = K + (FT - K) * q;
          shChain(t.x, K + 20, t.x, y);
          g.translate(t.x, y);
          g.rotate(-Math.PI / 2);
          g.scale(1.8, 1.8);
          hookArt();
        },
      },
    },
  },
);

/* ---------- Plague jar ---------- */
s7wild(
  "plague",
  { leak: SH.I.cloud, tracks7: SH.I.cloud, cough: I.fork, drift7: I.swirl, rain7: I.drop },
  [
    ["Leaky", "Each bounce before it breaks spills a small sick cloud, up to 3", { leak: 0.35 }],
    ["Sick steps", "The 3 sickest enemies leave a cloud behind when they step closer", { tracks7: 3 }],
    ["Coughing", "A sick enemy that is hit coughs half a dose onto its nearest healthy neighbour, up to 5 per cast", { cough: 5 }],
    ["Drifting", "Clouds that are left drift to the thickest crowd when your next cast begins", { drift7: 1 }],
    ["Black rain", "Your cast ends with sick rain over the whole board: everyone gets a quarter dose and 10% damage", { rain7: 0.1 }],
  ],
  {
    start(w, k) {
      if (w.cough) put(k, "cough7", { x: GX, y: GY(), r: 9999 });
      if (!w.drift7) return;
      const c = crowd(70);
      if (c)
        for (const t of thingsOf(k, "cloud").slice(0, 3)) {
          t.x += (c.x - t.x) * 0.7;
          t.y += (c.y - t.y) * 0.7;
          for (const e of within(t.x, t.y, t.r)) if (!shSick(e)) shInfect(e, 1, t.d);
        }
    },
    bounce(s, w) {
      if (w.leak && !s.m.n && s.y < K - 40 && can("plague", "leak", 3)) {
        const d = s.d0 * w.psm * w.leak;
        put("plague", "cloud", { x: s.x, y: s.y, r: 36, d });
        for (const e of within(s.x, s.y, 36)) shInfect(e, 1, d);
      }
    },
    march(w) {
      if (w.tracks7) for (const e of foes.filter((q) => s7soft(q) && shSick(q) && q.pk == "plague").sort((a, b) => b.psn - a.psn).slice(0, w.tracks7)) put("plague", "cloud", { x: e.x, y: e.y, r: 34, d: e.pd * 0.5, steps: 2 });
    },
    end(w, k) {
      if (!w.rain7 || !foes.length) return;
      put(k, "rain77", { x: GX, y: GY(), l: 1 });
      sfx("wet");
      for (const e of foes) if (!e.dead) soon(0.2 + R() * 0.5, () => (sting(k, e, power(k) * w.rain7, { re: 1 }), e.dead || shInfect(e, 1, power(k) * w.psm * 0.25)));
    },
    things: {
      cough7: {
        cap: 1,
        soak(t, e, d, w) {
          if (!shSick(e) || e.dead) return;
          const f = foes.filter((q) => s7seen(q) && q != e && !shSick(q) && hyp(q.x - e.x, q.y - e.y) < 130).sort(SH.by(e))[0];
          if (f && can("plague", "cough", w.cough)) plagueHop(e, f, 1, e.pd / 2);
        },
        draw() {},
      },
      rain77: {
        cap: 1,
        hold: 1,
        over: 1,
        draw(t) {
          const h = K - cam;
          g.globalAlpha = 0.6 * t.a;
          for (let i = 0; i < 26; i++) {
            const x = (i * 97) % W,
              y = cam + ((i * 173 + T * 900) % h);
            ln(i % 2 ? "#c8f03c" : "#5a7a14", 2, x, y, x - 3, y + 17);
          }
        },
      },
    },
  },
);

/* ---------- Reaper ---------- */
s7wild(
  "reaper",
  { whirl1: I.swirl, turn7: I.eye, sow: S7I.grave, ghost8: SH.I.scythe, whirl2: SH.I.scythe },
  [
    ["Last swing", "When you catch it, you swing it once around you: 60% to everyone in the rows closest to you", { whirl1: 0.6 }],
    ["Bloodhound", "On its way out the scythe turns to the next enemy after each kill", { turn7: 1 }],
    ["Reap and sow", "On its way back, every spot where an enemy died this cast bursts as it flies past, for 40%", { sow: 0.4 }],
    ["Ghost blade", "Its first deep cut splits off a ghost scythe that flies on through everyone at 35%", { ghost8: 0.35 }],
    ["Dance of death", "Once per cast, at its 7th cut, it stands still and whirls: 5 cuts of 35% in a wide circle", { whirl2: 0.35 }],
  ],
  {
    step(s, w, dt) {
      if (s.m.wh > 0) {
        s.m.wh -= dt;
        s.m.t -= dt;
        s.acc = -s.v * dt;
        return;
      }
      if (w.sow && s.m.back)
        for (const t of thingsOf("reaper", "sown7"))
          if (hyp(t.x - s.x, t.y - s.y) < 60) {
            fade(t);
            blast("reaper", t.x, t.y, s.d * w.sow, 50);
          }
    },
    hit(s, w, e) {
      const n = (s.m.ct = (s.m.ct || 0) + 1);
      if (w.turn7 && e.dead && !s.m.back) s7turn(s, 500);
      if (w.ghost8 && s.m.deep && can("reaper", "ghost", 1)) {
        const q = shot("reaper", Math.atan2(s.vy, s.vx) + 0.7, s.d * w.ghost8, { x: s.x, y: s.y, rs: 1.2 });
        if (q) ((q.lives = 9), (q.m.th = 9));
      }
      if (w.whirl2 && n >= 7 && can("reaper", "whirl", 1)) {
        const { x, y } = s;
        s.m.wh = 0.85;
        put("reaper", "whirl7", { x, y, l: 0.9 });
        for (let i = 0; i < 5; i++) soon(0.08 + i * 0.16, () => (s7hit("reaper", x, y, 115, power("reaper") * w.whirl2), sfx("wind", { x })));
      }
    },
    death(e, w) {
      if (w.sow) put("reaper", "sown7", { x: e.x, y: e.y });
    },
    exit(s, w, why) {
      if (!w.whirl1 || why != "out" || !s.m.back || !can("reaper", "last", 1)) return;
      put("reaper", "whirl7", { x: PX, y: K - 40, l: 0.35 });
      for (const e of [...foes]) if (!e.dead && e.y > K - 190) sting("reaper", e, power("reaper") * w.whirl1, { re: 1, aff: 1 });
    },
    things: {
      sown7: {
        cap: 10,
        draw(t) {
          g.globalAlpha = 0.6 * t.a;
          SH.moon(t.x, t.y, 9, T * 2 + t.id, "#b9ffcf", 0.4);
        },
      },
      whirl7: {
        cap: 2,
        hold: 1,
        over: 1,
        draw(t) {
          for (let i = 0; i < 3; i++) {
            g.globalAlpha = t.a * (0.8 - i * 0.22);
            SH.moon(t.x, t.y, 112 - i * 16, t.age * 16 - i * 0.5, i ? "#7fe0a8" : "#eafff0", 0.24);
          }
        },
      },
    },
  },
);

/* ---------- Open graves ---------- */
s7wild(
  "graves",
  { climb: I.arrow, pairg: I.fork, fence7: I.gate, rob: I.zig, night7: SH.I.hand },
  [
    ["Creeping", "Each turn, graves creep one step up the board, after the enemies", { climb: 60 }],
    ["Side by side", "Waking a grave also wakes the one nearest to it, up to 5 per cast", { pairg: 5 }],
    ["Grave robber", "The first shot to wake a grave gets 3 bounces back", { rob: 3 }],
    ["Iron fence", "A fence stands between graves that are close together. It hurts who steps through for 60%", { fence7: 0.6 }],
    ["Night of the dead", "Once per cast, at the 7th ghost, hands reach up everywhere: 100% to all, and the weak are pulled under", { night7: 1 }],
  ],
  {
    kid: {
      hit(s, w) {
        if (!w.night7 || s7n("graves", "gh").n < 7 || !can("graves", "night", 1)) return;
        say("Night of the dead", GX, cl(s.y, cam + 150, cam + H - 200), "#c4d6f2", 24, 1.2);
        fxQuake(9);
        sfx("rewind");
        for (const e of [...foes].slice(0, 60)) {
          if (e.dead) continue;
          put("graves", "hand7", { x: e.x, y: e.y + e.r, l: 0.7 });
          soon(0.25, () => {
            sting("graves", e, power("graves") * w.night7, { re: 1, aff: 1 });
            if (s7soft(e) && !e.el && e.hp < e.mx * 0.12) sting("graves", e, e.mx);
          });
        }
      },
    },
    march(w, k) {
      const L = thingsOf(k, "grave");
      if (w.fence7) {
        let n = 0;
        for (let i = 0; i < L.length; i++)
          for (let j = i + 1; j < L.length; j++)
            if (n < 5 && hyp(L[i].x - L[j].x, L[i].y - L[j].y) < 150) {
              n++;
              for (const e of foes) if (!e.dead && e.fw != run.casts && segs(e.x, e.y, e.tx, e.ty, L[i].x, L[i].y, L[j].x, L[j].y) < e.r) ((e.fw = run.casts), sting(k, e, power(k) * w.fence7, { aff: 1 }));
            }
      }
      if (w.climb) for (const t of L) t.y = Math.max(FT + 30, t.y - w.climb);
    },
    things: {
      grave: {
        touch(t, s, w) {
          if (t.lk != t.age || s.sub) return;
          if (w.rob && !s.one.rob && can("graves", "rob", 1)) ((s.one.rob = 1), (s.b = Math.max(0, s.b - w.rob)));
          if (!w.pairg || !can("graves", "pair", w.pairg)) return;
          const o = thingsOf("graves", "grave").filter((q) => q != t).sort(SH.by(t))[0];
          if (o) soon(0.1, () => s7wake(o, w));
        },
        draw(t, w) {
          if (!w.fence7) return;
          g.translate(-t.x, -t.y);
          g.globalAlpha = 0.7 * t.a;
          for (const o of thingsOf(t.k, "grave")) {
            const l = hyp(o.x - t.x, o.y - t.y);
            if (o.id <= t.id || l > 150) continue;
            const n = Math.max(2, (l / 13) | 0);
            ln("#33425c", 2, t.x, t.y, o.x, o.y);
            for (let i = 1; i < n; i++) ln("#8fa0b8", 2.2, t.x + ((o.x - t.x) * i) / n, t.y + ((o.y - t.y) * i) / n + 5, t.x + ((o.x - t.x) * i) / n, t.y + ((o.y - t.y) * i) / n - 9);
          }
        },
      },
      hand7: {
        cap: 40,
        max: 60,
        hold: 1,
        over: 1,
        draw(t) {
          const q = Math.sin(cl(t.age / 0.6, 0, 1) * Math.PI) * 26;
          for (const [c, z] of [["#141b28", 6], ["#c4d6f2", 3]]) {
            ln(c, z, t.x, t.y, t.x, t.y - q);
            for (const a of [-0.6, 0, 0.6]) ln(c, z * 0.7, t.x, t.y - q, t.x + Math.sin(a) * 11, t.y - q - Math.cos(a) * 11);
          }
        },
      },
    },
  },
);

/* ---------- Puppet strings ---------- */
s7wild(
  "puppet",
  { tug7: I.swirl, gnb: I.shield, burst7: I.sun, holdp: I.lock, giantp: SH.I.hand },
  [
    ["Clumsy", "Whoever a puppet hits is pulled toward it, so the crowd closes in", { tug7: 16 }],
    ["Disarmed", "A puppet has no shield, and it breaks the shield of whoever it hits", { gnb: 1 }],
    ["Bursting seams", "A puppet that dies bursts for 100% to everyone close by", { burst7: 1 }],
    ["Tied up", "A puppet that lives to the end of the cast hangs in its strings and misses its next step", { holdp: 1 }],
    ["The great hand", "Your cast ends with a huge hand picking up the strongest enemy and slamming it on 4 crowds for 70%", { giantp: 0.7 }],
  ],
  {
    death(e, w) {
      if (w.burst7 && thingsOf("puppet", "pup").some((t) => t.m == e.id) && can("puppet", "burst", 6)) blast("puppet", e.x, e.y, power("puppet") * w.burst7, 62, { aff: 1 });
    },
    end(w, k) {
      if (w.holdp) for (const t of thingsOf(k, "pup")) if (s7foe(t.m)) s7hold(s7foe(t.m));
      const e = w.giantp && foes.filter(s7seen).sort((a, b) => b.hp - a.hp)[0];
      if (!e) return;
      const used7 = [],
        P = [];
      for (let i = 0; i < 4; i++) {
        const c = foes.filter((f) => s7seen(f) && !used7.some((q) => hyp(q.x - f.x, q.y - f.y) < 90)).sort((a, b) => within(b.x, b.y, 60).length - within(a.x, a.y, 60).length)[0];
        if (c) (used7.push(c), P.push(c.x, c.y));
      }
      put(k, "grip7", { x: e.x, y: e.y, p: [e.x, e.y, ...P], l: 0.45 + (P.length / 2) * 0.25, r: 900 });
      for (let i = 0; i < P.length; i += 2)
        soon(0.3 + (i / 2) * 0.25, () => {
          s7hit(k, P[i], P[i + 1], 64, power(k) * w.giantp);
          sfx("boom_big", { x: P[i] });
          fxQuake(6);
          ring(P[i], P[i + 1], 64, "#f0a8dc");
        });
    },
    things: {
      pup: {
        pulse(t, w) {
          const e = s7foe(t.m),
            f = s7foe(t.last);
          if (!e) return;
          if (w.gnb) ((e.gn = Math.min(e.gn || 0, 0)), f?.gn > 0 && (f.gn = 0));
          if (w.tug7 && f) s7slide(f, e.x, w.tug7);
        },
      },
      grip7: {
        cap: 1,
        hold: 1,
        over: 1,
        draw(t) {
          const q = cl((t.age - 0.05) / 0.25, 0, t.p.length / 2 - 1.001),
            i = Math.floor(q) * 2,
            f = q % 1,
            x = t.p[i] + (t.p[i + 2] - t.p[i]) * f,
            y = t.p[i + 1] + (t.p[i + 3] - t.p[i + 1]) * f - Math.sin(f * Math.PI) * 70;
          el(x, y, 18, 18, "#f0a8dc");
          el(x, y, 16, 16, "#2a0c24");
          for (const [c, z] of [["#f0a8dc", 17], ["#4a1640", 13]]) {
            ln(c, z + 14, x, y - 130, x, y - 52);
            for (let j = 0; j < 4; j++) ln(c, z, x - 21 + j * 14, y - 48, x - 26 + j * 17, y - 22, x - 15 + j * 10, y - 4);
          }
        },
      },
    },
  },
);

/* ---------- Bone guard ---------- */
s7wild(
  "bones",
  { bow7: I.arrow, back7: I.loop, link7: SH.I.chain, again7: S7I.bone, dragon: I.skull },
  [
    ["Archers", "A soldier with nobody next to it shoots the nearest enemy instead, for 70%", { bow7: 0.7 }],
    ["Locked shields", "Soldiers near each other hold a chain. Your cast ends with every chain cutting for 60%", { link7: 0.6 }],
    ["Turn around", "A soldier that reaches the far edge comes up again in front of you", { back7: 1 }],
    ["Not done yet", "A soldier whose march is over gets up once more, for 2 turns", { again7: 2 }],
    ["Bone dragon", "With 3 soldiers or more, a great skull rises behind you at the end of the cast and breathes up the board for 200%", { dragon: 2 }],
  ],
  {
    march(w, k) {
      for (const t of thingsOf(k, "bone")) {
        if (w.bow7 && !within(t.x, t.y, w.arc + 4).length) {
          const e = nearest(t.x, t.y, null, 420);
          if (e) (s7flash(t.x, t.y - 8, e.x, e.y, 3, "#f0e6c8", 0.3), sting(k, e, power(k) * w.bow7 * t.d, { aff: 1 }));
        }
        if (w.back7 && t.y < FT + 95 && !t.bk) Object.assign(t, { y: K - 90, y0: K - 40, bk: 1, steps: 3 });
        else if (w.again7 && t.steps == 1 && !t.ag) Object.assign(t, { ag: 1, steps: 1 + w.again7 });
      }
    },
    end(w, k) {
      const L = thingsOf(k, "bone");
      if (w.link7) {
        let n = 0;
        for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) if (hyp(L[i].x - L[j].x, L[i].y - L[j].y) < 230 && n++ < 6) cut(k, L[i].x, L[i].y, L[j].x, L[j].y, power(k) * w.link7, { w: 7, c: "#f0e6c8" });
      }
      const c = w.dragon && L.length > 2 && crowd(80);
      if (!c) return;
      const a = Math.atan2(c.y - K, c.x - PX);
      put(k, "dragon7", { x: PX, y: K - 20, an: a, l: 1.15, r: 900 });
      soon(0.35, () => {
        sfx("beam");
        fxQuake(10);
        for (const m of [-0.16, 0, 0.16]) cut(k, PX, K - 30, PX + Math.cos(a + m) * 1400, K - 30 + Math.sin(a + m) * 1400, (power(k) * w.dragon) / 2, { w: 22, quiet: 1 });
      });
    },
    things: {
      dragon7: {
        cap: 1,
        hold: 1,
        over: 1,
        draw(t) {
          const q = cl(t.age / 0.3, 0, 1),
            f = cl((t.age - 0.35) / 0.15, 0, 1) * t.a;
          g.translate(t.x, t.y);
          g.rotate(t.an);
          if (f > 0) {
            g.globalAlpha = 0.45 * f;
            poly("#9fe8c0", 20, -14, 1400, -260, 1400, 260, 20, 14);
            g.globalAlpha = 0.8 * f;
            poly("#f4ffe8", 20, -6, 1400, -90, 1400, 90, 20, 6);
            g.globalAlpha = t.a;
          }
          g.scale(q * 1.5, q * 1.5);
          for (const [c, z] of [["#241c10", 3], ["#efe5c9", 0]]) {
            poly(c, 46 + z, -8 - z, 14, -22 - z, -16, -26 - z, -34 - z, -40 - z, -22, -8, -34 - z, 40 + z, -16, 26 + z, 14, 22 + z, 46 + z, 8 + z);
          }
          el(2, -11, 7, 5, "#241c10");
          el(2, 11, 7, 5, "#241c10");
          el(3, -11, 2.4, 2.4, "#9fe8c0");
          el(3, 11, 2.4, 2.4, "#9fe8c0");
          el(36, -4, 2.4, 1.6, "#241c10");
          el(36, 4, 2.4, 1.6, "#241c10");
        },
      },
    },
  },
);

/* ---------- Black sun ---------- */
s7wild(
  "blacksun",
  { spot7: S7I.sun, seek7: I.eye, birth: S7I.shade, pull7: I.swirl, collapse: I.sun },
  [
    ["Sunspots", "Each bounce leaves a dark spot. Enemies who step through one take 50%", { spot7: 0.5 }],
    ["Hungry orbit", "At each bounce it turns toward the thickest crowd", { seek7: 0.7 }],
    ["Torn off", "The shadow of an enemy that dies tears loose and flies at another for 40%, up to 6 per cast", { birth: 0.4 }],
    ["Heavy", "It pulls everyone it passes a little way toward it, into each other's shadows", { pull7: 2.2 }],
    ["Collapse", "When it is spent it falls in on itself: everyone in a huge circle is dragged in and takes 130%", { collapse: 1.3 }],
  ],
  {
    bounce(s, w) {
      if (w.spot7) put(s.k, "spot7", { x: s.x, y: Math.min(s.y, K - 60), d: s.d * w.spot7 });
      const c = w.seek7 && crowd(90);
      if (c) steer(s, c, w.seek7, 1);
    },
    death(e, w) {
      const f = w.birth && nearest(e.x, e.y, e, 400);
      if (f && can("blacksun", "birth", 6)) child({ k: "blacksun", x: e.x, y: e.y, d: power("blacksun") }, Math.atan2(f.y - e.y, f.x - e.x), w.birth, { max: 1, life: 2, r: 8, seen: [e.id] });
    },
    exit(s, w) {
      if (!w.collapse || !can(s.k, "fallin", 1)) return;
      const x = cl(s.x, XL + 30, XR - 30),
        y = Math.min(s.y, K - 150);
      put(s.k, "hole7", { x, y, l: 0.9, r: 170 });
      sfx("rewind", { x });
      for (let i = 0; i < 5; i++) soon(0.06 + i * 0.07, () => within(x, y, 165).forEach((e) => s7slide(e, x, 9)));
      soon(0.45, () => {
        sfx("boom_big", { x });
        fxQuake(10);
        fxWave(x, y, 190, "#c08bff", 0.5, 14);
        s7hit("blacksun", x, y, 165, power("blacksun") * w.collapse);
      });
    },
    things: {
      umbra: {
        pulse(t, w) {
          if (w.pull7 && t.s) for (const e of s7lit(t.s.x, t.s.y, w.glow1)) s7slide(e, t.s.x, w.pull7);
        },
      },
      spot7: {
        cap: 7,
        r: 20,
        steps: 1,
        walk: (t, e) => sting(t.k, e, t.d, { aff: 1 }),
        draw(t) {
          g.globalAlpha = 0.8 * t.a;
          el(t.x, t.y, 21, 15, "#7a3fd0");
          el(t.x, t.y, 19, 13, "#08030f");
        },
      },
      hole7: {
        cap: 1,
        hold: 1,
        over: 1,
        draw(t) {
          const q = cl(t.age / 0.45, 0, 1);
          for (let i = 0; i < 4; i++) {
            g.globalAlpha = t.a * 0.7;
            circ(t.x, t.y, 165 * (1 - ((q + i / 4) % 1)) + 4, "#9a5cf0", 2.5);
          }
          g.globalAlpha = t.a;
          el(t.x, t.y, 30 * (1 - q) + 8, 30 * (1 - q) + 8, "#e4c8ff");
          el(t.x, t.y, 28 * (1 - q) + 7, 28 * (1 - q) + 7, "#08030f");
        },
      },
    },
  },
);

/* ---------- Hungry dark ---------- */
s7wild(
  "maw",
  { crumbs: I.hit, patrol: S7I.maw, tunnel: I.loop, exec: I.skull, world7: S7I.maw },
  [
    ["Crumbs", "When it bites 2 enemies or more, 4 teeth fly out at others for 25%", { crumbs: 0.25 }],
    ["Prowling", "In the enemies' turn it crawls after the enemy closest to you and bites it for 70%", { patrol: 0.7 }],
    ["Swallow", "It swallows enemies under 8% health whole, but never bosses", { exec: 0.08 }],
    ["Two ends", "Before it crawls away, it also bites where it is, for 70%", { tunnel: 0.7 }],
    ["World eater", "Once per stage, when it has eaten 12, it opens under the whole board and bites everyone for 300%", { world7: 3 }],
  ],
  {
    start(w, k) {
      const t = s7maw(k);
      if (t && w.tunnel && !w.early3) t.tn = 1;
    },
    end(w, k) {
      const t = s7maw(k);
      if (!t) return;
      if (w.tunnel && t.x0 != null) s7hit(k, t.x0, t.y0, s7mawR(t, w), power(k) * w.bite * w.tunnel);
      if (w.crumbs)
        soon(0.52, () => {
          if (within(t.x, t.y, s7mawR(t, w)).length > 1) for (const e of foes.filter(s7seen).sort(SH.by(t)).slice(3, 7)) child({ k, x: t.x, y: t.y, d: power(k) }, Math.atan2(e.y - t.y, e.x - t.x), w.crumbs, { max: 1, life: 2 });
        });
      if (!w.world7 || t.f < 12 || t.we) return;
      t.we = 1;
      put(k, "world7", { x: GX, y: GY(), l: 1.5, r: 9999 });
      soon(0.75, () => {
        sfx("boom_big");
        fxQuake(14);
        for (const e of [...foes]) if (!e.dead) sting(k, e, power(k) * w.world7, { re: 1, aff: 1 });
      });
    },
    march(w, k) {
      const t = w.patrol && s7maw(k),
        e = t && s7row(1)[0];
      if (!e) return;
      Object.assign(t, { x0: t.x, y0: t.y, x: e.x, y: Math.min(e.y, K - 60), mv: t.age, bt: t.age + 0.3 });
      s7hit(k, t.x, t.y, s7mawR(t, w), power(k) * w.bite * w.patrol);
    },
    kid: {
      art(s, an) {
        g.rotate(an);
        poly("#2a0713", 9, 0, -6, 5, -6, -5);
        poly("#ffe9ee", 7, 0, -4, 3.2, -4, -3.2);
      },
    },
    things: {
      world7: {
        cap: 1,
        hold: 1,
        over: 1,
        draw(t) {
          // two rows of teeth close over what you see
          const q = t.age < 0.75 ? cl(t.age / 0.75, 0, 1) ** 3 : cl(1 - (t.age - 0.85) / 0.5, 0, 1),
            m = cam + H / 2 - 30,
            h = (H / 2) * q;
          g.globalAlpha = 0.93 * t.a;
          for (const v of [-1, 1]) {
            const y = m + v * (H / 2 - h);
            g.fillStyle = "#1c0610";
            g.fillRect(0, v < 0 ? y - H : y, W, H);
            for (let i = 0; i < 8; i++) poly("#ffdfe6", i * 49, y, i * 49 + 49, y, i * 49 + 24, y - v * 46 * Math.min(1, q * 3));
            ln("#ff7f9c", 4, 0, y, W, y);
          }
        },
      },
    },
  },
);

/* ---------- How the ten new ones read inside a fused spell (see fusion.js) ----------
   a: name in front, n: name behind, b: as the one that flies, t: as the trick, bd: how well it flies, k: when the trick happens */
for (const [k, fz] of Object.entries({
  silver: { a: "Molten", n: "Silver", b: "A drop splits at every bounce.", t: "It splits as it bounces, and the drops rush back.", bd: 68, k: "bounce" },
  eyes: { a: "Watchful", n: "Eye", b: "An eye looks for the walls.", t: "The board's sides get eyes that fire beams.", bd: 58, k: "bounce" },
  giant: { a: "Giant", n: "Footsteps", b: "A giant walks along your aim line.", t: "An unseen giant walks the same way.", bd: 12 },
  clock: { a: "Timely", n: "Cog", b: "A cog bounces along.", t: "Each bounce moves the great clock on.", bd: 52, k: "bounce" },
  mirror: { a: "Mirrored", n: "Glass", b: "A shard flies back at you from the far end.", t: "Your reflection throws a shard back.", bd: 14 },
  graves: { a: "Haunted", n: "Skulls", b: "Skulls fly over the board.", t: "Its first hit and every death leave a grave.", bd: 70, k: "hit" },
  puppet: { a: "Bewitching", n: "Puppeteer", b: "A wooden cross flies over the board.", t: "Its first hit fights for you.", bd: 40, k: "hit", n0: 1 },
  bones: { a: "Bony", n: "Bone", b: "A bone whirls over the board.", t: "A bone soldier stands up where it hits.", bd: 46, k: "hit", n0: 1 },
  blacksun: { a: "Eclipsed", n: "Black sun", b: "A black sun flies slowly through everyone.", t: "Enemies it passes throw shadows that hurt.", bd: 64 },
  maw: { a: "Hungry", n: "Maw", b: "A snapping mouth flies along.", t: "The hungry dark crawls to where it ends.", bd: 42, k: "exit" },
}))
  SPELLS[k].fz = fz;
