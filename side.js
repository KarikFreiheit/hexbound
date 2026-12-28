/* Hexbound: the Other Side. Loaded after the relic files and before game.js: definitions only. Drawing, bosses and enemies' art are in sideart.js.

   From world 7 on many boards have a back. One object leads there, the rift: a spell that falls through goes on flying, in the same place
   and the same direction, on the other side. The other side has its own pieces and enemies, and is seen as a dim shadow behind the board.
   When most of the action goes there the board turns over.

   sd on an enemy, shot, thing or piece: nothing or 0 your side, 1 the other side, 2 both. Only equal sides meet: sdOk(a, b).
   run.sd is 1 on a board with a back. Without it nothing in this file does anything.
   SD is the side something is happening on right now: 0, 1, or -1 for nowhere in particular (a blast from there reaches both sides).
   While SD is 0 or 1 the list foes holds only that side, so spells and relics need not know about any of this: a hook called for a shot sees
   the enemies it can meet. sdAt(side, f) runs f on a side. run.foes always holds everybody.
   Relic event: rift(s, n), a spell went through, for the nth time. */
const SDC = "#7fe3ff", // the light of the other side
  SDUP = 1.25, // the first two trips through a rift make a spell this much stronger
  SDFLIP = 0.42; // seconds for the board to turn over
let SD = -1,
  sdSee = 0, // the side you look at
  sdTo = 0, // the side it is turning to
  sdF = 1, // how far it has turned, 1 done
  sdW = 0, // next look at where the action is
  sdHold = 0, // no turning back before this runs out
  sdFlips = 0,
  sdNext = 0, // the side the next group of enemies stands on
  sdC = null, // both lists of enemies, kept until something changes
  sdCut = null, // the full lists while the board is drawn
  sdRL = [], // the rifts of this board
  sdRK = null,
  sdRN = -1,
  sdShow = 0; // the first board with a back shows both sides once
const sdOk = (a, b) => (a || 0) == (b || 0) || a == 2 || b == 2,
  sdOpen = () => S.wu >= 7 || run?.w >= 6,
  sdHid = () => !!run?.sd && SD >= 0 && SD != sdSee && !sdCut;
if (typeof ahead == "function")
  ahead({
    id: "side",
    n: "The Other Side",
    t: "The board has a back. Rifts lead your spells through it.",
    i: "M29 4q9 11 9 25t-9 25q-9-11-9-25t9-25zm0 12q-4 6-4 13t4 13q4-6 4-13t-4-13zM6 14l10-3v5l-5 1v24l5 1v5L6 44zm46 0-10-3v5l5 1v24l-5 1v5l10-3z",
    w: 7,
    open: () => S.wu >= 7,
    how: "Reach Stormcrown",
  });

/* ---------- Sides ---------- */
function sdFoes(n) {
  const L = run.foes;
  if (!sdC || sdC.L != L || sdC.n != L.length) sdC = { L, n: L.length, v: [L.filter((e) => e.sd != 1), L.filter((e) => e.sd)] };
  return sdC.v[n];
}
// lightning and beams remember the side they were made on
function sdStamp() {
  for (let i = zaps.length; i-- && zaps[i].sd === undefined; ) zaps[i].sd = SD;
  for (let i = beams.length; i-- && beams[i].sd === undefined; ) beams[i].sd = SD;
}
// from now on things happen on side n. Returns the side it was
function sdEnter(n = -1) {
  const p = SD;
  sdStamp();
  SD = n;
  foes = !run ? [] : n < 0 ? run.foes : sdFoes(n);
  return p;
}
function sdAt(n, f) {
  const p = sdEnter(n);
  try {
    return f();
  } finally {
    sdEnter(p);
  }
}
// somebody appeared or changed sides
function sdFresh() {
  sdC = null;
  if (SD >= 0) foes = sdFoes(SD);
}
// takes an enemy to the other side, near the place it stood. 0 when there is no room
function sdCross(e, quiet) {
  if (e.sd == 2 || e.dead) return 0;
  const to = e.sd ? 0 : 1;
  if (e.k != "boss" && blocked(e.tx, e.ty, e.r - 3, to)) return 0;
  e.sd = to;
  e.xt = T;
  sdFresh();
  if (!quiet) sdRing(e.x, e.y, e.r * 2);
  return 1;
}
function sdBack(e) {
  delete e.sd;
  sdFresh();
  if (e.k != "boss") place(e, Math.min(e.n, turns()), e.tx);
}
// a mark both sides can see
function sdRing(x, y, r) {
  const p = SD;
  SD = -1;
  ring(x, y, r, SDC, 0, { in: 1 });
  SD = p;
}

