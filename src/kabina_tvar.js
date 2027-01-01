// ---------- vnitřek vozidla: stavebnice oblých tvarů, materiál a díly kabiny; rozměry dává KAB v kabina.js ----------
// Druh povrchu (lk.y): 0 plast, 1 kůže, 2 kov, 3 lesklý plast, 4 látka, 5 pleť, 6 svítící proužek v barvě vozu, 7 hladké, 8 steh v barvě vozu
const KP = {
    plast: [0.82, 0],
    kuze: [0.6, 1],
    kov: [0.32, 2],
    lesk: [0.16, 3],
    latka: [0.95, 4],
    plet: [0.62, 5],
    svit: [0.5, 6],
    hladke: [0.7, 7],
    steh: [0.9, 8],
  },
  KB = {
    vrch: '#33373b', // měkký vršek palubky
    spod: '#6f6b65', // teplejší spodní díl
    pas: '#25282b', // pás s větráky
    cerna: '#121416',
    kov: '#c9ced1',
    strop: '#b5b2aa',
    sedak: '#4b4e52',
    kuze: '#2c2e31',
    koberec: '#2a2b2d',
  };
// hladká křivka danými body (pole čísel), n dílků na úsek
function kabHlad(P, n) {
  const o = [];
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[Math.max(0, i - 1)],
      b = P[i],
      c = P[i + 1],
      d = P[Math.min(P.length - 1, i + 2)];
    for (let j = 0; j < n; j++) {
      const t = j / n;
      o.push(
        b.map(
          (v, k) =>
            0.5 *
            (2 * v +
              (c[k] - a[k]) * t +
              (2 * a[k] - 5 * v + 4 * c[k] - d[k]) * t * t +
              (3 * v - a[k] - 3 * c[k] + d[k]) * t ** 3),
        ),
      );
    }
  }
  o.push(P[P.length - 1]);
  return o;
}
function kabStavba(J = 2) {
  const p = [],
    no = [],
    c = [],
    lk = [],
    ix = [],
    v_ = new THREE.Vector3(),
    N3 = new THREE.Matrix3(),
    vek = a => new THREE.Vector3(...a);
  const S = {
    // hotová geometrie; M ji posadí na místo
    g(b, G, m = KP.plast, M) {
      const q = barva(b),
        P = G.attributes.position,
        N = G.attributes.normal,
        z = p.length / 3;
      if (M) N3.getNormalMatrix(M);
      for (let i = 0; i < P.count; i++) {
        v_.fromBufferAttribute(P, i);
        if (M) v_.applyMatrix4(M);
        p.push(v_.x, v_.y, v_.z);
        v_.fromBufferAttribute(N, i);
        if (M) v_.applyMatrix3(N3).normalize();
        no.push(v_.x, v_.y, v_.z);
        c.push(q.r, q.g, q.b);
        lk.push(m[0], m[1]);
      }
      if (G.index) for (const i of G.index.array) ix.push(z + i);
      else for (let i = 0; i < P.count; i++) ix.push(z + i);
    },
    // kvádr se zaoblenými hranami; rot jsou úhly kolem os nebo celá matice rodiče
    o(b, x, y, z, sx, sy, sz, r, m, rot, M0) {
      const k = r > 0.04 ? J * 2 : J,
        n = 2 * k + 1,
        G = new THREE.BoxGeometry(1, 1, 1, n, n, n),
        P = G.attributes.position,
        N = G.attributes.normal,
        H = [sx / 2, sy / 2, sz / 2];
      r = Math.min(r, ...H);
      for (let i = 0; i < P.count; i++) {
        const s = [],
          d = [];
        for (const u of [P.getX(i), P.getY(i), P.getZ(i)]) {
          const g = Math.round((u + 0.5) * n),
            e = g <= k ? -1 : 1;
          s.push(e);
          d.push(e * Math.tan((((g <= k ? k - g : g - k - 1) / k) * Math.PI) / 4));
        }
        v_.set(...d).normalize();
        N.setXYZ(i, v_.x, v_.y, v_.z);
        P.setXYZ(i, s[0] * (H[0] - r) + v_.x * r, s[1] * (H[1] - r) + v_.y * r, s[2] * (H[2] - r) + v_.z * r);
      }
      const M = new THREE.Matrix4();
      if (rot) M.makeRotationFromEuler(new THREE.Euler(...rot));
      M.setPosition(x, y, z);
      S.g(b, G, m, M0 ? M.premultiply(M0) : M);
    },
    // plocha z řad bodů
    p(b, R, m, M) {
      const w = R[0].length,
        I = [];
      for (let i = 0; i < R.length - 1; i++)
        for (let j = 0; j < w - 1; j++) {
          const a = i * w + j;
          I.push(a, a + 1, a + w, a + 1, a + w + 1, a + w);
        }
      S.g(b, geo(R.flat(2), { ix: I }), m, M);
    },
    // trubka podél bodů [x, y, z, šířka, výška]; nahoru určuje, kam míří výška
    h(b, P, m, { n = 4, k = 6 + J * 4, nahoru = [0, 1, 0], konce = 1, M } = {}) {
      const L = kabHlad(
        P.map(q => (q.length < 5 ? [...q, q[3]] : q)),
        n,
      );
      const R = [],
        T = L.map((q, i) =>
          vek(L[Math.min(L.length - 1, i + 1)].slice(0, 3))
            .sub(vek(L[Math.max(0, i - 1)].slice(0, 3)))
            .normalize(),
        );
      const kruh = (q, t, f) => {
        const u = vek(nahoru);
        u.addScaledVector(t, -u.dot(t));
        if (u.lengthSq() < 1e-4) u.set(1, 0, 0).addScaledVector(t, -t.x);
        u.normalize();
        const s = new THREE.Vector3().crossVectors(t, u),
          o = [];
        for (let j = 0; j <= k; j++) {
          const a = (j / k) * Math.PI * 2,
            e = Math.cos(a) * q[3] * f,
            g = Math.sin(a) * (q[4] ?? q[3]) * f;
          o.push([q[0] + s.x * e + u.x * g, q[1] + s.y * e + u.y * g, q[2] + s.z * e + u.z * g]);
        }
        return o;
      };
      if (konce) R.push(kruh(L[0], T[0], 0.01), kruh(L[0], T[0], 0.7));
      L.forEach((q, i) => R.push(kruh(q, T[i], 1)));
      const e = L.length - 1;
      if (konce) R.push(kruh(L[e], T[e], 0.7), kruh(L[e], T[e], 0.01));
      S.p(b, R, m, M);
    },
    // válec mezi body a, c
    v(b, a, e, r0, r1, m, n = 10 + J * 6) {
      const d = vek(e).sub(vek(a)),
        l = d.length(),
        M = new THREE.Matrix4().makeRotationFromQuaternion(
          new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()),
        );
      M.setPosition((a[0] + e[0]) / 2, (a[1] + e[1]) / 2, (a[2] + e[2]) / 2);
      S.g(b, new THREE.CylinderGeometry(r1, r0, l, n), m, M);
    },
    // prstenec s osou x
    r(b, x, y, z, R, r, m, M0) {
      const M = new THREE.Matrix4().makeRotationY(Math.PI / 2).setPosition(x, y, z);
      S.g(b, new THREE.TorusGeometry(R, r, 4 + J * 2, 14 + J * 9), m, M0 ? M.premultiply(M0) : M);
    },
    // obdélníkový rámeček se zaoblenými rohy v rovině kolmé k x
    f(b, x, y, z, w, h, r, t, m, M0) {
      const P = [];
      for (const [i, sy, sz] of [
        [0, 1, 1],
        [1, 1, -1],
        [2, -1, -1],
        [3, -1, 1],
      ])
        for (let j = 0; j <= 2 + J; j++) {
          const a = ((i + j / (2 + J)) * Math.PI) / 2;
          P.push([x, y + sy * (h / 2 - r) + Math.sin(a) * r, z + sz * (w / 2 - r) + Math.cos(a) * r, t]);
        }
      P.push(P[0]);
      S.h(b, P, m, { n: 1, k: 5 + J, nahoru: [1, 0, 0], konce: 0, M: M0 });
    },
    sit: () => {
      const G = new THREE.BufferGeometry();
      G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
      G.setAttribute('normal', new THREE.Float32BufferAttribute(no, 3));
      G.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
      G.setAttribute('lk', new THREE.Float32BufferAttribute(lk, 2));
      G.setIndex(ix);
      return G;
    },
    hotovo(m) {
      const g = new THREE.Mesh(S.sit(), m);
      g.frustumCulled = false;
      return g;
    },
  };
  return S;
}

