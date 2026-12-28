/* Relics that bend a rule, and the words on a relic card. The relics themselves are listed in data.js. */

/* ---------- Owning them ---------- */
const golden = () => {
    const o = {};
    for (const k in run.rel) if (goldOf(k) > 1) o[k] = goldOf(k);
    return o;
  },
  goldCount = () => Object.keys(run.rel).filter((k) => goldOf(k) > 1).length,
  // what Copycat can copy, biggest stacks first
  copyable = () =>
    Object.keys(run.rel)
      .filter((k) => !RELICS[k].now && !(RELICS[k].cap && rel(k) >= RELICS[k].cap))
      .sort((a, b) => rel(b) - rel(a) || RELICS[b].rq - RELICS[a].rq);
// one more copy of relic k
function addCopy(k) {
  const o = (run.rel[k] ??= { n: 0 }),
    m = one(k),
    was = rv(k);
  o.n++;
  const now = m * goldOf(k), // relics that work once are stronger when gold too
    up = rv(k) - was;
  if (k == "x_dice") run.reroll += Math.round(now * 2);
  if (k == "x_tome") run.pts += Math.round(1 + now);
  RELICS[k].take?.(m);
  if (k == "x_cash") essence(Math.round(now * 25));
  if (k == "x_luck") run.s.luck += up * 0.2;
  if (k == "x_hp") {
    run.s.hp += Math.round(up * 14);
    run.hp += Math.round(up * 14);
  }
}

/* ---------- On the board ---------- */
// extra pieces on a new board of n screens
function relicParts(n) {
  const put = (make, j) => {
    let q;
    for (let i = 0; i < 25; i++) {
      q = { ...make(), y: Y((j + rr(0.15, 0.6)) / n), id: objs.length + 4000 };
      if (q.x2 != null) q.y2 = Y((j + rr(0.6, 0.85)) / n);
      if (!blocked(q.x, q.y, 26) && (q.x2 == null || !blocked(q.x2, q.y2, 26))) break; // not on top of a wall
    }
    objs.push(Object.assign(q, { x0: q.x, y0: q.y, x20: q.x2, y20: q.y2 }));
  };
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < Math.min(2, flat("x_gates")); i++)
      put(() => ({ t: "gate", x: rr(110, 280), l: 74, slide: 55, v: rr(0.9, 1.5) }), j);
    for (let i = 0; i < flat("x_doors"); i++) put(() => ({ t: "portal", x: rr(40, 180), x2: rr(210, 350), c: 1 }), j);
  }
}
// Smuggler's crate: fresh barrels before every cast, never more than 12 at once
function relicKegs() {
  if (!rel("x_kegs")) return;
  let n = Math.min(6, Math.round(1 + xv("kegs") * 0.6), 12 - objs.filter((o) => o.t == "keg" && !o.gone).length);
  objs = objs.filter((o) => !(o.t == "keg" && o.gone));
  for (let i = 0; i < 60 && n > 0; i++) {
    const x = rr(28, W - 28),
      y = rr(FT + 40, K - 150);
    if (blocked(x, y, 15) || run.foes.some((f) => hyp(f.tx - x, f.ty - y) < f.r + 18)) continue;
    objs.push({ t: "keg", x, y, x0: x, y0: y, r: 15, id: 5000 + ((R() * 1e6) | 0), pop: 0.3 });
    n--;
  }
}

