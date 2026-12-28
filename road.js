/* Hexbound: the road between stages. Meetings (a step before the path choice), bonus stages (a kind of path card)
   and the logbook that lists what you have found. Rules and words are here, pictures in roadart.js.
   Loaded before game.js because a saved run may hold these enemies: only definitions at the top level. */

/* ---------- What a choice can cost and give ----------
   A choice holds a list of [what, how much]. A minus in front of the name makes it a price.
   t: the words, ok: can you pay, f: do it (may return relics that turned gold) */
const rdHp = (v) => Math.max(1, Math.round(maxHp() * v)),
  rdMx = (v) => Math.max(1, Math.round((v * maxHp()) / (TUNE.hp + run.s.hp + perk("hp") * 30))), // what relics and pacts leave of it
  rdRun = () => (run.rd ??= { seen: [], due: [], fx: [], sp: [], cur: null }),
  rdLog = () => (S.rd ??= { m: {}, s: {}, c: 0 }),
  rdSt = (n) => (n == 1 ? "the next stage" : "the next " + n + " stages"),
  rdFx = (k, v, n) => void rdRun().fx.push({ k, v, n }),
  rdSum = (k) => (run.rd?.fx || []).reduce((a, q) => a + (q.k == k ? q.v : 0), 0),
  rdCh = (q) => (q ? RQ[q].n.toLowerCase() + " relic chest" : "relic chest"),
  rdA = (w) => (/^[aeiou]/i.test(w) ? "an " : "a ") + w;
const RDO = {
  "-hp": { t: (v) => rdHp(v) + " health", ok: (v) => run.hp > rdHp(v), f: (v) => void (run.hp = Math.max(1, run.hp - rdHp(v))) },
  "-mhp": {
    t: (v) => rdMx(v) + " max health",
    ok: (v) => maxHp() - rdMx(v) >= 40,
    f(v) {
      run.s.hp -= v;
      run.hp = Math.min(run.hp, maxHp());
    },
  },
  "-pts": { t: (v) => plural(v, "skill point"), ok: (v) => run.pts >= v, f: (v) => void (run.pts -= v) },
  "-rr": { t: (v) => plural(v, "reroll"), ok: (v) => run.reroll >= v, f: (v) => void (run.reroll -= v) },
  "-ess": { t: (v) => v + " essence", ok: (v) => S.e >= v, f: (v) => void (S.e -= v) },
  "-rel": { t: (k) => "Your " + RELICS[k].n, ok: (k) => rel(k) > 0, f: (k) => rdLose(k) },
  "-foe": { t: ([v, n]) => `Enemies have ${Math.round(v * 100)}% more health for ${rdSt(n)}`, ok: () => 1, f: ([v, n]) => rdFx("foe", v, n) },
  heal: { t: (v) => (v >= 1 ? "Heal to full" : "Heal " + rdHp(v)), f: (v) => void (run.hp = Math.min(maxHp(), run.hp + rdHp(v))) },
  mhp: {
    t: (v) => rdMx(v) + " max health",
    f(v) {
      const a = maxHp();
      run.s.hp += v;
      run.hp += maxHp() - a;
    },
  },
  pts: { t: (v) => plural(v, "skill point"), f: (v) => void (run.pts += v) },
  rr: { t: (v) => plural(v, "reroll"), f: (v) => void (run.reroll += v) },
  ess: { t: (v) => v + " essence", f: (v) => essence(v) },
  chest: {
    t: (q) => rdA(rdCh(q)).replace(/^a/, "A"),
    f(q) {
      run.chests.push(q);
      if (run.todo[0] != "chest") run.todo.unshift("chest");
    },
  },
  prize: { t: (q) => `Clear the next stage and win ${rdA(rdCh(q))}`, f: (q) => rdFx("prize", q, 1) },
  up: { t: (k) => `${RELICS[k].n} becomes a random ${RQ[rdQ(k) + 1].n.toLowerCase()} relic`, f: (k) => rdUp(k) },
  copy: { t: (k) => "One more " + RELICS[k].n, f: (k) => gain(k) },
  copies: { t: (L) => "One more of each: " + L.map((k) => RELICS[k].n).join(", "), f: (L) => L.flatMap((k) => gain(k)) },
  rel: { t: (q) => `A random ${RQ[q].n.toLowerCase()} relic or better`, f: (q) => gain(...rollRelic(q)) },
  spell: {
    t: (k) => `${SPELLS[k].n}, ${rdA(CLASSES[SPELLS[k].cl].n)} spell, free for this run`,
    f(k) {
      learn(k);
      if (run.wep[k]) run.wep[k].gift = 1;
    },
  },
  cast: { t: (n) => "One more cast in " + rdSt(n), f: (n) => rdFx("cast", 1, n) },
  opts: { t: (n) => "One more relic to choose from after " + rdSt(n), f: (n) => rdFx("opts", 1, n) },
  over: { t: () => "Your power is ready right away", f: () => void powUp(1, 1) },
  crit: { t: (v) => P(v) + " crit chance", f: (v) => void (run.s.crit += v) },
  add: { t: (v) => P(v) + " damage for all spells", f: (v) => void (run.s.add += v) },
  bnc: {
    t: (v) => plural(v, "bounce") + " for all spells",
    f(v) {
      run.s.bounce += v;
      calc();
    },
  },
  scram: { t: () => "Every relic you own turns into another one, just as rare", f: () => rdScramble() },
  later: { t: (s) => s, f() {} },
};

/* ---------- Handling relics ---------- */
const RDKEEP = ["x_luck", "x_hp", "x_copy", "x_rose"], // what these gave cannot be taken back
  rdOwn = (f = () => 1) => Object.keys(run.rel).filter((k) => !RELICS[k].now && !RDKEEP.includes(k) && f(k)),
  rdQ = (k) => RELICS[k].rq,
  rdCanUp = (k) => rdQ(k) < 4,
  rdCanCopy = (k) => !(RELICS[k].cap && rel(k) >= RELICS[k].cap);
function rdFit() {
  relIndex();
  calc();
  run.hp = Math.max(1, Math.min(run.hp, maxHp()));
}
function rdLose(k) {
  const o = run.rel[k];
  if (!o) return;
  if (--o.n < 1) delete run.rel[k];
  rdFit();
}
// one copy goes, a random relic one rarity higher comes
const rdRoll = (q, not) => {
  for (let i = 0; i < 20; i++) {
    const k = rollRelic(q, q)[0];
    if (k != not && !RELICS[k].now && !RDKEEP.includes(k) && RELICS[k].rq == q) return k;
  }
  return "a_mul";
};
function rdUp(k) {
  const z = rdRoll(rdQ(k) + 1);
  rdLose(k);
  return gain(z);
}
function rdScramble() {
  const L = rdOwn().flatMap((k) => Array(rel(k)).fill(rdQ(k)));
  for (const k of rdOwn()) delete run.rel[k];
  rdFit();
  for (const q of L) gain(rdRoll(q));
}

