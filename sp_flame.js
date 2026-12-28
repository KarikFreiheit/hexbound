/* Flame spells: set the board alight. How spells work: see the top of spells.js. */
const FI = {
    patch: "M29 5q12 12 11 23a11 11 0 0 1-22 0q0-6 5-10 1 5 4 6 4-9 2-19M6 46a23 6 0 1 0 46 0 23 6 0 0 0-46 0m9 0a14 2.6 0 0 1 28 0 14 2.6 0 0 1-28 0",
    keg: "M17 9h24q7 20 0 40H17q-7-20 0-40m-2 9v5h28v-5zm0 17v5h28v-5z",
    fuse: "M12 28h26v24H12zM22 24q0-13 13-12l1 5q-9-1-9 7zM43 3l2 7 7-2-4 6 6 4-7 1 0 7-5-5-6 4 2-7-6-4 7-1z",
    wheel: "M29 6a23 23 0 1 0 1 0zM26.5 13v11L17 18.500A17 17 0 0 1 26.5 13m5 0A17 17 0 0 1 41 18.500L31.5 24zM14 23l9.5 6-9.5 6a17 17 0 0 1 0-12m30 0a17 17 0 0 1 0 12l-9.5-6zM26.5 34v11A17 17 0 0 1 17 39.500zm5 0 9.5 5.500A17 17 0 0 1 31.5 45z",
    track: "M6 48 40 14l5 5-34 34zM38 4q9 6 8 14l-9-3q-2-6 1-11M20 20q7 6 6 13l-8-3q-1-5 2-10",
    bird: "M29 9l5 9q12-1 20-11-2 21-19 26l3 9-9 9-9-9 3-9Q6 28 4 7q8 10 20 11z",
    feather: "M48 7Q20 9 14 31l-7 19 4 1 6-12q25 1 31-32M20 34q8-12 19-18-9 9-16 19z",
    fall: "M29 24a13 13 0 1 0 1 0zM26 4h6v14h-6zM11 10l5-3 6 11-5 3zM42 7l5 3-6 11-5-3z",
    moons: "M29 18a11 11 0 1 0 1 0zM8 12a6 6 0 1 0 1 0zM50 36a6 6 0 1 0 1 0z",
  },
  // one flickering flame standing on x, y
  flTongue = (x, y, w, h, c, q = 0) => {
    const l = Math.sin(T * 9 + q) * w * 0.35;
    h *= 0.85 + 0.15 * Math.sin(T * 13 + q * 1.7);
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(x - w, y);
    g.quadraticCurveTo(x - w * 0.9, y - h * 0.45, x + l, y - h);
    g.quadraticCurveTo(x + w * 0.9, y - h * 0.45, x + w, y);
    g.quadraticCurveTo(x, y + w * 0.7, x - w, y);
    g.fill();
  },
  // burning lines on the ground, for the wheel's track and the phoenix's wall
  flLine = (t, h) => {
    ln("#3a120a", 9, t.x, t.y, t.x2, t.y2);
    ln("#ff6a1c", 3.5, t.x, t.y, t.x2, t.y2);
    for (let i = 0; i < 2; i++) {
      const q = 0.25 + i * 0.5;
      flTongue(t.x + (t.x2 - t.x) * q, t.y + (t.y2 - t.y) * q, 4, h, i ? "#ffb52e" : "#ff8a2c", t.id * 2 + i * 3);
    }
  },
  // lays a line behind a shot every so many units. o: fields for each piece
  flLay = (s, kind, len, o, force) => {
    const m = s.m;
    if (m.px == null || hyp(s.x - m.px, s.y - m.py) > len + 40) return ((m.px = s.x), (m.py = s.y));
    const d = hyp(s.x - m.px, s.y - m.py);
    if (d < len && !(force && d > 14)) return;
    put(s.k, kind, { x: m.px, y: m.py, x2: s.x, y2: s.y, r: 8, by: s, ...o });
    m.px = s.x;
    m.py = s.y;
  };

