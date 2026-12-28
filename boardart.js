/* Hexbound boards, drawn: the floor and its landmarks, twist effects, the pieces from boards.js, and the map.
   Loaded before art.js; it borrows el, ln, box, glow and friends from there when it draws. */

/* ---------- Floor ---------- */
// colours of the air at the far end and half way there: a long board changes mood as you travel up it
const MOOD = [
  ["#143a6a", "#5a2468"],
  ["#1c7a6a", "#2a3f8a"],
  ["#8a1c06", "#3a1030"],
  ["#7a1f6a", "#123a7a"],
  ["#0f5a5a", "#5a2a10"],
  ["#4a0a5a", "#7a0a1a"],
  ["#0f3f8a", "#3a2a86"],
  ["#22307a", "#5a3a18"],
];
let airKey = "",
  air,
  side,
  deep,
  rimP;
function airs() {
  const n = Math.max(1, Math.round(LEN)),
    key = bgW + "," + LEN;
  if (key == airKey) return;
  const old = airKey.split(",")[0];
  airKey = key;
  const mk = (w, h) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return [c, c.getContext("2d")];
  };
  {
    const [c, x] = mk(4, 256),
      d = x.createLinearGradient(0, 0, 0, 256),
      a = Math.min(1, 0.3 + (n - 1) * 0.2);
    const hex = (v) =>
      Math.round(v * 255)
        .toString(16)
        .padStart(2, "0");
    d.addColorStop(0, MOOD[bgW][0] + hex(0.62 * a));
    if (n > 1) d.addColorStop(0.5, MOOD[bgW][1] + hex(0.4 * a));
    d.addColorStop(1, MOOD[bgW][1] + "00");
    x.fillStyle = d;
    x.fillRect(0, 0, 4, 256);
    air = c;
  }
  if (old == String(bgW)) return;
  {
    const [c, x] = mk(48, 4),
      d = x.createLinearGradient(0, 0, 48, 0);
    d.addColorStop(0, "#05020acc");
    d.addColorStop(0.3, "#05020a55");
    d.addColorStop(1, "#05020a00");
    x.fillStyle = d;
    x.fillRect(0, 0, 48, 4);
    side = c;
  }
  deep = deepArt(mk);
  if (!rimP) {
    rimP = new Path2D();
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * TAU,
        k = 1 + 0.09 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 5);
      rimP[i ? "lineTo" : "moveTo"](Math.cos(a) * 92 * k, Math.sin(a) * 58 * k);
    }
  }
}
// what you see through the openings in the floor, far below
function deepArt(mk) {
  const [c, x] = mk(300, 260);
  let sd = 9 + bgW * 77;
  const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647,
    E = (c, a, b, p, q, k = 0) => {
      x.fillStyle = c;
      x.beginPath();
      x.ellipse(a, b, p, q, k, 0, TAU);
      x.fill();
    },
    C = [
      ["#0b2436", "#14506a", "#7fe0d0"],
      ["#0d3a5c", "#2a86b0", "#dff6ff"],
      ["#5a1204", "#d8480f", "#ffd45e"],
      ["#070414", "#3b1f7a", "#ffffff"],
      ["#120e06", "#5a4822", "#e0b850"],
      ["#1a0208", "#6a0a1c", "#ff5a6e"],
    ][bgW];
  if (bgW > 5) return wdDeep(c, x, r, E);
  x.fillStyle = C[0];
  x.fillRect(0, 0, 300, 260);
  if (bgW == 4) {
    for (let i = 0; i < 9; i++) {
      const q = 24 + r() * 34;
      x.save();
      x.translate(r() * 300, r() * 260);
      x.rotate(r() * 3);
      x.fillStyle = i % 2 ? C[1] : "#3c3016";
      for (let k = 0; k < 10; k++) {
        x.rotate(TAU / 10);
        x.fillRect(-q * 0.14, -q * 1.16, q * 0.28, q * 0.3);
      }
      E(x.fillStyle, 0, 0, q, q);
      E(C[0], 0, 0, q * 0.55, q * 0.55);
      E("#8a743c", 0, 0, q * 0.2, q * 0.2);
      x.restore();
    }
    return c;
  }
  for (let i = 0; i < 22; i++) E(C[1] + (i % 2 ? "66" : "44"), r() * 300, r() * 260, 20 + r() * 50, 8 + r() * 18, r());
  if (bgW == 0 || bgW == 5) {
    E(C[2] + "18", 150, 130, 46, 46);
    E(bgW ? "#8a2438" : "#3f7f86", 150, 130, 24, 24);
    if (bgW == 0) for (let i = 0; i < 12; i++) E("#2f7a4a", r() * 300, r() * 260, 8 + r() * 6, 5, r());
  }
  for (let i = 0; i < 46; i++) {
    const z = bgW == 3 ? 0.6 + r() * 1.8 : 1 + r() * 2.4;
    E(C[2] + (bgW == 1 ? "88" : "cc"), r() * 300, r() * 260, bgW == 2 || bgW == 1 ? z * 5 : z, z);
  }
  return c;
}
// the shaft of the Lantern Climb (climb.js) moves down under you: points to a metre, and how far the ground has gone by
const NWM = 40,
  nwIn = () => run?.lc,
  nwOff = () => (run?.lc ? run.lc.h * NWM : 0);
