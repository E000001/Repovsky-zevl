// ---------- park a terasa u Radnice: poloha z leteckého snímku ČÚZK, tvary podle fotek; lidé z fotek ve hře nejsou ----------
// místní osy terasy: a podél průčelí (doprava při pohledu na dveře), b od domu ven
const TERA = (x, z) => [(x - PERG[0]) * -0.671 + (z - PERG[1]) * -0.741, (x - PERG[0]) * 0.741 + (z - PERG[1]) * -0.671],
  TERB = (a, b) => [PERG[0] - 0.671 * a + 0.741 * b, PERG[1] - 0.741 * a - 0.671 * b],
  RADV = TERB(0, -1.75); // před dveřmi do hospody
let terY = 0,
  terD = 0;
const SCHB = 3.15,
  SCHL = 1.75;
// podlaha terasy a schody: nahrazují sklon trávníku
function terasaY(x, z, t) {
  const [a, b] = TERA(x, z);
  if (a < -4.95 || a > 5 || b < -3.3 || b > SCHB + SCHL) return t;
  if (!terY) {
    terY = vyskaT(...TERB(0, -2.6)) + 0.06;
    terD = vyskaT(...TERB(-1.5, SCHB + SCHL + 0.2));
  }
  if (b < SCHB) return Math.max(t, terY);
  return a > -4.5 && a < 1.45 ? Math.max(t, terY + ((terD - terY) * (b - SCHB)) / SCHL) : t;
}
const PLOTP = [
    [75.6, -50.5],
    [74.3, -60],
    [74, -70],
    [74.6, -79],
    [76.8, -87],
    [80.6, -93.5],
    [83.5, -99],
  ],
  VEZ = [79.6, -57.4],
  HOUPX = 77.7,
  HOUPZ = [-75.4, -76.9, -78.4],
  PRUZ = [
    [86.6, -59.6, 0.5],
    [85, -61.8, 0.2],
  ],
  KLADA = [78.5, -84.2, 1.28],
  // kudy děti neběhají: x, z, poloměr
  PARKP = [
    [87.1, -53.2, 1.9],
    [79.6, -54.8, 1.2],
    [79.6, -57.4, 1.6],
    [79.6, -60, 1.3],
    [79.6, -62, 1.7],
    [88.3, -49.7, 1.6],
    [90.9, -49.4, 1.6],
    [83.2, -60.4, 1],
    ...PRUZ.map(q => [q[0], q[1], 0.8]),
  ],
  // kde si děti hrají
  HRAJ = [
    [82.2, -53.2],
    [83, -55],
    [87.1, -55.8],
    [89.4, -53],
    [84.9, -59.6],
    [82.6, -58.4],
    [80, -72],
    [79.8, -77],
  ];
const parkVolno = (x, z) => x > 78 && !PARKP.some(q => k2(x, z, q[0], q[1]) < q[2]);
let pruzG = [],
  kladaG,
  jezdci = [];
