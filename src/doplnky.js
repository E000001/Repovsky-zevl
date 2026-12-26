// ---------- další domy podle čísel od obyvatel, vstup do továrny čp. 184 a čistírna odpadních vod ----------
// Čp. 93, 96, 162, 163, 184, 218 a 226. Polohy z parcel a ortofota (ČÚZK, CC BY 4.0), vzhled podle pohledů z ulice;
// ty sloužily jen jako předloha pro oči. Bez log, jmen a čitelných nápisů.
Object.assign(FASN, {
  103: ['#ece0bf', 'p', '-', 'w', 'L', '-', 'h'],
  105: ['#e2ca92', 'o', '-', 'w', '-', '-', 'c'],
  169: ['#e4e1d9', 'o', '-', 'b', 'L', 'F'],
  170: ['#d9d2c2', 'o', '-', 'b', 'W', 'F'],
  227: ['#efcb70', 'o', '-', 'b', '-', '-', 'c'],
  241: ['#a86a48', 'c', '-', 'b', '-', '-', 't'],
  271: ['#e9e6de', 'o', '-', 'd', '-', 'F'],
});
Object.assign(HMOTY, {
  103: 'S0-100,84,118',
  105: 'P0-100,46,84,p42',
  106: 'P0-100,48,84',
  169: 'F0-52,72,e7 F50-100,58,e7',
});
Object.assign(PRUC, {
  103: 'z50,0,999,30,#c4b59c z50,57,999,3,#c9a366 z50,84,999,2,#c9a366',
  169: 'O24,50,30,13b z75,29,46,27,#4b4038 O75,31,36,18b b75,27,48,#3a2620 z77,0,20,24,#8a5038,1 d77,0,11,21b o25,9,16,12b',
  170: 'z72,29,50,24,#a89f92 O72,35,32,13b b72,28,48,#8d8274 g76,0,26,21b O24,34,18,15b o24,9,14,12b',
  227: 's#d9c08a g17,0,26,21b o59,42,12,13b o75,42,12,13b d56,0,11,22b o78,9,12,13b',
});
Object.assign(ZELEN, {
  103: 's12.6,1.4,5 s14.2,2.6,6',
  105: 'x-6,8,0,4 s2.7,2.1,4.4 s-3,2.4,4',
  169: 'x-2,12,1,9',
  170: 'x-3,13,1,12',
  227: 'x-5,16,0.5,12 s5.2,4,5.6 t1.2,3.6,1.8',
  241: 'x-30,30,0.5,40',
});
// ploty jako v PLOTYS, jen čára je zadaná body zleva při pohledu z ulice; délky se natáhnou na její délku
const PLOTYC = [
  // 162: vodorovná hnědá prkna mezi béžovými pilíři
  [
    197.3,
    -114.88,
    176.6,
    -118.42,
    'V5.4,#3a241c,#dccbaf v4,#3a241c,#dccbaf V0.8,#3a241c,#dccbaf v1.1,#3a241c,#dccbaf V9.7,#3a241c,#dccbaf',
  ],
  // 163: červenohnědé laťky mezi bílými cihlovými pilíři
  [176.6, -118.42, 156.4, -121.87, 'P4,#6a2f26,#ebe7de p3.8,#6a2f26,#ebe7de,0 p1.2,#6a2f26,#ebe7de,0 P11.4,#6a2f26,#ebe7de'],
  // 218: laťky mezi žlutými štípanými pilíři, posuvná vrata proti garáži a branka proti dveřím
  [
    481.55,
    150.37,
    463.17,
    146.16,
    'P1.8,#4f3430,#c9b080 p4.2,#4f3430,#c9b080,0 P3.6,#4f3430,#c9b080 p1.2,#4f3430,#c9b080,0 P8,#4f3430,#c9b080',
  ],
  // 93: laťkový plot s otevřeným vjezdem, dál drátěnka se zelenou plachtou
  [61.5, -357.2, 48.6, -358.2, 'L7.6,#7a3626 _3.6 L1.8,#7a3626'],
  [47.2, -358.4, 40.5, -359.65, 'O1,#1f4a42'],
  // 226: kovaná brána mezi cihlovými sloupky a túje podél zahrady
  [397.9, -263.7, 393.8, -259, 'a1.3,#1f2226,#a9724c A0.4,#1f2226,#a9724c a4.4,#1f2226,#a9724c'],
  [394, -296, 397.6, -266, 'H1'],
  // 184: červená vrata areálu
  [-0.4, -358.3, -7.6, -360.2, 'q3.6,#8f2430,#8f2430,3 q3.6,#8f2430,#8f2430,3'],
  [-11.4, -360.6, -14, -361.2, 'N1,#8f2430'],
  // čistírna: zelené pletivo, dvoukřídlá vrata a pole kolmo k nim
  [-134.6, -268.4, -131.4, -275.4, 'n1,#1f5a48,,2 n1,#1f5a48,,2'],
  [-131.4, -275.4, -127.4, -279.6, 'N1,#1f5a48'],
  [-127.4, -279.6, -124.6, -291, 'N1,#1f5a48'],
  [-137, -264, -134.6, -268.4, 'N1,#1f5a48'],
  [-170.4, -274.6, -137, -264, 'N1,#1f5a48'],
  [-163.8, -298.2, -170.4, -274.6, 'N1,#1f5a48'],
  [-133, -289.6, -163.8, -298.2, 'N1,#1f5a48'],
];
const KANC = [[-0.2, -358.4], [18.3, -355.2], [13.5, -327.2], [-5.5, -330.6]], // prettier-ignore
  NIZKA = [[[-31.6, -363.5], [-48.6, -367.7]], [[-25, -363.5], [-31.3, -365]], [[-10.4, -358.2], [-25.4, -361.9]], [[-47.8, -371], [-64, -374.9]]], // prettier-ignore
  COVB = [[-148.8, -292.8], [-137.2, -289.2], [-138.3, -285.4], [-149.9, -289.2]], // prettier-ignore
  COVK = [[-167, -278.6], [-163, -293], [-152.4, -290], [-151.6, -285], [-145.8, -282], [-145, -273.6], [-157.4, -272.6]]; // prettier-ignore
