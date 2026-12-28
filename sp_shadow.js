/* Shadow spells: feed on the weak. How spells work: see the top of spells.js. */

/* ---------- Shared by the shadow spells ---------- */
const SH = {
  // the enemy closest to reaching you: fewest casts left, then lowest on the board. not: ids to skip
  prey(not = [], i = 0) {
    const L = foes.filter((e) => !e.dead && !not.includes(e.id)).sort((a, b) => a.n - b.n || b.y - a.y);
    return L.length ? L[i % Math.min(L.length, 4)] : null;
  },
  // like push(), but the enemy keeps the ground it lost when it steps closer, so small drags add up
  drag(e, px) {
    const d = push(e, px);
    if (d) {
      const [lo, hi] = band(e.n);
      e.fy = cl(((e.y - FT) / (K - FT) - lo) / (hi - lo), 0, 1);
    }
    return d;
  },
  // how much of a drag that takes t.sec seconds falls into the time since the last look
  part(t) {
    const q = Math.min(1, t.age / t.sec),
      d = q - (t.q0 || 0);
    t.q0 = q;
    return d;
  },
  by: (e) => (a, b) => hyp(a.x - e.x, a.y - e.y) - hyp(b.x - e.x, b.y - e.y),
  // the shape of a scythe cut: a crescent of radius r, opening away from angle a
  moon(x, y, r, a, c, th = 0.3) {
    g.fillStyle = c;
    g.beginPath();
    g.arc(x, y, r, a - 1.25, a + 1.25);
    g.arc(x - Math.cos(a) * r * th, y - Math.sin(a) * r * th, r * 0.94, a + 1.08, a - 1.08, true);
    g.fill();
  },
  bird(c, eye) {
    const f = Math.sin(T * 17) * 5;
    g.scale(1.25, 1.25);
    poly("#150d26", -7, 0, -17, -4.5, -14, 0, -17, 4.5);
    for (const q of [-1, 1]) {
      poly("#150d26", 7, q * 2, 1, q * (13 + f), -5, q * (19 + f), -5, q * (13 + f * 0.7), -10, q * (13 + f * 0.7), -8, q * (8 + f * 0.4), -12, q * 5, -5, 0);
      poly(c, 6, q * 2, 1.5, q * (11 + f), -4.5, q * (17 + f), -4, q * (12 + f * 0.7), -8.5, q * (12 + f * 0.7), -6.5, q * 5, -4, q);
    }
    el(1, 0, 9, 4.4, "#150d26");
    el(9, 0, 4.2, 3.8, "#150d26");
    el(1, 0, 7, 2.6, c);
    el(8.6, 0, 3, 2.7, c);
    poly("#ffd98a", 12, -2, 18, 0, 12, 2);
    el(9.5, -1.8, 1.3, 1.3, eye);
    el(9.5, 1.8, 1.3, 1.3, eye);
  },
  I: {
    raven: "M6 14q14 0 19 11 2-9 10-11 9-1 12 6l7 3-7 3q-1 10-9 14l3 10h-5l-4-9q-9 1-15-5l-9 4 4-8Q6 26 6 14m34 6a2 2 0 1 0 1 0z",
    omen: "M29 14l4 5q12-12 21-11-1 12-7 14 1 7-6 9 0 6-7 6l-5 13-5-13q-7 0-7-6-7-2-6-9-6-2-7-14 9-1 21 11z",
    doll: "M29 5a10 10 0 0 1 7 17l14 3v7l-13 1 1 6 6 12-7 3-8-13-8 13-7-3 6-12 1-6-13-1v-7l14-3a10 10 0 0 1 7-17m-5 8l2 2-2 2 2 2 2-2 2 2 2-2-2-2 2-2-2-2-2 2-2-2z",
    thread: "M10 6a7 7 0 1 1 0 14 7 7 0 0 1 0-14m38 0a7 7 0 1 1 0 14 7 7 0 0 1 0-14M29 36a8 8 0 1 1 0 16 8 8 0 0 1 0-16M14 19l4-2 10 18-4 2zm26-2l4 2-10 18-4-2zM17 11h24v4H17z",
    pin: "M42 6a9 9 0 0 1 5 16l-6 1L16 48l-10 5 5-10 25-25 1-6q2-4 5-6",
    hook: "M26 4h7v22q15 2 15 14a17 14 0 0 1-34 2l-6 4 2-18 14 10-5 2q2 7 12 7 10-1 10-8 0-7-15-7z",
    chain: "M20 6h18v18H20zm6 6v6h6v-6zm0 14h6v8h-6zm-6 9h18v18H20zm6 6v6h6v-6z",
    hand: "M14 54q-3-10-7-20l5-2 6 9V14h6v18l2-24h6v24l3-21h6l-1 23 5-11 5 2q-3 20-10 31z",
    jar: "M20 5h18v7h-3v6q12 4 12 18 0 17-18 17T11 36q0-14 12-18v-6h-3zm-1 30a4 4 0 1 0 1 0zm18-3a3 3 0 1 0 1 0zm-8 9a4 4 0 1 0 1 0z",
    cloud: "M16 44a11 11 0 0 1-1-22 13 13 0 0 1 25-3 12 12 0 0 1 4 25zm2-14a3 3 0 1 0 1 0zm12-3a4 4 0 1 0 1 0zm10 4a3 3 0 1 0 1 0z",
    rat: "M6 38q0-18 20-19l4-6 5 5q12 3 17 14l-7 5H22q-10 1-10 7h26v5H10q-6-3-4-11m37-11a2 2 0 1 0 1 0z",
    scythe: "M12 10q28-9 42 14-17-10-29-6l15 34-6 3-16-35-9-4z",
    soul: "M29 5q15 9 15 25 0 10-6 10-3 0-4 6-2 6-5 7-3-1-5-7-1-6-4-6-6 0-6-10Q14 14 29 5m-6 19a3 4 0 1 0 1 0zm11 0a3 4 0 1 0 1 0z",
  },
};

