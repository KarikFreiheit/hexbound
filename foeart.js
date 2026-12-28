/* Hexbound: how enemies and bosses look. Rules for them are in foes.js. */
const foeCol = (e) =>
  ({
    grunt: THEME[e.w].grunt,
    shell: e.w == 4 ? "#d9a83a" : "#6fbf73",
    boomer: "#ffb52e",
    splitter: "#b6e04a",
    runner: "#ff8fc0",
    ghost: "#d9ccff",
    brute: ["#b98763", "#dcecf5", "#a5553a", "#8f78c8", "#b98763", "#8d8496", "#7f97c4", "#7d5638"][e.w],
    warder: "#c79bff",
    spitter: e.w == 2 ? "#e8884a" : "#4fb8a0",
    caller: "#e05a9c",
    thief: "#7fc25a",
    sprout: "#8fe05a",
    buckler: "#8fc4ee",
    gulper: "#ff7a3c",
    twin: "#8fa4ff",
    skulker: "#6a55a8",
    rider: "#ffd45e",
    mender: "#7dff8a",
    image: "#ffe9a8",
    sparker: WDC,
    lode: "#8f9cc8",
    scribe: "#8f86d8",
    cutout: "#f0dfba",
    boss: ["#9a6a3f", "#a9e6fa", "#ff7a2c", "#ffe9a8", "#ffd45e", "#ff5a6e", WDC, "#f0dfba"][e.w],
  })[e.k] || (e.k == "mite" ? miteCol(e.w) : FOES[e.k].col);
const DK = "#1a1026";
let LID = 0, // eyes shut this frame
  MAD = 0; // about to strike
const eye = (x, y, s, d, c = "#fff") => {
  for (const i of [-1, 1]) {
    if (LID) {
      ln(DK, 1.8, x + i * d - s * 0.8, y, x + i * d + s * 0.8, y);
      continue;
    }
    el(x + i * d, y, s, s * 1.15, MAD ? "#ffd0d0" : c);
    el(x + i * d, y + s * 0.35, s * 0.5, s * 0.6, MAD ? "#c4102e" : DK);
  }
  if (MAD) brow(y - s - 1, d);
};
const brow = (y, d, s = 3) => {
  for (const i of [-1, 1]) ln(DK, 2.2, i * (d + s), y - 2, i * (d - s), y + 1);
};
const shine = (c, x, y, r, a) => {
  g.globalCompositeOperation = "lighter";
  glow(c, x, y, r, a);
  g.globalCompositeOperation = "source-over";
};
const toes = (d = 6, p = 0) => {
  el(-d, 14 + Math.max(0, p), 4, 3, DK);
  el(d, 14 + Math.max(0, -p), 4, 3, DK);
};
const arc = (x, y, r, a, b, c, w) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.lineCap = "round";
  g.beginPath();
  g.arc(x, y, r, a, b);
  g.stroke();
};

