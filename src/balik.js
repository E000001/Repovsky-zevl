// ---------- rozbalení modelů: opak tools/zabal.mjs, bez podpory prohlížeče a bez čekání ----------
// deflate bez hlavičky; n je délka výsledku
function inflate(s, n) {
  const o = new Uint8Array(n),
    strom = L => {
      const c = new Uint16Array(16),
        z = new Uint16Array(16),
        t = new Uint16Array(L.length);
      for (const l of L) if (l) c[l]++;
      for (let i = 1; i < 15; i++) z[i + 1] = z[i] + c[i];
      L.forEach((l, i) => l && (t[z[l]++] = i));
      return [c, t];
    },
    rada = (p, k) => {
      // základ a počet bitů navíc pro délky a vzdálenosti
      const b = [],
        e = [];
      for (let i = 0, a = p; i < 30; i++) {
        e.push(i < k ? 0 : (i / k - 1) | 0);
        b.push(a);
        a += 1 << e[i];
      }
      return [b, e];
    },
    [dB, dE] = rada(3, 4),
    [vB, vE] = rada(1, 2);
  dE[28] = 0;
  dB[28] = 258;
  let p = 0,
    w = 0,
    bity = 0,
    kolik = 0;
  const cti = k => {
      while (kolik < k) {
        bity |= s[p++] << kolik;
        kolik += 8;
      }
      const v = bity & ((1 << k) - 1);
      bity >>>= k;
      kolik -= k;
      return v;
    },
    znak = ([c, t]) => {
      for (let l = 1, k = 0, a = 0, i = 0; l < 16; l++) {
        k |= cti(1);
        if (k - c[l] < a) return t[i + k - a];
        i += c[l];
        a = (a + c[l]) << 1;
        k <<= 1;
      }
      throw Error('vadný balík');
    };
  for (let konec = 0; !konec;) {
    konec = cti(1);
    const d = cti(2);
    if (!d) {
      kolik = bity = 0;
      const l = s[p] | (s[p + 1] << 8);
      o.set(s.subarray(p + 4, p + 4 + l), w);
      p += 4 + l;
      w += l;
      continue;
    }
    let A, B;
    if (d == 1) {
      A = strom(Array.from({ length: 288 }, (_, i) => (i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8)));
      B = strom(Array(30).fill(5));
    } else {
      const a = cti(5) + 257,
        b = cti(5) + 1,
        c = cti(4) + 4,
        Q = Array(19).fill(0),
        L = [];
      for (let i = 0; i < c; i++) Q[[16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15][i]] = cti(3);
      const T = strom(Q);
      while (L.length < a + b) {
        const v = znak(T);
        if (v < 16) L.push(v);
        else
          for (let v0 = v == 16 ? L[L.length - 1] : 0, i = v == 16 ? 3 + cti(2) : v == 17 ? 3 + cti(3) : 11 + cti(7); i--;)
            L.push(v0);
      }
      A = strom(L.slice(0, a));
      B = strom(L.slice(a));
    }
    for (let v; (v = znak(A)) != 256;) {
      if (v < 256) {
        o[w++] = v;
        continue;
      }
      const l = dB[v - 257] + cti(dE[v - 257]),
        q = znak(B),
        z = w - vB[q] - cti(vE[q]);
      for (let i = 0; i < l; i++) o[w++] = o[z + i];
    }
  }
  return o;
}
// obsah postavy.json nebo vozy.json na binární soubor z modely/*.py; bere i nezabalený base64
function rozbal(j) {
  if (typeof j == 'string') return bajty(j).buffer;
  const { n, k, z } = j,
    S = inflate(
      bajty(z),
      k.reduce((a, [, p, d, c]) => a + p * c * (d > 1 ? 2 : 1), 0),
    ),
    o = new Uint8Array(n),
    V = new DataView(o.buffer);
  let w = 0;
  for (const [a, p, d, c, ...M] of k) {
    if (!d) o.set(S.subarray(w, (w += p * c)), a);
    else
      for (let e = 0; e < c; e++) {
        let m = 0;
        for (let i = 0; i < p; i++) {
          const x = a + (i * c + e) * (d == 3 ? 4 : d);
          if (d == 1) V.setUint8(x, (m = (m + S[w + i]) & 255));
          else {
            const r = S[w + i] | (S[w + p * c + i] << 8);
            m = (m + ((r >> 1) ^ -(r & 1))) & 65535;
            if (d == 2) V.setUint16(x, m, true);
            else V.setFloat32(x, M[e * 2] + m * M[e * 2 + 1], true);
          }
        }
        w += p;
      }
    if (d > 1) w += p * c;
  }
  return o.buffer;
}
