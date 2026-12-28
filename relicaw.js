/* Hexbound: the rarity and family of every relic, second abilities (awakenings), and what a chest offers.
   Loaded after relicsets.js and before game.js: only definitions here. relicsets.js says how to write a relic.

   AW("x_ruby", "blood", 2, () => "text", { event(o, ...) {} }) gives a relic a second ability. It wakes while you hold 2 other
   relics of that family. The events are those of relicsets.js, plus:
     go(o, ...)   called by awGo("x_ruby", ...) from the place where the relic itself does its work
     wake(o)      once, when it wakes up */
let awNow = 1; // 0: leave out the present value, for abilities that are still asleep
const aH = (m) => P(m) + " of your best hit" + (run && awNow ? ` (now ${fmt(best() * m)})` : ""),
  awM = (m) => best() * ovr() * m,
  awHit = (e, m, c) => rsHit(e, awM(m), c),
  awBolt = (x, y, n, m, r = 240) => bolt(x, y, n, awM(m), r),
  // homing sparks
  awSparks = (x, y, n, m) => {
    for (let i = 0; i < n; i++) {
      const z = shot(lead(), R() * TAU, awM(m), { x, y, sub: "spark", max: 1, pc: 0 }),
        e = z && nearest(x, y, null, 700);
      if (e) turnTo(z, e);
    }
  },
  awSay = (s, c = "#ffe9a8", x = GX, y = K - 84) => (rsDid++, say(s, x, y, c, 22, 1));

/* ---------- Rarity and family ---------- */
{
  // family: [rare or lower as "relic rarity", ...]
  const T = {
    hoard: "x_cash0 x_luck1 x_dice1 x_tome1 x_glut1 x_miser1 z_pig1 x_fate2 x_frame2 z_wanted2 x_copy3 x_midas3 x_stone3 z_idol3",
    door: "x_tall0 o_gate0 o_portal0 i_far0 z_static1 z_hoop1 x_doors2 x_quill2 z_broom2 z_well2 z_oil2 x_gates3 x_fork3 z_jaw3 z_round4 z_flip4",
    spring: "a_bnc0 o_kick0 o_bump0 o_wall0 i_deep0 z_moss1 z_net1 x_giant2 z_crack2 z_cap2 z_skip2 z_horn2 z_shard2 x_loop3 z_perp4",
    grave: "v_small0 v_tough0 v_sly0 i_fresh0 x_fever1 z_razor1 z_web1 x_ruby2 x_bell2 x_mold2 x_refund2 x_domino3 z_stone3 z_coat4",
    blood: "x_hp0 i_low0 i_full0 v_boss0 z_slip1 x_cannon2 x_guard2 x_tithe2 x_cup2 x_grudge2 z_bat2 z_scared2 z_tooth2 x_rose3 z_doll3 x_king4",
    storm: "a_cr0 o_keg0 x_critx0 x_react1 z_leak1 x_over2 x_shove2 x_reactb2 x_nova2 x_rain2 z_fuse2 z_jar2 z_blown2 x_core4",
    clock: "i_first0 i_last0 i_near0 x_open1 z_wish1 z_cock1 z_alarm1 z_candle1 z_vane1 z_globe1 x_board2 x_echo2 x_mono2 z_ball2 z_baton2 x_sand3 x_encore3 z_watch3 z_bean3 z_hour4",
    swarm: "a_mul0 a_sz0 i_crowd0 i_few0 x_kegs2 z_train2 z_cracker2 z_cross2 a_cnt3 x_last3 x_twin3 x_solo3 z_shadow3 z_egg3 x_hydra4",
  };
  for (const f in T)
    for (const q of T[f].split(" ")) {
      const r = RELICS[q.slice(0, -1)];
      r.tg ??= f;
      r.rq ??= +q.slice(-1);
    }
  const SP = { darts: "swarm", tether: "door", echo: "clock", pinball: "spring", constellation: "door", coals: "spring", keg: "storm", wheel: "storm", phoenix: "blood", sunfall: "hoard", hail: "swarm", snowball: "spring", skate: "door", bell: "clock", winter: "clock", raven: "grave", doll: "blood", hook: "blood", plague: "grave", reaper: "hoard" },
    CS = { flame: "storm", frost: "clock", arcane: "door", shadow: "grave" },
    FX = { bolt: "storm", charge: "storm", boom: "grave", burn: "grave", psn: "grave", frz: "clock", heal: "blood", spark: "swarm", gem: "hoard" };
  for (const k in RELICS) {
    const r = RELICS[k];
    r.rq ??= k[0] == "t" || /_cnt$/.test(k) ? 1 : (r.mq || 0);
    r.tg ??= r.sp ? SP[r.sp] || "swarm" : r.cl ? CS[r.cl] : r.fx ? FX[r.fx] : "swarm";
    // the strength of one copy
    r.m ??= r.flat ? 1 : Math.max([1.4, 2, 3, 4.7, 4.7][r.mq || 0], [1.4, 1.7, 2.2, 2.8, 4][r.rq]);
  }
  for (const k in RELICS) relCut(RELICS[k]);
  RELICS.x_king.m = 1;
  RELICS.a_cnt.m = 4.5;
}
// relics that were merged into others: an old name gives the new one
function relNow(k) {
  if (RELICS[k]) return k;
  const [a, b, c] = k.split("_"),
    z = a == "s" || a == "c" ? `${a}_${b}_${c == "sz" || c == "mul" ? "mul" : a == "c" ? "bnc" : "cnt"}` : a == "t" ? [`t_kill_${c}`, `t_cast_${c}`, `t_clear_${c}`].find((q) => RELICS[q]) : null;
  return RELICS[z] ? z : null;
}
// older saves: merged relics move over, and what you have found counts at the rarity it has now
function relMigrate(S) {
  const cd = {};
  for (const k in S.cd || {}) if (relNow(k)) cd[relNow(k)] = RELICS[relNow(k)].rq + 1;
  S.cd = Object.assign(Object.fromEntries(Object.entries(S.cd || {}).filter(([k]) => !relNow(k))), cd); // spells of the first version: newSpells() moves them
  const r = S.run2;
  if (!r?.rel) return;
  const L = {};
  for (const k in r.rel) {
    const z = relNow(k);
    if (z) L[z] = { n: (L[z]?.n || 0) + (r.rel[k].n || 1) };
  }
  r.rel = L;
  if (r.br) r.br = relNow(r.br.k) ? { k: relNow(r.br.k), q: RELICS[relNow(r.br.k)].rq } : null;
}

