/* Hexbound: combat effects. The rules in game.js call the fx* functions here; draw() in art.js paints them.
 The idea: few effects, each with a job. Everything is capped, merged and ranked by importance, and the
 small stuff steps back by itself when a lot is going on (FX.load) or the phone struggles (FX.q). */

const STREAKS = [
  // kills in one cast, name, colour
  [6, "Spellstorm", "#8ff5ff"],
  [12, "Rampage", "#7dffa0"],
  [20, "Cataclysm", "#ffd45e"],
  [32, "Annihilation", "#ff9a3c"],
  [50, "Extinction", "#ff6b9a"],
  [80, "Archmage", "#d6a8ff"],
];
const FX = {
  q: 1, // quality, 0.35 to 1, follows the measured frame time
  load: 0, // how busy the screen is, 0 to 1
  amb: 1, // what small ambient effects multiply themselves by
  ms: 16.7,
  base: 16.7,
  stop: 0, // hit-stop left, seconds
  stopT: -9,
  t: 0, // real time, never frozen
  z: 1,
  zt: 1,
  zl: 0,
  zx: 0,
  zy: 0,
  punch: 0,
  ox: 0,
  oy: 0,
  kx: 0,
  ky: 0,
  rec: 0, // wizard recoil
  burst: 0, // staff burst
  flinch: 0,
  hurtA: 0, // red edges after taking damage
  gold: 0, // coloured edges while a power is in use
  tier: -1,
  kt: [], // times of recent kills
  boss: null, // the boss death scene
  entry: 0,
  rush: 0,
};
let fxNums = [],
  fxBits = [],
  fxBooms = [],
  fxWaves = [],
  fxCorpses = [],
  fxPain = null,
  fxHealT = null;
const fxJigs = new WeakMap(),
  fxGaps = new Map(),
  fxGapO = new WeakMap(),
  fxSprs = {};

/* ---------- Helpers ---------- */
// a drawing made once and reused
const fxSpr = (k, w, h, f) => {
  let c = fxSprs[k];
  if (!c) {
    c = fxSprs[k] = document.createElement("canvas");
    c.width = w;
    c.height = h;
    f(c.getContext("2d"), w, h);
  }
  return c;
};
// true at most once every s seconds for the same key (an object or a word)
const fxGap = (k, s) => {
  const m = typeof k == "object" ? fxGapO : fxGaps;
  if (FX.t - (m.get(k) ?? -9) < s) return 0;
  m.set(k, FX.t);
  return 1;
};
const fxN = (n) => Math.max(1, Math.round(n * FX.amb * (calm ? 0.5 : 1))),
  fxSeen = (y, m = 60) => y > cam - m && y < cam + H + m && !sdHid();
const fxJig = (e) => {
  let j = fxJigs.get(e);
  if (!j) fxJigs.set(e, (j = { x: 0, y: 0, vx: 0, vy: 0, s: 0, vs: 0, ft: -9 }));
  return j;
};
// freezes the action for a few frames. Rationed, so a storm of big hits does not stutter
const fxFreeze = (s, force) => {
  if (calm || (!force && FX.t - FX.stopT < 0.5)) return;
  FX.stopT = FX.t;
  FX.stop = Math.max(FX.stop, s);
};
const fxZoom = (x, y, z, l) => {
  if (calm) return;
  FX.zx = x;
  FX.zy = y;
  FX.zt = z;
  FX.zl = l;
};
const fxQuake = (n) => {
  shake = Math.max(shake, n);
};
const fxFlare = (a, c) => {
  if (calm) return;
  flash = Math.max(flash, a);
  flashC = c;
};

