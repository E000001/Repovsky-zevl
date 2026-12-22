// ---------- fyzika auta, nastupování, srážky, provoz kolem hráče ----------
function svetlomet(q) {
  if (!svet) return;
  svet.visible = !!q && noc_ > 0.15;
  if (!svet.visible) return;
  const [c, n] = vpred(q.rotation.y),
    p = q.position,
    l = q.userData.l / 2;
  svet.intensity = 2.6 * noc_;
  svet.position.set(p.x + c * (l - 0.2), p.y + 1.1, p.z + n * (l - 0.2));
  svet.target.position.set(p.x + c * (l + 16), p.y - 0.6, p.z + n * (l + 16));
  svet.target.updateMatrixWorld();
}

function mistoAuta(x, z, r, l) {
  if (Math.hypot(x - 90, z + 56) < 11.5) return false;
  const [c, n] = vpred(r);
  for (let a = -l / 2; a <= l / 2 + 0.01; a += l / 4)
    for (const b of [-0.9, 0.9]) if (!volno(x + c * a - n * b * -1, z + n * a - c * b)) return false;
  for (let a = -l / 2 + 0.8; a < l / 2; a += 1.4) if (kmen(x + c * a, z + n * a, 0.85)) return false;
  return true;
}

function naSilnici(q, n, k) {
  const p = graf.N[n],
    e = graf.N[k >= 0 ? k : graf.E[n][0][0]],
    r = Math.atan2(-(e[1] - p[1]), e[0] - p[0]),
    o = [1.5, 0.8, 0, -1.2].find(o => mistoAuta(p[0] + Math.sin(r) * o, p[1] + Math.cos(r) * o, r, q.userData.l)) ?? 0,
    x = p[0] + Math.sin(r) * o,
    z = p[1] + Math.cos(r) * o;
  q.rotation.set(0, r, 0);
  q.position.set(x, vyska(x, z) + 0.05, z);
  if (hra?.au === q) Object.assign(hra, { x, z, r, vx: 0, vz: 0, st: 0, cr: r });
}

function vratit(q) {
  const u = q.userData,
    i = stoji.indexOf(q);
  if (i >= 0) stoji.splice(i, 1);
  q.rotation.set(0, 0, 0);
  u.s = blizkoR(u.t, q.position)[0];
  u.v = 0;
  auta.push(q);
}

function nastup(q) {
  const h = hra,
    i = auta.indexOf(q);
  if (i >= 0) auta.splice(i, 1);
  const j = stoji.indexOf(q);
  if (j >= 0) stoji.splice(j, 1);
  h.au = q;
  h.x = q.position.x;
  h.z = q.position.z;
  h.r = q.rotation.y;
  h.vx = h.vz = h.st = 0;
  h.co = 0;
  pan.visible = false;
  document.body.classList.add('vauta');
  zprava(
    q.userData.moje
      ? 'Tvoje auto'
      : q.userData.l > 6
        ? 'Kamion. Brzdí pomalu.'
        : q.userData.park
          ? 'Půjčené auto'
          : 'Půjčené auto. Řidič počká.',
  );
}

function vystup(tvrde) {
  const h = hra,
    q = h.au,
    v = Math.hypot(h.vx, h.vz);
  if (!tvrde && v > 4) return zprava('Nejdřív zastav');
  const [c, n] = vpred(h.r);
  let ok = 0;
  for (const [a, b] of [
    [0, 1.9],
    [0, -1.9],
    [-q.userData.l / 2 - 1, 0],
    [q.userData.l / 2 + 1, 0],
  ]) {
    const x = h.x + c * a + n * b,
      z = h.z + n * a - c * b;
    if (volno(x, z)) {
      h.px = x;
      h.pz = z;
      ok = 1;
      break;
    }
  }
  if (!ok && !tvrde) return zprava('Tady nejdou otevřít dveře');
  h.pr = h.cr = h.r;
  h.au = null;
  h.bok = h.v = 0;
  stoji.push(q);
  pan.visible = true;
  document.body.classList.remove('vauta');
}

