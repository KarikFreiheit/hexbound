/* Hexbound: fusion. From world 5 on two of your spells can become one that does both.
   Loaded after all spell files and before game.js. The look is in fusionart.js.

   The rule: the first spell flies, the second one happens wherever the first one bounces, hits or ends.
   A fused spell has the id "a+b" (sorted) in run.wep and in SPELLS (made when asked for, and never listed by Object.keys).
     SPELLS[id].fu = [the one that flies, the trick]     run.wep[id] = { l, m, p: { a: { l, m }, b: { l, m } } }   p: what the two knew
   Both halves keep working stats of their own, WS[a] and WS[b], so all that a spell calls by its own name just works. WS[id] is WS[a].
   slots() lists what you carry, acts() lists the halves instead of the fused spell, hasSp(k) also finds a spell inside a fused one.
   A shot of one half carries a FuRide (s.rd): the other half, sitting on the same shot. It shares place, speed, bounces and
   damage with it, but has its own k and its own notes (m). Its hooks run after those of the shot.

   A new spell works in every pair by itself. To make it read and play better, give it
     fz: { a: "Smouldering", n: "Coals", b: "Coals skip along.", t: "Every bounce leaves a burning patch.",
           bd: 80,       // how well it flies: the higher one of a pair is the one that flies
           k: "bounce",  // when its trick happens: hit, bounce, exit
           n0: 2,        // how often per shot a trick that ends in "stop" may happen
           kb: 1, kt: 1, // strength as the one that flies and as the trick, measured with tools/fuse.js
           hook: {} }    // hooks that replace its own while it is the trick                                              */
const FUZ = {
  coals: { a: "Smouldering", n: "Coals", b: "Coals skip across the board.", t: "Every bounce leaves a burning patch.", bd: 80, k: "bounce" },
  keg: { a: "Explosive", n: "Keg", b: "A keg sticks to what it hits.", t: "What it hits gets a powder keg.", bd: 34, k: "hit" },
  wheel: { a: "Rolling", n: "Wheel", b: "A wheel rolls through everyone.", t: "It rolls through enemies, stronger with each.", bd: 74, k: "hit" },
  phoenix: { a: "Reborn", n: "Phoenix", b: "A phoenix burns out and is reborn.", t: "When it is spent, a phoenix rises and dives.", bd: 40, k: "exit" },
  sunfall: {
    a: "Sunlit", n: "Sun", b: "A sun hangs where you aim.", t: "Its first hit hangs up a sun that pulses, then falls.", bd: 10, k: "hit", n0: 1,
    hook: {
      hit(s, w, e) {
        if (can(s.k, "fused", 3)) flSun(s.k, cl(e.x, 34, W - 34), e.y, s.d, w, Math.max(1, w.pul - 1));
        return "stop";
      },
      // it never hit anyone: the sun hangs where it ended
      exit(s, w) {
        if (s.n || s.path || !can(s.k, "fused", 3)) return;
        s.n = 9;
        s.off = 1;
        flSun(s.k, cl(s.x, 34, W - 34), cl(s.y, FT + 40, K - 130), s.d, w, Math.max(1, w.pul - 1));
      },
    },
  },
  hail: { a: "Hopping", n: "Hail", b: "Hail hops from enemy to enemy.", t: "It hops on to the next enemy and chills.", bd: 82, k: "hit" },
  snowball: { a: "Snowy", n: "Snowball", b: "A snowball grows as it rolls.", t: "It grows as it flies and bursts into snow.", bd: 44, k: "hit" },
  skate: { a: "Gliding", n: "Skate", b: "A skate races over the board.", t: "It lays ice that speeds up what crosses it.", bd: 60, k: "bounce" },
  bell: { a: "Ringing", n: "Bell", b: "A bell bounces along.", t: "Every bounce rings out a wave of cold.", bd: 62, k: "bounce" },
  winter: { a: "Wintry", n: "Heart", b: "A frozen heart takes root.", t: "Its first hit plants a frozen heart that bursts.", bd: 24, k: "hit", n0: 1 },
  darts: { a: "Starry", n: "Darts", b: "Quick darts, sharper with every bounce.", t: "Every bounce makes it sharper.", bd: 90 },
  tether: { a: "Threaded", n: "Orbs", b: "Two orbs, joined by a cutting thread.", t: "It flies as a pair with a cutting thread between.", bd: 56 },
  echo: { a: "Echoing", n: "Echo", b: "An echo passes through everyone.", t: "An echo flies the same path again.", bd: 20 },
  pinball: { a: "Runic", n: "Runeball", b: "A runeball charges up on obstacles.", t: "Obstacles charge it for the next hit.", bd: 72 },
  constellation: { a: "Astral", n: "Star", b: "A star draws figures of light.", t: "Its bounces leave stars, then light joins them.", bd: 50, k: "bounce" },
  raven: { a: "Hunting", n: "Ravens", b: "Ravens swoop at whoever is closest to you.", t: "It hunts whoever is closest to you.", bd: 78 },
  doll: { a: "Hexed", n: "Doll", b: "A doll pins down an enemy.", t: "It ties enemies together, and they share pain.", bd: 30, k: "hit", n0: 1 },
  hook: { a: "Grasping", n: "Hook", b: "A hook flies through everyone.", t: "It drags enemies back up the board.", bd: 66, k: "hit" },
  plague: { a: "Festering", n: "Jar", b: "A jar breaks on what it hits.", t: "It bursts into a sick cloud where it hits.", bd: 28, k: "hit", n0: 1 },
  reaper: { a: "Reaping", n: "Scythe", b: "A scythe flies out and comes back.", t: "It comes back to you, and its second cut is deep.", bd: 54, k: "hit" },
  hammer: { a: "Forged", n: "Hammer", b: "A hammer pounds its way along.", t: "Every bounce leaves a hot spot that throws sparks.", bd: 64, k: "bounce" },
  curtain: { a: "Blazing", n: "Curtain", b: "A torch swings from edge to edge.", t: "Side edges draw a curtain of fire over the board.", bd: 58 },
  snare: { a: "Snaring", n: "Snare", b: "A burning rope trails along.", t: "It pulls a rope, and everyone inside a loop burns.", bd: 52 },
  volcano: { a: "Volcanic", n: "Volcano", b: "A volcano rises where it lands.", t: "Where it first lands a volcano rises and erupts.", bd: 26, k: "hit", n0: 1 },
  wyrm: { a: "Fiery", n: "Wyrm", b: "A fire wyrm slides over the board.", t: "It drags a burning body that grows with every kill.", bd: 48 },
  icicles: { a: "Icy", n: "Icicles", b: "A shard of ice bounces along.", t: "Every bounce hangs an icicle that falls at the end.", bd: 68, k: "bounce" },
  crystal: { a: "Crystal", n: "Snow crystal", b: "A snow crystal grows as it bounces.", t: "Bounces charge it, then six arms of ice burst out.", bd: 46, k: "hit" },
  statue: { a: "Sculpted", n: "Statues", b: "A chisel of ice cuts through enemies.", t: "Its hits leave statues that break into shards.", bd: 57, k: "hit" },
  lake: { a: "Frozen", n: "Lake", b: "A cold drop glides over the ground.", t: "The ground below it freezes, and full rows break.", bd: 55 },
  storm: { a: "Stormy", n: "Snowstorm", b: "A slow snowstorm drifts along.", t: "A storm goes with it and whirls up what it meets.", bd: 38 },
  silver: { a: "Quicksilver", n: "Drops", b: "Drops of silver run over the board.", t: "It splits at bounces, and all drops rush together.", bd: 70, k: "bounce" },
  eyes: { a: "Watchful", n: "Eyes", b: "Two glass eyes bounce along.", t: "Side edges open eyes that fire beams across.", bd: 84 },
  giant: { a: "Giant", n: "Giant", b: "An unseen giant walks your aim line.", t: "An unseen giant walks along with it.", bd: 12 },
  clock: { a: "Timely", n: "Clock", b: "A golden cog bounces along.", t: "Every bounce moves the great clock toward twelve.", bd: 63, k: "bounce" },
  mirror: { a: "Mirrored", n: "Glass", b: "Your reflection throws glass at you.", t: "Your reflection throws back a copy of your spells.", bd: 14 },
  graves: { a: "Haunted", n: "Graves", b: "Two spades fly out and dig.", t: "The dead leave graves, and shots wake their ghosts.", bd: 42, k: "hit" },
  puppet: { a: "Dancing", n: "Puppet", b: "Strings catch the first enemy they hit.", t: "The first enemy it hits is thrown at its neighbours.", bd: 31, k: "hit", n0: 1 },
  bones: { a: "Bony", n: "Bone guard", b: "A skull rolls out.", t: "Its first hit wakes a soldier that marches for you.", bd: 29, k: "hit", n0: 1 },
  blacksun: { a: "Shadowy", n: "Black sun", b: "A black sun drifts past.", t: "Enemies it passes throw shadows that hurt others.", bd: 45 },
  maw: { a: "Hungry", n: "Maw", b: "A dark morsel flies out.", t: "Where it ends, a mouth in the ground comes to bite.", bd: 36, k: "exit" },
};
const fuZ = (k) => {
    const z = SPELLS[k];
    return (z.fz0 ??= {
      a: z.rn, n: z.n.split(" ").pop().replace(/^./, (c) => c.toUpperCase()), b: z.n + (/[^s]s$/.test(z.n) ? " fly." : " flies."), t: z.t,
      bd: z.launch ? 15 : 47, k: z.hit ? "hit" : z.bounce ? "bounce" : z.exit ? "exit" : "", n0: 2, kb: 1, kt: 1, ...FUZ[k], ...FUBAL[k], ...z.fz,
    });
  },
  fuId = (a, b) => [a, b].sort().join("+"),
  fuB = (k) => SPELLS[k]?.fu?.[0] ?? k, // what flies
  fuOpen = () => (typeof isOpen == "function" ? isOpen("fusion") : S.wu >= 5);

