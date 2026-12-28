/* Hexbound: choosing a wizard on the home screen, their page, and the path of ten steps you climb by playing them.
   Loaded after wizards.js, powers.js and wizards2.js. */
const W6NEED = [5, 10, 15, 25, 35, 50, 70, 95, 125, 160], // points for each step. A stage gives its world's number, a boss 3 more
  W6SUM = W6NEED.map((_, i) => W6NEED.slice(0, i + 1).reduce((a, b) => a + b, 0)),
  W6PAY = { 1: 20, 3: 40, 5: 60, 7: 100, 9: 250 }, // essence; the even steps change how the wizard plays
  W6CD = { wren: 1, bram: 1, orla: 1, gus: 1 }; // whose power is ready a cast sooner from step 4 on
/* What the steps 2, 4, 6, 8 and 10 do. The rules themselves are asked for with w6(k, n), here and in wizards.js, powers.js, wizards2.js */
const W6P = {
  wren: ["The first cast of every stage flies through 2 more enemies", "Two lines is ready every 3 casts", "After a cast that defeats nobody, the next hits 40% harder", "2 more rerolls each run", "Two lines becomes three: one more flies between them"],
  tansy: ["Enemies dragged by Rake take 25% more damage", "Rake reaches much farther", "The big last shot bursts into 3 small ones on its first hit", "Spells deal only 15% less damage", "Every cast ends with two big shots"],
  bram: ["Each cast on a stage bounces once more than the one before", "Still hour is ready every 5 casts", "Clear a stage before the last cast: 1 skill point", "Spells deal only 15% less damage", "The last cast of every stage flies twice"],
  gale: ["Whoever was blown back takes 15% more damage", "Great gust also hurts everyone it moves", "Every kill blows back the enemies around it", "Spells deal only 5% less damage", "On every new stage the closest row starts a step further away"],
  juno: ["Lightning opens at the 3 closest enemies", "Live wire ties 8 enemies together", "Every fifth bounce of a spell calls lightning", "Only 1 fewer bounce", "Every third cast a storm strikes 8 enemies"],
  mabel: ["Every third bounce rings", "Toll rings wider", "Rings push enemies back", "Spells deal only 3% less damage", "Every sixth ring is the great bell, heard far around"],
  pim: ["Spells leave a portal straight toward an enemy", "Back door: spells bounce back twice", "The first portal a spell takes makes a copy of it", "Spells start only 10% weaker", "Opens one more pair of portals on every board"],
  pepper: ["The first shot of every cast has touched both edges already", "Steam pushes enemies back", "Blasts reach much wider", "Spells deal no less damage", "12 edge bounces in a cast: the pot boils over the 8 strongest enemies"],
  fitch: ["A 5 also hits 40% harder", "The bet needs only 20% of the enemies", "A 1 gives a reroll, once a stage", "Only 15% less health", "Rolls two dice and keeps the better one"],
  luma: ["Hangs a fourth lantern", "All lanterns lit: half a cast of charge for your power", "Every lantern gives a spell 1 more bounce", "Spells deal only 5% less damage", "The light burns hotter each time on the same stage"],
  orla: ["Reactions heal 1, up to 3 in a cast", "Kindred is ready every 3 casts", "Reactions leap to 2 enemies", "No fewer skill points after a stage", "Every tenth reaction in a cast sends a wave over the board"],
  gus: ["Leaves a third beam", "Tunnel is ready every 3 casts", "Obstacles never use up a bounce", "Spells deal only 5% less damage", "Every sixth obstacle hit brings rocks down on 3 enemies"],
  hobb: ["Twice as many bees can wait for you", "The honey pot is full of bees: 6 fly out at once", "A bee that defeats someone flies on", "Spells deal only 6% less damage", "Every tenth bee is a queen. She bursts"],
  rook: ["Defeat 5 enemies about to hit you: one cast of charge", "Calls 10 enemies", "Strikes back twice as hard and throws them back", "All others take only 10% less", "Enemies about to hit you burst when they fall"],
  noor: ["Hit the star after a bounce: 60% instead of 40%", "Alignment marks 5 enemies", "A fallen star bursts", "Spells deal only 5% less damage", "Every third star you fell brings down 6"],
  nix: ["At full health, kills charge the power instead", "Leftovers eats everyone below half health", "Below half health, spells hit 25% harder", "Only 15% less health", "Whoever is eaten lashes out at 2 others"],
  hugo: ["The ball grows with every bounce", "Boulder is even bigger", "When the ball stops it breaks into 3", "The ball hits 10% harder", "The ball comes back once from below"],
  sefa: ["With all 5 lights: 2 more bounces", "Not today turns away 8", "Being hit puts out only 2 lights", "Learns two new spells each run", "With all 5 lights a beam runs along your line first"],
  mort: ["Headstones stand two hits longer", "Wake the dead: 3 ghosts each", "Broken stones heal 1, up to 3 in a cast", "Spells deal only 6% less damage", "A ghost rises from every broken stone"],
  dot: ["Mirrored shots bounce twice more", "Fold hurts everyone who lands", "Hit from both sides: 75% more damage", "Spells deal no less damage", "One more strong shot flies straight up the middle"],
};
Object.assign(S.wzs, { p: {}, pd: {}, dd: {}, own: {}, rb: {}, ...S.wzs }); // p: points, pd: steps paid, dd: deed done, own: 0 starts with your spell, rb: robe
const w6Step = (k) => {
    if (S.wzs.lab != null) return S.wzs.lab; // tools/lab.js
    const p = S.wzs.p[k] || 0;
    let n = 0;
    while (n < 10 && p >= W6SUM[n]) n++;
    return n;
  },
  w6 = (k, n) => !!run && run.wz == k && !run.trl && !trNew && w6Step(k) >= n;
