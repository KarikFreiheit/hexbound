/* Hexbound: pictures for road.js. Every meeting is a small scene of 350 by 150: you on the left, them on the right.
   rdArt[k](s) draws around 0,0 on the ground, up to about 60 wide each way and 95 tall. s: 0 before you chose, 1 it went well, 2 it did not */
rdLog(); // the save field, for saves from before the road
if (S.run2?.bs && !RDS[S.run2.bs.k]) S.run2 = null; // a bonus stage that no longer exists

FOE_N.rd_giant = "A stone giant";

/* ---------- Targets of the bonus stages, in the style of foeart.js ---------- */
Object.assign(ART, {
  rd_gob(e, c, P) {
    const k = Math.sin(P * 3) * 2;
    toes(6, k);
    el(11, 3, 9, 10, c("#a8661a")); // the sack
    ln(c("#6b3c10"), 2.4, 6, -5, 14, -7);
    el(0, 3, 10, 11, c("#5c9a3e"));
    for (const s of [-1, 1]) poly(c("#7fc25a"), s * 8, -10, s * 21, -15 + k, s * 9, -3);
    el(0, -7, 11, 9.5, c("#7fc25a"));
    eye(0, -8, 3, 4.2);
    ln(DK, 1.8, -5, -2, 0, 0, 5, -2);
    el(14, 1, 2.4, 2.4, "#ffd45e");
  },
  rd_lamp(e, c, P) {
    const q = ["#ff8f5a", "#ff7ab8", "#ffd45e", "#7fdcff", "#8dffb0"][e.w % 5];
    ln("#fff6", 1.4, 0, -15, Math.sin(P) * 3, -22);
    el(0, 0, 13, 14, c(q));
    el(0, 0, 8, 14, c("#fff3"));
    el(0, 1, 5, 8, c("#fff6d0"));
    box(c("#5e3448"), -6, -16, 12, 4, 2);
    box(c("#5e3448"), -6, 12, 12, 4, 2);
    ln(c(q), 2, 0, 16, Math.sin(P + 1) * 2, 21);
  },
  rd_bell(e, c, P) {
    g.save();
    g.rotate(Math.sin(P * 2) * 0.12);
    ln(c("#8a5a1c"), 3, 0, -16, 0, -21);
    el(0, 13, 4, 4, c("#8a5a1c"));
    g.fillStyle = c("#ffc83d");
    g.beginPath();
    g.moveTo(-15, 11);
    g.quadraticCurveTo(-9, 4, -9, -5);
    g.quadraticCurveTo(-8, -17, 0, -17);
    g.quadraticCurveTo(8, -17, 9, -5);
    g.quadraticCurveTo(9, 4, 15, 11);
    g.fill();
    ln(c("#fff0b0"), 3, -4, -10, -5, 2);
    ln(c("#a8780f"), 2.4, -13, 9, 13, 9);
    g.restore();
  },
  rd_owl(e, c) {
    rdOwl(c);
    for (const x of [-15, -5, 5, 15]) ln("#d8dbe6aa", 1.8, x, -17, x, 16);
    ln("#d8dbe6", 2.6, -17, -17, 17, -17);
    ln("#d8dbe6", 2.6, -17, 16, 17, 16);
    box("#ffd45e", -4, 11, 8, 8, 2);
  },
  rd_giant(e, c, P) {
    const k = Math.sin(P * 1.5) * 1.2;
    for (const s of [-1, 1]) {
      box(c("#5a6078"), s * 7 - 4.5, 7, 9, 9, 3);
      box(c("#6d7590"), s * 15 - 4, -6 + s * k, 8, 17, 4);
    }
    box(c("#7f88a3"), -12, -10, 24, 21, 7);
    box(c("#8d9bb8"), -8, -18 + k * 0.4, 16, 12, 5);
    ln(c("#4a5068"), 1.4, -7, 2, -2, 5, -4, 9);
    ln(c("#4a5068"), 1.4, 5, -7, 8, -2);
    el(-8, -9, 5, 2.4, c("#6fbf73"));
    el(9, -5, 3.4, 2, c("#6fbf73"));
    for (const s of [-1, 1]) el(s * 3.4, -12 + k * 0.4, 1.9, 1.6, MAD ? "#ff4a63" : "#ffd45e");
  },
});
function rdOwl(c = (v) => v) {
  el(0, 2, 11, 13, c("#8a6fb8"));
  el(0, 6, 7, 8, c("#d9c8f0"));
  for (const s of [-1, 1]) {
    poly(c("#6b52a0"), s * 10, -7, s * 10, -16, s * 2, -11);
    el(s * 10.5, 4, 3.4, 8.5, c("#6b52a0"), s * -0.2);
    el(s * 4.3, -4, 4.6, 4.6, "#fff");
    el(s * 4.3, -4, 2.2, LID ? 0.5 : 2.7, DK);
  }
  poly("#ffb52e", -2, -1, 2, -1, 0, 3);
}
/* ---------- The scene around them ---------- */
const rdHills = (c, y, h, n, o) => {
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(0, 150);
  for (let x = 0; x <= 350; x += 10) g.lineTo(x, y - Math.sin(x * n + o) * h - Math.sin(x * n * 2.3 + o) * h * 0.4);
  g.lineTo(350, 150);
  g.fill();
};
function rdBack(w, s) {
  const t = THEME[w],
    sky = g.createLinearGradient(0, 0, 0, 120);
  sky.addColorStop(0, "#120a24");
  sky.addColorStop(1, s == 2 ? "#5a1a30" : t.b);
  g.fillStyle = sky;
  g.fillRect(0, 0, 350, 150);
  for (let i = 0; i < 26; i++) el((i * 71) % 350, (i * 37) % 70, 0.7 + (i % 3) * 0.4, 0.7 + (i % 3) * 0.4, i % 4 ? "#fff9" : t.dust);
  add(1);
  glow(t.dust, 296, 30, 54, 0.4);
  add(0);
  el(296, 30, 15, 15, w == 5 ? "#ff5a6e" : "#fff1cc");
  el(290, 27, 3, 2.4, w == 5 ? "#d93a50" : "#e8d6a4");
  el(301, 35, 2, 1.7, w == 5 ? "#d93a50" : "#e8d6a4");
  rdHills(t.c, 92, 12, 0.021, 1 + w);
  // what stands on the hills belongs to the world you are in
  for (let i = 0; i < 9; i++) {
    const x = 14 + i * 41 + (i % 2) * 9,
      y = 94 - (i % 3) * 5,
      h = 20 + ((i * 7) % 15);
    if (w == 0) (box(t.lip, x - 2, y - h * 0.5, 4, h * 0.7, 1), el(x, y - h * 0.7, h * 0.42, h * 0.5, t.lip));
    else if (w == 1) (poly("#2b6d88", x - 11, y + 6, x, y - h, x + 11, y + 6), poly("#dff3fa", x - 4, y - h * 0.55, x, y - h, x + 4, y - h * 0.55));
    else if (w == 2) (box(t.lip, x - 5, y - h, 10, h + 8, 1), el(x, y - h, 3, 3, "#ff8a2c"));
    else if (w == 3) ln("#c9a4ff66", 1.4, x, y - h - 12, x + 22, y - h - 24 + (i % 3) * 8);
    else if (w == 4) (box(t.lip, x - 6, y - h, 12, h + 8, 1), poly(t.lip, x - 9, y - h, x, y - h - 9, x + 9, y - h));
    else (box(t.lip, x - 7, y - h, 14, h + 8, 1), [-5, 0, 5].forEach((d) => box(t.lip, x + d - 1.5, y - h - 4, 3, 6, 0)));
  }
  rdHills(t.a, 112, 5, 0.03, 4);
  // the road
  poly("#d9b98a55", 0, 150, 0, 128, 120, 121, 230, 122, 350, 116, 350, 134, 240, 140, 170, 150);
  poly("#d9b98a44", 0, 150, 0, 136, 130, 127, 350, 124, 350, 128, 220, 134, 120, 150);
}
let rdMoves = null; // the one scene that is animated
function rdPaint(q, t, k, s) {
  const n = q.width / 350,
    m = Math.min(1, cv.width / q.width, cv.height / q.height) * n,
    lid = LID,
    mad = MAD,
    ai = aim;
  LID = T % 3.6 < 0.12;
  MAD = 0;
  aim = -0.55;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  g.setTransform(m, 0, 0, m, 0, 0);
  g.save();
  g.beginPath();
  g.rect(0, 0, 350, 150);
  g.clip();
  rdBack(run ? run.w : (Object.keys(t == "rd" ? RDE : RDS).indexOf(k) * 5) % 6, s);
  if (s) {
    add(1);
    glow(s == 1 ? "#ffd45e" : "#ff4a63", 232, 88, 100, 0.55);
    add(0);
  }
  if (q.className == "rdsc") {
    g.save();
    g.translate(62, 118);
    g.scale(0.8, 0.8);
    g.translate(-GX, -(K + 44));
    g.beginPath();
    g.rect(GX - 80, K - 60, 170, 160);
    g.clip();
    wizard();
    g.restore();
  }
  g.save();
  g.translate(q.className == "rdsc" ? 232 : 175, 128);
  if (t == "rd") {
    el(0, 1, 46, 7, "#00000055");
    rdArt[k](s);
  } else rdArtS[k](s);
  g.restore();
  if (s == 1)
    for (let i = 0; i < 9; i++) {
      const a = (T * 0.5 + i * 0.37) % 1,
        x = 232 + Math.sin(i * 2.4) * 64;
      add(1);
      glow("#ffd45e", x, 120 - a * 100, 7, 1 - a);
      add(0);
    }
  g.restore();
  g.setTransform(1, 0, 0, 1, 0, 0);
  const x = q.getContext("2d");
  x.drawImage(cv, 0, 0, 350 * m, 150 * m, 0, 0, q.width, q.height);
  g.clearRect(0, 0, 350 * m, 150 * m);
  LID = lid;
  MAD = mad;
  aim = ai;
  // the big scene keeps moving, gently
  if (q.className == "rdsc" && !calm) {
    clearTimeout(rdMoves);
    rdMoves = setTimeout(() => {
      if (!q.isConnected || $("ov").hidden) return;
      delete q.dataset.ok;
      pq = 1;
    }, 50);
  }
}

