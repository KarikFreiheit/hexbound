/* Hexbound: relic sets, and 48 relics that do something you can see. Loaded before game.js: only definitions here.

   rsRelic("moss", { n, i, c, t(v), mq, cap, flat, need, take, syn, on: { event(o, ...) } }) adds relic z_moss.
     o.v is its strength (as in data.js), o.n its copies with gold counted as one more
     need() false: never offered now    take(m): when you get a copy    syn(): the green line on its card
   Rarity, family and awakening (BRIEF4.md), for every relic:
     rq: 0 common, 1 rare, 2 epic, 3 legendary, 4 mythic. It belongs to the relic. Every copy adds 1 to v (m: another number), then
         gold multiplies it. So v is 1 for the first copy, 2 for two, 4.5 for three. Do not use mq.
     tg: its family, a key of FAMILY in plug.js: hoard door spring grave blood storm clock swarm.
     aw: { tg, n, t: () => "one line", on: { event(o, ...) } } a second ability while you hold n other relics of family tg.
         aw.on takes the same events as on and only runs while it is awake. awake("z_moss") tells you the same anywhere else.
         aw.wake() is called once, at the moment it wakes up. More in relicaw.js, which holds the ones of the older relics.
     rsRelic("rbvault", { n: "Vault", i: I.chest, c: "#8a5a1c", rq: 3, tg: "hoard", t: (v) => `...`, on: { clear() {} },
       aw: { tg: "blood", n: 2, t: () => "Every 3rd chest also heals you", on: { clear(o) {} } } });
   rsSet("storm", { n, k: [three relics], i, c, t, on }) is a set. Its events run while you hold all three.
   Events: stage(screens), round() before you aim, cast(), line(L) changes the line of shots, bounce(s, b) and hit(s, e) for
     your own shots, any(s, b) for every shot, used(s, piece), lap(s) through a missing side wall, react(e, r, d, k), kill(e, o),
     exit(s, why) return true to keep the shot, end() all shots are gone, march() before enemies step, walk() once they know where to,
     take(e, q) returns the damage you suffer, cond(e, o) returns extra damage as a share, clear().
   The rule that keeps this fair: every effect goes through rsCan(tag, times per cast), and nothing here sets off itself. */
const RSI = {
  fuse: "M25 24a15 15 0 1 0 1 0zM30 22q2-12 12-10l-1 4q-6-1-7 7zM46 6l2 5 5 1-4 4 1 5-5-3-4 3 1-5-4-4 5-1z",
  thorn: "M6 44q12-4 15-16 5 9 13 9Q32 20 50 8q-6 14 0 26-8 0-12 6-6 10-32 10z",
  brick: "M7 12h20v10H7zm24 0h20v10H31zM7 26h10v10H7zm14 0h16v10H21zm22 0 8-2v12h-6zM7 40h20v10H7zm26 0 7 2-3 8h-6z",
  well: "M29 6a23 23 0 1 0 1 0zm0 8a15 15 0 1 1-1 0zm0 8a7 7 0 1 0 1 0z",
  cap: "M29 8Q50 9 52 29H6Q8 9 29 8M22 33h14l3 17H19zM20 15a4 4 0 1 0 1 0zm16 3a4 4 0 1 0 1 0z",
  net: "M6 14h46v4H6zM9 22h4v8H9zm12 0h4v8h-4zm12 0h4v8h-4zm12 0h4v8h-4zM15 33h4v8h-4zm12 0h4v8h-4zm12 0h4v8h-4zM21 44h4v7h-4zm12 0h4v7h-4z",
  door: "M14 6h30v46H14zm6 6v34h18V12zM30 16l-8 14h6l-3 12 10-16h-6z",
  jaw: "M7 10l8 11 7-11 7 11 7-11 7 11 8-11v14H7zm0 38l8-11 7 11 7-11 7 11 7-11 8 11V34H7z",
  ball: "M10 5h16v5h-6l5 6-4 3 6 7a14 14 0 1 1-5 4l-6-8 4-3-7-9h-3z",
  train: "M8 16h20v18h8V22h-3v-5h13v5h-3v12q8 0 8 6v3H8zM15 21v8h7v-8zM16 45a5 5 0 1 0 1 0zm22 0a5 5 0 1 0 1 0z",
  oil: "M12 24h22l12-8 4 4-13 14v14H12zM18 14h12v6H18zM49 32q5 8 0 11-5-3 0-11",
  skip: "M5 40q10-22 19 0h-4q-5-12-11 0zm19 0q8-16 15 0h-4q-4-8-7 0zm15 0q5-10 10 0h-4q-1-4-2 0zM43 14a6 6 0 1 0 1 0zM5 45h48v4H5z",
  horn: "M8 24h10l24-14v38L18 34H8zM46 20q8 9 0 18zM18 38h8l3 12h-7z",
  web: "M27 5h4v48h-4zM5 27h48v4H5zM12 15l3-3 31 31-3 3zM43 12l3 3-31 31-3-3zM29 14l12 5 4 10-4 10-12 5-12-5-4-10 4-10zm0 5-8 3-3 7 3 7 8 3 8-3 3-7-3-7z",
  candle: "M22 26h14v24H22zM29 5q8 9 4 16a6 6 0 0 1-9-1q-2-6 5-15M14 48h30v5H14z",
  comet: "M39 26a13 13 0 1 0 1 0zM6 6l22 16-4 4zM22 5l14 14-4 2zM5 22l14 14 2-4z",
  cock: "M20 12l4 4 5-7 4 7 6-3-2 9 8 5-8 2q2 14-9 17v6h-6v-6Q8 43 8 26q8 6 13 0zM30 20a2 2 0 1 0 1 0z",
  bat: "M29 20l4-7 3 8q9-9 18-6-7 6-6 17-7-3-10 4-4-3-9 9-5-12-9-9-3-7-10-4 1-11-6-17 9-3 18 6l3-8z",
  doll: "M29 5a11 11 0 1 0 1 0zM19 30h20l7 21H12zM29 7l-3 6 5 3-3 6-2-1 2-4-5-3 3-7z",
  scared: "M10 20 14 7l8 7h14l8-7 4 13q4 28-19 30Q6 48 10 20m10 2a5 6 0 1 0 1 0zm17 0a5 6 0 1 0 1 0zM25 40h8v4h-8z",
  leak: "M14 12h8V7h14v5h8v26H14zM31 16l-9 11h6l-2 8 10-12h-6zM29 41q6 8 0 11-6-3 0-11",
  jar: "M19 6h20v6H19zM17 15h24q6 5 6 12v18q0 7-7 7H18q-7 0-7-7V27q0-7 6-12m14 5L20 34h7l-3 13 14-17h-8z",
  blown: "M7 25h9v8H7zm35 0h9v8h-9zM18 17h22v24H18zm5 5v14l5-6-2-3 6-5zm12 0-5 6 3 3-6 5h8z",
  broom: "M42 6l5 5-17 17-5-5zM23 25l10 10q-2 12-14 17L6 39q5-12 17-14m-9 13 3 3 8-8-3-3z",
  twowiz: "M20 8l10 26H10zM5 37h30v5H5zM42 16l8 20h-9l-4-10zM39 39h15v4H39z",
  alarm: "M29 13a18 18 0 1 0 1 0zm-2 7h4v10l7 5-2 4-9-6zM12 6l8 6-9 9q-6-8 1-15zm34 0-8 6 9 9q6-8-1-15z",
  watch: "M25 4h8v6h-8zM29 12a20 20 0 1 0 1 0zm-8 11h5v18h-5zm11 0h5v18h-5z",
  razor: "M8 12h30l12 12v6H24v-6H8zM24 33h8l-4 18h-8z",
  egg: "M29 5q17 14 17 30a17 17 0 0 1-34 0Q12 19 29 5m-13 26 7 6 6-6 6 6 7-6v-5l-7 6-6-6-6 6-6-5z",
  bean: "M27 52V36Q12 38 9 24q14-2 19 6 0-16 14-22 6 14-8 20-2 2-2 6 8-6 17-1-6 11-17 7v12z",
  pig: "M12 22q8-9 21-7l8-5v8q5 3 6 8h5v9h-6q-2 5-6 7v8h-8v-5h-9v5h-8v-8Q6 35 8 27zM24 18v4h10v-4zM39 25a2 2 0 1 0 1 0z",
  vane: "M27 28h4v24h-4zM6 17h32V9l14 11-14 11v-8H6zM18 48h22v5H18z",
  shoe: "M7 14q6 14 20 20 12 6 24 6v6H31L16 30v16h-5V28q-5-7-4-14",
  globe: "M29 5a21 21 0 0 1 14 37H15A21 21 0 0 1 29 5M12 45h34v7H12zM27 13v7l-6-3-2 3 6 4-6 4 2 3 6-3v7h4v-7l6 3 2-3-6-4 6-4-2-3-6 3v-7z",
  cracker: "M22 24h14v26H22zM29 4l2 8 7-5-3 8 9 1-8 4H22l-8-4 9-1-3-8 7 5zM22 32v5l14-3v-5z",
  baton: "M8 41 38 11l9 9-30 30zm8 1 4 4 5-5-4-4zM47 5l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM9 13l2 4 4 2-4 2-2 4-2-4-4-2 4-2z",
  cross: "M10 6l19 18L48 6l4 4-18 19 18 19-4 4-19-18-19 18-4-4 18-19L6 10zM29 3l2 6-2 3-2-3z",
  tooth: "M14 8q8-4 15 1 7-5 15-1 8 5 4 20-3 10-6 24-6 2-8-14-1-6-5-6t-5 6q-2 16-8 14-3-14-6-24Q6 13 14 8z",
  idol: "M12 8h34v42H12zm6 8v7h8v-7zm14 0v7h8v-7zM18 29v14h22V29zm4 4h4v6h-4zm10 0h4v6h-4z",
  shard: "M29 5l8 20-8 28-8-28zM9 14l9 10-3 12zM49 14l-3 22-6-12z",
  wanted: "M10 5h38v48H10zm6 6v5h26v-5zm13 9a9 9 0 0 0-6 16v5h12v-5a9 9 0 0 0-6-16m-4 8a2 2 0 1 1-1 0zm9 0a2 2 0 1 1-1 0zM16 45v3h26v-3z",
  hoop: "M29 5a21 21 0 1 0 1 0zm0 7a14 14 0 1 1-1 0zM26 46h6v8h-6zM29 17l2 6 6 0-5 4 2 6-5-4-5 4 2-6-5-4 6 0z",
  round: "M29 13a16 16 0 1 0 1 0zm0 6a10 10 0 1 1-1 0zM2 29l9-8v16zM56 29l-9-8v16z",
  perp: "M29 5a24 24 0 0 1 24 24h-7a17 17 0 0 0-17-17v7L17 9 29-1zM29 53A24 24 0 0 1 5 29h7a17 17 0 0 0 17 17v-7l12 10-12 10z",
  coat: "M17 6h24l9 12-7 5v29H15V23l-7-5zm12 14-6-6-2 8 8 24 8-24-2-8z",
  flip: "M29 4l12 16H32v18h9L29 54 17 38h9V20h-9zM6 27h14v4H6zm32 0h14v4H38z",
  hour: "M13 5h32v6h-3q0 12-9 18 9 6 9 18h3v6H13v-6h3q0-12 9-18-9-6-9-18h-3zm9 6q1 9 7 13 6-4 7-13zM5 27h10v4H5zm38 0h10v4H43z",
  stone: "M14 50V24a15 16 0 0 1 30 0v26zM8 50h42v4H8zM22 22a3 4 0 1 0 1 0zm13 0a3 4 0 1 0 1 0zM22 35h14v4H22z",
};

