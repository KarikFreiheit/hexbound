/* Hexbound: lettering for the canvas, and the play screen: health, casts, stage, spells, loot of this cast,
   the one message line, the power and Cast. The look is in ui.css.

   note("text", { k, i, c, l, pr })   says something in the one message line at the top. k: a new note with the same k replaces the old one,
                                      i: { c, i } an icon, c: colour, l: seconds, pr: more important ones go first
   picks.push({ o, s, k, x, y })      something was won: its icon flies to the tray. k: things with the same k are counted together;
                                      without k the text s is also shown in the message line
   lit(k)                             lights the icon of relic k in the tray for a moment. Call it when an awakened ability does something */
const cf = (z, w = 700) => `${w} ${z}px Hexa,"Trebuchet MS",sans-serif`;
// widths and pictures of words made before the font arrived are made again
addEventListener("load", () => {
  if (!document.fonts?.load) return;
  document.fonts.load(cf(15)).then(() => {
    for (const k in fxSprs) if (k[0] == "n") delete fxSprs[k];
    for (const t of texts) t.w = null;
    tellFor = null;
    if (mode == "home") home();
  }, () => {});
});
// a panel on the canvas: dark glass with a brass rim, like the ones in ui.css
const uiPanel = (x, y, w, h, r = 10) => {
  box("#0c0615", x - 3, y - 3, w + 6, h + 6, r + 3);
  box("#b48a52", x - 1.5, y - 1.5, w + 3, h + 3, r + 1.5);
  box("#1b1130", x, y, w, h, r);
};
// the part of the screen under a notch or a home bar
function uiSafe() {
  if (typeof getComputedStyle != "function") return [0, 0];
  const s = getComputedStyle($("stage")),
    n = (k) => parseFloat(s[k]) || 0;
  return [n("left") + n("right"), n("top") + n("bottom")];
}

let hk = "", // what the play screen shows now, so it is only rebuilt when something changed
  uiN = [], // messages, the first one is showing
  uiHint = "",
  uiLoot = {},
  uiLit = {},
  uiFlies = [],
  uiHp = 0,
  uiHit = 0,
  uiF = 0,
  uiCast = -1;
function note(s, o = {}) {
  const q = { l: 2.2, pr: 1, ...o, s },
    i = uiN.findIndex((n) => (q.k ? n.k == q.k : n.s == s));
  if (i >= 0) return (uiN[i] = q);
  uiN.push(q);
  uiN.sort((a, b) => b.pr - a.pr);
  uiN.length = Math.min(uiN.length, 2);
  return q;
}
function lit(k) {
  uiLit[k] = FX.t + 1.6;
}
// health you lose after this cast if nobody else falls: everyone about to strike, spitters, and a blow the boss has announced
function danger() {
  if (!run || run.bs) return 0;
  const end = stg().boss && run.r == casts() - 1;
  let n = 0;
  for (const e of foes) {
    if (e.dead || e.k == "thief" || e.k == "image" || ((e.frz || e.rsh == run.casts) && !end)) continue;
    if (end || (e.k != "boss" && e.n <= 1)) n += hitFor(e);
    else if (e.k == "spitter" || dpSpits(e)) n += hitFor(e, e.sm || 1);
    else if (e.k == "boss" && !e.foil && MOVES[e.mv]?.i == "hit" && (MOVES[e.mv].ok?.(e) ?? 1)) n += +(/ for ([\d,]+)/.exec(MOVES[e.mv].t(e))?.[1] || "0").replace(/,/g, "");
  }
  return n;
}
// the second line of the stage label: the goal, the house rules, the twist, or the name of the board
function uiRule() {
  const ic = (o) => ico(o).replace("<svg", '<svg class="ic"');
  if (run.bs) {
    const z = RDS[run.bs.k],
      n = rdNeed(run.bs.k),
      c = run.bs.k == "vault" ? n - (objs.find((o) => o.t == "vault" && !o.gone)?.need ?? 0) : run.bs.c;
    return ic(z) + (c >= n ? "Done" : n > 1 ? `${c} of ${n} ${z.of}` : z.n);
  }
  const t = run.path && TWISTS[run.path.tw];
  if (run.trl) {
    const c = trCh(run.trl.c),
      v = c && TR_BY[c.by].v(),
      R = Object.keys(run.hr || {}).filter((k) => TR_RULES[k]).map((k) => TR_RULES[k]);
    if (t) R.push(t);
    return (c?.win > 0 ? "" : R.map(ic).join("")) + (c ? (c.win > 0 ? `${Math.min(c.win, run.kills)} of ${c.win}` : "") + `<u style="background:${TR_COL[trMedal(c, v) - 1]}"></u>${TR_BY[c.by].live(v)}` : R[0]?.n || "");
  }
  return t ? `<em style="--c:${t.c}">${ic(t)}${t.n}</em>` : "";
}
// the whole rule again, for a tap on the stage label
const uiSay = () =>
  run.bs ? RDS[run.bs.k].t
  : run.trl && run.hr ? Object.keys(run.hr).map((k) => TR_RULES[k]?.t).filter(Boolean).slice(0, 2).join(" ") || stg().t || ""
  : run.path ? TWISTS[run.path.tw].t
  : dpSay() ? dpSay()
  : stg().boss ? WORLDS[run.inf ? stg().bw : run.w].bossT
  : stg().t || "";
