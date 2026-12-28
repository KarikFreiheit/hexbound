/* Hexbound: how enemies line up, what the special ones do, and the boss fights. Art is in foeart.js. */

/* ---------- Formations ----------
   A squad is a list of units: k kind, dx and dy in pixels from the squad's middle, dn extra casts away. */
const FRONT = ["shell", "buckler", "brute", "grunt", "sprout"],
  BACK = ["mender", "caller", "warder", "spitter"],
  MOB = ["grunt", "sprout", "splitter", "ghost"];
const SQUADS = {
  // a wall of bodies with something soft behind it
  line(p, n) {
    const f = p(FRONT),
      b = p(BACK),
      m = cl(n, 3, 5),
      g = [0, 0, 0, 84, 74, 66][m];
    if (!f) return;
    const L = Array.from({ length: m }, (_, i) => ({ k: f, dx: (i - (m - 1) / 2) * g, dy: 24 }));
    if (b && n > 3) L.push({ k: b, dx: 0, dy: -34 });
    return L;
  },
  // a crowd around a bomb: one good hit clears it
  cluster(p, n) {
    const m = cl(n - 1, 3, 6),
      f = p(MOB);
    if (!p(["boomer"]) || !f) return;
    return [
      { k: "boomer", dx: 0, dy: 0 },
      ...Array.from({ length: m }, (_, i) => ({
        k: f,
        dx: Math.cos((i * TAU) / m) * 42,
        dy: Math.sin((i * TAU) / m) * 42,
      })),
    ];
  },
  // helper at the back, guards in an arc in front
  guard(p, n) {
    const b = p(BACK),
      f = p(FRONT);
    if (!b || !f || n < 4) return;
    return [
      { k: b, dx: 0, dy: -30 },
      { k: f, dx: -48, dy: 14 },
      { k: f, dx: 0, dy: 34 },
      { k: f, dx: 48, dy: 14 },
    ];
  },
  diagonal(p, n) {
    const f = p(["ghost", "runner", "grunt", "buckler", "shell", "sprout"]),
      m = cl(n, 3, 5),
      s = R() < 0.5 ? -1 : 1;
    return f && Array.from({ length: m }, (_, i) => ({ k: f, dx: s * (i - (m - 1) / 2) * 62, dy: (i - (m - 1) / 2) * 30 }));
  },
  // one behind the other: made for spells that pierce
  file(p, n) {
    const f = p(["runner", "grunt", "splitter", "ghost"]),
      m = cl(n, 3, 4);
    return f && Array.from({ length: m }, (_, i) => ({ k: f, dx: 0, dy: (i - (m - 1) / 2) * 38 }));
  },
  pincer(p, n) {
    const f = p(MOB.concat("runner")),
      m = cl(n >> 1, 1, 3);
    if (!f) return;
    const L = [];
    for (const s of [-1, 1]) for (let i = 0; i < m; i++) L.push({ k: f, dx: s * 145, dy: (i - (m - 1) / 2) * 40, x: 195 });
    return L;
  },
  // someone sneaky behind someone big
  hide(p) {
    const f = p(["brute", "shell", "grunt"]);
    return p(["skulker"]) && f && [{ k: f, dx: 0, dy: 14 }, { k: "skulker", dx: 0, dy: -24 }];
  },
  twins: (p) => p(["twin"]) && [{ k: "twin", dx: -90, dy: 0, x: 195 }, { k: "twin", dx: 90, dy: 0, x: 195 }],
  bed(p, n) {
    return p(["sprout"]) && Array.from({ length: cl(n, 3, 5) }, (_, i) => ({ k: "sprout", dx: (i % 3) * 44 - 44, dy: i > 2 ? 26 : -12 }));
  },
};
const LIMIT = { brute: 4, gulper: 2, caller: 2, mender: 2, warder: 2, spitter: 4, buckler: 5, rider: 3, twin: 4, skulker: 4 };
/* Where a wave stands. Weak enemies may start close to you, strong ones start at the back.
   foeStr is an enemy's health in grunts times 10; foeTier sorts it: 0 weak, 1 medium, 2 strong. Everything that shows
   strength (size, outline, armour, map dots) uses the same three classes. */