function floor() {
  airs();
  const y0 = cam - ((((cam - nwOff()) % TH) + TH) % TH);
  for (let y = y0; y < cam + H; y += TH) g.drawImage(run?.sd && sdSee ? sdFloor() : bg, 0, y, W, TH);
  g.drawImage(air, 0, FT, W, K - FT);
  // openings in the floor, one per screen. What is below them moves slower than you do
  const n = nwIn() ? 0 : Math.round(LEN), // the shaft of the Lantern Climb has its own marks
    h = (K - FT) / Math.max(1, n);
  if (n > 1 && !(run?.sd && sdSee))
    for (let j = 0; j < n; j++) {
      const y = FT + (j + 0.5 + 0.18 * Math.sin(j * 5 + bgW)) * h,
        x = j % 2 ? 96 : 294;
      if (y < cam - 80 || y > cam + H + 80) continue;
      g.save();
      g.translate(x, y);
      g.lineJoin = "round";
      g.strokeStyle = THEME[bgW].lip;
      g.lineWidth = 13;
      g.stroke(rimP);
      g.clip(rimP);
      g.globalAlpha = 0.8;
      g.drawImage(deep, -150, -130 + cl(((cam + H / 2 - y) / H) * 74, -60, 60));
      g.globalAlpha = 1;
      // the near lip hides the top of the hole, which is what makes it look deep
      g.strokeStyle = "#05020a99";
      g.lineWidth = 22;
      g.translate(0, 8);
      g.stroke(rimP);
      g.restore();
      g.save();
      g.translate(x, y);
      g.strokeStyle = THEME[bgW].b;
      g.lineWidth = 3;
      g.stroke(rimP);
      g.restore();
    }
  // lanterns on both sides mark each screen you have travelled
  for (let j = 1; j < n; j++) {
    const y = K - j * (K - TOP);
    if (y < FT + 30 || y < cam - 40 || y > cam + H + 40) continue;
    g.globalAlpha = 0.3;
    ln(world().ui, 1.5, 16, y, W - 16, y);
    g.globalAlpha = 1;
    for (const x of [XL + 9, XR - 9]) {
      box("#120a1c", x - 4, y - 4, 8, 22, 3);
      box(THEME[bgW].b, x - 3, y - 3, 6, 20, 3);
      glow(world().ui, x, y - 8, 24, 0.75);
      el(x, y - 8, 4.5, 6, "#fff4d6");
    }
  }
  if (cam < FT + 90) g.drawImage(bgTop, 0, FT - TOP, W, TOP + 90);
  g.drawImage(side, 0, cam, 40, H);
  g.save();
  g.translate(W, 0);
  g.scale(-1, 1);
  g.drawImage(side, 0, cam, 40, H);
  g.restore();
  const t = THEME[bgW];
  if (cam + H > K + 10 && !nwOff()) {
    g.fillStyle = t.lip;
    g.beginPath();
    g.moveTo(-9, K + 24);
    for (let a = -9; a <= W + 22; a += 22) g.lineTo(a, K + 22 + Math.sin(a * 1.7) * 4);
    g.lineTo(W + 9, H + 20);
    g.lineTo(-9, H + 20);
    g.fill();
    for (let i = 0; i < 14; i++) el((i * 71) % W, K + 52 + ((i * 37) % 70), 18 + (i % 4) * 5, 6 + (i % 3) * 2, t.c);
  }
}

