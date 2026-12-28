/* Hexbound: the Lantern Climb, a mode of its own. Loaded after trials.js. Names start with nw.
   One shaft, 1,000 m high, through all eight worlds. Your spells light lanterns, you fly to the highest one that burns.
   The dark rises after every cast and bites when it has caught you. Enemies stand still in the shaft and come one row closer
   with every cast; the ones on your way strike as you fly past, the others stay behind.
   It is an ordinary infinite run with run.lc set, on a board that is moved down under you after each flight:
     run.lc = { h: height in m, dk: height of the dark, n: night, x: where you stand, L: lanterns, wait: enemies above the board,
                top: upper end of what has been built (board y), seg: segments built, z: world you are in, ch: gold lanterns lit }
     a lantern: { x, y, n: bounces a spell needs, g: 1 gold, lit, big: hits left (the last one) }
   Best results: S.lc = { b: { night: height }, n: nights won, p: { night: marks paid }, t: tries } */
S.lc ??= { b: {}, n: 0, p: {}, t: 0 };
const   NWTOP = 1000,
  NWROW = 96, // how far an enemy comes with every cast
  NWLEN = 2.2,
  NWR = 19,
  NWZ = NWTOP / 8, // metres to a world
  NWI = "M25 6h8v5h-8zM17 13h24l4 7H13zM16 23h26v21H16zm9 4a4 8 0 1 0 8 0q-1 7-4 7t-4-7zM13 47h32v5H13z",

  nwOpen = () => S.wu > 2,
  nwBest = (n) => S.lc.b[n] || 0,
  // how far the dark comes with one cast
  nwRise = (c = run.lc) => Math.round((6 + c.h / 170) * (1 + 0.1 * (c.n - 1))),
  nwGap = () => run.lc.h - run.lc.dk,
  // how strong things are at a height, counted in stages
  nwDepth = (h) => Math.floor((h / NWTOP) * 17),
  nwPay = (n) => 10 + 6 * n;
let nwNew = 0, // the night newRun() is setting up
  nwGo = null, // the flight under way
  nwPre = { k: "", L: new Set() },
  nwLast = null; // the last result, for tests and tools

