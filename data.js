/* Hexbound: all content and balance numbers live in this file. */
const TUNE = {
  react: 0.25,
  dmg: 10,
  speed: 620,
  bounce: 6,
  bank: 0.1,
  hp: 100,
  maxShots: 44,
  hpStage: [1.85, 1.54, 1.46, 1.4, 1.3, 1.25, 1.22], // enemy health multiplier per stage, by world. Measured against the growth of a good player: tools/lab.js paper
  infHp: 0.06, // added to it in infinite mode, where the build has longer to grow
  budget: (d) => 4.1 + d * 0.68,
  dropRate: 0.022,
  choices: 3, // relic choices a stage at most, see meltChests() in game.js
  stagePower: 0.25, // each stage cleared: this share of your base damage more
};
const turnsFor = (len) => (len <= 1.3 ? 3 : len <= 2.1 ? 4 : len <= 3.1 ? 5 : len <= 4.4 ? 6 : 7);

const I = {
  flame: "M29 8q14 14 12 25a12 12 0 0 1-24 0q0-7 6-12 1 6 5 7 4-9 1-20",
  bolt: "M33 6 14 32h12l-4 20 22-28H31z",
  ice: "M27 8h4v42h-4zM10 20l2-4 36 22-2 4zM10 38l2 4 36-22-2-4z",
  eye: "M5 29q24-28 48 0-24 28-48 0m16 0a8 8 0 1 0 16 0 8 8 0 0 0-16 0",
  orbs: "M20 9a10 10 0 1 0 1 0zM38 17a10 10 0 1 0 1 0zM24 30a10 10 0 1 0 1 0z",
  zig: "M8 44 24 14l12 20 10-18 5 3-15 27-12-20-11 21z",
  star: "M29 6l6 16 17 1-13 11 4 17-14-9-14 9 4-17L6 23l17-1z",
  skull: "M29 8a18 17 0 0 1 11 31v9H18v-9A18 17 0 0 1 29 8m-8 16a5 5 0 1 0 1 0zm15 0a5 5 0 1 0 1 0z",
  heart: "M29 49 11 30a11 11 0 0 1 18-13 11 11 0 0 1 18 13z",
  mirror: "M29 6a15 19 0 1 1-1 0zm-3 38h6v8h-6z",
  arrow: "M29 6l9 20h-5v26h-8V26h-5z",
  ring: "M29 7a22 22 0 1 0 1 0zm0 9a13 13 0 1 1-1 0z",
  fork: "M27 50V34L12 12l5-3 12 18L41 9l5 3-15 22v16z",
  line: "M8 25h10v8H8zm16 0h10v8H24zm16 0h10v8H40z",
  fan: "M27 50 8 16l5-3 14 24V8h5v29l14-24 5 3-19 34z",
  die: "M12 12h34v34H12zm7 6a4 4 0 1 0 1 0zm19 0a4 4 0 1 0 1 0zM29 25a4 4 0 1 0 1 0zM19 33a4 4 0 1 0 1 0zm19 0a4 4 0 1 0 1 0z",
  shield: "M29 6l19 7q0 26-19 39Q10 39 10 13z",
  hat: "M31 5l12 33q8 2 9 6-23 10-46 0 1-4 9-6z",
  crown: "M8 44V18l11 10L29 10l10 18 11-10v26z",
  gem: "M17 10h24l10 14-22 26L7 24z",
  glass: "M15 8h28v6L33 29l10 15v6H15v-6l10-15-10-15z",
  sun: "M29 18a11 11 0 1 0 1 0zM27 5h4v9h-4zm0 39h4v9h-4zM5 27h9v4H5zm39 0h9v4h-9z",
  loop: "M17 19a10 10 0 1 0 0 20q6 0 12-7 6 7 12 7a10 10 0 1 0 0-20q-6 0-12 7-6-7-12-7m0 5q4 0 8 5-4 5-8 5a5 5 0 0 1 0-10m24 0a5 5 0 0 1 0 10q-4 0-8-5 4-5 8-5",
  cat: "M12 8l10 9h14l10-9v26a17 16 0 0 1-34 0zm8 17a3 4 0 1 0 1 0zm17 0a3 4 0 1 0 1 0z",
  gate: "M8 14h7v30H8zm35 0h7v30h-7zM17 26h24v6H17zM17 18h24v3H17zm0 19h24v3H17z",
  lock: "M17 26v-6a12 12 0 0 1 24 0v6h4v24H13V26zm6 0h12v-6a6 6 0 0 0-12 0z",
  moon: "M36 7a22 22 0 1 0 14 34A19 19 0 0 1 36 7",
  swirl: "M29 8a21 21 0 1 0 21 21h-7a14 14 0 1 1-14-14 9 9 0 1 0 9 9h-6a3 3 0 1 1-3-3z",
  drop: "M29 6q16 20 16 30a16 16 0 0 1-32 0Q13 26 29 6m-7 27a8 8 0 0 0 7 9v-5a4 4 0 0 1-3-4z",
  book: "M8 12q12-4 21 3 9-7 21-3v32q-12-3-21 4-9-7-21-4z",
  leaf: "M27 50V32Q9 32 8 12q19 0 21 15Q32 14 50 12q0 20-19 21v17z",
  bomb: "M25 18a17 17 0 1 0 1 0zM31 17l6-9 9 3-2 5-5-2-4 6z",
  gear: "M25 6h8l1 6 6 3 6-3 4 7-5 4v6l5 4-4 7-6-3-6 3-1 6h-8l-1-6-6-3-6 3-4-7 5-4v-6l-5-4 4-7 6 3 6-3zm4 16a7 7 0 1 0 1 0z",
  hit: "M29 5l5 13 13-6-6 13 12 5-13 5 5 13-12-6-5 12-5-13-13 6 6-13-12-5 13-5-5-13 13 6z",
  chest: "M9 24a14 12 0 0 1 14-12h12a14 12 0 0 1 14 12v3H33v-3h-8v3H9zm0 7h16v5h8v-5h16v15H9z",
};

/* Stage pieces: x is 0-390, y is 0-1 down the field.
   What each piece is and does: see PIECE and the builders in boards.js. A stage's own pieces fill the screen nearest you;
   longer boards add sections from SECT in boards.js. Flags: wind, ice, march, powder, elite */
