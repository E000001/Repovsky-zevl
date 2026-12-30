// ---------- zeleň ----------
let matList, gList, gKer, gZivy;
// směry hlavních větví koruny
const HRUDY = [
  [0.1, 0.99, 0.05],
  [0.86, 0.35, 0.37],
  [-0.7, 0.45, 0.55],
  [-0.45, 0.3, -0.84],
  [0.5, 0.5, -0.71],
  [0.25, -0.3, 0.92],
  [-0.95, -0.25, -0.2],
  [0.7, -0.4, -0.59],
];
function listi() {
  const t = platno(256, 256, (x, w) => {
    const shl = Array.from({ length: 13 }, (_, i) => [
      Math.cos(i * 2.4) * Math.sqrt(i / 13) * 86,
      Math.sin(i * 2.4) * Math.sqrt(i / 13) * 86,
    ]);
    for (let i = 0; i < 520; i++) {
      const a = rnd() * 6.28,
        r = Math.sqrt(rnd()) * 37,
        q = shl[i % 13],
        X = w / 2 + q[0] + Math.cos(a) * r,
        Y = w / 2 + q[1] + Math.sin(a) * r,
        k = 5.5 + rnd() * 6,
        l = 0.5 + 0.38 * (i / 520) + rnd() * 0.2;
      x.save();
      x.translate(X, Y);
      x.rotate(rnd() * 6.28);
      x.fillStyle = `rgb(${(235 * l) | 0},${(250 * l) | 0},${(205 * l) | 0})`;
      x.beginPath();
      x.moveTo(-k, 0);
      x.quadraticCurveTo(0, -k * 0.75, k, 0);
      x.quadraticCurveTo(0, k * 0.75, -k, 0);
      x.fill();
      x.strokeStyle = 'rgba(60,80,30,.35)';
      x.beginPath();
      x.moveTo(-k, 0);
      x.lineTo(k, 0);
      x.stroke();
      x.restore();
    }
  });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  matList = new THREE.MeshStandardMaterial({
    map: t,
    alphaTest: 0.42,
    side: 2,
    vertexColors: true,
    roughness: 0.8,
    envMapIntensity: 0.7,
  });
  matList.onBeforeCompile = q => {
    q.uniforms.cas = cas_;
    q.uniforms.vitr = vitr;
    q.uniforms.blz = blz;
    q.vertexShader = q.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float cas,vitr;uniform vec4 blz;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
    #ifdef USE_INSTANCING
    vec2 ip=instanceMatrix[3].xz;transformed.xz+=vitr*(.025*sin(cas*1.3+ip.x*.2+ip.y*.13)*(position.y+1.)+.018*sin(cas*4.1+position.x*9.+position.z*7.+ip.x));
#ifdef DALEKO
if(distance(ip,blz.xy)<blz.z)transformed*=0.;
#else
if(distance(ip,blz.xy)>=blz.z)transformed*=0.;
#endif
    #endif`,
      );
    q.fragmentShader = q.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      'vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;',
    );
  };
  const mk = (n, vel, kul) => {
    const p = [],
      u = [],
      no = [],
      c = [],
      q = new THREE.Quaternion(),
      e = new THREE.Euler();
    for (let i = 0; i < n; i++) {
      const y = 1 - (2 * (i + 0.5)) / n,
        f = i * 2.39996,
        r = Math.sqrt(1 - y * y),
        d = new THREE.Vector3(Math.cos(f) * r, y, Math.sin(f) * r),
        // koruna z několika hrud: mezi nimi je vidět dovnitř a obrys není koule
        hr = Math.max(...HRUDY.map(h => d.x * h[0] + d.y * h[1] + d.z * h[2])),
        R = kul
          ? 0.56 + rnd() * 0.22
          : 0.3 + 0.52 * THREE.MathUtils.smoothstep(hr, 0.55, 0.97) + rnd() * 0.12 - (d.y < -0.4 ? 0.1 : 0),
        s = vel * (0.8 + rnd() * 0.4) * (d.y < -0.15 ? 0.78 : 1),
        od = rnd();
      q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), d).multiply(
        new THREE.Quaternion().setFromEuler(e.set(rnd() * 1.1 - 0.55, rnd() * 1.1 - 0.55, rnd() * 6.28)),
      );
      const V = [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([a, b]) => new THREE.Vector3(a * s, b * s, 0).applyQuaternion(q).addScaledVector(d, R));
      for (const k of [0, 1, 2, 0, 2, 3]) {
        const v = V[k];
        p.push(v.x, v.y, v.z);
        u.push([0, 1, 1, 0][k], [0, 0, 1, 1][k]);
        const m = v
          .clone()
          .normalize()
          .multiplyScalar(0.8)
          .add(new THREE.Vector3(0, 0.35, 0))
          .normalize();
        no.push(m.x, m.y, m.z);
        const l = THREE.MathUtils.clamp(0.3 + 0.52 * v.length() * 0.85 + 0.2 * v.y, 0.3, 1.12) * (0.88 + 0.24 * od);
        c.push(l * (0.94 + 0.12 * od), l, l * 0.94);
      }
    }
    const g = geo(p, { uv: u, col: c });
    g.setAttribute('normal', new THREE.Float32BufferAttribute(no, 3));
    return g;
  };
  gList = mk(mobil ? 34 : 64, mobil ? 0.5 : 0.4);
  // víc menších chomáčů, z několika velkých byly „spadlé větve“
  gKer = mk(mobil ? 14 : 30, mobil ? 0.46 : 0.34, 1);
  gZivy = mk(mobil ? 6 : 9, 0.72);
}
const zel = (b, c, svet) => {
  c.setHex(b);
  const H = {};
  c.getHSL(H);
  let h = H.h;
  if (h > 0.3) h = 0.275 + (h - 0.3) * 0.12;
  else if (h > 0.16) h = Math.max(0.235, h);
  return c.setHSL(h, Math.min(0.55, Math.max(0.3, H.s + 0.14)), Math.min(0.36, Math.max(0.18, H.l * svet * 0.9)));
};
const instan = (g, m, L, st = true) => {
  const o = new THREE.InstancedMesh(g, m, L.length),
    O = new THREE.Object3D();
  L.forEach(([x, y, z, sx, sy, sz, r, c], i) => {
    O.position.set(x, y, z);
    O.rotation.set(0, r, 0);
    O.scale.set(sx, sy, sz);
    O.updateMatrix();
    o.setMatrixAt(i, O.matrix);
    if (c) o.setColorAt(i, c);
  });
  o.castShadow = st;
  o.receiveShadow = true;
  return o;
};
function stromy() {
  listi();
  const K = [],
    Km = [];
  // po blocích 155 x 190 m, ať se nekreslí, co není vidět
  const bl = {},
    do_ = (k, x, z, v) => {
      const q = Math.floor((x / D.W + 0.5) * 8) + ',' + Math.floor((z / D.H + 0.5) * 8);
      (bl[q] ??= { k: [], t: [], b: [] })[k].push(v);
    };
  // stříbrný smrk před Radnicí (poloha z leteckého snímku)
  const je = [[98.5, vyska(98.5, -13), -13, 2.1, 8.5, 2.1, 1, new THREE.Color().setHSL(0.4, 0.14, 0.27)]];
  D.stromy.forEach(([x, z, h, r, b, q5], i) => {
    if (q5 == 3) {
      // túje podle pohledů: štíhlý kužel
      je.push([
        x,
        vyska(x, z) - 0.05,
        z,
        h * 0.11 + 0.25,
        h,
        h * 0.11 + 0.25,
        i,
        new THREE.Color().setHSL(0.27, 0.26, 0.2 + (i % 4) * 0.012),
      ]);
      return;
    }
    if (q5 == 4) {
      // hustá přerostlá túje nebo tis: široký tmavý chomáč až k zemi
      do_('k', x, z, [
        x,
        vyska(x, z) + h * 0.4,
        z,
        r * 1.2,
        h * 0.66,
        r * 1.2,
        i * 2.4,
        new THREE.Color().setHSL((b & 255) / 255, 0.2, 0.15 + (i % 4) * 0.012),
      ]);
      return;
    }
    if (q5) {
      je.push([
        x,
        vyska(x, z) - 0.05,
        z,
        h * (q5 > 1 ? 0.24 : 0.21),
        h * 1.04,
        h * (q5 > 1 ? 0.24 : 0.21),
        i,
        new THREE.Color().setHSL(0.36, 0.26, 0.17 + (i % 4) * 0.012),
      ]);
      return;
    }
    // asi každý osmý strom je smrk nebo túje
    if (h > 4.5 && (i * 7919) % 97 < 12 && Math.hypot(x - 112, z) > 75) {
      const t = (i * 31) % 5 < 2,
        w = t ? h * 0.13 + 0.25 : Math.min(r * 0.95, h * 0.24);
      je.push([
        x,
        vyska(x, z) - 0.05,
        z,
        w,
        h * (t ? 0.8 : 1),
        w,
        i,
        new THREE.Color().setHSL(t ? 0.26 : 0.31, 0.24, (t ? 0.24 : 0.2) + (i % 5) * 0.012),
      ]);
      return;
    }
    const y = vyska(x, z),
      kh = h * 0.8,
      w = r * 1.12;
    do_('k', x, z, [x, y + h - kh / 2, z, w, (kh / 2) * 1.02, w, i * 2.4, zel(b, new THREE.Color(), 1.0 + (i % 7) * 0.03)]);
    do_('t', x, z, [x, y + h * 0.25, z, h * 0.028 + 0.05, h * 0.55, h * 0.028 + 0.05, i]);
  });
  D.kere.forEach(([x, z, h, b], i) => {
    if (mobil && i % 3) return;
    const y = vyska(x, z),
      w = Math.min(1.6, 0.42 + h * 0.45) + (i % 5) * 0.07 + (mobil ? 0.3 : 0);
    do_('b', x, z, [x, y + h * 0.45, z, w, h * 0.62, w, i * 1.7, zel(b, new THREE.Color(), 1.05 + (i % 4) * 0.05)]);
  });
  jehlicnany(je);
  const tr = new THREE.CylinderGeometry(0.55, 1, 1, 7, 1, true),
    mt = new THREE.MeshStandardMaterial({ color: barva('#5e5346'), roughness: 1 });
  const ram = (m, L) => {
    const s = new THREE.Box3();
    L.forEach(v => s.expandByPoint(V3.set(v[0], v[1], v[2])));
    m.geometry = m.geometry.clone();
    m.geometry.boundingSphere = s.getBoundingSphere(new THREE.Sphere());
    m.geometry.boundingSphere.radius += 14;
    scene.add(m);
  };
  // InstancedMesh ořez bere kouli geometrie, proto jí dáváme kouli celého bloku
  for (const q in bl) {
    const B = bl[q];
    if (B.k.length) {
      ram(instan(gList, matList, B.k), B.k);
      ram(instan(tr, mt, B.t), B.t);
    }
    if (B.b.length) ram(instan(gKer, matList, B.b, false), B.b);
  }
}
// smrky a túje: vrstvené sukně s roztřepeným okrajem, 42 trojúhelníků na strom
function jehlicnany(L) {
  const t = platno(256, 128, (x, w, h) => {
      for (let i = 0; i < 900; i++) {
        const X = rnd() * w,
          Y = rnd() * h * 0.8,
          l = 0.62 + rnd() * 0.38;
        x.strokeStyle = `rgb(${(225 * l) | 0},${(245 * l) | 0},${(215 * l) | 0})`;
        x.lineWidth = 2 + rnd() * 2.5;
        for (const q of [-w, 0, w]) {
          x.beginPath();
          x.moveTo(X + q, Y - 8);
          x.lineTo(X + q + (rnd() - 0.5) * 9, Y + 12 + rnd() * h * 0.2);
          x.stroke();
        }
      }
    }),
    p = [],
    u = [],
    n = [],
    c = [],
    N = 7,
    V = 6;
  t.wrapT = THREE.ClampToEdgeWrapping;
  for (let v = 0; v < V; v++) {
    const y0 = 0.07 + (v / V) * 0.86,
      y1 = Math.min(1, y0 + 0.3),
      R = (1 - y0) ** 0.8 * 1.02;
    for (let i = 0; i < N; i++) {
      const b = q => {
          const a = ((q + v * 0.5) / N) * 6.2832,
            k = R * (q % 2 ? 0.86 : 1.08);
          return [Math.cos(a) * k, y0 - (q % 2 ? 0 : 0.025), Math.sin(a) * k];
        },
        A = b(i),
        B = b(i + 1);
      for (const [q, U, W, l] of [
        [A, i, 0, 1],
        [[0, y1, 0], i + 0.5, 1, 0.5],
        [B, i + 1, 0, 1],
      ]) {
        p.push(...q);
        u.push(U / 2 + v * 0.3, W);
        const m = new THREE.Vector3(q[0], 0.45, q[2]).normalize();
        n.push(m.x, m.y, m.z);
        c.push(l, l, l);
      }
    }
  }
  const m = instan(
    geo(p, { uv: u, col: c, no: n }),
    new THREE.MeshLambertMaterial({
      map: t,
      alphaTest: 0.35,
      side: 2,
      vertexColors: true,
      color: barva('#ffffff').multiplyScalar(1.35),
    }),
    L,
  );
  m.material.onBeforeCompile = q =>
    (q.fragmentShader = q.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      'vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;',
    ));
  m.frustumCulled = false;
  scene.add(m);
}
// tráva kolem chodce
let oPlat,
  trava,
  trX = 1e9,
  trZ = 1e9,
  oBarva;
