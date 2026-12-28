/* Hexbound: what lies ahead. One list of the big things that open later, each shown as a sealed place until then.
   Loaded right after plug.js, so any later file can add to it.

   ahead({ id, n, t, i, w, open: () => bool, how })   adds an entry; one with the same id replaces the old one
     n name, t one short sentence about what it does, i icon path, w the world (1 to 8) that opens it,
     how what to do for it ("Reach Clockwork Spire"). Optional: c colour, art: () => "svg shapes in a 58x58 box" behind the glass
     instead of the icon, go: () => opens its own page (then the page here has a button for it)
   isOpen("fusion")   whether it is open. Things nobody has announced count as open
   aheadNext(n)       the first n that are still closed, nearest first
   hdSeal(o)          the seal as a picture: a glass hexagon with the thing behind it. Its rim has one piece for each world to free,
                      lit when it is done, and each of them leaves a crack in the glass

   Where they show: beside the wizard on the home screen, on their own page, when a world is freed, on the end screen when only one
   world is missing, and as a moment of their own when a seal breaks (a step of the run after a world, or on the home screen).
   S.hd holds the ones whose seal you have seen break. The look is in ahead.css. */
const AHEAD = [];
let hdDue = 0; // look for broken seals when the home screen is drawn next
function ahead(o) {
  const i = AHEAD.findIndex((q) => q.id == o.id);
  if (i < 0) AHEAD.push(o);
  else AHEAD[i] = o;
  AHEAD.sort((a, b) => a.w - b.w);
}
const isOpen = (id) => {
    const o = AHEAD.find((q) => q.id == id);
    return !o || !!o.open();
  },
  aheadNext = (n = 9) => AHEAD.filter((o) => !o.open()).slice(0, n);

/* ---------- The first two. fusion.js and side.js bring their own and replace these ---------- */
ahead({
  id: "fusion",
  stub: 1, // only announced: no seal breaks for something that is not there yet
  n: "Fusion",
  t: "Two of your spells become one that does both.",
  i: I.orbs,
  c: "#ff9a5c",
  w: 5,
  open: () => S.wu >= 5,
  how: "Reach Clockwork Spire",
});
ahead({
  id: "side",
  stub: 1,
  n: "The Other Side",
  t: "Boards have a back. Rifts lead through.",
  i: I.gate,
  c: "#7fc4ff",
  w: 7,
  open: () => S.wu >= 7,
  how: "Reach Stormcrown",
});

/* ---------- Pictures ---------- */
// drawn for these two whoever brings the entry, unless it has art of its own
const HD_ART = {
  fusion: () =>
    `<g class="hda"><path fill="#ff8a3c" d="${I.flame}" transform="translate(-5 2) scale(.86)"/></g><g class="hdb"><path fill="#7fdcff" d="${I.ice}" transform="translate(13 7) scale(.86)"/></g><circle class="hdc" cx="29" cy="30" r="6" fill="#fff"/>`,
  side: () =>
    `<path fill="#cfe6ff" d="${I.skull}" transform="translate(13 1) scale(.55)"/><g class="hda"><path fill="#7a5cff" d="${I.skull}" transform="matrix(.55 0 0 -.55 13 57)"/></g><ellipse class="hdc" cx="29" cy="29" rx="25" ry="3.2" fill="#fff"/>`,
};
const hdC = (o) => o.c || "#c79bff",
  hdHex = (r, x = 60, y = 60) => [0, 1, 2, 3, 4, 5].map((i) => (x + r * Math.sin((i * TAU) / 6)).toFixed(1) + " " + (y - r * Math.cos((i * TAU) / 6)).toFixed(1)).join("L"),
  // one crack for each freed world, from the rim to the middle
  HD_CRACK = ["M60 14 55 27 63 36 57 47", "M100 83 88 78 82 68 71 66", "M20 83 33 80 36 70 49 67", "M100 37 87 41 81 51 70 53", "M20 37 34 42 39 50 50 54", "M60 106 64 93 57 84 61 73"],
  // how many worlds are still to free, and how many there were
  hdLeft = (o) => Math.max(0, o.w - S.wu),
  hdAway = (o) => {
    const n = hdLeft(o);
    return n > 1 ? n + " worlds away" : n ? "One world away" : "Very near";
  };
let hdN = 0; // clip paths need names of their own
function hdSeal(o, how = "") {
  const n = Math.max(1, o.w - 1),
    d = Math.min(n, S.wu - 1),
    id = "hdk" + ++hdN,
    P = 2 * Math.PI * 54,
    gap = n > 1 ? 7 : 0,
    seg = P / n - gap,
    ring = (k, col, w) => `<circle cx="60" cy="60" r="54" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${Array.from({ length: k }, () => `${seg.toFixed(1)} ${gap}`).join(" ")}${k < n ? ` 0 ${P}` : ""}" transform="rotate(${(-90 + (gap / P) * 180).toFixed(1)} 60 60)"/>`;
  return `<svg class="hdseal ${how}" style="--c:${hdC(o)}" viewBox="0 0 120 120" aria-hidden="true"><defs><clipPath id="${id}"><path d="M${hdHex(44)}z"/></clipPath></defs>${ring(n, "#ffffff2b", 4)}${d > 0 ? ring(d, hdC(o), 5) : ""}<path class="hdr" d="M${hdHex(47)}z"/><g clip-path="url(#${id})"><path class="hdg" d="M${hdHex(44)}z"/><g class="hdi"><svg x="24" y="24" width="72" height="72" viewBox="0 0 58 58" overflow="visible">${(o.art || HD_ART[o.id] || (() => `<path fill="${hdC(o)}" fill-rule="evenodd" d="${o.i}"/>`))()}</svg></g><path class="hdm" d="M10 78 104 24 110 44 16 98z"/></g><g class="hdx">${HD_CRACK.slice(0, Math.min(HD_CRACK.length, d))
    .map((q) => `<path d="${q}"/>`)
    .join("")}</g></svg>`;
}

