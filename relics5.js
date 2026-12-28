/* Hexbound: 50 relics that change the cast itself and how you aim it. Loaded after relicsets.js, before game.js: only definitions here.

   rcRelic("fold", { rq, tg, aw, n, i, c, t, on }) adds relic z_rcfold. It is a rsRelic (relicsets.js) where only the number of copies counts:
     o.n is 1 for one copy, 2 for two and 4 for three, because the third turns gold.
     rq 0 common to 4 mythic, tg its family, aw: { tg, n, t } a second ability, on while awake("z_rcfold").
   More events, besides those in relicsets.js:
     volley(L)  the shots of this cast, ready to go: push more into L, or change them    fly(dt) every frame while spells fly
   Damage is always a share of best(), your strongest spell's hit: rcD(x) writes it, rcHit(e, x) deals it.
   What a relic remembers is in rsS() (saved with the run), what lasts for one cast is in cs.
   Every effect goes through rsCan(tag, times per cast). Nothing here waits longer than about a second. */
const RCI = {
  fair: "M27 6h4v40h9v5H18v-5h9zM8 13h42v4H8zM13 19l8 15H5zm32 0 8 15H37zM5 36h16q-1 6-8 6t-8-6zm32 0h16q-1 6-8 6t-8-6z",
  chalk: "M10 8h6v42h-6zM24 18l6-6 8 8 8-8 6 6-8 8 8 8-6 6-8-8-8 8-6-6 8-8z",
  back: "M12 50V22Q12 8 28 8t16 14v10h9L39 50 25 32h9V22q0-5-6-5t-6 5v28z",
  spy: "M6 34 34 20l6 12-28 14zM36 18l10-6 8 18-10 5zM22 42h6l6 12h-6zM8 48l4-2 2 5-4 2z",
  cat: "M8 42q0-16 18-16h10l2-9 5 5h5l4-5 1 12q-1 7-8 8-1 11-13 11H20Q8 48 8 42m6 2q8 5 16 0-8-9-16 0z",
  pong: "M6 8h6v42H6zm40 0h6v42h-6zM16 14l20 8-3 3 5 7-5 3-5-7-4 3zM22 38a6 6 0 1 0 1 0z",
  lamp: "M22 6h14v5H22zM17 14h24l5 26H12zm7 6-3 14h16l-3-14zM10 43h38v7H10zM29 22q6 6 0 11-6-5 0-11",
  door: "M12 52V24a17 18 0 0 1 34 0v28h-7V24a10 11 0 0 0-20 0v28zM29 24l4 7 8 1-6 5 2 8-8-4-8 4 2-8-6-5 8-1z",
  tilt: "M4 38 50 18l4 8L8 46zM24 47h10l6 8H18zM18 12a7 7 0 1 0 1 0z",
  metro: "M20 8h18l8 44H12zm5 6-6 32h20l-3-18-7 14-4-2 10-18-2-8zM40 8l5 2-9 18-4-2z",
  bull: "M29 6a23 23 0 1 0 1 0zm0 7a16 16 0 1 1-1 0zm0 5a11 11 0 1 0 1 0zm0 6a5 5 0 1 1-1 0z",
  chain: "M4 20h50v32H4zm6 5 19 14 19-14v-1H10zM29 2q9 8 4 14-1 2-5 2-7 0-6-7 2 2 4 1-1-6 3-10z",
  bank: "M4 50 24 12l10 22L50 6l4 3-19 36-11-23L9 52zM44 40a7 7 0 1 0 1 0z",
  solo: "M22 8h14v18a7 7 0 0 1-14 0zM15 24h4q0 13 10 13t10-13h4q0 15-12 17v6h9v5H18v-5h9v-6q-12-2-12-17",
  sight: "M4 50 40 14l4 4L8 54zM43 3l3 8 8 3-8 3-3 8-3-8-8-3 8-3zM14 14l5 9-9-5zM46 34l5 9-9-5z",
  ties: "M29 5a8 8 0 1 0 1 0zM12 36a8 8 0 1 0 1 0zM46 36a8 8 0 1 0 1 0zM27 22h4v7h17v5h-5v-1H15v1h-5v-5h17z",
  weather: "M29 4l25 19-3 4-3-2v28H10V25l-3 2-3-4zm0 17a8 8 0 1 0 1 0zM16 42v6h26v-6z",
  grave: "M6 52V26a9 9 0 0 1 18 0v26zm28 0V26a9 9 0 0 1 18 0v26zM22 14q7-9 14 0l3-3v10H29l4-4q-4-4-8 0zM12 28h6v4h-6zm28 0h6v4h-6z",
  chairs: "M10 6h6v20h12v26h-6V34h-6v18h-6zM48 6h-6v20H30v26h6V34h6v18h6z",
  key: "M20 7a13 13 0 1 0 1 0zm0 7a6 6 0 1 1-1 0zM29 27l24 21-5 6-5-5-4 5-5-5 4-5-14-12z",
  back2: "M7 14h30V5l15 13-15 13v-9H7zM51 36H21v-9L6 40l15 13v-9h30z",
  cards: "M29 6 40 27H18zm0 8-5 9h10zM16 30l11 21H5zm0 8-5 9h10zm26-8 11 21H31zm0 8-5 9h10z",
  paddle: "M8 42h42v9H8zM29 24a7 7 0 1 0 1 0zM12 8l12 12-4 3zM44 6 36 18l5 3z",
  train: "M8 14a10 8 0 0 1 10-8h22a10 8 0 0 1 10 8v24a7 7 0 0 1-7 7H15a7 7 0 0 1-7-7zm7 1v12h28V15zM18 32a4 4 0 1 0 1 0zm22 0a4 4 0 1 0 1 0zM14 47h7l-5 7H9zm23 0h7l5 7h-7z",
  moon: "M25 6a20 20 0 1 0 1 0zm-6 10a4 4 0 1 1-1 0zm12 8a6 6 0 1 1-1 0zM18 30a3 3 0 1 1-1 0zM48 8q8 22-10 42l-3-3Q50 30 44 10z",
  boots: "M14 6h15v26q14 3 16 12v8H12q3-22 2-46zM36 10h16v4H36zm3 8h14v4H39zm-2 8h11v4H37z",
  bow: "M14 6q34 8 34 46l-6-4Q40 16 10 12zM10 12l32 36-3 3L8 15zM8 50 36 20l-6-1 14-6-5 15-2-5L12 53z",
  dare: "M10 8h30v42H10zm8 7v6h14v-6zm0 11v4h14v-4zm0 8v4h9v-4zM44 6h7v26h-7zm0 32h7v8h-7z",
  wander: "M8 50q-4-14 10-16t10-14q0-8 10-8V5l16 11-16 11v-7q-3 0-3 4 0 14-13 16-8 1-6 10zM40 38a6 6 0 1 0 1 0z",
  brawl: "M6 22h16l4 5v10l-5 5H8l-3-6zm46 0H36l-4 5v10l5 5h13l3-6zM26 6h5l-1 12h-3zM12 8l7 9-3 2-7-8zm34 0-7 9 3 2 7-8zM27 46h4v8h-4z",
  last: "M29 20a15 15 0 1 0 1 0zm-6 11a3 3 0 1 1-1 0zm13 0a3 3 0 1 1-1 0zM21 40h16v3H21zM17 18V6l7 5 5-8 5 8 7-5v12z",
  hen: "M34 8q10 0 11 9l8 4-8 3q0 6-3 10-2 12-15 12Q8 46 6 24l12 7q8-4 8-13 0-10 8-10m4 6a2 2 0 1 0 1 0zM22 47h4v7h-4zm8 0h4v7h-4zM33 2l3 5h-8z",
  courier: "M14 6h30v5q8 2 8 12H6q0-10 8-12zM6 26h19v7h8v-7h19v13H6zM14 42h6l-5 11H9zm24 0h6l5 11h-6z",
  robes: "M20 6h18l14 14-8 9-3-3v26H29V6h-9zM17 9v43h9V9zM8 20l9-9v15l-3 3z",
  cue: "M21 16a16 16 0 1 0 1 0zm-5 8a5 4 0 1 1-1 0zM36 12l14-9 3 5-14 8zm6 14 13-3 1 6-13 2z",
  ruler: "M6 8h12v42H6zm3 6v3h5v-3zm0 9v3h5v-3zm0 9v3h5v-3zm0 9v3h5v-3zM22 8h10l-4 42h-6zm14 0h16v7l-10 6 10 6v7l-10 6 10 5v5H36l3-12-3-9 3-7z",
  guard: "M29 18a11 11 0 1 0 1 0zM29 3a26 26 0 0 1 22 13l-5 3A20 20 0 0 0 29 9zM54 25a26 26 0 0 1-12 26l-3-5a20 20 0 0 0 9-20zM33 55A26 26 0 0 1 5 38l6-2a20 20 0 0 0 22 13zM3 31a26 26 0 0 1 14-24l3 5A20 20 0 0 0 9 31z",
  fold: "M27 10v42L6 44V4zM31 10v42l21-8V4zM11 12v26l11 4V17zm36 0v26l-11 4V17z",
  towers: "M6 22v-9h4v4h4v-4h4v4h4v-4h4v9l-4 4v26H10V26zM40 4l4 9h4l-4 4v16l6 6H32l6-6V17l-4-4h4zM33 43h16v9H33z",
  breath: "M29 21a8 8 0 1 0 1 0zM29 2l5 9H24zm0 54 5-9H24zM2 29l9-5v10zm54 0-9-5v10zM12 9a5 5 0 1 0 1 0zm33 0a5 5 0 1 0 1 0zM12 40a5 5 0 1 0 1 0zm33 0a5 5 0 1 0 1 0z",
  undo: "M31 8a21 21 0 1 1-20 28l7-2A14 14 0 1 0 22 19l6 7-21 2L10 7l6 6A21 21 0 0 1 31 8m-3 11h5v10l8 5-3 4-10-6z",
  heart: "M29 5a23 23 0 1 0 1 0zm0 6a17 17 0 0 1 0 34zM10 52h8l-3 4H9zm30 0h8l1 4h-6z",
  orb: "M29 15a14 14 0 1 0 1 0zM27 2h5v8h-5zm0 46h5v8h-5zM2 27h8v5H2zm46 0h8v5h-8zM10 6l6 6-4 4-6-6zm38 0 4 4-6 6-4-4zM12 42l4 4-6 6-4-4zm34 0 6 6-4 4-6-6z",
  choir: "M10 46a6 6 0 1 0 1 0zM16 12l14-4v6l-10 3v32h-4zM30 40a5 5 0 1 0 1 0zM35 18l9-3v5l-6 2v21h-3zM46 34a4 4 0 1 0 1 0zM49 24l5-2v4l-3 1v11h-2z",
  chess: "M6 6h46v46H6zm4 4v9h9v-9zm18 0v9h9v-9zM19 19v9h9v-9zm18 0v9h9v-9zM10 28v9h9v-9zm18 0v9h9v-9zM19 37v9h9v-9zm18 0v9h9v-9z",
  strings: "M6 8h46v6H6zM14 14h2v20h-2zm14 0h2v12h-2zm14 0h2v20h-2zM29 26a6 6 0 1 0 1 0zM22 39h14l3 15h-6l-4-9-4 9h-6zM12 34h6v8h-6zm28 0h6v8h-6z",
  rope: "M8 10a5 5 0 0 1 10 0l-2 4v30h6v7H4v-7h6V14zm32 0a5 5 0 0 1 10 0l-2 4v30h6v7H36v-7h6V14zM16 18q13 18 26 0v8q-13 16-26 0z",
  hole: "M29 20a9 9 0 1 0 1 0zM29 5q24 0 24 22-4-14-20-14-10 0-15 8Q18 5 29 5m0 48Q5 53 5 31q4 14 20 14 10 0 15-8 0 16-11 16",
  ice: "M14 6h30l9 13v20l-9 13H14L5 39V19zm3 6-6 9v16l6 9h24l6-9V21l-6-9zM29 18l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z",
  pit: "M6 6h46v8q-23 9-46 0zM6 44q23-9 46 0v8H6zM26 18h6v13h6l-9 11-9-11h6z",
};

/* ---------- Helpers ---------- */
const rcD = (x) => P(x) + " of your best hit" + (run?.wep ? ` (now ${fmt(best() * x)})` : ""),
  rcHit = (e, x, c) => rsHit(e, best() * ovr() * x, c),
  rcRelic = (k, o) => rsRelic("rc" + k, { flat: 1, mq: o.rq, cap: 3, top: o.rq > 3 ? 1 : 0, ...o }),
  rcY = (f) => K - f * (K - TOP), // a height on the screen nearest to you, so it survives another screen shape
  rcF = (y) => (K - y) / (K - TOP),
  // still before the cast? (also when a menu is open)
  rcAimed = () => cs.time == null && mode != "fire" && mode != "march",
  // which third of the board you aim at: 0 left, 1 middle, 2 right
  rcThird = (a = aim) => cl(Math.floor(((a + Math.PI) * 3) / Math.PI), 0, 2),
  // decided once per cast. fresh: another third than the last cast
  rcTurn = () => (cs.rcq ??= { t: rcThird(), fresh: rsS().rcL !== rcThird() }),
  // the shot that left first
  rcLead = (s) => (cs.lead ? s == cs.lead : (cs.rcl ??= s.id) == s.id),
  // did shot s pass this spot since the last frame?
  rcBy = (s, x, y, r) => {
    const n = s.tr.length,
      a = n ? s.tr[n - 2] : s.x,
      b = n ? s.tr[n - 1] : s.y;
    return segD(x, y, a, b, s.x, s.y) < r + s.r;
  };
