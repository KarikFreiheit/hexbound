/* Hexbound: the Black Sun. It hangs over every world, and on every board the sky has one gap. A spell that flies up through
   the gap strikes the sun and comes back like from any wall, so nothing is lost by trying. Every strike counts for good,
   one more for each bounce before it. Twelve pieces of its crust fall, one after another, over many runs. Names start with ns.
     S.sun = { h: strikes so far, p: pieces fallen, s: pieces shown on the home screen }
   What has fallen makes the light stronger: spells that struck the sun come back with more damage (nsLight()). */
S.sun ??= { h: 0, p: 0, s: 0 };
const NSW = 92, // how wide the gap is
  // strikes for each piece, and what it brings: e essence, l the light grows, look: see below
  NSP = [
    { n: 60, e: 40 },
    { n: 150, e: 60 },
    { n: 300, l: 1 },
    { n: 500, e: 100 },
    { n: 800, look: "staff" },
    { n: 1200, l: 1 },
    { n: 1700, e: 200 },
    { n: 2300, look: "fam" },
    { n: 3000, l: 1 },
    { n: 4000, e: 400 },
    { n: 5000, look: "hat" },
    { n: 6500, l: 1, e: 1000 },
  ],
  NSI = "M29 17a12 12 0 1 0 1 0zM27 4h4v9h-4zm0 41h4v9h-4zM4 27h9v4H4zm41 0h9v4h-9zM10 13l3-3 7 7-3 3zm28 28 3-3 7 7-3 3zM45 10l3 3-7 7-3-3zM17 38l3 3-7 7-3-3z",
  nsOpen = () => S.wu > 1,
  nsLight = () => 0.25 * NSP.slice(0, S.sun.p).filter((q) => q.l).length,
  nsNeed = () => NSP[S.sun.p]?.n ?? 1500,
  // strikes since the last piece fell
  nsHave = () => S.sun.h - NSP.slice(0, S.sun.p).reduce((a, q) => a + q.n, 0) - (S.sun.x || 0) * 1500,
  nsOn = () => run && nsOpen() && !run.trl && !run.bs && !run.lc && !tw("endless");
