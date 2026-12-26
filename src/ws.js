// ---------- přenos mezi hráči přes vlastní server (server/worker.js) ----------
// Vrací objekt se stejnými voláními, jako má místnost na claude.ai, nebo null. Kód party je v adrese: #parta=kód.
// Ven jdou stavy jako {p:{pole}}, zprávy {e:[téma,data]} a hlas binárně: [délka hlavičky][hlavička JSON][zvuk].
const wsDuvod = { 4001: 'Parta je plná', 4003: 'Kód party neplatí' };
let wsKonec = ''; // proč to nejde
const wsZde = () => /^https?:$/.test(location.protocol) && !/(^|\.)(claude\.ai|claudeusercontent\.com)$/.test(location.hostname);
// zpátky do hry pro jednoho: kód se zapomene, postup zůstane
function wsZapomen() {
  sklad.pis('parta', {});
  history.replaceState(null, '', location.pathname);
}
function wsPryc() {
  const s = document.createElement('button');
  s.textContent = 'Odejít a hrát dál pro sebe';
  s.onclick = () => {
    wsZapomen();
    location.reload();
  };
  return s;
}
function wsPanel() {
  const P = $('parta'),
    je = !!wsKod(),
    druh = sitBezJmena() ? 'jmeno' : !wsZde() ? '' : je ? 'je' : 'ne';
  P.hidden = !druh;
  if (P.dataset.d === druh) return;
  P.dataset.d = druh;
  P.replaceChildren();
  const b = document.createElement('button');
  if (druh == 'jmeno') {
    b.textContent = 'Nastavit přezdívku a postavu';
    b.onclick = () => avatarOtevri(true);
    P.append(b);
    if (je) P.append(wsPryc());
  } else if (je) {
    b.textContent = 'Zkopírovat pozvánku';
    b.onclick = async () => {
      const u = location.origin + location.pathname + '#parta=' + wsKod();
      try {
        await navigator.clipboard.writeText(u);
        b.textContent = 'Zkopírováno';
      } catch {
        b.textContent = u;
      }
    };
    P.append(b, wsPryc());
  } else if (druh) {
    const i = document.createElement('input'),
      f = document.createElement('form'),
      dej = () => {
        const k = i.value.trim().toLowerCase();
        if (!/^[a-z0-9-]{8,40}$/.test(k)) return i.focus();
        location.hash = 'parta=' + k;
        location.reload();
      };
    i.placeholder = 'Kód party';
    i.setAttribute('aria-label', 'Kód party');
    i.maxLength = 40;
    i.autocapitalize = 'none';
    b.textContent = 'Připojit';
    f.style.cssText = 'display:contents';
    f.onsubmit = e => {
      e.preventDefault();
      dej();
    };
    f.append(i, b);
    P.append(f);
  }
}
function wsKod() {
  const m = /(?:^|[#&])parta=([a-z0-9-]{8,40})(?:&|$)/.exec(location.hash);
  if (m) sklad.pis('parta', { k: m[1] });
  const k = m?.[1] || sklad.cti('parta', {})?.k;
  return /^[a-z0-9-]{8,40}$/.test(k) ? k : '';
}
function mistnostWS() {
  const kod = wsKod();
  if (!kod || !wsZde()) return null;
  const H = new Map(),
    temata = new Map(),
    naHrace = new Set(),
    naSpojeni = new Set(),
    enc = new TextEncoder(),
    dec = new TextDecoder(),
    moje = {},
    // tajná značka karty: server podle ní po výpadku zavře staré spojení, ostatním se neposílá
    znacka = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => (b % 36).toString(36)).join('');
  let w,
    ja = '',
    je = false,
    pokus = 0,
    slysel = 0,
    ceka = null;
  const peer = (id, presence, sam) =>
      Object.freeze({
        peer: id,
        by: null,
        isMe: sam,
        sameTab: sam,
        kind: 'viewer',
        guest: false,
        presence: Object.freeze(presence),
        updatedAt: Date.now(),
      }),
    objekt = q => q && typeof q == 'object' && !Array.isArray(q),
    zmena = (joined, updated, left) => {
      const z = { peers: [...H.values()], joined, updated, left };
      for (const f of naHrace) f(z);
    },
    spojeni = q => {
      if (je === q) return;
      je = q;
      for (const f of naSpojeni) f(q);
    },
    zprava_ = (id, topic, data) => {
      const h = H.get(id);
      if (h) for (const f of temata.get(topic) || []) f({ ...h, topic, data });
    };
  function prijmi(z) {
    if (typeof z != 'string') {
      const b = new Uint8Array(z),
        n = b[8];
      if (b.length < 10 + n) return;
      const d = JSON.parse(dec.decode(b.subarray(9, 9 + n)));
      if (objekt(d)) zprava_(dec.decode(b.subarray(0, 8)), 'hlas', { ...d, b: b.slice(9 + n) });
      return;
    }
    if (z == 'q') return;
    const d = JSON.parse(z);
    if (d.ja) {
      const pryc = [...H.values()];
      H.clear();
      ja = d.ja;
      H.set(ja, peer(ja, { ...moje }, true));
      for (const [id, s] of d.h) H.set(id, peer(id, objekt(s) ? s : {}, false));
      pokus = 0;
      wsKonec = '';
      ceka = null;
      // po výpadku znovu celý můj stav
      if (Object.keys(moje).length) w.send(JSON.stringify({ p: moje }));
      spojeni(true);
      zmena([...H.values()], [], pryc);
    } else if (d.p && objekt(d.p[1])) {
      const [id, s] = d.p,
        h = H.get(id),
        n = { ...h?.presence };
      for (const k in s) s[k] === null ? delete n[k] : (n[k] = s[k]);
      const q = peer(id, n, false);
      H.set(id, q);
      h ? zmena([], [q], []) : zmena([q], [], []);
    } else if (d.o) {
      const h = H.get(d.o);
      if (H.delete(d.o)) zmena([], [], [h]);
    } else if (d.e) zprava_(...d.e);
  }
  function odesli() {
    if (!je || !ceka) return;
    // na pomalé lince se počká, mezitím se pole slévají na poslední hodnotu
    if (w.bufferedAmount > 12000) return void setTimeout(odesli, 100);
    w.send(JSON.stringify({ p: ceka }));
    ceka = null;
  }
  function spoj() {
    slysel = Date.now();
    const s = (w = new WebSocket(location.origin.replace(/^http/, 'ws') + '/ws', ['repov', kod, znacka]));
    s.binaryType = 'arraybuffer';
    s.onmessage = e => {
      if (s !== w) return;
      slysel = Date.now();
      try {
        prijmi(e.data);
      } catch (x) {
        console.warn('ws', x);
      }
    };
    s.onclose = e => {
      if (s !== w) return;
      spojeni(false);
      wsKonec = wsDuvod[e.code] || (pokus > 2 ? 'server se neozývá, zkouším to dál' : '');
      // špatný kód nemá smysl zkoušet znovu
      if (e.code == 4003) {
        wsZapomen();
        return hraciStav();
      }
      hraciStav();
      setTimeout(spoj, (e.code == 4001 ? 15000 : Math.min(15000, 800 * 2 ** pokus++)) * (0.8 + Math.random() * 0.4));
    };
  }
  spoj();
  setInterval(() => {
    if (w.readyState == 1) {
      // mrtvá linka se někdy sama nezavře
      if (Date.now() - slysel > 50000) return w.close();
      w.send('p');
    }
  }, 20000);
  const na = (S, f) => (S.add(f), () => S.delete(f));
  return {
    // stav se posílá sloučený, nejdřív na konci právě běžící úlohy
    async presence(z) {
      for (const k in z) z[k] == null ? delete moje[k] : (moje[k] = z[k]);
      if (ja) H.set(ja, peer(ja, { ...moje }, true));
      if (!je) return;
      if (!ceka) {
        ceka = {};
        queueMicrotask(odesli);
      }
      for (const k in z) ceka[k] = z[k] ?? null;
    },
    async emit(t, data) {
      // na pomalé lince se zvuk radši zahodí, než aby se opožďoval
      if (!je || w.bufferedAmount > 12000) return;
      if (t == 'hlas' && data?.b instanceof Uint8Array) {
        const { b, ...h } = data,
          H_ = enc.encode(JSON.stringify(h));
        if (H_.length > 255) throw new Error('hlavička hlasu');
        const o = new Uint8Array(1 + H_.length + b.length);
        o[0] = H_.length;
        o.set(H_, 1);
        o.set(b, 1 + H_.length);
        w.send(o);
      } else w.send(JSON.stringify({ e: [t, data] }));
    },
    on(t, f) {
      if (!temata.has(t)) temata.set(t, new Set());
      return na(temata.get(t), f);
    },
    onPeers(f) {
      queueMicrotask(
        () => H.size && naHrace.has(f) && f({ peers: [...H.values()], joined: [...H.values()], updated: [], left: [] }),
      );
      return na(naHrace, f);
    },
    onConnection(f) {
      queueMicrotask(() => naSpojeni.has(f) && f(je));
      return na(naSpojeni, f);
    },
    connected: () => je,
    peers: () => [...H.values()],
    bin: true,
  };
}
