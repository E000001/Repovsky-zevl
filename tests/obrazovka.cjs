// celá obrazovka: první dotek na mobilu, výzva k otočení, klávesa O a tlačítko
require('./pomoc.cjs')(
  async (p, sn) => {
    await p.evaluate(() => {
      const e = document.documentElement;
      window.N = 0;
      window.Z = [];
      e.requestFullscreen = async () => {
        N++;
        Object.defineProperty(document, 'fullscreenElement', { value: e, configurable: true });
        document.dispatchEvent(new Event('fullscreenchange'));
      };
      document.exitFullscreen = async () => {
        Object.defineProperty(document, 'fullscreenElement', { value: null, configurable: true });
        document.dispatchEvent(new Event('fullscreenchange'));
      };
      screen.orientation.lock = async q => Z.push(q);
      document.body.classList.remove('navysku');
    });
    const vid = () => p.evaluate(() => getComputedStyle(document.getElementById('otoc')).display != 'none');
    console.log('výzva na výšku ' + (await vid()));
    await sn('obrazovka');
    await p.tap('#otocb');
    console.log(
      'první dotek zapne a otočí ' + (await p.evaluate(() => N == 1 && Z.length > 0 && Z.every(q => q == 'landscape'))),
    );
    await p.setViewportSize({ width: 844, height: 390 });
    console.log('na šířku výzva zmizí ' + !(await vid()));
    await p.keyboard.press('o');
    console.log('klávesa ukončí ' + (await p.evaluate(() => !document.fullscreenElement)));
    await p.touchscreen.tap(420, 200);
    console.log('znovu nevnucuje ' + (await p.evaluate(() => N == 1)));
    await p.setViewportSize({ width: 390, height: 844 });
    await p.tap('#otocn');
    console.log('na výšku jde hrát ' + !(await vid()));
  },
  { mob: 1 },
);