/* ---------- Skipping coals ---------- */
spell("coals", {
  cl: "flame",
  n: "Skipping coals",
  rn: "Coal",
  c: "#c4522a",
  col: "#ff8a3c",
  i: I.orbs,
  t: "Every bounce leaves a burning patch that hurts enemies in it or stepping through it.",
  tier: 0,
  base: { cnt: 3, mul: 0.9, slow: 1, patch: 0.25, wide: 1 },
  icons: { wide: FI.patch, lastp: I.glass, seed: FI.patch, erupt: I.hit, flare: I.flame, chip: I.fork, leap: I.arrow, lit: I.flame, scorch: I.ring, torch: I.fork, stoke: I.flame },
  tree: [
    [
      "Embers",
      ["Wide patches", "Burning patches are 20% wider", { wide: 0.2 }],
      ["Hot ground", "Patches do 32% of a coal's damage each time, not 25%", { patch: 0.07 }],
      ["Slow burn", "Patches keep burning through your next cast", { lastp: 1 }],
      ["Catching", "An enemy killed by this spell leaves a patch where it stood, up to 5 per cast", { seed: 5 }],
      ["Eruption", "When the cast ends, up to 8 patches erupt for 50% damage each", { erupt: 0.5 }],
    ],
    [
      "Skip",
      ["Red hot", "Each bounce adds 3% more damage", { bank: 0.03 }],
      ["Flare up", "A coal that flies over another coal's patch makes it burn everyone in it at once", { flare: 1 }],
      ["Chips", "The first bounce of each coal knocks off a small coal worth 20%", { chip: 0.2 }],
      ["Far skips", "+1 bounce, and coals fly 20% faster", { bnc: 1, slow: 0.2 }],
      ["Last leap", "A coal about to go out leaps at the nearest enemy for 20% damage and bursts for as much again", { leap: 0.2 }],
    ],
    [
      "Kindling",
      ["Tinder", "Your other spells catch fire over a patch and hit 10% harder, once per shot", { lit: 0.1 }],
      ["Stoke", "Another spell that flies over a patch makes it burn everyone in it at once", { stoke: 1 }],
      ["Scorched", "Enemies burned by a patch take 10% more damage from everything", { scorch: 0.1 }],
      ["Handful", "+1 coal", { cnt: 1 }],
      ["Wildfire", "When another spell crosses a patch, a small coal jumps out for 30% damage, up to 8 per cast", { torch: 0.3 }],
    ],
  ],
  show: [
    ["Patch damage", (w, k) => power(k) * w.patch, (v) => fmt(v)],
    ["Patch width", (w) => w.wide, (v) => "x" + +v.toFixed(1)],
  ],
  drip: ["#ff9a3c", 0.15],
  bounce(s, w) {
    flPatch(s.k, s.x, s.y, s.d, w, s);
    if (w.chip && !s.one.chip && can(s.k, "chip", 8)) {
      s.one.chip = 1;
      child(s, Math.atan2(s.vy, s.vx) + (s.vx > 0 ? -0.5 : 0.5), w.chip);
    }
  },
  power: (s, w) => (s.m.leap ? w.leap : 1),
  hit(s, w) {
    if (!s.m.leap) return;
    blast(s.k, s.x, s.y, s.d * w.leap, 54, { aff: 1 });
    return "stop";
  },
  exit(s, w) {
    if (!w.leap || s.m.leap || !can(s.k, "leap", 8)) return;
    const e = nearest(s.x, s.y, null, 700);
    if (!e) return;
    s.m.leap = 1;
    s.y = Math.min(s.y, K - 10);
    s.b = s.max;
    s.life = 2;
    turnTo(s, e);
    swift(s, 1.35);
    ring(s.x, s.y, 26, "#ffd45e");
    puff(s.x, s.y, "#ffb52e", 8, 150);
    sfx("launcher", { x: s.x });
    return true;
  },
  kill(e, w, s) {
    if (w.seed && can("coals", "seed", w.seed)) flPatch("coals", e.x, e.y, power("coals"), w);
  },
  end(w, k) {
    if (!w.erupt) return;
    thingsOf(k, "patch")
      .slice(-8)
      .forEach((t, i) =>
        soon(0.08 + i * 0.07, () => {
          t.up = T;
          blast(k, t.x, t.y, t.d0 * w.erupt, t.r * 1.5, { aff: 1 });
          fxChips(t.x, t.y, "#ffb52e", 5, 330, -Math.PI / 2, 0.7, 5);
        }),
      );
  },
  things: {
    patch: {
      cap: 10,
      max: 26,
      steps: 1,
      tick: 0.6,
      ticks: 3,
      foe: flBurn,
      walk: flBurn,
      touch(t, s, w) {
        if (s.sub) return;
        if ((s.k == t.k ? w.flare : w.stoke) && can(t.k, "flare", 12)) {
          t.up = T;
          ring(t.x, t.y, t.r * 1.2, "#ffd45e");
          for (const e of within(t.x, t.y, t.r)) flBurn(t, e, w);
        }
        if (s.k == t.k) return;
        if (w.lit && !s.one.lit) {
          s.one.lit = 1;
          pump(s, 1 + w.lit);
          t.up = T;
          puff(s.x, s.y, "#ffb52e", 6, 120);
          ring(s.x, s.y, s.r + 14, "#ff8a3c");
        }
        if (w.torch && nearest(t.x, t.y, null, 420) && can(t.k, "torch", 8)) {
          const e = nearest(t.x, t.y, null, 420);
          t.up = T;
          child({ k: t.k, x: t.x, y: t.y, d: t.d0 }, Math.atan2(e.y - t.y, e.x - t.x), w.torch, { max: 1 });
        }
      },
      draw(t) {
        const u = t.up && T >= t.up ? Math.max(0, 1 - (T - t.up) / 0.45) : 0, // flaring up right now
          r = t.r,
          a = t.a;
        el(t.x, t.y, r, r * 0.62, "#2a0c08");
        el(t.x, t.y, r * 0.84, r * 0.48, "#a8300f");
        el(t.x, t.y, r * 0.5, r * 0.27, "#ff8a2c");
        add(1);
        glow("#ff6a1c", t.x, t.y, r * (1.2 + u * 0.6), (0.4 + u * 0.4) * a);
        add(0);
        g.globalAlpha = a;
        for (let i = 0; i < 3; i++)
          flTongue(t.x + (i - 1) * r * 0.5, t.y + (i % 2 ? 4 : 1), 4 + u * 2, (i % 2 ? 17 : 12) * (1 + u * 1.3), i % 2 ? "#ffc84a" : "#ff8a2c", t.id + i * 2);
      },
    },
  },
  kid: {
    art() {
      el(0, 0, 5, 4.5, "#ff7a2c");
      el(-1, -1, 2.4, 2, "#fff0b0");
    },
  },
  art(s) {
    const q = Math.min(1, s.b * 0.12);
    if (s.m.leap) for (let i = 0; i < 8; i++) (g.rotate(TAU / 8), poly("#ffb52e", 8, -3, 15, 0, 8, 3));
    g.rotate(s.x * 0.05);
    poly("#2a0c08", 10, 1, 6, 8, -3, 9.5, -10, 3, -8, -6, 0, -9.5, 8, -6);
    poly("#e0521c", 7, 1, 4, 5.5, -2, 6.5, -7, 2, -5.5, -4, 0, -6.5, 5.5, -4);
    el(-1, -1, 3 + q * 2, 2.5 + q * 2, "#fff0b0");
  },
});
function flPatch(k, x, y, d, w, by) {
  put(k, "patch", { x: cl(x, XL + 16, XR - 16), y, r: 24 * Math.sqrt(w.size) * w.wide, d: d * w.patch, d0: d, by, steps: w.lastp ? 2 : 1 });
}
function flBurn(t, e, w) {
  if (w.scorch) vuln(e, "scorch", w.scorch);
  sting(t.k, e, t.d);
}