/* ---------- Second abilities ---------- */
const AW = (k, tg, n, t, on) => (RELICS[k].aw = { tg, n, t, on, go: on.go, wake: on.wake });
{
  const soft = (n) => rsNext(foes.length).filter(rsSoft).slice(0, n),
    fly = (k, a, b, l, c) => rsFly(k, a.x, a.y, b.x, b.y, l, c),
    me = () => ({ x: PX, y: K - 20 }),
    strongest = (n = 1) => rsLive().sort((a, b) => b.hp - a.hp).slice(0, n),
    // light from one point to several enemies
    rays = (x, y, L, m, c, w = 5) => L.forEach((e) => (rsBeam(x, y, e.x, e.y, c, w), awHit(e, m, c)));

  // hoard
  AW("x_fate", "storm", 2, () => "A rolled 6 fires the whole cast again", {}); // relicCast in relics.js
  AW("x_frame", "swarm", 2, () => `Every cast, each gold relic sends out a homing spark for ${aH(0.3)}, up to 5`, {
    cast: () => soon(0.15, () => awSparks(PX, K - 30, Math.min(5, goldCount()), 0.3)),
  });
  AW("z_wanted", "storm", 2, () => "Catching the wanted one charges your power by 1 cast", {
    kill(o, e) {
      if (!e.rsw || !powCast()) return;
      zaps.push({ p: [e.x, e.y, 34, K + 40], l: 0.4, big: 1, c: "#ffd45e" });
    },
  });
  AW("x_midas", "blood", 2, () => "The first kill of every cast turns to gold: 3 essence", {
    kill(o, e) {
      if (!rsCan("midas", 1)) return;
      essence(3);
      puff(e.x, e.y, "#ffd45e", 22, 200);
      say("+3 essence", e.x, e.y - 24, "#ffd45e", 18, 1);
    },
  });
  AW("x_stone", "blood", 2, () => "Each time it turns a relic, you heal 12 health", { go: () => heal(12) });
  AW("z_idol", "grave", 2, () => "The idol spits twice: again at the healthiest enemy, at half strength", {
    go(o, d) {
      const e = strongest()[0];
      if (!e) return;
      rsFly("fire", GX - 52, K + 20, e.x, e.y, 0.6, "#ff9a3c");
      soon(0.6, () => boom(e.x, e.y, 60, d * 0.5, null));
    },
  });

  // door
  AW("x_doors", "spring", 2, () => "The first 4 trips through a portal each cast give a spell 3 bounces back", {
    used(o, s, k) {
      if (k != "portal" || !rsCan("doors", 4)) return;
      s.max += 3;
      ring(s.x, s.y, 34, "#5ff5e0");
      say("+3 bounces", s.x, s.y - 18, "#5ff5e0", 15, 0.7);
    },
  });
  AW("x_quill", "storm", 2, () => `The 5th enemy you hit each cast lets lightning through to 3 others for ${aH(0.4)}`, {
    hit(o, s, e) {
      if ((cs.quill = (cs.quill || 0) + 1) == 5) awBolt(e.x, e.y, 4, 0.4, 260);
    },
  });
  AW("z_broom", "swarm", 2, () => "When you cast from the side, your first shot is fired twice", {
    line: (o, L) => (L.length && Math.abs(PX - GX) > 40 ? [{ ...L[0], f: (L[0].f || 0) + 0.05 }, ...L] : L),
  });
  AW("z_well", "clock", 2, () => "After the cast, wells hold 2 enemies near them: they do not step closer", {
    end() {
      for (const q of objs) if (q.t == "well") for (const e of within(q.x, q.y, q.r)) if (rsSoft(e) && e.rsh != run.casts && rsCan("wellh", 2)) rsHold(e);
    },
  });
  AW("z_oil", "clock", 2, () => "The first 4 spells to hit a moving platform each cast leave 30% stronger", {
    bounce(o, s, b) {
      if (!b.o || !rsMoves(b.o) || !rsCan("oilp", 4)) return;
      pump(s, 1.3);
      ring(s.x, s.y, 40, "#ffd45e", 1);
    },
  });
  AW("x_gates", "spring", 2, () => "The first spell through a gate each cast splits in two", {
    used: (o, s, k) => k == "gate" && rsCan("gates", 1) && (twin(s, Math.atan2(s.vy, s.vx) + 0.3, 0.7), ring(s.x, s.y, 44, "#5ff5e0")),
  });
  AW("x_fork", "swarm", 2, () => "The copies turn toward the closest enemy", {
    go(o, q) {
      const e = nearest(q.x, q.y, null, 700);
      if (e) (turnTo(q, e), ring(q.x, q.y, 22, "#8fc7ff"));
    },
  });
  AW("z_jaw", "blood", 2, () => "What a portal swallows comes out with a third of its health gone", {
    go: (o, e) => (hurt(e, e.hp * 0.33, { area: 1, c: "#ff6b7f" }), puff(e.x, e.y, "#ff6b7f", 12, 140)),
  });
  AW("z_round", "spring", 2, () => `Every 4th trip around the world sweeps that whole row for ${aH(0.3)}, up to 4 times per cast`, {
    lap(o, s) {
      if ((cs.laps = (cs.laps || 0) + 1) % 4 || !rsCan("round", 4)) return;
      rsBeam(XL, s.y, XR, s.y, "#c79bff", 12);
      for (const e of rsLive()) if (Math.abs(e.y - s.y) < e.r + 16) awHit(e, 0.3, "#d6b8ff");
    },
  });
  AW("z_flip", "clock", 2, () => "On every 3rd cast, the shots from the far end hit at 60% damage", {}); // read by the relic itself

  // spring
  AW("x_giant", "door", 2, () => "After 8 bounces a spell swells into a giant: far bigger, 40% stronger. Up to 6 per cast", {
    bounce(o, s) {
      if (s.b < 8 || s.one.big || !rsCan("big", 6)) return;
      s.one.big = 1;
      s.r = Math.min(Math.max(s.r, 26), s.r * 1.7);
      pump(s, 1.4);
      ring(s.x, s.y, 54, "#dff6ff", 1);
    },
  });
  AW("z_crack", "swarm", 2, () => "The second wall you hit each cast breaks too", {}); // read by the relic itself
  AW("z_cap", "grave", 2, () => `The first 4 hits on its bumpers each cast poison 3 enemies nearby: ${aH(0.15)} every cast`, {
    any(o, s, b) {
      if (!b.o?.rsb || !rsCan("capp", 4)) return;
      ring(b.x, b.y, 95, "#c8f03c");
      for (const e of within(b.x, b.y, 95).slice(0, 3)) poison(e, 1, awM(0.15));
    },
  });
  AW("z_skip", "door", 2, () => `The 3rd splash of every cast is a wave across the whole board for ${aH(0.4)}`, {
    bounce(o, s) {
      if (s.b % 4 || (cs.wav = (cs.wav || 0) + 1) != 3) return;
      rsBeam(XL, s.y, XR, s.y, "#7fdcff", 22);
      sfx("wind");
      for (const e of rsLive()) if (Math.abs(e.y - s.y) < e.r + 30) awHit(e, 0.4, "#bfefff");
    },
  });
  AW("z_horn", "clock", 2, () => "The echo also freezes the 2 enemies next in line", {
    bounce: () => cs.horn == 15 && rsCan("hornf", 1) && soft(2).forEach(freeze),
  });
  AW("z_shard", "swarm", 1, () => `The first spell to burst each cast throws 4 more shards for ${aH(0.35)}`, {
    exit: (o, s, why) => void (why == "bounces" && rsCan("shardb", 1) && awSparks(s.x, Math.min(s.y, K - 12), 4, 0.35)),
  });
  AW("x_loop", "blood", 1, () => "A spell that flies back up brings you 1 health, up to 4 per cast", { go: () => rsCan("looph", 4) && heal(1) });
  AW("z_perp", "storm", 2, () => `Every 10th bounce of a spell throws lightning at 2 enemies for ${aH(0.35)}`, {
    bounce: (o, s) => s.b % 10 == 0 && rsCan("perp", 5) && awBolt(s.x, s.y, 2, 0.35, 300),
  });

  // grave
  AW("x_ruby", "blood", 2, () => "Every 10th kill of a run brings you 3 health", {
    kill(o, e) {
      if (run.kills % 10) return;
      fly("fire", e, me(), 0.5, "#ff4a63");
      soon(0.5, () => heal(3));
    },
  });
  AW("x_bell", "clock", 2, () => "When the bell tolls, the 2 enemies next in line stand still after this cast", {
    kill: () => run.kills % 15 == 0 && soft(2).forEach(rsHold),
  });
  AW("x_mold", "swarm", 2, () => "After every cast, the weakest enemy withers away", {
    end() {
      const e = rsLive().filter((e) => rsSoft(e) && !e.el).sort((a, b) => a.hp - b.hp)[0];
      if (!e) return;
      puff(e.x, e.y, "#8fae3a", 20, 130);
      rsDid++;
      say("withered", e.x, e.y - e.r - 10, "#c8f03c", 17, 0.9);
      hurt(e, e.hp * 40, { area: 1, c: "#c8f03c" });
    },
  });
  AW("x_refund", "hoard", 2, () => "A spell that has eaten 3 enemies splits in two, up to 4 times per cast", {
    kill(o, e, q) {
      const s = q.s;
      if (!s || s.sub || s.dead || (s.m.ate = (s.m.ate || 0) + 1) != 3 || !rsCan("ate", 4)) return;
      twin(s, Math.atan2(s.vy, s.vx) + 0.4, 0.6);
      ring(s.x, s.y, 40, "#a6ef5d");
    },
  });
  AW("x_domino", "blood", 2, () => `Every 3rd kill of a cast throws lightning at 3 enemies for ${aH(0.4)}, up to 4 times`, {
    kill: (o, e) => (cs.domk = (cs.domk || 0) + 1) % 3 == 0 && rsCan("domb", 4) && awBolt(e.x, e.y, 3, 0.4, 260),
  });
  AW("z_stone", "spring", 2, () => `A stone that crumbles bursts into 3 homing splinters for ${aH(0.35)}, up to 4 per cast`, {
    go: (o, x, y) => rsCan("stoneb", 4) && awSparks(x, y, 3, 0.35),
  });
  AW("z_coat", "swarm", 2, () => "Two enemies fight for you instead of one", {}); // read by the relic itself

  // blood
  AW("x_cannon", "spring", 2, () => `When you are hurt, the heart throws splinters at the 4 closest enemies for ${aH(0.6)}, once per cast`, {
    take() {
      if (!rsCan("splint", 1)) return;
      rays(GX, K, rsNext(4), 0.6, "#bfe9ff", 4);
      sfx("crystal");
    },
  });
  AW("x_guard", "spring", 2, () => `Every block strikes back at the 3 closest enemies for ${aH(0.6)}`, {
    go: () => rsCan("ward", 5) && rays(GX, K, rsNext(3), 0.6, "#9fd0ff"),
  });
  AW("x_tithe", "clock", 2, () => "The 3rd cast of every stage pays you back: 10 health", {
    cast() {
      if (run.r % 3 != 2) return;
      awSay("Paid back", "#ff9aa8");
      soon(0.1, () => heal(10));
    },
  });
  AW("x_cup", "clock", 1, () => `While you are at full health, every cast splashes the 3 enemies next in line for ${aH(0.4)}`, {
    cast: () => run.hp >= maxHp() * 0.98 && soon(0.2, () => rays(PX, K - 20, rsNext(3), 0.4, "#ff9ac2")),
  });
  AW("x_grudge", "grave", 2, () => "After you were hurt, the first shot of your next cast is huge and deals triple damage", {
    take: () => void (rsS().gr = 1),
    line(o, L) {
      if (!rsS().gr || !L.length) return;
      rsS().gr = 0;
      awSay("Grudge", "#ff6b7f");
      return [{ ...L[0], d: L[0].d * 3, rs: (L[0].rs || 1) * 1.8 }, ...L.slice(1)];
    },
  });
  AW("z_bat", "grave", 2, () => "The bats fly at any health", {}); // read by the relic itself
  AW("z_scared", "door", 2, () => `It runs into the enemy beside it, and both take ${aH(0.6)}`, {
    go(o, e) {
      const f = nearest(e.x, e.y, e, 900);
      if (f) (rsBeam(e.x, e.y, f.x, f.y, "#ffe9a8", 4), awHit(f, 0.6, "#ffe9a8"));
      awHit(e, 0.6, "#ffe9a8");
    },
  });
  AW("z_tooth", "hoard", 2, () => "Every tooth also brings 1 reroll", { go: () => void run.reroll++ });
  AW("x_rose", "clock", 2, () => "When you come back, every enemy is thrown 1 cast away", { go: () => rsLive().forEach(rsBack) });
  AW("z_doll", "grave", 2, () => `When the twin breaks, its shards hit every enemy for ${aH(0.6)}`, {
    go: () => rays(GX - 50, K + 20, rsLive().slice(0, 24), 0.6, "#f3ecff", 3),
  });
  AW("x_king", "grave", 2, () => `Every 12th kill makes it rain blood: 5 strikes of ${aH(0.4)}`, {
    kill() {
      if (run.kills % 12 || !rsCan("rain", 3)) return;
      awSay("Blood rain", "#ff6b7f", GX, cam + H * 0.36);
      for (let i = 0; i < 5; i++)
        soon(0.15 + i * 0.1, () => {
          const e = any(rsLive());
          if (e) (rsBeam(e.x, cam, e.x, e.y, "#ff4a63", 8), awHit(e, 0.4, "#ff6b7f"));
        });
    },
  });
  // the crown itself
  RELICS.x_king.on = {
    cast: () => void (cs.moon = strongest()[0]),
    hit(o, s, e) {
      if (!cs.moon || cs.moon.dead) cs.moon = strongest()[0];
      const m = cs.moon;
      if (!m || m == e || !rsCan("moon", 16)) return;
      rsBeam(e.x, e.y, m.x, m.y, "#ff4a63", 3);
      rsHit(m, s.d * Math.min(2, o.v * 0.9), "#ff6b7f");
    },
  };

  // storm
  AW("x_over", "clock", 2, () => "Using your power starts the next one a cast ahead", {
    end: () => over_ && powCast(),
  });
  AW("x_shove", "door", 2, () => "Every 5th cast opens with a gust that blows the 2 closest enemies 1 cast back", {
    cast() {
      if (run.casts % 5) return;
      sfx("wind");
      for (const e of soft(2)) if (rsBack(e)) say("blown back", e.x, e.y - e.r - 10, "#e6f7ff", 16, 0.9);
    },
  });
  AW("x_reactb", "swarm", 2, () => `The first reaction of every cast sets fire to everyone near it: ${aH(0.3)}`, {
    react(o, e) {
      if (!rsCan("flask", 1)) return;
      ring(e.x, e.y, 95, "#ff9a3c", 1);
      for (const f of within(e.x, e.y, 95).slice(0, 8)) ignite(f, awM(0.3));
    },
  });
  AW("x_nova", "clock", 2, () => "The first star to die each cast freezes the 3 closest enemies", {
    exit(o, s, why) {
      if (why != "bounces" || !rsCan("novaf", 1)) return;
      ring(s.x, s.y, 110, "#bfefff", 1);
      within(s.x, s.y, 130).sort((a, b) => hyp(a.x - s.x, a.y - s.y) - hyp(b.x - s.x, b.y - s.y)).filter(rsSoft).slice(0, 3).forEach(freeze);
    },
  });
  AW("x_rain", "hoard", 2, () => `Every cast opens with a homing spark for each class you use, for ${aH(0.35)}`, {
    cast: () => soon(0.15, () => awSparks(PX, K - 30, new Set(acts().map((k) => SPELLS[k].cl)).size, 0.35)),
  });
  AW("z_fuse", "grave", 2, () => `The second blast of a barrel sets 5 enemies on fire: ${aH(0.35)}`, {
    any(o, s, b) {
      if (b.t != "keg" || !rsCan("fuseb", 3)) return;
      const { x, y } = b.o;
      soon(0.5, () => within(x, y, 100).slice(0, 5).forEach((e) => ignite(e, awM(0.35))));
    },
  });
  AW("z_jar", "hoard", 2, () => `Every 4th cast lets out a small storm, even without your power: 3 strikes of ${aH(0.35)}`, {
    cast() {
      if (over_ || run.casts % 4) return;
      for (let i = 0; i < 3; i++)
        soon(0.3 + i * 0.16, () => {
          const e = any(rsLive());
          if (!e) return;
          zaps.push({ p: [e.x + rr(-30, 30), cam, e.x, e.y], l: 0.25 });
          awHit(e, 0.35, "#dcc2ff");
          sfx("lightning", { x: e.x });
        });
    },
  });
  AW("z_blown", "blood", 2, () => `Using your power sets every enemy on fire: ${aH(0.2)}`, {
    cast: () => over_ && rsLive().slice(0, 30).forEach((e) => ignite(e, awM(0.2))),
  });
  AW("x_core", "clock", 2, () => "After a cast with your power, no enemy steps closer", {
    march() {
      if (!over_) return;
      awSay("Time stands still", "#ffe9a8", GX, near0(0.5));
      sfx("rewind");
      for (const e of rsLive()) if (rsSoft(e)) e.rsh = run.casts;
    },
  });

  // clock
  AW("x_board", "storm", 2, () => "Clearing the board also charges your power by 1 cast", {
    go: () => powCast() && awSay("Power charged", "#ffd45e"),
  });
  AW("x_echo", "storm", 2, () => `The echo rolls over the board and hits every enemy for ${aH(0.15)}`, {
    cast() {
      if (run.casts % 3) return;
      soon(0.5, () => {
        fxWave(W / 2, K - 40, 300, "#8fe3ff");
        for (const e of rsLive()) awHit(e, 0.15, "#8fe3ff");
      });
    },
  });
  AW("x_mono", "swarm", 1, () => "While you carry 3 spells or fewer, every 2nd cast fires your first shot twice", {
    line: (o, L) => (L.length && run.casts % 2 == 0 && slots().length < 4 ? [{ ...L[0], f: (L[0].f || 0) - 0.05 }, ...L] : L),
  });
  AW("z_ball", "spring", 2, () => `The first 4 spells to hit an iron ball each cast strike a homing spark for ${aH(0.45)}`, {
    any: (o, s, b) => b.t == "flail" && rsCan("ballb", 4) && awSparks(b.x, b.y, 1, 0.45),
  });
  AW("z_baton", "door", 2, () => "The spell that takes the light splits in two", {
    go: (o, q) => twin(q, Math.atan2(q.vy, q.vx) + 0.35, 0.5),
  });
  AW("x_sand", "door", 2, () => "Once per stage, the enemies about to reach you are held for a cast, up to 3", {
    march() {
      const L = rsLive().filter((e) => e.n <= 1 && rsSoft(e));
      if (!L.length || rsS().sand === D()) return;
      rsS().sand = D();
      awSay("The sand holds them");
      L.slice(0, 3).forEach(rsHold);
    },
  });
  AW("x_encore", "swarm", 2, () => `The last cast of a stage ends in fireworks: 8 homing sparks for ${aH(0.35)}`, {
    cast: () => run.r == casts() - 1 && soon(0.6, () => awSparks(W / 2, (FT + K) / 2, 8, 0.35)),
  });
  AW("z_watch", "storm", 2, () => "The enemy it stopped takes 60% more damage for the rest of the cast", {
    cond: (o, e) => (e.rsh == run.casts ? 0.6 : 0),
  });
  AW("z_bean", "grave", 2, () => "The vine blooms: every 3rd cast it drops a fruit that heals 3", {
    cast() {
      if (run.casts % 3) return;
      rsFly("fire", XR - 8, rsVineY(), PX, K - 10, 0.6, "#8dffb0");
      soon(0.6, () => heal(3));
    },
  });
  AW("z_hour", "storm", 2, () => "The cast that stops time also deals 60% more damage", {
    line(o, L) {
      if (run.casts % (rel("z_hour") > 1 ? 4 : 5)) return;
      awSay("The thirteenth hour", "#ffd45e");
      return L.map((q) => ({ ...q, d: q.d * 1.6 }));
    },
  });

  // swarm
  AW("x_kegs", "hoard", 2, () => `The first 2 barrels you hit each cast throw 3 homing embers for ${aH(0.35)}`, {
    any: (o, s, b) => b.t == "keg" && rsCan("kegb", 2) && awSparks(b.x, b.y, 3, 0.35),
  });
  AW("z_train", "clock", 2, () => "The train comes back the other way, at half strength", {
    go(o, L, y) {
      soon(1.2, () => rsFly("train", W + 40, y, -40, y, 1.1, "#d9434f"));
      for (const e of L) soon(1.35 + (1 - e.x / W) * 0.9, () => rsHit(e, rsM(o.v * 0.15), "#ffd9c2"));
    },
  });
  AW("z_cracker", "storm", 2, () => "The first one to go off freezes the 3 enemies around it", {
    go: (o, x, y) => (ring(x, y, 90, "#bfefff", 1), within(x, y, 90).filter(rsSoft).slice(0, 3).forEach(freeze)),
  });
  AW("z_cross", "storm", 2, () => `The first enemy crossed each cast throws lightning at 3 others for ${aH(0.4)}`, {
    go: (o, e) => rsCan("crossb", 1) && awBolt(e.x, e.y, 4, 0.4, 280),
  });
  AW("a_cnt", "storm", 2, () => `Every 4th cast, a ring of 10 stars bursts out of you for ${aH(0.3)}`, {
    cast: () =>
      run.casts % 4 == 0 &&
      soon(0.1, () => {
        for (let i = 0; i < 10; i++) shot(lead(), -Math.PI * ((i + 0.5) / 10), awM(0.3), { x: PX, y: GY(), sub: "spark", max: 4, pc: 0 });
      }),
  });
  AW("x_last", "clock", 2, () => "On every 5th cast nothing stays unfinished: every spell fires twice", {
    line(o, L) {
      if (run.casts % 5) return;
      awSay("Finished", "#d6b8ff");
      return L.length > 40 ? L.map((q) => ({ ...q, d: q.d * 2 })) : L.flatMap((q) => [q, { ...q, f: (q.f || 0) + 0.03 }]);
    },
  });
  AW("x_twin", "spring", 2, () => "The outer walls are mirrors: the first 4 bounces off them turn toward an enemy", {
    bounce(o, s, b) {
      const e = b.t == "edge" && nearest(s.x, s.y, null, 800);
      if (!e || !rsCan("mirr", 4)) return;
      turnTo(s, e);
      ring(s.x, s.y, 28, "#bfe3ff");
    },
  });
  AW("x_solo", "grave", 2, () => `The first hit of a cast goes straight through everything behind it for ${aH(0.6)}`, {
    hit(o, s, e) {
      if (!rsCan("rail", 1)) return;
      const x = e.x + (s.vx / s.v) * 900,
        y = e.y + (s.vy / s.v) * 900;
      rsBeam(e.x, e.y, x, y, "#fff1c4", 9);
      for (const f of rsLive()) if (f != e && segs(e.x, e.y, x, y, f.x, f.y, f.x + 1, f.y) < f.r + 12) awHit(f, 0.6, "#fff1c4");
    },
  });
  AW("z_shadow", "door", 2, () => "Your shadow fires 3 more of your shots", {
    line: (o, L) => (L.length > 3 && (lit("z_shadow"), rsShade(L.slice(3, 6), Math.min(0.9, rv("z_shadow") * 0.25), 0.55)), 0),
  });
  AW("z_egg", "hoard", 2, () => `The drake grows up and spits a second fireball at the healthiest enemy for ${aH(0.6)}`, {
    cast() {
      const e = rsS().egg >= 12 && strongest()[0];
      if (!e) return;
      soon(0.3, () => rsFly("fire", GX + 52, K + 20, e.x, e.y, 0.45, "#c79bff"));
      soon(0.75, () => boom(e.x, e.y, 58, awM(0.6), null));
    },
  });
  AW("x_hydra", "grave", 2, () => `The first 4 kills of a cast grow a new head: a homing copy for ${aH(0.5)}`, {
    kill: (o, e) => rsCan("head", 4) && (awSparks(e.x, e.y, 1, 0.5), say("new head", e.x, e.y - e.r - 8, "#a6ef5d", 15, 0.7)),
  });
}
// Philosopher's stone: a copy of your plainest relics becomes a random one a rarity higher
RELICS.x_stone.on = {
  clear(o) {
    for (let i = 0; i < Math.min(3, o.n); i++) {
      const L = shuffle(rdOwn((k) => RELICS[k].rq < 3 && k != "x_stone")).sort((a, b) => RELICS[a].rq - RELICS[b].rq || rel(a) - rel(b)),
        k = L[0];
      if (!k) return;
      const z = rdRoll(RELICS[k].rq + 1, k);
      rdLose(k);
      gain(z);
      run.found.push({ kind: "Relic", c: RELICS[z].c, i: RELICS[z].i, a: RELICS[z].n, b: `Philosopher's stone made it from your ${RELICS[k].n}.`, n: 1 });
      awGo("x_stone");
    }
  },
};