/* Each draws around 0,0 at about 16 units tall and wide. c() turns white when hit and pale when chilled; P is its private clock. */
const ART = {
  grunt(e, c, P) {
    if (e.w != 3 && e.w != 4) toes(6, Math.sin(P * 6));
    if (e.w == 0) {
      poly(c("#e8784a"), -12, 14, -13, 2, -7, -8, 7, -8, 13, 2, 12, 14);
      el(0, 3, 13, 12, c("#e8784a"));
      const f = Math.sin(P * 3) * 2;
      poly(c("#7fbf5a"), 0, -8, -9 + f, -19, -2, -15);
      poly(c("#5a9a45"), 0, -8, 9 + f, -20, 3, -14);
    } else if (e.w == 1) {
      el(0, 4, 13, 12, c("#cfeaf5"));
      for (const i of [-8, 0, 8]) poly(c("#7fc8e2"), i - 4, -5, i, -19 + Math.abs(i) * 0.5, i + 4, -5);
      ln("#e98a4a", 3, 0, 6, 0, 10);
    } else if (e.w == 2) {
      const f = Math.sin(P * 9) * 2;
      el(0, 4, 13, 12, c("#e0533a"));
      poly(c("#ffb52e"), -9, -5, -6 + f, -17, -1, -10, 2 - f, -22, 5, -10, 10 + f, -16, 9, -4);
      el(0, 9, 6, 3, "#ffd45e");
    } else if (e.w == 4) {
      for (let i = 0; i < 8; i++) {
        const a = (i * TAU) / 8 + P;
        el(Math.cos(a) * 13, 2 + Math.sin(a) * 13, 3.4, 3.4, c("#a87f28"));
      }
      el(0, 2, 12, 12, c("#d9a83a"));
      el(0, 2, 8.6, 8.6, c("#f0cc6a"));
      ln("#8a6a1c", 2.4, 0, -10, 0, -18);
      el(0, -19, 2.6, 2.6, "#ff6b57");
    } else if (e.w == 5) {
      const f = Math.sin(P * 10) * 5;
      for (const s of [-1, 1]) poly(c("#7a1f35"), s * 6, -2, s * 22, -10 + f, s * 19, 2 + f, s * 13, 3, s * 8, 8);
      el(0, 3, 10.5, 11, c("#b0384f"));
      for (const s of [-1, 1]) poly(c("#b0384f"), s * 3, -5, s * 9, -16, s * 10, -2);
      for (const s of [-1, 1]) poly("#fff", s * 3.6, 8, s * 2.4, 13, s * 1, 8);
    } else if (e.w > 5) wdGrunt(e, c, P);
    else {
      shine("#8f78e8", 0, 0, 24, 0.5);
      poly(c("#8f78e8"), 0, -19, 5, -6, 17, -5, 8, 4, 12, 17, 0, 10, -12, 17, -8, 4, -17, -5, -5, -6);
    }
    eye(0, 1, 3.4, 5);
    if (!MAD) brow(-4, 5);
  },
  shell(e, c) {
    const m = e.w == 4,
      A = m ? ["#c9a04a", "#8a6a1c", "#f0cc6a"] : ["#8fd493", "#3f8a55", "#62b573"];
    for (const s of [-1, 1]) el(s * 11, 12, 5, 4, c(A[0]));
    el(0, -3, 16, 14, c(A[1]));
    for (const q of [[0, -8, 6], [-9, -1, 4], [9, -1, 4]]) el(q[0], q[1], q[2], q[2] * 0.85, c(A[2]));
    if (m) for (const s of [-1, 1]) el(s * 5, -8, 1.3, 1.3, A[1]);
    el(0, 1, 7.5, 6, c(A[0]));
    eye(0, 0, 2.8, 3.6);
    poly(c("#d9c58a"), -16, 5, 16, 5, 13, 15, 0, 20, -13, 15);
    ln("#fff6d0", 2, -14, 6.5, 14, 6.5);
    ln("#8a7440", 2, 0, 7, 0, 17);
  },
  boomer(e, c) {
    const f = 1 + Math.sin(T * (MAD ? 18 : 6)) * (MAD ? 0.07 : 0.03);
    toes();
    el(0, 1, 14 * f, 14 * f, c("#3a2c44"));
    if (MAD) shine("#ff4a63", 0, 1, 20, 0.7);
    el(-5, -6, 4, 3, "#ffffff44", -0.6);
    ln("#c9b28a", 3, 4, -12, 8, -18);
    shine("#ff9a3c", 9, -20, 11 + Math.sin(T * 22) * 3);
    el(9, -20, 2.4, 2.4, "#fff");
    eye(0, 1, 3.8, 5, "#ffb52e");
    if (!MAD) brow(-4, 5);
  },
  splitter(e, c, P) {
    const w = 1 + Math.sin(P * 4) * 0.08;
    el(0, 4, 15 * w, 12 / w, c("#7fae26"));
    el(0, 2, 13 * w, 10 / w, c("#b6e04a"));
    el(-6, -3, 3.4, 2.2, "#ffffffaa", -0.5);
    if (!e.small) {
      // the seam it will split along
      g.setLineDash([2.5, 3]);
      ln("#6d9a1c", 2, 0, -8, 0, 14);
      g.setLineDash([]);
    }
    eye(0, 2, 3.4, 5.5);
  },
  runner(e, c, P) {
    const m = e.w == 4,
      a = c(m ? "#e0b04a" : e.w == 1 ? "#f3e6f0" : "#ff8fc0"),
      d = m ? "#8a6a1c" : "#c44a80",
      f = Math.sin(P * 5) * 2;
    for (const s of [-1, 1]) ln(DK, 3.4, s * 5, 8, s * 7 + Math.sin(P * 12) * 4 * s, 16);
    poly(a, -10, 10, -8, -6, 0, -10, 8, -6, 10, 10);
    for (const s of [-1, 1]) {
      poly(a, s * 8, -5, s * 14 + f, -22, s * 2, -9);
      poly(d, s * 8, -8, s * 12 + f, -18, s * 5, -10);
    }
    if (m) {
      const k = Math.abs(Math.cos(T * 4)) * 5;
      ln("#f0cc6a", 2.4, 10, 3, 15, 3);
      el(16, 3 - k, 2.6, 2.6, "#f0cc6a");
      el(16, 3 + k, 2.6, 2.6, "#f0cc6a");
    }
    eye(0, -1, 3.2, 4.4);
    el(0, 5, 2, 1.5, DK);
  },
  ghost(e, c, P) {
    g.fillStyle = c("#d9ccff");
    g.beginPath();
    g.moveTo(-12, 14);
    g.lineTo(-12, -4);
    g.arc(0, -4, 12, Math.PI, 0);
    g.lineTo(12, 14);
    for (let i = 0; i < 4; i++)
      g.quadraticCurveTo(12 - i * 6 - 1.5, 8 + Math.sin(P * 5 + i) * 2, 12 - (i + 1) * 6, 14);
    g.fill();
    for (const s of [-1, 1]) el(s * 4.5, -3, 2.6, LID ? 0.8 : 4, MAD ? "#c4102e" : DK);
    el(0, 5, 2.4, MAD ? 4.6 : 3, DK);
  },
  brute(e, c, P) {
    const n = e.w,
      a = c(foeCol(e)),
      arm = Math.sin(P * 2) * 1.5;
    toes(8);
    if (n == 5) for (const s of [-1, 1]) poly(c("#5f5768"), s * 8, -4, s * 24, -15, s * 22, 0, s * 17, 2, s * 10, 8);
    for (const s of [-1, 1]) el(s * 14, 4 + arm * s, 5, 8, a);
    el(0, 2, 14, 13, a);
    if (n == 1) {
      for (let i = 0; i < 7; i++) poly(a, -14 + i * 4, 10, -12 + i * 4, 17, -10 + i * 4, 10);
      el(0, 1, 9, 8, c("#6fa8cc"));
      for (const s of [-1, 1]) poly(c("#3f7ea6"), s * 8, -8, s * 18, -19, s * 13, -4);
    } else {
      for (const s of [-1, 1]) poly(c(n == 5 ? "#5f5768" : "#e8dcc4"), s * 10, -6, s * 19, -16, s * 6, -11);
      el(0, 8, 8, 5, "#ffffff33");
      if (n == 2) for (const q of [[-9, 6, -5, 12], [9, 2, 6, 10], [-3, -10, 2, -6]]) ln("#ffb52e", 2, ...q);
      if (n == 5) for (const q of [[-10, 2, -7, 9], [8, -4, 11, 3]]) ln("#4a4353", 1.6, ...q);
    }
    for (const s of [-1, 1]) poly("#fff", s * 5, 7, s * 3.6, 13, s * 2, 7);
    eye(0, -1, 2.9, 4.6);
    if (!MAD) brow(-5, 4.6);
  },
  warder(e, c, P) {
    poly(c("#5b3a8c"), -12, 16, -9, -4, 0, -20, 9, -4, 12, 16);
    ln("#8a5fd0", 2, -11, 13, 11, 13);
    el(0, -3, 6.5, 7, DK);
    for (const s of [-1, 1]) el(s * 2.8, -3, 1.7, LID ? 0.6 : 2.4, MAD ? "#ff6b7f" : "#e8d4ff");
    ln("#c9b28a", 2.6, 14, -12, 14, 16);
    shine("#c79bff", 14, -14, 13 + Math.sin(P * 3) * 3);
    el(14, -14, 4, 4, c("#e8d4ff"));
  },
  caller(e, c, P) {
    const f = Math.sin(P * 3) * 2;
    poly(c("#a83a72"), -12, 16, -8, -6, 8, -6, 12, 16);
    el(0, -6, 9, 9, c("#e05a9c"));
    poly(c("#a83a72"), -10, -9, 0, -23, 10, -9);
    eye(0, -5, 3, 3.8);
    el(0, 1, 2.6, 2, DK);
    ln("#e8dcc4", 3, 11, 5, 18, -7 + f);
    poly("#ffd45e", 13, -7 + f, 25, -15 + f, 25, 0 + f);
    if ((T * 2 + P) % 2 < 0.7) for (const q of [5, 9]) arc(24, -7 + f, q, -0.7, 0.7, "#ffd45e", 1.6);
  },
  spitter(e, c, P) {
    const m = e.w == 2,
      a = c(foeCol(e)),
      z = Math.sin(P * 4);
    toes();
    el(0, 3, 12, 13, a);
    for (const s of [-1, 1]) {
      ln(a, 4, s * 7, -6, s * 11, -14 + z * s);
      el(s * 11, -15 + z * s, 4, LID ? 1 : 4, "#fff");
      el(s * 11, -14.4 + z * s, 2, LID ? 0.5 : 2.4, DK);
    }
    el(0, 4, 7 + z, 7, c(m ? "#7a3218" : "#2c7d6c"));
    shine(m ? "#ffb52e" : "#9be15d", 0, 4, 11 + z * 2, 0.8);
    el(0, 4, 3.6, 4.2, m ? "#ffd45e" : "#c8ff8a");
  },
  thief(e, c, P) {
    const j = Math.sin(P * 14) * 4;
    ln(DK, 3.4, -4, 8, -6 + j, 16);
    ln(DK, 3.4, 4, 8, 6 - j, 16);
    shine("#ffd45e", 9, -4, 24, 0.7);
    el(9, -3, 13, 13, c("#c98a2a"));
    poly(c("#c98a2a"), 2, -14, 16, -14, 13, -21, 5, -21);
    ln("#ffe07a", 2.4, 3, -14, 15, -14);
    el(9, -5, 4.6, 5.2, "#5ff5e0");
    poly("#fff", 7, -8, 10, -9, 8, -4);
    el(-4, 3, 9, 9, c("#7fc25a"));
    poly(c("#7fc25a"), -11, 1, -23, -6 + j * 0.4, -11, 7);
    eye(-4, 2, 2.8, 3.4);
    arc(-4, 6, 3, 0.2, 2.9, DK, 1.6);
  },
  sprout(e, c, P) {
    const q = e.gw || 0,
      f = Math.sin(P * 2.4) * 2;
    if (q > 2) for (const s of [-1, 1]) ln(c("#7a5a34"), 3.4, s * 8, 5, s * 17, -1 + f * s, s * 20, -8);
    if (q > 1) for (const s of [-1, 0, 1]) poly(c("#7a5a34"), s * 9 - 3, 10, s * 11, 18, s * 9 + 3, 10);
    else toes(5);
    el(0, 6, 11, 9.5, c(q > 1 ? "#9a7244" : "#d9b47a"));
    // two leaves, then a bush, then a crown of thorns
    for (const s of [-1, 1]) {
      poly(c("#6cbf3f"), 0, -2, s * 6 + f, -15, s * 17 + f, -13, s * 10, -5);
      ln("#4a8f2c", 1.4, 0, -3, s * 11 + f, -11);
    }
    if (q > 0) for (const x of [-8, 0, 8]) el(x + f * 0.5, -7 - (x ? 0 : 4), 6.5, 6, c("#8fe05a"));
    if (q > 2) for (const x of [-9, 0, 9]) poly("#fff3c9", x - 3 + f, -12, x + f, -24, x + 3 + f, -12);
    eye(0, 5, 2.9, 4.2);
  },
  buckler(e, c, P) {
    const s = e.gs == 2 ? -1 : 1;
    toes(5);
    el(-s * 3, 4, 10, 11, c("#4a6fa8"));
    poly(c("#6f96cc"), -s * 3 - 9, -1, -s * 3, -17, -s * 3 + 9, -1);
    el(-s * 3, 3, 6.5, 6, "#e8c8a8");
    eye(-s * 3, 2, 2.6, 3.2);
    ln(c("#e8c8a8"), 4, s * 4, 5, s * 13, 4); // the arm that holds the shield
  },
  gulper(e, c, P) {
    const F = e.full,
      o = F ? 0.35 : 1 + Math.sin(P * 3) * 0.12;
    toes(8);
    el(0, 1, 16, 15, c("#8a3a2a"));
    for (const s of [-1, 1]) box(c("#5a5560"), s * 15 - 3, -5, 6, 11, 2);
    if (F) {
      for (const s of [-1, 1]) el(s * 11, 6, 7.5, 6.5, c("#c05a3a"));
      shine(COL[F.k] || "#ffb52e", 0, 5, 24, 1);
    }
    el(0, 6, 11, 8.6 * o, "#24080a");
    if (!F) {
      shine("#ff7a2c", 0, 8, 14, 0.8);
      el(0, 10, 6, 3, "#ffb52e");
    } else el(0, 6, 5, 2.4, COL[F.k] || "#ffb52e");
    for (const x of [-7, -2.4, 2.4, 7]) poly("#fff3dc", x - 2.2, 6 - 8 * o, x, 6 - 3.4 * o, x + 2.2, 6 - 8 * o);
    eye(0, -7, 3, 5, "#ffe07a");
  },
  twin(e, c, P) {
    const s = e.id < (e.pr || 0) ? -1 : 1,
      a = c(s < 0 ? "#6f86ff" : "#ff9ad8");
    // half a moon each; together they make a whole one
    shine(s < 0 ? "#6f86ff" : "#ff9ad8", 0, 0, 25, 0.5);
    g.save();
    g.rotate(Math.sin(P * 2) * 0.12);
    g.fillStyle = a;
    g.beginPath();
    g.arc(-s * 5, 0, 17, s < 0 ? -Math.PI / 2 : Math.PI / 2, s < 0 ? Math.PI / 2 : (Math.PI * 3) / 2);
    g.closePath();
    g.fill();
    g.restore();
    ln("#ffffffaa", 2, -s * 5, -14, -s * 5, 14);
    eye(0, 0, 2.6, 3.4);
    arc(0, 6, 3, 0.3, 2.8, DK, 1.6);
  },
  skulker(e, c, P) {
    const f = Math.sin(P * 3) * 1.5;
    poly(c("#3a2c66"), -14, 16, -12, 0, -5, -13 + f, 4, -19 + f, 9, -9, 13, 3, 14, 16, 7, 12, 0, 17, -7, 12);
    el(0, -1, 8, 7.5, "#120a1c");
    for (const s of [-1, 1]) el(s * 3.2, -1, 2.3, LID ? 0.6 : 2, MAD ? "#ff4a63" : "#c8ff5a");
    poly("#d8d4e8", 10, 8, 21, 1 + f, 13, 12);
  },
  rider(e, c, P) {
    if (e.ride == null) {
      for (let i = 0; i < 6; i++) {
        const a = (i * TAU) / 6 + T * 2;
        el(Math.cos(a) * 13, 17 + Math.sin(a) * 3.4, 3.4, 2.6, "#8a6a1c");
      }
      el(0, 17, 13, 4, "#d9a83a");
    }
    for (const s of [-1, 1]) ln(DK, 3.4, s * 3, 7, s * 7, 14);
    el(0, 3, 8.5, 9, c("#b0503a"));
    el(0, -7, 8.5, 8, c("#e8c8a0"));
    poly(c("#6b4a2c"), -9, -9, -6, -17, 6, -17, 9, -9);
    for (const s of [-1, 1]) {
      el(s * 4, -8, 4, 4, "#ffd45e");
      el(s * 4, -8, 2.6, LID ? 0.5 : 2.6, MAD ? "#c4102e" : "#2a4a6a");
    }
    const f = Math.sin(P * 6) * 3;
    poly(c("#ff6b57"), -5, -1, -17, -4 + f, -20, 2 + f, -5, 4);
    ln(c("#e8c8a0"), 3, 7, 2, 14, -5 + f);
  },
  mender(e, c, P) {
    const f = Math.sin(P * 3) * 1.5;
    poly(c("#e8e0d0"), -12, 16, -8, -5, 8, -5, 12, 16);
    box(c("#c4303e"), -2, 4, 4, 11, 1);
    box(c("#c4303e"), -5.5, 7.5, 11, 4, 1);
    el(0, -8, 8.5, 8, c("#d8b8a0"));
    poly(c("#e8e0d0"), -10, -8, -7, -19, 7, -19, 10, -8);
    eye(0, -6, 2.6, 3.4);
    ln("#c9b28a", 2.6, 14, 14, 14, -6);
    shine("#7dff8a", 14, -12 + f, 16);
    poly("#7dff8a", 14, -5 + f, 9, -12 + f, 11, -16 + f, 14, -13 + f, 17, -16 + f, 19, -12 + f);
  },
  image: (e, c, P) => ART.boss(e, c, P),
  boss(e, c, P) {
    const n = e.w,
      hurtEyes = e.p2 ? "#ff4a3a" : null;
    if (n == 0) {
      const f = Math.sin(P * 1.6) * 1.5;
      for (const s of [-1, 1]) {
        ln(c("#6b4528"), 5, s * 9, 4, s * 17, -3 + f, s * 20, -12 + f);
        ln(c("#6b4528"), 2.6, s * 18, -6 + f, s * 24, -9 + f);
        for (const i of [0, 1]) ln(c("#5a3a20"), 4, s * (6 + i * 6), 13, s * (10 + i * 7), 18);
        el(s * 20, -14 + f, 5, 4, c("#c05a35"));
      }
      poly(c("#7d5230"), -13, 16, -10, -12, 10, -12, 13, 16);
      for (const q of [-7, 7]) ln("#5a3a20", 1.4, q, -10, q * 1.2, 14);
      el(-9, -15, 8, 6, c("#c05a35"));
      el(8, -16, 9, 7, c("#e07a3c"));
      el(0, -20, 9, 7, c("#ff9a4a"));
      for (const q of [[-10, -17], [3, -22], [10, -14]]) el(q[0], q[1], 1.6, 1.4, "#ffd45e");
      for (const s of [-1, 1]) {
        el(s * 4.6, -3, 3.4, 3.8, "#2c1810");
        el(s * 4.6, -3, 2, LID ? 0.4 : 2.4, hurtEyes || "#ffd45e");
      }
      poly("#2c1810", -6, 5, 6, 5, 4, 11, 0, 9, -4, 11);
      brow(-8, 4.6);
    }
    if (n == 1) {
      const f = Math.sin(P * 1.8);
      poly(c("#cfeffa"), -16 - f, 17, -7, -3, 7, -3, 16 + f, 17);
      for (const x of [-9, 0, 9]) poly(c("#8fd4ea"), x - 3.4, 17, x * 0.45, 0, x + 3.4, 17);
      for (const s of [-1, 1]) poly(c("#a9e0f2"), s * 6, -4, s * 15, -10, s * 11, 1);
      el(0, -8, 7, 7.5, c("#eaf8fd"));
      for (const [a, h] of [[-9, -20], [-4, -25], [0, -30], [4, -25], [9, -20]])
        poly(c("#7fdcff"), a * 0.75 - 2.2, -12, a, h, a * 0.75 + 2.2, -12);
      for (const s of [-1, 1]) el(s * 2.8, -8, 1.8, LID ? 0.4 : 2.3, hurtEyes || "#1f6f96");
      ln("#1f6f96", 1.2, -2, -3.6, 2, -3.6);
      ln(c("#8fd4ea"), 2.4, 15, -8, 15, 14);
      shine("#8fe3ff", 15, -10 + f, 10);
      poly(c("#eaf8fd"), 15, -18 + f, 19, -10 + f, 15, -4 + f, 11, -10 + f);
    }
    if (n == 2) {
      const f = Math.sin(P * 2);
      for (const s of [-1, 1]) {
        el(s * 15, 3 + f * s, 6, 8, c("#5a5560"));
        box(c("#4a4550"), s * 7 - 4, 13, 8, 6, 2);
      }
      box(c("#6f6a78"), -13, -6, 26, 22, 6);
      for (const q of [[-10, -3], [10, -3], [-10, 13], [10, 13]]) el(q[0], q[1], 1.2, 1.2, "#3a3540");
      el(0, 5, 7, 7, "#2c0d0c");
      shine("#ff7a2c", 0, 5, (e.p2 ? 21 : 15) + Math.sin(T * 6) * 2);
      el(0, 5, 4.4, 4.4, e.p2 ? "#fff0a8" : "#ffd45e");
      for (const x of [-3, 0, 3]) ln("#2c0d0c", 1.2, x, -1, x, 11);
      box(c("#837d8c"), -8, -18, 16, 12, 4);
      box("#2c0d0c", -6, -14.5, 12, 4.4, 1.5);
      for (const s of [-1, 1]) el(s * 3.4, -12.3, 1.9, LID ? 0.4 : 1.6, hurtEyes || "#ffb52e");
      for (const s of [-1, 1]) poly(c("#4a4550"), s * 7, -16, s * 13, -25, s * 4, -18);
      ln("#4a2c20", 3.4, 20, 14 + f, 20, -10 + f);
      box(c("#9a94a5"), 13, -19 + f, 14, 10, 2);
      box("#ffffff44", 14, -18 + f, 12, 2, 1);
    }
    if (n == 3) {
      const fake = e.k == "image";
      shine("#8f6bff", 0, 0, 34, 0.7);
      g.rotate(T * 0.25);
      poly(c("#ffe9a8"), 0, -24, 5, -7, 22, -10, 9, 2, 15, 20, 0, 10, -15, 20, -9, 2, -22, -10, -5, -7);
      g.rotate(-T * 0.25);
      el(0, 0, 9.5, 9.5, DK);
      circ(0, 0, 9.5, c("#ffd45e"), 1.6);
      if (fake) arc(0, -1, 5, 0.4, 2.75, "#c79bff", 1.8);
      else {
        el(Math.cos(aim + Math.PI) * -2, 1, 5, LID ? 0.6 : 5.4, hurtEyes || "#c79bff");
        el(Math.cos(aim + Math.PI) * -2, 1.6, 1.8, LID ? 0.3 : 3.6, DK);
      }
    }
    if (n == 4) {
      for (const s of [-1, 1]) ln(c("#8a743c"), 4, s * 8, 15, s * 11, 21);
      for (let i = 0; i < 12; i++) {
        const a = (i * TAU) / 12 + T * (e.p2 ? 0.9 : 0.3);
        box(c("#a87f28"), Math.cos(a) * 18 - 3, Math.sin(a) * 18 - 3, 6, 6, 2);
      }
      el(0, 0, 17, 17, c("#d9a83a"));
      el(0, 0, 13.4, 13.4, c("#fff4d6"));
      for (let i = 0; i < 12; i++) {
        const a = (i * TAU) / 12;
        el(Math.cos(a) * 11, Math.sin(a) * 11, 1, 1, "#5a4b27");
      }
      for (const s of [-1, 1]) el(s * 4.4, -2, 2.6, LID ? 0.5 : 3.2, hurtEyes || DK);
      ln(DK, 1.8, -4, 6, 0, 4.6, 4, 6);
      const a = clockHand();
      ln("#d3122f", 2.6, 0, 0, Math.cos(a) * 19, Math.sin(a) * 19);
      poly("#d3122f", Math.cos(a) * 25, Math.sin(a) * 25, Math.cos(a + 0.2) * 18, Math.sin(a + 0.2) * 18, Math.cos(a - 0.2) * 18, Math.sin(a - 0.2) * 18);
      el(0, 0, 2.2, 2.2, "#5a4b27");
    }
    if (n > 5) wdBossArt(e, c, P, hurtEyes);
    if (n == 5) {
      const f = Math.sin(T * 3) * 3;
      for (const s of [-1, 1])
        poly(c("#4a0f20"), s * 10, -6, s * 34, -18 + f, s * 30, -4 + f, s * 35, 6 + f, s * 24, 5, s * 20, 13, s * 11, 9);
      shine("#ff5a6e", 0, 0, e.p2 ? 40 : 30);
      el(0, 0, 16, 16, c("#5a1226"));
      // the lit half: that is the side to hit
      const a = e.ws ?? 1.57;
      g.fillStyle = c("#ff6b7c");
      g.beginPath();
      g.arc(0, 0, 16, a - Math.PI / 2, a + Math.PI / 2);
      g.quadraticCurveTo(Math.cos(a) * -5, Math.sin(a) * -5, Math.cos(a - Math.PI / 2) * 16, Math.sin(a - Math.PI / 2) * 16);
      g.fill();
      el(-6, -8, 3, 2.2, "#00000030");
      el(7, 9, 2.6, 2, "#00000030");
      el(0, 0, 8.4, LID ? 1 : 6.6, "#fff");
      if (!LID) el(Math.cos(aim) * 2, 1, 3.6, 4.8, e.p2 ? "#c4102e" : DK);
      for (const s of [-1, 1]) ln("#6e0f22", 2.6, s * 10, -9, s * 2, -6);
    }
  },
};
// kz is only given for a body in its last moments: 1 fresh, 0 gone. fxJig (fx.js) shakes and squashes it when hit
function foe(e, kz) {
  if (e.age < 0) return;
  if (e.sw) return miteArt(e);
  if (e.gp && !FX.bake) return partArt(e, kz);
  if (e.chk != null && kz == null && !FX.bake && rcChick(e)) return;
  const A = cl(e.age / 0.35, 0, 1),
    r = e.r,
    k = e.k,
    big = k == "boss" || k == "image",
    go = e.go != null,
    P = e.frz ? 1 : e.ph,
    J = fxJig(e),
    hot = FX.bake ? FX.bake > 1 : kz != null ? !big || J.ft == T : T - J.ft < 0.07,
    soon = !big && k != "thief" && e.n <= 1 && kz == null,
    base = foeCol(e),
    b = FX.bake || e.frz || k == "rider" ? 0 : Math.abs(Math.sin(P * (go ? 14 : 3))) * (go ? 6 : 2),
    c = (v) => (hot ? "#fff" : e.vu?.cold || e.ch ? "#a8dcf0" : v);
  LID = FX.bake ? e.lid : !e.frz && !go && (P * 0.31 + (e.id || 0) * 0.37) % 1 < 0.035;
  MAD = FX.bake ? e.mad : soon && !e.frz;
  if (FX.bake) return (ART[k] || ART.grunt)(e, c, P);
  if (e.age < 0.6) {
    shine(base, e.x, e.y, r * 3.4 * (1 - e.age), 0.8);
    g.globalCompositeOperation = "lighter";
    circ(e.x, e.y, r * 2.2 * (1 - e.age * 0.8), base, 3);
    g.globalCompositeOperation = "source-over";
  }
  if (e.lost && kz == null) {
    // the fallen twin waits here
    g.setLineDash([4, 5]);
    ln("#c9a4ff", 2, e.x, e.y, e.lost.x, e.lost.y);
    circ(e.lost.x, e.lost.y, 14, "#c9a4ff", 2);
    g.setLineDash([]);
  }
  if (kz == null) el(e.x, e.y + r * 0.88, r * 0.95, r * 0.32, "#00000055");
  if (MAD) {
    const q = 0.5 + 0.5 * Math.sin(T * 8);
    g.globalAlpha = 0.35 + 0.4 * q;
    g.strokeStyle = "#ff4a63";
    g.lineWidth = 3;
    g.beginPath();
    g.ellipse(e.x, e.y + r * 0.8, r * (1.1 + q * 0.2), r * (0.45 + q * 0.08), 0, 0, TAU);
    g.stroke();
    g.globalAlpha = 1;
  }
  if (e.mk) circ(e.x, e.y + r * 0.7, r * 0.9, CLASSES[e.mk].c, 3);
  if (e.el) shine(ELITE[e.mod]?.c || "#ffd45e", e.x, e.y, r * 2.2, (0.5 + 0.15 * Math.sin(T * 4)) * (1 - FX.load * 0.5));
  if (kz == null) {
    if (k == "lode") lodeRing(e);
    dpRing(e);
    if (k == "warder") circ(e.x, e.y, 72, "#c79bff77", 2, [4, 6]);
    if (k == "mender") circ(e.x, e.y, 92, "#7dff8a66", 2, [10, 7]);
    if (big && !e.pic) bossUnder(e);
  }
  g.save();
  const fall = k == "boss" && FX.entry ? (1 - Math.min(1, e.age / 0.42) ** 2) * 230 : 0, // the boss drops in
    wind = e.go > 0 ? Math.sin(T * 60) * 1.5 : MAD && !calm ? Math.sin(T * 34 + (e.id || 0)) * 0.9 : 0;
  g.translate(e.x + J.x + wind, e.y - b + J.y - fall + r * 0.9 * J.s);
  const z = (r / 16) * (0.3 + 0.7 * A) * (kz ?? 1) * (big ? 1 : [0.92, 1, 1.1][foeTier(e)]),
    q = e.frz || big ? 0 : Math.sin(P * 3) * 0.035; // breathing
  g.scale(z * (1 + J.s + q), z * (1 - J.s - q));
  if (!fxFoe(e, hot)) (ART[k] || ART.grunt)(e, c, P);
  g.globalAlpha = 1;
  if (e.frz) {
    g.globalAlpha = 0.6;
    poly("#8fdcff", -16, 17, -19, -6, -6, -21, 10, -20, 19, -4, 15, 17);
    g.globalAlpha = 1;
    ln("#e8fbff", 1.6, -16, 17, -19, -6, -6, -21, 10, -20, 19, -4, 15, 17, -16, 17);
    ln("#fff", 2.4, -11, -9, -5, -15);
    ln("#fff", 2, 8, 10, 12, 4);
  }
  if (e.burn > 0) {
    // a small flame on the shoulder
    const f = Math.sin(T * 13 + e.id) * 2;
    poly("#ff7a2c", -17, -3, -18 + f, -13, -13, -10, -11 - f, -19, -7, -9, -8, -2);
    poly("#ffe07a", -14, -3, -13 + f * 0.6, -10, -10, -3);
  }
  if (e.ln) {
    // a pin: it shares pain with others
    ln("#e8dcf0", 1.8, 8, 9, 15, 2);
    el(15.5, 1.5, 2.8, 2.8, "#ff5ab4");
  }
  g.restore();
  if (e.dead) return;
  shieldArt(e);
  if (e.bt && mode != "march") bountyArt(e);
  if (e.el) {
    const s = r / 15,
      x = e.x - r * 0.25,
      y = e.y - r * 1.02 - b;
    poly("#120a1c", x - 11 * s, y + 2 * s, x - 12 * s, y - 10 * s, x, y - 15 * s, x + 12 * s, y - 10 * s, x + 11 * s, y + 2 * s);
    poly(ELITE[e.mod]?.c || "#ffd45e", x - 8.5 * s, y, x - 9.5 * s, y - 8 * s, x - 4 * s, y - 4 * s, x, y - 12 * s, x + 4 * s, y - 4 * s, x + 9.5 * s, y - 8 * s, x + 8.5 * s, y);
  }
  if (e.psn > 0) {
    for (let i = 0; i < Math.min(3, e.psn); i++)
      el(e.x - r + 4 + i * 6, e.y + r * 0.6 + Math.sin(T * 4 + i) * 1.5, 2.6, 2.6, "#c8f03c");
    if (e.psn > 3) txt(Math.ceil(e.psn), e.x - r - 2, e.y + r * 0.6 + 4, "#c8f03c", 13);
  }
  if (e.age < 0.35 || e.pic) return;
  if (k == "image") return;
  if (big) return bossOver(e);
  lifeBar(e);
}