/* ---------- Ravens: hunt whoever is closest to reaching you ---------- */
spell("raven", {
  cl: "shadow",
  n: "Ravens",
  rn: "Raven",
  c: "#5a4a8a",
  col: "#b9a4ff",
  i: SH.I.raven,
  t: "Swoop at whoever is closest to reaching you, and keep pecking.",
  tier: 0,
  base: { cnt: 3, mul: 0.41, swoop: 5 },
  tree: [
    [
      "Beak",
      ["Sharp beak", "+20% damage", { mul: 0.2 }],
      ["Eye peckers", "Enemies they peck hit you half as hard", { weak: 1 }],
      ["Same spot", "Each peck on the same enemy this cast adds 10% damage, up to 100%", { stack: 0.1 }],
      ["Last warning", "+35% damage to enemies one step from hitting you", { urg: 0.35 }],
      ["Death omen", "The 4th peck on one enemy calls a giant raven down on it for 500% damage. Once per cast", { omen: 5 }],
    ],
    [
      "Wings",
      ["Quick turn", "They turn 30% faster", { swoop: 1.5 }],
      ["Snatch", "Each raven's first hit drags its enemy a little way back", { snatch: 28 }],
      ["Second wind", "A kill gives the raven 2 bounces back", { refund: 2 }],
      ["Dive", "Each raven's first hit does 80% more damage", { dive: 0.8 }],
      ["Carried off", "At the 3rd peck they carry the enemy off and drop it, 400% damage to all around. Once per cast", { lift: 4 }],
    ],
    [
      "Flock",
      ["Loose feather", "Each raven's first hit sends a feather at another enemy for 35% damage", { quill: 0.35 }],
      ["Hungry", "Enemies your big ravens kill call a small raven at 35% damage, up to 3 per cast", { hungry: 3 }],
      ["Fourth raven", "+1 raven", { cnt: 1 }],
      ["Carrion", "Enemies your other spells kill call one too, up to 6 small ravens per cast in all", { carrion: 3 }],
      ["Black flock", "When the cast ends, 8 small ravens at 30% damage burst from your staff", { flock: 8 }],
    ],
  ],
  icons: { omen: SH.I.omen, lift: SH.I.hook, quill: I.leaf, flock: SH.I.raven, hungry: SH.I.raven, carrion: I.skull, swoop: I.swirl, snatch: SH.I.hook, dive: I.arrow, urg: I.eye },
  show: [
    ["Turn speed", (w) => w.swoop, (v) => +v.toFixed(1) + ""],
    ["Small ravens per cast", (w) => (w.hungry || 0) + (w.carrion || 0) + (w.flock || 0), String],
  ],
  tail: 0.35,
  kids: 26,
  start(w, k) {
    put(k, "prey");
  },
  step(s, w, dt) {
    if ((s.m.t = (s.m.t || 0) + dt) < 0.2) return;
    const e = SH.prey(s.seen);
    if (e) steer(s, e, w.swoop, dt);
  },
  // a raven that drops past you turns round once
  exit(s, w, why) {
    const e = why == "out" && !s.m.up && SH.prey();
    if (!e) return;
    s.m.up = 1;
    s.y = K - 8;
    s.tr = [];
    turnTo(s, e);
    return true;
  },
  power: (s, w, e) => (1 + (w.urg && e.n <= 1 ? w.urg : 0)) * (1 + (w.dive && !s.m.hit ? w.dive : 0)),
  hit(s, w, e) {
    const first = !s.m.hit;
    s.m.hit = 1;
    if (first && w.snatch) put(s.k, "tug", { e, px: w.snatch, sec: 0.25, l: 0.3 });
    if (first && w.quill) {
      const f = nearest(s.x, s.y, e, 260),
        q = f && child(s, Math.atan2(f.y - s.y, f.x - s.x), w.quill, { max: 0, seen: [e.id], life: 0.8, v: 1.2 });
      if (q) q.m.f = 1;
    }
    const n = ((cs.peck ??= {})[e.id] = (cs.peck[e.id] || 0) + 1);
    if (w.lift && n >= 3 && !e.dead && can("raven", "lift", 1)) {
      put(s.k, "tug", { e, px: 999, sec: 0.55, l: 0.6, big: 1 });
      sfx("wind", { x: e.x });
      const d = s.d * w.lift,
        p = { x: e.x, y: e.y };
      soon(0.55, () => blast("raven", e.dead ? p.x : e.x, e.dead ? p.y : e.y, d, 62, { big: 1 }));
    }
    if (w.omen && n >= 4 && !e.dead && can("raven", "omen", 1)) {
      put(s.k, "omen", { e, l: 0.62 });
      sfx("portal", { x: e.x });
      const d = s.d * w.omen;
      soon(0.42, () => {
        if (e.dead) return;
        ring(e.x, e.y, e.r * 3, "#b9a4ff", 1);
        puff(e.x, e.y, "#8f7bd8", 14, 210);
        sfx("boom_big", { x: e.x });
        sting("raven", e, d, { re: 1, aff: 1 });
      });
    }
  },
  death(e, w, o) {
    const own = o.w == "raven";
    if (o.s?.kid || !(own ? w.hungry : w.carrion) || mode != "fire" || settled || !can("raven", "call", (w.hungry || 0) + (w.carrion || 0))) return;
    child({ k: "raven", x: e.x, y: e.y, d: power("raven") }, -Math.PI / 2 + rr(-0.9, 0.9), 0.35, { life: 2.5 });
    puff(e.x, e.y, "#8f7bd8", 5, 100);
  },
  end(w, k) {
    if (!w.flock || !foes.some((e) => !e.dead)) return;
    sfx("wind");
    ring(PX, K, 60, "#b9a4ff");
    for (let i = 0; i < w.flock; i++) {
      const q = child({ k, x: PX + (i - 3.5) * 7, y: GY() - 14, d: power(k) }, -Math.PI / 2 + (i - 3.5) * 0.3, 0.3, { life: 2.4, max: 1 });
      if (q) q.m.i = i;
    }
  },
  kid: {
    step(s, w, dt) {
      if (s.m.f || (s.m.t = (s.m.t || 0) + dt) < 0.12) return;
      const e = SH.prey(s.seen, s.m.i || 0);
      if (e) steer(s, e, 7, dt);
    },
    art(s, an) {
      g.rotate(an);
      if (s.m.f) {
        poly("#150d26", 9, 0, 0, -4, -9, 0, 0, 4);
        poly("#b9a4ff", 7, 0, 0, -2.2, -6, 0, 0, 2.2);
        return ln("#f3ecff", 0.8, -8, 0, 7, 0);
      }
      g.scale(0.72, 0.72);
      SH.bird("#8b74d8", "#ff8a9a");
    },
  },
  things: {
    // whoever they are after
    prey: {
      cap: 1,
      draw(t) {
        const e = shots.some((s) => s.k == "raven") && SH.prey();
        if (!e) return;
        const r = e.r + 7,
          a = T * 1.6;
        for (let i = 0; i < 3; i++) SH.moon(e.x, e.y, r, a + (i * TAU) / 3, "#9f86ffbb", 0.16);
      },
    },
    tug: {
      cap: 8,
      tick: 0.016,
      ticks: 60,
      hold: 1,
      pulse(t) {
        const e = foes.find((q) => q.id == t.e && !q.dead);
        if (e) SH.drag(e, t.px * SH.part(t));
      },
      draw(t) {
        if (!t.big) return;
        for (const q of [-1, 1]) {
          g.save();
          g.translate(t.x + q * 21, t.y - 9);
          g.rotate(-Math.PI / 2 + q * 0.3);
          SH.bird("#7a63c4", "#ff4a6a");
          g.restore();
        }
      },
    },
    omen: {
      cap: 1,
      hold: 1,
      draw(t) {
        const q = Math.min(1, t.age / 0.42),
          z = 4.6 - 2 * q;
        glow("#5a3fc0", t.x, t.y, 30 + 40 * q, 0.7 * t.a);
        g.globalAlpha = t.a * 0.92;
        g.translate(t.x, t.y - 210 * (1 - q * q));
        g.rotate(Math.PI / 2);
        g.scale(z, z);
        SH.bird("#6a55b8", "#ff4a6a");
      },
    },
  },
  art(s, an) {
    g.rotate(an);
    SH.bird("#9a83ea", "#ff4a6a");
  },
});

