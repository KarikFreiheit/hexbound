/* Frost spells: slow them down. How spells work: see the top of spells.js.
   Chills are shared by the whole class: each adds a pip under the enemy, the third freezes it (never bosses, never two casts in a row). */
const FRI = {
  hop: "M5 46q3-26 13-26 8 0 11 17 4-12 11-12 5 0 8 8l5-2-3 14-12-6 5-3q-2-4-4-4-5 0-7 19h-6q-3-24-7-24-6 0-8 19z",
  rain: "M14 6l8 8-8 10-8-10zM44 6l8 8-8 10-8-10zM29 22l9 10-9 12-9-12zM10 34h6v12h-6zM42 34h6v12h-6z",
  ball: "M29 7a22 22 0 1 0 1 0zM19 19a4 4 0 1 0 1 0zm18 7a5 5 0 1 0 1 0zM24 36a3 3 0 1 0 1 0z",
  man: "M29 4a9 9 0 0 1 7 15 15 15 0 1 1-14 0 9 9 0 0 1 7-15m-4 6v3h3v-3zm6 0v3h3v-3zm-4 16v4h4v-4zm0 8v4h4v-4z",
  pile: "M4 48q4-14 14-15 3-13 12-13t12 14q10 1 12 14zM27 5h4v9h-4zM13 13l3-3 6 6-3 3zM42 10l3 3-6 6-3-3z",
  skate: "M15 7h15v15l15 6q5 2 5 10H15zM21 38h4v5h-4zm18 0h4v5h-4zM9 43h36q5 0 5-5h4q0 9-9 9H9z",
  spin: "M29 6l6 15 17 8-17 8-6 15-6-15-17-8 17-8zM29 24a5 5 0 1 0 1 0z",
  eight: "M29 28q-13-6-13-13a13 10 0 0 1 26 0q0 7-13 13 16 5 16 14a16 11 0 0 1-32 0q0-9 16-14m0-5q8-4 8-8a8 5 0 0 0-16 0q0 4 8 8m0 10q-11 4-11 9a11 6 0 0 0 22 0q0-5-11-9",
  spikes: "M4 48 13 22l7 14 9-30 9 30 7-14 9 26z",
  bell: "M25 9a4 4 0 0 1 8 0q10 4 10 17v9l5 7H10l5-7v-9q0-13 10-17M23 45h12a6 6 0 0 1-12 0",
  bells: "M18 10q8 2 8 12v6l4 5H6l4-5v-6q0-10 8-12m-3 25h6a3 3 0 0 1-6 0M40 20q8 2 8 12v6l4 5H28l4-5v-6q0-10 8-12m-3 25h6a3 3 0 0 1-6 0",
  wave: "M29 24a5 5 0 1 0 1 0zM15 13l4 4a17 17 0 0 0 0 24l-4 4a23 23 0 0 1 0-32m28 0a23 23 0 0 1 0 32l-4-4a17 17 0 0 0 0-24z",
  crack: "M29 49 11 30a11 11 0 0 1 15-15l-3 9 8 5-5 8 9-10-7-5 4-7a11 11 0 0 1 15 15z",
};
// one more chill for an enemy. Returns 1 when that froze it
function frostbite(e, k, n = 1) {
  if (e.dead) return 0;
  const c = chill(e, k, n);
  if (e.k == "boss" || e.k == "image") return 0;
  if (c >= 3 && freeze(e)) {
    e.ch = 0;
    ring(e.x, e.y, e.r + 16, "#e6f7ff", 1);
    fxChips(e.x, e.y, "#bfe9ff", 5, 170);
    return 1;
  }
  if (!things.some((t) => t.kind == "pip" && !t.off)) put(k, "pip", { x: GX, y: K - 200, r: 9999 });
  return 0;
}
// three little diamonds under every chilled enemy: how close it is to freezing. One unseen thing draws them all
const PIP = {
  cap: 1,
  steps: 99,
  draw() {
    const a = g.globalAlpha;
    for (const e of foes) {
      if (e.dead || e.frz || !e.ch || e.k == "boss" || e.k == "image" || e.age < 0.35 || !fxSeen(e.y)) continue;
      for (let i = 0; i < 3; i++) {
        const x = e.x + (i - 1) * 11,
          y = e.y + e.r + 15;
        g.globalAlpha = a;
        poly("#0b1a2a", x, y - 7, x + 5.8, y, x, y + 7, x - 5.8, y);
        if (i < e.ch) poly("#c4f3ff", x, y - 5, x + 4, y, x, y + 5, x - 4, y);
      }
    }
  },
};
// what happens when a cast ends should be seen: on a long board the camera first glides to y, then f runs
function showAt(y, f) {
  const c = cam,
    v = LEN > 1.05 ? cl(y - (TOP + K) * 0.5, FT - TOP, 0) : c;
  if (cs.pan == null) {
    cs.pan = Math.abs(v - c) > 90 ? 0.3 : 0;
    if (cs.pan) for (let i = 1; i < 11; i++) soon(i * 0.03, () => (cam = c + (v - c) * (1 - (1 - i / 10) ** 2)));
  }
  if (cs.pan) soon(cs.pan, f);
  else f();
}
const midY = (L) => L.reduce((a, e) => a + e.y, 0) / L.length;

