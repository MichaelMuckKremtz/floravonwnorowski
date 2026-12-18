// Großansicht eines Werks mit „Im Raum ansehen“ und AR-Knopf. Stil in stil.css (#gross).
import { arKnopf, raumVorladen } from '../../inhalt/daten.js';

export function grossansicht(werke, texte) {
  const box = document.createElement('div');
  box.id = 'gross'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
  box.innerHTML = `<div class="buehne"><img alt=""></div>
    <div class="info"><span class="t"></span><span class="m"></span><span class="knoepfe"></span></div>
    <button class="zu" aria-label="×">×</button><button class="zurueck" aria-label="‹">‹</button><button class="vor" aria-label="›">›</button>`;
  document.body.append(box);
  let aktuell = -1;
  function oeffnen(i) {
    aktuell = (i + werke.length) % werke.length; const w = werke[aktuell];
    const bild = box.querySelector('.buehne img'); bild.src = w.grossUrl; bild.alt = w.anzeigeTitel;
    box.querySelector('.t').textContent = w.anzeigeTitel;
    box.querySelector('.m').textContent = w.angaben;
    const kn = box.querySelector('.knoepfe'); kn.replaceChildren();
    if (w.ar) {
      raumVorladen(w);
      kn.append(Object.assign(document.createElement('a'), { className: 'raum', href: w.ar.raum, textContent: texte.werk.raum_knopf }));
      const ar = arKnopf(w, texte); if (ar) kn.append(ar);
    }
    box.classList.add('an'); document.documentElement.style.overflow = 'hidden';
  }
  const zu = () => { box.classList.remove('an'); aktuell = -1; document.documentElement.style.overflow = ''; };
  box.querySelector('.zu').onclick = zu;
  box.querySelector('.zurueck').onclick = () => oeffnen(aktuell - 1);
  box.querySelector('.vor').onclick = () => oeffnen(aktuell + 1);
  box.querySelector('.buehne').addEventListener('click', e => { if (e.target.tagName !== 'IMG') zu(); });
  addEventListener('keydown', e => {
    if (aktuell < 0) return;
    if (e.key === 'Escape') zu();
    if (e.key === 'ArrowLeft') oeffnen(aktuell - 1);
    if (e.key === 'ArrowRight') oeffnen(aktuell + 1);
  });
  return { oeffnen, oeffneNr: nr => { const i = werke.findIndex(w => w.nr === nr); if (i >= 0) oeffnen(i); } };
}
