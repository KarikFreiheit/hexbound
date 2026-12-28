/* Hexbound: everything drawn on the canvas, then the main loop. */
const el = (x, y, a, b, c, r = 0) => {
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(x, y, a, b, r, 0, TAU);
  g.fill();
};
const poly = (c, ...p) => {
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  g.fill();
};
const box = (c, x, y, w, h, r = 4) => {
  g.fillStyle = c;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
};
const ln = (c, w, ...p) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.lineCap = g.lineJoin = "round";
  g.beginPath();
  g.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  g.stroke();
};
const circ = (x, y, r, c, w, dash) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  if (dash) g.setLineDash(dash);
  g.beginPath();
  g.arc(x, y, Math.max(0.5, r), 0, TAU);
  g.stroke();
  if (dash) g.setLineDash([]);
};
const txt = (s, x, y, c, z, f = 800) => {
  g.font = cf(z, f);
  g.textAlign = "center";
  g.lineJoin = "round";
  g.strokeStyle = "#120a1c";
  g.lineWidth = z * 0.26;
  g.strokeText(s, x, y);
  g.fillStyle = c;
  g.fillText(s, x, y);
};
const glows = {};
function glow(c, x, y, r, a = 1) {
  if (c.length == 4) c = "#" + c[1] + c[1] + c[2] + c[2] + c[3] + c[3]; // #fff would make a colour that does not exist
  let q = glows[c];
  if (!q) {
    q = glows[c] = document.createElement("canvas");
    q.width = q.height = 96;
    const k = q.getContext("2d"),
      d = k.createRadialGradient(48, 48, 0, 48, 48, 48);
    d.addColorStop(0, c);
    d.addColorStop(0.25, c + "aa");
    d.addColorStop(0.6, c + "30");
    d.addColorStop(1, c + "00");
    k.fillStyle = d;
    k.fillRect(0, 0, 96, 96);
  }
  g.globalAlpha = a;
  g.drawImage(q, x - r, y - r, r * 2, r * 2);
  g.globalAlpha = 1;
}
const THEME = [
  { a: "#3b1f3f", b: "#4a2849", c: "#2c1733", lip: "#23122b", dust: "#ffd27a", grunt: "#e8784a" },
  { a: "#1e4a5e", b: "#2c6278", c: "#153846", lip: "#0f2a36", dust: "#ffffff", grunt: "#cfeaf5" },
  { a: "#4a1a16", b: "#5e241b", c: "#341010", lip: "#240a0a", dust: "#ff9a3c", grunt: "#e0533a" },
  { a: "#17122e", b: "#231b42", c: "#0e0a20", lip: "#090616", dust: "#c9a4ff", grunt: "#8f78e8" },
  { a: "#3d3420", b: "#524628", c: "#2a2415", lip: "#1c180d", dust: "#ffe07a", grunt: "#d9a83a" },
  { a: "#3a1020", b: "#50182c", c: "#260a16", lip: "#18060e", dust: "#ff7a8a", grunt: "#b0384f" },
  { a: "#182a50", b: "#223a68", c: "#101d3c", lip: "#0a1229", dust: "#d8ff6a", grunt: "#a9c0ea" },
  { a: "#2c1d17", b: "#3c2a20", c: "#1d130f", lip: "#120b08", dust: "#f0dfba", grunt: "#7f7fd0" },
];

const TH = 640;
let bg,
  bgTop,
  bgW = 0;
