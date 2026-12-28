/* Hexbound: the camera on long boards, and the markers for enemies you cannot see. Loaded after boards and art.
   While spells fly it follows the bulk of them, but leans toward the enemies they are about to hit, stays a moment on a crowd or a
   big kill, never shows an empty board while enemies are left, and steps back a little when the spells are far apart. */
const FC = { v: 0, hy: 0, hw: 0, z: 1, want: 1, lock: 0, ly: 0, y: 0, n: 0, pan: null };
const fcReset = () => Object.assign(FC, { v: 0, hw: 0, z: 1, want: 1, lock: 0, n: 0 });
// something fell here: worth a look. w: how much
function fcHot(y, w) {
  const a = FC.hw + w;
  FC.hy = (FC.hy * FC.hw + y * w) / a;
  FC.hw = Math.min(9, a);
  if (w > 2 && FC.lock <= 0) ((FC.lock = 0.55), (FC.ly = y));
}
ON.kill.push((e) => mode == "fire" && fcHot(e.y, e.k == "boss" ? 6 : foeTier(e) == 2 ? 3 : 1));
// where to look, as the middle of the picture. Worked out ten times a second
function fcTarget() {
  const mid = (TOP + K) / 2,
    L = foes.filter((e) => !e.dead && e.k != "image" && sdOk(e.sd, sdSee));
  let y = 0,
    yy = 0,
    n = 0;
  const step_ = Math.max(1, Math.ceil(shots.length / 24));
  for (let i = 0; i < shots.length; i += step_) {
    const s = shots[i];
    let q = (s.sub ? 0.3 : 1) * (sdOk(s.sd, sdSee) ? 1 : 0.15), // the side you see counts
      d = 220;
    for (const e of L) {
      const dy = (e.y - s.y) * Math.sign(s.vy);
      if (dy > -30 && dy < d && Math.abs(e.x - s.x) < 130) d = Math.max(0, dy);
    }
    q *= 1 + 1.6 * (1 - d / 220); // about to hit someone
    y += s.y * q;
    yy += s.y * s.y * q;
    n += q;
  }
  if (!n) return null;
  const spread = Math.sqrt(Math.max(0, yy / n - (y / n) ** 2)) / (K - TOP);
  FC.want = calm || LEN < 1.5 ? 1 : 1 - 0.15 * cl((spread - 0.25) / 0.45, 0, 1);
  const h = FC.hw * 0.8;
  y = (y + FC.hy * h) / (n + h);
  // enemies in the picture, or the closest ones just inside it
  const half = (K - TOP) / 2 - 70;
  let gap = 1e9;
  for (const e of L) {
    const g_ = e.y - y;
    if (Math.abs(g_) < Math.abs(gap)) gap = g_;
  }
  if (gap < 1e9 && Math.abs(gap) > half) y += Math.sign(gap) * Math.min(Math.abs(gap) - half, (K - TOP) * 0.45);
  return y - mid;
}
function fcFly(dt) {
  if (LEN <= 1.05) return;
  if (--FC.n < 0) {
    FC.n = 6;
    const t = fcTarget();
    if (t != null) FC.y = t;
    else if (FC.hw < 0.2) FC.want = 1;
  }
  FC.hw *= Math.exp(-dt * 1.4);
  if (FC.lock > 0) FC.lock -= dt;
  const to = cl(FC.lock > 0 ? FC.ly - (TOP + K) / 2 : FC.y, FT - TOP, 0);
  // a damped spring: it speeds up and slows down softly and never overshoots
  const w = calm ? 3.4 : 5,
    a = w * w * (to - cam) - 2 * w * FC.v;
  FC.v = cl(FC.v + a * dt, -1700, 1700);
  cam = cl(cam + FC.v * dt, FT - TOP, 0);
  FC.z += (FC.want - FC.z) * Math.min(1, dt * 2);
}
// back to your line for the enemies' turn
const fcHome = (dt) => {
  FC.z += (1 - FC.z) * Math.min(1, dt * 7);
  if (FC.z > 0.996) FC.z = 1;
  FC.v = 0;
};
// the look over the board before a stage: slow over every group, quick over the empty floor between them
function fcPlan() {
  fcReset();
  FC.y = 0;
  const N = 48,
    far = FT - TOP,
    mid = (TOP + K) / 2,
    P = [0];
  for (let i = 0; i < N; i++) {
    const c = far * (1 - (i + 0.5) / N) + mid;
    let q = 0;
    for (const f of run.foes) q += Math.max(0, 1 - Math.abs(f.ty - c) / ((K - TOP) * 0.3)) * (1 + foeTier(f) * 0.5);
    P.push(P[i] + 1 + 3.5 * Math.min(1, q / 5));
  }
  FC.pan = P.map((v) => v / P[N]);
}
function fcPan(q) {
  const P = FC.pan,
    z = q * q * (3 - 2 * q),
    far = FT - TOP;
  if (!P) return far * (1 - z);
  let i = 1;
  while (i < P.length - 1 && P[i] < z) i++;
  return far * (1 - (i - 1 + (z - P[i - 1]) / (P[i] - P[i - 1] || 1)) / (P.length - 1));
}
// how many enemies are above or below the picture. Red when one of them is about to strike
function fcEdges() {
  if (LEN <= 1.12 || (mode != "aim" && mode != "fire")) return;
  const N = [0, 0],
    hot = [0, 0],
    h = (K - TOP) / FC.z;
  for (const e of foes) {
    if (e.dead || e.k == "image") continue;
    const i = e.y < cam + TOP - e.r * 0.5 ? 0 : e.y > cam + TOP + h + e.r ? 1 : -1;
    if (i < 0) continue;
    N[i]++;
    if (e.n <= 1) hot[i] = 1;
  }
  for (const i of [0, 1]) {
    if (!N[i]) continue;
    const x = W - 34,
      y = i ? K - 6 : barH && barY < K / 2 ? barY + barH + 24 : TOP + 50, // below the boss panel
      s = i ? 1 : -1;
    box("#120a1ccc", x - 25, y - 14, 50, 28, 14);
    poly(hot[i] ? "#ff4a63" : "#ffd9a0", x - 17, y - 3.5 * s, x - 5, y - 3.5 * s, x - 11, y + 5.5 * s);
    txt(N[i], x + 9, y + 5.5, hot[i] ? "#ff9aa8" : "#fff", 15, "800");
  }
}
