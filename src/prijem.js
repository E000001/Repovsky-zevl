// ---------- příjem zboží u montáže kol: dlouhý přístřešek na jižní straně haly 337, palety s disky, kolej v asfaltu ----------
// Poloha z ortofota (ČÚZK, CC BY 4.0), vzhled podle fotky od zadavatele (jen předloha pro oči).
const PRI = { x: 407.3, z: -464.7, r: Math.atan2(-30.4, 93.5), L: 98.3, D: 10.6, H: 5.6 };
function prijemData() {
  const c = Math.cos(PRI.r),
    s = Math.sin(PRI.r),
    ven = q => {
      const x = q[0] - PRI.x,
        z = q[1] - PRI.z,
        u = c * x - s * z,
        w = s * x + c * z;
      return !(u > -14 && u < PRI.L + 12 && w > -1 && w < 17);
    };
  D.kere = D.kere.filter(ven);
  D.stromy = D.stromy.filter(ven);
}
// balík ocelových disků na paletě: nakreslený, aby jich mohly být stovky
const prijemTex = () =>
  platno(256, 256, (c, W) => {
    c.fillStyle = '#0c0e10';
    c.fillRect(0, 0, W, W);
    for (let i = 0; i < 2; i++) {
      const g = c.createLinearGradient(i * 128, 0, i * 128 + 128, 0);
      for (const [a, b] of [[0, '#0d0f12'], [0.3, '#3a4148'], [0.45, '#59626a'], [0.7, '#23282d'], [1, '#0a0c0e']]) g.addColorStop(a, b); // prettier-ignore
      c.fillStyle = g;
      c.fillRect(i * 128 + 4, 0, 120, 222);
    }
    for (let y = 6; y < 222; y += 17) {
      c.fillStyle = 'rgba(0,0,0,.72)';
      c.fillRect(0, y, W, 6);
      c.fillStyle = 'rgba(190,205,215,.22)';
      c.fillRect(0, y + 6, W, 2);
    }
    // bílé stahovací pásky a štítek
    c.fillStyle = 'rgba(225,228,228,.8)';
    for (const x of [62, 190]) c.fillRect(x, 0, 3, 222);
    c.fillStyle = '#f1f1ec';
    c.fillRect(96, 84, 40, 30);
    // paleta
    c.fillStyle = '#6f6a60';
    c.fillRect(0, 222, W, 34);
    c.fillStyle = '#1c1b19';
    for (const x of [26, 150]) c.fillRect(x, 232, 80, 24);
  });
