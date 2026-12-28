// ---------- povrch ulic podle ortofota: čáry, přechody, šipky, spáry, záplaty, poklopy, krajnice; značky, sloupy a dráty ----------
// asfaltová plocha návsi podle leteckého snímku (ČÚZK)
const NAVESP = [
  [114.4, -55],
  [121.2, -41],
  [123.7, -28],
  [127.5, -16],
  [140, -11.2],
  [135, -7],
  [127.5, 0],
  [118.9, 7.5],
  [118, 10.5],
  [121.2, 18.7],
  [130, 26.6],
  [147.5, 39.4],
  [170, 53],
  [170, 62.5],
  [155, 54.5],
  [140, 44],
  [130, 40],
  [123.7, 37],
  [113.7, 32.4],
  [97.5, 30.6],
  [83.7, 35.6],
  [60, 41],
  [60, 31.9],
  [72.5, 29.4],
  [85, 22.5],
  [96, 17],
  [88, 6],
  [76, -9],
  [80, -12],
  [93.7, -1],
  [98.7, 3.7],
  [107, 2.5],
  [113, -5.6],
  [117, -14],
  [116, -34],
  [111, -55],
];
// body po k metrech s vyhlazenou normálou: [x, z, nx, nz]
function krokem(l, k) {
  const o = [];
  let z = 0;
  for (let i = 2; i < l.length; i += 2) {
    const a = l[i - 2],
      b = l[i - 1],
      dx = l[i] - a,
      dz = l[i + 1] - b,
      L = Math.hypot(dx, dz);
    if (L < 0.01) continue;
    for (; z < L; z += k) o.push([a + (dx * z) / L, b + (dz * z) / L]);
    z -= L;
  }
  return o.map((q, i) => {
    const p = o[Math.max(0, i - 2)],
      n = o[Math.min(o.length - 1, i + 2)],
      L = Math.hypot(n[0] - p[0], n[1] - p[1]) || 1;
    return [q[0], q[1], -(n[1] - p[1]) / L, (n[0] - p[0]) / L];
  });
}
// půlšířka vozovky ulice (stejná jako v masce terénu)
const ulSir = k => (k == 0 ? 3.1 : k == 1 ? 4.2 : 2.6),
  ulOsy = [];
// osa ulice po půl metru s normálou vyhlazenou přes 6 m, stejně jako tools/ulice/pasy.py:
// vrací bod ve staničení s od začátku ulice a v odstupu u od osy (kladný vpravo)
function ulOsa(k) {
  if (ulOsy[k]) return ulOsy[k];
  const o = krokem(D.ulice[k], 0.5),
    n = o.length,
    N = o.map((q, i) => {
      const a = o[Math.max(0, i - 6)],
        b = o[Math.min(n - 1, i + 6)],
        L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L];
    });
  return (ulOsy[k] = (s, u) => {
    const f = Math.max(0, Math.min(n - 1, s * 2)),
      i = Math.max(0, Math.min(n - 2, f | 0)),
      t = f - i,
      a = o[i],
      b = o[i + 1] || a,
      c = N[i],
      d = N[i + 1] || c;
    return [a[0] + (b[0] - a[0]) * t + (c[0] + (d[0] - c[0]) * t) * u, a[1] + (b[1] - a[1]) * t + (c[1] + (d[1] - c[1]) * t) * u];
  });
}
// záznamy z ulice_data.js: písmeno druhu a čísla v decimetrech
const ulZn = t =>
  UL_ZN.split(';')
    .filter(r => r[0] == t)
    .map(r => r.slice(1).split(',').map(Number));
