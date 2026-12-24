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
function popVykopni(q, x, z, vx, vz) {
  const [X, Z] = popKde(q),
    v = Math.hypot(vx, vz),
    d = Math.hypot(X - x, Z - z) || 1,
    // hlavně po směru jízdy, trochu stranou od auta
    b = (q[4] ??= {
      p: new THREE.Vector3(X, 0, Z),
      v: new THREE.Vector3(),
      w: new THREE.Vector3(),
      r: new THREE.Quaternion().setFromRotationMatrix(q[0]),
      d: q[0].clone(),
      y0: vyska(X, Z) + POP_T,
      klid: 0,
      cas: 0,
    });
  if (!b.p.y) b.p.y = b.y0;
  popUvolni(q);
  b.ruka = 0.35;
  b.klid = 0;
  b.v.set(
    vx * 1.08 + ((X - x) / d) * (0.6 + v * 0.12),
    0.8 + Math.min(4, v * 0.17),
    vz * 1.08 + ((Z - z) / d) * (0.6 + v * 0.12),
  );
  const o = Math.min(9, v * 0.7);
  b.w.set((b.v.z / (v + 1)) * o, (Math.random() - 0.5) * o, (-b.v.x / (v + 1)) * o);
  zv('popel', Math.min(20, 3 + v), X, Z);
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
  const [a, r, u, dr, jed] = popZ,
    X = hra.au ? hra.x : hra.px,
    Z = hra.au ? hra.z : hra.pz;
  popel.L.forEach((q, i) => {
    const b = q[4];
    if (!b) return;
    b.ruka -= dt;
    if (b.klid > 0.4) {
      // leží; auta z provozu ji odhodí znovu a mimo dohled se vrátí ke svým vratům
      for (const o of auta) {
        const w = o.userData,
          p = o.position;
        if (o.visible && w.v > 1 && Math.abs(p.x - b.p.x) < 7 && popVObrysu(q, p.x, p.z, o.rotation.y, w.l, 0.1)) {
          const [c, n] = vpred(o.rotation.y);
          return popVykopni(q, p.x, p.z, c * w.v, n * w.v);
        }
      }
      b.cas += dt;
      if (b.cas > 25 && Math.min(k2(b.p.x, b.p.z, X, Z), k2(q[2], q[3], X, Z)) > 90) popDomu(q, i);
      return;
    }
    b.v.y -= 9.81 * dt;
    // zeď a plot ji zastaví; u plotu ale stojí, tak odtud smí
    const x = b.p.x + b.v.x * dt,
      z = b.p.z + b.v.z * dt;
    if (b.p.y - vyska(x, z) < 2 && !volno(x, z) && volno(b.p.x, b.p.z)) {
      b.v.x *= -0.35;
      b.v.z *= -0.35;
      if (Math.hypot(b.v.x, b.v.z) > 1) zv('popel', 5, x, z);
    }
    b.p.addScaledVector(b.v, dt);
    const uh = b.w.length() * dt;
    if (uh > 1e-6) b.r.premultiply(dr.setFromAxisAngle(a.copy(b.w).normalize(), uh)).normalize();
    let pod = 0,
      dop = 0;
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
        T = Math.min(J * 0.55, t / (1 + r.lengthSq() / I));
      dop = Math.max(dop, -u.y);
      a.set((-u.x / t) * T, J, (-u.z / t) * T);
      b.v.add(a);
      b.w.addScaledVector(r.cross(a), 1 / I);
    }
    b.p.y -= pod;
    if (pod) {
      b.w.multiplyScalar(1 - 1.6 * dt);
      if (dop > 1.4) zv('popel', Math.min(12, dop * 2), b.p.x, b.p.z);
    }
    b.klid = pod && b.v.lengthSq() < 0.09 && b.w.lengthSq() < 0.25 ? b.klid + dt : 0;
    if (b.klid > 0.4) {
      popPrekazka(q);
      b.cas = 0;
    }
    q[0].compose(b.p, b.r, jed);
    q[0].multiply(popM);
    popKresli(q, i);
  });
}
const popM = new THREE.Matrix4().makeTranslation(0, -POP_T, 0);
function popDomu(q, i) {
  popUvolni(q);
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
