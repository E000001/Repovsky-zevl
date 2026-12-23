// ---------- avatar: DOČASNÁ náhrada podle rozhraní, při sloučení ji přepíše skutečný modul ----------
const avatarMuj = () => ({ v: 1, n: 'Já' });
const avatarOver = o => ({ v: 1, n: typeof o?.n == 'string' ? o.n.slice(0, 16) : 'Zevl' });
