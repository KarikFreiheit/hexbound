/* Ten more spells of flame and frost, and the Wild branch of all twenty. How spells work: see the top of spells.js.
   Names start with s6. What a spell keeps over a whole stage lives in its things (steps: 99), so it is saved with the run. */
const S6I = {
    hammer: "M12 8h26l8 8-8 8H12zM24 24h8v28h-8z",
    spot: "M29 6l5 14 14-5-9 11 13 7-15 1 3 15-11-10-11 10 3-15-15-1 13-7-9-11 14 5z",
    curtain: "M5 7h48v6H5zM8 15h9q2 18-5 33H8zM20 15h7v33h-9q4-16 2-33M31 15h7q-2 17 2 33h-9zM41 15h9v33h-4q-7-15-5-33",
    snare: "M29 6a19 15 0 1 0 1 0zm0 7a12 8 0 1 1-1 0zM26 34h6v18h-6z",
    volcano: "M20 20h18l14 32H6zM27 4h4v11h-4zM15 7l4-2 5 10-4 2zM43 7l-4-2-5 10 4 2z",
    rock: "M18 12l18-4 13 13-3 19-17 9-18-9-3-17z",
    wyrm: "M41 6q10 2 10 9l-9 4q-6-3-12 1-5 4 2 8 14 6 9 16-7 11-31 6 18-2 21-9 1-5-9-9-12-7-4-17 7-9 23-9m1 5a2 2 0 1 0 1 0z",
    egg: "M29 6q15 14 15 28a15 15 0 0 1-30 0Q14 20 29 6",
    spire: "M6 6h46l-5 7-5 21-5-19-7 37-7-35-5 23-6-27z",
    crystal: "M27 4h4v14l9-8 3 3-12 12v2h2l14-9 2 4-10 5 12 3-1 4-14-2-1 2 9 13-4 2-7-11-3 14-4-1 0-16-2-1-10 12-3-3 8-11-13 3-1-4 14-5 0-2-13-7 2-4 12 5-5-12 4-2 7 12 2-1z",
    statue: "M29 4a8 8 0 1 0 1 0zM20 22h18l4 18h-6v6H22v-6h-6zM14 48h30v6H14z",
    shard: "M29 4l8 22-8 28-8-28zM8 20l9 5 3 16-9-7zM50 20l-9 5-3 16 9-7z",
    lake: "M6 10h20v18H6zM32 10h20v18H32zM6 32h20v18H6zM32 32h20v18H32z",
    storm: "M6 10h46v6H6zM11 20h36v6H11zM17 30h26v6H17zM22 40h16v5H22zM27 48h7v5h-7z",
  },
  s6V = (x, y, x2, y2) => Math.atan2(y2 - y, x2 - x),
  s6Side = (s) => s.x < XL + s.r + 9 || s.x > XR - s.r - 9,
  // the point where two lines cross, or null
  s6X = (a, b, c, d, e, f, p, q) => {
    const x = c - a,
      y = d - b,
      u = p - e,
      v = q - f,
      z = x * v - y * u;
    if (Math.abs(z) < 1) return null;
    const m = ((e - a) * v - (f - b) * u) / z,
      n = ((e - a) * y - (f - b) * x) / z;
    return m > 0.02 && m < 0.98 && n > 0.02 && n < 0.98 ? [a + x * m, b + y * m] : null;
  },
  // corners of a path as steps a shot can follow
  s6Path = (P) => {
    const p = [];
    for (let i = 0; i + 3 < P.length; i += 2) {
      const l = hyp(P[i + 2] - P[i], P[i + 3] - P[i + 1]),
        n = Math.max(1, Math.round(l / STEP));
      for (let j = 0; j < n && p.length < 3000; j++) p.push(P[i] + ((P[i + 2] - P[i]) * j) / n, P[i + 1] + ((P[i + 3] - P[i + 1]) * j) / n, 0);
    }
    return p;
  },
  // corners of a shot's flight, in s.m[key]
  s6Corner = (s, key = "v") => {
    const v = (s.m[key] ??= [s.x, s.y]);
    s.m[key] = [...v, s.x, s.y].slice(-60);
  },
  // things that ride on a shot, so other spells can touch it
  s6Hub = (s, r) => put(s.k, "hub", { s, x: s.x, y: s.y, r: r || s.r + 4, by: s }),
  // is x, y inside the shape with corners P?
  s6In = (P, x, y) => {
    let c = false;
    for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2) if (P[i + 1] > y != P[j + 1] > y && x < ((P[j] - P[i]) * (y - P[i + 1])) / (P[j + 1] - P[i + 1]) + P[i]) c = !c;
    return c;
  };

/* ---------- Forge hammer ---------- */
// a blow on a wall, an edge or an enemy: heats the spot there, or makes a new one
function s6Heat(s, w, n) {
  const L = thingsOf(s.k, "spot");
  let t = L.find((q) => hyp(q.x - s.x, q.y - s.y) < 44);
  if (t) t.lv = Math.min(w.heat, t.lv + n);
  else if (L.length < 8) t = put(s.k, "spot", { x: cl(s.x, XL + 6, XR - 6), y: cl(s.y, FT + 6, K - 30), r: 30 * (1 + (w.far || 0)), lv: Math.min(w.heat, n), by: s });
  if (t) t.up = T;
  return t;
}
function s6Sparks(t, w, n, not) {
  const L = foes.filter((e) => !e.dead && hyp(e.x - t.x, e.y - t.y) < 420).sort((a, b) => hyp(a.x - t.x, a.y - t.y) - hyp(b.x - t.x, b.y - t.y));
  t.up = T;
  for (let i = 0; i < n; i++) {
    const e = L[i % Math.max(1, L.length)];
    child({ k: t.k, x: t.x, y: t.y, d: power(t.k) }, e ? s6V(t.x, t.y, e.x, e.y) + (i >= L.length ? rr(-0.3, 0.3) : 0) : rr(-Math.PI, 0), w.spark, { max: w.fly || 0, life: 1.6, r: 4 });
  }
}
spell("hammer", {
  cl: "flame",
  n: "Forge hammer",
  rn: "Forge",
  c: "#8f4a3a",
  col: "#ffa05c",
  i: S6I.hammer,
  t: "Each bounce heats that spot for the whole stage. Any spell that passes a hot spot strikes sparks from it.",
  tier: 1,
  base: { cnt: 1, mul: 2.4, sz: 1.35, heat: 3, spark: 0.2 },
  icons: { strike: S6I.hammer, heat: S6I.spot, clang: I.sun, great: S6I.hammer, spark: I.star, fly: I.zig, more: I.orbs, singe: I.flame, shower: S6I.spot, temper: I.arrow, brand: S6I.spot, far: I.ring, bar: I.line, rehit: I.loop, glowk: I.skull, quench: I.drop, anvil: S6I.hammer, meteor: S6I.rock },
  tree: [
    [
      "Anvil",
      ["Heavy head", "15% more damage", { mul: 0.15 }],
      ["Two blows", "Each bounce heats a spot by 2 steps", { strike: 1 }],
      ["Clang", "A bounce on a fully hot spot hits all around it for 40%", { clang: 0.4 }],
      ["White heat", "Spots can heat to 4 steps instead of 3", { heat: 1 }],
      ["Master's blow", "Every 4th bounce strikes all around it for 90% and heats every spot by a step", { great: 0.9 }],
    ],
    [
      "Sparks",
      ["Bright sparks", "Sparks do 25% damage instead of 20%", { spark: 0.05 }],
      ["Flying iron", "Sparks bounce once", { fly: 1 }],
      ["Hot metal", "Enemies hit by a spark burn for as much again when the cast ends", { singe: 1 }],
      ["More sparks", "Each strike throws 1 more spark", { more: 1 }],
      ["Shower", "The first strike on a fully hot spot throws 5 more sparks, up to 3 spots per cast", { shower: 5 }],
    ],
    [
      "Temper",
      ["Tempered", "Your other spells leave a hot spot 12% stronger, once per shot", { temper: 0.12 }],
      ["Branded", "Enemies that step past a hot spot take 30% damage", { brand: 0.3 }],
      ["Wide glow", "Hot spots reach 35% farther", { far: 0.35 }],
      ["Folded steel", "Your other spells leave 8% stronger still", { temper: 0.08 }],
      ["Molten bars", "When the cast ends, each fully hot spot shoots a bar of iron through the closest enemy for 60%", { bar: 0.6 }],
    ],
    [
      "Wild",
      ["Struck iron", "Enemies it hits get a hot spot too", { rehit: 1 }],
      ["Grave coals", "An enemy that dies on a hot spot heats it by a step", { glowk: 1 }],
      ["Quench", "A frost spell that passes a hot spot makes it burst into steam for 50%, up to 4 per cast", { quench: 0.5 }],
      ["Linked forge", "A strike on one hot spot also strikes the next one, for one spark", { anvil: 1 }],
      ["Falling anvil", "Once all spots have 8 steps of heat, a white-hot anvil falls on the thickest crowd each cast for 200%", { meteor: 2 }],
    ],
  ],
  show: [["Spark damage", (w, k) => power(k) * w.spark, (v) => fmt(v)]],
  drip: ["#ffb35c", 0.2],
  tail: 0.5,
  bounce(s, w, b) {
    if (b.t == "foe") return;
    const t = s6Heat(s, w, 1 + (w.strike || 0));
    s.m.sw = T;
    fxChips(s.x, s.y, "#ffb35c", 4, 230, -1.57, 2.4, 4);
    if (w.clang && t?.lv >= w.heat && can(s.k, "clang", 10)) blast(s.k, s.x, s.y, s.d * w.clang, 52);
    if (!w.great) return;
    s.m.n = (s.m.n || 0) + 1;
    if (s.m.n % 4) return;
    blast(s.k, s.x, s.y, s.d * w.great, 92, { big: 1 });
    fxQuake(5);
    for (const q of thingsOf(s.k, "spot")) ((q.lv = Math.min(w.heat, q.lv + 1)), (q.up = T));
  },
  hit(s, w) {
    if (w.rehit && can(s.k, "rehit", 3)) s6Heat(s, w, 1);
  },
  death(e, w) {
    if (!w.glowk) return;
    for (const k of acts()) if (WS[k] == w) for (const t of thingsOf(k, "spot")) if (inThing(t, e.x, e.y, e.r + 14)) ((t.lv = Math.min(w.heat, t.lv + 1)), (t.up = T));
  },
  end(w, k) {
    const L = thingsOf(k, "spot");
    if (w.bar)
      L.filter((t) => t.lv >= w.heat)
        .slice(0, 8)
        .forEach((t, i) =>
          soon(0.06 * i, () => {
            const e = nearest(t.x, t.y, null, 600);
            if (!e) return;
            const a = s6V(t.x, t.y, e.x, e.y);
            t.up = T;
            cut(k, t.x, t.y, e.x + Math.cos(a) * 90, e.y + Math.sin(a) * 90, power(k) * w.bar, { w: 5, c: "#ffd9a0" });
          }),
        );
    if (w.meteor && L.reduce((a, t) => a + t.lv, 0) >= 8) {
      const c = crowd(90);
      if (c)
        showAt(c.y, () => {
          put(k, "anvil", { x: c.x, y: c.y });
          soon(0.4, () => {
            blast(k, c.x, c.y, power(k) * w.meteor, 96, { big: 1, aff: 1 });
            fxWave(c.x, c.y, 140, "#ffd9a0", 0.5, 12);
            fxQuake(8);
          });
        });
    }
  },
  things: {
    spot: {
      cap: 8,
      steps: 99,
      walks: 1,
      touch(t, s, w) {
        if (s.sub || t.age < 0.1) return;
        const cls = WS[s.k]?.cl;
        if (s.k != t.k && w.temper && !s.one.temper) {
          s.one.temper = 1;
          pump(s, 1 + w.temper);
          ring(s.x, s.y, s.r + 14, "#ffb35c");
        }
        if (w.quench && cls == "frost" && can(t.k, "quench", 4)) {
          blast(t.k, t.x, t.y, power(t.k) * w.quench, 74);
          puff(t.x, t.y, "#ffffff", 10, 130);
        }
        if (!can(t.k, "strike", 12)) return;
        s6Sparks(t, w, t.lv + (w.more || 0));
        sfx("block", { x: t.x, v: 0.4 });
        if (w.shower && t.lv >= w.heat && can(t.k, "show" + t.id, 1) && can(t.k, "shower", 3)) {
          for (let i = 0; i < w.shower; i++) child({ k: t.k, x: t.x, y: t.y, d: power(t.k) }, (i * TAU) / w.shower + T, w.spark, { max: 1, life: 1.2, r: 4 });
          ring(t.x, t.y, 60, "#fff0c8", 1);
        }
        const q = w.anvil && thingsOf(t.k, "spot").filter((z) => z != t).sort((a, b) => hyp(a.x - t.x, a.y - t.y) - hyp(b.x - t.x, b.y - t.y))[0];
        if (q) {
          beams.push({ p: [t.x, t.y, q.x, q.y], l: 0.2, m: 0.2, w: 2, c: "#ffb35c" });
          s6Sparks(q, w, 1);
        }
      },
      walk(t, e, w) {
        if (w.brand) sting(t.k, e, power(t.k) * w.brand, { aff: 1 });
      },
      draw(t, w) {
        const u = Math.max(0, 1 - (T - (t.up ?? -9)) / 0.35),
          q = t.lv / w.heat,
          c = q >= 1 ? "#fff0c8" : q > 0.5 ? "#ff9a3c" : "#c23a1c",
          r = 7 + t.lv * 2 + u * 5;
        glow("#ff7a2c", t.x, t.y, 20 + t.lv * 6 + u * 14, (0.35 + 0.3 * u) * t.a);
        g.globalAlpha = t.a;
        g.translate(t.x, t.y);
        g.rotate(t.id * 1.3);
        poly("#3a120a", ...starPts(5, r + 4, r * 0.7));
        poly(c, ...starPts(5, r, r * 0.55));
      },
    },
    anvil: {
      over: 1,
      life: 0.4,
      cap: 2,
      draw(t) {
        const y = t.y - cl(t.l / 0.4, 0, 1) * 320;
        if (t.off) return;
        el(t.x, t.y, 26, 10, "#120a1c66");
        poly("#5a1c0c", t.x - 34, y - 22, t.x + 38, y - 22, t.x + 14, y - 4, t.x + 22, y + 12, t.x - 22, y + 12, t.x - 12, y - 4);
        poly("#fff0c8", t.x - 27, y - 19, t.x + 30, y - 19, t.x + 9, y - 5, t.x + 15, y + 9, t.x - 16, y + 9, t.x - 8, y - 5);
      },
    },
  },
  kid: {
    hit(s, w, e) {
      if (w.singe) ignite(e, s.d, s.k);
      return "stop";
    },
    art(s, an) {
      g.rotate(an);
      ln("#ffb35c", 2.6, -8, 0, 4, 0);
      el(3, 0, 2, 2, "#fff6d8");
    },
  },
  art(s) {
    const q = T - (s.m.sw ?? -9);
    g.rotate(T * 9);
    ln("#2a120c", 5, 0, -2, 0, 14);
    ln("#a5764a", 3, 0, -2, 0, 13);
    box("#1c1014", -11, -11, 22, 12, 3);
    box(q < 0.3 ? "#fff0c8" : "#e8703a", -9.5, -9.5, 19, 9, 2);
    box("#ffd9a0", -9.5, -9.5, 19, 2.5, 1);
  },
});