let nsPre = { k: "", on: 0 };
// where the gap is on this cast: the same after closing and opening the game
const nsX = () => {
  const n = Math.imul(run.st * 31 + run.w * 7 + run.r * 13 + (run.pid0 ??= 1 + ((R() * 900) | 0)) * 101, 2654435761) >>> 0;
  return XL + 62 + ((n % 997) / 997) * (XR - XL - 124);
};
const nsIn = (x) => Math.abs(x - nsX()) < NSW / 2;
function nsHit(s) {
  if (s.one.ns) return;
  s.one.ns = 1;
  const n = Math.min(1 + s.b, 25 - (cs.ns || 0)); // 25 for one cast at most
  cs.ns = (cs.ns || 0) + n;
  S.sun.h += n;
  if (nsLight()) pump(s, 1 + nsLight());
  s.c = "#ffd98a";
  nsPre.p = T;
  if (fxGap("nsun", 0.06)) {
    sfx("rune", { x: s.x, v: 0.7 });
    rings.push({ x: s.x, y: FT + 4, r: 60, c: "#ffd98a", l: 0.3, m: 0.3 });
    fxChips(s.x, FT + 6, "#ffd45e", 5, 260, Math.PI / 2, 1.6);
  }
  picks.push({ x: s.x, y: FT + 20, o: { c: "#a8641a", i: NSI }, s: "The sun cracks", k: "sun", l: 1 });
  if (!S.sun.t) {
    S.sun.t = 1;
    note("You struck the Black Sun. It keeps every crack.", { k: "hint", l: 5, pr: 3, i: { c: "#a8641a", i: NSI } });
  }
  while (nsHave() >= nsNeed()) nsFall();
}
// a piece of the crust comes down
function nsFall() {
  const q = NSP[S.sun.p];
  if (!q) {
    S.sun.x = (S.sun.x || 0) + 1;
    essence(50);
    return note("The sun warms you. +50 essence", { k: "sunp", l: 3, pr: 4, i: { c: "#a8641a", i: NSI } });
  }
  S.sun.p++;
  if (q.e) essence(q.e);
  sfx("phoenix");
  sfx("boom_big", { at: 0.1 });
  fxFlare(0.9, "255,214,120");
  fxQuake(12);
  fxWave(nsX(), FT, 420, "#ffd98a", 0.9, 24);
  slow = Math.max(slow, 0.5);
  note(`A piece of the Black Sun falls<br>${nsGift(q)}`, { k: "sunp", l: 4, pr: 5, c: "#ffd98a" });
  for (const e of foes) if (!e.dead && e.k != "boss") vuln(e, "sun", 0.25); // daylight hurts them for as long as they live
  featCheck();
}
const nsGift = (q) =>
  [q.l && `Spells that strike the sun: +${Math.round(100 * (nsLight() || 0.25))}% damage`, q.look && lookName(NSLOOK[q.look]), q.e && `+${q.e} essence`].filter(Boolean).join(", ");
{
  const bou = bounced,
    back = boardBack,
    mini = minimap,
    round = startRound,
    home_ = home;
  bounced = (s, code) => {
    const up = code == 1 && !s.wall && !s.edge && s.y <= FT + s.r + 6 && nsOn() && nsIn(s.x);
    if (up) nsHit(s);
    bou(s, code);
  };
  startRound = (first, again) => {
    round(first, again);
    nsPre.k = "";
    if (!run || !nsOn() || run.r || S.sun.t || hint || stg().boss || !first || (S.sun.told || 0) > 2) return;
    S.sun.told = (S.sun.told || 0) + 1;
    hint = "The sky has a gap. Spells that fly through it crack the Black Sun.";
  };
  boardBack = () => {
    back();
    if (nsOn()) nsSky();
  };
  minimap = () => {
    mini();
    const m = run && nsOn() && MAP();
    if (!m) return;
    g.globalAlpha = mapA;
    const x = m.x + 4 + (nsX() / W) * (m.w - 8);
    box("#ffd98a", x - 5, m.y - 2, 10, 4, 2);
    g.globalAlpha = 1;
  };
  home = () => {
    home_();
    if (mode != "home") return;
    let b = $("nsb");
    if (!b) {
      $("gap").insertAdjacentHTML?.("beforeend", `<button id="nsb" aria-label="The Black Sun"></button>`);
      b = $("nsb");
      if (b) b.onclick = () => (sfx("tap"), nsPage());
    }
    if (!b) return;
    b.hidden = !nsOpen();
    const f = cl(nsHave() / nsNeed(), 0, 1);
    b.className = S.sun.p > (S.sun.s || 0) ? "nw_" : "";
    b.innerHTML = `<svg viewBox="0 0 58 58" aria-hidden="true"><circle cx="29" cy="29" r="25" fill="#120a1ccc" stroke="#ffffff30" stroke-width="4"/><circle cx="29" cy="29" r="25" fill="none" stroke="#ffd45e" stroke-width="4" stroke-linecap="round" stroke-dasharray="${157 * f} 157" transform="rotate(-90 29 29)"/><path fill="#ffd98a" transform="translate(11.600 11.600) scale(.6)" d="${NSI}"/></svg>`;
  };
}
// the gap on the board: a torn edge with light behind it
const nsTear = () =>
  fxSpr("nstear", 240, 130, (k) => {
    const d = k.createRadialGradient(120, 0, 4, 120, 0, 118);
    d.addColorStop(0, "#fff3c4");
    d.addColorStop(0.25, "#ffcf6acc");
    d.addColorStop(1, "#ff9a3c00");
    k.fillStyle = d;
    k.beginPath();
    k.moveTo(28, 0);
    k.lineTo(212, 0);
    k.lineTo(236, 130);
    k.lineTo(4, 130);
    k.fill();
    k.fillStyle = "#fffbe8";
    k.beginPath();
    k.moveTo(28, 0);
    for (let i = 0; i <= 12; i++) k.lineTo(28 + (i * 184) / 12, i % 2 ? 15 : 6);
    k.lineTo(212, 0);
    k.fill();
  });
function nsSky() {
  if (FT < cam - 90 || FT > cam + H) return;
  const x = nsX(),
    p = Math.max(0, 1 - (T - (nsPre.p ?? -9)) / 0.4),
    on = mode == "aim" && nsAim(),
    r = 30 + S.sun.p;
  // the sun itself, right behind the edge
  nsSun(x, FT - 10, r * (1 + p * 0.12), p + (on ? 0.4 : 0));
  add(1);
  g.globalAlpha = 0.4 + 0.12 * Math.sin(T * 2) + p * 0.4 + (on ? 0.35 : 0);
  g.drawImage(nsTear(), x - 60, FT, 120, 65 + p * 30);
  g.globalAlpha = 1;
  add(0);
  ln("#ffd98a", 4, x - NSW / 2, FT + 1, x - NSW / 2 - 7, FT + 13);
  ln("#ffd98a", 4, x + NSW / 2, FT + 1, x + NSW / 2 + 7, FT + 13);
}
function nsAim() {
  const k = [aim.toFixed(3), run.casts, (T * 3) | 0].join();
  if (nsPre.k == k) return nsPre.on;
  nsPre.k = k;
  const p = trace(2);
  let on = 0;
  for (let i = 1; i < p.length && !on; i++) if (p[i][1] < FT + 26 && nsIn(p[i][0]) && !p[i][3]) on = 1;
  return (nsPre.on = on);
}