// stromy a plot patří do dat obce, ať o nich vědí překážky i kamera
function parkData() {
  const u = (x, z) => x > 64 && x < 78 && z > -100 && z < -47;
  // smrky za plotem, sekvoj na konci, dva tmavě červené stromy u cesty
  for (const q of D.stromy) if (u(q[0], q[1])) q[5] = 1;
  for (let i = 0; i < 12; i++) {
    const z = -52.5 - i * 3.2 + ((i * 7) % 5) * 0.25,
      x = 71.3 + ((i * 5) % 7) * 0.28;
    if (!D.stromy.some(q => k2(x, z, q[0], q[1]) < 2)) D.stromy.push([x, z, 12.5 + ((i * 11) % 9) * 0.5, 3, 0x33482f, 1]);
  }
  D.stromy.push([81.4, -91, 17, 3.6, 0x33482f, 2], [106, -74, 8.5, 3.3, 0x40242e], [106.8, -60.5, 8.5, 3.3, 0x40242e]);
  for (let i = 1; i < PLOTP.length; i++) {
    const [a, b] = PLOTP[i - 1],
      [c, d] = PLOTP[i];
    D.ploty.push(['B', 0, a, vyskaT(a, b), b, c, vyskaT(c, d), d]);
  }
  D.kere = D.kere.filter(q => k2(q[0], q[1], 90.5, -46.5) > 1 && Math.abs(TERA(q[0], q[1])[0]) > 6);
}
function park() {
  const G_ = new THREE.Group(),
    o = { p: [], c: [] },
    I = new THREE.Matrix4(),
    na = (x, z, r) => new THREE.Matrix4().makeRotationY(r).setPosition(x, vyska(x, z), z),
    SE = '#8b7f72',
    HN = '#5f4636',
    SV = '#4a4038',
    // kulatina mezi dvěma body
    tyc = (B, b, x, y, z, X, Y, Z, r, k = 'u', R = r) => {
      const v = new THREE.Vector3(X - x, Y - y, Z - z),
        l = v.length(),
        m = new THREE.Matrix4()
          .compose(
            new THREE.Vector3((x + X) / 2, (y + Y) / 2, (z + Z) / 2),
            new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()),
            new THREE.Vector3(1, 1, 1),
          )
          .premultiply(B);
      dil(o, k, b, 0, 0, 0, r, l, R, m);
    },
    // prkno mezi dvěma body, šířka napříč osou z
    prk = (B, b, x, y, z, X, Y, Z, w, t) => {
      const m = new THREE.Matrix4()
        .makeRotationZ(Math.atan2(Y - y, X - x))
        .setPosition((x + X) / 2, (y + Y) / 2, (z + Z) / 2)
        .premultiply(B);
      dil(o, 'k', b, 0, 0, 0, Math.hypot(X - x, Y - y), t, w, m);
    };
  // --- štěrk pod věží a hlína pod kolotočem: kopírují terén
  {
    const p = [],
      c = [],
      kruh = (x, z, a, b, B, sum) => {
        const n = 26,
          q = (r, i) => {
            const u = (i / n) * 6.2832,
              k = r * (1 + (r > 0.9 ? 0.05 * Math.sin(i * 2.3) : 0)),
              X = x + Math.cos(u) * a * k,
              Z = z + Math.sin(u) * b * k;
            return [X, vyska(X, Z) + 0.035, Z];
          };
        for (let k = 0; k < 4; k++)
          for (let i = 0; i < n; i++) {
            const A = q(k / 4, i),
              E = q((k + 1) / 4, i),
              F = q((k + 1) / 4, i + 1),
              H = q(k / 4, i + 1);
            for (const v of [A, H, E, H, F, E]) p.push(...v);
            const e = barva(B).multiplyScalar(1 + sum * Math.sin(i * 12.9 + k * 78.2));
            for (let j = 0; j < 6; j++) c.push(e.r, e.g, e.b);
          }
      };
    kruh(79.6, -59.2, 3.7, 5.9, '#b3a08e', 0.05);
    kruh(87.1, -53.2, 2.3, 2.2, '#7b6a55', 0.07);
    kruh(95.4, -92.2, 5.6, 4.6, '#c3b49a', 0.04);
    const m = new THREE.Mesh(
      geo(p, { col: c }),
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 1,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -4,
      }),
    );
    m.receiveShadow = true;
    G_.add(m);
  }
  // --- věž se skluzavkou, lezecká stěna, lanový most, druhá věž; osa x míří na sever, z na východ
  {
    const B = na(...VEZ, Math.PI / 2),
      t = (...a) => tyc(B, ...a),
      d = (...a) => dil(o, ...a, B);
    for (const x of [-0.75, 0.75]) for (const z of [-0.75, 0.75]) t(SE, x * 1.12, -0.1, z * 1.1, x, 3.35, z * 0.92, 0.1, 'u');
    d('k', SE, 0, 1.52, 0, 1.6, 0.09, 1.6);
    for (const s of [-1, 1])
      for (let i = 0; i < 4; i++) {
        const R = new THREE.Matrix4()
          .makeRotationX(s * 0.62)
          .setPosition(0, 3.62 - i * 0.145, s * (0.13 + i * 0.21))
          .premultiply(B);
        dil(o, 'k', i % 2 ? '#7d766d' : '#918a80', 0, 0, 0, 1.95, 0.04, 0.27, R);
      }
    // lezecká stěna s chyty k východu
    for (let i = 0; i < 9; i++) d('k', i % 2 ? '#8f867b' : '#7e766c', 0, 0.12 + i * 0.235, 0.86, 1.45, 0.225, 0.06);
    for (const [x, y] of [
      [-0.4, 0.4],
      [0.2, 0.62],
      [-0.15, 0.95],
      [0.42, 1.2],
      [-0.45, 1.45],
      [0.1, 1.75],
    ])
      d('k', '#b9b3a6', x, y, 0.92, 0.2, 0.12, 0.06);
    // zelené zábradlí vzadu
    for (let i = 0; i < 5; i++) d('k', '#3f6b5c', -0.55 + i * 0.27, 1.95, -0.76, 0.2, 0.7, 0.04);
    // růžovočervená skluzavka na jih
    const K = [
      [-0.8, 1.6],
      [-1.25, 1.5],
      [-2.9, 0.5],
      [-3.45, 0.27],
      [-3.95, 0.24],
    ];
    for (let i = 1; i < K.length; i++) {
      const [a, b] = K[i - 1],
        [e, f] = K[i];
      prk(B, '#c9626b', e, f, 0, a, b, 0, 0.52, 0.04);
      for (const s of [-1, 1]) prk(B, '#b8505a', e, f + 0.1, s * 0.27, a, b + 0.1, s * 0.27, 0.05, 0.2);
    }
    // křivé klády houpačky za skluzavkou
    t(HN, -4.3, -0.1, -1.9, -3.4, 2.75, -1.6, 0.085);
    t(HN, -2.7, -0.1, -1.5, -3.6, 2.7, -1.7, 0.085);
    t(SE, -3.6, 2.6, -1.65, -0.7, 2.75, -0.95, 0.075);
    for (const x of [-2.3, -1.9]) t('#c7ccce', x, 2.68, -1.35, x, 0.55, -1.35, 0.012);
    d('k', '#4a4038', -2.1, 0.52, -1.35, 0.5, 0.05, 0.22);
    // prohnutý most z prken na řetězech
    const M = i => [0.8 + i * 0.27, 1.5 - 0.3 * Math.sin((i / 10) * Math.PI) - i * 0.03];
    for (let i = 0; i < 11; i++) {
      const [x, y] = M(i);
      d('k', i % 2 ? '#8a8177' : '#776e64', x, y, 0, 0.23, 0.05, 1.05);
      if (i) for (const z of [-0.55, 0.55]) t('#c7ccce', M(i - 1)[0], M(i - 1)[1] + 0.7, z, x, y + 0.7, z, 0.013);
      if (i % 2) for (const z of [-0.55, 0.55]) t('#c7ccce', x, y, z, x, y + 0.7, z, 0.01);
    }
    // druhá věž s barevnými hlavami kůlů, síť a rampa
    const BV = ['#3a8fb8', '#c9626b', '#3f8f78', '#d8c23c'];
    [
      [3.65, -0.75],
      [3.65, 0.75],
      [5.15, -0.75],
      [5.15, 0.75],
    ].forEach(([x, z], i) => {
      t(SE, x, -0.1, z * 1.12, x, 2.45, z, 0.13);
      d('v', BV[i], x, 2.45, z, 0.135, 0.16, 0.135);
    });
    d('k', '#776e64', 4.4, 1.18, 0, 1.6, 0.09, 1.6);
    for (let i = 0; i < 5; i++) d('k', '#2f7d62', 3.9 + i * 0.25, 1.62, -0.76, 0.19, 0.75, 0.04);
    for (const x of [4.1, 4.7]) t('#2fa39a', x, 0.15, 0.85, x, 2.05, 0.82, 0.014);
    for (const y of [0.4, 0.85, 1.35, 1.85]) t('#2fa39a', 3.7, y, 0.84, 5.1, y, 0.84, 0.014);
    prk(B, '#5d534a', 5.2, 1.16, 0, 6.9, 0.06, 0, 0.8, 0.06);
    for (let i = 0; i < 4; i++) d('k', '#8a8177', 5.5 + i * 0.38, 1.0 - i * 0.245, 0, 0.06, 0.06, 0.76);
  }
  // --- lanová dráha u plotu, tři pneumatiky na řetězech, tabule
  {
    const z0 = -66.4,
      B = na(77.2, z0, Math.PI / 2),
      t = (...a) => tyc(B, ...a),
      d = (...a) => dil(o, ...a, B),
      // sever od začátku dráhy
      n = z => z0 - z;
    for (const [x, k] of [
      [0, 0.12],
      [3, -0.1],
      [6.8, 0.14],
    ]) {
      t(HN, x, -0.1, 0, x + k, 2.9, 0, 0.11);
      d('k', '#4f443b', x, 0.42, 0, 0.95, 0.09, 0.95);
      d('k', '#3f3630', x, 0.32, 0, 0.7, 0.12, 0.2);
    }
    for (let i = 0; i < 10; i++)
      t(
        i % 2 ? '#e2bc26' : '#26241f',
        0.45 + i * 0.21,
        0.5 - 0.1 * Math.sin((i / 10) * 3.14),
        0,
        0.45 + (i + 1) * 0.21,
        0.5 - 0.1 * Math.sin(((i + 1) / 10) * 3.14),
        0,
        0.03,
      );
    t('#26241f', 0.1, 2.3, 0, 2.9, 2.35, 0, 0.012);
    t('#26241f', 2.9, 2.55, 0, 6.9, 2.6, 0, 0.012);
    for (let i = 0; i < 5; i++) {
      const x = 3.65 + i * 0.62;
      d('k', '#e2bc26', x, 2.55, 0, 0.07, 0.09, 0.05);
      for (const s of [-0.12, 0.12]) t('#26241f', x, 2.55, 0, x, 0.42, s, 0.01);
      d('k', '#a98757', x, 0.4, 0, 0.13, 0.05, 0.34);
    }
    // rám s pneumatikami: tři křivé kůly a klády nahoře
    const y = 0.02;
    for (const [z, k] of [
      [-74.4, -0.15],
      [-79.3, 0.2],
      [-83, 0.1],
    ])
      t(HN, n(z), -0.1, 0.5, n(z) + k, 2.62, 0.5, 0.11);
    t(SE, n(-74), 2.6 + y, 0.5, n(-79.6), 2.68 + y, 0.5, 0.1);
    t(SE, n(-79.1), 2.55, 0.5, n(-83.3), 2.62, 0.5, 0.09);
    for (let i = 0; i < 4; i++) {
      t('#26241f', n(-80 - i * 0.7), 2.55, 0.5, n(-80 - i * 0.7), 1.75, 0.5, 0.01);
      d('k', '#e2bc26', n(-80 - i * 0.7), 1.75, 0.5, 0.05, 0.14, 0.05);
    }
    // tabule na kreslení
    d('k', '#3a4045', 1.4, 1.15, -1.9, 2.1, 1, 0.07);
    d('k', '#565d61', 1.4, 1.7, -1.86, 2.3, 0.08, 0.2);
    for (const x of [0.5, 2.3]) d('k', '#4a4038', x, 0.5, -1.92, 0.09, 1, 0.09);
  }
  // --- malá modrorůžová skluzavka
  {
    const B = na(83.2, -60.4, -0.7),
      d = (...a) => dil(o, ...a, B);
    for (const s of [-0.25, 0.25]) {
      tyc(B, '#2a86c9', -0.95, 0, s, -0.2, 1.05, s, 0.045);
      tyc(B, '#2a86c9', -0.2, 1.05, s, 0.05, 0.85, s, 0.04);
    }
    for (let i = 0; i < 3; i++) d('k', '#2a86c9', -0.78 + i * 0.2, 0.24 + i * 0.27, 0, 0.16, 0.04, 0.5);
    prk(B, '#e0647c', 0.75, 0.22, 0, -0.1, 0.8, 0, 0.42, 0.05);
    prk(B, '#e88a9b', 1.2, 0.1, 0, 0.75, 0.22, 0, 0.42, 0.05);
    for (const s of [-1, 1]) prk(B, '#d9526b', 0.75, 0.29, s * 0.21, -0.1, 0.87, s * 0.21, 0.04, 0.14);
  }
  // --- stoly s lavicemi: ocelový rám, prkna
  const stul = (x, z, r) => {
    const B = na(x, z, r),
      d = (...a) => dil(o, ...a, B);
    for (let i = 0; i < 6; i++) d('k', i % 2 ? '#94582d' : '#87502a', 0, 0.76, -0.32 + i * 0.128, 1.96, 0.035, 0.115);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) d('k', i % 2 ? '#94582d' : '#87502a', 0, 0.45, s * 0.72 + (i - 1) * 0.12, 1.96, 0.035, 0.108);
      const x = s * 0.99;
      d('k', '#3b454f', x, 0.74, 0, 0.06, 0.07, 0.8);
      d('k', '#3b454f', x, 0.04, 0, 0.06, 0.06, 1.8);
      for (const e of [-1, 1]) {
        d('k', '#3b454f', x, 0.38, e * 0.37, 0.06, 0.72, 0.06);
        d('k', '#3b454f', x, 0.24, e * 0.88, 0.06, 0.44, 0.06);
        d('k', '#3b454f', x, 0.44, e * 0.72, 0.06, 0.06, 0.38);
      }
    }
  };
  stul(88.3, -49.7, 0.05);
  stul(90.9, -49.4, -0.1);
  stul(91.3, -90, 0.2);
  stul(98.6, -91, -0.35);
  stul(86.4, -92.8, 0.5);
  // --- grilovací přístřešek, ohniště a staré lavice na kraji trávníku
  {
    const B = na(95, -94, -0.12),
      d = (...a) => dil(o, ...a, B);
    for (let i = 0; i < 9; i++) d('k', i % 2 ? '#9a5c30' : '#8e542b', -1.05, 0.16 + i * 0.25, 0, 2, 0.24, 2.1);
    d('k', '#7a4522', -1.6, 1.05, 1.07, 0.75, 1.9, 0.03);
    d('k', '#7a4522', -0.6, 1.4, 1.07, 0.85, 0.85, 0.03);
    for (const y of [0.5, 1.2, 1.75]) d('k', '#26211d', -1.8, y, 1.1, 0.35, 0.04, 0.02);
    for (let i = 0; i < 9; i++) {
      d('k', i % 2 ? '#7d4824' : '#74421f', 1, 0.16 + i * 0.25, -1, 2.1, 0.24, 0.08);
      d('k', i % 2 ? '#8e542b' : '#835027', 2.05, 0.16 + i * 0.25, -0.1, 0.06, 0.24, 1.8);
    }
    d('k', '#a86a38', 2.05, 1.15, 1, 0.13, 2.3, 0.13);
    d('k', '#b98a55', 1, 0.92, 0.55, 2, 0.08, 0.6);
    for (let i = 0; i < 12; i++)
      d('v', i % 3 ? '#7b6148' : '#a3876a', 0.25 + (i % 6) * 0.3, 0.2 + ((i / 6) | 0) * 0.3, 0.5, 0.13, 0.14, 0.13);
    tyc(B, '#a86a38', 2.05, 1.7, 1, 1.45, 2.3, 1, 0.05);
    tyc(B, '#a86a38', 0, 1.7, 1, 0.6, 2.3, 1, 0.05);
    const R = new THREE.Matrix4().makeRotationX(0.1).setPosition(0.1, 2.48, 0.05).premultiply(B);
    dil(o, 'k', '#5d3428', 0, 0, 0, 5, 0.09, 3.1, R);
    for (let i = 0; i < 8; i++) dil(o, 'k', '#8e542b', -2.2 + i * 0.63, -0.1, 0, 0.09, 0.12, 3, R);
    const O = na(92.8, -91.7, 0);
    for (let i = 0; i < 9; i++)
      dil(o, 'k', i % 2 ? '#8f8a82' : '#a19c93', Math.cos(i * 0.698) * 0.65, 0.14, Math.sin(i * 0.698) * 0.65, 0.4, 0.3, 0.34, O);
    for (const [x, z, r] of [
      [84.9, -90, 1.25],
      [86.6, -88.2, 0.45],
      [89, -87.4, 0.12],
    ]) {
      const L = na(x, z, r);
      for (const s of [-0.75, 0.75]) dil(o, 'k', '#9a968d', s, 0.26, 0, 0.14, 0.52, 0.4, L);
      dil(o, 'k', '#6d5c4b', 0, 0.54, 0, 2.1, 0.06, 0.4, L);
      dil(o, 'k', '#7a6856', 0, 0.86, -0.24, 2.1, 0.22, 0.05, L);
      for (const s of [-0.75, 0.75]) dil(o, 'k', '#9a968d', s, 0.65, -0.24, 0.1, 0.6, 0.08, L);
    }
    const S = na(99.8, -92.4, 0);
    dil(o, 'v', '#9fa5a8', 0, 2.4, 0, 0.06, 4.8, 0.06, S);
    dil(o, 'k', '#3f464a', 0, 4.85, 0, 0.4, 0.12, 0.25, S);
    dil(o, 'k', '#f1efe8', 0, 2.45, 0.07, 0.6, 0.42, 0.03, S);
  }
  // --- betonový plot: sloupky a skládaný kámen
  {
    const p = [],
      u = [],
      t = platno(512, 256, (c, W, H) => {
        c.fillStyle = '#a9a8a3';
        c.fillRect(0, 0, W, H);
        for (let r = 0; r < 4; r++) {
          for (let y = 0; y < 64; y += 8)
            for (let x = ((y * 37 + r * 53) % 60) - 60; x < W;) {
              const w = 34 + ((x * 13 + y * 7 + r * 31 + 900) % 58),
                l = 158 + ((x * 7 + y * 11 + r * 5 + 900) % 34);
              c.fillStyle = `rgb(${l},${l - 1},${l - 5})`;
              c.fillRect(x, r * 64 + y, w - 1.5, 6.5);
              c.fillStyle = 'rgba(60,58,54,.28)';
              c.fillRect(x, r * 64 + y + 6.5, w, 1.5);
              x += w;
            }
          c.fillStyle = 'rgba(50,48,45,.45)';
          c.fillRect(0, r * 64 + 62, W, 2);
        }
      });
    for (let i = 1; i < PLOTP.length; i++) {
      const [a, b] = PLOTP[i - 1],
        [c, e] = PLOTP[i],
        L = Math.hypot(c - a, e - b),
        n = Math.round(L / 2),
        nx = -(e - b) / L,
        nz = (c - a) / L,
        r = Math.atan2(-(e - b), c - a);
      for (let k = 0; k < n; k++) {
        const q = [0, 1].map(j => {
          const x = a + ((c - a) * (k + j)) / n + nx * 0.14,
            z = b + ((e - b) * (k + j)) / n + nz * 0.14;
          return [x, vyska(x, z), z];
        });
        const [A, C] = q;
        p.push(
          A[0],
          A[1] - 0.1,
          A[2],
          C[0],
          C[1] - 0.1,
          C[2],
          C[0],
          C[1] + 2.02,
          C[2],
          A[0],
          A[1] - 0.1,
          A[2],
          C[0],
          C[1] + 2.02,
          C[2],
          A[0],
          A[1] + 2.02,
          A[2],
        );
        const h = k / 2 + i * 0.37;
        u.push(h, 0, h + 0.5, 0, h + 0.5, 1, h, 0, h + 0.5, 1, h, 1);
        dil(o, 'k', '#b5b4af', 0, 1, 0, 0.14, 2.14, 0.16, new THREE.Matrix4().makeRotationY(r).setPosition(A[0], A[1], A[2]));
      }
    }
    const m = new THREE.Mesh(geo(p, { uv: u }), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, side: 2 }));
    m.receiveShadow = true;
    G_.add(m);
  }
  terasaStav(o, tyc);
  const m = new THREE.Mesh(
    geo(o.p, { col: o.c, no: o.no }),
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 }),
  );
  m.castShadow = m.receiveShadow = true;
  G_.add(m);
  scene.add(G_);
  // --- co se hýbe: pneumatiky, šestihranný kolotoč, pružinová zvířátka, kládová houpačka s koňmi
  const matH = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 }),
    kus = q => {
      const m = new THREE.Mesh(geo(q.p, { col: q.c, no: q.no }), matH);
      m.castShadow = true;
      return m;
    },
    TOR = new THREE.TorusGeometry(0.3, 0.095, 7, 18).rotateY(Math.PI / 2).toNonIndexed();
  houp = HOUPZ.map(z => {
    const q = { p: [], c: [] };
    dil(q, TOR, '#23262a', 0, -1.85, 0, 1, 1, 1, I);
    for (const s of [-1, 1]) dil(q, 'u', '#b9bec1', 0, -0.78, s * 0.2, 0.012, 1.56, 0.012, I);
    const g = kus(q);
    g.position.set(HOUPX, vyska(HOUPX, z) + 2.62, z);
    g.a = g.v = 0;
    G_.add(g);
    zblizka.push([g, HOUPX, z, 80]);
    return g;
  });
  {
    const q = { p: [], c: [] },
      s = [];
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3,
        w = a + Math.PI / 6,
        R = new THREE.Matrix4().makeRotationY(-w);
      // prkna mezi paprsky
      for (let k = 0; k < 5; k++) {
        const r = 0.3 + k * 0.265;
        dil(q, 'k', (k + i) % 2 ? '#8d8278' : '#7a7067', r, 0.42, 0, 0.245, 0.05, r * 1.155, R);
      }
      const P = new THREE.Matrix4().makeRotationY(-a);
      dil(q, 'k', '#9a8f84', 0.78, 0.46, 0, 1.5, 0.06, 0.16, P);
      if (!(i % 2)) s.push(a);
    }
    dil(q, 'v', '#4a4038', 0, 0.2, 0, 0.3, 0.4, 0.3, I);
    dil(q, 'k', '#857a6f', 0, 1.15, 0, 0.24, 1.5, 0.24, I);
    for (const a of s) {
      const R = new THREE.Matrix4()
        .makeRotationZ(0.5)
        .setPosition(0.5, 1.02, 0)
        .premultiply(new THREE.Matrix4().makeRotationY(-a));
      dil(q, 'k', '#6d6359', 0, 0, 0, 0.09, 1.3, 0.09, R);
    }
    kolo_ = kus(q);
    kolo_.position.set(87.1, vyska(87.1, -53.2), -53.2);
    kolo_.v = 0.8;
    G_.add(kolo_);
  }
  {
    // siluety: poník a pejsek
    const tv = P => {
        const s = new THREE.Shape();
        P.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
        return new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false }).translate(0, 0, -0.025);
      },
      HL = [
        [
          [0.12, 0.5],
          [0.52, 0.52],
          [0.5, 0.72],
          [0.62, 0.95],
          [0.8, 0.98],
          [0.82, 1.08],
          [0.62, 1.2],
          [0.42, 1.14],
          [0.36, 0.9],
          [0.4, 0.66],
          [0.14, 0.64],
        ],
        [
          [0.12, 0.5],
          [0.42, 0.42],
          [0.62, 0.28],
          [0.7, 0.36],
          [0.52, 0.6],
          [0.5, 0.85],
          [0.7, 0.92],
          [0.68, 1.06],
          [0.5, 1.16],
          [0.34, 1.08],
          [0.32, 0.8],
          [0.3, 0.64],
          [0.14, 0.64],
        ],
      ],
      OC = [
        [-0.14, 0.5],
        [-0.44, 0.5],
        [-0.62, 0.3],
        [-0.7, 0.36],
        [-0.6, 0.56],
        [-0.66, 0.78],
        [-0.54, 0.8],
        [-0.4, 0.64],
        [-0.14, 0.64],
      ];
    pruzG = PRUZ.map(([x, z, r], i) => {
      const q = { p: [], c: [] },
        s = { p: [], c: [] },
        B = '#c4766c';
      dil(q, tv(HL[i]), B, 0, 0, 0, 1, 1, 1, I);
      dil(q, tv(OC), B, 0, 0, 0, 1, 1, 1, I);
      dil(q, 'k', '#26282b', 0, 0.56, 0, 0.36, 0.2, 0.12, I);
      dil(q, 'k', '#3b3733', 0, 0.69, 0, 0.4, 0.05, 0.26, I);
      for (const [a, b] of [
        [0.3, 0.57],
        [-0.3, 0.57],
        [0.52, 1.02],
      ])
        dil(
          q,
          'u',
          '#ece7dc',
          a,
          b,
          0,
          0.035,
          0.14,
          0.035,
          new THREE.Matrix4()
            .makeRotationX(Math.PI / 2)
            .setPosition(a, b, 0)
            .multiply(new THREE.Matrix4().makeTranslation(-a, -b, 0)),
        );
      dil(
        q,
        'u',
        '#ece7dc',
        0,
        0,
        0,
        0.022,
        0.4,
        0.022,
        new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(0.4, 0.86, 0),
      );
      for (let k = 0; k < 6; k++)
        dil(
          q,
          new THREE.TorusGeometry(0.13, 0.018, 5, 12).rotateX(Math.PI / 2 + 0.12).toNonIndexed(),
          '#1d1f21',
          0,
          0.05 + k * 0.075,
          0,
          1,
          1,
          1,
          I,
        );
      const g = kus(q);
      g.position.set(x, vyska(x, z), z);
      g.rotation.y = r;
      g.a = g.v = 0;
      G_.add(g);
      zblizka.push([g, x, z, 70]);
      return g;
    });
    // kláda: dva kůly stojí, břevno s koňskými hlavami se houpe
    const [x, z, r] = KLADA,
      q = { p: [], c: [] },
      KU_ = tv([
        [-0.05, 0.1],
        [0.12, 0.1],
        [0.12, 0.32],
        [0.34, 0.36],
        [0.36, 0.5],
        [0.08, 0.78],
        [-0.02, 0.8],
        [-0.1, 0.6],
      ]);
    const L = new THREE.Matrix4().makeRotationZ(Math.PI / 2);
    dil(q, 'v', '#8f8578', 0, 0, 0, 0.12, 4.2, 0.12, L);
    for (const s of [-1, 1]) {
      dil(
        q,
        KU_,
        '#6a4630',
        s * 1.45,
        0,
        0,
        s < 0 ? 1 : 1,
        1,
        2,
        s < 0 ? I : new THREE.Matrix4().makeRotationY(Math.PI).setPosition(2 * 1.45, 0, 0),
      );
      dil(
        q,
        'u',
        '#2b2622',
        0,
        0,
        0,
        0.02,
        0.4,
        0.02,
        new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(s * 1.45, 0.42, 0),
      );
    }
    const p = { p: [], c: [] };
    for (const s of [-0.24, 0.24]) dil(p, 'v', '#7d5a3e', 0, 0.42, s, 0.11, 1, 0.11, I);
    for (const s of [-1.95, 1.95])
      dil(p, new THREE.TorusGeometry(0.3, 0.09, 6, 14, Math.PI).toNonIndexed(), '#24272a', s, 0, 0, 1, 1, 1, I);
    const st = kus(p);
    st.position.set(x, vyska(x, z), z);
    st.rotation.y = r;
    kladaG = kus(q);
    kladaG.position.y = 0.62;
    st.add(kladaG);
    G_.add(st);
    zblizka.push([st, x, z, 80]);
  }
  return G_;
}
// průčelí a krytá terasa: sedlová dřevěná střecha, schody, kamenné sloupky, květináče
function terasaStav(o, tyc) {
  const B = new THREE.Matrix4().makeRotationY(Math.atan2(0.741, -0.671)).setPosition(PERG[0], vyska(...TERB(0, 0)), PERG[1]),
    d = (...a) => dil(o, ...a, B),
    t = (...a) => tyc(B, ...a),
    D1 = '#5a2f20',
    D2 = '#4a2619',
    H = 2.78,
    SK = 0.27; // sklon střechy
  d('k', '#8b8783', 0, -0.36, 0, 9.9, 0.72, 6.25);
  // schody z obrubníků, dole širší
  const N = 5,
    V = (terY - terD) / N;
  for (let i = 0; i < N; i++)
    d(
      'k',
      i % 2 ? '#a39d90' : '#989184',
      -1.55,
      -V * (i + 1) - 0.2,
      SCHB + (SCHL * (i + 0.5)) / N,
      5.9 + i * 0.12,
      0.42,
      SCHL / N + 0.02,
    );
  for (let i = 0; i < N; i++)
    for (let k = 0; k < 19; k++)
      d('k', '#5f5a52', -4.4 + k * 0.32, -V * (i + 1) - 0.06, SCHB + (SCHL * (i + 1)) / N + 0.012, 0.018, 0.13, 0.01);
  for (const a of [-4.45, 1.3]) {
    t('#6b3a2a', a, 0, 2.9, a, 0.95, 2.9, 0.028);
    t('#6b3a2a', a, terD - terY, SCHB + SCHL, a, terD - terY + 0.92, SCHB + SCHL, 0.028);
    t('#6b3a2a', a, 0.95, 2.8, a, terD - terY + 0.92, SCHB + SCHL + 0.1, 0.028);
    t('#6b3a2a', a, 0.45, 2.9, a, terD - terY + 0.42, SCHB + SCHL, 0.02);
  }
  // sloupy, vaznice, vzpěry
  for (const a of [-4.6, -1.75, 1.35, 4.5]) {
    const v = H + (Math.abs(a) < 2 ? 0.75 : 0.05);
    d('k', D1, a, v / 2, 2.85, 0.24, v, 0.24);
    d('k', D2, a, H + (Math.abs(a) < 2 ? 0.78 : 0.1), 2.95, 0.3, 0.3, 0.75);
    if (Math.abs(a) > 2) d('k', D1, a, H / 2, -2.95, 0.22, H, 0.22);
  }
  d('k', D1, 0, H - 0.05, 2.9, 10.2, 0.32, 0.22);
  d('k', D1, -0.2, H + 0.75, 2.9, 3.9, 0.2, 0.18);
  for (const a of [-4.6, 4.5]) {
    const s = Math.sign(a);
    t(D1, a, 1.85, 2.88, a - s * 1.05, H - 0.15, 2.88, 0.08);
    t(D1, a, 1.9, 2.85, a, H, 1.8, 0.08);
    d('k', D2, a, H + 0.03, 0, 0.2, 0.22, 6.2);
  }
  for (const a of [-1.75, 1.35]) d('k', D2, a, H + 0.72, 0, 0.18, 0.2, 6.2);
  // střecha: hřeben kolmo k domu, krokve, tašky
  const HR_ = H + 0.14 + 5.65 * Math.tan(SK);
  for (const s of [-1, 1]) {
    const L = 5.75 / Math.cos(SK),
      R = new THREE.Matrix4()
        .makeRotationZ(-s * SK)
        .setPosition((s * 5.75) / 2, HR_ - (5.75 / 2) * Math.tan(SK), 0.45)
        .premultiply(B);
    dil(o, 'k', '#4a281c', 0, 0, 0, L, 0.05, 7.1, R);
    for (let i = 0; i < 9; i++) dil(o, 'k', D1, 0, -0.1, -3.2 + i * 0.83, L, 0.15, 0.1, R);
    for (let i = 0; i < 17; i++)
      dil(o, 'k', i % 2 ? '#6e3c33' : '#643429', -L / 2 + (i + 0.5) * (L / 17), 0.06, 0, L / 17 - 0.012, 0.07, 7.15, R);
    for (let i = 0; i < 17; i++) dil(o, 'k', '#5d2f29', -L / 2 + (i + 0.5) * (L / 17), 0.06, 3.58, L / 17 - 0.03, 0.17, 0.12, R);
    dil(o, 'k', D1, 0, -0.12, 3.5, L, 0.24, 0.06, R);
  }
  d('k', '#5d2f29', 0, HR_ + 0.12, 0.45, 0.24, 0.12, 7.2);
  d('v', '#5d2f29', 0, HR_ + 0.24, 4.02, 0.1, 0.2, 0.1);
  // vpravo zídka z lámaných tvárnic s prkny
  d('k', '#a3a099', 3.15, 0.12, 3.1, 3.6, 0.5, 0.3);
  for (const [a, b] of [
    [1.65, 3.1],
    [3.25, 3.1],
    [4.85, 3.1],
    [4.85, 0.2],
    [4.85, -2.6],
  ]) {
    d('k', '#b0ada5', a, 0.4, b, 0.36, 1.15, 0.36);
    d('k', '#c1beb6', a, 1, b, 0.42, 0.07, 0.42);
  }
  for (const y of [0.5, 0.85]) {
    for (const a of [2.45, 4.05]) d('k', '#5d3222', a, y, 3.1, 1.3, 0.2, 0.05);
    for (const b of [1.65, -1.2]) d('k', '#5d3222', 4.85, y, b, 0.05, 0.2, 2.5);
  }
  // vlevo květináče z palisád s aksamitníky
  for (let r = 0; r < 3; r++)
    for (let i = 0; i < 11; i++)
      d(
        'k',
        (i + r) % 2 ? '#6f655e' : '#7e746c',
        -5.05 - i * 0.27 - (r % 2) * 0.08,
        -0.35 + r * 0.33,
        3.2 - r * 0.06,
        0.24,
        0.3,
        0.32,
      );
  for (let i = 0; i < 16; i++) {
    const a = -5 - i * 0.18;
    d('k', '#4f7a34', a, 0.62, 3.05 + (i % 2) * 0.08, 0.17, 0.2, 0.2);
    d('k', i % 3 ? '#f0b41e' : '#f7d03a', a + 0.03, 0.75, 3.06 + (i % 3) * 0.06, 0.09, 0.07, 0.09);
  }
  // koule lamp u dveří a na sloupku
  for (const a of [-1.15, 1.15]) {
    d('u', '#2b2320', a, 1.95, -3.02, 0.04, 0.3, 0.04);
    d(new THREE.IcosahedronGeometry(1, 1), '#fbf7ea', a, 2.18, -2.95, 0.14, 0.14, 0.14);
  }
  d('u', '#2b2320', -5.6, 0.8, 2.7, 0.04, 1.9, 0.04);
  d(new THREE.IcosahedronGeometry(1, 1), '#fbf7ea', -5.6, 1.9, 2.7, 0.17, 0.17, 0.17);
}
// nakreslené průčelí: bílá omítka, pískovcový obklad kolem dveří, okna s mřížkou do kříže; míry v metrech
function prucNakresli(g, W, H, l, v) {
  g.save();
  g.scale(W / l, H / v);
  const R = (b, x, y, w, h) => {
      g.fillStyle = b;
      g.fillRect(x, v - y - h, w, h);
    },
    okno_ = (x, y, w, h, dv) => {
      R('#3b2018', x, y, w, h);
      const n = w > 1.2 ? 2 : 1,
        k = (w - 0.1 * (n + 1)) / n,
        hh = h * (h > 1.2 ? 0.27 : 1) - 0.16;
      for (let i = 0; i < n; i++) {
        const X = x + 0.1 + i * (k + 0.1);
        if (h > 1.2) R(dv && i ? '#15100e' : '#42525b', X, y + 0.09, k, h - hh - 0.3);
        if (h > 1.2 && !(dv && i)) R('rgba(205,225,215,.4)', X + 0.06, y + h * 0.36, k * 0.4, h * 0.26);
        R('#5d6f79', X, y + h - hh - 0.09, k, hh);
        g.strokeStyle = '#3b2018';
        g.lineWidth = 0.035;
        const Y = v - y - h + 0.09;
        for (const e of k > 0.6 ? [0, 1] : [0]) {
          const q = k > 0.6 ? k / 2 : k;
          g.beginPath();
          g.moveTo(X + e * q, Y);
          g.lineTo(X + (e + 1) * q, Y + hh);
          g.moveTo(X + (e + 1) * q, Y);
          g.lineTo(X + e * q, Y + hh);
          g.stroke();
        }
      }
    };
  R('#efe9dc', 0, 0, l, v);
  R('#c4736a', 0, 0, l, 0.42);
  const c = l / 2;
  R('#a98a58', c - 1.55, 0, 3.1, 2.95);
  for (let y = 0; y < 12; y++)
    for (let x = 0; x < 9; x++) {
      const s = (x * 7 + y * 13) % 5;
      R(['#b99a66', '#a58451', '#c2a673', '#9c7d4c', '#b08f5b'][s], c - 1.55 + x * 0.345 + 0.01, y * 0.245 + 0.01, 0.325, 0.225);
    }
  okno_(c - 0.95, 0, 1.9, 2.5, 1);
  for (const s of [-1, 1]) for (const a of [2.3, 3.6]) okno_(c + s * a - 0.5, 0.8, 1, 1.75);
  for (const a of [-3.6, -2.4, 2.4, 3.6]) okno_(c + a - 0.45, 3.75, 0.9, 1.35);
  okno_(c - 0.75, 3.75, 1.5, 1.45);
  R('#a99f8e', c - 1.05, 5.42, 2.1, 0.1);
  R('#e4ddcf', c - 0.75, 5.7, 1.5, 0.6);
  for (let i = 0; i < 7; i++) R('#8d8a86', c - 0.68, 5.76 + i * 0.072, 1.36, 0.045);
  g.restore();
}
// ---- pohyb hraček a dvě děti na kládě
function parkKrok(dt, h, spi) {
  for (const g of pruzG) {
    g.v += (-60 * g.a - g.v * 2.2) * dt;
    g.a += g.v * dt;
    g.rotation.z = g.a;
  }
  if (!jezdci.length && kladaG)
    jezdci = [-1, 1].map(s => {
      const p = detOblec(
        postava(s < 0 ? 11 : 13, s < 0 ? '#d86a8a' : '#3f8f78', KALH[2], VLAS[s < 0 ? 0 : 3], PLET[s < 0 ? 0 : 2]),
        s < 0 ? 1 : 2,
      );
      p.scale.setScalar(0.62);
      p.position.set(s * 1.85, -0.02 - 0.42 * 0.62 + 0.1, 0);
      p.rotation.y = s < 0 ? 0 : Math.PI;
      kladaG.add(p);
      return p;
    });
  const jede = !spi && !(h.prom > 0.05 && uDeti());
  parkT += dt;
  if (kladaG) kladaG.rotation.z = jede ? 0.2 * Math.sin(parkT * 1.9) : 0.2;
  for (const p of jezdci) if ((p.visible = jede)) (geKrok(p, dt), p.hyb(0, -1, 0, 0, p.ge?.t > 0 ? p.ge : null));
}
let parkT = 0;
