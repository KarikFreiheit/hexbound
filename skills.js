/* Hexbound: the in-run skill tree, class powers and reactions.
   Prices are in COST (data.js) and climb as you go; costOf() is the only place that reads them.
   Every upgrade on a spell, dear or cheap, counts 1 toward its class (CP), which unlocks powers.
   Loaded before game.js, so only functions and constants here. */

/* ---------- Class powers and reactions in a fight ---------- */
const pairOf = (a, b) => REACT[[a, b].sort().join("+")];
// what a reaction does on top of its bonus damage; e may already be dead
function reactFx(r, e, d, k) {
  if ((cs.rx = (cs.rx || 0) + 1) > 20) return;
  const L = (n, far) =>
      foes
        .filter((f) => f != e && !f.dead && hyp(f.x - e.x, f.y - e.y) < far)
        .sort((a, b) => hyp(a.x - e.x, a.y - e.y) - hyp(b.x - e.x, b.y - e.y))
        .slice(0, n),
    hit = (f, v) => hurt(f, v, { area: 1, c: r.c });
  if (r.n == "Steam") {
    ring(e.x, e.y, 76, r.c, 1);
    for (const f of L(4, 80)) hit(f, d * 0.25);
  }
  if (r.n == "Flashfire")
    for (const f of [e, ...L(1, 150)])
      if (!f.dead) {
        ignite(f, d * 0.3, k);
      }
  if (r.n == "Hellfire" && !e.dead) hit(e, e.mx * (e.k == "boss" ? 0.005 : 0.03));
  if (r.n == "Shatter")
    for (const f of L(2, 420)) {
      const a = Math.atan2(f.y - e.y, f.x - e.x);
      shot(k, a, d * 0.3, { x: e.x, y: e.y, sub: "icicle", max: 1, pc: 0, seen: [e.id] });
    }
  if (r.n == "Black ice" && R() < 0.2) freeze(e);
  if (r.n == "Rift") bolt(e.x, e.y, 2, d * 0.25, 170, e);
}
// powers that feed on kills. w: the working stats of the spell that did it, if any
function classKill(e, w) {
  if (mast("flame", 2) && w.cl == "flame") {
    cs.inf = (cs.inf || 0) + 1;
    if (cs.inf == 25) say("Inferno", GX, K - 84, "#ff9a3c", 28, 1.2);
  }
  if (mast("shadow", 2) && (cs.sh3 = (cs.sh3 || 0) + 1) % 4 == 0 && cs.sh3 <= 24) {
    const k = slots().find((q) => SPELLS[q].cl == "shadow"),
      t = nearest(e.x, e.y, e, 700);
    if (k && t)
      shot(k, Math.atan2(t.y - e.y, t.x - e.x), power(k) * 0.4, { x: e.x, y: e.y, sub: "soul", max: 6, pc: 0, seen: [e.id] });
  }
}

/* ---------- Spending points ---------- */
// a purchase is {k: spell} plus one of {b: branch, t: step, default the next one}, {m: 1} Empower, {learn: 1}
function costOf(o) {
  return rbPrice(o, cost0(o)); // relics may make it cheaper
}
function cost0(o) {
  if (o.learn) return COST.learn(slots().filter((k) => !isStart(k)).length);
  if (o.m) return COST.more(run.wep[o.k].m || 0);
  return COST.node[(o.t || run.wep[o.k].l[o.b] + 1) - 1];
}
// all points paid so far
function paid() {
  const sum = (n, f) => Array.from({ length: n }, (_, i) => f(i)).reduce((a, b) => a + b, 0);
  return Math.max(0, slots().reduce(
    (a, k) => a + sum(run.wep[k].m || 0, COST.more) + run.wep[k].l.reduce((q, l) => q + sum(l, (i) => COST.node[i]), 0),
    sum(slots().filter((k) => !isStart(k)).length, COST.learn) - (run.off || 0), // off: what relics saved you
  ));
}
// everything there is to buy next, with its price; buys() is what you can pay for right now
function wants() {
  const out = [];
  for (const k of slots()) {
    run.wep[k].l.forEach((l, b) => {
      if (l < 5 && SPELLS[k].tree[b]) out.push({ k, b });
    });
    out.push({ k, m: 1 });
  }
  if (!wzFull()) for (const k in SPELLS) if (known(k) && !hasSp(k)) out.push({ k, learn: 1 });
  for (const o of out) o.c = costOf(o);
  return out;
}
const canPay = () => run.pts + moda("debt"),
  buys = () => (canPay() < 1 ? [] : wants().filter((o) => o.c <= canPay())),
  short = (o) => Math.max(0, costOf(o) - canPay()); // points missing
