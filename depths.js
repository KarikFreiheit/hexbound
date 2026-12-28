/* Hexbound depths, hordes, giants and what the fifteen enemies of depthdata.js do. Loaded last. Pictures are in depthart.js.
   Everything here starts with dp.

   Depths: S.dp.r[w] is the deepest depth cleared of world w. A depth run has run.dp (1 to 10) and run.hr (its rules, and the
   twists that are always on: see tw() in game.js). It plays the five stages of one world from a ready-made build.
     dpFreed(w)            is the world freed, so that its depths are open
     dpDeep(w)             deepest one cleared
     dpList(w, d)          the rules of depth d, oldest first
     dpAdds(w, d)          the one it adds: { n, t, i, c }
     dpEnter(w, d)         starts it
     dpPanel(w)            the whole control as HTML: put it anywhere, then hand every click to
     dpTap(e)              which returns 1 when it was meant for the control
   Swarm (run.hd): enemies with sw = 1. Any hit is enough, one in five counts as a full kill, no shields, no numbers.
   Giant (run.gk): its pieces are enemies with gp = 1, 2, 3.. and stand where dpPlace puts them. */
S.dp ??= {};
if (!Array.isArray(S.dp.r)) S.dp.r = [];
for (let i = 0; i < WORLDS.length; i++) S.dp.r[i] = cl(S.dp.r[i] | 0, 0, DP_MAX);

const dpFreed = (w) => S.wu > w + 1 || bestD() >= (w + 1) * 5,
  dpDeep = (w) => S.dp.r[w] || 0,
  dpOpen = (w, d) => dpFreed(w) && d <= dpDeep(w) + 1,
  dpIds = (w, d) => DP_WORLD[w].slice(0, d),
  dpList = (w, d) => dpIds(w, d).map((k) => DP_RULES[k]),
  dpAdds = (w, d) => DP_RULES[DP_WORLD[w][d - 1]],
  dpHas = (k) => !!(run?.dp && run.hr?.[k]),
  dpPay = (d) => 1 + 0.15 * d, // essence in a run
  dpFirst = (w, d) => 30 + 15 * d + 10 * w, // and once for the first time it is cleared
  dpGifts = (w) => (dpDeep(w) >= 5) + (dpDeep(w) >= 10);
// what newRun puts into the run
const dpFresh = (w, d) => ({ dp: d, hr: Object.fromEntries(dpIds(w, d).map((k) => [k, 1])) });
function dpEnter(w, d) {
  if (!dpOpen(w, d)) return void sfx("no");
  delete S.note;
  wipe(() => newRun({ w, dp: d }));
}

/* ---------- Gifts: for good, in every normal run ---------- */
const dpGift = (m) => (run.trl ? 0 : DP_GIFT.reduce((a, q, w) => a + (q.m == m ? q.v * dpGifts(w) : 0), 0));
for (const m of ["hp", "dmg", "chg", "heal", "ess", "xp"]) mod(m, () => 1 + dpGift(m));
ON.start.push(() => {
  if (run.trl) return;
  run.reroll += dpGift("rr");
  run.pts += dpGift("pts");
});
DP_GIFT.forEach((q, w) => {
  FEATS.push({ k: "dp" + w, n: "Bottom of " + (WORLDS[w].sn || WORLDS[w].n), t: "Clear depth 10 of " + WORLDS[w].n, g: DP_MAX, v: () => dpDeep(w), e: 200 + 50 * w, i: I.star, look: ["staff", STAFFS.push(q.l) - 1] });
});

/* ---------- Rules ---------- */
mod("foe", () => (run.dp ? 1 + 0.03 * (run.dp - 1) : 1));
mod("ess", () => (run.dp ? dpPay(run.dp) : 1));
mod("crowd", () => (run.hd ? (run.w < 4 ? 0.8 : 0.55) : run.gk ? 0.45 : 1) * (dpHas("crowd") ? 1.25 : 1));
mod("bite", () => (dpHas("bite") ? 1.4 : 1));
mod("heal", () => (dpHas("thirst") ? 0.5 : 1));
mod("cast", () => (dpHas("wave") ? 1 : 0));
// deeper runs also meet those who live nowhere else
const dpPool = (L) => (run.dp > 2 && !stg().boss ? L.concat("egg", run.dp > 4 ? "lich" : []) : L);
// one more step for an enemy, never the last one
function dpStep(e, s) {
  if (!e || e.n < 2) return;
  e.n--;
  place(e, Math.min(e.n, turns()), e.tx);
  say(s, e.x, e.y - e.r - 8, "#ffd45e", 17, 0.9);
  ring(e.x, e.y, e.r * 1.8, "#ffd45e");
}
const dpSoft = (e) => rsSoft(e) && !e.sw && e.go == null;
// enemies that get up again after this cast
const dpRise = (e, c) => (run.wk ??= []).push({ k: e.k, x: e.x, y: e.y, n: Math.max(2, e.n), mx: e.mx / (e.el ? 3.4 : 1), c });
ON.kill.push((e) => {
  if (dpHas("wake") && dpPlain(e) && ++run.wn % 6 == 0) dpRise(e, "#9be15d");
});
const dpPlain = (e) => !e.sw && !e.gp && !e.rv && !e.small && !["boss", "image", "thief"].includes(e.k);

