/* Hexbound: 50 relics that change what happens around a cast: chests, prices, paths, meetings, stages, bosses, health.
   Loaded right after relicsets.js, before game.js: only definitions here. Every key starts with z_rb.

   rbRelic("bell", { n, i, c, rq, tg, t(), aw, on, need, take, syn }) adds relic z_rbbell. Only the number of copies counts,
     so o.n is that number (gold counts as one more). on: the events of relicsets.js, and these from the places named here:
     chest(q) a chest is about to be shown, offer(op, q) its cards were rolled, took(o) a card was taken, got(k, q) any relic was gained,
     meet() before a meeting, walkon() you walked past one, bought(o, c) an upgrade was paid, refund(p) all points came back,
     bonus(won, k) a bonus stage is over
   Rules other files ask for: moda("open") better chests, moda("chest") better chest after a stage,
     moda("prizes") extra payouts of a path, moda("prizeq") better chests from paths, moda("paths") more paths,
     moda("debt") points you can owe, moda("plates") plates instead of health
   rbAsk("crown") queues a question. It comes between stages, after the chests. RBQ.crown describes it.
   What they remember is run.rb (saved with the run) and S.rb (kept between runs). */
const RBI = {
  bell: "M29 7a4 4 0 0 1 3 7q12 3 12 18l5 9H9l5-9q0-15 12-18a4 4 0 0 1 3-7M23 44h12a6 6 0 0 1-12 0",
  plate: "M29 9a20 20 0 1 0 1 0zm0 7a13 13 0 1 1-1 0zM22 27l5 5 9-10 3 3-12 14-8-9z",
  dog: "M10 14l10 4h12l10-8 3 12 7 5-3 7H38l-3 16h-7V40H17v10h-7V30zM39 21a2 2 0 1 0 1 0z",
  tip: "M16 6h26v6H16zM18 15h22l3 8v23q0 6-6 6H21q-6 0-6-6V23zm11 8-3 7-7 1 5 5-1 7 6-4 6 4-1-7 5-5-7-1z",
  lunch: "M8 26h42l-5 25H13zM12 23Q14 6 29 6t17 17h-5Q39 11 29 11T17 23zM17 32v4h5v-4zm9 0v4h5v-4zm9 0v4h5v-4zM19 41v4h5v-4zm8 0v4h5v-4zm8 0v4h4v-4z",
  slip: "M12 5h34v48l-6-5-5 5-6-5-6 5-5-5-6 5zM18 13v4h22v-4zm0 8v4h22v-4zm14 7-9 7 9 7v-5h8v-4h-8z",
  bait: "M27 4h4v20h-4zM31 24q12 4 12 15a14 14 0 0 1-28 0h5a9 9 0 0 0 18 0q0-7-9-10h-2v-5zM15 39l-5-8 13 4zM21 9h16v4H21z",
  guild: "M7 13h44v32H7zm5 5v22h15V18zm6 4a4 4 0 1 1-1 0zm-4 15q0-8 5-8t6 8zM31 20h15v4H31zm0 7h15v4H31zm0 7h9v4h-9z",
  pawn: "M27 5h4v9h13v4H14v-4h13zM16 20a8 8 0 1 0 1 0zm25 0a8 8 0 1 0 1 0zM29 34a9 9 0 1 0 1 0z",
  luggage: "M21 8h16v8h13v33H8V16h13zm5 4v4h6v-4zM13 21v23h4V21zm28 0v23h4V21zM24 26v4h10v-4zm0 9v4h10v-4z",
  save: "M12 10h34v34H12zm6 6v22h22V16zM29 20a7 7 0 1 1-1 0zm-1 4v3h-3v2h3v3h3v-3h3v-2h-3v-3zM15 46h7v6h-7zm21 0h7v6h-7z",
  sign: "M27 5h5v48h-5zM8 10h30l6 5-6 5H8zM50 23H20l-6 5 6 5h30zM12 36h22l5 5-5 5H12z",
  parrot: "M22 6q16 0 17 16l6 6-7 1q-1 14-10 17l-2 8h-5l2-9q-9-4-9-18 0-20 8-21m5 9a3 3 0 1 0 1 0zM18 25q0 11 7 14 5-6 2-13z",
  cocoon: "M27 3h4v8q12 7 12 21T29 53Q15 46 15 32t12-21zM20 24l18 6v-4l-17-6zm-1 9 20 7v-4l-20-7zm3 9 14 5 2-3-17-6z",
  ink: "M38 4q12 8 3 21L28 38l-6-6zM19 34l6 6-9 5zM8 44q20 0 42 2v7H8zM36 13 25 29l2 1 12-15z",
  blind: "M4 22q25-9 50 0v13q-25-9-50 0zM45 34l9 4-3 12-6-7-4 6-3-14zM14 25l3 6 3-7zm20-1 3 7 3-6z",
  list: "M13 5h32v48H13zM18 12v5h5v-5zm8 1v3h14v-3zm-8 9v5h5v-5zm8 1v3h14v-3zm-8 9v5h5v-5zm8 1v3h14v-3zm-8 9v5h5v-5zm8 1v3h9v-3z",
  doll: "M29 4q10 0 10 11 9 7 9 22 0 13-9 16H19Q10 50 10 37q0-15 9-22Q19 4 29 4m-5 10a5 5 0 1 0 10 0 5 5 0 0 0-10 0m5 13q-7 0-7 9v11h14V36q0-9-7-9m0 4a3 3 0 1 1-1 0z",
  whet: "M6 36l36-20 10 6v10L16 52 6 46zM12 39v5l5 3V42zM30 4l4 2-6 9-4-2zm12 0 4 2-5 7-3-2zM19 9l3 1-4 8-3-2z",
  spring: "M12 47h34v6H12zM14 5h30v6H14zM16 13l28 7v4L20 19l-4-2zm28 9v5l-28 7v-5zM16 31l28 7v5l-28-7z",
  cellar: "M6 24Q6 8 29 8t23 16v28H6zm7 5v9h9v-9zm12 0v9h9v-9zm12 0v9h9v-9zM13 41v8h9v-8zm12 0v8h9v-8zm12 0v8h9v-8z",
  carbon: "M8 5h26v8H15v29H8zM19 17h31v36H19zm5 7v4h21v-4zm0 8v4h21v-4zm0 8v4h13v-4z",
  tab: "M10 6h30q8 0 8 8v5H38v30q0 4-4 4H14q-6 0-6-6V6zm7 8v4h15v-4zm0 9v4h15v-4zm3 10v4h12v-4z",
  map: "M6 13l14-6v36L6 50zm17-6 13 6v13l-5 3 5 4v16l-13-6zM39 13l5-2-1 9 4 4-3 6 3 7-2 6-6 5V36l4-5-4-6z",
  flag_: "M6 12h22v18H6zm26-2 20 4-3 18-20-4zM6 34h12v14H6zm17 0h28v14H34l-3-5 4-4-6-2zM22 38l5 4-3 6h-2z",
  crown: "M8 25l8 6 5-13 8 11 8-11 5 13 8-6-4 20H12zM12 47h34v5H12zM29 4l3 6-3 5-3-5zM13 11l2 4-2 4-2-4zm32 0 2 4-2 4-2-4z",
  scars: "M29 5l19 7q0 27-19 41Q10 39 10 12zM18 17l19 21 3-3-19-21zM34 13 17 34l3 3 17-21z",
  under: "M12 53V22Q12 6 29 6t17 16v31zm8-29v5h6v13h6V29h6v-5h-6v-7h-6v7zM5 53h48v2H5z",
  museum: "M29 5l23 13v5H6v-5zM10 26h7v18h-7zm11 0h7v18h-7zm10 0h7v18h-7zm10 0h7v18h-7zM5 47h48v6H5z",
  mimic: "M8 24Q8 9 22 9h14q14 0 14 15zM8 27l6 7 6-7 6 7 6-7 6 7 6-7 6 7v17H8zM20 14a4 4 0 1 0 1 0zm17 0a4 4 0 1 0 1 0zM24 41q12-3 15 8l-5 5q-1-8-10-8z",
  market: "M5 20 11 8h36l6 12q-4 7-8 0-4 7-8 0-4 7-8 0-4 7-8 0-4 7-8 0-4 7-8 0M10 29h38v23H10zm6 5v10h11V34zm17 0v18h9V34z",
  flap: "M12 5h34v48H12zM19 28v18h20V28zM20 11v4h18v-4zM24 37l1-5 3 3h3l3-3 1 5q0 6-5 6t-6-6",
  gaunt: "M16 27V11h6v13h2V7h6v17h2V8h6v17h2V13h6v20q0 10-7 14v7H20v-7Q8 40 6 28l5-3 5 8zM20 38v3h16v-3z",
  night: "M35 5a19 19 0 1 0 14 29A17 17 0 0 1 35 5M8 47h42v5H8zM42 9l2 5 5 1-4 3 1 6-4-3-5 3 2-6-4-3 5-1z",
  friend: "M20 9a8 8 0 1 0 1 0zM38 13a7 7 0 1 0 1 0zM8 48q0-20 12-20 8 0 11 8 3-7 8-7 11 0 11 19zM17 45h23v-4l8 6-8 6v-4H17z",
  thorny: "M25 53Q14 40 28 29 40 20 30 5h7q11 17-3 28-9 8 0 20zM22 34l-13-3 10-4zM36 24l14-1-9 7zM28 13 15 9l10-4zM35 46l13-1-9-6z",
  press: "M8 6h42v9H34v8h11v8H13v-8h11v-8H8zM11 34h36v5H11zM6 43h46v10H6zM27 15h4v8h-4z",
  hands: "M14 10l5-3 3 14 3 1V9l5-3 1 17-1 17q-3 11-13 11Q7 50 6 33l4-2 6 6zM44 10l-5-3-3 14v18q2 12 8 12 9-1 9-18l-4-2-5 6z",
  roads: "M27 54V38L10 16l-5 4 3-15 14 5-5 3 14 18 14-18-5-3 13-5 3 15-5-4-17 22v16zM12 36h5v5h-5zm-3 9h5v5H9zm32-9h5v5h-5zm3 9h5v5h-5z",
  twins: "M5 6h22v5h-2q0 11-7 17 7 6 7 17h2v6H5v-6h2q0-11 7-17-7-6-7-17H5zm26 0h22v5h-2q0 11-7 17 7 6 7 17h2v6H31v-6h2q0-11 7-17-7-6-7-17h-2zM12 14q1 6 4 9 3-3 4-9zm26 0q1 6 4 9 3-3 4-9z",
  armour: "M18 6q11 7 22 0l11 9-7 12-2-2v24q-13 8-26 0V25l-2 2-7-12zM27 17v30h4V17zM17 32h8v3h-8zm16 0h8v3h-8z",
  dragon: "M8 14Q22 2 34 13l14-4-7 9 11 9-15 1-6-4-6 5q17 3 17 24H14q14-9 2-17-10-6-8-22m16 2a3 3 0 1 0 1 0z",
  will: "M12 6h28q8 0 8 8h-8v30q0 8-8 8H12q-8 0-8-8h8zM18 14v4h16v-4zm0 7v4h16v-4zm0 7v4h9v-4zM39 34q9 0 9 9l5 9-9-3q-8-3-5-15",
  page: "M6 12q12-4 22 3v37q-10-7-22-4zm26 3q9-6 20-3v36q-11-3-20 4zM36 22l11-6v14l-4-4q-5 2-5 9-6-6 2-11z",
  red: "M12 4h34v35H33a8 8 0 0 0-8 0H12zm6 7v4h22v-4zm0 7v4h22v-4zm0 7v4h13v-4zM29 40a7 7 0 1 1-1 0zM24 51l-3 6 8-3 8 3-4-6z",
  eye: "M29 15q17 0 25 16-8 16-25 16T4 31q8-16 25-16m0 6a10 10 0 1 0 1 0zm0 5a5 5 0 1 1-1 0zM27 3h4v8h-4zM9 9l3-3 6 7-3 3zm37-3 3 3-6 7-3-3z",
  bowl: "M5 28h48q-1 17-15 21v4H20v-4Q6 45 5 28m13-5q-5-6 0-11 4-4 0-9 9 5 5 11-4 4 0 9zm13 0q-5-6 0-11 4-4 0-9 9 5 5 11-4 4 0 9z",
  lamp: "M4 24q12 0 14 5 2-6 11-6t12 6q5-9 13-8-1 10-14 17-3 4-8 5l5 8H21l5-8Q9 42 4 24M26 15a4 4 0 1 1 6 4v3h-5v-4zM46 28q2 3-3 7z",
  death: "M29 4Q46 6 47 28l3 25H8l3-25Q12 6 29 4m0 9Q19 14 19 26q0 9 5 13h10q5-4 5-13 0-12-10-13m-6 12a3 4 0 1 1 1 0zm11 0a3 4 0 1 1 1 0zM26 34h7v3h-7z",
  double: "M20 6a15 15 0 1 0 1 0zm0 5q4 2 3 5t-7 4q-3-6 4-9M39 22a15 15 0 1 1-11 25q13-1 14-17zM10 40h11v4H10zm4 6h11v4H14z",
};

