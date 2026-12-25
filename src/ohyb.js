// ---------- lampa se při nárazu auta ohne, zhasne a mimo dohled se zase narovná; keře se projedou ----------
// LAMPY plní mobiliar(): poloha paty, úsek vrcholů ve společné síti (m), hlavice (inst, ii) a světlo (L z lamL)
const LAMPY = [],
  LAM_K = 0.7, // odkud výš se sloup ohýbá a na jaké délce
  LAM_D = 0.9,
  LAM_MAX = 1.2,
  lamMoje = [];
// bod sloupu ve výšce h, kolik je od osy ve směru ohybu (a); vrátí [vodorovně, výška]
function lamOhyb(h, a, u) {
  if (h <= LAM_K || u < 1e-3) return [a, h];
  const s = h - LAM_K,
    f = u * Math.min(1, s / LAM_D),
    r = LAM_D / u,
    z = Math.max(0, s - LAM_D);
  return [r * (1 - Math.cos(f)) + z * Math.sin(f) + a * Math.cos(f), LAM_K + r * Math.sin(f) + z * Math.cos(f) - a * Math.sin(f)];
}
const lamV_ = new THREE.Vector3(),
  lamQ = new THREE.Quaternion(),
  lamR = new THREE.Quaternion(),
  lamS_ = new THREE.Vector3(),
  lamM_ = new THREE.Matrix4(),
  lamO = new THREE.Vector3();
function lamKresli(q) {
  const P = q.m.geometry.attributes.position,
    A = P.array,
    [c, n] = [Math.cos(q.s), Math.sin(q.s)],
    od = q.a * 3;
  q.puv ??= A.slice(od, q.b * 3);
  const bod = (x, y, z) => {
    const dx = x - q.x,
      dz = z - q.z,
      a = dx * c + dz * n,
      b = dz * c - dx * n,
      [w, h] = lamOhyb(y - q.y, a, q.u);
    return [q.x + w * c - b * n, q.y + h, q.z + w * n + b * c];
  };
  for (let i = 0; i < q.puv.length; i += 3) {
    const v = bod(q.puv[i], q.puv[i + 1], q.puv[i + 2]);
    A[od + i] = v[0];
    A[od + i + 1] = v[1];
    A[od + i + 2] = v[2];
  }
  // do karty jde jen úsek ohýbané lampy; víc lamp naráz se sloučí
  const R = P.updateRange,
    e = R.count < 0 || !P.lamN ? [od, q.b * 3] : [Math.min(R.offset, od), Math.max(R.offset + R.count, q.b * 3)];
  R.offset = e[0];
  R.count = e[1] - e[0];
  P.lamN = 1;
  P.onUploadCallback = () => {
    P.lamN = 0;
  };
  P.needsUpdate = true;
  const v = bod(q.hl.x, q.hl.y, q.hl.z);
  lamQ.setFromAxisAngle(lamO.set(0, 1, 0), q.uh);
  lamQ.premultiply(lamR.setFromAxisAngle(lamO.set(n, 0, -c), q.u));
  // rozbitá hlavice nesvítí, sklo zmizí
  q.inst.setMatrixAt(q.ii, lamM_.compose(lamV_.set(...v), lamQ, lamS_.setScalar(q.L[2] ? 1e-4 : 1)));
  q.inst.instanceMatrix.needsUpdate = true;
}
function lamCil(q, u, s) {
  q.cil = Math.min(LAM_MAX, u);
  // další náraz z jiné strany sloup natočí
  q.s = s;
  q.v ??= 0;
  q.cas = 0;
  if (q.cil > 0.35 && !q.L[2]) {
    q.L[2] = 1;
    lamN = null; // přepočítá mapu světel
    zv('strepy', 6, q.x, q.z);
  }
}
// náraz auta: bod dotyku (px, pz), normála k autu (nx, nz) a síla v m/s
function lampaNaraz([nx, nz, px, pz], I) {
  if (I < 2) return;
  for (const [i, q] of LAMPY.entries()) {
    if (Math.abs(q.x - px) > 1.2 || Math.abs(q.z - pz) > 1.2 || (q.d && navrh)) continue;
    lamCil(q, (q.cil || 0) + 0.12 + (I - 2) * 0.1, Math.atan2(-nz, -nx));
    const k = lamMoje.findIndex(e => e[0] == i);
    if (k >= 0) lamMoje.splice(k, 1);
    lamMoje.push([i, Math.round(q.cil * 100), Math.round(q.s * 100)]);
    if (lamMoje.length > 4) lamMoje.shift();
    sitPole('l', lamMoje.slice());
    return;
  }
}
// ohnuté lampy spoluhráčů: [číslo, ohnutí, směr] v setinách, jen celá čísla v mezích
function lamPrijmi() {
  for (const h of sit.hraci.values()) {
    if (h.l === h.lV) continue;
    h.lV = h.l;
    if (!Array.isArray(h.l) || sit.skryti.has(h.id)) continue;
    for (const e of h.l.slice(0, 4)) {
      if (!Array.isArray(e) || e.length != 3 || !e.every(Number.isInteger) || !LAMPY[e[0]]) continue;
      if (e[1] < 0 || e[1] > LAM_MAX * 100 || Math.abs(e[2]) > 315) continue;
      const q = LAMPY[e[0]];
      if (e[1] / 100 > (q.cil || 0) + 0.005) lamCil(q, e[1] / 100, e[2] / 100);
    }
  }
}
function lamKrok(dt) {
  lamPrijmi();
  const X = hra.au ? hra.x : hra.px,
    Z = hra.au ? hra.z : hra.pz;
  for (const [i, q] of LAMPY.entries()) {
    if (!q.cil) continue;
    q.cas += dt;
    const o = q.cil - (q.u || 0);
    if (Math.abs(o) > 0.002 || Math.abs(q.v) > 0.01) {
      // pružina: sloup se prudce ohne a krátce se dokýve
      q.v += (o * 190 - q.v * 13) * Math.min(dt, 0.03);
      q.u = Math.max(0, (q.u || 0) + q.v * Math.min(dt, 0.03));
      lamKresli(q);
    } else if (q.cas > 60 && k2(X, Z, q.x, q.z) > 110 && [...sit.hraci.values()].every(h => k2(h.x, h.z, q.x, q.z) > 110)) {
      q.cil = q.u = q.v = 0;
      q.L[2] = 0;
      lamN = null;
      lamKresli(q);
      const k = lamMoje.findIndex(e => e[0] == i);
      if (k >= 0) {
        lamMoje.splice(k, 1);
        sitPole('l', lamMoje.slice());
      }
    }
  }
}

