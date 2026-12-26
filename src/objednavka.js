// ---------- objednávka jako krátký záběr: příprava před podáním, detail kamery, jídlo na pult a obrázky v nabídce ----------
// Příprava běží v záporném čase podání (h.pod.t od -pri do 0), pak pokračuje podejKrok jako vždycky. E, klepnutí na výzvu nebo chůze ji přeskočí.
const jeTah = () =>
  kl.KeyW ||
  kl.KeyS ||
  kl.KeyA ||
  kl.KeyD ||
  kl.ArrowUp ||
  kl.ArrowDown ||
  kl.ArrowLeft ||
  kl.ArrowRight ||
  Math.hypot(kou.x, kou.y) > 0.5;
function objSkok() {
  const p = hra.pod;
  if (p && p.t < 0) p.t = 0;
}
const objPriprava = () => !!hra?.pod && hra.pod.t < 0;

// ---- kamera: záběry [od kdy, () => ({ p: kde stojí, c: kam se dívá, f: úhel })], mezi nimi se plynule přejíždí
const ZABP = new THREE.Vector3(),
  ZABQ = new THREE.Quaternion(),
  ZABK = new THREE.Object3D(),
  ZABS = new THREE.Vector3(),
  ZABV = new THREE.Vector3();
function objZaber(sh, konec) {
  // první napití nebo líznutí vyjde do záběru zblízka
  if (dum) pan.s = (10 - ((poT + 2.4 + (hra.pod?.pri || 0)) % 10)) / 1.7;
  hra.zab = klid ? null : { sh, konec, t: sh[0][0], w: 0, f0: cam.fov, P: null };
}
// odchod nebo přenesení jinam: záběr, příprava i věc v ruce končí hned
function objKonec() {
  drzPryc();
  if (hra.pod) podKonec();
  hra.zab = null;
}
function zabPred() {
  const z = hra.zab;
  if (z) cam.fov = z.f0;
}
function zabKrok(dt) {
  const h = hra,
    z = h.zab;
  if (!z) return;
  z.f0 = cam.fov;
  z.t = h.pod ? Math.max(z.t, h.pod.t) : z.t + dt;
  // kdo se hne, sedne si nebo otevře okno, má hned svoji kameru zpátky
  if (z.t > z.konec || (!h.pod && (jeTah() || h.ct < 0.1)) || h.nab || h.au || h.akt || h.sed || h.let) z.ven = 1;
  z.w = clamp(z.w + (z.ven ? -dt / 0.55 : dt / 0.75), 0, 1);
  if (z.ven && !z.w) {
    h.zab = null;
    cam.updateProjectionMatrix();
    return;
  }
  let s = z.sh[0];
  for (const q of z.sh) if (z.t >= q[0]) s = q;
  const c = s[1]();
  // na druhou stranu se stříhá, přejezd by projel postavou
  if (z.P && s !== z.s && ZABP.subVectors(z.C, z.P).angleTo(ZABS.set(...c.c).sub(ZABV.set(...c.p))) > 1.1) z.P = null;
  z.s = s;
  if (!z.P) Object.assign(z, { P: new THREE.Vector3(...c.p), C: new THREE.Vector3(...c.c), F: c.f });
  const e = 1 - Math.exp(-dt * 4.2);
  z.P.lerp(ZABP.set(...c.p), e);
  z.C.lerp(ZABP.set(...c.c), e);
  z.F += (c.f - z.F) * e;
  // na výšku je obraz úzký, úhel se rozšíří, ať je vidět totéž
  const f = cam.aspect < 1 ? Math.min(75, z.F / Math.max(0.6, cam.aspect * 1.15)) : z.F;
  ZABK.position.copy(z.P);
  ZABK.up.set(0, 1, 0);
  // Object3D se dívá osou +z, kamera -z
  ZABK.lookAt(ZABP.copy(z.P).multiplyScalar(2).sub(z.C));
  ZABQ.copy(ZABK.quaternion);
  if (z.w < 1 && cam.quaternion.angleTo(ZABQ) > 1.1) z.w = z.ven ? 0 : 1;
  const w = hla(z.w);
  cam.position.lerp(z.P, w);
  cam.quaternion.slerp(ZABQ, w);
  cam.fov += (f - cam.fov) * w;
  cam.updateProjectionMatrix();
}