/* ---------- Helpers ---------- */
const rbS = () => (run.rb ??= {}),
  rbN = (k) => (rel("z_rb" + k) ? flat("z_rb" + k) : 0),
  rbUp = (k) => awake("z_rb" + k),
  rbOwnWorld = () => (run.inf || run.trl ? (run.st / 5) | 0 : run.loop * WORLDS.length + run.w), // worlds so far, for things that work once in each
  rbAsk = (k, d) => (rbS().q ??= []).push([k, d]),
  rbNow = (x) => `${P(x)} of your best hit${run ? ` (now ${fmt(Math.max(1, best() * x))})` : ""}`,
  rbQ = (k, q) => RELICS[k].rq ?? Math.max(q, RELICS[k].mq || 0),
  RBKEYS = [];
function rbRelic(k, o) {
  RBKEYS.push("z_rb" + k);
  if (o.aw) o.aw = { tg: o.aw[0], n: o.aw[1], t: typeof o.aw[2] == "string" ? () => o.aw_ : o.aw[2], s: o.aw[2] };
  if (o.aw && typeof o.aw.s == "string") o.aw_ = o.aw.s;
  delete o.aw?.s;
  rsRelic("rb" + k, { i: RBI[k], flat: 1, mq: o.rq, top: o.rq > 3 ? 1 : 0, cap: 3, ...o });
}
// a relic that was given and not picked: shown big, one at a time
const rbShow = (h, ks, p) =>
  ks.length &&
  proud(() => ({
    few: ks.length > 1,
    pics: ks.slice(0, 6).map((k) => RELICS[k]),
    h,
    b: ks.map((k) => RELICS[k].n).slice(0, 3).join(", ") + (ks.length > 3 ? " and more" : ""),
    p: p || (ks.length > 1 ? "All of them are yours." : RELICS[ks[0]].t((run && rv(ks[0])) || 1) + "."),
    len: 2.2,
  }));
// gives a random relic of at least this rarity. Relics that hand out relics share a limit for each stage
function rbGive(q, h, k) {
  const s = rbS();
  if (s.gd !== D()) ((s.gd = D()), (s.gn = 0));
  if (s.gn >= 3) return;
  const [z, r] = k ? [k, q] : rollRelic(q);
  if (RELICS[z].cap && rel(z) >= RELICS[z].cap) return;
  s.gn++;
  gain(z, r);
  rbShow(h, [z]);
  return z;
}
const rbNote = (k, a, b) => run.found.push({ kind: RELICS["z_rb" + k].n, c: RELICS["z_rb" + k].c, i: RELICS["z_rb" + k].i, a, b, n: 1 });
const rbStages = (n) => (n < 1 ? "after this stage" : "in " + plural(n, "stage"));