/* ---------- Weak or strong, at a glance ----------
   Weak ones are small, pale and plain. Strong ones are bigger and darker, with a bright rim, shoulder plates and a crest (elites have
   their crown). The bar under an enemy has one piece for each hit it takes, so a long bar is a tough one; enemies that fall in one
   hit have no bar. From five hits on each doubling adds a piece. */
const RIM = "#ff9a5c";
function dressed(e) {
  // drawn with the enemy when its sprite is baked, see fxFoe
  if (foeTier(e) < 2) return;
  for (const s of [-1, 1]) {
    el(s * 13.5, 0, 6, 5, "#2a2038", s * 0.5);
    el(s * 13.5, -1.2, 4.6, 3.2, "#8b86a3", s * 0.5);
    el(s * 14.5, -2, 1.5, 1.2, "#e9e6f5");
  }
  if (e.el || e.k == "warder") return;
  poly("#2a2038", -8, -9, -6, -17, 6, -17, 8, -9);
  poly("#8b86a3", -6, -10, -4.6, -15.5, 4.6, -15.5, 6, -10);
  poly("#d3122f", -2.5, -15, -6, -25, 1, -22, 7, -26, 3, -15);
}
// one hit of yours, as it lands now: what your last cast really did, or your best spell before the first one
const oneHit = () => Math.max(best(), run.ah || 0);
let hitT = -1,
  hitV = 1;
