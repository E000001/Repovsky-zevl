// ---------- zakázky pro obec: obědy, ztracený pes, úklid, fotky pro návrh, taxi, noční hlídka ----------
// Každá zakázka je objekt z: start(m), krok(dt, X, Z, m), stav, smer, rada, konec. Postavy jsou vymyšlené.
UKOLY.push(
  ['Obědy z Radnice', 'Kuchařka shání řidiče. Čtyři obědy, polévka se nesmí vylít.'],
  ['Kde je Bobík?', 'Paní na návsi se u Klenice zaběhl pes. Najdi ho a přiveď.'],
  ['Úklid u Klenice', 'Posbírej dvanáct odpadků na břehu a odnes je do koše.'],
  ['Fotky pro návrh', 'Architektka potřebuje pět míst vyfotit dnes i po úpravách.'],
  ['Taxi Řepov', 'Směna na čas. Kdo spěchá, kdo veze dort a kdo se chce dívat.'],
  ['Noční hlídka', 'Po setmění obejdi pět míst, ať je v obci klid.'],
);
const ODEMK = { 5: 0, 6: 2, 7: 4, 8: 6, 9: 8, 10: 11, 11: 0, 12: 2, 13: 4 },
  // v tomhle pořadí hra nabízí další krok
  PRIBEH = [5, 0, 6, 11, 1, 7, 12, 8, 9, 13, 10, 3, 2, 4],
  // pořadí v okně s úkoly; nový modul si své číslo přidá
  SEZNAM = [5, 6, 7, 8, 9, 10, 11, 12, 13, 0, 1, 2, 3, 4];
// focení porovnává dnešek s návrhem, bez návrhu nemá smysl
const nabizi = i => NAVRH || i != 8;
const dalsiCil = () => PRIBEH.find(i => nabizi(i) && !(postup.hv[i] > 0) && (ODEMK[i] || 0) <= povest()),
  zamceno = i => (ODEMK[i] || 0) > povest();
let zakA = null,
  rekv = null;
// rekvizity se postaví až s první zakázkou
function rekvInit() {
  if (rekv) return;
  rekv = new THREE.Group();
  scene.add(rekv);
  const I = new THREE.Matrix4(),
    mat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.85,
    }),
    tvar = f => {
      const o = { p: [], c: [] };
      f((...a) => dil(o, ...a, I));
      return geo(o.p, { col: o.c, no: o.no });
    },
    me = g => {
      const m = new THREE.Mesh(g, mat);
      m.castShadow = true;
      return m;
    };
  // pes
  const H = '#a8682f',
    B = '#f0e6d4',
    C = '#241a14',
    psik = new THREE.Group();
  psik.add(
    me(
      tvar(d => {
        d('s', H, 0, 0.42, 0, 0.36, 0.17, 0.155);
        d('s', H, 0.2, 0.44, 0, 0.19, 0.2, 0.17);
        d('s', B, 0.27, 0.38, 0, 0.13, 0.14, 0.12);
        d('s', H, 0.36, 0.56, 0, 0.11, 0.16, 0.1);
        d('s', H, 0.46, 0.68, 0, 0.14, 0.125, 0.12);
        d('s', B, 0.58, 0.65, 0, 0.1, 0.065, 0.065);
        d('s', C, 0.67, 0.67, 0, 0.026, 0.024, 0.028);
        for (const s of [-1, 1]) {
          d('s', '#6d3f1c', 0.42, 0.7, s * 0.12, 0.06, 0.12, 0.03);
          d('s', C, 0.55, 0.72, s * 0.065, 0.017, 0.02, 0.015);
        }
        d('v', '#c30f71', 0.34, 0.53, 0, 0.115, 0.03, 0.115);
      }),
    ),
  );
  const noha = tvar(d => {
    d('v', H, 0, -0.12, 0, 0.042, 0.26, 0.042);
    d('s', B, 0.02, -0.29, 0, 0.06, 0.04, 0.045);
  });
  psik.nohy = [
    [0.22, 0.09],
    [0.22, -0.09],
    [-0.24, 0.09],
    [-0.24, -0.09],
  ].map(([x, z]) => {
    const m = me(noha);
    m.position.set(x, 0.34, z);
    psik.add(m);
    return m;
  });
  psik.ocas = me(tvar(d => d('s', H, -0.13, 0.06, 0, 0.16, 0.04, 0.035)));
  psik.ocas.position.set(-0.33, 0.5, 0);
  psik.add(psik.ocas);
  psik.x = psik.z = psik.f = psik.v = 0;
  psik.rr = 0;
  rekv.add(psik);
  rekv.pes = psik;
  plynule.push(psik, ...ceka);
  // odpadky: lahve, kelímky, pytlíky v jedné síti
  const od = new THREE.InstancedMesh(
    tvar(d => {
      d('v', '#e8e8e2', 0, 0.07, 0, 0.055, 0.14, 0.055);
      d('k', '#d8a02c', 0.16, 0.03, 0.1, 0.2, 0.05, 0.14);
      d('s', '#cfd8dc', -0.12, 0.06, 0.05, 0.1, 0.065, 0.09);
    }),
    mat,
    12,
  );
  od.frustumCulled = false;
  rekv.add(od);
  rekv.odpad = od;
  const ko = new THREE.InstancedMesh(
    tvar(d => {
      d('v', '#3a4348', 0, 0.45, 0, 0.05, 0.9, 0.05);
      d('v', '#c30f71', 0, 0.62, 0, 0.24, 0.62, 0.24);
      d('v', '#22292c', 0, 0.94, 0, 0.2, 0.02, 0.2);
    }),
    mat,
    5,
  );
  ko.frustumCulled = false;
  ko.castShadow = true;
  rekv.add(ko);
  rekv.kos = ko;
}
function rekvSkryj() {
  if (!rekv) return;
  rekv.pes.visible = rekv.odpad.visible = rekv.kos.visible = false;
}
// cíl zakázky: šipky, mapka a kruh; r je poloměr kruhu
function cilNa(x, z, r = 5) {
  const h = hra;
  h.cil = [x, z];
  h.nav = delky(uzel(x, z));
  h.mise.kr = r;
}
const bezCile = () => (hra.cil = hra.nav = null);
// postava ze zásoby čekajících stojí na místě a dívá se na hráče
function stuj(i, x, z, mav = 0, r) {
  const q = ceka[i],
    h = hra;
  q.visible = true;
  q.position.set(x, vyska(x, z) + 0.06, z);
  const c = r ?? Math.atan2(-((h.au ? h.z : h.pz) - z), (h.au ? h.x : h.px) - x);
  q.rotation.y += uhel(c - q.rotation.y) * 0.15;
  q.hyb(0, mav ? 3 : 0, 0, Math.sin((h.mapT || 0) * 1.7 + i));
}
const rekne = (q, t, s = 3.6) => {
  mluvT = 0;
  mluvi = null;
  povidej(q, q.position.x, q.position.z, t, s);
};
// jak hrubě se jede: 0 klid, roste s bočním přetížením
function hrubost(dt) {
  const h = hra,
    m = h.mise,
    v = Math.hypot(h.vx, h.vz),
    s = v > 1 ? Math.atan2(-h.vz, h.vx) : (m.sm ?? 0),
    a = dt > 0 && v > 1 ? (Math.abs(uhel(s - (m.sm ?? s))) * v) / dt : 0,
    b = dt > 0 ? Math.abs(v - (m.rv ?? v)) / dt : 0;
  m.sm = s;
  m.rv = v;
  m.pr = (m.pr || 0) + (Math.min(30, Math.max(a, b * 0.8)) - (m.pr || 0)) * Math.min(1, dt * 6);
  return Math.max(0, m.pr - 7);
}
function stekni(v = 0.25) {
  if (!zvuk?.on || v < 0.01) return;
  try {
    const c = zvuk.ctx,
      t = c.currentTime;
    for (const d of [0, 0.22]) {
      const o = c.createOscillator(),
        g = c.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(520, t + d);
      o.frequency.exponentialRampToValueAtTime(190, t + d + 0.12);
      g.gain.setValueAtTime(0.0001, t + d);
      g.gain.exponentialRampToValueAtTime(v, t + d + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.14);
      o.connect(g);
      g.connect(c.destination);
      o.start(t + d);
      o.stop(t + d + 0.16);
    }
  } catch (e) {}
}
// na co se fotí, když střed místa není to nejhezčí
const ZABER = { 1: [122, 25], 5: [85, -14], 4: [196, -107] },
  zaber = m => ZABER[m] || D.mista[m];