/* ---------- Text ---------- */
// words on the board, only where something happened. Two sizes, two at a time, never the same word twice at once
const say = (s, x, y, c = "#fff", z = 16, l = 0.7) => {
  const big = z >= 20;
  y -= 17; // the damage number stands right above the enemy, the word goes over it
  if (!fxGap(s, 1.4) || (!big && (FX.load > 0.75 || !fxSeen(y)))) return;
  z = big ? 21 : 15;
  l = Math.min(l, 1.1);
  const near = texts.find((t) => Math.abs(t.y - y) < 24 && Math.abs(t.x - x) < 110);
  if (near && !big) return;
  if (near) texts.splice(texts.indexOf(near), 1);
  if (texts.length > 1) {
    if (!big) return;
    texts.shift();
  }
  texts.push({ s, x, y, c, z, l, m: l, big });
};
// one number per enemy: hits that land close together add up instead of piling on
function fxNum(e, d, cr, blk, c) {
  let t = null;
  for (const n of fxNums) if (n.e == e) t = n;
  if (!t) fxNums.push((t = { e, v: 0, cr: 0, blk: 1, t0: FX.t, on: 0 }));
  if (FX.t - t.t0 > 1.1) ((t.t0 = FX.t), (t.v = 0), (t.cr = 0)); // a long beating starts a new sum
  t.v += d;
  t.cr = Math.max(t.cr, cr);
  if (!blk) t.blk = 0;
  t.c = t.cr ? "#ffc23c" : c || "#fff";
  t.x = e.x - 5;
  t.y = e.y - e.r - 9;
  t.l = 0.55;
  t.p = FX.t;
  t.f = Math.min(1, (t.v / e.mx) * (e.k == "boss" ? 8 : 1));
}
function drawNums() {
  const cap = Math.round((9 - 4 * FX.load) * (0.5 + FX.q / 2));
  for (const t of fxNums) t.pr = t.f + t.cr * 0.3 + (t.e.el ? 0.3 : 0) + (t.e.k == "boss" ? 2 : 0) + (t.on ? 0.35 : 0);
  if (fxNums.length > 1) fxNums.sort((a, b) => b.pr - a.pr);
  let n = 0;
  for (let i = 0; i < fxNums.length; i++) {
    const t = fxNums[i];
    let ok = n < cap && fxSeen(t.y, 0) && (t.f > 0.05 + 0.2 * FX.load || t.cr || fxNums.length < 4);
    // half its width, so that two numbers never run into each other and none is cut off at the edge
    const s = t.blk ? "block" : fmt(t.v) + (t.cr > 1 ? "!!" : t.cr ? "!" : "");
    t.w = s.length * (13 + 13 * Math.sqrt(t.f) + Math.min(2, t.cr) * 4) * 0.31;
    for (let j = 0; ok && j < i; j++)
      if (fxNums[j].on && Math.abs(fxNums[j].x - t.x) < t.w + fxNums[j].w && Math.abs(fxNums[j].y - t.y) < 21) ok = false;
    t.on = ok ? 1 : 0;
    if (!ok) continue;
    n++;
    const a = FX.t - t.p,
      z = (13 + 13 * Math.sqrt(t.f) + Math.min(2, t.cr) * 4) * (1 + 0.45 * Math.max(0, 1 - a / 0.12)),
      x = cl(t.x, t.w + 4, W - t.w - 4),
      y = Math.max(t.y - (0.55 - t.l) * 22, cam + TOP + 14);
    g.globalAlpha = Math.min(1, t.l * 5);
    // the burst behind a number is kept for the few that matter most
    if (t.cr && t.f > 0.5 && n < 3 && (t.cr > 1 || t.e.el || n < 2)) {
      const q = z * 2.1;
      g.drawImage(starSpr(), x - q, y - z * 0.36 - q * 0.7, q * 2, q * 1.4);
    }
    txt(s, x, y, t.blk ? "#b9d8c0" : t.c, Math.round(z));
  }
  g.globalAlpha = 1;
}
// the big moments. The words go to the one message line at the top (ui.js); a kill streak only colours the kill count
function fxTitle(a, b, c, pr, l = 1.6, lo) {
  if (lo && !b) return;
  note(a + (b ? "<br>" + b : ""), { k: "big", c, pr, l: Math.max(1.8, l) });
}