/* ---------- Powder keg ---------- */
spell("keg", {
  cl: "flame",
  n: "Powder keg",
  rn: "Powder",
  c: "#a3472a",
  col: "#ffb35c",
  i: FI.keg,
  t: "Sticks to the first enemy it hits. Any other spell that touches it sets it off.",
  tier: 1,
  base: { cnt: 1, mul: 1.8, sz: 1.3, boom: 70, keg: 2.4, own: 0.5, reach: 0 },
  icons: { keg: FI.keg, spare: FI.keg, hiss: FI.fuse, chaink: FI.fuse, own: FI.fuse, heave: I.arrow, second: I.sun, trip: I.skull, cluster: I.fork, kick: I.zig, reach: I.ring, strange: I.swirl },
  tree: [
    [
      "Powder",
      ["Wide blast", "The blast reaches 15% further", { boom: 10.5 }],
      ["Slow fuse", "A lit keg hisses for a moment, and each shot that touches it then adds 8%, up to 8", { hiss: 0.08 }],
      ["Heave", "The blast throws enemies back up the board", { heave: 44 }],
      ["Packed tight", "The blast does 20% more damage", { keg: 0.48 }],
      ["Double blast", "A second blast follows, half as wide again, for 20% damage", { second: 0.2 }],
    ],
    [
      "Barrels",
      ["Spare keg", "Drops a small keg at its first bounce, worth 40%", { spare: 1 }],
      ["Chain fuse", "A blast sets off every other keg it reaches", { chaink: 1 }],
      ["More spares", "Drops small kegs at its first 3 bounces", { spare: 2 }],
      ["Tripwire", "Unlit small kegs stay for your next cast and go off under enemies who step on them", { trip: 1 }],
      ["Keg storm", "A big keg set off by a spell throws out 5 small kegs that burst for 25% each, twice per cast", { cluster: 0.25 }],
    ],
    [
      "Fuse",
      ["Long fuse", "Spells set it off from about 1.5 times as far", { reach: 10 }],
      ["Kickback", "The spell that sets it off flies on 20% stronger", { kick: 0.2 }],
      ["Burning oil", "Everyone hit burns for another 20% when the cast ends", { burn: 0.2 }],
      ["Short temper", "Going off by itself does 85% of the damage, not 50%", { own: 0.35 }],
      ["Strange powder", "Copies what lit it: frost freezes, arcane throws 5 bolts, shadow adds 25% damage taken, flame burns", { strange: 1 }],
    ],
  ],
  show: [["Keg blast", (w, k) => power(k) * w.keg, (v) => fmt(v)]],
  drip: ["#ffe07a", 0.35],
  bounce(s, w, b) {
    if (b.t == "foe" || (s.m.sp = s.m.sp || 0) >= (w.spare || 0)) return;
    s.m.sp++;
    put(s.k, "keg", { x: s.x, y: s.y, r: 14 + w.reach, d: s.d * w.keg * 0.4, sp: 1, by: s, steps: w.trip ? 2 : 0 });
  },
  hit(s, w, e) {
    put(s.k, "keg", { x: (s.x * 2 + e.x) / 3, y: (s.y * 2 + e.y) / 3, r: 17 + w.reach, d: s.d * w.keg, e, by: s });
    sfx("block", { x: s.x, v: 0.7 });
    return "stop";
  },
  kid: {
    hit(s) {
      blast(s.k, s.x, s.y, s.d, 34, { aff: 1 });
      return "stop";
    },
    exit(s) {
      blast(s.k, s.x, s.y, s.d, 34, { aff: 1 });
    },
    art() {
      g.rotate(T * 12);
      box("#a3472a", -4.5, -6, 9, 12, 3);
      ln("#ffd45e", 1.5, -4.5, 0, 4.5, 0);
    },
  },
  things: {
    keg: {
      cap: 8,
      max: 20,
      over: 1,
      walks: 1,
      touch(t, s, w) {
        if (t.lit) {
          if (w.hiss && !t.gone && (t.hs = t.hs || 0) < 8) {
            t.hs++;
            t.up = T;
            sfx("bounce", { n: t.hs, x: t.x });
          }
          return;
        }
        if (s.k == t.k) return;
        if (w.kick && !s.one.kick) {
          s.one.kick = 1;
          pump(s, 1 + w.kick);
          ring(s.x, s.y, s.r + 16, "#ffd45e");
        }
        flLight(t, w, SPELLS[s.k].cl);
      },
      end(t, w) {
        if (!t.lit && !(t.sp && w.trip)) flBlow(t, w, w.own);
      },
      walk(t, e, w) {
        if (t.sp) flBlow(t, w, 1);
      },
      draw(t) {
        const q = t.lit ? 1.1 + 0.05 * (t.hs || 0) + Math.sin(T * 45) * 0.06 : 1,
          z = (t.sp ? 0.6 : 0.95) * q * (1 + 0.35 * Math.max(0, 1 - t.age * 6)),
          hot = t.lit && (T * 14) % 1 > 0.5;
        g.translate(t.x, t.y);
        el(0, 11 * z, 10 * z, 3.5 * z, "#120a1c66");
        g.rotate(t.sp ? 0 : 0.22);
        g.scale(z, z);
        box("#120a1c", -10, -13, 20, 26, 7);
        box(hot ? "#ffe9a8" : "#a3472a", -8.5, -11.5, 17, 23, 6);
        box(hot ? "#fff" : "#cf6a3a", -5, -11, 5, 22, 3);
        ln("#ffb52e", 2.6, -8.5, -5, 8.5, -5);
        ln("#ffb52e", 2.6, -8.5, 5, 8.5, 5);
        ln("#e8d4b0", 2, 0, -12, 3, -17, 7, -18);
        add(1);
        glow("#ffe07a", 7, -18, (t.lit ? 15 : 7) + Math.sin(T * 22) * 2, t.a);
      },
    },
  },
  art() {
    g.rotate(T * 8);
    box("#120a1c", -8.5, -10.5, 17, 21, 6);
    box("#a3472a", -7, -9, 14, 18, 5);
    ln("#ffb52e", 2, -7, -4, 7, -4);
    ln("#ffb52e", 2, -7, 4, 7, 4);
    el(0, -11, 2.4, 2.4, "#fff0b0");
  },
});
function flLight(t, w, cls) {
  if (t.lit || t.off) return;
  t.lit = 1;
  t.cls = cls;
  sfx("rune", { x: t.x, v: 0.6 });
  soon(w.hiss ? 0.75 : 0.16, () => flBlow(t, WS[t.k] || w, 1 + (t.hs || 0) * (w.hiss || 0)));
}
function flBlow(t, w, m) {
  if (t.off || t.gone) return;
  t.gone = 1;
  fade(t);
  const { k, x, y } = t,
    d = t.d * m,
    r = w.boom * (t.sp ? 0.7 : 1),
    R0 = r * Math.sqrt(w.size);
  blast(k, x, y, d, r, { big: !t.sp && t.lit, aff: 1 });
  s6Blow(t, w, m, d, R0);
  if (w.second && !t.sp) {
    blast(k, x, y, d * w.second, r * 1.5, { t: 0.32, big: 1 });
    fxWave(x, y, R0 * 1.5, "#ffb52e", 0.5, 12);
  }
  if (mode != "fire") return;
  if (w.heave)
    soon(0.08, () => {
      for (const e of within(x, y, R0)) push(e, w.heave);
    });
  if (w.chaink) for (const q of thingsOf(k, "keg")) if (!q.gone && hyp(q.x - x, q.y - y) < R0 + 14) flLight(q, { ...w, hiss: 0 }, t.cls || "flame");
  if (w.cluster && t.lit && !t.sp && can(k, "cluster", 2))
    for (let i = 0; i < 5; i++) child({ k, x, y, d: t.d }, -Math.PI / 2 + ((i - 2) * TAU) / 5 + 0.3, w.cluster, { max: 1, r: 7, life: 0.55 });
  if (w.strange && t.cls)
    soon(0.09, () => {
      const L = within(x, y, R0);
      if (t.cls == "arcane") bolt(x, y, 5, d * 0.3, R0 + 90, null, k);
      if (t.cls == "frost") for (const e of L) freeze(e);
      if (t.cls == "shadow") for (const e of L) vuln(e, "mark", 0.25);
      if (t.cls == "flame") for (const e of L) ignite(e, d * 0.25, k);
      ring(x, y, R0 * 1.1, CLASSES[t.cls].c, 1);
    });
}