function buy(o) {
  const w = run.wep[o.k],
    c0 = cost0(o),
    c = costOf(o);
  run.pts -= c;
  if (c != c0) run.off = (run.off || 0) + c0 - c;
  if (o.learn) learn(o.k);
  else if (o.m) w.m = (w.m || 0) + 1;
  else w.l[o.b]++;
  calc();
  rsOn("bought", o, c, c0);
}
// the head start for runs that begin in a later world, and the bots: the same plan as "Spend it for me"
function autoSpend() {
  for (let g = 0, o; g < 400 && (o = bestBuy()) && !short(o); g++) buy(o);
}
const reaches = (c) => MAST.indexOf(CP[c] + 1); // which class power 1 more upgrade would unlock, or -1
// "Spend it for me": one branch at a time, a new spell now and then. What it wants may still be too dear: then it saves
function bestBuy() {
  const own = slots(),
    all = own.reduce((a, k) => a + cost1(k), 0),
    cls = own.map((k) => SPELLS[k].cl);
  let b = null,
    bs = -99;
  run.nz ??= R(); // breaks ties the same way all run, so it does not change its mind while saving
  wants().forEach((o, i) => {
    const c = SPELLS[o.k].cl;
    let s = ((run.nz * 997 * (i + 1)) % 1) * 0.5 + (reaches(c) >= 0 && o.c <= 3 ? 3 : 0);
    if (o.learn) s += own.length < 5 && all >= own.length * 4 ? 6 + (cls.includes(c) ? 1 : 0) + (SPELLS[o.k].tier || 0) * 0.5 : -9;
    else if (o.m) s += 1 - o.c * 0.05;
    else
      s += 2 + run.wep[o.k].l[o.b] * 0.9 + cost1(o.k) * 0.08;
    if (s > bs) ((bs = s), (b = o));
  });
  return b;
}
function isStart(k) {
  return !!SPELLS[k].fu || k == slots()[0] || k == run.wz2 || run.kit?.includes(k) || (k == TOPUP && run.wep[TOPUP]?.few) || !!run.wep[k]?.gift; // gift: taught on the road
}
function resetTree() {
  const p = paid(),
    S0 = slots()[0],
    few = run.wep[TOPUP]?.few,
    gifts = slots().filter((k) => run.wep[k].gift),
    fus = slots().filter((k) => SPELLS[k].fu).map((k) => [k, run.wep[k].p]); // what is fused stays fused
  run.wep = {};
  if (!SPELLS[S0].fu) learn(S0);
  for (const [k, p] of fus) run.wep[k] = { l: [0, 0, 0, 0], m: 0, p };
  calc();
  if (few && S0 != TOPUP && !hasSp(TOPUP)) {
    learn(TOPUP);
    run.wep[TOPUP].few = few;
  }
  for (const k of run.kit || []) learn(k); // spells a trial gave you
  if (run.wz2) learn(run.wz2);
  for (const k of gifts) if (!SPELLS[k].fu) (learn(k), (run.wep[k].gift = 1));
  run.pts += p;
  run.off = 0;
  calc();
}

