// ---------- lidé: těla MakeHuman (CC0) připravená v postavy.py, klouby ohýbá shader ----------
// mt: 0 textura, 1 horní díl, 2 kalhoty, 3 pleť, 4 vlasy, 5 boty, 6 batoh, 7 košile pod vestou;
// 8 a 9 (lesklé) doplňky avatara s barvou uloženou v uv. Záporná pátá barva (iF.w) znamená obarvené boty.
const DAV = [0, 1, 2, 3, 5, 6, 7, 9], // typy v davu; 4 hráč, 8 fotbalista, 10 a 11 děti
  POSTAVY = DAV.length,
  postM = {},
  postD = {},
  postS = [],
  postDn = {}, // jemné postavy pro editor a vlastního hráče: typ -> {b, o, h, map, nm}
  postK = (typ, lod, o = 0) => (lod == 2 ? 1000 + 24 * o + typ : 24 * o + typ * 2 + lod); // místo v postS
let postH, postB;
function postavyNacti(b, obr) {
  postB = b;
  const n = new DataView(postB).getUint32(0, true);
  postH = JSON.parse(new TextDecoder().decode(new Uint8Array(postB, 4, n)));
  postS.o = 4 + n;
  for (const t in postH) ((postH[t].map = obr[t]), (postH[t].nm = obr[t + 'n']));
}
// průměrný jas textury bot, aby je šlo obarvit a kresba zůstala
const BOTY_J = [0.2, 0.005, 0.07, 0.28, 0.13, 0.145, 0.067, 0.005, 0.135, 0.21];
const TYPY = t => (t > 9 ? 10 + (t % 2) : t);
function postavaG(typ, lod) {
  const J = lod == 2 && postDn[typ],
    o = J ? J.h : postH[typ].l[lod],
    postB_ = J ? J.b : postB,
    k = J ? J.o : postS.o,
    g = new THREE.BufferGeometry(),
    a = (j, A, n, d, r) =>
      g.setAttribute(
        j,
        new THREE.BufferAttribute(r(new A(postB_.slice(k + o[n], k + o[n] + o.n * d * A.BYTES_PER_ELEMENT))), d, true),
      );
  const x = q => q;
  const p = new Int16Array(postB_.slice(k + o.p, k + o.p + o.n * 8)),
    P = new Float32Array(o.n * 3);
  for (let i = 0; i < o.n; i++) for (let j = 0; j < 3; j++) P[i * 3 + j] = p[i * 4 + j] / 16000;
  g.setAttribute('position', new THREE.BufferAttribute(P, 3));
  a('normal', Int8Array, 'no', 4, x);
  a('uv', Uint16Array, 'uv', 2, x);
  const w = new Uint8Array(postB_.slice(k + o.w, k + o.w + o.n * 8)),
    b = new THREE.InterleavedBuffer(w, 8);
  g.setAttribute('va', new THREE.InterleavedBufferAttribute(b, 4, 0, true));
  g.setAttribute('vb', new THREE.InterleavedBufferAttribute(b, 4, 4, true));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(postB_.slice(k + o.i, k + o.i + o.t * 6)), 1));
  return g;
}
// iA–iF: jedna póza z postoj.js; va: noha, bérec, chodidlo, hlava; vb: paže, předloktí, materiál, sukně
const OHYB = `attribute vec4 va,vb,iA,iB,iC,iD,iE,iF;uniform vec2 kk[6];uniform vec3 kz;
void tocZ(inout vec3 p,inout vec3 n,vec2 s,float a){float c=cos(a),q=sin(a);p.xy-=s;p.xy=vec2(c*p.x-q*p.y,q*p.x+c*p.y)+s;n.xy=vec2(c*n.x-q*n.y,q*n.x+c*n.y);}
void tocX(inout vec3 p,inout vec3 n,vec2 s,float a){float c=cos(a),q=sin(a);p.zy-=s;p.zy=vec2(c*p.z-q*p.y,q*p.z+c*p.y)+s;n.zy=vec2(c*n.z-q*n.y,q*n.z+c*n.y);}
void tocY(inout vec3 p,inout vec3 n,vec2 s,float a){float c=cos(a),q=sin(a);p.xz-=s;p.xz=vec2(c*p.x+q*p.z,c*p.z-q*p.x)+s;n.xz=vec2(c*n.x+q*n.z,c*n.z-q*n.x);}
void postoj(inout vec3 p,inout vec3 n){float hy=kk[2].y,y0=p.y,ry=mix(y0,kk[4].y,step(.01,vb.x)*smoothstep(0.,.5,vb.x)),tr=1.-va.x,vy=smoothstep(hy-.02,kk[4].y,ry)*tr;
 float sg=vb.w>.5?clamp((-p.z+clamp((iA.x-iA.y)*3.,-1.,1.)*clamp((p.x-kk[2].x)/.04,-1.,1.)*.075)/.05,-1.,1.):clamp(-p.z/.018,-1.,1.),k=.5+.5*sg;
 if(va.x>0.){tocZ(p,n,kk[0],va.z*mix(iB.y,iB.x,k));tocZ(p,n,kk[1],-va.y*mix(iA.w,iA.z,k));tocZ(p,n,kk[2],va.x*mix(iA.y,iA.x,k));vec2 h=vec2(-sg*kz.x,hy);tocX(p,n,h,va.x*mix(iB.w,iB.z,k));tocY(p,n,vec2(kk[2].x,h.x),va.x*sg*(.07+1.3*max(0.,-sg*mix(iB.w,iB.z,k))));}
 if(vb.x>0.){float z=-sg*kz.y;tocZ(p,n,kk[3],vb.y*mix(iC.w,iC.z,k));tocY(p,n,vec2(kk[3].x,-sg*kz.z),-sg*vb.x*(1.-smoothstep(kk[3].y+.03,kk[4].y,y0))*mix(iD.w,iD.z,k));tocZ(p,n,kk[4],vb.x*mix(iC.y,iC.x,k));tocX(p,n,vec2(z,kk[4].y),-sg*vb.x*mix(iD.y,iD.x,k));}
 if(va.w>0.){tocZ(p,n,kk[5],va.w*iE.w);tocY(p,n,vec2(kk[5].x,0.),va.w*iE.z);}
 tocY(p,n,vec2(0.),iE.x*mix(-.8*smoothstep(.1,hy,min(ry,hy)),1.,vy));
 tocX(p,n,vec2(0.,hy),iF.z*mix(1.,-.55,vy));
 tocZ(p,n,kk[2],iE.y*tr*smoothstep(hy-.08,hy+.25,ry));
 p.y+=iF.x;p.z+=iF.y;}`;
