/* How it feels to get a relic: the chest, the cards turning over, and the moment one turns gold.
   Everything here is show only. The rules never wait for it, and a tap ends it at once. */
const RFX = $("rfx"),
  GLOW = ["#d9d3ea", "#5fb4ff", "#c77bff", "#ffb52e", "#ff4d6d"],
  CHEST_T = [150, 190, 380, 700, 1050], // how long the chest shakes, by the best rarity inside
  TEASE_T = [0, 0, 170, 480, 800]; // how long the best card stays face down
let rfxT = [],
  rfxEnd = null, // jumps to the end of whatever is playing
  goldT = 0;
const goldBusy = () => T < goldT;
// sound: sfx() if the audio file has it, a plain tone if not
const rsfx = (n) => {
  if (typeof sfx === "function") return sfx(n);
  if (n == "chest_open") snd(392, 0.3, "triangle", 0.1, 784);
  else if (n == "gold") [0, 1, 2, 3].map((i) => setTimeout(() => snd(523 * 1.26 ** i, 0.4, "triangle", 0.12, 1046 * 1.26 ** i), i * 90));
  else {
    const q = +n.slice(-1);
    for (let i = 0; i <= q; i++) setTimeout(() => snd(440 * 1.25 ** i, 0.12 + q * 0.09, "triangle", 0.07 + q * 0.012, 660 * 1.25 ** i), i * 65);
  }
};
const later = (f, ms) => rfxT.push(setTimeout(f, ms));
function rfxStop() {
  rfxT.forEach(clearTimeout);
  rfxT = [];
  rfxEnd = null;
  RFX.classList.remove("on");
}
RFX.addEventListener("click", () => rfxEnd?.()); // click, so the same tap cannot also pick a card