// ---- výčep na Radnici: prázdná sklenice, pivo a pěna rostou, z kohoutu teče proud
const CEP = [4.1, 1.135, 2.0];
let cepG = null;
function cepPostav(kde) {
  if (cepG) return (kde.add(cepG), cepG);
  const M = (b, o = 1) => new THREE.MeshStandardMaterial({ color: barva(b), roughness: 0.25, transparent: o < 1, opacity: o }),
    c = (r0, r1, m) => new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, 1, 24).translate(0, 0.5, 0), m),
    g = (cepG = new THREE.Group()),
    sklo = new THREE.Mesh(
      vecTocena(
        [
          [0, 0.002],
          [0.039, 0.002],
          [0.042, 0.146],
        ],
        24,
      ),
      M('#dfe9ea', 0.32),
    );
  sklo.material.side = 2;
  sklo.renderOrder = 2;
  const ucho = new THREE.Mesh(
    new THREE.TorusGeometry(0.032, 0.006, 6, 16, 3.4).rotateZ(-1.7).translate(0.042, 0.075, 0),
    M('#dfe9ea', 0.6),
  );
  Object.assign(g, {
    pivo: c(0.036, 0.0395, M('#d98e1c')),
    pena: c(0.0395, 0.0405, M('#fbf6e8')),
    proud: c(0.0035, 0.006, M('#e2a032', 0.9)),
  });
  g.add(sklo, ucho, g.pivo, g.pena, g.proud);
  g.position.set(...CEP);
  kde.add(g);
  return g;
}
// u 0..1 jak je natočeno
function cepNatoc(g, u, tece, kof) {
  const v = 0.006 + 0.108 * u,
    p = 0.004 + 0.032 * hla(u * 1.25);
  g.visible = true;
  g.pivo.material.color.copy(barva(kof ? '#3a1c10' : '#d98e1c'));
  g.pena.material.color.copy(barva(kof ? '#e3cda6' : '#fbf6e8'));
  g.proud.material.color.copy(g.pivo.material.color);
  g.pivo.position.y = 0.008;
  g.pivo.scale.y = v;
  g.pena.position.y = 0.008 + v;
  g.pena.scale.y = p;
  g.proud.visible = tece;
  g.proud.position.y = 0.008 + v + p - 0.004;
  g.proud.scale.y = Math.max(0.01, 1.46 - CEP[1] - g.proud.position.y);
}
const cepUklid = () => cepG && (cepG.visible = false);