/* ---------- Helpers ---------- */
const rsS = () => (run.rs ??= {}), // what relics remember, saved with the run
  rsM = (m) => best() * ovr() * m,
  rsCan = (tag, n) => {
    const c = (cs.rsc ??= {});
    const ok = (c[tag] = (c[tag] || 0) + 1) <= n;
    if (ok) rsDid++;
    return ok;
  },
  rsLive = () => foes.filter((e) => !e.dead),
  rsSoft = (e) => !e.dead && !e.gp && e.k != "boss" && e.k != "image" && e.k != "thief",
  // the ones that reach you soonest
  rsNext = (n) => rsLive().sort((a, b) => a.n - b.n || b.y - a.y).slice(0, n),
  rsMoves = (o) => !!(o.t == "wall" && !o.gone && (o.slide || o.rise || o.spin || o.trk)),
  rsHit = (e, d, c = "#ffe9a8") => e && !e.dead && (rsDid++, hurt(e, d, { area: 1, c })),
  rsBeam = (x, y, x2, y2, c, w = 5) => beams.length < 40 && beams.push({ p: [x, y, x2, y2], l: 0.25, m: 0.25, w, c }),
  RSL = {}, // event: [[key, function, relic or null]]
  RSETS = {},
  RSOF = {}, // relic: its set
  RSTOP = []; // the ones that change a rule
const rsTooth = () => Math.max(10, 25 - 5 * flat("z_tooth")); // health lost for one skill point
let rsDid = 0, // counts everything relics do
  rsHave = {}, // complete sets
  rsAwake = {}, // relics whose second ability is awake
  rsV = []; // things on their way: { k, x, y, x2, y2, t, l, c }
const rsFly = (k, x, y, x2, y2, l, c) => (rsDid++, rsV.length < 50 && rsV.push({ k, x, y, x2, y2, t: T, l, c }));
// what copies add is said to those who hold one, so a new card stays short: r.t leaves that sentence out, r.cp has it
function relCut(r) {
  if (Object.getOwnPropertyDescriptor(r, "cp")) return;
  const t = r.t,
    cut = /\. ((?:Copies|A copy|A second copy|Extra copies|With a copy)\b.*)$/;
  r.t = (v) => t(v).replace(cut, "");
  Object.defineProperty(r, "cp", { get: () => cut.exec(t(r.m ?? 1))?.[1] || "" });
}
function rsRelic(k, o) {
  if (o.rq != null) o.m ??= 1;
  relCut(o);
  RELICS["z_" + k] = o;
  if (o.top) RSTOP.push("z_" + k);
}
function rsSet(k, o) {
  RSETS[k] = o;
  for (const q of o.k) RSOF[q] = k;
}
const rsN = (s) => RSETS[s].k.filter((k) => run.rel[k]).length;
// called whenever the relics you hold change
function rsIndex() {
  for (const k in RSL) delete RSL[k];
  rsHave = {};
  rsAwake = {};
  const S0 = rsS(),
    add = (k, on, r, aw) => {
      for (const e in on) (RSL[e] ??= []).push([k, on[e], r, aw]);
    };
  for (const k in run.rel) {
    const r = RELICS[k];
    if (r?.on) add(k, r.on, k);
    if (!r?.aw || !awake(k)) continue;
    rsAwake[k] = 1;
    add(k, r.aw.on, k, 1);
    if ((S0.aw ??= []).includes(k)) continue;
    S0.aw.push(k);
    (S0.showA ??= []).push(k);
    r.aw.wake?.(rsO(k));
  }
  if (S0.aw) S0.aw = S0.aw.filter((k) => rsAwake[k]);
  S0.done ??= [];
  for (const s in RSETS)
    if (rsN(s) == 3) {
      rsHave[s] = 1;
      add(s, RSETS[s].on, null);
      if (S0.done.includes(s)) continue;
      S0.done.push(s);
      (S0.show ??= []).push(s);
      (S.sets ??= {})[s] = 1;
    }
}
// the second ability of a relic, called from where the relic does its work
const awGo = (k, ...a) => void (rsAwake[k] && (lit(k), RELICS[k].aw.go?.(rsO(k), ...a)));
const rsO = (k) => (k ? { v: rv(k), n: flat(k) } : {});
// runs one function of a relic. If it is a second ability and something came of it, its icon lights up for a moment (ui.js)
const rsSig = () => rsDid + lates.length + beams.length + zaps.length + boomQ.length + shots.length + run.hp + run.charge,
  rsRun = ([k, f, r, aw], ...a) => {
    if (!aw) return call(k, f, rsO(r), ...a);
    const n = rsSig(),
      v = call(k, f, rsO(r), ...a);
    if (rsSig() != n) lit(k);
    return v;
  };
function rsOn(ev, ...a) {
  const L = RSL[ev];
  if (L && run) for (const q of [...L]) rsRun(q, ...a);
}
const rsExit = (s, why) => !s.sub && (RSL.exit || []).some((q) => rsRun(q, s, why)),
  rsCond = (e, o) =>
    (RSL.cond || []).reduce((b, [k, f, r, aw]) => {
      const v = call(k, f, rsO(r), e, o) || 0;
      if (v && aw) lit(k);
      return b + v;
    }, 0),
  rsTake = (e, q) => (RSL.take || []).reduce((q, z) => (q > 0 ? (rsRun(z, e, q) ?? q) : q), q),
  rsLine = (L) =>
    (RSL.line || []).reduce((L, z) => {
      const M = rsRun(z, L);
      if (M && M != L && z[3]) lit(z[0]);
      return M || L;
    }, L),
  rsWrap = () => rel("z_round") > 0 && !tw("squeeze");
ON.kill.push((e, o) => rsOn("kill", e, o || {}));
ON.clear.push(() => rsOn("clear"));
ON.stage.push(() => rsOn("stage", Math.max(1, Math.round(LEN))));

// with two of a set in hand, the third turns up more often. ok(k): it may be offered now. Returns a relic or nothing
function rsOffer(ok) {
  const third = Object.keys(RSETS).flatMap((s) => (rsN(s) == 2 ? RSETS[s].k.filter((k) => !run.rel[k] && ok(k)) : []));
  return third.length && R() < 0.1 ? any(third) : null;
}

/* ---------- Pieces that relics put on a board ---------- */
// make: () => a piece. y0, y1: which part of the board
function rsPlace(make, y0 = 0.12, y1 = 0.82) {
  for (let i = 0; i < 60; i++) {
    const q = { pop: 0.3, ...make() };
    q.y = Y(rr(y0, y1));
    if (q.t == "portal") {
      q.y = Y(rr(0.55, 0.85));
      q.y2 = Y(rr(0.12, 0.4));
    }
    Object.assign(q, { id: 6000 + ((R() * 1e6) | 0), x0: q.x, y0: q.y, x20: q.x2, y20: q.y2 });
    if (stg().boss && feet(q).some((c) => c[1] - c[2] < FT + 134)) continue;
    if (!inside(q) || objs.some((o) => !o.gone && clash((feet(o), o), q, 4))) continue;
    if (run.foes.some((f) => feet(q).some((c) => hyp(c[0] - (f.tx ?? -99), c[1] - (f.ty ?? -99)) < c[2] + f.r + 3))) continue;
    objs.push(q);
    return q;
  }
}
const RSP = {
  portal: () => ({ t: "portal", x: rr(50, 170), x2: rr(220, 340), c: 1 }),
  gate: () => ({ t: "gate", x: rr(120, 270), l: 74, slide: 45, v: rr(0.9, 1.4) }),
  move: () => ({ t: "wall", x: 195, a: 0, l: 72, slide: 90, v: rr(0.8, 1.2) }),
  bump: () => ({ t: "bump", x: rr(50, 340), r: 16 }),
  keg: () => ({ t: "keg", x: rr(40, 350), r: 15 }),
  rune: () => ({ t: "rune", x: rr(80, 310) }),
  well: () => ({ t: "well", x: rr(120, 270), r: 105, f: 900 }),
  flail: () => ({ t: "flail", x: rr(110, 280), R: 58, a: 1.57, br: 17 }),
};
// a relic about portals is no use on a board without one
const rsNeed = (t) => objs.some((o) => !o.gone && (t == "move" ? rsMoves(o) : o.t == t)) || rsPlace(RSP[t]);
// before you aim. A resumed run comes through here twice, so the changes are made only once per cast
function rsRound(resumed) {
  const s = rsS();
  const now = run.casts + " " + D();
  if (s.rd !== now) {
    s.rd = now;
    objs = objs.filter((o) => !o.rst && !(o.rcl && --o.rcl < 1)); // rcl: a portal of relics5.js, for that many casts
    for (const o of objs)
      if (o.rsx) {
        delete o.hp;
        delete o.rsx;
      }
    rsOn("round");
  }
  if (s.px != null && !tw("drift") && !tw("squeeze")) PX = rel("z_broom") ? s.px : GX;
  rsV = [];
  rcRound();
  if (!resumed) rsShow();
}