// sparks flying out from a point, in stage pixels
function sparks(x, y, c, n, far) {
  if (calm) return;
  for (let i = 0; i < n; i++) {
    const p = document.createElement("i"),
      a = R() * TAU,
      d = far * rr(0.35, 1);
    p.className = "pt";
    p.style.cssText = `left:${x}px;top:${y}px;--g:${i % 3 ? c : "#fff"}`;
    RFX.appendChild(p);
    const an = p.animate(
      [
        { transform: "scale(1.5)", opacity: 1 },
        {
          transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 70}px) rotate(${rr(-400, 400)}deg) scale(.3)`,
          opacity: 0,
        },
      ],
      { duration: rr(500, 1000), easing: "cubic-bezier(.1,.7,.4,1)", fill: "forwards" },
    );
    an.onfinish = () => p.remove();
  }
}
// where an element sits inside the stage
const at = (e) => {
  const r = e.getBoundingClientRect(),
    s = RFX.getBoundingClientRect();
  return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2, l: r.left - s.left, t: r.top - s.top, w: r.width };
};
const CHEST = `<svg viewBox="0 0 132 112" aria-hidden="true"><path d="M14 46h104v52q0 8-8 8H22q-8 0-8-8z" fill="#8a5a1c"/><path d="M14 46h104v12H14z" fill="#5c3a10"/><path d="M30 46h13v60H30zM89 46h13v60H89z" fill="#d8a63a"/><g class="lid"><path d="M12 46V36Q12 10 40 10h52q28 0 28 26v10z" fill="#a8702a"/><path d="M30 46V12q6-2 13-2v36zM89 46V10q7 0 13 2v34z" fill="#ffd45e"/><path d="M12 40h108v7H12z" fill="#ffd45e"/></g><rect x="56" y="40" width="20" height="24" rx="5" fill="#ffe9a0"/><path d="M66 47a4 4 0 0 1 2 7.500l1 5h-6l1-5a4 4 0 0 1 2-7.500" fill="#5c3a10"/></svg>`;

// the cards are already on the page and can be picked. This hides them, then turns them over, best last
function chestFx(op, again) {
  if (!goldBusy()) rfxStop();
  RFX.querySelectorAll(".chest,.fl").forEach((e) => e.remove());
  const ov = $("ov"),
    cards = [...ov.querySelectorAll(".card.relic")],
    best = Math.max(...op.map((o) => o.q));
  if (cards.length != op.length) return;
  const seq = op.map((o, i) => i).sort((a, b) => op[a].q - op[b].q),
    last = seq[seq.length - 1],
    g = GLOW[best];
  // light behind a great card. It stays while you choose
  const light = () => {
    if (best < 3) return;
    const c = cards[last],
      y = c.offsetTop + c.offsetHeight / 2,
      w = document.createElement("div");
    w.className = "rayw r" + best + "y";
    w.style.cssText = `--g:${g};--y:${y}px;height:${ov.scrollHeight}px`;
    w.innerHTML = `<div class="rays" style="left:50%;top:${y}px"></div>`;
    ov.insertBefore(w, ov.children[1]);
  };
  if (calm) {
    rsfx("reveal_" + best);
    light();
    return;
  }
  const flash = () => {
    const f = document.createElement("div");
    f.className = "fl";
    f.style.setProperty("--g", g);
    RFX.appendChild(f);
    f.addEventListener("animationend", () => f.remove());
  };
  const turn = (i) => {
    const c = cards[i],
      q = op[i].q;
    c.classList.remove("hid", "down", "tease");
    c.classList.add("flip");
    rsfx("reveal_" + q);
    if (i != last || best < 2) return;
    const p = at(c);
    sparks(p.x, p.y, g, [0, 0, 10, 26, 44][best], [0, 0, 150, 260, 380][best]);
    if (best > 2) flash();
    light();
  };
  const start = () => {
    if (!cards[0].isConnected) return;
    const t0 = again ? 0 : CHEST_T[best],
      a = at(cards[0]),
      b = at(cards[cards.length - 1]);
    let box;
    if (!again) {
      box = document.createElement("div");
      box.className = "chest";
      box.style.cssText = `left:${a.x}px;top:${cl((a.y + b.y) / 2, 120, RFX.offsetHeight - 160)}px;--g:${g};--d:${t0}ms`;
      box.innerHTML = "<i></i>" + CHEST;
      RFX.appendChild(box);
      rsfx("chest_open");
      later(() => {
        box.classList.add("pop");
        cards.forEach((c) => c.classList.replace("hid", "down"));
        later(() => box.remove(), 170);
        if (best > 1) sparks(a.x, (a.y + b.y) / 2, g, best * 6, 180);
      }, t0);
    } else cards.forEach((c) => c.classList.replace("hid", "down"));
    let t = t0 + 50;
    seq.forEach((i, n) => {
      if (i == last && best > 1) {
        later(() => {
          cards[i].style.setProperty("--g", g);
          cards[i].classList.add("tease");
          if (best > 2) cards[i].scrollIntoView?.({ block: "nearest" });
        }, t);
        t += TEASE_T[best];
      }
      later(() => turn(i), t);
      t += 55;
    });
    later(() => {
      rfxStop();
      // the last card may have moved the page: back to the title, unless you scroll yourself
      const o = $("ov"),
        y = o.scrollTop;
      if (y > 0) setTimeout(() => cards[0].isConnected && o.scrollTop == y && o.scrollTo?.({ top: 0, behavior: "smooth" }), 700);
    }, t - 55);
    rfxEnd = () => {
      box?.remove();
      rfxStop();
      const left = cards.filter((c) => c.matches(".hid,.down"));
      cards.forEach((c) => c.classList.remove("hid", "down", "tease"));
      if (left.includes(cards[last])) {
        rsfx("reveal_" + best);
        light();
      }
    };
    RFX.classList.add("on"); // a tap now shows everything
  };
  cards.forEach((c) => c.classList.add("hid"));
  // a relic that is turning gold goes first
  if (goldBusy()) onGold.push(start);
  else start();
}

// the card you chose lifts off while the next screen is already there
function takeFx(i, q) {
  if (calm) return;
  const c = $("ov").querySelector(`[data-c="${i}"]`);
  if (!c || !c.cloneNode) return;
  const p = at(c),
    k = c.cloneNode(true);
  k.className = "card relic took r" + q;
  k.style.cssText = `left:${p.l}px;top:${p.t}px;width:${p.w}px`;
  RFX.appendChild(k);
  k.animate(
    [
      { transform: "none", opacity: 1 },
      { transform: "scale(1.05)", opacity: 1, offset: 0.3 },
      { transform: "translateY(-70px) scale(.7)", opacity: 0 },
    ],
    { duration: 240 + q * 40, easing: "ease-in", fill: "forwards" },
  ).onfinish = () => k.remove();
  sparks(p.x, p.y, GLOW[q], q * 5, 130 + q * 25);
}

// one or more relics just turned gold
let onGold = []; // what waits for it: another proud moment, then the next chest
// a proud moment: f returns { few, cls, pics, h title, b name, p text, len seconds }
function proud(f) {
  if (goldBusy()) return void onGold.push(() => proud(f));
  rfxStop();
  const { few, cls = "", pics, h, b, p, len, c } = f(),
    g = document.createElement("div");
  goldT = T + len;
  g.className = "gold " + cls;
  if (c) g.style.setProperty("--g", c);
  g.innerHTML = `<div class="rays"></div><div class="coins${few ? " few" : ""}">${pics.map((r) => `<span>${ico(r)}</span>`).join("")}</div><h2>${h}</h2><b>${b}</b><p>${p}</p>`;
  const done = () => {
    goldT = 0;
    rfxStop();
    g.classList.add("out");
    setTimeout(() => g.remove(), calm ? 0 : 200);
    onGold.shift()?.();
  };
  RFX.appendChild(g);
  rsfx("gold");
  later(() => sparks(W * 0.5 * (RFX.offsetWidth / W || 1), (RFX.offsetHeight || H) * 0.4, c || "#ffc83d", c ? 26 : 40, 330), c ? 180 : 440);
  later(done, len * 1000);
  rfxEnd = done;
  RFX.classList.add("on");
}
// no celebration, now or waiting: leaving a run, or handing over a ready-made build
function proudOff() {
  onGold = [];
  if (goldBusy()) rfxEnd?.();
  rfxStop();
  RFX.querySelectorAll(".chest,.fl").forEach((e) => e.remove());
}
function goldFx(ks) {
  proud(() => {
    const few = ks.length > 1,
      r = RELICS[ks[0]],
      m = goldOf(ks[0]);
    return {
      few,
      pics: ks.slice(0, 8).map((k) => RELICS[k]),
      h: m > 1.5 && !few ? "Brighter gold" : few ? ks.length + " turned gold" : "Turned gold",
      b: few ? ks.slice(0, 3).map((k) => RELICS[k].n).join(", ") + (ks.length > 3 ? " and more" : "") : r.n,
      p: few ? "All of them just got much stronger." : r.now ? `This copy gave x${m}. So will the next.` : r.flat ? "It counts as one extra copy." : `Everything it does is now x${m}. ${r.t(rv(ks[0]))}.`,
      len: few ? 2.3 : 1.9,
    };
  });
}