/* ---------- Everyone you can meet ---------- */
const rdBob = (v = 2, a = 2) => Math.sin(T * v) * a,
  rdChest = (x, y, z = 1, c = "#a8661a") => {
    box("#5a3410", x - 15 * z, y - 20 * z, 30 * z, 20 * z, 3);
    box(c, x - 14 * z, y - 19 * z, 28 * z, 9 * z, 3);
    box("#8a4f14", x - 14 * z, y - 9 * z, 28 * z, 8 * z, 2);
    box("#ffd45e", x - 3 * z, y - 13 * z, 6 * z, 7 * z, 1.5);
  },
  rdEyes = (x, y, s, d, c = "#1a1026") => {
    for (const i of [-1, 1]) el(x + i * d, y, s, LID ? 0.6 : s * 1.2, c);
  },
  rdStar5 = (c, x, y, r, a = 0) => {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const q = a - Math.PI / 2 + (i * TAU) / 10,
        z = i % 2 ? r * 0.45 : r;
      p.push(x + Math.cos(q) * z, y + Math.sin(q) * z);
    }
    poly(c, ...p);
  },
  rdCat = (c, d) => {
    const t = Math.sin(T * 1.8) * 6;
    ln(c, 6, 20, -6, 34, -14, 32 + t, -34);
    el(4, -14, 21, 15, c);
    el(-14, -30, 14, 12.5, d);
    for (const s of [-1, 1]) {
      poly(d, -14 + s * 13, -32, -14 + s * 12, -50, -14 + s * 3, -40);
      el(-14 + s * 5.5, -31, 3.6, LID ? 0.7 : 4.4, "#ffe07a");
      el(-14 + s * 5.5, -31, 1.2, LID ? 0.3 : 3.8, "#1a1026");
      ln("#fff9", 1, -14 + s * 6, -25, -14 + s * 17, -27);
    }
    el(-14, -25.5, 1.8, 1.3, "#ff8fc0");
    for (const x of [-12, -2, 14]) el(x, -2, 5, 3.4, d);
  },
  rdToad = (hat) => {
    el(0, -16, 32, 17, "#5c8a3e");
    el(0, -11, 24, 11, "#a9c878");
    for (const s of [-1, 1]) {
      el(s * 26, -5, 11, 6, "#4a7331");
      el(s * 13, -33, 8, 8, "#5c8a3e");
      el(s * 13, -34, 5.4, LID ? 1 : 5.4, "#ffe07a");
      el(s * 13, -34, 4, LID ? 0.4 : 1.6, DK);
    }
    ln("#35541f", 2.2, -17, -21, 0, -17, 17, -21);
    if (hat) (box("#2a2436", -12, -58, 24, 18, 2), box("#2a2436", -19, -42, 38, 4, 2), box("#b01f3a", -12, -46, 24, 4, 0));
  };
