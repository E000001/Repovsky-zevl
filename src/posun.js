// ---------- posun na vlečce: dlouhý vlak se svitky přejíždí tam a zpět přes silnici a na pár minut ji zavře ----------
// Ve skutečnosti přejezd stojí 5 až 10 minut (řekl obyvatel), ve hře asi dvě. Hrací stopky to neovlivní: při zakázce vlak hned uhne.
const POS = {
    s0: 121, // čelo soupravy v klidu, metry po VLE; silnice je u 130, vrata haly u 184
    kam: [57, 34, 52, 27, 46, 0], // kam se postupně popojíždí, metry od klidu
    v: 2.6,
    a: 0.35,
    krok: 13.9,
    prvni: 150, // za jak dlouho od začátku hry
    pauza: [200, 200], // nejméně a náhodně navíc
  },
  posun_ = { T: null, V: [], x: 0, v: 0, i: -1, cek: POS.prvni, vyst: 0, muz: null };
let posunZ = false; // přejezd zavřený kvůli posunu
function posunData() {
  posun_.T = trasa(VLE.flatMap(([x, z]) => [x, vyskaT(x, z), z]));
}
function posunInit() {
  posunData();
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true }),
    G_ = {},
    dej = b => {
      if (!G_[b]) {
        const o = { p: [], c: [] };
        // tlačí lokomotiva vzadu, budkou ke stanici
        zasDo(o, new THREE.Matrix4().makeRotationY(b == 'L' ? 0 : Math.PI), S =>
          b == 'L' ? svLoko(S, 0, 0, 0, '#1d4468', '#e8e9e6') : svVagon(S, 0, 0, 0, b, 0),
        );
        G_[b] = geo(o.p, { col: o.c, no: o.no });
      }
      const m = new THREE.Mesh(G_[b], mat);
      m.castShadow = true;
      m.userData = { l: 13.8 };
      // jeden vagon zůstal čistý
      if (b != 'L' && posun_.V.length != 2) m.add(grafMesh([[new THREE.Matrix4(), posun_.V.length]]));
      scene.add(m);
      posun_.V.push(m);
    };
  for (const b of ['#33506f', '#6b2f3c', '#4c5356', '#33506f', '#a3947a', '#6b2f3c', 'L']) dej(b);
  // posunovač hlídá u silnice
  const b = bod(cesty.s3, PREJ + 9),
    p = haClovek(scene, 2, b.x + Math.sin(b.r) * 5, b.z + Math.cos(b.r) * 5, 0, { vesta: '#f07a12', prilba: '#f2f2ee' });
  p.position.y = vyska(p.position.x, p.position.z);
  p.rotation.y = p.r0 = b.r;
  p.visible = false;
  posun_.muz = p;
  posunMista();
}
function posunMista() {
  posun_.V.forEach((m, i) => {
    const s = POS.s0 + posun_.x - POS.krok * (i + 0.5),
      p = bod(posun_.T, s - 4.3),
      r = bod(posun_.T, s + 4.3),
      X = (p.x + r.x) / 2,
      Z = (p.z + r.z) / 2;
    m.position.set(X, vyska(X, Z) + 0.16, Z);
    m.rotation.y = Math.atan2(-(r.z - p.z), r.x - p.x);
  });
}
function posunStart() {
  const q = posun_;
  if (q.i >= 0) return;
  q.i = 0;
  q.vyst = 11;
  q.cek = 0;
}
function posunKrok(dt) {
  const q = posun_;
  if (!q.V.length) return;
  for (const m of q.V) m.visible = provoz;
  const spech = !!hra?.mise;
  if (q.i < 0) {
    posunZ = false;
    if (!provoz || !hra || spech) return;
    // vlak s cestujícími má přednost
    if ((q.cek -= dt) > 0 || (vlakT > VLR.z0 - 14 && vlakT < VLR.z1 + 2)) return;
    posunStart();
  }
  posunZ = provoz;
  if (q.vyst > 0) {
    q.vyst -= dt;
    if (q.vyst <= 0) {
      // na kolejích ještě někdo je, počká se
      const P = bod(q.T, 130);
      if (auta.some(w => Math.hypot(w.position.x - P.x, w.position.z - P.z) < 8)) q.vyst = 1;
      else zv('vlak', 5, q.V[6].position.x, q.V[6].position.z);
    }
  } else if (q.cek > 0 && !spech) q.cek -= dt;
  else {
    // zakázka se stopkami nečeká, vlak uhne rovnou
    if (spech) q.i = POS.kam.length - 1;
    const c = POS.kam[q.i] - q.x,
      s = Math.sign(c),
      br = (q.v * q.v) / 2 / POS.a,
      w = Math.abs(c) <= br + 0.05 || q.v * c < 0 ? 0 : POS.v * s;
    q.v += meze(w - q.v, -POS.a * dt, POS.a * dt);
    q.x += q.v * dt;
    if (Math.abs(c) < 0.25 && Math.abs(q.v) < 0.45) {
      q.v = 0;
      zv('kolej', 5, q.V[6].position.x, q.V[6].position.z);
      if (++q.i == POS.kam.length) {
        q.i = -1;
        q.cek = POS.pauza[0] + Math.random() * POS.pauza[1];
      } else q.cek = 7 + Math.random() * 6;
    }
    posunMista();
  }
  q.muz.visible = posunZ && Math.hypot(q.muz.position.x - cam.position.x, q.muz.position.z - cam.position.z) < 160;
  if (q.muz.visible) geKrok(q.muz, dt);
}
// jak daleko je bod uvnitř vagonu; e = polovina půdorysu věci napříč a podél
function posunDo(x, z, eN, eP) {
  for (const m of posun_.V) {
    const dx = x - m.position.x,
      dz = z - m.position.z;
    if (!m.visible || Math.abs(dx) > 12 || Math.abs(dz) > 12) continue;
    const [c, n] = vpred(m.rotation.y),
      a = dx * c + dz * n,
      b = dz * c - dx * n,
      A = 7 + eP - Math.abs(a),
      B = 1.42 + eN - Math.abs(b);
    if (A > 0 && B > 0) return { m, c, n, a, b, A, B };
  }
  return null;
}
const posunUvnitr = (x, z) => !!posunDo(x, z, 0, 0);
// vagon je pevný: kdo do něj narazí nebo mu stojí v cestě, je odsunut stranou
function posunHrac() {
  const h = hra,
    au = h.au,
    X = au ? h.x : h.px,
    Z = au ? h.z : h.pz;
  let eN = 0.32,
    eP = 0.32;
  if (au) {
    const u = h.r - posun_.V[0]?.rotation.y,
      l = au.userData.l / 2;
    eN = Math.abs(Math.sin(u)) * l + Math.abs(Math.cos(u)) * 0.92;
    eP = Math.abs(Math.cos(u)) * l + Math.abs(Math.sin(u)) * 0.92;
  }
  const d = posunDo(X, Z, eN, eP);
  if (!d) return;
  // ven nejkratší cestou, mezi vozy se nedá prolézt
  const kon = d.A < d.B && (d.m == posun_.V[0] ? d.a > 0 : d.m == posun_.V[6] && d.a < 0),
    s = Math.sign(kon ? d.a : d.b) || 1,
    [nx, nz] = kon ? [d.c * s, d.n * s] : [-d.n * s, d.c * s],
    k = (kon ? d.A : d.B) + 0.01;
  if (au) {
    h.x += nx * k;
    h.z += nz * k;
    const w = h.vx * nx + h.vz * nz;
    if (w < 0) {
      h.vx -= nx * w * 1.15;
      h.vz -= nz * w * 1.15;
      naraz(-w);
    }
  } else {
    h.px += nx * k;
    h.pz += nz * k;
  }
}
