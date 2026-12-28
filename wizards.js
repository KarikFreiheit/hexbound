/* Hexbound: the ten wizards. Who they are, what they change, how they are unlocked, their looks and the moment you meet one.
   Loaded after menus.js. Ten more are in wizards2.js, the path of ten steps, the page and the choice on the home screen in wizpath.js. S.wz is the one you picked, run.wz the one playing this run. */
const WZT = { bram: { dmg: 0.75, up: 0.1 }, tansy: { dmg: 0.75 }, fitch: { hp: 0.7 }, orla: {}, juno: { zap: 1 }, pim: { dmg: 0.8, up: 0.15 }, rook: { near: 1.5, far: 0.8 }, nix: { hp: 0.7, eat: 1 }, sefa: { dmg: 1.3, up: 0.06 } };
S.wz ??= "wren";
/* m: rules for mod() in plug.js */
const WZ = {
  wren: {},
  bram: { m: { cast: () => 1, dmg: () => WZT.bram.dmg * (1 + WZT.bram.up * run.r) } },
  tansy: {
    m: { shots: () => 1, dmg: () => WZT.tansy.dmg },
    cast(L) {
      const q = L[L.length - 1];
      if (q) ((q.d *= 2), (q.rs = (q.rs || 1) * 1.6));
      if (q && w6("tansy", 10)) L.push({ ...q, f: q.f + 0.12, t: q.t + 0.1 });
    },
  },
  fitch: { m: { opts: () => 1, hp: () => (w6("fitch", 8) ? 0.85 : WZT.fitch.hp), dmg: () => [0, 0.5, 1, 1, 1, w6("fitch", 2) ? 1.4 : 1, 2][wzDie()] } },
  orla: {},
  juno: {
    m: { bnc: () => (w6("juno", 8) ? -1 : -2) },
    cast() {
      bolt(GX, K - 10, w6("juno", 2) ? 3 : 2, best() * WZT.juno.zap, 3000);
      if (over_) for (const e of pwWired()) (zaps.push({ p: [e.x, cam, e.x, e.y], l: 0.25 }), hurt(e, best() * WZT.juno.zap, { area: 1, c: "#8fdcff" }));
      if (w6("juno", 10) && run.casts % 3 == 0) for (const e of [...foes].sort(() => R() - 0.5).slice(0, 8)) (zaps.push({ p: [e.x + rr(-40, 40), cam, e.x, e.y], l: 0.3, c: "#8fdcff" }), hurt(e, best(), { area: 1, c: "#8fdcff" }));
    },
  },
  pim: { m: { dmg: () => WZT.pim.dmg } },
  rook: {
    hurt() {
      const d = best() * ovr() * (w6("rook", 6) ? 3 : 1.5);
      ring(GX, K + 10, 190, "#ff8a3c", 1);
      for (const e of [...foes])
        if (!e.dead && e.go == null && hyp(e.x - GX, e.y - K) < 230) (hurt(e, d, { area: 1, c: "#ffb35c" }), w6("rook", 6) && push(e, 60));
    },
  },
  nix: { m: { hp: () => (w6("nix", 8) ? 0.85 : WZT.nix.hp), dmg: () => (w6("nix", 6) && run.hp < maxHp() / 2 ? 1.25 : 1), heal: () => (wzEat ? 1 : 0) } },
  sefa: {
    m: { dmg: () => WZT.sefa.dmg * (1 + WZT.sefa.up * (run.wzc || 0)), bnc: () => (w6("sefa", 2) && run.wzc > 4 ? 2 : 0) },
    cast() {
      if (w6("sefa", 10) && run.wzc > 4) w6Beam();
      run.wzc = run.wzx ? run.wzc || 0 : Math.min(5, (run.wzc || 0) + 1);
      run.wzx = 0;
    },
    hurt() {
      if (!run.wzx) run.wzc = w6("sefa", 6) ? Math.max(0, (run.wzc || 0) - 2) : 0;
      run.wzx = 1;
    },
  },
};
let wzEat = 0;
const wzD = () => WZ[run ? run.wz : S.wz] || WZ.wren;
for (const k of ["cast", "shots", "opts", "bnc", "dmg", "hp", "chg", "heal"]) mod(k, () => wzD().m?.[k]?.());
const wzFull = () => run.wz == "sefa" && slots().filter((k) => !isStart(k)).length > (w6("sefa", 8) ? 1 : 0);
// the gambler's die for this cast. It follows from the run and the cast, so leaving and coming back does not roll again
let wzDk = "",
  wzDv = 1;
