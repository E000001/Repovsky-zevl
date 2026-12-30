// ---------- ploty podle katastru ----------
function plotAtlas() {
  // 4 x 4 pole; laťky, prkna, plech, mříže a pletivo jsou světlé, barvu jim dává vrchol
  return platno(1536, 1536, x => {
    const C = 512;
    x.clearRect(0, 0, 1536, 1536);
    x.scale(0.75, 0.75);
    const bun = (i, j, f) => {
      x.save();
      x.translate(i * C, j * C);
      x.beginPath();
      x.rect(0, 0, C, C);
      x.clip();
      f();
      x.restore();
    };
    const latky = (b1, sp, w, top) => () => {
      for (const y of [C * 0.24, C * 0.78]) {
        x.fillStyle = '#8d8781';
        x.fillRect(0, y, C, 26);
      }
      for (let a = sp / 2; a < C; a += w + sp) {
        const l = 0.7 + rnd() * 0.3;
        x.fillStyle = `rgb(${b1.map(v => (v * l) | 0)})`;
        const t = top ? 4 + rnd() * 10 : 4;
        x.beginPath();
        x.moveTo(a, C);
        x.lineTo(a, t + (top ? 14 : 0));
        x.lineTo(a + w / 2, t);
        x.lineTo(a + w, t + (top ? 14 : 0));
        x.lineTo(a + w, C);
        x.fill();
        x.fillStyle = 'rgba(0,0,0,.28)';
        x.fillRect(a + w - 5, t + 14, 5, C);
        x.fillStyle = 'rgba(255,255,255,.10)';
        x.fillRect(a, t + 14, 4, C);
        for (let q = 0; q < 5; q++) {
          x.fillStyle = `rgba(20,10,0,${rnd() * 0.22})`;
          x.fillRect(a + rnd() * w, t + 20, 2, C);
        }
      }
    };
    bun(0, 0, latky([255, 250, 245], 12, 42, 0));
    bun(1, 0, latky([255, 250, 245], 20, 36, 1));
    bun(2, 0, () => {
      x.strokeStyle = '#fff';
      x.lineWidth = 5;
      for (let i = -C; i < C * 2; i += 34) {
        x.beginPath();
        x.moveTo(i, 0);
        x.lineTo(i + C, C);
        x.moveTo(i + C, 0);
        x.lineTo(i, C);
        x.stroke();
      }
      x.lineWidth = 12;
      x.strokeRect(0, 4, C, C - 8);
    });
    bun(3, 0, () => {
      x.fillStyle = '#ddd';
      x.fillRect(0, 20, C, 20);
      x.fillRect(0, C - 56, C, 20);
      for (let a = 14; a < C; a += 46) {
        x.fillRect(a, 0, 14, C);
        x.fillStyle = '#fff';
        x.fillRect(a, 0, 3, C);
        x.fillStyle = '#ddd';
      }
    });
    bun(0, 1, () => {
      x.fillStyle = '#fff';
      x.fillRect(0, 0, C, C);
      const h = C / 6;
      for (let r = 0; r < 6; r++)
        for (let a = -1; a < 4; a++) {
          const w = C / 3,
            X = a * w + ((r % 2) * w) / 2,
            l = 0.78 + rnd() * 0.22;
          x.fillStyle = `rgb(${[255, 252, 246].map(v => (v * l) | 0)})`;
          x.fillRect(X + 3, r * h + 3, w - 6, h - 6);
          x.fillStyle = 'rgba(60,50,40,.28)';
          x.fillRect(X, r * h, w, 3);
          x.fillRect(X, r * h, 3, h);
        }
      for (let k = 0; k < 4000; k++) {
        x.fillStyle = `rgba(${rnd() < 0.5 ? '50,40,30' : '255,255,255'},${rnd() * 0.16})`;
        x.fillRect(rnd() * C, rnd() * C, 3, 3);
      }
    });
    bun(1, 1, () => {
      x.fillStyle = '#fff';
      x.fillRect(0, 0, C, C);
      x.globalCompositeOperation = 'destination-out';
      const a = C / 8;
      for (let i = 0; i < 8; i++)
        for (let j = 0; j < 8; j++) {
          x.beginPath();
          x.moveTo(i * a + a / 2, j * a + 9);
          x.lineTo(i * a + a - 9, j * a + a / 2);
          x.lineTo(i * a + a / 2, j * a + a - 9);
          x.lineTo(i * a + 9, j * a + a / 2);
          x.fill();
        }
      x.globalCompositeOperation = 'source-atop';
      x.strokeStyle = 'rgba(40,30,25,.45)';
      x.lineWidth = 5;
      for (let i = 0; i <= 8; i++) {
        x.beginPath();
        x.moveTo(i * a, 0);
        x.lineTo(i * a, C);
        x.moveTo(0, i * a);
        x.lineTo(C, i * a);
        x.stroke();
      }
    });
    bun(2, 1, () => {
      for (let a = 0; a < C; a += 34) {
        const l = 0.72 + rnd() * 0.28;
        x.fillStyle = `rgb(${[255, 250, 245].map(v => (v * l) | 0)})`;
        x.fillRect(a, 0, 32, C);
        x.fillStyle = 'rgba(0,0,0,.4)';
        x.fillRect(a + 31, 0, 3, C);
      }
      x.fillStyle = '#7a7a7a';
      x.fillRect(0, 0, C, 14);
      x.fillRect(0, C - 16, C, 16);
      x.fillRect(0, 0, 14, C);
      x.fillRect(C - 14, 0, 14, C);
      x.fillRect(C / 2 - 6, 0, 12, C);
      x.fillStyle = '#c9c9c4';
      x.fillRect(C / 2 + 14, C / 2, 44, 8);
    });
    // mřížová výplň v rámu z pásoviny
    bun(3, 1, () => {
      x.fillStyle = '#f4f0ec';
      for (const y of [6, C - 34]) x.fillRect(0, y, C, 24);
      for (const a of [0, C - 14]) x.fillRect(a, 0, 14, C);
      x.fillRect(0, 74, C, 10);
      x.fillStyle = '#d2ccc6';
      for (let a = 24; a < C; a += 31) x.fillRect(a, 6, 7, C);
      for (let y = 104; y < C - 44; y += 31) x.fillRect(0, y, C, 7);
    });
    // vodorovná prkna
    bun(0, 2, () => {
      for (let i = 0; i < 5; i++) {
        const l = 0.78 + rnd() * 0.22,
          y = 6 + i * 102;
        x.fillStyle = `rgb(${[255, 248, 240].map(v => Math.min(255, v * l) | 0)})`;
        x.fillRect(0, y, C, 80);
        for (let q = 0; q < 14; q++) {
          x.fillStyle = `rgba(40,18,6,${rnd() * 0.25})`;
          x.fillRect(0, y + rnd() * 76, C, 2);
        }
        x.fillStyle = 'rgba(255,255,255,.12)';
        x.fillRect(0, y, C, 5);
        x.fillStyle = 'rgba(0,0,0,.35)';
        x.fillRect(0, y + 74, C, 6);
      }
      x.fillStyle = '#8a857f';
      x.fillRect(C / 2 - 14, 0, 28, C);
    });
    // zelená stínicí síť s oky na drátě
    bun(1, 2, () => {
      x.fillStyle = '#f2f2f2';
      x.fillRect(0, 0, C, C);
      for (let i = 0; i < 60; i++) {
        x.fillStyle = `rgba(${rnd() < 0.5 ? '0,0,0' : '255,255,255'},${rnd() * 0.12})`;
        x.fillRect(rnd() * C, 0, 4 + rnd() * 30, C);
      }
      x.fillStyle = 'rgba(0,0,0,.4)';
      for (const y of [10, C / 2, C - 14]) x.fillRect(0, y, C, 4);
      x.fillStyle = '#fff';
      for (let a = 32; a < C; a += 64) x.fillRect(a, 8, 7, 7);
    });
    // lomový kámen
    bun(2, 2, () => {
      x.fillStyle = '#8c8171';
      x.fillRect(0, 0, C, C);
      for (let y = 0, h; y < C; y += h) {
        h = 40 + rnd() * 46;
        for (let a = -rnd() * 60, w; a < C; a += w) {
          w = 50 + rnd() * 95;
          const l = 0.72 + rnd() * 0.42,
            s = () => rnd() * 12;
          x.fillStyle = `rgb(${[228, 208, 174].map((v, i) => Math.min(255, v * l - (i ? 0 : rnd() * 16)) | 0)})`;
          x.beginPath();
          x.moveTo(a + 4 + s(), y + 3 + s());
          x.lineTo(a + w - 4 - s(), y + 3 + s());
          x.lineTo(a + w - 4 - s() * 0.5, y + h - 4 - s());
          x.lineTo(a + 4 + s() * 0.5, y + h - 4 - s());
          x.fill();
        }
      }
      for (let k = 0; k < 3000; k++) {
        x.fillStyle = `rgba(${rnd() < 0.5 ? '40,34,24' : '255,246,225'},${rnd() * 0.16})`;
        x.fillRect(rnd() * C, rnd() * C, 3, 3);
      }
    });
    // kovaná výplň s oblouky
    bun(3, 2, () => {
      x.strokeStyle = x.fillStyle = '#e4e4e4';
      x.fillRect(0, C - 40, C, 16);
      x.fillRect(0, 60, C, 14);
      for (let a = 20; a < C; a += 64) {
        x.fillRect(a, 24, 11, C);
        x.beginPath();
        x.moveTo(a - 6, 28);
        x.lineTo(a + 5, 2);
        x.lineTo(a + 17, 28);
        x.fill();
      }
      x.lineWidth = 9;
      for (let a = 0; a <= C; a += 128) {
        x.beginPath();
        x.arc(a, C * 0.52, 74, 0, 7);
        x.stroke();
      }
    });
    // betonový dílec s kresbou štípaného kamene a obloukovým vrškem
    bun(0, 3, () => {
      x.beginPath();
      x.moveTo(0, C);
      x.lineTo(0, 62);
      x.quadraticCurveTo(C / 2, -46, C, 62);
      x.lineTo(C, C);
      x.fillStyle = '#85837f';
      x.fill();
      x.globalCompositeOperation = 'source-atop';
      // tenké vodorovné vrstvy štípaného kamene po pěti centimetrech
      for (let y = 0, h; y < C; y += h) {
        h = 9 + rnd() * 8;
        for (let a = -rnd() * 60, w; a < C; a += w) {
          w = 30 + rnd() * 90;
          const l = 0.78 + rnd() * 0.22,
            o = rnd() * 3;
          x.fillStyle = `rgb(${[236, 234, 231].map(v => (v * l) | 0)})`;
          x.beginPath();
          x.moveTo(a + 1, y + 1 + o);
          x.lineTo(a + w * 0.6, y + 1);
          x.lineTo(a + w - 1, y + 1.5 + o);
          x.lineTo(a + w - 2, y + h - 2);
          x.lineTo(a + 2, y + h - 1.5);
          x.fill();
        }
      }
    });
    // plná plechová vrata s prolisy
    bun(1, 3, () => {
      x.fillStyle = '#e2e2e2';
      x.fillRect(0, 0, C, C);
      for (const [a, y] of [
        [16, 16],
        [264, 16],
        [16, 264],
        [264, 264],
      ]) {
        const g = (P, c) => {
          x.fillStyle = c;
          x.beginPath();
          for (const [e, f] of P) x.lineTo(a + e * 232, y + f * 232);
          x.fill();
        };
        g(
          [
            [0, 0],
            [1, 0],
            [0.5, 0.5],
          ],
          '#fff',
        );
        g(
          [
            [0, 1],
            [1, 1],
            [0.5, 0.5],
          ],
          '#b4b4b4',
        );
        g(
          [
            [0, 0],
            [0, 1],
            [0.5, 0.5],
          ],
          '#dcdcdc',
        );
        g(
          [
            [1, 0],
            [1, 1],
            [0.5, 0.5],
          ],
          '#c8c8c8',
        );
      }
      x.fillStyle = '#8b8b8b';
      for (const a of [0, C / 2 - 7, C - 14]) x.fillRect(a, 0, 14, C);
      for (const y of [0, C - 14]) x.fillRect(0, y, C, 14);
      x.fillStyle = '#444';
      x.fillRect(C / 2 + 14, C / 2 - 6, 40, 9);
      for (let i = 0; i < 260; i++) {
        x.fillStyle = `rgba(90,60,40,${rnd() * 0.2})`;
        x.fillRect(rnd() * C, rnd() * C, 2 + rnd() * 8, 2 + rnd() * 5);
      }
    });
    // laťky do oblouku: vrata a pole u novějších plotů
    bun(2, 3, () => {
      for (const y of [C * 0.36, C * 0.8]) {
        x.fillStyle = '#8d8781';
        x.fillRect(0, y, C, 24);
      }
      for (let a = 4; a < C; a += 46) {
        const l = 0.72 + rnd() * 0.28,
          t = 8 + 120 * ((a + 20) / (C / 2) - 1) ** 2;
        x.fillStyle = `rgb(${[255, 250, 245].map(v => (v * l) | 0)})`;
        x.fillRect(a, t, 40, C);
        x.fillStyle = 'rgba(0,0,0,.28)';
        x.fillRect(a + 35, t, 5, C);
      }
    });
    // plotovky našikmo v rámu
    bun(3, 3, () => {
      x.save();
      x.rotate(-0.6);
      for (let y = -40; y < C * 2; y += 46) {
        const l = 0.72 + rnd() * 0.28;
        x.fillStyle = `rgb(${[255, 250, 245].map(v => (v * l) | 0)})`;
        x.fillRect(-C, y, C * 3, 34);
        x.fillStyle = 'rgba(0,0,0,.3)';
        x.fillRect(-C, y + 30, C * 3, 4);
      }
      x.restore();
      x.fillStyle = '#a49e98';
      for (const y of [0, C - 22]) x.fillRect(0, y, C, 22);
      for (const a of [0, C - 22]) x.fillRect(a, 0, 22, C);
    });
  });
}
function ploty() {
  const p = [],
    u = [],
    n = [],
    pc = [],
    zp = [],
    zu = [],
    zc = [],
    zn = [],
    kr = [],
    tx = plotAtlas();
  tx.wrapS = tx.wrapT = THREE.ClampToEdgeWrapping;
  // druh: [pole atlasu, výška zídky, vršek, barva zdiva, zděné sloupky, barva výplně, pole vrat]
  const TY = {
    P: [0, 0.42, 1.3, '#c2aa80', 1, '#6a3d26', 6],
    W: [0, 0.42, 1.3, '#e6e3da', 1, '#6a3d26', 6],
    L: [1, 0.14, 1.2, '#9c978c', 0, '#6c584a', 1],
    M: [2, 0.22, 1.3, '#9c978c', 0, '#4c6b58', 2],
    T: [2, 0.22, 1.3, '#9c978c', 0, '#4c6b58', 2],
    K: [3, 0.42, 1.35, '#c2a878', 1, '#282c2f', 3],
    C: [5, 0.3, 1.25, '#e2ded4', 1, '#a8492f', 6],
    N: [2, 0, 1.25, 0, 0, '#4c6b58', 6],
    Z: [4, 1.65, 0, '#cbb591', 0, '#603620', 6],
    G: [4, 1.75, 0, '#a9a296', 0, '#603620', 6],
    Y: [4, 1.6, 0, '#e6e2d8', 0, '#4a3024', 6],
    R: [4, 1.5, 0, '#b06a4e', 0, '#603620', 6],
    B: [4, 2, 0, '#b4b3ae', 0, '#603620', 6],
    V: [8, 0.42, 1.35, '#b7b2a8', 1, '#8e4e2c', 8],
    O: [9, 0.04, 1.65, '#8a8478', 0, '#2c5a4e', 6],
    A: [11, 0.42, 1.4, '#e2ded4', 1, '#2b2f31', 11],
    S: [4, 1.45, 0, '#a8967a', 0, '#603620', 6],
    E: [7, 0.36, 1.25, '#a39d92', 0, '#6b4030', 7],
    I: [12, 0.02, 1.95, '#aeadab', 0, '#b2b1af', 6],
    Q: [13, 0.02, 1.7, '#8a8478', 0, '#3a2b26', 13],
    X: [15, 0.42, 1.3, '#e6e3da', 1, '#452c22', 15],
    U: [14, 0.42, 1.5, '#b9a684', 1, '#6a3420', 14],
    F: [8, 0.08, 1.15, '#9a9d9f', 0, '#5a2a20', 8],
    H: [0, 0, 1.45, '#8a8478', 0, '#603620', 6],
    J: [0, 0, 1.45, '#8a8478', 0, '#603620', 6],
  };
  const lst = (X0, Y0, Z0, X1, Y1, Z1, h0, h1, c, bv, u0 = 0.004, u1 = 0.246) => {
    const l = [X0, Y0 + h0, Z0, X1, Y1 + h0, Z1, X1, Y1 + h1, Z1, X0, Y0 + h0, Z0, X1, Y1 + h1, Z1, X0, Y0 + h1, Z0],
      a = (c % 4) / 4,
      b = (3 - Math.floor(c / 4)) / 4,
      B = barva(bv),
      L = Math.hypot(X1 - X0, Z1 - Z0) || 1,
      nx = -(Z1 - Z0) / L,
      nz = (X1 - X0) / L;
    p.push(...l);
    const v0 = b + 0.003,
      v1 = b + 0.247;
    u.push(a + u0, v0, a + u1, v0, a + u1, v1, a + u0, v0, a + u1, v1, a + u0, v1);
    for (let i = 0; i < 6; i++) {
      n.push(nx * 0.8, 0.6, nz * 0.8);
      pc.push(B.r, B.g, B.b);
    }
  };
  // kvádr podél plotu s kresbou tvárnic v metrech
  const zed = (X0, Y0, Z0, X1, Y1, Z1, h0, h1, w, c) => {
    const L = Math.hypot(X1 - X0, Z1 - Z0);
    if (L < 0.02) return;
    const nx = ((-(Z1 - Z0) / L) * w) / 2,
      nz = (((X1 - X0) / L) * w) / 2,
      tx = (X1 - X0) / L,
      tz = (Z1 - Z0) / L,
      B = barva(c),
      ct = (A, Bp, C, E, N, uu, vv) => {
        for (const [q, i] of [
          [A, 0],
          [Bp, 1],
          [C, 2],
          [A, 0],
          [C, 2],
          [E, 3],
        ]) {
          zp.push(...q);
          zn.push(...N);
          zc.push(B.r, B.g, B.b);
          zu.push(i == 1 || i == 2 ? uu : 0, i > 1 ? vv : 0);
        }
      },
      H = h1 - h0,
      a = [X0 + nx, Y0 + h0, Z0 + nz],
      b = [X1 + nx, Y1 + h0, Z1 + nz],
      d = [X1 - nx, Y1 + h0, Z1 - nz],
      e = [X0 - nx, Y0 + h0, Z0 - nz],
      up = q => [q[0], q[1] + H, q[2]],
      s = nx || nz ? [nx / (w / 2), 0, nz / (w / 2)] : [0, 0, 1];
    ct(a, b, up(b), up(a), s, L / 1.2, H / 1.2);
    ct(
      d,
      e,
      up(e),
      up(d),
      s.map(v => -v),
      L / 1.2,
      H / 1.2,
    );
    ct(up(a), up(b), up(d), up(e), [0, 1, 0], 0.05, 0.05);
    ct(e, a, up(a), up(e), [-tx, 0, -tz], w / 1.2, H / 1.2);
    ct(b, d, up(d), up(b), [tx, 0, tz], w / 1.2, H / 1.2);
  };
  const sloup = (x, y, z, h, w, c) => zed(x - w / 2, y, z, x + w / 2, y, z, -0.2, h, w, c);
  // devátá položka úseku (nepovinná): { b výplň, z zdivo, v pole vrat, vb barva vrat, k krytka zídky }
  for (const [t, g, X0, Y0, Z0, X1, Y1, Z1, U = {}] of D.ploty) {
    const dx = X1 - X0,
      dz = Z1 - Z0;
    // živé ploty a zdi se nepřelézají; otevřená brána má jen sloupky a křídla
    if (g != 2) plotPridej(X0, Z0, X1, Z1, 'HGZYRBSIQO'.includes(t) && !g ? 9 : U.b == '-' ? 0.5 : 1.35);
    if ((t == 'H' || t == 'J') && !g) {
      const n_ = t == 'J' ? 0.52 : 1;
      const L = Math.hypot(dx, dz);
      for (let s = U.h ? 0.05 : 0.35; s < L; s += 0.62) {
        const k = s / L,
          h = 1.75 + 0.12 * Math.sin(X0 + s);
        for (const v of t == 'J' ? [0.2, 0.55] : U.h ? [0.5, 1.3, U.h - 0.5] : [0.45, 1.25])
          kr.push([
            X0 + dx * k,
            Y0 + (Y1 - Y0) * k + v,
            Z0 + dz * k,
            0.62,
            0.62,
            0.62,
            s * 3 + v,
            new THREE.Color().setHSL(0.25 + 0.03 * Math.sin(s * 7 + X0), 0.38, 0.17 + 0.04 * Math.sin(s * 3)),
          ]);
      }
      const t0 = U.h ? 0.5 / L : 0; // tmavé jádro začíná až pod listím, aby nebylo vidět jeho čelo
      zed(X0 + dx * t0, Y0, Z0 + dz * t0, X1, Y1, Z1, -0.1, U.h ? U.h - 0.25 : 1.55 * n_, 0.5, '#2f3d20');
      continue;
    }
    const T = TY[t] || TY.P,
      z = T[0] == 4,
      BZ = U.z || T[3] || '#8a8478',
      BV = U.b || T[5];
    if (g) {
      const w = z ? 0.4 : 0.32;
      sloup(X0, Y0, Z0, z ? T[1] : 1.45, w, BZ);
      sloup(X1, Y1, Z1, z ? T[1] : 1.45, w, BZ);
      const c = U.v ?? T[6],
        bv = U.vb || BV,
        vy = c == 14 ? 1.75 : z ? 1.5 : 1.35;
      if (g == 1) lst(X0, Y0, Z0, X1, Y1, Z1, 0.08, vy, c, bv);
      else {
        const L = Math.hypot(dx, dz),
          nx = (-dz / L) * 1.7,
          nz = (dx / L) * 1.7;
        for (const [x, y, q] of [
          [X0, Y0, Z0],
          [X1, Y1, Z1],
        ]) {
          const s = volnaStrana(x, q, nx, nz);
          lst(x, y, q, x + nx * s, y, q + nz * s, 0.08, vy, c, bv, 0.004, 0.125);
          plotPridej(x, q, x + nx * s, q + nz * s, 1.35);
        }
      }
      continue;
    }
    if (z) {
      zed(X0, Y0, Z0, X1, Y1, Z1, -0.3, T[1], 0.24, BZ);
      zed(X0, Y0, Z0, X1, Y1, Z1, T[1], T[1] + (U.k ? 0.12 : 0.06), U.k ? 0.42 : 0.32, U.k || (t == 'R' ? '#8f4a34' : '#8d877c'));
      if (t == 'S') {
        const L = Math.hypot(dx, dz) || 1;
        for (const s of [-0.135, 0.135]) {
          const a = (-dz / L) * s,
            b = (dx / L) * s,
            k = Math.max(1, Math.round(L / 1.9));
          for (let i = 0; i < k; i++) {
            const [e, f] = [i / k, (i + 1) / k];
            lst(
              X0 + dx * e + a,
              Y0 + (Y1 - Y0) * e,
              Z0 + dz * e + b,
              X0 + dx * f + a,
              Y0 + (Y1 - Y0) * f,
              Z0 + dz * f + b,
              -0.1,
              T[1],
              10,
              '#ffffff',
            );
          }
        }
      }
      continue;
    }
    if (T[1]) zed(X0, Y0, Z0, X1, Y1, Z1, -0.3, T[1], T[4] ? 0.24 : 0.16, BZ);
    if (T[4]) {
      sloup(X0, Y0, Z0, T[2] + 0.12, 0.32, BZ);
      if (U.k) sloup(X0, Y0 + T[2] + 0.32, Z0, 0.07, 0.4, U.k);
    } else if (t == 'F') sloup(X0, Y0, Z0, T[2] + 0.06, 0.09, BZ);
    else if (t == 'I') sloup(X0, Y0, Z0, 1.75, 0.15, BZ);
    else if (BV != '-') sloup(X0, Y0, Z0, T[2] + 0.03, 0.06, BV);
    // výplň - je jen nízká zídka se sloupky
    if (BV != '-') lst(X0, Y0, Z0, X1, Y1, Z1, T[1] + (T[4] ? 0.03 : -0.02), T[2], T[0], BV);
  }
  const g = geo(p, { uv: u, col: pc });
  g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
  const m = new THREE.Mesh(
    g,
    new THREE.MeshStandardMaterial({
      map: tx,
      vertexColors: true,
      side: 2,
      alphaTest: 0.45,
      roughness: 0.9,
      envMapIntensity: 0.6,
    }),
  );
  m.castShadow = m.receiveShadow = true;
  scene.add(m);
  const blo = platno(512, 512, x => x.drawImage(tx.image, 0, 384, 384, 384, 0, 0, 512, 512)),
    z = geo(zp, { uv: zu, col: zc, no: zn }),
    w = new THREE.Mesh(
      z,
      new THREE.MeshStandardMaterial({ map: blo, vertexColors: true, side: 2, roughness: 0.95, envMapIntensity: 0.6 }),
    );
  w.castShadow = w.receiveShadow = true;
  scene.add(w);
  if (kr.length) {
    const h = instan(gZivy, matList, kr, false);
    h.frustumCulled = false;
    scene.add(h);
  }
  // obrubníky
  const o1 = [],
    o2 = [];
  for (const [a, b, c, d, e, f] of D.obrub) {
    if (Math.hypot((a + d) / 2 - 116, (c + f) / 2 - 14) < 24 || bezObruby((a + d) / 2, (c + f) / 2)) continue;
    const vN = plM[ix((a + d) / 2, (c + f) / 2) + 3] > 20,
      o = vN ? o2 : o1;
    const L = Math.hypot(d - a, f - c) || 1,
      nx = (-(f - c) / L) * 0.08,
      nz = ((d - a) / L) * 0.08,
      h = 0.1,
      q = (...v) => o.push(...v[0], ...v[1], ...v[2], ...v[0], ...v[2], ...v[3]),
      A = [a + nx, b + h, c + nz],
      B = [d + nx, e + h, f + nz],
      C = [d - nx, e + h, f - nz],
      E = [a - nx, b + h, c - nz],
      dn = v => [v[0], v[1] - 0.3, v[2]],
      z = jeZelen((a + d) / 2 + nx * 14, (c + f) / 2 + nz * 14) && jeZelen((a + d) / 2 - nx * 14, (c + f) / 2 - nz * 14);
    if (z) continue;
    q(A, B, C, E);
    q(A, B, dn(B), dn(A));
    q(E, C, dn(C), dn(E));
  }
  for (const [o, d] of [
    [o1, 0],
    [o2, 1],
  ])
    if (o.length) {
      const ob = new THREE.Mesh(geo(o), new THREE.MeshStandardMaterial({ color: barva('#a9a59c'), roughness: 0.95, side: 2 }));
      ob.receiveShadow = true;
      scene.add(ob);
      if (d) jenDnes.push(ob);
    }
  mobiliar();
  prejezd();
}
const jenDnes = [];
const jeZelen = (x, z) => {
  const q =
    (Math.min(D.H - 1, Math.max(0, Math.floor(z + D.H / 2))) * D.W + Math.min(D.W - 1, Math.max(0, Math.floor(x + D.W / 2)))) * 4;
  return oBarva[q + 1] >= oBarva[q] + 3 && oBarva[q + 1] >= oBarva[q + 2] + 7;
};
const volnaStrana = (x, z, nx, nz) => {
  let a = 0,
    b = 0;
  for (const l of D.ulice)
    for (let i = 0; i < l.length; i += 2) {
      const d = Math.hypot(l[i] - x, l[i + 1] - z);
      if (d < 14) {
        const s = (l[i] - x) * nx + (l[i + 1] - z) * nz;
        s > 0 ? a++ : b++;
      }
    }
  return a > b ? -1 : 1;
};

