/* Hexbound: everything outside combat. Home and its tabs, feats, looks, tips, path and pact choices,
   the end-of-run screens and the HUD. Loaded after game.js, before art.js. */
S.f ??= {}; // lifetime counters for feats
S.fc ??= {}; // feats you have claimed
S.fd ??= {}; // feats already announced
S.look ??= { hat: 0, staff: 0, fam: 0 };
S.vis ??= {}; // what each tab's badge has already shown you
S.vw ??= S.w0; // the world picked on the home screen, INF_VW is infinite
S.tip ??= S.how ? { all: 1 } : {}; // tips are only for new players
S.how = 1;
const bump = (k, n = 1) => (S.f[k] = (S.f[k] || 0) + n),
  top_ = (k, v) => (S.f[k] = Math.max(S.f[k] || 0, v)),
  bestD = () => S.best2 || S.best || 0;

/* ---------- Things worth remembering about a run ---------- */
const FOE_N = {
  grunt: "An imp",
  shell: "A shellback",
  boomer: "A bomb",
  splitter: "A slime",
  runner: "A runner",
  ghost: "A phantom",
  caller: "A caller",
  spitter: "A spitter",
  brute: "A brute",
  warder: "A warder",
  thief: "A goblin",
};
function noteCast() {
  run.ck = 0;
  bump("casts");
  featCheck();
}
function noteHit(d) {
  if (d > (run.hi || 0) && isFinite(d)) run.hi = d;
}
function noteKill(e, o) {
  fire_("kill", e, o);
  run.ck = (run.ck || 0) + 1;
  if (run.ck > (run.bk || 0)) run.bk = run.ck;
  bump("kills");
  if (e.k == "thief") bump("thief");
  if (e.k == "boss") bump("boss");
}
function noteHurt(e, q) {
  fire_("hurt", e, q);
  run.hl = (run.hl || 0) + q;
  run.by = { k: e.k, w: e.w, q };
}
function noteRelic(k, q) {
  const b = run.br;
  if (!b || q >= b.q) run.br = { k, q };
  if (run.rel[k].n == 3) bump("gold");
  top_("stack", run.rel[k].n);
}
function noteStage() {
  top_("hit", run.hi || 0);
  top_("combo", run.bk || 0);
  if (run.hp <= maxHp() * 0.1) bump("close");
  if (run.path && TWISTS[run.path.tw].h == 3) bump("brutal");
  if (stg().boss) {
    if (!run.hl && !run.inf && !run.from) bump("clean");
    run.hl = 0;
  }
}

/* ---------- Feats: long goals with no timers. e = essence, look = [kind, index] ---------- */
const owned = () => Object.keys(SPELLS).filter((k) => SPELLS[k].tier && S.sp[k]).length,
  relicsOf = (q) => Object.values(S.cd).filter((v) => v >= q).length,
  gearMin = () => Math.min(...SLOTS.map((k) => S.eq[k].q)),
  mBest = () => Math.max(0, ...Object.keys(S.ms).map(mlv));
const FEATS = [
  ["k1", "First hundred", "Defeat 100 enemies", 100, () => S.f.kills, 40, I.skull, ["fam", 1]],
  ["k2", "Monster hunter", "Defeat 1,000 enemies", 1000, () => S.f.kills, 120, I.skull],
  ["k3", "The night's end", "Defeat 10,000 enemies", 10000, () => S.f.kills, 400, I.skull],
  ["w1", "Woodcutter", "Free Gloomwood", 5, bestD, 40, I.crown, ["hat", 1]],
  ["w2", "Thaw", "Free Frostspire", 10, bestD, 80, I.crown],
  ["w3", "Fire put out", "Free Cinderforge", 15, bestD, 130, I.crown, ["fam", 3]],
  ["w4", "Stargazer", "Free Starless Court", 20, bestD, 200, I.crown],
  ["w5", "Stopped clock", "Free Clockwork Spire", 25, bestD, 300, I.crown],
  ["w6", "Moonbreaker", "Free Bloodmoon Keep", 30, bestD, 500, I.crown, ["fam", 4]],
  ["w7", "Clear skies", "Free Stormcrown", 35, bestD, 700, I.crown],
  ["w8", "The end, for now", "Free The Unwritten Library", 40, bestD, 1000, I.crown],
  ["i1", "Going deeper", "Clear infinite floor 10", 10, () => S.bi, 80, I.loop, ["staff", 2]],
  ["i2", "No way back", "Clear infinite floor 25", 25, () => S.bi, 200, I.loop],
  ["i3", "Bottomless", "Clear infinite floor 50", 50, () => S.bi, 500, I.loop],
  ["h1", "Heavy hitter", "Hit for 1,000 at once", 1e3, () => S.f.hit, 40, I.sun],
  ["h2", "Mountain mover", "Hit for 1 million at once", 1e6, () => S.f.hit, 150, I.sun, ["staff", 3]],
  ["h3", "World breaker", "Hit for 1 billion at once", 1e9, () => S.f.hit, 400, I.sun],
  ["c1", "Clean sweep", "Defeat 15 enemies in one cast", 15, () => S.f.combo, 40, I.zig],
  ["c2", "Avalanche", "Defeat 40 enemies in one cast", 40, () => S.f.combo, 150, I.zig],
  ["o1", "Pushing it", "Use your power 10 times", 10, () => S.f.over, 50, I.bolt, ["staff", 1]],
  ["o2", "Always on", "Use your power 100 times", 100, () => S.f.over, 200, I.bolt],
  ["g1", "Midas", "Turn a relic gold", 1, () => S.f.gold, 40, I.ring],
  ["g2", "Gold hoard", "Turn 25 relics gold", 25, () => S.f.gold, 150, I.ring, ["hat", 2]],
  ["g3", "Obsession", "Hold 10 copies of one relic", 10, () => S.f.stack, 150, I.ring],
  ["r1", "Collector", "Find 25 different relics", 25, () => relicsOf(1), 50, I.chest, ["fam", 2]],
  ["r2", "Curator", "Find 100 different relics", 100, () => relicsOf(1), 200, I.chest],
  ["r3", "The whole vault", "Find 200 different relics", 200, () => relicsOf(1), 500, I.chest],
  ["r4", "Legend", "Find 5 legendary relics", 5, () => relicsOf(4), 100, I.star],
  ["r5", "Myth", "Find a mythic relic", 1, () => relicsOf(5), 100, I.star],
  ["s1", "New trick", "Learn a spell", 1, owned, 30, I.book],
  ["s2", "Well read", "Learn 6 spells", 6, owned, 150, I.book],
  ["s3", "Every page", "Learn all 16 spells", 16, owned, 1000, I.book],
  ["m1", "Practised", "Reach mastery 5 with a spell", 5, mBest, 60, I.orbs],
  ["m2", "Second nature", "Reach mastery 15 with a spell", 15, mBest, 250, I.orbs],
  ["e1", "Dressed up", "Wear three pieces of rare gear", 2, gearMin, 100, I.hat],
  ["e2", "Dressed to win", "Wear three pieces of mythic gear", 3, gearMin, 400, I.hat],
  ["x1", "Stop, thief", "Catch 10 goblins", 10, () => S.f.thief, 80, I.gem],
  ["x2", "By a thread", "Clear a stage with under 10% health", 1, () => S.f.close, 60, I.heart],
  ["x3", "Untouched", "Free a world without losing health", 1, () => S.f.clean, 150, I.shield, ["hat", 3]],
  ["x4", "Hard road", "Clear 10 brutal paths", 10, () => S.f.brutal, 150, I.arrow],
].map(([k, n, t, g, v, e, i, look]) => ({ k, n, t, g, v: () => v() || 0, e, i, look }));
const featOk = (f) => f.v() >= f.g,
  featNew = () => FEATS.filter((f) => !S.fc[f.k] && featOk(f));
function featCheck(quiet) {
  for (const f of FEATS)
    if (!S.fd[f.k] && featOk(f)) {
      S.fd[f.k] = 1;
      if (!quiet) (picks.push({ k: "feat", o: { c: "#c98a00", i: I.star }, s: "Feat done: " + f.n, l: 2 }), run && (run.fts ??= []).push(f.n));
    }
}
featCheck(1);
// feats pay by themselves: at the end of a run, or when you look at them. Gives back what was paid just now
function payFeats() {
  const L = featNew();
  for (const f of L) {
    S.fc[f.k] = 1;
    S.e += f.e;
  }
  if (L.length) save();
  return L;
}
// one line for all of them
const paidRow = (L) =>
  L.length
    ? `<div class="fi gold paid">${ico({ c: "#c98a00", i: I.star })}<p><b>${L.length > 1 ? L.length + " feats done" : L[0].n}</b><br>+${L.reduce((a, f) => a + f.e, 0)} essence${
        L.some((f) => f.look) ? " and " + (L.filter((f) => f.look).length > 1 ? L.filter((f) => f.look).length + " new looks" : lookName(L.find((f) => f.look).look).toLowerCase()) : ""
      }</p></div>`
    : "";