/* ---------- The tree of a fused spell ---------- */
const FUTREE = ([a, b]) => {
  const A = SPELLS[a],
    B = SPELLS[b],
    mix = A.cl != B.cl;
  return [
    [
      A.rn,
      ["Strong union", "Both halves do 15% more damage", { mul: 0.15 }],
      ["Far flight", "+1 bounce", { bnc: 1 }],
      ["Full grown", "It is 15% bigger", { big: 0.15 }],
      ["Twice as much", "15% chance to fire twice", { twice: 0.15 }],
      ["Side by side", `Once per cast ${B.n} also flies on its own, at 60%`, { duo: 0.6 }],
    ],
    [
      B.rn,
      ["Strong trick", `${B.n} does 20% more damage in this spell`, { trick: 0.2 }],
      ["Restless", "Every 3rd bounce sets off the trick on an enemy close by, at 40%", { rest: 0.4 }],
      ["Wide trick", "What the trick bursts, rings or covers is 15% wider", { far: 0.15 }],
      ["Once more", "The trick happens 1 more time per shot and is 10% stronger", { more: 1, trick: 0.1 }],
      ["Last word", "Every shot that ends sets off the trick once more on the closest enemy", { last: 1 }],
    ],
    [
      "Bond",
      mix
        ? [`${pairOf(A.cl, B.cl).n}`, "The first hit of every shot sets off the reaction of its two classes", { rx: 1 }]
        : ["Pure blood", "+10% crit chance", { cr: 0.1 }],
      ["Rising", "Each bounce adds 3% more damage", { bank: 0.03 }],
      ["Feast", "A kill makes the rest of the flight 8% stronger, up to 5 times", { feast: 0.08 }],
      ["Keen", "+10% crit chance", { cr: 0.1 }],
      ["Overflow", "The 10th hit of every cast sets off a huge blast for 200%", { over: 2 }],
    ],
  ];
};
const FUICON = { duo: I.fan, trick: I.star, rest: I.zig, far: I.ring, more: I.loop, last: I.skull, rx: I.hit, feast: I.heart, over: I.sun, big: I.orbs };
SPELL_SHOW.push(["Trick damage", (w, k) => SPELLS[k]?.fu && might() * WS[SPELLS[k].fu[1]].mul, (v) => fmt(v)]);

// moves and shrinks an icon path, so two of them fit in one
function fuPath(d, z, x, y) {
  const f = (v) => +(+v).toFixed(2),
    N = { M: 2, L: 2, T: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, A: 7, Z: 0 };
  return d.replace(/([a-z])([^a-z]*)/gi, (_, c, r) => {
    const C = c.toUpperCase(),
      abs = c == C,
      v = (r.match(/-?(?:\d+\.?\d*|\.\d+)/g) || []).map(Number),
      n = N[C];
    return (
      c +
      v
        .map((q, i) => {
          const j = i % n,
            ax = C == "V" ? 1 : C == "H" ? 0 : C == "A" ? (j < 2 ? -1 : j < 5 ? -2 : j - 5) : j % 2;
          return ax == -2 ? q : f(q * z + (abs && ax >= 0 ? (ax ? y : x) : 0));
        })
        .join(" ")
    );
  });
}
const fuMix = (a, b) => "#" + [1, 3, 5].map((i) => ((parseInt(a.slice(i, i + 2), 16) + parseInt(b.slice(i, i + 2), 16)) >> 1).toString(16).padStart(2, "0")).join("");
function fuDef(id) {
  const q = id.split("+"),
    [a, b] = fuZ(q[0]).bd >= fuZ(q[1]).bd ? q : [q[1], q[0]],
    A = SPELLS[a],
    B = SPELLS[b],
    X = FUX[id];
  NODE_ICON[id] = FUICON;
  return {
    ...A,
    fu: [a, b],
    cl2: B.cl,
    n: X?.n || `${fuZ(b).a} ${fuZ(a).n.toLowerCase()}`,
    rn: A.rn,
    c: fuMix(A.c, B.c),
    col: A.col,
    i: fuPath(A.i, 0.62, 0, 0) + fuPath(B.i, 0.62, 22, 22),
    t: `${fuZ(a).b} ${fuZ(b).t}`,
    x: X?.t, // what only this pair can do
    tier: 0, // nothing to unlock: known() and price() must never put it up for sale
    things: { ...A.things, ...B.things },
    tree: FUTREE([a, b]),
    kill: null,
    death: null,
    show: [],
  };
}

/* ---------- Working stats ---------- */
// what calc() works through: [spell, what it knows, its place]
const fuList = () =>
  slots().flatMap((k, i) => (SPELLS[k].fu ? SPELLS[k].fu.map((q, j) => [q, ((run.wep[k].p ??= {})[q] ??= { l: [0, 0, 0, 0], m: 0 }), j ? 99 : i]) : [[k, run.wep[k], i]]));
// how much a fused spell counts toward class c: what each half brought along, and all it has learned since for both
function fuSpent(k, c) {
  const n = (w) => w.l.reduce((a, b) => a + b, 0) + (w.m || 0),
    F = SPELLS[k].fu;
  return F.reduce((a, q) => a + (SPELLS[q].cl == c ? 1 + (run.wep[k].p?.[q] ? n(run.wep[k].p[q]) : 0) : 0), 0) + (F.some((q) => SPELLS[q].cl == c) ? n(run.wep[k]) : 0);
}
const FUMAX = ["home", "ret", "refund", "split", "stack", "wound", "vfrz", "exec", "bm", "chain", "chm", "rng", "frz", "cold", "mark", "psn", "psm", "kn", "weak", "corr", "kgrow", "twice", "bank", "cr", "cx", "max"];
function fuCalc() {
  for (const id of slots()) {
    const F = SPELLS[id].fu;
    if (!F) continue;
    const [a, b] = F,
      A = WS[a],
      B = WS[b],
      w = run.wep[id],
      X = FUX[id],
      f = { id, mul: 0 };
    padL(w, id).forEach((n, i) => {
      for (let j = 0; j < n && SPELLS[id].tree[i]; j++) for (const [q, v] of Object.entries(SPELLS[id].tree[i][j + 1][2])) f[q] = (f[q] || 0) + v;
    });
    // both halves share what a hit leaves behind
    for (const q of FUMAX) if (A[q] || B[q]) A[q] = B[q] = Math.max(A[q] || 0, B[q] || 0);
    if (A.burn || B.burn) A.burn = B.burn = Math.max(A.burn || 0, B.burn || 0);
    for (const [W_, G] of [[A, X?.sa], [B, X?.sb]]) for (const q in G) W_[q] = Math.max(W_[q] || 0, G[q]);
    for (const W_ of [A, B]) {
      W_.max += f.bnc || 0;
      W_.cr += f.cr || 0;
      W_.bank += f.bank || 0;
      W_.twice = 1 - (1 - (W_.twice || 0)) * (1 - (f.twice || 0));
      W_.mul *= (1 + 0.15 * (w.m || 0) + f.mul) * (FUPAIR[id] || 1);
    }
    if (b == "doll") B.share *= 0.5; // tied enemies feel every bounce of the other half
    A.size *= 1 + (f.big || 0);
    B.size *= 1 + (f.far || 0);
    A.mul *= fuZ(a).kb;
    B.mul *= fuZ(b).kt * (1 + (f.trick || 0));
    const va = A.mul * Math.max(1, A.cnt),
      vb = B.mul * Math.max(1, B.cnt);
    // rr: what one trick is worth, as a share of the shot that carries it
    A.fu = { ...f, on: b, rr: vb / va, n: fuZ(b).n0 + (f.more || 0), main: 1 };
    B.fu = { ...f, on: a, rr: (0.4 * va) / vb, n: 1 };
    WS[id] = A;
    COL[id] = SPELLS[id].col;
  }
}

/* ---------- The trick on a shot ---------- */
class FuRide {
  constructor(o, fu) {
    this.o = o;
    this.k = fu.on;
    this.rr = fu.rr;
    this.dm = 1; // weaker each time it happens again
    this.m = {};
    this.off = this.n = 0;
  }
  get d() {
    return this.o.d * this.rr * this.dm;
  }
  set d(v) {
    this.o.d = v / (this.rr * this.dm || 1);
  }
  get d0() {
    return this.o.d0 * this.rr * this.dm;
  }
  set d0(v) {
    this.o.d0 = v / (this.rr * this.dm || 1);
  }
}
for (const q of ["x", "y", "vx", "vy", "v", "r", "b", "max", "tr", "seen", "life", "one", "dead", "id", "sub", "kid", "path", "pi", "ret", "c", "wall", "bmp", "lives", "pc", "a0", "nx", "ny", "acc", "sd", "ri", "jump"])
  Object.defineProperty(FuRide.prototype, q, {
    get() {
      return this.o[q];
    },
    set(v) {
      this.o[q] = v;
    },
  });
