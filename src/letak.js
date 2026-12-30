// ---------- Leťák (posilovací stroje, osvětlení, vysoká síť) a malá přehrada v Klenici ----------
// Polohy z ortofota (ČÚZK, CC BY 4.0), tvary podle fotek od obyvatele a pohledů z ulice, jen jako předloha pro oči.
const JEZ = { c: [193.14, -97.43], t: [-0.977, -0.215], w: 4.6, h: 0.42 }, // střed, směr toku, šířka, výška vzdutí
  // rohy sítě kolem hřiště v osách hřiště; mezery jsou vstupy
  SITH = { u: 22.6, v: 11.4, mez: [[1, -3, 3], [2, -13, -9.5], [0, 9, 12.5]] }, // prettier-ignore
  SVETLA = [[34, -201.2], [49.6, -198.7], [65.2, -196], [30.3, -177.2], [45.9, -174.6], [61.6, -172]], // prettier-ignore
  STROJE = [[55, -159.5, 0.4], [58.6, -157, -0.3], [62.6, -155.3, 0.2]]; // prettier-ignore
// o kolik je hladina nad hrází výš; dál proti proudu vzdutí plynule mizí
const jezV = (x, z) => {
  const s = (x - JEZ.c[0]) * JEZ.t[0] + (z - JEZ.c[1]) * JEZ.t[1];
  return s > 0 || s < -22 || Math.abs(z - JEZ.c[1]) > 12 ? 0 : JEZ.h * Math.min(1, (22 + s) / 14);
};
function letakData() {
  const j = (q, r) => k2(q[0], q[1], ...JEZ.c) > r;
  // průhled ze silnice na vodu, na jižním břehu jehličnany za plotem
  D.stromy = D.stromy.filter(q => j(q, 9.5) && !(q[0] > 184 && q[0] < 199 && q[1] > -113 && q[1] < -96));
  D.kere = D.kere.filter(q => j(q, 6) && !(q[0] > 184 && q[0] < 199 && q[1] > -113 && q[1] < -98));
  D.stromy.push(
    [188.6, -86.6, 7.5, 1.8, 0x33482f, 1],
    [195.4, -85.2, 6.2, 1.5, 0x33482f, 1],
    [199.2, -87.2, 8, 1.9, 0x2f4430, 1],
  );
  plotCara(200.5, -90.4, 185.4, -89.2, 'L1,#6b4a34,#b0aba0');
  // vyšší tráva u vody
  for (let i = 0; i < 16; i++) {
    const s = -9 + (i >> 1) * 2.5,
      e = (i % 2 ? 1 : -1) * (JEZ.w / 2 + 1.4 + (i % 3) * 0.3);
    if (Math.abs(s) > 1.5)
      D.kere.push([
        JEZ.c[0] + JEZ.t[0] * s - JEZ.t[1] * e,
        JEZ.c[1] + JEZ.t[1] * s + JEZ.t[0] * e,
        0.45 + (i % 4) * 0.08,
        0x6a7f3c,
      ]);
  }
  const h = q => {
    const [u, v] = zHr(q[0], q[1]);
    return (Math.abs(u) > SITH.u + 1.5 || Math.abs(v) > SITH.v + 1.5) && STROJE.every(s => k2(q[0], q[1], s[0], s[1]) > 2.6);
  };
  D.stromy = D.stromy.filter(h);
  D.kere = D.kere.filter(h);
}
// úseky sítě mezi sloupky [u0, v0, u1, v1]
function letakUseky() {
  const { u: U, v: V, mez } = SITH,
    O = [];
  [[-U, -V, U, -V], [U, -V, U, V], [U, V, -U, V], [-U, V, -U, -V]].forEach(([a, b, c, d], i) => {
    const l = Math.hypot(c - a, d - b),
      f = s => [a + ((c - a) * s) / l, b + ((d - b) * s) / l],
      R = [0, l];
    // mezera je zadaná souřadnicí podél strany
    const g = mez.find(m => m[0] == i);
    if (g) R.push(...g.slice(1).map(q => (i == 1 ? q + V : i == 2 ? U - q : q + U)));
    R.sort((p, q) => p - q);
    for (let k = 0; k < R.length; k += 2) {
      const n = Math.max(1, Math.round((R[k + 1] - R[k]) / 5));
      for (let e = 0; e < n; e++) O.push([...f(R[k] + ((R[k + 1] - R[k]) * e) / n), ...f(R[k] + ((R[k + 1] - R[k]) * (e + 1)) / n)]);
    }
  }); // prettier-ignore
  return O;
}
// sítě jdou do společné průhledné plochy z chlum()
function letakSite(sit) {
  for (const [a, b, c, d] of letakUseky()) {
    const A = doHr(a, b),
      B = doHr(c, d),
      y = vyska(...A),
      w = vyska(...B);
    sit([[A[0], y + 0.9, A[1]], [B[0], w + 0.9, B[1]], [B[0], w + 4.6, B[1]], [A[0], y + 4.6, A[1]]], 2.4, '#8fa39a'); // prettier-ignore
  }
}
function letak(o) {
  const bod = (x, z, r = 0) => new THREE.Matrix4().makeRotationY(r).setPosition(x, vyska(x, z), z),
    ZE = '#2fa83a',
    CE = '#23272a',
    r0 = Math.atan2(-HR.a[1], HR.a[0]);
  // ---- sloupky, zelený pás a horní lanko
  const S = new Map();
  for (const [a, b, c, d] of letakUseky()) {
    const A = doHr(a, b),
      B = doHr(c, d);
    for (const q of [A, B]) S.set(q.map(e => e.toFixed(1)).join(), q);
    const M = bod((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, Math.atan2(-(B[1] - A[1]), B[0] - A[0])),
      l = Math.hypot(B[0] - A[0], B[1] - A[1]);
    dil(o, 'k', '#2f6b4c', 0, 0.5, 0, l, 0.85, 0.04, M);
    dil(o, 'k', '#8d9698', 0, 4.6, 0, l, 0.04, 0.04, M);
    plotPridej(...A, ...B, 9);
  }
  for (const [x, z] of S.values()) dil(o, 'v', '#8d9698', 0, 2.35, 0, 0.05, 4.7, 0.05, bod(x, z));
  // ---- vysoké osvětlení se dvěma světlomety
  SVETLA.forEach(([x, z], i) => {
    const M = bod(x, z, r0 + (i < 3 ? 0 : Math.PI));
    dil(o, 'k', '#a39d92', 0, 0.15, 0, 0.5, 0.4, 0.5, M);
    dil(o, 'v', '#9aa1a3', 0, 4.5, 0, 0.075, 9, 0.075, M);
    dil(o, 'k', '#9aa1a3', 0, 8.9, 0, 1.5, 0.08, 0.08, M);
    for (const e of [-0.6, 0.6]) {
      const N = M.clone().multiply(new THREE.Matrix4().makeRotationX(0.5).setPosition(e, 8.95, 0.14));
      dil(o, 'k', '#5f6769', 0, 0, 0, 0.5, 0.36, 0.2, N);
      dil(o, 'k', '#eef2ee', 0, 0, 0.11, 0.42, 0.28, 0.02, N);
    }
    stozary.push([x, z]);
  });
  // ---- posilovací stroje: zelené trubky, černé sloupky s tabulkou bez textu
  const tyc = (M, b, A, B, w = 0.045) => {
    const p = new THREE.Vector3(...A),
      v = new THREE.Vector3(...B).sub(p),
      q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().normalize());
    dil(
      o,
      'v',
      b,
      0,
      0,
      0,
      w,
      v.length() + w,
      w,
      M.clone().multiply(new THREE.Matrix4().compose(p.addScaledVector(v, 0.5), q, new THREE.Vector3(1, 1, 1))),
    );
  };
  STROJE.forEach(([x, z, r], i) => {
    const M = bod(x, z, r),
      k = (b, ...a) => dil(o, 'k', b, ...a, M);
    k('#8f8b80', 0, 0.02, 0, 2.6, 0.1, 1.9);
    k(CE, -1.05, 0.95, -0.6, 0.16, 1.8, 0.16);
    k(ZE, -1.05, 1.9, -0.6, 0.2, 0.08, 0.2);
    k('#e8e8e2', -1.05, 1.45, -0.51, 0.34, 0.5, 0.03);
    k('#3d8a4a', -1.05, 1.62, -0.49, 0.3, 0.12, 0.02);
    for (let e = 0; e < 4; e++) k('#7d8587', -1.05, 1.5 - e * 0.06, -0.49, 0.24, 0.02, 0.02);
    if (!i) {
      // prohnutá lavice na sedy-lehy
      for (let e = 0; e < 7; e++) {
        const a = -0.6 + e * 0.2,
          N = M.clone().multiply(
            new THREE.Matrix4().makeRotationZ(-a * 0.7).setPosition(-0.55 + e * 0.24, 0.72 - a * a * 0.62, 0.2),
          );
        dil(o, 'k', CE, 0, 0, 0, 0.21, 0.05, 0.42, N);
      }
      for (const s of [0, 0.4]) {
        tyc(M, ZE, [-0.7, 0.05, s], [-0.55, 0.45, s]);
        tyc(M, ZE, [-0.55, 0.45, s], [0.16, 0.68, s]);
        tyc(M, ZE, [0.16, 0.68, s], [1, 0.4, s]);
        tyc(M, ZE, [1, 0.4, s], [1.05, 0.05, s]);
      }
      tyc(M, ZE, [-0.85, 0.75, -0.05], [-0.85, 0.75, 0.45]);
      tyc(M, ZE, [-0.85, 0.75, 0.2], [-0.6, 0.35, 0.2]);
    } else if (i == 1) {
      // veslování: sedátko a táhla
      k(CE, 0.55, 0.55, 0.2, 0.4, 0.07, 0.36);
      k(CE, 0.78, 0.8, 0.2, 0.07, 0.42, 0.36);
      tyc(M, ZE, [-0.7, 0.3, 0.2], [0.9, 0.42, 0.2], 0.06);
      tyc(M, ZE, [0.55, 0.05, 0.2], [0.55, 0.5, 0.2], 0.06);
      tyc(M, ZE, [-0.6, 0.05, 0.2], [-0.6, 0.4, 0.2], 0.06);
      for (const s of [-0.12, 0.52]) {
        tyc(M, ZE, [-0.35, 0.3, s], [-0.1, 1.05, s]);
        tyc(M, CE, [-0.1, 1.05, s], [-0.02, 1.22, s], 0.055);
        k(CE, -0.62, 0.45, s, 0.1, 0.28, 0.16);
      }
      tyc(M, ZE, [-0.35, 0.3, -0.12], [-0.35, 0.3, 0.52]);
    } else {
      // otočné desky se společným madlem
      for (const [a, b] of [[-0.35, 0.35], [0.75, 0.35]]) {
        dil(o, 'v', CE, a, 0.24, b, 0.32, 0.05, 0.32, M);
        dil(o, 'v', '#8d9698', a, 0.12, b, 0.07, 0.24, 0.07, M);
        tyc(M, ZE, [a - 0.32, 1.25, b - 0.1], [a + 0.32, 1.25, b - 0.1]);
      } // prettier-ignore
      tyc(M, ZE, [0.2, 0.05, -0.1], [0.2, 1.7, -0.1], 0.06);
      tyc(M, ZE, [-0.35, 1.25, 0.25], [0.2, 1.1, -0.1]);
      tyc(M, ZE, [0.75, 1.25, 0.25], [0.2, 1.1, -0.1]);
    }
    navesK.push([x, z, 1]);
  });
  // ---- hráz: tmavé kameny napříč korytem, přes ně bílá voda, pod ní balvany a naplavené dřevo
  let R = 5077;
  const r = () => (R = (R * 16807) % 2147483647) / 2147483647,
    { c, t, w, h } = JEZ,
    n = [-t[1], t[0]],
    y0 = korHladina(...c) - jezV(...c),
    kam = (s, q, y, a, b, e, f) => {
      const g = new THREE.IcosahedronGeometry(1, 0).toNonIndexed(),
        M = new THREE.Matrix4()
          .makeRotationFromEuler(new THREE.Euler(r() * 0.5, r() * 6, r() * 0.5))
          .setPosition(c[0] + t[0] * s + n[0] * q, y, c[1] + t[1] * s + n[1] * q);
      dil(o, g, f || ['#4d4a44', '#5f5b53', '#3f3e3a', '#6b665c'][(r() * 4) | 0], 0, 0, 0, a, b, e, M);
    };
  for (let i = 0; i < 11; i++) {
    const q = (i / 10 - 0.5) * (w + 0.6);
    kam(-0.1 + r() * 0.3, q, y0 + h - 0.28, 0.42, 0.34, 0.36);
    kam(0.7 + r() * 0.3, q + 0.2, y0 + 0.02, 0.45, 0.3, 0.4);
  }
  for (let i = 0; i < 12; i++) kam(1.6 + r() * 4, (r() - 0.5) * 4, y0 - 0.08, 0.2 + r() * 0.25, 0.18, 0.2 + r() * 0.2);
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) {
    const S = -2.4 + i * 0.95,
      q = s * (w / 2 + 0.5 + r() * 0.5);
    kam(S, q, vyska(c[0] + t[0] * S + n[0] * q, c[1] + t[1] * S + n[1] * q) + 0.1, 0.55, 0.38, 0.5, s > 0 ? '#6b665c' : '#77726a');
  } // prettier-ignore
  const V = new THREE.Matrix4().makeRotationY(Math.atan2(-n[1], n[0]));
  for (let i = 0; i < 13; i++) {
    const q = (i / 12 - 0.5) * (w - 0.7),
      p = (s, y, a, b, e, f, u) =>
        dil(
          o,
          'k',
          f,
          0,
          0,
          0,
          a,
          b,
          e,
          V.clone()
            .setPosition(c[0] + t[0] * s + n[0] * q, y, c[1] + t[1] * s + n[1] * q)
            .multiply(new THREE.Matrix4().makeRotationX(u)),
        );
    if (i % 4 != 3) {
      p(
        0.36,
        y0 + h * 0.62,
        0.3,
        0.05,
        0.62,
        i % 2 ? '#c9d2cf' : '#aab8b4',
        (V.elements[8] * t[0] + V.elements[10] * t[1] > 0 ? 1 : -1) * 0.62,
      );
      p(1.15 + r() * 0.5, y0 + 0.04, 0.34, 0.05, 0.5 + r() * 0.6, '#bccac6', 0);
    }
  }
  const P = bod(188.4, -99.2, 0.6);
  dil(
    o,
    'v',
    '#7d6b55',
    0,
    0,
    0,
    0.09,
    2.6,
    0.09,
    P.clone().multiply(new THREE.Matrix4().makeRotationZ(1.45).setPosition(0, 0.3, 0)),
  );
  dil(
    o,
    'v',
    '#8a7862',
    0,
    0,
    0,
    0.05,
    1.4,
    0.05,
    P.clone().multiply(new THREE.Matrix4().makeRotationZ(1.1).setPosition(0.4, 0.45, 0.2)),
  );
  // betonová skruž s rezavým poklopem na severním břehu, vyšší tráva u vody
  const K = bod(186.6, -107);
  dil(o, 'v', '#a9a498', 0, 0.3, 0, 0.62, 0.9, 0.62, K);
  dil(o, 'v', '#8a4e30', 0, 0.77, 0, 0.55, 0.06, 0.55, K);
  navesK.push([186.6, -107, 0.7]);
}
