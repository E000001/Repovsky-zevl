// ---------- graffiti na nákladních vagonech: vlastní nápisy s místními slovy, kreslené plátnem ----------
const GRAF = [
  // nápis, výplň nahoře a dole, obrys, stín
  ['ŘEPOV', '#ffe14a', '#ff5a1f', '#14161a', '#7a1fd1'],
  ['ZEVL', '#6ff2ff', '#1c62ff', '#0d1020', '#ff2f8e'],
  ['LEŤÁK', '#d6ff4a', '#1fa84a', '#101510', '#f4f4f0'],
  ['NA RKO', '#ff9ad2', '#d5178a', '#1a0d18', '#35d6e8'],
  ['CHLUM', '#f4f6f8', '#8b97a3', '#111418', '#e02a2a'],
  ['293 01', '#ffb02e', '#e0261c', '#17100c', '#22c2b4'],
];
let grafT = null;
function grafTex() {
  if (grafT) return grafT;
  grafT = platno(1024, 1024, (c, W) => {
    const r = W / GRAF.length;
    c.clearRect(0, 0, W, W);
    c.lineJoin = c.lineCap = 'round';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    GRAF.forEach(([t, b1, b2, ob, st], i) => {
      const y = (i + 0.5) * r,
        Z = [...t],
        k = Math.min(140, 900 / Z.length),
        x0 = W / 2 - ((Z.length - 1) * k) / 2,
        // každé písmeno jinak natočené a posazené
        pis = f =>
          Z.forEach((z, j) => {
            c.save();
            c.translate(x0 + j * k, y + 6 + (((j * 37 + i * 11) % 5) - 2) * 3);
            c.transform(1, ((j % 3) - 1) * 0.05, -0.16, 1, 0, 0);
            c.rotate((((j * 29 + i * 7) % 5) - 2) * 0.035);
            c.scale(1.5, 1.04);
            if (z != ' ') f(z);
            c.restore();
          });
      c.save();
      c.beginPath();
      c.rect(0, i * r + 1, W, r - 2);
      c.clip();
      c.font = '900 122px Overpass, "Arial Black", sans-serif';
      // obláček pod nápisem a prostorový stín
      c.fillStyle = st;
      for (let j = 0, m = Math.ceil(Z.length * 1.25) + 1; j < m; j++) {
        c.beginPath();
        c.ellipse(W / 2 + ((j - (m - 1) / 2) * k) / 1.25, y + ((j * 53) % 7) * 3 - 9, 62, 44 + ((j * 31) % 5) * 5, 0, 0, 7);
        c.fill();
      }
      for (let d = 11; d > 0; d--)
        pis(z => {
          c.lineWidth = 20;
          c.strokeStyle = ob;
          c.strokeText(z, d * 0.8, d);
        });
      const g = c.createLinearGradient(0, -52, 0, 46);
      g.addColorStop(0.1, b1);
      g.addColorStop(0.9, b2);
      pis(z => {
        c.lineWidth = 9;
        c.strokeStyle = g;
        c.strokeText(z, 0, 0);
        c.fillStyle = g;
        c.fillText(z, 0, 0);
      });
      // odlesky
      pis(() => {
        c.strokeStyle = 'rgba(255,255,255,.9)';
        c.lineWidth = 6;
        c.beginPath();
        c.moveTo(-28, -30);
        c.lineTo(-14, -36);
        c.stroke();
      });
      // stečená barva
      c.lineWidth = 5;
      for (let j = 0; j < 7; j++) {
        const x = x0 - 40 + ((j * 397 + i * 131) % (W - 2 * x0 + 80));
        c.strokeStyle = j % 2 ? b2 : st;
        c.beginPath();
        c.moveTo(x, y + 36);
        c.lineTo(x, y + 50 + ((j * 17) % 26));
        c.stroke();
      }
      c.restore();
    });
  });
  return grafT;
}
// nápisy na oba boky vagonu s maticí M; c určuje, který to bude a kde
// profil plachty (viz svOblouk): vzdálenost od osy, výška nad plošinou, podíl výšky nápisu
const GRAF_P = [
  [1.43, 0.06, 0],
  [1.43, 1.36, 0.62],
  [1.345, 1.785, 0.82],
  [1.15, 2.115, 1],
];
function grafNa(P, U, N, M, c) {
  const V = new THREE.Vector3(),
    R = new THREE.Matrix3().getNormalMatrix(M);
  for (const s of [-1, 1]) {
    const i = (c * 5 + (s > 0 ? 3 : 0)) % GRAF.length,
      w = 9.6 + ((c * 3 + s + 1) % 3) * 0.8,
      x = (((c * 7 + s * 2 + 20) % 3) - 1) * 0.5;
    for (let j = 0; j < 3; j++) {
      const [d, h] = [GRAF_P[j], GRAF_P[j + 1]],
        nl = Math.hypot(h[1] - d[1], d[0] - h[0]);
      for (const [a, b] of [[-1, d], [1, d], [1, h], [-1, d], [1, h], [-1, h]]) {
        V.set(x + (a * s * w) / 2, 1.15 + b[1], s * b[0]).applyMatrix4(M);
        P.push(V.x, V.y, V.z);
        U.push((a + 1) / 2, 1 - (i + 1 - b[2]) / GRAF.length);
        V.set(0, (d[0] - h[0]) / nl, (s * (h[1] - d[1])) / nl).applyMatrix3(R);
        N.push(V.x, V.y, V.z);
      } // prettier-ignore
    }
  }
}
function grafMesh(L) {
  const P = [],
    U = [],
    N = [];
  for (const [M, c] of L) grafNa(P, U, N, M, c);
  return new THREE.Mesh(
    geo(P, { uv: U, no: N }),
    new THREE.MeshLambertMaterial({ map: grafTex(), transparent: true, alphaTest: 0.3, depthWrite: false }),
  );
}