/* ---------- Looks: free to wear, earned with feats and ranks ---------- */
const HATS = [["Wizard hat"], ["Toadstool cap"], ["Gold crown"], ["Halo"]],
  STAFFS = [
    ["Mint light", "#5ff5e0"],
    ["Rose light", "#ff7ab8"],
    ["Violet light", "#b98aff"],
    ["Gold light", "#ffd45e"],
  ],
  FAMS = [["None"], ["Black cat"], ["Owl"], ["Ember wisp"], ["Baby dragon"]],
  LOOKS = { hat: HATS, staff: STAFFS, fam: FAMS },
  lookFeat = (kind, i) => FEATS.find((f) => f.look && f.look[0] == kind && f.look[1] == i),
  lookOk = (kind, i) => !i || !!S.fc[lookFeat(kind, i).k],
  robeRank = (i) => (i ? TRACK.findIndex((t) => t[0] == "robe" && t[1] == i) + 1 : 0);
let trying = null; // set while a preview picture is painted
const lookOn = (kind) => (trying ? (trying[kind] ?? 0) : S.look[kind] || 0);
// replaces the pointed hat; drawn inside the wizard's own frame, head at 0,-8
function lookHat(RB, t, Z) {
  const h = lookOn("hat");
  if (!h) return false;
  if (h == 1) {
    g.fillStyle = "#d8443c";
    g.beginPath();
    g.moveTo(-24, -14);
    g.bezierCurveTo(-24, -42, 24, -42, 24, -14);
    g.fill();
    el(0, -14, 24, 4.6, "#f3dcc0");
    el(-11, -23, 4.4, 3.8, "#fff");
    el(3, -29, 5, 4, "#fff");
    el(14, -20, 3.4, 3, "#fff");
    return true;
  }
  // bare head with hair for the crown and the halo
  el(0, -13, 11, 7, Z.hair);
  if (h == 2) {
    poly("#ffd45e", -13, -14, -15, -30, -7, -23, 0, -34, 7, -23, 15, -30, 13, -14);
    ln("#b8860b", 2.4, -12, -15, 12, -15);
    el(0, -21, 2.6, 3, "#e0405e");
    for (const s of [-1, 1]) el(s * 8, -19, 1.8, 2.2, "#5ff5e0");
  } else {
    g.save();
    g.translate(t * 0.5, -30 + Math.sin(T * 2) * 1.5);
    g.scale(1, 0.36);
    circ(0, 0, 15, "#fff6c8", 5);
    g.restore();
    add(1);
    glow("#ffe07a", t * 0.5, -30, 26, 0.6);
    add(0);
  }
  return true;
}
function familiar(x, y) {
  const f = lookOn("fam");
  if (!f) return;
  const b = Math.sin(T * 2.6) * 1.5,
    bl = T % 3.4 < 0.12 ? 0.2 : 1,
    dk = "#1a1026";
  g.save();
  g.translate(x, y);
  if (f < 3) el(0, 14, 11, 3.6, "#00000066");
  if (f == 1) {
    ln("#5a4680", 4, 7, 11, 14, 6 + b, 12 + Math.sin(T * 1.8) * 3, -4);
    el(0, 6, 8.5, 9, "#5a4680");
    el(0, -5, 7.6, 6.8, "#6e589a");
    for (const s of [-1, 1]) {
      poly("#6e589a", s * 7, -5, s * 7.4, -15, s * 1.5, -10);
      el(s * 3, -5, 1.9, 2.5 * bl, "#ffe07a");
      el(s * 3, -5, 0.8, 2.1 * bl, dk);
    }
  } else if (f == 2) {
    el(0, 2, 9.5, 12, "#8a6642");
    el(0, 6, 6, 7.6, "#e0c79a");
    for (const s of [-1, 1]) {
      poly("#6b4c30", s * 9, -7, s * 9, -15, s * 2, -10);
      el(s * 9, 4, 3.2, 8, "#6b4c30", s * -0.2);
      el(s * 3.8, -4, 4, 4, "#fff");
      el(s * 3.8, -4, 2, 2.4 * bl, dk);
    }
    poly("#ffb52e", -2, -1, 2, -1, 0, 3);
  } else if (f == 3) {
    const h = -14 + Math.sin(T * 2) * 5;
    add(1);
    glow("#ff7a2c", 0, h, 26, 0.8);
    add(0);
    poly("#ff7a2c", -8, h + 2, 0, h - 17 - b * 2, 8, h + 2);
    el(0, h + 3, 8, 7.4, "#ff9a3c");
    el(0, h + 5, 4.6, 4.2, "#ffe07a");
    for (const s of [-1, 1]) el(s * 3, h + 2, 1.4, 2 * bl, dk);
  } else {
    const h = -12 + b * 1.6,
      w = Math.sin(T * 9) * 6;
    for (const s of [-1, 1]) poly("#8c1f3a", s * 5, h, s * 20, h - 9 + w, s * 17, h + 1 + w * 0.5, s * 11, h + 4);
    ln("#c43a4e", 4, 0, h + 8, 5, h + 15, 11, h + 13);
    el(0, h + 3, 7, 8, "#d9485c");
    el(0, h + 5, 4, 5.4, "#ffc58a");
    el(0, h - 8, 7, 6, "#e0566a");
    for (const s of [-1, 1]) {
      poly("#ffe9a8", s * 3, h - 12, s * 7, h - 18, s * 6, h - 11);
      el(s * 3, h - 8, 1.6, 2.2 * bl, dk);
    }
    el(0, h - 4.4, 3.4, 1.8, "#f0808c");
  }
  g.restore();
}

/* ---------- Small pictures: painted on the game canvas between frames, then copied out ----------
   <canvas data-p="foe:boss:2:1"> is the third boss as a silhouette. */
let pq = 0;
const mPic = (p, c = "") => `<canvas class="pic ${c}" width="176" height="176" data-p="${p}" aria-hidden="true"></canvas>`;
function shootTo(q, r, fn, sil) {
  const n = Math.min(q.width, cv.width, cv.height);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  g.clearRect(0, 0, n, n);
  g.setTransform(n / 2 / r, 0, 0, n / 2 / r, n / 2, n / 2);
  fn();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  const x = q.getContext("2d");
  x.drawImage(cv, 0, 0, n, n, 0, 0, q.width, q.height);
  if (sil) {
    x.globalCompositeOperation = "source-in";
    x.fillStyle = sil;
    x.fillRect(0, 0, q.width, q.height);
  }
  g.clearRect(0, 0, n, n);
}
const mPosed = (k, w, r) => ({ k, w, x: 0, y: 0, r, age: 9, hit: 0, ph: 0, hp: 1, mx: 1, n: 3, pic: 1 });
function mPaint() {
  pq = 0;
  for (const q of document.querySelectorAll("canvas[data-p]")) {
    if (q.dataset.ok) continue;
    q.dataset.ok = 1;
    const [t, a, b, c, d] = q.dataset.p.split(":");
    if (t == "rd" || t == "rds") {
      rdPaint(q, t, a, +b);
      continue;
    }
    if (t == "foe") {
      const boss = a == "boss";
      shootTo(q, boss ? (b > 4 ? 36 : 30) : 23, () => (g.translate(0, boss ? 2 : 0), foe(mPosed(a, +b, 16))), +c ? "#0b0613" : 0);
    } else if (t == "wiz") shootTo(q, +c ? 27 : 47, () => wzPic(a, +c, d), +b ? "#0b0613" : 0); // wiz:<id>:<hidden>:<face only>:<robe to try on>
    else {
      const robe = S.robe;
      trying = { ...(t == "me" ? S.look : {}), [t]: +a };
      if (t == "robe") S.robe = +a;
      const ai = aim;
      aim = -1;
      shootTo(q, t == "staff" ? 30 : t == "fam" ? 26 : t == "me" ? 64 : 46, () => {
        if (t == "fam") a > 0 ? familiar(0, a > 2 ? 8 : 0) : 0;
        else if (t == "staff") {
          ln("#7a5230", 7, -12, 24, 4, -4);
          add(1);
          glow(STAFFS[a][1], 5, -8, 26);
          glow("#ffffff", 5, -8, 9);
          add(0);
        } else {
          g.translate(-GX, -(K + 44) + 8);
          wizard();
        }
      });
      aim = ai;
      S.robe = robe;
      trying = null;
    }
  }
}