/* ---------- The relics ---------- */
{
  const Z = rbRelic;
  /* rare */
  Z("bell", {
    n: "Shop bell", c: "#b08a1a", rq: 1, tg: "hoard",
    t: () => "The first reroll of every chest is free. Copies make one more free",
    on: { chest: (o) => void (rbS().free = o.n) },
  });
  Z("plate", {
    n: "Clean plate", c: "#4a9cc4", rq: 1, tg: "spring",
    t: () => "Clear a stage without losing health to an enemy and its chests show 1 more relic. Copies add 1",
    syn: () => (run.hp >= maxHp() ? "You are unhurt right now" : ""),
    on: {
      take: () => void (rbS().dirty = D()),
      clear: () => void (rbS().clean = rbS().dirty === D() ? 0 : 1),
      cast: () => void (rbS().clean = 0),
    },
  });
  Z("dog", {
    n: "Guide dog", c: "#8a5a2c", rq: 1, tg: "door", cap: 1,
    t: () => "One of your paths is always easy, and one is always brutal",
  });
  Z("tip", {
    n: "Tip jar", c: "#1b8f86", rq: 1, tg: "hoard",
    t: () => "Walk on from a meeting without choosing anything: 2 rerolls and 10% health. Copies add 1 reroll",
    on: {
      walkon(o) {
        run.reroll += 1 + o.n;
        heal(maxHp() * 0.1);
        rbNote("tip", "+" + plural(1 + o.n, "reroll"), "For minding your own business.");
      },
    },
  });
  Z("lunch", {
    n: "Picnic basket", c: "#a3472a", rq: 1, tg: "blood", cap: 2,
    t: () => "Heal 12% before every meeting on the road. Copies add 12%",
    on: { meet: (o) => heal(maxHp() * 0.12 * o.n) },
  });
  Z("slip", {
    n: "Return slip", c: "#6b6455", rq: 1, tg: "clock", cap: 2,
    t: () => "Once in every world, Refund all in Skills gives back 2 points more than you spent. Copies add 1",
    syn: () => (rbN("slip") && rbS().slip === rbOwnWorld() ? "Used in this world" : ""),
    on: {
      refund(o, p) {
        if (p < 6 || rbS().slip === rbOwnWorld()) return;
        rbS().slip = rbOwnWorld();
        run.pts += 1 + o.n;
        sfx("rank");
      },
    },
  });
  /* epic */
  Z("bait", {
    n: "Thief bait", c: "#5a6078", rq: 2, tg: "grave", cap: 2,
    t: () => "A thief with a chest visits every other stage and runs off after 3 casts. A second copy brings 2 thieves",
    aw: ["hoard", 2, "Thieves stay 1 cast longer"],
    on: {
      round(o) {
        if (run.r || run.bs || D() % 2) return;
        for (let i = 0; i < Math.min(2, o.n); i++) mk("thief", { n: 3 + (rbUp("bait") ? 1 : 0), at: Math.max(2, turns() - 1) });
      },
    },
  });
  Z("guild", {
    n: "Guild card", c: "#3569b8", rq: 2, tg: "swarm", cap: 2,
    t: () => "Steps 3 to 5 of every branch cost 1 point less for each class you use beyond the first. Copies take off 1 more",
    syn: () => `You use ${plural(rbCls(), "class").replace("classs", "classes")}`,
    aw: ["hoard", 2, "A spell of a class you do not use yet costs half"],
  });
  Z("pawn", {
    n: "Pawn ticket", c: "#8a7414", rq: 2, tg: "hoard", cap: 2,
    t: () => "You can sell a chest for 2 skill points, and 1 more per step above Common. Copies add 1",
    aw: ["blood", 1, "Selling also heals 10%"],
  });
  Z("luggage", {
    n: "Lost luggage", c: "#8a5a1c", rq: 2, tg: "hoard", cap: 2,
    t: () => "Every chest also offers a relic you held in an earlier run. Copies add one more",
    need: () => rbOld().length > 4,
    aw: ["grave", 1, "Taking one of those also gives a reroll"],
    on: {
      offer(o, op, q) {
        const L = shuffle(rbOld().filter((k) => rbOk(k, Math.max(2, q)) && !op.some((z) => z.relic == k)));
        for (const k of L.slice(0, o.n)) op.push({ relic: k, q: rbQ(k, q), old: 1 });
      },
      took: (o, c) => void (c.old && rbUp("luggage") && run.reroll++),
    },
  });
  Z("save", {
    n: "Savings jar", c: "#1b8f86", rq: 2, tg: "hoard", cap: 3,
    t: () => "After every stage your unspent skill points pay interest: 1 for every 4, at most 2. Copies raise the limit by 1",
    syn: () => (run.pts > 3 ? `You have ${run.pts} now` : ""),
    aw: ["clock", 2, "The limit is 2 higher"],
    on: {
      clear(o) {
        const n = Math.min(1 + o.n + (rbUp("save") ? 2 : 0), Math.floor(Math.max(0, run.pts) / 4));
        if (!n) return;
        run.pts += n;
        rbNote("save", "+" + plural(n, "skill point"), "Interest on what you saved.");
      },
    },
  });
  Z("sign", {
    n: "Crooked signpost", c: "#8a5a2c", rq: 2, tg: "door", cap: 2,
    t: () => "You see 5 paths instead of 3. A second copy shows 1 more",
    aw: ["door", 1, "One of them always leads to a bonus stage first"],
  });
  Z("parrot", {
    n: "Chatty parrot", c: "#2f9f5a", rq: 2, tg: "door", cap: 1,
    t: () => "You meet someone on the road twice as often",
    aw: ["blood", 1, "Walking on from a meeting gives 1 skill point"],
    on: { walkon: () => void (rbUp("parrot") && run.pts++) },
  });
  Z("cocoon", {
    n: "Cocoon", c: "#4c7a2b", rq: 2, tg: "clock", cap: 2,
    t: () => "Does nothing for 5 stages. Then it opens, and you choose 1 of 3 Legendary relics",
    syn: () => (rel("z_rbcocoon") ? "Yours opens " + rbStages(5 - (rbUp("cocoon") ? 1 : 0) - (rbS().coc || 0) - 1) : ""),
    aw: ["clock", 1, "It needs 1 stage less"],
    on: {
      clear() {
        const s = rbS();
        s.coc = (s.coc || 0) + 1;
        if (s.coc < 5 - (rbUp("cocoon") ? 1 : 0)) return;
        s.coc = 0;
        rdLose("z_rbcocoon");
        rbAsk("cocoon");
      },
    },
  });
  Z("ink", {
    n: "Blood ink", c: "#8c1f2e", rq: 2, tg: "blood", cap: 3,
    t: () => `Out of rerolls? Keep going, for ${P(rbInkP())} of your max health each time. Copies make it cheaper`,
    aw: ["blood", 1, "Rerolls paid in blood show 1 more relic"],
  });
  Z("blind", {
    n: "Blindfold", c: "#4b3a63", rq: 2, tg: "storm", cap: 1,
    t: () => "Every chest is 1 step better, but you only see the rarity and the family of its relics",
    aw: ["storm", 1, "You can peek at the first card"],
  });
  Z("list", {
    n: "Shopping list", c: "#6a3fb0", rq: 2, tg: "hoard", cap: 2,
    t: () => "After this stage you choose a relic family. From then on a third of all relics on offer belong to it",
    syn: () => (rbS().fam ? `Yours says ${FAMILY[rbS().fam].n}. A new one lets you change it` : ""),
    take: () => rbAsk("list"),
    aw: ["swarm", 1, "Half of all relics on offer, instead of a third"],
  });
  Z("doll", {
    n: "Nesting doll", c: "#c4522a", rq: 2, tg: "swarm", cap: 1,
    t: () => "Chests that open together melt into one, a step better for each extra chest, up to Legendary",
    aw: ["swarm", 1, "A melted chest also shows 2 more relics"],
  });
  Z("whet", {
    n: "Whetstone", c: "#5a7d99", rq: 2, tg: "spring", cap: 3,
    t: () => "The first Empower you buy each stage costs 1 point, however often you took it. Copies make one more cheap",
    aw: ["spring", 1, "One more cheap Empower each stage"],
    on: {
      bought(o, b, c, c0) {
        if (!b.m || c >= c0) return;
        const s = rbS();
        s.wh = [D(), (s.wh?.[0] === D() ? s.wh[1] : 0) + 1];
      },
    },
  });
  Z("spring", {
    n: "Springboard", c: "#c23a4b", rq: 2, tg: "spring", cap: 2,
    t: () => "Clear a stage with a cast to spare and the next stage gives you 1 more cast. Copies add 1",
    aw: ["clock", 1, "It also makes your power ready"],
    on: {
      clear() {
        if (run.r >= casts()) return;
        rbS().spr = D() + 1;
        if (rbUp("spring")) powUp(1, 1);
      },
    },
  });
  /* legendary */
  Z("cellar", {
    n: "Wine cellar", c: "#7a2f4a", rq: 3, tg: "hoard", cap: 2,
    t: () => `You can lay a chest away. It comes back ${rbUp("cellar") ? 2 : 3} stages later, 2 steps better, up to Legendary. Copies hold 1 more`,
    syn: () => rbS().cel?.map((q) => "One comes back " + rbStages(q.at - D())).join(". ") || "",
    aw: ["clock", 2, "They only need 2 stages"],
    on: {
      clear() {
        const s = rbS();
        for (const q of s.cel || []) if (q.at <= D()) run.chests.push(q.q);
        s.cel = (s.cel || []).filter((q) => q.at > D());
      },
    },
  });
  Z("carbon", {
    n: "Carbon paper", c: "#3a4a8a", rq: 3, tg: "swarm", cap: 2,
    t: () => `Every ${rbN("carbon") > 1 ? "4th" : "5th"} relic you choose comes twice. A second copy makes it every 4th`,
    syn: () => (rbN("carbon") ? `${S_(rbCarb() - ((rbS().cb || 0) % rbCarb()), "relic")} to go` : ""),
    aw: ["swarm", 1, "The spare comes 1 relic sooner"],
    on: {
      took(o, c) {
        const s = rbS();
        s.cb = (s.cb || 0) + 1;
        if (s.cb < rbCarb()) return;
        s.cb = 0;
        if (RELICS[c.relic]) rbGive(c.q, "Copied", c.relic);
      },
    },
  });
  Z("tab", {
    n: "Open tab", c: "#8a4f14", rq: 3, tg: "blood", cap: 2,
    t: () => "You can owe up to 8 skill points. While you owe any, every cast costs 2 health. Copies let you owe 4 more",
    aw: ["blood", 1, "While you owe points, spells deal 20% more damage"],
    on: {
      cast() {
        if (run.pts >= 0) return;
        const q = Math.min(2, run.hp - 1);
        if (q <= 0) return;
        run.hp -= q;
        say("-" + N(q), GX - 40, K - 24, "#ff6b7f", 17, 0.8);
      },
    },
  });
  Z("map", {
    n: "Torn map", c: "#a8661a", rq: 3, tg: "door", cap: 1,
    t: () => `Clear hard or brutal paths to find pieces of a map. ${rbUp("map") ? 2 : 3} pieces lead to a hidden vault with a chest inside`,
    syn: () => (rbN("map") ? `You have ${plural(rbS().map || 0, "piece")}` : ""),
    aw: ["door", 2, "2 pieces are enough"],
    on: {
      clear() {
        if (!run.path || TWISTS[run.path.tw].h < 2) return;
        const s = rbS();
        s.map = (s.map || 0) + 1;
        rbNote("map", "a piece of the map", `${s.map} of ${rbUp("map") ? 2 : 3} found.`);
        if (s.map < (rbUp("map") ? 2 : 3)) return;
        s.map = 0;
        rbAsk("bonus", "vault");
      },
    },
  });
  Z("flag", {
    n: "Loose flagstone", i: RBI.flag_, c: "#5a5468", rq: 3, tg: "door", cap: 1,
    t: () => "Every world hides one more stage, after its third: a short bonus stage with a prize of its own",
    aw: ["door", 1, "Win it for an Epic chest on top"],
    on: {
      clear: () => void (run.st % 5 == 2 && rbAsk("bonus", any(Object.keys(RDS)))),
      bonus: (o, won) => void (won && rbUp("flag") && run.chests.push(2)),
    },
  });
  Z("crown", {
    n: "Crown rack", c: "#b08a1a", rq: 3, tg: "grave", cap: 2,
    t: () => "Every boss you beat leaves you its crown. Each crown lets you choose 1 of 3 lasting powers. Copies show 1 more",
    aw: ["blood", 1, "A new crown also heals you to full"],
    on: { kill: (o, e) => void (e.k == "boss" && rbAsk("crown")) },
  });
  Z("scars", {
    n: "Vow of scars", c: "#93324f", rq: 3, tg: "blood", cap: 1,
    t: () => "Nothing heals you any more. Every path pays its prize twice",
    aw: ["hoard", 2, "Chests from paths are 1 step better"],
  });
  Z("under", {
    n: "Undertaker's card", c: "#3a3a44", rq: 3, tg: "grave", cap: 2,
    t: () => `The first time you would die you stand up again with full health, but ${rbUp("under") ? "a third" : "half"} of your relics are buried. Copies add a time`,
    aw: ["grave", 2, "Only a third is buried"],
  });
  Z("museum", {
    n: "Museum pass", c: "#4b6079", rq: 3, tg: "hoard", cap: 1,
    t: () => "The first relic you own of every family pays 2 skill points. Own all 8 families and a Mythic chest opens",
    syn: () => `You own ${rbFam().length} of ${Object.keys(FAMILY).length} families`,
    on: {
      got() {
        const s = rbS(),
          L = (s.mus ??= []);
        for (const f of rbFam())
          if (!L.includes(f)) {
            L.push(f);
            run.pts += 2;
          }
        if (L.length < Object.keys(FAMILY).length || s.musd) return;
        s.musd = 1;
        run.chests.push(4);
      },
    },
  });
  Z("mimic", {
    n: "Greedy mimic", c: "#8a5a1c", rq: 3, tg: "blood", cap: 1,
    t: () => "The chest after every stage is 1 step better. Then the mimic eats 1 skill point, or a relic if you have none",
    aw: ["hoard", 2, "It spits out a reroll for every point it eats"],
    on: {
      clear() {
        if (run.pts > 0) {
          run.pts--;
          if (rbUp("mimic")) run.reroll++;
          return;
        }
        const k = any(rdOwn((k) => k != "z_rbmimic"));
        if (!k) return;
        rdLose(k);
        rbNote("mimic", "it ate your " + RELICS[k].n, "It wanted a skill point.");
        sfx("hurt");
      },
    },
  });
  Z("market", {
    n: "Night market", c: "#2c2a5a", rq: 3, tg: "hoard", cap: 1,
    t: () => "Every third stage a market waits on the road. It sells 3 relics for points, blood and rerolls",
    syn: () => (rbN("market") ? "It opens " + rbStages(2 - (rbS().mk || 0)) : ""),
    aw: ["hoard", 2, "Everything is a third cheaper"],
    on: {
      clear() {
        const s = rbS();
        if ((s.mk = (s.mk || 0) + 1) < 3) return;
        s.mk = 0;
        rbAsk("market");
      },
    },
  });
  Z("flap", {
    n: "Cat flap", c: "#4b3a63", rq: 3, tg: "door", cap: 1,
    t: () => "You may skip the third stage of every world. You miss its chest, but heal 20% and find 2 skill points",
    aw: ["door", 2, "The cat brings a Rare chest along"],
    on: { clear: () => void (run.st % 5 == 1 && !run.trl && rbAsk("flap")) },
  });
  Z("gaunt", {
    n: "Thrown gauntlet", c: "#a01f3a", rq: 3, tg: "grave", cap: 1,
    t: () => "Bosses have 60% more health. Each one drops 2 Legendary chests more",
    aw: ["grave", 1, "And 4 skill points"],
    on: {
      round() {
        for (const e of run.foes)
          if (e.k == "boss" && !e.rbg) {
            e.rbg = 1;
            e.mx *= 1.6;
            e.hp *= 1.6;
          }
      },
      kill(o, e) {
        if (!e.rbg) return;
        chest(3, e);
        chest(3, e);
        if (rbUp("gaunt")) run.pts += 4;
      },
    },
  });
  Z("night", {
    n: "Long night", c: "#3569b8", rq: 3, tg: "clock", cap: 1,
    t: () => "Every stage lasts 2 casts longer and brings enemies to match. It ends with an extra chest",
    aw: ["clock", 1, "No enemy steps closer after the first cast of a stage"],
    on: {
      clear: () => void run.chests.push(0),
      march() {
        if (!rbUp("night") || run.r) return;
        for (const e of rsLive()) if (rsSoft(e)) e.rsh = run.casts;
      },
    },
  });
  Z("friend", {
    n: "Old friend", c: "#7a3fa8", rq: 3, tg: "swarm", cap: 1,
    t: () => `The strongest spell of your last run joins you for free${run && rbPal() ? ": " + SPELLS[rbPal()].n : ""}`,
    need: () => !!rbPal(),
    take() {
      const k = rbPal();
      if (!k) return;
      learn(k);
      run.wep[k].gift = 1;
      rbNote("friend", SPELLS[k].n + " joins you", "Just like last time.");
    },
  });
  Z("thorny", {
    n: "Thorny road", c: "#3f7a3a", rq: 3, tg: "door", cap: 1,
    t: () => "All your paths are brutal now. Clear one and the chest after that stage is 2 steps better",
    on: { clear: () => void (rbS().th = run.path ? 1 : 0) },
  });
  Z("press", {
    n: "Relic press", c: "#8a7414", rq: 3, tg: "spring", cap: 1,
    t: () => "For every 15 skill points you spend it prints a random Epic relic, at most one each stage",
    syn: () => (rbN("press") ? `${S_(Math.max(1, rbPress() - Math.max(0, paid() - (rbS().pr || 0))), "point")} to go` : ""),
    take: () => void (rbS().pr ??= paid()),
    aw: ["swarm", 1, "12 points are enough"],
    on: {
      bought() {
        const s = rbS();
        if (paid() - (s.pr ??= paid()) < rbPress() || s.pd === D()) return;
        s.pr += rbPress(); // refunding and buying again does not count twice
        s.pd = D();
        rbGive(2, "Printed");
      },
    },
  });
  /* mythic */
  Z("hands", {
    n: "Both hands", c: "#c21f3a", rq: 4, tg: "swarm", cap: 3,
    t: () => `Take 2 relics from every chest. The second one costs ${P(rbHandP())} of your max health, and you may leave it. Copies make it cheaper`,
  });
  Z("roads", {
    n: "Two roads", c: "#7a3fa8", rq: 4, tg: "door", cap: 1,
    t: () => "You walk two paths at once. Choose 2 of them: both rules hold, and both prizes are yours",
  });
  Z("twins", {
    n: "Twin hourglass", c: "#a8661a", rq: 4, tg: "clock", cap: 1,
    t: () => "Stages are 1 cast shorter and come in twos. After every second one 3 chests wait, a step better",
  });
  Z("armour", {
    n: "Empty armour", c: "#5a6078", rq: 4, tg: "blood", cap: 3,
    t: () => "No more health: you have 6 plates, and every hit breaks one. A cleared stage mends 1, a boss 2. Copies add 2 plates",
    need: () => !rel("x_tithe") && !run.hr?.frail,
    take: () => void (run.hp = Math.min(moda("plates"), rbN("armour") > 1 ? run.hp + 2 : 99)),
    on: {
      take: () => 1,
      clear: () => void (run.hp = Math.min(maxHp(), run.hp + (stg().boss ? 2 : 1))),
    },
  });
  Z("dragon", {
    n: "Hoard dragon", c: "#3f7a3a", rq: 4, tg: "hoard", cap: 1,
    t: () => `You can feed your chests to a small dragon, and it grows. Every cast it breathes on 6 enemies for ${rbNow(rbFire())}`,
    syn: () => (rbN("dragon") ? `Yours has eaten ${plural(rbS().fed || 0, "chest")}, and 10 fill it up` : ""),
    aw: ["blood", 2, "Once a stage it eats the enemy that is closest to you"],
    on: {
      cast() {
        const L = rsNext(6),
          x = 42,
          y = K - 18; // where rbDraw puts it
        if (!L.length) return;
        rbS().puff = run.casts;
        soon(0.35, () => {
          sfx("boom", { x, v: 0.7 });
          for (const e of L) {
            rsFly("fire", x, y, e.x, e.y, 0.35, "#ff9a3c");
            soon(0.35, () => rsHit(e, best() * rbFire(), "#ff9a3c"));
          }
        });
        const e = rbUp("dragon") && run.r == 1 && rsLive().filter(rsSoft).sort((a, b) => b.y - a.y)[0];
        if (!e) return;
        rsFly("swallow", e.x, e.y, x, y, 0.4, "#a6ef5d");
        say("gulp", e.x, e.y - e.r - 10, "#a6ef5d", 20, 0.9);
        die(e);
      },
    },
  });
  Z("will", {
    n: "Last will", c: "#6b4f2a", rq: 4, tg: "grave", cap: 2,
    t: () => "When this run ends, your next one begins with your 2 rarest relics. Copies pass on 1 more",
    syn: () => (rbN("will") ? "Now in it: " + rbHeirs().map((q) => RELICS[q[0]].n).join(" and ") : ""),
  });
  Z("page", {
    n: "The turned page", c: "#2f7fb0", rq: 4, tg: "clock", cap: 2,
    t: () => "Once in every world, when you would die, the stage begins again as it was, with at least half your health. Copies add a time",
    on: {
      cast() {
        if (run.r || run.bs || !S.run2) return;
        rbS().snap = JSON.stringify({ ...S.run2, rb: { ...S.run2.rb, snap: 0 } });
      },
    },
  });
  Z("red", {
    n: "Contract in red", c: "#8c1f2e", rq: 4, tg: "blood", cap: 2,
    t: () => "Take 3 Legendary relics right now. In 8 stages he comes back for 20 skill points or 6 of your relics",
    syn: () => (rbS().red?.length ? "He comes " + rbStages(rbS().red[0] - D()) : ""),
    take() {
      const s = rbS(),
        L = [];
      (s.red ??= []).push(D() + 8);
      for (let i = 0; i < 12 && L.length < 3; i++) {
        const [k, q] = rollRelic(3);
        if (k == "z_rbred" || L.includes(k)) continue;
        L.push(k);
        gain(k, q);
      }
      rbShow("Signed", L);
    },
    on: {
      clear() {
        const s = rbS();
        if (!(s.red?.[0] <= D())) return;
        s.red.shift();
        rbAsk("red");
      },
    },
  });
  Z("eye", {
    n: "The open eye", c: "#5c6fe0", rq: 4, tg: "storm", cap: 1,
    t: () => "Every second ability of your relics is awake, whatever you hold. Chests show 1 relic less",
    syn: () => `${plural(Object.keys(run.rel).filter((k) => RELICS[k].aw && !awake(k)).length, "ability").replace("abilitys", "abilities")} asleep now`,
  });
  Z("bowl", {
    n: "Empty bowl", c: "#5f6a5a", rq: 4, tg: "spring", cap: 1,
    t: () => "No chest ever opens again. Each one gives 3 skill points, 1 more per step above Common, and heals 4%",
  });
  Z("lamp", {
    n: "Genie's lamp", c: "#c98a00", rq: 4, tg: "hoard", cap: 2,
    t: () => "Every boss you beat grants a wish: choose any of 8 relics, Epic or better. Copies show 4 more",
    on: { kill: (o, e) => void (e.k == "boss" && rbAsk("lamp")) },
  });
  Z("death", {
    n: "Chess with Death", c: "#2a2436", rq: 4, tg: "grave", cap: 1,
    t: () => "You cannot die while you know 2 spells. Instead Death takes your strongest spell, and you get half your health back",
    syn: () => `You know ${S_(slots().length, "spell")}`,
  });
  Z("double", {
    n: "Double or nothing", c: "#c4522a", rq: 4, tg: "storm", cap: 3,
    t: () => `You can gamble on every chest, 3 times a stage: ${P(rbOdds())} of the time you get it twice, else it is gone. Copies better the odds`,
    aw: ["storm", 1, "A lost chest leaves 2 skill points"],
  });
}

