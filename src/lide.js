// ---------- lidé: těla MakeHuman (CC0) připravená v postavy.py, klouby ohýbá shader ----------
// mt: 0 textura, 1 horní díl, 2 kalhoty, 3 pleť, 4 vlasy, 5 boty, 6 batoh, 7 košile pod vestou
const DAV = [0, 1, 2, 3, 5, 6, 7, 9], // typy v davu; 4 hráč, 8 fotbalista, 10 a 11 děti
  POSTAVY = DAV.length,
  postM = {},
  postD = {},
  postS = [];
let postH, postB;
async function postavyNacti(b, obr) {
  postB = await b.arrayBuffer();
  const n = new DataView(postB).getUint32(0, true);
  postH = JSON.parse(new TextDecoder().decode(new Uint8Array(postB, 4, n)));
  postS.o = 4 + n;
  for (const t in postH) ((postH[t].map = obr[t]), (postH[t].nm = obr[t + 'n']));
}
const TYPY = t => (t > 9 ? 10 + (t % 2) : t);
function postavaG(typ, lod) {
  const o = postH[typ].l[lod],
    k = postS.o,
    g = new THREE.BufferGeometry(),
    a = (j, A, n, d, r) =>
      g.setAttribute(
        j,
        new THREE.BufferAttribute(r(new A(postB.slice(k + o[n], k + o[n] + o.n * d * A.BYTES_PER_ELEMENT))), d, true),
      );
  const x = q => q;
  const p = new Int16Array(postB.slice(k + o.p, k + o.p + o.n * 8)),
    P = new Float32Array(o.n * 3);
  for (let i = 0; i < o.n; i++) for (let j = 0; j < 3; j++) P[i * 3 + j] = p[i * 4 + j] / 16000;
  g.setAttribute('position', new THREE.BufferAttribute(P, 3));
  a('normal', Int8Array, 'no', 4, x);
  a('uv', Uint16Array, 'uv', 2, x);
  const w = new Uint8Array(postB.slice(k + o.w, k + o.w + o.n * 8)),
    b = new THREE.InterleavedBuffer(w, 8);
  g.setAttribute('va', new THREE.InterleavedBufferAttribute(b, 4, 0, true));
  g.setAttribute('vb', new THREE.InterleavedBufferAttribute(b, 4, 4, true));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(postB.slice(k + o.i, k + o.i + o.t * 6)), 1));
  return g;
}
// iA: fáze kroku, stav (0 stojí, 1 jde, 2 ruce nahoru, 3+ mává, záporné sedí), běh, dech
const OHYB = `attribute vec4 va,vb,iA;uniform vec2 kk[6];
void tocZ(inout vec3 p,inout vec3 n,vec2 s,float a){float c=cos(a),q=sin(a);p.xy-=s;p.xy=vec2(c*p.x-q*p.y,q*p.x+c*p.y)+s;n.xy=vec2(c*n.x-q*n.y,q*n.x+c*n.y);}
void tocX(inout vec3 p,inout vec3 n,vec2 s,float a){float c=cos(a),q=sin(a);p.zy-=s;p.zy=vec2(c*p.z-q*p.y,q*p.z+c*p.y)+s;n.zy=vec2(c*n.z-q*n.y,q*n.z+c*n.y);}
void tocY(inout vec3 p,inout vec3 n,float a){float c=cos(a),q=sin(a);p.xz=vec2(c*p.x+q*p.z,c*p.z-q*p.x);n.xz=vec2(c*n.x+q*n.z,c*n.z-q*n.x);}
void postoj(inout vec3 p,inout vec3 n){float f=iA.x,mv=step(2.5,iA.y),up=step(1.5,iA.y)*(1.-mv),am=mv>.5?iA.y-3.:max(iA.y,0.)*(1.-up),se=max(-iA.y,0.),be=iA.z,kr=am*(.44+.34*be),sg=vb.w>.5?clamp((-p.z+sign(sin(f))*clamp((p.x-kk[2].x)/.04,-1.,1.)*.075)/.05,-1.,1.):p.z<0.?1.:-1.,st=1.-min(1.,am+se);
 float K=se*1.35+am*(.09+(.70+.75*be)*max(0.,cos(f)*sg)),H=kr*sin(f)*sg+am*(.05+.12*be)+se*1.5;
 tocZ(p,n,kk[0],va.z*clamp((K-H)*.7,-.6,.8));tocZ(p,n,kk[1],-va.y*K);tocZ(p,n,kk[2],va.x*H);
 if(vb.x>0.){tocZ(p,n,kk[3],vb.y*(.03+.22*am+1.2*be+se*.85+up*.2+(sg>0.?mv*.5:0.)));tocZ(p,n,kk[4],vb.x*(-am*(.40+.3*be)*sin(f)*sg+.015*iA.w+se*.5+up*2.45+(sg>0.?mv*(2.5+am*.4*sin(f)):0.)));if(mv>.5&&sg>0.)tocX(p,n,vec2(-.17,kk[4].y),vb.x*(.12+.14*sin(f*2.2+iA.w*3.)));}
 float tr=1.-va.x,vy=smoothstep(kk[2].y,kk[4].y,p.y)*tr;tocY(p,n,-am*(.10+.05*be)*sin(f)*vy+va.w*(am*.09*sin(f)+st*.28*sin(iA.w*.9+f)));
 tocZ(p,n,kk[2],tr*(-.035*am-.13*be));tocZ(p,n,kk[5],va.w*(.03*am+.1*be+st*.03*iA.w));p.z+=st*.012*sin(iA.w*.7+f)*smoothstep(0.,kk[2].y,p.y);p.y+=.004*iA.w*vy;
 p.y-=kk[2].y*.9*(1.-cos(kr*sin(f)))-.03*be*abs(cos(f));}`;