/* ---------- The meetings ----------
   n: name, t: what you see, d(): what this one is about (null when it cannot happen now), c(d): the choices.
   A choice: n name, l what it costs and gives, w [lowest winning roll of a die, win list, lose list],
   due [meeting, stages from now, its d], s what happens, y after a win, z after a loss, i icon, b its colour.
   back: only as a consequence of another one. rare: seldom, from world 2 on. */
const RDE = {
  cat: {
    n: "A hungry cat",
    t: "A thin cat sits in the middle of the road. It stares at your bread.",
    c: () => [
      { n: "Share your bread", i: I.heart, b: "#b83a6a", l: [["-hp", 0.15], ["later", "It may pay you back further on"]], due: ["cat2", 3], s: "It eats everything, then slips into the dark." },
      { n: "Play with it", i: I.cat, b: "#4b3a63", w: [4, [["rr", 2]], [["-hp", 0.1]]], y: "It drops a pair of dice at your feet.", z: "All claws." },
    ],
  },
  cat2: {
    back: 1,
    n: "The cat is back",
    t: "The cat you fed blocks the road again. This time it brought something.",
    c: () => [
      { n: "Take the gift", i: I.chest, b: "#b08a1a", l: [["chest", 1]], s: "It purrs like a small engine." },
      { n: "Scratch its ears", i: I.cat, b: "#4b3a63", l: [["crit", 0.06]], s: "Lucky cat. Lucky you." },
    ],
  },
  smith: {
    n: "The road smith",
    t: "She works by the light of her own sparks. Anything can be hammered better.",
    d() {
      const a = any(rdOwn(rdCanUp)),
        L = rdOwn((k) => rdQ(k) < 2),
        b = any(L),
        c = any(L.filter((k) => k != b));
      return a && { a, m: c && [b, c] };
    },
    c: ({ a, m }) => [
      { n: "Hammer a relic", i: I.sun, b: "#c4522a", fx: "forge", l: [["-pts", 1], ["up", a]], s: "She hands you something better, still glowing." },
      ...(m ? [{ n: "Melt two into one", i: I.flame, b: "#a3472a", fx: "forge", l: [["-rel", m[0]], ["-rel", m[1]], ["rel", 2]], s: "Two go in the fire. One comes out." }] : []),
    ],
  },
  pool: {
    n: "The still pool",
    t: "The water shows you with one thing more than you carry.",
    d() {
      const a = any(rdOwn(rdCanCopy));
      return a && { a };
    },
    c: ({ a }) => [
      { n: "Reach in", i: I.mirror, b: "#3569b8", l: [["-hp", 0.18], ["copy", a]], s: "The cold bites, but your hand comes out full." },
      { n: "Drink", i: I.drop, b: "#2f7fb0", l: [["-mhp", 8], ["heal", 0.3]], s: "It tastes of stars. Part of you stays behind." },
    ],
  },
  dice: {
    n: "The dice goblin",
    t: "A goblin in a fine waistcoat rattles a cup. Four or more and you win.",
    c: () => [
      { n: "Bet two points", i: I.die, b: "#8a7414", l: [["-pts", 2]], w: [4, [["pts", 4]], []], y: "He counts them out twice, hoping for a mistake.", z: "He bows. Very low, very pleased." },
      { n: "Bet your blood", i: I.heart, b: "#b01f3a", w: [4, [["chest", 1]], [["-hp", 0.2]]], y: "He slides the chest over with one toe.", z: "That sting will stay a while." },
    ],
  },
  bank: {
    n: "The moss banker",
    t: "An old toad behind a stump lends to anyone. He never forgets a face.",
    c: () => [
      { n: "Borrow four points", i: I.star, b: "#1b8f86", l: [["pts", 4], ["-later", "He comes to collect 6 later on"]], due: ["bank2", 4], s: "Your name goes into a very thick book." },
      { n: "Rob him", i: I.chest, b: "#b08a1a", w: [5, [["chest", 1]], [["-foe", [0.25, 1]]]], y: "You are gone before he finishes his croak.", z: "He croaks. The whole forest answers." },
    ],
  },
  bank2: {
    back: 1,
    n: "The banker collects",
    t: "The toad sits on the road with his thick book open at your page.",
    must: "Run for it",
    c: () => [
      { n: "Pay him back", i: I.star, b: "#1b8f86", l: [["-pts", 6]], s: "He crosses out your name. Good as new." },
      { n: "Pay in blood", i: I.heart, b: "#b01f3a", l: [["-hp", 0.3]], s: "He takes it in a tiny bottle." },
      { n: "Run for it", i: I.arrow, b: "#a8661a", l: [["-foe", [0.3, 2]]], s: "His friends are everywhere." },
    ],
  },
  egg: {
    n: "A warm egg",
    t: "It lies in the wheel track, spotted and warm. Something taps inside.",
    c: () => [
      { n: "Carry it", i: I.orbs, b: "#a8661a", l: [["-mhp", 10], ["later", "It hatches further on"]], due: ["egg2", 3], s: "It is heavier than it looks. Tap, tap." },
      { n: "Cook it", i: I.flame, b: "#c4522a", l: [["-rr", 1], ["heal", 0.2]], s: "The tapping stops. Breakfast was good." },
    ],
  },
  egg2: {
    back: 1,
    n: "The egg hatches",
    t: "Crack. A small dragon sneezes sparks on your sleeve and calls you mother.",
    c: () => [
      { n: "Keep it warm", i: I.flame, b: "#c4522a", l: [["add", 0.2]], s: "It rides on your shoulder and breathes on every spell." },
      { n: "Let it fly home", i: I.heart, b: "#b83a6a", l: [["mhp", 10], ["heal", 0.3]], s: "You feel light again. It circles once and is gone." },
    ],
  },
  teach: {
    n: "The hedge teacher",
    t: "He writes on the air with a twig. He knows a spell you do not.",
    d() {
      const C = new Set(acts().map((k) => SPELLS[k].cl)),
        L = Object.keys(SPELLS).filter((k) => !hasSp(k) && (known(k) || (SPELLS[k].tier || 0) < 3)),
        N = L.filter((k) => !C.has(SPELLS[k].cl)),
        k = any(N.length ? N : L);
      return k && { k };
    },
    c: ({ k }) => [
      { n: "Learn his spell", i: SPELLS[k].i, b: SPELLS[k].c, l: [["-hp", 0.15], ["-pts", 1], ["spell", k]], s: "You forget how to whistle, but this is better." },
      { n: "Swap notes", i: I.book, b: "#4b6079", l: [["-rr", 2], ["pts", 1]], s: "His handwriting is awful. His ideas are not." },
    ],
  },
  moth: {
    n: "The moth trader",
    t: "Her wings are full of pockets. She looks at your things before she looks at you.",
    d() {
      const a = any(rdOwn((k) => rdQ(k) < 3));
      return a && { a, q: rdQ(a) + 1 };
    },
    c: ({ a, q }) => [
      { n: "Swap", i: I.loop, b: "#7a3fa8", l: [["-rel", a], ["-rr", 1], ["rel", q]], s: "She folds it into a wing and pulls out another." },
      { n: "Buy", i: I.gem, b: "#7348b8", l: [["-ess", 45], ["chest", 1]], s: "She counts your essence by smelling it." },
    ],
  },
  scale: {
    n: "The blood scale",
    t: "A brass scale stands alone in the grass. One pan is red, one shines.",
    c: () => [
      { n: "Fill the red pan", i: I.drop, b: "#b01f3a", l: [["-mhp", 15], ["pts", 2]], s: "The shining pan rises to your hand." },
      { n: "Fill the bright pan", i: I.star, b: "#1b8f86", l: [["-pts", 2], ["mhp", 18]], s: "Your heart beats slower and harder." },
    ],
  },
  troll: {
    n: "The bridge troll",
    t: "He sleeps on the only bridge, one arm around a chest.",
    c: () => [
      { n: "Steal the chest", i: I.chest, b: "#b08a1a", w: [4, [["chest", 1]], [["-hp", 0.2]]], y: "One finger at a time. He only mumbles.", z: "He was not asleep." },
      { n: "Challenge him", i: I.skull, b: "#8c1f2e", l: [["-foe", [0.45, 1]], ["prize", 2]], s: "He whistles for his friends. They bring the chest along." },
    ],
  },
  glass: {
    n: "The broken hourglass",
    t: "It is as tall as you. The sand falls upward, slowly.",
    c: () => [
      { n: "Turn it over", i: I.glass, b: "#a8661a", l: [["-mhp", 14], ["cast", 2]], s: "The minute stretches. So do your bones." },
      { n: "Smash it", i: I.bolt, b: "#7348b8", l: [["-rr", 1], ["over", 1]], s: "All that time has to go somewhere. It goes into you." },
    ],
  },
  well: {
    n: "The wishing well",
    t: "Somebody down there is humming. A sign says: be generous.",
    d() {
      const a = any(rdOwn(rdCanUp));
      return a && { a };
    },
    c: ({ a }) => [
      { n: "Throw in essence", i: I.gem, b: "#7348b8", l: [["-ess", 25]], w: [4, [["chest", 1]], []], y: "The bucket comes up heavy.", z: "Splash. The humming goes on." },
      { n: "Throw in a relic", i: I.ring, b: "#3569b8", w: [3, [["up", a]], [["-rel", a]]], y: "Something better comes back.", z: "It does not come back." },
    ],
  },
  witch: {
    n: "The crossroads witch",
    t: "Three roads, one kettle. She needs someone to test a hex on.",
    c: () => [
      { n: "Wear the hex", i: I.eye, b: "#6a3fb0", l: [["-foe", [0.3, 2]], ["pts", 3]], s: "Your shadow now has horns. Things notice." },
      { n: "Taste the brew", i: I.drop, b: "#3f7a3a", w: [4, [["mhp", 20]], [["-mhp", 14]]], y: "Warm, down to the toes.", z: "Your ears are green for a day." },
    ],
  },
  crow: {
    n: "The scarecrow",
    t: "It points down the road. When you walk past, it points at you.",
    c: () => [
      { n: "Ask it the way", i: I.arrow, b: "#a8661a", l: [["-pts", 1], ["opts", 3]], s: "It turns its head and shows you where to look." },
      { n: "Search its pockets", i: I.gem, b: "#7348b8", w: [4, [["ess", 30]], [["-hp", 0.1]]], y: "Straw, straw, a glint.", z: "Straw, straw, teeth." },
    ],
  },
  ferry: {
    n: "The ferryman",
    t: "The river is black and quiet. He holds out a long, thin hand.",
    c: () => [
      { n: "Pay the fare", i: I.star, b: "#1b8f86", l: [["-pts", 2], ["heal", 0.45]], s: "You sleep all the way across." },
      { n: "Swim", i: I.drop, b: "#2f7fb0", l: [["-hp", 0.2], ["pts", 1], ["rr", 1]], s: "Something helpful brushed past your legs." },
    ],
  },
  shrine: {
    n: "The cracked shrine",
    t: "A small stone face, worn smooth. Somebody still leaves flowers.",
    d() {
      const a = any(rdOwn());
      return a && { a };
    },
    c: ({ a }) => [
      { n: "Leave an offering", i: I.heart, b: "#b83a6a", l: [["-rel", a], ["heal", 0.35]], s: "The stone smiles. You are sure it smiles." },
      { n: "Take what is there", i: I.chest, b: "#b08a1a", l: [["-mhp", 20], ["chest", 2]], s: "The flowers wilt as you walk away." },
    ],
  },
  piper: {
    n: "The bone piper",
    t: "A skeleton plays a jig. Your feet have already started.",
    c: () => [
      { n: "Dance", i: I.zig, b: "#c4522a", w: [5, [["pts", 3]], [["-hp", 0.08]]], y: "He throws his hat in the air, with his head in it.", z: "You wake up in a ditch with sore feet." },
      { n: "Learn the tune", i: I.zig, b: "#3569b8", l: [["-pts", 2], ["bnc", 1]], s: "Now your spells bounce to it." },
    ],
  },
  tree: {
    n: "The two fruit tree",
    t: "Red fruit on one side, black fruit on the other. No birds on either.",
    c: () => [
      { n: "Eat a red one", i: I.heart, b: "#b01f3a", l: [["-pts", 1], ["heal", 0.25]], s: "Sweet. You forget something small." },
      { n: "Eat a black one", i: I.moon, b: "#2c2a5a", w: [4, [["chest", 2]], [["-hp", 0.3]]], y: "The core is made of gold.", z: "Never again." },
    ],
  },
  snail: {
    n: "The snail race",
    t: "Two snails, one twig, a very quiet crowd. Bets close soon.",
    c: () => [
      { n: "Bet on Dash", i: I.swirl, b: "#c4522a", l: [["-pts", 1]], w: [4, [["pts", 2]], []], y: "By a whole feeler.", z: "Dash stopped for a leaf." },
      { n: "Bet on old Moss", i: I.swirl, b: "#3f7a3a", l: [["-pts", 1]], w: [5, [["pts", 3]], []], y: "Nobody saw him move. He won.", z: "Moss is still thinking about it." },
    ],
  },
  ghost: {
    n: "The lost ghost",
    t: "A small ghost sits on a milestone. It cannot read the names.",
    c: () => [
      { n: "Let it ride along", i: I.eye, b: "#8f78e8", l: [["-mhp", 8], ["crit", 0.07]], s: "It is cold, but it sees weak spots." },
      { n: "Walk it home", i: I.moon, b: "#4b5f8f", l: [["-foe", [0.25, 1]], ["ess", 20], ["pts", 1]], s: "Its street is full of things that bite." },
    ],
  },
  seed: {
    n: "The night gardener",
    t: "He plants by moonlight and swears that anything grows here.",
    c: () => [
      { n: "Plant two points", i: I.leaf, b: "#3f8a3a", l: [["-pts", 2], ["later", "4 skill points grow from them later"]], due: ["seed2", 3], s: "He pats the soil and winks." },
      { n: "Eat his soup", i: I.heart, b: "#b83a6a", l: [["-rr", 1], ["heal", 0.2]], s: "Mostly beetroot. Mostly." },
    ],
  },
  seed2: {
    back: 1,
    n: "Your tree",
    t: "Where nothing stood before, a tree hums with light. There is a label with your name.",
    c: () => [
      { n: "Pick the stars", i: I.star, b: "#1b8f86", l: [["pts", 4]], s: "They are warm and hum in your pocket." },
      { n: "Rest under it", i: I.heart, b: "#b83a6a", l: [["heal", 0.6]], s: "You dream of nothing at all. Lovely." },
    ],
  },
  cart: {
    n: "The stuck cart",
    t: "One wheel is deep in the mud. The driver has run off to look for help.",
    c: () => [
      { n: "Push it out", i: I.gear, b: "#8a7414", l: [["-hp", 0.18], ["chest", 0], ["rr", 1]], s: "The driver returns and insists on paying." },
      { n: "Help yourself", i: I.chest, b: "#b08a1a", l: [["-foe", [0.25, 2]], ["chest", 1]], s: "The driver returns and starts shouting." },
    ],
  },
  owl: {
    n: "The owl market",
    t: "An owl with tiny glasses runs a tiny shop. Fair prices, no chatting.",
    c: () => [
      { n: "Sell rerolls", i: I.star, b: "#1b8f86", l: [["-rr", 2], ["pts", 1]], s: "Stamped, signed, done." },
      { n: "Buy rerolls", i: I.die, b: "#8a7414", l: [["-pts", 1], ["rr", 3]], s: "Stamped, signed, done." },
    ],
  },
  star: {
    rare: 1,
    n: "A fallen star",
    t: "It lies in a ring of burnt grass, breathing. It is looking at you.",
    c: () => [
      { n: "Pick it up", i: I.star, b: "#e0902a", l: [["-mhp", 25], ["chest", 3]], s: "It burns. You do not let go." },
      { n: "Make a wish", i: I.heart, b: "#b83a6a", l: [["-pts", 1], ["heal", 1]], s: "It hears you. Then it goes back up." },
    ],
  },
  door: {
    rare: 1,
    n: "A door without a wall",
    t: "It stands in the middle of the road. There is light under it, and your own voice.",
    d: () => (rdOwn().reduce((a, k) => a + rel(k), 0) > 3 ? {} : null),
    c: () => [
      { n: "Step through", i: I.swirl, b: "#a04fe0", l: [["scram", 1], ["pts", 2]], s: "Same road, same you. Your pockets are all wrong." },
      { n: "Listen at the door", i: I.eye, b: "#3569b8", l: [["-rr", 2], ["opts", 4]], s: "You tell yourself what to look for." },
    ],
  },
  twin: {
    rare: 1,
    n: "Your other self",
    t: "Same hat, same robe, same frown. One of you took a different path.",
    d() {
      const L = shuffle(rdOwn(rdCanCopy)).slice(0, 3);
      return L.length > 2 ? { L } : null;
    },
    c: ({ L }) => [
      { n: "Shake hands", i: I.mirror, b: "#7a3fa8", l: [["-hp", 0.4], ["copies", L]], s: "For a moment nobody knows who let go first." },
      { n: "Duel", i: I.bolt, b: "#8c1f2e", l: [["-foe", [0.7, 1]], ["prize", 3]], s: "You both know this trick. The loser pays." },
    ],
  },
};
RDO["-later"] = { t: RDO.later.t, ok: () => 1, f() {} };
const RDWALK = { n: "Walk on", l: [], walk: 1 };