/* ---------- Flame wheel ---------- */
spell("wheel", {
  cl: "flame",
  n: "Flame wheel",
  rn: "Wheel",
  c: "#c9731a",
  col: "#ff9a3c",
  i: FI.wheel,
  t: "Rolls straight through enemies, slower and stronger with each one it runs over.",
  tier: 2,
  base: { cnt: 1, mul: 0.56, sz: 1.8, grind: 0.12, top: 10 },
  icons: { grind: FI.wheel, swell: FI.wheel, plow: I.arrow, top: I.crown, blaze: I.hit, track: FI.track, wind: I.zig, rails: I.flame, laste: I.glass, fuseb: FI.fuse, spark: I.star, ride: I.loop, spokes: FI.wheel },
  tree: [
    [
      "Weight",
      ["Heavy rim", "Gets 15% stronger per enemy, not 12%", { grind: 0.03 }],
      ["Swell", "Grows 4% with each enemy it runs over", { swell: 0.04 }],
      ["Plow", "Pushes enemies it runs over back up the board", { plow: 34 }],
      ["No stopping", "Keeps getting stronger for 16 enemies, not 10", { top: 6 }],
      ["White hot", "From its 6th enemy on, it bursts on each one it runs over for 15% damage", { blaze: 0.15 }],
    ],
    [
      "Track",
      ["Burning track", "Leaves a burning track that hurts enemies stepping through it for 20%", { track: 0.2 }],
      ["Second wind", "Gets its speed back when it bounces off an edge or a wall", { wind: 1 }],
      ["Long roll", "+1 bounce", { bnc: 1 }],
      ["Hot rails", "The track also burns enemies standing on it while you cast", { rails: 1 }],
      ["Firebreak", "When the cast ends, the whole track goes up and hits everyone on it for 30%", { fuseb: 0.3 }],
    ],
    [
      "Spokes",
      ["Sparks", "Each enemy it runs over throws a spark at another one for 15%, up to 10 per cast", { spark: 0.15 }],
      ["Free ride", "Other spells that touch the wheel fly on 15% stronger, once per shot", { ride: 0.15 }],
      ["Hot sparks", "Sparks do 25%, not 15%", { spark: 0.1 }],
      ["Rough rim", "+15% crit chance", { cr: 0.15 }],
      ["Broken wheel", "When it stops, it breaks into 8 burning spokes that fly through enemies for 20% each", { spokes: 0.2 }],
    ],
  ],
  show: [["Stronger per enemy", (w) => w.grind, (v) => "+" + Math.round(v * 100) + "%"]],
  rmax: 30,
  tail: 0.4,
  spawn(s, w) {
    s.m.v0 = s.v;
    if (w.ride) put(s.k, "hub", { s, x: s.x, y: s.y, r: s.r, by: s });
  },
  step(s, w) {
    if (w.track) flLay(s, "track", 58, { d: s.d * w.track, d0: s.d });
  },
  bounce(s, w, b) {
    if (w.track) flLay(s, "track", 58, { d: s.d * w.track, d0: s.d }, 1);
    if (w.wind && b.t != "foe" && s.v < (s.m.v0 || 0)) {
      swift(s, s.m.v0 / s.v);
      puff(s.x, s.y, "#ffd45e", 6, 160);
    }
  },
  hit(s, w, e) {
    const n = (s.m.n = (s.m.n || 0) + 1);
    if (n <= w.top) {
      pump(s, 1 + w.grind);
      swift(s, 0.94);
      s.r = Math.min(44, s.r * (1 + (w.swell || 0)));
    }
    fxQuake(Math.min(5, 1.5 + n * 0.4));
    fxChips(e.x, e.y + e.r, "#ff9a3c", 3, 200, -Math.PI / 2, 2, 3);
    if (w.plow) push(e, w.plow);
    if (w.spark && can(s.k, "spark", 10)) {
      const q = nearest(e.x, e.y, e, 260);
      if (q) child(s, Math.atan2(q.y - s.y, q.x - s.x), w.spark, { max: 0, seen: [e.id], r: 4, life: 1 });
    }
    if (w.blaze && n >= 6) {
      if (n == 6) {
        ring(s.x, s.y, 70, "#fff0a8", 1);
        sfx("meteor", { x: s.x });
      }
      if (can(s.k, "blaze", 12)) blast(s.k, e.x, e.y, s.d * w.blaze, 34);
    }
    return "pass";
  },
  exit(s, w) {
    if (!w.spokes || !can(s.k, "broken", 2)) return;
    const y = Math.min(s.y, K - 16);
    for (let i = 0; i < 8; i++) child(s, (i * TAU) / 8 + 0.2, w.spokes, { y, max: 1, pc: 3, r: 7, life: 1.5 });
    ring(s.x, y, 80, "#ffd45e", 1);
    fxQuake(7);
    sfx("boom_big", { x: s.x });
  },
  end(w, k) {
    if (!w.fuseb) return;
    const seen = [];
    thingsOf(k, "track").forEach((t, i) =>
      soon(0.05 + i * 0.045, () => {
        cut(k, t.x, t.y, t.x2, t.y2, t.d0 * w.fuseb, { seen, w: 11 });
        fxChips(t.x2, t.y2, "#ffb52e", 3, 260, -Math.PI / 2, 0.8, 4);
        if (i % 4 == 0) sfx("boom", { x: t.x });
      }),
    );
  },
  things: {
    hub: {
      cap: 4,
      touch(t, s, w) {
        if (s.k == t.k || s.sub || s.one.ride || !t.s) return;
        s.one.ride = 1;
        pump(s, 1 + w.ride);
        swift(s, 1.2);
        ring(s.x, s.y, s.r + 16, "#ff9a3c");
        puff(s.x, s.y, "#ffb52e", 5, 130);
      },
      draw() {},
    },
    track: {
      cap: 16,
      max: 60,
      steps: 1,
      walks: 1,
      tick: 0.5,
      ticks: 3,
      foe(t, e, w) {
        if (w.rails && can(t.k, "rail" + e.id, 2)) sting(t.k, e, t.d);
      },
      walk(t, e) {
        sting(t.k, e, t.d);
      },
      draw(t) {
        flLine(t, 13);
      },
    },
  },
  kid: {
    art(s, an) {
      g.rotate(an);
      if (s.pc < 1) return ln("#ffd45e", 2.5, -5, 0, 5, 0);
      ln("#ff7a2c", 4.5, -9, 0, 7, 0);
      ln("#fff0b0", 1.8, -6, 0, 6, 0);
    },
  },
  art(s, an, w) {
    const n = Math.min(10, s.m.n || 0),
      hot = w.blaze && s.m.n >= 6;
    g.rotate(T * (9 - n * 0.35));
    for (let i = 0; i < 7; i++) {
      g.rotate(TAU / 7);
      poly(i % 2 ? "#ff7a2c" : "#ffb52e", 9, -3.5, 12.5 + n * 0.35, 2.5, 8, 3.5);
    }
    el(0, 0, 9.6, 9.6, "#3a120a");
    circ(0, 0, 7.8, hot ? "#fff6d0" : "#e0621c", 2.8);
    for (let i = 0; i < 3; i++) {
      ln(hot ? "#ffd45e" : "#ff9a3c", 1.9, -7, 0, 7, 0);
      g.rotate(TAU / 6);
    }
    el(0, 0, 2.6, 2.6, "#fff0b0");
  },
});

