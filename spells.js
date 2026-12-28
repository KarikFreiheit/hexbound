/* Hexbound: the spell engine. The spells themselves live in sp_flame.js, sp_frost.js, sp_arcane.js and sp_shadow.js.
   Loaded after data.js and before game.js: only definitions here, nothing runs until a cast.

   ---------- How to write a spell ----------
   spell("coals", {
     cl: "flame", n: "Skipping coals", rn: "Coal",      // rn: first word of its relics' names
     c: "#c4522a", col: "#ff8a3c", i: I.flame,           // c: icon and menus, col: light on the board
     t: "One short sentence.", tier: 0,                  // 0 free, 1 to 4: 80 / 350 / 1200 / 5000 essence
     base: { cnt: 3, mul: 0.9, patch: 1 },               // starting stats; make up your own names for your trick
     tree: [["Branch", ["Node", "What it does", { patch: 0.5 }], ...5 nodes], ...3 or 4 branches], // the fourth is "Wild": steps that change behaviour
     bounce(s, w, b) { put(s.k, "patch", { x: s.x, y: s.y, d: s.d * 0.3 * w.patch }) },
     things: { patch: { r: 24, cap: 12, steps: 1, tick: 0.5, foe(t, e, w) { sting(t.k, e, t.d) },
                        walk(t, e, w) { sting(t.k, e, t.d) }, draw(t, w) { glow("#ff7a2c", t.x, t.y, t.r, 0.6 * t.a) } } },
     art(s, an, w) { el(0, 0, 9, 9, "#ff8a3c") },        // about 10 units big, turned to face right only if you rotate(an)
   })
   Optional: icons: { patch: I.sun } (tree pictures for your own stats), show: [["Patch size", (w) => w.patch, String]] (the
   before and after numbers in Skills), noRel: ["bnc"] (relic stats that do nothing for it: mul cnt bnc sz cr), most: 12 (shots
   per cast; more turn into damage), rmax: 28 (largest radius), smax: 3.6 (largest size), kids: 24, booms: 30,
   cuts: 40 (caps per cast), noLead: 1 (its shots are never the path echo copies), tail: 0.6 (width of the tail, 0 none),
   trail(s, w) (draw your own, in board coordinates), drip: ["#ff9a3c", 0.3] (sparks it sheds, chance per frame).

   ---------- Stats ----------
   All ADD UP inside a tree. mul is a share of the base damage: { mul: 0.2 } is +20% of base. These work for every spell by
   themselves: cnt shots, mul damage, bnc bounces, sz size, cr crit chance, cx crit damage, bank damage per bounce, prc enemies
   passed through, home 1 turns to an enemy at each bounce, 2 steers all the time, twice chance to fire twice, ret returns from
   below, refund bounces per kill, kgrow damage per kill, split copies at a bounce (40%), stack per hit on the same enemy, wound
   against hurt enemies, vfrz against frozen ones, exec finishes off under that health (10% at most), bm a blast on each hit at
   that share of its damage, boom the radius of its blasts (46), chain chm rng lightning on each hit, burn, frz freeze chance, cold and mark extra damage taken from
   everything, psn psm poison, kn shove chance, weak halves the enemy's blow, corr ignores armour, slow speed.

   ---------- Hooks (all optional). s: the shot, w: the spell's working stats, e: an enemy ----------
   start(w, k)          a cast begins, before anything flies
   launch(q, w)         instead of a normal shot, once per shot. q: { k, a angle, x, y, d damage, rs size factor, i which one }
   spawn(s, w)          a shot has left the staff (not for children or copies made by gates)
   step(s, w, dt)       every frame of a shot's flight
   bounce(s, w, b)      b: { t: "edge" | "wall" | "bump" | "keg" | "flip" | "veil" | "sw" | "gun" | "flail" | "vault" | "foe",
                        o: the piece or enemy, x, y, nx, ny }. nx, ny is the way it was pushed off, 0, 0 when unknown.
                        s.b counts bounces, s.max is the limit: s.max++ makes this one free.
   power(s, w, e)       returns a factor for the damage of the hit that is about to land
   hit(s, w, e, d)      after a hit; d is the damage dealt, e may be dead. Return "pass" to fly on, "stop" to end the shot
   exit(s, w, why)      the shot is over: why is "bounces", "out" or "life". Return true to keep it: set s.b, position and
                        direction yourself. Works 3 times per shot
   kill(e, w, s)        this spell killed e. s: the shot, or null for blasts and other indirect kills
   death(e, w, o)       anything at all died. o.w: the spell that did it
   march(w, k)          enemies are about to step closer
   end(w, k)            all shots are gone, once per cast. What you start here still plays out
   kid: { step, bounce, power, hit, exit, art }    the same for its children
   s.m is a plain object for your own notes about a shot (copied to its copies). s.one marks things that happen once.

   ---------- Things on the board ----------
   put(k, kind, { x, y, r, d, ... }) places one and returns it (or null at the cap). Keep your own fields plain numbers or
   strings: things that outlast a cast are saved. Special fields: x2, y2 make it a line from x, y with half width r. e: an enemy to stick to.
   s: a shot to follow. by: the shot that made it (it never touches its own maker). l: seconds until it goes. t.k is its spell.
   Its description under things: { kind: { ... } }:
     r radius, cap most at once (the oldest goes), max most per cast, life seconds (nothing: until the cast ends),
     steps how many enemy steps it outlasts (0: gone when the cast ends), hold 1: the cast waits for it (give it a life, 5 s at most),
     tick seconds between pulses, ticks most pulses per cast, over 1: drawn over the enemies, walks: most of these that hurt one enemy per step
     pulse(t, w) each tick, foe(t, e, w) each tick for every enemy in it,
     touch(t, s, w) a shot of any spell crosses it, once per shot. Look at s.k for "another spell" and at s.sub for children
     walk(t, e, w) an enemy steps through it, soak(t, e, d, w) an enemy in it took d damage from anything,
     end(t, w) the cast is over, draw(t, w) in board coordinates, already faded, but
     glow() sets its own strength: pass it 0.6 * t.a. For light use add(1) first; it is put back for you
   fade(t) removes one softly. thingsOf(k, kind) lists the living ones.

   ---------- Helpers ----------
   child(p, a, m, o)    a small projectile at m (up to 0.5) of p's damage, flying at angle a. p: a shot or { k, x, y, d }.
                        o: { max bounces (2), pc, r (5), life (5), v speed factor, seen: [enemy ids], x, y, c colour }. null from a child
   blast(k, x, y, d, r, o)   lands a beat later. r is scaled by size. o: { t delay, big, aff: 1 also burns, chills...}
   cut(k, x, y, x2, y2, d, o)   a line of light that cuts everyone on it. o: { w width, seen: [], quiet, c }. Returns how many
   sting(k, e, d, o)    plain damage to one enemy by spell k, without a shot. o: { re: 1 can react, aff: 1 leaves its effects }
   within(x, y, r)      living enemies there            crowd(r) the thickest crowd: { x, y, n, e } or null
   nearest(x, y, not, far, urg)   turnTo(s, e) at once   steer(s, e, rate, dt) gradually, rate in radians per second
   aimPoint(a, x, y)    where a shot at angle a first meets an enemy or an edge
   pump(s, m) makes a shot stronger, swift(s, m) faster   push(e, px) moves an enemy back up, one cast's worth at most
   freeze(e) 1 if it froze: never bosses, never two casts in a row   chill(e, k, n) counts up, returns the count; the enemy turns blue
   ignite(e, d, k) burns for d when the cast ends   poison(e, n, d, k) n more stacks of d each step   link(L, share, k)
   soon(t, f)          runs f in t seconds, the cast waits   can(k, "tag", n) true the first n times per cast
   cs.path              where the first shot of the cast has flown: [x, y, bounces, x, y, ...]. shot(k, a, d, { path: cs.path }) copies it
   bolt(x, y, n, d, reach, not, k) lightning   ring(x, y, r, col) puff(x, y, col, n) say(word, x, y, col) sfx(name, { x })
   Drawing: el(x, y, rx, ry, col) poly(col, x, y, ...) ln(col, width, x, y, ...) circ(x, y, r, col, width) box glow(col, x, y, r, alpha)
   flake(x, y, r, angle) starPts(points, outer, inner) for poly.   Sounds: boom boom_big meteor lightning freeze ice wind crystal beam portal gate rune prism launcher phoenix rewind wet heal */
