/* Hexbound: ten more wizards. Their rule, their power, how they look and how you meet them. Loaded after powers.js, before wizpath.js.
   The first ten are in wizards.js and powers.js; both files fill the same tables (WZ, WZI, WZL, PWS), so nothing else has to know.
   w6(k, n): wizard k is playing and stands on step n of their path or higher (0: just playing). See wizpath.js. */
const W6T = { gale: 0.86, mabel: 0.88, hobb: 0.84, luma: 0.86, gus: 0.86, hugo: 1.1, pepper: 0.9, noor: 0.86, mort: 0.84, dot: 0.9 };
const w6Area = (x, y, r, d, c, f) => {
  for (const e of [...foes]) if (!e.dead && e.go == null && hyp(e.x - x, e.y - y) < r + e.r) (hurt(e, d, { area: 1, c }), f && !e.dead && f(e));
};
const w6Soft = (e) => !e.dead && e.k != "boss" && e.k != "image";

/* ---------- Rules ---------- */
Object.assign(WZT, Object.fromEntries(Object.entries(W6T).map(([k, dmg]) => [k, { dmg }])));
for (const k in W6T) WZ[k] = { m: { dmg: () => WZT[k].dmg } };

// Hugo: every spell is one huge ball
WZ.hugo.cast = (L) => {
  const G = {};
  for (const q of L) {
    const a = (G[q.k] ??= { q, n: 0, d: 0 });
    a.n++;
    a.d += q.d;
  }
  L.length = 0;
  for (const k in G) {
    const { q, n, d } = G[k];
    L.push(Object.assign(q, { d, i: 0, rs: (q.rs || 1) * Math.min(2.6, 1.5 + 0.12 * n), f: 0 }));
  }
};
// Dot and Dash: every second shot flies the other way round
WZ.dot.cast = (L) => {
  L.forEach((q, i) => i % 2 && (q.mir = !q.mir));
  if (w6("dot", 10)) L.push({ ...L[0], mir: 0, f: 0, pa: -Math.PI / 2, d: L.reduce((a, q) => a + q.d, 0) * 0.3, t: 0.05 });
};
// Hobb: bees that found nobody wait for the next cast
WZ.hobb.cast = () => {
  const n = run.bees || 0;
  run.bees = 0;
  for (let i = 0; i < n; i++) w6Bee(PX, K);
};

/* ---------- Bees ---------- */
let w6Bees = []; // on the wing: { x, y, e, t }
function w6Bee(x, y) {
  if (mode != "fire" || !can("wz", "bee", 40)) return;
  const e = foes.filter((e) => !e.dead).sort((a, b) => hyp(a.x - x, a.y - y) - hyp(b.x - x, b.y - y))[0];
  if (!e) return void (run.bees = Math.min(w6("hobb", 2) ? 14 : 7, (run.bees || 0) + 1));
  w6Bees.push({ x, y, e, t: T });
  if (w6Bees.length > 24) w6Bees.shift();
  soon(0.34, () => {
    const z = e.dead ? nearest(e.x, e.y, e, 900) : e;
    if (!z) return void (run.bees = Math.min(w6("hobb", 2) ? 14 : 7, (run.bees || 0) + 1));
    const queen = w6("hobb", 10) && (run.beeN = (run.beeN || 0) + 1) % 10 == 0;
    if (queen) (ring(z.x, z.y, 80, "#ffc93c", 1), sfx("boom"), w6Area(z.x, z.y, 74, best() * 2, "#ffc93c"));
    else hurt(z, best() * 0.45, { area: 1, c: "#ffd45e" });
    if (z.dead && w6("hobb", 6)) w6Bee(z.x, z.y);
  });
}

/* ---------- Lanterns ---------- */
// run.lan: [x, how far down the board 0 to 1, lit]
function w6Lanterns() {
  const n = w6("luma", 2) ? 4 : 3;
  run.lan = [];
  for (let i = 0; i < 60 && run.lan.length < n; i++) {
    const u = 1 - (0.2 + (0.62 * (run.lan.length + R())) / n) / LEN,
      x = rr(50, W - 50);
    if (i < 45 && (blocked(x, Y(u), 22) || run.lan.some((l) => hyp(l[0] - x, Y(l[1]) - Y(u)) < 90))) continue;
    run.lan.push([x, u, 0]);
  }
}
function w6LanternTouch(s, x, y) {
  for (let i = 0; i < run.lan.length; i++) {
    const l = run.lan[i];
    if (s.one["la" + i] || segD(l[0], Y(l[1]), x, y, s.x, s.y) > 24 + s.r * 0.5) continue;
    s.one["la" + i] = 1;
    pump(s, over_ ? 1.7 : 1.35);
    if (w6("luma", 6)) s.max++;
    fxThing("rune", l[0], Y(l[1]), { x: l[0], y: Y(l[1]) }, s);
    if (l[2]) continue;
    l[2] = 1;
    sfx("rune", { x: l[0] });
    if (run.lan.every((q) => q[2]) && !cs.blaze) {
      cs.blaze = 1;
      run.wzn++;
      if (w6("luma", 10)) run.wlb = (run.wlb || 0) + 1;
      const d = best() * (0.9 + 0.3 * Math.min(4, run.wlb || 0));
      sfx("meteor");
      fxQuake(5);
      for (const q of run.lan) (ring(q[0], Y(q[1]), 130, "#ffc46b", 1), glowRays(q[0], Y(q[1])));
      for (const e of [...foes]) if (!e.dead) hurt(e, d, { area: 1, c: "#ffc46b" });
      if (w6("luma", 4)) powUp(pwUnit() / 200);
    }
  }
}
const glowRays = (x, y) => puff(x, y, "#ffd45e", 9, 260);

/* ---------- Headstones ---------- */
const w6Stones = () => objs.filter((o) => o.wzs && !o.gone);
function w6Stone(x, y) {
  const L = w6Stones();
  if (y > K - 90 || y < FT + 24 || x < XL + 20 || x > XR - 20 || L.some((o) => hyp(o.x - x, o.y - y) < 46)) return;
  if (L.length > 5) w6Break(L[0], 1);
  objs = objs.concat({ t: "bump", r: 13, x, y, x0: x, y0: y, id: 4910 + ((run.wzid = (run.wzid || 0) + 1) % 60), pop: 0.25, wzs: w6("mort", 2) ? 5 : 3, ey: 14 });
}
function w6Break(o, quiet) {
  if (o.gone) return;
  o.gone = 1;
  objs = objs.filter((q) => q != o);
  puff(o.x, o.y, "#b9c4b0", 10, 170);
  if (quiet || mode != "fire") return;
  ring(o.x, o.y, 78, "#a6ef5d", 1);
  sfx("boom", { x: o.x });
  w6Area(o.x, o.y, 72, best() * 0.8, "#a6ef5d");
  if (w6("mort", 6) && can("wz", "mheal", 3)) heal(1);
  if (w6("mort", 10)) w6Ghost(o.x, o.y);
}
function w6Ghost(x, y) {
  if (!can("wz", "ghost", 30)) return;
  const z = shot(lead(), -Math.PI / 2 + rr(-1, 1), best() * 0.5, { x, y, sub: "soul", max: 4, pc: 0 }),
    e = z && nearest(x, y, null, 900);
  if (e) turnTo(z, e);
}

