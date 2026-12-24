// ---------- čp. 120, 126, 66 a 252 podle pohledů z ulice ----------
// Půdorysy z dat, vzhled podle snímků jen jako předloha pro oči. Stavba běží v radovky(), aby šla do společných sítí staveb.
// čp.: index domu v D.domy
const CTYRI = { 120: 128, 126: 134, 66: 76, 252: 7 };
STAV[128] = [76.4, -416.3, Math.atan2(-10.9, -1.4), 11, 10.6, 3.5, 7.1, 12.5];
STAV[134] = [72.5, -381.5, Math.atan2(-9.3, -1), 9.4, 11.5, 3.8, 9.7, 13.5];
STAV[76] = [227.4, -340.2, Math.atan2(-0.8, 5.7), 5.75, 15.7, 4.6, 8.6, 12.7];
STAV[7] = [-362.3, -111.8, Math.atan2(-4.7, 12.3), 13.17, 12, 3.4, 6.2, 8.1];
const STANICE = [-342.8, -84.7, 0.3], // přečerpávací stanice u cesty: střed a natočení dvířek k silnici
  ZID252 = [
    [-353.2, -90.4],
    [-366.4, -94.7],
  ],
  HLINA = [
    [-363, -108.6],
    [-350.6, -103.9],
    [-354, -91.4],
    [-366, -95.2],
  ],
  KUL66 = [239.2, -361.6]; // oranžová dílna za domem čp. 66, střed