function postavyIm(typ, n, lod = n > 1 ? 1 : 0) {
  typ = TYPY(typ);
  if (mobil || kvL % 3 == 0) lod = 1;
  const kk = { value: [0, 1, 2, 3, 4, 5].map(i => new THREE.Vector2(postH[typ].kl[i * 2], postH[typ].kl[i * 2 + 1])) };
  const M = (postM[typ] ??= (() => {
      const m = new THREE.MeshStandardMaterial({
        map: postH[typ].map,
        roughness: 0.8,
        envMapIntensity: 0.85,
        alphaTest: 0.4,
        side: THREE.DoubleSide,
        normalMap: postH[typ].nm || null, // záhyby má jen hráč
      });
      m.onBeforeCompile = q => {
        q.uniforms.kk = kk;
        q.vertexShader = q.vertexShader
          .replace(
            '#include <common>',
            '#include <common>\nattribute vec3 c1,c2,c3,c4,c5;varying vec3 vT;varying float vM;' + OHYB,
          )
          .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvec3 pp=position;postoj(pp,objectNormal);')
          .replace(
            '#include <begin_vertex>',
            'vec3 transformed=pp;float mt=floor(vb.z*255.+.5);vM=mt;vT=mt<.5?vec3(1.):mt<1.5?c1:mt<2.5?c2:mt<3.5?c4:mt<4.5?c3:mt<5.5?vec3(1.):mt<6.5?vec3(.045,.12,.115):c5;',
          );
        q.fragmentShader = q.fragmentShader
          .replace('#include <common>', '#include <common>\nvarying vec3 vT;varying float vM;')
          .replace(
            '#include <map_fragment>',
            `vec4 tx=texture2D(map,vUv);
if(vM>.5&&vM<2.5||vM>6.5)diffuseColor=vec4(vT*min(tx.r*2.9,2.2),1.);
else if(vM>3.5&&vM<4.5)diffuseColor=vec4(vT*min(tx.r*3.6,3.),tx.a);
else if(vM>2.5&&vM<3.5)diffuseColor=vec4(tx.rgb*mix(vec3(1.),vT/vec3(.708,.397,.254),.42)*vec3(.88,.80,.75),1.);
else if(vM>5.5)diffuseColor=vec4(vT*tx.r*1.7,1.);
else diffuseColor=vec4(tx.rgb,1.);`,
          )
          .replace(
            '#include <roughnessmap_fragment>',
            'float roughnessFactor=vM<.5?.12:vM>2.5&&vM<3.5?.68:vM>3.5&&vM<4.5?.5:.86;',
          );
      };
      m.customProgramCacheKey = () => 'postava6';
      return m;
    })()),
    D_ = (postD[typ] ??= (() => {
      const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
      m.onBeforeCompile = q => {
        q.uniforms.kk = kk;
        q.vertexShader = q.vertexShader
          .replace('#include <common>', '#include <common>\n' + OHYB)
          .replace('#include <begin_vertex>', 'vec3 transformed=position,nn=vec3(0.,1.,0.);postoj(transformed,nn);');
      };
      m.customProgramCacheKey = () => 'postavaD6';
      return m;
    })());
  const z = (postS[typ * 2 + lod] ??= postavaG(typ, lod)),
    g = new THREE.BufferGeometry();
  for (const k in z.attributes) g.setAttribute(k, z.attributes[k]);
  g.setIndex(z.index);
  const a = (k, d) => {
    const q = new THREE.InstancedBufferAttribute(new Float32Array(n * d), d);
    g.setAttribute(k, q);
    return q;
  };
  const m = new THREE.InstancedMesh(g, M, n);
  m.iA = a('iA', 4);
  m.iA.setUsage(THREE.DynamicDrawUsage);
  m.c = ['c1', 'c2', 'c3', 'c4', 'c5'].map(k => a(k, 3));
  m.customDepthMaterial = D_;
  m.castShadow = m.receiveShadow = true;
  m.frustumCulled = n == 1;
  if (n == 1) g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 1.6);
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  m.oblec = (i, ...b) =>
    [b[0], b[1], b[2], b[3], b[4] || '#8c3a34'].forEach((h, k) => {
      const c = barva(h);
      m.c[k].setXYZ(i, c.r, c.g, c.b);
      m.c[k].needsUpdate = true;
    });
  return m;
}
// samostatná postava (hráč, čekající)
function postava(typ, ...b) {
  const G_ = new THREE.Group(),
    m = postavyIm(typ, 1);
  m.setMatrixAt(0, new THREE.Matrix4());
  m.oblec(0, ...b);
  G_.add(m);
  G_.hyb = (f, a, r, d = 0) => {
    m.iA.setXYZW(0, f, a, r, d);
    m.iA.needsUpdate = true;
  };
  return G_;
}
const SAT = ['#a8483a', '#2f5f96', '#c79a3a', '#55703f', '#6b4a78', '#d8d3c6', '#2f3c44', '#3f7a78', '#8c2f4a'],
  KALH = ['#2b3a55', '#4a4238', '#22262c', '#6d6a60', '#37506e'],
  VLAS = ['#3b2a1f', '#1d1815', '#8a5a33', '#c49a5c', '#7d7870'],
  PLET = ['#dba98a', '#c98f6e', '#e6bc9f', '#b97f5e'];