/* ---------- Home: the two nearest stand beside the wizard ---------- */
function hdHome() {
  const L = played() && !S.note ? aheadNext(2) : [];
  $("gap").innerHTML = L.map((o) => `<button class="hds" data-seal="${o.id}">${hdSeal(o)}<b>${o.n}</b><small>${hdAway(o)}</small></button>`).join("");
  $("gap").onclick = (e) => {
    const k = e.target.closest("[data-seal]")?.dataset.seal;
    if (!k) return;
    sfx("tap");
    hdPage(k);
  };
  hdDue = 1;
}
// all of them, the way to each, and the ones you have opened
function hdPage(id) {
  $("home").hidden = true;
  const L = [...aheadNext(), ...AHEAD.filter((o) => o.open() && !o.stub)];
  show(
    `${mHead("What lies ahead", "", 1)}<div class="found hdl">${L.map((o) => {
      const op = o.open();
      return `<div class="hdp ${op ? "op" : ""} ${o.id == id ? "cur" : ""}" style="--c:${hdC(o)}">${hdSeal(o, op ? "open" : "")}<div><h3>${o.n}</h3><p>${o.t}</p><small>${op ? "Open" : `<b>${o.how}</b>${hdLeft(o) ? hdAway(o) : ""}`}</small>${op && o.go ? `<button class="alt" data-go="${o.id}">Go there</button>` : ""}</div></div>`;
    }).join("")}</div>`,
    "tight sk",
  );
  $("ov").onclick = (e) => {
    const k = e.target.closest("[data-go]")?.dataset.go;
    if (!k) return;
    sfx("tap");
    AHEAD.find((o) => o.id == k).go();
  };
}

/* ---------- One line where it helps: after a world, and at the end of a run ---------- */
const hdLine = (o, a, b) => `<div class="fi hdn" style="--c:${hdC(o)}">${hdSeal(o)}<p><b>${a}</b><br>${b}</p></div>`;
// the seal that breaks when the world you are in is freed
function hdNear() {
  const o = run && !run.inf && !run.trl && aheadNext().find((q) => hdLeft(q) == 1);
  return o ? hdLine(o, "One world away: " + o.n, `Free ${WORLDS[o.w - 2].n} to break its seal.`) : "";
}

/* ---------- A seal breaks ---------- */
// open, but you have not seen it happen. What was open from the start needs no ceremony
function hdNews() {
  S.hd ??= {};
  return AHEAD.filter((o) => {
    if (o.stub || S.hd[o.id] || !o.open()) return false;
    if (o.w > 1) return true;
    S.hd[o.id] = 1;
    return false;
  });
}
function hdBreak(L, then) {
  const o = L[0],
    more = L.slice(1);
  S.hd ??= {};
  S.hd[o.id] = 1;
  save();
  const sh = [0, 1, 2, 3, 4, 5].map((i) => {
    const p = hdHex(47).split("L"),
      a = ((i + 0.5) * TAU) / 6;
    return `<path style="--x:${(Math.sin(a) * 130).toFixed(0)}px;--y:${(-Math.cos(a) * 130).toFixed(0)}px;--r:${i % 2 ? 80 : -110}deg" d="M60 60L${p[i]}L${p[(i + 1) % 6]}z"/>`;
  });
  show(
    `<div class="hdbk" style="--c:${hdC(o)}"><i></i>${hdSeal(o, "open")}<svg class="hdsh" viewBox="0 0 120 120" aria-hidden="true">${sh.join("")}</svg></div><p class="hdt">A seal breaks</p><h2>${o.n}</h2><p class="hdw">${o.t}</p>${more.length ? `<p class="lead">${more.length > 1 ? more.length + " more seals wait" : "One more seal waits"} to break.</p>` : ""}<button class="go" data-c="0">${more.length ? "Next" : run ? "On we go" : "Show me"}</button>`,
    "hdbreak",
  );
  sfx("world_clear");
  if (!calm) setTimeout(() => sfx("gold"), 620);
  pick([1], () => (more.length ? hdBreak(more, then) : then(o)));
}
// in a run: a step after a freed world
const hdStep = () => (hdNews().length ? ["hdseal"] : []);
STEPS.hdseal = () => {
  const L = hdNews();
  if (!L.length) return next();
  mode = "menu";
  hdBreak(L, next);
};
// on the home screen, for whatever opened without a run, or came with an update. Called while the home screen is drawn
function hdCheck() {
  if (!hdDue || document.readyState != "complete") return;
  hdDue = 0;
  if (!played() || S.note) return;
  const L = hdNews();
  if (!L.length) return;
  $("home").hidden = true;
  hdBreak(L, (o) => {
    menu = null;
    if (o.go) o.go();
    else home();
  });
}
