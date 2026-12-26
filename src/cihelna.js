// ---------- cihelna: lis, řezačka, sušárna, tunelová pec, třídění; hra Směna v cihelně ----------
// Cesta hlíny jde po hale zprava doleva dozadu (lis, sušárna, pec) a vpředu zpátky doprava přes třídicí pás na palety.
const CI = { W: 60, D: 24, H: 8.6, y: 0.95, z: 14, x0: 13.6, x1: 31.6, a: 20.5, b: 23.6, k: 1.62 };
HALY.cihelna = {
  jmeno: 'Cihelna',
  dv: [51.55, 564.75, 1.2782],
  od: 1.2,
  zak: 11,
  vstup: 'vejít do cihelny',
  zacit: 'začít směnu u pásu',
  vitej: 'Cihelna: vlevo žhne tunelová pec, vpravo leze z lisu hlína.',
  vitejDite: ' Růžový kruh začne exkurzi.',
  uvod: 'V cihelně chybí člověk u třídicího pásu. Dveře jsou v růžovém kruhu.',
  uvodDite: 'V cihelně mají den otevřených dveří. Vejdi do růžového kruhu.',
  konecDite: 'Exkurze v cihelně hotová, na památku máš malou cihličku.',
  postav: ciPostav,
  // x, z, název, co se tu děje
  zast: [
    [33, 9.6, 'lis', 'Lis tlačí vlhkou hlínu ústím, které v ní rovnou udělá dutiny. Leze z něj nekonečný pás.'],
    [27.2, 9.6, 'řezačka', 'Struny řezačky dělí pás na stejně dlouhé cihly. Zatím jsou měkké jako plastelína.'],
    [18.6, 9.4, 'sušárna', 'V sušárně cihly schnou teplým vzduchem z pece. Mokrá by v žáru praskla.'],
    [10.6, 11.6, 'tunelová pec', 'Vozy s cihlami projíždějí tunelem krok za krokem. Uprostřed je kolem 900 stupňů.'],
    [46.6, 15.4, 'linka na stropy', 'Keramika, výztuž a beton: z linky jede stropní panel. Pak vytvrdne a jde na dvůr.'],
    [34.4, 15.3, 'hotové palety', 'Hotové palety se balí do fólie a jedou na stavby. Z Řepova hlavně stropy a překlady.'],
  ],
};
UKOLY[11] = {
  get 0() {
    return jsemDite() ? 'Exkurze v cihelně' : 'Směna v cihelně';
  },
  get 1() {
    return jsemDite()
      ? 'Projdi si halu a zjisti, jak se z hlíny stane cihla.'
      : 'Dobré cihly na paletu, prasklé pryč. Pás zrychluje.' +
          (postup.rek.cihly ? ' Rekord ' + postup.rek.cihly + ' cihel.' : '');
  },
};
function ciPostav() {
  const { W, D, H } = CI,
    sc = new THREE.Scene(),
    G_ = new THREE.Group(),
    S = haStavba(),
    { k, v, vx, vz, sv, tyc } = S,
    pr = [],
    Z = (x0, z0, x1, z1, h) => pr.push([x0, z0, x1, z1, h]),
    d = {
      sc,
      G_,
      W,
      D,
      H,
      pr,
      dvere: [21],
      start: [21, 22.3, Math.PI / 2],
      stan: [22, 16.2],
      po: [22, 16.6, Math.PI / 2],
      hluk: 1,
      anim: [],
    };
  sc.add(G_);
  // --- tunelová pec: zděné čelo s ocelovou kostrou, ústí k hale
  const PX = 7.6,
    PZ = 8.4,
    ZD = '#b9835f';
  S.d('z', 'k', ZD, 3.75, 2.2, PZ / 2, 3.5, 4.4, PZ);
  S.d('z', 'k', ZD, 11.45, 2.2, PZ / 2, 3.5, 4.4, PZ);
  S.d('z', 'k', ZD, PX, 3.85, PZ / 2, 4.2, 1.1, PZ);
  k('#6d6f70', PX, 4.5, PZ / 2, 11.4, 0.16, PZ + 0.2);
  for (const x of [2.1, 5.4, 9.8, 13.1]) k('#41505a', x, 2.25, PZ + 0.09, 0.22, 4.5, 0.2);
  for (const y of [1.1, 3.4, 4.35]) k('#41505a', PX, y, PZ + 0.06, y < 3.3 ? 0.01 : 11.2, 0.18, 0.16);
  for (const [a, b] of [
    [2, 5.4],
    [9.8, 13.2],
  ])
    k('#41505a', (a + b) / 2, 1.1, PZ + 0.06, b - a, 0.16, 0.16);
  // vrata pece vytažená nahoru
  k('#7d868b', PX, 4.15, PZ + 0.34, 4.3, 1.2, 0.14);
  for (let i = 0; i < 7; i++) k('#69737a', PX - 1.8 + i * 0.6, 4.15, PZ + 0.43, 0.08, 1.16, 0.05);
  for (const x of [5.3, 9.9]) k('#59646b', x, 3, PZ + 0.3, 0.14, 6, 0.16);
  Z(2, 0, 5.5, PZ + 0.2, 4.6);
  Z(9.7, 0, 13.2, PZ + 0.2, 4.6);
  Z(5.5, 0, 9.7, 7.4, 4.6);
  // potrubí odtahu, horký vzduch jde do sušárny
  for (const x of [3.6, 11.4]) {
    v('#9ba3a6', x, 6.4, 3, 0.42, 4);
    v('#7f888c', x, 5.2, 3, 0.5, 0.12);
    v('#7f888c', x, 7, 3, 0.47, 0.1);
  }
  vx('#aab1b3', 15, 6.5, 3, 0.4, 8);
  for (let i = 0; i < 5; i++) vx('#858e92', 12 + i * 1.6, 6.5, 3, 0.45, 0.08);
  v('#aab1b3', 18.6, 5.9, 3, 0.4, 1.5);
  // --- žhnoucí tunel
  const zar = [];
  const zarT = f =>
    platno(128, 128, (c, w) => {
      const g = c.createRadialGradient(64, 74, 4, 64, 70, 92);
      g.addColorStop(0, '#fff3b8');
      g.addColorStop(0.25, '#ffb545');
      g.addColorStop(0.6, '#f2600f');
      g.addColorStop(1, '#6b1402');
      c.fillStyle = g;
      c.fillRect(0, 0, w, w);
      for (let r = 0; r < 9; r++)
        for (let i = 0; i < 9; i++) {
          c.fillStyle = `rgba(60,8,0,${0.08 + ((r * 5 + i * 3 + f) % 5) * 0.035})`;
          c.fillRect(i * 15 + (r % 2) * 7, r * 15, 14, 13);
        }
    });
  const zed = (g, x, y, z, ry, rx, s) => {
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: zarT(s * 3), color: new THREE.Color(s, s, s), side: 2 }));
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, 0);
    m.s0 = s;
    G_.add(m);
    zar.push(m);
  };
  zed(new THREE.PlaneGeometry(4.2, 3.3), PX, 1.65, 1.2, 0, 0, 1.75);
  // stěny a klenba tunelu tmavnou k ústí
  const tun = haStavba();
  for (let i = 0; i < 6; i++) {
    const z = 1.8 + i * 1.2,
      t = 1 - i / 6.4,
      b =
        '#' +
        barva('#ff7a1e')
          .lerp(barva('#54240f'), 1 - t)
          .getHexString();
    for (const x of [5.52, 9.68]) tun.sv(b, x, 1.65, z, 0.05, 3.3, 1.2);
    tun.sv(b, PX, 3.28, z, 4.2, 0.05, 1.2);
    tun.sv(
      '#' +
        barva('#d8480c')
          .lerp(barva('#2c1209'), 1 - t)
          .getHexString(),
      PX,
      0.03,
      z,
      4.2,
      0.03,
      1.2,
    );
  }
  tun.hotovo(G_);
  const zl = new THREE.PointLight(barva('#ff7a26'), 1.5, 15, 1.5);
  zl.position.set(PX, 1.9, PZ + 1.6);
  G_.add(zl);
  // záře na podlaze před ústím
  const zf = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 9).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({
      map: platno(64, 64, c => {
        const g = c.createRadialGradient(32, 12, 2, 32, 16, 34);
        g.addColorStop(0, 'rgba(255,130,40,.8)');
        g.addColorStop(1, 'rgba(255,90,10,0)');
        c.fillStyle = g;
        c.fillRect(0, 0, 64, 64);
      }),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.6,
    }),
  );
  zf.position.set(PX, 0.02, PZ + 3.4);
  zf.renderOrder = 2;
  G_.add(zf);
  // --- koleje a pecní vozy
  for (const x of [6.7, 8.5]) k('#6e6259', x, 0.04, 13, 0.08, 0.08, 20);
  for (let z = 9; z < 22; z += 0.9) k('#4a4541', PX, 0.012, z, 2.4, 0.02, 0.2);
  const vuz_ = (z, zh, plny = 1) => {
    k('#4c4a48', PX, 0.42, z, 3.3, 0.26, 2.7);
    S.d('z', 'k', '#d2ab86', PX, 0.72, z, 3.4, 0.34, 2.8);
    for (const a of [-0.9, 0.9]) for (const x of [6.7, 8.5]) vx('#2e2b29', x, 0.24, z + a, 0.17, 0.1);
    // cihly stojí s mezerami, aby mezi nimi prošel žár
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 2; j++) {
        const h = plny ? 1.75 : [1.75, 1.25, 0.5, 0.25, 0, 0][i * 2 + j],
          x = PX - 1.08 + i * 1.08,
          q = z - 0.66 + j * 1.32;
        if (!h) continue; // odtud bere robot, viz ciRobot
        zh
          ? (S.sv(zh, x, 0.9 + h / 2, q, 0.95, h, 1.16), S.sv('#ffb35a', x, 0.9 + h * 0.5, q + 0.584, 0.9, h * 0.9, 0.01))
          : S.stoh(x, 0.89, q, 0.95, h, 1.16, ['#cf6a3c', '#c56136', '#d17446'][(i + j) % 3]);
      }
  };
  vuz_(6.9, '#ff7a22');
  vuz_(10.6, 0);
  vuz_(14.2, 0, 0);
  Z(5.9, 9.1, 9.3, 15.7, 2.8);
  k(HA_ZLUT, PX, 0.4, 17.4, 2.9, 0.16, 0.16);
  for (const x of [6.4, 8.8]) k(HA_ZLUT, x, 0.3, 17.55, 0.16, 0.6, 0.3);
  Z(6, 17.2, 9.2, 17.8, 0.6);
  // --- sušárna: izolované komory s vraty, jedna pootevřená
  k('#c6cbca', 19.2, 2.25, 3.4, 9.6, 4.5, 6.8);
  k('#8f989b', 19.2, 4.56, 3.4, 9.8, 0.14, 7);
  Z(14.3, 0, 24.1, 7, 4.6);
  for (let i = 0; i < 3; i++) {
    const x = 16.1 + i * 3.1;
    k('#59656c', x, 1.85, 6.84, 2.7, 3.7, 0.1);
    if (i == 1) {
      k('#1d2124', x, 1.8, 6.87, 2.4, 3.5, 0.1);
      for (let r = 0; r < 7; r++) {
        k('#8d979c', x, 0.4 + r * 0.45, 6.95, 2.2, 0.04, 0.12);
        S.d('c', 'k', '#a3765a', x, 0.55 + r * 0.45, 6.95, 2.05, 0.24, 0.1);
      }
      k('#d5dad9', x + 2.0, 1.85, 7.35, 2.4, 3.5, 0.12, [0, -0.32, 0]);
    } else {
      k('#d5dad9', x, 1.85, 6.94, 2.4, 3.5, 0.12);
      for (const y of [0.9, 2.8]) k('#8b959a', x, y, 7.01, 2.4, 0.09, 0.04);
      k('#3b4348', x + 0.95, 1.8, 7.05, 0.06, 0.6, 0.08);
    }
  }
  // rozvaděč sušárny
  k('#4b7a92', 24.7, 1.1, 0.9, 0.9, 2.2, 0.6);
  // --- lis: násypka, tělo se šnekem, ústí; pás hlíny jde doleva přes řezačku k sušárně
  const LZ = 5.6,
    ZE = '#3f7f8f';
  k(ZE, 36.8, 1.35, LZ, 3.2, 1.3, 1.5);
  vx(ZE, 34.2, 1.4, LZ, 0.62, 2.6);
  for (const x of [33.2, 34.2, 35.1]) vx('#2f6271', x, 1.4, LZ, 0.7, 0.12);
  vx('#8c979c', 32.7, 1.4, LZ, 0.48, 0.5);
  k('#5c676d', 32.3, 1.4, LZ, 0.35, 0.86, 0.9);
  k('#3d454a', 36.8, 0.35, LZ, 3.6, 0.7, 1.7);
  k('#3d454a', 34, 0.4, LZ, 2, 0.8, 0.8);
  // násypka: komolý jehlan
  const nas = new THREE.CylinderGeometry(1.5, 0.75, 1, 4, 1, true).rotateY(Math.PI / 4).toNonIndexed();
  S.d('h', nas, '#4e93a3', 37, 2.75, LZ, 1.1, 1.5, 0.9);
  k('#8a5f43', 37, 3.35, LZ, 1.9, 0.12, 1.5);
  // šikmý pás s hlínou shora
  k('#4b5358', 39.3, 4.3, LZ, 4.6, 0.14, 0.9, [0, 0, 0.42]);
  k('#8a5f43', 39.3, 4.42, LZ, 4.4, 0.14, 0.55, [0, 0, 0.42]);
  for (const x of [38.6, 40.9]) k('#4b5358', x, (4.3 + (x - 39.3) * 0.45) / 2, LZ + 0.5, 0.12, 4.3 + (x - 39.3) * 0.45, 0.12);
  // motor a převodovka
  k('#2f6271', 38.9, 0.9, LZ, 1, 0.9, 0.9);
  vx('#d08a2c', 40, 0.95, LZ, 0.38, 1.1);
  for (let i = 0; i < 6; i++) vx('#a96e20', 39.6 + i * 0.16, 0.95, LZ, 0.42, 0.04);
  Z(31.9, 4.6, 41, 6.7, 3.4);
  // válečková trať pod pásem hlíny
  const drah = (x0, x1, z, y, w) => {
    for (const a of [-1, 1]) k('#4d7488', (x0 + x1) / 2, y - 0.1, z + a * (w / 2 + 0.05), x1 - x0, 0.16, 0.06);
    for (let x = x0 + 0.12; x < x1; x += 0.24) vz('#b4bbbe', x, y - 0.06, z, 0.05, w);
    for (let x = x0 + 0.3; x < x1; x += 1.6)
      for (const a of [-1, 1]) k('#41505a', x, (y - 0.15) / 2, z + a * (w / 2 + 0.03), 0.09, y - 0.15, 0.09);
  };
  drah(24.3, 32.1, LZ, 1.12, 0.9);
  Z(24.2, 5, 32, 6.2, 1.4);
  // řezačka: rám se strunami
  for (const z of [LZ - 0.72, LZ + 0.72]) for (const x of [26.6, 28]) k(HA_ZLUT, x, 1.25, z, 0.12, 2.5, 0.12);
  k(HA_ZLUT, 27.3, 2.5, LZ - 0.72, 1.6, 0.14, 0.14);
  k(HA_ZLUT, 27.3, 2.5, LZ + 0.72, 1.6, 0.14, 0.14);
  k('#6b767c', 27.3, 2.62, LZ, 0.9, 0.36, 1.7);
  k('#3f464b', 27.3, 2.95, LZ + 0.2, 0.5, 0.34, 0.5);
  // ovládací pult lisu
  k('#7d888d', 30.4, 0.55, 8, 0.9, 1.1, 0.5);
  k('#59646a', 30.4, 1.18, 7.95, 0.95, 0.1, 0.6, [0.35, 0, 0]);
  ['#e23b2e', '#3fae5a', '#e9b51c', '#dfe6e8'].forEach((b, i) => sv(b, 30.1 + i * 0.2, 1.25, 8.02, 0.07, 0.05, 0.07));
  Z(29.9, 7.7, 30.9, 8.3, 1.3);
  // --- třídicí pás: rám, bočnice, nohy, bubny
  const { x0, x1, y, z: BZ } = CI,
    L = x1 - x0,
    XS = (x0 + x1) / 2;
  for (const a of [-1, 1]) {
    k('#2f7ea0', XS, y - 0.09, BZ + a * 0.36, L, 0.2, 0.07);
    k('#c9ced0', XS, y + 0.1, BZ + a * 0.37, L, 0.03, 0.03);
    for (let x = x0 + 0.5; x < x1; x += 2.1) {
      k('#3d4a52', x, (y - 0.2) / 2, BZ + a * 0.3, 0.09, y - 0.2, 0.09);
      k('#3d4a52', x, 0.02, BZ + a * 0.3, 0.2, 0.04, 0.2);
    }
  }
  vz('#5a6368', x0, y - 0.08, BZ, 0.12, 0.7);
  vz('#5a6368', x1, y - 0.08, BZ, 0.12, 0.7);
  k('#d08a2c', x1 - 0.5, y - 0.35, BZ - 0.55, 0.5, 0.3, 0.3);
  // rozhodovací místo: žlutý portál
  for (const x of [CI.a, CI.b]) {
    for (const a of [-0.48, 0.48]) k(HA_ZLUT, x, 0.72, BZ + a, 0.08, 1.44, 0.08);
    sv('#ffcf3a', x, y + 0.03, BZ, 0.05, 0.012, 0.6);
  }
  for (const a of [-0.48]) k(HA_ZLUT, (CI.a + CI.b) / 2, 1.42, BZ + a, CI.b - CI.a, 0.06, 0.06);
  // konec pásu: skluz do kontejneru na zbytky
  k('#59646a', x1 + 0.45, 0.72, BZ, 0.9, 0.05, 0.62, [0, 0, -0.5]);
  k('#3f6c4a', x1 + 1.6, 0.45, BZ, 1.5, 0.9, 1.3);
  k('#222a25', x1 + 1.6, 0.89, BZ, 1.36, 0.04, 1.16);
  Z(x0 - 0.2, BZ - 0.45, x1 + 2.4, BZ + 0.45, 1.2);
  // bedna na zmetky vlevo od místa pracovníka
  const kon = (x, z, w, dd, h, b) => {
    for (const a of [-1, 1]) {
      k(b, x + (a * w) / 2, h / 2 + 0.08, z, 0.07, h, dd);
      k(b, x, h / 2 + 0.08, z + (a * dd) / 2, w, h, 0.07);
      k('#1d1f20', x + a * w * 0.35, 0.06, z, 0.2, 0.12, dd);
    }
    k('#241c18', x, 0.3, z, w - 0.08, 0.3, dd - 0.08);
  };
  kon(19.9, 12.25, 1.7, 1.2, 0.95, '#a5352b');
  for (let i = 0; i < 26; i++)
    S.d(
      'h',
      'k',
      ['#b9552f', '#8d3f22', '#cf6d40'][i % 3],
      19.25 + ((i * 0.37) % 1.3),
      0.55 + (i % 4) * 0.09,
      11.85 + ((i * 0.29) % 0.85),
      0.2 + (i % 3) * 0.06,
      0.12,
      0.16,
      [i, i * 2, i * 0.7],
    );
  Z(19, 11.6, 20.8, 12.9, 1);
  // paleta vpravo, za ní válečky a ovinovačka
  drah(23.6, 33, 11.9, 0.36, 1.0);
  Z(23.5, 11.3, 33, 12.5, 1.3);
  for (const x of [28.6, 31]) for (const z of [10.95, 12.85]) k('#d9dcdb', x, 1.45, z, 0.16, 2.9, 0.16);
  k('#d9dcdb', 29.8, 2.95, 11.9, 2.6, 0.2, 2.1);
  k('#2f7ea0', 29.8, 3.15, 11.9, 1, 0.24, 0.7);
  v('#e6f2f7', 28.8, 1.4, 12.72, 0.12, 0.6);
  Z(28.4, 10.8, 31.2, 11.2, 3);
  // robot překládá cihly z vozu na pás
  k('#c9ccca', 11.6, 0.2, 13.6, 1.1, 0.4, 1.1);
  v(HA_ORANZ, 11.6, 0.78, 13.6, 0.36, 0.8);
  // stolek před pásem, kam cihly pokládá
  k('#59646a', x0 - 0.36, y - 0.03, BZ, 0.66, 0.06, 0.62);
  for (const a of [-0.24, 0.24]) k('#3d4a52', x0 - 0.6, y / 2, BZ + a, 0.07, y, 0.07);
  Z(x0 - 0.72, BZ - 0.36, x0, BZ + 0.36, 1.2);
  Z(11, 13, 12.2, 14.2, 2.4);
  for (const [x, z] of [
    [10.3, 12.2],
    [12.9, 12.2],
    [12.9, 15.6],
    [10.3, 15.6],
  ])
    k(HA_ZLUT, x, 0.6, z, 0.08, 1.2, 0.08);
  for (const y of [0.55, 1.15]) {
    k(HA_ZLUT, 11.6, y, 15.6, 2.6, 0.05, 0.05);
    k(HA_ZLUT, 11.6, y, 12.2, 2.6, 0.05, 0.05);
  }
  Z(10.2, 12.1, 13, 12.3, 1.2);
  Z(10.2, 15.5, 13, 15.7, 1.2);
  // --- hotové palety v řadách, vpravo vpředu a u stěny
  const fol = haStavba();
  const pal = (x, z, n) => {
    for (let i = 0; i < n; i++) {
      const y = i * 1.18;
      S.paleta(x, z, 1.2, 0.98, y);
      S.stoh(x, y + 0.16, z, 1.14, 1.0, 0.94, ['#c4633a', '#cc6e44', '#bb5a33', '#d07a50'][((x * 7 + z * 3) | 0) % 4]);
      fol.k('#ffffff', x, y + 0.66, z, 1.17, 1.02, 0.97);
    }
  };
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) pal(35.3 + i * 1.55, 17.4 + j * 1.3, (i * 3 + j * 5) % 4 == 1 ? 1 : 2);
  Z(34.6, 16.8, 40.7, 20.6, 2.5);
  for (let i = 0; i < 4; i++) pal(40.6, 9.4 + i * 1.35, i == 3 ? 1 : 2);
  Z(39.9, 8.8, 41.3, 14.1, 2.5);
  // prázdné palety a role fólie u dveří
  for (let i = 0; i < 9; i++) S.paleta(25.6, 22.6, 1.2, 0.98, i * 0.158);
  Z(25, 22.1, 26.2, 23.1, 1.5);
  for (const x of [27, 27.5]) v('#dcebf0', x, 0.35, 22.9, 0.2, 0.7);
  Z(26.8, 22.7, 27.7, 23.1, 0.8);
  // hasicí přístroj, lékárnička, lavička, skříňky u dveří
  v('#c8231d', 18.9, 1.1, 23.72, 0.09, 0.5);
  k('#f3f3ef', 18.2, 1.6, 23.8, 0.45, 0.45, 0.16);
  k('#1f9b54', 18.2, 1.6, 23.71, 0.3, 0.09, 0.02);
  k('#1f9b54', 18.2, 1.6, 23.71, 0.09, 0.3, 0.02);
  for (let i = 0; i < 6; i++) {
    k(i % 2 ? '#7f95a1' : '#8ba1ad', 12.4 + i * 0.52, 0.98, 23.6, 0.5, 1.9, 0.5);
    k('#4d5f6a', 12.55 + i * 0.52, 1.1, 23.34, 0.03, 0.14, 0.02);
  }
  Z(12.1, 23.3, 15.3, 24, 2);
  k('#9c6b3f', 16.4, 0.46, 23.3, 1.7, 0.06, 0.4);
  for (const x of [15.7, 17.1]) k('#3a4348', x, 0.22, 23.3, 0.07, 0.44, 0.36);
  Z(15.5, 23, 17.3, 24, 0.6);
  // trubky a lávky na kabely podél zadní stěny
  for (const [y, b, r] of [
    [6.9, '#c9a23c', 0.07],
    [7.15, '#4b7a92', 0.09],
    [5.4, '#a33a2c', 0.06],
  ])
    vx(b, 33, y, 0.35, r, 17);
  k('#6e787d', 21, 6.1, 23.7, 40, 0.06, 0.3);
  // pod jeřábem: mostový jeřáb s hákem
  k(HA_ZLUT, 21, H - 1.75, 11, 0.4, 0.5, D - 1);
  k('#c79a12', 21, H - 2.1, 9.8, 0.9, 0.35, 0.8);
  tyc('#2b2f32', [21, H - 2.2, 9.8], [21, 4.9, 9.8], 0.03);
  k('#c8231d', 21, 4.8, 9.8, 0.2, 0.3, 0.2);
  ciSteny(S, Z);
  ciPanely(S, Z, G_);
  haPlast(G_, S, {
    W,
    D,
    H,
    dvere: d.dvere,
    svetliky: [5, 12, 19],
    lampy: [8.5, 16],
    boky: 1,
    beton: '#a08f80',
    stena: '#b8bcb8',
    ocel: '#5d7683',
    car(c, m) {
      const pruh = (x0, z0, x1, z1) => {
        c.fillStyle = 'rgba(226,178,40,.85)';
        c.fillRect(x0 * m, z0 * m, (x1 - x0) * m, (z1 - z0) * m);
      };
      // červený prach kolem pásů a pece
      for (let i = 0; i < 26; i++) {
        const x = (4 + ((i * 1.7) % 32)) * m,
          y = (8 + ((i * 2.9) % 9)) * m,
          g = c.createRadialGradient(x, y, 1, x, y, 2.4 * m);
        g.addColorStop(0, 'rgba(176,84,44,.20)');
        g.addColorStop(1, 'rgba(176,84,44,0)');
        c.fillStyle = g;
        c.fillRect(x - 2.4 * m, y - 2.4 * m, 4.8 * m, 4.8 * m);
      }
      pruh(1.5, 19.9, 34, 20);
      pruh(17.5, 21.6, 24.4, 21.7);
      pruh(5.4, 9, 5.5, 18.4);
      pruh(9.7, 9, 9.8, 18.4);
      // přechod pro chodce od dveří k pásu
      c.fillStyle = 'rgba(235,235,225,.72)';
      for (let i = 0; i < 6; i++) c.fillRect(20.1 * m, (17.2 + i * 0.75) * m, 1.8 * m, 0.38 * m);
      c.strokeStyle = 'rgba(226,178,40,.85)';
      c.lineWidth = 0.09 * m;
      c.strokeRect(34.4 * m, 16.5 * m, 6.5 * m, 4.3 * m);
      c.save();
      c.beginPath();
      c.rect(5.6 * m, 16 * m, 4 * m, 1 * m);
      c.clip();
      c.strokeStyle = 'rgba(226,178,40,.8)';
      c.lineWidth = 0.18 * m;
      for (let i = 0; i < 16; i++)
        (c.beginPath(), c.moveTo((5 + i * 0.5) * m, 17 * m), c.lineTo((6 + i * 0.5) * m, 16 * m), c.stroke());
      c.restore();
    },
  });
  S.hotovo(G_, { c: haCihlyBok(), d: haCihlyVrch(), z: haZdivo() });
  // fólie přes palety: slabý lesklý závoj
  const fm = new THREE.Mesh(
    geo(fol.K.h.p, { no: fol.K.h.n }),
    new THREE.MeshLambertMaterial({ color: barva('#e8f4fa'), transparent: true, opacity: 0.2, depthWrite: false }),
  );
  G_.add(fm);
  // cedule
  haCedule(G_, 'TUNELOVÁ PEC', PX, 5.05, PZ + 0.2, 0, 3.2, '#8f2a1c');
  haCedule(G_, 'SUŠÁRNA', 19.2, 4.15, 7.06, 0, 2.4);
  haCedule(G_, 'LIS', 36.8, 2.2, LZ + 0.76, 0, 0.9);
  haCedule_(G_, [
    ['VELÍN', 4.53, 2.7, 19.6, Math.PI / 2, 1.5],
    ['SKLAD ÚSTÍ', 29.3, 3.35, 0.42, 0, 2],
    ['ROZVODNA', 26.6, 2.75, 0.68, 0, 1.6, '#e9b51c', '#13242e'],
    ['VRATA 2', 31.4, 4.45, D - 0.42, Math.PI, 1.5],
    ['HLÍNA', W - 0.05, 3.6, 2, -Math.PI / 2, 1.6],
    ['CHRAŇ SI SLUCH', W - 0.05, 2.9, 15.6, -Math.PI / 2, 1.9, '#1558a8'],
    ['DÍLNA', 0.05, 3.2, 13.2, Math.PI / 2, 1.7],
    ['POZOR, HORKÉ', 0.05, 3.2, 9.6, Math.PI / 2, 1.8, '#b32a22'],
  ]);
  haCedule(G_, 'ZMETKY', 19.9, 0.62, 12.9, 0, 1.2, '#7d1f17');
  haObraz(G_, 1.6, 1.06, 23.6, 1.9, D - 0.04, Math.PI, 256, 170, (c, w, h) => {
    c.fillStyle = '#f4f2ea';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#1d4f86';
    c.fillRect(0, 0, w, 34);
    c.fillStyle = '#fff';
    c.font = '800 20px sans-serif';
    c.fillText('BEZPEČNOST PRÁCE', 14, 25);
    c.fillStyle = '#13242e';
    c.font = '600 17px sans-serif';
    ['Nos přilbu a vestu', 'Nesahej do pásu', 'Pozor na vozík', 'Pec pálí'].forEach((t, i) => {
      c.fillText(t, 48, 66 + i * 26);
      c.fillStyle = '#e9b51c';
      c.beginPath();
      c.arc(28, 60 + i * 26, 8, 0, 7);
      c.fill();
      c.fillStyle = '#13242e';
    });
  });
  // --- pohyblivé: pás, pás hlíny, robot, cihly
  const pasT = haPasTex();
  pasT.repeat.set(L / 0.5, 1);
  const pas = new THREE.Mesh(
    new THREE.PlaneGeometry(L, 0.64).rotateX(-Math.PI / 2).translate(XS, y, BZ),
    new THREE.MeshLambertMaterial({ map: pasT }),
  );
  G_.add(pas);
  const hl = platno(128, 64, (c, w, h) => {
    c.fillStyle = '#d9c0ae';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) {
      c.fillStyle = 'rgba(70,36,18,.35)';
      c.fillRect(0, 5 + i * 7, w, 2.5);
    }
    for (let i = 0; i < 40; i++) {
      c.fillStyle = i % 2 ? 'rgba(255,240,225,.10)' : 'rgba(60,30,15,.10)';
      c.fillRect((i * 37) % w, (i * 23) % h, 14, 2);
    }
  });
  hl.repeat.set(4, 1);
  const hlina = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 0.36, 0.62).translate(30, 1.29, LZ),
    new THREE.MeshLambertMaterial({ map: hl, color: barva('#9a6a4c') }),
  );
  G_.add(hlina);
  // nařezané kusy jedou k sušárně
  const syr = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.44, 0.36, 0.62),
    new THREE.MeshLambertMaterial({ map: hl, color: barva('#9a6a4c') }),
    7,
  );
  syr.frustumCulled = false;
  G_.add(syr);
  const nuz = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.9, 1.2), new THREE.MeshLambertMaterial({ color: barva('#d5dadc') }));
  G_.add(nuz);
  d.robot = ciRobot(d, G_);
  // cihly na pásu a na paletě: dobrá a prasklá
  const cg = ciCihlaG(0),
    pg = ciCihlaG(1),
    cm = new THREE.MeshLambertMaterial({ map: ciCihlaTex(0) }),
    pm = new THREE.MeshLambertMaterial({ map: ciCihlaTex(1) }),
    inst = (g, m, n) => {
      const q = new THREE.InstancedMesh(g, m, n);
      q.frustumCulled = false;
      q.count = 0;
      q.setColorAt(0, barva('#ffffff'));
      G_.add(q);
      return q;
    };
  d.dobre = inst(cg, cm, 150);
  d.zle = inst(pg, pm, 24);
  // vozík s řidičem převáží palety
  const voz = haVozik('#e07a1c');
  G_.add(voz);
  const nak = haStavba();
  nak.paleta(0, 0, 1.0, 1.2, 0);
  nak.stoh(0, 0.16, 0, 0.94, 1.0, 1.14);
  const nk = nak.hotovo(new THREE.Group(), { c: haCihlyBok(), d: haCihlyVrch() });
  nk.position.set(1.66, 0.1, 0);
  voz.vid.add(nk);
  const rid = haClovek(voz, 2, -0.28, 0, 0, { vesta: '#d6e21a', prilba: '#f2f2ee' });
  rid.position.y = 0.5;
  rid.sedi = 1;
  // --- lidé
  d.lidi = [
    haClovek(G_, 5, 30.4, 8.75, Math.PI / 2, { prilba: '#ffffff', vesta: '#d6e21a' }),
    haClovek(G_, 1, 46.9, 11.2, 0, { prilba: '#f2f2ee', vesta: '#f07a12' }),
    haClovek(G_, 4, 51.7, 18.4, 0.1, { prilba: '#ee7a1c', vesta: '#f07a12', kalhoty: '#26282b' }),
    haClovek(G_, 0, 33.2, 15.6, 0, {
      cesta: [
        [33.4, 16],
        [33.6, 19.6],
        [29.6, 19.6], // podél pruhu vozíku (z 20,6 až 21,8), ne do něj
        [33.6, 19.6],
      ],
    }),
    haClovek(G_, 4, 15.6, 9.4, 2.4, {
      kalhoty: '#4a4238',
      cesta: [
        [15.6, 9.6],
        [23.8, 9.7],
        [28.4, 9.3],
        [23.8, 9.7],
      ],
    }),
  ];
  d.mistr = haClovek(G_, 3, 24.6, 16.6, 2.6, { prilba: '#d8322a', vesta: '#d6e21a' });
  d.lidi.push(d.mistr);
  const prach = haSvetlo(sc, G_, { W, D, H, svetliky: [5, 12, 19], prach: 220, paprsky: 0.13, h: 0.6, s: 0.6, zem: '#8a5f45' });
  // --- pohyb stroje, i když se nehraje
  d.pasX = 0;
  d.vPas = 1.1;
  d.t = 0;
  const M = new THREE.Matrix4(),
    b = { n: [], x: x0 };
  d.kresli = dt => {
    d.tk = (d.tk || 0) + dt;
    const t = d.tk;
    d.pasX += d.vPas * dt;
    pasT.offset.x = -((d.pasX / 0.5) % 1);
    hl.offset.x = (t * 0.32) % 1;
    const p = (t * 0.32) % 0.5; // rozteč nařezaných kusů
    for (let i = 0; i < 7; i++) {
      const x = 27.75 - i * 0.5 - p;
      M.makeTranslation(Math.max(24.35, x), 1.29, LZ);
      syr.setMatrixAt(i, M);
    }
    syr.instanceMatrix.needsUpdate = true;
    const u = p / 0.5;
    nuz.position.set(27.87 - Math.min(u, 0.3) * 0.5, 1.95 - 0.62 * Math.max(0, 1 - Math.abs(u - 0.12) / 0.12), LZ);
    // oheň v peci se chvěje
    const f = 1 + (klid ? 0 : 0.09 * Math.sin(t * 7.1) + 0.06 * Math.sin(t * 12.7 + 1));
    for (const q of zar) q.material.color.setScalar(q.s0 * f);
    zl.intensity = 1.5 * f;
    zf.material.opacity = 0.55 * f;
    // vozík: jezdí mezi ovinovačkou a stohem
    const c = (t * 0.055) % 1,
      A = [32.2, 21.2],
      B = [28.5, 21.2],
      s = c < 0.4 ? hla(c / 0.4) : c < 0.5 ? 1 : c < 0.9 ? 1 - hla((c - 0.5) / 0.4) : 0;
    voz.position.set(A[0] + (B[0] - A[0]) * s, 0, A[1]);
    voz.zdvih(0.05 + 0.5 * (c > 0.4 && c < 0.5 ? Math.sin(((c - 0.4) / 0.1) * Math.PI) : 0));
    d.vozX = voz.position.x;
    pr[pr.vz][0] = d.vozX - 1.1;
    pr[pr.vz][2] = d.vozX + 2.3;
    rid.hyb(0, -1, hlava(0, 0), Math.sin(t * 1.6));
    if (prach && !klid) haPrach(prach, dt, W);
    if (d.hra) d.hra.kresli(dt);
    else ciVolne(d, dt);
  };
  pr.vz = pr.length;
  Z(31, 20.6, 34.5, 21.8, 2.2);
  d.krok1 = b;
  return d;
}
// vybavení podél stěn: velín, dílna, rozvodna, regál s ústími, vrata, ventilátory, rozvody, hromada hlíny
function ciSteny(S, Z) {
  const { W, D, H } = CI,
    { k, v, vx, vz, sv, tyc } = S,
    hasi = (x, y, z) => {
      v('#c8231d', x, y, z, 0.1, 0.52);
      v('#22282c', x, y + 0.31, z, 0.05, 0.1);
    };
  // velín v levém rohu: zděný spodek, prosklené stěny, pult s obrazovkami
  const vx1 = 4.4,
    vz0 = 17.4,
    vz1 = 21.8,
    vs = (vz0 + vz1) / 2;
  k('#c9cec9', vx1, 0.55, vs, 0.1, 1.1, vz1 - vz0);
  k('#c9cec9', vx1 / 2, 0.55, vz0, vx1, 1.1, 0.1);
  k('#c9cec9', vx1 / 2, 1.45, vz1, vx1, 2.9, 0.1);
  k('#e3e6e2', vx1 / 2, 2.95, vs, vx1 + 0.2, 0.14, vz1 - vz0 + 0.2);
  k('#2f7ea0', vx1 + 0.02, 2.7, vs, 0.12, 0.4, vz1 - vz0 + 0.1);
  k('#2f7ea0', vx1 / 2, 2.7, vz0 - 0.02, vx1 + 0.1, 0.4, 0.12);
  for (let i = 0; i < 5; i++) k('#4d5f6a', vx1, 1.8, vz0 + (i * (vz1 - vz0)) / 4, 0.09, 1.5, 0.09);
  for (let i = 0; i < 4; i++) k('#4d5f6a', (i * vx1) / 4 + 0.05, 1.8, vz0, 0.09, 1.5, 0.09);
  sv('#f2f7ea', vx1 / 2, 2.84, vs, 2.6, 0.04, 0.3);
  k('#7d888d', 3.6, 0.95, vs, 0.7, 0.08, 3.2);
  for (let i = 0; i < 3; i++) {
    k('#20272b', 3.75, 1.3, vs - 1 + i, 0.06, 0.5, 0.8);
    sv(['#4fb3d9', '#58c07a', '#e0a63a'][i], 3.71, 1.3, vs - 1 + i, 0.02, 0.42, 0.72);
  }
  Z(0, vz0 - 0.1, vx1 + 0.1, vz1 + 0.1, 3.1);
  // dílna u levé stěny: ponk se svěrákem, deska s nářadím, regál s kbelíky
  k('#8a5f3c', 0.65, 0.92, 13.2, 0.9, 0.09, 3);
  for (const z of [11.9, 13.2, 14.5]) k('#41505a', 0.65, 0.45, z, 0.8, 0.9, 0.08);
  k('#2f6271', 0.85, 1.07, 12.2, 0.4, 0.22, 0.2);
  k('#c8231d', 0.6, 1.12, 14.1, 0.36, 0.3, 0.6);
  k('#3f5a6b', 0.06, 2.05, 13.2, 0.06, 1.3, 2.8);
  for (let i = 0; i < 9; i++) {
    const z = 12.05 + i * 0.29,
      l = [0.7, 0.5, 0.62, 0.4, 0.75, 0.55, 0.45, 0.66, 0.5][i];
    k('#cdd3d4', 0.12, 2.5 - l / 2, z, 0.03, l, 0.05);
    k([HA_ORANZ, '#c8231d', '#22282c'][i % 3], 0.13, 2.5 - l, z, 0.05, 0.2, 0.08);
  }
  Z(0, 11.6, 1.2, 14.8, 1.4);
  // požární hadice a přístroje mezi pecí a dílnou
  k('#c8231d', 0.14, 1.5, 9.9, 0.22, 0.75, 0.75);
  vx('#8f1a14', 0.28, 1.5, 9.9, 0.28, 0.08);
  hasi(0.16, 1.05, 10.7);
  // sudy a cívky mezi dílnou a velínem
  for (const [z, b] of [[15.5, '#2f6b8f'], [16.2, '#2f6b8f'], [16.85, '#c98a2a']]) {
    v(b, 0.6, 0.45, z, 0.29, 0.9);
    for (const y of [0.3, 0.6]) v('#1f2a30', 0.6, y, z, 0.3, 0.03);
  } // prettier-ignore
  Z(0.3, 15.2, 0.9, 17.2, 1.1);
  // rozvodna: řada skříní, z ní kabelový žlab nahoru
  for (let i = 0; i < 4; i++) {
    const x = 25.5 + i * 0.75;
    k(i % 2 ? '#c3c9c8' : '#ced4d2', x, 1.05, 0.36, 0.72, 2.1, 0.55);
    k('#59646a', x + 0.24, 1.1, 0.65, 0.04, 0.22, 0.03);
    k('#e9b51c', x, 1.7, 0.645, 0.18, 0.16, 0.01);
    sv(['#58c07a', '#58c07a', '#e23b2e', '#58c07a'][i], x - 0.2, 1.92, 0.65, 0.05, 0.05, 0.02);
  }
  k('#6e787d', 26.6, 4.1, 0.2, 0.5, 4, 0.1);
  Z(25.1, 0, 28.2, 0.7, 2.2);
  // regál s ocelovými ústími lisu
  for (const x of [28.6, 30.2, 31.8]) for (const z of [0.15, 0.75]) k('#2c5f8a', x, 1.45, z, 0.08, 2.9, 0.08);
  for (let r = 0; r < 4; r++) {
    k(HA_ORANZ, 30.2, 0.35 + r * 0.8, 0.45, 3.2, 0.08, 0.62);
    if (r < 3)
      for (let i = 0; i < 5; i++) {
        const x = 28.95 + i * 0.63;
        k(['#8d979c', '#a5aeb1', '#727d83'][(i + r) % 3], x, 0.65 + r * 0.8, 0.5, 0.5, 0.5, 0.16);
        for (const a of [-0.12, 0.12]) k('#2b3136', x + a, 0.65 + r * 0.8, 0.585, 0.12, 0.3, 0.02);
      }
  }
  Z(28.4, 0, 32, 0.8, 3);
  hasi(24.95, 1.05, 0.16);
  // vzduchojem a svislé potrubí
  v('#4b7a92', 33.6, 1.25, 0.75, 0.48, 2);
  S.d('h', 's', '#4b7a92', 33.6, 2.25, 0.75, 0.48, 0.2, 0.48);
  for (const a of [-0.3, 0.3]) k('#3a4348', 33.6 + a, 0.13, 0.75, 0.08, 0.26, 0.4);
  v('#4b7a92', 33.6, 4.8, 0.4, 0.06, 4.8);
  Z(33.1, 0.2, 34.1, 1.3, 2.6);
  for (const [x, b] of [[35.2, '#c9a23c'], [35.5, '#a33a2c'], [24.6, '#4b7a92']]) v(b, x, 3.4, 0.3, 0.06, 6.8); // prettier-ignore
  // hromada hlíny za betonovou zídkou
  k('#a8a39a', 37.3, 0.7, 1.7, 0.25, 1.4, 3.4);
  const hr = new THREE.ConeGeometry(1, 1, 11, 3).toNonIndexed();
  S.d('h', hr, '#8a5f43', 39.9, 1.05, 1.5, 2.3, 2.1, 1.75);
  S.d('h', hr, '#7c5339', 38.7, 0.65, 2.1, 1.35, 1.3, 1.25, [0, 0.8, 0]);
  Z(37.1, 0, W, 3.5, 2);
  // velké ventilátory s mřížkou pod okny
  const vent = (x, y, z, bok) => {
    const f = bok ? vx : vz;
    bok ? k('#59646a', x, y, z, 0.16, 1.5, 1.5) : k('#59646a', x, y, z, 1.5, 1.5, 0.16);
    const s = bok ? (x < 1 ? 1 : -1) : z < 1 ? 1 : -1,
      p = d => (bok ? [x + s * d, y, z] : [x, y, z + s * d]);
    f('#20272b', ...p(0.1), 0.66, 0.05);
    for (let i = 0; i < 4; i++)
      k('#aab1b3', ...p(0.13), bok ? 0.02 : 1.2, 0.17, bok ? 1.2 : 0.02, bok ? [i * 0.785, 0, 0] : [0, 0, i * 0.785]);
    f('#59646a', ...p(0.15), 0.13, 0.05);
  };
  for (const z of [11.2, 15.2]) vent(0.1, 5.2, z, 1);
  for (const z of [8.5, 19]) vent(W - 0.1, 5.2, z, 1);
  for (const x of [6, 14, 37.6]) vent(x, 5, D - 0.1);
  // rolovací vrata do dvora
  k('#d9dedd', 31.4, 2.15, D - 0.06, 3.8, 4.3, 0.08);
  for (let y = 0.3; y < 4.3; y += 0.3) k('#aab3b4', 31.4, y, D - 0.11, 3.8, 0.04, 0.03);
  k('#4d5f6a', 31.4, 4.45, D - 0.2, 4.4, 0.4, 0.4);
  for (const x of [29.35, 33.45]) {
    k('#2b3136', x, 2.15, D - 0.12, 0.22, 4.3, 0.2);
    for (let i = 0; i < 4; i++) k(HA_ZLUT, x, 0.25 + i * 0.5, D - 0.24, 0.23, 0.24, 0.03);
  }
  k('#e9b51c', 33.95, 1.35, D - 0.12, 0.24, 0.4, 0.14);
  hasi(34.6, 1.05, D - 0.16);
  // rozvody a radiátory na bocích a vpředu
  for (const [y, b, r] of [[6.35, '#aab1b3', 0.16], [4.3, '#c9a23c', 0.06]]) {
    vz(b, 0.35, y, 14.6, r, 12);
    vz(b, W - 0.35, y, 12, r, 23);
  } // prettier-ignore
  vz('#aab1b3', W - 0.35, 6.75, 12, 0.1, 23);
  for (const x of [2.6, 10.4, 36.6, 39.4])
    for (let i = 0; i < 9; i++) k('#dfe3e0', x - 0.72 + i * 0.18, 0.75, D - 0.16, 0.13, 0.75, 0.13);
  // brzda a nástěnka u kolejí, paleta s kabely
  for (const x of [7.6, 9.4]) k(HA_ZLUT, x, 0.5, 23, 0.14, 1, 0.14);
  k(HA_ZLUT, 8.5, 0.9, 23, 1.9, 0.14, 0.1);
  tyc('#3a4348', [W - 0.12, 1.5, 21.6], [W - 0.12, 4.2, 21.6], 0.04);
  k('#5a7f91', W - 0.2, 1.3, 21.6, 0.3, 0.9, 0.7);
  hasi(W - 0.16, 1.05, 15.2);
}
// tvar cihly s vlastními uv: boky z levé horní části, vršek s dutinami z pravé
function ciCihlaG(vada) {
  const g = new THREE.BoxGeometry(0.62, 0.32, 0.36, 1, 1, 1).toNonIndexed(),
    n = g.attributes.normal,
    u = g.attributes.uv,
    p = g.attributes.position;
  for (let i = 0; i < u.count; i++) {
    const v = Math.abs(n.getY(i)) > 0.5;
    u.setXY(i, u.getX(i), v ? 0.5 + u.getY(i) * 0.5 : u.getY(i) * 0.5);
    // prasklá: ulomený roh a pootočená půlka
    if (vada && p.getY(i) > 0 && p.getX(i) > 0 && p.getZ(i) > 0) p.setXYZ(i, 0.17, 0.05, 0.1);
  }
  g.computeVertexNormals();
  return g;
}
function ciCihlaTex(vada) {
  const t = platno(256, 256, (c, w, h) => {
    // plátno má nahoře vršek (v 0,5 až 1), dole boky
    c.fillStyle = vada ? '#b5623f' : '#d2744a';
    c.fillRect(0, 0, w, h);
    haDutiny(c, 0, 0, 256, 128);
    for (let k = 0; k < 17; k++) {
      c.fillStyle = 'rgba(90,30,8,.32)';
      c.fillRect(6 + k * 15, 128, 5, 128);
      c.fillStyle = 'rgba(255,190,150,.16)';
      c.fillRect(11 + k * 15, 128, 3, 128);
    }
    for (let i = 0; i < 60; i++) {
      c.fillStyle = i % 2 ? 'rgba(255,215,180,.10)' : 'rgba(70,20,5,.10)';
      c.fillRect((i * 53) % w, (i * 97) % h, 16, 5);
    }
    c.strokeStyle = 'rgba(70,22,6,.55)';
    c.lineWidth = 5;
    c.strokeRect(0, 128, 256, 128);
    c.strokeRect(0, 0, 256, 128);
    if (!vada) return;
    const pukl = (B, s) => {
      c.beginPath();
      B.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q)));
      c.strokeStyle = '#160602';
      c.lineWidth = s;
      c.lineJoin = 'miter';
      c.stroke();
    };
    pukl(
      [
        [104, 128],
        [138, 158],
        [112, 186],
        [150, 214],
        [126, 256],
      ],
      17,
    );
    pukl(
      [
        [138, 158],
        [196, 172],
        [226, 150],
      ],
      9,
    );
    pukl(
      [
        [112, 186],
        [58, 204],
        [30, 194],
      ],
      9,
    );
    pukl(
      [
        [96, 0],
        [132, 34],
        [108, 74],
        [146, 128],
      ],
      17,
    );
    pukl(
      [
        [132, 34],
        [200, 50],
      ],
      9,
    );
  });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}