/* ---------- Rifts ---------- */
const sdRift = (q, x, y) => {
  const c = (Math.cos(q.a) * q.l) / 2,
    s = (Math.sin(q.a) * q.l) / 2;
  return segD(x, y, q.x - c, q.y - s, q.x + c, q.y + s);
};
function sdRifts() {
  if (sdRK != objs || sdRN != objs.length) {
    sdRK = objs;
    sdRN = objs.length;
    sdRL = objs.filter((q) => q.t == "rift");
  }
  return sdRL;
}
// every step of a flight, the aim line's too. A rift works once each time you cross it
function sdFall(o) {
  if (o.ri) {
    if (sdRift(o.ri, o.x, o.y) < 24) return;
    o.ri = null;
  }
  for (const q of sdRifts())
    if (Math.abs(q.y - o.y) < q.ey && sdRift(q, o.x, o.y) < 12) {
      o.sd = o.sd ? 0 : 1;
      o.ri = q;
      o.fell = 1;
      return;
    }
}
// what falling through does for a real spell
function sdThrough(s) {
  s.fell = 0;
  sdEnter(s.sd);
  const n = (s.one.rift = (s.one.rift || 0) + 1);
  if (n < 3) pump(s, SDUP);
  if (s == cs.lead) (cs.path.sw ??= []).push([cs.path.length, s.sd]);
  if (s.ri) s.ri.pop = 0.3;
  if (fxGap("rift", 0.07)) {
    sdRing(s.x, s.y, 34);
    sfx("portal", { x: s.x, v: 0.5 });
  }
  if (!s.sub) rsOn("rift", s, n);
}
// a copy on the first shot's path changes sides where that one did
function sdFollow(s, p) {
  if (!p.sw) return;
  let n = 0;
  for (const [i, sd] of p.sw) if (i <= s.pi) n = sd;
  if (n != s.sd) {
    s.sd = n;
    sdEnter(n);
  }
}

/* ---------- Boards ----------
   A layout is one section of a board: f its front (left out: the section keeps its own), b the back, r the rifts. */
