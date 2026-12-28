/* Hexbound boards, part two: ten more pieces, sixteen more twists, a second and third layout for every stage and
   more sections for every world. Loaded after boards.js, which calls the bx functions below from small hooks.
   Drawing is in pieces2art.js. The names of the twists are in TWISTS in data.js.

   A piece from this file carries bx: its kind. t says how the rest of the game treats it:
     "bx" its own shape (bxTouch), "wall" "portal" "well" the usual rules with something extra. */
Object.assign(PIECE, {
  bridge: { c: "#d9a05a", h: "Every hit opens the drawbridge more. It closes after the cast." },
  rings: { c: "#ffd45e", h: "One spell through all three rings hits twice as hard and earns 1 essence." },
  wheel: { c: "#7fdcff", h: "The platforms ride around in a circle. Watch for the gap." },
  blink: { c: "#c79bff", h: "This platform jumps to its dotted outline after every cast, then back." },
  vine: { c: "#8ee05a", h: "Vines fling a spell along the arrow, through 2 enemies." },
  funnel: { c: "#7fdcff", h: "Funnels shoot spells out of the spout, 25% stronger." },
  burst: { c: "#ff7a8a", h: "This wall grows with every hit. The sixth hit bursts it over the enemies." },
  swap: { c: "#5ff5e0", h: "These portals swap partners after every cast." },
  saw: { c: "#f0a35a", h: "Hit the high end of the seesaw and the stone flies up the board." },
  paddle: { c: "#8dffb0", h: "Hit the paddle wheel. The faster it turns, the stronger your spell." },
  star: { c: "#ffe07a", h: "The star pulls spells in on one cast and pushes them away on the next." },
  train: { c: "#ffb52e" },
  jaws: { c: "#ff8f7a" },
  gap: { c: "#a79bbd" },
  brick: { c: "#d98a6a" },
  shield: { c: "#9fd0ff" },
  pit: { c: "#ff4a63" },
});
TOUCH.bx = 1;