// místo s volným výhledem na místo návrhu m, nesmí stínit strom, budka ani keř
function vyhled(m) {
  const [x, z] = zaber(m),
    K = D.kere.filter(q => q[2] > 0.9 && k2(q[0], q[1], x, z) < 19);
  let nej = -9,
    mis = [x, z];
  for (const r of [17, 13, 10, 8])
    for (let i = 0; i < 16; i++) {
      const a = MISTA[m][4] + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.39,
        s = Math.sin(a) * r,
        c = Math.cos(a) * r;
      const cista = (k, i) => {
        const X = x + s * k,
          Z = z + c * k;
        return (
          volno(X, Z) &&
          !kmen(X, Z, 0.7) &&
          !navesK.some(q => k2(q[0], q[1], X, Z) < q[2] + 0.9) &&
          !(i > 1 && K.some(q => k2(q[0], q[1], X, Z) < 1.3))
        );
      };
      if (pesVolno(x + s, z + c) && !vRece(x + s, z + c) && [0.25, 0.4, 0.55, 0.7, 0.8, 0.9, 1].every(cista)) {
        // co nejširší výhled: na střed i pět metrů vedle něj, bez zdi, plotu a listí
        const y = vyska(x + s, z + c) + 2.1;
        let b = r > 9 ? 0 : -3;
        for (const k of [-5, -2.5, 0, 2.5, 5]) {
          const X = x + Math.cos(a) * k,
            Z = z - Math.sin(a) * k;
          b += Math.min(1, pruhled(x + s, y, z + c, X, vyska(X, Z) + 1.6, Z)[0] / r) * (k ? 1 : 3);
        }
        if (b > nej + 0.05) [nej, mis] = [b, [x + s, z + c]];
      }
    }
  return mis;
}
const OBED_DIK = [
  '„Děkuju! Na dvoře by se hodil ten stůl pod pergolou.“',
  '„Autem se sem sotva vejdeš, co? Mají to srovnat do jedné úrovně.“',
  '„U vody bych poobědval rád, jen tu není kde sedět.“',
  '„Ještě teplá! Kuchařce řekni, že je zlatá.“',
];
const ZAK = {
  5: {
    uvod: 'Kuchařka: „Vem jídlonosiče u okénka. Polévka je po okraj!“',
    start(m) {
      m.lid = [
        [-97, 55],
        [-75, -91],
        [201, -122],
        [155, 51],
      ].map(([x, z]) => kraj(x, z).slice(0, 2));
      m.f = -1;
      m.teplo = m.pol = 100;
      cilNa(...HOSP, 2.2);
    },
    get smer() {
      return hra.mise.f < 0 ? ['Vyzvedni obědy', 'Okénko Radnice'] : ['Předej pěšky', 'Oběd ' + (hra.mise.f + 1) + ' ze 4'];
    },
    get stav() {
      const m = hra.mise;
      return m.f < 0 ? 'Obědy z Radnice' : `Teplo ${Math.ceil(m.teplo)}, polévka ${Math.ceil(m.pol)}`;
    },
    rada() {
      const h = hra,
        m = h.mise;
      if (h.au && k2(h.x, h.z, ...h.cil) < (m.f < 0 ? 28 : 16))
        return 'Zastav a vystup' + (mysl() ? ' (E)' : '') + ', předává se z ruky';
      if (m.f < 0 && !h.au && k2(h.px, h.pz, ...h.cil) > 6) return 'Okénko je v růžovém kruhu u Radnice';
    },
    krok(dt, X, Z, m) {
      const h = hra;
      if (m.f >= 0) {
        m.teplo -= dt * (100 / 330);
        if (h.au) {
          const g = hrubost(dt);
          if (g) {
            m.pol = Math.max(0, m.pol - g * dt * 1.6);
            if (g > 3 && h.zt <= 0) zprava('Polévka šplouchá!', 0.8);
          }
        }
        if (m.teplo <= 0)
          return konecUkolu(false, 'Obědy vystydly, předáno ' + m.f + ' ze 4. Jeď po šipkách rovnou k dalšímu kruhu.');
        const [x, z] = m.lid[m.f];
        stuj(m.f % 3, x, z, k2(X, Z, x, z) < 25);
        if (!h.au && k2(X, Z, x, z) < 2.2) {
          rekne(ceka[m.f % 3], OBED_DIK[m.f], 4.5);
          const k = 60 + Math.round((m.teplo * m.pol) / 100 / 5) * 5;
          m.vyd += k;
          m.sum = (m.sum || 0) + Math.min(m.teplo + 25, 100, m.pol);
          zv('cil');
          zprava('Předáno, ' + kc(k), 2);
          m.pol = Math.min(100, m.pol + 12);
          if (++m.f == 4) return hotovo(m, m.sum / 4 > 72 ? 3 : m.sum / 4 > 45 ? 2 : 1, 'Čtyři obědy, čtyři plné talíře.');
          const n = m.lid[m.f];
          cilNa(n[0], n[1], 2.2);
        }
      } else if (!h.au && k2(X, Z, ...HOSP) < 2.4) {
        m.f = 0;
        zv('cil');
        cilNa(m.lid[0][0], m.lid[0][1], 2.2);
        zprava('Obědy máš. Do zatáček zlehka, ať se polévka nevylije.', 5);
      }
    },
    dal: 'Kuchařka: „Kdybys potkal paní s vodítkem, ztratil se jí pes.“',
  },
  6: {
    uvod: 'Paní s vodítkem: „Bobík utekl někam k řece!“',
    start(m) {
      m.f = 0;
      m.dom = kraj(114, 6).slice(0, 2);
      const S = [
        [150, -119],
        [176, -117],
        [214, -108],
        [246, -100],
        [100, -127],
      ].filter(q => clovekVolno(...q));
      m.S = S;
      const p = rekv.pes,
        s = S[(Math.random() * S.length) | 0];
      Object.assign(p, { x: s[0], z: s[1], st: 'sedi', v: 0, cil: null });
      m.ut = 0;
      m.stop = [];
      cilNa(...m.dom, 2.2);
    },
    get smer() {
      return [
        ['Zeptej se paní', 'Paní s vodítkem'],
        ['Poslouchej štěkot', 'Břeh Klenice'],
        ['Pes jde za tebou', 'Zpátky k paní'],
      ][hra.mise.f];
    },
    get stav() {
      const m = hra.mise,
        d = k2(hra.au ? hra.x : hra.px, hra.au ? hra.z : hra.pz, rekv.pes.x, rekv.pes.z);
      return m.f == 0
        ? 'Kde je Bobík?'
        : m.f == 1
          ? 'Štěkot: ' + (d < 12 ? 'je tady!' : d < 30 ? 'blízko' : d < 65 ? 'slabě' : 'ticho')
          : 'Bobík ' + (rekv.pes.st == 'auto' ? 'jede s tebou' : 'jde za tebou');
    },
    rada() {
      const h = hra,
        m = h.mise,
        p = rekv.pes,
        d = k2(h.px, h.pz, p.x, p.z);
      if (m.f == 1 && !h.au && d < 14) return d < 7 && h.v > 3 ? 'Neběhej na něj, lekne se' : 'Jdi k němu pomalu, bez běhu';
      if (m.f == 2 && p.st == 'ceka') return 'Bobík čeká, vrať se pro něj';
    },
    krok(dt, X, Z, m) {
      const h = hra,
        p = rekv.pes,
        d = k2(X, Z, p.x, p.z);
      stuj(1, ...m.dom, k2(X, Z, ...m.dom) < 25 && m.f != 1);
      if (m.f == 0) {
        if (k2(X, Z, ...m.dom) < 2.4 && !h.au) {
          m.f = 1;
          zv('cil');
          rekne(ceka[1], '„Slyší na pískání. A bojí se, když na něj někdo běží.“', 5);
          cilNa(182, -110, 0);
        }
        p.visible = false;
        return;
      }
      p.visible = true;
      if (m.f == 1) {
        if (k2(X, Z, ...(h.cil || [1e9, 0])) < 45) bezCile();
        if ((m.st = (m.st || 0) - dt) < 0) {
          m.st = 1.6 + d / 25;
          if (d < 90) stekni(0.3 * Math.max(0, 1 - d / 90) ** 2);
        }
        if (p.st == 'sedi') {
          p.v = 0;
          p.rr += uhel(Math.atan2(-(Z - p.z), X - p.x) - p.rr) * Math.min(1, dt * 3);
          if (d < 7 && !h.au && h.v > 3.6 && m.ut < 3) {
            const S = m.S.filter(q => k2(...q, p.x, p.z) > 20).sort((a, b) => k2(...b, X, Z) - k2(...a, X, Z));
            p.cil = S[(Math.random() * Math.min(2, S.length)) | 0];
            p.st = 'bezi';
            m.ut++;
            zprava('Lekl se a utekl! Příště pomalu.', 3);
            stekni(0.3);
          } else if (d < 1.7 && !h.au) {
            p.st = 'za';
            m.f = 2;
            zv('cil');
            stekni(0.2);
            cilNa(...m.dom, 3);
            zprava('Máš ho! Bobík jde za tebou.', 4);
          }
        } else {
          pesJdi(p, ...p.cil, 7.5, dt);
          if (k2(p.x, p.z, ...p.cil) < 1.5 || (p.zas || 0) > 2) p.st = 'sedi';
        }
      } else {
        if (h.au) {
          if (p.st == 'auto' || d < 9) {
            p.st = 'auto';
            p.x = X;
            p.z = Z;
            p.visible = false;
          } else p.st = 'ceka';
        } else {
          if (p.st == 'auto') {
            p.st = 'za';
            m.stop = [];
          }
          // jde po hráčových stopách, takže nevrazí do zdi
          const S = m.stop,
            l = S[S.length - 1];
          if (!l || k2(X, Z, ...l) > 0.8) S.push([X, Z]);
          if (S.length > 110) S.shift();
          p.st = d > 45 ? 'ceka' : p.st == 'ceka' && d > 5 ? 'ceka' : 'za';
          if (p.st == 'ceka') {
            p.v = 0;
            m.stop = [];
          } else if (d > 1.5) {
            // u nohy se stará stopa zahodí, jinak by se po rozběhnutí vracel na její začátek
            if (d < 3) S.splice(0, S.length - 2);
            while (S.length > 1 && k2(p.x, p.z, ...S[0]) < 0.9) S.shift();
            const c = clovekVolno(X, Z) && d < 3 ? [X, Z] : S[0] || [X, Z];
            pesJdi(p, ...c, Math.min(9.5, 1 + (d - 1.2) * 2), dt, S.length > 1 && d > 3);
            // zaklínil se o roh nebo o auto a k bodu stopy se neblíží: přeskočí na něj, hráč tam prošel
            const e = k2(p.x, p.z, ...c);
            if (m.zc !== c[0] || e < m.ze - 0.15) [m.zc, m.ze, m.zas] = [c[0], e, 0];
            else m.zas += dt;
            if (m.zas > 0.8) {
              m.zas = 0;
              const q = S.length > 1 ? S.shift() : [X, Z];
              [p.x, p.z] = q;
            }
          } else {
            p.v = 0;
            S.splice(0, S.length - 1);
          }
        }
        if (k2(X, Z, ...m.dom) < 5 && p.st != 'ceka' && Math.abs(h.v) < 3.5 && !h.au) {
          rekne(ceka[1], '„Bobíku! Ty lumpe. Děkuju moc!“', 5);
          m.vyd = 200 + Math.max(0, Math.round((240 - m.t) / 10) * 5);
          return hotovo(
            m,
            m.t < 170 && !m.ut ? 3 : m.t < 300 ? 2 : 1,
            'Bobík je doma' + (m.ut ? ', i když ti ' + m.ut + '× utekl' : '') + '.',
          );
        }
      }
      pesKresli(p, dt);
    },
    dal: 'Paní: „U řeky je ale nepořádek. Bobík tam pořád něco žere.“',
  },
  7: {
    uvod: 'Na břehu leží dvanáct kusů. Do pytle se jich vejde pět.',
    start(m) {
      const t = cesty.nabr,
        o = rekv.odpad,
        M = new THREE.Matrix4();
      m.o = [];
      for (let i = 0; i < 12; i++) {
        for (let k = 0; k < 30; k++) {
          const b = bod(t, 12 + ((i + Math.random() * 0.8) * (t.L * 0.62 - 12)) / 12),
            s = nah(-3.2, 3.2),
            x = b.x + Math.sin(b.r) * s,
            z = b.z + Math.cos(b.r) * s;
          if (!pesVolno(x, z) || vRece(x, z)) continue;
          m.o.push([x, z]);
          break;
        }
      }
      o.count = m.o.length;
      m.o.forEach(([x, z], i) =>
        o.setMatrixAt(
          i,
          M.compose(
            new THREE.Vector3(x, vyska(x, z) + 0.1, z),
            new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), i * 2.1),
            new THREE.Vector3().setScalar(1.5),
          ),
        ),
      );
      o.instanceMatrix.needsUpdate = true;
      m.kose = [2, 42, 78, 112].map(s => {
        const b = bod(t, s),
          c = [b.x + Math.sin(b.r) * -2, b.z + Math.cos(b.r) * -2];
        return clovekVolno(...c) ? c : [b.x, b.z];
      });
      m.kose.forEach(([x, z], i) => rekv.kos.setMatrixAt(i, M.makeTranslation(x, vyska(x, z), z)));
      rekv.kos.instanceMatrix.needsUpdate = true;
      m.n = 0;
      m.vk = 0;
      m.C = Array(12).fill(0);
      cilNa(...m.kose[0], 0);
    },
    get smer() {
      return hra.mise.n >= 5 || !hra.mise.o.length ? ['Vysyp pytel', 'Koš'] : ['Projdi břeh', 'Odpadky u vody'];
    },
    get stav() {
      const m = hra.mise;
      return `Úklid ${m.vk}/12, v pytli ${m.n}`;
    },
    rada() {
      const m = hra.mise;
      if (hra.au && k2(hra.x, hra.z, 140, -112) < 45) return 'Vystup, sbírá se pěšky';
      if (m.n >= 5)
        return navrh
          ? 'Pytel je plný, koše jsou podél stezky'
          : !NAVRH
            ? 'Pytel je plný, vysyp ho do koše'
            : 'Pytel je plný. Dnes je tu jediný koš, návrh jich má víc (' + (mysl() ? 'N' : 'tlačítko Dnes') + ')';
    },
    krok(dt, X, Z, m) {
      const h = hra,
        o = rekv.odpad,
        A = o.instanceMatrix.array,
        nk = navrh ? 4 : 1;
      o.visible = rekv.kos.visible = true;
      rekv.kos.count = nk;
      if (h.au) return;
      if (m.n < 5)
        for (let i = 0; i < m.o.length; i++)
          if (k2(X, Z, ...m.o[i]) < 1.15) {
            m.o.splice(i, 1);
            const l = o.count - 1;
            for (let e = 0; e < 16; e++) A[i * 16 + e] = A[l * 16 + e];
            o.count = l;
            o.instanceMatrix.needsUpdate = true;
            m.n++;
            zv('cil');
            m.cl = null;
            if (m.n == 5) zprava('Pytel je plný, najdi koš', 3);
            break;
          }
      // vede k nejbližšímu kusu, s plným pytlem k nejbližšímu koši
      const kos = m.n >= 5 || !m.o.length;
      if ((m.ct = (m.ct || 0) - dt) < 0 || !m.cl) {
        m.ct = 0.7;
        const L = kos ? m.kose.slice(0, nk) : m.o;
        let b = null,
          e = 1e9;
        for (const q of L) {
          const d = k2(X, Z, ...q);
          if (d < e) {
            e = d;
            b = q;
          }
        }
        m.cl = b;
        h.cil = b;
        h.nav = null;
        m.kr = kos ? 1.6 : 0.9;
        if (e > 60) cilNa(...b, m.kr);
      }
      if (m.n)
        for (const q of m.kose.slice(0, nk))
          if (k2(X, Z, ...q) < 1.7) {
            m.vk += m.n;
            m.vyd += m.n * 20;
            zv('cil');
            zprava('Do koše: ' + m.n + ', +' + kc(m.n * 20), 2);
            m.n = 0;
            m.cl = null;
            if (!m.o.length) {
              m.vyd += Math.max(0, Math.round((180 - m.t) / 10) * 10);
              return hotovo(m, m.t < 75 ? 3 : m.t < 130 ? 2 : 1, 'Břeh je čistý za ' + mmss(m.t) + '.');
            }
            break;
          }
    },
    dal: 'Všimla si tě architektka: „Znáš to tu. Nafotíš mi místa pro návrh?“',
  },
  8: {
    uvod: 'Architektka: „Každé místo jednou dnes a jednou po úpravách.“',
    foto: 1,
    start(m) {
      m.M = [1, 5, 4, 6, 7];
      m.V = m.M.map(vyhled);
      m.C = m.M;
      m.f = 0;
      m.mam = 0;
      m.sk = 0;
      m.al = [];
      tlSkok('Foť');
      cilNa(...m.V[0], 2.2);
    },
    get smer() {
      return ['Postav se do kruhu', MISTA[hra.mise.M[hra.mise.f]]?.[0]];
    },
    get stav() {
      const m = hra.mise;
      return `Fotky ${m.f + 1}/5`;
    },
    presne() {
      const h = hra,
        [x, z] = zaber(h.mise.M[h.mise.f]);
      return Math.abs(uhel(Math.atan2(-(z - h.pz), x - h.px) - h.cr - h.co));
    },
    rada() {
      const h = hra,
        m = h.mise;
      if (h.au) return k2(h.x, h.z, ...h.cil) < 25 ? 'Vystup a dojdi do kruhu' : '';
      if (k2(h.px, h.pz, ...h.cil) > 3.2) return '';
      if (m.ceka) return 'Chvilku drž…';
      if (m.mam & (navrh ? 2 : 1))
        return (mysl() ? 'Klávesou N' : 'Tlačítkem nahoře') + ' přepni na ' + (navrh ? 'Dnes' : 'Návrh') + ' a foť znovu';
      return this.presne() > 0.45
        ? 'Natoč se k místu, tažením nebo chůzí'
        : (mysl() ? 'Mezerník' : 'Foť') + ': vyfotit ' + (navrh ? 'návrh' : 'dnešek');
    },
    krok(dt, X, Z, m) {
      const h = hra,
        i = m.M[m.f],
        a = this.presne();
      if (m.ceka) {
        m.ceka -= dt;
        const s = skup[i];
        if (m.ceka > 0 && Math.abs(s.k - (navrh ? 1 : 0)) > 0.03) return;
        m.ceka = 0;
        const n = navrh ? 2 : 1;
        m.mam |= n;
        h.blesk = 1;
        zv('foto');
        m.sk += a < 0.12 ? 3 : a < 0.25 ? 2 : 1;
        const zaz = m.al;
        setTimeout(() => foto(i, n, zaz), 0);
        if (m.mam == 3) {
          m.vyd += 60;
          m.f++;
          m.mam = 0;
          if (m.f == 5) return hotovo(m, m.sk > 26 ? 3 : m.sk > 17 ? 2 : 1, 'Deset fotek je v albu.');
          cilNa(...m.V[m.f], 2.2);
          zprava('Dvojice je v albu, další místo', 3);
        }
        return;
      }
      const u = !h.au && k2(X, Z, ...h.cil) < 3.2;
      if (kl.Space && !m.dr && u && !(m.mam & (navrh ? 2 : 1))) {
        if (a > 0.45) zprava('Místo není v záběru', 1.2);
        else m.ceka = 6;
      }
      m.dr = kl.Space;
    },
    konec() {
      tlSkok('Skok');
    },
    pridat: m =>
      '<div class="ka">' +
      m.al
        .sort((a, b) => m.M.indexOf(a[0]) * 4 + a[1] - m.M.indexOf(b[0]) * 4 - b[1])
        .map(
          ([i, n, u]) =>
            `<p class="nt"><img src="${u}" alt="" style="width:100%;display:block">${MISTA[i][0]}, ${n == 2 ? 'návrh' : 'dnes'}</p>`,
        )
        .join('') +
      '</div>',
    dal: 'Architektka: „S tímhle můžu na projednání. Lidi teď budou potřebovat odvoz.“',
  },
  9: {
    uvod: 'Směna běží. Kdo mává, toho naber.',
    start(m) {
      m.f = 0;
      m.n = 0;
      m.cas = 150;
      m.poh = 100;
      TAXI.nove(m);
    },
    get smer() {
      const m = hra.mise;
      return m.jede ? ['Zastav v kruhu', 'Vezeš ' + TAXI.M[m.kam][0]] : ['Naber zákazníka', TAXI.M[m.kde][3]];
    },
    get stav() {
      const m = hra.mise;
      return `Jízdy ${m.n}` + (m.jede && m.dr == 1 ? `, dort ${Math.ceil(m.poh)} %` : m.vyd ? `, +${kc(m.vyd)}` : '');
    },
    krok(dt, X, Z, m) {
      const h = hra,
        z = TAXI;
      if (m.t > m.cas) {
        const r = m.n ? zapisRekord('taxi', m.n) : '';
        return hotovo(
          m,
          m.n > 4 ? 3 : m.n > 2 ? 2 : m.n ? 1 : 0,
          'Směna skončila, jízdy: ' + m.n + '.' + (m.n ? r : ' Zákazník mává v růžovém kruhu, zastav těsně u něj.'),
        );
      }
      const stoji_ = Math.abs(h.v) < 2.2 && h.au;
      if (!m.jede) {
        stuj(m.k, m.p[0], m.p[1], 1);
        if (k2(X, Z, ...h.cil) < 7) {
          if (!stoji_) return h.zt <= 0 && zprava(h.au ? 'Zastav u zákazníka' : 'Bez auta to nepůjde', 0.6);
          ceka[m.k].visible = false;
          m.jede = 1;
          m.poh = 100;
          m.nk = navrh;
          m.uk = 0;
          m.nas = m.t;
          cilNa(...z.bod(m.kam));
          m.L = h.nav.d[uzelR(X, Z)];
          m.lim = m.L / 9.5 + 6;
          zv('dvere', 5, X, Z);
          rekni(['Fofr, ujede mi vlak!', 'Opatrně, vezu dort.', 'Ukaž mi, jak to tu dneska vypadá.'][m.dr], {
            typ: [2, 3, 5][m.dr],
          });
          zprava(z.D[m.dr] + ' ' + z.M[m.kam][0][0].toUpperCase() + z.M[m.kam][0].slice(1) + '.', 5);
        }
        return;
      }
      const g = hrubost(dt);
      m.poh = Math.max(0, m.poh - g * dt * 1.8);
      if ((h.nar || 0) > (m.nr ?? h.nar ?? 0)) m.poh = Math.max(0, m.poh - 15);
      m.nr = h.nar || 0;
      if (navrh !== m.nk) m.uk = 1;
      if (k2(X, Z, ...h.cil) < 7) {
        if (!stoji_) return h.zt <= 0 && zprava('Zastav v kruhu', 0.6);
        const zak = 40 + Math.round((m.L * 0.2) / 10) * 10,
          sp = m.dr == 0 ? (m.t - m.nas < m.lim ? 80 : 0) : m.dr == 1 ? Math.round((m.poh * 0.8) / 10) * 10 : m.uk ? 70 : 10;
        m.vyd += zak + sp;
        m.n++;
        m.cas += 18 + m.L / 22;
        zv('cil');
        zprava('Jízda ' + kc(zak) + ', spropitné ' + kc(sp) + '. Čas navíc!', 3.5);
        z.nove(m);
      }
    },
    dal: 'Večer se hlásí obec: „Nevzal by sis jednou noční hlídku?“',
  },
  10: {
    uvod: 'Vezmi baterku a obejdi pět míst.',
    start(m) {
      m.byl = hodina();
      hra.casStoji = 1;
      $('cas').value = 21.8;
      cas(21.8);
      m.B = [
        [...KRAMB, 'Dveře krámu', 'Zamčeno. Na schodech stojí zapomenutá taška, dáš ji za dveře.'],
        [118, 23, 'Náves', ''],
        [91, -54.5, 'Prolézačky', 'Děti spí, houpačka vrže jen větrem.'],
        [70, -172, 'Leťák', 'Parta u koše: „Ještě jeden koš a jdeme.“ Tak jo.'],
        [...HOSP, 'Radnice', 'Kuchařka ti nalila čaj. V obci je klid.'],
      ];
      m.C = m.B;
      m.f = 0;
      m.dr = 0;
      cilNa(m.B[0][0], m.B[0][1], 2.4);
    },
    get smer() {
      return ['Zkontroluj', hra.mise.B[hra.mise.f]?.[2]];
    },
    get stav() {
      return `Hlídka ${hra.mise.f + 1}/5`;
    },
    rada() {
      const h = hra,
        m = h.mise;
      if (h.au) return k2(h.x, h.z, ...h.cil) < 18 ? 'Dál pěšky, vystup z auta' : '';
      if (m.dr > 0) return 'Rozhlížíš se…';
    },
    krok(dt, X, Z, m) {
      const h = hra,
        b = m.B[m.f];
      if (m.f == 3) {
        stuj(0, 72, -174.5, 0);
        stuj(2, 73.6, -173, 0);
      } else ceka[0].visible = ceka[2].visible = false;
      if (h.au || k2(X, Z, b[0], b[1]) > 2.7) {
        m.dr = 0;
        return;
      }
      m.dr += dt;
      if (m.dr < 1.6) return;
      m.dr = 0;
      zv('cil');
      if (m.f == 1)
        zprava(
          navrh
            ? 'Pod lampami je vidět na každý krok. Dnes je tu tma, zkus N.'
            : !NAVRH
              ? 'Tma, přechod skoro není vidět. Jde se dál.'
              : 'Tma, přechod není vidět. Návrh sem dává lampy, zkus N.',
          6,
        );
      else zprava(b[3], 5);
      if (m.f == 3)
        rekne(ceka[0], recKlip(ceka[0], 'Ještě jeden koš a jdeme.') ? 'Ještě jeden koš a jdeme.' : '„Jo jo, už balíme.“', 3);
      m.vyd += 60;
      m.f++;
      if (m.f == 5) {
        m.vyd += Math.max(0, Math.round((240 - m.t) / 10) * 5);
        return hotovo(m, m.t < 170 ? 3 : m.t < 260 ? 2 : 1, 'Obec spí. ' + b[3]);
      }
      cilNa(m.B[m.f][0], m.B[m.f][1], 2.4);
    },
    konec(m) {
      if (hra) hra.casStoji = 0;
      $('cas').value = m.byl;
      cas(m.byl);
    },
    dal: 'Lidé v obci už vědí, na koho je spoleh. Díky!',
  },
};
const TAXI = {
  // kam (4. pád), bod na silnici, kde stojí
  M: [
    ['na náves', 112, 14, 'Náves'],
    ['k Radnici', 109, -25, 'U Radnice'],
    ['na Leťák', 125, -160, 'U Leťáku'],
    ['k novým domům', -259, 28, 'Nové domy'],
    ['k bytovce', -97, 55, 'Bytový dům'],
    ['do uliček', -75, -91, 'Uličky na západě'],
    ['na východní konec', 300, 104, 'Východní ulice'],
    ['k přejezdu', 132, -402, 'Před přejezdem'],
    ['na hřiště', -50, 300, 'Cesta na hřiště'],
    ['k řece', 183, -113, 'Nábřeží'],
  ],
  D: ['„Fofr, ujede mi vlak!“', '„Opatrně, vezu dort.“', '„Ukaž mi, jak to tu dneska vypadá.“'],
  bod(i) {
    return graf.N[uzel(this.M[i][1], this.M[i][2])];
  },
  nove(m) {
    const h = hra,
      X = h.au ? h.x : h.px,
      Z = h.au ? h.z : h.pz,
      L = this.M.map((q, i) => [k2(X, Z, q[1], q[2]), i]).filter(q => q[0] > 45 && q[1] !== m.kam);
    L.sort((a, b) => a[0] - b[0]);
    m.kde = L[(Math.random() * 3) | 0][1];
    const V = this.M.map((q, i) => [k2(q[1], q[2], this.M[m.kde][1], this.M[m.kde][2]), i]).filter(q => q[0] > 110 && q[0] < 420);
    m.kam = V[(Math.random() * V.length) | 0][1];
    // bez návrhu není co ukazovat, jezdí jen spěchající a dorty
    m.dr = m.n % (NAVRH ? 3 : 2);
    m.k = m.n % 3;
    m.jede = 0;
    for (const q of ceka) q.visible = false;
    const [x, z] = this.bod(m.kde);
    m.p = kraj(x, z);
    cilNa(x, z);
  },
};
// fotka očima postavy: jeden snímek navíc, hned se překreslí běžným pohledem
function foto(i, n, al) {
  const h = hra;
  if (!h) return;
  const [x, z] = zaber(i),
    c = cam.clone(),
    e = document.createElement('canvas'),
    d = ren.domElement;
  c.position.set(h.px, vyska(h.px, h.pz) + 2.1, h.pz);
  c.up.set(0, 1, 0);
  c.lookAt(x, vyska(x, z) + 1.2, z);
  c.fov = d.width > d.height ? 58 : 80;
  c.updateProjectionMatrix();
  const v = [pan, maj, sipky, bubL, ...kruhy].filter(q => q?.visible);
  for (const q of v) q.visible = false;
  ren.render(scene, c);
  e.width = 336;
  e.height = 210;
  const w = Math.min(d.width, d.height * 1.6),
    y = w / 1.6;
  e.getContext('2d').drawImage(d, (d.width - w) / 2, (d.height - y) / 2, w, y, 0, 0, 336, 210);
  for (const q of v) q.visible = true;
  ren.render(scene, cam);
  al.push([i, n, e.toDataURL('image/jpeg', 0.8)]);
  if (h.album === al) doplnAlbum();
}
function doplnAlbum() {
  const h = hra,
    e = $('album');
  if (e && h.album) e.innerHTML = ZAK[8].pridat({ al: h.album, M: [1, 5, 4, 6, 7] });
}
function pesJdi(p, x, z, v, dt, stopa) {
  const d = k2(p.x, p.z, x, z),
    s = stopa ? v : Math.min(v, d * 4); // po stopě u mezibodů nebrzdí
  p.v += (s - p.v) * Math.min(1, dt * 6);
  p.rr += uhel(Math.atan2(-(z - p.z), x - p.x) - p.rr) * Math.min(1, dt * (stopa ? 14 : 9));
  let ok = 0;
  for (const w of [0, 0.7, -0.7, 1.4, -1.4]) {
    const [c, n] = vpred(p.rr + w),
      a = p.x + c * p.v * dt,
      b = p.z + n * p.v * dt;
    if (volno(a, b)) {
      p.x = a;
      p.z = b;
      ok = 1;
      break;
    }
  }
  p.zas = ok ? 0 : (p.zas || 0) + dt;
}
function pesKresli(p, dt) {
  const v = p.v,
    sed = v < 0.2 ? 1 : 0;
  p.sd = (p.sd || 0) + (sed - (p.sd || 0)) * Math.min(1, dt * 5);
  p.f += dt * (v * 3.4 + 0.001);
  p.position.set(p.x, vyska(p.x, p.z) + Math.abs(Math.sin(p.f)) * Math.min(0.09, v * 0.015) - p.sd * 0.06, p.z);
  p.rotation.set(0, p.rr, p.sd * 0.42, 'YXZ');
  const a = Math.min(0.75, v * 0.22);
  p.nohy.forEach(
    (n, i) =>
      (n.rotation.z =
        Math.sin(p.f + (v > 4 ? (i > 1 ? 2.4 : 0) : i == 0 || i == 3 ? 0 : Math.PI)) * a + p.sd * (i > 1 ? 1 : -0.42)),
  );
  p.mr = (p.mr || 0) + dt;
  p.ocas.rotation.set(0, Math.sin(p.mr * (v > 0.2 || p.st != 'sedi' ? 16 : 6)) * 0.6, -0.7);
}
// ---- začátek, krok a úklid zakázky
function zakStart(i) {
  const h = hra,
    z = ZAK[i],
    [x, y] =
      z.od ||
      {
        5: [109, -25],
        6: [112, 14],
        7: [126, -122],
        8: [112, 14],
        9: [112, 14],
        10: [100, 22],
        11: [45, 545],
        12: [150, -545],
        13: [150, -480],
      }[i],
    X = h.au ? h.x : h.px,
    Z = h.au ? h.z : h.pz;
  rekvInit();
  rekvSkryj();
  // kdo je blízko, zůstane, kde je; jinak ho i s autem přesune na začátek
  if (h.au && h.au !== moje) vystup(true);
  const auto = z.auto || i == 9 || i == 5;
  if (!dum && (k2(X, Z, x, y) > (i > 10 && i < 14 ? 160 : 60) || auto)) {
    if (h.au || auto) {
      if (!h.au) nastup(moje);
      const n = uzel(x, y);
      naSilnici(moje, n);
    } else {
      naSilnici(moje, uzel(x, y));
      const b = kraj(x, y);
      h.px = b[0];
      h.pz = b[1];
      h.pr = h.cr = b[2];
    }
  }
  h.mise = { i, z, C: [], f: 0, t: 0, cas: 0, L: 0, sp: 0, vyd: 0 };
  zakA = h.mise;
  z.start(h.mise);
  if (z.uvod) zprava(z.uvod, 7);
  if (z === ZAK[8]) rekni('Každé místo jednou dnes a jednou po úpravách.', { typ: 1 });
  if (i == 5) rekni('Vem jídlonosiče u okénka. Polévka je po okraj!', { typ: 3 });
  if (i == 6) rekni('Bobík utekl někam k řece!', { typ: 3 });
  for (const q of auta)
    if (h.au && Math.hypot(q.position.x - h.x, q.position.z - h.z) < 14) q.userData.s = (q.userData.s + 60) % q.userData.t.L;
}
function zakKrok(dt, X, Z) {
  const h = hra,
    m = h.mise;
  if (dt <= 0) return;
  if (h.let) {
    if (h.zt <= 0) zprava('Zakázky se plní po zemi', 1);
    maj.visible = false;
    return;
  }
  m.t += dt;
  m.z.krok(dt, X, Z, m);
  maj.visible = h.mise === m && !!h.cil && m.kr > 0;
  if (maj.visible) {
    const [x, z] = h.cil,
      s = m.kr / 5;
    maj.position.set(x, vyska(x, z) - 0.5, z);
    // pěší kruh je zdálky vidět jako sloup, zblízka jen nízký u země
    maj.scale.set(s, s < 0.2 ? 0.06 : s < 0.7 ? clamp((k2(X, Z, x, z) - 9) / 25, 0.07, 1) : 1, s);
  }
}
function hotovo(m, hv, t) {
  m.hv = hv;
  konecUkolu(hv > 0, t);
}
function zakUklid() {
  const m = zakA;
  if (!m) return;
  zakA = null;
  m.z.konec?.(m);
  rekvSkryj();
  maj.scale.setScalar(1);
  if (hra) hra.album = m.al || null;
  for (const q of ceka) q.visible = false;
}
// hvězdy za pět původních úkolů
function hvezdy(m, nar) {
  const z = m.cas ? 1 - m.t / m.cas : 0;
  return m.i == 0
    ? 1 + (z > 0.12) + (nar < 2)
    : m.i == 1
      ? 1 + (m.sp >= 180) + (m.sp >= 300)
      : m.i == 2
        ? 1 + (nar < 3) + (nar < 1)
        : m.i == 3
          ? 1 + (m.t < m.L / 12) + (m.t < m.L / 15)
          : (m.bo >= 500) + (m.bo >= 5000) + (m.bo >= 15000);
}
// výpis zakázek v panelu
function ukolySeznam() {
  const d = dalsiCil(),
    b = povest(),
    r = uloz('okruh'),
    radek = (i, tr = '', pred = '') => {
      const n = postup.hv[i] || 0,
        zam = zamceno(i);
      return `<button data-u="${i}"${tr}${zam ? ' disabled style="opacity:.55"' : ''}><b>${pred}${UKOLY[i][0]}${n ? ' ' + hvezdicky(n) : ''}</b><span>${
        zam ? `Odemkne se při pověsti ${ODEMK[i]}, máš ${b}.` : UKOLY[i][1]
      }${i == 3 && r ? ' Rekord ' + mmss(r) + '.' : ''}${i == 9 && postup.rek.taxi ? ' Rekord: ' + pocet(postup.rek.taxi, 'jízda', 'jízdy', 'jízd') + '.' : ''}${ZAK[i]?.rek?.() || ''}</span></button>`;
    };
  const P = SEZNAM.filter(nabizi);
  return (
    `<p class="nt">${postupRadek()}${NAVRH ? `. Razítka míst ${razitka()} z 9` : ''}.</p>` +
    (d !== undefined ? radek(d, ' class="zn dl"', hotovoUkolu() ? 'Další krok: ' : 'Začni tady: ') : '') +
    P.filter(i => i !== d && !zamceno(i))
      .map(i => radek(i))
      .join('') +
    P.filter(zamceno)
      .slice(0, 1)
      .map(i => radek(i))
      .join('')
  );
}
function mapaSvet(x, na, te, w) {
  // nenavštívená místa návrhu jako malá čísla
  if (hra.mise || !NAVRH) return;
  for (let i = 1; i < 10; i++) {
    if (postup.mista[i] === 3) continue;
    const q = na(...D.mista[i]);
    if (q[0] > 0 && q[1] > 0 && q[0] < w && q[1] < w) te(...q, '#ff9ccb', 11, i);
  }
}