/* ---------- Numbers they share ---------- */
const rbCls = () => new Set(acts().map((k) => SPELLS[k].cl)).size,
  rbCarb = () => 6 - Math.min(2, Math.max(1, rbN("carbon"))) - (rbUp("carbon") ? 1 : 0),
  rbPress = () => (rbUp("press") ? 12 : 15),
  rbInkP = () => 0.08 - 0.02 * Math.min(3, Math.max(0, (run ? rbN("ink") : 0) - 1)),
  rbHandP = () => 0.16 - 0.04 * Math.min(3, Math.max(0, (run ? rbN("hands") : 0) - 1)),
  rbOdds = () => 0.6 + 0.05 * Math.min(4, Math.max(0, (run ? rbN("double") : 0) - 1)),
  rbFire = () => 0.3 + 0.3 * Math.min(10, (run && rbS().fed) || 0),
  rbFam = () => Object.keys(FAMILY).filter((f) => Object.keys(run.rel).some((k) => RELICS[k].tg == f)),
  rbOld = () => (S.rb?.past?.rel || Object.keys(S.cd)).filter((k) => RELICS[k]),
  rbPal = () => (SPELLS[S.rb?.past?.sp] && !(run && hasSp(S.rb.past.sp)) ? S.rb.past.sp : null),
  // the rarest relics you hold, for the will: [relic, rarity]
  rbHeirs = () =>
    rdOwn((k) => k != "z_rbwill")
      .map((k) => [k, rbQ(k, rdQ(k))])
      .sort((a, b) => b[1] - a[1] || rel(b[0]) - rel(a[0]))
      .slice(0, 1 + rbN("will"));
