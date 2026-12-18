// Einheitlicher Rückweg zur Startseite (Stil: .zurueck-start in stil.css)
import { seite } from '../../inhalt/daten.js';
export function rueckweg(texte, anker = '') {
  const a = document.createElement('a');
  a.className = 'zurueck-start'; a.href = seite('start') + (anker ? '#' + anker : '');
  const b = document.createElement('b'); b.textContent = texte.kuenstler.name;
  const s = document.createElement('span'); s.textContent = '← ' + texte.navigation.zurueck;
  a.append(b, s);
  // Kam man von dieser Website, führt der Knopf zurück an genau die Stelle, von der man kam
  a.addEventListener('click', e => {
    let von = null; try { von = document.referrer && new URL(document.referrer); } catch {}
    if (von && von.origin === location.origin && history.length > 1) { e.preventDefault(); history.back(); }
  });
  return a;
}

/** Seite merkt sich ihre Scrollposition; kommt man per Zurück wieder, steht sie an derselben Stelle.
    Aufrufen, nachdem der Inhalt aufgebaut ist. */
export function merkeStelle(name) {
  const key = 'stelle-' + name;
  history.scrollRestoration = 'manual';
  addEventListener('pagehide', () => sessionStorage.setItem(key, String(scrollY)));
  const art = performance.getEntriesByType('navigation')[0]?.type, y = +sessionStorage.getItem(key);
  if ((art === 'back_forward' || art === 'reload') && y > 0) requestAnimationFrame(() => scrollTo({ top: y, behavior: 'instant' }));
}
