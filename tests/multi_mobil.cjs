// Hra více hráčů na telefonu: tlačítko Hráči se nekryje s ostatními ukazateli, seznam jde otevřít a poslat zprávu klepnutím.
(async () => {
  for (const [w, h] of [[390, 844], [360, 640], [844, 390], [667, 375]]) {
    const m = require('./_mistnost.cjs')(),
      { stranky: [p], konec } = await m.hra(1, { w, h, kresli: 0, kontext: { hasTouch: true, isMobile: true } });
    await p.evaluate(() => { document.body.classList.add('dotyk'); document.getElementById('otocn').click(); Object.assign(sim.hra, { px: 100, pz: 20 }) });
    for (let i = 0; i < 9; i++) m.umely({ v: 1, a: { v: 1, n: 'Kamarád ' + i, t: i % 8 }, av: 1, p: [1, i % 3, 10400 + i * 100, 900, 1600 + i * 90] });
    await p.waitForTimeout(1500);
    const kryje = () => p.evaluate(() => {
      const B = ['#hs', '#hm', '#hhr', '#hmap', '#hryc', '#smer', '#hzpr', '#koule', '#kos [data-s=n]', '#kos [data-s=l]', '#kos [data-s=p]', '#kos [data-s=d]', '#hrad', '#gest'].map(q => [q, document.querySelector(q)]).filter(([, x]) => x && x.offsetParent !== null && x.offsetWidth && getComputedStyle(x).visibility != 'hidden').map(([n, x]) => [n, x.getBoundingClientRect()]), o = [];
      B.forEach(([n, a], i) => { if (a.left < -1 || a.right > innerWidth + 1 || a.top < -1 || a.bottom > innerHeight + 1) o.push(n + ' ven'); B.slice(i + 1).forEach(([k, b]) => { if (!/kos.*kos|hm.*hhr/.test(n + k) && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) o.push(n + ' x ' + k) }) });
      return 'prekryv ' + (o.join('; ') || 'zadny');
    });
    const sn = async n => { await p.evaluate(() => new Promise(o => { window.KRESLI = 1; let n = 3; const f = () => (n-- ? requestAnimationFrame(f) : o()); f() })); await p.screenshot({ path: __dirname + `/out/z_multim_${w}_${n}.jpg`, type: 'jpeg', quality: 85 }); await p.evaluate(() => (window.KRESLI = 0)) };
    await p.evaluate(() => { sim.hra.pen = 12345; sim.ukol?.(3) }); await p.waitForTimeout(700); console.log(w, 'ukol', await kryje()); await sn('ukol');
    await p.evaluate(() => { document.querySelector('#ubtn').click(); document.querySelector('#pu [data-u=x]')?.click(); sim.hra.zt = 0; Object.assign(sim.hra, { px: 100, pz: 20 }) }); await p.waitForTimeout(700); console.log(w, 'chuze', await kryje());
    await p.locator('#hhr').tap(); await p.waitForTimeout(300);
    console.log(w, 'seznam', await p.evaluate(() => { const r = document.getElementById('sitp').getBoundingClientRect(); return r.width > 200 && r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && document.querySelectorAll('.sith').length == 9 })); await sn('seznam');
    await p.locator('#sitz button').nth(2).tap(); await p.waitForTimeout(200);
    console.log(w, 'poslano', m.zaznam.some(q => q.tema == 'zprava' && q.data == '2') && (await p.evaluate(() => document.getElementById('sitp').hidden)));
    await konec();
  }
})().catch(e => { console.log('PE test', e.stack); process.exit(1) });
