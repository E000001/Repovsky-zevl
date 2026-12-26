// ---------- volné létání: postava letí, kamera za ní ----------
let strM = null;
const LETHL = [
  'Ty vole, von lítá!',
  'Nespadni nám na hlavu!',
  'Slez dolů, nebo zavolám starostu!',
  'Vidíš odtamtud na Rko?',
  'To je pták? To je letadlo? Ne, to je ten od nás.',
];
// výška střech v metrech modelu, 0 mimo domy
function strecha(x, z) {
  if (!strM) {
    const c = document.createElement('canvas');
    c.width = D.W;
    c.height = D.H;
    const q = c.getContext('2d');
    q.globalCompositeOperation = 'lighten';
    q.lineWidth = 1.4;
    for (const [, , , hr, b] of D.domy) {
      const v = Math.min(255, Math.ceil(hr * 4) + 2);
      q.fillStyle = q.strokeStyle = `rgb(${v},0,0)`;
      q.beginPath();
      for (let i = 0; i < b.length; i += 2) q.lineTo(b[i] + D.W / 2, b[i + 1] + D.H / 2);
      q.closePath();
      q.fill();
      q.stroke();
    }
    const d = q.getImageData(0, 0, D.W, D.H).data;
    strM = new Uint8Array(D.W * D.H);
    for (let i = 0; i < strM.length; i++) strM[i] = d[i * 4];
  }
  const i = Math.floor(x + D.W / 2),
    j = Math.floor(z + D.H / 2);
  if (i >= D.W) return vyDum(x, z);
  return i < 0 || j < 0 || i >= D.W || j >= D.H ? 0 : strM[j * D.W + i] / 4;
}
const uVody = (x, z) =>
    D.klen.some(([w, l]) => {
      for (let i = 0; i < l.length; i += 3) if (Math.hypot(l[i] - x, l[i + 2] - z) < w / 2 + 3.2) return true;
    }),
  lzePristat = (x, z) =>
    [
      [0, 0],
      [0.9, 0],
      [-0.9, 0],
      [0, 0.9],
      [0, -0.9],
    ].every(([a, b]) => volno(x + a, z + b) && !strecha(x + a, z + b)) &&
    !kmen(x, z, 0.5) &&
    !uvnitr(x, z) &&
    (naMostu(x, z) || !uVody(x, z));
