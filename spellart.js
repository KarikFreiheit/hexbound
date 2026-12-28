/* Hexbound: how every spell looks in flight. Each has its own outline, so you can tell them apart on a busy board.
   A spell draws itself with art(), trail() and draw() in its class file (see spells.js); these are the shared parts.
   Uses the small drawing helpers from art.js: el, poly, ln, circ, box, glow, txt, and add(1) for light. */
const wave = (n, f) => {
  // a soft line through n points
  g.beginPath();
  for (let i = 0; i < n; i++) {
    const [x, y] = f(i / (n - 1));
    i ? g.lineTo(x, y) : g.moveTo(x, y);
  }
};
const stroke = (c, w) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.lineCap = g.lineJoin = "round";
  g.stroke();
};
const starPts = (n, a, b, q = 0) => {
  const p = [];
  for (let i = 0; i < n * 2; i++) {
    const t = (i * Math.PI) / n + q,
      z = i % 2 ? b : a;
    p.push(Math.cos(t) * z, Math.sin(t) * z);
  }
  return p;
};
// a tail that tapers to nothing, as one filled shape
function tail(c, t, x, y, w, a) {
  const n = t.length >> 1;
  if (n < 2) return;
  g.fillStyle = c;
  g.globalAlpha = a;
  g.beginPath();
  g.moveTo(t[0], t[1]);
  const S = [];
  for (let i = 1; i <= n; i++) {
    const X = i < n ? t[i * 2] : x,
      Y = i < n ? t[i * 2 + 1] : y,
      px = t[i * 2 - 2],
      py = t[i * 2 - 1],
      l = hyp(X - px, Y - py) || 1,
      h = (w * i) / n,
      nx = (-(Y - py) / l) * h,
      ny = ((X - px) / l) * h;
    g.lineTo(X + nx, Y + ny);
    S.push(X - nx, Y - ny);
  }
  for (let i = S.length - 2; i >= 0; i -= 2) g.lineTo(S[i], S[i + 1]);
  g.fill();
  g.globalAlpha = 1;
}
function spellArt(s) {
  const z = SPELLS[s.k],
    w = WS[s.k],
    c = shotCol(s),
    r = s.r,
    t = s.tr,
    big = r > 20,
    dim = 1 / (1 + (shots.length * Math.min(r, 14)) / 230),
    an = Math.atan2(s.vy, s.vx);
  if (s.sub) {
    // little pieces: a coloured streak with a light tip
    if (t.length > 8) {
      const i = t.length - 8;
      g.globalAlpha = 0.35 + 0.45 * dim;
      ln(c, r * 0.9, t[i], t[i + 1], s.x, s.y);
      g.globalAlpha = 1;
    }
    glow(c, s.x, s.y, r * 1.8 + 5, 0.3 + 0.5 * dim);
    if (s.kid && z.kid?.art) body(s, an, z.kid.art, r / 5);
    else el(s.x, s.y, r * 0.55, r * 0.55, "#fff");
    return;
  }
  const tw_ = z.tail ?? 0.6;
  if (tw_) tail(c, t, s.x, s.y, r * tw_, 0.25 + 0.4 * dim);
  fuUnder(s);
  // the glow stays faint behind big spells, or they turn into white blobs
  glow(c, s.x, s.y, r * (big ? 1.7 : 2) + 8, big ? 0.45 : 0.25 + 0.55 * dim);
  add(0);
  if (z.trail) call(s.k, z.trail, s, w);
  g.globalAlpha = 1;
  body(s, an, z.art, r / 10);
  add(1);
  fuGlow(s);
  if (s.one.r) circ(s.x, s.y, r + 5, "#ffb52e", 2);
  if (z.drip && !calm && parts.length < 220 && R() < z.drip[1]) drip(s, z.drip[0], 34, 0);
}
function body(s, an, f, q) {
  if (!f) return;
  add(0);
  g.save();
  g.translate(s.x, s.y);
  g.scale(q, q);
  call(s.k, f, s, an, WS[s.k]);
  g.restore();
  g.globalAlpha = 1;
  add(1);
}
const drip = (s, c, v, y) =>
  parts.push({ x: s.x, y: s.y, vx: rr(-v, v), vy: rr(-v, v) + y, l: 0.4, c, r: rr(1.5, 3.4) });
// patches, kegs, trails, stars, hearts and suns. over: the layer above the enemies
function drawThings(over, vis) {
  for (const t of things) {
    const z = thingDef(t),
      a = t.off ? Math.min(1, t.off / 0.3) : Math.min(1, 0.3 + t.age * 5);
    if (!z || !WS[t.k] || !!z.over != !!over || !(vis(t.y, t.r + 40) || (t.y2 != null && vis(t.y2, t.r + 40)))) continue;
    g.save();
    g.globalAlpha = t.a = a;
    if (z.draw) call(t.k, z.draw, t, WS[t.k]);
    else glow(COL[t.k], t.x, t.y, t.r, 0.6 * a);
    g.restore();
    add(0);
  }
  g.globalAlpha = 1;
}
function flake(x, y, r, a) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  for (let i = 0; i < 3; i++) {
    ln("#e6f7ff", 1.8, -r, 0, r, 0);
    g.rotate(Math.PI / 3);
  }
  g.restore();
}
