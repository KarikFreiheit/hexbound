/* Hexbound: the map. One long climb from Gloomwood at the bottom to infinite mode at the top, scrolled with the thumb.
   Loaded before art.js, which shows the home screen. Everything here starts with mp. How it works:

   Places   mpLay() turns WORLDS into a list of stops (one per stage) with a spot on a page 390 wide. A new world or stage in
            WORLDS appears by itself; a new world may add its scenery to MPART and the outline of its stage plates to MPSHAPE
            (without them it borrows from another world).
   Pictures The scenery is painted into strips of MPT units, only those on or near the screen, one a frame. Each is painted once.
   Mist     mpFog(y) says how unclear a place is, by how many stages it lies beyond the next one you have to clear. It is painted
            into the strips (shapes turn to shadows, then soft, then mist), so scrolling costs nothing extra.
   Taps     Real buttons lie over the painted plates. Tapping one opens the sheet, mpSheet(i).

   For other files:
     mpOpen(w)                 opens the map, at world w (1 to 8, INF_VW) or at the player's place
     MPMARKS.push({ id, w, st, n, i, c, t, on, go })   something to see on the map: at stage st (0 to 4) of world w (1 to 8), or at
                               the gate of the world without st. n name, i icon path, c colour, t one line for its sheet, on() shown at all,
                               go() instead of the sheet. The list AHEAD (ahead.js) is shown the same way while its entry is closed
     MPSLOT.push({ on: (q) => 1, html: (q) => "...", go: (e, q) => ... })   a part of a stage's sheet, above its button.
                               q: { w (0 to 7), st, inf, freed }. go gets every tap inside it; call mpSheet() to draw the sheet again
     S.lv["2-3"]               your best at a stage (world 3, stage 4): { h: health left in %, c: casts used } */
S.lv = S.lv && typeof S.lv == "object" && !Array.isArray(S.lv) ? S.lv : {};
const MPMARKS = [],
  MPSLOT = [],
  MPT = 320, // height of one painted strip
  MPM = 48; // painted beyond it on both sides, so soft edges meet
let mpOn = 0, // the map is open
  mpL = null, // where everything is
  mpK = 1, // screen pixels for one unit
  mpTiles = {},
  mpSel = null, // the stop whose sheet is open
  mpRaf = 0,
  mpRest = 0,
  mpMem = {};

/* ---------- What you may do where ---------- */
const mpFreed = (w) => w < S.wu - 1 || bestD() >= (w + 1) * 5, // its boss fell
  mpNext = () => (mpFreed(WORLDS.length - 1) ? WORLDS.length * 5 : cl(bestD(), (S.wu - 1) * 5, S.wu * 5 - 1)), // the stage to clear next, counted from the start
  mpDone = (w, st) => mpFreed(w) || w * 5 + st < bestD(),
  mpInf = () => S.wu > 1,
  mpShort = (w) => WORLDS[w].sn || WORLDS[w].n;
ON.stage.push(() => (run.mc = run.casts));
ON.clear.push(() => {
  if (run.inf || run.trl || run.bs) return;
  const k = run.w + "-" + run.st,
    b = S.lv[k],
    h = Math.round(cl(run.hp / maxHp(), 0, 1) * 100),
    c = Math.max(1, run.casts - (run.mc || 0));
  S.lv[k] = b ? { h: Math.max(b.h || 0, h), c: Math.min(b.c || c, c) } : { h, c };
});
// the run that waits on the home screen, if it is one the map can show
const mpRun = () => (S.run2 && !S.run2.trl ? S.run2 : null);
// where the player stands: the run that waits, or else the stage to clear next
function mpHere() {
  const r = mpRun();
  if (r) return r.inf ? mpL.inf : (mpL.at[r.w + "-" + (r.st % 5)] ?? 0);
  return S.vw == INF_VW && mpInf() ? mpL.inf : Math.min(mpNext(), mpL.inf - 1);
}

/* ---------- Where everything is. Units: the page is 390 wide, y grows downward ---------- */
function mpLay() {
  const L = [],
    at = {},
    Z = [],
    M = mpMarkList();
  let y = 0; // counted upward from the foot of the map first
  WORLDS.forEach((w, i) => {
    const z = { w: i, a: y };
    y += i ? 214 : 176; // the gate, with the name of the world
    z.gate = y - (i ? 112 : 88);
    y += M.filter((m) => m.w == i + 1 && m.st == null).length * 54; // room for what hangs there
    w.stages.forEach((s, st) => {
      const boss = st == w.stages.length - 1;
      if (st) y += boss ? 178 : 128;
      at[i + "-" + st] = L.length;
      L.push({ i: L.length, w: i, st, boss, y, x: boss ? 195 : 195 + 88 * Math.sin(L.length * 1.62 + i * 0.8 + 0.5), r: boss ? 54 : 29 });
    });
    y += 34;
    z.b = y;
    Z.push(z);
  });
  y += 300;
  L.push({ i: L.length, inf: 1, w: WORLDS.length, st: 0, y, x: 195, r: 74 });
  const h = y + 330;
  for (const s of L) s.y = h - s.y;
  for (const z of Z) [z.a, z.b, z.gate] = [h - z.a, h - z.b, h - z.gate];
  return { L, at, Z, h, inf: L.length - 1 };
}
// how many stages up a height is, with parts
function mpLv(y) {
  const L = mpL.L;
  if (y >= L[0].y) return (L[0].y - y) / 128;
  let i = 0;
  while (i < L.length - 1 && L[i + 1].y > y) i++;
  return i == L.length - 1 ? i + (L[i].y - y) / 128 : i + (L[i].y - y) / (L[i].y - L[i + 1].y);
}
const mpS = (a, b, x) => ((x = cl((x - a) / (b - a), 0, 1)), x * x * (3 - 2 * x));
/* 0 to 1 each: dull colours, shapes turned to shadows, softness, mist */
function mpFog(y) {
  const d = mpLv(y) - mpNext(),
    top = mpInf() ? 1 - mpS(0, 420, y - mpL.L[mpL.inf].y) : 0, // the way to infinite mode shines through once it is open
    k = 1 - top;
  return { dull: mpS(0.4, 3, d) * k, shade: mpS(1.6, 8, d) * k, soft: mpS(2.6, 12, d) * k, mist: (mpS(3, 14, d) * 0.6 + mpS(9, 24, d) * 0.33) * k };
}
const mpHex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)),
  mpMix = (a, b, t) => "#" + mpHex(a).map((v, i) => Math.round(v + (mpHex(b)[i] - v) * t).toString(16).padStart(2, "0")).join(""),
  mpA = (c, a) => c + Math.round(cl(a, 0, 1) * 255).toString(16).padStart(2, "0"),
  mpT = (w) => THEME[w] || THEME[w % THEME.length],
  mpUi = (w) => WORLDS[w]?.ui || "#c79bff";
// a colour that runs from world to world without an edge. f: the colour of world w (WORLDS.length: infinite mode)
function mpBlend(y, f) {
  const Z = mpL.Z;
  let w = Z.findIndex((z) => y > z.b);
  if (w < 0) w = Z.length;
  const lo = w < Z.length ? Z[w].a : Z[w - 1].b,
    hi = w < Z.length ? Z[w].b : 0,
    e = 150,
    c = f(w);
  if (w && lo - y < e) return mpMix(f(w - 1), c, 0.5 + mpS(0, e, lo - y) / 2);
  if (w < Z.length && y - hi < e) return mpMix(c, f(w + 1), 0.5 - mpS(0, e, y - hi) / 2);
  return c;
}
const mpSky = (w) => (w < WORLDS.length ? mpMix(mpMix(mpT(w).a, mpT(w).c, 0.35), mpUi(w), 0.07) : "#130b24"),
  mpMist = (w) => (w < WORLDS.length ? mpMix(mpMix(mpT(w).b, "#6f6796", 0.38), mpUi(w), 0.09) : "#352a55"),
  mpDark = (w) => (w < WORLDS.length ? mpMix(mpT(w).lip, "#1a1230", 0.3) : "#0b0613");

/* ---------- Scenery: one painter per world ----------
   near(x, s, q, r, P) paints one piece standing at the edge of the page, its foot at 0,0. s: 1 on the left (leaning right), mirrored on the
   right. q: size, r: random numbers, P: colours. far does the same for the pale layer behind. h: how tall the tallest gets */
