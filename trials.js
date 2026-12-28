/* Hexbound: the daily trial, the challenges and the feats and looks that belong to them. Loaded last.
   A trial is a normal run with run.trl set: {day} for the daily one, {c: id, d: depth, i: board} for a challenge,
   and n: what the HUD and the Continue button call it.
   run.hr holds its house rules (own ones from TR_RULES and twist names, see tw() in game.js).
   Everyone starts a trial with the same kit: gear, boosts and mastery stay at home. Prefix: tr. */
S.td ??= {}; // daily trials: day number -> {b: best floor, g: {floor: 1} prizes taken}
S.tc ??= {}; // challenges: id -> {m: best medal 1-3, v: best result}

/* ---------- House rules ----------
   on: twists and pacts it switches on, foe: enemy health, s: changes to the wizard, day: may turn up in the daily trial */
const TR_ICON = "M16 5h9l4 9 4-9h9l-7.5 16.5a14.5 14.5 0 1 1-11 0zM29 26l-2.600 5.800-6.200.6 4.700 4.200-1.400 6.200 5.5-3.300 5.5 3.300-1.400-6.200 4.700-4.200-6.200-.6z",
  TR_RULES = {
    bank: { n: "Bank shots", t: "Only spells that have bounced do damage.", i: I.zig, c: "#1b8f86", day: 1 },
    holes: { n: "Walls of doors", t: "Every wall on the board is a portal.", i: I.swirl, c: "#7a3fa8", day: 1 },
    solo: { n: "One giant spell", t: "Each spell fires one huge shot with the damage of all its shots.", i: I.sun, c: "#c4522a", day: 1 },
    sway: { n: "Restless board", t: "Nothing on the board stands still.", i: I.fan, c: "#3f8f9c", day: 1 },
    pair: { n: "Double vision", t: "Every enemy comes twice, mirrored, with less health.", i: I.mirror, c: "#93324f", day: 1 },
    bare: { n: "Empty pockets", t: "No relics at all. You earn twice the skill points.", i: I.chest, c: "#6b6455" },
    storm: { n: "Rising wind", t: "The wind grows with every cast and turns on every board.", i: I.fan, c: "#3569b8", day: 1 },
    swell: { n: "Swelling spells", t: "Every bounce makes a spell bigger and 12% stronger.", i: I.ring, c: "#c4522a", day: 1 },
    blood: { n: "Blood price", t: "Every cast costs 6 health. Every kill gives 1 back.", i: I.drop, c: "#a01f3a", day: 1 },
    queue: { n: "Front of the queue", t: "Only the enemies closest to you can be hurt. The rest are stone.", i: I.arrow, c: "#6d6984", day: 1 },
    wild: { n: "Wild magic", t: "Your first spell changes before every cast. Upgrades stay.", i: I.die, c: "#8a4fd0", day: 1 },
    power: { n: "Always on", t: "Your power is ready before every cast. Enemies have 30% more health.", i: I.bolt, c: "#c98a00", foe: 1.3, day: 1 },
    frail: { n: "One heart", t: "You have 1 health. The first hit ends it.", i: I.heart, c: "#b83a6a" },
    once: { n: "All at once", t: "All enemies are here from the start. No more will come.", i: I.orbs, c: "#7d3f52" },
    long: { n: "The long way round", t: "Spells start at 40% damage and gain 40% with every bounce.", i: I.loop, c: "#1f7f6a", day: 1 },
    tiny: { n: "Needles", t: "Spells are small and hit 80% harder.", i: I.line, c: "#4b6079", s: { size: 0.6, mul: 1.8 }, day: 1 },
    court: { n: "All crowned", t: "Every enemy wears a crown.", i: I.crown, c: "#b08a1a", foe: 0.45, day: 1 },
    skin: { n: "Powder skins", t: "Every enemy explodes when it dies. They hit 50% harder.", i: I.bomb, c: "#8a4a14", on: ["powder"], day: 1 },
  };
// twists that hold for the whole run read like rules too
for (const k of ["pinball", "endless", "hot", "doors", "carousel", "curl", "squeeze", "slides", "battery", "yard", "flails", "dark", "shrink", "horde", "giants", "belt"])
  TR_RULES[k] = { n: TWISTS[k].n, t: TWISTS[k].t, i: TWISTS[k].i, c: TWISTS[k].c, on: [k], day: !["yard", "dark", "shrink", "horde", "giants"].includes(k) };
const trHas = (k) => !!run?.hr?.[k];

/* ---------- Challenges ----------
   b: boards as [world, stage, twist], d: how deep the first one counts, foe: enemy health, kit: st first spell, sp others,
   rel relics as id: [copies, rarity], pts skill points, hp extra health, wand; k: casts on every board; win: defeat everyone (all) or that many;
   by: what the medals count (casts used, health left in %, kills); v: silver and gold. Bronze is winning. Numbers come from tools/lab.js. */