/* ---------- Twists: each one shows on the board all the time ---------- */
const seen0 = (y, m = 60) => y > cam - m && y < cam + H + m;
function edges(c, w, dash) {
  if (dash) {
    g.setLineDash([10, 14]);
    g.lineDashOffset = -T * 40;
  }
  for (const x of [XL + w / 2, XR - w / 2]) ln(c, w, x, Math.max(FT, cam - 20), x, Math.min(K, cam + H + 20));
  if (dash) g.setLineDash([]);
}
// small arrows running along both side walls. d is 1 for down, -1 for up
function runners(c, d, v = 60) {
  const a = Math.max(FT, cam),
    b = Math.min(K, cam + H),
    o = (((T * v * d) % 46) + 46) % 46;
  for (let y = a - (a % 46) + o; y < b; y += 46)
    for (const x of [XL + 10, XR - 10]) ln(c, 3, x - 6, y - 4 * d, x, y + 3 * d, x + 6, y - 4 * d);
}
function boardBack() {
  const a = Math.max(FT, cam - 10),
    b = Math.min(K, cam + H);
  if (tw("dark")) {
    g.fillStyle = "#04020acc";
    g.fillRect(0, a, W, b - a);
    glow("#5a4fa0", PX, K - 20, 190, 0.55);
    for (const e of foes) if (!e.dead && seen0(e.y)) glow("#5a4fa0", e.x, e.y, 58, 0.5);
    for (const s of shots) if (!s.sub && seen0(s.y)) glow("#8f86d8", s.x, s.y, 80, 0.4);
  }
  if (XL > 0) {
    const t = THEME[bgW];
    for (const x of [0, XR]) {
      box(t.lip, x, a - 10, XL, b - a + 20, 0);
      for (let y = a - (a % 64); y < b; y += 64) box(t.c, x + 5, y + 4, XL - 10, 56, 7);
    }
    edges("#f0cc6a", 4);
  }
  if (tw("hot")) edges("#ffb52e", 5 + Math.sin(T * 6) * 1.5);
  if (tw("wrap")) edges("#c79bff", 5, 1);
  if (tw("belt")) runners("#ffb35c", 1);
  if (tw("rush")) runners("#ff4a63", 1, 190);
  if (tw("grow")) runners("#8dffb0", -1);
  if (tw("endless"))
    for (const y of [FT + 3, K - 6])
      if (seen0(y)) {
        glow("#8fa4ff", W / 2, y, 230, 0.35);
        g.setLineDash([22, 12]);
        g.lineDashOffset = T * 50;
        ln("#8fa4ff", 6, 0, y, W, y);
        ln("#ffffff", 1.6, 0, y, W, y);
        g.setLineDash([]);
      }
  if (tw("shrink") && seen0(FT)) {
    box("#5a1020", 0, FT - 16, W, 16, 0);
    for (let x = 0; x < W; x += 26) poly("#ff6b7f", x + 2, FT - 1, x + 24, FT - 1, x + 13, FT + 13 + Math.sin(T * 5) * 2);
  }
  if (tw("shift")) {
    g.setLineDash([4, 12]);
    ln("#5fe0b0", 2.5, W / 2, a, W / 2, b);
    g.setLineDash([]);
  }
  if (curl)
    for (let y = a - (a % 150) + 40; y < b; y += 150)
      for (const x of [100, 290]) {
        const d = Math.sign(curl),
          q = T * 1.6 * d;
        g.globalAlpha = 0.32;
        g.strokeStyle = "#d9a8ff";
        g.lineWidth = 3;
        g.beginPath();
        g.arc(x, y, 26, q, q + 4.2 * d, d < 0);
        g.stroke();
        const e = q + 4.2 * d,
          px = x + Math.cos(e) * 26,
          py = y + Math.sin(e) * 26,
          n = e + (Math.PI / 2) * d;
        poly("#d9a8ff", px + Math.cos(n) * 11, py + Math.sin(n) * 11, px + Math.cos(e) * 7, py + Math.sin(e) * 7, px - Math.cos(e) * 7, py - Math.sin(e) * 7);
        g.globalAlpha = 1;
      }
  if (heavy)
    for (let i = 0; i < 9 * LEN; i++) {
      const y = FT + ((T * 150 + (i * (K - FT)) / (9 * LEN)) % (K - FT)),
        x = (i * 83) % W;
      if (seen0(y)) ln("#cfe0ff3a", 2.4, x, y, x, y + 26, x - 4, y + 20);
    }
  if (wind)
    for (let i = 0; i < 9 * LEN; i++) {
      const d = Math.sign(wind),
        x = ((((T * 230 * d + i * 97) % (W + 120)) + W + 120) % (W + 120)) - 90,
        y = FT + 30 + (i * (K - FT)) / (9 * LEN);
      if (seen0(y)) ln("#ffffff44", 2.4, x, y, x + 46, y - 3, x + 70, y + 2);
    }
  if (tw("drift")) {
    g.setLineDash([3, 9]);
    ln("#ffd45e", 3, GX - 78, K + 26, GX + 78, K + 26);
    g.setLineDash([]);
  }
  bxBack(a, b);
}
// the ghost who casts the other half of your volley, and where it will go
function twinArt() {
  const y = FT + 14;
  if (!seen0(y, 260) && LEN < 1.2) return;
  if (seen0(y)) {
    glow("#5ff5e0", PX, y, 46, 0.6 + 0.2 * Math.sin(T * 4));
    circ(PX, y, 17, "#d9fff9", 2.4, [6, 5]);
    poly("#d9fff9", PX - 11, y - 6, PX + 11, y - 6, PX + 3, y + 15);
  }
  if (mode != "aim") return;
  const p = trace(2, 0, -aim, PX, y);
  for (let i = 9 + (((T * 50) | 0) % 8); i < p.length; i += 8) if (seen0(p[i][1])) el(p[i][0], p[i][1], 2.6, 2.6, "#9ff5e8");
}
/* ---------- Pieces from boards.js ---------- */
const RAILS = new WeakMap();
const PART = {
  // side flipper: a chunky bat on a pin, it snaps up when hit
  flip(o) {
    const up = o.pop > 0 ? Math.sin(Math.min(1, o.pop / 0.3) * Math.PI) * 0.75 : 0,
      d = Math.cos(o.a) > 0 ? 1 : -1;
    g.save();
    g.translate(o.x, o.y + 5);
    g.rotate(o.a - up * d);
    poly("#00000055", 0, -13, o.l, -7, o.l, 7, 0, 13);
    g.restore();
    g.save();
    g.translate(o.x, o.y);
    g.rotate(o.a - up * d);
    g.lineJoin = "round";
    for (const [c, r] of [
      ["#7a1f4a", 13],
      ["#ff8fc0", 10],
    ]) {
      g.fillStyle = c;
      g.beginPath();
      g.arc(0, 0, r, Math.PI / 2, -Math.PI / 2);
      g.lineTo(o.l, -r * 0.62);
      g.arc(o.l, 0, r * 0.62, -Math.PI / 2, Math.PI / 2);
      g.fill();
    }
    ln("#ffe0ee", 3, 14, -4 * d, o.l - 8, -2.5 * d);
    el(0, 0, 5.5, 5.5, "#ffe9a8");
    g.restore();
    // little arrow where it will send you
    const q = (T * 1.4) % 1;
    g.globalAlpha = 0.8 * (1 - q);
    const x = o.x + Math.cos(o.a) * o.l * 0.62,
      y = o.y - 16 - q * 14;
    ln("#ff8fc0", 3, x - 7, y + 5, x, y - 2, x + 7, y + 5);
    g.globalAlpha = 1;
  },
  // slide: a glowing groove with chevrons running up it
  rail(o) {
    let P = RAILS.get(o.p);
    if (!P) {
      P = new Path2D();
      for (let i = 0; i < o.p.length; i += 2) P[i ? "lineTo" : "moveTo"](o.p[i], o.p[i + 1]);
      RAILS.set(o.p, P);
    }
    const c = ["#8dffb0", "#7fdcff", "#ffb35c", "#c79bff", "#ffd45e", "#ff7a8a", WDC, "#f0dfba"][bgW],
      n = o.p.length / 2;
    g.lineCap = g.lineJoin = "round";
    for (const [k, w] of [
      ["#00000066", 23],
      [c, 18],
      ["#0f1c33", 13],
    ]) {
      g.strokeStyle = k;
      g.lineWidth = w;
      g.stroke(P);
    }
    if (o.pop > 0) {
      g.strokeStyle = "#ffffff";
      g.globalAlpha = o.pop * 3;
      g.lineWidth = 10;
      g.stroke(P);
      g.globalAlpha = 1;
    }
    for (let i = (T * 16) % 6; i < n - 1; i += 6) {
      const j = (i | 0) * 2,
        a = Math.atan2(o.p[j + 3] - o.p[j + 1], o.p[j + 2] - o.p[j]),
        x = o.p[j],
        y = o.p[j + 1];
      if (!seen0(y, 10)) continue;
      const ca = Math.cos(a) * 5,
        sa = Math.sin(a) * 5;
      ln(c, 2.6, x - ca - sa, y - sa + ca, x + ca * 0.4, y + sa * 0.4, x - ca + sa, y - sa - ca);
    }
    // the open end you aim for
    const x = o.p[0],
      y = o.p[1],
      r = 21 + Math.sin(T * 4) * 1.5;
    glow(c, x, y, 40, 0.6);
    circ(x, y, r, "#0f1c33", 8);
    circ(x, y, r, c, 4.5);
    circ(x, y, 9, "#ffffff", 2.4);
    circ(o.p[(n - 1) * 2], o.p[(n - 1) * 2 + 1], 8, c, 4);
  },
  // veil: a thin green curtain with arrows pointing the way it opens
  veil(o) {
    const L = o.l / 2,
      q = o.pop > 0 ? o.pop * 3 : 0;
    add(1);
    g.globalAlpha = 0.3 + q * 0.5;
    box("#8dffb0", o.x - L, o.y - 3, o.l, 12, 3);
    g.globalAlpha = 1;
    add(0);
    ln("#eafff0", 4, o.x - L, o.y, o.x + L, o.y);
    g.globalAlpha = 0.85;
    const z = (T * 14) % 10;
    for (let x = o.x - L + 16; x < o.x + L - 8; x += 34) ln("#8dffb0", 2.6, x - 6, o.y + 18 - z, x, o.y + 12 - z, x + 6, o.y + 18 - z);
    g.globalAlpha = 1;
    for (const x of [o.x - L, o.x + L]) el(x, o.y, 5, 7, "#2f9f5a");
  },
  sw(o, p) {
    const left = 3 - (o.f || 0);
    for (const q of objs)
      if (q.t == "gun" && q.k == o.k) {
        g.setLineDash([2, 9]);
        g.globalAlpha = 0.75;
        ln(left ? "#ff8a7a" : "#6b6472", 3, o.x, o.y, q.x, q.y);
        g.globalAlpha = 1;
        g.setLineDash([]);
      }
    el(o.x, o.y + 5, 20, 19, "#00000055");
    el(o.x, o.y, 20, 20, "#2a2436");
    circ(o.x, o.y, 18, "#ffd45e", 2.5);
    if (left) glow("#ff4a63", o.x, o.y, 44, 0.45 + 0.2 * Math.sin(T * 5));
    el(o.x, o.y, 13 / p, 13 / p, left ? "#ff4a63" : "#6b4a55");
    el(o.x - 3, o.y - 4, 5, 3.4, left ? "#ffb0ba" : "#8a6a75", -0.5);
    for (let i = 0; i < 3; i++) el(o.x - 10 + i * 10, o.y + 26, 3.4, 3.4, i < left ? "#ffd45e" : "#4a4458");
  },
  gun(o) {
    const k = o.pop > 0 ? o.pop * 22 : 0;
    el(o.x, o.y + 7, 22, 18, "#00000055");
    g.save();
    g.translate(o.x - Math.cos(o.a) * k, o.y - Math.sin(o.a) * k);
    g.rotate(o.a);
    box("#17131f", -14, -13, 44, 26, 8);
    box("#5a5468", -12, -11, 40, 22, 7);
    box("#8d86a0", -8, -8, 34, 6, 3);
    box("#ffb35c", 21, -14, 9, 28, 3);
    el(28, 0, 3.5, 8, "#17131f");
    g.restore();
    el(o.x, o.y, 11, 11, "#a83a1c");
    el(o.x, o.y, 5, 5, "#ffd45e");
  },
  flail(o) {
    const x = o.x + Math.cos(o.a) * o.R,
      y = o.y + Math.sin(o.a) * o.R,
      v = Math.min(1, Math.abs(o.av || 0) / 6);
    g.globalAlpha = 0.28 + v * 0.3;
    circ(o.x, o.y, o.R, v ? "#ffffff" : "#d8dbe6", 2, [4, 9]);
    g.globalAlpha = 1;
    if (v) {
      const d = Math.sign(o.av);
      g.strokeStyle = "#ffffff55";
      g.lineWidth = 22;
      g.lineCap = "butt";
      g.beginPath();
      g.arc(o.x, o.y, o.R, o.a, o.a - d * v * 1.3, d > 0);
      g.stroke();
    }
    for (let i = 1; i < 6; i++) circ(o.x + ((x - o.x) * i) / 6, o.y + ((y - o.y) * i) / 6, 4, "#a8adc0", 2.4);
    el(o.x, o.y + 3, 11, 10, "#00000055");
    el(o.x, o.y, 10, 10, "#4a4f64");
    el(o.x, o.y, 5, 5, "#ff5a6e");
    el(x, y + 9, 17, 8, "#00000055");
    for (let i = 0; i < 8; i++) {
      const a = o.a + (i * TAU) / 8,
        c = Math.cos(a),
        s = Math.sin(a);
      poly("#d8dbe6", x + c * 24, y + s * 24, x + c * 13 - s * 5, y + s * 13 + c * 5, x + c * 13 + s * 5, y + s * 13 - c * 5);
    }
    el(x, y, o.br, o.br, "#3a3e50");
    el(x - 2, y - 2, o.br - 4, o.br - 4, "#686e86");
    el(x - 6, y - 7, 4.5, 3, "#eef0fa", -0.6);
  },
  vault(o, p) {
    if (o.gone) return;
    const f = 1 - o.need / o.max;
    glow("#ffd45e", o.x, o.y, 58, 0.35 + f * 0.4);
    g.save();
    g.translate(o.x + (o.pop > 0 ? Math.sin(T * 60) * 2 : 0), o.y);
    g.scale(p, p);
    el(0, 20, 25, 8, "#00000066");
    box("#5a3410", -24, -18, 48, 38, 7);
    box("#a8661a", -22, -16, 44, 15, 6);
    box("#8a4f14", -22, 1, 44, 17, 4);
    for (const x of [-17, 11]) box("#ffd45e", x, -18, 6, 38, 2);
    ln("#ffd45e", 3, -23, 0, 23, 0);
    g.restore();
    txt(o.need, o.x, o.y + 7, "#fff", 19);
    if (f) {
      g.strokeStyle = "#ffd45e";
      g.lineWidth = 4;
      g.lineCap = "round";
      g.beginPath();
      g.arc(o.x, o.y, 32, -Math.PI / 2, -Math.PI / 2 + TAU * f);
      g.stroke();
    }
  },
};
// gold star gate, a portal that makes spells stronger
function starGate(o, p) {
  for (const [x, y] of [
    [o.x, o.y],
    [o.x2, o.y2],
  ]) {
    add(1);
    glow("#ffd45e", x, y, 46, 0.75);
    add(0);
    circ(x, y, 21, "#7a5a10", 7);
    circ(x, y, 21, "#ffd45e", 4);
    el(x, y, 15, 15, "#2a1650");
    g.save();
    g.translate(x, y);
    g.rotate(T * 0.9);
    g.fillStyle = "#fff4c8";
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 5 : 12,
        a = (i * TAU) / 10;
      g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g.fill();
    g.restore();
  }
}
function gearArm(o) {
  const L = o.l / 2 + HT,
    wind = o.wd / 6;
  g.globalAlpha = 0.3;
  circ(o.x, o.y, L, "#f0cc6a", 1.6, [3, 8]);
  g.globalAlpha = 1;
  g.save();
  g.translate(o.x, o.y + 6);
  g.rotate(o.a);
  box("#00000055", -L, -HT, L * 2, HT * 2, HT);
  g.restore();
  g.save();
  g.translate(o.x, o.y);
  g.rotate(o.a);
  box("#6b5520", -L, -HT, L * 2, HT * 2, HT);
  box("#f0cc6a", -L + 4, -HT + 2, L * 2 - 8, 5, 2);
  for (const x of [-L + 9, L - 9]) el(x, 1, 4, 4, "#3a2e10");
  g.fillStyle = "#c79a34";
  for (let k = 0; k < 8; k++) {
    g.rotate(TAU / 8);
    g.fillRect(-4, -21, 8, 9);
  }
  g.restore();
  el(o.x, o.y, 16, 16, "#c79a34");
  el(o.x, o.y, 12, 12, "#2a2110");
  if (o.wd) {
    glow("#ffb52e", o.x, o.y, 20 + wind * 34, 0.4 + wind * 0.5);
    g.strokeStyle = "#ffb52e";
    g.lineWidth = 5;
    g.lineCap = "butt";
    g.beginPath();
    g.arc(o.x, o.y, 9, -Math.PI / 2, -Math.PI / 2 + TAU * wind);
    g.stroke();
  }
  el(o.x, o.y, 4, 4, "#ffe9a8");
}
function tramArt(o) {
  g.setLineDash([2, 8]);
  g.globalAlpha = 0.5;
  const p = [];
  for (const q of o.trk) p.push(q[0], q[1]);
  ln("#ffb52e", 4, ...p, p[0], p[1]);
  g.setLineDash([]);
  g.globalAlpha = 1;
  const L = o.l / 2 + HT;
  box("#00000055", o.x - L, o.y - 3, L * 2, 18, 8);
  box("#7a3a10", o.x - L, o.y - HT, L * 2, HT * 2, HT);
  box("#ffb52e", o.x - L + 3, o.y - HT + 2, L * 2 - 6, 6, 3);
  for (let i = -1; i < 2; i++) el(o.x + i * L * 0.6, o.y + 3, 3, 3, "#fff4c8");
  glow("#ffd45e", o.x - L, o.y, 14, 0.8);
  glow("#ffd45e", o.x + L, o.y, 14, 0.8);
}

