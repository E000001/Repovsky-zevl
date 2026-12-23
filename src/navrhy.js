// ---------- návrhy ----------
const G = {
  k: new THREE.BoxGeometry(1, 1, 1).toNonIndexed(),
  v: new THREE.CylinderGeometry(1, 1, 1, 14).toNonIndexed(),
  // tenké trubky a sloupky: méně hran, na obrazovce mají pár bodů
  u: new THREE.CylinderGeometry(1, 1, 1, 6).toNonIndexed(),
  s: new THREE.IcosahedronGeometry(1, 2),
};
function dil(o, g, b, x, y, z, sx, sy, sz, M) {
  const m = new THREE.Matrix4()
      .compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(sx, sy, sz))
      .premultiply(M),
    gg = (typeof g == 'string' ? G[g == 'v' && sx < 0.13 && sz < 0.13 ? 'u' : g] : g).clone().applyMatrix4(m),
    q = gg.attributes.position.array,
    nn = gg.attributes.normal.array,
    c = barva(b);
  o.no ??= [];
  for (let i = 0; i < q.length; i++) {
    o.p.push(q[i]);
    o.no.push(nn[i]);
  }
  if (o.e) for (let i = 0; i < q.length / 3; i++) o.e.push(lesk);
  for (let i = 0; i < q.length / 3; i++) o.c.push(c.r, c.g, c.b);
}
const DR = '#9c6b3f',
  KO = '#3a4348',
  LI = '#5d9a45';
