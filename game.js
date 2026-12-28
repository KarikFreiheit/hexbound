const $ = (i) => document.getElementById(i),
  cv = $("c"),
  TAU = Math.PI * 2,
  R = () => RNG(),
  rr = (a, b) => a + R() * (b - a),
  cl = (v, a, b) => (v < a ? a : v > b ? b : v),
  copy = (o) => JSON.parse(JSON.stringify(o)),
  any = (a) => a[(R() * a.length) | 0],
  hyp = Math.hypot;
let g = cv.getContext("2d"); // fx.js points this at a sprite while it bakes one
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const W = 390,
  TOP = 94;
let H = 760,
  K = 620,
  FT = TOP,
  LEN = 1,
  cam = 0; // the board runs from FT (far end) to K (your line); cam scrolls it
const BIG = 1e290, // damage and health stop here, so nothing ever turns into Infinity (which a save cannot hold)
  // 9.5, 950, 1,640, 16.4k, 230k, 1.6m, 2.1b, 3.4t. Only past a thousand trillion does it turn into 1.6e15
  fmt = (n) => {
    if (n < 0) return "-" + fmt(-n);
    if (n < 9.95) return String(+n.toFixed(1));
    if (n < 9999.5) return String(Math.round(n)).replace(/^(\d)(\d{3})$/, "$1,$2");
    for (const [v, u] of [[1e3, "k"], [1e6, "m"], [1e9, "b"], [1e12, "t"]]) {
      const q = n / v;
      if (q < 999.5) return (q < 99.95 ? +q.toFixed(1) : Math.round(q)) + u;
    }
    return n.toExponential(1).replace("e+", "e");
  },
  plural = (n, s) => n + " " + s + (n == 1 ? "" : "s");

/* ---------- Save ---------- */
// December 2026: 20 new spells replaced the 22 old ones. Old spell: [what it cost, the new one that takes its place]
const OLD_SPELLS = {
  arcane: [0, "darts"],
  fire: [0, "coals"],
  frost: [0, "hail"],
  storm: [0, "tether"],
  seeker: [0, "raven"],
  star: [80, "keg"],
  moon: [80, "skate"],
  snow: [80, "snowball"],
  blink: [80, "echo"],
  venom: [80, "plague"],
  void: [350, "hook"],
  firefly: [350, "wheel"],
  crystal: [350, "bell"],
  cyclone: [350, "pinball"],
  sun: [350, "sunfall"],
  comet: [1200, "phoenix"],
  door: [1200, "tether"],
  voodoo: [1200, "doll"],
  dragon: [5000, "phoenix"],
  winter: [5000, "winter"],
  hour: [5000, "constellation"],
  scythe: [5000, "reaper"],
};
// pays back what was spent on old spells and moves the rest of the save over. Runs once
function newSpells(hadRun) {
  const first = (k) => Object.keys(SPELLS).find((q) => SPELLS[q].cl == SPELLS[k].cl && !SPELLS[q].tier),
    own = S.sp || {},
    ms = S.ms;
  let back = 0;
  S.sp = {};
  S.ms = {};
  for (const k in OLD_SPELLS) {
    const [p, to] = OLD_SPELLS[k];
    if (own[k]) back += p;
    if (ms[k] > 0) S.ms[first(to)] = Math.max(S.ms[first(to)] || 0, ms[k]); // the starter of a class inherits its best mastery
    for (const q of ["mul", "cnt", "bnc", "sz", "cr"]) {
      const a = "s_" + k + "_" + q,
        b = relNow("s_" + to + "_" + q);
      if (!S.cd[a] || (k == to && RELICS[b])) continue;
      if (RELICS[b]) S.cd[b] = RELICS[b].rq + 1; // what you have found counts at the rarity it has now
      delete S.cd[a];
    }
  }
  if (OLD_SPELLS[S.st]) S.st = first(OLD_SPELLS[S.st][1]);
  delete S.goal;
  const gift = hadRun ? 40 : 0;
  S.e += back + gift;
  S.note = { back, gift };
}
const KEY = "hexbound1",
  SLOTS = ["wand", "hat", "charm"];
let S = {
  e: 0,
  up: { dmg: 0, hp: 0, luck: 0 },
  inv: [],
  eq: {},
  wu: 1,
  w0: 1,
  un: {},
  best: 0,
  bi: 0,
  mute: 0,
  run2: null,
  tr: {},
  sp: {},
  st: TOPUP,
  how: 0,
};
let oldSave = 0;
try {
  const raw = localStorage.getItem(KEY);
  if (raw) {
    Object.assign(S, JSON.parse(raw));
    oldSave = 1;
  }
  else {
    const o = JSON.parse(localStorage.getItem("lampTide1") || "null");
    if (o) {
      S.e = o.e || 0;
      for (const k in S.up) S.up[k] = o[k] || 0;
    }
  }
} catch (e) {}
delete S.run;
const hadRun = !!S.run2;
if (S.run2 && S.run2.v != 9) S.run2 = null;
wdMigrate(S);
relMigrate(S);
for (const k in S.run2?.rel) if (!RELICS[k]) delete S.run2.rel[k]; // relics that no longer exist
S.xp ??= 0;
S.rank ??= 0;
S.ms ??= {};
S.cd ??= {};
S.sp ??= {};
S.robe ??= 0;
for (const k in S.tr) {
  for (const d of S.tr[k]) S.e += (d > 3 ? 30 : 0) + (d > 4 ? 80 : 0);
}
S.tr = {};
S.eq ??= {};
// a save from another version, or a damaged one, must never stop the game from opening
{
  const num = (o, k, d = 0) => (o[k] = Number.isFinite(o[k]) ? o[k] : d),
    fits = (i) => i && GEAR[i.s]?.b[i.b] && QUAL[i.q] && Array.isArray(i.a) && i.a.every((x) => AFFIX[x[0]]);
  for (const k of ["e", "xp", "rank", "bi", "robe"]) num(S, k);
  num(S, "wu", 1);
  num(S, "w0", 1);
  S.w0 = cl(S.w0, 1, WORLDS.length);
  for (const k in UPS) num((S.up ??= {}), k);
  if (S.sys != 2) {
    if (oldSave) newSpells(hadRun);
    S.sys = 2;
  }
  if (!SPELLS[S.st]) S.st = TOPUP;
  S.inv = (Array.isArray(S.inv) ? S.inv : []).filter(fits);
  for (const [s, b] of [
    ["wand", "oak"],
    ["hat", "point"],
    ["charm", "cat"],
  ])
    if (!fits(S.eq[s])) S.eq[s] = { s, b, q: 0, a: [] };
  const run_ = (r) => {
    for (const k in r.rel) if (!RELICS[k]) delete r.rel[k];
    for (const k in r.wep) if (!SPELLS[k]) delete r.wep[k];
    for (const k in r.pacts) if (!PACTS[k]) delete r.pacts[k];
    if (r.path2 && !TWISTS[r.path2.tw]) r.path2 = null;
    if (r.path && !(TWISTS[r.path.tw] && PRIZES[r.path.pz])) r.path = null;
    r.foes = (r.foes || []).filter((f) => FOES[f.k] && Number.isFinite(f.hp) && Number.isFinite(f.ty));
    return Object.keys(r.wep || {}).length && Number.isFinite(r.hp) && WORLDS[r.w];
  };
  if (S.run2 && !run_(S.run2)) S.run2 = null;
  // checkpoints (retry.js) are runs too
  const c = S.cp;
  if (c && !(c.m && c.at && Number.isFinite(c.n))) delete S.cp;
  else if (c)
    for (const id in c.m) {
      const z = c.m[id];
      if (z?.v != 9 || !z.rel || !z.s || !Array.isArray(z.gr) || !run_(z)) delete c.m[id];
    }
  if (typeof S.cpp != "object") delete S.cpp;
}
const save = () => {
  if (globalThis.exStopped) return; // another save is about to be opened, see extras.js
  S.ts = Date.now();
  globalThis.exHook?.();
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch (e) {
    if (!S.cp) return;
    // no room left: everything else matters more than the checkpoints
    delete S.cp;
    try {
      localStorage.setItem(KEY, JSON.stringify(S));
    } catch (e) {}
  }
};
const known = (k) => !SPELLS[k].tier || S.sp[k],
  price = (k) => {
    const t = SPELLS[k].tier || 0;
    return t ? TIERS[t].p + TIERS[t].up * Object.keys(SPELLS).filter((q) => q != k && SPELLS[q].tier == t && S.sp[q]).length : 0;
  };
const perk = (t) => TRACK.slice(0, S.rank).filter((q) => q[0] == t).length,
  perkMax = (t) =>
    Math.max(
      0,
      ...TRACK.slice(0, S.rank)
        .filter((q) => q[0] == t)
        .map((q) => q[1] || 0),
    );
const mlv = (k) => Math.min(25, Math.floor(Math.sqrt((S.ms[k] || 0) / 30))),
  mNext = (k) => 30 * (mlv(k) + 1) ** 2; // spell mastery: +3% damage a level, forever

/* ---------- Sound ----------
 audio.js holds the synth: use sfx("name"). snd is the old plain beep. */
const snd = AUDIO.tone;
AUDIO.init();

/* ---------- State ----------
 mode: home | enter (enemies appear, long boards scroll past) | aim | fire | march (they advance or strike) | menu
 A stage lasts 3 to 6 casts depending on its length. Infinite mode builds its own stages. */
let mode = "home",
  run = null,
  foes = [],
  shots = [],
  line = [],
  parts = [],
  texts = [],
  zaps = [],
  rings = [],
  beams = [],
  picks = [],
  T = 0,
  mt = 0,
  scout = 0,
  shake = 0,
  flash = 0,
  flashC = "224,64,94",
  aim = -Math.PI / 2 + 0.3,
  over_ = 0,
  open = 0,
  hint = "",
  combo = 0,
  comboT = 0,
  banner = null,
  objs = [],
  wind = 0,
  heavy = 0,
  slow = 0,
  uid = 1,
  menu = null,
  dust = [],
  boomQ = [],
  settled = 0,
  OT = 0, // the clock moving pieces run on: it stops in menus and is saved with the run
  cs = {},
  WS = {};
const stg = () => (run.bs ? rdStage() : run.inf ? run.sg : bxStage(WORLDS[run.w].stages[run.st % 5])),
  world = () => WORLDS[run.w],
  rel = (k) => run.rel[k]?.n || 0,
  GOLD = (n) => (n >= 10 ? 3 : n >= 6 ? 2 : n >= 3 ? 1.5 : 1),
  goldOf = (k) => (rel(k) ? GOLD(rel(k) + rel("x_midas")) : 1), // Midas hand counts as a copy of everything
  flat = (k) => rel(k) + (goldOf(k) > 1 ? 1 : 0), // relics where only the number of copies matters
  one = (k) => RELICS[k].m ?? 1, // the strength of one copy
  rv = (k) => {
    const q = run.rel[k];
    return q ? q.n * one(k) * goldOf(k) : 0;
  },
  rf = (k) => rv(k) * (RELICS[k].f || 1),
  xv = (k) => rv("x_" + k),
  pact = (k) => (run.pacts?.[k] ? 1 : 0);
const maxHp = () =>
    run.hr?.frail ? 1 : moda("plates") || Math.max(
      10,
      Math.round(
        (TUNE.hp + run.s.hp + (run.trl ? 0 : perk("hp") * 30)) * 0.88 ** rel("x_cannon") * (pact("glass") ? 0.5 : 1) * modx("hp"),
      ),
    ),
  lk = () => run.s.luck / (1 + run.s.luck);
const D = () => (run.trl?.d != null ? run.trl.d + run.trl.i : run.inf ? run.st : run.loop * WORLDS.length * 5 + run.w * 5 + run.st + (run.dd || 0)); // how many stages deep
const tw = (k) => run.path?.tw == k || run.path2?.tw == k || !!run.hr?.[k], // hr: house rules of a trial, trials.js
  casts = () => run.cst || turnsFor(LEN),
  turns = () => Math.max(2, casts() - (stg().march ? 1 : 0) - (tw("dpmarch") ? 1 : 0) - pact("frenzy") - (tw("rush") ? 1 : 0)),
  lastWave = () => (run.hr?.once ? 0 : casts() - 2);
// how much more health enemies have on stage i + 2 than on stage i + 1
const hpStep = (i) => TUNE.hpStage[Math.min(TUNE.hpStage.length - 1, (i / 5) | 0)] + (run.inf ? TUNE.infHp : 0) + Math.max(0, i - 39) * 0.004;
const scale = () => {
  let v = 1;
  for (let i = 0; i < D(); i++) v *= hpStep(i);
  return Math.min(BIG, v * (1 + run.r * 0.06) * (pact("titan") ? 1.8 : 1) * (pact("greed") ? 1.6 : 1) * modx("foe"));
};
/* Your damage is four numbers multiplied, and everything else only adds to one of them, so it climbs in steps you can follow:
   TUNE.dmg, then what you own for good (run.s.mul: boosts and gear), then the bonus for all spells (relMul: stages cleared,
   relics, this run's gains), then the spell's own (WS[k].mul in calc: tree, Empower, its relics, mastery).
   A shot in flight gains shares of its own starting damage: see grow(). */
