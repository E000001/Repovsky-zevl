// ---------- okolní krajina za hranou modelu: pole, remízky a kopce (vlastní ilustrace, ne data) ----------
function okoli() {
  const VEL = 6400,
    r0 = sd;
  sd = 4242;
  const pole = ['#6f8f45', '#7d9a4c', '#5d7f3c', '#a7a05c', '#8a7a58', '#73904a', '#b0a868', '#66863f'],
    t = platno(1024, 1024, (x, w) => {
      x.fillStyle = '#74904a';
      x.fillRect(0, 0, w, w);
      x.save();
      x.translate(w / 2, w / 2);
      x.rotate(-0.28);
      const del = (a, b, c, d, n) => {
        if (n && (c - a > 90 || d - b > 60)) {
          const k = 0.35 + rnd() * 0.3;
          if ((c - a) * (0.7 + rnd() * 0.6) > d - b) {
            const m = a + (c - a) * k;
            del(a, b, m, d, n - 1);
            del(m, b, c, d, n - 1);
          } else {
            const m = b + (d - b) * k;
            del(a, b, c, m, n - 1);
            del(a, m, c, d, n - 1);
          }
          return;
        }
        x.fillStyle = pole[(rnd() * pole.length) | 0];
        x.fillRect(a, b, c - a + 0.5, d - b + 0.5);
        x.fillStyle = 'rgba(40,50,20,.10)';
        for (let i = a; i < c; i += 4) x.fillRect(i, b, 1, d - b);
        x.strokeStyle = 'rgba(66,84,40,.55)';
        x.strokeRect(a, b, c - a, d - b);
      };
      del(-800, -800, 800, 800, 8);
      x.restore();
      // lesy na kopcích
      const m = q => w / 2 + (q / VEL) * w;
      for (let i = 0; i < 420; i++) {
        const u = rnd() * 6.28,
          d = 1250 + rnd() * 1500,
          k = kopec(u);
        if (rnd() > k * 1.3) continue;
        x.fillStyle = `rgba(${38 + rnd() * 20},${58 + rnd() * 22},${30 + rnd() * 10},.8)`;
        x.beginPath();
        x.ellipse(m(Math.sin(u) * d), m(-Math.cos(u) * d), 12 + rnd() * 26, 9 + rnd() * 16, rnd() * 3, 0, 7);
        x.fill();
      }
      // souvislý les na hřebeni Chlumu
      for (let i = 0; i < 2600; i++) {
        const u = i * 2.39996,
          k = kopec(u);
        if (k < 0.42) continue;
        const d = 1420 + ((i * 0.618) % 1) * 1250,
          l = 0.8 + ((i * 7) % 11) * 0.045;
        x.fillStyle = `rgb(${(46 * l) | 0},${(68 * l) | 0},${(36 * l) | 0})`;
        x.beginPath();
        x.ellipse(m(Math.sin(u) * d), m(-Math.cos(u) * d), 13 + ((i * 5) % 9), 10 + ((i * 3) % 7), i, 0, 7);
        x.fill();
      }
      // silnice I/16 pokračuje na obě strany
      x.strokeStyle = '#8b8880';
      x.lineWidth = 1.6;
      for (const L of [
        [-165, -757, -900, -930, -3200, -1250],
        [531, -596, 620, -585, 740, -587, 860, -611, 1100, -676, 1900, -900, 3200, -1000],
      ]) {
        x.beginPath();
        for (let i = 0; i < L.length; i += 2) x.lineTo(m(L[i]), m(L[i + 1]));
        x.stroke();
      }
    });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  // obvod po hraně modelu, ven v prstencích
  const O = [],
    a = D.W / 2,
    b = D.H / 2,
    K = 20;
  for (let x = -a; x < a; x += K) O.push([x, -b]);
  for (let z = -b; z < b; z += K) O.push([a, z]);
  for (let x = a; x > -a; x -= K) O.push([x, b]);
  for (let z = b; z > -b; z -= K) O.push([-a, z]);
  const R = [0, 45, 150, 340, 620, 980, 1400, 1900],
    p = [],
    u = [],
    c = [],
    ix = [],
    n = O.length,
    vy = (x, z, d, y0) => {
      const f = Math.atan2(x, -z),
        s = THREE.MathUtils.smoothstep(d, 0, 420),
        vl = 2.2 * Math.sin(x * 0.0045 + 1) * Math.cos(z * 0.0052) + 1.4 * Math.sin((x + z) * 0.011);
      return (
        y0 -
        0.25 * Math.min(1, d) +
        (5 + vl - y0) * s +
        kopec(f) * 105 * THREE.MathUtils.smoothstep(d, 520, 1650) * (1 + 0.16 * Math.sin(f * 23) + 0.1 * Math.sin(f * 51))
      );
    };
  R.forEach((d, r) =>
    O.forEach(([x, z]) => {
      const l = Math.hypot(x, z),
        X = x * (1 + d / l),
        Z = z * (1 + d / l),
        e =
          Math.min(
            D.W * D.H - 1,
            Math.min(D.H - 3, Math.max(2, Math.floor(z + b))) * D.W + Math.min(D.W - 3, Math.max(2, Math.floor(x + a))),
          ) * 4;
      // pod průmyslovou zónou na východě se krajina sníží, zem má vlastní
      const pod = d && X > a && X < 1000 && Z > VY.z0 - 110 && Z < VY.z1 + 90;
      p.push(X, pod ? vyskaT(x, Z) - 2 : vy(X, Z, d, vyskaT(x, z)), Z);
      u.push(0.5 + X / VEL, 0.5 - Z / VEL);
      const q = new THREE.Color(oBarva[e] / 255, oBarva[e + 1] / 255, oBarva[e + 2] / 255).convertSRGBToLinear(),
        j = q.r * 0.3 + q.g * 0.59 + q.b * 0.11,
        k = Math.min(1, 0.19 / Math.max(j, 0.01));
      c.push(q.r * k, q.g * k, q.b * k * 0.9, r < 1 ? 1 : r < 2 ? 0.55 : 0);
    }),
  );
  for (let r = 0; r < R.length - 1; r++)
    for (let i = 0; i < n; i++) {
      const A = r * n + i,
        B = r * n + ((i + 1) % n);
      ix.push(A, B, A + n, B, B + n, A + n);
    }
  const g = geo(p, { uv: u, col: c, n: 4, ix });
  for (let i = 0; i < g.attributes.normal.count; i++) if (g.attributes.normal.getY(i) < 0) g.attributes.normal.setXYZ(i, 0, 1, 0);
  const mt = new THREE.MeshLambertMaterial({ map: t, side: 2 });
  mt.onBeforeCompile = q => {
    q.vertexShader = q.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 color;varying vec4 vc;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvc=color;');
    q.fragmentShader = q.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec4 vc;')
      .replace(
        '#include <map_fragment>',
        '#include <map_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb*vec3(.88,.74,.86),vc.rgb,vc.a);',
      );
  };
  const zem = new THREE.Mesh(g, mt);
  // nepatrný posun: velikost je malá, tak se nedělí na čtverce (méně volání kreslení)
  zem.position.y = 1e-4;
  // až po obci: co zakrývá, se už nepočítá
  zem.renderOrder = 1;
  zem.frustumCulled = false;
  scene.add(zem);
  // remízky a okraje lesa jako kulisy se siluetou stromů
  const sil = platno(1024, 128, (x, w, h) => {
      for (let v = 0; v < 2; v++)
        for (let i = 0; i < 150; i++) {
          const X = rnd() * w,
            r = 9 + rnd() * 17,
            Y = h - r * 0.7 - rnd() * (h * 0.62 - r) * (0.55 + 0.45 * Math.sin((X / w) * 12.566)),
            l = v ? 0.75 + rnd() * 0.35 : 0.55 + rnd() * 0.2;
          for (const q of [-w, 0, w])
            for (let e = 0; e < 7; e++) {
              const k = l * (0.82 + e * 0.05);
              x.fillStyle = `rgb(${(74 * k) | 0},${(100 * k) | 0},${(50 * k) | 0})`;
              x.beginPath();
              x.arc(X + q + (rnd() - 0.5) * r * 1.3, Y + (rnd() - 0.6) * r, r * (0.35 + rnd() * 0.3), 0, 7);
              x.fill();
            }
          x.fillStyle = '#39472a';
          x.fillRect(X - 1, Y, 2, h);
        }
      x.fillRect(0, h - 16, w, 16);
    }),
    P = [],
    U = [],
    N = [];
  sil.wrapT = THREE.ClampToEdgeWrapping;
  const vz = (x, z) => {
    const k = Math.max(Math.abs(x) / a, Math.abs(z) / b),
      ex = x / k,
      ez = z / k;
    return [Math.hypot(x - ex, z - ez), vyskaT(ex, ez)];
  };
  for (let i = 0; i < 64; i++) {
    const f = rnd() * 6.28,
      les = i > 26,
      d0 = les ? 1500 + rnd() * 700 : 800 + rnd() * 560,
      s = f + 1.57 + (rnd() - 0.5) * (les ? 0.5 : 1.1),
      L = les ? 420 : 150 + rnd() * 220,
      m = Math.ceil(L / 45),
      hh = les ? 26 : 10 + rnd() * 7;
    if (les && kopec(f) < 0.18) continue;
    let z0 = null;
    for (let e = 0; e <= m; e++) {
      const X = Math.sin(f) * d0 + Math.sin(s) * (e / m - 0.5) * L,
        Z = -Math.cos(f) * d0 - Math.cos(s) * (e / m - 0.5) * L,
        [d, y0] = vz(X, Z);
      if (Math.abs(X) < a + 12 && Math.abs(Z) < b + 12) {
        z0 = null;
        continue;
      }
      const y = vy(X, Z, d, y0) - (les ? 3 : 1),
        v = [X, y, Z, i * 0.13 + ((e / m) * L) / (hh * 8)];
      if (z0) {
        const q = z0;
        P.push(
          q[0],
          q[1],
          q[2],
          v[0],
          v[1],
          v[2],
          v[0],
          v[1] + hh,
          v[2],
          q[0],
          q[1],
          q[2],
          v[0],
          v[1] + hh,
          v[2],
          q[0],
          q[1] + hh,
          q[2],
        );
        U.push(q[3], 0, v[3], 0, v[3], 1, q[3], 0, v[3], 1, q[3], 1);
        for (let k = 0; k < 6; k++) N.push(0, 1, 0);
      }
      z0 = v;
    }
  }
  // hřeben Chlumu: souvislé řady lesa nad sebou
  for (const [d0, hh] of [[1480, 24], [1640, 27], [1820, 30], [2050, 32]]) {
    let q = null;
    for (let i = 0; i <= 150; i++) {
      const f = (i / 150) * 6.2832;
      if (kopec(f) < 0.42) {
        q = null;
        continue;
      }
      const r = d0 + 45 * Math.sin(i * 0.9 + d0),
        X = Math.sin(f) * r,
        Z = -Math.cos(f) * r,
        [d, y0] = vz(X, Z),
        v = [X, vy(X, Z, d, y0) - 3, Z, (i * 0.0419 * d0) / (hh * 8)];
      if (q) {
        P.push(q[0], q[1], q[2], v[0], v[1], v[2], v[0], v[1] + hh, v[2], q[0], q[1], q[2], v[0], v[1] + hh, v[2], q[0], q[1] + hh, q[2]);
        U.push(q[3], 0, v[3], 0, v[3], 1, q[3], 0, v[3], 1, q[3], 1);
        for (let k = 0; k < 6; k++) N.push(0, 1, 0);
      }
      q = v;
    }
  } // prettier-ignore
  const ku = new THREE.Mesh(geo(P, { uv: U, no: N }), new THREE.MeshLambertMaterial({ map: sil, alphaTest: 0.5, side: 2 }));
  ku.material.onBeforeCompile = q =>
    (q.fragmentShader = q.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      'vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;',
    ));
  ku.renderOrder = 1;
  ku.frustumCulled = false;
  scene.add(ku);
  sd = r0;
}
// výška kopců podle azimutu: na jih a jihovýchod Chlum, k severu rovina
const kopec = f => {
  const g = Math.atan2(Math.sin(f), Math.cos(f)),
    k = Math.exp(-(((Math.abs(g) - 2.7) / 0.85) ** 2)),
    v = Math.exp(-(((g - 1.9) / 0.5) ** 2)) * 0.6;
  return Math.min(1, 0.1 + 0.9 * Math.max(k, v));
};