const { SDL, SDFIRST, SDBACK } = (() => {
  const wl = (x, y, a, l, o) => ({ t: "wall", x, y, a, l, ...o }),
    bm = (x, y, r = 18) => ({ t: "bump", x, y, r }),
    gt = (x, y, slide, v = 1, l = 78) => ({ t: "gate", x, y, l, slide, v }),
    kg = (x, y) => ({ t: "keg", x, y, r: 15 }),
    rn = (x, y) => ({ t: "rune", x, y }),
    pr = (x, y) => ({ t: "prism", x, y }),
    kc = (x, y, a = -1.57) => ({ t: "kick", x, y, a }),
    we = (x, y, r, f) => ({ t: "well", x, y, r, f }),
    vl = (x, y, l) => ({ t: "veil", x, y, l }),
    fp = (side, y, l = 96) => ({ t: "flip", x: side < 0 ? 20 : 370, y, a: side < 0 ? 0.36 : Math.PI - 0.36, l }),
    rod = (x, y, x2, y2) => ({ t: "rod", x, y, x2, y2, r: 15 }),
    rf = (x, y, l = 70, a = 0, o) => ({ t: "rift", x, y, l, a, sd: 2, ...o });
  return {
    // the very first one: a wide rift straight ahead, and little else
    SDFIRST: { f: [wl(62, 0.3, 0.5, 84), wl(328, 0.3, -0.5, 84)], b: [bm(80, 0.2), bm(310, 0.2), bm(195, 0.14, 20)], r: [rf(195, 0.52, 170)] },
    SDL: [
      // two slits like eyes, a bumper between them
      { f: [bm(195, 0.3, 20), wl(195, 0.68, 0, 80)], b: [wl(195, 0.24, 0, 110), bm(70, 0.6), bm(320, 0.6)], r: [rf(92, 0.46, 74), rf(298, 0.46, 74)] },
      // a long tear down the middle: left and right swap
      { f: [bm(70, 0.3), bm(320, 0.66)], b: [bm(320, 0.3), bm(70, 0.66), kc(195, 0.12)], r: [rf(195, 0.5, 190, 1.57)] },
      // the back is a corridor of walls: get in below, come out above
      { f: [wl(195, 0.44, 0, 150)], b: [wl(90, 0.48, 1.57, 170), wl(300, 0.48, 1.57, 170), rn(195, 0.46)], r: [rf(195, 0.8, 84), rf(195, 0.16, 84)] },
      // a rift that wanders
      { f: [wl(70, 0.24, 0.4, 86), wl(320, 0.24, -0.4, 86)], b: [wl(195, 0.3, 0, 90, { spin: 1.2 }), bm(60, 0.7), bm(330, 0.7)], r: [rf(195, 0.56, 72, 0, { slide: 96, v: 0.7 })] },
      // steps: three small tears on a slope
      { f: [bm(310, 0.24, 20), wl(80, 0.7, 0.4, 80)], b: [gt(195, 0.2, 80, 1.1), bm(90, 0.42), bm(300, 0.66)], r: [rf(90, 0.28, 54, -0.5), rf(195, 0.48, 54, -0.5), rf(300, 0.7, 54, -0.5)] },
      // your side is walled off, the way around leads through the back
      { f: [wl(100, 0.4, 0, 150), wl(290, 0.4, 0, 150)], b: [bm(195, 0.4, 20), wl(60, 0.2, 0.7, 80), wl(330, 0.2, -0.7, 80)], r: [rf(120, 0.66, 80), rf(270, 0.66, 80), rf(195, 0.16, 70)] },
      // flippers on the back throw spells home
      { f: [bm(195, 0.24), kc(195, 0.8)], b: [fp(-1, 0.7), fp(1, 0.4), wl(195, 0.18, 0, 90)], r: [rf(195, 0.52, 100)] },
      // powder on the far side
      { f: [wl(195, 0.2, 0, 90, { slide: 90, v: 1 })], b: [kg(80, 0.24), kg(195, 0.36), kg(310, 0.24), kg(120, 0.7), kg(270, 0.7)], r: [rf(100, 0.5, 70, 0.4), rf(290, 0.5, 70, -0.4)] },
      // a gravity well behind the board pulls everything to its middle
      { f: [wl(70, 0.5, 1.2, 84), wl(320, 0.5, -1.2, 84)], b: [we(195, 0.36, 140, 1300), bm(60, 0.16), bm(330, 0.16)], r: [rf(195, 0.72, 110), rf(195, 0.1, 60)] },
      // a rift close to each side wall: bank shots go through
      { f: [wl(195, 0.34, 0, 100), rn(195, 0.6)], b: [wl(195, 0.5, 0, 120, { spin: -1 }), gt(195, 0.18, 60)], r: [rf(46, 0.44, 100, 1.57), rf(344, 0.44, 100, 1.57)] },
      // prisms on both sides of one tear
      { f: [pr(90, 0.3), wl(300, 0.26, -0.5, 88)], b: [pr(300, 0.3), wl(90, 0.26, 0.5, 88), bm(195, 0.74)], r: [rf(195, 0.5, 120, 0.3)] },
      // storm rods behind a curtain
      { f: [vl(195, 0.76, 190), bm(195, 0.2)], b: [rod(60, 0.26, 330, 0.26), rod(60, 0.62, 330, 0.62)], r: [rf(110, 0.46, 80), rf(280, 0.46, 80)] },
      // lifts
      { f: [wl(80, 0.44, 0, 80, { rise: 0.16, v: 1.2 }), wl(310, 0.44, 0, 80, { rise: 0.16, v: 1.6 })], b: [wl(195, 0.3, 0, 84, { slide: 100, v: 1.3 }), bm(70, 0.54), bm(320, 0.54)], r: [rf(195, 0.62, 86), rf(195, 0.14, 60)] },
      // a cross
      { f: [bm(80, 0.2), bm(310, 0.76)], b: [bm(310, 0.2), bm(80, 0.76), kc(330, 0.5, -1.9)], r: [rf(130, 0.36, 90, 0.8), rf(260, 0.62, 90, 0.8)] },
      // a cage on the back with a rune in it
      { f: [wl(195, 0.24, 0, 80), bm(60, 0.62)], b: [wl(110, 0.36, 0.9, 90), wl(280, 0.36, -0.9, 90), rn(195, 0.32), vl(195, 0.56, 110)], r: [rf(195, 0.74, 74), rf(64, 0.36, 60, 1.57), rf(326, 0.36, 60, 1.57)] },
      // one big moving door and bumpers all over the back
      { f: [kc(60, 0.8, -1.2), kc(330, 0.8, -1.94), wl(195, 0.24, 0, 90)], b: [bm(195, 0.22, 15), bm(110, 0.36, 15), bm(280, 0.36, 15), bm(110, 0.72, 15), bm(280, 0.72, 15)], r: [rf(195, 0.52, 110, 0, { slide: 60, v: 0.9 })] },
      // shelves to climb behind the board
      { f: [bm(300, 0.4, 20), wl(90, 0.32, 0.4, 90)], b: [wl(70, 0.3, 0, 110), wl(320, 0.48, 0, 110), wl(70, 0.66, 0, 110)], r: [rf(230, 0.76, 80, -0.3), rf(150, 0.12, 80, 0.3)] },
    ],
    // where a section keeps to itself its back is nearly empty
    SDBACK: [[bm(90, 0.3), bm(300, 0.68)], [wl(195, 0.4, 0.4, 90)], [bm(195, 0.5, 20)], [wl(90, 0.6, -0.4, 84), bm(300, 0.28)], [gt(195, 0.45, 70, 1)]],
  };
})();
// twists that rebuild the whole hall have no back
const sdHall = () => bxBig() || ["lanes", "zig", "veils"].some(tw);
function sdWant() {
  if (run.bs || run.trl || run.hr || sdHall()) return 0;
  if (run.inf) return S.wu >= 7 && run.st >= 10 && R() < 0.4 ? 1 : 0;
  return (run.w == 6 && run.st != 1) || (run.w == 7 && run.st != 2) ? 1 : 0;
}
const sdFirst = () => run.w == 6 && !run.st && !run.inf && !run.loop;
// chooses which sections get a layout. Returns what to add to each of them, and may replace the plan P
function sdPlan(s, P, n) {
  if (!sdWant()) return void (run.sd = 0);
  run.sd = 1;
  sdC = null;
  const L = shuffle([...SDL]),
    B = shuffle([...SDBACK]),
    back = (o) => o.map((q) => ({ ...q, sd: 1 })),
    out = P.map((_, j) => back(B[j % B.length])),
    use = (j, z, own) => {
      if (z.f && !own) P[j] = z.f;
      out[j] = [...z.r, ...back(z.b)];
    };
  // the section in front of you always has a rift, then every other one up the board
  if (sdFirst()) {
    if (n > 1) P[n - 2] = P[n - 1];
    use(n - 1, SDFIRST);
  } else use(n - 1, L.pop(), 1);
  for (let j = n - 3; j >= 0; j -= 2) use(j, L.pop());
  if (s.boss) out[0].unshift({ t: "rift", x: 96, y: 0.42, l: 84, a: 0.3, sd: 2 }, { t: "rift", x: 294, y: 0.42, l: 84, a: -0.3, sd: 2 }); // the boss may stand on the back
  return out;
}
// a back that nothing leads to is no back
function sdCheck() {
  if (objs.some((q) => q.t == "rift")) return;
  run.sd = 0;
  objs = objs.filter((q) => !q.sd);
}