const WORLDS = [
  {
    n: "Gloomwood",
    ui: "#ff8f5a",
    pool: ["grunt", "shell", "boomer", "sprout", "splitter"],
    boss: "Mother Bark",
    bossT: "Her golden knot takes double damage. It moves after every cast.",
    stages: [
      {
        len: 1,
        n: "Forest Edge",
        t: "Every bounce adds damage.",
        o: [
          { t: "wall", x: 82, y: 0.42, a: 0.5, l: 86 },
          { t: "wall", x: 308, y: 0.42, a: -0.5, l: 86 },
          { t: "wall", x: 195, y: 0.66, a: 0, l: 74 },
          { t: "gate", x: 195, y: 0.5, l: 80, slide: 70, v: 0.8 },
        ],
      },
      {
        len: 1.2,
        n: "Mushroom Ring",
        t: "Mushrooms fling spells back twice as angry.",
        o: [
          { t: "bump", x: 195, y: 0.28, r: 22 },
          { t: "bump", x: 86, y: 0.56, r: 20 },
          { t: "bump", x: 304, y: 0.56, r: 20 },
          { t: "wall", x: 195, y: 0.72, a: 0, l: 80 },
          { t: "wall", x: 195, y: 0.43, a: 0, l: 76, slide: 100, v: 1 },
        ],
      },
      {
        len: 1.4,
        n: "Thorn Gate",
        t: "Flippers snap spells back up. Where you hit sets the angle.",
        o: [
          { t: "wall", x: 66, y: 0.4, a: 0.12, l: 112 },
          { t: "wall", x: 324, y: 0.4, a: -0.12, l: 112 },
          { t: "gate", x: 195, y: 0.4, l: 70, slide: 0, v: 1 },
          { t: "flip", x: 20, y: 0.74, a: 0.36, l: 96 },
          { t: "flip", x: 370, y: 0.74, a: 2.78, l: 96 },
          { t: "keg", x: 80, y: 0.58, r: 15 },
          { t: "keg", x: 310, y: 0.58, r: 15 },
        ],
      },
      {
        len: 1.6,
        n: "Fairy Doors",
        t: "What goes in one ring comes out the other.",
        o: [
          { t: "portal", x: 62, y: 0.66, x2: 328, y2: 0.14 },
          { t: "bump", x: 195, y: 0.4, r: 20 },
          { t: "wall", x: 90, y: 0.42, a: -0.6, l: 86 },
          { t: "wall", x: 305, y: 0.5, a: 0.6, l: 86 },
          { t: "portal", x: 320, y: 0.76, x2: 80, y2: 0.2, orb: 26, v: 0.9, c: 1 },
          { t: "veil", x: 195, y: 0.62, l: 110 },
        ],
      },
      {
        len: 1.8,
        n: "The Old Stump",
        t: "",
        o: [
          { t: "bump", x: 58, y: 0.42, r: 22 },
          { t: "bump", x: 332, y: 0.42, r: 22 },
          { t: "flip", x: 20, y: 0.7, a: 0.36, l: 96 },
          { t: "flip", x: 370, y: 0.7, a: 2.78, l: 96 },
          { t: "gate", x: 195, y: 0.52, l: 80, slide: 60, v: 1.1 },
        ],
        boss: 1,
      },
    ],
  },
  {
    n: "Frostspire",
    ui: "#7fdcff",
    pool: ["grunt", "runner", "buckler", "ghost", "spitter", "brute"],
    boss: "Queen Rime",
    bossT: "She wears a shield. Break it to hurt her and to stop her blizzard.",
    stages: [
      {
        len: 1.8,
        n: "Cracked Ice",
        t: "Ice walls shatter after a few hits.",
        o: [
          { t: "wall", x: 80, y: 0.36, a: 0, l: 84, hp: 6 },
          { t: "wall", x: 195, y: 0.52, a: 0, l: 84, hp: 6 },
          { t: "wall", x: 310, y: 0.36, a: 0, l: 84, hp: 6 },
          { t: "wall", x: 60, y: 0.66, a: 0.7, l: 70 },
          { t: "wall", x: 330, y: 0.66, a: -0.7, l: 70 },
          { t: "kick", x: 195, y: 0.7, a: -1.57 },
          { t: "keg", x: 195, y: 0.3, r: 15 },
        ],
      },
      {
        len: 2,
        n: "Crosswind",
        t: "The wind bends every spell to the right.",
        wind: 520,
        o: [
          { t: "bump", x: 330, y: 0.4, r: 20 },
          { t: "wall", x: 90, y: 0.34, a: 0.5, l: 86 },
          { t: "wall", x: 200, y: 0.6, a: -0.35, l: 86 },
          { t: "bump", x: 70, y: 0.62, r: 20 },
          { t: "gate", x: 140, y: 0.46, l: 80, slide: 60, v: 1 },
          { t: "wall", x: 310, y: 0.62, a: 0.3, l: 74, rise: 0.07, v: 1.2 },
        ],
      },
      {
        len: 2.2,
        n: "The Long Slide",
        t: "Ice slides carry a spell up the board and make it 25% stronger.",
        o: [
          { t: "rail", x: 60, y: 0.88, c: [[60, 0.88], [60, 0.62], [300, 0.42], [318, 0.08]] },
          { t: "wall", x: 285, y: 0.7, a: 0, l: 96, spin: 1.1 },
          { t: "bump", x: 110, y: 0.3, r: 20 },
          { t: "wall", x: 200, y: 0.18, a: 0.3, l: 84, hp: 5 },
        ],
      },
      {
        len: 2.4,
        n: "Frozen Host",
        t: "Everyone wears ice. The first hit only cracks it.",
        ice: 1,
        o: [
          { t: "portal", x: 50, y: 0.3, x2: 340, y2: 0.6 },
          { t: "wall", x: 195, y: 0.4, a: 0, l: 96 },
          { t: "wall", x: 110, y: 0.62, a: -0.6, l: 86 },
          { t: "wall", x: 285, y: 0.3, a: 0.6, l: 86 },
          { t: "wall", x: 195, y: 0.72, a: 0, l: 80, slide: 100, v: 1.2 },
          { t: "gate", x: 195, y: 0.52, l: 70, slide: 0, v: 1 },
        ],
      },
      {
        len: 2.5,
        n: "The Ice Court",
        t: "",
        o: [
          { t: "rail", x: 44, y: 0.9, c: [[44, 0.9], [44, 0.5], [120, 0.22]] },
          { t: "rail", x: 346, y: 0.9, c: [[346, 0.9], [346, 0.5], [270, 0.22]] },
          { t: "wall", x: 195, y: 0.5, a: 0, l: 110, spin: 0.8 },
          { t: "kick", x: 195, y: 0.76, a: -1.57 },
          { t: "wall", x: 195, y: 0.28, a: 0, l: 80, hp: 6 },
        ],
        boss: 1,
      },
    ],
  },
  {
    n: "Cinderforge",
    ui: "#ffb52e",
    pool: ["grunt", "gulper", "boomer", "caller", "brute", "splitter", "spitter"],
    boss: "The Forgemaster",
    bossT: "His shield is always in front. Hit him from behind for 50% more.",
    stages: [
      {
        len: 2.5,
        n: "Power Runes",
        t: "Spells that cross a rune hit three times as hard.",
        o: [
          { t: "rune", x: 90, y: 0.55 },
          { t: "rune", x: 300, y: 0.55 },
          { t: "rune", x: 195, y: 0.24 },
          { t: "wall", x: 195, y: 0.42, a: 0, l: 90 },
          { t: "wall", x: 60, y: 0.36, a: 0.9, l: 72 },
          { t: "wall", x: 330, y: 0.36, a: -0.9, l: 72 },
          { t: "wall", x: 195, y: 0.68, a: 0, l: 80, slide: 110, v: 1.1 },
        ],
      },
      {
        len: 2.7,
        n: "Moving Belts",
        t: "Trams ride a track around the board. Bounce off them on the way.",
        o: [
          { t: "wall", x: 80, y: 0.18, a: 0, l: 70, trk: [[80, 0.18], [310, 0.18], [310, 0.7], [80, 0.7]], v: 95 },
          { t: "bump", x: 195, y: 0.44, r: 20 },
          { t: "gate", x: 195, y: 0.3, l: 78, slide: 50, v: 1.5 },
          { t: "wall", x: 195, y: 0.58, a: 0, l: 80, slide: 40, v: 1.3 },
          { t: "wall", x: 195, y: 0.86, a: 0, l: 84, slide: -100, v: 1.1 },
        ],
      },
      {
        len: 2.9,
        n: "Forced March",
        t: "They move faster here. Hit the red button to fire the cannons.",
        march: 1,
        o: [
          { t: "sw", x: 195, y: 0.8, r: 16, k: 1 },
          { t: "gun", x: 56, y: 0.5, r: 20, a: -1.1, k: 1 },
          { t: "gun", x: 334, y: 0.5, r: 20, a: -2.04, k: 1 },
          { t: "rune", x: 195, y: 0.6 },
          { t: "wall", x: 110, y: 0.3, a: 0.5, l: 86 },
          { t: "wall", x: 280, y: 0.3, a: -0.5, l: 86 },
          { t: "gate", x: 195, y: 0.42, l: 78, slide: 30, v: 1.2 },
        ],
      },
      {
        len: 3.1,
        n: "Powder Room",
        t: "Barrels everywhere. Start a chain.",
        powder: 1,
        o: [
          { t: "bump", x: 110, y: 0.5, r: 20 },
          { t: "bump", x: 280, y: 0.5, r: 20 },
          { t: "wall", x: 195, y: 0.32, a: 0, l: 96 },
          { t: "wall", x: 195, y: 0.66, a: 0, l: 80 },
          { t: "keg", x: 60, y: 0.32, r: 15 },
          { t: "keg", x: 330, y: 0.32, r: 15 },
          { t: "keg", x: 60, y: 0.68, r: 15 },
          { t: "keg", x: 330, y: 0.68, r: 15 },
          { t: "keg", x: 195, y: 0.5, r: 15 },
        ],
      },
      {
        len: 3.2,
        n: "The Great Anvil",
        t: "",
        o: [
          { t: "sw", x: 195, y: 0.78, r: 16, k: 1 },
          { t: "gun", x: 60, y: 0.56, r: 20, a: -1.15, k: 1 },
          { t: "gun", x: 330, y: 0.56, r: 20, a: -1.99, k: 1 },
          { t: "rune", x: 100, y: 0.34 },
          { t: "rune", x: 290, y: 0.34 },
          { t: "bump", x: 195, y: 0.4, r: 20 },
          { t: "wall", x: 195, y: 0.62, a: 0, l: 86, slide: 40, v: 1.1 },
        ],
        boss: 1,
      },
    ],
  },
  {
    n: "Starless Court",
    ui: "#c9a4ff",
    pool: ["grunt", "twin", "skulker", "ghost", "warder", "caller", "spitter", "brute"],
    boss: "The Hollow Star",
    bossT: "It hides among copies of itself. The real one has its eye open.",
    stages: [
      {
        len: 3.2,
        n: "Split Light",
        t: "Prisms turn one spell into three.",
        o: [
          { t: "prism", x: 110, y: 0.5 },
          { t: "prism", x: 280, y: 0.5 },
          { t: "wall", x: 195, y: 0.34, a: 0, l: 90 },
          { t: "wall", x: 60, y: 0.66, a: 0.8, l: 72 },
          { t: "wall", x: 330, y: 0.66, a: -0.8, l: 72 },
          { t: "wall", x: 195, y: 0.54, a: 0, l: 76, slide: 110, v: 1.2 },
          { t: "gate", x: 195, y: 0.18, l: 80, slide: 60, v: 1 },
        ],
      },
      {
        len: 3.4,
        n: "Black Hole",
        t: "Gravity bends everything toward the middle.",
        o: [
          { t: "well", x: 195, y: 0.4, r: 150, f: 1500 },
          { t: "wall", x: 70, y: 0.62, a: 0.6, l: 86 },
          { t: "wall", x: 320, y: 0.62, a: -0.6, l: 86 },
          { t: "wall", x: 70, y: 0.18, a: -0.6, l: 86 },
          { t: "wall", x: 320, y: 0.18, a: 0.6, l: 86 },
          { t: "gate", x: 195, y: 0.7, l: 80, slide: 90, v: 1.2 },
          { t: "portal", x: 40, y: 0.4, x2: 350, y2: 0.4, orb: 30, v: 1, c: 1 },
        ],
      },
      {
        len: 3.6,
        n: "Hall of Doors",
        t: "Gold star gates make a spell 50% stronger on every trip.",
        o: [
          { t: "portal", x: 60, y: 0.76, x2: 330, y2: 0.14, amp: 1 },
          { t: "portal", x: 330, y: 0.76, x2: 60, y2: 0.14, amp: 1 },
          { t: "wall", x: 195, y: 0.24, a: 0.8, l: 86 },
          { t: "wall", x: 195, y: 0.8, a: -0.8, l: 70 },
          { t: "portal", x: 100, y: 0.5, x2: 290, y2: 0.5, orb: 36, v: 0.8, c: 1 },
          { t: "wall", x: 195, y: 0.62, a: 0, l: 70, slide: 90, v: 1.2 },
        ],
      },
      {
        len: 3.8,
        n: "Eclipse",
        t: "Elites only. They all carry loot.",
        elite: 1,
        o: [
          { t: "well", x: 195, y: 0.34, r: 120, f: 1100 },
          { t: "prism", x: 195, y: 0.62 },
          { t: "wall", x: 72, y: 0.52, a: 0.6, l: 86 },
          { t: "wall", x: 318, y: 0.52, a: -0.6, l: 86 },
          { t: "portal", x: 50, y: 0.24, x2: 340, y2: 0.74, orb: 36, v: 1.1, c: 0 },
          { t: "kick", x: 195, y: 0.8, a: -1.57 },
        ],
      },
      {
        len: 4,
        n: "The Empty Throne",
        t: "",
        o: [
          { t: "prism", x: 100, y: 0.56 },
          { t: "prism", x: 290, y: 0.56 },
          { t: "bump", x: 195, y: 0.62, r: 20 },
          { t: "wall", x: 110, y: 0.38, a: -0.5, l: 76 },
          { t: "wall", x: 280, y: 0.38, a: 0.5, l: 76 },
          { t: "gate", x: 195, y: 0.74, l: 80, slide: 60, v: 1.4 },
          { t: "portal", x: 50, y: 0.2, x2: 340, y2: 0.76, amp: 1 },
        ],
        boss: 1,
      },
    ],
  },
  {
    n: "Clockwork Spire",
    ui: "#ffd45e",
    pool: ["grunt", "rider", "runner", "shell", "caller", "boomer", "buckler", "gulper", "warder"],
    boss: "The Timekeeper",
    bossT: "Hit him where the red hand points for heavy damage.",
    stages: [
      {
        len: 4,
        n: "Turning Gears",
        t: "Gear arms turn when hit. Six hits wind one up and it bursts.",
        o: [
          { t: "wall", x: 105, y: 0.26, a: 0.4, l: 88, tick: 0.785, ta: 0.4, wd: 0 },
          { t: "wall", x: 285, y: 0.26, a: -0.4, l: 88, tick: 0.785, ta: -0.4, wd: 0 },
          { t: "wall", x: 195, y: 0.52, a: 0, l: 100, tick: 0.785, ta: 0, wd: 0 },
          { t: "bump", x: 60, y: 0.62, r: 20 },
          { t: "bump", x: 330, y: 0.62, r: 20 },
          { t: "wall", x: 195, y: 0.8, a: 0, l: 90, spin: 1.2 },
        ],
      },
      {
        len: 4.2,
        n: "Pendulum",
        t: "Swinging gates copy whatever flies through.",
        o: [
          { t: "gate", x: 195, y: 0.25, l: 80, slide: 130, v: 1.8 },
          { t: "gate", x: 195, y: 0.5, l: 80, slide: 130, v: 1.3 },
          { t: "wall", x: 195, y: 0.38, a: 0, l: 80, slide: 120, v: 1.6 },
          { t: "kick", x: 195, y: 0.74, a: -1.57 },
        ],
      },
      {
        len: 4.4,
        n: "Lift Shaft",
        t: "A tram around the hall, lifts through the middle.",
        o: [
          { t: "wall", x: 60, y: 0.12, a: 0, l: 66, trk: [[60, 0.12], [330, 0.12], [330, 0.84], [60, 0.84]], v: 130 },
          { t: "wall", x: 145, y: 0.46, a: 0, l: 76, rise: 0.16, v: 1.2 },
          { t: "wall", x: 245, y: 0.46, a: 0, l: 76, rise: 0.16, v: 1.7 },
          { t: "kick", x: 195, y: 0.74, a: -1.57 },
        ],
      },
      {
        len: 4.6,
        n: "Mainspring",
        t: "Launchers feed launchers.",
        o: [
          { t: "kick", x: 60, y: 0.78, a: -1.1 },
          { t: "kick", x: 330, y: 0.78, a: -2.04 },
          { t: "kick", x: 195, y: 0.5, a: -1.57 },
          { t: "wall", x: 195, y: 0.27, a: 0, l: 100, tick: 0.785, ta: 0, wd: 0 },
          { t: "rune", x: 195, y: 0.64 },
          { t: "wall", x: 66, y: 0.44, a: 0.8, l: 80 },
          { t: "wall", x: 324, y: 0.44, a: -0.8, l: 80 },
        ],
      },
      {
        len: 4.8,
        n: "The Last Hour",
        t: "",
        boss: 1,
        o: [
          { t: "wall", x: 90, y: 0.42, a: 0, l: 96, tick: 0.785, ta: 0, wd: 0 },
          { t: "wall", x: 300, y: 0.42, a: 0, l: 96, tick: 0.785, ta: 0, wd: 0 },
          { t: "gate", x: 195, y: 0.6, l: 80, slide: 110, v: 1.5 },
          { t: "bump", x: 195, y: 0.3, r: 20 },
          { t: "wall", x: 195, y: 0.8, a: 0, l: 84, slide: -100, v: 1.2 },
        ],
      },
    ],
  },
  {
    n: "Bloodmoon Keep",
    ui: "#ff5a6e",
    pool: ["grunt", "mender", "brute", "skulker", "ghost", "twin", "spitter", "caller", "boomer", "warder", "runner"],
    boss: "The Bloodmoon",
    bossT: "Hit the bright side for double damage. The dark side is stone.",
    stages: [
      {
        len: 4.8,
        n: "Broken Gate",
        t: "The keep is falling apart. Shoot through it.",
        o: [
          { t: "wall", x: 80, y: 0.4, a: 0, l: 100, hp: 5 },
          { t: "wall", x: 310, y: 0.4, a: 0, l: 100, hp: 5 },
          { t: "wall", x: 195, y: 0.55, a: 0, l: 100, hp: 5 },
          { t: "gate", x: 195, y: 0.25, l: 80, slide: 90, v: 1.2 },
          { t: "keg", x: 195, y: 0.68, r: 15 },
        ],
      },
      {
        len: 5,
        n: "Hall of Moons",
        t: "Two moons, two pulls.",
        o: [
          { t: "well", x: 100, y: 0.35, r: 130, f: 1200 },
          { t: "well", x: 290, y: 0.6, r: 130, f: 1200 },
          { t: "wall", x: 290, y: 0.3, a: 0.6, l: 86 },
          { t: "wall", x: 100, y: 0.65, a: -0.6, l: 86 },
          { t: "prism", x: 195, y: 0.48 },
        ],
      },
      {
        len: 5.2,
        n: "Red Stair",
        t: "Climb it one ledge at a time.",
        o: [
          { t: "wall", x: 70, y: 0.16, a: 0.3, l: 86 },
          { t: "wall", x: 160, y: 0.32, a: 0.3, l: 86 },
          { t: "wall", x: 250, y: 0.48, a: 0.3, l: 86 },
          { t: "flip", x: 370, y: 0.62, a: 2.78, l: 96 },
          { t: "flip", x: 20, y: 0.8, a: 0.36, l: 96 },
          { t: "portal", x: 340, y: 0.2, x2: 70, y2: 0.58, orb: 24, v: 1, c: 0 },
        ],
      },
      {
        len: 5.4,
        n: "Court of Knives",
        t: "Hit the iron ball and it swings around its post, crushing enemies.",
        o: [
          { t: "flail", x: 195, y: 0.44, R: 84, a: 1.57, br: 17 },
          { t: "wall", x: 70, y: 0.7, a: 0, l: 96, spin: -1.8 },
          { t: "wall", x: 320, y: 0.7, a: 0, l: 96, spin: 1.8 },
          { t: "keg", x: 60, y: 0.24, r: 15 },
          { t: "keg", x: 330, y: 0.24, r: 15 },
          { t: "bump", x: 195, y: 0.82, r: 18 },
        ],
      },
      {
        len: 5.6,
        n: "The Red Throne",
        t: "",
        boss: 1,
        o: [
          { t: "flail", x: 195, y: 0.42, R: 76, a: 1.57, br: 17 },
          { t: "prism", x: 80, y: 0.64 },
          { t: "prism", x: 310, y: 0.64 },
          { t: "gate", x: 195, y: 0.78, l: 80, slide: 110, v: 1.4 },
          { t: "wall", x: 62, y: 0.3, a: 0.7, l: 84 },
          { t: "wall", x: 328, y: 0.3, a: -0.7, l: 84 },
        ],
      },
    ],
  },
];

