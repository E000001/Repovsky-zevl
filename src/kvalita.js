// ---------- kvalita: ubírání do dálky, úsporné stíny, nahrávání dlaždic podle místa ----------
const blz = { value: new THREE.Vector4(0, 0, 80, 0) },
  KV = [
    {
      n: 'nízká',
      pr: 1,
      min: 0.6,
      R: 32,
      auto_: [10, 32, 450],
      mez: 0.0025,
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
      dal: [80, 60],
      niz: 1,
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
      dal: [140, 90],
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
      dal: [500, 220],
    },
    {
      n: 'velmi nízká',
      pr: 0.8,
      min: 0.5,
      R: 12,
      auto_: [5, 20, 320],
      mez: 0.0035,
      lid: 8,
      stin: 1024,
      sr: 45,
      stat: 1,
      tr: 0.2,
      dl: 20,
      an: 1,
      list: 0,
      mapa: 0.2,
      dr: 110,
      dal: [45, 28],
      niz: 2,
    },
  ],
  PORADI = [3, 0, 1, 2]; // od nejlehčí; čísla úrovní zůstala kvůli uloženému nastavení
// Levnější osvětlení pro matné povrchy na nízké: bez lesku a jen čtyři vzorky stínu. Zapíná se přes defines.NIZKA.
{
  const C = THREE.ShaderChunk,
    nahrad = (k, a, b) => {
      if (!C[k].includes(a)) return console.warn('shader ' + k + ' nejde upravit');
      C[k] = C[k].replace(a, b);
    },
    bez = (k, a) => nahrad(k, a, '#ifndef NIZKA\n' + a + '\n#endif\n');
  bez(
    'lights_physical_pars_fragment',
    'reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometry.viewDir, geometry.normal, material.specularColor, material.specularF90, material.roughness );',
  );
  bez('lights_fragment_maps', 'radiance += getIBLRadiance( geometry.viewDir, geometry.normal, material.roughness );');
  nahrad(
    'lights_physical_pars_fragment',
    '	vec3 singleScattering = vec3( 0.0 );',
    '#ifdef NIZKA\nreflectedLight.indirectDiffuse += ( material.diffuseColor * .96 + .03 ) * irradiance * RECIPROCAL_PI;return;\n#endif\n	vec3 singleScattering = vec3( 0.0 );',
  );
  nahrad(
    'shadowmap_pars_fragment',
    `if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )`,
    `if ( frustumTest ) {
		#if defined( NIZKA )
			vec2 tS=1./shadowMapSize,pS=shadowCoord.xy*shadowMapSize-.5,fS=fract(pS),uS=(floor(pS)+.5)*tS;
			shadow=mix(mix(texture2DCompare(shadowMap,uS,shadowCoord.z),texture2DCompare(shadowMap,uS+vec2(tS.x,0.),shadowCoord.z),fS.x),mix(texture2DCompare(shadowMap,uS+vec2(0.,tS.y),shadowCoord.z),texture2DCompare(shadowMap,uS+tS,shadowCoord.z),fS.x),fS.y);
		#elif defined( SHADOWMAP_TYPE_PCF )`,
  );
}
function kvMat() {
  const n = KV[kvL].niz || 0,
    vid = new Set();
  scene.traverse(q => {
    for (const m of [q.material].flat()) {
      if (!m || vid.has(m) || !(m.isMeshStandardMaterial || m.isMeshLambertMaterial)) continue;
      vid.add(m);
      const on = !q.lodH && n && (n > 1 || m.isMeshLambertMaterial || (m.roughness >= 0.75 && !m.metalness && !m.normalMap));
      if ((m.defines?.NIZKA || 0) === (on ? n : 0)) continue;
      m.defines = { ...m.defines };
      if (on) m.defines.NIZKA = n;
      else delete m.defines.NIZKA;
      m.needsUpdate = true;
    }
  });
  // šikmé filtrování je na slabé grafice drahé, hlavně u šumu terénu (deset čtení na bod)
  const an = KV[kvL].an,
    tx = q => {
      if (!q?.isTexture || !q.image) return;
      q.an0 ??= q.anisotropy;
      const a = Math.min(q.an0, an);
      if (q.anisotropy === a) return;
      q.anisotropy = a;
      q.needsUpdate = true;
    };
  tx(sumT);
  tx(texAO);
  for (const m of vid) if (!m.userData.uo) for (const k of ['map', 'emissiveMap', 'normalMap']) tx(m[k]);
}
let drob = [],
  male = [], // stojící drobnosti: na nízkých stupních se v dálce, kde mají pod dva body, nekreslí
  maleX = 1e9,
  maleY = 0,
  maleZ = 0,
  maleN = 0,
  maleM = 0,
  kvR = -1,
  kvL = 1,
  lidN = [],
  flek,
  flekA,
  trPod = 1,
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
const kvUloz = v => (v === undefined ? +(sklad.syrove('kvalita') ?? -1) : sklad.syrove('kvalita', v));
// odhad podle názvu grafiky; integrované a softwarové začínají na nízké
function kvOdhad() {
  try {
    const g = document.createElement('canvas').getContext('webgl'),
      e = g.getExtension('WEBGL_debug_renderer_info'),
      n = e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : '';
    g.getExtension('WEBGL_lose_context')?.loseContext();
    if (/swiftshader|llvmpipe|software|basic render|gma |hd graphics( [2-4]000)?\)|hd graphics [2-4]000/i.test(n)) return 3;
    if (
      /intel|hd graphics|mali|adreno|powervr|vega \d\b|radeon\(tm\) graphics|geforce (gt|[2-9]\d\dm?\b|mx)/i.test(n) &&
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
  if (!KV[kvR]) kvR = -1;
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
  e.boundingSphere = new THREE.Sphere(new THREE.Vector3(), -1e9); // prázdná skořápka nikdy není v záběru, děti se posuzují samy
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
      if (n > 1500 && g.boundingSphere.radius > 200 && !q.userData.celek) L.push(q);
    }
  });
  const pohyb = new Set([...auta, ...parkuje, pan].filter(Boolean));
  scene.traverse(q => {
    if (!q.isMesh || q.isInstancedMesh || !q.frustumCulled || !q.geometry.attributes.position) return;
    for (let r = q; r; r = r.parent) if (pohyb.has(r)) return;
    const g = q.geometry;
    if (!g.boundingSphere) g.computeBoundingSphere();
    if (g.boundingSphere.radius < 3) male.push(q);
  });
  L.forEach(rozdel);
  listiInit(Z);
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
  // pod autem tmavší pruh pod karoserií a čtyři kola; textura je široká 2,7 m a dlouhá 1,22 délky auta
  const ta = platno(128, 64, x => {
    // měkké okraje vrstvením, rozmazání plátna v Safari není
    x.fillStyle = 'rgba(0,0,0,.055)';
    for (let i = 0; i < 16; i++) {
      const a = 3 + i * 1.25,
        b = 4 + i * 1.05,
        r = 20 - i * 0.6;
      x.beginPath();
      x.moveTo(64, b);
      x.arcTo(128 - a, b, 128 - a, 32, r);
      x.arcTo(128 - a, 64 - b, 64, 64 - b, r);
      x.arcTo(a, 64 - b, a, 32, r);
      x.arcTo(a, b, 64, b, r);
      x.fill();
    }
    for (const a of [30, 98])
      for (const b of [15, 49]) {
        const g = x.createRadialGradient(a, b, 1, a, b, 10);
        g.addColorStop(0, 'rgba(0,0,0,.75)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        x.fillStyle = g;
        x.fillRect(a - 10, b - 10, 20, 20);
      }
  });
  flekA = new THREE.InstancedMesh(flek.geometry, flek.material.clone(), 90);
  flekA.material.map = ta;
  for (const m of [flek, flekA]) {
    m.frustumCulled = false;
    m.renderOrder = 1;
    scene.add(m);
  }
  $('kval').onclick = $('kvh').onclick = () => {
    kvR = kvR < 0 ? 3 : kvR == 2 ? -1 : PORADI[PORADI.indexOf(kvR) + 1];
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
  vitr.value = klid || l % 3 == 0 ? 0 : 1;
  const M = K.list;
  listiUroven(K, M);
  for (const k in dlazd)
    for (const m of dlazd[k])
      if (m.map.anisotropy != K.an) {
        m.map.anisotropy = K.an;
        m.map.needsUpdate = true;
      }
  flek.visible = flekA.visible = !!K.stat;
  kvMat();
  kvPopis();
}
let prCil = 1,
  kvStrop = 3,
  kvPokus = 0;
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
    } else if (kvL != 3) {
      strop = 0;
      kvStrop = kvL;
      kvNastav(PORADI[PORADI.indexOf(kvL) - 1]);
    }
  } else if (fps > 56 && ++dobre > (strop || 6) && p < prCil - 0.01) {
    dobre = 0;
    ren.setPixelRatio(Math.min(prCil, p / 0.85));
    velikost();
  } else if (fps > 57 && p >= prCil - 0.01 && dobre > 25 && !kvPokus && PORADI.indexOf(kvL) < PORADI.indexOf(kvStrop)) {
    // jednou zkusí vrátit stupeň, o který přišel třeba kvůli zátěži při startu
    kvPokus = 1;
    dobre = 0;
    kvNastav(PORADI[PORADI.indexOf(kvL) + 1]);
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
  // posun stínu jen o tolik, kolik chce velikost jednoho bodu stínové mapy; větší odlepí stín od nohou a kol
  const s = slunce.shadow,
    bod_ = (sc.right * 2) / s.mapSize.x;
  s.bias = -(0.03 + bod_ * 0.6) / (sc.far - sc.near);
  s.normalBias = 0.01 + bod_ * 0.6;
}
let stD = [],
  kvDt = 0;
