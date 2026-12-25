// ---------- cihelna uvnitř: linka na stropní panely v pravé části haly ----------
// Podle fotek od obyvatele (jen předloha pro oči): pásy keramiky a betonu s výztuží, fialové násypky, modrá svářečka
// za žlutým pletivem, pruhované sloupy, schody se žlutým zábradlím. Jména, tváře ani značky z fotek nejsou.
const CP = { x: 49.3, z0: 3.6, z1: 21 };
function ciPanely(S, Z, G_) {
  const { D, W } = CI,
    { k, v, vx, sv, tyc } = S,
    { x: X, z0, z1 } = CP,
    ZM = (z0 + z1) / 2,
    L = z1 - z0,
    MO = '#2459a8';
  // sloupy mezi loděmi haly: šedé, dole žlutočerné pruhy
  for (const z of [2.6, 9.6, 16.4]) {
    k('#a9afae', 43.4, 4.2, z, 0.46, 8.4, 0.46);
    k(HA_ZLUT, 43.4, 1.15, z, 0.5, 2.3, 0.5);
    for (let i = 0; i < 5; i++)
      for (const [x, s, r] of [[-0.255, 0.03, 1], [0.255, 0.03, 1]]) k('#17181a', 43.4 + x, 0.25 + i * 0.46, z, s, 0.16, 0.62, [0.75 * r, 0, 0]); // prettier-ignore
    for (let i = 0; i < 5; i++)
      for (const q of [-0.255, 0.255]) k('#17181a', 43.4, 0.25 + i * 0.46, z + q, 0.62, 0.16, 0.03, [0, 0, 0.75]);
    Z(43.1, z - 0.3, 43.7, z + 0.3, 6);
  }
  k('#6e787d', 43.4, 7.7, D / 2, 0.36, 0.5, D);
  // světelná signalizace na sloupu a červené hodiny
  for (const [i, b] of [[0, '#ff4a36'], [1, '#3fd17a'], [2, '#ffb02e']]) sv(b, 43.05, 3.9 - i * 0.24, 9.6, 0.12, 0.17, 0.17); // prettier-ignore
  k('#22262a', 43.1, 3.66, 9.6, 0.06, 0.8, 0.26);
  haObraz(G_, 1.1, 0.4, 47, 4.3, 0.5, 0, 220, 80, (c, w, h) => {
    c.fillStyle = '#120403';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#ff3324';
    c.font = '800 62px monospace';
    c.textAlign = 'center';
    const t = hodina();
    c.fillText(String(t | 0).padStart(2, '0') + ' ' + String(((t % 1) * 60) | 0).padStart(2, '0'), w / 2, 60);
  }, 1.5); // prettier-ignore
  // stůl linky s válečky
  for (const s of [-1, 1]) {
    k('#59646a', X + s * 1.42, 0.52, ZM, 0.12, 0.22, L);
    k(HA_ZLUT, X + s * 1.42, 0.65, ZM, 0.13, 0.04, L);
  }
  for (let z = z0 + 0.4; z < z1; z += 0.8) {
    vx('#9aa3a6', X, 0.5, z, 0.06, 2.7);
    if (((z * 10) | 0) % 3 == 0) for (const s of [-1, 1]) k('#41505a', X + s * 1.42, 0.22, z, 0.12, 0.44, 0.12);
  }
  // dva panely vedle sebe: keramické patky, beton, příhradová výztuž
  for (const s of [-0.66, 0.66]) {
    k('#a49d92', X + s, 0.62, ZM, 1.18, 0.1, L - 0.8);
    for (const e of [-0.5, 0, 0.5]) k('#b9683f', X + s + e, 0.645, ZM, 0.15, 0.1, L - 0.8);
    for (const e of [-0.26, 0.26]) {
      const x = X + s + e;
      tyc('#6d4a38', [x, 0.86, z0 + 0.5], [x, 0.86, 10.6], 0.02);
      for (let z = z0 + 0.5; z < 10.4; z += 0.3) {
        tyc('#7b5946', [x - 0.05, 0.68, z], [x, 0.86, z + 0.15], 0.014);
        tyc('#7b5946', [x, 0.86, z + 0.15], [x + 0.05, 0.68, z + 0.3], 0.014);
      }
    }
  }
  Z(X - 1.5, z0, X + 1.5, z1, 1.1);
  // betonovací vůz nad linkou: zašlý ocelový portál se zásobníkem a hadicemi
  for (const s of [-1, 1]) for (const z of [11.4, 14]) k('#6b665e', X + s * 1.75, 1.7, z, 0.22, 3.4, 0.22);
  for (const z of [11.4, 14]) k('#77726a', X, 3.3, z, 3.8, 0.3, 0.3);
  for (const s of [-1, 1]) k('#77726a', X + s * 1.75, 3.3, 12.7, 0.3, 0.3, 2.9);
  k('#7d776d', X, 2.1, 12.7, 3, 1.3, 1.9);
  S.d(
    'h',
    new THREE.CylinderGeometry(1.4, 0.7, 1, 4, 1).rotateY(Math.PI / 4).toNonIndexed(),
    '#6f695f',
    X,
    3.2,
    12.7,
    1.5,
    1.1,
    1,
  );
  k('#5d574e', X, 1.3, 12.7, 2.9, 0.34, 1.2);
  for (let i = 0; i < 9; i++) k(i % 2 ? '#8e887d' : '#5a544b', X - 1.4 + i * 0.35, 2.1, 13.68, 0.12, 1.1 - (i % 3) * 0.25, 0.05);
  for (const [y, z] of [[1.9, 11.7], [2.3, 12.2]]) {
    tyc('#ded8cc', [X - 1.6, y, z], [X - 1.95, y - 0.7, z + 0.5], 0.05);
    tyc('#ded8cc', [X - 1.95, y - 0.7, z + 0.5], [X - 1.7, 0.8, z + 1.3], 0.05);
  } // prettier-ignore
  k('#4f7d94', X - 1.95, 1.9, 13.6, 0.24, 0.6, 0.4);
  Z(X - 2, 11.2, X + 2, 14.2, 3.4);
  // fialové násypky na nosníku podél linky
  k('#565f64', 53.4, 4.95, 13, 0.3, 0.3, 13);
  for (let i = 0; i < 3; i++) {
    const z = 9.2 + i * 3.1;
    k('#6c4a78', 53.4, 4.1, z, 1.7, 1.2, 2.4);
    S.d(
      'h',
      new THREE.CylinderGeometry(0.98, 0.28, 1, 4, 1).rotateY(Math.PI / 4).toNonIndexed(),
      '#5d3f69',
      53.4,
      3.05,
      z,
      1.2,
      0.95,
      1.7,
    );
    k('#39414a', 53.4, 2.45, z, 0.5, 0.3, 0.5);
    haObraz(G_, 0.9, 0.7, 52.53, 4.15, z, -Math.PI / 2, 96, 74, (c, w, h) => {
      c.fillStyle = '#6c4a78';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#e9dcec';
      c.font = '800 56px sans-serif';
      c.textAlign = 'center';
      c.fillText(13 - i, w / 2, 56);
    });
    for (const [e, t] of [[-0.6, '#d9d2dc'], [0.6, '#d9d2dc']]) k(t, 52.52, 3.62, z + e, 0.03, 0.22, 0.3); // prettier-ignore
  }
  for (const z of [7.4, 13.9, 19]) k('#565f64', 54.2, 2.5, z, 0.2, 5, 0.2);
  // modrá svářečka výztuže za pletivem ve žlutých rámech
  k(MO, 57.2, 1.3, 5.2, 2.6, 2.6, 3.4);
  k('#1a4684', 57.2, 2.75, 5.2, 2.8, 0.3, 3.6);
  for (let i = 0; i < 4; i++) {
    k('#23282c', 55.86, 0.9 + (i % 2) * 0.9, 4 + ((i / 2) | 0) * 1.7, 0.1, 0.7, 1.2);
    vx('#c9ced0', 55.7, 1 + i * 0.35, 4.2 + i * 0.6, 0.09, 0.4);
    v('#2b3136', 55.6, 1.6, 3.8 + i * 0.75, 0.05, 1.8);
  }
  k('#2f6fc0', 56, 3.4, 5.2, 0.3, 1.2, 0.3);
  const mr = platno(64, 64, (c, w) => {
    c.clearRect(0, 0, w, w);
    c.strokeStyle = '#15181a';
    c.lineWidth = 5;
    c.strokeRect(0, 0, w, w);
  });
  mr.repeat.set(26, 30);
  for (const z of [3.2, 5.2, 7.2]) {
    for (const e of [-1, 1]) k(HA_ZLUT, 54.6, 1.25, z + e * 0.97, 0.08, 2.5, 0.08);
    for (const y of [0.1, 1.25, 2.46]) k(HA_ZLUT, 54.6, y, z, 0.08, 0.08, 1.94);
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(1.9, 2.4).rotateY(Math.PI / 2),
      new THREE.MeshBasicMaterial({ map: mr, transparent: true, side: 2, depthWrite: false, opacity: 0.75 }),
    );
    m.position.set(54.6, 1.27, z);
    G_.add(m);
  }
  Z(54.4, 2, W, 8.3, 3);
  // ovládací pult, rozvaděč se schématem, nástěnka
  k('#c9cdca', 52.6, 0.5, 18.6, 0.7, 1, 0.9);
  k('#dfe2de', 52.5, 1.12, 18.6, 0.7, 0.12, 1.1, [0, 0, 0.4]);
  for (let i = 0; i < 8; i++)
    sv(
      ['#e23b2e', '#3fae5a', '#ffd23a', '#e6ecec'][i % 4],
      52.35 + (i > 3) * 0.2,
      1.12 + (i > 3) * 0.09,
      18.3 + (i % 4) * 0.2,
      0.06,
      0.05,
      0.06,
    );
  Z(52.1, 18, 53, 19.2, 1.3);
  k('#d7dad6', W - 0.3, 1.3, 11, 0.5, 2.4, 1.6);
  for (let i = 0; i < 12; i++)
    k(
      ['#b33a2e', '#3f8f57', '#3a6fa8', '#d9b13a'][i % 4],
      W - 0.57,
      1.5 + ((i / 4) | 0) * 0.25,
      10.5 + (i % 4) * 0.32,
      0.02,
      0.14,
      0.2,
    );
  Z(W - 0.7, 10.1, W, 11.9, 2.5);
  // ocelové schody na lávku, žluté zábradlí
  for (let i = 0; i < 11; i++) k('#5a6367', 44.6 + i * 0.27, 0.24 + i * 0.24, 1.2, 0.27, 0.05, 1);
  for (const e of [-0.52, 0.52]) {
    tyc('#4a5357', [44.4, 0.1, 1.2 + e], [47.6, 2.95, 1.2 + e], 0.08, 0.05);
    tyc(HA_ZLUT, [44.4, 1.1, 1.2 + e], [47.6, 3.95, 1.2 + e], 0.05);
    for (let i = 0; i < 4; i++) k(HA_ZLUT, 44.5 + i * 1, 0.65 + i * 0.89, 1.2 + e, 0.05, 1, 0.05);
  }
  k('#5a6367', 51.6, 2.95, 1.2, 8, 0.1, 1.1);
  for (let i = 0; i < 6; i++) k(HA_ZLUT, 47.8 + i * 1.5, 3.5, 1.74, 0.05, 1.05, 0.05);
  for (const y of [3.5, 4]) k(HA_ZLUT, 51.6, y, 1.74, 8, 0.05, 0.05);
  for (const x of [49, 52.5, 55.4]) k('#4a5357', x, 1.45, 1.6, 0.14, 2.9, 0.14);
  Z(44.3, 0.5, 55.6, 1.9, 4);
  // zářivky v řadách nad linkou
  for (const x of [46.4, 51.6])
    for (let i = 0; i < 6; i++) {
      k('#8d9599', x, 6.32, 3 + i * 3.4, 0.24, 0.1, 2.6);
      sv('#fbffee', x, 6.24, 3 + i * 3.4, 0.14, 0.05, 2.5);
    }
  // stoh hotových panelů u stěny a dřevěné židle
  for (let i = 0; i < 5; i++) {
    k('#a49d92', 57.6, 0.32 + i * 0.3, 18.6, 1.2, 0.07, 4.6);
    k('#b9683f', 57.6, 0.26 + i * 0.3, 18.6, 1.16, 0.07, 4.6);
    for (const z of [17, 18.6, 20.2]) k('#b98f5e', 57.6, 0.18 + i * 0.3, z, 1.2, 0.09, 0.1);
  }
  Z(56.9, 16.2, 58.3, 21, 1.8);
  k('#a87a4a', 45, 0.45, 8.2, 0.42, 0.05, 0.42);
  k('#a87a4a', 44.8, 0.8, 8.2, 0.05, 0.4, 0.42);
  for (const a of [-0.17, 0.17]) for (const b of [-0.17, 0.17]) k('#3a4348', 45 + a, 0.22, 8.2 + b, 0.04, 0.44, 0.04);
  haCedule_(G_, [
    ['STROPNÍ PANELY', 43.13, 5.3, 12.8, -Math.PI / 2, 2.8, '#8f2a1c'],
    ['SVÁŘEČKA', 54.5, 2.85, 5.2, -Math.PI / 2, 1.8, '#1558a8'],
  ]);
}