const mpP = (x, c, ...p) => {
    x.fillStyle = c;
    x.beginPath();
    x.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]);
    x.closePath();
    x.fill();
  },
  mpE = (x, c, a, b, p, q = p, k = 0) => {
    x.fillStyle = c;
    x.beginPath();
    x.ellipse(a, b, p, q, k, 0, TAU);
    x.fill();
  },
  mpLn = (x, c, w, ...p) => {
    x.strokeStyle = c;
    x.lineWidth = w;
    x.lineCap = x.lineJoin = "round";
    x.beginPath();
    x.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]);
    x.stroke();
  },
  mpG = (x, c, a, b, r, k = 1) => {
    const d = x.createRadialGradient(a, b, 0, a, b, r);
    d.addColorStop(0, mpA(c, k));
    d.addColorStop(0.35, mpA(c, k * 0.42));
    d.addColorStop(1, mpA(c, 0));
    x.fillStyle = d;
    x.fillRect(a - r, b - r, r * 2, r * 2);
  },
  mpGear = (x, c, a, b, r, n, k = 0) => {
    x.fillStyle = c;
    x.beginPath();
    for (let i = 0; i < n; i++)
      for (const [t, q] of [[0, 1], [0.3, 1], [0.42, 1.2], [0.8, 1.2]]) x.lineTo(a + Math.cos(((i + t) / n) * TAU + k) * r * q, b + Math.sin(((i + t) / n) * TAU + k) * r * q);
    x.closePath();
    x.arc(a, b, r * 0.62, 0, TAU);
    x.moveTo(a + r * 0.3, b);
    x.arc(a, b, r * 0.3, 0, TAU);
    x.fill("evenodd");
    for (let i = 0; i < 4; i++) mpLn(x, c, r * 0.14, a + Math.cos((i * TAU) / 4 + k) * r * 0.25, b + Math.sin((i * TAU) / 4 + k) * r * 0.25, a + Math.cos((i * TAU) / 4 + k) * r * 0.68, b + Math.sin((i * TAU) / 4 + k) * r * 0.68);
  };
