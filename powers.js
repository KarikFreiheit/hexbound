/* Hexbound: the wizards' powers. One for each wizard (ten more in wizards2.js), used with the button beside Cast. Loaded after wizards.js.

   A power is ready every `cd` casts and at the start of a run. run.charge is how full it is (0 to 100, saved with the run) and
   over_ is 1 from the tap until the cast with it has ended. Closing the game in between hands the power back, because the run is
   saved before the tap. Casts fill it, and powUp() for relics and the gold target, by at most one more cast's worth per cast.

   n name, i icon, c colour, cd casts, t the line on the card, s what to do now (shown on the tap)
   ok() is it of any use right now   tap() on the button   undo() on a second tap (without it there is no way back)
   cast(line) the cast leaves, the line of shots can still change   snd its sound, see AUDIO.SFX */
const PW_SHARE = { wire: 0.5, eat: 0.4, eatBoss: 0.1, kin: 0.5, bet: 0.3, pull: 90, call: 6, shut: 5 };
let pwLine = null, // Wren: the first line
  pwSlides = [], // enemies on the move: [enemy, x0, y0, x1, y1, seconds left]
  pwShow = null, // the picture of the power that was just used { k, t }
  pwIn = 0;
const pwSoft = () => foes.filter((e) => !e.dead && e.k != "boss" && e.k != "image" && e.k != "thief"),
  pwDoom = () => stg().boss && run.r == casts() - 1, // everything left attacks after this cast
  pwOn = (k) => !!(run && over_ && run.wz == k && !run.bs),
  PWT = 0.32;