// is this second ability awake? It is about to do something, so its icon lights up
const rcUp = (k) => awake("z_rc" + k) && (lit("z_rc" + k), true);
let rcV = [], // pictures on their way: { k, x, y, x2, y2, t, l, c, ... }
  rcPull = null, // what bends spells this cast: { moon: [x, y], tilt: -1 or 1 }
  rcT = null, // where your finger is while spells fly
  rcBowT = 0; // when you began to hold the Cast button
const rcShow = (k, x, y, x2, y2, l, c, o) => rcV.length < 40 && rcV.push({ k, x, y, x2, y2, t: T, l, c, ...o });
// the closest free spot to x, y
function rcFree(x, y, r, far = 120) {
  for (let i = 0; i < 60; i++) {
    const d = (far * i) / 60,
      a = cl(x + Math.cos(i * 2.4) * d, XL + r + 4, XR - r - 4),
      b = cl(y + Math.sin(i * 2.4) * d, FT + r + 12, K - 70);
    if (!blocked(a, b, r) && !run.foes.some((f) => !f.dead && hyp((f.tx ?? f.x) - a, (f.ty ?? f.y) - b) < f.r + r + 4)) return { x: a, y: b };
  }
}
// a pair of portals that is gone again after n casts
function rcDoor(a, b, n, o) {
  if (!a || !b || hyp(a.x - b.x, a.y - b.y) < 70) return;
  const q = { t: "portal", x: a.x, y: a.y, x2: b.x, y2: b.y, c: 1, rcl: n, pop: 0.3, id: 6000 + ((R() * 1e6) | 0), ...o };
  Object.assign(q, { x0: q.x, y0: q.y, x20: q.x2, y20: q.y2 });
  feet(q);
  objs.push(q);
  return q;
}
const rcSoft = () => rsLive().filter(rsSoft),
  rcTop = (L = rsLive()) => L.sort((a, b) => b.hp - a.hp)[0];

/* ---------- Two towers: is this cast from the far end? ---------- */
const rcTower = () => !!(run && run.rel.z_rctowers && !run.bs && (cs.rcfar ?? (run.casts + (rcAimed() ? 0 : 1)) % 2)),
  rcFar = () => rcTower() != !!cs.pwfar, // Pim's power takes you to the other end
 
  rcTopY = () => FT + 14,
  rcCam = () => (rcFar() ? FT - TOP : 0),
  // the relics that change what the aim line has to show. a, x, y as in trace()
  rcFrom = (a, x, y) => (rcFar() && x == PX && y == GY() ? [-a, rcTopY()] : [a, y]),
  rcSize = () => (run.rel.z_rcorb ? 2.4 : 1),
  rcSee = () => (rel("z_rcspy") ? 2 + rel("z_rcspy") : 0);

/* ---------- Called by the game ---------- */
// after every relic had its turn before the aim. Also when a run is resumed
function rcRound() {
  const s = rsS();
  rcV = [];
  rcT = null;
  rcBowT = 0;
  if (rel("z_rcboots") && s.rcx != null && !tw("drift") && !tw("squeeze") && !tw("bxcorner")) PX = s.rcx;
  rcPull = null;
  if (rel("z_rcmoon")) (rcPull ??= {}).moon = [[195, 100, 290][run.casts % 3], rcY([0.5, 0.62, 0.62][run.casts % 3])];
  if (rel("z_rctilt")) (rcPull ??= {}).tilt = s.rcL0 > 0 ? -1 : 1;
}
// called from move(), so the aim line bends the same way. f counts distance, not time
function rcBend(o, f) {
  if (!run) return 0;
  const { moon, tilt } = rcPull;
  if (tilt) o.vx += tilt * 250 * f;
  if (moon) {
    const dx = moon[0] - o.x,
      dy = moon[1] - o.y,
      d = hyp(dx, dy);
    if (d < 170 && d > 10) {
      o.vx += (dx / d) * 1500 * (1 - d / 170) * f;
      o.vy += (dy / d) * 1500 * (1 - d / 170) * f;
      return 1;
    }
  }
  return tilt ? 1 : 0;
}
// Seven-league boots: walk along your line. Called from the input code; true when the touch was for the feet
function rcWalk(x, y) {
  if (!run.rel.z_rcboots || y < K + 4 || rcFar() || tw("drift") || tw("squeeze") || tw("bxcorner")) return 0;
  PX = rsS().rcx = Math.round(cl(x, 112, 278)); // clear of the two buttons
  return 1;
}
// a finger on the board while spells fly. y is on the board
function rcDown(x, y, sy) {
  if (run.rel.z_rcundo && hyp(x - RCU[0], sy - RCU[1]()) < 32) return rcUndo();
  if (mode != "fire") return;
  if (cs.rchold) rcRelease({ x, y });
  if (run.rel.z_rcstrings) rcT = { x, y };
}
const rcMove = (x, y) => rcT && (rcT = { x, y });
$rcBow: {
  // the Cast button is held down before it is let go
  const b = document.getElementById("fire");
  b.addEventListener("pointerdown", () => (rcBowT = T));
  b.addEventListener("pointercancel", () => (rcBowT = 0));
}
const rcDrawn = () => (rcBowT && run?.rel.z_rcbow ? cl((T - rcBowT - 0.2) / 0.8, 0, 1) : 0);
// where the cast is written down, once all its shots are lined up
ON.cast.push((L) => {
  const s = rsS(),
    q = rcTurn();
  if (rcFar()) for (const q of L) q.far = q.far ? 0 : 1;
  rsOn("volley", L);
  s.rcL = q.t;
  s.rcL0 = Math.cos(aim);
});
ON.stage.push(() => (rsS().rcA = []));
// the hourglass: the run as it was saved before this cast
const RCU = [356, () => K - 52];
function rcUndo() {
  if (rsS().undo === D() || run.bs || !S.run2 || S.run2.pend || !/fire|march/.test(mode)) return;
  JSON.parse(earned).forEach((v, i) => (S[EARN[i]] = v));
  Object.assign((S.run2.rs ??= {}), { undo: D(), undone: 1 });
  foes = shots = line = [];
  lates = [];
  boomQ = [];
  $("cont").onclick();
  scout = 0;
  mt = 9;
  hint = "";
  banner = null;
  for (const e of foes) e.age = 9;
  sfx("rewind");
  say("That never happened", GX, near0(0.5), "#9fd0ff", 26, 1.3);
  fxWave(GX, near0(0.5), 420, "#9fd0ff");
}
// Held breath: the shots that waited leave toward p
function rcRelease(p) {
  const L = cs.rchold,
    far = rcFar(),
    y = far ? rcTopY() : GY(),
    q = Math.atan2(p.y - y, p.x - PX),
    a = far ? -q : q;
  cs.rchold = null;
  line.push(...L.map((z, i) => ({ ...z, t: 0.02 + i * 0.04, f: a - aim + z.f * 0.5, far: far ? 1 : 0 })));
  rcShow("wave", PX, y, 0, 0, 0.35, "#ffd45e", { r: 90 });
  sfx("cast");
}
// One great orb: everything it held flies out of it
function rcBurst(s) {
  const L = cs.rcorb;
  if (!L) return;
  cs.rcorb = null;
  s.dead = 1;
  const x = cl(s.x, XL + 12, XR - 12),
    y = cl(s.y, FT + 16, K - 24),
    low = y > K - 70;
  rcShow("wave", x, y, 0, 0, 0.45, "#ffe9a8", { r: 130 });
  puff(x, y, "#ffe9a8", 26, 320);
  shake = Math.max(shake, 7);
  sfx("boom_big", { x });
  if (rcUp("orb")) boom(x, y, 90, best() * ovr() * 1.2, null, 1);
  L.forEach((q, i) => launch(q.k, low ? -Math.PI + 0.25 + ((Math.PI - 0.5) * (i + 0.5)) / L.length : aim + (i * TAU) / L.length, q.d, { x, y, rs: q.rs }, q.i));
}

/* ---------- The dares of the trick card ---------- */
// words, may it be asked now, is it done. d: { b bounces, h hits, L, R, T walls, P, B }
const RCDARE = {
  L: ["left wall before any enemy", () => 1, (d) => d.L && !d.h],
  R: ["right wall before any enemy", () => 1, (d) => d.R && !d.h],
  T: ["touch the far wall", () => LEN < 1.7, (d) => d.T],
  two: ["2 bounces before any enemy", () => 1, (d) => d.b > 1 && !d.h],
  three: ["hit 3 enemies", () => run.foes.length > 4, (d) => d.h > 2],
  P: ["go through a portal", () => objs.some((o) => o.t == "portal" && Math.max(o.y, o.y2) > TOP), (d) => d.P],
  B: ["touch a bumper", () => objs.some((o) => o.t == "bump" && o.y > TOP), (d) => d.B],
};
function rcDare(s, f) {
  const k = rsS().dare;
  if (!k || cs.rcdare || s.sub || !rcLead(s)) return;
  const d = (cs.rcd ??= { b: 0, h: 0 });
  f(d);
  if (!RCDARE[k][2](d)) return;
  cs.rcdare = 1;
  say("Dare done", cl(s.x, 100, 290), s.y - 20, "#ffd45e", 26, 1);
  ring(s.x, s.y, 60, "#ffd45e");
  sfx("rune", { x: s.x });
  if (!rcUp("dare")) return;
  const q = rsS();
  if ((q.dares = (q.dares || 0) + 1) % 3) return;
  run.pts++;
  say("+1 skill point", GX, K - 60, "#5ff5e0", 22, 1.2);
}