const TR_GROUPS = [
    { n: "First steps", t: "One odd rule at a time.", c: "#2f9f5a", e: [25, 15, 25] },
    { n: "Moving house", t: "The board has a mind of its own.", c: "#3569b8", e: [35, 30, 50] },
    { n: "Bent rules", t: "Forget what you know.", c: "#a04fe0", e: [50, 50, 80] },
    { n: "No mercy", t: "Hard. All of them can be won.", c: "#c21f3a", e: [75, 75, 150] },
  ],
  TR_NEED = 4, // wins in a group that open the next one
  TR_MEDAL = ["Bronze", "Silver", "Gold"],
  TR_CH = [
    { k: "wall", g: 0, n: "Off the wall", r: ["bank"], b: [[0, 0], [0, 2], [0, 3]], d: 0, kit: { st: "darts", pts: 3 }, by: "hp", v: [60, 90] },
    { k: "barrel", g: 0, n: "Barrel roll", r: ["yard", "once"], b: [[0, 1], [2, 0]], d: 1, k_: 6, win: "all", kit: { st: "coals", rel: { o_keg: [2, 1] }, pts: 4 }, by: "casts", v: [6, 4] },
    { k: "pins", g: 0, n: "Pinball night", r: ["pinball"], b: [[0, 1], [1, 1], [2, 1]], d: 1, kit: { st: "darts", rel: { o_bump: [3, 1] }, pts: 4 }, by: "hp", v: [60, 90] },
    { k: "giant", g: 0, n: "The big one", r: ["solo"], b: [[0, 2], [1, 0], [0, 4]], d: 1, kit: { st: "hail", rel: { a_sz: [2, 1] }, pts: 5 }, by: "hp", v: [50, 80] },
    { k: "twins", g: 0, n: "Seeing double", r: ["pair"], b: [[0, 0], [0, 1], [3, 0]], d: 1, kit: { st: "raven", sp: ["darts"], pts: 4 }, by: "hp", v: [60, 90] },
    { k: "wind", g: 0, n: "Swept away", r: ["storm"], b: [[1, 1], [0, 3], [1, 2]], d: 1, kit: { st: "snowball", pts: 6 }, by: "hp", v: [60, 90] },

    { k: "doors", g: 1, n: "No solid walls", r: ["holes"], b: [[1, 0], [2, 2], [5, 2]], d: 2, kit: { st: "tether", rel: { o_portal: [2, 1] }, pts: 8 }, by: "hp", v: [50, 85] },
    { k: "drunk", g: 1, n: "Drunken castle", r: ["sway"], b: [[4, 0], [4, 1], [4, 4]], d: 2, kit: { st: "wheel", rel: { x_loop: [1, 2] }, pts: 9 }, by: "hp", v: [50, 80] },
    { k: "iron", g: 1, n: "Iron yard", r: ["flails", "once"], b: [[5, 3], [5, 0]], d: 3, k_: 6, win: "all", kit: { st: "hail", sp: ["keg"], pts: 9 }, by: "casts", v: [8, 5] },
    { k: "volt", g: 1, n: "Short circuit", r: ["power", "battery"], b: [[2, 2], [2, 3], [2, 4]], d: 2, kit: { st: "coals", rel: { x_over: [1, 1] }, pts: 9 }, by: "hp", v: [50, 80] },
    { k: "poor", g: 1, n: "Vow of poverty", r: ["bare"], b: [[1, 0], [1, 1], [1, 2], [1, 3], [1, 4]], d: 2, kit: { st: "echo", pts: 8 }, by: "hp", v: [40, 75] },
    { k: "belt", g: 1, n: "Harvest", r: ["belt", "horde"], b: [[0, 1], [2, 1], [4, 2], [3, 0]], d: 2, win: 70, kit: { st: "keg", sp: ["darts"], rel: { x_ruby: [2, 1] }, pts: 9 }, by: "casts", v: [10, 7] },

    { k: "queue", g: 2, n: "Wait your turn", r: ["queue"], b: [[0, 3], [3, 1], [3, 2]], d: 3, kit: { st: "phoenix", rel: { x_quill: [1, 1] }, pts: 12 }, by: "hp", v: [50, 80] },
    { k: "far", g: 2, n: "Round the world", r: ["long", "endless"], b: [[3, 2], [4, 1], [5, 1]], d: 4, kit: { st: "constellation", rel: { a_bnc: [2, 2] }, pts: 14 }, by: "hp", v: [50, 80] },
    { k: "sting", g: 2, n: "Pins and needles", r: ["tiny", "squeeze"], b: [[1, 3], [5, 0], [1, 4]], d: 4, kit: { st: "hook", sp: ["darts"], rel: { a_cnt: [1, 2] }, pts: 14 }, by: "hp", v: [40, 70] },
    { k: "price", g: 2, n: "Paid in blood", r: ["blood", "skin"], b: [[2, 0], [2, 3], [5, 3]], d: 4, kit: { st: "reaper", rel: { t_kill_heal: [1, 1] }, pts: 13 }, by: "hp", v: [40, 70] },
    { k: "wild", g: 2, n: "A dozen wands", r: ["wild"], b: [[3, 0], [4, 0], [2, 1], [1, 2]], d: 3, win: 60, kit: { st: "darts", rel: { x_echo: [1, 1] }, pts: 14 }, by: "casts", v: [13, 10] },
    { k: "crush", g: 2, n: "The walls close in", r: ["shrink", "once"], b: [[4, 3], [3, 3]], d: 4, k_: 6, win: "all", kit: { st: "bell", sp: ["coals"], pts: 14 }, by: "casts", v: [9, 6] },

    { k: "heart", g: 3, n: "Heart of glass", r: ["frail"], b: [[1, 2], [3, 0], [5, 2]], d: 4, kit: { st: "winter", sp: ["hail"], rel: { x_sand: [1, 2] }, pts: 18 }, by: "kills", v: [40, 60] },
    { k: "gale", g: 3, n: "Eye of the storm", r: ["storm", "curl"], b: [[1, 1], [3, 1], [5, 1], [3, 4]], d: 5, kit: { st: "sunfall", sp: ["darts"], pts: 20 }, by: "hp", v: [40, 70] },
    { k: "blind", g: 3, n: "Blind luck", r: ["dark", "bank"], b: [[3, 0], [4, 3], [5, 2]], d: 5, kit: { st: "pinball", sp: ["raven"], rel: { x_giant: [2, 1] }, pts: 20 }, by: "hp", v: [40, 70] },
    { k: "crown", g: 3, n: "Court of giants", r: ["court", "giants"], b: [[3, 3], [4, 0], [5, 4]], d: 5, kit: { st: "doll", sp: ["reaper"], rel: { v_boss: [2, 1] }, pts: 20 }, by: "hp", v: [40, 70] },
    { k: "kings", g: 3, n: "Six kings", r: ["swell"], b: [[0, 4], [1, 4], [2, 4], [3, 4], [4, 4], [5, 4]], d: 3, kit: { st: "plague", sp: ["skate"], rel: { v_boss: [2, 2] }, pts: 20 }, by: "hp", v: [40, 70] },
    { k: "last", g: 3, n: "The last page", r: ["sway", "holes", "power"], b: [[5, 0], [5, 1], [5, 2], [5, 3], [5, 4]], d: 5, kit: { st: "constellation", sp: ["phoenix"], rel: { x_hydra: [1, 3] }, pts: 24 }, by: "hp", v: [40, 70] },
  ],
  trCh = (k) => TR_CH.find((c) => c.k == k),
  trOf = (g) => TR_CH.filter((c) => c.g == g),
  trWon = (g) => trOf(g).filter((c) => S.tc[c.k]?.m).length,
  trOpen = () => S.wu > 1, // Gloomwood is free
  trGroupOpen = (g) => trOpen() && (!g || (trGroupOpen(g - 1) && trWon(g - 1) >= TR_NEED)),
  trMedals = (m) => Object.values(S.tc).filter((q) => q.m >= m).length;
const TR_BY = {
    kills: { t: (n) => plural(n, "kill"), v: () => run.kills, s: (n) => plural(n, "kill"), live: (n) => "Kills: " + n },
    casts: { less: 1, t: (n) => plural(n, "cast") + " or fewer", v: () => run.casts, s: (n) => plural(n, "cast"), live: (n) => "Casts: " + n },
    hp: { t: (n) => n + "% health left", v: () => Math.round((100 * cl(run.hp, 0, maxHp())) / maxHp()), s: (n) => n + "% health", live: (n) => "Health: " + n + "%" },
  },
  // which medal a result is worth, 1 to 3
  trMedal = (c, v) => 1 + c.v.filter((q) => (TR_BY[c.by].less ? v <= q : v >= q)).length,
  trGoal = (c) =>
    c.win == "all"
      ? `Defeat everyone on ${plural(c.b.length, "board")}, ${c.k_} casts each`
      : c.win
        ? `Defeat ${c.win} enemies before you run out of boards`
        : c.b.every((q) => q[1] == 4)
          ? `Beat all ${c.b.length} bosses in a row`
          : c.b.length == 5
            ? `Survive all of ${WORLDS[c.b[0][0]].n}`
            : `Survive ${plural(c.b.length, "board")}`;

/* ---------- The daily trial: everything about it follows from the date ---------- */
const TR_PRIZE = { 3: 40, 6: 60, 10: 100 };
const trNow = () => {
    const t = new Date();
    return Math.round(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 864e5);
  },
  trDate = (d) => {
    const t = new Date(d * 864e5);
    return ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][t.getUTCDay()] + " " + t.getUTCDate() + " " + ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][t.getUTCMonth()];
  };