function pwSlide(e, x, y) {
  pwSlides.push([e, e.x, e.y, x, y, PWT]);
  e.tx = x;
  e.ty = y;
}
const PWS = {
  wren: {
    n: "Two lines", c: "#5ff5e0", cd: 4,
    i: "M26 50 8 18l-3 2 1-14 11 8-4 2 16 27 16-27-4-2 11-8 1 14-3-2-18 32z",
    t: "Set one line, then aim another. Your cast flies along both",
    s: "First line set. Now aim the second",
    tap: () => void (pwLine = aim),
    undo: () => (pwLine = null),
    cast(L) {
      const a = pwLine ?? aim,
        half = L.length > 30, // fewer, stronger
        Q = half ? L.filter((q, i) => i % 2 == 0).map((q) => Object.assign(q, { d: q.d * 2 })) : [...L];
      L.length = 0;
      for (const q of Q) L.push(q, { ...q, pa: a });
      if (w6("wren", 10)) for (const q of Q.slice(0, 12)) L.push({ ...q, pa: (a + aim) / 2 });
      fxWave(PX, K + 20, 150, "#5ff5e0", 0.4, 8);
    },
  },
  bram: {
    n: "Still hour", c: "#ffc46b", cd: 6,
    i: "M29 6a23 23 0 1 0 1 0zm0 6a17 17 0 1 1-1 0zM26 17h6v11l8 6-3 5-11-8z",
    t: "Time stops for one cast. Nobody moves or strikes, and no candle burns",
    s: "This cast costs no time",
    tap() {},
    undo() {},
    cast: () => (cs.hold = 1),
  },
  tansy: {
    n: "Rake", c: "#b6f25c", cd: 4,
    i: "M26 26h6v26h-6zM9 8h5v12h9V8h5v12h7V8h5v12h4V8h5v18H9z",
    t: "Vines drag enemies onto the line you aim",
    s: "Aim. Enemies beside your line get dragged onto it",
    tap() {},
    undo() {},
    cast() {
      const p = trace(3, 1);
      for (const e of pwSoft()) {
        if (e.k == "rider") continue;
        let b = null,
          bd = PW_SHARE.pull * (w6("tansy", 4) ? 1.6 : 1);
        for (let i = 0; i < p.length; i += 2) {
          if (Math.abs(p[i][1] - e.y) > 10) continue;
          const d = Math.abs(p[i][0] - e.x);
          if (d < bd) ((bd = d), (b = p[i][0]));
        }
        if (b == null || bd < 6) continue;
        for (const q of [1, 0.7, 0.4]) {
          const x = cl(e.x + (b - e.x) * q, XL + e.r + 4, XR - e.r - 4);
          if (blocked(x, e.y, e.r)) continue;
          pwSlide(e, x, e.y);
          (cs.raked ??= []).push(e.id);
          break;
        }
      }
    },
  },
  fitch: {
    n: "The bet", c: "#ffd45e", cd: 3,
    i: "M8 22 28 12l10 19-20 10zm12 3a3 3 0 1 0 1 0zm5 7a3 3 0 1 0 1 0zM40 24h11v22H28v-4l14-7zm5 8a3 3 0 1 0 1 0z",
    t: `Defeat ${PW_SHARE.bet * 100}% of the enemies with this cast: the rest step back and you can bet again at once. Fall short: they step closer twice`,
    s: "",
    ok: () => !pwDoom() && pwSoft().length > 0,
    tap() {
      cs.bet = Math.max(1, Math.ceil(foes.filter((e) => !e.dead && e.k != "image").length * (w6("fitch", 4) ? 0.2 : PW_SHARE.bet)));
      cs.betK = run.kills;
      return `Defeat ${cs.bet} with this cast`;
    },
    undo: () => (cs.bet = 0),
    cast() {},
  },
  orla: {
    n: "Kindred", c: "#ffb0e4", cd: 4,
    i: "M15 8a9 9 0 1 0 1 0zm27 0a9 9 0 1 0 1 0zM29 32a9 9 0 1 0 1 0zM23 14h12v5H23zM17 28l5-2 5 8-5 3zm19-2 5 2-5 9-5-3z",
    t: "A reaction on one enemy also goes off on others of its kind",
    s: "Make one react, and its kind reacts too",
    tap() {},
    undo() {},
    cast() {},
  },
  juno: {
    n: "Live wire", c: "#8fdcff", cd: 3,
    i: "M34 5 18 27h9l-4 19 19-26H31zM4 30h10v5H4zm40 0h10v5H44zM6 40l8-3 2 4-8 4zm38-3 8 4-2 4-8-4z",
    t: `Wires the 5 healthiest enemies together. Each feels ${PW_SHARE.wire * 100}% of what another takes`,
    s: "Hit one of them, hurt all five",
    ok: () => foes.filter((e) => !e.dead && !e.ln).length > 1,
    tap() {
      link(foes.filter((e) => !e.dead && !e.ln && e.k != "image").sort((a, b) => b.hp - a.hp).slice(0, w6("juno", 4) ? 8 : 5), PW_SHARE.wire, slots().find((k) => k != "doll" && !SPELLS[k].threads) || lead());
      cs.wire = cs.lg;
      const L = pwWired();
      for (let i = 1; i < L.length; i++) zaps.push({ p: [L[i - 1].x, L[i - 1].y, L[i].x, L[i].y], l: 0.35, c: "#8fdcff" });
    },
    undo() {
      for (const e of pwWired()) e.ln = 0;
      cs.wire = 0;
    },
    cast() {},
  },
  pim: {
    n: "Back door", c: "#c79bff", cd: 3,
    i: "M12 6h34v46H12zm6 6v34h16V18l6-4v-2zm11 16a3 3 0 1 0 1 0z",
    t: "Step through a door and cast from the far end. Spells that reach your side bounce back once",
    s: "You stand behind them now. Aim",
    tap: () => pwStep_(),
    undo: () => pwStep_(),
    cast(L) {
      for (const q of L) q.d *= 1 + WZT.pim.up; // it is a door, after all
    },
  },
  rook: {
    n: "Come here", c: "#ff8a3c", cd: 4,
    i: "M6 22h10l22-13v38L16 35H6zm36 1 11-6 2 4-11 6zm0 5h13v5H42zm2 6 11 6-2 4-11-6z",
    t: `Calls ${PW_SHARE.call} enemies right up to you, where you hit hardest. They strike at half strength`,
    s: "They are coming. Hit them now",
    ok: () => pwSoft().some((e) => e.n > 1),
    tap() {
      const L = pwSoft().filter((e) => e.n > 1).sort((a, b) => a.n - b.n || b.y - a.y).slice(0, w6("rook", 4) ? 10 : PW_SHARE.call);
      for (const e of L) {
        const x = e.x,
          y = e.y;
        e.n = 1;
        e.weak = 1;
        e.fy = null;
        place(e, 1, x);
        const [a, b] = [e.tx, e.ty];
        e.x = x;
        e.y = y;
        pwSlide(e, a, b);
      }
      fxQuake(6);
      cam = 0;
    },
    cast() {},
  },
  nix: {
    n: "Leftovers", c: "#ff4a6a", cd: 3,
    i: "M7 14q22 12 44 0-2 14-8 18l-5-9-5 12h-8l-5-12-5 9q-6-4-8-18zM29 40q6 7 0 12-6-5 0-12z",
    t: `After this cast you eat everyone below ${PW_SHARE.eat * 100}% health. Bosses below ${PW_SHARE.eatBoss * 100}%`,
    s: "Wound as many as you can",
    tap() {},
    undo() {},
    cast() {},
  },
  sefa: {
    n: "Not today", c: "#fff0b8", cd: 5,
    i: "M11 6h28v5H16v36h23v5H11zM30 20l5-4 13 13-13 13-5-4 6-6H22v-6h14z",
    t: `The next ${PW_SHARE.shut} enemies that reach you are sent to the far end instead`,
    s: "Your door is shut for this cast",
    tap() {},
    undo() {},
    cast: () => (cs.shut = PW_SHARE.shut + (w6("sefa", 4) ? 3 : 0)),
  },
};

