// ---------- popelnice odletí, když do nich auto strčí ----------
// Každá v pohybu má q[4] = { poloha, rychlost, otáčení }; stojící a už doléhající hlídá jako překážku kmeny (pro chodce i auta).
const POP_R = 0.32,
  POP_K = [], // rohy krabice kolem těžiště
  POP_T = 0.55, // výška těžiště
  popZ = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Quaternion(), new THREE.Vector3(1, 1, 1)];
for (const x of [-0.28, 0.28])
  for (const y of [-0.54, 0.5]) for (const z of [-0.36, 0.36]) POP_K.push(new THREE.Vector3(x, y, z));
const popKde = q => (q[4] ? [q[4].p.x, q[4].p.z] : [q[2], q[3]]);
// zapíše popelnici mezi překážky; q[5] = [seznam políčka, záznam]
function popPrekazka(q) {
  const [x, z] = popKde(q),
    L = (kmeny[Math.floor(x / 4) + ',' + Math.floor(z / 4)] ??= []),
    e = [x, z, POP_R, 0];
  L.push(e);
  q[5] = [L, e];
}
function popUvolni(q) {
  if (!q[5]) return;
  const i = q[5][0].indexOf(q[5][1]);
  if (i >= 0) q[5][0].splice(i, 1);
  q[5] = null;
}
// stojí bod q v obrysu auta (x, z, natočení, délka) zvětšeném o m?
function popVObrysu(q, x, z, r, l, m) {
  const [X, Z] = popKde(q),
    [c, n] = vpred(r),
    dx = X - x,
    dz = Z - z;
  return Math.abs(dx * c + dz * n) < l / 2 + 0.45 + m && Math.abs(dx * n - dz * c) < 1.35 + m;
}
// Popelnice stojí u plotu, takže rovně před autem bývá plot. Vrátí směr co nejblíž směru jízdy, kterým je kousek volno;
// když žádný není, letí rovně a vysoko přes plot (jen ne do domu).
const POP_UHLY = [0, 0.2, 0.4, 0.65, 0.9, 1.2, 1.5].flatMap(u => (u ? [u, -u] : [0]));
function popSmer(X, Z, u0, strana) {
  for (const w of POP_UHLY) {
    const u = u0 + w * strana,
      c = Math.cos(u),
      n = Math.sin(u);
    let ok = 1;
    for (let d = 0.4; ok && d < 5; d += 0.4) if (!volno(X + c * d, Z + n * d)) ok = 0;
    if (ok) return [c, n, 0];
  }
  return [Math.cos(u0), Math.sin(u0), 1];
}
// vyndá popelnici od vrat do pohybu: p těžiště, v rychlost, w otáčení, r natočení, d původní místo
const popPohyb = q =>
  (q[4] ??= {
    p: new THREE.Vector3(q[2], vyska(q[2], q[3]) + POP_T, q[3]),
    v: new THREE.Vector3(),
    w: new THREE.Vector3(),
    r: new THREE.Quaternion().setFromRotationMatrix(q[0]),
    d: q[0].clone(),
    klid: 0,
    cas: 0,
  });