/* ---------- Words for a card ---------- */
// everything there is to say about a relic, for places with room
const relText = (k, v = one(k)) => RELICS[k].t(v) + (RELICS[k].cp ? ". " + RELICS[k].cp : "");
const famIco = (f) => `<svg class="fs" viewBox="0 0 58 58" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${I[FAMILY[f].i] || RSI[FAMILY[f].i]}"/></svg>`,
  famTag = (f) => `<span class="fam" style="--f:${FAMILY[f].c}">${famIco(f)}${FAMILY[f].n}</span>`,
  // other relics of the family you hold, as relic k would see them after you took it
  awHas = (k) => familyOf(RELICS[k].aw.tg) - (run?.rel[k] && RELICS[k].tg == RELICS[k].aw.tg ? 1 : 0),
  awNeed = (a) => `${a.n} ${FAMILY[a.tg].n} relic${a.n > 1 ? "s" : ""}`,
  // relics you own that would wake if you took k
  awWaking = (k) => (run.rel[k] ? [] : Object.keys(run.rel).filter((z) => z != k && RELICS[z].aw?.tg == RELICS[k].tg && awHas(z) == RELICS[z].aw.n - 1)),
  awReady = (k) => !!RELICS[k].aw && awHas(k) >= RELICS[k].aw.n,
  awWakes = (k) => {
    const L = awWaking(k);
    return L.length ? `<i class="awk lit" style="--f:${FAMILY[RELICS[k].tg].c}">${famIco(RELICS[k].tg)}Wakes your ${L.slice(0, 2).map((z) => RELICS[z].n).join(" and ")}${L.length > 2 ? " and " + (L.length - 2) + " more" : ""}${L.length < 2 ? ". " + RELICS[L[0]].aw.t() : ""}</i>` : "";
  },
  awLine = (k) => {
    const a = RELICS[k].aw;
    if (!a) return "";
    const on = awReady(k);
    awNow = on ? 1 : 0;
    const t = a.t();
    awNow = 1;
    return `<i class="awk ${on ? "lit" : ""}" style="--f:${FAMILY[a.tg].c}">${famIco(a.tg)}${on ? (run.rel[k] ? "Awake" : "Awakens at once") : `Awakens with ${awNeed(a)}${run ? ` (you have ${awHas(k)})` : ""}`}: ${t}</i>`;
  };