// vrstvy, ne visible: to si přepínají hry a úkoly samy. Poloha se čte znovu, kdyby se věc pohnula.
function maleKrok(c, mez) {
  if (maleM === mez && ++maleN < 20 && Math.hypot(c.x - maleX, c.y - maleY, c.z - maleZ) < 8) return;
  maleN = 0;
  maleY = c.y;
  maleX = c.x;
  maleZ = c.z;
  maleM = mez;
  for (const m of male) {
    const s = kvS.copy(m.geometry.boundingSphere).applyMatrix4(m.matrixWorld);
    m.layers.mask = mez && s.radius < mez * s.center.distanceTo(c) ? 0 : 1;
  }
}
const kvS = new THREE.Sphere();
function kvKrok(dt) {
  kvDt = dt;
  const K = KV[kvL],
    c = cam.position,
    u = hra?.let?.nad > 60 ? 0.5 : 1;
  blz.value.x = c.x;
  blz.value.y = c.z;
  const R = K.R * u;
  blz.value.z = R;
  listiKrok(K, R);
  for (const m of drob) {
    const s = m.geometry.boundingSphere;
    m.visible = s.center.distanceTo(c) < s.radius + K.dr;
  }
  maleKrok(c, K.mez || 0);
  let f = 0,
    fa = 0;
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
        q.layers.mask = d < (K.auto_[2] || 1e9) ? 1 : 0;
      }
      q.castShadow = !K.stat;
      if (K.stat && q.visible && d < 140)
        if (fa < 90) {
          // leží na silnici i ve svahu; při skoku zůstane na zemi
          const sk = q === hra?.au && hra.sk;
          O3.position.set(q.position.x, sk ? sk.g + 0.05 : q.position.y + 0.03, q.position.z);
          O3.quaternion.copy(q.quaternion);
          O3.scale.set(q.userData.l * 1.22 || 5.4, 1, 2.7);
          O3.updateMatrix();
          flekA.setMatrixAt(fa++, O3.matrix);
        }
    };
  auta.forEach(auto);
  (hra ? stoji : parkuje).forEach(auto);
  if (hra?.au) auto(hra.au);
  if (hraciL.length) hraciStiny(auto, F, K.stat);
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
      for (let e = 0; e < POZ; e++) B.poz.array[j * POZ + e] = m.poz.array[i * POZ + e];
      for (let e = 0; e < 4; e++) B.cA.array[j * 4 + e] = m.cA.array[i * 4 + e];
      if (K.stat && q < 60) F(x, y + 0.05, z, 0, 0.75, 0.75);
    }
    for (const [B, k] of [
      [N, n],
      [D_, d],
    ]) {
      B.count = k;
      B.visible = k > 0;
      B.castShadow = !K.stat;
      B.instanceMatrix.needsUpdate = B.poz.needsUpdate = B.cA.needsUpdate = true;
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
  flekA.count = fa;
  flekA.instanceMatrix.needsUpdate = true;
  flek.count = f;
  flek.instanceMatrix.needsUpdate = true;
  flekA.material.opacity = flek.material.opacity = 0.9 * (1 - noc_ * 0.7);
  if ((kvT -= dt) < 0) {
    kvT = 1;
    dlazdice(K.dl, c.x, c.z);
  }
  for (let m = 1; m < 10; m++) if (skup[m] && skup[m].k > 0.01 && skup[m].k < 0.99) stZn = Math.max(stZn, 1);
}
// ostré dlaždice snímku se nahrávají kolem kamery a vzdálené se uvolní
const dlO = {},
  dlCh = {}; // dlaždice, které se nestáhly, zkusí se znovu za minutu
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
      } else if (!o && d < R && !(dlCh[k] > performance.now())) V.push([d, i, j, k]);
    }
  if (!V.length || dlB) return;
  V.sort((a, b) => a[0] - b[0]);
  const [, i, j, k] = V[0];
  dlB = 1;
  try {
    const t = await obrTex(await (await fetch(`h${i}${j}.webp`)).blob(), 2048);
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
    dlCh[k] = performance.now() + 6e4;
  }
  dlB = 0;
}
