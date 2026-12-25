// ---------- Radnice zvenku: půdorys z dat ČÚZK, vzhled podle pohledů ze všech stran (jen předloha pro oči) ----------
// Lososové stěny, bílé rizality se štítem v okapu, hnědá valbová střecha, od ulice bílý vchod s balkonem a přístřeškem.
const RADO = 11.3, // okap
  RADY0 = 4.75; // podlaha
STAV[208] = [];
function radniceVenku({ o, poly, obdel, okno, svod, komin }) {
  const P = D.domy[208][4],
    LOS = '#dca589',
    BI = '#efe9dc',
    SO = '#bf6b55',
    HN = '#40261b',
    H = RADO - RADY0,
    e = 0.7,
    skl = 0.465,
    ram = '#452a1e';
  const M_ = (A, B, y = RADY0) =>
    new THREE.Matrix4().makeRotationY(Math.atan2(-(B[1] - A[1]), B[0] - A[0])).setPosition(A[0], y, A[1]);
  const b = i => [P[(i % 12) * 2], P[(i % 12) * 2 + 1]],
    L_ = (A, B) => Math.hypot(B[0] - A[0], B[1] - A[1]);
  const ok = (M, x, y, w, h, k = 2, z = 0) =>
    okno(z ? M.clone().multiply(new THREE.Matrix4().setPosition(0, 0, z)) : M, x, y, w, h, ram, k, 1);
  // okno s lomeným vrškem
  const spic = (M, x, y, w, h) => {
    const tv = (d, z, c) =>
      poly(
        M,
        [
          [x - w / 2 + d, y + d, z],
          [x + w / 2 - d, y + d, z],
          [x + w / 2 - d, y + h * 0.72 - d * 0.3, z],
          [x, y + h - d * 1.3, z],
          [x - w / 2 + d, y + h * 0.72 - d * 0.3, z],
        ],
        c,
      );
    tv(0, 0.09, ram);
    tv(0.09, 0.1, '#4d5f6b');
    const d = (...a) => dil(o, 'k', ram, ...a, M);
    for (const s of [-1, 0, 1]) d(x + (s * w) / 6, y + h * 0.45, 0.11, s ? 0.05 : 0.07, h * 0.82, 0.03);
    d(x, y + h * 0.66, 0.11, w - 0.1, 0.07, 0.03);
    d(x, y - 0.03, 0.12, w + 0.16, 0.06, 0.2);
  };
  // bílý rizalit se štítem, který proráží okap
  const stit = 1.05,
    half = 1.75,
    riz = (M, x) => {
      poly(
        M,
        [
          [x - 1.4, 0.45, 0.05],
          [x + 1.4, 0.45, 0.05],
          [x + 1.4, H + 0.2, 0.05],
          [x, H + 1.02, 0.05],
          [x - 1.4, H + 0.2, 0.05],
        ],
        BI,
      );
      const zad = e - stit / skl;
      for (const s of [-1, 1]) {
        const q = [
          [x + s * half, H, e + 0.06],
          [x, H + stit, e + 0.06],
          [x, H + stit, zad],
          [x + s * half, H, e],
        ];
        poly(M, s > 0 ? q : q.slice().reverse(), '#a18d80', 't');
        // tmavé podbití a krajní prkno
        poly(
          M,
          q.map(([a, y, z]) => [a, y - 0.07, z]),
          HN,
        );
        const u = Math.atan2(stit, half);
        dil(
          o,
          'k',
          HN,
          0,
          0,
          0,
          Math.hypot(stit, half) + 0.1,
          0.24,
          0.07,
          M.clone().multiply(
            new THREE.Matrix4().makeRotationZ(-s * u).setPosition(x + (s * half) / 2, H + stit / 2 - 0.06, e + 0.08),
          ),
        );
      }
    };
  // ---- stěny: x zleva doprava při pohledu zvenku
  const NAR = [6.4, 3.1, 6.5, 3.1]; // středy rizalitů na čtyřech dlouhých stěnách
  for (let i = 0; i < 12; i++) {
    const A = b(i + 1),
      B = b(i),
      M = M_(A, B),
      w = L_(A, B),
      bila = i == 0 || i == 6;
    obdel(M, 0, -0.7, w, H, 0, bila ? BI : LOS);
    obdel(M, 0, -0.7, w, 0.45, 0.03, SO);
    if (i == 8) {
      // křídlo u ulice, severozápadní strana
      riz(M, NAR[0]);
      spic(M, NAR[0], 3.55, 1.6, 2);
      ok(M, NAR[0], 0.95, 1.5, 1.5, 2, 0.05);
      ok(M, 8.65, 3.75, 0.8, 1.4, 1);
      obdel(M, 3.4, 0, 4.7, 2.35, 0.04, '#2b1d16');
      dil(o, 'k', '#5a3a2a', 4.05, 1.1, 0.06, 0.95, 2.2, 0.05, M);
      dil(o, 'k', '#e4e2db', 8.6, 2.75, 0.2, 0.8, 0.55, 0.3, M);
      svod(M, 9.3, H, '#e9e5da');
      svod(M, 0.2, H, '#e9e5da');
    }
    if (i == 4) {
      riz(M, NAR[1]);
      spic(M, NAR[1], 3.55, 1.6, 2);
      ok(M, NAR[1], 0.95, 1.5, 1.5, 2, 0.05);
      svod(M, 0.2, H, '#e9e5da');
      svod(M, w - 0.2, H, '#e9e5da');
    }
    if (i == 2) {
      riz(M, NAR[2]);
      spic(M, NAR[2], 3.55, 1.6, 2);
      ok(M, NAR[2], 0.02, 1.5, 2.35, 2, 0.05);
      svod(M, 0.25, H, '#e9e5da');
      svod(M, w - 0.2, H, '#e9e5da');
    }
    if (i == 10) {
      riz(M, NAR[3]);
      spic(M, NAR[3], 3.55, 1.6, 2);
      ok(M, NAR[3], 0.95, 1.4, 1.5, 2, 0.05);
      svod(M, 0.2, H, '#e9e5da');
      svod(M, w - 0.2, H, '#e9e5da');
    }
    if (i == 3 || i == 9) {
      riz(M, w / 2);
      for (const y of [0.95, 3.75]) {
        for (const s of [-1, 1]) {
          ok(M, w / 2 + s * 0.6, y, 0.75, y > 2 ? 1.85 : 1.55, 1, 0.05);
          ok(M, w / 2 + s * 3.6, y, 1.55, 1.5);
        }
      }
      svod(M, 0.15, H, '#e9e5da');
    }
    // boky vystouplého středu
    if (i == 5 || i == 7) ok(M, w / 2, 3.75, 0.95, 1.45, 1);
    if (i == 1 || i == 11) for (const y of [0.95, 3.75]) ok(M, i == 1 ? 2 : w - 2, y, 0.7, 1.35, 1);
  }
  // ---- hlavní střecha: valba s výřezy nad rizality
  const krov = (A, B, konec, R) => {
    const M = M_(A, B),
      w = L_(A, B),
      v = 6.42,
      T = [[-e, e]];
    for (const x of R) T.push([x - half, e], [x, e - stit / skl], [x + half, e]);
    T.push([w + e, e]);
    if (konec) T.push([w / 2, -w / 2]);
    else T.push([w - v, -v], [v, -v]);
    const Y = z => H + (e - z) * skl;
    for (const t of THREE.ShapeUtils.triangulateShape(
      T.map(q => new THREE.Vector2(q[0], -q[1])),
      [],
    )) {
      const V = t.map(i => T[i]),
        s = (V[1][0] - V[0][0]) * (V[2][1] - V[0][1]) - (V[1][1] - V[0][1]) * (V[2][0] - V[0][0]);
      poly(
        M,
        (s > 0 ? [V[0], V[2], V[1]] : V).map(([x, z]) => [x, Y(z), z]),
        '#a18d80',
        't',
      );
    }
    // podbití, okapové prkno a žlab, u rizalitů přerušené
    let x0 = -e;
    for (const x of [...R, 1e3]) {
      const x1 = Math.min(x - half, w + e);
      dil(o, 'k', HN, (x0 + x1) / 2, H - 0.03, e / 2, x1 - x0, 0.06, e, M);
      dil(o, 'k', HN, (x0 + x1) / 2, H - 0.02, e, x1 - x0, 0.22, 0.05, M);
      dil(o, 'k', '#5b3a2c', (x0 + x1) / 2, H + 0.04, e + 0.07, x1 - x0, 0.1, 0.12, M);
      x0 = x + half;
    }
  };
  const [R9, R4, R3, R10] = [b(9), b(4), b(3), b(10)],
    LD = L_(R9, R4);
  krov(R9, R4, 0, [NAR[0], LD - L_(b(5), b(4)) + NAR[1]]);
  krov(R3, R10, 0, [NAR[2], LD - L_(b(11), b(10)) + NAR[3]]);
  krov(R4, R3, 1, [L_(R4, R3) / 2]);
  krov(R10, R9, 1, [L_(R10, R9) / 2]);
  // ---- střední křídlo napříč: sedlo se dvěma širokými bílými štíty
  {
    const A = b(7),
      B = b(6),
      M = M_(A, B),
      w = L_(A, B),
      d = L_(b(6), b(1)),
      h = (w / 2 + e) * skl,
      z0 = e,
      z1 = -d - e;
    for (const s of [-1, 1]) {
      const x = s < 0 ? -e : w + e,
        q = [
          [x, H, z0],
          [w / 2, H + h, z0],
          [w / 2, H + h, z1],
          [x, H, z1],
        ];
      poly(M, s > 0 ? q : q.slice().reverse(), '#a18d80', 't');
      poly(
        M,
        q.map(([a, y, z]) => [a, y - 0.1, z]),
        HN,
      );
      const a = Math.atan2(h, w / 2 + e);
      for (const z of [z0 + 0.03, z1 - 0.03])
        dil(
          o,
          'k',
          HN,
          0,
          0,
          0,
          Math.hypot(h, w / 2 + e) + 0.08,
          0.28,
          0.07,
          M.clone().multiply(new THREE.Matrix4().makeRotationZ(-s * a).setPosition((x + w / 2) / 2, H + h / 2 - 0.08, z)),
        );
      // okapy podél vystouplých boků
      for (const [a0, a1] of [
        [0, z0],
        [z1, -d + 4],
      ])
        dil(o, 'k', '#5b3a2c', x + s * 0.05, H + 0.02, (a0 + a1) / 2, 0.12, 0.12, a1 - a0, M);
    }
    const S = (m, W, tri) => {
      poly(
        m,
        [
          [0, H - 0.02, 0.01],
          [W, H - 0.02, 0.01],
          [W, H + e * skl - 0.05, 0.01],
          [W / 2, H + h - 0.06, 0.01],
          [0, H + e * skl - 0.05, 0.01],
        ],
        BI,
      );
      if (tri)
        for (const [k, z, c] of [
          [1.45, 0.06, ram],
          [1.2, 0.07, '#4d5f6b'],
        ])
          poly(
            m,
            [
              [W / 2 - k, H + 0.75 + (1.45 - k) * 0.35, z],
              [W / 2 + k, H + 0.75 + (1.45 - k) * 0.35, z],
              [W / 2, H + 0.75 + (1.45 - k) * 0.35 + k * 0.58, z],
            ],
            c,
          );
      if (tri) for (const s of [-1, 1]) dil(o, 'k', ram, W / 2 + s * 0.4, H + 1.05, 0.07, 0.06, 0.6, 0.04, m);
    };
    S(M, w, 0);
    S(M_(b(1), b(0)), L_(b(1), b(0)), 1);
    // komín a střešní okna
    komin(M_(R9, R4), 9, H + 3.1, -5.2, '#d9d4c8');
    vchod(M, w, { o, poly, ok, ram, BI });
  }
}
// vchod od ulice: prosklené dveře, balkon, přístřešek s nástěnkou, zídka se skříní
function vchod(M, w, { o, poly, ok, ram, BI }) {
  const d = (...a) => dil(o, ...a, M),
    c = w / 2;
  for (const s of [-1, 1]) for (const y of [0.9, 3.75]) ok(M, c + s * 3.15, y, 0.95, 1.6, 1);
  for (const s of [-1, 1]) ok(M, c + s * 0.46, 3.25, 0.8, 2.25, 1);
  // dveře se světlíkem
  d('k', ram, c, 1.28, 0.05, 3.1, 2.56, 0.12);
  for (const [x, a] of [
    [-1.16, 0.62],
    [-0.4, 0.68],
    [0.4, 0.68],
    [1.16, 0.62],
  ]) {
    d('k', '#1f2a30', c + x, 1.02, 0.1, a, 1.86, 0.05);
    d('k', '#33434c', c + x, 2.24, 0.1, a, 0.4, 0.05);
    d('k', ram, c + x, 0.98, 0.13, a, 0.07, 0.03);
  }
  for (const s of [-1, 1]) d('v', '#c9c5ba', c + s * 0.1, 1.1, 0.18, 0.02, 0.5, 0.02);
  // balkon do mnohoúhelníku
  const B = [
      [-1.85, 0.05],
      [-1.85, 0.55],
      [-0.85, 1.25],
      [0.85, 1.25],
      [1.85, 0.55],
      [1.85, 0.05],
    ],
    Y = 3.16;
  for (const y of [Y - 0.22, Y])
    poly(
      M,
      B.map(([x, z]) => [c + x, y, z]),
      y < Y ? '#e2dccd' : '#b7b0a2',
    );
  for (let i = 0; i < 5; i++) {
    const [a, b] = [B[i], B[i + 1]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      m = M.clone().multiply(
        new THREE.Matrix4().makeRotationY(Math.atan2(-(b[1] - a[1]), b[0] - a[0])).setPosition(c + a[0], Y, a[1]),
      ),
      e = (x, y, q, h, r = 0, k = '#f1eee6') => {
        const f = new THREE.Matrix4().makeRotationZ(r).setPosition(x, y, 0);
        dil(o, 'k', k, 0, 0, 0, q, h, 0.04, m.clone().multiply(f));
      };
    dil(o, 'k', BI, l / 2, -0.11, 0, l, 0.24, 0.05, m);
    e(l / 2, 1.02, l, 0.07, 0, '#b98560');
    e(l / 2, 0.12, l, 0.04);
    e(0, 0.52, 0.06, 1);
    if (l < 0.9) continue;
    const n = Math.round(l / 0.85);
    for (let j = 0; j < n; j++) {
      const x = ((j + 0.5) * l) / n,
        g = Math.atan2(0.85, l / n),
        q = Math.hypot(0.85, l / n);
      if (j) e((j * l) / n, 0.52, 0.04, 1);
      e(x, 0.56, q, 0.03, g);
      e(x, 0.56, q, 0.03, -g);
    }
  }
  // svítidlo a cedulka bez znaku
  d('v', '#33383a', c + 2.15, 2.55, 0.2, 0.03, 0.03, 0.4);
  d('s', '#f6f2e6', c + 2.15, 2.4, 0.38, 0.13, 0.13, 0.13);
  d('k', '#e8e6df', c + 2.1, 1.55, 0.05, 0.3, 0.4, 0.04);
  // přístřešek vlevo: hnědé sloupky, plochá červená krytina, pod ním sdílená kola, vpředu nástěnka
  const X0 = -0.7,
    X1 = 2.9;
  for (const x of [X0 + 0.15, X1 - 0.15]) {
    d('k', '#3b2219', x, 1.25, 2.75, 0.13, 2.5, 0.13);
    d('k', '#3b2219', x, 1.35, 0.2, 0.13, 2.7, 0.13);
    d('k', '#3b2219', x, 2.58, 1.45, 0.1, 0.14, 2.9);
  }
  d('k', '#3b2219', (X0 + X1) / 2, 2.5, 2.75, X1 - X0, 0.15, 0.12);
  const r = 0.16,
    f = M.clone().multiply(new THREE.Matrix4().makeRotationX(r).setPosition((X0 + X1) / 2, 2.86, 1.6));
  dil(o, 'k', '#7a3228', 0, 0, 0, X1 - X0 + 0.5, 0.07, 3.5, f);
  dil(o, 'k', '#3b2219', 0, -0.06, 0, X1 - X0 + 0.4, 0.05, 3.4, f);
  for (let i = 0; i < 9; i++) dil(o, 'k', '#8d3d31', 0, 0.045, -1.6 + i * 0.4, X1 - X0 + 0.5, 0.03, 0.05, f);
  d('k', '#4a2c20', (X0 + X1) / 2, 0.45, 2.8, X1 - X0 - 0.4, 0.75, 0.08);
  d('k', '#8f9698', (X0 + X1) / 2, 1.42, 2.8, X1 - X0 - 0.4, 1.05, 0.08);
  for (let i = 0; i < 4; i++) {
    d('k', '#f2f1ec', X0 + 0.62 + i * 0.79, 1.42, 2.86, 0.7, 0.9, 0.03);
    for (let j = 0; j < 3; j++)
      d(
        'k',
        ['#c9d3d6', '#dfd3b8', '#d0c9d8'][(i + j) % 3],
        X0 + 0.45 + i * 0.79 + (j % 2) * 0.33,
        1.65 - j * 0.2,
        2.88,
        0.24,
        0.26,
        0.01,
      );
  }
  const kol = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const k = vec('kolo', '#2b63b8');
    k.position.set(0.15 + i * 0.55, 0, 1.05);
    k.rotation.set(0, Math.PI / 2 + 0.12, 0);
    kol.add(k);
  }
  kol.applyMatrix4(M);
  scene.add(kol);
  zblizka.push([kol, M.elements[12], M.elements[14], 60]);
  // zídka z tvárnic a bílá skříň vpravo
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 9; i++)
      d(
        'k',
        ['#6b4d42', '#5e433a', '#75564a'][(i * 2 + j) % 3],
        w + 0.05,
        0.2 + j * 0.4,
        0.5 + i * 0.5 + (j ? 0.12 : 0),
        0.36,
        0.38,
        0.46,
      );
  d('k', '#dedbd0', w - 0.1, 0.6, 5.6, 0.45, 1.25, 1.1);
  d('k', '#c9c6bb', w - 0.1, 1.25, 5.6, 0.6, 0.08, 1.25);
  for (const s of [0, 0.55]) {
    d('v', '#57504a', w - 1.15 + s, 0.17, 0.4, 0.17, 0.34, 0.17);
    d(new THREE.IcosahedronGeometry(1, 1), '#4f7a45', w - 1.15 + s, 0.5, 0.4, 0.2, 0.26, 0.2);
  }
  // červená zámková dlažba před vchodem, po terénu
  const v = new THREE.Vector3(),
    bodt = (x, z) => {
      v.set(x, 0, z).applyMatrix4(M);
      return [x, vyska(v.x, v.z) + 0.035 - RADY0, z];
    },
    N = 8,
    Z = 6.4;
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < N; j++) {
      const x = i * 1.72 - 0.6,
        z = (j * Z) / N;
      poly(
        M,
        [bodt(x, z + Z / N), bodt(x + 1.72, z + Z / N), bodt(x + 1.72, z), bodt(x, z)],
        ['#a56a5a', '#9c6152', '#a87060'][(i * 5 + j * 3) % 3],
      );
    }
  // překážky: nástěnka, skříň a zídka
  for (const [x, z, q] of [
    [0, 2.8, 0.45],
    [1.1, 2.8, 0.45],
    [2.2, 2.8, 0.45],
    [w - 0.1, 5.6, 0.65],
    [w + 0.05, 1, 0.45],
    [w + 0.05, 2.2, 0.45],
    [w + 0.05, 3.4, 0.45],
    [w + 0.05, 4.5, 0.45],
  ]) {
    v.set(x, 0, z).applyMatrix4(M);
    navesK.push([v.x, v.z, q]);
  }
}