/* ---------- Layouts ---------- */
let bxForce = null; // tools set this to 0, 1 or 2 to see one layout
const { BXALT, BXSECT, bxParts } = (() => {
  const wl = (x, y, a, l, o) => ({ t: "wall", x, y, a, l, ...o }),
  bm = (x, y, r = 19) => ({ t: "bump", x, y, r }),
  gt = (x, y, slide = 0, v = 1, l = 78) => ({ t: "gate", x, y, l, slide, v }),
  kg = (x, y) => ({ t: "keg", x, y, r: 15 }),
  rn = (x, y) => ({ t: "rune", x, y }),
  pr = (x, y) => ({ t: "prism", x, y }),
  kc = (x, y, a = -1.57) => ({ t: "kick", x, y, a }),
  we = (x, y, r, f) => ({ t: "well", x, y, r, f }),
  dr = (x, y, x2, y2, c = 0, orb = 0, v = 1) => ({ t: "portal", x, y, x2, y2, c, orb, v }),
  sg = (x, y, x2, y2) => ({ t: "portal", x, y, x2, y2, amp: 1, orb: 0, v: 1 }),
  fp = (side, y, l = 96) => ({ t: "flip", x: side < 0 ? 20 : 370, y, a: side < 0 ? 0.36 : Math.PI - 0.36, l }),
  sl = (...c) => ({ t: "rail", x: c[0][0], y: c[0][1], c }),
  vl = (x, y, l) => ({ t: "veil", x, y, l }),
  bt = (x, y, k = 1) => ({ t: "sw", x, y, r: 16, k }),
  gn = (x, y, a, k = 1) => ({ t: "gun", x, y, r: 20, a, k }),
  fa = (x, y, R = 62, a = 1.57) => ({ t: "flail", x, y, R, a, br: 17 }),
  rt = (x, y, a = 0, l = 84) => wl(x, y, a, l, { tick: 0.785, ta: a, wd: 0 }),
  tm = (trk, v, l = 66) => wl(trk[0][0], trk[0][1], 0, l, { trk, v }),
  // new pieces
  br = (x, y, l = 80) => ({ t: "bx", bx: "bridge", x, y, l, op: 0, oa: 0 }), // drawbridge, l is one half of it
  rg = (a, b, c) => ({ t: "bx", bx: "rings", x: b[0], y: b[1], pt: [a, b, c] }), // three rings to fly through
  ca = (x, y, R = 60, v = 0.9, n = 3) => ({ t: "bx", bx: "wheel", x, y, R, v, n }), // carousel of n small platforms
  bk = (x, y, x2, y2, a = 0, l = 84) => wl(x, y, a, l, { bx: "blink", x2, y2 }), // platform with two homes
  vn = (x, y, a = -1.57, l = 90) => ({ t: "bx", bx: "vine", x, y, a, l }), // slingshot, a is where it throws
  fn = (x, y, v = 1.1) => ({ t: "bx", bx: "funnel", x, y, v }), // x, y is the middle of its mouth
  bu = (x, y, a = 0) => wl(x, y, a, 56, { bx: "burst", lv: 0 }), // growing wall
  sp = (a, b, c, d, k = 5) => [
    { t: "portal", bx: "swap", x: a[0], y: a[1], x2: b[0], y2: b[1], c: 0, k, orb: 0, v: 1 },
    { t: "portal", bx: "swap", x: c[0], y: c[1], x2: d[0], y2: d[1], c: 1, k, orb: 0, v: 1 },
  ], // two pairs that swap partners
  ss = (x, y, sd = 1, l = 116) => ({ t: "bx", bx: "saw", x, y, l, ew: sd, sa: sd * 0.32 }), // seesaw, its stone at side sd
  pw = (x, y, R = 46) => ({ t: "bx", bx: "paddle", x, y, R, pa: 0.4, av: 0 }),
  st = (x, y, r = 150, f = 1500, o = 34, v = 0.8) => ({ t: "well", bx: "star", x, y, r, f, o, v });

/* Two more layouts for every stage, by world. They keep the stage's name, length and rules (wind, ice and so on),
   so each one stays true to its name. t is the hint shown on arrival. */
const BXALT = {
  Gloomwood: [
    [
      { t: "Every bounce adds damage.", o: [wl(195, 0.38, 0, 90), wl(80, 0.62, 0.5, 80), wl(310, 0.62, -0.5, 80), gt(195, 0.56, 0, 1, 80)] },
      { t: "Every bounce adds damage.", o: [bm(195, 0.4, 20), wl(70, 0.5, -0.5, 80), wl(320, 0.5, 0.5, 80), gt(195, 0.62, 60, 0.8, 80)] },
    ],
    [
      { t: "Mushrooms fling spells back twice as angry.", o: [bm(110, 0.3, 20), bm(280, 0.3, 20), bm(195, 0.46, 22), bm(70, 0.64, 18), bm(320, 0.64, 18), wl(195, 0.72, 0, 76)] },
      { t: "Mushrooms fling spells back twice as angry.", o: [ca(195, 0.36, 62, 0.8), bm(66, 0.3, 19), bm(324, 0.3, 19), bm(100, 0.66, 20), bm(290, 0.66, 20)] },
    ],
    [
      { t: "Every hit opens the drawbridge further.", o: [br(195, 0.4, 62), wl(46, 0.3, 0.7, 50), wl(344, 0.3, -0.7, 50), vn(195, 0.74, -1.57, 90), bm(72, 0.6, 18), bm(318, 0.6, 18)] },
      { t: "Slingshot vines fling a spell where the arrow points.", o: [vn(80, 0.7, -1.2, 86), vn(310, 0.7, -1.94, 86), wl(195, 0.32, 0, 96), gt(195, 0.48, 50, 1), kg(90, 0.42), kg(300, 0.42)] },
    ],
    [
      { t: "These portals swap partners after every cast.", o: [...sp([70, 0.7], [320, 0.18], [320, 0.7], [70, 0.18]), bm(195, 0.36, 20), wl(195, 0.56, 0, 80), wl(195, 0.8, 0, 60)] },
      { t: "What goes in one ring comes out the other.", o: [dr(195, 0.7, 195, 0.14, 0, 40, 0.8), dr(60, 0.46, 330, 0.46, 1), wl(110, 0.3, 0.5, 80), wl(280, 0.3, -0.5, 80), bk(110, 0.6, 280, 0.6)] },
    ],
    [
      { t: "", o: [bm(195, 0.46, 22), vn(76, 0.72, -1.25, 86), vn(314, 0.72, -1.89, 86), wl(60, 0.44, 0.6, 74), wl(330, 0.44, -0.6, 74)] },
      { t: "", o: [br(195, 0.5, 70), fp(-1, 0.74), fp(1, 0.74), bm(56, 0.42, 18), bm(334, 0.42, 18)] },
    ],
  ],
  Frostspire: [
    [
      { t: "Ice walls shatter after a few hits.", o: [wl(120, 0.3, 0, 84, { hp: 6 }), wl(270, 0.3, 0, 84, { hp: 6 }), wl(66, 0.48, 0, 84, { hp: 6 }), wl(195, 0.48, 0, 84, { hp: 6 }), wl(324, 0.48, 0, 84, { hp: 6 }), fn(195, 0.78)] },
      { t: "Ice walls shatter after a few hits.", o: [bk(100, 0.36, 290, 0.36, 0, 90), wl(195, 0.24, 0, 84, { hp: 6 }), wl(90, 0.56, 0.4, 80, { hp: 6 }), wl(300, 0.56, -0.4, 80, { hp: 6 }), kc(195, 0.72), kg(195, 0.48)] },
    ],
    [
      { t: "The wind bends every spell to the right.", o: [pw(120, 0.42), bm(320, 0.3, 20), wl(230, 0.62, -0.3, 86), wl(80, 0.2, 0.4, 80), vn(300, 0.76, -1.9, 86)] },
      { t: "The wind bends every spell to the right.", o: [wl(330, 0.24, 1.2, 80), wl(330, 0.5, 1.2, 80), fn(110, 0.74), bm(180, 0.36, 20), gt(200, 0.5, 60, 1)] },
    ],
    [
      { t: "Ice slides carry a spell up the board and make it 25% stronger.", o: [sl([330, 0.9], [330, 0.62], [80, 0.44], [72, 0.08]), bm(280, 0.3, 20), bk(120, 0.72, 270, 0.2, 0, 84), wl(190, 0.2, -0.3, 76, { hp: 5 })] },
      { t: "Ice slides carry a spell up the board and make it 25% stronger.", o: [sl([50, 0.9], [44, 0.6], [150, 0.36], [160, 0.06]), sl([340, 0.9], [346, 0.6], [240, 0.36], [230, 0.06]), ca(195, 0.68, 54, 1), wl(66, 0.26, 0.5, 74, { hp: 5 }), wl(324, 0.26, -0.5, 74, { hp: 5 })] },
    ],
    [
      { t: "Everyone wears ice. The first hit only cracks it.", o: [ca(195, 0.34, 66, 1), gt(195, 0.56, 80, 1.1, 70), wl(70, 0.6, 0.6, 80), wl(320, 0.6, -0.6, 80), dr(50, 0.76, 340, 0.2, 0)] },
      { t: "Everyone wears ice. The first hit only cracks it.", o: [bk(90, 0.3, 300, 0.5), bk(300, 0.3, 90, 0.5), gt(195, 0.4, 0, 1, 74), wl(195, 0.64, 0, 90, { slide: 90, v: 1.1 }), fn(195, 0.84)] },
    ],
    [
      { t: "", o: [fn(100, 0.82), fn(290, 0.82), wl(195, 0.46, 0, 104, { spin: 0.8 }), wl(195, 0.7, 0, 70, { hp: 6 })] },
      { t: "", o: [sl([195, 0.92], [195, 0.7], [70, 0.52], [80, 0.24]), bk(300, 0.42, 300, 0.68, 0, 70), bm(200, 0.4, 20), kc(320, 0.82, -1.8)] },
    ],
  ],
  Cinderforge: [
    [
      { t: "Spells that cross a rune hit three times as hard.", o: [rn(195, 0.5), rn(76, 0.3), rn(314, 0.3), pw(110, 0.62), pw(280, 0.62), wl(195, 0.3, 0, 96), wl(195, 0.82, 0, 76)] },
      { t: "Spells that cross a rune hit three times as hard.", o: [rn(80, 0.68), rn(310, 0.68), rn(195, 0.2), br(195, 0.38, 80), bu(195, 0.62), bm(60, 0.42, 18), bm(330, 0.42, 18)] },
    ],
    [
      { t: "The platforms ride around in a circle. Bounce off them on the way.", o: [ca(110, 0.28, 50, 1.1), ca(280, 0.64, 50, -1.1), bm(280, 0.28, 20), bm(110, 0.64, 20), gt(195, 0.46, 0, 1, 56)] },
      { t: "Trams ride a track around the board. Bounce off them on the way.", o: [tm([[70, 0.16], [320, 0.16], [320, 0.42], [70, 0.42]], 90), tm([[320, 0.56], [70, 0.56], [70, 0.8], [320, 0.8]], 90), rn(195, 0.29), bu(195, 0.68)] },
    ],
    [
      { t: "They move faster here. Hit the red button to fire the cannons.", o: [bt(80, 0.76), bt(310, 0.76), gn(195, 0.62, -1.57), wl(90, 0.44, 0.4, 84), wl(300, 0.44, -0.4, 84), rn(195, 0.36), wl(195, 0.84, 0, 70)] },
      { t: "They move faster here. Hit the high end of the seesaw to throw its stone.", o: [ss(105, 0.68, -1), ss(285, 0.68, 1), rn(195, 0.52), wl(195, 0.34, 0, 96), gt(195, 0.44, 40, 1.2), wl(60, 0.36, 0.8, 70), wl(330, 0.36, -0.8, 70)] },
    ],
    [
      { t: "Barrels everywhere. Start a chain.", o: [kg(70, 0.24), kg(130, 0.32), kg(195, 0.38), kg(260, 0.32), kg(320, 0.24), bu(110, 0.56), bu(280, 0.56), kg(195, 0.62), wl(195, 0.76, 0, 84)] },
      { t: "Barrels everywhere. Start a chain.", o: [pw(195, 0.44), kg(80, 0.34), kg(310, 0.34), kg(80, 0.56), kg(310, 0.56), kg(195, 0.24), kg(195, 0.64), bm(66, 0.74, 18), bm(324, 0.74, 18)] },
    ],
    [
      { t: "", o: [ss(100, 0.7, -1), ss(290, 0.7, 1), rn(195, 0.5), bm(80, 0.42, 20), bm(310, 0.42, 20), wl(195, 0.38, 0, 84)] },
      { t: "", o: [bt(195, 0.82), gn(56, 0.62, -1.1), gn(334, 0.62, -2.04), bu(195, 0.42), rn(84, 0.4), rn(306, 0.4), gt(195, 0.6, 50, 1.2)] },
    ],
  ],
  "Starless Court": [
    [
      { t: "Prisms turn one spell into three.", o: [pr(195, 0.6), pr(80, 0.3), pr(310, 0.3), bk(110, 0.44, 280, 0.44, 0, 76), wl(50, 0.66, 0.9, 60), wl(340, 0.66, -0.9, 60), gt(195, 0.22, 60, 1)] },
      { t: "Prisms turn one spell into three.", o: [pr(110, 0.7), pr(280, 0.7), ca(195, 0.42, 54, 0.9), wl(50, 0.4, 0.9, 60), wl(340, 0.4, -0.9, 60), gt(195, 0.2, 60, 1)] },
    ],
    [
      { t: "Gravity bends everything toward the middle.", o: [we(195, 0.46, 150, 1500), ...sp([50, 0.7], [340, 0.2], [340, 0.7], [50, 0.2]), wl(195, 0.18, 0, 90), wl(195, 0.76, 0, 90, { slide: 80, v: 1 })] },
      { t: "The star pulls spells in on one cast and pushes them away on the next.", o: [st(195, 0.42, 160, 1600, 0), wl(64, 0.6, 0.6, 80), wl(326, 0.6, -0.6, 80), wl(64, 0.22, -0.6, 80), wl(326, 0.22, 0.6, 80), gt(195, 0.72, 90, 1.2)] },
    ],
    [
      { t: "These portals swap partners after every cast.", o: [...sp([60, 0.78], [330, 0.2], [330, 0.78], [60, 0.2]), sg(195, 0.66, 195, 0.12), wl(110, 0.46, 0.5, 80), wl(280, 0.46, -0.5, 80), wl(195, 0.36, 0, 70, { slide: 70, v: 1.2 })] },
      { t: "Gold star gates make a spell 50% stronger on every trip.", o: [sg(195, 0.8, 90, 0.3), sg(60, 0.56, 330, 0.12), dr(330, 0.7, 60, 0.16, 1, 26, 0.9), wl(230, 0.46, 0.3, 90), bk(140, 0.68, 290, 0.32, 0, 76)] },
    ],
    [
      { t: "Elites only. They all carry loot.", o: [st(195, 0.4, 140, 1300, 26), pr(195, 0.64), wl(66, 0.3, 0.6, 80), wl(324, 0.3, -0.6, 80), wl(80, 0.6, 0, 84, { slide: 40, v: 1.1 }), wl(310, 0.78, 0, 84, { slide: 40, v: 1.3 })] },
      { t: "Elites only. They all carry loot.", o: [we(195, 0.3, 120, 1100), rg([120, 0.8], [170, 0.66], [220, 0.52]), pr(300, 0.44), wl(70, 0.46, 0.6, 84), wl(320, 0.66, -0.6, 80), dr(50, 0.7, 340, 0.2, 0)] },
    ],
    [
      { t: "", o: [...sp([60, 0.78], [330, 0.42], [330, 0.78], [60, 0.42]), pr(195, 0.6), wl(195, 0.42, 0, 90), gt(195, 0.76, 50, 1.3)] },
      { t: "", o: [st(195, 0.56, 130, 1300, 30), pr(80, 0.76), pr(310, 0.76), wl(80, 0.42, 0.5, 80), wl(310, 0.42, -0.5, 80), sg(50, 0.6, 340, 0.6)] },
    ],
  ],
  "Clockwork Spire": [
    [
      { t: "Gear arms turn when hit. Six hits wind one up and it bursts.", o: [rt(195, 0.24, 0, 96), rt(90, 0.44, 0.6), rt(300, 0.44, -0.6), pw(195, 0.64), bm(56, 0.7, 18), bm(334, 0.7, 18)] },
      { t: "Hit the paddle wheel to spin it. A fast wheel makes your spell stronger.", o: [pw(100, 0.3), pw(290, 0.3), pw(195, 0.52), rt(84, 0.66, 0.4, 76), rt(306, 0.66, -0.4, 76)] },
    ],
    [
      { t: "Swinging gates copy whatever flies through.", o: [gt(195, 0.18, 80, 1.6), gt(195, 0.44, 80, 1.9), gt(195, 0.7, 80, 1.3), ss(100, 0.57, -1, 104), ss(290, 0.31, 1, 104)] },
      { t: "Swinging gates copy whatever flies through.", o: [gt(195, 0.24, 80, 1.5), gt(195, 0.68, 80, 1.8), ca(195, 0.46, 46, 1.4), vn(66, 0.8, -1.2, 80), vn(324, 0.8, -1.94, 80)] },
    ],
    [
      { t: "Lifts on both sides, a carousel in the middle.", o: [wl(62, 0.44, 0, 64, { rise: 0.18, v: 1.3 }), wl(328, 0.44, 0, 64, { rise: 0.18, v: 1.6 }), ca(195, 0.36, 50, 1.2), kc(195, 0.72)] },
      { t: "Three lifts, never in step.", o: [wl(80, 0.42, 0, 80, { rise: 0.15, v: 1.1 }), wl(195, 0.42, 0, 80, { rise: 0.15, v: 1.5 }), wl(310, 0.42, 0, 80, { rise: 0.15, v: 1.9 }), fn(195, 0.86), bm(56, 0.7, 18), bm(334, 0.7, 18)] },
    ],
    [
      { t: "Launchers feed launchers.", o: [kc(195, 0.8), kc(80, 0.56, -0.9), kc(310, 0.56, -2.24), rn(195, 0.42), rt(195, 0.24, 0, 100), wl(60, 0.36, 0.8, 80), wl(330, 0.36, -0.8, 80)] },
      { t: "Vines feed launchers.", o: [vn(80, 0.8, -1.15, 88), vn(310, 0.8, -1.99, 88), kc(195, 0.56), pw(195, 0.32, 40), bm(60, 0.42, 18), bm(330, 0.42, 18), rn(195, 0.7)] },
    ],
    [
      { t: "", o: [pw(195, 0.46), rt(70, 0.6, 0.4, 84), rt(320, 0.6, -0.4, 84), gt(195, 0.66, 110, 1.4), ss(195, 0.82, 1)] },
      { t: "", o: [ca(105, 0.46, 54, 1.2), ca(285, 0.46, 54, -1.2), rt(195, 0.66, 0, 96), gt(195, 0.8, 100, 1.5)] },
    ],
  ],
  "Bloodmoon Keep": [
    [
      { t: "The keep is falling apart. Shoot through it.", o: [br(195, 0.5, 90), wl(60, 0.5, 0, 74, { hp: 5 }), wl(330, 0.5, 0, 74, { hp: 5 }), wl(120, 0.3, 0, 96, { hp: 5 }), wl(270, 0.3, 0, 96, { hp: 5 }), kg(195, 0.4), kg(195, 0.7)] },
      { t: "This wall grows with every hit. The sixth hit bursts it.", o: [bu(100, 0.52), bu(290, 0.52), wl(195, 0.34, 0, 100, { hp: 5 }), wl(70, 0.24, 0, 90, { hp: 5 }), wl(320, 0.24, 0, 90, { hp: 5 }), gt(195, 0.7, 90, 1.2)] },
    ],
    [
      { t: "Two moons, two pulls.", o: [we(290, 0.32, 130, 1200), we(100, 0.62, 130, 1200), ca(110, 0.28, 46, 1), wl(290, 0.62, 0.6, 84), pr(195, 0.47)] },
      { t: "The moons pull on one cast and push on the next.", o: [st(100, 0.4, 130, 1300, 22), st(290, 0.62, 130, 1300, 22, -0.8), wl(290, 0.36, 0.5, 80), wl(100, 0.66, -0.5, 80), pr(195, 0.24)] },
    ],
    [
      { t: "Climb it one ledge at a time.", o: [wl(320, 0.16, -0.3, 86), wl(230, 0.32, -0.3, 86), wl(140, 0.48, -0.3, 86), vn(70, 0.66, -1.2, 86), fp(1, 0.8), ...sp([50, 0.2], [330, 0.62], [340, 0.4], [60, 0.84])] },
      { t: "Climb it one ledge at a time.", o: [bk(80, 0.2, 80, 0.36, 0.2, 84), bk(195, 0.36, 195, 0.52, 0.2, 84), bk(310, 0.52, 310, 0.68, 0.2, 84), fn(110, 0.8), bm(310, 0.24, 18)] },
    ],
    [
      { t: "Hit the iron ball and it swings around its post, crushing enemies.", o: [fa(105, 0.36, 60), fa(285, 0.62, 60, -1.57), wl(290, 0.28, 0, 96, { spin: 1.8 }), wl(96, 0.7, 0, 96, { spin: -1.8 }), kg(195, 0.5)] },
      { t: "Hit the iron ball and it swings around its post, crushing enemies.", o: [fa(195, 0.62, 74), pw(80, 0.36), pw(310, 0.36), wl(195, 0.24, 0, 100, { spin: 2 }), kg(50, 0.6), kg(340, 0.6), bm(195, 0.84, 17)] },
    ],
    [
      { t: "", o: [bu(195, 0.52), gt(195, 0.82, 110, 1.4), fa(195, 0.68, 56), wl(60, 0.36, 0.7, 80), wl(330, 0.36, -0.7, 80), pr(80, 0.62), pr(310, 0.62)] },
      { t: "", o: [br(195, 0.42, 66), ss(195, 0.7, 1, 104), pr(80, 0.62), pr(310, 0.62), gt(195, 0.84, 100, 1.4)] },
    ],
  ],
};
// three more sections for every world
const BXSECT = {
  Gloomwood: [
    [br(195, 0.5, 86), vn(76, 0.78, -1.2, 86), vn(314, 0.78, -1.94, 86), bm(195, 0.24, 20), bm(70, 0.3, 16), bm(320, 0.3, 16)],
    [rg([90, 0.84], [130, 0.7], [170, 0.56]), rg([300, 0.5], [260, 0.36], [220, 0.22]), wl(310, 0.72, -0.4, 84), wl(80, 0.32, 0.4, 84)],
    [...sp([66, 0.76], [324, 0.22], [324, 0.76], [66, 0.22]), ca(195, 0.48, 60, 0.8), bm(195, 0.84, 18)],
  ],
  Frostspire: [
    [fn(110, 0.82), fn(280, 0.42), wl(280, 0.72, 0, 90, { hp: 5 }), wl(100, 0.44, 0, 90, { hp: 5 }), bm(110, 0.18, 19)],
    [bk(80, 0.24, 80, 0.5), bk(195, 0.5, 195, 0.24), bk(310, 0.24, 310, 0.5), wl(120, 0.74, 0.3, 80, { hp: 5 }), wl(270, 0.74, -0.3, 80, { hp: 5 })],
    [ca(195, 0.4, 74, 0.9, 4), sl([350, 0.92], [352, 0.6], [330, 0.1]), vn(80, 0.76, -1.2, 90), wl(60, 0.24, 0.4, 76, { hp: 5 })],
  ],
  Cinderforge: [
    [ss(100, 0.72, -1), ss(290, 0.44, 1), rn(195, 0.56), bm(90, 0.34, 19), bm(300, 0.76, 19), wl(195, 0.2, 0, 90)],
    [bu(105, 0.3), bu(285, 0.3), bu(195, 0.62), kg(60, 0.5), kg(330, 0.5), kg(195, 0.42), vl(195, 0.84, 160)],
    [pw(195, 0.34), tm([[70, 0.56], [320, 0.56], [320, 0.8], [70, 0.8]], 100), bt(195, 0.68), gn(60, 0.3, -0.9), gn(330, 0.3, -2.24)],
  ],
  "Starless Court": [
    [st(195, 0.5, 160, 1500, 30), sg(60, 0.8, 330, 0.16), pr(66, 0.36), pr(324, 0.66), wl(195, 0.16, 0, 80)],
    [...sp([80, 0.82], [310, 0.5], [310, 0.82], [80, 0.5]), bk(110, 0.3, 280, 0.3), pr(195, 0.64), rn(195, 0.14)],
    [rg([280, 0.86], [230, 0.72], [180, 0.58]), rg([80, 0.44], [130, 0.3], [180, 0.16]), we(310, 0.34, 110, 1100), wl(80, 0.7, 0.5, 84)],
  ],
  "Clockwork Spire": [
    [pw(100, 0.24), pw(290, 0.24), rt(195, 0.46, 0, 96), pw(100, 0.7), pw(290, 0.7)],
    [ca(120, 0.32, 60, 1.3), ca(270, 0.66, 60, -1.3), ss(290, 0.34, 1, 110), ss(100, 0.66, -1, 110)],
    [br(195, 0.24, 80), gt(195, 0.42, 120, 1.6), br(195, 0.6, 80), vn(195, 0.84, -1.57, 100)],
  ],
  "Bloodmoon Keep": [
    [br(195, 0.4, 90), bu(80, 0.66), bu(310, 0.66), kg(195, 0.24), kg(195, 0.54), wl(60, 0.2, 0, 80, { hp: 5 }), wl(330, 0.2, 0, 80, { hp: 5 })],
    [fa(195, 0.32, 64), ss(90, 0.7, -1), ss(300, 0.7, 1), bk(60, 0.16, 330, 0.5, 0, 80)],
    [st(110, 0.34, 130, 1300, 24), pw(290, 0.3), ...sp([60, 0.82], [330, 0.56], [330, 0.82], [60, 0.6]), wl(195, 0.68, 0, 100, { spin: 1.8 })],
  ],
};
// what a twist adds to screen j of n. first marks what the rest of the board has to make room for
function bxParts(j, n) {
  const L = [],
    m = j % 2 ? 1 : -1,
    big = (...q) => L.push(...q.map((o) => ({ ...o, tws: 1 }))),
    row = (bx, y, o) => big({ t: "bx", bx, x: 195, y, ...o });
  if (tw("bxghost")) L.push(wl(195 + m * 80, 0.3, 0.3 * m, 92), wl(195 - m * 80, 0.56, -0.3 * m, 92), wl(195 + m * 50, 0.8, 0, 92));
  if (tw("bxturn")) L.push(wl(195 - m * 90, 0.24, 0, 92), wl(195 + m * 90, 0.56, 1.57, 92));
  if (tw("bxswap")) L.push(...sp([80, 0.78], [310, 0.3], [310, 0.78], [80, 0.3], 6), ...sp([195, 0.62], [60, 0.1], [195, 0.44], [330, 0.1], 7));
  if (tw("bxrings")) L.push(rg([195 - m * 110, 0.9], [195 - m * 60, 0.76], [195 - m * 10, 0.62]), rg([195 + m * 120, 0.5], [195 + m * 70, 0.36], [195 + m * 20, 0.22]));
  if (tw("bxstar")) L.unshift(st(195 + m * 30, 0.45, 190, 1700, 46, 0.7 * m));
  if (tw("bxbridges")) big(br(195, 0.36, 108));
  if (tw("bxbricks")) for (let i = 0; i < 5; i++) big(wl(39 + i * 78, 0.42, 0, 54, { bx: "brick", hp: 1 }));
  if (tw("bxjaws")) row("jaws", 0.42, { v: 1.3 + (j % 3) * 0.2, ph: j * 1.5 });
  if (tw("bxgap")) row("gap", 0.4, { x: bxHole(0), g: 84 });
  if (tw("bxsink")) for (let i = 0; i < 2; i++) L.push({ t: "bx", bx: "pit", x: rr(40, 350), y: 0.1 + i * 0.42 + rr(0, 0.28), r: 24 });
  if (tw("bxtrain") && !j) big({ t: "bx", bx: "train", x: 195, y: 0.5, v: 70 });
  return L;
}
return { BXALT, BXSECT, bxParts };
})();
WORLDS.forEach((w, i) => SECT[i] && SECT[i].push(...(BXSECT[w.n] || [])));

