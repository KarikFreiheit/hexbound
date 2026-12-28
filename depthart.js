/* Hexbound: how the fifteen enemies of depthdata.js, the swarm and the giants look. Loaded after foeart.js, before art.js.
   Each ART entry draws around 0,0 at about 16 units, like the ones in foeart.js, and is baked into a sprite by fxFoe. */
for (const [k, c] of Object.entries({
  bellows: "#c98a5a", anvil: "#8b94a8", wisp: "#a994ff", glassling: "#bfefff", cuckoo: "#d9a83a", toad: "#7fbf5a", gargoyle: "#c07a9a", nest: "#a08a5a", leech: "#d8486a", kite: "#7fc4ff",
  drummer: "#e08a4a", inkwell: "#5a5ab0", bookmark: "#d8485a", egg: "#e8dcc0", lich: "#b98aff", gshoulder: "#8d8496", ghand: "#8d8496", gjaw: "#8d8496", gheart: "#ff6b57", coil: "#e07a3c", mite: "#d9ccf0",
})) FOES[k].col = c;
const MITEC = ["#e8784a", "#cfeaf5", "#ff9a3c", "#b9a4ff", "#e8c05a", "#e0506a", "#bcd4ff", "#cfc8ff"],
  miteCol = (w) => MITEC[w] || MITEC[0];