/* ---------- Hex doll: what one suffers, all feel ---------- */
// pins a doll to e and ties its nearest n neighbours to it
function hexPin(e, w, d, n, rag) {
  if (e.dead || e.ln) return;
  const L = within(e.x, e.y, w.reach)
    .filter((f) => f != e && !f.ln)
    .sort(SH.by(e))
    .slice(0, n);
  sfx("crystal", { x: e.x });
  link([e, ...L], w.share, "doll");
  put("doll", "doll", { e, x: e.x + e.r * 0.95, y: e.y - e.r * 0.5, m: e.id, lg: e.lg, d, rag });
  if (w.mark2) vuln(e, "hexed", w.mark2);
  for (const f of [e, ...L]) if (w.jinx) f.weak = 1;
  if (w.pull) for (const f of [e, ...L]) put("doll", "pull", { e: f, px: w.pull, sec: 0.3, l: 0.35 });
  if (w.lash)
    soon(0.12, () => {
      for (const f of L)
        if (!f.dead) {
          hurt(f, d * w.lash, { area: 1, lk: 1, c: "#ff9ad0", w: "doll" });
          puff(f.x, f.y, "#ff9ad0", 4, 90);
        }
    });
}
spell("doll", {
  cl: "shadow",
  n: "Hex doll",
  rn: "Hex",
  c: "#a03a7a",
  col: "#ff9ad0",
  i: SH.I.doll,
  t: "Seeks an enemy at each bounce, pins a doll to it and ties it to its neighbours. What one suffers, all feel in part.",
  tier: 1,
  base: { cnt: 1, mul: 6, sz: 1.2, share: 0.35, pins: 3, reach: 130, home: 1 },
  tree: [
    [
      "Needle",
      ["Long needle", "+20% damage", { mul: 0.2 }],
      ["Twist", "The needle jabs the pinned enemy 3 more times, 7% damage each", { jab: 0.07 }],
      ["Sore spot", "The pinned enemy takes 10% more damage from everything", { mark2: 0.1 }],
      ["Pin cushion", "Whenever the pinned enemy is hurt a pin sticks in, up to 8. At the end each does 2% damage", { cush: 0.02 }],
      ["Burn the doll", "At the end of the cast the doll goes up in flames: 10% damage to all it ties together", { pyre: 0.1 }],
    ],
    [
      "Thread",
      ["Long thread", "Ties 1 more enemy, and reaches further", { pins: 1, reach: 25 }],
      ["Lash", "The threads snap tight for 10% damage to every tied enemy", { lash: 0.1 }],
      ["Tight thread", "Tied enemies feel 40% instead of 35%", { share: 0.05 }],
      ["Passed on", "When a tied enemy dies its thread jumps to the nearest free one, up to 4 times per cast", { pass: 4 }],
      ["Great web", "Ties 2 more enemies, from much further away", { pins: 2, reach: 90 }],
    ],
    [
      "Dolls",
      ["Bad luck", "Tied enemies hit you half as hard", { jinx: 1 }],
      ["Tug", "The threads pull every tied enemy a little way back", { pull: 26 }],
      ["Grief", "When a tied enemy dies, the others take 15% damage, up to 5 times per cast", { grief: 0.15 }],
      ["Rag doll", "A small doll leaps to a free enemy for 10% damage and ties 1 more", { rags: 1 }],
      ["Doll family", "Two more small dolls leap out", { rags: 2 }],
    ],
  ],
  icons: { pins: SH.I.thread, share: SH.I.thread, lash: SH.I.thread, pass: I.loop, rags: SH.I.doll, jab: SH.I.pin, cush: SH.I.pin, pyre: I.flame, mark2: I.ring, pull: SH.I.hook, jinx: I.shield, grief: I.skull },
  show: [
    ["Shared damage", (w) => Math.min(0.5, w.share), (v) => Math.round(v * 100) + "%"],
    ["Tied enemies", (w) => w.pins, String],
    ["Small dolls", (w) => w.rags, String],
  ],
  kids: 3,
  threads: 1, // draws its own links
  hit(s, w, e) {
    if (e.dead) return "pass";
    if (e.ln) return "pass"; // already tied: look for another
    hexPin(e, w, s.d, w.pins);
    if (w.rags) {
      const used = [];
      for (let i = 0; i < w.rags; i++) {
        const f = foes.filter((q) => !q.dead && !q.ln && !used.includes(q.id)).sort(SH.by(e))[0];
        if (!f) break;
        used.push(f.id);
        const q = child(s, Math.atan2(f.y - e.y, f.x - e.x), 0.1, { max: 3, life: 2.5, r: 7, seen: [e.id], x: e.x, y: e.y });
        if (q) q.m.to = f.id;
      }
    }
    return "stop";
  },
  kid: {
    step(s, w, dt) {
      const f = foes.find((q) => q.id == s.m.to && !q.dead && !q.ln) || foes.filter((q) => !q.dead && !q.ln).sort(SH.by(s))[0];
      if (f) steer(s, f, 14, dt);
    },
    hit(s, w, e) {
      if (e.dead || e.ln) return "pass";
      hexPin(e, w, s.d, 1, 1);
      return "stop";
    },
    art(s) {
      g.rotate(T * 9);
      g.scale(0.55, 0.55);
      hexDoll();
    },
  },
  death(e, w) {
    if (e.lk != "doll" || !e.ln) return;
    const L = foes.filter((f) => !f.dead && f.ln && f.lg == e.lg);
    if (w.grief && L.length && can("doll", "grief", 5))
      for (const f of L) hurt(f, power("doll") * w.grief, { area: 1, lk: 1, c: "#ff9ad0", w: "doll" });
    if (w.pass && L.length) {
      const f = foes.filter((q) => !q.dead && !q.ln && hyp(q.x - e.x, q.y - e.y) < 190).sort(SH.by(e))[0];
      if (f && can("doll", "pass", w.pass)) {
        Object.assign(f, { ln: e.ln, lg: e.lg, lk: "doll" });
        if (w.jinx) f.weak = 1;
        puff(f.x, f.y, "#ff9ad0", 5, 90);
      }
    }
  },
  things: {
    pull: {
      cap: 12,
      tick: 0.016,
      ticks: 60,
      hold: 1,
      pulse(t) {
        const e = foes.find((q) => q.id == t.e && !q.dead);
        if (e) SH.drag(e, t.px * SH.part(t));
      },
      draw() {},
    },
    doll: {
      cap: 6,
      r: 6,
      over: 1,
      tick: 0.45,
      ticks: 3,
      pulse(t, w) {
        const e = w.jab && !t.rag && foes.find((q) => q.id == t.m && !q.dead);
        if (!e) return;
        t.jb = t.age;
        sting("doll", e, t.d * w.jab);
      },
      soak(t, e, d, w) {
        if (w.cush && !t.rag && e.id == t.m) t.pn = Math.min(8, (t.pn || 0) + 1);
      },
      end(t, w) {
        const e = foes.find((q) => q.id == t.m && !q.dead);
        if (w.cush && t.pn && e) sting("doll", e, t.d * w.cush * t.pn);
        if (!w.pyre) return;
        t.fire = t.age;
        t.l = 0.8;
        sfx("boom_big", { x: t.x });
        soon(0.3, () => {
          for (const f of [...foes])
            if (!f.dead && f.ln && f.lg == t.lg) {
              puff(f.x, f.y, "#ff5fa8", 9, 150);
              ring(f.x, f.y, f.r * 2, "#ff9ad0");
              hurt(f, t.d * w.pyre, { area: 1, lk: 1, c: "#ff9ad0", w: "doll" });
            }
        });
      },
      draw(t) {
        // threads run from the doll to everyone it ties, and light up when pain runs through them
        for (const f of foes) {
          if (f.dead || !f.ln || f.lg != t.lg) continue;
          const q = f.id == t.m ? 0 : 1,
            mx = (t.x + f.x) / 2,
            my = (t.y + f.y) / 2 + 14 + Math.sin(T * 3 + f.id) * 3;
          if (q) {
            const p = Math.min(1, t.age / 0.14);
            g.globalAlpha = t.a * (f.hit > 0 ? 1 : 0.55);
            g.beginPath();
            g.moveTo(t.x, t.y);
            g.quadraticCurveTo(mx, my, t.x + (f.x - t.x) * p, t.y + (f.y - t.y) * p);
            stroke(f.hit > 0 ? "#ffd3ea" : "#ff5fa8", f.hit > 0 ? 3 : 1.6);
          }
        }
        g.globalAlpha = t.a;
        g.translate(t.x, t.y);
        g.rotate(Math.sin(T * 4 + t.id) * 0.12);
        const z = (t.rag ? 0.62 : 0.9) * (1 + 0.25 * Math.max(0, 1 - (t.age - (t.jb ?? -9)) * 6));
        g.scale(z, z);
        if (t.fire != null) {
          const f = Math.sin(T * 22) * 3;
          poly("#ff3f8a", -13, 8, -15 + f, -8, -7, -3, f, -27, 7, -4, 15 + f, -10, 13, 8);
          poly("#ffd3ea", -7, 7, -7 + f, -4, 0, -14, 7 + f, -4, 7, 7);
        }
        hexDoll();
        for (let i = 0; i < (t.pn || 0); i++) {
          const a = i * 2.4;
          ln("#f4ead4", 1.4, Math.cos(a) * 3, 2 + Math.sin(a) * 4, Math.cos(a) * 13, 2 + Math.sin(a) * 13);
          el(Math.cos(a) * 13, 2 + Math.sin(a) * 13, 1.8, 1.8, "#ff5fa8");
        }
      },
    },
  },
  art(s, an) {
    g.rotate(an);
    ln("#3a0c28", 5.5, -10, 0, 15, 0);
    ln("#f4ead4", 2.6, -10, 0, 20, 0);
    g.save();
    g.translate(-4, 0);
    g.rotate(Math.PI / 2);
    g.scale(0.85, 0.85);
    hexDoll();
    g.restore();
  },
});
// a rag doll with button eyes, about 24 units tall
function hexDoll() {
  for (const [c, w] of [
    ["#3a0c28", 8.5],
    ["#d8a878", 5],
  ]) {
    ln(c, w, -9, 0, 9, 0);
    ln(c, w, 0, 2, -5, 12);
    ln(c, w, 0, 2, 5, 12);
    ln(c, w + 2, 0, 0, 0, 4);
    el(0, -8, w / 2 + 4, w / 2 + 3.6, c);
  }
  el(-2.6, -8.5, 1.7, 1.7, "#3a0c28");
  el(2.6, -8.5, 1.7, 1.7, "#3a0c28");
  poly("#ff5fa8", 0, 5, -3, 1.6, -1.5, 0, 0, 1.4, 1.5, 0, 3, 1.6);
}