function nejblizsi() {
  const h = hra;
  let m = 2.6,
    o = null;
  for (const q of [...stoji, ...auta]) {
    const [c, n] = vpred(q.rotation.y),
      dx = h.px - q.position.x,
      dz = h.pz - q.position.z,
      a = Math.max(0, Math.abs(dx * c + dz * n) - q.userData.l / 2),
      b = Math.max(0, Math.abs(dx * n - dz * c) - 0.95),
      d = Math.hypot(a, b);
    if (d < m && (q.userData.v || 0) < 5) {
      m = d;
      o = q;
    }
  }
  return o;
}

function navrat() {
  const h = hra;
  if (!h || h.akt) return;
  if (h.au) {
    {
      const n = uzel(h.x, h.z);
      naSilnici(h.au, n, h.nav ? h.nav.p[n] : -1);
    }
    zprava('Zpátky na silnici');
  } else {
    naSilnici(moje, uzel(h.px, h.pz));
    zprava('Tvoje auto stojí na silnici');
  }
}

// ---- okolí reaguje na hráče
function hraPred(q, dt) {
  const [c, n] = vpred(q.rotation.y);
  let g = 1e9;
  const f = (x, z, r) => {
    const dx = x - q.position.x,
      dz = z - q.position.z,
      a = dx * c + dz * n,
      b = Math.abs(dx * n - dz * c);
    if (a > 0 && a < 45 && b < 2) g = Math.min(g, a - q.userData.l / 2 - r);
  };
  if (hra.au) {
    const [e, s] = vpred(hra.r),
      l = hra.au.userData.l / 2;
    f(hra.x, hra.z, 2.2);
    f(hra.x + e * l, hra.z + s * l, 1);
    f(hra.x - e * l, hra.z - s * l, 1);
  } else if (!(hra.let?.nad > 2.5)) f(hra.px, hra.pz, 1.2);
  const u = q.userData,
    g0 = g;
  u.obj = Math.max(0, (u.obj || 0) - dt);
  if (!u.obj) {
    for (const s of stoji) f(s.position.x, s.position.z, 2.3);
    if (g < g0 && g < 7 && u.v < 0.4) {
      u.cek = (u.cek || 0) + dt;
      if (u.cek > 5) {
        u.cek = 0;
        u.obj = 7;
      }
    }
  }
  return u.obj ? Math.min(g0, 9) : g;
}

// lidé před autem vždy uskočí, srazit je nejde
function hraUhyb(p, x, z, dt) {
  p.ux ??= 0;
  p.uz ??= 0;
  const h = hra,
    k = Math.exp(-dt * 0.9);
  if (h.au) {
    const [c, n] = vpred(h.r),
      v = Math.abs(h.vx * c + h.vz * n),
      zp = h.vx * c + h.vz * n < 0 ? -1 : 1,
      l = h.au.userData.l / 2,
      dx = x + p.ux - h.x,
      dz = z + p.uz - h.z,
      a = (dx * c + dz * n) * zp,
      b = dx * n - dz * c,
      s = b < 0 ? -1 : 1;
    if (a > -l - 1 && a < l + 1.5 + v * 1.1 && Math.abs(b) < 2.7) {
      const uv = a < l + 0.5 + v * 0.12 && Math.abs(b) < 1.5,
        m = uv ? 1.5 - Math.abs(b) : Math.min(2.7 - Math.abs(b), dt * (4 + v * 0.35));
      p.ux += n * s * m;
      p.uz -= c * s * m;
    } else {
      p.ux *= k;
      p.uz *= k;
    }
  } else if (h.let?.nad > 2.5) {
    p.ux *= k;
    p.uz *= k;
  } else {
    const dx = x + p.ux - h.px,
      dz = z + p.uz - h.pz,
      d = Math.hypot(dx, dz) || 1;
    if (d < 0.7) {
      p.ux += (dx / d) * (0.7 - d);
      p.uz += (dz / d) * (0.7 - d);
    } else {
      p.ux *= k;
      p.uz *= k;
    }
  }
  pozdrav(p, x + p.ux, z + p.uz);
  return [x + p.ux, z + p.uz];
}