/* ---------- Home: a scene for the world you are about to enter ---------- */
const TABS = [
  ["hm", "Play", "M16 9 48 29 16 49z"],
  ["bk", "Spells", I.book],
  ["gr", "Gear", I.hat],
  ["codex", "Relics", I.chest],
  ["rk", "Ranks", I.star],
];
let mTab = "hm",
  scn = null,
  mSpr = {};
$("tabs").innerHTML = TABS.map(
  ([k, n, d]) => `<button id="${k}"><svg viewBox="0 0 58 58" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${d}"/></svg>${n}<i hidden></i></button>`,
).join("");
const ess = (n) => `<b class="ess">${gemI}${n >= 1e4 ? fmt(n) : n}</b>`,
  gemI = `<svg viewBox="0 0 58 58" aria-hidden="true"><path fill="#c79bff" d="${I.gem}"/></svg>`;
/* Things appear when they start to matter: a first game is a title, one world and Play */
const played = () => !!(S.rank || S.run2 || S.bi || bestD()),
  TABON = {
    hm: () => 1,
    bk: () => 1,
    gr: () => S.rank > 1 || S.inv.length || Object.values(S.up).some((n) => n),
    codex: () => Object.keys(S.cd).length,
    rk: () => 1,
  };
// a dot says there is something to do in that tab
const NEWS = {
  bk: () => Object.keys(SPELLS).filter((k) => !known(k) && S.e >= price(k)),
  gr: () => [
    ...S.inv.filter((i) => i.nw && power_(i) > power_(S.eq[i.s])).map((i, j) => "g" + j),
    ...Object.keys(UPS).filter((k) => S.up[k] < 50 && S.e >= cost(k) && S.up[k] < 1),
  ],
  codex: () => Object.keys(S.cd),
  rk: () => [...featNew().map((f) => f.k), ...rdDue().map((q) => "rd" + q[0])],
};
function badges() {
  for (const k in NEWS) {
    const L = NEWS[k]();
    if (k == "codex") S.vis[k] ??= L.slice(); // the first visit should not shout
    const old = (S.vis[k] = (S.vis[k] || []).filter((q) => L.includes(q))),
      n = k == "rk" || k == "gr" ? L.length : L.filter((q) => !old.includes(q)).length,
      b = $(k).querySelector("i");
    b.hidden = !n || k == "codex";
    $(k).hidden = !TABON[k]();
  }
}
const mSeen = (k) => (S.vis[k] = NEWS[k]());
function setTab(k) {
  mTab = k;
  for (const [q] of TABS) $(q).classList.toggle("on", q == k);
  $("home").hidden = mode != "home" || k != "hm";
  $("stage").classList.toggle("first", !played());
  $("tabs").hidden = mode != "home" || !played();
  badges();
}
const goTab = {
  hm: () => home(),
  bk: () => {
    bkC = null;
    book();
    mSeen("bk");
  },
  gr: () => gearPage(),
  codex: () => {
    cxSel = null;
    codex();
    mSeen("codex");
  },
  rk: () => (featNew().length ? feats() : ranks()),
};
$("tabs").onclick = (e) => {
  const k = e.target.closest("button")?.id;
  if (!k || mode != "home") return;
  sfx("tap");
  $("ov").hidden = true;
  goTab[k]();
  setTab(k);
};
// the spell you are saving for: your own pick, or the cheapest one left
function wish() {
  if (S.goal && !known(S.goal)) return S.goal;
  return Object.keys(SPELLS)
    .filter((k) => !known(k))
    .sort((a, b) => price(a) - price(b))[0];
}
function wishCard() {
  const k = wish();
  if (!k) return "";
  const p = price(k),
    ok = S.e >= p;
  return `<button class="wish ${ok ? "ok" : ""}" data-wish="${k}">${ico(SPELLS[k])}<span><b>${ok ? SPELLS[k].n + " is ready to learn" : p - S.e + " essence to " + SPELLS[k].n}</b><span class="bar"><i style="transform:scaleX(${cl(S.e / p, 0, 1)})"></i></span></span></button>`;
}
// said once, after the update that replaced every spell
function noteCard() {
  const { back, gift } = S.note;
  return `<button class="wish ok note" data-note>${ico({ c: "#7348b8", i: I.book })}<span><b>All spells are new</b>${
    back ? `You got back the ${back} essence you spent on old ones. ` : "Your starter has been swapped for a new one. "
  }${gift ? `Your old run could not carry on: here are ${gift} essence for it. ` : ""}Tap to see them.</span></button>`;
}
// the world the home screen shows: that of the run that waits, or else the one you picked on the map (map.js)
const mpHomeV = () => (S.run2 && !S.run2.trl ? (S.run2.inf ? INF_VW : S.run2.w + 1) : S.vw);
function home() {
  if (mode != "home") return;
  $("ov").hidden = true;
  scn = null;
  setTab("hm");
  if (S.vw == INF_VW ? S.wu < 2 : S.vw > S.wu) S.vw = S.w0 = cl(S.w0, 1, S.wu); // only places you can go are picked
  const v = mpHomeV() - 1,
    inf = v == INF_VW - 1,
    ok = inf ? S.wu > 1 : v < S.wu,
    w = WORLDS[v],
    x = xpFor(S.rank);
  $("rkp").innerHTML = `<b>${S.rank}</b><span>Rank<span class="bar"><i style="transform:scaleX(${S.rank < 50 ? cl(S.xp / x, 0, 1) : 1})"></i></span></span>`;
  $("purse").innerHTML = ess(S.e);
  const b = bestD(),
    here = b - v * 5, // stages cleared in this world, best run
    P = played();
  $("rkp").hidden = $("purse").hidden = !P;
  $("wname").innerHTML =
    `<h2>${inf ? "Infinite" : w.n}</h2><p>` +
    (inf
      ? ok
        ? S.bi
          ? "Best: floor " + S.bi
          : "No end"
        : "Free Gloomwood to open it"
      : !ok
        ? `Free ${WORLDS[v - 1].n} first`
        : here >= 5
          ? "Freed"
          : here > 0
            ? `Best: stage ${here + 1} of 5`
            : `Beat ${w.boss} at stage 5`) +
    "</p>";
  $("wishc").innerHTML = S.note ? noteCard() : b || S.e ? wishCard() : "";
  $("chips").innerHTML = CHIPS.filter((c) => c.on?.() ?? 1).map((c) => `<button data-chip="${c.k}">${c.html()}</button>`).join("");
  $("cont").hidden = !S.run2;
  if (S.run2)
    $("cont").innerHTML = `Continue<small>${S.run2.trl ? S.run2.trl.n : S.run2.lc ? "Lantern Climb, " + Math.round(S.run2.lc.h) + " m" : S.run2.inf ? "Infinite, floor " + (S.run2.st + 1) : (WORLDS[S.run2.w].sn || WORLDS[S.run2.w].n) + " " + (S.run2.w + 1) + "-" + (S.run2.st + 1) + (S.run2.dp ? ", depth " + S.run2.dp : "")}</small>`;
  const r2 = S.run2,
    // while a run waits there is one button: Continue. Everything else starts from the map
    cp = ok && !r2 && cpFor(S.vw);
  $("again").hidden = !cp;
  $("again").className = "go";
  if (cp) $("again").innerHTML = cpBtn(cp);
  $("play").className = "go" + (ok ? "" : " off") + (cp ? " second" : "");
  $("play").hidden = !!r2;
  $("play").innerHTML = !ok ? LOCK + " Locked" : (cp ? "New run" : "Play");
  mpHome();
  hdHome();
  pq = 1;
}
const cost = (k) => 20 + 12 * S.up[k] + 3 * S.up[k] ** 2;
// quick dark wipe between home and a run
function wipe(fn) {
  const w = $("wipe");
  if (calm || w.on) return calm ? fn() : 0;
  w.on = 1;
  w.className = "in";
  setTimeout(() => {
    w.on = 0;
    fn();
    w.className = "";
  }, 170);
}
$("chips").onclick = (e) => {
  const k = e.target.closest("[data-chip]")?.dataset.chip;
  if (!k) return;
  sfx("tap");
  CHIPS.find((c) => c.k == k).go();
};
$("play").onclick = () => {
  const v = S.vw;
  if (v == INF_VW ? S.wu < 2 : v > S.wu) {
    sfx("no");
    return;
  }
  delete S.note;
  wipe(() => newRun({ inf: v == INF_VW ? 1 : 0 }));
};
$("again").onclick = () => {
  const id = cpFor(S.vw);
  if (!id) return;
  delete S.note;
  wipe(() => cpGo(id));
};
$("rkp").onclick = () => $("rk").click();
$("purse").onclick = () => $("bk").click();
$("wishc").onclick = () => {
  if (!S.note) return toSpell(wish());
  delete S.note;
  save();
  $("bk").click();
};
function toSpell(k) {
  if (mode != "home") goHome();
  setTab("bk");
  book(k);
}
$("menub").onclick = settings;
$("ov").addEventListener("click", (e) => {
  if (!e.target.closest("[data-home]")) return;
  sfx("tap");
  home();
});
function settings() {
  $("home").hidden = true;
  show(
    `<h2>Options</h2><button class="alt wide" data-m="mute">Sound is ${S.mute ? "off" : "on"}</button><button class="alt wide" data-m="nomus">Music is ${S.nomus ? "off" : "on"}</button><button class="alt wide" data-q>How it works</button><button class="alt wide" data-sv>Your save</button>${mode == "home" ? `<button class="alt wide" data-t>Show the tips again</button>` : ""}<button class="go" data-x>Done</button>`,
  );
  $("ov").onclick = (e) => {
    if (e.target.closest("[data-m]")) {
      AUDIO.toggle(e.target.closest("[data-m]").dataset.m);
      save();
      settings();
    } else if (e.target.closest("[data-q]")) howTo();
    else if (e.target.closest("[data-sv]")) exMove();
    else if (e.target.closest("[data-t]")) {
      S.tip = {};
      save();
      e.target.closest("[data-t]").textContent = "Tips are back for your next run";
    } else if (e.target.closest("[data-x]")) mode == "home" ? home() : pauseMenu();
  };
}
function layScene() {
  const a = $("gap").getBoundingClientRect(),
    b = $("stage").getBoundingClientRect(),
    q = W / b.width;
  scn = { y0: (a.top - b.top) * q, y1: (a.bottom - b.top) * q };
}
addEventListener("resize", () => (scn = null));
function mSprite(w, sil) {
  const k = w + (sil ? "s" : "");
  if (mSpr[k]) return mSpr[k];
  const q = document.createElement("canvas");
  q.width = q.height = 360;
  shootTo(q, w > 4 ? 38 : 32, () => foe(mPosed("boss", w, 16)), sil ? "#0b0613" : 0);
  return (mSpr[k] = q);
}
const mTri = (v) => Math.abs((((v % 2) + 2) % 2) - 1);
function homeScene(px) {
  if (!$("ov").hidden || mpOn) return;
  if (mTab != "hm" || $("home").hidden) home(); // a page closed itself
  hdCheck();
  if (!$("ov").hidden) return;
  const v = mpHomeV() - 1,
    inf = v == INF_VW - 1,
    w = inf ? 3 : v,
    lock = inf ? S.wu < 2 : v >= S.wu;
  if (bgW != w) ground(w);
  const L = inf ? WORLDS.map((_, i) => mSprite(i, i >= S.wu)) : [mSprite(w, lock)];
  if (!scn) layScene();
  cam = 0;
  g.setTransform(px, 0, 0, px, 0, 0);
  floor();
  const { y0, y1 } = scn,
    h = y1 - y0,
    z = cl(h / 175, 1, 1.9),
    cy = y1 - 42 * z,
    c = inf ? "#c79bff" : WORLDS[w].ui;
  add(1);
  glow(c, W / 2, y0 + h * 0.36, h * 0.85, lock ? 0.75 : 0.5);
  add(0);
  if (typeof nsHome == "function") nsHome(y0, h); // the Black Sun, sun.js
  if (inf)
    L.forEach((q, i) => {
      const a = T * 0.25 + (i * TAU) / L.length,
        s = 66 + Math.sin(a) * 16;
      g.drawImage(q, W / 2 + Math.cos(a) * 128 - s / 2, y0 + h * 0.36 + Math.sin(a) * h * 0.2 - s / 2, s, s);
    });
  else {
    const s = Math.min(290, h * 0.98) * (1 + Math.sin(T * 1.4) * 0.012);
    g.drawImage(L[0], W / 2 - s / 2, y0 + h * 0.36 - s / 2 + Math.sin(T * 1.4) * 4, s, s);
  }
  // your starting spell, already bouncing around
  add(1);
  const sc = COL[S.st];
  for (let i = 0; i < 3; i++)
    for (let j = calm ? 1 : 7; j--; ) {
      const t = T * 0.34 + i * 0.71 - j * 0.012,
        x = 14 + mTri(t * 1.7 + i) * (W - 28),
        y = y0 + mTri(t * 1.13 + i * 0.4) * (h * 0.8);
      glow(sc, x, y, 15 - j * 1.6, 1 - j * 0.13);
      if (!j) glow("#ffffff", x, y, 6);
    }
  for (const d of dust) {
    d.y += (w == 1 ? 0.4 : w == 2 ? -0.5 : -0.12) * d.s;
    if (d.y < -8) d.y = H;
    if (d.y > H + 8) d.y = -6;
    glow(THEME[w].dust, d.x + Math.sin(T * 0.7 + d.p) * 6, d.y, 5 * d.s + 2, 0.35 + 0.35 * Math.sin(T * 2 + d.p));
  }
  add(0);
  aim = -Math.PI / 2 + 0.3 + Math.sin(T * 0.7) * 0.35;
  g.setTransform(px * z, 0, 0, px * z, px * (W / 2 - z * GX), px * (cy - z * (K + 44)));
  wizard();
}