const PRVKY = {
  strom: (d, n) => {
    d('v', '#6b5440', 0, 1.9, 0, 0.13, 3.7, 0.13);
    d('L', '#738a5e', 0, 4.6, 0, 2.3, 2.5, 2.3);
    d('k', '#8d8579', 0, 0.03, 0, 1.5, 0.06, 1.5);
  },
  strom_m: d => {
    d('k', '#8f897d', 0, 0.03, 0, 1.5, 0.08, 1.5);
    d('v', '#6b5440', 0, 1.5, 0, 0.09, 2.9, 0.09);
    d('L', '#7c9166', 0, 3.4, 0, 1.5, 1.7, 1.5);
  },
  tresen: d => {
    d('v', '#5c4438', 0, 1.5, 0, 0.12, 3, 0.12);
    d('L', '#f3a9c8', 0, 3.4, 0, 2.1, 1.8, 2.1);
  },
  lavice: d => {
    for (let i = 0; i < 4; i++) d('k', DR, 0, 0.47, -0.18 + i * 0.13, 1.9, 0.05, 0.1);
    for (let i = 0; i < 3; i++) d('k', DR, 0, 0.62 + i * 0.14, -0.26 - i * 0.03, 1.9, 0.1, 0.04);
    d('k', KO, -0.7, 0.23, 0, 0.08, 0.46, 0.45);
    d('k', KO, 0.7, 0.23, 0, 0.08, 0.46, 0.45);
  },
  kvet: d => {
    d('k', '#b7b0a2', 0, 0.3, 0, 2, 0.6, 1);
    d('L', '#d6457f', -0.5, 0.75, 0, 0.5, 0.4, 0.45);
    d('L', '#f0c040', 0.1, 0.8, 0.05, 0.5, 0.4, 0.45);
    d('L', '#7da84a', 0.6, 0.75, 0, 0.45, 0.45, 0.45);
  },
  kola: d => {
    for (let i = -2; i < 3; i++) {
      d('k', KO, i * 0.7, 0.4, -0.35, 0.05, 0.8, 0.05);
      d('k', KO, i * 0.7, 0.4, 0.35, 0.05, 0.8, 0.05);
      d('k', KO, i * 0.7, 0.8, 0, 0.05, 0.05, 0.75);
    }
  },
  lampa: (d, n, o) => {
    d('v', KO, 0, 2.3, 0, 0.06, 4.6, 0.06);
    d('k', KO, 0, 4.6, 0.3, 0.16, 0.08, 0.8);
    o.l.push([0, 4.52, 0.45]);
  },
  stupne: (d, n, o) => {
    for (let i = 0; i < 4; i++) d('k', '#b9b2a4', 0, o.st[i] - 0.18, i * 0.75 + 0.2, 4.5, 0.5, 0.8);
  },
  stul: d => {
    d('k', DR, 0, 0.75, 0, 1.9, 0.07, 0.8);
    d('k', DR, 0, 0.45, 0.75, 1.9, 0.06, 0.3);
    d('k', DR, 0, 0.45, -0.75, 1.9, 0.06, 0.3);
    d('k', KO, -0.7, 0.37, 0, 0.08, 0.74, 1.3);
    d('k', KO, 0.7, 0.37, 0, 0.08, 0.74, 1.3);
  },
  pitko: d => {
    d('k', '#8d979b', 0, 0.5, 0, 0.35, 1, 0.35);
    d('v', '#4aa9c9', 0, 1.01, 0, 0.13, 0.04, 0.13);
  },
  vyveska: d => {
    d('k', KO, -0.9, 1, 0, 0.08, 2, 0.08);
    d('k', KO, 0.9, 1, 0, 0.08, 2, 0.08);
    d('k', '#f4f1e6', 0, 1.5, 0, 1.7, 1, 0.08);
    d('k', DR, 0, 2.1, 0, 2.1, 0.08, 0.5);
  },
  pergola: d => {
    for (const x of [-2.2, 2.2]) for (const z of [-1.8, 1.8]) d('k', DR, x, 1.3, z, 0.16, 2.6, 0.16);
    for (let i = -4; i < 5; i++) d('k', DR, i * 0.55, 2.65, 0, 0.09, 0.14, 4.3);
  },
  zahon: d => {
    d('k', DR, 0, 0.25, 0, 3.4, 0.5, 1.3);
    for (let i = -3; i < 4; i++) d('L', i % 2 ? '#7da84a' : '#c8553d', i * 0.45, 0.68, 0, 0.32, 0.35, 0.42);
  },
  houpacka: d => {
    for (const x of [-1.6, 1.6]) {
      d('k', '#c30f71', x, 1.2, -0.5, 0.1, 2.4, 0.1);
      d('k', '#c30f71', x, 1.2, 0.5, 0.1, 2.4, 0.1);
    }
    d('k', '#c30f71', 0, 2.4, 0, 3.4, 0.1, 0.1);
    for (const x of [-0.7, 0.7]) {
      d('k', KO, x, 1.4, 0, 0.03, 1.9, 0.03);
      d('k', DR, x, 0.45, 0, 0.5, 0.06, 0.25);
    }
  },
};
// dlažba: m^2 vzory podle druhu povrchu, přechod má pruhy
let vzD, vzP, vzZ;
const prechod = (m, i) => m == 1 && i == 1,
  dlUV = (m, i, x, z) =>
    prechod(m, i)
      ? [(x * -0.447 + z * 0.894) / 1, (x * 0.894 + z * 0.447) / 1]
      : m == 7 || m == 1 || m == 5
        ? [(x * 0.8 + z * 0.6) / 2.4, (-x * 0.6 + z * 0.8) / 2.4]
        : [x / 3, z / 3];