/* ---------- Hailstones ---------- */
// sends a stone on to the closest enemy it has not hit yet, in a little arc
function hailHop(s, far) {
  let t = null,
    b = far;
  for (const e of foes) {
    const d = hyp(e.x - s.x, e.y - s.y);
    if (!e.dead && !s.seen.includes(e.id) && d - e.r < b) ((b = d - e.r), (t = e));
  }
  if (!t) return 0;
  turnTo(s, t);
  Object.assign(s.m, { hx: s.x, hy: s.y, hd: Math.max(30, b) });
  return 1;
}
const hailUp = (s) => (s.m.hd ? Math.sin(Math.PI * cl(hyp(s.x - s.m.hx, s.y - s.m.hy) / s.m.hd, 0, 1)) : 0);
function hailStone(q) {
  // q: how high it is in its hop. Higher is bigger, with its shadow further below
  if (q > 0.05) el(0, 9 + q * 13, 8, 3.5, "#0a182055");
  const z = 1 + q * 0.55;
  g.scale(z, z);
  g.rotate(T * 7);
  poly("#2f7fb0", 10, 0, 4, 9, -6, 8, -10, -1, -4, -9, 6, -8);
  poly("#8fd6f2", 8, 0, 3, 7, -5, 6, -8, -1, -3, -7, 5, -6);
  poly("#f4fcff", 3, -5, -3, -6, -7, -1, -3, 2, 3, 0);
}
spell("hail", {
  cl: "frost",
  n: "Hailstones",
  rn: "Hail",
  c: "#2f7fb0",
  col: "#8fe3ff",
  i: FRI.hop,
  t: "Hops from enemy to enemy. Each hit chills, and three chills freeze.",
  tier: 0,
  base: { cnt: 3, mul: 0.65, hops: 2, leap: 150 },
  icons: { hops: FRI.hop, leap: I.line, pace: I.arrow, halves: I.fork, shards: I.fan, bite: I.ice, crush: I.hit, mix: I.ring, fall: FRI.rain, slam: FRI.rain },
  tree: [
    [
      "Hop",
      ["One more", "Each stone hops 1 more time", { hops: 1 }],
      ["Long leap", "Hops reach 50% farther", { leap: 75 }],
      ["Run-up", "Each hop makes the stone 7% stronger", { pace: 0.07 }],
      ["Skipping", "Each stone hops 2 more times", { hops: 2 }],
      ["Break up", "After its last hop a stone breaks in two. Each half hops 2 more times for 50% damage", { halves: 2 }],
    ],
    [
      "Ice",
      ["Hard hail", "Frozen enemies take 30% more damage from hail", { vfrz: 0.3 }],
      ["Splinters", "Freezing an enemy throws 3 splinters of ice for 30% damage", { shards: 3 }],
      ["Deep cold", "A stone's first hit chills twice", { bite: 1 }],
      ["Needles", "Freezing an enemy throws 3 more splinters", { shards: 3 }],
      ["Shatter", "Hitting a frozen enemy shatters its ice for 80% damage to all close by, once per enemy each cast", { crush: 0.8 }],
    ],
    [
      "Storm",
      ["Follow up", "Hits 25% harder on enemies another class hit this cast", { mix: 0.25 }],
      ["First flakes", "When the cast ends, 2 hailstones fall on chilled enemies for 50% damage", { fall: 2 }],
      ["Cold snap", "Enemies hit by hail take 6% more damage from everything", { cold: 0.06 }],
      ["Extra stone", "Throws 1 more stone", { cnt: 1 }],
      ["Hailstorm", "4 more hailstones fall when the cast ends, and each one hurts all close by", { fall: 4, slam: 1 }],
    ],
  ],
  show: [
    ["Hops", (w) => w.hops, String],
    ["Falling hail", (w) => w.fall, String],
    ["Splinters", (w) => w.shards, String],
  ],
  power: (s, w, e) => (w.mix && e.mk && e.mk != "frost" ? 1 + w.mix : 1),
  hit(s, w, e) {
    if (e.frz && w.crush && can(s.k, "crush" + e.id, 1) && can(s.k, "crush", 8)) {
      blast(s.k, e.x, e.y, s.d * w.crush, 58);
      fxChips(e.x, e.y, "#dff6ff", 9, 260);
      sfx("ice", { x: e.x });
    }
    const n = w.bite && !s.m.bit ? 2 : 1;
    s.m.bit = 1;
    if (frostbite(e, s.k, n) && w.shards && can(s.k, "shards", 3))
      for (let i = 0; i < w.shards; i++) {
        const q = child(s, (i * TAU) / w.shards + 0.5, 0.3, { x: e.x, y: e.y, max: 1, life: 0.7, seen: [e.id] });
        if (q) q.m.ice = 1;
      }
    const h = s.m.hop || 0;
    if (h < w.hops) {
      if (!hailHop(s, w.leap)) return;
      s.m.hop = h + 1;
      if (w.pace) pump(s, 1 + w.pace);
      return "pass";
    }
    if (!w.halves) return;
    const a = Math.atan2(s.vy, s.vx);
    for (const f of [-1, 1]) {
      const q = child(s, a + f * 0.9, 0.5, { r: 6, seen: [...s.seen] });
      if (q) hailHop(q, w.leap);
    }
    fxChips(s.x, s.y, "#8fd6f2", 6, 190);
    sfx("ice", { x: s.x });
    return "stop";
  },
  bounce: (s) => (s.m.hd = 0),
  kid: {
    hit(s, w, e) {
      if (s.m.ice) return "stop";
      frostbite(e, s.k);
      if ((s.m.hop = (s.m.hop || 0) + 1) > w.halves || !hailHop(s, w.leap)) return "stop";
      return "pass";
    },
    bounce: (s) => (s.m.hd = 0),
    art(s, an) {
      if (s.m.ice) {
        g.rotate(an);
        poly("#2f7fb0", 9, 0, -6, -4, -6, 4);
        poly("#f4fcff", 9, 0, -5, -2, -5, 1);
      } else {
        g.scale(0.7, 0.7);
        hailStone(hailUp(s));
      }
    },
  },
  end(w, k) {
    if (!w.fall) return;
    const L = foes.filter((e) => !e.dead && (e.ch || e.frz)).sort((a, b) => a.n - b.n),
      d = power(k) * 0.5;
    if (!L.length) return;
    showAt(midY(L), () => 0);
    const y0 = cs.pan;
    for (let i = 0; i < Math.min(9, w.fall); i++)
      soon(y0 + i * 0.09, () => {
        const e = [...L.slice(i % L.length), ...L].find((q) => !q.dead);
        if (!e) return;
        const x = e.x,
          y = e.y;
        put(k, "drop", { x, y });
        soon(0.24, () => {
          ring(x, y, w.slam ? 44 : 24, "#bfefff", 1);
          fxChips(x, y, "#dff6ff", 5, 190, -1.57, 2.6);
          if (i % 2 == 0) sfx("ice", { x });
          for (const q of w.slam ? within(x, y, 34) : [e]) sting(k, q, d, { re: 1, aff: 1 });
        });
      });
  },
  things: {
    pip: PIP,
    drop: {
      over: 1,
      life: 0.24,
      cap: 9,
      draw(t) {
        const q = cl(t.l / 0.24, 0, 1);
        if (t.off) return;
        el(t.x, t.y, 11 - q * 6, 5 - q * 3, "#0a182077");
        ln("#8fe3ff66", 7, t.x + q * 50, t.y - q * 260 - 40, t.x + q * 44, t.y - q * 230);
        g.translate(t.x + q * 44, t.y - q * 230);
        hailStone(0);
      },
    },
  },
  art: (s) => hailStone(hailUp(s)),
});

