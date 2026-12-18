# AR-Galerie: Rahmen-Generator und Wohnzimmer-Viewer

## Starten

```bash
cd ~/Documents/claude/website_AR && python3 server.py 8765
```

Danach im Browser öffnen:

- **Generator:** http://localhost:8765/rahmen-generator.html
- **Wohnzimmer:** http://localhost:8765/wohnzimmer-viewer.html. Die 3D-Ansicht zeigt immer den Raum aus `fotos_2/IMG_20240710_154151_600.jpg` (Bildwand mit Ledersofa, Fenster mit Gardinen, Deckenspots). Echte PBR-Texturen lassen sich in `texturen/` ablegen, siehe `texturen/LIESMICH.md`.
- **Startseite (Künstler, Erlöse, Wege zu allen Ansichten):** http://localhost:8765/ – am Handy http://muck4pro.local:8765/, QR-Code unter /qr-handy.html (neu erzeugen: `python3 werkzeuge/qr.py "<adresse>"`)
- **Galerie (Repro-Fotos, AR bei Werken mit Maßen):** http://localhost:8765/galerie.html
- **Stile (Zoom-Überblendung nach Stilgruppen):** http://localhost:8765/stile.html
- **Inhalt und Design sind getrennt:** Texte und Werkdaten in `inhalt/` (siehe `inhalt/LIESMICH.md`), Gestaltung in `designs/<name>/` (siehe `designs/LIESMICH.md`). Die drei Adressen oben leiten auf das aktive Design `designs/standard/` weiter.
- **Am Handy (selbes WLAN):** http://muck4pro.local:8765/wohnzimmer-viewer.html. Den passenden QR-Code zum Ausdrucken gibt es unter http://localhost:8765/qr-handy.html (als Bild: `qr-handy.png`).

## Reproduktionen Martin von Wnorowski

In `wnorowski/werke.csv` stehen fünf vorbereitete Zeilen. Benenne die Fotos `werk-01.jpg` bis `werk-05.jpg`, trag Titel, Maße, Jahr und Technik ein und zieh Fotos und Tabelle in den Generator.

## Ablauf

1. Fotos der Werke und eine Tabelle (CSV oder Excel) in den Generator ziehen. Unter „CSV-Vorlage“ gibt es eine Vorlage.
2. Werte in der Tabelle direkt im Browser prüfen oder korrigieren. Rechts erscheint eine 3D-Vorschau.
3. **„In Ordner modelle/ speichern“** legt pro Werk eine `.glb`- und eine `.usdz`-Datei sowie `manifest.json` ab.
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
- Die Ordner `beispiel/` und die Beispielmodelle in `modelle/` können gelöscht werden.
- AR auf dem iPhone funktioniert nur in **Safari**, nicht in Brave, Firefox oder App-internen Browsern.
- In AR muss das iPhone die Wand erst erkennen: langsam über die Wand schwenken. Bei glatten, einfarbigen Wänden ohne LiDAR (z. B. iPhone 12/13/14 ohne „Pro“) kann das dauern oder scheitern. Eine Wand mit etwas Struktur, gutes Licht oder ein Klebezettel auf der Wand helfen.
