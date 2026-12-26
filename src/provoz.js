// ---------- provoz (ilustrativní, ne měřený) ----------
const cesty = {};
let PREJ = 190,
  PREJV = 0,
  vlak,
  vlakT = -20,
  auta = [],
  lide = [],
  krouzky;
function trasa(a) {
  const p = [],
    d = [0];
  for (let i = 0; i < a.length; i += 3) p.push(new THREE.Vector3(a[i], a[i + 1], a[i + 2]));
  for (let i = 1; i < p.length; i++) d.push(d[i - 1] + Math.hypot(p[i].x - p[i - 1].x, p[i].z - p[i - 1].z));
  return { p, d, L: d[d.length - 1] };
}
function bod(t, s) {
  s = Math.max(0, Math.min(t.L, s));
  let a = 0,
    b = t.d.length - 1;
  while (b - a > 1) {
    const m = (a + b) >> 1;
    t.d[m] <= s ? (a = m) : (b = m);
  }
  const k = (s - t.d[a]) / (t.d[b] - t.d[a] || 1),
    p = t.p[a],
    q = t.p[b];
  return {
    x: p.x + (q.x - p.x) * k,
    y: p.y + (q.y - p.y) * k,
    z: p.z + (q.z - p.z) * k,
    r: Math.atan2(-(q.z - p.z), q.x - p.x),
  };
}
const blizko = (t, x, z) => {
  let m = 1e9,
    s = 0;
  for (let i = 0; i < t.L; i += 2) {
    const b = bod(t, i),
      d = (b.x - x) ** 2 + (b.z - z) ** 2;
    if (d < m) {
      m = d;
      s = i;
    }
  }
  return s;
};