/* ---------- Fire curtain ---------- */
// one curtain between two points. m: its share of the full strength
function s6Veil(s, w, x, y, x2, y2, m = 1, quiet) {
  if (!can(s.k, "veil", 14)) return 0;
  const n = (cs.veils = (cs.veils || 0) + 1),
    d = s.d * w.sheet * m * (1 + (w.pleat || 0) * Math.min(8, n - 1)),
    k = s.k,
    hits = cut(k, x, y, x2, y2, d, { w: w.hem, quiet: 1 });
  put(k, "veil", { x, y, x2, y2, r: w.hem, d, by: s, steps: w.hang ? 1 : 0 });
  if (!quiet) sfx("meteor", { x: s.x, v: 0.5 });
  if (w.encore && hits >= 3)
    soon(0.3, () => {
      cut(k, x, y, x2, y2, d * w.encore, { w: w.hem + 5, c: "#ffd45e" });
    });
  return hits;
}
spell("curtain", {
  cl: "flame",
  n: "Fire curtain",
  rn: "Curtain",
  c: "#b03a3a",
  col: "#ff7a4a",
  i: S6I.curtain,
  t: "Each bounce off a side edge draws a curtain of fire across the whole board.",
  tier: 2,
  base: { cnt: 1, mul: 1.7, sz: 1.2, sheet: 0.42, hem: 9 },
  icons: { sheet: S6I.curtain, hem: S6I.curtain, hang: I.glass, pleat: I.arrow, finale: S6I.curtain, half: I.line, drop: I.arrow, dbl: S6I.curtain, cue: I.star, leapf: I.flame, encore: I.loop, weakk: I.shield, chase: I.zig, wind: I.swirl, seam: I.fork, mask: I.skull, inferno: S6I.curtain },
  tree: [
    [
      "Cloth",
      ["Heavy cloth", "Curtains do 50% damage instead of 42%", { sheet: 0.08 }],
      ["Wide hem", "Curtains are 60% taller", { hem: 5.4 }],
      ["Left hanging", "Curtains stay until enemies step and burn those who step through for 50% of their damage", { hang: 0.5 }],
      ["Pleats", "Each curtain is 6% stronger than the one before, up to 8", { pleat: 0.06 }],
      ["Final curtain", "When the cast ends, every curtain drops a little and burns again for 45%", { finale: 0.45 }],
    ],
    [
      "Stage",
      ["Long show", "+1 bounce", { bnc: 1 }],
      ["Side stage", "A bounce off an obstacle draws a curtain to the nearer side", { half: 1 }],
      ["Backdrop", "A bounce off the far end drops a curtain straight down the board", { drop: 1 }],
      ["Longer show", "+2 bounces", { bnc: 2 }],
      ["Double bill", "Each full curtain draws a second one above it for 45%", { dbl: 0.45 }],
    ],
    [
      "Players",
      ["Cue", "Your other spells that fly through a curtain hit 14% harder, once per shot", { cue: 0.14 }],
      ["Smoke", "Enemies burned by a curtain take 8% more damage from everything", { mark: 0.08 }],
      ["Sparks fly", "An enemy killed by a curtain throws a flame at another for 30%, up to 8 per cast", { leapf: 0.3 }],
      ["Stage fright", "Enemies burned by a curtain hit half as hard", { weak: 1 }],
      ["Full house", "A curtain that burns 3 or more enemies burns them again for 55%", { encore: 0.55 }],
    ],
    [
      "Wild",
      ["Follow spot", "After a curtain it turns to the enemy closest to you", { chase: 1 }],
      ["Draught", "Your other spells caught in a new curtain turn along it, once per shot", { wind: 1 }],
      ["Ripped seam", "A curtain splits a small flame off at each end, for 25%", { seam: 0.25 }],
      ["Masks", "A direct hit draws a short curtain through that enemy", { mask: 1 }],
      ["Burning theatre", "The 5th curtain of a cast sets the space between the highest and the lowest one on fire for 70%", { inferno: 0.7 }],
    ],
  ],
  show: [["Curtain damage", (w, k) => power(k) * w.sheet, (v) => fmt(v)]],
  drip: ["#ff9a3c", 0.25],
  bounce(s, w, b) {
    const y = s.y;
    if (b.t == "edge" && s6Side(s)) {
      s6Veil(s, w, XL, y, XR, y);
      if (w.dbl) s6Veil(s, w, XL, Math.max(FT + 8, y - 62), XR, Math.max(FT + 8, y - 62), w.dbl, 1);
      if (w.seam) for (const x of [XL + 10, XR - 10]) child(s, x < GX ? -0.9 : -2.24, w.seam, { x, y, max: 2 });
      if (w.wind)
        for (const q of shots)
          if (q.k != s.k && !q.sub && !q.path && !q.one.wind && Math.abs(q.y - y) < 40) {
            q.one.wind = 1;
            const a = q.vx < 0 ? Math.PI : 0;
            q.vx = Math.cos(a + (a ? 0.12 : -0.12)) * q.v;
            q.vy = Math.sin(a + (a ? 0.12 : -0.12)) * q.v;
          }
      if (w.chase) {
        const e = foes.filter((q) => !q.dead).sort((a, b) => a.n - b.n || b.y - a.y)[0];
        if (e) turnTo(s, e);
      }
      s.m.lo = Math.max(s.m.lo ?? y, y);
      s.m.hi = Math.min(s.m.hi ?? y, y);
      s.m.n = (s.m.n || 0) + 1;
      if (w.inferno && s.m.n == 5) {
        const { lo, hi } = s.m,
          d = s.d * w.inferno;
        put(s.k, "blaze", { x: GX, y: (lo + hi) / 2, h: lo - hi });
        for (const e of [...foes]) if (!e.dead && e.y > hi - e.r && e.y < lo + e.r) sting(s.k, e, d, { re: 1, aff: 1 });
        sfx("boom_big", { x: s.x });
        fxQuake(7);
      }
    } else if (b.t == "edge" && w.drop && s.y < FT + s.r + 10) s6Veil(s, w, s.x, FT, s.x, K - 40, 0.8);
    else if (w.half && b.t != "edge" && b.t != "foe") s6Veil(s, w, s.x, y, s.x < GX ? XL : XR, y, 0.8);
  },
  hit(s, w, e) {
    if (w.mask && can(s.k, "mask", 6)) s6Veil(s, w, Math.max(XL, e.x - 80), e.y, Math.min(XR, e.x + 80), e.y, 0.5, 1);
  },
  kill(e, w, s) {
    if (s || !w.leapf || !can("curtain", "leapf", 8)) return;
    const q = nearest(e.x, e.y, e, 420);
    if (q) child({ k: "curtain", x: e.x, y: e.y, d: power("curtain") }, s6V(e.x, e.y, q.x, q.y), w.leapf, { max: 1, seen: [e.id] });
  },
  end(w, k) {
    if (!w.finale) return;
    thingsOf(k, "veil")
      .slice(-10)
      .forEach((t, i) =>
        soon(0.1 + i * 0.05, () => {
          const y = t.y == t.y2 ? 26 : 0;
          cut(k, t.x, t.y + y, t.x2, t.y2 + y, t.d * w.finale, { w: t.r + 4, c: "#ffb35c" });
        }),
      );
  },
  things: {
    veil: {
      cap: 14,
      max: 30,
      walks: 1,
      touch(t, s, w) {
        if (!w.cue || s.k == t.k || s.sub || s.one.cue) return;
        s.one.cue = 1;
        pump(s, 1 + w.cue);
        ring(s.x, s.y, s.r + 14, "#ff9a3c");
      },
      walk(t, e, w) {
        if (w.hang) sting(t.k, e, t.d * w.hang, { aff: 1 });
      },
      draw(t) {
        const n = 11,
          u = Math.max(0, 1 - t.age * 2.5),
          h = 9 + t.r * 0.7 + u * 20;
        g.globalAlpha = t.a * (0.45 + u * 0.5);
        ln("#7a1c10", t.r * 0.8 + u * 6, t.x, t.y, t.x2, t.y2);
        ln("#ff8a3c", 2.5 + u * 3, t.x, t.y, t.x2, t.y2);
        const L = hyp(t.x2 - t.x, t.y2 - t.y),
          m = Math.max(2, Math.round((n * L) / 390));
        for (let i = 0; i < m; i++) {
          const q = (i + 0.5) / m;
          flTongue(t.x + (t.x2 - t.x) * q, t.y + (t.y2 - t.y) * q + 3, 6 + u * 4, i % 2 ? h : h * 0.7, i % 2 ? "#ff7a2c" : "#ffb52e", i * 2 + t.id);
        }
      },
    },
    blaze: {
      over: 1,
      life: 0.6,
      cap: 1,
      draw(t) {
        g.globalAlpha = t.a * cl(t.l / 0.6, 0, 1) * 0.55;
        box("#ff7a2c", XL, t.y - t.h / 2, XR - XL, t.h, 2);
        for (let i = 0; i < 9; i++) flTongue(XL + ((i + 0.5) * (XR - XL)) / 9, t.y + t.h / 2, 22, t.h * (i % 2 ? 0.9 : 0.65), i % 2 ? "#ffb52e" : "#ffe07a", i * 2);
      },
    },
  },
  kid: {
    art(s, an) {
      g.rotate(an + Math.PI / 2);
      flTongue(0, 4, 4, 12, "#ff8a3c", s.id);
      el(0, 2, 2, 2.4, "#fff0b0");
    },
  },
  art(s, an) {
    g.rotate(an);
    for (const q of [-1, 0, 1]) poly(q ? "#b0301c" : "#ff7a3c", 8, q * 3, -14, q * 9 + Math.sin(T * 11 + q) * 3, -9, q * 5);
    el(3, 0, 7.5, 7, "#7a1c10");
    el(3.5, 0, 5.8, 5.4, "#ff8a3c");
    el(4.5, -0.8, 3, 2.7, "#fff0b0");
  },
});