if (!WZI[S.wz]) S.wz = "wren";
if (!S.wzs.on) {
  // worlds freed before there were other wizards were freed by Wren
  [1, 2, 4, 6].forEach((w, i) => bestD() >= w * 5 && ((S.wzs.st.wren ??= {})[i] = 1));
  wzCheck(1);
  S.wzs.on = 1;
}
if (!S.wzs.w6) {
  // the five stars of before: each one is worth two steps. Their essence has been paid
  for (const k of WZK) {
    const st = S.wzs.st[k] || {},
      n = Object.values(st).filter(Boolean).length;
    if (!n) continue;
    S.wzs.p[k] = Math.max(S.wzs.p[k] || 0, W6SUM[Math.min(10, n * 2) - 1]);
    S.wzs.pd[k] = Math.min(10, n * 2);
    if (st[4]) S.wzs.dd[k] = 1;
  }
  wzCheck(1); // goals of the new ten that were reached long ago wait quietly on the page
  S.wzs.w6 = 1;
}
if (!wzOk(S.wz)) S.wz = "wren";
const w6Text = (k, n) => (n % 2 ? (n == 5 ? "A second robe" : n == 9 ? "The midnight robe" : "Essence") : W6P[k][n / 2 - 1]);
// n points for k. New steps are paid at once and told after the stage
function w6Climb(k, n) {
  if (!WZI[k] || !wzOk(k)) return;
  S.wzs.p[k] = Math.min(W6SUM[9], (S.wzs.p[k] || 0) + n);
  for (let i = (S.wzs.pd[k] || 0) + 1; i <= w6Step(k); i++) {
    S.wzs.pd[k] = i;
    const e = W6PAY[i] || 0;
    S.e += e;
    if (!run) continue;
    run.got += e;
    run.found.push({ kind: "Step", c: "#7348b8", i: I.star, a: `${i} of 10 for ${WZI[k].n}`, b: (e ? (i == 5 || i == 9 ? w6Text(k, i) + " and " : "") + e + " essence" : w6Text(k, i)) + ".", n: 1 });
  }
}
// the wizard's own deed: worth a whole step, once
function w6Deed(k) {
  if (S.wzs.dd[k]) return;
  S.wzs.dd[k] = 1;
  const n = w6Step(k);
  if (n < 10) w6Climb(k, W6NEED[n]);
}
const w6Spell = (k) => (WZI[k]?.own && (S.wzs.own[k] ?? 1) ? WZI[k].own : S.st),
  W6ROBE = { wren: ["#a8443a", "#6a2430"], tansy: ["#c8608a", "#7e3258"], bram: ["#5a62b0", "#323868"], gale: ["#e08a4a", "#94482c"], juno: ["#2a8fa8", "#1a4f68"], mabel: ["#3f8a5c", "#235038"], pim: ["#5a7ac0", "#33467c"], pepper: ["#4a4458", "#2a2636"], fitch: ["#2f7a58", "#184434"], luma: ["#a84848", "#642432"], orla: ["#8f52c4", "#2f9a7a"], gus: ["#4f7a9a", "#2c465c"], hobb: ["#e8e0cc", "#a89c80"], rook: ["#3f6a8a", "#2a3648"], noor: ["#8a2f62", "#4c1838"], nix: ["#2f5a78", "#1c2e48"], hugo: ["#4f8a62", "#2c5040"], sefa: ["#a8c4c8", "#64868e"], mort: ["#6a4f8a", "#3a2a50"], dot: ["#f0c8d8", "#b8889c"] },
  w6RobeOf = (k) => {
    const n = S.wzs.rb[k] || 0;
    return n == 2 && w6Step(k) > 8 ? ["", "#2b2148", "#130e22"] : n == 1 && w6Step(k) > 4 ? ["", ...W6ROBE[k]] : null;
  };