/* ---------- While casting ---------- */
// how many times this cast is fired, before Echo bell. Also pays Blood price and rolls Fate's die
function relicCast() {
  let n = 1;
  rsOn("cast");
  if (rel("x_tithe")) {
    const q = moda("plates") ? (run.casts % 3 ? 0 : 1) : 3 * rel("x_tithe");
    run.hp = Math.max(1, run.hp - q);
    say("-" + q, GX - 40, K - 24, "#ff6b7f", 17, 0.8);
  }
  if (rel("x_encore") && run.r == casts() - 1) {
    n += 1 + Math.floor(xv("encore") * 0.25);
    say("Encore", GX, K - 96, "#d6a8ff", 26, 1.1);
  }
  if (over_ && rel("x_core")) n += flat("x_core");
  if (rel("x_fate")) {
    const d = () => 1 + ((R() * 6) | 0),
      q = rel("x_dice") ? Math.max(d(), d()) : d();
    cs.fate = q * xv("fate") * 0.06;
    if (q == 6 && rsAwake.x_fate) {
      lit("x_fate");
      n += 1;
      say("Again", GX, K - 96, "#ffd45e", 26, 1.1);
    }
    say("Rolled " + q, GX + 74, K - 34, q == 6 ? "#ffd45e" : "#d6a8ff", q == 6 ? 28 : 20, 1.1);
    if (q == 6) ring(GX, K - 20, 80, "#ffd45e");
  }
  return n;
}
// Opening shot and Mirror image change the line of shots before it flies
function relicLine(L) {
  if (rel("x_open") && L.length) {
    L[0] = { ...L[0], d: L[0].d * (1 + xv("open") * 0.8), rs: (L[0].rs || 1) * 1.5 };
  }
  if (rel("x_twin") && L.length) {
    const p = Math.min(1, xv("twin") * 0.13);
    if (L.length > 30) L = L.filter((q, i) => i % 2 == 0).map((q) => ({ ...q, d: q.d * 2 })); // fewer, stronger
    L = L.flatMap((q) => [q, { ...q, d: q.d * p, mir: 1 }]);
  }
  return rsLine(L);
}
// Forked key: a copy leaves the portal or launcher beside the spell
function relicFork(s) {
  if (s.sub || !rel("x_fork") || (s.one.fk || 0) >= flat("x_fork") || shots.length > 140) return;
  s.one.fk = (s.one.fk || 0) + 1;
  const q = shot(s.k, Math.atan2(s.vy, s.vx) + any([-0.3, 0.3]), s.d * 0.5, {
    d0: s.d0 * 0.5,
    x: s.x,
    y: s.y,
    b: s.b,
    max: s.max,
    pc: s.pc,
    one: { ...s.one },
  });
  if (q) Object.assign(q, { r: s.r, tp: Math.max(s.tp || 0, 0.22), kt: s.kt });
  if (q) awGo("x_fork", q);
}
function relicNova(s) {
  if (s.sub || s.dn || s.b <= s.max || s.y > K || (cs.nova = (cs.nova || 0) + 1) > 24) return;
  s.dn = 1;
  boom(s.x, s.y, 54, s.d * bankMul(s, WS[s.k]) * xv("nova") * 0.3, s.k);
}
function relicShove(e) {
  if (R() < Math.min(0.5, xv("shove") * 0.06)) shove(e);
}
// Domino: what a kill did not need carries on to the nearest enemy
function relicDomino(e, d) {
  let t,
    b = 240;
  for (const f of foes) {
    const q = hyp(f.x - e.x, f.y - e.y);
    if (!f.dead && q < b) {
      b = q;
      t = f;
    }
  }
  if (!t) return;
  if (zaps.length < 30) zaps.push({ p: [e.x, e.y, t.x, t.y], l: 0.18, c: "#ffd45e" });
  hurt(t, d * Math.min(1, xv("domino") * 0.14), { area: 1, c: "#ffd45e" });
}
function relicBell() {
  if (boomQ.length > 55) return;
  boomQ.push({ x: W / 2, y: (FT + K) / 2, r: 9999, d: best() * ovr() * xv("bell") * 1.2, t: 0.12, w: null });
  say("Doom", W / 2, cam + H * 0.36, "#a9bcff", 30, 0.9);
  snd(130, 0.7, "sine", 0.13, 90);
}