const ciM = new THREE.Matrix4(),
  ciE = new THREE.Euler(),
  ciQ = new THREE.Quaternion(),
  ciB = { dobra: '#ffffff', spalena: '#4a3a36' };
// seznam [druh, x, y, z, rx, ry, rz, odstín] do dvou sítí
function ciNakresli(d, L) {
  let a = 0,
    b = 0;
  for (const [t, x, y, z, rx, ry, rz, o = 1] of L) {
    const q = t == 'praskla' ? d.zle : d.dobre,
      i = t == 'praskla' ? b++ : a++;
    if (i >= q.instanceMatrix.count) continue;
    ciM.compose(V3.set(x, y, z), ciQ.setFromEuler(ciE.set(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(1, 1, 1));
    q.setMatrixAt(i, ciM);
    q.setColorAt(i, barva(t == 'spalena' ? ciB.spalena : '#ffffff', o));
  }
  d.dobre.count = Math.min(a, 150);
  d.zle.count = Math.min(b, 24);
  for (const q of [d.dobre, d.zle]) {
    q.instanceMatrix.needsUpdate = true;
    q.instanceColor.needsUpdate = true;
  }
}
// Robot bere z pecního vozu čtyři cihly najednou a staví je na stolek před pásem, odkud odjíždějí jedna po druhé.
// F je pořadí cihly, která právě vjíždí na pás (spojitě), takže robot drží krok s pásem při každé rychlosti.
function ciRobot(d, G_) {
  const O = [11.6, 1.3, 13.6], // rameno: osa
    A = 1.95,
    B = 1.85,
    R1 = new THREE.Group(),
    R2 = new THREE.Group(),
    R3 = new THREE.Group(),
    r1 = haStavba(),
    r2 = haStavba(),
    r3 = haStavba(),
    // dvě čelisti, svírají čtveřici na koncích
    C = [-1, 1].map(() => {
      const q = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 0.62, 0.3),
        new THREE.MeshLambertMaterial({ color: barva('#59646a') }),
      );
      R3.add(q);
      return q;
    });
  r1.k(HA_ORANZ, 0, A / 2, 0, 0.32, A, 0.3);
  r1.vz(HA_TMA, 0, 0, 0, 0.27, 0.46);
  r1.vz(HA_TMA, 0, A, 0, 0.21, 0.42);
  r2.k(HA_ORANZ, 0, B / 2, 0, 0.22, B, 0.2);
  r2.vz(HA_TMA, 0, B, 0, 0.13, 0.28);
  r3.v('#3a4044', 0, -0.13, 0, 0.09, 0.26);
  r3.k('#59646a', 0, -0.3, 0, 1.5, 0.08, 0.26);
  r1.hotovo(R1);
  r2.hotovo(R2);
  r3.hotovo(R3);
  R1.rotation.order = 'YXZ';
  R1.position.set(...O);
  R2.position.y = A;
  R1.add(R2);
  G_.add(R1, R3);
  const ZH = 0.42, // zápěstí nad horní plochou čtveřice
    y0 = CI.y + 0.005,
    xs = CI.x0 + 0.3 - 0.31, // střed čtveřice na stolku
    // místa na voze: dvě vrstvy, osm čtveřic; shora dolů
    misto = i => [i & 1 ? 8.65 : 9.03, i < 4 ? 1.54 : 0.9, i & 2 ? 14.92 : 13.46],
    odst = (i, z = 0) => 0.9 + (((i * 7 + z * 3) % 5) - 1) * 0.045,
    V = new THREE.Vector3(),
    W = new THREE.Vector3();
  let od = 0;
  return (F, L) => {
    const w = (F + 0.35) / 4,
      g = Math.floor(w),
      u = w - g,
      f = F - g * 4;
    let i = g + 1 - od;
    // nový náklad přijede, když se na vůz nikdo nedívá, nejpozději po poslední čtveřici
    if (i > 3 && u < 0.3) {
      cam.getWorldDirection(V);
      W.set(d.ox + 9, d.y + 1.5, d.oz + 14).sub(cam.position);
      if (W.normalize().dot(V) < 0.25) i = 8;
    }
    if (i < 0 || i > 7) ((od = g + 1), (i = 0));
    const m = misto(i),
      nese = u >= 0.5,
      // 0 = u stolku, 1 = u vozu; dolů jen na koncích dráhy
      k = u < 0.5 ? hla(clamp((u - 0.08) / 0.32, 0, 1)) : 1 - hla(clamp((u - 0.6) / 0.3, 0, 1)),
      dole =
        u < 0.5
          ? Math.max(1 - hla(clamp(u / 0.1, 0, 1)), hla(clamp((u - 0.38) / 0.11, 0, 1)))
          : Math.max(1 - hla(clamp((u - 0.5) / 0.12, 0, 1)), hla(clamp((u - 0.88) / 0.115, 0, 1))),
      uhel = (x, z) => {
        const a = Math.atan2(O[2] - z, x - O[0]);
        return a < -1.5 ? a + 6.28319 : a;
      },
      fi = uhel(xs, CI.z) + (uhel(m[0], m[2]) - uhel(xs, CI.z)) * k,
      r0 = Math.hypot(xs - O[0], CI.z - O[2]),
      r = r0 + (Math.hypot(m[0] - O[0], m[2] - O[2]) - r0) * k,
      y = 2.2 + ((k > 0.5 ? m[1] : y0) - 2.2) * dole, // spodek čtveřice
      X = O[0] + Math.cos(fi) * r,
      Z = O[2] - Math.sin(fi) * r,
      Y = y + 0.65 + ZH,
      // dvě ramena, loket nahoře
      h = Y - O[1],
      D = Math.min(A + B - 0.005, Math.hypot(r, h)),
      t = Math.atan2(h, r),
      t1 = t + Math.acos(clamp((A * A + D * D - B * B) / (2 * A * D), -1, 1)),
      t2 = Math.atan2(h - A * Math.sin(t1), r - A * Math.cos(t1)),
      psi = (k * Math.PI) / 2;
    R1.rotation.set(0, fi, t1 - Math.PI / 2);
    R2.rotation.z = t2 - t1;
    R3.position.set(X, Y, Z);
    R3.rotation.y = psi;
    const sev = u < 0.5 ? 1 - clamp((u - 0.45) / 0.05, 0, 1) * (u > 0.44) : 0,
      ot = u < 0.03 ? u / 0.03 : sev;
    C.forEach((q, j) => q.position.set((j ? 1 : -1) * (0.647 + 0.07 * ot), -0.62, 0));
    // čtyři cihly: dvě za sebou, dvě na sobě
    const ctver = (x, y, z, a, n) => {
      for (let j = 0; j < 4; j++) {
        const e = j < 2 ? 0.312 : -0.312;
        L.push(['dobra', x + Math.cos(a) * e, y + 0.16 + (j & 1) * 0.325, z - Math.sin(a) * e, 0, a, 0, odst(j, n)]);
      }
    };
    for (let j = nese ? i + 1 : i; j < 8; j++) ctver(...misto(j), Math.PI / 2, j + od);
    if (nese) ctver(X, y, Z, psi, i + od);
    // na stolku: přední spodní, přední horní, zadní spodní, zadní horní
    const po = a => hla(clamp((f - a) / 0.16, 0, 1)),
      s2 = po(1.42);
    for (let j = 0; j < 4; j++) {
      if (f >= j) continue;
      const v = j == 1 ? 1 - po(0.42) : j == 3 ? 1 - po(2.42) : 0;
      L.push(['dobra', xs + (j < 2 ? 0.312 : -0.312 + 0.624 * s2), y0 + 0.16 + v * 0.325, CI.z, 0, 0, 0, odst(j, g)]);
    }
    d.rob = { u, i, nese, k: [X, y, Z], dosah: Math.hypot(r, h) - A - B, F };
  };
}
// bez hry jedou po pásu samé dobré cihly a na paletě jich pár stojí
function ciVolne(d, dt) {
  d.vPas = 1.1;
  const L = [],
    p = d.pasX % CI.k;
  for (let x = CI.x0 + 0.3 + p, i = 0; x < CI.x1; x += CI.k, i++)
    L.push(['dobra', x, CI.y + 0.165, CI.z, 0, 0, 0, 0.9 + ((i * 7) % 4) * 0.05]);
  for (let i = 0; i < 9; i++) L.push(['dobra', ...ciSlot(i)]);
  d.robot(d.pasX / CI.k, L);
  ciNakresli(d, L);
}
// i-té místo na paletě: vrstva 2 x 3, tři vrstvy
const CI_PAL = 18,
  ciSlot = (i, px = 24.6) => {
    const v = Math.floor(i / 6),
      j = i % 6;
    return [
      px - 0.33 + (j % 2) * 0.66,
      0.36 + 0.17 + 0.165 + v * 0.33,
      11.9 - 0.38 + Math.floor(j / 2) * 0.38,
      0,
      0,
      0,
      0.9 + ((i * 7) % 4) * 0.05,
    ];
  };