const SPELLS = {},
  TOPUP = "darts", // fills up a starting spell that fires fewer than 3 shots
  NODE_ICON = {},
  SPELL_SHOW = [];
function spell(id, o) {
  SPELLS[id] = { rn: o.n, tier: 0, ...o };
  NODE_ICON[id] = o.icons || {}; // each spell has its own pictures for its own stats
  for (const [n, f, t] of o.show || []) SPELL_SHOW.push([n, (w, k) => k == id && f(w, k), t]);
  spellRelics(id, SPELLS[id]);
}

/* ---------- Calling hooks ---------- */
let things = [],
  lates = [],
  tid = 1,
  sid = 1,
  KID = 0, // above 0 while a child's hook runs: children never make children
  DEEP = 0;
const hookErr = {};
// a mistake in one spell must never stop the game. Tools set HEXDEV to see it
function call(k, f, ...a) {
  if (!f || DEEP > 6) return;
  DEEP++;
  try {
    return f(...a);
  } catch (e) {
    if (globalThis.HEXDEV) throw e;
    if (!hookErr[k]) console.error("spell " + k, e);
    hookErr[k] = 1;
  } finally {
    DEEP--;
  }
}
function shotHook(s, name, ...a) {
  const z = SPELLS[s.k],
    f = s.kid ? z.kid?.[name] : s.sub ? null : z[name];
  if (!WS[s.k]) return;
  let r;
  if (s.kid) KID++;
  try {
    r = f && call(s.k, f, s, WS[s.k], ...a);
  } finally {
    if (s.kid) KID--;
  }
  return s.rd ? fuHook(s, name, r, a) : r; // the second half of a fused spell, fusion.js
}
const eachSpell = (name) => {
  for (const k of acts()) if (WS[k]) call(k, SPELLS[k][name], WS[k], k);
  fuEach(name);
};
const can = (k, tag, n) => {
  const c = (cs.can ??= {});
  return (c[k + " " + tag] = (c[k + " " + tag] || 0) + 1) <= n;
};
const soon = (t, f) => {
  if (lates.length < 60) lates.push({ t: cl(t, 0, 3), f, sd: SD });
};
function stepLates(dt) {
  for (let i = lates.length; i--; ) {
    const q = lates[i];
    if ((q.t -= dt) > 0) continue;
    lates.splice(i, 1);
    run.sd ? sdAt(q.sd, () => call("soon", q.f)) : call("soon", q.f);
  }
}