/* ---------- Choosing and showing one ---------- */
AFTER.push(() => {
  const s = run.st % 5;
  return s == 1 || (s == 2 && R() < 0.5) ? "event" : 0;
});
const rdCan = (o) => [...(o.l || []), ...(o.w?.[2] || [])].every(([k, v]) => !RDO[k].ok || RDO[k].ok(v)),
  rdChoices = (q) => RDE[q.k].c(q.d || {});
// what you meet next: a consequence that is due, seldom a rare one, else one you have not seen in this run
function rdNext() {
  const m = rdRun(),
    i = m.due.findIndex((q) => q.at <= D() && RDE[q.k]);
  if (i >= 0) {
    const q = m.due.splice(i, 1)[0];
    return { k: q.k, d: q.d };
  }
  for (const again of [0, 1]) {
    if (again) m.seen = [];
    const L = [];
    for (const k in RDE) {
      const e = RDE[k];
      if (e.back || m.seen.includes(k) || (e.rare && D() < 5)) continue;
      const q = { k, d: e.d ? e.d() : {} };
      if (q.d && rdChoices(q).some(rdCan)) L.push(q);
    }
    const rare = L.filter((q) => RDE[q.k].rare),
      rest = L.filter((q) => !RDE[q.k].rare);
    if (rare.length && (R() < 0.1 || !rest.length)) return any(rare);
    if (rest.length) return any(rest);
  }
}
const rdLine = ([k, v]) => `<span class="${k[0] == "-" ? "bad" : "good"}">${RDO[k].t(v)}</span>`,
  rdWords = (L) => L.map(([k, v]) => (k[0] == "-" && !/^-(foe|later)$/.test(k) ? "lose " : "") + RDO[k].t(v)).join(", ").toLowerCase(),
  RDODD = { 2: "5 in 6", 3: "2 in 3", 4: "1 in 2", 5: "1 in 3", 6: "1 in 6" };