/* ---------- Building the shaft ---------- */
const nwFree = (x, y, r) => {
  for (const o of objs) {
    if (o.t == "gate" || o.gone) continue;
    if (Math.abs(o.y - y) > (o.ey || 200) + r + 60) continue;
    for (const c of feet(o)) if (hyp(c[0] - x, c[1] - y) < r + c[2]) return false;
  }
  return !run.lc.L.some((l) => hyp(l.x - x, l.y - y) < 84);
};
function nwSpot(y0, y1, r, tries = 40) {
  for (let i = 0; i < tries; i++) {
    const x = rr(66, W - 34),
      y = rr(y0, y1);
    if (nwFree(x, y, r)) return [x, y];
  }
  return null;
}
// one screen of the shaft, added on top of what is there
function nwSeg() {
  const c = run.lc,
    h = K - TOP,
    y1 = c.top,
    y0 = y1 - h,
    m = c.h + (K - y1) / NWM, // metres at its lower end
    m1 = m + h / NWM,
    w = cl(Math.floor((m + m1) / 2 / NWZ), 0, 7),
    d = nwDepth(m);
  c.top = y0;
  const n = c.seg++;
  if (m < NWTOP + 4) {
    const fits = [];
    for (const o of any(SECT[w])) {
      if (["gun", "sw", "vault", "rail"].includes(o.t) || o.bx) continue;
      const q = putPiece(o, y0, h, n % 2, n % 50);
      if (feet(q).some((p) => p[1] + p[2] > (n ? y1 - 4 : K - 90)) || fits.some((z) => clash(z, q, 5)) || objs.some((z) => clash(z, q, 5))) continue;
      fits.push(q);
    }
    objs = objs.concat(fits);
  }
  // lanterns: many near the ground, fewer and pickier higher up. The first in every screen is an easy one
  const k = Math.max(2, Math.round(4 - m / 330)),
    pick_ = Math.min(4, Math.floor(m / 130) + (c.n > 1 ? 1 : 0));
  for (let i = 0; i < k; i++) {
    const a = y1 - (h * (i + (n ? 0 : 0.35))) / k,
      b = y1 - (h * (i + 1)) / k,
      s = nwSpot(b + 20, a - 20, NWR + 6);
    if (!s || c.h + (K - s[1]) / NWM > NWTOP - 12) continue;
    c.L.push({ x: s[0], y: s[1], n: i ? cl(Math.round(rr(-1, pick_ + 0.6)), 0, 4) : Math.max(0, pick_ - 2), g: n && i == 1 && R() < 0.7 ? 1 : 0 });
  }
  if (m <= NWTOP && m1 > NWTOP) {
    const y = K - (NWTOP - c.h) * NWM;
    objs = objs.filter((o) => Math.abs(o.y - y) > 150);
    c.L = c.L.filter((l) => Math.abs(l.y - y) > 130);
    c.L.push({ x: GX, y, n: 0, g: 0, big: nwBig(c.n), mx: nwBig(c.n) });
  }
  // enemies, row by row
  const P = WORLDS[w].pool.filter((q) => !["rider", "twin", "gulper", "spitter"].includes(q));
  for (let y = y1; y > y0; y -= NWROW) {
    if (!n && y > K - NWROW * 2.2) continue;
    if (c.h + (K - y) / NWM > NWTOP - 6) break;
    let b = 1.5 + m / 260 + rr(0, 1.2);
    const x = rr(70, W - 70);
    for (let i = 0; b > 0 && i < 5; i++) {
      const q = R() < 0.35 ? "grunt" : any(P.slice(0, 3 + (n >> 1))),
        el = d > 1 && R() < 0.05 ? 1 : 0;
      b -= FOES[q].c * (el ? 2 : 1);
      c.wait.push({ k: q, x: cl(x + (i ? (i % 2 ? 1 : -1) * 52 * ((i + 1) >> 1) : 0), 30, W - 30), y: y - rr(20, NWROW - 20), el });
    }
  }
}
const nwBig = (n) => 24 + 8 * n;
// builds until the board is full, and lets enemies in that have come within reach
function nwFill() {
  const c = run.lc;
  while (c.top > FT - 60) nwSeg();
  c.wait = c.wait.filter((q) => {
    if (q.y < FT + 26) return true;
    if (run.foes.length > 58) return false;
    let { x, y } = q;
    for (let i = 0; i < 24 && (blocked(x, y, FOES[q.k].r) || run.foes.some((e) => hyp(e.tx - x, e.ty - y) < e.r + FOES[q.k].r + 3) || c.L.some((l) => !l.lit && hyp(l.x - x, l.y - y) < 44)); i++) {
      x = cl(q.x + rr(-1, 1) * (16 + i * 6), 28, W - 28);
      y = cl(q.y + rr(-34, 34), FT + 24, K - 62);
    }
    if (blocked(x, y, FOES[q.k].r)) return false;
    const e = mk(q.k, { x, y, el: q.el, n: nwRowOf(y) });
    Object.assign(e, { x: e.tx, y: e.ty, age: 9, neu: 0, ph: R() * 9, hit: 0 });
    nwRow(e);
    return false;
  });
  // nothing may stand in the way right where you cast
  objs = objs.filter((o) => feet(o).every((p) => p[1] + p[2] < K - 58));
  objs.forEach((o, i) => (o.id = i));
  c.L = c.L.filter((l) => l.y < K - 30);
}
const nwRowOf = (y) => Math.max(1, Math.ceil((K - 40 - y) / NWROW));
// where an enemy stands says how many casts away it is
function nwRow(e, least = 1) {
  e.n = Math.max(least, nwRowOf(e.ty));
  const [lo, hi] = band(e.n);
  e.fy = cl(((e.ty - FT) / (K - FT) - lo) / (hi - lo), 0, 1);
}
// everything on the board comes d points down, which is the same as you going up
function nwShift(d) {
  const f = (y) => y + d,
    c = run.lc;
  for (const o of objs) mapPiece(o, same, f);
  for (const o of objs) feet(o);
  for (const e of foes) ((e.y += d), (e.ty += d));
  for (const l of c.L) l.y += d;
  for (const q of c.wait) q.y += d;
  moveThings(same, f);
  c.top += d;
  c.h += d / NWM;
}