// ---- materiál: jeden pro celý vnitřek. Stín střechy, dveří a palubky se počítá přímo z rozměrů kabiny, takže slunce
// dovnitř padá jen okny a při zatáčení se posouvá; zrno plastu a kůže je jen v shaderu a na nízké kvalitě odpadá.
const kabU_ = {
  kabI: { value: new THREE.Matrix4() },
  kabS: { value: 0 },
  kabN: { value: 0 },
  kabSl: { value: new THREE.Vector3(0, 1, 0) },
  kabA: { value: new THREE.Color('#c30f71') },
  kabR: { value: new THREE.Vector4() },
  kabD: { value: new THREE.Vector4() },
  kabE: { value: new THREE.Vector3() },
};
function kabLatka() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: 2, roughness: 0.8, envMapIntensity: 0.55 });
  m.onBeforeCompile = q => {
    Object.assign(q.uniforms, kabU_);
    q.vertexShader = q.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 lk;uniform mat4 kabI;varying vec3 kL,kG;varying vec2 kK;')
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nkG=position;kK=lk;kL=(kabI*(modelMatrix*vec4(position,1.))).xyz;',
      );
    const A = 'getDirectionalLightInfo( directionalLight, geometry, directLight );',
      L = THREE.ShaderChunk.lights_fragment_begin;
    if (!L.includes(A)) console.warn('stín v kabině nejde vložit');
    q.fragmentShader = q.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform mat3 normalMatrix;uniform float kabS,kabN;uniform vec3 kabSl,kabA,kabE;uniform vec4 kabR,kabD;varying vec3 kL,kG;varying vec2 kK;