const foeStr = (k, el) => FOES[k].hp * (el ? 3.4 : 1) * (tw("giants") ? 2.6 : tw("horde") ? 0.55 : 1),
  tierOf = (v) => (v < 15 ? 0 : v < 32 ? 1 : 2),
  foeTier = (e) => (e.k == "boss" || e.k == "image" ? 2 : tierOf(e.s0 ? e.mx / e.s0 : FOES[e.k].hp * (e.el ? 3.4 : 1))),
  // the closest an enemy of this strength may start, in casts
  nearest_ = (tier, t) => Math.min(t, tier > 1 ? Math.max(3, t - 1) : tier ? Math.max(3, Math.ceil((t + 1) / 2)) : t > 4 ? 1 : t > 3 ? 2 : 3);
const LANES = [78, 195, 312];
// fills a wave: groups with gaps between them, spread over the whole length and width of the board
function muster(pool, b, r) {
  const s = stg(),
    t = turns(),
    d = D(),
    had = {},
    many = Math.max(1, LEN / 2),
    soft = s.elite || tw("elites"), // where everyone is an elite they stand like medium ones
    load = {}, // how much stands at each distance
    camp = {}; // the middle of the last group at each distance
  for (const f of run.foes) had[f.k] = (had[f.k] || 0) + 1;
  const room = (k, n = 1) => !LIMIT[k] || (had[k] || 0) + n <= LIMIT[k] * many,
    has = (L) => {
      const q = L.filter((k) => (pool.includes(k) || (k == "boomer" && s.powder)) && room(k));
      return q.length ? any(q) : null;
    },
    tier = (k) => Math.max(BACK.includes(k) ? 1 : 0, Math.min(tierOf(foeStr(k)), 2)),
    // the emptiest distance this strength may stand at. Few start right in front of you
    when = (z, n = 1) => {
      if (t < 4 || (r && z)) return t;
      const lo = r ? Math.max(4, nearest_(1, t)) : nearest_(z, t);
      let best = t,
        bv = 1e9;
      for (let i = Math.min(lo, t); i <= t; i++) {
        if (i < 3 && (load[i] || 0) + n > (i < 2 ? 3 : 4 + (d >> 3))) continue;
        const v = ((load[i] || 0) + n) / (i == 1 ? 0.35 : i == 2 ? 0.5 : i == 3 ? 0.8 : r && i < t ? 0.6 : 1) + R() * 2;
        if (v < bv) ((bv = v), (best = i));
      }
      return best;
    },
    // a lane that the groups before and behind it do not use
    lane = (n, w) => {
      const L = LANES.filter((x) => x - w > XL + 14 && x + w < XR - 14 && [n - 1, n, n + 1].every((i) => Math.abs((camp[i]?.[0] ?? 999) - x) > 60));
      return L.length ? any(L) + rr(-14, 14) : rr(Math.min(195, w + 26), Math.max(195, W - w - 26));
    },
    put = (k, o) => {
      const el = s.elite || (d > 1 && o.n >= nearest_(soft ? 1 : 2, t) && R() < (tw("elites") ? 0.45 : 0.06) + lk() * 0.03);
      b -= FOES[k].c * (el ? (tw("elites") ? 1.3 : 1.8) : 1);
      had[k] = (had[k] || 0) + 1;
      load[o.n] = (load[o.n] || 0) + 1;
      return mk(k, { el, ...o });
    };
  let guard = 0,
    lastS = "";
  // on a long board a few weak ones always wait within sight of you
  if (!r && t > 4 && b > 4) {
    const q = pool.filter((k) => !tier(k) && !LIMIT[k] && k != "runner" && k != "sprout"),
      f = q.length ? any(q) : "grunt",
      x = lane(1, 0),
      m = x < W / 2 ? 1 : -1;
    for (let i = 0; i < 2; i++) put(f, { n: 1, ox: x + i * m * 58, oy: Y(rr(...band(1))) });
    camp[1] = [x, 0];
  }
  while (b > 0.4 && run.foes.length - dpCrowd() < 60 && guard++ < 90) {
    if (run.sd) sdGroup();
    const names = Object.keys(SQUADS).filter((q) => q != lastS);
    if (s.powder) names.push("cluster", "cluster", "cluster");
    if (b > 3 && R() < 0.72) {
      const q = any(names),
        L = SQUADS[q](has, Math.min(6, Math.round(b / 1.6)));
      if (!L) continue;
      lastS = q;
      const n = when(Math.max(...L.map((u) => tier(u.k))), L.length),
        [lo, hi] = band(n),
        w = Math.max(...L.map((u) => Math.abs(u.dx))),
        cx = L[0].x || lane(n, w),
        cy = Y(lo + (hi - lo) * rr(0.32, 0.68)),
        made = L.filter((u) => room(u.k)).map((u) => put(u.k, { n, ox: cx + u.dx, oy: cl(cy + u.dy, Y(lo), Y(hi)) }));
      camp[n] = [cx, cy];
      if (q == "twins" && made.length == 2) pair(made[0], made[1]);
      continue;
    }
    let k = R() < 0.2 ? "grunt" : any(pool);
    if (s.powder && R() < 0.45) k = "boomer";
    if (!room(k)) k = "grunt";
    // a stray joins a group, or waits in a side pocket on its own
    const n = k == "runner" ? undefined : when(tier(k)),
      c = n && camp[n],
      by = c && R() < 0.6,
      o = by ? { ox: c[0] + rr(-70, 70), oy: cl(c[1] + rr(-46, 46), Y(band(n)[0]), Y(band(n)[1])) } : n ? { ox: lane(n, 0) } : {},
      f = put(k, { n, ...o });
    if (k == "twin") pair(f, put("twin", { n }));
  }
  sdNext = 0;
}
const pair = (a, b) => ((a.pr = b.id), (b.pr = a.id));
// an enemy that appears in the middle of a stage
function born(f) {
  Object.assign(f, { x: f.tx, y: f.ty, age: 0, neu: 0, ph: R() * 9, hit: 0 });
  return f;
}
const others = (e) => foes.filter((f) => f != e && !f.dead && !f.sw && !f.gp && f.k != "boss" && f.k != "image");

