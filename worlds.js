/* Hexbound worlds 7 and 8: Stormcrown and The Unwritten Library. Stages, enemies and old saves.
   Loaded after plug.js. Their rules, board sections and art are in worldfx.js. */
const INF_VW = 99, // S.vw when infinite mode is picked on the home screen: always past the last world
  WDC = "#d8ff6a"; // the colour of lightning in Stormcrown
{
  const wl = (x, y, a, l, o) => ({ t: "wall", x, y, a, l, ...o }),
    pg = (x, y, a, l, k) => ({ t: "wall", x, y, a, l, pg: k }), // a page: solid every other cast
    rod = (x, y, x2, y2) => ({ t: "rod", x, y, x2, y2, r: 15 }),
    bm = (x, y, r = 19) => ({ t: "bump", x, y, r }),
    gt = (x, y, slide, v, l = 80) => ({ t: "gate", x, y, l, slide, v }),
    kc = (x, y, a = -1.57) => ({ t: "kick", x, y, a }),
    pr = (x, y) => ({ t: "prism", x, y }),
    we = (x, y, r, f) => ({ t: "well", x, y, r, f }),
    st = (len, n, t, o, q) => ({ len, n, t, o, ...q });
  WORLDS.push(
    {
      n: "Stormcrown",
      ui: WDC,
      // a boss brings only the first five
      pool: ["grunt", "sparker", "runner", "lode", "buckler", "ghost", "spitter", "rider", "boomer", "brute", "warder"],
      boss: "Old Thunderhead",
      bossT: "Every 8th hit on it calls lightning for 5 times the damage.",
      stages: [
        st(5.7, "Broken Skybridge", "Hit a storm rod and lightning strikes everyone between it and its twin.", [
          rod(56, 0.3, 334, 0.3),
          rod(56, 0.68, 334, 0.54),
          wl(195, 0.42, 0, 84, { slide: 90, v: 1 }),
          bm(195, 0.16, 20),
          wl(195, 0.8, 0, 84, { slide: -90, v: 1.3 }),
        ]),
        st(5.8, "Weathervanes", "A steady wind blows to the left. The vanes spin with it.", [
          wl(100, 0.26, 0, 96, { spin: 1.5 }),
          wl(290, 0.26, 0, 96, { spin: 1.5 }),
          wl(195, 0.48, 0, 104, { spin: -1.2 }),
          rod(70, 0.68, 320, 0.68),
          kc(195, 0.82),
        ], { wind: -320 }),
        st(5.9, "Rising Stones", "The stones rise and fall. Shoot between them.", [
          wl(75, 0.36, 0, 84, { rise: 0.16, v: 1.1 }),
          wl(195, 0.36, 0, 84, { rise: 0.16, v: 1.5 }),
          wl(315, 0.36, 0, 84, { rise: 0.16, v: 1.9 }),
          rod(56, 0.7, 334, 0.82),
          gt(195, 0.62, 100, 1.4),
          { t: "portal", x: 340, y: 0.1, x2: 60, y2: 0.58, c: 0, orb: 18, v: 1 },
        ]),
        st(6, "Eye of the Storm", "Spells bend toward the eye. The rods wait around it.", [
          we(195, 0.42, 150, 1500),
          rod(60, 0.18, 60, 0.66),
          rod(330, 0.18, 330, 0.66),
          bm(195, 0.14, 18),
          wl(120, 0.78, 0.5, 86),
          wl(270, 0.78, -0.5, 86),
        ]),
        st(6.1, "The Thunder Throne", "", [
          rod(60, 0.4, 330, 0.4),
          wl(105, 0.56, 0.4, 88),
          wl(285, 0.56, -0.4, 88),
          gt(195, 0.7, 110, 1.4),
          rod(110, 0.84, 280, 0.84),
          bm(195, 0.26, 20),
        ], { boss: 1 }),
      ],
    },
    {
      n: "The Unwritten Library",
      sn: "Library", // where there is little room
      ui: "#f0dfba",
      pool: ["grunt", "cutout", "scribe", "gulper", "skulker", "splitter", "mender", "twin", "caller", "spitter", "warder", "brute"],
      boss: "The Last Page",
      bossT: "The class on its page deals 2.5 times damage to it.",
      stages: [
        st(6.2, "Loose Leaves", "Pages turn after every cast. Solid ones open, open ones turn solid.", [
          pg(90, 0.24, 0, 104, 0),
          pg(300, 0.24, 0, 104, 1),
          pg(195, 0.44, 0, 104, 1),
          pg(90, 0.64, 0, 104, 1),
          pg(300, 0.64, 0, 104, 0),
          bm(195, 0.82, 19),
        ]),
        st(6.35, "The Long Shelves", "Shelves stay put. The pages between them do not.", [
          wl(75, 0.24, 0, 120),
          pg(250, 0.24, 0, 110, 0),
          wl(315, 0.46, 0, 120),
          pg(140, 0.46, 0, 110, 1),
          wl(75, 0.68, 0, 120),
          pg(250, 0.68, 0, 110, 0),
          { t: "flip", x: 370, y: 0.84, a: Math.PI - 0.36, l: 96 },
        ]),
        st(6.5, "Spilled Ink", "Pools of ink pull at your spells.", [
          we(105, 0.3, 130, 1300),
          we(285, 0.62, 130, 1300),
          pg(285, 0.3, 0.5, 100, 0),
          pg(105, 0.62, -0.5, 100, 1),
          pr(195, 0.46),
          { t: "veil", x: 195, y: 0.84, l: 170 },
        ]),
        st(6.65, "In the Margins", "Star gates in the margins, turning pages in the middle.", [
          { t: "portal", x: 40, y: 0.76, x2: 350, y2: 0.16, amp: 1, orb: 0, v: 1 },
          { t: "portal", x: 350, y: 0.76, x2: 40, y2: 0.16, amp: 1, orb: 0, v: 1 },
          pg(195, 0.2, 0, 110, 0),
          pg(150, 0.4, 0.5, 100, 1),
          pg(240, 0.6, 0.5, 100, 0),
          kc(195, 0.82),
        ]),
        st(6.8, "The Last Chapter", "", [
          pg(85, 0.36, 0.3, 104, 0),
          pg(305, 0.36, -0.3, 104, 1),
          pr(195, 0.46),
          pg(110, 0.62, 0, 104, 1),
          pg(280, 0.62, 0, 104, 0),
          gt(195, 0.78, 110, 1.5),
          bm(195, 0.27, 19),
        ], { boss: 1 }),
      ],
    },
  );
}
Object.assign(FOES, {
  sparker: { hp: 14, r: 14, d: 8, c: 1.8, h: "Sparkers jump aside the first time they are hit in a cast." },
  lode: { hp: 24, r: 17, d: 9, c: 2.4, h: "Lodestones pull your spells toward them. Use the bend." },
  scribe: { hp: 17, r: 15, d: 8, c: 2.7, h: "Scribes copy the friend closest to them after every cast. Kill them first." },
  cutout: { hp: 19, r: 17, d: 8, c: 1.9, h: "Cutouts turn every cast. Side on, they take 2.5 times damage." },
});
CAST.push("sparker", "lode", "cutout", "scribe");

/* Saves from when there were six worlds: 7 on the home screen meant infinite mode, and nobody could be let past world 6. */
function wdMigrate(S) {
  if (S.nw == WORLDS.length) return;
  S.nw = WORLDS.length;
  if (S.vw == 7) S.vw = INF_VW;
  const r = S.run2,
    lap = r && !r.inf ? r.loop || 0 : 0;
  if (lap || S.fd?.w6 || S.fc?.w6 || Math.max(S.best2 || 0, S.best || 0) >= 30) S.wu = Math.max(S.wu || 1, 7);
  // going around again used to start at stage 31, which is Stormcrown now. Those runs count as having freed the first six
  for (const k of ["best", "best2"]) if (S[k] > 30) S[k] = 30;
  if (lap) r.dd = -10 * lap; // a run on its second lap keeps the difficulty it had
  if (r?.best0 > 30 && !r.inf) r.best0 = 30;
}
// the order bosses come in on infinite floors: every one of them once, then again
function infBoss(st) {
  run.bo ??= shuffle(WORLDS.map((_, i) => i));
  return run.bo[((st / 5) | 0) % run.bo.length];
}
