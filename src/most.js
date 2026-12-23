// ---------- most přes Klenici a lávka vedle něj (rozměry ZABAGED: 11,4 × 8,6 m; vzhled podle Panoramy) ----------
const MOSO = [
    [-146, 123.4],
    [-131.3, 121.3],
    [-126, 120.6],
    [-121.7, 120.2],
    [-113.9, 119.2],
    [-108.6, 118.6],
    [-98.4, 117.4],
    [-89, 117.1],
  ],
  MLAV = -5.9;
function moX(z) {
  let i = 1;
  while (i < MOSO.length - 1 && MOSO[i][0] < z) i++;
  const [a, b] = MOSO[i - 1],
    [c, d] = MOSO[i];
  return b + ((d - b) * (z - a)) / (c - a);
}
// hup: ve skutečnosti je most rovný, tady má metrový hrb, ze kterého auto asi od 70 km/h vyskočí (skokKrok)
const MOHUP = [-122.5, -98.5, 1],
  moHup = z =>
    z > MOHUP[0] && z < MOHUP[1] ? (MOHUP[2] * (1 - Math.cos(((z - MOHUP[0]) / (MOHUP[1] - MOHUP[0])) * 2 * Math.PI))) / 2 : 0,
  moY = z => 4.02 + (z + 98) * 0.004 + moHup(z);
