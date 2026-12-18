/*
  Gemeinsame Datenschicht für alle Designs.

  Ein Design lädt nur dieses Modul und gestaltet dann frei:

    import { laden, arKnopf, seite } from '../../inhalt/daten.js';
    const { texte, werke, stile, werkNr } = await laden();

  Alle Pfade (Bilder, Modelle, andere Seiten) werden hier aus der Lage dieser Datei berechnet.
  Ein Design kann also in jedem Unterordner liegen und funktioniert auch auf GitHub Pages.
*/

const INHALT = new URL('./', import.meta.url);        // …/inhalt/
const WURZEL = new URL('../', INHALT);                // Projektordner
const url = (p, basis = INHALT) => new URL(p, basis).href;

export const geraet = {
  ios: /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1),
  android: /Android/.test(navigator.userAgent),
  maus: matchMedia('(hover: hover)').matches,
  server: location.protocol.startsWith('http'),
};

/** Text mit {platzhaltern} füllen: fuellen('Nr. {nr}', { nr: 1816 }) */
/** Adresse einer Bilddatei aus inhalt/, z. B. ein „bild.datei“ aus texte.json oder kapitel.json */
export const inhaltUrl = pfad => url(pfad);

export const fuellen = (s, werte) => String(s).replace(/\{(\w+)\}/g, (_, k) => werte[k] ?? '');
const zahl = v => String(Math.round(v * 10) / 10).replace('.', ',');

let cache;
/**
 * Lädt Texte und Werke.
 * werke: nur echte Werke (ohne Karteikarten, Katalogseiten usw.), in Werkverzeichnis-Reihenfolge.
 * Jedes Werk bekommt fertige Felder für die Anzeige:
 *   anzeigeTitel, kurzTitel, angaben (Jahr · Technik · Maße), hatTitel,
 *   bildUrl (900 px), grossUrl (1920 px), format (Breite/Höhe),
 *   ar: null oder { usdz, glb, raum } mit fertigen Adressen
 */
export async function laden() {
  if (cache) return cache;
  const [texte, daten] = await Promise.all([
    fetch(url('texte.json'), { cache: 'no-cache' }).then(r => r.json()),
    fetch(url('werke.json'), { cache: 'no-cache' }).then(r => r.json()),
  ]);
  const t = texte.werk;
  const alle = daten.werke.map(w => ({
    ...w,
    hatTitel: !!w.titel,
    anzeigeTitel: w.titel || fuellen(t.ohne_angaben, w),
    kurzTitel: w.titel || fuellen(t.ohne_titel_kurz, w),
    angaben: [w.jahr, w.technik, w.aussen_cm && fuellen(t.masse, { b: zahl(w.aussen_cm[0]), h: zahl(w.aussen_cm[1]) })].filter(Boolean).join(' · '),
    bildUrl: url(w.bild),
    grossUrl: url(w.gross),
    format: w.px[0] / w.px[1],
    ar: w.usdz ? {
      usdz: url('modelle/' + w.usdz, WURZEL) + '?v=' + w.version,
      glb: url('modelle/' + w.glb, WURZEL) + '?v=' + w.version,
      raum: url('wohnzimmer-viewer.html?werk=' + encodeURIComponent(w.modell) + '&nr=' + encodeURIComponent(w.nr), WURZEL),
    } : null,
  }));
  const werke = alle.filter(w => !w.kein_werk);
  const werkNr = Object.fromEntries(alle.map(w => [w.nr, w]));
  const stile = daten.stile.map(name => ({ name, werke: werke.filter(w => w.stil === name) }));
  cache = { texte, werke, alle, stile, werkNr };
  return cache;
}

/**
 * Adressen der Seiten innerhalb des aktuellen Designs (gleicher Ordner) und der gemeinsamen Werkzeuge.
 * ziel: 'start' | 'galerie' | 'galerie_ar' | 'stile' | 'raum'
 */
export function seite(ziel) {
  return {
    start: './',
    galerie: 'galerie.html',
    galerie_ar: 'galerie.html?filter=ar',
    stile: 'stile.html',
    vollbild: 'stile.html',
    kapitel: 'kapitel.html',
    raum: url('wohnzimmer-viewer.html', WURZEL),
  }[ziel] || './';
}

/**
 * AR-Knopf für ein Werk als fertiges DOM-Element (oder null, wenn das Werk keine Maße hat).
 * Achtung, iPhone: Safari öffnet AR Quick Look nur, wenn der Link GENAU EIN <img> enthält.
 * Die Beschriftung kommt deshalb im Design per CSS: a.ar-knopf.quicklook::after { content: attr(data-text) }
 * Rückgabe je nach Gerät:
 *   iPhone/iPad   <a class="ar-knopf quicklook" rel="ar" data-text="…"><img></a>
 *   Android       <a class="ar-knopf">…Text…</a> (Scene Viewer)
 *   sonst         <span class="ar-hinweis">…</span>
 */