const relMul = () => {
  const n = slots().length,
    C = new Set(acts().map((k) => SPELLS[k].cl)).size;
  let T = 0;
  for (const k in run.rel) T += run.rel[k].n;
  return (
    (1 +
      TUNE.stagePower * run.lvl +
      run.s.add +
      (cs.fate || 0) +
      rf("a_mul") +
      xv("ruby") * 0.004 * run.kills +
      xv("glut") * 0.012 * T +
      (n < 4 ? xv("mono") * 0.5 : 0) +
      xv("rain") * 0.14 * C +
      xv("tall") * 0.1 * LEN +
      xv("cannon") * 0.6 +
      xv("tithe") * 0.4 +
      xv("miser") * 0.05 * run.pts +
      (rel("x_frame") ? xv("frame") * 0.15 * goldCount() : 0))
  );
};
const might = () =>
    Math.min(
      BIG,
      TUNE.dmg * run.s.mul * relMul() * (pact("glass") ? 3 : 1) * (tw("dark") ? 1.6 : 1) * modx("dmg"),
    ),
  ovr = () => 1, // was Overload. Powers (powers.js) change what a cast does, not how hard it hits
  power = (k) => might() * WS[k].mul * ovr();
// one hit of your strongest spell right now. Everything that is not a spell deals a share of this
const best = () => Math.max(might(), ...slots().map((k) => might() * (WS[k]?.mul || 1)));
// and what it was one stage ago
const Y = (y) => FT + y * (K - FT),
  near0 = (y) => K - (1 - y) * (K - TOP),
  slots = () => Object.keys(run.wep),
  // the spells at work: a fused spell (fusion.js) counts as the two it was made from
  acts = () => slots().flatMap((k) => SPELLS[k].fu || k),
  hasSp = (k) => acts().includes(k);

// upgrades on a spell, learning it included
// branch levels of a spell: always as many as its tree has branches, at least four. Older saves have three
const padL = (w, k) => {
  const n = Math.max(4, SPELLS[k]?.tree.length || 0);
  w.l ??= [];
  while (w.l.length < n) w.l.push(0);
  return w.l;
};
const cost1 = (k) => 1 + run.wep[k].l.reduce((a, b) => a + b, 0) + (run.wep[k].m || 0),
  spent = (c) =>
    slots()
      .reduce((a, k) => a + (SPELLS[k].fu ? fuSpent(k, c) : SPELLS[k].cl == c ? cost1(k) : 0), 0);
let CP = {};
const mast = (c, i) => CP[c] >= MAST[i]; // class powers you have reached
// turns a spell's chosen nodes into its working stats
function calc() {
  WS = {};
  for (const c in CLASSES) CP[c] = spent(c);
  fuList().forEach(([k, w, i]) => {
    const z0 = SPELLS[k],
      s = { cnt: 0, mul: 1, bnc: 0, prc: 0, sz: 1, cr: 0, cx: 0, bank: 0, ...z0.base };
    padL(w, k).forEach((n, b) => {
      for (let j = 0; j < n && z0.tree[b]; j++) {
        const m = SPELLS[k].tree[b][j + 1][2];
        for (const q in m) s[q] = (s[q] || 0) + m[q] * (q == "mul" ? z0.base.mul ?? 1 : 1);
      }
    });
    if (s.chain) ((s.chm ??= 0.35), (s.rng ??= 135));
    if (s.psn) s.psm ??= 0.2;
    if (s.bm) s.boom ??= 46;
    const C0 = SPELLS[k].cl,
      rr3 = (q) => {
        let v = 0;
        for (const p of ["s_" + k, "c_" + C0])
          for (const e of ["_mul", "_bnc", "_cnt"]) for (const [z, x] of (run.rel[p + e] && RELICS[p + e]?.gives) || []) if (z == q) v += rv(p + e) * x;
        return v;
      };
    s.mul += (z0.base.mul ?? 1) * (0.15 * (w.m || 0) + rr3("mul") + (run.trl ? 0 : 0.03 * mlv(k)));
    s.cr += rr3("cr") + rf("a_cr");
    s.bnc += Math.round(rr3("bnc") + rf("a_bnc"));
    s.sz *= 1 + rr3("sz") + rf("a_sz");
    s.cnt -= w.few || 0;
    if (i == 0) s.cnt += run.s.shots + moda("shots");
    s.cnt += Math.floor(rr3("cnt") + rf("a_cnt") + 0.01);
    s.prc += rel("x_quill") ? Math.max(1, Math.floor(xv("quill") * 0.6)) : 0;
    if (rel("x_hydra")) s.split = (s.split || 0) + flat("x_hydra");
    if (xv("last")) s.twice = 1 - (1 - (s.twice || 0)) * (1 - Math.min(0.8, xv("last") * 0.08));
    if (rel("x_loop")) s.ret = (s.ret || 0) + flat("x_loop");
    if (rel("x_refund")) s.refund = (s.refund || 0) + Math.max(1, Math.floor(xv("refund") * 0.6));
    s.cx += xv("critx") * 0.35;
    s.max = TUNE.bounce + moda("bnc") + run.s.bounce + s.bnc + (pact("rubber") ? 12 : 0);
    // size past what fits on the board turns into damage at half rate, so it is never wasted
    const z = s.sz * run.s.size * (pact("titan") ? 2 : 1),
      cap = z0.smax || 3.6;
    s.size = Math.min(cap, z);
    if (z > cap) s.mul *= 1 + (z / cap - 1) * 0.5;
    if (run.hat == "hood") s.burn = (s.burn || 0) + 0.4;
    const c = SPELLS[k].cl;
    s.cl = c;
    if (c == "flame" && mast(c, 0)) s.burn = (s.burn || 0) + 0.25;
    if (c == "frost" && mast(c, 0)) s.frz = (s.frz || 0) + 0.1;
    if (mast("arcane", 0)) s.max += 1;
    if (mast("arcane", 1)) s.bank += 0.06;
    if (mast("arcane", 2)) s.twice = 1 - (1 - (s.twice || 0)) * 0.88;
    if (mast("shadow", 1)) s.exec = Math.max(s.exec || 0, 0.08);
    if (s.exec) s.exec = Math.min(0.1, s.exec);
    WS[k] = s;
  });
  fuCalc();
}
function learn(k) {
  if (!run.wep[k] && hasSp(k)) return; // it lives on in a fused spell
  run.wep[k] ??= { l: [0, 0, 0, 0], m: 0 };
  calc();
}
// what you own for good, at the start of a run: boosts and gear
function baseStats() {
  const s = { mul: 1, add: 0, bounce: 0, crit: 0.05, critx: 2, size: 1, luck: 0, hp: 0, shots: 0 };
  for (const k in UPS) UPS[k].f(s, S.up[k]);
  for (const k of SLOTS) for (const [a, v] of S.eq[k].a) AFFIX[a].f(s, v);
  if (S.eq.hat.b == "point") s.bounce += 2;
  if (S.eq.charm.b == "cat") s.crit += 0.15;
  if (S.eq.charm.b == "dice") s.luck += 0.3;
  return s;
}
const KIT_ADD = [0, 0, 0.5, 1.5, 2.5, 2.5, 2.8, 9]; // how much a ready-made build has grown on the way to each world
function newRun(o = {}) {
  const w0 = o.inf ? 0 : (o.w ?? S.w0 - 1),
    s0 = o.inf ? 0 : o.st || 0, // start at a later stage of the world (map.js): the ready-made build is as long as the way there
    n0 = w0 * 5 + s0;
  run = {
    v: 9,
    pts: PTS.start + perk("pts"),
    chests: [],
    path: null,
    rank0: S.rank,
    xp0: S.xp,
    best0: (o.inf ? S.bi : S.best2 || S.best) || 0,
    xpg: 0,
    inf: o.inf ? 1 : 0,
    wz: o.wz || S.wz,
    w: w0,
    ...(o.dp && dpFresh(w0, o.dp)),
    st: s0,
    from: s0,
    r: 0,
    loop: 0,
    lvl: 0,
    s: baseStats(),
    b0: baseStats(),
    wep: {},
    rel: {},
    pacts: {},
    wand: S.eq.wand.b,
    hat: S.eq.hat.b,
    charm: S.eq.charm.b,
    foes: [],
    kills: 0,
    casts: 0,
    charge: 100, // the wizard's power is ready at the start
    reroll: 3 + perk("rr"),
    got: 0,
    found: [],
    todo: [],
    seen: {},
    hp: 1,
  };
  relIndex();
  if (!trNew) {
    cpLineOf();
    S.cp.now = 0;
    if (s0) run.ln = "m" + w0; // all starts inside this world share one line: only what goes past the best of them is paid (retry.js)
  }
  if (run.charm == "glass") run.reroll += 4;
  // you always start with three shots: a spell that fires fewer is topped up with star darts
  const st0 = trNew ? S.st : w6Spell(run.wz); // some wizards bring a spell of their own, wizpath.js
  learn(st0);
  if (SPELLS[st0].base.cnt < 3 && st0 != TOPUP) {
    learn(TOPUP);
    run.wep[TOPUP].few = SPELLS[TOPUP].base.cnt - 3 + SPELLS[st0].base.cnt;
    calc();
  }
  run.hp = maxHp();
  {
    const q = perkMax("start");
    if (q) gain(...rollRelic(q));
    if (run.charm == "idol") gain(...rollRelic(0));
  }
  for (let i = 0; i < n0; i++) {
    run.lvl++;
    const w = Math.min(4, (i / 5) | 0); // later worlds hand out more
    run.pts += PTS.head[w];
    autoSpend();
    // a ready-made build, about what a run brings here: some relics a stage, each the best of three or four (measured with tools/lab.js, show:"arr")
    for (let j = 0; j < [2, 3, 4, 3, 2][w]; j++) gain(...(w > 1 ? [0, 0, 0, 0] : [0, 0, 0]).map(() => rollRelic(j ? Math.min(2, w) : Math.min(3, w + 1))).sort((a, b) => RELICS[b[0]].rq - RELICS[a[0]].rq)[0]);
    if (i % 5 < 2) run.reroll++;
  }
  // relics that grow while you play have grown on the way here too: without this a ready-made build hits far softer than one you played
  if (n0) {
    const G = KIT_ADD,
      i = Math.min(G.length - 1, w0);
    run.s.add += relMul() * (G[i] + ((Math.min(G[i + 1] ?? G[i], G[i] * 1.5 + 0.5) - G[i]) * s0) / 5);
  }
  run.found = [];
  if (n0) proudOff();
  if (n0 && run.rs) ((run.rs.show = []), (run.rs.showA = [])); // a ready-made build does not celebrate itself
  fire_("start");
  calc();
  run.hp = maxHp();
  if (n0) cpMake(null, s0 ? 2 : 1);
  enterStage();
}

