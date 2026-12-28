/* Hexbound: the Other Side, drawn. Also what its enemies look like, two boss tricks, and the button that turns the board while you aim.
   Loaded after worldfx.js and before art.js; the rules are in side.js. */
PIECE.rift = { c: SDC };
FRONT.push("hollow");
BACK.push("ferrier");
MOB.push("flitter", "sinker");
Object.assign(LIMIT, { flitter: 3, sinker: 2, hollow: 1, ferrier: 1 });
Object.assign(FOE_N, { flitter: "A flitter", sinker: "A sinker", hollow: "A hollow", ferrier: "A ferrier" });
for (const [k, c] of [["flitter", "#7fd4ff"], ["sinker", "#e8a06a"], ["hollow", "#b8c4e8"], ["ferrier", "#6fd8b0"]]) FOES[k].col = c;

/* ---------- Boss tricks ---------- */
Object.assign(MOVES, {
  dive: {
    i: "swirl",
    ok: () => run.sd,
    t: (b) => (b.sd ? "Next: comes back to your side" : "Next: slips through to the other side"),
    go(b) {
      sdCross(b);
      puff(b.x, b.y, SDC, 20, 220);
    },
  },
  leaf: {
    i: "book",
    ok: () => run.sd && others(bossOf() || {}).length,
    t: () => "Next: turns the page. Everyone else changes sides",
    go(b) {
      for (const e of others(b)) if (e.sd != 2 && e.k != "thief" && e.k != "rider" && e.go == null) sdHop(e);
      sdFresh();
    },
  },
});
BOSS[6].p1.splice(1, 0, "dive");
BOSS[6].p2.splice(2, 0, "dive");
BOSS[7].p1.push("leaf");
BOSS[7].p2.splice(2, 0, "leaf");

/* ---------- The floor of the other side ----------
   The same floor with its colours turned and all its warmth gone, made once for each world at half the size. */
let sdBg = null,
  sdBgW = -1;
function sdFloor() {
  if (sdBgW == bgW && sdBg) return sdBg;
  sdBgW = bgW;
  sdBg ??= document.createElement("canvas");
  sdBg.width = W;
  sdBg.height = TH;
  const x = sdBg.getContext("2d");
  x.drawImage(bg, 0, 0, W, TH);
  x.globalCompositeOperation = "difference";
  x.fillStyle = "#ffffff";
  x.fillRect(0, 0, W, TH);
  x.globalCompositeOperation = "multiply";
  x.fillStyle = "#1c4a5e";
  x.fillRect(0, 0, W, TH);
  x.globalCompositeOperation = "source-over";
  return sdBg;
}
// the whole board while it turns: squeezed to its middle like a page seen from the edge, and out again on the other side
function sdFold(px) {
  if (sdF >= 1 || calm) return;
  const z = g.getTransform?.(),
    a = Math.cos(Math.PI * sdF),
    q = Math.max(0.02, Math.abs(a)),
    k = (1 - q) * 0.16 * (sdF < 0.5 ? 1 : -1) * (sdTo ? 1 : -1);
  g.setTransform(px, 0, 0, px, 0, 0);
  box("#05070f", 0, 0, W, H, 0);
  if (z) g.setTransform(z);
  g.transform(q, k, 0, 1, (W / 2) * (1 - q), (-k * W) / 2);
}

