// ---------- načtení ----------
const POSTAV_T = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]; // typy postav z postavy.py
const VOZY_A = ['', '2', '3', '4', '5']; // atlasy vozidel z vozy_typy.py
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
      ...POSTAV_T.map(t => 't' + t + '.webp'),
      't4n.webp', // záhyby hráčova oblečení
      ...VOZY_A.flatMap(a => ['vozy' + a + '.webp', 'vozy' + a + '_m.webp']),
    ],
    CELKEM = 13.2e6;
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
  const dej = n => b[f.indexOf(n)],
    po = {};
  await Promise.all(POSTAV_T.map(async t => (po[t] = await kr(dej('t' + t + '.webp')))));
  po['4n'] = await kr(dej('t4n.webp'), 1);
  const bin = async x => new Blob([Uint8Array.from(atob(JSON.parse(await x.text())), c => c.charCodeAt(0))]);
  await postavyNacti(await bin(b[6]), po);
  const vt = {},
    vm = {};
  await Promise.all(
    VOZY_A.map(async a => {
      vt[a] = await kr(dej('vozy' + a + '.webp'));
      vm[a] = await kr(dej('vozy' + a + '_m.webp'), 1);
    }),
  );
  await vozyNacti(await bin(b[7]), vt, vm);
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
let texAO, sumT;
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