// the card of one choice. at: its number among those you can pay for, or null
function rdCard(o, at, i) {
  return `<button class="card rdc ${at == null ? "off" : ""}" style="animation-delay:${i * 0.06}s" ${at == null ? 'aria-disabled="true"' : `data-c="${at}"`}>${ico({ c: o.b, i: o.i })}<b>${o.n}${o.w ? ` <em>${RDODD[o.w[0]]}</em>` : ""}${at == null ? " <u>Not enough</u>" : ""}</b><span class="deal">${(o.l || []).map(rdLine).join("")}${
    o.w
      ? `<span class="good">Roll ${o.w[0]} to 6: ${rdWords(o.w[1])}</span><span class="${o.w[2].length ? "bad" : "nil"}">Roll 1 to ${o.w[0] - 1}: ${rdWords(o.w[2]) || "nothing"}</span>`
      : ""
  }</span></button>`;
}
STEPS.event = () => {
  const m = rdRun();
  if (!m.cur || !RDE[m.cur.k]) {
    m.cur = rdNext();
    if (!m.cur) return next();
    m.seen.push(m.cur.k);
    rsOn("meet");
  }
  const q = m.cur,
    e = RDE[q.k];
  rdLog().m[q.k] = 1;
  mode = "menu";
  ui();
  // closing the game here brings you back to this very meeting
  run.todo.unshift("event");
  keep(1);
  run.todo.shift();
  const all = rdChoices(q);
  if (!e.must) all.push(RDWALK);
  const op = all.filter(rdCan);
  sfx("path");
  show(
    `<canvas class="rdsc" width="700" height="300" data-p="rd:${q.k}" aria-hidden="true"></canvas><h2>${e.n}</h2><p>${e.t}</p><p class="rdh">${Math.ceil(run.hp)} of ${maxHp()} health, ${plural(run.pts, "point")}, ${plural(run.reroll, "reroll")}</p>` +
      all.map((o, i) => (o.walk ? `<button class="alt rdw" data-c="${op.indexOf(o)}">Walk on</button>` : rdCard(o, op.includes(o) ? op.indexOf(o) : null, i))).join(""),
    "rdp",
  );
  pick(op, (o) => rdTake(q, o));
};
// pays, rolls, gives, saves, and only then shows what happened, so closing the game never undoes a roll
function rdTake(q, o) {
  const m = rdRun();
  m.cur = null;
  if (o.walk) {
    rsOn("walkon");
    keep(1);
    return next();
  }
  const gold = [],
    had = Object.fromEntries(Object.entries(run.rel).map(([k, v]) => [k, v.n])),
    does = (L) => {
      for (const [k, v] of L || []) gold.push(...(RDO[k].f(v) || []));
    };
  let die = 0;
  // the words are made first: afterwards the numbers would be different
  const said = (o.l || []).map(rdLine);
  if (o.w) {
    die = 1 + ((R() * 6) | 0);
    said.push(...o.w[die >= o.w[0] ? 1 : 2].map(rdLine));
  }
  does(o.l);
  const won = die >= (o.w?.[0] || 0);
  if (o.w) does(o.w[won ? 1 : 2]);
  if (o.due) m.due.push({ k: o.due[0], at: D() + o.due[1], d: o.due[2] || {} });
  calc();
  const got = Object.keys(run.rel).filter((k) => run.rel[k].n > (had[k] || 0));
  keep(1);
  rdShow({ pic: "rd:" + q.k + ":" + (won ? 1 : 2), h: o.n, t: o.w ? (won ? o.y : o.z) : o.s, said, die, won, got, gold, fx: o.fx });
}
// the page after a choice or a bonus stage. o: pic, h, t, said, die, won, got (relics), gold, fx
function rdShow(o) {
  mode = "menu";
  ui();
  const chest = run.todo[0] == "chest",
    got = (o.got || []).slice(0, 4);
  show(
    `<canvas class="rdsc" width="700" height="300" data-p="${o.pic}" aria-hidden="true"></canvas>${o.die ? `<div class="rdie ${o.won ? "win" : ""}" aria-label="You rolled ${o.die}">${rdPips(o.die)}</div>` : ""}<div class="rdo ${o.die ? "wait" : ""}"><h2>${o.die ? (o.won ? "You win" : "No luck") : o.h}</h2><p>${o.t}</p>${o.said.length ? `<div class="deal">${o.said.join("")}</div>` : ""}${got
      .map((k) => `<div class="fi rdr ${o.fx || ""}" style="--c:${RQ[rdQ(k)].c}">${ico(RELICS[k])}<p><b>${RELICS[k].n}</b>${rel(k) > 1 ? ", you have " + rel(k) : ""}<br>${RELICS[k].t(rv(k))}</p></div>`)
      .join("")}</div><div class="stk"><button class="go" data-c="0">${chest ? "Open the chest" : "Go on"}</button></div>`,
    "rdp rdend",
  );
  rdFlair(o);
  pick([1], () => next());
}
const rdPips = (n) => {
  const at = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }[n];
  return Array.from({ length: 9 }, (_, i) => `<i class="${at.includes(i) ? "on" : ""}"></i>`).join("");
};
function rdFlair(o) {
  const good = !o.die || o.won,
    shine_ = (c, n) => {
      if (calm) return;
      const e = $("ov").querySelector(o.got?.length ? ".rdr" : ".rdsc");
      if (!e || !e.getBoundingClientRect) return;
      const p = at(e);
      sparks(p.x, p.y, c, n, 210);
    };
  const end = () => {
    if (o.gold?.length || rsNews()) rsShow(o.gold);
    else {
      sfx(o.fx == "forge" ? "crystal" : o.snd || (good ? "equip" : "hurt"));
      if (good) shine_(o.fx == "forge" ? "#ff9a3c" : "#ffd45e", o.die || o.fx ? 26 : 12);
    }
  };
  if (o.fx == "forge") [0, 170, 340].forEach((t) => setTimeout(() => sfx("block"), t));
  if (o.die) [0, 130, 270, 430].forEach((t, i) => setTimeout(() => sfx("tap", { n: i }), t));
  const wait = calm ? 0 : o.die ? 760 : o.fx == "forge" ? 480 : 60;
  setTimeout(() => $("ov").querySelector?.(".rdend .rdo, .rdo") && end(), wait);
}

