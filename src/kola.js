// ---------- montáž kol: linka, kde se disk potká s pneumatikou; hra Kola v pořadí ----------
// Kola jedou k autům přesně v pořadí, v jakém auta stojí na lince. Žluté stroje, ohrádky, regály
// se zakladačem a ovíječka jsou podle fotek provozů kol na webech schedl.de a preymesser.de (řepovské zvlášť označené nejsou);
// regál se závažíčky a modré mikiny jsou podle fotky přímo z Řepova.
const KOL = { W: 36, D: 20, H: 7.4, z: 9.2, y: 0.86, st: 16.4 };
// disky: název, barva, počet paprsků; pneumatiky: název, barva pruhu
const KO_D = [
    ['stříbrný', '#dfe5e8', 5],
    ['černý', '#3a4148', 10],
    ['zlatý', '#d6a32e', 7],
  ],
  KO_P = [
    ['letní', '#ffd21e', 'L'],
    ['zimní', '#39a8ff', 'Z'],
    ['sportovní', '#ff4a3c', 'S'],
  ];
const KO_ZAK = 2.3, // osa uličky zakladače
  KO_OV = [26.5, 17.3],
  KO_ZAV = [28.6, 7.2]; // ovíječka
HALY.kola = {
  jmeno: 'Montáž kol',
  dv: [502.68, -539.3, 1.2566],
  od: 1.2,
  zak: 12,
  vstup: 'vejít na montáž kol',
  zacit: 'začít směnu na lince',
  vitej: 'Montáž kol: disk, pneumatika, nahustit a hned na kamion.',
  vitejDite: ' Růžový kruh začne exkurzi.',
  uvod: 'Automobilka čeká na kola přesně v pořadí. Dveře haly jsou v růžovém kruhu.',
  uvodDite: 'Na montáži kol dnes provázejí návštěvy. Vejdi do růžového kruhu.',
  konecDite: 'Exkurze na montáži kol hotová. Už víš, proč kola jezdí v pořadí.',
  postav: koPostav,
  zast: [
    [6.4, 6.6, 'stojany s disky', 'Disky čekají ve stojanech podle druhu. Skener přečte štítek a hlídá, že jde ten správný.'],
    [11.6, 11.4, 'mazání patky', 'Okraj pneumatiky se namaže mýdlovou vodou, aby na disk hladce sklouzla.'],
    [20.4, 11.4, 'huštění', 'Zvon kolo přikryje a nahustí za pár vteřin. Doma na pumpičku by to trvalo dlouho.'],
    [25.4, 11.4, 'vyvážení', 'Stroj kolo roztočí a najde těžší místo. Na druhou stranu přijde malé závaží.'],
    [31, 11.6, 'expedice', 'Kola odjíždějí v pořadí, v jakém stojí auta na lince. Říká se tomu dodávka just in sequence.'],
  ],
};
UKOLY[12] = {
  get 0() {
    return jsemDite() ? 'Exkurze na montáži kol' : 'Kola v pořadí';
  },
  get 1() {
    return jsemDite()
      ? 'Podívej se, jak se z disku a pneumatiky stane kolo.'
      : 'Skládej disky a pneumatiky přesně podle obrazovky.' + (postup.rek.kola ? ' Rekord ' + postup.rek.kola + ' kol.' : '');
  },
};
// disk: ráfek, střed a paprsky; osa kola míří podél z
function koDiskG(n) {
  const S = haStavba(),
    r = 0.215;
  const kr = new THREE.TorusGeometry(r, 0.02, 4, 20).toNonIndexed();
  for (const z of [-0.085, 0.085]) S.d('h', kr, '#ffffff', 0, 2, z, 1, 1, 1);
  S.d(
    'h',
    new THREE.CylinderGeometry(r - 0.012, r - 0.012, 0.17, 20, 1, true).rotateX(Math.PI / 2).toNonIndexed(),
    '#c4c8ca',
    0,
    2,
    0,
    1,
    1,
    1,
  );
  S.d('h', new THREE.CircleGeometry(r - 0.012, 26).rotateY(Math.PI).toNonIndexed(), '#33383b', 0, 2, 0.01, 1, 1, 1);
  S.d('h', new THREE.CircleGeometry(r - 0.012, 26).toNonIndexed(), '#33383b', 0, 2, 0.03, 1, 1, 1);
  S.vz('#ffffff', 0, 2, 0.075, 0.048, 0.05);
  S.vz('#9aa1a5', 0, 2, 0.103, 0.024, 0.01);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * Math.PI,
      w = 0.27 / n + 0.012;
    S.k('#ffffff', Math.cos(a) * 0.12, 2 + Math.sin(a) * 0.12, 0.078, 0.18, w, 0.03, [0, 0, a]);
    if (n < 7) S.vz('#5d6468', Math.cos(a + 0.6) * 0.034, 2 + Math.sin(a + 0.6) * 0.034, 0.103, 0.006, 0.008);
  }
  const o = S.K.h;
  return geo(o.p, { col: o.c, no: o.n }).translate(0, -2, 0);
}
// pneumatika s barevným pruhem na boku; barva pruhu je součást sítě
function koPneuG(b) {
  const S = haStavba(),
    L = [];
  // profil: vnitřní průměr, bok, dezén
  for (const [r, z] of [
    [0.215, -0.09],
    [0.25, -0.108],
    [0.3, -0.106],
    [0.332, -0.082],
    [0.336, 0],
    [0.332, 0.082],
    [0.3, 0.106],
    [0.25, 0.108],
    [0.215, 0.09],
  ])
    L.push(new THREE.Vector2(r, z));
  S.d('h', new THREE.LatheGeometry(L, 22).rotateX(Math.PI / 2).toNonIndexed(), '#24272a', 0, 2, 0, 1, 1, 1);
  for (const z of [-0.1085, 0.1085])
    S.d('h', new THREE.RingGeometry(0.262, 0.289, 22).rotateY(z < 0 ? Math.PI : 0).toNonIndexed(), b, 0, 2, z, 1, 1, 1);
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * 2 * Math.PI;
    S.d('h', HA_DESKA, '#0d0f10', Math.cos(a) * 0.3385, 2 + Math.sin(a) * 0.3385, 0, 0.022, 1, 0.15, [0, 0, a - Math.PI / 2]);
  }
  const o = S.K.h;
  return geo(o.p, { col: o.c, no: o.n }).translate(0, -2, 0);
}
// ikona na tlačítko a na obrazovku linky, kreslená plátnem
function koIkona(c, x, y, r, d, p) {
  if (p != null) {
    c.fillStyle = '#1b1e21';
    c.beginPath();
    c.arc(x, y, r, 0, 2 * Math.PI);
    c.moveTo(x + r * 0.62, y);
    c.arc(x, y, r * 0.62, 0, 2 * Math.PI, true);
    c.fill();
    c.strokeStyle = KO_P[p][1];
    c.lineWidth = r * 0.13;
    c.beginPath();
    c.arc(x, y, r * 0.8, 0, 7);
    c.stroke();
  }
  if (d == null) return;
  const q = r * 0.6;
  c.fillStyle = '#4b5358';
  c.beginPath();
  c.arc(x, y, q, 0, 7);
  c.fill();
  c.strokeStyle = c.fillStyle = KO_D[d][1];
  c.lineWidth = q * 0.17;
  c.beginPath();
  c.arc(x, y, q * 0.92, 0, 7);
  c.stroke();
  const n = KO_D[d][2];
  c.lineWidth = (q * 1.25) / n + q * 0.03;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * Math.PI - Math.PI / 2;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + Math.cos(a) * q * 0.9, y + Math.sin(a) * q * 0.9);
    c.stroke();
  }
  c.beginPath();
  c.arc(x, y, q * 0.25, 0, 7);
  c.fill();
}
const koObr = {};
function koIko(d, p) {
  return (koObr[d + '_' + p] ??= (() => {
    const e = document.createElement('canvas');
    e.width = e.height = 128;
    const c = e.getContext('2d');
    koIkona(c, 64, 64, d == null ? 58 : 92, d, p);
    if (p != null) {
      c.fillStyle = '#13242e';
      c.font = '800 44px Overpass, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(KO_P[p][2], 64, 68);
    }
    return e.toDataURL();
  })());
}
function koPostav() {
  const { W, D, H, z: LZ, y } = KOL,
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
      dvere: [18],
      start: [18, 18.3, Math.PI / 2],
      stan: [KOL.st, 12.2],
      po: [KOL.st, 12.8, Math.PI / 2],
      hluk: 0.7,
    };
  sc.add(G_);
  const MO = '#2f6f9e',
    SE = '#c3c9cb';
  // --- hlavní linka: válečky na ocelovém rámu, x 3 až 33
  const drah = (x0, x1, z, y, w, b = MO) => {
    for (const a of [-1, 1]) {
      k(b, (x0 + x1) / 2, y - 0.08, z + a * (w / 2 + 0.05), x1 - x0, 0.18, 0.06);
      for (let x = x0 + 0.3; x < x1; x += 2) {
        k('#3d4a52', x, (y - 0.16) / 2, z + a * (w / 2), 0.08, y - 0.16, 0.08);
        k('#3d4a52', x, 0.02, z + a * (w / 2), 0.18, 0.04, 0.18);
      }
    }
    for (let x = x0 + 0.12; x < x1; x += 0.2) vz('#c0c6c8', x, y - 0.06, z, 0.045, w);
  };
  drah(9.5, 32.6, LZ, y, 0.9);
  Z(9.3, LZ - 0.6, 32.8, LZ + 0.6, 1.2);
  // mazání patky
  k(SE, 11.4, 1.05, LZ - 0.95, 1.1, 2.1, 0.7);
  k('#2b3136', 11.4, 1.55, LZ - 0.59, 0.7, 0.5, 0.03);
  tyc('#8d979c', [11.4, 1.9, LZ - 0.6], [11.4, 1.35, LZ], 0.06);
  v('#d8b13c', 11.4, 1.3, LZ, 0.12, 0.08);
  // montážní místo: rám s lisem, který spojí disk a pneumatiku
  for (const x of [KOL.st - 0.95, KOL.st + 0.95]) k(HA_ZLUT, x, 1.45, LZ - 0.72, 0.16, 2.9, 0.16);
  k(HA_ZLUT, KOL.st, 2.85, LZ - 0.72, 2.06, 0.2, 0.2);
  k(HA_ZLUT, KOL.st, 2.85, LZ - 0.36, 0.3, 0.18, 0.7);
  // hustící zvon
  for (const x of [19.5, 21.3]) k(SE, x, 1.4, LZ - 0.72, 0.14, 2.8, 0.14);
  for (const x of [19.5, 21.3]) k(SE, x, 1.4, LZ + 0.72, 0.14, 2.8, 0.14);
  k(SE, 20.4, 2.78, LZ, 2, 0.16, 1.6);
  v('#8d979c', 20.4, 3.15, LZ, 0.2, 0.6);
  k('#c8231d', 20.4, 3.55, LZ, 0.3, 0.2, 0.3);
  // vyvažovačka se štítem
  k('#4c8f6b', 25.4, 1.1, LZ - 1, 1.5, 2.2, 0.8);
  k('#1d2226', 25.4, 1.7, LZ - 0.59, 0.9, 0.5, 0.03);
  k('#d9dcdb', 25.4, 2.26, LZ - 0.6, 1.6, 0.1, 1.5);
  Z(24.6, LZ - 1.5, 26.2, LZ - 0.5, 2.3);
  Z(10.8, LZ - 1.4, 12, LZ - 0.5, 2.1);
  // --- regály s disky vlevo a pneumatikami vzadu: sítě se kreslí instancemi
  const Dk = [[], [], []],
    Pn = [[], [], []];
  const stojan = (x, z, w, pater, b = '#d9742a') => {
    for (const a of [-1, 1])
      for (const c of [-0.32, 0.32]) k('#2f5f9a', x + (a * w) / 2, pater * 0.42 + 0.1, z + c, 0.08, pater * 0.84 + 0.2, 0.08);
    for (let i = 0; i < pater; i++) for (const c of [-0.24, 0.24]) k(b, x, 0.28 + i * 0.84, z + c, w, 0.09, 0.05);
    Z(x - w / 2 - 0.1, z - 0.4, x + w / 2 + 0.1, z + 0.4, pater * 0.84 + 0.3);
  };
  // zadní stěna: pneumatiky, vždy celé pole jednoho druhu
  for (let s = 0; s < 6; s++) {
    const x = 5 + s * 5;
    stojan(x, 1.1, 4.5, 6, '#c9cdc4');
    // horní patra z dálky stačí zjednodušená
    for (let i = 4; i < 6; i++)
      for (let j = 0; j < 6; j++) {
        if (!((s * 7 + i * 5 + j) % 9)) continue;
        vz('#24272a', x - 1.85 + j * 0.74, 0.64 + i * 0.84, 1.1, 0.33, 0.2);
        vz('#aeb6ba', x - 1.85 + j * 0.74, 0.64 + i * 0.84, 1.1, 0.2, 0.21);
      }
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 6; j++)
        if ((s * 7 + i * 5 + j) % 11) Pn[s % 3].push([x - 1.85 + j * 0.74, 0.28 + i * 0.84 + 0.36, 1.1]);
  }
  for (let s = 0; s < 3; s++) {
    const x = 5.2;
    const z = 4.4 + s * 0;
    if (!s) {
      stojan(x, z, 6.6, 3, '#6d7a80');
      for (let i = 0; i < 3; i++) for (let j = 0; j < 12; j++) Dk[i].push([x - 3 + j * 0.545, 0.28 + i * 0.84 + 0.27, z]);
    }
  }
  // --- ulička zakladače: kolejnice v podlaze a za žlutou sítí
  k('#6b5a4e', 17.5, 0.04, KO_ZAK, 31, 0.08, 0.14);
  k('#8d979c', 17.5, 5.75, KO_ZAK, 31, 0.1, 0.12);
  const sit = (x0, z0, x1, z1, h = 2) => {
    const l = Math.hypot(x1 - x0, z1 - z0),
      n = Math.ceil(l / 2),
      B = t => [x0 + (x1 - x0) * t, z0 + (z1 - z0) * t],
      vod = (b, y, a) => tyc(b, [x0, y, z0], [x1, y, z1], a);
    for (let i = 0; i <= n; i++) {
      const [x, z] = B(i / n);
      k(HA_ZLUT, x, h / 2, z, 0.08, h, 0.08);
    }
    for (const y of [0.2, h - 0.04]) vod(HA_ZLUT, y, 0.05);
    for (let y = 0.4; y < h - 0.1; y += 0.2) vod('#23282b', y, 0.012);
    for (let i = 1; i < l / 0.25; i++) {
      const [x, z] = B((i * 0.25) / l);
      k('#23282b', x, h / 2 + 0.08, z, 0.012, h - 0.24, 0.012);
    }
  };
  sit(9, 3.2, 33, 3.2);
  sit(9, 3.2, 9, 1.6);
  sit(33, 3.2, 33, 1.6);
  Z(1.4, 0, 9, 1.6, 5);
  Z(8.9, 0, 33.1, 3.3, 5);
  // --- spádový regál se závažíčky podle fotky od zadavatele: krémový rám, plechové skluzy, štítky po gramech
  const [RX, RZ] = KO_ZAV,
    KREM = '#d9d6c4';
  for (const a of [-1.5, -0.5, 0.5, 1.5]) for (const c of [-0.5, 0.45]) k(KREM, RX + a, 1.2, RZ + c, 0.09, 2.4, 0.09);
  for (const c of [-0.5, 0.45]) k(KREM, RX, 2.42, RZ + c, 3.09, 0.09, 0.09);
  for (const a of [-1.5, 1.5]) k(KREM, RX + a, 2.42, RZ, 0.09, 0.09, 0.95);
  for (let i = 0; i < 6; i++) {
    const h = 0.4 + i * 0.36;
    tyc(KREM, [RX - 1.5, h, RZ + 0.5], [RX + 1.5, h, RZ + 0.5], 0.045);
    for (let j = 0; j < 6; j++) {
      const X = RX - 1.25 + j * 0.5;
      k('#9aa1a3', X, h + 0.08, RZ, 0.3, 0.02, 1, [0.16, 0, 0]);
      for (const a of [-0.15, 0.15]) k('#b9bfc0', X + a, h + 0.12, RZ, 0.015, 0.1, 1, [0.16, 0, 0]);
      // plechovka na kraji skluzu a držák štítku
      k(j % 2 ? '#aab1b3' : '#c3c8c9', X, h + 0.12, RZ + 0.42, 0.25, 0.17, 0.16);
      k(['#f4f4ef', '#e8c52a', '#4f86c6'][(j >> 1) % 3], X, h, RZ + 0.528, 0.24, 0.05, 0.01);
    }
  }
  Z(RX - 1.6, RZ - 0.6, RX + 1.6, RZ + 0.6, 2.5);
  // bílý stolek a dřevěná židle
  k('#eceeec', RX + 2.6, 0.76, RZ + 0.1, 1.3, 0.05, 0.7);
  for (const a of [-0.58, 0.58]) for (const c of [-0.28, 0.28]) k('#59646b', RX + 2.6 + a, 0.37, RZ + 0.1 + c, 0.05, 0.74, 0.05);
  k('#b98a52', RX + 2.6, 0.46, RZ - 0.6, 0.42, 0.04, 0.42);
  k('#b98a52', RX + 2.6, 0.86, RZ - 0.8, 0.42, 0.26, 0.03);
  for (const a of [-0.17, 0.17])
    for (const c of [-0.17, 0.17]) k('#2f3539', RX + 2.6 + a, 0.23, RZ - 0.6 + c, 0.035, 0.46, 0.035);
  Z(RX + 1.9, RZ - 0.85, RX + 3.3, RZ + 0.5, 1.1);
  // --- ovíječka: sloup pneumatik na válečkách, kolem jezdí kruh s fólií
  const [OX, OZ] = KO_OV;
  drah(OX - 2.1, OX + 2.1, OZ, 0.45, 1);
  for (const a of [-1.2, 1.2]) {
    for (const c of [-1.2, 1.2]) k(SE, OX + a, 1.6, OZ + c, 0.16, 3.2, 0.16);
    k(SE, OX + a, 3.2, OZ, 0.16, 0.18, 2.56);
    k(SE, OX, 3.2, OZ + a, 2.4, 0.18, 0.16);
  }
  k('#4d6a78', OX + 0.8, 3.4, OZ - 1.2, 0.5, 0.24, 0.24);
  S.paleta(OX, OZ, 0.86, 0.86, 0.4);
  sit(OX - 2.1, OZ + 1.4, OX + 2.1, OZ + 1.4);
  Z(OX - 2.2, OZ - 1.35, OX + 2.2, OZ + 1.5, 3.2);
  // --- stojany přímo u montážního místa: z nich hráč bere
  const pult = (x, L, sit, b) => {
    k('#5a666c', x, 0.42, LZ - 1.75, 2.5, 0.84, 0.8);
    k('#39444a', x, 0.86, LZ - 1.75, 2.6, 0.06, 0.9);
    k(b, x, 0.62, LZ - 1.34, 2.5, 0.12, 0.02);
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 2; j++) sit[i].push([x - 0.8 + i * 0.8, 0.9 + (L ? 0.24 : 0.34), LZ - 1.65 - j * 0.22]);
  };
  pult(KOL.st - 2.75, 1, Dk, '#dfe5e8');
  pult(KOL.st + 2.75, 0, Pn, '#ffd21e');
  Z(KOL.st - 4.1, LZ - 2.2, KOL.st - 1.4, LZ - 1.3, 1.6);
  Z(KOL.st + 1.4, LZ - 2.2, KOL.st + 4.1, LZ - 1.3, 1.6);
  // obrazovka linky nad pracovištěm
  k('#22282c', KOL.st, 3.55, LZ - 1.02, 4.1, 0.95, 0.12);
  tyc('#3a4348', [KOL.st - 1.6, 4, LZ - 1], [KOL.st - 1.6, H - 1.3, LZ - 1], 0.05);
  tyc('#3a4348', [KOL.st + 1.6, 4, LZ - 1], [KOL.st + 1.6, H - 1.3, LZ - 1], 0.05);
  // --- expedice: vozíky na osm kol, vrata a tahač
  k('#59646b', 35.9, 2.1, 12.5, 0.12, 4.2, 4.4);
  k('#1c1f22', 35.82, 1.95, 12.5, 0.04, 3.8, 3.8);
  for (let i = 0; i < 11; i++)
    for (let j = 0; j < 2; j++) sv(['#262b2e', '#2e3437'][i % 2], 35.79, 0.15 + i * 0.35, 11.55 + j * 1.9, 0.01, 0.3, 1.8);
  const vozik = (x, z, plny) => {
    k('#3d4a52', x, 0.24, z, 1.7, 0.1, 0.85);
    for (const a of [-0.7, 0.7]) for (const c of [-0.36, 0.36]) vz('#1b1e20', x + a, 0.1, z + c, 0.1, 0.06);
    for (const a of [-0.82, 0.82]) for (const c of [-0.38, 0.38]) k(HA_ORANZ, x + a, 0.98, z + c, 0.06, 1.5, 0.06);
    for (const h of [0.3, 1.02]) for (const c of [-0.24, 0.24]) k('#6d7a80', x, h, z + c, 1.64, 0.05, 0.05);
    k(HA_ORANZ, x, 1.72, z, 1.7, 0.06, 0.8);
    if (plny)
      for (let i = 0; i < 4; i++) {
        const h = 0.34 + 0.33 + (i > 1 ? 0.72 : 0),
          a = x - 0.4 + (i % 2) * 0.8,
          t = (i + plny) % 3;
        Pn[t].push([a, h, z]);
        Dk[(t + plny) % 3].push([a, h, z]);
      }
    Z(x - 0.9, z - 0.45, x + 0.9, z + 0.45, 1.8);
  };
  vozik(30.4, 14.6, 1);
  vozik(32.4, 14.6, 2);
  vozik(30.4, 16, 3);
  vozik(32.4, 16, 4);
  // hotové kolo na konci linky
  k(HA_ZLUT, 32.75, 1.0, LZ, 0.1, 0.5, 1.1);
  // počítač vedoucí linky
  k('#7d888d', 21.4, 0.5, 14.8, 1.4, 1.0, 0.7);
  k('#22272a', 21.4, 1.32, 14.7, 0.7, 0.44, 0.05);
  Z(20.6, 14.4, 22.2, 15.2, 1.5);
  // skříně s nářadím, koš, hasicí přístroj, lavička
  for (let i = 0; i < 3; i++) {
    k('#a8322b', 11.3 + i * 0.95, 0.5, 19.55, 0.9, 1, 0.55);
    for (let j = 0; j < 4; j++) k('#dcdfdf', 11.3 + i * 0.95, 0.22 + j * 0.22, 19.26, 0.6, 0.03, 0.02);
  }
  Z(10.8, 19.2, 13.8, 20, 1.1);
  v('#c8231d', 16.4, 1.1, 19.72, 0.09, 0.5);
  k('#f3f3ef', 15.6, 1.6, 19.8, 0.45, 0.45, 0.14);
  k('#1f9b54', 15.6, 1.6, 19.72, 0.3, 0.09, 0.02);
  k('#1f9b54', 15.6, 1.6, 19.72, 0.09, 0.3, 0.02);
  k('#9c6b3f', 22.6, 0.46, 19.4, 1.7, 0.06, 0.4);
  for (const x of [21.9, 23.3]) k('#3a4348', x, 0.22, 19.4, 0.07, 0.44, 0.36);
  Z(21.7, 19.1, 23.5, 20, 0.6);
  // palety s novými pneumatikami naležato vpředu vlevo
  for (let i = 0; i < 3; i++) {
    const x = 3 + i * 1.9;
    S.paleta(x, 15.2, 1.4, 1.4);
    Z(x - 0.75, 14.5, x + 0.75, 15.9, 1.6);
  }
  const lez = [[], [], []];
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 6 - i; j++)
      for (const a of [-0.34, 0.34]) for (const b of [-0.34, 0.34]) lez[i].push([3 + i * 1.9 + a, 0.27 + j * 0.215, 15.2 + b]);
  for (let j = 0; j < 6; j++) lez[1].push([OX, 0.68 + j * 0.225, OZ]);
  // potrubí a kabelové lávky, visací zářivky nad linkou
  vx('#c9a23c', 18, H - 1.7, 0.4, 0.06, 34);
  vx('#4b7a92', 18, H - 1.45, 0.4, 0.09, 34);
  k('#6e787d', 18, 4.5, LZ + 1.4, 26, 0.05, 0.25);
  for (let x = 6; x < 32; x += 3.2) {
    sv('#f4fbff', x, 4.38, LZ + 1.4, 2.2, 0.04, 0.12);
    k('#dfe3e4', x, 4.43, LZ + 1.4, 2.4, 0.06, 0.3);
    tyc('#59646b', [x, 4.5, LZ + 1.4], [x, H - 1.2, LZ + 1.4], 0.025);
  }
  haPlast(G_, S, {
    W,
    D,
    H,
    dvere: d.dvere,
    svetliky: [5, 15],
    lampy: [14],
    beton: '#9aa3a6',
    stena: '#d4d8d8',
    ocel: '#68757c',
    car(c, m) {
      const pr_ = (b, x0, z0, x1, z1) => ((c.fillStyle = b), c.fillRect(x0 * m, z0 * m, (x1 - x0) * m, (z1 - z0) * m));
      pr_('rgba(120,178,132,.42)', 2, 12.9, 35.4, 14);
      pr_('rgba(245,245,235,.8)', 2, 12.8, 35.4, 12.9);
      pr_('rgba(245,245,235,.8)', 2, 14, 35.4, 14.1);
      pr_('rgba(120,178,132,.42)', 17.2, 14.1, 18.8, 19.8);
      c.strokeStyle = 'rgba(233,181,28,.9)';
      c.lineWidth = 0.08 * m;
      c.strokeRect(29.3 * m, 14.1 * m, 4.3 * m, 2.6 * m);
      c.strokeRect(2 * m, 14.35 * m, 5.7 * m, 1.75 * m);
      c.strokeRect((KOL.st - 4.3) * m, (LZ - 2.4) * m, 8.6 * m, 1.9 * m);
    },
  });
  S.hotovo(G_);
  haCedule(G_, 'DISKY', KOL.st - 2.75, 0.6, LZ - 1.32, 0, 1.3);
  haCedule(G_, 'PNEUMATIKY', KOL.st + 2.75, 0.6, LZ - 1.32, 0, 1.6);
  haCedule(G_, 'HUŠTĚNÍ', 20.4, 2.45, LZ + 0.81, 0, 1.2, '#8f2a1c');
  // gramáž u každého druhého skluzu
  for (let i = 0; i < 6; i++)
    haCedule(G_, 15 + i * 10 + ' g', RX - 1.25 + (i % 3) * 1, 0.4 + i * 0.36, RZ + 0.54, 0, 0.36, '#f4f4ef', '#22272a');
  haCedule(G_, 'EXPEDICE', 35.7, 4.7, 12.5, -Math.PI / 2, 2.6);
  // --- instance disků a pneumatik
  const M = new THREE.Matrix4(),
    LEZ = new THREE.Matrix4().makeRotationX(Math.PI / 2),
    mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: 2 }),
    inst = (g, n, b) => {
      const q = new THREE.InstancedMesh(
        g,
        b ? new THREE.MeshLambertMaterial({ vertexColors: true, color: barva(b), side: 2 }) : mat,
        n,
      );
      q.frustumCulled = false;
      G_.add(q);
      return q;
    };
  // posledních 16 míst v každé síti patří hře (linka, vozík, ruce)
  d.disky = KO_D.map((q, i) => {
    const s = inst(koDiskG(q[2]), Dk[i].length + 16, q[1]);
    Dk[i].forEach((p, j) => s.setMatrixAt(j, M.makeTranslation(...p)));
    s.n0 = s.count = Dk[i].length;
    return s;
  });
  d.pneu = KO_P.map((q, i) => {
    const s = inst(koPneuG(q[1]), Pn[i].length + lez[i].length + 16);
    [...Pn[i], ...lez[i]].forEach((p, j) => s.setMatrixAt(j, (j < Pn[i].length ? M.identity() : M.copy(LEZ)).setPosition(...p)));
    s.n0 = s.count = Pn[i].length + lez[i].length;
    return s;
  });
  // pohyblivé díly: lis a zvon
  const lis = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, 0.9, 14),
    new THREE.MeshLambertMaterial({ color: barva('#aab2b5') }),
  );
  const pata = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.3, 0.08, 18),
    new THREE.MeshLambertMaterial({ color: barva('#c8231d') }),
  );
  pata.position.y = -0.45;
  lis.add(pata);
  lis.position.set(KOL.st, 2.4, LZ);
  const zvon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.5, 0.55, 0.5, 20, 1),
    new THREE.MeshLambertMaterial({ color: barva('#d8dcdc') }),
  );
  zvon.position.set(20.4, 2.3, LZ);
  G_.add(lis, zvon);
  // zakladač: sloup jezdí uličkou, vozík po něm nahoru a dolů
  const dil = f => {
    const q = haStavba(),
      g = new THREE.Group();
    f(q);
    q.stiny.length = 0;
    q.hotovo(g);
    G_.add(g);
    return g;
  };
  const zak = dil(q => {
      q.k(HA_ZLUT, 0, 0.2, 0, 1.7, 0.24, 0.3);
      for (const a of [-0.55, 0.55]) q.k(HA_ZLUT, a, 2.95, 0, 0.14, 5.4, 0.18);
      q.k(HA_ZLUT, 0, 5.6, 0, 1.3, 0.14, 0.2);
      q.k('#59646b', 0.85, 0.8, 0, 0.36, 1, 0.3);
    }),
    voz = dil(q => {
      q.k('#59646b', 0, 0.06, 0, 0.94, 0.12, 0.6);
      q.v('#24272a', 0, 0.24, 0, 0.33, 0.2);
      q.v('#aeb6ba', 0, 0.24, 0, 0.2, 0.21);
    }),
    kruh = dil(q => {
      q.d('h', new THREE.TorusGeometry(0.98, 0.05, 6, 28).rotateX(Math.PI / 2).toNonIndexed(), HA_ZLUT, 0, 0, 0, 1, 1, 1);
      q.k(HA_ZLUT, 0.92, -0.12, 0, 0.16, 0.26, 0.3);
      q.v('#e9eef0', 0.74, -0.42, 0, 0.09, 0.5);
    }),
    folie = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.36, 1.36, 16, 1, true),
      new THREE.MeshBasicMaterial({ color: barva('#e8f1f5'), transparent: true, opacity: 0.22, depthWrite: false }),
    );
  kruh.position.set(OX, 2.8, OZ);
  folie.position.set(OX, 1.24, OZ);
  G_.add(folie);
  Object.assign(d, { zakladac: zak, kruh });
  d.lisT = 9;
  // --- obrazovka nad linkou (u stropu, stejný obsah jako fronta na displeji)
  const e = document.createElement('canvas');
  e.width = 760;
  e.height = 150;
  d.obr = e;
  d.obrT = new THREE.CanvasTexture(e);
  const ob = new THREE.Mesh(new THREE.PlaneGeometry(3.95, 0.78), new THREE.MeshBasicMaterial({ map: d.obrT }));
  ob.position.set(KOL.st, 3.55, LZ - 0.95);
  G_.add(ob);
  d.ob = ob;
  koMonitor(d, null);
  // --- lidé
  d.lidi = [
    haClovek(G_, 4, 11.5, 10.6, Math.PI / 2, { bez: 1, mikina: '#35409a' }),
    haClovek(G_, 9, 25.4, 10.6, Math.PI / 2, { bez: 1, mikina: '#35409a', kalhoty: '#56779c' }),
    haClovek(G_, 2, 29, 13.4, 0, {
      vesta: '#d6e21a',
      prilba: '#2f6fb0',
      cesta: [
        [28.6, 13.4],
        [28.6, 15.4],
        [24.5, 13.5],
        [8.6, 13.5],
        [24.5, 13.5],
      ],
    }),
  ];
  d.lidi.push(haClovek(G_, 3, 21.4, 15.7, Math.PI / 2, { prilba: '#d8322a', vesta: '#d6e21a' }));
  const prach = haSvetlo(sc, G_, {
    W,
    D,
    H,
    svetliky: [5, 15],
    prach: 70,
    paprsky: 0.07,
    h: 0.72,
    s: 0.55,
    zem: '#8a8f92',
    nebe: '#f1f6fa',
  });
  // --- pohyb
  d.jede = [];
  d.kresli = dt => {
    d.tk = (d.tk || 0) + dt;
    d.lisT += dt;
    const t = d.tk;
    if (!d.hra) {
      // linka jede i bez hráče: jedno kolo za druhým
      d.dalsi = (d.dalsi ?? 0) - dt;
      if (d.dalsi < 0) {
        d.dalsi = 3.4;
        d.jede.push({ d: (Math.random() * 3) | 0, p: (Math.random() * 3) | 0, x: KOL.st, t: 0 });
        d.lisT = 0;
      }
    }
    const a = d.lisT;
    lis.position.y = 2.42 - 0.86 * (a < 0.12 ? a / 0.12 : a < 0.3 ? 1 : Math.max(0, 1 - (a - 0.3) / 0.35));
    // zakladač objíždí uličku a u regálu vždy chvíli stojí
    const zq = t / 9,
      zi = Math.floor(zq),
      zu = Math.min(1, (zq - zi) * 1.5),
      ze = zu * zu * (3 - 2 * zu),
      zm = (i, a, n) => ((i * a) % n) / (n - 1);
    zak.position.set(3.4 + 28 * (zm(zi, 5, 13) * (1 - ze) + zm(zi + 1, 5, 13) * ze), 0, KO_ZAK);
    voz.position.set(zak.position.x, 0.4 + 4.2 * (zm(zi, 4, 6) * (1 - ze) + zm(zi + 1, 4, 6) * ze), KO_ZAK);
    kruh.position.y = 1.75 + 0.75 * Math.cos(t * 0.45);
    kruh.rotation.y = t * 2.2;
    let huste = 0;
    for (let i = d.jede.length; i--;) {
      const q = d.jede[i],
        p = q.x;
      q.t += dt;
      if (q.t < 0.32) continue;
      // u zvonu a vyvažovačky se kolo na chvíli zastaví
      if (q.x < 20.4 && q.x + dt * 2.6 >= 20.4 && (q.h ??= 0.75) > 0) {
        q.h -= dt;
        q.x = 20.39;
        huste = 1;
        if (!q.zn) ((q.zn = 1), zv('pneu', d.hra ? 2 : 1.4, d.ox + 20.4, d.oz + LZ));
        continue;
      }
      q.x += dt * 2.6;
      if (p < 31.9 && q.x >= 31.9) (d.jede.splice(i, 1), d.odjelo?.(q));
    }
    zvon.position.y += ((huste ? KOL.y + 0.36 : 2.3) - zvon.position.y) * Math.min(1, dt * 14);
    // kola na lince leží naplocho
    const nd = [0, 0, 0],
      np = [0, 0, 0],
      dej = (s, n, i, x, y, z, rx = Math.PI / 2, rz = 0) => {
        if (n[i] >= 16) return;
        ciQ.setFromEuler(ciE.set(-rx, 0, rz));
        s[i].setMatrixAt(s[i].n0 + n[i]++, M.compose(V3.set(x, y, z), ciQ, KO_1));
      };
    d.dejD = (i, ...q) => dej(d.disky, nd, i, ...q);
    d.dejP = (i, ...q) => dej(d.pneu, np, i, ...q);
    for (const q of d.jede) {
      const r = q.x > 24.6 && q.x < 26.4 ? t * 14 : 0;
      d.dejD(q.d, q.x, y + 0.1, LZ, Math.PI / 2, r);
      d.dejP(q.p, q.x, y + 0.1, LZ, Math.PI / 2, r);
    }
    d.hra?.kresli(dt);
    d.disky.forEach((s, i) => ((s.count = s.n0 + nd[i]), (s.instanceMatrix.needsUpdate = true)));
    d.pneu.forEach((s, i) => ((s.count = s.n0 + np[i]), (s.instanceMatrix.needsUpdate = true)));
    if (prach && !klid) haPrach(prach, dt, W);
  };
  return d;
}
const KO_1 = new THREE.Vector3(1, 1, 1);
// obrazovka: pořadí kol; první je na řadě
function koMonitor(d, F, o) {
  const c = d.obr.getContext('2d'),
    w = 760,
    h = 150;
  c.fillStyle = '#0e1a22';
  c.fillRect(0, 0, w, h);
  c.textBaseline = 'middle';
  if (!F) {
    c.fillStyle = '#7fe0a0';
    c.textAlign = 'center';
    c.font = '800 46px Overpass, sans-serif';
    c.fillText('LINKA KOL: PROVOZ', w / 2, 56);
    c.fillStyle = '#b9c8d0';
    c.font = '600 30px Overpass, sans-serif';
    c.fillText('pořadí určuje automobilka', w / 2, 108);
  } else {
    c.textAlign = 'center';
    F.forEach((q, i) => {
      const x = i ? 302 + (i - 1) * 126 : 96,
        r = i ? 40 : 58;
      c.fillStyle = i ? '#1b2c37' : '#f4f7f8';
      c.fillRect(i ? x - 54 : 6, i ? 20 : 4, i ? 108 : 226, i ? 112 : 142);
      if (!i) {
        c.strokeStyle = '#ff2f9a';
        c.lineWidth = 7;
        c.strokeRect(9, 7, 220, 136);
      }
      c.fillStyle = i ? '#f4f7f8' : 'rgba(0,0,0,0)';
      c.beginPath();
      c.arc(x - (i ? 0 : 14), 76, r + 5, 0, 7);
      c.fill();
      koIkona(c, x - (i ? 0 : 14), 76, r, q[0], q[1]);
      if (!i) {
        c.font = '800 34px Overpass, sans-serif';
        c.fillStyle = o?.d != null ? '#1f7d43' : '#9aa7ae';
        c.fillText(o?.d != null ? '✓' : '1', 194, 48);
        c.fillStyle = o?.p != null ? '#1f7d43' : '#9aa7ae';
        c.fillText(o?.p != null ? '✓' : '2', 194, 108);
      }
    });
  }
  d.obrT.needsUpdate = true;
  const t = $('tovo');
  if (F) t.getContext('2d').drawImage(d.obr, 0, 0);
}
// ---- hra
haZakazka('kola', {
  hra: m => koHra(m),
  stav: m => (dum?.hra ? `Kola ${dum.hra.ok}, zatím +${Math.max(0, m.vyd)} Kč` : 'Kola v pořadí'),
});
function koHra(m) {
  const h = hra,
    d = dum,
    LZ = KOL.z,
    F = [];
  m.cas = 75;
  m.t = 0;
  let pp = null;
  const nove = () => {
    // stejné kolo dvakrát po sobě jen občas, ať je pořadí zajímavé
    let q;
    do q = [(Math.random() * 3) | 0, (Math.random() * 3) | 0];
    while (pp && pp[0] == q[0] && pp[1] == q[1] && Math.random() < 0.8);
    return (pp = q);
  };
  const o = {
    ok: 0,
    chyb: 0,
    serie: 0,
    maxS: 0,
    start: 3.2,
    d: null,
    p: null,
    stop: 0, // po chybě linka chvíli stojí
    odv: 0, // hotová kola ve vozíku
    otoc: 0,
    lety: [],
    F,
    dej(co, i) {
      if (o.start > 0 || o.stop > 0 || o[co] != null || m.t >= m.cas) return;
      const spr = F[0][co == 'd' ? 0 : 1];
      o.otoc = co == 'd' ? -1 : 1;
      h.ge = { k: 'tlesk', T: 0.42, t: 0.16 };
      if (i !== spr) {
        o.chyb++;
        o.serie = 0;
        o.stop = 1.6;
        m.vyd -= 10;
        o.zle = { co, i, t: 0 };
        zv('bzuk');
        haHlas((co == 'd' ? 'Disk má být ' + KO_D[spr][0] : 'Pneumatika má být ' + KO_P[spr][0]) + '!', 'zle', 1.4);
        return;
      }
      o[co] = i;
      o.lety.push({ co, i, t: 0 });
      zv('klik');
      if (o.d != null && o.p != null) {
        o.ok++;
        o.serie++;
        o.maxS = Math.max(o.maxS, o.serie);
        m.vyd += 14;
        o.hot = 0.24;
        if (o.serie % 5 == 0) {
          m.vyd += 20;
          haHlas('Série ' + o.serie + '! +20 Kč', 'ok', 1);
          zv('cil');
        }
      }
      koMonitor(d, F, o);
      o.tlac();
    },
    klavesa(k) {
      const n = /^(?:Digit|Numpad)([1-6])$/.exec(k)?.[1];
      if (n) return (o.dej(n < 4 ? 'd' : 'p', (n - 1) % 3), true);
      return /^(Arrow\w+|Key[WASDEFG]|Space|Digit\d|Numpad\d)$/.test(k);
    },
    rada() {
      return o.start > 0 ? 'Poskládej kolo v rámečku: vlevo disk, vpravo pneumatika' : '';
    },
    tlac() {
      haTlac(
        KO_D.map((q, i) => ['Digit' + (i + 1), 'Disk ' + q[0], 'obr' + (o.d === i ? ' vyb' : ''), koIko(i, null), i + 1]),
        KO_P.map((q, i) => ['Digit' + (i + 4), 'Pneumatika ' + q[0], 'obr' + (o.p === i ? ' vyb' : ''), koIko(null, i), i + 4]),
      );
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
        return;
      }
      m.t += dt;
      o.otoc *= Math.exp(-dt * 4);
      if (o.stop > 0) o.stop -= dt;
      if (o.zle && (o.zle.t += dt / 0.5) > 1) o.zle = null;
      for (const q of o.lety) q.t = Math.min(1, q.t + dt / 0.22);
      if (o.hot != null && (o.hot -= dt) <= 0) {
        // lis spojí disk s pneumatikou a kolo odjede
        o.hot = null;
        d.lisT = 0;
        d.jede.push({ d: o.d, p: o.p, x: KOL.st, t: 0 });
        zv('hydr', 2, d.ox + KOL.st, d.oz + LZ);
        zv('cihla', 2, d.ox + KOL.st, d.oz + LZ);
        o.lety.length = 0;
        o.d = o.p = null;
        F.shift();
        F.push(nove());
        koMonitor(d, F, o);
        o.tlac();
      }
      if (m.t >= m.cas) o.hotovo();
    },
    hotovo() {
      const hv = o.ok < 8 || o.chyb > o.ok ? 0 : o.ok >= 25 && o.chyb <= 2 ? 3 : o.ok >= 16 && o.chyb <= 5 ? 2 : 1;
      haTlac();
      m.vyd = Math.max(0, m.vyd);
      if (!hv)
        return hotovo(
          m,
          0,
          `Linka stála moc dlouho: ${pocet(o.ok, 'kolo', 'kola', 'kol')}, chyb ${o.chyb}. Pomůže koukat o kolo napřed.`,
        );
      const r = o.ok > (postup.rek.kola || 0);
      if (r) postup.rek.kola = o.ok;
      hotovo(
        m,
        hv,
        `Montáž kol: ${o.ok} kol, chyb ${o.chyb}, nejdelší série ${o.maxS}.${r ? ' Rekord!' : ' Rekord ' + postup.rek.kola + '.'}`,
      );
    },
    kresli(dt) {
      // díly letí ze stojanu na linku, disk pod pneumatiku
      const let_ = (q, zpet) => {
        const s = q.t * q.t * (3 - 2 * q.t),
          e = zpet ? Math.sin(Math.PI * s) * 0.6 : s,
          x0 = KOL.st + (q.co == 'd' ? -2.75 : 2.75) - 0.8 + q.i * 0.8,
          y0 = 0.9 + (q.co == 'd' ? 0.24 : 0.34),
          x = x0 + (KOL.st - x0) * e,
          y = y0 + (KOL.y + (q.co == 'd' ? 0.1 : 0.12) - y0) * e + Math.sin(Math.PI * Math.min(1, e)) * 0.45,
          z = LZ - 1.65 + 1.65 * e;
        (q.co == 'd' ? d.dejD : d.dejP)(q.i, x, y, z, (Math.PI / 2) * e);
      };
      for (const q of o.lety) let_(q);
      if (o.zle) let_(o.zle, 1);
      const x = KOL.st + o.otoc * 0.22;
      h.px = d.ox + x;
      h.pz = d.oz + LZ - 0.98;
      h.pr = -Math.PI / 2 + o.otoc * 0.9;
      if (h.ge && (h.ge.t += dt) > h.ge.T) h.ge = null;
      pan.hyb(0, 0, hlava(0, 0), Math.sin(h.dech * 1.7), h.ge);
      pan.position.set(h.px, d.y, h.pz);
      pan.rotation.set(0, h.pr, 0);
    },
    kamera() {
      d.ob.visible = innerWidth < innerHeight; // na šířku ji zakrývá stejné pořadí na displeji
      haZaber([KOL.st, 3.1, LZ + 4.7], [KOL.st, 1.12, LZ - 1.2], 8.4, 44);
    },
    konec() {
      $('tovo').hidden = true;
      d.ob.visible = true;
      koMonitor(d, null);
    },
  };
  for (let i = 0; i < 5; i++) F.push(nove());
  d.jede.length = 0;
  haHraStart(o);
  $('tovo').hidden = false;
  koMonitor(d, F, o);
  o.tlac();
}
