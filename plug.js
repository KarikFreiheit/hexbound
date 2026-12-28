/* Plug-in points, so a feature can live in its own file. Loaded right after data.js.

   mod("dmg", () => run.wz == "bram" ? 0.85 : 1)   registers a rule; it is only called while a run exists
     multiplied together: hp (most health), dmg (all spell damage), foe (enemy health), chg (how fast the power charges, at most 2), xp, ess,
                          heal (all healing; at 0 healing prizes and relics are not offered)
     added together:      cast (casts per stage), shots (shots of your first spell), opts (relic choices), bnc (bounces)
   ON.start.push(() => ...)    after newRun has set everything up, before the first stage
   ON.stage.push(() => ...)    when a stage or floor is entered, after its board is built
   ON.clear.push(() => ...)    when a stage or floor is cleared; run.st is still the cleared one
   ON.kill.push((e, o) => ...) when an enemy dies
   ON.cast.push((line) => ...) when a cast leaves, with its line of shots; run.casts already counts it
   ON.used.push((s, k) => ...) when a spell uses a "portal", "kick", "gate", "bump" or "wall" (s.wall)
   ON.hurt.push((e, n) => ...) when an enemy takes n health from you
   ON.over.push(() => ...)     when a run ends
   AFTER.push(() => "event")   may return the name of an extra step shown before the path choice (not before a boss path)
   STEPS.event = () => ...     draws that step. It must end by calling next()
   CHIPS.push({ k, on: () => 1, html: () => "...", go: () => ... })  a button in the row above Play on the home screen
   Relic families and awakenings (see BRIEF4.md): RELICS[k].tg is the family of a relic, RELICS[k].aw its second ability:
     { tg: "door", n: 2, t: () => "text" }. awake(k) says whether it is on: you hold k and n other different relics of that family.
   lit(k)                      lights the small icon of relic k for a moment: call it when its second ability does something (ui.js)
   note("text", { i, k })       says something in the one message line; picks.push({ o, s, k }) sends an icon to the loot tray (ui.js)
   seeded(n, f)                runs f with the game's random numbers fixed by n */
const MODS = {},
  mod = (k, f) => (MODS[k] ??= []).push(f),
  modx = (k) => (run && MODS[k] ? MODS[k].reduce((a, f) => a * (f() ?? 1), 1) : 1),
  moda = (k) => (run && MODS[k] ? MODS[k].reduce((a, f) => a + (f() || 0), 0) : 0),
  ON = { start: [], stage: [], clear: [], kill: [], cast: [], used: [], hurt: [], over: [] },
  fire_ = (k, ...a) => ON[k].forEach((f) => f(...a)),
  AFTER = [],
  STEPS = {},
  CHIPS = [];
const FAMILY = {
  hoard: { n: "Hoard", c: "#d9a52e", i: "chest" }, // chests, relics, essence, prices
  door: { n: "Door", c: "#a06be0", i: "swirl" }, // portals and moving pieces
  spring: { n: "Spring", c: "#3fb0c8", i: "zig" }, // bounces, bumpers, walls
  grave: { n: "Grave", c: "#7f9a3c", i: "skull" }, // kills
  blood: { n: "Blood", c: "#c23a4b", i: "heart" }, // health, danger, bargains
  storm: { n: "Storm", c: "#5c6fe0", i: "bolt" }, // powers, reactions, critical hits
  clock: { n: "Clock", c: "#8a93a8", i: "hour" }, // casts, turns, time
  swarm: { n: "Swarm", c: "#d06a2e", i: "orbs" }, // number and size of shots, helpers
};
const familyOf = (tg) => (run ? Object.keys(run.rel).filter((k) => RELICS[k]?.tg == tg).length : 0),
  awake = (k) => {
    const a = RELICS[k]?.aw;
    return !!(a && run?.rel[k] && (run.rel.z_rbeye || familyOf(a.tg) - (RELICS[k].tg == a.tg ? 1 : 0) >= a.n));
  };
let RNG = Math.random;
function seeded(n, f) {
  const old = RNG;
  let s = Math.imul(n | 0, 2654435761) | 0;
  RNG = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  try {
    return f();
  } finally {
    RNG = old;
  }
}
