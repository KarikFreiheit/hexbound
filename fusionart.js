/* Hexbound: how fused spells look. fuIco: the icon, both parents on a split tile. fuGlow: what a shot of a fused spell wears */
const fuIco = (o) => {
  const [a, b] = o.fu.map((k) => SPELLS[k]);
  return `<svg viewBox="0 0 58 58" aria-hidden="true"><rect width="58" height="58" fill="${a.c}"/><path fill="${b.c}" d="M58 0v58H0z"/><path stroke="#fff" stroke-opacity=".55" stroke-width="1.6" d="M58 0 0 58"/><path fill="#fff" fill-rule="evenodd" d="${o.i}"/></svg>`;
};
// under the shot: a second tail in the colour of the trick. Over it: two motes that circle it, dark while the trick sleeps
function fuUnder(s) {
  if (s.rd && !s.path) tail(COL[s.rd.k], s.tr.slice(-20), s.x, s.y, s.r * 0.42, 0.5);
}
function fuGlow(s) {
  const q = s.rd;
  if (!q) return;
  const c = COL[q.k],
    z = SPELLS[q.k],
    r = s.r + 7,
    n = shots.length > 24 ? 1 : 2,
    a = T * 6 + s.id;
  if (z.trail && WS[q.k]) {
    add(0);
    call(q.k, z.trail, q, WS[q.k]);
    add(1);
  }
  g.globalAlpha = q.off ? 0.3 : 1;
  for (let i = 0; i < n; i++) {
    const x = s.x + Math.cos(a + i * Math.PI) * r,
      y = s.y + Math.sin(a + i * Math.PI) * r;
    glow(c, x, y, q.off ? 6 : 10);
    if (!q.off) el(x, y, 1.9, 1.9, "#fff");
  }
  g.globalAlpha = 1;
}
if (typeof ahead == "function")
  ahead({ id: "fusion", n: "Fusion", t: "Two of your spells become one that does both.", i: SPELLS["coals+keg"].i, w: 5, open: () => S.wu >= 5, how: "Reach " + WORLDS[4].n });
