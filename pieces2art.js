/* Hexbound boards, part two, drawn: the pieces and twists of pieces2.js. Loaded after boardart.js. */

// a plank with a shadow, a dark edge and a light top. The look all platforms here share
function bxPlank(x, y, a, l, dark, lite, r = HT) {
  const L = l / 2 + HT;
  g.save();
  g.translate(x, y + 6);
  g.rotate(a);
  box("#00000055", -L, -HT, L * 2, HT * 2, r);
  g.restore();
  g.save();
  g.translate(x, y);
  g.rotate(a);
  box(dark, -L, -HT, L * 2, HT * 2, r);
  box(lite, -L + 3, -HT + 2, L * 2 - 6, 5, 2);
  g.restore();
}
// a dotted outline where a platform is not, but could be
function bxGhost(x, y, a, l, c, al = 0.75) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.globalAlpha = al;
  g.setLineDash([5, 6]);
  g.strokeStyle = c;
  g.lineWidth = 2;
  g.beginPath();
  g.roundRect(-l / 2 - HT, -HT, l + HT * 2, HT * 2, HT);
  g.stroke();
  g.setLineDash([]);
  g.globalAlpha = 1;
  g.restore();
}
// three chevrons that walk in direction a
function bxChev(x, y, a, c, n = 2, s = 7) {
  const u = Math.cos(a),
    v = Math.sin(a);
  for (let i = 0; i < n; i++) {
    const q = (T * 1.3 + i / n) % 1,
      d = 6 + q * 24,
      p = x + u * d,
      w = y + v * d;
    g.globalAlpha = 1 - Math.abs(q - 0.4) * 1.4;
    ln(c, 3, p - u * s - v * s, w - v * s + u * s, p, w, p - u * s + v * s, w - v * s - u * s);
  }
  g.globalAlpha = 1;
}
// little lamps that count what has been hit so far
function bxLamps(x, y, n, on, c) {
  for (let i = 0; i < n; i++) el(x + (i - (n - 1) / 2) * 9, y, 3.2, 3.2, i < on ? c : "#2a2436");
}
const bxStone = (x, y, r) => {
  el(x, y + 4, r, r * 0.8, "#00000055");
  el(x, y, r, r, "#5a5468");
  el(x - 1.5, y - 2, r - 3, r - 3.5, "#a8a2b4");
  el(x - 4, y - 5, 3, 2, "#f0ecf8", -0.5);
};
const BXART = {
  bridge(o) {
    const l = o.l - 3,
      ca = Math.cos(o.oa),
      sa = Math.sin(o.oa);
    if (o.oa > 0.1) bxGhost(o.x, o.y, 0, o.l * 2 - HT * 2, "#d9a05a", 0.35);
    for (const d of [-1, 1]) {
      const hx = o.x + d * o.l,
        ex = hx - d * ca * l,
        ey = o.y - sa * l;
      // the chain that pulls it up
      g.setLineDash([3, 4]);
      ln("#c9c2d2", 2, hx + d * 2, o.y - 30, hx - d * ca * l * 0.7, o.y - sa * l * 0.7);
      g.setLineDash([]);
      bxPlank((hx + ex) / 2, (o.y + ey) / 2, d * o.oa, l, "#6b4220", "#d9a05a", 4);
      const n = Math.round(l / 22);
      for (let i = 1; i < n; i++) el(hx - (d * ca * l * i) / n, o.y - (sa * l * i) / n + 3, 2.2, 2.2, "#3a2210");
      box("#3b3448", hx - 7, o.y - 34, 14, 46, 4);
      box("#8a8294", hx - 5, o.y - 32, 10, 6, 2);
      el(hx, o.y, 4.5, 4.5, "#ffd45e");
    }
    bxLamps(o.x, o.y + 18, 4, o.op, "#8dffb0");
  },
  rings(o) {
    const P = o.p;
    g.setLineDash([2, 9]);
    ln("#ffd45e88", 3, ...P);
    g.setLineDash([]);
    for (let i = 0; i < 3; i++) {
      const x = P[i * 2],
        y = P[i * 2 + 1],
        q = o.pop > 0 && o.lit == i ? 1 + o.pop : 1;
      glow("#ffd45e", x, y, 34 * q, 0.35 + (q > 1 ? 0.5 : 0));
      circ(x, y, 21 * q, "#7a5a10", 7);
      circ(x, y, 21 * q, q > 1 ? "#ffffff" : "#ffd45e", 3.6);
      txt(i + 1, x, y + 5, "#ffe9a8", 14);
    }
  },
  wheel(o) {
    g.globalAlpha = 0.55;
    circ(o.x, o.y, o.R, "#7fdcff", 2, [4, 8]);
    g.globalAlpha = 1;
    for (let i = 0; i < o.n; i++) {
      const a = OT * o.v + (i * TAU) / o.n,
        x = o.x + Math.cos(a) * o.R,
        y = o.y + Math.sin(a) * o.R;
      ln("#5a6f8f", 3.5, o.x, o.y, x, y);
      bxPlank(x, y, 0, 44, "#2f6f94", "#a9e6fa");
      el(x, y + 2, 3, 3, "#fff4c8");
    }
    el(o.x, o.y, 12, 12, "#2a3a55");
    el(o.x, o.y, 8, 8, "#7fdcff");
    el(o.x, o.y, 3.5, 3.5, "#fff");
  },
  blink(o) {
    g.globalAlpha = 0.5;
    g.setLineDash([2, 8]);
    ln("#c79bff", 2.5, o.x, o.y, o.x2, o.y2);
    g.setLineDash([]);
    g.globalAlpha = 1;
    bxGhost(o.x2, o.y2, o.a, o.l, "#e0c8ff");
    glow("#c79bff", o.x, o.y, 50, 0.4);
    bxPlank(o.x, o.y, o.a, o.l, "#5b2fa8", "#d9b8ff");
    poly("#ffffff", o.x, o.y - 6, o.x + 5, o.y, o.x, o.y + 6, o.x - 5, o.y);
  },
  vine(o) {
    const u = Math.cos(o.a),
      v = Math.sin(o.a),
      L = o.l / 2,
      b = o.pop > 0 ? Math.cos(o.pop * 45) * o.pop * 60 : -7, // how far it is pulled back
      ax = o.x + v * L,
      ay = o.y - u * L,
      bx = o.x - v * L,
      by = o.y + u * L,
      mx = o.x + u * b,
      my = o.y + v * b;
    for (const [x, y] of [
      [ax, ay],
      [bx, by],
    ]) {
      el(x, y + 4, 9, 8, "#00000055");
      el(x, y, 9, 9, "#4a2f1c");
      el(x, y, 5.5, 5.5, "#8a5a2c");
    }
    g.lineCap = "round";
    for (const [c, w] of [
      ["#1f4a1a", 9],
      ["#8ee05a", 5],
    ]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(ax, ay);
      g.quadraticCurveTo(mx * 2 - o.x, my * 2 - o.y, bx, by);
      g.stroke();
    }
    for (const s of [-0.5, 0.5]) el(o.x + v * L * s + u * b * 0.7, o.y - u * L * s + v * b * 0.7, 7, 3.5, "#b9f58a", o.a + s);
    bxChev(o.x, o.y, o.a, "#d9ffb8", 2);
  },
  funnel(o) {
    const a = bxSpout(o),
      nx = o.x,
      ny = o.y - BXH;
    g.globalAlpha = 0.28;
    poly("#7fdcff", o.x - BXW, o.y, o.x + BXW, o.y, nx + BXN, ny, nx - BXN, ny);
    g.globalAlpha = 1;
    // the spout and where it points
    g.save();
    g.translate(nx, ny);
    g.rotate(a);
    box("#1f5f80", -BXN, -22, BXN * 2, 26, 5);
    box("#7fdcff", -BXN + 3, -20, 6, 20, 3);
    box("#d6f3fc", -BXN - 3, -26, BXN * 2 + 6, 7, 3);
    g.restore();
    g.setLineDash([3, 9]);
    g.globalAlpha = 0.6;
    ln("#d6f3fc", 2.4, nx + Math.sin(a) * 34, ny - Math.cos(a) * 34, nx + Math.sin(a) * 82, ny - Math.cos(a) * 82);
    g.setLineDash([]);
    g.globalAlpha = 1;
    const k = Math.atan2(BXH, BXW - BXN),
      l = hyp(BXH, BXW - BXN) - 8,
      m = (BXW + BXN) / 2;
    bxPlank(o.x - m, o.y - BXH / 2, -k, l, "#1f5f80", "#7fdcff");
    bxPlank(o.x + m, o.y - BXH / 2, k, l, "#1f5f80", "#7fdcff");
    const q = (T * 1.2) % 1;
    g.globalAlpha = 0.8 * (1 - q);
    const y = o.y - 6 - q * 24;
    ln("#ffffff", 3, o.x - 8, y + 6, o.x, y - 1, o.x + 8, y + 6);
    g.globalAlpha = 1;
  },
  burst(o) {
    const f = o.lv / 6,
      w = HT + f * 3;
    if (!o.lv) bxGhost(o.x, o.y, o.a, 126, "#ff7a8a", 0.35);
    glow("#ff7a8a", o.x, o.y, 40 + f * 50, 0.2 + f * 0.5);
    g.save();
    g.translate(o.x + (o.lv > 4 && !calm ? Math.sin(T * 40) : 0), o.y);
    g.rotate(o.a);
    const L = o.l / 2 + HT;
    box("#00000055", -L, -HT + 6, L * 2, HT * 2, 5);
    box("#6e2438", -L, -w, L * 2, w * 2, 5);
    box("#ff9aa8", -L + 3, -w + 2, L * 2 - 6, 5, 2);
    for (let i = -o.lv; i <= o.lv; i += 2) ln("#ffd45e", 2.4, i * 9 - 4, -w, i * 9 + 2, 0, i * 9 - 3, w);
    g.restore();
    bxLamps(o.x, o.y + 20, 6, o.lv, "#ffd45e");
  },
  swap(o) {
    // the board's other pair, and who changes places with whom
    if (o.c) return 0;
    const q = objs.find((z) => z != o && z.bx == "swap" && z.k == o.k);
    if (!q) return 0;
    g.setLineDash([3, 10]);
    g.lineDashOffset = -T * 14;
    ln("#5ff5e066", 2.5, o.x2, o.y2, q.x2, q.y2);
    g.setLineDash([]);
    const x = (o.x2 + q.x2) / 2,
      y = (o.y2 + q.y2) / 2;
    ln("#5ff5e0", 3, x - 9, y - 4, x + 7, y - 4, x + 2, y - 9);
    ln("#5ff5e0", 3, x + 9, y + 4, x - 7, y + 4, x - 2, y + 9);
    return 0;
  },
  saw(o) {
    const c = Math.cos(o.sa),
      s = Math.sin(o.sa),
      L = o.l / 2,
      hx = o.x - o.ew * c * L * 0.84,
      hy = o.y - o.ew * s * L * 0.84,
      left = 4 - (o.f || 0);
    poly("#00000055", o.x - 15, o.y + 36, o.x + 15, o.y + 36, o.x, o.y + 6);
    poly("#5a3410", o.x - 14, o.y + 30, o.x + 14, o.y + 30, o.x, o.y);
    poly("#8a5a2c", o.x - 7, o.y + 27, o.x + 7, o.y + 27, o.x, o.y + 5);
    bxPlank(o.x, o.y, o.sa, o.l, "#7a4a1c", "#f0b86a");
    el(o.x, o.y, 5, 5, "#ffe9a8");
    if (left > 0) {
      bxStone(o.x + o.ew * c * L * 0.8, o.y + o.ew * s * L * 0.8 - 17, 10);
      // press here
      const z = (T * 1.3) % 1;
      g.globalAlpha = 1 - z * 0.7;
      ln("#ffd45e", 3, hx - 7, hy - 25 + z * 8, hx, hy - 18 + z * 8, hx + 7, hy - 25 + z * 8);
      g.globalAlpha = 1;
    }
  },
  paddle(o) {
    const v = Math.min(1, Math.abs(o.av) / 8);
    g.globalAlpha = 0.35;
    circ(o.x, o.y, o.R + HT, v ? "#ffffff" : "#8dffb0", 2, [4, 9]);
    g.globalAlpha = 1;
    if (v) glow("#8dffb0", o.x, o.y, o.R * 1.6, v * 0.6);
    bxPlank(o.x, o.y, o.pa, o.R * 2, "#1f6b4a", "#8dffb0");
    bxPlank(o.x, o.y, o.pa + Math.PI / 2, o.R * 2, "#1f6b4a", "#8dffb0");
    for (let i = 0; i < 4; i++) {
      const a = o.pa + (i * Math.PI) / 2;
      el(o.x + Math.cos(a) * o.R, o.y + Math.sin(a) * o.R, 5, 5, "#d9ffe8");
    }
    el(o.x, o.y, 13, 13, "#123f2c");
    circ(o.x, o.y, 9, "#8dffb0", 3);
    el(o.x, o.y, 3.5, 3.5, "#fff");
  },
  star(o) {
    const pull = o.f > 0,
      c = pull ? "#c9a4ff" : "#ffd45e";
    for (let i = 0; i < 4; i++) {
      const q = (i / 4 + T * 0.16) % 1;
      g.globalAlpha = 0.34 * (pull ? q : 1 - q);
      circ(o.x, o.y, o.r * (pull ? 1 - q : q) + 4, c, 2.4);
    }
    g.globalAlpha = 1;
    glow(c, o.x, o.y, 62, 0.75);
    for (let i = 0; i < 4; i++) {
      const a = (i * TAU) / 4 + 0.78,
        d = 32 + Math.sin(T * 4) * 2,
        x = o.x + Math.cos(a) * d,
        y = o.y + Math.sin(a) * d,
        z = pull ? a + Math.PI : a,
        u = Math.cos(z) * 7,
        w = Math.sin(z) * 7;
      ln("#ffffff", 3, x - u - w, y - w + u, x + u * 0.4, y + w * 0.4, x - u + w, y - w - u);
    }
    g.save();
    g.translate(o.x, o.y);
    g.rotate(T * 0.5);
    g.fillStyle = pull ? "#1a0f38" : "#fff4c8";
    g.strokeStyle = c;
    g.lineWidth = 3;
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 10 : 20,
        a = (i * TAU) / 10;
      g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();
  },
  train(o) {
    const [l, t, r, b] = bxLoop();
    for (const d of [-5, 5]) {
      g.strokeStyle = "#ffb52e55";
      g.lineWidth = 2;
      g.strokeRect(l + d, t + d, r - l - d * 2, b - t - d * 2);
    }
    for (let i = 0; i < o.n; i++) {
      const [x, y] = bxCarAt(o, i);
      if (!seen0(y, 30)) continue;
      const c = i ? "#ffb52e" : "#ff7a5a";
      bxPlank(x, y, 0, 42, "#6b3a10", c);
      el(x - 14, y + 7, 5, 5, "#2a2436");
      el(x + 14, y + 7, 5, 5, "#2a2436");
      glow("#ffe9a8", x, y - 2, 16, 0.8);
      el(x, y - 1, 3.4, 3.4, "#fff4c8");
    }
  },
  jaws(o) {
    const h = bxJaw(o),
      m = (XL + XR) / 2;
    for (const d of [-1, 1]) {
      const e = m + d * h,
        w = Math.abs((d < 0 ? XL : XR) - e);
      box("#00000055", d < 0 ? XL : e, o.y - HT + 6, w, HT * 2, 4);
      box("#6e2a22", d < 0 ? XL : e, o.y - HT, w, HT * 2, 4);
      box("#ff9f8a", (d < 0 ? XL : e) + 2, o.y - HT + 2, w - 4, 5, 2);
      box("#ffd45e", d < 0 ? e - 8 : e, o.y - 13, 8, 26, 3);
    }
    g.globalAlpha = 0.45;
    g.setLineDash([3, 9]);
    ln("#ff9f8a", 2, m - h, o.y, m + h, o.y);
    g.setLineDash([]);
    g.globalAlpha = 1;
  },
  gap(o) {
    const a = o.x - o.g,
      b = o.x + o.g;
    for (const [x, w] of [
      [XL, a - XL],
      [b, XR - b],
    ])
      if (w > 4) {
        box("#00000055", x, o.y - HT + 6, w, HT * 2, 3);
        box("#3b3448", x, o.y - HT, w, HT * 2, 3);
        box("#a79bbd", x + 2, o.y - HT + 2, w - 4, 5, 2);
        for (let i = x + 26; i < x + w - 6; i += 28) ln("#2a2436", 2, i, o.y - HT, i, o.y + HT);
      }
    for (const x of [a, b]) {
      glow("#8dffb0", x, o.y, 26, 0.6);
      box("#8dffb0", x - 4, o.y - 13, 8, 26, 3);
    }
    bxChev(o.x, o.y + 14, -Math.PI / 2, "#8dffb0", 2);
    // where it opens next
    const n = bxHole(run.r + 1);
    circ(n, o.y, 9, "#8dffb088", 2.4, [4, 4]);
  },
  brick(o) {
    const L = o.l / 2 + HT;
    if (o.hp <= 0) {
      bxGhost(o.x, o.y, 0, o.l, "#d98a6a", 0.45);
      return;
    }
    box("#00000055", o.x - L, o.y - HT + 6, L * 2, HT * 2, 3);
    box("#7a3420", o.x - L, o.y - HT, L * 2, HT * 2, 3);
    box("#d98a6a", o.x - L + 2, o.y - HT + 2, L * 2 - 4, 5, 2);
    ln("#4a1c10", 2, o.x - 12, o.y, o.x - 12, o.y + HT);
    ln("#4a1c10", 2, o.x + 12, o.y, o.x + 12, o.y + HT);
    ln("#4a1c10", 2, o.x - L, o.y, o.x + L, o.y);
    if (o.hp < o.mx) ln("#2a0f08", 2.6, o.x - 8, o.y - HT, o.x + 2, o.y - 1, o.x - 4, o.y + 3, o.x + 6, o.y + HT);
  },
  shield(o) {
    if (o.hp <= 0) return;
    const L = o.l / 2 + HT;
    g.lineCap = "round";
    for (const [c, w] of [
      ["#173a63", 13],
      ["#6fb8ff", 8],
    ]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(o.x - L + 5, o.y - 3);
      g.quadraticCurveTo(o.x, o.y + 7, o.x + L - 5, o.y - 3);
      g.stroke();
    }
    for (let i = 0; i < o.hp; i++) el(o.x + (i - (o.hp - 1) / 2) * 9, o.y + 1.5, 2.6, 2.6, "#ffffff");
  },
  pit(o, p) {
    glow("#ff4a63", o.x, o.y, 46 * p, 0.45);
    circ(o.x, o.y, o.r + 1, "#5a1020", 7);
    el(o.x, o.y, o.r, o.r, "#0a0206");
    for (let i = 0; i < 3; i++) {
      const q = 1 - ((T * 0.35 + i / 3) % 1);
      g.globalAlpha = q * 0.8;
      g.strokeStyle = "#ff4a63";
      g.lineWidth = 2;
      g.beginPath();
      g.arc(o.x, o.y, 3 + q * (o.r - 5), T * 2 + i * 2, T * 2 + i * 2 + 4);
      g.stroke();
    }
    g.globalAlpha = 1;
    circ(o.x, o.y, o.r + 1, "#ff6b7f", 2.4, [7, 6]);
  },
};
// returns 1 when the piece is fully drawn
function bxArt(o, p) {
  if (o.off) {
    bxGhost(o.x, o.y, o.a, o.l, "#cfc6ff", 0.6);
    return 1;
  }
  if (o.qt) {
    // the pin it turns on, and where it will stand next
    bxGhost(o.x, o.y, o.a + Math.PI / 2, o.l, "#ffd45e", 0.3);
    if (!(o.hp <= 0)) wallArt(o);
    el(o.x, o.y, 9, 9, "#7a5a10");
    el(o.x, o.y, 6, 6, "#ffd45e");
    return 1;
  }
  const f = BXART[o.bx];
  return f ? (f(o, p) ?? 1) : 0;
}

