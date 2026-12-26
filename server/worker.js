// Společná hra na Cloudflare: soubory z ../web a jedna místnost (Durable Object) na každý kód party.
// Místnost jen přeposílá, nic neukládá na disk ani nezapisuje, co hráči říkají. Součty hraní po dnech vede pocitadlo.js. Kódy jsou v tajné hodnotě PARTY.
import { DurableObject } from 'cloudflare:workers';
import { hraje, prehled } from './pocitadlo.js';
export { Pocitadlo } from './pocitadlo.js';

const MAX = 10, // hráčů v partě
  ZPRAVA = 4096,
  STAV = 1500, // znaků sloučeného stavu jednoho hráče
  KROK = 25, // zpráv za sekundu od jednoho, krátce až dvojnásobek
  KOD = /^[a-z0-9-]{8,40}$/,
  KLIC = /^[a-z][a-z0-9_.-]{0,47}$/;

export default {
  async fetch(q, env) {
    const u = new URL(q.url);
    if (u.pathname == '/hraje') return hraje(q, env, u);
    if (/^\/prehled(\.csv)?$/.test(u.pathname)) return prehled(q, env, u);
    if (u.pathname != '/ws') return env.ASSETS.fetch(q);
    if (q.headers.get('Upgrade') != 'websocket') return new Response('Jen pro hru', { status: 426 });
    // cizí stránka se připojit nesmí
    const o = q.headers.get('Origin');
    if (!o || new URL(o).host != u.host) return new Response('Odjinud ne', { status: 403 });
    const kod = casti(q)[1] || '',
      znam = (env.PARTY || '').split(/[\s,]+/).filter(k => KOD.test(k));
    if (!znam.includes(kod)) return zavri(4003, 'kod');
    return env.MISTNOST.get(env.MISTNOST.idFromName(kod)).fetch(q);
  },
};
// podprotokoly spojení: repov, kód party, tajná značka karty
const casti = q => (q.headers.get('Sec-WebSocket-Protocol') || '').split(',').map(k => k.trim());
// důvod odmítnutí prohlížeč ukáže jen u přijatého spojení
function zavri(kod, duvod) {
  const [a, b] = Object.values(new WebSocketPair());
  b.accept();
  b.close(kod, duvod);
  return new Response(null, { status: 101, webSocket: a, headers: { 'Sec-WebSocket-Protocol': 'repov' } });
}

export class Mistnost extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.kbelik = new WeakMap();
    // na „p“ odpoví Cloudflare samo, místnost u toho může spát
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('p', 'q'));
  }
  hraci() {
    return this.ctx.getWebSockets().filter(w => w.readyState == 1);
  }
  posli(z, krome) {
    for (const w of this.hraci())
      if (w != krome)
        try {
          w.send(z);
        } catch {}
  }
  // kdo se minutu neozval, uvolní místo a ostatním zmizí
  uklid() {
    const ted = (this.uklizeno = Date.now());
    for (const w of this.hraci()) {
      const t = this.ctx.getWebSocketAutoResponseTimestamp(w);
      if (ted - Math.max(t ? t.getTime() : 0, w.deserializeAttachment().od) > 60000) this.konec(w, 4008, 'ticho');
    }
  }
  async fetch(q) {
    this.uklid();
    // stejná karta se vrací po výpadku: její staré spojení může být ještě otevřené, hráč by tu stál dvakrát a zabral dvě místa
    const z = casti(q)[2],
      zn = KOD.test(z) ? z : '';
    if (zn) for (const w of this.hraci()) if (w.deserializeAttachment().zn === zn) this.konec(w, 4009, 'znovu');
    const H = this.hraci();
    if (H.length >= MAX) return zavri(4001, 'plno');
    const id = [...crypto.getRandomValues(new Uint8Array(8))].map(b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join(''),
      [a, b] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(b);
    b.serializeAttachment({ id, zn, od: Date.now(), s: {} });
    b.send(JSON.stringify({ ja: id, h: H.map(w => w.deserializeAttachment()).map(q => [q.id, q.s]) }));
    this.posli(JSON.stringify({ p: [id, {}] }), b);
    return new Response(null, { status: 101, webSocket: a, headers: { 'Sec-WebSocket-Protocol': 'repov' } });
  }
  smi(w) {
    const t = Date.now(),
      k = this.kbelik.get(w) || { n: KROK * 2, t, zle: 0 };
    this.kbelik.set(w, k);
    k.n = Math.min(KROK * 2, k.n + ((t - k.t) * KROK) / 1000);
    k.t = t;
    if (k.n >= 1) return (k.n--, true);
    if (++k.zle > 500) this.konec(w, 4008, 'zahlceni');
    return false;
  }
  webSocketMessage(w, z) {
    if (!this.smi(w)) return;
    if (Date.now() - (this.uklizeno || 0) > 20000) this.uklid();
    const m = w.deserializeAttachment();
    if (typeof z != 'string') {
      // hlas: osm znaků odesílatele a pak přesně to, co přišlo
      if (z.byteLength > ZPRAVA) return;
      const o = new Uint8Array(8 + z.byteLength);
      for (let i = 0; i < 8; i++) o[i] = m.id.charCodeAt(i);
      o.set(new Uint8Array(z), 8);
      return this.posli(o, w);
    }
    if (z.length > ZPRAVA) return;
    let d;
    try {
      d = JSON.parse(z);
    } catch {
      return;
    }
    if (d?.p && typeof d.p == 'object' && !Array.isArray(d.p)) {
      const s = { ...m.s },
        zm = {};
      for (const k of Object.keys(d.p)) {
        if (!KLIC.test(k)) return;
        zm[k] = d.p[k];
        if (d.p[k] === null) delete s[k];
        else s[k] = d.p[k];
      }
      if (JSON.stringify(s).length > STAV) return;
      m.s = s;
      w.serializeAttachment(m);
      this.posli(JSON.stringify({ p: [m.id, zm] }), w);
    } else if (Array.isArray(d?.e) && typeof d.e[0] == 'string' && KLIC.test(d.e[0]))
      this.posli(JSON.stringify({ e: [m.id, d.e[0], d.e[1] ?? null] }), w);
  }
  konec(w, kod, duvod) {
    const { id } = w.deserializeAttachment();
    try {
      w.close(kod, duvod);
    } catch {}
    this.posli(JSON.stringify({ o: id }), w);
  }
  webSocketClose(w) {
    this.konec(w, 1000, '');
  }
  webSocketError(w) {
    this.konec(w, 1011, '');
  }
}