/* ---------- The sun, drawn ----------
   A golden disc under twelve black plates. The plates that have fallen are gone; the next one is cracked as far as it goes. */
function nsArt(k, r, n, f) {
  let sd = 77;
  const q = () => (sd = (sd * 16807) % 2147483647) / 2147483647,
    d = k.createRadialGradient(0, 0, 0, 0, 0, r);
  d.addColorStop(0, "#fffbe0");
  d.addColorStop(0.55, "#ffd45e");
  d.addColorStop(1, "#ff8a2c");
  k.fillStyle = d;
  k.beginPath();
  k.arc(0, 0, r, 0, TAU);
  k.fill();
  k.save();
  k.beginPath();
  k.arc(0, 0, r, 0, TAU);
  k.clip();
  // three plates in the middle, nine around them
  const P = [];
  for (let i = 0; i < 12; i++) {
    const a0 = i < 9 ? (i * TAU) / 9 : ((i - 9) * TAU) / 3 + 0.4,
      a1 = i < 9 ? ((i + 1) * TAU) / 9 : ((i - 8) * TAU) / 3 + 0.4;
    P.push(i < 9 ? [[a0, 0.52], [a0 + 0.02, 1.06], [(a0 + a1) / 2, 1.1], [a1 + 0.02, 1.06], [a1, 0.52], [(a0 + a1) / 2, 0.44]] : [[a0, 0], [a0, 0.52], [(a0 + a1) / 2 - 0.4, 0.5], [(a0 + a1) / 2 + 0.3, 0.46], [a1, 0.52]]);
  }
  const order = [2, 7, 10, 4, 0, 8, 5, 11, 1, 6, 3, 9];
  order.forEach((i, j) => {
    if (j < n) return;
    const pts = P[i].map(([a, z]) => [Math.cos(a) * z * r, Math.sin(a) * z * r]);
    k.beginPath();
    pts.forEach(([x, y]) => k.lineTo(x, y));
    k.closePath();
    k.fillStyle = ["#150b22", "#1c0f2e", "#110819"][i % 3];
    k.fill();
    k.strokeStyle = n || f > 0.02 ? "#ff9a3c" : "#3a2256";
    k.lineWidth = r * (0.012 + 0.016 * (n / 12));
    k.stroke();
    // cracks
    const c = j == n ? f : 0,
      mx = pts.reduce((a, z) => a + z[0], 0) / pts.length,
      my = pts.reduce((a, z) => a + z[1], 0) / pts.length;
    k.lineWidth = r * 0.022;
    k.strokeStyle = "#ffd45e";
    for (let z = 0; z < Math.ceil(c * 7); z++) {
      let x = mx,
        y = my;
      const a = z * 2.4 + i;
      k.beginPath();
      k.moveTo(x, y);
      for (let u = 0; u < 3; u++) k.lineTo((x += Math.cos(a + q() - 0.5) * r * 0.1), (y += Math.sin(a + q() - 0.5) * r * 0.1));
      k.stroke();
    }
  });
  k.restore();
  k.strokeStyle = n > 11 ? "#fff3c4" : "#ffb347";
  k.lineWidth = r * 0.03;
  k.beginPath();
  k.arc(0, 0, r, 0, TAU);
  k.stroke();
}
let nsPic = {};
function nsSun(x, y, r, a = 0) {
  const f = cl(nsHave() / nsNeed(), 0, 1),
    k = S.sun.p + "," + Math.floor(f * 7);
  if (nsPic.k != k) {
    const c = document.createElement("canvas");
    c.width = c.height = 320;
    const q = c.getContext("2d");
    q.translate(160, 160);
    nsArt(q, 154, S.sun.p, f);
    nsPic = { k, c };
  }
  add(1);
  glow("#ff9a3c", x, y, r * (1.7 + 0.05 * Math.sin(T * 1.3) + S.sun.p * 0.04), 0.45 + S.sun.p * 0.04 + a * 0.4);
  add(0);
  g.drawImage(nsPic.c, x - r * 1.04, y - r * 1.04, r * 2.08, r * 2.08);
}
// behind the boss on the home screen; called from homeScene()
function nsHome(y0, h) {
  if (S.vw == INF_VW) return;
  nsSun(W / 2, y0 + h * 0.3, Math.min(150, h * 0.46), 0);
}