// can this relic be offered now, in a chest of rarity q
function rbOk(k, q) {
  const r = RELICS[k];
  return (
    rbQ(k, 0) <= q &&
    !(r.sp && !hasSp(r.sp)) &&
    !(r.cl && !acts().some((z) => SPELLS[z].cl == r.cl)) &&
    !(r.rk > S.rank) &&
    !(r.fx == "heal" && r.tr != "kill" && !modx("heal")) &&
    !(r.cap && rel(k) >= r.cap) &&
    !(r.need && !r.need()) &&
    k != "x_copy"
  );
}
RDKEEP.push("z_rbarmour", "z_rbred", "z_rbfriend", "z_rblist", "z_rbpress", "z_rbunder", "z_rbtab");
mod("heal", () => (rel("z_rbscars") || rel("z_rbarmour") ? 0 : 1));
mod("plates", () => (rel("z_rbarmour") ? 4 + 2 * rbN("armour") : 0));
mod("dmg", () => (run.pts < 0 && rbUp("tab") ? 1.2 : 1));
mod("debt", () => (rel("z_rbtab") ? 4 + 4 * rbN("tab") : 0));
mod("prizes", () => (rel("z_rbscars") ? 1 : 0));
mod("prizeq", () => (rbUp("scars") ? 1 : 0));
mod("paths", () => (rel("z_rbsign") ? 1 + rbN("sign") : 0));
mod("open", () => (rel("z_rbblind") ? 1 : 0)); // every chest
mod("chest", () => (rel("z_rbmimic") ? 1 : 0) + (rel("z_rbthorny") && rbS().th ? 2 : 0)); // only the one after a stage
mod("opts", () => {
  const s = rbS();
  return (s.clean ? rbN("plate") : 0) - (rel("z_rbeye") ? 1 : 0) + (s.inked && rbUp("ink") ? 1 : 0) + (s.melt && rbUp("doll") ? 2 : 0) + (s.pw?.opts || 0);
});
mod("cast", () => (rel("z_rbtwins") ? -1 : 0) + (rel("z_rbnight") ? 2 : 0) + (rbS().spr === D() ? rbN("spring") : 0) + (rbS().pw?.cast || 0));
mod("shots", () => run.rb?.pw?.shots || 0);
mod("bnc", () => run.rb?.pw?.bnc || 0);
AFTER.push(() => rel("z_rbparrot") && (run.st % 5 == 0 || (run.st % 5 == 3 && R() < 0.5)) && "event");

