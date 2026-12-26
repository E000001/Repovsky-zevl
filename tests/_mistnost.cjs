// Náhrada window.claude.use('room') pro testy: rozbočovač v Node, stránky hry se přes něj vidí jako na claude.ai.
//
//   const Mistnost=require('./_mistnost.cjs');
//   const m=Mistnost({zpozdeni:60,kolisani:30,ztrata:.05});      // ms, ms, podíl ztracených dávek; kdykoli m.nastav({...})
//   const {stranky:[a,b],konec}=await m.hra(2,{w:800,h:500});    // server, prohlížeč a N stránek hry, už připojených; nakonec await konec()
//   (kresli:0 vypne vykreslování mimo chvíle, kdy je window.KRESLI=1; bez grafiky pak hra běží 60x/s i dvakrát naráz)
// nebo do vlastní stránky, vždy PŘED goto:  await m.pripoj(page,{jmeno:'a'})
//
// Volby stránky (třetí parametr m.hra je pole voleb po stránkách, jinak druhý parametr m.pripoj):
//   chybi:true        use('room') vrátí null (nepřihlášený)
//   ws:true          místnost nabídne jako mistnostWS() (vlastní server) místo window.claude
//   cekej:ms          za jak dlouho use() odpoví
//   odmitni:'kod'     místnost odmítne vše konečnou chybou (not_granted, revoked)
//   smi:['zprava']    jen tahle témata smí stránka posílat, jinak emit odmítne not_permitted; výchozí je vše
//   by, guest, kind, isMe, peer   údaje odesílatele; stejné `by` u dvou stránek = dvě karty jednoho člověka
// POZOR na skutečnou místnost: emit smí bez nastavení jen Editor a výš. Témata pro Contributor a výš se otevřou v deklaraci
// {room:{topics:{zprava:'interact',hlas:'interact'}}}; Viewer a Commenter emit nesmějí nikdy, presence smí každý. Zkus to volbou smi:[].
// Rozbočovač:
//   m.umely(presence,{volby})    -> umělý hráč {peer, presence(patch), emit(tema,data), odejdi()}; nehlídá limity, posílá i zlomyslná data.
//                                   Řetězec místo objektu se pošle jako surový JSON (třeba '{"x":1e999}' dá Infinity).
//   m.vypadek(page,true|false)   spadlé spojení a návrat; ostatní ho uvidí v left, po návratu znovu v joined
//   m.ukonci(page,'revoked')     konečná chyba za běhu
//   m.stat(page)                 {presence, emit, zahozeno, bajty, nejvetsi} odeslané ze stránky, m.nuluj()
//   m.zaznam                     posledních 5000 událostí {t, peer, tema, data} pro kontrolu obsahu
// Hlídá se jako ve skutečnosti: presence i data nejvýš 4 KiB JSON v UTF-8 (jinak invalid_argument), presence slévaná nejvýš 30x/s,
// dohromady 40/s (dávka 80), nadbytečné emit se zahodí, tvar témat, zmrazené objekty, stejný objekt u nezměněného hráče, vlastní emit se vrací.
// Nepočítá se: presence držená platformou přes delší výpadek, přesné časy obnovy.
const PRENOS = async (page, js, arg) => {
  try {
    if (!page.isClosed()) await page.evaluate(js, arg);
  } catch {}
};
// běží ve stránce
function vStrance(V) {
  if (window !== top) return;
  const enc = new TextEncoder(),
    KIB = 4096,
    chyba = (code, message = code) => Object.assign(new Error(message), { code });
  const mraz = o => {
    if (o && typeof o == 'object' && !Object.isFrozen(o)) {
      Object.freeze(o);
      for (const k in o) mraz(o[k]);
    }
    return o;
  };
  const ven = o => window.__mistnostVen(JSON.stringify(o));
  let spojeno = false,
    konec = null,
    zetony = 80,
    zT = performance.now();
  const zeton = () => {
    const t = performance.now();
    zetony = Math.min(80, zetony + ((t - zT) / 1000) * 40);
    zT = t;
    return zetony >= 1 ? (zetony--, true) : false;
  };
  const M = new Map();
  function mistnost(jmeno) {
    let peers = Object.freeze([]),
      moje = {},
      pCas = null,
      pPosl = 0,
      zije = true,
      dCas = null;
    const nPeers = new Set(),
      nTema = new Set(),
      nSpoj = new Set(),
      zmeny = { joined: new Map(), left: new Map(), updated: new Map() };
    const over = () => (konec ? chyba(konec) : zije ? null : chyba('invalid_argument', 'left'));
    const bezpecne = f => {
      try {
        f();
      } catch (e) {
        setTimeout(() => {
          throw e;
        });
      }
    };
    const doruc = () => {
      dCas = null;
      const z = {};
      for (const k in zmeny) ((z[k] = Object.freeze([...zmeny[k].values()])), zmeny[k].clear());
      for (const n of nPeers) {
        const c = n.prvni ? z : { joined: peers, left: Object.freeze([]), updated: Object.freeze([]) };
        n.prvni = 1;
        bezpecne(() => n.f(Object.freeze({ peers, ...c })));
      }
    };
    const plan = () => (dCas ??= setTimeout(doruc, 16));
    const posliP = () => {
      pCas = null;
      if (!spojeno || konec || !zije) return;
      if (!zeton()) return void (pCas = setTimeout(posliP, 30));
      pPosl = performance.now();
      ven({ d: 'p', m: jmeno, p: moje });
    };
    const spojeni = on => {
      for (const n of nSpoj) bezpecne(() => n.f(on));
      if (on && zije) {
        ven({ d: 'j', m: jmeno, p: moje });
      }
    };
    const uprav = f => {
      const L = peers.slice();
      f(L);
      peers = Object.freeze(L);
      plan();
    };
    const R = {
      _: {
        peer(o) {
          // přišel nebo se změnil
          const q = mraz({ ...o, updatedAt: Date.now() });
          uprav(L => {
            const i = L.findIndex(p => p.peer === q.peer);
            if (i < 0) {
              L.push(q);
              zmeny.left.delete(q.peer);
              zmeny.joined.set(q.peer, q);
            } else {
              L[i] = q;
              (zmeny.joined.has(q.peer) ? zmeny.joined : zmeny.updated).set(q.peer, q);
            }
          });
        },
        pryc(id) {
          uprav(L => {
            const i = L.findIndex(p => p.peer === id);
            if (i < 0) return;
            zmeny.updated.delete(id);
            zmeny.joined.delete(id) || zmeny.left.set(id, L[i]);
            L.splice(i, 1);
          });
        },
        jenJa() {
          uprav(L => {
            for (const p of L.splice(0))
              if (p.sameTab) L.push(p);
              else (zmeny.updated.delete(p.peer), zmeny.joined.delete(p.peer) || zmeny.left.set(p.peer, p));
          });
        },
        zprava(o) {
          mraz(o);
          for (const n of nTema) if (n.t === o.topic) bezpecne(() => n.f(o));
        },
        spojeni,
        konec(k) {
          for (const S of [nPeers, nTema, nSpoj]) {
            for (const n of S) if (n.e) bezpecne(() => n.e({ code: k, message: k }));
            S.clear();
          }
        },
      },
      peers: () => peers,
      connected: () => spojeno && !konec && zije,
      onConnection(f, e) {
        const n = { f, e };
        nSpoj.add(n);
        queueMicrotask(() => nSpoj.has(n) && (konec ? e?.({ code: konec, message: konec }) : f(spojeno)));
        return () => nSpoj.delete(n);
      },
      onPeers(f, e) {
        const n = { f, e };
        nPeers.add(n);
        if (konec) queueMicrotask(() => e?.({ code: konec, message: konec }));
        else plan();
        return () => nPeers.delete(n);
      },
      on(t, f, e) {
        if (typeof f != 'function') throw new TypeError('handler');
        const n = { t, f, e };
        if (konec || !/^[a-z][a-z0-9_.-]{0,47}$/.test(t))
          queueMicrotask(() => e?.({ code: konec || 'invalid_argument', message: t }));
        else nTema.add(n);
        return () => nTema.delete(n);
      },
      async presence(patch) {
        const e = over();
        if (e) throw e;
        const n = { ...moje };
        for (const k in patch) patch[k] === null ? delete n[k] : patch[k] !== undefined && (n[k] = JSON.parse(JSON.stringify(patch[k])));
        const b = enc.encode(JSON.stringify(n)).length;
        if (b > KIB) throw chyba('invalid_argument', 'presence ' + b + ' B > 4096');
        moje = n;
        const ja = peers.find(p => p.sameTab);
        if (ja) R._.peer({ ...ja, presence: n });
        pCas ??= setTimeout(posliP, Math.max(0, 33 - (performance.now() - pPosl)));
      },
      async emit(t, d) {
        const e = over();
        if (e) throw e;
        if (!/^[a-z][a-z0-9_.-]{0,47}$/.test(t)) throw chyba('invalid_argument', 'topic');
        const s = JSON.stringify(d === undefined ? null : d),
          b = enc.encode(s).length;
        if (b > KIB) throw chyba('invalid_argument', 'data ' + b + ' B > 4096');
        if (V.smi && !V.smi.includes(t)) throw chyba('not_permitted');
        if (!spojeno) return;
        if (!zeton()) return void ven({ d: 'z' });
        ven({ d: 'e', m: jmeno, t, s });
      },
      async join(n) {
        if (konec) throw chyba(konec);
        if (!/^[a-z0-9][a-z0-9_.-]{0,47}$/.test(n)) throw chyba('invalid_argument', 'name');
        if (V.nesmiMistnosti) throw chyba('not_permitted');
        if (M.has(n)) return M.get(n).ven;
        if (M.size > 16) throw chyba('limit_reached');
        await new Promise(o => setTimeout(o, 40));
        const Q = mistnost(n);
        if (spojeno) ven({ d: 'j', m: n, p: {} });
        return Q;
      },
    };
    const V_ = {};
    for (const k in R) if (k != '_') V_[k] = R[k];
    if (jmeno) {
      delete V_.join;
      V_.name = jmeno;
      V_.leave = async () => {
        zije = false;
        clearTimeout(pCas);
        nPeers.clear();
        nTema.clear();
        nSpoj.clear();
        M.delete(jmeno);
        ven({ d: 'l', m: jmeno });
      };
    }
    M.set(jmeno, { _: R._, ven: Object.freeze(V_) });
    return M.get(jmeno).ven;
  }
  window.__mistnostDo = L => {
    for (const o of L) {
      const q = o.d == 's' || o.d == 'k' ? null : M.get(o.m)?._;
      if (o.d == 's') {
        if (spojeno === o.on) continue;
        spojeno = o.on;
        for (const m of M.values()) m._.spojeni(o.on);
      } else if (o.d == 'k') {
        konec = o.k;
        spojeno = false;
        for (const m of M.values()) (m._.jenJa(), m._.konec(o.k));
      } else if (!q) continue;
      else if (o.d == 'p') q.peer(JSON.parse(o.s));
      else if (o.d == 'l') q.pryc(o.peer);
      else if (o.d == 'e') q.zprava(JSON.parse(o.s));
    }
  };
  let slib;
  const use = n =>
    n != 'room'
      ? Promise.resolve(null)
      : (slib ??= new Promise(ok =>
          setTimeout(() => {
            if (V.chybi) return ok(null);
            if (V.odmitni) konec = V.odmitni;
            const r = mistnost('');
            ok(r);
            if (!konec) ven({ d: 'a' });
          }, V.cekej || 0),
        ));
  if (V.ws) return void (window.mistnostNahrada = () => use('room'));
  Object.defineProperty(window, 'claude', { value: Object.freeze({ use }), configurable: true });
}