/* ---------- Sprites ---------- */
const starSpr = () =>
  fxSpr("star", 128, 96, (k) => {
    k.translate(64, 48);
    k.scale(1, 0.74);
    for (const [c, s] of [
      ["#120a1c", 1],
      ["#e0421f", 0.9],
      ["#ff7a2c", 0.68],
    ]) {
      k.fillStyle = c;
      k.beginPath();
      for (let i = 0; i < 22; i++) {
        const a = (i * TAU) / 22,
          r = (i % 2 ? 40 : 54 + (i % 4) * 4) * s;
        k.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      k.fill();
    }
  });
const raySpr = (c) =>
  fxSpr("ray" + c, 256, 256, (k) => {
    const d = k.createRadialGradient(128, 128, 10, 128, 128, 128);
    d.addColorStop(0, c);
    d.addColorStop(1, c + "00");
    k.fillStyle = d;
    for (let i = 0; i < 12; i++) {
      const a = (i * TAU) / 12,
        w = i % 2 ? 0.07 : 0.14;
      k.beginPath();
      k.moveTo(128, 128);
      k.arc(128, 128, 128, a - w, a + w);
      k.fill();
    }
  });
const ballSpr = (c) =>
  fxSpr("ball" + c, 128, 128, (k) => {
    const d = k.createRadialGradient(64, 64, 0, 64, 64, 64);
    d.addColorStop(0, "#fffbe8");
    d.addColorStop(0.34, "#fff0b0");
    d.addColorStop(0.62, c);
    d.addColorStop(0.86, c + "aa");
    d.addColorStop(1, c + "00");
    k.fillStyle = d;
    k.fillRect(0, 0, 128, 128);
  });
// coloured screen edges
const edgeSpr = (c) =>
  fxSpr("edge" + c, 98, 185, (k) => {
    k.scale(98 / 185, 1);
    const d = k.createRadialGradient(92.5, 92.5, 62, 92.5, 92.5, 132);
    d.addColorStop(0, c + "00");
    d.addColorStop(0.45, c + "55");
    d.addColorStop(1, c);
    k.fillStyle = d;
    k.fillRect(0, 0, 185, 185);
  });
const fxEdges = (c, a) => {
  if (a < 0.02) return;
  g.globalAlpha = Math.min(1, a);
  g.drawImage(edgeSpr(c), -9, -9, W + 18, H + 18);
  g.globalAlpha = 1;
};
// the number of casts until an enemy strikes. Drawn above every effect
function fxBadges() {
  for (const e of foes) {
    if (e.dead || e.nb || e.k == "boss" || e.k == "image" || e.go != null || e.age < 0.35 || !fxSeen(e.y)) continue;
    const th = e.k == "thief",
      q = e.n <= 1 && !th,
      c = th ? "#ffd45e" : q ? "#ff4a63" : e.n == 2 ? "#ffb52e" : e.frz || e.rsh == run.casts ? "#8fdcff" : "#8a86a0",
      j = fxJig(e),
      s = 13 * (q ? 1 + Math.sin(T * 8) * 0.12 : 1);
    const p = fxSpr("n" + e.n + c, 52, 52, (k) => {
      for (const [f, r] of [
        ["#120a1c", 18],
        [c, 14.8],
      ]) {
        k.fillStyle = f;
        k.beginPath();
        k.arc(26, 26, r, 0, TAU);
        k.fill();
      }
      k.font = cf(22, 800);
      k.textAlign = "center";
      k.fillStyle = q ? "#fff" : "#120a1c";
      k.fillText(e.n, 26, 34);
    });
    g.drawImage(p, e.x + e.r * 0.85 + j.x - s, e.y - e.r * 0.95 + j.y - s, s * 2, s * 2);
  }
}
document.fonts?.ready?.then?.(() => {
  for (const k in fxSprs) if (k[0] == "n") delete fxSprs[k];
});

// weak ones pale, strong ones dark with armour and a bright rim. Baked into the sprite, so it costs nothing
let rimC = null;
function fxRim(c, k, z, e) {
  k.save();
  k.setTransform(1, 0, 0, 1, 0, 0);
  k.globalCompositeOperation = "source-atop";
  k.fillStyle = z > 1 ? "#3a0a3044" : z ? "#00000000" : "#ffffff2e";
  k.fillRect(0, 0, 150, 150);
  k.restore();
  if (z > 1) dressed(e);
  if (!z) return;
  // a copy of the shape in one colour, stamped around the picture
  rimC ??= document.createElement("canvas");
  rimC.width = rimC.height = 150;
  const q = rimC.getContext("2d"),
    ring_ = (col, d) => {
      q.globalCompositeOperation = "source-over";
      q.clearRect(0, 0, 150, 150);
      q.drawImage(c, 0, 0);
      q.globalCompositeOperation = "source-in";
      q.fillStyle = col;
      q.fillRect(0, 0, 150, 150);
      k.save();
      k.setTransform(1, 0, 0, 1, 0, 0);
      k.globalCompositeOperation = "destination-over";
      for (let i = 0; i < 12; i++) k.drawImage(rimC, Math.cos((i * TAU) / 12) * d, Math.sin((i * TAU) / 12) * d);
      k.restore();
    };
  ring_("#120a1c", z > 1 ? 3.5 : 2.6);
  if (z > 1) ring_(e.el ? ELITE[e.mod]?.c || "#ffd45e" : RIM, 2.6);
}
// enemies are many small shapes, so each pose is drawn once and kept. All their wiggles loop every 2 pi seconds
let foeSpr = {},
  foeSprN = 0;
const fxFoeReset = () => ((foeSpr = {}), (foeSprN = 0));
function fxFoe(e, hot) {
  if (FX.bake || e.k == "boss" || e.k == "image" || e.k == "rider" || e.full) return false;
  const n = hot ? 4 : 64,
    f = Math.floor(((((e.frz ? 1 : e.ph) / TAU) % 1) + 1) * n) % n,
    cold = !hot && (e.vu?.cold || e.ch) ? 1 : 0,
    k = [e.k, e.w, hot ? "h" : cold ? "c" : "", e.gn > 0 && e.gs ? e.gs : 0, e.small || 0, foeTier(e), e.el ? e.mod : 0, e.pr ? 1 : 0, e.cl || 0, e.gw || 0, e.thin || dpPose(e), LID ? 1 : 0, MAD ? 1 : 0, f].join();
  let c = foeSpr[k];
  if (!c) {
    if (++foeSprN > 520) fxFoeReset();
    c = foeSpr[k] = document.createElement("canvas");
    c.width = c.height = 150;
    const g0 = g,
      L = LID,
      M = MAD;
    g = c.getContext("2d");
    g.setTransform(2.5, 0, 0, 2.5, 75, 80);
    FX.bake = hot ? 2 : 1;
    const o = { ...e, r: 16, x: 0, y: 0, ph: (f / n) * TAU, age: 9, dead: 1, hit: 0, lid: L, mad: M, vu: cold ? { cold: 1 } : 0 };
    foe(o, 1);
    FX.bake = 0;
    if (!hot) fxRim(c, g, foeTier(e), e);
    g = g0;
    LID = L;
    MAD = M;
  }
  g.drawImage(c, -30, -32, 60, 60);
  return true;
}
document.fonts?.ready?.then?.(fxFoeReset);

/* ---------- Building blocks ---------- */
const puff = (x, y, c, n = 6, v = 90) => {
    if (!fxSeen(y)) return;
    n = Math.min(fxN(n), 60 * FX.q * (1.2 - FX.load * 0.7) - parts.length);
    for (let i = 0; i < n; i++) {
      const a = R() * TAU,
        s = rr(0.3, 1) * v;
      parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: rr(0.2, 0.55), c, r: rr(1.5, 4) });
    }
  },
  // rings close to a fresh one of the same colour are skipped, so a crowd reads as one pulse
  ring = (x, y, r, c, fill, o) => {
    if (!fxSeen(y, 150) || (rings.length > 16 && r < 80)) return;
    for (const q of rings) if (q.c == c && q.l > q.m * 0.6 && hyp(q.x - x, q.y - y) < 26) return;
    rings.push({ x, y, r, c, l: 0.35, m: 0.35, fill, ...o });
  };