// přesné úsečky plotů v mřížce po 4 m: rastr překážek je po metru a šikmý plot v něm má mezery
const plotM = new Map();
function plotPridej(a, b, c, d, v, jenN) {
  const q = [a, b, c, d, v, jenN],
    n = Math.ceil(Math.hypot(c - a, d - b)) + 1,
    K = new Set();
  for (let i = 0; i <= n; i++)
    for (const [e, f] of [
      [-0.5, -0.5],
      [0.5, -0.5],
      [-0.5, 0.5],
      [0.5, 0.5],
    ])
      K.add(plotKlic(a + ((c - a) * i) / n + e, b + ((d - b) * i) / n + f));
  for (const k of K) plotM.has(k) ? plotM.get(k).push(q) : plotM.set(k, [q]);
}
function plotKlic(x, z) {
  return Math.floor(x / 4) * 8192 + Math.floor(z / 4);
}
// výška plotu, ke kterému je to blíž než r (r do 0,5 m), jinak 0
function plotU(x, z, r) {
  const L = plotM.get(plotKlic(x, z));
  let v = 0;
  if (L)
    for (const [a, b, c, d, w, jenN] of L) {
      if (jenN && !navrh) continue;
      const e = c - a,
        f = d - b,
        t = Math.max(0, Math.min(1, ((x - a) * e + (z - b) * f) / (e * e + f * f || 1))),
        X = a + e * t - x,
        Z = b + f * t - z;
      if (w > v && X * X + Z * Z < r * r) v = w;
    }
  return v;
}
// obrysy stojících věcí přímo z jejich modelu: řez ve výšce kolen, pasu a očí, body po čtvrt metru
function plotZModelu(koren, jenN) {
  const V = new Map(),
    T = [0, 1, 2].map(() => new THREE.Vector3());
  koren.updateMatrixWorld(true);
  koren.traverse(m => {
    if (!m.isMesh || m.isInstancedMesh || m.geometry.attributes.iA) return;
    const a = m.geometry.attributes.position,
      I = m.geometry.index?.array,
      N = I ? I.length : a.count;
    for (let i = 0; i < N; i += 3) {
      for (let j = 0; j < 3; j++) T[j].fromBufferAttribute(a, I ? I[i + j] : i + j).applyMatrix4(m.matrixWorld);
      const g = vyska((T[0].x + T[1].x + T[2].x) / 3, (T[0].z + T[1].z + T[2].z) / 3);
      if (Math.max(T[0].y, T[1].y, T[2].y) < g + 0.5 || Math.min(T[0].y, T[1].y, T[2].y) > g + 1.6) continue;
      for (const [h, v] of [
        [0.5, 0.8],
        [0.95, 1.35],
        [1.6, 9],
      ]) {
        const P = [];
        for (let j = 0; j < 3; j++) {
          const A = T[j],
            B = T[(j + 1) % 3],
            t = (g + h - A.y) / (B.y - A.y || 1e-9);
          if (t >= 0 && t <= 1) P.push([A.x + (B.x - A.x) * t, A.z + (B.z - A.z) * t]);
        }
        if (P.length < 2) continue;
        const [[x, z], [X, Z]] = P,
          n = Math.ceil(Math.hypot(X - x, Z - z) / 0.2);
        for (let k = 0; k <= n; k++) {
          const c = Math.round((x + ((X - x) * k) / (n || 1)) * 5) / 5,
            d = Math.round((z + ((Z - z) * k) / (n || 1)) * 5) / 5,
            q = c + ',' + d;
          if (!(V.get(q)?.[2] >= v)) V.set(q, [c, d, v]);
        }
      }
    }
  });
  for (const [c, d, v] of V.values()) plotPridej(c, d, c, d, v, jenN);
}
