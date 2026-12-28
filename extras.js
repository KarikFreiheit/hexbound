/* Hexbound extras: your relics during a run, and saves that outlast the browser. Loaded last. Names start with ex. */

/* ---------- Your relics, one tap from the board ---------- */
let exSel = null;
const exAll = () => Object.keys(run.rel).filter((k) => RELICS[k]).sort((a, b) => RELICS[b].rq - RELICS[a].rq || awake(b) - awake(a) || run.rel[b].n - run.rel[a].n);
function exRelics(back) {
  const L = exAll();
  if (!L.includes(exSel)) exSel = L[0];
  const R0 = RELICS[exSel],
    aw = R0?.aw && RELICS[exSel].aw,
    card = R0
      ? `<div class="card relic r${R0.rq} exc">${ico(R0)}<b>${R0.n}${run.rel[exSel].n > 1 ? ` <em>x${run.rel[exSel].n}</em>` : ""}</b><small><i class="own">${RQ[R0.rq].n}${FAMILY[R0.tg] ? ", " + FAMILY[R0.tg].n : ""}</i>${R0.t(rv(exSel))}${aw ? `<i class="own">${awake(exSel) ? "Awake: " : "Asleep: "}${aw.t()}</i>` : ""}</small></div>`
      : `<p>No relics yet. Clear a stage to find your first.</p>`;
  show(
    `<div class="skh"><h2>Your relics</h2><b>${L.reduce((a, k) => a + run.rel[k].n, 0)}</b><button class="go sm" data-x>Done</button></div>${card}<div class="exg">${L.map((k) => `<button data-r="${k}" class="q${RELICS[k].rq}_ ${k == exSel ? "on" : ""} ${awake(k) ? "aw" : ""}" aria-label="${RELICS[k].n}">${ico(RELICS[k])}${run.rel[k].n > 1 ? `<i>${run.rel[k].n}</i>` : ""}</button>`).join("")}</div>${
      Object.keys(run.pacts || {}).length ? `<h3>Pacts</h3>${Object.keys(run.pacts).map((k) => `<div class="fi">${ico(PACTS[k])}<p><b>${PACTS[k].n}</b></p></div>`).join("")}` : ""
    }`,
    "tight exr",
  );
  $("ov").onclick = (e) => {
    if (e.target.closest("[data-x]")) return back();
    const k = e.target.closest("[data-r]")?.dataset.r;
    if (!k) return;
    const y = $("ov").scrollTop;
    exSel = k;
    sfx("tap");
    exRelics(back);
    $("ov").scrollTop = y;
  };
}
$("rlb").onclick = () => {
  if (mode == "menu" || mode == "home" || !run) return;
  pm = mode;
  mode = "menu";
  drag = null;
  ui();
  exRelics(() => {
    mode = pm;
    ui();
  });
};
// the small pictures on the pause screen lead there too
$("ov").addEventListener("click", (e) => {
  if (run && e.target.closest(".chips") && $("ov").querySelector("[data-g]")) exRelics(() => pauseMenu());
});
function exButton() {
  const n = run ? Object.values(run.rel).reduce((a, q) => a + q.n, 0) : 0;
  if ($("rlb").hidden != !n) $("rlb").hidden = !n;
  if ($("rln").textContent != n) $("rln").textContent = n;
}

/* ---------- Saves ----------
   The game saves by itself after every stage, choice and cast (save() in game.js, on this device). Here the same save is also kept in a
   second store of the browser and, inside Claude, in the private part of this page's data that belongs to your account. The newest one wins when
   the game opens. S.ts is the time of the last save. */
let exDb = null, // where it goes in Claude
  exIdb = null,
  exT = 0, // last time it went there
  exBusy = 0,
  exTimer = 0;
const EXGAP = 15e3,
  exText = () => {
    try {
      return JSON.stringify(S);
    } catch (e) {
      return "";
    }
  },
  exWorth = (o) => !!o && (o.rank > 0 || o.wu > 1 || o.e > 0 || !!o.run2 || o.xp > 0);