/* ---------- Shadow hook: drags them back up the board ---------- */
spell("hook", {
  cl: "shadow",
  n: "Shadow hook",
  rn: "Hook",
  c: "#4a3a8f",
  col: "#8f6bff",
  i: SH.I.hook,
  t: "Passes through enemies and drags them back up the board with it.",
  tier: 2,
  base: { cnt: 1, mul: 1.85, sz: 1.4, drag: 45 },
  tree: [
    [
      "Barb",
      ["Barbed tip", "+20% damage", { mul: 0.2 }],
      ["Rip", "The barb tears out when the drag ends, for 25% damage", { rip: 0.25 }],
      ["Crash", "Dragged enemies that bump into others hurt both for 25% damage", { crash: 0.25 }],
      ["Old wounds", "+35% damage to enemies that are already hurt", { hurtd: 0.35 }],
      ["Slam", "At its 4th catch the hook bursts, dealing 180% damage to all around. Once per cast", { slam: 1.8 }],
    ],
    [
      "Chain",
      ["Strong pull", "Drags half again as far", { drag: 22 }],
      ["Both ways", "It drags enemies up on its way back down too", { down: 1 }],
      ["Shackles", "Dragged enemies take 15% more damage from everything this cast", { shack: 0.15 }],
      ["Winded", "Dragged enemies hit you half as hard", { wind: 1 }],
      ["Reel in", "At the end of the cast a chain yanks the closest enemy a full step back for 200% damage", { reel: 2 }],
    ],
    [
      "Claws",
      ["Wide claw", "15% bigger", { sz: 0.15 }],
      ["Splinters", "The first catch throws 2 small claws at 20% damage. They pass through enemies", { claws: 2 }],
      ["Heavy links", "Each enemy it catches makes it 6% stronger, up to 5 times", { links: 0.06 }],
      ["Twin hook", "A second hook flies mirrored at 25% damage", { twin: 0.25 }],
      ["Grave hand", "At the end of the cast a giant hand grabs the thickest crowd, 50% damage, and drags it back", { hand: 0.5 }],
    ],
  ],
  icons: { drag: SH.I.chain, down: I.loop, shack: SH.I.chain, wind: I.shield, reel: SH.I.chain, claws: I.fork, links: SH.I.chain, twin: SH.I.hook, hand: SH.I.hand, rip: SH.I.pin, crash: I.hit, hurtd: I.drop, slam: I.sun },
  show: [["Drag", (w) => w.drag, (v) => Math.round(v) + ""]],
  kids: 6,
  tail: 0,
  spawn(s, w) {
    const q = w.twin && twin(s, -Math.PI - Math.atan2(s.vy, s.vx), w.twin, 0.8);
    if (q) q.m.two = 1;
  },
  power: (s, w, e) => 1 + (w.hurtd && e.hp < e.mx * 0.999 ? w.hurtd : 0),
  hit(s, w, e) {
    const n = (s.m.n = (s.m.n || 0) + 1);
    if (w.links && n <= 5) s.d += s.d0 * w.links;
    if (!e.dead && (s.vy < 0 || w.down)) hookOn(s, w, e);
    if (w.claws && !s.m.two && n == 1)
      for (const q of [-1, 1]) child(s, Math.atan2(s.vy, s.vx) + q * 0.55, 0.2, { max: 1, pc: 9, r: 7, life: 1.2, seen: [e.id] });
    if (w.slam && !s.m.two && n >= 4 && can("hook", "slam", 1)) blast(s.k, s.x, s.y, s.d0 * w.slam, 66, { big: 1 });
    return "pass";
  },
  kid: {
    hit: () => "pass",
    art(s, an) {
      g.rotate(an);
      g.scale(0.62, 0.62);
      hookArt();
    },
  },
  end(w, k) {
    if (w.reel) {
      const e = SH.prey();
      if (e) {
        put(k, "grab", { e, px: 999, sec: 0.4, l: 0.75, wait: 0.2, reel: 1 });
        sfx("launcher", { x: e.x });
        soon(0.2, () => {
          ring(e.x, e.y, e.r * 2.4, "#c9b4ff", 1);
          sting(k, e, power(k) * w.reel, { re: 1 });
        });
      }
    }
    if (w.hand) {
      const c = crowd(70);
      if (!c) return;
      const at = w.reel ? 0.45 : 0,
        d = power(k) * w.hand;
      soon(at, () => {
        put(k, "hand", { x: c.x, y: c.y + 6, l: 1.05 });
        sfx("portal", { x: c.x });
      });
      soon(at + 0.4, () => {
        sfx("boom_big", { x: c.x });
        ring(c.x, c.y, 92, "#8f6bff");
        for (const e of within(c.x, c.y, 78)) {
          sting(k, e, d, { re: 1 });
          if (!e.dead) put(k, "grab", { e, px: w.drag * 1.4, sec: 0.45, l: 0.5, hid: 1 });
        }
      });
    }
  },
  things: {
    // an enemy on the hook
    grab: {
      cap: 16,
      tick: 0.016,
      ticks: 80,
      hold: 1,
      pulse(t, w) {
        const e = foes.find((q) => q.id == t.e && !q.dead);
        if (!e || t.age < (t.wait || 0)) return;
        if (t.wait) {
          t.age = 0;
          t.wait = 0;
        }
        SH.drag(e, t.px * SH.part(t));
        if (!w.crash || t.hid || t.cr) return;
        const f = foes.find((q) => q != e && !q.dead && q.y < e.y && hyp(q.x - e.x, q.y - e.y) < q.r + e.r);
        if (!f) return;
        t.cr = 1;
        if (!can("hook", "crash", 8)) return;
        puff((e.x + f.x) / 2, (e.y + f.y) / 2, "#c9b4ff", 6, 150);
        for (const q of [e, f]) sting("hook", q, t.d * w.crash);
      },
      draw(t) {
        if (t.hid) return;
        if (t.reel) {
          const q = Math.min(1, (t.age + (t.wait ? 0 : 1)) / 0.2);
          shChain(t.x, FT - 10, t.x, FT - 10 + (t.y - FT) * q);
        } else if (t.sh && !t.sh.dead && hyp(t.sh.x - t.x, t.sh.y - t.y) < 170) shChain(t.x, t.y, t.sh.x, t.sh.y);
        g.translate(t.x, t.y - 4);
        g.rotate(-Math.PI / 2);
        g.scale(1.7, 1.7);
        hookArt();
      },
    },
    hand: {
      cap: 1,
      hold: 1,
      draw(t) {
        const q = cl(t.age / 0.4, 0, 1),
          shut = cl((t.age - 0.3) / 0.15, 0, 1),
          up = Math.max(0, t.age - 0.45) * 60;
        glow("#5a35d0", t.x, t.y, 100, 0.55 * t.a);
        g.globalAlpha = t.a * 0.9;
        g.translate(t.x, t.y - 16 + 60 * (1 - q) - up);
        g.scale(0.6 + 0.6 * q, 0.6 + 0.6 * q);
        for (const [c, w] of [
          ["#a88bff", 24],
          ["#3a2580", 19],
        ]) {
          ln(c, w + 12, 0, 80, 0, 34);
          el(0, 26, 27 + (w - 19) / 2, 25 + (w - 19) / 2, c);
          for (let i = 0; i < 5; i++) {
            const a = -2.75 + i * 0.58,
              r = i % 4 ? 66 : 56,
              b = a + (i - 2) * -0.2 * shut;
            ln(c, w - 4, Math.cos(a) * 20, 24 + Math.sin(a) * 14, Math.cos(a) * r * 0.75, 18 + Math.sin(a) * r * 0.75, Math.cos(b) * r * (1.12 - 0.3 * shut), 18 + Math.sin(b) * r * (1.12 - 0.3 * shut));
          }
        }
      },
    },
  },
  trail(s) {
    const t = s.tr,
      n = t.length;
    if (n > 5) shChain(t[0], t[1], s.x, s.y, t);
  },
  art(s, an) {
    g.rotate(an);
    hookArt();
  },
});
function hookOn(s, w, e) {
  if (w.wind) e.weak = 1;
  if (w.shack) vuln(e, "shack", w.shack);
  if (thingsOf("hook", "grab").some((t) => t.e == e.id)) return;
  const t = put("hook", "grab", { e, px: w.drag, sec: 0.35, l: 0.42, sh: s, d: s.d0 });
  if (!t) return;
  if (can("hook", "clank", 4)) sfx("rune", { x: e.x, v: 0.5 });
  if (w.rip && can("hook", "rip", 10))
    soon(0.4, () => {
      if (e.dead) return;
      puff(e.x, e.y, "#c9b4ff", 5, 130);
      sting("hook", e, s.d0 * w.rip);
    });
}
// a chain from one point to another, or along a tail
function shChain(x, y, x2, y2, t) {
  g.setLineDash([]);
  if (t) ln("#1d1140", 5, ...t, x2, y2);
  else ln("#1d1140", 5, x, y, x2, y2);
  g.setLineDash([4, 6]);
  if (t) ln("#a88bff", 2.4, ...t, x2, y2);
  else ln("#a88bff", 2.4, x, y, x2, y2);
  g.setLineDash([]);
}
function hookArt() {
  for (const [c, w] of [
    ["#150c30", 7],
    ["#c9b4ff", 3.4],
  ]) {
    g.beginPath();
    g.moveTo(-14, 0);
    g.lineTo(4, 0);
    g.arc(3, -7, 7, 1.5, -2.6, true);
    stroke(c, w);
    ln(c, w, -3.5, -10, -6, -5, 0, -6);
  }
  circ(-14, 0, 3, "#c9b4ff", 2);
}