/* ---------- Bells ---------- */
function w6Ring(s) {
  if (!can("wz", "ring", 40)) return;
  const n = (cs.rings = (cs.rings || 0) + 1),
    great = w6("mabel", 10) && n % 6 == 0,
    r = (great ? 190 : Math.min(120, 58 + s.b * 4)) * (over_ && w6("mabel", 4) ? 1.3 : 1);
  ring(s.x, s.y, r, "#ffd98a", great ? 1 : 0);
  ring(s.x, s.y, r * 0.55, "#fff3dc");
  sfx("crystal", { x: s.x });
  run.wzn++;
  w6Area(s.x, s.y, r, best() * (great ? 1.1 : 0.5), "#ffd98a", w6("mabel", 6) ? (e) => push(e, 16) : 0);
}

/* ---------- Edges in the kitchen ---------- */
function w6Edge(s) {
  const left = s.x < W / 2,
    m = s.m;
  m.pep = (m.pep || 0) | (left ? 1 : 2);
  ring(s.x, s.y, 26, left ? "#ff7a3c" : "#e8f4ff");
  if (pwOn("pepper") && can("wz", "steam", 16)) {
    beams.push({ p: [XL, s.y, XR, s.y], l: 0.32, m: 0.32, w: 13, c: "#ffb98a" });
    sfx("wind", { x: s.x, v: 0.6 });
    for (const e of [...foes])
      if (!e.dead && Math.abs(e.y - s.y) < e.r + 13) {
        hurt(e, best() * 0.5, { area: 1, c: "#ffb98a" });
        if (w6("pepper", 4)) push(e, 14);
      }
  }
  if (w6("pepper", 10) && (cs.pot = (cs.pot || 0) + 1) == 12) {
    fxTitle("Boiled over", "", "#ff8a4a", 1, 0.8, 1);
    for (const e of [...foes].sort((a, b) => b.hp - a.hp).slice(0, 8)) (ring(e.x, e.y, 60, "#ff7a3c", 1), hurt(e, best() * 1.5, { area: 1, c: "#ff7a3c" }));
  }
}

/* ---------- The star ---------- */
function w6Mark() {
  for (const e of run.foes) e.wst = 0;
  const L = run.foes.filter((e) => !e.dead && e.k != "image" && e.k != "thief");
  if (!L.length) return;
  seeded((run.wzr ??= (Math.random() * 1e6) | 0) + run.casts * 131, () => {
    // someone you can see: the nearer half of the board
    const N = L.filter((e) => e.ty > K - (K - TOP) * 0.8);
    any(N.length ? N : L).wst = 1;
  });
}
function w6Fall(e, d = 1) {
  if (e.dead) return;
  beams.push({ p: [e.x + 60, e.y - 260, e.x, e.y], l: 0.3, m: 0.3, w: 6, c: "#fff0a8" });
  ring(e.x, e.y, 46, "#fff0a8", 1);
  sfx("meteor", { x: e.x, v: 0.5 });
  hurt(e, best() * d, { area: 1, c: "#fff0a8" });
}
const w6Strong = (n) => foes.filter((e) => !e.dead).sort((a, b) => b.hp - a.hp).slice(0, n);

