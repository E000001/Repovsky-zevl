// ---------- klubová šála: látka omotaná kolem krku a dva cípy na prsou; tvar se bere z trupu postavy a ohýbá se s ním ----------
const salG = {};
let salM = null;
function salaTvar(typ) {
  const g = (postS[typ * 2 + 1] ??= postavaG(typ, 1)),
    P = g.attributes.position,
    va = g.attributes.va,
    vb = g.attributes.vb,
    kl = (postH[typ].k ??= klouby(typ)),
    m = kl[5] / 0.95,
    // krk: osa mezi hrudníkem a hlavou, výška kousek nad rameny
    yk = kl[11] - 0.032 * m,
    ox = kl[10] - 0.006 * m,
    T = [];
  for (let i = 0; i < P.count; i++) if (vb.getX(i) < 0.55 && va.getX(i) < 0.3) T.push([P.getX(i), P.getY(i), P.getZ(i)]);
  const o = { p: [], c: [] },
    B = ['#c0121f', '#f4f1ea'].map(h => barva(h)),
    ctyr = (a, b, c, d, k) => {
      for (const q of [a, b, c, a, c, d]) (o.p.push(...q), o.c.push(B[k].r, B[k].g, B[k].b));
    },
    // jak daleko dopředu sahá trup ve výšce y a kousku kolem z
    predek = (y, z) => {
      let x = -1;
      for (const q of T) if (Math.abs(q[1] - y) < 0.032 * m && Math.abs(q[2] - z) < 0.04 * m && q[0] > x) x = q[0];
      return x;
    };
  // ---- omotávka: měkký váleček, vpředu níž, poloměr podle krku a límce
  const N = 40,
    K = 10,
    R = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * 6.2832;
    let r = 0.06 * m;
    for (const [x, y, z] of T) {
      if (Math.abs(y - yk - 0.012 * m) > 0.03 * m) continue;
      const d = Math.hypot(x - ox, z),
        u = Math.atan2(z, x - ox) - a;
      if (d < 0.1 * m && Math.cos(u) > 0.92) r = Math.max(r, d);
    }
    R.push(r);
  }
  const bod = (i, j) => {
    const a = (i / N) * 6.2832,
      n = N,
      r = (R[(i + n - 1) % n] + R[i % n] * 2 + R[(i + 1) % n]) / 4,
      b = (j / K) * 6.2832,
      c = Math.cos(a),
      // záhyby: tloušťka se po obvodu lehce vlní
      t = m * (0.017 + 0.0025 * Math.sin(a * 5) + 0.004 * Math.max(0, c)),
      v = m * (0.036 + 0.003 * Math.sin(a * 3 + 1)),
      q = r + t * 0.7 + t * Math.cos(b) - 0.25 * v * Math.sin(b);
    return [ox + c * q, yk - 0.016 * m * c + v * Math.sin(b), Math.sin(a) * q];
  };
  for (let i = 0; i < N; i++)
    for (let j = 0; j < K; j++) ctyr(bod(i, j), bod(i, j + 1), bod(i + 1, j + 1), bod(i + 1, j), (i >> 2) & 1);
  // ---- cípy: visí z omotávky, leží na hrudníku a od něj dolů splývají rovně
  for (const s of [-1, 1]) {
    const L = (s < 0 ? 0.4 : 0.34) * m,
      n = 20,
      w = 0.036 * m,
      y0 = yk - 0.03 * m,
      X = [];
    for (let i = 0; i <= n; i++) {
      const y = y0 - (L * i) / n,
        z = s * m * (0.044 + 0.012 * Math.min(1, i / 6)),
        x = Math.max(predek(y, z - w * 0.7), predek(y, z), predek(y, z + w * 0.7)) + 0.012 * m;
      X.push(i ? Math.max(x, X[i - 1] - 0.004 * m) : Math.max(x, ox + R[0] + 0.012 * m));
    }
    const tv = (i, k, z_) => {
        const u = Math.min(n, i),
          x = (X[Math.max(0, u - 1)] + X[u] * 2 + X[Math.min(n, u + 1)]) / 4,
          z = s * m * (0.044 + 0.012 * Math.min(1, u / 6)) + z_ * w;
        // příčně mírně vypouklé
        return [x + (k ? 0.011 * m : 0) - 0.006 * m * z_ * z_, y0 - (L * i) / n, z];
      },
      H = [-1, -0.5, 0, 0.5, 1];
    for (let i = 0; i < n; i++) {
      const k = (i >> 2) & 1;
      for (let j = 0; j < 4; j++) {
        ctyr(tv(i, 1, H[j]), tv(i + 1, 1, H[j]), tv(i + 1, 1, H[j + 1]), tv(i, 1, H[j + 1]), k);
        ctyr(tv(i, 0, H[j + 1]), tv(i + 1, 0, H[j + 1]), tv(i + 1, 0, H[j]), tv(i, 0, H[j]), k);
      }
      ctyr(tv(i, 0, -1), tv(i + 1, 0, -1), tv(i + 1, 1, -1), tv(i, 1, -1), k);
      ctyr(tv(i, 1, 1), tv(i + 1, 1, 1), tv(i + 1, 0, 1), tv(i, 0, 1), k);
    }
    // třásně
    for (let j = 0; j < 9; j++) {
      const z = -0.94 + j * 0.235,
        a = tv(n, 1, z - 0.07),
        b = tv(n, 1, z + 0.07),
        d = 0.03 * m;
      ctyr(a, [a[0], a[1] - d, a[2]], [b[0], b[1] - d, b[2]], b, 1);
    }
  }
  const G_ = geo(o.p, { col: o.c }),
    n = o.p.length / 3;
  // celá patří k trupu: žádná noha, paže ani hlava
  G_.setAttribute('va', new THREE.BufferAttribute(new Uint8Array(n * 4), 4, true));
  G_.setAttribute('vb', new THREE.BufferAttribute(new Uint8Array(n * 4), 4, true));
  return G_;
}
// šála se veze na stejné póze jako tělo, nic se nepočítá navíc
function salaNa(p) {
  const t = p.children.find(q => q.poz),
    typ = TYPY(p.typ),
    z = (salG[typ] ??= salaTvar(typ)),
    g = new THREE.BufferGeometry();
  for (const k in z.attributes) g.setAttribute(k, z.attributes[k]);
  ['iA', 'iB', 'iC', 'iD', 'iE', 'iF'].forEach((k, i) =>
    g.setAttribute(k, new THREE.InterleavedBufferAttribute(t.poz, 4, i * 4)),
  );
  salM ??= {};
  const M = (salM[typ] ??= (() => {
      const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: 2 });
      m.onBeforeCompile = q => {
        q.uniforms.kk = t.kk;
        q.uniforms.kz = t.kz;
        q.vertexShader = q.vertexShader
          .replace('#include <common>', '#include <common>\n' + OHYB)
          .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvec3 pp=position;postoj(pp,objectNormal);')
          .replace('#include <begin_vertex>', 'vec3 transformed=pp;');
      };
      m.customProgramCacheKey = () => 'sala1';
      return m;
    })()),
    q = new THREE.InstancedMesh(g, M, 1);
  q.setMatrixAt(0, new THREE.Matrix4());
  q.frustumCulled = false;
  p.add(q);
  return q;
}