float kabH(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*4375.5);}
float kabZ(vec3 p){vec3 i=floor(p),f=fract(p);f*=f*(3.-2.*f);vec2 e=vec2(0.,1.);
return mix(mix(mix(kabH(i),kabH(i+e.yxx),f.x),mix(kabH(i+e.xyx),kabH(i+e.yyx),f.x),f.y),mix(mix(kabH(i+e.xxy),kabH(i+e.yxy),f.x),mix(kabH(i+e.xyy),kabH(i+e.yyy),f.x),f.y),f.z);}
bool kabJe(float a){return kK.y>a-.5&&kK.y<a+.5;}
float kabO(float x){return smoothstep(-.02,.02,x);}
float kabStin(vec3 p){vec3 s=kabSl;float o=0.;vec3 q;
if(s.y>.01){q=p+s*((kabR.z-p.y)/s.y);o=kabO(q.x-kabR.x)*kabO(kabR.y-q.x)*kabO(kabR.w-abs(q.z));}
if(abs(s.z)>.01){float t=(sign(s.z)*kabD.w-p.z)/s.z;q=p+s*t;o=max(o,kabO(t-.03)*kabO(kabD.z-q.y));}
if(s.x>.01){float t=(kabD.y-p.x)/s.x;q=p+s*t;o=max(o,kabO(t-.05)*kabO(kabE.x-q.y));}
if(s.x<-.01){float t=(kabD.x-p.x)/s.x;q=p+s*t;o=max(o,kabO(t-.05)*kabO(kabE.y-q.y));}
return 1.-o;}`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
if(kabJe(8.)||kabJe(6.))diffuseColor.rgb=kabA;
float kH=0.;vec3 kB=vec3(0.);
#ifndef NIZKA
{float f=0.;if(kabJe(0.))f=520.;if(kabJe(1.))f=420.;if(kabJe(4.))f=700.;
if(f>0.){float w=1.-smoothstep(.25,.9,length(fwidth(kG))*f);if(w>0.){vec3 P=kG*f;vec2 e=vec2(.35,0.);kH=kabZ(P);kB=vec3(kabZ(P+e.xyy),kabZ(P+e.yxy),kabZ(P+e.yyx))-kH;kB*=w*(kabJe(1.)?.38:.34);kH=(kH-.5)*w;diffuseColor.rgb*=1.+kH*(kabJe(4.)?.26:.1);}
if(kabJe(4.))diffuseColor.rgb*=.97+.06*kabZ(kG*38.);}}
#endif
float kO=mix(.34,1.,smoothstep(kabE.z,kabD.z,kL.y));diffuseColor.rgb*=kabJe(5.)?max(kO,.8):kO;`,
      )
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(kK.x-kH*.2,.05,1.);')
      .replace(
        '#include <metalnessmap_fragment>',
        `float metalnessFactor=0.;
#ifndef NIZKA
if(kabJe(2.))metalnessFactor=.85;
#endif`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
#ifndef NIZKA
if(kH!=0.){vec3 g=normalMatrix*kB;normal=normalize(normal-(g-dot(g,normal)*normal));}
#endif`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        'totalEmissiveRadiance+=diffuseColor.rgb*kabS;if(kabJe(6.))totalEmissiveRadiance+=kabA*(.12+1.1*kabN);',
      )
      .replace('#include <lights_fragment_begin>', L.replace(A, A + '\ndirectLight.color*=kabStin(kL);'));
  };
  m.customProgramCacheKey = () => 'kabina2';
  return m;
}

