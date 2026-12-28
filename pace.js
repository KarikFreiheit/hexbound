/* Hexbound: how long a cast lasts, how it ends, and that every enemy can be hit. Loaded after game.js: only definitions here. */

/* ---------- Time ----------
   The first seconds of a cast play as they are. After PACE.calm seconds everything in flight speeds up, gently at first.
   Long boards fly a little faster from the start. After PACE.stop seconds nothing new is born: what flies finishes its way at
   full speed, so every hit you see still counts. PACE.fuse is only a safety net on top of that. */
const PACE = { calm: 2.4, stop: 7.5, fuse: 3, home: 0.36, top: 9 };
const haste = (t) => {
  const u = Math.max(0, t - PACE.calm);
  return (1 + (LEN - 1) * 0.1) * Math.min(shots.length > 90 ? 5 : PACE.top, 1 + u * 0.7 + u * u * 0.28);
};

// the cast has gone on long enough: whoever still waits leaves the staff now, and nothing splits any more
function wrapUp() {
  if (cs.wrap || cs.rt < PACE.stop) return;
  if (line.length) return void line.forEach((q) => (q.t = 0));
  cs.wrap = 1;
  for (const s of shots) s.life = Math.min(s.life, 6);
}

/* ---------- The end of a cast ----------
   Nobody left to hit: spells turn to light and fly back to the wizard. */
let lights = []; // { x, y, c, w bend, t, m }
const boardEmpty = () => !run.bs && !foes.some((e) => !e.dead && e.k != "image");
function callHome() {
  cs.home = PACE.home;
  lights = [];
  for (const s of shots.slice(-40)) lights.push({ x: s.x, y: cl(s.y, cam + 20, cam + H), c: shotCol(s), w: rr(-70, 70), t: 0, m: rr(0.22, 1) * PACE.home });
  if (lights.length) sfx("heal", { v: 0.5 });
  stillAir();
}
// takes everything out of the air at once
function stillAir() {
  shots = [];
  line = [];
  lates = [];
  boomQ = [];
  for (const t of things) if (thingDef(t)?.hold) fade(t);
}
function stepLights(dt) {
  for (const q of lights) q.t += dt;
  lights = lights.filter((q) => q.t < q.m);
}
function drawLights() {
  for (const q of lights) {
    const at = (u) => {
        const v = u * u,
          b = Math.sin(u * Math.PI) * q.w;
        return [q.x + (PX - q.x) * v + b, q.y + (K - 6 - q.y) * v];
      },
      u = q.t / q.m,
      [x, y] = at(u),
      [a, b] = at(Math.max(0, u - 0.16));
    ln(q.c, 3, a, b, x, y);
    glow(q.c, x, y, 16);
    glow("#ffffff", x, y, 6);
  }
}

/* ---------- Every enemy can be hit ----------
   For walls and pieces a shot is never wider than BODY, so it fits through every gap a small one fits through.
   For enemies it is as big as it looks. */
const BODY = 9;
// enemies that no straight cast from here can touch, for a shot of radius r with n bounces
function outOfReach(r = 8, n = 7, tries = 96) {
  let left = foes.filter((e) => !e.dead && e.k != "image");
  const o = { x: 0, y: 0, vx: 0, vy: 0, r, ...FLY };
  for (let i = 0; i < tries && left.length; i++) {
    const a = -0.12 - ((i * 0.6180339) % 1) * (Math.PI - 0.24);
    Object.assign(o, FLY, { x: PX, y: GY(), vx: Math.cos(a) * TUNE.speed, vy: Math.sin(a) * TUNE.speed });
    for (let j = 0, b = 0; j < 2400 && left.length; j++) {
      o.jump = 0;
      if (move(o, STEP / TUNE.speed) && ++b > n) break;
      if (o.y > K + 12 || o.sunk) break;
      if (j % 2) continue;
      for (let z = left.length; z--; ) {
        const e = left[z],
          d = e.r + r;
        if (sdOk(e.sd, o.sd) && Math.abs(e.y - o.y) < d && (e.x - o.x) ** 2 + (e.y - o.y) ** 2 < d * d) left.splice(z, 1);
      }
    }
  }
  return left;
}
// a map of this board: every spot (12 px wide) that some straight cast passes within n bounces
const WAY = 12;
let wayN = 0,
  wayS = 0,
  ways = [];