function wzDie() {
  const k = (run.wzr ??= (Math.random() * 1e6) | 0) + D() * 977 + run.r * 31;
  if (k != wzDk) ((wzDk = k), (wzDv = seeded(k, () => (w6("fitch", 10) ? Math.max(1 + ((R() * 6) | 0), 1 + ((R() * 6) | 0)) : 1 + ((R() * 6) | 0)))));
  return wzDv;
}
ON.start.push(() => {
  if (run.wz != "orla") return;
  const c = SPELLS[slots()[0]].cl,
    L = Object.keys(SPELLS).filter((k) => !SPELLS[k].tier && SPELLS[k].cl != c && !hasSp(k));
  if (L.length) learn((run.wz2 = any(L)));
  run.pts = Math.max(0, run.pts - 1);
});
ON.cast.push((L) => wzD().cast?.(L));
ON.hurt.push((e, n) => wzD().hurt?.(e, n));
ON.clear.push(() => {
  if (run.wz == "orla" && !w6("orla", 8)) run.pts = Math.max(0, run.pts - 1);
});
ON.kill.push((e) => {
  if (run.wz != "nix") return;
  const h = run.hp;
  wzEat++;
  heal(WZT.nix.eat);
  wzEat--;
  run.wzn = (run.wzn || 0) + run.hp - h;
  if (wzMotes.length < 24) wzMotes.push({ x: e.x, y: e.y, t: T });
});
const wzDoor = (s) => {
  pump(s, 1 + WZT.pim.up);
  ring(s.x, s.y, 24, "#c79bff");
  if (!s.sub) wzTop((s.wzp = (s.wzp || 0) + 1));
};
const wzMoves = (q) => q && (q.slide || q.rise || q.spin || q.trk || q.tick);
ON.used.push((s, k) => {
  if (run.wz != "pim") return;
  if (k != "bump" && (k != "wall" || wzMoves(s.wall))) wzDoor(s);
  if (k != "portal" || s.sub) return;
  const e = w6("pim", 2) && nearest(s.x, s.y, null, 700);
  if (e) turnTo(s, e);
  if (w6("pim", 6) && !s.one.wzt) ((s.one.wzt = 1), twin(s, Math.atan2(s.vy, s.vx) + 0.4, 0.5));
});
ON.stage.push(() => {
  if (run.wz != "pim") return;
  for (let j = 0; j < (w6("pim", 10) ? 2 : 1); j++) for (let i = 0; i < 40; i++) {
    const q = { t: "portal", x: rr(40, 180), x2: rr(210, 350), y: K - (K - TOP) * rr(0.25, 0.5), y2: FT + (K - FT) * rr(0.12, 0.3), c: 1 + j, id: 4900 + j };
    if (i < 39 && (blocked(q.x, q.y, 26) || blocked(q.x2, q.y2, 26))) continue;
    objs.push(Object.assign(q, { x0: q.x, y0: q.y, x20: q.x2, y20: q.y2 }));
    break;
  }
});
{
  const die0 = die,
    rx0 = reactFx,
    fm0 = foeMul,
    ph0 = pieceHit;
  die = (e, o) => {
    wzEat++;
    try {
      die0(e, o);
    } finally {
      wzEat--;
    }
  };
  reactFx = (r, e, d, k) => {
    rx0(r, e, d, k);
    bump("react");
    if (run.wz == "orla") wzTop(cs.re);
    if (run.wz == "orla" && can("wz", "leap", 12)) bolt(e.x, e.y, w6("orla", 6) ? 2 : 1, d * 0.4, 200, e);
    if (w6("orla", 2) && can("wz", "rheal", 3)) heal(1);
    if (w6("orla", 10) && (cs.rx10 = (cs.rx10 || 0) + 1) % 10 == 0 && can("wz", "wave", 5)) w6Wave("#ffb0e4", 0.7);
  };
  foeMul = (e, o, c) => fm0(e, o, c) * (run.wz == "rook" ? (e.n <= 1 ? WZT.rook.near : w6("rook", 8) ? 0.9 : WZT.rook.far) : 1);
  pieceHit = (s, q) => {
    ph0(s, q);
    if (run.wz == "pim" && (q.t == "flip" || q.t == "flail")) wzDoor(s);
  };
}

/* ---------- How they look ----------
   Drawn in the wizard's own frame: the head is a circle of 10 at 0,-8, shoulders at -2, the hem at 30, a hat rises to about -48.
   robe: [name, front, sides]. t: how far the tip of the hat sways. */
