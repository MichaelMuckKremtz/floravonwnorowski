# AR-Galerie: Rahmen-Generator und Wohnzimmer-Viewer

## Ordner

| Ordner | Rolle |
|---|---|
| Hauptordner (`index.html`, `designs/`, `inhalt/`, `modelle/`, `texturen/`, `vendor/` …) | die Seite, genau so liefert GitHub Pages sie aus (Branch `main`, Ordner `/`) |
| `eingabe/` | die Ausgangsdaten, aus denen die Seite entstanden ist. Nur lokal, per `.gitignore` nicht im Repository (groß, teils privat oder urheberrechtlich geschützt) |
| `werkzeuge/` | `server.py` (lokal ausliefern), `qr.py` (QR-Code), `ocr.swift` (Texterkennung für Fotos von Katalogseiten) |

## Prozess: von den Ausgangsdaten zur Seite

| Ausgangsdaten (`eingabe/`) | Schritt | Ergebnis (veröffentlicht) |
|---|---|---|
| `repro_tiffs/` – Reproduktionen der Werke samt `Metadaten_Übersicht.csv` (Karteikarten: Titel, Jahr, Technik, Maße) | verkleinern (1920 px und 900 px), Metadaten in Tabellen und JSON übernehmen | `inhalt/gross/`, `inhalt/bilder/`, `inhalt/werke.json`, `inhalt/quellen/werke-mit-massen.csv` |
| `inhalte_martin/` – Fotos von Katalogseiten (HEIC) | Texterkennung (`werkzeuge/ocr.swift`), abtippen, zusammenfassen | `inhalt/artikel/*.md`, `inhalt/kapitel.json` |
| `privat/` – Notizen zu Flora von Wnorowski | gekürzt und ohne private Angaben als Artikel | `inhalt/artikel/flora.md` |
| `inhalt/quellen/werke-mit-massen.csv` und die Werkfotos | Rahmen-Generator (`rahmen-generator.html`) erzeugt pro Werk ein 3D-Modell | `modelle/*.glb`, `modelle/*.usdz`, `modelle/manifest.json` |
| `fotos_2/` – Fotos des Wohnzimmers | Raum, Skulptur und Bild entzerrt und freigestellt | `texturen/foto/`, Szene in `wohnzimmer-viewer.html` |

Texte und Werkdaten ändert man in `inhalt/` (siehe dort `LIESMICH.md`), die Gestaltung in `designs/<name>/` (siehe `designs/LIESMICH.md`). Es gibt keinen Bauschritt: Was im Hauptordner liegt, wird veröffentlicht.

## Starten

```bash
cd ~/Documents/claude/website_AR && python3 werkzeuge/server.py 8765
```

Danach im Browser öffnen:

- **Generator:** http://localhost:8765/rahmen-generator.html
- **Wohnzimmer:** http://localhost:8765/wohnzimmer-viewer.html. Die 3D-Ansicht zeigt immer den Raum aus `eingabe/fotos_2/IMG_20240710_154151_600.jpg` (Bildwand mit Ledersofa, Fenster mit Gardinen, Deckenspots). Echte PBR-Texturen lassen sich in `texturen/` ablegen, siehe `texturen/LIESMICH.md`.
- **Startseite (Künstler, Erlöse, Wege zu allen Ansichten):** http://localhost:8765/ – am Handy http://muck4pro.local:8765/, QR-Code unter /qr-handy.html (neu erzeugen: `python3 werkzeuge/qr.py "<adresse>"`)
- **Galerie (Repro-Fotos, AR bei Werken mit Maßen):** http://localhost:8765/galerie.html
- **Stile (Zoom-Überblendung nach Stilgruppen):** http://localhost:8765/stile.html
- **Inhalt und Design sind getrennt:** Texte und Werkdaten in `eingabe/inhalt/` (siehe dort `LIESMICH.md`), Gestaltung in `designs/<name>/` (siehe `designs/LIESMICH.md`). Die drei Adressen oben leiten auf das aktive Design `designs/standard/` weiter.
- **Am Handy (selbes WLAN):** http://muck4pro.local:8765/wohnzimmer-viewer.html. Den passenden QR-Code zum Ausdrucken gibt es unter http://localhost:8765/qr-handy.html (als Bild: `qr-handy.png`).

## Ablauf

1. Fotos der Werke und eine Tabelle (CSV oder Excel) in den Generator ziehen. Unter „CSV-Vorlage“ gibt es eine Vorlage.
2. Werte in der Tabelle direkt im Browser prüfen oder korrigieren. Rechts erscheint eine 3D-Vorschau.
3. **„In Ordner modelle/ speichern“** legt pro Werk eine `.glb`- und eine `.usdz`-Datei sowie `manifest.json` in `modelle/` ab.
   Diese Schaltfläche funktioniert nur über `server.py` und nur auf diesem Mac. Sonst lädt **„Alle exportieren (ZIP)“** dasselbe als ZIP herunter.
4. Der Wohnzimmer-Viewer zeigt automatisch alle Werke aus `modelle/manifest.json`.
   Auf dem iPhone erscheint dort „An meiner Wand ansehen“ (AR Quick Look, Originalgröße).

## Tabellenspalten (Maße in cm)

| Spalte | Bedeutung |
|---|---|
| `datei` | Dateiname des Fotos |
| `titel`, `jahr`, `technik`, `preis` | werden im Viewer angezeigt |
| `bild_breite_cm`, `bild_hoehe_cm` | sichtbares Motiv |
| `rahmen_breite_cm`, `rahmen_hoehe_cm` | Außenmaß des Rahmens (optional, daraus wird die Passepartout-Breite berechnet) |
| `passepartout_farbe` | weiß, naturweiß, creme, elfenbein, hellgrau, grau, anthrazit, schwarz, ohne, `#rrggbb` |
| `profil` | flach, rund, stufe, schattenfuge (für Leinwände) |
| `material` | eiche, ahorn, nussbaum, schwarz, weiß, gold, silber, messing, `#rrggbb` |
| `leiste_cm`, `tiefe_cm` | optional, sonst typische Werte je Profil |
| `glas` | ja, museum (entspiegelt), nein |

## Hinweise

- Über `server.py` geöffnet, laden beide Seiten three.js aus dem Ordner `vendor/` (gepackt, schnell im WLAN, auch ohne Internet). Den Ordner `vendor/` also immer mit hochladen bzw. kopieren.
- Die Seiten funktionieren auch per Doppelklick (`file://`). Dann ins Fenster ziehen: Bilder und Tabelle in den Generator, GLB-Dateien in den Viewer.
  AR und die automatische Werkliste brauchen aber einen Server.
- Die Beispielmodelle in `modelle/` können gelöscht werden.
- AR auf dem iPhone funktioniert nur in **Safari**, nicht in Brave, Firefox oder App-internen Browsern.
- In AR muss das iPhone die Wand erst erkennen: langsam über die Wand schwenken. Bei glatten, einfarbigen Wänden ohne LiDAR (z. B. iPhone 12/13/14 ohne „Pro“) kann das dauern oder scheitern. Eine Wand mit etwas Struktur, gutes Licht oder ein Klebezettel auf der Wand helfen.