/* ---------- Fire snare ---------- */
// everyone inside a closed rope burns. P: its corners
function s6Loop(s, w, P, m = 1) {
  let a = 0;
  for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2) a += P[j] * P[i + 1] - P[i] * P[j + 1];
  a = Math.abs(a / 2);
  if (a < 700 || !can(s.k, "loop", 8)) return 0;
  const k = s.k,
    x = P.reduce((q, v, i) => q + (i % 2 ? 0 : v), 0) / (P.length / 2),
    y = P.reduce((q, v, i) => q + (i % 2 ? v : 0), 0) / (P.length / 2),
    inside = () =>
      foes.filter((e) => {
        if (e.dead) return 0;
        if (s6In(P, e.x, e.y)) return 1;
        for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2) if (segD(e.x, e.y, P[j], P[j + 1], P[i], P[i + 1]) < e.r) return 1;
      }),
    n = (cs.loops = (cs.loops || 0) + 1),
    d = s.d * w.loop * m * (w.tight ? 1 + w.tight * cl(1 - a / 40000, 0, 1) : 1) * (1 + (w.knots || 0) * Math.min(6, n - 1)),
    go = (z, q) => {
      put(k, "loop", { x, y, P, q });
      sfx(q ? "meteor" : "boom_big", { x });
      const L = inside();
      for (const e of L) {
        sting(k, e, d * z, { re: 1, aff: 1 });
        if (w.held && !e.dead) e.weak = 1;
        if (w.gather && !e.dead && e.k != "boss") push(e, 30);
      }
      if (w.crowded && L.length >= 5) blast(k, x, y, d * w.crowded, 90, { big: 1 });
      return L.length;
    };
  go(1);
  fxQuake(4);
  if (w.again) soon(0.4, () => go(w.again, 1));
  if (w.lend)
    for (const q of shots)
      if (q.k != k && !q.sub && !q.one.lend && s6In(P, q.x, q.y)) {
        q.one.lend = 1;
        pump(q, 1 + w.lend);
        ring(q.x, q.y, q.r + 16, "#ffd45e");
      }
  if (w.brood) for (let i = 0; i < w.brood; i++) child({ k, x, y, d: s.d }, (i * TAU) / w.brood + 0.4, 0.25, { max: 1 });
  if (w.ground && thingsOf(k, "ash").length < 4) put(k, "ash", { x, y, r: cl(Math.sqrt(a) * 0.45, 26, 80), d: s.d * w.ground });
  return 1;
}
spell("snare", {
  cl: "flame",
  n: "Fire snare",
  rn: "Snare",
  c: "#a8402a",
  col: "#ffc04a",
  i: S6I.snare,
  t: "Pulls a burning rope behind it. When the rope crosses itself, everyone inside the loop burns.",
  tier: 2,
  base: { cnt: 1, mul: 1.7, sz: 1.1, loop: 1, bnc: 3 },
  icons: { loop: S6I.snare, tight: I.ring, held: I.shield, again: I.loop, ropeb: FI.track, ground: FI.patch, knots: S6I.snare, lend: I.arrow, brood: I.fork, last: S6I.snare, crowded: I.sun, tangle: S6I.snare, gather: I.arrow, share: I.orbs, whip: I.zig, sky: S6I.snare },
  tree: [
    [
      "Loop",
      ["Hot rope", "Loops do 120% damage instead of 100%", { loop: 0.2 }],
      ["Tight loop", "Small loops hit harder, up to 50%", { tight: 0.5 }],
      ["Tied hands", "Enemies caught in a loop hit half as hard", { held: 1 }],
      ["Knots", "Each loop of a cast is 10% stronger than the one before, up to 6", { knots: 0.1 }],
      ["Double knot", "Each loop burns a second time for 50%", { again: 0.5 }],
    ],
    [
      "Rope",
      ["Long rope", "+2 bounces", { bnc: 2 }],
      ["Rope burn", "The rope itself burns each enemy it touches once, for 25%", { ropeb: 0.25 }],
      ["Scorched ground", "A loop leaves fire in its middle that hurts those who step through for 40%", { ground: 0.4 }],
      ["Longer rope", "+2 bounces", { bnc: 2 }],
      ["Last knot", "At its end the rope ties itself to where it began and closes one last loop", { last: 1 }],
    ],
    [
      "Catch",
      ["Lent heat", "Your other spells inside a closing loop hit 20% harder, once per shot", { lend: 0.2 }],
      ["Singed", "Enemies caught in a loop take 10% more damage from everything", { mark: 0.1 }],
      ["Sparks", "Each loop throws 3 flames out of its middle for 25%", { brood: 3 }],
      ["More sparks", "2 more flames", { brood: 2 }],
      ["Full net", "A loop around 5 or more enemies bursts in its middle for 70%", { crowded: 0.7 }],
    ],
    [
      "Wild",
      ["Tangle", "Its rope also closes a loop when it crosses the path of your first shot", { tangle: 1 }],
      ["Heave", "Each loop drags the enemies in it back up the board", { gather: 1 }],
      ["Lead rope", "After each loop it turns to the closest enemy", { whip: 1 }],
      ["Shared fire", "Enemies in a loop feel 25% of what the others in it suffer, for this cast", { share: 0.25 }],
      ["Noose of the sky", "When the cast ends, a rope of fire ties all its corners together and burns everyone inside for 80%", { sky: 0.8 }],
    ],
  ],
  show: [["Loop damage", (w, k) => power(k) * w.loop, (v) => fmt(v)]],
  tail: 0,
  spawn(s) {
    s.m.v = [s.x, s.y];
  },
  step(s, w) {
    const m = s.m,
      v = m.v || (m.v = [s.x, s.y]);
    if (s.tr.length < 4 && m.lx != null && hyp(s.x - m.lx, s.y - m.ly) > 60) return ((m.v = [s.x, s.y]), (m.lx = s.x), (m.ly = s.y));
    m.lx = s.x;
    m.ly = s.y;
    const n = v.length,
      ax = v[n - 2],
      ay = v[n - 1];
    if (w.ropeb)
      for (const e of foes)
        if (!e.dead && !m["r" + e.id] && n > 2 && segD(e.x, e.y, v[n - 4], v[n - 3], ax, ay) < e.r + 4) {
          m["r" + e.id] = 1;
          sting(s.k, e, s.d * w.ropeb);
        }
    let P = null;
    for (let i = 0; i + 5 < n && !P; i += 2) {
      const q = s6X(ax, ay, s.x, s.y, v[i], v[i + 1], v[i + 2], v[i + 3]);
      if (!q) continue;
      P = [...q, ...v.slice(i + 2)];
      m.v = [...v.slice(0, i + 2), ...q];
    }
    const p = !P && w.tangle && cs.lead != s && cs.path;
    if (p && !m.tg && n > 2) {
      let a = -1;
      for (let i = 0; i + 3 < p.length; i += 24) if (hyp(p[i] - v[0], p[i + 1] - v[1]) > 80 && hyp(p[i] - s.x, p[i + 1] - s.y) < 26) a = i;
      if (a > 0) {
        m.tg = 1;
        P = [...v, s.x, s.y];
        for (let i = a; i > 0; i -= Math.max(24, (((a / 3 / 12) | 0) + 1) * 3)) P.push(p[i], p[i + 1]);
        m.v = [s.x, s.y];
      }
    }
    if (!P || !s6Loop(s, w, P)) return;
    if (w.share) {
      const L = foes.filter((e) => !e.dead && s6In(P, e.x, e.y));
      if (L.length > 1) link(L, w.share, s.k);
    }
    if (w.whip) {
      const e = nearest(s.x, s.y, null, 600);
      if (e) {
        turnTo(s, e);
        m.v = [...m.v, s.x, s.y];
      }
    }
  },
  bounce(s, w) {
    s6Corner(s);
    if (w.sky && can(s.k, "corner", 16)) put(s.k, "peg", { x: s.x, y: s.y });
  },
  exit(s, w) {
    if (w.last && !s.m.done && s.m.v?.length >= 4) {
      s.m.done = 1;
      s6Loop(s, w, [...s.m.v, s.x, Math.min(s.y, K)]);
    }
  },
  end(w, k) {
    if (!w.sky) return;
    // the outer line around all corners
    const L = thingsOf(k, "peg").map((t) => [t.x, t.y]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    if (L.length < 3) return;
    const half = (Q) => {
      const h = [];
      for (const p of Q) {
        while (h.length > 1 && (h[h.length - 1][0] - h[h.length - 2][0]) * (p[1] - h[h.length - 2][1]) - (h[h.length - 1][1] - h[h.length - 2][1]) * (p[0] - h[h.length - 2][0]) <= 0) h.pop();
        h.push(p);
      }
      h.pop();
      return h;
    };
    const P = [...half(L), ...half([...L].reverse())].flat();
    if (P.length < 6) return;
    showAt(P.reduce((a, v, i) => a + (i % 2 ? v : 0), 0) / (P.length / 2), () => {
      put(k, "loop", { x: P[0], y: P[1], P });
      sfx("boom_big");
      fxQuake(8);
      for (const e of [...foes]) if (!e.dead && s6In(P, e.x, e.y)) sting(k, e, power(k) * w.sky, { re: 1, aff: 1 });
    });
  },
  trail(s) {
    const v = s.m.v;
    if (!v) return;
    g.globalAlpha = 0.75;
    ln("#7a2410", 5, ...v, s.x, s.y);
    ln("#ffc04a", 2, ...v, s.x, s.y);
  },
  things: {
    peg: {
      cap: 16,
      draw(t) {
        g.globalAlpha = t.a * 0.8;
        el(t.x, t.y, 4.5, 4.5, "#7a2410");
        el(t.x, t.y, 2.6, 2.6, "#ffd45e");
      },
    },
    ash: {
      cap: 4,
      steps: 1,
      walks: 1,
      walk: (t, e) => sting(t.k, e, t.d, { aff: 1 }),
      draw(t) {
        el(t.x, t.y, t.r, t.r * 0.6, "#2a0c08aa");
        el(t.x, t.y, t.r * 0.7, t.r * 0.4, "#a8300f99");
        for (let i = 0; i < 4; i++) flTongue(t.x + (i - 1.5) * t.r * 0.4, t.y + (i % 2 ? 6 : -3), 5, i % 2 ? 17 : 12, "#ffb52e", t.id + i * 2);
      },
    },
    loop: {
      cap: 8,
      life: 0.55,
      draw(t) {
        const q = cl(t.l / 0.55, 0, 1),
          P = t.P;
        g.globalAlpha = q * (t.q ? 0.4 : 0.6);
        poly("#ff7a2c", ...P);
        g.globalAlpha = q;
        ln("#ffe07a", 2 + 6 * q, ...P, P[0], P[1]);
      },
    },
  },
  kid: {
    art(s, an) {
      g.rotate(an + Math.PI / 2);
      flTongue(0, 4, 4, 12, "#ffb52e", s.id);
    },
  },
  art() {
    g.rotate(T * 7);
    circ(0, 0, 8, "#7a2410", 5);
    circ(0, 0, 8, "#ffc04a", 2.4);
    el(8, 0, 3.6, 3.6, "#fff0b0");
  },
});

/* ---------- Volcano ---------- */
const s6Cone = (k) => thingsOf(k, "cone");
function s6Grow(t, w, n) {
  const a = t.lv;
  t.lv = Math.min(10, t.lv + n);
  t.up = T;
  if (a < 10 && t.lv >= 10) {
    ring(t.x, t.y, 80, "#ffd45e", 1);
    sfx("rune", { x: t.x });
  }
}
// one rock that flies in an arc and lands on x, y
function s6Rock(k, t, x, y, d, r, big) {
  put(k, "rock", { x, y, fx: t.x, fy: t.y - 26, big: big ? 1 : 0 });
  soon(0.42, () => {
    const w = WS[k];
    if (!w) return;
    blast(k, x, y, d, r, { big, aff: 1 });
    if (w.pool && can(k, "pool", 4)) put(k, "pool", { x, y, r: 28, d: d * w.pool });
    if (w.skip && !big && can(k, "skip", 8)) {
      const e = nearest(x, y, null, 220);
      if (e) child({ k, x, y, d }, s6V(x, y, e.x, e.y), 0.5, { max: 0, r: 6, life: 1 });
    }
  });
}
function s6Erupt(t, w, n, m = 1) {
  const R0 = (190 + t.lv * 14) * (1 + (w.far || 0)),
    L = foes.filter((e) => !e.dead && hyp(e.x - t.x, e.y - t.y) < R0).sort((a, b) => hyp(a.x - t.x, a.y - t.y) - hyp(b.x - t.x, b.y - t.y)),
    d = power(t.k) * w.rock * m;
  t.up = T;
  fxChips(t.x, t.y - 24, "#ffb52e", 8, 360, -Math.PI / 2, 1.2, 5);
  sfx("meteor", { x: t.x });
  if (!L.length) return;
  for (let i = 0; i < Math.min(12, n); i++)
    soon(i * 0.06, () => {
      const e = L[i % L.length];
      s6Rock(t.k, t, cl(e.x + rr(-8, 8), 20, W - 20), e.y + rr(-6, 6), d, 40);
    });
}
spell("volcano", {
  cl: "flame",
  n: "Volcano",
  rn: "Magma",
  c: "#7a3030",
  col: "#ff6a3c",
  i: S6I.volcano,
  t: "Raises a volcano where it first lands, for the whole stage. Every spell that touches it makes it grow. It erupts after each cast.",
  tier: 3,
  base: { cnt: 1, mul: 1.5, sz: 1.5, rocks: 2, rock: 0.42, mounts: 1 },
  icons: { rock: S6I.rock, rocks: S6I.rock, far: I.ring, slope: FI.patch, feast: I.skull, giant: S6I.rock, pool: FI.patch, skip: I.zig, charge: I.arrow, rumble2: S6I.volcano, rumble: S6I.volcano, quick: I.loop, mounts: S6I.volcano, vent: I.fork, obs: I.gem, shake: I.swirl, river: FI.track, doom: S6I.volcano },
  tree: [
    [
      "Magma",
      ["Heavy rocks", "Rocks do 50% damage instead of 42%", { rock: 0.08 }],
      ["Far throw", "Rocks fly 30% farther", { far: 0.3 }],
      ["Hot slopes", "Enemies that step past the volcano take 50% damage", { slope: 0.5 }],
      ["Fed by the dead", "It grows by half a step for each enemy that dies near it", { feast: 0.5 }],
      ["Great rock", "Fully grown, it also throws one great rock at the thickest crowd for 150%", { giant: 1.5 }],
    ],
    [
      "Rocks",
      ["More rocks", "+1 rock per eruption", { rocks: 1 }],
      ["Puddles", "Up to 4 rocks leave burning ground that hurts for 50% of their damage at the next step", { pool: 0.5 }],
      ["Skipping rocks", "A rock that lands throws a piece at the next enemy for 50% of its damage, up to 8 per cast", { skip: 1 }],
      ["Rock fall", "+1 rock per eruption", { rocks: 1 }],
      ["Second burst", "Half a second later it erupts again with half as many rocks", { rumble2: 1 }],
    ],
    [
      "Fault",
      ["Hot stone", "Your other spells that touch it fly on 14% stronger, once per shot", { charge: 0.14 }],
      ["Quick growth", "Each touch makes it grow twice as much", { quick: 1 }],
      ["Rumble", "Each touch throws a rock at once, up to 5 per cast", { rumble: 5 }],
      ["Heavy core", "15% more damage", { mul: 0.15 }],
      ["Twin peaks", "A second volcano can stand on the board", { mounts: 1 }],
    ],
    [
      "Wild",
      ["Side vents", "At each bounce a hot vent spits a flame at the closest enemy for 25%", { vent: 0.25 }],
      ["Black glass", "A frost spell that touches the volcano makes its next eruption 40% stronger, once per cast", { obs: 0.4 }],
      ["Tremor", "Each eruption shoves enemies close to the volcano back up the board", { shake: 1 }],
      ["Lava river", "When it erupts, lava runs straight down from it and burns all in its way for 60%", { river: 0.6 }],
      ["The mountain breaks", "Fully grown, its 3rd eruption from then on hits everyone on the board for 150%, and it starts small again", { doom: 1.5 }],
    ],
  ],
  show: [
    ["Rock damage", (w, k) => power(k) * w.rock, (v) => fmt(v)],
    ["Rocks", (w) => w.rocks, String],
  ],
  drip: ["#ff8a3c", 0.35],
  bounce(s, w, b) {
    if (b.t != "foe") s6Raise(s, w);
    if (!w.vent) return;
    const e = nearest(s.x, s.y, null, 380);
    if (e && can(s.k, "vent", 8)) child(s, s6V(s.x, s.y, e.x, e.y), w.vent, { max: 0 });
  },
  hit(s, w) {
    s6Raise(s, w);
  },
  death(e, w) {
    if (!w.feast) return;
    for (const k of acts()) if (WS[k] == w) for (const t of s6Cone(k)) if (hyp(e.x - t.x, e.y - t.y) < 130) s6Grow(t, w, w.feast);
  },
  end(w, k) {
    const L = s6Cone(k);
    if (!L.length) return;
    showAt(midY(L), () => {
      for (const t of L) {
        const n = w.rocks + ((t.lv / 2) | 0),
          m = 1 + (t.ob ? w.obs || 0 : 0);
        t.ob = 0;
        s6Erupt(t, w, n, m);
        if (w.rumble2) soon(0.5, () => s6Erupt(t, w, Math.ceil(n / 2), m));
        if (w.shake) for (const e of within(t.x, t.y, 110)) push(e, 44);
        if (w.river) {
          put(k, "river", { x: t.x, y: t.y + 14, x2: t.x, y2: K - 24 });
          cut(k, t.x, t.y, t.x, K - 20, power(k) * w.river * m, { w: 16, quiet: 1 });
        }
        if (t.lv < 10) continue;
        const c = w.giant && crowd(90);
        if (c) soon(0.25, () => s6Rock(k, t, c.x, c.y, power(k) * w.giant * m, 88, 1));
        if (!w.doom || (t.ct = (t.ct || 0) + 1) < 3) continue;
        t.ct = 0;
        t.lv = 1;
        soon(0.6, () => {
          fxQuake(12);
          fxWave(t.x, t.y, 520, "#ff8a3c", 0.8, 18);
          sfx("boom_big", { x: t.x });
          for (const e of [...foes]) if (!e.dead) sting(k, e, power(k) * w.doom, { re: 1, aff: 1 });
        });
      }
    });
  },
  things: {
    cone: {
      r: 24,
      cap: 2,
      steps: 99,
      walks: 1,
      touch(t, s, w) {
        if (s.sub) return;
        s6Grow(t, w, w.quick ? 2 : 1);
        puff(t.x, t.y - 20, "#ffb52e", 4, 120);
        if (w.obs && WS[s.k]?.cl == "frost") t.ob = 1;
        if (w.charge && s.k != t.k && !s.one.charge) {
          s.one.charge = 1;
          pump(s, 1 + w.charge);
          ring(s.x, s.y, s.r + 14, "#ff8a3c");
        }
        if (w.rumble && can(t.k, "rumble", w.rumble)) s6Erupt(t, w, 1);
      },
      walk(t, e, w) {
        if (w.slope) sting(t.k, e, power(t.k) * w.slope, { aff: 1 });
      },
      draw(t) {
        const u = Math.max(0, 1 - (T - (t.up ?? -9)) / 0.4),
          z = (0.62 + t.lv * 0.06) * (1 + u * 0.1) * Math.min(1, t.age * 4),
          f = t.lv >= 10;
        el(t.x, t.y + 14 * z, 36 * z, 10 * z, "#120a1c66");
        g.translate(t.x, t.y + 14 * z);
        g.scale(z, z);
        poly("#1c1014", -36, 2, -15, -40, 15, -40, 36, 2);
        poly("#4a2a2e", -31, 0, -12, -37, 12, -37, 31, 0);
        poly("#6b3a38", -31, 0, -12, -37, -3, -37, -12, 0);
        const h = 6 + t.lv * 2.6;
        poly("#ff6a2c", -8, -37, 8, -37, 5, -37 + h, 1, -30 + h * 0.6, -3, -37 + h * 1.15);
        el(0, -37, 12, 4, "#3a120a");
        el(0, -37, 9, 2.8, f ? "#fff0b0" : "#ffb52e");
        if (f || u) for (let i = 0; i < 3; i++) flTongue((i - 1) * 6, -36, 4, 12 + u * 16, i % 2 ? "#ffe07a" : "#ff8a2c", i * 2);
        add(1);
        glow("#ff7a2c", 0, -36, 18 + t.lv * 2 + u * 20, (0.4 + 0.4 * u) * t.a);
      },
    },
    rock: {
      over: 1,
      life: 0.42,
      cap: 14,
      draw(t) {
        const q = 1 - cl(t.l / 0.42, 0, 1),
          x = t.fx + (t.x - t.fx) * q,
          y = t.fy + (t.y - t.fy) * q - Math.sin(Math.PI * q) * 90,
          r = t.big ? 19 : 8;
        if (t.off) return;
        el(t.x, t.y, r * (0.5 + q * 0.5), r * 0.4, "#120a1c66");
        g.translate(x, y);
        g.rotate(T * 8 + t.id);
        g.scale(r / 10, r / 10);
        poly("#2a120c", 11, 1, 6, 9, -4, 10, -11, 2, -8, -7, 1, -11, 9, -7);
        poly("#ff7a2c", 8, 1, 4, 6, -3, 7, -8, 1, -5, -5, 1, -8, 6, -5);
        el(-1, -1, 3, 3, "#ffe07a");
      },
    },
    pool: {
      cap: 4,
      steps: 1,
      walks: 1,
      walk: (t, e) => sting(t.k, e, t.d),
      draw(t) {
        el(t.x, t.y, t.r, t.r * 0.6, "#3a120a");
        el(t.x, t.y, t.r * 0.75, t.r * 0.42, "#e0521c");
        el(t.x - 4, t.y - 1, t.r * 0.3, t.r * 0.16, "#ffd45e");
      },
    },
    river: {
      life: 0.8,
      cap: 2,
      r: 12,
      draw(t) {
        const q = Math.min(1, t.age * 4),
          y = t.y + (t.y2 - t.y) * q;
        ln("#5a1c0c", 26, t.x, t.y, t.x, y);
        ln("#ff6a2c", 17, t.x, t.y, t.x, y);
        ln("#ffd45e", 6, t.x, t.y, t.x, y);
      },
    },
  },
  kid: {
    art() {
      poly("#5a1c0c", 6, 0, 2, 6, -5, 4, -5, -4, 2, -6);
      poly("#ff8a3c", 4, 0, 1, 4, -3, 2.5, -3, -2.5, 1, -4);
    },
  },
  art() {
    g.rotate(T * 5);
    poly("#2a120c", 11, 1, 6, 9, -4, 10, -11, 2, -8, -7, 1, -11, 9, -7);
    poly("#6b3a38", 9, 1, 5, 7, -3, 8, -9, 1, -6, -6, 1, -9, 7, -6);
    ln("#ffb52e", 2, -7, -2, -1, 1, 1, -6);
    ln("#ffb52e", 2, -1, 1, 4, 5);
  },
});
function s6Raise(s, w) {
  if (s.m.set) return;
  s.m.set = 1;
  const L = s6Cone(s.k);
  if (L.length >= w.mounts || L.some((t) => hyp(t.x - s.x, t.y - s.y) < 90)) return L[0] && s6Grow(L[0], w, 1);
  const t = put(s.k, "cone", { x: cl(s.x, XL + 34, XR - 34), y: cl(s.y, FT + 50, K - 90), lv: 1, by: s });
  if (!t) return;
  fxQuake(5);
  fxChips(t.x, t.y, "#8a5a50", 10, 240, -Math.PI / 2, 2, 5);
  sfx("boom", { x: t.x });
}

/* ---------- Fire wyrm ---------- */
const s6Nest = (k) => thingsOf(k, "nest")[0] || put(k, "nest", { x: XL + 24, y: K - 26, g: 0 });
spell("wyrm", {
  cl: "flame",
  n: "Fire wyrm",
  rn: "Wyrm",
  c: "#8a2030",
  col: "#ff5a3c",
  i: S6I.wyrm,
  t: "Its long body burns all it slides over. Every kill of a stage makes it longer, until the stage ends.",
  tier: 4,
  base: { cnt: 1, mul: 1.9, sz: 1.5, bnc: 1, body: 10, coil: 0.24, grow: 18 },
  icons: { body: S6I.wyrm, coil: I.flame, grow: I.arrow, moult: S6I.wyrm, breath: I.fan, ride: I.star, feed: I.orbs, eggs: S6I.egg, heads: I.fork, sear: I.ring, nest: S6I.egg, tailw: I.swirl, ring: I.ring, scale: I.shield, dive: I.loop, ouro: S6I.snare },
  most: 3,
  tree: [
    [
      "Body",
      ["Long body", "3 segments longer", { body: 3 }],
      ["Hot scales", "Its body burns for 29% each time instead of 24%", { coil: 0.05 }],
      ["Searing", "Enemies its body touches take 8% more damage from everything", { sear: 0.08 }],
      ["Great hunger", "Can grow by 28 segments in a stage instead of 18", { grow: 10 }],
      ["Shed skin", "When it ends, its whole body bursts into flame for 60%", { moult: 0.6 }],
    ],
    [
      "Head",
      ["Strong jaws", "15% more damage", { mul: 0.15 }],
      ["Fire breath", "After each bounce it breathes fire ahead for 35%, up to 8 times", { breath: 0.35 }],
      ["Restless", "+2 bounces", { bnc: 2 }],
      ["Hunter", "Turns to an enemy at each bounce", { home: 1 }],
      ["Dragon breath", "Its breath reaches twice as far and burns for 25% more", { breath: 0.09, long: 1 }],
    ],
    [
      "Brood",
      ["Hot back", "Your other spells that touch its head fly on 15% stronger, once per shot", { ride: 0.15 }],
      ["Shared meal", "Kills by your other spells make it grow too", { feed: 1 }],
      ["Eggs", "Every 3rd kill hatches a small wyrm that hunts for 30%, up to 4 per cast", { eggs: 0.3 }],
      ["Warm nest", "It starts each stage 6 segments longer", { nest: 6 }],
      ["Two heads", "A second wyrm flies the mirrored way at 50% strength", { heads: 0.5 }],
    ],
    [
      "Wild",
      ["Lashing tail", "At each bounce its tail whips everyone near it for 30%", { tailw: 0.3 }],
      ["Armoured", "While longer than 15 segments it flies through enemies instead of bouncing off", { scale: 1 }],
      ["Undying", "If it falls out at the bottom it turns around once", { ret: 1 }],
      ["Constrict", "An enemy touched by its body 3 times in a cast is squeezed for 50%", { ring: 0.5 }],
      ["World eater", "When it ends, a giant wyrm rises along its whole path and burns everyone on it for 60%", { ouro: 0.6 }],
    ],
  ],
  show: [
    ["Body damage", (w, k) => power(k) * w.coil, (v) => fmt(v)],
    ["Segments", (w) => w.body, String],
  ],
  tail: 0,
  spawn(s, w) {
    const n = s6Nest(s.k);
    if (n && w.nest && !n.warm) ((n.warm = 1), (n.g += w.nest));
    s.m.h = [s.x, s.y];
    s.m.v = [s.x, s.y];
    if (w.ride) s6Hub(s, s.r + 8);
    if (w.heads && !s.m.duo) {
      const q = twin(s, -Math.PI - Math.atan2(s.vy, s.vx), w.heads);
      if (q) q.m = { duo: 1, h: [s.x, s.y], v: [s.x, s.y] };
    }
  },
  step(s, w, dt) {
    const m = s.m,
      h = m.h || [s.x, s.y],
      len = w.body + (m.duo ? 0 : s6Nest(s.k)?.g || 0),
      far = hyp(s.x - h[0], s.y - h[1]);
    m.len = len;
    if (far > 11) m.h = [s.x, s.y, ...h].slice(0, len * 2);
    if ((m.t = (m.t || 0) - dt) > 0) return;
    m.t = 0.1;
    const H = m.h || h;
    for (const e of [...foes]) {
      if (e.dead || T - (m["t" + e.id] ?? -9) < 0.32) continue;
      for (let i = 4; i < H.length; i += 2) {
        if (hyp(H[i] - e.x, H[i + 1] - e.y) > e.r + 9) continue;
        if (!can(s.k, "coil" + e.id, 8)) break;
        m["t" + e.id] = T;
        if (w.sear) vuln(e, "sear", w.sear);
        sting(s.k, e, s.d * w.coil, { aff: 1 });
        if (w.ring && !e.dead && (m["n" + e.id] = (m["n" + e.id] || 0) + 1) == 3) {
          sting(s.k, e, s.d * w.ring);
          ring(e.x, e.y, e.r + 14, "#ff5a3c", 1);
        }
        break;
      }
    }
    if (w.scale) s.pc = len > 15 ? 99 : Math.min(s.pc, w.prc);
  },
  bounce(s, w) {
    s6Corner(s);
    const H = s.m.h || [];
    if (w.breath && can(s.k, "breath", 8)) {
      const a = Math.atan2(s.vy, s.vx),
        r = w.long ? 190 : 100;
      put(s.k, "breath", { x: s.x, y: s.y, an: a, z: r });
      sfx("meteor", { x: s.x, v: 0.5 });
      for (const e of [...foes]) {
        const d = hyp(e.x - s.x, e.y - s.y),
          q = s6V(s.x, s.y, e.x, e.y) - a;
        if (!e.dead && d < r + e.r && Math.abs(Math.atan2(Math.sin(q), Math.cos(q))) < 0.45) sting(s.k, e, s.d * w.breath, { re: 1, aff: 1 });
      }
    }
    if (w.tailw && H.length > 8 && can(s.k, "tailw", 10)) {
      const x = H[H.length - 2],
        y = H[H.length - 1];
      ring(x, y, 50, "#ff8a3c", 1);
      for (const e of within(x, y, 50)) sting(s.k, e, s.d * w.tailw);
    }
  },
  death(e, w, o) {
    for (const k of acts()) {
      if (WS[k] != w || (o.w != k && !w.feed)) continue;
      const n = s6Nest(k);
      if (!n) continue;
      if (n.g < w.grow + (w.nest || 0)) n.g++;
      n.up = T;
      n.kl = (n.kl || 0) + 1;
      if (w.eggs && n.kl % 3 == 0 && can(k, "eggs", 4)) child({ k, x: e.x, y: e.y, d: power(k) }, rr(-Math.PI, 0), w.eggs, { max: 3, pc: 2, life: 2.5, r: 6, seen: [e.id] });
    }
  },
  exit(s, w) {
    const H = s.m.h || [];
    if (s.m.end) return;
    s.m.end = 1;
    if (w.moult) {
      const seen = [];
      for (let i = 0; i + 1 < H.length; i += 8) {
        const x = H[i],
          y = H[i + 1];
        soon(i * 0.008, () => {
          put(s.k, "flare", { x, y });
          for (const e of within(x, y, 34)) if (!seen.includes(e.id)) (seen.push(e.id), sting(s.k, e, s.d * w.moult, { aff: 1 }));
        });
      }
      sfx("boom_big", { x: s.x });
    }
    if (w.ouro && !s.m.duo && can(s.k, "ouro", 1)) {
      const P = [...(s.m.v || []), s.x, Math.min(s.y, K - 10)],
        seen = [];
      put(s.k, "giant", { x: P[0], y: P[1], P });
      fxQuake(9);
      for (let i = 0; i + 3 < P.length; i += 2) soon(0.1 + (i / P.length) * 0.8, () => cut(s.k, P[i], P[i + 1], P[i + 2], P[i + 3], s.d * w.ouro, { w: 20, seen, quiet: 1 }));
    }
  },
  trail(s) {
    const H = s.m.h || [],
      n = H.length;
    for (let i = n - 2; i >= 2; i -= 2) {
      const q = 1 - i / (n + 6),
        r = 4 + 5.5 * q;
      if (i % 4) el(H[i], H[i + 1], r + 2, r + 2, "#3a0c10");
      else poly("#ffb52e", H[i] - r - 5, H[i + 1], H[i], H[i + 1] - 3, H[i] + r + 5, H[i + 1], H[i], H[i + 1] + 3);
      el(H[i], H[i + 1], r, r, i % 4 ? "#c22a2c" : "#ff6a3c");
    }
  },
  things: {
    hub: {
      cap: 3,
      touch(t, s, w) {
        if (s.k == t.k || s.sub || s.one.wyrm) return;
        s.one.wyrm = 1;
        pump(s, 1 + (w.ride || 0));
        ring(s.x, s.y, s.r + 14, "#ff8a3c");
      },
      draw() {},
    },
    // a small wyrm asleep beside you: it shows how long the big one has become
    nest: {
      cap: 1,
      steps: 99,
      draw(t, w) {
        const u = Math.max(0, 1 - (T - (t.up ?? -9)) / 0.4),
          n = 5 + Math.min(14, t.g / 2);
        g.translate(t.x, t.y);
        for (let i = 0; i < n; i++) {
          const a = i * 0.62,
            r = 3 + i * 0.75;
          el(Math.cos(a) * r, Math.sin(a) * r * 0.75, 3 + i * 0.1 + u, 3 + i * 0.1 + u, i % 2 ? "#c22a2c" : "#ff6a3c");
        }
        el(Math.cos(n * 0.62) * (3 + n * 0.75), Math.sin(n * 0.62) * (3 + n * 0.75) * 0.75, 4.5, 4, "#ffb52e");
      },
    },
    breath: {
      over: 1,
      life: 0.35,
      cap: 6,
      draw(t) {
        const q = 1 - t.l / 0.35;
        g.translate(t.x, t.y);
        g.rotate(t.an);
        g.globalAlpha = 1 - q;
        for (const [c, m] of [["#c2301c", 1], ["#ff8a2c", 0.8], ["#ffe07a", 0.5]]) {
          const r = t.z * m * (0.4 + 0.6 * q);
          poly(c, 0, 0, r * 0.9, -r * 0.42, r, -r * 0.14, r * 1.06, r * 0.05, r * 0.98, r * 0.2, r * 0.88, r * 0.42);
        }
      },
    },
    flare: {
      over: 1,
      life: 0.4,
      cap: 12,
      draw(t) {
        flTongue(t.x, t.y + 8, 12, 44 * (t.l / 0.4), "#ff7a2c", t.id);
        flTongue(t.x, t.y + 7, 6, 26 * (t.l / 0.4), "#ffe07a", t.id);
      },
    },
    giant: {
      life: 1.1,
      cap: 1,
      draw(t) {
        const P = t.P,
          q = Math.min(1, t.age * 1.3),
          n = Math.max(1, Math.floor((P.length / 2 - 1) * q)),
          L = P.slice(0, (n + 1) * 2);
        g.globalAlpha = cl(t.l * 3, 0, 1);
        ln("#3a0c10", 44, ...L);
        ln("#c22a2c", 36, ...L);
        ln("#ff8a3c", 16, ...L);
        ln("#ffe07a", 5, ...L);
      },
    },
  },
  kid: {
    step(s, w, dt) {
      const e = nearest(s.x, s.y, null, 400);
      if (e) steer(s, e, 5, dt);
    },
    art(s, an) {
      g.rotate(an);
      for (let i = 4; i; i--) el(-i * 4, Math.sin(T * 14 + i) * 2.5, 3.4 - i * 0.4, 3.4 - i * 0.4, i % 2 ? "#c22a2c" : "#ff6a3c");
      el(1, 0, 4.5, 3.6, "#ff8a3c");
      el(2.5, -1, 1, 1, "#1c1014");
    },
  },
  art(s, an) {
    g.rotate(an);
    if (Math.cos(an) < 0) g.scale(1, -1);
    poly("#3a0c10", 15, -1, 8, -9, -4, -9, -9, 0, -4, 9, 8, 7);
    poly("#e03a2c", 13, -1, 7, -7, -3, -7, -7, 0, -3, 7, 7, 5);
    poly("#ffb52e", -2, -6, -13, -13, -7, -3);
    poly("#ffb52e", -2, 6, -13, 11, -7, 3);
    poly("#ffe07a", 13, 0, 5, 2, 7, 5);
    el(5, -3, 1.9, 1.9, "#fff6c8");
    el(5.6, -3, 0.9, 1.4, "#1c1014");
  },
});

/* ---------- Icicles ---------- */
// lets one icicle go: it falls straight down and pierces everyone below
function s6Drop(t, w, m = 1) {
  if (t.gone || t.off) return;
  t.gone = 1;
  const { k, x, y } = t,
    y2 = K - 18,
    wd = 8 * (1 + (w.thick || 0)),
    d = t.d * w.spear * m * (1 + (w.ripe || 0) * Math.min(5, t.old || 0));
  fade(t);
  const fall = (x, z, dl, seen = []) =>
    soon(dl, () => {
      put(k, "fall", { x, y, y2, z });
      sfx("ice", { x, v: 0.6 });
      const n = foes.length;
      for (const e of [...foes])
        if (!e.dead && !seen.includes(e.id) && e.y > y - e.r && Math.abs(e.x - x) < e.r + wd * z) {
          seen.push(e.id);
          const cold = e.frz;
          sting(k, e, d * z, { re: 1, aff: 1 });
          if (w.chilly) frostbite(e, k);
          if (w.impale && cold && !e.dead && can(k, "impale", 8)) {
            sting(k, e, d * z * w.impale);
            for (const q of [0, Math.PI]) child({ k, x: e.x, y: e.y, d: t.d }, q - 0.1, 0.2, { max: 0, life: 0.5, seen: [e.id] });
          }
        }
      if (w.puddle && z == 1 && can(k, "puddle", 5)) put(k, "slick", { x, y: K - 60 - rr(0, 90), r: 30 });
      return n;
    });
  fall(x, 1, 0);
  if (w.pair) for (const q of [-30, 30]) if (x + q > XL + 8 && x + q < XR - 8) fall(x + q, w.pair, 0.12);
  if (w.shake) for (const q of thingsOf(k, "tip")) if (!q.gone && hyp(q.x - x, q.y - y) < 130) soon(0.12, () => s6Drop(q, w, m));
}
spell("icicles", {
  cl: "frost",
  n: "Icicles",
  rn: "Icicle",
  c: "#3f7fa8",
  col: "#9fe8ff",
  i: S6I.spire,
  t: "Hangs an icicle at every bounce. When the cast ends they fall and pierce everyone straight below.",
  tier: 1,
  base: { cnt: 1, mul: 1.7, sz: 1.15, spear: 0.46, bnc: 1 },
  icons: { spear: S6I.spire, thick: S6I.spire, ripe: I.glass, pair: S6I.shard, chilly: I.ice, impale: S6I.spire, puddle: S6I.lake, knock: I.hit, gift: I.star, shake: I.swirl, stay: I.glass, hail: FRI.rain, root: I.line, up: I.arrow, turn: I.zig, cave: S6I.spire },
  tree: [
    [
      "Ice",
      ["Sharp", "Icicles do 56% damage instead of 46%", { spear: 0.1 }],
      ["Thick", "Icicles are 50% wider", { thick: 0.5 }],
      ["Dripping", "An icicle gets 5% stronger with each bounce that follows, up to 5", { ripe: 0.05 }],
      ["High ceiling", "+2 bounces", { bnc: 2 }],
      ["Icefall", "Each icicle brings down a thinner one on both sides for 40%", { pair: 0.4 }],
    ],
    [
      "Frost",
      ["Chill", "Falling icicles chill. Three chills freeze", { chilly: 1 }],
      ["Brittle", "Frozen enemies take 35% more damage from icicles", { vfrz: 0.35 }],
      ["Slick floor", "Up to 5 icicles leave ice in front of you. Enemies that step on it are chilled and take 40%", { puddle: 0.4 }],
      ["Biting cold", "Enemies it hits take 8% more damage from everything", { cold: 0.08 }],
      ["Impale", "A frozen enemy pierced by an icicle is hit again for 80% and splinters fly out to both sides", { impale: 0.8 }],
    ],
    [
      "Knock",
      ["Knocked loose", "Another spell that touches an icicle drops it at once, 30% stronger", { knock: 0.3 }],
      ["Fresh start", "That spell flies on 12% stronger, once per shot", { gift: 0.12 }],
      ["Heavy", "15% more damage", { mul: 0.15 }],
      ["Spares", "The next cast begins with the last 3 icicles hung again", { stay: 3 }],
      ["Shaken", "A falling icicle shakes loose every other one near it, 20% stronger", { shake: 0.2 }],
    ],
    [
      "Wild",
      ["Rooted", "An icicle also grows out of each enemy it hits directly", { root: 1 }],
      ["Upward", "Icicles that hang low shoot up the board instead of down", { up: 1 }],
      ["Frozen beam", "Two icicles at the same height, one on each side, are joined by a beam of ice for 60%, up to 3", { turn: 0.6 }],
      ["Growing back", "An icicle that kills someone hangs itself up again, up to 4 per cast", { hail: 4 }],
      ["Cave-in", "With 8 or more icicles in a cast the whole ceiling comes down on every enemy for 60%", { cave: 0.6 }],
    ],
  ],
  show: [["Icicle damage", (w, k) => power(k) * w.spear, (v) => fmt(v)]],
  drip: ["#c9f3ff", 0.2],
  start(w, k) {
    for (const t of thingsOf(k, "spare")) {
      put(k, "tip", { x: t.x, y: t.y, d: power(k) });
      fade(t);
    }
  },
  bounce(s, w, b) {
    if (b.t == "foe") return;
    const L = thingsOf(s.k, "tip");
    for (const t of L) t.old = (t.old || 0) + 1;
    s6Tip(s.k, s.x, s.y + 4, s.d, w);
  },
  hit(s, w, e) {
    if (w.root && can(s.k, "root", 4)) s6Tip(s.k, e.x, e.y, s.d, w);
  },
  kill(e, w, s) {
    if (s || !w.hail || !can("icicles", "hail", w.hail)) return;
    soon(0.35, () => {
      const t = put("icicles", "tip", { x: e.x, y: e.y, d: power("icicles") * 0.8 });
      if (t && !shots.length) soon(0.25, () => s6Drop(t, w));
    });
  },
  end(w, k) {
    const L = thingsOf(k, "tip").filter((t) => !t.gone);
    if (w.stay) for (const t of L.slice(-w.stay)) put(k, "spare", { x: t.x, y: t.y });
    if (w.cave && (cs.tips || 0) >= 8)
      soon(0.5, () => {
        fxQuake(10);
        sfx("boom_big");
        for (const e of [...foes]) if (!e.dead) (put(k, "fall", { x: e.x, y: Math.max(FT, e.y - 260), y2: e.y, z: 1.6 }), sting(k, e, power(k) * w.cave, { re: 1, aff: 1 }));
      });
    if (!L.length) return;
    showAt(midY(L) + 120, () => L.forEach((t, i) => soon(i * 0.07, () => s6Drop(t, w))));
  },
  things: {
    pip: PIP,
    spare: { cap: 3, steps: 2, draw: (t) => s6TipArt(t.x, t.y, 0.7) },
    tip: {
      cap: 14,
      max: 30,
      r: 15,
      touch(t, s, w) {
        if (!w.knock || s.k == t.k || s.sub || t.gone) return;
        if (w.gift && !s.one.icy) {
          s.one.icy = 1;
          pump(s, 1 + w.gift);
          ring(s.x, s.y, s.r + 14, "#bfefff");
        }
        s6Drop(t, w, 1 + w.knock + (w.shake || 0));
      },
      draw: (t) => s6TipArt(t.x, t.y, Math.min(1, t.age * 5) * (1 + (t.old || 0) * 0.05)),
    },
    slick: {
      cap: 6,
      steps: 1,
      walks: 1,
      walk(t, e, w) {
        sting(t.k, e, power(t.k) * w.puddle);
        frostbite(e, t.k);
      },
      draw(t) {
        el(t.x, t.y, t.r, t.r * 0.5, "#2f6f94");
        el(t.x, t.y, t.r * 0.85, t.r * 0.4, "#8fd6f2");
        ln("#eefaff", 1.5, t.x - 12, t.y - 3, t.x + 4, t.y - 6);
      },
    },
    fall: {
      over: 1,
      life: 0.4,
      cap: 20,
      draw(t) {
        const q = Math.min(1, t.age / 0.24),
          y = t.y + (t.y2 - t.y) * q * q;
        g.globalAlpha = t.a * 0.4;
        ln("#9fe8ff", 9 * t.z, t.x, t.y + (y - t.y) * 0.4, t.x, y);
        g.globalAlpha = t.a;
        s6TipArt(t.x, y, 1.25 * t.z);
      },
    },
  },
  kid: {
    hit: () => "stop",
    art(s, an) {
      g.rotate(an);
      poly("#2f7fb0", 9, 0, -6, -3.5, -6, 3.5);
      poly("#f4fcff", 9, 0, -5, -1.8, -5, 1);
    },
  },
  art(s, an) {
    g.rotate(an);
    poly("#1f5f88", 16, 0, 0, -6, -10, -7, -6, 0, -10, 7, 0, 6);
    poly("#9fe8ff", 14, 0, 0, -4, -7.5, -5, -4, 0, -7.5, 5, 0, 4);
    poly("#ffffff", 14, 0, 0, -4, -7.5, -5, -3, -1);
  },
});
function s6Tip(k, x, y, d, w) {
  const t = put(k, "tip", { x: cl(x, XL + 8, XR - 8), y, d });
  if (!t) return;
  cs.tips = (cs.tips || 0) + 1;
  if (w.turn) {
    const q = thingsOf(k, "tip").find((z) => z != t && !z.gone && Math.abs(z.y - y) < 46 && Math.abs(z.x - x) > (XR - XL) * 0.6);
    if (q && can(k, "beam", 3)) {
      cut(k, q.x, q.y, t.x, t.y, d * w.turn, { w: 11, c: "#9fe8ff" });
      sfx("freeze", { x: GX });
    }
  }
  // one that hangs below most enemies is of no use falling: it shoots up instead
  if (w.up && foes.filter((e) => !e.dead && e.y > y).length < foes.filter((e) => !e.dead && e.y < y && Math.abs(e.x - x) < 60).length && can(k, "up", 6)) {
    t.gone = 1;
    fade(t);
    cut(k, t.x, y, t.x, FT, d * w.spear, { w: 8, c: "#dff6ff" });
  }
  return t;
}
function s6TipArt(x, y, z) {
  poly("#1f5f88", x - 9 * z, y - 9 * z, x + 9 * z, y - 9 * z, x + 4 * z, y + 6 * z, x, y + 23 * z, x - 4 * z, y + 6 * z);
  poly("#8fdcf6", x - 7 * z, y - 8 * z, x + 7 * z, y - 8 * z, x + 3 * z, y + 5 * z, x, y + 20 * z, x - 3 * z, y + 5 * z);
  poly("#f4fcff", x - 6 * z, y - 8 * z, x - z, y - 8 * z, x, y + 18 * z, x - 2.5 * z, y + 4 * z);
}

/* ---------- Snow crystal ---------- */
// arms of ice shoot out of a point. n: bounces gathered
function s6Open(s, w, n, m = 1, x = s.x, y = s.y) {
  const k = s.k,
    arms = w.arms,
    len = (46 + 15 * Math.min(w.full, n)) * (1 + (w.long || 0)) * Math.min(1.2, 0.6 + m * 0.5),
    d = s.d * w.arm * m * (1 + n * (w.dense || 0)),
    a0 = -Math.PI / 2 + (arms % 2 ? 0 : Math.PI / arms);
  put(k, "bloom", { x, y, len, arms, a0, n: 0, bits: Math.min(4, 1 + ((n / 2) | 0)) });
  sfx("prism", { x });
  ring(x, y, len * 0.5, "#dff6ff", 1);
  let hits = 0;
  for (let i = 0; i < arms; i++) {
    const a = a0 + (i * TAU) / arms,
      x2 = x + Math.cos(a) * len,
      y2 = y + Math.sin(a) * len,
      seen = [];
    hits += cut(k, x, y, x2, y2, d, { w: 7, quiet: 1, seen });
    if (w.cold3) for (const id of seen) frostbite(foes.find((e) => e.id == id) || { dead: 1 }, k);
    if (w.needles && can(k, "needles", 12)) child({ k, x: x2, y: y2, d: s.d }, a, w.needles, { max: 1, life: 1, seen });
  }
  return { len, hits, a0 };
}
spell("crystal", {
  cl: "frost",
  n: "Snow crystal",
  rn: "Crystal",
  c: "#5b86c9",
  col: "#c9e4ff",
  i: S6I.crystal,
  t: "Every bounce makes it grow. At the first enemy it hits, it opens into six long arms of ice.",
  tier: 2,
  base: { cnt: 1, mul: 1.9, sz: 1.25, arm: 0.62, arms: 6, full: 8, bnc: 2 },
  icons: { arm: S6I.crystal, long: I.line, dense: I.zig, full: S6I.crystal, arms: S6I.crystal, cold3: I.ice, needles: S6I.shard, lateb: S6I.crystal, mirrorc: I.loop, again: S6I.crystal, seed: I.drop, prismx: I.gem, fract: S6I.crystal, slide: I.zig, glint: I.star, wall: I.line, sky: S6I.crystal },
  tree: [
    [
      "Arms",
      ["Hard ice", "Arms do 74% damage instead of 62%", { arm: 0.12 }],
      ["Long arms", "Arms reach 20% farther", { long: 0.2 }],
      ["Dense", "Each bounce also makes the arms 4% stronger", { dense: 0.04 }],
      ["Big crystal", "Keeps growing for 12 bounces instead of 8", { full: 4 }],
      ["Eight arms", "Opens into 8 arms", { arms: 2 }],
    ],
    [
      "Frost",
      ["Cold arms", "Arms chill. Three chills freeze", { cold3: 1 }],
      ["Needles", "Each arm shoots a needle from its tip for 20%", { needles: 0.2 }],
      ["Brittle", "Frozen enemies take 35% more damage from it", { vfrz: 0.35 }],
      ["Frostnip", "Enemies it hits take 8% more damage from everything", { cold: 0.08 }],
      ["Crystal garden", "Frozen enemies hit by it open into small crystals for 40%, up to 3 per cast", { seed: 0.4 }],
    ],
    [
      "Growth",
      ["Light flakes", "+2 bounces", { bnc: 2 }],
      ["Late bloom", "If it hits no one, it opens at its end", { lateb: 1 }],
      ["Glint", "Your other spells that touch it make it grow as well and get 10% stronger, once per shot", { glint: 0.1 }],
      ["Drifting", "+2 bounces", { bnc: 2 }],
      ["Second bloom", "It flies on after opening and opens once more at the next enemy for 45%", { again: 0.45 }],
    ],
    [
      "Wild",
      ["Mirror bloom", "It also opens on the other side of the board, for 40%", { mirrorc: 0.4 }],
      ["Frozen lines", "Its arms stay until enemies step. Whoever steps through takes 40%", { wall: 0.4 }],
      ["Prism", "Your other spells that meet a fresh arm split a small ice shot off for 30%, up to 6 per cast", { prismx: 0.3 }],
      ["Slow turn", "The open crystal turns once and cuts again between its arms for 45%", { slide: 0.45 }],
      ["Crystal of crystals", "A full-grown crystal opens another one at the tip of every arm for 35%", { fract: 0.35 }],
    ],
  ],
  show: [
    ["Arm damage", (w, k) => power(k) * w.arm, (v) => fmt(v)],
    ["Arms", (w) => w.arms, String],
  ],
  drip: ["#dff2ff", 0.25],
  rmax: 30,
  spawn(s, w) {
    if (w.glint) s6Hub(s, s.r + 10);
  },
  bounce(s, w) {
    const n = (s.m.n = Math.min(w.full, (s.m.n || 0) + 1));
    s.m.up = T;
    if (n == w.full && !s.m.fl) {
      s.m.fl = 1;
      ring(s.x, s.y, 40, "#ffffff", 1);
      sfx("crystal", { x: s.x });
    }
  },
  hit(s, w, e) {
    const m = s.m.op ? w.again || 0 : 1;
    s6Bloom(s, w, m);
    if (w.seed && e.frz && !e.dead)
      for (const q of within(s.x, s.y, 170).filter((q) => q.frz && q != e).slice(0, 3)) if (can(s.k, "seed", 3)) soon(0.15, () => s6Open({ ...s, k: s.k }, w, 1, w.seed, q.x, q.y));
    if (w.again && !s.m.op) {
      s.m.op = 1;
      return "pass";
    }
    return "stop";
  },
  exit(s, w) {
    if (w.lateb && !s.m.op && can(s.k, "late", 2)) {
      s.m.op = 1;
      s.y = Math.min(s.y, K - 90);
      s6Bloom(s, w, 1);
    }
  },
  things: {
    pip: PIP,
    hub: {
      cap: 4,
      touch(t, s, w) {
        if (s.k == t.k || s.sub || s.one.glint || !t.s) return;
        s.one.glint = 1;
        pump(s, 1 + w.glint);
        t.s.m.n = Math.min(w.full, (t.s.m.n || 0) + 1);
        ring(s.x, s.y, s.r + 14, "#dff2ff");
      },
      draw() {},
    },
    line: {
      cap: 12,
      steps: 1,
      walks: 1,
      r: 5,
      touch(t, s, w) {
        if (!w.prismx || s.k == t.k || s.sub || !can(t.k, "prismx", 6)) return;
        child({ k: t.k, x: s.x, y: s.y, d: t.d }, Math.atan2(s.vy, s.vx) + 0.5, w.prismx, { max: 2 });
      },
      walk(t, e, w) {
        if (w.wall) sting(t.k, e, t.d * w.wall, { aff: 1 });
      },
      draw(t, w) {
        if (!w.wall) return;
        ln("#3f6fb0", 5, t.x, t.y, t.x2, t.y2);
        ln("#e6f4ff", 2, t.x, t.y, t.x2, t.y2);
      },
    },
    bloom: {
      over: 1,
      life: 0.7,
      cap: 12,
      draw(t) {
        const q = Math.min(1, t.age * 7),
          r = t.len * q;
        g.translate(t.x, t.y);
        g.rotate(t.a0 + (t.sl ? Math.min(1, t.age * 2.5) * (Math.PI / t.arms) : 0));
        g.globalAlpha = Math.min(1, t.l * 3) * (t.off ? t.a : 1);
        for (let i = 0; i < t.arms; i++) {
          ln("#4f7fc4", 5.5, 0, 0, r, 0);
          ln("#f2f9ff", 2.4, 0, 0, r, 0);
          for (let j = 1; j <= t.bits; j++) {
            const x = (r * j) / (t.bits + 0.6),
              b = r * 0.22 * (1.2 - j / (t.bits + 1.5));
            ln("#c9e4ff", 2, x + b * 0.7, -b, x, 0, x + b * 0.7, b);
          }
          g.rotate(TAU / t.arms);
        }
      },
    },
  },
  kid: {
    hit: () => "stop",
    art(s, an) {
      g.rotate(an);
      poly("#4f7fc4", 9, 0, -5, -3.5, -5, 3.5);
      poly("#ffffff", 9, 0, -4, -1.6, -4, 1);
    },
  },
  art(s, an, w) {
    const n = s.m.n || 0,
      q = n / w.full,
      z = 1 + q * 0.7 + Math.max(0, 0.25 - (T - (s.m.up ?? -9)));
    g.rotate(T * 2.5);
    g.scale(z, z);
    for (let i = 0; i < 6; i++) {
      ln("#3f6fb0", 3.6, 0, 0, 9, 0);
      ln("#f2f9ff", 1.7, 0, 0, 9, 0);
      if (n > 1) ln("#c9e4ff", 1.3, 7.5, -3, 5, 0, 7.5, 3);
      if (n > 4) ln("#c9e4ff", 1.2, 4.5, -2, 3, 0, 4.5, 2);
      g.rotate(TAU / 6);
    }
    el(0, 0, 2.6, 2.6, q >= 1 ? "#ffffff" : "#9fc4ee");
  },
});
function s6Bloom(s, w, m) {
  const n = s.m.n || 0,
    { len, a0 } = s6Open(s, w, n, m),
    { x, y, k } = s,
    q = { k, d: s.d, m: {} };
  fxChips(x, y, "#dff2ff", 6 + n, 260);
  if (n >= w.full) fxQuake(5);
  if (w.wall || w.prismx)
    for (let i = 0; i < w.arms; i++) {
      const a = a0 + (i * TAU) / w.arms;
      put(k, "line", { x, y, x2: x + Math.cos(a) * len, y2: y + Math.sin(a) * len, r: 5, d: s.d, steps: w.wall ? 1 : 0 });
    }
  if (w.mirrorc && can(k, "mirror", 3)) soon(0.12, () => s6Open(q, w, n, w.mirrorc, W - x, y));
  if (w.slide && can(k, "slide", 3))
    soon(0.3, () => {
      const seen = [];
      for (let i = 0; i < w.arms; i++) {
        const a = a0 + ((i + 0.5) * TAU) / w.arms;
        cut(k, x, y, x + Math.cos(a) * len, y + Math.sin(a) * len, q.d * w.arm * w.slide * m, { w: 7, c: "#c9e4ff", seen });
      }
    });
  if (w.fract && n >= w.full && can(k, "fract", 1))
    for (let i = 0; i < w.arms; i++) {
      const a = a0 + (i * TAU) / w.arms;
      soon(0.2 + i * 0.05, () => s6Open(q, { ...w, needles: 0, arms: 6, long: 0 }, 3, w.fract, cl(x + Math.cos(a) * len, 20, W - 20), cl(y + Math.sin(a) * len, FT + 10, K - 20)));
    }
}

/* ---------- Ice statues ---------- */
function s6Break(t, w, m = 1, s) {
  if (t.gone || t.off) return;
  t.gone = 1;
  fade(t);
  const { k, x, y } = t,
    n = w.shards,
    a0 = s ? Math.atan2(s.vy, s.vx) : t.id;
  sfx("ice", { x });
  fxChips(x, y, "#c9f0ff", 10, 260);
  ring(x, y, 34, "#ffffff", 1);
  for (let i = 0; i < n; i++) child({ k, x, y, d: power(k) * m }, a0 + (i * TAU) / n, w.shard, { max: w.skid || 0, life: 0.9, r: 6, pc: w.keen || 0 });
  if (w.cloud) {
    blast(k, x, y, power(k) * w.cloud * m, 62, { aff: 1 });
    for (const e of within(x, y, 62)) frostbite(e, k);
  }
  if (w.domino) for (const q of thingsOf(k, "statue")) if (!q.gone && hyp(q.x - x, q.y - y) < 120) soon(0.14, () => s6Break(q, w, m));
  if (w.release && can(k, "release", 4)) {
    const e = nearest(x, y, null, 500);
    if (e)
      soon(0.1, () => {
        put(k, "ghost", { x, y, x2: e.x, y2: e.y });
        cut(k, x, y, e.x, e.y, power(k) * w.release, { w: 12, c: "#c9f0ff" });
      });
  }
}
spell("statue", {
  cl: "frost",
  n: "Ice statues",
  rn: "Statue",
  c: "#4d93a6",
  col: "#b4f2f0",
  i: S6I.statue,
  t: "Leaves an ice statue where it hits an enemy. The next spell to touch it breaks it into six flying shards.",
  tier: 2,
  base: { cnt: 1, mul: 1.45, sz: 1.2, prc: 2, shards: 6, shard: 0.24, room: 6 },
  icons: { shard: S6I.shard, shards: S6I.shard, skid: I.zig, keen: I.line, cloud: I.ice, room: S6I.statue, trap: I.shield, kick: I.arrow, domino: S6I.statue, taunt: S6I.statue, trophy: I.skull, own: I.loop, release: S6I.statue, twinst: S6I.statue, march: S6I.statue, guard: I.shield, memory: I.loop },
  tree: [
    [
      "Shards",
      ["Sharp shards", "Shards do 29% damage instead of 24%", { shard: 0.05 }],
      ["More shards", "Statues break into 8 shards", { shards: 2 }],
      ["Skidding", "Shards bounce once", { skid: 1 }],
      ["Keen", "Shards fly through 1 enemy", { keen: 1 }],
      ["Cold cloud", "A breaking statue also hits all around it for 45% and chills them", { cloud: 0.45 }],
    ],
    [
      "Gallery",
      ["Long reach", "Flies through 1 more enemy", { prc: 1 }],
      ["Trap", "A statue breaks when an enemy steps past it", { trap: 1 }],
      ["Big gallery", "Up to 9 statues stand at once instead of 6", { room: 3 }],
      ["Heavy ice", "15% more damage", { mul: 0.15 }],
      ["Chain break", "A breaking statue breaks every other one close to it", { domino: 1 }],
    ],
    [
      "Sculptor",
      ["Kickback", "The spell that breaks a statue flies on 14% stronger", { kick: 0.14 }],
      ["Trophies", "Enemies that this spell or its shards kill leave a statue too, up to 3 per cast", { trophy: 3 }],
      ["Numb", "Enemies hit by it or by shards take 8% more damage from everything", { cold: 0.08 }],
      ["Own hand", "It breaks its own older statues as well", { own: 1 }],
      ["Pairs", "Each hit leaves two statues, one on each side of the enemy", { twinst: 1 }],
    ],
    [
      "Wild",
      ["Living ice", "Statues slide toward the closest enemy a little after every cast", { taunt: 1 }],
      ["Set free", "What was inside a broken statue rushes at the closest enemy for 45%, up to 4 per cast", { release: 0.45 }],
      ["Bodyguards", "The first enemy to reach a statue is stopped by it and pushed back up the board", { guard: 1 }],
      ["Memory", "A broken statue stands up again at the end of the cast, once", { memory: 1 }],
      ["Army of ice", "When a cast ends with 5 or more statues, they all march up the board and hit everyone in their way for 90%", { march: 0.9 }],
    ],
  ],
  show: [
    ["Shard damage", (w, k) => power(k) * w.shard, (v) => fmt(v)],
    ["Shards", (w) => w.shards, String],
  ],
  kids: 36,
  drip: ["#c9f0ff", 0.2],
  hit(s, w, e) {
    if (w.twinst) for (const q of [-30, 30]) s6Stand(s.k, e.x + q, e.y + 4, w, s);
    else s6Stand(s.k, e.x, e.y + 4, w, s);
  },
  kill(e, w) {
    if (w.trophy && can("statue", "trophy", w.trophy)) s6Stand("statue", e.x, e.y, w);
  },
  end(w, k) {
    if (w.memory)
      for (const t of thingsOf(k, "stump")) {
        fade(t);
        const q = s6Stand(k, t.x, t.y, w);
        if (q) q.old = 1;
      }
    const L = thingsOf(k, "statue").filter((t) => !t.gone);
    if (w.march && L.length >= 5) {
      showAt(midY(L) - 80, () => {
        sfx("boom_big");
        fxQuake(8);
        for (const t of L) {
          t.gone = 1;
          fade(t);
          put(k, "ghost", { x: t.x, y: t.y, x2: t.x, y2: FT });
          soon(0.15, () => cut(k, t.x, t.y, t.x, FT, power(k) * w.march, { w: 15, quiet: 1 }));
        }
      });
    } else if (w.taunt)
      for (const t of L) {
        const e = nearest(t.x, t.y, null, 900);
        if (!e) continue;
        const a = s6V(t.x, t.y, e.x, e.y);
        t.x = cl(t.x + Math.cos(a) * 40, XL + 16, XR - 16);
        t.y = cl(t.y + Math.sin(a) * 40, FT + 24, K - 60);
      }
  },
  things: {
    pip: PIP,
    statue: {
      r: 17,
      cap: 9,
      steps: 5,
      walks: 1,
      touch(t, s, w) {
        if (s.sub || t.age < 0.12 || t.gone) return;
        if (s.k == t.k && !(w.own && t.steps < 5)) return;
        if (w.kick && s.k != t.k) {
          pump(s, 1 + w.kick);
          ring(s.x, s.y, s.r + 14, "#dffaff");
        }
        if (w.memory && !t.old) put(t.k, "stump", { x: t.x, y: t.y });
        s6Break(t, w, 1, s);
      },
      walk(t, e, w) {
        if (w.guard && !t.gd && !t.gone && e.k != "boss") {
          t.gd = 1;
          push(e, 60);
          ring(t.x, t.y, 30, "#ffffff", 1);
        }
        if (!w.trap || t.gone) return;
        t.gone = 1;
        fade(t);
        fxChips(t.x, t.y, "#c9f0ff", 10, 260);
        sfx("ice", { x: t.x });
        for (const q of within(t.x, t.y, 60)) sting(t.k, q, power(t.k) * w.shard * 3, { aff: 1 });
        if (!e.dead && hyp(e.x - t.x, e.y - t.y) >= 60 + e.r) sting(t.k, e, power(t.k) * w.shard * 3, { aff: 1 });
      },
      draw(t) {
        const q = Math.min(1, t.age * 6);
        el(t.x, t.y + 17, 15, 5, "#0a182066");
        g.translate(t.x, t.y + 17);
        g.scale(q, q);
        s6Figure();
      },
    },
    stump: {
      cap: 6,
      draw(t) {
        el(t.x, t.y + 15, 13, 5, "#2f6f84");
        poly("#b4f2f0", t.x - 9, t.y + 14, t.x - 4, t.y + 5, t.x + 1, t.y + 11, t.x + 6, t.y + 6, t.x + 10, t.y + 14);
      },
    },
    ghost: {
      over: 1,
      life: 0.45,
      cap: 9,
      draw(t) {
        const q = 1 - cl(t.l / 0.45, 0, 1);
        g.globalAlpha = t.a * (1 - q * 0.6);
        g.translate(t.x + (t.x2 - t.x) * q, t.y + (t.y2 - t.y) * q + 17);
        g.scale(1.3, 1.3);
        s6Figure();
      },
    },
  },
  kid: {
    art(s, an) {
      g.rotate(an);
      poly("#2f6f84", 10, 0, 0, -4.5, -8, 0, 0, 4.5);
      poly("#e8ffff", 8, 0, 0, -2.6, -6, 0);
    },
  },
  art(s, an) {
    // a chisel of ice
    g.rotate(an);
    poly("#1f5264", 14, -4, 14, 4, 2, 6, -12, 4, -12, -4, 2, -6);
    poly("#b4f2f0", 12.5, -2.6, 12.5, 2.6, 2, 4, -4, 2.8, -4, -2.8, 2, -4);
    box("#5a4a6a", -12, -3, 8, 6, 2);
    ln("#ffffff", 1.4, 0, -2, 10, -1.5);
  },
});
function s6Figure() {
  poly("#2f6f84", -13, 0, -11, -14, -14, -20, -8, -27, 8, -27, 14, -20, 11, -14, 13, 0);
  poly("#8fdce0", -11, -2, -9, -14, -11.5, -19.5, -7, -25, 7, -25, 11.5, -19.5, 9, -14, 11, -2);
  el(0, -31, 8.5, 8.5, "#2f6f84");
  el(0, -31, 6.8, 6.8, "#b4f2f0");
  poly("#f2ffff", -9, -3, -7.5, -14, -9.5, -19, -6, -23.5, -2, -23.5, -4, -3);
  el(-2.5, -31, 1.2, 1.6, "#1f5264");
  el(2.5, -31, 1.2, 1.6, "#1f5264");
}
function s6Stand(k, x, y, w, by) {
  const L = thingsOf(k, "statue");
  x = cl(x, XL + 16, XR - 16);
  y = cl(y, FT + 24, K - 50);
  if (L.some((t) => hyp(t.x - x, t.y - y) < 26)) return null;
  if (L.length >= w.room) fade(L[0]);
  return put(k, "statue", { x, y, by });
}

/* ---------- Frozen lake ---------- */
const s6N = 6, // tiles across
  s6H = 65, // height of a row
  s6Bits = (b) => [0, 1, 2, 3, 4, 5].filter((i) => b & (1 << i)),
  s6Row = (k, y) => thingsOf(k, "row").find((t) => !t.gone && Math.abs(t.y - y) < s6H * 0.45);
// freezes the tile under x, y. Returns 1 when that filled its row
function s6Tile(s, w, x, y, d = s.d) {
  if (y < FT || y > K - 30 || x < 0 || x >= W) return 0;
  const k = s.k,
    yc = FT + (Math.floor((y - FT) / s6H) + 0.5) * s6H,
    bit = 1 << cl(Math.floor((x / W) * s6N), 0, s6N - 1);
  let t = s6Row(k, yc);
  if (!t) t = put(k, "row", { x: XL, y: yc, x2: XR, y2: yc, r: s6H / 2 - 2, b: 0 });
  if (!t || t.b & bit) return 0;
  t.b |= bit;
  t.up = T;
  t.nb = bit;
  const px = ((Math.log2(bit) + 0.5) * W) / s6N;
  if (w.snap && can(k, "snap", 14)) for (const e of within(px, yc, 24)) sting(k, e, d * w.snap, { aff: 1 });
  if (w.nip) for (const e of within(px, yc, 24)) frostbite(e, k);
  if (s6Bits(t.b).length < s6N - (w.thin || 0)) return 0;
  s6Shatter(t, w, d);
  return 1;
}
function s6Shatter(t, w, d, m = 1) {
  if (t.gone) return;
  t.gone = 1;
  fade(t);
  const { k, y } = t,
    n = (cs.rows = (cs.rows || 0) + 1),
    hit = [];
  put(k, "crash", { x: GX, y });
  sfx("ice", { x: GX });
  sfx("boom_big", { x: GX });
  fxQuake(5);
  for (let i = 0; i < 6; i++) fxChips(XL + ((i + 0.5) * (XR - XL)) / 6, y, "#c4f0ff", 3, 260, -Math.PI / 2, 2, 6);
  for (const e of [...foes])
    if (!e.dead && Math.abs(e.y - y) < s6H / 2 + e.r * 0.7) {
      hit.push(e.id);
      sting(k, e, d * w.crash * m * (1 + (w.combo || 0) * Math.min(4, n - 1)), { re: 1, aff: 1 });
      if (w.deep) freeze(e);
    }
  if (w.geyser) for (let i = 0; i < w.geyser; i++) child({ k, x: XL + ((i + 0.5) * (XR - XL)) / w.geyser, y, d }, -Math.PI / 2 + rr(-0.5, 0.5), 0.25, { max: 1, seen: hit });
  if (w.wave)
    for (const q of [-1, 1])
      soon(0.16, () => {
        for (const e of [...foes]) if (!e.dead && !hit.includes(e.id) && Math.abs(e.y - y - q * s6H) < s6H / 2 + 6) sting(k, e, d * w.wave * m, { aff: 1 });
        rings.push({ x: GX, y: y + q * s6H * 0.6, r: 150, c: "#9fdcff", l: 0.3, m: 0.3 });
      });
  // Leviathan: every third broken row of a stage calls what swims below
  if (w.beast) {
    const q = thingsOf(k, "deep")[0] || put(k, "deep", { x: GX, y: K - 40, n: 0 });
    if (q && (q.c = (q.c || 0) + 1) % 3 == 0)
      soon(0.3, () => {
        put(k, "fish", { x: GX, y });
        sfx("phoenix", { x: GX });
        fxQuake(12);
        for (const e of [...foes]) if (!e.dead && Math.abs(e.y - y) < 190) sting(k, e, d * w.beast, { re: 1, aff: 1 });
      });
  }
}
spell("lake", {
  cl: "frost",
  n: "Frozen lake",
  rn: "Lake",
  c: "#2f6a94",
  col: "#7fd4f5",
  i: S6I.lake,
  t: "The ground it flies over freezes for the whole stage. A full row of ice breaks and hits everyone on it.",
  tier: 3,
  base: { cnt: 1, mul: 1.9, sz: 1.3, crash: 1.1, bnc: 1 },
  icons: { crash: S6I.lake, combo: I.zig, deep: I.ice, geyser: I.fork, wave: FRI.wave, brush: S6I.lake, crack: I.hit, slip: I.swirl, snap: I.hit, nip: I.ice, thin: S6I.lake, skate: I.arrow, rain: FRI.rain, melt: I.flame, other: I.orbs, tide: S6I.lake, beast: S6I.wyrm },
  tree: [
    [
      "Break",
      ["Thick ice", "A breaking row does 135% damage instead of 110%", { crash: 0.25 }],
      ["Snap", "Each tile that freezes hurts who stands on it for 15%, up to 14 tiles per cast", { snap: 0.15 }],
      ["One after another", "Each row broken in the same cast is 25% stronger than the one before, up to 4", { combo: 0.25 }],
      ["Shockwave", "A breaking row also hits the rows next to it for 40%", { wave: 0.4 }],
      ["Icy depths", "A breaking row freezes everyone on it", { deep: 1 }],
    ],
    [
      "Ice",
      ["Long slide", "+1 bounce", { bnc: 1 }],
      ["Wide brush", "Each bounce also freezes the tiles left and right of it", { brush: 1 }],
      ["Slippery", "Enemies that step across a row with 3 or more tiles take 40%", { slip: 0.4 }],
      ["Longer slide", "+2 bounces", { bnc: 2 }],
      ["Thin ice", "A row already breaks with 5 of its 6 tiles", { thin: 1 }],
    ],
    [
      "Skaters",
      ["Gliding", "Your other spells get 4% stronger for each row of ice they cross, up to 4 times", { skate: 0.04 }],
      ["Frost nip", "Tiles chill who stands on them when they freeze", { nip: 1 }],
      ["Ice splinters", "A breaking row throws 3 splinters up the board for 25%", { geyser: 3 }],
      ["Cold feet", "Enemies it hits take 8% more damage from everything", { cold: 0.08 }],
      ["Shared work", "Bounces of your other spells on the ice freeze a tile too", { other: 1 }],
    ],
    [
      "Wild",
      ["Crack", "A direct hit breaks the row under that enemy if it has 4 or more tiles", { crack: 1 }],
      ["Meltwater", "A flame spell that crosses a row makes it steam for 30%, once per row each cast", { melt: 0.3 }],
      ["Snowfall", "At the end of each cast 2 more tiles freeze in the fullest rows", { rain: 2 }],
      ["Tide", "When a row breaks, its ice moves one row up and leaves 2 tiles there", { tide: 2 }],
      ["Leviathan", "Every 3rd row broken in a stage wakes what swims below. It bursts through the ice for 130%", { beast: 1.3 }],
    ],
  ],
  show: [["Row damage", (w, k) => power(k) * w.crash, (v) => fmt(v)]],
  tail: 0.4,
  drip: ["#c9f0ff", 0.2],
  step(s, w) {
    if ((s.m.y ?? -9e3) == -9e3 || hyp(s.x - s.m.x, s.y - s.m.y) > 18) {
      s.m.x = s.x;
      s.m.y = s.y;
      s6Paint(s, w, s.x, s.y);
    }
  },
  bounce(s, w) {
    if (w.brush) for (const q of [-W / s6N, W / s6N]) s6Paint(s, w, s.x + q, s.y);
  },
  hit(s, w, e) {
    if (!w.crack) return;
    const t = thingsOf(s.k, "row").find((t) => !t.gone && Math.abs(t.y - e.y) < s6H / 2);
    if (t && s6Bits(t.b).length >= 4) s6Shatter(t, w, s.d);
  },
  end(w, k) {
    if (!w.rain) return;
    for (let i = 0; i < w.rain; i++) {
      const t = thingsOf(k, "row").filter((t) => !t.gone).sort((a, b) => s6Bits(b.b).length - s6Bits(a.b).length)[0],
        j = t && [0, 1, 2, 3, 4, 5].find((q) => !(t.b & (1 << q)));
      if (j != null) s6Paint({ k, d: power(k) }, w, ((j + 0.5) * W) / s6N, t.y);
    }
  },
  things: {
    pip: PIP,
    row: {
      cap: 26,
      max: 60,
      steps: 99,
      walks: 1,
      touch(t, s, w) {
        if (s.sub || s.k == t.k || !(t.b & (1 << cl(Math.floor((s.x / W) * s6N), 0, 5)))) return;
        if (w.skate && (s.one.lake = (s.one.lake || 0) + 1) <= 4) {
          pump(s, 1 + w.skate);
          if (s.one.lake == 1) ring(s.x, s.y, s.r + 12, "#c9f0ff");
        }
        if (w.other && s.b && can(t.k, "other", 8)) {
          const j = [0, 1, 2, 3, 4, 5].filter((q) => !(t.b & (1 << q))).sort((a, b) => Math.abs((a + 0.5) * (W / s6N) - s.x) - Math.abs((b + 0.5) * (W / s6N) - s.x))[0];
          if (j != null) s6Paint({ k: t.k, d: power(t.k) }, w, ((j + 0.5) * W) / s6N, t.y);
        }
        if (w.melt && WS[s.k]?.cl == "flame" && can(t.k, "melt" + t.id, 1) && can(t.k, "melt", 6)) {
          puff(s.x, t.y, "#ffffff", 8, 120);
          for (const e of [...foes]) if (!e.dead && Math.abs(e.y - t.y) < s6H / 2 && t.b & (1 << cl(Math.floor((e.x / W) * s6N), 0, 5))) sting(t.k, e, power(t.k) * w.melt, { re: 1 });
        }
      },
      walk(t, e, w) {
        if (w.slip && s6Bits(t.b).length >= 3) sting(t.k, e, power(t.k) * w.slip, { aff: 1 });
      },
      draw(t) {
        const cw = W / s6N,
          u = Math.max(0, 1 - (T - (t.up ?? -9)) / 0.35),
          n = s6Bits(t.b).length;
        for (const i of s6Bits(t.b)) {
          const x = i * cw,
            hot = u && t.nb == 1 << i;
          g.globalAlpha = t.a * (0.42 + n * 0.04 + (hot ? u * 0.4 : 0));
          box(hot ? "#d6f4ff" : "#2f7fae", x + 2, t.y - s6H / 2 + 2, cw - 4, s6H - 4, 7);
          g.globalAlpha = t.a * 0.65;
          ln("#a9e4fa", 1.6, x + 10, t.y - 14 + (i % 3) * 4, x + 30, t.y - 22 + (i % 3) * 4);
          if (n > 3) ln("#c9f0ff", 1.4, x + 16, t.y + 20, x + 30, t.y + 4, x + 27, t.y - 6, x + 46, t.y - 16);
        }
      },
    },
    crash: {
      over: 1,
      life: 0.5,
      cap: 6,
      draw(t) {
        const q = 1 - cl(t.l / 0.5, 0, 1);
        g.globalAlpha = 1 - q;
        for (let i = 0; i < 9; i++) {
          const x = XL + ((i + 0.5) * (XR - XL)) / 9 + (i - 4) * q * 6,
            y = t.y - Math.sin(Math.PI * Math.min(1, q * 1.2)) * (26 + (i % 3) * 14),
            z = 15 + (i % 2) * 6;
          g.save();
          g.translate(x, y);
          g.rotate((i % 2 ? 1 : -1) * q * 1.6 + i);
          poly("#2f7fae", -z, -z * 0.6, z * 0.8, -z * 0.8, z, z * 0.5, -z * 0.4, z * 0.8);
          poly("#d6f4ff", -z * 0.7, -z * 0.4, z * 0.5, -z * 0.55, z * 0.1, z * 0.3);
          g.restore();
        }
      },
    },
    deep: { cap: 1, steps: 99, draw() {} },
    fish: {
      over: 1,
      life: 1.1,
      cap: 1,
      draw(t) {
        // the back and tail of something as wide as the board, rising and sinking again
        const q = 1 - cl(t.l / 1.1, 0, 1),
          h = Math.sin(Math.PI * q),
          y = t.y + 60;
        g.globalAlpha = Math.min(1, h * 2);
        g.translate(GX, y);
        poly("#123c58", -200, 0, -150, -70 * h, -70, -150 * h, 30, -165 * h, 120, -110 * h, 170, -40 * h, 200, 0);
        poly("#2f7fae", -170, 0, -130, -60 * h, -60, -130 * h, 30, -145 * h, 105, -95 * h, 150, -34 * h, 170, 0);
        for (let i = 0; i < 6; i++) poly("#a9e4fa", -110 + i * 42, -100 * h - (i > 0 && i < 5 ? 26 * h : 0), -92 + i * 42, -168 * h, -76 + i * 42, -100 * h - (i > 0 && i < 5 ? 26 * h : 0));
        el(112, -58 * h, 9, 11 * h + 1, "#fff6c8");
        el(114, -58 * h, 3, 9 * h + 1, "#0b1a2a");
        for (let i = 0; i < 9; i++) poly("#eefaff", -205 + i * 48, 8, -188 + i * 48, -18 - (i % 3) * 9, -166 + i * 48, 8);
      },
    },
  },
  kid: {
    hit: () => "stop",
    art(s, an) {
      g.rotate(an);
      poly("#2f7fb0", 9, 0, -6, -4, -6, 4);
      poly("#f4fcff", 9, 0, -5, -2, -5, 1);
    },
  },
  art(s, an) {
    g.rotate(an);
    poly("#123c58", 13, 0, 4, -9, -9, -9, -12, 0, -9, 9, 4, 9);
    poly("#7fd4f5", 11, 0, 3, -7, -7.5, -7, -10, 0, -7.5, 7, 3, 7);
    poly("#eefaff", 8, -1, 2, -5.5, -6, -5.5, -4, -1);
    ln("#2f7fae", 1.4, -5, 5, 0, 1, 5, 3);
  },
});
function s6Paint(s, w, x, y) {
  const before = w.tide && y > FT && s6Row(s.k, FT + (Math.floor((y - FT) / s6H) + 0.5) * s6H);
  if (!s6Tile(s, w, x, y) || !w.tide || !before) return;
  const up = before.y - s6H;
  if (up < FT) return;
  let t = s6Row(s.k, up);
  if (!t) t = put(s.k, "row", { x: XL, y: up, x2: XR, y2: up, r: s6H / 2 - 2, b: 0 });
  if (!t) return;
  // never so many that the next row breaks by itself
  for (let i = 0, n = 0; i < 6 && n < w.tide && s6Bits(t.b).length < 4; i++) if (!(t.b & (1 << i))) ((t.b |= 1 << i), n++);
  t.up = T;
}

/* ---------- Snowstorm ---------- */
// lets a caught shot go, at the closest enemy
function s6Free(s, q, w) {
  if (q.dead || q.one.eye != s.id) return;
  q.one.eye = -1;
  q.pc = q.m.pc0 ?? 0;
  q.seen = [];
  pump(q, 1 + w.fling);
  const e = nearest(q.x, q.y, null, 700);
  if (e) turnTo(q, e);
  ring(q.x, q.y, q.r + 14, "#e6f7ff");
}
spell("storm", {
  cl: "frost",
  n: "Snowstorm",
  rn: "Storm",
  c: "#5a6fa8",
  col: "#dbe8ff",
  i: S6I.storm,
  t: "A slow storm that catches your other spells, whirls them round and throws them at enemies when it ends.",
  tier: 4,
  base: { cnt: 1, mul: 0.95, sz: 1.7, slow: 0.55, eye: 74, gale: 0.13, hold: 4, fling: 0.2 },
  icons: { eye: S6I.storm, gale: S6I.storm, hold: I.orbs, coat: I.ice, blind: I.shield, fling: I.arrow, numb: I.ice, hurl: I.swirl, debris: S6I.shard, bolt: I.bolt, swell: S6I.storm, drag: I.swirl, twist: I.fork, mix: I.star, white: I.ice, calmx: I.eye, roam: I.zig, bliz: S6I.storm, late: I.glass },
  most: 3,
  tree: [
    [
      "Gale",
      ["Cutting snow", "Its wind does 16% damage each time instead of 13%", { gale: 0.03 }],
      ["Wide storm", "15% wider", { eye: 11 }],
      ["Numbing", "Every 3rd gust chills everyone in it", { numb: 1 }],
      ["Gathering", "It grows 4% wider and stronger with each bounce, up to 8", { swell: 0.04 }],
      ["Flying ice", "Every gust throws a shard at an enemy outside for 25%, up to 12 per cast", { debris: 0.25 }],
    ],
    [
      "Catch",
      ["Strong pull", "Catches 2 more spells at once, 6 in all", { hold: 2 }],
      ["Hard throw", "Spells it throws are 35% stronger instead of 20%", { fling: 0.15 }],
      ["Snow coat", "Caught spells chill the enemies they hit", { coat: 1 }],
      ["Whirl", "Catches 4 more spells at once", { hold: 4 }],
      ["Lightning storm", "Each spell it catches strikes the 2 closest enemies with lightning for 35%", { bolt: 0.35 }],
    ],
    [
      "Drift",
      ["Long storm", "+1 bounce", { bnc: 1 }],
      ["Blind", "Enemies in the storm hit half as hard", { blind: 1 }],
      ["Heavy snow", "15% more damage", { mul: 0.15 }],
      ["Longer storm", "+2 bounces", { bnc: 2 }],
      ["Last gust", "When it ends, it blows everyone near it back up the board for 70%", { hurl: 0.7 }],
    ],
    [
      "Wild",
      ["Seeking wind", "It drifts toward the thickest crowd", { roam: 1 }],
      ["Mixed weather", "Its wind takes on the class of the last spell it caught, so it sets off reactions", { mix: 1 }],
      ["Eye of calm", "Caught spells don't use up time or bounces, and each circle makes them 4% stronger, up to 5", { calmx: 0.04 }],
      ["Twisters", "Once per cast it splits off 2 small whirlwinds that wander for 15%", { twist: 0.15 }],
      ["Blizzard", "When it ends with 3 or more caught spells, the whole board turns white: 120% to everyone, and they freeze", { bliz: 1.2 }],
    ],
  ],
  show: [
    ["Wind damage", (w, k) => power(k) * w.gale, (v) => fmt(v)],
    ["Spells caught", (w) => w.hold, String],
  ],
  tail: 0,
  noLead: 1,
  step(s, w, dt) {
    const m = s.m,
      R0 = s6Eye(s, w);
    m.w = (m.w || 0) + dt;
    if (w.roam) {
      const c = crowd(R0);
      if (c && hyp(c.x - s.x, c.y - s.y) > 30) steer(s, c, 0.9, dt);
    }
    // catch
    const mine = shots.filter((q) => q.one.eye == s.id && !q.dead);
    if (mine.length < w.hold)
      for (const q of shots) {
        if (q.k == s.k || q.id == s.id || q.sub || q.path || q.dead || q.one.eye != null || SPELLS[q.k].things?.sun || hyp(q.x - s.x, q.y - s.y) > R0) continue;
        q.one.eye = s.id;
        q.m.pc0 = q.pc;
        q.m.cat = T;
        q.pc = 99;
        m.cl = w.mix ? WS[q.k]?.cl : null;
        mine.push(q);
        sfx("wind", { x: q.x, v: 0.5 });
        if (w.bolt && can(s.k, "bolt", 8)) bolt(q.x, q.y, 2, s.d * w.bolt, 260, null, s.k);
        if (mine.length >= w.hold) break;
      }
    // whirl: each caught shot chases a point that runs around the storm
    mine.forEach((q) => {
      const a = s6V(s.x, s.y, q.x, q.y) + 0.75,
        r = R0 * 0.72;
      turnTo(q, { x: s.x + Math.cos(a) * r, y: s.y + Math.sin(a) * r });
      if (w.calmx) {
        q.life = Math.max(q.life, 3);
        q.b = Math.min(q.b, q.max - 1);
      }
      if (T - (q.m.sw ?? q.m.cat) > 0.5) {
        q.m.sw = T;
        q.seen = [];
        if (w.calmx && (q.m.tn = (q.m.tn || 0) + 1) <= 5) pump(q, 1 + w.calmx);
      }
      if (T - q.m.cat > 2.4) s6Free(s, q, w);
    });
    m.held = mine.length;
    // wind
    if (m.w < 0.3) return;
    m.w = 0;
    m.g = (m.g || 0) + 1;
    if (m.g > 24) return;
    const d = s.d * w.gale * (1 + (w.swell || 0) * Math.min(8, s.b)),
      L = within(s.x, s.y, R0);
    for (const e of L) {
      const c = w.mix && m.cl;
      hurt(e, d * (c ? react(e, c) : 1), { area: 1, can: 1, cr: w.cr, cx: w.cx, c: COL[s.k], w: s.k });
      if (c) reactDo(e, d, s.k);
      if (e.dead) continue;
      afflict(e, s.k, d);
      if (w.numb && m.g % 3 == 0) frostbite(e, s.k);
      if (w.blind) e.weak = 1;
    }
    if (w.debris && can(s.k, "debris", 12)) {
      const e = foes.filter((e) => !e.dead && !L.includes(e)).sort((a, b) => hyp(a.x - s.x, a.y - s.y) - hyp(b.x - s.x, b.y - s.y))[0];
      if (e) child(s, s6V(s.x, s.y, e.x, e.y), w.debris, { max: 0, life: 1.2 });
    }
    if (w.twist && m.g == 3 && can(s.k, "twist", 1)) for (const q of [-1, 1]) put(s.k, "twister", { x: s.x + q * 30, y: s.y, f: q, d: s.d * w.twist });
  },
  exit(s, w) {
    if (s.m.end) return;
    s.m.end = 1;
    const L = shots.filter((q) => q.one.eye == s.id && !q.dead),
      y = Math.min(s.y, K - 30);
    for (const q of L) s6Free(s, q, w);
    if (w.hurl) {
      const r = s6Eye(s, w) * 1.4;
      ring(s.x, y, r, "#ffffff", 1);
      sfx("wind", { x: s.x });
      for (const e of within(s.x, y, r)) {
        sting(s.k, e, s.d * w.hurl, { re: 1, aff: 1 });
        push(e, 50);
      }
    }
    if (w.bliz && L.length >= 3 && can(s.k, "bliz", 1)) {
      put(s.k, "white", { x: GX, y: (TOP + K) / 2, r: 9999 });
      sfx("freeze");
      sfx("boom_big");
      soon(0.35, () => {
        for (const e of [...foes])
          if (!e.dead) {
            sting(s.k, e, s.d * w.bliz, { re: 1, aff: 1 });
            freeze(e);
          }
      });
    }
  },
  hit: () => "pass",
  trail(s, w) {
    const r = s6Eye(s, w);
    g.globalAlpha = 0.16;
    el(s.x, s.y, r, r, "#cfe0ff");
    g.globalAlpha = 0.7;
    for (let i = 0; i < 4; i++) {
      const a = T * (5 - i * 0.6) + i * 1.7,
        q = r * (1 - i * 0.19);
      g.strokeStyle = i % 2 ? "#ffffff" : "#8fa8dc";
      g.lineWidth = 3.5 - i * 0.5;
      g.beginPath();
      g.arc(s.x, s.y, q, a, a + 1.5);
      g.stroke();
      g.beginPath();
      g.arc(s.x, s.y, q, a + Math.PI, a + Math.PI + 1.1);
      g.stroke();
    }
    for (let i = 0; i < 7; i++) {
      const a = T * 4 + i * 0.9,
        q = r * (0.35 + ((i * 37) % 60) / 100);
      el(s.x + Math.cos(a) * q, s.y + Math.sin(a) * q, 2.4, 2.4, "#ffffff");
    }
  },
  things: {
    pip: PIP,
    twister: {
      life: 2,
      hold: 1,
      cap: 2,
      tick: 0.2,
      ticks: 10,
      pulse(t, w) {
        const e = nearest(t.x, t.y, null, 400);
        if (e) {
          const a = s6V(t.x, t.y, e.x, e.y) + t.f * 0.5;
          t.x = cl(t.x + Math.cos(a) * 26, XL + 20, XR - 20);
          t.y = cl(t.y + Math.sin(a) * 26, FT + 20, K - 40);
        }
        for (const q of within(t.x, t.y, 24)) if (can(t.k, "tw" + q.id, 3)) sting(t.k, q, t.d, { aff: 1 });
      },
      draw(t) {
        for (let i = 0; i < 5; i++) {
          const r = 5 + i * 5,
            y = t.y + 18 - i * 10;
          el(t.x + Math.sin(T * 12 + i) * 4, y, r, r * 0.35, i % 2 ? "#ffffffcc" : "#8fa8dccc");
        }
      },
    },
    white: {
      over: 1,
      life: 0.9,
      cap: 1,
      draw(t) {
        const q = 1 - cl(t.l / 0.9, 0, 1);
        g.globalAlpha = 0.75 * Math.sin(Math.PI * Math.min(1, q * 1.15));
        g.fillStyle = "#eef4ff";
        g.fillRect(0, FT - 40, W, K - FT + 120);
        g.globalAlpha = Math.min(1, (1 - q) * 2);
        for (let i = 0; i < 26; i++) {
          const x = ((i * 97 + q * 900) % (W + 80)) - 40,
            y = cam + TOP + ((i * 61 + q * 260) % (K - TOP));
          ln("#ffffff", 2.5, x, y, x - 30, y - 8);
        }
      },
    },
  },
  kid: {
    hit: () => "stop",
    art(s, an) {
      g.rotate(an);
      poly("#5a6fa8", 9, 0, -5, -4, -5, 4);
      poly("#ffffff", 9, 0, -4, -2, -4, 1);
    },
  },
  art() {
    g.rotate(-T * 6);
    el(0, 0, 6, 6, "#5a6fa8");
    el(0, 0, 4.5, 4.5, "#eef4ff");
    for (let i = 0; i < 3; i++) {
      g.rotate(TAU / 3);
      poly("#dbe8ff", 4, -3, 11, 0, 5, 3);
    }
  },
});
const s6Eye = (s, w) => w.eye * Math.sqrt(w.size) * 0.8 * (1 + (w.swell || 0) * Math.min(8, s.b));

/* ---------- The Wild branch of the ten older spells ----------
   s6Wild(id, icons, steps, hooks) adds the branch and hangs its hooks behind the ones the spell already has. */
function s6Wild(id, icons, steps, hooks = {}) {
  const z = SPELLS[id],
    both = (a, b, mul) =>
      !a
        ? b
        : (...q) => {
            const x = a(...q),
              y = b(...q);
            return mul ? (x ?? 1) * (y ?? 1) : (y ?? x);
          },
    mix = (o, h) => {
      for (const n in h) {
        if (typeof h[n] == "function") o[n] = both(o[n], h[n], n == "power");
        else if (h[n] && typeof h[n] == "object") mix((o[n] ??= {}), h[n]);
        else o[n] = h[n];
      }
    };
  z.tree.push(["Wild", ...steps]);
  Object.assign(NODE_ICON[id], icons);
  mix(z, hooks);
}

s6Wild(
  "coals",
  { feet: I.flame, creep: I.arrow, feedp: FI.patch, carry: I.fork, lava: FI.track },
  [
    ["Hot landing", "An enemy hit by a coal gets a burning patch under it too, up to 6 per cast", { feet: 6 }],
    ["Creeping fire", "Patches creep toward the closest enemy while you cast", { creep: 1 }],
    ["Fed fire", "A coal that flies over a patch makes it 15% wider, up to 3 times", { feedp: 1 }],
    ["Carried fire", "An enemy that steps through a patch sets the closest one next to it on fire for the same damage", { carry: 1 }],
    ["Lava veins", "When the cast ends, fire runs from patch to patch and burns everyone in between for 45%", { lava: 0.45 }],
  ],
  {
    hit(s, w, e) {
      if (w.feet && !s.m.leap && can(s.k, "feet", w.feet)) flPatch(s.k, e.x, e.y + e.r * 0.6, s.d, w, s);
    },
    end(w, k) {
      if (!w.lava) return;
      // from each patch to the closest one not reached yet
      const L = thingsOf(k, "patch"),
        seen = [];
      let t = L.shift(),
        i = 0;
      while (t && L.length) {
        L.sort((a, b) => hyp(a.x - t.x, a.y - t.y) - hyp(b.x - t.x, b.y - t.y));
        const a = t,
          b = (t = L.shift());
        soon(0.05 + i++ * 0.05, () => {
          put(k, "vein", { x: a.x, y: a.y, x2: b.x, y2: b.y });
          cut(k, a.x, a.y, b.x, b.y, power(k) * w.lava, { w: 9, seen, quiet: 1 });
        });
      }
      if (i) sfx("meteor", { v: 0.6 });
    },
    things: {
      patch: {
        pulse(t, w) {
          const e = w.creep && nearest(t.x, t.y, null, 200);
          if (!e) return;
          const a = s6V(t.x, t.y, e.x, e.y);
          t.x += Math.cos(a) * 16;
          t.y += Math.sin(a) * 16;
        },
        touch(t, s, w) {
          if (w.feedp && s.k == t.k && !s.sub && (t.fd = (t.fd || 0) + 1) <= 3) t.r *= 1.15;
        },
        walk(t, e, w) {
          const q = w.carry && can(t.k, "carry", 6) && nearest(e.x, e.y, e, 130);
          if (!q) return;
          beams.push({ p: [e.x, e.y, q.x, q.y], l: 0.25, m: 0.25, w: 3, c: "#ff8a3c" });
          flBurn(t, q, w);
        },
      },
      vein: { cap: 12, life: 0.6, r: 6, draw: (t) => flLine(t, 20) },
    },
  },
);
s6Wild(
  "keg",
  { hopk: I.arrow, pull: I.swirl, blown: I.zig, powder: FI.track, sky: FI.keg },
  [
    ["Hop over", "When its enemy dies, an unlit keg jumps to the next one", { hopk: 1 }],
    ["Powder trail", "The keg leaks powder as it flies. The trail goes up with the first blast for 40%", { powder: 0.4 }],
    ["Magnet", "An unlit keg pulls your other spells close by toward it", { pull: 80 }],
    ["Blown away", "Your spells caught in a blast fly on at the closest enemy, 10% stronger, once per shot", { blown: 0.1 }],
    ["Sky high", "The first big blast of a cast throws the keg into the air. It lands on the thickest crowd for a full second blast", { sky: 1 }],
  ],
  {
    step(s, w) {
      if (w.powder) flLay(s, "powder", 40, { d: s.d * w.powder });
    },
    death(e, w) {
      if (!w.hopk) return;
      for (const t of things) {
        if (WS[t.k] != w || t.kind != "keg" || t.e != e.id || t.lit || t.gone) continue;
        const q = nearest(e.x, e.y, e, 320);
        if (!q || (t.hp = (t.hp || 0) + 1) > 4) continue;
        beams.push({ p: [t.x, t.y, q.x, q.y], l: 0.2, m: 0.2, w: 3, c: "#ffd45e" });
        Object.assign(t, { e: q.id, ox: 0, oy: q.r * 0.5 });
      }
    },
    things: {
      keg: {
        tick: 0.05,
        ticks: 200,
        pulse(t, w) {
          if (!w.pull || t.lit || t.gone) return;
          for (const s of shots) if (s.k != t.k && !s.sub && !s.path && !s.one["t" + t.id] && hyp(s.x - t.x, s.y - t.y) < w.pull) steer(s, t, 5, 0.05);
        },
      },
      powder: {
        cap: 16,
        r: 6,
        draw(t) {
          g.globalAlpha = t.a * 0.7;
          ln("#2a1a14", 5, t.x, t.y, t.x2, t.y2);
          ln("#c98a4a", 1.6, t.x, t.y, t.x2, t.y2);
        },
      },
    },
  },
);
// runs behind every keg's blast, see flBlow()
function s6Blow(t, w, m, d, r) {
  const { k, x, y } = t;
  if (w.powder && mode == "fire") {
    const seen = [];
    thingsOf(k, "powder").forEach((q, i) => {
      if (q.gone) return;
      q.gone = 1;
      soon(0.04 * i, () => {
        fade(q);
        cut(k, q.x, q.y, q.x2, q.y2, q.d, { w: 9, seen, c: "#ffb52e" });
      });
    });
  }
  if (w.blown)
    for (const s of shots)
      if (!s.sub && !s.path && s.k != k && !s.one.blown && hyp(s.x - x, s.y - y) < r + 20) {
        s.one.blown = 1;
        const e = nearest(s.x, s.y, null, 700);
        if (e) turnTo(s, e);
        pump(s, 1 + w.blown);
      }
  if (!w.sky || t.sp || mode != "fire" || !can(k, "sky", 1)) return;
  const c = crowd(r);
  if (!c) return;
  put(k, "kegfly", { x: c.x, y: c.y, fx: x, fy: y });
  soon(0.62, () => {
    blast(k, c.x, c.y, d, w.boom, { big: 1, aff: 1 });
    fxQuake(8);
    fxWave(c.x, c.y, w.boom * 1.6, "#ffb52e", 0.5, 12);
  });
}
SPELLS.keg.things.kegfly = {
  over: 1,
  life: 0.62,
  cap: 1,
  draw(t) {
    const q = 1 - cl(t.l / 0.62, 0, 1);
    if (t.off) return;
    el(t.x, t.y, 16 * q + 4, 6 * q + 2, "#120a1c88");
    g.translate(t.fx + (t.x - t.fx) * q, t.fy + (t.y - t.fy) * q - Math.sin(Math.PI * q) * 190);
    g.rotate(T * 13);
    g.scale(1.7, 1.7);
    box("#120a1c", -8.5, -10.5, 17, 21, 6);
    box("#cf6a3a", -7, -9, 14, 18, 5);
    ln("#ffd45e", 2, -7, -4, 7, -4);
    ln("#ffd45e", 2, -7, 4, 7, 4);
  },
};
s6Wild(
  "wheel",
  { vault: I.arrow, halfw: FI.wheel, crush: I.hit, climb: I.loop, chariot: I.sun },
  [
    ["Vault", "After a bounce it jumps at the closest enemy it can reach", { vault: 230 }],
    ["Training wheel", "Another spell that touches the wheel knocks a small wheel loose for 35%, up to 3 per cast", { halfw: 0.35 }],
    ["Crushed", "An enemy it runs over for the second time in a cast takes 60% more", { crush: 0.6 }],
    ["Uphill again", "From the bottom it rolls back up once", { ret: 1 }],
    ["Sun chariot", "From its 5th enemy on it burns like a sun and scorches everyone around it for 10%, again and again", { chariot: 0.1 }],
  ],
  {
    spawn(s, w) {
      if (w.halfw && !w.ride) put(s.k, "hub", { s, x: s.x, y: s.y, r: s.r, by: s });
    },
    power(s, w, e) {
      const n = (s.m["c" + e.id] = (s.m["c" + e.id] || 0) + 1);
      return w.crush && n == 2 ? 1 + w.crush : 1;
    },
    bounce(s, w, b) {
      const e = w.vault && b.t != "foe" && nearest(s.x, s.y, null, w.vault);
      if (e) turnTo(s, e);
    },
    step(s, w, dt) {
      if (!w.chariot || (s.m.n || 0) < 5) return;
      if ((s.m.ch = (s.m.ch || 0) - dt) > 0 || !can(s.k, "chariot", 14)) return;
      s.m.ch = 0.25;
      const r = s.r + 52;
      ring(s.x, s.y, r, "#ffe07a");
      for (const e of within(s.x, s.y, r)) sting(s.k, e, s.d * w.chariot, { aff: 1 });
    },
    trail(s, w) {
      if (!w.chariot || (s.m.n || 0) < 5) return;
      const r = s.r + 14;
      for (let i = 0; i < 12; i++) {
        const a = (i * TAU) / 12 + T * 2,
          z = i % 2 ? 13 : 22;
        poly(i % 2 ? "#ffb52e" : "#ffe07a", s.x + Math.cos(a - 0.14) * r, s.y + Math.sin(a - 0.14) * r, s.x + Math.cos(a) * (r + z), s.y + Math.sin(a) * (r + z), s.x + Math.cos(a + 0.14) * r, s.y + Math.sin(a + 0.14) * r);
      }
    },
    things: {
      hub: {
        touch(t, s, w) {
          if (!w.halfw || s.k == t.k || s.sub || !t.s || !can(t.k, "halfw", 3)) return;
          const q = child(t.s, Math.atan2(s.vy, s.vx), w.halfw, { x: t.x, y: t.y, max: 4, pc: 6, r: 10, life: 3 });
          if (q) q.m.wh = 1;
        },
      },
    },
    kid: {
      art(s) {
        if (!s.m.wh) return;
        g.rotate(T * 10);
        g.scale(0.5, 0.5);
        el(0, 0, 11, 11, "#3a120a");
        circ(0, 0, 8.5, "#ff9a3c", 3);
        for (let i = 0; i < 3; i++) (ln("#ffd45e", 2, -8, 0, 8, 0), g.rotate(TAU / 6));
      },
    },
  },
);
s6Wild(
  "phoenix",
  { embers: I.flame, pyre: I.sun, wing: I.orbs, rise: I.skull, whirl: I.swirl },
  [
    ["Embers", "Each bounce before its rebirth leaves an ember that dives with it for 20%, up to 6", { embers: 0.2 }],
    ["Pyre", "Where it burns to ash, it hits all around it for 60%", { pyre: 0.6 }],
    ["Wingmen", "Your spells still in the air turn to where it dives, 10% stronger", { wing: 0.1 }],
    ["Never enough", "If its dive kills an enemy it rises again at 40% strength, up to 2 times", { rise: 0.4 }],
    ["Firestorm", "Where it first lands, a whirl of fire wanders through the enemies and burns them for 25%", { whirl: 0.25 }],
  ],
  {
    bounce(s, w) {
      if (w.embers && !s.m.dv && can(s.k, "ember", 6)) put(s.k, "ember", { x: s.x, y: s.y, d: s.d });
    },
    kill(e, w) {
      if (w.rise) cs.phk = (cs.phk || 0) + 1;
    },
    exit(s, w) {
      const m = s.m,
        { k, x, d } = s,
        y = Math.min(s.y, K - 34);
      if (!m.dv) {
        if (w.pyre && can(k, "pyre", 3)) blast(k, x, y, d * w.pyre, 74, { aff: 1 });
        soon(0.5, () => {
          const c = crowd(72);
          if (!c) return;
          for (const t of thingsOf(k, "ember")) {
            if (t.gone) continue;
            t.gone = 1;
            fade(t);
            child({ k, x: t.x, y: t.y, d: t.d }, s6V(t.x, t.y, c.x, c.y), w.embers, { max: 1, life: 2 });
          }
          if (w.wing)
            for (const q of shots)
              if (q.k != k && !q.sub && !q.path && !q.one.wing) {
                q.one.wing = 1;
                turnTo(q, c);
                pump(q, 1 + w.wing);
                ring(q.x, q.y, q.r + 12, "#ffd45e");
              }
        });
        return;
      }
      if (!s.path || m.dv == 3) return;
      const n = cs.phk || 0,
        c = { ...s, m: { ...m } };
      if (w.rise)
        soon(0.12, () => {
          if ((cs.phk || 0) > n && can(k, "rise", 2)) flAsh(c, w, 2, d * w.rise);
        });
      if (w.whirl && can(k, "whirl", 1)) put(k, "whirl", { x, y, d: d * w.whirl });
    },
    things: {
      ember: {
        cap: 6,
        draw(t) {
          flTongue(t.x, t.y + 6, 5, 15, "#ff8a2c", t.id);
          flTongue(t.x, t.y + 5, 2.6, 9, "#ffe07a", t.id);
        },
      },
      whirl: {
        cap: 1,
        life: 2,
        hold: 1,
        tick: 0.2,
        ticks: 10,
        over: 1,
        pulse(t, w) {
          const e = foes.filter((e) => !e.dead && !(t["h" + e.id] > 1)).sort((a, b) => hyp(a.x - t.x, a.y - t.y) - hyp(b.x - t.x, b.y - t.y))[0];
          if (e) {
            const a = s6V(t.x, t.y, e.x, e.y),
              l = Math.min(48, hyp(e.x - t.x, e.y - t.y));
            t.x += Math.cos(a) * l;
            t.y += Math.sin(a) * l;
          }
          for (const q of within(t.x, t.y, 34)) if ((t["h" + q.id] = (t["h" + q.id] || 0) + 1) <= 2) sting(t.k, q, t.d, { aff: 1 });
        },
        draw(t) {
          for (let i = 0; i < 6; i++) {
            const r = 7 + i * 5.5,
              x = t.x + Math.sin(T * 13 + i * 0.9) * 5,
              y = t.y + 22 - i * 13;
            el(x, y, r, r * 0.4, i % 2 ? "#ff8a2cdd" : "#c2301cdd");
            el(x, y - 2, r * 0.55, r * 0.18, "#ffe07acc");
          }
        },
      },
    },
  },
);
s6Wild(
  "sunfall",
  { rove: I.arrow, breeze: I.swirl, ember2: I.glass, eclipse: I.moon, beams: I.line },
  [
    ["Wandering sun", "The sun drifts toward the thickest crowd", { rove: 1 }],
    ["Solar wind", "Each pulse turns your other spells in its light to the closest enemy, once per shot", { breeze: 1 }],
    ["Afterglow", "Half of what it was fed is kept for the sun of your next cast", { ember2: 1 }],
    ["Eclipse", "Fed 10 times it turns black: its pulses then hit half as hard again and drag enemies back", { eclipse: 0.5 }],
    ["Cross of light", "When it falls, two beams cross the whole board through it for 100%", { beams: 1 }],
  ],
  {
    things: {
      glowing: {
        cap: 1,
        steps: 2,
        draw(t) {
          el(t.x, t.y, 9, 5, "#3a120a");
          el(t.x, t.y - 1, 6, 3, "#ffb52e");
        },
      },
      sun: {
        pulse(t, w) {
          const { k } = t;
          if (!t.seen) {
            t.seen = 1;
            const q = !t.re && w.ember2 && thingsOf(k, "glowing")[0];
            if (q) {
              t.fed = Math.min(10, t.fed + q.fed);
              fade(q);
            }
          }
          if (t.end && !t.done) {
            t.done = 1;
            if (w.beams && !t.re && can(k, "beams", 2)) {
              const d = t.d * (1 + t.fed * w.feed) * w.beams;
              soon(0.08, () => {
                cut(k, XL, t.y, XR, t.y, d, { w: 14, c: "#ffe07a" });
                cut(k, t.x, FT, t.x, K, d, { w: 14, c: "#ffe07a" });
                fxQuake(7);
              });
            }
            if (w.ember2 && !t.re && t.fed > 1) put(k, "glowing", { x: t.x, y: t.y, fed: t.fed >> 1 });
            return;
          }
          if (t.dn != null) return;
          if (w.rove && t.n % 2 == 0) {
            const c = crowd(90);
            if (c && hyp(c.x - t.x, c.y - t.y) > 6) {
              const a = s6V(t.x, t.y, c.x, c.y);
              t.x = cl(t.x + Math.cos(a) * 5, 34, W - 34);
              t.y += Math.sin(a) * 5;
            }
          }
          if (t.up != T || t.cd != 0.5) return; // only at the moment of a pulse
          const R0 = flReach(t, w);
          if (w.breeze)
            for (const s of shots)
              if (s.k != k && !s.sub && !s.path && !s.one.breeze && hyp(s.x - t.x, s.y - t.y) < R0) {
                const e = nearest(s.x, s.y, null, 500);
                if (!e) break;
                s.one.breeze = 1;
                turnTo(s, e);
                ring(s.x, s.y, s.r + 12, "#ffe07a");
              }
          if (w.eclipse && t.fed >= 10)
            for (const e of within(t.x, t.y, R0)) {
              sting(k, e, t.d * w.eclipse * (1 + t.fed * w.feed));
              push(e, 14);
            }
        },
        draw(t, w) {
          if (!w.eclipse || t.fed < 10 || t.dn != null) return;
          const r = t.r * 0.72;
          el(t.x, t.y - SUNH, r, r, "#140a1e");
          circ(t.x, t.y - SUNH, r + 2, "#ff8a3c", 2.5);
        },
      },
    },
  },
);
s6Wild(
  "hail",
  { again2: I.loop, slip2: I.ice, wake: I.line, big6: S6I.rock, sky: FRI.rain },
  [
    ["Rebound", "A bounce off a wall or an edge gives a stone 1 hop back, up to 2 times", { again2: 2 }],
    ["Ice path", "Hops off a frozen enemy are free, up to 3 per stone", { slip2: 3 }],
    ["Cold wake", "Hops cut everyone between the two enemies for 30%", { wake: 0.3 }],
    ["Great hailstone", "Every 6th hop of a cast lands with a blast for 80%", { big6: 0.8 }],
    ["The sky breaks", "Once you make 12 hops in a cast, a hailstone falls on every enemy for 70%", { sky: 0.7 }],
  ],
  {
    bounce(s, w, b) {
      if (w.again2 && b.t != "foe" && s.m.hop && (s.m.rb = (s.m.rb || 0) + 1) <= w.again2) s.m.hop--;
    },
    hit(s, w, e) {
      if (!s.m.hd) return; // it did not come from a hop, and is not off to another
      const k = s.k,
        n = (cs.hops = (cs.hops || 0) + 1);
      if (w.slip2 && e.frz && s.m.hop && (s.m.sl = (s.m.sl || 0) + 1) <= w.slip2) s.m.hop--;
      if (w.wake && s.m.wx != null && can(k, "wake", 12)) cut(k, s.m.wx, s.m.wy, e.x, e.y, s.d * w.wake, { w: 5, seen: [e.id, s.m.wid] });
      Object.assign(s.m, { wx: e.x, wy: e.y, wid: e.id });
      if (w.big6 && n % 6 == 0) {
        blast(k, e.x, e.y, s.d * w.big6, 62, { big: 1 });
        fxChips(e.x, e.y, "#dff6ff", 10, 260);
      }
      if (w.sky && n == 12)
        foes
          .filter((q) => !q.dead)
          .slice(0, 30)
          .forEach((q, i) =>
            soon(0.15 + i * 0.03, () => {
              if (q.dead) return;
              if (i < 9) put(k, "drop", { x: q.x, y: q.y });
              soon(0.24, () => {
                ring(q.x, q.y, 24, "#bfefff");
                sting(k, q, power(k) * w.sky, { re: 1, aff: 1 });
              });
            }),
          );
    },
  },
);
s6Wild(
  "snowball",
  { pack: I.orbs, thump: I.sun, track: I.line, halve: I.fork, front: FRI.wave },
  [
    ["Packed on", "Your other spells that touch the ball make it grow by a quarter of its size, up to 4 times", { pack: 0.25 }],
    ["Heavy landing", "A full-grown ball shakes the ground at each bounce and hits all around for 40%", { thump: 0.4 }],
    ["Snow track", "It leaves a track that chills enemies who step through and hurts them for 20%", { track: 0.2 }],
    ["Break in two", "The first bounce of a full-grown ball breaks it into two balls at 60% each", { halve: 0.6 }],
    ["Snow slide", "When a full-grown ball bursts, a wall of snow runs up the board and hits every row for 35%", { front: 0.35 }],
  ],
  {
    spawn(s, w) {
      if (w.pack) s6Hub(s, s.r + 8);
    },
    step(s, w) {
      if (w.track) flLay(s, "track", 58, { d: s.d * w.track });
    },
    bounce(s, w, b) {
      if ((s.m.g || 0) < w.full || b.t == "foe") return;
      if (w.thump && can(s.k, "thump", 8)) blast(s.k, s.x, s.y, s.d * w.thump * 2, 60);
      if (w.halve && !s.m.hv && can(s.k, "halve", 2)) {
        s.m.hv = 1;
        s.d *= w.halve;
        s.d0 *= w.halve;
        const q = twin(s, Math.atan2(s.vy, s.vx) + (s.vx > 0 ? -0.6 : 0.6), 1, 0.85);
        if (q) q.m.px = null;
        fxChips(s.x, s.y, "#ffffff", 10, 240);
      }
    },
    hit(s, w) {
      if (!w.front || (s.m.g || 0) < w.full || !can(s.k, "front", 1)) return;
      const k = s.k,
        d = s.d * (1 + s.m.g) * w.front,
        y0 = s.y;
      put(k, "front", { x: GX, y: y0, y0 });
      sfx("boom_big", { x: s.x });
      for (const e of foes)
        if (!e.dead && e.y < y0 - 10)
          soon(Math.min(1.3, (y0 - e.y) / 620), () => {
            if (e.dead) return;
            sting(k, e, d, { re: 1, aff: 1 });
            push(e, 24);
          });
    },
    things: {
      hub: {
        cap: 3,
        touch(t, s, w) {
          if (s.k == t.k || s.sub || !t.s || (t.pk = (t.pk || 0) + 1) > 4) return;
          t.s.m.g = Math.min(w.full, (t.s.m.g || 0) + w.full * w.pack);
          ring(t.x, t.y, t.s.r + 12, "#ffffff");
        },
        draw() {},
      },
      track: {
        cap: 14,
        max: 40,
        steps: 1,
        walks: 1,
        walk(t, e) {
          sting(t.k, e, t.d);
          frostbite(e, t.k);
        },
        draw(t) {
          g.globalAlpha = t.a * 0.55;
          ln("#7fb0c6", 11, t.x, t.y, t.x2, t.y2);
          ln("#eef8fc", 6, t.x, t.y, t.x2, t.y2);
        },
      },
      front: {
        over: 1,
        life: 1.3,
        cap: 1,
        draw(t) {
          const y = t.y0 - (1.3 - t.l) * 620;
          if (y < FT - 60) return;
          for (let i = 0; i < 9; i++) {
            const x = (i + 0.5) * (W / 9);
            el(x, y + 14, 30, 24, "#7fb0c6");
            el(x + Math.sin(T * 9 + i) * 4, y + 4 - (i % 3) * 8, 26, 22, i % 2 ? "#ffffff" : "#dceff6");
          }
        },
      },
    },
  },
);
s6Wild(
  "skate",
  { spray: I.fan, slide2: I.swirl, back: I.loop, chase: FRI.skate, star5: I.star },
  [
    ["Hard stop", "Each enemy it hits gets a spray of 3 ice chips behind it for 15%, up to 4 times per cast", { spray: 0.15 }],
    ["No grip", "Enemies that step over the trail slide back up the board", { slide2: 46 }],
    ["Encore", "At its end it skates its whole way back at 40% strength", { back: 0.4 }],
    ["Followers", "The first spells to cross the trail each send a small skater down the rest of it for 20%, up to 4 per cast", { chase: 0.2 }],
    ["Star dance", "When the cast ends, five skaters draw a star through the thickest crowd for 70%", { star5: 0.7 }],
  ],
  {
    spawn(s) {
      s.m.v = [s.x, s.y];
    },
    bounce(s) {
      if (!s.path) s6Corner(s);
    },
    hit(s, w, e) {
      if (w.spray && can(s.k, "spray", 4)) for (const q of [-0.4, 0, 0.4]) child(s, Math.atan2(e.y - s.y, e.x - s.x) + q, w.spray, { max: 0, life: 0.45, seen: [e.id] });
    },
    exit(s, w) {
      if (!w.back || s.path || s.m.duo || !can(s.k, "back", 2)) return;
      const v = [...(s.m.v || []), s.x, Math.min(s.y, K)],
        P = [];
      for (let i = v.length - 2; i >= 0; i -= 2) P.push(v[i], v[i + 1]);
      const p = s6Path(P);
      if (p.length < 30) return;
      const q = shot(s.k, 0, s.d * w.back, { x: P[0], y: P[1], path: p, d0: s.d0 * w.back });
      if (q) ((q.m = { bk: 1 }), (q.life = 5), swift(q, 1.4));
    },
    step(s) {
      if (s.m.bk && s.path && s.pi >= s.path.length - 4) s.life = 0;
    },
    end(w, k) {
      const c = w.star5 && crowd(90);
      if (!c) return;
      showAt(c.y, () => {
        const x = cl(c.x, 95, W - 95),
          P = [0, 1, 2, 3, 4, 5].map((i) => [x + Math.cos(-Math.PI / 2 + i * TAU * 0.4) * 95, c.y + Math.sin(-Math.PI / 2 + i * TAU * 0.4) * 95]);
        for (let i = 0; i < 5; i++)
          soon(0.05 + i * 0.1, () => {
            cut(k, ...P[i], ...P[i + 1], power(k) * w.star5, { w: 9, c: "#c9f3ff" });
            put(k, "dance", { x: P[i][0], y: P[i][1], x2: P[i + 1][0], y2: P[i + 1][1] });
            sfx("crystal", { x: P[i][0] });
          });
        soon(0.7, () => {
          ring(x, c.y, 110, "#ffffff", 1);
          fxChips(x, c.y, "#dff6ff", 14, 300);
        });
      });
    },
    kid: { hit: (s) => (s.path ? "pass" : "stop") },
    things: {
      dance: {
        cap: 5,
        life: 0.9,
        r: 5,
        draw(t) {
          const q = Math.min(1, t.age * 6);
          g.globalAlpha = Math.min(1, t.l * 3);
          ln("#4793b8", 9, t.x, t.y, t.x + (t.x2 - t.x) * q, t.y + (t.y2 - t.y) * q);
          ln("#f2fcff", 3, t.x, t.y, t.x + (t.x2 - t.x) * q, t.y + (t.y2 - t.y) * q);
        },
      },
      ice: {
        touch(t, s, w) {
          if (!w.chase || s.k == t.k || s.sub || s.one.chase || !can(t.k, "chase", 4)) return;
          s.one.chase = 1;
          const L = thingsOf(t.k, "ice").filter((q) => q.id > t.id),
            P = [t.x, t.y];
          for (const q of L) {
            if (hyp(q.x - P[P.length - 2], q.y - P[P.length - 1]) > 30) P.push(q.x, q.y);
            P.push(q.x2, q.y2);
          }
          const p = s6Path(P.slice(0, 40));
          if (p.length > 12) child({ k: t.k, x: t.x, y: t.y, d: power(t.k) }, 0, w.chase, { path: p, r: 7, life: 2.5 });
        },
        walk(t, e, w) {
          if (w.slide2 && e.slc != run.casts && e.k != "boss") {
            e.slc = run.casts;
            e.ty = Math.max(FT + e.r + 4, (e.ty ?? e.y) - w.slide2);
            fxChips(e.x, e.y + e.r, "#dff6ff", 4, 150, -1.57, 1.8);
          }
        },
      },
    },
  },
);
s6Wild(
  "bell",
  { sway: FRI.wave, struck: I.hit, reson: I.star, toll2: I.skull, cath: FRI.bells },
  [
    ["Struck in flight", "Your other spells that touch the bell ring it, half as strong, up to 5 times per cast", { struck: 5 }],
    ["Resonance", "An enemy reached by two rings within a second takes 40% extra", { reson: 0.4 }],
    ["Travelling sound", "Each ring runs on to the closest enemy outside it for its full damage", { sway: 1 }],
    ["Toll for the dead", "Each enemy killed by the bell rings out where it stood, up to 5 per cast", { toll2: 5 }],
    ["Cathedral", "When the cast ends, every place where it rang rings once more, all together, up to 10", { cath: 1 }],
  ],
  {
    spawn(s, w) {
      if (w.struck) s6Hub(s, s.r + 8);
    },
    bounce(s, w) {
      if (w.cath && can(s.k, "rang", 10)) put(s.k, "rang", { x: s.x, y: s.y });
      s6Ring(s.k, s.x, s.y, s.d, w);
    },
    kill(e, w, s) {
      if (w.toll2 && can("bell", "toll2", w.toll2))
        soon(0.2, () => {
          toll("bell", e.x, e.y, power("bell"), w, 0.8, 1);
          sfx("crystal", { x: e.x });
        });
    },
    end(w, k) {
      const L = w.cath ? thingsOf(k, "rang") : [];
      if (!L.length) return;
      showAt(midY(L), () => {
        sfx("combo", { n: 6 });
        for (const t of L) fxWave(t.x, t.y, w.toll * 1.3, "#bfd8ff", 0.6, 10);
        soon(0.12, () => {
          for (const t of L) toll(k, t.x, t.y, power(k), w, 1.1, 1);
          fxQuake(7);
        });
      });
    },
    things: {
      hub: {
        cap: 3,
        touch(t, s, w) {
          if (!w.struck || s.k == t.k || s.sub || !t.s || !can(t.k, "struck", w.struck)) return;
          t.s.m.sw = T;
          toll(t.k, t.x, t.y, t.s.d * 0.5, w, 1, 1);
          s6Ring(t.k, t.x, t.y, t.s.d * 0.5, w);
          sfx("crystal", { x: t.x });
        },
        draw() {},
      },
      rang: {
        cap: 10,
        draw(t) {
          g.globalAlpha = t.a * 0.6;
          circ(t.x, t.y, 9 + Math.sin(T * 3 + t.id) * 2, "#bfd8ff", 1.5);
        },
      },
    },
  },
);
// what a ring of the bell does beyond itself
function s6Ring(k, x, y, d, w) {
  if (w.reson)
    for (const e of within(x, y, w.toll)) {
      if (T - (e.bl ?? -9) < 1 && T > e.bl) {
        sting(k, e, d * w.knell * w.reson);
        ring(e.x, e.y, e.r + 10, "#ffffff");
      }
      e.bl = T;
    }
  if (!w.sway || !can(k, "sway", 12)) return;
  const e = foes.filter((q) => !q.dead && hyp(q.x - x, q.y - y) > w.toll + q.r).sort((a, b) => hyp(a.x - x, a.y - y) - hyp(b.x - x, b.y - y))[0];
  if (!e) return;
  beams.push({ p: [x, y, e.x, e.y], l: 0.25, m: 0.25, w: 3, c: "#bfd8ff" });
  sting(k, e, d * w.knell);
  frostbite(e, k);
}
s6Wild(
  "winter",
  { creep: I.arrow, cracks: I.fork, gift2: I.orbs, seed2: I.drop, endless: FRI.wave },
  [
    ["Searching heart", "The heart creeps to the middle of the enemies around it", { creep: 1 }],
    ["Cracks", "Each quarter it fills shoots a crack of ice through the closest enemy outside for 40%", { cracks: 0.4 }],
    ["Offerings", "An enemy that dies in the circle fills another tenth of the heart", { gift2: 0.1 }],
    ["Winter seed", "A heart that bursts full leaves a seed: the first heart of your next cast starts a third full", { seed2: 1 }],
    ["Endless winter", "The first full heart of a cast bursts over the whole board: everyone else takes 40% of it and is chilled", { endless: 0.4 }],
  ],
  {
    death(e, w) {
      if (!w.gift2) return;
      for (const t of things) if (t.kind == "heart" && !t.off && WS[t.k] == w && inThing(t, e.x, e.y, e.r)) t.sum = Math.min(heartHold(t, w), (t.sum || 0) + heartHold(t, w) * w.gift2);
    },
    things: {
      seed: {
        cap: 1,
        steps: 2,
        draw(t) {
          g.translate(t.x, t.y);
          g.scale(0.45, 0.45);
          heartArt(0.8);
        },
      },
      heart: {
        pulse(t, w) {
          if (!t.seen) {
            t.seen = 1;
            const q = w.seed2 && thingsOf(t.k, "seed")[0];
            if (q && q.age > t.age) {
              t.sum = Math.max(t.sum || 0, heartHold(t, w) / 3);
              fade(q);
            }
          }
          if (!w.creep) return;
          const L = within(t.x, t.y, t.r * 1.2);
          if (!L.length) return;
          const x = L.reduce((a, e) => a + e.x, 0) / L.length,
            y = midY(L) + 20,
            l = hyp(x - t.x, y - t.y) || 1,
            q = Math.min(7, l);
          t.x += ((x - t.x) / l) * q;
          t.y += ((y - t.y) / l) * q;
        },
        soak(t, e, d, w) {
          if (!w.cracks) return;
          const n = Math.floor((4 * (t.sum || 0)) / heartHold(t, w) + 0.001);
          if (n <= (t.ck || 0)) return;
          t.ck = n;
          if (!can(t.k, "crack", 8)) return;
          const q = foes.filter((f) => !f.dead && !inThing(t, f.x, f.y, f.r)).sort((a, b) => hyp(a.x - t.x, a.y - t.y) - hyp(b.x - t.x, b.y - t.y))[0];
          if (!q) return;
          const a = s6V(t.x, t.y, q.x, q.y);
          soon(0.05, () => cut(t.k, t.x, t.y, q.x + Math.cos(a) * 60, q.y + Math.sin(a) * 60, t.d * w.cracks, { w: 6, c: "#d6ecff" }));
        },
        end(t, w) {
          const q = (t.sum || 0) / heartHold(t, w);
          if (q < 0.99) return;
          const { k, x, y } = t,
            d = (t.d + t.sum) * (w.endless || 0),
            r = w.near * (w.burst || 1) * Math.sqrt(w.size);
          if (w.seed2) put(k, "seed", { x: cl(x, XL + 20, XR - 20), y: cl(y, FT + 20, K - 50) });
          if (!w.endless || !can(k, "endless", 1)) return;
          soon((cs.pan || 0) + 0.1, () => {
            fxWave(x, y, 560, "#eef5ff", 0.8, 20);
            for (const e of foes)
              if (!e.dead && hyp(e.x - x, e.y - y) > r + e.r)
                soon(Math.min(0.8, hyp(e.x - x, e.y - y) / 700), () => {
                  sting(k, e, d, { re: 1, aff: 1 });
                  frostbite(e, k);
                });
          });
        },
      },
    },
  },
);