module.exports = (volby = {}) => {
  const N = { zpozdeni: 0, kolisani: 0, ztrata: 0, ...volby },
    P = new Map(), // peer -> {page?, V, mist: Map(jméno -> presence), on, fronta, stat}
    zaznam = [];
  let poc = 0;
  const id = () => (++poc + 'x' + Math.random().toString(36).slice(2, 16)).padEnd(16, '0').slice(0, 16);
  const novaStat = () => ({ presence: 0, emit: 0, zahozeno: 0, bajty: 0, nejvetsi: 0 });
  // doručení do stránky: v pořadí, s prodlevou; zpozdenim se pořadí nemění
  const doStranky = (k, o, hned) => {
    if (!k.page) return;
    const t = Math.max(k.posl || 0, Date.now() + (hned ? 0 : N.zpozdeni + Math.random() * N.kolisani));
    k.posl = t;
    k.fronta.push([t, o]);
    if (!k.cas) k.cas = setTimeout(() => vyloz(k), Math.max(0, t - Date.now()));
  };
  const vyloz = async k => {
    const t = Date.now(),
      L = [];
    while (k.fronta.length && k.fronta[0][0] <= t + 2) L.push(k.fronta.shift()[1]);
    if (L.length) await PRENOS(k.page, L => window.__mistnostDo?.(L), L);
    k.cas = k.fronta.length ? setTimeout(() => vyloz(k), Math.max(1, k.fronta[0][0] - Date.now())) : null;
  };
  const jsem = (k, kdo) => ({
    peer: k.peer,
    by: k.V.by ?? null,
    isMe: k === kdo || (k.V.by != null && k.V.by === kdo.V.by),
    sameTab: k === kdo,
    kind: k.V.kind || 'viewer',
    guest: !!k.V.guest,
  });
  // surový JSON se vkládá jako text, aby prošly i hodnoty, které JSON.stringify neumí
  const obal = (k, kdo, klic, s, dal = '') => JSON.stringify(jsem(k, kdo)).slice(0, -1) + dal + `,"${klic}":${s}}`;
  const ostatni = (m, f) => {
    for (const q of P.values()) if (q.on && q.mist.has(m)) f(q);
  };
  const oznam = (k, m, jen) =>
    ostatni(m, q => {
      if ((jen && q !== jen) || !q.page) return;
      if (!jen && q !== k && N.ztrata && Math.random() < N.ztrata) return;
      doStranky(q, { d: 'p', m, s: obal(k, q, 'presence', k.mist.get(m)) }, q === k);
    });
  const vstup = (k, m, s) => {
    k.mist.set(m, s);
    ostatni(m, q => {
      doStranky(q, { d: 'p', m, s: obal(k, q, 'presence', s) }, q === k);
      if (q !== k) doStranky(k, { d: 'p', m, s: obal(q, k, 'presence', q.mist.get(m)) });
    });
  };
  const odchod = (k, m) => {
    if (!k.mist.has(m)) return;
    ostatni(m, q => q !== k && doStranky(q, { d: 'l', m, peer: k.peer }));
    k.mist.delete(m);
  };
  const emit = (k, m, t, s) => {
    zaznam.push({ t: Date.now(), peer: k.peer, tema: t, data: s });
    if (zaznam.length > 5000) zaznam.shift();
    ostatni(m, q => {
      if (q !== k && N.ztrata && Math.random() < N.ztrata) return;
      doStranky(q, { d: 'e', m, s: obal(k, q, 'data', s, `,"topic":${JSON.stringify(t)}`) });
    });
  };
  const najdi = page => [...P.values()].filter(k => k.page === page).pop();
  const H = {
    zaznam,
    nastav: o => Object.assign(N, o),
    stat: page => najdi(page)?.stat,
    nuluj: () => P.forEach(k => (k.stat = novaStat())),
    peer: page => najdi(page)?.peer,
    async pripoj(page, V = {}) {
      let k = null;
      const pryc = () => {
        if (!k) return;
        for (const m of [...k.mist.keys()]) odchod(k, m);
        k.on = false;
        clearTimeout(k.cas);
        P.delete(k.peer);
        k = null;
      };
      await page.exposeBinding('__mistnostVen', (_, z) => {
        const o = JSON.parse(z);
        if (o.d == 'a') {
          // každé načtení stránky je nový peer
          pryc();
          k = { peer: V.peer || id(), page, V, mist: new Map(), on: true, fronta: [], stat: novaStat() };
          P.set(k.peer, k);
          setTimeout(() => k && doStranky(k, { d: 's', on: true }, 1), N.zpozdeni);
          return;
        }
        if (!k || !k.on) return;
        const s = o.d == 'e' ? o.s : JSON.stringify(o.p ?? {}),
          b = Buffer.byteLength(s);
        if (o.d == 'z') return void k.stat.zahozeno++;
        if (o.d == 'j') vstup(k, o.m, s);
        else if (o.d == 'l') odchod(k, o.m);
        else if (o.d == 'p' && k.mist.has(o.m)) {
          k.stat.presence++;
          k.mist.set(o.m, s);
          oznam(k, o.m);
        } else if (o.d == 'e' && k.mist.has(o.m)) {
          k.stat.emit++;
          emit(k, o.m, o.t, s);
        }
        k.stat.bajty += b;
        k.stat.nejvetsi = Math.max(k.stat.nejvetsi, b);
      });
      await page.addInitScript(`(${vStrance})(${JSON.stringify(V)})`);
      // do společné hry se bez přezdívky nedá, hráč z testu ji má uloženou z dřívějška
      await page.addInitScript(() => {
        try {
          if (!localStorage.getItem('repov-avatar')) localStorage.setItem('repov-avatar', JSON.stringify({ v: 1, d: { n: 'Soused' } }));
        } catch (e) {}
      });
      page.on('close', pryc);
      page.on('framenavigated', f => f === page.mainFrame() && pryc());
      return page;
    },
    umely(p = {}, V = {}) {
      const text = o => (typeof o == 'string' ? o : JSON.stringify(o)),
        k = { peer: V.peer || id(), V, mist: new Map(), on: true, fronta: [], stat: novaStat() };
      let stav = typeof p == 'string' ? null : { ...p };
      P.set(k.peer, k);
      vstup(k, V.mistnost || '', text(p));
      return {
        peer: k.peer,
        presence(q) {
          stav = typeof q == 'string' ? null : { ...stav, ...q };
          for (const j in stav) if (stav[j] === null) delete stav[j];
          k.mist.set(V.mistnost || '', typeof q == 'string' ? q : text(stav));
          oznam(k, V.mistnost || '');
        },
        emit: (t, d, surove) => emit(k, V.mistnost || '', t, surove ? d : JSON.stringify(d ?? null)),
        odejdi() {
          for (const m of [...k.mist.keys()]) odchod(k, m);
          P.delete(k.peer);
        },
      };
    },
    vypadek(page, ano) {
      const k = najdi(page);
      if (!k) return;
      if (ano && k.on) {
        k.zpet = [...k.mist.keys()];
        for (const m of k.zpet) odchod(k, m);
        k.on = false;
        k.fronta.length = 0;
        doStranky(k, { d: 's', on: false }, 1);
      } else if (!ano && !k.on) {
        k.on = true;
        // stránka si po návratu ohlásí stav sama; kdo mezitím odešel, tomu zmizí
        PRENOS(k.page, () => {}).then(() => doStranky(k, { d: 's', on: true }, 1));
        for (const m of k.zpet || []) for (const id of k.znal || []) if (!P.has(id)) doStranky(k, { d: 'l', m, peer: id }, 1);
      }
      if (ano) k.znal = [...P.keys()].filter(q => q !== k.peer);
    },
    ukonci(page, kod = 'revoked') {
      const k = najdi(page);
      if (!k) return;
      for (const m of [...k.mist.keys()]) odchod(k, m);
      doStranky(k, { d: 'k', k: kod }, 1);
      k.on = false;
    },
    // celá hra N krát v jednom prohlížeči, každá ve vlastním kontextu (vlastní localStorage)
    async hra(n = 2, { w = 720, h = 450, adresa = '/', hrat = true, cekej = 500, kontext = {}, args = [], kvalita = 0, pred, kresli = 1 } = {}, V = []) {
      const path = require('path'),
        fs = require('fs'),
        { chromium } = require('playwright'),
        W = (process.env.WEB || path.join(__dirname, '../web')) + '/',
        VEN = path.join(__dirname, 'vendor') + '/',
        TYP = { html: 'text/html', js: 'text/javascript', json: 'application/json', webp: 'image/webp', svg: 'image/svg+xml' };
      const sv = require('http').createServer((q, r) => {
        const u = q.url.split('?')[0],
          f = W + (u == '/' ? 'index.html' : u.slice(1));
        if (!fs.existsSync(f)) return ((r.statusCode = 404), r.end());
        r.setHeader('content-type', TYP[f.split('.').pop()] || 'application/octet-stream');
        r.end(fs.readFileSync(f));
      });
      await new Promise(o => sv.listen(0, o));
      const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', ...args] }),
        stranky = [];
      for (let i = 0; i < n; i++) {
        const c = await b.newContext({ viewport: { width: w, height: h }, ...kontext }),
          p = await c.newPage();
        p.on('console', m => m.type() == 'error' && console.log('ERR', i, m.text()));
        p.on('pageerror', e => console.log('PE', i, (e.stack || e.message).slice(0, 500)));
        await p.route('https://cdn.jsdelivr.net/**', r =>
          r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(VEN + r.request().url().split('0.147.0/')[1]) }),
        );
        await p.route('https://fonts.g**', r => r.abort());
        await H.pripoj(p, V[i] || {});
        await pred?.(p, i, c);
        await p.goto('http://localhost:' + sv.address().port + adresa);
        await p.waitForFunction(() => window.sim, null, { timeout: 90000 });
        await p.evaluate(
          ([q, hrat, kresli]) => {
            sim.adapt = false;
            // kresli: 5 vykreslí jen každý pátý snímek, hra pak v softwarovém WebGL běží plynule; 0 jen když test nastaví window.KRESLI
            const R = sim.ren.render;
            let n = 0;
            if (kresli != 1)
              sim.ren.render = (...a) => {
                if (window.KRESLI || (kresli && ++n % kresli == 0)) R.apply(sim.ren, a);
              };
            sim.kvNastav(q);
            if (hrat && !sim.hra) sim.hraStart();
            if (hrat) document.getElementById('pan').hidden = true;
          },
          [kvalita, hrat, kresli],
        );
        stranky.push(p);
      }
      await stranky[0]?.waitForTimeout(cekej);
      return {
        b,
        stranky,
        adresa: 'http://localhost:' + sv.address().port,
        konec: async () => {
          await b.close();
          sv.close();
        },
      };
    },
  };
  return H;
};
// node tests/_mistnost.cjs  krátká zkouška náhrady samé, bez hry
if (require.main === module)
  (async () => {
    const m = module.exports({ zpozdeni: 40 }),
      { chromium } = require('playwright'),
      b = await chromium.launch(),
      A = [];
    for (let i = 0; i < 2; i++) {
      const p = await b.newPage();
      await m.pripoj(p, { smi: ['zprava'] });
      await p.goto('data:text/html,<p>x');
      await p.evaluate(async i => {
        const r = (window.r = await claude.use('room'));
        window.L = [];
        r.onPeers(c => (window.P = c));
        r.on('zprava', q => L.push(q));
        await r.presence({ i });
      }, i);
      A.push(p);
    }
    const [p, q] = A;
    await p.waitForTimeout(300);
    console.log('vidi se', await p.evaluate(() => r.connected() && r.peers().length == 2 && r.peers().some(q => q.presence.i === 1) && Object.isFrozen(r.peers()[0].presence)));
    await p.evaluate(() => r.emit('zprava', { a: 1 }));
    await p.waitForTimeout(200);
    console.log('zprava', await q.evaluate(() => L.length == 1 && !L[0].sameTab && L[0].data.a === 1), await p.evaluate(() => L.length == 1 && L[0].sameTab));
    console.log('odmitnuti', await p.evaluate(async () => [await r.emit('jina', 1).catch(e => e.code), await r.presence({ x: 'á'.repeat(2100) }).catch(e => e.code)].join()));
    await p.evaluate(() => { for (let i = 0; i < 200; i++) r.emit('zprava', i); });
    await p.waitForTimeout(300);
    console.log('cetnost', await q.evaluate(() => L.length > 60 && L.length < 100), JSON.stringify(m.stat(p)));
    m.vypadek(p, true);
    await p.waitForTimeout(150);
    const v = await p.evaluate(() => !r.connected()), v2 = await q.evaluate(() => r.peers().length == 1);
    m.vypadek(p, false);
    await p.waitForTimeout(400);
    console.log('vypadek', v, v2, 'zpet', await q.evaluate(() => r.peers().length == 2 && r.peers().some(p => p.presence.i === 0)));
    const z = m.umely('{"x":1e999}');
    await p.waitForTimeout(150);
    console.log('nekonecno', await p.evaluate(() => r.peers().some(p => p.presence.x === Infinity)));
    z.odejdi();
    console.log('parta', await p.evaluate(async () => { window.g = await r.join('abc'); await g.presence({ g: 1 }); return g.name; }), await q.evaluate(async () => { const g = await r.join('abc'); await new Promise(o => setTimeout(o, 300)); return g.peers().length == 2 && r.peers().length == 2 }));
    m.ukonci(p, 'revoked');
    await p.waitForTimeout(100);
    console.log('konec', await p.evaluate(() => r.presence({}).catch(e => e.code)));
    await b.close();
  })();