/* ---------- Elites ---------- */
function crown(f, mod) {
  f.mod = mod || any(D() < 4 ? ["gilt", "gilt", "ward"] : ["gilt", "ward", "mend", "fury"]);
  if (f.mod == "ward") guard(f, gN(3));
}

/* ---------- Shields: one rule for all of them ----------
   A shield is a bright blue shape on the side it protects, with a number. Every hit on it takes one off, whatever the damage.
   At zero it breaks, and that enemy takes 50% more damage until the cast ends.
   gn hits left, gs side (0 all around, 1 front, 2 left, 3 right), op the cast it broke in. Burn and poison work under a shield
   and spells that ignore armour go through it. Anything that protects an enemy must use guard(). */
const gN = (n) => Math.min(12, n + ((D() / 8) | 0)), // the big shields grow a little on the way
  GSIDE = [0, Math.PI / 2, Math.PI, 0],
  OPEN = 1.5;
function guard(e, n, side = 0) {
  if (e.sw || e.gp) return; // a swarm and the pieces of a giant have no shields
  if (e.gn > 0) {
    if (e.gs != side) side = 0;
    n = Math.max(n, e.gn);
  }
  e.gn = n;
  e.gs = side;
}
// 1 when the shield took this hit
function gBlock(e, o, corr) {
  if (!(e.gn > 0) || corr || o.under) return 0;
  if (e.gs) {
    const p = o.s || o.at;
    if (!p || offBy(Math.atan2(p.y - e.y, p.x - e.x), GSIDE[e.gs]) > 1.25) return 0;
  }
  e.gn--;
  e.hit = 0.1;
  e.gt = T; // it flashes
  if (e.gn) {
    sfx("block", { x: e.x, v: 0.6 });
    return 1;
  }
  e.op = run.casts;
  const [x, y] = gAt(e);
  puff(x, y, "#cfeaff", 12, 210);
  ring(e.x, e.y, e.r * 2, "#8fd0ff");
  say("broken", e.x, e.y - e.r - 14, "#ffd45e", 15, 0.6);
  sfx("crystal", { x: e.x });
  if (e.k == "boss" && e.mv == "bliz") say("Blizzard stopped", e.x, e.y - 70, "#5ff5e0", 24, 1.1);
  return 1;
}
const gAt = (e) => {
  const q = e.r * 1.3 + 3,
    a = e.gs ? GSIDE[e.gs] : e.k == "boss" ? 2.6 : Math.PI / 2; // under a boss other enemies would hide it
  return [e.x + Math.cos(a) * q, e.y + Math.sin(a) * q];
};
// what a new enemy carries
function foeMade(f, ice) {
  if (f.k == "shell") guard(f, gN(2), 1);
  if (f.k == "buckler") guard(f, gN(2), R() < 0.5 ? 2 : 3);
  if (f.k == "ghost") guard(f, 1);
  if (f.k == "boss" && f.w == 1) guard(f, gN(3));
  if (ice) guard(f, 1);
}
// shields of a run saved before they all worked the same way
function foeOld(f) {
  const n = Math.max(f.wd || 0, f.ice || 0, f.dodge || 0, f.sh?.filter?.((x) => x).length || 0);
  if (n) guard(f, n);
  if (f.k == "buckler" && f.gn == null) (guard(f, gN(2), f.sd < 0 ? 2 : 3), delete f.sd); // sd was the side of its shield once
  for (const k of ["wd", "ice", "dodge", "sh"]) delete f[k];
}

