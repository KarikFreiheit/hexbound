/* Hexbound: checkpoints. Entering a world, or the floor after a boss in infinite mode, keeps a copy of the run.
   When you fall you go on from there with that build and full health, as often as you like.
   S.cp = { n: last id, m: {id: copy of the run}, at: {where: id}, now: id }
     where: w1, w2.. the world by its index, lap a world on a later loop (the deepest), inf the deepest infinite floor,
            h the last run that began in a later world with a ready-made build, m the last one that began at a later stage (map.js)
     now: the checkpoint of the run played last
   A run belongs to a line (run.ln): itself and every retry of it. run.gr is what the run has earned from its first cast on
   (essence, xp, gear) and S.cpp[line] the most any try of that line ever earned. Only what goes past that is paid, so
   playing the same world again and again earns nothing twice, however far you get. Rank and star prizes come once anyway. */
const cpM = () => (S.cp ??= { n: 0, m: {}, at: {}, now: 0 }),
  cpOwe = (i) => Math.max(0, (S.cpp?.[run?.ln]?.[i] || 0) - (run?.gr?.[i] || 0)), // how much of it an earlier try already had
  cpFloor = (r) => ((r.st / 5) | 0) * 5;
// i: 0 essence, 1 xp, 2 gear. Gives back how much of n is paid
function cpPay(i, n) {
  if (!run.ln || run.trl || !(n > 0)) return n;
  const m = ((S.cpp ??= {})[run.ln] ??= [...run.gr]);
  run.gr[i] += n;
  const p = Math.min(n, Math.max(0, run.gr[i] - m[i]));
  m[i] = Math.max(m[i], run.gr[i]);
  return p;
}
function cpLineOf() {
  const c = cpM();
  run.ln = c.n = c.n + 1;
  run.gr = [run.got || 0, run.xpg || 0, 0];
}
// keeps the run as it stands before a stage is built. o: what to change in the copy, hd: a ready-made build (2: that began inside a world)
function cpMake(o, hd) {
  if (run.trl || run.dp) return; // a depth is one world long and starts from its door
  if (!run.ln) cpLineOf();
  const c = cpM(),
    id = ++c.n,
    old = (k) => c.m[c.at[k]],
    { obj, sg, things: _t, found: _f, fts, by, path2, ...r } = run;
  const z = copy({ ...r, foes: [], ...o });
  z.todo = [];
  z.r = z.len = z.cst = z.pend = z.hl = 0;
  z.bs = null;
  z.found = [];
  if (path2 && !o) z.path2 = path2;
  if (z.rb) z.rb.snap = 0; // The turned page holds a whole run of its own; the next cast writes a new one
  z.cp = id;
  c.m[id] = z;
  if (hd) c.at[hd > 1 ? "m" : "h"] = id;
  else if (z.inf) {
    if (!(old("inf")?.st > z.st)) c.at.inf = id;
  } else if (z.loop) {
    const q = old("lap");
    if (!q || q.loop * 99 + q.w <= z.loop * 99 + z.w) c.at.lap = id;
  } else c.at["w" + z.w] = id;
  c.now = run.cp = id;
  cpTidy();
}
// forgets copies that no screen can offer any more, and the earnings of lines that are gone
function cpTidy() {
  const c = cpM(),
    use = new Set([...Object.values(c.at), c.now]);
  for (const id in c.m) if (!use.has(+id)) delete c.m[id];
  const ln = new Set([...Object.values(c.m), run, S.run2].map((r) => r?.ln));
  for (const k in S.cpp) if (!ln.has(+k) && k[0] != "m") delete S.cpp[k];
}
// a run saved before there were checkpoints: the world it is in counts as entered with the build it has now
function cpOld() {
  if (run.trl || run.ln) return;
  cpLineOf();
  if (run.inf ? run.st < 5 : !run.w && !run.loop) return;
  const st = run.inf ? cpFloor(run) : 0;
  cpMake({ st, lvl: Math.max(0, run.lvl - (run.st - st)), path: null, chests: [] });
}
const cpOf = (id) => S.cp?.m[id],
  // the checkpoint the home screen offers for a world (INF_VW: infinite mode)
  cpFor = (v) => {
    const a = S.cp?.at || {},
      is = (id) => (cpOf(id) && cpOf(id).w == v - 1 ? id : 0);
    return v == INF_VW ? (cpOf(a.inf) ? a.inf : 0) : is(a.lap) || is(a["w" + (v - 1)]) || is(a.h);
  },
  cpWhere = (z) => (z.inf ? "floor " + (z.st + 1) : (WORLDS[z.w].sn || WORLDS[z.w].n) + (z.st ? `, stage ${z.st + 1}` : "") + (z.loop ? ", loop " + (z.loop + 1) : "")),
  // the build in one line: its spells, how many relics, and whose it is if that is not the wizard picked now
  cpBuild = (z) => {
    const k = Object.keys(z.wep),
      n = Object.values(z.rel).reduce((a, q) => a + q.n, 0),
      w = z.wz && z.wz != S.wz && WZI[z.wz];
    return `<small class="cpb">${k.slice(0, 5).map((q) => ico(SPELLS[q])).join("")}${k.length > 5 ? `<i>+${k.length - 5}</i>` : ""}<span>${plural(n, "relic")}${w ? ", " + w.n : ""}</span></small>`;
  },
  cpBtn = (id) => `Retry ${cpWhere(cpOf(id))}${cpBuild(cpOf(id))}`;
function cpGo(id) {
  const z = cpOf(id);
  if (!z) return newRun();
  run = copy(z);
  relIndex();
  // boosts and gear you got since count too
  if (run.b0) {
    const b = baseStats(),
      s = run.s;
    for (const k in b) if (k != "mul") s[k] += b[k] - run.b0[k];
    s.mul *= b.mul / run.b0.mul;
    run.b0 = b;
    for (const k of SLOTS) run[k] = S.eq[k].b;
  }
  Object.assign(run, { got: 0, xpg: 0, gear: 0, rank0: S.rank, xp0: S.xp, best0: (run.inf ? S.bi : bestD()) || 0, rt: 1 });
  if (run.rs) for (const k of ["show", "showA"]) delete run.rs[k]; // sets and awakenings you have already been shown
  cpM().now = id;
  foes = run.foes;
  calc();
  run.hp = maxHp();
  enterStage();
}