// the pause screen: what is awake, and what could be
function awPause() {
  const L = Object.keys(run.rel).filter((k) => RELICS[k].aw),
    on = L.filter((k) => rsAwake[k]),
    off = L.filter((k) => !rsAwake[k]).sort((a, b) => RELICS[a].aw.n - awHas(a) - (RELICS[b].aw.n - awHas(b)));
  if (!L.length) return "";
  return `<h3>Awakened relics <span>${on.length} of ${L.length}</span></h3>${on
    .map((k) => `<div class="fi rsf awon" style="--f:${FAMILY[RELICS[k].aw.tg].c}">${ico(RELICS[k])}<p><b>${RELICS[k].n}</b><br>${RELICS[k].aw.t()}</p></div>`)
    .join("")}${off.length ? `<div class="awoff">${off.map((k) => `<span style="--f:${FAMILY[RELICS[k].aw.tg].c}">${ico(RELICS[k])}<b>${RELICS[k].n}</b><i>${famIco(RELICS[k].aw.tg)}${awHas(k)} of ${RELICS[k].aw.n} ${FAMILY[RELICS[k].aw.tg].n}</i></span>`).join("")}</div>` : ""}`;
}

/* ---------- What a chest offers ---------- */
// plain number relics, made from a pattern
const isNum = (k) => "scaviot".includes(k[0]) && k != "a_cnt";
/* Returns [relic, its rarity]. min: lowest rarity, from the chest. only: exactly this rarity.
   First a rarity, from the chest, luck and depth, then a relic of that rarity. */
