// ---------- pomačkaná karoserie po nárazu ----------
// Prohlubně se počítají v shaderu auta: q.promacky = [x, z, dx, dz, …] v souřadnicích auta, (dx, dz) je směr a hloubka v metrech.
// Síť vozu se nemění, kola a skla spodku zůstávají na místě. Opraví to R (navrat) nebo nové auto v provozu.
const PROMACEK = 6;
function promackniAuto(q, x, z, r, px, pz, nx, nz, s) {
  if (s < 3.5 || !q.lodH) return;
  ozivit(q);
  const U = q.material.de?.value;
  if (!U) return;
  const [c, n] = vpred(r),
    kam = (a, b) => [a * c + b * n, b * c - a * n],
    [a, b] = kam(px - x, pz - z),
    [e, f] = kam(nx, nz),
    L = (q.userData.l || 4.5) / 2,
    X = meze(a, -L, L),
    Z = meze(b, -0.9, 0.9),
    // bok je měkčí než čelo, ale nesmí se propadnout až ke kolům
    mx = 0.24 + 0.26 * e * e,
    h = Math.min(mx, (s - 2) * 0.036);
  let k = 0;
  for (let i = 0; i < PROMACEK; i++) {
    const v = U[i],
      m = Math.hypot(v.z, v.w);
    // rána do stejného místa prohlubeň prohloubí
    if (m && Math.hypot(v.x - X, v.y - Z) < 0.75) {
      const g = Math.min(mx, m + h * 0.6);
      v.z = (v.z + e * h) * 1;
      v.w = (v.w + f * h) * 1;
      const l = Math.hypot(v.z, v.w) || 1;
      v.z *= g / l;
      v.w *= g / l;
      k = -1;
      break;
    }
    if (m < Math.hypot(U[k].z, U[k].w)) k = i;
  }
  if (k >= 0) U[k].set(X, Z, e * h, f * h);
  q.rozbite = Math.min(1, (q.rozbite || 0) + s * 0.022);
  q.dn_ = (q.dn_ || 0) + 1;
}
function opravAuto(q) {
  if (!q?.rozbite) return;
  for (const v of q.material.de?.value || []) v.set(0, 0, 0, 0);
  q.rozbite = 0;
  q.dn_ = (q.dn_ || 0) + 1;
}
// po síti: celá čísla v centimetrech, prázdné pole je celé auto
const promackyVen = q => (q?.rozbite ? q.material.de.value.flatMap(v => [v.x, v.y, v.z, v.w].map(a => Math.round(a * 100))) : []);
function promackyDo(q, p) {
  const U = q.material.de?.value;
  if (!U) return;
  const ok = Array.isArray(p) && p.length == PROMACEK * 4 && p.every(Number.isFinite);
  U.forEach((v, i) => (ok ? v.set(...[7, 1, 0.5, 0.5].map((m, j) => meze(p[i * 4 + j] / 100, -m, m))) : v.set(0, 0, 0, 0)));
}
// z hodně rozbitého předku se kouří
function kourMotoru(dt, c, n, L) {
  const h = hra,
    q = h.au;
  if (!(q.rozbite > 0.6) || !q.material.de.value.some(v => v.x > 1 && Math.hypot(v.z, v.w) > 0.2)) return;
  h.km = (h.km || 0) - dt * (kvL ? 1 : 0.5);
  if (h.km > 0) return;
  h.km = 0.16;
  const a = L * 0.36;
  prasi(h.x + c * a, h.z + n * a, h.vx * 0.55, h.vz * 0.55, PRACH_S, 0.35, 0.75);
}