/* ---------- Before and after: buy it on a copy, compare the working stats ---------- */
const p0 = (v) => Math.round(v * 100) + "%",
  SHOWN = [
    // [what players call it, how to read it off spell k with stats w, how to write it]
    ["Shots", (w) => Math.max(0, w.cnt), String],
    ["Damage", (w, k) => power(k), (v) => fmt(v)],
    ["Bounces", (w) => w.max, String],
    ["Crit chance", (w) => Math.min(1, run.s.crit + w.cr), p0],
    ["Crit damage", (w) => run.s.critx + w.cx, (v) => "x" + +v.toFixed(1)],
    ["Damage per bounce", (w) => TUNE.bank + w.bank, (v) => "+" + p0(v)],
    ["Fires twice", (w) => w.twice, p0],
    ["Blast size", (w) => w.boom, (v) => Math.round(v) + ""],
    ["Blast damage", (w, k) => w.bm && power(k) * w.bm, (v) => fmt(v)],
    ["Burn", (w) => w.burn, p0],
    ["Freeze chance", (w) => Math.min(1, w.frz || 0), p0],
    ["Lightning jumps", (w) => w.chain, String],
    ["Lightning reach", (w) => w.chain && w.rng, (v) => Math.round(v) + ""],
    ["Lightning damage", (w, k) => w.chain && power(k) * w.chm, (v) => fmt(v)],
    ["Passes through", (w) => (w.prc < 90 ? w.prc : 0), String],
    ["Size", (w) => w.size, (v) => "x" + +v.toFixed(1)],
    ["Kills under", (w) => w.exec, p0],
    ["Extra damage taken", (w) => ["cold", "mark"].reduce((a, q) => a + (w[q] || 0), 0), (v) => "+" + p0(v)],
    ["Shove chance", (w) => Math.min(1, w.kn || 0), p0],
    ["Returns", (w) => w.ret, String],
    ["Poison per hit", (w) => w.psn, String],
    ["Poison damage", (w, k) => w.psn && power(k) * w.psm, (v) => fmt(v)],
    ...SPELL_SHOW, // what the spells add themselves
  ];
const readStats = (k) =>
  SHOWN.map((q) => {
    const v = q[1](WS[k], k);
    return v ? q[2](v) : "0";
  });
// [[label, before, after], ...]
function preview(o) {
  if (o.learn) return [];
  const w = run.wep[o.k],
    m = w.m,
    l = [...w.l],
    A = readStats(o.k);
  if (o.m) w.m = (m || 0) + 1;
  else w.l[o.b]++;
  calc();
  const B = readStats(o.k);
  w.m = m;
  w.l = l;
  calc();
  return SHOWN.map((q, i) => [q[0], A[i], B[i]]).filter((q) => q[1] != q[2]);
}

/* ---------- The tree picture: root at the bottom, three or four branches, light on what you own ----------
   Coordinates are percent of the box, so one drawing fits every phone. l: levels owned, or null for a preview. */
const NODEI = [
  // the first stat found in a node decides its picture
  ["split", I.fork],
  ["cnt", I.orbs],
  ["burn", I.flame],
  ["boom bm", I.sun],
  ["frz cold", I.ice],
  ["chain rng chm", I.bolt],
  ["exec", I.skull],
  ["ret refund twice", I.loop],
  ["home cr cx", I.eye],
  ["bnc bank", I.zig],
  ["prc", I.line],
  ["kn", I.swirl],
  ["psn psm corr", I.drop],
  ["weak", I.shield],
  ["mark", I.ring],
  ["mul kgrow stack wound vfrz", I.arrow],
].flatMap(([q, i]) => q.split(" ").map((s) => [s, i]));
const nodeIcon = (o, k) => NODE_ICON[k][Object.keys(o).find((q) => NODE_ICON[k][q])] || NODEI.find((q) => o[q[0]])?.[1] || I.star,
  bare = (i, n = 24) => `<svg viewBox="0 0 58 58" width="${n}" height="${n}" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="${i}"/></svg>`,
  STAR = bare(I.star, 13); // stands for "points" wherever a price is printed
const TXS = { 3: [17, 50, 83], 4: [11, 36.5, 62, 86.5] },
  txOf = (k) => TXS[SPELLS[k].tree.length] || TXS[4],
  TY = (t) => (t ? 86 - t * 14.5 : 90);