// the floor is a repeating tile, so a board can be any length; the far end and your edge are drawn once
function ground(w = run ? run.w : S.w0 - 1) {
  bgW = w;
  fxFoeReset();
  const t = THEME[w];
  let sd;
  const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  let x;
  const E = (c, a, b, p, q, k = 0) => {
      x.fillStyle = c;
      x.beginPath();
      x.ellipse(a, b, p, q, k, 0, TAU);
      x.fill();
    },
    P = (c, ...p) => {
      x.fillStyle = c;
      x.beginPath();
      x.moveTo(p[0], p[1]);
      for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]);
      x.fill();
    };
  const mkc = (h) => {
    const c = document.createElement("canvas");
    c.width = W * 2;
    c.height = h * 2;
    x = c.getContext("2d");
    x.scale(2, 2);
    return c;
  };
  bg = mkc(TH);
  x.fillStyle = t.a;
  x.fillRect(0, 0, W, TH);
  const Yr = () => r() * TH;
  for (const off of w == 2 ? [0] : [-TH, 0, TH]) {
    sd = 77 + w * 991;
    x.save();
    x.translate(0, off);
    if (w == 0) {
      for (let i = 0; i < 70; i++)
        E(i % 2 ? t.b + "88" : t.c + "88", r() * W, Yr(), 18 + r() * 34, 7 + r() * 12, r());
      for (let i = 0; i < 150; i++) {
        const a = r() * W,
          y = Yr();
        x.strokeStyle = ["#6d3a5e", "#8a4a63", "#55305a"][i % 3];
        x.lineWidth = 1.8;
        x.lineCap = "round";
        for (const d of [-4, 0, 4]) {
          x.beginPath();
          x.moveTo(a, y);
          x.lineTo(a + d, y - 6 - r() * 5);
          x.stroke();
        }
      }
      for (let i = 0; i < 20; i++) {
        const a = r() < 0.5 ? r() * 46 : W - r() * 46,
          y = Yr(),
          s = 3 + r() * 5;
        x.fillStyle = "#e7cdb8";
        x.fillRect(a - s * 0.3, y, s * 0.6, s * 1.3);
        x.fillStyle = ["#ff8f5a", "#ffb35c", "#5fd6c4"][i % 3];
        x.beginPath();
        x.arc(a, y, s, Math.PI, TAU);
        x.fill();
      }
    }
    if (w == 1) {
      for (let i = 0; i < 26; i++)
        E("#e8f6fb" + (i % 2 ? "22" : "33"), r() * W, Yr(), 26 + r() * 50, 9 + r() * 16, r() * 0.4);
      x.strokeStyle = "#9fdcef55";
      x.lineWidth = 1.6;
      for (let i = 0; i < 22; i++) {
        let a = r() * W,
          y = Yr();
        x.beginPath();
        x.moveTo(a, y);
        for (let k = 0; k < 4; k++) x.lineTo((a += r() * 44 - 22), (y += r() * 28));
        x.stroke();
      }
      for (let i = 0; i < 16; i++) {
        const a = r() < 0.5 ? r() * 34 : W - r() * 34,
          y = Yr(),
          h = 14 + r() * 22;
        P("#8fd4ea", a - 6, y, a - 1, y - h, a + 5, y);
        P("#d6f3fc", a - 6, y, a - 1, y - h, a - 1, y);
      }
    }
    if (w == 2) {
      for (let j = 0, y = 0; y < TH; y += 53.34, j++)
        for (let a = -(j % 2) * 34; a < W; a += 68) {
          x.fillStyle = [t.a, t.b, "#531f18"][(r() * 3) | 0];
          x.beginPath();
          x.roundRect(a + 2, y + 2, 64, 49, 5);
          x.fill();
          E("#2c0d0c", a + 8, y + 8, 2, 2);
          E("#2c0d0c", a + 60, y + 45, 2, 2);
        }
      for (let i = 0; i < 9; i++) {
        let a = r() * W,
          y = 20 + r() * (TH - 170);
        const p = [[a, y]];
        for (let k = 0; k < 5; k++) p.push([(a += r() * 46 - 23), (y += 8 + r() * 18)]);
        for (const [c, l] of [
          ["#ff5a1f55", 11],
          ["#ff8a2c", 4],
          ["#ffe07a", 1.6],
        ]) {
          x.strokeStyle = c;
          x.lineWidth = l;
          x.lineCap = x.lineJoin = "round";
          x.beginPath();
          p.forEach((v, i) => (i ? x.lineTo(...v) : x.moveTo(...v)));
          x.stroke();
        }
      }
    }
    if (w == 4) {
      for (let j = 0, y = 0; y < TH; y += 80, j++)
        for (let a = 0; a < W; a += 78) {
          x.fillStyle = [t.a, t.b, "#463b22"][(r() * 3) | 0];
          x.beginPath();
          x.roundRect(a + 1.5, y + 1.5, 75, 77, 3);
          x.fill();
          for (const q of [
            [7, 7],
            [71, 7],
            [7, 73],
            [71, 73],
          ])
            E("#7a6838", a + q[0], y + q[1], 2, 2);
        }
      for (let i = 0; i < 9; i++) {
        const a = r() * W,
          y = Yr(),
          q = 20 + r() * 34,
          n = 10;
        x.save();
        x.translate(a, y);
        x.rotate(r() * 3);
        x.fillStyle = i % 2 ? "#6b5a2f" : "#5a4b27";
        for (let k = 0; k < n; k++) {
          x.rotate(TAU / n);
          x.fillRect(-q * 0.14, -q * 1.16, q * 0.28, q * 0.3);
        }
        x.beginPath();
        x.arc(0, 0, q, 0, TAU);
        x.fill();
        x.fillStyle = t.c;
        x.beginPath();
        x.arc(0, 0, q * 0.55, 0, TAU);
        x.fill();
        x.fillStyle = "#8a743c";
        x.fillRect(-q * 0.5, -3, q, 6);
        x.fillRect(-3, -q * 0.5, 6, q);
        x.beginPath();
        x.arc(0, 0, q * 0.18, 0, TAU);
        x.fill();
        x.restore();
      }
    }
    if (w == 5) {
      for (let j = 0, y = 0; y < TH; y += 40, j++)
        for (let a = -(j % 2) * 32; a < W; a += 64) {
          x.fillStyle = [t.a, t.b, "#451325", "#33101d"][(r() * 4) | 0];
          x.beginPath();
          x.roundRect(a + 1.5, y + 1.5, 61, 37, 4);
          x.fill();
        }
      x.globalAlpha = 0.55;
      x.fillStyle = "#7a1a30";
      x.fillRect(W / 2 - 44, 0, 88, TH);
      x.fillStyle = "#c9902f";
      x.fillRect(W / 2 - 38, 0, 3, TH);
      x.fillRect(W / 2 + 35, 0, 3, TH);
      x.globalAlpha = 1;
      for (let i = 0; i < 12; i++) {
        const a = r() < 0.5 ? r() * 40 : W - r() * 40,
          y = Yr();
        x.strokeStyle = "#4a6a3a";
        x.lineWidth = 2.4;
        x.beginPath();
        x.moveTo(a, y);
        x.quadraticCurveTo(a + r() * 30 - 15, y - 14, a + r() * 20 - 10, y - 26);
        x.stroke();
        for (let k = 0; k < 3; k++)
          E(["#e0405e", "#b01f3a", "#ff7a8a"][k], a + r() * 20 - 10, y - 10 - r() * 18, 4.4 - k, 4 - k);
      }
    }
    if (w > 5) wdTile(w, x, r, E, P, Yr, t);
    if (w == 3) {
      for (const [c, n] of [
        ["#3d2a7a", 5],
        ["#5a2a70", 4],
        ["#1f3f78", 4],
      ])
        for (let i = 0; i < n; i++) {
          const a = r() * W,
            y = Yr(),
            q = 70 + r() * 80,
            d = x.createRadialGradient(a, y, 0, a, y, q);
          d.addColorStop(0, c + "88");
          d.addColorStop(1, c + "00");
          x.fillStyle = d;
          x.fillRect(a - q, y - q, q * 2, q * 2);
        }
      for (let i = 0; i < 190; i++)
        E(["#fff", "#ffe07a", "#c9a4ff"][i % 3], r() * W, Yr(), 0.5 + r() * 1.4, 0.5 + r() * 1.4);
      x.strokeStyle = "#ffe07a55";
      x.lineWidth = 1.3;
      for (let i = 0; i < 6; i++) {
        let a = 30 + r() * (W - 60),
          y = Yr();
        for (let k = 0; k < 4; k++) {
          const a2 = a + r() * 90 - 45,
            y2 = y + r() * 70 - 30;
          x.beginPath();
          x.moveTo(a, y);
          x.lineTo(a2, y2);
          x.stroke();
          E("#ffe07a", a, y, 2.4, 2.4);
          a = a2;
          y = y2;
        }
        E("#ffe07a", a, y, 2.4, 2.4);
      }
    }
    x.restore();
  }
  sd = 5 + w * 31;
  bgTop = mkc(TOP + 90);
  const q = x.createLinearGradient(0, TOP - 10, 0, TOP + 90);
  q.addColorStop(0, t.c);
  q.addColorStop(1, t.c + "00");
  x.fillStyle = q;
  x.fillRect(0, 0, W, TOP + 90);
  x.fillStyle = t.lip;
  x.fillRect(0, 0, W, TOP - 26);
  if (w == 0)
    for (let i = 0; i < 13; i++) {
      const a = i * 33 - 4,
        h = 34 + r() * 26;
      E(t.lip, a, 38 + h * 0.4, 26 + r() * 12, h);
      E("#54294f", a + 4, 30 + h * 0.3, 17, h * 0.7);
    }
  if (w == 1)
    for (let i = 0; i < 9; i++) {
      const a = i * 50 - 6,
        h = 30 + r() * 30;
      P("#1f5a72", a - 44, TOP, a, TOP - h - 6, a + 44, TOP);
      P(
        "#dff3fa",
        a - 12,
        TOP - h * 0.72,
        a,
        TOP - h - 6,
        a + 12,
        TOP - h * 0.72,
        a + 4,
        TOP - h * 0.62,
        a - 3,
        TOP - h * 0.7,
      );
    }
  if (w == 2) {
    x.fillStyle = t.lip;
    x.fillRect(0, 0, W, TOP);
    for (let i = 0; i < 7; i++) {
      const a = i * 62 + 10;
      x.fillStyle = "#3b1512";
      x.fillRect(a, 8, 40, TOP - 8);
      x.fillStyle = "#ff7a2c";
      x.beginPath();
      x.roundRect(a + 9, 50, 22, TOP - 50, [11, 11, 0, 0]);
      x.fill();
      x.fillStyle = "#ffd45e";
      x.beginPath();
      x.roundRect(a + 14, 64, 12, TOP - 64, [6, 6, 0, 0]);
      x.fill();
    }
  }
  if (w == 3) for (let i = 0; i < 60; i++) E("#fff", r() * W, r() * TOP, 0.6 + r() * 1.3, 0.6 + r() * 1.3);
  if (w == 4)
    for (let i = 0; i < 8; i++) {
      const a = i * 56,
        h = 30 + r() * 34;
      x.fillStyle = "#5a4b27";
      x.fillRect(a, TOP - h, 34, h);
      P("#7a6838", a - 4, TOP - h, a + 17, TOP - h - 18, a + 38, TOP - h);
      E("#ffd45e", a + 17, TOP - h + 13, 6, 6);
    }
  if (w == 5) {
    E("#ff5a6e44", W / 2, 52, 60, 60);
    E("#ff5a6e", W / 2, 52, 36, 36);
    E("#d93a50", W / 2 - 10, 44, 8, 6);
    E("#d93a50", W / 2 + 12, 60, 6, 5);
    x.fillStyle = "#18060e";
    for (let i = 0; i < 9; i++) {
      const a = i * 48 - 8,
        h = 26 + r() * 26;
      x.fillRect(a, TOP - h, 30, h);
      for (let k = 0; k < 3; k++) x.fillRect(a + k * 12 - 1, TOP - h - 7, 7, 9);
    }
  }
  if (w > 5) wdFar(w, x, r, E, P, t);
  dust = Array.from({ length: calm ? 8 : 26 }, () => ({
    x: R() * W,
    y: R() * H,
    s: rr(0.5, 1.4),
    p: R() * 9,
  }));
}