const TR_SOFT = ["darts", "coals", "hail", "raven", "tether", "keg", "snowball", "doll"]; // second spells
const trWizards = () => (typeof WZK == "object" ? WZK : []); // from the wizards file, when it is there
let trMemo = {};
function trToday(day = trNow()) {
  if (trMemo.day == day && trMemo.w == trWizards().length) return trMemo;
  return (trMemo = seeded(day * 7919 + 11, () => {
    const sp = Object.keys(SPELLS),
      ru = Object.keys(TR_RULES).filter((k) => TR_RULES[k].day),
      wz = trWizards(),
      st = sp[(day * 7) % sp.length], // every spell gets its day before one comes back
      r = ru[(day * 5) % ru.length],
      s2 = any(TR_SOFT.filter((k) => k != st && k != TOPUP && SPELLS[k].cl != SPELLS[st].cl)),
      rel = {},
      ok = Object.keys(RELICS).filter((k) => {
        const q = RELICS[k];
        return !q.now && !q.sp && !q.cl && !/^v_|_gem$|^x_(luck|mono|midas|king|stone|rose|solo|copy|cash|miser)$/.test(k);
      });
    for (const q of [2, 1, 1]) {
      const k = any(ok.filter((k) => !rel[k] && RELICS[k].rq == q && (q < 2 || k[0] == "x")));
      rel[k] = [1, q];
    }
    return { day, w: wz.length, r: [r], kit: { st, sp: [s2], rel, pts: 2, wz: wz.length ? wz[(day * 3) % wz.length] : undefined }, o: day % WORLDS.length };
  }));
}
const trSay = (r) => (r.trl.c ? trCh(r.trl.c).n : "Daily trial");

/* ---------- Starting one ---------- */
let trNew = null; // set only while newRun() builds a trial
function trStart(o) {
  const c = o.c && trCh(o.c),
    q = c || trToday(o.day),
    kit = q.kit,
    plain = (s, b) => ({ s, b, q: 0, a: [] }),
    lend = {
      up: Object.fromEntries(Object.keys(S.up).map((k) => [k, 0])),
      eq: { ...S.eq, wand: plain("wand", kit.wand || "oak"), hat: plain("hat", "point"), charm: plain("charm", "cat") },
      rank: 0,
      st: kit.st,
    },
    mine = {};
  for (const k in lend) ((mine[k] = S[k]), (S[k] = lend[k]));
  trNew = { q, trl: c ? { c: c.k, d: c.d, i: -1 } : { day: q.day, o: q.o } };
  try {
    seeded(trHash(trNew.trl, 0), () => newRun({ inf: c ? 0 : 1, w: 0, wz: kit.wz || trWizards()[0] }));
  } finally {
    Object.assign(S, mine);
    trNew = null;
  }
  run.rank0 = S.rank;
  run.best0 = S.td[run.trl.day]?.b || 0; // floors cleared today before this try
  // it was saved with the borrowed gear in place
  keep();
  earned = JSON.stringify(EARN.map((k) => S[k]));
}
ON.start.push(() => {
  if (!trNew) return;
  const { q, trl } = trNew,
    { kit } = q;
  run.trl = trl;
  run.hr = {};
  run.kit = [...(kit.sp || [])];
  for (const k of q.r) {
    const r = TR_RULES[k];
    run.hr[k] = 1;
    for (const t of r.on || []) PACTS[t] ? (run.pacts[t] = 1) : (run.hr[t] = 1);
    for (const z in r.s || {}) run.s[z] *= r.s[z];
  }
  if (trHas("wild")) run.wep = { [kit.st]: run.wep[kit.st] };
  for (const k of run.kit) {
    learn(k);
    delete run.wep[k].few; // given in full, not just to fill up to three shots
  }
  run.pts = kit.pts || 1;
  run.s.hp += kit.hp || 0;
  if (trl.c) run.lvl = q.d;
  calc();
  for (const k in kit.rel || {}) for (let i = 0; i < kit.rel[k][0]; i++) gain(k, kit.rel[k][1]);
  run.found = [];
  calc();
  run.hp = maxHp();
});
const trHash = (t, ...a) => [t.day ?? [...t.c].reduce((s, q) => s * 31 + q.charCodeAt(0), 7), ...a].reduce((s, v) => (Math.imul(s, 1000003) ^ (v + 0x9e37)) | 0, 17);

/* ---------- The same boards, waves and offers on every try ---------- */
const trAt = () => run.trl.i ?? run.st;
// runs f with numbers fixed by the trial, the floor and n
const trFix = (f, ...n) => (run?.trl ? seeded(trHash(run.trl, trAt(), ...n), f) : f());
{
  const enter = enterStage,
    wave = spawnWave,
    round = startRound,
    end = endRound,
    nx = next,
    path = pathPick,
    pact_ = pactPick,
    relics = relicPick,
    done = worldDone,
    prize_ = prize,
    die_ = over;
  enterStage = () => {
    if (!run?.trl) return enter();
    if (run.trl.c) {
      const [w, s, t] = trCh(run.trl.c).b[++run.trl.i];
      run.w = w;
      run.st = s;
      run.path = t ? { tw: t, pz: "pts" } : null;
    }
    const c = trCh(run.trl.c);
    run.trl.n = c ? `${c.n}, ${run.trl.i + 1} of ${c.b.length}` : "Daily, floor " + (run.st + 1);
    trFix(enter, 1);
    const r = TR_RULES[Object.keys(run.hr).find((k) => TR_RULES[k])];
    if (!banner) return;
    banner.a = c ? run.trl.n : "Daily trial, floor " + (run.st + 1);
    if (!banner.c && r) ((banner.c = r.n), (banner.i = r));
  };
  spawnWave = () => {
    if (!run?.trl) return wave();
    trFix(() => {
      const had = new Set(run.foes.map((f) => f.id));
      wave();
      if (trHas("pair")) trPairs(run.foes.filter((f) => !had.has(f.id)));
    }, 2, run.r);
  };
  startRound = (first, again) => {
    if (!run?.trl) return round(first, again);
    trFix(() => {
      if (!again) {
        if (trHas("wild")) trWild();
        if (trHas("power")) run.charge = 100;
        if (trHas("storm")) wind = (trAt() % 2 ? -1 : 1) * Math.min(900, 140 + 75 * run.casts);
      }
      round(first, again);
      const c = trCh(run.trl.c);
      if (first && !trAt() && run.r < casts() - 1) hint = Object.keys(run.hr).map((k) => TR_RULES[k]?.t).filter(Boolean).slice(0, 2).join(" ");
      else if (trHas("wild")) hint = "This cast: " + SPELLS[slots()[0]].n + ".";
      else if (c?.win == "all" && run.r == casts() - 1) hint = `Last cast. ${foes.length} left to defeat.`;
    }, 3, run.r);
  };
  relicPick = (op, stage, again) => {
    if (!run?.trl) return relics(op, stage, again);
    if (trHas("bare")) {
      run.chests = [];
      return next();
    }
    trFix(() => relics(op, stage, again), 4, run.r, run.reroll, run.chests.length);
  };
  // three paths that do not depend on how you got here
  pathPick = (op) => {
    if (!run?.trl) return path(op);
    if (run.trl.c) return next();
    trFix(() => {
      const T = shuffle(Object.keys(TWISTS).filter((k) => !run.hr[k])),
        Z = shuffle(Object.keys(PRIZES));
      path(op || T.slice(0, 3).map((tw, i) => ({ tw, pz: Z[i] })));
    }, 5);
  };
  pactPick = (op) => trFix(() => pact_(op), 6);
  prize = () => (run?.trl?.c ? ((run.path = null), (run.len = 0)) : prize_());
  next = () => {
    if (!run?.trl) return nx();
    if (run.trl.c) {
      if (run.trl.fin) return trDone(1);
      while (run.todo.length && !["chest", "stage", "path", "on", "round"].includes(run.todo[0])) run.todo.shift();
    }
    trFix(nx, 7, run.r, run.todo.length);
  };
  endRound = () => {
    if (!run?.trl) return end();
    const c = trCh(run.trl.c);
    if (trHas("bare")) run.pts += PTS.cast;
    if (c && c.win > 0 && run.kills >= c.win) return trDone(1);
    if (c && c.win == "all" && run.r == casts() - 1 && foes.length) return trDone(0);
    trFix(end, 8, run.r);
  };
  // a boss that falls in a challenge opens no world
  worldDone = () => {
    if (!run.trl) return done();
    if (run.trl.fin) return trDone(1);
    run.foes = foes = [];
    run.hp = Math.min(maxHp(), run.hp + Math.round(maxHp() * 0.25));
    run.chests.push(2);
    run.todo = ["chest", "path", "on"];
    sfx("world_clear");
    keep(1);
    next();
  };
  over = () => (run.trl ? trDone(0) : die_());
}
// a floor or board is cleared; called from endRound() in place of the records of normal runs
function trClear() {
  if (run.trl.c) {
    const c = trCh(run.trl.c);
    if (run.trl.i >= c.b.length - 1) run.trl.fin = 1;
    return;
  }
  const f = run.st + 1,
    t = (S.td[run.trl.day] ??= { b: 0, g: {} });
  t.b = Math.max(t.b, f);
  top_("trbest", f);
  if (!TR_PRIZE[f] || t.g[f]) return;
  t.g[f] = 1;
  if (f == 3) bump("trday");
  if (f == 10) bump("trall");
  trPay(TR_PRIZE[f]);
  sfx("rank", { at: 0.2 });
  run.found.push({ kind: "Trial prize", c: "#c98a00", i: TR_ICON, a: "+" + TR_PRIZE[f] + " essence", b: "For clearing floor " + f + " today.", n: 1 });
}
const trPay = (n) => {
  S.e += n;
  run.got += n;
};

