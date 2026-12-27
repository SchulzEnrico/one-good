/**
 * F-72: Ein Karten-Link bleibt in der Adresse, solange die Karte offen ist. So kommt sie mit, wenn man aus dem
 * Fenster des Code-Scanners zu Safari wechselt. Danach verschwindet der Inhalt aus der Adresse.
 */
let gelesen = '';
export const ausAdresse = (): string => { const h = location.hash; if (!/^#og\d/.test(h) || h === gelesen) return ''; gelesen = h; return h; };
export const leereAdresse = (): void => { gelesen = ''; if (/^#og\d/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search); };
/** F-71: Android öffnet beim langen Druck auf das Symbol „…/one-good/?scannen“. */
export const willScannen = (): boolean => {
  const u = new URL(location.href);
  if (!u.searchParams.has('scannen')) return false;
  u.searchParams.delete('scannen'); history.replaceState(null, '', u.pathname + u.search + u.hash);
  return true;
};
