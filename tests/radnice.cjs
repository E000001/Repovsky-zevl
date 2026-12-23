// Restaurace Radnice zevnitř: vejít, projít, objednat, sednout si, odejít
require('./pomoc.cjs')(
  async (p, sn) => {
    const ev = f => p.evaluate(f);
    console.log(
      await ev(() => {
        volne();
        const h = sim.hra,
          o = [],
          ok = (t, b) => o.push(t + ' ' + !!b);
        sim.cas(18);
        $_('cas').value = 18;
        [h.px, h.pz] = sim.RADV;
        st(0.5); // do vyznačeného kruhu se vejde a hra vstoupí sama
        ok('uvnitř', sim.dum);
        st(1.5);
        window.L = () => [h.px - sim.dum.ox, h.pz - sim.dum.oz];
        window.dej = (x, z, r) => {
          h.px = sim.dum.ox + x;
          h.pz = sim.dum.oz + z;
          h.cr = h.pr = r;
          h.co = 0;
          st(0.7);
        };
        return o.join('\n');
      }),
    );
    await sn('rko_dvere');
    // náhodná chůze: nikdy ve zdi, v pultu ani ve stole a kamera zůstane pod stropem nad podlahou
    console.log(
      await ev(() => {
        const h = sim.hra;
        let zle = 0,
          kam = 0,
          maxz = 0;
        for (let i = 0; i < 60; i++) {
          h.cr = Math.random() * 6.28;
          sim.kl.KeyW = 1;
          st(1, () => {
            if (!sim.dum) return 1;
            const [x, z] = L(),
              y = sim.cam.position.y - sim.dum.y;
            maxz = Math.max(maxz, 8 - z);
            if (x < 0.25 || x > 9.75 || z < 0.25 || z > 7.75 || (x < 7.4 && z < 2.4)) zle++;
            if (y < 0.3 || y > 2.95 || sim.cam.position.z - sim.dum.oz < 0.2)
              (kam++, (window.zk ??= []).push([x, z, y, h.cd, sim.cam.position.z - sim.dum.oz].map(v => +v.toFixed(2)) + ''));
          });
        }
        pust();
        return (
          (window.zk || []).slice(0, 4).join(' | ') +
          `ve zdi ${zle} ${!zle}\nkamera mimo ${kam} ${!kam}\npřešel místnost ${maxz.toFixed(1)} ${maxz > 3}`
        );
      }),
    );
    await ev(() => dej(4.6, 3.0, Math.PI / 2));
    await sn('rko_vycep');
    console.log(
      await ev(() => {
        const h = sim.hra,
          o = [];
        h.pen = 500;
        o.push('u výčepu ' + $_('hzpr').textContent + ' ' + /objednat/.test($_('hzpr').textContent));
        sim.akce();
        o.push('nabídka ' + !$_('pan').hidden);
        [...document.querySelectorAll('#pu button')].find(b => /Plze/.test(b.textContent)).click();
        o.push('pivo zaplaceno ' + h.pen + ' ' + (h.pen == 445 && h.pul == 1 && h.prom > 0));
        document.querySelector('#pu [data-n=x]').click();
        dej(3.4, 3.35, -1.3);
        o.push('sednout ' + $_('hzpr').textContent + ' ' + /sednout/.test($_('hzpr').textContent));
        sim.akce();
        st(1);
        o.push('sedí ' + !!h.sed);
        dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyL' }));
        st(0.2);
        sim.zapal();
        o.push('neletí ' + !h.let);
        return o.join('\n');
      }),
    );
    await sn('rko_stul');
    await ev(() => {
      sim.hra.cr += 2.2;
      st(1);
    });
    await sn('rko_stul2');
    await ev(() => {
      sim.kl.KeyW = 1;
      st(0.3);
      pust();
      dej(5.7, 5.4, 2.2);
    });
    await sn('rko_vlevo');
    console.log(
      await ev(() => {
        const f = [...sim.dum.stoji, ...sim.dum.lidi.filter(p => p.fan && p.visible)];
        dej(4.2, 3.4, 2.75);
        let krik = 0;
        st(32, () => {
          if (sim.mluvi?.fan) krik = 1;
        });
        return `slávistů ${f.length} ${f.length == 6}\nfandí ${!!krik}`;
      }),
    );
    await ev(() => {
      sim.dum.chor = 0;
      st(1.2);
    });
    await sn('rko_slavia');
    await ev(() => dej(6.4, 4.8, -0.35));
    await sn('rko_vpravo');
    await ev(() => dej(5.6, 3.6, -1.9));
    await sn('rko_okna');
    console.log(
      await ev(() => {
        const h = sim.hra,
          o = [];
        sim.gesto?.(0);
        st(2);
        dej(7.2, 7.2, -Math.PI / 2);
        o.push('ke dveřím ' + $_('hzpr').textContent + ' ' + /ven/.test($_('hzpr').textContent));
        const c = sim.ren?.info.render;
        if (c) o.push(`vykreslení ${c.calls} volání, ${c.triangles} trojúhelníků ${c.calls < 140}`);
        sim.akce();
        st(1);
        o.push('venku ' + (!sim.dum && Math.hypot(h.px - sim.RADV[0], h.pz - sim.RADV[1]) < 2));
        const a = [h.px, h.pz];
        h.cr = 0.74;
        sim.kl.KeyW = 1;
        st(2);
        pust();
        o.push('venku jde chodit ' + (Math.hypot(h.px - a[0], h.pz - a[1]) > 1));
        // přespat uvnitř: ráno venku
        [h.px, h.pz] = sim.RADV;
        h.zona = null;
        st(0.4);
        sim.hospoda();
        [...document.querySelectorAll('#pu button')].find(b => /Vyspat/.test(b.textContent)).click();
        st(0.5);
        o.push('ráno venku ' + (!sim.dum && h.prom == 0));
        return o.join('\n');
      }),
    );
    await sn('rko_venku');
  },
  { w: 1000, h: 560, adresa: '/?uvod' },
);