function mapWays(n = 8, tries = 150) {
  wayN = Math.ceil(W / WAY);
  wayS = wayN * (Math.ceil((K - FT) / WAY) + 2);
  ways = new Uint8Array(wayS * (run.sd ? 2 : 1)); // the other side has a map of its own
  const o = { x: 0, y: 0, vx: 0, vy: 0, r: BODY };
  for (let i = 0; i < tries; i++) {
    const a = -0.12 - ((i * 0.6180339) % 1) * (Math.PI - 0.24);
    Object.assign(o, FLY, { x: PX, y: GY(), vx: Math.cos(a) * TUNE.speed, vy: Math.sin(a) * TUNE.speed });
    for (let j = 0, b = 0; j < 2400; j++) {
      o.jump = 0;
      if (move(o, STEP / TUNE.speed) && ++b > n) break;
      if (o.y > K + 12 || o.sunk) break;
      if (j % 2) ways[((o.y - FT) / WAY | 0) * wayN + (o.x / WAY | 0) + (o.sd ? wayS : 0)] = 1;
    }
  }
}
// does a cast pass an enemy of radius r that stands here?
function onWay(x, y, r, sd = 0) {
  if (sd == 2) return onWay(x, y, r) || onWay(x, y, r, 1);
  const at = sd ? wayS : 0,
    m = r + 4,
    i1 = Math.min(wayN - 1, (x + m) / WAY | 0);
  for (let j = Math.max(0, (y - m - FT) / WAY | 0); j <= (y + m - FT) / WAY; j++)
    for (let i = Math.max(0, (x - m) / WAY | 0); i <= i1; i++)
      if (ways[at + j * wayN + i] && hyp((i + 0.5) * WAY - x, (j + 0.5) * WAY + FT - y) < m) return 1;
  return 0;
}
// enemies stand where spells can go: whoever landed in a dead corner takes a better place in the same row. Where a whole far row
// lies in the dark, they stand one row nearer
function outOfCorners() {
  const lost = () => foes.filter((e) => !e.dead && !["boss", "image", "rider"].includes(e.k) && !e.gp && !onWay(e.tx, e.ty, e.r, e.sd));
  mapWays();
  for (let p = 0; p < 3; p++) {
    const L = lost();
    if (!L.length) return;
    if (p == 1) mapWays(12, 260);
    for (const e of L) {
      const { tx, ty, fy, n } = e;
      if (p == 2 && n > 3) e.n = Math.min(n, turns()) - 1;
      let ok = p == 1 && onWay(tx, ty, e.r, e.sd);
      for (let i = 0; i < 20 && !ok; i++) {
        if (i > 4) e.fy = null; // first close by, then anywhere in the row
        place(e, Math.min(e.n, turns()));
        ok = onWay(e.tx, e.ty, e.r, e.sd);
      }
      if (!ok) Object.assign(e, { tx, ty, fy, n });
      if (!ok && p == 2 && e.sd == 1) sdBack(e); // no way there: it comes over to your side
    }
  }
}
// before you aim: whoever is about to strike from a place that nothing reaches is moved, and if that does not help the piece in the
// way goes
function freeTheLost() {
  const at = foes.map((e) => [e, e.x, e.y]);
  outOfCorners();
  for (const e of foes) ((e.x = e.tx), (e.y = e.ty));
  // the piece only goes when a closer look finds no way either
  for (let t = 0; t < 4; t++) {
    const near_ = () => foes.filter((e) => !e.dead && e.k != "image" && (e.k == "boss" || e.n <= 2) && !onWay(e.tx, e.ty, e.r, e.sd));
    if (!near_().length) break;
    mapWays(9, 200);
    const L = near_();
    if (!L.length) break;
    for (const e of L) {
      if (t > 1 && e.sd == 1) {
        sdBack(e);
        continue;
      }
      if (t > 0 || e.k == "boss") {
        let b = null,
          bd = 1e9;
        for (const o of objs) {
          if (o.gone || !(e.k == "boss" ? ["wall", "bump", "veil", "bx", "flip"] : ["wall", "bump", "veil"]).includes(o.t) || o.l > 200) continue; // the piece a stage is about stays
          const d = hyp(o.x - e.x, o.y - e.y) - (o.l || 0) / 2 + (o.y < e.y ? 60 : 0);
          if (d < bd) ((bd = d), (b = o));
        }
        if (b) objs = objs.filter((o) => o != b);
      }
      if (e.k != "boss") {
        for (let i = 0; i < 12; i++) if ((place(e, Math.min(e.n, turns())), onWay(e.tx, e.ty, e.r, e.sd))) break;
        e.x = e.tx;
        e.y = e.ty;
      }
    }
  }
  for (const [e, x, y] of at) if (e.x != x || e.y != y) ((e.x = e.tx), (e.y = e.ty));
}
