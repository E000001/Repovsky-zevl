// ---------- postoj a chůze: chodidlo se postaví na zem a kyčel s kolenem se k němu dopočítají ----------
// Jedna póza je 24 čísel: [kyčel L,P, koleno L,P | kotník L,P, odtažení nohy L,P | rameno L,P, loket L,P |
// odtažení paže L,P, vtočení paže L,P | otočení trupu, předklon, otočení hlavy, sklon hlavy | výška, posun do strany, sklon pánve, barva 5]
const POZ = 24;
let poT = 0; // čas pro dýchání a přenášení váhy
const mez = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x),
  hla = x => ((x = mez(x)), x * x * (3 - 2 * x));
// délka dvojkroku a podíl opory podle rozsahu chůze a běhu
const dvojkrok = (am, be) => (am < 0.45 ? Math.max(0.15, am * 1.11) : 0.5 + 1.8 * (am - 0.45)) + 1.4 * be,
  opora = be => 0.62 - 0.3 * hla(be * 1.6);
// jak se drží paže, když se stojí: [rameno L,P, loket L,P, odtažení L,P, vtočení L,P]
const PAZE = [
  [0.03, -0.03, 0.22, 0.28, 0.05, 0.06, 0.45, 0.4], // volně podél těla
  [0.2, 0.2, 0.62, 0.66, 0.04, 0.04, 0.95, 0.95], // ruce spojené vpředu
  [-0.02, -0.3, 0.24, 1.25, 0.05, 0.62, 0.4, 0.75], // ruka v bok
  [-0.42, -0.42, 0.75, 0.75, 0.12, 0.12, 1.5, 1.5], // ruce za zády
  [0.3, 0.22, 1.42, 1.5, 0.05, 0.05, 1.28, 1.35], // založené
];
const _p = new Float32Array(POZ),
  _x = [0, 0],
  _y = [0, 0],
  _w = [0, 0];
