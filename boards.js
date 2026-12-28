/* Hexbound boards: section layouts, how a board is put together, how its pieces move and what they do when hit.
   Loaded after game.js (it uses its state) and before art.js. Drawing is in boardart.js.
   A section is about one screen: x is 0-390, y is 0 (far) to 1 (near). A long board is a stack of different sections. */

/* ---------- Pieces ---------- */
// c: colour on the map. h: shown the first time you ever meet it
const PIECE = {
  wall: { c: "#a79bbd" },
  bump: { c: "#ff9f6b" },
  keg: { c: "#ff7a3c" },
  portal: { c: "#c79bff" },
  gate: { c: "#5ff5e0" },
  kick: { c: "#5ff5e0" },
  rune: { c: "#ffb52e" },
  prism: { c: "#ffffff" },
  well: { c: "#8f6bff" },
  flip: { c: "#ff8fc0", h: "Flippers snap spells back up. Where you hit sets the angle." },
  rail: { c: "#7fdcff", h: "Slides carry a spell up, 25% stronger. Aim for the open end." },
  veil: { c: "#8dffb0", h: "Green veils let spells through going up and bounce them coming back." },
  sw: { c: "#ff4a63", h: "Hit the red button and its cannons fire. Three times per cast." },
  gun: { c: "#ff4a63" },
  flail: { c: "#d8dbe6", h: "Hit the iron ball and it swings around its post, crushing enemies." },
  vault: { c: "#ffd45e", h: "A vault! Hit it until it opens. Hits carry over between casts." },
  amp: { c: "#ffd45e", h: "Gold star gates make a spell 50% stronger on every trip." },
  tick: { c: "#f0cc6a", h: "Gear arms turn when hit. Six hits wind one up and it bursts." },
  rift: { c: "#7fe3ff" },
  trk: { c: "#ffb52e", h: "Trams ride a track around the board. Bounce off them on the way." },
};
const kindOf = (o) => (o.bx ? o.bx : o.pg != null ? "page" : o.amp ? "amp" : o.tick ? "tick" : o.trk ? "trk" : o.t);

/* ---------- Layouts ----------
   The short builder names live inside this function so they cannot clash with anything else. */
