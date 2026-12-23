const BEZKERU = [
  DRIFT,
  VJEZD,
  [
    [158, -630],
    [196, -636],
    [190, -560],
    [152, -566],
  ],
  [
    [-140, 395],
    [-78, 395],
    [-78, 440],
    [-140, 440],
  ],
  [
    [69, -195],
    [90, -192],
    [84, -157],
    [64, -159],
  ],
  [
    [88, -46],
    [103, -34],
    [102, -22],
    [90, -28],
  ],
];
function navesData() {
  const k = (x, z, o = 0) =>
    BEZKERU.some(P => uvPoly(P, x, z)) ||
    uvPoly(POTP, x, z) ||
    (([u, v]) => Math.abs(u) < 22.5 + o && Math.abs(v) < 11.2 + o)(zHr(x, z)) ||
    (() => {
      const c = Math.cos(POTR.r),
        s = Math.sin(POTR.r),
        a = x - POTR.c[0],
        b = z - POTR.c[1],
        u = a * c - b * s,
        w = a * s + b * c;
      return u > -19 && u < 18.5 && w > -14 && w < 8;
    })();
  mostData();
  D.domy[208][2] = 11.3;
  D.domy[208][3] = 14.6;
  D.domy[208][5] = 2;
  // bílá hala u návsi je ve skutečnosti nízká
  {
    const b = D.domy[288],
      s = b[2] - 9;
    b[2] -= s;
    b[3] -= s;
    b[6] = b[6].map((v, i) => (i % 3 == 1 ? v - s : v));
  }
  D.kere = D.kere.filter(
    q =>
      !k(q[0], q[1]) &&
      !(q[0] > 119 && q[0] < 142 && q[1] > 5 && q[1] < 34 && q[1] - 18 > (q[0] - 121) * 0.62 - 1.5) &&
      Math.hypot(q[0] - 90, q[1] + 56) > 8,
  );
  D.stromy = D.stromy.filter(q => !k(q[0], q[1]) && !BEZKERU.slice(0, 2).some(P => uvPoly(P, q[0], q[1])));
  D.ploty = D.ploty.filter((q, i) => {
    const x = (q[2] + q[5]) / 2,
      z = (q[4] + q[7]) / 2;
    return !(k2(x, z, 78, -20) < 9.5 || (x > 81 && x < 127 && z > 30 && z < 51) || (x > 119 && x < 142 && z > 7 && z < 34));
  });
  Object.assign(D.fas, {
    30: [0, '#d3c6a8', 'o', '-', 'w', '-', '-', 'c'],
    308: [0, '#cfcaba', 'o', '-', 'w', '-', '-', 'c'],
    32: [0, '#e6dcb8', 'o', '-', 'b', '-', '-', 't'],
    58: [2, '#a9a698', 'o', '-', 'b', '-', '-', 'h'],
    61: [3, '#a4543f', 'o', '-', 'b', '-', '-', 'c'],
    124: [3, '#d9d2c0', 'o', '-', 'w', '-', '-', 'c'],
    208: [6, '#e2af96', 'o', '-', 'b', '-', '-', 'h'],
  });
}
const matC = {},
  navesK = [];