/* ---------- What the new enemies do ---------- */
Object.assign(LIMIT, { bellows: 2, anvil: 3, wisp: 5, glassling: 4, cuckoo: 4, toad: 3, gargoyle: 4, nest: 2, leech: 2, kite: 5, drummer: 2, inkwell: 2, bookmark: 4, egg: 2, lich: 1 });
FRONT.push("anvil", "toad");
BACK.push("bellows", "drummer", "inkwell", "lich", "leech");
MOB.push("wisp", "kite", "bookmark");
Object.assign(FOE_N, {
  bellows: "A bellows", anvil: "An anvil", wisp: "A wisp", glassling: "A glassling", cuckoo: "A cuckoo", toad: "A toad", gargoyle: "A gargoyle", nest: "A nest", leech: "A leech", kite: "A kite",
  drummer: "A drummer", inkwell: "An inkwell", bookmark: "A bookmark", egg: "An egg", lich: "A lich", mite: "The swarm", gshoulder: "The Colossus", ghand: "The Colossus", gjaw: "The Colossus", gheart: "The Colossus", coil: "The Long Wyrm",
});
// solid in the cast that is flying or the one you are aiming. The last step it always takes alive
const dpStone = (e) => e.k == "gargoyle" && e.n > 1 && !!run && (run.casts + (mode == "fire" || mode == "march" ? 0 : 1) + (e.id || 0)) % 2 == 0;
const dpShut = (e) => e.k == "gheart" && foes.some((f) => f.k == "gshoulder" && !f.dead);
// for sprites: which pose
const dpPose = (e) => (e.k == "gargoyle" ? (dpStone(e) ? 2 : 0) : e.k == "egg" ? e.gw || 0 : 0);
// what these do to a hit. 0: nothing gets through
function dpMul(e, o) {
  if (o.under) return 1;
  if (dpStone(e) || dpShut(e)) {
    tell(e, e.gp ? "closed" : "stone", "#b8b2c8");
    sfx("block", { x: e.x, v: 0.4 });
    return 0;
  }
  if (e.k == "glassling" && o.s && !o.s.b) {
    tell(e, "bounce first", "#bfefff");
    sfx("block", { x: e.x, v: 0.4 });
    return 0;
  }
  if (dpHas("iron") && e.ih != run.casts) {
    e.ih = run.casts;
    return 0.5;
  }
  return 1;
}
// a spell has just turned around on an enemy
function dpBump(s, e, nx, ny) {
  if (e.k == "anvil") {
    // undo the mirror, then straight back
    const v = s.vx * nx + s.vy * ny;
    s.vx = -(s.vx - 2 * v * nx);
    s.vy = -(s.vy - 2 * v * ny);
  } else if (e.k == "toad") {
    s.vy = -Math.max(Math.abs(s.vy), s.v * 0.6);
    s.vx = Math.sign(s.vx || 1) * Math.sqrt(Math.max(0, s.v * s.v - s.vy * s.vy));
    pump(s, 1.25);
    ring(e.x, e.y, 40, "#8fe05a");
    sfx("launcher", { x: s.x, v: 0.5 });
  }
}
// the aim line ends in an inkwell's cloud
const DP_INK = 74;
const dpInk = (x, y) => foes.some((e) => e.k == "inkwell" && !e.dead && hyp(e.x - x, e.y - y) < DP_INK);
function dpSwap(e) {
  if (e.jp == run.casts || e.frz || e.go != null || e.hp <= e.mx * 0.0005) return;
  e.jp = run.casts;
  const L = others(e).filter((f) => f.n > e.n && f.k != "thief" && !f.frz && f.k != "rider");
  if (!L.length) return;
  const f = L.sort((a, b) => a.n - b.n)[0];
  for (const k of ["x", "y", "tx", "ty", "n", "fy"]) [e[k], f[k]] = [f[k], e[k]];
  zaps.push({ p: [e.x, e.y, f.x, f.y], l: 0.25, c: "#a994ff" });
  tell(e, "swap", "#c9b8ff");
}
function dpDead(e) {
  if (e.k == "nest") for (let i = 0; i < 5; i++) dpMite(e.x + Math.cos((i * TAU) / 5) * 22, e.y + Math.sin((i * TAU) / 5) * 22, e.n);
  if (e.k == "bookmark" && !e.rv) dpRise(e, "#f0dfba");
  if (dpPlain(e)) run.lf = { k: e.k, mx: e.mx / (e.el ? 3.4 : 1) };
  if (e.gp) dpBroke(e);
}
// after a cast, for everyone who did not strike
function dpTurn(e) {
  if (e.frz) return;
  if (e.k == "cuckoo" && run.casts % 2 == 0) dpStep(e, "hop");
  if (e.k == "leech" && run.charge > 0) {
    run.charge = Math.max(0, run.charge - 8);
    zaps.push({ p: [GX, K + 30, e.x, e.y], l: 0.35, c: "#ff5a8a" });
    say("drinks", e.x, e.y - e.r - 12, "#ff9ab8", 17, 0.9);
  }
  if (e.k == "drummer") {
    const f = others(e).filter((q) => q.n > 1 && q.go == null && dpSoft(q) && hyp(q.x - e.x, q.y - e.y) < 190).sort((a, b) => hyp(a.x - e.x, a.y - e.y) - hyp(b.x - e.x, b.y - e.y))[0];
    if (f) (dpStep(f, "marches"), ring(e.x, e.y, 60, "#ff9a5c"));
  }
  if (e.k == "egg" && (e.gw = (e.gw || 0) + 1) > 1) {
    dpTurnInto(e, "brute");
    say("hatched", e.x, e.y - e.r - 10, "#ffd45e", 19, 1);
  }
  if (e.k == "lich" && run.lf && foes.length < 60) {
    const q = run.lf;
    run.lf = null;
    dpBack(q.k, e.tx + rr(-50, 50), e.ty + 30, Math.max(2, e.n), q.mx, "#b98aff");
  }
  if (e.k == "gjaw") for (let i = 0; i < 5; i++) dpMite(e.tx + (i - 2) * 26, e.ty + 50 + (i % 2) * 14, Math.max(1, e.n));
}
function dpTurnInto(e, k) {
  const m = FOES[k].hp / FOES[e.k].hp;
  e.r = FOES[k].r * (e.el ? 1.22 : 1);
  e.k = k;
  e.mx *= m;
  e.hp *= m;
  e.gw = 0;
  e.thin = e.full = e.lost = null;
  if (e.gs) e.gn = 0;
  place(e, Math.min(e.n, turns()), e.tx);
  ring(e.x, e.y, 60, foeCol(e));
  puff(e.x, e.y, foeCol(e), 12, 160);
}
function dpBack(k, x, y, n, mx, c) {
  const f = born(mk(k, { x, y, n: Math.min(n, turns()) }));
  f.mx = mx;
  f.hp = mx / 2;
  f.rv = 1; // it drops nothing and does not come back again
  f.gn = 0;
  place(f, f.n, x);
  ring(x, y, 44, c);
  puff(x, y, c, 8, 120);
  say("back again", x, y - 22, c, 17, 0.9);
}