/* ---------- The run ---------- */
function nwStart(n = 1) {
  nwNew = n;
  try {
    newRun({ inf: 1 });
  } finally {
    nwNew = 0;
  }
}
ON.start.push(() => {
  if (!nwNew) return;
  S.lc.t++;
  run.lc = { h: 0, dk: -18, n: nwNew, x: GX, L: [], wait: [], top: 0, seg: 0, z: 0, ch: 0, b0: nwBest(nwNew), k: K };
  run.pts += 4;
  run.chests = [0];
  run.sg = { len: NWLEN, n: "", t: "Light lanterns and fly to the highest one. The dark rises with every cast.", boss: 0, wind: 0, march: 0, bw: 0 };
});
mod("foe", () => (run.lc ? 1.35 ** (run.lc.n - 1) : 1));
{
  const enter = enterStage,
    load_ = loadStage,
    wave = spawnWave,
    round = startRound,
    band_ = band,
    end = endRound,
    march_ = march,
    march2_ = march2,
    fly_ = fly,
    bou = bounced,
    over__ = over,
    danger_ = danger,
    rule = uiRule,
    hud_ = hud,
    bodies = fxBodies,
    back = boardBack,
    mini = minimap,
    pause__ = pauseMenu;
  loadStage = () => {
    if (!run.lc) return load_();
    setLen(NWLEN);
    wind = curl = 0;
    twistRules();
    objs = [];
    PX = run.lc.x;
  };
  enterStage = () => {
    if (!run.lc) return enter();
    things = [];
    run.path = null;
    run.w = run.st = 0;
    loadStage();
    run.len = LEN;
    run.cst = Math.floor((K - FT) / NWROW);
    run.r = 1;
    fire_("stage");
    run.foes = foes = [];
    run.lc.top = K;
    nwFill();
    foes = run.foes;
    if (run.chests.length) {
      run.todo = ["chest", "round1"];
      keep(1);
      next();
    } else startRound(1);
  };
  STEPS.round1 = () => startRound(1);
  spawnWave = () => (run.lc ? 0 : wave());
  band = (n) => {
    if (!run?.lc) return band_(n);
    const l = K - FT,
      at = (i) => cl((K - 40 - i * NWROW - FT) / l, 0.01, 1);
    return [at(n), at(n - 1)];
  };
  startRound = (first, again) => {
    round(first, again);
    if (!run?.lc) return;
    nwFit();
    PX = run.lc.x;
    run.cst = Math.floor((K - FT) / NWROW); // the screen may have another shape now
    nwPre.k = "";
    if (first && !again) hint = S.lc.t > 2 ? "" : "Light lanterns with your spells. You fly to the highest one.";
    else if (!S.lc.dk && nwGap() < nwRise() * 1.6) {
      S.lc.dk = 1;
      hint = "The dark is close. It bites when it reaches you.";
    } else if (!S.lc.nb && run.lc.L.some((l) => l.n && l.y > K - 420)) {
      S.lc.nb = 1;
      hint = "A number is how many bounces a spell needs to light it.";
    }
    if (run.lc.L.some((l) => l.big && l.y > FT)) hint = "The last lantern. It takes many hits.";
    if (first) keep();
  };
  // a cast is over: fly if something burns, then the enemies come closer
  march = () => {
    if (!run?.lc || run.lc.done == run.casts) return march_();
    run.lc.done = run.casts;
    const to = run.lc.L.filter((l) => l.lit && !l.big).sort((a, b) => a.y - b.y)[0];
    if (run.lc.L.some((l) => l.big != null && l.big <= 0)) return nwEnd(1);
    if (!to) return march_();
    mode = "march";
    mt = 0;
    const dy = K - 34 - to.y,
      x0 = PX,
      way = foes
        .filter((e) => {
          if (e.dead || e.y < to.y || e.k == "thief") return false;
          const q = cl(((e.x - x0) * (to.x - x0) + (e.y - K) * (to.y - K)) / ((to.x - x0) ** 2 + (to.y - K) ** 2), 0, 1);
          return hyp(x0 + (to.x - x0) * q - e.x, K + (to.y - K) * q - e.y) < e.r + 15;
        })
        .map((e) => e.id);
    nwGo = { t: 0, l: calm ? 0.35 : 0.55 + dy / 1500, d: 0, dy, x0, x1: cl(to.x, 114, 262), way, h0: run.lc.h };
    sfx("launcher");
    sfx("wind", { at: 0.1 });
    fxWave(PX, K + 20, 120, "#ffd98a", 0.4, 9);
    ui();
  };
  march2 = (dt) => {
    if (!nwGo || !run?.lc) return march2_(dt);
    const q = nwGo;
    q.t += dt;
    const f = cl(q.t / q.l, 0, 1),
      e = f * f * (3 - 2 * f),
      d = q.dy * e - q.d;
    q.d += d;
    nwShift(d);
    PX = q.x0 + (q.x1 - q.x0) * e;
    cam *= Math.exp(-dt * 7);
    if (cam > -1) cam = 0;
    if (FX.q > 0.5 && !calm) puff(PX + rr(-12, 12), K + 60, "#ffd98a", 1, 60);
    for (const z of [...foes]) {
      if (z.dead || z.y < K + 4) continue;
      z.dead = 1;
      if (!q.way.includes(z.id)) continue;
      ring(z.x, K + 4, z.r * 2.2, "#ff4a63");
      if (hitMe(z, 0.5)) return void (nwGo = null);
    }
    foes = run.foes = run.foes.filter((z) => !z.dead);
    if (f < 1) return;
    nwGo = null;
    nwLand(q);
    mt = 0;
    march_();
  };
  // the round is over: loot, points, and the dark comes up
  endRound = () => {
    if (!run?.lc) return end();
    const c = run.lc,
      held = pwNoTime();
    run.hold = held;
    run.r = 1 + (run.casts % 2);
    run.pts += PTS.cast;
    addXp(Math.min(40, 4 + (run.kills - (run.k0 || 0)) * 0.6));
    run.k0 = run.kills;
    if (!held) {
      c.dk = Math.max(c.dk + nwRise(), c.h - 32);
      if (c.dk >= c.h) {
        c.dk = c.h - 6; // it lets go again, for one cast
        c.bite = 1;
        const e = { k: "grunt", w: run.w, x: PX, y: K, r: 16 };
        fxWave(PX, K + 40, 240, "#7a4fd0", 0.7, 20);
        sfx("doom");
        say("The dark bites", GX, K - 90, "#c79bff", 24, 1.1);
        if (hitMe(e, (maxHp() * 0.3) / Math.max(1, hitFor(e)))) return;
        c.bite = 0;
      }
    }
    // several chests become one good one, so there is at most one choice between two casts
    const C = run.chests;
    if (C.length > 1) run.chests = [Math.min(3, Math.max(...C) + (C.length > 2 ? 1 : 0))];
    run.todo = [...(run.chests.length ? ["chest"] : []), "round"];
    if (run.chests.length) keep(1);
    next();
  };
  // spells light lanterns on their way
  fly = (dt, fast) => {
    fly_(dt, fast);
    if (run?.lc) nwLight();
  };
  bounced = (s, code) => {
    s.m.nb = (s.m.nb || 0) + 1;
    bou(s, code);
  };
  over = () => (run.lc ? nwEnd(0) : over__());
  danger = () => {
    const n = danger_();
    if (!run?.lc || run.lc.L.some((l) => l.lit)) return n;
    return n + (nwGap() <= nwRise() ? Math.round(maxHp() * 0.3) : 0);
  };
  uiRule = () => {
    if (!run.lc) return rule();
    const q = Math.max(0, Math.round(nwGap()));
    return `<em style="--c:${q <= nwRise() ? "#ff8a96" : "#c79bff"}">Dark ${q} m below</em>`;
  };
  hud = () => {
    if (!run?.lc) return hud_();
    if (nwGo) hk = "";
    hud_();
    const c = run.lc,
      left = cl(Math.ceil(nwGap() / nwRise()), 1, 5),
      k = [Math.round(c.h), Math.round(c.dk), left].join();
    if (nwPre.hud == k && $("wn").textContent == Math.round(c.h) + " m") return;
    nwPre.hud = k;
    $("wn").textContent = Math.round(c.h) + " m";
    $("wt").innerHTML = uiRule();
    const cn = $("cn");
    cn.className = left == 1 ? "last" : "";
    cn.setAttribute("data-n", left);
    cn.innerHTML = `<span class="sr">The dark is ${plural(left, "cast")} away</span>` + Array.from({ length: 5 }, (_, i) => `<i class="${i < 5 - left ? "" : i == 5 - left ? "now" : "to"}"></i>`).join("");
  };
  boardBack = () => {
    back();
    if (run?.lc) nwBack();
  };
  fxBodies = () => {
    bodies();
    if (run?.lc) nwFront();
  };
  minimap = () => {
    mini();
    const m = run?.lc && MAP();
    if (!m) return;
    g.globalAlpha = mapA;
    for (const l of run.lc.L) {
      if (l.y < FT + 4) continue;
      const x = m.x + 4 + (l.x / W) * (m.w - 8),
        y = m.y + ((l.y - FT) / (K - FT)) * m.h,
        r = l.big != null ? 6 : 3;
      box("#120a1c", x - r - 1, y - r - 1, r * 2 + 2, r * 2 + 2, 2);
      box(l.lit ? "#fff" : l.g || l.big != null ? "#ffd45e" : "#cfc4ff", x - r, y - r, r * 2, r * 2, 1.5);
    }
    g.globalAlpha = 1;
  };
  pauseMenu = () => {
    pause__();
    if (run?.lc) $("ov").querySelector("h2")?.insertAdjacentHTML("afterend", `<p><b>Lantern Climb${run.lc.n > 1 ? ", night " + run.lc.n : ""}.</b> ${Math.round(run.lc.h)} m high. ${nwBest(run.lc.n) ? "Best: " + nwBest(run.lc.n) + " m." : ""}</p>`);
  };
}
// has a spell touched a lantern since the last step?
function nwLight() {
  const L = run.lc.L.filter((l) => !l.lit);
  if (!L.length) return;
  for (const s of shots) {
    const x0 = s.nwx ?? s.x,
      y0 = s.nwy ?? s.y,
      dx = s.x - x0,
      dy = s.y - y0,
      far = dx * dx + dy * dy;
    s.nwx = s.x;
    s.nwy = s.y;
    for (const l of L) {
      const r = (l.big != null ? 34 : NWR) + Math.min(12, s.r);
      if (Math.abs(l.y - s.y) > r + 60 || l.lit) continue;
      const q = far > 1 && far < 9000 ? cl(((l.x - x0) * dx + (l.y - y0) * dy) / far, 0, 1) : 1;
      if (hyp(x0 + dx * q - l.x, y0 + dy * q - l.y) > r) continue;
      if (l.big != null) {
        const id = "nw" + (s.m.nb || 0);
        if (s.one[id]) continue;
        s.one[id] = 1;
        l.big--;
        l.p = T;
        if (fxGap("nwbig", 0.05)) (sfx("rune", { x: l.x, v: 0.6 }), ring(l.x, l.y, 60, "#ffd98a"));
        if (l.big <= 0) ((l.lit = 1), fxFlare(0.8, "255,226,160"), fxQuake(10), sfx("phoenix"));
        continue;
      }
      if ((s.m.nb || 0) < l.n) {
        if (fxGap(l, 0.5)) (sfx("block", { x: l.x, v: 0.35 }), (l.p = T));
        continue;
      }
      l.lit = 1;
      l.p = T;
      heal(maxHp() * 0.03); // its warmth
      sfx("rune", { x: l.x });
      ring(l.x, l.y, 54, "#ffd98a");
      fxChips(l.x, l.y, "#ffd45e", 6, 220);
      fcHot(l.y, 3);
      if (!l.g) continue;
      run.chests.push(R() < 0.3 + run.lc.h / 2000 ? 1 : 0);
      run.lc.ch++;
      picks.push({ x: l.x, y: l.y, o: { c: "#b08a1a", i: I.chest }, s: "Relic chest", k: "chest", l: 1.5 });
    }
  }
}
// you have arrived
function nwLand(q) {
  const c = run.lc,
    h0 = q.h0,
    n = Math.round(c.h - h0);
  c.x = PX;
  c.L = c.L.filter((l) => !l.lit && l.y < K - 30);
  objs = objs.filter((o) => o.y < K + 20);
  things = things.filter((t) => t.y < K - 10);
  foes = run.foes = foes.filter((e) => e.ty < K - 20);
  const d = nwDepth(c.h);
  if (d > run.st) {
    run.lvl += d - run.st;
    run.st = d;
  }
  nwFill();
  foes = run.foes;
  for (const e of foes) nwRow(e, 2); // nobody strikes the moment you land
  ring(PX, K + 16, 70, "#ffd98a", 1);
  sfx("gate");
  shake = 4;
  if (n >= 24) note(`${n} m in one flight`, { k: "big", c: "#ffd98a", pr: 2, l: 1.6 });
  // marks that pay once each
  const p = (S.lc.p[c.n] ??= 0),
    now = Math.floor(c.h / 50);
  if (now > p) {
    S.lc.p[c.n] = now;
    const e = (now - p) * nwPay(c.n);
    S.e += e;
    run.got += e;
    picks.push({ x: PX, y: K - 20, o: { c: "#7348b8", i: I.gem }, s: `${now * 50} m for the first time. +${e} essence`, l: 2 });
  }
  S.lc.b[c.n] = Math.max(nwBest(c.n), Math.round(c.h));
  const z = Math.min(7, Math.floor(c.h / NWZ));
  if (z > c.z) {
    c.z = run.w = z;
    run.pts += 2;
    heal(maxHp() * 0.3);
    fire_("clear");
    addXp(20 + z * 8);
    note(`${WORLDS[z].n}<br>You rest, and learn a little`, { k: "big", c: WORLDS[z].ui, pr: 5, l: 2.6 });
    sfx("stage_clear");
    fxFlare(0.5, "255,240,210");
  }
}

