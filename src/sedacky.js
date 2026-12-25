// ---------- výroba sedaček: zelený pás s pěnovými díly a potahy, závěsný dopravník, zkušební stanice ----------
// Podle fotek od obyvatele (jen předloha pro oči). Lidé, čísla dílů i nápisy jsou vymyšlené, znak firmy tu není.
const SE = { W: 42, D: 24, H: 8.6, z: 9.4, y: 0.86 };
HALY.sedacky = {
  jmeno: 'Výroba sedaček',
  dv: [762.2, -451.7, 0],
  od: 1.2,
  vstup: 'vejít do výroby sedaček',
  vitej: 'Výroba sedaček: pěna, potah, topení a hotová sedačka jede k autům.',
  vitejDite: ' Rozhlédni se, u strojů se dozvíš, co dělají.',
  postav: sePostav,
  zast: [
    [28.5, 11.2, 'pěnové díly', 'Bílá pěna je tvar sedačky. Dva otvory nahoře jsou na tyčky opěrky hlavy.'],
    [12, 11.2, 'potahy', 'Potah je sešitý z desítek kousků. Na pěnu se natahuje naruby, jako ponožka.'],
    [7.2, 5.4, 'závěsný dopravník', 'Potahy visí na háčcích u stropu a přijedou přesně k tomu, kdo je potřebuje.'],
    [36.4, 15.6, 'zkušební stanice', 'Každá sedačka se tu zapojí do počítače: topení, airbag, čidlo pásu.'],
    [20.4, 5.6, 'rozvaděče', 'Odtud se řídí pás. Červené tlačítko zastaví celou linku.'],
  ],
};
// opěradlo sedačky: zaoblený obrys s vytaženými boky, stojí na zemi, tloušťka v ose z
const seTvar = (() => {
  let g;
  return () => {
    if (g) return g;
    const s = new THREE.Shape();
    s.moveTo(-0.2, 0);
    s.lineTo(0.2, 0);
    s.bezierCurveTo(0.27, 0.02, 0.26, 0.2, 0.25, 0.42);
    s.bezierCurveTo(0.24, 0.6, 0.2, 0.7, 0.12, 0.71);
    s.lineTo(-0.12, 0.71);
    s.bezierCurveTo(-0.2, 0.7, -0.24, 0.6, -0.25, 0.42);
    s.bezierCurveTo(-0.26, 0.2, -0.27, 0.02, -0.2, 0);
    g = new THREE.ExtrudeGeometry(s, {
      depth: 0.07,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.035,
      bevelSegments: 3,
      curveSegments: 5,
    });
    g.translate(0, 0, -0.035);
    if (g.index) g = g.toNonIndexed();
    g.computeVertexNormals();
    return g;
  };
})();
// hotová sedačka: sedák, opěradlo, opěrka hlavy; čelem do +x
function seSedacka(S, x, y, z, r = 0, b = '#24272a', s = '#2f3338') {
  const [c, n] = [Math.cos(r), Math.sin(r)],
    k = (g, q, a, h, e, sx, sy, sz, rz = 0) =>
      S.d('h', g, q, x + a * c + e * n, y + h, z - a * n + e * c, sx, sy, sz, [0, r, rz]);
  k('k', '#7d868a', 0, 0.06, 0.2, 0.5, 0.05, 0.05);
  k('k', '#7d868a', 0, 0.06, -0.2, 0.5, 0.05, 0.05);
  k('k', '#1a1c1e', 0, 0.14, 0, 0.46, 0.12, 0.44);
  k('k', b, 0.02, 0.27, 0, 0.52, 0.16, 0.36, 0.06);
  for (const e of [-0.22, 0.22]) k('k', s, 0.02, 0.3, e, 0.5, 0.2, 0.1, 0.06);
  k('k', b, -0.27, 0.66, 0, 0.13, 0.66, 0.34, 0.16);
  for (const e of [-0.2, 0.2]) k('k', s, -0.25, 0.62, e, 0.17, 0.58, 0.1, 0.16);
  k('k', b, -0.345, 1.12, 0, 0.1, 0.17, 0.27, 0.1);
}
function sePostav() {
  const { W, D, H, z: LZ, y } = SE,
    sc = new THREE.Scene(),
    G_ = new THREE.Group(),
    S = haStavba(),
    { k, v, vx, vz, sv, tyc } = S,
    pr = [],
    Z = (x0, z0, x1, z1, h) => pr.push([x0, z0, x1, z1, h]),
    d = { sc, G_, W, D, H, pr, dvere: [21], start: [21, 22.3, Math.PI / 2], hluk: 0.55 },
    BI = '#eceeed',
    SD = '#aab2b5',
    CE = '#1e2124',
    ZE = '#1f6b3c';
  sc.add(G_);
  // ---- hlavní pás: zelený, s hliníkovým rámem a bílou hranou
  k(ZE, 21, y - 0.03, LZ, 34, 0.06, 1.15);
  for (const e of [-0.66, 0.66]) {
    k('#8d979b', 21, y - 0.12, LZ + e, 34, 0.24, 0.12);
    k('#f3f5f4', 21, y + 0.015, LZ + e, 34, 0.03, 0.1);
    k('#59646a', 21, 0.45, LZ + e * 0.9, 34, 0.1, 0.06);
  }
  for (let x = 5; x < 38; x += 3) for (const e of [-0.6, 0.6]) {
      k('#707b80', x, 0.42, LZ + e, 0.1, 0.84, 0.1);
      k('#59646a', x, 0.02, LZ + e, 0.24, 0.04, 0.24);
    } // prettier-ignore
  // konec pásu s buben a motorem
  vz(ZE, 38, y - 0.13, LZ, 0.13, 1.15);
  k('#c9ced0', 38.05, y - 0.1, LZ + 0.68, 0.36, 0.34, 0.08);
  k('#565f64', 38, 0.42, LZ + 0.95, 0.34, 0.62, 0.34);
  for (let i = 0; i < 5; i++) k('#747e83', 38, 0.2 + i * 0.12, LZ + 0.95, 0.42, 0.03, 0.42);
  Z(3.6, LZ - 0.75, 38.4, LZ + 0.75, 1.3);
  // kryty, pod kterými díly přijíždějí a mizí
  for (const [x, w] of [[4.4, 1.9], [20.6, 2.6], [36.6, 1.9]]) {
    k(SD, x, 1.35, LZ, w, 1, 1.5);
    k('#8d979b', x, 1.9, LZ, w + 0.1, 0.1, 1.6);
    for (const e of [-1, 1]) k('#15181a', x + e * (w / 2 + 0.01), 1.2, LZ, 0.02, 0.66, 1.1);
    k('#c8231d', x, 1.62, LZ + 0.77, 0.14, 0.14, 0.05);
    k(HA_ZLUT, x, 1.62, LZ + 0.755, 0.26, 0.26, 0.02);
  } // prettier-ignore
  // jedoucí díly: pěna a na druhé půlce potahy
  const pena = haStavba(),
    potah = haStavba(),
    T = seTvar();
  for (let i = 0; i < 16; i++) {
    const x = 21.4 + i * 0.95,
      q = ((i % 3) - 1) * 0.07;
    pena.d('h', T, i % 5 ? '#f1f0ea' : '#e4e2d8', x + 0.3, y + 0.13, LZ + 0.02, 1.15, 1.15, 1.7, [
      -Math.PI / 2,
      0,
      Math.PI / 2 + q,
    ]);
    for (const e of [-0.09, 0.09]) pena.v('#4a4c4c', x - 0.42, y + 0.215, LZ + e, 0.03, 0.02);
    if (i % 3 == 0) pena.d('h', 'k', '#1f2224', x, y + 0.25, LZ + 0.1, 0.34, 0.02, 0.02, [0, 0.7, 0]);
  }
  for (let i = 0; i < 16; i++) {
    const x = 5 + i * 0.95,
      a = ((i * 5) % 4) * 0.12 - 0.18;
    potah.d('h', T, ['#d9dcda', '#c6cbca', '#e3e4e0'][i % 3], x + 0.2, y + 0.06 + (i % 2) * 0.05, LZ - 0.05, 1.3, 1.2, 0.8, [
      -Math.PI / 2 + 0.06,
      0,
      Math.PI / 2 + a,
    ]);
    potah.d('h', 'k', '#3a3e41', x - 0.1, y + 0.16, LZ + 0.22, 0.42, 0.02, 0.3, [0.1, a, 0.05]);
    potah.d('h', 'k', '#25282b', x + 0.16, y + 0.17, LZ - 0.1, 0.03, 0.03, 0.9, [0, a, 0]);
  }
  const jede = [pena, potah].map(s => {
    const g = new THREE.Group();
    s.hotovo(g);
    G_.add(g);
    return g;
  });
  // ---- bílé sloupy se vzpěrami, nad pásem řada zářivek a kabelový žlab
  for (let x = 6; x < 38; x += 5) {
    k(BI, x, 1.75, LZ - 1.15, 0.2, 3.5, 0.2);
    k('#59646a', x, 0.03, LZ - 1.15, 0.5, 0.06, 0.4);
    for (const e of [-1, 1]) tyc(BI, [x, 2.75, LZ - 1.15], [x + e * 0.75, 3.45, LZ - 1.15], 0.1);
    k(BI, x, 3.5, LZ - 0.6, 0.14, 0.14, 1.5);
    pr.push([x - 0.12, LZ - 1.27, x + 0.12, LZ - 1.03, 3]);
  }
  k(BI, 21, 3.55, LZ - 1.15, 34, 0.14, 0.14);
  k('#2c3f7a', 21, 3.62, LZ + 0.1, 34, 0.12, 0.2);
  for (let i = 0; i < 12; i++) {
    sv('#ffffff', 5.4 + i * 2.84, 3.5, LZ + 0.1, 2.7, 0.07, 0.16);
    k('#dfe3e3', 5.4 + i * 2.84, 3.56, LZ + 0.1, 2.74, 0.05, 0.3);
    if (i % 2 == 0) sv('#fbfdff', 6 + i * 2.84, 3.3, LZ - 3.4, 2.6, 0.06, 0.14);
  }
  for (const e of [-0.22, 0.22]) k('#7b858a', 21, 4.5, LZ - 0.5 + e, 34, 0.04, 0.04);
  for (let x = 4.4; x < 38; x += 0.42) k('#7b858a', x, 4.48, LZ - 0.5, 0.03, 0.03, 0.44);
  for (let i = 0; i < 4; i++) k(['#1c1e20', '#2a2d30', '#b8bcb9', '#1c1e20'][i], 21, 4.52, LZ - 0.62 + i * 0.07, 34, 0.05, 0.05);
  // ---- rozvaděče s knoflíky za pásem
  for (const x of [15.4, 17.2, 19, 24.6]) {
    k('#d5d8d5', x, 1.05, 4.6, 1.5, 2.1, 0.6);
    k('#b9bdba', x, 0.06, 4.6, 1.52, 0.12, 0.62);
    k('#eceeea', x, 1.72, 4.91, 0.5, 0.18, 0.01);
    for (let i = 0; i < 8; i++)
      v_(['#2f9a52', '#e8eae7', '#1f2224', '#c8231d'][i % 4], x - 0.45 + (i % 4) * 0.3, 1.45 - (i >> 2) * 0.17);
    k(HA_ZLUT, x + 0.55, 1.12, 4.905, 0.2, 0.2, 0.01);
    v_('#c8231d', x + 0.55, 1.12, 0.07);
    k(HA_ZLUT, x - 0.4, 0.95, 4.905, 0.16, 0.14, 0.01);
    tyc('#26292c', [x, 2.1, 4.6], [x + 0.3, 3.4, 4.9], 0.05);
  }
  function v_(b, x, y, r = 0.045) {
    vz(b, x, y, 4.92, r, 0.04);
  }
  Z(14.6, 4.2, 20, 5, 2.2);
  Z(23.8, 4.2, 25.4, 5, 2.2);
  // ---- závěsný dopravník s potahy a cedulkami dílů
  for (const z of [2.2, 3.6]) {
    k(BI, 7.4, 3.3, z, 12.6, 0.16, 0.12);
    for (let i = 0; i < 26; i++) {
      const x = 1.8 + i * 0.45;
      if (i % 9 == 8) continue;
      S.d(
        'h',
        T,
        z < 3 ? ['#7f8f99', '#8d9ca5', '#73838d'][i % 3] : ['#dfe5e6', '#d2d9da'][i % 2],
        x,
        3.12,
        z,
        1.05,
        1.25,
        z < 3 ? 0.5 : 1.3,
        [Math.PI, Math.PI / 2 - 0.12 * (i % 3), 0],
      );
      k('#9aa3a7', x, 3.18, z, 0.02, 0.2, 0.02);
    }
  }
  for (const x of [1.2, 7.4, 13.6]) for (const z of [1.6, 4.2]) {
      k(BI, x, 2.3, z, 0.18, 4.6, 0.18);
      pr.push([x - 0.12, z - 0.12, x + 0.12, z + 0.12, 3]);
    } // prettier-ignore
  for (const x of [1.2, 7.4, 13.6]) k(BI, x, 4.55, 2.9, 0.16, 0.16, 2.8);
  ['S 104 L', 'S 104 P', 'S 118 L', 'S 118 P'].forEach((t, i) =>
    haObraz(G_, 0.86, 0.6, 2.8 + i * 3, 3.75, 3.7, 0, 172, 120, (c, w, h) => {
      c.fillStyle = '#f4f6f6';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#c8231d';
      c.fillRect(0, 0, w, 14);
      c.fillStyle = '#16191b';
      c.font = '800 38px sans-serif';
      c.textAlign = 'center';
      c.fillText(t, w / 2, 58);
      c.fillStyle = '#c8231d';
      c.beginPath();
      for (const [a, b] of [[78, 66], [94, 66], [94, 86], [108, 86], [86, 110], [64, 86], [78, 86]]) c.lineTo(a, b); // prettier-ignore
      c.fill();
    }),
  );
  // ---- ochoz se žlutým pletivem a kartony, zelený šikmý dopravník z něj
  k('#59646a', 33.6, 3.5, 2.1, 15.6, 0.24, 3.6);
  k('#a97c4a', 33.6, 3.64, 2.1, 15.4, 0.04, 3.4);
  for (const x of [26.2, 31, 36, 41]) for (const z of [0.6, 3.7]) {
      k(BI, x, 1.7, z, 0.2, 3.4, 0.2);
      pr.push([x - 0.12, z - 0.12, x + 0.12, z + 0.12, 3]);
    } // prettier-ignore
  for (let i = 0; i <= 8; i++) k(HA_ZLUT, 25.9 + i * 1.92, 4.25, 3.85, 0.07, 1.2, 0.07);
  for (const h of [3.75, 4.85]) k(HA_ZLUT, 33.6, h, 3.85, 15.5, 0.07, 0.07);
  for (let i = 0; i < 60; i++) k('#c9a11c', 25.95 + i * 0.26, 4.3, 3.85, 0.015, 1.1, 0.015);
  for (let j = 0; j < 4; j++) k('#c9a11c', 33.6, 3.95 + j * 0.2, 3.85, 15.4, 0.015, 0.015);
  for (let i = 0; i < 22; i++) {
    const x = 26.6 + (i % 11) * 1.32,
      h = i > 10 ? 0.55 : 0.75;
    k(['#b07a48', '#bd8753', '#a56f3f'][i % 3], x, 3.66 + (i > 10 ? 0.77 : 0) + h / 2, 2.6, 1.1, h, 0.9);
    k('#eef0ee', x + 0.2, 3.66 + (i > 10 ? 0.77 : 0) + h * 0.6, 3.06, 0.26, 0.16, 0.01);
  }
  {
    const a = Math.atan2(2.6, 5);
    S.d('h', 'k', ZE, 28.4, 2.3, 6, 5.8, 0.08, 0.9, [0, 0, a]);
    for (const e of [-0.52, 0.52]) S.d('h', 'k', SD, 28.4, 2.32, 6 + e, 5.8, 0.24, 0.08, [0, 0, a]);
    for (let i = 0; i < 8; i++) S.d('h', 'k', '#2f8a52', 26.3 + i * 0.6, 1.32 + i * 0.312, 6, 0.04, 0.12, 0.88, [0, 0, a]);
    k('#59646a', 26.4, 0.6, 6, 0.1, 1.2, 0.9);
    k('#59646a', 30.4, 1.6, 6, 0.1, 3.2, 0.9);
    Z(25.8, 5.4, 31, 6.6, 3);
  }
  // ---- montážní stanice: hliníkový rám, žlutý sloupek se světly, monitory, modré spirálové hadice
  const stan = (x, z) => {
    for (const e of [-0.9, 0.9]) for (const f of [-0.6, 0.6]) k(SD, x + e, 1.25, z + f, 0.09, 2.5, 0.09);
    for (const f of [-0.6, 0.6]) k(SD, x, 2.5, z + f, 1.9, 0.1, 0.09);
    for (const h of [0.75, 1.75]) k(SD, x, h, z - 0.6, 1.8, 0.08, 0.08);
    k('#e9ebe9', x, 0.45, z - 0.6, 1.72, 0.5, 0.03);
    k('#3f6486', x, 2.1, z - 0.62, 1.7, 0.62, 0.03);
    k('#c7cdcc', x - 0.25, 2.15, z - 0.56, 0.44, 0.34, 0.12);
    for (const e of [0.2, 0.32, 0.44]) k('#1d2022', x + e, 2.1, z - 0.55, 0.05, 0.4, 0.05);
    k(HA_ZLUT, x + 1, 1.2, z + 0.62, 0.1, 2.4, 0.1);
    k('#22272a', x + 0.55, 1.5, z - 0.5, 0.66, 0.48, 0.05, [0.1, 0, 0]);
    sv('#5fd0dc', x + 0.55, 1.5, z - 0.468, 0.6, 0.4, 0.01, [0.1, 0, 0]);
    for (let i = 0; i < 3; i++)
      sv(['#eaffff', '#ffe27a', '#ffffff'][i], x + 0.4 + i * 0.14, 1.52 - i * 0.05, z - 0.458, 0.1, 0.07, 0.01, [0.1, 0, 0]);
    k('#6f7a7f', x, 0.7, z, 1.3, 0.08, 0.7);
    k('#59646a', x, 0.35, z, 0.16, 0.7, 0.16);
    seSedacka(S, x, 0.72, z, -Math.PI / 2);
    // spirála: krátké úseky po šroubovici
    let p = null;
    for (let i = 0; i <= 90; i++) {
      const a = i * 0.7,
        r = 0.07 + 0.03 * Math.sin(i * 0.12),
        q = [x - 0.75 + Math.cos(a) * r, 2.5 - i * 0.017, z + 0.62 + Math.sin(a) * r];
      if (p) tyc('#2d86c9', p, q, 0.018);
      p = q;
    }
    k('#1f2326', x - 0.72, 0.92, z + 0.62, 0.07, 0.26, 0.05, [0, 0, 0.3]);
    Z(x - 1, z - 0.7, x + 1.1, z + 0.7, 2.6);
  };
  stan(33.6, 14.4);
  stan(38, 14.4);
  stan(10, 6);
  // ---- černé skládací bedny podél uličky, v některých potahy
  for (let i = 0; i < 9; i++) {
    const x = 4 + i * 1.9 + (i > 4 ? 4.6 : 0),
      n = [1, 2, 2, 1, 2, 2, 1, 2, 1][i];
    if (x > 30) break;
    for (let j = 0; j < n; j++) {
      const h = 0.95 * j;
      k(CE, x, h + 0.52, 15.4, 1.6, 0.86, 1.15);
      k('#2f3438', x, h + 0.95, 15.4, 1.66, 0.06, 1.2);
      k('#0f1112', x, h + 0.985, 15.4, 1.44, 0.01, 0.98);
      for (const e of [-0.6, 0, 0.6]) k('#0f1112', x + e, h + 0.05, 15.4, 0.2, 0.1, 1.1);
      for (const e of [-0.42, 0.42]) k('#33393d', x + e, h + 0.52, 15.985, 0.7, 0.7, 0.02);
      k('#e9ecea', x + 0.4, h + 0.66, 16, 0.3, 0.22, 0.01);
    }
    if (n < 2)
      for (let j = 0; j < 3; j++)
        S.d('h', T, ['#e6e7e3', '#c3c9ca', '#d8dbd8'][j], x - 0.5 + j * 0.4, 0.78, 15.3, 1, 0.75, 1.2, [0.1, 1.3, 0.1 * j]);
    Z(x - 0.85, 14.8, x + 0.85, 16, n);
  }
  // ---- stojan s potahy na kolečkách a hotové sedačky v přepravním rámu
  for (const x of [35, 38.6]) {
    for (const e of [-1.4, 1.4]) k(BI, x + e, 1.2, 20.4, 0.06, 2.4, 0.06);
    for (const h of [1.2, 2.38]) k(BI, x, h, 20.4, 2.9, 0.06, 0.06);
    for (let i = 0; i < 14; i++) for (const h of [1.18, 2.34]) S.d('h', T, ['#c9cbc4', '#6b6f70', '#dedfd9'][(i + (h > 2)) % 3], x - 1.3 + i * 0.2, h, 20.4, 0.9, 1.15, 0.6, [Math.PI, Math.PI / 2, 0]);
    k('#59646a', x, 0.1, 20.4, 2.9, 0.06, 0.7);
    Z(x - 1.5, 20, x + 1.5, 20.8, 2.4);
  } // prettier-ignore
  for (let i = 0; i < 3; i++) {
    const z = 18 + i * 1.7;
    for (const h of [0.1, 1.55]) {
      k('#e6e9e8', 3, h, z, 3.6, 0.07, 0.07);
      k('#e6e9e8', 3, h, z + 0.7, 3.6, 0.07, 0.07);
      for (const x of [1.7, 2.6, 3.5, 4.4]) seSedacka(S, x, h + 0.04, z + 0.35, 0, i == 1 ? '#5b5f62' : '#24272a');
    }
    for (const x of [1.2, 4.8]) for (const e of [0, 0.7]) k('#e6e9e8', x, 1.45, z + e, 0.06, 2.9, 0.06);
    Z(1.1, z - 0.1, 4.9, z + 0.8, 3);
  }
  // zkušební sedačka na podstavci v uličce, žlutá čára kolem je v podlaze
  k('#8d979b', 26.8, 0.42, 19.2, 0.5, 0.84, 0.5);
  k('#59646a', 26.8, 0.86, 19.2, 0.8, 0.06, 0.8);
  seSedacka(S, 26.8, 0.9, 19.2, -Math.PI / 2, '#e9e7e0', '#23262a');
  k('#dfe2e0', 28, 0.5, 19.2, 0.36, 0.06, 0.36);
  for (const a of [-0.14, 0.14]) for (const b of [-0.14, 0.14]) k('#7d868a', 28 + a, 0.25, 19.2 + b, 0.03, 0.5, 0.03);
  Z(26.4, 18.8, 27.2, 19.6, 2);
  // vysoké police podél pravé stěny
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) {
      k(SD, 41.2, 0.2 + j * 0.95, 7.4 + i * 2.2, 0.8, 0.05, 2.1);
      k(['#2c5c94', '#1e2124', '#2c5c94', '#7f8f99'][(i + j) % 4], 41.2, 0.48 + j * 0.95, 7 + i * 2.2, 0.62, 0.46, 0.8);
      k(['#1e2124', '#d7dbd9'][(i + j) % 2], 41.2, 0.44 + j * 0.95, 7.95 + i * 2.2, 0.62, 0.38, 0.8);
    } // prettier-ignore
  Z(40.7, 6.2, 42, 13, 3.4);
  haCedule_(G_, [
    ['PĚNOVÉ DÍLY', 29, 3.05, LZ + 0.24, 0, 2.2, '#1f6b3c'],
    ['POTAHY', 12.4, 3.05, LZ + 0.24, 0, 2, '#1f6b3c'],
    ['ZKOUŠKA SEDAČEK', 35.8, 2.95, 15.1, 0, 2.6, '#1558a8'],
    ['HOTOVÉ', 3, 3.5, 21.9, 0, 2, '#1558a8'],
  ]);
  haPlast(G_, S, {
    W,
    D,
    H,
    dvere: d.dvere,
    lampy: [14],
    ocel: '#dfe3e4',
    svetliky: [5.5, 17.5],
    beton: '#7f8385',
    stena: '#b9c0ca',
    car(c, m) {
      c.strokeStyle = 'rgba(226,182,38,.95)';
      c.lineWidth = 0.1 * m;
      for (const [x, z, w, h] of [[24.8, 17.6, 4.4, 3.4], [31.6, 12.9, 8.6, 3], [0.8, 17.3, 4.6, 5.6]]) c.strokeRect(x * m, z * m, w * m, h * m); // prettier-ignore
      for (const z of [11.4, 14]) {
        c.beginPath();
        c.moveTo(3 * m, z * m);
        c.lineTo(31 * m, z * m);
        c.stroke();
      }
      // lesklý beton: odraz zářivek
      const g = c.createLinearGradient(0, 10.4 * m, 0, 13.6 * m);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(0.5, 'rgba(255,255,255,.22)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g;
      c.fillRect(4 * m, 10.4 * m, 34 * m, 3.2 * m);
    },
  });
  S.hotovo(G_);
  haSvetlo(sc, G_, { W, D, H, svetliky: [5.5, 17.5], h: 0.6, s: 0.42, pozadi: '#33373a', zem: '#6d7072' });
  d.lidi = [
    haClovek(G_, 0, 16.2, 7.4, -Math.PI / 2, { bez: 1, vesta: '#26282b', kalhoty: '#23262b' }),
    haClovek(G_, 3, 23, 7.5, -Math.PI / 2, { bez: 1, vesta: '#5d6266', kalhoty: '#2b3a55' }),
    haClovek(G_, 1, 33.4, 16, Math.PI / 2, { bez: 1, vesta: '#5d6266', kalhoty: '#26282b' }),
    haClovek(G_, 2, 8, 12.6, 0, { bez: 1, vesta: '#2c4a86', kalhoty: '#26282b', cesta: [[8, 12.7], [30, 12.7], [22, 18], [8, 12.7]] }), // prettier-ignore
  ];
  d.kresli = dt => {
    // díly jedou o jeden rozestup a začnou znovu, konce jsou pod kryty
    d.pas = ((d.pas || 0) + dt * 0.22) % 0.95;
    for (const g of jede) g.position.x = d.pas;
  };
  return d;
}
