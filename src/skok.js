// ---------- kaskadérský úkol: skok autem přes hup na mostě ----------
// Číslo 20 je schválně mimo řadu, aby se nebilo s dalšími zakázkami. Samotný let počítá skokKrok v jizda.js.
const SKOK_I = 20,
  // start je na rovince za řekou, skáče se k návsi; hvězdy za metry
  SKOK_S = -272,
  SKOK_HV = [10, 15, 19],
  // úsek silnice s3, kam po dobu úkolu nevjede žádné auto (z od severu k jihu)
  SKOK_ZAV = [-290, -24],
  metry = d => d.toFixed(1).replace('.', ',') + ' m';
let skokV = null,
  zavS = null;
UKOLY[SKOK_I] = ['Skok přes Klenici', 'Tři pokusy přeletět hup na mostě. Rozjezd je dlouhý a provoz stojí.'];
ODEMK[SKOK_I] = 0;
PRIBEH.splice(3, 0, SKOK_I);
SEZNAM.push(SKOK_I);
// uzavřený úsek v metrech po silnici, nebo null; čte ho ridKrok
const uzavirka = () => (hra?.mise?.i === SKOK_I ? (zavS ??= SKOK_ZAV.map(z => blizkoZ(cesty.s3, z))) : null);
function blizkoZ(t, z) {
  let m = 1e9,
    s = 0;
  for (let i = 0; i < t.L; i++) {
    const d = Math.abs(bod(t, i).z - z);
    if (d < m) [m, s] = [d, i];
  }
  return s;
}
// auta, která by v úseku zůstala, se rozestaví za jeho konce ve svém směru
function skokVyklid() {
  const [a, b] = uzavirka(),
    n = [0, 0];
  for (const q of auta) {
    const u = q.userData;
    if (u.t !== cesty.s3 || u.s < a - 12 || u.s > b + 12) continue;
    const k = u.dir > 0 ? 1 : 0;
    u.s = k ? b + 60 + 26 * n[k]++ : a - 60 - 26 * n[k]++;
    Object.assign(u, { obl: null, ob: 0, obj: 0, cek: 0, stoj: 0, vid: 0 });
  }
}
// bod na ose silnice, směr k mostu a posun doprava od osy
function skokBod(z, bok = 0) {
  const s = blizkoZ(cesty.s3, z),
    b = bod(cesty.s3, s);
  return [b.x + Math.sin(b.r) * bok, b.z + Math.cos(b.r) * bok, b.r];
}
// startovní čára, kužely a dvě cedule v jedné síti
function skokVeci() {
  if (skokV) return;
  const o = { p: [], c: [] },
    I = new THREE.Matrix4(),
    M = new THREE.Matrix4();
  const [x, z, r] = skokBod(SKOK_S + 3.4);
  M.makeRotationY(r).setPosition(x, vyska(x, z), z);
  for (let i = 0; i < 2; i++)
    for (let j = -5; j < 5; j++)
      dil(o, 'k', (i + j) & 1 ? '#f4f4f0' : '#1c1f22', i * 0.55, 0.07, j * 0.55 + 0.27, 0.55, 0.02, 0.55, M);
  for (let Z = SKOK_S + 8; Z < -126; Z += 16)
    for (const e of [-3.6, 3.6]) {
      const [a, b] = skokBod(Z, e);
      if (!volno(a, b)) continue;
      const y = vyska(a, b);
      dil(o, 'k', '#22262a', a, y + 0.04, b, 0.42, 0.06, 0.42, I);
      for (const [h, w, c] of [
        [0.18, 0.13, '#e8571e'],
        [0.36, 0.1, '#f4f4f0'],
        [0.52, 0.07, '#e8571e'],
      ])
        dil(o, 'v', c, a, y + h, b, w, 0.19, w, I);
    }
  skokV = new THREE.Mesh(
    geo(o.p, { col: o.c, no: o.no }),
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }),
  );
  scene.add(skokV);
  kvMat();
}
ZAK[SKOK_I] = {
  uvod: 'Plyn naplno až na most, dál drž rovně. Počítá se nejdelší skok.',
  od: [142, SKOK_S],
  auto: 1,
  start(m) {
    skokVyklid();
    skokVeci();
    m.C = [0, 0, 0];
    m.f = 0;
    m.max = 0;
    m.L_ = [];
    m.vz = 0;
    this.naStart(m, 1);
  },
  // zpátky na startovní čáru; volá to i R a tlačítko Zpět
  naStart(m, hned) {
    const h = hra;
    if (h.au && h.au !== moje) vystup(true);
    if (!h.au) nastup(moje);
    opravAuto(moje);
    const [x, z, r] = skokBod(SKOK_S);
    naSilnici(moje, uzel(x, z));
    moje.position.set(x, vyska(x, z) + 0.05, z);
    Object.assign(h, { x, z, r, cr: r, co: 0, sk: null, gz: null, vx: 0, vz: 0, w: 0, st: 0, zl: 0 });
    m.fa = 'start';
    m.nar = h.nar || 0;
    if (!hned) h.tma = 0.7;
    cilNa(119.2, -110.5, 0);
  },
  navrat() {
    this.naStart(hra.mise);
    zprava('Zpátky na startu', 2);
  },
  get smer() {
    const m = hra.mise;
    return [m.fa == 'start' ? 'Plyn naplno' : 'Skok', 'Pokus ' + Math.min(3, m.f + 1) + ' ze 3'];
  },
  get stav() {
    const h = hra,
      m = h.mise;
    return h.sk
      ? 'Letíš ' + metry(h.sk.d)
      : 'Pokus ' + Math.min(3, m.f + (m.fa == 'start' ? 1 : 0)) + ' ze 3' + (m.max ? ', nejdál ' + metry(m.max) : '');
  },
  rada() {
    const h = hra,
      m = h.mise;
    if (!h.au) return (mysl() ? 'E' : 'Akce') + ': nastup zpátky do auta';
    if (m.fa != 'start' || h.sk) return '';
    if (Math.abs(h.v) < 2)
      return mysl() ? 'Drž W, most je rovně před tebou. R vrátí na start' : 'Drž kouli nahoru, most je rovně před tebou';
    if (h.z < -135 && h.z > -190 && h.v * 3.6 < 70) return 'Přidej, před mostem chce být aspoň 80 km/h';
    return '';
  },
  dopad(d, t) {
    const m = hra.mise;
    if (m.fa != 'start') return;
    this.zapis(m, d, t);
  },
  zapis(m, d, t) {
    const h = hra;
    m.fa = 'po';
    m.po = 0;
    m.L_.push(d);
    m.lepsi = d > m.max;
    m.max = Math.max(m.max, d);
    m.f++;
    if (d >= 3) {
      m.vyd += Math.round(d) * 5;
      zv('cil');
      zprava(
        'Skok ' +
          metry(d) +
          ', ve vzduchu ' +
          t.toFixed(1).replace('.', ',') +
          ' s' +
          (m.lepsi && m.f > 1 ? ', zatím nejdelší' : '') +
          '!',
        3.5,
      );
    } else zprava('Auto neodskočilo, na mostě mělo jen ' + Math.round(m.vz * 3.6) + ' km/h. Chce to aspoň 75.', 3.5);
    if (h.cil) bezCile();
  },
  krok(dt, X, Z, m) {
    const h = hra;
    if (m.fa == 'po') {
      m.po += dt;
      if (m.po < 2.8) return;
      if ((h.nar || 0) === m.nar && m.L_[m.f - 1] >= 3) m.vyd += 20;
      if (m.f < 3) {
        this.naStart(m);
        return zprava(
          'Pokus ' + (m.f + 1) + ' ze 3. ' + (m.max < SKOK_HV[2] ? 'Rozjeď se hned od čáry a nebrzdi.' : 'Zkus to ještě dál.'),
          4,
        );
      }
      const d = Math.round(m.max * 10) / 10,
        r = postup.rek.skok || 0,
        hv = SKOK_HV.filter(v => d >= v).length;
      if (!hv)
        return hotovo(
          m,
          0,
          (d ? 'Nejdelší skok ' + metry(d) : 'Auto se ani jednou neodlepilo') +
            ', potřeba je aspoň ' +
            SKOK_HV[0] +
            ' m. Drž plyn od čáry až na most.',
        );
      if (d > r) {
        postup.rek.skok = d;
        m.vyd += 100;
      }
      return hotovo(
        m,
        hv,
        'Nejdelší skok ' +
          metry(d) +
          (d > r ? ', nový rekord.' : '. Rekord ' + metry(r) + '.') +
          (hv < 3 ? ' Na další hvězdu ' + SKOK_HV[hv] + ' m.' : ''),
      );
    }
    if (Z > -122 && Z < -100 && naMostu(X, Z)) m.vz = Math.max(m.vz, Math.hypot(h.vx, h.vz));
    else if (Z < -130) m.vz = 0;
    // přejel most po kolech
    if (h.au && !h.sk && Z > -93 && Z < -60 && m.vz) this.zapis(m, 0, 0);
    else if (h.au && k2(X, Z, 119, -110) > 260) {
      this.naStart(m);
      zprava('Skáče se na mostě přes Klenici, zpátky na start', 4);
    }
  },
  konec() {
    if (skokV) {
      scene.remove(skokV);
      skokV.geometry.dispose();
      skokV = null;
    }
  },
  rek: () => (postup.rek.skok ? ' Rekord ' + metry(postup.rek.skok) + '.' : ''),
};
// skok mimo úkol: změří se taky a rekord platí
function skokVolny(d, t) {
  const n = Math.round(d * 10) / 10,
    r = postup.rek.skok || 0;
  if (n > r) {
    postup.rek.skok = n;
    postup.uloz();
  }
  zprava(
    'Skok ' + Math.round(d) + ' m! Ve vzduchu ' + t.toFixed(1).replace('.', ',') + ' s' + (n > r && r ? ', nový rekord' : ''),
    3,
  );
}