/* ---------- Prices and points: called from skills.js ---------- */
function rbPrice(o, c) {
  if (!run?.rel || !c) return c;
  if (rel("z_rbguild")) {
    const n = rbCls();
    if (o.b != null && c > 2) c = Math.max(2, c - (n - 1) - (rbN("guild") - 1));
    if (o.learn && rbUp("guild") && !acts().some((k) => SPELLS[k].cl == SPELLS[o.k]?.cl)) c = Math.ceil(c / 2);
  }
  if (o.m && rel("z_rbwhet")) {
    const w = rbS().wh;
    if ((w?.[0] === D() ? w[1] : 0) < rbN("whet") + (rbUp("whet") ? 1 : 0)) c = 1;
  }
  return c;
}

/* ---------- Chests: called from relicPick() and pick() in game.js ---------- */
// a chest is about to open. Returns 1 when there is nothing left to show
function rbOpen() {
  const s = rbS();
  s.tk = s.free = s.inked = s.melt = 0;
  if (rel("z_rbbowl") && run.chests.length) {
    const n = run.chests.reduce((a, q) => a + 3 + q, 0);
    run.pts += n;
    heal(maxHp() * 0.04 * run.chests.length);
    run.chests = [];
    rbNote("bowl", "+" + plural(n, "skill point"), "The chest stays shut.");
    sfx("drop");
  }
  if (rel("z_rbdoll") && run.chests.length > 1) {
    s.melt = 1;
    run.chests = [Math.max(...run.chests, Math.min(3, Math.max(...run.chests) + run.chests.length - 1))];
  }
  meltChests();
  if (run.chests.length) return void rsOn("chest", Math.max(...run.chests));
  next();
  return 1;
}
const rbBest = (q) => Math.max(q, Math.min(3, q + moda("open")));
// this chest is used up. q: the quality it has in run.chests
function rbDone(q) {
  run.chests.splice(run.chests.indexOf(q), 1);
  run.opn = (run.opn || 0) + 1;
  rbS().tk = 0;
  if (!run.chests.length) return next();
  // saved, so closing the game does not undo a gamble
  run.todo.unshift("chest");
  keep(1);
  run.todo.shift();
  relicPick(null, 0);
}
// the buttons under the cards: { l: words, f }
function rbMore(q, op, stage) {
  const s = rbS(),
    L = [],
    add = (l, f) => L.push({ rb: 1, l, f });
  if (s.tk) return [{ rb: 1, l: "Take no more", f: () => rbDone(q) }];
  if (rel("z_rbpawn")) {
    const n = 1 + q + rbN("pawn");
    add(`Sell it for ${plural(n, "point")}`, () => {
      run.pts += n;
      if (rbUp("pawn")) heal(maxHp() * 0.1);
      sfx("equip");
      rbDone(q);
    });
  }
  if (rel("z_rbcellar") && (s.cel || []).length < rbN("cellar") && q < 3) {
    const n = rbUp("cellar") ? 2 : 3;
    add(`Lay it away for ${n} stages`, () => {
      (s.cel ??= []).push({ q: Math.min(3, q + 2), at: D() + n });
      sfx("equip");
      rbDone(q);
    });
  }
  if (rel("z_rbdragon") && (s.fed || 0) < 10)
    add("Feed it to the dragon", () => {
      s.fed = (s.fed || 0) + 1;
      rbNote("dragon", "it grows", `Its fire now deals ${rbNow(rbFire())}.`);
      sfx("sweep");
      rbDone(q);
    });
  if (s.dbd !== D()) ((s.dbd = D()), (s.db = 0));
  if (rel("z_rbdouble") && s.db < 3)
    add(`Double or nothing, ${P(rbOdds())}`, () => {
      s.db++;
      if (R() < rbOdds()) {
        run.chests.push(q);
        rbNote("double", "you win", "Now there are two of it.");
        sfx("combo", { n: 4 });
        run.todo.unshift("chest");
        keep(1);
        run.todo.shift();
        return relicPick(op, stage, 1);
      }
      rbNote("double", "you lose", rbUp("double") ? "It leaves 2 skill points." : "The chest is empty.");
      if (rbUp("double")) run.pts += 2;
      sfx("no");
      rbDone(q);
    });
  return L;
}
const rbMoreHTML = (L, n) =>
  L.length ? `<div class="row" style="width:100%;max-width:350px">${L.map((o, i) => `<button class="alt" style="flex:1 1 42%;padding:11px 8px 10px" data-c="${n + i}">${o.l}</button>`).join("")}</div>` : "";
// the line over the cards while you may take a second relic
const rbHead = () => (rbS().tk ? `Take one more for ${rdHp(rbHandP())} ${rel("z_rbarmour") ? "plates" : "health"}`.replace(" 1 plates", " 1 plate") : "");
// a card was taken. Returns 1 when the chest stays open for the other hand
function rbTook(o, op, stage) {
  const s = rbS();
  if (s.tk) run.hp = Math.max(1, run.hp - rdHp(rbHandP()));
  rsOn("took", o);
  if (!rel("z_rbhands") || s.tk || op.length < 2 || run.hp <= rdHp(rbHandP())) return;
  s.tk = 1;
  relicPick(op.filter((q) => q != o), 0, 1);
  return 1;
}
// pays for a reroll if you can
function rbRoll() {
  const s = rbS();
  if (s.free > 0) s.free--;
  else if (run.reroll > 0) run.reroll--;
  else if (rel("z_rbink") && run.hp > rdHp(rbInkP())) {
    run.hp -= rdHp(rbInkP());
    s.inked = 1;
    sfx("hurt");
  } else return 0;
  return 1;
}
const rbRollT = () => (rbS().free > 0 ? "free" : run.reroll < 1 && rel("z_rbink") ? (run.hp > rdHp(rbInkP()) ? rdHp(rbInkP()) + (rel("z_rbarmour") ? " plate" : " health") : "too hurt") : run.reroll + " left"),
  rbRollOk = () => rbS().free > 0 || run.reroll > 0 || (rel("z_rbink") && run.hp > rdHp(rbInkP()));
// cards you cannot read
function rbCard(o, i) {
  if (!rel("z_rbblind") || (i == 0 && rbUp("blind"))) return "";
  const f = FAMILY[RELICS[o.relic].tg];
  return `<button class="card relic r${o.q}" data-c="${i}">${ico({ c: f?.c || "#4b3a63", i: f ? I[f.i] : RBI.blind })}<b>${f ? f.n + " relic" : "Some relic"} <em>${RQ[o.q].n}</em></b><small>You will know it when you hold it.</small></button>`;
}
// Shopping list: called from rollRelic()
function rbOffer(ok) {
  const f = run.rb?.fam;
  if (!f || !rel("z_rblist") || R() > (rbUp("list") ? 0.5 : 0.34)) return;
  const L = Object.keys(RELICS).filter((k) => RELICS[k].tg == f && ok(k));
  return L.length ? any(L) : null;
}

/* ---------- Paths: called from pathPick() and endRound() in game.js and menus.js ---------- */
// changes the paths on offer, once
function rbPaths(op) {
  if (op.rb) return op;
  op.rb = 1;
  rbS().p1 = null;
  const free = (h) => shuffle(Object.keys(TWISTS).filter((k) => k != run.lastTw && !run.hr?.[k] && TWISTS[k].h == h && !op.some((o) => o.tw == k))),
    all = () => shuffle(Object.keys(TWISTS).filter((k) => k != run.lastTw && !run.hr?.[k] && !op.some((o) => o.tw == k))),
    Z = () => {
      const L = Object.keys(PRIZES).filter((z) => !(z == "ess" && cpOwe(0)) && !(z == "gear" && cpOwe(2))).filter((z) => z != "heal" || (modx("heal") && run.hp < maxHp() * 0.85)),
        F = L.filter((z) => !op.some((o) => o.pz == z));
      return any(F.length ? F : L);
    },
    n = moda("paths");
  for (let i = 0; i < n; i++) op.push({ tw: all()[0], pz: Z() });
  const set = (o, h) => {
    if (o && !o.sp && TWISTS[o.tw].h != h) o.tw = free(h)[0] || o.tw;
  };
  if (rel("z_rbthorny")) for (const o of op) set(o, 3);
  else if (rel("z_rbdog")) {
    const L = op.filter((o) => !o.sp);
    if (!L.some((o) => TWISTS[o.tw].h == 1)) set(L[0], 1);
    if (!L.some((o) => TWISTS[o.tw].h == 3)) set(L.length > 1 ? L.filter((o) => TWISTS[o.tw].h != 1).pop() || L[L.length - 1] : null, 3);
  }
  if (rbUp("sign") && !op.some((o) => o.sp) && !run.trl) op[op.length - 1] = { tw: "gates", pz: "pts", sp: any(Object.keys(RDS)) };
  return op;
}
// Two roads: the first path is kept until the second is chosen. Returns 1 when it has taken care of the choice
function rbPath(o, op) {
  const s = rbS();
  if (!rel("z_rbroads")) return;
  if (!s.p1) {
    const L = op.filter((q) => q != o && !q.sp && !RBCLASH.some((c) => c.includes(o.tw) && c.includes(q.tw)));
    if (!L.length) return;
    s.p1 = o;
    L.rb = 1;
    pathPick(L);
    return 1;
  }
  run.path = s.p1;
  run.path2 = o;
  run.lastTw = o.tw;
  s.p1 = null;
  next();
  return 1;
}
// rules that fight over the same thing
const RBCLASH = [
    ["grow", "shrink"],
    ["horde", "giants"],
    ["wrap", "squeeze", "bxhall"],
    ["drift", "bxcorner", "bxhall"],
    ["lanes", "bxgap", "bxbricks", "bxbridges", "bxjaws", "zig", "veils"],
  ],
  rbPathHead = () => (rbS().p1 ? `Pick your second path` : rel("z_rbroads") ? "Pick two paths" : "Pick your path");