/* ---------- The relics ---------- */
{
  const Z = rcRelic,
    min = Math.min;

  /* ----- Rare: one small thing you can see ----- */
  Z("fair", {
    n: "Fair share", rq: 1, tg: "clock", i: RCI.fair, c: "#3569b8",
    t: () => "Enemies you did not hit with your last cast take +30% damage. Copies add 10%",
    on: {
      stage: () => void (rsS().fair = []),
      hit: (o, s, e) => void ((cs.fair ??= []).includes(e.id) || cs.fair.push(e.id)),
      cond: (o, e) => (rcUnfair(e) ? 0.2 + 0.1 * o.n : 0),
      march: () => void (rsS().fair = cs.fair || []),
    },
  });
  Z("chalk", {
    n: "Chalk cross", rq: 1, tg: "spring", i: RCI.chalk, c: "#4b6079",
    t: () => "A chalk cross marks a new spot on a side wall every cast. The first 3 spells to bounce there get twice as strong. Copies add 50%",
    on: {
      round() {
        const q = R() < 0.5 ? 0 : 1;
        rsS().chalk = [q, q || LEN <= 1.12 ? rr(0.15, 0.78) : rr(0.12, 0.36)]; // the map covers the rest of the left wall
      },
      bounce(o, s, b) {
        const c = rsS().chalk;
        if (!c || b.t != "edge" || Math.abs(b.ny) > 0.5 || b.x > W / 2 != !!c[0] || Math.abs(b.y - rcY(c[1])) > 34 || !rsCan("chalk", 3)) return;
        pump(s, 1.5 + 0.5 * o.n);
        ring(b.x, b.y, 44, "#ffffff", 1);
        say("Marked spot", cl(b.x, 70, 320), b.y - 24, "#fff", 18, 0.7);
      },
    },
  });
  Z("back", {
    n: "Knife in the back", rq: 1, tg: "blood", i: RCI.back, c: "#93324f",
    t: () => "Spells deal +25% damage on their way back down to you. Copies add 15%",
    on: { cond: (o, e, h) => (h.s && !h.s.sub && h.s.vy > 0 ? 0.1 + 0.15 * o.n : 0) },
  });
  Z("spy", {
    n: "Brass spyglass", rq: 1, tg: "storm", i: RCI.spy, c: "#8a7414",
    t: () => "Your aim line shows 3 more bounces, and your spells bounce 1 more time. Copies add 1 of each",
  });
  mod("bnc", () => rel("z_rcspy"));
  Z("cat", {
    n: "Sleeping cat", rq: 1, tg: "grave", i: RCI.cat, c: "#4b3a63",
    t: () => `A black cat naps somewhere new every cast. Hit it and it pounces on the healthiest enemy for ${rcD(4)}. Copies add 200%`,
    on: {
      round() {
        const q = rcFree(rr(50, 340), rcY(rr(0.2, 0.8)), 15);
        rsS().cat = q ? [q.x, rcF(q.y)] : null;
      },
      fly(o) {
        const c = rsS().cat;
        if (!c || cs.rccat) return;
        const y = rcY(c[1]);
        if (!shots.some((s) => !s.sub && rcBy(s, c[0], y, 17))) return;
        const e = rcTop();
        if (!e) return;
        cs.rccat = 1;
        rcShow("cat", c[0], y, e.x, e.y, 0.4, "#2a1c4a");
        sfx("launcher", { x: c[0] });
        soon(0.38, () => {
          if (e.dead) return;
          for (const q of [-9, 0, 9]) rsBeam(e.x + q - 9, e.y - 16, e.x + q + 9, e.y + 16, "#ff9aa8", 3);
          rcHit(e, 2 + 2 * o.n, "#ff9aa8");
        });
      },
    },
  });
  Z("pong", {
    n: "Ping pong", rq: 1, tg: "spring", i: RCI.pong, c: "#1b8f86",
    t: () => "A spell gets 25% stronger each time it goes from one side wall to the other, up to 5 times. Copies add 10%",
    on: {
      bounce(o, s, b) {
        if (b.t != "edge" || Math.abs(b.ny) > 0.5) return;
        const d = b.x > W / 2 ? 2 : 1,
          was = s.m.png;
        s.m.png = d;
        if (!was || was == d || (s.m.pgn = (s.m.pgn || 0) + 1) > 5) return;
        pump(s, 1.15 + 0.1 * o.n);
        ring(s.x, s.y, 18 + s.m.pgn * 5, "#5ff5e0");
      },
    },
  });

  /* ----- Epic: a new thing on the board, or a new reason to aim somewhere ----- */
  Z("lamp", {
    n: "Lamplighter", rq: 2, tg: "spring", i: RCI.lamp, c: "#a8661a",
    aw: { tg: "storm", n: 1, t: () => "Lighting them all also charges your power by 10%" },
    t: () => `Spells light up every wall they hit. With 5 lit, each shoots a ray at the closest enemy for ${rcD(2)}, once per cast. Copies add 80%`,
    on: {
      bounce(o, s, b) {
        const w = b.o?.t == "wall" ? b.o : null;
        if (!w && b.t != "edge" && b.t != "wall") return;
        const L = (cs.lamps ??= []),
          k = w ? w.id : Math.abs(b.ny) > 0.5 ? "T" : b.x < W / 2 ? "L" : "R";
        if (cs.lit || L.some((q) => q[0] == k)) return;
        L.push([k, b.x, b.y]);
        if (L.length < rcLamps()) return;
        cs.lit = 1;
        sfx("crystal");
        for (const [, x, y] of L) {
          const e = nearest(x, y, null, 1200);
          if (!e) continue;
          rsBeam(x, y, e.x, e.y, "#ffd45e", 6);
          rcHit(e, 1.2 + 0.8 * o.n, "#ffd45e");
        }
        if (rcUp("lamp")) powUp(0.1);
      },
    },
  });
  Z("door", {
    n: "Door left ajar", rq: 2, tg: "door", i: RCI.door, c: "#7a3fa8", cap: 1,
    aw: { tg: "door", n: 2, t: () => "The first 2 spells through it also leave a copy at 50% damage" },
    t: () => "A portal opens where your last cast first struck an enemy. It leads to the healthiest enemy on the board",
    on: {
      hit(o, s, e) {
        if (cs.rcstruck) return;
        cs.rcstruck = 1;
        rsS().struck = [e.x, (K - e.y) / (K - FT)];
      },
      round() {
        const p = rsS().struck,
          a = p && rcFree(p[0], K - p[1] * (K - FT), 22);
        // the healthiest one that is not already beside the door
        if (a) for (const e of run.foes.filter((e) => e.k != "image" && !e.dead).sort((a, b) => b.hp - a.hp)) if (rcDoor(a, rcFree(e.tx, e.ty + e.r + 40, 22), 1, { rcd: 1 })) break;
      },
      used(o, s, k) {
        if (k != "portal" || !s.via?.rcd || !rcUp("door") || !rsCan("rcdoor", 2)) return;
        const q = twin(s, Math.atan2(s.vy, s.vx) + 0.4, 0.5);
        if (q) q.tp = 0.3;
      },
    },
  });
  Z("tilt", {
    n: "Table on three legs", rq: 2, tg: "clock", i: RCI.tilt, c: "#7a5230", cap: 1,
    aw: { tg: "spring", n: 1, t: () => "Bounces off the low wall are free, 3 per spell" },
    t: () => "The board leans away from where you aimed last, and your spells roll that way. Bounces off the low wall make them 12% stronger",
    on: {
      bounce(o, s, b) {
        const d = rcPull?.tilt;
        if (!d || b.t != "edge" || Math.abs(b.ny) > 0.5 || b.x > W / 2 != d > 0 || (s.m.tlt = (s.m.tlt || 0) + 1) > 4) return;
        pump(s, 1.12);
        if (s.m.tlt < 4 && rcUp("tilt")) s.max++;
        puff(s.x, s.y, "#ffd9a0", 4, 120);
      },
    },
  });
  Z("metro", {
    n: "Metronome", rq: 2, tg: "clock", i: RCI.metro, c: "#8a4a2a",
    aw: { tg: "storm", n: 1, t: () => "A cast on the beat also charges your power by 10%" },
    t: () => "A ring closes on you to a steady beat. Tap Cast just as it touches you for +45% damage. Copies add 20%",
    on: {
      cast() {
        const f = (T % RCBEAT) / RCBEAT;
        if (f > 0.13 && f < 0.85) return;
        cs.beat = 1;
        say("On the beat", GX, K - 70, "#ffd45e", 26, 0.9);
        rcShow("wave", PX, K + 20, 0, 0, 0.4, "#ffd45e", { r: 120 });
        if (rcUp("metro")) powUp(0.1);
      },
      cond: (o) => (cs.beat ? 0.25 + 0.2 * o.n : 0),
    },
  });
  Z("bull", {
    n: "Wandering bullseye", rq: 2, tg: "grave", i: RCI.bull, c: "#c23a4b",
    aw: { tg: "grave", n: 1, t: () => "If it dies, the bullseye jumps to another enemy, once per cast" },
    t: () => `A bullseye sits on another enemy every cast. The first spell to hit it sets off a blast for ${rcD(5)}, half of that around it. Copies add 200%`,
    on: {
      round: () => rcMark(run.foes),
      hit(o, s, e) {
        if (!e.rcb || !rsCan("bull", 2)) return;
        e.rcb = 0;
        const x = 3 + 2 * o.n,
          { x: a, y: b } = e;
        fxBoom(a, b, 84, null, 1);
        sfx("boom", { x: a });
        say("Bullseye", cl(a, 90, 300), b - e.r - 18, "#ffd45e", 24, 0.9);
        for (const f of within(a, b, 84)) if (f != e) rcHit(f, x / 2, "#ffb35c");
        rcHit(e, x, "#ffd45e");
        if (e.dead && rcUp("bull") && (cs.rcb2 = (cs.rcb2 || 0) + 1) < 2) rcMark(foes);
      },
    },
  });
  Z("chain", {
    n: "Chain letter", rq: 2, tg: "grave", i: RCI.chain, c: "#2f7f6a",
    aw: { tg: "grave", n: 2, t: () => "They jump to 5 enemies instead of 2" },
    need: () => slots().some((k) => WS[k].burn || WS[k].psn || WS[k].frz) || Object.keys(run.rel).some((k) => ["burn", "psn", "frz"].includes(RELICS[k].fx)),
    t: () => "When an enemy dies, its fire, poison and ice jump to the 2 closest enemies, up to 6 times per cast. Copies add 2 times",
    on: {
      kill(o, e) {
        if (e.k == "image" || !(e.burn > 0 || e.psn > 0 || e.frz)) return;
        const L = rsLive().filter((f) => hyp(f.x - e.x, f.y - e.y) < 300).sort((a, b) => hyp(a.x - e.x, a.y - e.y) - hyp(b.x - e.x, b.y - e.y)).slice(0, awake("z_rcchain") ? 5 : 2);
        if (!L.length || !rsCan("chain", 4 + 2 * o.n)) return;
        if (L.length > 2) lit("z_rcchain");
        for (const f of L) {
          rsBeam(e.x, e.y, f.x, f.y, e.frz ? "#bfefff" : e.psn > 0 ? "#c8f03c" : "#ff9a3c", 4);
          if (e.burn > 0) ignite(f, e.burn, e.bk);
          if (e.psn > 0) poison(f, e.psn, e.pd || 0, e.pk);
          if (e.frz) freeze(f);
        }
      },
    },
  });
  Z("bank", {
    n: "Bank robber", rq: 2, tg: "spring", i: RCI.bank, c: "#5a4a2a",
    aw: { tg: "spring", n: 2, t: () => "It counts up to 8 bounces instead of 5" },
    t: () => "The first enemy a spell hits takes 45% more damage for every bounce before it, up to 5. Copies add 20%",
    on: {
      cond: (o, e, h) => (h.s && !h.s.sub && !h.s.m.bnk ? min(awake("z_rcbank") ? 8 : 5, h.s.b) * (0.25 + 0.2 * o.n) : 0),
      hit(o, s) {
        if (!s.m.bnk && s.b > 5 && awake("z_rcbank")) lit("z_rcbank");
        if (!s.m.bnk && s.b > 2) ring(s.x, s.y, 26 + s.b * 6, "#ffd45e");
        s.m.bnk = 1;
      },
    },
  });
  Z("solo", {
    n: "Taking turns", rq: 2, tg: "swarm", i: RCI.solo, c: "#7348b8",
    aw: { tg: "swarm", n: 2, t: () => "The leader also fires 2 more shots" },
    need: () => slots().length > 1,
    t: () => "Your spells take turns leading. The leader's shots are bigger and deal +60% damage, all others 15% less. Copies add 25%",
    on: {
      line(o, L) {
        const k = fuB(rcLeader(run.casts - 1)),
          M = L.map((q) => (q.k == k ? { ...q, d: q.d * (1.35 + 0.25 * o.n), rs: (q.rs || 1) * 1.3 } : { ...q, d: q.d * 0.85 })),
          a = M.find((q) => q.k == k);
        if (a && rcUp("solo")) M.push({ ...a, f: a.f + 0.05 }, { ...a, f: a.f - 0.05 });
        return M;
      },
    },
  });
  Z("sight", {
    n: "Burning glance", rq: 2, tg: "storm", i: RCI.sight, c: "#c4522a",
    aw: { tg: "storm", n: 1, t: () => "It also sets them alight for half of that" },
    t: () => `Your aim line burns. When you cast, up to 6 enemies along its first 2 bounces take ${rcD(1.5)}. Copies add 60%`,
    on: {
      cast(o) {
        const p = trace(2, 1);
        let n = 0;
        for (const e of rsLive()) if (n < 6 && p.some((q) => hyp(q[0] - e.x, q[1] - e.y) < e.r + 5) && ++n) {
          rcHit(e, 0.9 + 0.6 * o.n, "#ff9a3c");
          if (!e.dead && rcUp("sight")) ignite(e, best() * ovr() * 0.75);
        }
        cs.glance = [p, T];
        sfx("beam");
      },
    },
  });
  Z("ties", {
    n: "Family ties", rq: 2, tg: "swarm", i: RCI.ties, c: "#3f8a3a",
    aw: { tg: "grave", n: 2, t: () => `When one dies, the healthiest of its kind takes ${rcD(1.5)}, up to 4 times per cast` },
    t: () => "Your first 10 hits of every cast also hurt all enemies of the same kind, for 25% of the damage. Copies add 10%",
    on: {
      hit(o, s, e) {
        const L = rsLive().filter((f) => f != e && f.k == e.k).slice(0, 10);
        if (!L.length || !rsCan("ties", 10)) return;
        for (const f of L) {
          rsBeam(e.x, e.y, f.x, f.y, "#a6ef5d", 2);
          rsHit(f, s.d * (0.15 + 0.1 * o.n), "#c8f59a");
        }
      },
      kill(o, e) {
        const f = awake("z_rcties") && rcTop(rsLive().filter((f) => f.k == e.k));
        if (!f || !rsCan("tiesk", 4)) return;
        lit("z_rcties");
        rsBeam(e.x, e.y, f.x, f.y, "#a6ef5d", 6);
        rcHit(f, 1.5, "#c8f59a");
      },
    },
  });
  Z("weather", {
    n: "Weather house", rq: 2, tg: "storm", i: RCI.weather, c: "#b0452f",
    aw: { tg: "clock", n: 2, t: () => "Every cast has two kinds of weather" },
    t: () => `Every cast has its own weather. Lightning strikes 4 enemies for ${rcD(1.2)}, snow freezes 3, or sun burns 6. Copies add 40%`,
    on: {
      round() {
        const L = shuffle(["storm", "snow", "sun"].filter((k) => k != rsS().sky?.[0]));
        rsS().sky = L.slice(0, awake("z_rcweather") ? 2 : 1);
      },
      cast(o) {
        const x = 0.8 + 0.4 * o.n;
        (rsS().sky || []).forEach((k, j) => {
          if (j) lit("z_rcweather");
          soon(0.25 + j * 0.35, () => {
            if (k == "snow") for (const e of rsNext(foes.length).filter(rsSoft).slice(0, 3)) freeze(e);
            else
              shuffle(rsLive()).slice(0, k == "sun" ? 6 : 4).forEach((e, i) => {
                if (k == "sun") return rsBeam(e.x + 60, cam, e.x, e.y, "#ffd45e", 6), ignite(e, best() * ovr() * x);
                zaps.push({ p: [e.x + rr(-30, 30), cam, e.x, e.y], l: 0.3, big: 1, c: "#dcc2ff" });
                rcHit(e, x, "#dcc2ff");
              });
            sfx(k == "sun" ? "beam" : k == "snow" ? "wind" : "lightning");
          });
        });
      },
    },
  });
  Z("grave", {
    n: "Grave doors", rq: 2, tg: "grave", i: RCI.grave, c: "#4a5a3a", cap: 1,
    aw: { tg: "door", n: 1, t: () => "Spells that come out of it are 30% stronger" },
    t: () => "The first two enemies to die each cast leave a pair of portals behind. It stays for your next cast too",
    on: {
      kill(o, e) {
        if (e.k == "image" || cs.rcg2) return;
        if (!cs.rcg) return void (cs.rcg = [e.x, e.y]);
        const [x, y] = cs.rcg;
        if (hyp(x - e.x, y - e.y) < 90) return;
        if (rcDoor(rcFree(x, y, 22, 240), rcFree(e.x, e.y, 22, 240), 2, { rcg: 1, c: 0 })) cs.rcg2 = 1;
      },
      used(o, s, k) {
        if (k == "portal" && s.via?.rcg && rcUp("grave") && (s.m.grv = (s.m.grv || 0) + 1) < 4) pump(s, 1.3);
      },
    },
  });
  Z("chairs", {
    n: "Musical chairs", rq: 2, tg: "door", i: RCI.chairs, c: "#a01f6a",
    aw: { tg: "grave", n: 1, t: () => `Both take ${rcD(0.8)} on the way` },
    t: () => "When a cast ends, the enemy closest to you and the one furthest away trade places. Copies swap 1 more pair",
    on: {
      march(o) {
        if (stg().boss && run.r == casts() - 1) return;
        const L = rcSoft().filter((e) => e.k != "rider" && !e.go).sort((a, b) => a.n - b.n || b.y - a.y);
        for (let i = 0; i < o.n && L.length > 1; i++) {
          const a = L.shift(),
            b = L.pop();
          if (a.n >= b.n) return;
          [a.n, b.n] = [b.n, a.n];
          const p = [a.tx, a.ty, a.fy];
          Object.assign(a, { tx: b.tx, ty: b.ty, fy: b.fy });
          [b.tx, b.ty, b.fy] = p;
          rcShow("swap", a.x, a.y, b.x, b.y, 0.6, "#ff8fd0");
          [a.x, a.y, b.x, b.y] = [b.x, b.y, a.x, a.y];
          sfx("portal");
          if (rcUp("chairs")) for (const e of [a, b]) rcHit(e, 0.8, "#ff8fd0");
        }
      },
    },
  });
  Z("key", {
    n: "Clockwork key", rq: 2, tg: "spring", i: RCI.key, c: "#8a5a1c",
    aw: { tg: "spring", n: 2, t: () => "Bounces off moving walls are free, 12 per cast" },
    t: () => "The first wall you hit each cast starts to slide for good. Bouncing off a moving wall makes spells 25% stronger. Copies wind up 1 more wall",
    on: {
      stage: () => objs.some((q) => q.t == "wall" && !q.gone) || rsPlace(RSP.move),
      bounce(o, s, b) {
        const q = b.o;
        if (!q || q.t != "wall") return;
        if (!rsMoves(q)) {
          if (q.hp != null || q.tick || q.bx || q.gone || !rsCan("key", o.n)) return;
          q.v = 0.9;
          q.slide = 45;
          q.x0 = cl(q.x, XL + q.l / 2 + 20, XR - q.l / 2 - 20) - Math.sin(OT * q.v) * q.slide; // it sets off from where it stands
          FEET.delete(q);
          feet(q);
          q.pop = 0.3;
          say("Wound up", cl(q.x, 80, 310), q.y - 20, "#ffd45e", 18, 0.8);
          sfx("gate", { x: q.x });
          return;
        }
        if ((s.m.key = (s.m.key || 0) + 1) > 4) return;
        pump(s, 1.25);
        ring(s.x, s.y, 26, "#ffd45e");
        if (awake("z_rckey") && rsCan("keyf", 12)) s.max++, lit("z_rckey");
      },
    },
  });

  /* ----- Legendary: you play another way ----- */
  Z("back2", {
    n: "There and back", rq: 3, tg: "spring", i: RCI.back2, c: "#1f7f9a",
    aw: { tg: "spring", n: 2, t: () => "On the way back they pass through 2 enemies" },
    t: () => "A spell that runs out of bounces turns around and flies the same way back, once, at 70% damage. Copies add 20%",
    on: {
      exit(o, s, why) {
        if (why != "bounces" || s.one.bak || s.path || !rsCan("back2", 30)) return;
        s.one.bak = 1;
        s.vx *= -1;
        s.vy *= -1;
        s.b = 0;
        s.d *= Math.min(1.1, 0.5 + 0.2 * o.n);
        if (awake("z_rcback2")) (s.pc = (s.pc || 0) + 2), lit("z_rcback2");
        ring(s.x, s.y, 22, "#7fdcff");
        return true;
      },
    },
  });
  Z("cards", {
    n: "House of cards", rq: 3, tg: "spring", i: RCI.cards, c: "#a3472a",
    aw: { tg: "blood", n: 1, t: () => "The first 2 enemies it hits do not step closer" },
    t: () => `A wall your spells hit twice breaks loose and crushes up to 5 enemies below it for ${rcD(1.1)}. It grows back after the cast. Copies drop 1 more wall`,
    on: {
      bounce(o, s, b) {
        const q = b.o;
        if (b.t != "wall" || q?.t != "wall" || q.hp != null || q.tick || q.trk || q.bx || q.pg != null) return;
        const w = (cs.crd ??= {});
        if ((w[q.id] = (w[q.id] || 0) + 1) != 2 || !rsCan("cards", 2 + o.n)) return;
        q.hp = 0;
        q.rsx = 1;
        const y2 = min(K - 40, q.y + 380);
        rcShow("slab", q.x, q.y, q.x, y2, 0.55, "#c9c2d2", { w: q.l, a: q.a });
        sfx("ice", { x: q.x });
        shake = Math.max(shake, 6);
        rsLive()
          .filter((e) => e.y > q.y - 10 && e.y < y2 && Math.abs(e.x - q.x) < q.l / 2 + e.r + 6)
          .sort((a, b) => a.y - b.y)
          .slice(0, 5)
          .forEach((e, i) =>
            soon(0.12 + ((e.y - q.y) / 380) * 0.4, () => {
              puff(e.x, e.y, "#c9c2d2", 8, 160);
              rcHit(e, 0.8 + 0.3 * o.n, "#e6e0ee");
              if (!e.dead && i < 2 && rcUp("cards") && rsCan("crdhold", 2)) rsHold(e);
            }),
          );
      },
    },
  });
  Z("paddle", {
    n: "Loyal paddle", rq: 3, tg: "swarm", i: RCI.paddle, c: "#3f6fc4",
    aw: { tg: "swarm", n: 1, t: () => "It bats 2 more times" },
    t: () => "A paddle follows your first spell and bats back whatever falls on it, 30% stronger, up to 4 times per cast. Copies bat 1 more time",
    on: {
      fly(o, dt) {
        const p = (cs.pad ??= { x: PX, n: 3 + o.n + (awake("z_rcpaddle") ? 2 : 0), h: 0 }),
          y = K - 22,
          L = shots.filter((s) => !s.sub && !s.dead && !s.rl);
        if (p.n < 1) return;
        const s = cs.lead && !cs.lead.dead ? cs.lead : L.sort((a, b) => b.y - a.y)[0];
        if (s) p.x += cl(cl(s.x, 44, W - 44) - p.x, -760 * dt, 760 * dt);
        for (const s of L) {
          const b = s.tr[s.tr.length - 1] ?? s.y;
          if (p.n < 1 || s.path || s.vy < 0 || s.y < y - 4 || b > y + 30 || Math.abs(s.x - p.x) > 44 + s.r) continue;
          p.n--;
          if (p.n < 2 && awake("z_rcpaddle")) lit("z_rcpaddle");
          p.h = T;
          s.y = y - s.r - 2;
          s.vy = -Math.abs(s.vy);
          const e = nearest(s.x, s.y, null, 1200);
          if (e && e.y < K - 70) turnTo(s, e);
          s.b = Math.max(0, s.b - 3);
          s.seen = [];
          pump(s, 1.3);
          ring(s.x, y, 34, "#8fc4ff");
          sfx("bounce", { x: s.x, n: 5 });
        }
      },
    },
  });
  Z("train", {
    n: "Night train", rq: 3, tg: "door", i: RCI.train, c: "#2c3f78",
    aw: { tg: "door", n: 2, t: () => "It takes 3 more spells" },
    t: () => "A ghost train circles the board. The first 3 spells to touch it jump off at the healthiest enemy, 20% stronger. Copies take 1 more",
    on: {
      fly(o) {
        const [x, y] = rcTrain(),
          max = 2 + o.n + (awake("z_rctrain") ? 3 : 0);
        for (const s of shots) {
          if (s.sub || s.dead || s.path || s.rl || s.m.trn || (cs.ride || 0) >= max || lates.length > 48 || !rcBy(s, x, y, 26)) continue;
          const e = rcTop();
          if (!e) return;
          s.m.trn = 1;
          cs.ride = (cs.ride || 0) + 1;
          if (cs.ride > 2 + o.n) lit("z_rctrain");
          const p = rcFree(e.x + rr(-60, 60), Math.max(FT + 24, e.y - e.r - 60), 10) || { x: cl(e.x, 30, 360), y: Math.max(FT + 24, e.y - e.r - 40) };
          rcShow("ride", x, y, p.x, p.y, 0.55, COL[s.k]);
          sfx("portal", { x });
          shots = shots.filter((q) => q != s);
          soon(0.5, () => {
            Object.assign(s, { x: p.x, y: p.y, tr: [], tp: 0.2, seen: [], acc: 0, no: null });
            const e = rcTop();
            if (e) turnTo(s, e);
            pump(s, 1.2);
            shots.push(s);
            ring(p.x, p.y, 34, "#9fb8ff");
          });
        }
      },
    },
  });
  Z("moon", {
    n: "Pocket moon", rq: 3, tg: "clock", i: RCI.moon, c: "#4a4f8a",
    aw: { tg: "clock", n: 1, t: () => "Passing it also gives the spell 3 bounces back" },
    t: () => "A small moon bends every spell near it and moves after every cast. Spells that swing close by get 60% stronger. Copies add 25%",
    on: {
      fly(o) {
        const m = rcPull?.moon;
        if (m) for (const s of shots) if (!s.sub && !s.m.mon && rcBy(s, m[0], m[1], 52)) {
          s.m.mon = 1;
          pump(s, 1.35 + 0.25 * o.n);
          if (rcUp("moon")) s.b = Math.max(0, s.b - 3);
          ring(s.x, s.y, 26, "#ffe9a8");
          sfx("crystal", { x: s.x, v: 0.5 });
        }
      },
    },
  });
  Z("boots", {
    n: "Seven-league boots", rq: 3, tg: "door", i: RCI.boots, c: "#7a4a1c", cap: 3,
    aw: { tg: "blood", n: 1, t: () => "Casting from a new spot also heals 2 health" },
    t: () => "Before a cast, touch your line and walk there. From a new spot your spells deal +30% damage. Copies add 15%",
    on: {
      cast() {
        const s = rsS();
        cs.walk = Math.abs(PX - (s.wx ?? GX)) > 40 ? 1 : 0;
        s.wx = PX;
        if (cs.walk && awake("z_rcboots")) heal(2), lit("z_rcboots");
      },
      cond: (o) => (cs.walk ? 0.15 + 0.15 * o.n : 0),
    },
  });
  Z("bow", {
    n: "Drawn bow", rq: 3, tg: "clock", i: RCI.bow, c: "#6b7a1c",
    aw: { tg: "storm", n: 1, t: () => `A full draw also strikes the 2 closest enemies with lightning for ${rcD(0.9)}` },
    t: () => "Hold the Cast button for a second: half as many shots, but each one hits 3.2 times as hard. Tap it for a normal cast. Copies add 0.4",
    on: {
      line(o, L) {
        const f = (cs.drawn = rcDrawn());
        rcBowT = 0;
        if (f < 0.99 || L.length < 2) return;
        say("Full draw", GX, K - 70, "#ffd45e", 26, 0.9);
        shake = Math.max(shake, 5);
        if (rcUp("bow")) bolt(PX, K, 2, best() * ovr() * 0.9, 2000);
        return L.filter((q, i) => i % 2 == 0).map((q) => ({ ...q, d: q.d * (2.8 + 0.4 * o.n) * (L.length % 2 ? L.length / (L.length + 1) : 1), rs: (q.rs || 1) * 1.25 }));
      },
      fly() {
        if (cs.drawn > 0.98) for (const s of shots) if (!s.sub && !s.m.bow) (s.m.bow = 1), swift(s, 1.35);
      },
    },
  });
  Z("dare", {
    n: "Card of dares", rq: 3, tg: "hoard", i: RCI.dare, c: "#a8361a",
    aw: { tg: "hoard", n: 1, t: () => "Every third dare you win pays 1 skill point" },
    t: () => "Every cast dares your first spell to do something, like hit 3 enemies. Do it for +75% damage for the rest of the cast. Copies add 30%",
    on: {
      round() {
        const s = rsS();
        s.dare = any(Object.keys(RCDARE).filter((k) => k != s.dare && RCDARE[k][1]()));
      },
      bounce: (o, s, b) => rcDare(s, (d) => (d.b++, b.t == "edge" ? (d[Math.abs(b.ny) > 0.5 ? "T" : b.x < W / 2 ? "L" : "R"] = 1) : b.t == "bump" && (d.B = 1))),
      hit: (o, s) => rcDare(s, (d) => d.h++),
      used: (o, s, k) => k == "portal" && rcDare(s, (d) => (d.P = 1)),
      cond: (o) => (cs.rcdare ? 0.45 + 0.3 * o.n : 0),
    },
  });
  Z("wander", {
    n: "Wanderlust", rq: 3, tg: "swarm", i: RCI.wander, c: "#2f7fb0",
    aw: { tg: "clock", n: 2, t: () => "Aiming at the same third twice costs you 1 shot instead of all" },
    t: () => "Aim at another third of the board than last cast and you gain a shot, up to 3. Aim at the same third twice and they are gone. Copies raise the limit by 1",
    syn: () => (rel("z_rcwander") ? `You are at +${S_(rsS().wand || 0, "shot")}` : ""),
    on: {
      line(o, L) {
        const s = rsS(),
          n = (s.wand = rcTurn().fresh ? min(2 + o.n, (s.wand || 0) + 1) : s.wand && rcUp("wander") ? Math.max(0, (s.wand || 0) - 1) : 0),
          b = L.slice().sort((a, b) => b.d - a.d)[0];
        if (!n) return;
        say("+" + S_(n, "shot"), GX + 60, K - 40, "#8fe3ff", 20, 0.9);
        return L.concat(Array.from({ length: n }, (_, i) => ({ ...b, f: b.f + (i % 2 ? -1 : 1) * 0.05 * (1 + (i >> 1)) })));
      },
    },
  });
  Z("brawl", {
    n: "Bar brawl", rq: 3, tg: "blood", i: RCI.brawl, c: "#8a2a3a",
    aw: { tg: "blood", n: 2, t: () => "Every punch lands on 2 neighbours" },
    t: () => `An enemy you hit stumbles into its closest neighbour. Both take ${rcD(0.5)}, up to 6 times per cast. Copies add 20%`,
    on: {
      hit(o, s, e) {
        if (e.dead) return;
        const L = foes.filter((f) => f != e && !f.dead && hyp(f.x - e.x, f.y - e.y) < 150).sort((a, b) => hyp(a.x - e.x, a.y - e.y) - hyp(b.x - e.x, b.y - e.y)).slice(0, rcUp("brawl") ? 2 : 1);
        if (!L.length || !rsCan("brawl", 6)) return;
        const d = 0.3 + 0.2 * o.n;
        for (const f of L) {
          const x = (e.x + f.x) / 2,
            y = (e.y + f.y) / 2;
          for (const [a, b] of [[e, f], [f, e]]) {
            const j = fxJig(a);
            j.vx += (b.x - a.x) * 5;
            j.vy += (b.y - a.y) * 5;
          }
          rcShow("pow", x, y, 0, 0, 0.4, "#ffd45e");
          rcHit(f, d, "#ffb35c");
        }
        rcHit(e, d, "#ffb35c");
        sfx("boss_hit", { x: e.x, v: 0.7 });
      },
    },
  });
  Z("last", {
    n: "Last one standing", rq: 3, tg: "hoard", i: RCI.last, c: "#b8860f", cap: 2,
    aw: { tg: "hoard", n: 2, t: () => "It also drops a relic chest" },
    t: () => "The last enemy on a board turns to gold and jumps 1 cast back. Kill it for 1 skill point and 10 essence. A copy adds 1 point",
    on: {
      round: () => rcGold(run.foes),
      kill(o, e) {
        if (!e.rcg) return void rcGold(foes);
        const n = min(2, o.n);
        run.pts += n;
        essence(10);
        puff(e.x, e.y, "#ffd45e", 36, 300);
        say("+" + S_(n, "skill point"), cl(e.x, 110, 280), e.y - 24, "#ffd45e", 26, 1.4);
        sfx("chest_open");
        if (rcUp("last")) chest(0, e);
      },
    },
  });
  Z("hen", {
    n: "Fowl language", rq: 3, tg: "grave", i: RCI.hen, c: "#c98a1a",
    t: () => "The first 2 enemies you hit each cast turn into chickens until after the next one. They do not step closer and take +100% damage. Copies hex 1 more",
    on: {
      hit(o, s, e) {
        if (!rsSoft(e) || (e.chk != null && run.casts - e.chk < 3) || !rsCan("hen", 1 + o.n)) return;
        e.chk = run.casts;
        e.rsh = run.casts;
        puff(e.x, e.y, "#fff4d6", 14, 170);
        say("Bawk", e.x, e.y - e.r - 12, "#ffe9a8", 18, 0.8);
        sfx("wet", { x: e.x });
      },
      cond: (o, e) => (rcHen(e) ? 1 : 0),
    },
  });
  Z("courier", {
    n: "Reluctant courier", rq: 3, tg: "hoard", i: RCI.courier, c: "#8a6a1c", cap: 1,
    aw: { tg: "grave", n: 2, t: () => "The chest is Rare or better" },
    t: () => "The healthiest enemy of every stage carries a chest and has 40% more health. Kill it before it reaches you and the chest is yours",
    on: {
      round() {
        const s = rsS();
        if (run.r || s.cour === D()) return;
        const e = rcTop(run.foes.filter((e) => rsSoft(e) && !e.small));
        if (!e) return;
        s.cour = D();
        e.rcc = 1;
        e.mx *= 1.4;
        e.hp *= 1.4;
      },
      kill: (o, e) => e.rcc && chest(rcUp("courier") ? 1 : 0, e),
    },
  });
  Z("robes", {
    n: "Borrowed robes", rq: 3, tg: "storm", i: RCI.robes, c: "#8a3f8a", cap: 1,
    aw: { tg: "storm", n: 2, t: () => "Every reaction charges your power by 1%, up to 15% per cast" },
    t: () => "Your spells change class at their first bounce. Even a single spell can set off reactions now",
    on: {
      bounce(o, s) {
        if ((s.m.rob = (s.m.rob || 0) + 1) > 1) return;
        const C = Object.keys(CLASSES);
        s.m.cl = C[(C.indexOf(s.m.cl || WS[s.k].cl) + 1) % C.length];
        s.c = CLASSES[s.m.cl].c;
      },
      react: () => void (rcUp("robes") && rsCan("robes", 15) && powUp(0.01)),
    },
  });
  Z("cue", {
    n: "Cue ball", rq: 3, tg: "spring", i: RCI.cue, c: "#2f6a4a",
    aw: { tg: "grave", n: 2, t: () => "Every enemy it kills gives it new speed" },
    t: () => `A heavy white ball lies on every board. Knock it with a spell and it rolls over up to 8 enemies for ${rcD(1)} each. Copies add 40%`,
    on: {
      stage: () => rcCue(),
      round: () => objs.some((q) => q.cue) || rcCue(),
      any(o, s, b) {
        const q = b.o;
        if (!q?.cue) return;
        const dx = q.x - s.x,
          dy = q.y - s.y,
          d = hyp(dx, dy) || 1,
          v = s.sub ? 160 : 430;
        q.vx = cl((q.vx || 0) + (dx / d) * v, -620, 620);
        q.vy = cl((q.vy || 0) + (dy / d) * v, -620, 620);
        sfx("boss_hit", { x: q.x, v: 0.7 });
      },
      fly(o, dt) {
        for (const q of objs) {
          if (!q.cue || (!q.vx && !q.vy)) continue;
          const x = q.x + q.vx * dt,
            y = q.y + q.vy * dt;
          if (x < XL + q.r || x > XR - q.r) q.vx *= -0.9;
          if (y < FT + q.r + 8 || y > K - 78) q.vy *= -0.9;
          q.x = q.x0 = cl(x, XL + q.r, XR - q.r);
          q.y = q.y0 = cl(y, FT + q.r + 8, K - 78);
          q.ro = (q.ro || 0) + q.vx * dt * 0.05;
          const f = Math.pow(0.55, dt);
          q.vx *= f;
          q.vy *= f;
          if (hyp(q.vx, q.vy) < 45) q.vx = q.vy = 0;
          FEET.delete(q);
          feet(q);
          for (const e of [...foes]) {
            if (e.dead || (e.cu || 0) > T || hyp(e.x - q.x, e.y - q.y) > e.r + q.r + 2 || !rsCan("cue", 8)) continue;
            e.cu = T + 0.5;
            puff(q.x, q.y, "#fff", 7, 190);
            shake = Math.max(shake, 4);
            rcHit(e, 0.6 + 0.4 * o.n, "#fff");
            if (e.dead && rcUp("cue")) ((q.vx = cl(q.vx * 1.5, -620, 620)), (q.vy = cl(q.vy * 1.5, -620, 620)));
          }
        }
      },
      march() {
        for (const q of objs) if (q.cue) q.vx = q.vy = 0;
      },
    },
  });
  Z("ruler", {
    n: "Folding ruler", rq: 3, tg: "clock", i: RCI.ruler, c: "#5a6a2a", cap: 2,
    t: () => "Every board is one screen shorter from now on, but you keep all your casts. A copy takes off half a screen more",
    on: {},
  });
  mod("len", () => (rel("z_rcruler") ? -0.5 - 0.5 * min(2, rel("z_rcruler")) : 0));
  mod("cast", () => (rel("z_rcruler") && !run.bs ? Math.max(0, turnsFor(stg().len) - turnsFor(LEN)) : 0));
  Z("guard", {
    n: "Loyal satellites", rq: 3, tg: "swarm", i: RCI.guard, c: "#1b8f86",
    aw: { tg: "blood", n: 1, t: () => "Every enemy a guard kills gives back 2 health" },
    t: () => `Your last 3 spells to end stay and circle you. Each one meets an enemy that lunges at you for ${rcD(3)}. Copies add 1`,
    on: {
      exit(o, s) {
        const q = rsS(),
          m = 2 + o.n;
        if ((q.orb || 0) >= m || !rsCan("guard", m)) return;
        q.orb = (q.orb || 0) + 1;
        rcShow("home", s.x, min(s.y, K), PX, K + 30, 0.45, "#5ff5e0");
      },
      walk(o) {
        const q = rsS();
        for (const e of rsLive().filter((e) => e.go != null && e.k != "boss" && e.k != "thief").sort((a, b) => a.go - b.go)) {
          if (!(q.orb > 0)) return;
          q.orb--;
          rcShow("home", PX, K + 30, e.x, e.y, 0.2, "#5ff5e0");
          ring(e.x, e.y, 34, "#5ff5e0", 1);
          rcHit(e, 3, "#5ff5e0");
          if (e.dead && rcUp("guard")) heal(2);
        }
      },
    },
  });

  /* ----- Mythic: one rule of the game is gone ----- */
  Z("fold", {
    n: "The closing book", rq: 4, tg: "grave", i: RCI.fold, c: "#8a1f3a", cap: 2,
    aw: { tg: "grave", n: 2, t: () => "The pages reach wider: a near miss counts too" },
    t: () => `After every cast the board folds shut like a book. Enemies that land on each other, or stand in the crease, take ${rcD(2.2)}. A copy adds 80%`,
    on: {
      end(o) {
        const L = rcPairs(foes).slice(0, 12);
        if (!L.length) return;
        rcShow("book", 0, 0, 0, 0, 0.7, "#e8d8b8");
        rcUp("fold");
        sfx("wind");
        soon(0.36, () => {
          sfx("boom_big");
          shake = Math.max(shake, 10);
          for (const [e] of L) {
            puff(e.x, e.y, "#e8d8b8", 8, 180);
            rcHit(e, 1.4 + 0.8 * o.n, "#ffe9c8");
          }
        });
      },
    },
  });
  Z("towers", {
    n: "Two towers", rq: 4, tg: "door", i: RCI.towers, c: "#4a3a9c", cap: 2,
    aw: { tg: "door", n: 2, t: () => "From there, the first 2 enemies you hit are held in place" },
    t: () => "Every second cast you stand at the far end and shoot everyone in the back for +50% damage. A copy adds 30%",
    on: {
      cast: () => (cs.rcfar = rcTower()),
      exit(o, s, why) {
        if (why != "out" || !cs.rcfar || s.one.twr || !rsCan("towers", 24)) return;
        s.one.twr = 1;
        s.y = K - 6;
        s.vy = -Math.abs(s.vy);
        s.b = Math.max(0, s.b - 2);
        return true;
      },
      hit: (o, s, e) => void (cs.rcfar && awake("z_rctowers") && rsSoft(e) && e.rsh != run.casts && rsCan("twrhold", 2) && (lit("z_rctowers"), rsHold(e))),
      cond: (o) => (cs.rcfar ? 0.2 + 0.3 * o.n : 0),
    },
  });
  Z("breath", {
    n: "Held breath", rq: 4, tg: "swarm", i: RCI.breath, c: "#1f6a9a", cap: 2,
    t: () => "Only half of your shots leave with a cast. Tap the board while they fly and the rest go right there, 80% stronger. A copy adds 30%",
    on: {
      volley(o, L) {
        if (L.length < 2) return;
        const H = L.filter((q, i) => i % 2).map((q) => ({ ...q, d: q.d * (1.5 + 0.3 * o.n) }));
        for (let i = L.length; i--; ) if (i % 2) L.splice(i, 1);
        cs.rchold = H;
      },
      fly() {
        if (!cs.rchold || ((cs.time || 0) < 2 && (shots.length || line.length))) return;
        const c = crowd(80);
        rcRelease(c || { x: GX, y: FT + 60 });
      },
    },
  });
  Z("undo", {
    n: "The unspent hour", rq: 4, tg: "clock", i: RCI.undo, c: "#2f5a8a", cap: 1,
    aw: { tg: "clock", n: 2, t: () => "The cast after it deals +60% damage" },
    t: () => "Once per stage, tap the hourglass while spells fly or enemies step, and the cast never happened. Everything is as it was",
    on: {
      cond: () => (rsS().undone && rcUp("undo") ? 0.6 : 0),
      march: () => void delete rsS().undone,
    },
  });
  Z("heart", {
    n: "Frozen heartbeat", rq: 4, tg: "clock", i: RCI.heart, c: "#3a7a8a", cap: 2,
    aw: { tg: "clock", n: 3, t: () => "Time runs 20% slower for them" },
    t: () => `Enemies no longer step closer after every cast. They step once your spells have flown for ${N(RCHEART)} seconds in all. A copy adds 2 seconds`,
    on: {
      march(o) {
        const s = rsS(),
          m = rcBeat();
        s.beat = (s.beat || 0) + (cs.time || 0) * (rcUp("heart") ? 0.8 : 1);
        if (s.beat >= m) return void (s.beat = min(m * 0.5, s.beat - m));
        if (stg().boss && run.r == casts() - 1) return;
        for (const e of rcSoft()) e.rsh = run.casts;
        say("Time stands still", GX, near0(0.5), "#9ff0ff", 26, 1);
      },
    },
  });
  Z("orb", {
    n: "One great orb", rq: 4, tg: "storm", i: RCI.orb, c: "#c9861a", cap: 2,
    aw: { tg: "storm", n: 1, t: () => `The burst is also an explosion of ${rcD(1.2)}` },
    t: () => "All your shots leave as one huge orb. At its second bounce it bursts, and they fly out in a ring, 30% stronger. A copy adds 20%",
    on: {
      volley(o, L) {
        if (L.length < 2) return;
        const b = L.find((q) => q.k == fuB(lead())) || L[0];
        cs.rcorb = L.map((q) => ({ ...q, d: q.d * (1.1 + 0.2 * o.n) }));
        L.splice(0, L.length, { ...b, k: lead(), i: 0, d: L.reduce((a, q) => a + q.d, 0) * 0.3, rs: rcSize(), f: 0, t: 0 });
      },
      fly() {
        if (cs.rcorb && !cs.rcos) cs.rcos = shots.find((s) => !s.sub);
        const s = cs.rcos;
        if (s && cs.rcorb && (s.dead || s.b > 1)) rcBurst(s);
      },
      bounce: (o, s) => void (s == cs.rcos && s.b > 1 && rcBurst(s)),
      exit: (o, s) => void (s == cs.rcos && rcBurst(s)),
      end: () => cs.rcorb && rcBurst(cs.rcos || { x: PX, y: K - 30 }),
    },
  });
  Z("choir", {
    n: "Choir of yesterdays", rq: 4, tg: "swarm", i: RCI.choir, c: "#5a3a8a", cap: 2,
    t: () => "The last 3 aims you used on this board fly again with every cast, at 35% damage. Aims close together count as one. A copy adds 15%",
    on: {
      volley(o, L) {
        const s = rsS(),
          A = rcVoices(),
          B = L.filter((q, i) => i % Math.ceil(L.length / 8) == 0),
          m = ((0.2 + 0.15 * o.n) * L.reduce((a, q) => a + q.d, 0)) / Math.max(1e-9, B.reduce((a, q) => a + q.d, 0));
        A.forEach((a, j) => L.push(...B.map((q, i) => ({ ...q, d: q.d * m, f: a - aim + q.f, t: 0.12 + j * 0.1 + i * 0.05 }))));
        s.rcA = [aim, ...(s.rcA || []).filter((a) => Math.abs(a - aim) > 0.2)].slice(0, 4);
      },
    },
  });
  Z("chess", {
    n: "Checkmate", rq: 4, tg: "storm", i: RCI.chess, c: "#3a3a4a", cap: 2,
    aw: { tg: "storm", n: 2, t: () => "Kills on a lit square charge your power by 5%, up to 20% per cast" },
    t: () => "The board becomes a chessboard that changes with every cast. Enemies on lit squares take +110% damage, all others 25% less. A copy adds 40%",
    on: {
      cond: (o, e) => (rcLit(e.x, e.y) ? 0.7 + 0.4 * o.n : -0.25),
      kill: (o, e) => void (rcUp("chess") && rcLit(e.x, e.y) && rsCan("chess", 4) && powUp(0.05)),
    },
  });
  Z("strings", {
    n: "Puppet strings", rq: 4, tg: "swarm", i: RCI.strings, c: "#9c4a1f", cap: 2,
    aw: { tg: "swarm", n: 2, t: () => "Spells on a string are 25% stronger" },
    t: () => "Touch the board while your spells fly and they bend toward your finger, for 3 seconds per cast. A copy adds 1.5 seconds",
    on: {
      fly(o, dt) {
        if (!rcT || (cs.str || 0) > 1.5 + 1.5 * o.n) return;
        cs.str = (cs.str || 0) + dt;
        for (const s of shots)
          if (!s.sub && !s.path && !s.rl) {
            steer(s, rcT, 4.2, dt);
            if (!s.m.str) {
              s.m.str = 1;
              if (rcUp("strings")) pump(s, 1.25);
            }
          }
      },
    },
  });
  Z("rope", {
    n: "Velvet rope", rq: 4, tg: "blood", i: RCI.rope, c: "#8a1a2a", cap: 2,
    aw: { tg: "blood", n: 1, t: () => "Whoever waits behind the rope takes +20% damage" },
    t: () => "Enemies have to queue. After a cast only the 4 closest ones step nearer, everybody else waits. With a copy only 3 do",
    on: {
      march() {
        if (stg().boss && run.r == casts() - 1) return;
        rcUp("rope");
        for (const e of rcQueue()) e.rsh = run.casts;
      },
      cond: (o, e) => (awake("z_rcrope") && rsSoft(e) && (cs.queue ??= rcQueue().map((e) => e.id)).includes(e.id) ? 0.2 : 0),
    },
  });
  Z("hole", {
    n: "Event horizon", rq: 4, tg: "grave", i: RCI.hole, c: "#2a1a5a", cap: 2,
    aw: { tg: "grave", n: 1, t: () => "It pulls from much further away" },
    t: () => `Your first hit of every cast opens a black hole. It drags everyone near it into one heap, then bursts for ${rcD(1.7)}. A copy adds 60%`,
    on: {
      hit(o, s, e) {
        if (cs.hole || !rsCan("hole", 1)) return;
        const x = cl(e.x, 40, 350),
          y = cl(e.y, FT + 40, K - 90);
        cs.hole = { x, y, t: 0, r: rcUp("hole") ? 300 : 200 };
        sfx("warning", { x });
        soon(1.05, () => {
          cs.hole.t = 9;
          boom(x, y, 96, best() * ovr() * (1.1 + 0.6 * o.n), null, 1);
        });
      },
      fly(o, dt) {
        const h = cs.hole;
        if (!h || h.t > 1.1) return;
        h.t += dt;
        for (const e of rcSoft()) {
          const dx = h.x - e.x,
            dy = h.y - e.y,
            d = hyp(dx, dy),
            gap = 16 + (e.id % 5) * 9;
          if (d > h.r || d < gap || e.k == "rider") continue;
          const q = min(d - gap, 330 * dt);
          e.x += (dx / d) * q;
          e.y += (dy / d) * q;
        }
      },
    },
  });
  Z("ice", {
    n: "Spells in amber", rq: 4, tg: "swarm", i: RCI.ice, c: "#b8701a", cap: 2,
    aw: { tg: "swarm", n: 2, t: () => "They come back 40% stronger" },
    t: () => "Spells that run out of bounces do not end. The last 4 stop in mid-air and fly on with your next cast. A copy keeps 2 more",
    on: {
      exit(o, s, why) {
        if (why == "out" || s.m.ice || SPELLS[s.k].launch || s.path) return;
        const L = (cs.ice ??= []);
        L.push([s.k, Math.round(cl(s.x, XL + 24, XR - 24)), rcF(cl(s.y, FT + 24, K - 24)), +Math.atan2(s.vy, s.vx).toFixed(3), s.d / might()]);
        if (L.length > 2 + 2 * o.n) L.shift();
        puff(s.x, s.y, "#ffc46b", 6, 80);
      },
      volley() {
        const s = rsS(),
          m = s.ice?.length && rcUp("ice") ? 1.4 : 1;
        (s.ice || []).forEach(([k, x, f, a, d], i) =>
          soon(0.05 + i * 0.06, () => {
            const q = WS[k] && shot(k, a, d * might() * m, { x, y: cl(rcY(f), FT + 14, K - 14) });
            if (!q) return;
            q.m.ice = 1;
            ring(q.x, q.y, 26, "#ffc46b");
          }),
        );
        s.ice = [];
      },
      march() {
        rsS().ice = cs.ice || [];
      },
      stage() {
        rsS().ice = [];
      },
    },
  });
  Z("pit", {
    n: "Bottomless pit", rq: 4, tg: "door", i: RCI.pit, c: "#1a2a6a", cap: 2,
    aw: { tg: "door", n: 1, t: () => "They come back at 75% of their damage instead" },
    t: () => "There is no floor. A spell that falls past you comes down again from the far end, once, at 60% of its damage. A copy adds 1 more fall",
    on: {
      exit(o, s, why) {
        if (why != "out" || (s.one.pit || 0) >= min(2, o.n) || !rsCan("pit", 40)) return;
        s.one.pit = (s.one.pit || 0) + 1;
        s.y = FT + s.r + 3;
        s.vy = Math.abs(s.vy);
        s.tr = [];
        s.b = Math.max(0, s.b - 2);
        s.d *= rcUp("pit") ? 0.75 : 0.6;
        rcShow("wave", s.x, FT + 6, 0, 0, 0.35, "#8fa8ff", { r: 34 });
        sfx("portal", { x: s.x, v: 0.5 });
        return true;
      },
    },
  });
}

