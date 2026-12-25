// ---------- čp. 186: bílá vila s osmibokou věží, arkádou a bazénovou halou ----------
// Půdorys z RÚIAN, střechy podle ortofota, vzhled podle fotky od obyvatele (jen předloha pro oči).
// Místní osy: x od severu k jihu podél západního průčelí, y nahoru, z ven na západ.
const VILA = 201,
  VIB = [394.48, -124.97, Math.atan2(-0.975, -0.226)];
STAV[VILA] = [...VIB, 15.1, 15.1, 2.8, 6.2, 13.7];
const vilaB = (x, z) => [VIB[0] - 0.226 * x - 0.975 * z, VIB[1] + 0.975 * x - 0.226 * z];
function vilaData() {
  const p = [];
  for (const [x, z] of [[0, 0], [0, -15.1], [15.1, -15.1], [15.1, 0], [9.9, 0], [9, 1.5], [7.5, 2.1], [6, 1.5], [5.2, 0]]) p.push(...vilaB(x, z)); // prettier-ignore
  D.domy[VILA][4] = p;
  // co na snímku patří k domu, bazénu a terase, není keř ani strom
  const pryc = q => {
    const a = q[0] - VIB[0],
      b = q[1] - VIB[1],
      x = -0.226 * a + 0.975 * b,
      z = -0.975 * a - 0.226 * b;
    return (x > -21 && x < 25.5 && z > -16.5 && z < 5.4) || (x > 24 && x < 42 && z > -17 && z < -2);
  };
  D.kere = D.kere.filter(q => !pryc(q));
  D.stromy = D.stromy.filter(q => !pryc(q));
  // jehličnany před terasou podle fotky a ortofota
  for (const [x, z, h] of [[-1.5, 7.4, 3.6], [3.2, 7, 3.2], [13.4, 7.2, 3.4], [21, 1.6, 3.4], [25, 0.4, 2.8]]) {
    const q = vilaB(x, z);
    D.stromy.push([...q, h, h * 0.24, 0x3d5636, 1]);
  } // prettier-ignore
}
function vila({ o, poly, komin, mat, k }) {
  const M = new THREE.Matrix4().makeRotationY(VIB[2]).setPosition(VIB[0], D.domy[VILA][1], VIB[1]),
    BI = '#efeeea',
    TA = '#b4583a',
    OK = '#f3f2ee',
    SK = '#3f4d57',
    PA = Math.PI,
    // plocha s lícem ven: n je směr ven v souřadnicích matice
    po = (m, P, n, b, t) => {
      const [A, B, C] = P.map(q => new THREE.Vector3(...q)),
        N = B.clone().sub(A).cross(C.clone().sub(A));
      poly(m, N.dot(new THREE.Vector3(...n)) < 0 ? [...P].reverse() : P, b, t);
    },
    zed = (m, x0, x1, y0, y1, b = BI) => po(m, [[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]], [0, 0, 1], b), // prettier-ignore
    // okno s půlkruhem nahoře: x střed, y spodek, h výška rovné části
    obl = (m, x, y, w, h, dv = 0) => {
      const T = (r, z, b, d) => {
        const P = [[x - r, y + d, z], [x + r, y + d, z]]; // prettier-ignore
        for (let i = 0; i <= 8; i++) P.push([x + r * Math.cos((i / 8) * PA), y + h + r * Math.sin((i / 8) * PA), z]);
        po(m, P, [0, 0, 1], b);
      };
      T(w / 2 + 0.13, 0.03, '#dcdad3', dv ? 0 : -0.1);
      T(w / 2, 0.045, OK, 0);
      T(w / 2 - 0.09, 0.06, SK, 0.09);
      k(m, OK, x, y + h / 2 + w * 0.22, 0.07, 0.09, h + w * 0.44, 0.05);
      k(m, OK, x, y + h, 0.07, w - 0.08, 0.08, 0.05);
      for (const s of [-1, 1]) {
        k(m, OK, x + s * w * 0.24, y + h / 2, 0.07, 0.035, h, 0.04);
        k(m, '#9fb1ba', x + s * w * 0.25, y + h * 0.62, 0.062, w * 0.3, h * 0.55, 0.01);
      }
      if (!dv) k(m, '#d8d5cc', x, y - 0.08, 0.1, w + 0.3, 0.07, 0.24);
    },
    // stěna s oblouky: [střed, poloměr, výška paty]
    arkada = (m, L, H, A, b = BI) => {
      let x = 0;
      for (const [s, r, y] of A) {
        zed(m, x, s - r, -0.6, H, b);
        for (let i = 0; i < 10; i++) {
          const f = j => [s - r * Math.cos((j / 10) * PA), y + r * Math.sin((j / 10) * PA)],
            [a, c] = [f(i), f(i + 1)];
          po(m, [[...a, 0], [...c, 0], [c[0], H, 0], [a[0], H, 0]], [0, 0, 1], b); // prettier-ignore
          // ostění oblouku
          po(m, [[...a, 0], [...c, 0], [...c, -0.4], [...a, -0.4]], [s - (a[0] + c[0]) / 2, y - (a[1] + c[1]) / 2, 0], '#dedcd6'); // prettier-ignore
        }
        for (const e of [-1, 1]) po(m, [[s + e * r, -0.6, 0], [s + e * r, y, 0], [s + e * r, y, -0.4], [s + e * r, -0.6, -0.4]], [-e, 0, 0], '#dedcd6'); // prettier-ignore
        x = s + r;
      }
      zed(m, x, L, -0.6, H, b);
    },
    // vikýř s valbou: m stojí na střeše čelem ven, D délka hřebene do střechy
    vikyr = (m, W, y0, y1, D_, e = 0.4, s = 0.95, zad = 0) => {
      zed(m, 0, W, y0, y1);
      for (const [x, n] of [[0, -1], [W, 1]]) po(m, [[x, y0, 0], [x, y0, -D_], [x, y1, -D_], [x, y1, 0]], [n, 0, 0], BI); // prettier-ignore
      const h = y1 + (W / 2 + e) * s,
        A = [-e, y1, e],
        B = [W + e, y1, e],
        R = [W / 2, h, -W / 2],
        zz = zad ? -D_ - e : -D_ - 2.5,
        Z = [W / 2, h, zad ? -D_ + W / 2 : zz];
      po(m, [A, B, R], [0, 1, 1], TA, 'd');
      po(m, [A, R, Z, [-e, y1, zz]], [-1, 1, 0], TA, 'd');
      po(m, [B, R, Z, [W + e, y1, zz]], [1, 1, 0], TA, 'd');
      if (zad) {
        po(m, [[0, y0, -D_], [W, y0, -D_], [W, y1, -D_], [0, y1, -D_]], [0, 0, -1], BI); // prettier-ignore
        po(m, [[-e, y1, zz], [W + e, y1, zz], Z], [0, 1, -1], TA, 'd');
      }
      k(m, BI, W / 2, y1 - 0.05, e / 2, W + 2 * e, 0.24, e + 0.1);
      for (const x of [-e / 2, W + e / 2]) k(m, BI, x, y1 - 0.05, -D_ / 2, e + 0.06, 0.24, D_ + 0.6);
    };
  // ---- přízemí
  const W = 15.1,
    S = [M, mat(M, W, 0, 0, PA / 2), mat(M, W, 0, -W, PA), mat(M, 0, 0, -W, -PA / 2)],
    ok = 3.4,
    e = 0.55,
    vr = 10.9,
    sk = (vr - ok) / (W / 2 + e);
  for (const m of S) {
    zed(m, 0, W, -0.8, ok);
    k(m, '#cfccc4', W / 2, 0.1, 0.02, W, 0.7, 0.05);
    k(m, BI, W / 2, ok - 0.08, e / 2, W + 2 * e, 0.26, e + 0.05);
  }
  // ---- jehlanová střecha, jihozápadní roh je vyříznutý pro terasu v patře
  {
    const T = [W / 2, vr, -W / 2],
      z1 = -4.6,
      x1 = 9.9,
      yz = z => ok + (e - z) * sk,
      r = W + e + z1 - e; // kde řez protne nároží
    po(M, [[-e, ok, e], [x1, ok, e], [x1, yz(z1), z1], [r, yz(z1), z1], T], [0, 1, 1], TA, 'd'); // prettier-ignore
    po(M, [[W + e, ok, z1], [W + e, ok, -W - e], T, [r, yz(z1), z1]], [1, 1, 0], TA, 'd'); // prettier-ignore
    po(M, [[W + e, ok, -W - e], [-e, ok, -W - e], T], [0, 1, -1], TA, 'd'); // prettier-ignore
    po(M, [[-e, ok, -W - e], [-e, ok, e], T], [-1, 1, 0], TA, 'd'); // prettier-ignore
    // zdi v řezu střechy
    po(M, [[x1, ok, e], [x1, ok, z1], [x1, yz(z1), z1]], [1, 0, 0], BI); // prettier-ignore
    po(M, [[r, yz(z1), z1], [r, ok, z1], [W + e, ok, z1]], [0, 0, 1], BI); // prettier-ignore
    // hřebenáče
    for (const [a, b] of [[-e, e], [W + e, -W - e], [-e, -W - e]]) {
      const A = new THREE.Vector3(a, ok, b),
        B = new THREE.Vector3(...T),
        m = new THREE.Matrix4().lookAt(B, A, new THREE.Vector3(0, 1, 0)).setPosition(A.clone().add(B).multiplyScalar(0.5));
      dil(o, 'k', '#9c4c33', 0, 0.02, 0, 0.24, 0.12, A.distanceTo(B), M.clone().multiply(m));
    } // prettier-ignore
    dil(o, 'v', '#6e7478', W / 2, vr + 0.6, -W / 2, 0.05, 1.3, 0.05, M);
    // střešní okna
    const st = (x, z) => {
      const m = M.clone().multiply(new THREE.Matrix4().makeRotationX(Math.atan(sk)).setPosition(x, yz(z) + 0.03, z));
      k(m, '#4a4038', 0, 0, 0, 1.5, 0.12, 1.1);
      k(m, '#51626e', 0, 0.05, 0, 1.24, 0.08, 0.86);
    };
    st(3.6, -1.9);
  }
  // terasa v patře: podlaha, taškový límec, truhlíky s květinami
  {
    k(M, '#a9a7a1', 12.5, ok + 0.02, -2.2, 5.2, 0.1, 4.7);
    const y = ok + 0.75;
    po(M, [[9.9, ok, e], [W + e, ok, e], [W - 0.25, y, -0.25], [9.9, y, -0.25]], [0, 1, 1], TA, 'd'); // prettier-ignore
    po(M, [[W + e, ok, e], [W + e, ok, -4.6], [W - 0.25, y, -4.6], [W - 0.25, y, -0.25]], [1, 1, 0], TA, 'd'); // prettier-ignore
    k(M, BI, 12.4, ok + 0.4, -0.35, 5, 0.8, 0.2);
    k(M, BI, W - 0.35, ok + 0.4, -2.4, 0.2, 0.8, 4.3);
    for (let i = 0; i < 9; i++) {
      k(M, '#4f7038', 10.3 + i * 0.52, ok + 0.93, -0.3, 0.48, 0.24, 0.34);
      if (i % 3) k(M, i % 2 ? '#c2304a' : '#d9566a', 10.3 + i * 0.52, ok + 1.02, -0.16, 0.34, 0.2, 0.22);
    }
  }
  // ---- vikýře: jihozápadní pokoj nad terasou, severní, východní a severovýchodní
  {
    const V = mat(M, 9.9, 0, -2.3);
    vikyr(V, 4.3, ok, 6.3, 5.4, 0.4, 0.95, 1);
    obl(V, 1.2, 3.65, 1.05, 1.5, 1);
    obl(V, 3, 4.4, 1.15, 0.9);
    const N = mat(S[3], 5.2, 0, -0.35);
    vikyr(N, 4.7, ok, 6.2, 3.4);
    for (const x of [1.4, 3.3]) obl(N, x, 4.2, 1.1, 1);
    const E = mat(S[2], 5.2, 0, -0.5);
    vikyr(E, 4.7, ok, 6.2, 3.4);
    for (const x of [1.4, 3.3]) obl(E, x, 4.2, 1.1, 1);
  }
  // ---- osmiboká věž
  {
    const cx = 7.55,
      cz = -0.35,
      R = 2.62,
      H = 6.55,
      Rs = 3.1,
      vv = 11.7,
      b = (i, r) => [cx + r * Math.sin(((i + 0.5) / 4) * PA), cz + r * Math.cos(((i + 0.5) / 4) * PA)];
    for (let i = 0; i < 8; i++) {
      const [a, c] = [b(i - 1, R), b(i, R)],
        w = Math.hypot(c[0] - a[0], c[1] - a[1]),
        m = mat(M, a[0], 0, a[1], (i / 4) * PA),
        [p, q] = [b(i - 1, Rs), b(i, Rs)],
        n = [Math.sin((i / 4) * PA), 0.4, Math.cos((i / 4) * PA)];
      zed(m, 0, w, -0.8, H);
      k(m, '#cfccc4', w / 2, 0.1, 0.02, w + 0.02, 0.7, 0.05);
      k(m, BI, w / 2, H - 0.05, 0.14, w + 0.34, 0.3, 0.42);
      po(M, [[p[0], H, p[1]], [q[0], H, q[1]], [cx, vv, cz]], n, TA, 'd'); // prettier-ignore
      if (i < 2 || i == 7) {
        obl(m, w / 2, 4.15, 1.2, 1.15);
        if (i) obl(m, w / 2, 0.95, 1.2, 1.35);
        else obl(m, w / 2, 0.15, 1.35, 1.95, 1);
      }
    }
    dil(o, 'v', '#6e7478', cx, vv + 0.35, cz, 0.05, 1, 0.05, M);
    dil(o, 'v', '#b4532f', cx, vv, cz, 0.16, 0.3, 0.16, M);
  }
  for (const x of [2.1, 4]) obl(M, x, 0.85, 1.3, 1.35);
  obl(M, 11.1, 0.9, 1.25, 1.35);
  obl(M, 13.6, 0.1, 1.2, 2.1, 1);
  for (const x of [3, 6.5, 10.5]) obl(S[2], x, 0.9, 1.25, 1.3);
  for (const x of [2.8, 12.2]) obl(S[3], x, 0.9, 1.25, 1.3);
  // svítidla a svody
  for (const x of [5, 12.4]) k(M, '#3a3d3f', x, 2.2, 0.12, 0.16, 0.34, 0.2);
  for (const x of [0.25, 10.3]) dil(o, 'v', '#8b5a44', x, ok / 2, 0.09, 0.05, ok, 0.05, M);
  komin(M, 8.9, 9.7, -3.4, '#a8573a');
  k(M, '#a8573a', 8.9, 8.4, -3.4, 0.75, 1.6, 0.6);
  // ---- arkáda na jihu: kryté stání s valbou, na západ čtyři oblouky, první prosklený
  {
    const L = 8.5,
      G = 8.6,
      A = mat(M, W, 0, -6.1),
      Q = [A, mat(A, L, 0, 0, PA / 2), mat(A, L, 0, -G, PA)],
      h = 3.3,
      v = 5.7,
      f = 0.5;
    arkada(Q[0], L, h, [[1.1, 0.85, 1.75], [3.2, 0.9, 1.75], [5.3, 0.9, 1.75], [7.4, 0.9, 1.75]]); // prettier-ignore
    arkada(Q[1], G, h, [[2.3, 1.75, 1.2], [6.3, 1.75, 1.2]]); // prettier-ignore
    zed(Q[2], 0, L, -0.6, h);
    po(mat(A, 0, 0, 0), [[0.3, 0, -0.25], [1.9, 0, -0.25], [1.9, 2.6, -0.25], [0.3, 2.6, -0.25]], [0, 0, 1], SK); // prettier-ignore
    for (const x of [0.7, 1.1, 1.5]) k(A, OK, x, 1.3, -0.22, 0.06, 2.6, 0.05);
    k(A, OK, 1.1, 1.75, -0.22, 1.7, 0.07, 0.05);
    // zábradlí mezi oblouky a vnitřek stěn
    for (const x of [3.2, 5.3]) {
      k(A, BI, x, 0.92, -0.2, 1.8, 0.1, 0.24);
      for (let i = 0; i < 7; i++) dil(o, 'v', BI, x - 0.75 + i * 0.25, 0.46, -0.2, 0.06, 0.86, 0.06, A);
    }
    po(Q[2], [[0, -0.6, -0.3], [L, -0.6, -0.3], [L, h, -0.3], [0, h, -0.3]], [0, 0, -1], '#d5d3cc'); // prettier-ignore
    k(A, '#d9d7d0', L / 2, h - 0.1, -G / 2, L, 0.12, G);
    k(A, '#b9a78e', L / 2, 0.02, -G / 2, L, 0.1, G);
    const a = [-0.3, h, f],
      b = [L + f, h, f],
      c = [L + f, h, -G - f],
      d = [-0.3, h, -G - f],
      p = [L / 2, v, -L / 2 - 0.2],
      q = [L / 2, v, -G + L / 2 - 0.1];
    po(A, [a, b, p], [0, 1, 1], TA, 'd');
    po(A, [b, c, q, p], [1, 1, 0], TA, 'd');
    po(A, [c, d, q], [0, 1, -1], TA, 'd');
    po(A, [d, a, p, q], [-1, 1, 0], TA, 'd');
    for (const [m, w] of [[Q[0], L], [Q[1], G], [Q[2], L]]) k(m, BI, w / 2, h - 0.02, f / 2, w + 2 * f, 0.24, f + 0.05); // prettier-ignore
    const zd = (x0, z0, x1, z1) => plotPridej(...vilaB(x0, z0), ...vilaB(x1, z1), 3.3);
    zd(W, -6.1, W + 6.5, -6.1);
    zd(W, -14.7, W + L, -14.7);
    for (const z of [-6.4, -10.4, -14.4]) zd(W + L, z - 0.3, W + L, z + 0.3);
  }
  // ---- bazénová hala: bílé oblouky a průsvitné desky
  {
    const B = mat(M, -18.8, 0, -10.6),
      L = 16.2,
      G = 7.4,
      f = i => [2.5 * Math.sin((i / 8) * PA) ** 0.55, (-G / 2) * Math.cos((i / 8) * PA) + G / 2];
    for (let i = 0; i < 8; i++) {
      const [a, b] = [f(i), f(i + 1)],
        n = [0, 1.2, (a[1] + b[1]) / 2 - G / 2];
      po(B, [[0, a[0], a[1]], [L, a[0], a[1]], [L, b[0], b[1]], [0, b[0], b[1]]], n, i % 2 ? '#c9d9dc' : '#d3e0e2'); // prettier-ignore
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        u = Math.atan2(a[0] - b[0], b[1] - a[1]);
      for (let j = 0; j <= 9; j++) {
        const m = B.clone().multiply(new THREE.Matrix4().makeRotationX(u).setPosition((L * j) / 9, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2)); // prettier-ignore
        k(m, '#f5f6f4', 0, 0, 0, 0.1, 0.08, l + 0.04);
      }
    }
    for (const [x, n] of [[0, -1], [L, 1]]) po(B, Array.from({ length: 9 }, (_, i) => [x, ...f(i)]), [n, 0, 0], '#b7cbd0'); // prettier-ignore
    k(B, '#d9d3c6', L / 2, 0.03, G / 2, L + 0.8, 0.12, G + 0.8);
    const R = [vilaB(-18.8, -10.6), vilaB(-2.6, -10.6), vilaB(-2.6, -3.2), vilaB(-18.8, -3.2)];
    R.forEach((q, i) => plotPridej(...q, ...R[(i + 1) % 4], 2.3));
  }
  // ---- terasa: dlažba, bílá zídka se dvěma kulatými výklenky, slunečník, květiny
  {
    const T = [[-1.6, 4.4], [4.6, 4.6], [10.6, 4.6], [16.6, 4.4]], // prettier-ignore
      zi = (a, b) => {
        const A = vilaB(...a),
          B = vilaB(...b),
          l = Math.hypot(B[0] - A[0], B[1] - A[1]),
          x = (A[0] + B[0]) / 2,
          z = (A[1] + B[1]) / 2,
          m = new THREE.Matrix4().makeRotationY(Math.atan2(A[1] - B[1], B[0] - A[0])).setPosition(x, vyska(x, z), z);
        k(m, BI, 0, 0.42, 0, l + 0.1, 1.15, 0.2);
        k(m, '#dcd9d1', 0, 1.02, 0, l + 0.14, 0.07, 0.3);
        plotPridej(...A, ...B, 1);
      };
    for (let i = 1; i < T.length; i++) {
      const [a, b] = [T[i - 1], T[i]],
        n = 3;
      for (let j = 0; j < n; j++) if (i != 2 || j != 1) zi([0, 1].map(q => a[q] + ((b[q] - a[q]) * j) / n), [0, 1].map(q => a[q] + ((b[q] - a[q]) * (j + 1)) / n)); // prettier-ignore
    }
    for (const [x, z, r, a0, a1] of [[-3.3, 3.2, 2.2, 0.5, 5.2], [18.3, 3.1, 2.4, -2.1, 2.7]]) {
      const f = i => [x + r * Math.cos(a0 + ((a1 - a0) * i) / 9), z + r * Math.sin(a0 + ((a1 - a0) * i) / 9)];
      for (let i = 0; i < 9; i++) zi(f(i), f(i + 1));
    } // prettier-ignore
    k(M, '#b98a68', 7.6, 0.02, 2.4, 18.4, 0.08, 4.5);
    dil(o, 'v', '#e8e6e0', 8.6, 1.3, 3.4, 0.04, 2.6, 0.04, M);
    for (let i = 0; i < 8; i++) {
      const p = j => [8.6 + 1.5 * Math.cos((j / 4) * PA), 2.35, 3.4 + 1.5 * Math.sin((j / 4) * PA)];
      for (const s of [1, -1]) po(M, [p(i), p(i + 1), [8.6, 2.85, 3.4]], [0, s, 0], i % 2 ? '#f4f2ec' : '#e6e3da');
    }
    for (let i = 0; i < 60; i++) {
      const x = 5.4 + (i % 20) * 0.2,
        z = 5.05 + ((i / 20) | 0) * 0.24 + ((i * 7) % 5) * 0.04,
        y = 0.16 + ((i * 13) % 7) * 0.045;
      dil(o, 'v', '#5b7a35', x, y, z, 0.13, 0.4, 0.13, M);
      dil(o, 'v', ['#c9a53a', '#b8902c', '#d8be66'][i % 3], x, y + 0.22, z, 0.12, 0.08, 0.12, M);
    }
  }
}