function pieces(v) {
  if (hitT != T) ((hitT = T), (hitV = oneHit()));
  const n = Math.ceil(v / hitV - 0.001);
  return n <= 5 ? n : Math.min(11, 5 + Math.ceil(Math.log2(n / 5)));
}
// a tick for every hit it takes, so a long bar is a strong enemy. Quiet until it has been hurt
function lifeBar(e) {
  if (e.nb) return e.hp < e.mx * 0.999 && plainBar(e, e.r * 2);
  const n = pieces(e.mx);
  if (n < 2) return e.hp < e.mx * 0.999 && plainBar(e, 10);
  const full = e.hp > e.mx * 0.999,
    big = foeTier(e) > 1,
    w = big ? 5 : 4,
    h = big ? 6 : full ? 3 : 4,
    L = n * w,
    x = e.x - L / 2,
    y = e.y + e.r + (e.gn > 0 && e.gs < 2 ? 15 : 5),
    f = cl(e.hp / e.mx, 0, 1) * n;
  g.globalAlpha = full && !big ? 0.6 : 1;
  g.fillStyle = "#120a1cdd";
  g.fillRect(x - 1.5, y - 1.5, L + 2, h + 3);
  g.fillStyle = big ? "#ff8a4a" : "#ff6b7f";
  for (let i = 0; i < n; i++) if (f > i) g.fillRect(x + i * w, y, (w - 1) * Math.min(1, f - i), h);
  g.globalAlpha = 1;
}
function plainBar(e, w) {
  const y = e.y + e.r + 5;
  g.fillStyle = "#120a1cdd";
  g.fillRect(e.x - w / 2 - 1.5, y - 1.5, w + 3, 7);
  g.fillStyle = "#ff6b7f";
  g.fillRect(e.x - w / 2, y, Math.max(2, w * cl(e.hp / e.mx, 0, 1)), 4);
}
// the one look every shield has: a bright blue shape on the side it protects, with the hits it still takes
const plate = (n) =>
  fxSpr("sh" + n, 60, 60, (k) => {
    const P = new Path2D("M30 4l21 7q0 30-21 44Q9 41 9 11z");
    k.fillStyle = "#0f2748";
    k.fill(P);
    k.translate(30, 29);
    k.scale(0.82, 0.82);
    k.translate(-30, -29);
    k.fillStyle = "#8fd0ff";
    k.fill(P);
    k.font = cf(31, 800);
    k.textAlign = "center";
    k.fillStyle = "#0f2748";
    k.fillText(n, 30, 39);
  });
