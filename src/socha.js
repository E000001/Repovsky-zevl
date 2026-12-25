// ---------- socha Panny Marie: tvary podle pohledů z ulice, počítané z křivek, nic se nestahuje ----------
// Plocha z bodů f(u, v) → [x, y, z, stín]; u obíhá dokola, v jde od spodu nahoru. Stín ztmaví záhyby.
function plocha(o, M, b, nu, nv, f) {
  const P = [],
    S = [],
    I = [];
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i < nu; i++) {
      const [x, y, z, s = 1] = f(i / nu, j / nv);
      P.push(x, y, z);
      S.push(s);
    }
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const a = j * nu + i,
        c = j * nu + ((i + 1) % nu);
      I.push(a, c, a + nu, c, c + nu, a + nu);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setIndex(I);
  g.applyMatrix4(M);
  g.computeVertexNormals();
  const p = g.attributes.position.array,
    n = g.attributes.normal.array,
    c = barva(b);
  o.no ??= [];
  for (const i of I) {
    for (let k = 0; k < 3; k++) {
      o.p.push(p[i * 3 + k]);
      o.no.push(n[i * 3 + k]);
    }
    o.c.push(c.r * S[i], c.g * S[i], c.b * S[i]);
    if (o.e) o.e.push(lesk);
  }
}
// hladký průchod řadou řezů [y, …čísla] pro t 0..1
function rezy(R, t) {
  const q = t * (R.length - 1),
    i = Math.min(R.length - 2, Math.floor(q)),
    k = q - i,
    A = R[Math.max(0, i - 1)],
    B = R[i],
    C = R[i + 1],
    D = R[Math.min(R.length - 1, i + 2)];
  return B.map(
    (b, j) => b + 0.5 * k * (C[j] - A[j] + k * (2 * A[j] - 5 * b + 4 * C[j] - D[j] + k * (3 * (b - C[j]) + D[j] - A[j]))),
  );
}
// tělo z oválných řezů [y, cx, cz, rx, rz, hloubka záhybů]
const zahyb = (a, y, n, t) => Math.abs(Math.sin(a * n * 0.5 + y * t)) * 0.65 + 0.35 * Math.sin(a * (n - 4) - y * t * 1.6);
function telo(o, M, b, nu, nv, R, n = 9, t = 3, uprav) {
  plocha(o, M, b, nu, nv, (u, v) => {
    const [y, cx, cz, rx, rz, h] = rezy(R, v),
      a = u * 2 * Math.PI,
      w = zahyb(a, y, n, t),
      e = uprav ? uprav(a, y) : 0,
      d = w * h + e;
    return [
      cx + Math.sin(a) * (rx + d),
      y,
      cz + Math.cos(a) * (rz + d),
      Math.min(1.12, 1 - Math.min(0.5, h * 17) * (0.85 - w) + e * 4),
    ];
  });
}
// ohnutá trubka z bodů [x, y, z, poloměr, (svislý poloměr)], konce uzavřené
function trubka(o, M, b, B, nu = 7, nv = 6) {
  B = B.map(q => (q.length < 5 ? [...q, q[3]] : q));
  const T = new THREE.Vector3(),
    N = new THREE.Vector3(),
    U = new THREE.Vector3();
  plocha(o, M, b, nu, nv, (u, v) => {
    const q = Math.max(0, Math.min(1, v)),
      p = rezy(B, q),
      d = rezy(B, Math.min(1, q + 0.03)),
      c = rezy(B, Math.max(0, q - 0.03));
    T.set(d[0] - c[0], d[1] - c[1], d[2] - c[2]).normalize();
    N.set(0, 1, 0).addScaledVector(T, -T.y);
    if (N.lengthSq() < 0.02) N.set(0, 0, 1).addScaledVector(T, -T.z);
    N.normalize();
    U.crossVectors(T, N);
    const a = u * 2 * Math.PI,
      r = v == 0 || v == 1 ? 0.25 : 1,
      s = Math.cos(a) * p[3] * r,
      w = -Math.sin(a) * p[4] * r;
    return [p[0] + U.x * s + N.x * w, p[1] + U.y * s + N.y * w, p[2] + U.z * s + N.z * w];
  });
}
const kulicka = (o, M, b, x, y, z, rx, ry, rz, nu = 9, nv = 6) =>
  plocha(o, M, b, nu, nv, (u, v) => {
    const a = u * 2 * Math.PI,
      e = (v - 0.5) * Math.PI;
    return [x + Math.sin(a) * Math.cos(e) * rx, y + Math.sin(e) * ry, z + Math.cos(a) * Math.cos(e) * rz, 0.86 + 0.16 * v];
  });