/* ---------- Charge ---------- */
const pwOf = (k = run?.wz) => PWS[k] || PWS.wren,
  pwC = () => pwOf().c,
  pwCd = (k = run?.wz) => pwOf(k).cd - (W6CD[k] && w6(k, 4) ? 1 : 0), // some paths make the power ready sooner
  pwUnit = () => 100 / pwCd(),
  pwLeft = () => (run.charge >= 100 ? 0 : Math.ceil((100 - run.charge) / (pwUnit() * Math.min(2, modx("chg"))) - 0.01)),
  pwReady = () => mode == "aim" && run.charge >= 100 && !over_ && !run.bs && (pwOf().ok?.() ?? 1),
  pwWired = () => foes.filter((e) => cs.wire && e.lg == cs.wire && e.ln && !e.dead),
  pwFill = (n) => {
    run.charge = Math.min(100, run.charge + n);
    if (run.charge > 99.5) run.charge = 100;
  };
// adds a share of a full bar, 0 to 1. All relics and the gold target together give at most one cast's worth per cast.
// free: gifts between stages, without that limit. Returns the percent it really added
function powUp(share, free) {
  if (!run || run.bs) return 0;
  const n = Math.max(0, Math.min(share * 100, 100 - run.charge, free ? 100 : pwUnit() - (cs.pwu || 0)));
  if (!free) cs.pwu = (cs.pwu || 0) + n;
  pwFill(n);
  return n;
}
const powCast = () => powUp(pwUnit() / 100); // one cast's worth
function pwTap() {
  if (mode != "aim") return;
  const p = pwOf();
  if (over_) {
    if (!p.undo) return;
    p.undo();
    over_ = 0;
    run.charge = 100;
    sfx("no");
    return ui();
  }
  if (!pwReady()) return sfx("no");
  over_ = 1;
  run.charge = 0;
  const s = p.tap() || p.s;
  sfx("pw_" + (PWS[run.wz] ? run.wz : "wren"));
  pwShow = { k: run.wz, t: T };
  hint = ""; // what to do now is more important than the stage's rule
  FX.burst = 1.2;
  fxWave(PX, K + 20, 260, p.c, 0.5, 12);
  fxTitle(p.n, s, p.c, 2, 1.1, 1);
  ui();
}
$("rage").onclick = pwTap;
mod("dmg", () => (over_ ? 1 + xv("over") * 0.25 : 1)); // Cracked battery
ON.cast.push((L) => {
  if (run.bs) return;
  if (over_) {
    bump("over");
    pwOf().cast(L);
    pwShow = { k: run.wz, t: T };
    pwLine = null;
  }
  pwFill(pwUnit());
  const x = modx("chg") - 1;
  if (x > 0) powUp((x * pwUnit()) / 100);
});