/* ---------- Boards: layouts, pieces and twists are in boards.js ---------- */
function enterStage() {
  things = [];
  run.r = 0;
  run.len = 0;
  run.cst = 0;
  bxPick();
  if (run.inf) ((run.sg = genFloor()), (run.w = (((run.st / 5) | 0) + (run.trl?.o || 0)) % WORLDS.length));
  loadStage();
  run.len = LEN;
  run.cst = Math.max(2, turnsFor(LEN) + Math.min(3, moda("cast")));
  run.opn = 0;
  fire_("stage");
  const s = stg(),
    t = turns();
  for (const f of run.foes) {
    f.n = Math.min(f.n, t);
    place(f, f.n);
  }
  banner = run.inf
    ? { a: "Floor " + (run.st + 1), b: s.boss ? WORLDS[s.bw].boss : s.n, l: 2.4 }
    : { a: `${s.boss ? "The boss. " : ""}${world().n}, stage ${run.st + 1} of 5`, b: s.boss ? world().boss : s.n, l: 2.4 };
  if (run.path) {
    banner.c = TWISTS[run.path.tw].n;
    banner.i = TWISTS[run.path.tw];
  }
  if (s.boss) sfx("boss_arrive", { at: 0.4 });
  spawnWave();
  startRound(1);
}
// n casts away from you, on a board that takes t casts to cross
function band(n) {
  const t = Math.max(turns(), casts()),
    i = cl(t - n, 0, t - 1),
    z = 0.98 - 0.15 / Math.max(1, LEN); // the last row ends just before you, however long the board is, so you always see it
  // on long boards the last two rows are drawn together on your own screen, so you always see who comes next
  const a = t > 3 ? Math.min(1 / t, 0.42 / LEN) : 1 / t,
    b = t > 3 ? (1 - 2 * a) / (t - 2) : a,
    at = (j) => 0.02 + z * (j <= t - 2 ? j * b : (t - 2) * b + (j - t + 2) * a);
  return [at(i), at(i + 1)];
}
// f.fy remembers how deep in its band an enemy stands, so formations hold together as they advance
function place(f, n, ox, oy) {
  if (f.sw || f.gp) return dpPlace(f, n);
  const [lo, hi] = band(n);
  if (f.k == "rider" && board(f, Y(lo), Y(hi))) return;
  if (oy == null && f.fy != null) oy = Y(lo + f.fy * (hi - lo));
  const keep = oy != null;
  for (let i = 0; i < 140; i++) {
    const e = i > 70 ? 0.05 / LEN : 0,
      p = i > 105 ? -8 : 4,
      x =
        ox != null && i < 50
          ? cl(ox + rr(-1, 1) * (keep ? i * 1.7 : 18 + i * 2), XL + f.r + 5, XR - f.r - 5)
          : rr(XL + f.r + 5, XR - f.r - 5),
      y = cl(
        keep && i < 50 ? cl(oy + rr(-1, 1) * i * 1.7, Y(lo), Y(hi)) : rr(Y(lo - e), Y(hi + e)),
        FT + f.r + 4,
        K - 60,
      );
    if (!blocked(x, y, f.r, f.sd) && !run.foes.some((o) => o != f && !o.sw && sdOk(o.sd, f.sd) && hyp(o.tx - x, o.ty - y) < o.r + f.r + p)) {
      f.tx = x;
      f.ty = y;
      f.fy = cl(((y - FT) / (K - FT) - lo) / (hi - lo), 0, 1);
      return;
    }
  }
  f.tx = cl(f.tx ?? rr(30, 360), XL + f.r + 2, XR - f.r - 2);
  f.ty = Y((lo + hi) / 2);
}
function mk(k, o = {}) {
  const F = FOES[k],
    t = turns(),
    hp =
      F.hp *
      scale() *
      (o.el ? 3.4 : 1) *
      (o.m || 1) *
      (tw("giants") && k != "boss" ? 2.6 : tw("horde") && k != "boss" ? 0.55 : 1),
    f = {
      id: uid++,
      k,
      w: run.inf && k == "boss" ? stg().bw : run.w,
      r: F.r * (o.el ? 1.22 : 1) * (o.small ? 0.68 : 1) * (tw("giants") && k != "boss" ? 1.4 : 1),
      mx: hp,
      hp,
      n: k == "boss" ? 99 : (o.n ?? t) + (o.n == null ? Math.min(4, flat("x_sand")) : 0),
      el: o.el ? 1 : 0,
      small: o.small ? 1 : 0,
      s0: scale(), // what one point of health was worth when it was made: tells weak from strong
      neu: 1,
    };
  if (run.sd) sdMade(f, o);
  if (o.el) crown(f);
  wdMade(f);
  foeMade(f, (stg().ice || tw("frozen")) && k != "boss" && k != "image");
  if (k == "runner" && o.n == null) f.n = Math.max(2, Math.ceil(t * 0.6));
  if (k == "boss") {
    f.tx = W / 2;
    f.ty = FT + 80;
  } else if (o.x != null) {
    f.tx = cl(o.x, XL + f.r + 4, XR - f.r - 4);
    f.ty = cl(o.y, FT + f.r + 4, K - 60);
  } else place(f, o.at ?? Math.min(f.n, t), o.ox, o.oy);
  run.foes.push(f);
  if (run.sd) sdFresh();
  return f;
}
function spawnWave() {
  if (run.bs) return rdWave(); // a bonus stage, see road.js
  if (run.hold) return; // time stood still
  const s = stg(),
    d = D(),
    r = run.r,
    c = casts(),
    first = !run.inf && run.w == 0 && run.loop == 0,
    share = r == 0 ? 0.5 : 0.5 / Math.max(1, lastWave());
  if (r > lastWave()) return;
  let b =
    TUNE.budget(Math.min(d, 30)) *
    (c - 1) *
    share *
    2 *
    (s.boss ? 0.6 : 1) *
    (s.elite ? 0.5 : 1) *
    modx("crowd") *
    (pact("swarm") ? 2 : 1) *
    (tw("horde") ? 1.9 : tw("giants") ? 0.5 : tw("rush") ? 1.3 : 1);
  if (s.boss && r == 0) mk("boss");
  let pool = run.inf
    ? CAST.slice(0, 3 + (d >> 1))
    : world().pool.slice(0, first ? [1, 2, 4, 5][run.st] || 99 : 99);
  if (s.boss) pool = pool.slice(0, first ? 3 : 5);
  if (run.sd) pool = sdPool(pool);
  pool = dpPool(pool);
  const fresh = first && r == 0 && run.st > 0 && !s.boss ? pool[pool.length - 1] : null;
  if (fresh) {
    mk(fresh);
    b -= FOES[fresh].c;
  }
  if (R() < 0.09 + lk() * 0.14 && d > 0) mk("thief", { n: 3, at: Math.max(2, turns() - 1) });
  muster(pool, b, r);
  if (run.sd && !r) sdSome();
}
// saves the run as it stands. pend: a relic or path choice is still open, so continuing opens it again
function keep(pend) {
  Object.assign(run, { kf: K - FT, k: K, wind, ot: OT, pend: pend ? 1 : 0 });
  run.things = things.filter((t) => t.steps > 0 && !t.off).map(({ s, by, ...t }) => t);
  S.run2 = copy(run);
  S.run2.obj = copy(objs);
  save();
}
// what this cast has earned so far. Leaving in the middle of a cast hands it back, because the cast is played again
const EARN = ["e", "xp", "rank", "inv", "ms", "cd", "cpp"];
let earned = "[]";
function startRound(first, resumed) {
  run.hold = 0;
  if (tw("gusts") && !resumed) wind = any([-1, 1]) * rr(380, 560);
  if (!first) reshape();
  foeRound(first, resumed);
  mode = "enter";
  mt = 0;
  shots = [];
  line = [];
  zaps = [];
  beams = [];
  boomQ = [];
  over_ = 0;
  combo = 0;
  comboT = 0;
  slow = 0;
  settled = 0;
  cs = { drops: 0 };
  if (!resumed) relicKegs(); // a saved board already has them
  rsRound(resumed);
  calc();
  restThings();
  fxRound(first);
  sdRound();
  foes = run.foes; // on a new board the list is a new one: without this the check below looks at the last stage's enemies
  if (!resumed) freeTheLost();
  const nw = run.foes.some((f) => f.neu);
  scout = LEN > 1.12 && (first || nw) ? (first ? 1.3 + Math.min(1.5, (LEN - 1) * 0.5) : 0.5 + Math.min(0.6, (LEN - 1) * 0.3)) : 0;
  for (const f of run.foes) {
    f.age = f.neu ? -rr(0, 0.4) : 9;
    f.x = f.tx;
    f.y = f.ty;
    f.hit = 0;
    f.ph = R() * 9;
    f.neu = 0;
    f.kd = 0;
    f.mk = null;
    f.sk = null;
    f.rt = 0;
    f.cv = 0;
    f.ln = 0;
    f.n0 = null;
  }
  bossPlan();
  foes = run.foes;
  keep();
  earned = JSON.stringify(EARN.map((k) => S[k]));
  fcPlan();
  cam = scout ? FT - TOP : 0;
  const s = stg();
  hint = first
    ? s.boss
      ? WORLDS[run.inf ? s.bw : run.w].bossT
      : run.path
        ? TWISTS[run.path.tw].t
        : s.t
    : "";
  if (run.say && !hint) ((hint = run.say), (run.say = null));
  for (const f of foes)
    if (!run.seen[f.k] && FOES[f.k].h && !hint) {
      run.seen[f.k] = 1;
      hint = FOES[f.k].h;
    }
  for (const f of foes)
    if (f.mod && !hint && !run.seen["el_" + f.mod]) {
      run.seen["el_" + f.mod] = 1;
      hint = ELITE[f.mod].h;
    }
  restObjs();
  if (run.sd) sdHint();
  if (LEN > 1.12 && !run.seen.map && !S.f.map) {
    run.seen.map = S.f.map = 1; // told once, ever
    hint = "This board is longer than your screen. Drag the map to look around.";
  }
  if (s.boss && run.r == casts() - 1) {
    hint = "Last cast. Everything left alive attacks at once.";
    banner = null;
    sfx("warning");
  }
  ui();
}

/* ---------- Physics ---------- */
const HT = 8,
  GX = W / 2,
  GY = () => K + 2;
function near(w, x, y) {
  const c = (Math.cos(w.a) * w.l) / 2,
    s = (Math.sin(w.a) * w.l) / 2,
    a = w.x - c,
    b = w.y - s,
    t = cl(((x - a) * c * 2 + (y - b) * s * 2) / (w.l * w.l), 0, 1);
  return [a + t * c * 2, b + t * s * 2];
}
const nearD = (w, x, y) => {
  const [a, b] = near(w, x, y);
  return hyp(a - x, b - y);
};
const refl = (o, nx, ny) => {
  const v = o.vx * nx + o.vy * ny;
  if (v >= 0) return 0;
  o.vx -= 2 * v * nx;
  o.vy -= 2 * v * ny;
  o.nx = nx;
  o.ny = ny;
  return 1;
};
// 0 nothing, 1 bounced, 2 bounced off a bumper or barrel, 3 off a piece from boards.js. o.wall is set when a breakable wall was struck
function move(o, dt) {
  // walls and pieces only ever feel a small body, see BODY in pace.js
  const r = o.r;
  if (r <= BODY) return move1(o, dt);
  o.r = BODY;
  const c = move1(o, dt);
  o.r = r;
  return c;
}
function move1(o, dt) {
  // the same path whatever the speed: forces and cooldowns count distance, not time
  const far = ((o.v || TUNE.speed) / TUNE.speed) * dt,
    pull = ((o.v || TUNE.speed) / TUNE.speed) * far;
  let bent = 0;
  o.tp = (o.tp || 0) - far;
  o.rc = (o.rc || 0) - far;
  o.fc = (o.fc || 0) - far;
  o.wall = null;
  if (o.rl) {
    ride(o, dt);
    return 0;
  }
  if (bxWind) {
    o.vx += bxBlow(o) * pull;
    bent = 1;
  }
  if (wind) {
    o.vx += wind * pull;
    bent = 1;
  }
  if (heavy) {
    o.vy += heavy * pull;
    bent = 1;
  }
  if (curl) {
    const x = o.vx;
    o.vx -= o.vy * curl * far;
    o.vy += x * curl * far;
    bent = 1;
  }
  if (mags.length && wdPull(o, pull)) bent = 1;
  if (rcPull && rcBend(o, pull)) bent = 1;
  if (run?.sd) sdFall(o); // through a rift: from here on the pieces of the other side count
  const O = closeTo(o);
  for (const q of O) {
    if (q.t == "well") {
      const dx = q.x - o.x,
        dy = q.y - o.y,
        d = hyp(dx, dy);
      if (d < q.r && d > 12) {
        const f = q.f * (1 - d / q.r) * pull;
        o.vx += (dx / d) * f;
        o.vy += (dy / d) * f;
        bent = 1;
      }
    } else if (q.t == "portal" && o.tp <= 0) {
      if (hyp(q.x - o.x, q.y - o.y) < 21) {
        o.x = q.x2;
        o.y = q.y2;
        o.tp = 0.22;
        o.jump = 1;
        o.via = q;
      } else if (hyp(q.x2 - o.x, q.y2 - o.y) < 21) {
        o.x = q.x;
        o.y = q.y;
        o.tp = 0.22;
        o.jump = 1;
        o.via = q;
      }
    }
  }
  for (const q of O)
    if (q.t == "kick" && !(o.kt > 0) && hyp(q.x - o.x, q.y - o.y) < 23) {
      const v = hyp(o.vx, o.vy);
      o.vx = Math.cos(q.a) * v;
      o.vy = Math.sin(q.a) * v;
      o.x = q.x;
      o.y = q.y;
      o.kt = 0.35;
      o.kicked = q;
    }
  o.kt = (o.kt || 0) - far;
  if (bent) {
    const s = (o.v || TUNE.speed) / (hyp(o.vx, o.vy) || 1);
    o.vx *= s;
    o.vy *= s;
  }
  o.x += o.vx * dt;
  o.y += o.vy * dt;
  if (run && (tw("wrap") || rsWrap())) {
    if (o.x < -o.r) {
      o.x += W + o.r * 2;
      o.jump = 2;
    } else if (o.x > W + o.r) {
      o.x -= W + o.r * 2;
      o.jump = 2;
    }
  } else {
    if (o.x < XL + o.r && refl(o, 1, 0)) {
      o.x = XL + o.r;
      o.edge = 1;
      return 1;
    }
    if (o.x > XR - o.r && refl(o, -1, 0)) {
      o.x = XR - o.r;
      o.edge = 1;
      return 1;
    }
  }
  if (run && tw("endless") && o.y < FT + 4 && o.vy < 0) {
    o.y = K - 6;
    o.jump = 2;
    o.lap = 1;
    return 1;
  }
  if (o.y < FT + o.r && refl(o, 0, 1)) {
    o.y = FT + o.r;
    return 1;
  }
  const wl = (w) => {
    const m = w.l / 2 + HT + o.r;
    if (Math.abs(w.x - o.x) > m || Math.abs(w.y - o.y) > m) return 0;
    const [cx, cy] = near(w, o.x, o.y);
    let nx = o.x - cx,
      ny = o.y - cy;
    const d = hyp(nx, ny);
    if (d < o.r + HT && d > 0.001) {
      nx /= d;
      ny /= d;
      if (refl(o, nx, ny)) {
        o.x = cx + nx * (o.r + HT + 0.2);
        o.y = cy + ny * (o.r + HT + 0.2);
        return 1;
      }
    }
    return 0;
  };
  for (const q of o.jump ? closeTo(o) : O) {
    if (q.t == "wall") {
      if (q.off || (q.hp != null && q.hp <= 0) || (q.pg != null && pgOpen(q))) continue;
      if (wl(q)) {
        o.wall = q;
        return 1;
      }
    } else if (q.t == "bump" || (q.t == "keg" && !q.gone)) {
      const nx = o.x - q.x,
        ny = o.y - q.y,
        d = hyp(nx, ny);
      if (d < q.r + o.r && d > 0.001 && refl(o, nx / d, ny / d)) {
        o.x = q.x + (nx / d) * (q.r + o.r + 0.2);
        o.y = q.y + (ny / d) * (q.r + o.r + 0.2);
        o.bmp = q;
        return 2;
      }
    } else if (TOUCH[q.t] && !q.gone) {
      const c = touch(o, q);
      if (c) return c;
      if (o.rl) return 0;
    }
  }
  return 0;
}
const flyV = (s) => TUNE.speed * (s.slow || 1) * (1 + (LEN - 1) * 0.12);
const shotR = (k) =>
    Math.min(
      SPELLS[k].rmax || 28,
      6.5 * WS[k].size * (run.wand == "staff" ? 1.35 : 1),
    ),
  lead = () => slots().find((k) => WS[k].cnt > 0 && !SPELLS[k].launch) || slots()[0];
