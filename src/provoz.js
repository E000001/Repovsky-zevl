// ---------- provoz (ilustrativní, ne měřený) ----------
const cesty = {};
let PREJ = 190,
  PREJV = 0,
  vlak,
  vlakT = -20,
  auta = [],
  lide = [],
  krouzky;
function trasa(a) {
  const p = [],
    d = [0];
  for (let i = 0; i < a.length; i += 3) p.push(new THREE.Vector3(a[i], a[i + 1], a[i + 2]));
  for (let i = 1; i < p.length; i++) d.push(d[i - 1] + Math.hypot(p[i].x - p[i - 1].x, p[i].z - p[i - 1].z));
  return { p, d, L: d[d.length - 1] };
}
function bod(t, s) {
  s = Math.max(0, Math.min(t.L, s));
  let a = 0,
    b = t.d.length - 1;
  while (b - a > 1) {
    const m = (a + b) >> 1;
    t.d[m] <= s ? (a = m) : (b = m);
  }
  const k = (s - t.d[a]) / (t.d[b] - t.d[a] || 1),
    p = t.p[a],
    q = t.p[b];
  return { x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k, z: p.z + (q.z - p.z) * k, r: Math.atan2(-(q.z - p.z), q.x - p.x) };
}
const blizko = (t, x, z) => {
  let m = 1e9,
    s = 0;
  for (let i = 0; i < t.L; i += 2) {
    const b = bod(t, i),
      d = (b.x - x) ** 2 + (b.z - z) ** 2;
    if (d < m) {
      m = d;
      s = i;
    }
  }
  return s;
};