function prijem(o) {
  const { L, D: H_, H } = PRI,
    W = (u, w) => {
      const c = Math.cos(PRI.r),
        s = Math.sin(PRI.r);
      return [PRI.x + c * u + s * w, PRI.z - s * u + c * w];
    },
    y0 = Math.max(...[0, 0.25, 0.5, 0.75, 1].map(k => vyska(...W(L * k, H_ / 2)))),
    na = (u, w) => {
      const [x, z] = W(u, w);
      return new THREE.Matrix4().makeRotationY(PRI.r).setPosition(x, vyska(x, z), z);
    },
    M = new THREE.Matrix4().makeRotationY(PRI.r).setPosition(PRI.x, y0, PRI.z),
    d = (b, x, y, z, a, e, c, m = M) => dil(o, 'k', b, x, y, z, a, e, c, m),
    n = 20,
    p = L / n,
    V = new THREE.Vector3(),
    mrak = [],
    obal = { p: [], u: [], n: [] };
  // střecha: mírně klesá od haly, plechové pole a průsvitný pás se střídají
  const S = M.clone().multiply(new THREE.Matrix4().makeRotationX(0.05).setPosition(0, H, 0));
  for (let i = 0; i < n; i++) {
    const x = p * (i + 0.5);
    d('#c9cccb', x - 0.5, 0.06, H_ / 2, p - 1, 0.06, H_, S);
    d('#83898b', x - 0.5, 0.02, H_ / 2, p - 1, 0.03, H_ - 0.04, S);
    for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) {
      V.set(x + p / 2 - 1 + a, 0.05, b * H_).applyMatrix4(S);
      mrak.push(V.x, V.y, V.z);
    } // prettier-ignore
    d('#4a5257', p * i, -0.16, H_ / 2, 0.14, 0.3, H_, S);
  }
  d('#4a5257', L, -0.16, H_ / 2, 0.14, 0.3, H_, S);
  for (const w of [0.3, H_ / 2, H_ - 0.2]) d('#3d4549', L / 2, -0.4, w, L + 0.2, 0.32, 0.18, S);
  d('#59646a', L / 2, -0.05, H_ + 0.06, L + 0.3, 0.42, 0.1, S);
  // sloupy se žlutou patou, pod střechou zářivky
  for (let i = 0; i <= 10; i++) {
    const u = (L / 10) * i,
      A = na(u, H_ - 0.3);
    d('#7d868a', 0, 3.4, 0, 0.22, 3.2, 0.22, A);
    d(HA_ZLUT, 0, 0.95, 0, 0.25, 2, 0.25, A);
    const [x, z] = W(u, H_ - 0.3);
    plotPridej(x - 0.12, z, x + 0.12, z, 9);
    if (i < 10) d('#f2f6f6', u + p * 1.5, -0.42, H_ * 0.72, 0.1, 0.07, 1.5, S);
  }
  // žluté čáry, bíložlutá hrana a kolej zapuštěná v asfaltu
  const car = { p: [], c: [] },
    pruh = (b, u0, u1, w, a, h) => {
      const c = barva(b),
        P = [[u0, w - a / 2], [u1, w - a / 2], [u1, w + a / 2], [u0, w + a / 2]].map(q => {
          const [x, z] = W(...q);
          return [x, vyska(x, z) + h, z];
        }); // prettier-ignore
      for (const k of [0, 2, 1, 0, 3, 2]) {
        car.p.push(...P[k]);
        car.c.push(c.r, c.g, c.b);
      }
    };
  for (let u = 0; u < L; u += 2) {
    for (const w of [5.7, 9.1]) pruh(HA_ZLUT, u, u + 2, w, 0.12, 0.03);
    pruh('#dcdad0', u, u + 1.1, H_ + 0.5, 0.4, 0.03);
    pruh(HA_ZLUT, u + 1.1, u + 2, H_ + 0.5, 0.4, 0.03);
  }
  for (let u = -14; u < L + 26; u += 2)
    for (const w of [12.4, 13.84]) {
      pruh('#24272a', u, u + 2, w, 0.22, 0.03);
      pruh('#77716a', u, u + 2, w, 0.07, 0.036);
    }
  const cary = new THREE.Mesh(
    geo(car.p, { col: car.c }),
    new THREE.MeshLambertMaterial({
      vertexColors: true,
      side: 2,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -4,
    }),
  );
  cary.receiveShadow = true;
  scene.add(cary);
  // stohy palet podél haly, tři řady do hloubky
  const krab = (A, y, h) => {
    const g = new THREE.BoxGeometry(1.2, h, 1.1).toNonIndexed(),
      P = g.attributes.position,
      N = g.attributes.normal,
      Q = new THREE.Matrix3().getNormalMatrix(A),
      T = g.attributes.uv;
    for (let i = 0; i < P.count; i++) {
      V.fromBufferAttribute(P, i);
      V.y += y + h / 2;
      V.applyMatrix4(A);
      obal.p.push(V.x, V.y, V.z);
      obal.u.push(T.getX(i), Math.abs(N.getY(i)) > 0.5 ? 0.4 + T.getY(i) * 0.4 : T.getY(i));
      V.fromBufferAttribute(N, i).applyMatrix3(Q);
      obal.n.push(V.x, V.y, V.z);
    }
  };
  for (const [a, b, r] of [[3, 27, 3], [31, 52, 2], [56, 80, 3]]) {
    for (let j = 0; j < r; j++) for (let u = a; u < b; u += 1.32) {
        const v = 3 - ((Math.round(u * 7) + j * 5) % 5 == 0) - (j == r - 1 && u > b - 4);
        for (let k = 0; k < v; k++) krab(na(u + 0.6, 1 + j * 1.25), k * 1.22, 1.18);
      }
    const w = 0.4 + r * 1.25;
    plotPridej(...W(a, w), ...W(b, w), 9);
    for (const u of [a, b]) plotPridej(...W(u, 0.2), ...W(u, w), 9);
  } // prettier-ignore
  // žlutá zábrana před stohem
  for (const u of [27.8, 30.2]) d(HA_ZLUT, 0, 0.5, 0, 0.12, 1, 0.12, na(u, 4.6));
  d(HA_ZLUT, 0, 1, 0, 2.5, 0.12, 0.12, na(29, 4.6));
  plotPridej(...W(27.8, 4.6), ...W(30.2, 4.6), 1);
  // vozík s paletou a odstavený návěs na konci
  const G_ = haVozik('#e0a21c'),
    [vx, vz] = W(66, 7.4);
  G_.position.set(vx, vyska(vx, vz), vz);
  G_.rotation.y = PRI.r + Math.PI / 2 + 0.35;
  scene.add(G_);
  plotPridej(...W(65.4, 6.4), ...W(65.4, 8.4), 9);
  plotPridej(...W(66.6, 6.4), ...W(66.6, 8.4), 9);
  const N = na(87, 3.4);
  d('#e4e6e5', 0, 2.35, 0, 12.6, 2.7, 2.5, N);
  d('#2b2f32', 0, 0.86, 0, 12.6, 0.24, 2.3, N);
  for (const u of [-5, -3.8, -2.6]) for (const w of [-1, 1]) dil(o, 'v', '#17191b', 0, 0, 0, 0.48, 0.3, 0.48, N.clone().multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(u, 0.48, w))); // prettier-ignore
  d('#8d9294', -6.32, 2.35, 0, 0.04, 2.6, 2.4, N);
  for (const w of [-1.05, 1.05]) d('#c8231d', -6.36, 0.9, w, 0.03, 0.16, 0.3, N);
  for (const w of [2.1, 4.7]) plotPridej(...W(80.7, w), ...W(93.3, w), 9);
  for (const u of [80.7, 93.3]) plotPridej(...W(u, 2.1), ...W(u, 4.7), 9);
  const pl = new THREE.Mesh(geo(mrak), new THREE.MeshBasicMaterial({ color: barva('#dfe9ee'), side: 2 }));
  // průsvitné pásy v noci nesvítí
  pl.onBeforeRender = () => pl.material.color.set('#dfe9ee').multiplyScalar(1 - 0.88 * noc_);
  const st = new THREE.Mesh(geo(obal.p, { uv: obal.u, no: obal.n }), new THREE.MeshLambertMaterial({ map: prijemTex() }));
  st.receiveShadow = true;
  scene.add(pl, st);
}
