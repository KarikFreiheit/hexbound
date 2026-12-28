/* Hexbound worlds 7 and 8: board sections, the two new pieces, four enemies, two bosses and all their art.
   Stages and numbers are in worlds.js. Loaded after boards.js, foes.js, boardart.js and foeart.js, before art.js. */

/* ---------- Board sections ---------- */
{
  const wl = (x, y, a, l, o) => ({ t: "wall", x, y, a, l, ...o }),
    pg = (x, y, a, k, l = 100) => ({ t: "wall", x, y, a, l, pg: k }),
    rod = (x, y, x2, y2) => ({ t: "rod", x, y, x2, y2, r: 15 }),
    bm = (x, y, r = 19) => ({ t: "bump", x, y, r }),
    gt = (x, y, slide, v = 1, l = 78) => ({ t: "gate", x, y, l, slide, v }),
    kc = (x, y, a = -1.57) => ({ t: "kick", x, y, a }),
    pr = (x, y) => ({ t: "prism", x, y }),
    rn = (x, y) => ({ t: "rune", x, y }),
    we = (x, y, r, f) => ({ t: "well", x, y, r, f }),
    dr = (x, y, x2, y2, c = 0, orb = 0, v = 1) => ({ t: "portal", x, y, x2, y2, c, orb, v }),
    sg = (x, y, x2, y2) => ({ t: "portal", x, y, x2, y2, amp: 1, orb: 0, v: 1 }),
    fp = (side, y, l = 96) => ({ t: "flip", x: side < 0 ? 20 : 370, y, a: side < 0 ? 0.36 : Math.PI - 0.36, l }),
    sl = (...c) => ({ t: "rail", x: c[0][0], y: c[0][1], c }),
    vl = (x, y, l) => ({ t: "veil", x, y, l });
  SECT.push(
    // Stormcrown: storm rods, drifting stones, vanes
    [
      [rod(56, 0.24, 334, 0.24), rod(56, 0.72, 334, 0.72), wl(195, 0.48, 0, 90, { slide: 110, v: 1.3 }), bm(195, 0.12, 18)],
      [wl(80, 0.4, 0, 80, { rise: 0.18, v: 1.2 }), wl(195, 0.4, 0, 80, { rise: 0.18, v: 1.7 }), wl(310, 0.4, 0, 80, { rise: 0.18, v: 2.1 }), rod(60, 0.78, 330, 0.78)],
      [rod(195, 0.12, 195, 0.6), wl(90, 0.32, 0, 92, { spin: 1.6 }), wl(300, 0.32, 0, 92, { spin: -1.6 }), kc(195, 0.8), bm(80, 0.66, 17), bm(310, 0.66, 17)],
      [we(195, 0.46, 140, 1400), rod(70, 0.16, 320, 0.16), rod(70, 0.78, 320, 0.78), bm(60, 0.46, 17), bm(330, 0.46, 17)],
      [dr(80, 0.7, 310, 0.14, 0, 30, 1), dr(310, 0.6, 80, 0.28, 1, 24, -1.1), rod(195, 0.24, 195, 0.76), wl(195, 0.9, 0, 84)],
      [sl([336, 0.92], [330, 0.6], [200, 0.42], [70, 0.12]), rod(110, 0.72, 250, 0.86), gt(270, 0.24, 60, 1.4), rod(56, 0.4, 100, 0.58)],
    ],
    // The Unwritten Library: pages, shelves, ink
    [
      [pg(85, 0.2, 0, 0), pg(195, 0.2, 0, 1), pg(305, 0.2, 0, 0), pg(85, 0.6, 0, 1), pg(195, 0.6, 0, 0), pg(305, 0.6, 0, 1), rn(195, 0.4)],
      [wl(70, 0.3, 0, 110), pg(210, 0.3, 0, 0, 120), wl(320, 0.56, 0, 110), pg(180, 0.56, 0, 1, 120), bm(195, 0.8, 18), bm(310, 0.16, 16)],
      [we(195, 0.4, 140, 1300), pg(80, 0.2, 0.6, 1), pg(310, 0.2, -0.6, 0), pg(80, 0.64, -0.6, 0), pg(310, 0.64, 0.6, 1), kc(195, 0.8)],
      [sg(60, 0.8, 330, 0.14), pg(195, 0.26, 0, 0, 120), pg(150, 0.48, 0.5, 1), pg(250, 0.68, 0.5, 0), pr(70, 0.36)],
      [fp(-1, 0.76), fp(1, 0.46), pg(130, 0.24, 0, 0), pg(260, 0.24, 0, 1), pg(150, 0.52, 0, 1), rn(195, 0.38)],
      [pg(110, 0.16, 1.57, 0, 90), pg(280, 0.16, 1.57, 1, 90), vl(195, 0.44, 180), pg(110, 0.68, 1.57, 1, 90), pg(280, 0.68, 1.57, 0, 90), pr(195, 0.74)],
    ],
  );
}
PIECE.rod = { c: "#d8ff6a", h: "Hit a storm rod: lightning strikes everyone between the two." };
PIECE.page = { c: "#f0dfba", h: "Pages turn after every cast. Solid ones open, open ones turn solid." };