// a stage is over and run.todo is set: Twin hourglass puts the first of two aside
function rbTodo() {
  const s = rbS(),
    n = run.st % 5;
  if (!rel("z_rbtwins") || run.trl?.c || n > 3) return;
  if (n % 2 == 0) {
    s.tw = run.chests.shift();
    run.todo = [...(run.chests.length ? ["chest"] : []), "on"];
  } else if (s.tw != null) {
    run.chests[0] = Math.max(run.chests[0], Math.min(3, run.chests[0] + 1));
    run.chests.push(Math.max(s.tw, Math.min(3, s.tw + 1)), 1);
    s.tw = null;
  }
}

/* ---------- Death: called from hitMe() ----------
   1: this moment is over, everything has been put back. 2: you live on */
function rbDeath() {
  const s = rbS();
  if ((s.und || 0) < rbN("under")) {
    s.und = (s.und || 0) + 1;
    const L = rdOwn().flatMap((k) => Array(rel(k)).fill(k)),
      n = Math.floor(L.length / (rbUp("under") ? 3 : 2));
    for (const k of shuffle(L).slice(0, n)) rdLose(k);
    run.hp = maxHp();
    rbRise("Buried " + plural(n, "relic"));
    return 2;
  }
  const w = rbOwnWorld(),
    used = s.pg?.[0] === w ? s.pg[1] : 0;
  if (s.snap && used < rbN("page") && !run.bs) {
    const snap = s.snap,
      z = JSON.parse(snap);
    z.rb = { ...z.rb, snap, pg: [w, used + 1] };
    z.rose = run.rose;
    S.run2 = z;
    foes = [];
    shots = [];
    boomQ = [];
    lates = [];
    beams = [];
    $("cont").onclick(); // the same way back as after closing the game
    run.hp = Math.max(run.hp, Math.ceil(maxHp() / 2));
    keep();
    ui();
    sfx("rewind");
    say("The page turns back", GX, near0(0.5), "#8fe3ff", 26, 1.8);
    return 1;
  }
  if (rel("z_rbdeath") && slots().length > 1) {
    const k = [...slots()].sort((a, b) => pow(b) - pow(a))[0];
    delete run.wep[k];
    if (run.kit) run.kit = run.kit.filter((q) => q != k);
    if (run.wz2 == k) run.wz2 = null;
    calc();
    run.hp = Math.ceil(maxHp() / 2);
    rbRise("Death takes " + SPELLS[k].n);
    return 2;
  }
}
function rbRise(t) {
  sfx("phoenix");
  fxPhoenix();
  say(t, GX, near0(0.62), "#e6d8ff", 24, 1.8);
}

/* ---------- Questions between stages ----------
   d(data): what this one is about, fixed once and saved. h: title, t(d): one line, c(d): the choices { n, t, i, b, ok, f } */
const RBC = {
  cast: { n: "Crown of hours", t: "1 more cast in every stage", i: I.glass, b: "#a8661a", f: () => rbPw("cast") },
  shots: { n: "Crown of sparks", t: "Your first spell fires 1 more shot", i: I.orbs, b: "#c4522a", f: () => rbPw("shots") },
  opts: { n: "Crown of eyes", t: "Every chest shows 1 more relic", i: I.eye, b: "#7348b8", f: () => rbPw("opts") },
  bnc: { n: "Crown of echoes", t: "2 more bounces for every spell", i: I.zig, b: "#3569b8", f: () => (rbPw("bnc"), rbPw("bnc")) },
  hp: { n: "Crown of oak", t: "40 more health", i: I.heart, b: "#b83a6a", f: () => ((run.s.hp += 40), rel("z_rbarmour") || (run.hp += 40)) },
  crit: { n: "Crown of thorns", t: "10% crit chance", i: I.hit, b: "#93324f", f: () => (run.s.crit += 0.1) },
  luck: { n: "Crown of clover", t: "50% luck: more chests, and better ones", i: I.leaf, b: "#4c7a2b", f: () => (run.s.luck += 0.5) },
  pts: { n: "Crown of stars", t: "6 skill points", i: I.star, b: "#1b8f86", f: () => (run.pts += 6) },
};
const rbPw = (k) => ((rbS().pw ??= {})[k] = (rbS().pw[k] || 0) + 1),
  rbRelicChoice = ([k, q], t, ok, pay) => ({
    n: RELICS[k].n,
    t: RELICS[k].t(one(k)) + ".",
    tag: RQ[q].n,
    r: q,
    i: RELICS[k].i,
    b: RELICS[k].c,
    cost: t,
    ok,
    f() {
      pay?.();
      const g = gain(k, q);
      if (g.length) goldFx(g);
    },
  }),
  rbRolls = (n, q, hi = 4) => {
    const L = [];
    for (let i = 0; i < 80 && L.length < n; i++) {
      const o = rollRelic(q);
      o[1] = rbQ(...o);
      if (o[1] <= hi && !L.some((z) => z[0] == o[0])) L.push(o);
    }
    return L;
  },
  RBQ = {
    cocoon: {
      k: "cocoon",
      h: "The cocoon opens",
      t: () => "Something is climbing out. You decide what it is.",
      d: () => ({ L: rbRolls(3, 3) }),
      c: ({ L }) => L.map((o) => rbRelicChoice(o)),
    },
    list: {
      k: "list",
      h: "Write your list",
      t: () => "Which family do you want to see more of?",
      d: () => ({ L: shuffle(Object.keys(FAMILY).filter((f) => f != rbS().fam)).slice(0, 4) }),
      c: ({ L }) =>
        L.map((f) => ({
          n: FAMILY[f].n,
          t: `You own ${plural(Object.keys(run.rel).filter((k) => RELICS[k].tg == f).length, "relic")} of this family.`,
          i: I[FAMILY[f].i],
          b: FAMILY[f].c,
          f: () => (rbS().fam = f),
        })),
    },
    crown: {
      k: "crown",
      h: "A crown for you",
      t: () => "It is still warm. What it gives lasts for the whole run.",
      d: () => ({ L: shuffle(Object.keys(RBC).filter((k) => !(rbS().crowns || []).includes(k) && !(k == "hp" && rel("z_rbarmour")))).slice(0, 2 + rbN("crown")) }),
      c: ({ L }) =>
        L.map((k) => ({
          ...RBC[k],
          t: RBC[k].t + ".",
          f() {
            (rbS().crowns ??= []).push(k);
            RBC[k].f();
            if (rbUp("crown")) run.hp = Math.max(run.hp, modx("heal") ? maxHp() : 0);
          },
        })),
    },
    lamp: {
      k: "lamp",
      h: "Make a wish",
      t: () => "One of these is yours. No rerolls, genies hate those.",
      d: () => ({ L: rbRolls(4 + 4 * Math.max(1, rbN("lamp")), 2) }),
      c: ({ L }) => L.map((o) => rbRelicChoice(o)),
    },
    market: {
      k: "market",
      h: "The night market",
      t: () => `You have ${plural(run.pts, "point")}, ${Math.ceil(run.hp)} health and ${plural(run.reroll, "reroll")}.`,
      walk: "Walk past",
      d() {
        const a = any(rdOwn(rdCanCopy));
        return { L: rbRolls(1, 2, 2).concat(rbRolls(1, 3, 3)), a: a && [a, rbQ(a, rdQ(a))] };
      },
      c({ L, a }) {
        const m = rbUp("market") ? 2 / 3 : 1,
          p = Math.round(6 * m),
          h = 0.3 * m,
          r = Math.round(3 * m),
          out = [];
        if (L[0]) out.push(rbRelicChoice(L[0], plural(p, "skill point"), run.pts >= p, () => (run.pts -= p)));
        if (L[1]) out.push(rbRelicChoice(L[1], rdHp(h) + (rel("z_rbarmour") ? " plates" : " health"), run.hp > rdHp(h), () => (run.hp -= rdHp(h))));
        if (a) out.push(rbRelicChoice(a, plural(r, "reroll"), run.reroll >= r, () => (run.reroll -= r)));
        return out;
      },
    },
    flap: {
      k: "flap",
      h: "A cat flap",
      t: () => "It is just big enough. The next stage lies on the other side of the wall.",
      walk: "Take the road",
      c: () => [
        {
          n: "Crawl past the next stage",
          t: `No chest from it, but ${modx("heal") ? "heal 20% and " : ""}2 skill points${rbUp("flap") ? " and a Rare chest" : ""}.`,
          i: RBI.flap,
          b: "#4b3a63",
          f() {
            run.st++;
            run.lvl++;
            run.pts += 2;
            heal(maxHp() * 0.2);
            if (rbUp("flap")) (run.chests.push(1), run.todo.unshift("chest"));
          },
        },
      ],
    },
    red: {
      k: "red",
      h: "He has come to collect",
      t: () => "Red ink, your name, today's date. He is very polite about it.",
      c: () => [
        { n: "Pay him", t: "He takes 20 skill points.", i: I.star, b: "#1b8f86", ok: run.pts >= 20, cost: "20 points", f: () => (run.pts -= 20) },
        {
          n: "Let him choose",
          t: "He takes 6 of your relics.",
          i: I.chest,
          b: "#8c1f2e",
          f() {
            const L = shuffle(rdOwn().flatMap((k) => Array(rel(k)).fill(k))).slice(0, 6);
            for (const k of L) rdLose(k);
            rbNote("red", "he took " + plural(L.length, "relic"), L.map((k) => RELICS[k].n).join(", ") + ".");
          },
        },
      ],
    },
  };