let kancN = 0; // číslo přidaného domu s kancelářemi
STAV[273] = [];
const plotCara = (x0, z0, x1, z1, u) => {
  const l = Math.hypot(x1 - x0, z1 - z0),
    t = [(x1 - x0) / l, (z1 - z0) / l],
    S = u.split(' ').map(q => +q.slice(1).split(',')[0]),
    k = l / S.reduce((a, b) => a + b);
  let i = 0;
  plotSever(
    { A: new THREE.Vector2(x0, z0), t, N: [-t[1], t[0]] },
    '0,0|' + u.replace(/(^| )(.)[\d.]+/g, (_, m, c) => m + c + S[i++] * k),
  );
};
function doplnkyData() {
  // drátěnka z dat pod novými čarami zmizí, ostatní zahrady zůstanou
  for (const q of PLOTYC) plotCara(...q);
  // továrna: nízká hala a před ní dvoupatrové kanceláře
  const v = P => Math.min(...P.map(q => vyskaT(q[0], q[1]))),
    h = D.domy[217];
  h[4] = [...KANC[2], 8.9, -300.6, -104, -319.9, -99.9, -344.2, ...KANC[3]];
  h[2] = h[1] + 7.4;
  h[3] = h[1] + 8;
  const y = v(KANC);
  kancN = D.domy.length;
  D.domy.push([0, y, y + 7, y + 7.2, KANC.flat(), 1, []]);
  STAV[kancN] = [];
  const nz = D.domy[273];
  nz[2] = nz[1] + 3.3;
  nz[3] = nz[1] + 3.5;
  // márnice na hřbitově a nádrž čistírny jsou přízemní
  for (const [n, w] of [[271, 3.5], [283, 4.2], [328, 3.6], [327, 2.7]]) [D.domy[n][2], D.domy[n][3]] = [D.domy[n][1] + w, D.domy[n][1] + w + 0.2]; // prettier-ignore
  STAV[283] = STAV[328] = STAV[327] = [];
  const yc = v(COVB);
  STAV[D.domy.length] = [];
  D.domy.push([0, yc, yc + 3, yc + 3.2, COVB.flat(), 1, []]);
  const venku = P => q => !uvPoly(P, q[0], q[1]),
    cov = [[-171, -274], [-164, -311], [-124, -300], [-124, -280], [-131, -266], [-137, -263]], // prettier-ignore
    louka = [[-134, -262], [-124, -292], [-78, -284], [-88, -262]], // prettier-ignore
    vstup = [[-50, -377], [22, -362], [20, -325], [-12, -328], [-12, -352], [-50, -364]], // prettier-ignore
    dvur = [[366, -281], [395, -284], [398, -262], [392, -258], [368, -262]]; // prettier-ignore
  for (const P of [cov, louka, vstup, dvur]) {
    D.kere = D.kere.filter(venku(P));
    D.stromy = D.stromy.filter(venku(P));
  }
  D.kere = D.kere.filter(q => !(q[0] > 176 && q[0] < 197 && q[1] > -119.5 && q[1] < -112));
  // jalovce v bílém štěrku před kancelářemi, zakrslé jehličnany za vraty
  for (let i = 0; i < 9; i++) D.kere.push([16.5 - i * 1.75, -358.4 - i * 0.3, 0.8 + (i % 3) * 0.25, 0x2f4a30]);
  for (let i = 0; i < 5; i++) D.kere.push([-3 - i * 0.5, -353 + i * 2.6, 1 + (i % 2) * 0.4, 0x557043]);
  D.stromy.push([-14.5, -347.5, 9, 2.2, 0x2f4430, 1], [-9.6, -350.4, 4.6, 1.8, 84, 4]);
  // kvetoucí sakura u příjezdu, túje a jehličnany v zahradě čp. 226
  D.stromy.push([371, -266, 5, 1.2, 0x33482f, 1], [379.5, -262.8, 3.4, 0.8, 84, 4]);
  // tři tmavé túje těsně u sebe před čp. 163
  for (const [u, w, c] of [[1.8, 6.4, 7], [2.9, 6.9, 7.8], [4, 6.4, 7.3]]) D.stromy.push([...severMisto(170, u, w), c, 0.85, 84, 4]); // prettier-ignore
  // túje za severním plotem čp. 96
  for (let i = 0; i < 9; i++)
    D.stromy.push([-15.6 + i * 0.95, -80 + i * 0.14 - (i > 6 ? 0.2 : 0), 2.5 + (i % 3) * 0.3, 0.55, 84, 4]);
  // keře v čistírně a zlatý keř u budovy
  D.kere.push([-134.5, -284, 2.2, 0xa79a4a], [-168, -283, 2.4, 0x4f6a34], [-167, -290, 2.8, 0x4a6432]);
}
// hranol nad obrysem [[x, z], …]
function hranol(o, P, y0, y1, b) {
  const s = new THREE.Shape(P.map(q => new THREE.Vector2(q[0], -q[1])));
  const g = new THREE.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false }).rotateX(-Math.PI / 2);
  dil(o, g.index ? g.toNonIndexed() : g, b, 0, y0, 0, 1, 1, 1, new THREE.Matrix4());
}
// svah mezi dolním obrysem a stejným obrysem staženým ke středu
function valZem(o, P, y0, y1, k, b) {
  const cx = P.reduce((a, q) => a + q[0], 0) / P.length,
    cz = P.reduce((a, q) => a + q[1], 0) / P.length,
    n = q => [cx + (q[0] - cx) * k, y1, cz + (q[1] - cz) * k],
    p = [],
    sm = THREE.ShapeUtils.area(P.map(q => new THREE.Vector2(...q))) > 0;
  P.forEach((q, i) => {
    const w = P[(i + 1) % P.length],
      [A, B] = sm ? [q, w] : [w, q],
      [a, c] = [
        [A[0], y0, A[1]],
        [B[0], y0, B[1]],
      ];
    p.push(...a, ...n(B), ...c, ...a, ...n(A), ...n(B), ...n(A), cx, y1, cz, ...n(B));
  });
  dil(o, geo(p), b, 0, 0, 0, 1, 1, 1, new THREE.Matrix4());
}
// stěna mezi levým a pravým rohem při pohledu zvenku: osa x podél, z ven
const celo = (L, R, y) => {
  const l = Math.hypot(R[0] - L[0], R[1] - L[1]),
    M = new THREE.Matrix4().makeRotationY(Math.atan2(-(R[1] - L[1]), R[0] - L[0])).setPosition(L[0], y, L[1]);
  return { l, M };
};
const oknoN = (o, M, x, y, w, h, b = '#3b2c26', n = 2) => {
  dil(o, 'k', b, x, y + h / 2, 0.03, w, h, 0.1, M);
  for (let i = 0; i < n; i++)
    dil(o, 'k', '#46545e', x + ((i + 0.5) / n - 0.5) * (w - 0.08), y + h / 2, 0.06, w / n - 0.14, h - 0.16, 0.08, M);
};
function doplnky(o) {
  const bod = (x, z, r = 0) => new THREE.Matrix4().makeRotationY(r).setPosition(x, vyska(x, z), z),
    k = (M, b, ...a) => dil(o, 'k', b, ...a, M),
    v = (M, b, ...a) => dil(o, 'v', b, ...a, M);
  // ---- čp. 184: kanceláře
  {
    const [, zem] = D.domy[kancN],
      BI = '#efeee9',
      H = zem + 7;
    hranol(o, KANC, zem - 0.6, H, BI);
    hranol(o, KANC, H, H + 0.14, '#5a5d5e');
    const s = celo(KANC[1], KANC[0], zem);
    for (const x of [2.2, 5.8, 12.6, 16.2]) oknoN(o, s.M, x, 4.4, 2.3, 1.5);
    for (const x of [12.6, 16.2]) oknoN(o, s.M, x, 1.1, 2.3, 1.5);
    // prosklené schodiště přes obě patra, vchod se stříškou z vlnitého plechu
    oknoN(o, s.M, 9.2, 3.2, 1.2, 3.2, '#3b2c26', 1);
    k(s.M, '#3b2c26', 4, 1.2, 0.04, 3, 2.5, 0.12);
    for (const x of [3.2, 4.7]) k(s.M, '#5a6a74', x, 1.2, 0.09, 1.3, 2.3, 0.1);
    k(s.M, '#7d2a26', 4.4, 2.85, 1, 5.4, 0.22, 2.1);
    for (let i = 0; i < 18; i++) k(s.M, '#93322c', 1.9 + i * 0.3, 2.97, 1, 0.12, 0.05, 2.1);
    k(s.M, '#e9e6de', 1.9, 1.35, 1.7, 0.45, 2.9, 0.45);
    k(s.M, '#aaa69b', 4.4, 0.04, 1.2, 5.2, 0.16, 2.6);
    k(s.M, '#c9c6bd', 7.6, 1.7, 0.06, 0.9, 0.6, 0.06); // prázdná cedulka
    for (const [L, R] of [[KANC[2], KANC[1]], [KANC[0], KANC[3]]]) {
      const c = celo(L, R, zem),
        n = 9;
      for (let i = 0; i < n; i++) for (const y of [1.1, 4.4]) oknoN(o, c.M, ((i + 0.5) * c.l) / n, y, 1.9, 1.5);
      k(c.M, '#c9c6bd', c.l / 2, 0.2, 0.02, c.l, 0.7, 0.06);
    } // prettier-ignore
    // bílý štěrk s betonovými truhlíky
    for (let i = 0; i < 8; i++) {
      const x = 17 - i * 2.2,
        z = -358.3 - i * 0.38;
      k(bod(x, z, -0.17), '#aaa69a', 0, 0.02, -0.4, 2.3, 0.08, 2.6);
      if (i % 3 == 1) k(bod(x, z - 1.9, -0.17), '#c6c2b7', 0, 0.2, 0, 1.1, 0.42, 0.45);
    }
    // stožáry s vlajkami: evropská a česká
    [[20.6, -359.4], [22.2, -359]].forEach(([x, z], i) => {
      const M = bod(x, z, 0.3);
      v(M, '#dfe2e2', 0, 3.6, 0, 0.05, 7.4, 0.05);
      navesK.push([x, z, 0.15]);
      if (i) {
        k(M, '#eef0ee', 0.75, 6.65, 0, 1.4, 0.46, 0.03);
        k(M, '#b8262e', 0.75, 6.2, 0, 1.4, 0.46, 0.03);
        for (let j = 0; j < 5; j++) k(M, '#24478f', 0.12 + j * 0.13, 6.43, 0, 0.13, 0.92 - j * 0.19, 0.05);
      } else {
        k(M, '#24478f', 0.75, 6.43, 0, 1.4, 0.92, 0.03);
        for (let j = 0; j < 12; j++) k(M, '#e8c53a', 0.75 + Math.cos(j * 0.5236) * 0.28, 6.43 + Math.sin(j * 0.5236) * 0.28, 0, 0.06, 0.06, 0.05);
      }
    }); // prettier-ignore
  }
  // ---- vrátnice s turniketem, příhradový nosník nad vraty, ostrůvek s lampou
  {
    const M = bod(-9.4, -357.4, -0.25);
    k(M, '#eceae4', 0, 1.25, 0, 3, 2.7, 3.4);
    k(M, '#6f7476', 0, 2.68, 0, 3.4, 0.14, 3.8);
    k(M, '#2c3033', 0.35, 1.1, -1.72, 1.1, 2.1, 0.06);
    for (let i = 0; i < 6; i++) k(M, '#b9bfc1', 0.35, 0.3 + i * 0.32, -1.76, 1, 0.05, 0.06);
    k(M, '#d9dcda', 1.15, 1.1, -2.1, 0.07, 2.05, 0.85);
    k(M, '#46545e', -0.95, 1.5, -1.72, 0.7, 0.9, 0.06);
    navesK.push([-9.4, -357.4, 2]);
    const y = vyska(-4, -359),
      A = [0, 5.2, 0];
    for (const [x, z] of [[-0.9, -357.9], [-11.8, -360.2]]) {
      const S = bod(x, z, -0.21);
      k(S, '#e6e6e1', 0, 2.6, 0, 0.12, 5.4, 0.12);
      k(S, '#e6e6e1', 0.3, 2.6, 0, 0.08, 5.4, 0.08);
      for (let i = 0; i < 9; i++) k(S, '#e6e6e1', 0.15, 0.4 + i * 0.58, 0, 0.3, 0.05, 0.05);
      navesK.push([x, z, 0.3]);
    } // prettier-ignore
    const N = new THREE.Matrix4().makeRotationY(-0.21).setPosition(-6.3, y, -359.05);
    for (const e of [0, 0.45]) k(N, '#e6e6e1', 0, A[1] + e, 0, 11.4, 0.08, 0.08);
    for (let i = 0; i < 20; i++)
      dil(
        o,
        'k',
        '#e6e6e1',
        0,
        0,
        0,
        0.72,
        0.05,
        0.05,
        N.clone().multiply(new THREE.Matrix4().makeRotationZ(i % 2 ? 0.67 : -0.67).setPosition(-5.4 + i * 0.57, A[1] + 0.22, 0)),
      );
    // černožluté proužky na sloupcích vrat
    for (const [x, z] of [[-0.4, -358.3], [-4, -359.25], [-7.6, -360.2]]) for (let i = 0; i < 6; i++) k(bod(x, z), i % 2 ? '#e2b52c' : '#24272a', 0, 0.2 + i * 0.22, 0, 0.17, 0.22, 0.17); // prettier-ignore
    const I = bod(-6.6, -365.6, -0.24);
    k(I, '#8b877c', 0, 0.03, 0, 5.4, 0.16, 2.7);
    k(I, '#a29e92', 0, 0.09, 0, 5.1, 0.1, 2.4);
    v(I, '#a7acad', 0, 2.6, 0, 0.06, 5.2, 0.06);
    k(I, '#3a4043', 0.3, 5.2, 0, 0.7, 0.08, 0.35);
    k(I, '#2563b0', 0, 2.3, 0.08, 0.6, 0.6, 0.04);
    for (const [a, b, w, h] of [[-0.1, 2.3, 0.08, 0.42], [0.03, 2.47, 0.24, 0.07], [0.03, 2.29, 0.24, 0.07], [0.13, 2.38, 0.07, 0.24]]) k(I, '#f0f0ec', a, b, 0.105, w, h, 0.01); // prettier-ignore
    navesK.push([-6.6, -365.6, 0.2]);
    k(bod(-12.4, -361.8), '#c0392b', 0, 0.55, 0, 0.5, 1.1, 0.5);
  }
  // ---- nízký přízemní trakt s mřížemi, taškovou stříškou a červeným zábradlím u parkoviště
  {
    const [, zem, ok, , c] = D.domy[273],
      P = Array.from({ length: c.length / 2 }, (_, i) => [c[2 * i], c[2 * i + 1]]);
    hranol(o, P, zem - 0.6, ok, '#e3e0d7');
    hranol(o, P, ok, ok + 0.14, '#8a8b88');
    for (const [a, b] of NIZKA) {
      const s = celo(a, b, zem),
        n = Math.max(1, Math.round(s.l / 4.6));
      for (let i = 0; i < n; i++) {
        const x = ((i + 0.5) * s.l) / n;
        oknoN(o, s.M, x, 1.4, 1.1, 0.9, '#6b3a30', 1);
        for (let e = -2; e < 3; e++) k(s.M, '#8a8f90', x + e * 0.2, 1.85, 0.14, 0.03, 0.95, 0.03);
      }
    }
    const T = celo([-25, -363.5], [-31.3, -365], zem),
      S = T.M.clone().multiply(new THREE.Matrix4().makeRotationX(0.45).setPosition(T.l / 2, 2.75, 0.5));
    k(S, '#b5502f', 0, 0, 0, T.l + 0.4, 0.1, 1.5);
    for (let i = 0; i < 20; i++) k(S, '#c4603c', -T.l / 2 + (i * T.l) / 19, 0.06, 0, 0.12, 0.06, 1.5);
    const Z = celo([-13, -361.2], [-47, -369.6], 0),
      m = (x, w) => new THREE.Vector3(x, 0, w).applyMatrix4(Z.M);
    for (let x = 0; x < Z.l; x += 2.5) {
      const a = m(x, 1),
        b = m(x + 1.25, 1),
        R = bod(a.x, a.z);
      k(R, '#a8322c', 0, 0.45, 0, 0.08, 1, 0.08);
      const Q = new THREE.Matrix4().makeRotationY(Math.atan2(8.4, -34)).setPosition(b.x, vyska(b.x, b.z), b.z);
      for (const y of [0.5, 0.92]) k(Q, '#a8322c', 0, y, 0, 2.5, 0.06, 0.06);
      // čáry stání
      for (let j = 0; j < 4; j++) {
        const q = m(x, 2.2 + j * 1.25);
        k(
          new THREE.Matrix4().makeRotationY(Math.atan2(8.4, -34)).setPosition(q.x, vyska(q.x, q.z), q.z),
          '#e4e3dc',
          0,
          0.02,
          0,
          0.1,
          0.03,
          1.25,
        );
      }
    }
    const a = m(0, 1),
      b = m(Z.l, 1);
    plotPridej(a.x, a.z, b.x, b.z, 0.95);
  }
  // ---- čp. 93: hnědé lodžie do dvora, komín ve štítu, kůlna za plotem, žlutá skříň plynu
  {
    const { A, t, N, h, l } = severRam(103),
      zem = D.domy[103][1],
      p = (u, w) => [A.x + t[0] * u + N[0] * w, A.y + t[1] * u + N[1] * w],
      zap = N[0] * 0 + t[0] < 0 ? l : 0, // západní roh štítu
      [a, b] = [p(zap, 0), p(zap, -h)],
      s = celo(a, b, zem),
      S = s.M.elements[8] < 0 ? s : celo(b, a, zem);
    for (const x of [S.l * 0.27, S.l * 0.73])
      for (const y of [0, 2.8, 5.6]) {
        if (y) {
          k(S.M, '#4a3026', x, y + 0.55, 1.15, 4.4, 1.05, 0.08);
          for (const e of [-2.2, 2.2]) k(S.M, '#4a3026', x + e, y + 1.3, 0.58, 0.1, 2.7, 1.2);
          k(S.M, '#b9b2a4', x, y - 0.02, 0.58, 4.4, 0.14, 1.2);
        }
        oknoN(o, S.M, x - 1, y + 0.9, 1.5, 1.5, '#ecebe5');
        oknoN(o, S.M, x + 1.2, y + 0.15, 0.9, 2.2, '#ecebe5', 1);
      }
    const K = p(l / 2, -0.7);
    k(new THREE.Matrix4().setPosition(K[0], zem, K[1]), '#a49b8e', 0, 11.6, 0, 1.1, 2, 0.7);
    k(new THREE.Matrix4().setPosition(K[0], zem, K[1]), '#6b665f', 0, 12.65, 0, 1.25, 0.12, 0.85);
    const U = bod(35, -357.6, 0.12);
    k(U, '#8b857a', 0, 1, 0, 5, 2.4, 4);
    sedlo(o, U, 5, 2.2, 4, 1.1, '#6e6a63', '#7d776c');
    navesK.push([33.6, -357.6, 2], [36.4, -357.6, 2]);
    const Y = bod(47.9, -358.3, 0.08);
    k(Y, '#cfc6b4', 0, 0.7, 0, 1.1, 1.6, 0.4);
    k(Y, '#e0b52e', 0, 0.75, 0.21, 0.7, 0.5, 0.03);
    k(Y, '#e0b52e', 0, 0.75, -0.21, 0.7, 0.5, 0.03);
    navesK.push([47.9, -358.3, 0.5]);
  }
  // ---- čp. 218: tašková stříška nad dveřmi na dřevěných vzpěrách
  {
    const { A, t, N } = severRam(227),
      l = 14,
      zem = D.domy[227][1],
      M = new THREE.Matrix4()
        .makeRotationY(Math.atan2(N[0], N[1]))
        .setPosition(A.x + t[0] * l * 0.45, zem, A.y + t[1] * l * 0.45),
      S = M.clone().multiply(new THREE.Matrix4().makeRotationX(0.5).setPosition(0, 2.95, 0.6));
    k(S, '#b04c2c', 0, 0, 0, 2.5, 0.09, 1.5);
    for (let i = 0; i < 9; i++) k(S, '#c25c38', -1.2 + i * 0.3, 0.06, 0, 0.12, 0.05, 1.5);
    for (const x of [-1, 1]) {
      k(M, '#5a3a24', x, 2.2, 0.1, 0.12, 1.3, 0.12);
      dil(
        o,
        'k',
        '#5a3a24',
        0,
        0,
        0,
        0.1,
        1.3,
        0.1,
        M.clone().multiply(new THREE.Matrix4().makeRotationX(0.8).setPosition(x, 2.15, 0.5)),
      );
    }
    const D_ = bod(468.4, 147.35, -0.24);
    for (const x of [-0.75, 0.75]) k(D_, '#eceae3', x, 0.75, -0.1, 0.9, 0.9, 0.3); // dvířka měřičů
  }
  // ---- čp. 226: růžově kvetoucí sakura u příjezdu
  {
    const M = bod(389.4, -273.6);
    let R = 77;
    const r = () => (R = (R * 16807) % 2147483647) / 2147483647,
      g = new THREE.IcosahedronGeometry(1, 0).toNonIndexed();
    v(M, '#5a4438', 0, 1, 0, 0.16, 2.2, 0.16);
    for (let i = 0; i < 6; i++) {
      const V = M.clone()
        .multiply(new THREE.Matrix4().makeRotationY(i * 1.05))
        .multiply(new THREE.Matrix4().makeRotationZ(-0.85).setPosition(0, 1.9, 0));
      dil(o, 'k', '#5a4438', 0, 1.05, 0, 0.1, 2.2, 0.1, V);
    }
    for (let i = 0; i < 90; i++) {
      const a = r() * 6.28,
        q = Math.sqrt(r()) * 2.9,
        w = 0.3 + r() * 0.36;
      dil(
        o,
        g,
        ['#e08aa8', '#d9769a', '#eaa6bc', '#cf6a90'][i % 4],
        Math.cos(a) * q,
        3.1 + (1 - (q / 3) ** 2) * 1.9 * r() + r() * 0.4,
        Math.sin(a) * q,
        w,
        w * 0.62,
        w,
        M,
      );
    }
    navesK.push([389.4, -273.6, 0.3]);
  }
  // ---- čp. 96: římsa a okénko ve štítu k severu
  {
    const { A, t, N } = severRam(105),
      zem = D.domy[105][1],
      S = celo([A.x - N[0] * 10.3, A.y - N[1] * 10.3], [A.x, A.y], zem);
    k(S.M, '#d8c9a4', S.l / 2, 4.6, 0.12, S.l, 0.22, 0.3);
    k(S.M, '#c9b98f', S.l / 2, 4.78, 0.16, S.l, 0.08, 0.42);
    oknoN(o, S.M, S.l / 2, 5.7, 0.9, 1.1, '#ecebe5', 1);
  }
  cistirna(o, bod, k, v);
}
// ---- čistírna odpadních vod: val s nádržemi, provozní domek, válcová nádrž, česle u vrat
function cistirna(o, bod, k, v) {
  const yv = Math.min(...COVK.map(q => vyska(...q))),
    Y = yv + 1.5;
  valZem(o, COVK, yv - 0.3, Y, 0.86, '#44562f');
  COVK.forEach((q, i) => plotPridej(...q, ...COVK[(i + 1) % COVK.length], 9));
  const nadrz = (P, dno) => {
    P.forEach((q, i) => {
      const r = P[(i + 1) % 4],
        s = celo(q, r, Y);
      dil(o, 'k', '#aaa498', s.l / 2, 0.1, 0, s.l + 0.25, 0.9, 0.28, s.M);
      for (const y of [0.95, 1.4]) dil(o, 'k', '#b3b9ba', s.l / 2, y, 0, s.l, 0.045, 0.045, s.M);
      for (let j = 0, n = Math.round(s.l / 1.6); j <= n; j++)
        dil(o, 'k', '#b3b9ba', (j * s.l) / n, 0.95, 0, 0.05, 0.95, 0.05, s.M);
    });
    hranol(o, P, Y, Y + 0.12, dno);
  };
  const V1 = [[-160.6, -286.4], [-155.6, -285], [-158.4, -276.8], [-163.6, -278.4]], // prettier-ignore
    V2 = [[-155, -281.6], [-148.6, -279.7], [-150.2, -274.6], [-156.6, -276.6]]; // prettier-ignore
  nadrz(V1, '#4b4136');
  nadrz(V2, '#5a4c40');
  const E = new THREE.Matrix4().setPosition(-159.6, Y, -281.7);
  v(E, '#8f897d', 0, 0.2, 0, 2.2, 0.7, 2.2);
  v(E, '#2f3027', 0, 0.23, 0, 2, 0.7, 2);
  k(E, '#b3b9ba', 0, 0.8, 0, 5, 0.12, 0.7);
  for (const q of [1, 2, 3]) {
    const a = V2[0].map((c, i) => c + ((V2[1][i] - c) * q) / 4),
      b = V2[3].map((c, i) => c + ((V2[2][i] - c) * q) / 4),
      s = celo(a, b, Y);
    dil(o, 'k', '#8f897d', s.l / 2, 0.15, 0, s.l, 0.35, 0.16, s.M);
  }
  // betonový blok za nádrží a lávka se schody
  const B = [[-159.8, -290.8], [-155, -289.4], [-155.6, -285], [-160.6, -286.4]]; // prettier-ignore
  hranol(o, B, yv, Y + 0.7, '#98938a');
  // provozní domek
  {
    const zem = D.domy[kancN + 1][1];
    hranol(o, COVB, zem - 0.5, zem + 3, '#e6e2d9');
    hranol(o, COVB, zem + 3, zem + 3.12, '#8c4a3c');
    const s = celo(COVB[3], COVB[2], zem);
    for (const x of [1.2, 3.4, 6.2]) k(s.M, '#8a4f2c', x, 1.05, 0.03, 0.95, 2.1, 0.1);
    for (const x of [4.8, 8, 10.4]) oknoN(o, s.M, x, 1.1, 1, 1.2, '#5e3a26');
    const e = celo(COVB[2], COVB[1], zem);
    oknoN(o, e.M, e.l / 2, 1.1, 1.3, 1.2, '#5e3a26');
    k(s.M, '#a8382a', 2.3, 1.7, 0.08, 0.06, 3, 0.06);
  }
  // válcová nádrž z vlnitého plechu a dílna vedle ní
  {
    const [, zem, ok] = D.domy[283],
      M = new THREE.Matrix4().setPosition(-151.1, zem, -304),
      g = new THREE.CylinderGeometry(1, 1, 1, 28).toNonIndexed();
    dil(o, g, '#7f979c', 0, (ok - zem) / 2 - 0.2, 0, 5.5, ok - zem + 0.4, 5.5, M);
    for (let i = 0; i < 5; i++) dil(o, g, '#92a8ac', 0, 0.5 + i * 0.85, 0, 5.56, 0.08, 5.56, M);
    dil(o, g, '#c4cbca', 0, ok - zem + 0.05, 0, 5.6, 0.14, 5.6, M);
    const d = D.domy[328],
      P = [0, 1, 2, 3].map(i => [d[4][2 * i], d[4][2 * i + 1]]);
    hranol(o, P, d[1] - 0.5, d[2], '#e9e6df');
    hranol(o, P, d[2], d[2] + 0.2, '#4a4d4d');
    const s = celo(P[3], P[2], d[1]);
    oknoN(o, s.M, 1.6, 1.3, 1.2, 1.2, '#e9e8e2');
    k(s.M, '#7d8587', 4, 1.05, 0.03, 1, 2.1, 0.1);
    const u = celo(P[2], P[1], d[1]);
    oknoN(o, u.M, 2, 1.3, 1.4, 1.2, '#e9e8e2');
    // bílé technické kontejnery
    const c = D.domy[327],
      Q = [0, 1, 2, 3].map(i => [c[4][2 * i], c[4][2 * i + 1]]);
    hranol(o, Q, c[1] - 0.4, c[2], '#dfe1df');
    const w = celo(Q[3], Q[2], c[1]);
    for (let i = 0; i < 15; i++) k(w.M, '#cfd2d0', 0.3 + i * 0.47, 1.3, 0.02, 0.14, 2.5, 0.06);
    k(w.M, '#59626a', 5.6, 1.6, 0.06, 0.9, 0.7, 0.1);
  }
  // česle a lapák písku u plotu, betonové desky, šachta
  {
    const M = bod(-140.4, -269, -0.31);
    k(M, '#a8a296', 0, 0.12, 0, 6.6, 0.35, 1.7);
    k(M, '#3b3f3c', -1.6, 0.31, 0, 2.6, 0.04, 1);
    k(M, '#3b3f3c', 1.8, 0.31, 0, 2, 0.04, 0.7);
    for (const z of [-0.8, 0.8]) for (const y of [0.75, 1.2]) k(M, '#b3b9ba', 0, y, z, 6.4, 0.05, 0.05);
    for (let i = 0; i < 6; i++) for (const z of [-0.8, 0.8]) k(M, '#b3b9ba', -3.2 + i * 1.28, 0.75, z, 0.05, 0.95, 0.05);
    k(M, '#8f979a', -0.3, 0.6, 0, 0.9, 0.7, 0.8);
    navesK.push([-142, -268.5, 1], [-140.4, -269, 1], [-138.6, -269.6, 1]);
    const S = bod(-136.4, -270.4, -0.3);
    k(S, '#8a6a4c', 0, 0.35, 0, 1.7, 0.6, 1.2);
    k(S, '#cfcac0', 0, 0.72, 0, 2.1, 0.08, 1.5);
    navesK.push([-136.4, -270.4, 0.9]);
  }
  for (const [x, z, r] of [[-137.4, -273.4, 2.6], [-138.6, -283.6, 0.6]]) {
    const M = bod(x, z, r);
    v(M, '#8f979a', 0, 2.6, 0, 0.06, 5.2, 0.06);
    k(M, '#8f979a', 0.4, 5.2, 0, 0.9, 0.06, 0.06);
    k(M, '#d2d6d4', 0.95, 5.15, 0, 0.6, 0.12, 0.25);
    stozary.push([x, z]);
  } // prettier-ignore
  // hromada prutů a rezavá roura u plotu, zákazová tabulka na vratech bez textu
  for (let i = 0; i < 14; i++)
    dil(o, 'k', ['#7a4a34', '#6a5a48', '#8a5a3e'][i % 3], 0, 0, 0, 5.4, 0.07, 0.07,
      bod(-130.2, -283.4, 0.9 + i * 0.03).multiply(new THREE.Matrix4().makeRotationZ(0.1 + i * 0.012).setPosition(0, 0.5 + (i % 4) * 0.12, (i - 7) * 0.09))); // prettier-ignore
  dil(
    o,
    'v',
    '#7a4632',
    0,
    0,
    0,
    0.45,
    2.4,
    0.45,
    bod(-131.8, -280.6, 0.5).multiply(new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(0, 0.42, 0)),
  );
  navesK.push([-130.4, -283.2, 1.3], [-131.8, -280.6, 0.9]);
  const Z = bod(-133, -271.9, Math.atan2(7, 3.2)),
    kr = new THREE.CylinderGeometry(1, 1, 1, 20).rotateX(Math.PI / 2).toNonIndexed();
  k(Z, '#f0f0ec', 0, 1.1, 0.06, 0.42, 0.42, 0.02);
  dil(o, kr, '#c0282c', 0, 1.1, 0.075, 0.18, 0.18, 0.02, Z);
  dil(o, kr, '#f0f0ec', 0, 1.1, 0.08, 0.13, 0.13, 0.02, Z);
}
