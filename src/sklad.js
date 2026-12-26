// ---------- ukládání postupu a nastavení do localStorage ----------
// sklad.cti('klic', vychozi) vrátí uložený objekt nebo výchozí, sklad.pis('klic', objekt) ho uloží.
// Objekty mají obal {v: verze, d: data}. Když úložiště nejde (soukromé okno, plno), drží se hodnoty v paměti.
const SKLAD_V = 1;
const sklad = {
  pam: {},
  syrove(k, v) {
    if (v === undefined) {
      if (k in this.pam) return this.pam[k];
      try {
        v = localStorage.getItem('repov-' + k);
      } catch (e) {
        v = null;
      }
      return (this.pam[k] = v);
    }
    v = String(v);
    if (this.pam[k] === v) return true;
    this.pam[k] = v;
    try {
      localStorage.setItem('repov-' + k, v);
      return true;
    } catch (e) {
      return false;
    }
  },
  // prevod(data, stará verze) může starší zápis převést; bez něj se zápis jiné verze zahodí
  cti(k, vychozi = null, prevod) {
    try {
      const o = JSON.parse(this.syrove(k));
      if (!o || typeof o != 'object' || !('d' in o)) return vychozi;
      if (o.v === SKLAD_V) return o.d ?? vychozi;
      return prevod ? (prevod(o.d, o.v) ?? vychozi) : vychozi;
    } catch (e) {
      return vychozi;
    }
  },
  pis(k, d) {
    try {
      return this.syrove(k, JSON.stringify({ v: SKLAD_V, d }));
    } catch (e) {
      return false;
    }
  },
  // nový začátek: smaže všechno od hry kromě nastavení
  smaz(nech = ['kvalita', 'zvuk', 'motor', 'vibrace', 'casovac', 'pocitadlo', 'avatar', 'parta']) {
    for (const k in this.pam) if (!nech.includes(k)) delete this.pam[k];
    try {
      for (const k of Object.keys(localStorage))
        if (k.startsWith('repov-') && !nech.includes(k.slice(6))) localStorage.removeItem(k);
    } catch (e) {}
  },
};
