/* Hexbound depths, hordes, giants and fifteen enemies: the data. Loaded after worlds.js, before game.js, so saved runs know them.
   Logic is in depths.js, pictures in depthart.js. Everything here starts with dp.

   To add a rule: one line in DP_RULES (hooks: see depths.js), then its id somewhere in DP_WORLD. A rule whose id is a board twist
   needs no hook at all: the twist is simply always on. Depth d of a world has the first d rules of its list. */
const DP_MAX = 10;
Object.assign(FOES, {
  bellows: { hp: 18, r: 16, d: 8, c: 1.5, h: "Bellows blow your spells away. Aim past them and let them push." },
  anvil: { hp: 32, r: 18, d: 11, c: 2.1, h: "Anvils send a spell back the way it came." },
  wisp: { hp: 14, r: 14, d: 8, c: 1.7, h: "Wisps swap places with a friend behind them when hurt." },
  glassling: { hp: 15, r: 15, d: 8, c: 1.8, h: "Glasslings ignore straight shots. Only a spell that has bounced hurts them." },
  cuckoo: { hp: 15, r: 15, d: 8, c: 1.9, h: "Cuckoos take two steps every other cast." },
  toad: { hp: 26, r: 18, d: 9, c: 2, h: "Toads throw spells back up the board, 25% stronger. Use them." },
  gargoyle: { hp: 20, r: 17, d: 10, c: 2.2, h: "Gargoyles are stone every other cast. Grey ones cannot be hurt." },
  nest: { hp: 22, r: 18, d: 8, c: 2.4, h: "Nests burst into five little ones when they fall." },
  leech: { hp: 16, r: 14, d: 8, c: 2, h: "Leeches drink 8% of your power after every cast." },
  kite: { hp: 15, r: 15, d: 8, c: 1.8, h: "Kites cross to the other side after every cast." },
  drummer: { hp: 19, r: 16, d: 8, c: 2.6, h: "Drummers make the friend closest to them take an extra step. Kill them first." },
  inkwell: { hp: 20, r: 16, d: 8, c: 2.2, h: "Your aim line ends in an inkwell's cloud. Your spells do not." },
  bookmark: { hp: 15, r: 15, d: 8, c: 2.1, h: "Bookmarks come back once, where they fell." },
  egg: { hp: 28, r: 17, d: 6, c: 2.4, h: "Eggs hatch into a brute after two casts. Break them first." },
  lich: { hp: 21, r: 16, d: 9, c: 3, h: "Liches raise the last one you defeated after every cast. Kill them first." },
  // the small ones of a swarm: any hit is enough
  mite: { hp: 1, r: 8, d: 0.5, c: 0, h: "A swarm! Any hit is enough. Sweep the whole board." },
  // pieces of a giant
  gshoulder: { hp: 70, r: 33, d: 10, c: 0 },
  ghand: { hp: 60, r: 29, d: 4, c: 0 },
  gjaw: { hp: 60, r: 28, d: 10, c: 0 },
  gheart: { hp: 120, r: 30, d: 16, c: 0 },
  coil: { hp: 42, r: 23, d: 7, c: 0 },
});
["bellows", "wisp", "toad", "nest", "kite", "anvil", "glassling", "bookmark", "cuckoo", "gargoyle", "egg", "leech", "inkwell", "drummer", "lich"].forEach((k, i) => CAST.splice(9 + i * 2, 0, k));
// who joins the later worlds. They stand at the end of each list, so bosses still bring the same five
[[], [], ["bellows", "anvil"], ["wisp", "glassling"], ["cuckoo", "toad"], ["gargoyle", "nest", "leech"], ["kite", "drummer"], ["inkwell", "bookmark"]].forEach((L, w) => WORLDS[w].pool.push(...L));
// which stage of a world is a swarm, and which one a giant (counted from 0)
const DP_HORDE = { 2: 1, 3: 2, 4: 2, 5: 2, 6: 2, 7: 1 },
  DP_GIANT = { 4: [3, "colossus"], 6: [3, "wyrm"] },
  DP_KIND = {
    horde: { n: "The Swarm", t: "Hundreds of them, and any hit is enough. Sweep the whole board." },
    colossus: { n: "The Colossus", t: "Break both shoulders to open its heart. Its hands throw stones until you break them." },
    wyrm: { n: "The Long Wyrm", t: "Cut it apart. Every piece you take makes its bite weaker." },
  };