/* ---------- After every cast ---------- */
{
  const march_ = march,
    wave_ = spawnWave,
    round_ = startRound,
    done_ = worldDone,
    die_ = die,
    pause_ = pauseMenu;
  march = () => {
    march_();
    if (mode != "march" || run.bs || pwHeld()) return;
    const last = stg().boss && run.r == casts() - 1,
      over_soon = last || (!foes.length && run.r >= lastWave());
    if (over_soon) return void (run.wk = null);
    for (const q of (run.wk || []).splice(0, 5)) dpBack(q.k, q.x, q.y, q.n, q.mx, q.c);
    if (run.dp) dpAfter();
    dpTrample();
  };
  spawnWave = () => {
    const had = new Set(run.foes),
      r = run.r;
    if (run.gk && !r && !run.hold && !run.bs) dpGiant(run.gk);
    wave_();
    if (run.bs || run.hold || r > lastWave()) return;
    if (run.hd) dpPour(Math.round(dpMany() * (r ? 0.42 / Math.max(1, lastWave()) : 0.58)), r);
    if (run.dp) dpWave(run.foes.filter((f) => !had.has(f)), r);
  };
  startRound = (first, again) => {
    round_(first, again);
    if (!first || run.bs || run.trl) return;
    const k = run.hd ? "horde" : run.gk;
    if (run.dp) {
      if (banner) banner.a = `${stg().boss ? "The boss. " : ""}Depth ${run.dp}, stage ${run.st + 1} of 5`;
      if (!run.st) hint = dpAdds(run.w, run.dp).t;
    }
    if (!k) return;
    run.seen.mite = 1;
    hint = DP_KIND[k].t;
    if (banner) banner.b = DP_KIND[k].n;
    if (!again) sfx("warning", { at: 0.3 });
  };
  worldDone = () => (run.dp ? dpDone() : done_());
  // a boss that gets up once more
  die = (e, o) => {
    if (e.k == "boss" && !e.dead && !e.ag && dpHas("again")) {
      e.ag = 1;
      e.hp = e.mx * 0.35;
      e.gn = 0;
      e.foil = 1;
      banner = { a: BOSS[e.w].n + " gets up again", b: "One more time", l: 1.5 };
      note(BOSS[e.w].n + " gets up again", { k: "big", c: "#ff8a4a", pr: 4, l: 2 });
      ring(e.x, e.y, 130, "#fff");
      puff(e.x, e.y, foeCol(e), 26, 260);
      fxQuake(12);
      sfx("boss_arrive");
      return;
    }
    die_(e, o);
  };
  pauseMenu = () => {
    pause_();
    if (run?.dp) $("ov").querySelector("h2")?.insertAdjacentHTML("afterend", `<p><b>${WORLDS[run.w].n}, depth ${run.dp}</b></p><div class="dpall">${dpList(run.w, run.dp).map((q) => `<p>${ico(q)}<span>${q.t}</span></p>`).join("")}</div>`);
  };
}
// the rules that act between casts
function dpAfter() {
  const L = foes.filter(dpSoft);
  if (dpHas("regrow"))
    for (const e of L)
      if (e.hp < e.mx) {
        e.hp += (e.mx - e.hp) / 2;
        puff(e.x, e.y, "#7dff8a", 3, 60);
      }
  if (dpHas("grow"))
    for (const e of foes) if (!e.sw) ((e.mx *= 1.1), (e.hp *= 1.1));
  if (dpHas("tick")) dpStep(any(L.filter((e) => e.n > 1)), "tick");
  if (dpHas("charged"))
    for (const e of shuffle([...L]).slice(0, 3)) {
      guard(e, 2);
      zaps.push({ p: [cl(e.x + rr(-50, 50), 10, W - 10), e.y - 170, e.x, e.y], l: 0.28, c: WDC });
    }
  if (dpHas("rewrite")) {
    const e = any(L.filter((e) => !foeTier(e) && !e.small && !e.rv && e.k != "twin"));
    if (e) (dpTurnInto(e, "brute"), say("rewritten", e.x, e.y - e.r - 10, "#cfc8ff", 17, 0.9));
  }
  if (dpHas("sprouts") && foes.length < 50) for (let i = 0; i < 2; i++) born(mk("sprout", { n: Math.max(2, turns() - 1) }));
}
// and those that act on a new wave. L: who has just come
function dpWave(L, r) {
  if (dpHas("mirror")) trPairs(L.filter((f) => !f.sw && !f.gp));
  if (dpHas("bombs")) for (let i = 0; i < 3; i++) mk("boomer", { n: 2 + (i > 1) });
  if (r) return;
  run.wn ??= 0;
  if (dpHas("swarm") && !run.hd) dpPour(30, 0);
  if (dpHas("crown2"))
    for (const e of run.foes.filter((e) => dpSoft(e) && !e.el && !e.small && e.k != "twin").sort((a, b) => b.n - a.n || b.mx - a.mx).slice(0, 2)) {
      e.el = 1;
      crown(e);
      e.mx *= 2.4;
      e.hp *= 2.4;
      e.r *= 1.15;
    }
  const b = run.foes.find((e) => e.k == "boss");
  if (b && dpHas("rage")) b.p2 = 1;
}
const dpSay = () => (run.hd ? DP_KIND.horde.t : run.gk ? DP_KIND[run.gk].t : run.dp ? dpAdds(run.w, run.dp).t : "");