/* ---------- What some of them need to know ---------- */
const RCBEAT = 1.5, // seconds between two beats of the metronome
  RCHEART = 7; // seconds of flying spells until enemies step closer
const rcBeat = () => RCHEART + 2 * (Math.min(2, rel("z_rcheart")) - 1),
  // Fair share: was this enemy left alone by the last cast?
  rcUnfair = (e) => e.k != "image" && !(rsS().fair || []).includes(e.id),
  rcLeader = (n) => slots()[n % slots().length],
  rcLamps = () => Math.min(5, 3 + objs.filter((q) => q.t == "wall" && !q.gone && !(q.hp <= 0 && !q.rsx)).length),
  rcHen = (e) => e.chk != null && run.casts - e.chk < (rcAimed() ? 1 : 2) && !e.dead,
  rcLit = (x, y) => (Math.floor(x / 78) + Math.floor((K - y) / 78) + run.casts + (rcAimed() ? 1 : 0)) % 2 == 0,
  // the enemies who wait behind the rope
  rcQueue = () => run.foes.filter((e) => !e.dead && rsSoft(e)).sort((a, b) => a.n - b.n || (b.ty ?? b.y) - (a.ty ?? a.y)).slice(rel("z_rcrope") > 1 ? 3 : 4),
  // aims of this board that fly along: not the ones close to where you aim now, or to each other
  rcVoices = () => {
    const L = [];
    for (const a of rsS().rcA || []) if (L.length < 3 && Math.abs(a - aim) > 0.2 && !L.some((b) => Math.abs(a - b) < 0.2)) L.push(a);
    return L;
  };