/* ---------- Phoenix ---------- */
spell("phoenix", {
  cl: "flame",
  n: "Phoenix",
  rn: "Ash",
  c: "#b5321f",
  col: "#ffb52e",
  i: FI.bird,
  t: "Burns to ash when it is spent, then is reborn and dives at the thickest crowd.",
  tier: 3,
  base: { cnt: 1, mul: 0.8, sz: 1.6, boom: 72, land: 1.3 },
  icons: { land: FI.fall, smoke: FI.patch, singe: I.flame, again: FI.bird, gather: I.arrow, talon: I.fan, wall: FI.track, fea: FI.feather, mourn: I.skull, pop: I.hit, flock: FI.bird },
  tree: [
    [
      "Ash",
      ["Hard landing", "The dive's blast does 160% damage, not 130%", { land: 0.3 }],
      ["Wide wings", "The dive's blast reaches 15% further", { boom: 10.8 }],
      ["Smoulder", "Its landing leaves burning ground that hurts for 30%, also those stepping through", { smoke: 0.3 }],
      ["Singe", "Everyone it hits burns for another 15% when the cast ends", { burn: 0.15 }],
      ["Twice born", "After the dive it is reborn once more, at 30% strength", { again: 0.3 }],
    ],
    [
      "Flight",
      ["Long flight", "+1 bounce", { bnc: 1 }],
      ["Rising heat", "Each enemy hit before the dive makes the dive 6% stronger, up to 10", { gather: 0.06 }],
      ["Hunter", "Turns to an enemy at each bounce", { home: 1 }],
      ["Talons", "Enemies it flies through on its dive take 40% more damage", { talon: 0.4 }],
      ["Wall of fire", "The dive leaves a wall of fire that burns enemies on it and those stepping through for 20%", { wall: 0.2 }],
    ],
    [
      "Feathers",
      ["Feathers", "Its rebirth sends out 3 feathers that seek enemies for 20% damage", { fea: 3 }],
      ["Ashes to ashes", "Every enemy that died this cast makes the dive 5% stronger, up to 10", { mourn: 0.05 }],
      ["Full plumage", "+2 feathers", { fea: 2 }],
      ["Fire tips", "Feathers burst where they hit for another 20%", { pop: 0.2 }],
      ["Firebirds", "Two small phoenixes dive with it at other crowds, for 30% each", { flock: 0.3 }],
    ],
  ],
  show: [["Dive blast", (w, k) => power(k) * w.land, (v) => fmt(v)]],
  most: 6,
  drip: ["#ffd45e", 0.35],
  step(s, w) {
    if (!s.m.dv || !s.path) return;
    if (s.pi >= s.path.length - 4) s.life = 0;
    if (w.wall && s.m.dv == 1) flLay(s, "wall", 50, { d: s.d * w.wall });
  },
  power: (s, w) => (s.m.dv ? 1 + (w.talon || 0) : 1),
  hit(s, w, e) {
    if (!s.m.dv) s.m.n = (s.m.n || 0) + 1;
    else if (w.talon && beams.length < 12)
      for (const q of [-6, 0, 6]) beams.push({ p: [e.x + q - 7, e.y - 13, e.x + q + 7, e.y + 13], l: 0.2, m: 0.2, w: 2, c: "#ffb52e" });
  },
  death(e, w) {
    if (!w.mourn) return;
    cs.mourn = (cs.mourn || 0) + 1;
    if (cs.mourn <= 10) puff(e.x, e.y, "#ffd45e", 4, 60);
  },
  exit(s, w) {
    const m = s.m;
    if (!m.dv) {
      if (can(s.k, "ash", 6)) flAsh(s, w, 1, s.d * (1 + Math.min(10, m.n || 0) * (w.gather || 0)));
      return;
    }
    if (!s.path) return;
    const sm = m.dv == 3;
    blast(s.k, s.x, s.y, s.d * w.land, w.boom * (sm ? 0.6 : 1), { big: !sm, aff: 1 });
    if (sm) return;
    sfx("meteor", { x: s.x });
    fxWave(s.x, s.y, w.boom * 2, "#ffd45e", 0.45, 12);
    fxChips(s.x, s.y, "#ffb52e", 8, 380, -Math.PI / 2, 2.6, 6);
    if (w.smoke) put(s.k, "smoke", { x: s.x, y: s.y, r: w.boom * 0.6, d: s.d * w.smoke });
    if (w.again && m.dv == 1) flAsh(s, w, 2, s.d * w.again);
  },
  things: {
    ash: {
      cap: 6,
      max: 14,
      life: 0.6,
      draw(t) {
        const q = Math.min(1, t.age / 0.5);
        el(t.x, t.y + 5, 17, 6, "#2a1a1c");
        el(t.x, t.y + 1, 11, 6, "#5a4448");
        el(t.x - 1, t.y + 1, 6 * q + 2, 3.5, "#ff7a2c");
        add(1);
        glow("#ffb52e", t.x, t.y - 4, 16 + 36 * q * q, (0.4 + 0.6 * q) * t.a);
        for (let i = 0; i < 6; i++) {
          const a = i * 1.05 + t.age * 7,
            r = 46 * (1 - q);
          glow("#ffe07a", t.x + Math.cos(a) * r, t.y + Math.sin(a) * r, 6, t.a);
        }
      },
    },
    smoke: {
      cap: 3,
      max: 6,
      steps: 1,
      tick: 0.5,
      ticks: 1,
      foe: (t, e) => sting(t.k, e, t.d),
      walk: (t, e) => sting(t.k, e, t.d),
      draw(t) {
        el(t.x, t.y, t.r, t.r * 0.6, "#2a0c08aa");
        el(t.x, t.y, t.r * 0.7, t.r * 0.4, "#a8300f99");
        for (let i = 0; i < 5; i++) flTongue(t.x + (i - 2) * t.r * 0.36, t.y + (i % 2 ? 7 : -3), 5, i % 2 ? 18 : 13, i % 2 ? "#ffb52e" : "#ff7a2c", t.id + i * 2);
      },
    },
    wall: {
      cap: 16,
      max: 40,
      steps: 1,
      walks: 1,
      tick: 0.45,
      ticks: 2,
      foe(t, e) {
        if (can(t.k, "wall" + e.id, 1)) sting(t.k, e, t.d, { aff: 1 });
      },
      walk(t, e) {
        sting(t.k, e, t.d);
      },
      draw(t) {
        flLine(t, 20);
      },
    },
  },
  kid: {
    step(s, w, dt) {
      const e = nearest(s.x, s.y, null, 500);
      if (e && s.life < 3.8) steer(s, e, 7, dt);
    },
    hit(s, w) {
      if (w.pop) blast(s.k, s.x, s.y, s.d * (w.pop / 0.2), 30);
      return "stop";
    },
    art(s, an) {
      g.rotate(an);
      poly("#ff7a2c", 9, 0, 0, -4, -9, 0, 0, 4);
      ln("#fff0b0", 1.4, -11, 0, 7, 0);
    },
  },
  art(s, an) {
    const dv = s.m.dv,
      f = dv ? Math.sin(T * 6) * 1.5 - 3 : Math.sin(T * 15) * 5,
      a = dv ? "#ffb52e" : "#d8431c",
      b = dv ? "#fff0a8" : "#ff8a2c";
    g.rotate(an);
    // tail feathers, wings, body, head
    for (const q of [-1, 0, 1]) poly(q ? a : b, -4, q * 2, -20, q * 8 + Math.sin(T * 9 + q) * 1.5, -8, q * 4 + 2);
    for (const q of [-1, 1]) {
      poly(a, 6, q * 2, 2, q * (13 + f), -10, q * (18 + f), -7, q * (10 + f * 0.6), -12, q * (10 + f * 0.6), -6, q * 2);
      poly(b, 5, q * 2, 0, q * (9 + f * 0.7), -6, q * (11 + f * 0.7), -4, q * 2);
    }
    el(0, 0, 8.5, 4, b);
    el(8, 0, 3.6, 3.2, "#fff0a8");
    poly("#7a2a10", 11, -1.6, 16, 0, 11, 1.6);
  },
});
// the crowd to dive at, away from the ones already taken
function flCrowd(not) {
  let b = null;
  for (const e of foes) {
    if (e.dead || not.some((q) => hyp(q.x - e.x, q.y - e.y) < 90)) continue;
    const n = within(e.x, e.y, 72).length;
    if (!b || n > b.n) b = { x: e.x, y: e.y, n };
  }
  return b;
}
function flAsh(s, w, gen, d) {
  const x = cl(s.x, XL + 16, XR - 16),
    y = Math.min(s.y, K - 34),
    k = s.k,
    d0 = s.d0,
    r = s.m.r0 || s.r;
  put(k, "ash", { x, y });
  puff(x, y, "#b8a0a0", 8, 80);
  sfx("wet", { x, v: 0.6 });
  soon(0.5, () => {
    const not = [],
      dive = (m, dv) => {
        const c = flCrowd(not);
        if (!c) return;
        not.push(c);
        const p = flArc(x, y, c.x, c.y),
          v = d * m * (1 + Math.min(10, cs.mourn || 0) * (w.mourn || 0)),
          q = shot(k, -Math.PI / 2, v, { x, y, path: p, d0: Math.min(d0, v), rs: 1 });
        if (!q) return;
        q.r = r * (dv == 3 ? 0.75 : 1.3);
        q.m = { dv, r0: r };
        q.ret = 0;
        swift(q, 1.2);
        return c;
      };
    if (!dive(1, gen)) return;
    sfx("phoenix", { x });
    ring(x, y, 74, "#ffd45e", 1);
    fxChips(x, y, "#ffb52e", 12, 340, -Math.PI / 2, 2, 5);
    if (w.flock && gen == 1) for (let i = 0; i < 2; i++) dive(w.flock, 3);
    if (gen > 1) return;
    for (let i = 0; i < (w.fea || 0); i++) child({ k, x, y, d }, -Math.PI / 2 + (i - (w.fea - 1) / 2) * 0.55, 0.2, { max: 2, life: 4, v: 0.8 });
  });
}
// a rising curve that comes down on x2, y2, as a path for a shot
function flArc(x, y, x2, y2) {
  const cx = cl((x + x2) / 2 + (x < x2 ? -1 : 1) * 120, 24, W - 24),
    cy = Math.max(FT + 14, Math.min(y, y2) - 130),
    n = Math.max(12, Math.ceil((hyp(cx - x, cy - y) + hyp(x2 - cx, y2 - cy)) / 4.4)),
    p = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      u = 1 - t;
    p.push(u * u * x + 2 * u * t * cx + t * t * x2, u * u * y + 2 * u * t * cy + t * t * y2, 0);
  }
  return p;
}