/* ---------- Two sides, one of them a shadow ---------- */
const SDSH = {};
// an enemy as a flat cold shape, drawn once
function sdShape(e) {
  const k = [e.k, e.w, e.thin || 0, e.gs || 0].join();
  let c = SDSH[k];
  if (c) return c;
  c = SDSH[k] = document.createElement("canvas");
  c.width = c.height = 90;
  const g0 = g,
    L = LID,
    M = MAD;
  g = c.getContext("2d");
  g.setTransform(1.5, 0, 0, 1.5, 45, 48);
  FX.bake = 1;
  try {
    foe({ ...e, r: 16, x: 0, y: 0, ph: 1, age: 9, dead: 1, hit: 0, lid: 0, mad: 0, vu: 0, full: null, frz: 0 }, 1);
  } catch (_) {
    el(0, 0, 15, 15, "#fff");
  }
  FX.bake = 0;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = "source-atop";
  g.globalAlpha = 0.72;
  g.fillStyle = "#5fb4d8";
  g.fillRect(0, 0, 90, 90);
  g = g0;
  LID = L;
  MAD = M;
  return c;
}
function sdShadow(vis) {
  const o = 1 - sdSee,
    c = sdSee ? "#ffcf9a" : SDC; // from the back your own side is the warm one
  for (const q of objs) {
    if ((q.sd || 0) != o || q.gone || q.off || q.hp <= 0 || !vis(q.y, 120)) continue;
    g.globalAlpha = 0.2;
    if (q.l && q.t != "portal") {
      const f = q.t == "flip" ? 0 : -0.5,
        u = Math.cos(q.a || 0) * q.l,
        v = Math.sin(q.a || 0) * q.l;
      ln(c, q.t == "wall" ? 11 : 5, q.x + u * f, q.y + v * f, q.x + u * (f + 1), q.y + v * (f + 1));
    } else if (q.t != "rail") {
      circ(q.x, q.y, Math.min(24, q.r || 18), c, 4);
      if (q.x2 != null) circ(q.x2, q.y2, Math.min(24, q.r || 18), c, 4);
    }
  }
  for (const e of foes) {
    if (e.dead || (e.sd || 0) != o || !vis(e.y)) continue;
    const z = (e.r / 16) * 60 * (e.k == "boss" ? 0.95 : 1),
      hot = e.hit > 0;
    g.globalAlpha = hot ? 0.75 : 0.36;
    g.drawImage(sdShape(e), e.x - z / 2, e.y - z * 0.53, z, z);
    if (e.n <= 1 && e.k != "boss") ((g.globalAlpha = 0.7), circ(e.x, e.y, e.r + 4, "#ff4a63", 2.4)); // about to strike: that must be seen from both sides
  }
  g.globalAlpha = 1;
  add(1);
  let n = 0;
  for (const s of shots) if ((s.sd || 0) == o && vis(s.y) && n++ < 40) glow(c, s.x, s.y, 9, 0.5);
  add(0);
}
// from here on the lists hold only what you look at
function sdIn(vis) {
  sdShadow(vis);
  sdStamp();
  const see = (q) => sdOk(q.sd, sdSee),
    lit_ = (q) => !(q.sd >= 0) || q.sd == sdSee;
  sdCut = { all: [foes, objs, things, shots, zaps, beams] };
  sdCut.part = [foes.filter(see), objs.filter(see), things.filter(see), shots.filter(see), zaps.filter(lit_), beams.filter(lit_)];
  [foes, objs, things, shots, zaps, beams] = sdCut.part;
}
function sdOut() {
  [foes, objs, things, shots, zaps, beams] = sdCut.all;
  sdCut = null;
}
// for what needs both sides in the middle of drawing: the aim line and the map
function sdWhole(f) {
  const c = sdCut;
  sdOut();
  try {
    return f();
  } finally {
    [foes, objs, things, shots, zaps, beams] = c.part;
    sdCut = c;
  }
}

/* ---------- The rift ----------
   A tear with the light of the side behind it: cold from here, warm from there. */
PART.rift = (o, p) => {
  const L = o.l / 2 + 8,
    c = sdSee ? "#ffb87a" : SDC,
    w = (15 + Math.sin(T * 2.4 + o.x) * 1.5) * p,
    N = 8,
    A = [],
    B = [];
  add(1);
  for (let i = -1; i < 2; i++) glow(c, o.x + Math.cos(o.a) * L * 0.55 * i, o.y + Math.sin(o.a) * L * 0.55 * i, 46 * p, 0.42);
  add(0);
  g.save();
  g.translate(o.x, o.y);
  g.rotate(o.a);
  // ragged lips
  for (let i = 0; i <= N; i++) {
    const u = i / N,
      h = Math.sin(u * Math.PI) ** 0.6,
      j = i % 2 ? 0.72 : 1;
    A.push(-L + u * L * 2, -w * h * j);
    B.unshift(-L + u * L * 2, w * h * (1.72 - j));
  }
  const P = [];
  for (let i = 0; i < B.length; i += 2) P.push(B[i], B[i + 1]);
  poly(sdSee ? "#3a1c10" : "#04131f", ...A, ...P);
  g.save();
  g.globalAlpha = 0.85;
  for (let i = 0; i < 3; i++) {
    // light drifting inside
    const q = (T * 0.16 + i / 3) % 1,
      x = -L * 0.8 + q * L * 1.6,
      h = w * 0.6 * Math.sin(q * Math.PI);
    ln(c, 2, x - 5, -h * 0.7, x + 3, 0, x - 3, h * 0.7);
  }
  g.restore();
  ln(c, 3, ...A);
  ln(c, 3, ...P);
  ln("#ffffff", 1.2, ...A);
  g.restore();
};