/* ---------- What you see ---------- */
// which lanterns the aim line would light
function nwAim() {
  const k = [aim.toFixed(3), run.casts, (T * 3) | 0].join();
  if (nwPre.k == k) return nwPre.L;
  nwPre.k = k;
  nwPre.L = new Set();
  const p = trace(2);
  for (const l of run.lc.L)
    if (!l.lit) for (let i = 0; i < p.length; i += 2) if (p[i][2] >= l.n && hyp(p[i][0] - l.x, p[i][1] - l.y) < NWR + 9) (nwPre.L.add(l), (i = 1e9));
  return nwPre.L;
}
// one picture for each kind and state. st: 0 out, 1 the line touches it, 2 burning
const nwSpr = (n, gold, st) =>
  fxSpr("lan" + [n, gold, st], 120, 140, (k) => {
    k.translate(60, 74);
    k.scale(1.9, 1.9);
    const c = st == 2 ? "#ffcf6a" : gold ? "#c9921e" : "#6a5ba6",
      rim = st ? "#ffe9b0" : gold ? "#ffd45e" : "#d9d0ff";
    if (st) {
      const d = k.createRadialGradient(0, 0, 4, 0, 0, 31);
      d.addColorStop(0, st == 2 ? "#ffdf90ee" : "#ffdf9066");
      d.addColorStop(1, "#ffb04000");
      k.fillStyle = d;
      k.fillRect(-32, -36, 64, 70);
    }
    const P = (c, ...p) => {
      k.fillStyle = c;
      k.beginPath();
      for (let i = 0; i < p.length; i += 2) k.lineTo(p[i], p[i + 1]);
      k.fill();
    };
    k.strokeStyle = "#120a1c";
    k.lineWidth = 5;
    k.lineJoin = "round";
    k.beginPath();
    k.arc(0, -19, 4, 0, TAU);
    k.stroke();
    k.strokeStyle = rim;
    k.lineWidth = 2;
    k.stroke();
    P("#120a1c", -15, -8, -8, -18, 8, -18, 15, -8, 15, 13, 11, 19, -11, 19, -15, 13);
    P(rim, -12.5, -8, -6.5, -15.5, 6.5, -15.5, 12.5, -8);
    P(c, -11.5, -6, 11.5, -6, 11.5, 12, -11.5, 12);
    P(rim, -13, 12, 13, 12, 10, 16.5, -10, 16.5);
    if (st == 2) {
      k.fillStyle = "#fffbe8";
      k.beginPath();
      k.ellipse(0, 3, 5, 8, 0, 0, TAU);
      k.fill();
      return;
    }
    if (n) {
      k.fillStyle = "#fff";
      k.font = cf(16, 800);
      k.textAlign = "center";
      k.fillText(n, 0, 9);
    } else if (gold) {
      k.save();
      k.translate(-9, -6);
      k.scale(0.31, 0.31);
      k.fillStyle = "#fff6d0";
      k.fill(new Path2D(I.chest), "evenodd");
      k.restore();
    } else {
      k.fillStyle = "#1c1236";
      k.beginPath();
      k.ellipse(0, 4, 2.6, 5, 0, 0, TAU);
      k.fill();
    }
  });
