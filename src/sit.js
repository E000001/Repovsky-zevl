// ---------- síť: DOČASNÁ náhrada podle rozhraní, při sloučení ji přepíše skutečný modul ----------
const sit = { stav: 'ne', ja: null, hraci: new Map() },
  siTema = {},
  siStav = [];
let siR = null;
const sitNa = (t, f) => (siTema[t] ??= []).push(f),
  sitStavNa = f => siStav.push(f);
async function sitPosli(t, d) {
  if (!siR) return false;
  try {
    await siR.emit(t, d);
    return true;
  } catch {
    return false;
  }
}
async function sitStart() {
  siR = await window.claude?.use('room');
  if (!siR) return;
  const c = v => (Number.isFinite(v) ? v : 0);
  siR.onPeers(({ peers }) => {
    sit.hraci.clear();
    for (const p of peers)
      if (p.sameTab) sit.ja = p.peer;
      else
        sit.hraci.set(p.peer, {
          id: p.peer,
          x: c(p.presence.x),
          y: c(p.presence.y),
          z: c(p.presence.z),
          r: 0,
          avatar: avatarOver(p.presence.a),
        });
    sit.stav = 'je';
    siStav.forEach(f => f());
  });
  for (const t of ['hlas']) siR.on(t, m => m.sameTab || siTema[t]?.forEach(f => f(m.peer, m.data)));
  setInterval(() => hra && siR.presence({ x: hra.px, y: vyska(hra.px, hra.pz), z: hra.pz, a: avatarMuj() }).catch(() => {}), 100);
}
