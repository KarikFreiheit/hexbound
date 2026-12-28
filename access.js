/* Hexbound: keyboard play, focus and screen reader support. It watches the page, so menus need no extra code. */
{
  const ov = $("ov"),
    STAGE = ["home", "hud", "fire", "rage"],
    btns = () => [...ov.querySelectorAll("button")],
    live = document.createElement("div");
  let kb = 0, // the last thing you used was the keyboard
    mark = null, // the menu button that had focus, so it keeps it when the menu redraws
    was = "";
  live.id = "live";
  live.setAttribute("aria-live", "polite");
  document.body.appendChild(live);
  const sig = (b) => {
      const [k, v] = Object.entries(b.dataset)[0] || [];
      return k ? `[data-${k}="${v}"]` : null;
    },
    more = (b, s) => {
      if (!b.dataset.said) b.setAttribute("aria-label", (b.getAttribute("aria-label") || b.textContent) + ", " + s);
    };
  // states that are only a colour on screen are also said in words
  function label() {
    for (const b of btns()) {
      if (b.classList.contains("off")) b.setAttribute("aria-disabled", "true");
      if (b.classList.contains("sel") || b.classList.contains("cur")) b.setAttribute("aria-current", "true");
      if (b.closest(".tree"))
        more(b, b.classList.contains("on") ? "yours" : b.classList.contains("can") ? "available" : "not yet");
      const q = b.closest(".cx") && S.cd[b.dataset.k];
      if (q) more(b, RQ[q - 1].n);
      if (b.closest(".wheel") && b.dataset.k)
        more(b, run?.wep[b.dataset.k] ? "learned" : known(b.dataset.k) ? "not learned" : "locked");
    }
  }
  function sync() {
    const on = !ov.hidden;
    for (const i of STAGE) $(i).inert = on;
    if (!on) {
      mark = null;
      return;
    }
    label();
    if (!kb || ov.contains(document.activeElement)) return;
    const b = (mark && ov.querySelector(mark)) || ov.querySelector("[data-c]") || btns()[0];
    b?.focus({ preventScroll: !!mark });
  }
  function news() {
    const t = $("cn").textContent;
    if (!run || mode == "home" || t == was) return;
    was = t;
    const n = foes.filter((e) => e.n <= 1 && e.k != "boss").length;
    live.textContent = `${$("wn").textContent}. ${t}. ${plural(foes.length, "enemy").replace("enemys", "enemies")}, ${n} about to hit you. ${$("ht").textContent} health. ${hint}`;
  }
  if (window.MutationObserver) {
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-modal", "true");
    ov.setAttribute("aria-label", "Menu");
    new MutationObserver(sync).observe(ov, { childList: true, attributes: true, attributeFilter: ["hidden"] });
    new MutationObserver(news).observe($("cn"), { childList: true });
  }
  ov.addEventListener("focusin", (e) => (mark = e.target.dataset ? sig(e.target) : null));
  addEventListener("pointerdown", () => (kb = 0), true);
  // after a tap the button lets go of the focus, so Space means Cast again
  document.addEventListener("click", (e) => {
    if (e.detail) e.target.closest?.("#hud button, .rnd")?.blur();
  });
  const press = (s) => {
    const b = ov.querySelector(s);
    b?.click();
    return !!b;
  };
  addEventListener("keydown", (e) => {
    kb = 1;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key,
      once = !e.repeat;
    if (!ov.hidden) {
      // in a menu: numbers pick a card, arrows move, Escape goes back
      if (once && /^[1-9]$/.test(k)) press(`[data-c="${k - 1}"]`);
      else if (once && k == "Escape") press("[data-x]") || press("[data-g]:not(.card)");
      else if (once && k == "s" && mode == "menu" && ov.classList.contains("sk")) press("[data-x]");
      else if (/^Arrow/.test(k)) {
        const L = btns(),
          i = L.indexOf(document.activeElement),
          d = k == "ArrowDown" || k == "ArrowRight" ? 1 : -1;
        L[(i + d + L.length) % L.length]?.focus();
        e.preventDefault();
      }
      return;
    }
    if (mode == "home") return;
    keys[k] = 1;
    const native = document.activeElement?.tagName == "BUTTON"; // a focused button handles its own Space and Enter
    if (once && (k == " " || k == "Enter") && !native && mode == "aim") {
      e.preventDefault();
      cast();
    } else if (once && k == "o") $("rage").click();
    else if (once && k == "s") skills();
    else if (once && (k == "Escape" || k == "p")) pause();
    else if ((k == "ArrowUp" || k == "ArrowDown") && mode == "aim" && MAP()) {
      cam = cl(cam + (k == "ArrowUp" ? -60 : 60), FT - TOP, 0);
      e.preventDefault();
    }
  });
  addEventListener("keyup", (e) => (keys[e.key] = 0));
  // a key let go in another window is never reported, so forget them all
  const drop = () => {
    for (const k in keys) keys[k] = 0;
    drag = null;
  };
  addEventListener("blur", drop);
  document.addEventListener("visibilitychange", drop);
}