/* ---------- Its page ---------- */
const NSLOOK = {
  staff: ["staff", STAFFS.push(["Sunlight", "#ffcf6a"]) - 1],
  fam: trFam("Little sun", (b, bl) => {
    const h = -14 + b * 2.5;
    add(1);
    glow("#ffb347", 0, h, 30, 0.9);
    add(0);
    for (let i = 0; i < 8; i++) {
      const a = (i * TAU) / 8 + T * 0.5;
      poly("#ffb347", Math.cos(a - 0.22) * 10, h + Math.sin(a - 0.22) * 10, Math.cos(a) * 16, h + Math.sin(a) * 16, Math.cos(a + 0.22) * 10, h + Math.sin(a + 0.22) * 10);
    }
    el(0, h, 9.5, 9.5, "#ffd45e");
    for (const s of [-1, 1]) {
      el(s * 3.4, h - 1, 1.5, 2.3 * bl, "#1a1026");
      el(s * 6, h + 2.4, 1.8, 1.1, "#ff8a5c");
    }
    ln("#1a1026", 1.4, -2, h + 3, 0, h + 4.4, 2, h + 3);
  }),
  hat: trHat("Crown of dawn", (RB, t) => {
    trHair();
    add(1);
    glow("#ffb347", t * 0.4, -25, 34, 0.7);
    add(0);
    for (let i = 0; i < 7; i++) {
      const a = Math.PI + (i * Math.PI) / 6,
        z = i % 2 ? 23 : 30;
      poly("#ffd45e", Math.cos(a - 0.13) * 12, -15 + Math.sin(a - 0.13) * 10, Math.cos(a) * z, -15 + Math.sin(a) * z, Math.cos(a + 0.13) * 12, -15 + Math.sin(a + 0.13) * 10);
    }
    el(0, -15, 14, 4, "#ff9a3c");
    el(0, -16, 12, 2.6, "#fff3c4");
  }),
};
FEATS.push(
  ...[
    ["ns1", "First light", "Knock 5 pieces off the Black Sun", 5, () => S.sun.p, 80, NSI, NSLOOK.staff],
    ["ns2", "Daybreak", "Knock 8 pieces off the Black Sun", 8, () => S.sun.p, 150, NSI, NSLOOK.fam],
    ["ns3", "Dawn bringer", "Knock 11 pieces off the Black Sun", 11, () => S.sun.p, 300, NSI, NSLOOK.hat],
  ].map(([k, n, t, g, v, e, i, look]) => ({ k, n, t, g, v: () => v() || 0, e, i, look })),
);
featCheck(1);
function nsPage() {
  const p = S.sun.p,
    q = NSP[p],
    l = nsLight();
  S.sun.s = p;
  save();
  $("home").hidden = true;
  show(
    `${mHead("The Black Sun", "", 1)}<canvas id="nsc" width="440" height="440" aria-hidden="true"></canvas><h3>${p} of 12 pieces have fallen</h3>${
      q ? `<div class="bar big nsbar"><i style="transform:scaleX(${cl(nsHave() / nsNeed(), 0, 1)})"></i><span>${nsHave()} of ${nsNeed()} strikes</span></div>` : `<p>The day is back. Its light still pays: 50 essence for every 1,500 strikes.</p>`
    }<div class="found"><div class="fi">${ico({ c: "#a8641a", i: NSI })}<p>Every board has a gap in the sky. Send a spell through it to strike the sun.</p></div><div class="fi">${ico({ c: "#5b4a9a", i: I.zig })}<p>Each bounce before it counts as one more strike.</p></div>${
      l ? `<div class="fi gold">${ico({ c: "#c98a00", i: I.bolt })}<p><b>Sunlight</b><br>Spells that struck the sun deal ${Math.round(l * 100)}% more damage.</p></div>` : ""
    }${q ? `<div class="fi later big_">${ico({ c: "#3a2256", i: q.look ? I.hat : q.l ? I.bolt : I.gem })}<p><b>The next piece brings</b><br>${q.l ? `Sunlight: ${Math.round(l * 100 + 25)}% more damage for spells that struck the sun` : ""}${q.l && q.e ? ", " : ""}${q.look ? "A new look: " + lookName(NSLOOK[q.look]).toLowerCase() : ""}${q.e ? q.e + " essence" : ""}</p></div>` : ""}</div>`,
    "tight sk nspg",
  );
  const c = $("nsc")?.getContext?.("2d");
  if (c) {
    c.translate(220, 220);
    const d = c.createRadialGradient(0, 0, 130, 0, 0, 218);
    d.addColorStop(0, "#ff9a3c" + (p > 5 ? "cc" : "77"));
    d.addColorStop(1, "#ff9a3c00");
    c.fillStyle = d;
    c.fillRect(-220, -220, 440, 440);
    nsArt(c, 160, p, cl(nsHave() / nsNeed(), 0, 1));
  }
  $("ov").onclick = null;
}
if (typeof ahead == "function") ahead({ id: "sun", n: "The Black Sun", t: "A gap in the sky, and a sun to crack", i: NSI, w: 2, open: nsOpen, how: "Reach " + WORLDS[1].n });