function popVykopni(q, x, z, vx, vz) {
  const i = popel.L.indexOf(q);
  const [X, Z] = popKde(q),
    v = Math.hypot(vx, vz),
    b = popPohyb(q);
  popUvolni(q);
  b.ruka = 0.6;
  b.klid = 0;
  // směr jízdy, trochu stranou podle toho, kterým bokem ji auto trefí
  const st = Math.sign(vx * (Z - z) - vz * (X - x)) || 1,
    [c, n, pres] = popSmer(X, Z, Math.atan2(vz, vx) + st * 0.12, st),
    V = (v < 2 ? v * 1.1 + 0.6 : Math.min(v, 16) * 0.8 + 1.4) * (pres ? 0.6 : 1);
  b.pres = pres;
  b.v.set(c * V, v < 2 ? 0.6 : pres ? 5.5 + Math.min(2, v * 0.1) : 2.4 + Math.min(3, v * 0.18), n * V);
  const o = Math.min(9, v * 0.7);
  b.w.set((b.v.z / (v + 1)) * o, (Math.random() - 0.5) * o, (-b.v.x / (v + 1)) * o);
  zv('popel', Math.min(20, 3 + v), X, Z);
  b.muj = 1;
  b.cil = null;
  popPosli(i);
}
// před krokem jízdy: co by auto právě zasáhlo, to odletí a auto jen lehce zpomalí
function popAuto(h, L, dt) {
  const v = Math.hypot(h.vx, h.vz);
  if (h.sk && h.sk.y - h.sk.g > 1) return;
  for (const q of popel.L) {
    const [X, Z] = popKde(q);
    if (Math.abs(X - h.x) > 7 || Math.abs(Z - h.z) > 7 || q[4]?.ruka > 0) continue;
    if (!popVObrysu(q, h.x, h.z, h.r, L, 0.06 + v * dt)) continue;
    popVykopni(q, h.x, h.z, h.vx, h.vz);
    const k = L > 6 ? 0.995 : 0.965;
    h.vx *= k;
    h.vz *= k;
    if (v > 5) hra.tres = Math.max(hra.tres || 0, 0.08);
  }
}
// tuhé těleso: tíha, odraz a tření v rozích krabice
function popKrok(dt) {
  if (!popel) return;
  popPrijmi(dt);
  const [a, r, u, dr] = popZ,
    X = hra.au ? hra.x : hra.px,
    Z = hra.au ? hra.z : hra.pz;
  popel.L.forEach((q, i) => {
    const b = q[4];
    if (!b) return;
    b.ruka -= dt;
    if (b.cil) {
      // dolétla někomu jinému: plynule na místo, kde leží u něj
      const k = Math.min(1, dt * 8);
      b.p.lerp(b.cil.p, k);
      b.r.slerp(b.cil.r, k);
      if (b.p.distanceTo(b.cil.p) < 0.01) {
        b.p.copy(b.cil.p);
        b.r.copy(b.cil.r);
        b.cil = null;
        b.klid = 1;
        popPrekazka(q);
      }
      return popZapis(q, i);
    }
    if (b.klid > 0.4) {
      // leží; auta z provozu ji odhodí znovu a mimo dohled se vrátí ke svým vratům
      // provoz má každý hráč vlastní, takže ve společné hře odhodí jen popelnici, za kterou odpovídám já
      if (b.muj || !sit.hraci.size)
        for (const o of auta) {
          const w = o.userData,
            p = o.position;
          if (o.visible && w.v > 1 && Math.abs(p.x - b.p.x) < 7 && popVObrysu(q, p.x, p.z, o.rotation.y, w.l, 0.1)) {
            const [c, n] = vpred(o.rotation.y);
            return popVykopni(q, p.x, p.z, c * w.v, n * w.v);
          }
        }
      b.cas += dt;
      const daleko = (x, z) => Math.min(k2(b.p.x, b.p.z, x, z), k2(q[2], q[3], x, z)) > 90;
      if (b.cas > 25 && daleko(X, Z) && [...sit.hraci.values()].every(h => daleko(h.x, h.z))) popDomu(q, i);
      return;
    }
    b.v.y -= 9.81 * dt;
    // od zdi a plotu se odrazí a po délce jede dál; přes plot přeletí, přes dům ne
    const x = b.p.x + b.v.x * dt,
      z = b.p.z + b.v.z * dt;
    const zed =
      (uDomu(x, z, 0.35) && !uDomu(b.p.x, b.p.z, 0.35)) ||
      (!b.pres && volno(b.p.x, b.p.z) && !volno(x, z) && b.p.y - vyska(x, z) < 2);
    if (zed) {
      // odrazí se jen složka do překážky, podél ní klouže dál; v tomhle kroku se jen kousek odsune
      const N = normala(b.p.x, b.p.z) || [-b.v.x, -b.v.z].map(a => a / (Math.hypot(b.v.x, b.v.z) || 1)),
        k = b.v.x * N[0] + b.v.z * N[1];
      if (k < 0) {
        b.v.x -= 1.35 * k * N[0];
        b.v.z -= 1.35 * k * N[1];
        if (k < -1) zv('popel', 5, x, z);
      }
      b.p.x += N[0] * 0.05 - b.v.x * dt;
      b.p.z += N[1] * 0.05 - b.v.z * dt;
    }
    b.p.addScaledVector(b.v, dt);
    const uh = b.w.length() * dt;
    if (uh > 1e-6) b.r.premultiply(dr.setFromAxisAngle(a.copy(b.w).normalize(), uh)).normalize();
    let pod = 0,
      dop = 0;
    const E0 = b.v.lengthSq() + 0.13 * b.w.lengthSq();
    for (const k of POP_K) {
      r.copy(k).applyQuaternion(b.r);
      const h = b.p.y + r.y - vyska(b.p.x + r.x, b.p.z + r.z);
      if (h > 0) continue;
      pod = Math.min(pod, h);
      // rychlost rohu; impulz J s momentem setrvačnosti koule o stejném rozložení hmoty
      u.copy(b.w).cross(r).add(b.v);
      if (u.y >= 0) continue;
      const I = 0.13,
        J = (-u.y * (u.y < -1.2 ? 1.32 : 1)) / (1 + (r.x * r.x + r.z * r.z) / I),
        t = Math.hypot(u.x, u.z) || 1,
        T = Math.min(J * 0.8, t / (1 + r.lengthSq() / I));
      dop = Math.max(dop, -u.y);
      a.set((-u.x / t) * T, J, (-u.z / t) * T);
      b.v.add(a);
      b.w.addScaledVector(r.cross(a), 1 / I);
    }
    // rohy se počítají jeden po druhém, dohromady ale zem nesmí popelnici zrychlit
    const E1 = b.v.lengthSq() + 0.13 * b.w.lengthSq();
    if (E1 > E0) {
      const k = Math.sqrt(E0 / E1);
      b.v.multiplyScalar(k);
      b.w.multiplyScalar(k);
    }
    b.p.y -= pod;
    if (pod) {
      b.w.multiplyScalar(1 - 1.6 * dt);
      // hranatá popelnice se po zemi nekutálí jako míč
      b.v.x *= 1 - 1.1 * dt;
      b.v.z *= 1 - 1.1 * dt;
      if (dop > 1.4) zv('popel', Math.min(12, dop * 2), b.p.x, b.p.z);
    }
    // doléhání: skoro stojící se utlumí, jinak by se na nerovné zemi klepala donekonečna
    const tichy = pod && b.v.lengthSq() < 0.5 && b.w.lengthSq() < 1.5;
    if (tichy) {
      const k = Math.exp(-6 * dt);
      b.v.multiplyScalar(k);
      b.w.multiplyScalar(k);
    }
    b.dol = tichy ? 0.15 : Math.max(0, (b.dol || 0) - dt);
    b.klid = b.dol && b.w.lengthSq() < 0.3 ? b.klid + dt : 0;
    if (b.klid > 0.4) {
      popPrekazka(q);
      b.cas = 0;
      if (b.muj) popPosli(i);
    }
    popZapis(q, i);
  });
}
function popZapis(q, i) {
  q[0].compose(q[4].p, q[4].r, popZ[4]);
  q[0].multiply(popM);
  popKresli(q, i);
}
const popM = new THREE.Matrix4().makeTranslation(0, -POP_T, 0);
function popDomu(q, i) {
  popUvolni(q);
  popNechci(i);
  q[0].copy(q[4].d);
  q[4] = null;
  popPrekazka(q);
  popKresli(q, i);
}
// jedna popelnice do sítě, ve které zrovna je
function popKresli(q, i) {
  const n = popel.N.indexOf(i),
    m = n < 0 ? popel.dal : popel.bliz;
  m.setMatrixAt(n < 0 ? i : n, q[0]);
  m.instanceMatrix.needsUpdate = true;
}

