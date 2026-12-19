# Designs

Inhalt und Gestaltung sind getrennt.

- `inhalt/` enthält **was** auf der Seite steht: alle Texte, die Werkliste, die Bilder. Keine Gestaltung.
- `designs/<name>/` enthält **wie** es aussieht: HTML, CSS und Animationen. Keine Texte, keine Werkdaten.

Alle Designs greifen auf dieselben Daten zu. Ändert sich ein Text oder ein Werk in `inhalt/`, ist es in jedem Design sofort richtig.

## Neue Designvariante anlegen

1. Ordner `designs/standard/` kopieren, z. B. nach `designs/hell/`.
2. Nur in `designs/hell/` arbeiten. `inhalt/` nicht anfassen.
3. Ansehen unter http://localhost:8765/designs/hell/ (Server: `python3 werkzeuge/server.py 8765`).
4. Gefällt es: in den drei Weiterleitungen im Hauptordner (`index.html`, `galerie.html`, `stile.html`) `standard` durch `hell` ersetzen. Dann zeigt auch der QR-Code das neue Design.

Jedes Design braucht diese vier Seiten mit genau diesen Dateinamen, weil die Seiten untereinander so verlinken:

| Datei | Zweck |
|---|---|
| `index.html` | Startseite zum Scrollen: 9 ausgewählte Werke (3 × 3) mit Link zur Galerie und Großansicht (`grossansicht.js`), Künstler, Frau, Verein, „Kunst soll gesehen werden“; versteht `?werk=NNNN` |
| `galerie.html` | alle Werke mit Filter „Mit AR“ und Großansicht; versteht `?filter=ar` und `?werk=NNNN` |
| `stile.html` | Werke nach Stilgruppen |
| `kapitel.html` | vertiefende Seite zu einem Kapitel, `?k=kuenstler`, `?k=frau`, `?k=verein` (Daten: `ladeKapitel(id)`) |

## Die Daten im Design benutzen

```html
<script type="module">
import { laden, seite, arKnopf, geraet, fuellen } from '../../inhalt/daten.js';
const { texte, werke, stile, werkNr } = await laden();
</script>
```

- `texte`: alles aus `inhalt/texte.json` (Startseite, Navigation, Knöpfe, Fußzeile).
- `werke`: Liste der Werke. Jedes Werk hat fertige Felder:
  `anzeigeTitel`, `kurzTitel`, `jahr`, `technik`, `angaben` (Jahr · Technik · Maße), `stil`,
  `bildUrl` (900 px), `grossUrl` (1920 px), `format` (Breite / Höhe), `hatTitel`,
  `ar` (null oder `{ usdz, glb, raum }`).
- `stile`: Liste `{ name, werke }` in der festgelegten Reihenfolge.
- `werkNr['1850']`: ein Werk über seine Fotonummer (so verweisen die Texte auf Bilder, z. B. `start.titelbild`).
- `seite('galerie')`: Adresse einer anderen Seite. Ziele: `start`, `galerie`, `galerie_ar`, `stile`, `kapitel`, `raum`.
- `await ladeKapitel('frau')`: Kapitelseite mit Einleitung und Artikeln; jeder Artikel hat `titel`, `autor`, `quelle`, `platzhalter` und fertiges `html`.
- Startseiten-Abschnitte (`texte.start.abschnitte`) haben eine `art`: leer = Text, `galerie` = Werkauswahl, `zwischenbild` = einzelnes Bild. Textabschnitte können `mehr` (Link zur Kapitelseite) und `link` (externer Link) haben.
- `raumVorladen(werk)`: holt Raumansicht, 3D-Bibliothek und (mit Werk) dessen Modell im Hintergrund in den Zwischenspeicher. Aufrufen, wenn ein AR-Werk wahrscheinlich gleich geöffnet wird (Überfahren, Antippen, Großansicht) und ohne Werk, wenn die Seite ruht. Dann öffnet sich „Im Raum ansehen“ sofort.
- `arKnopf(werk, texte)`: fertiger Knopf „An meiner Wand ansehen“ für iPhone bzw. Android, am Computer ein Hinweis.

## Regeln für jedes Design

- **Keine Texte ins HTML schreiben.** Alles kommt aus `texte` und `werke`. Fehlt ein Text, wird er in `inhalt/texte.json` ergänzt.
- **Nichts von fremden Servern laden**: keine Google Fonts, keine CDNs, keine Tracker, keine eingebetteten Videos oder Karten. Sonst braucht die Seite einen Cookie-Banner. Schriften gegebenenfalls als Datei in den Design-Ordner legen.
- **AR-Knopf auf dem iPhone:** Safari öffnet AR nur, wenn der Link genau ein `<img>` und sonst nichts enthält. Deshalb `arKnopf()` verwenden und die Beschriftung per CSS anzeigen:
  `a.quicklook::after { content: attr(data-text); }`
- **Platzhalter sichtbar lassen:** Texte mit `platzhalter_text` bzw. `"platzhalter": true` sind noch nicht fertig und sollen im Design erkennbar markiert sein.
- Die Seiten müssen am Handy funktionieren; dort gibt es kein Hover.