/* ---------- What the pieces do ---------- */
const pgOpen = (q) => (run.r + q.pg) % 2 == 1; // from the cast number alone, so a resumed run agrees
// lightning from one rod to the other
function rodHit(s, q) {
  if ((q.f || 0) >= 3 || (q.cd || 0) > T) return;
  q.f = (q.f || 0) + 1;
  q.cd = T + 0.2;
  const dx = q.x2 - q.x,
    dy = q.y2 - q.y,
    L = dx * dx + dy * dy;
  zaps.push({ p: [q.x, q.y, q.x2, q.y2], l: 0.3, c: WDC });
  ring(q.x, q.y, 34, WDC);
  ring(q.x2, q.y2, 34, WDC);
  shake = Math.max(shake, 5);
  sfx("lightning", { x: s.x });
  for (const e of [...foes]) {
    if (e.dead) continue;
    const t = cl(((e.x - q.x) * dx + (e.y - q.y) * dy) / L, 0, 1);
    if (hyp(e.x - q.x - dx * t, e.y - q.y - dy * t) > e.r + 14) continue;
    puff(e.x, e.y, WDC, 5, 170);
    hurt(e, best() * 2 * ovr(), { area: 1, c: WDC });
  }
}

/* ---------- Enemies ---------- */
FRONT.push("cutout");
BACK.push("scribe", "lode");
MOB.push("sparker");
Object.assign(LIMIT, { sparker: 6, lode: 2, scribe: 2, cutout: 6 });
Object.assign(FOE_N, { sparker: "A sparker", lode: "A lodestone", scribe: "A scribe", cutout: "A cutout" });
for (const [k, n] of [["sprout", "A sproutling"], ["buckler", "A buckler"], ["gulper", "A gulper"], ["twin", "A twin"], ["skulker", "A skulker"], ["rider", "A cogrider"], ["mender", "A mender"]]) FOE_N[k] ??= n;
let mags = []; // the living lodestones, looked up once per step
const LODE_R = 100;
// bends a spell toward every lodestone it passes. The aim line uses it too, so what you see is what flies
function wdPull(o, pull) {
  let bent = 0;
  for (const m of mags) {
    if (m.dead || !sdOk(m.sd, o.sd)) continue;
    const dx = m.x - o.x,
      dy = m.y - o.y,
      d = hyp(dx, dy);
    if (d > LODE_R || d < m.r) continue;
    const f = (m.k == "bellows" ? -2400 : 2400) * (1 - d / LODE_R) * pull;
    o.vx += (dx / d) * f;
    o.vy += (dy / d) * f;
    bent = 1;
  }
  return bent;
}
const THIN = 0.56;
function wdMade(f) {
  if (f.k == "cutout" && R() < 0.5) {
    f.thin = 1;
    f.r *= THIN;
  }
}
function wdThin(e, o) {
  if (o.s) tell(e, "side on", "#ffd45e");
  return 2.5;
}
function sparkJump(e) {
  if (e.jp == run.casts || e.frz || e.go != null || e.hp <= e.mx * 0.0005) return;
  e.jp = run.casts;
  for (let i = 0; i < 14; i++) {
    const x = e.x + (i % 2 ? 1 : -1) * rr(60, 130);
    if (blocked(x, e.y, e.r - 2, e.sd) || foes.some((f) => f != e && !f.dead && sdOk(f.sd, e.sd) && hyp(f.x - x, f.y - e.y) < f.r + e.r)) continue;
    zaps.push({ p: [e.x, e.y, x, e.y], l: 0.22, c: WDC });
    puff(e.x, e.y, WDC, 5, 130);
    e.x = e.tx = x;
    tell(e, "zip", WDC);
    return;
  }
}
// between casts, for anyone who did not strike
function wdTurn(e) {
  if (e.k == "cutout") {
    e.thin = e.thin ? 0 : 1;
    e.r *= e.thin ? THIN : 1 / THIN;
    if (!e.thin) place(e, Math.min(e.n, turns()), e.tx); // it needs its full width again
  }
  if (e.k == "scribe" && foes.length < 50) {
    let q = null,
      d = 170;
    for (const f of others(e)) {
      const z = hyp(f.x - e.x, f.y - e.y);
      if (z < d && !f.rv && !f.small && f.k != "scribe" && f.k != "thief") ((d = z), (q = f));
    }
    if (!q) return;
    const f = born(mk(q.k, { x: q.tx, y: q.ty, n: Math.max(2, q.n) }));
    f.mx = f.hp = q.mx * 0.5;
    f.rv = 1; // copies drop nothing and are never copied
    f.gn = 0;
    place(f, Math.min(f.n, turns()), q.tx + (R() < 0.5 ? -1 : 1) * 44);
    zaps.push({ p: [e.x, e.y, q.x, q.y], l: 0.4, c: "#8f86d8" });
    ring(q.x, q.y, q.r * 2, "#8f86d8");
    say("copied", q.x, q.y - q.r - 12, "#cfc8ff", 17, 0.9);
  }
}