// kde je podle ortofota tráva nebo štěrk bez obrubníku, obrubník se nestaví (ploty.js) a silnice() tam kreslí krajnici
let ulBezO;
function bezObruby(x, z) {
  if (!ulBezO) {
    ulBezO = new Set();
    for (const [k, s0, s1, e] of ulZn('v')) {
      const P = ulOsa(k);
      for (let s = s0 / 10; s <= s1 / 10; s += 0.25) {
        const q = P(s, ulSir(k) * e);
        ulBezO.add(Math.round(q[0] * 2) * 8192 + Math.round(q[1] * 2));
      }
    }
  }
  for (let i = -1; i < 2; i++)
    for (let j = -1; j < 2; j++) if (ulBezO.has((Math.round(x * 2) + i) * 8192 + Math.round(z * 2) + j)) return true;
  return false;
}
function silnice() {
  const p = [],
    c = [],
    h = 0.03;
  let R = 991;
  const r = () => (R = (R * 16807) % 2147483647) / 2147483647,
    pr = Math.abs,
    Y = (x, z) => vyska(x, z) + h,
    B4 = (b, a = 1) => ((b = barva(b)), [b.r, b.g, b.b, a]),
    al = (b, a) => [b[0], b[1], b[2], a],
    // trojúhelník lícem nahoru; bod [x, z, a] může nést vlastní průhlednost
    tro = (A, B, C, b, d = 0) => {
      if (naMostu(A[0], A[1], 1) || pr(A[0]) > D.W / 2 - 4 || pr(A[1]) > D.H / 2 - 4) return;
      if ((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]) > 0) [B, C] = [C, B];
      for (const q of [A, B, C]) {
        p.push(q[0], Y(q[0], q[1]) + d, q[1]);
        c.push(b[0], b[1], b[2], q[2] ?? b[3]);
      }
    },
    ctv = (A, B, C, E, b, d) => (tro(A, B, C, b, d), tro(A, C, E, b, d)),
    BI = B4('#cfccc2'),
    SP = B4('#2e2c2a'),
    LI = B4('#4a4642'),
    LI2 = B4('#6b6358'),
    DI = B4('#1d1c1b'),
    // čára v rovině (s,u) osy P: šířka w, čárky a mezery, barva
    cara = (P, s0, u0, s1, u1, w, on, off, b, d = 0.004) => {
      const L = Math.hypot(s1 - s0, u1 - u0),
        po = pr(s1 - s0) >= pr(u1 - u0),
        bd = (t, e) => (po ? P(s0 + (s1 - s0) * t, u0 + (u1 - u0) * t + e) : P(s0 + (s1 - s0) * t + e, u0 + (u1 - u0) * t));
      for (let a = 0; a < L - 0.05; a += on ? on + off : L) {
        const e = Math.min(L, a + (on || L)),
          n = Math.ceil((e - a) / 2);
        for (let i = 0; i < n; i++) {
          const t = (a + ((e - a) * i) / n) / L,
            v = (a + ((e - a) * (i + 1)) / n) / L;
          ctv(bd(t, -w / 2), bd(v, -w / 2), bd(v, w / 2), bd(t, w / 2), b, d);
        }
      }
    },
    // pás podél osy: sloupce odstupů us s průhledností as, na koncích se na délce f ztrácí
    plat = (P, s0, s1, us, as, b, f = 0, d = 0) => {
      const n = Math.ceil((s1 - s0) / 1.6),
        K = s => (f ? Math.max(0, Math.min(1, (s - s0) / f, (s1 - s) / f)) : 1);
      for (let i = 0; i < n; i++) {
        const a = s0 + ((s1 - s0) * i) / n,
          e = s0 + ((s1 - s0) * (i + 1)) / n;
        for (let j = 0; j < us.length - 1; j++)
          ctv(
            [...P(a, us[j]), as[j] * K(a)],
            [...P(e, us[j]), as[j] * K(e)],
            [...P(e, us[j + 1]), as[j + 1] * K(e)],
            [...P(a, us[j + 1]), as[j + 1] * K(a)],
            b,
            d,
          );
      }
    },
    // měkká skvrna: uprostřed barva, ke kraji se ztrácí
    skvrna = (x, z, q, b, d = 0.001) => {
      for (let i = 0; i < 7; i++) {
        const f = (i * 6.2832) / 7,
          g = ((i + 1) * 6.2832) / 7,
          e = 0.75 + 0.5 * r(),
          u = i == 6 ? 1 : 0.75 + 0.5 * r();
        tro(
          [x, z],
          [x + Math.cos(f) * q * e, z + Math.sin(f) * q * e, 0],
          [x + Math.cos(g) * q * u, z + Math.sin(g) * q * u, 0],
          b,
          d,
        );
      }
    },
    poklop = (x, z) => {
      for (const [q, b, d] of [
        [0.42, LI2, 0.002],
        [0.33, LI, 0.008],
      ])
        for (let i = 0; i < 10; i++) {
          const f = (i * 6.2832) / 10,
            g = ((i + 1) * 6.2832) / 10;
          tro([x, z], [x + Math.cos(f) * q, z + Math.sin(f) * q], [x + Math.cos(g) * q, z + Math.sin(g) * q], b, d);
        }
    },
    otoc = (x, z, f) => (a, b) => [x + a * Math.cos(f) + b * Math.sin(f), z - a * Math.sin(f) + b * Math.cos(f)],
    obd = (P, a, b, u, v, q, d) => ctv(P(a, b), P(a, v), P(u, v), P(u, b), q, d),
    vpust = (x, z, f) => {
      const P = otoc(x, z, f);
      obd(P, -0.26, -0.26, 0.26, 0.26, LI2, 0.002);
      for (let i = 0; i < 4; i++) obd(P, -0.21, -0.2 + i * 0.11, 0.21, -0.14 + i * 0.11, DI, 0.007);
    },
    sachta = (x, z, f) => {
      const P = otoc(x, z, f);
      obd(P, -0.36, -0.36, 0.36, 0.36, LI2, 0.002);
      obd(P, -0.29, -0.29, 0.29, 0.29, LI, 0.008);
    },
    smer = (P, s) => {
      const a = P(s, 0),
        b = P(s, 1);
      return Math.atan2(b[0] - a[0], b[1] - a[1]);
    };
  // jiný povrch než asfalt: štěrk, polní cesta, dlažba, betonové panely, rozbitý asfalt
  for (const [k, s0, s1, t] of ulZn('g')) {
    const P = ulOsa(k),
      w = ulSir(k),
      a = s0 / 10,
      e = s1 / 10,
      us = [-w - 0.3, -w + 0.4, 0, w - 0.4, w + 0.3],
      pres = (b, q) => plat(P, a, e, us, [0, q, q, q, 0], B4(b), 2);
    if (t == 0) pres('#8b8272', 0.66);
    if (t == 1) {
      pres('#59603a', 0.8);
      for (const u of [-0.75, 0.75])
        plat(P, a, e, [u - 0.45, u - 0.15, u + 0.15, u + 0.45], [0, 0.7, 0.7, 0], B4('#8a7f68'), 2, 0.002);
    }
    if (t == 2) pres('#a39b8c', 0.5);
    if (t == 3) {
      pres('#9c9990', 0.6);
      for (let s = a + 1; s < e - 0.5; s += 2) cara(P, s, -w + 0.45, s, w - 0.45, 0.05, 0, 0, al(SP, 0.5), 0.003);
    }
    for (let s = a + 1; s < e - 1; s += t == 4 ? 0.7 : 2.3) {
      const q = P(s + r(), (r() - 0.5) * 2 * (w - 0.8));
      skvrna(
        q[0],
        q[1],
        0.5 + r() * (t == 4 ? 1.2 : 0.7),
        r() < 0.5 ? [0.03, 0.03, 0.03, t == 4 ? 0.22 : 0.14] : al(B4('#b3ad9f'), t == 4 ? 0.2 : 0.12),
        0.002,
      );
    }
  }
  // krajnice bez obrubníku: hlína a štěrk mezi asfaltem a trávou
  for (const [k, s0, s1, e, t] of ulZn('v')) {
    const P = ulOsa(k),
      w = ulSir(k),
      b = B4(t ? '#8f8675' : '#6d634f'),
      n = Math.ceil((s1 - s0) / 20),
      sir = s => (t ? 0.8 : 0.4) + (t ? 0.5 : 0.45) * (0.5 + 0.5 * Math.sin(s * 1.7 + k) * Math.sin(s * 0.53 + 2 * k));
    for (let i = 0; i < n; i++) {
      const a = (s0 + ((s1 - s0) * i) / n) / 10,
        g = (s0 + ((s1 - s0) * (i + 1)) / n) / 10,
        K = s => Math.min(1, (s - s0 / 10) / 1.5, (s1 / 10 - s) / 1.5) * (t ? 0.8 : 0.62),
        Q = (s, j) => [...P(s, e * (j ? (j > 1 ? w + sir(s) : w + 0.06) : w - 0.3)), j == 1 ? K(s) : 0];
      for (let j = 0; j < 2; j++) ctv(Q(a, j), Q(g, j), Q(g, j + 1), Q(a, j + 1), b, 0.001);
    }
  }
  // záplaty a červená dlažba
  for (const [k, s0, s1, u0, u1, t] of ulZn('t')) {
    const P = ulOsa(k),
      n = Math.ceil((u1 - u0) / 20),
      us = [],
      b = t == 2 ? B4('#8c4a3d', 0.72) : t ? al(B4('#b9b4a8'), 0.16) : [0.02, 0.02, 0.02, 0.24];
    for (let i = 0; i <= n; i++) us.push((u0 + ((u1 - u0) * i) / n) / 10);
    plat(
      P,
      s0 / 10,
      s1 / 10,
      us,
      us.map(() => b[3]),
      b,
      0,
      0.002,
    );
    if (t != 1)
      for (const [a, e, g, i] of [
        [s0, u0, s1, u0],
        [s0, u1, s1, u1],
        [s0, u0, s0, u1],
        [s1, u0, s1, u1],
      ])
        cara(P, a / 10, e / 10, g / 10, i / 10, t ? 0.08 : 0.04, 0, 0, t ? al(B4('#b9b4a8'), 0.5) : al(SP, 0.45), 0.003);
  }
  // čáry a spáry
  for (const [k, s0, u0, s1, u1, w, on, off, a, t] of ulZn('c'))
    cara(ulOsa(k), s0 / 10, u0 / 10, s1 / 10, u1 / 10, w / 100, on / 10, off / 10, al(t ? SP : BI, a / 10), t ? 0.003 : 0.004);
  for (const [x0, z0, x1, z1, w, on, off, a, t] of ulZn('w')) {
    const L = Math.hypot(x1 - x0, z1 - z0) / 10,
      tx = (x1 - x0) / 10 / L,
      tz = (z1 - z0) / 10 / L;
    cara(
      (s, u) => [x0 / 10 + tx * s - tz * u, z0 / 10 + tz * s + tx * u],
      0,
      0,
      L,
      0,
      w / 100,
      on / 10,
      off / 10,
      al(t ? SP : BI, a / 10),
      t ? 0.003 : 0.004,
    );
  }
  const BI9 = al(BI, 0.9);
  // přechody
  for (const [k, s0, s1, u0, u1] of ulZn('z')) {
    const P = ulOsa(k);
    for (let u = u0 / 10; u + 0.45 <= u1 / 10; u++)
      ctv(P(s0 / 10, u), P(s1 / 10, u), P(s1 / 10, u + 0.5), P(s0 / 10, u + 0.5), BI9, 0.004);
  }
  // směrové šipky: 0 rovně, 1 vlevo, 2 rovně a vlevo, 3 rovně a vpravo; sm je směr jízdy podél staničení
  for (const [k, s0, s1, uc, t, sm] of ulZn('a')) {
    const P = ulOsa(k),
      L = (s1 - s0) / 10,
      Q = (a, b) => P((sm > 0 ? s0 : s1) / 10 + sm * a, uc / 10 - sm * b),
      ob = (a, b, e, f) => ctv(Q(a, b), Q(e, b), Q(e, f), Q(a, f), BI9, 0.004),
      e = t == 3 ? -1 : 1,
      a = t == 1 ? L - 1.5 : L * 0.28;
    ob(0, -0.09, t == 1 ? a + 0.9 : L - 1.6, 0.09);
    if (t != 1) tro(Q(L - 1.6, -0.36), Q(L, 0), Q(L - 1.6, 0.36), BI9, 0.004);
    if (t) {
      ob(a + 0.5, 0, a + 0.9, e * 0.42);
      tro(Q(a, e * 0.42), Q(a + 1.4, e * 0.42), Q(a + 0.7, e * 1.05), BI9, 0.004);
    }
  }
  // šrafované ostrůvky: trojice staničení, levá a pravá čára
  for (const [k, ...v] of ulZn('h')) {
    const P = ulOsa(k),
      n = v.length / 3,
      m = v.map(q => q / 10),
      U = (s, j) => {
        let i = 0;
        while (i < n - 2 && s > m[i * 3 + 3]) i++;
        return (
          m[i * 3 + j] + (m[i * 3 + 3 + j] - m[i * 3 + j]) * Math.max(0, Math.min(1, (s - m[i * 3]) / (m[i * 3 + 3] - m[i * 3])))
        );
      };
    for (let i = 0; i < n - 1; i++)
      for (const j of [1, 2]) cara(P, m[i * 3], m[i * 3 + j], m[i * 3 + 3], m[i * 3 + 3 + j], 0.125, 0, 0, BI9);
    for (let s = m[0] + 1; s < m[n * 3 - 3] - 1; s += 2.4) {
      const a = U(s, 1),
        e = U(s, 2) - a;
      if (e > 0.5) ctv(P(s, a), P(s + 0.45, a), P(s + e + 0.45, U(s + e, 2)), P(s + e, U(s + e, 2)), BI9, 0.004);
    }
  }
  // poklopy a vpusti: 0 kruhový, 1 čtvercový, 2 vpust u obrubníku
  for (const [k, s, u, t] of ulZn('m')) {
    const P = ulOsa(k),
      q = P(s / 10, u / 10);
    t ? (t > 1 ? vpust : sachta)(q[0], q[1], smer(P, s / 10)) : poklop(q[0], q[1]);
  }
  for (const [x, z, t] of ulZn('n')) t ? sachta(x / 10, z / 10, 0) : poklop(x / 10, z / 10);
  // náves: obdélníkové šachty a dlouhé spáry podle Panoramy
  for (const [x, z, f] of [
    [110.5, 21.6, 0.5],
    [113.6, 23.6, 0.5],
    [111.4, 18.2, 0.3],
  ]) {
    const P = otoc(x, z, f);
    obd(P, -0.62, -0.42, 0.62, 0.42, LI2, 0.002);
    for (const e of [-0.29, 0.29]) obd(P, e - 0.26, -0.36, e + 0.26, 0.36, LI, 0.008);
  }
  for (const L of [
    [98, 6, 103.5, 12, 108.5, 19, 112, 27, 113.5, 32],
    [118.5, 9, 116.8, 13.6, 122, 17.4, 127, 24],
    [133, 31, 127, 33.5, 119, 34.6],
  ]) {
    const P = krokem(L, 1);
    for (let i = 0; i < P.length - 1; i++) {
      const a = P[i],
        e = P[i + 1],
        u = 0.035;
      ctv(
        [a[0] - a[2] * u, a[1] - a[3] * u],
        [e[0] - e[2] * u, e[1] - e[3] * u],
        [e[0] + e[2] * u, e[1] + e[3] * u],
        [a[0] + a[2] * u, a[1] + a[3] * u],
        al(SP, 0.8),
      );
    }
  }
  const no = [];
  for (let i = 0; i < p.length; i += 3) no.push(0, 1, 0);
  // průhledná síť bez zápisu hloubky: záplaty a krajnice jen tónují povrch pod sebou, zrno asfaltu zůstává vidět
  const m = new THREE.Mesh(
    geo(p, { col: c, n: 4, no }),
    new THREE.MeshLambertMaterial({
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -4,
    }),
  );
  // nepatrný posun: velikost je malá, tak se nedělí na čtverce (méně volání kreslení)
  m.position.y = 1e-4;
  m.renderOrder = -1;
  m.receiveShadow = true;
  scene.add(m);
}
const OSM = new THREE.CylinderGeometry(0.8, 1, 1, 7).toNonIndexed();
// dřevěné a betonové sloupy s prověšenými dráty; tělesa jdou do společné sítě mobiliáře
function sloupy(o, lam) {
  const dr = [],
    vse = [],
    osy = D.ulice.flatMap((l, i) => krokem(l, 2).map(q => [q[0], q[1], i ? 10.5 : 16])),
    drat = (a, b, pv) => {
      for (let i = 0; i < 8; i++)
        for (const t of [i / 8, (i + 1) / 8])
          dr.push(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t - pv * 4 * t * (1 - t), a.z + (b.z - a.z) * t);
    },
    sloup = (x, z, f, k) => {
      const M = new THREE.Matrix4().makeRotationY(f).setPosition(x, vyska(x, z), z),
        be = k % 3 == 1,
        b = be ? '#a9a59b' : '#6d5a46';
      dil(o, OSM, b, 0, 3.9, 0, 0.12, 7.8, 0.12, M);
      if (!be) dil(o, 'k', '#9b9285', 0.16, 0.6, 0, 0.16, 1.5, 0.18, M);
      dil(o, 'k', b, 0, 7.45, 0, 0.1, 0.1, 1.5, M);
      vse.push([x, z]);
      stozary.push([x, z]);
      return [-0.65, 0, 0.65].map(u => {
        dil(o, OSM, '#3a2a24', 0, u ? 7.58 : 7.86, u, 0.05, 0.16, 0.05, M);
        return new THREE.Vector3(0, u ? 7.66 : 7.94, u).applyMatrix4(M);
      });
    },
    // výložník s lampou na sloupu, míří na bod X, Z; kde už lampa svítí, další není
    vyl = (x, z, X, Z, od) => {
      if (lam.some(q => Math.hypot(q[0].x - x, q[0].z - z) < od)) return;
      const uh = Math.atan2(z - Z, X - x),
        M = new THREE.Matrix4().makeRotationY(uh).setPosition(x, vyska(x, z), z);
      dil(o, 'k', '#8d9294', 0.6, 5.95, 0, 1.1, 0.06, 0.06, M);
      dil(o, 'k', '#8d9294', 1.15, 5.92, 0, 0.6, 0.1, 0.22, M);
      lam.push([new THREE.Vector3(1.15, 5.86, 0).applyMatrix4(M), false, uh]);
    },
    pot = POT(2.3, -11.2),
    lze = (x, z) =>
      Math.hypot(x - pot[0], z - pot[1]) > 26 &&
      Math.abs(x) < D.W / 2 - 20 &&
      Math.abs(z) < D.H / 2 - 20 &&
      volno(x, z) &&
      !osy.some(q => (q[0] - x) ** 2 + (q[1] - z) ** 2 < q[2]) &&
      plM[ix(x, z) + 3] < 20 &&
      !vse.some(q => Math.hypot(q[0] - x, q[1] - z) < 14) &&
      !BEZKERU.some(P => uvPoly(P, x, z)) &&
      !naMostu(x, z, 3) &&
      !veVozovce(x, z, 0.2) &&
      sloupMisto(x, z) &&
      !uvnitr1(x, z, parkuje);
  let k = 0;
  for (const s of [0, 2, 7, 15, 17, 19, 25, 37, 39, 40, 43, 60, 75, 68, 23, 45]) {
    const w = s ? 3.55 : 4.4;
    let min = null,
      od = 38;
    for (const [x, z, nx, nz] of krokem(D.ulice[s], 1.5)) {
      if ((od += 1.5) < 36) continue;
      if (od > 80) min = null;
      const u = [w, w + 0.5].find(u => lze(x + nx * u, z + nz * u));
      if (!u) continue;
      const X = x + nx * u,
        Z = z + nz * u,
        v = sloup(X, Z, Math.atan2(nx, nz), k++);
      vyl(X, Z, x, z, 26);
      if (min) v.forEach((q, i) => drat(min[i], q, 0.5));
      min = v;
      od = 0;
      // přípojka na nejbližší stěnu domu
      let b = 22,
        g = null;
      for (const q of D.domy) {
        const c = q[4];
        if (q[2] - q[1] < 2.6) continue;
        for (let i = 0, j = c.length - 2; i < c.length; j = i, i += 2) {
          const a = (c[i] + c[j]) / 2,
            e = (c[i + 1] + c[j + 1]) / 2,
            l = Math.hypot(a - X, e - Z);
          if (l < b) {
            b = l;
            g = [a, q[2] - 0.25, e];
          }
        }
      }
      if (g) drat(v[1], new THREE.Vector3(...g), 0.25);
    }
  }
  // náves: od sloupu u Potravin přes silnici
  {
    const [sx, sz] = POT(2.3, -11.2),
      y = vyska(sx, sz) + 8.4,
      B = sloup(93.4, 17.2, 0.9, 0),
      C = sloup(137, 45.6, -0.9, 1);
    vyl(93.4, 17.2, 118, 21, 12);
    vyl(137, 45.6, 118, 21, 12);
    [-0.7, 0, 0.7].forEach((e, i) => {
      const a = new THREE.Vector3(sx + e, y, sz);
      drat(a, B[i], 0.5);
      drat(a, C[i], 0.5);
    });
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(dr, 3));
  const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x24282b, transparent: true, opacity: 0.75 }));
  // v dálce dráty slábnou, jinak by z výšky tvořily černé čáry
  l.material.onBeforeCompile = q =>
    (q.fragmentShader = q.fragmentShader.replace(
      '#include <fog_fragment>',
      '#include <fog_fragment>\n#ifdef USE_FOG\ngl_FragColor.a*=min(1.,38./vFogDepth);\n#endif',
    ));
  l.frustumCulled = false;
  scene.add(l);
}
// svislé značky z jednoho atlasu
function znacky() {
  const C = 128,
    t = platno(C * 4, C * 4, x => {
      const b = (i, f) => {
          x.save();
          x.translate((i % 4) * C + C / 2, ((i / 4) | 0) * C + C / 2);
          f();
          x.restore();
        },
        ob = (a, b, c, d, f) => {
          x.fillStyle = f;
          x.fillRect(a, b, c, d);
        },
        kr = (r, f) => {
          x.fillStyle = f;
          x.beginPath();
          x.arc(0, 0, r, 0, 7);
          x.fill();
        },
        tr = (r, d, f) => {
          x.fillStyle = f;
          x.beginPath();
          for (let i = 0; i < 3; i++) x.lineTo(Math.sin(i * 2.0944) * r, d * (12 - Math.cos(i * 2.0944) * r));
          x.fill();
        },
        te = (s, y, v, f = '#1b1b1b') => {
          x.fillStyle = f;
          x.font = `700 ${v}px sans-serif`;
          x.textAlign = 'center';
          x.textBaseline = 'middle';
          x.fillText(s, 0, y);
        },
        CE = '#c4211b',
        BI = '#f3f2ec',
        MO = '#1d55a5';
      b(0, () => {
        kr(62, CE);
        kr(52, MO);
        x.rotate(0.785);
        ob(-56, -6, 112, 12, CE);
      });
      b(1, () => {
        x.rotate(0.785);
        ob(-44, -44, 88, 88, BI);
        ob(-38, -38, 76, 76, '#1b1b1b');
        ob(-36, -36, 72, 72, BI);
        ob(-25, -25, 50, 50, '#e9b51c');
      });
      b(2, () => {
        tr(72, -1, CE);
        tr(44, -1, BI);
      });
      b(3, () => {
        tr(72, 1, CE);
        tr(44, 1, BI);
        ob(-5, -14, 10, 30, '#1b1b1b');
        ob(-14, 0, 28, 6, '#1b1b1b');
      });
      b(4, () => {
        kr(62, CE);
        kr(48, BI);
        te('30', 3, 52);
      });
      b(5, () => {
        ob(-46, -62, 92, 124, MO);
        ob(-9, -22, 18, 70, '#fff');
        ob(-30, -40, 60, 18, CE);
      });
      b(6, () => {
        kr(62, CE);
        kr(48, BI);
        te('7,5 t', 3, 36);
      });
      b(7, () => {
        kr(62, CE);
        kr(48, BI);
        te('3,5', 3, 44);
      });
      b(12, () => {
        for (const [q, f] of [
          [66, BI],
          [61, CE],
        ]) {
          x.fillStyle = f;
          x.beginPath();
          for (let i = 0; i < 8; i++) x.lineTo(Math.cos((i + 0.5) * 0.7854) * q, Math.sin((i + 0.5) * 0.7854) * q);
          x.fill();
        }
        te('STOP', 3, 40, BI);
      });
      for (const i of [8, 10]) {
        x.save();
        x.translate((i % 4) * C + 128, 2 * C + 64);
        ob(-126, -44, 252, 88, '#1b1b1b');
        ob(-121, -39, 242, 78, '#f5f4ee');
        te('Řepov', 3, 54);
        if (i == 10) {
          x.strokeStyle = CE;
          x.lineWidth = 7;
          x.beginPath();
          x.moveTo(-119, 37);
          x.lineTo(119, -37);
          x.stroke();
        }
        x.restore();
      }
    }),
    p = [],
    u = [],
    n = [],
    deska = [];
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  // místo, azimut, kam se dívá líc, a seznam [obrázek, výška středu]
  const da = (x, z, az, L) => {
      const f = Math.PI - (az * Math.PI) / 180,
        M = new THREE.Matrix4().makeRotationY(f).setPosition(x, vyska(x, z), z),
        s = L[0][0] > 7 && L[0][0] < 12,
        v = Math.max(...L.map(q => q[1])) + 0.3;
      sloupky.push([x, z]);
      const od = znOd(),
        a0 = p.length / 3;
      for (const e of s ? [-0.5, 0.5] : [0]) znTyc(OSM, '#9ea3a5', e, -0.035, 0.032, v, M);
      for (const [i, h] of L) {
        const W = s ? 0.62 : 0.33,
          H = s ? 0.31 : 0.33,
          a = (i % 4) / 4 + 0.003,
          b = 1 - ((i / 4) | 0) / 4 - 0.003,
          dU = (s ? 0.5 : 0.25) - 0.006;
        for (const [q, w] of [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, -1],
          [1, 1],
          [-1, 1],
        ]) {
          const v = new THREE.Vector3(q * W, h + w * H, 0.02).applyMatrix4(M);
          p.push(v.x, v.y, v.z);
          u.push(q < 0 ? a : a + dU, w > 0 ? b : b - 0.244);
          n.push(Math.sin(f) * 0.9, 0.42, Math.cos(f) * 0.9);
        }
      }
      const k = { a: a0, b: p.length / 3 };
      deska.push(k);
      znHotova(x, z, od, [k]);
    },
    u0 = krokem(D.ulice[0], 1.5),
    // vedle hlavní silnice v místě z; st: strana po směru (1) nebo proti (-1) úsečky
    kr = (zc, st, L, az, n = 0) => {
      const q = u0.reduce((a, b) => (Math.abs(b[1] - zc) < Math.abs(a[1] - zc) ? b : a)),
        x = q[0] + q[2] * 4.7 * st,
        z = q[1] + q[3] * 4.7 * st;
      if (volno(x, z) && sloupMisto(x, z)) da(x, z, az, L);
      else if (n < 8) kr(zc + (n % 2 ? -3 : 3) * (n + 1), st, L, az, n + 1);
    };
  da(...POT(11.6, -11.4), -14, [[0, 2.3]]);
  da(133.3, 46.4, -5, [
    [0, 2.4],
    [5, 1.6],
  ]);
  da(129.2, -118.6, 215, [
    [1, 2.5],
    [6, 1.75],
  ]);
  da(131.6, 25.3, 130, [[2, 2.5]]);
  da(95.3, 13.6, 100, [[3, 2.4]]);
  kr(-468, 1, [[8, 2.1]], 0);
  kr(-466, -1, [[10, 2.1]], 180);
  kr(352, -1, [[8, 2.1]], 190);
  kr(350, 1, [[10, 2.1]], 10);
  kr(-240, 1, [[4, 2.4]], 0);
  kr(130, -1, [[1, 2.4]], 205);
  // křižovatka u zmrzliny
  da(132.9, -374.5, 180, [[1, 2.2]]);
  da(131.6, -353.6, 75, [[12, 2.1]]);
  da(130.2, -347.6, 305, [[7, 2.05]]);
  da(122.6, -343.2, 10, [[1, 2.4]]);
  da(116.9, -348.2, 285, [[12, 2.2]]);
  const m = new THREE.Mesh(geo(p, { uv: u, no: n }), new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.5, side: 2 }));
  m.material.onBeforeCompile = q =>
    (q.fragmentShader = q.fragmentShader.replace(
      '#include <map_fragment>',
      '#include <map_fragment>\nif(!gl_FrontFacing)diffuseColor.rgb=vec3(.3,.32,.33);',
    ));
  m.castShadow = true;
  m.userData.celek = 1;
  for (const k of deska) k.m = m;
  scene.add(m);
}