document.fonts?.ready?.then?.(() => {
  for (const k in fxSprs) if (k.startsWith("lan")) delete fxSprs[k];
});
function nwBack() {
  const c = run.lc,
    m0 = Math.ceil((c.h - (cam + H - K) / NWM) / 10) * 10;
  // height marks on both walls, your best as a line across
  for (let m = Math.max(0, m0); ; m += 10) {
    const y = K - (m - c.h) * NWM;
    if (y < cam - 10 || y < FT || m > NWTOP) break;
    if (y > K) continue;
    const big = m % 20 == 0;
    ln(big ? "#ffffff66" : "#ffffff30", big ? 3 : 2, 0, y, big ? 16 : 8, y);
    ln(big ? "#ffffff66" : "#ffffff30", big ? 3 : 2, W, y, W - (big ? 16 : 8), y);
    if (big) txt(m, W - 32, y + 5, "#ffffffb0", 14);
  }
  const b = nwBest(c.n),
    by = K - (b - c.h) * NWM;
  if (b > 20 && by < K - 30 && by > Math.max(FT, cam)) {
    g.setLineDash([10, 9]);
    ln("#ffd45e88", 2, 18, by, W - 18, by);
    g.setLineDash([]);
    txt("Your best", 60, by - 6, "#ffd45e", 14);
  }
}
// the screen got another shape: everything the board does not know about moves along
function nwFit() {
  const c = run.lc;
  if (c.k == K) return;
  const q = (K - TOP) / (c.k - TOP),
    f = (y) => K - (c.k - y) * q;
  for (const l of [...c.L, ...c.wait]) l.y = f(l.y);
  c.top = f(c.top);
  c.k = K;
}
function nwFront() {
  nwFit();
  const c = run.lc,
    on = mode == "aim" ? nwAim() : nwPre.L;
  for (const l of c.L) {
    if (l.y < cam - 50 || l.y > cam + H + 50 || l.y < FT) continue;
    const pop = Math.max(0, 1 - (T - (l.p ?? -9)) / 0.3),
      z = 1 + pop * 0.3;
    if (l.big != null) {
      const f = 1 - l.big / l.mx;
      add(1);
      glow("#ffd98a", l.x, l.y, 60 + 70 * f, 0.35 + 0.65 * f);
      add(0);
      g.drawImage(nwSpr(0, 1, f > 0.99 ? 2 : 1), l.x - 62 * z, l.y - 76 * z, 124 * z, 145 * z);
      circ(l.x, l.y, 46, "#120a1c", 8);
      g.strokeStyle = "#ffd45e";
      g.lineWidth = 5;
      g.beginPath();
      g.arc(l.x, l.y, 46, -Math.PI / 2, -Math.PI / 2 + TAU * f);
      g.stroke();
      if (l.big > 0) txt(l.big, l.x, l.y + 72, "#ffe9b0", 20);
      continue;
    }
    const st = l.lit ? 2 : mode == "aim" && on.has(l) ? 1 : 0;
    g.drawImage(nwSpr(l.n, l.g, st), l.x - 30 * z, l.y - 37 * z, 60 * z, 70 * z);
  }
  // the flight you are about to make
  if (mode == "fire") {
    const q = c.L.filter((l) => l.lit && l.big == null).sort((a, b) => a.y - b.y)[0];
    if (q) circ(q.x, q.y, 27 + Math.sin(T * 6) * 2, "#ffe9b0", 2.4);
  }
  // the dark, coming up from below
  const gap = nwGap(),
    y = K + 8 + Math.min(130, Math.max(0, gap) * 5);
  if (y < cam + H + 14) {
    for (const [d, col, v, s] of [[-9, "#3c1f6e", 1.1, 1], [0, "#150726", 1.7, -1]]) {
      g.fillStyle = col;
      g.globalAlpha = d ? 0.65 : 0.92;
      g.beginPath();
      g.moveTo(-9, cam + H + 30);
      for (let x = -9; x <= W + 20; x += 13) g.lineTo(x, y + d + Math.sin(x * 0.045 * s + T * v) * 7 + Math.sin(x * 0.11 + T * 2.3 * s) * 4);
      g.lineTo(W + 9, cam + H + 30);
      g.fill();
    }
    g.globalAlpha = 1;
  }
}