Object.assign(ART, {
  // a leather bag with a brass nose, breathing hard
  bellows(e, c, P) {
    const f = Math.sin(P * 3) * 2.5;
    toes();
    el(0, 0, 15 + f * 0.6, 14 - f * 0.5, c("#8a4f2f"));
    for (const y of [-7, -1, 5]) ln("#5a2f1c", 2, -13 - f * 0.5, y, 0, y + 2.5, 13 + f * 0.5, y);
    box(c("#c98a5a"), -13, -16 + f * 0.5, 26, 6, 3);
    poly(c("#e0b04a"), -5, 7, 5, 7, 8, 17, -8, 17);
    el(0, 16.5, 7.5, 2.8, "#3a1a10");
    eye(0, -2, 3.2, 5);
    if (!MAD) brow(-7, 5);
  },
  anvil(e, c) {
    poly(c("#4a5268"), -10, 17, -6, 6, 6, 6, 10, 17);
    poly(c("#6d768c"), -20, -9, 15, -9, 15, 2, 8, 8, -8, 8, -13, 0);
    poly(c("#a9b2c6"), -20, -12, 15, -12, 15, -7, -17, -7);
    ln("#e9eefb", 1.6, -16, -11, 13, -11);
    eye(1, 0, 3, 5);
    brow(-4, 5);
  },
  wisp(e, c, P) {
    const f = Math.sin(P * 4) * 3;
    shine("#8f6bff", 0, 0, 25, 0.6);
    poly(c("#7a5fe0"), -11, 2, -8 + f, -14, -2, -9, 3 + f, -22, 7, -8, 12, 2, 6, 14, -5, 14);
    el(0, 3, 11.5, 11, c("#a994ff"));
    for (const s of [-1, 1]) {
      const a = P * 2 + (s > 0 ? 0 : Math.PI);
      el(Math.cos(a) * 17, 3 + Math.sin(a) * 6, 2.4, 2.4, "#ffe9a8");
    }
    eye(0, 2, 3.2, 4.4);
  },
  // cut glass, with one bright edge that bends
  glassling(e, c, P) {
    poly(c("#5fa9c6"), 0, -20, 14, -6, 10, 14, -10, 14, -14, -6);
    poly(c("#bfefff"), 0, -20, 4, -4, -10, 14, -14, -6);
    poly(c("#e8fbff"), 0, -20, 14, -6, 4, -4);
    const q = Math.sin(P * 2) * 3;
    ln("#ffffff", 2.2, -9 + q, 9, -2 + q, -2, 6 + q, 8);
    eye(0, 0, 3, 5);
  },
  cuckoo(e, c, P) {
    const f = Math.abs(Math.sin(P * 3)) * 4;
    for (const y of [16, 13, 10]) ln("#b9b2c8", 2, -6, y, 6, y - 1.5);
    box(c("#7d5230"), -13, -8 - f, 26, 18, 3);
    poly(c("#c05a35"), -17, -7 - f, 0, -21 - f, 17, -7 - f);
    el(0, 1 - f, 8.5, 8, "#2c1810");
    el(0, 1 - f, 7, 7, c("#f0cc6a"));
    eye(0, -1 - f, 2.6, 3.4);
    poly("#ff8a3c", -3, 3 - f, 3, 3 - f, 0, 9 - f);
  },
  toad(e, c, P) {
    const f = Math.sin(P * 3);
    for (const s of [-1, 1]) el(s * 13, 11, 6.5, 5, c("#4d8a3a"));
    el(0, 5, 16.5, 11 + f, c("#6fae4a"));
    el(0, 9, 11, 6.5, c("#d6ecA0".toLowerCase()));
    for (const s of [-1, 1]) {
      el(s * 8, -7, 5.6, 5.6, c("#6fae4a"));
      el(s * 8, -7, 3.8, LID ? 0.7 : 4, MAD ? "#ffd0d0" : "#ffe07a");
      if (!LID) el(s * 8, -7, 1.2, 3, DK);
    }
    // the spring in its back shows where spells go
    for (const y of [-1, -5]) ln("#eaffb0", 2.4, -4, y, 0, y - 4, 4, y);
    ln(DK, 1.8, -8, 5, 0, 7.5, 8, 5);
  },
  gargoyle(e, c, P) {
    const st = dpStone(e),
      A = st ? ["#5a5866", "#7d7a8a", "#9a97a8"] : ["#7a3a5a", "#c07a9a", "#e0a4be"],
      f = st ? 0 : Math.sin(P * 5) * 4;
    for (const s of [-1, 1]) poly(c(A[0]), s * 7, 0, s * 22, -13 + f, s * 20, 0 + f, s * 15, 3, s * 12, 9);
    el(0, 5, 11.5, 12, c(A[1]));
    el(0, -5, 9.5, 8.5, c(A[2]));
    for (const s of [-1, 1]) poly(c(A[0]), s * 3, -11, s * 9, -21, s * 9, -8);
    if (st) {
      for (const s of [-1, 1]) ln("#3a3844", 2, s * 2, -5, s * 6, -5);
      ln("#4a4856", 1.6, -6, 2, -1, 7, -4, 13);
      ln("#4a4856", 1.6, 5, 4, 8, 10);
    } else eye(0, -5, 2.8, 4);
  },
  nest(e, c, P) {
    el(0, 4, 17, 12.5, c("#6b5230"));
    for (let i = 0; i < 7; i++) ln(i % 2 ? c("#a08a5a") : c("#8a7044"), 2.4, -15 + i * 1.5, -1 + i * 2.2, 0, 3 + i * 2.2, 15 - i * 1.5, -2 + i * 2.2);
    el(0, -3, 12, 5.5, "#2a1c10");
    for (const [x, q] of [[-7, 0], [0, 2], [7, 4]]) {
      const y = -6 + Math.sin(P * 5 + q) * 2;
      el(x, y, 4, 4.4, c(miteCol(e.w)));
      for (const s of [-1, 1]) el(x + s * 1.5, y - 0.5, 1, LID ? 0.3 : 1.3, MAD ? "#c4102e" : DK);
    }
  },
  leech(e, c, P) {
    const f = Math.sin(P * 4) * 3;
    ln(c("#8c1f3a"), 11, 10 - f, 13, 9, 4, -2 + f, 3, -3, -6);
    ln(c("#d8486a"), 7, 10 - f, 12, 9, 4, -2 + f, 2, -3, -6);
    el(-3, -9, 9.5, 8.5, c("#d8486a"));
    el(-3, -4, 5.4, 4, "#3a0a18");
    for (const x of [-6, -3, 0]) poly("#fff", x - 1.4, -7, x + 1.4, -7, x, -4);
    eye(-3, -12, 2.6, 4);
  },
  kite(e, c, P) {
    const f = Math.sin(P * 3) * 3;
    ln("#e4efff", 1.6, 0, 11, f, 16, -f, 20);
    poly("#ffd45e", f - 4, 14, f + 4, 18, f + 4, 14, f - 4, 18);
    poly(c("#3f7fc4"), 0, -21, 16, -3, 0, 14, -16, -3);
    poly(c("#7fc4ff"), 0, -21, 0, 14, -16, -3);
    ln("#e4efff", 1.5, -15, -3, 15, -3);
    eye(0, -4, 3, 4.6);
  },
  drummer(e, c, P) {
    const f = Math.sin(P * 8) * 5;
    toes(7);
    el(0, -7, 9, 8.5, c("#e08a4a"));
    eye(0, -8, 2.8, 3.8);
    box(c("#a3472a"), -12, 0, 24, 14, 3);
    for (const x of [-8, 0, 8]) ln("#ffd45e", 1.6, x - 4, 1, x, 13, x + 4, 1);
    el(0, 0.5, 12.5, 4, c("#fff0d0"));
    for (const s of [-1, 1]) {
      ln("#f0dfba", 2.4, s * 17, -8 + f * s, s * 5, 0);
      el(s * 5, 0, 2.6, 2.4, "#fff");
    }
  },
  inkwell(e, c, P) {
    const f = Math.sin(P * 2.4) * 2;
    el(0, -15 + f, 7, 5, c("#3a3a86"));
    el(6, -19 + f, 4, 3.4, c("#3a3a86"));
    box(c("#c9a04a"), -7, -13, 14, 6, 2);
    poly(c("#23234e"), -8, -8, 8, -8, 15, 4, 13, 15, -13, 15, -15, 4);
    poly(c("#5a5ab0"), -7, -6, -2, -6, -6, 12, -11, 12, -12, 4);
    eye(0, 4, 3.4, 5, "#e8e0ff");
  },
  bookmark(e, c, P) {
    const f = Math.sin(P * 3) * 1.5;
    poly(c("#8c1f2e"), -8, -20, 11, -20, 11 + f, 18, 2, 11, -8 + f, 18);
    poly(c("#d8485a"), -11, -20, 8, -20, 8 + f, 17, -1.5, 10, -11 + f, 17);
    ln("#ffd45e", 1.6, -8, -16, 5, -16);
    ln("#ffd45e", 2, -2, -20, -2 - f, -26);
    eye(-1.5, -5, 3, 4.2);
    if (!MAD) brow(-10, 4.2);
  },
  egg(e, c, P) {
    const f = Math.sin(P * (e.gw ? 9 : 2)) * (e.gw ? 0.09 : 0.03);
    g.rotate(f);
    el(0, 1, 13.5, 17, c("#e8dcc0"));
    el(-4, -5, 5, 7, "#ffffff77", 0.4);
    for (const [x, y, r] of [[5, 6, 2.6], [-6, 9, 2], [7, -4, 1.8]]) el(x, y, r, r, c("#b98763"));
    if (!e.gw) return;
    ln("#3a2418", 2, -13, 0, -7, -5, -2, 1, 4, -5, 13, 0);
    for (const s of [-1, 1]) el(s * 4 + 1, 1, 2, LID ? 0.4 : 2.4, "#ff6b57");
  },
  lich(e, c, P) {
    const f = Math.sin(P * 2) * 1.5;
    poly(c("#3a2560"), -13, 17, -10, -4, 0, -20, 10, -4, 13, 17, 6, 13, 0, 18, -6, 13);
    el(0, -5, 8, 8, c("#efe6d2"));
    box(c("#efe6d2"), -4, 0, 8, 5, 1.5);
    for (const s of [-1, 1]) {
      el(s * 3.2, -5, 2.6, LID ? 0.6 : 2.9, "#1a1026");
      if (!LID) el(s * 3.2, -5, 1.2, 1.4, MAD ? "#ff4a63" : "#b98aff");
      poly(c("#ffd45e"), s * 9, -9, s * 8, -19, s * 2, -12);
    }
    poly(c("#ffd45e"), -3, -12, 0, -21, 3, -12);
    ln("#8a743c", 2.4, 14, -12 + f, 14, 16 + f);
    shine("#b98aff", 14, -14 + f, 11);
    el(14, -14 + f, 3.2, 3.2, "#efe0ff");
  },
  // one of the swarm. Every world has its own
  mite(e, c, P) {
    const w = e.w || 0,
      k = miteCol(w),
      f = Math.sin(P * 6) * 3;
    if (w == 3) poly(c(k), 0, -16, 5, -5, 16, 0, 5, 5, 0, 16, -5, 5, -16, 0, -5, -5);
    else if (w == 4) {
      for (let i = 0; i < 6; i++) el(Math.cos((i * TAU) / 6 + P) * 12, Math.sin((i * TAU) / 6 + P) * 12, 4, 4, c("#a87f28"));
      el(0, 0, 11, 11, c(k));
    } else if (w == 7) {
      box(c("#fff3d4"), -12, -13, 24, 26, 3);
      g.fillStyle = "#23234e";
      for (const y of [6, 10]) g.fillRect(-7, y, 14, 1.8);
    } else {
      if (w == 5 || w == 6) for (const s of [-1, 1]) poly(c(w == 5 ? "#7a1f35" : "#7f97c4"), s * 5, -2, s * 19, -10 + f, s * 14, 5);
      if (w == 2) poly(c("#ff5a2c"), -10, -2, -4 + f, -18, 2, -8, 8, -15, 11, 0);
      if (w == 1) for (const x of [-6, 0, 6]) poly(c("#7fc8e2"), x - 3, -5, x, -17, x + 3, -5);
      if (w == 0) poly(c("#7fbf5a"), 0, -6, -8 + f, -17, 3, -13);
      el(0, 3, 12, 11, c(k));
    }
    for (const s of [-1, 1]) {
      el(s * 4.6, 0, 3.6, 4.2, MAD ? "#ffd0d0" : "#fff");
      el(s * 4.6, 1.2, 2, 2.6, MAD ? "#c4102e" : DK);
    }
  },
  /* pieces of the giants */
  gshoulder(e, c) {
    poly(c("#4a4658"), -16, 8, -14, -8, -4, -16, 8, -15, 16, -4, 14, 11, 2, 16, -10, 15);
    poly(c("#8d8496"), -13, 4, -12, -8, -3, -14, 7, -13, 13, -4, 8, 4, -4, 7);
    poly(c("#b3abbd"), -10, -4, -3, -12, 6, -11, 1, -4);
    ln("#3a3646", 1.2, -9, 12, -4, 7, 1, 11, 9, 6);
    poly(c("#6d9a4a"), -13, -6, -4, -14, 3, -14, -2, -9, -7, -3);
  },
  ghand(e, c, P) {
    const f = Math.sin(P * 2) * 1.5;
    box(c("#4a4658"), -14, -9, 28, 22, 6);
    box(c("#8d8496"), -13, -10, 26, 18, 6);
    for (let i = 0; i < 4; i++) box(c(i % 2 ? "#9f97aa" : "#b3abbd"), -14 + i * 7.2, 0 + (i % 2) * f, 6.4, 15, 3);
    el(0, -4, 4.5, 4, "#2a2436");
    shine("#ffb52e", 0, -4, 9, 0.7);
    el(0, -4, 2, 2, "#ffd45e");
  },
  gjaw(e, c, P) {
    const f = 1.5 + Math.sin(P * 2.6) * 1.5;
    poly(c("#4a4658"), -16, -8, 16, -8, 14, 8, 7, 16, -7, 16, -14, 8);
    poly(c("#8d8496"), -15, -11, 15, -11, 14, -3, -14, -3);
    box("#1a0a10", -11, -3, 22, 9 + f, 3);
    shine("#ff7a2c", 0, 4, 11, 0.6);
    for (const x of [-8, -3, 3, 8]) {
      poly(c("#d9d2e2"), x - 2.4, -3, x + 2.4, -3, x, 1.6);
      poly(c("#d9d2e2"), x - 2.4, 7 + f, x + 2.4, 7 + f, x, 3 + f);
    }
  },
  gheart(e, c, P) {
    const b = 1 + Math.sin(P * 4) * 0.06,
      shut = dpShut(e);
    poly(c("#4a4658"), 0, -17, 14, -9, 15, 7, 0, 17, -15, 7, -14, -9);
    el(0, 0, 11, 11, "#1a0a10");
    if (!shut) shine("#ff5a4a", 0, 0, 22, 0.9);
    g.save();
    g.scale(b * 0.8, b * 0.8);
    poly(c(shut ? "#6a2a30" : "#ff6b57"), 0, 11, -10, 0, -9, -7, -4, -9, 0, -5, 4, -9, 9, -7, 10, 0);
    if (!shut) poly("#ffd0b0", -7, -2, -6, -6, -3, -7, -4, -3);
    g.restore();
    if (shut) for (const x of [-6, 0, 6]) ln(c("#8d8496"), 3, x, -12 + Math.abs(x) * 0.3, x, 12 - Math.abs(x) * 0.3);
  },
  coil(e, c, P) {
    const head = !e.gp || dpHead(e);
    el(0, 1, 16, 15.5, c("#7a2f1c"));
    el(0, -1, 14, 13, c("#e07a3c"));
    if (!head) {
      for (const [y, r] of [[-7, 7], [0, 9.5], [7, 7]]) ln(c("#ffc06a"), 2.2, -r, y, 0, y + 3.5, r, y);
      poly(c("#5a1f14"), -4, -13, 0, -21, 4, -13);
      return;
    }
    for (const s of [-1, 1]) {
      poly(c("#ffe9c0"), s * 6, -10, s * 15, -22, s * 12, -5);
      el(s * 5.5, -3, 4, LID ? 0.8 : 4, "#ffe07a");
      if (!LID) el(s * 5.5, -3, 1.3, 3.4, DK);
      ln("#5a1f14", 2.4, s * 11, -9, s * 2, -5.5);
    }
    poly("#2c0d0c", -9, 5, 9, 5, 5, 12 + Math.sin(P * 3), -5, 12 + Math.sin(P * 3));
    for (const x of [-6, 6]) poly("#fff", x - 2, 5, x + 2, 5, x, 10);
  },
});