// ---------- řidiči ----------
// Každé auto drží rozestup podle auta, chodce, hráče nebo závory před sebou (model IDM: rozestup roste s rychlostí),
// zpomalí do zatáčky, na křižovatce dá přednost a oblouk projede plynule. Zmizet smí jen mimo záběr.
const RID = { a: 2.1, b: 2.6, T: 1.25, s0: 2.6 };
let krizky = null;
// rychlost, kterou se dá projet zatáčka, po čtyřech metrech
function meze_(t) {
  const n = Math.ceil(t.L / 4) + 1;
  t.vm = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const a = bod(t, i * 4 - 5).r,
      b = bod(t, i * 4 + 5).r,
      k = Math.abs(uhel(b - a)) / 10;
    t.vm[i] = Math.max(3.8, Math.sqrt(2.4 / Math.max(k, 0.002)));
  }
  return t.vm;
}
function krizInit() {
  krizky = [
    [cesty.s3, cesty.s1],
    [cesty.vych, cesty.s3],
  ].map(([b, t]) => {
    const p = b.p[0];
    return {
      b,
      t,
      S: blizkoR(t, p)[0],
      n: auta.filter(q => q.userData.t === b).length,
    };
  });
  for (const q of auta) ozivit(q);
}
const pruh = t => (t === cesty.s1 ? 1.9 : 1.55);
// vidí kamera místo? jen přibližně, na schování auta to stačí
const vSm = new THREE.Vector3();
function vidno(x, y, z, l = 5) {
  const c = cam.position,
    d = Math.hypot(x - c.x, z - c.z);
  if (d > (hra?.let ? 520 : 260)) return false;
  if (d < 22) return true;
  cam.getWorldDirection(vSm);
  const k = Math.hypot(vSm.x, vSm.z) || 1;
  return (
    ((x - c.x) * vSm.x + (z - c.z) * vSm.z) / k / d > Math.cos(Math.min(1.5, cam.fov * Math.max(1, cam.aspect) * 0.0095 + l / d))
  );
}
// je hlavní silnice volná? v obou směrech na dobu, než tam auto dojede
function volnoHlavni(K, q, smer_, trp = 0) {
  if (K.zab) return false;
  for (const w of auta) {
    const u = w.userData;
    if (w === q || u.t !== K.t || (smer_ && u.dir !== smer_)) continue;
    const d = (K.S - u.s) * u.dir;
    if (
      d > -(u.v < 3 ? Math.max(11, 9 + q.userData.l) + 2 : 11) - u.l / 2 &&
      d < 8 + Math.max(u.v, 3) * ((q.userData.l > 6 ? 4.6 : 3.1) - Math.min(1.9, trp * 0.07)) &&
      !(u.odb && d > 4)
    )
      return false;
  }
  if (hra) {
    const X = hra.au ? hra.x : hra.px,
      Z = hra.au ? hra.z : hra.pz,
      b = bod(K.t, K.S),
      d = Math.hypot(X - b.x, Z - b.z),
      k = hra.au ? hra.vx * (b.x - X) + hra.vz * (b.z - Z) : 0;
    if (d < 7 || (hra.au && k > 0 && d < 9 + Math.abs(hra.v) * 3)) return false;
  }
  return true;
}
// oblouk mezi dvěma silnicemi nebo pruhy
function oblouk(q, t, dir, s, K, smery) {
  const u = q.userData,
    p = q.position,
    [a, b] = vpred(q.rotation.y),
    e = bod(t, s),
    r = e.r + (dir < 0 ? Math.PI : 0),
    [c, d] = vpred(r),
    o = pruh(t) * dir,
    X = e.x + Math.sin(e.r) * o,
    Z = e.z + Math.cos(e.r) * o,
    k = Math.max(9, Math.hypot(X - p.x, Z - p.z)) * 1.15;
  let L = 0,
    x = p.x,
    z = p.z;
  const o_ = {
    bl: uhel(r - q.rotation.y) > 0 ? 1 : -1,
    a: [p.x, p.z],
    b: [X, Z],
    da: [a * k, b * k],
    db: [c * k, d * k],
    s: 0,
  };
  for (let i = 1; i <= 12; i++) {
    const [m, n] = hermit(o_, i / 12);
    L += Math.hypot(m - x, n - z);
    x = m;
    z = n;
  }
  o_.L = L;
  // dlouhé vozidlo by při zatáčení mohlo zavadit o auto stojící u křižovatky: počká, nejdéle asi 12 s
  if (K && !obloukVolny(q, o_) && (u.bla = (u.bla || 0) + 1) < 240) return false;
  u.bla = 0;
  // křižovatkou projíždí vždy jen jedno auto; smery = pruhy hlavní silnice, které přitom zabere
  if (K) K.zab = { q, smery };
  // vzdálenost po oblouku se převádí na polohu za cílem, aby ti za ním viděli, kde je
  u.trp = 0;
  u.obl = o_;
  u.t = t;
  u.dir = dir;
  u.s = s;
  u.ob = u.obj = 0;
  u.odb = null;
  return true;
}
// osa vozidla jako řada bodů, metr od konců
function osa(x, z, r, l) {
  const [c, n] = vpred(r),
    k = l > 6 ? 5 : 3;
  return Array.from({ length: k }, (_, i) => {
    const t = (i / (k - 1) - 0.5) * (l - 1.8);
    return [x + c * t, z + n * t];
  });
}
function obloukVolny(q, o) {
  const l = q.userData.l,
    L = auta.filter(
      w => w !== q && w.userData.v < 1.5 && Math.hypot(w.position.x - q.position.x, w.position.z - q.position.z) < 32,
    );
  if (!L.length) return true;
  const T = L.flatMap(w => osa(w.position.x, w.position.z, w.rotation.y, w.userData.l));
  for (let i = 1; i <= 10; i++) {
    const [x, z] = hermit(o, i / 10),
      [a, b] = hermit(o, i / 10 - 0.05);
    for (const [e, f] of osa(x, z, Math.atan2(-(z - b), x - a), l))
      for (const [g, h] of T) if (Math.hypot(e - g, f - h) < 1.3) return false;
  }
  return true;
}
function hermit(o, t) {
  const a = t * t,
    b = a * t,
    h = [2 * b - 3 * a + 1, b - 2 * a + t, 3 * a - 2 * b, b - a];
  return [0, 1].map(i => h[0] * o.a[i] + h[1] * o.da[i] + h[2] * o.b[i] + h[3] * o.db[i]);
}
const zbyva = u => (u.obl ? u.obl.L - u.obl.s : 0);
// kdo už najíždí obloukem, nečeká na auto, které stojí za místem, kam míří; jinak by stáli oba
const zaCilem = (u, e) => u.obl && e.v < 0.5 && !e.obl && (e.s - u.s) * u.dir < -(e.l + u.l) / 2 - 1;
// fronta (třeba před zavřeným přejezdem) sahá až ke křižovatce, odbočit není kam
const plno = (K, u) =>
  auta.some(w => {
    const e = w.userData;
    return e.t === K.b && e.dir > 0 && e.v < 0.5 && e.s - e.l / 2 < 13 + u.l;
  });
