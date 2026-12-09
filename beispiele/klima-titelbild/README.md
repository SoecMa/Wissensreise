# Vorlage: Canvas-Titelbild „Das Klima der Erde“

Nur das Titelbild, ohne Kurs. Es ist das Beispiel für den **Canvas-Weg** (siehe Kern-Leitfaden, „Technik: SVG oder Canvas“):
eine Erdkugel, die sich beim Antippen zur Weltkarte abrollt, mit Wolken, Stürmen, Winden, Meeresströmungen, Klimazonen und Messreihen seit 1880.

Was man daran lernen kann:
- Canvas als `foreignObject` im SVG, Pixeldichte = Bildschirmdichte × Zoom (gedeckelt), während des Übergangs gröber rechnen.
- Erstes Bild sofort beim Aufbau zeichnen (sonst blitzt beim Zurückkehren ein leeres Bild auf).
- Schwere Geometrie beim **Bauen** vorbereiten: Küsten vereinfacht und geglättet (`quelle/simp.mjs`), Klimazonen grob gerastert (`kg.rle`), alles in die Datei eingebettet (`quelle/build.py`).
- Comic-Stil: flache Farben, runde Formen, variierende Wolken, Linien laufen aus dem Bild statt am Rand zu verschwinden, Auswahlkreis in Pastellrot mit dunklem Rand.

`titelbild.js` ist die fertige, gebaute Datei. `quelle/` enthält den Quelltext und die Bauskripte.

Datenquellen: Küsten Natural Earth 1:110 Mio. (gemeinfrei, über world-atlas). Klimazonen Köppen-Geiger 1986–2010 (Kottek et al. 2006, Rubel et al. 2017). Temperatur NASA GISTEMP v4, CO₂ NOAA/Scripps Mauna Loa, Meereis NSIDC Sea Ice Index.
