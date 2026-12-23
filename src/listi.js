// ---------- úrovně detailu zeleně ----------
// Blízko plné listí, dál řidší, nejdál jeden otočný obrázek (impostor) zapečený při startu.
// Blízké a střední instance se přebírají na procesoru, jen když se kamera posune, takže se neposílají stovky tisíc prázdných trojúhelníků.
let matLehky,
  zelD = [], // zeleň ve skupinách návrhu: hustá a řídká verze
  zelT = [], // [{n, m, c, k}] koruny, keře, kmeny v celé obci
  zelU, // zdálky: střed a poloměry {value: Vector4(x, y, z, 0)}
  zelR, // {value: Vector2(koruny, keře)}
  zelF = [],
  zelM = 1;
// řídké listí: n čtverečků o hraně 2v na kouli
function listiRidke(n, v) {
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
}
// Atlas 4 × 2: koruna A, B, keř A, B; dole z boku, nahoře shora. Měřítko buňky ±IMP místních jednotek.
const IMP = 1.5;
function listiAtlas() {
  const N = 256,
    rt = new THREE.WebGLRenderTarget(N * 4, N * 2, { samples: 4 }),
    sc = new THREE.Scene(),
    km = new THREE.OrthographicCamera(-IMP, IMP, IMP, -IMP, 0.1, 20),
    ml = new THREE.MeshBasicMaterial({ map: matList.map, vertexColors: true, alphaTest: 0.42, side: 2, toneMapped: false }),
    kmen_ = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.09, 1.5, 7).translate(0, -0.95, 0),
      new THREE.MeshBasicMaterial({ color: 0x4a443c, toneMapped: false }),
    ),
    list = new THREE.Mesh(gList, ml);
  ml.color.setScalar(0.85);
  sc.add(list, kmen_);
  const zc = ren.getClearColor(new THREE.Color()),
    za = ren.getClearAlpha(),
    st = ren.shadowMap.autoUpdate;
  ren.shadowMap.autoUpdate = false;
  ren.setClearColor(0, 0);
  ren.setRenderTarget(rt);
  ren.clear();
  rt.scissorTest = true;
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 2; j++) {
      list.geometry = i < 2 ? gList : gKer;
      kmen_.visible = i < 2 && !j;
      list.rotation.y = i % 2 ? 2.3 : 0;
      j ? km.position.set(0, 5, 0) : km.position.set(0, 0, 5);
      km.up.set(0, j ? 0 : 1, j ? -1 : 0);
      km.lookAt(0, 0, 0);
      rt.viewport.set(i * N, j * N, N, N);
      rt.scissor.set(i * N, j * N, N, N);
      ren.setRenderTarget(rt);
      ren.render(sc, km);
    }
  const d = new Uint8Array(N * N * 32);
  ren.readRenderTargetPixels(rt, 0, 0, N * 4, N * 2, d);
  ren.setRenderTarget(null);
  ren.setClearColor(zc, za);
  ren.shadowMap.autoUpdate = st;
  rt.dispose();
  ml.dispose();
  kmen_.geometry.dispose();
  kmen_.material.dispose();
  // průhledná místa dostanou průměrnou barvu, aby okraje v mipmapách netmavly
  let s = [0, 0, 0],
    n = 0;
  for (let i = 0; i < d.length; i += 4)
    if (d[i + 3] > 200) {
      for (let e = 0; e < 3; e++) s[e] += d[i + e];
      n++;
    }
  s = s.map(v => v / (n || 1));
  const kr = Uint8Array.from({ length: 256 }, (_, v) => 255 * (v / 255 < 0.0031308 ? (v / 255) * 12.92 : 1.055 * (v / 255) ** (1 / 2.4) - 0.055));
  for (let i = 0; i < d.length; i += 4) {
    const a = d[i + 3];
    for (let e = 0; e < 3; e++) d[i + e] = kr[a > 40 ? Math.min(255, (d[i + e] * 255) / a) : s[e]];
  }
  const t = new THREE.DataTexture(d, N * 4, N * 2);
  t.encoding = THREE.sRGBEncoding;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}
