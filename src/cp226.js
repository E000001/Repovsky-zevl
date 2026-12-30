// ---------- čp. 226: přízemní dům z pískových cihel s nízkou valbovou střechou ----------
// Vzhled podle Panoramy (jen předloha pro oči), půdorys RÚIAN, tvar střechy, kam z ulice není vidět, podle ortofota ČÚZK.
STAV[241] = [];
function cp226(o) {
  // osy: x podél severního křídla k východu, z na jih do zahrady
  const { M } = celo([371.3, -295.1], [391, -293], D.domy[241][1]),
    k = (b, ...a) => dil(o, 'k', b, ...a, M),
    CI = '#a5835f',
    SP = '#c8a780',
    HN = '#4a3022',
    ST = '#474b50',
    OK = 2.75,
    Q = [[0, 0], [0, 2.9], [-1.6, 3], [-1.5, 10.2], [3.2, 10.3], [3.2, 14.45], [12, 14.5], [12, 8.67], [8.35, 8.66], [8.3, 6.96], [19.75, 7], [19.8, 0]], // prettier-ignore
    plocha = (P, b) => {
      const p = [];
      for (let i = 2; i < P.length; i++) for (const q of [P[0], P[i - 1], P[i]]) p.push(...q);
      dil(o, geo(p), b, 0, 0, 0, 1, 1, 1, M);
    },
    steny = [];
  for (let i = 0; i < Q.length; i++) {
    // proti směru hodin při pohledu shora, líc ven
    const [a, b] = Q[i],
      [c, e] = Q[(i + 1) % Q.length],
      l = Math.hypot(c - a, e - b),
      m = M.clone().multiply(new THREE.Matrix4().makeRotationY(Math.atan2(-(e - b), c - a)).setPosition(a, 0, b));
    steny.push([m, l]);
    dil(o, 'k', CI, l / 2, OK / 2 - 0.3, -0.1, l, OK + 0.6, 0.2, m);
    for (let y = 0.1; y < OK - 0.1; y += 0.27) dil(o, 'k', SP, l / 2, y, 0.002, l, 0.025, 0.02, m);
    dil(o, 'k', '#8d6a48', l / 2, 0.05, 0.02, l, 0.5, 0.06, m);
  }
  const okno_ = (i, x, w, h = 1.35, y = 0.95) => {
    const [m] = steny[i];
    oknoN(o, m, x, y, w, h, HN, w > 1.1 ? 2 : 1);
    dil(o, 'k', '#8a5a3c', x, y - 0.06, 0.1, w + 0.2, 0.08, 0.24, m);
  };
  okno_(5, 2.2, 1.5);
  okno_(5, 6.4, 1.5);
  okno_(6, 1.8, 1.4);
  okno_(6, 4.2, 0.8);
  okno_(9, 1.6, 1.3);
  okno_(9, 4.6, 1.3);
  okno_(9, 8.4, 2.1, 2.2, 0.1);
  okno_(10, 3.5, 1.3);
  okno_(2, 1.6, 1.2);
  okno_(2, 5, 2, 2.2, 0.1);
  okno_(11, 5, 1.2);
  okno_(11, 14, 1.2);
  // vchod v koutě dvora pod přesahem
  dil(o, 'k', HN, 1.9, 1.08, 0.04, 1.05, 2.15, 0.1, steny[7][0]);
  // ---- valby: obdélník okapu a výška hřebene
  const s = 0.42,
    valba_ = (x0, z0, x1, z1) => {
      const W = x1 - x0,
        H = z1 - z0,
        v = Math.min(W, H) / 2,
        y = OK - 0.12,
        h = y + v * s,
        [A, B] = W > H ? [[x0 + v, h, z0 + v], [x1 - v, h, z0 + v]] : [[x0 + v, h, z0 + v], [x0 + v, h, z1 - v]], // prettier-ignore
        a = [x0, y, z0],
        b = [x1, y, z0],
        c = [x1, y, z1],
        d = [x0, y, z1],
        F = W > H ? [[d, c, B, A], [c, b, B], [b, a, A, B], [a, d, A]] : [[d, c, B], [c, b, A, B], [b, a, A], [a, d, B, A]]; // prettier-ignore
      F.forEach((f, i) => plocha(f, i % 2 ? '#4d5156' : ST));
      plocha([a, b, c, d], '#6b4a34');
      // řady tašek
      for (const f of F)
        for (let j = 1; j < 9; j++) {
          const t = j / 9,
            n = f.length,
            L = f[0].map((q, i) => q + (f[n - 1][i] - q) * t),
            R = f[1].map((q, i) => q + (f[2][i] - q) * t),
            A_ = new THREE.Vector3(...L),
            B_ = new THREE.Vector3(...R),
            m = new THREE.Matrix4()
              .lookAt(B_, A_, new THREE.Vector3(0, 1, 0))
              .setPosition(A_.clone().add(B_).multiplyScalar(0.5));
          dil(o, 'k', '#3b3e42', 0, 0.01, 0, 0.05, 0.03, A_.distanceTo(B_), M.clone().multiply(m));
        }
      for (const [X, Z, w, h_] of [[(x0 + x1) / 2, z0, W, 0.14], [(x0 + x1) / 2, z1, W, 0.14], [x0, (z0 + z1) / 2, 0.14, H], [x1, (z0 + z1) / 2, 0.14, H]]) k('#3a2a22', X, y - 0.02, Z, w + 0.14, 0.2, h_); // prettier-ignore
      return h;
    };
  valba_(-0.6, -0.7, 20.5, 7.7);
  valba_(-2.2, -0.65, 12.8, 15.2);
  // cihlové pilíře krytých koutů
  for (const [x, z] of [[-1.8, 14.7], [12.35, 8.1]]) k(CI, x, OK / 2 - 0.3, z, 0.45, OK + 0.5, 0.45); // prettier-ignore
  k('#a8674e', 0.8, 0.02, 12.5, 5.2, 0.1, 4.6);
  for (const [x, z, y] of [
    [6.1, 1.6, 4.2],
    [5, 7.4, 5.8],
  ]) {
    // prettier-ignore
    k(CI, x, y, z, 0.75, 1.7, 0.6);
    k('#5a5552', x, y + 0.9, z, 0.92, 0.1, 0.78);
  }
}