for (const k in PWS) PWS[k].k = k;

/* ---------- Steps that need a place of their own ---------- */
{
  const ease = { tansy: 0.85 / 0.75, bram: 0.85 / 0.75, pim: 0.9 / 0.8, gale: 0.95 / W6T.gale, mabel: 0.97 / W6T.mabel, pepper: 1 / W6T.pepper, luma: 0.95 / W6T.luma, gus: 0.95 / W6T.gus, hobb: 0.94 / W6T.hobb, noor: 0.95 / W6T.noor, hugo: 1.1, mort: 0.94 / W6T.mort, dot: 1 / W6T.dot };
  mod("dmg", () => (ease[run.wz] && w6(run.wz, 8) ? ease[run.wz] : 1) * (run.wz == "wren" && run.wmis && w6("wren", 6) ? 1.4 : 1));
  mod("bnc", () => (w6("bram", 2) ? run.r : 0));
}
ON.start.push(() => w6("wren", 8) && (run.reroll += 2));
ON.stage.push(() => (run.wrr = run.wmis = 0));
ON.cast.push((L) => {
  if (run.wz == "fitch" && !run.wrr && wzDie() == 1 && w6("fitch", 6)) {
    run.wrr = 1;
    run.reroll++;
    say("+1 reroll", GX, K - 60, "#ffd45e", 22, 1);
  }
  if (run.wz == "bram" && run.r == casts() - 1 && w6("bram", 10)) for (const q of [...L]) L.push({ ...q, t: q.t + 0.5 });
  cs.wk0 = run.kills;
});
ON.clear.push(() => {
  if (w6("bram", 6) && run.r < casts() - 1) (run.pts++, note("Time to spare: 1 skill point", { i: I.star }));
});
ON.kill.push((e, o) => {
  if (mode != "fire") return;
  const k = run.wz;
  if (k == "rook" && e.n <= 1) {
    if (cs.wzk == 5 && w6(k, 2)) powCast();
    if (w6(k, 10) && can("wz", "burst", 12)) boom(e.x, e.y, 60, best() * 0.6);
  }
  if (k == "nix" && run.hp >= maxHp() && w6(k, 2)) powUp(0.02);
  if (k == "gale" && w6(k, 6) && can("wz", "gust", 14)) {
    ring(e.x, e.y, 66, "#bff5e6");
    for (const f of within(e.x, e.y, 66)) if (f != e) push(f, 22);
  }
});
function w6Wave(c, m) {
  fxWave(GX, K, 620, c, 0.7, 14);
  for (const e of [...foes]) if (!e.dead) hurt(e, best() * m, { area: 1, c });
}
// Sefa: light runs along the aim line before the spells do
function w6Beam() {
  const p = trace(2, 1),
    seen = new Set();
  let a = p[0];
  p.forEach((q, i) => {
    if (i && (q[2] != a[2] || q[3] || i == p.length - 1)) {
      if (!q[3]) beams.push({ p: [a[0], a[1], q[0], q[1]], l: 0.4, m: 0.4, w: 7, c: "#fff0b8" });
      a = q;
    }
    if (i % 5 == 0) for (const e of foes) if (!e.dead && !seen.has(e) && hyp(e.x - q[0], e.y - q[1]) < e.r + 8) seen.add(e);
  });
  for (const e of seen) hurt(e, best() * 0.8, { area: 1, c: "#fff0b8" });
}
{
  const st0 = strike,
    bo0 = bounced,
    px0 = pwExit,
    ma0 = march,
    sh0 = shot,
    la0 = launch;
  strike = (s, e) => {
    st0(s, e);
    if (run.wz == "tansy" && !s.sub && !s.one.wzb && s.r > 5 && s.m.big && w6("tansy", 6)) {
      s.one.wzb = 1;
      const a = Math.atan2(s.vy, s.vx);
      for (const f of [-0.7, 0.7, 3.14]) twin(s, a + f, 0.3, 0.6);
    }
  };
  bounced = (s, code) => {
    bo0(s, code);
    if (run.wz == "juno" && !s.sub && s.b % 5 == 0 && w6("juno", 6) && can("wz", "spk", 16)) bolt(s.x, s.y, 1, best() * 0.5, 240);
  };
  // Hugo: the ball falls apart where it ends
  pwExit = (s, why) => {
    if (px0(s, why)) return 1;
    if (run.wz == "hugo" && !s.sub && !s.one.brk && w6("hugo", 6)) {
      s.one.brk = 1;
      const y = s.y;
      s.y = Math.min(s.y, K - 10);
      for (const f of [-0.6, 0, 0.6]) {
        const q = twin(s, -Math.PI / 2 + f, 0.3, 0.5);
        if (q) ((q.b = 0), (q.max = 3), (q.ret = 0), (q.seen = []));
      }
      s.y = y;
    }
    return 0;
  };
  march = () => {
    if (!run.bs) run.wmis = run.wz == "wren" && run.kills == cs.wk0 ? 1 : 0;
    ma0();
  };
  launch = (k, a, d, o, i) => {
    const n = shots.length;
    la0(k, a, d, o, i);
    const s = shots[n];
    if (!s || s.sub) return;
    if (run.wz == "tansy" && o?.rs >= 1.6) s.m.big = 1;
    if (run.wz == "hugo" && w6("hugo", 10)) s.ret = (s.ret || 0) + 1;
    if (run.wz == "dot" && w6("dot", 2) && Math.abs(a - aim) > 0.12) s.max += 2;
  };
}