function wallArt(w) {
  const L = w.l / 2 + HT;
  g.save();
  g.translate(w.x, w.y + 6);
  g.rotate(w.a);
  box("#00000055", -L, -HT, L * 2, HT * 2, HT);
  g.restore();
  g.save();
  g.translate(w.x, w.y);
  g.rotate(w.a);
if (w.hp != null) {
    const q = run.w == 1 ? ["#7fcbe4", "#d6f3fc", "#1e4a5e"] : ["#8a8294", "#c9c2d2", "#2a2436"];
    box(q[0], -L, -HT, L * 2, HT * 2, 4);
    box(q[1], -L + 2, -HT + 2, L * 2 - 4, 5, 2);
    // cracked from the start, so you can tell it will break
    const n = w.mx - w.hp + 1;
    for (let i = 0; i < n; i++)
      ln(q[2], 1.8, -L + 14 + i * 15, -HT, -L + 20 + i * 15, 0, -L + 12 + i * 15, HT);
  } else if (run.w == 0) {
    for (let i = -4; i <= 4; i++) {
      const a = (i * L) / 4.6;
      poly("#8a5a6a", a - 4, -6, a + 2, -17 + (i % 2) * 3, a + 5, -5);
      poly("#8a5a6a", a - 4, 6, a - 1, 17 - (i % 2) * 3, a + 5, 5);
    }
    box("#5e3448", -L, -HT, L * 2, HT * 2, HT);
    ln("#8f5468", 3, -L + 8, -2, -L * 0.3, 2, L * 0.3, -3, L - 8, 1);
  } else {
    const m = [
      0,
      ["#5fa9c6", "#e8f8fd"],
      ["#6f6a78", "#a8a2b4"],
      ["#5b4a9c", "#a994ff"],
      ["#8a743c", "#f0cc6a"],
      ["#6e2438", "#d9788a"],
      ["#6880b4", "#e4efff"],
      ["#8a4a30", "#f0c98a"],
    ][run.w];
    box(m[0], -L, -HT, L * 2, HT * 2, run.w == 1 ? 3 : HT);
    box(m[1], -L + 4, -HT + 2, L * 2 - 8, 4, 2);
    el(0, 0, 5, 5, m[1]);
    if (run.w == 2)
      for (let i = -2; i <= 2; i++) el(i * 20 + ((T * 30 * (w.v || 1)) % 20) - 10, 3, 2, 2, "#2c0d0c");
  }
  g.restore();
}
function objArt(o) {
  if (o.wzs) return w6StoneArt(o); // Mort's headstones
  const p = o.pop > 0 ? 1 + o.pop : 1;
  if ((o.bx || o.off != null || o.qt) && bxArt(o, p)) return;
  if (PART[o.t]) {
    PART[o.t](o, p);
    return;
  }
  if (o.t == "wall") {
    if (o.tick) gearArm(o);
    else if (o.trk) tramArt(o);
    else if (o.pg != null) pageArt(o);
    else if (!(o.hp <= 0)) wallArt(o);
    return;
  }
  if (o.amp) {
    starGate(o, p);
    return;
  }
  if (o.t == "keg") {
    if (o.gone) return;
    el(o.x, o.y + 13, 14, 5, "#00000055");
    box("#a3472a", o.x - 12, o.y - 15, 24, 30, 7);
    ln("#ffb52e", 3, o.x - 12, o.y - 7, o.x + 12, o.y - 7);
    ln("#ffb52e", 3, o.x - 12, o.y + 8, o.x + 12, o.y + 8);
    poly("#ffe07a", o.x, o.y - 6, o.x + 5, o.y + 4, o.x - 5, o.y + 4);
    return;
  }
  if (o.t == "bump") {
    el(o.x, o.y + o.r * 0.7, o.r, o.r * 0.4, "#00000055");
    const r = o.r * p,
      m = [
        ["#d94f3a", "#ff8f5a", "#ffe9d0"],
        ["#4aa3c9", "#a9e6fa", "#fff"],
        ["#a83a1c", "#ff8a2c", "#ffd45e"],
        ["#6a4fc9", "#a994ff", "#ffe9a8"],
        ["#8a6a1c", "#f0cc6a", "#fff4d6"],
        ["#7a1f35", "#ff5a6e", "#ffd0d6"],
        ["#2f5aa8", "#8fc4ff", "#eaffb0"],
        ["#7a1626", "#d8485a", "#ff9a8a"],
      ][run.w];
    g.globalCompositeOperation = "lighter";
    glow(m[1], o.x, o.y, r * 2, 0.35);
    g.globalCompositeOperation = "source-over";
    el(o.x, o.y, r, r, m[0]);
    el(o.x, o.y - 2, r * 0.84, r * 0.82, m[1]);
    for (const q of [
      [-0.35, -0.3, 0.2],
      [0.35, -0.1, 0.16],
      [-0.1, 0.35, 0.17],
      [0.1, -0.55, 0.12],
    ])
      el(o.x + q[0] * r, o.y + q[1] * r, q[2] * r, q[2] * r * 0.9, m[2]);
    return;
  }
  g.globalCompositeOperation = "lighter";
  if (o.t == "portal") {
    const c = o.c ? "#ffb52e" : "#c79bff";
    for (const [x, y] of [
      [o.x, o.y],
      [o.x2, o.y2],
    ]) {
      glow(c, x, y, 44, 0.7);
      for (let i = 0; i < 3; i++) {
        g.strokeStyle = c;
        g.lineWidth = 3.4 - i;
        g.beginPath();
        g.ellipse(x, y, 22 - i * 5, 22 - i * 5, 0, T * (2 + i) + i * 2, T * (2 + i) + i * 2 + 4.4);
        g.stroke();
      }
    }
  }
  if (o.t == "rune") {
    glow("#ffb52e", o.x, o.y, 40 * p, 0.55 + 0.15 * Math.sin(T * 3));
    circ(o.x, o.y, 22 * p, "#ffb52e", 2.4);
    g.save();
    g.translate(o.x, o.y);
    g.rotate(T * 0.6);
    ln("#ffd45e", 2.4, 0, -15, 11, 0, 0, 15, -11, 0, 0, -15);
    ln("#ffd45e", 2.4, -5, 0, 5, 0);
    g.restore();
  }
  if (o.t == "gate") {
    const L = o.l / 2,
      q = o.pop > 0 ? 1 + o.pop * 2 : 1;
    g.globalAlpha = 0.35 + 0.15 * Math.sin(T * 4);
    box("#5ff5e0", o.x - L, o.y - 9 * q, o.l, 18 * q, 5);
    g.globalAlpha = 1;
    glow("#5ff5e0", o.x - L, o.y, 16);
    glow("#5ff5e0", o.x + L, o.y, 16);
    add(0);
    box("#d9fff9", o.x - L - 4, o.y - 11, 8, 22, 3);
    box("#d9fff9", o.x + L - 4, o.y - 11, 8, 22, 3);
    txt("x" + (o.m || 2), o.x, o.y + 6, "#fff", 17);
  }
  if (o.t == "kick") {
    glow("#5ff5e0", o.x, o.y, 36 * p, 0.5);
    circ(o.x, o.y, 21 * p, "#5ff5e0", 3);
    g.save();
    g.translate(o.x, o.y);
    g.rotate(o.a);
    for (let i = 0; i < 2; i++) {
      const z = ((T * 22 + i * 11) % 22) - 11;
      g.globalAlpha = 1 - Math.abs(z) / 13;
      ln("#fff", 3.6, z - 4, -7, z + 4, 0, z - 4, 7);
    }
    g.globalAlpha = 1;
    g.restore();
  }
  if (o.t == "prism") {
    glow("#ffffff", o.x, o.y, 38 * p, 0.45);
    g.save();
    g.translate(o.x, o.y);
    g.rotate(T * 0.5);
    g.globalAlpha = 0.75;
    poly("#7fdcff", 0, -18 * p, 16 * p, 10, 0, 3);
    poly("#ff8fc0", 0, -18 * p, -16 * p, 10, 0, 3);
    poly("#ffe07a", -16 * p, 10, 16 * p, 10, 0, 3);
    g.globalAlpha = 1;
    g.restore();
  }
  if (o.t == "well") {
    g.globalCompositeOperation = "source-over";
    for (let i = 0; i < 5; i++) {
      const q = (i / 5 + T * 0.12) % 1;
      circ(o.x, o.y, o.r * (1 - q), `rgba(201,164,255,${0.32 * q})`, 2);
    }
    g.globalCompositeOperation = "lighter";
    glow("#7348ff", o.x, o.y, 60, 0.8);
    g.globalCompositeOperation = "source-over";
    el(o.x, o.y, 17, 17, "#05030c");
    circ(o.x, o.y, 18, "#ffe9a8", 2.4);
  }
  g.globalCompositeOperation = "source-over";
}