const wzBlob = (c, x, y, ...q) => {
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(x, y);
  for (let i = 0; i < q.length; i += 4) g.quadraticCurveTo(q[i], q[i + 1], q[i + 2], q[i + 3]);
  g.fill();
};
const wzStarArt = (c, x, y, r) => {
  const p = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5,
      q = i % 2 ? r * 0.45 : r;
    p.push(x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  poly(c, ...p);
};
const wzBolt = (c, x, y, z) => poly(c, x + 2 * z, y - 7 * z, x - 4 * z, y + 1 * z, x - 0.5 * z, y + 1 * z, x - 2 * z, y + 7 * z, x + 4 * z, y - 2 * z, x + 0.5 * z, y - 2 * z);
const WZL = {
  wren: {
    skin: "#efbd96", nose: "#e09a78", hair: "#b4522a", brow: "#8f3d1e", wood: "#8a6238", light: "#5ff5e0", trim: "#ffd45e",
    robe: ["", "#4a48a8", "#2f2a6b"],
    back() {
      for (const s of [-1, 1]) wzBlob("#b4522a", s * 4, -18, s * 16, -16, s * 13, -3, s * 10, 0, s * 8, -6, s * 9, -10, s * 4, -18);
    },
    front() {
      for (const s of [-1, 1]) for (const [a, b] of [[7, -4.4], [5.4, -2.6]]) el(s * a, b, 0.8, 0.8, "#b8683f");
      wzBlob("#b4522a", -9, -14, -8, -8, -4, -11, -1, -8, 1, -12, 5, -9, 9, -14);
      ln("#8a3f2c", 1.5, -2.6, 0.4, 0, 1.6, 2.6, 0.4);
      poly("#ffd45e", -7, 2, 7, 2, 2, 8, 0, 6, -2, 8); // an apprentice's scarf
      poly("#ffd45e", 1, 6, 6, 17, 1, 16);
    },
    hat(c, d, t) {
      wzBlob(c, -14, -14, -8, -32, -2 + t, -46, 8 + t, -48, 13 + t, -39, 7, -36, 12, -14);
      el(0, -14, 23, 5.6, d);
      ln("#ffd45e", 3.4, -12, -18.5, 11.5, -18.5);
      wzStarArt("#ffd45e", -1, -28, 7);
    },
    tip() {
      ln("#8a6238", 4, 0, 0, 8, -3, 7, 6);
    },
  },
  bram: {
    skin: "#f4d3bd", nose: "#eab0a0", hair: "#f3ecff", brow: "#ffffff", bw: 4, eye: "sleepy", wood: "#6b5238", light: "#ffc46b", trim: "#e0a94a", wide: 1.12,
    robe: ["", "#2f7f78", "#1d5450"],
    front(h, t) {
      wzBlob("#f3ecff", -10, -5, -14, 10, -5, 19, -2 + t * 0.4, 29, 2 + t * 0.5, 21, 14, 10, 10, -5, 5, 1, 0, -1, -5, 1, -10, -5);
      ln("#d8cfe8", 1.6, -4, 5, -3, 14);
      ln("#d8cfe8", 1.6, 4, 5, 3, 13);
      wzBlob("#ffffff", 0, -2, -7, -4, -9, 2, -4, 3, 0, 0, 4, 3, 9, 2, 7, -4, 0, -2);
      ln("#e0a94a", 1.8, -13, 8, -11, 18); // watch on a chain
      el(-11, 21, 4.6, 4.6, "#e0a94a");
      el(-11, 21, 3, 3, "#fff6dc");
      ln("#1a1026", 1, -11, 19, -11, 21, -9.6, 21.6);
    },
    hat(c, d, t) {
      wzBlob(c, -12, -13, -14, -38, 6, -39, 28 + t, -38, 27 + t * 1.6, -12, 20 + t, -28, 12, -13);
      for (const [a, b] of [[-4, -30], [6, -33]]) el(a, b, 1.9, 1.9, "#ffe9b0");
      ln("#f3ecff", 6.4, -11, -14.5, 11, -14.5);
      el(27 + t * 1.6, -10, 5, 5, "#f3ecff");
    },
    tip() {
      poly("#e0a94a", -7, -10, 7, -10, 0, 0, 7, 10, -7, 10, 0, 0);
    },
  },
  tansy: {
    skin: "#8f5836", nose: "#a96a45", hair: "#2c1a18", brow: "#2c1a18", wood: "#5f7a34", light: "#b6f25c", trim: "#ffe07a", wide: 1.06, tall: 0.92,
    robe: ["", "#6fae45", "#3f7230"],
    back() {
      for (const s of [-1, 1]) {
        el(s * 14, -9, 8.6, 9, "#2c1a18");
        el(s * 13, 0, 6, 6, "#2c1a18");
      }
    },
    front() {
      for (const s of [-1, 1]) el(s * 6.6, -3.4, 2.4, 1.6, "#c8685a88");
      wzBlob("#fff", -4, 0, 0, 5, 4, 0, 0, 1.6, -4, 0);
      for (const [a, b, c] of [[-9, 22, "#ff8fb0"], [0, 25, "#ffe07a"], [9, 22, "#fff"]]) {
        for (let i = 0; i < 5; i++) el(a + Math.cos(i * 1.257) * 2.3, b + Math.sin(i * 1.257) * 2.3, 1.7, 1.7, c);
        el(a, b, 1.3, 1.3, "#c4722a");
      }
    },
    hat(c, d, t) {
      el(0, -14.5, 29, 6.6, "#c9983f");
      el(0, -16, 29, 5.6, "#edc566");
      wzBlob("#edc566", -13, -16, -13, -33, 0 + t * 0.4, -33, 13, -33, 13, -16);
      ln(c, 5, -12.6, -19, 12.6, -19);
      for (const [a, b, z] of [[-9, -20, "#ff8fb0"], [-1, -21, "#fff"]]) {
        for (let i = 0; i < 5; i++) el(a + Math.cos(i * 1.257 + 0.5) * 3.4, b + Math.sin(i * 1.257 + 0.5) * 3.4, 2.6, 2.6, z);
        el(a, b, 2, 2, "#ffb52e");
      }
    },
    tip() {
      el(6, -4, 7, 3.4, "#8fd04a", -0.7);
      el(-5, -5, 6, 3, "#5f9a34", 0.8);
    },
  },
  fitch: {
    skin: "#dca273", nose: "#c98a5c", hair: "#1c1420", brow: "#1c1420", wood: "#7a5468", light: "#ff7a94", trim: "#ffd45e",
    robe: ["", "#b3243f", "#4d1226"],
    back() {
      wzBlob("#1c1420", -10, -14, -14, -2, -9, 1, -8, -8, -4, -14);
      wzBlob("#1c1420", 10, -14, 14, -2, 9, 1, 8, -8, 4, -14);
    },
    front(h) {
      ln("#1c1420", 2.4, 7.4, -15.4, 2.4, -14 + (h ? 3 : 0)); // one brow always up
      ln("#1c1420", 2.2, -8.5, -2.4, -4, -0.6, 0, -1.8, 4, -0.6, 8.5, -2.4);
      ln("#fff", 1.6, -2.4, 1.6, 3.4, 1);
      poly("#1c1420", -2.6, 3.4, 2.6, 3.4, 0, 9);
      for (const [a, b] of [[0, 13], [0, 22], [-6, 26], [6, 26]]) poly("#ffd45e", a, b - 3.6, a + 2.6, b, a, b + 3.6, a - 2.6, b);
    },
    hat(c, d, t) {
      g.save();
      g.translate(1, -14);
      g.rotate(0.14 + t * 0.01);
      poly(d, -10, 0, -13, -29, 13, -29, 10, 0);
      poly(c, -4, 0, -5, -29, 6, -29, 4, 0);
      el(0, -29, 13, 3.4, c);
      el(0, 0, 21, 4.6, d);
      ln("#ffd45e", 4, -10, -4.4, 10, -4.4);
      g.translate(8, -11);
      g.rotate(0.3);
      box("#fff", -5, -8, 10, 14, 1.6);
      poly("#e0304c", 0, -5, 2.8, -1, 0, 3, -2.8, -1);
      g.restore();
    },
    tip() {
      poly("#ffd45e", 0, -9, 8, 0, 0, 9, -8, 0);
    },
  },
  orla: {
    skin: "#c98a62", nose: "#b67450", hair: "#e9edf7", brow: "#4a3040", wood: "#6e5a86", light: "#ffd9f2", trim: "#ffd45e",
    robe: ["", "#2f8fc4", "#cf4f2a"],
    back() {
      wzBlob("#eef3ff", 0, -18, -18, -16, -14, 14, -9, 14, -7, 4, -6, -10, 0, -18);
      wzBlob("#2a1a2c", 0, -18, 18, -16, 14, 14, 9, 14, 7, 4, 6, -10, 0, -18);
    },
    body(c, d) {
      // one half fire, one half frost
      poly(d, -24, 30, -13, -2, 0, -2, 0, 30);
      poly(c, 0, 30, 0, -2, 13, -2, 24, 30);
      poly("#ffb35c", -19, 27, -16, 16, -12, 22, -9, 13, -6, 27);
      for (let i = 0; i < 3; i++) ln("#e6f7ff", 1.8, 13 + Math.cos(i * 1.05) * 5, 19 + Math.sin(i * 1.05) * 5, 13 - Math.cos(i * 1.05) * 5, 19 - Math.sin(i * 1.05) * 5);
      ln("#ffd45e", 2, 0, 2, 0, 29);
    },
    eyes: ["#c8441c", "#1f78b8"],
    front() {
      wzBlob("#eef3ff", 0, -17, -8, -15, -10, -8, -5, -12, 0, -17);
      wzBlob("#2a1a2c", 0, -17, 8, -15, 10, -8, 5, -12, 0, -17);
      ln("#8a3f3a", 1.7, -2.4, 0.6, 0, 1.2, 2.4, 0.6);
    },
    hat(c, d, t) {
      wzBlob(d, 1, -13, -14, -13, -13, -14, -16, -34, -25 + t, -43, -10, -40, 1, -24);
      wzBlob(c, -1, -13, 14, -13, 13, -14, 16, -34, 25 + t, -43, 10, -40, -1, -24);
      el(-25 + t, -43, 3.6, 3.6, "#ffb35c");
      el(25 + t, -43, 3.6, 3.6, "#bfefff");
      ln("#ffd45e", 4, -13, -14.5, 13, -14.5);
      poly("#ffd45e", 0, -22, 4, -15, 0, -9, -4, -15);
    },
    tip() {
      ln("#6e5a86", 4, 0, 6, -8, -3, -7, -10);
      ln("#6e5a86", 4, 0, 6, 8, -3, 7, -10);
      el(-7, -10, 4, 4, "#ff8a3c");
      el(7, -10, 4, 4, "#8fe3ff");
    },
  },
  juno: {
    skin: "#6b412c", nose: "#7d5038", hair: "#6fe0ff", brow: "#3fb8e8", wood: "#8f96ad", light: "#8fdcff", trim: "#ffe07a",
    robe: ["", "#6a4be0", "#38239a"],
    back() {
      poly("#6fe0ff", -8, -16, -21, -21, -14, -12, -23, -8, -13, -5, -17, 3, -7, 0);
      poly("#6fe0ff", 8, -16, 21, -21, 14, -12, 23, -8, 13, -5, 17, 3, 7, 0);
    },
    front() {
      wzBolt("#ffe07a", 0, 17, 1.25);
      poly("#6fe0ff", -10, -14, -7, -9, -4, -13, 0, -9, 3, -13, 7, -9, 10, -14);
      wzBlob("#fff", -4.4, -0.4, 0, 5.4, 4.4, -0.4, 0, 0.6, -4.4, -0.4);
    },
    hat(c, d, t) {
      poly(d, -13, -14, -6, -28, -12, -28, 3 + t, -50, 2, -34, 9, -35, 12, -14);
      poly(c, -4, -14, 1, -27, -5, -28, 3 + t, -50, -1, -31, 5, -32, 6, -14);
      ln("#4b4460", 6.6, -13, -15, 13, -15); // goggles, pushed up
      for (const s of [-1, 1]) {
        el(s * 5.4, -16, 5.4, 5, "#c9a24a");
        el(s * 5.4, -16, 3.7, 3.4, "#bff1ff");
        el(s * 5.4 - 1, -17.2, 1.2, 1, "#fff");
      }
    },
    tip() {
      ln("#8f96ad", 3, -8, 5, -8, -7);
      ln("#8f96ad", 3, 8, 5, 8, -7);
      ln("#8f96ad", 3, -8, 5, 8, 5);
    },
  },
  pim: {
    skin: "#f6cfa8", nose: "#ee9f80", hair: "#ef8a2f", brow: "#d06f1c", eye: "specs", wood: "#7a5a3a", light: "#c79bff", trim: "#c79bff", wide: 0.98, tall: 0.9,
    robe: ["", "#d9861f", "#8f4d12"],
    back() {
      for (const s of [-1, 1]) wzBlob("#ef8a2f", s * 5, -17, s * 19, -17, s * 14, -7, s * 19, -4, s * 12, 2, s * 9, -3, s * 5, -17);
    },
    front() {
      wzBlob("#ef8a2f", -10, -4, -12, 8, -6, 12, -2, 7, 0, 14, 2, 7, 6, 12, 12, 8, 10, -4, 5, 2, 0, 0, -5, 2, -10, -4);
      el(0, 2.6, 2.6, 1.5, "#8a3f2c");
      g.save();
      g.translate(0, 22);
      circ(0, 0, 6, "#c79bff", 2.4);
      el(0, 0, 4.4, 4.4, "#3a1f66");
      el(1, -1, 1.4, 1.4, "#fff");
      g.restore();
    },
    hat(c, d, t) {
      // the middle of the hat is somewhere else
      const b = Math.sin(T * 2.3) * 1.5;
      poly(c, -14, -14, -9, -25, 10, -25, 12, -14);
      el(0, -14, 22, 5.4, d);
      el(0.5, -25, 9.8, 2.6, "#3a1f66");
      circ0(0.5, -25, 10.4, 3, "#c79bff", 2.2);
      g.save();
      g.translate(6 + t, -34 + b);
      g.rotate(0.22);
      poly(c, -7.6, 0, -1, -17, 7.6, 0);
      circ0(0, 0, 8.4, 2.6, "#c79bff", 2.2);
      g.restore();
    },
    tip() {
      circ(0, 0, 9, "#a070f0", 3);
    },
  },
  rook: {
    skin: "#bd7f58", nose: "#a86a45", hair: "#2a2028", brow: "#2a2028", bw: 4, wood: "#5b5f70", light: "#ff8a3c", trim: "#9aa3b8", wide: 1.2,
    robe: ["", "#6d3230", "#3c2c38"],
    body(c, d) {
      poly(d, -23, 30, -15, -3, 15, -3, 23, 30);
      poly(c, -10, 30, -6, 0, 6, 0, 10, 30);
      ln("#9aa3b8", 5, -17, 15, 17, 15);
      box("#ffd45e", -4.5, 11, 9, 8, 2);
      for (const s of [-1, 1]) {
        el(s * 16, 2, 8, 6.6, "#8d95ab", s * 0.4);
        el(s * 16, 0.6, 5, 3, "#c5ccdc", s * 0.4);
      }
    },
    front() {
      wzBlob("#2a2028", -10, -7, -13, 7, 0, 10, 13, 7, 10, -7, 7, -1, 0, -2, -7, -1, -10, -7);
      ln("#f0d0b8", 1.6, -3.4, 2.4, 3.4, 2.4);
      ln("#8f4a38", 1.8, 4.4, -14.4, 6.4, -4); // an old scar
    },
    hat(c, d, t) {
      wzBlob("#8d95ab", -12, -13, -13, -29, 0, -30, 13, -29, 12, -13);
      poly("#c5ccdc", -3.4, -29, 0 + t * 0.2, -43, 3.4, -29);
      ln("#6b7288", 5, -12.6, -14.4, 12.6, -14.4);
      ln("#6b7288", 3, 0, -29, 0, -15);
      for (const a of [-9, -4.5, 4.5, 9]) el(a, -14.4, 1.3, 1.3, "#e8ecf6");
      for (const s of [-1, 1]) wzBlob("#f0e2c4", s * 11, -22, s * 21, -21, s * 20, -34, s * 25, -18, s * 11, -16);
    },
    tip() {
      box("#7b8399", -11, -6, 22, 12, 3);
      box("#b8c0d2", -11, -6, 22, 4, 2);
    },
  },
  nix: {
    skin: "#cdc4e6", nose: "#b9aed8", hair: "#150d1e", brow: "#150d1e", eyes: ["#e0203c", "#e0203c"], wood: "#3a2436", light: "#ff4a6a", trim: "#ff4a6a", wide: 0.88,
    robe: ["", "#6d1f4c", "#382048"],
    back() {
      wzBlob("#150d1e", 0, -19, -17, -18, -15, 16, -9, 19, -7, 4, 0, 0, 7, 4, 9, 19, 15, 16, 17, -18, 0, -19);
      poly("#8c1f4a", -9, 4, -19, -9, -5, -1); // the collar
      poly("#8c1f4a", 9, 4, 19, -9, 5, -1);
    },
    front() {
      wzBlob("#150d1e", 0, -18, -11, -17, -10, -6, -7, -12, 0, -12, 7, -12, 10, -6, 11, -17, 0, -18);
      ln("#5c2a4a", 1.6, -4, 0.4, 0, 1.6, 4, 0.4);
      poly("#fff", 1.6, 1, 4, 0.6, 3, 4);
      poly("#ff4a6a", 0, 5, 3, 9, 0, 14, -3, 9);
    },
    hat(c, d, t) {
      wzBlob(d, -12, -14, -15, -38, 6, -47, 20 + t, -51, 25 + t, -40, 14, -45, 11, -32, 9, -22, 12, -14);
      wzBlob(c, -5, -14, -8, -34, 6, -43, 1, -30, 5, -14);
      el(0, -14, 19, 4.4, d);
      ln("#ff4a6a", 2.6, -11, -17.6, 11, -17.6);
      g.save();
      g.translate(24 + t, -36);
      wzBlob("#ffe9a8", 3, -5, -6, -3, -2, 5, 0, 7, 5, 4, -1, 2, 3, -5);
      g.restore();
    },
    tip() {
      ln("#3a2436", 3.4, 0, 9, -8, 3, -7, -7);
      ln("#3a2436", 3.4, 0, 9, 8, 3, 7, -7);
    },
  },
  sefa: {
    skin: "#a86d48", nose: "#965c3a", hair: "#dcd6e0", brow: "#e8e2ec", eye: "closed", wood: "#9a7c58", light: "#fff0b8", trim: "#f0c86a", wide: 0.95,
    robe: ["", "#e9dcc0", "#b39a72"],
    back() {
      for (const s of [-1, 1]) ln("#dcd6e0", 4.6, s * 8, -8, s * 11, 4, s * 9, 15);
    },
    front() {
      wzBlob("#dcd6e0", 0, -17, -9, -16, -10, -8, -5, -12, 0, -13, 5, -12, 10, -8, 9, -16, 0, -17);
      for (const s of [-1, 1]) ln("#8a5436", 1.2, s * 6.6, -4, s * 7.6, -2.4);
      ln("#7a3f2c", 1.6, -3, 0.6, 0, 1.8, 3, 0.6);
      for (let i = -3; i < 4; i++) el(i * 2.8, 8.4 - Math.abs(i) * 1.5, 1.9, 1.9, i ? "#c8643c" : "#ffd45e"); // beads
      ln("#c8643c", 3.6, -15, 17, 15, 17);
    },
    hat(c, d, t) {
      wzBlob(d, -16, 0, -20, -28, -3 + t * 0.5, -35, 20, -28, 16, 0, 13, 2, 11, -3, 12, -18, 0, -19, -12, -18, -11, -3, -13, 2, -16, 0);
      wzBlob(c, -12, -6, -14, -26, -3 + t * 0.5, -32, 14, -26, 12, -6, 11, -19, 0, -20, -11, -19, -12, -6);
      circ(0, -23.6, 2.8, "#f0c86a", 2);
    },
    tip() {
      ln("#9a7c58", 3.4, 0, 6, -6, -6);
      el(8, -5, 6, 3, "#8fc45a", -0.6);
    },
  },
};
const circ0 = (x, y, a, b, c, w) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.beginPath();
  g.ellipse(x, y, a, b, 0, 0, TAU);
  g.stroke();
};
const wzId = () => {
    const k = run && mode != "home" ? run.wz : wzAtHome ? wzAt() : S.wz; // wzAt: the one you are looking at on the home screen
    return WZL[k] ? k : "wren";
  },
  wzLook = () => WZL[wzId()],
  wzLight = () => (lookOn("staff") ? STAFFS[lookOn("staff")][1] : wzLook().light);