// společné záběry na Radnici; x je místo hráče u pultu
function rdZabery(x, cep, na) {
  const d = dum,
    s = x > 4.35 ? -1 : 1,
    m = pan.scale.y || 1,
    W = (a, b, c) => [d.ox + a, d.y + b, d.oz + c],
    podani = [cep ? -1.0 : -0.55, () => ({ p: W(x + s * 1.35, 1.62, 2.5), c: W(x, 1.28, 2.0), f: 46 })],
    L = cep
      ? [
          [-9, () => ({ p: W(CEP[0] - 0.75, 1.58, 3.0), c: W(CEP[0] + 0.12, 1.36, 1.8), f: 46 })],
          [-3.1, () => ({ p: W(CEP[0] - 0.5, 1.45, 2.72), c: W(CEP[0] + 0.06, 1.35, 1.9), f: 42 })],
          podani,
        ]
      : [[-9, () => ({ p: W(x + s * 1.2, 1.7, 2.9), c: W(d.hx, 1.35, 1.2), f: 48 })], podani];
  L.push(
    na
      ? [1.9, () => ({ p: W(x + s * 0.55, 1.75, 2.75), c: W(x, 1.13, 2.12), f: 38 })]
      : [2.3, () => ({ p: W(x + s * 0.5, 1.62 * m, 1.75), c: W(x + s * 0.05, 1.48 * m, 2.72), f: 40 })],
  );
  return L;
}
// hostinská dojde, kam má; h.pod.hx čte rdKrok
function rdTocit(p, kof) {
  const g = cepPostav(p.kdo.parent);
  cepUklid();
  return Object.assign(p, {
    pri: 4.5,
    nes: -1.15,
    hx: () => (hra.pod.t < -1.15 ? CEP[0] + 0.24 : null),
    uklid: cepUklid,
    deje(t) {
      const u = clamp((t + 3.2) / 1.7, 0, 1),
        toci = t > -3.3 && t < -1.25;
      if (t > -3.45 && t < -1.15) cepNatoc(g, u, t > -3.2 && t < -1.5, kof);
      else g.visible = false;
      if (!p.zvuk && t > -3.2) {
        p.zvuk = 1;
        zv('pivo');
      }
      objGesto(p.kdo, toci ? 'cepuje' : t >= -1.15 ? 'nese' : '');
    },
  });
}
// otočí se dozadu pro věc na polici a vrátí se s ní
function rdPolice(p, kam, pri = 3) {
  return Object.assign(p, {
    pri,
    nes: -pri * 0.4,
    hx: () => (hra.pod.t < -pri * 0.4 ? kam : null),
    zady: () => hra.pod.t > -pri * 0.75 && hra.pod.t < -pri * 0.42,
    deje(t) {
      if (!p.zvuk && t > -pri * 0.5) {
        p.zvuk = 1;
        zv('cink', 5);
      }
      objGesto(p.kdo, t > -pri * 0.7 && t < -pri * 0.42 ? 'cepuje' : t >= p.nes ? 'nese' : '');
    },
  });
}
function objGesto(o, k) {
  if ((o.ge?.k || '') === k) return;
  o.ge = k ? { k, T: 1e9, t: 0 } : null;
}