// the stage as you find it on this visit: run.bxa is 0 for the first layout, 1 or 2 for the others
let bxAt, bxGot, bxNo;
function bxStage(s) {
  const a = run.bxa | 0;
  if (!a) return s;
  if (bxAt == s && bxNo == a) return bxGot;
  const q = BXALT[world().n]?.[run.st % 5]?.[a - 1];
  bxAt = s;
  bxNo = a;
  return (bxGot = q ? { ...s, t: q.t, o: q.o } : s);
}
const bxPick = () => (run.bxa = bxForce ?? ((R() * 3) | 0)),
  bxAny = () => any([...WORLDS.flatMap((q) => q.stages.filter((z) => !z.boss)), ...Object.values(BXALT).flatMap((w) => w.slice(0, 4).flat())]).o,
  bxBig = () => ["bxbridges", "bxbricks", "bxjaws", "bxgap", "bxtrain"].some(tw);

/* ---------- Building ---------- */
const BXH = 64, // how far a funnel reaches from its mouth to its spout
  BXW = 58, // half the width of that mouth
  BXN = 15; // half the width of the spout
const bxHole = (r) => [90, 300, 195, 60, 330, 140, 250][r % 7]; // where the gap in the wall is on cast r
function bxPut(q, o, f, X, y) {
  if (q.bx == "rings") {
    q.p = q.pt.flatMap(([a, b]) => [X(a), y(b)]);
    delete q.pt;
  }
  if (q.bx == "saw" && f) {
    q.ew = -q.ew;
    q.sa = -q.sa;
  }
  if (q.bx == "gap") q.x = bxHole(0); // the same for every screen, so the way through is a straight one
  if (q.bx == "train") {
    q.y = (FT + K) / 2;
    q.n = Math.max(4, Math.round(LEN * 2));
  }
}
// changes that belong to a whole twist, once the board is tidy
function bxDress() {
  let i = 0;
  for (const q of objs)
    if (q.t == "wall" && !q.bx && !q.tick) {
      if (tw("bxghost")) q.off = i % 2;
      if (tw("bxturn") && !q.slide && !q.rise && !q.spin && !q.trk) ((q.qt = 1), FEET.delete(q));
      i++;
    }
}
// the room a piece takes up. Returns 1 when it is all listed
function bxFeet(q, L, row, x, y) {
  const k = q.bx;
  if (q.qt) {
    row(x, y, q.a, q.l, 9);
    row(x, y, q.a + Math.PI / 2, q.l, 9);
    return 1;
  }
  if (k == "blink") {
    row(x, y, q.a, q.l, 9);
    row(q.x20, q.y20, q.a, q.l, 9);
  } else if (k == "burst") row(x, y, q.a, 142, 9);
  else if (k == "bridge") {
    row(x, y, 0, q.l * 2, 9);
    for (const a of [0.7, 1.4])
      for (const d of [-1, 1]) for (let i = 8; i < q.l; i += 14) L.push([x + d * (q.l - Math.cos(a) * i), y - Math.sin(a) * i, 9]);
  } else if (k == "rings") for (let i = 0; i < 6; i += 2) L.push([q.p[i], q.p[i + 1], 26]);
  else if (k == "wheel") L.push([x, y, q.R + 34]);
  else if (k == "vine") row(x, y, q.a + Math.PI / 2, q.l, 9);
  else if (k == "funnel") {
    for (let i = 0; i <= 4; i++) for (const d of [-1, 1]) L.push([x + (d * (BXW * (4 - i) + BXN * i)) / 4, y - (BXH * i) / 4, 9]);
    L.push([x, y - BXH - 12, 16], [x, y - 20, 34]);
  } else if (k == "saw") for (const a of [-0.32, 0.32]) row(x, y, a, q.l, 9);
  else if (k == "paddle") L.push([x, y, q.R + 9]);
  else if (k == "star") L.push([x, y, 28 + q.o]);
  else if (k == "jaws" || k == "gap") row((XL + XR) / 2, y, 0, XR - XL - 20, 9);
  else if (k == "pit") L.push([x, y, q.r + 3]);
  else if (k == "train") {
    const [l, t, r, b] = bxLoop();
    row((l + r) / 2, t, 0, r - l, 10);
    row((l + r) / 2, b, 0, r - l, 10);
    for (let v = t; v < b; v += 18) L.push([l, v, 10], [l - 20, v, 8], [l + 20, v, 8], [r, v, 10], [r - 20, v, 8], [r + 20, v, 8]);
  } else return 0;
  return 1;
}

