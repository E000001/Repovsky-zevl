// ---------- pohyb pěšky ----------
function pesKrok(dt) {
  const h = hra,
    f = plyn() - brzda(),
    s = -vlevo();
  let v = 0;
  if (f || s) {
    const th = Math.atan2(s, f);
    if (h.zam && Math.abs(uhel(th - h.zam.T)) > 0.44) h.zam = null;
    h.zpt = Math.abs(th) > 2.6 ? (h.zpt || 0) + dt : 0;
    if (!h.zam && h.zpt > 0.45) h.zam = { T: th, U: h.cr - th };
    const u =
        (h.zam ? h.zam.U : h.cr - th) +
        Math.sin(h.dech * 1.3) * Math.min(0.9, h.prom * 0.5) +
        (h.toc > 0 ? Math.sin(h.dech * 3) * 0.6 : 0),
      mk = Math.min(1, Math.hypot(f, s)),
      rych = kl.ShiftLeft || kl.ShiftRight ? 6.6 : kou.m > 0 ? (mk < 0.6 ? 0.8 + mk * 3.2 : 2.72 + (mk - 0.6) * 7.2) : 2.6;
    h.pr += uhel(u - h.pr) * Math.min(1, dt * 10);
    const [c, n] = vpred(u),
      ry_ = rych * (h.sil > 0 ? 1.2 : 1) * (h.kouri > 0 ? 0.85 : 1),
      x = h.px + c * ry_ * dt,
      z = h.pz + n * ry_ * dt,
      ok = (x, z) => volno(x + 0.35 * Math.sign(c), z) && volno(x, z + 0.35 * Math.sign(n)) && !kmen(x, z, 0.3) && !uvnitr(x, z);
    if (ok(x, z)) {
      h.px = x;
      h.pz = z;
    } else if (ok(x, h.pz)) h.px = x;
    else if (ok(h.px, z)) h.pz = z;
    v = rych;
    // pohled se sám stáčí za směrem chůze; rovně zpátky jde postava na kameru
    const a_ = uhel(u - h.cr),
      w_ =
        h.ct < 1.2 || (h.akt?.mic && kl.Space)
          ? 0
          : h.zam
            ? Math.max(-3, Math.min(3, a_ * 4))
            : Math.sign(a_) * Math.min(1.5, Math.max(0, Math.abs(a_) - 0.21) * 1.3);
    h.ws = (h.ws || 0) + (w_ - (h.ws || 0)) * Math.min(1, dt * 6);
    h.cr += h.ws * dt;
  } else {
    h.zam = null;
    h.zpt = 0;
    h.ws = 0;
  }
  h.faze += dt * v * (v > 4 ? 2.5 : 4.1);
  h.v = v;
  const jd = v ? 1 : 0,
    bh = v > 4 ? 1 : 0;
  h.pa = (h.pa || 0) + (jd - (h.pa || 0)) * Math.min(1, dt * 9);
  h.pb = (h.pb || 0) + (bh - (h.pb || 0)) * Math.min(1, dt * 7);
  h.dech = (h.dech || 0) + dt;
  pan.hyb(h.faze, h.pa, h.pb, Math.sin(h.dech * 1.7));
  pan.position.set(h.px, vyska(h.px, h.pz) + (navrh && Math.hypot(h.px - 124, h.pz - 22) < 20 ? 0.1 : 0), h.pz);
  pan.rotation.set(0, h.pr, 0);
}