/* ---------- What the rules do ---------- */
mod("foe", () => (run.trl ? Object.keys(run.hr).reduce((a, k) => a * (TR_RULES[k]?.foe || 1), trCh(run.trl.c)?.foe || 1) : 1));
mod("cast", () => {
  const c = run.trl?.c && trCh(run.trl.c);
  return c?.k_ ? c.k_ - turnsFor(LEN) : 0;
});
ON.kill.push(() => trHas("blood") && heal(1));
function trWild() {
  const [k, w] = Object.entries(run.wep)[0],
    q = any(Object.keys(SPELLS).filter((z) => !hasSp(z))),
    { [k]: _, ...rest } = run.wep;
  if (!q) return;
  run.wep = { [q]: w, ...rest };
}
function trPairs(L) {
  for (const f of L) {
    if (["boss", "image", "thief", "twin"].includes(f.k) || f.sw || f.gp || run.foes.length >= 60) continue;
    const q = mk(f.k, { el: f.el, n: f.n, ox: W - f.tx, oy: f.ty });
    for (const e of [f, q]) ((e.mx *= 0.55), (e.hp *= 0.55));
    if (f.mod) crown(q, f.mod);
  }
}
// sets still pieces moving and turns walls into portals. Safe to call again
function trBoard() {
  if (trHas("holes")) {
    const L = objs.filter((o) => o.t == "wall").sort((a, b) => a.y - b.y),
      h = L.length >> 1;
    for (let i = 0; i < h; i++) {
      const a = L[i + h],
        b = L[i];
      objs[objs.indexOf(a)] = { t: "portal", x: a.x, y: a.y, x0: a.x, y0: a.y, x2: b.x, y2: b.y, x20: b.x, y20: b.y, c: i % 2, orb: 0, v: 1, id: a.id };
    }
    objs = objs.filter((o) => o.t != "wall");
  }
  if (trHas("sway"))
    for (const o of objs) {
      if (o.sw_) continue;
      o.sw_ = 1;
      const v = rr(0.7, 1.3) * any([-1, 1]);
      if (o.t == "wall" && !o.spin && !o.slide && !o.rise && !o.trk && !o.tick) o.id % 2 ? (o.spin = v) : ((o.slide = 60), (o.v = v));
      else if (o.t == "gate" && !o.slide) ((o.slide = 60), (o.v = v));
      else if (o.t == "portal" && !o.orb) ((o.orb = 26), (o.v = v));
      else if (["bump", "keg", "rune", "prism", "kick", "well", "sw", "gun", "vault", "veil"].includes(o.t)) ((o.sway = o.t == "veil" ? 50 : 34), (o.v = v));
      FEET.delete(o);
      feet(o);
    }
  if (run.hr.holes) objs.forEach((o, i) => (feet(o), (o.id = i)));
}
{
  const load = loadStage,
    shape = reshape,
    move_ = moveObjs,
    mul = foeMul,
    bou = bounced,
    note = noteCast,
    stage = noteStage,
    line_ = relicLine,
    mk_ = mk,
    chest_ = chest,
    gear = dropGear,
    bodies = fxBodies,
    pause_ = pauseMenu,
    hats = lookHat,
    fam = familiar;
  loadStage = () => {
    load();
    if (run.trl) trBoard();
  };
  reshape = () => {
    shape();
    if (run.trl) trBoard();
  };
  moveObjs = (dt) => {
    move_(dt);
    if (trHas("sway")) for (const o of objs) if (o.sway) o.x = cl(o.x0 + Math.sin(OT * o.v + o.id) * o.sway, XL + 26, XR - 26);
  };
  foeMul = (e, o, corr) => {
    let m = mul(e, o, corr);
    if (!run.trl || !m) return m;
    if (trHas("queue") && trStone(e)) {
      tell(e, "stone", "#b8b2c8");
      sfx("block", { x: e.x, v: 0.4 });
      return 0;
    }
    if (o.s && trHas("bank") && !o.s.b) {
      tell(e, "no bounce", "#b8b2c8");
      return 0;
    }
    if (o.s && trHas("long")) m *= 0.4 + 0.4 * (o.s.b || 0);
    return m;
  };
  bounced = (s, code) => {
    bou(s, code);
    if (s.b > (S.f.trbnc || 0)) S.f.trbnc = s.b;
    if (!trHas("swell") || s.sub) return;
    s.r = Math.min(44, s.r * 1.09);
    pump(s, 1.12);
  };
  noteCast = () => {
    note();
    if (!trHas("blood")) return;
    run.hp = Math.max(1, run.hp - 6);
    say("-6", GX - 40, K - 24, "#ff6b7f", 17, 0.8);
  };
  noteStage = () => {
    if (run.trl) run.hl = Math.max(1, run.hl || 0); // Untouched is a feat for real worlds
    stage();
  };
  relicLine = (L) => {
    if (trHas("solo")) {
      const G = {};
      for (const q of L) G[q.k] ? (G[q.k].d += q.d) : (G[q.k] = { ...q, f: 0, rs: 2 });
      L = Object.values(G);
    }
    return line_(L);
  };
  mk = (k, o = {}) => mk_(k, trHas("court") && !["boss", "image", "thief"].includes(k) && !o.small ? { ...o, el: 1 } : o);
  chest = (min, e) => {
    if (!trHas("bare")) return chest_(min, e);
    run.pts++;
    picks.push({ x: e.x, y: e.y, o: { c: "#1b8f86", i: I.star }, s: "+1 skill point", k: "pt", l: 1.5 });
  };
  dropGear = (min, e) => (run.trl?.c ? 0 : gear(min, e)); // or the first boss challenge would be a gear farm
  // stone enemies wear a grey veil
  fxBodies = () => {
    bodies();
    if (!trHas("queue") || mode == "menu") return;
    for (const e of foes)
      if (!e.dead && e.k != "boss" && e.y > cam - 40 && e.y < cam + H + 40) {
        if (trStone(e)) {
          g.globalAlpha = 0.62;
          el(e.x, e.y, e.r + 3, e.r + 3, "#4a4658");
          g.globalAlpha = 1;
          ln("#8f8aa0", 2, e.x - e.r * 0.5, e.y - e.r * 0.4, e.x - 1, e.y, e.x - e.r * 0.2, e.y + e.r * 0.6);
        }
      }
  };
  pauseMenu = () => {
    pause_();
    if (!run?.trl) return;
    $("ov").querySelector("h2")?.insertAdjacentHTML("afterend", `<p><b>${trSay(run)}.</b> ${run.trl.c ? trGoal(trCh(run.trl.c)) + "." : "Best today: " + (S.td[run.trl.day]?.b ? "floor " + S.td[run.trl.day].b : "none yet") + "."}</p>${trRuleRows(run.hr)}`);
    if (run.trl.c) {
      const t = $("ov").querySelector(".stk");
      t?.insertAdjacentHTML("afterbegin", `<button class="alt" data-tr>Start over</button>`);
      const b = t?.querySelector("[data-tr]");
      if (b) b.onclick = (e) => (e.stopPropagation(), wipe(() => trStart({ c: run.trl.c })));
    }
  };
  lookHat = (RB, t, Z) => {
    const f = HATS[lookOn("hat")]?.draw;
    return f ? (f(RB, t), true) : hats(RB, t, Z);
  };
  familiar = (x, y) => {
    const f = FAMS[lookOn("fam")]?.draw;
    if (!f) return fam(x, y);
    g.save();
    g.translate(x, y);
    f(Math.sin(T * 2.6) * 1.5, T % 3.4 < 0.12 ? 0.2 : 1);
    g.restore();
  };
}
// Front of the queue: who cannot be hurt right now. Looked up once per step
let trQ = { T: -1, n: 0, l: 0 };
function trStone(e) {
  if (e.k == "boss" || e.k == "image") return 0;
  const a = foes.reduce((s, f) => s + (f.dead ? 0 : 1), 0);
  if (trQ.T != T || trQ.l != a || trQ.f != foes) {
    let n = 99;
    for (const f of foes) if (!f.dead && f.k != "boss" && f.k != "image" && f.n < n) n = f.n;
    trQ = { T, l: a, n, f: foes };
  }
  return e.n > trQ.n;
}
const TR_COL = ["#d08a55", "#d5dbe8", "#ffd45e"];