const fuCopy = (q, s) => Object.assign(q, { m: { ...s.m }, dm: s.dm, off: s.off, n: s.n });
// it has happened: it sleeps until the next bounce
function fuRest(q) {
  q.off = 1;
  q.n++;
  if (q.m.r0) q.r = q.m.r0; // what grew is small again
}
function fuWake(q, fu) {
  if (!q.off || q.n >= fu.n) return;
  q.off = 0;
  q.m = {};
  q.dm *= 0.6;
}
// sets off the trick on an enemy close by, without touching the shot itself
function fuKick(s, m) {
  const q = s.rd,
    w = WS[q.k],
    z = SPELLS[q.k],
    F = fuZ(q.k),
    y = Math.min(s.y, K - 20),
    e = within(s.x, y, 30)[0] || nearest(s.x, y, null, 420);
  if (!e || !can(s.k, "kick", 9)) return;
  const o = Object.assign({}, s, { x: e.x, y: e.y, one: { ...s.one }, seen: [e.id], tr: [], m: {}, rd: null }),
    r = new FuRide(o, WS[s.k].fu);
  r.dm = m;
  beams.push({ p: [s.x, y, e.x, e.y], l: 0.2, m: 0.2, w: 3, c: COL[q.k] });
  if (F.k != "bounce") sting(q.k, e, r.d * 0.6, { re: 1, aff: 1 });
  const f = F.hook?.[F.k] ?? z[F.k];
  if (F.k == "hit") call(q.k, f, r, w, e, 0);
  if (F.k == "bounce") call(q.k, f, r, w, { t: "wall", x: e.x, y: e.y, nx: 0, ny: 0 });
  if (F.k == "exit") call(q.k, f, r, w, "life");
  o.dead = 1;
}
// one hook of a shot that carries a trick. r: what its own hook said
function fuHook(s, name, r, a) {
  const q = s.rd,
    w = WS[q.k],
    fu = WS[s.k].fu;
  if (!w || !fu) return r;
  const f = fuZ(q.k).hook?.[name] ?? SPELLS[q.k][name],
    X = fu.main && FUX[fu.id]?.x?.[name],
    go = () => f && !q.off && call(q.k, f, q, w, ...a);
  if (name == "power") return (r ?? 1) * (1 + ((go() || 1) - 1) * 0.7);
  if (name == "hit") {
    const e = a[0],
      t = go();
    if (t == "stop") fuRest(q);
    if (fu.main) {
      const n = ((cs.fuh ??= {})[fu.id] = (cs.fuh[fu.id] || 0) + 1);
      if (fu.rx && !s.one.rx && !e.dead) {
        s.one.rx = 1;
        e.rt = 0;
        sting(q.k, e, q.d * 0.3, { re: 1 });
      }
      if (fu.over && n == 10) fuOver(s, e, fu.over);
      if (X) call(s.k, X, s, WS[s.k], ...a);
    }
    return r ?? (t == "pass" ? t : r);
  }
  if (name == "bounce") {
    fuWake(q, fu);
    go();
    s.one.fb = (s.one.fb || 0) + 1;
    if (fu.rest && fu.main && s.one.fb % 3 == 0) fuKick(s, fu.rest);
  } else if (name == "exit") {
    if (!r && fu.last && fu.main && !s.one.last && can(s.k, "last", 6)) {
      s.one.last = 1;
      fuKick(s, 1);
    }
    if (X) call(s.k, X, s, WS[s.k], ...a);
    return r || go();
  } else go();
  if (X) call(s.k, X, s, WS[s.k], ...a);
  return r;
}
function fuOver(s, e, m) {
  const d = (s.d + s.rd.d) * m,
    { x, y } = e;
  for (const [i, k] of [s.k, s.rd.k].entries())
    soon(0.05 + i * 0.12, () => {
      blast(k, x, y, d / 2, 105 + i * 25, { big: 1, aff: 1 });
      fxWave(x, y, 130 + i * 40, COL[k], 0.5, 12);
    });
  say("Overflow", x, y - e.r - 16, "#ffe9a8", 24, 1);
  fxQuake(6);
}
function fuKill(e, s) {
  const q = s.rd,
    w = WS[q.k],
    fu = WS[s.k]?.fu;
  if (!w || !fu) return;
  call(q.k, SPELLS[q.k].kill, e, w, q);
  if (fu.feast && (s.one.fe = (s.one.fe || 0) + 1) <= 5) pump(s, 1 + fu.feast);
}
// hooks of the signature pairs that belong to the whole cast: start, end, march, death
function fuEach(name, ...a) {
  for (const id of slots()) {
    const f = SPELLS[id].fu && FUX[id]?.x?.[name];
    if (f && WS[id]) call(id, f, WS[id], id, ...a);
  }
}
// what leaves the staff beside the shot itself
function fuLaunch(k, a, d, o, i) {
  const fu = WS[k]?.fu;
  if (!fu?.main) return;
  const b = fu.on,
    w = WS[b];
  // a trick that does not fly but does something else as you cast: once for each of the first shots
  if (SPELLS[b].launch && !fuZ(b).hook && i < Math.max(1, w.cnt)) call(b, SPELLS[b].launch, { k: b, a, d: d * fu.rr, i, ...o }, w);
  if (fu.duo && can(k, "duo", 1))
    soon(0.28, () => {
      const n = Math.min(3, Math.max(1, w.cnt));
      for (let j = 0; j < n; j++) launch(b, a + (j - (n - 1) / 2) * 0.16, ((power(b) * Math.max(1, w.cnt)) / n) * fu.duo, o, j);
    });
}

/* ---------- Signature pairs: a name of their own and something only they can do ----------
   sa, sb: stats the flying half and the trick get at least. x: hooks as in spells.js, w: the stats of the half that flies.
   start, end, march and death get (w, id, ...). d is the damage of the shot, s.rd.d that of one trick. */
const fuS = (s) => s.d + s.rd.d,
  fuP = (w) => might() * (w.mul * Math.max(1, w.cnt) + WS[w.fu.on].mul * Math.max(1, WS[w.fu.on].cnt)), // all of a cast
  fuAll = () => foes.filter((e) => !e.dead && e.k != "image"),
  fuSpray = (s, n, m, a = 0, o = {}) => {
    for (let i = 0; i < n; i++) child(s, a + (i * TAU) / n, m, { y: Math.min(s.y, K - 16), max: 1, life: 1.2, ...o });
  },
  // hurts each enemy as a line of light passes it, top to bottom
  fuSweep = (k, d, c, t, f) => {
    for (const e of fuAll()) {
      const q = (e.y - FT) / (K - FT);
      soon(0.1 + q * t, () => {
        if (e.dead) return;
        fxChips(e.x, e.y, c, 4, 210, 1.57, 1.2);
        sting(k, e, d, { re: 1, aff: 1 });
        if (f && !e.dead) f(e);
      });
    }
    for (let i = 0; i < 12; i++) soon(0.1 + (i / 11) * t, () => beams.push({ p: [XL, FT + ((K - FT) * i) / 11, XR, FT + ((K - FT) * i) / 11], l: 0.2, m: 0.2, w: 7, c }));
  };