/* ---------- The swarm: one stamped picture each, four poses for a world ---------- */
const miteSpr = {};
function miteArt(e) {
  const mad = e.n <= 1 ? 1 : 0,
    p = ((e.ph * 3) | 0) & 3,
    k = e.w + "," + mad + p;
  let q = miteSpr[k];
  if (!q) {
    q = miteSpr[k] = document.createElement("canvas");
    q.width = q.height = 72;
    const g0 = g,
      l = LID,
      m = MAD;
    g = q.getContext("2d");
    g.setTransform(1.5, 0, 0, 1.5, 36, 36);
    el(0, 14, 11, 4, "#00000055");
    el(0, 1, 15, 14, "#120a1c");
    LID = 0;
    MAD = mad;
    ART.mite({ w: e.w }, (c) => c, (p * TAU) / 4);
    g = g0;
    LID = l;
    MAD = m;
  }
  const z = e.r * 1.5 * Math.min(1, 0.3 + e.age * 3),
    b = calm || e.frz ? 0 : Math.sin(e.ph * 4) * 2;
  g.drawImage(q, e.x - z, e.y - z + b, z * 2, z * 2);
  if (e.frz) circ(e.x, e.y, e.r, "#8fdcff", 1.6);
}

/* ---------- Giants ---------- */
function partArt(e, kz) {
  const J = fxJig(e),
    hot = kz != null || T - J.ft < 0.07,
    z = (e.r / 16) * (kz ?? 1) * Math.min(1, 0.4 + e.age * 1.6);
  LID = (e.ph * 0.31) % 1 < 0.035;
  MAD = e.n <= 1;
  g.save();
  g.translate(e.x + J.x, e.y + J.y);
  g.scale(z * (1 + J.s), z * (1 - J.s));
  ART[e.k](e, (v) => (hot ? "#fff" : v), e.ph);
  g.restore();
  if (e.dead || kz != null || e.age < 0.35) return;
  if (e.k == "gheart" && !dpShut(e)) circ(e.x, e.y, e.r + 6 + Math.sin(T * 5) * 2, "#ffd45e", 2.6);
  if (e.mk) circ(e.x, e.y + e.r * 0.5, e.r * 0.9, CLASSES[e.mk].c, 2);
  lifeBar(e);
}
// the body the pieces belong to. It lies under everyone, and is drawn once and kept
function giantArt() {
  if (!run?.gk || mode == "home") return;
  const L = foes.filter((e) => e.gp && !e.dead);
  if (!L.length) return;
  if (run.gk == "wyrm") {
    // skin between neighbours that are both still there
    L.sort((a, b) => a.gp - b.gp);
    for (let i = 1; i < L.length; i++) {
      const a = L[i - 1],
        b = L[i];
      if (b.gp - a.gp > 1) continue;
      ln("#5a1f14", 34, a.x, a.y, b.x, b.y);
      ln("#a8502a", 24, a.x, a.y, b.x, b.y);
    }
    return;
  }
  const h = L.find((e) => e.k == "gheart") || L[0],
    [, dx, dy] = DP_BODY.colossus[h.gp - 1],
    x = h.x - dx,
    y = h.y - dy;
  if (y < cam - 260 || y > cam + H + 260) return;
  const q = fxSpr("colossus", 420, 300, (c) => {
    const P = (f, ...p) => {
      c.fillStyle = f;
      c.beginPath();
      for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
      c.fill();
    };
    P("#120a1ccc", 8, 120, 60, 60, 150, 28, 270, 28, 360, 60, 412, 120, 408, 250, 340, 262, 318, 170, 300, 262, 210, 290, 120, 262, 102, 170, 80, 262, 12, 250);
    P("#3a3646", 18, 124, 66, 70, 152, 38, 268, 38, 354, 70, 402, 124, 396, 236, 346, 240, 320, 150, 294, 250, 210, 276, 126, 250, 100, 150, 74, 240, 24, 236);
    P("#575164", 70, 80, 152, 48, 268, 48, 350, 80, 300, 128, 210, 140, 120, 128);
    P("#4a4558", 130, 150, 290, 150, 270, 236, 210, 258, 150, 236);
    c.strokeStyle = "#2a2636";
    c.lineWidth = 3;
    for (const p of [[92, 92, 128, 112, 118, 142], [330, 96, 300, 118, 306, 146], [170, 238, 196, 214, 188, 190], [262, 232, 240, 210]]) {
      c.beginPath();
      for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
      c.stroke();
    }
    for (const p of [[150, 50, 176, 38, 214, 46, 180, 62], [326, 82, 352, 82, 372, 104, 340, 100]]) P("#5a7a44", ...p);
  });
  g.drawImage(q, x - 210, y - 150);
}
// rings of the new helpers
function dpRing(e) {
  if (e.k == "bellows") {
    circ(e.x, e.y, LODE_R, "#ffb58a55", 2, [3, 8]);
    const q = (T * 0.5) % 1;
    g.globalAlpha = 0.55 * Math.min(1, (1 - q) * 4);
    for (let i = 0; i < 6; i++) {
      const a = (i * TAU) / 6 + 0.4,
        d = e.r + 12 + q * (LODE_R - e.r - 18),
        c = Math.cos(a),
        s = Math.sin(a),
        x = e.x + c * d,
        y = e.y + s * d;
      ln("#ffd9c0", 2.4, x - c * 6 - s * 5, y - s * 6 + c * 5, x, y, x - c * 6 + s * 5, y - s * 6 - c * 5);
    }
    g.globalAlpha = 1;
  }
  if (e.k == "inkwell") glow("#23234e", e.x, e.y, DP_INK * 1.25, 0.85);
}
