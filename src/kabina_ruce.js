// ---------- ruce na volantu: hladká plocha kolem kostry prstů, dlaně a zápěstí, rukáv se záhyby ----------
// Soustava ruky: x od věnce k řidiči, y podél věnce nahoru, z ven od středu volantu; věnec je osa y s poloměrem RU_V.
// Počítá se jednou, obě ruce jsou zrcadlové. Vzdálenost od kostí se slévá hladkým minimem a plocha se vytáhne z mřížky.
const RU_V = 0.0168,
  RU_W = [0.083, -0.031, 0.029]; // zápěstí
let rukaS = null;
function rukaSit(krok) {
  const kaps = (a, b, r0, r1 = r0) => {
      const d = b.map((v, i) => v - a[i]),
        l = d[0] ** 2 + d[1] ** 2 + d[2] ** 2;
      return (x, y, z) => {
        x -= a[0];
        y -= a[1];
        z -= a[2];
        const t = meze((x * d[0] + y * d[1] + z * d[2]) / l, 0, 1);
        return Math.sqrt((x - d[0] * t) ** 2 + (y - d[1] * t) ** 2 + (z - d[2] * t) ** 2) - r0 - (r1 - r0) * t;
      };
    },
    kul = (a, r) => (x, y, z) => Math.sqrt((x - a[0]) ** 2 + (y - a[1]) ** 2 + (z - a[2]) ** 2) - r,
    sm = (a, b, k) => {
      const h = Math.max(0, k - Math.abs(a - b)) / k;
      return Math.min(a, b) - h * h * k * 0.25;
    },
    nehty = [],
    klouby = [],
    // kloub v rovině prstu: úhel od vnější strany věnce dopředu
    bod_ = (u, r, y) => [-Math.sin(u) * r, y, Math.cos(u) * r],
    prsty = [
      [0.0325, 0.0092, 0.97],
      [0.0115, 0.0097, 1],
      [-0.0095, 0.0091, 0.95],
      [-0.0285, 0.0079, 0.8],
    ].map(([y, r, s], i) => {
      const q = RU_V + r,
        A = bod_(-0.3, RU_V + 0.0195 - i * 0.0006, y),
        B = bod_(-0.3 + 1.32 * (0.9 + 0.1 * s), q + 0.0062, y + 0.0025),
        C = bod_(-0.3 + 2.28 * (0.9 + 0.1 * s), q + 0.0016, y + 0.0035),
        u = -0.3 + 2.28 * (0.9 + 0.1 * s) + 0.92 * s,
        E = bod_(u, q - 0.0006, y + 0.0035);
      klouby.push(A, B, C);
      nehty.push({
        p: bod_(u - 0.16, q + r * 0.8, y + 0.0035),
        n: bod_(u - 0.16, 1, 0),
        d: bod_(u - 0.16 + Math.PI / 2, 1, 0),
        r: r * 0.62,
      });
      const W = [RU_W[0], RU_W[1] + 0.017 - i * 0.0115, RU_W[2] + 0.002];
      return {
        f: [
          kaps(A, B, r * 1.1, r * 1.02),
          kaps(B, C, r * 1.01, r * 0.95),
          kaps(C, E, r * 0.95, r * 0.86),
          kul(B, r * 1.1),
          kul(C, r * 1.0),
        ],
        z: kaps(A, W, 0.0122 - i * 0.0006, 0.0155),
        k: kul(A, 0.0127 - i * 0.0006),
      };
    }),
    T = [
      [0.064, -0.006, 0.016],
      [0.0425, 0.027, 0.005],
      [0.0305, 0.056, -0.002],
      [0.0268, 0.0785, -0.0045],
    ],
    palec = [
      kaps(T[0], T[1], 0.0185, 0.0142),
      kaps(T[1], T[2], 0.0132, 0.0108),
      kaps(T[2], T[3], 0.0112, 0.0094),
      kul(T[2], 0.0116),
    ],
    dlan_ = [
      kaps([0.03, -0.006, 0.027], [0.066, -0.019, 0.026], 0.0165, 0.02),
      kaps([0.024, -0.026, 0.026], [0.072, -0.043, 0.024], 0.0125, 0.0165),
      kaps([0.046, 0.022, 0.012], [0.012, 0.033, 0.03], 0.0095, 0.009),
    ],
    D_ = [0.9, -0.36, 0.14],
    zap = [0.0095, -0.0095].map(o =>
      kaps(
        [RU_W[0] - 0.01, RU_W[1] + o, RU_W[2] - 0.002],
        [RU_W[0] + D_[0] * 0.012, RU_W[1] + o + D_[1] * 0.012, RU_W[2] + D_[2] * 0.012],
        0.018,
        0.018,
      ),
    );
  klouby.push(T[1], T[2]);
  nehty.push({
    p: [T[3][0] + 0.0083, T[3][1] - 0.0015, T[3][2] - 0.001],
    n: [0.985, 0.15, -0.1],
    d: [-0.15, 0.985, -0.1],
    r: 0.0064,
  });
  const f = (x, y, z) => {
    let ruka_ = 1e9,
      pr = 1e9;
    for (const q of prsty) {
      let a = 1e9;
      for (const g of q.f) a = sm(a, g(x, y, z), 0.004);
      pr = sm(pr, a, 0.0022);
      ruka_ = sm(ruka_, sm(q.z(x, y, z), q.k(x, y, z), 0.006), 0.009);
    }
    for (const g of dlan_) ruka_ = sm(ruka_, g(x, y, z), 0.012);
    for (const g of zap) ruka_ = sm(ruka_, g(x, y, z), 0.02);
    let t = 1e9;
    for (const g of palec) t = sm(t, g(x, y, z), 0.006);
    ruka_ = sm(ruka_, t, 0.011);
    return sm(ruka_, pr, 0.007);
  };
  // plocha z mřížky: v každé buňce, kterou prochází, jeden bod
  const O = [-0.046, -0.082, -0.042],
    H = [0.152, 0.1, 0.062],
    n = O.map((o, i) => Math.ceil((H[i] - o) / krok) + 1),
    G = new Float32Array(n[0] * n[1] * n[2]),
    id = (i, j, k) => (k * n[1] + j) * n[0] + i,
    V = new Int32Array(G.length).fill(-1),
    p = [],
    ix = [];
  // po kostkách 4×4×4: kde je plocha dál, než sahá kostka, stačí hodnota ze středu
  const bod = (i, j, k) => f(O[0] + i * krok, O[1] + j * krok, O[2] + k * krok);
  for (let K = 0; K < n[2]; K += 4)
    for (let J = 0; J < n[1]; J += 4)
      for (let I = 0; I < n[0]; I += 4) {
        const s = bod(I + 1.5, J + 1.5, K + 1.5),
          dal = Math.abs(s) > krok * 4;
        for (let k = K; k < Math.min(K + 4, n[2]); k++)
          for (let j = J; j < Math.min(J + 4, n[1]); j++)
            for (let i = I; i < Math.min(I + 4, n[0]); i++) G[id(i, j, k)] = dal ? s : bod(i, j, k);
      }
  for (let k = 0; k < n[2] - 1; k++)
    for (let j = 0; j < n[1] - 1; j++)
      for (let i = 0; i < n[0] - 1; i++) {
        let c = 0,
          s = [0, 0, 0];
        for (let e = 0; e < 8; e++) {
          const a = [e & 1, (e >> 1) & 1, e >> 2],
            g = G[id(i + a[0], j + a[1], k + a[2])];
          for (let d = 0; d < 3; d++) {
            if (a[d]) continue;
            const b = a.slice();
            b[d] = 1;
            const h = G[id(i + b[0], j + b[1], k + b[2])];
            if (g < 0 === h < 0) continue;
            const t = g / (g - h);
            for (let m = 0; m < 3; m++) s[m] += a[m] + (m == d ? t : 0);
            c++;
          }
        }
        if (!c) continue;
        V[id(i, j, k)] = p.length / 3;
        p.push(O[0] + (i + s[0] / c) * krok, O[1] + (j + s[1] / c) * krok, O[2] + (k + s[2] / c) * krok);
      }
  const kr = [1, n[0], n[0] * n[1]];
  for (let k = 1; k < n[2] - 1; k++)
    for (let j = 1; j < n[1] - 1; j++)
      for (let i = 1; i < n[0] - 1; i++) {
        const q = id(i, j, k);
        for (let d = 0; d < 3; d++) {
          const a = G[q] < 0;
          if (a === G[q + kr[d]] < 0) continue;
          const u = kr[(d + 1) % 3],
            w = kr[(d + 2) % 3],
            [A, B, C, E] = [V[q], V[q - u], V[q - u - w], V[q - w]];
          if (Math.min(A, B, C, E) < 0) continue;
          if (a) ix.push(A, B, C, A, C, E);
          else ix.push(A, C, B, A, E, C);
        }
      }
  // normály z gradientu, zastínění záhybů a zarudlé klouby
  const no = [],
    st = [],
    e = 0.0012;
  for (let i = 0; i < p.length; i += 3) {
    const [x, y, z] = [p[i], p[i + 1], p[i + 2]];
    let a = f(x + e, y, z) - f(x - e, y, z),
      b = f(x, y + e, z) - f(x, y - e, z),
      c = f(x, y, z + e) - f(x, y, z - e);
    const l = Math.hypot(a, b, c) || 1;
    a /= l;
    b /= l;
    c /= l;
    no.push(a, b, c);
    const ven = (d, v = Math.min(f(x + a * d, y + b * d, z + c * d), Math.hypot(x + a * d, z + c * d) - RU_V)) =>
        meze(v / d, 0, 1),
      kl_ = klouby.reduce((m, q) => Math.max(m, 1 - Math.hypot(x - q[0], y - q[1], z - q[2]) / 0.017), 0);
    st.push(0.5 + 0.5 * (0.5 * ven(0.005) + 0.5 * ven(0.014)), Math.max(0, kl_));
  }
  return { p, no, st, ix, nehty, D: D_ };
}
// s: -1 levá, 1 pravá; kůže a nehty
function kabRuka(s, mat, hrube) {
  const a = avatarMuj(),
    R = (rukaS = rukaS?.h === hrube ? rukaS : Object.assign(rukaSit(hrube ? 0.0046 : 0.0031), { h: hrube })),
    S = kabStavba(hrube ? 1 : 2),
    k = barva(a.p),
    z = -s;
  const G = new THREE.BufferGeometry(),
    P = R.p.map((v, i) => (i % 3 == 2 ? v * z : v)),
    N = R.no.map((v, i) => (i % 3 == 2 ? v * z : v)),
    c = [],
    lk = [];
  for (let i = 0; i < R.st.length; i += 2) {
    const o = R.st[i],
      r = R.st[i + 1] * 0.55;
    // stín v záhybech je teplý, klouby trochu červenější
    c.push(
      k.r * (0.45 + 0.55 * o) * (1 + 0.04 * r),
      k.g * (0.2 + 0.8 * o) * (1 - 0.15 * r),
      k.b * (0.16 + 0.84 * o) * (1 - 0.17 * r),
    );
    lk.push(...KP.plet);
  }
  const ix = R.ix.slice();
  if (z < 0) for (let i = 0; i < ix.length; i += 3) [ix[i + 1], ix[i + 2]] = [ix[i + 2], ix[i + 1]];
  // nehty: ploché destičky s lesklým povrchem
  const nh =
    '#' +
    k
      .clone()
      .lerp(new THREE.Color(1, 0.62, 0.56), 0.28)
      .getHexString(THREE.SRGBColorSpace);
  for (const q of R.nehty) {
    const zr = v => new THREE.Vector3(v[0], v[1], v[2] * z),
      n = zr(q.n).normalize(),
      d = zr(q.d);
    d.addScaledVector(n, -n.dot(d)).normalize();
    const M = new THREE.Matrix4().makeBasis(d, n, new THREE.Vector3().crossVectors(d, n)).setPosition(zr(q.p));
    S.g(nh, new THREE.SphereGeometry(1, 12, 8).scale(q.r * 1.15, 0.0012, q.r), [0.42, 5], M);
  }
  const Q = S.sit(),
    poc = P.length / 3,
    spoj = (x, k) => x.concat([...Q.attributes[k].array]);
  G.setAttribute('position', new THREE.Float32BufferAttribute(spoj(P, 'position'), 3));
  G.setAttribute('normal', new THREE.Float32BufferAttribute(spoj(N, 'normal'), 3));
  G.setAttribute('color', new THREE.Float32BufferAttribute(spoj(c, 'color'), 3));
  G.setAttribute('lk', new THREE.Float32BufferAttribute(spoj(lk, 'lk'), 2));
  G.setIndex(ix.concat([...Q.index.array].map(i => i + poc)));
  const m = new THREE.Mesh(G, mat);
  m.frustumCulled = false;
  m.strana = s;
  m.zap = new THREE.Vector3(RU_W[0], RU_W[1], RU_W[2] * z);
  return m;
}
// rukáv od zápěstí k lokti: x je osa; látka se u zápěstí řasí a manžeta má tloušťku
function kabRukav(s, mat, l, hrube) {
  const S = kabStavba(hrube ? 1 : 2),
    a = avatarMuj(),
    n = hrube ? 26 : 54,
    k = hrube ? 18 : 32,
    R = [],
    kruh = (x, r, f = 0) =>
      [...Array(k + 1).keys()].map(j => {
        const u = (j / k) * Math.PI * 2,
          t = x / l,
          zah =
            f *
            (0.0026 * Math.sin(x * 150 + Math.sin(u + s) * 2.1) * Math.exp(-x * 9) +
              0.002 * Math.sin(x * 62 - Math.cos(u * 2 + s) * 1.7) +
              0.0028 * Math.sin(u * 3 + x * 24) * t);
        return [x, Math.sin(u) * (r * 0.95 + zah), Math.cos(u) * (r + zah)];
      });
  // manžeta: lem dovnitř, hrana, okraj
  for (const [x, r] of [
    [0.03, 0.0285],
    [0.006, 0.0305],
    [0.001, 0.0325],
    [0.0, 0.0345],
    [0.002, 0.0362],
    [0.01, 0.037],
    [0.028, 0.0368],
    [0.031, 0.0352],
    [0.033, 0.0362],
  ])
    R.push(kruh(x, r));
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      x = 0.036 + (l - 0.036) * t;
    R.push(kruh(x, 0.0375 + 0.0145 * t ** 0.8, Math.min(1, i / 3)));
  }
  for (const [d, f] of [
    [0.02, 0.93],
    [0.038, 0.7],
    [0.048, 0.35],
    [0.05, 0.02],
  ])
    R.push(kruh(l + d, 0.052 * f));
  S.p(a.s, R, KP.latka);
  for (const x of [0.008, 0.0255]) S.p('#000000', [kruh(x - 0.0005, 0.03715), kruh(x + 0.0005, 0.03715)], KP.latka);
  // předloktí uvnitř rukávu, u zápěstí navazuje na dlaň
  S.h(
    a.p,
    [
      [-0.02, 0, 0, 0.012, 0.016],
      [0, 0, 0, 0.0165, 0.0235],
      [0.02, 0, 0, 0.021, 0.0272],
      [0.05, 0, 0, 0.026, 0.03],
    ],
    KP.plet,
    { nahoru: [0, 1, 0], k: hrube ? 12 : 24 },
  );
  const m = S.hotovo(mat);
  m.strana = s;
  return m;
}