// ---- keře: auto je projede, jen trochu zpomalí, zašustí a odletí listí
let kerG = null,
  kerT = 0,
  kerB;
function kereAuto(h, L, dt) {
  if (!kerG) {
    kerG = new Map();
    kerB = [barva('#5d7a3a'), barva('#7d9450'), barva('#46602c')];
    for (const q of D.kere) {
      const k = plotKlic(q[0], q[1]);
      kerG.has(k) ? kerG.get(k).push(q) : kerG.set(k, [q]);
    }
  }
  kerT -= dt;
  const v = Math.hypot(h.vx, h.vz);
  if (v < 1 || (h.sk && h.sk.y - h.sk.g > 1)) return;
  const [c, n] = vpred(h.r);
  for (let i = -2; i < 3; i++)
    for (let j = -2; j < 3; j++)
      for (const q of kerG.get(plotKlic(h.x + i * 4, h.z + j * 4)) || []) {
        const x = q[0] - h.x,
          z = q[1] - h.z;
        if (Math.abs(x * c + z * n) > L / 2 + 0.4 || Math.abs(x * n - z * c) > 1.3) continue;
        const k = Math.exp(-(v > 5 ? 0.55 : 0.2) * dt);
        h.vx *= k;
        h.vz *= k;
        h.ker = (h.ker || 0) + 1;
        if (kerT > 0) return;
        kerT = 0.07;
        zv('kere', Math.min(10, 2 + v * 0.6), q[0], q[1]);
        if (!prach) prachInit();
        for (let e = 0; e < 2; e++)
          prasi(q[0], q[1], h.vx * 0.35, h.vz * 0.35, kerB[(Math.random() * 3) | 0], 0.75, 0.3 + Math.random() * 0.7);
        return;
      }
}

// ---- plot a auto: přesný dotyk obdélníku auta s úsečkami plotů, žádný okraj navíc
const PLOT_P = [];
// vrátí null, nebo do P uloží dotyky [nx, nz, px, pz] (kam auto vytlačit a kde se dotýká)
function plotAuta(x, z, r, l, P) {
  const [c, n] = vpred(r),
    A = l / 2,
    B = 0.92;
  let je = false;
  PLOT_P.length = 0;
  const m = Math.ceil(l / 3.5);
  for (let i = 0; i <= m; i++)
    for (const b of [-B, B]) {
      const a = (i / m) * l - A,
        k = plotKlic(x + c * a + n * b, z + n * a - c * b);
      if (PLOT_P.includes(k)) continue;
      PLOT_P.push(k);
      for (const [X0, Z0, X1, Z1, , jenN] of plotM.get(k) || []) {
        if (jenN && !navrh) continue;
        // do soustavy auta: a dopředu, b stranou
        const a0 = (X0 - x) * c + (Z0 - z) * n,
          b0 = (X0 - x) * n - (Z0 - z) * c,
          da = (X1 - x) * c + (Z1 - z) * n - a0,
          db = (X1 - x) * n - (Z1 - z) * c - b0;
        let s = 0,
          e = 1;
        for (const [p, d, w] of [
          [a0, da, A],
          [b0, db, B],
        ]) {
          if (Math.abs(d) < 1e-9) {
            if (Math.abs(p) > w) e = -1;
            continue;
          }
          const u = (-w - p) / d,
            v = (w - p) / d;
          s = Math.max(s, Math.min(u, v));
          e = Math.min(e, Math.max(u, v));
        }
        if (s > e) continue;
        if (!P) return true;
        je = true;
        // nejkratší cesta ven: kolmo na plot, nebo přes čelo či bok auta
        const t = (s + e) / 2,
          D_ = Math.hypot(da, db),
          V = [],
          osa = (u, v) => {
            const R = A * Math.abs(u) + B * Math.abs(v),
              p = a0 * u + b0 * v,
              q = p + da * u + db * v,
              lo = Math.min(p, q),
              hi = Math.max(p, q);
            V.push([R - lo, -u, -v], [hi + R, u, v]);
          };
        osa(1, 0);
        osa(0, 1);
        if (D_ > 0.3) osa(-db / D_, da / D_);
        const [, na, nb] = V.reduce((g, q) => (q[0] < g[0] ? q : g));
        P.push([na * c + nb * n, na * n - nb * c, X0 + (X1 - X0) * t, Z0 + (Z1 - Z0) * t]);
      }
    }
  return je;
}