/* hp, radius, damage when it reaches you, cost in the wave budget */
const FOES = {
  grunt: { hp: 10, r: 15, d: 6, c: 1 },
  shell: { hp: 17, r: 17, d: 8, c: 1.8, h: "Shellbacks carry a shield in front. Break it, or bounce in from behind." },
  boomer: { hp: 9, r: 15, d: 10, c: 1.4, h: "Bombs blow up when killed. Aim for a crowd." },
  splitter: { hp: 18, r: 18, d: 8, c: 2, h: "Slimes split in two when killed." },
  runner: { hp: 11, r: 14, d: 7, c: 1.5, h: "Runners reach you sooner and dodge the line of your last cast." },
  ghost: { hp: 12, r: 15, d: 8, c: 1.6, h: "Phantoms wear a shield of 1 and dodge your last line." },
  caller: { hp: 20, r: 16, d: 8, c: 2.8, h: "Callers summon a helper after every cast. Kill them first." },
  spitter: { hp: 13, r: 15, d: 7, c: 2, h: "Spitters hurt you from any distance, after every cast." },
  brute: { hp: 46, r: 23, d: 16, c: 3.6 },
  warder: { hp: 17, r: 15, d: 8, c: 2.5, h: "Warders shield everyone in their ring. Kill them first." },
  sprout: { hp: 8, r: 13, d: 5, c: 1.3, h: "Sproutlings grow after every cast. Pick them early." },
  buckler: { hp: 15, r: 16, d: 8, c: 1.9, h: "Bucklers carry a shield on one side. Hit the open side." },
  gulper: { hp: 17, r: 18, d: 7, c: 2.2, h: "Gulpers swallow a spell. Kill them and it flies free, twice as strong." },
  twin: { hp: 13, r: 14, d: 8, c: 1.6, h: "Twins must fall in the same cast, or the lost one comes back." },
  skulker: { hp: 13, r: 14, d: 8, c: 1.7, h: "Skulkers raise a new shield while a friend is next to them." },
  rider: { hp: 14, r: 14, d: 8, c: 1.8, h: "Cogriders never stand still. Time your cast." },
  mender: { hp: 18, r: 15, d: 8, c: 2.6, h: "Menders heal everyone in their ring after every cast. Kill them first." },
  thief: { hp: 16, r: 15, d: 0, c: 1, h: "A thief! The sooner you catch it, the rarer the relic." },
  image: { hp: 5, r: 44, d: 0, c: 0 }, // a false star, gone after one cast
  boss: { hp: 230, r: 44, d: 38, c: 0 },
};
// infinite mode meets the whole cast, a few more every couple of floors
const CAST = ["grunt", "shell", "boomer", "sprout", "runner", "buckler", "ghost", "splitter", "gulper", "spitter", "brute", "twin", "caller", "skulker", "rider", "warder", "mender"];
/* Elites wear a crown. Its colour tells you the one extra thing they do. */
const ELITE = {
  gilt: { c: "#ffd45e", h: "Gold crown: a tough one that always drops a good relic." },
  ward: { c: "#6fb8ff", h: "Blue crown: it wears a shield." },
  mend: { c: "#7dff8a", h: "Green crown: heals half its health after every cast." },
  fury: { c: "#ff5a4a", h: "Red crown: hurt it without killing it and it jumps a step closer." },
};