function wizard() {
  if (wzAtHome && wzShade()) return; // home screen: a wizard you have not met yet, wizpath.js
  const re = FX.rec * 7,
    fl = calm ? 0 : FX.flinch,
    x = GX - Math.cos(aim) * re + Math.sin(FX.t * 55) * fl * 3,
    y = K + 44 - Math.sin(aim) * re * 0.8 + fl * 5,
    b = Math.sin(T * 2.2) * 2.5,
    h = mode != "home" && run && run.hp < maxHp() * 0.3;
  g.globalCompositeOperation = "lighter";
  const au = over_ ? pwC() : "#5ff5e0";
  glow(au, x, y + 18, 92 + FX.burst * 30, 0.32 + open * 0.25);
  if (FX.phx > 0 && !calm) {
    // phoenix wings
    g.globalAlpha = cl(FX.phx, 0, 1);
    const up = Math.min(1, (1.1 - FX.phx) / 0.18);
    for (const s of [-1, 1])
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI / 2 + s * (0.3 + i * 0.24 + Math.sin(FX.t * 14) * 0.08),
          l = (175 - i * 17) * up,
          c = Math.cos(a),
          n = Math.sin(a),
          w = 13 - i;
        g.fillStyle = i % 2 ? "#ff7a2c" : "#ffd45e";
        g.beginPath();
        g.moveTo(x, y + 6);
        g.quadraticCurveTo(x + c * l * 0.6 + n * w * 1.6, y + n * l * 0.6 - c * w * 1.6, x + c * l, y + n * l);
        g.quadraticCurveTo(x + c * l * 0.5 - n * w, y + n * l * 0.5 + c * w, x, y + 6);
        g.fill();
      }
    g.globalAlpha = 1;
  }
  g.save();
  g.translate(x, y + 26);
  g.scale(1, 0.34);
  circ(0, 0, 62 + FX.burst * 16, au + "aa", 2.6 + FX.burst * 3);
  g.rotate(T * 0.5);
  circ(0, 0, 50, au + "66", 2, [12, 9]);
  for (let i = 0; i < 8; i++) {
    g.rotate(TAU / 8);
    ln(au + "88", 2, 0, -56, 4, -50, 0, -44);
  }
  g.restore();
  g.globalCompositeOperation = "source-over";
  g.save();
  g.translate(x, y + b);
  el(0, 30, 24, 7, "#00000066");
  g.translate(0, 30);
  g.rotate(-Math.cos(aim) * FX.rec * 0.22);
  g.scale(1 + FX.rec * 0.1 + fl * 0.12, 1 - FX.rec * 0.12 - fl * 0.16);
  g.translate(0, -30);
  const Z = wzLook(); // robe, face, hair and hat: wizards.js
  wzBody(Z, h);
  g.restore();
  // staff follows the aim
  const ax = x + Math.cos(aim) * 30,
    ay = K + 34 + Math.sin(aim) * 30 + b;
  wzStaff(Z, x - Math.cos(aim) * 8 + 15, y + 16 + b, ax, ay);
  g.globalCompositeOperation = "lighter";
  const c = over_ ? pwC() : wzLight(),
    s = 16 + open * 8 + FX.burst * 12 + Math.sin(T * 12) * 2;
  glow(c, ax, ay, s * 1.7, 0.85);
  glow("#ffffff", ax, ay, s * 0.55);
  if (mode == "aim")
    for (let i = 0; i < 3; i++) {
      const q = T * 3 + i * 2.1;
      glow(c, ax + Math.cos(q) * 17, ay + Math.sin(q) * 17, 6);
    }
  if (run && mode != "home")
    slots().forEach((k, i, L) => {
      const q = T * 1.1 + (i * TAU) / L.length;
      glow(COL[k], x + Math.cos(q) * 58, y + 4 + Math.sin(q) * 18, 12);
    });
  g.globalCompositeOperation = "source-over";
  familiar(x - 46, y + 16);
  if (run && mode != "home") wzMarks(x, y);
}