const MPART = [
  {
    // Gloomwood: crooked trees, lamps in the leaves, glowing mushrooms
    h: 230,
    far(x, q, r, P) {
      const h = 170 * q;
      mpP(x, P.far, -9 * q, 0, -5 * q, -h, 5 * q, -h, 11 * q, 0);
      for (let i = 0; i < 6; i++) mpE(x, P.far, (r() - 0.5) * 78 * q, -h + (r() - 0.6) * 60 * q, (24 + r() * 20) * q, (18 + r() * 12) * q);
    },
    near(x, q, r, P) {
      const h = (120 + r() * 50) * q,
        l = 26 * q;
      x.fillStyle = P.dk;
      x.beginPath();
      x.moveTo(-26 * q, 8);
      x.quadraticCurveTo(-4 * q, -10, -6 * q, -h * 0.5);
      x.quadraticCurveTo(-4 * q, -h * 0.8, l - 5, -h);
      x.lineTo(l + 6, -h);
      x.quadraticCurveTo(10 * q, -h * 0.7, 11 * q, -h * 0.45);
      x.quadraticCurveTo(12 * q, -8, 34 * q, 8);
      x.fill();
      mpLn(x, P.dk, 7 * q, 6 * q, -h * 0.55, 34 * q, -h * 0.72, 46 * q, -h * 0.9);
      const B = [];
      for (let i = 0; i < 9; i++) B.push([l + (r() - 0.55) * 104 * q, -h - r() * 44 * q + 12, (20 + r() * 17) * q]);
      B.push([46 * q, -h * 0.92, 17 * q]);
      for (const [a, b, s] of B) mpE(x, P.dk, a, b + 4, s, s * 0.8);
      for (const [a, b, s] of B) mpE(x, P.md, a - 1, b - 2, s * 0.9, s * 0.68);
      for (const [a, b, s] of B) mpE(x, P.lt, a + 3, b - s * 0.32, s * 0.6, s * 0.3);
      if (r() < 0.6) {
        const a = 44 * q,
          b = -h * 0.62;
        mpLn(x, P.dk, 1.6, a, b - 20, a, b);
        mpG(x, P.ui, a, b + 5, 34, 0.75);
        mpE(x, "#ffe2a8", a, b + 5, 4.4, 5.6);
      }
      for (let i = 0; i < 3; i++) {
        const a = (12 + r() * 58) * q,
          s = 5 + r() * 7;
        mpG(x, "#5fd6c4", a, 0, s * 3.4, 0.5);
        mpLn(x, "#e7cdb8", s * 0.4, a, 6, a, -s * 0.4);
        x.fillStyle = "#5fd6c4";
        x.beginPath();
        x.arc(a, -s * 0.3, s, Math.PI, TAU);
        x.fill();
      }
    },
  },
  {
    // Frostspire: needles of ice and pines under snow
    h: 250,
    far(x, q, r, P) {
      for (let i = 0; i < 3; i++) {
        const a = (i - 1) * 50 * q,
          h = (120 + r() * 100) * q;
        mpP(x, P.far, a - 36 * q, 0, a + (r() - 0.5) * 20, -h, a + 36 * q, 0);
      }
    },
    near(x, q, r, P) {
      if (r() < 0.45) {
        const h = 128 * q;
        mpP(x, P.dk, -5, 8, 0, -h * 0.4, 5, 8);
        for (let i = 0; i < 4; i++) {
          const b = -h * 0.12 - i * h * 0.22,
            w = (46 - i * 9) * q;
          mpP(x, P.dk, -w, b, 0, b - h * 0.36, w, b);
          mpP(x, P.pale, -w * 0.86, b - 3, -w * 0.2, b - h * 0.25, 0, b - h * 0.36, w * 0.24, b - h * 0.22, w * 0.3, b - h * 0.1, 0, b - h * 0.13);
        }
        return;
      }
      for (let i = 0; i < 4; i++) {
        const a = (-28 + i * 26 + r() * 10) * q,
          h = [150, 215, 118, 62][i] * q * (0.8 + r() * 0.35),
          w = (20 - i * 2) * q,
          t = a + 16 * q - i * 4;
        mpP(x, P.md, a - w, 8, t - 4, -h * 0.86, t, -h, a + w, 8);
        mpP(x, P.lt, a - w, 8, t - 4, -h * 0.86, t, -h, a - w * 0.1, 8);
        mpP(x, P.pale, t - 4, -h * 0.86, t, -h, t + 2, -h * 0.76, a + 1, -h * 0.3);
      }
      mpE(x, P.pale, 0, 12, 74 * q, 11 * q);
    },
  },
  {
    // Cinderforge: black rock, falls of melted metal, chimneys
    h: 250,
    far(x, q, r, P) {
      const h = (130 + r() * 70) * q;
      mpP(x, P.far, -44 * q, 0, -26 * q, -h * 0.7, -30 * q, -h, 4 * q, -h * 0.9, 12 * q, -h * 0.5, 40 * q, 0);
      mpP(x, P.far, 16 * q, 0, 20 * q, -h * 1.1, 36 * q, -h * 1.1, 42 * q, 0);
    },
    near(x, q, r, P) {
      if (r() < 0.42) {
        const h = 150 * q;
        mpP(x, P.dk, -34 * q, 8, -24 * q, -h, 16 * q, -h, 28 * q, 8);
        mpP(x, P.md, -30 * q, -h, -30 * q, -h - 13, 22 * q, -h - 13, 22 * q, -h);
        for (let i = 1; i < 6; i++) mpLn(x, P.md, 1.6, -31 * q + i * 1.6, (-h * i) / 6, 26 * q - i * 1.6, (-h * i) / 6);
        mpG(x, P.ui, -4, -h * 0.34, 46 * q, 0.75);
        x.fillStyle = "#ffd06a";
        x.beginPath();
        x.moveTo(-15 * q, -h * 0.2);
        x.lineTo(-15 * q, -h * 0.38);
        x.arc(-4 * q, -h * 0.38, 11 * q, Math.PI, TAU);
        x.lineTo(7 * q, -h * 0.2);
        x.fill();
        for (const d of [-9, -4, 2]) mpLn(x, P.dk, 2.4, d * q, -h * 0.2, d * q, -h * 0.46);
        for (let i = 0; i < 5; i++) mpE(x, mpA(P.lt, 0.5 - i * 0.08), -4 + i * 9, -h - 26 - i * 15, 11 + i * 4.500);
        return;
      }
      const h = (150 + r() * 60) * q;
      mpP(x, P.dk, -60 * q, 8, -52 * q, -h * 0.8, -24 * q, -h, 6 * q, -h * 0.88, 22 * q, -h * 0.5, 44 * q, -h * 0.36, 62 * q, 8);
      mpP(x, P.md, -52 * q, -h * 0.8, -24 * q, -h, 6 * q, -h * 0.88, -8 * q, -h * 0.76, -36 * q, -h * 0.7);
      mpP(x, P.md, 22 * q, -h * 0.5, 44 * q, -h * 0.36, 34 * q, -h * 0.24, 14 * q, -h * 0.36);
      mpG(x, "#ff6a2a", 4 * q, -h * 0.3, 74 * q, 0.55);
      x.lineCap = "round";
      for (const [c, w] of [["#c2381a", 13], ["#ff8a2c", 8], ["#ffe08a", 3]]) {
        x.strokeStyle = c;
        x.lineWidth = w * q;
        x.beginPath();
        x.moveTo(-12 * q, -h * 0.76);
        x.bezierCurveTo(2 * q, -h * 0.6, -6 * q, -h * 0.42, 14 * q, -h * 0.33);
        x.quadraticCurveTo(24 * q, -h * 0.2, 20 * q, 4);
        x.stroke();
      }
    },
  },
  {
    // Starless Court: broken arches that float, dead stars
    h: 240,
    far(x, q, r, P) {
      const h = 150 * q;
      for (const a of [-34, 26]) mpP(x, P.far, a * q, 0, (a + 3) * q, -h, (a + 13) * q, -h, (a + 16) * q, 0);
      mpP(x, P.far, -42 * q, -h, -36 * q, -h - 16, 46 * q, -h - 16, 50 * q, -h);
    },
    near(x, q, r, P) {
      const h = (118 + r() * 40) * q,
        f = -18;
      x.save();
      x.rotate((r() - 0.5) * 0.12);
      mpP(x, P.dk, -58 * q, f, 58 * q, f, 34 * q, f + 22, 8 * q, f + 46, -30 * q, f + 28);
      mpP(x, P.lt, -58 * q, f, 58 * q, f, 53 * q, f + 5, -52 * q, f + 5);
      for (const a of [-40, 22]) {
        const b = a > 0 && r() < 0.6 ? h * 0.6 : h;
        mpP(x, P.md, a * q, f, a * q, f - b, (a + 18) * q, f - b + (b < h ? 11 : 0), (a + 18) * q, f);
        mpP(x, P.lt, a * q, f, a * q, f - b, (a + 5) * q, f - b, (a + 5) * q, f);
        if (b == h) mpP(x, P.lt, (a - 5) * q, f - b, (a - 5) * q, f - b - 9, (a + 23) * q, f - b - 9, (a + 23) * q, f - b);
        else for (let i = 0; i < 3; i++) mpP(x, P.md, (a + 4 + i * 6) * q, f - b - 14 - i * 13, (a + 13 + i * 7) * q, f - b - 18 - i * 13, (a + 10 + i * 6) * q, f - b - 6 - i * 13);
      }
      x.strokeStyle = P.md;
      x.lineWidth = 11 * q;
      x.beginPath();
      x.arc(-0.5 * q, f - h - 8, 31 * q, Math.PI, Math.PI * (r() < 0.5 ? 1.55 : 1.86));
      x.stroke();
      x.restore();
      const a = 4 * q,
        b = f - h * 0.55;
      mpG(x, P.ui, a, b, 50 * q, 0.6);
      mpE(x, "#0b0716", a, b, 14 * q);
      x.strokeStyle = "#f2e6ff";
      x.lineWidth = 1.8;
      x.stroke();
    },
  },
  {
    // Clockwork Spire: great gears, pendulums, clocks
    h: 230,
    far(x, q, r, P) {
      mpGear(x, P.far, 0, -80 * q, 66 * q, 14, r());
      mpGear(x, P.far, 62 * q, -10 * q, 34 * q, 9, r());
    },
    near(x, q, r, P) {
      const a = r();
      mpP(x, P.dk, -70 * q, 8, -70 * q, -190 * q, -34 * q, -190 * q, -26 * q, 8);
      for (let i = 0; i < 5; i++) mpE(x, P.md, -46 * q, (-20 - i * 38) * q, 4 * q);
      mpGear(x, P.dk, 3, -76 * q, 47 * q, 12, a);
      mpGear(x, P.md, 0, -80 * q, 47 * q, 12, a);
      mpE(x, P.lt, 0, -80 * q, 9 * q);
      mpGear(x, P.lt, 45 * q, -18 * q, 24 * q, 8, a + 0.4);
      if (r() < 0.55) {
        const b = -166 * q;
        mpG(x, P.ui, 4, b, 52 * q, 0.6);
        mpE(x, P.lt, 4, b, 29 * q);
        mpE(x, "#f7e7bd", 4, b, 23 * q);
        for (let i = 0; i < 12; i++) mpE(x, P.dk, 4 + Math.cos((i / 12) * TAU) * 18 * q, b + Math.sin((i / 12) * TAU) * 18 * q, 1.5 * q);
        mpLn(x, P.dk, 3 * q, 4, b, 4 + Math.cos(a * 9) * 11 * q, b + Math.sin(a * 9) * 11 * q);
        mpLn(x, P.dk, 2 * q, 4, b, 4 + Math.cos(a * 31) * 16 * q, b + Math.sin(a * 31) * 16 * q);
      } else {
        mpLn(x, P.lt, 3 * q, -30 * q, -190 * q, 18 * q, -142 * q);
        mpE(x, P.md, 22 * q, -138 * q, 14 * q);
        mpE(x, P.ui, 22 * q, -138 * q, 8 * q);
      }
    },
  },
  {
    // Bloodmoon Keep: towers with lit windows, thorns
    h: 270,
    far(x, q, r, P) {
      for (const [a, h, w] of [[-34, 130, 26], [4, 180, 30], [42, 105, 24]]) {
        mpP(x, P.far, (a - w / 2) * q, 0, (a - w / 2) * q, -h * q, (a + w / 2) * q, -h * q, (a + w / 2) * q, 0);
        mpP(x, P.far, (a - w * 0.7) * q, -h * q, a * q, (-h - 52) * q, (a + w * 0.7) * q, -h * q);
      }
    },
    near(x, q, r, P) {
      const tw_ = (a, h, w) => {
        mpP(x, P.dk, (a - w / 2) * q, 8, (a - w / 2) * q, -h * q, (a + w / 2) * q, -h * q, (a + w / 2) * q, 8);
        mpP(x, P.md, (a - w / 2) * q, 8, (a - w / 2) * q, -h * q, (a - w * 0.18) * q, -h * q, (a - w * 0.18) * q, 8);
        mpP(x, P.dk, (a - w * 0.76) * q, -h * q, a * q, (-h - w * 1.9) * q, (a + w * 0.76) * q, -h * q);
        mpP(x, P.lt, (a - w * 0.76) * q, -h * q, a * q, (-h - w * 1.9) * q, (a - w * 0.2) * q, -h * q);
        for (let i = 0; i < h / 52; i++) {
          if (r() < 0.25) continue;
          const b = (-h + 24 + i * 46) * q;
          mpG(x, P.ui, a * q, b, 20 * q, 0.6);
          x.fillStyle = "#ffb08a";
          x.beginPath();
          x.moveTo((a - 4) * q, b + 7 * q);
          x.lineTo((a - 4) * q, b - 2 * q);
          x.lineTo(a * q, b - 9 * q);
          x.lineTo((a + 4) * q, b - 2 * q);
          x.lineTo((a + 4) * q, b + 7 * q);
          x.fill();
        }
      };
      tw_(-44, 150 + r() * 40, 40);
      tw_(26, 78 + r() * 34, 28);
      mpP(x, P.dk, -44 * q, 8, -44 * q, -46 * q, 26 * q, -46 * q, 26 * q, 8);
      for (let i = 0; i < 4; i++) mpP(x, P.dk, (-24 + i * 14) * q, -44 * q, (-24 + i * 14) * q, -55 * q, (-16 + i * 14) * q, -55 * q, (-16 + i * 14) * q, -44 * q);
      x.strokeStyle = P.lt;
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(-60 * q, 6);
      x.bezierCurveTo(-10 * q, -26, 30 * q, 14, 78 * q, -20);
      x.stroke();
      for (let i = 0; i < 5; i++) mpP(x, P.lt, (-30 + i * 22) * q, -5, (-26 + i * 22) * q, -17, (-22 + i * 22) * q, -5);
    },
  },
  {
    // Stormcrown: banks of cloud, stones adrift, lightning
    h: 220,
    far(x, q, r, P) {
      for (let i = 0; i < 7; i++) mpE(x, P.far, (i - 3) * 30 * q, -40 * q - r() * 46 * q, (28 + r() * 20) * q, (20 + r() * 12) * q);
    },
    near(x, q, r, P) {
      if (r() < 0.62) {
        const a = 40 * q;
        x.save();
        x.translate(a, -44);
        mpG(x, P.ui, 6, -36, 78 * q, 0.5);
        const Z = [0, -96, -14, -62, 6, -60, -10, -24, 12, -22, -4, 22];
        mpLn(x, mpA(P.ui, 0.5), 8 * q, ...Z.map((v) => v * q));
        mpLn(x, "#fbffe0", 3 * q, ...Z.map((v) => v * q));
        x.restore();
      } else {
        const a = 26 * q;
        mpP(x, P.dk, a - 38 * q, -112 * q, a + 36 * q, -116 * q, a + 20 * q, -84 * q, a - 2 * q, -62 * q, a - 24 * q, -88 * q);
        mpP(x, P.lt, a - 38 * q, -112 * q, a - 18 * q, -126 * q, a + 20 * q, -128 * q, a + 36 * q, -116 * q, a + 4 * q, -106 * q);
        mpP(x, P.dk, a - 6 * q, -124 * q, a - 3 * q, -164 * q, a + 9 * q, -160 * q, a + 10 * q, -124 * q);
      }
      const B = [];
      for (let i = 0; i < 9; i++) B.push([(-70 + i * 17) * q, -r() * 34 * q - (i < 5 ? 26 - i * 5 : 0) * q, (20 + r() * 15) * q]);
      for (const [a, b, s] of B) mpE(x, P.dk, a, b + 9, s * 1.08, s * 0.9);
      for (const [a, b, s] of B) mpE(x, P.md, a, b, s, s * 0.8);
      for (const [a, b, s] of B) mpE(x, P.lt, a + 2, b - s * 0.3, s * 0.72, s * 0.4);
    },
  },
  {
    // The Unwritten Library: shelves without an end, pages in the air
    h: 250,
    far(x, q, r, P) {
      const h = 190 * q;
      mpP(x, P.far, -50 * q, 0, -50 * q, -h, 50 * q, -h, 50 * q, 0);
      mpP(x, P.far, -58 * q, -h, -40 * q, -h - 20, 40 * q, -h - 20, 58 * q, -h);
    },
    near(x, q, r, P) {
      const h = 196 * q,
        L = -66 * q,
        R_ = 34 * q;
      mpP(x, P.dk, L, 8, L, -h, R_, -h, R_, 8);
      mpP(x, P.lt, L - 6, -h, L + 12, -h - 13, R_ - 8, -h - 13, R_ + 8, -h);
      for (let i = 0; i < 5; i++) {
        const b = -h + (i + 1) * (h / 5);
        let a = L + 7;
        while (a < R_ - 13) {
          const w = 5 + r() * 8,
            t = (h / 5) * (0.5 + r() * 0.34);
          if (r() < 0.86) {
            mpP(x, ["#8a3a3a", "#3f5f8a", "#4f7a4a", "#8a6a2c", "#6a4a8a", P.md][(r() * 6) | 0], a, b - 4, a, b - 4 - t, a + w, b - 4 - t, a + w, b - 4);
            mpP(x, "#ffffff2a", a, b - 4 - t * 0.7, a, b - 4 - t * 0.8, a + w, b - 4 - t * 0.8, a + w, b - 4 - t * 0.7);
          }
          a += w + 1;
        }
        mpP(x, P.lt, L, b, L, b - 4, R_, b - 4, R_, b);
      }
      for (let i = 0; i < 3; i++) {
        x.save();
        x.translate((52 + r() * 38) * q, -(20 + i * 62 + r() * 22) * q);
        x.rotate(r() * 1.6 - 0.8);
        mpG(x, P.ui, 0, 0, 34, 0.32);
        mpP(x, "#efe2c2", -10, -13, 10, -10, 9, 13, -11, 11);
        for (let j = 0; j < 4; j++) mpLn(x, "#8d7a5a", 1.300, -6, -6 + j * 4.500, 5 - (j == 3 ? 5 : 0), -5 + j * 4.500);
        x.restore();
      }
    },
  },
];
/* The outline of a stage's plate, as how far it reaches at angle a (1 is its size) */
const MPSHAPE = [
  (a) => 1 + 0.035 * Math.sin(a * 5 + 1) + 0.025 * Math.sin(a * 9), // a slice of a trunk
  (a) => 0.93 / Math.cos((((a + TAU) % (TAU / 6)) - TAU / 12)), // a crystal
  (a) => 0.95 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)), 0.74 * (Math.abs(Math.cos(a)) + Math.abs(Math.sin(a)))), // a cast block
  (a) => 0.92 + 0.16 * Math.abs(Math.cos(a * 4)) ** 5, // a dead star
  (a) => (Math.sin(a * 10) > 0 ? 1.1 : 0.94), // a gear
  (a) => (Math.sin(a) > 0 ? 1.02 + 0.13 * Math.sin(a) ** 8 : 0.96 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)) * 1.08)), // a shield
  (a) => 0.95 + 0.12 * Math.abs(Math.sin(a * 3.5 + 0.6)), // a cloud
  (a) => 0.9 / Math.max(Math.abs(Math.cos(a + 0.09)), Math.abs(Math.sin(a + 0.09)) * 0.94), // a page
  () => 1,
];
const mpPal = (w) => {
    const t = mpT(w),
      u = mpUi(w),
      sky = mpSky(w),
      dk = mpMix(t.lip, t.c, 0.45);
    return (mpMem["p" + w] ??= { ui: u, dk, md: mpMix(t.c, t.b, 0.75), lt: mpMix(t.b, u, 0.3), pale: mpMix(t.b, "#ffffff", 0.62), far: mpMix(sky, dk, 0.36) });
  },
  mpRnd = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
