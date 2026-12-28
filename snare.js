/* Hexbound: the Star Snare, from world 6 on. The first wall your first spell touches keeps a star. When the third star
   lands, the three close a triangle and everyone inside is struck; then the sky is empty again. You plan it across three casts,
   and while you aim the triangle you are about to close is shown. Names start with nt.
     run.nt = [[x, y], ...]   the stars of this stage, two at most
   Nothing here for trials, bonus stages and the climb. */
const NTD = 2.2, // of one hit of your strongest spell
  NTI = "M29 5l5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1zM8 38l3 5 6 1-4 4 1 6-6-3-6 3 1-6-4-4 6-1zM50 38l3 5 6 1-4 4 1 6-6-3-6 3 1-6-4-4 6-1z",
  ntOpen = () => S.wu > 5,
  ntOn = () => run && ntOpen() && !run.trl && !run.bs && !run.lc && (run.inf ? run.st > 9 : run.w > 4 || run.loop > 0),
  ntSide = (a, b, x, y) => (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]),
  // is an enemy inside the triangle, or touching its edge?
  ntIn = (P, e) => {
    const s = Math.sign(ntSide(P[0], P[1], P[2][0], P[2][1])) || 1;
    return P.every((a, i) => {
      const b = P[(i + 1) % 3];
      return (s * ntSide(a, b, e.x, e.y)) / (hyp(b[0] - a[0], b[1] - a[1]) || 1) > -e.r * 0.5;
    });
  };
let ntPre = { k: "", p: null },
  ntFx = null; // the triangle that just closed