/* ---------- Before each cast: who raises a shield, and who is worth more ----------
   Two rules make another aim better than the same one again:
   the bounty, one enemy away from your last line that charges your power when it falls in this cast (from the second stage on), and
   the watched line, from the fourth stage on: enemies standing where your last cast went raise shields. run.lp is that line. */
const LANE = 30;
// the back of the board is kept 100,000 further down
const onLine = (x, y, r, sd) => {
  if (sd == 1) y += 1e5;
  const p = run.lp;
  if (p) for (let i = 0; i < p.length; i += 2) if (hyp(p[i] - x, p[i + 1] - y) < r) return 1;
  return 0;
};
// remembers where this cast goes: the straight way up to the second bounce
function lineKeep() {
  const p = trace(2, 1),
    L = [];
  for (let i = 0; i < p.length; i += 5) L.push(Math.round(p[i][0]), Math.round(p[i][1]) + (p[i][5] ? 1e5 : 0));
  run.lp = L;
}
const watches = () => D() >= 3 && !run.bs;
function foeRound(first, resumed) {
  const L = run.foes;
  for (const f of L) foeOld(f);
  if (resumed) return;
  if (first) run.lp = null;
  for (const f of L) f.bt = 0;
  if (run.bs) return;
  const near_ = (e, r) => L.filter((f) => f != e && f.k != "boss" && f.k != "image" && f.k != "thief" && sdOk(f.sd, e.sd) && hyp(f.tx - e.tx, f.ty - e.ty) < r + f.r);
  for (const e of L) {
    if (e.k == "warder") for (const f of near_(e, 72)) if (f.k != "warder") guard(f, 1);
    if (e.k == "skulker" && near_(e, e.r + 26).some((f) => f.k != "skulker")) guard(e, gN(2));
    if (e.k == "boss" && e.w == 2) ((e.gn = 0), guard(e, gN(4), 1));
    if (tw("bxshields") && e.k != "boss" && e.k != "thief" && e.k != "image" && !(e.gn > 0) && e.id % 4) guard(e, 3, 1);
  }
  if (run.lp && watches()) {
    let n = 0;
    for (const e of L) if (e.k != "boss" && e.k != "thief" && e.k != "image" && !e.sw && !e.gp && onLine(e.tx, e.ty, e.r + LANE, e.sd)) (guard(e, gN(2)), n++);
    if (n && !run.seen.lane) ((run.seen.lane = 1), (run.say = "Enemies on your last line raised shields. Aim somewhere else."));
  }
  if (D() > 0) {
    const far = (e) => (onLine(e.tx, e.ty, e.r + 60, e.sd) ? 1 : 0),
      Q = L.filter((e) => !["boss", "image", "thief"].includes(e.k) && !e.sw && !e.gp && !e.rv && e.n > 0),
      n = Math.min(...Q.map((e) => e.n)),
      B = Q.filter((e) => e.n <= n + 2).sort((a, b) => far(a) - far(b) || (a.id * 7919) % 101 - ((b.id * 7919) % 101));
    if (Q.length > 2) {
      B[0].bt = 1;
      if (!run.seen.bounty) ((run.seen.bounty = 1), (run.say = `Gold target: kill it this cast to charge your power. Twice as much with a bounced spell.`));
    }
  }
}
const BOUNTY = 12;
function bountyPay(e, o) {
  e.bt = 0;
  const n = Math.round(powUp((BOUNTY * (o.s?.b || o.b ? 2 : 1)) / 100));
  say(n ? `+${n}% power` : "Power is full", cl(e.x, 80, W - 80), e.y - e.r - 16, "#ffd45e", 19, 1);
  ring(e.x, e.y, 60, "#ffd45e");
  sfx("ready", { x: e.x });
}
// where an enemy steps to: runners and phantoms slip aside when your last cast went past them
function stepX(e) {
  if (e.k == "kite") return cl(W - e.tx, XL + e.r + 5, XR - e.r - 5);
  if ((e.k == "runner" || e.k == "ghost") && onLine(e.x, e.y, e.r + 44, e.sd)) return cl(e.tx + (e.tx < W / 2 ? 1 : -1) * 120, XL + 30, XR - 30);
  return e.tx;
}