/* ---------- What lasts a few stages ---------- */
mod("foe", () => 1 + rdSum("foe"));
mod("cast", () => rdSum("cast"));
mod("opts", () => rdSum("opts"));
ON.clear.push(() => {
  const m = run.rd;
  if (!m) return;
  for (const q of m.fx) if (--q.n < 1 && q.k == "prize") run.chests.push(q.v);
  // the chest of this stage is chosen after this, so an extra relic to choose from still counts for it
  m.fx = m.fx.filter((q) => q.n > 0 || (q.k == "opts" && q.n == 0));
});
ON.stage.push(() => {
  if (run.rd) run.rd.fx = run.rd.fx.filter((q) => q.n > 0);
});
// a reminder over the path choice
function rdNote() {
  const f = run.rd?.fx || [],
    w = f.filter((q) => q.n > 0).map((q) => (q.k == "foe" ? `Enemies +${Math.round(q.v * 100)}% health (${plural(q.n, "stage")})` : q.k == "prize" ? RQ[q.v].n + " chest waiting" : q.k == "cast" ? `+1 cast (${plural(q.n, "stage")})` : ""));
  return w.some(Boolean) ? `<p class="rdn">${w.filter(Boolean).join(". ")}.</p>` : "";
}

/* ---------- Bonus stages ----------
   A path card that puts a short stage with its own goal in front of the next one. While it lasts run.bs is set:
   {k, c: how far you are, a: what the goal needs}. n name, t goal, need, casts, shots (the most you fire), win prize, lose price,
   o the board (pieces as in data.js), x() extra pieces in pixels, wave() puts the targets out before each cast,
   turn() moves them after it, w what counts as progress */
