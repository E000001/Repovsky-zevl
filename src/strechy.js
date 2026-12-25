// ---------- střechy a okolí logistického areálu: obloukové světlíky, odvětrání, retenční nádrž ----------
// Podle plánu areálu a letecké fotky od obyvatele, polohy světlíků z ortofota (ČÚZK, CC BY 4.0).
const LOG_SV = {
    // číslo domu: osy světlíků [x, z, x, z]
    281: [[315.9, -560.6, 303, -522.5], [331.4, -559.5, 317.8, -515.4], [345.5, -554.8, 331.4, -510.8], [359.5, -549.7, 346.2, -506.1], [374.3, -545.8, 361, -501.8], [388.3, -538, 375, -499.9]],
    337: [[442.8, -543.5, 419.8, -473.8], [465.4, -536.9, 441.3, -464], [486.8, -530.3, 462.7, -457.4], [507.9, -523.2, 484.1, -450.4]],
    368: [[559, -511, 620, -511], [561, -484.5, 621, -484.5], [561, -443, 621, -443], [561, -416, 621, -416]],
    369: [[646.5, -459, 646.5, -399], [674, -459, 674, -399], [716, -459, 716, -399], [743.5, -459, 743.5, -399]],
  }, // prettier-ignore
  // krabice odvětrání na střechách
  LOG_V = [[588, -479, 368], [588, -430, 368], [606, -500, 368], [572, -462, 368], [658, -431, 369], [695, -431, 369], [658, -403, 369], [671, -407, 369], [730, -440, 369], [702, -455, 369], [454, -508, 337], [496, -487, 337], [478, -474, 337]], // prettier-ignore
  NADRZ = [[574.5, -362.2], [600, -363.4], [630, -364.8], [645, -363.6], [644, -360], [633, -353.4], [621, -353.6], [600, -356.6], [575, -359.4]]; // prettier-ignore
const logNad = n => D.domy[n][n > 340 ? 2 : 3];
function strechyLog(o) {
  const V = new THREE.Vector3();
  const d = (M, b, ...a) => dil(o, 'k', b, ...a, M);
  for (const n in LOG_SV)
    for (const [a, b, c, e] of LOG_SV[n]) {
      const L = Math.hypot(c - a, e - b),
        M = new THREE.Matrix4().makeRotationY(Math.atan2(b - e, c - a)).setPosition((a + c) / 2, logNad(n) - 0.05, (b + e) / 2),
        s = Math.round(L / 6);
      // oblouk ze tří rovin na nízkém rámu, příčky a čela
      d(M, '#8d9396', 0, 0.16, 0, L, 0.42, 2.7);
      for (const q of [-1, 0, 1]) {
        const N = M.clone().multiply(new THREE.Matrix4().makeRotationX(q * 0.62).setPosition(0, q ? 0.6 : 0.82, q * 0.82));
        d(N, q ? '#b9ccd4' : '#d3e0e4', 0, 0, 0, L - 0.1, 0.06, q ? 0.86 : 0.92);
      }
      for (let i = 0; i <= s; i++) d(M, '#7d868a', (i / s - 0.5) * (L - 0.1), 0.55, 0, 0.12, 0.66, 1.5);
    }
  for (const [x, z, n] of LOG_V) {
    const M = new THREE.Matrix4().makeRotationY(((x * 7) % 5) * 0.1).setPosition(x, logNad(n), z);
    d(M, '#a4abad', 0, 0.45, 0, 1.5, 0.95, 1.3);
    d(M, '#5f676a', 0, 0.98, 0, 1.7, 0.12, 1.5);
    d(M, '#8e9698', 1.5, 0.3, 0, 1.6, 0.4, 0.5);
  }
  // ---- retenční nádrž: mělká voda, kamenný okraj, stromořadí podle plánu
  const yv = Math.min(...NADRZ.map(q => vyskaT(...q))) + 0.12,
    S = [609, -359.4],
    P = [],
    U = [],
    C = [];
  NADRZ.forEach((q, i) => {
    const w = NADRZ[(i + 1) % NADRZ.length];
    for (const [k, s, b] of [[0.0, 0.9, '#52696b'], [0.9, 1, '#8d9a8c'], [1, 1.1, '#a39c86']]) {
      const f = (p, t) => [S[0] + (p[0] - S[0]) * t, S[1] + (p[1] - S[1]) * t],
        [A, B, G, H] = [f(q, k), f(w, k), f(w, s), f(q, s)],
        B_ = barva(b),
        y = t => yv + (t > 1 ? 0.22 : t > 0.95 ? 0.05 : 0);
      for (const [p, t] of [[A, k], [G, s], [B, k], [A, k], [H, s], [G, s]]) {
        P.push(p[0], y(t), p[1]);
        U.push(0, 0);
        C.push(B_.r, B_.g, B_.b);
      }
    }
  }); // prettier-ignore
  const m = new THREE.Mesh(geo(P, { uv: U, col: C }), new THREE.MeshLambertMaterial({ vertexColors: true, side: 2 }));
  m.receiveShadow = true;
  scene.add(m);
}
function strechyData() {
  D.stromy = D.stromy.filter(q => !uvPoly(NADRZ, q[0], q[1]));
  D.kere = D.kere.filter(q => !uvPoly(NADRZ, q[0], q[1]));
  for (let i = 0; i < 13; i++) {
    const x = 572 + i * 6.1 + ((i * 3) % 4) * 0.5,
      z = -368.2 - (x > 640 ? 2 : 0);
    D.stromy.push([x, z, 4.6 + ((i * 5) % 4) * 0.6, 1.5 + ((i * 3) % 3) * 0.2, [0x5c7842, 0x4f6b3a, 0x6b8748][i % 3]]);
  }
}