/* ---------- Riders ---------- */
// finds a moving platform in this band to stand on; otherwise the rider brings its own
function board(f, lo, hi) {
  f.ride = null;
  const L = objs.filter(
    (o) =>
      (o.slide || o.rise) &&
      (o.t == "wall" || o.t == "gate") &&
      !o.sd &&
      o.y0 > lo - 10 &&
      o.y0 < hi + 10 &&
      !o.gone &&
      !(o.hp <= 0) &&
      !run.foes.some((e) => e != f && e.ride == o.id),
  );
  if (!L.length) {
    f.amp = 46;
    return 0;
  }
  const o = any(L);
  f.ride = o.id;
  f.tx = o.x;
  f.ty = o.y - HT - f.r;
  return 1;
}
function foeMove(dt) {
  for (const e of foes) {
    if (e.cl > 0) e.cl -= dt;
    if (e.k != "rider" || e.go != null || e.dead) continue;
    e.ra = mode == "march" ? 0 : Math.min(1, (e.ra || 0) + dt * 1.5);
    const o = e.ride != null && objs.find((q) => q.id == e.ride && !q.gone && !(q.hp <= 0));
    if (o) {
      e.tx = o.x;
      e.ty = o.y - HT - e.r;
      if (mode != "march") ((e.x = e.tx), (e.y = e.ty));
    } else if (mode != "march" && !e.frz) {
      const m = Math.min(e.amp || 46, e.tx - e.r - 6, W - e.r - 6 - e.tx);
      e.x = e.tx + Math.sin(T * 1.5 + e.id) * Math.max(0, m) * e.ra;
    }
  }
}

/* ---------- Being hit ---------- */
const tell = (e, s, c) => {
  if ((e.cv || 0) > T) return;
  e.cv = T + 0.35;
  say(s, e.x, e.y - e.r - 14, c, 15, 0.6);
};
const offBy = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
// what an enemy's own rule does to incoming damage; 0 means nothing gets through
function foeMul(e, o, corr) {
  const dm = dpMul(e, o);
  if (!dm) return 0;
  if (gBlock(e, o, corr)) return 0;
  const op = e.op == run.casts ? OPEN : 1; // its shield broke in this cast
  if (e.k != "boss") return dm * op * (e.thin ? wdThin(e, o) : 1) * (e.sd == 2 ? sdBehind(e, o) : 1);
  let m = e.w > 5 ? wdBoss(e, o) : 1;
  const s = o.s;
  if (s) {
    const a = Math.atan2(s.y - e.y, s.x - e.x);
    if (e.w == 0 && offBy(a, e.ws ?? 1.57) < 0.8) m = 2;
    if (e.w == 4 && offBy(a, clockHand()) < 0.7) m = 2.5;
    if (e.w == 5 && offBy(a, e.ws ?? 1.57) < 1.1) m = 2;
    if (e.w == 2 && offBy(a, -1.57) < 0.9) m = 1.5; // behind his shield
    if (m > 1.3) {
      tell(e, "weak spot", "#ffd45e");
      ring(s.x, s.y, 22, "#ffd45e");
    }
  }
  return m * op * dm;
}
// after losing health
function foeHurt(e) {
  if (e.mod == "fury" && !e.hz && e.hp > e.mx * 0.0005) {
    e.hz = 1;
    if (e.n > 1) e.n--;
    say("angry", e.x, e.y - e.r - 16, "#ff7a5e", 17, 0.8);
  }
  if (e.k == "thief" && (cs.th = (cs.th || 0) + 1) < 5) {
    essence(1);
    puff(e.x, e.y, "#ffd45e", 4, 140);
  }
  if (e.k == "sparker") sparkJump(e);
  if (e.k == "sinker") sdSink(e);
  if (e.k == "wisp") dpSwap(e);
  if (e.k != "boss") return;
  if (e.stop && e.hp <= e.stop && e.hp > 0) {
    e.stop = 0;
    e.foil = 1;
    say("Stopped", e.x, e.y - 60, "#5ff5e0", 28, 1.2);
    ring(e.x, e.y, 90, "#5ff5e0");
    sfx("freeze");
  }
  if (!e.p2 && e.hp < e.mx / 2 && e.hp > 0) {
    // half way: it hides behind a shield, loses its next move, and comes back angrier
    e.p2 = 1;
    e.brk = 1;
    guard(e, gN(8));
    e.foil = 1;
    e.stop = 0;
    e.mi = 0;
    banner = { a: BOSS[e.w].n + " staggers", b: BOSS[e.w].rage, l: 1.5 };
    ring(e.x, e.y, 130, "#fff");
    puff(e.x, e.y, foeCol(e), 26, 260);
    shake = Math.max(shake, 12);
    sfx("boss_arrive");
  }
}
// returns 1 when the death needs none of the usual rewards
function foeDead(e) {
  dpDead(e);
  if (e.k == "image") {
    puff(e.x, e.y, "#ffe9a8", 14, 170);
    say("a copy", e.x, e.y - 20, "#c9a4ff", 17, 0.7);
    return 1;
  }
  if (e.k == "boss") for (const f of foes) if (f.k == "image") f.dead = 1;
  if (e.k == "boss" && e.w == 6) wind = 0; // the gale dies with it
  if (e.k == "twin") {
    const p = foes.find((f) => f.id == e.pr && !f.dead);
    if (p) p.lost = { x: e.tx, y: e.ty, mx: e.mx };
  }
  if (e.full && WS[e.full.k]) {
    const q = e.full;
    e.full = null;
    shot(q.k, -Math.PI / 2 + rr(-1.2, 1.2), q.d * 2, { x: e.x, y: e.y, b: q.b, seen: [e.id] });
    ring(e.x, e.y, 46, COL[q.k]);
  }
}
// a spell touches an enemy: 1 if the enemy dealt with it in its own way
function parry(s, e) {
  if (e.k == "gulper" && !e.full && !s.sub && !e.frz) {
    e.full = { k: s.k, d: s.d, b: s.b };
    s.dead = 1;
    say("gulp", e.x, e.y - e.r - 12, "#ffb52e", 18, 0.8);
    sfx("wet", { x: e.x });
    return 1;
  }
  return 0;
}