/* ---------- The page ---------- */
let wzSel = null;
const wzFace = (k, c = "") => mPic("wiz:" + k + ":" + (wzOk(k) ? 0 : 1) + ":1", c);
function wzPage() {
  wzCheck();
  if (S.wzs.q.length) return wzMeet(wzPage);
  const k = (wzSel ??= S.wz),
    w = WZI[k],
    ok = wzOk(k),
    n = w6Step(k),
    p = (S.wzs.p[k] || 0) - (n ? W6SUM[n - 1] : 0),
    x0 = $("ov").querySelector(".wzl")?.scrollLeft;
  delete S.wzs.nw[k];
  show(
    `${mHead("Wizards", `<b>${WZK.filter(wzOk).length} of ${WZK.length}</b>`, 1)}<div class="wzl">${WZK.map(
      (q) => `<button data-z="${q}" style="--c:${WZL[q].light}" class="${q == k ? "cur" : ""}" aria-label="${WZI[q].n}${wzOk(q) ? "" : ", locked"}">${wzFace(q)}${S.wzs.nw[q] ? "<u>New</u>" : q == S.wz ? `<u class="me">${TICK}</u>` : ""}</button>`,
    ).join("")}</div><div class="wzh ${ok ? "" : "lk"}" style="--c:${WZL[k].light}">${mPic("wiz:" + k + ":" + (ok ? 0 : 1) + (ok ? "::" + (S.wzs.rb[k] || 0) : ""))}<div><h2>${w.n}</h2><small>${w.t}</small>${ok ? `<b class="wzst">Step ${n} of 10</b>` : ""}</div>${
      ok ? "" : `<div class="wzg"><b>${LOCK} ${w.un[0]}</b><span class="bar big"><i style="transform:scaleX(${wzVal(k) / w.un[1]})"></i><span>${fmt(wzVal(k))} of ${fmt(w.un[1])}</span></span></div>`
    }${wzRules(k)}</div>${ok && w.own ? w6OwnRow(k) : ""}${ok && n > 4 ? w6RobeRow(k) : ""}<h3>${ok ? "The path" : "What the path holds"}</h3>${
      ok ? `<p class="lead">Clear stages as ${w.n} to climb. Later worlds count for more.</p>` : ""
    }<ol class="wzpa" style="--c:${WZL[k].light}">${W6NEED.map((q, i) => {
      const j = i + 1,
        d = j <= n,
        c = ok && j == n + 1;
      return `<li class="${d ? "got" : c ? "now" : ""} ${j % 2 ? "" : "rule"}"><i>${d ? TICK : j}</i><p>${w6Text(k, j)}${c ? `<span class="bar"><i style="transform:scaleX(${p / q})"></i><span>${p} of ${q}</span></span>` : ""}</p>${W6PAY[j] ? `<em>${gemI}${W6PAY[j]}</em>` : ""}</li>`;
    }).join("")}</ol>${ok && n < 10 && !S.wzs.dd[k] ? `<div class="wzdd"><b>Shortcut: one whole step</b><p>${w.star[0]}</p></div>` : ""}`,
    "tight sk",
  );
  badges();
  const L = $("ov").querySelector(".wzl"),
    c = L?.querySelector?.(".cur");
  if (c) L.scrollLeft = x0 ?? c.offsetLeft - L.clientWidth / 2 + 28;
  $("ov").onclick = (e) => {
    if (gearGo(e)) return;
    const t = (q) => e.target.closest(q)?.dataset;
    if (t("[data-own]")) ((S.wzs.own[k] = +t("[data-own]").own), sfx("tap"));
    else if (t("[data-rb]")) {
      const j = +t("[data-rb]").rb;
      if (j == 2 && n < 9) return sfx("no");
      S.wzs.rb[k] = j;
      sfx("tap");
    } else if (t("[data-z]")) {
      wzSel = t("[data-z]").z;
      if (wzOk(wzSel)) {
        S.wz = wzSel;
        wzAtK = null;
        sfx("learn");
      } else sfx("no");
    } else return;
    wzPage();
    save();
  };
}
const w6OwnRow = (k) => {
    const o = S.wzs.own[k] ?? 1;
    return `<h3>Starts with</h3><div class="seg wzo">${[[1, WZI[k].own], [0, S.st]].map(([v, q]) => `<button data-own="${v}" class="${v == o ? "on" : ""}">${ico(SPELLS[q])}<span>${SPELLS[q].n}<small>${v ? "Brings this along" : "Your starter"}</small></span></button>`).join("")}</div>`;
  },
  w6RobeRow = (k) => `<div class="wzrb">${[0, 1, 2].map((j) => `<button data-rb="${j}" class="${(S.wzs.rb[k] || 0) == j ? "on" : ""}" aria-label="Robe ${j + 1}">${mPic(`wiz:${k}:${j == 2 && w6Step(k) < 9 ? 1 : 0}::${j}`)}</button>`).join("")}</div>`;