// ---- věc, kterou hráč drží nebo má na pultu ještě chvíli po podání: panák a guláš
function drzVec(druh) {
  const L = (pan.drz ??= {});
  if (!L[druh]) pan.add((L[druh] = vec(druh)));
  return L[druh];
}
let para = null;
function paraKrok(o, dt, u) {
  if (!para) {
    const t = platno(64, 64, (c, w) => {
        const g = c.createRadialGradient(w / 2, w / 2, 2, w / 2, w / 2, w / 2);
        g.addColorStop(0, 'rgba(255,255,255,.5)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = g;
        c.fillRect(0, 0, w, w);
      }),
      m = () => new THREE.SpriteMaterial({ map: t, depthWrite: false, opacity: 0 });
    para = Array.from({ length: 4 }, () => new THREE.Sprite(m()));
  }
  para.forEach((s, i) => {
    if (s.parent !== o) o.add(s);
    const f = (poT * 0.45 + i / 4) % 1;
    s.position.set(Math.sin(poT + i * 2) * 0.02 + (i - 1.5) * 0.025, 0.05 + f * 0.22, 0);
    s.scale.setScalar(0.07 + f * 0.1);
    s.material.opacity = u * 0.55 * Math.sin(f * Math.PI);
  });
}
// po podání: q věc, T jak dlouho zůstane, k gesto hráče
function drzet(druh, T, k, na) {
  hra.drz = { q: drzVec(druh), druh, t: 0, T, na, x: hra.px, z: hra.pz };
  if (k) hra.ge = { k, T, t: 0 };
}
function drzPryc() {
  const d = hra?.drz;
  if (!d) return;
  d.q.visible = false;
  if (hra.ge && (hra.ge.k == 'ji' || hra.ge.k == 'pije')) hra.ge = null;
  hra.drz = null;
}
function drzKrok(dt) {
  const h = hra,
    d = h.drz;
  if (!d) return;
  d.t += dt;
  if (d.t > d.T || !dum || h.sed || h.pod || k2(h.px, h.pz, d.x, d.z) > (d.na ? 1.2 : 9)) return drzPryc();
  d.q.visible = true;
  if (d.na) {
    naPult(d.q, d.na);
    paraKrok(d.q, dt, hla((d.T - d.t) / 2));
  } else doRuky(pan, d.q, d.druh);
}
// věc přidaná k postavě hráče postavená na pevné místo ve světě
const naV = new THREE.Vector3();
function naPult(q, na) {
  pan.updateMatrixWorld();
  q.position.copy(pan.worldToLocal(naV.set(...na)));
  q.rotation.y = -pan.rotation.y;
}
// objednávka u pultu, která není z kohoutu: rum do ruky, guláš na pult
function zPultu(druh, txt) {
  const x = clamp(hra.px - dum.ox, 2.6, 6.2),
    na = druh == 'gulas' ? [dum.ox + x, dum.y + 1.114, dum.oz + 2.2] : null,
    q = drzVec(druh);
  drzPryc();
  rdZaber(
    rdPolice(
      {
        kdo: dum.hosp,
        druh,
        na,
        cil: [dum.ox + x, dum.oz + 2.72],
        uh: -0.8,
        vec: () => q,
        txt,
        uklid: () => (q.visible = false),
        rec: () => rdRekni(dum.hosp, na ? 'Dobrou chuť!' : 'Tak na zdraví!'),
        hned: () => (na ? drzet('gulas', 9, 'ji', na) : (zv('panak'), drzet('panak', 2.4, 'pije'))),
      },
      na ? 6.5 : 5.7,
      na ? 3.6 : 2.8,
    ),
    x,
    0,
    na,
  );
}
function rdZaber(p, x, cep, na) {
  podej(p);
  objZaber(rdZabery(x, cep, na), na ? 5.2 : 5.4);
}

// ---- zmrzlina: prodavačka natočí kornout u stroje, nebo sáhne do mrazáku
let tocS = null;
function zmrzPriprava(p, i) {
  const toc = i < 2,
    W = (a, b, c) => {
      const [x, z] = zmrzB(a, c);
      return [x, ZMR.y + b, z];
    },
    o = p.kdo,
    pri = toc ? 4.6 : 2.6,
    STR = [0.68, -1.3],
    OKN = [0.78, -0.4],
    m = pan.scale.y || 1,
    druh = ZMRD[i][3];
  // vlastní kopie tvaru, aby kornout mohl růst od spodu
  // drží kornout pod tryskou: postoj se posune tak, aby dlaň vyšla přesně tam
  const TR = W(0.12, 0, -1.5);
  if (toc) {
    tocS?.parent?.remove(tocS);
    const g = vecG(druh).clone();
    tocS = new THREE.Mesh(g, vecM());
    const N = g.attributes.position.count,
      zav = 2 * 10 * 34 * 3; // jedna ze dvou stočených ploch
    Object.assign(tocS, { od: N - 2 * zav, zav });
    tocS.position.set(...W(0.12, 1.2, -1.5));
    scene.add(tocS);
    // druhá plocha roste zároveň s první, proto se trojúhelníky prostřídají
    for (const k in g.attributes) {
      const A = g.attributes[k],
        s = A.itemSize,
        a = A.array.slice(),
        r = 60 * s;
      for (let j = 0; j < 34; j++)
        for (const q of [0, 1])
          A.array.set(
            a.subarray((tocS.od + q * zav) * s + j * r, (tocS.od + q * zav) * s + (j + 1) * r),
            tocS.od * s + (2 * j + q) * r,
          );
    }
  }
  const postav = (u, natoc) => {
    const x = OKN[0] + (STR[0] - OKN[0]) * u,
      z = OKN[1] + (STR[1] - OKN[1]) * u,
      [X, Z] = zmrzB(x, z);
    o.position.x = X + (p.ox || 0) * u;
    o.position.z = Z + (p.oz || 0) * u;
    // u stroje se otočí k trysce, cestou zpět k okénku
    const r = ZMR.r + (natoc ? Math.atan2(0.2, -0.56) : -Math.PI / 2);
    o.rotation.y += uhel(r - o.rotation.y) * 0.22;
    o.chod = u > 0.02 && u < 0.98;
  };
  Object.assign(p, {
    pri,
    nes: -1.0,
    uklid() {
      if (tocS) tocS.visible = false;
      o.chod = 0;
      o.position.set(...W(...[OKN[0], 0, OKN[1]]));
      o.rotation.y = ZMR.r - Math.PI / 2;
    },
    deje(t) {
      const u = hla((t + pri) / 0.9) * (1 - hla((t + 1.05) / 0.95)),
        u0 = toc ? clamp((t + 3.5) / 2.1, 0, 1) : 0;
      postav(u, t < -1.05);
      if (toc) {
        tocS.visible = t > -3.8 && t < p.nes;
        tocS.geometry.setDrawRange(0, tocS.od + Math.floor(u0 * 34) * 120);
        if (tocS.visible) {
          doRuky(o, tocS, druh);
          o.updateMatrixWorld();
          o.localToWorld(tocS.position);
          p.ox = clamp((p.ox || 0) + (TR[0] - tocS.position.x) * 0.25, -0.4, 0.4);
          p.oz = clamp((p.oz || 0) + (TR[2] - tocS.position.z) * 0.25, -0.4, 0.4);
        }
        tocS.rotation.y = t * 2.2;
        if (!p.zvuk && t > -3.5) {
          p.zvuk = 1;
          zv('stroj', 5);
        }
      }
      objGesto(o, t < p.nes && t > -pri + 0.5 ? (toc ? 'drzi' : 'cepuje') : t >= p.nes ? 'nese' : '');
    },
  });
  podej(p);
  objZaber(
    [
      [
        -9,
        () =>
          toc ? { p: W(0.6, 1.62, 0.36), c: W(0.16, 1.27, -1.5), f: 44 } : { p: W(0.5, 1.66, 0.5), c: W(0.72, 1.2, -1.2), f: 50 },
      ],
      ...(toc ? [[-3.4, () => ({ p: W(-0.62, 1.52, -0.5), c: W(0.2, 1.3, -1.45), f: 40 })]] : []),
      [-0.8, () => ({ p: W(-0.65, 1.7, 1.25), c: W(0.72, 1.33, 0.35), f: 42 })],
      [2.3, () => ({ p: W(1.3, 1.6 * m, 0.26), c: W(0.78, 1.46 * m, 0.92), f: 44 })],
    ],
    5,
  );
}

// ---- obrázky v nabídce: věc se jednou vykreslí stranou do malého plátna
const OBR = {};
function obrazek(druh, b) {
  const k = druh + (b || '');
  if (k in OBR) return OBR[k];
  try {
    const N = 112,
      sc = new THREE.Scene(),
      g = vecG(druh, b),
      m = new THREE.Mesh(g, vecM()),
      s = new THREE.DirectionalLight('#fff', 1.5),
      c = new THREE.PerspectiveCamera(24, 1, 0.02, 20),
      rt = new THREE.WebGLRenderTarget(N, N),
      d = new Uint8Array(N * N * 4),
      p = document.createElement('canvas');
    rt.texture.encoding = THREE.sRGBEncoding;
    s.position.set(1.5, 3, 2);
    sc.add(m, s, new THREE.HemisphereLight('#fff', '#b9a98c', 1.15));
    g.computeBoundingSphere();
    const { center: C, radius: R } = g.boundingSphere,
      l = (R / Math.sin(0.209)) * 0.98;
    c.position.set(C.x + l * 0.42, C.y + l * 0.36, C.z + l * 0.83);
    c.lookAt(C);
    const bar = ren.getClearColor(new THREE.Color()),
      al = ren.getClearAlpha(),
      st = ren.shadowMap.autoUpdate;
    ren.shadowMap.autoUpdate = false;
    ren.setClearColor(0, 0);
    ren.setRenderTarget(rt);
    ren.clear();
    ren.render(sc, c);
    ren.readRenderTargetPixels(rt, 0, 0, N, N, d);
    ren.setRenderTarget(null);
    ren.setClearColor(bar, al);
    ren.shadowMap.autoUpdate = st;
    rt.dispose();
    p.width = p.height = N;
    const x = p.getContext('2d'),
      o = x.createImageData(N, N);
    for (let r = 0; r < N; r++) o.data.set(d.subarray(r * N * 4, (r + 1) * N * 4), (N - 1 - r) * N * 4);
    x.putImageData(o, 0, 0);
    return (OBR[k] = p.toDataURL());
  } catch (e) {
    return (OBR[k] = '');
  }
}
const obrTag = q => {
  const s = q && obrazek(...q);
  return s ? `<img src="${s}" alt="" width="56" height="56">` : '';
};