let davy;
function davInit() {
  davy = [];
  for (let t = 0; t < POSTAVY; t++) {
    const n = Math.ceil((lide.length - t) / POSTAVY);
    if (n < 1) continue;
    const m = postavyIm(DAV[t], n);
    for (let k = 0; k < n; k++) {
      const i = k * POSTAVY + t;
      m.oblec(
        k,
        SAT[(i * 5 + 2) % 9],
        KALH[(i * 3 + 1) % 5],
        VLAS[(i * 7 + t) % 5],
        PLET[(i * 3) % 4],
        i % 3 == 1 ? ['#a8322c', '#3a5a8a', '#c8b06a'][(i % 7) % 3] : null,
      );
    }
    davy[t] = m;
    scene.add(m);
  }
}
function provozInit() {
  for (const k in D.cesty) cesty[k] = trasa(D.cesty[k]);
  const s3 = cesty.s3;
  let m = 1e9;
  for (let i = 0; i < cesty.rail.L; i += 4) {
    const b = bod(cesty.rail, i),
      s = blizkoR(s3, b);
    if (s[1] < m) {
      m = s[1];
      PREJ = s[0];
      PREJV = i;
    }
  }
  const C = ['#b8322a', '#e9ebea', '#2f5f8f', '#7d868a', '#23292c', '#d98a2b', '#4d7a4a'];
  // zvl: poslední vůz řady je zvláštní [druh, barva, délka]
  const pr = (t, dir, n, v, ka, zvl) => {
    for (let i = 0; i < n; i++) {
      const k = ka && i % ka == 0,
        jine = i == n - 1 && zvl,
        q = vuz(
          jine ? zvl[1] : k ? ['#2f5f8f', '#a8322c'][i % 2] : C[(i * 3 + dir + 2) % 7],
          jine ? zvl[0] : k ? 'kamion' : 'auto',
        );
      q.userData = { t, dir, s: ((i + 0.4) * t.L) / n, v: 0, v0: v * (0.9 + (i % 3) * 0.08), l: jine ? zvl[2] : k ? 12 : 4.5 };
      scene.add(q);
      auta.push(q);
    }
  };
  pr(s3, 1, 7, 13, 4, ['bus', '#2f6db3', 11]);
  pr(s3, -1, 8, 13, 5);
  pr(cesty.s1, 1, 9, 20, 3);
  pr(cesty.s1, -1, 8, 20, 4);
  pr(cesty.vych, 1, 1, 8, 0);
  pr(cesty.vych, -1, 1, 8, 0, ['traktor', '#b8322a', 4.6]);
  vlak = ['celni', 'vagon', 'celni'].map(d => vuz('#2f6db3', d)); // poslední vůz jede kabinou dozadu
  vlak.forEach(v => scene.add(v));
  const L = (d, n, t, v = 1.3) => {
    for (let i = 0; i < n; i++)
      lide.push({
        d,
        n: t,
        s: Math.random() * 300,
        v: v * (0.85 + Math.random() * 0.3),
        k: i % 2 ? 1 : -1,
        o: (Math.random() - 0.5) * 0.9,
      });
  };
  L('kraj2', 9, 'chod2');
  L('kraj3', 5, 'st3');
  L('nabr', 2, 'nabr');
  L('nabr', 0, 'nabr');
  L(null, 4, 'nabr');
  L('east9', 3, 'east9');
  L(null, 14, 'naves', 0.7);
  const N = D.naves;
  lide.forEach((p, i) => {
    if (p.n == 'naves') {
      p.b = N;
      p.a = N[(i * 5) % N.length];
      p.c = N[(i * 11 + 3) % N.length];
      p.f = Math.random();
    }
  });
  lide.forEach((p, i) => {
    p.h = 0.95 + ((i * 7) % 5) * 0.025;
  });
  davInit();
  krouzky = new THREE.InstancedMesh(
    new THREE.RingGeometry(0.8, 1.15, 24).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: barva('#e0127f'), side: 2 }),
    lide.length,
  );
  for (const q of [krouzky]) {
    q.frustumCulled = false;
    q.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(q);
  }
}
function blizkoR(t, b) {
  let m = 1e9,
    s = 0;
  for (let i = 0; i < t.L; i += 4) {
    const q = bod(t, i),
      d = (q.x - b.x) ** 2 + (q.z - b.z) ** 2;
    if (d < m) {
      m = d;
      s = i;
    }
  }
  return [s, m];
}
const O3 = new THREE.Object3D();
function krok(dt, ted) {
  vlakT += dt;
  if (vlakT > 75) vlakT = -10;
  const vs = vlakT * 17,
    zavreno = vs > PREJV - 190 && vs < PREJV + 90,
    nav =
      (() => {
        if (zavreno && !vlakZ && hra) zv('vlak');
        vlakZ = zavreno;
      })() ?? (blizko.n ??= blizko(cesty.s3, ...D.mista[1]));
  vlak.forEach((v, i) => {
    const s = vs - i * 24.5,
      b = bod(cesty.rail, s);
    v.visible = provoz && s > 13 && s < cesty.rail.L - 13;
    v.position.set(b.x, b.y + 0.2, b.z);
    v.rotation.y = b.r + (i == 2 ? Math.PI : 0);
    const d = v.position.distanceTo(cam.position),
      g = d < 22 && kvL ? v.lodH.g : v.lodH.gd[d < 70 ? 0 : 1];
    if (v.geometry !== g) v.geometry = g;
  });
  for (const q of auta) {
    const u = q.userData,
      t = u.t;
    q.visible = provoz;
    let v = u.v0,
      g = 1e9;
    if (t === cesty.s3) {
      if (navrh && Math.abs(u.s - nav) < 55) v = Math.min(v, 7);
      if (zavreno) {
        const d = (PREJ - 7 * u.dir - u.s) * u.dir - u.l / 2;
        if (d > -1) g = Math.min(g, d);
      }
    }
    if (vystr.length && q === auta[0])
      for (const [l, s] of vystr) l.material.color.setHex(zavreno && (ted * 1.6) % 1 < 0.5 == s > 0 ? 0xff2a1a : 0x3a0c0a);
    for (const w of auta)
      if (w !== q && w.userData.t === t && w.userData.dir === u.dir) {
        const d = (((w.userData.s - u.s) * u.dir + t.L) % t.L) - (w.userData.l + u.l) / 2;
        if (d < g && d > -3) g = d;
      }
    if (hra) g = Math.min(g, hraPred(q, dt));
    v = Math.min(v, Math.max(0, (g - 1.8) * 0.9));
    u.v += Math.max(-7 * dt, Math.min(2.2 * dt, v - u.v));
    u.s += u.v * u.dir * dt;
    if (u.s > t.L) u.s -= t.L;
    if (u.s < 0) u.s += t.L;
    const b = bod(t, u.s),
      ob_ = (u.ob = (u.ob || 0) + ((u.obj > 0 ? 1 : 0) - (u.ob || 0)) * Math.min(1, dt * 1.6)),
      o = (t === cesty.s1 ? 1.9 : 1.55) * u.dir * (1 - 2 * ob_);
    q.position.set(b.x + Math.sin(b.r) * o, b.y + 0.05, b.z + Math.cos(b.r) * o);
    q.rotation.y = b.r + (u.dir < 0 ? Math.PI : 0);
  }
  let kn = 0;
  lide.forEach((p, i) => {
    let x,
      y,
      z,
      ok = provoz,
      kr = false,
      sm = 0,
      jde = 1;
    if (p.n == 'naves') {
      ok = ok && navrh;
      p.f += (dt * p.v) / Math.max(2, Math.hypot(p.c[0] - p.a[0], p.c[1] - p.a[1]));
      if (p.f > 1 + (i % 4) * 0.8) {
        p.a = p.c;
        p.c = p.b[(Math.random() * p.b.length) | 0];
        p.f = 0;
      }
      const f = Math.min(1, p.f);
      jde = p.f < 1 ? 1 : 0;
      sm = Math.atan2(-(p.c[1] - p.a[1]), p.c[0] - p.a[0]);
      x = p.a[0] + (p.c[0] - p.a[0]) * f;
      z = p.a[1] + (p.c[1] - p.a[1]) * f;
      y = vyska(x, z) + 0.14;
    } else {
      const n = navrh ? p.n : p.d;
      if (!n) ok = false;
      const t = cesty[n || p.n];
      p.s += p.v * p.k * dt;
      if (p.s > t.L) {
        p.s = t.L;
        p.k = -1;
      }
      if (p.s < 0) {
        p.s = 0;
        p.k = 1;
      }
      const b = bod(t, p.s);
      sm = b.r + (p.k < 0 ? Math.PI : 0);
      x = b.x + Math.sin(b.r) * p.o;
      z = b.z + Math.cos(b.r) * p.o;
      y = b.y + (navrh ? 0.14 : 0);
      kr = ok && /^kraj/.test(n);
    }
    if (hra) [x, z] = hraUhyb(p, x, z, dt);
    const m = davy[i % POSTAVY],
      k = (i / POSTAVY) | 0;
    p.am = (p.am ?? jde) + (jde - (p.am ?? jde)) * Math.min(1, dt * 6);
    O3.rotation.set(0, sm, 0, 'YXZ');
    O3.scale.setScalar(ok ? p.h : 0);
    O3.position.set(x, y, z);
    O3.updateMatrix();
    m.setMatrixAt(k, O3.matrix);
    m.iA.setXYZW(k, ted * p.v * 4 + i, p.mav ? 3 + p.am : p.am, 0, Math.sin(ted * 1.7 + i));
    O3.rotation.set(0, 0, 0);
    O3.scale.setScalar(kr ? 1 : 0);
    O3.position.set(x, y + 0.2, z);
    O3.updateMatrix();
    krouzky.setMatrixAt(i, O3.matrix);
  });
  for (const q of davy) {
    q.instanceMatrix.needsUpdate = q.iA.needsUpdate = true;
  }
  krouzky.instanceMatrix.needsUpdate = true;
}