/* ---------- Who stands where ---------- */
const SDFOES = ["flitter", "sinker", "hollow", "ferrier"];
Object.assign(FOES, {
  flitter: { hp: 12, r: 14, d: 8, c: 1.7, h: "Flitters change sides after every cast." },
  sinker: { hp: 19, r: 16, d: 8, c: 2, h: "Sinkers drop to the other side the first time they are hit in a cast." },
  hollow: { hp: 25, r: 18, d: 10, c: 2.3, h: "Hollows stand on both sides. From behind they take double damage." },
  ferrier: { hp: 17, r: 15, d: 8, c: 2.4, h: "Ferriers take a friend to the other side after every cast." },
});
function sdPool(L) {
  if (sdFirst()) return L.slice(0, 5); // enough that is new
  if (stg().boss) return [...L.slice(0, 4), "flitter", "hollow"];
  return [...L, ...SDFOES.slice(0, run.inf ? 4 : run.w == 6 ? 1 + run.st : 4)];
}
const sdMany = () => run.foes.filter((e) => e.sd == 1).length;
function sdGroup() {
  sdNext = sdMany() < (sdFirst() ? 3 : 4 + LEN) && R() < (sdFirst() ? 0.4 : 0.36) ? 1 : 0;
}
// a new enemy. Those that come out of something stay on its side
function sdMade(f, o) {
  let n = 0;
  if (f.k == "hollow") n = 2;
  else if (["boss", "image", "thief", "rider"].includes(f.k)) n = 0;
  else if (o.sd != null) n = o.sd % 2;
  else if (SD >= 0) n = SD;
  else if (o.x == null && f.n > 1) n = sdNext;
  if (n) f.sd = n;
}
// at least one group waits on the back when a stage begins
function sdSome() {
  let left = 3 - sdMany();
  if (left < 1) return;
  for (const f of [...run.foes].sort((a, b) => a.n - b.n)) {
    if (left < 1) break;
    if (f.sd || f.n < 2 || ["boss", "image", "thief", "rider", "twin"].includes(f.k)) continue;
    f.sd = 1;
    place(f, Math.min(f.n, turns()), f.tx);
    left--;
  }
  sdFresh();
}
// a hollow hit from the back
function sdBehind(e, o) {
  if (SD != 1) return 1;
  if (o.s) tell(e, "from behind", SDC);
  return 2;
}
function sdSink(e) {
  if (e.sk2 == run.casts || e.frz || e.go != null || e.hp <= e.mx * 0.0005) return;
  e.sk2 = run.casts;
  sdCross(e);
}
// after everybody has stepped
function sdMarch(end) {
  for (const e of run.foes) {
    if (e.dead) continue;
    if (e.go != null) {
      if (e.sd) ((e.sd = 0), sdRing(e.x, e.y, e.r * 2)); // to strike they come through
      continue;
    }
    if (end || pwHeld() || e.rsh == run.casts) continue;
    if (e.k == "flitter") sdHop(e);
    if (e.k == "ferrier") {
      const f = run.foes
        .filter((f) => f != e && !f.dead && f.go == null && !["boss", "image", "thief", "rider", "hollow", "flitter", "ferrier"].includes(f.k) && sdOk(f.sd, e.sd) && hyp(f.tx - e.tx, f.ty - e.ty) < 200)
        .sort((a, b) => hyp(a.tx - e.tx, a.ty - e.ty) - hyp(b.tx - e.tx, b.ty - e.ty))[0];
      if (f) (sdHop(e), sdHop(f));
    }
  }
  sdFresh();
}
function sdHop(e) {
  if (e.sd == 1) delete e.sd;
  else e.sd = 1;
  e.xt = T;
  place(e, Math.min(e.n, turns()), e.tx);
  sdRing(e.tx, e.ty, e.r * 2);
}