const rdArt = {
  cat: () => {
    rdCat("#5a4680", "#6e589a");
  },
  cat2: () => {
    rdCat("#5a4680", "#6e589a");
    rdChest(-44, 2, 0.8);
    add(1);
    glow("#ffd45e", -44, -10, 30, 0.6);
    add(0);
  },
  smith() {
    const a = Math.max(0, Math.sin(T * 5));
    box("#2a2436", -52, -12, 34, 12, 2);
    poly("#6d7590", -62, -26, -14, -26, -20, -14, -48, -14);
    box("#ff8a2c", -44, -30, 14, 4, 1);
    add(1);
    glow("#ff7a2c", -38, -30, 30 + a * 10, 0.8);
    for (let i = 0; i < 6; i++) glow("#ffd45e", -38 + Math.cos(i * 2.1) * (8 + a * 20), -32 - Math.abs(Math.sin(i * 1.7)) * a * 34, 5);
    add(0);
    box("#8a3417", -2, -46, 34, 46, 9);
    box("#5b4632", 2, -36, 26, 36, 5);
    el(15, -58, 13, 13, "#c98a5e");
    el(15, -67, 14, 8, "#e0533a");
    el(29, -60, 6, 9, "#e0533a");
    rdEyes(12, -58, 1.8, 5);
    ln("#7a3a20", 2, 9, -52, 13, -51);
    ln("#c98a5e", 7, 2, -40, -12, -46 + a * 16);
    ln("#7a5230", 4, -12, -46 + a * 16, -30, -56 + a * 28);
    g.save();
    g.translate(-30, -56 + a * 28);
    g.rotate(-0.5 + a * 0.3);
    box("#b8bfd0", -8, -7, 16, 14, 3);
    g.restore();
  },
  pool() {
    el(0, -5, 58, 15, "#0d2a44");
    el(0, -6, 52, 12, "#2f7fb0");
    el(0, -7, 44, 9, "#4fb0d8");
    for (let i = 0; i < 3; i++) {
      const q = (T * 0.25 + i / 3) % 1;
      g.globalAlpha = 1 - q;
      g.strokeStyle = "#dff6ff";
      g.lineWidth = 1.4;
      g.beginPath();
      g.ellipse(0, -7, 6 + q * 38, 1.5 + q * 8, 0, 0, TAU);
      g.stroke();
      g.globalAlpha = 1;
    }
    // a hand of water holding a star
    ln("#7fdcff", 9, 0, -9, 2, -34 + rdBob());
    for (const x of [-9, -3, 4, 10]) ln("#7fdcff", 4, 2, -36 + rdBob(), x, -47 + rdBob());
    add(1);
    glow("#ffe07a", 1, -60 + rdBob(), 34, 0.9);
    add(0);
    rdStar5("#ffe07a", 1, -60 + rdBob(), 12, T * 0.4);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) ln("#5c9a4a", 2.4, s * (50 + i * 5), 0, s * (52 + i * 6), -20 - i * 6);
  },
  dice() {
    const h = Math.abs(Math.sin(T * 6)) * 5;
    ln("#5c9a3e", 6, -8, -12, -10, 0);
    ln("#5c9a3e", 6, 8, -12, 10, 0);
    box("#7a2a4a", -16, -40, 32, 30, 8);
    poly("#f3ecff", -5, -40, 5, -40, 0, -26);
    for (const y of [-24, -18]) el(0, y, 1.6, 1.6, "#ffd45e");
    for (const s of [-1, 1]) poly("#7fc25a", s * 13, -56, s * 38, -66 + rdBob(3), s * 14, -46);
    el(0, -54, 17, 15, "#7fc25a");
    eye(0, -56, 4.4, 6.6);
    ln(DK, 2, -8, -47, 0, -43, 8, -47);
    poly("#fff", -5, -45, -2, -44, -4, -40);
    ln("#7fc25a", 6, 14, -34, 30, -42 - h);
    box("#8a5a1c", 24, -60 - h, 17, 19, 3);
    for (const [x, y, r] of [[-40, -9, 0.3], [-24, -7, -0.2]]) {
      g.save();
      g.translate(x, y);
      g.rotate(r);
      box("#f3ecff", -8, -8, 16, 16, 4);
      for (const d of [-4, 4]) el(d, d, 1.8, 1.8, DK);
      el(0, 0, 1.8, 1.8, DK);
      g.restore();
    }
  },
  bank() {
    box("#5e3a22", -44, -22, 88, 22, 6);
    el(0, -22, 44, 8, "#a8784a");
    circ(0, -22, 14, "#7a5230", 1.5);
    g.save();
    g.translate(0, -20);
    rdToad(1);
    g.restore();
    for (let i = 0; i < 4; i++) box(["#7348b8", "#1b8f86", "#b01f3a", "#c98a00"][i], 26, -30 - i * 5, 20, 5, 1);
    circ(13, -54, 7, "#ffd45e", 2);
  },
  bank2() {
    rdToad(1);
    poly("#f3ecff", -34, -4, -2, -9, -2, -26, -34, -21);
    poly("#e0d3f0", 30, -4, -2, -9, -2, -26, 30, -21);
    for (let i = 0; i < 3; i++) ln("#8a7aa8", 1.4, -29, -18 + i * 4.5, -8, -21 + i * 4.5);
    ln("#e0405e", 2.6, 6, -20, 24, -10);
    ln("#e0405e", 2.6, 24, -17, 6, -13);
    ln("#fff", 2, 38, -34, 28, -14);
  },
  egg() {
    const r = Math.sin(T * 9) * (T % 2 < 0.5 ? 0.08 : 0);
    ln("#8a6a3c", 5, -36, -3, -14, 2, 14, 2, 36, -3);
    ln("#a8844e", 3, -34, -8, -10, 0, 20, 0, 34, -9);
    add(1);
    glow("#ffb35c", 0, -26, 60, 0.5);
    add(0);
    g.save();
    g.rotate(r);
    el(0, -27, 21, 28, "#f3dcc0");
    el(-5, -34, 11, 16, "#fff2dc");
    for (const [x, y, z] of [[-10, -14, 4], [9, -20, 5], [4, -44, 3.6], [-9, -34, 3], [12, -36, 3]]) el(x, y, z, z * 0.9, "#d9485c");
    g.restore();
  },
  egg2() {
    const h = rdBob(4, 2);
    for (const s of [-1, 1]) poly("#8c1f3a", s * 8, -42 + h, s * 44, -66 + rdBob(9, 8), s * 36, -42 + h, s * 22, -34 + h);
    el(0, -34 + h, 15, 17, "#d9485c");
    el(0, -30 + h, 9, 11, "#ffc58a");
    el(0, -56 + h, 16, 14, "#e0566a");
    for (const s of [-1, 1]) {
      poly("#ffe9a8", s * 7, -66 + h, s * 15, -80 + h, s * 13, -62 + h);
      el(s * 6.5, -57 + h, 4, LID ? 0.7 : 5, DK);
      el(s * 6.5 - 1, -59 + h, 1.4, LID ? 0 : 1.6, "#fff");
    }
    el(0, -49 + h, 7, 3.8, "#f0808c");
    poly("#f3dcc0", -26, 0, -24, -20, -15, -13, -8, -22, 0, -12, 8, -21, 16, -13, 24, -20, 26, 0);
    if (T % 1.6 < 0.7) {
      add(1);
      glow("#ff9a3c", -22, -48 + h, 13);
      glow("#ffd45e", -32, -50 + h, 8);
      add(0);
    }
  },
  teach() {
    poly("#3f6b4a", -20, 0, -9, -46, 9, -46, 20, 0);
    ln("#ffd45e", 2, -18, -3, 18, -3);
    el(0, -52, 11, 11, "#e0b48c");
    poly("#d9d2e8", -10, -49, 10, -49, 4, -20, -3, -14, -7, -26);
    rdEyes(0, -54, 1.8, 4.5);
    for (const [x, y] of [[-12, -62], [0, -68], [12, -62], [-6, -66], [7, -66]]) el(x, y, 8, 6, "#5c9a4a");
    el(9, -70, 2.6, 2.6, "#ff7ab8");
    ln("#3f6b4a", 6, -11, -38, -25, -44);
    ln("#8a5a2c", 3, -25, -44, -37, -56);
    add(1);
    circ(-46, -52, 17, "#5ff5e0", 2.6);
    glow("#5ff5e0", -46, -52, 34, 0.7);
    add(0);
    rdStar5("#d9fff9", -46, -52, 9, T);
  },
  moth() {
    const f = 1 - Math.abs(Math.sin(T * 2.2)) * 0.14,
      y = rdBob(2, 3);
    for (const s of [-1, 1]) {
      g.save();
      g.translate(0, -44 + y);
      g.scale(s * f, 1);
      g.fillStyle = "#b98aff";
      g.beginPath();
      g.moveTo(4, -4);
      g.bezierCurveTo(22, -52, 66, -44, 60, -10);
      g.bezierCurveTo(56, 6, 24, 8, 4, 2);
      g.fill();
      g.fillStyle = "#8a5cd0";
      g.beginPath();
      g.moveTo(4, 2);
      g.bezierCurveTo(30, 4, 50, 14, 36, 34);
      g.bezierCurveTo(24, 40, 10, 24, 4, 8);
      g.fill();
      el(40, -18, 9, 9, "#ffd45e");
      el(40, -18, 4.6, 4.6, "#5c1026");
      box("#5e3a90", 18, 10, 12, 12, 3);
      el(24, 9, 4, 4, "#5ff5e0");
      g.restore();
    }
    el(0, -34 + y, 8, 20, "#f0e2ff");
    el(0, -57 + y, 10, 9, "#fff6ff");
    rdEyes(0, -57 + y, 2.8, 4.4);
    for (const s of [-1, 1]) ln("#d9c8f0", 2, s * 3, -65 + y, s * 10, -77 + y, s * 18, -78 + y);
  },
  scale() {
    const a = rdBob(1.1, 6);
    box("#8a6a1c", -16, -6, 32, 6, 2);
    ln("#c98a00", 5, 0, -5, 0, -74);
    el(0, -76, 5, 5, "#ffd45e");
    ln("#ffd45e", 4, -42, -66 + a, 42, -66 - a);
    for (const [s, c, y] of [[-1, "#e0405e", a], [1, "#5ff5e0", -a]]) {
      ln("#d9b45a", 1.4, s * 42, -66 + y, s * 42 - 14, -30 + y);
      ln("#d9b45a", 1.4, s * 42, -66 + y, s * 42 + 14, -30 + y);
      add(1);
      glow(c, s * 42, -34 + y, 24, 0.8);
      add(0);
      el(s * 42, -32 + y, 12, 5, c);
      g.fillStyle = "#c98a00";
      g.beginPath();
      g.arc(s * 42, -31 + y, 17, 0, Math.PI);
      g.fill();
    }
  },
  troll() {
    const b = rdBob(1.4, 2);
    box("#6b6455", -62, -8, 124, 9, 2);
    for (let i = -3; i < 4; i++) box("#4d483c", i * 18 - 1, -8, 2, 9, 0);
    el(10, -26, 36, 20 + b, "#6f9a8a");
    el(-22, -30, 18, 15, "#86b3a2");
    el(-36, -27, 7, 5, "#a3cbbb");
    ln(DK, 2, -30, -35, -22, -33);
    ln(DK, 2, -22, -22, -31, -20);
    poly("#fff", -28, -21, -25, -21, -27, -27);
    poly("#4f7266", -16, -42, -4, -52, -8, -36);
    rdChest(34, -7, 0.95);
    ln("#86b3a2", 10, 2, -34, 26, -30, 42, -22);
    for (let i = 0; i < 3; i++) {
      const q = (T * 0.4 + i / 3) % 1;
      g.globalAlpha = 1 - q;
      txt("z", -40 - q * 14, -46 - q * 34, "#d9fff9", 11 + q * 9);
      g.globalAlpha = 1;
    }
  },
  glass() {
    box("#8a5a2c", -26, -84, 52, 8, 3);
    box("#8a5a2c", -26, -8, 52, 8, 3);
    for (const s of [-1, 1]) ln("#a8743c", 4, s * 22, -78, s * 22, -6);
    g.globalAlpha = 0.4;
    poly("#bfefff", -18, -76, 18, -76, 3, -42, 18, -8, -18, -8, -3, -42);
    g.globalAlpha = 1;
    poly("#ffd45e", -15, -8, 15, -8, 9, -20, -9, -20);
    poly("#ffd45e", -15, -74, 15, -74, 8, -58, -8, -58);
    for (let i = 0; i < 5; i++) el(Math.sin(i * 9) * 1.5, -20 - ((T * 22 + i * 8) % 40), 1.5, 1.5, "#ffe9a8");
    ln("#fff", 1.6, 13, -66, 6, -58, 11, -52);
    ln("#fff", 1.6, 9, -20, 4, -28);
    for (const [x, y] of [[36, -3], [-38, -2], [44, -8]]) poly("#bfefff", x - 4, y, x + 2, y - 8, x + 5, y + 1);
  },
  well() {
    for (const s of [-1, 1]) box("#7a5230", s * 28 - 3, -70, 6, 48, 1);
    poly("#8c1f3a", -44, -64, 0, -90, 44, -64);
    ln("#c0405e", 3, -44, -64, 44, -64);
    ln("#d9c8a0", 1.6, 0, -64, 0, -40 + rdBob(1.5, 4));
    box("#8a5a1c", -7, -42 + rdBob(1.5, 4), 14, 12, 2);
    el(0, -26, 34, 9, "#0d2030");
    add(1);
    glow("#5ff5e0", 0, -28, 34, 0.5 + 0.2 * Math.sin(T * 2));
    add(0);
    for (let j = 0; j < 2; j++) for (let i = 0; i < 5; i++) box(["#8a8294", "#75707f", "#9b94a6"][(i + j) % 3], -36 + i * 14.6 + j * 2, -24 + j * 12, 13, 11, 3);
  },
  witch() {
    ln("#6b6455", 4, 48, 0, 48, -72);
    for (const [y, s] of [[-70, 1], [-58, -1], [-46, 1]]) poly("#a8784a", 48 - s * 6, y - 4, 48 + s * 16, y - 4, 48 + s * 22, y + 1, 48 + s * 16, y + 6, 48 - s * 6, y + 6);
    poly("#4a2a68", -4, 0, 6, -44, 20, -44, 32, 0);
    el(13, -50, 10, 10, "#a8c878");
    poly("#a8c878", 5, -50, -4, -44, 6, -45);
    rdEyes(10, -52, 1.6, 4);
    el(13, -58, 20, 4.4, "#2a1440");
    poly("#2a1440", 1, -59, 25, -59, 24, -88, 14, -74);
    ln("#a8c878", 4, 6, -36, -16, -38);
    ln("#7a5230", 3, -16, -46, -24, -14);
    el(-26, -13, 22, 14, "#221c30");
    el(-26, -24, 20, 5, "#7dff8a");
    add(1);
    glow("#7dff8a", -26, -28, 34, 0.6);
    for (let i = 0; i < 4; i++) glow("#7dff8a", -36 + i * 7, -30 - ((T * 18 + i * 13) % 34), 6);
    glow("#ff8a2c", -26, 0, 24, 0.8);
    add(0);
  },
  crow() {
    ln("#7a5230", 5, 0, 0, 0, -58);
    ln("#7a5230", 4, -42, -48, 42, -40 + rdBob(1, 2));
    poly("#6a4a8a", -15, -52, 15, -52, 19, -18, -18, -18);
    poly("#6a4a8a", -15, -52, -40, -54, -40, -42, -14, -38);
    poly("#6a4a8a", 15, -52, 40, -46, 40, -35, 14, -38);
    box("#c98a00", -9, -36, 10, 10, 1);
    for (const s of [-1, 1]) for (const d of [-4, 0, 4]) ln("#ffd98a", 2, s * 40, s < 0 ? -48 : -41, s * 52, (s < 0 ? -48 : -41) + d * 1.4);
    el(0, -64, 13, 13, "#ff9a3c");
    ln("#c4522a", 1.6, 0, -76, 0, -52);
    for (const s of [-1, 1]) poly("#ffe07a", s * 3, -65, s * 9, -69, s * 8, -62);
    poly("#ffe07a", -7, -58, -3, -56, 0, -59, 3, -56, 7, -58, 0, -53);
    el(0, -74, 21, 4.6, "#5e3a22");
    poly("#5e3a22", -11, -74, 11, -74, 7, -90, -5, -88);
    el(-32, -61, 6, 5, DK);
    el(-37, -66, 4, 4, DK);
    poly("#ffb52e", -41, -66, -46, -64, -41, -63);
  },
  ferry() {
    poly("#17304a", -70, 4, -70, -10, 70, -10, 70, 4);
    for (let i = 0; i < 6; i++) ln("#4fb0d855", 2, -60 + i * 22 + rdBob(1, 5), -4, -48 + i * 22 + rdBob(1, 5), -4);
    const y = rdBob(1.3, 2);
    g.save();
    g.translate(0, y);
    poly("#3a2418", -48, -22, 48, -22, 36, -6, -36, -6);
    ln("#7a5230", 3, -49, -22, 49, -22);
    poly("#241a38", -12, -18, 0, -72, 15, -66, 20, -18);
    el(3, -64, 12, 13, "#241a38");
    el(1, -62, 7.6, 9, "#07040f");
    rdEyes(0, -63, 1.8, 3.4, "#5ff5e0");
    ln("#d9d2c4", 3.4, -8, -42, -28, -38);
    ln("#7a5230", 3.4, 24, -84, 32, 2);
    ln("#6b6455", 2, -42, -22, -42, -50);
    box("#ffd45e", -47, -50, 10, 12, 2);
    add(1);
    glow("#ffd45e", -42, -44, 32, 0.8);
    add(0);
    g.restore();
  },
  shrine() {
    box("#6d6878", -30, -10, 60, 10, 2);
    box("#8a8496", -22, -62, 44, 54, 9);
    box("#6d6878", -30, -70, 60, 10, 4);
    el(0, -38, 14, 16, "#a8a2b4");
    for (const s of [-1, 1]) arc(s * 5.6, -41, 3.4, 0.2, Math.PI - 0.2, "#4d4858", 2);
    arc(0, -35, 6, 0.4, Math.PI - 0.4, "#4d4858", 2);
    ln("#4d4858", 2, 14, -69, 8, -56, 14, -46, 10, -34);
    for (const [x, c] of [[-38, "#ff7ab8"], [-30, "#ffd45e"], [34, "#ff8f5a"], [42, "#c79bff"]]) {
      ln("#5c9a4a", 2, x, 0, x, -11);
      for (let i = 0; i < 5; i++) el(x + Math.cos(i * 1.256) * 3.6, -13 + Math.sin(i * 1.256) * 3.6, 2.6, 2.6, c);
      el(x, -13, 1.8, 1.8, "#fff");
    }
    for (const x of [-20, 20]) {
      box("#f3ecff", x - 2, -20, 5, 11, 1);
      add(1);
      glow("#ffb35c", x, -24, 13 + Math.sin(T * 11 + x) * 2);
      add(0);
    }
  },
  piper() {
    const d = Math.sin(T * 5),
      y = -Math.abs(d) * 5,
      c = "#f3ecdc";
    ln(c, 4, -3, -28 + y, -10 - d * 5, -13, -8, 0);
    ln(c, 4, 3, -28 + y, 12 - d * 5, -15, 9 + Math.max(0, d) * 8, -Math.max(0, d) * 10);
    ln(c, 4, 0, -28 + y, 0, -52 + y);
    for (let i = 0; i < 3; i++) ln(c, 3, -10, -48 + i * 6 + y, 0, -46 + i * 6 + y, 10, -48 + i * 6 + y);
    el(0, -66 + y, 13, 12, c);
    box(c, -7, -58 + y, 14, 7, 2);
    for (const s of [-1, 1]) el(s * 5, -67 + y, 3.6, 4.2, DK);
    poly("#3f7a3a", -15, -74 + y, 15, -74 + y, 4, -92 + y);
    ln("#ff7ab8", 3, 8, -82 + y, 18, -92 + y);
    ln("#8a5a1c", 5, -4, -57 + y, -34, -48 + y);
    ln(c, 3, -9, -46 + y, -20, -44 + y, -20, -52 + y);
    ln(c, 3, 9, -46 + y, 2, -38 + y, -28, -50 + y);
    for (let i = 0; i < 3; i++) {
      const q = (T * 0.5 + i / 3) % 1;
      g.globalAlpha = 1 - q;
      const x = -40 - q * 24,
        z = -54 - q * 36 + Math.sin(q * 9) * 4;
      el(x, z, 3.6, 2.8, "#5ff5e0");
      ln("#5ff5e0", 1.8, x + 3, z, x + 3, z - 11, x + 8, z - 9);
      g.globalAlpha = 1;
    }
  },
  tree() {
    poly("#5e3a22", -9, 0, -5, -40, 5, -40, 10, 0);
    ln("#5e3a22", 7, 0, -36, -26, -58);
    ln("#5e3a22", 7, 0, -36, 26, -58);
    el(-28, -62, 28, 22, "#3f7a3a");
    el(-20, -72, 20, 15, "#5c9a4a");
    el(28, -62, 28, 22, "#2c2a4a");
    el(24, -72, 20, 15, "#443f6e");
    for (const [x, y] of [[-42, -56], [-28, -68], [-22, -50]]) (el(x, y, 5.4, 5.6, "#ff4a63"), el(x - 1.6, y - 2, 1.6, 1.6, "#fff"));
    add(1);
    for (const [x, y] of [[40, -56], [28, -70], [22, -50]]) glow("#c79bff", x, y, 13, 0.8);
    add(0);
    for (const [x, y] of [[40, -56], [28, -70], [22, -50]]) el(x, y, 5.4, 5.6, "#0b0613");
  },
  snail() {
    const one = (x, y, c, d, b) => {
      g.save();
      g.translate(x, y);
      el(0, -4, 24, 5, b);
      ln(b, 8, -18, -5, -23, -15);
      for (const s of [0, 6]) (ln(b, 2, -24 + s, -16, -29 + s * 1.5, -28), el(-29 + s * 1.5, -29, 2.6, 2.6, "#fff"), el(-29.6 + s * 1.5, -29, 1.3, 1.3, DK));
      el(4, -17, 15, 14, c);
      circ(4, -17, 9.5, d, 2.6);
      circ(5, -16, 4.6, d, 2.6);
      g.restore();
    };
    ln("#fff9", 3, -58, -44, -58, 4);
    for (let i = 0; i < 4; i++) box(i % 2 ? "#fff" : "#1a1026", -58 + (i % 2) * 7, -44 + (i >> 1) * 7, 7, 7, 0);
    for (let i = 0; i < 4; i++) box(i % 2 ? "#1a1026" : "#fff", -51 - (i % 2) * 7 + (i % 2) * 7 * 0, -44 + (i >> 1) * 7, 7, 7, 0);
    one(22 + rdBob(0.5, 5), -14, "#3f8a3a", "#8fe05a", "#c9b48a");
    one(-6 + rdBob(0.7, 9), 6, "#c4522a", "#ffb35c", "#e0c79a");
  },
  ghost() {
    const y = rdBob(1.8, 4);
    box("#8a8496", -30, -40, 28, 40, 9);
    for (let i = 0; i < 3; i++) ln("#5a5568", 2, -24, -30 + i * 8, -9, -30 + i * 8);
    add(1);
    glow("#c9d8ff", 10, -48 + y, 56, 0.5);
    add(0);
    g.globalAlpha = 0.88;
    g.fillStyle = "#e6ecff";
    g.beginPath();
    g.moveTo(-10, -30 + y);
    g.bezierCurveTo(-12, -86 + y, 36, -86 + y, 34, -30 + y);
    for (let i = 0; i < 4; i++) g.quadraticCurveTo(28 - i * 11, (i % 2 ? -36 : -20) + y, 23 - i * 11, -30 + y);
    g.fill();
    g.globalAlpha = 1;
    rdEyes(10, -54 + y, 3.4, 8);
    el(10, -44 + y, 3, 2.4, "#8a86b8");
    for (const s of [-1, 1]) el(10 + s * 14, -47 + y, 3.4, 2, "#ffb0c8");
  },
  seed() {
    poly("#4b6a3a", -12, 0, -6, -40, 14, -40, 20, 0);
    box("#8a5a2c", -6, -26, 20, 26, 3);
    el(4, -48, 11, 11, "#c98a5e");
    poly("#e9e2f5", -6, -46, 14, -46, 10, -32, 4, -28, -2, -32);
    rdEyes(2, -50, 1.6, 4);
    el(4, -56, 22, 4.6, "#d9b45a");
    el(4, -61, 11, 7, "#e8c86e");
    ln("#c98a5e", 5, -6, -34, -20, -28);
    ln("#7a5230", 3, -24, -52, -18, -4);
    poly("#b8bfd0", -23, -6, -13, -6, -17, 4);
    el(-44, 0, 15, 5, "#3a2418");
    ln("#8fe05a", 3, -44, -2, -44, -14 + rdBob(2, 1));
    for (const s of [-1, 1]) el(-44 + s * 5, -16 + rdBob(2, 1), 5.4, 3, "#8fe05a", s * -0.5);
    add(1);
    glow("#8fe05a", -44, -10, 22, 0.7);
    add(0);
  },
  seed2() {
    ln("#6b4c30", 9, 0, 0, -3, -36);
    ln("#6b4c30", 5, -2, -30, -24, -52);
    ln("#6b4c30", 5, -2, -32, 22, -54);
    add(1);
    glow("#5ff5e0", 0, -58, 74, 0.6);
    add(0);
    for (const [x, y, r] of [[-26, -56, 19], [24, -58, 20], [0, -70, 23], [0, -52, 20]]) el(x, y, r, r * 0.82, x ? "#2f9f7a" : "#3fbf92");
    for (const [x, y] of [[-32, -52], [-10, -74], [12, -54], [32, -64]]) rdStar5("#ffe07a", x, y + rdBob(2 + x * 0.01, 1.4), 7.5, Math.sin(T + x) * 0.3);
    box("#d9b98a", 14, -20, 26, 13, 2);
    ln("#7a5230", 3, 27, -8, 27, 0);
    ln("#7a5230", 1.6, 18, -15, 35, -15);
  },
  cart() {
    const wheel = (x, y, r) => {
      circ(x, y, r, "#6b4320", 4.6);
      for (let i = 0; i < 4; i++) ln("#8a5a2c", 2.4, x - Math.cos(i * 0.785) * r, y - Math.sin(i * 0.785) * r, x + Math.cos(i * 0.785) * r, y + Math.sin(i * 0.785) * r);
      el(x, y, 3.4, 3.4, "#d9b45a");
    };
    g.save();
    g.rotate(0.1);
    box("#a8784a", -44, -40, 80, 20, 3);
    ln("#7a5230", 2, -42, -30, 34, -30);
    ln("#7a5230", 4, -44, -24, -66, -10);
    rdChest(14, -39, 1);
    el(-24, -48, 13, 11, "#d9c8a0");
    ln("#7a5230", 2, -29, -57, -20, -57);
    g.restore();
    wheel(-24, -14, 15);
    wheel(26, -8, 15);
    el(26, 3, 25, 7, "#2a1a10");
    el(8, 4, 8, 3, "#2a1a10");
    for (const [x, y] of [[44, -10], [50, -2]]) el(x, y, 2.6, 2.2, "#3a2418");
  },
  owl() {
    box("#7a5230", -42, -24, 84, 24, 3);
    box("#a8784a", -46, -30, 92, 8, 2);
    for (const s of [-1, 1]) box("#5e3a22", s * 40 - 2.5, -78, 5, 50, 1);
    for (let i = 0; i < 6; i++) poly(i % 2 ? "#f3ecff" : "#7348b8", -48 + i * 16, -84, -32 + i * 16, -84, -32 + i * 16, -70, -40 + i * 16, -63, -48 + i * 16, -70);
    g.save();
    g.translate(0, -45 + rdBob(1.6, 1));
    g.scale(1.15, 1.15);
    rdOwl();
    for (const s of [-1, 1]) circ(s * 4.3, -4, 6, "#ffd45e", 1.5);
    g.restore();
    icon({ c: "#8a7414", i: I.die }, -28, -37, 15);
    icon({ c: "#1b8f86", i: I.star }, 28, -37, 15);
  },
  star() {
    el(0, -1, 54, 9, "#1a0f14");
    el(0, -3, 42, 6, "#3a1c18");
    add(1);
    glow("#ffd45e", 0, -34, 84, 0.8);
    glow("#ffffff", 0, -34, 40, 0.5);
    for (let i = 0; i < 8; i++) {
      const a = (i * TAU) / 8 + T * 0.3;
      ln("#ffe9a855", 3, Math.cos(a) * 34, -34 + Math.sin(a) * 34, Math.cos(a) * (48 + rdBob(3, 4)), -34 + Math.sin(a) * (48 + rdBob(3, 4)));
    }
    add(0);
    rdStar5("#ffd45e", 0, -33 + rdBob(2, 1.5), 32, 0.12);
    rdStar5("#ffefb0", -1, -34 + rdBob(2, 1.5), 22, 0.12);
    rdEyes(0, -34 + rdBob(2, 1.5), 2.8, 7);
    arc(0, -29 + rdBob(2, 1.5), 4, 0.3, Math.PI - 0.3, DK, 1.8);
  },
  door() {
    add(1);
    glow("#c79bff", 0, -42, 84, 0.7);
    poly("#ffe9a833", -16, 0, 16, 0, 44, 16, -44, 16);
    add(0);
    box("#5e3a22", -27, -88, 54, 88, 6);
    box("#ffe9a8", -20, -82, 40, 82, 4);
    // it stands a hand wide open
    const w = 30 + rdBob(0.9, 2.5);
    poly("#7a3fa8", -20, -82, -20 + w, -78, -20 + w, 4, -20, 0);
    poly("#5b2f86", -15, -74, -25 + w, -71, -25 + w, -46, -15, -46);
    poly("#5b2f86", -15, -38, -25 + w, -38, -25 + w, -6, -15, -8);
    el(-25 + w, -41, 2.8, 2.8, "#ffd45e");
    rdStar5("#ffd45e", 0, -93, 7, T * 0.5);
  },
  twin() {
    // your own picture, turned around and drained of colour
    g.save();
    g.scale(-1.0, 1.0);
    g.translate(0, -8);
    g.scale(0.95, 0.95);
    g.translate(-GX, -(K + 44));
    g.beginPath();
    g.rect(GX - 75, K - 45, 150, 140);
    g.clip();
    const r = S.robe;
    S.robe = 6;
    wizard();
    S.robe = r;
    g.restore();
    add(1);
    glow("#ff4a63", 0, -40, 60, 0.35);
    add(0);
  },
};
// bonus stages: a few of their targets, large
const rdFoes = (L) => {
  for (const [k, x, y, r, w = 0] of L) foe({ ...mPosed(k, w, r), x, y, ph: 0.6 + x * 0.05 + (calm ? 0 : T) });
};
const rdArtS = {
  den: () => rdFoes([["rd_gob", -52, -30, 17], ["rd_gob", 46, -34, 16], ["rd_gob", -4, -20, 24]]),
  lamps() {
    add(1);
    for (const x of [-50, 0, 48]) glow("#ffb35c", x, -56, 44, 0.6);
    add(0);
    rdFoes([["rd_lamp", -54, -58, 18, 0], ["rd_lamp", -18, -84, 14, 1], ["rd_lamp", 4, -44, 22, 2], ["rd_lamp", 42, -78, 16, 3], ["rd_lamp", 62, -40, 15, 4]]);
  },
  bombs: () => rdFoes([["boomer", -46, -20, 18], ["boomer", 44, -22, 18], ["boomer", 0, -52, 17], ["boomer", 0, -16, 21]]),
  giant: () => rdFoes([["rd_giant", 0, -46, 48]]),
  maze() {
    objArt({ t: "portal", x: -58, y: -26, x2: 58, y2: -72, c: 1 });
    rdFoes([["rd_owl", 0, -40, 30]]);
  },
  bells: () => rdFoes([["rd_bell", -54, -46, 19], ["rd_bell", 54, -46, 19], ["rd_bell", 0, -52, 27]]),
  vault() {
    g.save();
    g.translate(0, -42);
    g.scale(1.6, 1.6);
    PART.vault({ x: 0, y: 0, need: 20, max: 20, pop: 0 }, 1);
    g.restore();
  },
};