/* ---------- What the powers do in the game ---------- */
// Pim: the wizard changes ends, and the view goes along
function pwStep_() {
  cs.pwfar = !cs.pwfar;
  cam = rcCam();
  ring(PX, K + 10, 60, "#c79bff", 1);
  ring(PX, FT + 14, 60, "#c79bff", 1);
}
// Bram: is time standing still for this cast?
const pwEat = () => (w6("nix", 4) ? 0.5 : PW_SHARE.eat);
const pwHeld = () => !!cs.hold;
// called when the round ends: 1 if this cast took no time. An empty board does not wait, and a stage is held at most twice
function pwNoTime() {
  if (!cs.hold || !foes.length) return 0;
  const at = D() + run.lvl * 1000;
  run.held = run.held?.[0] == at ? [at, run.held[1] + 1] : [at, 1];
  return run.held[1] > 2 ? 0 : 1;
}
// Sefa: someone reached you
function pwTurn(e) {
  if (!(cs.shut > 0) || e.k == "boss") return 0;
  cs.shut--;
  cs.shutT = T;
  puff(e.x, e.y, "#fff0b8", 8, 160);
  sfx("block");
  if (pwDoom()) return (e.dead = 1); // there is no next cast to come back in
  e.go = null;
  e.n = turns();
  e.fy = null;
  place(e, e.n);
  return 1;
}
{
  const mv0 = foeMove,
    st0 = settle,
    ma0 = march,
    rx0 = reactFx;
  foeMove = (dt) => {
    mv0(dt);
    for (const q of pwSlides) {
      const e = q[0];
      q[5] -= dt;
      const u = 1 - Math.max(0, q[5]) / PWT,
        v = 1 - (1 - u) ** 3;
      if (e.dead || e.go != null || mode == "march") q[5] = 0;
      else ((e.x = q[1] + (q[3] - q[1]) * v), (e.y = q[2] + (q[4] - q[2]) * v));
    }
    if (pwSlides.length) pwSlides = pwSlides.filter((q) => q[5] > 0);
  };
  settle = () => {
    st0();
    if (!pwOn("nix")) return;
    const L = foes.filter((e) => !e.dead && e.k != "image" && e.hp < e.mx * (e.k == "boss" ? PW_SHARE.eatBoss : pwEat()));
    for (const e of L) {
      ring(e.x, e.y, e.r * 2, "#ff4a6a", 1);
      die(e);
      if (w6("nix", 10)) bolt(e.x, e.y, 2, best() * 0.8, 260, e);
    }
    if (L.length) (sfx("pw_eat"), say(L.length + " eaten", GX, near0(0.5), "#ff8aa0", 24, 1));
  };
  march = () => {
    if (cs.bet && !run.bs) {
      const won = run.kills - cs.betK >= cs.bet;
      for (const e of foes)
        if (!e.dead && e.k != "boss" && e.k != "image")
          if (won) e.n = Math.min(turns(), e.n + (e.frz ? 1 : 2));
          else if (e.n > 1 && !e.frz) e.n--;
      if (foes.length) say(won ? "You win. They step back" : "You lose. They step twice", GX, near0(0.5), won ? "#ffd45e" : "#ff8a96", 24, 1.1);
      if (won) run.charge = 100;
      sfx(won ? "gold" : "warning");
      cs.bet = 0;
    }
    if (cs.hold) ((pwShow = { k: "bram", t: T }), sfx("pw_tick"));
    ma0();
  };
  reactFx = (r, e, d, k) => {
    rx0(r, e, d, k);
    if (pwIn || !pwOn("orla")) return;
    pwIn = 1;
    const L = foes.filter((f) => f != e && !f.dead && f.k == e.k).sort((a, b) => hyp(a.x - e.x, a.y - e.y) - hyp(b.x - e.x, b.y - e.y));
    for (const f of L.slice(0, 5)) {
      if (!can("pw", "kin", 50)) break;
      rsBeam(e.x, e.y, f.x, f.y, "#ffb0e4", 3);
      hurt(f, d * PW_SHARE.kin, { area: 1, c: "#ffb0e4", w: k });
      if (!f.dead) rx0(r, f, d * PW_SHARE.kin, k);
    }
    pwIn = 0;
  };
}
// Pim: your own line throws a spell back up, once
function pwExit(s, why) {
  if (why != "out" || s.sub || !pwOn("pim") || s.one.pwd >= (w6("pim", 4) ? 2 : 1)) return 0;
  s.one.pwd = (s.one.pwd || 0) + 1;
  s.vy = -Math.abs(s.vy);
  ring(s.x, K, 30, "#c79bff");
  return 1;
}