/* ---------- Four classes. Every upgrade in a class counts toward its three powers, whatever it cost. ----------
   Going deep reaches the powers. Mixing sets off reactions: hit an enemy with a second class. */
const CLASSES = {
  flame: {
    n: "Flame",
    c: "#c4522a",
    i: I.flame,
    t: "Burn it, then blow it up",
    m: [
      ["Smoulder", "Flame spells burn for 25% extra", I.flame],
      ["Flashpoint", "Enemies killed by flame explode, up to 10 per cast", I.sun],
      ["Inferno", "Each flame kill makes flame hit 2% harder until the cast ends, up to 50%", I.crown],
    ],
  },
  frost: {
    n: "Frost",
    c: "#2f7fb0",
    i: I.ice,
    t: "Freeze them before they reach you",
    m: [
      ["Frostbite", "Frost hits have a 10% chance to freeze", I.ice],
      ["Brittle", "Frozen enemies take 40% more damage", I.gem],
      ["Ice shield", "The first enemy to reach you each cast shatters instead", I.shield],
    ],
  },
  arcane: {
    n: "Arcane",
    c: "#1b8f86",
    i: I.star,
    t: "Bounce, and bounce again",
    m: [
      ["Flow", "All your spells get +1 bounce", I.zig],
      ["Kinetics", "Every bounce, portal and gate adds 6% more damage to all your spells", I.gate],
      ["Double cast", "All your spells have a 12% chance to fire twice", I.fan],
    ],
  },
  shadow: {
    n: "Shadow",
    c: "#6a3fb0",
    i: I.skull,
    t: "Feed on every kill",
    m: [
      ["Drain", "Every 10 kills heal 1 health", I.heart],
      ["Doom", "All your spells finish off enemies under 8% health, bosses aside", I.skull],
      ["Soul harvest", "Every 4th kill frees a soul that hunts another enemy, up to 6 per cast", I.cat],
    ],
  },
};
/* What everything costs and pays, in skill points. costOf() in skills.js is the only reader of COST. */
const COST = {
    node: [1, 2, 4, 7, 12], // the five steps of a branch
    learn: (n) => 2 + ((n + 1) * (n + 2)) / 2, // 3, 5, 8, 12, 17... n: spells already learned this run
    more: (n) => 2 + n, // Empower: 2, 3, 4... n: times taken on this spell
  },
  PTS = { start: 1, cast: 1, boss: 2, head: [4, 6, 9, 13, 13] }; // head: for each stage skipped when a run starts in a later world, by world
const MAST = [6, 14, 25],
  // every reaction adds TUNE.react damage, plus its own effect (reactFx() in skills.js)
  REACT = {
    "flame+frost": { n: "Steam", t: "scalds up to 4 others close by", c: "#ffd9c2" },
    "arcane+flame": { n: "Flashfire", t: "sets the target and 1 other alight", c: "#ff9a3c" },
    "flame+shadow": { n: "Hellfire", t: "burns away 3% of max health", c: "#ff5a6e" },
    "arcane+frost": { n: "Shatter", t: "fires 2 icicles at others", c: "#bfefff" },
    "frost+shadow": { n: "Black ice", t: "has a 20% chance to freeze", c: "#9fb8ff" },
    "arcane+shadow": { n: "Rift", t: "strikes 2 others with lightning", c: "#dcc2ff" },
  };
const TIERS = [
  { n: "Apprentice", p: 0 },
  { n: "Adept", p: 80, up: 40 },
  { n: "Master", p: 350, up: 200 },
  { n: "Archmage", p: 1200, up: 900 },
  { n: "Mythic", p: 5000, up: 5000 },
]; // essence prices: p for the first spell of a tier, up more for each one you own there

/* ---------- Relics: they all stack. Three of a kind turn gold ----------
   Every relic has one rarity of its own (rq) and a family (tg): see relicaw.js for these, and for second abilities.
   v is the strength: copies times m, then x1.5 / x2 / x3 at 3, 6 and 10 copies. t(v) writes the text.
   flat: only the number of copies matters (gold counts as one more). now: works once, when you take it.
   cap: most copies offered. rk: rank that unlocks it. mq is history: it only helps relicaw.js to set m. */