/* ---------- Enemies ---------- */
Object.assign(ART, {
  // a moth of folded paper with eyes on its wings
  flitter(e, c, P) {
    const f = 0.72 + Math.sin(P * 9) * 0.28;
    for (const s of [-1, 1]) {
      poly(c("#3f86b8"), 0, -2, s * 20 * f, -17, s * 23 * f, -2, s * 5, 5);
      poly(c("#7fd4ff"), 0, -3, s * 17 * f, -14, s * 19 * f, -4, s * 5, 3);
      poly(c("#3f86b8"), 0, 3, s * 15 * f, 6, s * 12 * f, 17, s * 2, 10);
      el(s * 13 * f, -8, 3.2 * f, 3.4, "#fff3d4");
      el(s * 13 * f, -8, 1.5 * f, 1.9, DK);
      ln(DK, 1.6, s * 2, -9, s * 6, -18);
    }
    el(0, 2, 5.4, 11, c("#24476a"));
    eye(0, -4, 2.6, 2.8, "#eafcff");
  },
  // a round weight with a trapdoor smile
  sinker(e, c, P) {
    const f = Math.sin(P * 2) * 1.4;
    ln(c("#8a5a3a"), 3.4, 0, -12, 0, -19);
    circ(0, -21, 3.6, c("#8a5a3a"), 2.8);
    el(0, 2, 15.5, 14.5, c("#a86236"));
    el(-1, 0, 12.5, 11.5, c("#e8a06a"));
    box(DK, -9, 5 + f * 0.4, 18, 6.5, 3);
    for (let i = -1; i < 2; i++) box("#ffe9c8", i * 5.4 - 1.8, 5.4 + f * 0.4, 3.6, 2.8, 1);
    eye(0, -4, 3, 5);
    if (!MAD) brow(-9, 5);
  },
  // half here and half there: an empty cloak, dark on one side and pale on the other
  hollow(e, c, P) {
    const f = Math.sin(P * 3) * 1.5;
    poly(c("#e6ecff"), 0, -20, -13, -10, -16, 15 + f, -10, 11, -5, 16 - f, 0, 12);
    poly(c("#39456e"), 0, -20, 13, -10, 16, 15 - f, 10, 11, 5, 16 + f, 0, 12);
    el(0, -5, 8, 9, DK);
    el(-3.4, -5, 2.4, LID ? 0.7 : 3.6, MAD ? "#ff6b7f" : "#ffcf9a");
    el(3.4, -5, 2.4, LID ? 0.7 : 3.6, MAD ? "#ff6b7f" : SDC);
    ln("#8fa0d0", 1.6, 0, -20, 0, -14);
    ln("#8fa0d0", 1.6, 0, 4, 0, 12);
  },
  // a small boat keeper with a lantern on a pole
  ferrier(e, c, P) {
    const f = Math.sin(P * 2.4) * 2;
    poly(c("#2c6e58"), -13, 13, -10, -4, 0, -17, 10, -4, 13, 13);
    poly(c("#6fd8b0"), -10, 11, -8, -3, 0, -13, 7, -3, 8, 11);
    el(0, -3, 6.4, 6.8, DK);
    eye(0, -3, 2.2, 2.8, "#f4ffe0");
    poly(c("#7a5434"), -19, 9, 19, 9, 13, 18, -13, 18);
    ln("#4e3420", 1.6, -16, 13, 16, 13);
    ln("#5a4030", 2.2, 14, 12, 17 + f * 0.5, -18);
    shine("#ffd98a", 18 + f, -14, 13, 0.7);
    el(18 + f, -14, 3.4, 4.2, "#ffe9a8");
  },
});

/* ---------- The button that turns the board ---------- */
let sdKey = "";
function sdButton() {
  const on = !!run?.sd && mode == "aim" && !(LEN > 1.05 && rcFar()),
    n = on ? run.foes.filter((e) => !e.dead && (e.sd || 0) != 2 && (e.sd || 0) != sdTo).length : 0,
    k = on + "," + n + "," + sdTo;
  if (k == sdKey) return;
  sdKey = k;
  const b = $("sdp");
  b.hidden = !on;
  if (!on) return;
  b.className = "rnd" + (sdTo ? " far" : "");
  b.setAttribute("aria-label", (sdTo ? "Look at your side, " : "Look at the other side, ") + plural(n, "enemy").replace("enemys", "enemies"));
  $("sdn").textContent = n;
}
$("sdp").onclick = () => {
  if (mode != "aim" || !run?.sd) return;
  sdShow = 0;
  sdTurn(1 - sdTo);
  sdButton();
};