// robe, face, hair and hat. h: low health, own: ignore bought looks (the wizard's own picture)
function wzBody(Z, h, own) {
  const RB = (!own && S.robe && ROBES[S.robe]) || w6Rb || w6RobeOf(own || wzId()) || Z.robe,
    t = Math.sin(T * 1.7) * 3,
    bl = T % 4.1 < 0.12 && !own ? 0.15 : 1;
  g.save();
  g.translate(0, 30);
  g.scale(Z.wide || 1, Z.tall || 1);
  g.translate(0, -30);
  Z.back?.(t);
  if (Z.body) Z.body(RB[1], RB[2]);
  else {
    poly(RB[2], -24, 30, -13, -2, 13, -2, 24, 30);
    poly(RB[1], -11, 30, -5, 0, 5, 0, 11, 30);
  }
  ln(Z.trim, 3, -23, 29, 23, 29);
  el(0, -8, 10, 9.5, Z.skin);
  for (const s of [-1, 1]) {
    const e = Z.eyes?.[s > 0 ? 1 : 0] || "#1a1026";
    if (Z.eye == "closed") ln("#4a2a1c", 1.8, s * 6, -8, s * 4, -7, s * 2, -8);
    else {
      if (Z.eye == "specs") {
        el(s * 4.6, -8, 4.6, 4.6, "#ffffffcc");
        circ(s * 4.6, -8, 4.6, "#4a3a66", 1.7);
      }
      if (Z.eyes) el(s * 4, -8, 2.7, 3 * bl, "#fff");
      el(s * 4, -8 + (Z.eye == "sleepy" ? 0.8 : 0), 2, (Z.eye == "sleepy" ? 1.5 : 2.8) * bl, e);
      if (Z.eyes) el(s * 4, -8, 0.9, 1.3 * bl, "#1a1026");
    }
    ln(Z.brow, Z.bw || 2.6, s * 7, -12.5, s * 2, -11 + (h ? -2 : 0));
  }
  el(0, -3.5, 3.2, 2.5, Z.nose);
  Z.front?.(h, t);
  if (own || !lookHat(RB, t, Z)) Z.hat(RB[1], RB[2], t);
  g.restore();
}
function wzStaff(Z, x0, y0, x1, y1) {
  ln(Z.wood, 5, x0, y0, x1, y1);
  g.save();
  g.translate(x1, y1);
  g.rotate(Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2);
  Z.tip();
  g.restore();
}
// a small picture: the whole wizard, or just the face
let w6Rb = 0; // a robe to try on, only for pictures
function wzPic(k, face, rb) {
  w6Rb = rb == null || rb === "" ? 0 : +rb ? (+rb > 1 ? ["", "#2b2148", "#130e22"] : ["", ...W6ROBE[k]]) : WZL[k].robe;
  const Z = WZL[k];
  if (face) g.translate(0, 17);
  else {
    g.translate(-7, 9);
    wzStaff(Z, 20, 28, 33, -20);
  }
  wzBody(Z, 0, k);
  if (!face) {
    add(1);
    glow(Z.light, 33, -20, 22, 0.9);
    glow("#ffffff", 33, -20, 8);
    add(0);
  }
  w6Rb = 0;
}
// what you can see happen next to the wizard during a run
let wzMotes = [];
function wzMarks(x, y) {
  const k = run.wz,
    aimT = mode == "aim" || mode == "enter";
  if (k == "fitch" && mode != "menu") {
    const v = wzDie(),
      X = x + 52,
      Y0 = y - 12 + (calm ? 0 : Math.sin(T * 3) * 2),
      c = v == 6 ? "#ffd45e" : v == 1 ? "#ff8a96" : "#ffffff";
    if (v == 6) (add(1), glow("#ffb52e", X, Y0, 34, 0.7), add(0));
    g.save();
    g.translate(X, Y0);
    g.rotate(0.12);
    box("#00000066", -12, -10, 26, 26, 7);
    box(c, -13, -13, 26, 26, 7);
    for (const [a, b] of { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]] }[v])
      el(a * 6.4, b * 6.4, 2.8, 2.8, "#1a1026");
    g.restore();
    if (v == 6) txt("x2", X, Y0 + 32, "#ffd45e", 16);
    if (v == 1) txt("half", X, Y0 + 31, "#ff8a96", 14);
  }
  if (k == "bram" && run.r && aimT) txt("+" + Math.round(WZT.bram.up * run.r * 100) + "%", x + 52, y - 2, "#ffc46b", 17);
  if (k == "sefa" && run.wzc) {
    add(1);
    for (let i = 0; i < run.wzc; i++) {
      const a = -Math.PI / 2 + (i - (run.wzc - 1) / 2) * 0.42;
      glow("#fff0b8", x + Math.cos(a) * 62, y - 6 + Math.sin(a) * 58, 15 + Math.sin(T * 2 + i) * 2);
      glow("#ffffff", x + Math.cos(a) * 62, y - 6 + Math.sin(a) * 58, 6);
    }
    add(0);
  }
  if (k == "rook" && aimT && foes.some((e) => e.n <= 1 && e.k != "boss")) {
    const Y1 = Y(band(1)[0]);
    g.globalAlpha = calm ? 0.5 : 0.45 + Math.sin(T * 3) * 0.15;
    g.setLineDash([10, 9]);
    ln("#ff8a3c", 3, x - GX + 12, Y1, x - GX + W - 12, Y1);
    g.setLineDash([]);
    g.globalAlpha = 1;
  }
  if (wzMotes.length) {
    add(1);
    for (const m of wzMotes) {
      const q = (T - m.t) / 0.55;
      if (q >= 0 && q < 1) glow("#ff4a6a", m.x + (x - m.x) * q * q, m.y + (y - m.y) * q * q, 13 - q * 4);
    }
    add(0);
    wzMotes = wzMotes.filter((m) => T >= m.t && T - m.t < 0.55);
  }
}