// what stands at the edges, from the top of a world to its foot. Thins out into the next world, so none ends in a line
function mpProps(z) {
  if (z.props) return z.props;
  const r = mpRnd(4211 + z.w * 977),
    L = (z.props = []);
  for (let y = z.b - 40, i = 0; y < z.a + 70; y += 58 + r() * 26, i++)
    for (const far of [1, 0]) L.push({ far, y: y + r() * 24 + (far ? -26 : 0), s: (i + far) % 2 ? 1 : -1, x: far ? 40 + r() * 44 : r() * 20 - 8, q: far ? 0.75 + r() * 0.3 : 0.66 + r() * 0.3, r: 1 + ((r() * 1e9) | 0) });
  return L;
}
// the way, from stop i to the next one
function mpWay(x, i) {
  const a = mpL.L[i],
    b = mpL.L[i + 1],
    z = b && mpL.Z[b.w];
  if (!b) return;
  x.beginPath();
  x.moveTo(a.x, a.y);
  if (b.w != a.w) {
    const m = z ? z.gate : (a.y + b.y) / 2; // through the gate of the next world
    x.bezierCurveTo(a.x, a.y - 50, 195, m + 60, 195, m);
    x.bezierCurveTo(195, m - 50, b.x, b.y + 50, b.x, b.y);
  } else x.bezierCurveTo(a.x, (a.y + b.y) / 2, b.x, (a.y + b.y) / 2, b.x, b.y);
}
function mpPlate(x, w, r, a = 0, b = 0) {
  const f = MPSHAPE[w] || MPSHAPE[MPSHAPE.length - 1];
  x.beginPath();
  for (let i = 0; i < 80; i++) {
    const t = (i / 80) * TAU,
      q = r * f(t);
    x.lineTo(a + Math.cos(t) * q, b + Math.sin(t) * q);
  }
  x.closePath();
}
function mpStop(x, s) {
  const N = mpNext(),
    ui = mpUi(s.w),
    P = s.inf ? null : mpPal(s.w),
    done = !s.inf && mpDone(s.w, s.st),
    now = s.i == N && !s.inf;
  x.save();
  x.translate(s.x, s.y);
  if (s.inf) {
    const open = mpInf();
    if (open) mpG(x, "#c79bff", 0, 0, 170, 0.5);
    WORLDS.forEach((w, i) => {
      x.strokeStyle = open ? w.ui : "#4a3d6c";
      x.lineWidth = 7;
      x.beginPath();
      x.arc(0, 0, s.r, ((i + 0.06) / WORLDS.length) * TAU, ((i + 0.94) / WORLDS.length) * TAU);
      x.stroke();
    });
    mpE(x, "#160d28", 0, 0, s.r - 9);
    x.scale(1.75, 1.75);
    x.translate(-29, -29);
    x.fillStyle = open ? "#e2ccff" : "#5a4c80";
    x.fill(new Path2D(I.loop), "evenodd");
    x.restore();
    return;
  }
  if (done || now) mpG(x, ui, 0, 0, s.r * (now ? 2.9 : 2), now ? 0.75 : 0.34);
  // the plate: a dark foot, the body, a face
  x.fillStyle = "#0b0613";
  mpPlate(x, s.w, s.r + 3.5, 0, 5);
  x.fill();
  x.fillStyle = done || now ? mpMix(P.md, ui, 0.55) : P.lt;
  mpPlate(x, s.w, s.r);
  x.fill();
  x.fillStyle = done || now ? mpMix(P.dk, ui, now ? 0.34 : 0.2) : P.dk;
  mpPlate(x, s.w, s.r - (s.boss ? 5 : 4));
  x.fill();
  if (s.boss) {
    const q = mSprite(s.w, s.w >= S.wu),
      z = s.r * 2.15;
    mpG(x, ui, 0, 0, s.r * 0.9, done ? 0.2 : 0.4);
    if (done) x.globalAlpha = 0.72;
    x.drawImage(q, -z / 2, -z / 2 - 2, z, z);
    x.globalAlpha = 1;
  } else {
    x.fillStyle = done || now ? "#fff" : mpMix(P.lt, "#ffffff", 0.35);
    x.font = cf(24, 800);
    x.textAlign = "center";
    x.textBaseline = "alphabetic";
    x.fillText(s.st + 1, 0, 8.5);
  }
  // your best there: how much of the ring is lit is how much health you had left
  if (done) {
    const b = S.lv[s.w + "-" + s.st],
      R_ = s.r + 8;
    x.lineCap = "round";
    x.lineWidth = 3.5;
    x.strokeStyle = "#0b0613aa";
    x.beginPath();
    x.arc(0, 0, R_, 0, TAU);
    x.stroke();
    x.strokeStyle = b ? "#7ff0a8" : ui;
    x.beginPath();
    x.arc(0, 0, R_, -Math.PI / 2, -Math.PI / 2 + TAU * (b ? Math.max(0.03, b.h / 100) : 1));
    x.stroke();
  }
  x.restore();
}
// what hangs in the sky of a world, behind everything
function mpHeaven(x, z) {
  const c = (z.a + z.b) / 2,
    u = mpUi(z.w);
  mpG(x, u, 195, c + 190, 330, 0.14);
  mpG(x, u, 195, c - 190, 330, 0.14);
  if (z.w == 5) {
    mpG(x, "#ff3a50", 195, z.b + 100, 250, 0.4);
    mpE(x, "#c8344a", 195, z.b + 84, 112);
    mpE(x, "#dd5060", 184, z.b + 72, 92);
    for (const [a, b, q] of [[150, 40, 14], [232, 60, 20], [170, 120, 17], [240, 130, 9]]) mpE(x, "#b92d44", a, z.b + b, q);
  }
}
const MPSTAR = [0, 0.15, 0, 1, 0.3, 0.45, 0.4, 0.5, 1]; // how starry the sky of each world is
const mpMk = (w, h, k = 1) => {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w * k));
  c.height = Math.max(1, Math.round(h * k));
  return c;
};
// a soft, small copy of a boss in the dark: what looms in the mist
const mpLoom = (w) => {
  if (mpMem["l" + w]) return mpMem["l" + w];
  // halved step by step, then blown up again
  let q = mSprite(w, 1);
  for (const n of [180, 90, 45, 180]) {
    const c = mpMk(n, n),
      x = c.getContext("2d"),
      m = n > q.width ? 12 : 1;
    // the last step lays twelve copies over each other, each a little aside
    for (let i = 0; i < m; i++) {
      x.globalAlpha = 1 / (i + 1);
      const d = m > 1 ? 3 + (i % 3) * 3 : 0;
      x.drawImage(q, Math.cos(i * 2.4) * d, Math.sin(i * 2.4) * d, n, n);
    }
    q = c;
  }
  return (mpMem["l" + w] = q);
};
// paints strip n
function mpPaint(n) {
  const M = Math.max(...[0, 1, 2, 3, 4].map((i) => mpFog((n + i / 4) * MPT).soft)) > 0 ? MPM : 0, // only soft strips need a margin
    top = n * MPT - M,
    h = MPT + M * 2,
    bot = top + h,
    F = [];
  for (let i = 0; i <= 8; i++) F.push(mpFog(top + (h * i) / 8));
  const most = (k) => Math.max(...F.map((f) => f[k])),
    least = (k) => Math.min(...F.map((f) => f[k])),
    res = least("soft") > 0.3 ? 1 : mpK * Math.min(least("shade") > 0.2 ? 1.4 : 2, devicePixelRatio || 1),
    ramp = (x, f) => {
      const d = x.createLinearGradient(0, top, 0, bot);
      for (let i = 0; i <= 8; i++) d.addColorStop(i / 8, f(F[i], top + (h * i) / 8));
      return d;
    },
    A = mpMk(390, h, res),
    B = most("dull") > 0 ? mpMk(390, h, res) : A, // where all is bright, everything goes straight onto the strip
    x = A.getContext("2d"),
    y = B.getContext("2d"),
    set = (c) => c.setTransform(A.width / 390, 0, 0, A.height / h, 0, (-top * A.height) / h),
    all = (c, f, op) => {
      c.globalCompositeOperation = op || "source-over";
      c.fillStyle = f;
      c.fillRect(0, top, 390, h);
      c.globalCompositeOperation = "source-over";
    },
    near = (a, b) => a < bot && b > top,
    N = mpNext(),
    L = mpL.L,
    Z = mpL.Z.filter((z) => near(z.b - 330, z.a + 330));
  // the sky has no edges, so a small picture of it is enough
  const O = mpMk(390, h, 0.5),
    o = O.getContext("2d");
  o.setTransform(0.5, 0, 0, 0.5, 0, -top * 0.5);
  all(o, ramp(o, (f, v) => mpBlend(v, mpSky)));
  for (const z of Z) mpHeaven(o, z);
  x.drawImage(O, 0, 0, A.width, A.height);
  set(x);
  set(y);
  {
    const r = mpRnd(99 + n * 31);
    for (let i = 0; i < 46; i++) {
      const a = r() * 390,
        b = n * MPT + r() * MPT,
        s = r(),
        z = mpL.Z.find((q) => b > q.b);
      if (r() > MPSTAR[z ? z.w : 8]) continue;
      if (s > 0.93) mpG(x, "#e8dcff", a, b, 9, 0.8);
      mpE(x, mpA("#ffffff", 0.25 + s * 0.5), a, b, 0.6 + s * 0.9);
    }
  }
  // everything that has a shape goes on its own sheet, so it can turn into shadows
  for (const far of [1, 0]) {
    const P_ = [];
    for (const z of Z) {
      const art = MPART[z.w] || MPART[z.w % MPART.length];
      for (const p of mpProps(z)) if (p.far == far && near(p.y - art.h * p.q - 20, p.y + 40)) P_.push([p, art, z.w]);
    }
    P_.sort((a, b) => a[0].y - b[0].y);
    for (const [p, art, w] of P_) {
      y.save();
      y.translate(p.s > 0 ? p.x : 390 - p.x, p.y);
      y.scale(p.s, 1);
      art[far ? "far" : "near"](y, p.q, mpRnd(p.r), mpPal(w));
      y.restore();
    }
    if (far) {
      // the trodden way
      y.lineCap = "round";
      for (let i = 0; i < L.length - 1; i++) {
        if (!near(L[i + 1].y - 30, L[i].y + 30)) continue;
        for (const [c, w] of [[mpA("#0b0613", 0.28), 54], [mpA(mpMix(mpT(L[i].w).b, mpUi(L[i].w), 0.2), 0.5), 40]]) {
          mpWay(y, i);
          y.strokeStyle = c;
          y.lineWidth = w;
          y.stroke();
        }
      }
    }
  }
  for (let i = 0; i < L.length - 1; i++) {
    if (!near(L[i + 1].y - 30, L[i].y + 30)) continue;
    const on = i < N && !L[i + 1].inf,
      c = mpUi(L[i].w);
    y.lineCap = "round";
    if (on) {
      mpWay(y, i);
      y.strokeStyle = mpA(c, 0.34);
      y.lineWidth = 11;
      y.stroke();
    }
    mpWay(y, i);
    y.strokeStyle = on ? mpMix(c, "#ffffff", 0.45) : mpA("#cfc4e2", 0.5);
    y.lineWidth = on ? 4.500 : 5;
    y.setLineDash(on ? [] : [0.1, 14]);
    y.stroke();
    y.setLineDash([]);
  }
  for (const s of L) if (near(s.y - s.r * 3, s.y + s.r * 3)) mpStop(y, s);
  if (most("dull") > 0) {
    // greyed on a copy, because this way of mixing would fill the empty parts too
    const c = mpMk(390, h, res),
      q = c.getContext("2d");
    q.drawImage(B, 0, 0);
    set(q);
    all(q, ramp(q, (f) => mpA("#777777", f.dull * 0.8)), "saturation");
    y.setTransform(1, 0, 0, 1, 0, 0);
    y.globalCompositeOperation = "source-atop";
    y.drawImage(c, 0, 0);
    y.globalCompositeOperation = "source-over";
    set(y);
  }
  if (most("shade") > 0) all(y, ramp(y, (f, v) => mpA(mpBlend(v, mpDark), f.shade * 0.93)), "source-atop");
  x.setTransform(1, 0, 0, 1, 0, 0);
  if (B != A) x.drawImage(B, 0, 0);
  // soft: smaller copies laid over it, more and more of them toward the top
  if (most("soft") > 0)
    for (const [small, from, to] of [[4, 0, 0.35], [9, 0.25, 0.7], [20, 0.55, 1]]) {
      if (most("soft") <= from) continue;
      const c1 = mpMk(390 / small, h / small),
        c2 = mpMk(390 / Math.sqrt(small), h / Math.sqrt(small)),
        q1 = c1.getContext("2d"),
        q2 = c2.getContext("2d");
      for (const q of [q1, q2, y, x]) q.imageSmoothingQuality = "high";
      q1.drawImage(A, 0, 0, c1.width, c1.height);
      q2.drawImage(c1, 0, 0, c2.width, c2.height);
      y.setTransform(1, 0, 0, 1, 0, 0);
      y.globalCompositeOperation = "copy";
      y.drawImage(c2, 0, 0, B.width, B.height);
      set(y);
      all(y, ramp(y, (f) => mpA("#000000", mpS(from, to, f.soft))), "destination-in");
      x.drawImage(B, 0, 0);
    }
  set(x);
  if (most("mist") > 0) {
    all(x, ramp(x, (f, v) => mpA(mpBlend(v, mpMist), f.mist)));
    // banks of mist, and in every world you cannot see yet something large that waits
    for (const z of mpL.Z) {
      const s = L[mpL.at[z.w + "-" + (WORLDS[z.w].stages.length - 1)]],
        m = mpFog(s.y).mist;
      if (m > 0.35 && near(s.y - 230, s.y + 210)) {
        mpG(x, mpUi(z.w), s.x, s.y - 20, 210, 0.2 * mpS(0.35, 0.7, m));
        x.globalAlpha = 0.4 * mpS(0.35, 0.75, m);
        x.drawImage(mpLoom(z.w), s.x - 190, s.y - 215, 380, 380);
        x.globalAlpha = 1;
      }
    }
    for (let i = Math.floor(top / 90) - 1; i <= bot / 90 + 1; i++) {
      const r = mpRnd(7000 + i * 37),
        v = i * 90 + r() * 60,
        a = r() * 390,
        m = mpFog(v).mist;
      if (m < 0.04) continue;
      x.save();
      x.translate(a, v);
      x.scale(2.7, 0.5);
      mpG(x, mpMix(mpBlend(v, mpMist), "#ffffff", 0.16), 0, 0, 84, 0.34 * mpS(0, 0.5, m));
      x.restore();
    }
  }
  let C = A;
  if (M) {
    C = mpMk(390, MPT, res);
    C.getContext("2d").drawImage(A, 0, (M * A.height) / h, A.width, (MPT * A.height) / h, 0, 0, C.width, C.height);
  }
  C.className = "mpt";
  C.style.cssText = `top:${n * MPT * mpK}px;height:${Math.ceil(MPT * mpK) + 1}px`;
  return C;
}

