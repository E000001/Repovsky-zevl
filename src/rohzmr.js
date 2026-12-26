// ---------- křižovatka u zmrzliny a sochy: túje, tisy, ploty, značky a zrcadlo podle pohledů dokola (jen předloha pro oči) ----------
// kde v datech stály navíc lampy a sloupy: [x, z, poloměr]
const BEZSLOUPU = [[121.8, -361, 8.5], [131, -371, 7], [131.5, -360, 7], [120.5, -346, 4]]; // prettier-ignore
const ROHZ = { ker: [134.6, -361.2], vetve: [134.4, -357.3], zrc: [121.2, -353.9] };
function rohData() {
  const k = (q, x, z, r) => k2(q[0], q[1], x, z) < r,
    mezi = (x, z, a, b, c, d) => x > a && x < b && z > c && z < d,
    PL = { b: '#66706a' },
    HN = { b: '#4d3630', z: '#8d8579' },
    ML = { b: '#737c7a', z: '#a29d93' };
  D.ploty = D.ploty.filter(q => !mezi((q[2] + q[5]) / 2, (q[4] + q[7]) / 2, 132, 136.5, -356.7, -353.4));
  for (const q of D.ploty) {
    const x = (q[2] + q[5]) / 2,
      z = (q[4] + q[7]) / 2;
    // naproti zmrzlině je pletivo, ne zeď
    if (mezi(x, z, 132, 137, -394, -356.5)) [q[0], q[1], q[8]] = ['N', 0, PL];
    // čp. 38: šedozelené výplně k silnici, do boční ulice pletivo
    if (mezi(x, z, 121.9, 123, -364.5, -355.5)) [q[0], q[8]] = ['E', { b: '#33504a', z: '#8f8a7e' }];
    if (mezi(x, z, 116, 121.9, -355.6, -354.4)) [q[0], q[8]] = ['M', { b: '#4d7a66', z: '#a29a8c' }];
    // za rohovým živým plotem prkna
    if (mezi(x, z, 133.6, 145, -345.2, -342)) [q[0], q[8]] = ['L', HN];
  }
  const P = [132.45, -356.7, 132.2, -354.6, 134.6, -353.2, 139.8, -351.7, 145, -350.3, 150.5, -349.1, 155.9, -347.9];
  for (let i = 2; i < P.length; i += 2) {
    const [a, b, c, d] = P.slice(i - 2, i + 2),
      n = Math.max(1, Math.round(Math.hypot(c - a, d - b) / 2.4));
    for (let j = 0; j < n; j++) {
      const q = t => [a + ((c - a) * t) / n, b + ((d - b) * t) / n],
        [x0, z0] = q(j),
        [x1, z1] = q(j + 1);
      D.ploty.push([i < 4 ? 'N' : 'M', 0, x0, vyskaT(x0, z0), z0, x1, vyskaT(x1, z1), z1, i < 4 ? PL : ML]);
    }
  }
  // obrubník je jen na straně zmrzliny
  D.obrub = D.obrub.filter(q => !mezi((q[0] + q[3]) / 2, (q[2] + q[5]) / 2, 128, 146, -400, -340));
  // stromy a keře, které tam nejsou (pořadí stromů rozhoduje o druhu, proto se mění na místě)
  for (const q of D.stromy) {
    if (mezi(q[0], q[1], 132.5, 141, -385, -351))
      [q[0], q[1], q[2], q[3], q[4], q[5]] = [
        q[1] > -365 ? 143 : 135.8 + (-q[1] - 365) * 0.11,
        q[1] > -365 ? -365 : q[1],
        5.4,
        1.3,
        60,
        4,
      ];
    if (k(q, 130.5, -343.5, 1)) [q[0], q[1], q[2], q[5]] = [139.5, -372, 5.2, 3];
  }
  D.brany = D.brany.filter(q => !k(q, 132.9, -362.1, 2));
  D.kere = D.kere.filter(q => !(mezi(q[0], q[1], 132, 137.5, -358, -340) || mezi(q[0], q[1], 114, 119.5, -341, -336.5)));
  // souvislá řada tújí
  for (let i = 0; i < 20; i++) {
    const z = -364.2 - i * 1.45;
    D.stromy.push([
      134.6 + (-z - 364) * 0.111 + (i % 2) * 0.3,
      z,
      5.2 + ((i * 7) % 5) * 0.3 + (i ? 0 : 0.9),
      1.25,
      58 + (i % 3) * 3,
      4,
    ]);
  }
  D.stromy.push([...ROHZ.ker, 1.7, 0.95, 70, 4], [134.7, -362.5, 1.5, 0.9, 70, 4]);
  // tmavé tisy kolem čp. 80
  for (const [x, z, h] of [[142.6, -361.4, 5.6], [141.4, -358.6, 5], [142.2, -356, 5.7], [140.6, -354.2, 4.8], [142.8, -353.4, 5.3], [138.6, -355.2, 4]])
    D.stromy.push([x, z, h - 0.5, 1.75, 76, 4]); // prettier-ignore
  D.kere.push(
    [...ROHZ.vetve, 2.5, 0x6f7a4a],
    [134.9, -358.9, 2.7, 0x6b7548],
    [121.6, -355.9, 1.1, 0x4a6a34],
    [120.1, -354.2, 0.8, 0x4a6a34],
    [137.6, -341.6, 3.1, 0x8a9a62],
  );
}
function rohZmrzlina() {
  const o = { p: [], c: [], no: [] },
    na = (x, z, r = 0) => new THREE.Matrix4().makeRotationY(r).setPosition(x, vyska(x, z), z),
    H = new THREE.TetrahedronGeometry(1).toNonIndexed();
  let s = 5;
  const n = () => (s = (s * 16807) % 2147483647) / 2147483647;
  // oranžový květ na keři u plotu
  for (let i = 0; i < 110; i++) {
    const a = n() * 6.28,
      y = 0.15 + n() * 1.15,
      r = 0.95 * Math.sqrt(1 - ((y - 0.6) / 1.1) ** 2),
      z = ROHZ.ker[1] - n() * 1.4;
    dil(o, H, ['#e2571f', '#ee6d2c', '#cf4318'][i % 3], ROHZ.ker[0] - 0.25 + Math.cos(a) * r, vyska(ROHZ.ker[0], z) + y, z + Math.sin(a) * r, 0.055, 0.05, 0.055, new THREE.Matrix4()); // prettier-ignore
  }
  // proutí
  for (let i = 0; i < 46; i++) {
    const a = n() * 6.28,
      M = na(ROHZ.vetve[0] - 0.2 + n() * 0.6, ROHZ.vetve[1] - n() * 1.8);
    M.multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(Math.cos(a) * 0.42, 0, Math.sin(a) * 0.42)));
    dil(o, 'k', ['#8a7156', '#7a6248', '#96805f'][i % 3], 0, 1.2, 0, 0.018, 2.4 + n() * 0.5, 0.018, M);
  }
  // rezavé sloupky mřížového plotu na betonových kvádrech (dál k východu už stojí zděné sloupky, viz detaily_sever.js)
  for (let i = 0; i <= 3; i++) {
    const t = i / 9,
      x = 134.6 + 21.3 * t,
      z = -353.2 + 5.3 * t - Math.sin(t * 3.14) * 0.15;
    dil(o, 'k', '#8a4a38', 0, 0.8, 0, 0.09, 1.35, 0.09, na(x, z, 0.24));
  }
  // zrcadlo a svodidlo na rohu čp. 38
  {
    const M = na(...ROHZ.zrc, 0.95),
      od = znOd();
    znTyc('v', '#a49a8e', 0, 0, 0.035, 2.7, M);
    dil(znO, 'k', '#eceae3', 0, 2.75, 0.02, 1.02, 0.76, 0.05, M);
    dil(znO, 'k', '#8fa9bd', 0, 2.75, 0.05, 0.84, 0.58, 0.02, M);
    dil(znO, 'k', '#55703f', 0, 2.6, 0.063, 0.84, 0.26, 0.004, M);
    dil(znO, 'k', '#6c6b67', 0, 2.5, 0.065, 0.5, 0.08, 0.004, M);
    for (let i = 0; i < 6; i++)
      for (const y of [-0.34, 0.34]) dil(znO, 'k', '#c4281f', -0.42 + i * 0.168, 2.75 + y, 0.05, 0.084, 0.09, 0.02, M);
    for (let i = 0; i < 4; i++)
      for (const x of [-0.47, 0.47]) dil(znO, 'k', '#c4281f', x, 2.52 + i * 0.155, 0.05, 0.09, 0.078, 0.02, M);
    znHotova(...ROHZ.zrc, od);
    const S = na(ROHZ.zrc[0] + 0.1, ROHZ.zrc[1] + 0.35, 0.55);
    for (const [y, h, z] of [[0.62, 0.1, 0.03], [0.5, 0.12, -0.02], [0.38, 0.1, 0.03]]) dil(o, 'k', '#a3a5a2', 0, y, z, 2.2, h, 0.05, S); // prettier-ignore
    for (const x of [-0.8, 0.8]) dil(o, 'k', '#7d7f7c', x, 0.25, -0.06, 0.1, 0.7, 0.08, S);
    navesK.push([...ROHZ.zrc, 0.6]);
  }
  // dvojitý sloup vedení v živém plotu
  {
    const M = na(131.6, -344);
    for (const x of [-0.16, 0.16]) dil(o, OSM, '#7d6853', x, 4, 0, 0.12, 8, 0.12, M);
    const V = M.clone().multiply(new THREE.Matrix4().makeRotationZ(0.22).setPosition(1.05, 3, 0.2));
    dil(o, OSM, '#7d6853', 0, 0, 0, 0.11, 6.2, 0.11, V);
    dil(o, 'k', '#4c3c2f', 0, 7.5, 0, 0.1, 0.12, 1.5, M);
  }
  // čp. 80: obloukové okno ve štítu
  {
    const M = na(145.85, -357.2, -Math.PI / 2 + 0.118);
    M.elements[13] = D.domy[80][3] - 2.5;
    const T = new THREE.CylinderGeometry(1, 1, 1, 14, 1, false, -Math.PI / 2, Math.PI).toNonIndexed().rotateX(-Math.PI / 2);
    T.computeVertexNormals();
    dil(o, T, '#5e5a55', 0, 0, 0.0, 1.05, 0.62, 0.16, M);
    dil(o, 'k', '#8b4a35', 0, 0.2, 0.1, 0.5, 0.36, 0.04, M);
    dil(o, 'k', '#33424c', 0, 0.2, 0.12, 0.4, 0.28, 0.03, M);
  }
  // roh u sochy: kameny, koš, zábradlí podél chodníčku
  for (const [x, z, r] of [
    [119.4, -347.2, 0.42],
    [120.1, -346.7, 0.36],
    [119.8, -347.6, 0.3],
  ]) {
    dil(o, new THREE.IcosahedronGeometry(1, 0), x > 120 ? '#8d8078' : '#7b7f86', 0, r * 0.55, 0, r * 1.15, r * 0.9, r, na(x, z, x * 3)); // prettier-ignore
    navesK.push([x, z, r]);
  }
  dil(o, 'v', '#3f5a44', 0, 0.55, 0, 0.23, 0.8, 0.23, na(119.4, -343.6));
  dil(o, 'v', '#2f4534', 0, 1, 0, 0.26, 0.12, 0.26, na(119.4, -343.6));
  {
    const M = na(118.2, -345.8, 0.9);
    dil(o, 'k', '#3c3f42', 0, 1.55, 0, 1.5, 0.8, 0.05, M);
    dil(o, 'k', '#eceae4', 0, 1.55, 0.03, 1.4, 0.7, 0.03, M);
    for (const x of [-0.4, 0, 0.4])
      for (const s of [-1, 1])
        dil(
          o,
          'k',
          '#c4281f',
          0,
          0,
          0,
          0.2,
          0.07,
          0.02,
          M.clone().multiply(new THREE.Matrix4().makeRotationZ(-s * 0.75).setPosition(x, 1.42 + s * 0.06, 0.055)),
        );
    dil(o, 'k', '#8a8c8e', 0, 1.75, 0.05, 0.9, 0.1, 0.02, M);
    for (const x of [-0.5, 0.5]) dil(o, 'k', '#e6e4dd', x, 0.6, -0.03, 0.06, 1.3, 0.05, M);
  }
  const Z = [[121.4, -342.9], [120, -342.1], [118.6, -341.1], [117.6, -339.7]]; // prettier-ignore
  Z.forEach(([x, z], i) => {
    dil(o, 'v', '#26292b', 0, 0.5, 0, 0.025, 1, 0.025, na(x, z));
    if (!i) return;
    const [a, b] = Z[i - 1],
      A = new THREE.Vector3(a, vyska(a, b), b),
      B = new THREE.Vector3(x, vyska(x, z), z),
      l = A.distanceTo(B),
      M = new THREE.Matrix4().makeRotationFromQuaternion(
        new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), B.clone().sub(A).normalize()),
      );
    M.setPosition((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2);
    for (const y of [0.98, 0.52]) dil(o, 'k', '#26292b', 0, y, 0, l, 0.04, 0.04, M);
    plotPridej(a, b, x, z, 1.1);
  });
  const m = new THREE.Mesh(geo(o.p, { col: o.c, no: o.no }), new THREE.MeshLambertMaterial({ vertexColors: true, side: 2 }));
  m.castShadow = m.receiveShadow = true;
  scene.add(m);
}