const FUX = {
  "coals+keg": {
    n: "Powder trail", t: "An enemy that dies by a burning patch blows it up",
    x: {
      death(w, id, e) {
        const t = thingsOf("coals", "patch").find((t) => hyp(t.x - e.x, t.y - e.y) < t.r + 50);
        if (!t || !can(id, "x", 6)) return;
        fade(t);
        blast("coals", t.x, t.y, t.d0 * 0.8, 62, { big: 1, aff: 1 });
      },
    },
  },
  "coals+skate": {
    n: "Fire and ice", t: "Every bounce lets off steam that scalds everyone close by",
    x: {
      bounce(s) {
        if (!can(s.k, "x", 14)) return;
        ring(s.x, s.y, 66, "#ffd9c2", 1);
        for (const e of within(s.x, s.y, 66)) sting(s.k, e, s.d * 0.35);
      },
    },
  },
  "coals+plague": {
    n: "Swamp gas", t: "The sick explode when they die",
    x: { death: (w, id, e) => void (e.psn > 0 && can(id, "x", 8) && blast("coals", e.x, e.y, power("coals") * 0.7, 58, { aff: 1 })) },
  },
  "coals+wheel": {
    n: "Wildfire", t: "Every 4th enemy it runs over throws out a ring of small coals",
    x: { hit: (s) => void ((s.one.x = (s.one.x || 0) + 1) % 4 == 0 && can(s.k, "x", 4) && fuSpray(s, 5, 0.3)) },
  },
  "darts+tether": {
    n: "Harp of stars", t: "Each bounce plucks a string of light along the way it came",
    x: {
      bounce(s) {
        const p = s.one.x;
        s.one.x = [s.x, s.y];
        if (p && can(s.k, "x", 16)) cut(s.k, p[0], p[1], s.x, s.y, s.d * 0.4, { w: 5, c: "#c79bff" });
      },
    },
  },
  "darts+echo": {
    n: "Star chorus", t: "When the cast ends, every bounce flashes once more",
    x: {
      bounce: (s) => void ((cs.fxb ??= []).length < 14 && cs.fxb.push(s.x, s.y, s.d)),
      end() {
        const L = cs.fxb || [];
        for (let i = 0; i < L.length; i += 3) soon(0.05 + i * 0.03, () => blast("darts", L[i], L[i + 1], L[i + 2] * 0.6, 54, { aff: 1 }));
      },
    },
  },
  "constellation+darts": {
    n: "Night sky", t: "The cast ends with a shower of shooting stars",
    x: {
      end(w, id) {
        const L = fuAll();
        if (!L.length) return;
        for (let i = 0; i < 9; i++)
          soon(0.06 * i, () => {
            const e = L[(i * 5) % L.length],
              x = cl(e.x + 120, XL + 8, XR - 8),
              y = Math.max(FT + 8, e.y - 260);
            child({ k: "darts", x, y, d: power("darts") }, Math.atan2(e.y - y, e.x - x), 0.5, { max: 2, life: 2 });
          });
      },
    },
  },
  "darts+phoenix": { n: "Firework", t: "Every dart that is spent bursts into 6 sparks", x: { exit: (s) => void (can(s.k, "x", 4) && fuSpray(s, 6, 0.3)) } },
  "darts+pinball": {
    n: "Lucky seven", t: "The 7th bounce of a dart doubles its damage",
    x: {
      bounce(s) {
        if ((s.one.x = (s.one.x || 0) + 1) != 7) return;
        pump(s, 2);
        ring(s.x, s.y, 46, "#ffd45e", 1);
        say("7", s.x, s.y - 16, "#ffd45e", 24, 0.7);
      },
    },
  },
  "darts+reaper": {
    n: "Falling moon", t: "Ends enemies under 15% health, but never bosses",
    x: {
      hit(s, w, e) {
        if (e.dead || e.k == "boss" || e.hp > e.mx * 0.15) return;
        put("reaper", "slash", { x: e.x, y: e.y, a: 0, l: 0.22 });
        hurt(e, e.hp * 3, { area: 1, w: s.k, c: "#b9ffcf" });
      },
    },
  },
  "bell+hail": {
    n: "Carillon", t: "Each enemy it freezes tolls a great bell",
    x: {
      hit(s, w, e) {
        if (!e.frz || !can(s.k, "x" + e.id, 1) || !can(s.k, "x", 6)) return;
        fxWave(e.x, e.y, 120, "#bfd8ff", 0.5, 12);
        sfx("combo", { n: 3 });
        for (const f of within(e.x, e.y, 120)) sting("bell", f, s.rd.d * 0.5, { re: 1 });
      },
    },
  },
  "hail+keg": {
    n: "Cluster charge", t: "Chilled enemies blow up when they die",
    x: { death: (w, id, e) => void ((e.ch || e.frz) && can(id, "x", 7) && blast("keg", e.x, e.y, power("hail"), 60, { aff: 1 })) },
  },
  "hail+tether": {
    n: "Frozen web", t: "When the cast ends, threads of frost join all the chilled and cut",
    x: {
      end(w) {
        const L = fuAll().filter((e) => e.ch || e.frz).sort((a, b) => a.x - b.x).slice(0, 12),
          d = power("tether") * 0.7;
        L.forEach((e, i) => i && soon(0.05 * i, () => cut("tether", L[i - 1].x, L[i - 1].y, e.x, e.y, d, { w: 6, c: "#bfefff" })));
      },
    },
  },
  "hail+snowball": {
    n: "Avalanche", t: "The cast ends with an avalanche down the whole board",
    x: { end: (w) => fuSweep("snowball", fuP(w) * 0.16, "#ffffff", 0.6, (e) => frostbite(e, "hail")) },
  },
  "hail+winter": {
    n: "Ice age", t: "When the cast ends, everyone who is chilled freezes",
    x: {
      end() {
        const L = fuAll().filter((e) => e.ch && !e.frz).slice(0, 14);
        if (L.length) fxWave(GX, midY(L), 220, "#d6ecff", 0.6, 14);
        for (const e of L) freeze(e);
      },
    },
  },
  "doll+raven": {
    n: "Murder of hexes", t: "When a tied enemy dies, a small raven rises from it",
    x: { death: (w, id, e) => void (e.ln && can(id, "x", 8) && child({ k: "raven", x: e.x, y: e.y, d: power("raven") }, -Math.PI / 2, 0.5, { life: 2.5 })) },
  },
  "plague+raven": {
    n: "Plague birds", t: "Every peck makes a healthy neighbour sick too",
    x: {
      hit(s, w, e) {
        const f = within(e.x, e.y, 90).find((q) => q != e && !shSick(q));
        if (f && can(s.k, "x", 14)) plagueHop(e, f, 1, s.rd.d0 * WS.plague.psm * 0.5);
      },
    },
  },
  "phoenix+raven": {
    n: "Sunbirds", t: "Whoever stands closest to you catches fire as you cast",
    x: {
      start(w) {
        const L = fuAll().sort((a, b) => a.n - b.n || b.y - a.y).slice(0, 4);
        for (const e of L) {
          sting("phoenix", e, power("phoenix") * 0.6, { re: 1 });
          if (!e.dead) ignite(e, power("phoenix") * 0.5, "phoenix");
          put("phoenix", "smoke", { x: e.x, y: e.y, r: 26, d: 0 });
        }
      },
    },
  },
  "raven+reaper": {
    n: "Death's heralds", t: "Kills of this spell heal you by 1, up to 4 per cast",
    x: { death: (w, id, e, o) => void ((o.w == "raven" || o.w == "reaper") && run.hp < maxHp() && can(id, "x", 4) && heal(1)) },
  },
  "hook+raven": {
    n: "Great talons", t: "Every 3rd hit throws everyone close by back up the board",
    x: {
      hit(s, w, e) {
        if ((s.one.x = (s.one.x || 0) + 1) % 3 || !can(s.k, "x", 8)) return;
        ring(e.x, e.y, 90, "#8f6bff", 1);
        for (const f of within(e.x, e.y, 90)) push(f, 34);
      },
    },
  },
  "sunfall+wheel": {
    n: "Solar wheel", t: "Every 5th enemy it runs over sets off a flare",
    x: { hit: (s, w, e) => void ((s.one.x = (s.one.x || 0) + 1) % 5 == 0 && can(s.k, "x", 5) && blast("sunfall", e.x, e.y, s.d * 1.2, 100, { big: 1, aff: 1 })) },
  },
  "skate+wheel": {
    n: "Glacier wheel", t: "Freezes everyone it runs over twice",
    x: {
      hit(s, w, e) {
        const q = (s.one["x" + e.id] = (s.one["x" + e.id] || 0) + 1);
        if (q == 2) freeze(e);
      },
    },
  },
  "hook+wheel": {
    n: "Juggernaut", t: "Where it stops, it knocks everyone close by a full step back",
    x: {
      exit(s) {
        if (!can(s.k, "x", 2)) return;
        const y = Math.min(s.y, K - 40);
        fxWave(s.x, y, 140, "#8f6bff", 0.5, 14);
        fxQuake(7);
        sfx("boom_big", { x: s.x });
        for (const e of within(s.x, y, 140)) shove(e);
      },
    },
  },
  "pinball+wheel": {
    n: "Grindstone", t: "Every bounce off the edges showers sparks",
    x: { bounce: (s, w, b) => void (b.t == "edge" && can(s.k, "x", 6) && fuSpray(s, 4, 0.25, Math.atan2(s.vy, s.vx) - 0.6)) },
  },
  "bell+pinball": {
    n: "Midnight clock", t: "The 12th bounce of a cast strikes midnight for everyone on the board",
    x: {
      bounce(s) {
        if ((cs.x12 = (cs.x12 || 0) + 1) != 12) return;
        say("Midnight", GX, K - 150, "#ffe9a8", 30, 1.2);
        fxQuake(7);
        sfx("combo", { n: 6 });
        fuSweep("bell", fuS(s) * 0.7, "#ffe9a8", 0.4);
      },
    },
  },
  "keg+pinball": {
    n: "Minefield", t: "Its first 3 bounces drop mines that wait for your next cast",
    sb: { spare: 3, trip: 1 },
  },
  "echo+pinball": { n: "Broken record", t: "Two more faint echoes follow the first", sb: { voices: 2, faint: 0.15 } },
  "doll+hook": {
    n: "Puppeteer", t: "Dragging one tied enemy drags all of them",
    x: { hit: (s, w, e) => void (e.ln && can(s.k, "x", 10) && foes.forEach((f) => f != e && !f.dead && f.ln && f.lg == e.lg && push(f, 30))) },
  },
  "hook+reaper": {
    n: "Gallows", t: "Each catch swings a blade along the whole row",
    x: {
      hit(s, w, e) {
        if (can(s.k, "x", 5)) cut("reaper", XL, e.y, XR, e.y, s.rd.d * 0.35, { w: 8, seen: [e.id], c: "#b9ffcf" });
      },
    },
  },
  "bell+winter": {
    n: "Ice cathedral", t: "Every ring makes the frozen heart ring too",
    x: {
      bounce(s) {
        for (const t of thingsOf("winter", "heart")) {
          if (!can(s.k, "x", 14)) return;
          t.hot = t.age;
          ring(t.x, t.y, t.r, "#d6ecff", 1);
          for (const e of within(t.x, t.y, t.r)) sting("winter", e, t.d * 0.2);
        }
      },
    },
  },
  "bell+tether": {
    n: "Wind chime", t: "Every bounce throws 6 rays of light",
    x: {
      bounce(s) {
        if (!can(s.k, "x", 6)) return;
        const seen = [];
        for (let i = 0; i < 6; i++) cut(s.k, s.x, s.y, s.x + Math.cos(i * 1.047 + 0.3) * 120, s.y + Math.sin(i * 1.047 + 0.3) * 120, s.d * 0.35, { w: 4, seen, c: "#dbe6ff" });
      },
    },
  },
  "bell+echo": {
    n: "Resonance", t: "Every ring sounds again a moment later, much wider",
    x: {
      bounce(s) {
        if (!can(s.k, "x", 12)) return;
        const { x, y } = s,
          d = s.d * 0.3;
        soon(0.4, () => {
          ring(x, y, 125, "#9fd0ff", 1);
          for (const e of within(x, y, 125)) sting("bell", e, d, { re: 1 });
        });
      },
    },
  },
  "constellation+skate": {
    n: "Northern lights", t: "When the cast ends, light rises from the whole trail",
    x: {
      end() {
        const seen = [],
          d = power("skate") * 0.45;
        thingsOf("skate", "ice").slice(0, 26).forEach((t, i) => soon(0.03 * i, () => cut("constellation", (t.x + t.x2) / 2, (t.y + t.y2) / 2, (t.x + t.x2) / 2, (t.y + t.y2) / 2 - 120, d, { w: 14, seen, c: i % 2 ? "#5ff5e0" : "#8f6bff" })));
      },
    },
  },
  "skate+tether": { n: "Pair skaters", t: "Both spin at every bounce and cut everyone close by", sa: { spin: 0.3, reach: 78 } },
  "plague+tether": {
    n: "Infected web", t: "The thread makes everyone it touches sick",
    x: {
      step(s, w, dt) {
        if ((s.one.x = (s.one.x || 0) + dt) < 0.3) return;
        s.one.x = 0;
        for (const t of thingsOf("tether", "thread")) if (t.on && (t.p == s || t.p == s.rd)) for (const e of onThread(t, w)) if (!shSick(e) && can(s.k, "x", 16)) shInfect(e, 1, s.rd.d0 * WS.plague.psm * 0.5);
      },
    },
  },
  "sunfall+tether": {
    n: "Eclipse", t: "A dark sun burns halfway between the two orbs",
    x: {
      step(s, w, dt) {
        if ((s.one.x = (s.one.x || 0) + dt) < 0.32) return;
        s.one.x = 0;
        for (const t of thingsOf("tether", "thread"))
          if (t.on && (t.p == s || t.p == s.rd)) {
            const x = (t.x + t.x2) / 2,
              y = (t.y + t.y2) / 2;
            if (can(s.k, "x", 14)) (glowRing(x, y, 62), within(x, y, 62).forEach((e) => sting("sunfall", e, s.d * 0.3, { re: 1 })));
          }
      },
    },
  },
  "reaper+winter": {
    n: "Grim frost", t: "Its second cut freezes",
    x: { hit: (s, w, e) => void (s.m.deep && freeze(e)) },
  },
  "phoenix+reaper": {
    n: "Harvest of ash", t: "Everyone who dies sets the 2 closest on fire",
    x: {
      death(w, id, e) {
        if (!can(id, "x", 8)) return;
        fuAll().sort(SH.by(e)).slice(0, 2).forEach((f) => (beams.push({ p: [e.x, e.y, f.x, f.y], l: 0.2, m: 0.2, w: 3, c: "#ffb52e" }), ignite(f, power("phoenix") * 0.8, "phoenix")));
      },
    },
  },
  "constellation+echo": { n: "Deep sky", t: "The whole figure is drawn a second time in gold", sa: { again: 0.45 } },
  "constellation+snowball": { n: "Comet", t: "The figure closes, and everyone inside is struck", sa: { shut: 0.45, first: 1 } },
  "keg+snowball": { n: "Bombshell", t: "The burst throws 5 small snowballs that burst too", sa: { toss: 5, pop: 0.6 } },
  "plague+snowball": { n: "Rotten snowman", t: "A snowman stands up where it bursts and throws snow", sa: { man: 1 } },
  "keg+phoenix": { n: "Fire bomber", t: "It is reborn once more after its dive", sa: { again: 0.45 } },
  "phoenix+sunfall": {
    n: "Daybreak", t: "As you cast, dawn breaks: everyone takes 12% more damage",
    x: {
      start() {
        fxWave(GX, K, 420, "#ffd45e", 0.8, 16);
        for (const e of fuAll()) vuln(e, "dawn", 0.12);
      },
    },
  },
  "doll+keg": { n: "Voodoo bomb", t: "At the end everyone tied together goes up in flames", sb: { pyre: 0.14 } },
  "doll+plague": {
    n: "Shared fever", t: "Sickness runs along the threads to everyone tied",
    x: {
      hit(s, w, e) {
        for (const f of foes) if (!f.dead && f.ln && f.lg == e.lg && !shSick(f) && can(s.k, "x", 10)) shInfect(f, 1, s.rd.d0 * WS.plague.psm * 0.5);
      },
    },
  },
  "sunfall+winter": { n: "Solstice", t: "The frozen heart beats 4 times and chills with each beat", sa: { beats: 4, thud: 0.14, thump: 1 } },
  "bell+hammer": {
    n: "Forge bell", t: "Every 4th bounce strikes so hard that all around are hurt",
    x: { bounce: (s) => void ((s.one.x = (s.one.x || 0) + 1) % 4 == 0 && can(s.k, "x", 5) && blast("hammer", s.x, s.y, fuS(s) * 0.8, 95, { big: 1, aff: 1 })) },
  },
  "curtain+skate": {
    n: "Veil of steam", t: "The cast ends with hot steam that rolls down the board",
    x: { end: (w) => fuSweep("curtain", fuP(w) * 0.12, "#ffd9c2", 0.6) },
  },
  "icicles+tether": {
    n: "Chandelier", t: "When the cast ends, light runs from icicle to icicle and cuts",
    x: {
      end() {
        const L = things.filter((t) => t.k == "icicles" && !t.off).slice(0, 12),
          d = power("tether") * 0.8;
        L.forEach((t, i) => i && soon(0.04 * i, () => cut("tether", L[i - 1].x, L[i - 1].y, t.x, t.y, d, { w: 6, c: "#e6d8ff" })));
      },
    },
  },
  "clock+raven": {
    n: "Cuckoo clock", t: "Every 5th bounce of a cast lets out a small raven",
    x: { bounce: (s) => void ((cs.x5 = (cs.x5 || 0) + 1) % 5 == 0 && can(s.k, "x", 5) && (sfx("crystal", { x: s.x }), child({ k: "raven", x: s.x, y: s.y, d: power("raven"), sd: s.sd }, -Math.PI / 2, 0.5, { life: 2.5 }))) },
  },
  "eyes+raven": {
    n: "Watchful flock", t: "Hits 40% harder on enemies one step from you",
    x: { hit: (s, w, e) => void (e.n <= 1 && sting(s.k, e, s.d * 0.4)) },
  },
  "eyes+pinball": {
    n: "All seeing ball", t: "Every obstacle it hits sends a beam across the whole board",
    x: { bounce: (s, w, b) => void (b.t != "edge" && b.t != "foe" && can(s.k, "x", 6) && cut(s.k, XL, s.y, XR, s.y, s.d * 0.4, { w: 6, c: "#5ff5e0" })) },
  },
  "graves+reaper": {
    n: "Harvest night", t: "Whoever dies drags the closest enemy down with a blow",
    x: {
      death(w, id, e) {
        const f = can(id, "x", 8) && nearest(e.x, e.y, e, 260);
        if (!f) return;
        beams.push({ p: [e.x, e.y, f.x, f.y], l: 0.3, m: 0.3, w: 5, c: "#b9ffcf" });
        soon(0.1, () => sting("reaper", f, power("reaper") * 0.7, { re: 1 }));
      },
    },
  },
  "blacksun+sunfall": {
    n: "Total eclipse", t: "The cast ends in darkness that hurts everyone on the board",
    x: { end: (w) => fuSweep("blacksun", fuP(w) * 0.13, "#8f6bff", 0.5) },
  },
  "darts+mirror": {
    n: "Hall of stars", t: "Every bounce flashes on the other side of the board too",
    x: { bounce: (s) => void (can(s.k, "x", 14) && blast("darts", mirX(s.x), s.y, s.d * 0.4, 48, { aff: 1 })) },
  },
  "hook+snare": {
    n: "Lasso", t: "Every bounce yanks everyone close by back up the board",
    x: {
      bounce(s) {
        if (!can(s.k, "x", 8)) return;
        ring(s.x, s.y, 85, "#ff9a3c", 1);
        for (const e of within(s.x, s.y, 85)) push(e, 26);
      },
    },
  },
  "darts+silver": { n: "Mercury rain", t: "Every drop that is spent throws 4 bright splinters", x: { exit: (s) => void (can(s.k, "x", 5) && fuSpray(s, 4, 0.35, 0.4)) } },
  "statue+wheel": {
    n: "Skittles", t: "Frozen enemies it runs over burst and hurt those around them",
    x: { hit: (s, w, e) => void (e.frz && can(s.k, "x", 6) && blast("statue", e.x, e.y, s.d * 0.9, 66, { aff: 1 })) },
  },
  "lake+skate": {
    n: "Winter games", t: "Each bounce adds 12% damage, up to 6 times",
    x: { bounce: (s) => void ((s.one.x = (s.one.x || 0) + 1) < 7 && (pump(s, 1.12), ring(s.x, s.y, 24, "#e6fbff"))) },
  },
  "coals+storm": {
    n: "Firestorm", t: "The cast ends with a storm of embers that sets everyone alight",
    x: { end: (w) => fuSweep("coals", fuP(w) * 0.09, "#ff9a3c", 0.6, (e) => ignite(e, fuP(w) * 0.04, "coals")) },
  },
  "hail+wyrm": {
    n: "Frost wyrm", t: "Everyone it touches is chilled twice",
    x: { hit: (s, w, e) => void frostbite(e, "hail", 2) },
  },
  "constellation+crystal": {
    n: "Snow star", t: "Every bounce grows a star of ice with 6 arms",
    x: {
      bounce(s) {
        if (!can(s.k, "x", 5)) return;
        const seen = [];
        for (let i = 0; i < 6; i++) cut("crystal", s.x, s.y, s.x + Math.cos(i * 1.047 + 0.5) * 95, s.y + Math.sin(i * 1.047 + 0.5) * 95, s.d * 0.3, { w: 5, seen, c: "#e6f7ff" });
      },
    },
  },
  "doll+puppet": {
    n: "Grand theatre", t: "A blow to one tied enemy strikes all of them",
    x: { hit: (s, w, e) => void (e.ln && can(s.k, "x", 4) && foes.forEach((f) => f != e && !f.dead && f.ln && f.lg == e.lg && sting("puppet", f, s.d * 0.25))) },
  },
  "echo+sunfall": { n: "Time and again", t: "The echo turns around and flies the whole way back", sa: { back: 0.5 } },
};
const glowRing = (x, y, r) => {
  rings.push({ x, y, r, c: "#ffb52e", l: 0.3, m: 0.3 });
  puff(x, y, "#3a120a", 3, 60);
};
const FUBAL = { coals: { kb: 0.81, kt: 1.00 }, keg: { kb: 1.32, kt: 1.04 }, wheel: { kb: 0.54, kt: 1.00 }, phoenix: { kb: 0.78, kt: 0.89 }, sunfall: { kb: 1.00, kt: 1.64 }, hail: { kb: 0.78, kt: 1.00 }, snowball: { kb: 1.64, kt: 0.54 }, skate: { kb: 1.54, kt: 1.52 }, bell: { kb: 1.69, kt: 0.47 }, winter: { kb: 1.00, kt: 1.05 }, darts: { kb: 2.15, kt: 1.00 }, tether: { kb: 0.37, kt: 1.78 }, echo: { kb: 1.00, kt: 0.97 }, pinball: { kb: 0.89, kt: 0.91 }, constellation: { kb: 0.94, kt: 0.75 }, raven: { kb: 0.49, kt: 1.00 }, doll: { kb: 0.67, kt: 0.35 }, hook: { kb: 0.89, kt: 0.35 }, plague: { kb: 1.00, kt: 0.62 }, reaper: { kb: 1.21, kt: 2.40 }, hammer: { kb: 1.22, kt: 1.11 }, curtain: { kb: 1.47, kt: 1.05 }, snare: { kb: 1.19, kt: 1.22 }, volcano: { kb: 1.00, kt: 1.28 }, wyrm: { kb: 0.58, kt: 0.85 }, icicles: { kb: 1.54, kt: 1.57 }, crystal: { kb: 1.73, kt: 0.73 }, statue: { kb: 0.93, kt: 1.96 }, lake: { kb: 1.24, kt: 1.07 }, storm: { kb: 1.07, kt: 0.35 }, silver: { kb: 0.76, kt: 1.73 }, eyes: { kb: 1.21, kt: 2.40 }, giant: { kb: 1.00, kt: 1.24 }, clock: { kb: 1.08, kt: 0.56 }, mirror: { kb: 1.00, kt: 1.17 }, graves: { kb: 0.93, kt: 2.40 }, puppet: { kb: 1.25, kt: 1.44 }, bones: { kb: 1.00, kt: 1.60 }, blacksun: { kb: 0.88, kt: 0.94 }, maw: { kb: 1.11, kt: 1.33 } }; // measured with tools/fuse.js fit
// what is left for single pairs, measured with tools/fuse.js pairs: both halves are this much stronger or weaker
const FUPAIR = {"coals+skate":1.66,"coals+echo":2.01,"coals+doll":.75,"coals+hammer":1.56,"coals+snare":1.37,"coals+wyrm":1.26,"coals+crystal":.72,"coals+lake":1.55,"coals+silver":2.32,"coals+giant":1.67,"coals+graves":2.11,"keg+phoenix":.63,"keg+snowball":.74,"keg+winter":1.35,"keg+snare":.79,"keg+wyrm":1.69,"phoenix+snowball":2.25,"phoenix+winter":.72,"phoenix+plague":1.48,"phoenix+storm":1.41,"phoenix+puppet":.54,"sunfall+winter":.57,"sunfall+volcano":.78,"hail+keg":.67,"hail+snowball":.79,"hail+winter":.75,"hail+pinball":1.45,"hail+hook":1.62,"hail+reaper":2.38,"hail+wyrm":.8,"hail+statue":.53,"hail+storm":.61,"snowball+sunfall":.64,"snowball+tether":.37,"snowball+storm":1.5,"skate+sunfall":.77,"skate+snare":1.26,"skate+storm":.29,"bell+phoenix":.51,"bell+echo":.58,"bell+constellation":1.24,"bell+doll":.35,"bell+plague":.49,"bell+giant":.76,"winter+wyrm":1.28,"darts+wheel":.23,"darts+sunfall":.8,"darts+snowball":.67,"darts+winter":.49,"darts+raven":.3,"darts+hook":.42,"darts+reaper":.34,"darts+wyrm":.63,"darts+storm":.24,"darts+mirror":1.39,"darts+puppet":1.23,"tether+wheel":3,"echo+hail":1.83,"echo+tether":.6,"echo+raven":3.4,"echo+hammer":.77,"echo+icicles":.74,"echo+graves":2.09,"pinball+sunfall":.48,"pinball+skate":2.72,"pinball+tether":3,"pinball+plague":1.28,"pinball+storm":.18,"constellation+wheel":.7,"constellation+sunfall":.76,"constellation+snowball":1.43,"constellation+winter":2.04,"constellation+tether":1.86,"constellation+pinball":1.92,"constellation+plague":1.32,"constellation+hammer":2.11,"constellation+snare":1.46,"constellation+crystal":.8,"constellation+lake":2.68,"constellation+maw":1.48,"raven+sunfall":.52,"raven+skate":1.26,"raven+tether":.56,"raven+wyrm":1.47,"raven+storm":.28,"doll+keg":1.6,"doll+phoenix":1.91,"doll+skate":.57,"doll+tether":1.84,"doll+pinball":1.28,"doll+reaper":3,"doll+snare":.78,"doll+statue":1.95,"doll+storm":.3,"doll+eyes":.73,"doll+mirror":2.04,"doll+puppet":.78,"hook+pinball":.7,"hook+plague":1.64,"hook+snare":.44,"hook+wyrm":.8,"hook+storm":.66,"hook+mirror":.72,"hook+maw":1.28,"plague+sunfall":.79,"plague+skate":.67,"plague+reaper":2.66,"plague+statue":1.48,"reaper+wheel":3.97,"reaper+snare":.71,"reaper+wyrm":.72,"reaper+storm":4.81,"hammer+phoenix":.8,"hammer+snowball":.69,"hammer+pinball":1.35,"hammer+lake":1.38,"curtain+skate":.64,"curtain+darts":.71,"curtain+raven":1.93,"curtain+hook":.74,"curtain+snare":1.82,"curtain+statue":1.64,"curtain+storm":.34,"curtain+eyes":1.72,"snare+wheel":.43,"snare+tether":1.94,"snare+wyrm":1.26,"snare+storm":.22,"volcano+winter":1.5,"icicles+pinball":1.37,"crystal+keg":.73,"crystal+phoenix":1.28,"crystal+hail":.69,"crystal+darts":.55,"crystal+echo":.66,"crystal+hook":.77,"crystal+curtain":.79,"crystal+volcano":.76,"crystal+icicles":.81,"crystal+silver":.8,"crystal+giant":.79,"crystal+graves":.6,"statue+sunfall":.55,"statue+tether":2.22,"lake+sunfall":.59,"lake+tether":1.71,"lake+silver":.77,"storm+wheel":1.49,"storm+winter":.44,"silver+wheel":.61,"silver+snowball":.76,"silver+winter":1.31,"silver+storm":.65,"eyes+sunfall":.82,"eyes+pinball":1.35,"eyes+reaper":1.28,"eyes+statue":1.61,"eyes+storm":.47,"eyes+giant":1.47,"eyes+graves":1.24,"giant+sunfall":1.31,"giant+snare":.78,"giant+wyrm":.8,"clock+wheel":1.34,"clock+sunfall":.81,"clock+tether":1.47,"clock+pinball":1.46,"clock+raven":.6,"clock+curtain":1.5,"clock+icicles":1.51,"clock+statue":1.38,"clock+mirror":1.51,"mirror+wheel":.28,"mirror+sunfall":.75,"mirror+tether":1.45,"mirror+raven":1.88,"mirror+reaper":.74,"graves+keg":.8,"graves+phoenix":.79,"graves+hail":1.48,"graves+skate":1.58,"graves+tether":2.04,"graves+raven":.71,"graves+hammer":1.34,"graves+icicles":1.69,"graves+lake":1.3,"graves+silver":2.23,"graves+puppet":1.46,"puppet+raven":1.25,"puppet+storm":.48,"bones+sunfall":.66,"bones+tether":1.57,"bones+pinball":1.27,"bones+raven":.36,"bones+reaper":.8,"bones+storm":.68,"blacksun+phoenix":1.35,"blacksun+hail":1.62,"blacksun+darts":.52,"blacksun+constellation":1.34,"blacksun+plague":1.49,"blacksun+snare":.65,"blacksun+mirror":.6,"blacksun+puppet":1.29,"maw+pinball":1.23,"maw+wyrm":1.23,"maw+storm":.69,"coals+wheel":.56,"coals+tether":2.31,"coals+pinball":2.05,"coals+raven":1.42,"coals+hook":1.68,"coals+reaper":2.04,"coals+curtain":1.27,"coals+icicles":1.93,"coals+statue":1.45,"coals+storm":.34,"coals+eyes":1.27,"coals+mirror":1.55,"coals+puppet":1.53,"keg+sunfall":.53,"keg+tether":1.35,"keg+reaper":.75,"keg+storm":.42,"keg+mirror":.69,"phoenix+sunfall":.39,"phoenix+skate":.59,"phoenix+tether":.79,"phoenix+reaper":2.27,"phoenix+silver":.72,"sunfall+wheel":.44,"sunfall+tether":1.72,"sunfall+wyrm":.75,"hail+wheel":.64,"hail+sunfall":.56,"hail+skate":.77,"hail+tether":1.64,"hail+plague":1.5,"hail+hammer":1.23,"hail+silver":1.75,"snowball+wheel":1.46,"snowball+winter":.81,"skate+wheel":1.48,"skate+snowball":.74,"skate+statue":1.82,"bell+coals":1.32,"bell+sunfall":.54,"bell+snowball":.58,"bell+winter":.66,"bell+pinball":.69,"bell+raven":1.65,"bell+icicles":1.25,"bell+statue":1.37,"bell+storm":.45,"bell+clock":1.46,"bell+graves":1.32,"darts+phoenix":.29,"darts+hail":.32,"darts+tether":.34,"darts+pinball":.28,"darts+doll":.31,"darts+plague":.33,"darts+hammer":.64,"darts+volcano":.71,"darts+giant":1.99,"tether+winter":2.78,"tether+wyrm":3,"echo+sunfall":.73,"echo+snowball":.27,"echo+statue":1.24,"echo+storm":.8,"echo+eyes":1.27,"echo+mirror":1.43,"pinball+wheel":.77,"pinball+snowball":1.27,"pinball+winter":1.29,"pinball+raven":2.05,"pinball+volcano":1.25,"pinball+statue":1.74,"constellation+phoenix":1.42,"constellation+hail":.76,"constellation+skate":1.7,"constellation+raven":1.58,"constellation+reaper":1.29,"constellation+curtain":1.89,"constellation+volcano":1.46,"constellation+icicles":2.47,"constellation+statue":1.41,"constellation+storm":.29,"constellation+mirror":1.53,"constellation+puppet":1.46,"raven+wheel":.28,"raven+snowball":1.47,"raven+reaper":1.86,"raven+statue":.53,"raven+silver":2.1,"doll+wheel":2.09,"doll+sunfall":.48,"doll+snowball":2.02,"doll+raven":.27,"doll+plague":1.79,"doll+hammer":.8,"doll+icicles":.62,"doll+graves":.6,"hook+wheel":3.55,"hook+sunfall":.45,"hook+skate":1.72,"hook+tether":1.65,"hook+icicles":.76,"hook+lake":.82,"plague+wheel":2.13,"plague+snowball":1.3,"plague+winter":1.23,"plague+raven":1.88,"plague+snare":.81,"plague+wyrm":1.25,"reaper+sunfall":.68,"reaper+tether":5.04,"reaper+statue":1.89,"reaper+silver":1.58,"hammer+wheel":1.5,"hammer+sunfall":.79,"hammer+tether":1.36,"hammer+raven":1.83,"hammer+snare":1.5,"hammer+wyrm":1.27,"hammer+statue":1.98,"hammer+storm":.51,"hammer+mirror":1.3,"curtain+snowball":.65,"curtain+tether":1.48,"curtain+doll":.76,"curtain+lake":1.33,"curtain+giant":.73,"snare+sunfall":.69,"snare+statue":.79,"volcano+wheel":1.84,"volcano+wyrm":1.75,"icicles+wheel":.69,"icicles+sunfall":.48,"icicles+tether":3,"icicles+raven":2.03,"icicles+statue":1.44,"icicles+storm":.41,"icicles+mirror":.79,"crystal+sunfall":.54,"crystal+snowball":1.25,"crystal+winter":.81,"crystal+tether":1.54,"crystal+snare":.78,"crystal+wyrm":1.65,"crystal+statue":.81,"crystal+storm":1.24,"crystal+eyes":.74,"crystal+mirror":.53,"statue+storm":.62,"lake+pinball":1.64,"lake+snare":1.44,"lake+wyrm":1.29,"lake+storm":.47,"storm+sunfall":.55,"storm+tether":3.42,"silver+sunfall":.61,"silver+tether":1.79,"eyes+keg":.75,"eyes+hail":1.48,"eyes+skate":1.7,"eyes+tether":3,"eyes+raven":1.49,"eyes+hammer":1.72,"eyes+icicles":1.63,"eyes+lake":1.44,"giant+keg":.7,"giant+hail":1.72,"giant+raven":2.71,"giant+hammer":.75,"giant+volcano":.8,"giant+graves":2.07,"clock+phoenix":.75,"clock+hail":.68,"clock+skate":1.75,"clock+darts":.71,"clock+echo":.47,"clock+doll":.81,"clock+hammer":1.51,"clock+snare":1.25,"clock+lake":1.63,"clock+silver":.81,"mirror+phoenix":.67,"mirror+snowball":.57,"mirror+pinball":1.52,"mirror+plague":.71,"mirror+snare":.7,"mirror+storm":.58,"graves+wheel":1.65,"graves+winter":.8,"graves+pinball":1.81,"graves+hook":1.4,"graves+statue":1.39,"graves+storm":.35,"graves+mirror":2,"puppet+sunfall":.58,"puppet+tether":2.4,"bones+phoenix":.67,"bones+hail":.5,"bones+wyrm":1.58,"bones+lake":1.27,"blacksun+coals":1.68,"blacksun+sunfall":.54,"blacksun+winter":.49,"blacksun+tether":3,"blacksun+pinball":.5,"blacksun+reaper":4.11,"blacksun+volcano":1.33,"blacksun+icicles":.69,"blacksun+storm":.47,"blacksun+clock":1.22,"blacksun+graves":1.6,"maw+wheel":1.3,"maw+sunfall":.71,"maw+raven":1.81,"maw+silver":1.23};