/* ---------- Who they are ----------
   un: how to unlock them [text, goal, progress]. star: their own deed, worth one step of the path [text, test when a stage is cleared] */
const wzP = (x) => Math.round(x * 100) + "%",
  wzSum = (x) => Math.round((1 - x) * 100) + "%";

const WZI = {
  wren: { n: "Wren", t: "The apprentice", up: "No tricks and no price", down: "", sig: "", star: ["Clear a stage with 5 spells", () => slots().length > 4] },
  tansy: {
    n: "Tansy", t: "The gardener", up: "1 more shot of your first spell", down: `Spells deal ${wzSum(WZT.tansy.dmg)} less damage`, sig: "The last shot of every cast is big and hits twice as hard",
    un: ["Defeat 150 enemies", 150, () => S.f.kills], star: ["Defeat 20 enemies in one cast", () => run.bk > 19],
  },
  bram: {
    n: "Bram", t: "The patient", up: "1 more cast on every stage", down: `Spells deal ${wzSum(WZT.bram.dmg)} less damage`, sig: `Each cast on a stage hits ${wzP(WZT.bram.up)} harder than the first`,
    un: ["Free Gloomwood", 5, bestD], star: ["Clear a stage with a cast that defeats 12", () => run.ck > 11],
  },
  juno: {
    n: "Juno", t: "The storm chaser", up: "Every cast opens with lightning at the 2 closest enemies", down: "2 fewer bounces", sig: "Lightning also strikes everyone she wires together",
    un: ["Use a power 15 times", 15, () => S.f.over], star: ["Use her power twice on one stage", () => run.wzn > 1],
  },
  pim: {
    n: "Pim", t: "The doorkeeper", up: `Portals, gates and moving pieces make spells ${wzP(WZT.pim.up)} stronger`, down: `Spells start ${wzSum(WZT.pim.dmg)} weaker`, sig: "Opens an extra pair of portals on every board",
    un: ["Send spells through 500 portals and launchers", 500, () => S.f.door], star: ["Give one spell 8 of those boosts", () => run.wzb > 7],
  },
  fitch: {
    n: "Fitch", t: "The gambler", up: "1 more relic to choose from", down: `${wzSum(WZT.fitch.hp)} less health`, sig: "Rolls a die for every cast. 6 doubles it, 1 halves it",
    un: ["Find 40 different relics", 40, () => relicsOf(1)], star: ["Clear a stage with 10 health or less", () => run.hp <= 10],
  },
  orla: {
    n: "Orla", t: "The twice taught", up: "Starts with a second spell from another class", down: "1 fewer skill point from every stage", sig: "Reactions leap to one more enemy",
    un: ["Set off 1,000 reactions", 1000, () => S.f.react], star: ["Set off 20 reactions in one cast", () => run.wzb > 19],
  },
  rook: {
    n: "Rook", t: "The brawler", up: `Enemies about to hit you take ${wzP(WZT.rook.near - 1)} more damage`, down: `All others take ${wzSum(WZT.rook.far)} less`, sig: "Strikes back at everything near when hit",
    un: ["Clear infinite floor 10", 10, () => S.bi], star: ["Defeat 10 enemies about to hit you in one cast", () => run.wzb > 9],
  },
  nix: {
    n: "Nix", t: "The hungry", up: `Every kill heals ${WZT.nix.eat}`, down: `${wzSum(WZT.nix.hp)} less health, and nothing else heals`, sig: "Drinks a red spark from everything that falls",
    un: ["Free a world without losing health", 1, () => S.f.clean], star: ["Heal 25 on one stage", () => run.wzn > 24],
  },
  sefa: {
    n: "Sefa", t: "The hermit", up: `Spells deal ${wzP(WZT.sefa.dmg - 1)} more damage`, down: "Learns only one new spell each run", sig: `Every cast without losing health adds ${wzP(WZT.sefa.up)}, up to ${wzP(WZT.sefa.up * 5)}`,
    un: ["Free Clockwork Spire", 25, bestD], star: ["Finish two branches of one spell", () => slots().some((k) => run.wep[k].l.filter((n) => n > 4).length > 1)],
  },
};
const WZK = Object.keys(WZI);
S.wzs = { un: {}, nw: {}, q: [], st: {}, ...S.wzs }; // un: unlocked, nw: not looked at yet, q: waiting for their big moment, st: stars from before the path
const wzOk = (k) => k == "wren" || !!S.wzs.un[k],
  wzVal = (k) => Math.min(WZI[k].un[1], WZI[k].un[2]() || 0);