/* ---------- Between casts ---------- */
// one enemy's own move after the volley. Returns how many shots it lines up
function foeTurn(e, i) {
  if (e.go != null || e.sw) return 0;
  e.hz = 0;
  wdTurn(e);
  dpTurn(e);
  if (e.k == "sprout" && (e.gw || 0) < 3) {
    e.gw = (e.gw || 0) + 1;
    e.mx *= 1.6;
    e.hp *= 1.6;
    e.r += 3;
    ring(e.x, e.y, e.r * 1.6, "#8fe05a");
  }
  if (e.k == "mender") {
    let n = 0;
    for (const f of foes)
      if (f != e && !f.dead && f.k != "boss" && f.hp < f.mx && hyp(f.x - e.x, f.y - e.y) < 92 + f.r) {
        f.hp = Math.min(f.mx, f.hp + f.mx * 0.4);
        puff(f.x, f.y, "#7dff8a", 5, 70);
        n++;
      }
    if (n) (ring(e.x, e.y, 92, "#7dff8a"), say("heal", e.x, e.y - e.r - 12, "#7dff8a", 17, 0.9));
  }
  if (e.mod == "mend" && e.hp < e.mx) {
    e.hp = Math.min(e.mx, e.hp + e.mx * 0.5);
    puff(e.x, e.y, "#7dff8a", 8, 90);
  }
  if (e.lost && foes.length < 60) {
    const q = e.lost,
      f = born(mk("twin", { x: q.x, y: q.y, n: e.n }));
    f.mx = q.mx;
    f.hp = q.mx / 2;
    f.rv = 1;
    pair(e, f);
    place(f, Math.min(e.n, turns()), q.x);
    ring(q.x, q.y, 40, "#c9a4ff");
    say("it's back", q.x, q.y - 22, "#d8c4ff", 17, 0.9);
    e.lost = null;
  }
  if (e.k == "gulper" && e.full) {
    e.sc = COL[e.full.k];
    e.full = null;
    e.spit = 0.25 + i * 0.08;
    return 1;
  }
  return 0;
}

