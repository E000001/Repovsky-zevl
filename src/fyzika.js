// ---------- fyzika auta: čisté funkce kroku dt bez three.js a bez světa (zkouší je tests/fyzika.cjs v Node) ----------
// Jednostopý model: přední a zadní náprava mají vlastní skluzový úhel, boční síla roste podle křivky
// D·sin(C·atan(B·α)) a zatížení náprav se přelévá s brzděním a plynem. Pod 4 m/s se přechází na čistou geometrii,
// protože skluzové úhly tam nejsou určité. Síly jsou na kilogram (m/s²), úhel r a točení w rostou doleva.
const TIHA = 9.81,
  AUTO_ = { m: 1250, lf: 1.2, lr: 1.35, h: 0.5, k2: 1.9, mx: 31, a: 5.4, P: 80, br: 11, st: 0.66, zp: 7 },
  KAMION_ = { m: 9000, lf: 3.1, lr: 3.3, h: 1.0, k2: 13, mx: 21, a: 2.4, P: 26, br: 6.4, st: 0.62, zp: 4 },
  TRAKTOR_ = { m: 4200, lf: 1.1, lr: 1.15, h: 0.9, k2: 2.2, mx: 11.5, a: 2.8, P: 20, br: 6, st: 0.75, zp: 4 },
  // povrchy: přilnavost, valivý odpor a jeho růst s rychlostí
  ASFALT = { mu: 1.15, val: 0.12, vr: 0, drift: 0 },
  TRAVA = { mu: 0.5, val: 1.3, vr: 0.32, drift: 0 },
  PLAC = { mu: 0.9, val: 0.12, vr: 0, drift: 1 },
  RADIT = [0, 8.5, 15, 22, 29, 45];
const meze = (x, a, b) => (x < a ? a : x > b ? b : x),
  hladce = (a, b, x) => ((x = meze((x - a) / (b - a), 0, 1)), x * x * (3 - 2 * x)),
  pneu = (D, al) => -D * Math.sin(1.35 * Math.atan(9 * al));