const DP_RULES = {
  sprouts: { n: "Fast forest", t: "Two sproutlings grow after every cast.", i: I.leaf, c: "#4d8a2f" },
  regrow: { n: "Closing wounds", t: "Whoever you leave hurt heals half of it after the cast.", i: I.heart, c: "#2f9a55" },
  crowd: { n: "Full house", t: "A quarter more enemies.", i: I.orbs, c: "#7d3f52" },
  squeeze: { n: "Overgrown", t: "The forest closes in from both sides.", i: I.gate, c: "#5a6a3a" },
  crown2: { n: "Royal guard", t: "Two crowned enemies lead every stage.", i: I.crown, c: "#b08a1a" },
  bite: { n: "Sharp teeth", t: "Enemies hurt you 40% more.", i: I.hit, c: "#a01f3a" },
  wave: { n: "One more wave", t: "Every stage lasts one cast longer and brings one more wave.", i: I.arrow, c: "#8a5a2c" },
  grow: { n: "Long night", t: "Enemies get 10% tougher after every cast.", i: I.moon, c: "#4a2f7a" },
  rage: { n: "Foul mood", t: "The boss is furious from the start.", i: I.sun, c: "#c4522a" },
  again: { n: "Twice fallen", t: "The boss gets up one more time.", i: I.skull, c: "#8c1f2e" },
  frozen: { n: "Cold snap", t: "Every enemy wears a shield of 1.", i: I.ice, c: "#2f7fb0" },
  gusts: { n: "Gusts", t: "Strong wind, from a new side every cast.", i: I.fan, c: "#3f8f9c" },
  bxrows: { n: "Sheet ice", t: "Rows of the board slide sideways after every cast.", i: I.arrow, c: "#1f7f9a" },
  heavy: { n: "Heavy air", t: "Gravity pulls every spell back down in an arc.", i: I.drop, c: "#4b5f8f" },
  bxshields: { n: "Shield wall", t: "Most enemies carry a shield of 3 in front.", i: I.shield, c: "#3569b8" },
  thirst: { n: "Dry well", t: "Healing is worth half.", i: I.glass, c: "#6b6455" },
  dpmarch: { n: "Quick step", t: "Enemies need one less cast to reach you.", i: I.zig, c: "#c23a4b" },
  bombs: { n: "Live bombs", t: "Three bombs walk ahead of every wave.", i: I.bomb, c: "#a3472a" },
  iron: { n: "Iron skin", t: "The first hit on an enemy in each cast does half damage.", i: I.gear, c: "#5a6078" },
  belt: { n: "Conveyor", t: "The whole board slides one step toward you after every cast.", i: I.line, c: "#a8661a" },
  swarm: { n: "Small company", t: "Thirty little ones come along to every stage.", i: I.cat, c: "#7a3a6a" },
  blades: { n: "Blades", t: "Three more spinning blades on every screen.", i: I.star, c: "#93324f" },
  mirror: { n: "Double vision", t: "Every enemy comes twice, mirrored, with less health.", i: I.mirror, c: "#7a3fa8" },
  curl: { n: "Bent light", t: "Every spell curves to one side. The side swaps each cast.", i: I.swirl, c: "#8a4fc4" },
  bxsink: { n: "Sinkholes", t: "Holes in the floor swallow spells. They move after every cast.", i: I.ring, c: "#4a2a7a" },
  fog: { n: "Thick fog", t: "Your aim line ends at the first bounce.", i: I.eye, c: "#4a4a6a" },
  wake: { n: "Restless dead", t: "Every 6th enemy to fall gets up again.", i: I.skull, c: "#5a7a3a" },
  bxstar: { n: "Beating stars", t: "Stars pull spells in on one cast and push them away on the next.", i: I.sun, c: "#7348b8" },
  tick: { n: "Ticking", t: "One enemy takes an extra step after every cast.", i: I.glass, c: "#8a7414" },
  bxturn: { n: "Quarter turn", t: "Walls on a gold pin turn a quarter after every cast.", i: I.gear, c: "#8a7414" },
  bxjaws: { n: "Slamming doors", t: "A pair of big doors on every screen slides open and shut.", i: I.gate, c: "#93324f" },
  drift: { n: "Flying broom", t: "You drift from side to side. Time your cast.", i: I.hat, c: "#8a5a2c" },
  charged: { n: "Charged", t: "Lightning gives 3 enemies a shield of 2 after every cast.", i: I.bolt, c: "#6a7a1a" },
  bxwinds: { n: "Two winds", t: "The far half blows one way, the near half the other.", i: I.fan, c: "#3f8f9c" },
  rewrite: { n: "Second draft", t: "One weak enemy is rewritten as a brute after every cast.", i: I.book, c: "#5a5ab0" },
  bxghost: { n: "Ghost walls", t: "Half the walls are only outlines. They trade places after every cast.", i: I.eye, c: "#6a5f9c" },
};
// ten rules for each world, one more at every depth
const DP_WORLD = [
  ["sprouts", "crowd", "regrow", "squeeze", "crown2", "bite", "rage", "wave", "grow", "again"],
  ["frozen", "gusts", "crowd", "bxrows", "crown2", "thirst", "bxshields", "heavy", "dpmarch", "again"],
  ["bombs", "iron", "belt", "crowd", "swarm", "bite", "blades", "crown2", "thirst", "again"],
  ["mirror", "curl", "bxstar", "crown2", "bxsink", "wake", "grow", "fog", "crowd", "rage"],
  ["tick", "bxturn", "wave", "bxjaws", "crown2", "drift", "crowd", "iron", "dpmarch", "again"],
  ["wake", "swarm", "thirst", "blades", "bite", "crown2", "regrow", "fog", "grow", "again"],
  ["charged", "bxwinds", "crowd", "drift", "crown2", "heavy", "wake", "bxsink", "bite", "rage"],
  ["rewrite", "bxghost", "swarm", "crown2", "iron", "fog", "wave", "mirror", "grow", "again"],
];
/* What a world gives for good: at depth 5, and again at depth 10 together with a light for your staff.
   m: which plug-in rule (plug.js) it feeds, v: how much each time, t: said with v */