// překážky v pruhu před autem. Vrací mezeru, u.stat = stojící překážka, u.str = o kolik uhnout chodci
function preddemnou(q, dt, i) {
  const u = q.userData,
    p = q.position,
    t = u.t,
    c = Math.cos(q.rotation.y),
    n = -Math.sin(q.rotation.y),
    dos = 12 + u.v * 2.4,
    pr = (pruh(t) + (u.stv || 0)) * u.dir,
    vl = pr * (1 - 2 * (u.ob || 0)),
    // stojící překážku auto při objíždění měří od pruhu, do kterého míří
    vc = u.obj > 0 ? -pr : vl;
  let g = 1e9,
    vp = 0;
  u.stat = 0;
  u.str = 0;
  // místo v pruhu: u blízkých věcí přímka, dál se jde po trase, aby v zatáčce nevadil protisměr
  const bok = (x, z, a, o) => {
    if (u.obl || (a < 6 && o === vl)) return (x - p.x) * n - (z - p.z) * c;
    const b = bod(t, u.s + u.dir * a);
    return -((x - b.x) * Math.sin(b.r) + (z - b.z) * Math.cos(b.r) - o) * u.dir;
  };
  const dej = (x, z, r, sire, v, druh) => {
    const dx = x - p.x,
      dz = z - p.z;
    if (dx > dos || dx < -dos || dz > dos || dz < -dos) return;
    const a = dx * c + dz * n;
    if (a < 0.5 || a > dos) return;
    const b = bok(x, z, a, druh === 1 || druh === 2 ? vc : vl);
    if (Math.abs(b) > sire) return b;
    const m = a - u.l / 2 - r;
    if (m < g) {
      g = m;
      vp = v;
      u.stat = druh;
    }
    return b;
  };
  for (const w of auta) {
    if (w === q) continue;
    const e = w.userData;
    if (e.t === t && e.dir === u.dir) {
      // kdo teprve najíždí obloukem, je ve skutečnosti o zbytek oblouku zpátky
      const d = (e.s - u.s) * u.dir + zbyva(u) - zbyva(e),
        m = d - (e.l + u.l) / 2;
      if (d > 0 && m < g && !zaCilem(u, e)) {
        g = m;
        vp = e.v;
        u.stat = 0;
      }
      continue;
    }
    if (u.ign > 0) continue;
    // cizí směr nebo oblouk: jen když mi opravdu stojí v cestě
    const o = w.position;
    if (Math.abs(o.x - p.x) > dos || Math.abs(o.z - p.z) > dos) continue;
    const f = Math.cos(w.rotation.y),
      k = -Math.sin(w.rotation.y),
      stejne = f * c + k * n,
      l = e.l / 2 - 0.9,
      z0 = g;
    for (const j of e.l > 6 ? [-1, -0.33, 0.33, 1] : [-1, 0, 1])
      dej(o.x + f * l * j, o.z + k * l * j, 1, 1.75, stejne > 0 ? e.v * stejne : 0, 0);
    if (g < z0 && stejne < 0.6 && i > w.ri && e.v < 0.3 && u.v < 0.3) {
      u.zas = (u.zas || 0) + dt;
      if (u.zas > 3) {
        u.zas = 0;
        u.ign = 2.5;
      }
    }
  }
  u.ign = Math.max(0, (u.ign || 0) - dt);
  u.sev = Math.max(0, (u.sev || 0) - dt * 0.12);
  u.duch = Math.max(0, (u.duch || 0) - dt);
  u.kon = Math.max(0, (u.kon || 0) - dt);
  if (hra) {
    if (hra.au) {
      if (!(u.duch > 0)) {
        const [e, s] = vpred(hra.r),
          l = hra.au.userData.l / 2 - 0.9,
          v = Math.max(0, hra.vx * c + hra.vz * n),
          st = Math.hypot(hra.vx, hra.vz) < 0.4 ? 2 : 0;
        for (const j of [-1, 0, 1]) dej(hra.x + e * l * j, hra.z + s * l * j, 1, 1.8, v, st);
      }
    } else if (!(hra.let?.nad > 2.5)) dej(hra.px, hra.pz, 0.8, u.cek > 20 ? 1.15 : 1.5, 0, 2); // kdo stojí jen u kraje, toho po chvíli opatrně mine
    if (!(u.ob > 0.4))
      for (const s of stoji) {
        const o = s.position;
        if (Math.abs(o.x - p.x) > dos || Math.abs(o.z - p.z) > dos) continue;
        const [e, k] = vpred(s.rotation.y),
          l = s.userData.l / 2 - 0.9;
        for (const j of [-1, 0, 1]) dej(o.x + e * l * j, o.z + k * l * j, 1, 1.75, 0, 1);
      }
  }
  if (provoz)
    for (const o of lide) {
      if (!(Math.abs(o.wx - p.x) < dos && Math.abs(o.wz - p.z) < dos)) continue;
      const b = dej(o.wx, o.wz, 0.9, 1.3, 0, 3);
      // chodec na kraji: zpomalit a uhnout, nemusí se stát
      if (b !== undefined && Math.abs(b) > 1.3 && Math.abs(b) < 2.5 && !u.obl) {
        const m = Math.abs(b);
        u.str = Math.sign(b) < 0 ? Math.min(-0.1, -(2.5 - m)) : 0;
        u.poz = 0.4;
      }
    }
  return [g, vp];
}
function provozKrok(dt, ted, zavreno) {
  if (!krizky) krizInit();
  for (const q of auta) q.visible = provoz;
  if (vystr.length)
    for (const [l, s] of vystr) l.material.color.setHex(zavreno && (ted * 1.6) % 1 < 0.5 == s > 0 ? 0xff2a1a : 0x3a0c0a);
  if (!provoz || !(dt > 0)) return;
  const n = Math.max(1, Math.ceil(dt / 0.05 - 1e-6));
  for (let i = 0; i < n; i++) ridKrok(dt / n, ted, zavreno);
}
// linka 30 staví na návsi a u severní zastávky v obou směrech; místa jsou metry po trase s3
const BUS_ZAST = [449, 690],
  BUS_STOJI = 7;