// ---- pevný vnitřek
function kabVnitrek(druh, K, J) {
  const [ox, oy, oz] = K.oko,
    [bx, by, tx, ty] = K.sk,
    [sd, sn] = K.ss,
    [zd, zn, okno] = K.zad,
    [vx, vy, R, sklon] = K.vol,
    pod = oy - 1,
    bu = K.bu || 0,
    px = vx + 0.24,
    str = K.sl[0],
    a = avatarMuj(),
    S = kabStavba(J),
    osobni_ = oz && sd < 1,
    // vršek palubky: u velkých vozidel se před řidičem zvedá, na krajích ustupuje
    zved = z => by - 0.01 + bu * Math.exp(-(((z - oz) / 0.46) ** 4)),
    ust = z => px + 0.07 * (z / sd) ** 2,
    Z = [...Array(13 + J * 10).keys()].map(i => (i / (12 + J * 10)) * 2 - 1).map(u => u * sd),
    dilec = (b, P, m, n = J + 1) =>
      S.p(
        b,
        Z.map(z => kabHlad(P(z, ust(z), zved(z)), n).map(([x, y]) => [x, Math.max(y, pod), z])),
        m,
      );
  // měkký vršek s oblou hranou, pás s větráky, lišta a spodní díl
  dilec(
    KB.vrch,
    (z, x, t) => [
      [bx + 0.06, by - 0.005],
      [Math.max(bx - 0.08, x + 0.16), by + (t - by) * 0.55 + 0.004],
      [x + 0.07, t + 0.004],
      [x + 0.01, t - 0.004],
      [x - 0.014, t - 0.022],
      [x - 0.012, t - 0.042],
      [x + 0.006, t - 0.046],
    ],
    KP.kuze,
  );
  dilec(
    KB.pas,
    (z, x, t) => [
      [x + 0.006, t - 0.046],
      [x + 0.001, t - 0.078],
      [x + 0.004, t - 0.11],
    ],
    KP.lesk,
  );
  dilec(
    KB.kov,
    (z, x, t) => [
      [x + 0.004, t - 0.108],
      [x - 0.011, t - 0.111],
      [x - 0.011, t - 0.119],
      [x + 0.004, t - 0.122],
    ],
    KP.kov,
    1,
  );
  dilec(
    KB.spod,
    (z, x, t) => [
      [x + 0.002, t - 0.122],
      [x - 0.016, t - 0.14],
      [x - 0.02, t - 0.2],
      [x + 0.01, t - 0.29],
      [x + 0.1, t - 0.37],
      [x + 0.22, pod + 0.1],
      [x + 0.24, pod],
    ],
    KP.plast,
  );
  // steh po hraně a světelná linka nad lištou
  const podel = (dx, dy, r, m, od = -1, po = 1) =>
    S.h(
      '#ffffff',
      Z.filter((_, i) => !(i % 2))
        .map(z => (z * (po - od)) / 2 + ((od + po) / 2) * sd)
        .map(z => [ust(z) + dx, zved(z) + dy, z, r]),
      m,
      { n: 1, k: 5, konce: 0 },
    );
  podel(-0.0135, -0.03, 0.0013, KP.steh);
  podel(-0.0015, -0.1055, 0.0017, KP.svit);
  // větráky: rámeček, lamely, kolečko
  const vetrak = (z, w = 0.13, h = 0.046) => {
    const x = ust(z) + 0.001,
      y = zved(z) - 0.077;
    S.o('#08090a', x + 0.004, y, z, 0.012, h, w, 0.005, KP.hladke);
    S.f(KB.kov, x - 0.004, y, z, w, h, 0.014, 0.0026, KP.kov);
    for (let i = -1; i < 2; i++)
      S.o('#2b2f32', x - 0.002, y + i * 0.0125, z, 0.013, 0.0028, w - 0.008, 0.0014, KP.plast, [0, 0, 0.35]);
    S.o('#3a3f43', x - 0.007, y, z + 0.012, 0.012, 0.011, 0.02, 0.003, KP.plast);
  };
  for (const z of oz ? [-sd + 0.13, sd - 0.14, -0.045, 0.105] : [-sd + 0.14, sd - 0.14]) vetrak(z);
  // ofukovač pod sklem
  S.o('#0c0d0e', bx - 0.05, by + 0.004, 0, 0.022, 0.006, sd * 1.5, 0.003, KP.hladke);
  // přístrojový štít: oblý kryt nad budíky
  const T0 = zved(oz),
    oblouk = (x, f, dy = 0) =>
      [...Array(11 + J * 6).keys()].map(i => {
        const u = (i / (10 + J * 6)) * Math.PI,
          e = v => Math.sign(v) * Math.abs(v) ** 0.42;
        return [x, T0 - 0.02 + dy + 0.16 * f * Math.max(0, e(Math.sin(u))), oz + 0.214 * f * e(Math.cos(u))];
      });
  S.p(
    KB.vrch,
    [
      oblouk(px + 0.075, 0.9),
      oblouk(px + 0.01, 0.925),
      oblouk(px - 0.012, 0.945),
      oblouk(px - 0.02, 0.975),
      oblouk(px - 0.012, 1.01),
      oblouk(px + 0.02, 1.03),
      oblouk(px + 0.1, 0.98),
      oblouk(px + 0.17, 0.78),
      oblouk(px + 0.25, 0.4, -0.02),
    ],
    KP.kuze,
  );
  S.h(
    '#fff',
    oblouk(px - 0.0195, 0.985).map(q => [...q, 0.0012]),
    KP.steh,
    { n: 1, k: 5, konce: 0, nahoru: [1, 0, 0] },
  );
  S.o('#08090a', px + 0.06, T0 + 0.045, oz, 0.01, 0.13, 0.35, 0.004, KP.hladke, [0, 0, -0.16]);
  S.o(KB.cerna, px + 0.02, T0 - 0.016, oz, 0.07, 0.02, 0.36, 0.008, KP.plast);
  // ovládání topení a tlačítka
  const cz = oz ? 0.03 : 0.36,
    ty_ = zved(cz);
  if (oz) {
    const x = ust(cz) - 0.022;
    S.o(KB.cerna, x + 0.006, ty_ - 0.168, cz, 0.02, 0.062, 0.27, 0.012, KP.lesk);
    for (const d of [-0.09, 0, 0.09]) {
      S.v('#2a2d30', [x + 0.004, ty_ - 0.168, cz + d], [x - 0.024, ty_ - 0.168, cz + d], 0.023, 0.021, KP.plast);
      S.r(KB.kov, x - 0.004, ty_ - 0.168, cz + d, 0.0235, 0.0022, KP.kov);
      S.o('#ffffff', x - 0.025, ty_ - 0.155, cz + d, 0.002, 0.012, 0.0028, 0.001, KP.svit);
    }
    for (let i = 0; i < 6; i++) S.o('#3b4044', x + 0.004, ty_ - 0.216, cz - 0.1 + i * 0.04, 0.014, 0.014, 0.034, 0.004, KP.plast);
    S.o('#b3261e', ust(0.03) - 0.006, ty_ - 0.077, cz, 0.016, 0.02, 0.016, 0.004, KP.plast);
    // obrazovka
    S.o(KB.cerna, px + 0.016, ty_ + 0.072, cz, 0.016, 0.168, 0.29, 0.013, KP.lesk, [0, 0, -0.1]);
    S.f('#5d6468', px + 0.008, ty_ + 0.073, cz, 0.29, 0.168, 0.014, 0.0018, KP.kov);
    S.h(
      KB.cerna,
      [
        [px + 0.03, ty_ + 0.03, cz, 0.04, 0.012],
        [px + 0.06, ty_ - 0.01, cz, 0.05, 0.014],
      ],
      KP.plast,
      { nahoru: [1, 0, 0] },
    );
  }
  // přihrádka u spolujezdce
  if (oz && sd > 0.7) {
    const z = Math.min(sd - 0.24, -oz + 0.06),
      x = ust(z) - 0.019;
    S.f('#2b2a28', x, zved(z) - 0.205, z, 0.38, 0.12, 0.02, 0.0017, KP.plast);
    S.o(KB.kov, x - 0.004, zved(z) - 0.158, z, 0.012, 0.012, 0.07, 0.004, KP.kov);
  }
  // sloupek řízení a páčky
  S.h(
    KB.cerna,
    [
      [vx + 0.045, vy - 0.02, oz, 0.05, 0.042],
      [vx + 0.12, vy - 0.045, oz, 0.062, 0.052],
      [px + 0.06, vy - 0.1, oz, 0.07, 0.06],
    ],
    KP.plast,
  );
  for (const s of [-1, 1]) {
    S.h(
      '#3b3f43',
      [
        [vx + 0.07, vy - 0.005, oz + s * 0.04, 0.007],
        [vx + 0.06, vy + 0.012, oz + s * 0.11, 0.007, 0.006],
        [vx + 0.05, vy + 0.022, oz + s * (R - 0.02), 0.011, 0.007],
      ],
      KP.plast,
    );
  }
  // podlaha, rohože, pedály
  S.p(
    KB.koberec,
    [
      [
        [bx, pod, -sd],
        [bx, pod, sd],
      ],
      [
        [zd, pod, -sd],
        [zd, pod, sd],
      ],
    ],
    KP.latka,
  );
  for (const z of oz ? [oz, -oz] : [0])
    S.o('#1a1b1c', px - 0.05, pod + 0.008, z, 0.5, 0.014, Math.min(0.42, sd * 0.9), 0.006, KP.latka);
  for (const [d, w] of [
    [-0.11, 0.055],
    [0.0, 0.07],
    [0.12, 0.05],
  ]) {
    S.o('#26292b', px + 0.13, pod + 0.15, oz + d, 0.018, 0.075, w, 0.006, KP.plast, [0, 0, 0.5]);
    S.v('#4b5054', [px + 0.14, pod + 0.16, oz + d], [px + 0.2, pod + 0.34, oz + d], 0.008, 0.008, KP.kov, 8);
  }
  // středová konzole s řadicí pákou, držáky a loketní opěrkou
  if (osobni_) {
    const h = pod + 0.4,
      X = [...Array(9).keys()].map(i => ust(0) + 0.05 + ((str - 0.1 - ust(0)) * i) / 8),
      rez = (x, i) => {
        const v = h + 0.06 * Math.max(0, 1 - i / 2.2) ** 2;
        return kabHlad(
          [
            [-0.105, pod],
            [-0.108, v - 0.05],
            [-0.1, v - 0.01],
            [-0.082, v],
            [0.082, v],
            [0.1, v - 0.01],
            [0.108, v - 0.05],
            [0.105, pod],
          ],
          J + 1,
        ).map(([z, y]) => [x, y, z]);
      };
    S.p(KB.spod, X.map(rez), KP.plast);
    const gx = vx - 0.06;
    S.o(KB.cerna, gx - 0.07, h + 0.001, 0, 0.36, 0.01, 0.148, 0.005, KP.lesk);
    const manz = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10,
        r = 0.05 * (1 - t) ** 0.75 + 0.012 + (i % 2 ? 0.0035 : 0) * (1 - t);
      manz.push(
        [...Array(17).keys()].map(j => [
          gx + 0.02 * t + Math.cos((j / 16) * 2 * Math.PI) * r,
          h + 0.004 + t * 0.085,
          Math.sin((j / 16) * 2 * Math.PI) * r,
        ]),
      );
    }
    S.p(KB.kuze, manz, KP.kuze);
    S.g(KB.kov, new THREE.TorusGeometry(0.06, 0.003, 6, 28).rotateX(Math.PI / 2).translate(gx, h + 0.007, 0), KP.kov);
    S.v(KB.kov, [gx + 0.02, h + 0.085, 0], [gx + 0.024, h + 0.115, 0], 0.011, 0.013, KP.kov);
    S.h(
      KB.kuze,
      [
        [gx + 0.024, h + 0.11, 0, 0.017],
        [gx + 0.024, h + 0.135, 0, 0.023, 0.025],
        [gx + 0.022, h + 0.155, 0, 0.022, 0.024],
        [gx + 0.02, h + 0.166, 0, 0.012],
      ],
      KP.kuze,
      { nahoru: [1, 0, 0] },
    );
    for (const d of [-0.13, -0.215]) {
      S.v('#0a0b0c', [gx + d, h - 0.03, 0], [gx + d, h + 0.0075, 0], 0.03, 0.032, KP.hladke);
      S.g(KB.kov, new THREE.TorusGeometry(0.034, 0.0028, 6, 26).rotateX(Math.PI / 2).translate(gx + d, h + 0.008, 0), KP.kov);
    }
    S.o(KB.kuze, str + 0.06, h + 0.055, 0, 0.3, 0.07, 0.19, 0.028, KP.kuze);
    S.f(
      '#fff',
      0,
      0,
      0,
      0.165,
      0.27,
      0.02,
      0.0012,
      KP.steh,
      new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(str + 0.06, h + 0.0895, 0),
    );
  }
  // dveře: měkký horní díl, výplň, loketní opěrka a kapsa
  const XD = kabHlad([[bx], [px], [px - 0.3], [str], [zd]], 3 + J * 3).map(q => q[0]),
    dv = K.pas,
    lok = x => hladce(px - 0.68, px - 0.5, x) * (1 - hladce(px - 0.12, px - 0.02, x));
  for (const s of [-1, 1]) {
    const bok = (b, P, m) =>
      S.p(
        b,
        XD.map(x => kabHlad(P(lok(x)), J + 1).map(([d, y]) => [x, Math.max(pod, y), s * (sd - d)])),
        m,
      );
    bok(
      KB.vrch,
      () => [
        [-0.03, dv - 0.01],
        [0.0, dv + 0.008],
        [0.03, dv + 0.008],
        [0.056, dv - 0.01],
        [0.062, dv - 0.05],
        [0.052, dv - 0.1],
      ],
      KP.kuze,
    );
    bok(
      KB.sedak,
      l => [
        [0.05, dv - 0.1],
        [0.044, dv - 0.15],
        [0.048 + 0.04 * l, dv - 0.196],
      ],
      KP.latka,
    );
    bok(
      KB.kuze,
      l => [
        [0.048 + 0.03 * l, dv - 0.196],
        [0.06 + 0.055 * l, dv - 0.2],
        [0.066 + 0.064 * l, dv - 0.222],
        [0.062 + 0.05 * l, dv - 0.255],
        [0.05, dv - 0.285],
      ],
      KP.kuze,
    );
    bok(
      KB.spod,
      () => [
        [0.05, dv - 0.285],
        [0.056, dv - 0.33],
        [0.07, dv - 0.5],
        [0.05, pod + 0.03],
        [0.02, pod],
      ],
      KP.plast,
    );
    S.h(
      '#fff',
      XD.filter(x => x > zd + 0.1).map(x => [x, dv - 0.103, s * (sd - 0.053), 0.0016]),
      KP.svit,
      { n: 1, k: 5, konce: 0 },
    );
    S.h(
      '#fff',
      XD.map(x => [x, dv - 0.012, s * (sd - 0.0585), 0.0012]),
      KP.steh,
      { n: 1, k: 5, konce: 0 },
    );
    // klička, ovládání oken, reproduktor
    const kx = px - 0.2;
    S.o('#0e0f10', kx, dv - 0.145, s * (sd - 0.046), 0.14, 0.04, 0.008, 0.004, KP.hladke);
    S.h(
      KB.kov,
      [
        [kx + 0.06, dv - 0.145, s * (sd - 0.053), 0.006, 0.01],
        [kx + 0.02, dv - 0.144, s * (sd - 0.066), 0.006, 0.012],
        [kx - 0.055, dv - 0.144, s * (sd - 0.07), 0.005, 0.01],
      ],
      KP.kov,
    );
    S.o(KB.cerna, kx - 0.06, dv - 0.2, s * (sd - 0.088), 0.16, 0.012, 0.05, 0.005, KP.lesk);
    for (const e of [0.03, -0.01])
      for (const f of [-0.012, 0.012])
        S.o('#43494d', kx - 0.05 + e, dv - 0.192, s * (sd - 0.088) + f, 0.03, 0.01, 0.018, 0.004, KP.plast);
    if (dv - pod > 0.5) {
      const ry = dv - 0.42,
        M = new THREE.Matrix4().makeRotationY(Math.PI / 2).setPosition(px - 0.14, ry, s * (sd - 0.068));
      S.r(KB.kov, 0, 0, 0, 0.075, 0.0035, KP.kov, M);
      for (let i = 1; i < 6; i++) S.r('#1c1e20', 0, 0, 0, i * 0.0135, 0.0045, KP.plast, M);
    }
    // sloupky, rám oken a těsnění
    const sir = y => sd + (sn - sd) * meze((y - dv) / (ty - dv), 0, 1),
      vys = (x, y, w, v) => [x, y, s * (sir(y) - 0.012), w, v],
      sm = { nahoru: [1, 0, 0] };
    S.h(
      KB.strop,
      [
        [bx + 0.05, by - 0.04, s * sd, 0.05, 0.06],
        [bx - 0.03, by + 0.05, s * (sir(by + 0.05) + 0.005), 0.036, 0.045],
        [(bx + tx) / 2, (by + ty) / 2, s * (sir((by + ty) / 2) + 0.005), 0.028, 0.038],
        [tx, ty, s * sn, 0.034, 0.045],
        [tx - 0.05, ty + 0.03, s * (sn + 0.004), 0.034, 0.045],
      ],
      KP.latka,
      sm,
    );
    S.h(
      '#0b0c0d',
      [
        [bx + 0.06, by - 0.02, s * (sd - 0.03), 0.005, 0.03],
        [(bx + tx) / 2 + 0.035, (by + ty) / 2 + 0.01, s * (sir((by + ty) / 2) - 0.02), 0.004, 0.024],
        [tx + 0.03, ty + 0.01, s * (sn - 0.02), 0.004, 0.024],
      ],
      KP.lesk,
      sm,
    );
    S.h(
      KB.strop,
      [
        [tx + 0.02, ty + 0.004, s * sn, 0.032, 0.03],
        [(tx + zn) / 2, ty + 0.01, s * sn, 0.032, 0.03],
        [zn, ty, s * sn, 0.036, 0.034],
      ],
      KP.latka,
    );
    K.sl.forEach((x, i) => {
      S.h(
        KB.strop,
        [vys(x, dv - 0.06, 0.03, 0.075), vys(x, (dv + ty) / 2, 0.026, 0.055), vys(x - 0.01, ty + 0.01, 0.03, 0.06)],
        KP.latka,
        sm,
      );
      if (i) return;
      // pás
      S.o('#1c1e20', x, ty - 0.13, s * (sir(ty - 0.13) - 0.062), 0.05, 0.065, 0.014, 0.006, KP.plast);
      S.h(
        '#222426',
        [
          [x, ty - 0.13, s * (sir(ty - 0.13) - 0.074), 0.0015, 0.023],
          [x + 0.005, dv + 0.1, s * (sd - 0.12), 0.0015, 0.023],
          [x + 0.01, pod + 0.3, s * (sd - 0.12), 0.0015, 0.023],
        ],
        KP.latka,
        { ...sm, k: 8 },
      );
    });
    S.h(
      KB.strop,
      [
        [zd, dv - 0.05, s * (sd - 0.01), 0.06, 0.1],
        [(zd + zn) / 2, (dv + ty) / 2, s * (sir((dv + ty) / 2) - 0.01), 0.055, 0.09],
        [zn, ty, s * sn, 0.05, 0.08],
      ],
      KP.latka,
      sm,
    );
    // madlo a clona
    S.h(
      '#9b988f',
      [
        [tx - 0.3, ty + 0.0, s * (sn - 0.05), 0.008],
        [tx - 0.32, ty - 0.05, s * (sn - 0.085), 0.008, 0.011],
        [tx - 0.46, ty - 0.05, s * (sn - 0.085), 0.008, 0.011],
        [tx - 0.48, ty + 0.0, s * (sn - 0.05), 0.008],
      ],
      KP.plast,
    );
    S.o(
      '#c2bfb7',
      tx - 0.095,
      Math.min(ty - 0.004, K.st - 0.03),
      (s * sn) / 2 + s * 0.01,
      0.15,
      0.018,
      sn * 0.72,
      0.008,
      KP.latka,
      [0, 0, 0.1],
    );
    S.o('#77746d', tx - 0.155, Math.min(ty - 0.014, K.st - 0.04), (s * sn) / 2, 0.012, 0.012, 0.05, 0.004, KP.plast);
  }
  // strop: mírně klenutý, vepředu konzole se světlem
  const XS = [...Array(8).keys()].map(i => tx + 0.03 + ((zn - tx - 0.03) * i) / 7);
  S.p(
    KB.strop,
    XS.map(x => [...Array(9).keys()].map(j => j / 4 - 1).map(u => [x, K.st + 0.004 - 0.02 * u ** 4, u * sn])),
    KP.latka,
  );
  S.h(
    KB.strop,
    [
      [tx + 0.025, ty + 0.006, -sn, 0.035, 0.022],
      [tx + 0.04, ty + 0.014, 0, 0.035, 0.022],
      [tx + 0.025, ty + 0.006, sn, 0.035, 0.022],
    ],
    KP.latka,
  );
  S.o('#a8a59c', tx - 0.1, K.st - 0.012, 0, 0.16, 0.032, 0.13, 0.014, KP.plast);
  for (const d of [-0.033, 0.033]) S.o('#f3ead2', tx - 0.1, K.st - 0.028, d, 0.06, 0.006, 0.04, 0.003, KP.lesk);
  // stěrače
  if (by > 0)
    for (const z of oz ? [-sd * 0.62, sd * 0.1] : [-0.2]) {
      const q = t => [bx + 0.045 + (tx - bx) * t, by + 0.02 + (ty - by) * t];
      S.h(
        '#0e0f10',
        [
          [...q(-0.02), z, 0.006, 0.005],
          [...q(0.045), z + sd * 0.38, 0.005, 0.004],
          [...q(0.06), z + sd * 0.72, 0.004, 0.003],
        ],
        KP.plast,
        { k: 6 },
      );
    }
  // záď
  const hz = okno ? dv : ty;
  S.p(
    KB.spod,
    [
      [
        [zd, pod, -sd],
        [zd, pod, sd],
      ],
      [
        [zd, hz, -sd],
        [zd, hz, sd],
      ],
    ],
    KP.latka,
  );
  S.h(
    KB.strop,
    [
      [zn, ty, -sn, 0.045, 0.045],
      [zn, ty + 0.006, 0, 0.045, 0.045],
      [zn, ty, sn, 0.045, 0.045],
    ],
    KP.latka,
  );
  if (okno && osobni_)
    S.o(KB.koberec, (zd + Math.max(zd + 0.3, -1.4)) / 2, dv - 0.03, 0, Math.max(0.3, -1.4 - zd), 0.03, sd * 1.9, 0.01, KP.latka);
  // sedadla
  const sedi = (x, z, w = 0.48, jemne = 1) => {
    const M = new THREE.Matrix4().makeRotationZ(0.2).setPosition(x - 0.22, pod + 0.36, z);
    if (!jemne) {
      S.o('#35507e', x, pod + 0.36, z, 0.46, 0.1, w, 0.03, KP.latka);
      S.o('#35507e', 0, 0.3, 0, 0.09, 0.62, w, 0.035, KP.latka, 0, M);
      S.o('#d9b43a', 0, 0.6, 0, 0.03, 0.03, w * 0.7, 0.012, KP.plast, 0, M);
      return;
    }
    S.o(KB.sedak, x + 0.01, pod + 0.33, z, 0.5, 0.15, w * 0.68, 0.045, KP.latka);
    S.o(KB.sedak, 0.01, 0.27, 0, 0.12, 0.5, w * 0.66, 0.045, KP.latka, 0, M);
    S.o(KB.kuze, 0, 0.5, 0, 0.12, 0.15, w * 0.8, 0.05, KP.kuze, 0, M);
    for (const s of [-1, 1]) {
      S.o(KB.kuze, x, pod + 0.34, z + s * w * 0.4, 0.5, 0.18, w * 0.22, 0.05, KP.kuze);
      S.o(KB.kuze, 0.03, 0.25, s * w * 0.4, 0.17, 0.47, w * 0.2, 0.05, KP.kuze, 0, M);
      S.h(
        '#fff',
        [
          [0.068, 0.06, s * w * 0.3, 0.0014],
          [0.074, 0.25, s * w * 0.305, 0.0014],
          [0.066, 0.42, s * w * 0.3, 0.0014],
        ],
        KP.steh,
        { n: 2, k: 5, konce: 0, M, nahoru: [1, 0, 0] },
      );
      S.h(
        KB.kov,
        [
          [0, 0.55, s * 0.05, 0.006],
          [0, 0.66, s * 0.05, 0.006],
        ],
        KP.kov,
        { n: 1, k: 8, nahoru: [1, 0, 0], M },
      );
    }
    S.h(
      KB.kuze,
      [
        [0.005, 0.68, -0.138, 0.012, 0.022],
        [0.005, 0.681, -0.133, 0.028, 0.05],
        [0.005, 0.683, -0.12, 0.042, 0.071],
        [0.008, 0.688, -0.07, 0.052, 0.084],
        [0.008, 0.69, 0, 0.053, 0.087],
        [0.008, 0.688, 0.07, 0.052, 0.084],
        [0.005, 0.683, 0.12, 0.042, 0.071],
        [0.005, 0.681, 0.133, 0.028, 0.05],
        [0.005, 0.68, 0.138, 0.012, 0.022],
      ],
      KP.kuze,
      { M },
    );
  };
  if (druh == 'bus') {
    for (let x = 3.0; x > zd + 0.9; x -= 0.95) for (const z of [-0.85, -0.4, 0.4, 0.85]) sedi(x, z, 0.4, 0);
    S.o(KB.spod, str, pod + 0.4, -0.65, 0.04, 0.8, 1.0, 0.015, KP.plast);
    for (const x of [3.6, 0.5, -2.7]) for (const z of [-0.2, 0.2]) S.v('#d9b43a', [x, pod, z], [x, ty, z], 0.016, 0.016, KP.lesk);
  } else {
    if (oz) sedi(ox + 0.05, -oz);
    if (okno && oz) {
      const z = Math.min(0.37, sd * 0.46);
      for (const s of [-1, 1]) sedi(-0.95, s * z, 0.6);
    }
  }
  sedi(ox - 0.02, oz, 0.5);
  // řidič: trup, paže a nohy; při pohledu dolů není sedadlo prázdné
  S.o(a.s, ox - 0.1, pod + 0.57, oz, 0.22, 0.4, 0.33, 0.1, KP.latka);
  for (const s of [-1, 1]) {
    S.h(
      a.k,
      [
        [ox - 0.06, pod + 0.46, oz + s * 0.09, 0.08],
        [ox + 0.16, pod + 0.47, oz + s * 0.11, 0.076],
        [ox + 0.36, pod + 0.46, oz + s * 0.125, 0.06],
        [ox + 0.42, pod + 0.36, oz + s * 0.12, 0.054],
        [px + 0.02, pod + 0.1, oz + s * 0.11, 0.045],
      ],
      KP.latka,
      { nahoru: [0, 0.6, 1] },
    );
    S.o(a.b, px + 0.07, pod + 0.09, oz + s * 0.11, 0.25, 0.08, 0.09, 0.035, KP.kuze, [0, 0, 0.35]);
  }
  return S;
}
// volant v rovině kolmé k ose x
function kabVolant(R, mensi, J) {
  const V = kabStavba(J),
    h = mensi ? 0.72 : 1,
    n = 40 + J * 16,
    vz = [];
  // věnec: u palců silnější
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2,
      t = 0.0158 + 0.0016 * Math.exp(-(((Math.abs(Math.cos(a)) - 0.93) / 0.09) ** 2));
    vz.push([0, Math.sin(a) * R, Math.cos(a) * R, t, t * 0.94]);
  }
  V.h(KB.kuze, vz, KP.kuze, { n: 1, k: 8 + J * 4, nahoru: [1, 0, 0], konce: 0 });
  V.h(
    '#fff',
    vz.map(q => [-0.006, q[1] * (1 - 0.0143 / R), q[2] * (1 - 0.0143 / R), 0.0011]),
    KP.steh,
    { n: 1, k: 4, nahoru: [1, 0, 0], konce: 0 },
  );
  // střed: oblý polštář se znakem a ramena s kovovou vložkou a tlačítky
  V.o(KB.cerna, 0.03, -0.004, 0, 0.05, R * 0.6 * h, R * 0.8 * h, 0.024, KP.plast);
  V.o(KB.kuze, 0.008, -0.002, 0, 0.034, R * 0.5 * h, R * 0.66 * h, 0.017, KP.kuze);
  V.r(KB.kov, -0.0095, 0, 0, R * 0.115, 0.0022, KP.kov);
  V.v('#ffffff', [-0.004, 0, 0], [-0.0105, 0, 0], R * 0.1, R * 0.095, KP.steh);
  for (const s of [-1, 1]) {
    V.h(
      KB.cerna,
      [
        [0.026, -0.004, s * R * 0.3 * h, 0.03, 0.012],
        [0.018, 0, s * R * 0.65, 0.017, 0.009],
        [0.004, 0.002, s * (R - 0.008), 0.016, 0.01],
      ],
      KP.plast,
      { nahoru: [1, 0, 0] },
    );
    V.h(
      KB.kov,
      [
        [0.008, -0.004, s * R * 0.42, 0.021, 0.006],
        [0.006, 0, s * R * 0.65, 0.012, 0.004],
        [-0.003, 0.002, s * (R - 0.018), 0.011, 0.005],
      ],
      KP.kov,
      { nahoru: [1, 0, 0] },
    );
    V.o(KB.cerna, 0.001, -0.002, s * R * 0.54, 0.008, 0.026, R * 0.2, 0.004, KP.lesk);
    for (const d of [-1, 1]) V.o('#565c60', -0.0035, -0.002 + d * 0.006, s * R * 0.54, 0.004, 0.008, R * 0.14, 0.002, KP.plast);
  }
  V.h(
    KB.cerna,
    [
      [0.026, -R * 0.26 * h, 0, 0.03, 0.01],
      [0.018, -R * 0.62, 0, 0.02, 0.009],
      [0.004, -R + 0.008, 0, 0.022, 0.01],
    ],
    KP.plast,
    { nahoru: [1, 0, 0] },
  );
  V.h(
    KB.kov,
    [
      [0.009, -R * 0.42, 0, 0.014, 0.006],
      [0.006, -R * 0.66, 0, 0.011, 0.005],
      [-0.002, -R + 0.02, 0, 0.014, 0.005],
    ],
    KP.kov,
    { nahoru: [1, 0, 0] },
  );
  return V;
}