/* ---------- Plague jar: sickness that spreads ---------- */
const shSick = (e) => e.psn > 0;
// makes an enemy sick and shows it
function shInfect(e, n, d) {
  // doses of different strength add up by their damage, not by their number
  const now = shSick(e) ? e.psn * e.pd : 0,
    pd = Math.max(shSick(e) ? e.pd : 0, d);
  e.psn = Math.min(8, (now + n * d) / pd);
  e.pd = pd;
  e.pk = "plague";
  const w = WS.plague;
  if (w.sores) vuln(e, "sores", w.sores);
  if (w.frail) e.weak = 1;
  puff(e.x, e.y, "#c8f03c", 3, 70);
}
// a drop of sickness hops from one enemy to another
function plagueHop(e, f, n, d) {
  put("plague", "hop", { x: e.x, y: e.y, x2: f.x, y2: f.y, l: 0.34 });
  shInfect(f, n, d);
}
function shJar(s, w, m = 1, e) {
  const r = w.cloud * Math.sqrt(w.size),
    d = s.d0 * w.psm * m * (1 + (w.shake || 0) * Math.min(5, s.b));
  put("plague", "cloud", { x: s.x, y: s.y, r, d });
  ring(s.x, s.y, r, "#c8f03c", 1);
  puff(s.x, s.y, "#c8f03c", 10, 150);
  sfx("wet", { x: s.x });
  sfx("ice", { x: s.x, v: 0.5 });
  for (const f of within(s.x, s.y, r)) shInfect(f, 1, d);
  if (s.m.n) return; // only the first break throws shards and rats
  if (w.shards) for (let i = 0; i < w.shards; i++) child(s, (i * TAU) / w.shards + 0.3, 0.08, { max: 1, life: 0.6, r: 4, seen: e ? [e.id] : [] });
  for (let i = 0; i < (w.rats || 0); i++) {
    const q = child(s, i * 2.1 + 0.8, 0.05, { max: 3, life: 2.6, r: 6, v: 0.62, seen: e ? [e.id] : [] });
    if (q) Object.assign(q.m, { rat: 1, d });
  }
}
spell("plague", {
  cl: "shadow",
  n: "Plague jar",
  rn: "Plague",
  c: "#5a7a14",
  col: "#c8f03c",
  i: SH.I.jar,
  t: "Breaks into a sick cloud. The sick are hurt at every step, and when one dies it jumps to 2 neighbours.",
  tier: 3,
  base: { cnt: 1, mul: 3.7, sz: 1.2, cloud: 66, psm: 0.6, jump: 2, hop: 95, home: 1 },
  tree: [
    [
      "Venom",
      ["Strong brew", "+20% damage", { mul: 0.2 }],
      ["Weak knees", "The sick hit you half as hard", { frail: 1 }],
      ["Sores", "The sick take 15% more damage from everything", { sores: 0.15 }],
      ["Fester", "Every step adds a dose to the sick, up to 3 doses", { fester: 3 }],
      ["Boils", "At the end of the cast the 5 sickest enemies burst for 15% damage to all around", { boils: 0.15 }],
    ],
    [
      "Vapour",
      ["Big cloud", "25% wider cloud", { cloud: 17 }],
      ["Stirred", "Another spell flying through the cloud doses all in it again, once per cast", { stir: 1 }],
      ["Catching", "Jumps to 1 more neighbour, and reaches further", { jump: 1, hop: 45 }],
      ["Thick air", "The cloud stays for 2 more steps", { stay: 2 }],
      ["Epidemic", "At the end of the cast up to 6 of the sick each give half a dose to the nearest healthy enemy", { epi: 6 }],
    ],
    [
      "Jars",
      ["Shake well", "Each bounce before it breaks makes the sickness 8% stronger, up to 5 bounces", { shake: 0.08 }],
      ["Shards", "Throws 5 shards when it breaks, 8% damage each", { shards: 5 }],
      ["Lab rat", "A rat runs out and bites up to 2 enemies, each bite 5% damage and a quarter dose of sickness", { rats: 1 }],
      ["Second rat", "Two rats run out instead of one", { rats: 1 }],
      ["Tough jar", "It survives its first 2 breaks and flies on to others at 20% damage", { tough: 2 }],
    ],
  ],
  icons: { cloud: SH.I.cloud, stay: SH.I.cloud, stir: I.swirl, jump: I.fork, epi: I.orbs, rats: SH.I.rat, shards: I.hit, shake: I.zig, tough: SH.I.jar, fester: I.drop, boils: I.sun, sores: I.ring, frail: I.shield },
  show: [
    ["Sickness per step", (w, k) => power(k) * w.psm, (v) => fmt(v)],
    ["Cloud size", (w) => w.cloud, (v) => Math.round(v) + ""],
    ["Jumps to", (w) => w.jump, String],
  ],
  kids: 9,
  drip: ["#c8f03c", 0.2],
  power: (s) => (s.m.n ? 0.2 : 1),
  hit(s, w, e) {
    shJar(s, w, s.m.n ? 0.2 : 1, e);
    s.m.n = (s.m.n || 0) + 1;
    // a tough jar flies on to someone outside this cloud, the healthy first
    const r = w.cloud * Math.sqrt(w.size),
      f = foes.filter((q) => !q.dead && hyp(q.x - s.x, q.y - s.y) > r + q.r).sort((a, b) => !!shSick(a) - !!shSick(b) || SH.by(s)(a, b))[0];
    if (s.m.n > (w.tough || 0) || !f) return "stop";
    for (const q of within(s.x, s.y, r)) s.seen.push(q.id);
    turnTo(s, f);
    return "pass";
  },
  exit(s, w, why) {
    if (why == "bounces" && !s.m.n) shJar(s, w); // never wasted
  },
  death(e, w) {
    if (!shSick(e) || e.pk != "plague" || !can("plague", "jump", 12)) return;
    const L = within(e.x, e.y, w.hop)
      .filter((f) => !shSick(f))
      .sort(SH.by(e))
      .slice(0, w.jump);
    for (const f of L) plagueHop(e, f, 1, e.pd);
  },
  march(w) {
    if (w.fester) for (const e of foes) if (shSick(e) && e.pk == "plague" && e.psn < w.fester) shInfect(e, 1, e.pd);
  },
  end(w, k) {
    const S_ = foes.filter((e) => !e.dead && shSick(e) && e.pk == "plague");
    if (w.epi) {
      let n = 0;
      for (const e of S_) {
        if (n >= w.epi) break;
        const f = foes.filter((q) => !q.dead && !shSick(q)).sort(SH.by(e))[0];
        if (f && hyp(f.x - e.x, f.y - e.y) < 240) (plagueHop(e, f, 1, e.pd / 2), n++);
      }
      if (n) {
        sfx("wet");
        soon(0.3, () => 0); // time to see it jump
      }
    }
    if (w.boils)
      S_.sort((a, b) => b.psn - a.psn)
        .slice(0, 5)
        .forEach((e, i) => soon(0.1 + i * 0.09, () => blast(k, e.x, e.y, power(k) * w.boils, 46)));
  },
  kid: {
    step(s, w, dt) {
      if (!s.m.rat) return;
      const e = foes.filter((q) => !q.dead && !s.seen.includes(q.id) && !(s.m.bit || "").includes("," + q.id + ",")).sort((a, b) => !!shSick(a) - !!shSick(b) || SH.by(s)(a, b))[0];
      if (e) steer(s, e, 9, dt);
    },
    hit(s, w, e) {
      if (!s.m.rat) return;
      if (!e.dead) shInfect(e, 1, s.m.d / 4);
      s.m.bit = (s.m.bit || ",") + e.id + ",";
      return (s.m.c = (s.m.c || 0) + 1) < 2 ? "pass" : "stop";
    },
    art(s, an) {
      g.rotate(an);
      if (!s.m.rat) return poly("#e4ff8a", 6, 0, -4, -3.4, -2, 3);
      const q = Math.sin(T * 30) * 3;
      g.beginPath();
      g.moveTo(-9, 0);
      g.quadraticCurveTo(-16, q * 2, -23, -q);
      stroke("#d89a9a", 2);
      el(-2, 0, 10, 6, "#10160a");
      el(-2, 0, 8.4, 4.6, "#6f7a4a");
      el(8, 0, 5, 3.8, "#6f7a4a");
      el(5, -4, 2.6, 2.6, "#d89a9a");
      el(5, 4, 2.6, 2.6, "#d89a9a");
      el(10, -1.6, 1.1, 1.1, "#c8f03c");
      el(10, 1.6, 1.1, 1.1, "#c8f03c");
    },
  },
  things: {
    cloud: {
      cap: 5,
      steps: 1,
      walks: 1,
      touch(t, s, w) {
        if (!w.stir || s.k == "plague" || !can("plague", "stir", w.stir)) return;
        t.st = t.age;
        ring(t.x, t.y, t.r, "#c8f03c");
        sfx("wet", { x: t.x });
        for (const e of within(t.x, t.y, t.r)) shInfect(e, 1, t.d);
      },
      walk(t, e) {
        if (!shSick(e)) shInfect(e, 1, t.d);
      },
      draw(t) {
        const o = 1 + 0.18 * Math.max(0, 1 - (t.age - (t.st ?? -9)) * 3),
          r = t.r * Math.min(1, 0.3 + t.age * 5) * o,
          a = t.a;
        g.globalAlpha = 0.34 * a;
        for (let i = 0; i < 7; i++) {
          const q = i * 0.9 + T * 0.25 + t.id;
          el(t.x + Math.cos(q) * r * 0.62, t.y + Math.sin(q) * r * 0.55, r * 0.42, r * 0.36, i % 2 ? "#3c5210" : "#55731a");
        }
        el(t.x, t.y, r * 0.7, r * 0.6, "#4a6614");
        g.globalAlpha = 0.8 * a;
        for (let i = 0; i < 4; i++) {
          const q = (T * 0.5 + i * 0.27 + t.id * 0.37) % 1,
            x = t.x + Math.sin(i * 2.4 + t.id) * r * 0.7;
          circ(x, t.y + r * 0.4 - q * r * 0.8, 1.5 + 3 * q, "#c8f03c", 1.4);
        }
      },
    },
    hop: {
      cap: 8,
      over: 1,
      r: 1,
      draw(t) {
        const q = Math.min(1, t.age / 0.3),
          at = (p) => [t.x + (t.x2 - t.x) * p, t.y + (t.y2 - t.y) * p - Math.sin(p * Math.PI) * 34];
        wave(8, (i) => at(q * i));
        g.globalAlpha = 0.5 * t.a;
        stroke("#c8f03c", 2.4);
        g.globalAlpha = t.a;
        el(...at(q), 6, 6, "#2c3d08");
        el(...at(q), 4.4, 4.4, "#c8f03c");
      },
    },
  },
  art(s) {
    g.rotate(Math.sin(T * 9) * 0.5 + (s.b || 0) * 0.6);
    box("#1a2606", -10, -9, 20, 21, 8);
    box("#8fae5a", -8.4, -7.4, 16.8, 18, 6.5);
    box("#c8f03c", -7, -1, 14, 10.4, 5);
    el(-3, 3, 1.8, 1.8, "#5a7a14");
    el(3, 6, 2.3, 2.3, "#5a7a14");
    el(2, 1, 1.2, 1.2, "#5a7a14");
    box("#1a2606", -7, -15, 14, 7, 2.5);
    box("#a87a44", -5.4, -13.6, 10.8, 4.6, 1.5);
    ln("#f4ffd0", 1.8, -5.6, -4, -5.6, 3);
  },
});