FOES.rd_gob = { hp: 15, r: 14, d: 0, c: 1, col: "#7fc25a" };
FOES.rd_lamp = { hp: 1e-6, r: 16, d: 0, c: 1, col: "#ffb35c" };
FOES.rd_bell = { hp: 1e-6, r: 17, d: 0, c: 1, col: "#ffd45e" };
FOES.rd_owl = { hp: 1e-6, r: 18, d: 0, c: 1, col: "#c9a4ff" };
FOES.rd_giant = { hp: 360, r: 40, d: 0, c: 1, col: "#8d9bb8" };
// a free spot between two heights (0 far, 1 near), away from pieces and other targets
function rdSpot(y0, y1, r, gap = 8) {
  let x = 195,
    y = Y((y0 + y1) / 2);
  for (let i = 0; i < 90; i++) {
    x = rr(26, 364);
    y = Y(rr(y0, y1));
    if (!blocked(x, y, r + 2) && !run.foes.some((f) => hyp(f.tx - x, f.ty - y) < f.r + r + (i < 60 ? gap : 0))) break;
  }
  return [x, y];
}
function rdFoe(k, x, y, o = {}) {
  const f = mk(k, { n: 9, x, y });
  f.nb = 1; // no number: it never attacks
  f.tx = cl(x, f.r + 4, W - f.r - 4);
  f.ty = y;
  f.x = f.tx;
  f.y = f.ty;
  return Object.assign(f, o);
}
const RDS = {
  den: {
    n: "Goblin den",
    t: "Goblins with full pockets, everywhere. Catch 10 of 14.",
    need: 10,
    casts: 2,
    win: [["chest", 1]],
    i: I.gem,
    c: "#3f7a3a",
    o: [
      { t: "bump", x: 75, y: 0.34, r: 19 },
      { t: "bump", x: 315, y: 0.34, r: 19 },
      { t: "wall", x: 195, y: 0.2, a: 0, l: 84, slide: 90, v: 1.1 },
      { t: "wall", x: 195, y: 0.58, a: 0, l: 84, slide: -90, v: 0.9 },
      { t: "portal", x: 55, y: 0.68, x2: 335, y2: 0.12, c: 1 },
    ],
    wave() {
      if (!run.r) for (let i = 0; i < 14; i++) rdFoe("rd_gob", ...rdSpot(0.11, 0.74, 14));
    },
    // they scatter
    turn() {
      for (const f of foes) [f.tx, f.ty] = rdSpot(0.11, 0.74, 14);
    },
    w: (e) => e.k == "rd_gob",
    of: "goblins",
  },
  lamps: {
    n: "Lantern night",
    t: "One cast, one shot. A touch pops a lantern: pop 11 of 14.",
    need: 11,
    casts: 1,
    shots: 1,
    win: [["pts", 3]],
    i: I.sun,
    c: "#c4522a",
    o: [
      { t: "flip", x: 20, y: 0.76, a: 0.36, l: 96 },
      { t: "flip", x: 370, y: 0.76, a: 2.78, l: 96 },
      { t: "gate", x: 195, y: 0.55, l: 78, slide: 80, v: 1 },
      { t: "bump", x: 195, y: 0.3, r: 18 },
    ],
    wave() {
      if (!run.r) for (let i = 0; i < 14; i++) rdFoe("rd_lamp", ...rdSpot(0.12, 0.74, 16), { w: i % 5 });
    },
    // they drift up on the warm air
    turn() {
      for (const f of foes) {
        const x = f.tx + rr(-46, 46),
          y = f.ty - rr(10, 40);
        if (!blocked(x, y, f.r) && y > FT + 58) ((f.tx = x), (f.ty = y));
      }
    },
    w: (e) => e.k == "rd_lamp",
    of: "lanterns",
  },
  bombs: {
    n: "Powder cellar",
    t: "You only have one shot. One bomb sets off the next: blow up 9 of 10.",
    need: 9,
    casts: 1,
    shots: 1,
    win: [["ess", 30], ["rr", 2]],
    i: I.bomb,
    c: "#a3472a",
    o: [
      { t: "keg", x: 90, y: 0.24, r: 15 },
      { t: "keg", x: 300, y: 0.24, r: 15 },
      { t: "keg", x: 195, y: 0.42, r: 15 },
      { t: "wall", x: 90, y: 0.62, a: 0.5, l: 84 },
      { t: "wall", x: 300, y: 0.62, a: -0.5, l: 84 },
    ],
    wave() {
      if (!run.r) for (let i = 0; i < 10; i++) rdFoe("boomer", ...rdSpot(0.11, 0.74, 15, 50), { hp: 1e-9, mx: 1e-9 });
    },
    w: (e) => e.k == "boomer",
    of: "bombs",
  },
  giant: {
    n: "The stone giant",
    t: "One huge giant, 3 casts. Break him before he reaches you.",
    need: 1,
    casts: 3,
    win: [["chest", 2]],
    lose: [["-hp", 0.15]],
    i: I.skull,
    c: "#5a6078",
    o: [
      { t: "rune", x: 95, y: 0.62 },
      { t: "rune", x: 295, y: 0.62 },
      { t: "bump", x: 45, y: 0.36, r: 18 },
      { t: "bump", x: 345, y: 0.36, r: 18 },
    ],
    wave() {
      if (!run.r) rdFoe("rd_giant", 195, Y(0.13), { n: 3, nb: 0 });
    },
    turn() {
      for (const f of foes) {
        if (f.frz) continue;
        f.n--;
        f.tx = 195;
        f.ty = Y(0.13 + 0.28 * (3 - Math.min(3, f.n)));
        shake = Math.max(shake, 7);
        sfx("doom", { v: 0.6 });
      }
    },
    w: (e) => e.k == "rd_giant",
    of: "giant",
  },
  maze: {
    n: "Portal maze",
    t: "Only a portal leads into the cage. One shot, 3 tries.",
    need: 1,
    casts: 3,
    shots: 1,
    win: [["heal", 0.4], ["pts", 1]],
    i: I.swirl,
    c: "#7a3fa8",
    o: [
      { t: "wall", x: 60, y: 0.72, a: 0.3, l: 90 },
      { t: "wall", x: 195, y: 0.66, a: 0, l: 84, slide: 70, v: 1 },
    ],
    x() {
      const w = (x, y, a, l) => ({ t: "wall", x, y, a, l }),
        p = (x, y, x2, y2, c, orb = 0) => ({ t: "portal", x, y, x2, y2, c, orb, v: 0.9 }),
        t = FT,
        m = any([-1, 1]), // either way round
        X = (x) => 195 + m * (x - 195);
      return [
        // the cage
        w(105, t + 74, Math.PI / 2, 140),
        w(285, t + 74, Math.PI / 2, 140),
        w(195, t + 150, 0, 180),
        // the way in hides behind a ledge; the other pair only leads around
        w(X(322), Y(0.68), 0, 96),
        p(X(330), Y(0.54), X(150), t + 104, 1, 0),
        p(X(60), Y(0.5), X(52), t + 72, 0, 18),
      ];
    },
    wave() {
      if (!run.r) rdFoe("rd_owl", 195, FT + 46);
    },
    w: (e) => e.k == "rd_owl",
    of: "owl",
  },
  bells: {
    n: "Seven bells",
    t: "One shot, 2 tries. Ring 6 of the 7 bells in one cast.",
    need: 6,
    casts: 2,
    shots: 1,
    win: [["pts", 1], ["rr", 3]],
    i: I.ring,
    c: "#8a7414",
    o: [
      { t: "wall", x: 195, y: 0.5, a: 0, l: 84, spin: 0.7 },
      { t: "bump", x: 60, y: 0.6, r: 18 },
      { t: "bump", x: 330, y: 0.6, r: 18 },
      { t: "gate", x: 195, y: 0.72, l: 84, slide: 50, v: 1 },
    ],
    // they hang still again before every try
    wave() {
      run.bs.c = 0;
      run.foes = foes = [];
      for (const [x, y] of [[70, 0.14], [195, 0.08], [320, 0.14], [112, 0.38], [278, 0.38], [28, 0.42], [362, 0.42]]) rdFoe("rd_bell", x, Y(y));
    },
    w: (e) => e.k == "rd_bell",
    of: "bells",
  },
  vault: {
    n: "The old vault",
    t: () => `Nobody has the key. Hit it ${rdNeed("vault")} times in 2 casts and it opens.`,
    need: () => 10 + 3 * run.w, // spells multiply as a run goes on
    casts: 2,
    win: [["pts", 2]],
    plus: "The chest inside",
    i: I.lock,
    c: "#8a4f14",
    o: [
      { t: "bump", x: 75, y: 0.2, r: 18 },
      { t: "bump", x: 315, y: 0.2, r: 18 },
      { t: "flip", x: 20, y: 0.7, a: 0.36, l: 96 },
      { t: "flip", x: 370, y: 0.7, a: 2.78, l: 96 },
    ],
    x: () => [{ t: "vault", x: 195, y: Y(0.32), r: 25, need: rdNeed("vault"), max: rdNeed("vault") }],
    wave() {},
    turn() {},
    w: () => 0,
    of: "hits",
  },
};
const rdVal = (v) => (typeof v == "function" ? v() : v),
  rdNeed = (k) => rdVal(RDS[k].need),
  rdStage = () => ({ len: 1, wind: 0, bonus: 1, ...RDS[run.bs.k], t: rdVal(RDS[run.bs.k].t) }),
  rdDone = () => {
    const v = run.bs.k == "vault" && objs.find((o) => o.t == "vault");
    if (run.bs.k == "vault") run.bs.c = rdNeed("vault") - (!v || v.gone ? 0 : v.need);
    return run.bs.c >= rdNeed(run.bs.k);
  };