// looks for wizards you have earned. quiet: an old save opening for the first time
function wzCheck(quiet) {
  for (const k of WZK)
    if (!wzOk(k) && wzVal(k) >= WZI[k].un[1]) {
      S.wzs.un[k] = S.wzs.nw[k] = 1;
      if (!quiet) S.wzs.q.push(k);
    }
}
/* ---------- Counting what they do ---------- */
ON.stage.push(() => (run.wzn = 0));
ON.used.push((s, k) => (k == "portal" || k == "kick") && !s.sub && bump("door"));
ON.cast.push(() => {
  if (run.wz == "juno" && over_) run.wzn++;
});
ON.kill.push((e) => {
  if (run.wz == "rook" && e.n <= 1 && mode == "fire") wzTop((cs.wzk = (cs.wzk || 0) + 1));
});
const wzTop = (n) => (run.wzb = Math.max(run.wzb || 0, n));
ON.clear.push(() => {
  if (run.trl) return;
  w6Climb(run.wz, Math.min(8, run.w + 1) + (stg().boss && !run.from ? 3 : 0));
  if (WZI[run.wz]?.star[1]()) w6Deed(run.wz);
});

/* ---------- Meeting a new wizard: after a stage or a run, never during a cast ---------- */
const wzRules = (k) => {
  const w = WZI[k];
  return `<div class="wzr"><p class="up">${w.up}</p>${w.down ? `<p class="dn">${w.down}</p>` : ""}${w.sig ? `<p class="sg">${w.sig}</p>` : ""}</div>${pwCard(k)}`;
};
function wzMeet(f) {
  wzCheck();
  const k = S.wzs.q[0];
  if (!k) return f();
  const w = WZI[k];
  mode = run ? "menu" : mode;
  save();
  show(
    `<div class="wzm" style="--c:${WZL[k].light}"><i></i>${mPic("wiz:" + k)}${mPic("wiz:" + k + ":1", "sh")}</div><small class="wzn">New wizard</small><h2>${w.n}</h2><p>${w.t}. ${w.un[0]}: done.</p>${wzRules(k)}<div class="stk"><button class="go" data-c="0">Play as ${w.n}${run && !menu?.dead && mode == "menu" && !wzEnd ? " next" : ""}</button><button class="alt" data-c="1">Later</button></div>`,
    "wzmeet",
  );
  sfx("reveal_4");
  sfx("world_clear", { at: 0.5 });
  const t0 = performance.now(),
    cb = (o) => {
      S.wzs.q.shift();
      if (!o) ((S.wz = k), delete S.wzs.nw[k], sfx("gold"));
      save();
      wzMeet(f);
    };
  menu = { op: [0, 1], cb };
  $("ov").onclick = (e) => {
    const c = e.target.closest("[data-c]")?.dataset.c;
    if (c == null || performance.now() - t0 < 600) return;
    menu = null;
    cb(+c);
  };
}
let wzEnd = 0; // 1 while the end of a run is being left
const wzLeave = (f) => {
  wzEnd = 1;
  wzMeet(() => {
    wzEnd = 0;
    f();
  });
};
{
  const next0 = next;
  next = () => (["path", "pact", "world"].includes(run.todo[0]) ? wzMeet(next0) : next0());
}

// who is playing, on the pause screen
const wzLine = () => (run.wz && run.wz != "wren" && WZI[run.wz] ? `<div class="fi wzp">${mPic("wiz:" + run.wz + ":0:1")}<p><b>${WZI[run.wz].n}</b><br>${WZI[run.wz].up}. ${WZI[run.wz].sig}.</p></div>` : "") + (run ? pwCard(run.wz) : "");
// the first robe, hat and light are the wizard's own
ROBES[0][0] = "Own robe";
HATS[0][0] = "Own hat";
STAFFS[0][0] = "Own light";
