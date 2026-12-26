// ---------- hřbitov za obcí: brána ze štípaného kamene, plot, řady hrobů, jehličnany a márnice ----------
// Obrys a řady z ortofota (ČÚZK, CC BY 4.0), vzhled podle fotek od obyvatele a pohledů z cesty; jen předloha pro oči.
// Na hrobech ani na deskách u brány nejsou žádná jména.
const HRB = { A: [-318, -553], u: [0.94, 0.342], v: [-0.342, 0.94], w: 43.7, h: 80 },
  hrM = (u, v) => [HRB.A[0] + HRB.u[0] * u + HRB.v[0] * v, HRB.A[1] + HRB.u[1] * u + HRB.v[1] * v],
  hrZ = (x, z) => [(x - HRB.A[0]) * HRB.u[0] + (z - HRB.A[1]) * HRB.u[1], (x - HRB.A[0]) * HRB.v[0] + (z - HRB.A[1]) * HRB.v[1]],
  HRG = 21.4, // osa brány
  // řady hrobů: hloubka od brány, od-do podél
  HRR = [[8, 25, 42], [12.5, 25, 42], [17, 25, 42], [21.5, 25, 42], [26, 25, 42], [30.5, 25, 42], [35, 25, 42], [39.5, 25, 42], [44, 25, 42], [50, 25, 42], [54.5, 25, 42], [59, 25, 42], [12.5, 3, 12], [26, 3, 14], [39.5, 3, 12]], // prettier-ignore
  HRS = [
    // smrky a stříbrné smrky u brány, túje uvnitř: podél, od brány, výška, poloměr, barva, druh
    [13.5, -8.5, 17, 3.4, 0x3c5550, 1], [31, -5, 15, 3.1, 0x4c6a70, 1], [16, -21, 19, 3.6, 0x35493c, 1], [9.5, -3.5, 10, 1.9, 0x33482f, 1],
    [6, -7, 8, 1.6, 0x5f7a44], [22.8, 45.5, 14, 2.8, 0x2f4430, 1], [26.5, 47.4, 9, 1.8, 0x2f4430, 1], [17, 44, 8, 1.3, 82, 4],
    [3.5, 18, 8.5, 1.4, 82, 4], [6.5, 20, 9, 1.4, 82, 4], [10, 21, 8, 1.3, 88, 4], [4, 32, 9, 1.5, 82, 4], [8, 34, 8.5, 1.4, 88, 4],
    [12.5, 33, 7, 1.2, 82, 4], [5, 47, 9, 1.6, 82, 4], [10, 52, 8, 1.4, 82, 4], [27, 5, 7, 1.1, 82, 4], [30.5, 4.4, 8.5, 1.6, 0x2f4430, 1],
    [6, 61, 9, 2.6, 0x7a8f46], [12, 76, 10, 3, 0x6f8640], [30, 70, 9.5, 2.8, 0x7a8f46], [36, 74, 8, 2.4, 0x6f8640],
    [37.5, -7.5, 7.5, 2.8, 0x6f8a45], [24.5, -11.5, 4, 1.5, 0xc9c6b0], [11, -12, 4.2, 1.1, 0x7a8f4a], [5, -13, 4, 1, 0x7a8f4a], [2.5, -9.5, 3.8, 1, 0x88994f],
  ], // prettier-ignore
  HRK = [
    [27.5, -1.6, 1.5, 0x33482f], [29.5, -1.8, 1.9, 0x2f4430], [33, -1.5, 1.3, 0x5a6a34], [35.5, -1.6, 1.4, 0x6a7434], [38.5, -1.4, 1.5, 0xa8a040], [41.5, -1.8, 1.7, 0xb0a548],
    [15, -1.8, 2.6, 0x7a5a5c], [17, -2, 2.2, 0x6f5558], [7, -1.6, 1.6, 0x4f6a34], [41, 23, 1.2, 0x3a5230], [15, 9, 1.4, 0x8a2f44], [8, 45, 1.6, 0x9a3448],
  ]; // prettier-ignore