/* ---------- Map ---------- */
let mapA = 1;
function minimap() {
  if (sdCut) return sdWhole(minimap);
  const m = MAP();
  if (!m || mode == "home") return;
  // it steps back when something is happening underneath it
  const under = (o) => o.x < m.x + m.w + 12 && o.y - cam > m.y - 12 && o.y - cam < m.y + m.h + 12,
    busy = !drag?.map && mode == "fire" && (shots.some(under) || foes.some(under));
  mapA += ((busy ? 0.4 : 1) - mapA) * 0.12;
  g.globalAlpha = mapA;
  const my = (y) => m.y + (cl(y - FT, 0, K - FT) / (K - FT)) * m.h,
    mx = (x) => m.x + 4 + (x / W) * (m.w - 8),
    dot = (x, y, r, c) => {
      g.fillStyle = c;
      g.beginPath();
      g.arc(mx(x), my(y), r, 0, TAU);
      g.fill();
    };
  uiPanel(m.x, m.y, m.w, m.h, 7);
  // the part you can see is lit
  const a = my(cam + TOP),
    b = my(cam + K);
  box("#4a3f66", m.x, a, m.w, Math.max(6, b - a), 5);
  for (let y = K - (K - TOP); y > FT + 40; y -= K - TOP) ln("#ffffff30", 1, m.x + 2, my(y), m.x + m.w - 2, my(y));
  for (const o of objs) {
    if (o.gone || o.hp <= 0 || o.off) continue;
    const c = PIECE[kindOf(o)].c;
    if (o.sd == 1) continue; // only your side of the board, or the map would be a tangle
    if (o.t == "bx" && bxMap(o, c, mx, my, dot)) continue;
    if (o.t == "wall" || o.t == "gate" || o.t == "veil" || o.t == "flip" || o.t == "rift") {
      const t = o.t == "flip",
        q = t ? 0 : 0.5,
        u = Math.cos(o.a || 0) * o.l,
        v = Math.sin(o.a || 0) * o.l;
      ln(c, 1.6, mx(o.x - u * q), my(o.y - v * q), mx(o.x + u * (t ? 1 : q)), my(o.y + v * (t ? 1 : q)));
    } else if (o.t == "rail") {
      const L = [];
      for (let i = 0; i < o.p.length; i += 16) L.push(mx(o.p[i]), my(o.p[i + 1]));
      if (L.length > 3) ln(c, 1.6, ...L);
    } else {
      dot(o.x, o.y, o.t == "vault" ? 3.4 : 1.7, c);
      if (o.x2 != null) dot(o.x2, o.y2, 1.7, c);
    }
  }
  for (const e of foes) {
    if (e.dead) continue;
    if (e.sw) {
      g.fillStyle = e.n <= 1 ? "#ff4a63" : "#d9ccf0";
      g.fillRect(mx(e.x) - 0.8, my(e.y) - 0.8, 1.6, 1.6);
      continue;
    }
    const c = e.k == "boss" ? "#ff4a63" : e.k == "thief" ? "#ffd45e" : e.n <= 1 ? "#ff4a63" : e.n == 2 ? "#ffb52e" : "#f3ecff",
      z = foeTier(e), // the same three sizes as on the board
      r = e.k == "boss" ? 5.5 : z > 1 ? 3.2 : z ? 2.1 : 1.5;
    if (e.sd == 1) {
      dot(e.x, e.y, r + 1.4, e.n <= 1 ? c : "#7fe3ff"); // a ring: it stands on the other side
      dot(e.x, e.y, r, "#120a1c");
      continue;
    }
    if (e.bt) dot(e.x, e.y, r + 2.6, "#ffd45e");
    if (r > 2) dot(e.x, e.y, r + 1.2, "#120a1c");
    dot(e.x, e.y, r, c);
  }
  for (const s of shots) if (!s.sub && s.y < K) dot(cl(s.x, 0, W), s.y, 1.7, COL[s.k]);
  g.strokeStyle = "#fff";
  g.lineWidth = 1.8;
  g.beginPath();
  g.roundRect(m.x, a, m.w, Math.max(6, b - a), 5);
  g.stroke();
  // you
  poly("#5ff5e0", mx(PX) - 6, m.y + m.h + 3, mx(PX) + 6, m.y + m.h + 3, mx(PX), m.y + m.h - 6);
  g.globalAlpha = 1;
}
