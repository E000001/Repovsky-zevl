// ---------- graffiti na nákladních vagonech: řádky obrázku web/graf.webp (kreslí ho tools/graffiti.cjs) ----------
const GRAF_N = 6; // počet nápisů pod sebou
let grafM = null;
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
    const i = (c * 5 + (s > 0 ? 3 : 0)) % GRAF_N,
      w = 9.6 + ((c * 3 + s + 1) % 3) * 0.8,
      x = (((c * 7 + s * 2 + 20) % 3) - 1) * 0.5;
    for (let j = 0; j < 3; j++) {
      const [d, h] = [GRAF_P[j], GRAF_P[j + 1]],
        nl = Math.hypot(h[1] - d[1], d[0] - h[0]);
      for (const [a, b] of [[-1, d], [1, d], [1, h], [-1, d], [1, h], [-1, h]]) {
        V.set(x + (a * s * w) / 2, 1.15 + b[1], s * b[0]).applyMatrix4(M);
        P.push(V.x, V.y, V.z);
        U.push((a + 1) / 2, 1 - (i + 1 - b[2]) / GRAF_N);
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
  grafM ??= new THREE.MeshLambertMaterial({ transparent: true, alphaTest: 0.04, depthWrite: false, visible: false });
  return new THREE.Mesh(geo(P, { uv: U, no: N }), grafM);
}
// obrázek se dotahuje až po startu, do té doby jsou vagony čisté
async function grafNacti() {
  try {
    const r = await fetch('graf.webp', { priority: 'low' });
    if (!r.ok) throw Error('graf ' + r.status);
    grafM.map = await obrTex(await r.blob(), 1536);
    grafM.visible = grafM.needsUpdate = true;
  } catch (e) {
    console.warn(e);
  }
}