/* ---------- The picture on the board: one shape each, gone after a moment ---------- */
function pwDraw() {
  if (!run || mode == "menu" || mode == "home") return;
  const p = pwOf();
  if (over_ && pwLine != null && mode == "aim") {
    const q = trace(2, 0, pwLine);
    g.globalAlpha = 0.8;
    for (let i = 9; i < q.length; i += 8) el(q[i][0], q[i][1], 2.4, 2.4, p.c);
    const z = q[q.length - 1];
    circ(z[0], z[1], 9, p.c, 2.4);
    g.globalAlpha = 1;
  }
  for (const [e, x, y] of pwSlides) ln(p.c, 4, x, y, e.x, e.y);
  if (cs.wire) {
    const L = pwWired();
    add(1);
    for (let i = 1; i < L.length; i++) {
      const a = L[i - 1],
        b = L[i],
        j = calm ? 0 : Math.sin(T * 23 + i * 2) * 7;
      ln("#8fdcff", 2.4, a.x, a.y, (a.x + b.x) / 2 + j, (a.y + b.y) / 2 - j, b.x, b.y);
    }
    add(0);
  }
  if (pwOn("nix") && mode == "fire") for (const e of foes) if (!e.dead && e.hp < e.mx * (e.k == "boss" ? PW_SHARE.eatBoss : pwEat())) circ(e.x, e.y, e.r + 5, "#ff4a6a", 2.6);
  if (cs.shut > 0 || (cs.shutT && T - cs.shutT < 0.3)) {
    // a pale door of light between you and them
    g.globalAlpha = 0.55 + (cs.shutT && T - cs.shutT < 0.3 ? 0.4 : 0);
    circ(PX, K + 40, 66, "#fff0b8", 4);
    g.globalAlpha = 1;
  }
  if (pwShow) {
    const u = (T - pwShow.t) / 0.9;
    if (u >= 1 || u < 0) return void (pwShow = null);
    if (pwShow.k == "bram") {
      // a clock over the board, its hand stopping
      const y = cam + H * 0.42,
        a = -1.2 + (1 - (1 - u) ** 3) * 1.2;
      g.globalAlpha = (1 - u) * 0.6;
      circ(W / 2, y, 92, "#ffc46b", 7);
      for (let i = 0; i < 12; i++) el(W / 2 + Math.sin(i * 0.5236) * 76, y - Math.cos(i * 0.5236) * 76, 3, 3, "#ffc46b");
      ln("#fff3dc", 6, W / 2, y, W / 2 + Math.sin(a) * 66, y - Math.cos(a) * 66);
      ln("#fff3dc", 7, W / 2, y, W / 2 + 34, y + 18);
      g.globalAlpha = 1;
    }
  }
}

/* ---------- Words ---------- */
const pwEvery = (p) => `Ready every ${p.cd - (typeof p.k == "string" && W6CD[p.k] && w6Step(p.k) > 3 ? 1 : 0)} casts`,
  // the box on a wizard's card and on the pause screen
  pwCard = (k) => {
    const p = pwOf(k);
    return `<div class="pwc" style="--c:${p.c}"><svg viewBox="0 0 58 58" aria-hidden="true"><path fill-rule="evenodd" d="${p.i}"/></svg><p><b>${p.n}</b><small>${pwEvery(p)}</small><span>${p.t}.</span></p></div>`;
  };
// the button beside Cast: icon, casts left, name
function pwButton() {
  const r = $("rage"),
    p = pwOf(),
    n = pwLeft(),
    on = !!over_;
  if (r.pk != p.n) {
    r.pk = p.n;
    r.querySelector("path").setAttribute("d", p.i);
    r.querySelector("path").setAttribute("fill-rule", "evenodd");
    r.style.setProperty("--c", p.c);
  }
  r.style.setProperty("--q", on ? 1 : run.charge / 100);
  r.classList.toggle("rdy", pwReady());
  r.classList.toggle("on", on);
  r.classList.toggle("off", !!run.bs);
  r.querySelector("b").textContent = cs.bet && mode == "fire" ? `${Math.min(cs.bet, run.kills - cs.betK)} of ${cs.bet}` : p.n;
  const c = r.querySelector("em");
  c.hidden = on || !n || !!run.bs;
  c.textContent = n;
  r.setAttribute("aria-label", `${p.n}: ${p.t}. ${run.bs ? "Not on bonus stages" : on ? "In use" : n ? plural(n, "cast") + " left" : "Ready"}`);
}

