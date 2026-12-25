// ---------- sklad: regály, vysokozdvižný vozík a rampa; hra Naložit kamion ----------
// Řady A až D stojí podél x, uličky mezi nimi; vpravo je stěna s rampami a za ní návěs. Vybavení je typické, ne podle fotek.
const RE = { W: 47, D: 27, H: 9, X: 41, dok: 16.2, x0: 6, n: 16, krok: 1.4 };
// řady: písmeno, střed regálu z, kam se otevírá (1 = k větším z)
const RE_R = [
    ['A', 1.35, 1],
    ['B', 8.15, -1],
    ['C', 9.45, 1],
    ['D', 16.25, -1],
  ],
  RE_Y = [0.14, 2.12, 4.1],
  reMisto = q => [RE.x0 + (q[1] - 0.5) * RE.krok, RE_Y[q[2]], RE_R[q[0]][1]],
  reJmeno = q => RE_R[q[0]][0] + q[1] + (q[2] ? ' v patře' : ' dole');
HALY.regaly = {
  jmeno: 'Sklad u rampy',
  dv: [196.56, -480.13, 2.821],
  od: 1.2,
  zak: 13,
  vstup: 'vejít do skladu',
  zacit: 'sednout do vozíku',
  vitej: 'Sklad: regály s díly pro automobilku a rampa pro kamiony.',
  vitejDite: ' Růžový kruh začne exkurzi.',
  uvod: 'Kamion stojí u rampy prázdný a řidič vozíku chybí. Dveře jsou v růžovém kruhu.',
  uvodDite: 'Ve skladu dnes ukazují, jak se hledá paleta. Vejdi do růžového kruhu.',
  konecDite: 'Exkurze ve skladu hotová. Paletu C7 bys teď našel každý.',
  postav: rePostav,
  zast: [
    [4.6, 12.4, 'regály', 'Každá paleta má adresu: písmeno řady, číslo místa a patro. C7 je řada C, sedmé místo.'],
    [17, 19, 'zelený chodník', 'Chodí se jen po zelené. Vozík váží přes tři tuny a hned nezastaví.'],
    [32.6, 20.4, 'nabíječka', 'Vozíky jezdí na elektřinu. Baterie zároveň vyvažuje náklad na vidlích.'],
    [38.6, 19.6, 'rampa', 'Podlaha skladu je stejně vysoko jako podlaha návěsu, vozík vjede rovnou dovnitř.'],
  ],
};
UKOLY[13] = {
  get 0() {
    return jsemDite() ? 'Exkurze ve skladu' : 'Naložit kamion';
  },
  get 1() {
    return jsemDite()
      ? 'Projdi si regály a rampu, zjisti, jak se tu hledá paleta.'
      : 'Vozíkem najdi čtyři palety podle čísla a nalož je. Nárazy strhávají peníze.' +
          (postup.rek.sklad ? ' Rekord ' + kc(postup.rek.sklad) + '.' : '');
  },
};
function rePostav() {
  const { W, D, H, X, dok: DZ } = RE,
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
      dvere: [20],
      start: [20, 25.3, Math.PI / 2],
      stan: [30.2, 19.6],
      po: [30.2, 21, Math.PI / 2],
      hluk: 0.52,
    };
  sc.add(G_);
  // --- regály: modré stojny, oranžové nosníky, náklad na paletách
  const L = RE.n * RE.krok,
    x1 = RE.x0 + L,
    plna = [];
  const KART = ['#b98d5d', '#c59a68', '#a97f52', '#cda677'],
    BED = ['#2f5f9a', '#3a7a52', '#8a3a30', '#5a6670'];
  RE_R.forEach(([, z, s], r) => {
    for (let x = RE.x0; x <= x1 + 0.01; x += RE.krok * 2)
      for (const a of [-0.48, 0.48]) {
        k('#2a5a94', x, 2.9, z + a, 0.1, 5.8, 0.09);
        for (let y = 0.4; y < 5.4; y += 1.1) a < 0 && tyc('#2a5a94', [x, y, z - 0.46], [x, y + 1.1, z + 0.46], 0.035);
      }
    for (const y of RE_Y.slice(1)) {
      for (const a of [-0.48, 0.48]) k('#e2701f', RE.x0 + L / 2, y - 0.07, z + a, L, 0.12, 0.05);
      k('#8d979c', RE.x0 + L / 2, y - 0.02, z, L, 0.02, 0.9);
    }
    // chránič rohu a čela
    for (const x of [RE.x0 - 0.22, x1 + 0.22]) k(HA_ZLUT, x, 0.25, z, 0.14, 0.5, 1.15);
    Z(RE.x0 - 0.3, z - 0.55, x1 + 0.3, z + 0.55, 5.8);
    for (let i = 1; i <= RE.n; i++) for (let p = 0; p < 3; p++) plna.push([r, i, p]);
  });
  // náklad jednoho místa: kartony, bedny na díly nebo sudy; místa pro hru se kreslí zvlášť
  const naklad = (S, q, x, y, z) => {
    const n = (q[0] * 7 + q[1] * 5 + q[2] * 3) % 7;
    S.paleta(x, z, 1.2, 0.96, y);
    y += 0.16;
    if (n < 3) {
      const h = 0.95 + (n % 2) * 0.35;
      for (let i = 0; i < 2; i++)
        for (let j = 0; j < 2; j++)
          S.k(KART[(n + i + j * 2) % 4], x - 0.29 + i * 0.58, y + h / 2, z - 0.23 + j * 0.46, 0.565, h, 0.445);
      for (const a of [-0.29, 0.29]) S.k('#e0c79c', x + a, y + h + 0.003, z, 0.07, 0.01, 0.9);
      for (const a of [-0.29, 0.29])
        for (const c of [-0.458, 0.458]) S.k('#f3f1ea', x + a + 0.1, y + h * 0.62, z + c, 0.2, 0.14, 0.006);
      S.k('#8f6a43', x, y + h / 2, z, 1.155, 0.012, 0.915);
    } else if (n < 6) {
      const b = BED[(q[0] + q[1]) % 4];
      for (let r = 0; r < 3; r++)
        for (let i = 0; i < 2; i++) {
          S.k(b, x - 0.29 + i * 0.58, y + 0.17 + r * 0.35, z, 0.56, 0.32, 0.9);
          S.k('#1d2327', x - 0.29 + i * 0.58, y + 0.335 + r * 0.35, z, 0.5, 0.012, 0.84);
          for (const c of [-0.453, 0.453]) S.k('#e9ecec', x - 0.29 + i * 0.58, y + 0.2 + r * 0.35, z + c, 0.18, 0.1, 0.008);
        }
    } else
      for (const a of [-0.29, 0.29])
        for (const c of [-0.23, 0.23]) {
          S.v('#2f6f9e', x + a, y + 0.42, z + c, 0.22, 0.84);
          for (const h of [0.28, 0.56]) S.v('#255a80', x + a, y + h, z + c, 0.228, 0.03);
          S.v('#d9dde0', x + a, y + 0.845, z + c, 0.19, 0.01);
        }
  };
  d.naklad = naklad;
  // místa, odkud se může brát ve hře (dolní dvě patra, ne na krajích), mají vlastní sítě
  d.mista = [];
  const jeHra = q => q[2] < 2 && q[1] > 1 && q[1] < RE.n && (q[1] * 3 + q[0] * 5 + q[2] * 7) % 6 == 0;
  for (const q of plna) {
    const [x, y, z] = reMisto(q);
    if (jeHra(q)) {
      const g = haStavba(),
        m = new THREE.Group();
      naklad(g, q, 0, 0, 0);
      g.hotovo(m);
      m.position.set(x, y, z);
      G_.add(m);
      d.mista.push({ q, m });
    } else if ((q[0] * 11 + q[1] * 7 + q[2] * 5) % 9) naklad(S, q, x, y, z);
  }
  // štítky s čísly: jeden pás na řadu a patro
  RE_R.forEach(([p, z, s]) => {
    for (const y of RE_Y.slice(0, 2)) {
      const m = haObraz(
        G_,
        L,
        0.2,
        RE.x0 + L / 2,
        y ? (y > 1 ? y - 0.07 : 1.86) : 1.86,
        z + s * 0.52,
        s > 0 ? 0 : Math.PI,
        2048,
        18,
        (c, w, h) => {
          c.fillStyle = '#e2701f';
          c.fillRect(0, 0, w, h);
          c.font = '800 17px Overpass, sans-serif';
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          for (let i = 1; i <= RE.n; i++) {
            const x = ((s > 0 ? i - 0.5 : RE.n - i + 0.5) / RE.n) * w;
            c.fillStyle = '#fdfcf3';
            c.fillRect(x - 24, 0, 48, h);
            c.fillStyle = '#13242e';
            c.fillText(p + i, x, h / 2 + 1);
          }
        },
      );
      m.position.y = y > 1 ? 2.05 : 1.78;
      if (y < 1) m.visible = false;
    }
    // velké písmeno na čelech
    for (const e of [0, 1])
      haObraz(G_, 0.86, 0.86, e ? x1 + 0.12 : RE.x0 - 0.12, 4.9, z, e ? Math.PI / 2 : -Math.PI / 2, 128, 128, (c, w) => {
        c.fillStyle = '#1d4f86';
        c.fillRect(0, 0, w, w);
        c.fillStyle = '#fff';
        c.font = '800 104px Overpass, sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(p, w / 2, w / 2 + 8);
      });
  });
  // --- stěna s rampami a návěs za ní
  const doky = [6.2, DZ, 22.4],
    s2 = 1.45;
  doky.forEach((z, i) => {
    // těsnicí límec, výstražné pruhy a semafor
    for (const a of [-1, 1]) {
      k('#1c1f21', X - 0.06, 1.6, z + a * (s2 + 0.12), 0.16, 3.2, 0.3);
      for (let j = 0; j < 8; j++) k(j % 2 ? '#1c1f21' : HA_ZLUT, X - 0.16, 0.14 + j * 0.28, z + a * (s2 + 0.12), 0.05, 0.28, 0.2);
    }
    k('#1c1f21', X - 0.06, 3.32, z, 0.16, 0.36, s2 * 2 + 0.5);
    k('#22272a', X - 0.08, 2.2, z + s2 + 0.62, 0.12, 0.56, 0.24);
    sv(i == 1 ? '#3a1512' : '#ff4030', X - 0.16, 2.34, z + s2 + 0.62, 0.03, 0.15, 0.15);
    sv(i == 1 ? '#3dff7a' : '#123a1e', X - 0.16, 2.08, z + s2 + 0.62, 0.03, 0.15, 0.15);
    if (i != 1) {
      for (let j = 0; j < 6; j++) k(j % 2 ? '#dfe4e5' : '#d3d9db', X + 0.12, 0.27 + j * 0.53, z, 0.08, 0.52, s2 * 2);
      k('#5a7d92', X + 0.07, 1.85, z, 0.03, 0.32, 1.4);
      Z(X - 0.15, z - s2 - 0.3, X + 0.3, z + s2 + 0.3, 3.2);
    }
  });
  Z(X - 0.15, 0, X + 0.3, DZ - s2, H);
  Z(X - 0.15, DZ + s2, X + 0.3, D, H);
  // vyrovnávací můstek a vnitřek návěsu
  k('#7b858a', X + 0.35, 0.015, DZ, 0.9, 0.03, 2.5);
  k('#8a6a45', X + 3.2, 0.012, DZ, 5.4, 0.024, 2.5);
  for (const a of [-1, 1]) {
    k('#dfe3e4', X + 3.2, 1.45, DZ + a * 1.28, 5.4, 2.9, 0.06);
    for (let i = 0; i < 6; i++) k('#b8bfc2', X + 0.9 + i * 0.95, 1.45, DZ + a * 1.24, 0.07, 2.9, 0.04);
    for (const y of [0.6, 1.4]) k('#a98656', X + 3.2, y, DZ + a * 1.23, 5.4, 0.14, 0.03);
  }
  k('#dfe3e4', X + 5.85, 1.45, DZ, 0.08, 2.9, 2.6);
  k('#eef1f1', X + 3.2, 2.92, DZ, 5.4, 0.05, 2.6);
  sv('#fff6dc', X + 2.6, 2.86, DZ, 0.9, 0.03, 0.2);
  Z(X, DZ - s2 - 0.1, W, DZ - 1.22, 3);
  Z(X, DZ + 1.22, W, DZ + s2 + 0.1, 3);
  Z(X + 5.7, DZ - 1.3, W, DZ + 1.3, 3);
  // --- plocha u rampy: nabíječka, balicí stůl, prázdné palety, svodidlo chodníku
  for (let i = 0; i < 2; i++) {
    k('#4c8f6b', 31.8 + i * 1.5, 0.75, 26.5, 0.7, 1.5, 0.5);
    k('#1d2226', 31.8 + i * 1.5, 1.15, 26.24, 0.44, 0.26, 0.02);
    sv('#4dff88', 31.95 + i * 1.5, 0.85, 26.24, 0.07, 0.07, 0.02);
  }
  Z(31.3, 26.1, 33.8, 27, 1.5);
  const stoji = haVozik('#3a7a52');
  stoji.position.set(34.9, 0, 24.6);
  stoji.rotation.y = Math.PI / 2;
  G_.add(stoji);
  Z(34.2, 22.3, 35.6, 25.8, 2.2);
  for (const [x, n] of [
    [37.4, 10],
    [38.8, 6],
  ]) {
    for (let i = 0; i < n; i++) S.paleta(x, 26.1, 1.2, 0.98, i * 0.158);
    Z(x - 0.65, 25.5, x + 0.65, 26.7, n * 0.158);
  }
  k('#9c6b3f', 9, 0.86, 26.1, 3, 0.08, 1);
  for (const x of [7.7, 10.3]) k('#3a4348', x, 0.42, 26.1, 0.08, 0.84, 0.8);
  k('#b98d5d', 8.4, 1.1, 26.1, 0.6, 0.4, 0.45);
  k('#22272a', 9.8, 1.14, 26.2, 0.6, 0.4, 0.05);
  Z(7.4, 25.5, 10.6, 26.7, 1.2);
  // zábradlí mezi chodníkem a jezdnou plochou, s mezerou u stanoviště a u konců
  for (const [a, b] of [
    [7, 16.4],
    [22, 28.4],
  ]) {
    for (let x = a; x <= b + 0.01; x += (b - a) / 4) k(HA_ZLUT, x, 0.55, 22.2, 0.1, 1.1, 0.1);
    for (const y of [0.55, 1.05]) k(HA_ZLUT, (a + b) / 2, y, 22.2, b - a, 0.09, 0.07);
    Z(a, 22.1, b, 22.3, 1.1);
  }
  // zrcadlo, hasicí přístroj, skříňky
  v('#c8231d', 22.4, 1.1, 26.7, 0.09, 0.5);
  for (let i = 0; i < 5; i++) k(i % 2 ? '#7f95a1' : '#8ba1ad', 12.4 + i * 0.52, 0.98, 26.65, 0.5, 1.9, 0.5);
  Z(12.1, 26.3, 14.8, 27, 2);
  haPlast(G_, S, {
    W: X + 0.02,
    D,
    H,
    dvere: d.dvere,
    vrata: doky.map(z => [z, s2 * 2, 3.2]),
    svetliky: [5, 12.8, 21],
    lampy: [4.8, 12.8, 20.4],
    beton: '#a3a7a7',
    stena: '#c9cecf',
    ocel: '#6f7b81',
    car(c, m) {
      const p = (b, x0, z0, x1, z1) => ((c.fillStyle = b), c.fillRect(x0 * m, z0 * m, (x1 - x0) * m, (z1 - z0) * m));
      p('rgba(92,168,110,.5)', 2, 22.5, 36, 24);
      p('rgba(92,168,110,.5)', 19.2, 24, 20.8, 26.8);
      for (const z of [22.45, 24]) p('rgba(245,245,235,.85)', 2, z, 36, z + 0.08);
      for (const z of [2.1, 7.4, 10.2, 15.5]) p('rgba(233,181,28,.9)', 5.4, z, 29, z + 0.1);
      // pruhy k rampě
      p('rgba(233,181,28,.9)', 34, DZ - 1.6, 41, DZ - 1.5);
      p('rgba(233,181,28,.9)', 34, DZ + 1.5, 41, DZ + 1.6);
      c.strokeStyle = 'rgba(233,181,28,.8)';
      c.lineWidth = 0.14 * m;
      for (const z of [6.2, 22.4])
        for (let i = 0; i < 6; i++)
          (c.beginPath(), c.moveTo((38 + i * 0.5) * m, (z + 1.3) * m), c.lineTo((38.5 + i * 0.5) * m, (z - 1.3) * m), c.stroke());
    },
  });
  S.hotovo(G_);
  for (const [i, z] of doky.entries()) haCedule(G_, 'RAMPA ' + (i + 1), X - 0.14, 3.85, z, -Math.PI / 2, 1.9);
  haCedule(G_, 'JEN PO ZELENÉ', 20, 3.2, D - 0.05, Math.PI, 2.6, '#1f7d43');
  // --- vozík hráče
  const w = (d.voz = haVozik());
  G_.add(w);
  d.vz = { x: 32, z: 18.4, r: Math.PI, v: 0 };
  // --- lidé: skladník u stolu, chodec po zelené a vrátný od závory
  d.lidi = [
    haClovek(G_, 5, 9, 25.1, -Math.PI / 2, { prilba: '#f2f2ee', vesta: '#d6e21a' }),
    haClovek(G_, 4, 24, 23.2, 0, {
      vesta: '#f07a12',
      cesta: [
        [24, 23.2],
        [6, 23.2],
        [15, 23.2],
        [29, 23.2],
      ],
    }),
  ];
  const vr = postava(2, '#2c4a7c', '#22262c', '#7d7870', '#dba98a');
  vr.position.set(37.6, 0, 20.6);
  vr.r0 = vr.rotation.y = 2.6;
  vr.cek = 5;
  vr.t = 0;
  vr.bub = bublina();
  vr.bub.position.y = 2.05;
  vr.add(vr.bub);
  G_.add(vr);
  d.lidi.push(vr);
  d.vratny = vr;
  const prach = haSvetlo(sc, G_, {
    W: X,
    D,
    H,
    svetliky: [5, 12.8, 21],
    prach: 90,
    paprsky: 0.08,
    h: 0.68,
    s: 0.55,
    zem: '#83878a',
    nebe: '#eef4f8',
  });
  // světelný rám kolem hledaného místa a šipka u vozíku
  const rm = new THREE.MeshBasicMaterial({ color: barva('#ff2f9a'), transparent: true, opacity: 0.9, depthTest: false, side: 2 }),
    ram = (d.ram = new THREE.Group());
  for (const [x, y, sx, sy] of [
    [-0.68, 0.8, 0.07, 1.7],
    [0.68, 0.8, 0.07, 1.7],
    [0, -0.02, 1.43, 0.07],
    [0, 1.64, 1.43, 0.07],
  ]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sy), rm);
    m.position.set(x, y, 0);
    m.renderOrder = 6;
    ram.add(m);
  }
  const sip = (d.sip = new THREE.Group()),
    sm = new THREE.MeshLambertMaterial({ color: barva('#ff2f9a'), emissive: barva('#a01058') });
  sip.add(new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.55, 4).rotateZ(-Math.PI / 2).translate(0.45, 0, 0), sm));
  sip.add(new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.15, 0.15), sm));
  ram.visible = sip.visible = false;
  G_.add(ram, sip);
  d.vyska = 0.06;
  d.kresli = dt => {
    d.tk = (d.tk || 0) + dt;
    // vozík je jeden: když s ním jezdí jiný hráč, na svém místě nestojí a nepřekáží
    const pryc = !d.hra && hraciL.some(h => h.g?.vozik?.visible);
    w.visible = !pryc;
    pr.voz[0] = pryc ? -9 : 30.9;
    pr.voz[2] = pryc ? -8 : 34.2;
    const q = d.vz,
      p = d.hra && !klid ? akum : 0;
    w.position.set(q.x + Math.cos(q.r) * q.v * p, 0, q.z - Math.sin(q.r) * q.v * p);
    w.rotation.y = q.r;
    w.zdvih(d.vyska);
    vr.bub.visible = (vr.t -= dt) > 0;
    if (prach && !klid) haPrach(prach, dt, X);
    d.hra?.kresli(dt);
  };
  // stojící vozík je překážka pro chodce, při jízdě se vyřadí
  pr.voz = [30.9, 17.7, 34.2, 19.1, 2.1];
  pr.push(pr.voz);
  return d;
}
// vrátný jen tím, co má namluvené
const RE_KRIK = [
  'Hej! Co tu blázníš?!',
  'Blázne, jsi normální?!',
  'Kdo to má po tobě uklízet?!',
  'Okamžitě toho nech!',
  'Já jsem tu ve službě sám!',
  'Řeknu to starostovi!',
];
const reSmi = d => {
  if (d.vratny.t > -1.5) return false;
  if (!vrat) vratInit();
  d.vratny.ge = { k: 'mav', T: 1.6, t: 0 };
  return true;
};
// ---- hra
haZakazka('regaly', {
  hra: m => reHra(m),
  stav: () => dum?.hra?.stav() || 'Naložit kamion',
});
function reHra(m) {
  const h = hra,
    d = dum,
    V = d.vz,
    X = RE.X,
    pr = d.pr;
  m.cas = 270;
  m.t = 0;
  m.vyd = 0;
  for (const q of d.mista) {
    const [x, y, z] = reMisto(q.q);
    d.G_.add(q.m);
    q.m.position.set(x, y, z);
    q.m.rotation.set(0, 0, 0);
  }
  // čtyři palety: první blízko a dole, žádná řada dvakrát hned po sobě
  const vyber = [];
  for (let i = 0; i < 4; i++) {
    const L = d.mista.filter(
        q =>
          !vyber.includes(q) &&
          q.q[0] != vyber[i - 1]?.q[0] &&
          (i ? i < 2 || vyber.some(a => a.q[2]) || q.q[2] == 1 : q.q[2] == 0 && q.q[0] > 1),
      ),
      M = L.length ? L : d.mista.filter(q => !vyber.includes(q));
    vyber.push(M[(Math.random() * M.length) | 0]);
  }
  Object.assign(V, { x: 33.2, z: 18.6, r: Math.PI, v: 0 });
  d.vyska = 0.06;
  pr.splice(pr.indexOf(pr.voz), 1);
  const o = {
    jizda: 1,
    n: 0,
    ma: null, // paleta na vidlích
    an: null, // rozdělaný pohyb vidlí
    naraz: 0,
    skoda: 0,
    vyber,
    // kam se má jet: před regál, nebo před návěs
    cil() {
      if (o.ma) return [X - 2.6, RE.dok, 0];
      const q = vyber[o.n];
      if (!q) return null;
      const [x, , z] = reMisto(q.q),
        s = RE_R[q.q[0]][2];
      return [x, z + s * 2.75, s > 0 ? Math.PI / 2 : -Math.PI / 2];
    },
    stav() {
      const q = vyber[Math.min(3, o.n)];
      return `Paleta ${Math.min(4, o.n + 1)}/4: ${o.ma ? 'do kamionu' : reJmeno(q.q)}`;
    },
    // stojí vozík tak, že vidle paletu vezmou nebo položí?
    dosah() {
      const c = o.cil();
      if (!c || o.an) return false;
      const u = Math.abs(uhel(V.r - c[2]));
      return o.ma
        ? V.x > X - 5.5 && V.x < X - 0.9 && Math.abs(V.z - RE.dok) < 1.1 && u < 0.6
        : Math.abs(V.x - c[0]) < 0.95 && Math.abs(V.z - c[1]) < 1.35 && u < 0.6;
    },
    rada() {
      if (o.an) return '';
      if (o.dosah()) return (o.ma ? 'Nalož' : 'Vezmi') + ' paletu' + (mysl() ? ': E nebo mezerník' : ': Vidle');
      if (o.blizko()) return 'Natoč se vidlemi čelem k paletě';
      return m.t < 9 ? 'Jeď za šipkou k místu ' + reJmeno(vyber[o.n].q) + ' v růžovém rámu' : '';
    },
    blizko() {
      const c = o.cil();
      return c && k2(V.x, V.z, c[0], c[1]) < 2.2;
    },
    vidle() {
      if (o.an) return;
      if (!o.dosah()) {
        zv('klik');
        return haHlas(
          o.blizko() ? 'Srovnej vozík čelem' : o.ma ? 'Paletu vyklop v kamionu' : 'Hledáš ' + reJmeno(vyber[o.n].q),
          'info',
          1,
        );
      }
      const q = vyber[o.n],
        c = o.cil();
      V.v = 0;
      zv('hydr', 2, d.ox + V.x, d.oz + V.z);
      if (o.ma) {
        // místa v návěsu: vzadu dvě, vpředu dvě
        const x = X + 4.9 - (o.n >> 1) * 1.5,
          z = RE.dok + (o.n % 2 ? 0.58 : -0.58);
        o.an = { t: 0, T: 2.9, z0: [V.x, V.z, V.r], k: [x - 1.66, z, 0], y: 0.06, p: 0, q, m: [x, 0.03, z] };
      } else {
        const [x, y, z] = reMisto(q.q),
          s = RE_R[q.q[0]][2];
        o.an = {
          t: 0,
          T: q.q[2] ? 3 : 2.3,
          z0: [V.x, V.z, V.r],
          k: [x, z + s * 1.64, c[2]],
          y: Math.max(0.04, y - 0.06),
          p: 1,
          q,
        };
      }
    },
    klavesa(k) {
      if (/^(Key[EF]|Space|Enter)$/.test(k)) return (o.vidle(), true);
      return /^(KeyG|KeyV|KeyC|KeyL|KeyN|Digit\d)$/.test(k);
    },
    // půdorys vozíku: rohy těla a konec vidlí, s nákladem i jeho rohy
    narazi(x, z, r) {
      const c = Math.cos(r),
        n = -Math.sin(r),
        T = [
          [-1.05, 0.45],
          [-1.05, -0.45],
          [0, 0.55],
          [0, -0.55],
          [0.95, 0.5],
          [0.95, -0.5],
          [2.05, 0.3],
          [2.05, -0.3],
        ];
      if (o.ma) T.push([2.15, 0.55], [2.15, -0.55], [1.3, 0.58], [1.3, -0.58]);
      for (const [a, b] of T) {
        const e = x + a * c - b * n,
          f = z + a * n + b * c;
        if (e < 0.25 || f < 0.25 || f > d.D - 0.25) return 1;
        for (const q of pr) if (e > q[0] && e < q[2] && f > q[1] && f < q[3]) return 1;
        for (const p of d.lidi) if (k2(e, f, p.position.x, p.position.z) < 0.55) return 2;
      }
      return 0;
    },
    krok(dt) {
      m.t += dt;
      o.naraz -= dt;
      if (o.an) o.animuj(dt);
      else {
        // zadní kola zatáčejí: vozík se otočí skoro na místě
        const g = plyn(),
          b = brzda(),
          s = clamp(vlevo(), -1, 1),
          max = o.ma ? 3.6 : 4.6;
        if (g > 0.05) V.v += (V.v < 0 ? 9 : 3.4) * g * dt;
        else if (b > 0.05) V.v -= (V.v > 0 ? 9 : 2.8) * b * dt;
        else V.v -= Math.sign(V.v) * Math.min(Math.abs(V.v), 3.2 * dt);
        V.v = clamp(V.v, -2.6, max * Math.max(0.35, g || 1));
        o.s = (o.s || 0) + (s - (o.s || 0)) * Math.min(1, dt * 7);
        const w = o.s * Math.sign(V.v || 1) * Math.min(1.25, Math.abs(V.v) * 0.95) * (V.v < -0.05 ? 1 : 1),
          r = V.r + w * dt,
          x = V.x + Math.cos(V.r) * V.v * dt,
          z = V.z - Math.sin(V.r) * V.v * dt;
        if (!o.narazi(x, z, r)) Object.assign(V, { x, z, r });
        else {
          const kdo = o.narazi(x, z, r),
            f = Math.abs(V.v);
          // čelem do regálu se dá sklouznout podél, zbytek pohybu se odrazí
          if (!o.narazi(x, V.z, V.r)) V.x = x;
          else if (!o.narazi(V.x, z, V.r)) V.z = z;
          else if (!o.narazi(V.x, V.z, r)) V.r = r;
          V.v *= f > 1.1 ? -0.3 : 0;
          if (f > 1.1 && o.naraz <= 0) {
            const c = kdo == 2 ? 50 : f > 3 ? 30 : 15;
            o.naraz = 1.2;
            o.skoda += c;
            o.nar = (o.nar || 0) + 1;
            h.tres = klid ? 0 : 0.25;
            zv(f > 3 ? 'strepy' : 'cihla', 4);
            haHlas((kdo == 2 ? 'Pozor na lidi!' : 'Náraz!') + ' ' + c + ' Kč dolů', 'zle', 1.1);
            if ((f > 2.2 || kdo == 2) && reSmi(d)) krikni(RE_KRIK[o.nar % RE_KRIK.length], 2.6, d.vratny);
          }
        }
        if (V.v < -0.3 && (o.pip = (o.pip || 0) - dt) < 0) {
          o.pip = 0.75;
          zv('pip', 2, d.ox + V.x, d.oz + V.z);
        }
      }
      h.px = d.ox + V.x;
      h.pz = d.oz + V.z;
      h.pr = V.r;
      if (dum?.hra === o && m.t >= m.cas) o.hotovo(0);
    },
    animuj(dt) {
      const a = o.an,
        f = (x, y) => hla(clamp((a.t - x) / (y - x), 0, 1));
      a.t += dt / a.T;
      // dojet před místo, zvednout vidle, zajet, (po)ložit, vycouvat
      const [x0, z0, r0] = a.z0,
        [x1, z1, r1] = a.k,
        [c, n] = vpred(r1),
        bx = x1 - c * (a.p ? 1.15 : 0),
        bz = z1 - n * (a.p ? 1.15 : 0),
        A = f(0, 0.28),
        B = a.p ? f(0.42, 0.62) - f(0.76, 1) : f(0.28, 0.55);
      let x = x0 + (bx - x0) * A,
        z = z0 + (bz - z0) * A;
      if (a.p) {
        x += c * 1.15 * B;
        z += n * 1.15 * B;
        d.vyska = 0.06 + (a.y - 0.06) * (f(0.12, 0.42) - f(0.84, 1)) + 0.12 * f(0.62, 0.74);
      } else {
        // z návěsu ven až před rampu
        const v = f(0.66, 1);
        x += (X - 3.2 - x1) * v;
        z += (RE.dok - z1) * v;
        d.vyska = 0.18 - 0.14 * f(0.52, 0.64);
      }
      V.x = x;
      V.z = z;
      V.r = r0 + uhel(r1 - r0) * A;
      if (a.p && !o.ma && a.t > 0.63) {
        o.ma = a.q;
        d.voz.vid.add(a.q.m);
        a.q.m.position.set(1.62, 0.11, 0);
        a.q.m.rotation.y = Math.PI / 2;
        zv('cihla');
      }
      if (!a.p && o.ma && a.t > 0.62) {
        d.G_.add(o.ma.m);
        o.ma.m.position.set(...a.m);
        o.ma.m.rotation.y = Math.PI / 2;
        o.ma = null;
        o.n++;
        m.vyd += 90;
        zv('cihla');
        haHlas(o.n < 4 ? 'Naloženo ' + o.n + '/4! +90 Kč' : 'Kamion je plný!', 'ok', 1.3);
        zv('cil');
      }
      if (a.t < 1) return;
      o.an = null;
      d.vyska = o.ma ? 0.18 : 0.06;
      V.v = 0;
      if (o.n == 4) o.hotovo(1);
    },
    hotovo(ok) {
      haTlac();
      const zb = Math.max(0, Math.round((m.cas - m.t) / 5) * 5);
      m.vyd = Math.max(0, m.vyd + (ok ? zb : 0) - o.skoda);
      if (!ok && !o.n) return hotovo(m, 0, 'Kamion odjel prázdný. Růžový rám ukazuje, která paleta je na řadě.');
      const hv = !ok ? 1 : o.skoda == 0 && m.t < 200 ? 3 : o.skoda <= 60 ? 2 : 1,
        r = m.vyd > (postup.rek.sklad || 0);
      if (r) postup.rek.sklad = m.vyd;
      if (ok && o.skoda && reSmi(d)) krikni(KONCI[0], 2.6, d.vratny);
      hotovo(
        m,
        hv,
        (ok ? `Kamion naložený za ${mmss(m.t)}.` : `Čas vypršel, naloženo ${o.n}/4.`) +
          (o.skoda ? ` Nárazy stály ${kc(o.skoda)}.` : ' Bez jediného nárazu.') +
          (r ? ' Rekord!' : ''),
      );
    },
    kresli(dt) {
      const q = vyber[o.n],
        c = o.cil(),
        hr = d.vratny;
      d.ram.visible = !!q && !o.ma && !(o.an && o.an.t > 0.4);
      if (d.ram.visible) {
        const [x, y, z] = reMisto(q.q),
          s = RE_R[q.q[0]][2];
        d.ram.position.set(x, y, z + s * 0.56);
        d.ram.children[0].material.opacity = 0.65 + 0.3 * Math.sin(d.tk * 5);
      }
      d.sip.visible = !!c && !o.an && !o.dosah();
      if (d.sip.visible) {
        // šipka vede uličkou: když je regál v cestě, míří nejdřív na jeho konec
        let [x, z] = c;
        const ul = z => (z < 7.6 ? 0 : z < 15.7 ? 1 : 2);
        if (ul(V.z) != ul(z) && V.x < 31) [x, z] = [31.6, V.z];
        else if (ul(V.z) != ul(z)) x = 31.8;
        d.sip.position.set(V.x, 2.75, V.z);
        d.sip.rotation.y = Math.atan2(-(z - V.z), x - V.x);
      }
      // hráč sedí ve vozíku
      const w = d.voz;
      pan.hyb(0, -1, hlava(0, clamp((o.s || 0) * 0.5, -0.7, 0.7)), Math.sin(h.dech * 1.6));
      pan.position.set(d.ox + w.position.x - Math.cos(V.r) * 0.28, d.y + 0.5, d.oz + w.position.z + Math.sin(V.r) * 0.28);
      pan.rotation.set(0, V.r, 0);
      const p = [['KeyE', 'Vidle', o.dosah() ? 'ok' : 'cekej', '', 'E']];
      haTlac([], p);
    },
    kamera(dt, Xk, Zk) {
      const w = d.voz.position;
      // za vozíkem, plynule dotáčí; při práci s paletou se kouká výš
      h.cr += uhel(V.r - h.cr) * Math.min(1, dt * 3.2);
      h.cp += ((o.an?.p && o.an.y > 1 ? 0.02 : 0.2) - h.cp) * Math.min(1, dt * 3);
      haKamZa(dt, d.ox + w.x, d.oz + w.z, h.cr + h.co, 5.2, 2.05, 2.6);
      if (h.tres > 0) {
        h.tres = Math.max(0, h.tres - dt);
        cam.position.y += Math.sin(d.tk * 70) * h.tres * 0.12;
      }
    },
    konec() {
      d.ram.visible = d.sip.visible = false;
      if (o.ma) d.G_.add(o.ma.m);
      for (const q of vyber) {
        q.m.position.set(...reMisto(q.q));
        q.m.rotation.y = 0;
        d.G_.add(q.m);
      }
      Object.assign(V, { x: 32, z: 18.4, r: Math.PI, v: 0 });
      d.vyska = 0.06;
      if (!pr.includes(pr.voz)) pr.push(pr.voz);
      pan.rotation.set(0, 0, 0);
    },
  };
  h.co = 0;
  h.cp = 0.2;
  h.cd = 5;
  h.cr = V.r;
  haHraStart(o);
  h.cr = V.r;
  haHlas('Najdi paletu ' + reJmeno(vyber[0].q), 'info', 2.4);
}