// hlava s obličejem do +z; ditě má kulatější tváře a kudrny
function hlavaSochy(o, M, b, vlasy, r, dite, nu, nv) {
  const g = (x, y, X, Y, sx, sy) => Math.exp(-(((x - X) / sx) ** 2) - ((y - Y) / sy) ** 2);
  plocha(o, M, b, nu, nv, (u, v) => {
    // hustší síť vpředu, kde je obličej
    const q = u * 2 - 1,
      a = Math.PI * (0.45 * q + 0.55 * q * q * q),
      e = (v - 0.5) * Math.PI,
      x = Math.sin(a) * Math.cos(e),
      y = Math.sin(e),
      z = Math.cos(a) * Math.cos(e);
    let k = 1,
      s = 1;
    if (z > 0) {
      const oci = g(Math.abs(x), y, 0.34, 0.1, 0.17, 0.11),
        usta = g(x, y, 0, -0.47, 0.2, 0.05);
      k +=
        0.26 * g(x, y, 0, -0.12, 0.12, 0.14) + 0.13 * g(x, y, 0, 0.08, 0.1, 0.2) - 0.1 * oci + 0.04 * g(x, y, 0, 0.33, 0.55, 0.1);
      k +=
        0.07 * g(x, y, 0, -0.4, 0.2, 0.05) +
        0.05 * g(x, y, 0, -0.56, 0.17, 0.05) -
        0.06 * usta +
        0.12 * g(x, y, 0, -0.82, 0.25, 0.14);
      if (dite) k += 0.1 * g(Math.abs(x), y, 0.45, -0.3, 0.25, 0.25);
      s -= 0.4 * oci + 0.45 * usta;
    }
    return [x * k * r * (dite ? 0.86 : 0.76), y * r * (dite ? 0.98 : 1.08), z * k * r * 0.88, s];
  });
  plocha(o, M, vlasy, nu, nv, (u, v) => {
    const a = u * 2 * Math.PI,
      e = (v - 0.5) * Math.PI,
      x = Math.sin(a) * Math.cos(e),
      y = Math.sin(e),
      z = Math.cos(a) * Math.cos(e),
      // vlasy ustupují z obličeje, u ženy s pěšinkou
      lic = meze((z - 0.18 - Math.max(0, y - 0.4) * 1.3) * 4, 0, 1),
      vlna = dite
        ? Math.sin(a * 5 + y * 7) * Math.sin(y * 9)
        : Math.sin(a * 9 + y * 6) * 0.6 - 0.8 * Math.exp(-((x / 0.08) ** 2)) * meze(z + 0.6, 0, 1),
      k = (1.13 + vlna * (dite ? 0.07 : 0.035)) * (1 - 0.35 * lic);
    return [x * k * r * (dite ? 0.88 : 0.82), y * k * r * 1.06, z * k * r * 0.93 - 0.05 * r, 0.82 + 0.16 * vlna];
  });
}
function pannaMarie(o) {
  const [x, z, r] = SOCHA,
    Y = vyska(x, z),
    M = new THREE.Matrix4().makeRotationY(r).setPosition(x, Y, z),
    d = (g, b, ...a) => dil(o, g, b, ...a, M),
    na = (X, V, Z, rx = 0, ry = 0, rz = 0) =>
      M.clone().multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(X, V, Z)),
    K0 = '#8f8069',
    K1 = '#a98a5b',
    K2 = '#b89866',
    K3 = '#ab8e60',
    K4 = '#977c53',
    hr = (b, ...a) => komoly(o, b, ...a, M),
    // svitek: válec podél osy Z se spirálou na obou čelech
    svitek = (b, X, V, R, l) => {
      const g = new THREE.CylinderGeometry(R, R, l, 12).rotateX(Math.PI / 2).toNonIndexed();
      dil(o, g, b, X, V, 0, 1, 1, 1, M);
      for (const s of [-1, 1]) {
        const c = l / 2 + 0.005;
        dil(o, new THREE.TorusGeometry(R * 0.72, R * 0.17, 4, 12).toNonIndexed(), b, X, V, s * c, 1, 1, 1, M);
        d('v', K0, X, V, s * c, R * 0.3, 0.001, R * 0.3);
        kulicka(o, M, b, X, V, s * c, R * 0.3, R * 0.3, R * 0.25, 6, 4);
      }
    };
  // stupeň, rozšířený sokl, spodní svitky, dřík s nápisem, stupňovitá římsa
  hr('#8d8470', 1.12, -0.4, 1.12, 0.2);
  hr('#968a72', 0.95, 0.2, 0.93, 0.34);
  hr(K1, 0.76, 0.34, 0.74, 0.62);
  hr(K2, 0.72, 0.62, 0.64, 0.98);
  hr(K1, 0.67, 0.98, 0.64, 1.07);
  for (const s of [-1, 1]) svitek(K1, s * 0.62, 1.2, 0.12, 1.12);
  hr(K2, 0.6, 1.07, 0.52, 1.24);
  hr(K2, 0.52, 1.24, 0.47, 1.48);
  hr(K2, 0.47, 1.48, 0.45, 3.2);
  hr(K1, 0.47, 3.2, 0.52, 3.3);
  hr(K2, 0.47, 3.3, 0.47, 3.5);
  hr(K1, 0.5, 3.5, 0.55, 3.6);
  hr(K2, 0.57, 3.6, 0.65, 3.74);
  hr(K1, 0.67, 3.74, 0.67, 3.84);
  // horní podstavec se svitky
  hr(K2, 0.46, 3.84, 0.44, 4);
  hr(K1, 0.36, 4, 0.31, 4.36);
  for (const s of [-1, 1]) svitek(K2, s * 0.37, 4.22, 0.095, 0.66);
  hr(K2, 0.36, 4.36, 0.34, 4.46);
  // vpadlá pole a vysekaná písmena; nápis je latinské věnování, tady jen naznačený řádky slov
  for (const [S, w] of [[0, 1], [-Math.PI / 2, 0.9], [Math.PI / 2, 0.9]]) {
    const T = na(0, 0, 0, 0, S);
    dil(o, 'k', '#c3a470', 0, 2.35, 0.455, 0.72, 1.55, 0.03, T);
    [[0.16], [0.3, 0.2], [0.2, 0.14, 0.18], [0.24, 0.24], [0.08, 0.2, 0.12], [0.26, 0.26], [0.24], [0.3]].forEach((R, i) => {
      let X = (-R.reduce((a, b) => a + b, 0) - (R.length - 1) * 0.05) / 2;
      for (const l of R) {
        for (let k = 0; k * 0.047 < l; k++) dil(o, 'k', '#6a5333', X + k * 0.047 + 0.02, 2.98 - i * 0.135 - (i > 4) * 0.08, 0.472, k % 3 ? 0.012 : 0.03, (i > 6 ? 0.09 : 0.066) * w, 0.004, T);
        X += l + 0.05;
      }
    });
  } // prettier-ignore
  // držák lampičky na římse
  d('k', '#1f2224', 0.1, 3.86, 0.7, 0.02, 0.34, 0.02);
  d('k', '#1f2224', 0.1, 4.03, 0.7, 0.2, 0.02, 0.02);
  for (const s of [0, 0.2]) d('k', '#1f2224', s, 4.09, 0.7, 0.02, 0.13, 0.02);
  // od paty postavy dolů: oblaka, koule a dva andílci, kteří ji nesou
  const F = na(0, 5.24, 0, 0, 0.08, 0);
  for (const [a, b, c, s, t] of [[0, -0.62, 0.02, 0.33, 0.2], [-0.24, -0.62, 0.12, 0.15, 0.13], [0.25, -0.64, 0.1, 0.16, 0.13], [0.02, -0.63, 0.25, 0.16, 0.12], [0, -0.32, -0.08, 0.27, 0.26], [-0.26, -0.4, -0.1, 0.17, 0.17], [0.27, -0.38, -0.1, 0.17, 0.17], [0, -0.1, -0.02, 0.25, 0.13], [-0.14, -0.47, 0.22, 0.11, 0.1], [0.16, -0.46, 0.2, 0.13, 0.11]])
    kulicka(o, F, K4, a, b, c, s, t, s * 0.85, 10, 7); // prettier-ignore
  kulicka(o, F, K3, 0, -0.27, 0.19, 0.13, 0.13, 0.11, 12, 8);
  hlavaSochy(o, na(-0.02, 4.76, 0.31, 0.1, -0.2, 0.1), K3, K4, 0.075, true, 14, 10);
  for (const s of [-1, 1]) {
    // trup je zavinutý do roušky, nohy visí přes oblak
    trubka(o, F, K3, [[s * 0.3, -0.08, 0.1, 0.05], [s * 0.3, -0.22, 0.08, 0.085], [s * 0.29, -0.34, 0.1, 0.09], [s * 0.27, -0.44, 0.12, 0.08]], 9, 6); // prettier-ignore
    telo(o, F, K2, 18, 6, [[-0.52, s * 0.27, 0.13, 0.1, 0.1, 0.02], [-0.44, s * 0.28, 0.12, 0.105, 0.105, 0.018], [-0.36, s * 0.29, 0.1, 0.095, 0.095, 0.012], [-0.29, s * 0.3, 0.09, 0.08, 0.08, 0.008]], 8, 9); // prettier-ignore
    trubka(o, F, K3, [[s * 0.26, -0.18, 0.12, 0.04], [s * 0.19, -0.2, 0.22, 0.038], [s * 0.1, -0.16, 0.27, 0.032], [s * 0.03, -0.14, 0.27, 0.026]], 7, 6); // prettier-ignore
    kulicka(o, F, K3, s * 0.025, -0.135, 0.275, 0.035, 0.025, 0.03, 7, 5);
    trubka(o, F, K3, [[s * 0.25, -0.5, 0.17, 0.06], [s * 0.2, -0.55, 0.26, 0.055], [s * 0.24, -0.66, 0.27, 0.042], [s * 0.27, -0.74, 0.25, 0.028], [s * 0.28, -0.76, 0.3, 0.026]], 7, 8); // prettier-ignore
    for (let i = 0; i < 4; i++) trubka(o, F, i % 2 ? K4 : K3, [[s * 0.33, -0.2 - i * 0.03, -0.02, 0.02, 0.03], [s * (0.41 - i * 0.01), -0.17 - i * 0.055, -0.07, 0.014, 0.036], [s * (0.48 - i * 0.025), -0.18 - i * 0.07, -0.1, 0.008, 0.016]], 6, 4); // prettier-ignore
    hlavaSochy(o, F.clone().multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-0.35, s * 0.25, -s * 0.2)).setPosition(s * 0.3, -0.03, 0.12)), K3, K4, 0.105, true, 18, 13); // prettier-ignore
  }
  // roucho: přepásané, spodní lem řasený, šikmo přes boky přehozený cíp
  telo(o, F, K3, 40, 26, [
    [-0.12, 0.02, 0.03, 0.2, 0.16, 0.03], [0, 0.03, 0.03, 0.2, 0.165, 0.045], [0.2, 0.045, 0.04, 0.185, 0.155, 0.04], [0.42, 0.045, 0.05, 0.17, 0.145, 0.03],
    [0.62, 0.02, 0.03, 0.155, 0.125, 0.02], [0.78, 0, 0.01, 0.12, 0.1, 0.016], [0.84, -0.005, 0.01, 0.108, 0.09, 0.012], [0.95, -0.015, 0.02, 0.13, 0.115, 0.014],
    [1.04, -0.015, 0, 0.145, 0.095, 0.012], [1.1, -0.012, -0.005, 0.1, 0.07, 0.003], [1.14, -0.01, 0, 0.045, 0.045, 0], [1.2, -0.008, 0.01, 0.04, 0.042, 0],
  ], 11, 3.2, (a, y) => { const h = y - (0.34 - 0.2 * Math.sin(a + 0.3)); return y < 0.78 ? 0.022 * meze(h / 0.05, 0, 1) * meze((0.78 - y) / 0.1, 0, 1) : 0; }); // prettier-ignore
  telo(
    o,
    F,
    K2,
    24,
    4,
    [
      [1.075, -0.012, 0.004, 0.128, 0.094, 0.004],
      [1.09, -0.012, 0.004, 0.125, 0.094, 0.004],
      [1.105, -0.012, 0.002, 0.108, 0.082, 0.004],
      [1.11, -0.012, 0, 0.085, 0.06, 0.002],
    ],
    12,
    2,
  );
  // plášť přes ramena a záda; přední strana mizí v rouchu
  telo(o, F, K4, 34, 14, [
    [0.02, 0, -0.09, 0.2, 0.09, 0.03], [0.2, 0, -0.1, 0.225, 0.1, 0.035], [0.5, 0, -0.09, 0.23, 0.11, 0.035], [0.75, 0, -0.07, 0.215, 0.11, 0.025],
    [0.95, -0.01, -0.05, 0.2, 0.1, 0.014], [1.05, -0.012, -0.03, 0.165, 0.085, 0.008], [1.12, -0.01, -0.02, 0.08, 0.06, 0.004],
  ], 10, 1.2); // prettier-ignore
  for (const [s, V] of [
    [-1, 0.8],
    [1, 0.88],
  ]) {
    // paže v širokém rukávu, z předloktí visí cíp pláště
    trubka(o, F, K3, [[s * 0.12, 1.03, -0.01, 0.06], [s * 0.21, 0.94, 0.01, 0.07], [s * 0.29, V + 0.02, 0.05, 0.065], [s * 0.38, V, 0.12, 0.062, 0.07], [s * 0.44, V + 0.01, 0.17, 0.05, 0.065]], 10, 10); // prettier-ignore
    telo(o, F, K4, 24, 10, [
      [0.3, s * 0.21, -0.02, 0.035, 0.05, 0.015], [0.42, s * 0.235, 0, 0.06, 0.055, 0.028], [0.58, s * 0.265, 0.03, 0.085, 0.06, 0.03], [V - 0.08, s * 0.305, 0.07, 0.105, 0.06, 0.022], [V + 0.03, s * 0.31, 0.08, 0.08, 0.045, 0.008],
    ], 12, 2.5); // prettier-ignore
    trubka(o, F, K3, [[s * 0.42, V + 0.01, 0.16, 0.026], [s * 0.47, V + 0.02, 0.2, 0.023], [s * 0.5, V + 0.03, 0.225, 0.03, 0.018]], 7, 4); // prettier-ignore
    kulicka(o, F, K3, s * 0.515, V + 0.035, 0.235, 0.036, 0.016, 0.034, 8, 5);
    for (let i = 0; i < 4; i++) {
      const a = (s > 0 ? 0.35 : Math.PI - 0.35) + s * (1.5 - i) * -0.16,
        l = [0.075, 0.088, 0.086, 0.068][i],
        X = s * 0.525 + (i - 1.5) * 0.013 * 0.5,
        Z = 0.235 + (i - 1.5) * -0.015;
      trubka(o, F, K3, [[X, V + 0.036, Z, 0.009], [X + Math.cos(a) * l * 0.6, V + 0.05, Z + Math.sin(a) * l * 0.6, 0.008], [X + Math.cos(a) * l, V + 0.045, Z + Math.sin(a) * l, 0.005]], 5, 4); // prettier-ignore
    }
    trubka(o, F, K3, [[s * 0.495, V + 0.045, 0.255, 0.011], [s * 0.515, V + 0.075, 0.275, 0.009], [s * 0.53, V + 0.09, 0.28, 0.005]], 5, 4); // prettier-ignore
  }
  // hlava mírně nakloněná a otočená, vlasy spadají na záda
  hlavaSochy(o, F.clone().multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.1, -0.2, 0.09)).setPosition(-0.01, 1.265, 0.02)), K3, K4, 0.098, false, 28, 20); // prettier-ignore
  trubka(o, F, K4, [[-0.01, 1.28, -0.05, 0.075], [-0.012, 1.17, -0.065, 0.07], [-0.012, 1.06, -0.1, 0.075], [-0.01, 0.94, -0.15, 0.045]], 10, 6); // prettier-ignore
  // svatozář: zlaté hvězdy na tenké obruči
  const zl = '#d8b13c',
    hv = new THREE.OctahedronGeometry(1, 0).toNonIndexed(),
    hvezda = new THREE.BufferGeometry(),
    HP = [];
  for (let i = 0; i < 12; i++)
    for (const s of [1, -1]) {
      const b = k => [Math.sin((k * Math.PI) / 6) * (k % 2 ? 0.42 : 1), Math.cos((k * Math.PI) / 6) * (k % 2 ? 0.42 : 1), 0];
      HP.push(0, 0, s * 0.3, ...b(s > 0 ? i + 1 : i), ...b(s > 0 ? i : i + 1));
    }
  hvezda.setAttribute('position', new THREE.Float32BufferAttribute(HP, 3));
  hvezda.computeVertexNormals();
  const SV = na(0, 6.6, -0.05, -0.06);
  dil(o, new THREE.TorusGeometry(0.27, 0.005, 3, 24).toNonIndexed(), '#8f7430', 0, 0, 0, 1, 1, 1, SV);
  for (let i = 0; i < 15; i++) {
    const a = (i * 2 * Math.PI) / 15;
    dil(o, hvezda, zl, Math.sin(a) * 0.27, Math.cos(a) * 0.27, 0.01, 0.04, 0.04, 0.04, SV);
  }
  // kovaný plůtek na kamenném prahu, truhlíky a lucerny
  const H = 1.62;
  for (let s = 0; s < 4; s++) {
    const S = M.clone().multiply(new THREE.Matrix4().makeRotationY((s * Math.PI) / 2)),
      e = (g, b, ...a) => dil(o, g, b, ...a, S);
    e('k', '#9a9384', 0, 0, H, 2 * H + 0.24, 0.3, 0.24);
    for (const y of [0.32, 0.92]) e('k', '#1f2224', 0, y, H, 2 * H, 0.035, 0.035);
    e('k', '#1f2224', -H, 0.7, H, 0.07, 1.15, 0.07);
    e('s', '#1f2224', -H, 1.31, H, 0.06, 0.06, 0.06);
    for (let i = 1; i < 18; i++) {
      const a = -H + (i * H) / 9;
      e('k', '#1f2224', a, 0.62, H, 0.022, 0.94, 0.022);
      e(hv, '#1f2224', a, 1.13, H, 0.035, 0.08, 0.02);
      // spodní polovina má kované obloučky
      for (const q of [-1, 1])
        dil(
          o,
          'k',
          '#1f2224',
          0,
          0,
          0,
          0.012,
          0.3,
          0.012,
          S.clone().multiply(new THREE.Matrix4().makeRotationZ(q * 0.26).setPosition(a + q * 0.045, 0.62, H)),
        );
    }
  }
  // u paty: truhlík s maceškami, žlutá mísa, bílé svíčky a tmavé lucerny
  const kvet = ['#e8c53a', '#f0ece0', '#6d4a9a', '#8c2f4a'];
  hr2(0.62, 1.22, 0.34, 0.17, '#a04b33');
  hr2(-1.2, 0.55, 0.17, 0.17, '#b8862f');
  hr2(-1.2, -0.35, 0.15, 0.15, '#8d8a80');
  function hr2(X, Z, w, l, b) {
    d('k', b, X, 0.46, Z, w * 1.7, 0.24, l * 1.7);
    d('k', b, X, 0.59, Z, w * 1.9, 0.04, l * 1.9);
    for (let i = 0; i < 9; i++) {
      const a = X + (((i * 0.37) % 1) - 0.5) * w * 1.8,
        c = Z + (((i * 0.61) % 1) - 0.5) * l * 1.8;
      d(hv, '#48703a', a, 0.64, c, 0.07, 0.06, 0.07);
      d(hv, kvet[i % 4], a, 0.69 + (i % 3) * 0.02, c, 0.045, 0.03, 0.045);
    }
  }
  for (const [X, Z, b] of [[0.05, 1.18, '#e9e4d6'], [-0.12, 1.24, '#e9e4d6'], [-0.42, 1.2, '#2a2c2e'], [1.15, 1.2, '#2a2c2e'], [-1.2, 0.1, '#b03328'], [-1.2, 0.92, '#e9e4d6']]) {
    d('v', b, X, 0.43, Z, 0.05, 0.18, 0.05);
    komoly(o, '#3a3c3e', 0.055, 0.52, 0.015, 0.59, M, X, Z);
  } // prettier-ignore
  navesK.push([x, z, 2.1]);
  // opěrná zídka s krycí deskou podél silnice, k jihu se ztrácí do obrubníku, a vyšlapaný chodník za sochou
  const I4 = (x, z, r) => new THREE.Matrix4().makeRotationY(r).setPosition(x, 0, z);
  // hrubé pískovcové kvádry ve dvou řadách, každý jinak dlouhý, předsazený a tmavý
  let sm = 7;
  const nah = () => (sm = (sm * 16807) % 2147483647) / 2147483647,
    PI = ['#75695a', '#80735f', '#695f52', '#8a7a62', '#6f6455', '#7b6e5b'];
  for (let i = 1; i < ZIDKA.length; i++) {
    const [a, b] = [ZIDKA[i - 1], ZIDKA[i]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      r = Math.atan2(-(b[1] - a[1]), b[0] - a[0]),
      na = t => [a[0] + ((b[0] - a[0]) * t) / l, a[1] + ((b[1] - a[1]) * t) / l];
    for (let v = 0; v < 3; v++)
      for (let t = 0; t < l;) {
        const w = Math.min(l - t, (v < 2 ? 0.45 : 1) + nah() * (v < 2 ? 0.6 : 0.9)),
          [X, Z] = na(t + w / 2),
          y = vyska(X, Z),
          h = zidkaV(Z),
          p = nah() * 0.05;
        if (v < 2)
          dil(
            o,
            'k',
            PI[Math.floor(nah() * 6)],
            0,
            v ? y + h * 0.75 : y + h / 4 - 0.2,
            0,
            w - 0.025,
            (v ? h / 2 : h / 2 + 0.4) - 0.02,
            0.3 + p,
            I4(X, Z, r),
          );
        else dil(o, 'k', PI[Math.floor(nah() * 3) + 1], 0, y + h + 0.05 + p * 0.4, 0, w - 0.02, 0.12, 0.44 + p, I4(X, Z, r));
        t += w;
      }
    for (let k = 0; k < 6; k++) {
      const [A, B] = na(((k + 0.5) * l) / 6);
      dil(o, 'k', '#5e5446', 0, vyska(A, B) + zidkaV(B) / 2 - 0.2, 0, l / 6 + 0.02, zidkaV(B) + 0.38, 0.27, I4(A, B, r));
    }
  }
  // hlína s jehličím kolem plůtku a souvislý dlážděný chodník, obojí po terénu
  const koberec = (nu, nv, f) => {
    // f(i, j) → [x, z, převýšení]; barva políčka z g
    const V = (i, j) => {
      const [X, Z, h] = f.bod(i, j);
      return [X, vyska(X, Z) + h, Z];
    };
    for (let i = 0; i < nu; i++)
      for (let j = 0; j < nv; j++) {
        const c = barva(f.b(i, j)),
          Q = [V(i, j), V(i + 1, j), V(i + 1, j + 1), V(i, j + 1)];
        for (const k of [0, 2, 1, 0, 3, 2]) {
          o.p.push(...Q[k]);
          o.no.push(0, 1, 0);
          o.c.push(c.r, c.g, c.b);
          if (o.e) o.e.push(lesk);
        }
      }
  };
  koberec(9, 9, {
    bod: (i, j) => {
      const a = (i / 9 - 0.5) * 4.5,
        c = (j / 9 - 0.5) * 4.3,
        k = i % 9 && j % 9 ? 1 : 0;
      return [
        Math.min(x + 1.72, x + a + k * 0.1 * Math.sin(i * 7 + j * 3)),
        z + c + k * 0.1 * Math.sin(i * 3 + j * 5),
        k ? 0.12 : -0.05,
      ];
    },
    b: (i, j) => ['#54402f', '#5d4430', '#4d3b2c', '#50492f'][(i * 5 + j * 7) % 4],
  });
  const CH = [];
  for (let i = 1; i < CHODN.length; i++) {
    const [a, b] = [CHODN[i - 1], CHODN[i]],
      n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.45);
    for (let k = i > 1 ? 1 : 0; k <= n; k++) CH.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
  }
  koberec(CH.length - 1, 5, {
    bod: (i, j) => {
      const [A, B] = [CH[Math.max(0, i - 2)], CH[Math.min(CH.length - 1, i + 2)]],
        l = Math.hypot(B[0] - A[0], B[1] - A[1]),
        q = [0.72, 0.62, 0.2, -0.2, -0.62, -0.72][j];
      return [CH[i][0] + ((B[1] - A[1]) / l) * q, CH[i][1] - ((B[0] - A[0]) / l) * q, j % 5 ? 0.09 : -0.06];
    },
    b: (i, j) => (j % 4 ? ['#857d71', '#7d766b', '#8b8377'][(i * 2 + j) % 3] : '#7d776c'),
  });
  // sedmikrásky v trávě mezi zídkou, sochou a chodníkem
  for (let i = 0; i < 90; i++) {
    const X = 114.5 + nah() * 7,
      Z = -343 + nah() * 29;
    if (Math.abs(X - x) < 2.3 && Math.abs(Z - z) < 2.3) continue;
    if (CH.some(q => Math.hypot(q[0] - X, q[1] - Z) < 0.85)) continue;
    dil(o, hv, i % 6 ? '#f3f1ea' : '#e6c93c', X, vyska(X, Z) + 0.07, Z, 0.035, 0.018, 0.035, new THREE.Matrix4());
  }
}