function kdePristat(x, z) {
  for (let r = 0; r < 160; r += 1.5)
    for (let i = 0, n = Math.max(1, Math.ceil(r * 2.2)); i < n; i++) {
      const a = (i / n) * 6.283,
        X = x + Math.cos(a) * r,
        Z = z + Math.sin(a) * r;
      if (lzePristat(X, Z)) return [X, Z];
    }
  return null;
}
function letat(vys) {
  const h = hra;
  if (!h) return;
  if (dum) return zprava('Nejdřív vyjdi ven', 2);
  if (h.let) {
    if (h.let.dolu) {
      h.let.dolu = null;
      return zprava('Letíš dál', 1.5);
    }
    h.let.dolu = kdePristat(h.px, h.pz);
    return zprava(h.let.dolu ? 'Přistáváš' : 'Tady není kde přistát', 2);
  }
  if (h.mise) return zprava('Nejdřív dokonči nebo zruš úkol');
  if (h.akt) return zprava('Nejdřív dokonči, co děláš');
  if (h.prom > 0.05) return zprava(rod('Pil', 'Pila') + ' jsi, nelítej. Vyspi se na Rku.', 4);
  if (h.au) {
    vystup();
    if (h.au) return;
  }
  const y = vyska(h.px, h.pz);
  h.let = { y: y + (vys || 0), v: 0, vy: 0, l: 0, b: 0, s: 0, kz: 0, nad: vys || 0, cil: y + (vys || 16), t: 0 };
  h.zam = null;
  h.ws = 0;
  h.co = 0;
  h.cp = 0.28;
  h.zona = null;
  document.body.classList.add('leti');
  $('hlet').setAttribute('aria-pressed', true);
  zprava(mysl() ? 'WASD nebo koule let, mezerník výš, Shift níž, L přistát' : 'Koule let, tlačítky výš, níž a přistát', 6);
}
function letKonec() {
  const h = hra;
  if (!h?.let) return;
  h.let = null;
  h.cp = Math.min(0.35, h.cp);
  h.v = 0;
  h.cd = 5;
  pan.rotation.set(0, h.pr, 0);
  document.body.classList.remove('leti');
  $('hlet').setAttribute('aria-pressed', false);
  delete kl.Dolu;
}
function letKrok(dt) {
  const h = hra,
    L = h.let;
  {
    L.t += dt;
    const f = plyn() - brzda(),
      s = vlevo(),
      nah_ = (kl.Space || 0) - (kl.ShiftLeft || kl.ShiftRight || kl.Dolu || 0),
      mx = 14 + Math.min(260, L.nad) * 0.12;
    let x = h.px,
      z = h.pz,
      vy = nah_ * (7 + Math.min(15, L.nad * 0.09));
    if (L.dolu && (f || nah_ > 0)) L.dolu = null;
    if (nah_) L.cil = 0;
    if (L.dolu) {
      const dx = L.dolu[0] - x,
        dz = L.dolu[1] - z,
        d = Math.hypot(dx, dz),
        k = Math.min(1, (Math.min(14, 0.6 + d * 1.4) * dt) / (d || 1));
      L.v *= Math.exp(-dt * 2.5);
      x += dx * k;
      z += dz * k;
      vy = d > 4 && L.nad < 14 ? 0 : -Math.min(26, 1.6 + L.nad * 0.8);
    } else {
      L.v += ((f > 0 ? f * mx : f * 9) - L.v) * Math.min(1, dt * 1.5);
      if (L.cil && L.y < L.cil) vy = Math.min(11, 2 + (L.cil - L.y) * 1.2);
    }
    L.s += (s - L.s) * Math.min(1, dt * 4);
    h.cr += L.s * 1.15 * dt;
    h.pr += uhel(h.cr - h.pr) * Math.min(1, dt * 6);
    const [c, n] = vpred(h.cr);
    x += c * L.v * dt;
    z += n * L.v * dt;
    const mX = D.W / 2 - 8,
      mZ = D.H / 2 - 8,
      vy_ = naVychode(Math.max(x, D.W / 2), z);
    if (((vy_ ? x < -mX : Math.abs(x) > mX) || Math.abs(z) > mZ) && h.zt <= 0) zprava('Dál už model nesahá', 1.5);
    if (!vy_ && h.px > mX) z = h.pz;
    else x = clamp(x, -mX, vy_ ? VY.x1 - 9 : mX);
    z = clamp(z, -mZ, mZ);
    // stěna domu zastaví, přes hranu střechy se přehoupneš
    const st = (a, b) => strecha(a, b) - L.y > 1.6;
    if (st(x, z)) {
      if (!st(x, h.pz)) z = h.pz;
      else if (!st(h.px, z)) x = h.px;
      else {
        x = h.px;
        z = h.pz;
      }
      L.v *= Math.exp(-dt * 3);
    }
    h.px = x;
    h.pz = z;
    L.vy += (vy - L.vy) * Math.min(1, dt * 3.5);
    L.y += L.vy * dt;
    const y = vyska(x, z),
      R = strecha(x, z),
      dno = Math.max(y, R);
    if (L.y > 330) {
      L.y = 330;
      L.vy = 0;
    }
    if (L.y < dno + 0.35 && !(vy < 0) && L.t > 1) L.y += (dno + 0.35 - L.y) * Math.min(1, dt * 9);
    if (L.y <= dno + 0.02) {
      L.y = dno;
      L.vy = 0;
      if (vy < 0) {
        if (!R && lzePristat(x, z)) {
          letKonec();
          h.cd = 5;
          zprava('Zpátky na zemi', 1.5);
          return;
        }
        if (!L.dolu) L.dolu = kdePristat(x, z);
        if (R && L.dolu) L.y += 0.03;
      }
    }
    L.nad = L.y - y;
    h.v = Math.hypot(L.v, L.vy);
    h.dech += dt;
    const l = clamp(L.v / 16, -0.25, 1) * 1.28;
    L.l += (l - L.l) * Math.min(1, dt * 3);
    L.b += (L.s * Math.min(1, Math.abs(L.v) / 12) * 0.55 - L.b) * Math.min(1, dt * 4);
  }
  zabavaKrok(dt, h.px, h.pz);
  if (!hra) return;
  vratKrok(dt, h.px, h.pz);
  zmrzKrok(dt, h.px, h.pz);
  ukolKrok(dt, h.px, h.pz);
}
function letObraz(dt, X, Z) {
  const h = hra,
    L = h.let;
  // postava se naklání kolem pasu a vznáší se
  const [pc, pn] = vpred(h.pr),
    vl = Math.sin(h.dech * 1.6) * 0.07 * Math.min(1, L.nad),
    T = L.y + 1 + vl;
  pan.hyb(0.6, L.l > 0.55 ? 7 : 6, 0, Math.sin(h.dech * 1.7));
  pan.rotation.set(-L.b, h.pr, -L.l, 'YZX');
  pan.position.set(X - pc * Math.sin(L.l), T - Math.cos(L.l), Z - pn * Math.sin(L.l));
  kouKrok(dt);
  const [c, n] = vpred(h.cr + h.co),
    dl = 5.2 + Math.abs(L.v) * 0.07,
    sk = Math.min(1.45, h.cp + Math.min(0.42, L.nad * 0.0022));
  // za zády je dům: kamera zůstane před jeho stěnou
  let d = dl;
  for (let k = 0.5; k <= dl + 0.5; k += 0.5)
    if (strecha(X - c * Math.cos(sk) * k, Z - n * Math.cos(sk) * k) > T + 0.3 + Math.sin(sk) * k) {
      d = Math.max(0.6, k - 0.8);
      break;
    }
  L.kd = Math.min(d, (L.kd ?? d) + (d - (L.kd ?? d)) * Math.min(1, dt * 3));
  d = L.kd;
  const q = Math.cos(sk) * d,
    cx = X - c * q,
    cz = Z - n * q,
    cy = T + 0.5 + Math.sin(sk) * d,
    mi = Math.max(vyska(cx, cz), strecha(cx, cz)) + 0.8;
  L.kz += (Math.max(0, mi - cy) - L.kz) * Math.min(1, dt * 8 + 0.02);
  cam.position.set(cx, Math.max(cy + L.kz, vyska(cx, cz) + 0.7), cz);
  cam.up.set(0, 1, 0);
  cam.lookAt(X + c * 2.2, T + 0.25, Z + n * 2.2);
  const fv = (innerWidth < innerHeight ? 70 : 58) + (klid ? 0 : Math.abs(L.v) * 0.22);
  if (Math.abs(cam.fov - fv) > 0.1) {
    cam.fov += (fv - cam.fov) * Math.min(1, dt * 3 + 0.02);
    cam.updateProjectionMatrix();
  }
}