if (typeof ahead == "function") ahead({ id: "twins", n: "Dot and Dash", t: "Two wizards who cast as one", i: PWS.dot.i, w: 8, open: () => wzOk("dot"), how: WZI.dot.un[0] });

/* ---------- The home screen ----------
   Swipe the wizard, tap an arrow, or tap the wizard to open their page. The next ones stand on both sides, dark if not met yet. */
let wzAtHome = 0, // 1 while the home screen is being painted
  wzAtK = null, // the one in the middle; null: the one you play
  wzDX = 0, // how far the figures are pushed aside, in board units
  wzDrag = null;
const wzAt = () => wzAtK ?? S.wz,
  wzSide = (d) => WZK[(WZK.indexOf(wzAt()) + d + WZK.length) % WZK.length],
  wzSpr = {}, // painted once each
  wzGap = () => 142 / (scn ? cl((scn.y1 - scn.y0) / 175, 1, 1.9) : 1.9); // the scene is drawn larger when there is room
function wzSprite(k) {
  const id = k + (wzOk(k) ? S.wzs.rb[k] || 0 : "?");
  if (wzSpr[id]) return wzSpr[id];
  const q = document.createElement("canvas");
  q.width = q.height = 260;
  shootTo(q, 47, () => wzPic(k), wzOk(k) ? 0 : "#0d0717");
  return (wzSpr[id] = q);
}
function wzFig(k, x, z, a) {
  // the sprite holds 94 units, its wizard stands 7 left of and 9 below the middle
  g.globalAlpha = a;
  if (!wzOk(k)) {
    add(1);
    glow(WZL[k].light, x, K + 38, 74 * z, 0.75 * a);
    add(0);
    g.globalAlpha = a;
  }
  g.drawImage(wzSprite(k), x - 40 * z, K + 74 - 86 * z, 94 * z, 94 * z);
  g.globalAlpha = 1;
}
// called by wizard(): both neighbours, and the dark figure in the middle. 1: it is drawn
function wzShade() {
  for (const d of [-1, 1]) wzFig(wzSide(d), GX + d * wzGap() + wzDX, 0.62, 0.7);
  g.translate(wzDX, 0);
  if (wzOk(wzAt())) return 0;
  wzFig(wzAt(), GX, 1, 1);
  return 1;
}
function wzGo(d) {
  wzAtK = wzSide(d);
  wzDX = calm ? 0 : d * wzGap() * 0.8;
  delete S.wzs.nw[wzAtK];
  if (wzOk(wzAtK)) {
    S.wz = wzAtK;
    wzAtK = null;
    save();
    sfx("learn");
  } else sfx("tap");
  home();
}
function wzOpen(k) {
  wzSel = k;
  $("home").hidden = true;
  sfx("tap");
  wzPage();
}
{
  const hs0 = homeScene,
    ho0 = home,
    box_ = document.createElement("div"),
    AR = (d) => `<button data-d="${d}" aria-label="${d < 0 ? "Previous" : "Next"} wizard"><svg viewBox="0 0 20 20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" d="${d < 0 ? "M12.5 3 5.5 10l7 7" : "M7.500 3 14.500 10l-7 7"}"/></svg></button>`;
  box_.id = "wzbox";
  box_.innerHTML = AR(-1) + '<button data-me aria-label="Your wizard"></button>' + AR(1);
  $("gap").appendChild(box_);
  const row = $("wzrow");
  homeScene = (px) => {
    if (!$("ov").hidden) return;
    wzSprite(wzAt()); // painted before the scene, because painting one wipes the canvas
    for (const d of [-1, 1]) wzSprite(wzSide(d));
    if (!wzDrag) wzDX = Math.abs(wzDX) < 1 ? 0 : wzDX * 0.8;
    wzAtHome = 1;
    hs0(px);
    wzAtHome = 0;
  };
  home = () => {
    ho0();
    if (mode != "home") return;
    wzCheck();
    const k = wzAt(),
      ok = wzOk(k),
      w = WZI[k],
      n = Object.keys(S.wzs.nw).length;
    row.style.setProperty("--c", WZL[k].light);
    row.className = ok ? "" : "lkw";
    row.innerHTML = ok
      ? `<b>${w.n}</b><span>${w.t}</span>${w6Step(k) ? `<em>${w6Step(k)} of 10</em>` : ""}${n ? "<u>" + (n > 1 ? n + " new" : "New") + "</u>" : ""}`
      : `${LOCK}<b>${w.un[0]}</b><span>${fmt(wzVal(k))} of ${fmt(w.un[1])}</span><i class="bar"><i style="transform:scaleX(${wzVal(k) / w.un[1]})"></i></i>`;
    if (!ok && !S.run2 && !$("play").className.includes("off") && $("again").hidden) $("play").textContent = "Play as " + WZI[S.wz].n;
  };
  row.onclick = () => wzOpen(wzAt());
  const K_ = () => (W / $("stage").getBoundingClientRect().width || 1) / 1.4;
  box_.addEventListener("pointerdown", (e) => (wzDrag = { x: e.clientX, on: 0 }));
  addEventListener("pointermove", (e) => {
    if (!wzDrag) return;
    const d = e.clientX - wzDrag.x;
    if (Math.abs(d) > 8) wzDrag.on = 1;
    if (wzDrag.on) wzDX = cl(d * K_(), -wzGap(), wzGap());
  });
  const up = (e) => {
    if (!wzDrag) return;
    const d = e.clientX - wzDrag.x,
      on = wzDrag.on;
    wzDrag = on ? { x: 0, on: 2 } : null;
    if (on) setTimeout(() => (wzDrag = null), 0); // the click that follows a swipe is not a tap
    if (on && Math.abs(d) > 34) {
      wzGo(d < 0 ? 1 : -1);
      wzDX += d * K_();
    }
  };
  addEventListener("pointerup", up);
  addEventListener("pointercancel", () => (wzDrag = null));
  box_.onclick = (e) => {
    if (wzDrag) return;
    const d = +e.target.closest("[data-d]")?.dataset.d;
    if (d) wzGo(d);
    else wzOpen(wzAt());
  };
}
