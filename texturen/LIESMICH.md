# PBR-Texturen für den 3D-Raum

Der Wohnzimmer-Viewer rechnet alle Oberflächen physikalisch (PBR): jedes Material hat
Farbe, Normalen (Relief) und Rauheit. Ohne Dateien hier erzeugt der Viewer diese Karten
selbst (Dielen, Putz, Leder, Kiefer, Cord, Stoffe). Liegen echte Fotos-Texturen in diesem
Ordner, ersetzen sie die erzeugten.

## So geht's

1. Pro Material einen Unterordner anlegen: `boden`, `putz`, `decke`, `leder`, `kiefer`, `cord`.
2. Die Dateien hineinlegen (JPG oder PNG). Normalenkarten im **OpenGL**-Format verwenden
   (bei Poly Haven „nor_gl“, bei ambientCG „NormalGL“).
3. In `manifest.json` eintragen, welche Datei was ist:

```json
{
  "boden":  { "farbe": "farbe.jpg", "normal": "normal.jpg", "rauheit": "rauheit.jpg", "kachel_m": 2.4 },
  "putz":   { "farbe": "farbe.jpg", "normal": "normal.jpg", "rauheit": "rauheit.jpg", "kachel_m": 1.0 },
  "leder":  { "farbe": "farbe.jpg", "normal": "normal.jpg", "rauheit": "rauheit.jpg", "wiederholung": 1 },
  "kiefer": { "farbe": "farbe.jpg", "normal": "normal.jpg", "rauheit": "rauheit.jpg", "wiederholung": 1 }
}
```

- `kachel_m`: wie viele Meter eine Kachel in echt misst (für Boden, Wände, Decke).
- `wiederholung`: wie oft die Textur pro Möbelfläche wiederholt wird (Leder, Kiefer, Cord).
- `ao` (optional): Umgebungsverdeckung.
- Bei `putz`, `decke` und `cord` bleibt die Farbe aus dem Viewer erhalten (die Wandfarbe ist
  wählbar), die Farbtextur sollte dort also fast weiß/grau sein.

Freie Quellen (CC0, ohne Namensnennung): polyhaven.com/textures, ambientcg.com.
Für Handys reichen 1K-Texturen (1024 px); 2K sieht am Rechner besser aus.