// where the night train is now. It follows the clock of the board
function rcTrain(back = 0) {
  const x = 44,
    w = W - 88,
    y = rcY(0.84),
    h = K - 100 - y,
    all = 2 * (w + h);
  let d = (((OT * 150 - back) % all) + all) % all;
  if (d < w) return [x + d, y, 0];
  if ((d -= w) < h) return [x + w, y + d, 1.57];
  if ((d -= h) < w) return [x + w - d, y + h, Math.PI];
  return [x, y + h - (d - w), -1.57];
}
function rcMark(L) {
  const old = L.find((e) => e.rcb);
  for (const e of L) if (e.rcb) e.rcb = 0;
  const C = L.filter((e) => !e.dead && e.k != "image" && e.k != "thief" && e != old),
    e = any(C.length ? C : L.filter((e) => !e.dead));
  if (e) e.rcb = 1;
}
function rcGold(L) {
  const s = rsS(),
    A = L.filter((e) => !e.dead && e.k != "image" && e.k != "thief");
  if (s.gold === D() || run.bs || run.r < lastWave() || A.length != 1 || A[0].k == "boss") return;
  s.gold = D();
  A[0].rcg = 1;
  A[0].n++;
  say("The last one", GX, near0(0.45), "#ffd45e", 26, 1.2);
}
function rcCue() {
  if (stg().boss && LEN < 1.2) return;
  rsPlace(() => ({ t: "bump", x: rr(110, 280), r: 19, cue: 1 }), 1 - 0.55 / LEN, 1 - 0.3 / LEN);
}
// closing book: [enemy, the one it lands on or null for the crease]
function rcPairs(L) {
  const A = L.filter((e) => !e.dead && e.k != "image"),
    out = [],
    far = awake("z_rcfold") ? 26 : 9;
  for (const e of A) {
    const x = e.x ?? e.tx,
      y = e.y ?? e.ty;
    if (Math.abs(x - W / 2) < e.r + 4) out.push([e, null]);
    else {
      const f = A.find((f) => f != e && hyp(W - x - (f.x ?? f.tx), y - (f.y ?? f.ty)) < e.r + f.r + far);
      if (f) out.push([e, f]);
    }
  }
  return out;
}

