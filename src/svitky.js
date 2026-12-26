// ---------- Preymesser: hala se svitky plechu, vlečka s vlakem, mostové jeřáby ----------
// Podle fotek od obyvatele (jen předloha pro oči). Čísla, nápisy a lidé jsou vymyšlené, znaky firem tu nejsou.
const SV = { W: 58, D: 26, H: 11.5, kz: 4.4, ul: 9.6 };
HALY.svitky = {
  jmeno: 'Hala se svitky plechu',
  dv: [194.62, -474.4, 2.821],
  od: 1.2,
  vstup: 'vejít do haly se svitky',
  vitej: 'Svitky plechu přijedou vlakem a odjedou kamionem k automobilce.',
  vitejDite: ' Drž se za žlutou čárou, nad hlavou jezdí jeřáb.',
  postav: svPostav,
  zast: [
    [30, 9.4, 'svitky', 'Jeden svitek váží 10 až 25 tun. Kdyby se rozvinul, plech by měřil přes kilometr.'],
    [42, 8.4, 'lokomotiva', 'Vlečka vede až do haly. Vlak se vykládá pod střechou, plech nesmí zmoknout.'],
    [14, 8.4, 'otevřený vagon', 'Plachta se shrne jako harmonika a jeřáb vybírá svitky shora.'],
    [50.4, 20, 'návěs', 'V podlaze návěsu je žlab, svitek v něm leží jako v kolébce. Pásy ho jistí proti posunutí.'],
    [47.6, 6.6, 'balíky plechu', 'Plech nastříhaný na tabule leží na hranolech, aby pod něj zajely vidle.'],
  ],
};
// svitek leží osou podél x, poloměr 1, délka 1; plášť je z pásů různě světlých, aby vypadal jako lesklý plech
const svG = (() => {
  let g;
  return () => {
    if (g) return g;
    const pl = [];
    for (let i = 0; i < 12; i++) {
      const a = new THREE.CylinderGeometry(1, 1, 1, 2, 1, true, (i * Math.PI) / 6, Math.PI / 6).toNonIndexed();
      a.rotateZ(Math.PI / 2);
      pl.push(a);
    }
    const mez = (r0, r1, a0 = 0, a1 = Math.PI * 2, n = 24) => {
        const q = [1, -1].map(s =>
          new THREE.RingGeometry(r0, r1, n, 1, a0, a1)
            .rotateY((s * Math.PI) / 2)
            .translate(s * 0.5, 0, 0)
            .toNonIndexed(),
        );
        return q;
      },
      dut = new THREE.CylinderGeometry(0.32, 0.32, 1, 14, 1, true).toNonIndexed().rotateZ(Math.PI / 2);
    // dutina je vidět zevnitř: opačné pořadí vrcholů i normály
    const P = dut.attributes.position.array,
      N = dut.attributes.normal.array;
    for (let i = 0; i < P.length; i += 9) for (let j = 0; j < 3; j++) [P[i + 3 + j], P[i + 6 + j]] = [P[i + 6 + j], P[i + 3 + j]];
    for (let i = 0; i < N.length; i++) N[i] = -N[i];
    return (g = { pl, celo: mez(0.32, 1), stred: mez(0.32, 0.46), vyr: mez(0.45, 0.98, 0.4, 1.1, 5), dut });
  };
})();
// b: 0 holý plech, 1 modré pásky, 2 oranžový obal, 3 modrý obal
function svSvitek(S, x, y, z, r, l, b = 0, q = 0) {
  const G = svG(),
    PL = [
      '#8f979b',
      '#a7afb3',
      '#c6cdd0',
      '#e6ebec',
      '#f3f6f6',
      '#c0c8cb',
      '#d8dedf',
      '#b4bcc0',
      '#98a1a5',
      '#7d868a',
      '#737c80',
      '#828b8f',
    ],
    d = (g, c, dx = 0, sx = l, k = 1) => S.d('h', g, c, x + dx, y, z, sx, r * k, r * k, [q, 0, 0]);
  G.pl.forEach((g, i) => S.d('h', g, PL[(i + 4) % 12], x, y, z, l, r, r));
  for (const g of G.celo) d(g, b == 2 ? '#dd4a26' : b == 3 ? '#2f6fc0' : '#aab1b4');
  for (const g of G.stred) d(g, '#d4d9da', 0, l + 0.012);
  if (b < 2) for (const g of G.vyr) d(g, b ? '#2b6fb8' : '#a97a4c', 0, l + 0.016);
  d(G.dut, '#4a5154');
  // stahovací pásky přes plášť
  for (const e of b == 1 ? [-0.26, 0.26] : [-0.3, 0, 0.3])
    for (const g of G.pl) d(g, b == 1 ? '#2a72c4' : '#23282b', e * l, b == 1 ? 0.12 : 0.035, 1.02);
  S.d('h', 'k', '#f4f5f1', x + l / 2 + 0.012, y + r * 0.62, z + r * 0.2, 0.01, 0.2, 0.28, [q, 0, 0]);
  return S;
}
// oblouk plachty: rovné boky, nahoře půlelipsa; délka 1 podél x, y od 0 do 2,5
const svOblouk = (() => {
  let g;
  return () => {
    if (g) return g;
    const s = new THREE.Shape();
    s.moveTo(-1.39, 0);
    s.lineTo(1.39, 0);
    s.lineTo(1.39, 1.35);
    s.bezierCurveTo(1.34, 2.1, 0.8, 2.5, 0, 2.5);
    s.bezierCurveTo(-0.8, 2.5, -1.34, 2.1, -1.39, 1.35);
    g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false, curveSegments: 5 })
      .translate(0, 0, -0.5)
      .rotateY(Math.PI / 2);
    if (g.index) g = g.toNonIndexed();
    // boky se vyhladí, čela zůstanou ostrá
    const P = g.attributes.position,
      N = g.attributes.normal;
    for (let i = 0; i < P.count; i++) {
      const y = P.getY(i),
        z = P.getZ(i);
      if (Math.abs(N.getX(i)) > 0.5 || y < 0.01) continue;
      const a = y <= 1.36 ? [0, Math.sign(z)] : [(y - 1.35) / 1.15, z / 1.39],
        l = Math.hypot(...a);
      N.setXYZ(i, 0, a[0] / l, a[1] / l);
    }
    return (g = g);
  };
})();
// nákladní vůz podél x, střed (x, z), délka 13; ot = shrnutá plachta
function svVagon(S, x, y, z, b, ot) {
  const { k, vz, vx } = S,
    L = 13,
    T = '#2a2723',
    O = svOblouk(),
    tm = new THREE.Color(b).lerp(new THREE.Color('#000000'), 0.35).getStyle();
  k(T, x, y + 1.02, z, L, 0.26, 2.5);
  for (const e of [-1, 1]) {
    k('#4a423a', x, y + 0.86, z + e * 1.22, L, 0.36, 0.1);
    k(T, x + e * 4.3, y + 0.52, z, 2.7, 0.3, 1.9);
    for (const a of [-0.9, 0.9]) for (const c of [-0.75, 0.75]) vz('#3d3a37', x + e * 4.3 + a, y + 0.46, z + c, 0.45, 0.14);
    for (const c of [-0.85, 0.85]) {
      k('#3b3733', x + e * (L / 2 + 0.3), y + 1.02, z + c, 0.6, 0.14, 0.14);
      vx('#23211f', x + e * (L / 2 + 0.6), y + 1.02, z + c, 0.2, 0.06);
    }
    // pevná čela vozu jsou o kus vyšší než plachta
    S.d('h', O, tm, x + e * (L / 2 - 0.18), y + 1.14, z, 0.34, 1.07, 1.04);
    k('#6b6660', x + e * (L / 2 + 0.02), y + 1.9, z, 0.05, 0.08, 2.2);
  }
  const r0 = -L / 2 + 0.35,
    r1 = ot ? -L / 2 + 5 : L / 2 - 0.35,
    m = x + (r0 + r1) / 2,
    w = r1 - r0,
    c = ot ? new THREE.Color(b).lerp(new THREE.Color('#c9b08a'), 0.6).getStyle() : b;
  S.d('h', O, c, m, y + 1.15, z, w, 1, 1);
  for (let i = 0, n = Math.round(w / (ot ? 0.34 : 1.35)); i <= n; i++)
    S.d('h', O, i % 2 && ot ? b : tm, x + r0 + (i * w) / n, y + 1.15, z, 0.07, 1.018, 1.018);
  k('#8a8177', m, y + 1.2, z, w, 0.08, 2.86);
}
// kab: barva budky, zab: barva zábradlí
function svLoko(S, x, y, z, kab = '#4f93cf', zab = '#5c5a56') {
  const { k, vz, vx, tyc, sv } = S,
    B = '#4f93cf',
    B2 = '#3c7bb4',
    T = '#2b2a29',
    R = zab;
  k(T, x, y + 0.98, z, 13, 0.42, 2.7);
  k('#74706a', x, y + 1.24, z, 13, 0.06, 2.8);
  for (const e of [-1, 1]) {
    k('#3a3936', x + e * 3.7, y + 0.55, z, 3.4, 0.34, 2);
    for (const a of [-1.2, 1.2]) for (const c of [-0.76, 0.76]) {
        vz('#4b4844', x + e * 3.7 + a, y + 0.5, z + c, 0.5, 0.14);
        vz('#2c2a28', x + e * 3.7 + a, y + 0.5, z + c * 1.2, 0.16, 0.1);
      } // prettier-ignore
    for (const c of [-0.88, 0.88]) {
      k('#3a3936', x + e * 6.72, y + 1, z + c, 0.5, 0.2, 0.2);
      k('#4a4845', x + e * 7, y + 1, z + c, 0.08, 0.42, 0.62);
    }
    // čelní deska s výstražnou hranou, hák a hadice
    k(T, x + e * 6.55, y + 0.72, z, 0.12, 0.9, 2.6);
    for (let i = 0; i < 6; i++) k(i % 2 ? '#b03a2a' : HA_ZLUT, x + e * 6.62, y + 0.3, z - 1.1 + i * 0.44, 0.03, 0.14, 0.42);
    k('#6d6862', x + e * 6.72, y + 0.95, z, 0.3, 0.12, 0.1);
    for (const c of [-0.35, 0.35]) k('#17181a', x + e * 6.66, y + 0.62, z + c, 0.05, 0.5, 0.05, [0, 0, 0.2]);
    // zábradlí
    for (const c of [-1.3, 1.3]) for (const a of [0, 0.7]) k(R, x + e * (6.4 - a), y + 1.75, z + c, 0.05, 1, 0.05);
    for (const c of [-0.95, 0.95]) {
      k(R, x + e * 6.45, y + 2.22, z + c, 0.05, 0.05, 0.72);
      k(R, x + e * 6.45, y + 1.75, z + c * 0.62, 0.05, 1, 0.05);
    }
  }
  k('#3b3a37', x, y + 0.62, z, 3, 0.62, 2.3);
  // dlouhá a krátká kapota, mezi nimi budka
  k(B, x + 2.6, y + 2.32, z, 6.4, 2.1, 1.7);
  k(B, x + 2.6, y + 3.46, z, 6.4, 0.2, 1.4);
  for (const e of [-1, 1]) {
    k(B, x + 5.82, y + 2.36, z + e * 0.72, 0.3, 2, 0.34, [0, e * 0.5, 0]);
    for (let i = 0; i < 6; i++) {
      k(B2, x + 0.1 + i, y + 2.2, z + e * 0.862, 0.82, 1.55, 0.02);
      for (let j = 0; j < 7; j++) k('#20303c', x + 0.1 + i, y + 2.42 + j * 0.075, z + e * 0.878, 0.62, 0.03, 0.015);
    }
  }
  k(B, x - 4.6, y + 1.98, z, 3, 1.42, 1.7);
  k(kab, x - 2, y + 2.55, z, 2.2, 2.56, 2.72);
  k(B2, x - 5.2, y + 2.72, z, 1.7, 0.1, 1.5);
  for (const e of [-0.6, 0.6]) vx('#f4f6ee', x - 6.12, y + 1.9, z + e, 0.12, 0.06);
  k('#5f6468', x - 2, y + 3.9, z, 2.5, 0.14, 2.9);
  for (const e of [-1, 1]) {
    k('#1b262d', x - 2, y + 3.12, z + e * 1.37, 1.5, 0.72, 0.03);
    k('#1b262d', x - 2 + e * 1.11, y + 3.2, z + 0.92, 0.03, 0.6, 0.6);
    k('#1b262d', x - 2 + e * 1.11, y + 3.2, z - 0.92, 0.03, 0.6, 0.6);
  }
  // čelo: chladič, světla
  k('#2b221c', x + 5.9, y + 2.3, z, 0.06, 1.5, 0.44);
  for (let j = 0; j < 14; j++) k('#7a6a58', x + 5.94, y + 1.62 + j * 0.105, z, 0.03, 0.035, 0.46);
  k('#6a4c37', x + 5.98, y + 1.42, z, 0.24, 0.5, 0.8);
  vx('#2a2f33', x + 5.93, y + 3.2, z, 0.15, 0.08);
  vx('#dfe6e8', x + 5.98, y + 3.2, z, 0.11, 0.03);
  for (const c of [-0.72, 0.72]) {
    k(B2, x + 6, y + 1.62, z + c, 0.2, 0.7, 0.34);
    vx('#22282b', x + 6.11, y + 1.78, z + c, 0.13, 0.03);
    S.d('s', 'v', '#ffffff', x + 6.12, y + 1.46, z + c, 0.13, 0.05, 0.13, [0, 0, Math.PI / 2]);
    tyc('#1d2a35', [x + 5.99, y + 2.1, z + c * 0.6], [x + 5.99, y + 2.7, z + c * 0.45], 0.025);
  }
}
function svPostav() {
  const { W, D, H, kz: KZ } = SV,
    sc = new THREE.Scene(),
    G_ = new THREE.Group(),
    S = haStavba(),
    { k, vx, vz, sv, tyc } = S,
    pr = [],
    Z = (x0, z0, x1, z1, h) => pr.push([x0, z0, x1, z1, h]),
    d = { sc, G_, W, D, H, pr, dvere: [45], start: [45, 24.3, Math.PI / 2], hluk: 0.52 },
    ZE = '#8c9c48',
    ZT = '#76863a';
  sc.add(G_);
  // ---- kolej v podlaze a souprava: otevřený vůz, zavřený vůz, lokomotiva čelem do haly
  for (const e of [-0.72, 0.72]) {
    k('#2c2826', W / 2, 0.006, KZ + e * 0.86, W, 0.012, 0.12);
    k('#7a5f4c', W / 2, 0.012, KZ + e, W, 0.024, 0.09);
  }
  svVagon(S, 12.4, 0, KZ, '#a8262a', 1);
  svVagon(S, 26.6, 0, KZ, '#7d2a2c', 0);
  svLoko(S, 41, 0, KZ);
  Z(4.8, KZ - 1.45, 48.2, KZ + 1.45, 4);
  for (let i = 0; i < 6; i++) k('#c9ccca', 11.2 + i * 1.35, 1.35, KZ + 1.1, 0.12, 0.5, 0.2);
  // ---- svitky na betonových trámcích: tři řady dole, dvě v sedlech nahoře
  const rady = [13.2, 15.3, 17.4],
    X0 = 3,
    X1 = 38;
  for (const z of rady)
    for (const e of [-0.52, 0.52]) {
      k('#a9aaa5', (X0 + X1) / 2, 0.11, z + e, X1 - X0 + 1, 0.22, 0.24);
      k('#84857f', (X0 + X1) / 2, 0.24, z + e * 0.92, X1 - X0 + 1, 0.05, 0.1);
    }
  rady.forEach((z, j) => {
    for (let x = X0, i = 0; x < X1; i++) {
      const l = 1.25 + ((i * 7 + j * 3) % 5) * 0.14,
        r = 0.92 + ((i * 5 + j) % 4) * 0.035;
      svSvitek(S, x + l / 2, 0.24 + r, z, r, l, [0, 1, 0, 2, 0, 3, 1][(i * 3 + j * 2) % 7], (i % 5) * 0.4);
      x += l + 0.12;
    }
  });
  const mezery = []; // volná sedla v horní vrstvě, sem ukládá jeřáb
  for (const [j, z] of [14.25, 16.35].entries())
    for (let x = X0 + 1, i = 0; x < X1 - 3; i++) {
      const l = 1.3 + ((i * 3 + j) % 4) * 0.13;
      if ((i * 5 + j * 3) % 8 == 6) mezery.push([x + l / 2, 2.72, z]);
      else svSvitek(S, x + l / 2, 2.78, z, 0.95, l, [1, 0, 3, 0, 2, 0][(i + j * 2) % 6], i * 0.7);
      x += l + 0.16;
    }
  Z(X0 - 0.3, 12.1, X1 + 1.7, 18.5, 3.5);
  // nízká řada u zadní stěny
  for (let i = 0; i < 9; i++) {
    svSvitek(S, 6.4 + i * 3.4, 1.02, 22.4, 0.8, 1.5, [0, 3, 1, 0, 2][i % 5]);
    for (const e of [-0.42, 0.42]) k('#a9aaa5', 6.4 + i * 3.4, 0.11, 22.4 + e, 1.8, 0.22, 0.2);
  }
  Z(5.4, 21.5, 34.6, 23.3, 1.9);
  // ---- balíky tabulí na hranolech u stěny za vlakem
  for (let i = 0; i < 9; i++) {
    const x = 5 + i * 5.6 + (i > 6 ? 1.2 : 0),
      n = 2 + ((i * 5) % 3);
    for (let j = 0; j < n; j++) {
      const y = j * 0.62;
      for (const e of [-0.8, 0, 0.8]) k('#c49a63', x + e, y + 0.09, 1.6, 0.14, 0.14, 1.2);
      k('#6f787d', x, y + 0.38, 1.6, 2.1, 0.42, 1.08);
      k('#2f6db5', x, y + 0.6, 1.6, 2.14, 0.02, 1.12);
      for (const e of [-0.6, 0, 0.6]) k('#1e2225', x + e, y + 0.38, 1.6, 0.04, 0.44, 1.1);
      k('#f2f3ef', x + 0.3, y + 0.42, 2.146, 0.2, 0.24, 0.01);
    }
    Z(x - 1.1, 1, x + 1.1, 2.2, n * 0.62);
  }
  // paleta s bílými hadry a koloběžka na konci uličky
  S.paleta(51.2, 2, 1.2, 0.9);
  for (let i = 0; i < 6; i++) S.d('h', 's', '#ecebe5', 50.9 + (i % 3) * 0.3, 0.26, 1.8 + (i >> 1) * 0.18, 0.26, 0.15, 0.2);
  Z(50.6, 1.5, 51.9, 2.5, 0.5);
  {
    const x = 40.2,
      z = 11.7;
    for (const a of [-0.62, 0.62])
      S.d('h', new THREE.TorusGeometry(0.26, 0.025, 6, 16).toNonIndexed(), '#17191b', x + a, 0.29, z, 1, 1, 1);
    k('#2f6b3f', x, 0.2, z, 0.9, 0.05, 0.12);
    tyc('#2f6b3f', [x + 0.62, 0.29, z], [x + 0.5, 1, z], 0.035);
    tyc('#2f6b3f', [x - 0.62, 0.29, z], [x - 0.4, 0.22, z], 0.035);
    k('#17191b', x + 0.5, 1.02, z, 0.05, 0.05, 0.5);
    k('#2a2d2f', x + 0.74, 0.82, z, 0.26, 0.2, 0.28);
    Z(x - 0.9, z - 0.15, x + 0.9, z + 0.15, 1);
  }
  // ---- otevřený návěs u výjezdu a v něm oranžový svitek na háku
  {
    const z = 15.6,
      a = 48.2,
      b = 57.4,
      m = (a + b) / 2;
    k('#3a3f42', m, 0.52, z, b - a, 0.16, 2.5);
    k('#7c6a55', m, 0.62, z, b - a, 0.04, 2.46);
    k('#584a3a', m, 0.645, z, b - a - 1, 0.02, 0.9);
    for (const e of [-1, 1]) {
      for (let x = a + 0.1; x < b; x += 2.25) k('#3b4144', x, 1.9, z + e * 1.27, 0.12, 2.5, 0.08);
      for (const y of [1.1, 1.65, 2.2, 2.75]) k('#c0bdb4', m, y, z + e * 1.23, b - a, 0.16, 0.03);
      k('#dfe3e4', m, 1.95, z + e * 1.33, b - a, 2.4, 0.02);
      k('#aeb4b6', m, 3.2, z + e * 1.27, b - a, 0.16, 0.12);
      for (let i = 0; i < 3; i++) vz('#17191b', 54.2 + i * 1.2, 0.42, z + e * 1.05, 0.42, 0.3);
    }
    k('#dfe3e4', b, 1.95, z, 0.06, 2.4, 2.6);
    // odstavený návěs stojí vpředu na opěrných nohách
    for (const e of [-0.85, 0.85]) {
      k('#4b5257', a + 1.5, 0.27, z + e, 0.14, 0.5, 0.14);
      k('#2c3033', a + 1.5, 0.03, z + e, 0.34, 0.06, 0.3);
    }
    k('#4b5257', a + 1.5, 0.36, z, 0.08, 0.08, 1.7);
    // kurta přes podlahu
    for (const e of [-1, 1]) tyc('#e8641e', [50.4, 0.68, z + e * 1.15], [50.6, 0.9, z + e * 0.3], 0.05);
    k('#e8641e', 50.6, 0.9, z, 0.05, 0.03, 0.6);
    vx('#e8641e', 50.1, 0.76, z + 0.8, 0.12, 0.06);
    Z(a - 0.1, z - 1.4, W, z - 1.15, 3.2);
    Z(a - 0.1, z + 1.15, W, z + 1.4, 3.2);
    Z(a - 0.1, z - 1.2, W, z + 1.2, 1.2);
  }
  // odkládací místo mezi řadami a návěsem
  for (const e of [-0.42, 0.42]) k('#a9aaa5', 43.2, 0.11, 15.6 + e, 1.8, 0.22, 0.2);
  for (const e of [-1.05, 1.05]) k('#e3bd28', 43.2, 0.008, 15.6 + e, 2, 0.012, 0.1);
  Z(42.4, 14.7, 44, 16.5, 2);
  // ---- jeřábové dráhy podél stěn, sloupy s konzolami a ztužení do kříže
  for (const [z, e] of [[0.85, 1], [D - 0.85, -1]]) {
    k(ZE, W / 2, 8.1, z, W, 0.12, 0.42);
    k(ZT, W / 2, 7.75, z, W, 0.62, 0.08);
    k(ZE, W / 2, 7.44, z, W, 0.1, 0.36);
    k('#5b5650', W / 2, 8.2, z, W, 0.08, 0.08);
    for (let x = 1.5; x < W; x += 1.5) k(ZE, x, 7.75, z + e * 0.05, 0.05, 0.6, 0.24);
    for (let x = 3; x < W; x += 6) {
      k(ZE, x, 3.7, z - e * 0.32, 0.42, 7.4, 0.12);
      k(ZT, x, 3.7, z - e * 0.52, 0.1, 7.4, 0.4);
      k(ZE, x, 7.1, z - e * 0.12, 0.36, 0.6, 0.6);
    }
    for (const x of [9, 33, 51]) {
      tyc('#8a857b', [x, 0.3, z - e * 0.6], [x + 6, 7, z - e * 0.6], 0.12);
      tyc('#8a857b', [x + 6, 0.3, z - e * 0.6], [x, 7, z - e * 0.6], 0.12);
    }
  } // prettier-ignore
  // ---- mostový jeřáb: nosník přes halu, kočka, kladnice; hak(T) přidá závěs
  const jerab = (b, tm) => {
    const T = haStavba(),
      g = new THREE.Group();
    for (const e of [-0.62, 0.62]) {
      T.k(b, e, 8.95, D / 2, 0.42, 1.05, D - 1.3);
      T.k(tm, e, 8.4, D / 2, 0.5, 0.06, D - 1.3);
    }
    for (const z of [0.85, D - 0.85]) {
      T.k(b, 0, 8.45, z, 3.4, 0.42, 0.36);
      for (const e of [-1.35, 1.35]) T.vz('#2c3033', e, 8.34, z, 0.2, 0.14);
    }
    T.k('#2c3033', 1, 9.62, D / 2, 0.04, 0.04, D - 2);
    // smyčky kabelu
    for (let i = 0; i < 12; i++) {
      const z = 2.4 + i * 1.8;
      T.tyc('#17191b', [1, 9.55, z], [1, 9, z + 0.9], 0.06);
      T.tyc('#17191b', [1, 9, z + 0.9], [1, 9.55, z + 1.8], 0.06);
    }
    T.hotovo(g);
    G_.add(g);
    return g;
  };
  const kocka = (g, z, hak) => {
    const T = haStavba(),
      q = new THREE.Group();
    T.k('#e3a91d', 0, 9.75, 0, 2, 0.5, 1.7);
    T.vz('#c98f12', 0, 9.95, 0, 0.42, 1.2);
    T.k('#3a4043', 0.7, 10.05, 0.5, 0.5, 0.4, 0.5);
    T.hotovo(q);
    q.position.z = z;
    const K = haStavba(),
      s = new THREE.Group();
    // kladnice se žlutočernými pruhy
    K.k('#e3a91d', 0, 0.42, 0, 0.62, 0.9, 0.9);
    for (const e of [-1, 1])
      for (let i = 0; i < 4; i++) K.k('#1d2022', e * 0.315, 0.14 + i * 0.22, 0, 0.01, 0.09, 0.86, [0.5, 0, 0]);
    K.vx('#8a5f12', 0, 0.62, 0, 0.32, 0.66);
    hak(K);
    K.hotovo(s);
    const l = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1, 0.05), new THREE.MeshLambertMaterial({ color: barva('#3c4144') })),
      L = [-0.2, 0.2].map(e => {
        const m = l.clone();
        m.position.z = e;
        q.add(m);
        return m;
      });
    q.add(s);
    g.add(q);
    return (x, z, y) => {
      g.position.x = x;
      q.position.z = z;
      s.position.y = y;
      for (const m of L) {
        m.scale.y = 9.6 - y - 0.85;
        m.position.y = (9.6 + y + 0.85) / 2;
      }
    };
  };
  // vzadu červený nosník s hákem tvaru C, který se zasune do dutiny svitku
  const j2 = jerab('#8e2420', '#6d1916');
  const zv2 = kocka(j2, 15.6, K => {
    K.k('#565d60', -0.95, -1.05, 0, 0.26, 2.7, 0.42);
    K.k('#565d60', -0.45, 0.1, 0, 1.2, 0.34, 0.42);
    K.k('#4a5053', -0.1, -2.3, 0, 1.9, 0.26, 0.3);
    for (let i = 0; i < 4; i++) K.k(i % 2 ? '#1d2022' : '#e3a91d', -0.95, -0.4 - i * 0.2, 0, 0.27, 0.2, 0.43);
  });
  // vpředu žlutý jeřáb s magnetem, bere svitky shora za plášť
  const j1 = jerab('#dba01c', '#b98312'),
    zv1 = kocka(j1, 14.25, K => {
      for (const e of [-0.7, 0.7]) K.k('#e3a91d', e, -0.14, 0, 0.3, 0.4, 0.6);
      K.k('#e3a91d', 0, -0.12, 0, 1.7, 0.22, 0.44);
      K.k('#74685b', 0, -0.62, 0, 2.2, 0.62, 1);
      K.k('#4c453d', 0, -0.95, 0, 2, 0.06, 0.8);
    });
  // ---- vzadu zavřená vrata, čísla sloupů a cedule
  haCedule_(G_, [
    ['POZOR JEŘÁB', 22, 5.4, 0.62, 0, 2.6, '#e3a91d', '#1d2022'],
    ['KOLEJ 1', 50.6, 4.6, 0.62, 0, 2, '#1558a8'],
    ['VÝJEZD', W - 0.06, 5.2, 20.6, -Math.PI / 2, 2, '#1f7d43'],
    ['SVITKY', 20.5, 5.4, D - 0.62, Math.PI, 2, '#1558a8'],
  ]);
  for (let i = 0; i < 9; i++) k('#f3f4ef', 3 + i * 6, 3.1, D - 0.46, 0.36, 0.24, 0.02);
  haPlast(G_, S, {
    W,
    D,
    H,
    dvere: d.dvere,
    svetliky: [],
    lampy: [8.4, 17.6],
    beton: '#9b978c',
    stena: '#a8a294',
    ocel: ZE,
    car(c, m) {
      const p = (b, x0, z0, x1, z1) => ((c.fillStyle = b), c.fillRect(x0 * m, z0 * m, (x1 - x0) * m, (z1 - z0) * m));
      p('rgba(228,190,40,.95)', 0, 6.5, W, 6.64);
      p('rgba(228,190,40,.95)', 0, 11.1, 44, 11.24);
      p('rgba(228,190,40,.95)', 0, 2.55, W, 2.67);
      p('rgba(228,190,40,.95)', 43.9, 11.1, 44.04, 25);
      p('rgba(70,62,52,.35)', 0, KZ - 0.9, W, KZ + 0.9);
    },
  });
  S.hotovo(G_);
  haSvetlo(sc, G_, { W, D, H, svetliky: [], h: 0.62, s: 0.5, pozadi: '#2c2b26', zem: '#77705f', nebe: '#fff4dc' });
  d.lidi = [
    haClovek(G_, 0, 40.6, 9.4, Math.PI, { prilba: '#2b86c8', vesta: '#d6e21a', kalhoty: '#1f4aa0' }),
    haClovek(G_, 4, 47, 21.6, -0.8, { prilba: '#f2f2ee', vesta: '#f07a12', kalhoty: '#26282b' }),
    haClovek(G_, 2, 20, 8.6, 0, { prilba: HA_ZLUT, vesta: '#d6e21a', cesta: [[8, 8.6], [34, 8.6], [24, 9.8], [36, 9.6]] }), // prettier-ignore
  ];
  svPreklad(d, G_, KZ, mezery, zv1, zv2);
  d.kresli(0);
  return d;
}
// ---- překládání: magnet nosí svitky z vagonu na sklad a ze skladu na odkládací místo, hák je odtud nakládá do návěsu
function svPreklad(d, G_, KZ, mezery, zv1, zv2) {
  const R = 0.9,
    NAD = 6.8, // výška závěsu při pojezdu
    vzor = [0, 1, 2, 3].map(b => {
      const S = haStavba();
      svSvitek(S, 0, 0, 0, R, 1.3, b);
      return S.hotovo(new THREE.Group());
    }),
    misto = (x, y, z) => ({ x, y, z, s: null }),
    vuz = [12.2, 14.6, 17].map(x => misto(x, 1.18 + R, KZ)),
    skl = mezery.map(q => misto(...q)),
    odk = misto(43.2, 0.22 + 0.8, 15.6),
    nav = [55.2, 52.9].map(x => misto(x, 0.65 + R, 15.6)),
    volne = [], // vyřazené svitky k dalšímu použití
    V = new THREE.Vector3(),
    W = new THREE.Vector3();
  let n = 0;
  const poloz = m => {
      const b = [2, 0, 1, 0, 3, 0][n++ % 6],
        i = volne.findIndex(q => q.b == b),
        s = i < 0 ? { b, g: vzor[b].clone() } : volne.splice(i, 1)[0];
      if (i < 0) G_.add(s.g);
      s.g.visible = true;
      s.g.position.set(m.x, m.y, m.z);
      m.s = s;
    },
    vidi = (x, y, z) => {
      cam.getWorldDirection(V);
      W.set(d.ox + x, d.y + y, d.oz + z).sub(cam.position);
      return W.normalize().dot(V) > 0.3;
    },
    // jeřáb: zav posune závěs, vis = o kolik je střed svitku pod závěsem, bok = odkud se hák zasouvá
    jerab = (zav, x, z, vis, bok) => ({ zav, x, y: NAD, z, vis, bok, F: [], nese: null, t: 0, T: 0 }),
    J1 = jerab(zv1, 20, 14.25, 0.98 + R, 0),
    J2 = jerab(zv2, 51.6, 15.6, 2.46, 2),
    // pro svitek na jedno místo a s ním na druhé
    prace = (j, a, b) => {
      const dole = j.bok ? 0.16 : 0; // hák jde do dutiny volně, svitek zvedne až po chvíli
      j.z_ = a;
      j.do_ = b;
      j.F.push(
        [a.x - j.bok, NAD, a.z],
        [a.x - j.bok, a.y + j.vis - dole, a.z],
        [a.x, a.y + j.vis - dole, a.z, () => ((j.nese = a.s), (a.s = null), (j.od = a.y))],
        [a.x, NAD, a.z],
        [b.x, NAD, b.z, () => (j.od = b.y)],
        [b.x, b.y + j.vis - dole, b.z, () => ((b.s = j.nese), (j.nese = null))],
        [b.x - j.bok, b.y + j.vis - dole, b.z],
        [b.x - j.bok, NAD, b.z, () => (j.z_ = j.do_ = null)],
      );
    },
    krok = (j, dt) => {
      if (!j.k && j.F.length) {
        j.k = j.F.shift();
        j.o = [j.x, j.y, j.z];
        j.t = 0;
        j.T = Math.max(Math.abs(j.k[0] - j.x) / 1.7, Math.abs(j.k[1] - j.y) / 0.8, Math.abs(j.k[2] - j.z) / 0.9) + 0.5;
      }
      if (j.k) {
        j.t += dt;
        const u = hla(clamp(j.t / j.T, 0, 1));
        j.x = j.o[0] + (j.k[0] - j.o[0]) * u;
        j.y = j.o[1] + (j.k[1] - j.o[1]) * u;
        j.z = j.o[2] + (j.k[2] - j.o[2]) * u;
      }
      j.zav(j.x, j.z, j.y);
      if (j.nese) j.nese.g.position.set(j.x, Math.max(j.y - j.vis, Math.abs(j.y - j.vis - j.od) < 0.3 ? j.od : 0), j.z);
      if (j.k && j.t >= j.T) {
        const f = j.k[3];
        j.k = null;
        f?.();
      }
    },
    klid = j => !j.k && !j.F.length;
  vuz.forEach(poloz);
  skl.forEach((m, i) => i % 2 && poloz(m));
  poloz(odk);
  d.preklad = { vuz, skl, odk, nav, J1, J2 };
  d.kresli = dt => {
    // vagon se vymění a kamion odjede, když se tam nikdo nedívá
    if (vuz.every(m => !m.s) && !J1.z_ && !vidi(14.6, 2, KZ)) vuz.forEach(poloz);
    if (nav.every(m => m.s) && klid(J2) && !vidi(53, 1.6, 15.6))
      for (const m of nav) {
        m.s.g.visible = false;
        volne.push(m.s);
        m.s = null;
      }
    // oba jezdí po stejné dráze, k odkládacímu místu smí vždy jen jeden
    if (klid(J1)) {
      const a = skl.find(m => m.s),
        b = skl.find(m => !m.s),
        c = vuz.find(m => m.s);
      if (!odk.s && a && klid(J2) && J2.x > 50) prace(J1, a, odk);
      else if (b && c) prace(J1, c, b);
      else if (a && vuz.some(m => !m.s) && J1.x < 35)
        prace(
          J1,
          a,
          vuz.find(m => !m.s),
        ); // jinak nakládá zpátky na vagon
      else if (J1.x > 34) J1.F.push([20, NAD, 14.25]);
    }
    if (klid(J2)) {
      const b = nav.find(m => !m.s);
      if (odk.s && b && J1.do_ != odk && J1.x < 35) prace(J2, odk, b);
      else if (J2.x < 50.5) J2.F.push([51.6, NAD, 15.6]);
    }
    krok(J1, dt);
    krok(J2, dt);
    d.jx = J1.x;
  };
}