/* ---------- Bosses ---------- */
Object.assign(BOSS[6], { p1: ["sparks", "gale"], p2: ["clap", "cloud", "gale"], rage: "The storm breaks loose" });
Object.assign(BOSS[7], { p1: ["pens", "blot"], p2: ["cuts", "rewrite", "blot"], rage: "The ink runs wild" });
Object.assign(MOVES, {
  sparks: {
    i: "bolt",
    t: (b) => `Next: calls ${b.p2 ? 3 : 2} sparkers`,
    go(b) {
      for (let i = 0; i < (b.p2 ? 3 : 2); i++) born(mk("sparker"));
    },
  },
  gale: {
    i: "fan",
    t: () => "Next: a gale that bends your next cast sideways",
    go(b) {
      b.gw = any([-1, 1]) * 430;
    },
  },
  clap: { i: "hit", stop: 1, t: (b) => `Next: thunder hits you for ${hitText(b, 0.2)}`, go: (b) => smash(b, WDC, 0.2) },
  cloud: {
    i: "shield",
    ok: (b) => !(b.gn > 0),
    t: () => `Next: a cloud, a shield of ${gN(6)}`,
    go(b) {
      guard(b, gN(6));
      ring(b.x, b.y, 90, "#a9c0ea");
    },
  },
  pens: {
    i: "book",
    ok: () => foes.filter((e) => e.k == "scribe").length < 4,
    t: () => "Next: writes 2 scribes into the story",
    go() {
      for (let i = 0; i < 2; i++) born(mk("scribe"));
    },
  },
  blot: {
    i: "drop",
    t: () => "Next: spills ink. Your next aim line ends at the first bounce",
    go(b) {
      b.ni = 1;
      puff(b.x, b.y, "#5a5ab0", 24, 260);
    },
  },
  cuts: { i: "hit", stop: 1, t: (b) => `Next: paper cuts for ${hitText(b, 0.2)}`, go: (b) => smash(b, "#f0dfba", 0.2) },
  rewrite: {
    i: "skull",
    mark: (b) => mark(b, others(b).filter((e) => e.k != "brute" && e.k != "thief" && !e.small), 2),
    t: () => "Next: rewrites the marked enemies as brutes. Kill them first",
    go(b) {
      for (const e of marked(b)) {
        const m = FOES.brute.hp / FOES[e.k].hp;
        e.r = FOES.brute.r * (e.el ? 1.22 : 1);
        e.k = "brute";
        e.mx *= m;
        e.hp *= m;
        e.thin = e.full = e.lost = null;
        if (e.gs) e.gn = 0;
        place(e, Math.min(e.n, turns()), e.tx);
        ring(e.x, e.y, 60, "#8f86d8");
        puff(e.x, e.y, "#5a5ab0", 12, 160);
      }
    },
  },
});
const LIGHTS = 8;
// Thunderhead counts hits; the Last Page likes one class
function wdBoss(e, o) {
  if (e.w == 7) return e.pc && o.w && WS[o.w]?.cl == e.pc ? 2.5 : 1;
  if (!o.s) return 1;
  e.ct = (e.ct || 0) + 1;
  if (e.ct < LIGHTS) return 1;
  e.ct = 0;
  if ((e.zt || 0) < T) {
    e.zt = T + 0.12;
    zaps.push({ p: [cl(e.x + rr(-70, 70), 20, W - 20), FT - 30, e.x, e.y], l: 0.28, c: WDC, big: 1 });
    ring(e.x, e.y, 80, WDC);
    shake = Math.max(shake, 6);
    sfx("lightning", { x: e.x });
  }
  tell(e, "thunder x5", WDC);
  return 5;
}
// as a new cast begins: what the last move left behind, and a new page
function wdPlan(b) {
  if (b.w == 6) {
    wind = b.gw || 0;
    b.gw = 0;
    return;
  }
  b.ink = b.ni || 0;
  b.ni = 0;
  const L = [...new Set(acts().map((k) => SPELLS[k].cl))],
    M = L.filter((c) => c != b.pc);
  b.pc = M.length ? any(M) : null; // with a single class every other page is blank
}
const inked = () => run && foes.some((e) => e.k == "boss" && e.ink && !e.dead);
// the boss's own rule in the announcement, because the boss is often off the screen
const wdRule = (b) =>
  b.w == 6
    ? `Lightning in ${LIGHTS - (b.ct || 0)} hit${LIGHTS - (b.ct || 0) == 1 ? "" : "s"}. `
    : b.w == 7
      ? b.pc
        ? `Its page shows ${CLASSES[b.pc].n}: 2.5 times damage. `
        : "Its page is blank this cast. "
      : "";
function wdBar(b, x, y, w) {
  if (b.w == 6)
    for (let i = 0; i < LIGHTS; i++) el(x + w - 11 - (LIGHTS - 1 - i) * 8, y + 11, 2.9, 2.9, i < (b.ct || 0) ? "#f4ffc8" : "#120a1c99");
  else if (b.pc) icon({ c: CLASSES[b.pc].c, i: CLASSES[b.pc].i }, x + w - 14, y + 11, 19);
}