// the first wall a cast along the aim line touches; nothing when an enemy is in the way
function ntWall() {
  const k = [aim.toFixed(3), PX, run.casts, (T * 4) | 0].join();
  if (ntPre.k == k) return ntPre.p;
  ntPre.k = k;
  ntPre.p = null;
  const [a, y] = rcFrom(aim, PX, GY()),
    o = { x: PX, y, vx: Math.cos(a) * TUNE.speed, vy: Math.sin(a) * TUNE.speed, r: shotR(lead()) * rcSize(), ...FLY };
  for (let i = 0; i < 700; i++) {
    o.jump = 0;
    const c = move(o, STEP / TUNE.speed);
    if (c == 1) return (ntPre.p = [o.x, o.y]);
    if (o.y > K + 12 || o.sunk || foes.some((e) => !e.dead && hyp(e.x - o.x, e.y - o.y) < e.r + o.r)) return null;
  }
  return null;
}
function ntStar(x, y) {
  const L = (run.nt ??= []);
  cs.ntd = 1;
  x = cl(x, XL + 10, XR - 10);
  y = cl(y, FT + 10, K - 10);
  const i = L.findIndex((p) => hyp(p[0] - x, p[1] - y) < 56);
  if (i >= 0) return void (L[i] = [x, y]); // too close to another one: that one moves
  L.push([x, y]);
  ring(x, y, 40, "#cfe0ff");
  sfx("prism", { x });
  if (L.length < 3) return;
  const P = L.splice(0);
  ntFx = { P, t: T };
  const hit = foes.filter((e) => !e.dead && e.k != "image" && ntIn(P, e));
  sfx("beam");
  if (hit.length > 2) (sfx("boom_big", { at: 0.08 }), fxQuake(8), fxFreeze(0.05));
  P.forEach((a, j) => beams.push({ p: [...a, ...P[(j + 1) % 3]], l: 0.5, m: 0.5, w: 7, c: "#9fc0ff" }));
  for (const e of hit) hurt(e, best() * NTD, { area: 1, can: 1, c: "#cfe0ff" });
  if (hit.length) note(`${plural(hit.length, "enemy").replace("enemys", "enemies")} snared`, { k: "snare", l: 1.6, c: "#cfe0ff" });
  fcHot((P[0][1] + P[1][1] + P[2][1]) / 3, 4);
}
ON.stage.push(() => (run.nt = []));
{
  const bou = bounced,
    back = boardBack,
    round = startRound,
    bodies = fxBodies,
    shape = reshape;
  bounced = (s, code) => {
    if (code == 1 && !s.sub && !cs.ntd && ntOn()) ntStar(s.x + (s.nx ? -s.nx * s.r : 0), s.y + (s.ny ? -s.ny * s.r : 0));
    bou(s, code);
  };
  reshape = () => {
    const f0 = FT;
    shape();
    if (run.nt?.length && FT != f0) run.nt = run.nt.filter((p) => p[1] > FT + 6);
  };
  startRound = (first, again) => {
    round(first, again);
    ntPre.k = "";
    if (!run || !ntOn() || hint) return;
    const n = run.nt?.length || 0;
    if (!S.f.nt && n < 2) hint = n ? "Two more walls. Three stars close a snare around everyone between them." : "The first wall your spell touches keeps a star. Three stars close a snare.";
    if (n == 2 && !S.f.nt2) {
      S.f.nt = S.f.nt2 = 1;
      hint = "Aim at a third wall. Everyone inside the triangle is struck.";
    }
  };
  boardBack = () => {
    back();
    if (ntOn()) ntBack();
  };
  fxBodies = () => {
    bodies();
    if (run && ntOn() && mode == "aim" && run.nt?.length == 2) {
      const p = ntWall();
      if (!p) return;
      const P = [...run.nt, p];
      for (const e of foes) if (!e.dead && e.y > cam - 40 && e.y < cam + H + 40 && ntIn(P, e)) circ(e.x, e.y, e.r + 6, "#cfe0ff", 2.4);
    }
  };
}
const ntSpr = () =>
  fxSpr("ntstar", 80, 80, (k) => {
    k.translate(40, 40);
    const d = k.createRadialGradient(0, 0, 0, 0, 0, 38);
    d.addColorStop(0, "#dbe6ffcc");
    d.addColorStop(0.4, "#8fb0ff55");
    d.addColorStop(1, "#8fb0ff00");
    k.fillStyle = d;
    k.fillRect(-40, -40, 80, 80);
    k.fillStyle = "#f4f8ff";
    k.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * TAU) / 8 - Math.PI / 2,
        r = i % 2 ? 6 : 21;
      k.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    k.fill();
  });
function ntBack() {
  const L = run.nt || [],
    star = (p, a, z = 1) => {
      g.globalAlpha = a;
      g.drawImage(ntSpr(), p[0] - 24 * z, p[1] - 24 * z, 48 * z, 48 * z);
      g.globalAlpha = 1;
    },
    tri = (P, a) => {
      g.globalAlpha = a;
      poly("#8fb0ff", ...P.flat());
      g.globalAlpha = 1;
    };
  if (mode == "aim") {
    const p = ntWall();
    if (p) {
      if (L.length == 2) {
        tri([...L, p], 0.2);
        g.setLineDash([7, 8]);
        ln("#cfe0ffcc", 2, ...L[0], ...p, ...L[1]);
        g.setLineDash([]);
      }
      star(p, 0.55 + 0.25 * Math.sin(T * 6), 0.8);
    }
  }
  if (L.length == 2) ln("#8fb0ff55", 2, ...L[0], ...L[1]);
  for (const p of L) star(p, 1, 1 + 0.08 * Math.sin(T * 3 + p[0]));
  if (ntFx) {
    const f = (T - ntFx.t) / 0.6;
    if (f >= 1 || f < 0) ntFx = null;
    else {
      add(1);
      tri(ntFx.P, 0.6 * (1 - f) ** 2);
      add(0);
    }
  }
}
if (typeof ahead == "function") ahead({ id: "snare", n: "Star Snare", t: "Three stars close a snare", i: NTI, w: 6, open: ntOpen, how: "Reach " + WORLDS[5].n });