function ctyriData() {
  const usek = (typ, g, a, b, U, L = 2.5) => {
      const n = g ? 1 : Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / L)),
        f = i => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n],
        y = p => vyska(p[0], p[1]);
      for (let i = 0; i < n; i++) {
        const [p, q] = [f(i), f(i + 1)];
        D.ploty.push([typ, g, p[0], y(p), p[1], q[0], y(q), q[1], U]);
      }
    },
    pryc = f => (D.ploty = D.ploty.filter(q => !f((q[2] + q[5]) / 2, (q[4] + q[7]) / 2, q)));
  // čp. 120: vlevo tyčky a bílé sloupky, mříž, bílé pilířky, branka a velká rezavá vrata; sousední bílý dům má mříž
  pryc((x, z) => x > 70 && x < 75.6 && z < -382.1 && z > -421.4);
  const c = z => [72.68 + ((-399.3 - z) * 2.62) / 24.9, z];
  usek('E', 0, [70.88, -382], c(-393.4), { b: '#7a3f38', z: '#a89c90' });
  usek('E', 1, c(-393.4), c(-397.2), { b: '#7a3f38', z: '#a89c90' });
  usek('E', 0, c(-397.2), c(-405), { b: '#7a3f38', z: '#a89c90' });
  usek('E', 1, c(-405), c(-408.8), { b: '#7a5040', z: '#8a6a5c', v: 13, vb: '#97705a' });
  usek('E', 1, c(-408.8), c(-410), { b: '#6b3a30', z: '#8a6a5c' });
  usek('E', 0, c(-410), c(-415), { b: '#6b3a30', z: '#a2988e' });
  usek('W', 0, c(-415), c(-421.4), { b: '#5a2c22' });
  // čp. 126: tmavé latě, cihlový pilířek a betonové dílce s obloukem až za roh
  pryc((x, z) => (x > 69 && x < 71 && z > -382.1 && z < -366) || (x > 71 && x < 86.6 && z > -364 && z < -361.5));
  const h = z => [70.88 + ((-382 - z) * 1.63) / 15.75, z];
  usek('L', 0, [70.88, -382], h(-372.6), { b: '#3a2620', z: '#9a8f86' });
  usek('I', 0, h(-371.1), h(-366.25), {}, 2.4);
  usek('I', 0, h(-366.25), [71.7, -363.35], {}, 2.4);
  usek('I', 0, [71.7, -363.35], [86.55, -361.73], {}, 2.4);
  D.brany = D.brany.filter(q => Math.hypot(q[0] - 69.8, q[1] + 371.6) > 1);
  // čp. 66: živý plot, bílý pilířek, latě mezi okrovými sloupky, branka a vrata
  pryc((x, z, q) => x > 207 && x < 246 && z > -340 && z < -335.4 && q[0] == 'P');
  const p = { b: '#5a3526', z: '#c2a062', v: 0, vb: '#5a3526' };
  usek('H', 0, [222.4, -337.42], [206.97, -339.7], undefined);
  usek('P', 0, [225.55, -336.95], [229, -336.75], p);
  usek('P', 1, [229, -336.75], [230.3, -336.7], p);
  usek('P', 1, [230.3, -336.7], [236, -336.55], p);
  usek('P', 0, [236, -336.55], [244.75, -340.1], p);
  D.brany = D.brany.filter(q => Math.hypot(q[0] - 220.2, q[1] + 337.7) > 1);
  // čp. 252: nízká zídka se sloupky, jinak drátěný plot
  for (const q of D.ploty)
    if (q[0] == 'P' && q[2] < -368 && q[2] > -374 && q[4] < -91 && q[4] > -104) {
      q[0] = 'N';
      q[1] = 0;
    }
  D.brany = D.brany.filter(q => Math.hypot(q[0] + 369.2, q[1] + 103) > 1);
  // na staveništi keře nerostou, za domem čp. 66 ustoupí dílně
  D.kere = D.kere.filter(
    ([x, z]) =>
      !(x > -369 && x < -345 && z > -112 && z < -85) &&
      Math.hypot(x - KUL66[0], z - KUL66[1]) > 7 &&
      !(x > 225 && x < 238 && z > -342 && z < -337),
  );
}
const CIHLA = '#98482f';
function ctyri({ o, poly, dum_, valba, okno, okap, svod, komin, kolem, sedlo, dlazba, mat, nat, k }) {
  // plocha s lícem ven: n je směr ven v souřadnicích matice
  const po = (M, P, n, b, m) => {
      const [A, B, C] = P.map(q => new THREE.Vector3(...q)),
        N = B.clone().sub(A).cross(C.clone().sub(A));
      poly(M, N.dot(new THREE.Vector3(...n)) < 0 ? [...P].reverse() : P, b, m);
    },
    // stěna v místních souřadnicích čela
    zed = (M, P, b, z = 0) => po(M, P.map(([x, y]) => [x, y, z]), [0, 0, 1], b), // prettier-ignore
    rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], // prettier-ignore
    // okno se šambránou; x střed, y spodek
    os = (M, x, y, w, h, ram, sam, n = 2, s = 0.13) => {
      if (sam) k(M, sam, x, y + h / 2, 0.005, w + 2 * s, h + 2 * s, 0.05);
      okno(M, x, y, w, h, ram, n, 0);
    },
    zdivo = (x0, z0, x1, z1, v) => plotPridej(x0, z0, x1, z1, v),
    // pilířek na čáře plotu: střed, směr podél (jednotkový), šířka, dvířka [posun, šířka, výška, střed, barva]
    pilir = (x, z, tx, tz, w, b, vr, dv, v = 1.35) => {
      const M = new THREE.Matrix4().makeRotationY(Math.atan2(-tz, tx)).setPosition(x, vyska(x, z), z);
      k(M, b, 0, v / 2 - 0.15, 0, w, v + 0.3, 0.42);
      k(M, vr, 0, v + 0.03, 0, w + 0.12, 0.07, 0.54);
      const ci = b == CIHLA, // cihly mají spáry hustší a na líci i svislé
        kr = ci ? 0.1 : 0.17;
      for (let y = ci ? 0.08 : 0.18, r = 0; y < v; y += kr, r++) {
        k(M, '#a59d92', 0, y, 0, w + 0.008, 0.012, 0.428);
        if (ci)
          for (let s = 0.14 + (r % 2) * 0.14 - w / 2; s < w / 2; s += 0.28) k(M, '#a59d92', s, y + kr / 2, 0, 0.012, kr, 0.427);
      }
      for (const [s, a, c, y, q] of dv) {
        k(M, q, s, y, 0.215, a, c, 0.03);
        k(M, '#3a3a38', s + a * 0.36, y, 0.234, 0.03, 0.07, 0.015);
      }
      zdivo(x - (tx * w) / 2, z - (tz * w) / 2, x + (tx * w) / 2, z + (tz * w) / 2, v);
      detI.push([-1, 'p', x, z, vyska(x, z), w, 0.54]);
      return M;
    };

  // ---------- čp. 120: červenooranžový dům s vikýřem přes celou šířku a zapuštěným vchodem ----------
  {
    const { M, W, H } = dum_(128),
      A = '#9e3524',
      B = '#b06a56',
      ST = '#a8604c',
      ram = '#5a3423',
      BI = '#e9e6df',
      TM = '#4a322b',
      ok = 3.6,
      hr = 9,
      R = -H / 2,
      s = (hr - ok) / -R,
      XV = 7.6, // konec vikýře a začátek koutu
      HK = 1.7, // hloubka koutu
      yk = ok + s * HK,
      S = mat(M, W, 0, 0, Math.PI / 2),
      N = mat(M, 0, 0, -H, -Math.PI / 2),
      Z = mat(M, W, 0, -H, Math.PI),
      Kb = mat(M, 0, 0, -HK),
      Ks = mat(M, XV, 0, 0, Math.PI / 2);
    // přízemí a vikýř v líci
    zed(M, rect(0, -0.6, XV, ok), A);
    zed(M, rect(0.4, ok, XV, 6.35), B);
    zed(Kb, rect(XV, -0.6, W, ok), A);
    zed(Kb, rect(XV, ok, W, yk), A);
    zed(Ks, [[0, -0.6], [HK, -0.6], [HK, 7.07], [0, 6.35]], A); // prettier-ignore
    // štíty
    zed(N, rect(0, -0.6, H, ok), A);
    zed(N, [[0, ok], [H, ok], [H / 2, hr]], B); // prettier-ignore
    zed(S, [[HK, -0.6], [H, -0.6], [H, ok], [H / 2, hr], [HK, yk]], A); // prettier-ignore
    zed(Z, rect(0, -0.6, W, ok), A);
    // boky vikýře nad střechou
    for (const x of [0.4, XV]) {
      const n = x < 1 ? -1 : 1;
      po(M, n < 0 ? [[x, ok, 0], [x, 6.35, 0], [x, 8.35, -4.7]] : [[x, yk, -HK], [x, 7.07, -HK], [x, 8.35, -4.7]], [n, 0, 0], B); // prettier-ignore
    }
    // střecha: zadní polovina, vpředu pruh u severního štítu a část nad vchodem, na vikýři pultová
    const e = 0.4,
      y = z => hr + s * (z < R ? z - R : R - z),
      strp = (x0, x1, z) => po(M, [[x0, y(z), z], [x1, y(z), z], [x1, hr, R], [x0, hr, R]], [0, 1, z > R ? 1 : -1], ST, 'd'); // prettier-ignore
    strp(-e, W + e, -H - e);
    strp(-e, 0.4, e);
    strp(XV, W + e, -HK + e);
    po(M, [[0.1, 6.32, 0.35], [XV + 0.25, 6.32, 0.35], [XV + 0.25, 8.4, -4.75], [0.1, 8.4, -4.75]], [0, 1, 0.4], ST, 'd'); // prettier-ignore
    po(M, [[0.1, 8.4, -4.75], [XV + 0.25, 8.4, -4.75], [XV + 0.25, hr, R], [0.1, hr, R]], [0, 1, 1], ST, 'd'); // prettier-ignore
    k(M, '#8f4f40', W / 2, hr + 0.04, R, W + 2 * e, 0.1, 0.24);
    // okapy, svody a krajní lemy
    k(M, TM, 4, 6.27, 0.38, XV + 0.3, 0.13, 0.13);
    k(M, '#8c3a2a', XV / 2, ok + 0.06, 0.12, XV + 0.1, 0.16, 0.3);
    k(M, TM, XV / 2, ok - 0.04, 0.26, XV + 0.2, 0.12, 0.13);
    k(M, TM, (XV + W + e) / 2, y(-HK + e) - 0.04, -HK + e + 0.04, W + e - XV, 0.12, 0.13);
    k(M, TM, W / 2, y(-H - e) - 0.04, -H - e, W + 2 * e, 0.12, 0.13);
    for (const x of [-e, W + e])
      for (const p of [0, 1]) {
        const z0 = p ? -H - e : x > 0 ? -HK + e : e,
          q = Math.hypot(z0 - R, y(z0) - hr),
          a = Math.atan2(hr - y(z0), Math.abs(z0 - R)) * (p ? -1 : 1);
        k(
          mat(M, x, (y(z0) + hr) / 2 - 0.08, (z0 + R) / 2).multiply(new THREE.Matrix4().makeRotationX(a)),
          TM,
          0,
          0,
          0,
          0.07,
          0.2,
          q,
        );
      }
    svod(mat(M, 0, 0, 0.02), 3.3, 3.6, TM);
    svod(mat(M, 0, 3.6, 0.04), 3.3, 2.7, TM);
    svod(S, HK + 0.15, yk - 0.2, TM);
    // okna: dole i nahoře dvě, úzká v koutě
    for (const [x, w] of [
      [2, 1.05],
      [5, 1.75],
    ]) {
      // prettier-ignore
      os(M, x, 0.95, w, 1.5, ram, BI, w > 1.2 ? 2 : 1);
      os(M, x, 4.25, w, 1.45, ram, BI, w > 1.2 ? 2 : 1);
    }
    os(Ks, 0.85, 0.9, 0.5, 1.4, ram, BI, 1, 0.1);
    os(Ks, 0.85, 4.1, 0.42, 1.1, ram, BI, 1, 0.08);
    // vchod: tmavý výklenek, bílý rám, hnědé dveře a schody
    k(Kb, '#6b1f12', 9.45, 1.35, 0, 1.95, 2.7, 0.03);
    k(Kb, BI, 9.45, 1.2, 0.03, 1.25, 2.4, 0.05);
    k(Kb, '#5a3a22', 9.45, 1.13, 0.06, 0.98, 2.2, 0.06);
    for (const h of [0.55, 1.65]) k(Kb, '#6f4a2c', 9.45, h, 0.095, 0.7, 0.8, 0.02);
    k(Kb, '#c9c6bc', 9.82, 1.05, 0.11, 0.05, 0.16, 0.05);
    k(M, '#9d938a', 9.3, 0, -0.85, 3.4, 0.16, 1.7);
    k(M, '#9d938a', 9.3, -0.15, 0.2, 2.4, 0.2, 0.5);
    for (const x of [2.2, 6]) okno(Z, x, 1, 1.3, 1.4, ram, 2);
    okno(S, 5.4, 5.2, 1.1, 1.3, ram, 2);
    // plot: bílé pilířky se skříněmi, schránka u branky
    const t = [2.62 / 25.04, -24.9 / 25.04];
    pilir(74.05, -412.4, -t[0], -t[1], 0.95, '#e6e2d9', '#b9b3a8', [[0, 0.6, 0.75, 0.75, '#5f3a28']]);
    pilir(74.2, -413.7, -t[0], -t[1], 1.15, '#e6e2d9', '#b9b3a8', [[-0.26, 0.46, 0.8, 0.75, '#f3f2ee'], [0.26, 0.46, 0.8, 0.75, '#f3f2ee']]); // prettier-ignore
  }

  // ---------- čp. 126: krémový dům s polovalbou a velkým vikýřem ----------
  {
    const { M, W, H } = dum_(134),
      KR = '#dccba6',
      ST = '#75625a',
      TM = '#4a2f24',
      ram = '#4f3424',
      OK = '#a98a58',
      Q = kolem(mat(M, W, 0, 0, Math.PI / 2), H, W, 5.9, 9.7),
      V = kolem(mat(M, 0.7, 0, 0), 4.7, H / 2, 5.9, 9.2);
    Q.S.forEach((m, i) => {
      zed(m, rect(0, -0.6, Q.D[i], 5.9), KR);
      zed(m, rect(0, -0.6, Q.D[i], 0.85), '#8a4536', 0.04);
      for (let y = 0.1; y < 0.85; y += 0.16) k(m, '#a98474', Q.D[i] / 2, y, 0.035, Q.D[i], 0.016, 0.02);
    });
    sedlo(Q, 0.45, ST, TM, KR, 0.62, 1.5, 't');
    sedlo(V, 0.3, ST, TM, KR, 0.62, 1.1, 't');
    k(M, '#6b5247', W / 2, 9.72, -H / 2, W - 3, 0.12, 0.24);
    // západ do ulice
    os(M, 3.5, 1.45, 1.2, 1.5, ram, OK);
    os(M, 7.3, 1.45, 1, 1.4, ram, OK);
    os(M, 0.7 + 2.35, 6.35, 1.05, 1.35, ram, OK);
    // jih do zahrady: francouzské okno, okno, ve štítu okno a dvě malá
    const J = Q.S[0];
    os(J, 4.3, 0.35, 1.7, 2.5, ram, OK);
    os(J, 8.9, 1.45, 0.95, 1.4, ram, OK);
    os(J, 6.4, 5.3, 1, 1.6, ram, OK);
    os(J, 3.5, 5.6, 0.45, 0.85, ram, OK, 1, 0.08);
    os(J, 9, 5.1, 0.4, 0.7, ram, OK, 1, 0.08);
    os(Q.S[2], 7, 2.3, 0.45, 1.1, ram, OK, 1, 0.08);
    for (const x of [2.6, 6.4]) okno(Q.S[1], x, 1.5, 1.3, 1.4, ram, 2);
    // satelit
    const T = J.clone().multiply(new THREE.Matrix4().makeRotationX(1.25).setPosition(1.5, 3.1, 0.45));
    dil(o, 'v', '#e4e4df', 0, 0, 0, 0.46, 0.05, 0.46, T);
    k(J, '#6b6f70', 1.5, 3, 0.22, 0.05, 0.05, 0.45);
    komin(M, 5.6, 10.1, -H / 2 - 0.5, '#9a4a34');
    svod(M, W - 0.12, 5.8, TM);
    svod(M, 0.12, 5.8, TM);
    // cihlový pilířek: bílá a hnědá skříň
    const z = -371.85,
      x = 70.88 + ((-382 - z) * 1.63) / 15.75;
    pilir(x, z, 1.63 / 15.83, 15.75 / 15.83, 1.5, CIHLA, '#8d857b', [[-0.45, 0.42, 0.62, 0.95, '#efeee9'], [0.28, 0.72, 0.85, 0.78, '#4f2f22']], 1.5); // prettier-ignore
  }

  // ---------- čp. 66: broskvový dům se zimní zahradou v patře ----------
  {
    const { M } = dum_(76),
      BR = '#dcab78',
      TA = '#c07253',
      TR = '#5c5338',
      ram = '#5a3626',
      MO = '#7f98a6',
      F = kolem(M, 5.75, 4.2, 4, 6.9),
      G = kolem(mat(M, 0, 0, -3.6), 6.9, 12.1, 5.3, 8.1);
    for (const q of [F, G]) q.S.forEach((m, i) => zed(m, rect(0, -0.6, q.D[i], q.ok), BR));
    sedlo(F, 0.85, TA, TR, BR, 1, 0, 't');
    sedlo(G, 0.6, TA, '#4f3a2c', BR, 1, 0, 't');
    for (const [q, w] of [[F, 0.85], [G, 0.6]]) k(q.M, '#8a3f2c', q.W / 2, q.hr + 0.04, -q.H / 2, 0.26, 0.12, q.H + 2 * w); // prettier-ignore
    // vyřezávané trámy ve štítu
    const X = 5.75 / 2,
      T = mat(M, X, 0, 0.72),
      sk = Math.atan2(2.9, X);
    k(T, TR, 0, 5.35, 0, 3.1, 0.2, 0.14);
    k(T, TR, 0, 5.95, 0, 0.16, 1.1, 0.14);
    for (const i of [-1, 1]) {
      k(nat(T, i * 1.55, 5.12, 0.02, -i * sk), TR, 0, 0, 0, 4.6, 0.22, 0.16);
      k(nat(T, i * 0.45, 5.8, 0, i * 0.9), TR, 0, 0, 0, 1.1, 0.13, 0.12);
      k(T, TR, i * 1.5, 5.18, -0.36, 0.16, 0.16, 0.72);
      k(T, TR, i * 2.6, 4.02, -0.36, 0.16, 0.16, 0.72);
    }
    // okna do ulice
    os(M, 3.35, 0.85, 1.7, 1.25, ram, 0, 3);
    for (const x of [2.45, 3.75]) os(M, x, 3.55, 0.85, 1.3, ram, '#8a8f93', 1, 0.07);
    // zelený dřevěný štít zadní části
    const g = G.S[0];
    zed(g, [[-0.1, 5.3], [7, 5.3], [3.45, 8.1]], '#5f6d47', 0.05); // prettier-ignore
    for (let x = 0.3; x < 6.8; x += 0.3) {
      const h = 2.8 * (1 - Math.abs(x / 3.45 - 1));
      if (h > 0.15) k(g, '#46522f', x, 5.3 + h / 2, 0.055, 0.03, h, 0.02);
    }
    // zimní zahrada: modrošedý lem, hnědé rámy, skla; roh do ulice i dlouhá východní strana
    const E = G.S[1],
      skla = (m, x0, x1, n) => {
        k(m, MO, (x0 + x1) / 2, 2.55, 0.16, x1 - x0, 0.42, 0.34);
        k(m, '#9fb4bd', (x0 + x1) / 2, 3.95, 0.12, x1 - x0 - 0.1, 2.35, 0.1);
        for (const y of [2.82, 3.35, 5.05]) k(m, ram, (x0 + x1) / 2, y, 0.18, x1 - x0, 0.1, 0.14);
        for (let i = 0; i <= n; i++) k(m, ram, x0 + 0.06 + ((x1 - x0 - 0.12) * i) / n, 3.95, 0.18, 0.11, 2.35, 0.14);
      };
    skla(E, 0, 6.6, 7);
    skla(g, 5.8, 7.2, 2);
    // pultová stříška nad rohem zimní zahrady
    po(G.M, [[5.2, 4.95, 1], [7.7, 4.95, 1], [7.7, 5.75, -0.4], [5.2, 5.75, -0.4]], [0, 1, 1], TA, 't'); // prettier-ignore
    k(G.M, TR, 6.45, 4.9, 1, 2.6, 0.14, 0.1);
    for (const x of [7.15]) k(G.M, TR, x, 4.98, 0.5, 0.12, 0.12, 1);
    // východní strana: dveře, okna, stříška nad vchodem
    k(E, '#7f98a6', 1.7, 1.1, 0.02, 1.35, 2.2, 0.08);
    k(E, '#4a3022', 1.7, 1.05, 0.05, 0.95, 2.1, 0.08);
    k(E, '#5d6a6e', 1.7, 2.33, 0.36, 1.6, 0.07, 0.7);
    os(E, 4.4, 0.95, 1.9, 1.2, ram, 0, 3);
    os(E, 6.9, 1.3, 0.5, 0.6, ram, 0, 1);
    k(E, '#5a3a26', 8.7, 1.05, 0.04, 1, 2.1, 0.09);
    k(mat(E, 8.7, 2.62, 0.55).multiply(new THREE.Matrix4().makeRotationX(0.5)), TA, 0, 0, 0, 1.9, 0.09, 1.3);
    k(E, TR, 8.7, 2.3, 1, 1.7, 0.1, 0.1);
    for (const x of [7.95, 9.45])
      k(nat(E, x, 2.05, 0.5, 0).multiply(new THREE.Matrix4().makeRotationX(-0.75)), TR, 0, 0, 0, 0.1, 0.1, 1.2);
    os(E, 10.6, 0.95, 1.5, 1.2, ram, 0, 2);
    for (const x of [7.7, 9.3, 10.9]) os(E, x, 3.6, 0.95, 1.15, ram, 0, 1);
    // západ a sever do dvora, střešní okna
    for (const x of [2.5, 6, 9.5]) okno(G.S[3], x, 3.4, 1.1, 1.2, ram, 2);
    for (const x of [1.8, 5]) okno(G.S[2], x, 1, 1.1, 1.3, ram, 2);
    const a = Math.atan2(2.8, 3.45);
    for (const z of [-4, -7]) k(nat(G.M, 1.75, 5.3 + 1.75 * Math.tan(a) + 0.05, z, a), '#4a4d50', 0, 0, 0, 1.15, 0.1, 0.8);
    komin(G.M, 3.1, 8.6, -4.4, '#a5583c');
    komin(G.M, 3.6, 8.5, -8.6, '#a5583c');
    svod(M, 0.12, 3.9, '#3f2f28');
    svod(M, 5.6, 3.9, '#3f2f28');
    // bílý cihlový pilířek se třemi hnědými dvířky
    pilir(223.98, -337.18, 3.15 / 3.18, 0.47 / 3.18, 3.1, '#e8e5dd', '#8b8278', [[-0.95, 0.85, 0.85, 0.72, '#5b2f22'], [0.05, 0.5, 0.72, 0.85, '#5b2f22'], [0.9, 0.8, 0.72, 0.85, '#5b2f22']], 1.4); // prettier-ignore
    // dílna vzadu se solárními panely
    const [kx, kz] = KUL66,
      K = kolem(
        new THREE.Matrix4().makeRotationY(Math.atan2(-0.8, 5.7)).setPosition(kx - 4, vyska(kx, kz) + 0.1, kz + 2.6),
        8,
        5.4,
        2.7,
        4.4,
      ),
      r = kolem(mat(K.M, 8, 0, 0, Math.PI / 2), 5.4, 8, 2.7, 4.7);
    K.S.forEach((m, i) => zed(m, rect(0, -0.7, K.D[i], 2.7), '#cf9560'));
    sedlo(r, 0.4, '#a9694f', '#5a4030', '#cf9560', 1, 0, 't');
    const b = Math.atan2(2, 2.7);
    for (let i = 0; i < 5; i++) {
      const m = mat(K.M, 1.5 + i * 1.25, 2.7 + 2 * 0.52 + 0.12, -2.7 * 0.52).multiply(new THREE.Matrix4().makeRotationX(b));
      k(m, '#2a3b4c', 0, 0, 0, 1.12, 0.06, 2);
      k(m, '#6f93a8', 0, 0.035, 0, 0.94, 0.02, 1.8);
    }
    os(K.M, 5.6, 0.9, 1.1, 1, ram, '#8a8f93', 2, 0.08);
    for (let i = 0; i < 9; i++) for (const n of [1, -1]) k(nat(K.M, 2.6, 0.5 + i * 0.22, 0.05, n * 0.8), '#7a4a2c', 0, 0, 0, 1.2, 0.035, 0.03); // prettier-ignore
    const roh = (x, z) => new THREE.Vector3(x, 0, z).applyMatrix4(K.M);
    for (const [p, q] of [
      [
        [0, 0],
        [8, 0],
      ],
      [
        [8, 0],
        [8, -5.4],
      ],
      [
        [8, -5.4],
        [0, -5.4],
      ],
      [
        [0, -5.4],
        [0, 0],
      ],
    ]) {
      // prettier-ignore
      const [A, B] = [roh(...p), roh(...q)];
      zdivo(A.x, A.z, B.x, B.z, 9);
    }
  }

  // ---------- čp. 252: nový bílý bungalov, hlína a rozestavěný plot ----------
  {
    const q = dum_(7),
      { M, W, H, ok } = q,
      BI = '#efeeea',
      SED = '#4f6c7a',
      ram = '#2b2f33',
      m = kolem(M, W, H, ok, q.hr),
      z1 = 2.4;
    zed(M, rect(0, -0.6, 5.6, ok), BI);
    zed(M, rect(10.9, -0.6, W, ok), BI);
    for (const i of [1, 2, 3]) zed(m.S[i], rect(0, -0.6, m.D[i], ok), BI);
    m.S.forEach((e, i) => zed(e, i ? rect(0, -0.6, m.D[i], 0.22) : rect(0, -0.6, 5.6, 0.22), '#6d6d6b', 0.03));
    zed(M, rect(10.9, -0.6, W, 0.22), '#6d6d6b', 0.03);
    // krytá terasa: kámen, posuvné dveře, sloupek
    const T = mat(M, 0, 0, -z1);
    zed(T, rect(5.6, -0.6, 10.9, ok), '#5a5552');
    for (let y = 0.15; y < ok; y += 0.3)
      for (let x = 5.7 + ((y * 10) % 3) * 0.12; x < 10.7; x += 0.74) k(T, '#6b6561', x + 0.3, y, 0.005, 0.66, 0.24, 0.02);
    zed(mat(M, 5.6, 0, 0, Math.PI / 2), rect(0, -0.6, z1, ok), BI);
    zed(mat(M, 10.9, 0, -z1, -Math.PI / 2), rect(0, -0.6, z1, ok), BI);
    okno(T, 8.2, 0.08, 3.4, 2.3, ram, 3, 0);
    k(M, '#8f8c86', 8.25, 0, -z1 / 2, 5.3, 0.12, z1);
    k(M, BI, 8.6, ok / 2, -0.2, 0.3, ok, 0.3);
    k(M, BI, 8.25, ok - 0.18, -0.12, 5.3, 0.36, 0.24);
    okno(M, 2.9, 1.15, 1.5, 0.95, ram, 2);
    for (const x of [3, 7.5]) okno(m.S[1], x, 1.1, 1.4, 1.1, ram, 2);
    for (const x of [2.5, 9]) okno(m.S[3], x, 1.1, 1.4, 1.1, ram, 2);
    for (const x of [2.5, 6.5, 10.5]) okno(m.S[2], x, 1.1, 1.3, 1.2, ram, 2);
    valba(q, 0.65, 5.9, 5.9, SED);
    for (let i = 0; i < 4; i++) okap(m.S[i], -0.65, m.D[i] + 0.65, ok, 0.66, '#33373a');
    svod(M, 0.12, ok, '#e2e2de');
    svod(M, W - 0.12, ok, '#e2e2de');
    dil(o, 'k', '#f2f1ed', 9.4, 4.7, -4.4, 0.55, 1.5, 0.55, M);
    k(M, '#8d9092', 9.4, 5.5, -4.4, 0.65, 0.08, 0.65);
    // hlína místo trávníku, několik odstínů, a hromady
    let sem = 91;
    const rn = () => (sem = (sem * 16807) % 2147483647) / 2147483647,
      [A, B, C, E] = HLINA,
      f = (i, j) => [0, 1].map(t => (A[t] * (1 - i) + B[t] * i) * (1 - j) + (E[t] * (1 - i) + C[t] * i) * j);
    for (let i = 0; i < 7; i++)
      for (let j = 0; j < 7; j++) {
        const g = (a, b) => f(a / 7, b / 7);
        dlazba(
          [g(i, j), g(i + 1, j), g(i + 1, j + 1), g(i, j + 1)],
          ['#543f33', '#574236', '#513d31', '#564034'][(rn() * 4) | 0],
          0.06,
        );
      }
    for (let i = 0; i < 9; i++) {
      const [x, z] = f(0.12 + rn() * 0.76, 0.15 + rn() * 0.7),
        w = 0.7 + rn() * 0.9;
      dil(o, 's', ['#4d392e', '#5a4538'][i % 2], x, vyska(x, z), z, w, 0.22 + rn() * 0.3, w * 0.8, new THREE.Matrix4());
    }
    // zídka z tvárnic se sloupky, u rohu bílé skříně měřičů
    const [a, b] = ZID252,
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
      n = 4,
      na = u => [a[0] + t[0] * u, a[1] + t[1] * u];
    for (let i = 0; i < n; i++) {
      const [x, z] = na((L * (i + 0.5)) / n),
        P = new THREE.Matrix4().makeRotationY(Math.atan2(-t[1], t[0])).setPosition(x, vyska(x, z), z);
      k(P, '#aaa191', 0, 0.05, 0, L / n + 0.02, 0.9, 0.26);
      for (const y of [0.1, 0.3]) k(P, '#857d70', 0, y, 0, L / n, 0.014, 0.27);
    }
    for (let i = 0; i <= n; i++) {
      const [x, z] = na((L * i) / n),
        P = new THREE.Matrix4().makeRotationY(Math.atan2(-t[1], t[0])).setPosition(x, vyska(x, z), z);
      k(P, '#b3a996', 0, 0.55, 0, 0.42, 1.9, 0.42);
      k(P, '#7f786c', 0, 1.53, 0, 0.52, 0.08, 0.52);
    }
    zdivo(...a, ...b, 1.35);
    const [mx, mz] = na(0.72),
      Q = new THREE.Matrix4()
        .makeRotationY(Math.atan2(t[1], -t[0]))
        .setPosition(mx - t[1] * -0.36, vyska(mx, mz), mz - t[0] * 0.36);
    k(Q, '#f1f1ee', 0, 0.62, 0, 1.06, 1.35, 0.32);
    k(Q, '#c9cac6', 0, 0.62, 0.162, 0.02, 1.3, 0.01);
    for (const s of [-0.26, 0.26]) k(Q, '#b0b2ae', s, 0.62, 0.163, 0.42, 1.2, 0.006);
    for (const s of [-0.26, 0.26]) k(Q, '#f4f4f1', s, 0.62, 0.168, 0.4, 1.18, 0.006);
    detI.push([7, 'p', Q.elements[12], Q.elements[14], Q.elements[13], 1.06, 0.32]);
  }

  // ---------- přečerpávací stanice u cesty ----------
  {
    const [x, z, r] = STANICE,
      y = vyska(x, z),
      M = new THREE.Matrix4().makeRotationY(r).setPosition(x, y, z),
      CI = '#b4502f',
      w = (a, b) => {
        const v = new THREE.Vector3(a, 0, b).applyMatrix4(M);
        return [v.x, v.z];
      };
    k(M, CI, 0, 1, 0, 1.75, 2.2, 1.2);
    for (let h = 0.1; h < 2; h += 0.115) k(M, '#c98a6c', 0, h, 0, 1.756, 0.012, 1.206);
    k(M, '#dcdad3', 0, 2.13, 0, 2, 0.12, 1.45);
    k(M, '#7f868a', -0.25, 1.18, 0.605, 0.92, 1.62, 0.04);
    k(M, '#c3c9cb', -0.25, 1.18, 0.62, 0.84, 1.54, 0.03);
    k(M, '#55595b', 0.1, 1.15, 0.645, 0.04, 0.2, 0.03);
    k(M, '#eeeeea', 0.58, 1.2, 0.62, 0.32, 0.62, 0.06);
    k(M, '#e4e4e0', 0.2, 0.22, 0.61, 0.13, 0.18, 0.03);
    // zámková dlažba s obrubou a nerezový poklop
    dlazba([w(-2.1, 4.1), w(1.9, 3.3), w(1.9, -0.7), w(-1.5, -0.7)], '#b5b2aa', 0.07);
    for (const [p, q] of [
      [
        [-2.1, 4.1],
        [1.9, 3.3],
      ],
      [
        [1.9, 3.3],
        [1.9, -0.7],
      ],
      [
        [-1.5, -0.7],
        [-2.1, 4.1],
      ],
    ]) {
      // prettier-ignore
      const [A, B] = [w(...p), w(...q)],
        L = Math.hypot(B[0] - A[0], B[1] - A[1]);
      for (let i = 0, n = Math.ceil(L / 1.4); i < n; i++) {
        const X = A[0] + ((B[0] - A[0]) * (i + 0.5)) / n,
          Z = A[1] + ((B[1] - A[1]) * (i + 0.5)) / n;
        k(new THREE.Matrix4().makeRotationY(Math.atan2(A[1] - B[1], B[0] - A[0])).setPosition(X, vyska(X, Z), Z), '#8f8c85', 0, 0, 0, L / n + 0.02, 0.24, 0.09); // prettier-ignore
      }
    }
    const [X, Z] = w(0.35, 1.9),
      K = new THREE.Matrix4().makeRotationY(r).setPosition(X, vyska(X, Z) + 0.12, Z);
    k(K, '#8d9498', 0, 0, 0, 1, 0.12, 0.9);
    k(K, '#c7cdcf', 0, 0.07, 0, 0.88, 0.03, 0.78);
    dil(o, 'v', '#dfe3e4', 0, 0.12, 0, 0.11, 0.09, 0.11, K);
    for (const [p, q] of [[[-0.87, 0.6], [0.87, 0.6]], [[0.87, 0.6], [0.87, -0.6]], [[0.87, -0.6], [-0.87, -0.6]], [[-0.87, -0.6], [-0.87, 0.6]]]) zdivo(...w(...p), ...w(...q), 9); // prettier-ignore
    detI.push([-1, 'stanice', x, z, y, 1.75, 1.2]);
  }
}