/* ---------- The end of a climb ---------- */
function nwEnd(win) {
  const c = run.lc,
    h = win ? NWTOP : Math.round(c.h),
    first = win && S.lc.n < c.n;
  nwGo = null;
  mode = "menu";
  S.run2 = null;
  S.lc.b[c.n] = Math.max(nwBest(c.n), h);
  let paid = 0;
  if (first) {
    S.lc.n = c.n;
    paid = 150 + 100 * c.n;
    S.e += paid;
    run.got += paid;
  }
  nwLast = { win: win ? 1 : 0, h, casts: run.casts, kills: run.kills };
  fire_("over");
  top_("hit", run.hi || 0);
  top_("combo", run.bk || 0);
  top_("nwh", h);
  featCheck(1);
  save();
  const got0 = S.e,
    fp = payFeats();
  sfx(win ? "world_clear" : "death");
  foes = run.foes = [];
  shots = [];
  things = [];
  cam = 0;
  menu = { dead: 1 };
  ui();
  const by = run.by,
    r0 = run.rank0,
    x0 = run.xp0,
    e0 = Math.max(0, got0 - run.got);
  show(
    `${win ? `<h2>You reach the light</h2><p>1,000 m. ${first ? `Night ${c.n + 1} is open: a faster dark, stronger enemies.` : "Again."}</p>` : `<h2>${h > c.b0 && h > 0 ? "New best: " + h + " m" : h + " m"}</h2>${
      c.bite ? `<p>The dark caught you.</p>` : by ? `<div class="killer">${mPic(`foe:${by.k}:${by.w}:0`)}<p><b>${by.k == "boss" ? "A boss" : FOE_N[by.k] || "An enemy"} got you for ${by.q}</b><small>Clear the way before you fly.</small></p></div>` : ""
    }`}${nwShaft(h, c.b0, 1)}${highlights()}<div class="gain"><div class="xpl"><span id="xr">Rank ${S.rank}</span><span id="xt">+${run.xpg} xp</span></div><div class="bar big"><i id="xb" style="transition:none;transform:scaleX(${S.rank < 50 ? cl(S.xp / xpFor(S.rank), 0, 1) : 1})"></i></div><p id="xn">${nextRank(S.rank)}</p><p class="gn">${ess(`<span id="en">${S.e}</span>`)} <small>+${run.got} this climb</small></p></div>${paidRow(fp)}<div class="stk"><button class="go" data-n>${first ? "Night " + (c.n + 1) : "Climb again"}</button><button class="alt" data-h>Home</button></div>`,
    "tight dead",
  );
  tally(r0, x0, e0);
  $("ov").onclick = (e) => {
    if (e.target.closest("[data-n]")) wipe(() => nwStart(first ? Math.min(10, c.n + 1) : c.n));
    else if (e.target.closest("[data-h]")) wipe(goHome);
  };
}
// the whole shaft in one picture: eight worlds, where you got to, your best
function nwShaft(h, best) {
  return `<div class="nwsh">${WORLDS.map((w, i) => `<i style="--c:${w.ui}" class="${h >= (i + 1) * NWZ ? "on" : h > i * NWZ ? "at" : ""}"><u style="width:${cl((h - i * NWZ) / NWZ, 0, 1) * 100}%"></u></i>`).join("")}${best ? `<b style="left:${cl(best / NWTOP, 0, 1) * 100}%"></b>` : ""}</div><p class="nwsl"><span>0 m</span><span>${best ? "Best " + best + " m" : ""}</span><span>1,000 m</span></p>`;
}