const RQ = [
  { n: "Common", c: "#8a86a0" },
  { n: "Rare", c: "#3f8fd8" },
  { n: "Epic", c: "#a04fe0" },
  { n: "Legendary", c: "#e0902a" },
  { n: "Mythic", c: "#e0405e" },
];
let spellRelics; // spell() in spells.js calls it, so every spell gets relics of its own
const RELICS = {},
  P = (x) => (x * 100 < 10 && (x * 100) % 1 > 0.05 ? (x * 100).toFixed(1) : Math.round(x * 100)) + "%",
  N = (x) => String(+x.toFixed(1)),
  S_ = (n, w) => n + " " + w + (n == 1 ? "" : "s"),
  // damage outside your spells: a share of your best hit, and what that is right now
  DM = (x) => P(x) + " of your best hit" + (run ? ` (now ${fmt(Math.max(1, best() * x))})` : "");
// what a trigger relic of strength v does. Used by the text and by trig(), so they always agree
const FXV = {
  heal: (v) => Math.max(0.3, v),
  gem: (v) => Math.max(1, Math.round(v)),
  many: (v) => Math.min(8, Math.max(1, Math.round(v))),
  sparks: (v) => Math.min(5, Math.max(1, Math.round(v * 0.7))),
};
{
  const add = (k, o) => (RELICS[k] = o);
  const ST = {
    mul: { w: "idol", i: I.star, s: 0.35, c: 0.2, a: 0.12, t: (n, x) => `${n}: +${P(x)} damage` },
    cnt: {
      w: "twins",
      i: I.orbs,
      s: 1,
      c: 0.45,
      a: 0.23,
      mq: [0, 2, 3],
      t: (n, x) => `${n}: +${S_(Math.floor(x + 0.01), "shot")} per cast`,
    },
    bnc: {
      w: "spring",
      i: I.zig,
      s: 2,
      c: 1.2,
      a: 0.8,
      t: (n, x) => `${n}: +${S_(Math.round(x), "bounce")}`,
    },
    sz: { w: "bloom", i: I.ring, s: 0.18, c: 0.13, a: 0.1, t: (n, x) => `${n}: ${P(x)} bigger` },
    cr: { w: "fang", i: I.eye, s: 0.12, c: 0.07, a: 0.045, t: (n, x) => `${n}: +${P(x)} crit chance` },
  };
  // two cards for every spell and three for every class: one that hits harder, one with more of it. gives: [stat, how much]
  const pack = (o, gives, extra) => ({ ...o, gives, t: (v) => o.w + ": " + gives.map(([q, x]) => ST[q].t("", v * x).slice(2)).join(", "), ...extra });
  // s.rn is the first word of their names, s.noRel the stats it has no use for
  spellRelics = (k, s) => {
    const o = (q) => ({ n: s.rn + " " + ST[q].w, c: s.c, i: ST[q].i, sp: k, w: s.n });
    add("s_" + k + "_mul", pack(o("mul"), [["mul", 0.35], ["sz", 0.1]]));
    add("s_" + k + "_cnt", pack(o("cnt"), [["cnt", 1], s.noRel?.includes("bnc") ? ["cr", 0.1] : ["bnc", 1]], { m: 1 }));
  };
  for (const c in CLASSES) {
    const o = (q) => ({ n: CLASSES[c].n + " " + ST[q].w, c: CLASSES[c].c, i: ST[q].i, cl: c, w: CLASSES[c].n + " spells" });
    add("c_" + c + "_mul", pack(o("mul"), [["mul", 0.2], ["sz", 0.08]]));
    add("c_" + c + "_bnc", pack(o("bnc"), [["bnc", 1], ["cr", 0.05]], { m: 1 }));
    add("c_" + c + "_cnt", pack(o("cnt"), [["cnt", 1]], { m: 1 }));
  }
  for (const q in ST) {
    const d = ST[q];
    add("a_" + q, {
      n: {
        mul: "Everburning coal",
        cnt: "Crown of many",
        bnc: "Rubber rune",
        sz: "Swollen ring",
        cr: "Cat's whisker",
      }[q],
      c: "#b08a1a",
      i: d.i,
      f: d.a,
      mq: d.mq?.[2],
      t: (v) => d.t("All spells", v * d.a),
    });
  }
  for (const [k, n, vs, w, f] of [
    ["small", "Sprout shears", ["grunt", "splitter", "runner"], "Sprouts, Slimes and Runners", 0.35],
    ["tough", "Shell cracker", ["shell", "boomer", "brute"], "Shellbacks, Bombs and Brutes", 0.45],
    [
      "sly",
      "Silver bell",
      ["ghost", "spitter", "warder", "caller"],
      "Phantoms, Spitters, Warders and Callers",
      0.6,
    ],
    ["boss", "Kingslayer", ["boss"], "elites and bosses", 0.35],
  ])
    add("v_" + k, { n, c: "#7d3f52", i: I.skull, vs, f, t: (v) => `+${P(v * f)} damage to ${w}` });
  for (const [k, n, w, i] of [
    ["first", "Opening bell", "on the first cast of a stage", I.sun],
    ["last", "Closing time", "on the last cast of a stage", I.glass],
    ["low", "Cornered rat", "while you are under half health", I.heart],
    ["full", "Spotless robe", "while you are above 90% health", I.shield],
    ["crowd", "Crowd pleaser", "while 20 or more enemies are alive", I.orbs],
    ["few", "Duelist's glove", "while 6 or fewer enemies are alive", I.arrow],
    ["far", "Spyglass", "to enemies in the far half of the board", I.eye],
    ["near", "Last stand", "to enemies that would hit you next", I.crown],
    ["deep", "Long road", "after 5 or more bounces", I.zig],
    ["fresh", "First blood", "to enemies at full health", I.drop],
  ])
    add("i_" + k, { n, c: "#4b5f8f", i, f: 0.35, t: (v) => `+${P(v * 0.35)} damage ${w}` });
  for (const [k, n, w, i, f] of [
    ["gate", "Toll coin", "pass a gate", I.gate, 0.3],
    ["portal", "Traveller's boots", "take a portal", I.swirl, 0.35],
    ["kick", "Springheel", "ride a launcher", I.arrow, 0.35],
    ["bump", "Pinball", "hit a bumper or barrel", I.ring, 0.2],
    ["wall", "Mason's mark", "bounce off a wall or edge", I.shield, 0.05],
  ])
    add("o_" + k, {
      n,
      c: "#1f7f6a",
      i,
      f,
      t: (v) => `Spells gain ${P(v * f)} damage each time they ${w}`,
    });
  add("o_keg", {
    n: "Powder horn",
    c: "#a3472a",
    i: I.flame,
    f: 0.8,
    t: (v) => `Barrels and bombs explode for +${P(v * 0.8)} damage`,
  });
  const TR = {
    kill: ["Grim", "Kills", 0.25],
    crit: ["Cruel", "Critical hits", 0.2],
    bounce: ["Restless", "Bounces", 0.07],
    warp: ["Wayfarer's", "Gates, portals and launchers", 0.6],
    hit: ["Patient", "Hits", 0.06],
    cast: ["Eager", "Every cast", 1],
    clear: ["Triumphant", "Clearing the board", 1],
  };
  // name, icon, colour, strength, verb, what it does
  const FX = {
    bolt: ["thunderstone", I.bolt, "#7348b8", 0.6, "strike", (v) => `2 enemies with lightning for ${DM(v)}`],
    boom: ["firework", I.sun, "#c4522a", 0.6, "set", (v) => `off a blast for ${DM(v)}`],
    frz: ["icicle", I.ice, "#2f7fb0", 1, "freeze", (v) => foesT(v) + " in place for a cast"],
    heal: ["chalice", I.heart, "#b83a6a", 0.35, "heal", (v) => `${N(FXV.heal(v))} health`],
    burn: ["lantern", I.flame, "#c9731a", 0.7, "burn", (v) => `${foesT(v)} for ${DM(v)}`],
    psn: ["vial", I.drop, "#5a7a14", 1, "poison", (v) => `${foesT(v)}: ${DM(v * 0.5)} every cast`],
    spark: [
      "firefly jar",
      I.orbs,
      "#b08a1a",
      0.7,
      "release",
      (v) => `${S_(FXV.sparks(v), "homing spark")} for ${DM((v / FXV.sparks(v)) * 1.4)}`,
    ],
    charge: ["dynamo", I.gem, "#c98a00", 1.5, "add", (v) => `${N(v)}% to your power`],
    gem: ["purse", I.gem, "#7348b8", 0.5, "drop", (v) => `${FXV.gem(v)} essence`],
  };
  const foesT = (v) => (FXV.many(v) == 1 ? "an enemy" : FXV.many(v) + " enemies");
  // the pairs worth a card
  const ONLY = {
    kill: ["bolt", "boom", "frz", "heal", "psn", "charge", "gem"],
    crit: ["spark", "charge"],
    bounce: ["spark", "charge"],
    warp: ["bolt", "frz"],
    hit: ["psn"],
    cast: ["heal", "burn", "spark"],
    clear: ["heal", "charge", "gem"],
  };
  for (const a in TR)
    for (const b in FX) {
      if (!ONLY[a].includes(b)) continue;
      const A = TR[a],
        [w, i, c, f0, vb, tx] = FX[b],
        one = a == "cast" || a == "clear",
        f = f0 * (a == "clear" ? (b == "charge" ? 12 : 8) : one ? 3 : 1);
      add("t_" + a + "_" + b, {
        n: A[0] + " " + w,
        c,
        i,
        tr: a,
        fx: b,
        f,
        t: (v) => `${A[1]} ${one ? vb + "s" : `have a ${P(A[2])} chance to ${vb}`} ${tx(v * f)}`,
      });
    }
  // one of a kind effects
  const X = (k, n, i, c, t, o = {}) => add("x_" + k, { n, i, c, t, ...o });
  X("ruby", "Blood ruby", I.gem, "#a01f3a", (v) => `Every kill adds ${P(v * 0.004)} damage for the run`);
  X(
    "board",
    "Full moon",
    I.moon,
    "#8a7414",
    (v) => `Clearing the board adds ${P(v * 0.08)} damage for the run`,
  );
  X("sand", "Sands of time", I.glass, "#a8661a", (v) => "New enemies start 1 more cast away from you", {
    mq: 2,
    cap: 3,
  });
  X(
    "echo",
    "Echo bell",
    I.orbs,
    "#2f7fb0",
    (v) => `Every third cast fires ${S_(Math.floor(1 + v * 0.4), "extra time")}`,
    { mq: 1 },
  );
  X("giant", "Snowball charm", I.ring, "#4b6079", (v) => `Every bounce adds ${P(v * 0.06)} more damage`);
  X("hydra", "Hydra tooth", I.fork, "#3f8a3a", (v) => "Every spell splits off a copy at 40% damage when it bounces. Extra copies split it again", {
    mq: 3,
    cap: 3,
    rk: 7,
  });
  X("loop", "Infinity knot", I.loop, "#7a3fa8", (v) => "A spell that falls past you flies back up, once per copy", {
    mq: 2,
    cap: 4,
  });
  X(
    "rose",
    "Phoenix feather",
    I.flame,
    "#c4522a",
    (v) => "Come back once with half health, in a blaze that burns every enemy. Extra copies are extra lives",
    { mq: 3, rk: 11 },
  );
  X("stone", "Philosopher's stone", I.gem, "#c23a4b", (v) => `Every stage you clear turns ${v < 2 ? "your plainest relic" : Math.min(3, v) + " of your plainest relics"} into a random one a rarity higher`, {
    flat: 1,
    cap: 3,
    rk: 16,
  });
  X(
    "cannon",
    "Glass heart",
    I.heart,
    "#5a7d99",
    (v) => `+${P(v * 0.6)} damage, but 12% less health per copy`,
    { mq: 1 },
  );
  X(
    "quill",
    "Phase quill",
    I.arrow,
    "#4c7a2b",
    (v) => `Spells pass through ${Math.max(1, Math.floor(v * 0.6)) == 1 ? "1 more enemy" : Math.floor(v * 0.6) + " more enemies"} instead of bouncing off`,
    { mq: 1, cap: 6 },
  );
  X("luck", "Black clover", I.gem, "#4c7a2b", (v) => `+${P(v * 0.2)} luck: more chests, and rarer relics inside`);
  X("hp", "Troll tonic", I.heart, "#b83a6a", (v) => `+${Math.round(v * 14)} max health, and heal that much`);
  X("dice", "Loaded dice", I.die, "#8a7414", (v) => `+${Math.round(v * 2)} rerolls right now`, { now: 1 });
  X("tome", "Stolen tome", I.book, "#1b8f86", (v) => `+${S_(Math.round(1 + v), "skill point")} right now`, {
    now: 1,
  });
  X("cash", "Fat purse", I.gem, "#7348b8", (v) => `+${Math.round(v * 25)} essence right now`, { now: 1 });
  X("glut", "Hoarder's sack", I.chest, "#8a5a1c", (v) => `+${P(v * 0.012)} damage for every relic you hold, copies too`);
  X(
    "mono",
    "Purist's ring",
    I.ring,
    "#c4a23a",
    (v) => `+${P(v * 0.5)} damage while you carry 3 spells or fewer`,
  );
  X("rain", "Prism cloak", I.star, "#a04fe0", (v) => `+${P(v * 0.14)} damage for every class you use`);
  X("react", "Alchemist's spoon", I.drop, "#c98a00", (v) => `Reactions deal ${P(v * 0.3)} more damage`);
  X("tall", "Measuring rope", I.line, "#6b6455", (v) => `+${P(v * 0.1)} damage per screen of board length`);
  X("over", "Cracked battery", I.bolt, "#c98a00", (v) => `Casts with your power deal ${P(v * 0.25)} more damage`);
  X("critx", "Deep cutter", I.eye, "#93324f", (v) => `+${P(v * 0.35)} crit damage`);
  X(
    "guard",
    "Rune ward",
    I.shield,
    "#3c6aa8",
    (v) => `Each cast, blocks the first ${Math.min(5, Math.max(1, Math.floor(v * 0.5))) == 1 ? "enemy" : Math.min(5, Math.floor(v * 0.5)) + " enemies"} to reach you`,
    { mq: 1, cap: 5 },
  );
  X(
    "last",
    "Unfinished spell",
    I.fan,
    "#7348b8",
    (v) => `${P(Math.min(0.8, v * 0.08))} chance to fire any spell twice`,
    { rk: 22 },
  );
  X(
    "mold",
    "Slow poison",
    I.drop,
    "#5a7a14",
    (v) => `After every cast, enemies lose ${P(Math.min(0.5, v * 0.03))} of the health they have left`,
    { mq: 1, rk: 29 },
  );
  X("king", "Crown of the Bloodmoon", I.crown, "#c21f3a", (v) => `The healthiest enemy bleeds for all: the first 16 hits of every cast also strike it for ${P(Math.min(2, v * 0.9))} of their damage`, {
    rk: 42,
  });

  // build changers: each one bends a rule
  X("tithe", "Blood price", I.drop, "#a01f3a", (v) => `+${P(v * 0.4)} damage, but every cast costs 3 health per copy`, {
    mq: 1,
  });
  X(
    "twin",
    "Mirror image",
    I.mirror,
    "#4a7fc0",
    (v) => `Every shot is also fired the other way, mirrored, at ${P(Math.min(1, v * 0.13))} damage`,
    { mq: 2, rk: 13 },
  );
  X(
    "solo",
    "Sniper's oath",
    I.line,
    "#6b4f2a",
    (v) => `Each spell fires one huge shot with the damage of all its shots, +${P(v * 0.2)}`,
    { mq: 2, rk: 17 },
  );
  X(
    "open",
    "Opening shot",
    I.arrow,
    "#a8661a",
    (v) => `The first shot of every cast is bigger and deals +${P(v * 0.8)} damage`,
  );
  X(
    "domino",
    "Domino",
    I.line,
    "#93324f",
    (v) => `Damage beyond what a kill needs jumps to the nearest enemy, at ${P(Math.min(1, v * 0.14))}`,
    { mq: 2, rk: 23 },
  );
  X(
    "nova",
    "Dying star",
    I.sun,
    "#c4522a",
    (v) => `A spell that runs out of bounces explodes for ${P(v * 0.3)} of its damage`,
  );
  X(
    "refund",
    "Hungry spell",
    I.loop,
    "#4c7a2b",
    (v) => `Every kill gives the spell ${S_(Math.max(1, Math.floor(v * 0.6)), "extra bounce")}`,
    { mq: 1 },
  );
  X(
    "shove",
    "Bellows",
    I.swirl,
    "#4a9cc4",
    (v) => `Crits have a ${P(Math.min(0.5, v * 0.06))} chance to knock an enemy 1 cast further away`,
    { mq: 1 },
  );
  X(
    "gates",
    "Gatewright's chisel",
    I.gate,
    "#1f7f6a",
    (v) => "Every screen of every new board gets an extra x2 gate",
    { mq: 2, flat: 1, cap: 1 },
  );
  X(
    "doors",
    "Hole punch",
    I.ring,
    "#3569b8",
    (v) => "Every screen of every new board gets an extra pair of portals",
    { mq: 1, flat: 1, cap: 2 },
  );
  X("fork", "Forked key", I.fork, "#3569b8", (v) => "Spells split off a half strength copy when they take a portal or launcher, once per copy", {
    mq: 2,
    flat: 1,
    cap: 3,
  });
  X(
    "kegs",
    "Smuggler's crate",
    I.chest,
    "#8a3a1c",
    (v) => `${S_(Math.min(6, Math.round(1 + v * 0.6)), "powder barrel")} roll in before every cast`,
  );
  X(
    "cup",
    "Overflowing cup",
    I.heart,
    "#b83a6a",
    (v) => `Healing at full health is not wasted: each point adds ${P(v * 0.003)} damage for the run`,
  );
  X("grudge", "Grudge", I.skull, "#5c1026", (v) => `Every time you are hurt: +${P(v * 0.05)} damage for the run`);
  X(
    "fate",
    "Fate's die",
    I.die,
    "#7348b8",
    (v) => `Every cast rolls a die: +${P(v * 0.06)} damage per pip. Loaded dice roll twice and keep the best`,
  );
  X(
    "encore",
    "Encore",
    I.glass,
    "#8a4fd0",
    (v) => `The last cast of every stage fires ${S_(1 + Math.floor(v * 0.25), "extra time")}`,
    { mq: 2 },
  );
  X("core", "Twin core", I.bolt, "#c98a00", (v) => "A cast with your power is fired twice. Copies add one more", {
    mq: 3,
    flat: 1,
    cap: 2,
    rk: 26,
  });
  X(
    "reactb",
    "Unstable flask",
    I.drop,
    "#c4522a",
    (v) => `Every reaction also sets off a blast for ${DM(v * 0.45)}`,
    { mq: 1 },
  );
  X(
    "fever",
    "Plague mask",
    I.eye,
    "#5a7a14",
    (v) => `+${P(v * 0.2)} damage to enemies for each of these they have: burning, poisoned, frozen`,
  );
  X("bell", "Bell of doom", I.hat, "#4b5f8f", (v) => `Every 15th kill hits every enemy for ${DM(v * 1.2)}`, {
    mq: 1,
  });
  X("miser", "Miser's notebook", I.book, "#6b6455", (v) => `+${P(v * 0.05)} damage for every skill point you leave unspent`);
  X("frame", "Gilded frame", I.crown, "#b08a1a", (v) => `+${P(v * 0.15)} damage for every gold relic you own`, {
    mq: 1,
  });
  X(
    "copy",
    "Copycat",
    I.cat,
    "#8a4fd0",
    (v) => `Right now: 1 more copy of your ${Math.round(v * 0.6)} biggest stacks`,
    { mq: 2, now: 1 },
  );
  X("midas", "Midas hand", I.sun, "#c98a00", (v) => "Every relic you own counts as one more copy for turning gold", {
    mq: 3,
    flat: 1,
    cap: 2,
    rk: 37,
  });
}