/* ---------- Swarms ---------- */
const dpKind = () => {
  if (run.trl || run.bs || stg().boss) return "";
  if (run.inf) return run.st > 5 && run.st % 10 == 6 ? "horde" : run.st > 11 && run.st % 10 == 2 ? (run.st % 20 == 12 ? "colossus" : "wyrm") : "";
  if (DP_HORDE[run.w] == run.st) return "horde";
  const q = DP_GIANT[run.w];
  if (q && q[0] == run.st) return q[1];
  // deep down every world has both
  if (run.dp > 3 && run.st == 1 && run.w < 2) return "horde";
  if (run.dp > 5 && run.st == 3) return run.w % 2 ? "wyrm" : "colossus";
  return "";
};
ON.stage.push(() => {
  const k = dpKind();
  run.hd = k == "horde" ? 1 : 0;
  run.gk = run.hd ? "" : k;
  run.wk = run.lf = null;
  // what is left of a swarm or a giant does not follow you to the next stage
  run.foes = foes = run.foes.filter((f) => !f.sw && !f.gp);
});
const dpMany = () => Math.min(250, 150 + (run.inf ? run.st : D()) * 2 + (run.dp || 0) * 4),
  dpCrowd = () => run.foes.reduce((a, f) => a + (f.sw ? 1 : 0), 0);