/* ---------- Moving ---------- */
const bxLoop = () => [XL + 36, FT + 44, XR - 36, K - 118]; // the track of the long train
const bxCar = [0, 0];
// where car i of the train is now
function bxCarAt(q, i) {
  const [l, t, r, b] = bxLoop(),
    w = r - l,
    h = b - t,
    p = 2 * (w + h);
  let d = (((OT * q.v + (i * p) / q.n) % p) + p) % p;
  if (d < h) return ((bxCar[0] = l), (bxCar[1] = b - d), bxCar);
  if ((d -= h) < w) return ((bxCar[0] = l + d), (bxCar[1] = t), bxCar);
  if ((d -= w) < h) return ((bxCar[0] = r), (bxCar[1] = t + d), bxCar);
  return ((bxCar[0] = r - d + h), (bxCar[1] = b), bxCar);
}
const bxJaw = (q) => 52 + 56 * (1 + Math.sin(OT * q.v + q.ph)), // half the opening between two doors
  bxSpout = (q) => Math.sin(OT * q.v) * 0.55; // where a funnel's spout points, 0 is straight up
function bxMove(o, dt) {
  const e = Math.min(1, dt * 12);
  if (o.bx == "bridge") o.oa += (o.op * 0.36 - o.oa) * e;
  if (o.bx == "saw") o.sa += (o.ew * 0.32 - o.sa) * e;
  if (o.bx == "paddle" && o.av) {
    o.pa += o.av * dt;
    o.av *= Math.pow(mode == "fire" ? 0.62 : 0.03, dt);
    if (Math.abs(o.av) < 0.2) o.av = 0;
  }
  if (o.bx == "star" && o.o) {
    o.x = o.x0 + Math.cos(OT * o.v) * o.o;
    o.y = o.y0 + Math.sin(OT * o.v) * o.o;
  }
}
// before you aim, everything is at rest, so the aim line is right
function bxRest(o) {
  o.cd = 0;
  if (o.bx == "bridge") o.op = o.oa = 0;
  if (o.bx == "burst") o.f = 0;
  if (o.bx == "saw") ((o.f = 0), (o.sa = o.ew * 0.32));
  if (o.bx == "paddle") ((o.av = 0), (o.pa = 0.4));
}