/* ---------- Turning the board over ---------- */
function sdRound() {
  SD = -1;
  sdSee = sdTo = sdHold = sdFlips = sdNext = 0;
  sdF = 1;
  sdC = null;
}
function sdTurn(n) {
  if (!run?.sd || n == sdTo) return;
  sdTo = n;
  sdF = sdF < 1 ? 1 - sdF : 0;
  sfx("rune", { v: 0.6 });
}
function sdHint() {
  if (!run.sd || S.f.sd) return;
  S.f.sd = 1;
  sdShow = 1;
  hint = "This board has a back. Aim through a blue rift and your spells fight there.";
}
function sdTick(dt) {
  if (!run?.sd) {
    if (sdSee || sdTo) sdRound();
    return;
  }
  if (sdF < 1) {
    sdF = calm ? 1 : Math.min(1, sdF + dt / SDFLIP);
    if (sdF >= 0.5) sdSee = sdTo;
  }
  if (mode == "aim" && sdShow) {
    // the first time: a look at the back and home again
    sdShow += dt;
    if (sdShow < 2.6) sdTurn(sdShow > 1.5 && sdShow < 2.5 ? 1 : 0);
    else ((sdShow = 0), sdTurn(0));
  }
  if (mode == "march" || mode == "enter") return void sdTurn(0);
  if (mode != "fire") return;
  sdShow = 0;
  sdHold -= dt;
  if ((sdW -= dt) > 0) return;
  sdW = 0.12;
  if (sdHold > 0 || sdFlips > 4 || cs.home != null) return;
  const N = [line.length ? 1.5 : 0, 0],
    live = [0, 0];
  for (const s of shots) N[s.sd ? 1 : 0] += s.sub ? 0.25 : 1;
  for (const e of run.foes) if (!e.dead && Math.abs(e.y - cam - (TOP + K) / 2) < K) ((live[0] += e.sd == 1 ? 0 : 1), (live[1] += e.sd ? 1 : 0));
  const a = N[sdTo] * (live[sdTo] ? 1 : 0.4),
    b = N[1 - sdTo] * (live[1 - sdTo] ? 1 : 0.2);
  if (b > a * 1.5 + 0.4) {
    sdTurn(1 - sdTo);
    sdHold = 0.95;
    sdFlips++;
  }
}