/* ---------- Helpers for spells ---------- */
const within = (x, y, r) => foes.filter((e) => !e.dead && hyp(e.x - x, e.y - y) < r + e.r);
function crowd(r = 80) {
  let b = null;
  for (const e of foes) {
    if (e.dead) continue;
    const n = within(e.x, e.y, r).length;
    if (!b || n > b.n) b = { x: e.x, y: e.y, n, e };
  }
  return b;
}
function aimPoint(a = aim, x = PX, y = GY()) {
  const p = trace(0, 0, a, x, y),
    q = p[p.length - 1];
  return { x: cl(q[0], XL + 20, XR - 20), y: cl(q[1], FT + 30, K - 90), hit: !!p.hit };
}
function child(p, a, m = 0.35, o = {}) {
  if (KID || p.sub || shots.length > 150 || !can(p.k, "kid", SPELLS[p.k].kids ?? 24)) return null;
  m = Math.min(m, 0.5);
  const q = shot(p.k, a, p.d * m, {
    d0: (p.d0 || p.d) * m,
    x: o.x ?? p.x,
    y: o.y ?? p.y,
    sub: "kid",
    max: o.max ?? 2,
    pc: o.pc ?? 0,
    seen: o.seen,
    path: o.path,
    sd: o.sd ?? p.sd,
  });
  if (!q) return null;
  q.kid = 1;
  q.r = o.r ?? 5;
  q.life = Math.min(o.life ?? 5, 8);
  q.c = o.c;
  if (o.v) swift(q, o.v);
  return q;
}
function blast(k, x, y, d, r, o = {}) {
  if (!can(k, "boom", SPELLS[k].booms ?? 30)) return;
  const w = WS[k];
  boom(x, y, (r || w.boom || 46) * Math.sqrt(w.size), d, k, o.big, o);
}
// distance from a point to the line between two others
const segD = (x, y, a, b, c, d) => {
  const dx = c - a,
    dy = d - b,
    t = cl(((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1), 0, 1);
  return hyp(a + dx * t - x, b + dy * t - y);
};
// distance between two lines
const segs = (a, b, c, d, e, f, g_, h) => {
  const s = (px, py, qx, qy, rx, ry) => (qx - px) * (ry - py) - (qy - py) * (rx - px);
  if (s(a, b, c, d, e, f) * s(a, b, c, d, g_, h) < 0 && s(e, f, g_, h, a, b) * s(e, f, g_, h, c, d) < 0) return 0;
  return Math.min(segD(a, b, e, f, g_, h), segD(c, d, e, f, g_, h), segD(e, f, a, b, c, d), segD(g_, h, a, b, c, d));
};
function cut(k, x, y, x2, y2, d, o = {}) {
  if (!can(k, "cut", SPELLS[k].cuts ?? 40)) return 0;
  const w = o.w || 6;
  let n = 0;
  if (!o.quiet) beams.push({ p: [x, y, x2, y2], l: 0.22, m: 0.22, w, c: o.c || COL[k] });
  for (const e of [...foes])
    if (!e.dead && !o.seen?.includes(e.id) && segD(e.x, e.y, x, y, x2, y2) < e.r + w) {
      o.seen?.push(e.id);
      n++;
      sting(k, e, d, { re: 1, aff: 1 });
    }
  return n;
}
function sting(k, e, d, o = {}) {
  const w = WS[k];
  if (e.dead || !w) return;
  hurt(e, d * (o.re ? react(e, w.cl) : 1), { area: 1, can: 1, cr: w.cr, cx: w.cx, c: COL[k], w: k });
  if (o.re) reactDo(e, d, k);
  if (o.aff && !e.dead) afflict(e, k, d);
}
function steer(s, e, rate, dt) {
  const a = Math.atan2(e.y - s.y, e.x - s.x),
    c = Math.atan2(s.vy, s.vx),
    n = c + cl(Math.atan2(Math.sin(a - c), Math.cos(a - c)), -rate * dt, rate * dt);
  s.vx = Math.cos(n) * s.v;
  s.vy = Math.sin(n) * s.v;
}
function swift(s, m) {
  const v = cl(s.v * m, 120, 1150),
    q = v / (hyp(s.vx, s.vy) || 1);
  s.v = v;
  s.vx *= q;
  s.vy *= q;
}
// moves an enemy up the board. Past the edge of its row it needs one more cast to reach you, once per cast
function push(e, px) {
  if (e.dead || e.k == "boss" || e.k == "image" || e.ride != null) {
    if (e.k == "boss") fxJig(e).vy -= px;
    return 0;
  }
  e.n0 ??= e.n;
  const top = Math.max(FT + e.r + 4, Y(band(e.n0 + 1)[0]) + 6),
    d = cl(e.y - top, 0, px);
  if (!d) return 0;
  e.y -= d;
  e.ty = e.y;
  if (!e.kd && e.y < Y(band(e.n0)[0])) {
    e.kd = 1;
    e.n++;
    say("dragged back", e.x, e.y - e.r - 10, "#e6f7ff", 15);
  }
  return d;
}
function freeze(e) {
  if (e.dead || e.frz || e.k == "boss" || e.gp || (e.fz != null && run.casts - e.fz < 2)) return 0;
  e.frz = 1;
  e.fz = run.casts;
  sfx("freeze", { x: e.x });
  puff(e.x, e.y, "#dff6ff", 8, 120);
  return 1;
}
function chill(e, k, n = 1) {
  if (e.dead) return 0;
  puff(e.x, e.y, "#bfefff", 3, 70);
  return (e.ch = Math.min(99, (e.ch || 0) + n));
}
function ignite(e, d, k) {
  e.burn = (e.burn || 0) + d;
  e.bk = k;
  puff(e.x, e.y, "#ff9a3c", 4, 90);
}
function poison(e, n, d, k) {
  e.psn = Math.min(8, (e.psn || 0) + n);
  e.pd = Math.max(e.pd || 0, d);
  if (k) e.pk = k;
}
// these enemies share pain until the cast ends: each feels that share of what another one takes
function link(L, share, k) {
  const g_ = (cs.lg = (cs.lg || 0) + 1);
  for (const e of L.slice(0, 12)) Object.assign(e, { ln: Math.min(0.5, share), lg: g_, lk: k });
}

/* ---------- Things on the board ---------- */
const thingDef = (t) => SPELLS[t.k]?.things?.[t.kind],
  thingsOf = (k, kind) => things.filter((t) => t.k == k && !t.off && (!kind || t.kind == kind) && (SD < 0 || sdOk(t.sd, SD))),
  fade = (t) => {
    if (!t.off) t.off = 0.3;
  };
function put(k, kind, o = {}) {
  const z = SPELLS[k].things[kind];
  if (!can(k, "put " + kind, z.max ?? 60)) return null;
  const L = thingsOf(k, kind),
    t = { id: tid++, k, kind, r: z.r || 24, steps: z.steps || 0, tk: z.tick || 0, n: 0, age: 0, x: 0, y: 0, ...o };
  if (run.sd && (t.sd ??= t.e?.id ? t.e.sd : t.s ? t.s.sd : SD > 0 ? 1 : 0) == 0) delete t.sd;
  if (z.life || t.l != null) t.l = Math.min(t.l ?? z.life, z.hold ? 5 : 99);
  else if (z.hold) t.l = 3;
  if (t.e?.id) {
    t.ox = t.x ? t.x - t.e.x : 0;
    t.oy = t.y ? t.y - t.e.y : 0;
    t.x = t.e.x + t.ox;
    t.y = t.e.y + t.oy;
    t.e = t.e.id;
  }
  if (t.by) t.by = t.by.id;
  if (L.length >= (z.cap ?? 12)) fade(L[0]);
  if (things.length >= 90) things.shift();
  things.push(t);
  return t;
}
const inThing = (t, x, y, r) => (t.x2 == null ? hyp(t.x - x, t.y - y) : segD(x, y, t.x, t.y, t.x2, t.y2)) < t.r + r;
function stepThings(dt) {
  if (!things.length) return;
  for (const t of [...things]) {
    const z = thingDef(t),
      w = WS[t.k];
    t.age += dt;
    if (t.off) {
      t.off -= dt;
      continue;
    }
    if (!z || !w) {
      fade(t);
      continue;
    }
    if (t.e != null) {
      const e = foes.find((q) => q.id == t.e && !q.dead);
      if (!e) t.e = null;
      else {
        t.x = e.x + (t.ox || 0);
        t.y = e.y + (t.oy || 0);
        if (run.sd) t.sd = e.sd;
      }
    }
    if (t.s) {
      if (t.s.dead) t.s = null;
      else {
        t.x = t.s.x;
        t.y = t.s.y;
        if (run.sd) t.sd = t.s.sd;
      }
    }
    if (mode != "fire") continue;
    if (t.l != null && (t.l -= dt) <= 0) {
      fade(t);
      continue;
    }
    if (z.tick && (t.tk -= dt) <= 0 && t.n < (z.ticks ?? 40)) {
      t.tk += z.tick;
      t.n++;
      if (run.sd) sdEnter(t.sd == 1 ? 1 : 0);
      call(t.k, z.pulse, t, w);
      if (z.foe) for (const e of [...foes]) if (!e.dead && inThing(t, e.x, e.y, e.r)) call(t.k, z.foe, t, e, w);
      if (run.sd) sdEnter(-1);
    }
  }
  things = things.filter((t) => !(t.off <= 0));
}
// a shot moved from x, y to where it is now
function touchThings(s, x, y) {
  for (const t of [...things]) {
    const z = thingDef(t);
    if (!z?.touch || t.off || t.by == s.id || t.s == s || (t.s && t.s.o == s) || s.one["t" + t.id] || !sdOk(t.sd, s.sd)) continue;
    const far = t.x2 == null ? segD(t.x, t.y, x, y, s.x, s.y) : segs(x, y, s.x, s.y, t.x, t.y, t.x2, t.y2);
    if (far > t.r + s.r || !WS[t.k]) continue;
    s.one["t" + t.id] = 1;
    call(t.k, z.touch, t, s, WS[t.k]);
    if (s.dead) return;
  }
}
function soakThings(e, d) {
  if (DEEP > 2) return;
  for (const t of things) {
    const z = thingDef(t);
    if (z?.soak && !t.off && WS[t.k] && sdOk(t.sd, e.sd) && inThing(t, e.x, e.y, e.r)) call(t.k, z.soak, t, e, d, WS[t.k]);
  }
}
// all shots are gone: once per cast
function spellEnd() {
  eachSpell("end");
  for (const t of [...things]) if (!t.off && WS[t.k]) run.sd ? sdAt(t.sd == 1 ? 1 : 0, () => call(t.k, thingDef(t)?.end, t, WS[t.k])) : call(t.k, thingDef(t)?.end, t, WS[t.k]);
}
const holding = () => things.some((t) => !t.off && t.l > 0 && thingDef(t)?.hold);
// enemies step closer. Called once everyone knows where they are going, in march()
function walkThings() {
  for (const t of things) if (!t.steps) fade(t);
  for (const e of [...foes]) {
    const hits = {},
      tx = e.go != null ? GX : e.tx,
      ty = e.go != null ? K : e.ty;
    for (const t of things) {
      const z = thingDef(t);
      if (e.dead || t.off || !z?.walk || !WS[t.k] || !sdOk(t.sd, e.sd) || (hits[t.k + t.kind] || 0) >= (z.walks ?? 2)) continue;
      const far = t.x2 == null ? segD(t.x, t.y, e.x, e.y, tx, ty) : segs(e.x, e.y, tx, ty, t.x, t.y, t.x2, t.y2);
      if (far > t.r + e.r) continue;
      hits[t.k + t.kind] = (hits[t.k + t.kind] || 0) + 1;
      call(t.k, z.walk, t, e, WS[t.k]);
    }
  }
  for (const t of things) if (!t.off && --t.steps < 1) t.off = 0.9;
}
// between casts only what outlasts one is left, as plain data that can be saved
function restThings() {
  lates = [];
  things = things.filter((t) => t.steps > 0 && !t.off && thingDef(t) && WS[t.k] && t.y > FT && t.y < K);
  for (const t of things) {
    delete t.s;
    delete t.by;
    t.n = 0;
  }
}
// the board moved or the screen changed shape
function moveThings(fx, fy) {
  for (const t of things) {
    t.x = fx(t.x);
    t.y = fy(t.y);
    if (t.x2 != null) {
      t.x2 = fx(t.x2);
      t.y2 = fy(t.y2);
    }
  }
}

/* ---------- Flying a path another shot has drawn ---------- */
function follow(s) {
  const p = s.path;
  s.pi = (s.pi || 0) + 3;
  if (s.pi >= p.length) {
    s.pi -= 3;
    if (!cs.lead || cs.lead.dead) s.life = 0; // it ended there
    return 0;
  }
  const dx = p[s.pi] - s.x,
    dy = p[s.pi + 1] - s.y,
    d = hyp(dx, dy);
  if (d > 60) s.tr = [];
  else if (d > 0.1) {
    s.vx = (dx / d) * s.v;
    s.vy = (dy / d) * s.v;
  }
  s.x = p[s.pi];
  s.y = p[s.pi + 1];
  s.wall = s.bmp = null;
  if (run.sd) sdFollow(s, p);
  return p[s.pi + 2] > p[s.pi - 1] ? 1 : 0;
}