// from world 2 on, one of the three paths is now and then a bonus stage
function rdOffer(op) {
  if (!(run.inf ? run.st >= 5 : run.w || run.loop) || R() > 0.34) return;
  const m = rdRun();
  let L = Object.keys(RDS).filter((k) => !m.sp.includes(k));
  if (!L.length) ((m.sp = []), (L = Object.keys(RDS)));
  // tw and pz keep everything that reads a path happy; they are never used
  op[(R() * op.length) | 0] = { tw: "gates", pz: "pts", sp: any(L) };
}
const rdGain = (z) => z.win.map(([k, v]) => RDO[k].t(v)).join(", ") + (z.plus ? ", " + z.plus.toLowerCase() : ""),
  rdLoss = (z) => (z.lose ? "If you fail: lose " + z.lose.map(([k, v]) => RDO[k].t(v)).join(", ") + "." : "If you fail, you lose nothing."),
  rdPath = (o, i) => {
    const z = RDS[o.sp];
    return `<button class="card path rdb" style="animation-delay:${i * 0.06}s" data-c="${i}">${ico(z)}<b>${z.n} <em>Bonus</em></b><small>${rdVal(z.t)} ${rdLoss(z)} Then the next stage, with no twist.</small><span class="pz">${ico({ c: "#b08a1a", i: I.star })}<span><small>Win</small>${rdGain(z)}</span></span></button>`;
  };