// spells and the aim line move in the same fixed steps, so the line is exactly where a spell will go
const BUMP = 1.6, // what a bumper adds
  STEP = 4,
  FLY = { tp: 0, kt: 0, rc: 0, fc: 0, jump: 0, wall: null, bmp: null, rl: null, rs: 0, slid: null, sunk: null, push: 0, near: null, ny: 0, nl: 0, no: null, sd: 0, ns: 0, ri: null, fell: 0 };
// follows a path of up to n bounces; stops at the first enemy unless through is set
// each point is [x, y, bounces, jumped, power gained from bumpers and crystals, side]
function trace(n, through, a = aim, x = PX, y = GY()) {
  if (sdCut) return sdWhole(() => trace(n, through, a, x, y));
  [a, y] = rcFrom(a, x, y); // some relics let you cast from the far end
  let pit = rel("z_rcpit") ? 1 : 0; // and one takes the floor away
  const o = {
      x,
      y,
      vx: Math.cos(a) * TUNE.speed,
      vy: Math.sin(a) * TUNE.speed,
      r: through ? 5 : shotR(lead()) * rcSize(),
      ...FLY,
    },
    p = [[o.x, o.y, 0, 0, 1]];
  let b = 0,
    pw = 1;
  for (let i = 0; i < 2800; i++) {
    o.jump = 0;
    const c = move(o, STEP / TUNE.speed);
    if (c && ++b > n) break;
    if (c == 2) pw = grow(pw, BUMP);
    p.push([o.x, o.y, b, o.jump, pw, o.sd]);
    if (!through && dpInk(o.x, o.y)) {
      p.ink = 1;
      break;
    }
    if (o.y > K + 22 && pit) {
      pit = 0;
      o.y = FT + o.r + 3;
      p.push([o.x, o.y, b, 1, pw]);
    }
    if ((o.y > K + 12 && !pit) || o.sunk) break;
    if (!through && run.foes.some((e) => !e.dead && sdOk(e.sd, o.sd) && hyp(e.x - o.x, e.y - o.y) < e.r + o.r)) {
      p.hit = 1;
      break;
    }
  }
  return p;
}

/* ---------- Casting ---------- */
const count = (k) => WS[k].cnt;
function cast() {
  if (mode != "aim") return;
  mode = "fire";
  mt = 0;
  hint = "";
  drag = null;
  run.casts++;
  banner = null; // the name of the stage has been read by now
  sdTurn(0);
  lineKeep();
  fxCast();
  noteCast();
  let rep =
    (pact("frenzy") ? 2 : 1) * (rel("x_echo") && run.casts % 3 == 0 ? 2 + Math.floor(xv("echo") * 0.4) : 1);
  sfx("cast");
  rep *= relicCast();
  {
    const e = any(foes.filter((e) => !e.dead)); // cast relics land on an enemy, wherever it is
    trig("cast", e ? e.x : GX, e ? e.y : K - 200);
  }
  if (rel("x_echo") && run.casts % 3 == 0) say("Echo", GX, K - 60, "#8fe3ff", 26, 1.1);
  cs.rep = rep;
  eachSpell("start");
  volley();
  ui();
}
// lines up the shots of every spell you carry
function volley() {
  const L = [],
    w = run.wand;
  for (const k of slots()) {
    const s = WS[k];
    let n = s.cnt * cs.rep,
      d = power(k) * (w == "staff" ? 2.3 : w == "fan" ? 1.25 : w == "twin" ? 0.6 : 1);
    if (w == "staff") n = Math.max(1, Math.ceil(n / 2));
    if (w == "twin") n *= 2;
    // past this number, extra projectiles turn into extra damage instead
    const c = Math.min(n, SPELLS[k].most || 12);
    if (c < 1) continue;
    d *= n / c;
    const solo = rel("x_solo"),
      n1 = solo ? 1 : c,
      rs = solo ? 1.5 : 1,
      d1 = solo ? d * c * (1 + xv("solo") * 0.2) : d;
    for (let i = 0; i < n1; i++) {
      L.push({ k: fuB(k), d: d1, rs, i, f: w == "twin" && !solo ? (i % 2 ? 0.05 : -0.05) : 0 });
      if (s.twice && R() < s.twice) L.push({ k: fuB(k), d: d1, rs, i, f: rr(-0.02, 0.02) });
    }
  }
  const G = {};
  for (const q of L) (G[q.k] ??= []).push(q);
  const O = [];
  while (O.length < L.length)
    for (const k in G) {
      const q = G[k].shift();
      if (q) O.push(q);
    } // weave the spells together
  line = O.slice(0, TUNE.maxShots);
  for (const q of line) q.d *= O.length / line.length;
  line = relicLine(line);
  if (run.bs) line = rdShots(line);
  if (tw("twin")) line.forEach((q, i) => (q.far = i % 2));
  line.forEach((q, i) => {
    const j = w == "twin" ? i >> 1 : i;
    q.t = (w == "fan" ? i * 0.01 : j * Math.min(0.08, 1.9 / line.length));
    if (w == "fan") q.f += (i - (line.length - 1) / 2) * Math.min(0.11, 1.25 / line.length);
  });
  fire_("cast", line);
}
const heal = (n) => {
  n *= modx("heal");
  const h = cl(maxHp() - run.hp, 0, n);
  if (rel("x_cup")) run.s.add += (n - h) * xv("cup") * 0.003;
  if (h > 0) {
    run.hp += h;
    if (h >= 1) sfx("heal");
    fxHeal(h);
  }
};
const COL = { ball: "#ffb35c", icicle: "#bfefff", soul: "#a6ef5d", spark: "#ffe07a" };
for (const k in SPELLS) COL[k] = SPELLS[k].col;
const shotCol = (s) => s.c || COL[s.sub] || COL[s.k];
/* Every gate, slide and bumper adds its share of the damage the spell started with. Long boards have dozens of them, so
   they add up instead of multiplying: a spell still snowballs, one step at a time. */