// one of the small ones. It costs little: no placing among others, no shield, no bar
function dpMite(x, y, n) {
  if (dpCrowd() > 260) return;
  const s = scale(),
    f = { id: uid++, k: "mite", w: run.w, r: FOES.mite.r, mx: s, hp: s, n: Math.max(1, Math.min(n, turns())), el: 0, small: 0, s0: s, neu: 1, sw: 1, nb: 1, dead: 0, frz: 0, x, y, tx: x, ty: y, fy: 0.5, age: 0, hit: 0, ph: R() * 9 };
  f.tx = cl(x, XL + 12, XR - 12);
  f.ty = cl(y, FT + 12, K - 60);
  const [lo, hi] = band(f.n);
  f.fy = cl(((f.ty - FT) / (K - FT) - lo) / (hi - lo), 0, 1);
  if (mode != "enter" && mode != "menu") f.neu = 0;
  f.x = f.tx;
  f.y = f.ty;
  run.foes.push(f);
  return f;
}
// where the small ones and the pieces of a giant stand, n casts away from you
function dpPlace(f, n) {
  if (f.gp) return dpGiantPut(f, n);
  let x = f.tx;
  if (f.fy == null) ((f.fy = R()), (x = rr(XL + 14, XR - 14))); // nothing reached it where it stood: see outOfCorners in pace.js
  const [lo, hi] = band(n),
    y = cl(Y(lo + f.fy * (hi - lo)), FT + 12, K - 60);
  for (let i = 0; i < 9; i++) {
    const q = cl(x + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 15, XL + 12, XR - 12);
    if (blocked(q, y, 5)) continue;
    x = q;
    break;
  }
  f.tx = x;
  f.ty = y;
}
/* They come in flocks: ribbons, wedges, rings and blocks, a hand's width apart, so that there are lanes to aim through.
   Each fills a part of a row; the first wave reaches down to the second row from you. */
