// ---------- kvalita: ubírání do dálky, úsporné stíny, nahrávání dlaždic podle místa ----------
const blz = { value: new THREE.Vector4(0, 0, 80, 0) },
  KV = [
    {
      n: 'nízká',
      pr: 1,
      min: 0.6,
      R: 32,
      auto_: [10, 32],
      lid: 14,
      stin: 1024,
      sr: 60,
      stat: 1,
      tr: 0.35,
      dl: 40,
      an: 2,
      list: 0,
      mapa: 0.14,
      dr: 170,
    },
    {
      n: 'střední',
      pr: 1,
      min: 0.75,
      R: 65,
      auto_: [16, 60],
      lid: 24,
      stin: 2048,
      sr: 80,
      stat: 1,
      tr: 0.7,
      dl: 180,
      an: 4,
      list: 1,
      mapa: 0.08,
      dr: 380,
    },
    {
      n: 'vysoká',
      pr: 2,
      min: 1,
      R: 130,
      auto_: [28, 110],
      lid: 45,
      stin: 4096,
      sr: 80,
      stat: 0,
      tr: 1,
      dl: 1e4,
      an: 16,
      list: 1,
      mapa: 0.06,
      dr: 1e4,
    },
  ];
let drob = [],
  kvR = -1,
  kvL = 1,
  zelD = [],
  lidN = [],
  flek,
  trPod = 1,
  matLehky,
  stX = 1e9,
  stZ = 1e9,
  stR = 0,
  stS = new THREE.Vector3(),
  stZn = 40,
  fps = 0,
  strop = 0,
  dobre = 0,
  dlB = 0,
  kvT = 0;