/* ---------- Attacks they share ---------- */
function rsComet(x, y, m, r, c = "#ffd9a0", t = 0.5) {
  rsFly("comet", x + 130, y - 300, x, y, t, c);
  sfx("meteor", { x });
  soon(t, () => boom(x, y, r, rsM(m), null, 1));
}
function rsSparks(x, y, n, m) {
  for (let i = 0; i < n; i++) {
    const z = shot(lead(), R() * TAU, rsM(m), { x, y, sub: "spark", max: 1, pc: 0 }),
      e = z && nearest(x, y, null, 600);
    if (e) turnTo(z, e);
  }
}
// enemies that will not step closer after this cast
const rsHold = (e) => {
  if (!rsSoft(e) || e.rsh == run.casts) return 0;
  e.rsh = run.casts;
  rsDid++;
  ring(e.x, e.y, e.r * 1.7, "#ffe9a8");
  say("held", e.x, e.y - e.r - 10, "#ffe9a8", 15);
  return 1;
};
// one cast further away, dropped at a new spot
function rsBack(e) {
  if (!rsSoft(e) || e.kd || e.go != null) return 0;
  e.kd = 1;
  e.n++;
  rsDid++;
  puff(e.x, e.y, "#c79bff", 8, 130);
  place(e, Math.min(e.n, turns()));
  return 1;
}