/* ---------- Spells for sale ---------- */
const BACKB = '<button class="bk_" data-home aria-label="Back"><svg viewBox="0 0 20 20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round" d="M12.500 3 5.500 10l7 7"/></svg></button>', // for pages opened from the home screen
  mHead = (h, r = "", back) => `<div class="skh">${back ? BACKB : ""}<h2>${h}</h2>${r}</div>`,
  mSeg = (L, cur) =>
    `<div class="seg">${L.map(([k, n, b]) => `<button data-go="${k}" class="${k == cur ? "on" : ""}">${n}${b ? "<i></i>" : ""}</button>`).join("")}</div>`;
let bkC = null; // the class the spell book shows
function book(k) {
  if (!k) {
    const g = wish();
    bkC ??= SPELLS[g || S.st].cl; // opens at the spell you are saving for
    show(
      `${mHead("Spells", ess(S.e))}${g ? wishCard() : `<p class="lead">You know every spell there is.</p>`}${fuBookBtn()}<div class="sct">${Object.entries(CLASSES)
        .map(([c, C]) => {
          const L = byClass(c),
            n = L.filter(known).length;
          return `<button data-c_="${c}" style="--c:${C.c}" class="${c == bkC ? "on" : ""}"><b>${C.n}</b><small>${n} of ${L.length}</small>${L.some((q) => !known(q) && S.e >= price(q)) ? "<i></i>" : ""}</button>`;
        })
        .join("")}</div><div class="spg">${byClass(bkC)
        .map((q) => {
          const own = known(q),
            m = mlv(q),
            p = price(q);
          return `<button data-k="${q}" class="${own ? "own_" : S.e >= p ? "buy_" : "far_"}">${ico(SPELLS[q])}<span><b>${SPELLS[q].n}</b><small>${own ? (S.st == q ? "Starter" : m ? "Mastery " + m : "Learned") : `${gemI}${p}${S.goal == q ? ", saving" : ""}`}</small></span></button>`;
        })
        .join("")}</div>`,
      "tight sk bk",
    );
    $("ov").onclick = (e) => {
      if (e.target.closest("[data-fub]")) return fuBook();
      const q = e.target.closest("[data-k]")?.dataset.k || e.target.closest("[data-wish]")?.dataset.wish,
        c = e.target.closest("[data-c_]")?.dataset.c_;
      if (q) book(q);
      else if (c) {
        bkC = c;
        sfx("tap");
        book();
      }
    };
    return;
  }
  bkC = SPELLS[k].cl;
  let sel = [0, 5],
    just = 0;
  const s = SPELLS[k],
    p = price(k),
    d = () => {
      const [b, t] = sel,
        N = s.tree[b][t],
        own = known(k),
        m = mlv(k);
      show(
        `<div class="bigic ${just ? "pop" : ""}" style="--c:${COL[k]}">${ico(s)}</div><h2>${s.n}</h2><p>${just ? "Learned for good. Find it in Skills during a run." : TIERS[s.tier || 0].n + " " + CLASSES[s.cl].n.toLowerCase() + " spell. " + s.t}</p><div class="det"><b>${N[0]}</b> <em>${s.tree[b][0]} ${t}</em><p>${N[1]}</p></div>${treeHTML(k, null, sel)}${
          own
            ? `<div class="mst"><b>Mastery ${m}</b><span class="bar"><i style="transform:scaleX(${m < 25 ? (S.ms[k] || 0) / mNext(k) : 1})"></i></span><small>+${m * 3}% damage forever. ${m < 25 ? mNext(k) - (S.ms[k] || 0) + " kills to the next level." : "Complete."}</small></div>`
            : `<div class="bar big"><i style="transform:scaleX(${cl(S.e / p, 0, 1)})"></i><span>${S.e} of ${p} essence</span></div>`
        }<div class="stk">${
          own
            ? `<button class="go ${S.st == k ? "off" : ""}" data-st>${S.st == k ? "You start with this" : "Start runs with this"}</button>`
            : S.e >= p
              ? `<button class="go" data-get>Learn for good: ${p}</button>`
              : `<button class="go ${S.goal == k ? "off" : ""}" data-goal>${S.goal == k ? "Saving up for this" : "Save up for this"}</button>`
        }<button class="alt" data-x>Back</button></div>`,
        "tight",
      );
      just = 0;
    };
  d();
  $("ov").onclick = (e) => {
    const n = e.target.closest("[data-n]")?.dataset.n;
    if (n) {
      sel = n.split(",").map(Number);
      d();
    } else if (e.target.closest("[data-get]")) {
      if (S.e >= p) {
        S.e -= p;
        S.sp[k] = 1;
        just = 1;
        featCheck(1);
        save();
        sfx("learn");
        d();
        setTab("bk");
      }
    } else if (e.target.closest("[data-goal]")) {
      S.goal = k;
      save();
      d();
    } else if (e.target.closest("[data-st]")) {
      S.st = k;
      save();
      d();
    } else if (e.target.closest("[data-x]")) book();
  };
}