const DP_FLOCK = {
  ribbon: (n) => Array.from({ length: n }, (_, i) => [((i >> 1) - n / 4) * 16, Math.sin(i * 0.22) * 34 + (i % 2) * 17]),
  wedge: (n) => {
    const L = [];
    for (let r = 0; L.length < n; r++) for (let i = 0; i <= r && L.length < n; i++) L.push([(i - r / 2) * 18, 40 - r * 16]);
    return L;
  },
  ring: (n) => Array.from({ length: n }, (_, i) => [Math.cos((i * TAU) / n) * n * 2.7, Math.sin((i * TAU) / n) * n * 1.9]),
  block: (n) => Array.from({ length: n }, (_, i) => [((i % 7) - 3) * 17 + ((i / 7) & 1) * 8, ((i / 7) | 0) * 16 - 24]),
};
function dpPour(n, r) {
  const t = turns(),
    taken = new Set(run.foes.filter((f) => f.sw).map((f) => ((f.tx / 15) | 0) + "," + ((f.ty / 15) | 0)));
  let g = 0;
  while (n > 0 && g++ < 60) {
    const m = Math.min(n, 16 + ((R() * 15) | 0)),
      at = r ? t - (R() < 0.35 ? 1 : 0) : Math.max(Math.min(2, t), t - ((R() * (t - 1)) | 0)),
      [lo, hi] = band(at),
      cx = rr(XL + 60, XR - 60),
      cy = Y(lo + (hi - lo) * rr(0.2, 0.8));
    for (const [dx, dy] of DP_FLOCK[any(Object.keys(DP_FLOCK))](m)) {
      const x = cx + dx,
        y = cy + dy,
        k = ((x / 15) | 0) + "," + ((y / 15) | 0);
      if (x < XL + 12 || x > XR - 12 || y < Y(lo) || y > Y(hi) || taken.has(k) || blocked(x, y, 6)) continue;
      taken.add(k);
      const f = dpMite(x, y, at);
      if (f) f.neu = 1;
      if (--n <= 0) break;
    }
  }
}
// a small one falls. Four of five go quietly: no loot, no relics asked. Gives 1 when nothing more is to do
function dpLight(e, o) {
  cs.sw = (cs.sw || 0) + 1;
  if (cs.sw % 5 == 0) return 0;
  combo++;
  comboT = 1.1;
  fxChips(e.x, e.y, miteCol(e.w), 2, 190, 0, TAU, 4);
  if (fxGap("mite", 0.05)) sfx("kill", { x: e.x, n: Math.min(24, combo >> 2), v: 0.6 });
  return 1;
}
// enemies near a spell. With a crowd on the board they are sorted into rows once a step
let dpRows = [],
  dpT = -1,
  dpF = null,
  dpN = 0;
const DP_NONE = [];
function dpNear(s) {
  if (foes.length < 70) return foes;
  if (dpT != T || dpF != foes || dpN != foes.length) {
    ((dpT = T), (dpF = foes), (dpN = foes.length), (dpRows = []));
    for (const e of foes) for (let i = Math.max(0, ((e.y - e.r - 46 - FT) / 40) | 0); i <= (e.y + e.r + 46 - FT) / 40; i++) (dpRows[i] ??= []).push(e);
  }
  return dpRows[Math.max(0, ((s.y - FT) / 40) | 0)] || DP_NONE;
}

/* ---------- Giants ----------
   As wide as the board, made of pieces you break one by one. They take a step with every cast like everyone else, and
   trample what stands in their way. */
const DP_BODY = {
  // kind, where it sits from the middle of the giant
  colossus: [["gshoulder", -100, -14], ["gshoulder", 100, -14], ["ghand", -150, 80], ["ghand", 150, 80], ["gjaw", 0, 56], ["gheart", 0, -40]],
  wyrm: Array.from({ length: 9 }, (_, i) => ["coil", (i - 4) * 41, Math.sin(i * 0.95 + 0.4) * 44]),
};
function dpGiant(kind) {
  const t = turns();
  DP_BODY[kind].forEach(([k], i) => {
    const f = mk(k, { x: W / 2, y: FT + 100, n: t });
    Object.assign(f, { r: FOES[k].r, mx: FOES[k].hp * f.s0, hp: FOES[k].hp * f.s0, gp: i + 1, gk: kind, gn: 0, el: 0, mod: null });
    if (k == "ghand") f.sc = "#c9c2d2";
    if (k == "coil") f.sc = "#ff8a4a";
    dpGiantPut(f, t);
  });
  dpTrample();
}
const dpMid = (n) => {
  const t = turns(),
    a = FT + 122,
    b = K - 210;
  return t < 2 ? b : a + ((b - a) * (t - cl(n, 1, t))) / (t - 1);
};
function dpGiantPut(f, n) {
  const [, dx, dy] = DP_BODY[f.gk][f.gp - 1],
    m = f.gk == "wyrm" && n % 2 ? -1 : 1; // the wyrm turns around with every step
  f.tx = cl(W / 2 + dx * m, XL + f.r * 0.7, XR - f.r * 0.7);
  f.ty = dpMid(n) + dy;
}
const dpPieces = () => foes.filter((e) => e.gp && !e.dead);
const dpHead = (e) => e.k == "coil" && !foes.some((f) => f.k == "coil" && !f.dead && f.gp < e.gp);
// who hurts you from afar after every cast: living hands, and the head of the wyrm by the length it has left
function dpSpits(e) {
  if (!e.gp || e.dead) return 0;
  if (e.k == "ghand") return (e.sm = 1);
  if (!dpHead(e)) return 0;
  return (e.sm = 0.2 + 0.1 * foes.filter((f) => f.k == "coil" && !f.dead).length);
}
function dpBroke(e) {
  fxQuake(9);
  fxChips(e.x, e.y, foeCol(e), 14, 360, 0, TAU, 9);
  sfx("boom_big", { x: e.x });
  const L = dpPieces().filter((f) => f != e),
    fell = e.k == "gheart" || (e.k == "coil" && !L.length);
  if (e.k == "gshoulder" && !L.some((f) => f.k == "gshoulder")) note("Its heart is open", { k: "big", c: "#ffd45e", pr: 3, l: 2 });
  if (!fell) return;
  for (const f of L) {
    f.dead = 1;
    run.kills++;
    fxKill(f, {});
  }
  chest(run.dp > 4 || D() > 24 ? 2 : 1, e);
  essence(12 + D());
  fxWave(e.x, e.y, 520, foeCol(e), 0.8, 24);
  fxFreeze(0.12, 1);
  fxTitle(DP_KIND[e.gk].n + " falls", "", "#ffd45e", 4, 1.6);
}
// pieces of the board under a giant are crushed
function dpTrample() {
  if (!run.gk) return;
  const L = run.foes.filter((e) => e.gp && !e.dead);
  if (!L.length) return;
  const n = objs.length;
  objs = objs.filter((o) => o.gone || !feet(o).some((c) => L.some((e) => hyp(c[0] - e.tx, c[1] - e.ty) < e.r + c[2] + 2)));
  if (objs.length == n) return;
  objs = objs.filter((q) => (q.t != "sw" || objs.some((o) => o.t == "gun" && o.k == q.k)) && (q.t != "gun" || objs.some((o) => o.t == "sw" && o.k == q.k)));
  objs.forEach((q, i) => (q.id = i));
  if (mode == "march") fxQuake(10);
}