function matDlazba(b, m, i) {
  vzD ??= platno(512, 512, (x, w) => {
    x.fillStyle = '#8f8b84';
    x.fillRect(0, 0, w, w);
    const a = 64;
    for (let j = 0; j < 8; j++)
      for (let k = -1; k < 9; k++) {
        const l = 0.8 + rnd() * 0.2;
        x.fillStyle = `rgb(${(255 * l) | 0},${(252 * l) | 0},${(246 * l) | 0})`;
        x.fillRect(k * a * 1 + ((j % 2) * a) / 2 + 2, j * a + 2, a - 4, a - 4);
        x.fillStyle = 'rgba(255,255,255,.25)';
        x.fillRect(k * a + ((j % 2) * a) / 2 + 2, j * a + 2, a - 4, 3);
      }
    for (let k = 0; k < 2500; k++) {
      x.fillStyle = `rgba(60,50,40,${rnd() * 0.09})`;
      x.fillRect(rnd() * w, rnd() * w, 3, 3);
    }
  });
  vzP ??= platno(256, 256, (x, w) => {
    x.fillStyle = '#fff';
    x.fillRect(0, 0, w, w);
    for (let k = 0; k < 9000; k++) {
      const l = rnd();
      x.fillStyle = l < 0.5 ? `rgba(50,45,40,${rnd() * 0.16})` : `rgba(255,255,255,${rnd() * 0.3})`;
      x.fillRect(rnd() * w, rnd() * w, 2, 2);
    }
  });
  vzZ ??= platno(64, 64, (x, w) => {
    x.fillStyle = '#5b5a58';
    x.fillRect(0, 0, w, w);
    x.fillStyle = '#fbfaf4';
    x.fillRect(0, 0, w / 2, w);
  });
  return new THREE.MeshStandardMaterial({
    color: prechod(m, i) ? 0xffffff : barva(b),
    map: prechod(m, i) ? vzZ : m == 3 || m == 4 || m == 6 || b == '#9db37c' ? vzP : vzD,
    roughness: 0.9,
    envMapIntensity: 0.6,
  });
}
function obruba(m, y0, g) {
  const p = [];
  for (const [k, l] of D.obruby)
    if (k == m)
      for (let i = 0; i + 5 < l.length; i += 3) {
        const x = l[i],
          z = l[i + 2],
          X = l[i + 3],
          Z = l[i + 5],
          L = Math.hypot(X - x, Z - z);
        if (L < 0.05) continue;
        const nx = (-(Z - z) / L) * 0.07,
          nz = ((X - x) / L) * 0.07,
          a = l[i + 1] - y0,
          b = l[i + 4] - y0,
          h = 0.2,
          f = (u, v, w, q) => p.push(...u, ...v, ...w, ...u, ...w, ...q),
          A = [x + nx, a + h, z + nz],
          B = [X + nx, b + h, Z + nz],
          C = [X - nx, b + h, Z - nz],
          E = [x - nx, a + h, z - nz],
          dn = q => [q[0], q[1] - 0.3, q[2]];
        f(A, B, C, E);
        f(A, B, dn(B), dn(A));
        f(E, C, dn(C), dn(E));
      }
  if (!p.length) return;
  const q = new THREE.Mesh(geo(p), new THREE.MeshStandardMaterial({ color: barva('#c3c0b8'), roughness: 0.9, side: 2 }));
  q.receiveShadow = true;
  g.add(q);
}
let plM,
  noc_ = 0;