// solid chips that fly and fall. a is the direction, w how wide they spread
function fxChips(x, y, c, n, v, a = 0, w = TAU, z = 5) {
  if (!fxSeen(y)) return;
  n = Math.min(fxN(n), 110 * FX.q - fxBits.length);
  for (let i = 0; i < n; i++) {
    const q = a + (R() - 0.5) * w,
      s = rr(0.35, 1) * v,
      l = rr(0.35, 0.7);
    fxBits.push({
      x,
      y,
      vx: Math.cos(q) * s,
      vy: Math.sin(q) * s - 40,
      l,
      m: l,
      c: i % 3 ? c : "#fff",
      r: rr(0.5, 1) * z,
      a: R() * TAU,
      w: rr(-14, 14),
    });
  }
}
const fxWave = (x, y, r, c, l = 0.6, w = 14) => {
  if (fxWaves.length < 5) fxWaves.push({ x, y, r, c, l, m: l, w });
};

/* ---------- Events ---------- */
function fxRound(first) {
  fxNums = [];
  fxBooms = [];
  fxWaves = [];
  fxCorpses = [];
  texts = [];
  FX.tier = -1;
  FX.kt = [];
  FX.boss = null;
  FX.rush = 0;
  FX.zl = 0;
  FX.stop = 0;
  if (first && foes.some((e) => e.k == "boss")) FX.entry = 1;
}
function fxCast() {
  if (banner) banner.l = Math.min(banner.l, 0.25); // do not cover the shot
  FX.rec = 1;
  FX.burst = 1;
  FX.ky += calm ? 0 : 3;
}
// a spell leaves the staff
function fxMuzzle(k) {
  FX.rec = Math.max(FX.rec, 0.55);
  FX.burst = Math.max(FX.burst, 0.6);
  if (!fxGap("muz", 0.07)) return;
  const x = PX + Math.cos(aim) * 34,
    y = K + 34 + Math.sin(aim) * 34;
  rings.push({ x, y, r: 20, c: COL[k], l: 0.18, m: 0.18, a: aim, flat: 1 });
  fxChips(x, y, COL[k], 2, 260, aim, 0.9, 3);
}
function fxBounce(s) {
  if (FX.load > 0.6 || sdHid() || !fxGap("bnc", 0.03)) return;
  rings.push({ x: s.x, y: s.y, r: 9 + s.r, c: shotCol(s), l: 0.16, m: 0.16 });
}
// things a spell flies through each have their own mark
function fxThing(t, x, y, o, s) {
  if (sdHid() || !fxGap(o || t, 0.1)) return;
  if (t == "portal") {
    const c = "#c79bff";
    ring(x, y, 46, c, 0, { in: 1, l: 0.28, m: 0.28 });
    for (let i = 0; i < fxN(5); i++) {
      const a = (i * TAU) / 5 + T * 3;
      fxBits.push({ x, y, vx: Math.cos(a) * 170, vy: Math.sin(a) * 170, l: 0.3, m: 0.3, c, r: 4, a, w: 9 });
    }
  }
  if (t == "kick") {
    const a = Math.atan2(s.vy, s.vx);
    fxChips(x, y, "#5ff5e0", 5, 420, a, 0.5, 5);
    rings.push({ x, y, r: 34, c: "#5ff5e0", l: 0.25, m: 0.25, a, flat: 1 });
  }
  if (t == "gate") rings.push({ x: o.x, y: o.y, r: o.l / 2 + 10, c: "#5ff5e0", l: 0.25, m: 0.25, a: Math.PI / 2, flat: 1 });
  if (t == "rune") {
    rings.push({ x: o.x, y: o.y, r: 50, c: "#ffb52e", l: 0.35, m: 0.35, dia: 1 });
    fxChips(o.x, o.y, "#ffd45e", 4, 220, -Math.PI / 2, 2, 4);
  }
}
// an enemy is hit: it flinches away from the blow and its number grows
function fxHit(e, d, o, cr, blk, c) {
  const j = fxJig(e),
    f = Math.min(1, d / e.mx),
    bs = e.k == "boss",
    p = o.s ? [o.s.vx, o.s.vy] : o.at ? [e.x - o.at.x, e.y - o.at.y] : [0, -1],
    q = hyp(p[0], p[1]) || 1,
    v = (bs ? 45 : 70 + 190 * f) * (blk ? 0.4 : 1);
  j.vx = cl(j.vx + (p[0] / q) * v, -260, 260);
  j.vy = cl(j.vy + (p[1] / q) * v, -260, 260);
  j.vs = Math.max(j.vs, bs ? 2.5 : 4 + 6 * f);
  if (T - j.ft > 0.35) j.ft = T;
  if (sdHid()) return; // on the side you do not see its shadow flinches, that is all
  fxNum(e, d, cr, blk, c);
  if (cr && f > 0.25 && fxGap("crit", 0.05)) {
    fxChips(e.x, e.y, "#ffc23c", 5, 300, Math.atan2(p[1], p[0]), 1.4, 5);
    FX.punch = Math.max(FX.punch, 0.012);
  }
  if (bs && f > 0.05) {
    fxFreeze(0.05);
    fxQuake(4 + Math.min(6, f * 40));
    if (fxGap("bosshit", 0.12)) fxChips(e.x, e.y, foeCol(e), 7, 280, Math.atan2(-p[1], -p[0]), 1.8, 6);
  } else if ((e.el || cr > 1) && f > 0.6) fxFreeze(0.035);
}
function fxKill(e, o) {
  const col = foeCol(e),
    j = fxJig(e),
    v = o.s ? [o.s.vx, o.s.vy] : o.at ? [e.x - o.at.x, e.y - o.at.y] : [j.vx, j.vy || -1],
    a = Math.atan2(v[1], v[0]),
    el = e.el || e.k == "brute";
  if (fxCorpses.length < 12 && fxSeen(e.y))
    fxCorpses.push({ e, vx: Math.cos(a) * (el ? 150 : 240), vy: Math.sin(a) * (el ? 150 : 240), l: 0.13, m: 0.13 });
  fxChips(e.x, e.y, col, el ? 16 : 7, el ? 380 : 270, a, 2.2, 3 + e.r * 0.24);
  ring(e.x, e.y, e.r * (el ? 3 : 1.9), col);
  if (el) {
    fxFreeze(0.05);
    fxQuake(5);
  }
  // several at once
  FX.kt = FX.kt.filter((t) => FX.t - t < 0.14);
  FX.kt.push(FX.t);
  if (FX.kt.length == 5) {
    fxFreeze(0.06);
    fxQuake(7);
    FX.punch = Math.max(FX.punch, 0.03);
  }
  let i = FX.tier;
  while (STREAKS[i + 1] && combo >= STREAKS[i + 1][0]) i++;
  if (i > FX.tier) {
    FX.tier = i;
    fxTitle(STREAKS[i][1], "", STREAKS[i][2], 1, 0.95, 1);
    FX.punch = Math.max(FX.punch, 0.02 + i * 0.008);
    fxQuake(4 + i * 1.6);
    if (i > 1) fxFreeze(0.05 + i * 0.01);
  }
}
// the last enemy on the board
function fxLast(e) {
  slow = Math.max(slow, 0.55);
  fxFreeze(0.09, 1);
  fxZoom(e.x, e.y, 1.17, 0.6);
  fxWave(e.x, e.y, 210, foeCol(e), 0.5, 12);
  fxQuake(7);
}
function fxBossDie(e) {
  slow = 0.9;
  FX.boss = { e, x: e.x, y: e.y, t: 0, n: 0, c: foeCol(e) };
  fxFreeze(0.14, 1);
  fxZoom(e.x, e.y, 1.22, 1.35);
  fxFlare(0.6, "255,255,255");
  fxQuake(12);
}
const fxBusy = () => FX.boss && FX.boss.t < 1.5;
// flash core, fireball, shockwave, then smoke. Blasts on top of each other become one bigger blast
function fxBoom(x, y, r, w, big) {
  fxQuake(big ? 8 : 2.5);
  if (!fxSeen(y, r)) return;
  for (const b of fxBooms)
    if (b.m - b.l < 0.1 && hyp(b.x - x, b.y - y) < Math.max(b.r, r) * 0.55) {
      b.r = Math.min(Math.max(b.r, r) * 1.06, 190);
      b.big = b.big || big;
      return;
    }
  if (fxBooms.length >= (big ? 14 : Math.round(5 + 5 * FX.q))) return;
  const c = (w && COL[w]) || "#ff8a2c",
    l = big ? 0.55 : 0.4;
  fxBooms.push({ x, y, r, c, big, l, m: l, a: R() * TAU });
  fxChips(x, y, c, big ? 12 : 4, r * 5, 0, TAU, big ? 6 : 4);
  if (big) FX.punch = Math.max(FX.punch, 0.02);
}
function fxHeal(h) {
  if (!fxHealT || fxHealT.l < 0.2) fxHealT = { v: 0, p: 0 };
  fxHealT.v += h;
  fxHealT.l = 0.9;
  fxHealT.p = FX.t;
}
// you take damage: one running total, red edges, the wizard is knocked back
function fxHurt(q) {
  if (!fxPain) fxPain = { v: 0 };
  fxPain.v += q;
  fxPain.l = 1;
  fxPain.p = FX.t;
  const f = q / maxHp();
  FX.hurtA = Math.min(1, FX.hurtA + 0.35 + f * 2);
  FX.flinch = 1;
  FX.ky += calm ? 0 : 4 + f * 20;
  fxQuake(Math.min(15, 5 + f * 45));
  fxChips(GX, K + 30, "#ff4a63", 7, 260, -Math.PI / 2, 2.4, 5);
  if (f > 0.18) fxFreeze(0.07);
}
function fxPhoenix() {
  FX.hurtA = 0;
  fxFreeze(0.16, 1);
  slow = Math.max(slow, 0.5);
  fxFlare(0.8, "255,180,70");
  fxWave(GX, K + 20, 520, "#ffb52e", 0.9, 26);
  fxWave(GX, K + 20, 300, "#ffe9a8", 0.7, 14);
  fxChips(GX, K + 20, "#ffb52e", 30, 520, -Math.PI / 2, 2.2, 7);
  FX.phx = 1.1;
  fxTitle("Phoenix", "You rise again", "#ffb52e", 4, 1.5);
  fxQuake(12);
}
function fxClear(sub) {
  fxTitle("Board cleared", sub, "#5ff5e0", 2, 1.3);
  fxWave(GX, K, 760, "#5ff5e0", 0.8, 20);
}
function fxEnd() {
  FX.rush = 1.6;
  fxTitle("World's end", "", "#ff6b7f", 3, 1.2);
  fxQuake(14);
}

