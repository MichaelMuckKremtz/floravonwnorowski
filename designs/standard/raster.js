/*
  Quadratisches Werkraster (Design „standard“), benutzt von Startseite und Galerie.
  Beim Überfahren mit der Maus wächst die Kachel auf das echte Bildformat, damit nichts beschnitten ist.
  Das Aussehen steht in stil.css (.raster, .kachel, .karte …).
*/
import { geraet, raumVorladen } from '../../inhalt/daten.js';

/**
 * Füllt `ziel` mit Kacheln für `werke`.
 * beiKlick(werk, index) wird beim Antippen/Klicken aufgerufen.
 * zeichenAR: Text des kleinen Zeichens für Werke mit AR (oder leer).
 */
export function raster(ziel, werke, { beiKlick, zeichenAR = '' } = {}) {
  ziel.classList.add('raster');
  ziel.replaceChildren(...werke.map((w, i) => {
    const k = document.createElement('div'); k.className = 'kachel'; k.dataset.i = i;
    const karte = document.createElement('div'); karte.className = 'karte';
    const img = Object.assign(document.createElement('img'), { src: w.bildUrl, alt: w.anzeigeTitel, loading: 'lazy' });
    const unter = document.createElement('div'); unter.className = 'unter';
    unter.append(Object.assign(document.createElement('b'), { textContent: w.anzeigeTitel }), w.jahr ? ' · ' + w.jahr : '');
    karte.append(img, unter); k.append(karte);
    if (w.ar && zeichenAR) k.append(Object.assign(document.createElement('span'), { className: 'zeichen', textContent: zeichenAR }));
    return k;
  }));

  if (!ziel.dataset.verdrahtet) {          // Ereignisse nur einmal anhängen, auch wenn neu gefüllt wird
    ziel.dataset.verdrahtet = '1';
    if (geraet.maus) {
      ziel.addEventListener('mouseover', e => { const k = e.target.closest('.kachel'); if (k && !k.classList.contains('offen')) { oeffnen(k, ziel._werke); const w = ziel._werke[+k.dataset.i]; if (w?.ar) raumVorladen(w); } });
      ziel.addEventListener('mouseout', e => { const k = e.target.closest('.kachel'); if (k && !k.contains(e.relatedTarget)) schliessen(k); });
    }
    ziel.addEventListener('pointerdown', e => { const w = ziel._werke[+e.target.closest('.kachel')?.dataset.i]; if (w?.ar) raumVorladen(w); });
    ziel.addEventListener('click', e => { const k = e.target.closest('.kachel'); if (k) ziel._klick?.(ziel._werke[+k.dataset.i], +k.dataset.i); });
  }
  ziel._werke = werke; ziel._klick = beiKlick;
}

function oeffnen(k, werke) {
  const w = werke[+k.dataset.i], karte = k.querySelector('.karte');
  const T = k.offsetWidth, ar = w.format;
  // etwa 1,7-fache Kachelfläche, längste Seite höchstens 2,6 Kacheln
  let b = T * 1.3 * Math.sqrt(ar), h = T * 1.3 / Math.sqrt(ar);
  const f = Math.min(1, 2.6 * T / Math.max(b, h)); b *= f; h *= f;
  // im Fenster halten
  const r = k.getBoundingClientRect(), cx = r.left + T / 2, cy = r.top + T / 2, pad = 12;
  let dx = 0, dy = 0;
  if (cx - b / 2 < pad) dx = pad - (cx - b / 2);
  if (cx + b / 2 > innerWidth - pad) dx = innerWidth - pad - (cx + b / 2);
  if (cy - h / 2 < pad) dy = pad - (cy - h / 2);
  if (cy + h / 2 > innerHeight - pad) dy = innerHeight - pad - (cy + h / 2);
  Object.assign(karte.style, { width: b + 'px', height: h + 'px', marginLeft: dx + 'px', marginTop: dy + 'px' });
  k.classList.add('offen', 'oben');
}

function schliessen(k) {
  const karte = k.querySelector('.karte');
  Object.assign(karte.style, { width: '', height: '', marginLeft: '', marginTop: '' });
  k.classList.remove('offen');
  karte.addEventListener('transitionend', function fertig(e) {
    if (e.propertyName !== 'width') return;
    if (!k.classList.contains('offen')) k.classList.remove('oben');
    karte.removeEventListener('transitionend', fertig);
  });
}