/* ---------- Twists that are not pieces ---------- */
function bxBack(a, b) {
  if (bxWind) {
    const m = (FT + K) / 2,
      n = Math.round(10 * LEN);
    for (let i = 0; i < n; i++) {
      const y = FT + 24 + (i * (K - FT - 30)) / n;
      if (!seen0(y)) continue;
      const d = Math.sign(y < m ? bxWind : -bxWind),
        x = ((((T * 210 * d + i * 97) % (W + 120)) + W + 120) % (W + 120)) - 60;
      ln("#ffffff4d", 2.4, x - d * 34, y - 3, x, y, x + d * 28, y + 3);
      ln("#ffffff66", 2.4, x + d * 20, y - 5, x + d * 29, y + 3, x + d * 18, y + 9);
    }
    if (seen0(m)) {
      g.setLineDash([12, 10]);
      ln("#8fe3ff88", 2.5, 0, m, W, m);
      g.setLineDash([]);
    }
  }
  if (tw("bxcorner"))
    for (const x of BXC) {
      const on = Math.abs(PX - x) < 2;
      glow("#ffd45e", x, K + 26, on ? 60 : 34, on ? 0.6 : 0.3);
      circ(x, K + 26, 26, on ? "#ffd45e" : "#ffd45e88", 2.6, on ? null : [5, 6]);
    }
  if (tw("bxhall")) {
    const t = THEME[bgW],
      left = XL > 0,
      x0 = left ? 0 : XR;
    if (!left) {
      box(t.lip, XR, a - 10, W - XR, b - a + 20, 0);
      for (let y = a - (a % 64); y < b; y += 64) box(t.c, XR + 5, y + 4, W - XR - 10, 56, 7);
      edges("#f0cc6a", 4);
    }
    // the side it jumps to
    const d = left ? -1 : 1;
    for (let y = a - (a % 128) + 32; y < b; y += 128) bxChev(x0 + 48 - d * 16, y, d > 0 ? 0 : Math.PI, "#f0cc6a", 2);
  }
  if (tw("bxrows")) {
    const h = bxBand();
    for (let y = K; y > FT + 8; y -= h) {
      if (!seen0(y - h / 2, h)) continue;
      const d = bxSlide(y - h / 2) > 0 ? 0 : Math.PI;
      g.globalAlpha = 0.5;
      ln("#5fe0b0", 2, 0, y, W, y);
      g.globalAlpha = 1;
      if (y - h / 2 > FT) for (const x of [XL + 16, XR - 16]) bxChev(x - Math.cos(d) * 14, y - h / 2, d, "#5fe0b0", 2);
    }
  }
}
// pieces on the map. Returns 1 when drawn
function bxMap(o, c, mx, my, dot) {
  const k = o.bx;
  if (k == "bridge") ln(c, 1.6, mx(o.x - o.l), my(o.y), mx(o.x + o.l), my(o.y));
  else if (k == "saw") ln(c, 1.6, mx(o.x - o.l / 2), my(o.y), mx(o.x + o.l / 2), my(o.y));
  else if (k == "vine") ln(c, 1.6, mx(o.x + (Math.sin(o.a) * o.l) / 2), my(o.y - (Math.cos(o.a) * o.l) / 2), mx(o.x - (Math.sin(o.a) * o.l) / 2), my(o.y + (Math.cos(o.a) * o.l) / 2));
  else if (k == "rings") for (let i = 0; i < 6; i += 2) dot(o.p[i], o.p[i + 1], 1.5, c);
  else if (k == "jaws") {
    const h = bxJaw(o);
    ln(c, 1.6, mx(XL), my(o.y), mx((XL + XR) / 2 - h), my(o.y));
    ln(c, 1.6, mx((XL + XR) / 2 + h), my(o.y), mx(XR), my(o.y));
  } else if (k == "gap") {
    if (o.x - o.g > XL) ln(c, 1.6, mx(XL), my(o.y), mx(o.x - o.g), my(o.y));
    if (o.x + o.g < XR) ln(c, 1.6, mx(o.x + o.g), my(o.y), mx(XR), my(o.y));
  } else if (k == "train")
    for (let i = 0; i < o.n; i++) {
      const p = bxCarAt(o, i);
      dot(p[0], p[1], 1.6, c);
    }
  else return 0;
  return 1;
}