const kvUloz = v => {
  try {
    if (v === undefined) {
      const q = localStorage.getItem('repov-kvalita');
      return q === null ? -1 : +q;
    }
    localStorage.setItem('repov-kvalita', v);
  } catch (e) {
    return -1;
  }
};
// odhad podle názvu grafiky; integrované a softwarové začínají na nízké
function kvOdhad() {
  try {
    const g = document.createElement('canvas').getContext('webgl'),
      e = g.getExtension('WEBGL_debug_renderer_info'),
      n = e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : '';
    g.getExtension('WEBGL_lose_context')?.loseContext();
    if (
      /swiftshader|llvmpipe|software|basic render|intel|hd graphics|mali|adreno|powervr|vega \d\b|radeon\(tm\) graphics|geforce (gt|[2-9]\d\dm?\b|mx)/i.test(
        n,
      ) &&
      !/iris xe|arc/i.test(n)
    )
      return 0;
    if (/rtx|gtx 1[0-9]|radeon rx|apple m\d/i.test(n) && !mobil) return 2;
    return 1;
  } catch (e) {
    return 1;
  }
}
const kvStart = () => {
  kvR = kvUloz();
  if (!(kvR >= 0 && kvR <= 2)) kvR = -1;
  return (kvL = kvR < 0 ? kvOdhad() : kvR);
};
// velké sítě se rozdělí na čtverce, aby se nekreslilo, co je mimo záběr
function rozdel(q) {
  const g = q.geometry,
    I = g.index?.array,
    n = ((I ? I.length : g.attributes.position.count) / 3) | 0,
    p = g.attributes.position,
    C = {};
  for (let t = 0; t < n; t++) {
    const a = I ? I[t * 3] : t * 3;
    (C[Math.floor(p.getX(a) / 220) + ',' + Math.floor(p.getZ(a) / 220)] ??= []).push(t);
  }
  const K = Object.values(C);
  if (K.length < 3) return;
  for (const T of K) {
    const h = new THREE.BufferGeometry();
    for (const k in g.attributes) {
      const A = g.attributes[k];
      if (A.isInterleavedBufferAttribute) return;
      const s = A.itemSize,
        o = new A.array.constructor(T.length * 3 * s);
      let w = 0;
      for (const t of T)
        for (let v = 0; v < 3; v++) {
          const i = (I ? I[t * 3 + v] : t * 3 + v) * s;
          for (let e = 0; e < s; e++) o[w++] = A.array[i + e];
        }
      h.setAttribute(k, new THREE.BufferAttribute(o, s, A.normalized));
    }
    h.computeBoundingSphere();
    const m = new THREE.Mesh(h, q.material);
    m.castShadow = q.castShadow;
    m.receiveShadow = q.receiveShadow;
    m.renderOrder = q.renderOrder;
    q.add(m);
    if ((!q.castShadow && !q.material.map) || q.material.alphaTest) drob.push(m);
  }
  g.dispose();
  const e = new THREE.BufferGeometry();
  e.setAttribute('position', new THREE.Float32BufferAttribute([], 3));
  e.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 0);
  q.geometry = e;
}
function kvInit() {
  scene.updateMatrixWorld(true);
  const L = [],
    Z = [],
    one = new THREE.Matrix4();
  scene.traverse(q => {
    if (q.isInstancedMesh) {
      if (
        q.geometry.boundingSphere &&
        !q.geometry.attributes.iA &&
        q.parent === scene &&
        (q.material === matList || (q.geometry.boundingSphere.radius < 160 && q.geometry.boundingSphere.radius > 14))
      )
        q.frustumCulled = true;
      if (q.material === matList) Z.push(q);
    } else if (
      q.isMesh &&
      !Array.isArray(q.material) &&
      q !== zaplava &&
      q !== obloha &&
      !q.material.isShaderMaterial &&
      q.geometry.attributes.position &&
      q.matrixWorld.equals(one)
    ) {
      const g = q.geometry,
        n = (g.index ? g.index.count : g.attributes.position.count) / 3;
      if (!g.boundingSphere) g.computeBoundingSphere();
      if (n > 1500 && g.boundingSphere.radius > 200) L.push(q);
    }
  });
  L.forEach(rozdel);
  // řidší listí do dálky sdílí polohy i barvy s hustým
  const mk = (n, v) => {
    const p = [],
      u = [],
      no = [],
      c = [],
      e = new THREE.Euler(),
      q = new THREE.Quaternion();
    for (let i = 0; i < n; i++) {
      const y = 1 - (2 * (i + 0.5)) / n,
        f = i * 2.39996,
        r = Math.sqrt(1 - y * y),
        d = new THREE.Vector3(Math.cos(f) * r, y, Math.sin(f) * r),
        R = n < 6 ? 0.3 : 0.6;
      q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), d).multiply(
        new THREE.Quaternion().setFromEuler(e.set(0.2 * Math.sin(i * 5), 0.2 * Math.cos(i * 3), i * 1.9)),
      );
      const V = [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([a, b]) => new THREE.Vector3(a * v, b * v, 0).applyQuaternion(q).addScaledVector(d, R));
      for (const k of [0, 1, 2, 0, 2, 3]) {
        const w = V[k];
        p.push(w.x, w.y, w.z);
        u.push([0, 1, 1, 0][k], [0, 0, 1, 1][k]);
        const m = w
          .clone()
          .normalize()
          .multiplyScalar(0.8)
          .add(new THREE.Vector3(0, 0.35, 0))
          .normalize();
        no.push(m.x, m.y, m.z);
        const l = THREE.MathUtils.clamp(0.36 + 0.5 * w.length() * 0.8 + 0.24 * w.y, 0.3, 1.12);
        c.push(l, l, l);
      }
    }
    return geo(p, { uv: u, col: c, no });
  };
  const gS = mk(18, 0.62),
    gB = mk(4, 0.95),
    dal = m => {
      m.defines = { ...m.defines, DALEKO: 1 };
      return m;
    },
    mD = dal(matList.clone());
  mD.onBeforeCompile = matList.onBeforeCompile;
  matLehky = [matList, mD].map((m, i) => {
    const q = new THREE.MeshLambertMaterial({
      map: m.map,
      alphaTest: 0.42,
      side: 2,
      vertexColors: true,
      color: barva('#ffffff').multiplyScalar(1.3),
    });
    if (i) dal(q);
    q.onBeforeCompile = m.onBeforeCompile;
    return q;
  });
  matLehky.std = [matList, mD];
  for (const q of Z) {
    const ker = q.geometry.attributes.position.count < 100,
      s = q.geometry.boundingSphere,
      g = (ker ? gB : gS).clone();
    if (s && q.frustumCulled) g.boundingSphere = s;
    else {
      q.geometry = q.geometry.clone();
    }
    const m = new THREE.InstancedMesh(g, mD, q.count);
    m.instanceMatrix = q.instanceMatrix;
    m.instanceColor = q.instanceColor;
    m.frustumCulled = q.frustumCulled;
    m.castShadow = q.castShadow;
    m.receiveShadow = true;
    q.parent.add(m);
    zelD.push([q, m, q.frustumCulled && s]);
  }
  // lidé: blízcí plně, vzdálení jednoduše
  davy.forEach((m, t) => {
    const v = d => {
      const k = postavyIm(DAV[t], m.count, 1);
      k.frustumCulled = false;
      if (d) {
        const o = postH[TYPY(DAV[t])].d;
        k.geometry.setIndex(new THREE.BufferAttribute(new Uint16Array(postB.slice(postS.o + o.i, postS.o + o.i + o.t * 6)), 1));
      }
      scene.add(k);
      return k;
    };
    m.visible = false;
    lidN.push([m, v(0), v(1)]);
  });
  const t = platno(64, 64, x => {
    const g = x.createRadialGradient(32, 32, 2, 32, 32, 31);
    g.addColorStop(0, 'rgba(0,0,0,.62)');
    g.addColorStop(0.6, 'rgba(0,0,0,.42)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
  });
  flek = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({
      map: t,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -6,
    }),
    180,
  );
  flek.frustumCulled = false;
  flek.renderOrder = 1;
  scene.add(flek);
  $('kval').onclick = $('kvh').onclick = () => {
    kvR = kvR > 1 ? -1 : kvR + 1;
    kvUloz(kvR);
    strop = 0;
    kvNastav(kvR < 0 ? kvOdhad() : kvR);
  };
  kvNastav(kvL);
}
function kvNastav(l) {
  kvL = l;
  const K = KV[l];
  prCil = Math.min(devicePixelRatio, K.pr);
  if (mobil) prCil = Math.min(prCil, 1.5);
  ren.setPixelRatio(prCil);
  velikost();
  const s = slunce.shadow;
  if (s.mapSize.x != K.stin) {
    s.mapSize.setScalar(Math.min(K.stin, mobil ? 1536 : 4096));
    s.map?.dispose();
    s.map = null;
  }
  ren.shadowMap.autoUpdate = !K.stat;
  stZn = 3;
  blz.value.z = K.R;
  trPod = K.tr;
  trX = 1e9;
  vitr.value = klid || !l ? 0 : 1;
  const M = K.list ? matLehky.std : matLehky;
  for (const [a, b] of zelD) {
    a.material = M[0];
    b.material = M[1];
    a.castShadow = !K.stat && b.castShadow;
  }
  for (const k in dlazd)
    for (const m of dlazd[k])
      if (m.map.anisotropy != K.an) {
        m.map.anisotropy = K.an;
        m.map.needsUpdate = true;
      }
  flek.visible = !!K.stat;
  kvPopis();
}
let prCil = 1;
function kvPopis() {
  const t = 'Kvalita: ' + (kvR < 0 ? 'auto (' + KV[kvL].n + ')' : KV[kvL].n) + (fps ? ', ' + Math.round(fps) + ' sn./s' : '');
  if (t !== kvPopis.t) {
    kvPopis.t = t;
    $('kval').textContent = t;
    $('kvh').textContent = t;
  }
}
// automatika: nejdřív rozlišení, potom celý stupeň
function prizpusob(ms) {
  if (document.hidden) {
    mT = ms;
    mN = 0;
    return;
  }
  mN++;
  if (ms - mT < 2000) return;
  fps = (mN * 1000) / (ms - mT);
  mT = ms;
  mN = 0;
  kvPopis();
  if (!sim.adapt || kvR >= 0 || ms - tStart < 6000) return;
  const K = KV[kvL],
    p = ren.getPixelRatio();
  if (fps < 33) {
    dobre = 0;
    if (p > K.min + 0.01) {
      ren.setPixelRatio(Math.max(K.min, p * 0.85));
      strop = Math.min(240, (strop || 10) * 2);
      velikost();
    } else if (kvL > 0) {
      strop = 0;
      kvNastav(kvL - 1);
    }
  } else if (fps > 56 && ++dobre > (strop || 6) && p < prCil - 0.01) {
    dobre = 0;
    ren.setPixelRatio(Math.min(prCil, p / 0.85));
    velikost();
  }
}
// stíny: na nízké a střední se překreslí, až když se kamera posune
function stinKrok(st, r) {
  const K = KV[kvL],
    sc = slunce.shadow.camera;
  if (K.stat && !hra?.let) r = pes || hra ? K.sr : r;
  if (K.stat) {
    if (Math.hypot(st.x - stX, st.z - stZ) > r * 0.2 || Math.abs(r - stR) > stR * 0.15 || stS.distanceToSquared(smer) > 1e-6) {
      stZn = Math.max(stZn, 1);
      stD = [0.8, 3];
    }
    stD = stD.map(q => q - kvDt);
    if (stD[0] <= 0) {
      stD.shift();
      stZn = Math.max(stZn, 1);
    }
    if (stZn <= 0) return;
    stZn--;
    ren.shadowMap.needsUpdate = true;
  }
  stX = st.x;
  stZ = st.z;
  stR = r;
  stS.copy(smer);
  slunce.target.position.copy(st);
  slunce.position.copy(st).addScaledVector(smer, 600);
  if (Math.abs(sc.right - r) > r * (K.stat ? 0.01 : 0.08)) {
    sc.left = sc.bottom = -r;
    sc.right = sc.top = r;
    sc.updateProjectionMatrix();
  }
}
let stD = [],
  kvDt = 0;
