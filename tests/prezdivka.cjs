// Vstup do společné hry: bez přezdívky a uložené postavy se nikdo nepřipojí, sám pro sebe hrát jde dál.
const hra = (w, h, mob) =>
  require('./pomoc.cjs')(
    async (p, sn) => {
      const e = f => p.evaluate(f), z = mob ? 'mobil ' : 'počítač ';
      await p.waitForTimeout(300);
      console.log(z + 'editor se otevře sám', await e(() => !$_('avatar').hidden && /společné/.test($_('avt').textContent) && sim.sit.stav == 'ne' && window.WSN === 0));
      await e(() => document.querySelector('[data-av=uloz]').click());
      console.log(z + 'bez přezdívky nepustí', await e(() => !$_('avatar').hidden && /potřebuješ přezdívku/.test($_('avnp').textContent) && document.activeElement.id == 'avn' && window.WSN === 0));
      await p.waitForTimeout(1500);
      await sn('prezdivka_' + (mob ? 'mob' : 'pc'));
      await e(() => document.querySelector('[data-av=zrus]').click());
      console.log(z + 'zrušení hraje sám', await e(() => $_('avatar').hidden && sim.sit.stav == 'ne' && window.WSN === 0 && /přezdívku/.test($_('pzh').textContent)));
      await e(() => { $_('parta').querySelector('button').click() });
      await p.fill('#avn', '  Áďa  ');
      await e(() => document.querySelector('[data-av=uloz]').click());
      await p.waitForFunction(() => window.WSN > 0, null, { timeout: 5000 }).catch(() => {});
      console.log(z + 's přezdívkou se připojuje', await e(() => $_('avatar').hidden && window.WSN === 1 && sim.sit.stav == 'pripojuji' && sim.avatarMuj().n == 'Áďa'));
      await e(() => { sim.avatarOtevri(); $_('avn').value = ''; document.querySelector('[data-av=uloz]').click() });
      console.log(z + 'přezdívka nejde smazat', await e(() => !$_('avatar').hidden && sim.avatarMuj().n == 'Áďa'));
    },
    { w, h, mob, adresa: '/?uvod#parta=zkusebni-parta', init: () => { window.WSN = 0; window.WebSocket = class { constructor() { window.WSN++; this.readyState = 0; this.bufferedAmount = 0 } close() {} send() {} } } },
  );
(async () => {
  await hra(1000, 640);
  await hra(390, 844, true);
})();