/* ---------- The end of a trial, won or lost ---------- */
let trLast = null; // the last result, for the tests
function trDone(win) {
  const c = trCh(run.trl.c),
    v = c && TR_BY[c.by].v(),
    m = win ? trMedal(c, v) : 0,
    was = c ? { m: 0, ...S.tc[c.k] } : null,
    left = foes.length;
  let paid = 0;
  if (!c) S.td[run.trl.day] ??= { b: 0, g: {} }; // played, whatever came of it
  mode = "menu";
  S.run2 = null;
  if (win) {
    for (let i = was.m; i < m; i++) paid += TR_GROUPS[c.g].e[i];
    if (paid) trPay(paid);
    const best = was.v == null || (TR_BY[c.by].less ? v < was.v : v > was.v);
    S.tc[c.k] = { m: Math.max(was.m, m), v: best ? v : was.v };
  }
  trLast = { win: win ? 1 : 0, v, m, at: trAt(), kills: run.kills };
  fire_("over");
  top_("hit", run.hi || 0);
  top_("combo", run.bk || 0);
  featCheck(1);
  save();
  const got0 = S.e,
    fp = payFeats();
  sfx(win ? "world_clear" : "death");
  foes = run.foes = [];
  shots = [];
  things = [];
  cam = 0;
  menu = { dead: 1 };
  ui();
  const by = !win && run.hp <= 0 && run.by,
    who = by && (by.k == "boss" ? WORLDS[by.w].boss : FOE_N[by.k]),
    opened = c && win && !was.m && trWon(c.g) == TR_NEED && TR_GROUPS[c.g + 1],
    r0 = run.rank0,
    x0 = run.xp0,
    e0 = Math.max(0, got0 - run.got),
    nx = c && win && trOf(c.g).find((q) => !S.tc[q.k]?.m);
  const head = c
    ? win
      ? `<div class="trbig">${trMedalSvg(m)}</div><h2>${TR_MEDAL[m - 1]} medal</h2><p>${c.n}: ${TR_BY[c.by].s(v)}.${was.m && !paid ? " Your best: " + TR_BY[c.by].s(S.tc[c.k].v) + "." : ""}</p>${trSteps(c, was.m)}`
      : `<h2>Not this time</h2><p>${c.n}. ${
          run.hp > 0 ? (c.win == "all" ? plural(left, "enemy").replace("enemys", "enemies") + " left standing." : `You defeated ${run.kills} of ${c.win}.`) : `You fell on board ${run.trl.i + 1} of ${c.b.length}.`
        }</p>`
    : `<h2>${run.st > run.best0 ? "New best today!" : "Your light fades"}</h2><p>Daily trial, ${trDate(run.trl.day)}. ${run.st ? "You cleared " + plural(run.st, "floor") + "." : "You fell on the first floor."}</p>`;
  const draw_ = () => {
    show(
      `${head}${by ? `<div class="killer">${mPic(`foe:${by.k}:${by.w}:0`)}<p><b>${who} got you for ${by.q}</b>${FOES[by.k].h ? `<small>${FOES[by.k].h}</small>` : ""}</p></div>` : ""}${
        c ? (win ? "" : trSteps(c, was.m)) : trackHTML(run.st, run.best0, 1) + trPrizes(run.trl.day)
      }${opened ? `<div class="found"><div class="fi unlocked">${ico({ c: opened.c, i: TR_ICON })}<p><b>${opened.n} is open</b><br>Six new challenges.</p></div></div>` : ""}${highlights()}<div class="gain"><div class="xpl"><span id="xr">Rank ${S.rank}</span><span id="xt">+${run.xpg} xp</span></div><div class="bar big"><i id="xb" style="transition:none;transform:scaleX(${S.rank < 50 ? cl(S.xp / xpFor(S.rank), 0, 1) : 1})"></i></div><p id="xn">${nextRank(S.rank)}</p><p class="gem_">${gemI}<b id="en">${S.e}</b><span>+${run.got} essence</span></p></div>${paidRow(fp)}<div class="stk"><button class="go" data-n>${nx ? "Next" : "Try again"}</button>${nx ? `<button class="alt" data-again>Try again</button>` : ""}<button class="alt" data-h>Trials</button></div>`,
      "tight dead trend",
    );
  };
  const again = () => (c ? { c: c.k } : {});
  draw_();
  tally(r0, x0, e0);
  $("ov").onclick = (e) => {
    const t = (q) => e.target.closest(q);
    if (t("[data-n]")) wipe(() => trStart(nx ? { c: nx.k } : again()));
    else if (t("[data-again]")) wipe(() => trStart(again()));
    else if (t("[data-h]"))
      wipe(() => {
        goHome();
        c ? trPage(c.k) : trials();
      });
  };
}

