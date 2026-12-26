/** F-41, F-44: OneGood als App auf den Home-Bildschirm, hier und auf weiteren Handys. */
import { useEffect, useState } from 'react';
import { QrFolge, adresse } from './Zeigen';

type Frage = Event & { prompt: () => Promise<unknown> };
let frage: Frage | null = null;
const hoerer = new Set<() => void>();
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); frage = e as Frage; hoerer.forEach((f) => f()); });
addEventListener('appinstalled', () => { frage = null; hoerer.forEach((f) => f()); });
export const alsApp = () => matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
export const apfel = () => /iPhone|iPad/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const imRahmen = () => window.self !== window.top;
/** Auf dem iPhone haben Safari und die App vom Home-Bildschirm getrennte Speicher. */
export const erstInstallieren = () => apfel() && !alsApp() && !imRahmen();

export function AlsApp() {
  const [, neu] = useState(0);
  const [weiter, setWeiter] = useState(false);
  useEffect(() => { const f = () => neu((x) => x + 1); hoerer.add(f); return () => void hoerer.delete(f); }, []);
  return (
    <section><h3>OneGood als App</h3>
      {alsApp() ? <p className="hinweis">Läuft hier schon als App.</p>
        : frage ? <button type="button" className="knopf" onClick={() => { void frage?.prompt(); }}>Auf diesem Gerät installieren</button>
        : apfel() ? <ol className="schritte"><li>Diese Seite in Safari öffnen.</li><li>Unten auf „Teilen“ tippen (Quadrat mit Pfeil nach oben).</li><li>„Zum Home-Bildschirm“ wählen, dann „Hinzufügen“.</li><li>OneGood ab jetzt über das neue Symbol öffnen. Karten aus Safari wandern nicht von selbst mit.</li></ol>
        : <p className="hinweis">Im Menü des Browsers „App installieren“ oder „Zum Startbildschirm“ wählen. Danach startet OneGood wie eine App, auch ohne Internet.</p>}
      <button type="button" className="knopf knopf--luft" aria-expanded={weiter} onClick={() => setWeiter(!weiter)}>Auf ein weiteres Handy bringen</button>
      {weiter && <QrFolge text={adresse()} name="Adresse von OneGood" hinweis="Mit der Kamera-App des anderen Handys scannen, die Seite öffnen und dort als App hinzufügen." teilen="OneGood: Stempelkarten auf dem Handy. Hier öffnen und als App hinzufügen:" />}
    </section>
  );
}