/* ---------- Snowball ---------- */
function snowArt(r, full) {
  el(0, 0, r, r, "#6fa6c0");
  el(-r * 0.06, -r * 0.08, r * 0.9, r * 0.9, full ? "#ffffff" : "#eef8fc");
  el(r * 0.4, r * 0.3, r * 0.22, r * 0.18, "#b4d8e8");
  el(-r * 0.38, r * 0.4, r * 0.17, r * 0.17, "#b4d8e8");
  el(r * 0.05, -r * 0.5, r * 0.13, r * 0.11, "#cfe8f2");
}
spell("snowball", {
  cl: "frost",
  n: "Snowball",
  rn: "Snow",
  c: "#4a8fb0",
  col: "#e6f7ff",
  i: FRI.ball,
  t: "Grows bigger and stronger the further it rolls, then bursts on its first enemy. If it rolls back to you, you kick it at the closest enemy, once.",
  tier: 1,
  base: { cnt: 1, mul: 1.55, sz: 1.2, boom: 62, kicks: 1, roll: 1.2, full: 2, splash: 0.5 },
  icons: { kicks: I.loop, roll: FRI.ball, full: FRI.ball, splash: I.sun, plow: I.line, toss: I.orbs, pop: I.hit, man: FRI.man, pile: FRI.pile, linger: I.glass, white: I.ice },
  tree: [
    [
      "Packed",
      ["Wet snow", "Grows 25% faster", { roll: 0.3 }],
      ["Big burst", "The burst reaches 25% farther", { boom: 15.5 }],
      ["Boulder", "Can grow to 3.5 times its size instead of 3", { full: 0.5 }],
      ["Slushy", "The burst hits for 60% of its damage instead of 50%", { splash: 0.1 }],
      ["Avalanche", "A full-grown ball rolls on through its first enemy and bursts a second time for 40% damage", { plow: 1 }],
    ],
    [
      "Snowfight",
      ["Handful", "The burst throws 2 small snowballs for 20% damage", { toss: 2 }],
      ["Armful", "The burst throws 2 more", { toss: 2 }],
      ["Splat", "Small snowballs burst too, for 40% of their damage", { pop: 0.4 }],
      ["Reload", "The burst throws 2 more", { toss: 2 }],
      ["Snowman", "Where it bursts, a snowman stands up and throws 6 snowballs for 20% damage each", { man: 1 }],
    ],
    [
      "Drift",
      ["Long slope", "2 more bounces, and you kick it back up 1 more time", { kicks: 1, bnc: 2 }],
      ["Snow pile", "The burst leaves a pile. Each other spell that flies into it sprays snow for 30% damage, up to 4 times", { pile: 0.3 }],
      ["Hard winter", "The pile stays for your next cast too", { linger: 1 }],
      ["Snowed in", "Enemies in the burst take 12% more damage from everything", { cold: 0.12 }],
      ["White-out", "The burst of a full-grown ball freezes everyone in it", { white: 1 }],
    ],
  ],
  show: [
    ["Full size", (w) => 1 + w.full, (v) => "x" + v],
    ["Burst share", (w) => w.splash, (v) => Math.round(v * 100) + "%"],
    ["Small snowballs", (w) => w.toss, String],
    ["Pile spray", (w, k) => w.pile && power(k) * w.pile, (v) => fmt(v)],
  ],
  rmax: 34,
  tail: 0.75,
  drip: ["#e6f7ff", 0.35],
  step(s, w, dt) {
    s.m.r0 ??= s.r;
    const g0 = s.m.g || 0;
    s.m.g = Math.min(w.full, g0 + ((dt * s.v) / 620) * w.roll);
    s.r = Math.min(36, s.m.r0 * (1 + s.m.g));
    if (g0 < w.full && s.m.g >= w.full) {
      ring(s.x, s.y, s.r + 22, "#ffffff", 1);
      sfx("gate", { x: s.x });
    }
  },
  power: (s) => 1 + (s.m.g || 0),
  // back at your feet: you kick it up the board again
  exit(s, w, why) {
    if (why != "out" || (s.m.kick || 0) >= w.kicks) return;
    s.m.kick = (s.m.kick || 0) + 1;
    s.y = K - 10;
    const t = nearest(s.x, s.y, null, 1e4);
    if (t) turnTo(s, t);
    else s.vy = -Math.abs(s.vy);
    s.b = Math.max(0, s.b - 3);
    ring(s.x, K, s.r + 20, "#ffffff");
    fxChips(s.x, K, "#ffffff", 5, 180, -1.57, 1.6);
    sfx("launcher", { x: s.x });
    return true;
  },
  hit(s, w, e) {
    const q = (s.m.g || 0) / w.full,
      full = q >= 1,
      r = w.boom * (0.75 + 0.35 * q * (w.full / 2)),
      d = s.d * (1 + (s.m.g || 0)) * w.splash;
    blast(s.k, s.x, s.y, d, r, { aff: 1, big: full });
    fxChips(s.x, s.y, "#ffffff", 7 + q * 9, 160 + q * 170, 0, TAU, 5 + q * 4);
    ring(s.x, s.y, r, "#ffffff", 1);
    for (const f of within(s.x, s.y, r)) {
      frostbite(f, s.k);
      if (full && w.white) freeze(f);
    }
    if (full) fxQuake(5);
    const a = Math.atan2(s.vy, s.vx);
    for (let i = 0; i < (s.m.set ? 0 : w.toss || 0); i++) child(s, a + (i - (w.toss - 1) / 2) * 0.55, 0.2, { r: 6, max: 2, life: 1.1, seen: [e.id] });
    if (w.pile && !s.m.set) put(s.k, "pile", { x: s.x, y: s.y, r: 20, d: s.d * w.pile, by: s, steps: w.linger ? 2 : 0 });
    if (w.man && !s.m.set) put(s.k, "man", { x: cl(s.x + (s.x > GX ? -42 : 42), XL + 18, XR - 18), y: s.y + 14, d: s.d });
    s.m.set = 1;
    if (full && w.plow && (s.m.plow = (s.m.plow || 0) + 1) <= w.plow) {
      s.d *= 0.4;
      return "pass";
    }
    return "stop";
  },
  kid: {
    hit(s, w, e) {
      frostbite(e, s.k);
      if (w.pop) blast(s.k, s.x, s.y, s.d * w.pop, 30);
      return "stop";
    },
    art: () => snowArt(6, 1),
  },
  things: {
    pip: PIP,
    pile: {
      cap: 4,
      touch(t, s) {
        if (s.k == t.k || s.sub || (t.hits = (t.hits || 0) + 1) > 4) return;
        blast(t.k, t.x, t.y, t.d, 52, { aff: 1 });
        fxChips(t.x, t.y, "#ffffff", 8, 210, -1.57, 2.2);
        if (t.hits == 4) fade(t);
      },
      draw(t) {
        const z = 1 - (t.hits || 0) * 0.17;
        el(t.x, t.y + 6, 24 * z, 9 * z, "#7fb0c6");
        el(t.x - 9 * z, t.y + 2, 11 * z, 8 * z, "#dceff6");
        el(t.x + 9 * z, t.y + 2, 12 * z, 8 * z, "#eaf6fb");
        el(t.x, t.y - 3, 12 * z, 9 * z, "#ffffff");
      },
    },
    man: {
      cap: 2,
      life: 2.2,
      hold: 1,
      tick: 0.32,
      ticks: 6,
      pulse(t) {
        const e = nearest(t.x, t.y, null, 700);
        if (!e) return;
        t.w = t.age;
        t.f = e.x < t.x ? -1 : 1;
        child(t, Math.atan2(e.y - t.y + 8, e.x - t.x), 0.2, { r: 6, y: t.y - 8, max: 1 });
        sfx("shot");
      },
      draw(t) {
        const q = Math.min(1, t.age * 5),
          a = Math.max(0, 1 - (t.age - (t.w ?? -9)) * 5),
          f = t.f || 1;
        g.translate(t.x + a * f * 3, t.y + 14);
        g.scale(q, q);
        el(0, 1, 15, 5, "#0a182066");
        ln("#6b4a34", 2.4, -8, -17, -17, -22);
        ln("#6b4a34", 2.4, 8, -17, 17, -22 - a * 9);
        el(0, -7, 13, 11, "#8fbcd0");
        el(-1, -8, 12, 10, "#fff");
        el(0, -23, 9.5, 9, "#8fbcd0");
        el(-0.6, -23.6, 8.8, 8.3, "#fff");
        box("#2f6fae", -8.5, -18, 17, 4, 2);
        el(-3, -25, 1.4, 1.7, "#1a2230");
        el(3, -25, 1.4, 1.7, "#1a2230");
        poly("#ff8a3c", 0, -23.5, f * 9, -21.5, 0, -20.5);
        box("#2a3550", -7.5, -33, 15, 3, 1);
        box("#2a3550", -5, -41, 10, 9, 1.5);
      },
    },
  },
  art(s, an, w) {
    g.rotate(T * 6);
    snowArt(10, 0);
    if ((s.m.g || 0) >= w.full) {
      circ(0, 0, 10.6, "#8fe3ff", 1);
      for (let i = 0; i < 3; i++) {
        ln("#9fd6ee", 0.9, -4.5, 0, 4.5, 0);
        g.rotate(Math.PI / 3);
      }
    }
  },
});

