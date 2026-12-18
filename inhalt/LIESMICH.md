# Inhalt

Hier steht alles, was auf der Website gesagt und gezeigt wird. Die Gestaltung liegt getrennt in `designs/`.

| Datei / Ordner | Inhalt |
|---|---|
| `texte.json` | alle Texte: Künstler, Startseite (Abschnitte, Wege), Navigation, Knöpfe, Fußzeile |
| `werke.json` | Werkliste mit Titel, Jahr, Technik, Maßen, Stilgruppe, AR-Modell; dazu die Reihenfolge der Stilgruppen (`stile`) |
| `bilder/` | Fotos für Raster und Vorschau (900 px), Name = Fotonummer |
| `gross/` | Fotos für Großansicht und Vollbild (1920 px) |
| `quellen/werke-mit-massen.csv` | Tabelle für den Rahmen-Generator, aus der die AR-Modelle in `../modelle/` entstehen |
| `kapitel.json` | vertiefende Seiten zu Künstler, Frau und Verein: Einleitung und Artikelliste |
| `artikel/*.md` | Artikeltexte (Markdown: `## Überschrift`, `- Liste`, `**fett**`, `[Link](https://…)`) |
| `daten.js` | lädt beides und bereitet es für die Designs auf; ändert keine Inhalte |

## Häufige Änderungen

- **Text ändern:** in `texte.json`. Ein Absatz der Startseite ist ein Eintrag in `absaetze`.
  Steht noch nichts Endgültiges da, `platzhalter_text` verwenden; Designs markieren das gelb.
- **Werk aus der Seite nehmen:** in `werke.json` bei `kein_werk` einen Grund eintragen, z. B. `"Doppelaufnahme"`.
- **Stilgruppe ändern:** Feld `stil` des Werks; neue Gruppen auch in die Liste `stile` oben in `werke.json` aufnehmen.
- **Titelbild der Startseite:** `start.titelbild` in `texte.json` (Fotonummer).
