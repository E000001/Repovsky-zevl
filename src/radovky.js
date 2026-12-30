// ---------- řadovky čp. 239–245, domy čp. 176, 180, 183 a křižovatka u severní zastávky ----------
// Tvary podle půdorysů RÚIAN a ortofota ČÚZK, vzhled průčelí podle pracovního pohledu z ulice.
// Řadovky mají vlastní souřadnice: u podél ulice na sever, v od uliční čáry do hloubky.
const RADR = Math.atan2(0.961, 0.2767),
  radB = (u, v) => [-258.9 + u * 0.2767 - v * 0.961, -2.7 - u * 0.961 - v * 0.2767],
  radU = (x, z) => [(x + 258.9) * 0.2767 - (z + 2.7) * 0.961, -(x + 258.9) * 0.961 - (z + 2.7) * 0.2767];
// čp.: [index domu, půdorys v u,v]
const RADY = {
  245: [5, [14.5, 0, 8.5, 0, 8.5, 1.6, 0, 1.6, 0, 12.8, 6.4, 12.8, 6.4, 14.1, 14.5, 14.1]],
  244: [6, [0, 0, -6, 0, -6, 1.6, -14.5, 1.6, -14.5, 12.9, -8.2, 12.9, -8.2, 14.2, 0, 14.2]],
  243: [8, [-14.5, 0, -20.7, 0, -20.7, 1.6, -28.9, 1.6, -28.9, 10.8, -22.5, 10.8, -22.5, 14.4, -14.5, 14.4]],
  242: [1, [-28.9, 0.3, -35, 0.3, -35, 1.8, -43.4, 1.8, -43.4, 10.6, -36.9, 10.6, -36.9, 14.3, -28.9, 14.3]],
  241: [4, [-43.4, 0.3, -48.6, 0.3, -48.6, 1.8, -57.9, 1.8, -57.9, 13, -53, 13, -53, 14.4, -43.4, 14.4]],
  240: [365, [-57.9, 0.5, -64.2, 0.5, -64.2, 2, -72.4, 2, -72.4, 12.6, -67.5, 12.6, -67.5, 13, -57.9, 13]],
  239: [366, [-72.4, 0.8, -78.3, 0.8, -78.3, 2.3, -87.4, 2.3, -87.4, 11.4, -80.4, 11.4, -80.4, 14.8, -72.4, 14.8]],
};
// asfaltová plocha křižovatky a ostrůvek se smrky
const KRIZP = [
    [144, -264.5],
    [147.6, -262.4],
    [151, -261],
    [163, -256.8],
    [175, -251.8],
    [174, -249],
    [163, -250.5],
    [158.6, -244.4],
    [147.8, -246.6],
    [144, -247],
  ],
  OSTR = [
    [139, -298],
    [140.4, -290.6],
    [143.5, -282.4],
    [145.4, -281],
    [147.2, -282.2],
    [153.2, -294],
    [150.6, -298],
    [144, -301],
    [139, -298],
  ],
  PLOT176 = [
    [368.1, -228.1],
    [352.6, -230.1],
    [345.6, -231],
  ],
  PLOT180 = [
    [403.2, -224.6],
    [398.4, -225.7],
    [368.1, -228.2],
  ];