const grow = (r, m) => (m <= 1 ? r * m : r + (m - 1));
function pump(s, m) {
  s.d = s.d0 * grow(s.d / s.d0, m);
}
function shot(k, a, d, o = {}) {
  if (shots.length > 200 || cs.wrap) return;
  k = fuB(k);
  const s = WS[k],
    v = flyV(s),
    r = o.sub ? 5 : shotR(k) * (o.rs || 1),
    q = {
      k,
      sub: o.sub,
      x: o.x ?? PX,
      y: o.y ?? GY(),
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      v,
      r,
      d,
      d0: o.d0 || d, // what it was worth before anything made it stronger
      b: o.b || 0,
      max: o.max ?? s.max,
      pc: o.pc ?? s.prc,
      seen: o.seen || [],
      life: 14,
      tr: [],
      one: o.one || {},
      ret: s.ret || 0,
      a0: a,
      id: sid++,
      m: {},
      path: o.path,
      ...FLY,
    };
  if (s.fu && !o.sub) q.rd = new FuRide(q, s.fu);
  if (run.sd) q.sd = o.sd ?? (SD > 0 ? 1 : 0);
  shots.push(q);
  return q;
}
// a faithful copy of a spell in flight, for gates, prisms and splits
function twin(s, a, m = 1, z = 1) {
  if (s instanceof FuRide) return WS[s.o.k].fu.main ? twin(s.o, a, m, z)?.rd : null; // a trick that copies itself copies the whole shot
  const q = shot(s.k, a, s.d * m, {
    x: s.x,
    y: s.y,
    b: s.b,
    sub: s.sub,
    max: s.max,
    pc: s.pc,
    one: { ...s.one },
    d0: s.d0 * m,
  });
  if (!q) return;
  q.r = s.r * z;
  q.vx *= s.v / q.v;
  q.vy *= s.v / q.v;
  Object.assign(q, { sd: s.sd, ri: s.ri, v: s.v, ret: s.ret, kid: s.kid, life: s.life, c: s.c, m: { ...s.m } });
  if (q.rd && s.rd) fuCopy(q.rd, s.rd);
  return q;
}
const nearest = (x, y, not, far = 520, urg) => {
  let t,
    bd = 1e9;
  for (const e of foes)
    if (!e.dead && e != not) {
      const d = hyp(e.x - x, e.y - y),
        q = d + (urg ? e.n * 400 : 0);
      if (q < bd && d < far && d > e.r + 8) {
        bd = q;
        t = e;
      }
    }
  return t;
};
const turnTo = (s, e) => {
  const a = Math.atan2(e.y - s.y, e.x - s.x);
  s.vx = Math.cos(a) * s.v;
  s.vy = Math.sin(a) * s.v;
};
const warp = (s) => {
  if (mast("arcane", 1)) pump(s, 1.06);
  if (!s.sub) trig("warp", s.x, s.y);
};
// class power and relics that care about gates, portals and launchers
const used = (s, k) => {
  pump(s, 1 + rf("o_" + k));
  fire_("used", s, k);
  if (k == "portal" || k == "kick") relicFork(s);
  if (!s.sub) rsOn("used", s, k);
};
// relic triggers: a does the asking, b does the work
const TRC = { kill: 0.25, crit: 0.2, bounce: 0.07, warp: 0.6, hit: 0.06, cast: 1, clear: 1 };
let TL = {};
function trig(a, x, y) {
  const L = TL[a];
  if (!L) return;
  for (const k of L) {
    if (R() > TRC[a]) continue;
    const r = RELICS[k],
      v = rf(k),
      n = (cs[k] = (cs[k] || 0) + 1);
    if (n > 26) continue;
    const d = best() * ovr() * v;
    if (r.fx == "bolt") bolt(x, y, 2, d, 170);
    if (r.fx == "boom") boom(x, y, 46 + Math.min(40, v * 3), d, null);
    if (r.fx == "heal" && (cs.rh = (cs.rh || 0) + v) < 20) heal(FXV.heal(v));
    if (r.fx == "charge") powUp(v / 100);
    if (r.fx == "gem" && (cs.rg = (cs.rg || 0) + 1) <= 8) essence(FXV.gem(v));
    if (["frz", "burn", "psn"].includes(r.fx)) {
      const q = foes
        .filter((e) => !e.dead && hyp(e.x - x, e.y - y) < (a == "cast" ? 2000 : 120))
        .sort(() => R() - 0.5)
        .slice(0, FXV.many(v));
      for (const e of q) {
        if (r.fx == "frz") freeze(e);
        if (r.fx == "burn") ignite(e, d);
        if (r.fx == "psn") {
          poison(e, 1, d * 0.5);
          puff(e.x, e.y, "#c8f03c", 5, 90);
        }
      }
    }
    if (r.fx == "spark") {
      const m = FXV.sparks(v),
        q = lead();
      for (let i = 0; i < m; i++) {
        const z = shot(q, R() * TAU, (d / m) * 1.4, { x, y, sub: "spark", max: 4, pc: 0 });
        const e = z && nearest(x, y, null, 600);
        if (e) turnTo(z, e);
      }
    }
  }
}
function bounced(s, code) {
  const w = WS[s.k],
    kind = code == 4 ? "foe" : code == 1 ? (s.wall ? "wall" : "edge") : s.bmp.t,
    b = { t: kind, o: code == 4 ? s.foe : code == 1 ? s.wall : s.bmp, x: s.x, y: s.y, nx: s.nx || 0, ny: s.ny || 0 };
  s.b++;
  if (s.edge) {
    s.edge = 0;
    if (tw("hot")) {
      pump(s, 1.25);
      ring(s.x, s.y, 20, "#ffb52e");
    }
  }
  if (code == 3) pieceHit(s, s.bmp);
  else if (code == 2) used(s, "bump");
  else if (code == 1) used(s, "wall");
  if (!s.sub) trig("bounce", s.x, s.y);
  s.seen = [];
  sfx("bounce", { n: s.b - 1, x: s.x });
  fxBounce(s);
  if (code == 2 && s.bmp.t == "keg") {
    const q = s.bmp;
    q.gone = 1;
    boom(q.x, q.y, 86, best() * 2 * ovr() * (1 + rf("o_keg")), null, 1);
  } else if (code == 2) {
    pump(s, BUMP);
    s.max++;
    s.bmp.pop = 0.25;
    puff(s.x, s.y, world().ui, 6, 160);
    sfx("launcher", { x: s.x, v: 0.6 });
  }
  if (s.wall?.tick || s.wall?.bx) pieceHit(s, s.wall);
  if (s.wall && s.wall.hp != null && --s.wall.hp <= 0) {
    puff(s.wall.x, s.wall.y, "#dff6ff", 24, 220);
    sfx("ice", { x: s.x });
    shake = 5;
  }
  s.nx = s.ny = 0;
  if (!s.sub && w.split && (s.one.h || 0) < w.split && shots.length < 150) {
    s.one.h = (s.one.h || 0) + 1;
    twin(s, Math.atan2(s.vy, s.vx) + 0.32, 0.4);
  }
  shotHook(s, "bounce", b);
  if (!s.sub) rsOn("bounce", s, b);
  rsOn("any", s, b);
  if (!s.sub && w.home) {
    const e = nearest(s.x, s.y, null, 700);
    if (e) turnTo(s, e);
  }
}
const bankMul = (s, w) => 1 + s.b * (TUNE.bank + xv("giant") * 0.06 + (w.bank || 0));
// marks an enemy with a class. A different class than the last one sets off a reaction; returns the damage multiplier
function react(e, c) {
  let m = 1;
  if (e.mk && e.mk != c) {
    m = 1 + TUNE.react + xv("react") * 0.3;
    cs.re = (cs.re || 0) + 1;
    if ((e.rt || 0) < T) {
      e.rt = T + 0.5;
      e.rx = pairOf(e.mk, c); // its extra effect lands after the hit, in reactDo()
      say(e.rx.n, e.x, e.y - e.r - 20, "#ffd45e", 17, 0.8);
    }
    ring(e.x, e.y, e.r * 2, CLASSES[e.mk].c);
    puff(e.x, e.y, CLASSES[c].c, 5, 150);
    if (rel("x_reactb") && (cs.rb = (cs.rb || 0) + 1) <= 16)
      boom(e.x, e.y, 54, best() * ovr() * xv("reactb") * 0.45, null);
  }
  e.mk = c;
  return m;
}
function reactDo(e, d, k) {
  const r = e.rx;
  e.rx = null;
  if (r) reactFx(r, e, d, k);
  if (r) rsOn("react", e, r, d, k);
}
const vuln = (e, k, x) => ((e.vu ??= {})[k] = Math.max(e.vu[k] || 0, x));
// everything a hit leaves behind on an enemy
function afflict(e, k, d) {
  const w = WS[k];
  if (!w) return;
  for (const q of ["cold", "mark"]) if (w[q]) vuln(e, q, w[q]);
  if (w.weak) e.weak = 1;
  if (w.burn) ignite(e, d * w.burn, k);
  if (w.psn) poison(e, w.psn, power(k) * w.psm, k);
  if (w.kn && !e.kd && e.k != "boss" && R() < w.kn) shove(e);
  if (((w.frz && R() < w.frz) || (run.hat == "cowl" && R() < 0.2)) && !e.frz) freeze(e);
}
// one cast further away, at most once per cast
function shove(e) {
  if (e.kd || e.dead || e.k == "boss" || e.gp) return;
  e.kd = 1;
  e.n++;
  e.ty = e.y = Math.max(FT + e.r + 4, e.y - 46);
  say("shoved", e.x, e.y - e.r - 10, "#e6f7ff", 15);
}
function strike(s, e) {
  const w = WS[s.k];
  if (!e.sw) s.seen.push(e.id);
  let d = s.d * bankMul(s, w);
  if (FX.load < 0.5) puff(s.x, s.y, shotCol(s), 3, 120);
  d *= shotHook(s, "power", e) ?? 1;
  d *= react(e, s.m.cl || w.cl);
  if (w.stack) {
    const q = (e.sk ??= {});
    d *= 1 + w.stack * Math.min(10, q[s.k] || 0);
    q[s.k] = (q[s.k] || 0) + 1;
  }
  const h0 = e.hp;
  if (hurt(e, d, { s, w: s.k, b: s.b, front: s.vy < 0, cr: w.cr, cx: w.cx, col: shotCol(s) }) == "miss") return;
  reactDo(e, d, s.k);
  if (!e.dead) afflict(e, s.k, d);
  if (!s.sub) {
    trig("hit", e.x, e.y);
    rsOn("hit", s, e);
    if (w.bm) blast(s.k, s.x, s.y, d * w.bm);
    if (w.chain && can(s.k, "chain", 30)) bolt(e.x, e.y, w.chain, d * w.chm, w.rng, e, s.k);
  }
  const q = shotHook(s, "hit", e, Math.max(0, h0 - e.hp));
  if (q == "stop") s.dead = 1;
  if (s.dead || q == "pass" || s.path || e.dead || s.pc-- > 0) return; // kills never stop a spell
  const nx = s.x - e.x,
    ny = s.y - e.y,
    l = hyp(nx, ny) || 1;
  if (refl(s, nx / l, ny / l)) {
    s.x = e.x + (nx / l) * (e.r + s.r + 0.5);
    s.y = e.y + (ny / l) * (e.r + s.r + 0.5);
    s.wall = null;
    s.foe = e;
    dpBump(s, e, nx / l, ny / l);
    bounced(s, 4);
    s.foe = null;
  }
}
// say, puff and ring live in fx.js with the other effects
// relic bonuses that depend on the situation
const cond = (e, o) => {
  let b = rsCond(e, o);
  for (const k of CL) {
    const c = k.slice(2);
    if (k[0] == "v") {
      if (RELICS[k].vs.includes(e.k) || (e.el && k == "v_boss")) b += rf(k);
      continue;
    }
    if (
      c == "first"
        ? run.r == 0
        : c == "last"
          ? run.r == casts() - 1
          : c == "low"
            ? run.hp < maxHp() * 0.5
            : c == "full"
              ? run.hp >= maxHp() * 0.9
              : c == "crowd"
                ? foes.length >= 20
                : c == "few"
                  ? foes.length <= 6
                  : c == "far"
                    ? e.y < (FT + K) / 2
                    : c == "near"
                      ? e.n <= 1
                      : c == "deep"
                        ? (o.b || 0) >= 5
                        : e.hp >= e.mx * 0.999
    )
      b += rf(k);
  }
  if (rel("x_fever"))
    b += xv("fever") * 0.2 * ((e.burn > 0 ? 1 : 0) + (e.psn > 0 ? 1 : 0) + (e.frz ? 1 : 0));
  return b;
};
let CL = []; // [relic, situation or null, enemy kind or null, strength]
function hurt(e, d, o = {}) {
  if (e.dead) return;
  if (run.sd && e.sd != 2 && (e.sd || 0) != SD) return sdAt(e.sd || 0, () => hurt(e, d, o)); // what it sets off happens on its side
  if (e.sw) return ((e.hp = 0), die(e, o)); // the small ones of a swarm fall to any hit
  const w = o.w ? WS[o.w] : 0,
    corr = w && w.corr;
  const fm = foeMul(e, o, corr);
  if (!fm) return;
  d *= fm;
  let c = o.c,
    cr = 0;
  if (!o.area || o.can) {
    let p = run.s.crit + (o.cr || 0);
    while (p > 0 && R() < p && cr < 4) {
      cr++;
      p--;
    }
    d *= 1 + cr * (run.s.critx + (o.cx || 0) - 1); // a second crit on top adds as much as the first
  }
  if (cr) {
    c = "#ffb52e";
    sfx("crit", { x: e.x });
    if (!o.area) trig("crit", e.x, e.y);
    if (rel("x_shove") && !o.area) relicShove(e);
    if (run.hat == "halo" && !o.area) bolt(e.x, e.y, 2, d * 0.3, 140, e);
  }
  if (e.vu) {
    let v = 1;
    for (const k in e.vu) v += e.vu[k];
    d *= v;
  }
  if (e.frz && mast("frost", 1)) d *= 1.4;
  if (w) {
    if (w.vfrz && e.frz) d *= 1 + w.vfrz;
    if (w.wound) d *= 1 + w.wound * (1 - cl(e.hp / e.mx, 0, 1));
  }
  if (w && w.cl == "flame" && cs.inf) d *= 1 + Math.min(0.5, cs.inf * 0.02);
  const b1 = cond(e, o);
  if (b1) d *= 1 + b1 / relMul(); // situations add to the bonus for all spells
  if (e.ln && !o.lk && (cs.pains = (cs.pains || 0) + 1) < 150) {
    const { ln, lg, lk: k } = e;
    for (const f of [...foes]) if (f.lg == lg && f.ln && f != e && !f.dead) hurt(f, Math.min(d, e.hp) * ln, { area: 1, lk: 1, c: COL[k], w: k });
  }
  if (e.dead) return;
  if (!(d < BIG)) d = d > 0 ? BIG : 0;
  const h0 = e.hp;
  e.hp -= d;
  if (things.length) soakThings(e, Math.min(d, h0));
  noteHit(d);
  if (!o.under) ((cs.hn = (cs.hn || 0) + 1), (cs.hl = (cs.hl || 0) + Math.log(Math.max(1e-9, d))));
  e.hit = 0.12;
  foeHurt(e);
  const b = o.b || 0;
  fxHit(e, d, o, cr, 0, c);
  if (w && w.exec && e.k != "boss" && e.hp > e.mx * 0.0005 && e.hp < e.mx * w.exec) {
    say("Reaped", e.x, e.y - e.r - 12, COL[o.w], 18, 0.8);
    e.hp = 0;
  }
  if (e.hp <= e.mx * 0.0005) {
    const left = -e.hp;
    die(e, o);
    if (left > 0 && rel("x_domino")) relicDomino(e, left);
  } else sfx(e.k == "boss" ? "boss_hit" : w ? "hit_" + w.cl : "hit", { x: e.x });
}
function die(e, o = {}) {
  if (e.dead) return;
  e.dead = 1;
  if (e.sw && dpLight(e, o)) return;
  if (foeDead(e)) return;
  run.kills++;
  if (e.bt) bountyPay(e, o);
  noteKill(e, o);
  combo++;
  comboT = 1.1;
  const F = FOES[e.k],
    bs = e.k == "boss",
    s = o.s,
    w = WS[o.w] || {}; // a pin can outlive its spell when you refund it
  sfx(bs ? "boss_death" : w.cl ? "kill_" + w.cl : "kill", { x: e.x, n: bs ? null : combo - 1 });
  if (combo % 10 == 0) sfx("combo", { n: Math.min(6, combo / 10 - 1) });
  bs ? fxBossDie(e) : fxKill(e, o);
  trig("kill", e.x, e.y);
  if (rel("x_bell") && run.kills % 15 == 0) relicBell();
  if (o.w) S.ms[o.w] = (S.ms[o.w] || 0) + 1;
  if (s && !s.sub) {
    if (w.refund && (s.rf = (s.rf || 0) + w.refund) <= 15) s.max += w.refund;
    if (w.kgrow) pump(s, 1 + w.kgrow);
  }
  if (mast("shadow", 0) && run.kills % 10 == 0) heal(1);
  if (w.cl == "flame" && mast("flame", 1) && can("flame", "power", 10)) boom(e.x, e.y, 50, power(o.w) * 0.35, o.w);
  classKill(e, w);
  if (w.cl) {
    if (s?.sub) KID++; // what a child kills makes no new children
    call(o.w, SPELLS[o.w].kill, e, w, s || null);
    if (s?.rd) fuKill(e, s);
    if (s?.sub) KID--;
  }
  for (const k of acts()) if (SPELLS[k].death && WS[k]) call(k, SPELLS[k].death, e, WS[k], o);
  fuEach("death", e, o);
  if (e.k == "boomer")
    boom(e.x, e.y, 78, best() * 2.5 * ovr() * (1 + rf("o_keg")), null, 1);
  if (pact("powder")) boom(e.x, e.y, 60, best() * ovr());
  if (e.k == "splitter" && !e.small)
    for (const q of [-1, 1]) {
      const f = mk("splitter", { small: 1, m: 0.3, x: e.x + q * 15, y: e.y + rr(-6, 6), n: e.n });
      Object.assign(f, { x: f.tx, y: f.ty, age: 9, neu: 0, ph: R() * 9, hit: 0, ice: 0 });
    }
  const L = lk(),
    sw = pact("swarm") ? 2 : 1;
  if (bs) {
    essence(20 + D() * 2);
    chest(2, e);
    dropGear(D() > 4 ? 2 : 1, e);
  } else if (e.k == "thief") chest(cl(e.n, 1, 2), e);
  else if (e.rv) return;
  else if (e.mod == "gilt") chest(R() < 0.25 + L * 0.3 ? 2 : 1, e);
  else if (e.el && cs.drops < 2 * sw) {
    cs.drops++;
    if (R() < 0.65) chest(R() < 0.25 + L * 0.3 ? 1 : 0, e);
    if (R() < 0.12 + L * 0.1) dropGear(R() < 0.3 ? 1 : 0, e);
  } else if (
    cs.drops < 1 * sw &&
    R() < TUNE.dropRate * sw * (1 + L * 1.5) * (e.small ? 0.4 : 1) &&
    ++cs.drops
  )
    chest(0, e);
  else if (R() < 0.03 && run.hp < maxHp()) {
    heal(8);
    picks.push({ x: e.x, y: e.y, o: { c: "#2f9a55", i: I.heart }, s: "+8 health", k: "potion", l: 1.5 });
  }
  if (R() < 0.12) essence(1);
  if (!bs && !run.foes.some((f) => !f.dead)) fxLast(e);
}
const essence = (n) => {
  n = cpPay(0, Math.round(n * modx("ess"))); // a retry is only paid for what no earlier try had
  S.e += n;
  run.got += n;
};
function boom(x, y, r, d, w, big, o) {
  sfx(big || r > 95 ? "boom_big" : "boom", { x });
  fxBoom(x, y, r, w, big);
  if (boomQ.length < 60) boomQ.push({ x, y, r, d, t: 0.05, w, sd: SD, ...o });
} // blasts land a beat later, so chains ripple
function bolt(x, y, n, d, rng, not, w) {
  const L = foes
    .filter((e) => !e.dead && e != not && hyp(e.x - x, e.y - y) < rng)
    .sort((a, b) => hyp(a.x - x, a.y - y) - hyp(b.x - x, b.y - y))
    .slice(0, n);
  let px = x,
    py = y;
  for (const e of L) {
    if (zaps.length < 30) zaps.push({ p: [px, py, e.x, e.y], l: 0.2 });
    px = e.x;
    py = e.y;
    const q = w ? WS[w] : 0;
    hurt(e, d, { area: 1, can: !!q, cr: q ? q.cr : 0, c: "#dcc2ff", w });
  }
  if (L.length) sfx("lightning", { x });
  return L.length;
}