/* ---------- Bosses ----------
   After every cast the boss does the move it announced, then picks the next one from its list
   (p1, or p2 once it is below half health). A move with a stop can be cancelled by taking
   the boss below the white mark on its health bar. */
const clockHand = () => T * 0.8 - Math.PI / 2; // where the Timekeeper's red hand points
const hitText = (b, m) => hitFor(b, m);
const mark = (b, L, n) => (b.tg = L.sort((a, c) => a.n - c.n).slice(0, n).map((e) => e.id));
const marked = (b) => foes.filter((e) => (b.tg || []).includes(e.id) && !e.dead && e.go == null);
const smash = (b, c, m = 0.18) => {
  b.sm = m;
  b.sc = c;
  b.spit = 0.45;
  shake = Math.max(shake, 8);
  sfx("doom");
};
const STOP = 0.12;
const MOVES = {
  sap: {
    i: "leaf",
    t: (b) => `Next: calls ${b.p2 ? 4 : 3} sproutlings`,
    go(b) {
      const n = b.p2 ? 4 : 3;
      for (let i = 0; i < n; i++) born(mk("sprout", { x: b.tx + (i - (n - 1) / 2) * 56, y: b.ty + 84, n: turns() }));
    },
  },
  root: { i: "hit", stop: 1, t: (b) => `Next: roots hit you for ${hitText(b, 0.16)}`, go: (b) => smash(b, "#c98a4a", 0.16) },
  court: {
    i: "ice",
    t: (b) => `Next: a shield of ${gN(b.p2 ? 5 : 3)} for her, and 1 for everyone else`,
    go(b) {
      for (const e of others(b)) (guard(e, 1), puff(e.x, e.y, "#dff6ff", 3, 60));
      guard(b, gN(b.p2 ? 5 : 3));
    },
  },
  bliz: {
    i: "hit",
    t: (b) => `Next: blizzard for ${hitText(b, 0.15)}. Break her shield to stop it`,
    ok: (b) => b.gn > 0,
    go: (b) => (b.gn > 0 ? smash(b, "#bfefff", 0.15) : say("No shield, no blizzard", GX, near0(0.5), "#5ff5e0", 22, 1.2)),
  },
  stoke: {
    i: "heart",
    stop: 1,
    t: () => "Next: drinks the forge and heals 20%",
    go(b) {
      b.hp = Math.min(b.mx, b.hp + b.mx * 0.2);
      puff(b.x, b.y, "#ffb52e", 20, 160);
      say("+20%", b.x, b.y - 60, "#ffb52e", 24, 1.1);
    },
  },
  arm: {
    i: "crown",
    mark: (b) => mark(b, others(b).filter((e) => !e.el && !e.small), 2),
    t: () => "Next: crowns the marked enemies",
    go(b) {
      for (const e of marked(b)) {
        e.el = 1;
        crown(e, "ward");
        e.mx *= 2;
        e.hp *= 2;
        e.r *= 1.15;
        ring(e.x, e.y, 50, "#6fb8ff");
      }
    },
  },
  bombs: {
    i: "bomb",
    t: () => "Next: throws 3 bombs close to you",
    go() {
      for (let i = 0; i < 3; i++) born(mk("boomer", { n: 2 }));
    },
  },
  blink: {
    i: "eye",
    mark(b) {
      b.bx = b.tx < 195 ? rr(230, 320) : rr(70, 160);
    },
    t: () => "Next: blinks to the ghost and calls 2 phantoms",
    go(b) {
      puff(b.x, b.y, "#c9a4ff", 20, 200);
      b.tx = b.bx || b.tx;
      for (let i = 0; i < 2; i++) born(mk("ghost"));
    },
  },
  split: {
    i: "orbs",
    t: () => "Next: hides between two copies",
    go(b) {
      const L = [76, 195, 314].sort(() => R() - 0.5);
      b.tx = L[0];
      for (const x of L.slice(1)) born(mk("image", { x, y: b.ty, n: 99 }));
      puff(b.x, b.y, "#c9a4ff", 20, 200);
    },
  },
  star: { i: "hit", stop: 1, t: (b) => `Next: a star falls on you for ${hitText(b, 0.18)}`, go: (b) => smash(b, "#ffe9a8") },
  wind: {
    i: "gear",
    mark: (b) => mark(b, others(b).filter((e) => e.n > 1), b.p2 ? 4 : 3),
    t: () => "Next: winds the marked enemies one extra step",
    go(b) {
      for (const e of marked(b)) {
        if (e.n < 2) continue;
        e.n--;
        place(e, Math.min(e.n, turns()), e.tx);
        say("tick", e.x, e.y - e.r - 8, "#ffd45e", 20, 1);
      }
    },
  },
  rewind: {
    i: "loop",
    t: () => "Next: undoes half the damage of this cast",
    go(b) {
      const q = Math.max(0, (b.h0 || b.hp) - b.hp) / 2;
      b.hp += q;
      if (q) say("rewind +" + fmt(q), b.x, b.y - 60, "#ffe9a8", 22, 1.1);
    },
  },
  toll: { i: "hit", stop: 1, t: (b) => `Next: strikes twelve for ${hitText(b, 0.18)}`, go: (b) => smash(b, "#ffd45e") },
  feast: {
    i: "skull",
    mark: (b) => mark(b, others(b).filter((e) => e.n > 1).sort((a, c) => c.mx - a.mx).slice(0, 1), 1),
    ok: (b) => b.tg?.length,
    t: () => "Next: eats the marked enemy to heal. Kill it first",
    go(b) {
      for (const e of marked(b)) {
        zaps.push({ p: [e.x, e.y, b.x, b.y], l: 0.4, c: "#ff5a6e" });
        puff(e.x, e.y, "#ff5a6e", 14, 160);
        e.dead = 1;
        b.hp = Math.min(b.mx, b.hp + b.mx * 0.2);
        say("+20%", b.x, b.y - 60, "#ff9aa8", 24, 1.1);
      }
    },
  },
  tide: {
    i: "drop",
    t: () => "Next: everyone else grows 25% tougher",
    go(b) {
      for (const e of others(b)) {
        e.mx *= 1.25;
        e.hp *= 1.25;
        ring(e.x, e.y, e.r * 1.8, "#ff5a6e");
      }
    },
  },
  rain: { i: "hit", stop: 1, t: (b) => `Next: blood rain for ${hitText(b, 0.18)}`, go: (b) => smash(b, "#ff5a6e") },
  end: { i: "hit", t: () => "Last cast. Everything left attacks", go() {} },
};
const BOSS = WORLDS.map((w, i) => ({
  n: w.boss,
  ...[
    { p1: ["sap", "root"], p2: ["root", "sap"], rage: "The roots wake" },
    { p1: ["court", "bliz"], p2: ["court", "bliz"], rage: "The cold deepens" },
    { p1: ["arm", "stoke"], p2: ["bombs", "stoke", "arm"], rage: "The forge boils over" },
    { p1: ["split", "blink"], p2: ["split", "star", "blink"], rage: "The sky cracks" },
    { p1: ["wind", "rewind"], p2: ["toll", "wind", "rewind"], rage: "The clock runs wild" },
    { p1: ["feast", "tide"], p2: ["rain", "feast", "tide"], rage: "The moon turns red" },
  ][i],
}));
const bossOf = () => foes.find((e) => e.k == "boss" && !e.dead);
// choose and announce what happens after the coming cast
function bossPlan() {
  const b = run.foes.find((e) => e.k == "boss");
  if (!b || b.pl === run.casts) return; // already announced: a resumed run keeps the same move
  b.pl = run.casts;
  foes = run.foes;
  const B = BOSS[b.w],
    L = b.p2 ? B.p2 : B.p1;
  b.brk = b.foil = b.stop = 0;
  b.tg = null;
  b.bx = null;
  b.h0 = b.hp;
  if (b.w == 0) b.ws = any([0.35, 1.57, 2.8].filter((a) => a != b.ws));
  if (b.w == 5) b.ws = any([0.5, 1.57, 2.64].filter((a) => a != b.ws));
  if (b.w > 5) wdPlan(b);
  for (let i = 0; i < L.length; i++) {
    b.mv = L[(b.mi = b.mi || 0) % L.length];
    b.mi++;
    MOVES[b.mv].mark?.(b);
    if ((MOVES[b.mv].ok?.(b) ?? 1) && !(b.tg && !b.tg.length)) break;
  }
  if (run.r == casts() - 1) ((b.mv = "end"), (b.tg = b.bx = null));
  if (MOVES[b.mv].stop) b.stop = Math.max(b.mx * 0.02, b.hp - b.mx * STOP);
}
function bossAct(b) {
  const m = MOVES[b.mv];
  if (m && !b.foil) m.go(b);
  b.tg = b.bx = null;
}