/* ---------- Board twists: picked between stages, so no two runs build the same boards ---------- */
const TWISTS = {
  wrap: {
    n: "No walls",
    t: "Spells that leave one side come back on the other.",
    i: I.loop,
    c: "#7a3fa8",
    h: 1,
  },
  heavy: {
    n: "Heavy air",
    t: "Gravity pulls every spell back down in an arc.",
    i: I.drop,
    c: "#4b5f8f",
    h: 2,
  },
  gusts: { n: "Gusts", t: "Strong wind, from a new side every cast.", i: I.fan, c: "#3f8f9c", h: 1 },
  shift: {
    n: "Shifting board",
    t: "The board flips and shuffles after every cast.",
    i: I.swirl,
    c: "#1f7f6a",
    h: 1,
  },
  grow: { n: "Growing hall", t: "The far end moves away and new ground appears after every cast.", i: I.arrow, c: "#a8661a", h: 2 },
  hot: {
    n: "Charged walls",
    t: "The outer walls add 25% damage on every bounce.",
    i: I.bolt,
    c: "#c98a00",
    h: 1,
  },
  lanes: {
    n: "Two lanes",
    t: "A wall splits the board. Portals join the sides.",
    i: I.line,
    c: "#6b6455",
    h: 2,
  },
  blades: { n: "Blades", t: "Three more spinning blades on every screen.", i: I.star, c: "#93324f", h: 2 },
  gates: { n: "Gate rush", t: "x2 gates all the way up the board.", i: I.gate, c: "#1b8f86", h: 1 },
  doors: { n: "Open doors", t: "Drifting portals all over the board.", i: I.swirl, c: "#a04fe0", h: 1 },
  yard: { n: "Barrel yard", t: "Exploding barrels everywhere.", i: I.flame, c: "#a3472a", h: 1 },
  pinball: { n: "Pinball", t: "Bumpers and flippers everywhere. Every one adds damage.", i: I.ring, c: "#c4522a", h: 1 },
  zig: { n: "Zigzag", t: "Ledges reach in from both sides.", i: I.zig, c: "#3569b8", h: 2 },
  carousel: { n: "Carousel", t: "Every wall slowly turns.", i: I.loop, c: "#8a7414", h: 1 },
  curl: {
    n: "Curling spells",
    t: "Every spell curves to one side. The side swaps each cast.",
    i: I.swirl,
    c: "#8a4fc4",
    h: 2,
  },
  twin: {
    n: "Crossfire",
    t: "Half your spells fly in from the far end, mirroring your aim.",
    i: I.mirror,
    c: "#2f8f8a",
    h: 1,
  },
  endless: {
    n: "Endless sky",
    t: "Spells that leave the far end come back in from your side.",
    i: I.loop,
    c: "#4a5fd0",
    h: 1,
  },
  drift: {
    n: "Flying broom",
    t: "You drift from side to side. Time your cast.",
    i: I.hat,
    c: "#8a5a2c",
    h: 2,
  },
  dark: {
    n: "Lights out",
    t: "Your aim line is short. Spells deal 60% more damage.",
    i: I.moon,
    c: "#2c2a5a",
    h: 2,
  },
  squeeze: {
    n: "Tight hall",
    t: "The side walls close in. Everything is packed together.",
    i: I.gate,
    c: "#6a5a3a",
    h: 1,
  },
  shrink: {
    n: "Closing hall",
    t: "The far wall moves in after every cast, crushing what it meets.",
    i: I.glass,
    c: "#b03048",
    h: 2,
  },
  belt: {
    n: "Conveyor",
    t: "The whole board slides one step toward you after every cast.",
    i: I.arrow,
    c: "#a8661a",
    h: 1,
  },
  veils: {
    n: "One-way hall",
    t: "Green veils let spells through going up and bounce them coming back.",
    i: I.shield,
    c: "#2f9f5a",
    h: 1,
  },
  battery: {
    n: "Battery",
    t: "Hit the red buttons and cannons fire all over the board.",
    i: I.sun,
    c: "#c23a2c",
    h: 1,
  },
  flails: {
    n: "Iron yard",
    t: "Iron balls on chains. Hit them and they swing through enemies.",
    i: I.ring,
    c: "#5a6078",
    h: 1,
  },
  slides: {
    n: "Slide park",
    t: "Slides carry spells up the board and make them 25% stronger.",
    i: I.zig,
    c: "#2f7fb0",
    h: 1,
  },
  frozen: {
    n: "Cold snap",
    t: "Every enemy wears a shield of 1.",
    i: I.ice,
    c: "#2f7fb0",
    h: 3,
  },
  horde: { n: "Horde", t: "Far more enemies, but each one is weaker.", i: I.orbs, c: "#7d3f52", h: 2 },
  giants: { n: "Giants", t: "Fewer enemies. All of them huge.", i: I.skull, c: "#8c1f2e", h: 2 },
  rush: { n: "Rush hour", t: "More enemies, and they need one less cast to reach you.", i: I.glass, c: "#e0405e", h: 3 },
  elites: { n: "Elite guard", t: "Many more elites. They carry chests.", i: I.crown, c: "#b08a1a", h: 3 },
  // rules in pieces2.js
  bxghost: { n: "Ghost walls", t: "Half the walls are only outlines. They trade places after every cast.", i: I.eye, c: "#6a5f9c", h: 1 },
  bxtrain: { n: "Night train", t: "A long train of platforms runs around the whole board.", i: I.line, c: "#b0781a", h: 2 },
  bxswap: { n: "Fickle doors", t: "Portals everywhere. They swap partners after every cast.", i: I.loop, c: "#a04fe0", h: 1 },
  bxwinds: { n: "Two winds", t: "The far half blows one way, the near half the other. They swap each cast.", i: I.fan, c: "#3f8f9c", h: 1 },
  bxturn: { n: "Quarter turn", t: "Walls on a gold pin turn a quarter after every cast.", i: I.gear, c: "#8a7414", h: 2 },
  bxcorner: { n: "Side step", t: "You cast from the left side, then from the right.", i: I.hat, c: "#8a5a2c", h: 1 },
  bxrings: { n: "Ring run", t: "One spell through all three rings of a chain hits twice as hard.", i: I.ring, c: "#b08a1a", h: 1 },
  bxstar: { n: "Beating stars", t: "Stars pull spells in on one cast and push them away on the next.", i: I.sun, c: "#7348b8", h: 1 },
  bxrows: { n: "Sliding floor", t: "Rows of the board slide sideways after every cast, enemies and all.", i: I.arrow, c: "#1f7f6a", h: 1 },
  bxbridges: { n: "Drawbridges", t: "A drawbridge blocks every screen. Four hits open it until the cast ends.", i: I.gate, c: "#8a5a2c", h: 2 },
  bxbricks: { n: "Walled up", t: "Bricks break in one hit and are back next cast.", i: I.line, c: "#a3472a", h: 2 },
  bxjaws: { n: "Slamming doors", t: "A pair of big doors on every screen slides open and shut.", i: I.gate, c: "#93324f", h: 2 },
  bxhall: { n: "Restless hall", t: "The hall is narrow and jumps to the other side after every cast.", i: I.zig, c: "#6a5a3a", h: 1 },
  bxsink: { n: "Sinkholes", t: "Holes in the floor swallow spells. They move after every cast.", i: I.moon, c: "#8c1f2e", h: 3 },
  bxshields: { n: "Shield wall", t: "Most enemies carry a shield of 3 in front. New shields every cast.", i: I.shield, c: "#3569b8", h: 3 },
  bxgap: { n: "One way through", t: "A wall crosses every screen. Its only gap moves after every cast.", i: I.lock, c: "#5a5468", h: 3 },
};
const PRIZES = {
  // by how hard the twist is
  pts: { n: (h) => "+" + (h + 1) + " skill points", i: I.star, c: "#1b8f86" },
  chest: { n: (h) => ["Rare", "Epic", "Legendary"][h - 1] + " relic chest", i: I.chest, c: "#b08a1a" },
  heal: { n: (h) => "Heal " + (20 + h * 15) + "%", i: I.heart, c: "#b83a6a" },
  ess: { n: (h) => "+" + h * 30 + " essence", i: I.gem, c: "#7348b8" },
  rr: { n: (h) => "+" + (h + 1) + " rerolls", i: I.die, c: "#8a7414" },
  gear: { n: (h) => ["Fine", "Rare", "Rare"][h - 1] + " gear or better", i: I.hat, c: "#c23a4b" },
};