function naves() {
  most();
  const G_ = new THREE.Group();
  scene.add(G_);
  const mt = (k, w, h, f, o = {}) =>
    (matC[k] ??= new THREE.MeshStandardMaterial({
      map: platno(w, h, f),
      side: 2,
      roughness: 0.88,
      ...o,
    }));
  const cih = mt('c', 512, 512, (x, w) => {
    x.fillStyle = '#8d7f73';
    x.fillRect(0, 0, w, w);
    for (let r = 0; r < 8; r++)
      for (let i = -1; i < 5; i++) {
        const h = Math.random();
        x.fillStyle = `rgb(${(186 + h * 28) | 0},${(112 + h * 22) | 0},${(80 + h * 18) | 0})`;
        x.fillRect(i * 128 + (r % 2) * 64 + 2, r * 64 + 3, 124, 58);
        x.fillStyle = 'rgba(70,25,12,.16)';
        for (let q = 0; q < 9; q++) x.fillRect(i * 128 + (r % 2) * 64 + 2, r * 64 + 7 + q * 6, 124, 2);
        if (h < 0.12) {
          x.fillStyle = 'rgba(190,180,168,.55)';
          x.fillRect(i * 128 + (r % 2) * 64 + 30, r * 64 + 12, 70, 40);
        }
      }
  });
  const tas = mt('t', 256, 256, (x, w) => {
    x.fillStyle = '#5a3529';
    x.fillRect(0, 0, w, w);
    for (let r = 0; r < 8; r++)
      for (let i = 0; i < 8; i++) {
        const h = Math.random();
        x.fillStyle = `rgb(${(98 + h * 34) | 0},${(68 + h * 20) | 0},${(54 + h * 16) | 0})`;
        x.fillRect(i * 32 + 1, r * 32, 29, 28);
        x.fillStyle = 'rgba(255,220,190,.10)';
        x.fillRect(i * 32 + 8, r * 32, 8, 28);
      }
  });
  // výloha krámu, v noci se za ní svítí
  const skl = (matC.vyloha = new THREE.MeshStandardMaterial({
    emissive: barva('#ffcf8a'),
    emissiveIntensity: 0,
    color: barva('#33434c'),
    roughness: 0.12,
    metalness: 0.35,
    envMapIntensity: 1.5,
  }));
  // plocha s texturou v metrech; body v místních souřadnicích
  const PL = {};
  const pl = (m, P, k = 1) => {
    const o = (PL[m] ??= { p: [], u: [] }),
      a = new THREE.Vector3(...P[0]),
      b = new THREE.Vector3(...P[1]),
      c = new THREE.Vector3(...P[2]),
      n = b.clone().sub(a).cross(c.clone().sub(a)).normalize(),
      s = Math.abs(n.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(n.z, 0, -n.x).normalize(),
      t = new THREE.Vector3().crossVectors(n, s);
    if (t.y < 0) t.negate();
    for (let i = 1; i < P.length - 1; i++)
      for (const q of [P[0], P[i], P[i + 1]]) {
        o.p.push(...q);
        const v = new THREE.Vector3(...q);
        o.u.push(v.dot(s) * k, v.dot(t) * k);
      }
  };
  const hotovo = (m, mat, B) => {
    const o = PL[m];
    if (!o) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(o.u, 2));
    g.applyMatrix4(B);
    g.computeVertexNormals();
    const q = new THREE.Mesh(g, mat);
    q.castShadow = q.receiveShadow = true;
    G_.add(q);
  };
  const zed = (x0, z0, x1, z1, y0, y1, m = 'c') =>
    pl(
      m,
      [
        [x0, y0, z0],
        [x1, y0, z1],
        [x1, y1, z1],
        [x0, y1, z0],
      ],
      m == 'c' ? 0.5 : 1,
    );
  const napis = (w, h, f, x, y, z, r, B, em = 0.18) => {
    const t = platno(Math.round(w * 170), Math.round(h * 170), f),
      q = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshStandardMaterial({
          map: t,
          roughness: 0.6,
          emissive: 0xffffff,
          emissiveMap: t,
          emissiveIntensity: em,
        }),
      );
    q.applyMatrix4(new THREE.Matrix4().makeRotationY(r).setPosition(x, y, z).premultiply(B));
    G_.add(q);
  };
  const o = { p: [], c: [] };
  // --- Potraviny
  {
    const c = Math.cos(POTR.r),
      s = Math.sin(POTR.r);
    let y0 = -1e9;
    for (let u = -16; u < 17; u += 3) {
      const [a, b] = POT(u, -6.5);
      y0 = Math.max(y0, vyska(a, b));
    }
    y0 += 0.12;
    POTR.y = y0;
    const B = new THREE.Matrix4().makeRotationY(POTR.r).setPosition(POTR.c[0], y0, POTR.c[1]),
      d = (...a) => dil(o, ...a, B),
      dr = '#a9702f';
    const valba = (x0, x1, z0, z1, ye, yr, ov, l, p) => {
      x0 -= l ? ov : 0;
      x1 += p ? ov : 0;
      z0 -= ov;
      z1 += ov;
      const zm = (z0 + z1) / 2,
        h = (z1 - z0) / 2,
        a = l ? x0 + h * 0.8 : x0,
        b = p ? x1 - h * 0.8 : x1;
      pl(
        't',
        [
          [x0, ye, z0],
          [x1, ye, z0],
          [b, yr, zm],
          [a, yr, zm],
        ],
        0.55,
      );
      pl(
        't',
        [
          [x1, ye, z1],
          [x0, ye, z1],
          [a, yr, zm],
          [b, yr, zm],
        ],
        0.55,
      );
      if (l)
        pl(
          't',
          [
            [x0, ye, z1],
            [x0, ye, z0],
            [a, yr, zm],
          ],
          0.55,
        );
      if (p)
        pl(
          't',
          [
            [x1, ye, z0],
            [x1, ye, z1],
            [b, yr, zm],
          ],
          0.55,
        );
      d('k', '#4a3126', (x0 + x1) / 2, ye - 0.08, z0, x1 - x0, 0.16, 0.06);
      d('k', '#4a3126', (x0 + x1) / 2, ye - 0.08, z1, x1 - x0, 0.16, 0.06);
      if (p) d('k', '#4a3126', x1, ye - 0.08, zm, 0.06, 0.16, z1 - z0);
      if (l) d('k', '#4a3126', x0, ye - 0.08, zm, 0.06, 0.16, z1 - z0);
      d('v', '#5a3529', (a + b) / 2, yr + 0.04, zm, 0.01, 0.01, 0.01);
      return (yr - ye) / h;
    };
    // zdi hlavní části (levá strana při pohledu z návsi je +x)
    zed(14, -6.5, 17, -6.5, -1, 4);
    zed(17, -6.5, 17, 7, -1, 4);
    zed(17, 7, -2, 7, -1, 4);
    zed(-2, 7, -2, -6.5, -1, 4.1);
    zed(-2, -6.5, -1.2, -6.5, -1, 4);
    zed(-1.2, -6.5, 14, -6.5, 3.05, 4.1);
    const sp = valba(-2, 17, -6.5, 7, 4, 8.1, 0.8, 1, 1);
    // západní křídlo
    zed(-17, -5.3, -2, -5.3, -1, 3.6);
    zed(-17, 4, -17, -5.3, -1, 3.6);
    zed(-2, 4, -17, 4, -1, 3.6);
    const s2 = valba(-17, -1, -5.3, 4, 3.6, 6.5, 0.7, 1, 0);
    // štíty s okny
    const stit = (x, z, w, ye, yr, sk, yb) => {
      zed(x - w / 2, z, x + w / 2, z, yb, ye);
      for (const e of [-1, 1]) zed(x + (e * w) / 2, z, x + (e * w) / 2, z + 1.6, yb, ye);
      pl(
        'c',
        [
          [x - w / 2, ye, z],
          [x + w / 2, ye, z],
          [x, yr - 0.25, z],
        ],
        0.5,
      );
      const zf = z - 0.75,
        zr = z + (yr - ye) / sk,
        W = w / 2 + 0.55,
        yk = ye - 0.32;
      pl(
        't',
        [
          [x - W, yk, zf],
          [x, yr, zf],
          [x, yr, zr],
          [x - W, yk, z + 0.1],
        ],
        0.55,
      );
      pl(
        't',
        [
          [x, yr, zf],
          [x + W, yk, zf],
          [x + W, yk, z + 0.1],
          [x, yr, zr],
        ],
        0.55,
      );
      for (const e of [-1, 1]) {
        const l = Math.hypot(W, yr - yk),
          R = new THREE.Matrix4()
            .makeRotationZ(-e * Math.atan2(yr - yk, W))
            .setPosition(x + (e * W) / 2, (yr + yk) / 2 - 0.1, zf)
            .premultiply(B);
        dil(o, 'k', '#4a3126', 0, 0, 0, l, 0.2, 0.07, R);
      }
      napis(
        3.3,
        1.55,
        (g, w, h) => {
          g.fillStyle = '#b3aca0';
          g.fillRect(0, 0, w, h);
          const b = () => {
            g.beginPath();
            g.moveTo(8, h);
            g.lineTo(8, h * 0.52);
            g.lineTo(w * 0.3, h * 0.1);
            g.lineTo(w * 0.7, h * 0.1);
            g.lineTo(w - 8, h * 0.52);
            g.lineTo(w - 8, h);
            g.closePath();
          };
          b();
          g.fillStyle = '#4d6473';
          g.fill();
          g.save();
          b();
          g.clip();
          const q = g.createLinearGradient(0, 0, w, h);
          q.addColorStop(0, 'rgba(190,212,226,.75)');
          q.addColorStop(0.5, 'rgba(60,80,92,.2)');
          g.fillStyle = q;
          g.fillRect(0, 0, w, h);
          g.strokeStyle = dr;
          g.lineWidth = 13;
          for (let i = 1; i < 6; i++) {
            g.beginPath();
            g.moveTo((w * i) / 6, 0);
            g.lineTo((w * i) / 6, h);
            g.stroke();
          }
          g.beginPath();
          g.moveTo(0, h * 0.55);
          g.lineTo(w, h * 0.55);
          g.stroke();
          g.lineWidth = 24;
          b();
          g.stroke();
          g.restore();
        },
        x,
        ye + 0.12,
        z - 0.03,
        Math.PI,
        B,
        0,
      );
    };
    stit(11.3, -7.36, 4.7, 4, 6.7, sp, 3.1);
    stit(4.1, -7.36, 4.7, 4, 6.7, sp, 3.1);
    stit(-12.6, -6.04, 4.4, 3.6, 6, s2, -1);
    // římsa, zapuštěná výloha, sloupky, zábradlí vchodu
    d('k', '#8d8478', 6.4, 3.12, -7.1, 15.6, 0.2, 1.5);
    d('k', '#b7afa2', 6.4, 0.02, -6.6, 15.6, 0.16, 3.6);
    d('k', '#c9c1b2', 6.4, 0.35, -5, 15.2, 0.55, 0.1);
    zed(-1.2, -6.5, -1.2, -4.9, 0, 3.1);
    zed(14, -6.5, 14, -4.9, 0, 3.1);
    {
      const q = new THREE.Mesh(new THREE.PlaneGeometry(15.2, 2.5), skl);
      q.applyMatrix4(new THREE.Matrix4().makeRotationY(Math.PI).setPosition(6.4, 1.8, -4.98).premultiply(B));
      G_.add(q);
    }
    for (const x of [-1, 1.9, 4.9, 7.9, 10.9, 13.8]) {
      d('k', '#e4e1d8', x, 1.55, -6.4, 0.3, 3.05, 0.3);
      for (let i = 0; i < 16; i++) d('k', '#2b2b2b', x + (((i * 37) % 7) - 3) * 0.035, 0.2 + i * 0.18, -6.56, 0.05, 0.06, 0.02);
    }
    for (let i = 0; i < 11; i++) d('k', '#7a5a36', -1 + i * 1.48, 1.8, -5.02, 0.07, 2.5, 0.06);
    d('k', dr, 3.4, 1.2, -5.06, 1.9, 2.4, 0.08);
    for (const e of [-0.44, 0.44]) {
      d('k', '#26343c', 3.4 + e, 1.35, -5.12, 0.62, 1.7, 0.04);
      d('k', '#f2efe2', 3.4 + e, 1.6, -5.15, 0.3, 0.42, 0.02);
    }
    const cerv = (R, sz) => (g, w, h) => {
      g.fillStyle = '#f3f1ea';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#d3261c';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = `800 ${sz}px sans-serif`;
      R.forEach((t, i) => g.fillText(t, w / 2, (h * (i + 0.5)) / R.length + 2, w - 16));
    };
    napis(2.6, 0.72, cerv(['POTRAVINY'], 78), 7.7, 3.75, -7.44, Math.PI, B, 0.3);
    napis(2.5, 1.05, cerv(['ALKOHOL  PIVO', 'VÍNO  CIGARETY'], 62), 0.45, 1.35, -5.06, Math.PI, B, 0.3);
    napis(2.5, 1.05, cerv(['ZELENINA  VODA', 'PEČIVO', 'OVOCE  LAHŮDKY'], 44), 6.4, 1.3, -5.06, Math.PI, B, 0.3);
    napis(2.5, 1.05, cerv(['DOMÁCÍ POTŘEBY', 'DROGERIE', 'CHOVATELSKÉ POTŘEBY'], 42), 9.4, 1.3, -5.06, Math.PI, B, 0.3);
    // okna a dveře křídla, východní dveře, komín, lavičky
    for (const [x, w, h, y] of [[-6.3, 2.2, 1.5, 1.9]]) {
      d('k', '#5b3b20', x, y, -5.34, w, h, 0.08);
      d('k', '#2c3a42', x, y, -5.39, w - 0.2, h - 0.2, 0.03);
      d('k', '#c9c4b6', x, y - h / 2 - 0.12, -5.4, w + 0.2, 0.1, 0.2);
    }
    d('k', dr, -12.6, 1.2, -6.08, 2.1, 2.5, 0.08);
    for (const e of [-0.5, 0.5]) d('k', '#33434c', -12.6 + e, 1.3, -6.14, 0.7, 1.9, 0.03);
    d('k', dr, 15.6, 1.1, -6.56, 1.1, 2.2, 0.08);
    d('k', '#33434c', 15.6, 1.35, -6.62, 0.7, 1.3, 0.03);
    d('k', '#93492f', 7.6, 8.5, 0.2, 0.7, 1.3, 0.7);
    d('v', '#3a4348', 7.6, 9.3, 0.2, 0.16, 0.35, 0.16);
    for (const x of [6.6, 9.6]) {
      d('k', '#9c6b3f', x, 0.5, -5.75, 1.9, 0.06, 0.4);
      d('k', '#9c6b3f', x, 0.8, -5.5, 1.9, 0.25, 0.05);
      for (const e of [-0.8, 0.8]) d('k', '#3a4348', x + e, 0.3, -5.75, 0.06, 0.4, 0.4);
    }
    // schody ve svahu se zábradlím
    {
      const zs = -7.4,
        n = 9,
        vy = z => {
          const [a, b] = POT(7.6, z);
          return vyska(a, b) - y0;
        };
      let ze = -9;
      while (ze > -13 && vy(ze) > -1.25) ze -= 0.25;
      const yb = vy(ze);
      for (let i = 0; i < n; i++) {
        const y = (yb * (i + 1)) / n,
          z = zs + ((ze - zs) * (i + 0.5)) / n;
        d('k', '#a39c90', 7.6, y - 0.2, z, 2, 0.5, Math.abs(ze - zs) / n + 0.03);
      }
      for (const e of [-1.05, 1.05]) {
        d('k', '#8f897d', 7.6 + e, yb / 2 - 0.1, (zs + ze) / 2, 0.16, Math.abs(yb) + 0.5, 0.2);
        const l = Math.hypot(ze - zs, yb),
          R = new THREE.Matrix4()
            .makeRotationX(Math.atan2(-yb, -(ze - zs)) * -1)
            .setPosition(7.6 + e, yb / 2 + 0.95, (zs + ze) / 2)
            .premultiply(B);
        dil(o, 'k', '#8f3d28', 0, 0, 0, 0.05, 0.05, l, R);
        for (const t of [0, 0.5, 1]) d('v', '#8f3d28', 7.6 + e, yb * t + 0.5, zs + (ze - zs) * t, 0.025, 0.95, 0.025);
      }
    }
    hotovo('c', cih, B);
    hotovo('t', tas, B);
    // jalovec, sloup vedení, značka
    const [jx, jz] = POT(11, -8.4);
    {
      const p = [],
        c = [],
        g = new THREE.IcosahedronGeometry(0.75, 1);
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4,
          b = barva(i % 2 ? '#3d5230' : '#4b6138'),
          q = g
            .clone()
            .applyMatrix4(
              new THREE.Matrix4()
                .makeScale(1.2, 0.62, 1)
                .setPosition(jx + Math.cos(a) * 1.3, vyska(jx, jz) + 0.5 + (i % 3) * 0.25, jz + Math.sin(a) * 0.8),
            ).attributes.position.array;
        for (let k = 0; k < q.length; k++) p.push(q[k]);
        for (let k = 0; k < q.length / 3; k++) c.push(b.r, b.g, b.b);
      }
      const q = new THREE.Mesh(geo(p, { col: c }), new THREE.MeshLambertMaterial({ vertexColors: true }));
      q.castShadow = true;
      G_.add(q);
    }
    const [sx, sz] = POT(2.3, -11.2),
      S = new THREE.Matrix4().setPosition(sx, vyska(sx, sz), sz);
    dil(o, 'v', '#6d5a46', 0, 4.4, 0, 0.14, 8.8, 0.14, S);
    dil(o, 'k', '#6d5a46', 0, 8.3, 0, 1.6, 0.12, 0.12, S);
    dil(o, 'k', '#9b9285', 0.22, 0.7, 0, 0.2, 1.5, 0.2, S);
    navesK.push([sx, sz, 0.25]);
  }
  // --- čekárna naproti, plakátovací plocha, box, kontejner, kontejnery na třídění, plot zahrady
  {
    const A = [122, 18.5],
      E_ = [146, 35.5],
      L = Math.hypot(24, 17),
      r = -Math.atan2(17, 24),
      B = (t, k = 0) => {
        const x = A[0] + (24 * t) / L - (17 / L) * k * -1,
          z = A[1] + (17 * t) / L + (24 / L) * k * -1;
        return new THREE.Matrix4().makeRotationY(r).setPosition(x, vyska(x, z), z);
      },
      pr = (t, k, f) => {
        const M = B(t, k);
        f((...a) => dil(o, ...a, M), M);
      };
    pr(6.6, 0.3, (d, M) => {
      d('k', '#4b2e22', 0, 2.45, 0.5, 6.9, 0.16, 2.9);
      d('k', '#6a4431', 0, 2.33, 1.9, 6.9, 0.22, 0.08);
      d('k', '#b08a4e', 0, 1.25, -0.8, 6.4, 2.2, 0.08);
      for (let i = 0; i < 7; i++) d('k', '#5b3d2a', -3.2 + i * 1.066, 1.25, -0.74, 0.08, 2.2, 0.06);
      for (const x of [-3.2, 3.2]) {
        d('k', '#a57f49', x, 1.25, 0, 0.08, 2.2, 1.6);
        d('k', '#4b2e22', x, 1.2, 1.7, 0.12, 2.4, 0.12);
      }
      d('k', '#4b2e22', 0, 1.2, 1.7, 0.12, 2.4, 0.12);
      d('k', '#8d6b45', 0, 0.5, -0.45, 5.6, 0.07, 0.42);
      for (const x of [-2.4, 0, 2.4]) d('k', '#3a4348', x, 0.25, -0.45, 0.06, 0.5, 0.36);
      d('v', '#4f585c', 2.6, 0.45, 1.2, 0.2, 0.8, 0.2);
      napis(
        1.9,
        1.3,
        (g, w, h) => {
          g.fillStyle = '#77756c';
          g.fillRect(0, 0, w, h);
          g.fillStyle = '#efe9d8';
          g.fillRect(0, 0, w, h * 0.2);
          g.fillStyle = '#a8483a';
          g.font = '800 34px sans-serif';
          g.textAlign = 'center';
          g.fillText('PLAKÁTOVACÍ PLOCHA', w / 2, h * 0.15, w - 14);
          for (let i = 0; i < 9; i++) {
            g.fillStyle = ['#f6f4ec', '#e8edf0', '#f3ead0'][i % 3];
            g.fillRect(24 + ((i * 83) % 240), 62 + ((i * 47) % 110), 42, 54);
          }
        },
        -4.35,
        1.25,
        0.7,
        0,
        M,
        0,
      );
      d('k', '#5b3d2a', -4.35, 1.25, 0.66, 2, 1.45, 0.05);
      d('v', '#8f9699', -3.4, 1.7, 2.3, 0.035, 3.4, 0.035);
      napis(
        0.62,
        0.8,
        (g, w, h) => {
          g.fillStyle = '#1d56a5';
          g.fillRect(0, 0, w, h);
          g.fillStyle = '#fff';
          g.fillRect(10, 10, w - 20, h * 0.6);
          g.fillStyle = '#1b1b1b';
          g.fillRect(20, 30, w - 40, 34);
          g.fillStyle = '#fff';
          g.fillRect(26, 36, w - 52, 12);
          g.font = '700 17px sans-serif';
          g.textAlign = 'center';
          g.fillText('ŘEPOV', w / 2, h * 0.88);
        },
        -3.4,
        3.1,
        2.34,
        0,
        M,
        0.2,
      );
    });
    pr(11.3, 0.3, (d, M) => {
      d('k', '#e9e9e6', 0, 1, 0, 1.7, 2, 0.7);
      napis(
        1.6,
        1.9,
        (g, w, h) => {
          g.fillStyle = '#ba1b22';
          g.fillRect(0, 0, w, h);
          g.fillStyle = '#f3f1ea';
          for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) if (i != 1) g.fillRect(8 + i * 66, 60 + j * 50, 58, 43);
        },
        0,
        1,
        0.36,
        0,
        M,
        0.1,
      );
    });
    for (const t of [-2, 0, 2]) {
      const M = B(18.2 + t, -0.5).elements;
      navesK.push([M[12], M[14], 1.4]);
    }
    pr(18.2, -0.5, d => {
      d('k', '#3a4553', 0, 1.35, 0, 6.1, 2.6, 2.4);
      for (let i = 0; i < 20; i++) d('k', '#313b48', -2.9 + i * 0.305, 1.35, 1.22, 0.13, 2.4, 0.05);
      d('k', '#2a323d', 1.2, 1.7, 1.26, 2.4, 1.1, 0.06);
      d('k', '#b98a55', 1.3, 0.22, 2.3, 2.8, 0.12, 1.7);
    });
    for (let i = 0; i < 7; i++)
      pr(L + 3 + i * 1.45, 1.1, d => {
        const b = ['#d9b22a', '#d9b22a', '#d9b22a', '#d28a22', '#24509c', '#24509c', '#d9b22a'][i];
        d('k', b, 0, 0.75, 0, 1.25, 1, 1);
        d('k', b, 0, 1.3, 0, 1.3, 0.12, 1.06);
        for (const x of [-0.45, 0.45]) d('v', '#222', x, 0.12, 0.3, 0.1, 0.12, 0.1);
      });
    // laťový plot
    const plot = (a, b) => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        r = Math.atan2(-(b[1] - a[1]), b[0] - a[0]),
        n = Math.ceil(l / 0.13);
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n,
          x = a[0] + (b[0] - a[0]) * t,
          z = a[1] + (b[1] - a[1]) * t,
          M = new THREE.Matrix4().makeRotationY(r).setPosition(x, vyska(x, z), z);
        dil(o, 'k', ['#6d4a36', '#62412f', '#77523c'][i % 3], 0, 0.85, 0, 0.105, 1.5, 0.025, M);
        if (i % 19 == 0) dil(o, 'k', '#4a2a1c', 0, 0.8, -0.06, 0.1, 1.7, 0.1, M);
      }
    };
    plot([120, 3.5], [118.8, 9.5]);
    plot([118.8, 9.5], [121.8, 17.6]);
    {
      const c = t => [A[0] + (24 * t) / L, A[1] + (17 * t) / L];
      plot([121.8, 17.6], c(2.2));
      plot(c(10.2), c(15));
      plot(c(21.4), c(L));
    }
    pr(-9.6, 1.2, d => {});
    {
      const x = 118.2,
        z = 14.2,
        M = new THREE.Matrix4().makeRotationY(-0.4).setPosition(x, vyska(x, z), z);
      dil(o, 'v', '#9aa1a3', 0, 3.6, 0, 0.07, 7.2, 0.07, M);
      dil(o, 'k', '#9aa1a3', -0.7, 7.15, 0, 1.5, 0.07, 0.07, M);
      dil(o, 'k', '#d9dcdc', -1.4, 7.1, 0, 0.6, 0.1, 0.22, M);
      dil(o, 'k', '#e6e2d6', -0.1, 3.4, 0.12, 0.95, 0.75, 0.05, M);
      dil(o, 'k', '#8fa5b2', -0.1, 3.4, 0.15, 0.78, 0.58, 0.03, M);
    }
  }
  // --- zvonička v parku
  {
    const x = 94.5,
      z = -3.4,
      B = new THREE.Matrix4().makeRotationY(-0.62).setPosition(x, vyska(x, z), z),
      d = (...a) => dil(o, ...a, B),
      j = (R, h, y, b, n = 4) => {
        const q = new THREE.Mesh(
          new THREE.ConeGeometry(R, h, n),
          new THREE.MeshStandardMaterial({
            color: barva(b),
            roughness: 0.8,
            flatShading: true,
          }),
        );
        q.applyMatrix4(
          new THREE.Matrix4()
            .makeRotationY(Math.PI / 4)
            .setPosition(0, y, 0)
            .premultiply(B),
        );
        q.castShadow = true;
        G_.add(q);
      };
    d('k', '#dfe2dc', 0, 0.35, 0, 2.3, 0.7, 2.3);
    d('k', '#eceee8', 0, 2.1, 0, 2, 3.2, 2);
    d('k', '#6d7f74', 0, 3.8, 0, 2.4, 0.18, 2.4);
    d('k', '#33413c', 0, 1.9, 1.02, 0.7, 1.3, 0.05);
    d('k', '#e6e2d6', 0, 2.9, 1.03, 1.1, 0.14, 0.08);
    j(1.6, 0.5, 4.1, '#46554e');
    for (const a of [-0.38, 0.38]) for (const b of [-0.38, 0.38]) d('k', '#2f3a35', a, 4.7, b, 0.1, 1, 0.1);
    d('v', '#a98d3d', 0, 4.7, 0, 0.2, 0.35, 0.2);
    j(0.8, 1.5, 5.9, '#33403b');
    d('k', '#2f5f7a', 1.9, 0.45, 0.4, 1.6, 0.08, 0.4);
    d('k', '#2f5f7a', 1.9, 0.75, 0.2, 1.6, 0.3, 0.06);
    navesK.push([x, z, 1.3]);
  }
  // --- Restaurace Radnice: bílý rizalit, pergola, palisáda, slunečníky
  {
    const w = (a, b, n) => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        r = Math.atan2(-(b[1] - a[1]), b[0] - a[0]),
        mx = (a[0] + b[0]) / 2,
        mz = (a[1] + b[1]) / 2,
        ns = [Math.sin(r), Math.cos(r)],
        z = (mx + ns[0] - 83) * (mx + ns[0] - 83) + (mz + ns[1] + 30) ** 2 > (mx - 83) ** 2 + (mz + 30) ** 2 ? 1 : -1;
      napis(
        l,
        6.6,
        (g, W, H) => {
          g.fillStyle = '#ece6da';
          g.fillRect(0, 0, W, H);
          g.fillStyle = '#a8604a';
          g.fillRect(0, H - 70, W, 70);
          const ok = (x, y, a, b) => {
            g.fillStyle = '#4a2f22';
            g.fillRect(x, y, a, b);
            g.fillStyle = '#3b4d59';
            g.fillRect(x + 9, y + 9, a / 2 - 13, b - 18);
            g.fillRect(x + a / 2 + 4, y + 9, a / 2 - 13, b - 18);
            g.fillStyle = 'rgba(200,220,232,.35)';
            g.fillRect(x + 9, y + 9, a / 2 - 13, b * 0.3);
          };
          for (let i = 0; i < n; i++) {
            const x = (W * (i + 0.5)) / n;
            ok(x - 75, 190, 150, 230);
            i == n >> 1 && n > 1 ? ok(x - 95, H - 470, 190, 470) : ok(x - 75, H - 430, 150, 230);
          }
          if (n > 1) {
            g.fillStyle = '#4a2f22';
            g.font = '700 76px serif';
            g.textAlign = 'center';
            g.fillText('RESTAURACE RADNICE', W / 2, 120, W - 60);
          }
        },
        mx + ns[0] * z * 0.06,
        vyska(mx, mz) + 3.45,
        mz + ns[1] * z * 0.06,
        z > 0 ? r : r + Math.PI,
        new THREE.Matrix4(),
        0.08,
      );
    };
    w([87.5, -41.4], [94.3, -33.9], 3);
    w([94.9, -21.4], [91.4, -18.2], 1);
    const [x, z, r] = PERG,
      y = vyska(x, z) + 0.05,
      B = new THREE.Matrix4().makeRotationY(Math.atan2(0.74, -0.67)).setPosition(x, y, z),
      d = (...a) => dil(o, ...a, B);
    d('k', '#a7a092', 0, 0.02, 0.8, 9.6, 0.14, 7);
    for (const a of [-4.4, -1.5, 1.5, 4.4]) d('k', '#4e2f20', a, 1.25, 2.4, 0.16, 2.5, 0.16);
    d('k', '#4e2f20', 0, 2.5, 2.4, 9.4, 0.18, 0.16);
    {
      const R = new THREE.Matrix4().makeRotationX(0.2).setPosition(0, 2.95, 0.2).premultiply(B);
      dil(o, 'k', '#6e3b2b', 0, 0, 0, 10, 0.1, 5.4, R);
      for (let i = 0; i < 14; i++) dil(o, 'k', '#4e2f20', -4.7 + i * 0.72, -0.1, 0, 0.08, 0.12, 5.3, R);
    }
    const piva = [];
    const stul = (a, b, s) => {
      d('k', '#8a5a33', a, 0.78, b, 1.8, 0.06, 0.75);
      for (const e of [-1, 1]) {
        d('k', '#8a5a33', a, 0.46, b + e * 0.7, 1.8, 0.05, 0.28);
        d('k', '#3a2a20', a + e * 0.75, 0.38, b, 0.07, 0.76, 1.2);
      }
      for (let i = 0; i < s; i++) {
        piva.push(
          new THREE.Matrix4()
            .makeRotationY(i * 2.1)
            .setPosition(a - 0.5 + i * 0.5, 0.81, b + (i % 2 ? 0.12 : -0.12))
            .premultiply(B),
        );
      }
    };
    stul(-3, 0.6, 3);
    stul(0, 0.6, 2);
    stul(3, 0.6, 1);
    stamgasti = [
      [-3.4, -0.1, 5, '#55703f', 0],
      [-2.5, -0.1, 2, '#2f5f96', 0],
      [0.3, 1.3, 1, '#a8483a', Math.PI],
    ].map(([a, b, t, q, k]) => {
      const p = postava(t, q, '#33424a', VLAS[t % 5], '#dba98a'),
        v = new THREE.Vector3(a, -0.4, b).applyMatrix4(B);
      p.position.copy(v);
      p.rotation.y = Math.atan2(0.74, -0.67) - Math.PI / 2 + k;
      p.hyb(0, -1, 0);
      G_.add(p);
      return p;
    });
    // palisáda terasy a zavřené slunečníky
    for (let i = 0; i < 34; i++) {
      // vchod na terasu od ulice
      if (i > 13 && i < 18) continue;
      const t = i / 33,
        X = 99.2 + (103.2 - 99.2) * Math.min(1, t * 1.6) - (t > 0.62 ? (t - 0.62) * 16 : 0),
        Z = -41 + t * 17.5,
        M = new THREE.Matrix4().setPosition(X, vyska(X, Z), Z);
      dil(o, 'v', '#4a342a', 0, 0.45, 0, 0.17, 0.95 + (i % 3) * 0.08, 0.17, M);
    }
    for (const [X, Z, b] of [
      [98.4, -30.5, '#2f7a55'],
      [100.3, -34.2, '#2f7a55'],
      [99.6, -27.6, '#a8322c'],
    ]) {
      const M = new THREE.Matrix4().setPosition(X, vyska(X, Z), Z);
      dil(o, 'v', '#e6e0d0', 0, 1.4, 0, 0.03, 2.8, 0.03, M);
      const q = new THREE.Mesh(
        new THREE.ConeGeometry(1.8, 0.6, 8),
        new THREE.MeshStandardMaterial({
          color: barva(b),
          roughness: 0.9,
          side: 2,
          flatShading: true,
        }),
      );
      q.position.set(X, vyska(X, Z) + 2.75, Z);
      q.castShadow = true;
      G_.add(q);
      dil(o, 'v', '#8a5a33', 0, 0.75, 0, 0.55, 0.05, 0.55, M);
      piva.push(new THREE.Matrix4().makeTranslation(0.15, 0.775, 0.1).premultiply(M));
    }
    const sklo = new THREE.InstancedMesh(vecG('pullitr'), vecM(), piva.length);
    // materiál sdílí s popelnicemi, které mají barvu kusu; bez ní by three.js kreslilo černě
    piva.forEach((m, i) => (sklo.setMatrixAt(i, m), sklo.setColorAt(i, barva('#ffffff'))));
    sklo.frustumCulled = false;
    G_.add(sklo);
    zblizka.push([sklo, 97, -33, 45]);
  }
  const m = new THREE.Mesh(
    geo(o.p, { col: o.c, no: o.no }),
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78 }),
  );
  m.castShadow = m.receiveShadow = true;
  G_.add(m);
  // vrátnice u vjezdu k Preymesseru
  {
    const q = { p: [], c: [] },
      x = VRB[0],
      z = VRB[1],
      B = new THREE.Matrix4().makeRotationY(-Math.PI / 2 + 0.02).setPosition(x, vyska(x, z), z),
      d = (...a) => dil(q, ...a, B);
    d('k', '#e4e6e6', 0, 1.3, 0, 2.4, 2.6, 2.4);
    d('k', '#1f3f77', 0, 2.7, 0, 2.8, 0.18, 2.8);
    d('k', '#2c3b44', 0, 1.6, 1.21, 1.9, 0.95, 0.04);
    d('k', '#2c3b44', 1.21, 1.6, 0, 0.04, 0.95, 1.7);
    d('k', '#6d7478', -1.21, 1.05, 0.3, 0.04, 2.05, 0.85);
    const g = new THREE.Mesh(
      geo(q.p, { col: q.c, no: q.no }),
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }),
    );
    g.castShadow = true;
    G_.add(g);
    napis(
      1.8,
      0.42,
      (g, w, h) => {
        g.fillStyle = '#fff';
        g.fillRect(0, 0, w, h);
        g.fillStyle = '#1f3f77';
        g.font = '800 52px sans-serif';
        g.textAlign = 'center';
        g.fillText('VRÁTNICE', w / 2, h * 0.76);
      },
      0,
      2.35,
      1.24,
      0,
      B,
      0.2,
    );
  }
  return G_;
}
// ---- vrátný
const VRB = [192.5, -529.6];
let vrat = null;
const NADAVKY = [
    'Hej! Co tu do háje děláš?!',
    'Okamžitě toho nech, ty pako!',
    'Tohle je firemní parkoviště, ne okruh v Mostě!',
    'Vypadni odsud, vole, nebo volám policajty!',
    'Víš, kolik ten asfalt stál, blbče?!',
    'Gumy si pal doma před barákem!',
    'Mám tvoji značku, ty hovado!',
    'Do prdele, zase tenhle růžovej magor!',
    'Stůj! Říkám stůj, sakra!',
    'Já jsem ve službě sám, ty idiote!',
    'Řeknu to starostovi!',
    'Kdo to má po tobě uklízet, trubko?!',
  ],
  KONCI = ['No proto. A mazej domů!', 'Ještě jednou a letíš, rozumíš?!'];