/* ---------- Ice skate ---------- */
function iceSpin(s, w) {
  if (!w.spin || !can(s.k, "spin", 12)) return;
  const r = w.reach;
  ring(s.x, s.y, r, "#a9e6fa");
  for (const e of within(s.x, s.y, r)) sting(s.k, e, s.d * w.spin);
  s.m.sp = T;
}
function layIce(s, w) {
  const l = s.m.l;
  s.m.l = [s.x, s.y];
  if (!l || !s.b || hyp(s.x - l[0], s.y - l[1]) < 8) return;
  // where it crosses ice that is already there
  if (w.eight)
    for (const t of thingsOf(s.k, "ice").slice(0, -1)) {
      const dx = s.x - l[0],
        dy = s.y - l[1],
        ex = t.x2 - t.x,
        ey = t.y2 - t.y,
        z = dx * ey - dy * ex;
      if (Math.abs(z) < 1) continue;
      const a = ((t.x - l[0]) * ey - (t.y - l[1]) * ex) / z,
        b = ((t.x - l[0]) * dy - (t.y - l[1]) * dx) / z;
      if (a < 0.02 || a > 0.98 || b < 0.02 || b > 0.98 || !can(s.k, "eight", 5)) continue;
      const x = l[0] + dx * a,
        y = l[1] + dy * a;
      blast(s.k, x, y, s.d * w.eight, 58, { aff: 1 });
      put(s.k, "star", { x, y });
      sfx("prism", { x });
      break;
    }
  put(s.k, "ice", { x: l[0], y: l[1], x2: s.x, y2: s.y, r: w.wide, steps: w.stay ? 2 : w.thorn ? 1 : 0 });
}
spell("skate", {
  cl: "frost",
  n: "Ice skate",
  rn: "Skate",
  c: "#3569b8",
  col: "#a9e6fa",
  i: FRI.skate,
  t: "Lays a trail of ice from its first bounce on. Your other spells that cross it speed up and hit harder.",
  tier: 2,
  base: { cnt: 1, mul: 2.6, sz: 1.2, glide: 0.12, uses: 2, reach: 50, wide: 6 },
  icons: { glide: I.arrow, uses: I.loop, wide: I.line, stay: I.glass, eight: FRI.eight, thorn: FRI.spikes, spin: FRI.spin, reach: FRI.spin, rift: FRI.spikes, spring: I.zig, seek: I.eye, duet: FRI.skate },
  tree: [
    [
      "Rink",
      ["Wide blade", "The trail is 60% wider", { wide: 3.6 }],
      ["Long glide", "2 more bounces, so a longer trail", { bnc: 2 }],
      ["Thick ice", "The trail stays for your next cast too", { stay: 1 }],
      ["Black ice", "The trail adds 8% more to each spell that crosses it", { glide: 0.08 }],
      ["Figure eight", "Each time the trail crosses itself, a star of ice bursts there for 50% damage, up to 5 times", { eight: 0.5 }],
    ],
    [
      "Edge",
      ["Sharp", "10% more damage", { mul: 0.1 }],
      ["Thin ice", "Enemies that step over the trail take 40% damage and are chilled", { thorn: 0.4 }],
      ["Pirouette", "It spins at each bounce and cuts enemies close by for 15% damage", { spin: 0.15 }],
      ["Wide spin", "Spins reach 50% farther and cut for 25% instead of 15%", { reach: 25, spin: 0.1 }],
      ["Ice break", "When the cast ends, spikes burst from the whole trail for 50% damage to every enemy on it or beside it", { rift: 0.5 }],
    ],
    [
      "Pair",
      ["Springy ice", "Spells that cross the trail get 1 more bounce, once each", { spring: 1 }],
      ["Good grip", "Each spell can use the trail 1 more time", { uses: 1 }],
      ["Guiding ice", "A spell's first crossing turns it toward the closest enemy", { seek: 1 }],
      ["Smooth ice", "The trail adds 5% more, and each spell can use it 1 more time", { glide: 0.05, uses: 1 }],
      ["Duet", "A second skate flies the mirrored way for 40% damage and lays its own trail", { duet: 0.4 }],
    ],
  ],
  show: [
    ["Trail boost", (w) => w.glide, (v) => "+" + Math.round(v * 100) + "%"],
    ["Uses per spell", (w) => w.uses, String],
    ["Spin damage", (w, k) => w.spin && power(k) * w.spin, (v) => fmt(v)],
  ],
  tail: 0.35,
  spawn(s, w) {
    if (!w.duet) return;
    const q = twin(s, -Math.PI - Math.atan2(s.vy, s.vx), w.duet);
    if (q) q.m.duo = 1;
  },
  step(s, w) {
    if (s.tr.length < 4) s.m.l = [s.x, s.y]; // jumped through a portal
    else if (!s.m.l || hyp(s.x - s.m.l[0], s.y - s.m.l[1]) > 56) layIce(s, w);
  },
  bounce(s, w) {
    if (s.b < 2) s.m.l = null; // the trail starts here
    layIce(s, w);
    iceSpin(s, w);
  },
  end(w, k) {
    if (!w.rift) return;
    const L = thingsOf(k, "ice");
    if (!L.length) return;
    showAt(midY(L), () => 0);
    const y0 = cs.pan;
    for (const t of L) t.up = t.age + y0;
    soon(y0, () => (fxQuake(6), sfx("freeze")));
    soon(y0 + 0.12, () => {
      sfx("boom_big");
      const seen = {};
      for (const t of L)
        for (const e of [...foes])
          if (!seen[e.id] && !e.dead && inThing(t, e.x, e.y, e.r + 14)) {
            seen[e.id] = 1;
            fxChips(e.x, e.y, "#dff6ff", 4, 200, -1.57, 1.6);
            sting(k, e, power(k) * w.rift, { re: 1, aff: 1 });
          }
    });
    soon(y0 + 0.45, () => 0); // time to see it
  },
  things: {
    pip: PIP,
    star: {
      life: 0.5,
      cap: 5,
      draw(t) {
        flake(t.x, t.y, 12 + Math.min(1, t.age * 6) * 22, 0.5);
      },
    },
    ice: {
      cap: 44,
      max: 90,
      walks: 1,
      touch(t, s, w) {
        // following the trail is one crossing at a time
        if (s.k == t.k || s.sub || (s.one.ice || 0) >= w.uses || T - (s.one.iceT ?? -9) < 0.3) return;
        s.one.iceT = T;
        t.hot = t.age;
        pump(s, 1 + w.glide);
        swift(s, 1.12);
        if (!s.one.ice) {
          if (w.spring) s.max++;
          const e = w.seek && nearest(s.x, s.y, null, 420);
          if (e) turnTo(s, e);
          sfx("wind", { x: s.x, v: 0.4 });
        }
        s.one.ice = (s.one.ice || 0) + 1;
        s.c = "#c9f3ff"; // from now on it glides
        ring(s.x, s.y, 22, "#e6fbff");
        fxChips(s.x, s.y, "#dff6ff", 3, 150, Math.atan2(s.vy, s.vx), 1);
      },
      walk(t, e, w) {
        if (!w.thorn) return;
        fxChips(e.x, e.y + e.r, "#dff6ff", 4, 150, -1.57, 1.8);
        sting(t.k, e, power(t.k) * w.thorn, { aff: 1 });
        frostbite(e, t.k);
      },
      draw(t) {
        const h = t.hot != null && t.age - t.hot < 0.35,
          c = h ? "#c4effb" : "#4793b8"; // solid, or the joints show
        ln(c, t.r * 1.5 + (h ? 4 : 0), t.x, t.y, t.x2, t.y2);
        ln("#e9fbff", 1.8, t.x, t.y, t.x2, t.y2);
        if (t.up == null || t.age < t.up || t.age > t.up + 0.45) return;
        const q = Math.sin(Math.PI * cl((t.age - t.up) / 0.45, 0, 1)) * 30,
          n = 3;
        for (let i = 0; i < n; i++) {
          const f = (i + 0.5) / n,
            x = t.x + (t.x2 - t.x) * f,
            y = t.y + (t.y2 - t.y) * f,
            v = q * (i % 2 ? 1 : 0.7),
            z = ((t.id + i) % 3) * 3 - 3;
          poly("#3f8fc0", x - 6, y + 3, x + z, y - v, x + 6, y + 3);
          poly("#eafaff", x - 5, y + 2, x + z, y - v, x, y + 2);
        }
      },
    },
  },
  art(s, an) {
    // a boot on a long curved blade, always right way up
    const f = Math.cos(an) < 0 ? -1 : 1,
      q = T - (s.m.sp ?? -9) < 0.25 ? Math.cos(T * 40) : 1;
    g.scale(1.25 * f * q, 1.25);
    g.rotate(cl(Math.atan2(s.vy, Math.abs(s.vx)), -0.7, 0.7) * 0.6);
    ln("#0f2a4a", 4.6, -9, 9, 8, 9, 11, 6);
    ln("#f2fcff", 2.4, -9, 9, 8, 9, 11, 6);
    ln("#cfeefa", 1.8, -5, 4, -5, 9);
    ln("#cfeefa", 1.8, 5, 4, 5, 9);
    poly("#1d3f86", -8, -10, 1, -10, 2, -3, 9, 0, 10, 5, -8, 5);
    poly("#6fa8f0", -6.5, -8.5, -0.5, -8.5, 0.5, -2, 7.5, 1, 8, 3.5, -6.5, 3.5);
    ln("#fff", 2.6, -8, -10, 1.5, -10);
  },
});