function treeHTML(k, l, sel, fx) {
  const s = SPELLS[k],
    TX = txOf(k),
    seg = (b, t) =>
      t == 1
        ? `M50 ${TY(0)}C50 78 ${TX[b]} 85 ${TX[b]} ${TY(1)}`
        : `M${TX[b]} ${TY(t - 1)}V${TY(t)}`;
  let dim = "",
    lit = "",
    nx = "",
    N = "";
  s.tree.forEach((br, b) => {
    N += `<h4 style="left:${TX[b]}%">${br[0]}</h4>`;
    for (let t = 1; t < 6; t++) {
      const on = l && l[b] >= t,
        next = l && t == l[b] + 1,
        c = l && costOf({ k, b, t }),
        can = next && canPay() >= c,
        hot = fx && fx.some((f) => f.b == b && f.t == t);
      if (on) lit += `<path class="${hot ? "draw" : ""}" d="${seg(b, t)}"/>`;
      else if (can) nx += `<path d="${seg(b, t)}"/>`;
      dim += `<path d="${seg(b, t)}"/>`;
      N += `<button data-n="${b},${t}" class="${on ? "on" : next ? "next" : ""} ${can ? "can" : ""} ${t == 5 ? "fin" : ""} ${sel && sel[0] == b && sel[1] == t ? "cur" : ""} ${hot ? "pop" : ""}" style="left:${TX[b]}%;top:${TY(t)}%" aria-label="${br[t][0]}${on ? ", owned" : l ? ", " + plural(c, "point") : ""}"><i>${bare(nodeIcon(br[t][2], k), t == 5 ? 26 : 22)}</i>${next ? `<u>${STAR}${c}</u>` : ""}</button>`;
    }
  });
  return `<div class="stree n${s.tree.length}" style="--c:${s.c};--l:${s.col}"><svg class="wire" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><g class="dim0">${dim}</g><g class="nx">${nx}</g><g class="glow">${lit}</g><g class="lit">${lit}</g><g class="flow">${lit}</g></svg>${N}<button data-root class="root ${l && !short({ k, m: 1 }) ? "can" : ""} ${sel == "root" ? "cur" : ""} ${fx && fx.some((f) => f.root) ? "pop" : ""}" style="left:50%;top:${TY(0)}%" aria-label="${s.n}"><i>${bare(s.i, 30)}</i>${l ? `<u>${STAR}${costOf({ k, m: 1 })}</u>` : ""}</button></div>`;
}

/* ---------- The screen ---------- */
const byClass = (c) =>
    Object.keys(SPELLS)
      .filter((k) => SPELLS[k].cl == c && !k.includes("+")) // a+b is a fusion
      .sort((a, b) => (SPELLS[a].tier || 0) - (SPELLS[b].tier || 0)),
  nextPower = (c) => MAST.findIndex((m) => CP[c] < m), // -1 when all three are yours
  // something you can pay for here finishes a branch or unlocks a class power
  special = (k) => buys().some((o) => o.k == k && (reaches(SPELLS[k].cl) >= 0 || run.wep[k].l[o.b] == 4));