/* ---------- Every step ---------- */
const fxAge = (L, dt) => {
  let n = 0;
  for (const q of L) if ((q.l -= dt) > 0) L[n++] = q;
  L.length = n;
};
// returns true while the action is frozen
function fxStep(dt) {
  FX.t += dt;
  FX.punch *= 0.84;
  FX.kx *= 0.84;
  FX.ky *= 0.84;
  FX.hurtA = Math.max(0, FX.hurtA - dt * 1.7);
  FX.gold += ((over_ && mode != "menu" ? 1 : 0) - FX.gold) * 0.12;
  if (FX.phx > 0) FX.phx -= dt;
  if (FX.zl > 0) FX.zl -= dt;
  const zt = FX.zl > 0 && mode != "aim" ? FX.zt : 1;
  FX.z += (zt - FX.z) * (zt > 1 ? 0.2 : 0.1);
  if (Math.abs(FX.z - 1) < 0.002) FX.z = 1;
  if (FX.stop > 0) {
    FX.stop -= dt;
    return true;
  }
  FX.rec *= 0.86;
  FX.burst *= 0.88;
  FX.flinch *= 0.9;
  const l = Math.min(1, shots.length / 80 + fxBooms.length / 16 + fxNums.length / 60 + rings.length / 50);
  FX.load += (l - FX.load) * (l > FX.load ? 0.2 : 0.04);
  FX.amb = FX.q * (1 - 0.7 * FX.load);
  const d = slow > 0 ? dt * 0.45 : dt; // slow motion slows the debris too
  for (const L of [fxNums, fxBits, fxBooms, fxWaves, fxCorpses]) fxAge(L, d);
  if (fxPain && (fxPain.l -= dt) <= 0) fxPain = null;
  if (fxHealT && (fxHealT.l -= dt) <= 0) fxHealT = null;
  for (const b of fxBits) {
    b.x += b.vx * d;
    b.y += b.vy * d;
    b.vx *= 0.96;
    b.vy = b.vy * 0.96 + 420 * d;
    b.a += b.w * d;
  }
  for (const b of fxCorpses) {
    b.e.x += b.vx * d;
    b.e.y += b.vy * d;
  }
  for (const e of foes) {
    const j = fxJigs.get(e);
    if (!j) continue;
    // a damped spring for the knock, another for the squash
    j.vx += (-j.x * 420 - j.vx * 20) * d;
    j.vy += (-j.y * 420 - j.vy * 20) * d;
    j.x = cl(j.x + j.vx * d, -9, 9);
    j.y = cl(j.y + j.vy * d, -9, 9);
    j.vs += (-j.s * 620 - j.vs * 17) * d;
    j.s = cl(j.s + j.vs * d, -0.3, 0.3);
  }
  if (FX.rush > 0) {
    FX.rush -= dt;
    fxQuake(4);
  }
  if (FX.entry) {
    const b = foes.find((e) => e.k == "boss");
    if (!b || mode == "fire") FX.entry = 0;
    else if (b.age > 0.42) {
      // the boss lands
      FX.entry = 0;
      fxQuake(14);
      fxJig(b).vs = 9;
      fxWave(b.x, b.y + b.r * 0.8, 230, foeCol(b), 0.6, 16);
      fxChips(b.x, b.y + b.r, THEME[run.w].b, 22, 380, -Math.PI / 2, 2.8, 8);
      FX.punch = 0.03;
      snd(60, 0.5, "sawtooth", 0.12, 30);
    }
  }
  const B = FX.boss;
  if (B) {
    // cracks open, bursts run over the body, then everything goes up
    B.t += dt;
    cam += (cl(B.y - (TOP + K) * 0.42, FT - TOP, 0) - cam) * 0.1;
    const n = Math.floor(B.t / 0.13);
    if (!B.end) for (const q of picks) q.l += dt; // loot messages wait for the finale
    if (B.t < 0.95 && n > B.n) {
      B.n = n;
      const x = B.x + rr(-38, 38),
        y = B.y + rr(-34, 34);
      fxBooms.push({ x, y, r: 34 + n * 3, c: B.c, l: 0.4, m: 0.4, a: R() * 6 });
      fxChips(x, y, B.c, 5, 300, 0, TAU, 6);
      fxQuake(6 + n);
      snd(110 + n * 18, 0.18, "sawtooth", 0.07, 45);
    }
    if (B.t >= 0.95 && !B.end) {
      B.end = 1;
      fxBooms.push({ x: B.x, y: B.y, r: 170, c: B.c, big: 1, l: 0.8, m: 0.8, a: 0 });
      fxWave(B.x, B.y, 720, B.c, 0.9, 30);
      fxWave(B.x, B.y, 420, "#ffffff", 0.6, 12);
      fxChips(B.x, B.y, B.c, 46, 720, 0, TAU, 12);
      fxFlare(0.9, "255,255,255");
      fxQuake(18);
      FX.punch = 0.07;
      snd(70, 0.9, "sawtooth", 0.14, 24);
    }
    if (B.t > 1.9) FX.boss = null;
  }
}
// quality follows the real frame time. The screen's own refresh rate is the yardstick
function fxPerf(ms) {
  if (ms < 4 || ms > 200) return;
  FX.base = Math.min(FX.base * 1.0004, ms, 34);
  FX.ms += (ms - FX.ms) * 0.08;
  const lim = Math.max(20, FX.base * 1.25);
  FX.q = cl(FX.q + (FX.ms > lim ? -0.012 : 0.002), 0.35, 1);
}