/* ---------- Relics: offered only where there are boards with a back ---------- */
{
  const on_ = () => sdOpen() && !run.trl && (run.w > 5 || run.loop > 0 || (run.inf && run.st > 9)),
    I_ = {
      needle: "M44 5q9 3 7 11L15 50 6 53l3-9L38 8q3-3 6-3zm-1 6-5 6 3 3 6-6q0-3-4-3z",
      cold: "M5 20h28q6 0 6-5t-5-5q-4 0-5 4h-5q1-9 10-9 10 0 10 10t-11 10H5zM5 30h38q10 0 10 10t-10 10q-8 0-9-8h5q1 3 4 3 5 0 5-5t-5-5H5zM5 40h20v5H5z",
      copy: "M8 6h26v34H8zm5 5v24h16V11zM38 16h12v36H22v-8h5v3h18V21h-7z",
      bell: "M29 5q4 0 4 4 11 3 11 17 0 10 6 15v4H8v-4q6-5 6-15 0-14 11-17 0-4 4-4zm-6 43h12q-1 6-6 6t-6-6z",
      grave: "M14 24a15 15 0 0 1 30 0v5H14zM8 32h42v5H8zM14 40h30v14H14zm6 5v4h18v-4z",
      anchor: "M29 4a7 7 0 0 1 3 13v5h9v6h-9v19q10-2 13-11l-5 1 8-11 6 12-5-1q-5 16-20 17Q14 53 9 37l-5 1 6-12 8 11-5-1q3 9 13 11V28h-9v-6h9v-5a7 7 0 0 1 3-13m0 5a2 2 0 1 0 1 0z",
      both: "M27 6v46Q8 48 8 29T27 6zm4 0q19 4 19 23T31 52v-6q13-4 13-17T31 12zM17 24a3 3 0 1 0 1 0zM38 24a3 3 0 1 0 1 0z",
      moth: "M27 16h4v34h-4zM25 20Q8 4 5 16t9 17q-6 8 0 13t11-9zm8 0Q50 4 53 16t-9 17q6 8 0 13t-11-9zM22 5l7 9 7-9 3 2-8 11h-4L19 7zM14 18a4 4 0 1 0 1 0zm29 0a4 4 0 1 0 1 0z",
      lamp: "M20 6h18v5H20zM17 14h24l6 26H11zm7 6-3 14h16l-3-14zM8 44h42v8H8z",
      page: "M9 5h26l14 14v34H9zm24 5v11h11zM16 27h26v4H16zm0 8h26v4H16zm0 8h16v4H16z",
    },
    far = () => run.foes.filter((e) => !e.dead && e.sd),
    add = (k, o) => rsRelic("sd" + k, { i: I_[k], need: on_, ...o }),
    d_ = (x) => rsM(x),
    N_ = (v) => (v > 4 ? 4 : Math.round(v)); // as o.n counts copies
  add("needle", { rq: 0, tg: "spring", n: "Eye of the needle", c: "#2f7f8f", t: (v) => `A spell that goes through a rift gets ${2 * Math.round(v)} more bounces, once`,
    on: { rift: (o, s, n) => n == 1 && (s.max += 2 * Math.round(o.v)) },
    aw: { tg: "door", n: 2, t: () => "Portals give them too", on: { used: (o, s, k) => k == "portal" && !s.one.sdn && ((s.one.sdn = 1), (s.max += 2)) } } });
  add("cold", { rq: 1, tg: "storm", n: "Cold draught", c: "#3a6fa8", t: (v) => `The first enemy a spell hits after a rift takes ${P(0.5 * v)} of your best hit more`,
    on: { rift: (o, s) => (s.one.sdc = 1), hit: (o, s, e) => s.one.sdc == 1 && ((s.one.sdc = 2), rsCan("sdcold", 14) && rsHit(e, d_(0.5 * o.v), SDC)) },
    aw: { tg: "clock", n: 2, t: () => "And the first 2 of them freeze", on: { hit: (o, s, e) => s.one.sdc == 2 && ((s.one.sdc = 3), rsSoft(e) && rsCan("sdcold2", 2) && freeze(e)) } } });
  add("both", { rq: 1, tg: "blood", n: "Two faced mask", c: "#8a3a5a", t: (v) => `Enemies on the other side take ${P(0.25 * v)} more damage`,
    on: { cond: (o, e) => (e.sd ? 0.25 * o.v : 0) },
    aw: { tg: "grave", n: 2, t: () => "Everyone does while you have less than half your health", on: { cond: () => (run.hp < maxHp() / 2 ? 0.25 : 0) } } });
  add("lamp", { rq: 0, tg: "hoard", n: "Night light", c: "#9a7a2a", t: (v) => `The first enemy that falls on the other side in a cast drops ${Math.round(2 * v)} essence`,
    on: { kill: (o, e) => e.sd && rsCan("sdlamp", 1) && (essence(Math.round(2 * o.v)), sdRing(e.x, e.y, 40)) },
    aw: { tg: "blood", n: 2, t: () => "And heals you by 2", on: { kill: (o, e) => e.sd && rsCan("sdlamp2", 1) && heal(2) } } });
  add("bell", { rq: 1, tg: "clock", n: "Rift bell", c: "#6a6fae", t: (v) => `Every 6th trip through a rift charges your power by ${Math.round(3 * v)}%, up to 4 times a cast`,
    on: { rift: (o) => (cs.sdb = (cs.sdb || 0) + 1) % 6 == 0 && rsCan("sdbell", 4) && powUp((3 * o.v) / 100) },
    aw: { tg: "storm", n: 2, t: () => "Its first ring in a cast calls 3 bolts of lightning", on: { rift: (o, s) => cs.sdb == 6 && rsCan("sdbell2", 1) && bolt(s.x, s.y, 3, d_(0.6), 260) } } });
  add("grave", { rq: 2, tg: "grave", n: "Shallow graves", c: "#5a6a3a", t: (v) => `An enemy that falls on the other side blasts the same spot on yours for ${P(0.8 * v)} of your best hit`,
    on: { kill: (o, e) => e.sd == 1 && rsCan("sdgrave", 10) && sdAt(0, () => boom(e.x, e.y, 64, d_(0.8 * o.v), null)) },
    aw: { tg: "swarm", n: 2, t: () => "And the other way around", on: { kill: (o, e) => !e.sd && run.sd && rsCan("sdgrave2", 6) && sdAt(1, () => boom(e.x, e.y, 64, d_(0.6), null)) } } });
  add("anchor", { rq: 2, tg: "clock", flat: 1, cap: 3, n: "Rusty anchor", c: "#4a5a6a", t: (v) => `After every cast the ${N_(v) + 1} closest enemies on the other side stay where they are`,
    on: { march: (o) => far().filter(rsSoft).sort((a, b) => a.n - b.n).slice(0, o.n + 1).forEach((e) => (e.rsh = run.casts)) },
    aw: { tg: "blood", n: 2, t: () => "They are hit for 50% of your best hit too", on: { end: () => far().filter(rsSoft).sort((a, b) => a.n - b.n).slice(0, 2).forEach((e) => rsHit(e, d_(0.5), SDC)) } } });
  add("moth", { rq: 2, tg: "door", flat: 1, cap: 3, n: "Moth hole", c: "#7a4fae", t: (v) => `${v > 1 ? N_(v) + " more rifts" : "One more rift"} on every board that has a back`,
    on: { stage: (o) => { for (let i = 0; run.sd && i < o.n; i++) rsPlace(() => ({ t: "rift", sd: 2, x: rr(80, 310), l: 74, a: rr(-0.5, 0.5) }), 0.3, 0.85); } },
    aw: { tg: "spring", n: 2, t: () => "Spells come out of every rift 15% faster and stronger", on: { rift: (o, s, n) => n < 5 && (pump(s, 1.15), swift(s, 1.15)) } } });
  add("copy", { rq: 3, tg: "swarm", flat: 1, cap: 3, n: "Tracing paper", c: "#3a3f6a", t: (v) => `The first ${N_(v) * 2} spells through a rift in a cast also fly on where they were`,
    on: { rift: (o, s, n) => {
      if (n > 1 || !rsCan("sdcopy", o.n * 2)) return;
      const q = twin(s, Math.atan2(s.vy, s.vx), 0.8);
      if (q) q.sd = s.sd ? 0 : 1;
    } },
    aw: { tg: "door", n: 2, t: () => "The copies get 3 more bounces", on: { rift: (o, s, n) => n == 1 && (s.max += 3) } } });
  add("page", { rq: 4, tg: "storm", flat: 1, cap: 3, top: 1, n: "Folded page", c: "#8a6a3a", t: (v) => `Once 8 spells have gone through rifts in a cast, everyone on the other side is hit for ${P(1.2 + 0.6 * N_(v))} of your best hit`,
    on: { rift: (o) => (cs.sdp = (cs.sdp || 0) + 1) == 8 && rsCan("sdpage", 1) && soon(0.15, () => {
      for (const e of far()) rsHit(e, d_(1.2 + 0.6 * o.n), "#ffe9a8");
      sfx("boom_big");
    }) },
    aw: { tg: "grave", n: 3, t: () => "And everyone on your side for half of it", on: { rift: (o) => cs.sdp == 8 && rsCan("sdpage2", 1) && soon(0.3, () => {
      for (const e of run.foes.filter((e) => !e.dead && !e.sd)) rsHit(e, d_(0.9), "#ffe9a8");
    }) } } });
}