const paths = {},
  icon = (o, x, y, z) => {
    const p = (paths[o.i] ??= new Path2D(o.i));
    box(o.c, x - z / 2, y - z / 2, z, z, z * 0.24);
    g.save();
    g.translate(x - z / 2, y - z / 2);
    g.scale(z / 58, z / 58);
    g.fillStyle = "#f3ecff";
    g.fill(p, "evenodd");
    g.restore();
  };
const add = (on) => (g.globalCompositeOperation = on ? "lighter" : "source-over");
function draw() {
  const px = cv.width / W;
  if (pq) mPaint();
  if (mode == "home") return homeScene(px);
  if (run && bgW != run.w) ground(run.w);
  const [cz, cx, cy] = fxCam(),
    H0 = H;
  if (FC.z < 1) {
    // stepped back: more of the board fits, with a dark edge on both sides
    g.setTransform(px, 0, 0, px, 0, 0);
    box("#0b0613", 0, 0, W, H, 0);
    H = H0 / FC.z + 4;
  }
  g.setTransform(px * cz, 0, 0, px * cz, cx * px, cy * px);
  if (run?.sd) sdFold(px);
  floor();
  const vis = (y, m = 60) => y > cam - m && y < cam + H + m;
  if (run && mode != "home") {
    ln(world().ui + "55", 2, 8, K + 20, W - 8, K + 20);
    const t = Math.max(turns(), casts());
    for (let i = 1; i < t; i++) {
      const y = Y(band(i)[0]);
      if (vis(y)) {
        g.globalAlpha = 0.2;
        g.setLineDash([3, 11]);
        ln("#ffffff", 2, 12, y, W - 12, y);
        g.setLineDash([]);
        g.globalAlpha = 1;
      }
    }
    boardBack();
    if (run.sd) sdIn(vis); // from here to sdOut only the side you look at, over the shadow of the other
    rcUnder(vis);
    for (const o of objs) if (vis(o.y, Math.max(190, o.ey || 0)) || (o.y2 != null && vis(o.y2))) objArt(o);
    if (tw("twin")) twinArt();
    if (mode == "aim") {
      lineArt();
      const p = trace(tw("dark") || tw("fog") || inked() ? 0 : 2 + rcSee()),
        c = COL[lead()];
      add(1);
      const o = ((T * 50) | 0) % 8;
      for (let i = 9 + o; i < p.length; i += 8)
        if (vis(p[i][1])) glow(p[i][5] ? SDC : over_ ? pwC() : c, p[i][0], p[i][1], 7, (1 - (i / p.length) * 0.4) * (sdOk(p[i][5], sdSee) ? 1 : 0.55));
      add(0);
      for (let i = 9 + o; i < p.length; i += 8) if (vis(p[i][1])) el(p[i][0], p[i][1], 2, 2, sdOk(p[i][5], sdSee) ? "#fff" : SDC);
      const q = p[p.length - 1];
      circ(q[0], q[1], shotR(lead()) + 4, p.hit ? "#ff6b7f" : "#d9fff9", 2.6);
    }
  }
  {
    const L = foes.filter((e) => e.ln && !e.dead && !SPELLS[e.lk]?.threads && vis(e.y, 200)); // enemies who share pain
    for (let i = 1; i < L.length && i < 20; i++) if (L[i].lg == L[i - 1].lg) ln(COL[L[i].lk] + "66", 2, L[i - 1].x, L[i - 1].y, L[i].x, L[i].y);
  }
  drawThings(0, vis);
  if (run && mode != "menu") {
    // the map lies on the ground, so it never hides an enemy
    const z = g.getTransform?.();
    g.setTransform(px, 0, 0, px, 0, 0);
    minimap();
    if (z) g.setTransform(z);
  }
  giantArt();
  fxUnder();
  for (const e of [...foes].sort((a, b) => a.y - b.y)) if (vis(e.y)) foe(e);
  fxBodies();
  drawThings(1, vis);
  add(1);
  for (const b of beams) {
    const a = cl(b.l / b.m, 0, 1);
    g.globalAlpha = a * 0.4;
    ln(b.c, b.w * 2.6, ...b.p);
    g.globalAlpha = a;
    ln("#ffffff", Math.max(1.5, b.w * 0.6 * a), ...b.p);
    g.globalAlpha = 1;
  }
  for (const s of shots)
    if (vis(s.y)) {
      // spells move in fixed steps; draw them the last little bit ahead so they glide
      const q = (s.acc || 0) / s.v;
      g.translate(s.vx * q, s.vy * q);
      spellArt(s);
      g.translate(-s.vx * q, -s.vy * q);
    }
  drawLights();
  for (const q of zaps) {
    const [a, b, x, y] = q.p,
      o = [a, b];
    for (let k = 1; k < 6; k++) o.push(a + ((x - a) * k) / 6 + rr(-9, 9), b + ((y - b) * k) / 6 + rr(-9, 9));
    ln(q.c || "#7348ff", q.big ? 18 : 8, ...o, x, y);
    ln(q.c ? "#e6ffd0" : "#e8d4ff", q.big ? 6 : 2.8, ...o, x, y);
    glow(q.c || "#c79bff", x, y, q.big ? 60 : 24);
  }
  for (const p of parts) if (vis(p.y)) glow(p.c, p.x, p.y, p.r * 2.4 * Math.min(1, p.l * 4));
  add(0);
  rsDraw(vis);
  rbDraw(vis);
  rcOver(vis);
  pwDraw();
  fxOverFoes();
  const up = run && rcFar() ? FT - K - 24 : 0; // you may stand at the far end
  if (vis(K + 40 + up, 90)) {
    g.translate(PX - GX, up);
    if (up) aim = -aim;
    wizard();
    if (up) aim = -aim;
    g.translate(GX - PX, -up);
  }
  fxBadges();
  fxWords();
  if (sdCut) sdOut();
  // everything below is fixed to the screen
  H = H0;
  g.setTransform(px, 0, 0, px, 0, 0);
  fxScreen();
  rcHud();
  const th = THEME[bgW];
  add(1);
  for (const d of dust) {
    if (FX.load > 0.45 || FX.q < 0.6) break; // nobody looks at dust in the middle of a fight
    const v = bgW == 1 ? 26 : bgW == 2 ? -30 : bgW == 0 ? -5 : 0;
    d.y += (v * d.s) / 60;
    d.x += wind ? 1.6 * Math.sign(wind) : Math.sin(T * 0.7 + d.p) * 0.25;
    if (d.y < -8) d.y = H;
    if (d.y > H + 8) d.y = -6;
    if (d.x > W + 6) d.x = -6;
    if (d.x < -7) d.x = W + 5;
    glow(th.dust, d.x, d.y, 5 * d.s + 2, 0.35 + 0.35 * Math.sin(T * 2 + d.p));
  }
  add(0);
  if (run && mode != "menu") {
    bossBar();
    fcEdges();
  }
  uiFly();
  if (mode == "enter" && scout && mt < scout) txt("Tap to skip", W / 2, K + 112, "#d9fff9", 15); else if (mode == "aim" && cam < -40 && !rcFar()) txt("Your line is below", W / 2, K + 26, "#d9fff9", 15);
  if (banner && mode == "enter") uiIntro();
  if (flash > 0 && !calm) {
    g.fillStyle = `rgba(${flashC},${flash * 0.4})`;
    g.fillRect(-9, -9, W + 18, H + 18);
  }
}