/* ---------- Pieces, drawn ---------- */
PART.rod = (o, p) => {
  const left = 3 - (o.f || 0),
    c = left ? WDC : "#5a6a8a",
    dx = o.x2 - o.x,
    dy = o.y2 - o.y;
  g.globalAlpha = left ? 0.5 : 0.25;
  g.setLineDash([3, 9]);
  g.lineDashOffset = -T * 26;
  ln(c, 2.6, o.x, o.y, o.x2, o.y2);
  g.setLineDash([]);
  g.globalAlpha = 1;
  if (left && !calm) {
    // a spark runs along the line, so it reads as a wire before it is ever hit
    const q = (T * 0.55) % 1;
    glow(WDC, o.x + dx * q, o.y + dy * q, 11, 0.8);
  }
  for (const [x, y] of [
    [o.x, o.y],
    [o.x2, o.y2],
  ]) {
    el(x, y + 13, 17, 7, "#00000066");
    poly("#2b3a5e", x - 13, y + 15, x - 8, y + 2, x + 8, y + 2, x + 13, y + 15);
    poly("#4c628f", x - 9, y + 12, x - 6, y + 2, x + 1, y + 2, x, y + 12);
    if (left) glow(WDC, x, y - 2, 34, 0.45 + 0.15 * Math.sin(T * 5));
    el(x, y - 2, 13 * p, 13 * p, "#c98a3a");
    el(x, y - 2, 9.5 * p, 9.5 * p, left ? "#eaffb0" : "#3a4666");
    poly(left ? "#3f5a10" : "#5a6a8a", x + 2, y - 10, x - 5, y - 1, x - 0.5, y - 1, x - 2, y + 6, x + 5, y - 3.5, x + 0.5, y - 3.5);
    for (let i = 0; i < 3; i++) el(x - 8 + i * 8, y + 20, 2.8, 2.8, i < left ? WDC : "#3a4666");
  }
};
// solid pages are bright and thick; open ones are a dashed outline lying flat
function pageArt(o) {
  const open = pgOpen(o),
    q = T >= (o.trn || 0) ? cl((T - (o.trn || 0)) / 0.45, 0, 1) : 1,
    k = open ? 1 - q : q, // 1 standing, 0 lying flat
    L = o.l / 2 + HT;
  g.save();
  g.translate(o.x, o.y);
  g.rotate(o.a);
  if (k < 0.5) {
    g.globalAlpha = 0.34;
    box("#f0dfba", -L, -HT, L * 2, HT * 2, 3);
    g.globalAlpha = 0.75;
    g.setLineDash([7, 7]);
    ln("#f0dfba", 1.8, -L, -HT, L, -HT, L, HT, -L, HT, -L, -HT);
    g.setLineDash([]);
  } else {
    const h = HT * (0.3 + 0.7 * k);
    box("#00000066", -L, -h + 6, L * 2, h * 2, 3);
    box("#8a6438", -L, -h, L * 2, h * 2, 3);
    box("#fff3d4", -L, -h, L * 2, h * 1.55, 3);
    ln("#4a3a66", 1.6, -L + 10, -h + 5, -8, -h + 5);
    ln("#4a3a66", 1.6, 10, -h + 5, L - 14, -h + 5);
    ln("#4a3a66", 1.6, -L + 10, -h + 9, -L * 0.4, -h + 9);
    ln("#4a3a66", 1.6, 10, -h + 9, L * 0.55, -h + 9);
    ln("#b3202e", 3, 0, -h, 0, h + 5);
  }
  g.globalAlpha = 1;
  g.restore();
}
function lodeRing(e) {
  // small arrows drifting in show which way it pulls
  circ(e.x, e.y, LODE_R, "#a9c0ea66", 2, [3, 8]);
  const q = 1 - ((T * 0.5) % 1);
  g.globalAlpha = 0.55 * Math.min(1, (1 - q) * 4);
  for (let i = 0; i < 6; i++) {
    const a = (i * TAU) / 6 + 0.4,
      d = e.r + 12 + q * (LODE_R - e.r - 18),
      c = Math.cos(a),
      s = Math.sin(a),
      x = e.x + c * d,
      y = e.y + s * d;
    ln("#cfe0ff", 2.4, x + c * 6 - s * 5, y + s * 6 + c * 5, x, y, x + c * 6 + s * 5, y + s * 6 - c * 5);
  }
  g.globalAlpha = 1;
}