/* ---------- Reaper: the scythe that comes back ---------- */
spell("reaper", {
  cl: "shadow",
  n: "Reaper",
  rn: "Reaper",
  c: "#2f6a4a",
  col: "#b9ffcf",
  i: SH.I.scythe,
  t: "A scythe that comes back to you. Enemies it passes twice are cut deep, and its kills make your next throw wider.",
  tier: 4,
  base: { cnt: 1, mul: 2, sz: 1.9, deep: 1.5, wide: 0.05 },
  tree: [
    [
      "Blade",
      ["Keen edge", "+20% damage", { mul: 0.2 }],
      ["Deep cut", "The second cut does 210% extra instead of 150%", { deep: 0.6 }],
      ["Cull", "Finishes off enemies under 10% health, but never bosses", { exec: 0.1 }],
      ["Wide swing", "The first 6 deep cuts also hit enemies next to them for 40% damage", { swing: 0.4 }],
      ["Harvest moon", "The 2nd deep cut brings down a moon blade: 100% damage in a wide circle. Once per cast", { moon: 1 }],
    ],
    [
      "Return",
      ["Heavy return", "+20% damage on its way back", { home2: 0.2 }],
      ["Soul lights", "When you catch it, 3 souls fly at the closest enemies for 15% damage", { wisp: 3 }],
      ["Throw again", "When you catch it you throw it again at the thickest crowd, for 12% damage", { again: 1 }],
      ["Detour", "On its way back it swings by an enemy it has cut only once", { tour: 1 }],
      ["Scythe storm", "The second throw is 3 scythes at once", { storm: 2 }],
    ],
    [
      "Harvest",
      ["Wider still", "Each kill makes the next throw 8% wider instead of 5%, up to 8 kills", { wide: 0.03 }],
      ["Hungry blade", "Each kill also makes the next throw 4% stronger, up to 8 kills", { fed: 0.04 }],
      ["Grim tally", "Kills by your other spells count too", { tally: 1 }],
      ["Long shadow", "10% bigger", { sz: 0.1 }],
      ["Death walks", "At the end of the cast Death sweeps the row closest to you: 40% damage, +10% for each kill this cast", { death: 0.4 }],
    ],
  ],
  icons: { deep: SH.I.scythe, swing: SH.I.scythe, moon: I.moon, home2: I.loop, tour: I.zig, wisp: SH.I.soul, again: SH.I.scythe, storm: I.fan, wide: SH.I.soul, fed: SH.I.soul, tally: I.skull, death: I.skull },
  show: [
    ["Second cut", (w) => 1 + w.deep, (v) => "x" + +v.toFixed(1)],
    ["Wider per kill", (w) => w.wide, (v) => Math.round(v * 100) + "%"],
    ["Throws", (w) => 1 + (w.again || 0) + (w.storm || 0), String],
  ],
  rmax: 36,
  tail: 0,
  kids: 6,
  start() {
    cs.souls = Math.min(8, run.souls || 0); // gathered last time
    run.souls = 0;
  },
  spawn(s, w) {
    const n = cs.souls || 0;
    s.r = Math.min(46, s.r * (1 + n * w.wide));
    s.d *= 1 + n * (w.fed || 0);
    s.d0 = s.d;
    s.m.z = n;
    if (n) ring(s.x, s.y - 20, 30 + n * 5, "#b9ffcf");
  },
  step(s, w, dt) {
    const m = s.m;
    m.t = (m.t || 0) + dt;
    if (!m.back) {
      if (m.t < (m.th ? 0.6 : 0.85) + LEN * 0.35 && s.b < s.max && !(m.t > 0.25 && s.vy < 0 && s.y < Math.min(...foes.map((e) => (e.dead ? K : e.y))) - 70)) return;
      Object.assign(m, { back: 1, t: 0 });
      s.seen = [];
      sfx("wind", { x: s.x, v: 0.6 });
    }
    if (m.t > 2.6) s.life = 0; // stuck behind something
    let to = { x: PX, y: K + 60 };
    if (w.tour && (m.v || 0) < w.tour && m.t < 1.5) {
      const e = foes.filter((q) => !q.dead && m["h" + q.id] == 1).sort(SH.by(s))[0];
      if (e) to = e;
    }
    steer(s, to, to.id ? 11 : 7, dt);
  },
  bounce(s) {
    if (s.m.back) s.max++;
  },
  power(s, w, e) {
    const n = (s.m["h" + e.id] = (s.m["h" + e.id] || 0) + 1);
    s.m.deep = n == 2;
    return (n == 2 ? 1 + w.deep : 1) * (s.m.back ? 1 + (w.home2 || 0) : 1);
  },
  hit(s, w, e) {
    const m = s.m;
    if (!m.deep) {
      if (m["h" + e.id] == 1 && !e.dead) put(s.k, "scar", { e, a: Math.atan2(s.vy, s.vx) });
      return "pass";
    }
    if (m.back) m.v = (m.v || 0) + 1;
    for (const t of thingsOf(s.k, "scar")) if (t.e == e.id) fade(t);
    put(s.k, "slash", { x: e.x, y: e.y, a: Math.atan2(s.vy, s.vx), l: 0.22 });
    if (can(s.k, "ting", 5)) sfx("crystal", { x: e.x });
    if (w.swing && can(s.k, "swing", 6)) for (const f of within(e.x, e.y, 50)) if (f != e) sting(s.k, f, s.d * w.swing);
    if (w.moon && (cs.deeps = (cs.deeps || 0) + 1) >= 2 && can(s.k, "moon", 1)) {
      const x = e.x,
        y = e.y,
        d = s.d * w.moon;
      put(s.k, "moon", { x, y, l: 0.75 });
      sfx("prism", { x });
      soon(0.38, () => {
        sfx("boom_big", { x });
        ring(x, y, 100, "#b9ffcf", 1);
        for (const f of within(x, y, 95)) sting("reaper", f, d, { re: 1 });
      });
    }
    return "pass";
  },
  exit(s, w, why) {
    if (why != "out" || !s.m.back) return;
    const m = s.m;
    ring(PX, K + 6, 34, "#b9ffcf");
    sfx("gate", { x: PX, v: 0.6 });
    if (w.wisp && !m.th)
      for (let i = 0; i < w.wisp; i++) {
        const q = child({ k: s.k, x: PX, y: K - 6, d: s.d }, -Math.PI / 2 + (i - 1) * 0.6, 0.15, { max: 2, life: 2.2, r: 6, v: 0.8 });
        if (q) q.m.i = i;
      }
    if ((m.th || 0) >= (w.again || 0)) return;
    const c = crowd(70);
    if (!c) return;
    if (!m.th) s.d *= 0.12;
    s.m = { th: (m.th || 0) + 1, z: m.z };
    s.x = PX;
    s.y = K - 10;
    s.b = 0;
    s.max = w.max;
    s.tr = [];
    s.wall = s.bmp = null;
    turnTo(s, c);
    const a = Math.atan2(s.vy, s.vx);
    for (let i = 0; i < (w.storm || 0); i++) {
      const q = twin(s, a + (i % 2 ? 0.38 : -0.38));
      if (q) q.lives = 9;
    }
    return true;
  },
  death(e, w, o) {
    if (o.w != "reaper" && !w.tally) return;
    cs.reaped = (cs.reaped || 0) + 1;
    if (cs.reaped > 8) return;
    run.souls = cs.reaped;
    put("reaper", "soul", { x: e.x, y: e.y, l: 0.6 });
  },
  end(w, k) {
    const e = w.death && SH.prey();
    if (!e) return;
    const y = e.y,
      d = power(k) * (w.death + 0.1 * (cs.reaped || 0));
    put(k, "death", { x: GX, y, l: 1.15 });
    sfx("rewind");
    for (const f of foes)
      if (!f.dead && Math.abs(f.y - y) < 46 + f.r)
        soon(0.3 + (0.6 * f.x) / W, () => {
          if (f.dead) return;
          puff(f.x, f.y, "#b9ffcf", 6, 170);
          sting(k, f, d, { re: 1 });
        });
  },
  kid: {
    step(s, w, dt) {
      const e = SH.prey(s.seen, s.m.i || 0);
      if (e && s.life < 2.1) steer(s, e, 8, dt);
    },
    art(s, an) {
      g.rotate(an);
      const f = Math.sin(T * 14 + s.id) * 3;
      poly("#0e2a1c", 9, 0, 3, -7, -6, -5, -15, f, -6, 5, 3, 7);
      poly("#b9ffcf", 7, 0, 2, -5, -5, -3.4, -12, f, -5, 3.4, 2, 5);
      el(3, -2, 1.4, 1.4, "#0e2a1c");
      el(3, 2, 1.4, 1.4, "#0e2a1c");
    },
  },
  things: {
    // cut once: the next pass cuts deep
    scar: {
      cap: 14,
      draw(t) {
        const r = (foes.find((e) => e.id == t.e)?.r || 14) + 6;
        SH.moon(t.x, t.y, r, 1.57, "#b9ffcf", 0.22);
      },
    },
    slash: {
      cap: 8,
      over: 1,
      draw(t) {
        const q = Math.min(1, t.age / 0.14);
        g.globalAlpha = t.a * 0.85;
        SH.moon(t.x, t.y, 26 + 14 * q, t.age * 9, "#eafff0", 0.24);
      },
    },
    soul: {
      cap: 6,
      over: 1,
      draw(t) {
        const q = Math.min(1, t.age / 0.6);
        glow("#b9ffcf", t.x + (PX - t.x) * q * q, t.y + (K + 20 - t.y) * q * q, 13, 0.9 * t.a);
      },
    },
    moon: {
      cap: 1,
      hold: 1,
      draw(t) {
        const q = cl(t.age / 0.38, 0, 1);
        glow("#3fae78", t.x, t.y, 60 + 60 * q, 0.5 * t.a);
        g.globalAlpha = t.a * 0.9;
        SH.moon(t.x, t.y, 96, -2.4 + q * q * 5.2, "#d9ffe6", 0.42);
      },
    },
    death: {
      cap: 1,
      hold: 1,
      draw(t) {
        const q = cl((t.age - 0.15) / 0.75, 0, 1),
          x = -30 + (W + 60) * q,
          a = t.a;
        g.globalAlpha = 0.5 * a;
        box("#0b1f16", 0, t.y - 46, Math.max(1, x), 92, 0);
        g.globalAlpha = a;
        ln("#b9ffcf66", 2, 0, t.y - 46, x, t.y - 46);
        ln("#b9ffcf66", 2, 0, t.y + 46, x, t.y + 46);
        SH.moon(x - 50, t.y, 58, 0, "#d9ffe6", 0.36);
        // the hooded figure behind the blade
        g.translate(x - 78, t.y + 4);
        poly("#b9ffcf", 0, -52, 20, -30, 24, 0, 34, 42, 14, 34, 0, 44, -14, 34, -34, 42, -24, 0, -20, -30);
        poly("#0b1712", 0, -48, 17, -28, 21, 0, 29, 37, 14, 30, 0, 40, -14, 30, -29, 37, -21, 0, -17, -28);
        el(3, -24, 11, 13, "#20382c");
        el(0, -25, 2.6, 3.4, "#b9ffcf");
        el(8, -25, 2.6, 3.4, "#b9ffcf");
      },
    },
  },
  art(s) {
    const a = T * 13;
    g.rotate(a);
    g.globalAlpha = 0.3;
    SH.moon(0, 0, 15, -2.3, "#b9ffcf", 0.3);
    g.globalAlpha = 1;
    ln("#0e1a14", 4.6, -7, 13, 5, -11);
    ln("#8f7a5c", 2.4, -7, 13, 5, -11);
    ln("#d8c49a", 2.4, -2, 3, 1, 4);
    for (const [c, z] of [
      ["#0e1a14", 1.5],
      ["#d9ffe6", 0],
    ]) {
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(7 + z, -13 - z);
      g.quadraticCurveTo(-9, -18 - z, -16 - z, -2 + z * 2);
      g.quadraticCurveTo(-7, -10 + z, 5 + z, -8 + z);
      g.fill();
    }
    g.rotate(-a);
    for (let i = 0; i < Math.min(8, s.m.z || 0); i++) {
      const q = T * 4 + (i * TAU) / s.m.z;
      el(Math.cos(q) * 14, Math.sin(q) * 14, 1.6, 1.6, "#b9ffcf");
    }
  },
});