/* ---------- Drawing ---------- */
// camera: smooth shake, kicks and zoom. Returns [scale, x, y] in board units
function fxCam() {
  const s = calm ? 0 : Math.min(18, shake) * 0.5,
    t = FX.t * 60;
  FX.ox = s > 0.25 ? s * Math.sin(t * 1.1) * Math.cos(t * 0.37) : 0;
  FX.oy = (s > 0.25 ? s * Math.cos(t * 0.93 + 1) * Math.cos(t * 0.41) : 0) + FX.ky;
  const z = Math.max(FX.z + (calm ? 0 : FX.punch), 1 + (Math.max(Math.abs(FX.ox), Math.abs(FX.oy)) * 2.1) / W),
    zoomed = FX.z > 1.002,
    fx = zoomed ? FX.zx : W / 2,
    fy = zoomed ? cl(FX.zy - cam, TOP, H) : H / 2,
    q = FC.z; // the camera has stepped back
  return [z * q, (FX.ox - (z - 1) * fx) * q + (W / 2) * (1 - q), (FX.oy - (z - 1) * fy - cam * z) * q + TOP * (1 - q)];
}
// below the enemies: streaks behind anyone rushing you
function fxUnder() {
  for (const e of foes)
    if (e.go != null && e.go <= 0 && e.k != "thief") {
      const dx = GX - e.x,
        dy = K + 14 - e.y,
        q = hyp(dx, dy) || 1,
        c = foeCol(e);
      for (const [k, w] of [
        [70, 0.5],
        [38, 1.1],
      ]) {
        g.globalAlpha = 0.35;
        ln(c, e.r * w, e.x - (dx / q) * k, e.y - (dy / q) * k, e.x, e.y);
      }
      g.globalAlpha = 1;
    }
}
function fxBodies() {
  for (const b of fxCorpses) {
    const a = b.l / b.m;
    g.globalAlpha = 1;
    foe(b.e, a);
  }
  const B = FX.boss;
  if (B && !B.end) {
    const e = B.e;
    e.x = B.x + Math.sin(B.t * 70) * (2 + B.t * 6);
    e.y = B.y;
    fxJig(e).ft = Math.sin(B.t * 40) > 0.3 ? T : -9;
    foe(e, 1 + B.t * 0.16);
    add(1);
    g.globalAlpha = cl(B.t, 0, 0.85);
    g.save();
    g.translate(B.x, B.y);
    g.rotate(B.t * 1.4);
    const q = 60 + B.t * 190;
    g.drawImage(raySpr("#ffffff"), -q, -q, q * 2, q * 2);
    g.restore();
    g.globalAlpha = 1;
    add(0);
  }
}
const fxEase = (f) => 1 - (1 - f) ** 3;
function fxOverFoes() {
  // blasts
  for (const b of fxBooms) {
    if (!fxSeen(b.y, b.r)) continue;
    const f = 1 - b.l / b.m,
      R1 = b.r;
    if (f < 0.55) {
      const q = R1 * (0.45 + 0.6 * fxEase(f / 0.55));
      g.globalAlpha = (1 - f / 0.55) * (b.big ? 0.95 : 0.8) * (1 - FX.load * 0.35);
      g.drawImage(ballSpr(b.c), b.x - q, b.y - q, q * 2, q * 2);
    }
    if (f > 0.25 && (b.big || (FX.load < 0.5 && FX.q > 0.6)))
      for (let i = 0; i < (b.big ? 5 : 3); i++) {
        const a = b.a + (i * TAU) / (b.big ? 5 : 3),
          k = (f - 0.25) / 0.75,
          d = R1 * (0.35 + 0.4 * k);
        glow("#3a2a3c", b.x + Math.cos(a) * d, b.y + Math.sin(a) * d - k * 16, R1 * (0.45 + 0.2 * k), 0.42 * (1 - k));
      }
    g.globalAlpha = 1 - f;
    circ(b.x, b.y, R1 * (0.3 + 0.78 * fxEase(f)), f < 0.25 ? "#ffffff" : b.c, (b.big ? 11 : 5) * (1 - f) + 0.6);
    g.globalAlpha = 1;
    if (f < 0.16 && !calm) {
      add(1);
      glow("#ffffff", b.x, b.y, R1 * (b.big ? 1.25 : 0.8), b.big ? 0.9 : 0.6);
      add(0);
    }
  }
  for (const r of rings) {
    if (!fxSeen(r.y, 150)) continue;
    const f = cl(1 - r.l / (r.m || 0.35), 0, 1),
      z = r.r * (r.in ? 1 - fxEase(f) : fxEase(Math.max(0.05, f)));
    if (r.fill) glow(r.c, r.x, r.y, z * 1.2, 0.5 * (1 - f));
    g.globalAlpha = 1 - f * f;
    if (r.flat || r.dia) {
      g.save();
      g.translate(r.x, r.y);
      g.rotate(r.dia ? Math.PI / 4 : r.a);
      if (r.dia) {
        g.strokeStyle = r.c;
        g.lineWidth = 5 * (1 - f) + 1;
        g.strokeRect(-z * 0.7, -z * 0.7, z * 1.4, z * 1.4);
      } else {
        g.scale(0.34, 1);
        circ(0, 0, z, r.c, 6 * (1 - f) + 1);
      }
      g.restore();
    } else circ(r.x, r.y, z, r.c, 5 * (1 - f) + 1);
    g.globalAlpha = 1;
  }
  for (const w of fxWaves) {
    const f = 1 - w.l / w.m;
    g.globalAlpha = 0.8 * (1 - f);
    circ(w.x, w.y, w.r * fxEase(f), w.c, w.w * (1 - f) + 1);
    g.globalAlpha = 1;
  }
  // chips, one path per colour would be nicer still, but they are few
  for (const b of fxBits) {
    if (!fxSeen(b.y)) continue;
    const q = b.r * Math.min(1, (b.l / b.m) * 1.8),
      c = Math.cos(b.a) * q,
      s = Math.sin(b.a) * q;
    poly(b.c, b.x + c, b.y + s, b.x - s * 0.8, b.y + c * 0.8, b.x - c * 0.7, b.y - s * 0.7);
  }
}
// on the board but above the enemies' badges: words and numbers near the wizard
function fxWords() {
  drawNums();
  for (const t of texts) {
    if (!fxSeen(t.y, 20)) continue;
    const a = t.m - t.l;
    g.globalAlpha = Math.min(1, t.l * 4);
    t.w ??= ((g.font = cf(t.z, 800)), g.measureText(t.s).width / 2 + 8); // stays inside the screen
    txt(t.s, cl(t.x, Math.min(t.w, W / 2), Math.max(W - t.w, W / 2)), Math.max(t.y, cam + TOP + 12), t.c, Math.round(t.z * (a < 0.1 ? 1.3 - a * 3 : 1)));
  }
  g.globalAlpha = 1;
  if (fxPain) {
    const a = FX.t - fxPain.p,
      f = cl(fxPain.v / maxHp(), 0, 1);
    g.globalAlpha = Math.min(1, fxPain.l * 4);
    txt("-" + fmt(fxPain.v), GX, K - 34, "#ff5a70", Math.round((26 + 22 * f) * (1 + 0.4 * Math.max(0, 1 - a / 0.12))));
    g.globalAlpha = 1;
  }
  if (fxHealT && fxHealT.v >= 1) {
    g.globalAlpha = Math.min(1, fxHealT.l * 4);
    txt("+" + Math.round(fxHealT.v), GX + 62, K + 22, "#7dffa0", 20 + (FX.t - fxHealT.p < 0.08 ? 4 : 0));
    g.globalAlpha = 1;
  }
}
// fixed to the screen, over the board
function fxScreen() {
  if (!run || mode == "home") return;
  if (FX.gold > 0.02) fxEdges(run ? pwC() : "#ffa81e", FX.gold * 0.3);
  const low = run.hp / maxHp();
  if (low < 0.3 && run.hp > 0) {
    const b = calm ? 0.5 : Math.max(0, Math.sin(FX.t * 5.4)) ** 3; // a heartbeat
    fxEdges("#d0142c", 0.28 + 0.34 * b);
  }
  if (FX.rush > 0) fxEdges("#a00820", Math.min(0.75, FX.rush));
  fxEdges("#e0203c", FX.hurtA * 0.9);
}
