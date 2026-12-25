// ---------- pouliční osvětlení: mapa světel v shaderu všech povrchů, záře hlavic a kužely světlometů ----------
// Žádná skutečná světla: každý bod si z jedné malé textury přečte, jak moc na něj lampy svítí a odkud.
const LM = 2, // metrů na bod mapy
  lamL = [], // [Vector3 hlavice, kdy: 0 pořád, 1 jen Dnes, 2 jen Návrh]
  // sdílené všemi materiály: three.js si hodnoty jinak u každého materiálu kopíruje
  spol = v => ((v.clone = () => v), v),
  lmp = spol(new THREE.Vector4(0, 1, 1, 0)), // síla, převod metrů na texturu, -
  lmv = spol(new THREE.Vector2(0, 1)), // výška terénu: nejnižší a rozsah
  lmT = spol(new THREE.DataTexture(new Uint8Array(4), 1, 1));
{
  const C = THREE.ShaderChunk;
  for (const k of ['physical', 'standard', 'lambert', 'phong'])
    Object.assign(THREE.ShaderLib[k].uniforms, { lmp: { value: lmp }, lmv: { value: lmv }, lmT: { value: lmT } });
  C.lights_pars_begin += '\nuniform vec4 lmp;uniform vec2 lmv;uniform sampler2D lmT;\n';
  // r síla, g výška země, ba vodorovný směr k lampě; strana odvrácená od lampy dostane jen odraz od země
  // poloha kamery je z viewMatrix: cameraPosition three.js materiálům Lambert neposílá
  C.lights_fragment_end += `
if(lmp.x>.01){vec3 lW=-(viewMatrix[3].xyz+vViewPosition)*mat3(viewMatrix);vec4 lM=texture2D(lmT,lW.xz*lmp.yz+.5);
if(lM.r>.006){float lH=lW.y-lM.g*lmv.y-lmv.x;vec2 lD=(lM.ba*255.-128.)/127.;vec3 lN=geometry.normal*mat3(viewMatrix);
float lI=lM.r*lM.r*lmp.x*(1.-smoothstep(4.8,8.5,lH))*smoothstep(-4.,-1.5,lH)*(.22+.78*max(0.,dot(lN,vec3(lD.x,sqrt(max(0.,1.-dot(lD,lD))),lD.y))));
reflectedLight.directDiffuse+=material.diffuseColor*vec3(1.,.66,.34)*lI;}}
`;
}
let lamZ, // záře hlavic
  lamN = null, // pro který stav je mapa spočítaná
  lamV;
function lampaPridej(v, kdy) {
  const q = [v, kdy, 0]; // třetí: rozbitá
  lamL.push(q);
  return q;
}
const lampySviti = h => clamp(Math.max((h - 20.7) / 0.3, (4.8 - h) / 0.3), 0, 1);
// pro stav Dnes nebo Návrh; počítá se jen při přepnutí
function lampyMapa() {
  const W = Math.ceil(D.W / LM),
    H = Math.ceil(D.H / LM),
    n = W * H;
  if (!lamV) {
    lamV = new Float32Array(n);
    let a = 1e9,
      b = -1e9;
    for (let j = 0, i = 0; j < H; j++)
      for (let k = 0; k < W; k++, i++) {
        const y = (lamV[i] = vyska((k + 0.5) * LM - D.W / 2, (j + 0.5) * LM - D.H / 2));
        a = Math.min(a, y);
        b = Math.max(b, y);
      }
    lmv.set(a, b - a || 1);
    lmp.y = 1 / (W * LM);
    lmp.z = 1 / (H * LM);
  }
  const S = new Float32Array(n * 3),
    p = [];
  for (const [v, kdy, vyp] of lamL) {
    if (vyp) continue;
    if (kdy && (kdy == 2) !== !!navrh) continue;
    p.push(v.x, v.y - 0.08, v.z);
    const x = (v.x + D.W / 2) / LM - 0.5,
      z = (v.z + D.H / 2) / LM - 0.5,
      R = 24 / LM;
    for (let j = Math.max(0, Math.ceil(z - R)); j <= Math.min(H - 1, z + R); j++)
      for (let k = Math.max(0, Math.ceil(x - R)); k <= Math.min(W - 1, x + R); k++) {
        const a = (x - k) * LM,
          b = (z - j) * LM,
          d = Math.hypot(a, b),
          s = Math.max(0, 1 - d / 24) / (1 + (d / 7) ** 2),
          i = (j * W + k) * 3,
          l = Math.hypot(d, 5);
        S[i] += s;
        S[i + 1] += (s * a) / l;
        S[i + 2] += (s * b) / l;
      }
  }
  const q = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    const s = S[i * 3];
    q[i * 4] = Math.sqrt(Math.min(1, s)) * 255;
    q[i * 4 + 1] = ((lamV[i] - lmv.x) / lmv.y) * 255;
    q[i * 4 + 2] = 128 + (s ? (S[i * 3 + 1] / s) * 127 : 0);
    q[i * 4 + 3] = 128 + (s ? (S[i * 3 + 2] / s) * 127 : 0);
  }
  lmT.dispose();
  lmT.image = { data: q, width: W, height: H };
  lmT.magFilter = lmT.minFilter = THREE.LinearFilter;
  lmT.needsUpdate = true;
  // záře kolem hlavic: jedno volání pro celou obec
  if (!lamZ) {
    const t = platno(64, 64, x => {
      const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, 'rgba(255,240,205,1)');
      g.addColorStop(0.12, 'rgba(255,214,140,.75)');
      g.addColorStop(0.4, 'rgba(255,180,90,.16)');
      g.addColorStop(1, 'rgba(255,170,80,0)');
      x.clearRect(0, 0, 64, 64);
      x.fillStyle = g;
      x.fillRect(0, 0, 64, 64);
    });
    lamZ = new THREE.Points(
      new THREE.BufferGeometry(),
      new THREE.PointsMaterial({
        map: t,
        size: 2.6,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false,
      }),
    );
    lamZ.frustumCulled = false;
    scene.add(lamZ);
  }
  lamZ.geometry.dispose();
  lamZ.geometry = new THREE.BufferGeometry();
  lamZ.geometry.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
}
// ---- světlomety: pruh světla na silnici před nejbližšími auty, všechny v jedné síti
const KUZ = 10,
  KUR = 7,
  kuzB = [];