// kl: klouby typu; f fáze, a stav, r běh + hlava, d dech, s osobní číslo
function poza(o, kl, f, a, r, d, s) {
  const hq = Math.floor(r / 2),
    be = r - 2 * hq,
    hy = hq > 0 ? hq / 50 - 1.5 : 0,
    se = a < 0 ? Math.min(1, -a) : 0,
    ruce = a > 1.5 && a < 2.5 ? 1 : a > 6.5 ? 1 : 0,
    mav = a >= 2.5 && a < 4.5 ? 1 : 0,
    vzd = a > 4.5 ? (a > 5.5 ? 2 : 1) : 0, // 1 výskok, 2 let
    am = mav ? a - 3 : a > 1.5 ? 0 : Math.max(0, a),
    g = hla(am / 0.45), // 0 stojí, 1 jde
    st = (1 - g) * (1 - se),
    [ax, ay, kx, ky, , hh] = kl,
    l1 = Math.hypot(kx, hh - ky),
    l2 = Math.hypot(ax - kx, ky - ay),
    t1 = Math.atan2(kx, hh - ky),
    t2 = Math.atan2(ax - kx, ky - ay),
    m = hh / 0.95, // měřítko postavy
    Lk = dvojkrok(am, be) * m * (am < 0.02 ? 0 : 1),
    op = opora(be),
    u0 = f / (2 * Math.PI) - 0.25,
    U = [u0 - Math.floor(u0), u0 + 0.5 - Math.floor(u0 + 0.5)],
    bh = hla(be * 1.6),
    // přenášení váhy: chvíli na jedné, chvíli na druhé noze
    va = st * mez(Math.sin(poT * (0.32 + 0.05 * Math.sin(s * 3.1)) + s * 2.4) * 2.6, -1, 1),
    c0 = Math.cos(2 * Math.PI * U[0]),
    stoj = 2 * Math.PI * (U[0] - op / 2);
  // chodidla
  const D = op * Lk,
    xs = D * (0.47 - 0.05 * be),
    W0 = 0.33 * g * (1 - 0.75 * bh) * Math.min(1, am * 1.1),
    Wt = g * (0.35 + 0.55 * Math.min(1, am) + 0.12 * bh);
  for (let i = 0; i < 2; i++) {
    const u = U[i];
    let x,
      w,
      y = 0;
    if (u < op) {
      const p = u / op;
      x = xs - Lk * u;
      w = W0 * (1 - hla(p / 0.17)) - Wt * hla((p - 0.5) / 0.62) * 1.12;
    } else {
      const q = (u - op) / (1 - op),
        q2 = q * q,
        q3 = q2 * q,
        t = -Lk * (1 - op);
      x = (xs - D) * (2 * q3 - 3 * q2 + 1) + t * 0.8 * (q3 - 2 * q2 + q) + xs * (3 * q2 - 2 * q3) + t * 0.5 * (q3 - q2);
      w =
        -Wt * hla(0.5 / 0.62) * 1.12 * (1 - hla(q / 0.62)) +
        W0 * hla((q - 0.45) / 0.55) -
        bh * be * 1.1 * Math.sin(Math.PI * Math.pow(q, 0.7)) * (1 - q);
      y =
        g *
        m *
        ((0.03 + 0.03 * am) * Math.sin(Math.PI * q) * (1 - bh * 0.5) +
          (0.1 * bh + 0.27 * be) * Math.sin(Math.PI * Math.pow(q, 0.72)));
    }
    // stoj: chodidla nejsou vedle sebe jako u figuríny
    x += st * m * (i ? -1 : 1) * 0.055 * Math.sin(s * 1.7 + 0.9);
    // sezení: chodidla vpředu na zemi pod lavicí
    x += se * m * (0.4 + (i ? 0.07 : -0.05) * Math.sin(s * 2.3));
    y += se * 0.42;
    const px = w > 0 ? ax - 0.055 * m : ax + 0.125 * m,
      c = Math.cos(w),
      q = Math.sin(w),
      e = ax - px;
    _x[i] = x + px + c * e - q * ay;
    _y[i] = y + q * e + c * ay;
    _w[i] = w;
  }
  // pánev: co nejvýš, ale tak, aby na zem dosáhla noha v opoře
  const Lm = (l1 + l2) * 0.998,
    sk = va * 0.055 - g * am * 0.05 * (1 - 0.3 * be) * Math.cos(stoj);
  let hip = hh - m * (0.008 + 0.012 * g + 0.055 * bh) + g * m * (0.012 * (1 - bh) - 0.04 * be) * Math.cos(2 * stoj);
  if (!se && !vzd) {
    let v = Math.exp(-(hip - hh) / 0.01);
    for (let i = 0; i < 2; i++) {
      const u = U[i],
        q = (u - op) / (1 - op),
        vul = u < op ? 0 : 1.2 * Math.min(q, 1 - q);
      v += Math.exp(-(_y[i] + Math.sqrt(Math.max(0.01, Lm * Lm - _x[i] * _x[i])) + vul - (i ? 1 : -1) * sk * kl.hz - hh) / 0.01);
    }
    hip = hh - 0.01 * Math.log(v);
  }
  const dz = m * (va * 0.045 - g * 0.024 * Math.cos(stoj) * (1 - 0.6 * be));
  for (let i = 0; i < 2; i++) {
    const z = i ? 1 : -1,
      y = hip + z * sk * kl.hz,
      e = Math.min(Lm, Math.max(0.2, Math.hypot(_x[i], y - _y[i]))),
      b = Math.atan2(_x[i], y - _y[i]),
      A = Math.acos(mez((l1 * l1 + e * e - l2 * l2) / (2 * l1 * e), -1, 1)),
      B = Math.acos(mez((l2 * l2 + e * e - l1 * l1) / (2 * l2 * e), -1, 1)),
      H = b + A - t1,
      K = H - (b - B - t2);
    o[i] = H;
    o[2 + i] = K;
    o[4 + i] = _w[i] - (H - K);
    // stopa: při chůzi blízko osy, ve stoji na šířku boků
    const cil = z * m * (g * (0.055 - 0.02 * be) + (1 - g) * (0.105 + 0.02 * Math.sin(s * 5.3)) + se * 0.03);
    o[6 + i] = Math.atan2(cil - dz - z * kl.hz, y) - sk;
  }
  // paže: protipohyb k noze na stejné straně, loket se zpožďuje
  const rz = Math.min(1, am) * (0.36 - 0.02 * bh) + 0.3 * be;
  let k0 = 0,
    P = PAZE[0],
    Q = P;
  if (st > 0.01) {
    const t = poT / 13 + s * 0.37,
      j = Math.floor(t),
      vyb = q => (s < 0 ? [0, 1, 0, 2][q & 3] : [0, 1, 0, 2, 3, 0, 4, 0][(((q * 5 + Math.floor(s * 7.3)) % 8) + 8) % 8]);
    P = PAZE[vyb(j - 1)];
    Q = PAZE[vyb(j)];
    k0 = hla((t - j) * 11);
  }
  const di = 0.012 * d;
  for (let i = 0; i < 2; i++) {
    const c = i ? -c0 : c0,
      l = Math.cos(2 * Math.PI * U[i] - 0.5),
      z = j => P[j + i] + (Q[j + i] - P[j + i]) * k0;
    o[8 + i] = st * (z(0) + di) + g * (-rz * c + 0.02 - 0.1 * be) + se * (0.27 + 0.06 * i);
    o[10 + i] = st * z(2) + g * (0.06 + 0.1 * am + 0.12 * bh + 0.85 * bh * (0.4 + 0.6 * be) - (0.16 + 0.12 * be) * l) + se * 0.5;
    o[12 + i] = st * (z(4) + di * 0.5) + g * (0.055 + 0.1 * be) + se * 0.06;
    o[14 + i] = st * z(6) + g * (0.16 + 0.16 * bh) + se * 0.35;
  }
  if (ruce)
    for (let i = 0; i < 2; i++) ((o[8 + i] = 2.65 - 0.08 * i), (o[10 + i] = 0.35), (o[12 + i] = -0.02), (o[14 + i] = 0.2));
  if (mav) {
    o[8] = 2.35;
    o[10] = 0.75 + 0.2 * Math.sin(poT * 7 + s);
    o[12] = -0.38 - 0.2 * Math.sin(poT * 7 + s + 0.6);
    o[14] = -0.5;
  }
  if (vzd) {
    const v = vzd == 2,
      k = v ? 0.06 * Math.sin(poT * 1.3) : 0;
    [o[0], o[1], o[2], o[3], o[4], o[5]] = v
      ? [0.12 + k, -0.12 - k, 0.35 + k, 0.2 - k, -0.6, -0.65]
      : [0.95, 0.05, 1.25, 0.75, -0.35, -0.6];
    if (!ruce) {
      const q = v ? [0.15, 0.05, 0.4, 0.45, 0.42 + k, 0.42 + k, 0.3, 0.3] : [-0.45, 0.75, 0.75, 0.95, 0.3, 0.3, 0.2, 0.2];
      for (let i = 0; i < 8; i++) o[8 + i] = q[i];
    }
    o[6] = o[7] = 0;
    hip = hh;
  }
  // trup jde proti pánvi, hlava zůstává klidná
  const tr = g * am * (0.09 + 0.05 * be) * c0,
    pr =
      -g * (0.035 * am + 0.13 * be) +
      0.014 * st * Math.sin(poT * 0.7 + s) +
      0.006 * d +
      se * (0.1 + 0.05 * Math.sin(s * 4.1)) -
      g * 0.02 * Math.cos(2 * stoj);
  o[16] = tr + st * 0.05 * Math.sin(poT * 0.23 + s * 1.9);
  o[17] = pr;
  o[18] = hy - o[16] + st * (0.3 * Math.sin(poT * 0.41 + s) * Math.sin(poT * 0.173 + s * 2)) * Math.max(0, 1 - Math.abs(hy) * 4);
  o[19] = -pr * 0.75 - 0.03 + 0.04 * st * Math.sin(poT * 0.31 + s * 1.3);
  o[20] = vzd ? 0 : hip - hh;
  o[21] = vzd ? 0 : dz;
  o[22] = vzd ? 0 : sk;
}
// zápis pózy i-té postavy; při změně stavu (sedne si, zamává, skočí) se přejde plynule
function pozaDej(m, i, f, a, r, d, s) {
  const A = m.poz.array,
    o = i * POZ,
    q = (m.poS[i] ??= { t: -9, k: null, z: new Float32Array(POZ) }),
    k = a < -0.5 ? 1 : a > 4.5 ? (a > 5.5 ? 2 : 3) : a > 2.5 ? 4 : a > 1.5 ? 5 : 0;
  poza(_p, m.kl, f, a, r, d, s);
  if (q.k !== k) {
    if (q.k !== null) {
      q.z.set(A.subarray(o, o + POZ));
      q.t = poT;
      q.T = k == 3 || q.k == 3 ? 0.12 : 0.3;
    }
    q.k = k;
  }
  const w = hla((poT - q.t) / (q.T || 0.3));
  if (w < 1 && poT >= q.t) for (let j = 0; j < 23; j++) _p[j] = q.z[j] + (_p[j] - q.z[j]) * w;
  for (let j = 0; j < 23; j++) A[o + j] = _p[j];
  m.poz.needsUpdate = true;
}