function listiInit(Z) {
  const gS = listiRidke(18, 0.62),
    gB = listiRidke(4, 0.95),
    dal = m => {
      m.defines = { ...m.defines, DALEKO: 1 };
      return m;
    },
    mD = dal(matList.clone()),
    lehky = m => {
      const q = new THREE.MeshLambertMaterial({
        map: m.map,
        alphaTest: 0.42,
        side: 2,
        vertexColors: true,
        color: barva('#ffffff').multiplyScalar(1.3),
      });
      if (m.defines?.DALEKO) dal(q);
      q.onBeforeCompile = m.onBeforeCompile;
      return q;
    };
  mD.onBeforeCompile = matList.onBeforeCompile;
  // bez řezu podle vzdálenosti, výběr už udělal procesor
  const mV = matList.clone();
  mV.onBeforeCompile = q => {
    matList.onBeforeCompile(q);
    q.uniforms.blz = { value: new THREE.Vector4(0, 0, 1e9, 0) };
  };
  mV.customProgramCacheKey = () => 'listiV';
  const mL = lehky(mV);
  mL.customProgramCacheKey = mV.customProgramCacheKey;
  matLehky = [lehky(matList), lehky(mD), mL];
  matLehky.std = [matList, mD, mV];

  const T = { k: [], b: [], t: [] };
  scene.traverse(q => {
    if (q.isInstancedMesh && q.parent === scene && q.geometry.type == 'CylinderGeometry' && q.geometry.parameters?.radialSegments == 7 && q.frustumCulled)
      T.t.push(q);
  });
  for (const q of Z) {
    const ker = q.geometry.attributes.position.count < 100;
    if (q.parent === scene && q.instanceColor) {
      T[ker ? 'b' : 'k'].push(q);
      continue;
    }
    const s = q.geometry.boundingSphere,
      g = (ker ? gB : gS).clone();
    if (s && q.frustumCulled) g.boundingSphere = s;
    else q.geometry = q.geometry.clone();
    const m = new THREE.InstancedMesh(g, mD, q.count);
    m.instanceMatrix = q.instanceMatrix;
    m.instanceColor = q.instanceColor;
    m.frustumCulled = q.frustumCulled;
    m.castShadow = q.castShadow;
    m.receiveShadow = true;
    q.parent.add(m);
    zelD.push([q, m, q.frustumCulled && s]);
  }
  for (const k of ['k', 'b', 't']) {
    const L = T[k],
      n = L.reduce((a, q) => a + q.count, 0);
    if (!n) continue;
    const m = new Float32Array(n * 16),
      c = k == 't' ? null : new Float32Array(n * 3);
    let o = 0;
    for (const q of L) {
      m.set(q.instanceMatrix.array.subarray(0, q.count * 16), o * 16);
      c?.set(q.instanceColor.array.subarray(0, q.count * 3), o * 3);
      o += q.count;
      scene.remove(q);
      q.geometry.dispose();
      q.dispose();
    }
    const im = (g, mt) => {
        const i = new THREE.InstancedMesh(g, mt, n);
        i.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        if (c) {
          i.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3);
          i.instanceColor.setUsage(THREE.DynamicDrawUsage);
        }
        i.count = 0;
        i.frustumCulled = false;
        i.castShadow = i.receiveShadow = true;
        scene.add(i);
        return i;
      },
      e = { typ: k, n, m, c };
    e.L = k == 't' ? [im(L[0].geometry, L[0].material)] : [im(k == 'k' ? gList : gKer, mV), im(k == 'k' ? gS : gB, mV)];
    zelT.push(e);
  }
  if (T.k.length || T.b.length) listiDaleko();
}
function listiDaleko() {
  zelU = { value: new THREE.Vector4() };
  zelR = { value: new THREE.Vector2(1, 1) };
  const g = new THREE.PlaneGeometry(2, 2),
    mt = new THREE.MeshLambertMaterial({ map: listiAtlas(), alphaTest: 0.36, color: barva('#ffffff').multiplyScalar(1.3 / 0.85) });
  mt.onBeforeCompile = q => {
    q.uniforms.zU = zelU;
    q.uniforms.zR = zelR;
    q.vertexShader = q.vertexShader
      .replace('#include <common>', '#include <common>\nuniform vec4 zU;uniform vec2 zR;attribute float iT;')
      .replace(
        '#include <uv_vertex>',
        `vec3 iS=instanceMatrix[3].xyz,kK=-(viewMatrix[3].xyz*mat3(viewMatrix))-iS;float kD=length(kK);kK/=kD;
vec3 kR=normalize(vec3(kK.z,0.,-kK.x)+vec3(1e-5,0.,0.)),kU=cross(kK,kR);float sX=length(instanceMatrix[0].xyz),sY=length(instanceMatrix[1].xyz),sh=step(.72,kK.y);
float hs=fract(sin(dot(iS.xz,vec2(12.9,78.2)))*437.5),zr=step(.5,fract(hs*7.));
vec3 wS=iS+${IMP.toFixed(2)}*(kR*position.x*sX+kU*position.y*mix(sY,sX,kK.y*kK.y));if(distance(iS,zU.xyz)<(iT<.5?zR.x:zR.y))wS=iS;
vUv=(vec2(iT*2.+step(.5,hs),sh)+vec2(zr>.5?1.-uv.x:uv.x,uv.y))/vec2(4.,2.);`,
      )
      .replace(
        '#include <defaultnormal_vertex>',
        'vec3 transformedNormal=(viewMatrix*vec4(normalize(kR*position.x*.7+kU*position.y*.7+kK*.45+vec3(0.,.35,0.)),0.)).xyz;',
      )
      .replace('#include <project_vertex>', 'vec4 mvPosition=viewMatrix*vec4(wS,1.);gl_Position=projectionMatrix*mvPosition;')
      .replace('#include <worldpos_vertex>', 'vec4 worldPosition=vec4(wS,1.);');
  };
  mt.customProgramCacheKey = () => 'impostor';
  // čtverce 1/4 obce, aby šel oříznout záběr
  const B = {};
  for (const e of zelT)
    if (e.c)
      for (let i = 0; i < e.n; i++) {
        const k = Math.floor((e.m[i * 16 + 12] / D.W + 0.5) * 4) + ',' + Math.floor((e.m[i * 16 + 14] / D.H + 0.5) * 4);
        (B[k] ??= []).push(e, i);
      }
  for (const k in B) {
    const L = B[k],
      n = L.length / 2,
      G = g.clone(),
      t = new Float32Array(n),
      m = new THREE.InstancedMesh(G, mt, n),
      s = new THREE.Box3();
    m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3);
    for (let i = 0; i < n; i++) {
      const e = L[i * 2],
        j = L[i * 2 + 1];
      m.instanceMatrix.array.set(e.m.subarray(j * 16, j * 16 + 16), i * 16);
      m.instanceColor.array.set(e.c.subarray(j * 3, j * 3 + 3), i * 3);
      t[i] = e.typ == 'b' ? 1 : 0;
      s.expandByPoint(V3.set(e.m[j * 16 + 12], e.m[j * 16 + 13], e.m[j * 16 + 14]));
    }
    G.setAttribute('iT', new THREE.InstancedBufferAttribute(t, 1));
    G.boundingSphere = s.getBoundingSphere(new THREE.Sphere());
    G.boundingSphere.radius += 14;
    m.frustumCulled = true;
    scene.add(m);
    zelF.push(m);
  }
}
function listiUroven(K, std) {
  const M = std ? matLehky.std : matLehky;
  for (const [a, b] of zelD) {
    a.material = M[0];
    b.material = M[1];
    a.castShadow = !K.stat && b.castShadow;
  }
  for (const e of zelT) {
    if (e.c) for (const m of e.L) m.material = M[2];
    e.L[0].castShadow = e.typ == 'k' || e.typ == 't';
    if (e.L[1]) e.L[1].castShadow = e.typ == 'k';
  }
  zelM = 1;
}
function listiKrok(K, R) {
  const c = cam.position;
  for (const [a, , s] of zelD)
    if (s) a.visible = Math.hypot(s.center.x - c.x, s.center.z - c.z) < s.radius + R && c.y - s.center.y < R + 40;
  if (!zelT.length) return;
  // stíny korun potřebují řídkou verzi až do dosahu stínů
  const Rk = Math.max(K.dal[0], stR * (hra && !hra.let ? 1.15 : 1.4)),
    Rb = Math.max(R, K.dal[1]),
    u = zelU.value,
    r = zelR.value;
  if (
    !zelM &&
    Math.abs(Rk - r.x) < r.x * 0.12 &&
    Math.abs(Rb - r.y) < 1 &&
    u.w == R &&
    Math.hypot(u.x - c.x, u.y - c.y, u.z - c.z) < Math.max(2, R * 0.07)
  )
    return;
  zelM = 0;
  u.set(c.x, c.y, c.z, R);
  r.set(Rk, Rb);
  const R2 = R * R;
  for (const e of zelT) {
    const D2 = (e.typ == 'b' ? Rb : Rk) ** 2,
      A = e.m,
      [N, F] = e.L;
    let n = 0,
      f = 0;
    for (let i = 0, o = 12; i < e.n; i++, o += 16) {
      const x = A[o] - c.x,
        y = A[o + 1] - c.y,
        z = A[o + 2] - c.z,
        d = x * x + y * y + z * z;
      if (d >= D2) continue;
      const B = !F || d < R2 ? N : F,
        j = B === N ? n++ : f++,
        P = B.instanceMatrix.array;
      for (let q = 0, a = j * 16, b = o - 12; q < 16; q++) P[a + q] = A[b + q];
      if (e.c) {
        const C = B.instanceColor.array;
        C[j * 3] = e.c[i * 3];
        C[j * 3 + 1] = e.c[i * 3 + 1];
        C[j * 3 + 2] = e.c[i * 3 + 2];
      }
    }
    for (const [B, k] of [
      [N, n],
      [F, f],
    ])
      if (B) {
        B.count = k;
        B.visible = k > 0;
        for (const [a, w] of [
          [B.instanceMatrix, 16],
          [B.instanceColor, 3],
        ])
          if (a) {
            a.updateRange.count = k * w;
            a.needsUpdate = true;
          }
      }
  }
}
