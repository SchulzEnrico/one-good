/** Eigenheiten des iPhones: App vom Home-Bildschirm und Scrollen hinter Fenstern. */

/** Als App rechnet das iPhone den Bildschirm um die Höhe der Statusleiste zu klein: Unten bleibt ein Streifen frei und schneidet Knöpfe ab.
 *  `--fehlt` ist diese Höhe, sonst 0. Fenster und untere Leiste wachsen darum, ihr Inhalt endet trotzdem darüber. */
export function messeBildschirm(): void {
  if ((navigator as { standalone?: boolean }).standalone === true) document.documentElement.classList.add('als-app');
  const mach = () => {
    // Seit 0.7.0 beginnt die Seite unter der Statusleiste (NF-17). Dann fehlt nichts, nur ältere Installationen haben oben noch einen Rand
    const dach = document.getElementById('dach'), alt = !!dach && parseFloat(getComputedStyle(dach).scrollMarginTop) > 0;
    const app = alt && (navigator as { standalone?: boolean }).standalone === true && matchMedia('(orientation: portrait)').matches;
    const f = app ? screen.height - innerHeight : 0;
    document.documentElement.style.setProperty('--fehlt', `${f > 0 && f <= 80 ? f : 0}px`);
  };
  mach(); addEventListener('resize', mach);
}

let offen = 0, stelle = 0;
/** Solange ein Fenster offen ist, steht die App dahinter fest. Danach ist sie an derselben Stelle. */
export function haltFest(): () => void {
  const h = document.documentElement, b = document.body;
  if (!offen++) { stelle = scrollY; b.style.top = `${-stelle}px`; h.classList.add('hat-fenster'); }
  return () => { if (!--offen) { h.classList.remove('hat-fenster'); b.style.top = ''; scrollTo(0, stelle); } };
}