// ---- hra
haZakazka('cihelna', {
  hra: m => ciHra(m),
  stav: m => (dum?.hra ? `Cihly ${dum.hra.ok}, zatím +${Math.max(0, m.vyd)} Kč` : 'Směna v cihelně'),
});
function ciHra(m) {
  const h = hra,
    d = dum,
    B = [], // cihly na pásu: x, t druh, k: 0 jede, 1 na paletu, 2 do zmetků, 3 minula
    pal = [], // co leží na paletě
    pryc = []; // plné palety na válečcích
  m.cas = 75;
  m.t = 0;
  const o = {
    ok: 0,
    chyb: 0,
    spravne: 0,
    serie: 0,
    maxS: 0,
    start: 3.2,
    vzd: CI.k,
    n: 0,
    otoc: 0,
    // tempo roste celou směnu
    get v() {
      const t = m.t / m.cas;
      return 1.45 + 1.75 * t;
    },
    // prasklá asi každá třetí, nikdy víc než dvě po sobě; spálené až od půlky
    druh() {
      const L = B.slice(-2).map(q => q.t);
      if (o.n < 1) return 'dobra';
      if (o.n == 2) return 'praskla';
      const z = L.length > 1 && L.every(t => t != 'dobra') ? 0 : L.length > 1 && L.every(t => t == 'dobra') ? 0.45 : 0.28;
      return Math.random() > z ? 'dobra' : m.t > 32 && Math.random() < 0.4 ? 'spalena' : 'praskla';
    },
    aktivni: () => B.find(q => !q.k && q.x > CI.a - 0.9 && q.x < CI.b + 0.5),
    dej(kam) {
      if (o.start > 0) return;
      const q = o.aktivni();
      if (!q) {
        zv('klik');
        return;
      }
      q.k = kam;
      q.s = 0;
      q.z0 = [q.x, CI.y + 0.165, CI.z];
      o.otoc = kam == 1 ? 1 : -1;
      h.ge = { k: 'tlesk', T: 0.42, t: 0.16 };
      const dobre = (kam == 1) == (q.t == 'dobra');
      if (dobre) {
        o.spravne++;
        o.serie++;
        o.maxS = Math.max(o.maxS, o.serie);
        if (kam == 1) {
          q.i = pal.length;
          pal.push(q);
          o.ok++;
          m.vyd += 4;
        } else m.vyd += 2;
        const stred = Math.abs(q.x - (CI.a + CI.b) / 2) < 0.55;
        if (o.serie % 10 == 0) {
          m.vyd += 15;
          haHlas('Série ' + o.serie + '! +15 Kč', 'ok', 1.1);
          zv('cil');
        } else if (stred && kam == 1) haHlas('Přesně!', 'ok', 0.45);
      } else {
        o.chyb++;
        o.serie = 0;
        m.vyd -= 10;
        q.zle = 1;
        zv('bzuk');
        if (kam == 1) q.i = pal.length;
        haHlas(
          kam == 1 ? (q.t == 'spalena' ? 'Spálená na paletu nepatří' : 'Tahle byla prasklá!') : 'Ta byla dobrá!',
          'zle',
          0.9,
        );
      }
    },
    klavesa(k) {
      if (/^(ArrowRight|KeyD)$/.test(k)) return (o.dej(1), true);
      if (/^(ArrowLeft|KeyA)$/.test(k)) return (o.dej(2), true);
      return /^(ArrowUp|ArrowDown|KeyW|KeyS|KeyE|KeyF|KeyG|Space|Digit\d|Numpad\d)$/.test(k);
    },
    tuk: x => o.dej(x > 0.5 ? 1 : 2),
    rada() {
      if (o.start > 0) return 'Dobrá cihla doprava na paletu, prasklá doleva do zmetků';
      return m.t > 32 && m.t < 38 ? 'Pozor, jedou i spálené. Tmavé patří do zmetků' : '';
    },
    krok(dt) {
      if (o.start > 0) {
        const a = Math.ceil(o.start);
        o.start -= dt;
        const b = Math.ceil(o.start);
        if (b !== a || !o.uk) {
          o.uk = 1;
          haHlas(b > 0 ? '' + b : 'Jede to!', 'info', 0.9);
          zv(b > 0 ? 'klik' : 'cil');
        }
      } else m.t += dt;
      const v = o.v;
      o.vzd += v * dt;
      if (o.vzd > CI.k && m.t < m.cas - 5) {
        o.vzd -= CI.k;
        B.push({ x: CI.x0 + 0.3 + o.vzd, t: o.druh(), k: 0, o: 0.88 + Math.random() * 0.2 });
        o.n++;
      }
      o.pasZ = (o.pasZ || 0) - v * dt;
      if (o.pasZ < 0) {
        o.pasZ = 0.62;
        zv('pas', 3, d.ox + 17, d.oz + 14);
      }
      for (let i = B.length; i--;) {
        const q = B[i];
        if (!q.k || q.k == 3) {
          q.x += v * dt;
          if (!q.k && q.x > CI.b + 0.5) {
            q.k = 3;
            o.chyb++;
            o.serie = 0;
            zv('bzuk');
            if (q.t != 'dobra') m.vyd -= 5;
            haHlas(q.t == 'dobra' ? 'Ujela ti!' : 'Zmetek projel!', 'zle', 0.8);
          }
          if (q.x > CI.x1) {
            B.splice(i, 1);
            zv('strepy', 3, d.ox + CI.x1, d.oz + 14);
          }
        } else {
          q.s += dt / 0.34;
          if (q.s >= 1) {
            if (q.k == 2) {
              zv('strepy');
              B.splice(i, 1);
            } else if (q.zle) {
              // zmetek z palety mistr hned sundá
              if (q.s > 2.2) B.splice(i, 1);
            } else {
              zv('cihla');
              B.splice(i, 1);
              q.lezi = 1;
              if (pal.length == CI_PAL && pal.every(p => p.lezi)) {
                pryc.push({ x: 0, L: pal.splice(0) });
                m.vyd += 25;
                haHlas('Paleta plná! +25 Kč', 'ok', 1.2);
                zv('pneu');
              }
            }
          }
        }
      }
      for (const p of pryc) p.x += dt * 1.5;
      while (pryc[0]?.x > 7.6) pryc.shift();
      o.otoc *= Math.exp(-dt * 5);
      if (m.t >= m.cas - 0.01) o.hotovo();
    },
    hotovo() {
      const c = o.spravne + o.chyb,
        u = c ? o.spravne / c : 0,
        hv = o.ok < 5 ? 0 : u >= 0.93 ? 3 : u >= 0.8 ? 2 : u >= 0.55 ? 1 : 0;
      haTlac();
      m.vyd = Math.max(0, Math.round(m.vyd / 5) * 5);
      if (!hv) return hotovo(m, 0, 'Tolik chyb mistr nevezme. Správně ' + Math.round(u * 100) + ' %.');
      const r = o.ok > (postup.rek.cihly || 0);
      if (r) postup.rek.cihly = o.ok;
      hotovo(
        m,
        hv,
        `Směna v cihelně: ${o.ok} cihel, správně ${Math.round(u * 100)} %, nejdelší série ${o.maxS}.${r ? ' Rekord!' : ' Rekord ' + postup.rek.cihly + '.'}`,
      );
    },
    kresli(dt) {
      const L = [],
        p = o.start > 0 || m.t < m.cas ? akum : 0,
        v = o.v;
      d.vPas = v;
      for (const q of B) {
        if (!q.k || q.k == 3) {
          L.push([q.t, q.x + v * p, CI.y + 0.165, CI.z, 0, 0, 0, q.o]);
          continue;
        }
        const s = Math.min(1, q.s + p / 0.34),
          C = q.k == 1 ? ciSlot(Math.min(q.i, CI_PAL - 1)) : [19.9, 0.75, 12.25],
          e = s * s * (3 - 2 * s),
          t = q.k == 2 || q.zle ? 1 : 0;
        let y = q.z0[1] + (C[1] - q.z0[1]) * e + Math.sin(Math.PI * s) * 0.85,
          z = q.z0[2] + (C[2] - q.z0[2]) * e;
        if (q.zle && q.k == 1 && q.s > 1) ((y += (q.s - 1) * 1.6), (z -= (q.s - 1) * 0.5));
        L.push([q.t, q.z0[0] + (C[0] - q.z0[0]) * e, y, z, t * s * 2.4, 0, t * s * -3, q.o]);
      }
      pal.forEach((q, i) => q.lezi && L.push(['dobra', ...ciSlot(i)]));
      for (const q of pryc) q.L.forEach((_, i) => L.push(['dobra', ...ciSlot(i, 24.6 + q.x)]));
      // kolikátá cihla právě opouští stolek; po poslední se robot zastaví
      d.robot(o.n - 1 + Math.min(0.999, (o.vzd + (o.start > 0 ? 0 : v * p)) / CI.k), L);
      ciNakresli(d, L);
      // ukazatel nad cihlou, která je na řadě
      const a = o.start > 0 ? null : o.aktivni();
      ciSip.visible = !!a;
      if (a) ciSip.position.set(a.x + v * p, CI.y + 0.62 + Math.sin(d.tk * 9) * 0.04, CI.z);
      // pracovník stojí za pásem čelem ke kameře
      const x = 22.05 + o.otoc * 0.28;
      h.px = d.ox + x;
      h.pz = d.oz + 12.95;
      h.pr = -Math.PI / 2 + o.otoc * 0.85;
      if (h.ge && (h.ge.t += dt) > h.ge.T) h.ge = null;
      pan.hyb(0, 0, hlava(0, clamp(o.otoc * 0.3, -1, 1)), Math.sin(h.dech * 1.7), h.ge);
      pan.position.set(h.px, d.y, h.pz);
      pan.rotation.set(0, h.pr, 0);
    },
    kamera() {
      haZaber([22.05, 2.75, 18.7], [22.05, 1.1, 12.9], 6.6, 44);
    },
    konec() {
      ciSip.visible = false;
    },
  };
  if (!ciSip) {
    ciSip = new THREE.Mesh(
      new THREE.ConeGeometry(0.13, 0.24, 4).rotateX(Math.PI),
      new THREE.MeshBasicMaterial({ color: barva('#ffd23c') }),
    );
    d.G_.add(ciSip);
  }
  pal.length = 0;
  haHraStart(o);
  haTlac([['ArrowLeft', 'Zmetek', 'zle', '', '← nebo A']], [['ArrowRight', 'Na paletu', 'ok', '', '→ nebo D']]);
}
let ciSip = null;