function radovkyData() {
  for (const c in RADY) {
    const [n, P] = RADY[c],
      p = [];
    for (let i = 0; i < P.length; i += 2) p.push(...radB(P[i], P[i + 1]));
    const y = vyska(...radB((P[0] + P[8]) / 2, 0));
    D.domy[n] = [0, y, y + 6.6, y + 6.7, p, 2, []];
    D.fas[n] = [0];
  }
  D.domy[321][3] = 7.7;
  // čp. 176: průčelí je užší, vpravo vzadu stojí garáž; pod zastřešením bazénu nic neroste
  {
    const [x, z, r] = STAV[183],
      b = (u, w) => [x + Math.cos(r) * u + Math.sin(r) * w, z - Math.sin(r) * u + Math.cos(r) * w];
    D.domy[183][4] = [[0, 0], [0, -15.3], [9.6, -15.3], [9.6, -14], [12.4, -14], [12.4, -6], [9.6, -6], [9.6, 0]].flatMap(q => b(...q)); // prettier-ignore
    const bazen = q => !uvPoly([b(-7.4, -15), b(6.4, -15), b(6.4, -23.4), b(-7.4, -23.4)].flat(), q[0], q[1]);
    D.kere = D.kere.filter(bazen);
    D.stromy = D.stromy.filter(bazen);
  }
  // vjezd na rohu ve skutečnosti není
  D.brany = D.brany.filter(q => Math.hypot(q[0] - 150.7, q[1] + 265.9) > 1);
  const vRade = (x, z, a, b) => (([u, v]) => u > -88.5 && u < 15.5 && v > a && v < b)(radU(x, z));
  D.kere = D.kere.filter(q => !vRade(q[0], q[1], -11, 16) && !uvPoly(KRIZP.flat(), q[0], q[1]));
  D.stromy = D.stromy.filter(q => !vRade(q[0], q[1], -11, 15) && !uvPoly(OSTR.flat(), q[0], q[1]));
  for (const [x, z, h] of [
    [145.2, -285.6, 7.4],
    [146.2, -291.8, 8.2],
    [142.6, -294.6, 7],
    [148.6, -296.4, 6.4],
    [142.6, -297.8, 6.8],
  ])
    D.stromy.push([x, z, h, 1.9, 0x33482f, 1]);
  D.stromy.push([153, -265.6, 4.4, 1.9, 0x87964a]);
  D.ploty = D.ploty.filter(q => {
    const x = (q[2] + q[5]) / 2,
      z = (q[4] + q[7]) / 2;
    if (vRade(x, z, -7.5, -1)) return false;
    // zděné ploty čp. 176 a 180 se staví zvlášť
    if (x > 345 && x < 403 && z > -231.5 && z < -224.2 && 'ZWN'.includes(q[0]) && Math.abs(q[7] - q[4]) < 1) return false;
    // zahradu čp. 180 lemuje na východě a severu vysoký živý plot
    if (q[0] == 'N' && ((x > 398 && x < 403.2 && z > -258 && z < -224) || (x > 366 && x < 394.5 && z > -262 && z < -258.5)))
      return false;
    if (x > 149.5 && x < 151.8 && z > -273.5 && z < -264) return false;
    if (q[0] == 'H' && x > 150 && x < 171 && z > -263 && z < -255) q[0] = 'N';
    return true;
  });
  // čp. 180: živý plot, vjezd bez keřů, velký strom a keře u předsíně podle ortofota
  const ZIV = [
    [403.4, -225.4],
    [401.3, -240],
    [399.2, -256.4],
    [393, -258.2],
    [385, -259.7],
    [368, -261.9],
  ];
  for (let i = 1; i < ZIV.length; i++) {
    const [a, b] = ZIV[i - 1],
      [c, d] = ZIV[i],
      n = Math.ceil(Math.hypot(c - a, d - b) / 2.5),
      b_ = k => {
        const x = a + ((c - a) * k) / n,
          z = b + ((d - b) * k) / n;
        return [x, vyska(x, z), z];
      };
    for (let k = 0; k < n; k++) D.ploty.push(['H', 0, ...b_(k), ...b_(k + 1), { h: 2.6 }]);
  }
  const zahr = q => q[0] > 383 && q[0] < 405 && q[1] > -259.5 && q[1] < -224.8;
  D.kere = D.kere.filter(q => !zahr(q));
  D.stromy = D.stromy.filter(q => !zahr(q) && !(q[0] > 376 && q[0] < 384 && q[1] > -232 && q[1] < -226));
  D.kere.push([389.8, -229.3, 2.4, 0x4f7038], [394.6, -230.4, 2.7, 0x45662f], [386.2, -229.9, 1.6, 0x5f7f3f]);
  D.stromy.push([379.2, -231, 6.8, 3.9, 0x4c6d35]);
  for (let i = 1; i < OSTR.length; i++) {
    const [a, b] = OSTR[i - 1],
      [c, d] = OSTR[i];
    D.ploty.push(['J', 0, a, vyska(a, b), b, c, vyska(c, d), d]);
  }
  // obrubník: roh s chodníkem u bílého plotu a úzký chodník podél zahrady
  D.obrub = D.obrub.filter(q => {
    const x = (q[0] + q[3]) / 2,
      z = (q[2] + q[5]) / 2;
    return !(x > 143.5 && x < 176 && z > -267 && z < -246);
  });
  const K = [
    [146.2, -267],
    [146.3, -265],
    [147.6, -262.6],
    [151, -261.2],
    [163, -256.9],
    [176, -251.4],
  ];
  for (let i = 1; i < K.length; i++) {
    const n = Math.ceil(Math.hypot(K[i][0] - K[i - 1][0], K[i][1] - K[i - 1][1]) / 2),
      b = k => {
        const x = K[i - 1][0] + ((K[i][0] - K[i - 1][0]) * k) / n,
          z = K[i - 1][1] + ((K[i][1] - K[i - 1][1]) * k) / n;
        return [x, vyska(x, z), z];
      };
    for (let k = 0; k < n; k++) D.obrub.push([...b(k), ...b(k + 1)]);
  }
  // vedlejší ulice ústí dál od svodidel
  for (const l of D.ulice)
    for (let i = 0; i < l.length; i += 2)
      for (const [x, z, Z] of [
        [147.07, -258.22, -259.4],
        [151.85, -256.88, -258.4],
        [156.64, -255.55, -256.5],
      ])
        if (Math.hypot(l[i] - x, l[i + 1] - z) < 0.1) l[i + 1] = Z;
}
function radovky({ o, poly, dum_, obdel, okno, okap, svod, valba, komin }) {
  const mat = (M, x, y, z, r = 0) => M.clone().multiply(new THREE.Matrix4().makeRotationY(r).setPosition(x, y, z)),
    nat = (M, x, y, z, r) => M.clone().multiply(new THREE.Matrix4().makeRotationZ(r).setPosition(x, y, z)),
    k = (M, b, ...a) => dil(o, 'k', b, ...a, M),
    AN = '#30353a',
    // čtyři stěny kolem matice levého předního rohu
    kolem = (M, W, H, ok, hr) => ({
      M,
      W,
      H,
      ok,
      hr,
      S: [M, mat(M, W, 0, 0, Math.PI / 2), mat(M, W, 0, -H, Math.PI), mat(M, 0, 0, -H, -Math.PI / 2)],
      D: [W, H, W, H],
    }),
    // sedlová střecha s hřebenem do hloubky, t < 1 dává polovalbu; včetně štítů
    sedlo = ({ M, S, W, H, ok, hr }, e, b, lem, zed, t = 1, rv = 1.5, kry = 'd') => {
      const s = (hr - ok) / (W / 2),
        y0 = ok - e * s,
        xl = (W / 2) * t,
        yt = ok + (hr - ok) * t;
      for (const i of [0, 2])
        poly(
          S[i],
          t < 1
            ? [
                [0, ok, 0],
                [W, ok, 0],
                [W - xl, yt, 0],
                [xl, yt, 0],
              ]
            : [
                [0, ok, 0],
                [W, ok, 0],
                [W / 2, hr, 0],
              ],
          zed,
        );
      for (const p of [0, 1]) {
        const X = u => (p ? W - u : u),
          P = [
            [X(-e), y0, e],
            [X(-e), y0, -H - e],
            [X(xl), yt, -H - e],
          ];
        if (t < 1) P.push([W / 2, hr, -H + rv], [W / 2, hr, -rv]);
        P.push([X(xl), yt, e]);
        poly(M, p ? P.reverse() : P, b, kry);
        okap(M, X(-e) - 0.01, X(-e) + 0.01, y0, -H / 2, lem);
        k(M, lem, X(-e), y0, -H / 2, 0.13, 0.13, H + 2 * e);
        const L = Math.hypot(xl + e, yt - y0),
          a = Math.atan2(yt - y0, xl + e) * (p ? -1 : 1);
        for (const z of [e, -H - e]) k(nat(M, X((xl - e) / 2), (y0 + yt) / 2 - 0.08, z, a), lem, 0, 0, 0, L, 0.22, 0.07);
      }
      if (t < 1)
        for (const [m, w] of [
          [M, W],
          [S[2], W],
        ])
          poly(
            m,
            [
              [xl, yt, e],
              [w - xl, yt, e],
              [w / 2, hr, -rv],
            ],
            b,
            kry,
          );
    },
    // plocha položená na terén, rohy v souřadnicích obce
    dlazba = (P, b, h = 0.05) => {
      const [A, B, C, E] = P,
        n = Math.max(1, Math.ceil(Math.hypot(B[0] - A[0], B[1] - A[1]) / 2)),
        m = Math.max(1, Math.ceil(Math.hypot(E[0] - A[0], E[1] - A[1]) / 2)),
        q = (i, j) => {
          const f = [0, 1].map(
            t => (A[t] * (1 - i / n) + (B[t] * i) / n) * (1 - j / m) + ((E[t] * (1 - i / n) + (C[t] * i) / n) * j) / m,
          );
          return [f[0], vyska(...f) + h, f[1]];
        };
      for (let i = 0; i < n; i++)
        for (let j = 0; j < m; j++) poly(new THREE.Matrix4(), [q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1)], b);
    },
    dlR = (u0, u1, v0, v1, b, h) => dlazba([radB(u0, v0), radB(u1, v0), radB(u1, v1), radB(u0, v1)], b, h);

  // ---------- řadovky ----------
  {
    const BI = '#e9e7e1',
      SE = '#77747b',
      HN = '#968d88',
      SV = '#cbc6bd',
      OMI = '#d8d3c8',
      VR = '#3c4147',
      KAM = '#3b3a3d';
    let M;
    const dum = c => {
        const y = D.domy[RADY[c][0]][1];
        M = new THREE.Matrix4().makeRotationY(RADR).setPosition(-258.9, y, -2.7);
      },
      // hranol u0–u1, v0–v1 s tmavým oplechováním atiky
      hr = (u0, u1, v0, v1, h, b) => {
        const q = kolem(mat(M, u0, 0, -v0), u1 - u0, v1 - v0);
        q.S.forEach((m, i) => obdel(m, 0, -0.6, q.D[i], h, 0, b));
        const y = h - 0.18;
        poly(
          q.M,
          [
            [0, y, 0],
            [q.W, y, 0],
            [q.W, y, -q.H],
            [0, y, -q.H],
          ],
          '#a7a49e',
        );
        q.S.forEach((m, i) => k(m, '#4b4d50', q.D[i] / 2, h + 0.02, -0.12, q.D[i] + 0.08, 0.07, 0.32));
        return q;
      },
      ok_ = (u0, u1, y0, y1, v, n = 1) => okno(mat(M, 0, 0, -v), (u0 + u1) / 2, y0, u1 - u0, y1 - y0, AN, n),
      deska = (u0, u1, y0, y1, v, b, t = 0.04) => k(M, b, (u0 + u1) / 2, (y0 + y1) / 2, -v, u1 - u0, y1 - y0, t),
      vrata = (u0, u1, v) => {
        deska(u0, u1, 0, 2.25, v, VR, 0.06);
        for (const y of [0.56, 1.12, 1.68]) deska(u0, u1, y - 0.012, y + 0.012, v, '#565b60', 0.09);
      },
      dvere = (u0, u1, v, b = AN) => {
        deska(u0, u1, 0, 2.25, v, b, 0.08);
        deska(u0 + 0.12, u0 + 0.38, 0.3, 2.05, v, '#8c9ba3', 0.11);
      },
      striska = (u0, u1, v) => k(M, '#4a4d51', (u0 + u1) / 2, 2.62, -v + 0.55, u1 - u0, 0.14, 1.3),
      // zahradní strana: posuvné dveře dole, okna nahoře
      vzadu = (u0, u1, v) => {
        const m = mat(M, u1, 0, -v, Math.PI),
          w = u1 - u0;
        okno(m, w * 0.4, 0.1, Math.min(3.4, w * 0.5), 2.2, AN, 2, 0);
        for (const f of [0.28, 0.74]) okno(m, w * f, 3.9, 1.3, 1.4, AN, 1);
      },
      pilir = (u, b) => {
        const [x, z] = radB(u, -4.3),
          m = new THREE.Matrix4().makeRotationY(RADR).setPosition(x, vyska(x, z), z);
        k(m, b, 0, 0.75, 0, 1.7, 1.7, 0.45);
        k(m, '#a39a8c', 0, 1.62, 0, 1.82, 0.08, 0.56);
        if (b == '#96594a') for (let y = 0.15; y < 1.6; y += 0.16) k(m, '#c3a795', 0, y, 0.005, 1.71, 0.018, 0.46);
        k(m, '#e4e5e1', -0.35, 1.05, 0.22, 0.38, 0.7, 0.04);
        k(m, '#e4e5e1', 0.35, 1.05, 0.22, 0.62, 0.7, 0.04);
        plotPridej(...radB(u - 0.85, -4.3), ...radB(u + 0.85, -4.3), 1.7);
      },
      popel = u => {
        const [x, z] = radB(u, -4),
          m = new THREE.Matrix4().makeRotationY(RADR).setPosition(x, vyska(x, z), z);
        k(m, SE, 0, 0.5, 0.45, 2.1, 1.1, 0.16);
        for (const s of [-1, 1]) k(m, SE, s * 0.97, 0.5, -0.1, 0.16, 1.1, 1.1);
        k(m, '#c9c5bb', 0, 1.08, 0.45, 2.2, 0.07, 0.26);
        for (const s of [-1, 1]) k(m, '#25292b', s * 0.45, 0.52, -0.1, 0.56, 1, 0.6);
        plotPridej(...radB(u - 1.05, -4.4), ...radB(u + 1.05, -4.4), 1.1);
      };
    // 245 a 244 jsou stejné, 244 je o 14,5 m jižněji
    for (const [c, s] of [
      [245, 0],
      [244, -14.5],
    ]) {
      dum(c);
      hr(s, s + 6.4, 1.6, 12.8, 3.45, SE);
      deska(s + 3.35, s + 6.4, -0.5, 1.85, 1.6, BI);
      ok_(s + 1.5, s + 3.35, 0.75, 1.95, 1.6, 2);
      k(M, '#f3f3f0', s + 5.3, 1.05, -1.56, 0.75, 1, 0.05);
      hr(s + 6.4, s + 8.52, 1.6, 14.1, 6.35, BI);
      deska(s + 7.05, s + 8.5, 0, 5.8, 1.6, SE);
      dvere(s + 7.15, s + 8.35, 1.58);
      ok_(s + 7.15, s + 8.05, 3.4, 5.65, 1.58);
      hr(s + 8.5, s + 14.5, 0, 14.15, 6.6, BI);
      deska(s + 10.35, s + 10.85, 2.1, 3.4, 0, SE);
      ok_(s + 10.35, s + 10.85, 3.4, 5.6, 0);
      ok_(s + 10.35, s + 10.85, 0.05, 2.1, 0);
      deska(s + 12.25, s + 13.9, 0.05, 4.1, 0, SE);
      ok_(s + 12.25, s + 13.9, 4.1, 5.55, 0, 2);
      ok_(s + 12.25, s + 13.9, 0.8, 2.2, 0, 2);
      vzadu(s + 8, s + 14.5, 14.15);
      dlR(s + 0.2, s + 14.3, -4.7, 1.6, '#a19c94');
      dlR(s + 10.8, s + 14.2, -4.6, -1.6, '#7c7d4c', 0.08);
      pilir(s + 5.2, '#96594a');
      popel(s + 9.9);
    }
    dum(243);
    hr(-28.9, -22.5, 1.6, 10.8, 3.45, HN);
    ok_(-27.2, -24.9, 1.15, 2.2, 1.6, 2);
    hr(-22.5, -20.68, 1.6, 14.35, 6.2, HN);
    dvere(-21.75, -20.75, 1.58);
    ok_(-21.85, -20.8, 3.7, 5, 1.58);
    hr(-20.7, -14.5, 0, 14.4, 6.6, BI);
    vrata(-17.9, -15.6, 0);
    ok_(-19.7, -18.55, 3.25, 4.65, 0);
    ok_(-17.15, -15.95, 4.05, 5.5, 0);
    vzadu(-22, -14.5, 14.4);
    for (const v of [5, 8.2]) okno(mat(M, -22.5, 0, -14.35, -Math.PI / 2), 14.35 - v, 4.1, 1.1, 1.3, AN, 1);
    dlR(-28.7, -25.4, -4.7, 1.6, '#a8a29a');
    dlR(-22.4, -20.4, -4.7, 1.6, '#aaa49c');
    dlR(-18.2, -14.8, -4.7, 0, '#aaa49c');
    pilir(-24.2, '#8f8f93');
    dum(242);
    hr(-43.4, -36.9, 1.8, 10.6, 3.4, SV);
    deska(-43.2, -36.95, 0, 2.35, 1.8, KAM, 0.06);
    vrata(-42.1, -39.6, 1.76);
    hr(-36.9, -28.9, 1.8, 14.3, 6.5, SV);
    dvere(-36.6, -35.5, 1.78);
    striska(-37.8, -35, 1.8);
    for (const u of [-35.2, -32.4, -30.6]) ok_(u - 0.45, u + 0.45, 3.75, 5.2, 1.8);
    hr(-35, -28.92, 0.3, 1.8, 3.5, SV);
    deska(-33.7, -29.9, 0.75, 2.3, 0.3, KAM, 0.06);
    ok_(-33.7, -32.9, 0.75, 2.3, 0.28);
    ok_(-30.9, -29.9, 0.75, 2.3, 0.28);
    deska(-34.95, -28.95, 3.55, 4.4, 0.34, '#c3cacb', 0.03);
    deska(-34.98, -28.92, 4.4, 4.46, 0.34, '#90989a', 0.06);
    for (const u of [-34.95, -28.97]) k(M, '#c3cacb', u, 3.98, -1.07, 0.03, 0.85, 1.45);
    vzadu(-36.9, -28.9, 14.3);
    dlR(-43.2, -39.4, -4.7, 1.8, '#a8a29a');
    dlR(-37.6, -35.4, -4.6, 1.8, '#a8a29a');
    pilir(-38.9, '#c9c7c1');
    dum(241);
    hr(-57.9, -53, 1.8, 13, 3.4, SE);
    vrata(-56.8, -54.2, 1.78);
    hr(-53, -48.58, 1.8, 14.3, 6.2, BI);
    dvere(-51.6, -50.2, 1.78);
    striska(-52.8, -48.6, 1.8);
    ok_(-51.6, -49.8, 3.75, 5.1, 1.8, 2);
    hr(-48.6, -43.4, 0.3, 14.4, 6.6, BI);
    ok_(-47.5, -44.7, 4.15, 5.65, 0.3, 3);
    ok_(-47.8, -46, 0.85, 2.2, 0.3, 2);
    vzadu(-52, -43.4, 14.4);
    dlR(-57.7, -53.9, -4.7, 1.8, '#a8a29a');
    dlR(-52, -50, -4.6, 1.8, '#b2ada4');
    pilir(-53, SE);
    dum(240);
    hr(-72.4, -67.5, 2, 12.6, 3.4, OMI);
    vrata(-71.2, -68.7, 1.98);
    hr(-67.5, -64.18, 2, 13, 6.2, BI);
    dvere(-66.4, -65.2, 1.98);
    striska(-67.4, -64.3, 2);
    ok_(-67, -65.2, 3.75, 5.1, 2, 2);
    hr(-64.2, -57.9, 0.5, 13.05, 6.6, BI);
    ok_(-63.9, -61.9, 4.1, 5.5, 0.5, 2);
    ok_(-60, -59.1, 4.1, 5.5, 0.5);
    ok_(-63.6, -61.9, 1.75, 2.3, 0.5);
    ok_(-61, -58.9, 1, 2.3, 0.5, 2);
    vzadu(-67.5, -57.9, 13.05);
    dlR(-72.2, -68.6, -4.7, 2, '#a8a29a');
    dlR(-66.6, -65, -4.7, 2, '#b2ada4');
    pilir(-67.6, '#96594a');
    dum(239);
    hr(-87.4, -80.4, 2.3, 11.4, 3.3, OMI);
    ok_(-86.4, -85, 1.1, 2.3, 2.3);
    ok_(-83.6, -82.2, 1.5, 2.3, 2.3);
    dvere(-81.5, -80.4, 2.28, '#4a5057');
    hr(-80.4, -72.4, 2.3, 14.8, 6.4, OMI);
    ok_(-76.4, -74.7, 3.85, 5.2, 2.3, 2);
    hr(-78.3, -72.42, 0.8, 2.35, 3.45, OMI);
    ok_(-77.7, -76.7, 0.8, 2.2, 0.8);
    vrata(-75.9, -73, 0.78);
    vzadu(-80.4, -72.4, 14.8);
    dlR(-76.2, -72.8, -4.7, 0.8, '#a8a29a');
    dlR(-81.8, -79.6, -4.7, 2.3, '#b2ada4');
    pilir(-82.4, '#96594a');
    // fotovoltaika na čp. 241 a 243
    dum(241);
    for (let i = 0; i < 3; i++) k(M, '#27303f', -48.4, 6.25 + 0.38, -4.6 - i * 1.7, 7, 0.06, 1.55);
    dum(243);
    for (let i = 0; i < 5; i++) k(M, '#27303f', -17.6, 6.78, -3.6 - i * 2, 5.6, 0.06, 1.7);
    // ploty: čp. 242 šedé tvárnice a světlé dílce, čp. 241 bílá podezdívka a tmavé dílce
    for (const [u0, u1, b, d, hl, sl] of [
      [-38, -28.9, '#6b696b', '#b9c0c1', 1.25, '#6b696b'],
      [-52.1, -43.6, '#d5d1c7', '#3a3e42', 1.4, '#3a3e42'],
    ]) {
      const usek = (a, c, n) => {
        for (let i = 0; i < n; i++) {
          const f = t => [0, 1].map(j => a[j] + ((c[j] - a[j]) * t) / n),
            A = f(i),
            B = f(i + 1),
            L = Math.hypot(B[0] - A[0], B[1] - A[1]),
            x = (A[0] + B[0]) / 2,
            z = (A[1] + B[1]) / 2,
            m = new THREE.Matrix4().makeRotationY(Math.atan2(A[1] - B[1], B[0] - A[0])).setPosition(x, vyska(x, z), z);
          k(m, b, 0, 0.1, 0, L, 0.6, 0.26);
          for (let y = 0.5; y < hl; y += 0.14) k(m, d, 0, y, 0, L - 0.2, 0.1, 0.04);
          k(m, sl, -L / 2, hl / 2, 0, sl == b ? 0.4 : 0.1, hl + 0.2, sl == b ? 0.4 : 0.1);
          if (i == n - 1) k(m, sl, L / 2, hl / 2, 0, sl == b ? 0.4 : 0.1, hl + 0.2, sl == b ? 0.4 : 0.1);
        }
        plotPridej(...a, ...c, hl);
      };
      usek(radB(u0, -4.5), radB(u1, -4.5), 4);
      usek(radB(u1, -4.5), radB(u1, -0.2), 2);
    }
    // stání, červená dlažba přes ulici, žlutobílý obrubník naproti
    for (const u of [11.8, 7, -5.4, -10.6, -22.2, -57.9, -63.3, -68.7, -81]) {
      dlR(u - 0.07, u + 0.07, -6.8, -4.8, '#dddcd5');
      dlR(u - 0.45, u + 0.45, -6.92, -6.8, '#dddcd5');
    }
    dlR(-33.8, -31, -10.8, -6.2, '#8a5a4e');
    for (let u = -88; u < 15; u += 1.25) {
      const [x, z] = radB(u, -11.25);
      k(new THREE.Matrix4().makeRotationY(RADR).setPosition(x, vyska(x, z), z), '#b59a45', 0, 0, 0, 1.02, 0.24, 0.22);
    }
  }

  // ---------- čp. 176: světle zelený dům s arkýřem a balkonem ----------
  {
    const q = kolem(dum_(183).M, 9.6, 15.3, 4.15, 7),
      { M, S, D: d, W, H, ok } = q,
      ZE = '#d5e2a4',
      HN = '#4d3527',
      DR = '#6d452e';
    S.forEach((m, i) => {
      obdel(m, 0, -0.6, d[i], ok, 0, ZE);
      obdel(m, 0, -0.6, d[i], 0.3, 0.04, '#9a9484');
    });
    sedlo(q, 0.75, '#54453f', HN, ZE);
    // arkýř přes levou polovinu průčelí
    const A = [
      [0.1, 0],
      [1.3, 1.35],
      [3.6, 1.35],
      [4.75, 0],
    ];
    for (let i = 1; i < 4; i++) {
      const [a, b] = A[i - 1],
        [c, e] = A[i],
        m = mat(M, a, 0, b, Math.atan2(b - e, c - a)),
        L = Math.hypot(c - a, e - b);
      obdel(m, 0, -0.6, L, 2.95, 0, ZE);
      okno(m, L / 2, 0.95, i == 2 ? 1.25 : 0.75, 1.25, '#eceeea', i == 2 ? 2 : 1);
    }
    poly(
      M,
      [
        [0.1, 2.95, 0],
        [1.3, 2.95, 1.35],
        [3.6, 2.95, 1.35],
        [4.75, 2.95, 0],
      ],
      '#a39a8c',
    );
    // střední pilíř do štítu, balkon v celé šířce
    k(M, ZE, W / 2, 4.7, 0.4, 0.4, 4.1, 0.8);
    k(M, '#a39a8c', W * 0.75, 2.88, 0.55, W / 2, 0.16, 1.2);
    for (const [a, b] of [
      [0.7, W / 2 - 0.2],
      [W / 2 + 0.2, W - 0.7],
    ]) {
      for (let x = a; x <= b; x += 0.17) k(M, DR, x, 3.5, 1.2, 0.12, 0.95, 0.04);
      k(M, DR, (a + b) / 2, 3.98, 1.2, b - a + 0.1, 0.08, 0.1);
      k(M, DR, (a + b) / 2, 3.1, 1.2, b - a + 0.1, 0.08, 0.06);
    }
    okno(M, 3.4, 3.05, 1.7, 2.1, '#eceeea', 2, 0);
    okno(M, W - 3.4, 3.05, 1.5, 2.1, '#5c3b28', 2, 0);
    k(M, '#3e2a20', W - 2.4, 1.15, 0.03, 1, 2.3, 0.1);
    okno(M, W - 4.5, 0.95, 0.5, 1.3, '#eceeea', 1);
    for (const x of [3, 9.5]) okno(S[3], x, 0.95, 1.2, 1.35, '#eceeea');
    okno(S[3], 6.2, 0.1, 1.5, 2.2, '#eceeea', 2, 0);
    okno(S[3], 12.6, 0.95, 0.7, 1.35, '#eceeea', 1);
    okno(S[1], 3, 0.95, 1.1, 1.35, '#eceeea');
    for (const x of [3.4, 8]) okno(S[2], x, 0.95, 1.4, 1.35, '#eceeea');
    komin(M, W / 2 - 0.9, q.hr + 0.1, -H * 0.62, '#c9bfae');
    // garáž vpravo pod protaženou střechou, předsazená za průčelí
    {
      const s = (q.hr - ok) / (W / 2),
        y = x => ok - (x - W) * s,
        x1 = 12.4,
        z0 = -6,
        z1 = -14,
        za = W + 0.75,
        ve = x1 + 0.35;
      poly(M, [[W, -0.6, z0], [x1, -0.6, z0], [x1, y(x1), z0], [W, ok, z0]], ZE); // prettier-ignore
      poly(M, [[x1, -0.6, z0], [x1, -0.6, z1], [x1, y(x1), z1], [x1, y(x1), z0]], ZE); // prettier-ignore
      poly(M, [[x1, -0.6, z1], [W, -0.6, z1], [W, ok, z1], [x1, y(x1), z1]], ZE); // prettier-ignore
      poly(M, [[za, y(za), z0 + 0.5], [ve, y(ve), z0 + 0.5], [ve, y(ve), z1 - 0.4], [za, y(za), z1 - 0.4]], '#54453f', 'd'); // prettier-ignore
      const a = Math.atan(s),
        L = (ve - W) / Math.cos(a);
      for (const z of [z0 + 0.5, z1 - 0.4]) k(nat(M, (W + ve) / 2, y((W + ve) / 2) - 0.1, z, -a), HN, 0, 0, 0, L, 0.22, 0.07);
      k(M, HN, ve, y(ve) - 0.02, (z0 + z1) / 2, 0.12, 0.12, z0 - z1 + 0.9);
      k(M, '#4a2f28', W + 1.4, 1.08, z0 + 0.03, 2.35, 2.16, 0.08);
      for (let i = 1; i < 5; i++) k(M, '#3a241f', W + 1.4, i * 0.43, z0 + 0.075, 2.35, 0.02, 0.02);
      k(M, '#e8e8e2', W + 1.4, 2.6, z0 + 0.05, 0.14, 0.26, 0.1);
      svod(M, W, 4, HN);
    }
    // panely a střešní okno
    for (const [x, z, a, b, u] of [
      [2.5, -7.6, 3.3, 8, 1],
      [6.9, -6.9, 1.7, 7.8, -1],
    ]) {
      // prettier-ignore
      const s = (q.hr - ok) / (W / 2),
        m = nat(M, x, q.hr - Math.abs(x - W / 2) * s + 0.14, z, u * Math.atan(s)),
        n = Math.round(b / 1.1);
      k(m, '#8e959b', 0, 0, 0, a, 0.07, b);
      for (let i = 0; i < n; i++) k(m, '#1d2735', 0, 0.02, ((i + 0.5) / n - 0.5) * b, a - 0.06, 0.07, b / n - 0.05);
    }
    // prosklené zastřešení bazénu za domem: rovná část a půlkruh k západu
    {
      const cx = -3.1,
        cz = -19.1,
        R = 3.5,
        x1 = 5.6,
        v = 2.1,
        h = 3,
        P = [[x1, R]]; // prettier-ignore
      for (let i = 0; i <= 6; i++) P.push([cx - R * Math.sin((i / 6) * Math.PI), R * Math.cos((i / 6) * Math.PI)]);
      P.push([x1, -R]);
      for (let i = 0; i < P.length; i++) {
        const [a, b] = P[i],
          [c, e] = P[(i + 1) % P.length],
          L = Math.hypot(c - a, e - b),
          n = Math.max(1, Math.round(L / 1.5)),
          m = mat(M, a, 0, cz + b, Math.atan2(-(e - b), c - a));
        for (const [y0, y1, c_] of [
          [-0.3, 0.25, '#e8e8e4'],
          [0.25, v, '#a9c0c6'],
        ]) {
          // prettier-ignore
          const Q = [[0, y0, 0], [L, y0, 0], [L, y1, 0], [0, y1, 0]]; // prettier-ignore
          poly(m, Q, c_);
          poly(m, Q.slice().reverse(), c_);
        }
        for (const y of [0.25, 1.2, v]) k(m, '#f3f4f1', L / 2, y, 0, L, 0.09, 0.1);
        for (let j = 0; j <= n; j++) k(m, '#f3f4f1', (L * j) / n, v / 2, 0, 0.09, v, 0.1);
        if (i < P.length - 1) {
          // střecha ke hřebeni, u půlkruhu do jednoho bodu
          const T = [[a, v, cz + b], [c, v, cz + e], [Math.max(c, cx), h, cz], [Math.max(a, cx), h, cz]], // prettier-ignore
            t = T[2][0] == T[3][0] ? T.slice(0, 3) : T;
          poly(M, t, '#cfdcde');
          poly(M, t.slice().reverse(), '#cfdcde');
          for (let j = 0; j <= n; j++) {
            const f = j / n,
              A = new THREE.Vector3(a + (c - a) * f, v + 0.03, cz + b + (e - b) * f),
              B = new THREE.Vector3(Math.max(cx, A.x), h + 0.03, cz),
              q_ = new THREE.Matrix4().lookAt(B, A, new THREE.Vector3(0, 1, 0)).setPosition(A.clone().add(B).multiplyScalar(0.5));
            k(M.clone().multiply(q_), '#f3f4f1', 0, 0, 0, 0.07, 0.06, A.distanceTo(B));
          }
        }
        const w = (x, z) => new THREE.Vector3(x, 0, z).applyMatrix4(M),
          A = w(a, cz + b),
          B = w(c, cz + e);
        plotPridej(A.x, A.z, B.x, B.z, 2.4);
      }
      k(M, '#f3f4f1', (cx + x1) / 2, h + 0.04, cz, x1 - cx, 0.1, 0.12);
      poly(M, [[x1, v, cz + R], [x1, v, cz - R], [x1, h, cz]], '#a9c0c6'); // prettier-ignore
      poly(M, [[x1, h, cz], [x1, v, cz - R], [x1, v, cz + R]], '#a9c0c6'); // prettier-ignore
    }
  }

  // ---------- čp. 183: krémový dům s polovalbou, arkýřem a garážovým křídlem ----------
  {
    const q = dum_(198),
      { M, S, D: d, W, H, ok } = q,
      KR = '#e3d8bd',
      TA = '#b4694c',
      BI = '#e6e4dc',
      DR = '#3f2c26';
    S.forEach((m, i) => obdel(m, 0, -0.6, d[i], ok, 0, KR));
    sedlo(q, 0.7, TA, BI, KR, 0.72, 1.3);
    const A = [
      [0.4, 0],
      [1.5, 1.4],
      [4, 1.4],
      [5.1, 0],
    ];
    for (let i = 1; i < 4; i++) {
      const [a, b] = A[i - 1],
        [c, e] = A[i],
        m = mat(M, a, 0, b, Math.atan2(b - e, c - a)),
        L = Math.hypot(c - a, e - b);
      obdel(m, 0, -0.6, L, 3.05, 0, KR);
      okno(m, L / 2, 0.9, i == 2 ? 1.4 : 0.8, 1.45, '#eceeea', i == 2 ? 2 : 1);
    }
    poly(
      M,
      [
        [0.4, 3.05, 0],
        [1.5, 3.05, 1.4],
        [4, 3.05, 1.4],
        [5.1, 3.05, 0],
      ],
      '#a39a8c',
    );
    k(M, '#b9ae98', 6.6, 2.98, 0.45, 3.4, 0.16, 0.95);
    const zab = (x0, z0, x1, z1) => {
      const L = Math.hypot(x1 - x0, z1 - z0),
        m = mat(M, x0, 0, z0, Math.atan2(z0 - z1, x1 - x0));
      for (let x = 0.07; x < L; x += 0.17) k(m, DR, x, 3.6, 0, 0.12, 0.95, 0.04);
      k(m, DR, L / 2, 4.08, 0, L, 0.08, 0.09);
    };
    zab(0.4, 0.1, 1.5, 1.4);
    zab(1.5, 1.4, 4, 1.4);
    zab(4, 1.4, 5.1, 0.9);
    zab(5.1, 0.9, 8.2, 0.9);
    okno(M, 3.7, 3.15, 1.6, 2, '#eceeea', 2, 0);
    okno(M, 6.6, 3.15, 1.6, 2, '#eceeea', 2, 0);
    okno(M, 6, 0.9, 0.5, 1.45, '#eceeea', 1);
    // vchod v rohu
    k(M, '#8d8474', 8.9, 1.2, 0.02, 1.5, 2.4, 0.08);
    k(M, '#cfd0ca', 9, 1.05, 0.06, 0.95, 2.1, 0.06);
    for (const x of [3.5, 9, 13]) okno(S[3], x, 0.9, 1.3, 1.4, '#eceeea');
    okno(S[1], 3.6, 0.9, 1.3, 1.4, '#eceeea');
    for (const x of [3, 7]) okno(S[2], x, 0.9, 1.3, 1.4, '#eceeea');
    for (const z of [-5.5, -8]) {
      const a = Math.atan2(q.hr - ok, W / 2),
        m = nat(M, W - 2.6, ok + 2.6 * Math.tan(a) + 0.05, z, -a);
      k(m, '#5b5f60', 0, 0, 0, 1.2, 0.1, 0.85);
      k(m, '#8ea4b0', 0, 0.03, 0, 1.02, 0.1, 0.67);
    }
    komin(M, W / 2 - 0.6, q.hr + 0.2, -H * 0.6, '#a5583c');
    svod(M, W - 0.1, ok, BI);
    const g = kolem(mat(M, 14.55, 0, -6.9, Math.PI / 2), 9.6, 4.8, 2.7, 4.7);
    g.S.forEach((m, i) => i != 2 && obdel(m, 0, -0.6, g.D[i], g.ok, 0, KR));
    sedlo(g, 0.55, TA, BI, KR);
    for (const x of [2.2, 4.8, 7.4]) okno(g.M, x, 0.9, 1.1, 1.3, '#eceeea');
    k(g.S[3], '#33302e', 2.3, 1.1, 0.02, 3, 2.2, 0.06);
  }

  // ---------- čp. 180: oranžový bungalov s prosklenou předsíní pod štítem ----------
  {
    const { M } = dum_(220),
      OR = '#cf9e78',
      ZL = '#dcc7a0',
      TA = '#544f4b',
      KR = '#e2d7bf',
      DR = '#6b4631',
      ok = 3,
      s = 0.49,
      e = 0.6,
      p = D.domy[220][4],
      I = M.clone().invert(),
      P = [];
    for (let i = 0; i < p.length; i += 2) P.push(new THREE.Vector3(p[i], 0, p[i + 1]).applyMatrix4(I));
    for (let i = 0; i < P.length; i++) {
      const a = P[i],
        b = P[(i + 1) % P.length];
      poly(
        M,
        [
          [b.x, -0.6, b.z],
          [a.x, -0.6, a.z],
          [a.x, ok, a.z],
          [b.x, ok, b.z],
        ].reverse(),
        (a.x + b.x) / 2 > 14.6 ? ZL : OR,
      );
    }
    valba(kolem(mat(M, -0.9, 0, -2.7), 17.2, 12.4, ok, ok + 6.8 * s), e, 6.4, 6.4, TA, 'd');
    // křídlo s valbou dopředu
    const kr = (m, W, H, st = 0) => {
      const h = ok + (W / 2 + e) * s,
        A = [-e, ok, e],
        B = [W + e, ok, e],
        R = [W / 2, h, st ? e : -W / 2],
        Z = [W / 2, h, -H];
      if (st)
        poly(m, [[0, ok - 0.1, 0], [W, ok - 0.1, 0], [W / 2, h - e * s, 0]], OR); // prettier-ignore
      else poly(m, [A, B, R], TA, 'd');
      poly(m, [B, [W + e, ok, -H], Z, R], TA, 'd');
      poly(m, [[-e, ok, -H], A, R, Z], TA, 'd');
      k(m, '#5a4334', W / 2, ok - 0.02, e, W + 2 * e, 0.13, 0.12);
      for (const x of [-e, W + e]) k(m, '#5a4334', x, ok - 0.02, (e - H * 0.4) / 2, 0.12, 0.13, H * 0.4 + e);
    };
    kr(M, 6.1, 9);
    kr(mat(M, 8.7, 0, -22.8, Math.PI), 6.8, 11, 1);
    kr(mat(M, 15.3, 0, -16.5, Math.PI), 4.4, 6);
    for (const x of [1.7, 4.6]) okno(M, x, 0.5, 0.8, 1.8, DR, 1);
    // štít předsíně
    {
      const x0 = 5.9,
        x1 = 13.7,
        z = 1.2,
        xs = 9.8,
        h = ok + 4.4 * 0.6,
        y0 = ok - 0.05;
      for (const q of [0, 1]) {
        const X = q ? x1 + 0.5 : x0 - 0.5,
          R = [
            [X, y0, z],
            [X, y0, -8],
            [xs, h, -8],
            [xs, h, z],
          ];
        poly(M, q ? R.reverse() : R, TA, 'd');
        const L = Math.hypot(4.4, h - y0),
          a = Math.atan2(h - y0, 4.4) * (q ? -1 : 1);
        // dřevěný podhled přesahu
        poly(M, [[X, y0 - 0.06, z], [X, y0 - 0.06, -2.6], [xs, h - 0.06, -2.6], [xs, h - 0.06, z]], '#8a5b3d'); // prettier-ignore
        poly(M, [[X, y0 - 0.07, z], [X, y0 - 0.07, -2.6], [xs, h - 0.07, -2.6], [xs, h - 0.07, z]].reverse(), '#8a5b3d'); // prettier-ignore
        k(nat(M, (X + xs) / 2, (y0 + h) / 2 + 0.02, z + 0.06, a), '#d9cdb8', 0, 0, 0, L, 0.14, 0.06);
        for (const w of [z, z - 1.6]) k(nat(M, (X + xs) / 2, (y0 + h) / 2 - 0.16, w, a), DR, 0, 0, 0, L, 0.26, 0.14);
        dil(o, 'v', KR, q ? x1 - 0.2 : x0 + 0.2, 1.2, z - 0.5, 0.26, 3.6, 0.26, M);
        k(M, DR, q ? x1 - 0.1 : x0 + 0.1, ok - 0.15, -0.8, 0.2, 0.24, 3.8);
      }
      const G = '#56656c',
        zg = -2.62;
      poly(
        M,
        [
          [x0 + 0.2, 0, zg],
          [x1 - 0.2, 0, zg],
          [x1 - 0.2, ok, zg],
          [xs, h - 0.15, zg],
          [x0 + 0.2, ok, zg],
        ],
        G,
      );
      for (const x of [x0 + 0.2, 7.8, 9.1, 10.5, 11.8, x1 - 0.2]) {
        const y = Math.min(h - 0.2, ok + (3.9 - Math.abs(x - xs)) * 0.6);
        k(M, DR, x, y / 2, zg + 0.04, 0.14, y, 0.12);
      }
      for (const y of [2.3, ok]) k(M, DR, xs, y, zg + 0.04, 7.6, 0.14, 0.12);
    }
    const V = kolem(mat(M, 15.27, 0, -2.7), 0.1, 14, ok, ok);
    for (const x of [1.8, 9.5]) okno(V.S[1], x, 0.9, 1, 1.4, DR, 1);
    okno(mat(M, 0, 0, -2.7), 14.5, 0.7, 0.85, 1.6, DR, 1);
    svod(mat(M, 0, 0, -2.7), 15.15, ok, '#b9b4aa');
    // komíny z bílých cihel s plechovou stříškou
    for (const [x, y, z] of [
      [5.1, 6.5, -8.2],
      [8.1, 6.4, -4.4],
      [7.1, 6.9, -14.9],
    ]) {
      // prettier-ignore
      komin(M, x, y, z, '#ded9cc');
      for (let i = 0; i < 5; i++) k(M, '#b4afa5', x, y - 0.2 + i * 0.19, z, 0.76, 0.02, 0.61);
      for (const q of [-1, 1]) k(M, '#33363a', x + q * 0.3, y + 0.95, z, 0.04, 0.3, 0.4);
      for (const q of [-1, 1]) k(nat(M, x + q * 0.2, y + 1.14, z, q * -0.35), '#33363a', 0, 0, 0, 0.46, 0.04, 0.6);
    }
    // solární panely: střed, rozměr po spádu a podél okapu, sklon
    for (const [x, y, z, a, b, u] of [
      [11.9, ok + (14.2 - 11.9) * 0.6, -1.9, 2.1, 4.6, -Math.atan(0.6)],
      [3.45, ok + (3.45 - 1.3) * s, -19.4, 3.3, 5.6, Math.atan(s)],
      [7.35, ok + (9.3 - 7.35) * s, -19.6, 1.7, 5, -Math.atan(s)],
      [1.3, ok + 2.8 * 0.476, -8.9, 2.3, 2.8, Math.atan(0.476)],
    ]) {
      const m = nat(M, x, y + 0.12, z, u),
        n = Math.round(b / 1.1);
      k(m, '#8e959b', 0, 0, 0, a, 0.07, b);
      for (let i = 0; i < n; i++) k(m, '#1d2735', 0, 0.02, ((i + 0.5) / n - 0.5) * b, a - 0.06, 0.07, b / n - 0.05);
    }
    // dlážděný vjezd a dvůr, chodník před plotem
    for (const [b, ...P] of [
      ['#8b867d', [396.9, -226], [402.6, -225], [401, -236.5], [398, -236.5]],
      ['#8b867d', [398.2, -236.5], [401, -236.5], [399.9, -246], [396.9, -246]],
      ['#8b867d', [396.3, -246], [399.9, -246], [398.7, -255.8], [391.8, -257.6]],
      ['#8c867b', [403.1, -223], [403.2, -224.4], [398.4, -225.5], [398.4, -224]],
      ['#8c867b', [398.4, -224], [398.4, -225.5], [368.2, -228], [368.2, -226.5]],
    ])
      // prettier-ignore
      dlazba(P, b, 0.06);
    // skříňka se zvonkem na pilířku a dvířka elektroměru ve zdi
    {
      const w = Math.atan2(2.5, 30.2),
        v = (x, z) => new THREE.Matrix4().makeRotationY(-w + 2 * w).setPosition(x, vyska(x, z), z);
      k(v(398.75, -225.4), '#5f6468', 0, 1.05, 0, 0.36, 0.5, 0.2);
      k(v(398.75, -225.4), '#d8dad8', 0, 1.12, 0.11, 0.2, 0.06, 0.02);
      k(v(396.2, -225.7), '#c9936f', 0, 0.62, 0, 0.62, 0.85, 0.06);
    }
  }

  // ---------- zděné ploty z bílých cihel ----------
  const plot = (B, dilce, kryt, vys, dr = '#7e4527', po = 0.17) => {
    // dilce: pole [délka, 'c' zeď | 'p' prkna | 't' svislé tyčky]
    let i = 0,
      zb = 0;
    const U = [];
    for (let j = 1; j < B.length; j++) U.push([B[j - 1], B[j], Math.hypot(B[j][0] - B[j - 1][0], B[j][1] - B[j - 1][1])]);
    const L = U.reduce((a, q) => a + q[2], 0),
      bod = s => {
        for (const [a, b, l] of U) {
          if (s <= l + 1e-6) return [a[0] + ((b[0] - a[0]) * s) / l, a[1] + ((b[1] - a[1]) * s) / l];
          s -= l;
        }
        return B[B.length - 1];
      };
    while (zb < L - 0.3) {
      const [l, t] = dilce[i++ % dilce.length],
        a = bod(zb),
        b = bod(Math.min(L, zb + l)),
        w = Math.hypot(b[0] - a[0], b[1] - a[1]),
        x = (a[0] + b[0]) / 2,
        z = (a[1] + b[1]) / 2,
        m = new THREE.Matrix4().makeRotationY(Math.atan2(a[1] - b[1], b[0] - a[0])).setPosition(x, vyska(x, z), z);
      if (t == 'c') {
        k(m, '#dedbd2', 0, vys / 2 - 0.1, 0, w, vys + 0.2, 0.34);
        for (let y = 0.12; y < vys; y += 0.14) k(m, '#b4afa5', 0, y, 0, w + 0.005, 0.014, 0.35);
        k(m, kryt, 0, vys + 0.05, 0, w + 0.12, 0.12, 0.5);
      } else {
        k(m, '#c9c5bb', 0, 0.05, 0, w, 0.3, 0.26);
        if (t != 't') for (let y = 0.32; y < vys - 0.05; y += po) k(m, dr, 0, y, 0, w, po - 0.015, 0.05);
        if (t == 'v') {
          for (const u of [-w / 2 + 0.05, 0, w / 2 - 0.05]) k(m, '#a5674a', u, vys / 2 + 0.05, 0.01, 0.07, vys - 0.2, 0.08);
          k(m, '#a5674a', 0, vys - 0.02, 0.01, w, 0.07, 0.08);
        }
        if (t == 't') {
          for (let u = -w / 2 + 0.1; u < w / 2; u += 0.16) k(m, '#6f3f28', u, 0.68, 0, 0.1, 1.05, 0.04);
          for (const y of [0.4, 1]) k(m, '#5b3423', 0, y, -0.04, w, 0.07, 0.04);
        }
      }
      plotPridej(...a, ...b, t == 'c' ? vys : 1.3);
      zb += l;
    }
  };
  plot(
    PLOT176,
    [
      [2.2, 'c'],
      [3.4, 't'],
      [0.9, 'c'],
      [1.1, 't'],
      [1.7, 'c'],
      [3.4, 't'],
      [3.3, 'c'],
      [2.4, 't'],
      [3, 'c'],
    ],
    '#5d443a',
    1.25,
  );
  plot(
    PLOT180,
    [
      [0.9, 'c'],
      [3.5, 'v'],
      [0.75, 'c'],
      [1.1, 'p'],
      [4.2, 'c'],
      [2, 'p'],
      [0.6, 'c'],
      [6, 'c'],
      [2.6, 'p'],
      [6, 'c'],
    ],
    '#aeaaa0',
    1.45,
    '#79614d',
    0.21,
  );

  // ---------- křižovatka u severní zastávky ----------
  // dům se střechou z plechu a omšelou omítkou, přístavek s červenou střechou
  {
    const q = dum_(54),
      { M, S, D: d, ok } = q,
      CE = '#b4542f';
    S.forEach((m, i) => {
      obdel(m, 0, 2.6, d[i], ok, 0, '#bda282');
      obdel(m, 0, -0.6, d[i], 2.6, 0, i ? '#a99a86' : '#b39a7b');
      obdel(m, 0, -0.6, d[i], 0.7, 0.04, '#8f8b84');
    });
    // oprýskaná místa
    for (const [x, y, w, h] of [
      [2.6, 3.1, 0.9, 0.35],
      [3.2, 2.7, 0.5, 0.25],
      [6.2, 4.1, 0.4, 0.3],
      [1, 2.3, 0.6, 0.3],
      [5.9, 2.5, 0.7, 0.22],
    ])
      k(M, '#c78f68', x, y, 0.005, w, h, 0.02);
    valba(q, 0.55, 2.7, 2.7, '#8f8a84', 'd');
    for (let i = 0; i < 4; i++) okap(S[i], -0.55, d[i] + 0.55, ok - 0.03, 0.55, CE);
    svod(M, 6.85, ok, CE);
    k(M, '#ecebe4', 1.6, 3.95, 0.04, 0.95, 1.25, 0.08);
    okno(M, 4.6, 3.35, 1.7, 1.2, '#eceeea', 2);
    okno(M, 4.7, 0.95, 1.6, 1.15, '#eceeea', 2);
    for (const x of [1.6, 4]) okno(S[1], x, 3.35, 1, 1.2, '#eceeea');
    const p = dum_(272),
      N = p.M,
      W = p.W,
      H = p.H,
      y = p.ok,
      h = p.hr;
    p.S.forEach((m, i) => obdel(m, 0, -0.6, p.D[i], y, 0, '#a5a199'));
    const RD = '#a5422f',
      A = [-0.35, y, 0.45],
      B = [W, y, 0.45],
      C = [W, h, -1.9],
      E = [1.1, h, -1.9],
      F = [W, y, -H],
      G = [-0.35, y, -H];
    poly(N, [A, B, C, E], RD);
    poly(N, [G, A, E], RD);
    poly(N, [B, F, C], '#a5a199');
    poly(N, [F, G, E, C], '#cfcac4');
    for (let x = 0.5; x < W; x += 0.6) {
      const a = Math.atan2(h - y, 2.35);
      k(
        N.clone().multiply(new THREE.Matrix4().makeRotationX(a).setPosition(Math.max(x, 0.9), (y + h) / 2 + 0.02, -0.72)),
        '#8a3425',
        0,
        0,
        0,
        0.04,
        0.05,
        2.9,
      );
    }
    okno(N, 2.2, 0.95, 1.8, 1.2, '#eceeea', 3);
    for (const x of [-0.3, -2.1]) {
      k(N, '#dcd8cc', x, 0.6, 0.6, 0.55, 1.5, 0.55);
      k(N, '#8f7b66', x, 1.38, 0.6, 0.68, 0.1, 0.68);
    }
  }
  // dlouhý bílý dům s břidlicovou střechou a polovalbou
  {
    const q = dum_(43),
      { M, S, D: d, W, H, ok } = q,
      BI = '#e6e2d5',
      HN = '#4a3327';
    S.forEach((m, i) => {
      obdel(m, 0, -0.6, d[i], ok, 0, BI);
      obdel(m, 0, -0.6, d[i], 0.45, 0.04, '#b9b2a2');
    });
    sedlo(q, 0.45, '#665a55', '#55443c', BI, 0.75, 1.3);
    const pa = (m, x, y, w, h, n) => {
      k(m, '#d6d0c0', x, y + h / 2, 0.01, w + 0.36, h + 0.36, 0.05);
      okno(m, x, y, w, h, HN, n);
    };
    for (const x of [2, 5.6, 8, 11.4]) pa(S[3], x, 1.05, x < 3 ? 1.5 : 1, 1.4, x < 3 ? 2 : 1);
    for (const x of [3, 7, 11]) pa(S[1], x, 1.05, 1.1, 1.4, 2);
    for (const x of [3.2, 4.9]) okno(M, x, 4.35, 0.85, 1.45, HN, 1);
    for (const x of [1.6, 5]) pa(M, x, 1.05, 1, 1.4, 1);
    k(M, HN, 6.8, 1.1, 0.03, 0.95, 2.2, 0.1);
    const a = Math.atan2(q.hr - ok, W / 2);
    for (const z of [-3.4, -6.6, -10])
      for (const p of [0, 1]) {
        const m = nat(M, p ? W - 1.9 : 1.9, ok + 1.9 * Math.tan(a) + 0.05, z, p ? -a : a);
        k(m, '#5b5f60', 0, 0, 0, 1.2, 0.1, 0.8);
        k(m, '#a5bac5', 0, 0.03, 0, 1.02, 0.1, 0.62);
      }
    komin(M, W / 2 + 0.4, q.hr + 0.2, -5, '#7a5a48');
    komin(M, W / 2 + 0.4, q.hr + 0.2, -7.6, '#7a5a48');
  }
  // obecní garáž za čekárnou: atika, hnědá vrata, před ní kontejnery
  {
    const { M, S, D: d, W, H, ok } = dum_(321),
      BE = '#e6cda9';
    S.forEach((m, i) => {
      obdel(m, 0, -0.6, d[i], ok, 0, BE);
      k(m, '#a9907a', d[i] / 2, ok + 0.03, -0.12, d[i] + 0.1, 0.08, 0.34);
    });
    poly(
      M,
      [
        [0, ok - 0.25, 0],
        [W, ok - 0.25, 0],
        [W, ok - 0.4, -H],
        [0, ok - 0.4, -H],
      ],
      '#7f4f45',
    );
    k(M, '#4d2f25', 8.15, 1.3, 0.02, 2.7, 2.6, 0.08);
    for (let i = 1; i < 14; i++) k(M, '#3e251d', 6.8 + i * 0.193, 1.3, 0.045, 0.02, 2.56, 0.05);
    dil(
      o,
      'v',
      '#22345e',
      0,
      0,
      0,
      0.27,
      0.03,
      0.34,
      M.clone().multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(8.1, 3.05, 0.04)),
    );
    k(M, '#e8e6df', 8.1, 3.1, 0.07, 0.24, 0.24, 0.02);
    const kont = (x, z, b, vi) => {
      const v = new THREE.Vector3(x, 0, z).applyMatrix4(M),
        m = M.clone().setPosition(v.x, vyska(v.x, v.z), v.z);
      k(m, b, 0, 0.68, 0, 1.25, 0.95, 0.9);
      k(m, vi, 0, 1.24, 0, 1.33, 0.2, 1);
      k(m, vi, 0, 1.36, -0.12, 1.2, 0.08, 0.7);
      k(m, '#f1f0ea', 0, 0.8, 0.46, 0.4, 0.3, 0.02);
      for (const s of [-1, 1]) for (const t of [-1, 1]) k(m, '#22262a', s * 0.5, 0.1, t * 0.33, 0.1, 0.2, 0.2);
      plotPridej(v.x - 0.5, v.z, v.x + 0.5, v.z, 1.4);
    };
    kont(0.2, 1.6, '#8a9190', '#6f7776');
    kont(1.4, 0.8, '#e2b52a', '#eec43a');
    kont(2.8, 0.8, '#e2b52a', '#eec43a');
    kont(4.2, 0.8, '#e2b52a', '#eec43a');
    kont(5.6, 0.8, '#2b57b8', '#3163c8');
  }
  // betonová svodidla se šikmými pruhy
  {
    const a = [149.75, -255.9],
      b = [148.4, -248.2];
    for (const t of [0.25, 0.75]) {
      const x = a[0] + (b[0] - a[0]) * t,
        z = a[1] + (b[1] - a[1]) * t,
        m = new THREE.Matrix4().makeRotationY(Math.atan2(a[1] - b[1], b[0] - a[0])).setPosition(x, vyska(x, z), z),
        L = 3.84,
        ZL = '#cda73c';
      const R = [
        [0.32, 0],
        [0.32, 0.12],
        [0.16, 0.38],
        [0.1, 0.92],
      ];
      for (const s of [1, -1])
        for (let i = 1; i < 4; i++) {
          const [z0, y0] = R[i - 1],
            [z1, y1] = R[i],
            P = [
              [(-s * L) / 2, y0, s * z0],
              [(s * L) / 2, y0, s * z0],
              [(s * L) / 2, y1, s * z1],
              [(-s * L) / 2, y1, s * z1],
            ];
          poly(m, P, ZL);
        }
      for (const s of [1, -1])
        poly(
          m,
          (P => (s > 0 ? P : P.reverse()))(
            [0.32, 0.16, 0.1, -0.1, -0.16, -0.32].map((w, i) => [(s * L) / 2, [0, 0.38, 0.92, 0.92, 0.38, 0][i], w]),
          ),
          ZL,
        );
      k(m, ZL, 0, 0.93, 0, L, 0.03, 0.2);
      for (let i = 0; i < 9; i++)
        for (const s of [1, -1])
          poly(
            m,
            (P => (s > 0 ? P : P.reverse()))([
              [-1.8 + i * 0.42, 0.74, s * 0.135],
              [-1.6 + i * 0.42, 0.74, s * 0.135],
              [-1.42 + i * 0.42, 0.93, s * 0.112],
              [-1.62 + i * 0.42, 0.93, s * 0.112],
            ]),
            '#26272a',
          );
    }
    plotPridej(...a, ...b, 0.95);
  }
  // roh: bílý plot, kůlna, sloup se svítilnou, dej přednost v jízdě
  {
    dlazba(
      [
        [146.4, -266.6],
        [150.6, -270],
        [152.6, -263],
        [147.7, -262.7],
      ],
      '#a9a398',
      0.06,
    );
    dlazba(
      [
        [147.7, -262.8],
        [152.6, -263],
        [163.4, -258.6],
        [163, -257],
      ],
      '#8f8a83',
      0.06,
    );
    dlazba(
      [
        [146.6, -266],
        [147.6, -266],
        [148.4, -263.4],
        [147.6, -262.9],
      ],
      '#8a5a4e',
      0.075,
    );
    const a = [150.2, -269.4],
      b = [150.9, -264.6],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      r = Math.atan2(a[1] - b[1], b[0] - a[0]),
      m = new THREE.Matrix4().makeRotationY(r).setPosition(a[0], vyska(...a), a[1]);
    for (let i = 0; i < 9; i++) k(m, '#e9e8e3', (i + 0.5) * (L / 9), 0.72, 0, L / 9 - 0.06, 1.25, 0.05);
    plotPridej(...a, ...b, 1.35);
    plotPridej(...b, 152.6, -262.7, 1.3);
    k(
      new THREE.Matrix4().makeRotationY(Math.atan2(-1.9, 1.7)).setPosition(151.75, vyska(151.75, -263.65), -263.65),
      '#8f887b',
      0,
      0.2,
      0,
      2.55,
      0.5,
      0.2,
    );
    const K = kolem(
      new THREE.Matrix4().makeRotationY(Math.atan2(-0.3, 6.6)).setPosition(150.4, vyska(153, -271), -269.7),
      6.4,
      3.4,
      2.2,
      3,
    );
    K.S.forEach((q, i) => obdel(q, 0, -0.4, K.D[i], 2.2, 0, '#a08a72'));
    poly(
      K.M,
      [
        [-0.2, 2.15, 0.25],
        [6.6, 2.15, 0.25],
        [6.6, 3, -1.7],
        [-0.2, 3, -1.7],
      ],
      '#8a7d74',
      't',
    );
    poly(
      K.M,
      [
        [6.6, 2.15, -3.65],
        [-0.2, 2.15, -3.65],
        [-0.2, 3, -1.7],
        [6.6, 3, -1.7],
      ],
      '#8a7d74',
      't',
    );
    for (const s of [1, 3])
      poly(
        K.S[s],
        [
          [0, 2.2, 0],
          [3.4, 2.2, 0],
          [1.7, 3, 0],
        ],
        '#a08a72',
      );
    for (const [p, q] of [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
    ]) {
      const R = [
        [0, 0],
        [6.4, 0],
        [6.4, -3.4],
        [0, -3.4],
      ].map(c => new THREE.Vector3(c[0], 0, c[1]).applyMatrix4(K.M));
      plotPridej(R[p].x, R[p].z, R[q].x, R[q].z, 3);
    }
    const y = vyska(150.1, -263.4),
      P = new THREE.Matrix4().makeRotationY(-0.5).setPosition(150.1, y, -263.4);
    dil(o, 'v', '#75695d', 0, 4.2, 0, 0.15, 8.6, 0.15, P);
    k(P, '#5c5249', 0, 7.9, 0, 1.5, 0.1, 0.1);
    dil(o, 'v', '#c3c8c8', -0.55, 3.8, 0.3, 0.07, 7.6, 0.07, P);
    k(P, '#c3c8c8', -0.95, 7.55, 0.3, 0.9, 0.12, 0.2);
    plotPridej(150, -263.4, 150.2, -263.4, 9);
    // značka je čelem k přijíždějícím z vedlejší ulice
    const Z = new THREE.Matrix4().makeRotationY(Math.PI / 2 - 0.35).setPosition(154.6, vyska(154.6, -260.9), -260.9);
    const od = znOd();
    znTyc('v', '#9aa0a0', 0, 0, 0.035, 2.9, Z);
    const tr = (R, z, b) => {
      const V = new THREE.Vector3(),
        c = barva(b);
      for (const [x, y] of [[0, 2.55 - R], [R * 0.87, 2.55 + R / 2], [-R * 0.87, 2.55 + R / 2]]) {
        znO.p.push(...V.set(x, y, z).applyMatrix4(Z).toArray());
        znO.no.push(...V.set(0, 0, 1).transformDirection(Z).toArray());
        znO.c.push(c.r, c.g, c.b);
      }
    }; // prettier-ignore
    tr(0.5, 0.05, '#c22a2a');
    tr(0.3, 0.06, '#f0efe9');
    tr(0.5, 0.04, '#8f9494');
    dil(znO, 'k', '#f0efe9', 0, 1.82, 0.05, 0.52, 0.34, 0.02, Z);
    dil(znO, 'k', '#22262a', 0, 1.82, 0.065, 0.36, 0.07, 0.01, Z);
    znHotova(154.6, -260.9, od);
    sloupky.push([154.6, -260.9]);
  }
  vila({ o, poly, komin, mat, k });
  ctyri({ o, poly, dum_, valba, okno, okap, svod, komin, kolem, sedlo, dlazba, mat, nat, k });
}