const { SECT, twistParts } = (() => {
const wl = (x, y, a, l, o) => ({ t: "wall", x, y, a, l, ...o }), // plain wall; spin, slide, rise, hp, tick, trk change it
  bm = (x, y, r = 19) => ({ t: "bump", x, y, r }),
  gt = (x, y, slide, v = 1, l = 78) => ({ t: "gate", x, y, l, slide, v }),
  kg = (x, y) => ({ t: "keg", x, y, r: 15 }),
  rn = (x, y) => ({ t: "rune", x, y }),
  pr = (x, y) => ({ t: "prism", x, y }),
  kc = (x, y, a = -1.57) => ({ t: "kick", x, y, a }),
  we = (x, y, r, f) => ({ t: "well", x, y, r, f }),
  dr = (x, y, x2, y2, c = 0, orb = 0, v = 1) => ({ t: "portal", x, y, x2, y2, c, orb, v }),
  sg = (x, y, x2, y2) => ({ t: "portal", x, y, x2, y2, amp: 1, orb: 0, v: 1 }), // star gate: a portal that makes spells stronger
  fp = (side, y, l = 96) => ({ t: "flip", x: side < 0 ? 20 : 370, y, a: side < 0 ? 0.36 : Math.PI - 0.36, l }), // flipper on a side wall
  sl = (...c) => ({ t: "rail", x: c[0][0], y: c[0][1], c }), // one-way slide through these points, first one is the mouth
  vl = (x, y, l) => ({ t: "veil", x, y, l }), // lets spells go up, bounces them on the way back
  bt = (x, y, k = 1) => ({ t: "sw", x, y, r: 16, k }), // red button: fires every cannon with the same k
  gn = (x, y, a, k = 1) => ({ t: "gun", x, y, r: 20, a, k }),
  fa = (x, y, R = 62, a = 1.57) => ({ t: "flail", x, y, R, a, br: 17 }), // iron ball on a chain
  rt = (x, y, a = 0, l = 84) => wl(x, y, a, l, { tick: 0.785, ta: a, wd: 0 }), // gear arm: turns one notch per hit, bursts when wound
  tm = (trk, v, l = 66) => wl(trk[0][0], trk[0][1], 0, l, { trk, v }); // tram: a platform on a track
/* ---------- Sections: what the longer boards are built from, by world ---------- */
const SECT = [
  // Gloomwood: flippers and mushrooms
  [
    [fp(-1, 0.74), fp(1, 0.44), bm(195, 0.2, 20), wl(195, 0.6, 0, 70), bm(80, 0.4, 16)],
    [bm(60, 0.2, 18), bm(140, 0.35, 18), bm(220, 0.5, 18), bm(300, 0.65, 18), vl(150, 0.84, 150), wl(320, 0.26, -0.5, 80)],
    [wl(195, 0.22, 0, 90, { slide: 100, v: 0.8 }), wl(195, 0.48, 0, 90, { slide: -100, v: 1 }), wl(195, 0.74, 0, 90, { slide: 100, v: 1.2 }), gt(195, 0.35, 60)],
    [wl(110, 0.34, 0.8, 94), wl(280, 0.34, -0.8, 94), vl(195, 0.62, 170), bm(195, 0.14, 20), kc(195, 0.8)],
    [bm(195, 0.22, 14), bm(118, 0.36, 14), bm(272, 0.36, 14), bm(118, 0.6, 14), bm(272, 0.6, 14), bm(195, 0.74, 14), rn(195, 0.48)],
    [fp(1, 0.7), fp(1, 0.26), dr(70, 0.72, 100, 0.14, 1), wl(120, 0.46, 0.45, 90)],
  ],
  // Frostspire: ice slides and walls that break
  [
    [sl([60, 0.93], [70, 0.66], [300, 0.46], [322, 0.1]), wl(270, 0.76, 0.3, 84), bm(120, 0.28, 20), wl(120, 0.5, -0.3, 60, { hp: 5 })],
    [sl([44, 0.9], [44, 0.36], [130, 0.06]), sl([346, 0.9], [346, 0.36], [260, 0.06]), wl(195, 0.32, 0, 96, { hp: 6 }), wl(195, 0.56, 0, 96, { hp: 6 }), kc(195, 0.78)],
    [wl(105, 0.3, 0, 96, { spin: 1.1 }), wl(285, 0.3, 1.5, 96, { spin: -1.1 }), bm(195, 0.52, 20), wl(80, 0.72, 0.5, 80), wl(310, 0.72, -0.5, 80)],
    [wl(80, 0.2, 0, 84, { hp: 5 }), wl(310, 0.2, 0, 84, { hp: 5 }), wl(195, 0.38, 0, 84, { hp: 5 }), wl(80, 0.56, 0, 84, { hp: 5 }), wl(310, 0.56, 0, 84, { hp: 5 }), wl(195, 0.74, 0, 84, { hp: 5 })],
    [wl(70, 0.18, 0.5, 90), wl(310, 0.36, -0.5, 90), wl(80, 0.54, 0.5, 90), wl(310, 0.74, -0.5, 90), gt(195, 0.45, 40)],
    [sl([330, 0.92], [250, 0.7], [90, 0.6], [60, 0.2]), vl(260, 0.4, 170), bm(250, 0.16, 20)],
  ],
  // Cinderforge: buttons, cannons, trams
  [
    [bt(195, 0.84), gn(60, 0.42, -1.05), gn(330, 0.42, -2.09), wl(195, 0.52, 0, 90), rn(195, 0.24)],
    [tm([[80, 0.2], [310, 0.2], [310, 0.72], [80, 0.72]], 90), rn(195, 0.46), bm(195, 0.88, 16), bm(195, 0.08, 16)],
    [kg(80, 0.2), kg(195, 0.14), kg(310, 0.2), bm(130, 0.42, 20), bm(260, 0.42, 20), kg(70, 0.64), kg(195, 0.6), kg(320, 0.64), wl(195, 0.78, 0, 90)],
    [vl(195, 0.7, 210), rn(120, 0.46), rn(270, 0.46), wl(195, 0.22, 0, 96), wl(56, 0.32, 0.9, 76), wl(334, 0.32, -0.9, 76)],
    [gn(195, 0.6, -1.57), bt(60, 0.34), bt(330, 0.34), wl(195, 0.2, 0, 90, { slide: 100, v: 1.2 }), wl(90, 0.8, 0.4, 84), wl(300, 0.8, -0.4, 84)],
    [wl(110, 0.24, 0, 84, { rise: 0.1, v: 1.2 }), wl(280, 0.24, 0, 84, { rise: 0.1, v: 1.7 }), kc(60, 0.6, -1.2), kc(330, 0.6, -1.94), bt(195, 0.5), gn(195, 0.8, -1.57)],
  ],
  // Starless Court: star gates, prisms, gravity
  [
    [sg(70, 0.8, 320, 0.16), sg(320, 0.8, 70, 0.16), pr(195, 0.46), wl(195, 0.28, 0, 84), wl(195, 0.7, 0, 84)],
    [we(195, 0.46, 150, 1500), bm(66, 0.2, 18), bm(324, 0.2, 18), bm(66, 0.74, 18), bm(324, 0.74, 18)],
    [pr(80, 0.7), pr(195, 0.44), pr(310, 0.18), wl(290, 0.62, -0.5, 88), wl(100, 0.26, -0.5, 88)],
    [sl([336, 0.93], [120, 0.74], [56, 0.42], [290, 0.08]), gt(230, 0.5, 60, 1.1), bm(300, 0.7, 16), rn(195, 0.3)],
    [dr(110, 0.3, 280, 0.7, 0, 42, 0.9), dr(280, 0.3, 110, 0.7, 1, 42, -0.9), rn(195, 0.5), wl(195, 0.12, 0, 80), wl(195, 0.88, 0, 80)],
    [sg(195, 0.82, 195, 0.3), wl(80, 0.6, 0.8, 90), wl(310, 0.6, -0.8, 90), vl(90, 0.36, 130), vl(300, 0.36, 130), bm(195, 0.12, 18)],
  ],
  // Clockwork Spire: gear arms, trams, pendulums
  [
    [rt(100, 0.22, 0.5), rt(290, 0.22, -0.5), rt(195, 0.46), rt(100, 0.72, -0.5), rt(290, 0.72, 0.5)],
    [gt(195, 0.18, 130, 1.8), wl(195, 0.36, 0, 84, { slide: 120, v: 1.6 }), gt(195, 0.54, 130, 1.3), wl(195, 0.74, 0, 84, { slide: -120, v: 1.2 })],
    [wl(80, 0.42, 0, 84, { rise: 0.2, v: 1 }), wl(195, 0.42, 0, 84, { rise: 0.2, v: 1.4 }), wl(310, 0.42, 0, 84, { rise: 0.2, v: 1.8 }), kc(195, 0.86)],
    [tm([[60, 0.14], [330, 0.14], [330, 0.8], [60, 0.8]], 120), rt(195, 0.34, 0, 100), rt(195, 0.62, 1.57, 80)],
    [kc(60, 0.78, -1.1), kc(330, 0.78, -2.04), kc(195, 0.5), wl(195, 0.24, 0, 100, { spin: 1.6 }), bm(66, 0.4, 18), bm(324, 0.4, 18)],
    [fp(-1, 0.8), fp(1, 0.8), rt(110, 0.5, 0.8), rt(280, 0.5, -0.8), wl(195, 0.2, 0, 110, { spin: -1 })],
  ],
  // Bloodmoon Keep: iron balls, blades, ruins
  [
    [fa(195, 0.46, 84), wl(56, 0.18, 0.8, 84), wl(334, 0.18, -0.8, 84), wl(56, 0.78, -0.8, 84), wl(334, 0.78, 0.8, 84)],
    [fa(110, 0.26, 60), fa(280, 0.68, 60, -1.57), vl(100, 0.6, 150), bm(300, 0.28, 20)],
    [we(110, 0.3, 130, 1200), we(280, 0.68, 130, 1200), wl(290, 0.24, 0.6, 86), wl(100, 0.7, -0.6, 86), pr(195, 0.48)],
    [wl(195, 0.24, 0, 110, { spin: 2.2 }), wl(90, 0.54, 0, 96, { spin: -1.8 }), wl(300, 0.54, 0, 96, { spin: 1.8 }), kg(195, 0.42), kg(60, 0.3), kg(330, 0.3), bm(195, 0.76, 20)],
    [wl(70, 0.16, 0.3, 90), wl(160, 0.34, 0.3, 90), wl(250, 0.52, 0.3, 90), fp(1, 0.78), kc(60, 0.7, -1.2)],
    [wl(80, 0.3, 0, 100, { hp: 5 }), wl(310, 0.3, 0, 100, { hp: 5 }), fa(195, 0.6, 70), wl(195, 0.14, 0, 100, { hp: 5 }), kg(60, 0.56), kg(330, 0.56)],
  ],
];
// extra pieces a twist adds to each section of the board
function twistParts(j, n) {
  const L = [],
    m = j % 2 ? 1 : -1;
  if (tw("blades"))
    L.push(wl(195 + m * 95, 0.2, 0, 88, { spin: 1.9 * m }), wl(195 - m * 95, 0.74, 1, 88, { spin: -1.6 * m }), wl(195, 0.48, 0.5, 80, { spin: 2.4 * m }));
  if (tw("gates")) L.push(gt(195, 0.14, 100, 1.1 + j * 0.2), gt(195, 0.5, 100, 1.4), gt(195, 0.84, 100, 1.6));
  if (tw("doors")) L.push(dr(80, 0.8, 310, 0.12, j % 2, 30, 0.9), dr(310, 0.6, 90, 0.36, (j + 1) % 2, 20, -1.1));
  if (tw("yard")) for (let i = 0; i < 6; i++) L.push(kg(45 + i * 60 + rr(-10, 10), 0.1 + R() * 0.76));
  if (tw("pinball")) {
    for (let i = 0; i < 4; i++) L.push(bm(60 + i * 90, i % 2 ? 0.2 : 0.8, 17));
    L.push(fp(m, 0.55, 84));
  }
  if (tw("lanes")) L.push(wl(195, 0.27, Math.PI / 2, 170), wl(195, 0.76, Math.PI / 2, 130), dr(98, 0.52, 292, 0.52, 1));
  if (tw("zig")) L.push(wl(62, 0.12, 0.35, 124), wl(328, 0.46, -0.35, 124), wl(62, 0.82, 0.35, 124));
  if (tw("veils")) L.push(vl(195, 0.34, 300), j == n - 1 ? { ...vl(195, 0.93, 384), net: 1 } : vl(195, 0.84, 200));
  if (tw("battery")) L.push(bt(195 + m * 60, 0.86, 7), gn(50, 0.6, -0.9, 7), gn(340, 0.34, -2.2, 7), gn(50, 0.12, -0.6, 7));
  if (tw("flails")) L.push(fa(110, 0.3, 58), fa(280, 0.68, 58, -1.57));
  if (tw("slides")) L.push(sl([40, 0.9], [36, 0.5], [110, 0.12]), sl([350, 0.62], [352, 0.36], [260, 0.04]));
  return ["lanes", "zig", "veils"].some(tw) ? L.map((q) => ({ ...q, tws: 1 })) : L;
}
return { SECT, twistParts };
})();
const shuffle = (L) => {
  for (let i = L.length - 1; i > 0; i--) {
    const j = (R() * (i + 1)) | 0;
    [L[i], L[j]] = [L[j], L[i]];
  }
  return L;
};
// which section goes where, far end first. Your end always shows what the stage is about
function planBoard(s, n) {
  const w = run.w,
    own = s.o || bxAny(),
    lib = shuffle([...SECT[w]]);
  if (run.inf) lib.splice(2, 0, ...shuffle(SECT.flatMap((q, i) => (i == w ? [] : q))).slice(0, 3));
  const L = [own];
  while (L.length < n) L.push(L.length == 3 && !run.inf ? own : lib.shift() || own);
  return L.reverse();
}