/* ---------- Sounds, in the recipe format of audio.js. k.o(wave, Hz, start, length, volume, { a attack, to glide }), k.fm bells ---------- */
{
  const Hz = (n) => 220 * 2 ** (n / 12),
    q = { p: 3, gap: 0.3, wet: 1, ui: 1, duck: [0.5, 0.6] },
    add_ = (k, dur, vol, f) => (AUDIO.SFX["pw_" + k] = [dur, vol, f, q]);
  add_("wren", 0.7, 0.3, (k) => [12, 19, 24].forEach((n, i) => (k.fm(Hz(n), 2, 1, i * 0.07, 0.4, 0.3), k.fm(Hz(n + 5), 2, 1, 0.03 + i * 0.07, 0.4, 0.2))));
  add_("bram", 1.2, 0.4, (k) => [0, 0.28, 0.66].forEach((t, i) => (k.fm(1500 - i * 420, 1.41, 3, t, 0.09, 0.4), k.o("sine", 220 - i * 60, t, 0.3, 0.4, { to: 90 - i * 18 }))));
  add_("tick", 0.4, 0.25, (k) => (k.fm(1200, 1.41, 3, 0, 0.07, 0.4), k.fm(800, 1.41, 3, 0.16, 0.12, 0.4)));
  add_("tansy", 0.7, 0.34, (k) => [0, 1, 2, 3].forEach((i) => k.o("sawtooth", 130 + i * 26, i * 0.06, 0.22, 0.25, { to: 260 + i * 40, cut: 900 })));
  add_("fitch", 0.8, 0.34, (k) => ([0, 0.07, 0.13, 0.22, 0.34].forEach((t, i) => k.fm(700 + ((i * 370) % 500), 1.7, 3, t, 0.06, 0.4)), k.fm(Hz(24), 2, 1, 0.42, 0.35, 0.35)));
  add_("orla", 0.9, 0.32, (k) => [0, 7, 12, 19].forEach((n, i) => k.o("triangle", Hz(n), i * 0.05, 0.6, 0.25, { a: 0.03, det: i % 2 ? 8 : -8 })));
  add_("juno", 0.6, 0.34, (k) => [0, 0.06, 0.1, 0.17].forEach((t, i) => k.o("sawtooth", 1500 - i * 260, t, 0.09, 0.35, { to: 160, cut: 5000 })));
  add_("pim", 0.8, 0.36, (k) => (k.o("sawtooth", 90, 0, 0.4, 0.3, { to: 170, cut: 700 }), k.o("sine", 300, 0.25, 0.4, 0.4, { to: 900 }), k.o("sine", 120, 0.55, 0.16, 0.6, { to: 50 })));
  add_("rook", 0.9, 0.42, (k) => [0, 7].forEach((n) => (k.o("sawtooth", Hz(n - 12), 0, 0.2, 0.35, { a: 0.03, cut: 1400 }), k.o("sawtooth", Hz(n - 7), 0.22, 0.5, 0.4, { a: 0.03, cut: 1700 }))));
  add_("nix", 0.8, 0.36, (k) => (k.o("triangle", 420, 0, 0.5, 0.4, { to: 110, a: 0.04 }), k.o("sine", 90, 0.3, 0.35, 0.6, { to: 45 })));
  add_("eat", 0.5, 0.4, (k) => [0, 0.13].forEach((t) => (k.o("square", 260, t, 0.07, 0.3, { to: 80, cut: 1300 }), k.o("sine", 120, t, 0.12, 0.6, { to: 50 }))));
  add_("sefa", 1.1, 0.34, (k) => (k.o("sine", 140, 0, 0.25, 0.6, { to: 60 }), [12, 19, 28].forEach((n, i) => k.fm(Hz(n), 3, 0.7, 0.08 + i * 0.05, 0.8, 0.25))));
}