/* ---------- Ranks and feats ---------- */
const rewardPic = (q) => {
  const w = RW[q[0]](q[1]);
  return q[0] == "robe" ? mPic("robe:" + q[1]) : ico({ c: w[2], i: w[1] });
};
const rankSeg = (cur) => mSeg([["ranks", "Rewards"], ["feats", "Feats", featNew().length], ...(rdFound() ? [["road", "Road", rdDue().length]] : [])], cur);
let rkAll = 0;
function ranks() {
  const x = xpFor(S.rank),
    T0 = TRACK[S.rank],
    row = (q, i) => {
      const w = RW[q[0]](q[1]),
        ok = i < S.rank;
      return `<div class="fi ${ok ? "done" : "later"} ${q[0] == "ess" ? "" : "big_"}">${rewardPic(q)}<p><b>${w[0]}</b>${q[0] == "relic" ? "<br>" + RELICS[q[1]].t(one(q[1])) : ""}</p>${ok ? TICK : `<em>${i + 1}</em>`}</div>`;
    };
  show(
    `${mHead("Ranks", `<b>Rank ${S.rank}</b>`)}${rankSeg("ranks")}${
      T0
        ? `<div class="hero">${rewardPic(T0)}<p><small>Next, at rank ${S.rank + 1}</small><b>${RW[T0[0]](T0[1])[0]}</b>${T0[0] == "relic" ? RELICS[T0[1]].t(one(T0[1])) : ""}</p><div class="bar big"><i style="transform:scaleX(${cl(S.xp / x, 0, 1)})"></i><span>${S.xp} of ${x} xp</span></div></div><p class="lead">Every cast and every stage earns xp, win or lose.</p>`
        : `<p class="lead">Every rank earned. Nothing left to prove.</p>`
    }<div class="found">${TRACK.map((q, i) => (i > S.rank ? row(q, i) : "")).join("")}</div>${
      S.rank
        ? rkAll
          ? `<h3>Earned</h3><div class="found">${TRACK.map((q, i) => (i < S.rank ? row(q, i) : "")).join("")}</div>`
          : `<button class="alt" data-all>Show ${S.rank} earned</button>`
        : ""
    }`,
    "tight sk",
  );
  $("ov").onclick = (e) => {
    if (e.target.closest("[data-go=feats]")) feats();
    else if (e.target.closest("[data-go=road]")) rdPage();
    else if (e.target.closest("[data-all]")) {
      const y = $("ov").scrollTop;
      rkAll = 1;
      ranks();
      $("ov").scrollTop = y;
      rkAll = 0;
    }
  };
}
const lookName = ([kind, i]) => LOOKS[kind][i][0];
const featRow = (f) => {
  const v = Math.min(f.g, f.v()),
    c = S.fc[f.k];
  return `<div class="ft ${c ? "done" : ""}">${f.look ? mPic(f.look.join(":")) : ico({ c: c ? "#c98a00" : "#4a3a66", i: f.i })}<p><b>${f.n}</b><small>${f.t}</small>${
    c ? "" : `<span class="bar thin"><i style="transform:scaleX(${v / f.g})"></i></span><small class="rw">${fmt(v)} of ${fmt(f.g)}. +${f.e} essence${f.look ? " and " + lookName(f.look).toLowerCase() : ""}</small>`
  }</p>${c ? TICK : ""}</div>`;
};
function feats() {
  const paid = payFeats(),
    s = (f) => (S.fc[f.k] ? 3 : 2 - Math.min(0.99, f.v() / f.g)),
    L = [...FEATS].sort((a, b) => s(a) - s(b));
  show(
    `${mHead("Ranks", ess(S.e))}${rankSeg("feats")}${paidRow(paid)}<div class="found">${L.map(featRow).join("")}</div>`,
    "tight sk",
  );
  if (paid.length) sfx("rank");
  badges();
  $("ov").onclick = (e) => {
    if (e.target.closest("[data-go=ranks]")) ranks();
    else if (e.target.closest("[data-go=road]")) rdPage();
  };
}

/* ---------- Gear: is it better than what I wear? ---------- */
const GW = { dmg: 1, hp: 0.8, crit: 1.5, luck: 0.7, bounce: 6, bolts: 14 }, // what one point of each is worth
  power_ = (it) => Math.round(it.a.reduce((s, [k, v]) => s + v * GW[k], 0)),
  GU = { dmg: "% damage", hp: " health", crit: "% crit", luck: "% luck", bounce: " bounces", bolts: " shots" },
  gearName = (it) => QUAL[it.q] + " " + GEAR[it.s].b[it.b].n.toLowerCase();
// differences in the extras between a piece and the one you wear
function gearDiff(it) {
  const D = {};
  for (const [k, v] of it.a) D[k] = (D[k] || 0) + v;
  for (const [k, v] of S.eq[it.s].a) D[k] = (D[k] || 0) - v;
  return Object.entries(D).filter((q) => q[1]);
}
const verdict = (it) => {
  const d = power_(it) - power_(S.eq[it.s]);
  return d > 0 ? ["up", "Better"] : d < 0 ? ["down", "Weaker"] : ["even", "Even"];
};
const diffHTML = (it) =>
  `<span class="dif">${gearDiff(it)
    .map(([k, v]) => `<u class="${v > 0 ? "up" : "down"}">${v > 0 ? "+" : ""}${v}${GU[k]}</u>`)
    .join("")}</span>`;
const gearLine = (it) =>
  ({ up: "Better than the one you wear. Put it on after this run.", even: "As strong as the one you wear.", down: "Weaker than the one you wear." })[verdict(it)[0]];
const wear = (it) => {
  const i = S.inv.indexOf(it);
  if (i < 0) return;
  S.inv[i] = S.eq[it.s];
  S.eq[it.s] = it;
  delete it.nw;
  delete S.inv[i].nw;
  save();
  sfx("gold");
};
let gSlot = "wand";
const gearSeg = (cur) => mSeg([["gear", "Gear"], ["ups", "Boosts"], ["looks", "Looks"]], cur), // wizards are picked on the home screen
  gearGo = (e) => {
    const k = e.target.closest("[data-go]")?.dataset.go;
    if (k) ({ gear: gearPage, ups: upsPage, looks: looksPage })[k]();
    return k;
  };