/* ---------- The relics ---------- */
{
  const Z = rsRelic,
    cap = Math.min,
    fl = Math.floor;
  // obstacles
  Z("fuse", {
    n: "Short fuse", i: RSI.fuse, c: "#a3472a",
    t: (v) => `Every board gets a barrel. Barrels blow up a second time for ${DM(v * 0.9)}`,
    on: {
      stage: () => rsPlace(RSP.keg),
      any(o, s, b) {
        if (b.t != "keg" || !rsCan("fuse", 5)) return;
        const { x, y } = b.o;
        ring(x, y, 60, "#ffb35c");
        soon(0.4, () => boom(x, y, 86, rsM(o.v * 0.9), null, 1));
      },
    },
  });
  Z("moss", {
    n: "Thorny moss", i: RSI.thorn, c: "#4c7a2b",
    t: (v) => `The first 4 times you hit a wall each cast, it shoots a thorn at the closest enemy for ${DM(v * 0.35)}`,
    on: {
      bounce(o, s, b) {
        const e = (b.t == "wall" || b.t == "edge") && nearest(b.x, b.y, null, 460);
        if (!e || !rsCan("moss", 4)) return;
        rsBeam(b.x, b.y, e.x, e.y, "#a6ef5d", 3);
        rsHit(e, rsM(o.v * 0.35), "#a6ef5d");
      },
    },
  });
  Z("crack", {
    n: "Loose brick", i: RSI.brick, c: "#8a4a2a",
    t: (v) => `The first wall you hit each cast breaks into 4 shards of ${DM(v * 0.25)}. It is back for the next cast`,
    on: {
      bounce(o, s, b) {
        const q = b.o;
        if (b.t != "wall" || !q || q.hp != null || q.tick || q.trk || !rsCan("crack", rsAwake.z_crack ? 2 : 1)) return;
        if (cs.rsc.crack > 1) lit("z_crack");
        q.hp = 0;
        q.rsx = 1;
        puff(q.x, q.y, "#d9cbb8", 22, 220);
        sfx("ice", { x: q.x });
        shake = 5;
        rsSparks(q.x, q.y, 4, o.v * 0.25);
      },
    },
  });
  Z("well", {
    n: "Black marble", i: RSI.well, c: "#4b3a8a",
    t: (v) => `Every board gets a gravity well. After each cast, wells crush up to 6 enemies near them for ${DM(v * 0.6)}`,
    on: {
      stage: () => rsPlace(RSP.well, 0.2, 0.7),
      end(o) {
        for (const q of objs)
          if (q.t == "well")
            for (const e of within(q.x, q.y, q.r))
              if (rsCan("well", 6)) {
                rsBeam(q.x, q.y, e.x, e.y, "#8f6bff", 3);
                rsHit(e, rsM(o.v * 0.6), "#b79bff");
              }
      },
    },
  });
  Z("cap", {
    n: "Toadstool spores", i: RSI.cap, c: "#b0452f", flat: 1, mq: 1, cap: 4,
    t: () => "The first kill of a cast grows a bumper on the spot. A board holds 1 of them, plus 1 per copy",
    on: {
      kill(o, e) {
        if (e.k == "boss" || objs.filter((q) => q.rsb).length > o.n || !rsCan("cap", 1)) return;
        const { x, y } = e;
        soon(0.3, () => {
          if (blocked(x, y, 13)) return;
          objs.push({ t: "bump", x, y, x0: x, y0: y, r: 13, rsb: 1, pop: 0.3, id: 6000 + ((R() * 1e6) | 0) });
          puff(x, y, "#ff9f6b", 10, 140);
          sfx("wet", { x });
        });
      },
    },
  });
  Z("net", {
    n: "Safety net", i: RSI.net, c: "#1f7f6a", flat: 1, cap: 5,
    t: () => "A net in front of you throws back the first spell that falls past, each cast. Copies hold 1 more",
    on: {
      round(o) {
        objs = objs.filter((q) => !q.rsn);
        const q = { t: "veil", x: W / 2, y: K - 52, x0: W / 2, y0: K - 52, l: XR - XL - 12, net: 1, rsn: o.n, id: 5999 };
        feet(q);
        objs.push(q);
      },
      any(o, s, b) {
        if (!b.o?.rsn || --b.o.rsn > 0) return;
        puff(s.x, s.y, "#8dffb0", 14, 200);
        objs = objs.filter((q) => q != b.o);
      },
    },
  });
  // portals and gates
  Z("static", {
    n: "Static door", i: RSI.door, c: "#5a48b8",
    t: (v) => `Every board has portals. The first 4 trips of a cast strike 2 enemies near the exit for ${DM(v)}`,
    on: {
      stage: () => rsNeed("portal"),
      used: (o, s, k) => k == "portal" && rsCan("static", 4) && bolt(s.x, s.y, 2, rsM(o.v), 260),
    },
  });
  Z("jaw", {
    n: "Hungry portal", i: RSI.jaw, c: "#7a3fa8", flat: 1, mq: 1, cap: 3,
    t: () => "Every board has portals. Each cast, the first trip swallows the closest enemy and drops it 1 cast further away. Copies swallow 1 more",
    on: {
      stage: () => rsNeed("portal"),
      used(o, s, k) {
        const e = k == "portal" && rsLive().filter((e) => rsSoft(e) && !e.kd && hyp(e.x - s.x, e.y - s.y) < 260).sort((a, b) => hyp(a.x - s.x, a.y - s.y) - hyp(b.x - s.x, b.y - s.y))[0];
        if (!e || !rsCan("jaw", o.n)) return;
        const x = e.x, y = e.y;
        rsFly("swallow", x, y, s.x, s.y, 0.35, "#c79bff");
        rsBack(e);
        e.x = e.tx;
        e.y = e.ty;
        ring(e.x, e.y, 40, "#c79bff");
        say("swallowed", x, y - 20, "#d6b8ff", 17, 0.8);
        awGo("z_jaw", e);
      },
    },
  });
  Z("hoop", {
    n: "Ringmaster's hoop", i: RSI.hoop, c: "#1b8f86",
    t: (v) => `Every board has a gate. The first 3 spells through one each cast release 2 homing sparks of ${DM(v * 0.4)}`,
    on: {
      stage: () => rsNeed("gate"),
      used: (o, s, k) => k == "gate" && rsCan("hoop", 3) && rsSparks(s.x, s.y, 2, o.v * 0.4),
    },
  });
  // moving pieces
  Z("ball", {
    n: "Pocket pendulum", i: RSI.ball, c: "#4b6079", flat: 1, mq: 1, cap: 2,
    t: () => "Every board gets an iron ball on a chain, 1 per copy. Iron balls start every cast swinging",
    on: {
      stage(o) {
        for (let i = 0; i < Math.min(3, o.n); i++) rsPlace(RSP.flail, 0.2, 0.75);
      },
      cast() {
        for (const q of objs) if (q.t == "flail") q.av = q.id % 2 ? 6 : -6;
      },
    },
  });
  Z("train", {
    n: "Toy train", i: RSI.train, c: "#a01f3a",
    t: (v) => `With every cast a toy train crosses the busiest row and runs over up to 6 enemies for ${DM(v * 0.3)}`,
    on: {
      cast(o) {
        let b = null;
        for (const e of rsLive()) {
          const L = foes.filter((f) => !f.dead && Math.abs(f.y - e.y) < 24 + f.r);
          if (!b || L.length > b.length) ((b = L), (b.y = e.y));
        }
        if (!b) return;
        rsFly("train", -40, b.y, W + 40, b.y, 1.1, "#d9434f");
        for (const e of b.slice(0, 6)) soon(0.15 + (e.x / W) * 0.9, () => rsHit(e, rsM(o.v * 0.3), "#ffd9c2"));
        awGo("z_train", b.slice(0, 6), b.y);
      },
    },
  });
  Z("oil", {
    n: "Axle grease", i: RSI.oil, c: "#8a7414",
    t: (v) => `Every board has a moving platform. The first 3 spells to hit one each cast split off a copy at ${P(cap(0.5, 0.2 + v * 0.05))} damage`,
    on: {
      stage: () => rsNeed("move"),
      bounce(o, s, b) {
        if (!b.o || !rsMoves(b.o) || !rsCan("oil", 3)) return;
        b.o.pop = 0.3;
        ring(s.x, s.y, 30, "#ffe07a");
        twin(s, Math.atan2(s.vy, s.vx) + any([-0.35, 0.35]), cap(0.5, 0.2 + o.v * 0.05));
      },
    },
  });
  // bounces
  Z("skip", {
    n: "Skipping stone", i: RSI.skip, c: "#2f7fb0",
    t: (v) => `Every 4th bounce of a spell is free and makes a splash of ${DM(v * 0.35)}, up to 6 splashes per cast`,
    on: {
      bounce(o, s) {
        if (s.b % 4 || !rsCan("skip", 6)) return;
        s.max++;
        ring(s.x, s.y, 70, "#7fdcff", 1);
        for (const e of within(s.x, s.y, 62)) rsHit(e, rsM(o.v * 0.35), "#bfefff");
      },
    },
  });
  Z("horn", {
    n: "Echo chamber", i: RSI.horn, c: "#4b5f8f",
    t: (v) => `Bounce 15 times in one cast and the sound hits every enemy for ${DM(v * 0.15)}`,
    on: {
      bounce(o) {
        if ((cs.horn = (cs.horn || 0) + 1) != 15) return;
        say("Echo", W / 2, cam + H * 0.36, "#a9bcff", 28, 0.9);
        fxWave(W / 2, K - 40, 300, "#a9bcff");
        sfx("wind");
        for (const e of rsLive()) rsHit(e, rsM(o.v * 0.15), "#a9bcff");
      },
    },
  });
  Z("web", {
    n: "Spider silk", i: RSI.web, c: "#6b6455",
    t: (v) => `Your first shot spins a thread between its first two bounces. Enemies that step over it take ${DM(v * 0.9)}`,
    on: {
      bounce(o, s) {
        if (s != cs.lead) return;
        const p = (cs.web ??= []);
        if (p.length < 4) p.push(s.x, s.y);
      },
      walk(o) {
        const p = cs.web;
        if (p?.length != 4) return;
        for (const e of rsLive()) {
          const g_ = e.go != null;
          if (segs(e.x, e.y, g_ ? GX : e.tx, g_ ? K : e.ty, ...p) < e.r) rsHit(e, rsM(o.v * 0.9), "#ffffff");
        }
      },
    },
  });
  // the last cast, and casts you did not need
  Z("wish", {
    n: "Wishing star", i: RSI.comet, c: "#4a4fa8",
    t: (v) => `The last cast of a stage calls a comet onto the healthiest enemy for ${DM(v * 2.4)}`,
    on: {
      cast(o) {
        const e = run.r == casts() - 1 && rsLive().sort((a, b) => b.hp - a.hp)[0];
        if (e) soon(0.4, () => rsComet(e.x, e.y, o.v * 2.4, 66, "#ffe9a8"));
      },
    },
  });
  Z("cock", {
    n: "Early bird", i: RSI.cock, c: "#c9731a",
    t: (v) => `Clear a board with a cast to spare and the next one opens with 3 comets of ${DM(v * 1.2)}`,
    on: {
      clear: () => run.r < casts() && (rsS().cock = 1),
      cast(o) {
        if (!rsS().cock) return;
        rsS().cock = 0;
        shuffle(rsLive()).slice(0, 3).forEach((e, i) => soon(0.2 + i * 0.2, () => rsComet(e.x, e.y, o.v * 1.2, 56, "#ffb35c")));
      },
    },
  });
  // low health and being hurt
  Z("bat", {
    n: "Belfry bats", i: RSI.bat, c: "#5c1026",
    t: (v) => `Under half health, every cast sends out 2 bats that bite for ${DM(v * 1.4)} and bring back 1 health each`,
    on: {
      cast(o) {
        if (run.hp >= maxHp() * 0.5) {
          if (!rsAwake.z_bat) return;
          lit("z_bat");
        }
        rsNext(2).forEach((e, i) => {
          rsFly("bat", PX, K, e.x, e.y, 1, "#ff6b7f");
          soon(0.5 + i * 0.05, () => {
            rsHit(e, rsM(o.v * 1.4), "#ff6b7f");
            heal(1);
          });
        });
      },
    },
  });
  Z("doll", {
    n: "Porcelain twin", i: RSI.doll, c: "#8a6a9c", flat: 1, mq: 1, cap: 4,
    t: () => "Takes one hit for you, then lies broken for 9 casts. Copies mend it 1 cast sooner",
    syn: () => (rsS().doll > run.casts ? `Broken now, mended in ${S_(rsS().doll - run.casts, "cast")}` : ""),
    on: {
      take(o) {
        if (rsS().doll > run.casts) return;
        rsS().doll = run.casts + Math.max(4, 10 - o.n);
        puff(GX - 50, K + 30, "#f3ecff", 24, 220);
        say("The twin breaks", GX, K - 46, "#e6d8ff", 22, 1);
        sfx("crystal");
        awGo("z_doll");
        return 0;
      },
    },
  });
  Z("scared", {
    n: "Scaredy cat", i: RSI.scared, c: "#4b3a63", flat: 1, mq: 1, cap: 4,
    t: () => "When you are hurt, the enemy next in line jumps 1 cast back, once per cast. Copies scare 1 more",
    on: {
      take(o) {
        if (!rsCan("scared", 1)) return;
        const L = rsLive().filter((e) => rsSoft(e) && e.go == null && e.n < 3).sort((a, b) => a.n - b.n || b.y - a.y);
        for (const e of L.slice(0, o.n)) if (rsBack(e)) (say("eek", e.x, e.y - e.r - 10, "#ffe9a8", 17, 0.8), awGo("z_scared", e));
      },
    },
  });
  Z("slip", {
    n: "Glass slipper", i: RSI.shoe, c: "#5a7d99",
    t: (v) => `+${P(v * 0.15)} damage until you have been hurt 4 times. Then it breaks. A new copy mends it`,
    take: () => (rsS().slip = 4),
    syn: () => (rel("z_slip") ? (rsS().slip ? `Now cracked ${4 - rsS().slip} of 4 times` : "Mends your broken slipper") : ""),
    on: {
      take() {
        const s = rsS();
        if (!s.slip) return;
        say(--s.slip ? "crack" : "The slipper breaks", GX + 50, K - 20, "#dff6ff", s.slip ? 17 : 22, 1);
        sfx("crystal");
      },
      cond: (o) => (rsS().slip ? o.v * 0.15 : 0),
    },
  });
  // the wizard's power
  Z("leak", {
    n: "Leaky battery", i: RSI.leak, c: "#c98a00",
    t: (v) => `While your power is ready but unused, every cast shocks 3 enemies for ${DM(v * 0.45)}`,
    on: {
      cast(o) {
        if (run.charge < 100 || over_ || run.bs) return;
        for (const e of shuffle(rsLive()).slice(0, 3)) {
          zaps.push({ p: [34, K + 40, e.x, e.y], l: 0.25, c: "#ffd45e" });
          rsHit(e, rsM(o.v * 0.45), "#ffd45e");
        }
        sfx("lightning");
      },
    },
  });
  Z("jar", {
    n: "Storm in a jar", i: RSI.jar, c: "#7348b8",
    t: (v) => `A cast with your power also lets out a storm: 6 strikes of ${DM(v * 1.05)}`,
    on: {
      cast(o) {
        if (!over_) return;
        for (let i = 0; i < 6; i++)
          soon(0.3 + i * 0.16, () => {
            const e = any(rsLive());
            if (!e) return;
            zaps.push({ p: [e.x + rr(-30, 30), cam, e.x, e.y], l: 0.25 });
            rsHit(e, rsM(o.v * 0.35), "#dcc2ff");
            sfx("lightning", { x: e.x });
          });
      },
    },
  });
  Z("blown", {
    n: "Blown fuse", i: RSI.blown, c: "#8a3a1c", mq: 1, cap: 4,
    t: (v) => `Your power charges ${P(cap(1, v * 0.2))} faster, but every use costs 8 health per copy`,
    on: {
      cast() {
        if (!over_) return;
        const q = Math.min(run.hp - 1, 8 * rel("z_blown"));
        if (q > 0) ((run.hp -= q), say("-" + Math.round(q), GX - 40, K - 24, "#ff6b7f", 19, 0.9));
      },
    },
  });
  mod("chg", () => 1 + cap(1, rv("z_blown") * 0.2));
  // where the wizard stands
  Z("broom", {
    n: "Restless broom", i: RSI.broom, c: "#7a5230",
    t: (v) => `You float to a new spot before every cast: left, middle or right. From the side you deal +${P(v * 0.14)} damage`,
    on: {
      round() {
        const s = rsS();
        s.px = any([138, 195, 250].filter((x) => x != (s.px ?? 195)));
      },
      cond: (o) => (Math.abs(PX - GX) > 40 ? o.v * 0.14 : 0),
    },
  });
  Z("shadow", {
    n: "Second shadow", i: RSI.twowiz, c: "#3a2c55", mq: 1,
    t: (v) => `Your shadow stands beside you and fires your first 3 shots too, at ${P(cap(0.9, v * 0.25))} damage`,
    on: {
      line(o, L) {
        if (!L.length) return;
        rsShade(L.slice(0, 3), cap(0.9, o.v * 0.25), 0.15);
      },
    },
  });
  // the numbers on enemies
  Z("alarm", {
    n: "Alarm clock", i: RSI.alarm, c: "#c23a4b",
    t: (v) => `Every cast starts with a ring that hits enemies showing a 1 for ${DM(v * 0.6)}, up to 5 of them`,
    on: {
      cast(o) {
        const L = rsLive().filter((e) => e.n <= 1).slice(0, 5);
        if (L.length) sfx("gate");
        for (const e of L) {
          ring(e.x, e.y, 44, "#ff6b7f", 1);
          rsHit(e, rsM(o.v * 0.6), "#ff9aa8");
        }
      },
    },
  });
  Z("watch", {
    n: "Stopped watch", i: RSI.watch, c: "#a8661a", flat: 1, mq: 2, cap: 2,
    t: () => "The first enemy you hit each cast does not step closer after it. Copies hold 1 more",
    on: { hit: (o, s, e) => rsSoft(e) && e.rsh != run.casts && rsCan("watch", o.n) && rsHold(e) },
  });
  Z("razor", {
    n: "Close shave", i: RSI.razor, c: "#93324f",
    t: (v) => `Enemies that die with a 1 on them blow up for ${DM(v * 0.9)}, up to 4 per cast`,
    on: { kill: (o, e) => e.n <= 1 && e.k != "image" && rsCan("razor", 4) && boom(e.x, e.y, 74, rsM(o.v * 0.9), null) },
  });
  // they change over a run
  Z("candle", {
    n: "Candle stub", i: RSI.candle, c: "#8a7414",
    t: (v) => `+${P(v * 0.16)} damage while it burns: 12 casts. A new copy lights it again`,
    take: () => (rsS().wax = 12),
    syn: () => (rel("z_candle") ? (rsS().wax ? `${S_(rsS().wax, "cast")} left on yours` : "Yours has burned out") : ""),
    on: {
      cond: (o) => (rsS().wax ? o.v * 0.16 : 0),
      end() {
        const s = rsS();
        if (s.wax && !--s.wax) say("The candle goes out", GX, K - 60, "#cfc4e2", 20, 1.2);
      },
    },
  });
  Z("egg", {
    n: "Speckled egg", i: RSI.egg, c: "#4c7a2b",
    t: (v) => `Hatches after 12 casts. The drake then spits a fireball at the thickest crowd every cast for ${DM(v * 1.1)}`,
    syn: () => (rel("z_egg") ? (rsS().egg < 12 ? `Yours hatches in ${S_(12 - (rsS().egg || 0), "cast")}` : "Your drake is awake") : ""),
    on: {
      end() {
        const s = rsS();
        if ((s.egg = (s.egg || 0) + 1) != 12) return;
        say("It hatched", GX, K - 70, "#a6ef5d", 28, 1.4);
        puff(GX + 52, K + 34, "#a6ef5d", 26, 220);
        sfx("phoenix");
      },
      cast(o) {
        const c = rsS().egg >= 12 && crowd(64);
        if (!c) return;
        rsFly("fire", GX + 52, K + 20, c.x, c.y, 0.45, "#ff9a3c");
        soon(0.45, () => boom(c.x, c.y, 58, rsM(o.v * 1.1), null));
      },
    },
  });
  Z("bean", {
    n: "Magic bean", i: RSI.bean, c: "#3f8a3a",
    t: (v) => `A vine climbs higher with every stage you clear. Each cast it whips 1 enemy for ${DM(v * 0.6)}, later up to 5`,
    syn: () => (rel("z_bean") ? `Yours whips ${Math.min(5, 1 + ((rsS().bean || 0) >> 1))} now` : ""),
    on: {
      clear: () => (rsS().bean = (rsS().bean || 0) + 1),
      cast(o) {
        for (const e of rsNext(Math.min(5, 1 + ((rsS().bean || 0) >> 1)))) {
          rsBeam(XR - 6, Math.max(e.y, rsVineY()), e.x, e.y, "#8dffb0", 4);
          rsHit(e, rsM(o.v * 0.6), "#a6ef5d");
        }
      },
    },
  });
  Z("pig", {
    n: "Clay piggy", i: RSI.pig, c: "#b83a6a", now: 1,
    t: () => "Breaks after 4 cleared stages and leaves a chest that is Rare or better",
    take: () => (rsS().pig ??= []).push(4),
    syn: () => (rsS().pig?.length ? `Your next one breaks in ${S_(Math.min(...rsS().pig), "stage")}` : ""),
    on: {
      clear() {
        const s = rsS();
        s.pig = (s.pig || []).map((q) => q - 1);
        for (const q of s.pig) if (q <= 0) chest(1, { x: GX - 60, y: K - 60 });
        s.pig = s.pig.filter((q) => q > 0);
      },
    },
  });
  Z("vane", {
    n: "Weathervane", i: RSI.vane, c: "#3c6aa8",
    t: (v) => `Points left or right, and turns after every cast. Enemies on that side take +${P(v * 0.2)} damage`,
    on: { cond: (o, e) => ((e.x > W / 2) == rsVane() ? o.v * 0.2 : 0) },
  });
  Z("globe", {
    n: "Snow globe", i: RSI.globe, c: "#2f7fb0", flat: 1, cap: 5,
    t: () => "Every 4th cast shakes it and freezes the enemy next in line. Copies freeze 1 more",
    syn: () => (rel("z_globe") ? `Shakes in ${S_(4 - (run.casts % 4), "cast")}` : ""),
    on: {
      cast(o) {
        if (run.casts % 4) return;
        say("Snow", GX, K - 80, "#dff6ff", 24, 0.9);
        for (const e of rsNext(foes.length).filter(rsSoft).slice(0, o.n)) freeze(e);
      },
    },
  });
  // the tricks of your spells
  Z("cracker", {
    n: "Firecracker string", i: RSI.cracker, c: "#c4522a",
    need: () => slots().some((k) => Object.keys(SPELLS[k].things || {}).length),
    t: (v) => `Whatever your spells left on the board goes off after the cast for ${DM(v * 1.1)}, up to 5 of them`,
    syn: () => "Works with " + slots().filter((k) => Object.keys(SPELLS[k].things || {}).length).map((k) => SPELLS[k].n).slice(0, 2).join(" and "),
    on: {
      end(o) {
        shuffle(things.filter((t) => !t.off)).slice(0, 5).forEach((t, i) => {
          const { x, y } = t;
          soon(0.05 + i * 0.07, () => (boom(x, y, 52, rsM(o.v * 1.1), null), i || awGo("z_cracker", x, y)));
        });
      },
    },
  });
  Z("baton", {
    n: "Relay baton", i: RSI.baton, c: "#1b8f86",
    t: (v) => `The first spell of a cast to finish hands its light to another in flight: +${P(cap(3, v * 0.4))} damage`,
    on: {
      exit(o, s) {
        const q = shots.filter((q) => q != s && !q.dead && !q.sub).sort((a, b) => b.d - a.d)[0];
        if (!q || !rsCan("baton", 1)) return;
        rsBeam(s.x, Math.min(s.y, K), q.x, q.y, "#5ff5e0", 5);
        ring(q.x, q.y, 34, "#5ff5e0");
        pump(q, 1 + cap(3, o.v * 0.4));
        awGo("z_baton", q);
      },
    },
  });
  Z("cross", {
    n: "Crossed wands", i: RSI.cross, c: "#7348b8",
    need: () => slots().length > 1,
    t: (v) => `An enemy hit by 2 different spells in one cast takes another ${DM(v * 1.1)}, up to 5 enemies per cast`,
    on: {
      hit(o, s, e) {
        const c = (cs.cross ??= {}),
          k = c[e.id];
        if (!k) c[e.id] = s.k;
        else if (k != s.k && k != 1 && !e.dead && rsCan("cross", 5)) {
          c[e.id] = 1;
          rsBeam(e.x - 26, e.y - 26, e.x + 26, e.y + 26, COL[k], 4);
          rsBeam(e.x + 26, e.y - 26, e.x - 26, e.y + 26, COL[s.k], 4);
          rsHit(e, rsM(o.v * 1.1), "#ffd45e");
          awGo("z_cross", e);
        }
      },
    },
  });
  // a real price
  Z("tooth", {
    n: "Tooth fairy", i: RSI.tooth, c: "#8a5a1c", flat: 1, cap: 3,
    t: () => "For every 20 health that enemies take from you, you find 1 skill point, up to 3 per stage. Copies make it 5 health less",
    syn: () => (rel("z_tooth") ? `${Math.ceil(rsTooth() - (rsS().tth || 0))} health to go` : ""),
    on: {
      lost(o, e, q) {
        const s = rsS();
        if (s.ttd !== D()) ((s.ttd = D()), (s.ttn = 0));
        s.tth = (s.tth || 0) + q;
        while (s.tth >= rsTooth()) {
          s.tth -= rsTooth();
          if (s.ttn > 2) continue;
          s.ttn++;
          run.pts++;
          rsFly("fire", GX, K - 10, GX, K - 90, 0.5, "#fff4e8");
          say("+1 skill point", GX, K - 60, "#5ff5e0", 22, 1.2);
          sfx("drop", { x: GX });
          awGo("z_tooth");
        }
      },
    },
  });
  Z("idol", {
    n: "Hungry idol", i: RSI.idol, c: "#6b4f2a", mq: 1,
    t: (v) => `Eats the first shot of every cast. When the cast ends it spits it into the thickest crowd for x${N(1 + v * 1.6)} damage`,
    on: {
      line(o, L) {
        if (L.length < 2) return;
        cs.idol = L[0].d;
        rsFly("swallow", PX, K - 30, GX - 52, K + 30, 0.4, "#ffd45e");
        return L.slice(1);
      },
      end(o) {
        const c = cs.idol && crowd(70);
        if (!c) return;
        const d = cs.idol * (1 + o.v * 1.6);
        cs.idol = 0;
        rsFly("fire", GX - 52, K + 20, c.x, c.y, 0.4, "#ffd45e");
        soon(0.4, () => boom(c.x, c.y, 70, d, null, 1));
        awGo("z_idol", d);
      },
    },
  });
  Z("shard", {
    n: "Brittle wand", i: RSI.shard, c: "#4a9cc4",
    t: (v) => `Spells have 2 fewer bounces. The first 4 to run out each cast burst into 3 homing shards of ${DM(v * 0.35)}`,
    on: { exit: (o, s, why) => void (why == "bounces" && rsCan("shard", 4) && rsSparks(s.x, Math.min(s.y, K - 12), 3, o.v * 0.35)) },
  });
  mod("bnc", () => (rel("z_shard") ? -2 : 0));
  Z("wanted", {
    n: "Wanted poster", i: RSI.wanted, c: "#a8661a", flat: 1, mq: 1, cap: 3,
    t: () => "One enemy of every stage is a crowned elite with 3 times the health. Kill it for 1 skill point. Copies add 1",
    on: {
      round() {
        const s = rsS();
        if (run.r || s.want === D()) return;
        const e = any(run.foes.filter((e) => rsSoft(e) && !e.el && !e.small));
        if (!e) return;
        s.want = D();
        e.el = e.rsw = 1;
        crown(e);
        e.mx *= 3;
        e.hp *= 3;
      },
      kill(o, e) {
        if (!e.rsw) return;
        run.pts += o.n;
        say("Wanted: +" + S_(o.n, "skill point"), cl(e.x, 110, 280), e.y - 30, "#5ff5e0", 22, 1.3);
        sfx("drop", { x: e.x });
      },
    },
  });

  // very rare: these change a rule
  Z("round", {
    n: "Round world", i: RSI.round, c: "#7a3fa8", flat: 1, mq: 3, top: 1, cap: 3,
    t: () => "The side walls are gone: spells leave on one side and come in on the other, 10% stronger. Copies add 5%",
    on: {
      lap(o, s) {
        s.b++;
        if ((s.one.lap = (s.one.lap || 0) + 1) > 6) return;
        pump(s, 1.05 + 0.05 * o.n);
        ring(s.x, s.y, 26, "#c79bff");
      },
    },
  });
  Z("perp", {
    n: "Perpetual motion", i: RSI.perp, c: "#c98a00", flat: 1, mq: 3, top: 1, cap: 3,
    t: () => "Your spells never run out of bounces. Past their usual number, each one costs 44% of their damage instead. Copies soften that",
    on: {
      bounce(o, s) {
        if (s.b < s.max) return;
        const f = 0.5 + 0.06 * Math.min(4, o.n);
        s.m.pp = (s.m.pp || 1) * f;
        if (s.m.pp < 0.06) return;
        s.max = s.b + 1;
        s.d *= f;
        puff(s.x, s.y, "#ffd45e", 3, 90);
      },
    },
  });
  Z("coat", {
    n: "Turncoat's medal", i: RSI.coat, c: "#1f7f6a", mq: 3, top: 1, cap: 3,
    t: (v) => `Every cast, the healthiest enemy fights for you: it does not step closer and strikes 3 others for ${DM(v * 0.3)}`,
    on: {
      cast(o) {
        const L = rsLive().filter(rsSoft).sort((a, b) => b.hp - a.hp).slice(0, rsAwake.z_coat ? 2 : 1);
        if (L.length > 1) lit("z_coat");
        for (const e of L) {
          rsHold(e);
          ring(e.x, e.y, e.r * 2.4, "#5ff5e0", 1);
          rsLive()
            .filter((f) => !L.includes(f))
            .sort((a, b) => hyp(a.x - e.x, a.y - e.y) - hyp(b.x - e.x, b.y - e.y))
            .slice(0, 3)
            .forEach((f, i) => soon(0.3 + i * 0.12, () => (rsBeam(e.x, e.y, f.x, f.y, "#5ff5e0", 5), rsHit(f, rsM(o.v * 0.3), "#5ff5e0"))));
        }
      },
    },
  });
  Z("flip", {
    n: "Upside-down hat", i: RSI.flip, c: "#3569b8", mq: 3, top: 1, cap: 3,
    t: (v) => `Every shot is also fired from the far end of the board, at ${P(cap(0.3, 0.05 + v * 0.015))} damage`,
    on: {
      line(o, L) {
        if (rsAwake.z_flip && run.casts % 3 == 0) lit("z_flip");
        const p = rsAwake.z_flip && run.casts % 3 == 0 ? 0.6 : cap(0.3, 0.05 + o.v * 0.015);
        if (L.length > 24) L = L.filter((q, i) => i % 2 == 0).map((q) => ({ ...q, d: q.d * 2 }));
        return L.flatMap((q) => [q, { ...q, d: q.d * p, far: 1 }]);
      },
    },
  });
  Z("hour", {
    n: "The thirteenth hour", i: RSI.hour, c: "#a01f3a", flat: 1, mq: 3, top: 1, cap: 2,
    t: () => "Every 5th cast, no enemy steps closer. A second copy makes it every 4th",
    syn: () => {
      const n = rel("z_hour") > 1 ? 4 : 5;
      return rel("z_hour") ? `Yours strikes in ${S_(n - (run.casts % n), "cast")}` : "";
    },
    on: {
      march() {
        if (run.casts % (rel("z_hour") > 1 ? 4 : 5)) return;
        say("Time stands still", GX, near0(0.5), "#ffe9a8", 28, 1.2);
        sfx("rewind");
        for (const e of rsLive()) if (rsSoft(e)) e.rsh = run.casts;
      },
    },
  });
  Z("stone", {
    n: "Basilisk eye", i: RSI.stone, c: "#5f6a5a", flat: 1, mq: 3, top: 1, cap: 3,
    t: () => "The first 3 enemies to die each cast turn to stone: bumpers that crumble after 2 hits. Copies add 1 more",
    on: {
      kill(o, e) {
        if (e.k == "boss" || e.k == "image" || !rsCan("stone", 2 + o.n)) return;
        const { x, y } = e;
        soon(0.2, () => {
          if (blocked(x, y, 14)) return;
          objs.push({ t: "bump", x, y, x0: x, y0: y, r: 15, rst: 2, pop: 0.3, id: 6000 + ((R() * 1e6) | 0) });
          puff(x, y, "#c9d2c0", 10, 110);
        });
      },
      any(o, s, b) {
        if (!b.o?.rst || --b.o.rst > 0) return;
        puff(b.o.x, b.o.y, "#c9d2c0", 16, 180);
        awGo("z_stone", b.o.x, b.o.y);
        objs = objs.filter((q) => q != b.o);
      },
    },
  });

  /* ---------- The sets ---------- */
  rsSet("storm", {
    n: "Stormcallers", k: ["t_kill_bolt", "x_over", "z_jar"], i: I.bolt, c: "#7348b8",
    t: () => `Every 6th bounce of a cast calls lightning on the enemy next in line for ${DM(0.8)}, up to 4 times`,
    on: {
      bounce() {
        if ((cs.stm = (cs.stm || 0) + 1) % 6 || !rsCan("storm", 4)) return;
        const e = rsNext(1)[0];
        if (!e) return;
        zaps.push({ p: [e.x + rr(-40, 40), cam, e.x, e.y], l: 0.3, big: 1, c: "#c79bff" });
        sfx("lightning", { x: e.x });
        rsHit(e, rsM(0.8), "#dcc2ff");
      },
    },
  });
  rsSet("star", {
    n: "Stargazers", k: ["x_nova", "i_far", "z_wish"], i: RSI.comet, c: "#4a4fa8",
    t: () => `Every 8th bounce of a cast calls a comet onto the thickest crowd for ${DM(1.1)}, up to 2 times`,
    on: {
      bounce() {
        if ((cs.stz = (cs.stz || 0) + 1) % 8 || !rsCan("star", 2)) return;
        const c = crowd(60);
        if (c) rsComet(c.x, c.y, 1.1, 58);
      },
    },
  });
  rsSet("door", {
    n: "Doorkeepers", k: ["x_doors", "o_portal", "z_static"], i: I.swirl, c: "#3569b8",
    t: () => "Portals spit a small copy of the spell out of the other end, at 30% damage, up to 5 times per cast",
    on: {
      used(o, s, k) {
        if (k != "portal" || s.m.rsd || !s.via || !rsCan("door", 5)) return;
        const v = s.via,
          near = hyp(s.x - v.x2, s.y - v.y2) < hyp(s.x - v.x, s.y - v.y),
          q = twin(s, Math.atan2(-s.vy, -s.vx) + rr(-0.4, 0.4), 0.3, 0.7);
        if (!q) return;
        q.x = near ? v.x : v.x2;
        q.y = near ? v.y : v.y2;
        q.tp = 0.3;
        q.m.rsd = 1;
        ring(q.x, q.y, 34, "#c79bff");
      },
    },
  });
  rsSet("demo", {
    n: "Demolition crew", k: ["x_kegs", "o_keg", "z_fuse"], i: I.bomb, c: "#a3472a",
    t: () => `The first enemy you kill each cast becomes a bomb and blows up for ${DM(1.8)}`,
    on: {
      kill(o, e) {
        if (e.k == "image" || !rsCan("demo", 1)) return;
        const { x, y } = e;
        rsFly("bomb", x, y, x, y, 0.4, "#ff9a3c");
        soon(0.4, () => boom(x, y, 84, rsM(1.8), null, 1));
      },
    },
  });
  rsSet("clock", {
    n: "Clockmakers", k: ["z_ball", "z_oil", "z_alarm"], i: I.gear, c: "#8a7414",
    t: () => `Moving platforms fire back: each hit shoots a cannonball at the closest enemy for ${DM(0.7)}, up to 4 per cast`,
    on: {
      bounce(o, s, b) {
        const e = b.o && rsMoves(b.o) && nearest(b.o.x, b.o.y, null, 600);
        if (!e || !rsCan("clock", 4)) return;
        const q = shot(lead(), Math.atan2(e.y - b.o.y, e.x - b.o.x), rsM(0.7), { x: b.o.x, y: b.o.y, sub: "ball", max: 1, pc: 0 });
        if (q) ((q.r = 8), (q.x += (q.vx / q.v) * 30), (q.y += (q.vy / q.v) * 30));
        puff(b.o.x, b.o.y, "#ffb35c", 8, 200);
        sfx("boom", { x: b.o.x, v: 0.5 });
      },
    },
  });
  rsSet("grave", {
    n: "Gravediggers", k: ["x_bell", "x_grudge", "z_razor"], i: I.skull, c: "#5c1026",
    t: () => `Every 5th kill rises as a ghost and hunts the living for ${DM(0.6)} a hit, up to 3 ghosts per cast`,
    on: {
      kill(o, e) {
        if (run.kills % 5 || !rsCan("grave", 3)) return;
        const t = nearest(e.x, e.y, e, 900);
        if (!t) return;
        say("Rise", e.x, e.y - e.r - 10, "#a6ef5d", 18, 0.8);
        shot(lead(), Math.atan2(t.y - e.y, t.x - e.x), rsM(0.6), { x: e.x, y: e.y, sub: "soul", max: 4, pc: 0, seen: [e.id] });
      },
    },
  });
  rsSet("frost", {
    n: "Winter court", k: ["t_kill_frz", "x_shove", "z_globe"], i: I.ice, c: "#2f7fb0",
    t: () => "Frozen enemies turn to mirrors: bouncing off one is free and adds 30% damage, up to 8 times per cast",
    on: {
      bounce(o, s, b) {
        if (b.t != "foe" || !b.o?.frz || !rsCan("frost", 8)) return;
        s.max++;
        pump(s, 1.3);
        ring(s.x, s.y, 30, "#dff6ff");
        sfx("crystal", { x: s.x });
      },
    },
  });
  rsSet("game", {
    n: "Gamblers", k: ["x_dice", "x_fate", "x_luck"], i: I.die, c: "#4c7a2b",
    t: () => "Before every cast a card is drawn. A gate, portals, a rune circle or 3 barrels appear for that cast",
    on: {
      round() {
        const k = any(["gate", "portal", "rune", "keg"]);
        for (let i = 0; i < (k == "keg" ? 3 : 1); i++) {
          const q = rsPlace(RSP[k]);
          if (q) q.rst = 99;
        }
        rsS().card = k;
        picks.push({ x: GX, y: K, o: { c: "#4c7a2b", i: I.die }, s: "Card: " + { gate: "a gate", portal: "portals", rune: "a rune circle", keg: "3 barrels" }[k], l: 1.8 });
      },
    },
  });
  rsSet("blood", {
    n: "Blood circle", k: ["x_tithe", "i_low", "z_bat"], i: I.drop, c: "#a01f3a",
    t: () => `Under half health, every cast drinks from the healthiest enemy: ${DM(1.6)}, and 2 health for you`,
    on: {
      cast() {
        const e = run.hp < maxHp() * 0.5 && rsLive().sort((a, b) => b.hp - a.hp)[0];
        if (!e) return;
        soon(0.25, () => {
          rsBeam(e.x, e.y, PX, K, "#ff4a63", 9);
          rsHit(e, rsM(1.6), "#ff6b7f");
          heal(2);
        });
      },
    },
  });
  rsSet("brew", {
    n: "Alchemists", k: ["x_react", "x_reactb", "x_rain"], i: RSI.jar, c: "#c98a00",
    t: () => "The first 3 reactions of every cast jump to the closest enemy and go off there too, at half strength",
    on: {
      react(o, e, r, d, k) {
        const t = nearest(e.x, e.y, e, 240);
        if (!t || !rsCan("brew", 3)) return;
        rsBeam(e.x, e.y, t.x, t.y, r.c, 5);
        say(r.n, t.x, t.y - t.r - 18, "#ffd45e", 16, 0.8);
        rsHit(t, d * 0.5, r.c);
        reactFx(r, t, d * 0.5, k);
      },
    },
  });
  rsSet("pin", {
    n: "Arcade", k: ["o_bump", "o_kick", "x_giant"], i: I.ring, c: "#b0452f",
    t: () => `Every board gets 2 bumpers. Every 5th bumper hit of a cast makes 3 of them fire a homing spark for ${DM(0.6)}, up to 3 times`,
    on: {
      stage() {
        for (let i = 0; i < 2; i++) rsPlace(RSP.bump);
      },
      any(o, s, b) {
        if (b.t != "bump" || (cs.pin = (cs.pin || 0) + 1) % 5 || !rsCan("pin", 3)) return;
        say("Jackpot", s.x, s.y - 26, "#ffd45e", 26, 1);
        for (const q of shuffle(objs.filter((q) => q.t == "bump")).slice(0, 3)) {
          q.pop = 0.4;
          rsSparks(q.x, q.y, 1, 0.6);
        }
      },
    },
  });
  rsSet("mark", {
    n: "Marksmen", k: ["x_open", "i_deep", "x_critx"], i: I.eye, c: "#93324f",
    t: () => "The first enemy you hit each cast is marked. Every other shot turns toward it at its next bounce, once",
    on: {
      hit(o, s, e) {
        if (cs.mark || e.dead) return;
        cs.mark = e.id;
        s.one.mk = 1;
        say("marked", e.x, e.y - e.r - 10, "#ff9aa8", 17, 0.8);
      },
      bounce(o, s, b) {
        const e = cs.mark && !s.one.mk && foes.find((e) => e.id == cs.mark && !e.dead);
        if (!e || b.o == e) return;
        s.one.mk = 1;
        turnTo(s, e);
        ring(s.x, s.y, 22, "#ff9aa8");
      },
    },
  });
}