// sk remembers where you were: v is "tree" or "new", sel is [branch, node], "root" or {p: power}
let sk = {};
function skills() {
  if (mode != "aim" && mode != "enter") return;
  pm = mode;
  mode = "menu";
  drag = null;
  ui();
  if (!run.wep[sk.k]) goSk(slots()[0]);
  else if (Array.isArray(sk.sel)) goNext(sk.sel[0]);
  sk.v = "tree";
  sk.sure = sk.msg = 0;
  skDraw();
}
function goNext(b) {
  const l = run.wep[sk.k].l;
  if (!(l[b] < 5)) b = l.findIndex((n, i) => n < 5 && SPELLS[sk.k].tree[i]);
  sk.sel = b < 0 ? "root" : [b, l[b] + 1];
}
function goSk(k) {
  sk.k = k;
  sk.v = "tree";
  goNext(0);
}
function goNew() {
  sk.v = "new";
  sk.nc = null;
  if (!sk.nk || run.wep[sk.nk]) {
    const L = Object.keys(SPELLS)
      .filter((k) => !hasSp(k) && !k.includes("+"))
      .sort((a, b) => !known(a) - !known(b) || price(a) - price(b));
    sk.nk = L[0] || slots()[0];
  }
}
const chipsOf = (L) => L.slice(0, 2).map(([n, a, b]) => `<span>${n} <s>${a}</s> <b>${b}</b></span>`).join("");
// the panel under the tree: what is selected, what it does, one button
const panel = (c, i, name, tag, text, chips, btn) =>
  `<div class="sdet" style="--c:${c}">${ico({ c, i })}<div><h3>${name}${tag ? ` <em>${tag}</em>` : ""}</h3><p>${text}</p>${chips ? `<p class="chp">${chips}</p>` : ""}</div>${btn || ""}</div>`;
const act = (a, l, small, off, cls = "") =>
  `<button class="act ${off ? "off" : ""} ${cls}" ${off ? "aria-disabled=true" : ""} data-${a}><b>${l}</b>${small ? `<small>${small}</small>` : ""}</button>`;