function gearPage(sl = gSlot) {
  gSlot = sl;
  const mine = S.eq[sl],
    all = S.inv.filter((i) => i.s == sl).sort((a, b) => power_(b) - power_(a) || b.q - a.q),
    junk = all.filter((i) => i.q < 2 && power_(i) <= power_(mine)),
    val = (i) => 5 + i.q * 8;
  show(
    `${mHead("Gear", ess(S.e))}${gearSeg("gear")}<div class="slots">${SLOTS.map((k) => {
      const it = S.eq[k],
        n = S.inv.filter((i) => i.s == k && power_(i) > power_(it)).length;
      return `<button data-s="${k}" class="g${it.q} ${k == sl ? "on" : ""}">${ico(GEAR[k].b[it.b])}<b>${GEAR[k].n}</b>${n ? "<i></i>" : ""}</button>`;
    }).join("")}</div><div class="gi g${mine.q} worn">${ico(GEAR[sl].b[mine.b])}<p><b>${gearName(mine)}</b><small>${gearT(mine)}</small></p><em>Wearing<br><b>${power_(mine)}</b> power</em></div>${
      all.length ? "" : `<p class="lead">Nothing to swap yet. Every boss drops gear, elites sometimes do, and it is yours for good.</p>`
    }${all
      .map((it, j) => {
        const v = verdict(it);
        return `<button class="gi g${it.q} ${v[0]}_" data-g="${j}">${ico(GEAR[sl].b[it.b])}<p><b>${gearName(it)}${it.nw ? " <i>New</i>" : ""}</b>${it.b != mine.b ? `<small>${GEAR[sl].b[it.b].t}</small>` : ""}${diffHTML(it)}</p><em class="${v[0]}">${v[1]}<br><b>${power_(it)}</b> power</em></button>`;
      })
      .join("")}${junk.length ? `<button class="alt" data-j>Melt ${junk.length} weaker plain and fine: +${junk.reduce((a, i) => a + val(i), 0)} essence</button>` : ""}`,
    "tight sk",
  );
  for (const i of all) delete i.nw;
  $("ov").onclick = (e) => {
    if (gearGo(e)) return;
    const s = e.target.closest("[data-s]")?.dataset.s,
      j = e.target.closest("[data-g]")?.dataset.g;
    if (s) gearPage(s);
    else if (e.target.closest("[data-j]")) {
      S.e += junk.reduce((a, i) => a + val(i), 0);
      S.inv = S.inv.filter((i) => !junk.includes(i));
      save();
      sfx("path");
      gearPage();
    } else if (j != null) {
      wear(all[j]);
      gearPage();
    }
    badges();
  };
}
const gearSheet = gearPage;
function upsPage() {
  const NM = { dmg: ["Damage", (v) => "+" + Math.round((1.06 ** 1 - 1) * 100 * v) + "%"], hp: ["Health", (v) => "+" + 8 * v], luck: ["Luck", (v) => "+" + 5 * v + "%"] };
  show(
    `${mHead("Gear", ess(S.e))}${gearSeg("ups")}<p class="lead">Permanent. They count in every run from now on.</p>${Object.entries(UPS)
      .map(([k, u]) => {
        const n = S.up[k],
          mx = n >= 50,
          ok = !mx && S.e >= cost(k);
        return `<div class="gi ups">${ico(u)}<p><b>${NM[k][0]} <small>level ${n} of 50</small></b><small>Now ${NM[k][1](n)}${mx ? "" : ", next " + NM[k][1](n + 1)}</small><span class="bar thin"><i style="transform:scaleX(${n / 50})"></i></span></p><button data-u="${k}" class="${ok ? "ok" : "off"}">${mx ? "Max" : gemI + cost(k)}</button></div>`;
      })
      .join("")}<p class="lead">Luck means better relics, more elites and more loot goblins.</p>`,
    "tight sk",
  );
  $("ov").onclick = (e) => {
    if (gearGo(e)) return;
    const k = e.target.closest("[data-u]")?.dataset.u;
    if (k && S.up[k] < 50 && S.e >= cost(k)) {
      S.e -= cost(k);
      S.up[k]++;
      save();
      sfx("buy");
      upsPage();
      badges();
    }
  };
}
let lkWant = "";
function looksPage() {
  const tile = (kind, i, n, ok, how) =>
    `<button data-l="${kind}:${i}" class="${(kind == "robe" ? S.robe : S.look[kind] || 0) == i ? "on" : ""} ${ok ? "" : "lkw"}">${mPic(kind + ":" + i)}<b>${n}</b>${ok ? "" : `<small>${how}</small>`}</button>`;
  show(
    `${mHead("Gear")}${gearSeg("looks")}<div class="me">${mPic("me:0")}<p>${lkWant || "Just for show. Earn more with ranks and feats."}</p></div>${[
      ["fam", "Companions"],
      ["hat", "Hats"],
      ["staff", "Staff light"],
    ]
      .map(([kind, t]) => `<h3>${t}</h3><div class="looks n${LOOKS[kind].length}">${LOOKS[kind].map((q, i) => tile(kind, i, q[0], lookOk(kind, i), LOCK)).join("")}</div>`)
      .join("")}<h3>Robes</h3><div class="looks">${ROBES.map((q, i) => tile("robe", i, q[0], S.rank >= robeRank(i), "Rank " + robeRank(i))).join("")}</div>`,
    "tight sk",
  );
  lkWant = "";
  $("ov").onclick = (e) => {
    if (gearGo(e)) return;
    const l = e.target.closest("[data-l]")?.dataset.l;
    if (!l) return;
    const [kind, i] = l.split(":"),
      y = $("ov").scrollTop;
    if (kind == "robe") {
      if (S.rank >= robeRank(+i)) S.robe = +i;
      else lkWant = `${ROBES[i][0]} robe. Reach rank ${robeRank(+i)}.`;
    } else if (lookOk(kind, +i)) S.look[kind] = +i;
    else {
      const f = lookFeat(kind, +i);
      lkWant = featOk(f) ? `${LOOKS[kind][i][0]}. Done: claim it under Ranks, Feats.` : `${LOOKS[kind][i][0]}. ${f.t}: ${fmt(Math.min(f.g, f.v()))} of ${fmt(f.g)}.`;
    }
    save();
    looksPage();
    $("ov").scrollTop = lkWant ? 0 : y;
  };
}

/* ---------- Reference page ---------- */
function howTo() {
  const R_ = (o, a, b) => `<div class="fi">${ico(o)}<p><b>${a}</b><br>${b}</p></div>`;
  show(
    `<h2>How it works</h2><div class="found">${R_({ c: "#e0405e", i: I.skull }, "Number on an enemy", "Casts left until it hits you. Red is next.")}${R_({ c: "#7d1029", i: I.heart }, "Red on your health", "What you lose after this cast if nobody falls.")}${R_({ c: "#b48a52", i: I.bolt }, "Candles", "Casts left on this stage.")}${R_({ c: "#3569b8", i: I.shield }, "Shields", "Each hit takes 1 off. Break one and that enemy takes 50% more damage this cast.")}${R_({ c: "#b08a1a", i: I.ring }, "Gold target", "Kill it this cast to charge your power.")}${R_({ c: "#2f6f8f", i: I.eye }, "Same line twice", "From stage 4 on, enemies where your last cast went raise shields. Aim elsewhere.")}${R_({ c: "#1b8f86", i: I.star }, "Skills", "Each cast earns a point. You can always refund them all.")}${R_({ c: "#b08a1a", i: I.chest }, "Relics", "They last for the run and stack. Three of the same turn gold.")}${R_({ c: "#7348b8", i: I.gem }, "Kept for good", "Essence, gear, ranks and feats.")}</div><button class="go" data-x>Back</button>`,
  );
  $("ov").onclick = (e) => {
    if (e.target.closest("[data-x]")) settings();
  };
}