const DP_GIFT = [
  { m: "hp", v: 0.05, n: "Deep roots", t: "+5% health in every run", i: I.leaf, c: "#4d8a2f", l: ["Moss light", "#8fe05a"] },
  { m: "rr", v: 1, n: "Clear ice", t: "+1 reroll in every run", i: I.die, c: "#2f7fb0", l: ["Ice light", "#bfefff"] },
  { m: "dmg", v: 0.04, n: "Tempered", t: "+4% damage in every run", i: I.flame, c: "#c4522a", l: ["Ember light", "#ff8a2c"] },
  { m: "chg", v: 0.05, n: "Starfed", t: "Your power charges 5% faster", i: I.star, c: "#7348b8", l: ["Star light", "#ffe9a8"] },
  { m: "pts", v: 1, n: "Borrowed time", t: "+1 skill point at the start of a run", i: I.glass, c: "#8a7414", l: ["Brass light", "#e0a83a"] },
  { m: "heal", v: 0.08, n: "Warm blood", t: "+8% healing in every run", i: I.heart, c: "#b83a6a", l: ["Blood light", "#ff4a63"] },
  { m: "ess", v: 0.05, n: "Silver lining", t: "+5% essence, always", i: I.gem, c: "#5c6fe0", l: ["Storm light", "#d8ff6a"] },
  { m: "xp", v: 0.08, n: "Well read", t: "+8% experience, always", i: I.book, c: "#8a6438", l: ["Candle light", "#fff3d4"] },
];