export function arKnopf(werk, texte, icon) {
  if (!werk.ar) return null;
  const t = texte.werk;
  const hinweis = s => Object.assign(document.createElement('span'), { className: 'ar-hinweis', textContent: s });
  if (!geraet.server) return null;
  const bild = Object.assign(document.createElement('img'), { src: icon || AR_ICON, alt: t.ar_knopf });
  if (geraet.ios) {
    const a = document.createElement('a');
    if (!a.relList?.supports?.('ar')) return hinweis(t.ar_nur_safari);
    a.rel = 'ar'; a.className = 'ar-knopf quicklook'; a.dataset.text = t.ar_knopf;
    a.href = werk.ar.usdz + '#allowsContentScaling=0';
    a.append(bild);
    return a;
  }
  if (geraet.android) {
    const a = document.createElement('a'); a.className = 'ar-knopf';
    a.href = `intent://arvr.google.com/scene-viewer/1.0?file=${encodeURIComponent(werk.ar.glb)}&mode=ar_preferred&enable_vertical_placement=true&resizable=false&title=${encodeURIComponent(werk.kurzTitel)}#Intent;scheme=https;package=com.google.ar.core;action=android.intent.action.VIEW;S.browser_fallback_url=${encodeURIComponent(location.href)};end;`;
    a.append(bild, t.ar_knopf);
    return a;
  }
  return hinweis(t.ar_am_handy);
}

/**
 * Vertiefende Seite zu einem Kapitel (aus kapitel.json) mit fertig gesetzten Artikeln.
 * Rückgabe: { id, titel, einleitung, platzhalter, artikel: [{ id, titel, autor, quelle, platzhalter, html }] } oder null
 */
export async function ladeKapitel(id) {
  const alle = await fetch(url('kapitel.json'), { cache: 'no-cache' }).then(r => r.json());
  const k = alle[id]; if (!k || id.startsWith('_')) return null;
  const artikel = await Promise.all((k.artikel || []).map(async a => ({
    ...a,
    html: a.datei ? markdown(await fetch(url(a.datei), { cache: 'no-cache' }).then(r => r.ok ? r.text() : '')) : '',
  })));
  return { id, ...k, artikel };
}

/** Kleines, sicheres Markdown: ## Überschrift, - Liste, Absätze, **fett**, [Text](https://…),
    > Vorspann (größerer Einleitungsabsatz), Zeitleiste: Liste aus „- 1916 — Text“.
    Kein *kursiv*, damit Gendersternchen (Expert*innen) erhalten bleiben. */
export function markdown(md) {
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const zeile = s => esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" rel="noopener">$1</a>');
  return md.replace(/\r/g, '').split(/\n{2,}/).map(block => {
    const z = block.trim().split('\n'); if (!z[0]) return '';
    const h = z[0].match(/^(#{1,3})\s+(.*)/);
    if (h && z.length === 1) { const n = h[1].length + 1; return `<h${n}>${zeile(h[2])}</h${n}>`; }
    const JAHR = /^[-*]\s+(\d{4}(?:[–-]\d{2,4})?|seit \d{4})\s+[—–-]\s+(.*)/;
    if (z.every(l => JAHR.test(l))) return '<ol class="zeitleiste">' + z.map(l => { const m = l.match(JAHR); return `<li><span class="jahr">${esc(m[1])}</span><span>${zeile(m[2])}</span></li>`; }).join('') + '</ol>';
    if (z.every(l => /^>\s?/.test(l))) return `<p class="lead">${zeile(z.map(l => l.replace(/^>\s?/, '')).join(' '))}</p>`;
    if (z.every(l => /^[-*]\s+/.test(l))) return '<ul>' + z.map(l => `<li>${zeile(l.replace(/^[-*]\s+/, ''))}</li>`).join('') + '</ul>';
    return `<p>${z.map(zeile).join('<br>')}</p>`;
  }).join('\n');
}

/**
 * Raumansicht und AR im Hintergrund vorladen, damit sie nach dem Klick sofort da sind.
 * Ohne Werk: nur Seite und 3D-Bibliothek (z. B. wenn die Startseite ruht). Mit Werk: zusätzlich dessen Modell.
 * Lädt mit niedriger Priorität in den Browser-Zwischenspeicher; jede Datei nur einmal.
 */
const vorgeladen = new Set();
const RAUM_DATEIEN = ['wohnzimmer-viewer.html', 'modelle/manifest.json',
  ...['build/three.module.js', 'build/three.core.js', 'examples/jsm/controls/OrbitControls.js', 'examples/jsm/loaders/GLTFLoader.js',
      'examples/jsm/geometries/RoundedBoxGeometry.js', 'examples/jsm/renderers/CSS2DRenderer.js',
      'examples/jsm/utils/BufferGeometryUtils.js', 'examples/jsm/utils/SkeletonUtils.js'].map(d => 'vendor/three/' + d)];
export function raumVorladen(werk = null) {
  if (navigator.connection?.saveData) return;
  const liste = RAUM_DATEIEN.map(d => url(d, WURZEL));
  if (werk?.ar) { liste.push(werk.ar.glb); if (geraet.ios) liste.push(werk.ar.usdz.split('#')[0]); }
  for (const u of liste) {
    if (vorgeladen.has(u)) continue; vorgeladen.add(u);
    fetch(u, { priority: 'low', credentials: 'same-origin' }).catch(() => vorgeladen.delete(u));
  }
}

export const AR_ICON = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2 3 7v10l9 5 9-5V7z"/><path d="M3 7l9 5 9-5M12 12v10"/></svg>');