function rdEnter(k, then) {
  const z = RDS[k];
  rdRun().sp.push(k);
  rdLog().s[k] ??= 0; // 0 seen, 1 won
  run.bs = { k, c: 0, then };
  run.path = null;
  run.todo = [];
  run.foes = foes = [];
  things = [];
  run.r = run.len = 0;
  run.cst = z.casts;
  loadStage();
  run.len = LEN;
  objs = objs.filter((o) => o.t != "vault");
  for (const q of z.x?.() || []) objs.push({ x0: q.x, y0: q.y, x20: q.x2, y20: q.y2, ...q });
  objs.forEach((q, i) => ((q.id = i), feet(q)));
  banner = { a: "Bonus stage", b: z.n, l: 2.4 };
  sfx("ready", { at: 0.2 });
  spawnWave();
  startRound(1);
}
// some goals allow only a few shots, so they are about aim and not about how strong you are
function rdShots(L) {
  const n = RDS[run.bs.k].shots;
  if (!n) return L;
  const fly = L.filter((q) => !SPELLS[q.k].launch && !q.mir);
  return (fly.length ? fly : L).slice(0, n);
}
const rdWave = () => RDS[run.bs.k].wave();
ON.kill.push((e) => {
  if (!run.bs) return;
  cs.drops = 99; // the prize is the loot here
  const z = RDS[run.bs.k];
  if (!z.w(e)) return;
  run.bs.c++;
  if (run.bs.c == rdNeed(run.bs.k)) rdYes();
});
function rdYes() {
  if (run.bs.y) return;
  run.bs.y = 1;
  fxTitle("Done!", RDS[run.bs.k].n, "#ffd45e", 1.2);
  sfx("combo", { n: 5 });
}
// after a cast: no attacks here, the targets only move
function rdMarch() {
  mode = "march";
  mt = 0;
  const z = RDS[run.bs.k];
  foes = run.foes = foes.filter((e) => !e.dead);
  if (!rdDone()) z.turn?.();
  for (const f of foes) f.frz = 0;
  eachSpell("march");
  walkThings();
  foes = run.foes = foes.filter((e) => !e.dead);
  ui();
}
function rdRound() {
  run.r++;
  run.pts += PTS.cast;
  addXp(Math.min(40, 3 + (run.kills - (run.k0 || 0)) * 0.6));
  run.k0 = run.kills;
  const won = rdDone();
  if (won || run.r >= casts()) return rdFinish(won);
  spawnWave();
  startRound();
}
function rdFinish(won) {
  const k = run.bs.k,
    z = RDS[k],
    L = (won ? z.win : z.lose) || [],
    said = L.map(rdLine),
    c = run.bs.c,
    then = run.bs.then;
  run.bs = null;
  run.foes = foes = [];
  things = [];
  run.r = run.len = run.cst = 0;
  run.todo = then || ["on"];
  rsOn("bonus", won, k);
  if (run.chests.length) run.todo.unshift("chest");
  for (const [k, v] of L) RDO[k].f(v);
  if (won) rdLog().s[k] = 1;
  keep(1);
  rdShow({
    pic: "rds:" + k + ":" + (won ? 1 : 2),
    h: won ? "Goal reached" : "Not this time",
    t: won ? "Well cast. The road goes on." : rdNeed(k) > 1 ? `${c} of ${rdNeed(k)} ${z.of}. ${z.lose ? "" : "Nothing lost."}` : z.lose ? "He steps over you and walks off." : "It hoots after you. Nothing lost.",
    said,
    won,
    snd: won ? "stage_clear" : "no",
  });
}

/* ---------- The logbook ---------- */
const RDM = [
    [5, 20],
    [12, 30],
    [20, 50],
    [28, 60],
    [Object.keys(RDE).length + Object.keys(RDS).length, 100],
  ], // [how many found, essence once]
  rdFound = () => Object.keys(rdLog().m).filter((k) => RDE[k]).length + Object.keys(rdLog().s).filter((k) => RDS[k]).length,
  rdDue = () => RDM.slice(rdLog().c).filter(([n]) => rdFound() >= n);
function rdPage() {
  const l = rdLog(),
    n = rdFound(),
    due = rdDue(),
    nx = RDM[l.c],
    pic = (id, name, ok, sub = "") =>
      `<div class="${ok ? "" : "un"}">${ok ? `<canvas width="350" height="150" data-p="${id}" aria-hidden="true"></canvas>` : "<i>?</i>"}<b>${ok ? name : "Not met yet"}</b>${sub ? `<small>${sub}</small>` : ""}</div>`,
    em = Object.keys(RDE),
    es = Object.keys(RDS);
  show(
    `${mHead("Ranks", ess(S.e))}${rankSeg("road")}${
      due.length
        ? `<button class="go" data-rd>Claim ${due.reduce((a, q) => a + q[1], 0)} essence</button>`
        : nx
          ? `<div class="hero rdq">${ico({ c: "#7348b8", i: I.gem })}<p><small>Find ${nx[0]}</small><b>${nx[1]} essence</b></p><div class="bar big"><i style="transform:scaleX(${cl(n / nx[0], 0, 1)})"></i><span>${n} of ${nx[0]}</span></div></div>`
          : `<p class="lead">You know this road by heart.</p>`
    }<h3>Meetings <span>${em.filter((k) => l.m[k]).length} of ${em.length}</span></h3><div class="rdl">${em.map((k) => pic("rd:" + k, RDE[k].n, l.m[k], l.m[k] ? "" : RDE[k].rare ? "Rare" : RDE[k].back ? "Comes back to you" : "")).join("")}</div><h3>Bonus stages <span>${es.filter((k) => l.s[k] != null).length} of ${es.length}</span></h3><div class="rdl">${es.map((k) => pic("rds:" + k, RDS[k].n, l.s[k] != null, l.s[k] ? "Won" : l.s[k] != null ? "Not won yet" : "World 2 and up")).join("")}</div><p class="lead">You meet people on the road after the second stage of every world, and sometimes after the third.</p>`,
    "tight sk",
  );
  $("ov").onclick = (e) => {
    const k = e.target.closest("[data-go]")?.dataset.go;
    if (k == "ranks") ranks();
    else if (k == "feats") feats();
    else if (e.target.closest("[data-rd]") && due.length) {
      l.c += due.length;
      S.e += due.reduce((a, q) => a + q[1], 0);
      save();
      sfx("rank");
      rdPage();
      badges();
    }
  };
}