function shieldArt(e) {
  if (!run) return;
  if (e.age < 0.35) return;
  if (!(e.gn > 0)) {
    if (e.op == run.casts && mode == "fire") circ(e.x, e.y, e.r * 1.25, "#ffd45e", 2.2, [5, 8]); // open: hits harder
    return;
  }
  const r = e.r * 1.3 + 2,
    c = T - (e.gt ?? -9) < 0.09 ? "#ffffff" : "#8fd0ff",
    a = e.gs ? GSIDE[e.gs] : 0,
    h = e.gs ? 1.05 : Math.PI;
  arc(e.x, e.y, r, a - h, a + h, "#0f2748", e.gs ? 9 : 6);
  arc(e.x, e.y, r, a - h, a + h, c, e.gs ? 5 : 2.8);
  const [x, y] = gAt(e),
    s = e.k == "boss" ? 15 : 11;
  g.drawImage(plate(e.gn), x - s, y - s, s * 2, s * 2);
}
// a gold target: worth killing in this cast
function bountyArt(e) {
  const r = e.r + 9 + (calm ? 0 : Math.sin(T * 5) * 1.5);
  g.save();
  g.translate(e.x, e.y);
  if (!calm) g.rotate(T * 0.7);
  for (let i = 0; i < 4; i++) {
    const a = (i * TAU) / 4;
    arc(0, 0, r, a - 0.5, a + 0.5, "#120a1c", 6);
    arc(0, 0, r, a - 0.5, a + 0.5, "#ffd45e", 3.4);
    ln("#ffd45e", 3.4, Math.cos(a) * (r - 5), Math.sin(a) * (r - 5), Math.cos(a) * (r + 5), Math.sin(a) * (r + 5));
  }
  g.restore();
}
// where your last cast went: enemies standing on this line raised their shields
function lineArt() {
  const p = run.lp;
  if (!p || !watches()) return;
  // the blue of the shields, in a row you can follow: do not go this way again
  g.globalAlpha = 0.5;
  for (let i = 2; i < p.length; i += 2) if (p[i + 1] > cam - 10 && p[i + 1] < cam + H + 10) el(p[i], p[i + 1], 2.1, 2.1, "#8fd0ff");
  g.globalAlpha = 1;
}