$("wl").onclick = () => {
  const s = mode == "aim" && uiSay();
  if (s) (sfx("tap"), note(s, { k: "hint", l: 5 }));
};
$("note").onclick = () => uiN.shift();

const plop = (e, z = 1.25) => !calm && e?.animate?.([{ transform: `scale(${z})` }, { transform: "scale(1)" }], { duration: 260, easing: "ease-out" });
// what was won this cast flies to the tray
function uiTake() {
  for (const q of picks.splice(0)) {
    if (mode == "menu" || mode == "home") continue;
    const k = q.k || q.s;
    if (!q.k || q.k == "rank") note(q.s, { k, i: q.o, l: 2 });
    if (calm) uiAdd(k, q.o);
    else if (uiFlies.length < 8) uiFlies.push({ k, o: q.o, x: q.x ?? GX, y: cl((q.y ?? K) - cam, TOP, K), t: FX.t });
    else uiAdd(k, q.o);
  }
}
function uiAdd(k, o) {
  (uiLoot[k] ??= { o, n: 0 }).n++;
  uiLoot[k].p = 1;
}
function uiFly() {
  for (let i = uiFlies.length; i--; ) {
    const q = uiFlies[i],
      f = (FX.t - q.t) / 0.75;
    if (f >= 1) {
      uiFlies.splice(i, 1);
      uiAdd(q.k, q.o);
      continue;
    }
    // it pops up where it dropped, waits a beat, then goes
    const e = cl((f - 0.35) / 0.65, 0, 1) ** 2,
      x = q.x + (W - 34 - q.x) * e,
      y = q.y - 18 * Math.min(1, f * 5) + (64 - q.y) * e;
    add(1);
    glow("#ffd45e", x, y, 34, 0.7);
    add(0);
    icon(q.o, x, y, 30 * Math.min(1, f * 7) * (1 - e * 0.3));
  }
}
// the name of the stage, low on the board where nobody stands yet. While the camera looks over a long board it stands below the board
const uiLook = () => mode == "enter" && scout > 0;
function uiIntro() {
  const y = scout ? K + 38 : K - 66;
  g.globalAlpha = Math.min(1, banner.l * 2.5);
  const h = banner.c ? 92 : 64;
  g.drawImage(
    fxSpr("intro", 128, 2, (k) => {
      const d = k.createLinearGradient(0, 0, 128, 0);
      for (const [q, c] of [[0, "#0d061600"], [0.25, "#0d0616e0"], [0.75, "#0d0616e0"], [1, "#0d061600"]]) d.addColorStop(q, c);
      k.fillStyle = d;
      k.fillRect(0, 0, 128, 2);
    }),
    0, y - 46, W, h,
  );
  txt(banner.a, W / 2, y - 26, world().ui, 15, 700);
  txt(banner.b, W / 2, y + 6, "#fff", 28);
  if (banner.c) {
    g.font = cf(15, 800);
    const z = g.measureText(banner.c).width;
    icon(banner.i, W / 2 - z / 2 - 14, y + 25, 22);
    txt(banner.c, W / 2 + 12, y + 30, "#ffd45e", 15);
  }
  g.globalAlpha = 1;
}
function uiNotes() {
  uiTake();
  if (banner && mode != "enter" && mode != "aim" && mode != "menu") {
    note(banner.a + "<br>" + banner.b, { k: "big", l: 2.2, pr: 3 }); // a boss staggers
    banner = null;
  }
  if (hint != uiHint) {
    uiHint = hint;
    const i = uiN.findIndex((n) => n.k == "hint");
    if (i >= 0) uiN.splice(i, 1);
    if (hint) note(hint, { k: "hint", l: 3 + hint.length * 0.05, pr: hint.startsWith("Last cast") ? 3 : 2, c: hint.startsWith("Last cast") ? "#ff8a96" : 0 });
  }
  const n = uiN[0],
    b = $("note");
  if (n && mode != "menu") {
    if (n.t == null) n.t = FX.t;
    if (n.k == "hint" && mode == "enter") n.t = FX.t; // the clock starts when you can play
    if (FX.t - n.t > (uiN.length > 1 ? Math.min(n.l, 1.6) : n.l)) uiN.shift();
  }
  const s = uiN[0];
  if (b.now == s) return;
  b.now = s;
  b.hidden = !s;
  $("h2").classList.toggle("nt", !!s);
  if (!s) return;
  b.innerHTML = (s.i ? ico(s.i) : "") + `<span>${s.s}</span>`;
  b.style.color = s.c || "";
  if (!calm) b.animate?.([{ transform: "translateY(-10px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 180, easing: "ease-out" });
}
function uiTray() {
  if (uiCast != run.casts) {
    uiCast = run.casts;
    uiLoot = {};
    if (run.chests.length) uiLoot.wait = { o: { c: Math.max(...run.chests) ? RQ[Math.max(...run.chests)].c : "#b08a1a", i: I.chest }, n: run.chests.length }; // they open when the stage is over
    uiLit = {};
    uiFlies = [];
  }
  const t = STREAKS[FX.tier],
    go = mode == "fire" || mode == "march",
    L = Object.keys(uiLit).filter((k) => uiLit[k] > FX.t && RELICS[k]).slice(-4),
    key = [go, combo > 2 && combo, FX.tier, L, Object.keys(uiLoot).map((k) => k + uiLoot[k].n)].join();
  if (key == uiTray.k) return;
  uiTray.k = key;
  const h = $("h2").classList,
    k = $("kl");
  h.toggle("fly", go);
  h.toggle("kls", go && combo > 2);
  if (combo > 2) {
    k.style.color = t ? t[2] : "";
    k.innerHTML = `<b>${combo}</b><span>kills</span>${t ? `<em>${t[1]}</em>` : ""}`;
    if (FX.tier != uiTray.t) plop(k, 1.3);
    uiTray.t = FX.tier;
  }
  $("lt").innerHTML =
    L.map((q) => `<span class="lit" style="--c:${FAMILY[RELICS[q].aw?.tg]?.c || "#5ff5e0"}">${ico(RELICS[q])}</span>`).join("") +
    Object.values(uiLoot)
      .slice(-4)
      .map((q) => {
        const p = q.p;
        q.p = 0;
        return `<span class="${p ? "nw" : ""}">${ico(q.o)}${q.n > 1 ? `<i>${q.n}</i>` : ""}</span>`;
      })
      .join("");
}
function hud() {
  mTips();
  if (!run) return;
  uiNotes();
  uiTray();
  sdButton();
  globalThis.exButton?.();
  uiCastB();
  $("stage").classList.toggle("look", uiLook() || (mode == "fire" && cam < -50)); // and nothing covers what a cast does further up
  if (uiF++ % 6 == 0) uiHit = mode == "menu" ? uiHit : mode == "march" ? 0 : danger();
  const L = slots(),
    k = [run.w, run.st, run.r, run.charge | 0, run.hp | 0, over_, mode, maxHp(), run.pts, casts(), uiHit, run.path?.tw, run.kills, run.bs?.c, L.map((k) => k + WS[k]?.cnt)].join();
  if (k == hk) return;
  hk = k;
  $("wn").textContent = run.bs
    ? RDS[run.bs.k].n
    : run.trl
    ? run.trl.n.replace(/^(.{13}).{5,}(, \d+ of \d+)$/, "$1..$2")
    : run.inf
    ? "Floor " + (run.st + 1)
    : (world().sn || world().n) + " " + (run.w + 1) + "-" + (run.st + 1) + (run.loop ? " loop " + (run.loop + 1) : "");
  $("wt").innerHTML = uiRule();
  // one candle for each cast: burnt down, burning now, still to come
  const c = casts(),
    left = Math.max(1, c - run.r),
    q = cl(run.hp / maxHp(), 0, 1),
    hit = cl(uiHit / maxHp(), 0, q),
    dead = uiHit > 0 && uiHit >= run.hp;
  const cn = $("cn");
  cn.className = left == 1 ? "last" : c > 6 ? "many" : "";
  cn.setAttribute("data-n", left);
  cn.innerHTML = `<span class="sr">${left == 1 ? "Last cast" : left + " casts"}</span>` + Array.from({ length: c }, (_, i) => `<i class="${i < run.r ? "" : i == run.r ? "now" : "to"}"></i>`).join("");
  $("hp").style.transform = $("hg").style.transform = `scaleX(${q})`;
  $("hd").style.left = (q - hit) * 100 + "%";
  $("hd").style.width = hit * 100 + "%";
  $("life").className = (q > 0.6 ? "" : q > 0.3 ? "mid" : "low") + (dead ? " dead" : "");
  $("ht").innerHTML = `<b>${Math.max(0, Math.ceil(run.hp))}</b><s> of ${maxHp()}</s>`;
  $("hn").hidden = !(uiHit > 0);
  $("hn").textContent = "-" + uiHit;
  if (run.hp < uiHp - 0.5 && !calm) $("life").animate?.([0, -7, 6, -4, 2, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 340 });
  uiHp = run.hp;
  $("skp").innerHTML = `<svg viewBox="4 2 50 50" aria-hidden="true"><path fill="currentColor" d="${I.star}"/></svg>${run.pts}`;
  skBadge();
  const few = L.length < 4;
  $("hs").className = few ? "few" : "";
  $("hs").innerHTML = L.slice(0, 7).map((k) => `<span>${ico(SPELLS[k])}</span>`).join("") + (L.length > 7 ? `<i>+${L.length - 7}</i>` : "");
  $("skb").hidden = skHide();
  $("skn").hidden = L.length > 2;
  pwButton(); // powers.js
}
// the spells about to fly, on the Cast button. Each one fades when its last shot has left
let uiFs = "";
function uiCastB() {
  const L = slots().filter((k) => WS[k].cnt > 0),
    out = mode == "fire" ? L.filter((k) => !line.some((q) => q.k == k)) : [],
    key = L + "|" + out;
  if (key == uiFs) return;
  uiFs = key;
  $("fsp").innerHTML = L.slice(0, 5).map((k) => `<svg viewBox="0 0 58 58" class="${out.includes(k) ? "out" : ""}"><path fill="currentColor" fill-rule="evenodd" d="${SPELLS[k].i}"/></svg>`).join("");
}
