// ---------- načtení ----------
const POSTAV_T = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]; // typy postav z postavy.py
async function stahni() {
  const f = [
      'data.json',
      'ao.jpg',
      'o00.jpg',
      'o10.jpg',
      'o01.jpg',
      'o11.jpg',
      'postavy.json',
      'vozy.json',
      'vozy.webp',
      'vozy_m.webp',
      ...POSTAV_T.map(t => 't' + t + '.webp'),
      'vozy2.webp',
      'vozy2_m.webp',
      'vozy3.webp',
      'vozy3_m.webp',
      'mraky.webp',
    ],
    CELKEM = 13.3e6;
  let mam = 0;
  const b = await Promise.all(
    f.map(async u => {
      const r = await fetch(u);
      if (!r.ok) throw Error(u + ' ' + r.status);
      const c = [],
        rd = r.body.getReader();
      for (;;) {
        const { done, value } = await rd.read();
        if (done) break;
        c.push(value);
        mam += value.length;
        $('np').value = Math.min(98, (mam / CELKEM) * 100);
      }
      return new Blob(c);
    }),
  );
  const tex = [];
  for (const x of b.slice(1, 6)) tex.push(await obrTex(x, tex.length ? 2048 : 1024));
  const kr = async (x, lin) => {
    const im = await createImageBitmap(x, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    let z = im;
    if (mobil) {
      z = document.createElement('canvas');
      z.width = im.width / 2;
      z.height = im.height / 2;
      z.getContext('2d').drawImage(im, 0, 0, z.width, z.height);
    }
    const t = new THREE.Texture(z);
    t.flipY = false;
    if (!lin) t.encoding = THREE.sRGBEncoding;
    t.anisotropy = Math.min(8, ren.capabilities.getMaxAnisotropy());
    t.needsUpdate = true;
    return t;
  };
  {
    const t = (texMr = new THREE.Texture(await createImageBitmap(b[b.length - 1], { premultiplyAlpha: 'none', colorSpaceConversion: 'none', imageOrientation: 'flipY' })));
    t.flipY = false;
    t.wrapS = THREE.RepeatWrapping;
    t.generateMipmaps = false;
    t.minFilter = THREE.LinearFilter;
    t.needsUpdate = true;
  }
  const po = {};
  await Promise.all(POSTAV_T.map(async (t, i) => (po[t] = await kr(b[10 + i]))));
  const bin = async x => new Blob([Uint8Array.from(atob(JSON.parse(await x.text())), c => c.charCodeAt(0))]);
  await postavyNacti(await bin(b[6]), po);
  const vz = b.slice(10 + POSTAV_T.length);
  await vozyNacti(
    await bin(b[7]),
    { '': await kr(b[8]), 2: await kr(vz[0]), 3: await kr(vz[2]) },
    { '': await kr(b[9], 1), 2: await kr(vz[1], 1), 3: await kr(vz[3], 1) },
  );
  return [JSON.parse(await b[0].text()), tex];
}
async function obrTex(x, k) {
  const u = URL.createObjectURL(x),
    im = new Image();
  im.src = u;
  await im.decode();
  let z = im;
  if (mobil && k > 1024) {
    z = document.createElement('canvas');
    z.width = z.height = 1536;
    z.getContext('2d').drawImage(im, 0, 0, 1536, 1536);
  }
  const t = new THREE.Texture(z);
  t.encoding = THREE.sRGBEncoding;
  t.anisotropy = ren.capabilities.getMaxAnisotropy();
  t.needsUpdate = true;
  URL.revokeObjectURL(u);
  return t;
}
// ostřejší dlaždice se dotahují za běhu, od středu obce
const dlazd = {},
  cas_ = { value: 0 },
  vitr = { value: klid ? 0 : 1 };
let texAO, sumT, texMr;
function platno(w, h, f, sr = 1) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  f(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  if (sr) t.encoding = THREE.sRGBEncoding;
  return t;
}
let sd = 7;
const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
const bajty = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
function vyskaT(x, z) {
  const a = Math.min(D.W - 0.01, Math.max(0, x + D.W / 2)) / D.S,
    b = Math.min(D.H - 0.01, Math.max(0, z + D.H / 2)) / D.S,
    i = a | 0,
    j = b | 0,
    u = a - i,
    v = b - j,
    g = D.gx,
    p = T[j * g + i],
    q = T[j * g + i + 1],
    r = T[j * g + g + i],
    s = T[j * g + g + i + 1];
  return u + v <= 1 ? p + u * (q - p) + v * (r - p) : s + (1 - u) * (r - s) + (1 - v) * (q - s);
}
const geo = (pos, o = {}) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  if (o.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(o.uv, 2));
  if (o.col) g.setAttribute('color', new THREE.Float32BufferAttribute(o.col, o.n || 3));
  if (o.ix) g.setIndex(o.ix);
  if (o.no && o.no.length == pos.length) g.setAttribute('normal', new THREE.Float32BufferAttribute(o.no, 3));
  else g.computeVertexNormals();
  return g;
};