/* ---------- Sunfall ---------- */
const SUNH = 26; // how high the sun hangs above its spot
spell("sunfall", {
  cl: "flame",
  n: "Sunfall",
  rn: "Sun",
  c: "#c98a00",
  col: "#ffd45e",
  i: FI.fall,
  t: "Hangs a sun where you aim. It pulses, then falls. Other spells flying through make it stronger.",
  tier: 4,
  base: { cnt: 1, mul: 1.2, boom: 82, feed: 0.1, pul: 3, fall: 2 },
  icons: { feed: FI.fall, pul: I.sun, fall: FI.fall, day: I.eye, nova: I.hit, gift: I.zig, pull: I.swirl, moon: FI.moons, ray: I.line, dawn: I.sun, scar: FI.patch, arc: I.fork, rise2: I.loop },
  tree: [
    [
      "Heat",
      ["Hungry sun", "Each shot flying through makes it 13% stronger, not 10%, up to 10 shots", { feed: 0.03 }],
      ["Long noon", "+1 pulse", { pul: 1 }],
      ["Wide light", "Pulses and the fall reach 10% further", { boom: 8.2 }],
      ["Glare", "Enemies hit by a pulse take 12% more damage from everything", { mark: 0.12 }],
      ["Supernova", "The fall reaches 20% further and does 20% more damage", { nova: 0.2 }],
    ],
    [
      "Orbit",
      ["Sun kissed", "Spells that fly through the sun hit 12% harder, once per shot", { gift: 0.12 }],
      ["Gravity", "Bends your other spells that pass close by into the sun", { pull: 95 }],
      ["Two moons", "Two small flames circle the sun and burn enemies they touch for 35%", { moon: 2 }],
      ["Four moons", "+2 small flames", { moon: 2 }],
      ["Sunrays", "Each shot flying through sends a ray at the nearest enemy for 25%, up to 10 per cast", { ray: 0.25 }],
    ],
    [
      "Glow",
      ["Flares", "Each pulse throws a flare at an enemy out of its reach for 15%", { arc: 1 }],
      ["Scorched earth", "The ground burns where it falls and hurts for 40%, also those stepping through", { scar: 0.4 }],
      ["More flares", "+2 flares each pulse", { arc: 2 }],
      ["Long day", "+1 pulse", { pul: 1 }],
      ["Second sun", "After the fall, a second sun rises over the thickest crowd, pulses once and falls, at 25% strength", { rise2: 0.25 }],
    ],
  ],
  show: [
    ["Pulses", (w) => w.pul, String],
    ["Fall damage", (w, k) => power(k) * w.fall * (1 + (w.nova || 0)), (v) => fmt(v)],
    ["Stronger per shot", (w) => w.feed, (v) => "+" + Math.round(v * 100) + "%"],
  ],
  noRel: ["bnc"],
  most: 4,
  launch(q, w) {
    const p = aimPoint(q.a, q.x, q.y),
      o = Math.ceil(q.i / 2) * 70 * (q.i % 2 ? 1 : -1);
    flSun(q.k, cl(p.x + o, 34, W - 34), p.y, q.d, w, w.pul);
    ring(PX, GY(), 34, "#ffd45e");
  },
  things: {
    sun: {
      cap: 6,
      max: 10,
      over: 1,
      life: 5,
      hold: 1,
      tick: 0.05,
      ticks: 120,
      pulse: flSunStep,
      touch(t, s, w) {
        if (s.k == t.k) return;
        t.fed = Math.min(10, t.fed + 1);
        t.up = T;
        puff(t.x, t.y - SUNH / 2, "#fff0a8", 4, 120);
        if (w.gift && !s.sub && !s.one.gift) {
          s.one.gift = 1;
          pump(s, 1 + w.gift);
          ring(s.x, s.y, s.r + 14, "#ffd45e");
        }
        const e = w.ray && nearest(t.x, t.y, null, 320);
        if (e && can(t.k, "ray", 10)) cut(t.k, t.x, t.y, e.x, e.y, t.d * w.ray, { w: 4, c: "#ffb52e" });
      },
      draw(t, w) {
        const f = t.fed / 10,
          dn = t.dn ?? 1, // 1 hanging, 0 on the ground
          u = Math.max(0, 1 - (T - (t.up || -9)) / 0.25),
          r = t.r * (0.5 + 0.3 * f + 0.1 * u) * Math.min(1, t.age * 4) * (1 + (1 - dn) * 0.7),
          y = t.y - SUNH * dn * (1 + Math.max(0, Math.sin(Math.PI * dn)) * (t.dn == null ? 0 : 1.2)),
          R0 = flReach(t, w);
        // the light it throws shows how far a pulse reaches
        circ(t.x, t.y, R0, "#ffd45e55", 1.5, [5, 8]);
        el(t.x, t.y + 2, r * 0.8, r * 0.3, "#120a1c55");
        add(1);
        glow("#ff8a2c", t.x, y, r * 2.5, (0.35 + 0.3 * f) * t.a);
        add(0);
        g.globalAlpha = t.a;
        g.save();
        g.translate(t.x, y);
        g.rotate(T * 0.8);
        for (let i = 0; i < 10; i++) {
          g.rotate(TAU / 10);
          const l = r * (i % 2 ? 1.3 : 1.55 + 0.12 * Math.sin(T * 7 + i));
          poly(i % 2 ? "#ffb52e" : "#ff8a2c", r * 0.8, -r * 0.26, l, 0, r * 0.8, r * 0.26);
        }
        el(0, 0, r, r, "#ffb52e");
        el(0, 0, r * 0.78, r * 0.78, "#ffe07a");
        el(0, 0, r * 0.45, r * 0.45, "#fffbe8");
        g.restore();
        for (let i = 0; i < (w.moon || 0); i++) {
          const [x, z] = flMoon(t, i, w);
          el(x, z, 6.5, 6.5, "#e0521c");
          el(x, z, 4, 4, "#ffe9a8");
        }
      },
    },
    scar: {
      cap: 3,
      max: 4,
      steps: 1,
      tick: 0.4,
      ticks: 1,
      foe: (t, e) => sting(t.k, e, t.d),
      walk: (t, e) => sting(t.k, e, t.d),
      draw(t) {
        el(t.x, t.y, t.r, t.r * 0.62, "#2a0c08bb");
        el(t.x, t.y, t.r * 0.75, t.r * 0.44, "#c9731a88");
        el(t.x, t.y, t.r * 0.4, t.r * 0.22, "#ffd45e99");
        for (let i = 0; i < 5; i++) flTongue(t.x + (i - 2) * t.r * 0.36, t.y + (i % 2 ? 8 : -4), 5, i % 2 ? 17 : 12, "#ffc84a", t.id + i * 2);
      },
    },
  },
  kid: {
    art() {
      el(0, 0, 5, 5, "#ff8a2c");
      el(0, 0, 3, 3, "#fff6c8");
    },
  },
});
const flReach = (t, w) => w.boom * Math.sqrt(w.size) * (t.re ? 0.85 : 1),
  flMoon = (t, i, w) => {
    const a = t.age * 3 + (i * TAU) / w.moon;
    return [t.x + Math.cos(a) * 58, t.y + Math.sin(a) * 46];
  };