/* ---------- Enemies, drawn ---------- */
function wdGrunt(e, c, P) {
  const f = Math.sin(P * 3) * 1.5;
  if (e.w == 6) {
    // a scrap of storm cloud with a bolt for a tail
    poly(WDC, 2, 8, -5, 17, 0, 16, -3, 23, 7, 13, 2, 14, 6, 8);
    for (const q of [[-9, 4, 8], [9, 4, 8], [-5, -5, 8], [5, -6, 9]]) el(q[0], q[1] + f * 0.4, q[2], q[2] * 0.92, c("#7f97c4"));
    el(0, 2, 12, 9.5, c("#a9c0ea"));
    for (const q of [[-6, -8, 5], [5, -9, 5.6]]) el(q[0], q[1] + f * 0.4, q[2], q[2] * 0.8, c("#dbe7ff"));
    return;
  }
  // a drop of ink that stole a corner of a page
  poly(c("#4c4c98"), -13, 12, -10, -4, -2, -20 + f, 3, -9, 10, -4, 13, 12);
  el(0, 6, 13.5, 10, c("#4c4c98"));
  el(-1, 4, 10.5, 8, c("#7f7fd0"));
  el(-6, -2, 2.6, 4, "#ffffff66", 0.4);
  poly(c("#f0dfba"), 2, -8, 14, -16 + f, 17, -6 + f, 7, -2);
  ln("#8a6f44", 1.1, 6, -7, 13, -11 + f);
}
Object.assign(ART, {
  // a spiky ball of static with two crackling horns
  sparker(e, c, P) {
    const z = Math.sin(P * 12) * 1.5;
    toes(5, Math.sin(P * 8));
    shine(WDC, 0, 0, 24, 0.4);
    g.fillStyle = c("#c9ee4a");
    g.beginPath();
    for (let i = 0; i < 18; i++) {
      const a = (i * TAU) / 18 - Math.PI / 2,
        r = i % 2 ? 10 : 16.5 + (i % 4 ? z : -z);
      g.lineTo(Math.cos(a) * r, 2 + Math.sin(a) * r);
    }
    g.fill();
    el(0, 2, 10.5, 10.5, c("#27406e"));
    for (const s of [-1, 1]) {
      ln("#27406e", 3, s * 6, -7, s * 11, -16);
      el(s * 11, -17, 3.4, 3.4, "#f4ffc8");
    }
    ln("#f4ffc8", 1.8, -11, -17, -5, -19 + z, 0, -16 - z, 5, -19 + z, 11, -17);
    eye(0, 1, 3.4, 4.6, "#eaffb0");
    if (!MAD) brow(-4, 4.6);
  },
  // a floating rock with the ends of a magnet
  lode(e, c, P) {
    const f = Math.sin(P * 2) * 2;
    g.scale(0.9, 0.9);
    g.translate(0, 2);
    for (const s of [-1, 1]) {
      poly(c("#5a678f"), s * 3, -2 + f, s * 5, -20 + f, s * 14, -20 + f, s * 17, 0 + f);
      poly(c("#e0506a"), s * 5, -20 + f, s * 14, -20 + f, s * 15, -12 + f, s * 4.6, -12 + f);
      poly("#f4f6ff", s * 5, -22 + f, s * 14, -22 + f, s * 14.4, -18 + f, s * 5, -18 + f);
      el(s * 21, 6 - f, 3, 2.6, c("#5a678f"));
    }
    poly(c("#5a678f"), -17, -3 + f, 17, -3 + f, 15, 9 + f, 6, 16 + f, -7, 15 + f, -15, 8 + f);
    poly(c("#8f9cc8"), -14, -3 + f, 12, -3 + f, 9, 6 + f, -4, 9 + f, -13, 5 + f);
    ln("#454f73", 1.6, 9, 13 + f, 12, 6 + f, 8, 3 + f);
    eye(0, 2 + f, 3, 5);
    if (!MAD) brow(-2.5 + f, 5);
  },
  // a hooded clerk behind an enormous quill
  scribe(e, c, P) {
    const f = Math.sin(P * 5) * 2;
    poly(c("#4f489c"), -12, 16, -9, -6, 0, -17, 9, -6, 12, 16);
    ln("#8f86d8", 2, -11, 13, 11, 13);
    el(0, -4, 6.6, 7, DK);
    for (const s of [-1, 1]) {
      el(s * 2.8, -4, 2.2, LID ? 0.6 : 2.6, MAD ? "#ff6b7f" : "#fff3d4");
      circ(s * 2.8, -4, 3.3, "#c9a04a", 1);
    }
    poly(c("#fff3d4"), -15, 4, 1, 6, 0, 16, -16, 14);
    for (const y of [7.5, 10, 12.5]) ln("#5a5a9a", 1.1, -12.5, y, -3, y + 1);
    ln("#5a4a2a", 1.8, 3, 12, 11 + f, -8);
    poly(c("#e8e0ff"), 9 + f, -3, 8 + f, -15, 19 + f * 1.5, -28, 20 + f, -13, 13 + f, -4);
    ln("#8f86d8", 1.3, 10 + f, -5, 18 + f * 1.3, -24);
  },
  // a paper knight: wide from the front, a sliver from the side
  cutout(e, c, P) {
    const f = Math.sin(P * 2.5) * 1.2;
    if (e.thin) {
      g.scale(2, 2);
      poly(c("#b99c68"), -2, 11, -4 + f * 0.4, 3, -1, -4, -3 + f * 0.4, -14, 1, -14, 4 + f * 0.4, -4, 1, 3, 3, 11);
      poly(c("#fff3d4"), -3.4, 11, -5.4 + f * 0.4, 3, -2.4, -4, -4.4 + f * 0.4, -14, -2, -14, 1 + f * 0.4, -4, -2, 3, 0, 11);
      el(-1.6 + f * 0.3, -5, 1.5, LID ? 0.4 : 1.9, MAD ? "#c4102e" : DK);
      return;
    }
    poly(c("#b99c68"), -13, 18, -17, 4, -11, -4, -13, -18, 15, -18, 13, -4, 19, 4, 15, 18);
    poly(c("#fff3d4"), -15, 16, -18, 2, -12, -5, -14, -13, -15, -21, -7, -15, 0, -22, 7, -15, 15, -21, 14, -13, 12, -5, 18, 2, 15, 16, 7, 11, 0, 16, -7, 11);
    g.setLineDash([2.5, 2.5]);
    ln("#b99c68", 1.3, 0, -20, 0, 15);
    g.setLineDash([]);
    for (const s of [-1, 1]) el(s * 5, -5, 2.8, LID ? 0.6 : 3.6, MAD ? "#c4102e" : DK);
    ln(DK, 2, -5, 3, -2, 1.6, 2, 3.4, 5, 2);
    if (!MAD) brow(-10, 5);
    poly("#b3202e", -4, 6, 4, 6, 0, 12);
  },
});
function wdBossArt(e, c, P, mad) {
  if (e.w == 6) {
    const f = Math.sin(P * 1.5) * 1.5,
      B = (L, k) => {
        for (const q of L) el(q[0], q[1], q[2], q[2] * 0.86, c(k));
      };
    // fists of cloud
    for (const s of [-1, 1]) {
      B([[s * 25, 9 + f * s, 6.5], [s * 29, 5 + f * s, 5], [s * 21, 13 + f * s, 5]], "#4d6192");
      B([[s * 25, 7 + f * s, 5], [s * 28.5, 4 + f * s, 3.4]], "#8ba2d2");
    }
    // the broken crown it wears: a ring of ruined towers
    poly(c("#3a4a72"), -17, -10, -18, -21, -13, -21, -13, -17, -9, -17, -9, -26, -4, -28, -4, -18, 1, -18, 1, -24, 6, -24, 6, -18, 10, -18, 10, -28, 13, -26, 15, -28, 17, -10);
    poly(c("#6d82b4"), -16, -10, -16, -20, -14, -20, -14, -15, -8, -15, -8, -25, -6, -26, -6, -15, 2, -15, 2, -22, 4, -22, 4, -15, 11, -15, 11, -25, 12, -10);
    shine(WDC, 0, -13, e.p2 ? 18 : 12, 0.7);
    poly(WDC, 1, -21, -5, -12, -1, -12, -2, -5, 5, -14, 1, -14);
    // head
    B([[-14, 2, 9], [14, 2, 9], [-9, -7, 9], [9, -7, 9], [0, -7, 10], [-10, 10, 9], [10, 10, 9], [0, 14, 9]], "#5d73a8");
    B([[-12, -1, 7.5], [12, -1, 7.5], [-7, -8, 7], [7, -8, 7], [0, 1, 12]], "#8ba2d2");
    B([[-9, -11, 4.6], [5, -12, 5], [-15, -4, 4]], "#c9d8f8");
    // beard, with lightning caught in it
    for (const [x, y, r] of [[-9, 13, 6], [9, 13, 6], [-5, 18, 6], [5, 18, 6], [0, 23, 5.5]]) el(x + f * 0.3, y, r, r, c("#dfe9ff"));
    for (const x of [-6, 5]) ln("#a8c840", 1.7, x, 14, x + 3, 18, x, 19, x + 2, 24);
    el(0, 9, 5.5, e.p2 ? 4.6 : 2.4, "#16203c");
    if (e.p2) shine(WDC, 0, 9, 9, 0.9);
    el(0, 4, 4.4, 3.8, c("#a9bdec"));
    for (const s of [-1, 1]) {
      el(s * 7, -1, 4.4, 3.8, "#16203c");
      el(s * 7, -0.6, 2.6, LID ? 0.5 : 2.6, mad || WDC);
      ln(c("#eef4ff"), 4.4, s * 12.5, -6.5, s * 3, -3.6);
    }
    return;
  }
  // The Last Page: an open book that walks on ink
  const f = Math.sin(P * 1.7) * 1.4;
  for (const [x, l] of [[-15, 9], [-6, 13], [6, 13], [15, 9]]) {
    const w = Math.sin(P * 2 + x) * 3;
    ln(c("#23234e"), 5, x, 13, x + w, 13 + l * 0.6, x - w * 0.6, 14 + l);
    el(x - w * 0.6, 15 + l, 3.6, 2.4, c("#23234e"));
  }
  // quill, worn like a plume
  ln("#5a4a2a", 1.6, 2, -8, 10 + f, -22);
  poly(c("#cfc8ff"), 7 + f, -16, 5 + f, -24, 15 + f * 1.4, -34, 17 + f, -22, 11 + f, -16);
  ln("#6a62b0", 1.2, 8 + f, -17, 14 + f * 1.3, -30);
  for (const s of [-1, 1]) {
    poly(c("#6a2438"), 0, -13, s * 30, -18 + f, s * 31, 13 + f, 0, 18);
    poly("#d9a83a", s * 30, -18 + f, s * 23, -17 + f, s * 30.2, -10 + f);
    poly("#d9a83a", s * 31, 13 + f, s * 24, 14.2 + f, s * 30.8, 6 + f);
    poly(c("#c9ae7a"), 0, -10, s * 27, -14 + f, s * 28, 11 + f, 0, 16);
    poly(c("#fff3d4"), 0, -12, s * 13, -16 + f * 0.6, s * 26, -15 + f, s * 27, 8 + f, s * 13, 9 + f * 0.6, 0, 13);
    for (const y of [-11.5, 5]) ln("#b9a88a", 1.1, s * 5, y, s * 22, y - 1.5 + f * 0.7);
    // an inky eye on each page
    el(s * 12, -3 + f * 0.5, 6.6, LID ? 1.2 : 6, "#23234e");
    if (!LID) {
      el(s * 12, -3 + f * 0.5, 4.8, 4.5, mad ? "#ffd0c0" : "#fffaf0");
      el(s * 12 + Math.cos(aim) * 1.6, -2.4 + f * 0.5, 2.2, 2.8, mad || "#23234e");
    }
    ln("#23234e", 2.6, s * 19, -12 + f * 0.6, s * 6, -8.6);
    if (e.p2) for (const [x, y] of [[9, 5], [14, 8]]) ln("#3a3a86", 2, s * x, 1, s * x, y + f);
  }
  ln("#a8843e", 1.5, 0, -12, 0, 6);
  // torn-paper teeth and a ribbon for a tongue
  poly("#23234e", -15, 5 + f * 0.4, 0, 8, 15, 5 + f * 0.4, 9, 13, 0, 15, -9, 13);
  for (let i = -2; i <= 2; i++) poly(c("#fff3d4"), i * 5 - 2.4, 7 - Math.abs(i) * 0.5, i * 5, 10.6, i * 5 + 2.4, 7 - Math.abs(i) * 0.5);
  poly("#d8364a", -3, 12, 3, 12, 4 + f, 25, 0.6 + f, 22, -3 + f, 26);
}
// drawn over the boss: the lights to thunder, or the class its page shows
function wdOver(e) {
  if (e.w == 6) {
    for (let i = 0; i < LIGHTS; i++) {
      const a = -Math.PI / 2 + ((i + 0.5) * TAU) / LIGHTS,
        x = e.x + Math.cos(a) * (e.r + 60),
        y = e.y + Math.sin(a) * (e.r + 32),
        on = i < (e.ct || 0);
      if (on) shine(WDC, x, y, 20, 0.8);
      el(x, y, 7, 7, "#101d3c");
      el(x, y, 5, 5, on ? "#f4ffc8" : "#4a5c88");
    }
    return;
  }
  if (!e.pc) return;
  const q = CLASSES[e.pc],
    x = e.x + e.r + 68,
    y = e.y - e.r * 0.5,
    p = 1 + Math.sin(T * 4) * 0.05;
  shine(q.c, x, y, 40, 0.7);
  circ(x, y, 23 * p, "#fff3d4", 3);
  icon({ c: q.c, i: q.i }, x, y, 32 * p);
  txt("x2.5", x, y + 40, "#ffd45e", 16);
}