/* ---------- The page ---------- */
$("mpgo").onclick = () => {
  sfx("tap");
  mpOpen();
};
const mpIco = (d, c = "currentColor") => `<svg viewBox="0 0 58 58" aria-hidden="true"><path fill="${c}" fill-rule="evenodd" d="${d}"/></svg>`;
// everything that hangs on the map besides the stages: the closed entries of AHEAD, then MPMARKS
function mpMarkList() {
  const L = [];
  if (typeof AHEAD != "undefined") for (const a of AHEAD) if (a.w && !a.open()) L.push({ id: a.id, w: a.w, n: a.n, i: a.i, c: a.c || "#5ff5e0", t: a.t, how: a.how });
  for (const m of MPMARKS) if (m.on?.() ?? 1) L.push(m);
  return L.filter((m) => m.w >= 1 && m.w <= WORLDS.length);
}
// the same with their places: { m, x, y }
function mpMarks() {
  const used = {};
  return mpMarkList().map((m) => {
    const s = m.st != null && mpL.L[mpL.at[m.w - 1 + "-" + m.st]],
      k = m.w + "-" + (m.st ?? ""),
      n = (used[k] = (used[k] || 0) + 1) - 1;
    return { m, x: s ? (s.x < 195 ? s.x - 62 : s.x + 62) : 195, y: s ? s.y - n * 50 : mpL.Z[m.w - 1].gate - 76 - n * 54 };
  });
}
function mpDraw() {
  const N = mpNext(),
    at = mpHere(),
    u = (v) => (v * mpK).toFixed(1) + "px";
  const lab = (s) => {
    const d = s.i - N,
      b = S.lv[s.w + "-" + s.st];
    if (s.inf) return mpInf() ? `<b>Infinite</b><small>${S.bi ? "Best: floor " + S.bi : "No end"}</small>` : "";
    if (d > 3) return "";
    const w = WORLDS[s.w];
    return `<b>${s.boss ? (s.w < S.wu || d < 1 ? w.boss : "Boss") : w.stages[s.st].n}</b>${mpDone(s.w, s.st) ? `<small>${b ? `Best: ${b.h}% health` : "Cleared"}</small>` : d == 0 ? "<small>Next</small>" : ""}`;
  };
  $("mpp").style.height = u(mpL.h);
  // the colours of the climb without any detail: what you see for a blink while a strip is painted
  const G = [];
  for (let i = 0; i <= 60; i++) {
    const y = (mpL.h * i) / 60;
    G.push(mpMix(mpBlend(y, mpSky), mpBlend(y, mpMist), mpFog(y).mist));
  }
  $("mpp").style.background = `linear-gradient(${G.join()})`;
  const here = mpL.L[at],
    side = here.boss || here.inf ? -1 : here.x < 195 ? -1 : 1;
  $("mpb").innerHTML =
    mpL.Z.map((z) => {
      const w = WORLDS[z.w],
        o = z.w < S.wu;
      if (z.w > S.wu) return "";
      return `<div class="mpz ${o ? "" : "no"}" style="--c:${w.ui};top:${u(z.gate)}"><small>World ${z.w + 1}</small><h2>${w.n}</h2><p>${mpFreed(z.w) ? "Freed" : o ? `Stage ${N - z.w * 5 + 1} of ${w.stages.length}` : "Locked"}</p></div>`;
    }).join("") +
    mpL.L.map((s) => {
      const d = s.i - N,
        l = lab(s),
        big = s.boss || s.inf,
        r = Math.max(s.r, 24),
        can = s.inf ? mpInf() : s.w < S.wu,
        nm = s.inf ? "Infinite mode" : d > 3 ? "Hidden in the mist" : `${mpShort(s.w)}, stage ${s.st + 1}: ${s.boss && s.w >= S.wu ? "boss" : s.boss ? WORLDS[s.w].boss : WORLDS[s.w].stages[s.st].n}`;
      return `<button class="mps ${big ? "big" : s.x < 195 ? "rt" : "lf"} ${d == 0 && !s.inf ? "nx" : ""}" data-s="${s.i}" aria-label="${nm}${can ? "" : ", locked"}" style="--c:${mpUi(s.w)};--o:${d > 0 && !s.inf ? 1 - d * 0.2 : 1};left:${u(s.x - r)};top:${u(s.y - r)};width:${u(r * 2)};height:${u(r * 2)}">${l ? `<span style="max-width:${u(big ? 230 : s.x < 195 ? 390 - s.x - r - 18 : s.x - r - 18)}">${l}</span>` : ""}</button>`;
    }).join("") +
    mpMarks().map(({ m, x, y }, i) => `<button class="mpk" data-k="${i}" style="--c:${m.c};left:${u(x)};top:${u(y)}">${mpIco(m.i)}<span><b>${m.n}</b>${m.how ? "<small>Sealed</small>" : ""}</span></button>`).join("") +
    `<div class="mpme" style="left:${u(here.x + side * (here.r + (here.boss ? 26 : 30)))};top:${u(here.y - 4)}">${mPic("wiz:" + S.wz + ":0:0")}</div>` +
    (N < mpL.inf ? [2, 5, 9].map((d, i) => `<i class="mpf" style="top:${u(mpL.L[Math.min(mpL.inf - 1, N + d)].y - 90)};--d:${-i * 7}s;--c:${mpMix(mpBlend(mpL.L[Math.min(mpL.inf - 1, N + d)].y, mpMist), "#ffffff", 0.2)}"></i>`).join("") : "");
  $("mpup").hidden = !mpInf();
  pq = 1;
}
// keeps the strips around the screen painted, one a frame, nearest first
function mpTick(all) {
  mpRaf = 0;
  if (!mpOn) return;
  const e = $("mpv"),
    a = (e.scrollTop || 0) / mpK,
    b = a + (e.clientHeight || 740) / mpK,
    last = Math.ceil(mpL.h / MPT) - 1,
    want = [];
  for (let n = Math.max(0, Math.floor((a - 160) / MPT)); n <= Math.min(last, Math.floor((b + 160) / MPT)); n++) if (!mpTiles[n]) want.push(n);
  want.sort((p, q) => Math.abs((p + 0.5) * MPT - (a + b) / 2) - Math.abs((q + 0.5) * MPT - (a + b) / 2));
  for (const n of all === 1 ? want.filter((n) => (n + 1) * MPT > a && n * MPT < b) : want.slice(0, 1)) $("mpt").appendChild((mpTiles[n] = mpPaint(n)));
  for (const n in mpTiles)
    if ((+n + 1) * MPT < a - 760 || n * MPT > b + 760) {
      const q = mpTiles[n];
      q.remove();
      q.width = q.height = 0; // gives the memory back at once
      delete mpTiles[n];
    }
  if (want.length > 1 && all !== 1) mpAsk();
  else if (!want.length && all !== 1) {
    // nothing to do on screen: paint a little ahead once the thumb rests
    clearTimeout(mpRest);
    mpRest = setTimeout(() => {
      if (!mpOn || mpRaf) return;
      const near = [Math.floor(a / MPT) - 1, Math.floor(b / MPT) + 1, Math.floor(a / MPT) - 2].find((n) => n >= 0 && n <= last && !mpTiles[n]);
      if (near == null) return;
      $("mpt").appendChild((mpTiles[near] = mpPaint(near)));
      mpAsk();
    }, 140);
  }
  const y = mpL.L[mpHere()].y,
    off = y < a + 60 ? -1 : y > b - 60 ? 1 : 0;
  $("mpyou").hidden = !off;
  $("mpyou").className = off < 0 ? "up" : "";
}
const mpAsk = () => mpRaf || (mpRaf = requestAnimationFrame(mpTick));
function mpGoto(y, slow) {
  const e = $("mpv"),
    top = Math.max(0, y * mpK - (e.clientHeight || 740) * 0.55);
  if (slow && !calm && e.scrollTo) e.scrollTo({ top, behavior: "smooth" });
  else e.scrollTop = top;
  mpAsk();
}
function mpWipeTiles() {
  for (const n in mpTiles) {
    mpTiles[n].remove();
    mpTiles[n].width = mpTiles[n].height = 0;
  }
  mpTiles = {};
}
function mpOpen(w) {
  if (mode != "home") return;
  mpL = mpLay();
  mpOn = 1;
  mpSel = null;
  mpWipeTiles();
  $("map").hidden = false;
  $("mpsh").hidden = true;
  $("home").inert = $("tabs").inert = true;
  mpK = ($("mpv").clientWidth || 390) / 390;
  mpDraw();
  const s = w == INF_VW ? mpL.L[mpL.inf] : w ? { y: mpL.Z[w - 1].gate - 160 } : mpL.L[mpHere()];
  mpGoto(s.y);
  mpTick(1);
  mpAsk();
  S.mpsn = 1;
}
function mpClose() {
  if (!mpOn) return;
  mpOn = 0;
  mpSel = null;
  clearTimeout(mpRest);
  mpWipeTiles();
  $("map").hidden = true;
  $("mpb").innerHTML = "";
  $("home").inert = $("tabs").inert = false;
}