/* ---------- All pairs exist, but nothing lists them ---------- */
const FUIDS = [];
for (const a in SPELLS)
  for (const b in SPELLS)
    if (a < b) {
      const id = a + "+" + b;
      FUIDS.push(id);
      let z;
      Object.defineProperty(SPELLS, id, { get: () => (z ??= fuDef(id)), enumerable: false, configurable: true });
    }

/* ---------- Fusing ---------- */
const fuPairs = () => {
    const L = slots().filter((k) => !SPELLS[k].fu);
    return L.flatMap((a, i) => L.slice(i + 1).map((b) => fuId(a, b)));
  },
  FUPTS = 3, // what you get for leaving the altar alone
  fuDue = (w) => fuOpen() && !run.trl && !run.bs && (run.inf ? run.st > 18 && run.st % 10 == 9 : run.loop > 0 || w > 3) && fuPairs().length > 0;
AFTER.push(() => {
  const s = run.st % 5;
  return !run.inf && (s == 3 || (!s && !run.fuo)) && fuDue(run.w) && "fuse"; // before the boss, or early on for a run that starts here
});
function fuDo(id) {
  const old = run.off || 0,
    g0 = paid() + old,
    F = SPELLS[id].fu,
    p = {};
  for (const k of F) p[k] = { l: [...padL(run.wep[k], k)], m: run.wep[k].m || 0 };
  // it takes the place of the first of the two, so what you started with stays in front
  const wep = {};
  for (const k in run.wep)
    if (!F.includes(k)) wep[k] = run.wep[k];
    else if (!wep[id]) wep[id] = { l: [0, 0, 0, 0], m: 0, p };
  run.wep = wep;
  if (run.kit) run.kit = run.kit.filter((k) => !F.includes(k));
  if (F.includes(run.wz2)) run.wz2 = null;
  run.off = 0;
  if (old) run.off = Math.round((old * paid()) / (g0 || 1)); // what relics saved you on the two is gone with their prices
  relIndex();
  calc();
  (S.fus ??= {})[id] = (S.fus[id] || 0) + 1;
  run.hp = Math.min(run.hp, maxHp());
}
let fuSel = [];
STEPS.fuse = () => {
  if (!fuPairs().length) return next();
  mode = "menu";
  ui();
  run.fuo = 1;
  run.todo.unshift("fuse"); // closing the game here brings you back to the altar
  keep(1);
  run.todo.shift();
  fuSel = [];
  sfx("portal");
  fuDraw();
};
function fuTake(o) {
  menu = null;
  if (o.walk) {
    run.pts += FUPTS;
    S.fuse = 1;
    keep(1);
    sfx("buy");
    return next();
  }
  const fresh = !S.fus?.[o.fuse];
  fuDo(o.fuse);
  S.fuse = 1;
  keep(1);
  fuDone(o.fuse, fresh);
}
const fuWhat = (id) => {
  const z = SPELLS[id];
  return `<h3>${z.n}</h3><p>${z.t}</p>${z.x ? `<p class="fux">${bare(I.star, 14)}${z.x}.</p>` : ""}`;
};
function fuDraw() {
  const L = slots().filter((k) => !SPELLS[k].fu),
    id = fuSel.length > 1 && fuId(...fuSel),
    left = id ? fuSel.reduce((a, k) => a + SPELLS[k].tree.length * 5 - run.wep[k].l.reduce((x, y) => x + y, 0), 0) : 0,
    sock = (i) => (fuSel[i] ? `<button data-f="${fuSel[i]}" class="on" aria-label="${SPELLS[fuSel[i]].n}, take it back">${ico(SPELLS[fuSel[i]])}</button>` : `<i></i>`);
  show(
    `<h2>Fusion altar</h2><p class="lead">Two of your spells become one that does both.</p><div class="fual ${id ? "full" : ""}">${sock(0)}<span></span>${sock(1)}</div><div class="fup" ${id ? `style="--c:${SPELLS[id].c}"` : ""}>${
      id
        ? `${ico(SPELLS[id])}<div>${fuWhat(id)}<p class="ful">Keeps all upgrades. ${left ? "The " + left + " steps not learned yet are lost." : ""}</p></div>`
        : `<div><p>${fuSel.length ? "Now pick the second one. A star marks a pair with a gift of its own." : S.fuse ? "Pick two. What they have learned stays, the rest of their trees is lost." : "Pick two. One of them flies, the other happens wherever it bounces or hits. What they have learned stays, the rest of their trees is lost."}</p></div>`
    }</div><div class="futs">${L.map((k) => {
      const on = fuSel.includes(k),
        n = run.wep[k].l.reduce((a, b) => a + b, 0);
      return `<button data-f="${k}" class="${on ? "on" : ""}">${ico(SPELLS[k])}<b>${SPELLS[k].n}</b><small>${plural(n, "upgrade")}</small>${!on && fuSel.length == 1 && FUX[fuId(k, fuSel[0])] ? `<u>${bare(I.star, 15)}</u>` : ""}</button>`;
    }).join("")}</div><div class="stk"><button class="alt" data-w>Take ${FUPTS} points instead</button><button class="go ${id ? "" : "off"}" data-go_ ${id ? "" : 'aria-disabled="true"'}>Fuse</button></div>`,
    "fus",
  );
  menu = { op: [...fuPairs().map((q) => ({ fuse: q })), { walk: 1 }], cb: fuTake };
  $("ov").onclick = (e) => {
    const k = e.target.closest("[data-f]")?.dataset.f;
    if (k) {
      fuSel = fuSel.includes(k) ? fuSel.filter((q) => q != k) : [...fuSel.slice(0, 1), k];
      sfx(fuSel.length > 1 ? "rune" : "tap");
      const y = $("ov").scrollTop;
      fuDraw();
      $("ov").scrollTop = y;
    } else if (e.target.closest("[data-w]")) fuTake({ walk: 1 });
    else if (e.target.closest("[data-go_]")) id ? fuTake({ fuse: id }) : sfx("no");
  };
}
// the moment itself: the two fall into each other, a flash, and the new spell stands there
function fuDone(id, fresh) {
  const [a, b] = SPELLS[id].fu;
  show(
    `<div class="fumo" style="--a:${SPELLS[a].col};--b:${SPELLS[b].col}"><i class="ra"></i><i class="fl"></i><span class="l">${ico(SPELLS[a])}</span><span class="r">${ico(SPELLS[b])}</span><span class="n">${ico(SPELLS[id])}</span></div><div class="fun"><small>${fresh ? "New fusion, " + Object.keys(S.fus).length + " of " + FUIDS.length + " found" : "Fused"}</small>${fuWhat(id)}<p class="ful">It has a new tree in Skills, and your next new spell is cheaper.</p></div><div class="stk"><button class="go" data-c="0">Go on</button></div>`,
    "fus fud",
  );
  sfx("beam");
  if (!calm) setTimeout(() => (sfx("boom_big"), sfx("rank")), 620);
  pick([1], () => next());
}