function kvKrok(dt) {
  kvDt = dt;
  const K = KV[kvL],
    c = cam.position,
    u = hra?.let?.nad > 60 ? 0.5 : 1;
  blz.value.x = c.x;
  blz.value.y = c.z;
  const R = K.R * u;
  blz.value.z = R;
  for (const [a, , s] of zelD)
    if (s) a.visible = Math.hypot(s.center.x - c.x, s.center.z - c.z) < s.radius + R && c.y - s.center.y < R + 40;
  for (const m of drob) {
    const s = m.geometry.boundingSphere;
    m.visible = s.center.distanceTo(c) < s.radius + K.dr;
  }
  let f = 0;
  const F = (x, y, z, r, l, w) => {
      if (f >= 180) return;
      O3.position.set(x, y, z);
      O3.rotation.set(0, r, 0);
      O3.scale.set(l, 1, w);
      O3.updateMatrix();
      flek.setMatrixAt(f++, O3.matrix);
    },
    auto = q => {
      const d = c.distanceTo(q.position),
        h = q.lodH;
      if (h) {
        const g = d < K.auto_[0] * (q === moje ? 1.3 : 1) ? h.g : d < K.auto_[1] ? h.gd[0] : h.gd[1];
        if (q.geometry !== g) q.geometry = g;
      }
      q.castShadow = !K.stat;
      if (K.stat && q.visible && d < 140)
        F(q.position.x, q.position.y + 0.1, q.position.z, q.rotation.y, q.userData.l * 1.22 || 5.4, 2.7);
    };
  auta.forEach(auto);
  (hra ? stoji : parkuje).forEach(auto);
  if (hra?.au) auto(hra.au);
  for (const [m, N, D_] of lidN) {
    let n = 0,
      d = 0;
    for (let i = 0; i < m.count; i++) {
      const A = m.instanceMatrix.array,
        o = i * 16,
        x = A[o + 12],
        y = A[o + 13],
        z = A[o + 14],
        q = Math.hypot(x - c.x, y - c.y, z - c.z);
      if ((A[o] === 0 && A[o + 2] === 0) || q > 420) continue;
      const B = q < K.lid ? N : D_,
        j = B === N ? n++ : d++;
      for (let e = 0; e < 16; e++) B.instanceMatrix.array[j * 16 + e] = A[o + e];
      B.iA.setXYZW(j, m.iA.getX(i), m.iA.getY(i), m.iA.getZ(i), m.iA.getW(i));
      m.c.forEach((a, e) => B.c[e].setXYZ(j, a.getX(i), a.getY(i), a.getZ(i)));
      if (K.stat && q < 60) F(x, y + 0.05, z, 0, 0.75, 0.75);
    }
    for (const [B, k] of [
      [N, n],
      [D_, d],
    ]) {
      B.count = k;
      B.visible = k > 0;
      B.castShadow = !K.stat;
      B.instanceMatrix.needsUpdate = B.iA.needsUpdate = true;
      for (const a of B.c) a.needsUpdate = true;
    }
  }
  if (pan) {
    pan.children[0].castShadow = !K.stat;
    if (K.stat && pan.visible && hra) {
      const n = hra.let?.nad || 0,
        s = 0.8 + n * 0.03;
      if (n < 40) F(hra.px, n ? vyska(hra.px, hra.pz) + 0.1 : pan.position.y + 0.05, hra.pz, 0, s, s);
    }
  }
  flek.count = f;
  flek.instanceMatrix.needsUpdate = true;
  flek.material.opacity = 0.9 * (1 - noc_ * 0.7);
  if ((kvT -= dt) < 0) {
    kvT = 1;
    dlazdice(K.dl, c.x, c.z);
  }
  for (let m = 1; m < 10; m++) if (skup[m] && skup[m].k > 0.01 && skup[m].k < 0.99) stZn = Math.max(stZn, 1);
}
// ostré dlaždice snímku se nahrávají kolem kamery a vzdálené se uvolní
const dlO = {};
async function dlazdice(R, x, z) {
  if (mobil) return;
  const V = [];
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) {
      const w = D.W / 4,
        h = D.H / 4,
        k = i + ',' + j,
        x0 = -D.W / 2 + i * w,
        z1 = D.H / 2 - j * h,
        d = Math.hypot(Math.max(x0 - x, 0, x - x0 - w), Math.max(z1 - h - z, 0, z - z1)),
        o = dlO[k];
      if (o && d > R + 160) {
        for (const m of dlazd[k] || []) {
          const q = m.userData.hr;
          m.map = q[0];
          m.userData.uo.value.copy(q[1]);
        }
        o.dispose();
        delete dlO[k];
      } else if (!o && d < R) V.push([d, i, j, k]);
    }
  if (!V.length || dlB) return;
  V.sort((a, b) => a[0] - b[0]);
  const [, i, j, k] = V[0];
  dlB = 1;
  try {
    const t = await obrTex(await (await fetch(`h${i}${j}.jpg`)).blob(), 2048);
    t.anisotropy = KV[kvL].an;
    for (const m of dlazd[k] || []) {
      m.userData.hr ??= [m.map, m.userData.uo.value.clone()];
      m.map = t;
      m.userData.uo.value.set(0, 0, 1, 1);
    }
    dlO[k] = t;
    ren.initTexture(t);
    kvT = Math.min(kvT, 0.2);
  } catch (e) {
    console.warn(e);
    kvT = 8;
  }
  dlB = 0;
}