function hrbitovData() {
  const ven = q => {
    const [u, v] = hrZ(q[0], q[1]);
    return u < -5 || u > HRB.w + 3 || v < -26 || v > HRB.h + 3;
  };
  D.stromy = D.stromy.filter(ven);
  D.kere = D.kere.filter(q => {
    const [u, v] = hrZ(q[0], q[1]);
    return u < -14 || u > 72 || v < -26 || v > 104;
  });
  for (const [u, v, ...q] of HRS) D.stromy.push([...hrM(u, v), ...q]);
  for (const [u, v, h, b] of HRK) D.kere.push([...hrM(u, v), h, b]);
  const c = (a, b, d, e, s) => plotCara(...hrM(a, b), ...hrM(d, e), s),
    M = 'M1,#39443f,#c3beb0';
  c(HRB.w, 0, HRG + 4.4, 0, M);
  c(HRG - 4.4, 0, 0, 0, M);
  c(0, 0, 0, HRB.h, M);
  c(0, HRB.h, HRB.w, HRB.h, M);
  c(HRB.w, HRB.h, HRB.w, 0, M);
  // velká vrata bývají zavřená, dovnitř se chodí otevřenou brankou vlevo
  c(HRG + 1.9, 0, HRG - 1.9, 0, 'k1,#23282a,#b9ae98');
  // nízké živé ploty podél hlavní cesty, s mezerami do řad
  for (const s of [-2.1, 2.1]) for (const [a, b] of [[5, 22], [25, 40], [43, 58]]) c(HRG + s, a, HRG + s, b, 'J1'); // prettier-ignore
}
function hrbitov() {
  const o = { p: [], c: [] };
  const r0 = Math.atan2(-HRB.u[1], HRB.u[0]),
    na = (u, v, r = 0) => {
      const [x, z] = hrM(u, v);
      return new THREE.Matrix4().makeRotationY(r0 + r).setPosition(x, vyska(x, z), z);
    },
    k = (M, b, ...a) => dil(o, 'k', b, ...a, M);
  let R = 811;
  const r = () => (R = (R * 16807) % 2147483647) / 2147483647,
    KA = ['#b9ad95', '#a99c84', '#c6bba4', '#9d927d'];
  // pilíř ze štípaných kvádrů s krycí deskou
  const pilir = (u, v, w, h) => {
    const M = na(u, v),
      n = Math.round(h / 0.22);
    k(M, '#8d8371', 0, h / 2 - 0.15, 0, w - 0.05, h + 0.3, w - 0.05);
    for (let i = 0; i < n; i++)
      for (const [a, b, e, f] of [[0, 1, 1, 0], [0, -1, 1, 0], [1, 0, 0, 1], [-1, 0, 0, 1]]) for (const s of [-0.25, 0.25])
        k(M, KA[(r() * 4) | 0], a * (w / 2 - 0.02) + e * s * w * (0.86 + r() * 0.1), (i + 0.5) * 0.22, b * (w / 2 - 0.02) + f * s * w * (0.86 + r() * 0.1), e ? w * 0.47 : 0.08, 0.2, f ? w * 0.47 : 0.08); // prettier-ignore
    k(M, '#c9c4b8', 0, h + 0.05, 0, w + 0.16, 0.12, w + 0.16);
    navesK.push([M.elements[12], M.elements[14], w * 0.6]);
  };
  for (const s of [-1, 1]) {
    pilir(HRG + s * 2.2, 0, 0.6, 2.7);
    pilir(HRG + s * 4.2, 0, 0.55, 2.1);
    k(na(HRG + s * 3.2, 0), '#c9c4b8', 0, 2.24, 0, 2.5, 0.16, 0.4);
    // tmavé desky bez písma
    for (const y of [1.35, 1.85]) k(na(HRG + s * 2.2, 0), '#23272a', 0, y, -0.36, 0.38, 0.32, 0.03);
  }
  k(na(HRG, 0), '#c9c4b8', 0, 2.86, 0, 5.2, 0.2, 0.55);
  // otevřené křídlo branky a zavřená branka vpravo
  const kridlo = (M, w) => {
    for (const y of [0.15, 1.05, 1.65]) k(M, '#23282a', w / 2, y, 0, w, 0.05, 0.04);
    for (let i = 0; i <= 8; i++) k(M, '#23282a', (i * w) / 8, 0.9, 0, 0.03, 1.55, 0.03);
  };
  kridlo(na(HRG + 2.6, 0.1, -1.4), 1.2);
  kridlo(na(HRG - 3.85, 0), 1.3);
  plotPridej(...hrM(HRG - 3.9, 0), ...hrM(HRG - 2.5, 0), 1.35);
  for (const [u, v] of [[0, 0], [HRB.w, 0], [HRB.w, HRB.h], [0, HRB.h]]) pilir(u, v, 0.6, 1.7); // prettier-ignore
  // vývěska
  const N = na(HRG + 6.2, -0.5);
  for (const e of [-0.55, 0.55]) k(N, '#5a4632', e, 0.9, 0, 0.08, 1.9, 0.08);
  k(N, '#6b5238', 0, 1.45, 0, 1.2, 0.9, 0.08);
  k(N, '#dfe3de', 0, 1.45, -0.05, 1.05, 0.75, 0.02);
  for (let i = 0; i < 4; i++) k(N, '#f6f5ee', -0.36 + i * 0.24, 1.45 + (i % 2) * 0.1, -0.07, 0.19, 0.27, 0.01);
  // ---- hroby: rám, deska, pomník, svíčky a kytky
  const PO = ['#3a3c3f', '#54504d', '#8a8783', '#6d4a44', '#a9a59d', '#2b2d30', '#77736e'],
    KV = ['#c8405a', '#e6b93a', '#e9e6e0', '#b85a9a', '#d9632e'];
  for (const [v, a, b] of HRR) {
    const n = Math.floor((b - a) / 1.75);
    for (let i = 0; i < n; i++) {
      if (r() < 0.08) continue;
      const u = a + (i + 0.5) * 1.75,
        M = na(u, v, (r() - 0.5) * 0.04),
        c = PO[(r() * 7) | 0],
        w = r() < 0.22 ? 1.5 : 1.05,
        h = 0.65 + r() * 0.5,
        t = r();
      k(M, '#b3aea2', 0, 0.1, 1.05, w + 0.14, 0.36, 2.2);
      k(M, t < 0.75 ? c : '#5a4634', 0, 0.3, 1.1, w - 0.06, 0.07, 1.95);
      k(M, '#9a958a', 0, 0.36, 0.08, w * 0.9, 0.24, 0.34);
      if (t < 0.12) {
        // kříž
        k(M, '#8a8783', 0, 0.95, 0.08, 0.13, 1.1, 0.11);
        k(M, '#8a8783', 0, 1.15, 0.08, 0.6, 0.13, 0.11);
      } else {
        k(M, c, 0, 0.46 + h / 2, 0.08, w * 0.78, h, 0.15);
        if (t > 0.6) k(M, c, 0, 0.5 + h, 0.08, w * 0.5, 0.12, 0.14);
        // zlatavé proužky místo písma
        for (let e = 0; e < 3; e++) k(M, '#b09a5c', 0, 0.55 + h * 0.75 - e * 0.13, 0.16, w * (0.42 - e * 0.09), 0.025, 0.012);
      }
      if (r() < 0.7) {
        const f = KV[(r() * 5) | 0];
        k(M, '#4f6a3a', (r() - 0.5) * 0.4, 0.42, 0.55, 0.26, 0.18, 0.2);
        for (let e = 0; e < 3; e++) k(M, f, (r() - 0.5) * 0.4, 0.54, 0.5 + r() * 0.2, 0.1, 0.09, 0.1);
      }
      if (r() < 0.45) k(M, r() < 0.6 ? '#a82a2a' : '#e0ddd2', w * 0.3, 0.42, 0.85, 0.09, 0.18, 0.09);
    }
    plotPridej(...hrM(a + 0.2, v), ...hrM(b - 0.2, v), 0.95);
    for (let e = a + 1; e < b; e += 2) k(na(e, v - 1.1), '#8f8674', 0, 0, 0, 2.02, 0.1, 1.1); // pěšina mezi řadami
  }
  for (let v = 0.6; v < 74; v += 1.2) k(na(HRG, v), v % 2.4 < 1.2 ? '#8f8674' : '#8a816f', 0, 0.02, 0, 3, 0.12, 1.24);
  // kříž na konci cesty, konev a kohoutek
  const K = na(HRG + 0.2, 62);
  k(K, '#a39d90', 0, 0.35, 0, 1.4, 0.9, 1.1);
  k(K, '#8d8779', 0, 1.1, 0, 0.8, 0.7, 0.6);
  k(K, '#4a4540', 0, 2.8, 0, 0.17, 2.8, 0.14);
  k(K, '#4a4540', 0, 3.4, 0, 1.3, 0.17, 0.14);
  navesK.push([K.elements[12], K.elements[14], 0.9]);
  const W = na(HRG + 3.4, 23.6);
  dil(o, 'v', '#9a958a', 0, 0.35, 0, 0.42, 0.8, 0.42, W);
  dil(o, 'v', '#4a6a70', 0, 0.74, 0, 0.36, 0.04, 0.36, W);
  dil(o, 'v', '#8d9698', 0.5, 0.6, 0, 0.035, 1.3, 0.035, W);
  k(W, '#8d9698', 0.38, 1.2, 0, 0.26, 0.04, 0.04);
  for (const [a, b] of [[0.9, '#2f8a4a'], [1.2, '#3a6ab0']]) dil(o, 'v', b, a, 0.18, 0.1, 0.12, 0.32, 0.12, W); // prettier-ignore
  navesK.push([W.elements[12], W.elements[14], 0.6]);
  // ---- točna před bránou: ostrůvek s obrubou z kostek, patníky, kontejner
  const I = [-287, -556.4];
  for (let i = 0; i < 70; i++) {
    const a = (i / 70) * Math.PI * 2,
      x = I[0] + Math.cos(a) * 6.2,
      z = I[1] + Math.sin(a) * 4.4;
    dil(
      o,
      'k',
      KA[i % 4],
      0,
      0.04,
      0,
      0.5,
      0.16,
      0.16,
      new THREE.Matrix4().makeRotationY(Math.atan2(-Math.cos(a) * 4.4, -Math.sin(a) * 6.2)).setPosition(x, vyska(x, z), z),
    );
  }
  for (const [x, z, b] of [[-287.6, -561.2, 1], [-293.4, -555.6, 0]]) {
    const M = new THREE.Matrix4().setPosition(x, vyska(x, z), z);
    for (let i = 0; i < 5; i++) dil(o, 'v', b ? (i % 2 ? '#24272a' : '#e2b52c') : '#2f5a48', 0, 0.1 + i * 0.2, 0, 0.07, 0.2, 0.07, M);
    navesK.push([x, z, 0.12]);
  } // prettier-ignore
  const J = na(HRG - 0.6, -1.7, 0.1);
  k(J, '#8f979a', 0, 0.7, 0, 1.35, 0.95, 1);
  k(J, '#7d8587', 0, 1.22, 0, 1.45, 0.12, 1.1);
  for (const e of [-0.5, 0.5]) k(J, '#24272a', e, 0.12, 0.35, 0.1, 0.2, 0.2);
  navesK.push([J.elements[12], J.elements[14], 0.8]);
  const m = new THREE.Mesh(geo(o.p, { col: o.c, no: o.no }), new THREE.MeshLambertMaterial({ vertexColors: true }));
  m.castShadow = m.receiveShadow = true;
  scene.add(m);
  zblizka.push([m, ...hrM(HRB.w / 2, HRB.h / 2), 420]);
}