/* ---------- Choosing a path or a pact ---------- */
// where you are in this world, numbered, so it is plain that the boss is the 5th. ahead: choosing the way on, so after a boss the next five
const stageDots = (ahead) => {
  const st = ahead && run.st % 5 == 4 ? run.st + 1 : run.st,
    n = st > run.st ? -1 : st % 5,
    at = run.inf ? st - (st % 5) : 0;
  return `<div class="dots" role="img" aria-label="${run.inf ? "Floor" : "Stage"} ${run.st + 1} cleared, the boss is ${at + 5}">${[0, 1, 2, 3, 4]
    .map((i) => {
      const c = i <= n ? "on" : i == n + 1 ? "nx" : "";
      return i == 4 ? `<span class="${c}">${mPic("foe:boss:" + (run.inf ? infBoss(st) : run.w) + ":0")}<i>${at + 5}</i></span>` : `<i class="${c}">${at + i + 1}</i>`;
    })
    .join("")}</div>`;
};
function pathPick(op) {
  const boss = run.inf ? (run.st + 1) % 5 == 4 : stgNext()?.boss;
  if (boss) {
    next();
    return;
  }
  mode = "menu";
  ui();
  if (!op) {
    op = [];
    const T = Object.keys(TWISTS).filter((k) => k != run.lastTw && !run.hr?.[k]),
      Z = Object.keys(PRIZES);
    while (op.length < 3) {
      const tw = T.splice((R() * T.length) | 0, 1)[0],
        pz = any(Z.filter((z) => !op.some((o) => o.pz == z) && !(z == "ess" && cpOwe(0)) && !(z == "gear" && cpOwe(2)) && !(z == "heal" && (run.hp > maxHp() * 0.85 || !modx("heal")))));
      op.push({ tw, pz });
    }
    rdOffer(op);
  }
  op = rbPaths(op);
  sfx("path");
  show(
    found() +
      `${stageDots(1)}<h2>${rbPathHead()}</h2><p>Harder paths pay better.</p>${rdNote()}` +
      op
        .map((o, i) => {
          if (o.sp) return rdPath(o, i);
          const t = TWISTS[o.tw],
            z = PRIZES[o.pz];
          return `<button class="card path hd${t.h}" style="animation-delay:${i * 0.06}s" data-c="${i}">${ico(t)}<b>${t.n} <em class="h${t.h}">${["", "Easy", "Hard", "Brutal"][t.h]}</em></b><small>${t.t}</small><span class="pz">${ico(z)}<span>${z.n(t.h)}</span></span></button>`;
        })
        .join(""),
  );
  pick(op, (o) => {
    if (o.sp) return rdEnter(o.sp);
    if (rbPath(o, op)) return;
    run.path = o;
    run.lastTw = o.tw;
    next();
  });
}
function pactPick(op) {
  mode = "menu";
  ui();
  const p = Object.keys(PACTS).filter((k) => !run.pacts[k]);
  if (!p.length) {
    next();
    return;
  }
  if (!op) {
    op = [];
    while (op.length < 2 && p.length) op.push({ pact: p.splice((R() * p.length) | 0, 1)[0] });
  }
  sfx("pact");
  show(
    `<h2>Make a pact</h2><p>It lasts for the rest of the run. You have to pick one.</p>` +
      op
        .map((o, i) => {
          const r = PACTS[o.pact],
            L = r.t.split(". ").map((q) => q.replace(/\.$/, "")),
            bad = o.pact == "swarm" ? 0 : o.pact == "doors" ? -1 : 1;
          return `<button class="card pact" style="animation-delay:${i * 0.08}s;--c:${r.c}" data-c="${i}">${ico(r)}<b>${r.n}</b><span class="deal">${[...L.keys()]
            .sort((a, b) => (a == bad) - (b == bad))
            .map((j) => `<span class="${j == bad ? "bad" : "good"}">${L[j]}</span>`)
            .join("")}</span></button>`;
        })
        .join(""),
  );
  pick(op, (o) => {
    run.pacts[o.pact] = 1;
    run.hp = Math.min(run.hp, maxHp());
    calc();
    next();
  });
}

/* ---------- End of a world, end of a run ---------- */
const tile_ = (n, t) => `<div><b>${n}</b>${t}</div>`;
function highlights() {
  return `<div class="hl">${tile_(fmt(Math.round(run.hi || 0)), "Biggest hit")}${tile_(run.bk || 0, "Best cast, kills")}${tile_(run.kills, "Kills in all")}</div>`;
}
function worldDone() {
  mode = "menu";
  const w = run.w,
    nm = world().n,
    inf = S.wu < 2 && w == 0,
    first = !run.loop && S.wu < w + 2;
  run.from = 0; // whoever began inside this world has the whole next one before them
  S.wu = Math.max(S.wu, Math.min(WORLDS.length, w + 2));
  run.foes = foes = [];
  run.hp = Math.min(maxHp(), run.hp + Math.round(maxHp() * 0.4 * modx("heal")));
  essence(25);
  run.chests.push(2);
  run.todo = [...hdStep(), "chest", ...(fuDue(w + 1) ? ["fuse"] : []), "world"];
  featCheck();
  keep(1);
  ui();
  sfx("world_clear");
  const nx = WORLDS[w + 1];
  show(
    `<div class="fallen" style="--c:${WORLDS[w].ui}">${mPic("foe:boss:" + w + ":0")}</div><h2>${nm} is free</h2><p>${!nx ? "The last page is turned. The worlds return, far stronger." : WORLDS[w].boss + " falls." + (modx("heal") ? " You heal 40% of your health." : "")}</p>${highlights()}${found()}${
      inf
        ? '<div class="found"><div class="fi unlocked">' + ico({ c: "#7a3fa8", i: I.loop }) + "<p><b>Infinite mode unlocked</b><br>Find it on the home screen. No worlds, no end.</p></div></div>"
        : ""
    }${nx ? `<div class="nextw" style="--c:${nx.ui}">${mPic("foe:boss:" + (w + 1) + ":1")}<p><small>${first ? "New world" : "Next world"}</small><b>${nx.n}</b>${nx.boss} waits at its 5th stage.</p></div>` : ""}${hdNear()}<div class="stk"><button class="go" data-c="0">${!nx ? "Go again, harder" : "On to " + nx.n}</button></div>`,
  );
  menu = { op: [1], cb: () => next() };
  $("ov").onclick = (e) => {
    if (e.target.closest("[data-c]")) {
      menu = null;
      run.found = [];
      next();
    }
  };
}
// three worlds of stages with you and your best marked on them
function trackHTML(at, best, inf) {
  const s = Math.max(0, Math.floor(at / 5) * 5 - 5),
    n = 15,
    bi = best, // the stage your best run reached
    name = (i) => (inf ? "Floor " + (i + 1) : (Math.floor(i / 5) % WORLDS.length) + 1 + "-" + ((i % 5) + 1)),
    X = (i) => ((cl(i, s, s + n - 1) - s + 0.5) / n) * 100;
  let h = "";
  for (let i = s; i < s + n; i++)
    h += `<i class="${i < at ? "on" : i == at ? "me_" : ""} ${i % 5 == 4 ? "bs" : ""}" style="--c:${WORLDS[Math.floor(i / 5) % WORLDS.length].ui};--d:${(0.25 + (i - s) * 0.05).toFixed(2)}s"></i>`;
  const lab = (i, c, t) => {
    const x = X(i);
    return `<span class="${c}" style="${x > 60 ? "right:" + (100 - x - 3) : "left:" + (x - 3)}%">${t}</span>`;
  };
  return `<div class="trk"><div class="tl">${lab(at, "you", "You: " + name(at))}</div><div class="tn">${h}</div><div class="tl">${best ? lab(bi, "bst", bi > s + n - 1 ? "Best: " + name(bi) + ", further on" : "Best: " + name(bi)) : ""}</div></div>`;
}
function over() {
  proudOff();
  mode = "menu";
  ui();
  S.run2 = null;
  fire_("over");
  const inf = run.inf,
    best = run.best0 ?? 0,
    at = inf ? run.st : D(),
    rec = at > best && at > 0 && !run.dp;
  if (inf) S.bi = Math.max(S.bi, run.st);
  top_("hit", run.hi || 0);
  top_("combo", run.bk || 0);
  featCheck(1);
  save();
  const got0 = S.e,
    paid = payFeats();
  sfx("death");
  foes = [];
  shots = [];
  cam = 0;
  menu = { dead: 1 };
  const by = run.by,
    who = by && (by.k == "boss" ? WORLDS[by.w].boss : FOE_N[by.k]),
    tip = by && FOES[by.k].h,
    r0 = run.rank0,
    x0 = run.xp0,
    e0 = Math.max(0, got0 - run.got),
    cp = cpOf(run.cp) ? run.cp : 0;
  const draw_ = () => {
    const G = S.inv.filter((i) => i.nw && power_(i) > power_(S.eq[i.s])).sort((a, b) => power_(b) - power_(a)),
      G1 = G.slice(0, 1); // the best find; the rest waits under Gear
    show(
      `<h2>${rec ? "New best!" : "Your light fades"}</h2>${by ? `<div class="killer">${mPic(`foe:${by.k}:${by.w}:0`)}<p><b>${who} got you for ${by.q}</b>${tip ? `<small>${tip}</small>` : ""}</p></div>` : ""}${run.dp ? dpTrack() : trackHTML(at, best, inf)}<div class="gain"><div class="xpl"><span id="xr">Rank ${S.rank}</span><span id="xt">+${run.xpg} xp</span></div><div class="bar big"><i id="xb" style="transition:none;transform:scaleX(${S.rank < 50 ? cl(S.xp / xpFor(S.rank), 0, 1) : 1})"></i></div><p id="xn">${nextRank(S.rank)}</p><p class="gem_">${gemI}<b id="en">${S.e}</b><span>+${run.got} essence</span></p></div>${paidRow(paid)}<div id="wc">${wishCard()}</div>${hdNear()}${G1.map(
        (it) => `<button class="gi g${it.q} up_" data-wear="${S.inv.indexOf(it)}">${ico(GEAR[it.s].b[it.b])}<p><b>${gearName(it)}</b>${diffHTML(it)}</p><em class="up">Better<br>Wear it</em></button>`,
      ).join("")}<div class="stk ${cp ? "cps" : ""}">${
        cp ? `<button class="go" data-cp>${cpBtn(cp)}</button><button class="alt" data-n>New run</button>` : `<button class="go" data-n>${run.dp ? "Depth " + run.dp + " again" : "New run"}</button>`
      }<button class="alt" data-h>Home</button></div>`,
      "tight dead",
    );
  };
  draw_();
  tally(r0, x0, e0);
  $("ov").onclick = (e) => {
    const t = (q) => e.target.closest(q),
      y = $("ov").scrollTop;
    if (t("[data-cp]")) wzLeave(() => wipe(() => cpGo(cp)));
    else if (t("[data-n]")) wzLeave(() => wipe(() => newRun(run?.dp ? { w: run.w, dp: run.dp } : { inf })));
    else if (t("[data-h]")) wzLeave(() => wipe(goHome));
    else if (t("[data-wish]")) toSpell(t("[data-wish]").dataset.wish);
    else if (t("[data-wear]")) {
      tal++;
      wear(S.inv[t("[data-wear]").dataset.wear]);
      draw_();
      $("ov").scrollTop = y;
    }
  };
}
const nextRank = (r) => (TRACK[r] ? `Rank ${r + 1}: ${RW[TRACK[r][0]](TRACK[r][1])[0]}` : "Every rank earned");
let tal = 0;
// fills the xp bar rank by rank and counts the essence up
function tally(r0, x0, e0) {
  if (calm || r0 == null) return;
  const id = ++tal,
    all = run.xpg,
    e1 = S.e,
    t0 = performance.now() + 500;
  let shown = r0;
  const at = (n) => {
    let r = r0,
      x = x0 + n;
    while (r < S.rank && x >= xpFor(r)) x -= xpFor(r++);
    return [r, x];
  };
  const f = (t) => {
    if (id != tal || !$("xb")) return;
    const q = cl((t - t0) / (900 + Math.min(1500, (S.rank - r0) * 300)), 0, 1),
      z = 1 - (1 - q) ** 2,
      [r, x] = q == 1 ? [S.rank, S.xp] : at(all * z);
    $("xb").style.transform = `scaleX(${r < 50 ? cl(x / xpFor(r), 0, 1) : 1})`;
    $("xr").textContent = "Rank " + r;
    $("xt").textContent = "+" + Math.round(all * z) + " xp";
    $("en").textContent = Math.round(e0 + (e1 - e0) * z);
    if (r != shown) {
      shown = r;
      $("xn").textContent = "Rank up: " + RW[TRACK[r - 1][0]](TRACK[r - 1][1])[0];
      $("xr").closest?.(".gain")?.animate?.([{ boxShadow: "0 0 0 3px #5ff5e0, 0 0 30px #5ff5e0" }, { boxShadow: "0 0 0 0 #5ff5e000" }], 700);
      sfx("rank");
    } else if (x - (f.x || 0) > 14) {
      f.x = x;
      snd(500 + z * 500, 0.04, "sine", 0.03, 700 + z * 500);
    }
    if (q < 1) requestAnimationFrame(f);
    else if (S.rank == r0) $("xn").textContent = nextRank(S.rank);
  };
  f(t0 - 1);
}