/* ---------- Hooks into the game ---------- */
{
  const bo0 = bounced,
    st0 = strike,
    fm0 = foeMul,
    fl0 = fly,
    sr0 = startRound,
    ct0 = closeTo,
    sh0 = shot,
    pd0 = pwDraw;
  bounced = (s, code) => {
    const edge = code == 1 && s.edge && !s.wall,
      stone = code == 2 && s.bmp?.wzs ? s.bmp : null,
      solid = code == 3 || code == 2 || (code == 1 && s.wall);
    bo0(s, code);
    if (s.sub) return;
    bump("bnc");
    if (solid) bump("solid");
    const k = run.wz;
    if (k == "mabel" && (pwOn(k) || s.b % (w6(k, 2) ? 3 : 4) == 0)) w6Ring(s);
    else if (k == "gus" && solid) {
      pump(s, 1.3);
      run.wzn++;
      ring(s.x, s.y, 22, "#ffcf6b");
      if (w6(k, 6)) s.max++;
      if (w6(k, 10) && (cs.dig = (cs.dig || 0) + 1) % 6 == 0 && can("wz", "cave", 6)) {
        fxQuake(4);
        for (const e of [...foes].filter(w6Soft).sort(() => R() - 0.5).slice(0, 3)) (puff(e.x, e.y - 20, "#b59a7a", 8, 160), hurt(e, best(), { area: 1, c: "#d9b98a" }));
        sfx("boom_big");
      }
    } else if (k == "pepper" && edge) w6Edge(s);
    else if (k == "hugo" && w6(k, 2) && s.r < 34) (s.r *= 1.05, pump(s, 1.05));
    if (stone && --stone.wzs <= 0) w6Break(stone);
  };
  strike = (s, e) => {
    const wst = e.wst,
      first = !cs.struck && !s.sub;
    if (first) cs.struck = 1;
    if (wst && !s.sub && run.wz == "noor") {
      e.wst = 0;
      if (first || cs.align) {
        const far = w6("noor", 2) && s.b > 0;
        if (first) (cs.star = far ? 1.6 : 1.4);
        ring(e.x, e.y, 70, "#fff0a8", 1);
        say(first ? "Star struck" : "Aligned", e.x, e.y - e.r - 14, "#fff0a8", 20, 0.9);
        sfx("prism", { x: e.x });
        if (cs.align) for (const f of w6Strong(1)) w6Fall(f, 1.6);
        run.wzn++;
      }
      cs.wst = e.id;
    }
    st0(s, e);
    if (s.sub) return;
    const k = run.wz;
    if (k == "gale" && !e.dead) {
      const was = e.kd;
      push(e, 15);
      if (e.kd && !was) (run.wzn++, ring(e.x, e.y, 34, "#bff5e6"), hurt(e, best() * 0.6, { area: 1, c: "#bff5e6" }));
    } else if (k == "pepper" && s.m.pep) {
      if (s.m.pep == 3) {
        s.m.pep = 0;
        run.wzn++;
        blast2(s.x, s.y, w6("pepper", 6) ? 92 : 64, best() * 0.8);
      } else if (s.m.pep == 1 && !e.dead) ignite(e, s.d * 0.35, s.k);
    } else if (k == "hobb" && cs.honey?.includes(e.id) && !e.hny) {
      e.hny = 1;
      w6Bee(e.x, e.y);
    }
  };
  const blast2 = (x, y, r, d) => boom(x, y, r, d, null);
  foeMul = (e, o, c) => {
    let m = fm0(e, o, c);
    const k = run.wz,
      s = o.s;
    if (k == "dot" && s && !s.sub) {
      const v = s.vx < 0 ? 1 : 2,
        at = run.casts * 4;
      if ((e.w6s || 0) < at) e.w6s = at;
      if ((e.w6s - at) & (3 - v)) {
        m *= w6(k, 6) ? 1.75 : 1.5;
        if (can("wz", "both", 14)) (ring(e.x, e.y, e.r * 1.8, "#9fd8ff"), run.wzn++);
      }
      e.w6s |= v;
    } else if (k == "pepper" && s?.m?.pep == 2) m *= 1.3;
    else if (k == "noor" && cs.star) m *= cs.star;
    else if (k == "gale" && w6(k, 2) && e.kd) m *= 1.15;
    else if (k == "tansy" && w6(k, 2) && cs.raked?.includes(e.id)) m *= 1.25;
    return m;
  };
  fly = (dt, fast) => {
    const L = run.wz == "luma" && run.lan?.length ? shots.filter((s) => !s.sub).map((s) => [s, s.x, s.y]) : 0;
    fl0(dt, fast);
    if (L) for (const [s, x, y] of L) if (!s.dead && hyp(s.x - x, s.y - y) < 160) w6LanternTouch(s, x, y);
    if (pwOn("gus"))
      for (const s of shots)
        if (!s.sub && !s.dead)
          for (const q of objs)
            if (w6Solid(q) && !s.one["dg" + q.id] && (q.t == "wall" ? nearD(q, s.x, s.y) : hyp(q.x - s.x, q.y - s.y) - (q.r || 14)) < 16) {
              s.one["dg" + q.id] = 1;
              if ((s.one.dg = (s.one.dg || 0) + 1) < 7) pump(s, 1.35);
              puff(s.x, s.y, "#d9b98a", 7, 170);
              sfx("ice", { x: s.x, v: 0.5 });
            }
  };
  // Gus digs: what is solid is not there for his spells, and the aim line knows it
  closeTo = (o) => {
    const L = ct0(o);
    if (!pwOn("gus")) return L;
    if (o.w6n != L) ((o.w6n = L), (o.w6o = L.filter((q) => !w6Solid(q))));
    return o.w6o;
  };
  shot = (k, a, d, o) => {
    const q = sh0(k, a, d, o);
    if (!q || q.sub) return q;
    if (pwOn("hugo")) q.pc = 99;
    if (w6("wren", 2) && run.r == 0) q.pc += 2;
    if (w6("pepper", 2) && !cs.pep1) (cs.pep1 = 1, (q.m.pep = 3));
    return q;
  };
  startRound = (first, resumed) => {
    if (first && !resumed && w6("gale", 10)) {
      const n = Math.min(...run.foes.filter((e) => e.k != "boss").map((e) => e.n));
      for (const e of run.foes) if (e.n == n && e.k != "boss" && e.n < turns()) place(e, ++e.n);
    }
    if (run.wz == "noor" && !run.bs) w6Mark();
    sr0(first, resumed);
    w6Bees = [];
  };
  pwDraw = () => {
    pd0();
    if (run && mode != "menu" && mode != "home") w6Draw();
  };
}
const w6Solid = (q) => !q.gone && !q.off && !q.wzs && (q.t == "wall" || q.t == "bump" || TOUCH[q.t]);
ON.stage.push(() => {
  run.bees = 0;
  run.wlb = 0;
  objs = objs.filter((o) => !o.wzs);
  if (run.wz == "luma") w6Lanterns();
  if (run.wz == "gus" && !run.bs)
    for (let j = 0; j < (w6("gus", 2) ? 3 : 2); j++)
      for (let i = 0; i < 40; i++) {
        const x = rr(70, W - 70),
          y = K - (K - TOP) * rr(0.3, 0.72),
          a = any([-1, 1]) * rr(0.35, 0.9);
        if ([-24, 0, 24].some((t) => blocked(x + Math.cos(a) * t, y + Math.sin(a) * t, 22))) continue;
        objs = objs.concat({ t: "wall", x, y, x0: x, y0: y, a, l: 58, id: 4960 + j, wzb: 1, ey: 40 });
        break;
      }
});
ON.kill.push((e, o) => {
  if (mode != "fire" || !run) return;
  const k = run.wz;
  if (k == "hobb") w6Bee(e.x, e.y);
  if (k == "mort") {
    w6Stone(e.x, e.y);
    if (pwOn(k)) for (let i = 0; i < (w6(k, 4) ? 3 : 2); i++) w6Ghost(e.x, e.y);
  }
  if (k == "hugo" && o?.s && !o.s.sub) pump(o.s, 1.08);
  if (k == "noor" && cs.wst == e.id) {
    cs.wst = 0;
    run.stars = (run.stars || 0) + 1;
    for (const f of w6Strong(w6(k, 10) && run.stars % 3 == 0 ? 6 : 1)) w6Fall(f, 1.2);
    if (w6(k, 6)) (ring(e.x, e.y, 80, "#fff0a8", 1), w6Area(e.x, e.y, 76, best() * 0.7, "#fff0a8"));
  }
});
ON.cast.push(() => {
  w6Bees = [];
  if (run.wz == "luma" && run.lan) for (const l of run.lan) l[2] = 0;
});