/* ---------- Boss tells ----------
   Gold arc: hit here for more damage. White notch on the bar: get below it to stop the next move. */
function bossUnder(e) {
  if (e.p2) shine("#ff3a2a", e.x, e.y, e.r * 2.1, 0.45 + 0.15 * Math.sin(T * 5));
  if (e.bx) {
    // where it will blink to
    g.globalAlpha = 0.3 + 0.12 * Math.sin(T * 5);
    el(e.bx, e.y, e.r * 0.8, e.r * 0.8, "#c79bff");
    g.globalAlpha = 1;
    circ(e.bx, e.y, e.r, "#e8d4ff", 2.4, [6, 6]);
  }
}
function bossOver(e) {
  const a = e.w == 0 || e.w == 5 ? (e.ws ?? 1.57) : e.w == 4 ? clockHand() : e.w == 2 ? -1.57 : null,
    r = e.r;
  if (a != null) {
    const q = 0.6 + 0.4 * Math.sin(T * 5),
      h = e.w == 0 ? 0.7 : e.w == 4 ? 0.55 : 0.85;
    g.globalAlpha = q;
    arc(e.x, e.y, r + (e.w == 0 ? 3 : 14), a - h, a + h, "#ffd45e", 5);
    g.globalAlpha = 1;
    if (e.w == 0) {
      const x = e.x + Math.cos(a) * r * 0.86,
        y = e.y + Math.sin(a) * r * 0.86;
      shine("#ffd45e", x, y, 26, q);
      el(x, y, 10, 10, "#8a5a1c");
      el(x, y, 7.4, 7.4, "#ffd45e");
      el(x, y, 3.2, 3.2, "#fff6d0");
    }
  }
  if (e.w > 5) wdOver(e);
  // who the next move is about
  if (e.tg && !e.foil)
    for (const f of foes) {
      if (!e.tg.includes(f.id) || f.dead) continue;
      circ(f.x, f.y, f.r + 9 + Math.sin(T * 5) * 1.5, foeCol(e), 3, [8, 6]);
      icon({ c: "#120a1c", i: I[MOVES[e.mv].i] || I.star }, f.x - f.r * 0.9, f.y - f.r - 6, 20);
    }
}
let tellFor = "",
  barY = 0,
  barH = 0,
  tellL = [];
