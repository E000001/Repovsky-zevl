// ---------- denní režim obce: rozsvícená okna, směny v halách, děti ze školy. Nikdo se nepřidává, jen se mění, kde kdo je ----------
// podíl domácností, kde se svítí: [hodina, podíl]
const OKNA = [
    [0, 0.06],
    [4.5, 0.05],
    [6, 0.5],
    [8, 0.35],
    [18, 0.45],
    [20.5, 0.85],
    [21.8, 0.7],
    [23, 0.2],
    [24, 0.06],
  ],
  okna_ = { value: 1 },
  // Radnice má otevřeno do jedenácti
  radO_ = { value: 0 };
function oknaPodil(h) {
  const j = Math.max(
      1,
      OKNA.findIndex(q => q[0] > h),
    ),
    [a, b] = [OKNA[j - 1], OKNA[j]];
  return a[1] + ((b[1] - a[1]) * (h - a[0])) / (b[0] - a[0]);
}
// domy (podle barvy) a jejich patra zhasínají postupně, ne celá obec naráz
function oknaInit() {
  const f = matDum.onBeforeCompile;
  matDum.onBeforeCompile = q => {
    f(q);
    Object.assign(q.uniforms, { okna: okna_, radO: radO_ });
    q.vertexShader = q.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vPo;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPo=position.xz;');
    q.fragmentShader = q.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vPo;uniform float okna,radO;')
      .replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance*=step(fract(sin(dot(floor(vColor.rgb*64.+.5),vec3(12.99,78.23,37.72))+floor(vw.y/2.9)*4.7)*437.58),distance(vPo,vec2(83.,-30.))<16.?radO:okna);',
      );
  };
}
// domy ze stavby.js mají okna z hranolů: sklo, záclonu a zimní zahradu poznáme podle barvy.
// Každý vrchol skla dostane sílu světla a náhodu svého okna, ať se okno rozsvítí a zhasne celé.
function oknaStaveb(G) {
  const M = G.children.find(q => q.material?.vertexColors && !q.material.map),
    m = M?.material;
  if (!m) return;
  const p = M.geometry.attributes.position.array,
    c = M.geometry.attributes.color.array,
    a = new Uint8Array((c.length / 3) * 2),
    S = [
      ['#34424b', 1],
      ['#c9cfcd', 0.7],
      ['#9fb4bd', 0.35],
    ].map(([b, s]) => [barva(b), s * 255]);
  let nah = -1;
  for (let i = 0; i < c.length; i += 3) {
    const s = S.find(([b]) => Math.abs(b.r - c[i]) + Math.abs(b.g - c[i + 1]) + Math.abs(b.b - c[i + 2]) < 0.004);
    if (!s) nah = -1;
    else {
      if (nah < 0)
        nah =
          (Math.abs(Math.sin(Math.floor(p[i]) * 12.99 + Math.floor(p[i + 1]) * 78.23 + Math.floor(p[i + 2]) * 37.72)) * 437.58) %
          1;
      a[(i / 3) * 2] = s[1];
      a[(i / 3) * 2 + 1] = nah * 255;
    }
  }
  M.geometry.setAttribute('okn', new THREE.BufferAttribute(a, 2, true));
  m.onBeforeCompile = q => {
    Object.assign(q.uniforms, { okna: okna_, sviti });
    q.vertexShader = q.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 okn;varying vec2 vOk;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvOk=okn;');
    q.fragmentShader = q.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vOk;uniform float okna,sviti;')
      .replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,.72,.36)*vOk.x*sviti*.3*step(vOk.y,okna);',
      );
  };
}
// kreslené průčelí Radnice: svítí jen sklo, jediná modravá barva na obraze
function oknaRadnice(m) {
  m.onBeforeCompile = q => {
    Object.assign(q.uniforms, { radO: radO_, sviti });
    q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nuniform float radO,sviti;').replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
totalEmissiveRadiance+=vec3(1.,.72,.36)*sviti*.3*radO*step(diffuseColor.r*1.25,diffuseColor.b);`,
    );
  };
}
// směr k místu k po předpočítaných vzdálenostech
function smerPole(k, x, z, tx, tz) {
  const q = poBunka(x, z);
  if (q >= 0) {
    const P = pole(k);
    let m = P[q],
      o = 0;
    for (const e of [1, -1, PO.n, -PO.n, PO.n + 1, PO.n - 1, 1 - PO.n, -1 - PO.n])
      if (P[q + e] < m) {
        m = P[q + e];
        o = e;
      }
    if (o) {
      const w = q + o;
      tx = PO.x + ((w % PO.n) + 0.5) * PO.s;
      tz = PO.z + (Math.floor(w / PO.n) + 0.5) * PO.s;
    }
  }
  return Math.atan2(-(tz - z), tx - x);
}
// ---- směny: část chodců od Klenice jde ráno do hal, přes směnu je uvnitř a po ní se vrací
const HALA_PRACE = { x: 178, z: -553 };
function smenaKrok(p, i, t) {
  if (p.d != 'kraj2') return true;
  // [začátek, konec]; dva z devíti nechodí do práce vůbec
  const S = i % 9 > 6 ? null : i % 3 ? [6.4, 14.2] : [14, 22],
    h = hodina();
  if (!S) return true;
  const s = (t.sH ??= blizkoR(t, HALA_PRACE)[0]),
    dom = s > t.L / 2 ? -1 : 1;
  if (h >= S[0] && h < S[1]) {
    // kdo to nestihl, ještě dojde; jinak je uvnitř
    if (!p.prace && p.cesta && Math.abs(p.s - s) > 3 && h < S[0] + 0.6) p.k = s > p.s ? 1 : -1;
    else p.prace = 1;
  } else if (p.prace != 2 || h < S[0] - 1.2 || h >= S[0]) {
    if (p.prace) {
      p.prace = 0;
      p.s = s;
      p.k = dom;
      p.ux = p.uz = 0;
      p.rr = undefined;
    }
    p.cesta = h >= S[0] - 1.2 && h < S[0];
    if (p.cesta) {
      if (Math.abs(p.s - s) < 3) p.prace = 2;
      else p.k = s > p.s ? 1 : -1;
    }
  }
  return !p.prace;
}
// v noci je většina lidí doma
const doma = (p, i) => !p.jdes && !p.host && i % 5 > 0 && (hodina() >= 22.8 || hodina() < 5.3);
// ---- děti: větší ráno čekají na autobus, dopoledne jsou ve škole, po jedné přijdou ze zastávky, večer jdou všechny domů
const ZAST_D = [127.4, 22.6],
  DET_HRA = i => [88 + i * 1.6, -57 + (i % 2) * 2];
// vrátí null = hraje si jako vždy, false = není tu, jinak [kam x, z, rychlost, směr]
function diteRezim(p, i, dt) {
  const h = hodina(),
    skolak = i > 1,
    kde =
      h < 6.9 || h > 20.9
        ? 'doma'
        : skolak && h < 7.9
          ? 'zast'
          : skolak && h < 13
            ? 'skola'
            : h < 7.5
              ? 'doma'
              : h > 20.1
                ? 'domu'
                : 'hraje',
    drive = p.kde;
  p.kde = kde;
  const na = (x, z) => {
    p.x = x;
    p.z = z;
    p.tx = p.tz = undefined;
    p.zas = p.am = 0;
  };
  if (kde == 'doma' || kde == 'skola') return false;
  if (kde == 'zast') {
    if (drive != kde) na(ZAST_D[0] - i * 0.8, ZAST_D[1] + (i % 2) * 0.5);
    return [p.x, p.z, 0, Math.atan2(14, -9) + (i - 3) * 0.5];
  }
  if (kde == 'hraje') {
    if (drive == 'skola') {
      na(ZAST_D[0] - i * 0.9, ZAST_D[1]);
      p.pris = 1;
    } else if (drive && drive != kde) na(...DET_HRA(i));
    if (!p.pris) return null;
    if (k2(p.x, p.z, 90, -56) < 9) {
      p.pris = 0;
      return null;
    }
    return diteJdi(p, 'prol', 90, -56, 1.55 + i * 0.08, dt);
  }
  // domů se jde přes náves
  if (drive != kde) p.pris = p.pryc = 0;
  if (p.pryc) return false;
  if (k2(p.x, p.z, ...KAMLIDI.zvon.c) < 4) {
    p.pryc = 1;
    return false;
  }
  return diteJdi(p, 'zvon', ...KAMLIDI.zvon.c, 1.4 + i * 0.07, dt);
}
function diteJdi(p, k, x, z, v, dt) {
  // zaseknuté dítě se posune o buňku dál
  const s = smerPole(k, p.x, p.z, x, z),
    [c, n] = vpred(s);
  p.zas = p.lx === undefined || k2(p.x, p.z, p.lx, p.lz) > 0.4 ? ((p.lx = p.x), (p.lz = p.z), 0) : (p.zas || 0) + dt;
  if (p.zas > 2) {
    p.x += c * 1.2;
    p.z += n * 1.2;
    p.zas = 0;
  }
  return [p.x + c * 2, p.z + n * 2, v, null];
}