// s: stav { x, z, r, vx, vz, w, st, … }, u: { g plyn 0..1, b brzda 0..1, ru ruční 0/1, z zatáčení −1..1 }, T povrch, skl: stoupání vpřed
function fyzKrok(s, u, dt, P, T, skl = 0) {
  s.r0 = s.r;
  let c = Math.cos(s.r),
    n = -Math.sin(s.r),
    vf = s.vx * c + s.vz * n,
    vl = s.vx * n - s.vz * c,
    w = s.w || 0;
  const v = Math.hypot(vf, vl),
    R = P.lf + P.lr,
    be = v > 2.5 ? Math.atan2(vl, Math.abs(vf)) : 0,
    sm = vf > 3 ? meze((Math.abs(be) - 0.1) / 0.15, 0, 1) : 0;
  // pedály nejsou vypínače
  s.gl = (s.gl || 0) + meze(u.g - (s.gl || 0), -9 * dt, 4.5 * dt);
  s.bl = (s.bl || 0) + meze(u.b - (s.bl || 0), -12 * dt, 7 * dt);
  // volant: klávesa se dotáčí postupně, malá výchylka páčky je jemná; s ruční brzdou a ve smyku je řízení plné a hned
  const ostre = Math.max(sm, u.ru && vf > 4 ? 1 : 0),
    zc = u.z * (Math.abs(u.z) + (1 - Math.abs(u.z)) * 0.55),
    zr = (Math.abs(zc) < Math.abs(s.zl || 0) || zc * (s.zl || 0) < 0 ? 7 : 3.4) + ostre * 14;
  s.zl = (s.zl || 0) + meze(zc - (s.zl || 0), -zr * dt, zr * dt);
  // dorazy se s rychlostí zužují, ve smyku se kola sama stáčejí po směru jízdy
  let mez = Math.min(P.st, Math.atan((R * T.mu * TIHA * 0.66) / (v * v + 0.1)) + 0.055);
  mez += (Math.min(P.st, Math.atan((R * T.mu * TIHA * 0.85) / (v * v + 0.1)) + 0.09) - mez) * ostre;
  mez += (P.st - mez) * sm;
  const cil = meze(s.zl * mez + sm * meze(be * 0.8, -0.5, 0.5), -P.st, P.st),
    zpet = Math.abs(cil) < Math.abs(s.st) || cil * s.st < 0;
  s.st = meze(s.st + (cil - s.st) * (1 - Math.exp(-dt * (zpet ? 16 : 12))), -P.st, P.st);
  // podélně
  let hn = 0,
    bz = 0;
  s.cz = u.b && vf < 0.5 ? (s.cz || 0) + dt : 0;
  s.rt = Math.max(0, (s.rt || 0) - dt);
  if (u.g) {
    if (vf < -0.3) bz = 9;
    else {
      const vm = P.mx * (0.12 + 0.88 * u.g);
      hn = Math.min(P.a, P.P / Math.max(v, 3)) * s.gl * meze((vm - vf) * 0.7, 0, 1) * (s.rt > 0 ? 0.25 : 1);
    }
  }
  if (u.b) {
    if (vf > 0.4) bz = Math.max(bz, P.br * Math.max(0.3, s.bl));
    else if (s.cz > 0.3) hn -= vf > -P.zp * u.b ? 3.6 : 0;
    else bz = Math.max(bz, 8);
  }
  const ru = u.ru && v > 0.2 ? 1 : 0;
  let odp = (T.val + T.vr * v) * (u.b ? 0.35 : 1) + 0.0024 * v * v + (u.g || u.b ? 0 : 0.75 + 0.045 * v);
  if (vf > P.mx) odp += (vf - P.mx) * 2;
  // zatížení náprav: brzdění přitíží příď, plyn záď
  const px = meze(((s.ax || 0) * P.h) / R, -2.4, 2.4),
    Nf = (TIHA * P.lr) / R - px,
    Nr = (TIHA * P.lf) / R + px;
  let Df = T.mu * Nf,
    Dr = T.mu * Nr * 1.06;
  const bf = Math.min(bz * 0.64, Df * 0.98),
    br = Math.min(bz * 0.36 + ru * 4.6, Dr * 0.98);
  // přilnavost zádě: ruční ji utrhne, plyn ve smyku ji drží dole, jinak se rychle vrátí
  const azl = vl - w * P.lr,
    ar = Math.atan2(azl, Math.max(Math.abs(vf), 0.6));
  s.rg ??= 1;
  const drzi = u.g > 0.3 && Math.abs(ar) > 0.13 && v > 4.5 && s.rg < 0.9;
  if (ru && v > 3) s.rg += (0.34 - s.rg) * (1 - Math.exp(-dt * 14));
  else {
    const k = drzi ? (T.drift ? 0.52 : 0.6) : T.drift ? 0.86 : 1;
    s.rg += meze(k - s.rg, -2 * dt, (drzi ? 0.5 : 2.4) * dt);
  }
  Df *= Math.sqrt(1 - meze(bf / Df, 0, 0.86) ** 2);
  Dr *= Math.sqrt(1 - meze((Math.abs(hn) * 0.55 + (ru ? 0 : br)) / Dr, 0, 0.75) ** 2) * s.rg;
  const zn = vf < 0 ? -1 : 1,
    afl = vl + w * P.lf - Math.tan(s.st) * vf,
    af = Math.atan2(vl + w * P.lf, Math.max(Math.abs(vf), 0.6)) - s.st * zn,
    // síla nesmí za krok otočit směr skluzu, jinak by se model rozkmital
    strop = (x, F, l) => {
      const m = Math.abs(x) / (dt * (1 + (l * l) / P.k2));
      return meze(F, -m, m);
    },
    Fa = strop(afl, pneu(Df, af), P.lf),
    Fz = strop(azl, pneu(Dr, ar), P.lr),
    Fb = Fa * Math.cos(s.st) + Fz,
    tah = hn - TIHA * skl * (v > 0.3 || hn ? 0.6 : 0) - Fa * Math.sin(s.st) * 0.6;
  let vf1 = vf + tah * dt;
  vf1 -= Math.sign(vf1) * Math.min(Math.abs(vf1), (bf + br + odp) * dt);
  const a = (vf1 - vf) / dt;
  s.ax = (s.ax || 0) + (a - (s.ax || 0)) * (1 - Math.exp(-dt * 9));
  s.vx += (c * a + n * Fb) * dt;
  s.vz += (n * a - c * Fb) * dt;
  w += ((P.lf * Fa * Math.cos(s.st) - P.lr * Fz) / P.k2) * dt;
  w *= Math.exp(-dt * (0.35 + 1.1 * sm));
  // hodinám brání: přes 45 stupňů se auto rovná zpátky
  if (vf > 0 && v > 4 && Math.abs(be) > 0.75) w += Math.sign(be) * (Math.abs(be) - 0.75) * 16 * dt;
  s.w = meze(w, -2.6, 2.6);
  s.r += s.w * dt;
  // malá rychlost: kola se valí bez skluzu
  const k = (1 - hladce(1.2, 4.5, v)) * (1 - Math.exp(-dt * 22));
  if (k > 0) {
    c = Math.cos(s.r);
    n = -Math.sin(s.r);
    vf = s.vx * c + s.vz * n;
    vl = s.vx * n - s.vz * c;
    const wk = (vf * Math.tan(s.st)) / R;
    vl += (wk * P.lr - vl) * k;
    s.w += (wk - s.w) * k;
    s.vx = c * vf + n * vl;
    s.vz = n * vf - c * vl;
    if (v < 0.12 && !u.g && !(u.b && s.cz > 0.3)) s.vx = s.vz = s.w = 0;
  }
  // otáčky a řazení
  const va = Math.abs(vf);
  if (vf < -0.5) s.rz = -1;
  else {
    if (!(s.rz > 0)) s.rz = 1;
    if (va > RADIT[s.rz] * 0.97 && s.rz < 5) {
      s.rz++;
      s.rt = 0.16;
    } else if (s.rz > 1 && va < RADIT[s.rz - 1] * 0.8) s.rz--;
  }
  const oc = s.rz < 0 ? va / 9 : va / RADIT[s.rz],
    ot = meze(Math.max(oc, u.g ? 0.28 * s.gl : 0.14) + (ru && u.g ? 0.15 : 0), 0.1, 1);
  s.ot = (s.ot || 0) + (ot - (s.ot || 0)) * (1 - Math.exp(-dt * 10));
  s.bok = va > 1 || v > 3 ? azl : 0;
  s.smy = meze(
    Math.max(
      (Math.abs(azl) - 1.4) / 5,
      v > 4 ? (Math.abs(af) - 0.24) * 2 : 0,
      ru && v > 4 ? 0.45 : 0,
      bz > 8 && v > 9 ? 0.25 : 0,
    ),
    0,
    1,
  );
}
// náraz do pevné překážky: normála (nx, nz) míří k autu, (px, pz) je místo dotyku. Vrací ztracenou rychlost ve směru nárazu.
function odraz(s, P, nx, nz, px, pz, od = 0.22, tr = 0.12) {
  const rx = px - s.x,
    rz = pz - s.z,
    // točení doleva: rychlost bodu = v + w·(rz, −rx)
    vx = s.vx + s.w * rz,
    vz = s.vz - s.w * rx,
    vn = vx * nx + vz * nz;
  if (vn >= 0) return 0;
  const rn = nx * rz - nz * rx,
    j = (-(1 + (vn < -1.5 ? od : 0)) * vn) / (1 + (rn * rn) / P.k2),
    tx = -nz,
    tz = nx,
    vt = vx * tx + vz * tz,
    rt = tx * rz - tz * rx,
    jt = meze(-vt / (1 + (rt * rt) / P.k2), -tr * j, tr * j);
  s.vx += nx * j + tx * jt;
  s.vz += nz * j + tz * jt;
  s.w = meze(s.w + (rn * j + rt * jt) / P.k2, -2.6, 2.6);
  return j;
}
// posun o krok; auto se nikdy nedostane do překážky: sklouzne po ní, nebo zůstane, kde bylo
// volne(x, z, r) je zkouška místa, dotyk(x, z, r) vrací [nx, nz, px, pz]
function posun(s, dt, P, volne, dotyk) {
  let I = 0;
  const zk = (x, z, r) => {
    if (!volne(x, z, r)) return false;
    s.x = x;
    s.z = z;
    s.r = r;
    return true;
  };
  s.dot = 0;
  for (let i = 0; i < 4; i++) {
    const x = s.x + s.vx * dt,
      z = s.z + s.vz * dt;
    if (zk(x, z, s.r)) return I;
    const d = dotyk(x, z, s.r);
    if (!d) break;
    s.dot = 1;
    const j = odraz(s, P, ...d);
    if (j > I) s.nab = d;
    I = Math.max(I, j);
    for (const o of [0.03, 0.12, 0.3]) if (zk(s.x + s.vx * dt + d[0] * o, s.z + s.vz * dt + d[1] * o, s.r)) return I;
  }
  // natočení se nevešlo: zkusí se posun s původním úhlem, pak jen úhel, jinak auto stojí
  const r = s.r0 ?? s.r;
  s.w *= 0.3;
  if (zk(s.x + s.vx * dt, s.z + s.vz * dt, r)) return I;
  s.vx *= 0.6;
  s.vz *= 0.6;
  if (!volne(s.x, s.z, s.r)) s.r = r;
  return I;
}
// ráz dvou aut: a i b jsou { x, z, vx, vz, w }, normála míří od b k a
function razDvou(a, Pa, b, Pb, nx, nz, px, pz, od = 0.25) {
  const ax = px - a.x,
    az = pz - a.z,
    bx = px - b.x,
    bz = pz - b.z,
    vn = (a.vx + a.w * az - b.vx - b.w * bz) * nx + (a.vz - a.w * ax - b.vz + b.w * bx) * nz;
  if (vn >= 0) return 0;
  const ra = nx * az - nz * ax,
    rb = nx * bz - nz * bx,
    j = (-(1 + od) * vn) / ((1 + (ra * ra) / Pa.k2) / Pa.m + (1 + (rb * rb) / Pb.k2) / Pb.m);
  a.vx += (nx * j) / Pa.m;
  a.vz += (nz * j) / Pa.m;
  a.w = meze(a.w + (ra * j) / Pa.m / Pa.k2, -2.6, 2.6);
  b.vx -= (nx * j) / Pb.m;
  b.vz -= (nz * j) / Pb.m;
  b.w = meze(b.w - (rb * j) / Pb.m / Pb.k2, -2.6, 2.6);
  return j / Pa.m;
}