// a button with a price: says how many points are missing when it is too dear
const pay = (a, l, o) => (short(o) ? act(a, "Need " + short(o), "more " + (short(o) > 1 ? "points" : "point"), 1) : act(a, l, plural(costOf(o), "point")));
const tagOf = (o) => `<span class="cost">${STAR}${costOf(o)}</span>`;
const powerChip = (c) => {
  const i = reaches(c);
  return i < 0 ? "" : `<span class="gold">Unlocks ${CLASSES[c].m[i][0]}</span>`;
};
const spendChips = (o) => {
  const g = powerChip(SPELLS[o.k].cl);
  return g + chipsOf(preview(o).slice(0, g ? 1 : 2));
};
function treePanel() {
  const { k, sel } = sk,
    s = SPELLS[k],
    w = run.wep[k],
    c = s.cl;
  if (sk.msg) return panel(CLASSES[c].c, I.star, sk.mt, "", sk.msg, "", "");
  if (sel.p != null) {
    const m = CLASSES[c].m[sel.p],
      left = MAST[sel.p] - CP[c],
      mix = Object.keys(CLASSES).filter((q) => q != c && CP[q]);
    return panel(
      CLASSES[c].c,
      m[2],
      m[0],
      left > 0 ? `${left} more ${CLASSES[c].n.toLowerCase()} upgrade${left > 1 ? "s" : ""}` : "Yours",
      m[1] + ".",
      mix.map((q) => `<span>With ${CLASSES[q].n}: ${pairOf(c, q).n}</span>`).slice(0, 2).join(""),
    );
  }
  if (sel == "root")
    return panel(
      s.c,
      s.i,
      "Empower",
      tagOf({ k, m: 1 }) + (w.m ? " taken " + w.m + "x" : ""),
      "+15% damage. No limit, but 1 point dearer each time.",
      spendChips({ k, m: 1 }),
      pay("m", "Take", { k, m: 1 }),
    );
  const [b, t] = sel,
    N = s.tree[b][t],
    own = w.l[b] >= t,
    next = t == w.l[b] + 1;
  return panel(
    s.c,
    nodeIcon(N[2], k),
    N[0],
    (own ? "" : tagOf({ k, b, t })) + (t == 5 ? " Finale" : ""),
    N[1] + ".",
    next ? spendChips({ k, b }) : "",
    own
      ? w.l[b] == t
        ? act("undo", "Undo", "+" + plural(costOf({ k, b, t }), "point"), 0, "ghost")
        : `<span class="yours">Yours</span>`
      : next
        ? pay("buy", "Take", { k, b })
        : `<span class="yours">Needs ${t - w.l[b] - 1} before it</span>`,
  );
}
function newPanel() {
  if (sk.nc) {
    const C = CLASSES[sk.nc],
      n = CP[sk.nc];
    return `<div class="sdet pows" style="--c:${C.c}"><div>${C.m
      .map((m, i) => `<p class="${n >= MAST[i] ? "on" : ""}"><b>${MAST[i]}</b><span><b>${m[0]}.</b> ${m[1]}</span></p>`)
      .join("")}</div></div>`;
  }
  const k = sk.nk,
    s = SPELLS[k],
    c = s.cl,
    ok = known(k),
    pr = price(k),
    left = MAST[nextPower(c)] - CP[c],
    mix = Object.keys(CLASSES).filter((q) => q != c && CP[q]);
  const chips = CP[c]
    ? powerChip(c) || (nextPower(c) < 0 ? "" : `<span>${CLASSES[c].n}: ${left} to ${CLASSES[c].m[nextPower(c)][0]}</span>`)
    : mix
        .slice(0, 1)
        .map((q) => `<span class="rx">With ${CLASSES[q].n}: ${pairOf(c, q).n} ${pairOf(c, q).t}</span>`)
        .join("");
  return panel(
    s.c,
    s.i,
    s.n,
    ok ? tagOf({ k, learn: 1 }) : TIERS[s.tier].n,
    s.t,
    ok ? chips : `<span class="bar ess"><i style="transform:scaleX(${cl(S.e / pr, 0, 1)})"></i><span>${S.e} of ${pr} essence</span></span>`,
    ok ? pay("learn", "Learn", { k, learn: 1 }) : act("open", S.e < pr ? "Locked" : "Unlock", pr + " essence", S.e < pr, "ess"),
  );
}
function skDraw(fx) {
  const { k, v } = sk,
    s = SPELLS[k],
    w = run.wep[k],
    c = s.cl,
    C = CLASSES[c],
    n = CP[c],
    tree = v == "tree",
    back = paid(),
    fresh = COST.learn(slots().filter((q) => !isStart(q)).length), // price of the next new spell
    at_ = sk.nc || SPELLS[sk.nk || k].cl, // the class whose spells are listed
    left = !wzFull() && Object.keys(SPELLS).some((q) => !hasSp(q));

  const body = tree
    ? `${n < 3 && S.wu < 2 ? "" : `<div class="cpw" style="--c:${C.c}"><p><b>${C.n}</b></p>${C.m
        .map((m, i) => {
          const f = i > 0 && n < MAST[i - 1] ? 0 : cl(n / MAST[i], 0, 1);
          return `<button data-p="${i}" class="${f == 1 ? "on" : ""} ${sk.sel.p == i ? "cur" : ""}" aria-label="${m[0]}, ${n} of ${MAST[i]} upgrades"><i style="transform:scaleX(${f})"></i><span>${m[0]}<small>${f == 1 ? "Active" : i == nextPower(c) ? n + " of " + MAST[i] : LOCK}</small></span></button>`;
        })
        .join("")}</div>`}${treeHTML(k, w.l, sk.sel, fx)}`
    : `<div class="sct">${Object.entries(CLASSES)
        .map(([q, K0]) => {
          const j = nextPower(q);
          return `<button data-cl="${q}" style="--c:${K0.c}" class="${q == at_ ? "on" : ""}"><b>${K0.n}</b><small>${j < 0 ? "All 3" : CP[q] + " of " + MAST[j]}</small></button>`;
        })
        .join("")}</div><div class="spg learn">${byClass(at_)
        .map((x) => {
          const own = hasSp(x),
            kn = known(x);
          return `<button data-k="${x}" class="${own ? "mine" : kn ? "" : "lk"} ${!own && kn && canPay() >= fresh ? "can" : ""} ${!sk.nc && sk.nk == x ? "cur" : ""}">${ico(SPELLS[x])}<span><b>${SPELLS[x].n}</b><small class="${S.e >= price(x) ? "rich" : ""}">${own ? "Yours" : kn ? `${STAR}${plural(fresh, "point")}` : `${gemI}${price(x)}`}</small></span></button>`;
        })
        .join("")}</div>`;
  const y = $("ov").querySelector(".dock")?.scrollLeft || 0;
  show(
    `<div class="shead"><b class="pt ${run.pts ? "hot" : ""} ${fx ? "pop" : ""}">${bare(I.star, 18)}${plural(run.pts, "point")}</b><button class="go sm" data-x>Done</button></div>
<div class="dock">${slots()
      .map(
        (x) =>
          `<button data-k="${x}" class="${tree && x == k ? "cur" : ""}" aria-label="${SPELLS[x].n}">${ico(SPELLS[x])}${special(x) ? "<u></u>" : ""}</button>`,
      )
      .join("")}${left ? `<button class="plus ${tree ? "" : "cur"}" data-new><b>+</b>New${slots().length < 4 ? " spell" : ""}</button>` : ""}</div>
${body}${tree ? `<div class="snm"><b>${s.n}</b><span>${plural(Math.max(0, WS[k].cnt), "shot")}, ${fmt(power(k))} damage</span></div>` : ""}
${tree ? treePanel() : newPanel()}
<div class="sfoot"><button data-auto class="${run.pts ? "" : "off"}">Spend it for me</button><button data-reset class="${back ? "" : "off"}">${sk.sure ? "Tap again: +" + plural(back, "point") : "Refund all"}</button></div>`,
    "sk",
  );
  const dk = $("ov").querySelector(".dock"),
    cu = dk.querySelector(".cur");
  dk.scrollLeft = y;
  // the "New" button sticks to the right edge, so keep the open spell clear of it
  if (tree && cu && (cu.offsetLeft < y || cu.offsetLeft + 160 > y + dk.clientWidth)) dk.scrollLeft = cu.offsetLeft - 60;
  $("ov").onclick = skTap;
}
// buys o, then plays it: light runs up the branch, the node bursts, a new class power gets its moment
function take(o) {
  const c = SPELLS[o.k].cl,
    p = reaches(c);
  buy(o);
  skSave();
  const t = o.b != null ? run.wep[o.k].l[o.b] : 0;
  if (!o.m) goNext(o.b || 0);
  skDraw([o.b != null ? { b: o.b, t } : { root: 1 }]);
  spark(o.b != null ? txOf(o.k)[o.b] : 50, TY(t), t == 5 ? 16 : 9);
  sfx(o.b != null || o.m ? "buy" : "learn", { n: t });
  if (p >= 0) powerUp(c, p);
}
function spark(x, y, n) {
  const T0 = $("ov").querySelector(".stree");
  if (!T0 || calm) return;
  T0.insertAdjacentHTML(
    "beforeend",
    `<div class="burst" style="left:${x}%;top:${y}%">${Array.from({ length: n }, (_, i) => `<i style="--a:${(i * 360) / n}deg;--d:${34 + (i % 3) * 13}px"></i>`).join("")}</div>`,
  );
}
function powerUp(c, i) {
  const C = CLASSES[c],
    m = C.m[i];
  $("ov").insertAdjacentHTML(
    "beforeend",
    `<div class="pwup" style="--c:${C.c}">${ico({ c: C.c, i: m[2] })}<small>${C.n} power</small><b>${m[0]}</b><p>${m[1]}</p></div>`,
  );
  sfx("rank");
}
// spent points are saved at once, so closing the game in this screen loses nothing
function skSave() {
  if (!S.run2) return;
  Object.assign(S.run2, { pts: run.pts, wep: copy(run.wep), off: run.off || 0, rel: copy(run.rel), rb: copy(run.rb || {}), chests: copy(run.chests) });
  save();
}
function skTap(e) {
  const at = (a) => e.target.closest("[data-" + a + "]"),
    { k, sel } = sk,
    kk = at("k")?.dataset.k,
    nn = at("n")?.dataset.n,
    sure = sk.sure;
  const no = e.target.closest(".off");
  if (no) {
    if (!calm && no.animate) no.animate([0, -5, 5, -3, 0].map((x) => ({ transform: `translateX(${x}px)` })), 220);
    return sfx("no");
  }
  sk.sure = sk.msg = 0;
  if (at("x")) {
    mode = pm;
    skSave();
    ui();
    return;
  }
  if (at("cl")) sk.nc = at("cl").dataset.cl;
  else if (at("p")) sk.sel = { p: +at("p").dataset.p };
  else if (at("new")) goNew();
  else if (kk) {
    if (run.wep[kk]) goSk(kk);
    else {
      const f = slots().find((q) => SPELLS[q].fu?.includes(kk));
      if (f) goSk(f);
      else ((sk.nk = kk), (sk.nc = null));
    }
  } else if (at("root")) sk.sel = "root";
  else if (nn) sk.sel = nn.split(",").map(Number);
  else if (at("buy")) return take({ k, b: sel[0] });
  else if (at("m")) return take({ k, m: 1 });
  else if (at("learn")) {
    sk.k = sk.nk;
    sk.v = "tree";
    return take({ k: sk.k, learn: 1 });
  } else if (at("open")) {
    S.e -= price(sk.nk);
    S.sp[sk.nk] = 1;
    save();
    sfx("learn");
  } else if (at("undo")) {
    const o = { k, b: sel[0], t: run.wep[k].l[sel[0]] };
    run.pts += costOf(o);
    run.off = (run.off || 0) - cost0(o) + costOf(o);
    run.wep[k].l[sel[0]]--;
    calc();
    goNext(sel[0]);
    sfx("tap");
  } else if (at("auto")) return spendAll();
  else if (at("reset")) {
    if (!sure) sk.sure = 1;
    else {
      const p = paid();
      resetTree();
      rsOn("refund", p);
      goSk(slots()[0]);
      sfx("rewind");
    }
  } else return;
  skSave();
  skDraw();
}
function spendAll() {
  const before = [...MAST.keys()].flatMap((i) => Object.keys(CLASSES).filter((c) => mast(c, i)).map((c) => c + i)),
    got = [];
  let o;
  for (let g = 0; g < 400 && (o = bestBuy()) && !short(o); g++) {
    buy(o);
    const l = run.wep[o.k].l;
    got.push({ k: o.k, b: o.b, t: o.b != null ? l[o.b] : 0, root: o.b == null, n: o.b != null ? SPELLS[o.k].tree[o.b][l[o.b]][0] : o.m ? "Empower" : SPELLS[o.k].n });
  }
  skSave();
  const end = got[got.length - 1],
    more = got.length - 4,
    goal = `Saving up for ${o.learn || o.m ? "" : SPELLS[o.k].n + ": "}${o.learn ? SPELLS[o.k].n : o.m ? "Empower" : SPELLS[o.k].tree[o.b][run.wep[o.k].l[o.b] + 1][0]}, ${plural(short(o), "more point")}.`;
  if (!end) {
    if (run.wep[o.k]) goSk(o.k);
    sk.v = "tree";
    sk.mt = "Not yet";
    sk.msg = goal;
    skDraw();
    return sfx("no");
  }
  goSk(end.k);
  sk.mt = "Points spent";
  sk.msg = got.slice(-4).map((q) => q.n).join(", ") + (more > 0 ? `, and ${more} more. ` : ". ") + goal;
  skDraw(got.filter((q) => q.k == end.k));
  sfx("learn");
  for (const c in CLASSES) for (const i of MAST.keys()) if (mast(c, i) && !before.includes(c + i)) return powerUp(c, i);
}
// the Skills button: lights up when you can pay for something, gold when that finishes something big
let skWas = 0;
function skBadge() {
  const b = $("skb"),
    p = run.pts;
  b.classList.toggle("hot", buys().length > 0);
  b.classList.toggle("big", slots().some(special));
  if (p > skWas && !calm && b.animate)
    b.animate([{ transform: "scale(1)" }, { transform: "scale(1.14)" }, { transform: "scale(1)" }], { duration: 380, easing: "ease-out" });
  skWas = p;
}