/* ---------- Spells meeting pieces ----------
   bxTouch only changes the spell, like touch() in boards.js, because the aim line runs through it too. */
// a bar with round ends, the same maths as a wall
function bxBar(o, x, y, a, l) {
  const m = l / 2 + HT + o.r;
  if (Math.abs(x - o.x) > m || Math.abs(y - o.y) > m) return 0;
  const c = Math.cos(a),
    s = Math.sin(a),
    t = cl((o.x - x) * c + (o.y - y) * s, -l / 2, l / 2),
    dx = o.x - x - c * t,
    dy = o.y - y - s * t,
    d = hyp(dx, dy);
  if (d > o.r + HT || d < 0.001 || !refl(o, dx / d, dy / d)) return 0;
  o.x = x + c * t + (dx / d) * (o.r + HT + 0.2);
  o.y = y + s * t + (dy / d) * (o.r + HT + 0.2);
  return 1;
}
function bxTouch(o, q) {
  const k = q.bx;
  let c = 0;
  if (k == "bridge") {
    const l = q.l - 3,
      a = Math.cos(q.oa),
      s = Math.sin(q.oa);
    c = bxBar(o, q.x - q.l + (a * l) / 2, q.y - (s * l) / 2, -q.oa, l) || bxBar(o, q.x + q.l - (a * l) / 2, q.y - (s * l) / 2, q.oa, l);
  } else if (k == "wheel") {
    if (Math.abs(o.x - q.x) > q.R + 50 || Math.abs(o.y - q.y) > q.R + 30) return 0;
    for (let i = 0; i < q.n && !c; i++) {
      const a = OT * q.v + (i * TAU) / q.n;
      c = bxBar(o, q.x + Math.cos(a) * q.R, q.y + Math.sin(a) * q.R, 0, 44);
    }
  } else if (k == "vine") {
    if (o.kt > 0) return 0;
    const ca = Math.cos(q.a),
      sa = Math.sin(q.a),
      dx = o.x - q.x,
      dy = o.y - q.y;
    if (Math.abs(dx * ca + dy * sa) > o.r + 5 || Math.abs(dy * ca - dx * sa) > q.l / 2 + 4) return 0;
    const v = hyp(o.vx, o.vy);
    o.vx = ca * v;
    o.vy = sa * v;
    o.kt = 0.35;
    c = 1;
  } else if (k == "funnel") {
    if (!(o.rc > 0) && o.vy < 0 && o.y < q.y + 8 && o.y > q.y - 16 && Math.abs(o.x - q.x) < BXW - 4) {
      // carried up to the spout and out the way it points
      const a = bxSpout(q),
        n = Math.max(2, Math.round(hyp(q.x - o.x, q.y - BXH - o.y) / 8)),
        p = [];
      for (let i = 0; i <= n; i++) p.push(o.x + ((q.x - o.x) * i) / n, o.y + ((q.y - BXH - o.y) * i) / n);
      for (let i = 1; i < 4; i++) p.push(q.x + Math.sin(a) * i * 8, q.y - BXH - Math.cos(a) * i * 8);
      o.rl = { p };
      o.rs = 0;
      o.slid = q;
      return 0;
    }
    if (o.rc > 0 && o.vy < 0) return 0; // just out of the spout
    const x = (BXW + BXN) / 2,
      a = Math.atan2(BXH, BXW - BXN),
      l = hyp(BXH, BXW - BXN) - 8;
    c = bxBar(o, q.x - x, q.y - BXH / 2, -a, l) || bxBar(o, q.x + x, q.y - BXH / 2, a, l);
  } else if (k == "saw") c = bxBar(o, q.x, q.y, q.sa, q.l);
  else if (k == "paddle") c = bxBar(o, q.x, q.y, q.pa, q.R * 2) || bxBar(o, q.x, q.y, q.pa + Math.PI / 2, q.R * 2);
  else if (k == "jaws") {
    if (Math.abs(o.y - q.y) > o.r + HT) return 0;
    const g = bxJaw(q),
      m = (XL + XR) / 2;
    c = bxBar(o, m - g - 90, q.y, 0, 180 - HT * 2) || bxBar(o, m + g + 90, q.y, 0, 180 - HT * 2);
  } else if (k == "gap") {
    if (Math.abs(o.y - q.y) > o.r + HT) return 0;
    const a = q.x - q.g - HT,
      b = q.x + q.g + HT;
    c = (a > XL && bxBar(o, (XL - 20 + a) / 2, q.y, 0, a - XL + 20)) || (b < XR && bxBar(o, (XR + 20 + b) / 2, q.y, 0, XR + 20 - b));
  } else if (k == "train") {
    if (o.y > FT + 90 && o.y < K - 160 && o.x > XL + 90 && o.x < XR - 90) return 0;
    for (let i = 0; i < q.n && !c; i++) {
      const p = bxCarAt(q, i);
      if (Math.abs(p[1] - o.y) < o.r + HT) c = bxBar(o, p[0], p[1], 0, 42);
    }
  } else if (k == "pit") {
    if (hyp(o.x - q.x, o.y - q.y) < q.r) o.sunk = q;
    return 0;
  }
  if (!c) return 0;
  o.bmp = q;
  return 3;
}
// what a piece does when a real spell hits it
function bxHit(s, q) {
  const k = q.bx;
  if (k == "bridge") {
    if (q.op < 4 && (q.cd || 0) < T) {
      q.op++;
      q.cd = T + 0.08;
      sfx("gate", { x: q.x, n: q.op });
      if (q.op == 4) {
        ring(q.x, q.y, 60, "#ffd9a0");
        say("Open", q.x, q.y - 12, "#ffd9a0", 20, 0.7);
      }
    }
  } else if (k == "vine") {
    if (!s.one["v" + q.id]) {
      s.one["v" + q.id] = 1;
      s.pc += 2;
    }
    puff(s.x, s.y, "#8ee05a", 5, 160);
    sfx("launcher", { x: s.x });
  } else if (k == "burst") {
    // twice per cast at most: its shards may set off other walls, and that has to end
    if ((q.f || 0) >= 2) return sfx("block", { x: q.x, v: 0.4 });
    if (++q.lv >= 6) {
      q.lv = 0;
      q.f = (q.f || 0) + 1;
      for (let i = -2; i <= 2; i++) {
        const z = shot(lead(), -Math.PI / 2 + i * 0.3, best() * 0.4 * ovr(), { x: q.x + i * 22, y: q.y - 16, sub: "ball", max: 2, pc: 2 });
        if (z) z.r = 8;
      }
      ring(q.x, q.y, 80, "#ff7a8a", 1);
      puff(q.x, q.y, "#ff7a8a", 16, 260);
      shake = Math.max(shake, 5);
      sfx("boom", { x: q.x });
    } else sfx("crystal", { x: q.x, n: q.lv });
    q.l = q.l0 + q.lv * 14;
  } else if (k == "saw") {
    const e = (s.x - q.x) * q.ew;
    if (e < 6 && (q.f || 0) < 4 && (q.cd || 0) < T) {
      const x = q.x + q.ew * q.l * 0.42,
        y = q.y - 6,
        z = shot(lead(), -Math.PI / 2 - q.ew * 0.12, best() * 1.3 * ovr(), { x, y, sub: "ball", max: 3, pc: 4 });
      if (z) z.r = 11;
      q.f = (q.f || 0) + 1;
      q.cd = T + 0.25;
      q.ew = -q.ew;
      puff(x, y, "#ffd9a0", 8, 200);
      sfx("launcher", { x: q.x });
    } else sfx("block", { x: q.x, v: 0.4 });
  } else if (k == "paddle") {
    const z = (s.x - q.x) * s.vy - (s.y - q.y) * s.vx, // the way the spell is leaving pushes the wheel the other way
      v = Math.abs(q.av);
    q.av = cl(q.av - (Math.sign(z) || 1) * (s.sub ? 1.5 : 3.5), -10, 10);
    pump(s, 1 + v * 0.03);
    puff(s.x, s.y, "#8dffb0", 4, 150);
    sfx("wind", { x: q.x, v: 0.5 });
  } else sfx("gate", { x: s.x });
}
// pieces a spell flies through: called for every real spell as it moves
function bxThrough(s, q) {
  if (q.bx != "rings") return;
  const k = "r" + q.id,
    had = s.one[k] | 0;
  if (had == 7) return;
  for (let i = 0; i < 3; i++)
    if (!(had & (1 << i)) && hyp(s.x - q.p[i * 2], s.y - q.p[i * 2 + 1]) < 22 + s.r * 0.4) {
      const now = (s.one[k] = had | (1 << i));
      q.lit = i;
      q.pop = 0.3;
      sfx("crystal", { x: s.x, n: now == 7 ? 5 : 2 });
      if (now == 7) {
        pump(s, 2);
        ring(s.x, s.y, 60, "#ffd45e", 1);
        say("x2", s.x, s.y - 16, "#ffd45e", 24, 0.8);
        if (!cs.bxr) {
          cs.bxr = 1; // once per cast
          essence(1);
        }
      }
      return;
    }
}
// swallowed by a hole in the floor
function bxSink(s) {
  const q = s.sunk;
  s.sunk = null;
  s.life = 0;
  q.pop = 0.3;
  puff(q.x, q.y, "#ff8a9a", 4, 60);
  sfx("miss", { x: q.x });
}