/* ---------- Powers ---------- */
Object.assign(PWS, {
  gale: {
    n: "Great gust", c: "#8ff0d2", cd: 6,
    i: "M6 20h28a6 6 0 1 0-6-6h-5a11 11 0 1 1 11 11H6zm0 9h38a8 8 0 1 1-8 8h5a3 3 0 1 0 3-3H6zm0 9h18a7 7 0 1 1-7 7h5a2 2 0 1 0 2-2H6z",
    t: "Blows everyone one step away. Bosses stay",
    s: "They are one step further away",
    ok: () => pwSoft().length > 0,
    tap() {
      for (const e of pwSoft()) {
        if (e.k == "rider") continue;
        const { x, y } = e;
        e.n++;
        place(e, Math.min(turns(), e.n), x);
        const [a, b] = [e.tx, e.ty];
        Object.assign(e, { x, y });
        pwSlide(e, a, b);
        if (w6("gale", 4)) hurt(e, best() * 0.7, { area: 1, c: "#8ff0d2" });
      }
      foes = run.foes = run.foes.filter((e) => !e.dead);
      fxQuake(4);
    },
    cast() {},
  },
  mabel: {
    n: "Toll", c: "#ffd98a", cd: 4,
    i: "M29 5a5 5 0 0 1 5 5c8 2 11 9 11 17v9l5 7H8l5-7v-9c0-8 3-15 11-17a5 5 0 0 1 5-5zM22 46h14a7 7 0 0 1-14 0z",
    t: "This cast, every single bounce rings the bell",
    s: "Every bounce rings. Find a line with many",
    tap() {},
    undo() {},
    cast() {},
  },
  hobb: {
    n: "Honey pot", c: "#ffc93c", cd: 5,
    i: "M14 8h30v7H14zM11 19h36c4 9 4 22-3 33H14C7 41 7 28 11 19zm9 9v11c0 4 6 4 6 0v-5c0-3 4-3 4 0v10c0 4 6 4 6 0V28z",
    t: "Honey glues the thickest crowd to the ground. They do not step, and hitting them frees bees",
    s: "They are stuck. Hit them to free bees",
    ok: () => foes.length > 0,
    tap() {
      const c = crowd(120);
      cs.pot_ = { x: c.x, y: c.y };
      cs.honey = foes.filter((e) => !e.dead && hyp(e.x - c.x, e.y - c.y) < 120 + e.r).map((e) => ((e.hny = 0), e.id));
    },
    undo: () => (cs.honey = cs.pot_ = null),
    cast() {
      for (const e of foes) if (cs.honey?.includes(e.id) && w6Soft(e)) e.rsh = run.casts;
      if (w6("hobb", 4)) for (let i = 0; i < 6; i++) w6Bee(cs.pot_.x, cs.pot_.y);
    },
  },
  luma: {
    n: "Light the way", c: "#ffc46b", cd: 4,
    i: "M24 4h10v5h5l4 9H15l4-9h5zM16 21h26l-3 27H19zm12 5c-5 6-5 9-5 11a6 6 0 0 0 12 0c0-3-3-6-7-11zM17 50h24v4H17z",
    t: "The lanterns fly onto the line you aim and shine twice as bright",
    s: "Aim. The lanterns wait on your line",
    tap() {},
    undo() {},
    cast() {
      const p = trace(5, 1),
        n = run.lan.length;
      run.lan.forEach((l, i) => {
        const q = p[Math.min(p.length - 1, Math.floor((p.length * (i + 0.8)) / (n + 0.6)))];
        l[0] = q[0];
        l[1] = (q[1] - FT) / (K - FT);
      });
    },
  },
  gus: {
    n: "Tunnel", c: "#ffcf6b", cd: 4,
    i: "M7 18Q29 2 51 18l-3 4Q38 15 32 15v37h-6V15q-6 0-16 7z",
    t: "Spells dig straight through walls and obstacles, and come out stronger",
    s: "Nothing blocks you now. Aim right through",
    tap() {},
    undo() {},
    cast() {},
  },
  hugo: {
    n: "Boulder", c: "#c9b8ff", cd: 4,
    i: "M29 8a21 21 0 1 0 1 0zm-7 9 8 2-3 7-8-1zm13 9 7 4-4 8-8-4zM19 32l7 5-4 7-6-5z",
    t: "This cast rolls straight through everyone",
    s: "Nobody stops it. Roll",
    tap() {},
    undo() {},
    cast() {
      if (w6("hugo", 4)) for (const q of line) q.rs = (q.rs || 1) * 1.3;
    },
  },
  pepper: {
    n: "Steam", c: "#ff9a6b", cd: 3,
    i: "M8 28h42v6c0 10-7 16-14 16H22C15 50 8 44 8 34zM17 24c-5-6 5-8 0-16h5c5 8-5 10 0 16zm10 0c-5-6 5-8 0-16h5c5 8-5 10 0 16zm10 0c-5-6 5-8 0-16h5c5 8-5 10 0 16z",
    t: "Every bounce off an edge shoots steam across the whole board",
    s: "Bounce off the edges, level with your enemies",
    tap() {},
    undo() {},
    cast() {},
  },
  noor: {
    n: "Alignment", c: "#fff0a8", cd: 4,
    i: "M29 4l4 9 10 1-8 6 3 10-9-6-9 6 3-10-8-6 10-1zM12 36l2 5 6 .5-5 3.500 2 6-5-3.500-5 3.500 2-6-5-3.500 6-.5zm34 0 2 5 6 .5-5 3.500 2 6-5-3.500-5 3.500 2-6-5-3.500 6-.5z",
    t: "Three enemies wear a star. Each one you hit calls a star down on the strongest",
    s: "Hit the three with stars",
    ok: () => foes.length > 1,
    tap() {
      cs.align = 1;
      cs.was = foes.filter((e) => e.wst).map((e) => e.id);
      const L = foes.filter((e) => !e.wst && !e.dead && e.k != "image" && e.ty > K - (K - TOP)).sort((a, b) => a.id - b.id);
      let n = (w6("noor", 4) ? 5 : 3) - cs.was.length;
      for (let i = 0; i < L.length && n > 0; i += Math.max(1, Math.floor(L.length / 5))) ((L[i].wst = 1), n--);
    },
    undo() {
      for (const e of foes) e.wst = cs.was.includes(e.id) ? 1 : 0;
      cs.align = 0;
    },
    cast() {},
  },
  mort: {
    n: "Wake the dead", c: "#a6ef5d", cd: 4,
    i: "M29 6c12 0 18 9 18 20v26l-6-5-6 5-6-5-6 5-6-5-6 5V26C11 15 17 6 29 6zm-7 15a4 5 0 1 0 1 0zm13 0a4 5 0 1 0 1 0zM25 35h8v6h-8z",
    t: "Everyone defeated in this cast sends 2 ghosts at the others",
    s: "Defeat one, and ghosts go after the rest",
    tap() {},
    undo() {},
    cast() {},
  },
  dot: {
    n: "Fold", c: "#9fd8ff", cd: 4,
    i: "M6 10l21 6v36L6 46zm46 0-21 6v36l21-6zM12 24l9 3v5l-9-3zm34 0-9 3v5l9-3z",
    t: "Folds the board in half. The emptier side lands on the fuller one",
    s: "All on one side now. Aim there",
    ok: () => pwSoft().length > 1,
    tap() {
      const L = pwSoft().filter((e) => e.k != "rider"),
        left = L.filter((e) => e.x < W / 2).length > L.length / 2;
      for (const e of L) {
        if (e.x < W / 2 == left) continue;
        for (const d of [0, 14, -14, 28, -28, 44, -44]) {
          const x = cl(XL + XR - e.x + d, XL + e.r + 4, XR - e.r - 4);
          if (blocked(x, e.y, e.r) && d != -44) continue;
          if (!blocked(x, e.y, e.r)) pwSlide(e, x, e.y);
          break;
        }
        if (w6("dot", 4)) hurt(e, best() * 0.7, { area: 1, c: "#9fd8ff" });
      }
      foes = run.foes = run.foes.filter((e) => !e.dead);
    },
    cast() {},
  },
});