/* ---------- Loop ---------- */
function size() {
  const [sx, sy] = uiSafe(),
    vw = (innerWidth || W) - sx, // both are 0 while the frame is hidden
    vh = (innerHeight || 740) - sy,
    ok = K,
    oh = K - TOP;
  H = Math.round(cl((vh / vw) * W, 560, 850));
  const s = Math.min(vw / W, vh / H),
    st = $("stage").style;
  st.width = W * s + "px";
  st.height = H * s + "px";
  K = H - 128;
  const d = Math.min(devicePixelRatio || 1, 2);
  cv.width = Math.round(W * s * d);
  cv.height = Math.round(H * s * d);
  setLen(LEN);
  if (ok != K && run) {
    const q = (K - TOP) / oh,
      f = (y) => K - (ok - y) * q;
    for (const e of run.foes) {
      e.y = f(e.y);
      e.ty = f(e.ty);
    }
    for (const o of objs) mapPiece(o, same, f);
    for (const s of shots) {
      s.y = f(s.y);
      s.tr = [];
    }
    for (const b of boomQ) b.y = f(b.y);
    moveThings(same, f);
    if (cs.path) for (let i = 1; i < cs.path.length; i += 3) cs.path[i] = f(cs.path[i]);
    cam = cl(cam * q, FT - TOP, 0);
  }
  if (!bg) ground();
}
addEventListener("resize", size);
size();
let pt = 0,
  acc = 0;
function frame(t) {
  requestAnimationFrame(frame);
  acc += Math.min(0.07, (t - pt) / 1000 || 0);
  fxPerf(t - pt);
  pt = t;
  if (document.hidden) return;
  while (acc >= 1 / 60) {
    acc -= 1 / 60;
    if (mode == "aim") {
      const q = keys.Shift ? 0.004 : 0.015; // Shift for fine aim
      if (keys.ArrowLeft) aim = Math.max(-Math.PI + 0.1, aim - q);
      if (keys.ArrowRight) aim = Math.min(-0.1, aim + q);
    }
    step(1 / 60);
  }
  draw();
  hud();
}
ui();
requestAnimationFrame(frame);
window.claude?.hot?.snapshot?.(() => ({}));