// výška, po které se jezdí a chodí: na mostě a lávce deska, jinak terén
function vyska(x, z) {
  let t = vyskaT(x, z);
  if (x > 86 && x < 101 && z > -47 && z < -31) return terasaY(x, z, t);
  if (z < -125 || z > -97 || x < 108 || x > 127) return t;
  const u = x - moX(z);
  if (u < -6.75 || u > 4.35) return t;
  const k = Math.min(1, (z + 125) / 4, (-97 - z) / 3);
  return Math.max(t, t + (moY(z) - t) * k);
}
const naMostu = (x, z, r = 0) => z > -125 - r && z < -97 + r && x - moX(z) > -7.4 - r && x - moX(z) < 4.9 + r;
// zábradlí neprojede auto ani neprojde člověk
function zabradli(x, z) {
  if (z < -122 || z > -98.5 || x < 109 || x > 126) return false;
  const u = x - moX(z);
  return (u > -7.3 && u < -6.7) || (u > -4.9 && u < -4.3) || (z > -117.5 && u > 4.35 && u < 5);
}
function mostData() {
  D.obrub = D.obrub.filter(q => !naMostu((q[0] + q[3]) / 2, (q[2] + q[5]) / 2, 3.5));
  D.kere = D.kere.filter(q => !naMostu(q[0], q[1], 1.5));
  for (const s of D.stromy) if (s[1] > -126 && s[1] < -86 && Math.abs(s[0] - moX(s[1])) < 5.6) s[0] = moX(s[1]) + 5.9;
}
function most() {
  for (const k in cesty) for (const p of cesty[k].p) if (naMostu(p.x, p.z)) p.y = Math.max(p.y, vyska(p.x, p.z));
  const o = { p: [], c: [] },
    E = new THREE.Matrix4(),
    V = (z, u, y = 0) => new THREE.Vector3(moX(z) + u, moY(z) + y, z),
    tyc = (A, B, w, h, b, g = 'k') => {
      const d = B.clone().sub(A),
        L = d.length(),
        t = d.normalize(),
        s = Math.abs(t.y) > 0.95 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(-t.z, 0, t.x).normalize(),
        n = new THREE.Vector3().crossVectors(s, t),
        M = new THREE.Matrix4().makeBasis(s, t, n).setPosition((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2);
      dil(o, g, b, 0, 0, 0, w, L, h, M);
    },
    rada = (u, y, a, b, w, h, c, g) => {
      for (let z = a; z < b - 0.01; z += 2) tyc(V(z, u, y), V(Math.min(b, z + 2), u, y), w, h, c, g);
    };
  const MO = '#2456a6',
    BE = '#b3aca0',
    SV = '#b9b5aa',
    ZE = '#1f7a5c';
  // deska, římsy, opěry
  rada(0, -0.36, -122, -99, 8.7, 0.6, '#8f8a80');
  for (const u of [-4.42, 4.42]) rada(u, -0.18, -123, -98, 0.34, 0.62, BE);
  for (const [a, b] of [
    [-123, -117.1],
    [-105.7, -98.5],
  ]) {
    rada(0, -2.2, a, b, 8.5, 3.7, '#a39c90');
    rada(MLAV, -2.2, a, b, 1.6, 3.8, '#a39c90');
  }
  rada(MLAV, -0.2, -122.6, -99, 1.8, 0.3, BE);
  for (const e of [-0.88, 0.88]) rada(MLAV + e, -0.14, -123, -98.6, 0.1, 0.34, '#5b5f62');
  for (const z of [-117.2, -105.6]) tyc(V(z, -4.2, 0.045), V(z, 4.2, 0.045), 0.22, 0.012, '#4a4845');
  // modré zábradlí: vlevo se svislou výplní, vpravo dvě trubky
  for (const u of [-4.5, 4.5]) {
    const a = u < 0 ? -121.5 : -117.5,
      b = u < 0 ? -99 : -99.5;
    rada(u, 1.1, a, b, 0.1, 0.1, MO, 'v');
    rada(u, 0.78, a, b, 0.06, 0.06, MO, 'v');
    if (u < 0) rada(u, 0.22, a, b, 0.05, 0.05, MO);
    for (let z = a; z <= b + 0.01; z += 2.25) tyc(V(z, u, 0.1), V(z, u, 1.1), 0.11, 0.11, MO);
    if (u < 0) for (let z = a + 0.15; z < b; z += 0.16) tyc(V(z, u, 0.22), V(z, u, 0.78), 0.018, 0.018, MO);
  }
  // svodidla, na koncích sklopená k zemi
  for (const u of [-4.02, 4.02]) {
    const kz = u < 0 ? -122 : -118;
    for (const y of [0.5, 0.68]) rada(u, y, kz, -98, 0.07, 0.13, SV);
    rada(u - Math.sign(u) * 0.02, 0.59, kz, -98, 0.03, 0.12, '#8e8b83');
    for (let z = kz + 0.5; z < -98; z += 2)
      tyc(V(z, u + Math.sign(u) * 0.08, 0.02), V(z, u + Math.sign(u) * 0.08, 0.7), 0.1, 0.06, '#8e8b83');
    for (const [z, q, e] of [
      [kz, u < 0 ? -126 : -120.5, u < 0 ? 1.1 : 1.6],
      [-98, -94, 1.1],
    ]) {
      const A = V(z, u, 0.59),
        B = new THREE.Vector3(moX(q) + u * e, vyska(moX(q) + u * e, q) + 0.12, q);
      tyc(A, B, 0.06, 0.22, SV);
    }
  }
  // lávka
  for (const e of [-0.86, 0.86]) {
    const u = MLAV + e,
      a = -123,
      b = -98.6;
    rada(u, 1.05, a, b, 0.05, 0.05, MO);
    rada(u, 0.14, a, b, 0.04, 0.04, MO);
    for (let z = a; z <= b + 0.01; z += 2.03) tyc(V(z, u, 0), V(z, u, 1.05), 0.07, 0.07, MO);
    for (let z = a + 0.14; z < b; z += 0.15) tyc(V(z, u, 0.14), V(z, u, 1.05), 0.016, 0.016, MO);
  }
  // příhradový stožár s trafem
  {
    const x = 109,
      z = -125.5,
      y = vyska(x, z),
      p = (h, i) => {
        const w = 0.62 - 0.036 * h;
        return new THREE.Vector3(x + (i == 0 || i == 3 ? -w : w), y + h, z + (i < 2 ? -w : w));
      };
    for (let i = 0; i < 4; i++) {
      tyc(p(0, i), p(11, i), 0.09, 0.09, ZE);
      for (let h = 0.4; h < 10.4; h += 1.1) {
        tyc(p(h, i), p(h + 1.1, (i + 1) % 4), 0.045, 0.045, ZE);
        tyc(p(h, i), p(h, (i + 1) % 4), 0.045, 0.045, ZE);
      }
    }
    dil(o, 'k', BE, x, y + 0.1, z, 1.9, 0.4, 1.9, E);
    dil(o, 'k', '#52605a', x, y + 1.5, z + 0.1, 0.8, 1.8, 0.7, E);
    dil(o, 'k', '#f3f0e4', x, y + 1.7, z + 0.47, 0.3, 0.4, 0.02, E);
    dil(o, 'k', '#4c5753', x + 0.75, y + 6, z, 0.9, 1.1, 0.9, E);
    for (let i = 0; i < 4; i++) dil(o, 'k', '#3d4744', x + 0.5 + i * 0.17, y + 6, z + 0.5, 0.05, 0.9, 0.12, E);
    dil(o, 'k', ZE, x + 0.75, y + 5.35, z, 1.2, 0.12, 1.2, E);
    for (const h of [10.2, 11]) dil(o, 'k', ZE, x, y + h, z, 2.5, 0.1, 0.12, E);
    for (const a of [-1.15, -0.4, 0.4, 1.15])
      for (const h of [10.2, 11]) dil(o, 'v', '#3a2a24', x + a, y + h + 0.22, z, 0.07, 0.32, 0.07, E);
  }
  const g = geo(o.p, { col: o.c }),
    m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, envMapIntensity: 0.7 }));
  m.castShadow = m.receiveShadow = true;
  scene.add(m);
  plotZModelu(m);
  // povrch vozovky a dlažba lávky
  const plo = (u0, u1, t, k) => {
    const p = [],
      u = [];
    for (let z = -125; z < -97.01; z += 1) {
      const q = (Z, e, w) => {
          const x = moX(Z) + e;
          p.push(x, vyska(x, Z) + 0.045, Z);
          u.push(w, -Z / k);
        },
        Z = z + 1;
      q(z, u0, 0);
      q(Z, u0, 0);
      q(Z, u1, 1);
      q(z, u0, 0);
      q(Z, u1, 1);
      q(z, u1, 1);
    }
    const s = new THREE.Mesh(
      geo(p, { uv: u }),
      new THREE.MeshStandardMaterial({
        map: t,
        roughness: 0.93,
        side: 2,
        envMapIntensity: 0.5,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -4,
      }),
    );
    s.receiveShadow = true;
    scene.add(s);
  };
  plo(
    -4.26,
    4.26,
    platno(256, 256, (x, w) => {
      x.fillStyle = '#5d5b57';
      x.fillRect(0, 0, w, w);
      for (let i = 0; i < 5200; i++) {
        const v = (62 + Math.random() * 62) | 0;
        x.fillStyle = `rgba(${v},${v - 2},${v - 6},.4)`;
        x.fillRect(Math.random() * w, Math.random() * w, 1.6, 1.6);
      }
      x.fillStyle = 'rgba(40,38,36,.16)';
      for (const a of [0.26, 0.42, 0.6, 0.76]) x.fillRect(w * a - 9, 0, 18, w);
      x.fillStyle = 'rgba(236,233,224,.8)';
      x.fillRect(w * 0.075, 0, 4, w);
      x.fillRect(w * 0.915, 0, 4, w);
    }),
    8,
  );
  plo(
    MLAV - 0.84,
    MLAV + 0.84,
    platno(128, 128, (x, w) => {
      x.fillStyle = '#8a6f63';
      x.fillRect(0, 0, w, w);
      for (let r = 0; r < 8; r++)
        for (let i = -1; i < 4; i++) {
          const v = (Math.random() * 26) | 0;
          x.fillStyle = `rgb(${160 + v},${128 + v},${114 + v})`;
          x.fillRect(i * 32 + (r % 2) * 16 + 1, r * 16 + 1, 30, 14);
        }
    }),
    1.6,
  );
  // cedule s názvem řeky
  const t = platno(256, 72, (c, w, h) => {
      c.fillStyle = '#1f55a5';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#fff';
      c.lineWidth = 4;
      c.strokeRect(5, 5, w - 10, h - 10);
      c.fillStyle = '#fff';
      c.font = '700 40px sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('KLENICE', w / 2, h / 2 + 3);
    }),
    cm = new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 }),
    so = new THREE.MeshStandardMaterial({ color: barva('#9a9c9a'), roughness: 0.5 });
  for (const [z, u, r] of [
    [-103.5, 4.95, 0],
    [-118.5, -4.75, Math.PI],
  ]) {
    const a = V(z, u),
      n = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.32), cm),
      s = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.5, 8), so),
      b = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.32, 0.02), so);
    n.position.set(a.x, a.y + 2.25, z + (r ? -0.05 : 0.05));
    n.rotation.y = r;
    b.position.set(a.x, a.y + 2.25, z + (r ? -0.035 : 0.035));
    s.position.set(a.x, a.y + 1.15, z);
    scene.add(n, b, s);
  }
}