function travaInit(tex) {
  const c = document.createElement('canvas');
  c.width = D.W;
  c.height = D.H;
  const x = c.getContext('2d', { willReadFrequently: true });
  [
    [0, 1],
    [1, 1],
    [0, 0],
    [1, 0],
  ].forEach(([a, b], i) => x.drawImage(tex[i].image, (a * D.W) / 2, (b * D.H) / 2, D.W / 2, D.H / 2));
  oBarva = x.getImageData(0, 0, D.W, D.H).data;
  const t = platno(64, 64, (x, w) => {
    for (let i = 0; i < 13; i++) {
      const X = 6 + rnd() * 52,
        l = 0.6 + rnd() * 0.4;
      x.fillStyle = `rgb(${(230 * l) | 0},${(250 * l) | 0},${(190 * l) | 0})`;
      x.beginPath();
      x.moveTo(X - 2.6, 64);
      x.quadraticCurveTo(X, 34, X + (rnd() - 0.5) * 22, 4 + rnd() * 22);
      x.quadraticCurveTo(X + 2, 38, X + 2.6, 64);
      x.fill();
    }
  });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const p = [],
    u = [],
    n = [];
  for (const a of [0, 1.05, 2.1]) {
    const s = Math.sin(a) * 0.32,
      k = Math.cos(a) * 0.32;
    p.push(-k, 0, -s, k, 0, s, k, 0.42, s, -k, 0, -s, k, 0.42, s, -k, 0.42, -s);
    u.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1);
    for (let i = 0; i < 6; i++) n.push(0, 1, 0);
  }
  const g = geo(p, { uv: u });
  g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
  const m = new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.4, side: 2, roughness: 1, envMapIntensity: 0.5 });
  m.onBeforeCompile = q => {
    q.fragmentShader = q.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      'vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;',
    );
  };
  trava = new THREE.InstancedMesh(g, m, mobil ? 3500 : 14000);
  trava.setColorAt(0, new THREE.Color());
  trava.frustumCulled = false;
  trava.receiveShadow = true;
  trava.visible = false;
  scene.add(trava);
}
const TRB = new THREE.Color(1.0, 1.25, 0.88);
function travaKrok() {
  trava.visible = pes || !!hra;
  if ((!pes && !hra) || Math.hypot(cam.position.x - trX, cam.position.z - trZ) < (hra?.au ? 6 : 3)) return;
  trX = cam.position.x;
  trZ = cam.position.z;
  const R = (mobil ? 14 : 27) * Math.sqrt(trPod),
    k = 0.42,
    N = (trava.instanceMatrix.count * trPod) | 0;
  let n = 0;
  const c = new THREE.Color(),
    i0 = Math.round(trX / k),
    j0 = Math.round(trZ / k),
    r = Math.ceil(R / k);
  for (let j = -r; j <= r && n < N; j++)
    for (let i = -r; i <= r && n < N; i++) {
      if (i * i + j * j > r * r) continue;
      const a = i0 + i,
        b = j0 + j,
        h = Math.abs(Math.sin(a * 127.1 + b * 311.7) * 43758.5) % 1,
        g = (h * 7.3) % 1,
        x = (a + h - 0.5) * k,
        z = (b + g - 0.5) * k,
        q = (Math.floor(z + D.H / 2) * D.W + Math.floor(x + D.W / 2)) * 4;
      if (q < 0 || q >= oBarva.length) continue;
      const A = oBarva[q],
        B = oBarva[q + 1],
        C = oBarva[q + 2];
      if (
        B < A + 3 ||
        B < C + 7 ||
        blok[q + 3] > 9 ||
        bezTravy[q + 3] > 60 ||
        (navrh && plM[q + 3] > 30) ||
        korHloubka(x, z) > -0.04
      )
        continue;
      O3.position.set(x, vyska(x, z) - 0.03, z);
      O3.rotation.set(0, h * 6.28, 0);
      const s = 0.3 + g * 0.32;
      O3.scale.set(1.1, s, 1.1);
      O3.updateMatrix();
      trava.setMatrixAt(n, O3.matrix);
      trava.setColorAt(
        n,
        c
          .setRGB(A / 255, B / 255, C / 255)
          .convertSRGBToLinear()
          .multiply(TRB),
      );
      n++;
    }
  trava.count = n;
  trava.instanceMatrix.needsUpdate = trava.instanceColor.needsUpdate = true;
}