/* ---------- On the board ---------- */
function w6StoneArt(o) {
  const z = o.pop > 0 ? 1 + o.pop * 0.6 : 1;
  g.save();
  g.translate(o.x, o.y);
  g.scale(z, z);
  el(0, 13, 14, 4, "#00000066");
  g.fillStyle = "#8f9c8c";
  g.beginPath();
  g.moveTo(-10, 13);
  g.lineTo(-10, -4);
  g.quadraticCurveTo(-10, -15, 0, -15);
  g.quadraticCurveTo(10, -15, 10, -4);
  g.lineTo(10, 13);
  g.fill();
  ln("#c9d6c2", 2, -7, -5, -4, -10, 1, -12);
  ln("#5d6a5c", 2, -5, -2, 5, -2);
  ln("#5d6a5c", 2, -5, 4, 5, 4);
  if (o.wzs < 3) ln("#3c463c", 1.8, 3, -14, 0, -7, 5, 0, 1, 7);
  if (o.wzs < 2) ln("#3c463c", 1.8, -9, 2, -3, 6, -6, 12);
  g.restore();
}
function w6BeeArt(x, y, z = 1) {
  const w = Math.sin(T * 60 + x) * 2;
  el(x - 2 * z, y - 4 * z, 3.4 * z, 2 * z + w * 0.4, "#ffffffbb", -0.5);
  el(x, y, 5 * z, 3.6 * z, "#ffc93c");
  ln("#2a1a10", 1.6 * z, x - 1 * z, y - 3 * z, x - 1 * z, y + 3 * z);
  ln("#2a1a10", 1.6 * z, x + 2 * z, y - 2.6 * z, x + 2 * z, y + 2.6 * z);
}
function w6Draw() {
  const k = run.wz;
  if (k == "luma" && run.lan) {
    const L = over_ && mode == "aim" ? trace(5, 1) : null;
    run.lan.forEach(([x, u, on], i) => {
      let y = Y(u);
      if (L) {
        const q = L[Math.min(L.length - 1, Math.floor((L.length * (i + 0.8)) / (run.lan.length + 0.6)))];
        ((x = q[0]), (y = q[1]));
      }
      if (y < cam - 40 || y > cam + H + 40) return;
      const b = calm ? 0 : Math.sin(T * 2 + i * 2) * 2.5;
      add(1);
      glow("#ffb347", x, y + b, on ? 62 : 34, on ? 0.95 : 0.5);
      add(0);
      ln("#c9a24a", 2, x, y - 17 + b, x, y - 11 + b);
      poly("#5b4a34", x - 9, y - 10 + b, x + 9, y - 10 + b, x + 6, y - 15 + b, x - 6, y - 15 + b);
      box(on ? "#fff3c4" : "#c98a3c", x - 7, y - 10 + b, 14, 17, 3);
      el(x, y - 1 + b, 3, 5, on ? "#ffffff" : "#ffd98a");
      box("#5b4a34", x - 9, y + 7 + b, 18, 4, 2);
    });
  }
  if (k == "hobb") {
    if (cs.pot_ && (over_ || mode == "fire")) {
      g.globalAlpha = 0.3;
      el(cs.pot_.x, cs.pot_.y, 122, 108, "#ffb52e");
      g.globalAlpha = 1;
      circ(cs.pot_.x, cs.pot_.y, 118, "#ffd98a88", 3);
    }
    for (const b of w6Bees) {
      const q = (T - b.t) / 0.4;
      if (q > 1 || q < 0) continue;
      w6BeeArt(b.x + (b.e.x - b.x) * q, b.y + (b.e.y - b.y) * q - Math.sin(q * 3.14) * 26, 1.2);
    }
    for (let i = 0; i < (run.bees || 0) && mode != "fire"; i++) w6BeeArt(PX + Math.cos(T * 2 + i * 0.9) * (50 + (i % 3) * 6), K + 30 + Math.sin(T * 2.6 + i * 0.9) * 24);
  }
  if (k == "noor")
    for (const e of foes)
      if (e.wst && !e.dead && (mode == "aim" || mode == "enter" || mode == "fire")) {
        const y = e.y - e.r - 15 + (calm ? 0 : Math.sin(T * 3) * 2);
        add(1);
        glow("#fff0a8", e.x, y, 26, 0.8);
        add(0);
        wzStarArt("#fff0a8", e.x, y, 10);
        circ(e.x, e.y, e.r + 5, "#fff0a8", 2.4);
      }
  if (k == "pepper" && mode != "march") {
    // the hot edge and the salt edge
    const a = pwOn(k) ? 0.75 : 0.4;
    g.globalAlpha = a;
    ln("#ff7a3c", 5, XL + 2, cam, XL + 2, Math.min(K, cam + H));
    ln("#e8f4ff", 5, XR - 2, cam, XR - 2, Math.min(K, cam + H));
    g.globalAlpha = 1;
    for (const s of shots) if (s.m?.pep) circ(s.x, s.y, s.r + 4, s.m.pep == 3 ? "#ffd45e" : s.m.pep == 1 ? "#ff7a3c" : "#e8f4ff", 2.4);
  }
  if (k == "dot" && mode == "aim") {
    const q = trace(1, 0, -Math.PI - aim);
    g.globalAlpha = 0.6;
    for (let i = 9; i < q.length; i += 8) el(q[i][0], q[i][1], 2, 2, "#9fd8ff");
    g.globalAlpha = 1;
  }
}

/* ---------- Who they are ---------- */
const w6Less = (k) => `Spells deal ${wzSum(WZT[k].dmg)} less damage`,
  w6Free = (n) => ["Free " + WORLDS[n - 1].n, n * 5, bestD];
Object.assign(WZI, {
  gale: {
    n: "Gale", t: "The wind caller", up: "Every hit pushes enemies back a little", down: w6Less("gale"), sig: "Whoever is blown back a whole step is hurt by the fall",
    own: "hail", un: w6Free(2), star: ["Blow back 12 enemies on one stage", () => run.wzn > 11],
  },
  mabel: {
    n: "Mabel", t: "The bell ringer", up: "Every fourth bounce of a spell rings and hurts all around", down: w6Less("mabel"), sig: "The more a spell has bounced, the further it rings",
    own: "darts", un: ["Bounce 3,000 times", 3000, () => S.f.bnc], star: ["Ring 60 times on one stage", () => run.wzn > 59],
  },
  pepper: {
    n: "Pepper", t: "The cook", up: "Left edge: spells burn. Right edge: they hit 30% harder", down: w6Less("pepper"), sig: "A spell that touched both blows up on its next hit",
    own: "keg", un: ["Learn 8 spells", 8, () => Object.keys(SPELLS).filter(known).length], star: ["Set off 25 such blasts on one stage", () => run.wzn > 24],
  },
  luma: {
    n: "Luma", t: "The lamplighter", up: "Hangs 3 lanterns. Spells through one get 35% stronger", down: w6Less("luma"), sig: "Light all of them in one cast and the light burns everyone",
    own: "coals", un: w6Free(3), star: ["Light all lanterns 3 times on one stage", () => run.wzn > 2],
  },
  gus: {
    n: "Gus", t: "The miner", up: "Walls and obstacles make spells 30% stronger", down: w6Less("gus"), sig: "Leaves two beams of his own on every board",
    own: "pinball", un: ["Hit 1,500 walls and obstacles", 1500, () => S.f.solid], star: ["Hit 80 obstacles on one stage", () => run.wzn > 79],
  },
  hobb: {
    n: "Hobb", t: "The beekeeper", up: "Every kill frees a bee that stings the next enemy", down: w6Less("hobb"), sig: "Bees with nobody left to sting wait for your next cast",
    own: "raven", un: ["Defeat 3,000 enemies", 3000, () => S.f.kills], star: ["Defeat 30 enemies in one cast", () => run.bk > 29],
  },
  noor: {
    n: "Noor", t: "The star reader", up: "One enemy wears a star. Hit it first and the whole cast hits 40% harder", down: w6Less("noor"), sig: "Defeat it and a star falls on the strongest enemy",
    own: "constellation", un: w6Free(4), star: ["Hit the star first 4 times on one stage", () => run.wzn > 3],
  },
  hugo: {
    n: "Hugo", t: "The heavy hand", up: "All shots of a spell roll as one huge ball", down: "Every spell fires only once", sig: "Every kill makes the ball 8% stronger",
    own: "snowball", un: ["Reach rank 15", 15, () => S.rank], star: ["Clear a stage with a cast that defeats 20", () => run.ck > 19],
  },
  mort: {
    n: "Mort", t: "The gravedigger", up: "Enemies leave headstones. Spells bounce off them and get stronger", down: w6Less("mort"), sig: "After three hits a stone bursts and hurts all around",
    own: "doll", un: w6Free(6), star: ["Defeat 40 enemies on one stage", () => run.wzm > 39],
  },
  dot: {
    n: "Dot and Dash", t: "The twins", up: "Every second shot flies mirrored", down: w6Less("dot"), sig: "Enemies hit from both sides take 50% more damage",
    own: "echo", un: w6Free(8), star: ["Hit 50 enemies from both sides on one stage", () => run.wzn > 49],
  },
});
ON.stage.push(() => (run.wzm = 0));
ON.kill.push(() => (run.wzm = (run.wzm || 0) + 1));
WZK.length = 0;
WZK.push("wren", "tansy", "bram", "gale", "juno", "mabel", "pim", "pepper", "fitch", "luma", "orla", "gus", "hobb", "rook", "noor", "nix", "hugo", "sefa", "mort", "dot");