// kolik metrů zbývá k zastávce, kde se má teď stát (jinak 1e9)
function busZastavka(q, u, dt) {
  for (const z of BUS_ZAST) {
    const d = (z - u.s) * u.dir,
      k = z * u.dir;
    if (d < -12 && u.byl === k) u.byl = 0;
    if (u.byl === k || d < -3 || d > 70) continue;
    if (d < 1.5 && u.v < 0.3) {
      if (!u.stz) zv('dverebus', 6, q.position.x, q.position.z);
      u.stz = (u.stz || 0) + dt;
      if (u.stz > BUS_STOJI) {
        u.stz = 0;
        u.byl = k;
        zv('dverebus', 6, q.position.x, q.position.z);
        continue;
      }
    }
    return Math.max(0, d);
  }
  return 1e9;
}
let ridN = 0;
function ridKrok(dt_, ted, zavreno) {
  ridN++;
  const nav = (blizko.n ??= blizko(cesty.s3, ...D.mista[1])),
    X = hra ? (hra.au ? hra.x : hra.px) : cam.position.x,
    Z = hra ? (hra.au ? hra.z : hra.pz) : cam.position.z,
    blik = (ted * 1.45) % 1 < 0.5;
  auta.forEach((q, i) => (q.ri = i));
  for (const K of krizky) if (K.zab && (!K.zab.q.userData.obl || !auta.includes(K.zab.q))) K.zab = null;
  for (let i = 0; i < auta.length; i++) {
    const q = auta[i],
      u = q.userData,
      t = u.t,
      bl = Math.abs(q.position.x - X) < 230 && Math.abs(q.position.z - Z) < 230;
    // vzdálená auta stačí počítat každý druhý krok
    u.dn = (u.dn || 0) + dt_;
    if (!bl && (ridN + i) % 2) continue;
    const dt = u.dn;
    u.dn = 0;
    if (!u.oz) {
      ozivit(q);
      u.oz = 1;
    }
    let v0 = u.v0,
      g = 1e9,
      vp = 0,
      bli = 0;
    // zácpa, která se sama nerozjede: auto mimo záběr se přesune na začátek průtahu, v záběru si vynutí průjezd
    u.stoj = u.v < 0.2 ? (u.stoj || 0) + dt : 0;
    if (u.stoj > 45 && !zavreno) {
      const p = q.position,
        d = u.dir || 1,
        s = d > 0 ? 1 : cesty.s1.L - 1,
        e = bod(cesty.s1, s);
      if (
        !vidno(p.x, p.y, p.z, u.l) &&
        !vidno(e.x, e.y, e.z, u.l) &&
        !auta.some(w => w !== q && Math.hypot(w.position.x - e.x, w.position.z - e.z) < 22)
      ) {
        Object.assign(u, {
          t: cesty.s1,
          dir: d,
          s,
          obl: null,
          ob: 0,
          obj: 0,
          odb: undefined,
          kam: 0,
          trp: 0,
          bla: 0,
          cek: 0,
          stoj: 0,
          vid: 0,
        });
        u.nx = u.nz = u.rx = u.rz = 0;
        q.position.set(e.x, e.y, e.z);
        opravAuto(q);
        continue;
      }
      u.ign = 2.5;
      u.bla = 240;
    }
    // zatáčky a náves
    const vm = t.vm || meze_(t);
    if (!u.obl) {
      const k = u.s / 4;
      for (let j = 0; j < 5; j++) {
        const m = vm[Math.round(k + u.dir * j * 1.5)];
        if (m) v0 = Math.min(v0, Math.sqrt(m * m + 2 * 1.8 * j * 6));
      }
    } else v0 = Math.min(v0, u.l > 6 ? 4 : 5.5);
    if (t === cesty.s3) {
      if (navrh && Math.abs(u.s - nav) < 55) v0 = Math.min(v0, 7);
      if (Math.abs(u.s - PREJ) < 45) v0 = Math.min(v0, 8.3);
      // přejezd: na výstraze stát, a nevjíždět, když za kolejemi není místo
      // od severu se stojí už před vlečkou
      const d = (PREJ - (u.dir > 0 ? 29 : 7) * u.dir - u.s) * u.dir - u.l / 2;
      if (d > -1 && d < 90) {
        let st = zavreno && d > (u.v * u.v) / 14 - 1;
        if (!st && d < 25)
          for (const w of auta) {
            const e = w.userData,
              m = (e.s - PREJ) * u.dir;
            if (w !== q && e.t === t && e.dir === u.dir && e.v < 1.2 && m > (u.dir > 0 ? -29 : -7) && m - e.l / 2 < 7 + u.l)
              st = 1;
          }
        if (st) g = d;
      }
    }
    // kaskadérský úkol: k uzavřenému mostu nikdo nevjede, kdo je uvnitř, vyjede ven
    const uz = t === cesty.s3 && uzavirka();
    if (uz) {
      const d = (u.dir > 0 ? uz[0] - u.s : u.s - uz[1]) - u.l / 2;
      if (d > -2 && d < 90) g = Math.min(g, Math.max(0, d));
    }
    if (q.druh_ == 'bus' && t === cesty.s3 && !u.obl) {
      const d = busZastavka(q, u, dt);
      if (d < 1e8) {
        // rozestup RID.s0 je pro auto před sebou, na zastávku se dojede přesně
        g = Math.min(g, d + RID.s0);
        v0 = Math.min(v0, Math.sqrt(1 + 2.4 * d));
        if (d < 25) bli = -1;
      }
    }
    // křižovatky a konce silnic
    if (!u.obl)
      for (const K of krizky) {
        if (t === K.b && u.dir < 0 && u.s < 60) {
          u.kam ||= Math.random() < 0.5 ? 1 : -1;
          // blinkr podle toho, na kterou stranu se odbočí
          const b = bod(K.t, K.S).r + (u.kam < 0 ? Math.PI : 0);
          bli = uhel(b - q.rotation.y) > 0 ? 1 : -1;
          const d = u.s - u.l / 2 - 8.5;
          v0 = Math.min(v0, Math.sqrt(9 + 3.2 * Math.max(0, d)));
          if (d < 4.5) u.trp = (u.trp || 0) + dt;
          // kdo čeká dlouho, toho ostatní pustí
          if (u.trp > 18 && !(K.prosi?.userData.trp > 18)) K.prosi = q;
          // vpravo stačí volný bližší pruh, vlevo musí být volno z obou stran
          if (
            d < 4.5 &&
            volnoHlavni(K, q, bli < 0 ? u.kam : 0, u.trp) &&
            oblouk(q, K.t, u.kam, meze(K.S + u.kam * (9 + u.l / 2), 0, K.t.L), K, bli < 0 ? [u.kam] : [1, -1])
          ) {
            u.kam = 0;
          } else if (d < g) {
            g = Math.max(0, d);
            vp = 0;
          }
        } else if (t === K.t) {
          const d = (K.S - u.s) * u.dir;
          if (K.zab && K.zab.q !== q && K.zab.smery.includes(u.dir)) {
            const m = d - (K.zab.q.userData.l > 6 ? 17 : 11) - u.l / 2;
            if (m > -3 && m < 60 && m > (u.v * u.v) / 15 - 3) g = Math.min(g, Math.max(0, m));
          }
          if (K.prosi && !K.zab) {
            const m = d - 17 - u.l / 2;
            if (!(K.prosi.userData.trp > 18) || !auta.includes(K.prosi)) K.prosi = null;
            else if (m > -1 && m < 60 && m > (u.v * u.v) / 6) g = Math.min(g, m);
          }
          if (d < 0 || d > 75) {
            if (u.odb === K || u.odb === 0) u.odb = undefined;
            continue;
          }
          if (t === cesty.s1 && d < 60) v0 = Math.min(v0, u.l > 6 ? 10 : 12);
          if (u.odb === undefined) {
            let m = 0;
            for (const w of auta) if (w.userData.t === K.b || w.userData.odb === K) m++;
            // linka 30 z hlavní silnice vždy zabočí do obce a z trasy přes obec neodbočuje
            const bus = q.druh_ == 'bus';
            u.odb = m < K.n && (bus ? K.b === cesty.s3 : Math.random() < 0.7) ? K : 0;
          }
          // jede rovně dál, ať nezablokuje hlavní silnici
          if (u.odb === K && d < 45 && plno(K, u)) u.odb = 0;
          if (u.odb === K) {
            const b = bod(K.b, 6).r,
              vlevo_ = uhel(b - q.rotation.y) > 0,
              e = d - 7 - u.l / 2;
            bli = vlevo_ ? 1 : -1;
            v0 = Math.min(v0, Math.sqrt(16 + 3.2 * Math.max(0, e)));
            if (e < 1.5) {
              if (
                !(vlevo_ ? volnoHlavni(K, q, -u.dir, (u.trp = (u.trp || 0) + dt)) : !K.zab) ||
                !oblouk(q, K.b, 1, 10 + u.l / 2, K, vlevo_ ? [-u.dir] : [])
              )
                g = Math.min(g, Math.max(0, e));
            }
          }
        }
      }
    if (u.t !== t) {
      // právě odbočil, zbytek až v dalším kroku
      continue;
    }
    if (!u.obl) {
      const kon = u.dir > 0 ? t.L - u.s : u.s,
        jako = t !== cesty.s1 && u.dir < 0;
      if (!jako && kon < 40) {
        const e = bod(t, u.dir > 0 ? t.L : 0),
          s1 = t === cesty.s1,
          f = s1 ? bod(t, u.dir > 0 ? 0 : t.L) : e;
        if (kon < u.l / 2 + 7) {
          if (!s1 && u.l < 6 && vidno(e.x, e.y, e.z)) {
            // na konci silnice se před očima otočí
            if (u.v < 5) oblouk(q, t, -u.dir, u.s - u.dir * 1.5);
          } else if (
            !vidno(q.position.x, q.position.y, q.position.z, u.l) &&
            !vidno(f.x, f.y, f.z, u.l) &&
            !auta.some(w => {
              const e = w.userData,
                d = s1 ? (u.dir > 0 ? e.s : t.L - e.s) : t.L - e.s;
              return w !== q && e.t === t && e.dir === (s1 ? u.dir : -u.dir) && d < 9 + (e.l + u.l) / 2;
            })
          ) {
            if (s1) u.s = u.dir > 0 ? 1 : t.L - 1;
            else u.dir *= -1;
            u.ob = u.obj = 0;
          } else g = Math.min(g, Math.max(0, kon - u.l / 2));
        }
        v0 = Math.min(v0, 4 + kon * 0.3);
      }
    }
    // co je přede mnou
    if (bl || hra?.let) {
      const [a, b] = preddemnou(q, dt, i);
      if (a < g) {
        g = a;
        vp = b;
      } else u.stat = 0;
    } else {
      u.stat = 0;
      for (const w of auta) {
        const e = w.userData;
        if (w === q || e.t !== t || e.dir !== u.dir) continue;
        const d = (e.s - u.s) * u.dir + zbyva(u) - zbyva(e),
          m = d - (e.l + u.l) / 2;
        if (d > 0 && m < g && !zaCilem(u, e)) {
          g = m;
          vp = e.v;
        }
      }
    }
    if ((u.poz = Math.max(0, (u.poz || 0) - dt)) > 0) v0 = Math.min(v0, 6.5);
    // objetí stojící překážky, jen když je protisměr volný
    if (u.obj > 0) {
      v0 = Math.min(v0, 5);
      u.obj -= dt * Math.max(u.v, 0.6);
    } else if ((u.stat === 1 || u.stat === 2) && u.v < 0.5 && g < 9 && !u.obl) {
      u.cek = (u.cek || 0) + dt;
      // zvuk podle u.cek > 3 zatroubí (zvuk.js)
      if (u.cek > (u.stat === 2 ? 5 : 2.2)) {
        const pd = u.s + u.dir * 20;
        let ok = !(t === cesty.s3 && Math.abs(pd - PREJ) < 40);
        for (const w of auta) {
          const e = w.userData,
            d = (e.s - u.s) * u.dir;
          if (w !== q && e.t === t && e.dir !== u.dir && d > -8 && d < (u.cek > 20 ? 20 + e.v * 3 : 34 + e.v * 5)) ok = false;
        }
        if (ok) {
          u.obj = g + u.l + 13;
          u.cek = 0;
        }
      }
    } else u.cek = Math.max(0, (u.cek || 0) - dt);
    if (u.sok > 0) {
      u.sok -= dt;
      v0 = 0;
      bli = 2;
    }
    const ss = (u.stat ? 4.2 : RID.s0) + Math.max(0, u.v * RID.T + (u.v * (u.v - vp)) / (2 * Math.sqrt(RID.a * RID.b))),
      a = v0 < 0.05 ? -9 : RID.a * (1 - (u.v / v0) ** 4 - (g < 1e8 ? (ss / Math.max(g, 0.15)) ** 2 : 0)),
      ac = meze(a, -8.5, RID.a) * (u.l > 6 && a > 0 ? 0.55 : 1),
      v1 = Math.max(0, u.v + ac * dt),
      dv = (v1 - u.v) / dt;
    u.v = g < 0.4 ? 0 : v1;
    u.br = dv < -0.7 || u.v < 0.25 ? 0.25 : Math.max(0, (u.br || 0) - dt);
    const ds = u.v * dt;
    let x, z, y, r;
    const o = u.obl;
    if (o) {
      o.s += ds;
      const k = Math.min(1, o.s / o.L),
        [m, l] = hermit(o, k),
        [m0, l0] = hermit(o, Math.max(0, k - 0.04)),
        [m1, l1] = hermit(o, Math.min(1, k + 0.04));
      x = m;
      z = l;
      y = vyska(x, z);
      r = Math.atan2(-(l1 - l0), m1 - m0);
      bli = bli || o.bl || 0;
      if (k >= 1) u.obl = null;
    } else {
      u.s = meze(u.s + ds * u.dir, 0, t.L);
      u.ob = (u.ob || 0) + ((u.obj > 0 ? 1 : 0) - (u.ob || 0)) * Math.min(1, (u.v * dt) / 2.6);
      u.stv = (u.stv || 0) + ((u.str || 0) - (u.stv || 0)) * Math.min(1, dt * 1.5);
      // poloha přední a zadní nápravy na trase dá plynulé natočení i v ostrém zlomu
      const ob0 = u.ob0 ?? u.ob,
        R = u.l > 6 ? 3.6 : 1.6,
        w = (pruh(t) + u.stv) * u.dir * (1 - 2 * u.ob),
        A = bod(t, u.s + R),
        B = bod(t, u.s - R),
        ex = A.x - B.x,
        ez = A.z - B.z,
        l = Math.hypot(ex, ez) || 1;
      r = Math.atan2(-ez, ex) + (u.dir < 0 ? Math.PI : 0);
      x = (A.x + B.x) / 2 - (ez / l) * w * 1;
      z = (A.z + B.z) / 2 + (ex / l) * w;
      y = (A.y + B.y) / 2;
      if (naMostu(x, z)) y = Math.max(y, vyska(x, z));
      // při vyhnutí se auto natočí po směru, kterým se opravdu pohybuje
      if (ds > 0.001) r += meze(Math.atan2(2 * pruh(t) * (u.ob - ob0), ds), -0.6, 0.6);
      u.ob0 = u.ob;
      if (u.obj > 0 && u.ob < 0.6) bli = bli || 1;
      else if (u.ob > 0.4) bli = bli || -1;
    }
    // náraz od hráče auto vychýlí, pak se vrátí do stopy
    if (u.rx || u.rz || u.nx || u.nz) {
      const k = Math.exp(-dt * 4),
        h = u.sok > 0 ? 1 : Math.exp(-dt * 0.9 * Math.min(1, u.v));
      u.nx = ((u.nx || 0) + (u.rx || 0) * dt) * h;
      u.nz = ((u.nz || 0) + (u.rz || 0) * dt) * h;
      u.rx = Math.abs(u.rx) < 0.05 ? 0 : u.rx * k;
      u.rz = Math.abs(u.rz) < 0.05 ? 0 : u.rz * k;
      if (Math.abs(u.nx) + Math.abs(u.nz) < 0.02) u.nx = u.nz = 0;
      if (volno(x + u.nx, z + u.nz)) {
        x += u.nx;
        z += u.nz;
      } else u.rx = u.rz = 0;
      y = Math.max(y, vyska(x, z));
    }
    const r0 = q.rotation.y,
      w_ = u.vid ? uhel(r - r0) / dt : 0;
    q.position.set(x, y + 0.05, z);
    q.rotation.set(0, r, 0);
    if (bl) {
      const A = vyska(x + Math.cos(r) * 1.4, z - Math.sin(r) * 1.4),
        B = vyska(x - Math.cos(r) * 1.4, z + Math.sin(r) * 1.4);
      u.kl = (u.kl || 0) + (Math.atan((A - B) / 2.8) - (u.kl || 0)) * Math.min(1, dt * 8);
      q.rotation.z = u.kl;
      q.rotation.order = 'YZX';
    }
    u.vid = 1;
    u.toc = ((u.toc || 0) + ds) % 1000;
    u.nk = (u.nk || 0) + (meze(w_ * u.v * 0.005, -0.05, 0.05) - (u.nk || 0)) * Math.min(1, dt * 5);
    u.kp = (u.kp || 0) + (meze(dv * 0.004, -0.03, 0.015) - (u.kp || 0)) * Math.min(1, dt * 6);
    q.material.uk?.value.set(
      u.v > 0.5 ? meze(Math.atan((2.6 * w_) / Math.max(u.v, 1)), -0.55, 0.55) : q.material.uk.value.x,
      u.toc,
      u.nk,
      u.kp,
    );
    q.material.us?.value.set(u.br > 0 ? 1 : 0, blik ? bli : 0);
  }
}