/* ---------- The words on a card ---------- */
const pow = (k) => {
  const w = WS[k];
  return w.mul * Math.max(1, w.cnt) * (1 + (w.cr || 0)) * cost1(k) ** 0.5;
};
// one short line when a relic feeds what the player is already building
function synergy(k) {
  const r = RELICS[k],
    L = slots(),
    x = k.slice(2),
    top = [...L].sort((a, b) => pow(b) - pow(a))[0],
    names = (q) => q.map((k) => SPELLS[k].n).join(" and "),
    cr = run.s.crit + Math.max(...L.map((k) => WS[k].cr || 0)),
    C = new Set(acts().map((k) => SPELLS[k].cl)),
    has = (...q) => q.find((z) => rel(z)),
    w = (t) => "Works with your " + t,
    own = (...q) => {
      const z = has(...q);
      return z ? w(RELICS[z].n) : "";
    };
  if (r.syn) return r.syn();
  if (r.sp) return (r.sp == top || SPELLS[top].fu?.includes(r.sp)) && L.length > 1 ? `Boosts ${SPELLS[top].n}, your strongest spell` : "";
  if (r.cl) {
    const q = L.filter((k) => SPELLS[k].cl == r.cl || SPELLS[k].cl2 == r.cl);
    if (q.length > 2) return `Boosts ${q.length} of your spells`;
    return q.includes(top) && L.length > 1 ? `Boosts ${names(q)}` : "";
  }
  if (r.tr == "crit" || x == "critx" || x == "shove")
    return cr >= 0.25 ? `Your spells crit up to ${P(Math.min(1, cr))} of the time` : "";
  if (r.fx == "frz") return mast("frost", 1) ? "Frozen enemies take 40% more damage from you" : own("x_fever");
  if (r.fx == "burn" || r.fx == "psn") return own("x_fever");
  if (r.fx == "heal") return own("x_cup", "x_tithe");
  if (r.fx == "charge") return own("x_core", "x_over");
  if (r.tr == "warp" || k == "o_gate" || k == "o_portal") {
    const z = k == "o_gate" ? "" : has("x_doors");
    return z ? w(RELICS[z].n) : k == "o_portal" ? own("x_fork") : own("x_gates");
  }
  if (r.tr == "bounce" || x == "giant" || x == "hydra" || x == "refund" || k == "i_deep") {
    const b = Math.max(...L.map((k) => WS[k].max));
    return b >= 11 ? `Your spells bounce up to ${b} times` : "";
  }
  if (k == "a_cnt") return own("x_solo", "x_twin");
  if (k == "a_cr") return own("x_critx", "x_shove");
  if (k == "o_keg") return own("x_kegs");
  if (k == "i_low") return own("x_tithe", "x_cannon");
  if (k == "i_last") return own("x_encore");
  const base = {
    ruby: () => (run.kills >= 20 ? `You have ${run.kills} kills, and they all count` : ""),
    glut: () => {
      const n = Object.values(run.rel).reduce((a, q) => a + q.n, 0);
      return n > 5 ? `You hold ${n} relics` : "";
    },
    frame: () => (goldCount() ? `You own ${goldCount()} gold` : ""),
    midas: () => {
      const n = Object.keys(run.rel).filter((k) => GOLD(rel(k) + rel("x_midas") + 1) > goldOf(k)).length;
      return n ? `Upgrades ${n} of your relics right away` : "";
    },
    copy: () => "Copies " + copyable().slice(0, 2).map((k) => RELICS[k].n).join(" and ") + (copyable().length > 2 ? " first" : ""),
    miser: () => (run.pts > 2 ? `You have ${run.pts} unspent points` : ""),
    mono: () => (L.length < 4 ? `You carry ${S_(L.length, "spell")}` : `You carry ${L.length}, so this does nothing now`),
    rain: () => (C.size > 1 ? `You use ${C.size} classes` : ""),
    react: () => (C.size > 1 ? "Your classes already react" : "You need spells of 2 classes for this"),
    tall: () => (LEN >= 2 ? `This board is ${N(LEN)} screens long` : ""),
    solo: () => (WS[top].cnt > 2 ? `Your ${SPELLS[top].n} fires ${WS[top].cnt} shots` : own("x_open")),
    open: () => own("x_solo", "x_twin"),
    twin: () => own("x_solo", "x_open"),
    domino: () => own("x_solo", "x_open", "x_bell"),
    gates: () => own("o_gate"),
    doors: () => own("x_fork", "o_portal"),
    fork: () => own("x_doors", "o_portal", "o_kick"),
    kegs: () => own("o_keg", "o_bump"),
    tithe: () => own("i_low", "t_cast_heal", "t_kill_heal"),
    cup: () => {
      const h = Object.keys(run.rel).find((k) => RELICS[k].fx == "heal");
      return h ? w(RELICS[h].n) : mast("shadow", 0) ? "Works with Drain" : "";
    },
    fate: () => own("x_dice"),
    dice: () => own("x_fate"),
    encore: () => own("i_last"),
    core: () => own("x_over"),
    over: () => own("x_core"),
    grudge: () => own("x_cannon"),
  };
  base.reactb = base.react;
  return base[x]?.() || "";
}
// what you own already, and what you would have after taking this one
function relOwned(k) {
  const r = RELICS[k],
    n = rel(k);
  if (!n) return "";
  const add = pact("greed") ? 2 : 1,
    m0 = rel("x_midas"),
    g0 = goldOf(k),
    g1 = GOLD(n + add + m0);
  if (r.now) return `You have ${n}`;
  const up = g1 > g0 ? (g0 == 1 ? "Turns gold! " : "Better gold! ") : `You have ${n}. `;
  if (r.flat) return up + (r.cp || (g1 > g0 ? "Counts as one extra copy" : ""));
  const t = r.t((n + add) * one(k) * g1);
  if ("sca".includes(k[0])) return up + "In total: " + t.split(": ")[1];
  // the number that grew, whichever word it stands behind
  const num = (t) => t.match(/[+x]?[\d.,]+[%kmb]?/g) || [],
    was = num(r.t(one(k))),
    big = num(t).filter((z, i) => z != was[i]);
  return up + (big.length ? "In total: " + big.pop().replace(/[.,]$/, "") : "");
}
/* A card says: its name, rarity and family, what it does, what you own of it, and then at most two more lines, the most
   important first: it wakes something, it completes or continues a set, its second ability, it fits your build */
const kinOn = () => S.wu > 1 || Object.keys(S.cd).length > 11,
  relicCard = (o, i) => {
  const k = o.relic,
    r = RELICS[k],
    own = relOwned(k),
    kin = kinOn(), // families, sets and awakenings come after the first world
    syn = synergy(k),
    set = rsPips(k),
    aw = awLine(k),
    L = [...(!kin ? [] : [awWakes(k), ...(aw.includes(" lit") || !set.includes("full") ? [aw, set] : [set, aw])]), syn ? `<i class="syn">${syn}</i>` : ""].filter(Boolean).slice(0, 2);
  return `<button class="card relic r${r.rq}${own.includes("old!") ? " togold" : ""}" data-c="${i}"><span class="rp">${ico(r)}</span><b>${r.n}</b><span class="rt"><em>${RQ[r.rq].n}</em>${kin ? famTag(r.tg) : ""}</span><small>${r.t(one(k))}${own ? `<i class="own">${own}</i>` : ""}${L.join("")}</small></button>`;
};