function rollRelic(min = 0, only) {
  const L = lk(),
    d = Math.min(1, D() / 25);
  let q = R() < 0.004 + L * 0.02 + d * 0.008 ? 4 : R() < 0.03 + L * 0.09 + d * 0.05 ? 3 : R() < 0.12 + L * 0.16 + d * 0.16 ? 2 : R() < 0.42 + L * 0.2 + d * 0.3 ? 1 : 0;
  q = only ?? Math.max(min, q);
  const C = new Set(acts().map((k) => SPELLS[k].cl)),
    can_ = (k) => {
      const r = RELICS[k];
      return (
        !(r.sp && !hasSp(r.sp)) &&
        !(r.cl && !C.has(r.cl)) &&
        !(r.rk && r.rk > S.rank) &&
        !(r.fx == "heal" && r.tr != "kill" && !modx("heal")) &&
        !(r.cap && rel(k) >= r.cap) &&
        !(r.need && !r.need()) &&
        !(k == "x_copy" && !copyable().length)
      );
    };
  if (only == null) {
    const fit = (k) => can_(k) && RELICS[k].rq >= min && RELICS[k].rq <= q + 1,
      rs = rsOffer(fit) || rbOffer(fit);
    if (rs) return [rs, RELICS[rs].rq];
  }
  const ok = (k) => RELICS[k].rq == q && can_(k),
    own = Object.keys(run.rel).filter(ok);
  if (own.length && R() < 0.25) return [any(own), q];
  // relics are picked by kind first, so a long list of one kind does not crowd out the rest
  const G = {},
    late = D() > 4 ? 0.35 : 1,
    w = { s: 3 * late, c: 1.2 * late, a: 1.2 * late, v: 0.4 * late, i: 0.9 * late, o: 0.7 * late, t: 1.6 * late, odd: 4 };
  for (const k in RELICS) if (ok(k)) (G[isNum(k) ? k[0] : "odd"] ??= []).push(k);
  const pickW = (L, f) => {
    let t = R() * L.reduce((a, x) => a + f(x), 0);
    return L.find((x) => (t -= f(x)) <= 0) ?? L[0];
  };
  const g = pickW(Object.keys(G), (g) => Math.min(w[g], G[g].length * 0.7)); // and one lone card of a kind does not turn up in every chest
  if (g) return [pickW(G[g], awWeight), q];
  return q ? rollRelic(0, q - 1) : ["a_mul", 0];
}
// a relic that wakes something, or gets you closer to it, turns up more often
const awWeight = (k) => {
  if (rel(k)) return 1;
  if (awReady(k) || awWaking(k).length) return 2.6;
  return Object.keys(run.rel).some((z) => RELICS[z].aw?.tg == RELICS[k].tg && !rsAwake[z]) ? 1.6 : 1;
};
// n relics that lead in different directions: other families, and few plain numbers after the first world
function rollOffer(n, min = 0) {
  const op = [],
    most = D() > 4 ? 1 : 2;
  for (let g = 0; op.length < n && g < 160; g++) {
    const strict = g < 90,
      [k, q] = rollRelic(g < 120 ? min : 0);
    if (op.some((o) => o.relic == k)) continue;
    if (strict && op.some((o) => RELICS[o.relic].tg == RELICS[k].tg)) continue;
    if (isNum(k) && op.filter((o) => isNum(o.relic)).length >= (strict ? most : 2)) continue;
    op.push({ relic: k, q });
  }
  // one card at least does something you can see
  if (op.length > 1 && op.every((o) => isNum(o.relic)))
    for (let g = 0; g < 60; g++) {
      const [k, q] = rollRelic(Math.max(1, min));
      if (isNum(k) || op.some((o, i) => i < op.length - 1 && (o.relic == k || RELICS[o.relic].tg == RELICS[k].tg))) continue;
      op[op.length - 1] = { relic: k, q };
      break;
    }
  return op;
}