/* ---------- Pause ---------- */
function pauseMenu() {
  show(`<h2>Paused</h2>${wzLine()}${chips() ? `<h3>Relics</h3>${chips()}` : ""}${rsPause()}<button class="alt wide" data-o>Options</button><div class="stk"><button class="go" data-g>Resume</button><button class="alt" data-h>Leave</button></div>`);
  $("ov").onclick = (e) => {
    if (e.target.closest("[data-g]")) {
      mode = pm;
      ui();
    } else if (e.target.closest("[data-o]")) settings();
    else if (e.target.closest("[data-h]")) {
      if (pm != "aim" && pm != "enter") {
        // the cast will be played again, so hand back what it earned
        JSON.parse(earned).forEach((v, i) => (S[EARN[i]] = v));
        save();
      }
      wipe(goHome);
    }
  };
}
function goHome() {
  proudOff();
  foes = [];
  shots = [];
  line = [];
  beams = [];
  boomQ = [];
  things = [];
  lates = [];
  picks = [];
  objs = [];
  wind = 0;
  run = null;
  over_ = 0;
  banner = null;
  menu = null;
  mode = "home";
  curl = XL = 0;
  XR = W;
  PX = GX;
  setLen(1);
  cam = 0;
  if (S.w0 > S.wu) S.w0 = 1;
  ground(mpHomeV() == INF_VW ? 3 : mpHomeV() - 1);
  ui();
}

/* The play screen itself is in ui.js */
function ui() {
  const ho = mode == "home";
  $("stage").classList.toggle("athome", ho);
  $("tabs").hidden = !ho || !played();
  $("home").hidden = !ho;
  $("hud").hidden = ho;
  $("fire").hidden = $("rage").hidden = ho || mode == "menu";
  if (!ho && run && pwHide()) $("rage").hidden = true;
  $("skb").disabled = mode != "aim" && mode != "enter";
  if (mode != "menu") $("ov").hidden = true;
  $("fire").disabled = mode != "aim";
  $("fire").querySelector("span").textContent = mode == "fire" ? "Casting" : mode == "march" ? "Their turn" : "Cast";
  if (ho) home();
  hk = "";
  hud();
}

/* ---------- First-run tips: one at a time, next to the thing they are about, never in the way ----------
   [id, where, text, when to show it, when it has done its job] */
let tipNow = null,
  tipA = 0,
  tipT = 0,
  tipC = -1;
// in a first run the power and the Skills button come when their turn has come
const pwHide = () => !S.tip.all && !S.tip.over && run.casts < 3 && !S.f.over,
  skHide = () => !S.tip.all && !S.tip.skill && run.casts < 2;
const TIPS = [
  ["aim", "mid swipe", "Drag to aim", () => mode == "aim" && !run.casts, () => mode != "aim" || Math.abs(aim - tipA) > 0.12],
  ["cast", "fire", "Now tap Cast", () => mode == "aim" && !run.casts && !drag, () => mode != "aim"],
  ["num", "mid", "Numbers count down. At 0 they hit you.", () => mode == "aim" && run.casts == 1, () => mode != "aim"],
  ["skill", "skill", "You have skill points. Spend them here.", () => mode == "aim" && run.casts > 1 && buys().length > 0, () => mode != "aim"],
  ["bank", "mid", "Try a wall first. Every bounce adds damage.", () => mode == "aim" && run.casts > 3, () => mode != "aim"],
  ["hurt", "mid", "Red numbers hit you next. Stop them first.", () => mode == "aim" && run.hp < maxHp() * 0.9, () => mode != "aim"],
  ["over", "rage", "This is your power. Tap it, then cast.", () => mode == "aim" && pwReady() && run.casts > 2, () => over_ > 0 || mode != "aim"],
];
function mTips() {
  if (S.tip.all) return;
  const b = $("tip");
  if (tipNow) {
    if (!run || mode == "home" || tipNow[4]() || (tipNow[1] == "mid" && T - tipT > 6)) {
      // the skill tip comes back until the screen has been opened
      if (run && (tipNow[0] != "skill" || mode == "menu")) S.tip[tipNow[0]] = 1;
      if (TIPS.every((q) => S.tip[q[0]])) S.tip.all = 1;
      tipNow = null;
      b.hidden = true;
    }
    return;
  }
  if (!run || mode != "aim") return;
  const t = TIPS.find((t) => !S.tip[t[0]] && t[3]());
  if (!t || (tipC == run.casts && run.casts)) return; // at most one for each cast
  tipC = run.casts;
  tipNow = t;
  tipA = aim;
  tipT = T;
  hint = "";
  b.className = t[1];
  b.innerHTML = t[2] + (t[0] == "aim" ? "<i></i>" : "");
  b.hidden = false;
}