/* ---------- Pages ---------- */
// m: 1-3 a medal, 0 an empty place for one
const trMedalSvg = (m) =>
  `<svg class="trm m${m}" viewBox="0 0 40 46" aria-hidden="true"><path d="M8 1h9l3 8 3-8h9l-7 17H15z" fill="${["#ffffff1c", "#8c2f45", "#35559c", "#7348b8"][m]}"/>${
    m
      ? `<circle cx="20" cy="30" r="14" fill="${["", "#8a5226", "#8d97ad", "#b97f10"][m]}"/><circle cx="20" cy="29" r="13" fill="${TR_COL[m - 1]}"/><circle cx="20" cy="29" r="9.5" fill="none" stroke="#0002" stroke-width="1.5"/><path d="M20 21.5l2.300 4.800 5.200.6-3.900 3.5 1.100 5.100-4.700-2.600-4.700 2.600 1.100-5.100-3.900-3.5 5.200-.6z" fill="#fff9"/>`
      : `<circle cx="20" cy="29" r="12" fill="#ffffff0d" stroke="#ffffff55" stroke-width="2" stroke-dasharray="4 3"/>`
  }</svg>`;
// the three medals of a challenge: what each needs and pays. was: medals you had before this try
function trSteps(c, was = 0) {
  const m = S.tc[c.k]?.m || 0;
  return `<div class="trsteps">${TR_MEDAL.map(
    (n, i) =>
      `<div class="${m > i ? "on" : ""} ${m > i && was <= i ? "new" : ""}">${trMedalSvg(m > i ? i + 1 : 0)}<b>${n}</b><small>${i ? TR_BY[c.by].t(c.v[i - 1]) : "Win"}</small><em>${m > i && was > i ? TICK : gemI + "+" + TR_GROUPS[c.g].e[i]}</em></div>`,
  ).join("")}</div>`;
}
const trPrizes = (day) => {
  const g_ = S.td[day]?.g || {};
  return `<div class="trsteps">${Object.entries(TR_PRIZE)
    .map(([f, n]) => `<div class="${g_[f] ? "on" : ""}"><b>Floor ${f}</b><em>${g_[f] ? TICK : gemI + "+" + n}</em></div>`)
    .join("")}</div>`;
};
const trRuleRows = (r) =>
  `<div class="found">${(Array.isArray(r) ? r : Object.keys(r))
    .filter((k) => TR_RULES[k])
    .map((k) => `<div class="fi trrule" style="--c:${TR_RULES[k].c}">${ico(TR_RULES[k])}<p><b>${TR_RULES[k].n}</b><br>${TR_RULES[k].t}</p></div>`)
    .join("")}</div>`;
// the wizard who plays today, if there is more than one
const trWho = (k) => {
  const w = k && typeof WZI == "object" && WZI[k];
  return w ? `<div class="found"><div class="fi">${mPic("wiz:" + k + ":0:1")}<p><b>You play as ${w.n}</b>${[w.up, w.sig, w.down].filter(Boolean).map((q) => "<br>" + q).join("")}</p></div></div>` : "";
};
// what you start with. Tapping one explains it in the line below
function trKit(q) {
  const { kit } = q,
    fill = SPELLS[kit.st].base.cnt < 3 && kit.st != TOPUP && !q.r.includes("wild") && !kit.sp?.includes(TOPUP) ? [TOPUP] : [],
    L = [kit.st, ...(kit.sp || []), ...fill].map((k) => [SPELLS[k], known(k) ? "Spell" : "Spell, new to you", SPELLS[k].t]).concat(
      Object.entries(kit.rel || {}).map(([k, [n]]) => [RELICS[k], (n > 1 ? n + " " : "") + RQ[RELICS[k].rq].n.toLowerCase() + (n > 1 ? " relics" : " relic"), RELICS[k].t(one(k) * n * GOLD(n)) + "."]),
    );
  return {
    html: `<div class="trkit n${L.length}">${L.map(([o], i) => `<button data-i="${i}" aria-label="${o.n}">${ico(o)}<b>${o.n}</b></button>`).join("")}</div><p class="trinfo" id="tri">${kit.hp ? 100 + kit.hp + " health and " : ""}${plural(kit.pts || 1, "skill point")} to spend.<br>Tap one to see what it does.</p>`,
    tap: (e) => {
      const b = e.target.closest("[data-i]");
      if (!b) return 0;
      const [o, w, t] = L[b.dataset.i];
      document.querySelectorAll(".trkit .on").forEach((x) => x.classList.remove("on"));
      b.classList.add("on");
      $("tri").innerHTML = `<b>${o.n}</b> <i>${w}</i><br>${t}`;
      sfx("tap");
      return 1;
    },
  };
}
const trSame = (o) => S.run2?.trl && (o.c ? S.run2.trl.c == o.c : S.run2.trl.day == o.day),
  trOld = () => (S.run2.trl ? S.run2.trl.n : S.run2.lc ? "Your climb" : S.run2.inf ? "Infinite, floor " + (S.run2.st + 1) : `${WORLDS[S.run2.w].n} ${S.run2.w + 1}-${S.run2.st + 1}`);
// starts a trial, but asks first when that would end another run
function trGo(o, back) {
  if (!S.run2) return wipe(() => trStart(o));
  show(
    `<h2>You have a run going</h2><p><b>${trOld()}</b> is not finished. ${trSame(o) ? "Starting over ends it." : "Starting this trial ends it."}</p><div class="stk trask"><button class="go" data-k>Continue that run</button><button class="alt" data-s>${trSame(o) ? "Start over" : "End it and start"}</button><button class="alt" data-b>Back</button></div>`,
    "tight",
  );
  $("ov").onclick = (e) => {
    if (e.target.closest("[data-k]")) wipe(() => $("cont").onclick());
    else if (e.target.closest("[data-s]")) wipe(() => trStart(o));
    else if (e.target.closest("[data-b]")) back();
  };
}
function trials() {
  const ok = trOpen(),
    q = trToday(),
    t = S.td[q.day],
    kit = trKit(q),
    same = trSame({ day: q.day });
  show(
    `${mHead("Trials", ess(S.e), 1)}${ok ? "" : `<div class="lkd">${ico({ c: "#2a2436", i: I.lock })}<p>Free Gloomwood to open the trials.</p></div>`}<div class="trday ${ok ? "" : "shut"}"><p class="trd1"><b>Today's trial</b><span>${trDate(q.day)}</span></p>${trRuleRows(q.r)}<h4>${t?.b ? "Your best today: floor " + t.b : "Prizes, once a day"}</h4>${trPrizes(q.day)}${
      ok ? `<button class="go" data-day>${same ? "Continue, floor " + (S.run2.st + 1) : t ? "Try again" : "Play"}</button>${same ? `<button class="alt wide" data-fresh>Start over</button>` : ""}` : ""
    }${trWho(q.kit.wz)}<h4>You start with</h4>${kit.html}<p class="lead">No end, and the same for everyone all day. Try as often as you like.</p></div><h3 class="trh">Challenges <span>${trMedals(1)} of ${TR_CH.length} won</span></h3><p class="lead">Short runs with a fixed kit. Your gear, boosts and mastery stay at home.</p>${TR_GROUPS.map((G, g) => {
      const open_ = trGroupOpen(g),
        need = TR_NEED - (g ? trWon(g - 1) : 0);
      return `<div class="trgrp ${open_ ? "" : "shut"}" style="--c:${G.c}"><h3>${G.n}<span>${open_ ? G.t : LOCK + " " + (ok ? (trGroupOpen(g - 1) ? `Win ${need} more in ${TR_GROUPS[g - 1].n}` : `Win ${TR_NEED} in ${TR_GROUPS[g - 1].n}`) : "Free Gloomwood")}</span></h3>${trOf(g)
        .map((c) => {
          const s = S.tc[c.k];
          return `<button class="trc" ${open_ ? `data-c_="${c.k}"` : `aria-disabled="true"`}>${ico(TR_RULES[c.r[0]])}<span><b>${c.n}</b><small>${c.r.map((k) => TR_RULES[k].n).join(", ")}</small></span>${trMedalSvg(s?.m || 0)}</button>`;
        })
        .join("")}</div>`;
    }).join("")}`,
    "tight sk trpg",
  );
  $("ov").onclick = (e) => {
    if (kit.tap(e)) return;
    const c = e.target.closest("[data-c_]")?.dataset.c_;
    if (c) return sfx("tap"), trPage(c);
    if (e.target.closest(".trc")) return sfx("no");
    if (e.target.closest("[data-day]")) same ? wipe(() => $("cont").onclick()) : trGo({ day: trNow() }, trials);
    else if (e.target.closest("[data-fresh]")) trGo({ day: trNow() }, trials);
  };
}
function trPage(k) {
  const c = trCh(k),
    s = S.tc[k],
    kit = trKit(c),
    same = trSame({ c: k });
  show(
    `<h2>${c.n}</h2><p>${trGoal(c)}.</p>${trRuleRows(c.r)}<h4>You start with</h4>${kit.html}<h4>Medals${s ? ". Your best: " + TR_BY[c.by].s(s.v) : ""}</h4>${trSteps(c, s?.m || 0)}<div class="stk"><button class="go" data-p>${same ? "Continue" : s ? "Try again" : "Play"}</button>${same ? `<button class="alt" data-fresh>Start over</button>` : ""}<button class="alt" data-b>Back</button></div>`,
    "tight trone",
  );
  $("ov").onclick = (e) => {
    if (kit.tap(e)) return;
    if (e.target.closest("[data-p]")) same ? wipe(() => $("cont").onclick()) : trGo({ c: k }, () => trPage(k));
    else if (e.target.closest("[data-fresh]")) trGo({ c: k }, () => trPage(k));
    else if (e.target.closest("[data-b]")) {
      trials();
      $("ov").querySelector(`[data-c_="${k}"]`)?.scrollIntoView?.({ block: "center" });
    }
  };
}
CHIPS.push({
  k: "trial",
  on: () => trOpen() || S.rank > 2,
  html: () =>
    trOpen()
      ? `${ico({ c: "#8a5a14", i: TR_ICON })}<span>Trials</span>${S.td[trNow()] ? "" : `<i class="trdot" aria-label="Today's is new"></i>`}`
      : `${ico({ c: "#2a2436", i: TR_ICON })}<span>Trials ${LOCK}</span>`,
  go: trials,
});

/* ---------- Looks ---------- */
const trHat = (n, draw) => ["hat", HATS.push(Object.assign([n], { draw })) - 1],
  trFam = (n, draw) => ["fam", FAMS.push(Object.assign([n], { draw })) - 1],
  trStaff = (n, c) => ["staff", STAFFS.push([n, c]) - 1],
  trHair = () => el(0, -13, 11, 7, "#e9e2f5");
const TR_LOOK = {
  // a sleeping cap with a star on its tip
  cap: trHat("Sleeping cap", (RB, t) => {
    const x = 21 + t * 1.6,
      y = -16 + Math.abs(t) * 0.8;
    g.fillStyle = "#5b6fd6";
    g.beginPath();
    g.moveTo(-13, -13);
    g.bezierCurveTo(-13, -38, 6, -42, 14, -33);
    g.quadraticCurveTo(21, -27, x + 2, y);
    g.quadraticCurveTo(15, -22, 13, -13);
    g.fill();
    for (const [a, b, r] of [[-5, -24, 2.2], [4, -31, 1.8], [6, -21, 1.6]]) el(a, b, r, r, "#cfd8ff");
    box("#f3ecff", -15, -17, 30, 7, 3.5);
    poly("#ffd45e", x, y - 6, x + 2, y - 1, x + 7, y, x + 3, y + 3, x + 4, y + 8, x, y + 5, x - 4, y + 8, x - 3, y + 3, x - 7, y, x - 2, y - 1);
  }),
  // candles in a wide brim, all of them lit
  candle: trHat("Candle hat", (RB, t) => {
    trHair();
    for (const [x, h] of [[-14, 11], [-5, 18], [5, 14], [14, 9]]) {
      box("#f6ead2", x - 3, -15 - h, 6, h + 2, 2);
      el(x - 2.4, -15 - h + 3, 1.6, 3.6, "#fffaf0");
      const f = Math.sin(T * 9 + x) * 1.2;
      add(1);
      glow("#ffb35c", x, -19 - h, 13, 0.75);
      add(0);
      poly("#ff9a3c", x - 2.6, -17 - h, x + f + t * 0.3, -26 - h, x + 2.6, -17 - h);
      el(x, -18 - h, 1.6, 2.2, "#fff2b0");
    }
    el(0, -13, 24, 5.4, "#6b4a86");
    el(0, -14.5, 20, 3.4, "#8a63a8");
    ln("#ffd45e", 2, -19, -12, 19, -12);
  }),
  // antlers hung with little lights
  antler: trHat("Moonlit antlers", (RB, t) => {
    trHair();
    for (const s of [-1, 1]) {
      ln("#b98a5a", 4, s * 7, -15, s * 13, -25, s * 13, -37);
      ln("#b98a5a", 3.2, s * 12, -24, s * 21, -29, s * 23, -37);
      ln("#b98a5a", 2.8, s * 13, -31, s * 7, -38);
      ln("#e3bd8a", 1.4, s * 7, -17, s * 12, -26, s * 12, -35);
    }
    add(1);
    [[-23, -34, "#ffd45e"], [-13, -20, "#5ff5e0"], [13, -20, "#ff8fc0"], [23, -34, "#8fd8ff"]].forEach(([x, y, c], i) => {
      const q = x + Math.sin(T * 2 + i) * 1.4;
      glow(c, q, y + 5, 9, 0.75 + 0.25 * Math.sin(T * 3 + i * 2));
      glow("#ffffff", q, y + 5, 3.4);
    });
    add(0);
    ln("#4f8a4a", 3.6, -11, -14, 11, -14);
    for (const x of [-9, -3, 3, 9]) el(x, -15.5, 3.4, 1.9, "#6fb35f", x * 0.09);
  }),
  // a small ghost that keeps you company
  ghost: trFam("Little ghost", (b, bl) => {
    const h = -10 + b * 2,
      w = Math.sin(T * 4) * 1.4;
    el(0, 15, 8, 2.6, "#00000055");
    add(1);
    glow("#9fb8ff", 0, h, 24, 0.5);
    add(0);
    g.fillStyle = "#e9edff";
    g.beginPath();
    g.moveTo(-9, h + 11 + w);
    g.lineTo(-9, h - 2);
    g.bezierCurveTo(-9, h - 15, 9, h - 15, 9, h - 2);
    g.lineTo(9, h + 11 - w);
    g.quadraticCurveTo(6, h + 6, 3, h + 11 + w);
    g.quadraticCurveTo(0, h + 6, -3, h + 11 - w);
    g.quadraticCurveTo(-6, h + 6, -9, h + 11 + w);
    g.fill();
    for (const s of [-1, 1]) {
      el(s * 3.4, h - 3, 1.7, 2.6 * bl, "#1a1026");
      el(s * 5.8, h + 1, 1.7, 1.1, "#ffb3cf");
      el(s * 10, h + 2 + w * s, 2.8, 2.2, "#e9edff");
    }
    el(0, h + 1.6, 1.3, 1.6, "#1a1026");
  }),
  // a spellbook that flaps its covers
  tome: trFam("Flying tome", (b, bl) => {
    const h = -10 + b * 2,
      f = 5 + Math.sin(T * 7) * 5;
    el(0, 15, 10, 2.8, "#00000055");
    for (const s of [-1, 1]) {
      poly("#6a2f86", 0, h + 9, s * 16, h + 7 - f, s * 16, h - 11 - f, 0, h - 8);
      poly("#fff4dc", 0, h + 6, s * 13.5, h + 4 - f, s * 13.5, h - 11 - f * 0.9, 0, h - 8);
      for (let i = 0; i < 2; i++) ln("#c9a98a", 1.2, s * 3, h - 4 + i * 4 - f * 0.2, s * 11, h - 6 + i * 4 - f * 0.75);
    }
    ln("#ffd45e", 2.6, 0, h - 8, 0, h + 9);
    for (const s of [-1, 1]) {
      el(s * 4.4, h + 1, 2.7, 3, "#fff");
      el(s * 4.4, h + 1.4, 1.4, 2.1 * bl, "#1a1026");
    }
    add(1);
    glow("#c79bff", Math.sin(T * 3) * 6, h - 16 - f * 0.5, 6, 0.8);
    add(0);
  }),
  // a pale moth with eyes on its wings
  moth: trFam("Luna moth", (b, bl) => {
    const h = -9 + b * 2.4,
      f = 0.72 + Math.sin(T * 6) * 0.28;
    el(0, 15, 9 * f + 2, 2.6, "#00000055");
    add(1);
    glow("#8dffb0", 0, h, 26, 0.4);
    add(0);
    for (const s of [-1, 1]) {
      const x = s * f;
      poly("#7fd6a0", x * 2, h + 1, x * 9, h + 5, x * 12, h + 20, x * 6, h + 11);
      poly("#b8f5c8", 0, h - 4, x * 12, h - 14, x * 20, h - 10, x * 14, h + 4, 0, h + 4);
      el(x * 12, h - 6, 2.8 * f, 2.8, "#ffd45e");
      el(x * 12, h - 6, 1.3 * f, 1.4, "#5a2f6a");
      ln("#d9b88a", 1.4, s, h - 7, s * 5, h - 14, s * 8, h - 13);
    }
    el(0, h, 2.8, 8, "#fff6e4");
    for (const s of [-1, 1]) el(s * 1.5, h - 5, 1, 1.4 * bl, "#1a1026");
  }),
  red: trStaff("Bloodmoon light", "#ff5a6e"),
  dawn: trStaff("Aurora light", "#8dffb0"),
};
// the aurora changes colour as you watch. A dozen fixed steps, because every glow colour is painted once and kept
{
  const C = ["#5ff5e0", "#6ff0c0", "#8dffb0", "#c8f58a", "#ffe07a", "#ffb08a", "#ff8fc0", "#d98aff", "#a98aff", "#8a9cff", "#7fc4ff", "#6fdcf0"];
  Object.defineProperty(STAFFS[TR_LOOK.dawn[1]], 1, { get: () => C[((T * 2.5) | 0) % C.length] });
}

/* ---------- Feats ---------- */
{
  const vault = pieceHit;
  pieceHit = (s, q) => {
    const was = q.gone;
    vault(s, q);
    if (q.t == "vault" && q.gone && !was) bump("vault");
  };
  ON.stage.push(() => top_("pacts", Object.keys(run.pacts).filter((k) => !(run.trl && TR_RULES.skin.on.includes(k))).length));
}
FEATS.push(
  ...[
    ["td1", "Morning practice", "Clear floor 3 in a daily trial", 3, () => S.f.trbest, 40, TR_ICON, TR_LOOK.cap],
    ["td2", "Up to the task", "Clear floor 10 in a daily trial", 10, () => S.f.trbest, 150, TR_ICON],
    ["td3", "Regular", "Win a daily prize on 7 different days", 7, () => S.f.trday, 120, TR_ICON, TR_LOOK.ghost],
    ["td4", "Part of the furniture", "Win a daily prize on 30 different days", 30, () => S.f.trday, 400, TR_ICON],
    ["td5", "Full marks", "Win all three daily prizes on 5 days", 5, () => S.f.trall, 250, TR_ICON, TR_LOOK.red],
    ["tc1", "Odd job", "Win a challenge", 1, () => trMedals(1), 30, I.crown],
    ["tc2", "Rule bender", "Win 12 challenges", 12, () => trMedals(1), 150, I.crown, TR_LOOK.tome],
    ["tc3", "Nothing left to prove", "Win all 24 challenges", 24, () => trMedals(1), 500, I.crown, TR_LOOK.antler],
    ["tg1", "Shiny", "Win 5 gold medals", 5, () => trMedals(3), 100, TR_ICON, TR_LOOK.candle],
    ["tg2", "All that glitters", "Win 24 gold medals", 24, () => trMedals(3), 800, TR_ICON, TR_LOOK.dawn],
    ["k4", "Nightmare's nightmare", "Defeat 50,000 enemies", 50000, () => S.f.kills, 800, I.skull],
    ["bo1", "Giant slayer", "Defeat 10 bosses", 10, () => S.f.boss, 80, I.skull],
    ["bo2", "Kingmaker's bane", "Defeat 75 bosses", 75, () => S.f.boss, 350, I.skull],
    ["ca1", "Sore wrist", "Cast 1,000 times", 1000, () => S.f.casts, 100, I.arrow],
    ["ca2", "Never put it down", "Cast 10,000 times", 10000, () => S.f.casts, 500, I.arrow],
    ["bn1", "Rattling around", "Bounce one spell 30 times", 30, () => S.f.trbnc, 60, I.zig],
    ["bn2", "Perpetual motion", "Bounce one spell 100 times", 100, () => S.f.trbnc, 250, I.zig, TR_LOOK.moth],
    ["va1", "Safecracker", "Open 15 vaults", 15, () => S.f.vault, 120, I.lock],
    ["pa1", "Fine print", "Hold 3 pacts at once", 3, () => S.f.pacts, 150, I.book],
    ["x5", "Goblin market", "Catch 60 goblins", 60, () => S.f.thief, 250, I.gem],
    ["x6", "Harder road", "Clear 50 brutal paths", 50, () => S.f.brutal, 400, I.arrow],
    ["ml1", "Second loop", "Free Gloomwood again after the Bloodmoon", 35, bestD, 700, I.loop],
  ].map(([k, n, t, g, v, e, i, look]) => ({ k, n, t, g, v: () => v() || 0, e, i, look })),
);
featCheck(1); // an old save may have done some of these already: they wait under Feats, without a parade

/* ---------- Saves ---------- */
{
  const t = S.run2?.trl;
  if (t && !(t.c ? trCh(t.c)?.b[t.i] : t.day > 0)) S.run2 = null; // a challenge that no longer exists
  const days = Object.keys(S.td).sort((a, b) => b - a);
  for (const d of days.slice(14)) delete S.td[d];
}
if (mode == "home") home(); // the Continue button and the chip were drawn before this file was here