/* ---------- Building a board ---------- */
let XL = 0, // the side walls: 0 unless a twist squeezes the hall
  XR = 390,
  PX = 195, // where you cast from; a twist can make you drift
  curl = 0; // how hard spells curve sideways
// puts one piece of a section on the board. top and h are in pixels; f mirrors it
function putPiece(o, top, h, f, sec) {
  const X = (x) => XL + ((f ? W - x : x) * (XR - XL)) / W,
    y = (v) => top + v * h,
    q = { ...o, x: X(o.x), y: y(o.y) };
  q.id = run.pid = (run.pid || 0) + 1;
  if (o.x2 != null) {
    q.x2 = X(o.x2);
    q.y2 = y(o.y2);
  }
  if (f && o.a != null) q.a = o.t == "wall" ? -o.a : Math.PI - o.a;
  if (o.t == "kick" && q.a > 0) q.a -= TAU;
  if (o.l && XR - XL < W) q.l = o.l * 0.85;
  if (o.slide && XR - XL < W) q.slide = o.slide * 0.7;
  if (o.rise) q.rise = Math.min(o.rise * (K - TOP), 110);
  if (o.tick) q.ta = q.a;
  if (o.k) q.k = sec * 10 + o.k;
  if (o.c && o.t == "rail") {
    q.p = curve(o.c.map(([a, b]) => [X(a), y(b)]));
    delete q.c;
  }
  if (o.trk) q.trk = o.trk.map(([a, b]) => [X(a), y(b)]);
  if (q.bx) bxPut(q, o, f, X, y);
  q.mx = o.hp;
  q.x0 = q.x;
  q.y0 = q.y;
  q.x20 = q.x2;
  q.y20 = q.y2;
  q.l0 = q.l;
  return q;
}
// a smooth line through a few points, as evenly spaced dots 8 pixels apart
function curve(c) {
  const at = (i) => c[cl(i, 0, c.length - 1)],
    raw = [];
  for (let i = 0; i < c.length - 1; i++) {
    const [a, b, d, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let t = 0; t < 1; t += 0.02) {
      const f = (k) =>
        0.5 *
        (2 * b[k] +
          (d[k] - a[k]) * t +
          (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t +
          (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t * t * t);
      raw.push([cl(f(0), 16, W - 16), f(1)]);
    }
  }
  raw.push(c[c.length - 1]);
  const p = [Math.round(raw[0][0]), Math.round(raw[0][1])];
  let left = 8;
  for (let i = 1; i < raw.length; i++) {
    let [x, y] = raw[i - 1];
    const dx = raw[i][0] - x,
      dy = raw[i][1] - y,
      d = hyp(dx, dy);
    let u = left;
    for (; u <= d; u += 8) p.push(+(x + (dx * u) / d).toFixed(1), +(y + (dy * u) / d).toFixed(1));
    left = u - d;
  }
  return p;
}
// moves a piece and everything that belongs to it. fx, fy map old to new positions
function mapPiece(q, fx, fy) {
  q.x = fx(q.x);
  q.y = fy(q.y);
  if (q.x0 != null) q.x0 = fx(q.x0);
  if (q.y0 != null) q.y0 = fy(q.y0);
  if (q.x2 != null) {
    q.x2 = fx(q.x2);
    q.y2 = fy(q.y2);
    q.x20 = fx(q.x20);
    q.y20 = fy(q.y20);
  }
  if (q.p) q.p = q.p.map((v, i) => (i % 2 ? fy(v) : fx(v)));
  if (q.trk) q.trk = q.trk.map(([a, b]) => [fx(a), fy(b)]);
  FEET.delete(q);
}
const same = (v) => v,
  nudge = (q, dx, dy) =>
    mapPiece(
      q,
      (v) => v + dx,
      (v) => v + dy,
    );

/* The room a piece takes up, as a list of circles [x, y, r], over its whole movement.
   Used to keep pieces off each other and enemies off pieces. */
const FEET = new WeakMap();
function feet(q) {
  let L = FEET.get(q);
  if (L) return L;
  L = [];
  const x = q.x0 ?? q.x,
    y = q.y0 ?? q.y,
    row = (x, y, a, l, r, from = -l / 2) => {
      const n = Math.max(1, Math.ceil(l / 14));
      for (let i = 0; i <= n; i++) L.push([x + Math.cos(a) * (from + (l * i) / n), y + Math.sin(a) * (from + (l * i) / n), r]);
    };
  if ((q.bx || q.qt) && bxFeet(q, L, row, x, y));
  else if (q.t == "wall") {
    if (q.trk)
      q.trk.forEach((a, i) => {
        const b = q.trk[(i + 1) % q.trk.length],
          d = hyp(b[0] - a[0], b[1] - a[1]);
        for (let k = 0; k < d; k += 16) row(a[0] + ((b[0] - a[0]) * k) / d, a[1] + ((b[1] - a[1]) * k) / d, 0, q.l, 9);
      });
    else if (q.spin || q.tick) L.push([x, y, q.l / 2 + 8]);
    else if (q.slide) row(x, y, 0, q.l + Math.abs(q.slide) * 2, 9);
    else if (q.rise) for (let k = -1; k <= 1; k += 0.2) row(x, y + k * q.rise, q.a, q.l, 9);
    else row(x, y, q.a, q.l, 9);
  } else if (q.t == "rift") row(x, y, q.a, q.l + Math.abs(q.slide || 0) * 2, 17);
  else if (q.t == "gate") row(x, y, 0, q.l + Math.abs(q.slide || 0) * 2, 7);
  else if (q.t == "veil") row(x, y, 0, q.l, 5);
  else if (q.t == "flip") row(x, y, q.a, q.l, 13, 0);
  else if (q.t == "portal") L.push([x, y, 24 + (q.orb || 0)], [q.x20, q.y20, 24 + (q.orb || 0)]);
  else if (q.t == "rod") L.push([x, y, q.r + 5], [q.x20, q.y20, q.r + 5]);
  else if (q.t == "rail") {
    for (let i = 0; i < q.p.length; i += 4) L.push([q.p[i], q.p[i + 1], 11]);
    L.push([q.p[0], q.p[1], 24]);
  } else if (q.t == "flail") {
    L.push([x, y, 10]);
    for (let i = 0; i < 12; i++) L.push([x + Math.cos((i * TAU) / 12) * q.R, y + Math.sin((i * TAU) / 12) * q.R, q.br + 2]);
  } else L.push([x, y, q.t == "well" ? 28 : q.r || 21]);
  FEET.set(q, L);
  let lo = 1e9,
    hi = -1e9;
  for (const c of L) {
    lo = Math.min(lo, c[1] - c[2]);
    hi = Math.max(hi, c[1] + c[2]);
  }
  // how far up or down from where it is now a piece can matter
  q.ey = Math.max(q.t == "well" ? q.r : 0, q.trk || q.rise || q.bx ? hi - lo : Math.max(hi - q.y, q.y - lo)) + 30;
  return L;
}
const clash = (a, b, pad) => {
  if (Math.abs(a.y - b.y) > a.ey + b.ey || !sdOk(a.sd, b.sd)) return false;
  for (const p of feet(a)) for (const q of feet(b)) if (hyp(p[0] - q[0], p[1] - q[1]) < p[2] + q[2] + pad) return true;
  return false;
};
const inside = (q) => feet(q).every((c) => c[1] - c[2] > FT + 6 && c[1] + c[2] < K - 30);
// earlier pieces keep their place; later ones shift a little to fit, or are left out
function tidy(L) {
  const out = [];
  for (const q of L) {
    if (q.gone) continue;
    feet(q);
    const ok = () => inside(q) && !out.some((o) => clash(o, q, 5));
    let fits = ok();
    for (let i = 1; i <= 44 && !fits; i++) {
      const wide = q.slide || q.trk || q.t == "rail" || q.t == "flip" || q.l > 200 || (q.bx && q.tws),
        a = i * 2.4,
        d = 9 + i * 3.4,
        dx = wide ? 0 : Math.cos(a) * d,
        dy = wide ? (i % 2 ? 1 : -1) * i * 4 : Math.sin(a) * d,
        far = feet(q).some((c) => c[0] + dx - c[2] * 0.5 < XL || c[0] + dx + c[2] * 0.5 > XR);
      if (far) continue;
      nudge(q, dx, dy);
      feet(q);
      fits = ok();
      if (!fits) nudge(q, -dx, -dy);
      feet(q);
    }
    if (fits) out.push(q);
  }
  // a button without its cannon is no use, nor a cannon without its button
  return out.filter(
    (q) => (q.t != "sw" || out.some((o) => o.t == "gun" && o.k == q.k)) && (q.t != "gun" || out.some((o) => o.t == "sw" && o.k == q.k)),
  );
}
function genFloor() {
  const f = run.st,
    b = f % 5 == 4,
    names = ["Echoing", "Crooked", "Hungry", "Silent", "Burning", "Hollow", "Shifting", "Forgotten", "Bleeding", "Endless", "Weeping", "Gilded"],
    n2 = ["Hall", "Garden", "Stair", "Gallery", "Chasm", "Maze", "Vault", "Bridge", "Crypt", "Orchard", "Foundry", "Archive"];
  return {
    len: Math.min(7, 1.2 + f * 0.16 + (b ? 0.2 : 0)),
    n: any(names) + " " + any(n2),
    t: "",
    boss: b ? 1 : 0,
    wind: 0,
    ice: pact("rubber") ? 1 : 0,
    powder: R() < 0.12 ? 1 : 0,
    march: 0,
    bw: infBoss(f),
  };
}
function setLen(l) {
  LEN = l;
  FT = K - (K - TOP) * l;
}
// twist settings that are not pieces. Safe to call again on resume
function twistRules() {
  heavy = tw("heavy") ? 330 : 0;
  XL = tw("squeeze") ? 54 : 0;
  XR = W - XL;
  if (!tw("drift")) PX = GX;
  bxRules();
}
function loadStage() {
  const s = stg();
  setLen(run.len || Math.max(Math.min(1, s.len), s.len + (run.bs ? 0 : moda("len"))));
  wind = s.wind || 0;
  curl = 0;
  twistRules();
  const n = Math.max(1, Math.round(LEN)),
    h = (K - FT) / n,
    P = planBoard(s, n),
    B = sdPlan(s, P, n), // what the other side of each section holds, or null
    first = [],
    rest = [];
  P.forEach((o, j) => {
    const f = (n - 1 - j) % 2,
      put = (q) => putPiece(q, FT + j * h, h, f, j);
    // these twists rebuild the hall, so their walls go in before anything else
    (tw("lanes") || tw("zig") || tw("veils") || bxBig() ? first : rest).push(...twistParts(j, n).concat(bxParts(j, n)).map(put));
    first.push(...o.map(put));
    if (pact("doors")) rest.push(put({ t: "portal", x: rr(50, 340), y: rr(0.1, 0.35), x2: rr(50, 340), y2: rr(0.6, 0.85), c: 1 }));
  });
  if (B) {
    const L = B.flatMap((o, j) => o.map((q) => putPiece(q, FT + j * h, h, (n - 1 - j) % 2, j)));
    first.unshift(...L.filter((q) => q.t == "rift"));
    first.push(...L.filter((q) => q.t != "rift"));
  }
  // long boards get two express slides up the sides, so the far end is always in reach
  if (LEN > 2.8 && !bxBig()) {
    const e = (c) => putPiece({ t: "rail", x: c[0][0], y: c[0][1], c, tws: 1 }, FT, K - FT, 0, 0);
    first.unshift(
      e([[338, 1 - 0.24 / LEN], [370, 1 - 0.55 / LEN], [370, 0.56], [326, 0.47]]),
      e([[58, 0.55], [22, 0.49], [22, 0.2], [74, 0.1]]),
    );
  }
  if (tw("lanes") || tw("zig") || tw("veils") || bxBig()) first.sort((a, b) => (b.tws || 0) - (a.tws || 0));
  let L = first.concat(rest);
  if (!s.boss && D() > 0 && R() < 0.18) {
    const j = (R() * n) | 0,
      v = putPiece({ t: "vault", x: rr(70, 320), y: rr(0.25, 0.7), r: 25 }, FT + j * h, h, 0, j);
    v.need = v.max = Math.round(Math.min(90, 10 + D() * 2.2));
    L.splice(Math.min(L.length, 4), 0, v);
  }
  if (s.boss) L = L.filter((q) => feet(q).every((c) => c[1] - c[2] > FT + 134));
  if (tw("carousel"))
    L.forEach((q, i) => {
      if (q.t == "wall" && !q.bx && !q.slide && !q.rise && !q.spin && !q.trk && !q.tick) {
        q.spin = (i % 2 ? -1 : 1) * 0.55;
        FEET.delete(q);
      }
    });
  objs = tidy(L);
  bxDress();
  objs = tidy(objs);
  if (B) sdCheck();
  objs.forEach((q, i) => (q.id = i));
  relicParts(n);
}
// twists that change the board between casts
function reshape() {
  const o = FT,
    len = K - FT;
  bxReshape();
  if (tw("grow")) {
    // half a new section appears past the far end
    setLen(Math.min(9, LEN + 0.5));
    const h = K - TOP;
    objs = tidy(objs.concat(any(SECT[run.w]).map((q) => putPiece(q, o - h * 0.75, h, R() < 0.5, 90 + run.r))).filter((q) => q.id == null || inside(q)));
  }
  if (tw("shrink") && LEN > 1.01) {
    // the far wall closes in; whatever it reaches is crushed
    setLen(Math.max(1, LEN - Math.max(0.25, LEN * 0.14)));
    objs = objs.filter(inside);
    things = things.filter((t) => t.y > FT + 12);
    shake = 8;
  }
  if (tw("belt"))
    for (const q of objs) {
      const c = q.y0 ?? q.y,
        d = 0.36 * (K - TOP);
      nudge(q, 0, c + d > K - 70 ? d - len + 60 : d);
      feet(q);
    }
  if (tw("belt"))
    moveThings(same, (y) => {
      const d = 0.36 * (K - TOP);
      return y + d > K - 70 ? y + d - len + 60 : y + d;
    });
  if (tw("shift")) moveThings((x) => W - x, same);
  if (tw("shift"))
    for (const q of objs) {
      mapPiece(q, (v) => W - v, same);
      if (q.a != null) q.a = q.t == "wall" ? -q.a : Math.PI - q.a;
      if (q.tick) q.ta = q.a;
      const f = () => feet(q).every((c) => c[0] - c[2] * 0.6 > XL && c[0] + c[2] * 0.6 < XR),
        dx = q.slide || q.trk || q.t == "flip" ? 0 : rr(-60, 60),
        dy = rr(-30, 30);
      nudge(q, dx, dy);
      if (!f()) nudge(q, -dx, 0);
      feet(q);
    }
  if (tw("belt") || tw("shift")) objs = tidy(objs);
  objs.forEach((q, i) => (q.id = i));
  run.len = LEN;
  for (const f of run.foes)
    if (f.k != "boss" && (LEN < len / (K - TOP) || blocked(f.tx, f.ty, f.r - 4, f.sd))) place(f, Math.min(f.n, turns()), f.tx);
}
const blocked = (x, y, r, sd = 0) => {
  if (x - r < XL + 2 || x + r > XR - 2) return true;
  for (const o of objs) {
    if (o.t == "gate" || o.gone || o.bx == "shield" || !sdOk(o.sd, sd)) continue;
    const L = feet(o);
    if (o.t != "portal" && Math.abs(o.y - y) > o.ey + r) continue;
    if (o.t == "flail") {
      // enemies may stand in reach of the ball, that is the point of it
      if (hyp(o.x - x, o.y - y) < r + 12 || hyp(o.x + Math.cos(o.a) * o.R - x, o.y + Math.sin(o.a) * o.R - y) < r + o.br + 4) return true;
      continue;
    }
    for (const c of L) if (hyp(c[0] - x, c[1] - y) < r + c[2] + 3) return true;
  }
  return false;
};

/* ---------- Moving pieces ---------- */
// slides, lifts, orbits and trams follow the clock OT, which is saved with the run, so they resume where they were
function moveObjs(dt) {
  for (const o of objs) {
    if (o.spin) o.a += o.spin * dt;
    if (o.slide) o.x = cl(o.x0 + Math.sin(OT * o.v) * o.slide, XL + o.l / 2, XR - o.l / 2);
    if (o.rise) o.y = o.y0 + Math.sin(OT * o.v) * o.rise;
    if (o.orb) {
      const a = OT * o.v;
      o.x = cl(o.x0 + Math.cos(a) * o.orb, XL + 24, XR - 24);
      o.y = o.y0 + Math.sin(a) * o.orb;
      o.x2 = cl(o.x20 - Math.cos(a) * o.orb, XL + 24, XR - 24);
      o.y2 = o.y20 - Math.sin(a) * o.orb;
    }
    if (o.trk) tram(o);
    if (o.bx) bxMove(o, dt);
    if (o.tick) {
      const d = o.ta - o.a;
      o.a = Math.abs(d) < 0.02 ? o.ta : o.a + d * Math.min(1, dt * 16);
    }
    if (o.t == "flail" && o.av) swing(o, dt);
  }
}
function tram(o) {
  const n = o.trk.length;
  let tot = 0;
  for (let i = 0; i < n; i++) tot += hyp(o.trk[(i + 1) % n][0] - o.trk[i][0], o.trk[(i + 1) % n][1] - o.trk[i][1]);
  let d = (((OT * o.v) % tot) + tot) % tot;
  for (let i = 0; i < n; i++) {
    const a = o.trk[i],
      b = o.trk[(i + 1) % n],
      l = hyp(b[0] - a[0], b[1] - a[1]);
    if (d <= l) {
      o.x = a[0] + ((b[0] - a[0]) * d) / l;
      o.y = a[1] + ((b[1] - a[1]) * d) / l;
      return;
    }
    d -= l;
  }
}
function swing(o, dt) {
  o.a += o.av * dt;
  o.av *= Math.pow(mode == "fire" ? 0.62 : 0.04, dt);
  if (Math.abs(o.av) < 0.25) {
    o.av = 0;
    return;
  }
  if (mode != "fire" || Math.abs(o.av) < 0.8) return;
  const x = o.x + Math.cos(o.a) * o.R,
    y = o.y + Math.sin(o.a) * o.R;
  for (const e of [...foes]) {
    if (e.dead || !sdOk(e.sd, o.sd) || hyp(e.x - x, e.y - y) > e.r + o.br || (e.fl || 0) > T) continue;
    e.fl = T + 0.35;
    hurt(e, best() * ovr() * (0.5 + Math.min(9, Math.abs(o.av)) * 0.2), { area: 1, c: "#e6e9f5" });
    puff(x, y, "#e6e9f5", 7, 190);
    shake = Math.max(shake, 4);
    sfx("hit", { x });
  }
}
// called as each round starts: everything a spell knocked about comes to rest, so the aim line is right
function restObjs() {
  for (const o of objs) {
    if (o.t == "sw") o.f = o.cd = 0;
    if (o.t == "rod") o.f = 0;
    if (o.pg != null) o.trn = T;
    if (o.bx) bxRest(o);
    if (o.av) o.av = 0;
    if (o.tick) o.a = o.ta = ((((o.ta + Math.PI) % TAU) + TAU) % TAU) - Math.PI;
    feet(o);
  }
  if (tw("curl")) curl = (run.r % 2 ? -1 : 1) * 1.15;
  for (const o of objs) {
    const k = kindOf(o);
    if (PIECE[k].h && !hint && !(S.pc ??= {})[k]) {
      S.pc[k] = 1;
      hint = PIECE[k].h;
    }
  }
}

/* ---------- Spells meeting pieces: called from move() in game.js ----------
   These only change the spell o, never the board, because the aim line uses them too.
   0 nothing, 3 bounced off a piece (o.bmp). pieceHit() then does the rest for real spells. */
// the pieces a spell could meet in its next few steps. Looked up again every 50 pixels, so long boards stay cheap
function closeTo(o) {
  if (o.no == objs && o.nl == objs.length && o.ns == o.sd && Math.abs(o.y - o.ny) < 50) return o.near;
  const L = [];
  for (const q of objs)
    if (
      sdOk(q.sd, o.sd) &&
      (Math.abs(q.y - o.y) < (q.ey || 60) + 60 ||
      (q.y2 != null && (Math.abs(q.y2 - o.y) < 130 || Math.abs(q.y - o.y) < 130)))
    )
      L.push(q);
  o.no = objs;
  o.ns = o.sd;
  o.nl = objs.length;
  o.ny = o.y;
  return (o.near = L);
}
const TOUCH = { rod: 1, flip: 1, veil: 1, rail: 1, sw: 1, gun: 1, flail: 1, vault: 1 };
function touch(o, q) {
  if (q.bx) return bxTouch(o, q);
  if (q.t == "flip") {
    const ca = Math.cos(q.a) * q.l,
      sa = Math.sin(q.a) * q.l,
      t = cl(((o.x - q.x) * ca + (o.y - q.y) * sa) / (q.l * q.l), 0, 1),
      dx = o.x - q.x - ca * t,
      dy = o.y - q.y - sa * t;
    if (dx * dx + dy * dy > (o.r + 9) ** 2 || o.fc > 0) return 0;
    const v = hyp(o.vx, o.vy),
      left = ca > 0,
      a = left ? -1.5 + t * 0.95 : -Math.PI + 1.5 - t * 0.95;
    o.vx = Math.cos(a) * v;
    o.vy = Math.sin(a) * v;
    o.x = q.x + ca * t;
    o.y = q.y + sa * t - o.r - 10;
    o.fc = 0.12;
    o.bmp = q;
    return 3;
  }
  if (q.t == "veil") {
    if (o.vy > 0 && o.y < q.y && o.y + o.r > q.y - 3 && Math.abs(o.x - q.x) < q.l / 2 + 2) {
      o.vy = -o.vy;
      o.y = q.y - o.r - 3.2;
      o.bmp = q;
      return 3;
    }
    return 0;
  }
  if (q.t == "rail") {
    if (o.rc > 0) return 0;
    const dx = q.p[0] - o.x,
      dy = q.p[1] - o.y;
    if (dx * dx + dy * dy < 24 * 24) {
      o.rl = q;
      o.rs = 0;
      o.slid = q;
    }
    return 0;
  }
  let x = q.x,
    y = q.y,
    r = q.r;
  if (q.t == "flail") {
    x += Math.cos(q.a) * q.R;
    y += Math.sin(q.a) * q.R;
    r = q.br;
  }
  if (q.t == "rod" && hyp(o.x - q.x2, o.y - q.y2) < hyp(o.x - x, o.y - y)) ((x = q.x2), (y = q.y2));
  const nx = o.x - x,
    ny = o.y - y,
    d = hyp(nx, ny);
  if (d < r + o.r && d > 0.001) {
    const ix = o.vx,
      iy = o.vy;
    if (refl(o, nx / d, ny / d)) {
      o.x = x + (nx / d) * (r + o.r + 0.2);
      o.y = y + (ny / d) * (r + o.r + 0.2);
      o.bmp = q;
      // how much of the blow goes around the post
      if (q.t == "flail") o.push = (Math.cos(q.a) * iy - Math.sin(q.a) * ix) / (hyp(ix, iy) || 1);
      return 3;
    }
  }
  return 0;
}
// riding a slide: straight along its line, faster than flying
function ride(o, dt) {
  const p = o.rl.p,
    v = hyp(o.vx, o.vy) || TUNE.speed,
    n = p.length / 2 - 1;
  o.rs += (v * dt * 1.6) / 8;
  const i = Math.min(n - 1, o.rs | 0),
    dx = p[i * 2 + 2] - p[i * 2],
    dy = p[i * 2 + 3] - p[i * 2 + 1],
    d = hyp(dx, dy) || 1,
    u = Math.min(1, o.rs - i);
  o.x = p[i * 2] + dx * u;
  o.y = p[i * 2 + 1] + dy * u;
  o.vx = (dx / d) * v;
  o.vy = (dy / d) * v;
  if (o.rs >= n) {
    o.rl = null;
    o.rc = 0.35;
  }
}
// what a piece does when a real spell hits it
function pieceHit(s, q) {
  q.pop = 0.3;
  if (q.bx) return bxHit(s, q);
  if (q.t == "flip") {
    pump(s, 1.2);
    s.max++;
    ring(s.x, s.y, 40, "#ff8fc0");
    puff(s.x, s.y, "#ff8fc0", 6, 200);
    sfx("launcher", { x: s.x });
  } else if (q.t == "veil") {
    sfx("gate", { x: s.x });
  } else if (q.t == "flail") {
    q.av = cl((q.av || 0) + (Math.abs(s.push) < 0.25 ? Math.sign(s.push || 1) * 0.25 : s.push) * (s.sub ? 1.5 : 4), -10, 10);
    s.max++;
    puff(s.x, s.y, "#e6e9f5", 5, 150);
    sfx("boss_hit", { x: s.x, v: 0.6 });
  } else if (q.t == "sw") {
    if ((q.f || 0) >= 3 || (q.cd || 0) > T) return;
    q.f = (q.f || 0) + 1;
    q.cd = T + 0.2;
    ring(q.x, q.y, 40, "#ff4a63");
    for (const o of objs) if (o.t == "gun" && o.k == q.k) fireGun(o);
  } else if (q.t == "rod") {
    rodHit(s, q);
  } else if (q.t == "vault") {
    q.need--;
    puff(s.x, s.y, "#ffd45e", 4, 140);
    sfx("crystal", { x: q.x, n: Math.floor((1 - q.need / q.max) * 7) });
    if (q.need <= 0 && !q.gone) {
      q.gone = 1;
      const m = 6 + Math.min(24, D());
      essence(m);
      chest(0, { x: q.x, y: q.y });
      ring(q.x, q.y, 120, "#ffd45e", 1);
      puff(q.x, q.y, "#ffd45e", 36, 300);
      say("Vault open", q.x, q.y - 30, "#ffd45e", 32, 1.4);
      say("+" + m + " essence", q.x, q.y, "#c79bff", 18, 1.4);
      shake = 9;
      sfx("chest_open");
    }
  } else if (q.tick) {
    q.ta += q.tick * (cross(q, s) < 0 ? -1 : 1);
    if (++q.wd >= 6) {
      q.wd = 0;
      boom(q.x, q.y, 105, best() * 2 * ovr(), null, 1);
      ring(q.x, q.y, 105, "#ffd45e", 1);
      say("Unwound", q.x, q.y, "#ffd45e", 22, 0.8);
    } else sfx("gate", { x: q.x, n: q.wd });
  }
}
const cross = (q, s) => (s.x - q.x) * s.vy - (s.y - q.y) * s.vx;
function fireGun(q) {
  q.pop = 0.35;
  const x = q.x + Math.cos(q.a) * 26,
    y = q.y + Math.sin(q.a) * 26;
  for (const f of [-0.13, 0, 0.13]) {
    const s = shot(lead(), q.a + f, best() * 0.6 * ovr(), { x, y, sub: "ball", max: 3, pc: 3 });
    if (s) s.r = 9;
  }
  puff(x, y, "#ffb35c", 14, 260);
  ring(x, y, 34, "#ffb35c", 1);
  shake = Math.max(shake, 6);
  sfx("boom", { x: q.x });
}