/* ---------- Frost bell ---------- */
// one ring of cold. m: how wide and how strong, compared with the big bell
function toll(k, x, y, d, w, m = 1, again) {
  const r = w.toll * m;
  ring(x, y, r, "#bfd8ff", m > 1.5 ? 1 : 0, { l: 0.45, m: 0.45 });
  ring(x, y, r * 0.55, "#eef5ff");
  for (const e of within(x, y, r)) {
    sting(k, e, d * w.knell);
    if (frostbite(e, k) && w.shock && !e.dead) sting(k, e, d * w.shock);
  }
  if (w.after && !again)
    soon(0.5, () => {
      ring(x, y, r, "#8fb0f0", 0, { l: 0.4, m: 0.4 });
      for (const e of within(x, y, r)) sting(k, e, d * w.knell * w.after);
    });
}
function ringHand(t, w, all) {
  if ((t.rung || 0) >= 1 + (w.twiceRung || 0) || !can(t.k, "hand", 10)) return;
  t.rung = (t.rung || 0) + 1;
  t.hot = t.age;
  toll(t.k, t.x, t.y, t.d, w, 0.7 + (w.loud || 0), 1);
  sfx("crystal", { x: t.x });
  if (w.choir && !all) thingsOf(t.k, "hand").forEach((q, i) => q != t && soon(0.09 * (i + 1), () => ringHand(q, w, 1)));
}
function bellArt(c = "#8fa8e0") {
  el(0, 10, 3, 3, "#f4f8ff");
  poly("#27396e", -4, -10, 4, -10, 7.5, 3, 12, 9.5, -12, 9.5, -7.5, 3);
  poly(c, -3, -8.6, 3, -8.6, 6, 3, 9.4, 7.8, -9.4, 7.8, -6, 3);
  poly("#eef4ff", -2.6, -7.5, -0.6, -7.5, -2.8, 4, -6.4, 6.4, -4.6, 3);
  el(0, -10.5, 2.6, 2.6, "#eef4ff");
}
spell("bell", {
  cl: "frost",
  n: "Frost bell",
  rn: "Bell",
  c: "#5a7fb8",
  col: "#bfd8ff",
  i: FRI.bell,
  t: "Every bounce rings out a wave of cold. An enemy rung three times freezes.",
  tier: 3,
  base: { cnt: 1, mul: 1.65, sz: 1.4, toll: 75, knell: 0.32 },
  icons: { toll: FRI.wave, knell: FRI.bell, swell: FRI.wave, great: FRI.bell, shock: I.hit, direct: I.ice, after: FRI.wave, carol: I.gem, hand: FRI.bells, loud: FRI.wave, twiceRung: I.loop, choir: FRI.bells },
  tree: [
    [
      "Bronze",
      ["Bigger bell", "Rings reach 12% farther", { toll: 9 }],
      ["Lively", "2 more bounces", { bnc: 2 }],
      ["Swell", "Each ring is 3% wider and stronger than the one before", { swell: 0.03 }],
      ["Deep tone", "Rings hit for 38% of its damage instead of 32%", { knell: 0.06 }],
      ["Midnight", "Every 5th ring is a great toll: 60% wider and twice as strong", { great: 1 }],
    ],
    [
      "Peal",
      ["Cold shock", "An enemy frozen by a ring takes 50% extra damage at once", { shock: 0.5 }],
      ["Struck", "A direct hit chills too", { direct: 1 }],
      ["Brittle", "Frozen enemies take 30% more damage from the bell", { vfrz: 0.3 }],
      ["Afterglow", "Each ring sounds again half a second later for 25% of the damage", { after: 0.25 }],
      ["Carol", "When the cast ends, every frozen enemy rings out for 50% damage to all around it, up to 6", { carol: 0.5 }],
    ],
    [
      "Choir",
      ["Hand bells", "Its first 2 rings that reach an enemy hang a small bell there. Another spell that touches it rings it, 30% smaller and weaker", { hand: 2 }],
      ["Third bell", "Hangs 1 more hand bell", { hand: 1 }],
      ["Encore", "Each hand bell can ring twice per cast", { twiceRung: 1 }],
      ["Loud and clear", "Hand bells ring as wide and strong as the big one", { loud: 0.3 }],
      ["Full choir", "Hangs 2 more hand bells, and ringing one rings them all, up to 10 rings per cast", { choir: 1, hand: 2 }],
    ],
  ],
  show: [
    ["Ring size", (w) => w.toll, String],
    ["Ring damage", (w, k) => power(k) * w.knell, (v) => fmt(v)],
    ["Hand bells", (w) => w.hand, String],
  ],
  bounce(s, w) {
    if (!can(s.k, "toll", 24)) return;
    const n = (cs.tolls = (cs.tolls || 0) + 1),
      great = w.great && n % 5 == 0,
      m = 1 + (w.swell || 0) * Math.min(12, n - 1);
    s.m.sw = T;
    toll(s.k, s.x, s.y, s.d * (great ? 2 : 1) * m, w, m * (great ? 1.6 : 1));
    if (great) {
      sfx("combo", { n: 3 });
      fxWave(s.x, s.y, w.toll * m * 1.6, "#bfd8ff", 0.5, 12);
      fxQuake(4);
    }
    sfx("crystal", { x: s.x });
    if (w.hand && within(s.x, s.y, w.toll).length && thingsOf(s.k, "hand").length < Math.min(6, w.hand) && !thingsOf(s.k, "hand").some((t) => hyp(t.x - s.x, t.y - s.y) < 40))
      put(s.k, "hand", { x: s.x, y: s.y, d: s.d });
  },
  hit(s, w, e) {
    if (w.direct) frostbite(e, s.k);
  },
  end(w, k) {
    if (!w.carol) return;
    const L = foes.filter((e) => !e.dead && e.frz).slice(0, 6);
    if (!L.length) return;
    showAt(midY(L), () => sfx("combo", { n: 5 }));
    const y0 = cs.pan;
    L.forEach((e, i) =>
      soon(y0 + 0.08 * i, () => {
        ring(e.x, e.y, w.toll, "#eef5ff", 1, { l: 0.45, m: 0.45 });
        sfx("crystal", { x: e.x });
        for (const f of within(e.x, e.y, w.toll)) sting(k, f, power(k) * w.carol);
      }),
    );
    soon(y0 + 0.08 * L.length + 0.25, () => 0);
  },
  things: {
    pip: PIP,
    hand: {
      cap: 6,
      r: 20,
      touch(t, s, w) {
        if (s.k != t.k && !s.sub) ringHand(t, w);
      },
      draw(t, w) {
        const a = t.age - (t.hot ?? -9);
        glow("#bfd8ff", t.x, t.y, 22, 0.35 * t.a);
        g.globalAlpha = t.a * ((t.rung || 0) >= 1 + (w.twiceRung || 0) && a > 0.5 ? 0.45 : 1);
        g.translate(t.x, t.y - 9);
        g.rotate(a < 0.9 ? Math.sin(a * 26) * 0.6 * (1 - a / 0.9) : 0);
        g.translate(0, 9);
        g.scale(0.85, 0.85);
        bellArt("#c3d4ff");
      },
    },
  },
  art(s) {
    const a = T - (s.m.sw ?? -9);
    g.rotate(a < 0.5 ? Math.sin(a * 34) * 0.7 * (1 - a * 2) : Math.sin(T * 8) * 0.15);
    bellArt();
  },
});