/* ---------- Drawing ---------- */
// Second shadow: these shots again, from beside you, at the same spot
const rsShade = (L, m, t) =>
  L.forEach((q, i) =>
    soon(t + i * 0.12, () => {
      const x = rsShadowX(),
        p = aimPoint(aim);
      launch(q.k, Math.atan2(p.y - GY(), p.x - x) + (i ? (i % 2 ? 0.05 : -0.05) : 0), q.d * m, { x, y: GY(), rs: q.rs }, q.i);
      puff(x, K, "#8f6bff", 6, 120);
    }),
  );
const rsVane = () => run.casts % 2 == (mode == "aim" || mode == "enter" || mode == "menu" ? 0 : 1),
  rsShadowX = () => (Math.abs(PX - GX) > 40 ? W - PX : 128),
  rsVineY = () => K - (K - TOP) * Math.min(0.95, 0.16 + (rsS().bean || 0) * 0.08);
// what you carry that lives beside you: [relic, where, picture]. Never more than four at a time
const RSB = [
  ["z_egg", (s) => {
    if (s.egg >= 12) {
      const f = Math.sin(T * 9) * 6;
      poly("#4c7a2b", -4, -4, -20, -14 - f, -13, 3);
      poly("#4c7a2b", 4, -4, 20, -14 - f, 13, 3);
      el(0, 2, 8, 9, "#7fc24a");
      el(0, -9, 7, 6, "#a6ef5d");
      for (const q of [-1, 1]) el(q * 3, -10, 1.5, 2, "#1a1026");
    } else {
      el(0, 0, 9, 12, "#dff0c0");
      for (const [x, y] of [[-3, -4], [4, 1], [-2, 6]]) el(x, y, 2, 2, "#7fa04a");
      if (s.egg > 7) ln("#4a5a2a", 1.6, -8, -1, -3, 3, 1, -2, 7, 2);
    }
  }],
  ["z_candle", (s) => {
    const h = 4 + (s.wax || 0) * 1.5;
    box("#f3e2b8", -5, 10 - h, 10, h, 2);
    if (!s.wax) return;
    add(1);
    glow("#ffb52e", 0, 4 - h, 24, 0.7);
    add(0);
    el(0, 5 - h, 2.6, 5 + Math.sin(T * 12), "#ffd45e");
  }],
  ["z_doll", (s) => {
    const b = s.doll > run.casts;
    poly(b ? "#6d6480" : "#e6d8ff", -8, 12, -4, 0, 4, 0, 8, 12);
    el(b ? 9 : 0, b ? 9 : -5, 6, 6, b ? "#6d6480" : "#fff4e8");
    if (!b) for (const q of [-2, 2]) el(q, -5, 1.2, 1.6, "#1a1026");
  }],
  ["z_idol", () => {
    box("#8a6a3a", -9, -11, 18, 23, 4);
    for (const q of [-4, 4]) el(q, -5, 2.4, 2.4, "#ffd45e");
    box("#1a1026", -6, 1, 12, cs.idol ? 3 : 7, 2);
  }],
  ["z_slip", (s) => {
    if (!s.slip) return;
    poly("#cfeefa", -11, -7, -3, 3, 11, 7, 11, 10, -2, 10, -8, 3, -8, 10, -11, 10);
    for (let i = 0; i < 4 - s.slip; i++) ln("#3a5a6a", 1.4, -7 + i * 5, -1 + i * 3, -4 + i * 5, 6);
  }],
];
const RSPOS = [[146, 40], [246, 40], [120, 14], [268, 8]];
function rsDraw(vis) {
  if (!run) return;
  const s = run.rs || {},
    r = run.rel;
  if (r.z_round && !tw("wrap")) edges("#c79bff", 4, 1);
  if (r.z_vane && (mode == "aim" || mode == "fire")) {
    const q = rsVane(),
      x = q ? W - 26 : 26;
    g.globalAlpha = 0.1;
    box("#7fb8ff", q ? W / 2 : 0, cam, W / 2, H, 0);
    g.globalAlpha = 0.8;
    poly("#9fd0ff", x + (q ? 12 : -12), K - 90, x - (q ? 8 : -8), K - 102, x - (q ? 8 : -8), K - 78);
    g.globalAlpha = 1;
  }
  for (const o of objs)
    if (o.t == "bump" && o.rst < 9 && vis(o.y)) {
      el(o.x, o.y, o.r, o.r, "#6d7568");
      el(o.x - 2, o.y - 3, o.r * 0.78, o.r * 0.74, "#a3ab98");
      for (const q of [-5, 4]) el(o.x + q, o.y - 3, 2, 2.6, "#3a4038");
      if (o.rst < 2) ln("#3a4038", 2, o.x - 8, o.y - 10, o.x - 1, o.y, o.x - 5, o.y + 9);
    }
  const e = cs.mark && foes.find((e) => e.id == cs.mark && !e.dead);
  if (e) {
    circ(e.x, e.y, e.r + 9, "#ff6b7f", 2.5, [10, 7]);
    for (const q of [-1, 1]) ln("#ff6b7f", 2.5, e.x + q * (e.r + 4), e.y, e.x + q * (e.r + 15), e.y);
  }
  for (const e of foes)
    if (e.rsw && !e.dead && vis(e.y)) {
      ln("#ffd45e", 3, e.x - e.r - 5, e.y - 6, e.x - e.r - 5, e.y - e.r - 5, e.x - 6, e.y - e.r - 5);
      ln("#ffd45e", 3, e.x + e.r + 5, e.y + 6, e.x + e.r + 5, e.y + e.r + 5, e.x + 6, e.y + e.r + 5);
    }
  if (cs.web?.length == 4 && r.z_web) {
    ln("#ffffff55", 4, ...cs.web);
    ln("#ffffff", 1.4, ...cs.web);
  }
  if (r.z_bean && vis(K, 900)) {
    const y0 = rsVineY(),
      p = [];
    for (let y = K + 10; y > y0; y -= 14) p.push(XR - 7 + Math.sin(y * 0.05) * 5, y);
    if (p.length > 3) ln("#3f8a3a", 5, ...p);
    for (let i = 2; i < p.length; i += 6) el(p[i] - 7, p[i + 1], 6, 3.4, "#7fe36a", 0.5);
  }
  if (r.z_shadow) {
    const x = rsShadowX(),
      b = Math.sin(T * 2.2 + 1) * 2;
    g.globalAlpha = 0.55;
    poly("#2a1c4a", x - 20, K + 74, x - 10, K + 42 + b, x + 10, K + 42 + b, x + 20, K + 74);
    poly("#2a1c4a", x - 18, K + 34 + b, x + 2, K + 2 + b, x + 18, K + 34 + b);
    for (const q of [-4, 4]) el(x + q, K + 40 + b, 2, 2.4, "#c79bff");
    g.globalAlpha = 1;
  }
  let i = 0;
  if (vis(K + 40, 90))
    for (const [k, f] of RSB) {
      if (!r[k] || (k == "z_slip" && !s.slip) || i > 3) continue;
      if (i == 0 && r.z_shadow) i++; // the shadow stands there
      if (i > 3) break;
      const [x, y] = RSPOS[i++];
      g.save();
      g.translate(Math.abs(x - PX) < 34 && PX != GX ? GX : x, K + y); // you may be standing there
      el(0, 14, 11, 3.4, "#00000066");
      f(s);
      g.restore();
    }
  if (r.z_horn && mode == "fire" && (cs.horn || 0) < 15) txt((cs.horn || 0) + " of 15", PX, K - 14, "#a9bcff", 15);
  for (const q of rsV) {
    const f = (T - q.t) / q.l;
    if (f >= 1 || f < 0) continue;
    const x = q.x + (q.x2 - q.x) * f,
      y = q.y + (q.y2 - q.y) * f;
    if (q.k == "train") {
      for (let i = 0; i < 3; i++) {
        const a = x - i * 30;
        box(i ? "#3f8fd8" : q.c, a - 13, y - 11, 26, 17, 4);
        if (!i) box("#5c1026", a + 3, y - 20, 7, 10, 2);
        for (const z of [-7, 7]) el(a + z, y + 8, 4.5, 4.5, "#ffd45e");
      }
      el(x + 6, y - 28 - f * 8, 7, 6, "#ffffff66");
      continue;
    }
    if (q.k == "bat") {
      const h = f < 0.5 ? f * 2 : 2 - f * 2,
        a = q.x + (q.x2 - q.x) * h + Math.sin(T * 14) * 9,
        b = q.y + (q.y2 - q.y) * h,
        w = Math.sin(T * 26) * 7;
      poly("#3a0a1c", a, b + 5, a - 8, b - 3 - w, a - 19, b + 1 - w, a - 9, b + 7);
      poly("#3a0a1c", a, b + 5, a + 8, b - 3 - w, a + 19, b + 1 - w, a + 9, b + 7);
      el(a, b, 5, 6, "#5c1026");
      for (const z of [-2, 2]) el(a + z, b - 1, 1.3, 1.3, "#ff6b7f");
      continue;
    }
    if (q.k == "bomb") {
      el(x, y, 14 + f * 7, 14 + f * 7, "#2a2436");
      el(x - 4, y - 5, 4, 4, "#ffffff55");
      add(1);
      glow(q.c, x, y - 15, 20 + 14 * Math.sin(T * 40), 0.9);
      add(0);
      continue;
    }
    add(1);
    if (q.k == "swallow") {
      glow(q.c, x, y, 30 * (1 - f) + 6, 0.8);
      circ(x, y, 22 * (1 - f) + 2, q.c, 3);
    } else {
      const z = q.k == "comet" ? 1.5 : 1,
        dx = (q.x2 - q.x) / q.l,
        dy = (q.y2 - q.y) / q.l,
        l = hyp(dx, dy) || 1;
      for (let i = 0; i < 6; i++) glow(q.c, x - (dx / l) * i * 13 * z, y - (dy / l) * i * 13 * z, (26 - i * 3.4) * z, 0.75 - i * 0.11);
      add(0);
      el(x, y, 7 * z, 7 * z, "#fff6e0");
    }
    add(0);
  }
}