/* ---------- Loot ---------- */
// lists the relics that act on triggers and situations, so hits do not have to search
function relIndex() {
  TL = {};
  CL = [];
  rsIndex();
  for (const z in run.rel) {
    const t = RELICS[z];
    if (t.tr) (TL[t.tr] ??= []).push(z);
    if (z[0] == "v" || z[0] == "i") CL.push(z);
  }
}
// takes a relic. Returns the relics that turned gold (or a better gold) because of it
function gain(k) {
  const was = golden();
  for (let i = 0; i < (pact("greed") ? 2 : 1); i++) {
    addCopy(k);
    if (k == "x_copy") for (const z of copyable().slice(0, Math.round(rv(k) / rel(k) * 0.6))) addCopy(z);
  }
  S.cd[k] = RELICS[k].rq + 1;
  noteRelic(k, RELICS[k].rq);
  relIndex();
  rsOn("got", k, RELICS[k].rq);
  run.hp = Math.min(run.hp, maxHp());
  calc();
  const now = golden();
  return Object.keys(now).filter((z) => now[z] > (was[z] || 1));
}
function chest(min, e) {
  run.chests.push(min);
  if (min) ring(e.x, e.y, 40 + min * 22, RQ[min].c);
  picks.push({
    x: e.x,
    y: e.y,
    o: { c: min ? RQ[min].c : "#b08a1a", i: I.chest },
    s: min ? RQ[min].n + " chest" : "Relic chest",
    k: "chest" + min,
    l: 1.7,
  });
  sfx("drop", { x: e.x });
}
function makeGear(min) {
  const L = lk(),
    q = Math.min(3, Math.max(min, R() < 0.05 + L * 0.08 ? 3 : R() < 0.2 + L * 0.2 ? 2 : R() < 0.5 ? 1 : 0)),
    s = any(SLOTS),
    b = any(Object.keys(GEAR[s].b)),
    a = [],
    ks = Object.keys(AFFIX).filter((k) => (AFFIX[k].min || 0) <= q);
  while (a.length < q + (R() < 0.4 ? 1 : 0) && ks.length) {
    const k = ks.splice((R() * ks.length) | 0, 1)[0];
    a.push([k, AFFIX[k].v[q]]);
  }
  return { s, b, q, a };
}
function dropGear(min, e) {
  if (!cpPay(2, 1)) return void run.found.push({ kind: "Gear", c: "#4a4458", i: I.hat, a: "yours already", b: "An earlier try of this run found it.", n: 1 });
  const it = makeGear(min);
  it.nw = 1;
  S.inv.push(it);
  if (S.inv.length > 40)
    S.inv.splice(
      S.inv.reduce((a, i, j) => (i.q < S.inv[a].q ? j : a), 0),
      1,
    ); // a full bag drops its worst piece
  const B = GEAR[it.s].b[it.b],
    a = QUAL[it.q] + " " + B.n.toLowerCase();
  run.found.push({
    kind: "Gear",
    c: B.c,
    i: B.i,
    a,
    b: gearLine(it),
    n: 1,
    q: it.q,
    it,
  });
  picks.push({ x: e.x, y: e.y + 26, o: B, s: a, k: "gear", l: 1.9 });
  run.gear = (run.gear || 0) + 1;
}
// ranks: experience from every cast, rewards laid out in TRACK
function addXp(n) {
  n = cpPay(1, Math.round(n * modx("xp")));
  S.xp += n;
  run.xpg += n;
  while (S.rank < TRACK.length && S.xp >= xpFor(S.rank)) {
    S.xp -= xpFor(S.rank);
    const q = TRACK[S.rank++],
      w = RW[q[0]](q[1]);
    if (q[0] == "ess") ((S.e += q[1]), (run.got += q[1]));
      sfx("rank", { at: 0.15 });
    if (q[0] == "gear") S.inv.push({ ...makeGear(q[1]), nw: 1 });
    run.found.push({ kind: "Rank " + S.rank, c: w[2], i: w[1], a: w[0], b: "Yours for good.", n: 1 });
    picks.push({ x: GX, y: K, o: { c: w[2], i: w[1] }, s: "Rank " + S.rank + ": " + w[0], k: "rank", l: 2.2 });
  }
}

/* ---------- Step ---------- */
function step(dt) {
  if (sdCut) sdOut();
  if (fxStep(dt)) return; // hit-stop
  T += dt;
  mags = foes.filter((e) => e.k == "lode" || e.k == "bellows");
  for (const L of [parts, texts, zaps, rings, beams, picks])
    for (let i = L.length; i--;) if ((L[i].l -= dt) <= 0) L.splice(i, 1);
  if (rings.length > 90) rings.splice(0, rings.length - 90);
  if (zaps.length > 60) zaps.splice(0, zaps.length - 60);
  for (const p of parts) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.94;
    p.vy *= 0.94;
  }
  for (const t of texts) t.y -= 28 * dt;
  shake *= 0.88;
  flash = Math.max(0, flash - dt * 2.4);
  if (banner && !(scout && mt < scout * 0.4 && banner.l < 1) && (banner.l -= dt) <= 0) banner = null;
  for (const e of foes) {
    e.ph += dt;
    e.hit -= dt;
    e.age += dt;
  }
  for (const o of objs) if (o.pop > 0) o.pop -= dt;
  const fast = mode == "fire" && !cs.home ? haste(cs.rt || 0) : 1; // the longer a cast flies, the faster everything in it goes
  stepThings((slow > 0 ? dt * 0.25 : dt) * fast);
  sdTick(dt);
  open += ((mode == "fire" && line.length ? 1 : mode == "aim" ? 0.5 : 0.1) - open) * 0.2;
  if (mode == "home") return;
  if (mode != "menu") {
    OT += dt;
    moveObjs(dt);
  }
  if (mode == "menu") return;
  foeMove(dt);
  if (mode == "fire") {
    cs.rt = (cs.rt || 0) + dt;
    stepLights(dt);
    if (cs.home > 0) cs.home -= dt;
  }
  if (slow > 0) {
    slow -= dt;
    dt *= 0.25;
  }
  mt += dt;
  if (mode == "enter") {
    if (scout) {
      const h = Math.min(0.7, scout * 0.3),
        q = cl((mt - h) / (scout - h), 0, 1);
      cam = fcPan(q);
    } else cam = 0;
    if (goldBusy()) mt = 0; // a relic is turning gold on top of the board
    if (mt > Math.max(0.95, scout)) {
      cam = rcCam();
      mode = "aim";
      ui();
    }
    return;
  }
  if (mode == "aim") {
    if (tw("drift")) PX = GX + Math.sin(T * 1.1) * 78;
    return;
  }
  for (let i = boomQ.length; i--;) {
    const q = boomQ[i];
    q.t -= dt * fast;
    if (q.t <= 0) {
      boomQ.splice(i, 1);
      const w = q.aff ? WS[q.w] : null,
        side_ = run.sd ? sdEnter(q.sd) : 0;
      for (const e of [...foes])
        if (!e.dead && hyp(e.x - q.x, e.y - q.y) < q.r + e.r) {
          hurt(e, q.d * (w ? react(e, w.cl) : 1), {
            area: 1,
            at: q,
            c: "#ffb35c",
            w: q.w,
            can: !!w,
            cr: w ? w.cr : 0,
            cx: w ? w.cx : 0,
          });
          if (w) reactDo(e, q.d, q.w);
          if (w && !e.dead) afflict(e, q.w, q.d);
        }
      if (run.sd) sdEnter(side_);
    }
  }
  if (mode == "fire") {
    comboT -= dt;
    fly(dt, fast);
    foes = run.foes = run.foes.filter((e) => !e.dead);
    stepLates(dt * fast);
    // nobody left, or a cast that will not end: what still flies comes home as light
    const none = boardEmpty();
    wrapUp();
    const late = cs.rt > PACE.stop + PACE.fuse;
    if (cs.home == null && (none || late)) callHome();
    if (cs.home != null && (none || late)) {
      // the last loose ends are dropped, so the turn is over as soon as the light has landed
      stillAir();
      if (cs.home > 0 || fxBusy()) return;
      if (!settled) {
        spellEnd();
        rsOn("end");
      }
      if (settled < 2 && !none) settle();
      settled = 2;
      stillAir();
      slow = 0;
      foes = run.foes = run.foes.filter((e) => !e.dead);
      march();
      return;
    }
    if (!shots.length && !line.length && !boomQ.length && !lates.length && !holding() && mt > 0.35 && !fxBusy()) {
      // first the spells finish what they started, then burning and poison, then it is the enemies' turn
      if (!settled) {
        settled = 1;
        spellEnd();
        rsOn("end");
        if (boomQ.length || shots.length || lates.length || holding()) return;
      }
      if (settled == 1) {
        settled = 2;
        settle();
      } else march();
    }
    return;
  }
  march2(dt);
}
// one shot leaves the staff, or the spell does something else with it
function launch(k, a, d, o, i) {
  k = fuB(k);
  fuLaunch(k, a, d, o, i);
  if (SPELLS[k].launch) return call(k, SPELLS[k].launch, { k, a, d, i, ...o }, WS[k]);
  const s = shot(k, a, d, o);
  if (!s) return;
  if (!cs.lead && !SPELLS[k].noLead) {
    cs.lead = s; // echoes follow it
    cs.path = [s.x, s.y, 0];
  }
  shotHook(s, "spawn");
}
function fly(dt, fast = 1) {
  rsOn("fly", dt);
  for (const q of line)
    if ((q.t -= dt * fast) <= 0) {
      const a0 = q.pa ?? aim, // pa: Wren's other line
        fa = q.mir ? -Math.PI - a0 - q.f : a0 + q.f;
      launch(q.k, q.far ? -fa : fa, q.d, q.far ? { x: PX, y: FT + 14, rs: q.rs } : { x: PX, y: GY(), rs: q.rs }, q.i);
      sfx("shot");
      if (q.far) puff(PX, FT + 14, COL[q.k], 3, 90);
      else fxMuzzle(q.k);
    }
  line = line.filter((q) => q.t > 0);
  for (const s of [...shots]) {
    if (run.sd) sdEnter(s.sd);
    const w = WS[s.k];
    s.life -= dt * fast;
    s.tr.push(s.x, s.y);
    if (s.tr.length > 18) s.tr.splice(0, 2);
    if (w.home > 1 && !s.sub) {
      const e = nearest(s.x, s.y, null, 300);
      if (e) steer(s, e, 4.5, dt * fast);
    }
    shotHook(s, "step", dt * fast);
    let x0 = s.x,
      y0 = s.y;
    s.acc = (s.acc || 0) + s.v * dt * fast;
    for (; s.acc >= STEP && !s.dead; s.acc -= STEP) {
      s.jump = 0;
      const c = s.path ? follow(s) : move(s, STEP / s.v);
      if (s.slid) {
        s.slid.pop = 0.3;
        s.slid = null;
        pump(s, 1.25);
        ring(s.x, s.y, 36, "#7fdcff");
        sfx("wind", { x: s.x, v: 0.6 });
      }
      if (s.sunk) bxSink(s);
      if (s.fell) sdThrough(s);
      if (s.jump) {
        s.tr = [];
        fxThing("portal", s.x, s.y, 0, s);
        x0 = s.x;
        y0 = s.y;
        if (s.jump != 2) {
          if (pact("doors")) pump(s, 1.5);
          if (s.via?.amp && (s.one.am = (s.one.am || 0) + 1) <= 4) {
            pump(s, 1.5);
            ring(s.x, s.y, 48, "#ffd45e", 1);
          }
          warp(s);
          used(s, "portal");
        } else rsOn("lap", s);
        sfx("portal", { x: s.x });
      }
      if (c) bounced(s, c);
      if (s.kicked) {
        s.kicked.pop = 0.3;
        s.kicked = null;
        s.b = Math.max(0, s.b - 4);
        s.v = Math.min(1100, s.v * 1.2);
        const q = hyp(s.vx, s.vy) || 1;
        s.vx *= s.v / q;
        s.vy *= s.v / q;
        warp(s);
        used(s, "kick");
        sfx("launcher", { x: s.x });
        fxThing("kick", s.x, s.y, 0, s);
      }
      for (const o of closeTo(s)) {
        if (o.bx) bxThrough(s, o);
        if (
          o.t == "gate" &&
          !s.one["g" + o.id] &&
          Math.abs(s.y - o.y) < s.r + 5 &&
          Math.abs(s.x - o.x) < o.l / 2
        ) {
          s.one["g" + o.id] = 1;
          o.pop = 0.25;
          fxThing("gate", s.x, s.y, o, s);
          warp(s);
          used(s, "gate");
          const a = Math.atan2(s.vy, s.vx);
          for (let z = 1; z < (o.m || 2); z++) {
            twin(s, a + rr(0.12, 0.22) * (z % 2 ? 1 : -1) * (z > 1 ? 1 : any([-1, 1])));
          }
          sfx("gate", { x: s.x });
        }
        if (o.t == "rune" && !s.one.r && hyp(o.x - s.x, o.y - s.y) < 24 + s.r * 0.4) {
          s.one.r = 1;
          pump(s, 3);
          s.r *= 1.2;
          o.pop = 0.25;
          sfx("rune", { x: s.x });
          fxThing("rune", s.x, s.y, o, s);
        }
        if (o.t == "prism" && !s.one.p && hyp(o.x - s.x, o.y - s.y) < 20 + s.r * 0.4) {
          s.one.p = 1;
          o.pop = 0.25;
          const a = Math.atan2(s.vy, s.vx);
          for (const f of [-0.4, 0.4]) twin(s, a + f, 0.8, 0.9);
          sfx("prism", { x: s.x });
        }
      }
      if (s.y > K + 10 && s.vy > 0 && !s.sub && s.ret > 0) {
        s.ret--;
        const e = nearest(s.x, s.y, null, 900);
        s.y = K + 8;
        if (e && e.y < K - 20) turnTo(s, e);
        else s.vy *= -1;
        s.b = Math.max(0, s.b - 5);
        s.seen = [];
        ring(s.x, K + 8, 30, COL[s.k]);
        awGo("x_loop");
      }
      if (s == cs.lead && cs.path.length < 9000) cs.path.push(s.x, s.y, s.b);
      const why = s.path ? s.life <= 0 && "life" : s.y > K + 22 ? "out" : s.b > s.max ? "bounces" : s.life <= 0 && "life";
      if (why) {
        s.dead = 1;
        if (!((shotHook(s, "exit", why) || rsExit(s, why) || pwExit(s, why)) && (s.lives = (s.lives || 0) + 1) < 4)) break;
        // the spell keeps it going
        s.dead = 0;
        s.y = Math.min(s.y, K - 8);
        s.life = Math.max(s.life, 2);
        s.max = Math.max(s.max, s.b);
        s.seen = [];
        x0 = s.x;
        y0 = s.y;
      }
      for (const e of dpNear(s)) {
        if (
          e.dead ||
          Math.abs(e.y - s.y) > e.r + s.r ||
          s.seen.includes(e.id) ||
          hyp(e.x - s.x, e.y - s.y) > e.r + s.r
        )
          continue;
        if (parry(s, e)) {
          if (s.dead) break;
          continue;
        }
        strike(s, e);
        if (s.dead) break;
      }
    }
    if (things.length && !s.dead) touchThings(s, x0, y0);
    if ((s.sub == "spark" || s.sub == "soul") && !s.dead) {
      const e = nearest(s.x, s.y, null, 400);
      if (e && R() < 0.12) turnTo(s, e);
    }
    if (s.dead) {
      if (!s.sub) puff(s.x, Math.min(s.y, K + 18), shotCol(s), 4, 80);
      if (rel("x_nova")) relicNova(s);
    }
  }
  if (run.sd) sdEnter(-1);
  shots = shots.filter((s) => !s.dead);
  fcFly(dt);
}
// lingering effects, once your spells have run out
function settle() {
  if (rel("x_mold")) {
    const q = Math.min(0.5, xv("mold") * 0.03);
    for (const e of [...foes])
      if (!e.dead) hurt(e, e.hp * q * (e.k == "boss" ? 0.3 : 1), { area: 1, under: 1, c: "#c8f03c" });
  }
  for (const e of [...foes]) {
    if (!e.dead && e.burn) {
      const q = e.burn;
      e.burn = 0;
      puff(e.x, e.y, "#ff9a3c", 6, 90);
      hurt(e, q, { area: 1, under: 1, c: "#ff9a5c", w: WS[e.bk] ? e.bk : null });
    }
    if (!e.dead && e.psn) {
      puff(e.x, e.y, "#c8f03c", 6, 80);
      hurt(e, e.psn * e.pd, { area: 1, under: 1, c: "#c8f03c", w: WS[e.pk] ? e.pk : null });
    }
  }
  mt = 0.1;
}
const hitFor = (e, m = 1) =>
  Math.max(
    1,
    Math.round(
      FOES[e.k].d *
        m *
        (1.3 + 0.13 * D() ** 0.85) *
        (1 + (e.gw || 0) * 0.35) *
        (e.el ? 1.8 : 1) *
        (e.small ? 0.5 : 1) *
        (e.weak ? 0.5 : 1) *
        (pact("powder") ? 1.5 : 1) *
        modx("bite"),
    ),
  );
