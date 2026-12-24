// ---------- dětské oblečení: střihy odvozené z těl kluka (10) a holky (11), bez dalších dat a bez kreslení navíc ----------
// Nové látky v materiálu postavy: 11 holá kůže, 12 proužky, 13 látka vršku bez textury.
const DET_STRIHY = [0, 1, 2, 3, 4, 5, 6].map(o => ({
  pruh: o == 1 || o == 5,
  krat: o == 2 || o == 5,
  rukav: o == 3 || o == 6,
  kapuce: o == 3,
  sukne: o == 4,
  raglan: o == 6,
}));
function detStrih(typ, lod, o) {
  return (postS[24 * o + typ * 2 + lod] ??= (() => {
    const z = (postS[typ * 2 + lod] ??= postavaG(typ, lod)),
      s = DET_STRIHY[o],
      kl_ = postH[typ].kl,
      p = [...z.attributes.position.array],
      n = [...z.attributes.normal.array],
      u = [...z.attributes.uv.array],
      w = [...z.attributes.va.data.array],
      mt = i => w[i * 8 + 6];
    let I = [...z.index.array];
    // nový vrchol na hraně i–j
    const mezi = (i, j, k) => {
      const e = p.length / 3;
      for (const [A, d] of [
        [p, 3],
        [n, 4],
        [u, 2],
        [w, 8],
      ])
        for (let q = 0; q < d; q++) {
          const v = A[i * d + q] + (A[j * d + q] - A[i * d + q]) * k;
          A.push(A == p ? v : Math.round(v));
        }
      return e;
    };
    // rovný střih: část sítě, kde je f záporné, dostane látku m; vrátí její vrcholy
    const strih = (jen, f, m) => {
      const J = [],
        N = new Map(),
        dolu = new Set(),
        bod = (i, j) => {
          const k = i < j ? i + ',' + j : j + ',' + i;
          if (!N.has(k)) {
            const a = f(i),
              t = a / (a - f(j));
            N.set(k, [mezi(i, j, t), mezi(i, j, t)]);
          }
          return N.get(k);
        };
      for (let t = 0; t < I.length; t += 3) {
        const T = [I[t], I[t + 1], I[t + 2]];
        if (!T.every(jen)) {
          J.push(...T);
          continue;
        }
        const D_ = T.map(i => f(i) < 0),
          c = D_.filter(Boolean).length;
        if (c == 3) T.forEach(i => dolu.add(i));
        if (c % 3 == 0) {
          J.push(...T);
          continue;
        }
        // osamocený vrchol a na opačné straně dva
        const k = D_.findIndex(q => q == (c == 1)),
          [a, b, d] = [T[k], T[(k + 1) % 3], T[(k + 2) % 3]],
          B = bod(a, b),
          E = bod(a, d),
          x = c == 1 ? 1 : 0,
          y = 1 - x;
        J.push(a, B[x], E[x], B[y], b, d, B[y], d, E[y]);
        for (const i of c == 1 ? [a, B[1], E[1]] : [b, d, B[1], E[1]]) dolu.add(i);
      }
      I = J;
      for (const i of dolu) w[i * 8 + 6] = m;
      return [...dolu];
    };
    // zúžení nebo rozšíření kolem osy končetiny
    const kolem = (V, k) => {
      const O = V.map(i => {
        let x = 0,
          q = 0,
          c = 0;
        for (const j of V)
          if (p[j * 3 + 2] * p[i * 3 + 2] > 0 && Math.abs(p[j * 3 + 1] - p[i * 3 + 1]) < 0.05) {
            x += p[j * 3];
            q += p[j * 3 + 2];
            c++;
          }
        return [x / c, q / c];
      });
      V.forEach((i, e) => {
        const r = k(p[i * 3 + 1]);
        p[i * 3] = O[e][0] + (p[i * 3] - O[e][0]) * r;
        p[i * 3 + 2] = O[e][1] + (p[i * 3 + 2] - O[e][1]) * r;
      });
    };
    if (s.krat) {
      const y = kl_[3] + 0.05;
      const V = strih(
        i => mt(i) == 2,
        i => p[i * 3 + 1] - y,
        11,
      );
      kolem(V, () => 0.76);
      // horní okraj lýtka zajede do nohavice
      for (const i of V) if (p[i * 3 + 1] > y - 1e-3) p[i * 3 + 1] += 0.05;
    }
    if (s.rukav) {
      const y = kl_[7] - 0.22,
        h = kl_[9] - 0.12,
        V = strih(
          i => mt(i) == 3 && w[i * 8 + 4] > 128,
          i => y - p[i * 3 + 1],
          s.raglan ? 14 : 13,
        );
      kolem(V, q => 1 + 0.24 * hla((h - q) / 0.08));
    }
    if (s.pruh) for (let i = 0; i < w.length / 8; i++) if (mt(i) == 1) w[i * 8 + 6] = 12;
    if (s.raglan)
      strih(
        i => mt(i) == 1,
        i => 0.42 * 255 - w[i * 8 + 4],
        14,
      );
    const g = avSkladacka(),
      PI = Math.PI;
    if (s.kapuce)
      // složená kapuce kolem krku
      g.sit(
        15,
        8,
        (i, j) => {
          const a = (i / 14 - 0.5) * 4.3,
            c = Math.cos(a / 2.15 / 2) ** 2,
            b = (j / 8) * 2 * PI,
            r = 0.014 + 0.03 * c,
            R = 0.088 + 0.02 * c + r * Math.cos(b);
          return [
            kl_[10] - 0.012 - Math.cos(a) * R,
            kl_[9] + 0.095 - 0.03 * (1 - c) + r * 1.35 * Math.sin(b) - 0.02 * c * Math.max(0, Math.cos(b)),
            Math.sin(a) * R,
            [0, 0, 0, 0, 0, 0, 0, 0],
          ];
        },
        0,
        false,
        true,
      );
    if (s.sukne) {
      // stehna pod sukní se nekreslí, při běhu by prolézala ven
      const stehno = i => mt(i) == 2 && p[i * 3 + 1] > kl_[3] + 0.15;
      I = I.filter((_, i) => ![0, 1, 2].every(q => stehno(I[i - (i % 3) + q])));
      let x0 = 9,
        x1 = -9,
        zz = 0;
      const y0 = kl_[5] + 0.1;
      for (let i = 0; i < w.length / 8; i++)
        if ((mt(i) == 1 || mt(i) == 2) && w[i * 8 + 4] < 20 && Math.abs(p[i * 3 + 1] - y0) < 0.08) {
          x0 = Math.min(x0, p[i * 3]);
          x1 = Math.max(x1, p[i * 3]);
          zz = Math.max(zz, Math.abs(p[i * 3 + 2]));
        }
      g.sit(
        32,
        8,
        (i, j) => {
          const a = (-i / 32) * 2 * PI,
            t = j / 7,
            y = y0 - t * (y0 - kl_[3] - 0.09),
            k = 1.05 + 0.4 * t ** 1.2 + 0.035 * t * Math.cos(8 * a);
          return [
            (x0 + x1) / 2 + ((x1 - x0) / 2) * k * Math.cos(a),
            y,
            zz * (1.02 + (k - 1.05) * 0.8) * Math.sin(a),
            [255 * hla((kl_[5] - y) / 0.26), 0, 0, 0, 0, 0, 0, 255],
          ];
        },
        0,
        true,
      );
    }
    const o0 = p.length / 3;
    if (g.i.length) {
      p.push(...g.p);
      for (const v of g.w) {
        const q = v.map(Math.round);
        q[6] = 13;
        w.push(...q);
      }
      for (let i = 0; i < g.c.length; i++) u.push(0, 0);
      const N = avNormaly(g);
      for (let i = 0; i < N.length; i += 3) n.push(...[0, 1, 2].map(q => Math.round(N[i + q] * 127)), 0);
      for (const i of g.i) I.push(i + o0);
    }
    const G = new THREE.BufferGeometry(),
      b = new THREE.InterleavedBuffer(new Uint8Array(w), 8);
    G.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3));
    G.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(n), 4, true));
    G.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(u), 2, true));
    G.setAttribute('va', new THREE.InterleavedBufferAttribute(b, 4, 0, true));
    G.setAttribute('vb', new THREE.InterleavedBufferAttribute(b, 4, 4, true));
    G.setIndex(new THREE.BufferAttribute(new Uint16Array(I), 1));
    return G;
  })());
}
// dítě z postava() převlékne do střihu o; počet kreslení se nemění
function detOblec(g, o) {
  if (!o) return g;
  const m = g.children[0],
    t = TYPY(g.typ),
    G = m.geometry,
    z = detStrih(t, G.index === postS[t * 2]?.index ? 0 : 1, o);
  for (const k in z.attributes) G.setAttribute(k, z.attributes[k]);
  G.setIndex(z.index);
  return g;
}