// ---- společná hra
// Pole o v mém stavu: nejvýš POP_N popelnic, které jsem odkopl naposled, každá jednou, od nejstarší:
// [verze, číslo, x, y, z, natočení ×4] = leží tady; a navíc [rychlost ×3, otáčení ×3, přes plot] = právě odletěla.
// Let si každý spočítá sám ze stejného začátku, konec srovná zpráva o dopadu. Kdo ji odkopl naposled, ten za ni odpovídá.
// Verze má každá popelnice svou (q[6] = [verze, čí]): náraz +2, dopad +1. Vyšší vyhrává, při shodě větší id hráče, takže
// i když do ní dva strčí naráz nebo někomu vypadne spojení, všichni skončí u stejné.
const POP_N = 4,
  popMoje = [];
let popZnovu = 0; // za jak dlouho seznam zopakovat, kdyby se zpráva cestou ztratila
function popNechci(i, tise) {
  const k = popMoje.findIndex(e => e[1] == i);
  if (k < 0) return;
  popMoje.splice(k, 1);
  if (!tise) sitPole('o', popMoje.slice());
}
function popPosli(i) {
  const b = popel.L[i][4],
    c = a => a.map(q => Math.round(q * 100) || 0),
    ver = (popel.L[i][6]?.[0] || 0) + (b.klid > 0.4 ? 1 : 2),
    e = [ver, i, ...c([...b.p.toArray(), ...b.r.toArray()])];
  if (b.klid <= 0.4) e.push(...c([...b.v.toArray(), ...b.w.toArray()]), b.pres ? 1 : 0);
  popel.L[i][6] = [ver, sit.ja || ''];
  popNechci(i, 1);
  popMoje.push(e);
  if (popMoje.length > POP_N) popMoje.shift();
  popZnovu = 0.6;
  sitPole('o', popMoje.slice());
}
// cizí data: jen celá čísla v mezích, popelnice nejvýš 150 m od svých vrat a u země
function popOver(e) {
  if (!Array.isArray(e) || (e.length != 9 && e.length != 16) || !e.every(Number.isInteger)) return null;
  const q = popel.L[e[1]];
  if (!q || !sitCele(e[0], 1e6)) return null;
  const c = e.slice(2).map(a => a / 100),
    [x, y, z] = c;
  if (Math.abs(x - q[2]) > 150 || Math.abs(z - q[3]) > 150 || Math.abs(x) > D.W / 2 - 4 || Math.abs(z) > D.H / 2 - 4) return null;
  if (!(Math.abs(y - vyska(x, z)) < 12)) return null;
  const r = new THREE.Quaternion(c[3], c[4], c[5], c[6]);
  if (!(r.length() > 0.5 && r.length() < 1.5)) return null;
  const o = { ver: e[0], i: e[1], p: new THREE.Vector3(x, y, z), r: r.normalize() };
  if (e.length == 16) {
    o.v = new THREE.Vector3(c[7], c[8], c[9]).clampLength(0, 25);
    o.w = new THREE.Vector3(c[10], c[11], c[12]).clampLength(0, 25);
    o.pres = e[15] ? 1 : 0;
  }
  return o;
}
function popPrijmi(dt) {
  if (popZnovu > 0 && (popZnovu -= dt) <= 0) sitPole('o', popMoje.slice());
  for (const h of sit.hraci.values()) {
    if (h.oV !== h.o) {
      h.oV = h.o;
      if (Array.isArray(h.o) && !sit.skryti.has(h.id))
        for (const e of h.o.slice(0, POP_N)) {
          const o = popOver(e);
          if (!o || !popNovejsi(o, h.id)) continue;
          // auto toho hráče je vidět asi o 150 ms později, popelnice s ním
          (h.oF ??= []).push([0.15, o]);
        }
    }
    if (h.oF?.length) {
      for (const f of h.oF) f[0] -= dt;
      while (h.oF.length && h.oF[0][0] <= 0) popCizi(h.oF.shift()[1], h.id);
    }
  }
}
function popNovejsi(o, id) {
  const [n, kdo] = popel.L[o.i][6] || [0, ''];
  return o.ver > n || (o.ver == n && id > kdo);
}
function popCizi(o, id) {
  if (!popNovejsi(o, id)) return;
  const q = popel.L[o.i],
    b = popPohyb(q);
  q[6] = [o.ver, id];
  popNechci(o.i);
  popUvolni(q);
  b.muj = b.klid = b.cas = 0;
  if (o.v) {
    b.p.copy(o.p);
    b.r.copy(o.r);
    b.v.copy(o.v);
    b.w.copy(o.w);
    b.pres = o.pres;
    b.ruka = 0.6;
    b.cil = null;
    zv('popel', Math.min(20, 3 + o.v.length()), o.p.x, o.p.z);
  } else b.cil = o;
}
