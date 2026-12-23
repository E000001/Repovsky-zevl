// ---------- virtuální trackball: koule řídí pohyb, pohled se za ním otáčí sám ----------
const kou = { x: 0, y: 0, m: 0, id: null, q: new THREE.Quaternion(), b: [], kresli: 1 };
function kouleKrok(dt) {
  padKrok(dt);
  efektyKrok(dt);
  if (kou.m > 0) {
    const a = new THREE.Vector3(-kou.y, kou.x, 0).normalize();
    kou.q.premultiply(new THREE.Quaternion().setFromAxisAngle(a, dt * (1.5 + kou.m * 7)));
    kou.kresli = 1;
  }
  if (!kou.kresli || (!hra && !pes)) return;
  kou.kresli = 0;
  const c = $('koule'),
    x = c.getContext('2d'),
    w = c.width,
    r = w * 0.36,
    X = w / 2 + kou.x * w * 0.12,
    Y = w / 2 - kou.y * w * 0.12,
    v = new THREE.Vector3();
  x.clearRect(0, 0, w, w);
  x.beginPath();
  x.arc(w / 2, w / 2, w / 2 - 4, 0, 7);
  x.fillStyle = 'rgba(19,36,46,.38)';
  x.fill();
  x.lineWidth = 5;
  x.strokeStyle = 'rgba(253,252,243,.9)';
  x.stroke();
  const g = x.createRadialGradient(X - r * 0.35, Y - r * 0.4, 4, X, Y, r);
  g.addColorStop(0, '#ff6bb8');
  g.addColorStop(0.45, '#c30f71');
  g.addColorStop(1, '#5a0634');
  x.fillStyle = g;
  x.beginPath();
  x.arc(X, Y, r, 0, 7);
  x.fill();
  x.fillStyle = '#fff';
  for (const p of kou.b) {
    v.copy(p).applyQuaternion(kou.q);
    if (v.z < 0.08) continue;
    x.globalAlpha = Math.min(1, v.z * 1.3) * 0.85;
    x.beginPath();
    x.arc(X + v.x * r * 0.94, Y - v.y * r * 0.94, 1.5 + v.z * 4, 0, 7);
    x.fill();
  }
  x.globalAlpha = 1;
}
function kouleInit() {
  const c = $('koule');
  for (let i = 0; i < 54; i++) {
    const y = 1 - (2 * (i + 0.5)) / 54,
      a = i * 2.39996,
      k = Math.sqrt(1 - y * y);
    kou.b.push(new THREE.Vector3(Math.cos(a) * k, y, Math.sin(a) * k));
  }
  const tah = e => {
      const b = c.getBoundingClientRect(),
        R = b.width * 0.42;
      let x = (e.clientX - b.left - b.width / 2) / R,
        y = -(e.clientY - b.top - b.height / 2) / R,
        m = Math.hypot(x, y);
      if (m > 1) {
        x /= m;
        y /= m;
        m = 1;
      }
      const k = m < 0.12 ? 0 : (m - 0.12) / 0.88 / m;
      kou.x = x * k;
      kou.y = y * k;
      kou.m = m * k;
      kou.kresli = 1;
    },
    pust = () => {
      kou.x = kou.y = kou.m = 0;
      kou.id = null;
      kou.kresli = 1;
    };
  kou.pust = pust;
  c.onpointerdown = e => {
    e.preventDefault();
    if (kou.id !== null) return;
    c.setPointerCapture(e.pointerId);
    kou.id = e.pointerId;
    tah(e);
  };
  c.onpointermove = e => {
    if (e.pointerId === kou.id) tah(e);
  };
  c.onpointerup =
    c.onpointercancel =
    c.onlostpointercapture =
      e => {
        if (e.pointerId === kou.id) pust();
      };
  c.oncontextmenu = e => e.preventDefault();
  addEventListener('blur', pust);
}

// ---------- gamepad (rozložení standard) ----------
// Levá páčka volant nebo chůze, RT plyn, LT brzda, A ruční brzda (pěšky akce držením), Y nastoupit a vystoupit,
// B zpátky na silnici, X rádio, LB klakson, RB běh, pravá páčka kamera, Start nabídka, v nabídce křížový ovladač a A.
const pad = { x: 0, y: 0, g: 0, b: 0, je: 0, t: [], kl: {} };
const mrtva = (v, m = 0.14) => (Math.abs(v) < m ? 0 : ((Math.abs(v) - m) / (1 - m)) * Math.sign(v));
function padKrok(dt) {
  if (!navigator.getGamepads) return;
  let G = null;
  try {
    for (const g of navigator.getGamepads()) if (g?.connected && g.mapping == 'standard') G = G || g;
  } catch (e) {
    return;
  }
  const drz = (k, on) => {
    if (on) kl[k] = pad.kl[k] = 1;
    else if (pad.kl[k]) {
      delete kl[k];
      delete pad.kl[k];
    }
  };
  if (!G) {
    if (pad.je) {
      pad.x = pad.y = pad.g = pad.b = pad.je = 0;
      for (const k in pad.kl) drz(k, 0);
    }
    return;
  }
  pad.je = 1;
  const B = i => G.buttons[i]?.value || 0,
    st = i => {
      const n = B(i) > 0.5,
        r = n && !pad.t[i];
      pad.t[i] = n;
      return r;
    },
    H = [...Array(16).keys()].map(st),
    x = mrtva(G.axes[0] || 0),
    menu = hra && !$('pan').hidden;
  // jemnější kolem středu
  pad.x = menu ? 0 : Math.sign(x) * Math.abs(x) ** 1.6;
  pad.y = menu ? 0 : -mrtva(G.axes[1] || 0);
  pad.g = menu ? 0 : B(7) < 0.05 ? 0 : B(7);
  pad.b = menu ? 0 : B(6) < 0.05 ? 0 : B(6);
  if (!hra) {
    if (H[9]) hraStart();
    return;
  }
  if (H[9]) {
    hra.nab = null;
    return panel($('pan').hidden);
  }
  if (menu) {
    const T = [...$('pu').querySelectorAll('button')],
      i = T.indexOf(document.activeElement);
    if (H[13] || H[15]) T[(i + 1) % T.length]?.focus();
    if (H[12] || H[14]) T[i > 0 ? i - 1 : T.length - 1]?.focus();
    if (H[0]) (T[i] || T[0])?.click();
    if (H[1]) panel(false);
    return;
  }
  drz('Space', B(0) > 0.5);
  drz('ShiftLeft', B(5) > 0.5);
  drz('KeyH', B(4) > 0.5);
  // křížek: mávnout, na pivko, zahrát si, pojď se mnou
  [12, 15, 13, 14].forEach((b, i) => H[b] && gesto(i));
  if (H[3]) akce();
  if (H[1]) navrat();
  if (H[2] && hra?.au) radio();
  if (H[4]) zv('tut');
  if (!hra) return;
  const cx = mrtva(G.axes[2] || 0),
    cy = mrtva(G.axes[3] || 0);
  if (cx || cy) {
    hra.au ? (hra.co -= cx * 2.6 * dt) : (hra.cr -= cx * 2.6 * dt);
    hra.cp = meze(hra.cp + cy * 1.5 * dt, -0.15, 0.9);
    hra.ct = 0;
  }
}