/* ---------- Floors ---------- */
// one repeating tile. ground() in art.js owns the canvas and hands its brushes over
function wdTile(w, x, r, E, P, Yr, t) {
  const line = (c, l, p) => {
    x.strokeStyle = c;
    x.lineWidth = l;
    x.lineCap = x.lineJoin = "round";
    x.beginPath();
    p.forEach((v, i) => (i ? x.lineTo(v[0], v[1]) : x.moveTo(v[0], v[1])));
    x.stroke();
  };
  if (w == 6) {
    for (let i = 0; i < 34; i++) E(i % 2 ? "#2b4680" + "55" : t.c + "88", r() * W, Yr(), 40 + r() * 60, 10 + r() * 16);
    // flagstones, with sky where some have fallen out
    for (let j = 0, y = 4; y < 636; y += 79, j++)
      for (let a = -(j % 2) * 48 - 4; a < W; a += 97) {
        const q = r(),
          k = r();
        if (q < 0.3) continue;
        const X = a + r() * 5,
          Y = y + r() * 5;
        P("#0a1229aa", X + 5, Y + 7, X + 88, Y + 5, X + 91, Y + 74, X + 3, Y + 76);
        P(q < 0.6 ? t.b : "#1e3460", X + 2 + k * 12, Y, X + 84, Y + 3, X + 88, Y + 58 - k * 10, X + 76, Y + 70, X + 6, Y + 68, X, Y + 14);
        line("#3d598f", 1.6, [[X + 4 + k * 12, Y + 2], [X + 82, Y + 5]]);
        if (k > 0.72) {
          x.strokeStyle = "#4a6aa655";
          x.lineWidth = 2.4;
          for (const d of [22, 14]) {
            x.beginPath();
            x.arc(X + 44, Y + 35, d, 0, TAU);
            x.stroke();
          }
        } else if (k < 0.2) line("#d8ff6a44", 1.8, [[X + 16, Y + 12], [X + 34, Y + 28], [X + 28, Y + 36], [X + 52, Y + 56]]);
      }
    return;
  }
  // floorboards
  for (let a = 0, i = 0; a < W; a += 39, i++) {
    x.fillStyle = [t.a, "#33221a", t.b, "#291a14"][(r() * 4) | 0];
    x.fillRect(a + 1, 0, 37, 640);
    const y = 60 + r() * 500;
    x.fillStyle = t.lip;
    x.fillRect(a, y, 39, 2.5);
    E(t.lip, a + 7, y - 7, 1.8, 1.8);
    E(t.lip, a + 32, y + 9, 1.8, 1.8);
    line("#4a342680", 1.2, [[a + 9 + r() * 20, y - 60], [a + 10 + r() * 20, y - 14]]);
  }
  // spilled ink
  for (let i = 0; i < 5; i++) {
    const a = r() * W,
      y = Yr(),
      q = 16 + r() * 20;
    E("#14143acc", a, y, q * 1.5, q * 0.8, r());
    for (let k = 0; k < 6; k++) E("#14143acc", a + (r() - 0.5) * q * 4, y + (r() - 0.5) * q * 2.4, 2 + r() * 5, 2 + r() * 3);
    E("#5a5ab044", a - q * 0.4, y - q * 0.25, q * 0.5, q * 0.16, 0.2);
  }
  // loose parchment, dim enough to stay floor
  for (let i = 0; i < 9; i++) {
    x.save();
    x.translate(r() * W, Yr());
    x.rotate(r() * 6);
    x.fillStyle = "#0c070566";
    x.fillRect(-21, -26, 46, 58);
    x.fillStyle = i % 2 ? "#6e573c" : "#7d6546";
    x.fillRect(-23, -29, 46, 58);
    for (let k = 0; k < 6; k++) line("#4a3826", 1.6, [[-16, -20 + k * 8], [4 + r() * 12, -20 + k * 8]]);
    P("#947a56", 23, -29, 11, -29, 23, -17);
    x.restore();
  }
}
// the far end: a ruined skyline under the storm, or shelves without end
function wdFar(w, x, r, E, P, t) {
  if (w == 6) {
    x.fillStyle = "#0d1a3a";
    x.fillRect(0, 0, W, TOP);
    for (let i = 0; i < 26; i++) E(i % 3 ? "#233c74" : "#34549a", r() * W, r() * TOP * 0.62, 34 + r() * 36, 14 + r() * 14);
    P(WDC, 292, 14, 274, 46, 285, 45, 272, 82, 304, 38, 291, 39, 304, 14);
    for (let i = 0; i < 8; i++) {
      const a = i * 54 - 14,
        h = 24 + r() * 44;
      x.fillStyle = "#0a1229";
      x.fillRect(a, TOP - h, 24, h);
      x.fillRect(a - 4, TOP - h - 6, 32, 7);
      if (i % 3 == 1) x.fillRect(a, TOP - h * 0.8, 70, 9);
      else P("#0a1229", a, TOP - h, a + 9, TOP - h - 14, a + 15, TOP - h);
    }
    return;
  }
  x.fillStyle = "#120b08";
  x.fillRect(0, 0, W, TOP);
  const C = ["#7a2f36", "#33457a", "#8a6a2c", "#3a5f4a", "#5a3a70", "#6b4a30"];
  for (let y = TOP - 4; y > -20; y -= 38) {
    for (let a = 2; a < W; ) {
      const q = 7 + r() * 9,
        h = 20 + r() * 10;
      if (r() < 0.86) {
        x.fillStyle = C[(r() * 6) | 0];
        x.fillRect(a, y - h, q - 1, h);
        x.fillStyle = "#f0dfba66";
        x.fillRect(a + 1, y - h + 5, q - 3, 2);
      }
      a += q;
    }
    x.fillStyle = "#4a3022";
    x.fillRect(0, y, W, 5);
  }
}
// seen through the holes in the floor
function wdDeep(c, x, r, E) {
  const six = bgW == 6;
  x.fillStyle = six ? "#0b2050" : "#0b0b24";
  x.fillRect(0, 0, 300, 260);
  for (let i = 0; i < 30; i++) E((six ? ["#1f4a9a", "#3f6fc4", "#7fa8e8"] : ["#1c1c4e", "#2c2c70", "#14143a"])[i % 3] + "77", r() * 300, r() * 260, 24 + r() * 50, 9 + r() * 16, r() * 0.4);
  if (six) {
    x.strokeStyle = WDC;
    x.lineJoin = "round";
    for (const [a, y] of [[80, 60], [190, 120]])
      for (const [o, l] of [["33", 9], ["", 3]]) {
        x.strokeStyle = WDC + o;
        x.lineWidth = l;
        x.beginPath();
        x.moveTo(a, y);
        x.lineTo(a - 16, y + 34);
        x.lineTo(a + 4, y + 32);
        x.lineTo(a - 12, y + 74);
        x.stroke();
      }
  } else {
    x.fillStyle = "#f0dfbabb";
    x.font = cf(20);
    for (let i = 0; i < 26; i++) {
      x.save();
      x.translate(r() * 300, r() * 260);
      x.rotate(r() * 2 - 1);
      x.fillText("abcdefghiklmnorstuwy"[(r() * 20) | 0], 0, 0);
      x.restore();
    }
  }
  return c;
}