/* ---------- How they look (see wizards.js for the frame) ---------- */
Object.assign(WZL, {
  gale: {
    skin: "#f0c8a8", nose: "#e2a488", hair: "#3fae9a", brow: "#2a7f70", wood: "#8a7a68", light: "#8ff0d2", trim: "#d9fff2",
    robe: ["", "#4fb8a4", "#2a6f78"],
    back(t) {
      wzBlob("#3fae9a", 4, -17, -20, -20, -34, -8 + t, -26, -6 + t, -32, 0 + t, -22, -1, -14, 4, -4, 0); // hair in the wind
      wzBlob("#ffe07a", -6, 2, -22, 4 + t, -34, 14 + t, -22, 13 + t, -4, 9);
    },
    front() {
      poly("#ffe07a", -9, 1, 9, 1, 7, 7, -8, 7);
      wzBlob("#3fae9a", -10, -13, -2, -6, 10, -14, 0, -18, -10, -13);
      el(0, 0.4, 2, 1.6, "#8a3f2c");
    },
    hat(c, d, t) {
      g.save(); // an umbrella
      g.translate(0, -15);
      g.rotate(-0.12 + t * 0.012);
      ln("#8a7a68", 3, 0, 0, 0, -32);
      wzBlob(d, -30, -7, -26, -29, 0, -29, 26, -29, 30, -7, 25, -12, 20, -7, 15, -12, 10, -7, 0, -12, -10, -7, -15, -12, -20, -7, -25, -12, -30, -7);
      wzBlob("#d9fff2", -10, -7, -12, -25, 0, -29, 12, -25, 10, -7, 0, -12, -10, -7);
      ln("#8a7a68", 3, 0, -28, 0, -35);
      g.restore();
    },
    tip() {
      ln("#8a7a68", 3, -9, 0, 9, 0);
      poly("#d9fff2", 9, -6, 17, 0, 9, 6);
      poly("#d9fff2", -8, 0, -15, -6, -15, 6);
    },
  },
  mabel: {
    skin: "#7a4a32", nose: "#93603f", hair: "#4a2a52", brow: "#2c1a30", wood: "#6a4a30", light: "#ffd98a", trim: "#ffd98a", wide: 1.08,
    robe: ["", "#8c4a9e", "#532a68"],
    back() {
      for (const s of [-1, 1]) wzBlob("#4a2a52", s * 5, -16, s * 17, -12, s * 14, 4, s * 12, 9, s * 7, 3);
    },
    front() {
      wzBlob("#fff", -4.4, -0.4, 0, 5, 4.4, -0.4, 0, 1, -4.4, -0.4);
      ln("#c9a24a", 2.2, 0, 4, 0, 26);
      for (const y of [11, 19]) (el(0, y, 3, 3, "#ffd98a"), el(0, y + 1.4, 1, 1, "#7a5230"));
    },
    hat(c, d, t) {
      wzBlob("#d9a23c", -21, -12, -13, -17, -12, -28, -10, -42, 0, -43, 10, -42, 12, -28, 13, -17, 21, -12); // a bell
      wzBlob("#ffe2a0", -12, -14, -8, -20, -7, -29, -6, -38, -1, -40, -4, -26, -5, -14);
      ln("#a8701e", 3.4, -20, -12.5, 20, -12.5);
      ln("#a8701e", 2, -12, -25, 12, -25);
      circ(0, -46, 4, "#d9a23c", 3);
      el(t * 1.6, -10, 4.4, 4, "#7a4a14");
    },
    tip() {
      wzBlob("#ffd98a", -8, 6, -5, 2, -4, -4, 0, -11, 4, -4, 5, 2, 8, 6);
      el(0, 7, 2.4, 2.4, "#a8701e");
    },
  },
  pepper: {
    skin: "#f2c9a4", nose: "#e88f74", hair: "#d9482a", brow: "#b83a20", wood: "#9a7046", light: "#ff9a6b", trim: "#ff7a3c", wide: 1.14, tall: 0.94,
    robe: ["", "#f3ece0", "#c4b6a6"],
    back() {
      el(-11, -5, 5, 6, "#d9482a");
      el(11, -5, 5, 6, "#d9482a");
    },
    front() {
      for (const s of [-1, 1]) (el(s * 6.6, -4, 2.6, 1.8, "#f08a6e99"), wzBlob("#d9482a", 0, -1.6, s * 6, -3.6, s * 10, 1, s * 5, 3, 0, -0.6));
      poly("#e0402a", -8, 2, 8, 2, 0, 11);
      for (const y of [14, 21]) for (const s of [-1, 1]) el(s * 4, y, 1.7, 1.7, "#e0402a");
    },
    hat(c, d, t) {
      box("#e3d8c8", -12, -28, 24, 15, 2);
      box("#fff", -12, -28, 15, 15, 2);
      for (const [x, y, r] of [[-12, -34, 9], [12, -34, 9], [0, -40, 12], [-6, -32, 8], [7, -32, 8]]) el(x + t * 0.3, y, r, r * 0.92, x > 8 ? "#e3d8c8" : "#fff");
      ln("#ff7a3c", 3.4, -12, -15, 12, -15);
    },
    tip() {
      el(0, -4, 8, 6, "#c9ced9");
      el(0, -5.6, 6, 3, "#ff7a3c");
    },
  },
  luma: {
    skin: "#e8b48a", nose: "#d6936c", hair: "#2c2440", brow: "#2c2440", wood: "#4a3c30", light: "#ffc46b", trim: "#ffb347", wide: 0.94,
    robe: ["", "#3d4f8f", "#232c5c"],
    back() {
      wzBlob("#2c2440", 0, -18, -15, -16, -13, 2, -7, 3, 0, 0, 7, 3, 13, 2, 15, -16, 0, -18);
    },
    front() {
      wzBlob("#2c2440", -10, -9, -8, -17, 0, -16, 8, -17, 10, -9, 0, -13, -10, -9);
      ln("#8a4a34", 1.6, -2.6, 0.6, 0, 1.6, 2.6, 0.6);
      for (const [x, y] of [[-8, 14], [6, 10], [0, 22], [11, 24], [-13, 25]]) el(x, y, 1.6, 1.6, "#ffd98a");
    },
    hat(c, d, t) {
      el(0, -14, 19, 4.6, "#a8701e"); // a candle on its dish
      circ(20, -15, 4, "#a8701e", 2.6);
      wzBlob("#fff3dc", -9, -15, -10, -30, -8, -38, 0, -36, 8, -39, 10, -28, 9, -15);
      wzBlob("#e0cdb0", 3, -15, 4, -30, 8, -39, 10, -28, 9, -15);
      for (const [x, y] of [[-8, -26], [-2, -30], [5, -24]]) (ln("#fff", 4, x, -36, x, y), el(x, y, 2.4, 3, "#fff"));
      ln("#3a2a20", 2, 0, -37, 0, -41);
      wzBlob("#ff9a3c", -5, -43, -4, -50, t * 0.7, -57, 6, -50, 5, -43, 0, -38, -5, -43);
      wzBlob("#ffe9a0", -2.4, -43, -2, -47, t * 0.4, -51, 3, -47, 2.4, -43, 0, -40, -2.4, -43);
    },
    tip() {
      ln("#4a3c30", 3, 0, 2, 0, -8, 9, -8);
      box("#ffd98a", 5, -5, 9, 11, 2);
      ln("#4a3c30", 2, 4, -5, 15, -5);
      ln("#4a3c30", 2, 4, 6, 15, 6);
    },
  },
  gus: {
    skin: "#c99a78", nose: "#e88a8a", hair: "#5a4634", brow: "#5a4634", bw: 3.6, eye: "sleepy", wood: "#7a5a3a", light: "#ffcf6b", trim: "#d98a2a", wide: 1.16, tall: 0.88,
    robe: ["", "#a8602c", "#5f3a24"],
    front() {
      el(0, -3, 5, 3.8, "#e88a8a"); // quite a nose
      for (const s of [-1, 1]) for (const y of [-2, 1]) ln("#5a4634", 1.2, s * 6, y - 1, s * 13, y - 2 + (y > 0 ? 3 : 0));
      wzBlob("#5a4634", -8, 1, 0, 14, 8, 1, 0, 5, -8, 1);
      ln("#3c2616", 3.4, -9, 3, -12, 28);
      ln("#3c2616", 3.4, 9, 3, 12, 28);
    },
    hat(c, d) {
      wzBlob("#e8b83c", -15, -14, -16, -34, 0, -35, 16, -34, 15, -14);
      wzBlob("#ffdc7a", -12, -16, -13, -31, -2, -32, -7, -24, -6, -16);
      ln("#b8861e", 4.6, -20, -14, 20, -14);
      ln("#b8861e", 3.4, 0, -33, 0, -27);
      el(0, -23, 6.6, 6.6, "#5a4634");
      add(1);
      glow("#fff0b0", 0, -23, 20, 0.8);
      add(0);
      el(0, -23, 4.6, 4.6, "#fffbe0");
    },
    tip() {
      wzBlob("#aab2c4", -17, 5, -9, -8, 0, -7, 9, -8, 17, 5, 8, -2, 0, -2, -8, -2, -17, 5);
    },
  },
  hobb: {
    skin: "#e2ae84", nose: "#cf8e66", hair: "#caa05a", brow: "#a87f3c", wood: "#8a6a34", light: "#ffc93c", trim: "#2a1a10",
    robe: ["", "#f0c040", "#c48a1e"],
    body(c, d) {
      poly(d, -24, 30, -13, -2, 13, -2, 24, 30);
      poly(c, -11, 30, -5, 0, 5, 0, 11, 30);
      ln("#2a1a10", 5, -17, 11, 17, 11);
      ln("#2a1a10", 5, -21, 21, 21, 21);
    },
    front() {
      wzBlob("#caa05a", -9, -4, -10, 7, 0, 10, 10, 7, 9, -4, 4, 1, 0, 0, -4, 1, -9, -4);
      g.globalAlpha *= 0.45; // the veil
      wzBlob("#fff6dc", -17, -14, -18, 2, -11, 4, 0, 8, 11, 4, 18, 2, 17, -14);
      g.globalAlpha = 1;
    },
    hat(c, d, t) {
      [[17, -15], [16, -22], [13, -29], [9, -36], [5, -42]].forEach(([w, y], i) => (el(0, y, w, 5.4, i % 2 ? "#c48a2e" : "#e0a83c"), el(-w * 0.3, y - 1.6, w * 0.5, 1.6, "#ffd98a")));
      el(0, -21, 4, 4.6, "#3a2410");
      const a = T * 2;
      w6BeeArt(Math.cos(a) * 23, -34 + Math.sin(a * 1.7) * 7);
    },
    tip() {
      for (const [x, y] of [[0, -5], [-6, 1], [6, 1]]) poly("#ffc93c", x - 5, y, x - 2.5, y - 4.6, x + 2.5, y - 4.6, x + 5, y, x + 2.5, y + 4.6, x - 2.5, y + 4.6);
    },
  },
  noor: {
    skin: "#a86f4c", nose: "#95603f", hair: "#1d1838", brow: "#1d1838", wood: "#b0904a", light: "#fff0a8", trim: "#ffe07a", tall: 1.04,
    robe: ["", "#2c2a72", "#17153f"],
    back() {
      circ(0, -13, 27, "#ffe07a", 2.4); // a ring of stars
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI + (i * Math.PI) / 6 + Math.sin(T * 0.6) * 0.1;
        wzStarArt("#fff0a8", Math.cos(a) * 27, -13 + Math.sin(a) * 27, 5.4);
      }
    },
    front() {
      wzBlob("#1d1838", -8, -1, -8, 10, 0, 14, 8, 10, 8, -1, 0, 4, -8, -1);
      for (const [x, y, r] of [[-6, 16, 2.4], [5, 20, 3], [-2, 26, 2]]) wzStarArt("#fff0a8", x, y, r);
    },
    hat(c, d, t) {
      wzBlob("#e8e2ff", -14, -12, -19, -30, 0, -31, 19, -30, 14, -12, 0, -18, -14, -12); // turban
      ln("#b3a8e0", 2.6, -14, -14, -2, -22, 14, -27);
      ln("#b3a8e0", 2.6, 14, -14, 3, -20, -10, -28);
      el(0, -19, 3.6, 4.4, "#5f7dff");
      circ0(0, -19, 3.8, 4.6, "#ffe07a", 1.8);
      wzBlob("#ffe07a", 1, -28, -8, -33, -3, -42, -2, -33, 6, -33, 5, -29, 1, -28);
    },
    tip() {
      ln("#b0904a", 8, -10, 3, 1, -1);
      ln("#ffe07a", 11, 3, -2, 11, -5);
      el(12, -5.4, 2.4, 6, "#bfe3ff", -0.35);
    },
  },
  hugo: {
    skin: "#d8a680", nose: "#e08a6a", hair: "#6a4a3a", brow: "#4a3226", bw: 4, wood: "#6a5a7a", light: "#c9b8ff", trim: "#c9b8ff", wide: 1.62, tall: 1.12,
    robe: ["", "#6a5fae", "#3d3672"],
    back() {
      el(0, -8, 12.5, 11, "#6a4a3a");
    },
    front() {
      wzBlob("#6a4a3a", -10, -7, -12, 8, 0, 11, 12, 8, 10, -7, 6, 0, 0, -2, -6, 0, -10, -7);
      ln("#f0c8b0", 1.4, -2, 2.4, 2, 2.4);
      el(-15, 12, 5, 4.4, "#d8a680");
      el(15, 12, 5, 4.4, "#d8a680");
      ln("#ffd45e", 3, -15, 20, 15, 20);
    },
    hat(c, d, t) {
      el(1, -17.6, 6, 1.7, "#e0506a"); // far too small
      poly("#e0506a", -2.6, -18, 1.6 + t * 0.2, -28, 5, -18);
      el(1.6 + t * 0.2, -28, 1.5, 2, "#fff");
    },
    tip() {
      el(0, -5, 12, 12, "#8d84a8");
      el(-3, -8, 5, 4, "#b8b0d0");
      el(4, -1, 2.6, 2.2, "#6a6288");
    },
  },
  mort: {
    skin: "#b8c4ae", nose: "#9caa92", hair: "#3a4038", brow: "#3a4038", eye: "sleepy", wood: "#5a4a3c", light: "#a6ef5d", trim: "#7f9a3c", wide: 0.9, tall: 0.96,
    robe: ["", "#46523f", "#272e26"],
    back() {
      wzBlob("#272e26", -7, 2, -20, -2, -15, 14, 15, 14, 20, -2, 7, 2);
    },
    front() {
      for (const s of [-1, 1]) (el(s * 4, -4.6, 2.6, 1.2, "#8494808a"), wzBlob("#3a4038", s * 7, -14, s * 13, -4, s * 9, 5, s * 8, -4, s * 7, -14));
      ln("#5d6a56", 1.7, -3.4, 1.4, 0, 0.4, 3.4, 1.4);
      for (const y of [8, 15, 22]) el(0, y, 1.8, 1.8, "#a6ef5d");
    },
    hat(c, d, t) {
      wzBlob("#77836f", -13, -13, -14, -30, -13, -40, 0, -42, 13, -40, 14, -30, 13, -13); // a headstone
      wzBlob("#9caa92", -10, -14, -11, -30, -10, -37, 0, -39, 6, -38, 8, -28, 7, -14);
      ln("#5d6a56", 2.4, -6, -34, 4, -34);
      ln("#5d6a56", 2.4, -6, -28, 4, -28);
      ln("#5d6a56", 2.4, -5, -22, 2, -22);
      wzBlob("#4f8a3a", -16, -12, -10, -20, -4, -13, 2, -18, 8, -13, 13, -20, 16, -12);
      g.save(); // and someone on top
      g.translate(9 + t * 0.2, -44);
      wzBlob("#1c1a28", -11, 3, -4, -5, 3, -6, 8, -5, 6, 1, 0, 7, -11, 3);
      el(4, -6, 4, 3.6, "#1c1a28");
      poly("#ffb52e", 7, -7, 13, -5, 7, -4);
      el(5, -7, 1, 1, "#fff");
      g.restore();
    },
    tip() {
      wzBlob("#9aa3b0", -7, 2, -8, -10, 0, -14, 8, -10, 7, 2, 0, 4, -7, 2);
      ln("#6a7280", 2, 0, 1, 0, -8);
    },
  },
  dot: {
    skin: "#f0c0a0", nose: "#e29a80", hair: "#2f3a5c", brow: "#2f3a5c", wood: "#7a86a8", light: "#9fd8ff", trim: "#e8f4ff", wide: 0.84, tall: 0.9,
    robe: ["", "#e8eef8", "#9fb0d0"],
    back(t) {
      // Dash stands behind, all colours the other way round
      g.save();
      g.translate(-21, 5);
      g.scale(0.86, 0.84);
      poly("#1f2748", -22, 30, -12, -2, 12, -2, 22, 30);
      poly("#36426e", -10, 30, -5, 0, 5, 0, 10, 30);
      ln("#9fd8ff", 3, -21, 29, 21, 29);
      el(0, -8, 10, 9.5, "#f0c0a0");
      for (const s of [-1, 1]) (el(s * 4, -8, 2, 2.8, "#1a1026"), el(s * 11, -6, 4, 5, "#e8eef8"));
      wzBlob("#e8eef8", -10, -9, 0, -9, 10, -9, 8, -18, 0, -18, -8, -18, -10, -9);
      el(0, -4, 2.8, 2.2, "#e29a80");
      ln("#8a3f3a", 1.7, -2.6, 0.4, 0, 1.6, 2.6, 0.4);
      wzBlob("#36426e", 14, -14, 9, -30, -8 + t, -46, -20 + t, -44, -12, -32, -14, -14);
      el(0, -14, 19, 4.6, "#1f2748");
      el(-20 + t, -44, 4.4, 4.4, "#ffffff");
      g.restore();
    },
    front() {
      for (const s of [-1, 1]) el(s * 11, -6, 4, 5, "#2f3a5c");
      wzBlob("#2f3a5c", -10, -9, 0, -9, 10, -9, 8, -18, 0, -18, -8, -18, -10, -9);
      ln("#8a3f3a", 1.7, -2.6, 0.4, 0, 1.6, 2.6, 0.4);
      el(0, 9, 2, 2, "#36426e");
      el(0, 17, 2, 2, "#36426e");
    },
    hat(c, d, t) {
      wzBlob("#e8eef8", -14, -14, -9, -30, 8 + t, -46, 20 + t, -44, 12, -32, 14, -14);
      el(0, -14, 19, 4.6, "#b8c6e0");
      el(20 + t, -44, 4.4, 4.4, "#36426e");
    },
    tip() {
      el(-6, -3, 5.4, 5.4, "#e8eef8");
      el(6, -3, 5.4, 5.4, "#36426e");
    },
  },
});