const POSAD = ['Zase nic, konečně klid.', 'Kafe mi mezitím vystydlo, doprčic.'];
function vratInit() {
  vrat = postava(2, '#2c4a7c', '#22262c', '#7d7870', '#dba98a');
  vrat.visible = false;
  vrat.x = VRB[0] - 2;
  vrat.z = VRB[1] - 4;
  scene.add(vrat);
  const s = bublina();
  s.position.y = 2.05;
  vrat.add(s);
  vrat.bub = s;
  vrat.t = 0;
  vrat.i = 0;
  vrat.klid = 0;
}
function krikni(t, s = 2.6) {
  napisBub(vrat.bub, t);
  vrat.t = s;
  rekni(t, 0.7);
}
function vratKrok(dt, X, Z) {
  if (!vrat) vratInit();
  const h = hra,
    p = vrat;
  p.t -= dt;
  if (p.t <= 0) p.bub.visible = false;
  const zde = naDrift(X, Z),
    dr = h.au && zde && Math.abs(h.bok || 0) > 1.8 && Math.hypot(h.vx, h.vz) > 4;
  if (dr) {
    p.klid = 0;
    if (!p.visible) {
      p.visible = true;
      [p.x, p.z] = [VRB[0] - 1.9, VRB[1] - 3.6];
      p.faze = 0;
      p.ux = p.uz = 0;
      krikni(NADAVKY[0]);
      p.i = 1;
    }
    p.hon = 1;
  } else p.klid += dt;
  if (!p.visible) return;
  let tx,
    tz,
    s = 5.4;
  if (p.hon && p.klid > (zde ? 7 : 3)) {
    p.hon = 0;
    p.dom = 0;
    krikni(KONCI[p.i % 2]);
  }
  if (p.hon) {
    tx = X;
    tz = Z;
  } else {
    tx = VRB[0] - 1.9;
    tz = VRB[1] - 3.6;
    s = 2;
  }
  let d = k2(p.x, p.z, tx, tz),
    u = Math.atan2(-(tz - p.z), tx - p.x);
  const st = p.hon ? 5.2 : 0.4;
  if (!p.hon && d < 0.6) {
    if (!p.dom) {
      p.dom = 1;
      krikni(POSAD[p.i % 2], 2);
    }
    if (p.t <= 0) {
      p.visible = false;
      return;
    }
  }
  if (p.hon && p.t <= -0.5) krikni(NADAVKY[p.i++ % NADAVKY.length]);
  const jde = d > st ? 1 : 0;
  if (jde) {
    const x = p.x + Math.cos(u) * s * dt,
      z = p.z - Math.sin(u) * s * dt;
    if (volno(x, z)) {
      p.x = x;
      p.z = z;
    } else if (volno(x, p.z)) p.x = x;
    else if (volno(p.x, z)) p.z = z;
  }
  const [ex, ez] = hraUhyb(p, p.x, p.z, dt);
  p.rr = (p.rr ?? u) + Math.atan2(Math.sin(u - (p.rr ?? u)), Math.cos(u - (p.rr ?? u))) * Math.min(1, dt * 8);
  p.faze += dt * krokFaze(s, 1, s > 4 ? 1 : 0, p.m);
  p.position.set(ex, vyska(ex, ez) + (naDrift(ex, ez) ? 0.07 : 0), ez);
  p.rotation.set(0, p.rr, 0);
  p.hyb(p.faze, jde ? 1 : p.hon && Math.sin((h.mapT || 0) * 9) > -0.3 ? 2 : 0, jde && s > 4 ? 1 : 0, 0);
}