// hloubka kloubů do strany (kyčel, rameno, loket) se změří na síti
function klouby(typ) {
  const k = postH[typ].kl.slice(),
    g = (postS[typ * 2 + 1] ??= postavaG(typ, 1)),
    P = g.attributes.position,
    a = g.attributes.va,
    b = g.attributes.vb,
    st = f => {
      let s = 0,
        n = 0;
      for (let i = 0; i < P.count; i++) {
        const w = f(i);
        if (w > 0.35 && w < 0.65) ((s += Math.abs(P.getZ(i))), n++);
      }
      return n ? s / n : 0;
    };
  k.hz = st(i => (b.getW(i) > 0.5 ? 0 : a.getY(i))) || 0.09;
  for (let i = 0; i < b.count; i++) if (b.getW(i) > 0.5) k.su = 1;
  k.sz = st(i => b.getX(i)) || 0.17;
  k.ez = st(i => b.getY(i)) || 0.22;
  return k;
}
let postDet = 0; // 1 = jemná postava, pokud je načtená
function postavyIm(typ, n, lod = n > 1 ? 1 : 0) {
  typ = TYPY(typ);
  if (postDet && postDn[typ]) lod = 2;
  else if (mobil || kvL % 3 == 0) lod = 1;
  const kl = (postH[typ].k ??= klouby(typ)),
    kk = { value: [0, 1, 2, 3, 4, 5].map(i => new THREE.Vector2(kl[i * 2], kl[i * 2 + 1])) },
    kz = { value: new THREE.Vector3(kl.hz, kl.sz, kl.ez) };
  const M = (postM[lod == 2 ? 'd' + typ : typ] ??= (() => {
      const m = new THREE.MeshStandardMaterial({
        map: lod == 2 ? postDn[typ].map : postH[typ].map,
        roughness: 0.8,
        envMapIntensity: 0.85,
        alphaTest: 0.4,
        side: THREE.DoubleSide,
        normalMap: (lod == 2 ? postDn[typ].nm : postH[typ].nm) || null, // záhyby má jen hráč
      });
      m.onBeforeCompile = q => {
        q.uniforms.kk = kk;
        q.uniforms.kz = kz;
        // střed a poloměr duhovky v textuře
        q.uniforms.oc = {
          value: lod == 2 ? new THREE.Vector4(0.625, 0.875, 0.0547, 0.0547) : new THREE.Vector4(0.90625, 0.5625, 0.0137, 0.0273),
        };
        q.uniforms.bo = { value: BOTY_J[typ] || 0.33 };
        q.vertexShader = q.vertexShader
          .replace(
            '#include <common>',
            '#include <common>\nattribute vec4 cA;varying vec3 vT;varying float vM;varying vec2 vV;vec3 cB(float q){vec3 r=vec3(floor(q/65536.),floor(mod(q,65536.)/256.),mod(q,256.))/255.;return r*r;}' +
              OHYB,
          )
          .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvec3 pp=position;postoj(pp,objectNormal);')
          .replace(
            '#include <begin_vertex>',
            'vec3 transformed=pp;vV=vec2(position.y/kk[4].y,cA.x<-1.5&&vb.x<.3?1.:0.);float mt=floor(vb.z*255.+.5);vM=mt;vT=mt>10.5?(mt<11.5?cB(cA.w)*vec3(.88,.8,.75):mt<13.5?cB(cA.x<-1.5?-cA.x-2.:cA.x):iF.w<0.?vec3(.62):cB(iF.w)):mt<.5?vec3(1.):mt<1.5?(cA.x<-1.5?(vb.x<.3?cB(-cA.x-2.):vec3(.05,.075,.11)):cA.x<0.?mix(vec3(.62,.015,.03),vec3(.82),step(0.,position.z)):cB(cA.x)):mt<2.5?cB(cA.y):mt<3.5?cB(cA.w):mt<4.5?cB(cA.z):mt<5.5?(iF.w<0.?cB(-iF.w):vec3(1.)):mt<6.5?vec3(.045,.12,.115):mt<7.5?(iF.w<0.?vec3(.6):cB(iF.w)):cB(floor(uv.x*65535.+.5)*256.+floor(uv.y*65535.+.5)/256.);if(mt>7.5&&mt!=12.)vUv=vec2(0.);if(mt>10.5)vM=mt==12.&&cA.x>-1.5?20.+position.y:8.;if(mt>4.5&&mt<5.5&&iF.w<0.)vM=10.;if(mt>29.){vM=mt;vUv=uv;vT=mt<30.5?vec3(.1,.043,.016):mt<31.5?vec3(.024,.0095,.005):mt<32.5?vec3(.25,.145,.036):mt<33.5?vec3(.075,.195,.06):mt<34.5?vec3(.05,.19,.44):vec3(.2,.26,.31);}',
          );
        q.fragmentShader = q.fragmentShader
          .replace(
            '#include <common>',
            '#include <common>\nvarying vec3 vT;varying float vM;varying vec2 vV;uniform float bo;uniform vec4 oc;',
          )
          .replace(
            '#include <map_fragment>',
            `vec4 tx=texture2D(map,vUv);
if(vM>29.){float q=length((vUv-oc.xy)/oc.zw),l=dot(tx.rgb,vec3(.333));diffuseColor=vec4(q<1.&&q>.4&&l<.55?vT*mix(.3,1.,smoothstep(1.,.84,q))*(.8+3.*l):tx.rgb,1.);}
else if(vM>19.)diffuseColor=vec4(mix(vT,vec3(.8),smoothstep(-.12,.12,sin(vM*105.)-.25))*min(tx.r*2.9,2.2),1.);
else if(vM>7.5)diffuseColor=vec4(vM>9.5?vT*clamp(dot(tx.rgb,vec3(.333))/bo,.35,1.3):vT,1.);
else if(vM>.5&&vM<2.5||vM>6.5)diffuseColor=vec4(vT*min(tx.r*2.9,2.2),1.);
else if(vM>3.5&&vM<4.5)diffuseColor=vec4(vT*min(tx.r*3.6,3.),tx.a);
else if(vM>2.5&&vM<3.5)diffuseColor=vec4(tx.rgb*mix(vec3(1.),vT/vec3(.708,.397,.254),mix(.42,.92,smoothstep(.19,.06,vT.g)))*vec3(.88,.80,.75),1.);
else if(vM>5.5)diffuseColor=vec4(vT*tx.r*1.7,1.);
else diffuseColor=vec4(tx.rgb,1.);
if(vV.y>.5&&vM>.5&&vM<1.5&&(abs(vV.x-.79)<.018||abs(vV.x-.9)<.018))diffuseColor=vec4(.78,.8,.8,1.);`,
          )
          .replace(
            '#include <roughnessmap_fragment>',
            'float roughnessFactor=vM<.5||vM>29.||vM>8.5&&vM<9.5?.12:vM>2.5&&vM<3.5?.68:vM>3.5&&vM<4.5?.5:.86;',
          );
      };
      m.customProgramCacheKey = () => 'postava11';
      return m;
    })()),
    D_ = (postD[typ] ??= (() => {
      const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
      m.onBeforeCompile = q => {
        q.uniforms.kk = kk;
        q.uniforms.kz = kz;
        q.vertexShader = q.vertexShader
          .replace('#include <common>', '#include <common>\n' + OHYB)
          .replace('#include <begin_vertex>', 'vec3 transformed=position,nn=vec3(0.,1.,0.);postoj(transformed,nn);');
      };
      m.customProgramCacheKey = () => 'postavaD7';
      return m;
    })());
  const z = (postS[postK(typ, lod)] ??= postavaG(typ, lod)),
    g = new THREE.BufferGeometry();
  for (const k in z.attributes) g.setAttribute(k, z.attributes[k]);
  g.setIndex(z.index);
  const m = new THREE.InstancedMesh(g, M, n);
  m.poz = new THREE.InstancedInterleavedBuffer(new Float32Array(n * POZ), POZ);
  m.poz.setUsage(THREE.DynamicDrawUsage);
  ['iA', 'iB', 'iC', 'iD', 'iE', 'iF'].forEach((k, i) =>
    g.setAttribute(k, new THREE.InterleavedBufferAttribute(m.poz, 4, i * 4)),
  );
  // čtyři barvy po jednom čísle, pátá jede s pózou
  m.cA = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
  g.setAttribute('cA', m.cA);
  m.kl = kl;
  m.kk = kk;
  m.kz = kz;
  m.lod = lod;
  m.poS = [];
  m.customDepthMaterial = D_;
  m.castShadow = m.receiveShadow = true;
  m.frustumCulled = n == 1;
  if (n == 1) g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 1.6);
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  m.oblec = (i, ...b) =>
    [b[0], b[1], b[2], b[3], b[4] || '#8c3a34'].forEach((h, k) => {
      const vesta = h.startsWith('vesta'), // reflexní vesta: 'vesta#e07a1c'
        c = barva(h == 'sešívaný' ? '#ffffff' : vesta ? h.slice(5) : h),
        q = x => Math.round(Math.sqrt(Math.min(1, Math.max(0, x))) * 255),
        v = q(c.r) * 65536 + q(c.g) * 256 + q(c.b);
      // sešívaný dres: půlka červená, půlka bílá
      if (k < 4) m.cA.array[i * 4 + k] = h == 'sešívaný' ? -1 : vesta ? -2 - v : v;
      else m.poz.array[i * POZ + 23] = v;
      m.cA.needsUpdate = m.poz.needsUpdate = true;
    });
  return m;
}
let postavC = 0;
// samostatná postava (hráč, čekající)
function postava(typ, ...b) {
  const G_ = new THREE.Group(),
    m = postavyIm(typ, 1);
  G_.typ = typ;
  m.setMatrixAt(0, new THREE.Matrix4());
  m.oblec(0, ...b);
  G_.add(m);
  G_.s = ((postavC += 1) * 2.7) % 19;
  G_.m = m.kl[5] / 0.95;
  G_.hyb = (f, a, r, d = 0, ge, N) => pozaDej(m, 0, f, a, r, d, G_.s, ge, N);
  G_.hyb(0, 0, 0);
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
  vlakPlan();
  posunInit();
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
  pr(s3, 1, 7, 13, 4, ['bus', '#cf3029', 11]);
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
        o: 0.2 + (i % 3) * 0.12,
      });
  };
  L('kraj2', 9, 'chod2');
  L('kraj3', 5, 'st3');
  L('nabr', 2, 'nabr');
  L('nabr', 0, 'nabr');
  L(null, 4, 'nabr');
  L('east9', 3, 'east9');
  L(null, 14, 'naves', 0.7);
  // kdo nemá v Dnes svou trasu, žije v obci podle hodin (obyvatele.js)
  for (const p of lide) p.volny = p.n == 'naves' ? 1 : 0;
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
  poT = ted;
  if (dum) return;
  vlakT += dt;
  if (vlakT > VLR.T) vlakT = -10;
  const vs = vlakKde(vlakT),
    zavreno = vlakT > VLR.z0 && vlakT < VLR.z1;
  posunKrok(dt);
  if (zavreno && !vlakZ && hra) zv('vlak');
  vlakZ = zavreno;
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
  provozKrok(dt, ted, zavreno || posunZ);
  lideKrok(dt, ted);
}