function hitMe(e, m = 1) {
  const q = rsTake(e, hitFor(e, m));
  if (!q) return;
  run.hp -= q;
  if (rel("x_grudge")) run.s.add += xv("grudge") * 0.05;
  noteHurt(e, q);
  rsOn("lost", e, q);
  sfx("hurt");
  fxHurt(q);
  if (run.hp <= 0) {
    if ((run.rose || 0) < flat("x_rose")) {
      run.rose = (run.rose || 0) + 1;
      run.hp = Math.round(maxHp() / 2);
      sfx("phoenix");
      fxPhoenix();
      for (const f of rsLive()) rsHit(f, rsM(3), "#ff9a3c");
      awGo("x_rose");
    } else {
      const q = rbDeath(); // relics4.js
      if (q == 2) return;
      if (!q) over();
      return 1;
    }
  }
}
function march() {
  cs.fate = 0; // the die counts for this cast only
  if (run.bs) return rdMarch();
  mode = "march";
  mt = 0;
  if (cs.hn > 4) run.ah = Math.exp(cs.hl / cs.hn); // a usual hit, for the bars under the enemies
  const s = stg(),
    end = s.boss && run.r == casts() - 1 && !pwHeld();
  foes = run.foes = foes.filter((e) => e.k != "image");
  if (!foes.length) {
    trig("clear", GX, near0(0.5));
    const m = 2 + (D() >> 2),
      h = 4 * modx("heal");
    essence(m);
    run.hp = Math.min(maxHp(), run.hp + h);
    run.s.add += 0.08 * xv("board");
    awGo("x_board");
    sfx("board_clear");
    fxClear((h ? "+" + h + " health, +" : "+") + m + " essence");
  }
  rsOn("march");
  let i = 0;
  for (const e of [...foes].sort((a, b) => b.y - a.y)) {
    const fz = (e.frz || e.rsh == run.casts || pwHeld()) && !end;
    if (e.frz && e.k != "boss") e.frz = 0;
    if (e.k != "boss" && !fz) e.n--;
    if (end || e.n <= 0) {
      e.go = end ? 0.45 + R() * 0.12 : e.sw || e.gp ? 0.2 + R() * 0.5 : 0.2 + i++ * 0.09;
    } else if (e.k != "boss" && !fz) place(e, Math.min(e.n, turns()), stepX(e));
    if (e.k == "caller" && e.go == null && !fz && foes.length < 50) {
      const f = mk("grunt", { x: e.tx + rr(-40, 40), y: e.ty + 34, n: Math.max(2, e.n), sd: e.sd });
      f.x = f.tx;
      f.y = f.ty;
      f.age = 0;
      f.neu = 0;
      f.ph = R() * 9;
      f.hit = 0;
    }
    if ((e.k == "spitter" || dpSpits(e)) && e.go == null && !fz) e.spit = 0.25 + i++ * 0.08;
    if (!fz && !end) i += run.sd ? sdAt(e.sd == 1 ? 1 : 0, () => foeTurn(e, i)) : foeTurn(e, i);
  }
  if (run.sd) sdMarch(end);
  eachSpell("march");
  walkThings();
  rsOn("walk");
  foes = run.foes = foes.filter((e) => !e.dead);
  if (end && foes.length) {
    sfx("doom");
    fxEnd();
  }
  const b = foes.find((e) => e.k == "boss");
  if (b && !end && !b.frz && !pwHeld()) bossAct(b);
  if (b) b.frz = 0;
  if (!end && foes.length && !pwHeld()) sfx("step", { at: 0.08 });
  ui();
}
function march2(dt) {
  const busy = foes.some((e) => e.go != null || e.spit > 0);
  fcHome(dt);
  if (LEN > 1.05) cam += ((busy || mt > 0.25 ? 0 : cam) - cam) * Math.min(1, dt * 6);
  for (const e of foes) {
    if (e.spit > 0 && (e.spit -= dt) <= 0) {
      zaps.push({ p: [e.x, e.y, GX, K + 20], l: 0.25, c: e.sc || "#9be15d", big: e.k == "boss" });
      if (hitMe(e, e.sm || 1)) return;
    }
    if (e.go != null) {
      if ((e.go -= dt) > 0) continue;
      const dx = GX - e.x,
        dy = K + 14 - e.y,
        d = hyp(dx, dy);
      if (e.k == "thief") {
        if (!e.esc) ((e.esc = 1), say("It got away", GX, near0(0.5), "#ffd45e", 24, 1));
        e.y -= 700 * dt;
        if (e.y < cam - 20) e.dead = 1;
        continue;
      }
      if (d < 30 && pwTurn(e)) continue;
      if (d < 30) {
        e.dead = 1;
        const gd = rel("x_guard") ? Math.min(5, Math.max(1, Math.floor(xv("guard") * 0.5))) : 0;
        if (gd && (cs.gd = (cs.gd || 0) + 1) <= gd && e.k != "boss") {
          ring(GX, K + 14, 84, "#9fd0ff");
          say("Blocked", GX, K - 46, "#9fd0ff", 24, 0.95);
          awGo("x_guard");
          sfx("block");
        } else if (mast("frost", 2) && (cs.sh = (cs.sh || 0) + 1) <= 1 && e.k != "boss") {
          puff(GX, K, "#dff6ff", 26, 240);
          ring(GX, K + 14, 80, "#8fe3ff");
          say("Ice shield", GX, K - 46, "#bfefff", 24, 0.95);
          sfx("ice", { v: 1.3 }), sfx("block");
        } else if (hitMe(e)) return;
      } else {
        const v = Math.max(760, d * 2.6) * dt;
        e.x += (dx / d) * Math.min(d, v);
        e.y += (dy / d) * Math.min(d, v);
      }
    } else {
      e.x += (e.tx - e.x) * Math.min(1, dt * 9);
      e.y += (e.ty - e.y) * Math.min(1, dt * 9);
    }
  }
  foes = run.foes = run.foes.filter((e) => !e.dead);
  if (mt > 0.6 && !foes.some((e) => e.go != null || e.spit > 0)) {
    for (const e of foes) {
      e.x = e.tx;
      e.y = e.ty;
    }
    cam = 0;
    endRound();
  }
}
function endRound() {
  if (run.bs) return rdRound();
  const b = stg().boss,
    early = !foes.length && run.r >= lastWave(),
    held = !early && pwNoTime(), // Bram's power: this cast took no time
    done = !held && (run.r == casts() - 1 || early);
  run.hold = held;
  if (!held) run.r++;
  run.pts += PTS.cast;
  addXp(Math.min(40, 3 + (run.kills - (run.k0 || 0)) * 0.6));
  run.k0 = run.kills;
  const ch = run.trl && run.chests.length ? ["chest"] : []; // outside trials chests wait for the end of the stage, see meltChests()
  if (!done) {
    run.todo = [...ch, "round"];
    if (ch.length) keep(1);
    next();
    return;
  }
  run.lvl++;
  noteStage();
  fire_("clear");
  addXp(12 + D() * 4 + (b ? 40 : 0));
  run.hp = Math.min(maxHp(), run.hp + Math.round(maxHp() * 0.05 * modx("heal")));
  if (run.trl) trClear();
  else if (run.inf) S.bi = Math.max(S.bi, run.st + 1);
  else if (!run.dd && !run.dp) S.best2 = Math.max(S.best2 || 0, D() + 1);
  prize();
  if (b) run.pts += PTS.boss;
  if (b && !run.inf) {
    worldDone();
    return;
  }
  run.chests.unshift(Math.min(3, (R() < 0.35 ? 1 : 0) + moda("chest")));
  run.todo = ["stage", ...(b ? ["pact", ...(fuDue(run.w) ? ["fuse"] : [])] : AFTER.map((f) => f()).filter(Boolean)), "path", "on"];
  rbTodo();
  keep(1);
  next();
}
// what the path you chose promised
function prize() {
  const L = [run.path, run.path2].filter(Boolean);
  run.path = run.path2 = null;
  run.len = 0;
  for (const p of L) for (let i = moda("prizes"); i >= 0; i--) prize1(p);
}
function prize1(p) {
  const h = TWISTS[p.tw].h;
  if (p.pz == "pts") run.pts += h + 1;
  if (p.pz == "chest") run.chests.push(Math.min(4, h + moda("prizeq")));
  if (p.pz == "heal") run.hp = Math.min(maxHp(), run.hp + Math.round(maxHp() * (0.2 + h * 0.15) * modx("heal")));
  if (p.pz == "ess") essence(h * 30);
  if (p.pz == "rr") run.reroll += h + 1;
  if (p.pz == "gear") dropGear(Math.min(2, h), { x: GX, y: K - 100 });
  run.found.push({
    kind: "Path prize",
    c: PRIZES[p.pz].c,
    i: PRIZES[p.pz].i,
    a: PRIZES[p.pz].n(h),
    b: "For clearing " + TWISTS[p.tw].n + ".",
    n: 1,
  });
}
function next() {
  const t = rbStep() || run.todo.shift();
  if (t == "chest") relicPick();
  else if (t == "stage") relicPick(null, 1);
  else if (t == "pact") pactPick();
  else if (t == "path") pathPick();
  else if (t == "on") {
    run.st++;
    if (run.inf && run.st % 5 == 0) cpMake();
    enterStage();
  } else if (t == "world") {
    run.w++;
    run.st = 0;
    if (run.w >= WORLDS.length) {
      run.w = 0;
      run.loop++;
    }
    cpMake();
    enterStage();
  } else if (STEPS[t]) STEPS[t]();
  else {
    spawnWave();
    startRound();
  }
}