/* ---------- The end of a depth ---------- */
const dpWhere = () => `${WORLDS[run.w].n}, depth ${run.dp}`,
  dpTrack = () => `<div class="dpt" style="--c:${WORLDS[run.w].ui}"><b>${dpWhere()}</b><p>${[0, 1, 2, 3, 4].map((i) => `<i class="${i < run.st ? "on" : i == run.st ? "at" : ""}"></i>`).join("")}</p></div>`;
function dpDone() {
  mode = "menu";
  const w = run.w,
    d = run.dp,
    first = d > dpDeep(w);
  run.foes = foes = [];
  run.st = 5; // for the tools: all five are done
  if (first) {
    S.dp.r[w] = d;
    S.e += dpFirst(w, d);
    run.got += dpFirst(w, d);
  }
  S.run2 = null;
  fire_("over");
  top_("hit", run.hi || 0);
  top_("combo", run.bk || 0);
  featCheck(1);
  const paid = payFeats();
  save();
  ui();
  sfx("world_clear");
  menu = { dead: 1 };
  const q = DP_GIFT[w],
    more = d < DP_MAX;
  proudOff();
  show(
    `<div class="fallen" style="--c:${WORLDS[w].ui}">${mPic("foe:boss:" + w + ":0")}</div><h2>Depth ${d} cleared</h2><p>${WORLDS[w].n}. +${run.got} essence${first ? ", " + dpFirst(w, d) + " of it for the first time" : ""}</p>${highlights()}${
      first && d % 5 == 0 ? `<div class="found"><div class="fi gold">${ico(q)}<p><b>${q.n}, yours for good</b><br>${q.t}${d == DP_MAX ? " more, and a new staff light: " + q.l[0].toLowerCase() : ""}</p></div></div>` : ""
    }${paidRow(paid)}${
      more ? `<div class="found"><div class="fi">${ico(dpAdds(w, d + 1))}<p><b>Depth ${d + 1} adds: ${dpAdds(w, d + 1).n}</b><br>${dpAdds(w, d + 1).t}</p></div></div>` : `<p><b>You stand at the bottom of ${WORLDS[w].n}.</b></p>`
    }<div class="stk"><button class="go" data-n>${more ? "On to depth " + (d + 1) : "Depth " + d + " again"}</button><button class="alt" data-h>Home</button></div>`,
    "tight",
  );
  $("ov").onclick = (e) => {
    if (e.target.closest("[data-n]")) wipe(() => newRun({ w, dp: more ? d + 1 : d }));
    else if (e.target.closest("[data-h]")) wipe(goHome);
  };
}

