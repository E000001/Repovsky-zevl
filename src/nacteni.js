// ---------- načtení ----------
const POSTAV_T = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]; // typy postav z postavy.py
const VOZY_A = ['', '2', '3', '4', '5']; // atlasy vozidel z vozy_typy.py
// Nejdřív obec (terén, hrubé snímky p), lidé a auta se dotahují za ní s nižší prioritou.
// Ostřejší snímky o, dlaždice h a hlasy až za běhu hry: dotahni() a dlazdice(). Bez nich hra běží dál.
const SOUB = [
  ['data.json', 'ao.webp', 'p00.webp', 'p10.webp', 'p01.webp', 'p11.webp', 'mraky.webp'],
  [
    'postavy.json',
    'vozy.json',
    ...VOZY_A.flatMap(a => [`vozy${a}.webp`, `vozy${a}_m.webp`]),
    ...POSTAV_T.map(t => 't' + t + '.webp'),
    't4n.webp',
  ],
];
// kolik bajtů se stáhne před startem, hlídá tests/stahovani.cjs
const NAC_B = 6.16e6;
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
const mb = n => (n / 1e6).toLocaleString('cs', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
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
            if ($('nmb')) $('nmb').textContent = mb(Math.min(nacMam, NAC_B)) + ' z ' + mb(NAC_B) + ' MB';
            nacUkaz(Math.min(70, (nacMam / NAC_B) * 70));
          }
          return new Blob(c);
        } catch (e) {
          nacMam -= cast;
          // bez obrázku se obejde, místo něj bude šedá plocha; bez dat ne
          if (pokus > 1) {
            if (pri == 'low' && u.endsWith('.webp')) return null;
            throw e;
          }
          await new Promise(o => setTimeout(o, 600 * (pokus + 1)));
        }
      }
    }),
  );
async function stahniObec(b) {
  const tex = [];
  tex.push(...(await Promise.all(b.slice(1, 6).map((x, i) => obrTex(x, 1024)))));
  const t = (texMr = new THREE.Texture(
    await createImageBitmap(b[6], { premultiplyAlpha: 'none', colorSpaceConversion: 'none', imageOrientation: 'flipY' }),
  ));
  t.flipY = false;
  t.wrapS = THREE.RepeatWrapping;
  t.generateMipmaps = false;
  t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return [JSON.parse(await b[0].text()), tex];
}
// textura postavy nebo vozidla; chybějící obrázek nahradí šedá plocha
async function obrPostavy(x, lin, zmensit = mobil) {
  x ??= await new Promise(ok => {
    const c = document.createElement('canvas');
    c.width = c.height = 2;
    c.getContext('2d').fillStyle = lin ? '#000' : '#8a8a8a';
    c.getContext('2d').fillRect(0, 0, 2, 2);
    c.toBlob(ok);
  });
  const im = await createImageBitmap(x, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  let z = im;
  if (zmensit) {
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
}
// jemná postava typu t: síť, textura a záhyby; vrátí true, když je připravená
const detCeka = {};
function nactiDetail(t) {
  return (detCeka[t] ??= (async () => {
    try {
      const [a, m, n] = await Promise.all(
        ['.json', '.webp', 'n.webp'].map(async e => {
          const r = await fetch('d' + t + e);
          if (!r.ok) throw Error('d' + t + e + ' ' + r.status);
          return r.blob();
        }),
      );
      const b = rozbal(JSON.parse(await a.text())),
        k = new DataView(b).getUint32(0, true),
        h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, k)))[t].l[0];
      postDn[t] = { b, o: 4 + k, h, map: await obrPostavy(m, 0, false), nm: await obrPostavy(n, 1, false) };
      return true;
    } catch (e) {
      // bez ní zůstane běžná postava, příště se to zkusí znovu
      delete detCeka[t];
      return false;
    }
  })());
}
// telefon po zavření editoru jemné postavy pustí z paměti
function zahodDetail() {
  for (const t in postDn) {
    const q = postDn[t];
    q.map.dispose();
    q.nm.dispose();
    postM['d' + t]?.dispose();
    delete postM['d' + t];
    delete postDn[t];
    delete detCeka[t];
  }
  postS.length = Math.min(postS.length, 1000);
  for (const k in avTela) if (k >= 1000) delete avTela[k];
}
async function stahniLidi(slib) {
  const b = await slib;
  const dej = n => b[SOUB[1].indexOf(n)],
    po = {},
    vt = {},
    vm = {};
  await Promise.all([
    ...POSTAV_T.map(async t => (po[t] = await obrPostavy(dej('t' + t + '.webp')))),
    ...VOZY_A.map(async a => {
      vt[a] = await obrPostavy(dej('vozy' + a + '.webp'));
      vm[a] = await obrPostavy(dej('vozy' + a + '_m.webp'), 1);
    }),
  ]);
  po['4n'] = await obrPostavy(dej('t4n.webp'), 1); // záhyby hráčova oblečení
  const bin = async x => rozbal(JSON.parse(await x.text()));
  postavyNacti(await bin(dej('postavy.json')), po);
  await dech(74);
  vozyNacti(await bin(dej('vozy.json')), vt, vm);
}
// po startu, jedno po druhém: ostřejší snímky obce, potom hlasy. Co chybí, zůstane hrubé nebo němé.
const usetri = () => !!navigator.connection?.saveData;
async function dotahni(tex) {
  const N = ['o00', 'o10', 'o01', 'o11'];
  for (let i = 0; i < 4 && !usetri(); i++)
    try {
      const r = await fetch(N[i] + '.webp', { priority: 'low' });
      if (!r.ok) throw Error(N[i] + ' ' + r.status);
      const n = await obrTex(await r.blob(), 2048),
        t = tex[i];
      // jiný rozměr potřebuje novou texturu na kartě, objekt zůstává, ať o výměně nemusí nikdo vědět
      t.dispose();
      t.image = n.image;
      t.needsUpdate = true;
      ren.initTexture(t);
      // nahrání do karty chvíli trvá, další až za okamžik
      await new Promise(ok => setTimeout(ok, 400));
    } catch (e) {
      console.warn(e);
    }
  if (!usetri()) await grafNacti();
  if (!usetri()) recNacti();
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
    for (let i = P.length; i--;) if (gl.getProgramParameter(P[i], e.COMPLETION_STATUS_KHR)) P.splice(i, 1);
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
    k = korB && korB[j * (g - 1) + i];
  if (k) return korCti(korY, k - 1, u, v);
  const p = T[j * g + i],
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