/* ---------- The sheet of a stage ---------- */
// who you can meet there, without those you meet everywhere in the world before it
function mpWho(w, st, boss) {
  const p = WORLDS[w].pool;
  if (boss) return [];
  if (!w) return p.slice(0, [1, 2, 4, 5][st] || 9);
  const n = Math.min(4, p.length),
    i = Math.round(((p.length - n) * st) / 3);
  return p.slice(i, i + n);
}
const mpRunAt = (s) => {
    const r = mpRun();
    return !!r && (s.inf ? !!r.inf : !r.inf && r.w == s.w && r.st == s.st);
  },
  mpRunName = (r) => (r.trl ? r.trl.n : r.inf ? "infinite mode, floor " + (r.st + 1) : `${mpShort(r.w)}, stage ${r.st + 1}`);
/* What the buttons of a stage do: [words, what happens, ends the run that waits][] and a line of text. The first is the main button */
function mpActs(s) {
  const r = mpRun(),
    v = s.inf ? INF_VW : s.w + 1,
    go = (f) => () => ((S.vw = v), !s.inf && (S.w0 = v), f()),
    cp = cpFor(v),
    A = [];
  let t = "";
  if (s.inf) {
    if (!mpInf()) return { t: `Free ${WORLDS[0].n} to open it.`, A };
    if (mpRunAt(s)) A.push([`Continue floor ${r.st + 1}`, () => $("cont").onclick()]);
    else if (cp) A.push([cpBtn(cp), go(() => cpGo(cp)), 1]);
    A.push([A.length ? "New run" : "Start", go(() => newRun({ inf: 1 })), 1]);
    return { t: "Floor after floor through every world, each harder than the last.", A };
  }
  if (s.w >= S.wu) {
    const n = s.w - S.wu + 1;
    return { t: n > 1 ? `Free ${n} more worlds to get here.` : `Free ${WORLDS[s.w - 1].n} to get here.`, A, lock: 1 };
  }
  if (mpRunAt(s)) A.push(["Continue", () => $("cont").onclick()]);
  if (!s.st || !mpFreed(s.w)) {
    // the first stage, and every stage of a world that is not free yet: you enter it from its start
    const here = r && !r.inf && r.w == s.w;
    if (s.st && !A.length) t = here ? "Your run is in this world. Play on to get here." : `Free ${mpShort(s.w)} to start here. Until then you climb from stage 1.`;
    if (here && !A.length && s.st) A.push(["Continue", () => $("cont").onclick()]);
    if (cp && !here) A.push([cpBtn(cp), go(() => cpGo(cp)), 1]);
    if (!s.st || !A.length) A.push([A.length ? "New run" : s.st ? "Start at stage 1" : "Start", go(() => newRun({ w: s.w })), 1]);
    if (!s.st && s.w && A.length == 1) t = "You get a build that fits this world.";
  } else {
    A.push([A.length ? "New run here" : "Start here", go(() => newRun({ w: s.w, st: s.st })), 1]);
    if (A.length == 1) t = "You get a build that fits this stage. It pays only for what goes past your best start in this world.";
  }
  return { t, A };
}
function mpSheet(i = mpSel) {
  if (!mpOn || i == null) return;
  const s = mpL.L[i],
    fresh = mpSel != i || $("mpsh").hidden;
  mpSel = i;
  const w = WORLDS[s.w],
    d = s.i - mpNext(),
    q = { w: s.w, st: s.st, inf: s.inf ? 1 : 0, freed: !s.inf && mpFreed(s.w) },
    { t, A, lock } = mpActs(s),
    far = !s.inf && lock && d > 3,
    b = !s.inf && S.lv[s.w + "-" + s.st],
    g = s.inf ? 0 : w.stages[s.st],
    who = s.inf || far ? [] : mpWho(s.w, s.st, s.boss),
    slot = lock ? [] : MPSLOT.filter((o) => o.on?.(q) ?? 1),
    r = S.run2;
  const head = s.inf ? "Infinite" : far ? "Something in the mist" : s.boss ? (lock ? "A boss" : w.boss) : g.n,
    sub = s.inf ? (S.bi ? "Best: floor " + S.bi : "No end") : far ? "Too far away to see" : `${mpShort(s.w)}, stage ${s.st + 1} of ${w.stages.length}`,
    say = s.inf || far || lock ? "" : s.boss ? w.bossT : g.t,
    best = b ? `Best: ${b.h}% health left, ${plural(b.c, "cast")}` : !s.inf && mpDone(s.w, s.st) ? "Cleared" : "",
    ends = r && A[0]?.[2] ? `Ends your run in ${mpRunName(r)}.` : "";
  $("mpsh").innerHTML = `<div class="mpc" role="dialog" aria-label="${head}" style="--c:${mpUi(s.w)}"><button class="mpx" data-x aria-label="Close"><svg viewBox="0 0 20 20"><path stroke="currentColor" stroke-width="3" stroke-linecap="round" d="M4 4l12 12M16 4 4 16"/></svg></button>
<div class="mph">${s.boss && !far ? mPic(`foe:boss:${s.w}:${lock ? 1 : 0}`) : `<i class="mpn">${s.inf ? mpIco(I.loop) : far ? "?" : s.st + 1}</i>`}<div><h2>${head}</h2><p>${sub}</p>${best ? `<p class="bs">${best}</p>` : ""}</div></div>
${say ? `<p class="sy">${say}</p>` : ""}${who.length ? `<div class="wh" aria-hidden="true">${who.map((k) => mPic(`foe:${k}:${s.w}:${lock ? 1 : 0}`)).join("")}</div>` : ""}${slot.map((o) => `<div class="sl" data-sl="${MPSLOT.indexOf(o)}">${o.html(q)}</div>`).join("")}${t ? `<p class="${A.length ? "nt" : "lk"}">${A.length ? "" : LOCK}${t}</p>` : ""}${ends ? `<p class="nt en">${ends}</p>` : ""}${A.map(([n], j) => `<button class="${j ? "alt" : "go"}" data-a="${j}">${n}</button>`).join("")}</div>`;
  $("mpsh").hidden = false;
  $("mpsh").className = fresh ? "in" : "";
  $("mpsh").onclick = (e) => {
    const n = (z) => e.target.closest(z);
    if (n("[data-sl]")) return MPSLOT[n("[data-sl]").dataset.sl].go?.(e, q);
    if (n("[data-a]")) {
      const f = A[n("[data-a]").dataset.a][1];
      delete S.note;
      sfx("tap");
      wipe(() => {
        mpClose();
        f();
      });
    } else if (n("[data-x]") || !n(".mpc")) mpHide();
  };
  pq = 1;
}
// a thing that is not a stage: what waits behind a seal, or whatever another file hangs here
function mpMarkSheet(m) {
  mpSel = null;
  $("mpsh").innerHTML = `<div class="mpc" role="dialog" aria-label="${m.n}" style="--c:${m.c}"><button class="mpx" data-x aria-label="Close"><svg viewBox="0 0 20 20"><path stroke="currentColor" stroke-width="3" stroke-linecap="round" d="M4 4l12 12M16 4 4 16"/></svg></button><div class="mph"><i class="mpn">${mpIco(m.i)}</i><div><h2>${m.n}</h2>${m.how ? "<p>Sealed for now</p>" : ""}</div></div>${m.t ? `<p class="sy">${m.t}</p>` : ""}${m.how ? `<p class="lk">${LOCK}${m.how}</p>` : ""}</div>`;
  $("mpsh").hidden = false;
  $("mpsh").className = "in";
  $("mpsh").onclick = (e) => (e.target.closest("[data-x]") || !e.target.closest(".mpc")) && mpHide();
}
const mpHide = () => {
  sfx("tap");
  mpSel = null;
  $("mpsh").hidden = true;
};
$("mpv").addEventListener("scroll", mpAsk, { passive: true });
$("map").onclick = (e) => {
  const n = (z) => e.target.closest(z);
  if (n("#mpsh")) return;
  if (n("#mpbk")) {
    sfx("tap");
    mpClose();
    home();
  } else if (n("#mpyou")) mpGoto(mpL.L[mpHere()].y, 1);
  else if (n("#mpup")) mpGoto(mpL.L[mpL.inf].y, 1);
  else if (n("[data-s]")) {
    sfx("tap");
    mpSheet(+n("[data-s]").dataset.s);
  } else if (n("[data-k]")) {
    const m = mpMarks()[n("[data-k]").dataset.k].m;
    sfx("tap");
    m.go ? m.go() : mpMarkSheet(m);
  }
};
addEventListener("keydown", (e) => {
  if (mpOn && e.key == "Escape") $("mpsh").hidden ? $("mpbk").click() : mpHide();
});
addEventListener("resize", () => {
  if (!mpOn) return;
  const y = ($("mpv").scrollTop || 0) / mpK;
  mpWipeTiles();
  mpK = ($("mpv").clientWidth || 390) / 390;
  mpDraw();
  $("mpv").scrollTop = y * mpK;
  mpTick(1);
  mpAsk();
});

/* ---------- The way in, on the home screen: where you are, and the stages of that world as dots ---------- */
function mpHome() {
  const v = mpHomeV(),
    inf = v == INF_VW,
    r = mpRun(),
    w = inf ? null : WORLDS[v - 1],
    at = r ? r.st % 5 : mpFreed(v - 1) ? -1 : mpNext() - (v - 1) * 5;
  $("mpgo").innerHTML = `${mpIco("M6 14 21 8l16 6 15-6v36l-15 6-16-6-15 6zM20 13v26l3 1V14zm15 5v26l3-1V17z")}<span><b>Map</b><small>${inf ? "Every world and stage" : `World ${v} of ${WORLDS.length}`}</small></span>${inf ? "" : `<em style="--c:${w.ui}">${w.stages.map((_, i) => `<i class="${mpDone(v - 1, i) ? "dn" : i == at ? "nw" : ""}"></i>`).join("")}</em>`}`;
}