/* ---------- Drawing ---------- */
const RCM = { k: "", a: 0 };
// on the floor, under everything else
function rcUnder(vis) {
  if (!run || run.bs) return;
  const r = run.rel,
    s = rsS(),
    up = rcAimed(),
    now = mode != "menu";
  if (r.z_rcchess)
    for (let j = 0, y = K - 78; y > FT - 78; j++, y -= 78)
      if (vis(y + 39, 50))
        for (let i = 0; i < 5; i++) {
          const on = rcLit(i * 78 + 39, y + 39);
          g.fillStyle = on ? "#ffe9a8" : "#05030c";
          g.globalAlpha = on ? 0.17 : 0.22;
          g.fillRect(i * 78 + 0.5, Math.max(FT, y) + 0.5, 77, (y < FT ? y + 78 - FT : 78) - 1);
        }
  g.globalAlpha = 1;
  if (r.z_rcfold) {
    g.globalAlpha = 0.5;
    ln("#120a1c", 7, W / 2, Math.max(FT, cam), W / 2, K + 18);
    g.globalAlpha = 0.8;
    ln("#e8d8b8", 1.6, W / 2, Math.max(FT, cam), W / 2, K + 18);
    g.globalAlpha = 1;
    if (up)
      for (const [e, f] of rcPairs(foes)) {
        if (!vis(e.y)) continue;
        circ(e.x, e.y, e.r + 7, "#ffe9c8", 2.4, [5, 5]);
        if (f && e.x < f.x) {
          g.globalAlpha = 0.35;
          ln("#ffe9c8", 1.6, e.x + e.r + 8, e.y, f.x - f.r - 8, f.y);
          g.globalAlpha = 1;
        }
      }
  }
  if (r.z_rcruler && now && vis(FT, 80)) {
    for (let i = 0; i < 3; i++) box(i % 2 ? "#8a9a44" : "#6b7a34", 0, FT - 20 + i * 7, W, 7, 0);
    for (let x = 13; x < W; x += 26) ln("#1a1026", 1.6, x, FT - 20, x, FT - 12);
  }
  const m = rcPull?.moon;
  if (m && vis(m[1], 190)) {
    for (let i = 0; i < 3; i++) {
      g.globalAlpha = 0.12 + 0.1 * i;
      circ(m[0], m[1], 170 - i * 46 - (calm ? 0 : (T * 14) % 46), "#ffe9a8", 1.6);
    }
    g.globalAlpha = 1;
    circ(m[0], m[1], 52, "#ffe9a855", 1.6, [4, 6]);
    add(1);
    glow("#ffe9a8", m[0], m[1], 58, 0.7);
    add(0);
    el(m[0], m[1], 20, 20, "#efe6c4");
    for (const [a, b, c] of [[-7, -5, 5], [7, 4, 6], [-4, 9, 3.4], [6, -10, 3]]) el(m[0] + a, m[1] + b, c, c, "#c9bb8c");
  }
  const t = rcPull?.tilt;
  if (t) {
    const x = t > 0 ? W - 5 : 5;
    add(1);
    g.globalAlpha = 0.5;
    ln("#ffb35c", 7, x, Math.max(FT, cam), x, K + 16);
    for (let i = 0; i < 4; i++) {
      const q = ((calm ? 0.5 : T * 0.4) + i * 0.25) % 1,
        a = W / 2 + t * (60 + q * 110),
        b = K - 60 - i * 118;
      if (!vis(b)) continue;
      g.globalAlpha = 0.45 * Math.sin(q * Math.PI);
      ln("#ffb35c", 4, a - t * 8, b - 10, a, b, a - t * 8, b + 10);
    }
    g.globalAlpha = 1;
    add(0);
  }
  if (r.z_rcpit && vis(K + 20, 30)) {
    box("#05030c", 0, K + 12, W, 15, 0);
    add(1);
    for (let i = 0; i < 9; i++) glow("#8fa8ff", (i * 47 + (calm ? 0 : T * 16)) % W, K + 19 + Math.sin(i * 3 + T) * 3, 13, 0.6);
    add(0);
    ln("#8fa8ff", 2, 0, K + 12, W, K + 12);
  }
  if (r.z_rcpit && vis(FT, 30)) ln("#8fa8ff", 3, 0, FT + 1, W, FT + 1);
  const c = r.z_rcchalk && s.chalk;
  if (c && now) {
    const x = c[0] ? W - 13 : 13,
      y = rcY(c[1]);
    box("#ffffff2a", c[0] ? W - 7 : 0, y - 34, 7, 68, 3);
    ln("#fff", 4, x - 8, y - 9, x + 8, y + 9);
    ln("#fff", 4, x + 8, y - 9, x - 8, y + 9);
  }
  if (r.z_rcfair && up && run.r + run.st)
    for (const e of foes) if (rcUnfair(e) && vis(e.y)) circ(e.x, e.y, e.r + 6, "#ffd45e99", 2, [3, 6]);
  if (r.z_rcweather && s.sky) s.sky.forEach((k, i) => rcSky(k, 118, K - 16 - i * 40));
  if (r.z_rcboots && up && !rcFar() && vis(K, 60)) {
    // the way you can walk
    for (let x = 112; x < 280; x += 20.75) if (Math.abs(x - PX) > 30) el(x, K + 18, 3, 3, "#ffd45e88");
    for (const q of [-1, 1]) if (Math.abs(PX + q * 30 - GX) < 84) poly("#ffd45e", PX + q * 48, K + 18, PX + q * 38, K + 9, PX + q * 38, K + 27);
  }
  if (r.z_rccat && s.cat && !cs.rccat && vis(rcY(s.cat[1]))) {
    const x = s.cat[0],
      y = rcY(s.cat[1]),
      b = calm ? 0 : Math.sin(T * 2);
    add(1);
    glow("#c79bff", x, y, 40, 0.7);
    add(0);
    el(x, y + 9, 17, 5, "#00000066");
    el(x, y - b * 0.4, 18, 12 + b * 0.5, "#d6b8ff");
    el(x, y + 1 - b * 0.4, 16, 10 + b * 0.5, "#2a1f38");
    ln("#4a3a66", 5, x + 13, y + 5, x + 4, y + 10, x - 9, y + 9);
    poly("#4a3a66", x - 19, y, x - 18, y - 12, x - 11, y - 5);
    poly("#4a3a66", x - 4, y, x - 4, y - 12, x - 11, y - 5);
    el(x - 11, y + 1, 8.5, 8, "#4a3a66");
    ln("#ffe9a8", 1.4, x - 15, y + 2, x - 12, y + 2.6);
    ln("#ffe9a8", 1.4, x - 9, y + 2.4, x - 7, y + 2);
    if (up) txt("z", x + 8 + b * 2, y - 14 - b * 2, "#d6b8ff", 14);
  }
  if (r.z_rcrope && up)
    for (const e of rcQueue())
      if (vis(e.y)) {
        const y = e.y + e.r * 0.85;
        for (const q of [-1, 1]) {
          box("#ffd45e", e.x + q * (e.r + 5) - 2, y - 15, 4, 18, 1);
          el(e.x + q * (e.r + 5), y - 16, 3.4, 3.4, "#fff4d6");
        }
        g.strokeStyle = "#e0344c";
        g.lineWidth = 4;
        g.beginPath();
        g.moveTo(e.x - e.r - 5, y - 13);
        g.quadraticCurveTo(e.x, y + 6, e.x + e.r + 5, y - 13);
        g.stroke();
      }
  const h = cs.hole;
  if (h && h.t < 1.1) {
    const q = Math.min(1, h.t * 4);
    for (let i = 0; i < 4; i++) {
      const f = 1 - ((T * 1.4 + i / 4) % 1);
      g.globalAlpha = 0.5 * (1 - f);
      circ(h.x, h.y, 30 + (h.r - 30) * f, "#a98fff", 2.6);
    }
    g.globalAlpha = 1;
    add(1);
    glow("#7348ff", h.x, h.y, 92 * q, 0.9);
    add(0);
    el(h.x, h.y, 26 * q, 26 * q, "#05030c");
    g.save();
    g.translate(h.x, h.y);
    g.rotate(-0.4);
    g.scale(1, 0.34);
    circ(0, 0, 42 * q, "#ffd45e", 5);
    g.restore();
  }
}
// a dotted line along a traced path
function rcDots(p, c, z = 2.2, gap = 12) {
  for (let i = 9 + (((T * 40) | 0) % gap); i < p.length; i += gap) if (fxSeen(p[i][1], 0)) el(p[i][0], p[i][1], z, z, c);
}
// over the enemies
function rcOver(vis) {
  if (!run) return;
  const r = run.rel,
    s = rsS(),
    up = rcAimed(),
    wx = PX,
    wy = rcFar() ? FT + 16 : K + 40; // where you stand
  for (const o of objs)
    if (o.cue && vis(o.y)) {
      el(o.x, o.y + 14, 18, 6, "#00000066");
      el(o.x, o.y, o.r, o.r, "#b9b2c8");
      el(o.x - 1, o.y - 2, o.r * 0.9, o.r * 0.88, "#fbf8ff");
      const a = (o.ro || 0) + 0.6;
      el(o.x + Math.cos(a) * 8, o.y + Math.sin(a) * 8, 4, 4, "#e0405e");
      el(o.x - 6, o.y - 8, 4, 2.6, "#ffffff");
    } else if (o.rcd && vis(o.y)) circ(o.x, o.y, 28, "#fff4d6", 2, [4, 6]);
  for (const [k, x, y] of cs.lamps || []) {
    const w = typeof k == "number" && objs.find((o) => o.id == k && !o.gone);
    if (!vis(w ? w.y : y)) continue;
    const dx = w ? (Math.cos(w.a) * w.l) / 2 : 0,
      dy = w ? (Math.sin(w.a) * w.l) / 2 : 0;
    add(1);
    if (w) ln("#ffd45e88", 7, w.x - dx, w.y - dy, w.x + dx, w.y + dy);
    glow("#ffd45e", w ? w.x : x, w ? w.y : y, 30, 0.8);
    add(0);
  }
  for (const e of foes) {
    if (e.dead || !vis(e.y)) continue;
    if (e.rcb && r.z_rcbull) {
      for (const [q, c] of [[e.r + 11, "#ff4a63"], [e.r + 6, "#ffffff"]]) circ(e.x, e.y, q + (calm ? 0 : Math.sin(T * 5)), c, 3);
      for (let i = 0; i < 4; i++) {
        const a = i * 1.571 + 0.785;
        ln("#ff4a63", 3.4, e.x + Math.cos(a) * (e.r + 9), e.y + Math.sin(a) * (e.r + 9), e.x + Math.cos(a) * (e.r + 18), e.y + Math.sin(a) * (e.r + 18));
      }
    }
    if (e.rcg) {
      add(1);
      glow("#ffd45e", e.x, e.y, e.r * 2.6, 0.75);
      add(0);
      const y = e.y - e.r - 6;
      poly("#ffd45e", e.x - 14, y, e.x - 15, y - 14, e.x - 7, y - 7, e.x, y - 17, e.x + 7, y - 7, e.x + 15, y - 14, e.x + 14, y);
    }
    if (e.rcc) {
      const y = e.y - e.r - 4;
      box("#8a5a1c", e.x - 13, y - 9, 26, 15, 3);
      box("#a8702a", e.x - 14, y - 16, 28, 9, 4);
      box("#ffd45e", e.x - 3, y - 11, 6, 8, 2);
    }
  }
  if (r.z_rctrain && mode != "menu")
    for (let i = 3; i >= 0; i--) {
      const [x, y, a] = rcTrain(i * 27);
      if (!vis(y)) continue;
      add(1);
      glow(i ? "#6f8fff" : "#ffe9a8", x, y, 30, 0.5);
      add(0);
      g.save();
      g.translate(x, y);
      if (Math.abs(a) > 1 && Math.abs(a) < 2) g.rotate(a);
      else if (a > 3) g.scale(-1, 1);
      box(i ? "#33489c" : "#1c2a66", -12, -9, 25, 18, i ? 4 : 7);
      box("#ffe9a8", -7, -5, 5, 6, 1);
      box("#ffe9a8", 1, -5, 5, 6, 1);
      g.restore();
    }
  const p = cs.pad;
  if (r.z_rcpaddle && ((up && rcOpen()) || (mode == "fire" && (!p || p.n > 0)))) {
    const x = p ? p.x : PX,
      y = K - 22,
      n = p ? p.n : 3 + flat("z_rcpaddle") + (awake("z_rcpaddle") ? 2 : 0),
      q = p && T - p.h < 0.12 ? 5 : 0;
    add(1);
    glow("#5f9fff", x, y, 60, 0.4);
    add(0);
    box("#1d3a78", x - 44, y - 5 + q, 88, 13, 6);
    box("#8fc4ff", x - 42, y - 5 + q, 84, 5, 3);
    for (let i = 0; i < n; i++) el(x + (i - (n - 1) / 2) * 11, y + 3 + q, 2.6, 2.6, "#fff");
  }
  // what waits for its turn
  for (const [k, x, f, a] of (r.z_rcice && (up ? s.ice : cs.ice)) || []) {
    const y = rcY(f);
    if (!vis(y)) continue;
    if (mode == "aim") rcDots(trace(0, 0, a, x, y), "#ffc46b", 1.8, 14);
    add(1);
    glow(COL[k], x, y, 26, 0.9);
    add(0);
    g.globalAlpha = 0.75;
    poly("#e08a1f", x - 6, y - 13, x + 7, y - 12, x + 13, y + 1, x + 5, y + 13, x - 8, y + 11, x - 13, y - 2);
    g.globalAlpha = 1;
    poly("#ffe0a0", x - 6, y - 13, x + 7, y - 12, x + 1, y - 5, x - 8, y - 3);
    el(x, y + 1, 4.5, 4.5, COL[k]);
    ln("#fff4d6", 3, x + Math.cos(a) * 15, y + Math.sin(a) * 15, x + Math.cos(a) * 23, y + Math.sin(a) * 23);
  }
  if (r.z_rcguard && rcOpen())
    for (let i = 0; i < (s.orb || 0); i++) {
      const a = T * 1.7 + (i * TAU) / s.orb,
        x = PX + Math.cos(a) * 74,
        y = K + 30 + Math.sin(a) * 24;
      add(1);
      glow("#5ff5e0", x, y, 21, 0.95);
      add(0);
      el(x, y, 5.5, 5.5, "#e6fffb");
      circ(x, y, 8, "#5ff5e0", 1.6);
    }
  if (cs.rchold && mode == "fire") {
    const n = Math.min(14, cs.rchold.length);
    add(1);
    for (let i = 0; i < n; i++) {
      const a = T * 3 + (i * TAU) / n;
      glow(COL[cs.rchold[i].k], wx + Math.cos(a) * 62, wy + Math.sin(a) * 40, 17, 0.95);
    }
    add(0);
    txt("Tap where the rest should go", W / 2, cam + near0(0.45), "#ffd45e", 18);
  }
  // around you
  if (mode == "aim") {
    if (r.z_rcwander) rcThirds(wx, rcFar() ? rcTopY() : GY(), s, r);
    if (r.z_rcmetro) {
      const f = (T % RCBEAT) / RCBEAT,
        hot = f > 0.85 || f < 0.13;
      circ(wx, wy - 12, 44 + 86 * (f < 0.13 ? 0 : 1 - f), hot ? "#ffd45e" : "#ffd45e88", hot ? 6 : 3);
      circ(wx, wy - 12, 44, hot ? "#ffffff" : "#ffffff55", 2, [4, 5]);
    }
    const w = rcDrawn();
    if (w > 0) {
      g.strokeStyle = w < 1 ? "#ffe9a8" : "#ffd45e";
      g.lineWidth = w < 1 ? 6 : 9;
      g.beginPath();
      g.arc(wx, wy, 56, -Math.PI / 2, -Math.PI / 2 + TAU * w);
      g.stroke();
    }
    if (r.z_rcsight) {
      add(1);
      g.globalAlpha = 0.32;
      rcLine(trace(2, 1), "#ff7a2c", 7);
      g.globalAlpha = 1;
      add(0);
    }
    if (r.z_rcchoir) for (const a of rcVoices()) rcDots(trace(1, 0, a), "#d6b8ff", 2.4, 13);
    const q = r.z_rcorb && trace(2).find((q) => q[2] > 1);
    if (q) {
      for (let i = 0; i < 10; i++) {
        const a = (i * TAU) / 10 + (calm ? 0 : T * 0.4);
        ln("#ffd45e", 3, q[0] + Math.cos(a) * 21, q[1] + Math.sin(a) * 21, q[0] + Math.cos(a) * 33, q[1] + Math.sin(a) * 33);
      }
      circ(q[0], q[1], 16, "#fff4d6", 2.6);
    }
  }
  if (r.z_rcsolo && up && rcOpen() && slots().length > 1) {
    const x = wx - 52;
    icon(SPELLS[rcLeader(run.casts)], x, wy - 6, 26);
    poly("#ffd45e", x - 12, wy - 21, x - 12, wy - 32, x - 6, wy - 26, x, wy - 34, x + 6, wy - 26, x + 12, wy - 32, x + 12, wy - 21);
  }
  if (r.z_rcheart && rcOpen()) {
    const f = cl(((s.beat || 0) + (mode == "fire" ? (cs.time || 0) * (awake("z_rcheart") ? 0.8 : 1) : 0)) / rcBeat(), 0, 1),
      x = wx + 56,
      y = wy - 4;
    el(x, y, 18, 18, "#0c1a22");
    g.fillStyle = f > 0.99 ? "#ff4a63" : "#7fe3ff";
    g.beginPath();
    g.moveTo(x, y);
    g.arc(x, y, 14.5, -Math.PI / 2, -Math.PI / 2 + TAU * f);
    g.fill();
    circ(x, y, 17, f > 0.99 ? "#ff4a63" : "#dff6ff", 3);
  }
  if (cs.glance && T - cs.glance[1] < 0.35) {
    const f = 1 - (T - cs.glance[1]) / 0.35;
    add(1);
    g.globalAlpha = f * 0.6;
    rcLine(cs.glance[0], "#ff7a2c", 16);
    g.globalAlpha = f;
    rcLine(cs.glance[0], "#fff4d6", 4);
    g.globalAlpha = 1;
    add(0);
  }
  if (rcT && (cs.str || 0) < 1.5 + 1.5 * flat("z_rcstrings")) {
    let n = 0;
    g.globalAlpha = 0.6;
    for (const q of shots) if (!q.sub && n++ < 14) ln("#ffd9a0", 1.6, rcT.x, rcT.y, q.x, q.y);
    g.globalAlpha = 1;
    circ(rcT.x, rcT.y, 20, "#ffd9a0", 3);
  }
  for (const q of rcV) rcPic(q, vis);
  rcV = rcV.filter((q) => T - q.t < q.l);
}
const rcOpen = () => mode != "menu";
// a traced path as one line, broken where it jumps
function rcLine(p, c, w) {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.lineCap = g.lineJoin = "round";
  g.beginPath();
  p.forEach((q, i) => (i && !q[3] ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])));
  g.stroke();
}
// the weather of this cast, on a small round sign
function rcSky(k, x, y) {
  el(x, y, 18, 18, "#1a1026dd");
  circ(x, y, 18, k == "sun" ? "#ffd45e" : k == "snow" ? "#bfefff" : "#c79bff", 2);
  if (k == "sun") {
    el(x, y, 6, 6, "#ffd45e");
    for (let i = 0; i < 8; i++) ln("#ffd45e", 2, x + Math.cos((i * TAU) / 8) * 9, y + Math.sin((i * TAU) / 8) * 9, x + Math.cos((i * TAU) / 8) * 13, y + Math.sin((i * TAU) / 8) * 13);
  } else if (k == "snow") for (let i = 0; i < 3; i++) ln("#dff6ff", 2.4, x + Math.cos((i * Math.PI) / 3) * 11, y + Math.sin((i * Math.PI) / 3) * 11, x - Math.cos((i * Math.PI) / 3) * 11, y - Math.sin((i * Math.PI) / 3) * 11);
  else poly("#e6d0ff", x + 3, y - 12, x - 7, y + 2, x - 1, y + 2, x - 3, y + 12, x + 7, y - 3, x + 1, y - 3);
}
// three arcs in front of you: gold ones pay, the grey one is where you aimed last.
function rcThirds(x, y, s, r) {
  const d = rcFar() ? -1 : 1;
  for (let i = 0; i < 3; i++) {
    const a = -Math.PI + (i * Math.PI) / 3 + 0.06,
      b = a + Math.PI / 3 - 0.12,
      m = (a + b) / 2,
      me = i == rcThird();
    g.strokeStyle = i === s.rcL ? "#8a86a0" : "#ffd45e";
    g.globalAlpha = me ? 1 : 0.45;
    g.lineWidth = me ? 7 : 4;
    g.beginPath();
    d < 0 ? g.arc(x, y, 98, -b, -a) : g.arc(x, y, 98, a, b);
    g.stroke();
    g.globalAlpha = 1;
  }
}
// pictures on their way
function rcPic(q, vis) {
  const f = (T - q.t) / q.l;
  if (f < 0 || f >= 1) return;
  const x = q.x + (q.x2 - q.x) * f,
    y = q.y + (q.y2 - q.y) * f;
  if (q.k == "book") {
    // both pages swing up and shut
    if (calm) return;
    const w = (W / 2) * Math.abs(Math.cos(f * Math.PI)),
      u = Math.sin(f * Math.PI);
    g.globalAlpha = f < 0.5 ? 0.22 + f : 1.44 * (1 - f);
    for (const d of [-1, 1]) poly(d < 0 ? "#e8d8b8" : "#d0bc94", W / 2, cam + TOP, W / 2 + d * w, cam + TOP - 34 * u, W / 2 + d * w, K + 18 + 20 * u, W / 2, K + 18);
    g.globalAlpha = 1;
    ln("#8a6a3a", 4, W / 2, cam + TOP, W / 2, K + 18);
    return;
  }
  if (!vis(y, 200)) return;
  if (q.k == "slab") {
    const e = f * f;
    g.save();
    g.translate(q.x, q.y + (q.y2 - q.y) * e);
    g.rotate(q.a + e * 0.7);
    box("#5a5266", -q.w / 2 - 8, -9, q.w + 16, 18, 4);
    box(q.c, -q.w / 2 - 6, -8, q.w + 12, 7, 3);
    for (let i = -1; i < 2; i++) ln("#3a3446", 2, i * q.w * 0.3, -8, i * q.w * 0.3 + 5, 0, i * q.w * 0.3 - 3, 8);
    g.restore();
    return;
  }
  if (q.k == "cat") {
    const v = y - Math.sin(f * Math.PI) * 60,
      d = q.x2 > q.x ? 1 : -1;
    el(x, v, 17, 8, "#17101f");
    el(x + d * 16, v - 5, 7.5, 7, "#2a1f38");
    poly("#2a1f38", x + d * 11, v - 9, x + d * 12, v - 19, x + d * 18, v - 11);
    ln("#17101f", 5, x - d * 14, v, x - d * 26, v - 9, x - d * 30, v - 20);
    ln("#17101f", 5, x + d * 9, v + 4, x + d * 21, v + 11);
    ln("#17101f", 5, x - d * 9, v + 4, x - d * 20, v + 12);
    el(x + d * 18, v - 6, 1.8, 2.4, "#ffd45e");
    return;
  }
  if (q.k == "pow") {
    g.globalAlpha = 1 - f * f;
    poly("#ffd45e", ...starPts(8, 24 + f * 12, 11).map((v, i) => v + (i % 2 ? y : x)));
    poly("#ff5a3c", ...starPts(8, 15 + f * 8, 7).map((v, i) => v + (i % 2 ? y : x)));
    g.globalAlpha = 1;
    return;
  }
  add(1);
  if (q.k == "wave") {
    g.globalAlpha = 1 - f;
    circ(q.x, q.y, q.r * fxEase(f), q.c, 9 * (1 - f) + 2);
    g.globalAlpha = 1;
  } else if (q.k == "swap") {
    const h = Math.sin(f * Math.PI) * 46;
    glow(q.c, x + h, y, 26, 0.9);
    glow(q.c, q.x2 + (q.x - q.x2) * f - h, q.y2 + (q.y - q.y2) * f, 26, 0.9);
  } else {
    const e = q.k == "ride" ? f * f * (3 - 2 * f) : f,
      a = q.x + (q.x2 - q.x) * e,
      b = q.y + (q.y2 - q.y) * e;
    for (let i = 0; i < 5; i++) glow(q.c, a - (q.x2 - q.x) * i * 0.03, b - (q.y2 - q.y) * i * 0.03, 22 - i * 3, 0.85 - i * 0.15);
  }
  add(0);
}
// a hexed enemy
function rcChick(e) {
  if (!rcHen(e)) return 0;
  const b = calm ? 0 : Math.abs(Math.sin(T * 9 + e.id)) * 5,
    z = cl(e.r / 17, 0.9, 1.7),
    hot = T - fxJig(e).ft < 0.07,
    body = hot ? "#ffffff" : "#fff8ea",
    dim = hot ? "#ffffff" : "#e6d4b4";
  el(e.x, e.y + e.r * 0.8, 14 * z, 5 * z, "#00000055");
  g.save();
  g.translate(e.x, e.y - b);
  g.scale(Math.sin(T * 1.3 + e.id) > 0 ? z : -z, z);
  ln("#ff9a3c", 2.6, -3, 9, -4, 16, -8, 17);
  ln("#ff9a3c", 2.6, 4, 9, 4, 16, 8, 17);
  poly(dim, -9, 2, -21, -9, -18, 1, -22, 4, -12, 8);
  el(0, 2, 14, 11, body);
  el(-2, 3, 7, 5, dim, 0.3);
  el(10, -9, 7, 8, body);
  el(8, -18, 3.4, 4, "#ff4a63");
  el(12, -17, 3, 3.6, "#ff4a63");
  poly("#ffb52e", 16, -11, 24, -8, 16, -5);
  el(12, -10, 1.8, 2.2, "#1a1026");
  g.restore();
  if (e.hp < e.mx) {
    const y = e.y + e.r * 0.8 + 6;
    box("#120a1ccc", e.x - 16, y, 32, 6, 3);
    box("#ffe9a8", e.x - 15, y + 1, 30 * cl(e.hp / e.mx, 0.05, 1), 4, 2);
  }
  return 1;
}
// fixed to the screen: the hourglass and the dare
function rcHud() {
  if (!run || mode == "menu") return;
  const r = run.rel,
    s = rsS();
  if (r.z_rcundo && !run.bs && s.undo !== D()) {
    const [x, f] = RCU,
      y = f(),
      on = mode == "fire" || mode == "march";
    g.globalAlpha = on ? 1 : 0.4;
    if (on) circ(x, y, 25 + (calm ? 0 : Math.sin(T * 6) * 1.6), "#9fd0ff", 3);
    el(x, y, 22, 22, "#16314f");
    icon({ i: RCI.undo, c: "#16314f" }, x, y, 30);
    g.globalAlpha = 1;
  }
  if (!r.z_rcdare || !RCDARE[s.dare] || !/aim|fire/.test(mode)) return;
  const t = cs.rcdare ? "Dare done: +" + P(0.45 + 0.3 * flat("z_rcdare")) : "Dare: " + RCDARE[s.dare][0],
    y = TOP + 50;
  g.font = cf(15, 800);
  if (RCM.k != t + document.fonts?.status) {
    RCM.a = g.measureText(t).width + 26;
    RCM.k = t + document.fonts?.status;
  }
  box(cs.rcdare ? "#ffd45e" : "#120a1ce0", W / 2 - RCM.a / 2, y - 15, RCM.a, 30, 11);
  g.textAlign = "center";
  g.fillStyle = cs.rcdare ? "#1a1026" : "#ffd45e";
  g.fillText(t, W / 2, y + 5);
}