/* ---------- Menus ---------- */
const ico = (o) =>
  o.fu ? fuIco(o) : `<svg viewBox="0 0 58 58" aria-hidden="true"><rect width="58" height="58" fill="${o.c}"/><path fill="#f3ecff" fill-rule="evenodd" d="${o.i}"/></svg>`;
const show = (h, c = "") => {
  const id = (/<h2>(.*?)<\/h2>/.exec(h) || [])[1] || "",
    fresh = $("ov").hidden || id != show.id; // redraws of the same screen stay still
  show.id = id;
  $("ov").innerHTML = h;
  $("ov").className = "ov dim " + c + (fresh ? " fresh" : "");
  pq = 1;
  $("ov").hidden = false;
  $("ov").scrollTop = 0;
};
function pick(op, cb, re) {
  menu = { op, cb };
  const t0 = performance.now();
  $("ov").onclick = (e) => {
    if (performance.now() - t0 < 320) return;
    if (re && e.target.closest("[data-r]") && rbRoll()) {
      re();
      return;
    }
    const i = e.target.closest("[data-c]")?.dataset.c;
    if (i != null) {
      menu = null;
      run.found = [];
      run.fts = [];
      cb(op[i]);
    }
  };
}
// loot you picked up this cast, so nothing slips by
const found = () =>
  run.found.length
    ? `<div class="found">${run.found
        .slice(-3)
        .map(
          (f) =>
            `<div class="fi ${f.kind.split(" ")[0].toLowerCase()}">${ico(f)}<p><b>${f.kind == "Gear" ? "Gear found" : f.kind == "Gold" ? "Turned gold" : f.kind}: ${f.a}</b>${/^(Gear|Gold|Path|Rank|Star|Trial)\b/.test(f.kind) ? "" : "<br>" + f.b}</p></div>`,
        )
        .join("")}</div>`
    : "";
const pips = (n, to, mx = 5) =>
  `<i class="pips">${Array.from({ length: mx }, (_, j) => `<u class="${j < n ? "on" : j < to ? "nx" : ""}"></u>`).join("")}</i>`;
/* At most TUNE.choices relic choices a stage, and one more after a boss. Chests past that melt together, the plainest first:
   two or three become one of the next rarity. So more chests always mean better relics, never a longer row of menus. */
function meltChests() {
  if (run.trl) return;
  const C = run.chests,
    n0 = C.length,
    room = Math.max(1, TUNE.choices + (run.st % 5 == 4 ? 1 : 0) - (run.opn || 0));
  if (n0 <= room) return;
  while (C.length > room) {
    C.sort((a, b) => a - b);
    const L = C.splice(0, Math.min(3, C.length - room + 1)),
      q = L[L.length - 1];
    C.push(q > 2 ? q : q + 1);
  }
  C.sort((a, b) => a - b);
  const q = Math.max(...C);
  run.found.push({ kind: "Chests", c: RQ[q].c, i: I.chest, a: `${n0} melted into ${room}`, b: "Every one of them is better for it.", n: 1 });
}
function relicPick(op, stage, again) {
  if (!op && !again && rbOpen()) return; // relics4.js: chests that melt or never open
  mode = "menu";
  ui();
  const four = 3 + (perk("four") ? 1 : 0) + (perk("five") ? 1 : 0) + moda("opts"),
    raw = Math.max(...run.chests), // the best chest opens first
    min = rbBest(raw);
  if (!op) {
    op = rollOffer(Math.max(2, four), min);
    rsOn("offer", op, min);
  }
  if (stage) sfx("stage_clear");
  const more = rbMore(raw, op, stage);
  const n = run.chests.length,
    lk4 = [8, 40].find((r) => S.rank < r && S.rank > r - 5); // a goal shows when it is near
  show(
    found() +
      (stage
        ? `${run.trl?.c ? "" : stageDots()}<h2>${run.inf ? "Floor " + (run.st + 1) + " cleared" : "Stage " + (run.st + 1) + " clear"}</h2>${run.st % 5 == 3 && !run.trl?.c ? "<p>Next: the boss</p>" : ""}`
        : `<h2>${min ? RQ[min].n : "Relic"} chest</h2>`) +
      `<h3>${rbHead() || "Choose a relic"}${n > 1 ? " <span>" + n + " to open</span>" : ""}</h3>` +
      op.map((o, i) => rbCard(o, i) || relicCard(o, i)).join("") +
      (lk4
        ? `<div class="lkd">${ico({ c: "#2a2436", i: I.lock })}<p>${lk4 == 8 ? "4th" : "5th"} choice. Opens at rank ${lk4}.</p></div>`
        : "") +
      `<div class="row"><button class="alt ${rbRollOk() ? "" : "off"}" data-r>Reroll (${rbRollT()})</button></div>${rbMoreHTML(more, op.length)}`,
    "rpk",
  );
  chestFx(op, again);
  pick(
    [...op, ...more],
    (o) => {
      if (o.rb) return o.f();
      run.found = run.found.filter((f) => f.kind == "Gold");
      takeFx(op.indexOf(o), o.q);
      const gold = gain(o.relic);
      rsShow(gold);
      if (rbTook(o, op, stage)) return;
      run.chests.splice(run.chests.indexOf(raw), 1);
      run.opn = (run.opn || 0) + 1;
      run.chests.length ? relicPick(null, 0) : next();
    },
    () => relicPick(null, stage, 1),
  );
}
const stgNext = () => WORLDS[run.w].stages[run.st + 1];
/* The in-run skill tree lives in skills.js. The home screen, spellbook, gear, ranks, paths, pacts, death screen and HUD live in menus.js */
const LOCK =
    '<svg width="14" height="16" fill="currentColor"><path d="M1 7h12v8H1zM3 7V5a4 4 0 0 1 8 0v2H9V5a2 2 0 0 0-4 0v2z"/></svg>',
  TICK =
    '<svg width="18" height="16" fill="none" stroke="currentColor" stroke-width="4"><path d="M2 8l5 5L16 3"/></svg>';
let cxSel = null;
const chips = () => {
  const r = Object.entries(run.rel).sort((a, b) => b[1].n - a[1].n);
  return r.length
    ? `<div class="chips">${r
        .slice(0, 40)
        .map(
          ([k, q]) =>
            `<span class="${goldOf(k) > 1 ? "gd" : ""}">${ico(RELICS[k])}${q.n > 1 ? `<i>${q.n}</i>` : ""}</span>`,
        )
        .join("")}${Object.keys(run.pacts)
        .map((k) => `<span>${ico(PACTS[k])}</span>`)
        .join("")}</div>`
    : "";
};
const hand = () =>
  `<div class="hand">${slots()
    .slice(0, 8)
    .map(
      (k) =>
        `<div style="--c:${SPELLS[k].c}">${ico(SPELLS[k])}<b>${SPELLS[k].n}</b>${SPELLS[k].tree.map((q, b) => [run.wep[k].l[b] || 0, q[0]]).map(([n, t]) => `<span>${t}${pips(n, n)}</span>`).join("")}</div>`,
    )
    .join("")}</div>`;
const gearT = (i) =>
  GEAR[i.s].b[i.b].t + (i.a.length ? " " + i.a.map(([k, v]) => AFFIX[k].t(v)).join(", ") + "." : "");
let pm = "aim";
function pause() {
  if (mode == "menu" || mode == "home") return;
  pm = mode;
  mode = "menu";
  drag = null;
  ui();
  pauseMenu();
}
$("pz").onclick = pause;
$("skb").onclick = skills;
$("fire").onclick = cast;
$("cont").onclick = () => {
  if (!S.run2) return;
  run = copy(S.run2);
  relIndex();
  const ob = run.obj;
  const back = run.sd || 0; // runs from before keep a board without a back
  delete run.obj;
  for (const o of ob || []) if (o.bx == "saw" && o.ew == null) ((o.ew = o.sd), delete o.sd); // sd is the side of the board now
  loadStage();
  if (ob) objs = ob;
  run.sd = back;
  for (const o of objs) o.pop = 0;
  uid = 1 + run.foes.reduce((a, f) => Math.max(a, f.id), 0);
  OT = run.ot ?? T;
  calc();
  cpOld();
  const y = (K - FT) / run.kf,
    m = (v) => (y == 1 && K == run.k ? v : K - (run.k - v) * y); // the screen may have another shape now
  if (run.wind) wind = run.wind;
  for (const f of run.foes) f.ty = m(f.ty);
  if (ob) for (const o of objs) mapPiece(o, same, m);
  things = run.things || [];
  moveThings(same, m);
  tid = 1 + things.reduce((a, t) => Math.max(a, t.id), 0);
  if (run.pend) {
    foes = run.foes;
    next();
  } else startRound(1, 1);
};

/* ---------- Input ---------- */
let drag = null;
const pos = (e) => {
  const b = cv.getBoundingClientRect();
  return [((e.clientX - b.left) / b.width) * W, ((e.clientY - b.top) / b.height) * H];
};
const MAP = () =>
  LEN > 1.12 ? { x: 8, y: TOP + 8, w: 40, h: Math.min(300, (K - TOP) * 0.36 + LEN * 26) } : null;
const point = (x, y) => {
  const a = rcFar() ? -Math.atan2(Math.max(y - rcTopY(), 6), x - PX) : Math.atan2(Math.min(y, GY() - 6) - GY(), x - PX);
  aim = cl(a, -Math.PI + 0.1, -0.1);
};
const look = (y) => {
  const m = MAP();
  cam = cl(FT + ((y - m.y) / m.h) * (K - FT) - (TOP + K) / 2, FT - TOP, 0);
};
cv.addEventListener("pointerdown", (e) => {
  e.preventDefault();
  if (drag && !e.isPrimary) return; // a second finger does not steal the aim
  const [x, sy] = pos(e),
    y = sy + cam;
  if (mode == "enter" && scout) {
    mt = Math.max(mt, scout);
    return;
  }
  if (mode == "fire" || mode == "march") rcDown(x, y, sy); // a few relics listen while spells fly
  if (mode != "aim" && mode != "enter") return;
  try {
    cv.setPointerCapture(e.pointerId);
  } catch (_) {}
  const m = MAP();
  if (m && mode == "aim" && x < m.x + m.w + 8 && sy > m.y - 6 && sy < m.y + m.h + 8) {
    drag = { id: e.pointerId, map: 1 };
    look(sy);
    return;
  }
  if (mode == "aim" && rcWalk(x, y)) return void (drag = { id: e.pointerId, walk: 1 });
  drag = { id: e.pointerId };
  point(x, y);
});
cv.addEventListener("pointermove", (e) => {
  if (rcT) rcMove(pos(e)[0], pos(e)[1] + cam);
  if (!drag || drag.id != e.pointerId) return;
  const [x, sy] = pos(e),
    y = sy + cam;
  if (drag.map) look(sy);
  else if (drag.walk) rcWalk(x, K + 9);
  else point(x, y);
});
const up = (e) => {
  rcT = null;
  if (drag && drag.id == e.pointerId) drag = null;
};
cv.addEventListener("pointerup", up);
cv.addEventListener("pointercancel", up);
document.addEventListener(
  "touchmove",
  (e) => {
    if (e.target == cv) e.preventDefault();
  },
  { passive: false },
);
const keys = {}; // held keys; access.js fills it and handles the rest of the keyboard
