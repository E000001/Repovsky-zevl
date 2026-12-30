// ---------- čp. 3: bílý dům s hnědou mansardou a obloukovým vikýřem, vlevo delší hala ----------
// Půdorys a výšky z dat ČÚZK (CC BY 4.0), vzhled podle pohledu z ulice jen jako předloha pro oči. Vybledlý nápis zůstal bez textu.
STAV[18] = [];
function cp3(o) {
  // osy uličního průčelí: u zleva (od severu) doprava, w dovnitř domu, y nad zemí
  const { l, M } = celo([171.5, -318], [170.3, -291.1], D.domy[18][1]),
    k = (b, ...a) => dil(o, 'k', b, ...a, M),
    BI = '#e9e8e3',
    KREM = '#d8cca6',
    STR = '#5b453e',
    HNE = '#3d2b24',
    U = l - 12, // tady začíná mansardový dům
    // rovinný mnohoúhelník [u, y, w], líc otočí podle směru ven
    plocha = (P, ven, b) => {
      const V = P.map(([u, y, w]) => new THREE.Vector3(u, y, -w)),
        n = V[1].clone().sub(V[0]).cross(V[2].clone().sub(V[0]));
      if (n.x * ven[0] + n.y * ven[1] - n.z * ven[2] < 0) V.reverse();
      const p = [];
      for (let i = 2; i < V.length; i++) for (const q of [V[0], V[i - 1], V[i]]) p.push(q.x, q.y, q.z);
      dil(o, geo(p), b, 0, 0, 0, 1, 1, 1, M);
    },
    NAH = [0, 1, 0],
    // drážky plechu: úzké pruhy kousek nad střechou
    drazky = (A, B, C, D_, n, ven) => {
      const f = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t),
        h = q => [q[0] + ven[0] * 0.03, q[1] + 0.03, q[2] + ven[2] * 0.03];
      for (let i = 1; i < n; i++) {
        const t = i / n,
          d = 0.018 / n;
        plocha([f(A, B, t - d * 3), f(A, B, t + d * 3), f(D_, C, t + d * 3), f(D_, C, t - d * 3)].map(h), ven, '#4a3833');
      }
    },
    svah = (P, n, ven = NAH) => {
      plocha(P, ven, STR);
      if (n) drazky(...P, n, ven);
    },
    zed = (P, ven) => plocha(P, ven, BI),
    stena = (u0, w0, u1, w1, y, ven) => zed([[u0, -0.6, w0], [u1, -0.6, w1], [u1, y, w1], [u0, y, w0]], ven); // prettier-ignore
  // ---- hala
  const H0 = 0.9,
    HL = 15.3,
    HR = 5.6;
  stena(H0, 0, U, 0, 5.7, [0, 0, -1]);
  stena(H0, HL, U, HL, 4.1, [0, 0, 1]);
  for (const [u, s] of [[H0, -1], [U, 1]]) zed([[u, -0.6, 0], [u, -0.6, HL], [u, 4.1, HL], [u, 7.8, HR], [u, 5.7, 0]], [s, 0, 0]); // prettier-ignore
  svah([[H0 - 0.1, 5.55, -0.45], [U, 5.55, -0.45], [U, 7.85, HR], [H0 - 0.1, 7.85, HR]], 20); // prettier-ignore
  svah([[H0 - 0.1, 7.85, HR], [U, 7.85, HR], [U, 4, HL + 0.4], [H0 - 0.1, 4, HL + 0.4]], 0); // prettier-ignore
  k(KREM, (H0 + U) / 2, 5.35, 0.1, U - H0, 0.3, 0.22);
  for (const u of [2.9, 8.8, 12.4]) {
    oknoN(o, M, u, 1.2, 1.2, 1.7, HNE);
    k('#b9b6ad', u, 1.15, 0.08, 1.4, 0.07, 0.2);
  }
  for (const u of [12.2, 13.2, U + 0.9]) {
    k('#f2f1ec', u, 3.45, 0.03, 0.56, 0.56, 0.06);
    for (let i = 0; i < 5; i++) k('#c4c2bb', u, 3.26 + i * 0.095, 0.065, 0.48, 0.03, 0.02);
  }
  // oprýskaná omítka: nepravidelné skvrny jen nad chodníkem a pod okny
  for (const [u, y, a, b] of [[1.5, 0.75, 0.7, 0.3], [1.3, 0.6, 0.4, 0.35], [4.6, 0.7, 0.9, 0.2], [5.1, 0.6, 0.5, 0.25], [8.1, 0.75, 0.5, 0.2], [8.7, 0.7, 1, 0.22], [9.1, 0.88, 0.6, 0.16], [10.3, 0.85, 0.7, 0.26], [10.6, 0.68, 0.4, 0.3], [11.9, 0.75, 0.6, 0.2], [12.7, 0.95, 0.9, 0.12], [11.6, 0.25, 0.7, 0.14], [13.4, 0.25, 0.7, 0.18], [U + 0.6, 0.75, 0.9, 0.16]]) k('#c2a68b', u, y, 0.005, a, b, 0.02); // prettier-ignore
  k('#dfe0cc', (H0 + U) / 2, 0.2, 0.003, U - H0, 0.5, 0.02);
  // ---- severní přístavek s pultovou střechou, na rohu vyzděná bílá atika
  const SV = [[-3.6, 0.35], [H0, 0], [H0, 8.9], [-3.5, 8.9]]; // prettier-ignore
  stena(...SV[0], ...SV[1], 5.4, [0, 0, -1]);
  stena(...SV[0], ...SV[3], 4.9, [-1, 0, 0]);
  stena(...SV[3], ...SV[2], 5.4, [0, 0, 1]);
  zed([[-3.6, 4.8, 0.35], [H0, 4.8, 0], [H0, 6.5, 0], [-3.6, 4.9, 0.35]], [0, 0, -1]); // prettier-ignore
  zed([[-3.5, 4.8, 8.9], [H0, 4.8, 8.9], [H0, 6.5, 8.9], [-3.5, 4.9, 8.9]], [0, 0, 1]); // prettier-ignore
  svah([[-3.8, 4.95, 0], [-3.7, 4.95, 9.1], [H0, 6.55, 9.1], [H0, 6.55, -0.2]], 0); // prettier-ignore
  k(BI, 0.7, 3.4, 0.05, 0.5, 8, 0.7);
  k(BI, 0.7, 6.4, -0.9, 0.35, 1.8, 1.8);
  k('#cfcdc6', 0.7, 7.44, 0.05, 0.62, 0.1, 0.82);
  for (const [u, a, y] of [
    [-0.3, 1.6, 6.9],
    [-1.8, 1.6, 6.3],
    [-3.1, 1.2, 5.6],
  ]) {
    // prettier-ignore
    k(BI, u, y - 0.9, -0.15, a, 1.8, 0.3);
    k('#6d5a50', u, y + 0.04, -0.15, a + 0.08, 0.08, 0.42);
  }
  // ---- mansardový dům: strmá a nad ní skoro plochá část střechy
  const G = 10.7,
    E = 5.3,
    Z = 7;
  stena(U, 0, l, 0, E, [0, 0, -1]);
  stena(U, G, l, G, E, [0, 0, 1]);
  stena(l, 0, l, G, E, [1, 0, 0]);
  zed([[U, 4, 0], [U, 4, G], [U, E, G], [U, Z, G - 1.3], [U, Z, 1.3], [U, E, 0]], [-1, 0, 0]); // prettier-ignore
  const e0 = -0.45,
    e1 = G + 0.45,
    s1 = l + 0.45,
    b0 = 1.2,
    b1 = G - 1.2,
    bs = l - 1.2;
  svah([[U, E, e0], [s1, E, e0], [bs, Z, b0], [U, Z, b0]], 20, [0, 0.6, -0.8]); // prettier-ignore
  svah([[s1, E, e0], [s1, E, e1], [bs, Z, b1], [bs, Z, b0]], 18, [0.8, 0.6, 0]); // prettier-ignore
  svah([[U, E, e1], [s1, E, e1], [bs, Z, b1], [U, Z, b1]], 0, [0, 0.6, 0.8]); // prettier-ignore
  const h0 = [U + 3.5, 7.75, 5.4],
    h1 = [bs - 4, 7.75, 5.4];
  svah([[U, Z, b0], [bs, Z, b0], h1, h0], 0);
  svah([[U, Z, b1], [bs, Z, b1], h1, h0], 0);
  svah([[bs, Z, b0], [bs, Z, b1], h1], 0);
  svah([[U, Z, b0], [U, Z, b1], h0], 0);
  // podhled, krémová římsa a hnědý sokl kolem nároží
  const S_ = M.clone().multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2).setPosition(l, 0, 0)); // jižní stěna, x dovnitř
  for (const [y, v, t, c] of [
    [E - 0.12, 0.2, 0.42, KREM],
    [E - 0.36, 0.3, 0.22, KREM],
    [E - 0.95, 0.13, 0.12, KREM],
    [0.05, 1.1, 0.06, '#594037'],
  ]) {
    // prettier-ignore
    k(c, (U + l + t) / 2, y, t / 2, l - U + t, v, t);
    dil(o, 'k', c, G / 2, y, t / 2, G, v, t, S_);
  }
  k('#4a3530', (U + s1) / 2, E - 0.02, -e0, s1 - U, 0.12, 0.12); // žlab
  k(HNE, U + 0.1, 2.6, 0.14, 0.13, 5.2, 0.13);
  k(BI, l - 6.45, 2.45, 0.035, 4.1, 3.7, 0.07);
  k(BI, l - 6.45, 4.7, 0.035, 4.1, 0.5, 0.07);
  k('#dedcd3', l - 6.5, 4.7, 0.07, 3.2, 0.4, 0.02); // vybledlé pole po nápisu
  k(KREM, l - 6.45, E - 0.95, 0.1, 4.2, 0.13, 0.2);
  k('#594037', l - 6.45, 0.05, 0.06, 4.1, 1.1, 0.12);
  for (const u of [l - 9.6, l - 5.95]) {
    oknoN(o, M, u, 1.25, 1.4, 1.75, '#33241f', 1);
    k('#b9b6ad', u, 1.2, 0.1, 1.55, 0.06, 0.26);
    for (let i = 0; i < 9; i++) k('#74818a', u - 0.52 + i * 0.13, 2.1, 0.105, 0.025, 1.5, 0.01); // svislé žaluzie
  }
  // vchod: křídlo s bočním sklem a nadsvětlíkem, oblouková plechová stříška, schod, schránka
  const d = l - 2.75;
  k('#33241f', d, 1.6, 0.05, 1.6, 3.15, 0.14);
  k('#39454d', d, 2.72, 0.1, 1.4, 0.72, 0.1);
  k('#4a352b', d - 0.2, 1.15, 0.1, 0.98, 2.15, 0.1);
  k('#39454d', d - 0.2, 1.6, 0.13, 0.72, 1.05, 0.08);
  k('#39454d', d + 0.53, 1.15, 0.1, 0.28, 2.05, 0.1);
  k('#c9c4b4', d + 0.2, 1.15, 0.19, 0.05, 0.2, 0.06);
  k('#a5a299', d, 0.08, 0.35, 1.9, 0.22, 0.7);
  for (let i = 0; i < 12; i++) {
    const a = ((i + 0.5) / 12 - 0.5) * 1.15,
      R = 2.48,
      T = M.clone().multiply(new THREE.Matrix4().makeRotationZ(-a).setPosition(d, 3.68 - R, 0.45));
    dil(o, 'k', '#cbc3a8', 0, R, 0, 0.25, 0.04, 0.95, T);
    dil(o, 'k', '#8d8573', 0, R - 0.02, 0.47, 0.25, 0.09, 0.03, T);
  }
  for (const s of [-1, 1]) k('#8d8573', d + s * 1.3, 3.26, 0.45, 0.04, 0.05, 0.95);
  k('#1f2122', l - 0.7, 2.15, 0.2, 0.24, 0.42, 0.24);
  k('#1f2122', l - 0.7, 2.4, 0.12, 0.08, 0.08, 0.3);
  k('#e6dfb8', l - 0.6, 4, 0.1, 0.4, 0.5, 0.06);
  // boční stěna k vratům
  oknoN(o, S_, 5.2, 1.6, 0.8, 1.1, HNE, 1);
  // ---- vikýř s obloukovým štítem nad pravým oknem
  const v = l - 6.6,
    obl = new THREE.CylinderGeometry(1, 1, 1, 14, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).toNonIndexed();
  k(KREM, v, 6.35, -0.85, 1.75, 1.9, 1.9);
  dil(o, obl, KREM, v, 7.3, -0.85, 0.87, 0.72, 1.9, M);
  dil(o, obl, '#e4dabb', v, 7.3, 0.13, 0.98, 0.86, 0.14, M);
  dil(o, obl, KREM, v, 7.3, 0.17, 0.74, 0.62, 0.14, M);
  for (const s of [-1, 1]) k('#e4dabb', v + s * 0.72, 6.35, 0.13, 0.34, 1.9, 0.16);
  k('#e4dabb', v, 7.3, 0.16, 2.1, 0.13, 0.3);
  k('#d8cca6', v, 5.42, 0.16, 2.1, 0.13, 0.34);
  k('#2b3034', v, 6.35, 0.12, 0.8, 1.6, 0.06);
  k('#cfcabb', v - 0.02, 6.35, 0.16, 0.05, 1.6, 0.06);
  // střešní okna ve strmé části a komíny
  for (const u of [l - 9.7, l - 3.4]) {
    const T = M.clone().multiply(new THREE.Matrix4().makeRotationX(0.8).setPosition(u, 6.2, -0.4));
    dil(o, 'k', '#3f332f', 0, 0.05, 0, 0.85, 0.14, 1.05, T);
    dil(o, 'k', '#a9bac4', 0, 0.12, 0, 0.66, 0.06, 0.84, T);
  }
  for (const [u, w, y, a] of [
    [l - 8.6, 5.4, 8.3, 1.5],
    [4.8, 11, 7, 0.6],
    [9.4, 11, 7, 1.6],
  ]) {
    // prettier-ignore
    k('#b9a78e', u, y - 0.5, -w, a, 1.9, 0.6);
    k('#8b857a', u, y + 0.5, -w, a + 0.14, 0.12, 0.74);
  }
  // tmavé oplechování hřebene mansardy a zavlnění na patě vikýře
  k('#3b302c', (U + bs) / 2, Z + 0.05, -b0, bs - U + 0.1, 0.1, 0.16);
  for (const q of [-1, 1]) dil(o, 'v', '#e4dabb', v + q * 1.05, 5.56, 0.1, 0.22, 0.22, 0.3, M);
  // chodník s obrubníkem podle terénu a plechový poklop
  const D0 = D.domy[18][1],
    zemU = (u, w) => {
      const q = new THREE.Vector3(u, 0, w).applyMatrix4(M);
      return vyska(q.x, q.z) - D0;
    };
  for (let u = H0 + 0.5; u < l; u++) {
    k('#a39d92', u, zemU(u, 0.8) - 0.1, 0.8, 1.02, 0.3, 1.6);
    k('#b7b2a7', u, zemU(u, 1.65) - 0.1, 1.65, 0.97, 0.3, 0.14);
  }
  k('#6f5145', l - 5.7, zemU(l - 5.7, 0.9) + 0.06, 0.9, 1.5, 0.03, 0.9);
  // dvě černé popelnice u nároží
  for (const w of [1, 1.75]) {
    dil(o, 'k', '#262a29', w, 0.62, 0.55, 0.58, 1, 0.62, S_);
    dil(o, 'k', '#1b1e1d', w, 1.15, 0.55, 0.64, 0.08, 0.7, S_);
    const q = new THREE.Vector3(w, 0, 0.55).applyMatrix4(S_);
    navesK.push([q.x, q.z, 0.35]);
  }
}