/* ---------- Ranks: 50 of them, every reward visible from day one ---------- */
const ROBES = [
  ["Apprentice blue", "#3d3a8c", "#2f2a6b"],
  ["Moss", "#3f7a3a", "#2a5427"],
  ["Ember", "#c4522a", "#8a3417"],
  ["Frost", "#4a9cc4", "#2f6f94"],
  ["Storm", "#8a4fd0", "#5b2fa8"],
  ["Midnight", "#2a2436", "#14101f"],
  ["Bloodmoon", "#b01f3a", "#6e0f22"],
  ["Archmage gold", "#e0b02a", "#a8780f"],
];
const TRACK = Array.from({ length: 50 }, (_, j) => {
  const i = j + 1,
    m = {
      2: ["relic", "x_ruby"],
      3: ["pts"],
      4: ["rr"],
      5: ["robe", 1],
      6: ["start", 1],
      8: ["four"],
      9: ["gear", 2],
      10: ["pts"],
      12: ["robe", 2],
      14: ["rr"],
      15: ["start", 1],
      18: ["pts"],
      19: ["gear", 2],
      20: ["robe", 3],
      24: ["rr"],
      25: ["start", 2],
      27: ["robe", 4],
      28: ["pts"],
      30: ["hp"],
      33: ["gear", 3],
      34: ["robe", 5],
      35: ["start", 2],
      38: ["pts"],
      40: ["five"],
      44: ["robe", 6],
      46: ["start", 3],
      50: ["robe", 7],
    }[i];
  const k = Object.keys(RELICS).find((k) => RELICS[k].rk == i);
  return k ? ["relic", k] : m && m[0] != "relic" ? m : ["ess", 30 + i * 12];
});
const RW = {
  pts: () => ["+1 skill point at the start of every run", I.star, "#1b8f86"],
  rr: () => ["+1 reroll in every run", I.die, "#8a7414"],
  robe: (a) => [ROBES[a][0] + " robe", I.hat, ROBES[a][1]],
  start: (a) => [
    "Start every run with " + ["", "a rare", "an epic", "a legendary"][a] + " relic",
    I.chest,
    "#b08a1a",
  ],
  four: () => ["Relic chests show a 4th choice", I.chest, "#a04fe0"],
  five: () => ["Relic chests show a 5th choice", I.chest, "#e0405e"],
  gear: (a) => ["A " + ["", "fine", "rare", "mythic"][a] + " piece of gear", I.hat, "#c23a4b"],
  hp: () => ["+30 health, forever", I.heart, "#b83a6a"],
  ess: (a) => [a + " essence", I.gem, "#7348b8"],
  relic: (k) => ["New relic: " + RELICS[k].n, RELICS[k].i, RELICS[k].c],
};
const xpFor = (r) => 50 + r * 40; // to go from rank r to r+1