/* ---------- Between casts ---------- */
const BXC = [114, 262]; // where you stand on the twist that moves you, clear of both buttons
let bxWind = 0; // which way the far half blows, 0 when the twist is off
// settings that follow from the twist and the number of the cast. Safe to call again on resume
function bxRules() {
  const odd = run.r % 2;
  bxWind = tw("bxwinds") ? (odd ? -470 : 470) : 0;
  if (tw("bxcorner")) PX = odd ? BXC[1] : BXC[0];
  if (tw("bxhall")) {
    XL = odd ? 0 : 96;
    XR = odd ? W - 96 : W;
  }
}
const bxBlow = (o) => (o.y < (FT + K) / 2 ? bxWind : -bxWind);
const bxBand = () => (K - TOP) / 3, // rows of the sliding floor, and how far one moves
  bxSlide = (y) => (Math.floor((K - y) / bxBand()) % 2 ? 1 : -1) * 110,
  bxWrap = (x) => (((x - 20) % 350) + 350) % 350 + 20;
function bxReshape() {
  objs = objs.filter((q) => q.bx != "shield"); // from older saves: shields are carried by the enemies now
  const done = new Set();
  for (const q of objs) {
    if (q.bx == "blink") {
      [q.x, q.x2] = [q.x2, q.x];
      [q.y, q.y2] = [q.y2, q.y];
      [q.x0, q.x20] = [q.x20, q.x0];
      [q.y0, q.y20] = [q.y20, q.y0];
      FEET.delete(q);
    }
    if (q.bx == "swap" && !done.has(q)) {
      const o = objs.find((z) => z != q && z.bx == "swap" && z.k == q.k);
      done.add(o);
      if (o)
        for (const k of ["x2", "y2", "x20", "y20"]) {
          const v = q[k];
          q[k] = o[k];
          o[k] = v;
        }
      FEET.delete(q);
      if (o) FEET.delete(o);
    }
    if (q.bx == "star") q.f = -q.f;
    if (q.bx == "saw" && tw("shift")) ((q.ew = -q.ew), (q.sa = -q.sa));
    if (q.off != null) q.off = 1 - q.off;
    if (q.qt) q.a += Math.PI / 2;
    if (q.bx == "brick") q.hp = q.mx;
    if (q.bx == "gap") ((q.x = q.x0 = bxHole(run.r)), FEET.delete(q));
    feet(q);
  }
  const x0 = XL;
  bxRules();
  if (tw("bxhall") && XL != x0) {
    // the whole hall moves over, and everything in it
    const d = XL - x0;
    for (const q of objs) nudge(q, d, 0);
    for (const f of run.foes) f.tx += d;
    moveThings((x) => x + d, same);
  }
  if (tw("bxrows")) bxRows();
  if (tw("bxsink")) for (const q of objs) if (q.bx == "pit") bxDig(q);
}
// every other row of the floor slides left, the rest right, and comes back in on the other side
function bxRows() {
  for (const q of objs) {
    if (q.slide || q.trk || q.t == "rail" || q.t == "flip" || q.l > 200) continue;
    const d = bxSlide(q.y0 ?? q.y),
      o = 34 + (q.orb || 0);
    if (q.t == "portal") {
      q.x = q.x0 = cl(bxWrap(q.x0 + d), o, W - o);
      q.x2 = q.x20 = cl(bxWrap(q.x20 + bxSlide(q.y20)), o, W - o);
      FEET.delete(q);
      feet(q);
      continue;
    }
    // only as far as the piece still fits on the board
    let a = 1e9,
      b = -1e9;
    for (const c of feet(q)) ((a = Math.min(a, c[0] - c[2])), (b = Math.max(b, c[0] + c[2])));
    const m = (a + b) / 2,
      h = (b - a) / 2,
      to = h * 2 > W - 12 ? m : cl(bxWrap(m + d), h + 5, W - h - 5);
    nudge(q, to - m, 0);
    feet(q);
  }
  for (const f of run.foes) if (f.k != "boss") f.tx = cl(bxWrap(f.tx + bxSlide(f.ty)), XL + f.r + 5, XR - f.r - 5);
  objs = tidy(objs);
}
// a hole opens somewhere else, never under an enemy or a piece
function bxDig(q) {
  const y0 = q.y0;
  for (let i = 0; i < 40; i++) {
    const x = rr(XL + 34, XR - 34),
      y = cl(y0 + rr(-90, 90), FT + 40, K - 130);
    q.x = q.y = -999; // so it is not in its own way
    FEET.delete(q);
    if (blocked(x, y, q.r) || run.foes.some((f) => hyp(f.tx - x, f.ty - y) < f.r + q.r + 6)) continue;
    q.x = q.x0 = x;
    q.y = q.y0 = y;
    feet(q);
    return;
  }
  q.x = q.x0;
  q.y = q.y0;
  FEET.delete(q);
  feet(q);
}