// name, health and the announced move, always on screen because the boss often is not
function bossBar() {
  const b = foes.find((e) => e.k == "boss" && !e.dead);
  barH = 0;
  if (!b || mode == "home" || (mode == "enter" && scout && mt < scout)) return;
  const m = MAP(),
    x = m ? m.x + m.w + 8 : 10,
    w = W - 10 - x,
    M = MOVES[b.mv],
    near = b.y - cam > -20,
    full = M && !picks.length && mode != "fire",
    s = !full ? "" : b.foil ? (b.brk ? "It staggers. Next move lost" : "Stopped. Next move lost") : wdRule(b) + M.t(b) + (b.stop ? ". Get it below the white mark to stop it" : "");
  g.font = cf(13);
  if (s != tellFor) {
    tellFor = s;
    tellL = [""];
    for (const q of s.split(" ")) {
      const t = (tellL[tellL.length - 1] + " " + q).trim();
      if (g.measureText(t).width > w - 48) tellL.push(q);
      else tellL[tellL.length - 1] = t;
    }
  }
  const h = full ? 27 + tellL.length * 16 : 22,
    hit = M?.i == "hit" && !b.foil,
    long = LEN > 1.12,
    to = !long || (near && mode == "aim") ? K - 22 - h : TOP + 6; // steps aside when you look at the boss itself, and never wanders over the fight
  barY = long || !barY || Math.abs(to - barY) < 1 ? to : barY + (to - barY) * 0.2;
  barH = h;
  const y = barY;
  if (m && b.tg && !b.foil)
    for (const f of foes)
      if (b.tg.includes(f.id))
        circ(m.x + 4 + (f.x / W) * (m.w - 8), m.y + ((f.y - FT) / (K - FT)) * m.h, 5, foeCol(b), 2);
  uiPanel(x, y, w, h, 8);
  box("#3a2c50", x + 4, y + 4, w - 8, 14, 4);
  box(b.p2 ? "#ff5a3a" : "#d98a1c", x + 4, y + 4, Math.max(4, (w - 8) * cl(b.hp / b.mx, 0, 1)), 14, 4);
  box("#120a1c88", x + 3 + (w - 8) / 2, y + 4, 2, 14, 0);
  if (b.stop) {
    const q = x + 4 + (w - 8) * (b.stop / b.mx);
    box("#fff", q - 1.5, y + 1, 3, 20, 1);
  }
  txt(BOSS[b.w].n, x + w / 2, y + 15.5, "#fff", 13);
  if (b.w > 5) wdBar(b, x, y, w);
  if (!full) return;
  icon({ c: hit ? "#a3223a" : "#3a2c50", i: I[M.i] || I.star }, x + 18, y + 22 + tellL.length * 8, 24);
  g.font = cf(13);
  g.textAlign = "left";
  g.fillStyle = b.foil ? "#5ff5e0" : hit ? "#ffb0ba" : "#f3ecff";
  tellL.forEach((q, i) => g.fillText(q, x + 36, y + 32 + i * 16));
}