/* ---------- The control ---------- */
let dpSel = 0, // the depth picked in the control
  dpRul = 0, // the rule of it that is explained, 0: the newest
  dpSelW = -1;
function dpPanel(w) {
  if (!dpFreed(w)) return `<div class="dpp" data-dpw="${w}"><p>Free ${WORLDS[w].n} to open its depths.</p></div>`;
  if (dpSelW != w) ((dpSelW = w), (dpSel = Math.min(DP_MAX, dpDeep(w) + 1)), (dpRul = 0));
  const d = dpSel,
    deep = dpDeep(w),
    r = dpRul || d,
    q = dpAdds(w, r),
    ok = dpOpen(w, d),
    z = DP_GIFT[w],
    gd = d > 5 ? 10 : 5;
  return `<div class="dpp" data-dpw="${w}" style="--c:${WORLDS[w].ui}"><div class="dpl">${Array.from({ length: DP_MAX }, (_, i) => i + 1)
    .map((i) => `<button data-dpd="${i}" class="${i <= deep ? "ok" : i == deep + 1 ? "nx" : "lk"} ${i == d ? "on" : ""}" aria-label="Depth ${i}${i <= deep ? ", cleared" : i > deep + 1 ? ", locked" : ""}">${i}${i % 5 ? "" : "<i></i>"}</button>`)
    .join("")}</div><div class="fi dpn">${ico(q)}<p><b>${r == d ? "New here" : "Depth " + r}: ${q.n}</b><br>${q.t}</p></div>${
    d > 1
      ? `<div class="dpr"><small>All its rules</small>${dpList(w, d)
          .map((o, i) => `<button data-dpq="${i + 1}" class="${i + 1 == r ? "on" : ""}" aria-label="${o.n}">${ico(o)}</button>`)
          .join("")}</div>`
      : ""
  }<div class="dpy"><span>${gemI} +${Math.round((dpPay(d) - 1) * 100)}% essence</span>${d > deep ? `<span>First time: ${dpFirst(w, d)} more</span>` : "<span>Cleared</span>"}</div>${
    deep < gd ? `<p class="dpg">Depth ${gd}: ${z.t}${gd == 10 ? ", staff light" : ""}</p>` : ""
  }<button class="go ${ok ? "" : "off"}" data-dpgo>${ok ? "Enter depth " + d : LOCK + " Clear depth " + (d - 1) + " first"}</button></div>`;
}
function dpTap(e) {
  const p = e.target.closest?.(".dpp");
  if (!p) return 0;
  const w = +p.dataset.dpw,
    a = e.target.closest("[data-dpd]"),
    b = e.target.closest("[data-dpq]");
  if (a) ((dpSel = +a.dataset.dpd), (dpRul = 0));
  else if (b) dpRul = +b.dataset.dpq;
  else {
    if (e.target.closest("[data-dpgo]")) dpEnter(w, dpSel);
    return 1;
  }
  sfx("tap");
  p.outerHTML = dpPanel(w);
  return 1;
}
// its own page, opened from the home screen
function dpPage(w) {
  $("home").hidden = true;
  show(`${mHead(WORLDS[w].sn || WORLDS[w].n, ess(S.e), 1)}<div class="fallen dph" style="--c:${WORLDS[w].ui}">${mPic("foe:boss:" + w + ":0")}</div><p class="lead">Every depth adds one rule. You start with a build made for it.</p>${dpPanel(w)}`, "tight");
  $("ov").onclick = dpTap;
}
const DP_ICON = "M9 12h40v7H9zM15 23h28v7H15zM21 34h16v7H21zM29 53l-7-8h14z";
CHIPS.push({
  k: "depth",
  on: () => S.vw != INF_VW && dpFreed(S.vw - 1),
  html: () => `${ico({ c: "#4a2f7a", i: DP_ICON })}<span>Depths<br><small>${dpDeep(S.vw - 1) ? dpDeep(S.vw - 1) + " of 10" : "New"}</small></span>`,
  go: () => dpPage(S.vw - 1),
});
if (typeof ahead == "function")
  ahead({ id: "depths", n: "Depths", t: "Every freed world can be entered again, ten times deeper. Each depth adds a rule and pays more.", i: DP_ICON, c: "#4a2f7a", w: 2, open: () => S.wu > 1, how: "Free Gloomwood" });