/* ---------- Infinite mode: a pact every five floors. Good and bad, both huge ---------- */
const PACTS = {
  swarm: { n: "Swarm", t: "Twice the enemies. Twice the drops.", c: "#a01f3a", i: I.skull },
  frenzy: {
    n: "Frenzy",
    t: "Every cast fires twice. Enemies need 1 less cast to reach you.",
    c: "#c4522a",
    i: I.bolt,
  },
  rubber: {
    n: "Rubber world",
    t: "+12 bounces for all spells. Every enemy starts frozen in ice.",
    c: "#3569b8",
    i: I.zig,
  },
  titan: {
    n: "Titans",
    t: "All spells twice as big. Enemies have 80% more health.",
    c: "#a8661a",
    i: I.ring,
  },
  glass: { n: "Glass world", t: "Triple damage. Half your health.", c: "#5a7d99", i: I.heart },
  powder: {
    n: "Powder keg",
    t: "Every enemy explodes when it dies. They all hit 50% harder.",
    c: "#8a4a14",
    i: I.sun,
  },
  greed: {
    n: "Greed",
    t: "Every relic counts double. Enemies have 60% more health.",
    c: "#8a7414",
    i: I.gem,
  },
  doors: {
    n: "Open doors",
    t: "Extra portals on every floor, and spells gain 50% each time they use one.",
    c: "#7a3fa8",
    i: I.swirl,
  },
};

/* ---------- Gear: kept forever ---------- */
const GEAR = {
  wand: {
    n: "Wand",
    b: {
      oak: { n: "Oak wand", t: "Spells fly in single file.", c: "#7a5230", i: I.line },
      fan: { n: "Fan wand", t: "Spells fire together in a wide fan, 25% stronger.", c: "#7348b8", i: I.fan },
      twin: { n: "Twin wand", t: "Every projectile forks in two, each 40% weaker.", c: "#1b8f86", i: I.fork },
      staff: {
        n: "Great staff",
        t: "Half as many projectiles, but big and 2.3 times stronger.",
        c: "#c23a4b",
        i: I.arrow,
      },
    },
  },
  hat: {
    n: "Hat",
    b: {
      point: { n: "Pointy hat", t: "+2 bounces.", c: "#3569b8", i: I.hat },
      hood: { n: "Ember hood", t: "Hits burn for half damage again.", c: "#c4522a", i: I.flame },
      cowl: { n: "Frost cowl", t: "One hit in five freezes.", c: "#2f7fb0", i: I.ice },
      halo: { n: "Storm halo", t: "Critical hits call lightning.", c: "#8a7414", i: I.bolt },
    },
  },
  charm: {
    n: "Charm",
    b: {
      cat: { n: "Black cat", t: "+15% crit chance.", c: "#4b3a63", i: I.cat },
      glass: { n: "Old spellbook", t: "Start with 4 extra rerolls.", c: "#4b6079", i: I.book },
      dice: { n: "Loaded dice", t: "Start with 30% luck.", c: "#8a7414", i: I.die },
      idol: { n: "Grinning idol", t: "Start with a random relic.", c: "#3f8a3a", i: I.skull },
    },
  },
};
const AFFIX = {
  dmg: { t: (v) => "+" + v + "% damage", v: [8, 14, 22, 35], f: (s, v) => (s.mul += v / 100) },
  hp: { t: (v) => "+" + v + " health", v: [8, 15, 25, 40], f: (s, v) => (s.hp += v) },
  crit: { t: (v) => "+" + v + "% crit", v: [4, 7, 11, 16], f: (s, v) => (s.crit += v / 100) },
  luck: { t: (v) => "+" + v + "% luck", v: [6, 10, 16, 25], f: (s, v) => (s.luck += v / 100) },
  bounce: {
    t: (v) => "+" + v + " bounce" + (v > 1 ? "s" : ""),
    v: [1, 1, 2, 3],
    f: (s, v) => (s.bounce += v),
  },
  bolts: {
    t: (v) => "+" + v + " shot" + (v > 1 ? "s" : "") + " for your first spell",
    v: [1, 1, 1, 2],
    min: 1,
    f: (s, v) => (s.shots += v),
  },
};
const QUAL = ["Plain", "Fine", "Rare", "Mythic"];
const UPS = {
  dmg: { t: "+6% damage", c: "#c23a4b", i: I.sun, f: (s, v) => (s.mul += 0.06 * v) },
  hp: { t: "+8 health", c: "#b83a6a", i: I.heart, f: (s, v) => (s.hp += 8 * v) },
  luck: { t: "+5% luck", c: "#8a7414", i: I.gem, f: (s, v) => (s.luck += 0.05 * v) },
};