function flSun(k, x, y, d, w, n, o) {
  put(k, "sun", { x, y, r: 24 * Math.sqrt(w.size), d, fed: 0, left: n, cd: 0.6, ...o });
  sfx("crystal", { x });
  ring(x, y, 50, "#ffd45e");
}
// twenty times a second: bends shots, moves its moons, pulses, and falls at the end
function flSunStep(t, w) {
  const { k, x, y } = t,
    f = 1 + t.fed * w.feed,
    R0 = flReach(t, w);
  // once the shots are gone, the camera comes back to watch it fall
  if (!shots.length && LEN > 1.05) cam += (cl(y - (TOP + K) * 0.5, FT - TOP, 0) - cam) * 0.16;
  if (t.dn != null) {
    if ((t.dn -= 0.14) > 0) return;
    t.dn = 0;
    if (t.end) return;
    t.end = 1;
    fade(t);
    const far = (R0 / Math.sqrt(w.size)) * (w.nova ? 1.2 : 1);
    blast(k, x, y, t.d * w.fall * f * (1 + (w.nova || 0)), far, { big: 1, aff: 1 });
    sfx("meteor", { x });
    fxWave(x, y, far * 1.5, "#ffd45e", 0.5, 14);
    fxChips(x, y, "#ffd45e", 10, 420, -Math.PI / 2, 2.6, 6);
    if (w.scar) put(k, "scar", { x, y, r: R0 * 0.6, d: t.d * w.scar });
    if (w.rise2 && !t.re)
      soon(0.15, () => {
        const c = crowd(R0 * 0.8);
        if (c) flSun(k, cl(c.x, 34, W - 34), c.y, t.d * w.rise2, w, 1, { re: 1, cd: 0.4 });
      });
    return;
  }
  if (w.pull)
    for (const s of shots)
      if (s.k != k && !s.path && !s.one["t" + t.id] && hyp(s.x - x, s.y - y) < w.pull + t.r) steer(s, t, 5, 0.05);
  for (let i = 0; i < (w.moon || 0); i++) {
    const [mx, my] = flMoon(t, i, w);
    for (const e of within(mx, my, 7)) {
      if (T - ((t.mh ??= {})[e.id] ?? -9) < 0.5 || !can(k, "moon" + e.id, 3)) continue;
      t.mh[e.id] = T;
      sting(k, e, t.d * 0.35);
      puff(mx, my, "#ffb52e", 3, 90);
    }
  }
  if ((t.cd -= 0.05) > 0) return;
  t.cd = 0.5;
  t.up = T;
  const L = within(x, y, R0);
  ring(x, y, R0, "#ffd45e", 1);
  sfx("beam", { x, v: 0.4 });
  for (const e of L) sting(k, e, t.d * f, { re: 1, aff: 1 });
  if (w.arc) {
    foes
      .filter((e) => !e.dead && !L.includes(e))
      .sort((a, b) => hyp(a.x - x, a.y - y) - hyp(b.x - x, b.y - y))
      .slice(0, w.arc)
      .forEach((e) => child({ k, x, y, d: t.d * f }, Math.atan2(e.y - y, e.x - x), 0.15, { max: 0, life: 2, seen: L.map((q) => q.id) }));
  }
  if (--t.left < 1) t.dn = 1;
}