/* ---------- Words and screens ---------- */
// how many of a set you hold, and one more if you take this card
const rsDots = (on, to) => pips(on, to, 3);
function rsPips(k) {
  const s = RSOF[k];
  if (!s) return "";
  const n = rsN(s),
    m = n + (run.rel[k] ? 0 : 1),
    q = RSETS[s];
  if (m < 2) return "";
  return `<i class="rset ${m == 3 && n < 3 ? "full" : ""}">${rsDots(n, m)} ${m == 3 && n < 3 ? `Completes ${q.n}. ${q.t()}` : `${q.n} ${m} of 3`}</i>`;
}
/* After a pick there is one full-screen moment at most. A finished set comes first, then a relic that woke up, then gold.
   What else happened is named below it */
const rsNews = () => !!(run?.rs?.show?.length || run?.rs?.showA?.length);
function rsShow(gold = []) {
  const sets = run?.rs?.show || [],
    aw = (run?.rs?.showA || []).filter((k) => rsAwake[k]);
  if (run?.rs) ((run.rs.show = []), (run.rs.showA = []));
  if (!sets.length && !aw.length) return void (gold.length && goldFx(gold));
  // the first relic ever to wake up gets a moment of its own, later ones a line above the board
  if (!sets.length && S.f.awk) {
    note(aw.length > 1 ? aw.length + " relics awakened" : RELICS[aw[0]].n + " awakened", { k: "awk", i: RELICS[aw[0]] });
    return void (gold.length && goldFx(gold));
  }
  if (aw.length) S.f.awk = 1;
  proud(() => {
    const m = sets.length ? rsMoment(sets[0]) : awMoment(aw[0]),
      also = [
        ...sets.slice(1).map((k) => RSETS[k].n + " complete"),
        ...aw.slice(sets.length ? 0 : 1).map((k) => RELICS[k].n + " awakened"),
        ...gold.map((k) => RELICS[k].n + " turned gold"),
      ];
    if (also.length) {
      m.p += `<u>${also.slice(0, 3).join("<br>")}${also.length > 3 ? "<br>and " + (also.length - 3) + " more" : ""}</u>`;
      m.len += 0.7;
    }
    return m;
  });
}
const awMoment = (k) => ({ cls: "awkn", c: FAMILY[RELICS[k].aw.tg].c, pics: [RELICS[k]], h: "Awakened", b: RELICS[k].n, p: RELICS[k].aw.t() + ".", len: 1.5 });
const rsMoment = (k) => {
  const q = RSETS[k];
  return {
    few: 1,
    cls: "set",
    pics: q.k.map((z) => RELICS[z]),
    h: "Set complete",
    b: q.n,
    p: q.t() + ".",
    len: 3.2,
  };
};
// the pause screen: sets you have started, nearly complete ones first
function rsPause() {
  if (!kinOn()) return "";
  const L = Object.keys(RSETS).filter(rsN).sort((a, b) => rsN(b) - rsN(a));
  if (!L.length) return awPause();
  const big = L.filter((s) => rsN(s) > 1);
  if (!big.length) return awPause();
  return `${awPause()}<h3>Relic sets</h3>${big
    .map((s) => {
      const q = RSETS[s],
        miss = q.k.filter((k) => !run.rel[k]);
      return `<div class="fi rsf ${miss.length ? "" : "done_"}">${ico(q)}<p><b>${q.n}</b> ${rsDots(rsN(s), 0)}<br>${q.t()}${miss.length ? `<br><u>Missing: ${miss.map((k) => (S.cd[k] || RELICS[k].rk ? RELICS[k].n : "a relic you have not found yet")).join(", ")}</u>` : ""}</p></div>`;
    })
    .join("")}`;
}

