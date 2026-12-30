// ---------- koryto Klenice: jemný terén u vody, dno pod hladinou a hladina podle skutečných břehů ----------
// Výšky jsou z DMR 5G (ČÚZK, CC BY 4.0), připravuje je tools/koryto/koryto.py do src/koryto_data.js.
// Buňka mříže terénu u hlavního toku je rozdělená na KORYTO.n × KORYTO.n dílků; korB říká, která to je.
let korB, korC, korY, korL;
function korytoInit() {
  const n = KORYTO.n,
    m = n + 1,
    g = D.gx - 1,
    v = new Int8Array(bajty(KORYTO.v).buffer),
    h = bajty(KORYTO.h),
    B = new Uint16Array(g * (D.gy - 1));
  korC = Uint32Array.from(new Uint16Array(bajty(KORYTO.b).buffer));
  for (let e = 1; e < korC.length; e++) korC[e] += korC[e - 1];
  korC.forEach((c, e) => (B[c] = e + 1));
  korY = new Float32Array(korC.length * m * m);
  korL = new Float32Array(korC.length * m * m);
  const je = (i, j) => (i >= 0 && j >= 0 && i < g && j < D.gy - 1 ? B[j * g + i] : 0),
    // hladina v rohu buňky je průměr buněk koryta, které se v něm stýkají
    roh = (i, j) => {
      let s = 0,
        p = 0;
      for (const [a, b] of [[-1, -1], [0, -1], [-1, 0], [0, 0]]) if (je(i + a, j + b)) (s += h[je(i + a, j + b) - 1]), p++; // prettier-ignore
      return s / p / 100;
    };
  // výšky se počítají z hrubé mříže, jemné buňky se zapnou až nakonec
  for (let e = 0; e < korC.length; e++) {
    const i = korC[e] % g,
      j = (korC[e] / g) | 0,
      R = [roh(i, j), roh(i + 1, j), roh(i, j + 1), roh(i + 1, j + 1)];
    for (let q = 0; q < m * m; q++) {
      const su = q % m,
        sv = (q / m) | 0,
        // pravý a dolní okraj je uložený u sousední buňky; kde sousedí hrubý terén, změna není
        c = je(i + (su == n), j + (sv == n)),
        x = Math.min(D.W - 0.02, (i + su / n) * D.S) - D.W / 2,
        z = Math.min(D.H - 0.02, (j + sv / n) * D.S) - D.H / 2,
        a = su / n,
        b = sv / n;
      korY[e * m * m + q] = vyskaT(x, z) + (c ? v[(c - 1) * n * n + (sv % n) * n + (su % n)] / 50 : 0);
      korL[e * m * m + q] = R[0] * (1 - a) * (1 - b) + R[1] * a * (1 - b) + R[2] * (1 - a) * b + R[3] * a * b;
    }
  }
  korB = B;
  // keře a stromy z dat nestojí ve vodě
  D.kere = D.kere.filter(q => korHloubka(q[0], q[1]) < -0.08);
  D.stromy = D.stromy.filter(q => korHloubka(q[0], q[1]) < 0);
}
// hodnota pole a (korY nebo korL) v buňce k, u a v jsou 0 až 1 v buňce; trojúhelníky stejně jako v síti
function korCti(a, k, u, v) {
  const n = KORYTO.n,
    m = n + 1,
    i = Math.min(n - 1, (u * n) | 0),
    j = Math.min(n - 1, (v * n) | 0),
    o = k * m * m + j * m + i,
    p = a[o],
    q = a[o + 1],
    r = a[o + m],
    s = a[o + m + 1];
  u = u * n - i;
  v = v * n - j;
  return u + v <= 1 ? p + u * (q - p) + v * (r - p) : s + (1 - u) * (r - s) + (1 - v) * (q - s);
}
// hladina Klenice v místě (i se vzdutím nad hrází); mimo koryto hluboko pod zemí
function korHladina(x, z) {
  if (!korB) return -99;
  const a = Math.min(D.W - 0.01, Math.max(0, x + D.W / 2)) / D.S,
    b = Math.min(D.H - 0.01, Math.max(0, z + D.H / 2)) / D.S,
    k = korB[(b | 0) * (D.gx - 1) + (a | 0)];
  return k ? korCti(korL, k - 1, a % 1, b % 1) + jezV(x, z) : -99;
}
// hloubka vody, na suchu záporná
const korHloubka = (x, z) => korHladina(x, z) - vyskaT(x, z);
// jemné sítě místo vynechaných buněk terénu; dlaždice a, r jako v teren()
function korytoTeren(tex, a, b, N) {
  const n = KORYTO.n,
    m = n + 1,
    nx = (D.gx - 1) / 4,
    ny = (D.gy - 1) / 4,
    r = 3 - b,
    pos = [],
    uv = [],
    no = [],
    kd = [],
    ix = [],
    je = (i, j) => i >= 0 && j >= 0 && i < D.gx - 1 && j < D.gy - 1 && korB[j * (D.gx - 1) + i],
    v = new THREE.Vector3();
  for (let j = r * ny; j < (r + 1) * ny; j++)
    for (let i = a * nx; i < (a + 1) * nx; i++) {
      const k = je(i, j);
      if (!k) continue;
      const z0 = pos.length / 3;
      for (let q = 0; q < m * m; q++) {
        const su = q % m,
          sv = (q / m) | 0,
          x = (i + su / n) * D.S - D.W / 2,
          z = (j + sv / n) * D.S - D.H / 2,
          y = korY[(k - 1) * m * m + q];
        pos.push(x, y, z);
        uv.push((i + su / n - a * nx) / nx, 1 - (j + sv / n - r * ny) / ny);
        kd.push(korL[(k - 1) * m * m + q] + jezV(x, z) - y);
        // na hraně s hrubým terénem jeho normála, aby nebyl vidět šev
        const ven =
          (su == 0 && !je(i - 1, j)) || (su == n && !je(i + 1, j)) || (sv == 0 && !je(i, j - 1)) || (sv == n && !je(i, j + 1));
        if (ven) {
          const c = (o, f) => {
            const A = N[(j * D.gx + i) * 3 + o],
              B = N[(j * D.gx + i + 1) * 3 + o],
              C = N[((j + 1) * D.gx + i) * 3 + o],
              E = N[((j + 1) * D.gx + i + 1) * 3 + o];
            return A + (B - A) * (su / n) + (C - A) * (sv / n) + (A - B - C + E) * (su / n) * (sv / n);
          };
          v.set(c(0), c(1), c(2)).normalize();
        } else {
          const e = 0.9;
          v.set(vyskaT(x - e, z) - vyskaT(x + e, z), 2 * e, vyskaT(x, z - e) - vyskaT(x, z + e)).normalize();
        }
        no.push(v.x, v.y, v.z);
      }
      for (let sv = 0; sv < n; sv++)
        for (let su = 0; su < n; su++) {
          const p = z0 + sv * m + su,
            q = p + m;
          ix.push(p, q, p + 1, p + 1, q, q + 1);
        }
    }
  if (!ix.length) return;
  const g = geo(pos, { uv, ix });
  g.setAttribute('normal', new THREE.Float32BufferAttribute(no, 3));
  g.setAttribute('kd', new THREE.Float32BufferAttribute(kd, 1));
  const s = new THREE.Mesh(g, matZeme(tex, a, b, 0, 1));
  s.receiveShadow = true;
  scene.add(s);
}
// hladina hlavního toku: jen tam, kde je dno pod ní; průhlednost a barva podle hloubky
function korytoVoda() {
  const n = KORYTO.n,
    m = n + 1,
    pos = [],
    uv = [],
    hd = [],
    // osa po proudu, podle ní běží vlnky
    os = D.klen
      .filter(k => k[0] > 3)
      .sort((p, q) => q[1][0] - p[1][0])
      .flatMap(k => trasa(k[1]).p),
    od = [0];
  for (let i = 1; i < os.length; i++) od.push(od[i - 1] + Math.hypot(os[i].x - os[i - 1].x, os[i].z - os[i - 1].z));
  let o0 = 0;
  const podel = (x, z) => {
    // nejbližší úsek osy; sousední body leží blízko sebe, stačí hledat kolem posledního
    let b = 1e9,
      w = [0, 0];
    for (let c = 0; c < 2; c++) {
      for (let i = c ? 0 : Math.max(0, o0 - 12); i < (c ? os.length - 1 : Math.min(os.length - 1, o0 + 12)); i++) {
        const p = os[i],
          q = os[i + 1],
          dx = q.x - p.x,
          dz = q.z - p.z,
          L = dx * dx + dz * dz || 1,
          t = Math.max(0, Math.min(1, ((x - p.x) * dx + (z - p.z) * dz) / L)),
          ex = x - p.x - dx * t,
          ez = z - p.z - dz * t,
          d = ex * ex + ez * ez;
        if (d < b) {
          b = d;
          o0 = i;
          w = [od[i] + Math.sqrt(L) * t, (ex * dz - ez * dx) / Math.sqrt(L)];
        }
      }
      if (b < 200) break;
    }
    return w;
  };
  for (let k = 0; k < korY.length / (m * m); k++) {
    const c = korC[k],
      i = c % (D.gx - 1),
      j = (c / (D.gx - 1)) | 0;
    for (let sv = 0; sv < n; sv++)
      for (let su = 0; su < n; su++) {
        const R = [
          [su, sv],
          [su, sv + 1],
          [su + 1, sv],
          [su + 1, sv],
          [su, sv + 1],
          [su + 1, sv + 1],
        ].map(([p, q]) => {
          const x = (i + p / n) * D.S - D.W / 2,
            z = (j + q / n) * D.S - D.H / 2,
            y = korL[k * m * m + q * m + p] + jezV(x, z);
          return [x, y, z, y - korY[k * m * m + q * m + p]];
        });
        if (!R.some(e => e[3] > 0)) continue;
        for (const [x, y, z, d] of R) {
          const [s, t] = podel(x, z);
          pos.push(x, y, z);
          uv.push(s / 7, t / 3);
          hd.push(d);
        }
      }
  }
  const g = geo(pos, { uv }),
    N = g.attributes.normal;
  for (let i = 0; i < N.count; i++) N.setXYZ(i, 0, 1, 0);
  g.setAttribute('hd', new THREE.Float32BufferAttribute(hd, 1));
  const M = new THREE.MeshStandardMaterial({
    color: barva('#34453f'),
    roughness: 0.14,
    metalness: 0,
    normalMap: vlnky,
    normalScale: new THREE.Vector2(0.12, 0.18),
    envMapIntensity: 0.9,
    transparent: true,
    depthWrite: false,
  });
  M.onBeforeCompile = q => {
    q.vertexShader = q.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float hd;varying float vhd;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvhd=hd;');
    q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vhd;').replace(
      '#include <color_fragment>',
      `if(vhd<=0.)discard;
      // u břehu průsvitná a světlejší, v hloubce tmavá
      diffuseColor.rgb=mix(diffuseColor.rgb*1.7,diffuseColor.rgb*.55,smoothstep(.03,.4,vhd));
      diffuseColor.a=clamp(vhd*9.,0.,.55)+.37*smoothstep(.06,.4,vhd);`,
    );
  };
  M.customProgramCacheKey = () => 'korvoda';
  const s = new THREE.Mesh(g, M);
  s.receiveShadow = true;
  s.renderOrder = 2;
  scene.add(s);
}