/* ---------- Sounds of the powers, see powers.js ---------- */
{
  const Hz = (n) => 220 * 2 ** (n / 12),
    q = { p: 3, gap: 0.3, wet: 1, ui: 1, duck: [0.5, 0.6] },
    add_ = (k, dur, vol, f) => (AUDIO.SFX["pw_" + k] = [dur, vol, f, q]);
  add_("gale", 1.1, 0.34, (k) => [0, 0.1, 0.22].forEach((t, i) => k.o("sawtooth", 180 + i * 60, t, 0.7, 0.22, { a: 0.15, to: 620 + i * 120, cut: 900 })));
  add_("mabel", 1.6, 0.36, (k) => [0, 0.5].forEach((t) => (k.fm(Hz(0), 2.76, 2, t, 1, 0.45), k.fm(Hz(12), 1.41, 1.4, t, 0.7, 0.2))));
  add_("hobb", 0.9, 0.3, (k) => [0, 1, 2].forEach((i) => k.o("sawtooth", 210 + i * 17, i * 0.08, 0.6, 0.2, { a: 0.08, to: 250 - i * 20, cut: 1300 })));
  add_("luma", 0.9, 0.3, (k) => [7, 11, 14, 19].forEach((n, i) => k.fm(Hz(n), 2, 0.8, i * 0.09, 0.6, 0.28)));
  add_("gus", 0.8, 0.42, (k) => [0, 0.2, 0.4].forEach((t, i) => (k.fm(900 + i * 90, 1.7, 4, t, 0.1, 0.4), k.o("sine", 130, t, 0.16, 0.6, { to: 50 }))));
  add_("hugo", 1.1, 0.46, (k) => (k.o("sine", 90, 0, 0.9, 0.7, { a: 0.1, to: 42 }), k.o("sawtooth", 60, 0.05, 0.8, 0.3, { a: 0.1, to: 90, cut: 300 })));
  add_("pepper", 0.9, 0.3, (k) => (k.o("sawtooth", 1900, 0, 0.7, 0.14, { a: 0.1, to: 3100, cut: 5000 }), [0.1, 0.22, 0.3, 0.44].forEach((t, i) => k.o("sine", 300 + i * 70, t, 0.09, 0.5, { to: 520 + i * 60 }))));
  add_("noor", 1.2, 0.3, (k) => [24, 19, 12].forEach((n, i) => k.fm(Hz(n), 3, 0.7, i * 0.16, 0.9, 0.3)));
  add_("mort", 1.3, 0.38, (k) => [0, 3, 6].forEach((n, i) => k.o("triangle", Hz(n - 12), i * 0.13, 0.9, 0.35, { a: 0.12, to: Hz(n - 13) })));
  add_("dot", 0.8, 0.32, (k) => (k.o("triangle", 300, 0, 0.35, 0.4, { to: 900 }), k.o("triangle", 900, 0.05, 0.35, 0.3, { to: 300 }), k.fm(Hz(19), 2, 1, 0.38, 0.35, 0.35)));
}