function plochyMaska() {
  const c = document.createElement('canvas');
  c.width = D.W;
  c.height = D.H;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.fillStyle = x.strokeStyle = '#fff';
  x.lineWidth = 0.8;
  for (const [, t] of D.plochy)
    for (let i = 0; i < t.length; i += 9) {
      x.beginPath();
      for (let k = 0; k < 9; k += 3) x.lineTo(t[i + k] + D.W / 2, t[i + k + 2] + D.H / 2);
      x.closePath();
      x.fill();
      x.stroke();
    }
  plM = x.getImageData(0, 0, D.W, D.H).data;
  x.clearRect(0, 0, D.W, D.H);
  x.lineCap = x.lineJoin = 'round';
  D.ulice.forEach((l, i) => {
    x.lineWidth = i == 0 ? 8.6 : i == 1 ? 11 : 7.6;
    x.beginPath();
    for (let k = 0; k < l.length; k += 2) x.lineTo(l[k] + D.W / 2, l[k + 1] + D.H / 2);
    x.stroke();
  });
  x.lineWidth = 1;
  for (const P of [
    DRIFT,
    VJEZD,
    [
      [88, -46],
      [104, -42],
      [104, -31],
      [96, -27],
      [90, -31],
    ],
    [
      [-1.6, -4.9],
      [15, -4.9],
      [15, -8],
      [8.8, -8],
      [8.8, -13],
      [6.4, -13],
      [6.4, -8],
      [-1.6, -8],
    ].map(q => POT(...q)),
    [-1, 1, 1, -1].map((s, i) => doHr((i < 2 ? -1 : 1) * 22.5, s * 11)),
    [
      [71, -193],
      [88, -190.5],
      [82.5, -158],
      [66, -160.5],
    ],
  ]) {
    x.beginPath();
    for (const [a, b] of P) x.lineTo(a + D.W / 2, b + D.H / 2);
    x.fill();
  }
  bezTravy = x.getImageData(0, 0, D.W, D.H).data;
}
let bezTravy;
function navrhy() {
  const sv = [];
  for (let m = 1; m < 10; m++) {
    const o = { p: [], c: [], l: [] },
      kor = [],
      [mx, mz] = D.mista[m],
      y0 = vyska(mx, mz);
    D.prvky
      .filter(p => p[5] == m)
      .forEach(([t, x, y, z, r], n) => {
        if (t == 'stupne') {
          let b = 1e9,
            N_;
          for (const [w, l] of D.klen) {
            const c = trasa(l);
            if (c.L < 4) continue;
            for (let e = 0; e < c.L; e += 1) {
              const k = bod(c, e),
                v = Math.hypot(k.x - x, k.z - z);
              if (v < b) {
                b = v;
                N_ = [k, w];
              }
            }
          }
          const [k, w] = N_,
            ux = (x - k.x) / b,
            uz = (z - k.z) / b;
          x = k.x + ux * (w / 2 - 0.3);
          z = k.z + uz * (w / 2 - 0.3);
          y = 0;
          r = Math.atan2(ux, uz);
          const h0 = k.y + 0.2;
          o.st = [0, 1, 2, 3].map(i =>
            Math.max(h0 + i * 0.14, vyska(x + ux * (i * 0.75 + 0.2), z + uz * (i * 0.75 + 0.2)) + 0.08),
          );
        }
        const M = new THREE.Matrix4().makeRotationY(r).setPosition(x, y, z),
          q = o.l.length;
        PRVKY[t](
          (g, b, ...a) => {
            if (g != 'L') return dil(o, g, b, ...a, M);
            const v = new THREE.Vector3(a[0], a[1], a[2]).applyMatrix4(M);
            kor.push([v.x, v.y - y0, v.z, a[3], a[4], a[5], n * 1.9 + r, barva(b)]);
          },
          n,
          o,
        );
        for (let i = q; i < o.l.length; i++) {
          const v = new THREE.Vector3(...o.l[i]).applyMatrix4(M);
          sv.push([v, m, r]);
        }
      });
    const g = new THREE.Group();
    g.position.y = y0;
    const a = new THREE.Mesh(
      geo(
        o.p.map((v, i) => (i % 3 == 1 ? v - y0 : v)),
        { col: o.c },
      ),
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 }),
    );
    a.castShadow = a.receiveShadow = true;
    g.add(a);
    if (kor.length) {
      const k = instan(gList, matList, kor);
      k.frustumCulled = false;
      g.add(k);
    }
    obruba(m, y0, g);
    const pl = [];
    D.plochy
      .filter(p => p[2] == m)
      .forEach(([b, t], i) => {
        const u = [];
        for (let k = 0; k < t.length; k += 3) u.push(...dlUV(m, i, t[k], t[k + 2]));
        const q = new THREE.Mesh(geo(t, { uv: u }), matDlazba(b, m, i));
        Object.assign(q.material, {
          side: 2,
          transparent: true,
          polygonOffset: true,
          polygonOffsetFactor: -1 - i,
          polygonOffsetUnits: -2,
        });
        q.receiveShadow = true;
        scene.add(q);
        pl.push(q);
      });
    scene.add(g);
    plotZModelu(g, 1);
    skup[m] = { g, pl, k: 1 };
  }
  matLampa = new THREE.MeshBasicMaterial({ color: 0xffe2a8 });
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.3, 0.08, 0.5), matLampa, sv.length),
    M = new THREE.Matrix4();
  sv.forEach(([v, , r], i) => im.setMatrixAt(i, M.makeRotationY(r).setPosition(v)));
  skup.lampy = im;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d'),
    gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,205,120,.9)');
  gr.addColorStop(1, 'rgba(255,205,120,0)');
  x.fillStyle = gr;
  x.fillRect(0, 0, 64, 64);
  skup.zar = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(15, 15).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(c),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0,
    }),
    sv.length,
  );
  sv.forEach(([v], i) => skup.zar.setMatrixAt(i, M.makeTranslation(v.x, vyska(v.x, v.z) + 0.3, v.z)));
  scene.add(im, skup.zar);
}
// čekárna a výstražníky stojí už dnes
function dnesni() {
  const o = { p: [], c: [] },
    pr = (x, z, r, f) => {
      const M = new THREE.Matrix4().makeRotationY(r).setPosition(x, vyska(x, z), z);
      f((g, b, ...a) => dil(o, g, b, ...a, M));
    };
  // čekárna je v naves.js
  const m = new THREE.Mesh(
    geo(o.p, { col: o.c, no: o.no }),
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }),
  );
  m.castShadow = m.receiveShadow = true;
  scene.add(m);
}
