// ---------- zeleň ----------
let matList, gList, gKer;
function listi() {
  const t = platno(256, 256, (x, w) => {
    for (let i = 0; i < 150; i++) {
      const a = rnd() * 6.28,
        r = Math.sqrt(rnd()) * w * 0.43,
        X = w / 2 + Math.cos(a) * r,
        Y = w / 2 + Math.sin(a) * r,
        k = 9 + rnd() * 10,
        l = 0.55 + rnd() * 0.45;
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
  const mk = (n, vel) => {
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
        R = 0.55 + rnd() * 0.33,
        s = vel * (0.8 + rnd() * 0.4);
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
        const l = THREE.MathUtils.clamp(0.36 + 0.5 * v.length() * 0.8 + 0.24 * v.y, 0.3, 1.12);
        c.push(l, l, l);
      }
    }
    const g = geo(p, { uv: u, col: c });
    g.setAttribute('normal', new THREE.Float32BufferAttribute(no, 3));
    return g;
  };
  gList = mk(mobil ? 34 : 64, mobil ? 0.5 : 0.4);
  gKer = mk(mobil ? 6 : 9, 0.72);
}
const zel = (b, c, svet) => {
  c.setHex(b);
  const H = {};
  c.getHSL(H);
  let h = H.h;
  if (h > 0.3) h = 0.27 + (h - 0.3) * 0.12;
  return c.setHSL(h, Math.min(0.52, Math.max(0.26, H.s + 0.1)), Math.min(0.42, Math.max(0.17, H.l * svet)));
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
  D.stromy.forEach(([x, z, h, r, b], i) => {
    const y = vyska(x, z),
      kh = h * 0.8,
      w = r * 1.12;
    do_('k', x, z, [x, y + h - kh / 2, z, w, (kh / 2) * 1.02, w, i * 2.4, zel(b, new THREE.Color(), 1.0 + (i % 7) * 0.03)]);
    do_('t', x, z, [x, y + h * 0.25, z, h * 0.028 + 0.05, h * 0.55, h * 0.028 + 0.05, i]);
  });
  D.kere.forEach(([x, z, h, b], i) => {
    if (mobil && i % 3) return;
    const y = vyska(x, z),
      w = 1.25 + (i % 5) * 0.12 + (mobil ? 0.5 : 0);
    do_('b', x, z, [x, y + h * 0.45, z, w, h * 0.62, w, i * 1.7, zel(b, new THREE.Color(), 1.05 + (i % 4) * 0.05)]);
  });
  const tr = new THREE.CylinderGeometry(0.55, 1, 1, 7),
    mt = new THREE.MeshStandardMaterial({ color: barva('#6b5a48'), roughness: 1 });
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
      if (B < A + 3 || B < C + 7 || blok[q + 3] > 9 || bezTravy[q + 3] > 60 || (navrh && plM[q + 3] > 30)) continue;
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
          .multiplyScalar(1.25),
      );
      n++;
    }
  trava.count = n;
  trava.instanceMatrix.needsUpdate = trava.instanceColor.needsUpdate = true;
}