// is a question or a bonus stage waiting? Called from next()
const rbStep = () =>
  run?.rb && (run.rb.cur || run.rb.q?.length) && !run.trl?.c && ["path", "on", "world", "event", "pact"].includes(run.todo[0]) ? "rb" : 0;
STEPS.rb = () => {
  const s = rbS();
  if (!s.cur) {
    const [k, d] = s.q.shift();
    if (k == "bonus") return RDS[d] ? rdEnter(d, [...run.todo]) : next();
    if (!RBQ[k]) return next();
    s.cur = [k, RBQ[k].d?.(d) || {}];
  }
  const Q = RBQ[s.cur[0]],
    all = Q ? Q.c(s.cur[1]) : [],
    op = all.filter((o) => o.ok !== false),
    end = (o) => {
      s.cur = null;
      o?.f?.();
      relIndex();
      calc();
      run.hp = Math.max(1, Math.min(run.hp, maxHp()));
      if (run.chests.length && run.todo[0] != "chest") run.todo.unshift("chest");
      keep(1);
      next();
    };
  if (!all.length) return end();
  if (Q.walk) op.push({ walk: 1 });
  mode = "menu";
  ui();
  keep(1);
  sfx("path");
  show(
    `${found()}<div class="rbh">${ico(RELICS["z_rb" + Q.k])}</div><h2>${Q.h}</h2><p>${Q.t(s.cur[1])}</p>` +
      all
        .map((o, i) => {
          const at = op.indexOf(o);
          return `<button class="card ${o.r != null ? "relic r" + o.r : ""} ${at < 0 ? "off" : ""}" style="animation-delay:${i * 0.06}s" ${at < 0 ? 'aria-disabled="true"' : `data-c="${at}"`}>${ico({ c: o.b, i: o.i })}<b>${o.n}${o.tag ? ` <em>${o.tag}</em>` : ""}</b><small>${o.t}${o.cost ? `<i class="own">${at < 0 ? "Not enough: " : "For "}${o.cost}</i>` : ""}</small></button>`;
        })
        .join("") +
      (Q.walk ? `<button class="alt" data-c="${op.length - 1}">${Q.walk}</button>` : ""),
  );
  pick(op, end);
};

/* ---------- Between runs ---------- */
ON.over.push(() => {
  if (run.trl) return;
  const L = rbN("will") ? rbHeirs() : null;
  S.rb = { past: { sp: fuB([...slots()].sort((a, b) => pow(b) - pow(a))[0]), rel: Object.keys(run.rel).slice(0, 60) }, ...(L ? { will: L } : S.rb?.will ? { will: S.rb.will } : {}) };
});
ON.start.push(() => {
  if (!S.rb?.will || trNew) return;
  const L = S.rb.will.filter(([k, q]) => RELICS[k] && RQ[q]);
  delete S.rb.will;
  for (const [k, q] of L) gain(k, q);
  setTimeout(() => run && rbShow("Your inheritance", L.map((q) => q[0])), 900);
});

/* ---------- What you see of them ---------- */
// mythics that float beside you: [key, a number to show]
const RBSEE = [
    ["hands"],
    ["roads"],
    ["twins", () => (run.st % 5 > 3 ? "" : (run.st % 5 % 2 == 0 ? "1" : "2") + " of 2")],
    ["will"],
    ["page", () => (run.rb?.pg?.[0] === rbOwnWorld() && run.rb.pg[1] >= rbN("page") ? "used" : "")],
    ["red", () => (run.rb?.red?.length ? Math.max(0, run.rb.red[0] - D()) : "")],
    ["eye"],
    ["bowl"],
    ["lamp"],
    ["death", () => slots().length - 1 || "0"],
    ["double"],
  ],
  RBPOS = [[108, 60], [108, 18], [362, -40], [324, -48]], // clear of the two buttons
  rbSeen = () => RBSEE.filter(([k]) => run.rel["z_rb" + k]).slice(0, 4),
  RBP = {};
function rbDraw(vis) {
  if (!run || !vis(K + 30, 90)) return;
  const r = run.rel;
  // plates instead of a body to hurt: they stand in an arc over your line
  if (r.z_rbarmour) {
    const n = maxHp();
    for (let i = 0; i < n; i++) {
      const x = PX + (i - (n - 1) / 2) * 17,
        on = i < run.hp,
        y = K - 18 + Math.abs(i - (n - 1) / 2) * 2.5;
      if (on) poly("#2a2436", x - 8, y - 9, x + 8, y - 9, x + 8, y + 3, x, y + 11, x - 8, y + 3);
      poly(on ? "#aeb9d6" : "#aeb9d633", x - 6, y - 7, x + 6, y - 7, x + 6, y + 2, x, y + 8, x - 6, y + 2);
      if (on) ln("#f3f6ff", 1.6, x - 3, y - 4, x - 3, y + 2);
    }
  }
  if (r.z_rbdragon) rbDrake(34, K - 14, 0.7 + 0.06 * Math.min(10, run.rb?.fed || 0));
  rbSeen().forEach(([k, num], i) => {
    const o = RELICS["z_rb" + k],
      [x, y0] = RBPOS[i],
      y = K + y0 + (calm ? 0 : Math.sin(T * 1.7 + i * 1.9) * 2.5);
    add(1);
    glow(o.c, x, y, 26, 0.55);
    add(0);
    el(x, y, 14, 14, "#1a1026");
    circ(x, y, 14, o.c, 2);
    g.save();
    g.translate(x - 10, y - 10);
    g.scale(20 / 58, 20 / 58);
    g.fillStyle = "#f3ecff";
    g.fill((RBP[k] ??= new Path2D(o.i)), "evenodd");
    g.restore();
    const s = num?.();
    if (s || s === 0) txt(String(s), x, y - 18, "#ffe9a8", 13);
  });
}
function rbDrake(x, y, z) {
  const f = calm ? 0 : Math.sin(T * 5) * 5,
    d = x < W / 2 ? 1 : -1,
    hot = mode == "fire" && run.rb?.puff == run.casts && mt < 0.9;
  g.save();
  g.translate(x, y);
  g.scale(z * d, z);
  el(0, 15, 20, 4, "#00000066");
  poly("#2f5f2a", -2, -4, -24, -20 - f, -20, 4);
  ln("#4c8a3a", 7, -10, 10, -22, 12, -28, 6);
  el(0, 4, 14, 12, "#4c8a3a");
  el(3, 8, 8, 7, "#c8e08a");
  poly("#3f7a34", 2, -4, -8, -24 - f, 12, -10);
  el(11, -9, 9, 8, "#5fa348");
  el(18, -6, 6, 4.5, "#5fa348");
  poly("#ffd45e", 5, -15, 3, -24, 9, -17);
  el(13, -11, 2.2, 2.6, "#ffe9a8");
  el(13.6, -11, 1.1, 1.8, "#1a1026");
  if (hot) {
    add(1);
    glow("#ff9a3c", 27, -6, 24, 0.9);
    add(0);
  }
  g.restore();
}