function autoKrok(dt) {
  const h = hra,
    q = h.au,
    L = q.userData.l,
    kam = L > 6;
  let [c, n] = vpred(h.r),
    vf = h.vx * c + h.vz * n;
  const g = plyn(),
    b = brzda(),
    ru = kl.Space || 0,
    dr_ = h.mise?.i == 4 || uvPoly(DRIFT, h.x, h.z),
    tr = naTrave(h.x, h.z),
    mx = (kam ? 21 : 34) * (tr ? 0.36 : 1) * (g ? 0.1 + 0.9 * g : 1);
  let a = 0;
  h.cz = b && vf < 0.5 ? (h.cz || 0) + dt : 0;
  if (g) a += vf < 0 ? 11 : (kam ? 3.2 : 6.8) * Math.min(1, 0.25 + g) * Math.max(-1, 1 - vf / mx);
  if (b) a -= vf > 0.4 ? (kam ? 7 : 12) * Math.max(0.3, b) : h.cz > 0.3 ? (vf > -7 * b ? 4 : 0) : (vf / dt) * 0.5;
  if (!g && !b) a -= Math.sign(vf) * Math.min(Math.abs(vf) / dt, 1.1 + Math.abs(vf) * 0.05);
  if (vf > mx) a -= (vf - mx) * 2.2;
  if (ru) a -= Math.sign(vf) * Math.min(Math.abs(vf) / dt, 6);
  h.vx += c * a * dt;
  h.vz += n * a * dt;
  h.st += ((vlevo() * 0.6) / (1 + Math.abs(vf) * 0.075) - h.st) * Math.min(1, dt * 7);
  const dr =
    Math.max(
      -2.3,
      Math.min(
        2.3,
        (vf / (kam ? 6.5 : 2.6)) * Math.tan(h.st) * (ru && Math.abs(vf) > 5 ? 1.55 : dr_ && Math.abs(vf) > 5 ? 1.35 : 1),
      ),
    ) * dt;
  let r = h.r + dr;
  [c, n] = vpred(r);
  vf = h.vx * c + h.vz * n;
  let vl = h.vx * n - h.vz * c;
  const vl0 = vl;
  vl *= Math.exp(-dt * (dr_ ? (ru ? 0.8 : g ? 1.7 : 3) : ru ? 1.3 : tr ? 4 : 8.5));
  h.vx = c * vf + n * vl;
  h.vz = n * vf - c * vl;
  const x = h.x + h.vx * dt,
    z = h.z + h.vz * dt,
    v = Math.hypot(h.vx, h.vz);
  if (mistoAuta(x, z, r, L) || (!mistoAuta(h.x, h.z, h.r, L) && v < 4)) {
    h.x = x;
    h.z = z;
    h.r = r;
  } else {
    const v0 = v;
    if (mistoAuta(x, h.z, h.r, L)) {
      h.x = x;
      h.vz *= -0.15;
      h.vx *= 0.93;
    } else if (mistoAuta(h.x, z, h.r, L)) {
      h.z = z;
      h.vx *= -0.15;
      h.vz *= 0.93;
    } else {
      h.vx *= -0.3;
      h.vz *= -0.3;
    }
    const v1 = Math.hypot(h.vx, h.vz);
    if (v1 > 0.6) {
      const u = Math.atan2(-h.vz, h.vx),
        k = uhel(u + (vf < 0 ? Math.PI : 0) - h.r),
        r2 = h.r + Math.sign(k) * Math.min(Math.abs(k), 2.2 * dt);
      if (mistoAuta(h.x, h.z, r2, L)) h.r = r2;
    } else {
      for (const k of [1, -1]) {
        const r2 = h.r + k * (h.st >= 0 ? 1 : -1) * 1.2 * dt;
        if (mistoAuta(h.x, h.z, r2, L)) {
          h.r = r2;
          break;
        }
      }
    }
    naraz(v0 - v1);
  }
  // ostatní auta
  const kr = (o, l) => {
    const [e, s] = vpred(o.r),
      R = [];
    const k = Math.max(1, Math.round(l / 2.6) - 0);
    for (let i = 0; i < k; i++) {
      const t = k > 1 ? (i / (k - 1) - 0.5) * (l - 2) : 0;
      R.push([o.x + e * t, o.z + s * t]);
    }
    return R;
  };
  for (const w of [...auta, ...stoji]) {
    const p = w.position;
    if (Math.hypot(p.x - h.x, p.z - h.z) > (w.userData.l + L) / 2 + 1) continue;
    for (const A of kr({ x: p.x, z: p.z, r: w.rotation.y }, w.userData.l))
      for (const B of kr(h, L)) {
        const dx = B[0] - A[0],
          dz = B[1] - A[1],
          d = Math.hypot(dx, dz) || 0.01;
        if (d < 1.9) {
          const nx = dx / d,
            nz = dz / d,
            m = 1.9 - d,
            X = h.x + nx * m,
            Z = h.z + nz * m;
          if (mistoAuta(X, Z, h.r, L)) {
            h.x = X;
            h.z = Z;
          }
          const k = h.vx * nx + h.vz * nz;
          if (k < 0) {
            h.vx -= nx * k * 1.25;
            h.vz -= nz * k * 1.25;
            w.userData.v = 0;
            naraz(-k);
          }
        }
      }
  }
  const y = vyska(h.x, h.z);
  [c, n] = vpred(h.r);
  const kl_ = (vyska(h.x + c * L * 0.3, h.z + n * L * 0.3) - vyska(h.x - c * L * 0.3, h.z - n * L * 0.3)) / (L * 0.6);
  h.nak = (h.nak || 0) + ((-dr / dt) * vf * 0.0045 - (h.nak || 0)) * Math.min(1, dt * 6);
  q.position.set(h.x, y + 0.05, h.z);
  q.rotation.set(-h.nak, h.r, Math.atan(kl_) - a * 0.0025, 'YZX');
  h.v = vf;
  h.bok = vl0;
  stopy(h, c, n, L, !tr && Math.abs(vl0) > 2.6);
  if ((Math.abs(vl0) > 3.2 || (tr && v > 6)) && (h.kt = (h.kt || 0) - dt) <= 0) {
    h.kt = 0.05;
    const s = kour.find(s => s.t > 1);
    if (s) {
      s.t = 0;
      s.position.set(h.x - c * L * 0.4, y + 0.3, h.z - n * L * 0.4);
      s.material.color.copy(tr ? barva('#9b8a63') : barva('#c9c9c6'));
    }
  }
}

function naraz(s) {
  if (s < 3 || hra.nt > 0) return;
  if (hra.mise?.i == 4) {
    hra.mise.ko = 0;
    zprava('Náraz, kombo je pryč');
  }
  hra.nt = 0.6;
  hra.nar = (hra.nar || 0) + 1;
  hra.tres = Math.min(0.5, s * 0.03);
  zv('bum', s);
  if (hra.mise?.i == 1 && hra.mise.f > 0) {
    hra.mise.sp = Math.max(0, hra.mise.sp - 60);
    zprava('Au! Spropitné klesá na ' + kc(hra.mise.sp));
  }
  if (hra.mise?.i == 0) {
    hra.mise.vyd -= 20;
    zprava('Balíky dostaly ránu, −20 Kč');
  }
}