/* ---------- The book of fusions ---------- */
const fuFound = () => Object.keys(S.fus || {}).filter((k) => FUIDS.includes(k)),
  fuBookBtn = () =>
    fuOpen()
      ? `<button class="fubk" data-fub>${fuIco(SPELLS[fuFound().pop() || "coals+keg"])}<span><b>Fusions</b>${fuFound().length} of ${FUIDS.length} found</span></button>`
      : `<div class="fubk lk"><svg viewBox="0 0 58 58" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${SPELLS["coals+keg"].i}"/></svg><span><b>Fusions</b>Reach ${WORLDS[4].n} to join two spells into one</span></div>`;
function fuBook(k, id) {
  const all = Object.keys(SPELLS),
    F = S.fus || {},
    has = (q) => FUIDS.filter((z) => F[z] && z.split("+").includes(q)).length;
  k ??= all.find(has) || S.st;
  const y = $("ov").querySelector(".fudk")?.scrollLeft || 0,
    y1 = $("ov").querySelector(".fudk") ? $("ov").scrollTop : 0,
    L = all.filter((q) => q != k).map((q) => fuId(k, q)),
    z = id && SPELLS[id];
  show(
    `${mHead("Fusions", `<b>${fuFound().length} of ${FUIDS.length}</b>`)}<div class="dock fudk">${all
      .map((q) => `<button data-s="${q}" class="${q == k ? "cur" : ""}" aria-label="${SPELLS[q].n}">${ico(SPELLS[q])}${has(q) ? `<i>${has(q)}</i>` : ""}</button>`)
      .join("")}</div><div class="fup" style="--c:${z ? z.c : SPELLS[k].c}">${
      z
        ? F[id]
          ? `${ico(z)}<div>${fuWhat(id)}</div>`
          : `<div><h3>Not found yet</h3><p>${SPELLS[id.split("+")[0]].n} with ${SPELLS[id.split("+")[1]].n}.${z.x ? " This pair has a gift of its own." : ""}</p></div>`
        : `<div><h3>${SPELLS[k].n}</h3><p>${has(k) ? "Found " + has(k) + " of " + L.length + " pairs." : "Fuse it at an altar, from world 5 on."} A star marks a pair with a gift of its own.</p></div>`
    }</div><div class="fugr">${L.map((q) => {
      const o = q.split("+").find((x) => x != k);
      return `<button data-p="${q}" class="${F[q] ? "" : "un"} ${q == id ? "cur" : ""}" aria-label="${F[q] ? SPELLS[q].n : "Not found, with " + SPELLS[o].n}">${F[q] ? fuIco(SPELLS[q]) : `<svg viewBox="0 0 58 58" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${SPELLS[q].i}"/></svg>`}<small>${F[q] ? SPELLS[q].n : "?"}</small>${FUX[q] ? `<u>${bare(I.star, 12)}</u>` : ""}</button>`;
    }).join("")}</div><div class="stk"><button class="alt" data-x>Back</button></div>`,
    "tight sk",
  );
  $("ov").querySelector(".fudk").scrollLeft = y;
  $("ov").scrollTop = y1;
  $("ov").onclick = (e) => {
    const s = e.target.closest("[data-s]")?.dataset.s,
      p = e.target.closest("[data-p]")?.dataset.p;
    if (s) fuBook(s);
    else if (p) fuBook(k, p);
    else if (e.target.closest("[data-x]")) book();
  };
}