/* ---------- Heart of winter ---------- */
const heartHold = (t, w) => t.d * w.hold;
function plantHeart(k, x, y, d, w) {
  const t = put(k, "heart", { x, y, r: w.near * Math.sqrt(w.size), d });
  if (!t) return;
  ring(x, y, t.r, "#d6ecff", 1);
  if (w.numb) for (const e of within(x, y, t.r)) vuln(e, "cold", w.numb);
  if (w.beats) soon(1.65, () => 0); // the cast waits for its beats
  return t;
}
function heartBurst(t, w, share) {
  const r = w.near * (w.burst || 1),
    full = share >= 1;
  blast(t.k, t.x, t.y, (t.d + (t.sum || 0)) * (1 + (w.solid || 0)), r, { big: 1, aff: 1 });
  ring(t.x, t.y, r * Math.sqrt(w.size), "#ffffff", 1);
  fxWave(t.x, t.y, r * Math.sqrt(w.size), "#d6ecff", 0.5, 8 + share * 10);
  fxChips(t.x, t.y, "#bfe0ff", 10 + share * 10, 230 + share * 130, 0, TAU, 7);
  fxQuake(4 + share * 6);
  if (full) fxFreeze(0.05);
  sfx("ice", { x: t.x });
  if (w.solid) for (const e of within(t.x, t.y, r * Math.sqrt(w.size))) freeze(e);
  for (let i = 0; i < (w.icicles || 0); i++) child(t, (i * TAU) / w.icicles + 0.26, 0.2, { max: 1, life: 1 });
}
spell("winter", {
  cl: "frost",
  n: "Heart of winter",
  rn: "Winter",
  c: "#6a8fd0",
  col: "#d6ecff",
  i: I.heart,
  t: "Plants a frozen heart on the first enemy it hits. It stores part of all damage dealt near it and bursts when the cast ends.",
  tier: 4,
  base: { cnt: 1, mul: 2.5, sz: 1.3, near: 80, soak: 0.05, hold: 3 },
  icons: { near: I.ring, soak: I.drop, hold: I.heart, burst: I.sun, spill: FRI.crack, beats: I.heart, thump: I.ice, rush: I.arrow, solid: I.ice, numb: I.eye, lure: I.swirl, icicles: I.fan, toil: I.skull, sister: I.heart },
  tree: [
    [
      "Hunger",
      ["Wide reach", "Its circle and its burst are 15% wider", { near: 12 }],
      ["Hungry", "Stores 10% of the damage near it instead of 5%", { soak: 0.05 }],
      ["Deep well", "Can store 50% more", { hold: 1.5 }],
      ["Harvest", "Each enemy that dies near it adds 50% of the spell's damage to the store", { toil: 0.5 }],
      ["Overflow", "A full heart bursts at once and starts filling again, once per cast", { spill: 1 }],
    ],
    [
      "Beat",
      ["Heartbeat", "Beats 3 times, for 8% damage to all in its circle", { beats: 3, thud: 0.08 }],
      ["Cold blood", "Each beat chills", { thump: 1 }],
      ["Racing", "Beats twice as fast and 3 more times", { beats: 3, race: 1 }],
      ["Pounding", "Each beat is 25% stronger than the one before", { rush: 0.25 }],
      ["Deep freeze", "The burst freezes everyone it hits and is 20% stronger", { solid: 0.2 }],
    ],
    [
      "Frost",
      ["Numb", "Enemies in the circle of a new heart take 8% more damage from everything", { numb: 0.08 }],
      ["Lure", "Other spells that enter its circle turn to an enemy inside", { lure: 1 }],
      ["Icicles", "The burst throws 4 icicles for 20% damage", { icicles: 4 }],
      ["Icy crown", "The burst throws 4 more icicles", { icicles: 4 }],
      ["Sister heart", "A second heart grows in the next thickest crowd, 40% as strong", { sister: 0.4 }],
    ],
  ],
  show: [
    ["Damage stored", (w) => w.soak, (v) => Math.round(v * 100) + "%"],
    ["Stores up to", (w, k) => power(k) * w.hold, (v) => fmt(v)],
    ["Icicles", (w) => w.icicles, String],
  ],
  drip: ["#d6ecff", 0.2],
  hit(s, w, e) {
    // at its feet, so it hides neither the enemy nor its number
    const t = plantHeart(s.k, e.x, e.y + e.r + 12, s.d, w);
    sfx("freeze", { x: s.x });
    if (w.sister && t && can(s.k, "sister", 1)) {
      let b = null,
        n = 0;
      for (const e of foes)
        if (!e.dead && hyp(e.x - t.x, e.y - t.y) > t.r * 1.3) {
          const q = within(e.x, e.y, t.r).length;
          if (q > n) ((n = q), (b = e));
        }
      if (b) {
        beams.push({ p: [t.x, t.y, b.x, b.y + b.r + 12], l: 0.35, m: 0.35, w: 5, c: "#d6ecff" });
        plantHeart(s.k, b.x, b.y + b.r + 12, s.d * w.sister, w);
      }
    }
    return "stop";
  },
  death(e, w) {
    if (!w.toil) return;
    for (const k of acts())
      for (const t of thingsOf(k, "heart")) if (WS[k] == w && inThing(t, e.x, e.y, e.r)) t.sum = Math.min(heartHold(t, w), (t.sum || 0) + t.d * w.toil);
  },
  things: {
    pip: PIP,
    heart: {
      cap: 4,
      over: 1,
      tick: 0.25,
      pulse(t, w) {
        if (!w.beats || (!w.race && t.n % 2) || (t.bt || 0) >= w.beats) return;
        t.bt = (t.bt || 0) + 1;
        t.hot = t.age;
        ring(t.x, t.y, t.r, "#a8c8ff");
        sfx("hit_frost", { x: t.x });
        for (const e of within(t.x, t.y, t.r)) {
          sting(t.k, e, t.d * w.thud * (1 + (w.rush || 0) * (t.bt - 1)));
          if (w.thump) frostbite(e, t.k);
        }
      },
      touch(t, s, w) {
        if (!w.lure || s.k == t.k || s.sub) return;
        const L = within(t.x, t.y, t.r).filter((e) => !s.seen.includes(e.id));
        if (!L.length) return;
        turnTo(s, L.reduce((a, e) => (hyp(e.x - s.x, e.y - s.y) < hyp(a.x - s.x, a.y - s.y) ? e : a)));
        ring(s.x, s.y, 18, "#d6ecff");
      },
      soak(t, e, d, w) {
        if (t.age < (t.mute || 0)) return;
        const m = heartHold(t, w);
        t.sum = Math.min(m, (t.sum || 0) + d * w.soak);
        if (t.sum < m) return;
        if (!t.full) {
          t.full = 1;
          sfx("rune", { x: t.x });
          ring(t.x, t.y, 34, "#ffffff", 1);
        }
        if (w.spill && !t.spilt) {
          t.spilt = 1;
          t.mute = t.age + 0.12;
          heartBurst(t, w, 1);
          t.sum = t.full = 0;
        }
      },
      end(t, w) {
        showAt(t.y, () => {
          fade(t);
          heartBurst(t, w, cl((t.sum || 0) / heartHold(t, w), 0, 1));
        });
      },
      draw(t, w) {
        const q = cl((t.sum || 0) / heartHold(t, w), 0, 1),
          b = Math.max(0, 1 - (t.age - (t.hot ?? -9)) * 4),
          z = (0.85 + q * 0.35) * (1 + b * 0.25 + Math.sin(T * (6 + q * 14)) * 0.05) * Math.min(1, t.age * 6);
        circ(t.x, t.y, t.r, "#d6ecff55", 1.6, [3, 7]);
        g.translate(t.x, t.y);
        // how full it is, as an arc around it
        circ(0, 0, 21, "#0f1c3acc", 5);
        if (q > 0.01) {
          g.strokeStyle = q >= 1 ? "#ffffff" : "#8fd0ff";
          g.lineWidth = 3;
          g.beginPath();
          g.arc(0, 0, 21, -Math.PI / 2, -Math.PI / 2 + TAU * q);
          g.stroke();
        }
        g.scale(z, z);
        heartArt(q);
      },
    },
  },
  kid: {
    hit: () => "stop",
    art(s, an) {
      g.rotate(an);
      poly("#4a6fb8", 11, 0, -7, -4.5, -7, 4.5);
      poly("#f4faff", 11, 0, -6, -2.4, -6, 1);
    },
  },
  art() {
    g.scale(0.85, 0.85);
    heartArt(0.5);
  },
});
function heartArt(q) {
  poly("#22386e", 0, 15, -14.5, -1, -13, -9, -7, -13, 0, -8, 7, -13, 13, -9, 14.5, -1);
  poly("#6a9be8", 0, 12, -12, -1.5, -10.8, -8, -6.6, -10.6, 0, -5.5, 6.6, -10.6, 10.8, -8, 12, -1.5);
  poly("#b8d8ff", 0, 12, -12, -1.5, -10.8, -8, -6.6, -10.6, 0, -5.5);
  poly("#ffffff", -9, -2, -8.4, -6.4, -5.6, -7.8, -3.4, -5, -5, -1);
  // light breaks through as it fills
  g.globalAlpha *= 0.3 + q * 0.7;
  ln("#ffffff", 1 + q * 1.6, 1, -5, 4, -0.5, -0.5, 3, 1.5, 9);
}