/* ---------- Its page and its place on the home screen ---------- */
function nwPage(n = Math.min(10, S.lc.n + 1)) {
  const ok = nwOpen(),
    mine = S.run2?.lc,
    top = Math.min(10, S.lc.n + 1),
    b = nwBest(n);
  $("home").hidden = true;
  show(
    `${mHead("Lantern Climb", "", 1)}<div class="nwart">${ico({ c: "#2c1a4e", i: NWI })}<p><b>1,000 m up, through all eight worlds.</b></p></div><div class="found"><div class="fi">${ico({ c: "#b07a1a", i: NWI })}<p>Your spells light lanterns. You fly to the highest one that burns.</p></div><div class="fi">${ico({ c: "#5b4a9a", i: I.zig })}<p>A number on a lantern is how many bounces a spell needs to light it.</p></div><div class="fi">${ico({ c: "#8c1f3a", i: I.hit })}<p>Enemies on your way strike as you fly past.</p></div><div class="fi">${ico({ c: "#1a0c30", i: I.moon })}<p>The dark rises with every cast and bites when it reaches you.</p></div></div>${
      ok ? `${nwShaft(b, b)}${top > 1 ? `<div class="nwn"><button class="alt" data-d="-1" ${n < 2 ? "disabled" : ""} aria-label="Night before">${NWLT}</button><b>Night ${n}<small>${n > S.lc.n ? "Not won yet" : "Won"}</small></b><button class="alt" data-d="1" ${n >= top ? "disabled" : ""} aria-label="Next night">${NWRT}</button></div>` : ""}` : `<div class="lkd">${ico({ c: "#2a2436", i: I.lock })}<p>Opens when you reach ${WORLDS[2].n}.</p></div>`
    }<div class="stk">${mine ? `<button class="go" data-c_>Continue, ${Math.round(mine.h)} m</button><button class="alt" data-p>Start over</button>` : `<button class="go ${ok ? "" : "off"}" data-p>${ok ? "Climb" : LOCK + " Locked"}</button>`}</div>`,
    "tight sk nwpg",
  );
  $("ov").onclick = (e) => {
    const t = (q) => e.target.closest(q);
    if (t("[data-d]")) return sfx("tap"), nwPage(cl(n + +t("[data-d]").dataset.d, 1, top));
    if (t("[data-c_]")) return wipe(() => $("cont").onclick());
    if (!t("[data-p]")) return;
    if (!ok) return sfx("no");
    if (!S.run2 || mine) return wipe(() => nwStart(n));
    show(
      `<h2>Leave your run?</h2><p>${trOld()} is still waiting. A climb takes its place.</p><div class="stk trask"><button class="go" data-y>Climb</button><button class="alt" data-n>Keep my run</button></div>`,
    );
    $("ov").onclick = (e) => (e.target.closest("[data-y]") ? wipe(() => nwStart(n)) : e.target.closest("[data-n]") && nwPage(n));
  };
}
const NWLT = '<svg width="16" height="18" viewBox="0 0 16 18" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 3 5 9l6 6"/></svg>',
  NWRT = '<svg width="16" height="18" viewBox="0 0 16 18" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 3 6 6-6 6"/></svg>';
CHIPS.push({
  k: "climb",
  on: () => S.wu > 1,
  html: () => `${ico({ c: nwOpen() ? "#b07a1a" : "#2a2436", i: NWI })}<span>Climb${nwOpen() ? "" : " " + LOCK}</span>`,
  go: () => nwPage(),
});
if (typeof ahead == "function") ahead({ id: "climb", n: "Lantern Climb", t: "1,000 m up, one lantern at a time", i: NWI, w: 3, open: nwOpen, how: "Reach " + WORLDS[2].n });
