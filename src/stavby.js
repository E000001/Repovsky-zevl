// ---------- stavby podle volných fotek z Wikimedia Commons (Juandev, 2015, CC BY-SA 3.0; jen předloha, zdroj v README) ----------
// číslo domu: [levý přední roh x, z, úhel průčelí, šířka, hloubka, zem, okap, hřeben]; tyto domy vynechá domy()
const STAV = {
  62: [33.7, 25.45, 0, 18.9, 11.4, 5.3, 13.5, 17.5], // žlutá budova s tabulí (na Commons „škola“)
  89: [-5.1, 55.7, Math.atan2(2.3, -11.1), 11.34, 7.8, 5.5, 10.3, 14.9], // bílý dům s okrovými šambránami
  131: [247.9, -237.3, Math.atan2(-0.4, 12.7), 12.71, 10.45, 3.4, 8.7, 12.8], // cihlový dům
  // podle pohledu z ulice, staví je radovky()
  183: [347.9, -236.7, Math.atan2(1.3, 11.5), 11.57, 15.3, 3.3, 6.8, 11.2], // čp. 176
  220: [382.7, -231.5, Math.atan2(0.8, 6), 16, 23, 3.5, 6.5, 9.9], // čp. 180
  198: [422.9, -227.2, Math.atan2(-1.6, 9.5), 9.9, 16.3, 3.5, 6.9, 11], // čp. 183
  54: [135.9, -262.2, Math.atan2(7, 0.4), 7, 5.75, 3.5, 8.6, 10.6], // omšelý dům u křižovatky
  272: [135.6, -258.1, Math.atan2(4.1, 0.3), 4.1, 5.8, 3.6, 6.2, 8.4], // jeho přístavek
  43: [134.8, -253, Math.atan2(1.3, -8), 8.1, 13.37, 3.6, 7.2, 11.6], // dlouhý bílý dům proti čekárně
  321: [158.3, -244.1, Math.atan2(2.2, -10.1), 10.3, 8.05, 3.4, 7.7, 7.7], // obecní garáž
  329: [145.6, -246, Math.atan2(-6.7, -1.5), 6.87, 2.55, 3.7, 6.1, 6.6], // dřevěná čekárna v severní části
};
for (const c in RADY) STAV[RADY[c][0]] = [];
function stavby() {
  const G_ = new THREE.Group(),
    o = { p: [], c: [] },
    T_ = { t: { p: [], u: [], c: [] }, d: { p: [], u: [], c: [] }, c: { p: [], u: [], c: [] } };
  scene.add(G_);
  // mnohoúhelník: bez textury do o, s texturou v metrech do T_[m]
  const poly = (M, P, b, m) => {
    const V = P.map(q => new THREE.Vector3(...q).applyMatrix4(M)),
      n = V[1].clone().sub(V[0]).cross(V[2].clone().sub(V[0])).normalize(),
      c = barva(b);
    if (!m) o.no ??= [];
    const s = new THREE.Vector3(n.z, 0, -n.x).normalize(),
      t = new THREE.Vector3().crossVectors(n, s);
    if (t.y < 0) t.negate();
    for (let i = 1; i < V.length - 1; i++)
      for (const q of [V[0], V[i], V[i + 1]]) {
        const k = m ? T_[m] : o;
        k.p.push(q.x, q.y, q.z);
        k.c.push(c.r, c.g, c.b);
        if (m) k.u.push(q.dot(s) / (m == 'c' ? 1.04 : 2.4), q.dot(t) / (m == 'c' ? 0.6 : 2.4));
        else k.no?.push(n.x, n.y, n.z);
      }
  };
  // čtyři stěny domu: x zleva doprava při pohledu zvenku, y nahoru, z ven
  const dum_ = n => {
    const [x, z, r, W, H, zem, ok, hr] = STAV[n],
      M = new THREE.Matrix4().makeRotationY(r).setPosition(x, zem, z),
      f = (a, u, w) => M.clone().multiply(new THREE.Matrix4().makeRotationY(a).setPosition(u, 0, w));
    return {
      M,
      S: [M, f(Math.PI / 2, W, 0), f(Math.PI, W, -H), f(-Math.PI / 2, 0, -H)],
      D: [W, H, W, H],
      W,
      H,
      ok: ok - zem,
      hr: hr - zem,
    };
  };
  const obdel = (M, x0, y0, x1, y1, z, b, m) =>
    poly(
      M,
      [
        [x0, y0, z],
        [x1, y0, z],
        [x1, y1, z],
        [x0, y1, z],
      ],
      b,
      m,
    );
  // okno: rám, křídla, záclona; střed x, spodek y
  const okno = (M, x, y, w, h, ram = '#e9ebe8', k = 2, par = 1) => {
    const d = (...a) => dil(o, ...a, M);
    d('k', ram, x, y + h / 2, 0, w, h, 0.1);
    const s = (w - 0.07) / k;
    for (let i = 0; i < k; i++) {
      const X = x - w / 2 + 0.035 + s * (i + 0.5);
      d('k', '#34424b', X, y + h / 2, 0.035, s - 0.07, h - 0.14, 0.06);
      d('k', '#c9cfcd', X, y + h * 0.64, 0.04, s - 0.09, h * 0.62, 0.06);
    }
    if (par) d('k', '#8d8a83', x, y - 0.04, 0.07, w + 0.14, 0.06, 0.2);
  };
  const okap = (M, x0, x1, y, z, b) => dil(o, 'k', b, (x0 + x1) / 2, y, z, x1 - x0, 0.13, 0.14, M);
  const svod = (M, x, y, b) => dil(o, 'v', b, x, y / 2, 0.07, 0.055, y, 0.055, M);
  // valbová střecha s hřebenem podél průčelí
  const valba = (q, e, h1, h2, b, kry = 't') => {
    const { M, W, H, ok, hr } = q,
      A = [-e, ok, e],
      B = [W + e, ok, e],
      C = [W + e, ok, -H - e],
      E = [-e, ok, -H - e],
      R = [h1, hr, -H / 2],
      Q = [W - h2, hr, -H / 2];
    poly(M, [A, B, Q, R], b, kry);
    poly(M, [B, C, Q], b, kry);
    poly(M, [C, E, R, Q], b, kry);
    poly(M, [E, A, R], b, kry);
    poly(M, [A, E, C, B], '#7d7468');
  };
  const komin = (M, x, y, z, b = '#8a5a46') => {
    dil(o, 'k', b, x, y, z, 0.75, 1.5, 0.6, M);
    dil(o, 'k', '#77706a', x, y + 0.78, z, 0.9, 0.1, 0.75, M);
  };

  // --- žlutá budova: žlutá pole, lososové lizény, sokl, stříška nad vchodem, siréna
  {
    const q = dum_(62),
      LOS = '#e2b494',
      ZL = '#efdf97',
      { M, S, D, ok } = q;
    S.forEach((m, i) => {
      const w = D[i];
      obdel(m, 0, -0.6, w, ok, 0, LOS);
      obdel(m, 0, -0.6, w, 0.62, 0.05, '#a7a3a8');
      obdel(m, 0.95, 0.62, w - 0.95, ok - 1.15, 0.03, ZL);
      dil(o, 'k', '#dcae8f', w / 2, ok - 0.14, 0.12, w + 0.3, 0.28, 0.3, m);
    });
    obdel(M, 5.4, ok - 1.2, 12.1, ok - 0.3, 0.035, ZL);
    dil(o, 'k', '#d9c884', 12.1, (ok + 0.3) / 2, 0.03, 0.06, ok - 0.9, 0.06, M);
    for (const x of [2.1, 4.3, 6.5]) okno(M, x, 1.5, 1.05, 1.55);
    for (const x of [11.3, 13.6, 16.3]) okno(M, x, 1.5, 1.2, 1.55);
    for (const x of [2.1, 4.3, 6.5, 9]) okno(M, x, 4.75, 1.05, 1.8);
    const d = (...a) => dil(o, ...a, M);
    d('k', '#6b4a35', 9, 1.45, 0.03, 1.5, 2.3, 0.12);
    for (const s of [-1, 1]) d('k', '#b9c4c6', 9 + s * 0.36, 1.6, 0.08, 0.5, 1.7, 0.06);
    d('k', '#d9cfae', 9, 3.02, 0.75, 2.9, 0.14, 1.6);
    d('k', '#6d5038', 9, 3.12, 0.75, 3, 0.05, 1.7);
    for (const s of [-1, 1])
      dil(
        o,
        'k',
        ZL,
        0,
        0,
        0,
        0.14,
        2.75,
        0.5,
        M.clone().multiply(new THREE.Matrix4().makeRotationX(0.22).setPosition(9 + s * 1.2, 1.65, 0.62)),
      );
    d('k', '#a9a59c', 9, 0.1, 0.9, 2.6, 0.4, 1.8);
    d('k', '#b3afa6', 9, -0.05, 2, 2.6, 0.35, 0.5);
    // tabule obce, bez skutečného znaku

    dil(
      o,
      'v',
      '#22345e',
      0,
      0,
      0,
      0.27,
      0.025,
      0.36,
      M.clone().multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(14.95, 2.4, 0.07)),
    );
    d('k', '#e8e6df', 14.95, 2.48, 0.11, 0.24, 0.26, 0.02);
    d('k', '#b23a35', 14.95, 2.2, 0.11, 0.36, 0.1, 0.02);
    d('k', '#4a4541', 3.2, 2.1, 0.05, 0.5, 0.4, 0.04);
    for (const s of [1, 3]) {
      for (const x of [1.8, 4.3, 6.9, 9.5]) okno(S[s], x, 4.75, 1, 1.8);
      for (const x of [1.8, 9.5]) okno(S[s], x, 1.5, 1, 1.55);
    }
    for (const x of [2.4, 5.6, 9, 12.6, 16.2]) for (const y of [1.5, 4.75]) okno(S[2], x, y, 1.05, 1.6);
    valba(q, 0.5, 5.3, 5.3, '#a89a92');
    for (let i = 0; i < 4; i++) okap(S[i], -0.55, D[i] + 0.55, ok - 0.02, 0.55, '#5a4a42');
    svod(M, 18.75, ok, '#6b4a3c');
    svod(M, 0.15, ok, '#6b4a3c');
    // siréna, reproduktor a stožáry
    d('v', '#7d3328', 6.2, 11.2, -3.6, 0.06, 2, 0.06);
    d('v', '#2f3431', 6.2, 12.3, -3.6, 0.26, 0.35, 0.26);
    d('v', '#2f3431', 6.2, 12.55, -3.6, 0.55, 0.1, 0.55);
    d('s', '#d8dad6', 5.8, 11.4, -3.4, 0.27, 0.27, 0.27);
    d('v', '#565b5c', 9.4, 13.2, -5.7, 0.03, 3.2, 0.03);
    d('v', '#565b5c', 11.6, 12.9, -5.7, 0.03, 2.2, 0.03);
    komin(M, 12.8, 11.7, -7.4);
    d('v', '#dfe1dd', 7.1, 3, 2.4, 0.045, 6.2, 0.045);
  }

  // --- bílý dům: bosáž, okrový štít s polovalbou, okna se šambránami a římsou
  {
    const { M, S, D, W, H, ok, hr } = dum_(89),
      OK = '#cf9436',
      BI = '#ece9df',
      t = 0.7,
      yt = ok + (hr - ok) * t,
      xl = (W / 2) * t,
      rv = 1.7,
      e = 0.42;
    S.forEach((m, i) => {
      obdel(m, 0, -0.6, D[i], ok, 0, BI);
      obdel(m, 0, -0.6, D[i], 0.6, 0.05, '#b3aa98');
      for (let y = 1; y < ok - 0.9; y += 0.42) dil(o, 'k', '#cfcbc0', D[i] / 2, y, 0.005, D[i], 0.035, 0.02, m);
      if (i % 2 == 0) {
        const s = i ? -1 : 1;
        poly(
          m,
          [
            [0, ok, 0],
            [W, ok, 0],
            [W - xl, yt, 0],
            [xl, yt, 0],
          ],
          BI,
        );
        poly(
          m,
          [
            [1.45, ok + 0.35, 0.03],
            [W - 1.45, ok + 0.35, 0.03],
            [W - xl - 0.55, yt - 0.3, 0.03],
            [xl + 0.55, yt - 0.3, 0.03],
          ],
          s > 0 ? '#d5a349' : BI,
        );
      }
    });
    const oz = (m, x, y, w, h, rim = 1) => {
      const d = (...a) => dil(o, ...a, m);
      d('k', OK, x, y + h / 2, 0.03, w + 0.44, h + 0.3, 0.1);
      okno(m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, 0.07)), x, y, w, h, '#4e3323', 2, 0);
      dil(o, 'k', '#4e3323', x, y + h * 0.68, 0.15, w, 0.08, 0.06, m);
      d('k', '#b87f2b', x, y - 0.18, 0.1, w + 0.5, 0.12, 0.24);
      if (rim) {
        d('k', OK, x, y + h + 0.32, 0.12, w + 0.7, 0.14, 0.3);
        poly(
          m,
          [
            [x - w / 2 - 0.33, y + h + 0.39, 0.2],
            [x + w / 2 + 0.33, y + h + 0.39, 0.2],
            [x, y + h + 0.68, 0.2],
          ],
          OK,
        );
      }
    };
    for (const x of [2.3, 3.9, 7.4, 9]) oz(M, x, 1.25, 0.95, 1.85);
    for (const x of [4.2, 7.1]) oz(M, x, 5.15, 0.9, 1.75, 0);
    for (const x of [2.2, 5.7]) {
      oz(S[3], x, 1.25, 1, 1.85);
      oz(S[1], x, 1.25, 1, 1.85);
    }
    for (const x of [2.6, 8.6]) okno(S[2], x, 5.15, 0.9, 1.4, '#4e3323');
    // štuková girlanda ve štítu
    for (const [x, y, w, h] of [
      [5.65, 6.75, 0.5, 0.5],
      [5.65, 6.2, 0.22, 0.6],
      [5.15, 6.45, 0.5, 0.1],
      [6.15, 6.45, 0.5, 0.1],
    ])
      dil(o, 'k', '#f3f0e6', x, y, 0.05, w, h, 0.06, M);
    const st = '#8d8079',
      y0 = ok - 0.25;
    for (const s of [0, 1]) {
      const X = u => (s ? W - u : u),
        P = [
          [X(-e), y0, e],
          [X(-e), y0, -H - e],
          [X(xl), yt, -H - e],
          [W / 2, hr, -H + rv],
          [W / 2, hr, -rv],
          [X(xl), yt, e],
        ];
      poly(M, s ? P.reverse() : P, st, 't');
      dil(o, 'k', '#54433b', X(-e), y0 - 0.02, -H / 2, 0.14, 0.13, H + 2 * e, M);
      // červené lemování štítu
      const L = Math.hypot(xl + e, yt - y0),
        u = Math.atan2(yt - y0, xl + e) * (s ? -1 : 1);
      for (const z of [e, -H - e])
        dil(
          o,
          'k',
          '#9a4334',
          0,
          0,
          0,
          L,
          0.24,
          0.07,
          M.clone().multiply(new THREE.Matrix4().makeRotationZ(u).setPosition(X((xl - e) / 2), (y0 + yt) / 2 - 0.12, z)),
        );
    }
    poly(
      M,
      [
        [xl, yt, e],
        [W - xl, yt, e],
        [W / 2, hr, -rv],
      ],
      st,
      't',
    );
    poly(
      M,
      [
        [W - xl, yt, -H - e],
        [xl, yt, -H - e],
        [W / 2, hr, -H + rv],
      ],
      st,
      't',
    );
    for (const z of [e, -H - e]) dil(o, 'k', '#54433b', W / 2, yt - 0.05, z, W - 2 * xl + 0.2, 0.13, 0.12, M);
    komin(M, W / 2 + 0.7, hr + 0.35, -H * 0.55, '#6f4a3c');
    svod(M, 0.12, ok, '#54433b');
    svod(M, W - 0.12, ok, '#54433b');
    // střešní okno do silnice
    {
      const a = Math.atan2(hr - y0, W / 2 + e),
        m = M.clone().multiply(new THREE.Matrix4().makeRotationZ(a).setPosition(1.9, y0 + (1.9 + e) * Math.tan(a) + 0.06, -4.6));
      dil(o, 'k', '#5b5f60', 0, 0, 0, 1.2, 0.1, 0.9, m);
      dil(o, 'k', '#8ea4b0', 0, 0.03, 0, 1.02, 0.1, 0.72, m);
    }
    // zadní přístavek na zbytku půdorysu
    const P = [
      [2.4, -H + 0.05],
      [11, -H + 0.05],
      [11, -H - 2.75],
      [2.4, -H - 2.75],
    ];
    P.forEach((a, i) => {
      const b = P[(i + 1) % 4],
        h = k => (k[1] < -H - 1 ? 2.5 : 3.2);
      poly(
        M,
        [
          [b[0], -0.6, b[1]],
          [a[0], -0.6, a[1]],
          [a[0], h(a), a[1]],
          [b[0], h(b), b[1]],
        ],
        '#ddd8cb',
      );
    });
    poly(
      M,
      [
        [2.2, 3.25, -H],
        [11.2, 3.25, -H],
        [11.2, 2.48, -H - 3],
        [2.2, 2.48, -H - 3],
      ],
      st,
      't',
    );
  }

  // --- cihlový dům: vlevo zděný vikýř přes celou výšku, červené okapy, hnědá okna
  {
    const q = dum_(131),
      { M, S, D, H, ok, hr } = q,
      CE = '#9c3a2c',
      HN = '#4a3327',
      V0 = 0.35,
      V1 = 7,
      yv = ok + 2.6,
      vh = -4.6;
    S.forEach((m, i) => {
      obdel(m, 0, 0.35, D[i], ok, 0, '#ffffff', 'c');
      obdel(m, 0, -0.6, D[i], 0.35, 0.06, '#a69a84');
    });
    valba(q, 0.45, 3.7, 3.2, '#b5968a');
    for (let i = 0; i < 4; i++) okap(S[i], -0.5, D[i] + 0.5, ok - 0.04, 0.5, CE);
    // vikýř: průčelí, šikmé boky a valba do hřebene
    poly(
      M,
      [
        [V0, ok, 0.06],
        [V1, ok, 0.06],
        [V1 - 0.45, yv, 0.06],
        [V0 + 0.35, yv, 0.06],
      ],
      '#ffffff',
      'c',
    );
    poly(
      M,
      [
        [V1 + 0.25, ok, 0.3],
        [V1 + 0.25, ok, vh],
        [V1 - 0.35, yv, vh],
        [V1 - 0.35, yv, 0.3],
      ],
      '#b5968a',
      't',
    );
    poly(
      M,
      [
        [V0 - 0.25, ok, vh],
        [V0 - 0.25, ok, 0.3],
        [V0 + 0.25, yv, 0.3],
        [V0 + 0.25, yv, vh],
      ],
      '#b5968a',
      't',
    );
    const A = [V0, yv, 0.4],
      B = [V1 - 0.15, yv, 0.4],
      R = [3.6, hr + 0.35, -3.2],
      Z = [3.6, hr + 0.1, -H / 2 - 0.3];
    poly(M, [A, B, R], '#b5968a', 't');
    poly(M, [B, [V1 - 0.15, yv, vh], Z, R], '#b5968a', 't');
    poly(M, [[V0, yv, vh], A, R, Z], '#b5968a', 't');
    okap(M, V0 - 0.05, V1 - 0.1, yv - 0.03, 0.4, CE);
    for (const [a, b] of [
      [V0 - 0.2, V0 + 0.3],
      [V1 + 0.2, V1 - 0.4],
    ]) {
      const l = Math.hypot(b - a, yv - ok);
      dil(
        o,
        'k',
        CE,
        0,
        0,
        0,
        0.12,
        l,
        0.12,
        M.clone().multiply(
          new THREE.Matrix4().makeRotationZ(Math.atan2(a - b, yv - ok)).setPosition((a + b) / 2, (ok + yv) / 2, 0.3),
        ),
      );
    }
    dil(o, 'k', '#7d6a5c', 3.7, ok + 0.02, 0.25, 7.2, 0.1, 0.5, M);
    const tri = (m, x, y, w, h, k) => {
      okno(m, x, y, w, h, HN, k, 1);
      dil(o, 'k', HN, x, y + h * 0.68, 0.08, w, 0.08, 0.06, m);
      dil(o, 'k', '#7f3f2a', x, y + h + 0.12, 0.02, w + 0.3, 0.24, 0.06, m);
    };
    tri(M, 3.6, 1.75, 2.2, 1.9, 3);
    tri(M, 9.75, 1.75, 1.15, 1.9, 2);
    tri(M, 3.65, ok + 0.55, 2.1, 1.55, 3);
    for (const s of [1, 3]) for (const x of [2.6, 7.6]) tri(S[s], x, 1.75, 1.3, 1.8, 2);
    tri(S[2], 3.2, 1.75, 1.3, 1.8, 2);
    tri(S[2], 9.4, 1.75, 1.3, 1.8, 2);
    dil(o, 'k', HN, 6.3, 1.5, 0.03, 1.1, 2.3, 0.12, S[2]);
    dil(o, 'k', '#d9d3c4', 9.75, 0.75, 0.05, 1.2, 0.8, 0.08, M);
    svod(M, 0.12, ok, CE);
    svod(M, 12.55, ok, CE);
    komin(M, 6.4, hr + 0.35, -H / 2 - 0.1);
    for (const s of [-0.16, 0.16]) dil(o, 'v', '#c2c6c6', 6.4 + s, hr + 1.5, -H / 2 - 0.1, 0.09, 0.8, 0.09, M);
    dil(o, 'v', '#7f8486', 5.6, hr + 1.8, -H / 2, 0.03, 3.6, 0.03, M);
    for (const y of [3.2, 3.5]) dil(o, 'k', '#7f8486', 5.6, hr + y, -H / 2, 0.9, 0.03, 0.03, M);
  }

  // --- čekárna v severní části: tmavé dřevo, mřížky na bocích, lavice; plakátovací plocha a vývěska
  {
    const { W, H } = dum_(329),
      [x, z, r] = STAV[329],
      M = new THREE.Matrix4().makeRotationY(r);
    M.setPosition(
      x,
      vyska(
        ...new THREE.Vector3(W / 2, 0, -H / 2)
          .applyMatrix4(M)
          .add(new THREE.Vector3(x, 0, z))
          .toArray()
          .filter((_, i) => i != 1),
      ),
      z,
    );
    const d = (...a) => dil(o, ...a, M),
      T1 = '#41322a',
      T2 = '#54423a',
      sik = (px, py, pz, l, a, m) =>
        dil(
          o,
          'k',
          m || T2,
          0,
          0,
          0,
          l,
          0.05,
          0.03,
          M.clone().multiply(
            new THREE.Matrix4()
              .makeRotationY(Math.PI / 2)
              .multiply(new THREE.Matrix4().makeRotationZ(a))
              .setPosition(px, py, pz),
          ),
        );
    d('k', '#8f8a82', W / 2, -0.12, -H / 2, W + 0.3, 0.3, H + 0.4);
    for (const u of [0.08, W / 2, W - 0.08]) {
      d('k', T1, u, 1.2, -0.1, 0.15, 2.4, 0.15);
      d('k', T1, u, 1.35, -H + 0.08, 0.15, 2.7, 0.15);
    }
    for (let i = 0; i < 9; i++) d('k', i % 2 ? T1 : '#483830', W / 2, 0.22 + i * 0.27, -H + 0.04, W, 0.272, 0.05);
    d('k', T1, W / 2, 2.36, -0.1, W, 0.16, 0.16);
    d('k', T1, W / 2, 2.66, -H + 0.08, W, 0.14, 0.14);
    // boky: dole prkna, nahoře mřížka
    for (const u of [0.05, W - 0.05]) {
      for (let i = 0; i < 4; i++) d('k', i % 2 ? T1 : '#483830', u, 0.24 + i * 0.27, -H / 2, 0.05, 0.272, H - 0.2);
      for (let i = 0; i < 6; i++) for (const s of [-1, 1]) sik(u + s * 0.015, 1.78, -0.32 - i * 0.38, 1.35, s * 0.8);
      d('k', T1, u, 1.22, -H / 2, 0.09, 0.1, H - 0.1);
    }
    for (const y of [0.45, 0.85])
      d('k', '#6a5242', W / 2, y, y < 0.6 ? -H + 0.42 : -H + 0.14, W - 0.7, 0.06, y < 0.6 ? 0.42 : 0.05);
    for (const u of [1, W / 2, W - 1]) d('k', T1, u, 0.22, -H + 0.42, 0.08, 0.44, 0.36);
    // střecha: mírný spád do silnice, plechový okraj
    {
      const a = 0.13,
        m = M.clone().multiply(new THREE.Matrix4().makeRotationX(a).setPosition(W / 2, 2.66, -H / 2 + 0.05));
      dil(o, 'k', '#5b524c', 0, 0, 0, W + 0.9, 0.12, H + 1, m);
      dil(o, 'k', '#8c9092', 0, 0.02, H / 2 + 0.5, W + 0.94, 0.17, 0.05, m);
    }
    d('v', '#2f6b45', -0.75, 0.55, -0.4, 0.24, 0.85, 0.24);
    d('k', '#e0b21c', W + 0.75, 0.35, -0.55, 1.05, 0.65, 0.75);
    d('k', '#efc430', W + 0.75, 0.74, -0.62, 1.12, 0.14, 0.8);
    // plakátovací plocha a vývěska vedle sebe na jednom obrázku
    for (const [u, w] of [
      [W + 2.75, 2.1],
      [W + 4.9, 1.2],
    ])
      for (const s of [-1, 1]) d('k', w > 2 ? '#5f6a5a' : '#b9bdbb', u + (s * w) / 2, 1.15, -0.9, 0.08, 2.4, 0.08);
    const t = platno(512, 256, c => {
      c.fillStyle = '#4c4640';
      c.fillRect(0, 0, 320, 256);
      for (let i = 0; i < 9; i++) {
        c.fillStyle = i % 2 ? '#544d46' : '#443e39';
        c.fillRect(0, 42 + i * 24, 320, 22);
      }
      c.fillStyle = '#efeee9';
      c.fillRect(0, 0, 320, 40);
      c.fillStyle = '#a5322a';
      c.font = '700 27px sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('PLAKÁTOVACÍ PLOCHA', 160, 21, 304);
      for (const [px, py, w, h, b] of [
        [96, 62, 46, 62, '#3f8fc4'],
        [160, 54, 36, 48, '#e9e7df'],
        [222, 60, 52, 34, '#f1efe8'],
        [58, 108, 30, 42, '#dfe8ee'],
        [148, 116, 54, 40, '#f0eee6'],
        [226, 106, 44, 30, '#e8f1ea'],
        [196, 160, 58, 44, '#efe9da'],
      ]) {
        c.fillStyle = b;
        c.fillRect(px, py, w, h);
        c.fillStyle = 'rgba(40,40,50,.55)';
        for (let i = 0; i < 4; i++) c.fillRect(px + 5, py + 7 + i * 8, w - 10 - (i % 2) * 8, 2.5);
      }
      c.fillStyle = '#c9cdca';
      c.fillRect(326, 0, 186, 256);
      c.fillStyle = '#eceeea';
      c.fillRect(338, 12, 162, 232);
      c.fillStyle = '#b0483f';
      c.font = '700 22px sans-serif';
      c.fillText('STOLNÍ TENIS', 419, 34, 150);
      for (const [px, py] of [
        [350, 56],
        [424, 56],
        [350, 140],
      ]) {
        c.fillStyle = '#fbfbf8';
        c.fillRect(px, py, 62, 74);
        c.fillStyle = 'rgba(40,40,50,.5)';
        for (let i = 0; i < 6; i++) c.fillRect(px + 6, py + 9 + i * 10, 48 - (i % 3) * 9, 2.5);
      }
    });
    const p = [],
      uv = [];
    for (const [u, w, y0, y1, a, b] of [
      [W + 2.75, 2, 0.75, 2.35, 0, 0.625],
      [W + 4.9, 1.1, 1.05, 2.4, 0.637, 1],
    ]) {
      d('k', '#3d3833', u, (y0 + y1) / 2, -0.93, w + 0.06, y1 - y0 + 0.06, 0.05);
      for (const [i, j] of [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 0],
        [1, 1],
        [0, 1],
      ]) {
        p.push(u - w / 2 + i * w, j ? y1 : y0, -0.89);
        uv.push(i ? b : a, j);
      }
    }
    const tab = new THREE.Mesh(geo(p, { uv }), new THREE.MeshLambertMaterial({ map: t }));
    tab.applyMatrix4(M);
    G_.add(tab);
  }

  // nízký přístřešek s červenou střechou za vývěskou
  {
    const M = new THREE.Matrix4().makeRotationY(Math.atan2(-2.1, 10.1)).setPosition(151.6, vyska(151.6, -234.6), -234.6);
    dil(o, 'k', '#8d5a48', 0, 0.5, 0, 8.2, 1.2, 4.4, M);
    dil(o, 'k', '#a83a34', 0, 1.15, 0, 8.7, 0.12, 4.9, M);
  }

  radniceVenku({ o, poly, obdel, okno, svod, komin });
  radovky({ o, poly, dum_, obdel, okno, okap, svod, valba, komin });
  const cih = platno(256, 256, (c, w) => {
    c.fillStyle = '#a89a88';
    c.fillRect(0, 0, w, w);
    for (let r = 0; r < 8; r++)
      for (let i = -1; i < 5; i++) {
        const h = rnd(),
          x = i * 64 + (r % 2) * 32;
        c.fillStyle = `rgb(${(168 + h * 48) | 0},${(82 + h * 34) | 0},${(48 + h * 26) | 0})`;
        c.fillRect(x + 2, r * 32 + 2, 60, 27);
        if (i < 0) c.fillRect(x + 258, r * 32 + 2, 60, 27);
      }
  });
  // šedá krytina, barvu dává dům
  const bridl = platno(256, 256, (c, w) => {
    c.fillStyle = '#8a8a8a';
    c.fillRect(0, 0, w, w);
    for (let y = 0; y < 8; y++)
      for (let i = -1; i < 8; i++) {
        const h = (205 + rnd() * 50) | 0,
          x = i * 32 + (y % 2) * 16;
        c.fillStyle = `rgb(${h},${h},${h})`;
        c.fillRect(x + 1, y * 32, 30, 28);
      }
  });
  for (const [k, m] of [
    ['t', matC.t.map],
    ['d', bridl],
    ['c', cih],
  ]) {
    const q = new THREE.Mesh(
      geo(T_[k].p, { uv: T_[k].u, col: T_[k].c }),
      new THREE.MeshStandardMaterial({ map: m, vertexColors: true, side: 2, roughness: 0.95, envMapIntensity: 0.8 }),
    );
    q.castShadow = q.receiveShadow = true;
    G_.add(q);
  }
  const q = new THREE.Mesh(
    geo(o.p, { col: o.c, no: o.no }),
    new THREE.MeshStandardMaterial({ vertexColors: true, side: 2, roughness: 0.95, envMapIntensity: 0.8 }),
  );
  q.castShadow = q.receiveShadow = true;
  G_.add(q);
  busPruhy();
  return G_;
}
// vyznačené zastávky BUS na vozovce v severní části, poloha z ortofota ČÚZK
function busPruhy() {
  const t = platno(128, 1024, (c, w, h) => {
      c.strokeStyle = c.fillStyle = '#dedfda';
      c.lineWidth = 6;
      c.strokeRect(5, 5, w - 10, h - 10);
      c.beginPath();
      for (let i = 0; i <= 6; i++) c.lineTo(i % 2 ? w - 8 : 8, 130 + (i * (h - 260)) / 6);
      c.stroke();
      c.font = '700 54px sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      for (const y of [68, h - 68]) {
        c.save();
        c.translate(w / 2, y);
        c.scale(1, 1.7);
        c.fillText('BUS', 0, 2);
        c.restore();
      }
    }),
    p = [],
    uv = [];
  for (const [ax, az, bx, bz] of [
    [136.4, -232.6, 139.3, -249.8],
    [142, -246, 138.9, -229],
  ]) {
    const L = Math.hypot(bx - ax, bz - az),
      nx = (-(bz - az) / L) * 1.25,
      nz = ((bx - ax) / L) * 1.25,
      N = 14,
      B = (i, s) => {
        const x = ax + ((bx - ax) * i) / N + nx * s,
          z = az + ((bz - az) * i) / N + nz * s;
        p.push(x, vyska(x, z) + 0.04, z);
        uv.push((s + 1) / 2, i / N);
      };
    for (let i = 0; i < N; i++) [B(i, -1), B(i, 1), B(i + 1, 1), B(i, -1), B(i + 1, 1), B(i + 1, -1)];
  }
  const m = new THREE.Mesh(
    geo(p, { uv }),
    new THREE.MeshLambertMaterial({
      map: t,
      transparent: true,
      depthWrite: false,
      side: 2,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -8,
    }),
  );
  m.receiveShadow = true;
  scene.add(m);
}
