// ---------- načtení ----------
const POSTAV_T = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]; // typy postav z postavy.py
const VOZY_A = ['', '2', '3', '4', '5']; // atlasy vozidel z vozy_typy.py
// Nejdřív obec (terén, snímky), lidé a auta se dotahují za ní s nižší prioritou.
const SOUB = [
  ['data.json', 'ao.jpg', 'o00.jpg', 'o10.jpg', 'o01.jpg', 'o11.jpg', 'mraky.webp'],
  ['postavy.json', 'vozy.json', ...VOZY_A.flatMap(a => [`vozy${a}.webp`, `vozy${a}_m.webp`]), ...POSTAV_T.map(t => 't' + t + '.webp'), 't4n.webp'],
];
let nacMam = 0;
// ukazatel: stahování 0 až 70 %, stavba 70 až 100 %
const nacUkaz = (p, t) => {
  if (!$('np')) return;
  $('np').value = Math.max($('np').value, p);
  if (t) $('nt').textContent = t;
};
// pustí prohlížeč ke slovu, aby se ukazatel pohnul; ve skryté kartě nečeká na snímek
const dech = (p, t) => {
  nacUkaz(p, t);
  return new Promise(ok => {
    const z = setTimeout(ok, 120);
    requestAnimationFrame(() =>
      setTimeout(() => {
        clearTimeout(z);
        ok();
      }),
    );
  });
};
const stahniSoubory = (f, pri) =>
  Promise.all(
    f.map(async u => {
      for (let pokus = 0; ; pokus++) {
        let cast = 0;
        try {
          const r = await fetch(u, { priority: pri });
          if (!r.ok) throw Error(u + ' ' + r.status);
          const c = [],
            rd = r.body.getReader();
          for (;;) {
            const { done, value } = await rd.read();
            if (done) break;
            c.push(value);
            cast += value.length;
            nacMam += value.length;
            nacUkaz(Math.min(70, (nacMam / 12.9e6) * 70));
          }
          return new Blob(c);
        } catch (e) {
          nacMam -= cast;
          if (pokus > 1) throw e;
          await new Promise(o => setTimeout(o, 600 * (pokus + 1)));
        }
      }
    }),
  );
async function stahniObec() {
  const b = await stahniSoubory(SOUB[0], 'high');
  const tex = [];
  tex.push(...(await Promise.all(b.slice(1, 6).map((x, i) => obrTex(x, i ? 2048 : 1024)))));
  const t = (texMr = new THREE.Texture(await createImageBitmap(b[6], { premultiplyAlpha: 'none', colorSpaceConversion: 'none', imageOrientation: 'flipY' })));
  t.flipY = false;
  t.wrapS = THREE.RepeatWrapping;
  t.generateMipmaps = false;
  t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return [JSON.parse(await b[0].text()), tex];
}
async function stahniLidi(slib) {
  const b = await slib;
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
  const dej = n => b[SOUB[1].indexOf(n)],
    po = {},
    vt = {},
    vm = {};
  await Promise.all([
    ...POSTAV_T.map(async t => (po[t] = await kr(dej('t' + t + '.webp')))),
    ...VOZY_A.map(async a => {
      vt[a] = await kr(dej('vozy' + a + '.webp'));
      vm[a] = await kr(dej('vozy' + a + '_m.webp'), 1);
    }),
  ]);
  po['4n'] = await kr(dej('t4n.webp'), 1); // záhyby hráčova oblečení
  const bin = async x => new Blob([bajty(JSON.parse(await x.text()))]);
  await postavyNacti(await bin(dej('postavy.json')), po);
  await vozyNacti(await bin(dej('vozy.json')), vt, vm);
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
const bajty = s => {
  const a = atob(s),
    b = new Uint8Array(a.length);
  for (let i = 0; i < a.length; i++) b[i] = a.charCodeAt(i);
  return b;
};
// přeloží shadery všech materiálů najednou a počká, až je ovladač dokončí; stránka mezitím nezamrzne
async function shadery(p0, p1) {
  ren.compile(scene, cam);
  const gl = ren.getContext(),
    e = gl.getExtension('KHR_parallel_shader_compile');
  if (!e) return dech(p1);
  const P = ren.info.programs.map(q => q.program),
    n = P.length,
    t = performance.now();
  while (P.length && performance.now() - t < 12000) {
    for (let i = P.length; i--; ) if (gl.getProgramParameter(P[i], e.COMPLETION_STATUS_KHR)) P.splice(i, 1);
    await dech(p0 + (p1 - p0) * (1 - P.length / n));
  }
}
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