function exSaved() {
  clearTimeout(exTimer);
  exTimer = setTimeout(exFar, Math.max(400, exT + EXGAP - Date.now()));
}
globalThis.exHook = exSaved;
async function exFar() {
  if (globalThis.exStopped) return;
  if (exBusy) return exSaved();
  const z = exText();
  if (!z || !exWorth(S)) return;
  exBusy = 1;
  exT = Date.now();
  try {
    exIdb?.transaction("s", "readwrite").objectStore("s").put(z, "save");
  } catch (e) {}
  try {
    if (exDb) await exDb.set({ v: 1, ts: S.ts || Date.now(), s: z });
  } catch (e) {}
  exBusy = 0;
}
// takes over a save from somewhere else: written down, then the game opens anew with it
function exAdopt(z) {
  let o;
  try {
    o = JSON.parse(z);
  } catch (e) {}
  if (!o || typeof o != "object" || !o.up) return 0;
  globalThis.exStopped = 1;
  try {
    localStorage.setItem(KEY, z);
    if (localStorage.getItem(KEY) != z) throw 0;
  } catch (e) {
    globalThis.exStopped = 0;
    return 0;
  }
  location.reload();
  return 1;
}
function exOffer(z) {
  let o;
  try {
    o = JSON.parse(z);
  } catch (e) {}
  // only when it is newer than what is here, and never in the middle of play
  if (!exWorth(o) || (o.ts || 0) <= (S.ts || 0) || (exWorth(S) && !S.ts)) return;
  if (mode != "home") return;
  exAdopt(z);
}
try {
  const q = indexedDB.open("hexbound", 1);
  q.onupgradeneeded = () => q.result.createObjectStore("s");
  q.onsuccess = () => {
    exIdb = q.result;
    const g_ = exIdb.transaction("s").objectStore("s").get("save");
    g_.onsuccess = () => g_.result && exOffer(g_.result);
  };
  q.onerror = () => {};
} catch (e) {}
(async () => {
  try {
    const c = window.claude;
    if (!c?.use) return;
    const [db, user] = await Promise.all([c.use("db"), c.use("user")]);
    if (!db || !user) return;
    const id = await user.id();
    if (!id) return;
    const d = db.collection("data/users/" + id).doc("save"),
      snap = await d.get();
    if (snap.metadata?.fromCache && !snap.exists) return;
    exDb = d;
    const f = snap.exists && snap.data();
    if (f?.s && (f.ts || 0) > (S.ts || 0)) exOffer(f.s);
    else exSaved();
  } catch (e) {}
})();
document.addEventListener("visibilitychange", () => document.hidden && (exT = 0, exFar()));
addEventListener("pagehide", () => exFar());
navigator.storage?.persist?.().catch(() => {});

/* ---------- Taking your game along: a code to copy ---------- */
const exPack = (s) => "HEX1." + btoa(unescape(encodeURIComponent(s))),
  exUnpack = (c) => {
    c = c.replace(/\s+/g, "");
    if (!c.startsWith("HEX1.")) return null;
    try {
      return decodeURIComponent(escape(atob(c.slice(5))));
    } catch (e) {
      return null;
    }
  };
function exMove() {
  show(
    `<h2>Your save</h2><p>The game saves by itself after every cast, choice and stage.${exDb ? " It is also kept in your Claude account." : ""}</p><p>To play on in another place, copy your save here and paste it there.</p><button class="go" data-c_>Copy my save</button><h3>Paste a save</h3><textarea id="exin" rows="3" spellcheck="false" autocomplete="off" aria-label="Paste a save here"></textarea><p id="exm" class="lead"></p><button class="alt wide" data-p_>Load the pasted save</button><button class="alt wide" data-x>Back</button>`,
    "tight exs",
  );
  let sure = "";
  $("ov").onclick = async (e) => {
    const m = $("exm");
    if (e.target.closest("[data-x]")) return settings();
    if (e.target.closest("[data-c_]")) {
      const z = exPack(exText());
      try {
        await navigator.clipboard.writeText(z);
        m.textContent = "Copied. Paste it in the other game.";
      } catch (q) {
        $("exin").value = z;
        $("exin").select();
        m.textContent = "Copy the text below by hand.";
      }
    }
    if (e.target.closest("[data-p_]")) {
      const z = exUnpack($("exin").value);
      if (!z) m.textContent = "That is not a Hexbound save.";
      else if (sure != z) {
        sure = z;
        m.textContent = "This replaces the game you have here. Tap again to load it.";
      } else if (!exAdopt(z)) m.textContent = "This browser does not let the game store anything.";
    }
  };
}