let kuz;
function kuzInit() {
  const g = new THREE.BufferGeometry(),
    n = KUZ * KUR * 2,
    uv = new Float32Array(n * 2),
    ix = [];
  for (let c = 0; c < KUZ; c++)
    for (let i = 0; i < KUR; i++) {
      const a = (c * KUR + i) * 2;
      uv.set([0, i / (KUR - 1), 1, i / (KUR - 1)], a * 2);
      if (i) ix.push(a - 2, a - 1, a, a - 1, a + 1, a);
    }
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(ix);
  const t = platno(64, 128, x => {
    x.fillStyle = '#000';
    x.fillRect(0, 0, 64, 128);
    x.globalCompositeOperation = 'lighter';
    // dole u auta dva kužely, dál splynou
    for (const s of [22, 42]) {
      x.save();
      x.translate(s, 92);
      x.scale(0.21, 1);
      const g = x.createRadialGradient(0, 0, 0, 0, 0, 88);
      g.addColorStop(0, 'rgba(255,244,222,.62)');
      g.addColorStop(0.35, 'rgba(255,241,214,.3)');
      g.addColorStop(1, 'rgba(255,238,205,0)');
      x.fillStyle = g;
      x.fillRect(-90, -92, 180, 128);
      x.restore();
    }
    // zadní hrana začíná doztracena
    x.globalCompositeOperation = 'multiply';
    const h = x.createLinearGradient(0, 128, 0, 104);
    h.addColorStop(0, '#000');
    h.addColorStop(1, '#fff');
    x.fillStyle = h;
    x.fillRect(0, 0, 64, 128);
  });
  kuz = new THREE.Mesh(
    g,
    new THREE.MeshBasicMaterial({
      map: t,
      transparent: true,
      depthWrite: false,
      side: 2,
      blending: THREE.AdditiveBlending,
      fog: false,
      polygonOffset: true,
      polygonOffsetFactor: -6,
      polygonOffsetUnits: -6,
    }),
  );
  kuz.frustumCulled = false;
  scene.add(kuz);
}
function kuzely() {
  const L = kuzB;
  L.length = 0;
  if (noc_ > 0.15 && !dum) {
    const c = cam.position,
      beru = q => {
        if (!q || q === hra?.au || !q.visible) return;
        const d = Math.hypot(q.position.x - c.x, q.position.z - c.z);
        if (d < 170) L.push([d, q]);
      };
    if (provoz) auta.forEach(beru);
    for (const h of hraciL) if (h.stav == 'auto') beru(h.auto);
    L.sort((a, b) => a[0] - b[0]);
    if (L.length > KUZ) L.length = KUZ;
  }
  if (!L.length) return void (kuz && (kuz.visible = false));
  if (!kuz) kuzInit();
  kuz.visible = true;
  const P = kuz.geometry.attributes.position,
    A = P.array;
  L.forEach(([, q], j) => {
    const [c, n] = vpred(q.rotation.y),
      l = (q.userData.l || 4.5) / 2;
    for (let i = 0; i < KUR; i++) {
      const s = l - 0.2 + (i / (KUR - 1)) * 17,
        w = 1.1 + i * 0.36;
      for (const e of [0, 1]) {
        const o = (j * KUR + i) * 6 + e * 3,
          b = e ? w : -w,
          x = q.position.x + c * s - n * b,
          z = q.position.z + n * s + c * b;
        A[o] = x;
        A[o + 1] = vyska(x, z) + 0.09;
        A[o + 2] = z;
      }
    }
  });
  P.needsUpdate = true;
  kuz.geometry.setDrawRange(0, L.length * (KUR - 1) * 6);
  kuz.material.opacity = noc_ * 0.5;
}
// pro testy: jak silně lampy svítí a kolik světla dopadá na zem v místě
const lampyApi = {
  sviti: lampySviti,
  get sila() {
    return lmp.x;
  },
  v: (x, z) => {
    const { data: q, width: W } = lmT.image,
      i = Math.floor((z + D.H / 2) / LM) * W + Math.floor((x + D.W / 2) / LM);
    return (q[i * 4] / 255) ** 2;
  },
};
// jednou za snímek, před vykreslením
let lamS = 0;
function lampyKrok() {
  if (lamS && lamN !== !!navrh) {
    lamN = !!navrh;
    lampyMapa();
  }
  lmp.x = dum ? 0 : lamS * 2.6;
  if (lamZ) {
    lamZ.visible = lamS > 0;
    lamZ.material.opacity = lamS;
  }
  kuzely();
}