/* ---------- The Relics tab ---------- */
let rsPage = "all",
  rsFam = "hoard";
const RSCX = [
    ["all", "All", () => 1],
    ["set", "Sets", (k) => RSOF[k]],
    ["fam", "Families", () => 1],
  ],
  rsGot = (k) => S.cd[k] || 0;
// what you may know about a relic before you have found it
function rsHint(k) {
  const r = RELICS[k],
    s = RSOF[k],
    L = [];
  if (r.rk > S.rank) L.push(`Unlocks at rank ${r.rk}.`);
  if (r.sp) L.push(`Belongs to ${SPELLS[r.sp].n}. Turns up while you carry that spell.`);
  else if (r.cl) L.push(`Turns up while you carry a ${CLASSES[r.cl].n} spell.`);
  else if (r.tr)
    L.push({ kill: "Wakes up when enemies die.", crit: "Wakes up on critical hits.", bounce: "Wakes up when spells bounce.", warp: "Wakes up at gates, portals and launchers.", hit: "Wakes up when spells hit.", cast: "Wakes up with every cast.", clear: "Wakes up when you clear the board." }[r.tr]);
  else if (k[0] == "i") L.push("Stronger spells, at the right moment.");
  else if (k[0] == "o") L.push("Makes a piece of the board work for you.");
  else if (k[0] == "v") L.push("Stronger spells against some enemies.");
  else if (r.rq == 4) L.push("Changes a rule of the game. Very few wizards have seen it.");
  else if (r.need) L.push("Turns up for wizards whose spells work together.");
  else L.push("Can turn up in any run.");
  if (s) L.push(`Part of a set: ${RSETS[s].n}.`);
  return L.join(" ");
}
const rsTile = (k) => {
  const c = rsGot(k),
    r = RELICS[k];
  return `<button data-k="${k}" class="${c ? "c" + (r.rq + 1) : "un"} ${cxSel == k ? "sel" : ""}" aria-label="${c || r.rk ? r.n : "Unknown relic"}">${ico(c ? r : { c: "#241836", i: r.i })}${!c && r.rk > S.rank ? LOCK : ""}</button>`;
};
function codex() {
  const ks = Object.keys(RELICS),
    r = cxSel && RELICS[cxSel],
    got = r && rsGot(cxSel),
    named = r && (got || r.rk),
    page = RSCX.find((p) => p[0] == rsPage),
    L = ks.filter(page[2]),
    grid = (L) => `<div class="cx">${L.map(rsTile).join("")}</div>`,
    part = (t, L) => (L.length ? `<h3>${t} <span>${L.filter(rsGot).length} of ${L.length}</span></h3>${grid(L)}` : ""),
    body = {
      set: () =>
        Object.keys(RSETS)
          .map((s) => {
            const z = RSETS[s],
              n = z.k.filter(rsGot).length;
            return `<div class="cset ${S.sets?.[s] ? "won" : ""}">${ico(z)}<p><b>${z.n}</b> ${rsDots(n, 0)}<small>${z.t()}</small>${S.sets?.[s] ? "<u>Completed</u>" : ""}</p><div class="cx">${z.k.map(rsTile).join("")}</div></div>`;
          })
          .join(""),
      fam: () => {
        const F = L.filter((k) => RELICS[k].tg == rsFam),
          aw = F.filter((k) => RELICS[k].aw);
        return (
          `<div class="cxf">${Object.keys(FAMILY).map((f) => `<button data-f="${f}" class="${f == rsFam ? "on" : ""}" style="--f:${FAMILY[f].c}">${famIco(f)}${FAMILY[f].n}</button>`).join("")}</div>` +
          part("Can awaken", aw.sort((a, b) => RELICS[b].rq - RELICS[a].rq)) +
          part("Wake others", F.filter((k) => !RELICS[k].aw).sort((a, b) => RELICS[b].rq - RELICS[a].rq))
        );
      },
      all: () => [0, 1, 2, 3, 4].map((q) => part(RQ[q].n, L.filter((k) => RELICS[k].rq == q).sort((a, b) => !!rsGot(b) - !!rsGot(a)))).join(""),
    }[rsPage]();
  show(
    `<div class="skh"><h2>Relics</h2><b>${ks.filter(rsGot).length} of ${ks.length}</b><button class="go sm" data-x>Done</button></div>${kinOn() ? mSeg(RSCX.map(([k, t]) => [k, t]), rsPage) : ""}<div class="cxp" hidden></div><div class="det stick">${
      r
        ? `<b>${named ? r.n : "Not found yet"}</b><span class="rt"><em class="q${r.rq}_">${RQ[r.rq].n}</em>${famTag(r.tg)}</span><p>${got || (named && !(r.rk > S.rank)) ? relText(cxSel) : (named ? relText(cxSel) + ". " : "") + rsHint(cxSel)}</p>${got && r.aw ? `<i class="awk" style="--f:${FAMILY[r.aw.tg].c}">${famIco(r.aw.tg)}Awakens with ${awNeed(r.aw)}: ${r.aw.t()}</i>` : ""}`
        : { set: "<p>Hold all three in one run for the bonus.</p>", fam: "<p>Relics of one family wake each other.</p>" }[rsPage] || "<p>Tap a relic to see what it does.</p>"
    }</div>`+ body,
    "tight sk",
  );
  $("ov").onclick = (e) => {
    const k = e.target.closest("[data-k]")?.dataset.k,
      p = e.target.closest("[data-go]")?.dataset.go,
      f = e.target.closest("[data-f]")?.dataset.f;
    if (p || f) {
      if (f) rsFam = f;
      else rsPage = p;
      cxSel = null;
      sfx("tap");
      codex();
    } else if (k) {
      cxSel = k;
      const y = $("ov").scrollTop;
      codex();
      $("ov").scrollTop = y;
    } else if (e.target.closest("[data-x]")) {
      $("ov").hidden = true;
      home();
    }
  };
}
