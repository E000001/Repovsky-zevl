// ---------- kamera a ovládání ----------
let let_ = null;
const kl = {},
  smerP = { y: 0, p: 0 };
function pohled(m, hned) {
  misto = m;
  const [, , , r, uh] = MISTA[m],
    [x, z] = D.mista[m],
    y = vyska(x, z),
    c = new THREE.Vector3(x, y, z),
    k = innerWidth < innerHeight ? 1.25 : 1,
    u = uh,
    e = new THREE.Vector3(x + Math.sin(u) * r * 0.85 * k, y + r * 0.62 * k, z + Math.cos(u) * r * 0.85 * k);
  if (pes) chodit(false);
  if (hned || klid) {
    cam.position.copy(e);
    orb.target.copy(c);
  } else let_ = { t: 0, a: cam.position.clone(), b: e, c: orb.target.clone(), d: c };
  popis();
}
function popis() {
  const q = MISTA[misto];
  $('it').textContent = misto + '. ' + q[0];
  $('ip').textContent = navrh ? q[2] : q[1];
  $('iz').textContent = zaplava.visible
    ? 'Rozsah stoleté vody podle VÚV TGM. Hloubku data neuvádějí.'
    : navrh
      ? 'Návrh, vzhled prvků je ilustrativní.'
      : 'Poloha a výška domů podle dat ČÚZK, barvy asi třetiny domů podle Panoramy Mapy.com. Okna, ostatní fasády a provoz jsou ilustrativní. Postavy: MakeHuman (CC0).';
  document.querySelectorAll('#mista button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m == misto));
}
function stav(n) {
  navrh = n;
  stZn = 6;
  trX = 1e9;
  txt('hst', n ? 'Návrh' : 'Dnes');
  $('dnes').setAttribute('aria-pressed', !n);
  $('navrh').setAttribute('aria-pressed', n);
  popis();
}
function chodit(on) {
  pes = on;
  document.body.classList.toggle('pes', on);
  $('walk').setAttribute('aria-pressed', on);
  orb.enabled = !on;
  let_ = null;
  if (on) {
    const [x, z] = D.mista[misto],
      s = [...Array(48).keys()]
        .map(i => {
          const r = [17, 12, 8][i >> 4],
            a = MISTA[misto][4] + ((i % 16) * Math.PI) / 8;
          return [Math.sin(a) * r, Math.cos(a) * r, a];
        })
        .find(([a, b]) => [0.25, 0.5, 0.75, 1, 1.15].every(k => volno(x + a * k, z + b * k))) || [0, 0, 0];
    cam.position.set(x + s[0], vyska(x + s[0], z + s[1]) + 1.7, z + s[1]);
    smerP.y = s[2];
    smerP.p = 0;
    $('it').textContent = 'Procházka';
    $('ip').textContent = 'Šipky nebo WASD chodí, tažením se rozhlížíš. Shift zrychlí.';
  } else {
    const v = new THREE.Vector3();
    cam.getWorldDirection(v);
    orb.target.copy(cam.position).addScaledVector(v, 30);
    orb.target.y = vyska(orb.target.x, orb.target.z);
    cam.position.y += 35;
    popis();
  }
}
const volno = (x, z) => {
  const i = Math.floor(x + D.W / 2),
    j = Math.floor(z + D.H / 2);
  return i > 2 && j > 2 && i < D.W - 3 && j < D.H - 3 && blok[(j * D.W + i) * 4 + 3] < 100 && !zabradli(x, z);
};
function chuze(dt) {
  const r = (kl.ArrowLeft || 0) - (kl.ArrowRight || 0) - kou.x * 1.1,
    v = ((kl.ArrowUp || kl.KeyW || 0) - (kl.ArrowDown || kl.KeyS || 0) + kou.y * 1.5) * (kl.ShiftLeft ? 9 : 3.4) * dt,
    b = ((kl.KeyD || 0) - (kl.KeyA || 0)) * 3 * dt;
  smerP.y += r * 1.6 * dt;
  const s = Math.sin(smerP.y),
    c = Math.cos(smerP.y),
    x = cam.position.x - s * v + c * b,
    z = cam.position.z - c * v - s * b;
  if (volno(x, cam.position.z)) cam.position.x = x;
  if (volno(cam.position.x, z)) cam.position.z = z;
  cam.position.y += (vyska(cam.position.x, cam.position.z) + 1.7 - cam.position.y) * Math.min(1, dt * 10);
  cam.rotation.set(smerP.p, smerP.y, 0, 'YXZ');
}
function ovladani() {
  $('mista').innerHTML = Object.keys(MISTA)
    .map(m => `<button data-m="${m}" aria-label="${m}. ${MISTA[m][0]}" title="${MISTA[m][0]}">${m}</button>`)
    .join('');
  $('mista').onclick = e => e.target.dataset.m && pohled(+e.target.dataset.m);
  for (const m in MISTA) {
    const b = document.createElement('button');
    b.textContent = m;
    b.tabIndex = -1;
    b.title = MISTA[m][0];
    b.onclick = () => pohled(+m);
    $('zn').append(b);
    znac[m] = b;
  }
  $('dnes').onclick = () => stav(false);
  $('navrh').onclick = () => stav(true);
  $('walk').onclick = () => {
    chodit(!pes);
    $('ov').classList.remove('on');
  };
  const pr = (i, f) =>
    ($(i).onclick = () => {
      const n = $(i).getAttribute('aria-pressed') != 'true';
      $(i).setAttribute('aria-pressed', n);
      f(n);
    });
  pr('prov', n => (provoz = n));
  pr('voda', n => {
    zaplava.visible = n;
    if (!pes) popis();
  });
  pr('cisla', n => ($('zn').style.display = n ? '' : 'none'));
  $('men').onclick = () => $('men').setAttribute('aria-expanded', $('ov').classList.toggle('on'));
  $('cas').oninput = e => cas(+e.target.value);
  addEventListener('keydown', e => {
    if ((pes || (hra && $('pan').hidden)) && e.target.type != 'range') {
      if (e.code == 'Space' && e.target.tagName == 'BUTTON') return;
      kl[e.code] = 1;
      if (/^Arrow|Space/.test(e.code)) e.preventDefault();
    }
  });
  addEventListener('keyup', e => delete kl[e.code]);
  addEventListener('blur', () => {
    for (const k in kl) delete kl[k];
  });
  document.querySelectorAll('#chod button').forEach(b => {
    b.onpointerdown = e => {
      b.setPointerCapture(e.pointerId);
      kl[b.dataset.k] = 1;
    };
    b.onpointerup = b.onpointercancel = () => delete kl[b.dataset.k];
    b.oncontextmenu = e => e.preventDefault();
  });
  let t = null;
  const c = $('c');
  c.addEventListener('pointerdown', e => {
    let_ = null;
    if (pes || hra) {
      t = [e.clientX, e.clientY];
      c.setPointerCapture(e.pointerId);
    }
  });
  c.addEventListener('pointermove', e => {
    if (!t || (!pes && !hra)) return;
    if (hra) {
      const d = -(e.clientX - t[0]) * 0.005;
      hra.au ? (hra.co += d) : (hra.cr += d);
      hra.ct = 0;
      hra.cp = Math.max(-0.15, Math.min(0.9, hra.cp + (e.clientY - t[1]) * 0.004));
      t = [e.clientX, e.clientY];
      return;
    }
    smerP.y += (e.clientX - t[0]) * 0.004;
    smerP.p = Math.max(-1.2, Math.min(1.2, smerP.p + (e.clientY - t[1]) * 0.004));
    t = [e.clientX, e.clientY];
  });
  c.addEventListener('pointerup', () => (t = null));
  c.addEventListener('pointercancel', () => (t = null));
  c.addEventListener('wheel', () => (let_ = null), { passive: true });
}
function velikost() {
  const w = innerWidth,
    h = innerHeight;
  ren.setSize(w, h, false);
  cam.aspect = w / h;
  cam.updateProjectionMatrix();
}
// kamera za hráčem, jednou za snímek
function kameraKrok(dt, X, Z) {
  const h = hra;
  const kam = h.au?.userData.l > 6,
    R = h.au ? h.r : h.pr,
    vz = h.au
      ? kam
        ? 15
        : 6.4 + Math.abs(h.v) * 0.05 + (h.zad = (h.zad || 0) + ((h.v < -0.8 ? 1 : 0) - (h.zad || 0)) * Math.min(1, dt * 2)) * 2
      : 4.4,
    vy = h.au ? (kam ? 5.4 : 2.3 + (h.zad || 0) * 1.2) : 1.75;
  if (h.au) {
    if (h.ct > 1.6) h.co *= Math.exp(-dt * 2.5);
    h.cr += uhel(R - h.cr) * (1 - Math.exp(-dt * 4.2));
  }
  const u = h.cr + h.co,
    [c, n] = vpred(u);
  let d = vz;
  for (let i = 1; i <= vz; i += 0.5)
    if (!volno(X - c * i, Z - n * i)) {
      d = Math.max(1.6, i - 0.7);
      break;
    }
  h.cd += (d - h.cd) * (d < h.cd ? 1 : Math.min(1, dt * 3));
  const y = vyska(X, Z) + 1.1,
    q = h.cd * Math.cos(h.cp);
  h.tres = Math.max(0, (h.tres || 0) - dt);
  const t = klid ? 0 : h.tres * 0.5;
  cam.position.set(
    X - c * q + (Math.random() - 0.5) * t,
    y + vy - 1.1 + Math.sin(h.cp) * h.cd + (h.cd < vz * 0.6 ? 0.5 : 0),
    Z - n * q + (Math.random() - 0.5) * t,
  );
  cam.position.y = Math.max(cam.position.y, vyska(cam.position.x, cam.position.z) + 0.7);
  {
    const o = klid
      ? 0
      : Math.min(0.16, h.prom * 0.06) * Math.sin((h.dech || 0) * 1.1) + (h.toc > 0 ? Math.sin(h.dech * 4) * 0.05 * h.toc : 0);
    cam.up.set(Math.sin(o) * -n, Math.cos(o), Math.sin(o) * c);
  }
  cam.lookAt(X + c * (h.au ? 4 : 1.5), y + (h.au ? 0.3 : 0.45), Z + n * (h.au ? 4 : 1.5));
  const fv = (innerWidth < innerHeight ? 68 : 56) + (h.au && !klid ? Math.abs(h.v) * 0.45 : 0);
  if (Math.abs(cam.fov - fv) > 0.2) {
    cam.fov += (fv - cam.fov) * Math.min(1, dt * 4 + 0.02);
    cam.updateProjectionMatrix();
  }
}
