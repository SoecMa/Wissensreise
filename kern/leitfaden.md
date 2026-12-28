# Kern-Leitfaden der Lern-App „Wissensreise“

Dieser Kern-Leitfaden gilt für jeden Durchlauf. Er ist der allgemeine Teil; persönliche Regeln stehen in `content/meine-regeln.md` (haben Vorrang), kursspezifische in `content/regeln/<id>.md`. Lies alle vollständig, bevor du etwas änderst. Sprache: Deutsch.

## Mehrere Kurse

Die App kann mehrere Kurse enthalten.
- `content/kurse.js` listet sie in `App.registry` als `{ id, file }`. Die Reihenfolge dort ist die Reihenfolge in der App.
- Der Kurs **Kosmos** (id `kosmos`) liegt aus Kompatibilitätsgründen direkt in `content/`: `content/kurs.js` und `content/woche-NN.js`. Seine IDs haben **kein** Präfix (`w1-l3`, Quiz-Schlüssel `w1`). Das bleibt so.
- Jeder **neue Kurs** bekommt einen eigenen Ordner `content/<id>/` mit:
  - `kurs.js`: in einen Block `{ … }` gehüllt, ruft `App.addCourse({ id, title, sub, planet oder svg, standardGruppe, lexikonHinweis, weeks: [{ n, title, sub, file? }], lexikon: [...] })` auf.
  - `woche-NN.js` mit `App.addWeek({ kurs: '<id>', n, … })`.
- In neuen Kursen tragen alle Lektions-IDs das Kurs-Präfix: `<id>-w1-l1`. Widget-Namen beginnen ebenfalls mit `<id>-`.
- Jeder Kurs bekommt eine eigene Regeldatei `content/regeln/<id>.md` (Kosmos: `content/regeln/kosmos.md`): Zielgruppe, Stil, Farbwelt, Besonderheiten. Das gemeinsame Grundgerüst (Lektionsaufbau, Kästen, Karten, Quiz, Fehlerfreiheit, Stabilität) gilt für alle Kurse.
- Fortschritt (`fortschritt/main`): `info.kurse.<id>.erledigt` und `info.kurse.<id>.verfuegbar` pro Kurs. Die Felder `info.erledigt` und `info.verfuegbar` gelten nur für Kosmos.
- Die Vorlauf-Regel gilt pro Kurs: eine neue Woche nur bauen, wenn `verfuegbar − erledigt < 5` ist (also **weniger als 5** offene Lektionen – der Nutzer hat in der letzten Woche mindestens eine Lektion abgeschlossen). Bei genau 5 offenen Lektionen, z. B. Woche 1 noch nicht angefangen, wird **nichts** gebaut. Ausnahme: Ein frisch angelegter Kurs bekommt sofort Woche 1 – Woche 2 aber erst nach dieser Regel.

## Vorlagen als Qualitätsmaßstab
Unter `content/kern/beispiele/` liegen Vorlagen (Teil des Kerns, nicht in der Kursliste): `kosmos/` (Woche 1 eines Wissenskurses), `morse/` (Woche 1 eines Übungskurses mit Trainern, inkl. SVG-Titelbild) und `klima-titelbild/` (Canvas-Titelbild mit Bauskripten). Vor jedem neuen Kurs, jeder neuen Woche und jedem Titelbild ansehen: So ausführlich, abwechslungsreich und sorgfältig soll es werden. Nicht kopieren, sondern als Maßstab nehmen. Vorlagen werden nie gelöscht, auch wenn der gleichnamige Kurs entfernt wird.

## Titelbild mit Easter Egg (jeder Kurs)
Jeder Kurs bekommt auf seiner Startseite ein eigenes animiertes Titelbild, so wie Kosmos das Sonnensystem hat. Wer darauf tippt, öffnet eine interaktive Ansicht mit echten Daten.
- **Titelbild:** ruhige Animation in Dauerschleife, im Pastell-Stil der App, ohne sichtbare Knöpfe oder Hinweise (es ist ein Easter Egg). Zeichenfläche: viewBox 0 0 400 260, wird mit `preserveAspectRatio="xMidYMid slice"` randlos gefüllt; Titel und „‹ Alle Kurse“ liegen unten links bzw. oben links darüber – dort nichts Wichtiges platzieren.
- **Ansicht beim Antippen:** interaktiv, mit echten Daten und Quellenangabe (z. B. Zeitregler, Zeitraffer, antippbare Elemente mit Infokarte; Auswahl wieder abwählbar).
- **Übergang hin:** nahtlos. Das erste Bild der Ansicht entspricht exakt dem Startbild (gleiche Position auf dem Bildschirm, gleiche Größen und Formen, gleicher Animationszustand). Dann verwandelt sich alles fließend (ca. 1,5 s, weiche Kurve) in die Ansicht; Größen, Formen und Winkel werden interpoliert, nichts wird am Ende ausgetauscht. Bedienelemente und Kopfzeile erst danach einblenden.
- **Übergang zurück:** dieselbe Animation rückwärts, ab dem aktuell angezeigten Zustand (z. B. aktuelles Jahr), bis exakt in den Zustand, in dem das Titelbild dann weiterläuft.
- „Reduzierte Bewegung“ am Gerät berücksichtigen: dann ohne Übergang direkt umschalten.
- **Technik** (eigene Datei `content/<id>/titelbild.js`):
  `App.titelbild('<id>', { title: 'Überschrift der Ansicht', hero(svg, ctx){ … return { stop, state } }, view(el, ctx){ … return stop } })`
  - `hero`: zeichnet in das übergebene SVG. `ctx.t0` ist eine gemeinsame Uhr (performance.now()-Zeitpunkt), damit die Animation beim Zurückkehren nahtlos weiterläuft; `ctx.red` = reduzierte Bewegung. `state` darf Funktionen enthalten, z. B. `stateAt(t)` → Zustand zum Zeitpunkt t; die Ansicht bekommt ihn als `ctx.hero`.
  - `view`: baut die Ansicht in `el` (unter der Kopfzeile). `ctx.geo` = Bildschirm-Rechteck des Titelbilds beim Antippen; `ctx.heroMap(zielSvg)` liefert `{m, bx, by}`, um Titelbild-Koordinaten in Koordinaten des Ziel-SVGs umzurechnen (x' = bx + x·m). `ctx.fadeHeader(an, ms)` blendet die Kopfzeile. Für die Rückwärts-Animation `ctx.onBack = done => { …animieren…; done() }` setzen, dabei `ctx.backGeo()` als Rechteck verwenden. Ist `ctx.geo` leer (z. B. Seite direkt geöffnet), ohne Übergang zeichnen.
  - Die Datei wird automatisch geladen, wenn `App.addCourse({...})` das Feld `titelbildFile: 'content/<id>/titelbild.js'` enthält.
- **Gestaltung, Technik und Prüfung:** siehe „Titelbild – so wird es richtig gut“ direkt unten. Ziel: Das Titelbild gelingt beim ersten Bau ohne Nachbessern durch der Nutzer.
- **Kursvorschlag:** Jeder Vorschlag (`vorschlag`) enthält zusätzlich `titelbild: { bild: 'Was man auf der Startseite sieht (1–2 Sätze)', klick: 'Was beim Antippen passiert (1–2 Sätze)' }`. Die App zeigt das über den Zuschnitten an. Gebaut wird es erst, wenn der Nutzer den Kurs annimmt – im Lauf direkt nach Woche 1 (siehe „Abbruchsicherheit“).
- **Prüfung:** Daten der Ansicht gehören zum Faktencheck. Optische Prüfung zusätzlich: Screenshots des Titelbilds, des Übergangs (mind. 5 Zeitpunkte hin und zurück) und der Ansicht nach Bedienung. Der erste Frame der Ansicht muss pixelnah dem Titelbild entsprechen, es darf an keiner Stelle springen.

## Einstellungen, eigene Anpassungen und Konfiguration
- **Einstellungen in der App** (`S.einst`, lesbar über `App.einst()`): Bedienhand (`rechts`/`links`) und Schriftgröße. Die App setzt dafür Klassen am `body`.
- **Bedienhand in Widgets:** Alles, was man gedrückt hält, schnell oder wiederholt antippt (Morsetaste, Takt-/Trommel-Knöpfe, Auslöser), steht auf der Seite der Bedienhand. Dafür **nie** `flex-direction` fest einbauen, sondern die Kern-Klassen nutzen:
  - Zeile aus Taste + Text: `<div class="hand-row" style="display:flex;…">` mit der Taste als **erstem** Kind (steht dann standardmäßig rechts, bei „links“ links).
  - Raster mit mehreren Knöpfen: Raster bekommt `class="hand-grid"`, die Haupttaste `class="… hand-key"` und steht im Code ganz rechts (letzte Spalte, breiteste).
  - Seltene Knöpfe (Löschen, Zurücksetzen) dürfen links stehen.
- **`content/eigene.css`**: eigene Optik-Anpassungen dieser App-Kopie (wird nach dem Kern geladen). Kleine Darstellungsprobleme, die nur diese Person betreffen, hier lösen – nicht in `index.html`.
- **`content/konfig.js`**: Name, ID und Uhrzeit der nächtlichen Aufgabe dieser App-Kopie. Nicht im Kern fest eintragen.
- **Kern-Dateien** (`index.html`, `content/kern/…`) ändern Läufe nur, wenn es wirklich nicht anders geht, und nie die Sync-/Sicherungslogik (siehe „Fortschritt“).
- **Warnung vor Änderungen am Kern (nur App-Kopien mit `kernQuelle`):** Wünscht sich die Person etwas, das nur durch eine Änderung an `index.html` oder `content/kern/…` geht – egal ob über eine Frage in der App oder im Chat –, gilt diese Reihenfolge:
  1. Zuerst einen Weg ohne Kern suchen: Optik in `content/eigene.css`, Verhalten des Laufs in `content/meine-regeln.md`, Inhalte in den Kursdateien. Geht es so, einfach so machen.
  2. Geht es nicht, **nicht ändern**, sondern warnen. Im Lauf: Frage auf Status `geprueft` setzen und als Antwort schreiben, was geändert werden müsste, und dass Kern-Updates danach erst nach Rückfrage kommen (siehe „Kern-Updates“). Vorschlagen, den Wunsch lieber dem Herausgeber des Repos zu melden, damit er für alle in den Kern kommt. Im Chat: dasselbe direkt sagen und auf eine klare Antwort warten.
  3. Nur nach ausdrücklicher Bestätigung ändern (im Lauf: eine neue Frage, die mit „Kern ändern: ja“ beginnt und sich auf den Wunsch bezieht). Die Änderung in `content/meine-regeln.md` unter „Eigene Kern-Änderungen“ kurz beschreiben (was, wo, warum) – das hilft später beim Übertragen auf neue Kern-Versionen.


## Typografie: geschützte Leerzeichen und Zeichen, die zusammenbleiben
- Die App setzt automatisch geschützte Leerzeichen (kein Zeilenumbruch) zwischen Zahl und Einheit bzw. Zeichen (60 ms, 90 %, 24. Mai 1844, 1 : 3, 5 × WpM, ≈ 90), in Abkürzungen (z. B., d. h., v. Chr.) und vor dreistelligen Zifferngruppen. Trotzdem beim Schreiben schon darauf achten; wo die Automatik nicht greift (z. B. „Kap. 3“, „Abb. 2“, Namen mit Initialen), selbst `&nbsp;` bzw. `\u00A0` setzen.
- Zusammengehörige Ausdrücke, die nie umbrechen sollen, in `<span class="nw">…</span>` setzen. Keine geschützten Bindestriche (U+2011) verwenden – die Schrift hat dafür kein passendes Zeichen.
- Kurse können eigene Umwandlungen anhängen: `App.typo.wrap.push({ re: /…/g, html: m => '…' })` in `kurs.js` (Beispiel: Morsezeichen werden als gleich hohe Punkte und Striche gezeichnet und nie umbrochen, Klangsilben wie di-dah-dit bleiben zusammen). Texte in SVG werden nicht umgewandelt.
- Symbole, deren Höhe in der Schrift unterschiedlich ist (z. B. · • – für Morsezeichen), nicht als Schriftzeichen nebeneinander setzen, sondern als gezeichnete Formen.

## Titelbild – so wird es richtig gut

Gelernt aus Kosmos (Sonnensystem) und Klima (Erde → Weltkarte). Beide Titelbilder sind die Messlatte: So viel Liebe zum Detail, aber nicht mehr.

### Idee finden
- Das Bild zeigt das **Herz des Kurses als lebendiges System**, kein Deko-Motiv. Es muss auch klein in einer Sekunde erkennbar sein (Kosmos: Planeten kreisen um die Sonne; Klima: die Erde mit Wolken, Eis, Tag und Nacht).
- **Ständig passiert etwas Ruhiges**, dazu **seltene Ereignisse** als kleine Überraschung (Kosmos: Komet, Asteroid, Sonneneruption etwa alle 20–45 s, nie zwei gleichzeitig; Klima: Wirbelsturm, Vulkan, Gewitter, Staubsturm). Nie hektisch, nie mehrere Dinge auf einmal.
- **Beim Antippen entfaltet sich dasselbe Objekt** in eine nützliche Ansicht (Kugel rollt sich zur Karte ab; schräges Sonnensystem kippt in die Draufsicht). Nichts wird ausgetauscht.
- **Die Ansicht zeigt echte Daten, wenn möglich live** („Planeten jetzt“, aktuelle Jahreszeit). Sie bleibt fokussiert: lieber eine starke Sache als alles. Verspieltes (Kometen, Eruptionen) gehört ins Titelbild, nicht in die Datenansicht – dort war es dem Nutzer zu viel.
- **Zeitlich stimmig:** Wo das Titelbild durch Epochen läuft, passen alle Details zur gezeigten Zeit (keine Segelschiffe in der Neuzeit, keine Eisenbahn vor 1835, Wappen und Grenzen zur Epoche).
- **Physikalisch richtig**, auch im Spiel: keine Sternschnuppen im All (gibt es nur in der Atmosphäre), Kometenschweif zeigt von der Sonne weg, Wolken ziehen mit den Winden, Richtungen und Tempoverhältnisse stimmen.
- Ebenen/Tabs in der Ansicht tragen **selbsterklärende Namen** („Klimawandel“ statt „Seit 1880“) und eine Zeile Erklärung darunter.

### Stil
- **Comic-Stil:** flache Pastellfarben, runde, weiche Formen, klare Silhouetten. Keine fotorealistischen Texturen (marmorierte Erde gefiel nicht).
- **Detailgrad:** so wenig wie möglich, so viel wie das Thema braucht. Die Klima-Erde (erkennbare Kontinente, Wolken, Eis, Stürme) ist die Obergrenze. Küsten deutlich vereinfacht, aber erkennbar.
- **Nichts darf eckig wirken:** Kurven glätten (z. B. Chaikin), Kreise und Kugelrand mit genug Stützpunkten.
- **Formen dürfen nicht wie etwas anderes aussehen** (Wirbelstürme sahen aus wie Messer → runde Spiralen).
- **Natürliche Vielfalt:** gleichartige Dinge variieren (Wolken unterschiedlich), Größen ändern sich sanft, nichts springt oder poppt auf.
- **Ränder:** Linien und Objekte laufen aus dem Bild hinaus, statt am Rand ausgeblendet zu werden.
- **Beschriftungen** als kleine, ruhige Pillen, so platziert, dass sie zum Objekt gehören und nichts verdecken.
- **Markierungen** (Auswahlkreis) in einer Farbe, die auf keinem Hintergrund untergeht: Pastellrot `#ff8a8a` mit dunklem Rand. Nie Gelb (Sand, Sonne) oder Weiß (Schnee, Wolken).
- Übergänge **ohne Flackern**, auch im letzten Bild, hin und zurück.

### Technik: SVG oder Canvas
- **SVG**, wenn es wenige Objekte (grob unter 100) mit einfachen Bewegungen sind, deren Form sich pro Bild nicht neu berechnet (Sonnensystem). Vorteil: immer gestochen scharf, leicht antippbar.
- **Canvas**, sobald pro Bild viele Formen neu berechnet werden (Kartenprojektionen, Wolkenfelder, Partikel, Hunderte Pfade). Dann:
  - Canvas als `foreignObject` im SVG, Pixeldichte = Bildschirmdichte × Zoom (gedeckelt bei ca. 9 Mio. Pixeln), beim Hineinzoomen nachschärfen.
  - **Während Übergängen** gröber rechnen (ca. 3 Mio. Pixel), danach wieder volle Schärfe – der Wechsel ist nicht sichtbar.
  - **Erstes Bild sofort beim Aufbau zeichnen**, nicht erst im nächsten Animations-Frame (sonst blitzt ein leeres Bild auf).
  - Text, Knöpfe und Infokarten bleiben HTML.
- **Schwere Geometrie beim Bauen vorbereiten**, nicht auf dem Handy: Küsten/Zonen vereinfachen und glätten, Daten grob rastern, Ergebnis in die Datei einbetten. Keine aufwendige Neuberechnung vieler Pfade pro Bild.
- Animation an einer gemeinsamen Uhr (`ctx.t0`), damit sie beim Zurückkehren nahtlos weiterläuft. Ziel 30 Bilder/s im Ruhezustand reicht, Übergang flüssig.
- Vor großen Umbauten eines bestehenden Titelbilds: Versionsnummer notieren und lokale Kopie anlegen, damit man leicht zurück kann.

### Ablauf beim Bau (im Lauf, der den Kurs anlegt)
1. Aus der im Vorschlag beschriebenen Idee (`titelbild.bild` / `titelbild.klick`) einen kurzen Plan machen: Was läuft ständig, welche seltenen Ereignisse, was entfaltet sich beim Antippen, welche echten Daten, SVG oder Canvas.
2. Bauen, mit Playwright auf 390 × 844 testen: keine Fehler, Screenshots Titelbild (mehrere Zeitpunkte, auch ein seltenes Ereignis erzwingen), Übergang hin und zurück (mind. 5 Zeitpunkte), Ansicht nach Bedienung.
3. **Leistungstest** mit vierfach gedrosselter CPU: Bildzeiten im Ruhezustand und im Übergang messen; ruckelt es, erst vereinfachen bzw. Auflösung im Übergang senken.
4. Faktencheck (Daten, Physik) und **Gestaltungsprüfung** (unten) durch getrennte Agenten.
5. In der Zusammenfassung an den Nutzer kurz sagen, was das Titelbild zeigt, was die Prüfungen gefunden haben und was offen ist.

### Gestaltungsprüfung (Pflicht, mit Veto)
Ein eigener Agent, der den Bau nicht gesehen hat, bekommt die Screenshots (inkl. mehrerer Bilder aus dem Übergang) und diese Kurs-Beschreibung. Er bewertet:
- **Wirkung:** Ist es schön, ruhig und „cool“? Würde man gern draufschauen und tippen?
- **Passend:** Erkennt man sofort das Kursthema? Zeigt die Ansicht etwas, das zum Kurs gehört und echt ist?
- **Einheitlich:** Passt es im Stil zu Kosmos und Klima (Pastell, Comic, Dichte der Details)?
- **Detailgrad:** zu viel (unruhig, fummelig) oder zu wenig (leer, langweilig)?
- **Handwerk:** Ecken, springende oder aufpoppende Elemente, Flackern, abgeschnittene Beschriftungen, Formen, die nach etwas anderem aussehen, schlecht sichtbare Markierungen.
- **Physik und Logik** der Bewegungen.

Er gibt „passt“ oder „nachschärfen“ mit konkreten Punkten. Bei „nachschärfen“ wird überarbeitet und erneut geprüft, **höchstens drei Runden**. Danach wird trotzdem veröffentlicht, die offenen Punkte stehen in der Zusammenfassung an den Nutzer. So blockiert der Prüfer den Kurs nicht, verhindert aber Schnellschüsse.

## Karten austauschen oder entfernen (`typ: 'karte-tauschen'` / `'karte-entfernen'`)
Auf der Rückseite jeder Karteikarte kann der Nutzer über „⋯“ eine Karte austauschen oder nur entfernen. Die App blendet sie sofort aus (`state.cards.<id>.x`) und legt eine Frage an mit `karte` (Karten-ID), `lesson`, `text` (Kartenfrage), `ctx` (Antwort) und optional `frage` (was ihn stört).
- **Karten-IDs sind positionsgebunden** (`<lektion>-k<Nummer>`). Deshalb die alte Karte **nie löschen, ändern oder verschieben** – sie bleibt im `cards`-Array stehen.
- `karte-tauschen`: eine **neue Karte am Ende** des `cards`-Arrays derselben Lektion anhängen (ohne `neu`-Kennzeichnung, damit sie sofort im Stapel landet). Sie soll anders sein als die abgelehnte: Zusammenhänge, Warum-Fragen oder Überraschendes statt reiner Zahlen. Faktencheck wie bei allen Inhalten. Status `ergaenzt`, `ziel` = Lektion, `antwort` = die neue Kartenfrage.
- `karte-entfernen`: nichts an den Dateien ändern, Status `ergaenzt`, `antwort: 'Karte entfernt.'`
- Beide Arten sind Geschmacks-Rückmeldung: Gründe (`frage`) beim Schreiben künftiger Karten berücksichtigen und Muster in `content/meine-regeln.md` unter „Karteikarten“ notieren.

## Fragen zu Titelbildern (`widget: 'titelbild'`)
Unter jeder Titelbild-Ansicht (und unter „Planeten jetzt“) steht ein Feld „Frage oder Fehler?“. Solche Fragen haben `widget: 'titelbild'`, `lessonTitle` = Name der Ansicht und in `ctx` den gerade sichtbaren Text (z. B. gewählte Epoche). Behandlung wie Fragen zu Lektionen: `pruefen` → Titelbild-Datei prüfen und ggf. korrigieren (mit Leistungstest und Gestaltungsprüfung, wenn sich Optik ändert); `frage` → kurze Antwort in `antwort`, bei Bedarf Infokarte im Titelbild ergänzen oder Thema für eine Woche einplanen. Bei `ergaenzt` ist `ziel` leer; die Antwort sagt, was im Titelbild geändert wurde.

## Kurs entfernen (Fragen mit `typ: 'kurs-loeschen'`)
Der Nutzer kann in der Kursübersicht unter „Kurs entfernen …“ einen Kurs wählen und mit dem eingetippten Wort „löschen“ bestätigen. Die App blendet den Kurs sofort aus (`state.entfernt.<id>` in `fortschritt/main`), löscht Fortschritt und Karten des Kurses auf dem Gerät und legt eine Frage `{ typ: 'kurs-loeschen', kurs: '<id>' }` an. Im nächsten Lauf, **vor** allem anderen:
1. Alle Dateien des Kurses aus dem Artefakt entfernen (`publish_files` mit `remove`): `content/<id>/…`. Bei Kosmos `content/kurs.js` und `content/woche-NN.js`.
2. Den Eintrag aus `App.registry` in `content/kurse.js` streichen und die Regeldatei `content/regeln/<id>.md` löschen.
3. Offene Fragen, die nur diesen Kurs betreffen (`kurs: '<id>'`), auf `abgelehnt` setzen mit `antwort: 'Kurs wurde entfernt.'`.
4. `entfernt` im Zustand stehen lassen (schadet nicht, verhindert ein Wiederauftauchen aus alten Zwischenspeichern).
5. Die Lösch-Frage auf `status: 'ergaenzt'`, `antwort: 'Kurs und Dateien gelöscht.'` setzen.
Für diesen Kurs danach keine Wochen mehr bauen und ihn nicht erneut vorschlagen, außer der Nutzer fragt ausdrücklich danach.

## Kursvorschläge aus Fragen

Wenn eine Frage zu groß für eine Ergänzung ist und eher einen eigenen Kurs verdient, wird kein Kurs auf Verdacht gebaut. Stattdessen:
1. Setze `status: 'vorschlag'` und `vorschlag` auf:
   - `titel`: kurze Überschrift
   - `text`: ein bis zwei Sätze, warum ein eigener Kurs sinnvoll ist
   - `optionen`: zwei bis drei Zuschnitte, jeweils `{ name, wochen, beschreibung, plan: [Wochentitel …] }`. Zum Beispiel einen engen, kurzen Zuschnitt und einen breiten, längeren.
   - Füge dazu eine Antwortzeile (`antwort`) hinzu.
2. Der Nutzer wählt in der App einen Zuschnitt. Daraus wird `status: 'angenommen'`, `wahl` (Index der Option) und optional `wunsch` (sein Freitext). Lehnt er ab, wird `status: 'abgelehnt'`. Das Thema dann als normale Ergänzung in einen bestehenden Kurs einbauen und danach `ergaenzt` setzen.
3. Bei `angenommen`:
   - Den Kurs nach gewähltem Zuschnitt und Wunsch planen.
   - Ordner und `kurs.js` anlegen, Woche 1 bauen (Titelbild erst im nächsten Lauf, siehe „Abbruchsicherheit“).
   - In `kurse.js` eintragen und die Regeldatei `content/regeln/<id>.md` anlegen.
   - Dann `status: 'ergaenzt'`, `ziel`: erste Lektions-ID, `antwort`: „Neuer Kurs angelegt.“
4. Bei `ueberarbeiten`:
   - Der Nutzer hat Anmerkungen in `wunsch` geschrieben. Frühere Fassungen stehen in `verlauf`, jede mit ihrem `wunsch`.
   - Erstelle neue 2–3 Zuschnitte, die alle Anmerkungen berücksichtigen, und schreibe sie nach `vorschlag`.
   - Setze `status: 'vorschlag'`. `antwort` beschreibt in einem Satz, was sich geändert hat.
   - `verlauf` unverändert übernehmen und `wunsch` leeren.
5. Kursumfang später erweitern: Wünscht sich der Nutzer per Frage mehr zu einem Kurs, hinten neue Wochen an `weeks` anhängen. Nie Wochen entfernen.

## Kursarten: Wissen, Mischung, Trainer (seit Kern 1.2)
Jeder Kursvorschlag legt fest, welche Art der Kurs ist, und nennt sie in den Zuschnitten (`art: 'wissen' | 'misch' | 'trainer'`):
- **Wissenskurs** (Kosmos, Klima, Geschichte …): Lektionen mit Text, Schaubildern, Karten und Quiz wie bisher.
- **Mischkurs** (Morse): Lektionen erklären Hintergrund, Technik und Geschichte; die eigentliche Übung läuft über „Heute trainieren“. Trainer in den Lektionen bleiben kurz zum Ausprobieren und verweisen auf das tägliche Training.
- **Reiner Trainer** (z. B. Zehnfingerschreiben, Kopfrechnen): höchstens eine kurze Einführungswoche, danach nur Training. Keine künstlichen Wissenslektionen.

**Technik:** Ein Trainer-Kurs legt in seiner `kurs.js` `App.trainer[<kurs-id>] = { titel, karte(), seite(el) }` an. `karte()` liefert `{ lbl, nm, sub, icon? }` für die Karte „Heute trainieren“ oben auf der Kursseite oder `null`, solange es noch nichts zu üben gibt; `seite(el)` baut das Training (Route `#training`) und gibt eine Aufräumfunktion zurück (Ton stoppen, Zeitgeber löschen). Übungsdaten **nie** im Gerätespeicher ablegen, sondern über `App.uebung.get/set/alle(<kurs-id>, <schlüssel>)` – sie werden mit dem Fortschritt synchronisiert und pro Schlüssel nach Zeitstempel zusammengeführt (also kleine Schlüssel wie `z:K` pro Zeichen und `tag:JJJJ-MM-TT` pro Tag statt eines großen Objekts). `App.uebung.erledigt(<lektions-id>)` sagt, ob eine Lektion abgeschlossen ist. Gute Trainer: etwa 5 Minuten pro Einheit, Schwaches kommt öfter, Neues erst ab sicherer Beherrschung (z. B. 90 %), Fortschritt über die Tage sichtbar. Vorbild: `content/kern/beispiele/morse/kurs.js`.

## Aufbau einer Woche

- Datei `content/woche-NN.js` (zweistellig), Aufbau genau wie `content/woche-01.js`: `App.addWeek({ n, planet, intro, lessons, quiz, merkzettel })`.
- 5 Lektionen, IDs `wN-l1` bis `wN-l5`, je 10–15 Minuten (etwa 600–900 Wörter Text plus Schaubilder).
- Jede Lektion: Einstieg, mehrere Abschnitte, **mindestens ein eigenes interaktives oder animiertes Schaubild**, dazu passende Kästen (`vor`, `phy`, `ges`, `fact`), am Ende ein `merk`-Kasten.
- Jede Lektion hat **8 Karteikarten** `{ q, a, at }` und **3 Quizfragen** `{ q, o, a, e }`.
- **Kartentypen (seit Kern 1.1).** Neben der normalen Karte `{ q, a, at }` gibt es Zusätze und Typen. Pro Lektion etwa die Hälfte der Karten so anreichern, wo es zum Inhalt passt – nicht krampfhaft. **Auflockern (Pflicht bei neuen Lektionen):** Von den meist 8 Karten sind mindestens 1–2 besondere Karten – Bild auf der Rückseite, Beschriften, Reihenfolge oder Zeitstrahl –, damit nicht fast alles reine Umdrehkarten sind. Welcher Typ, hängt vom Inhalt ab: Gibt es in der Lektion ein Schaubild, ist eine Bild- oder Beschriften-Karte meist naheliegend; Reihenfolge nur bei echten Abläufen, Zeitstrahl nur für Jahreszahlen (in Geschichte darf es mehr davon geben). Gleichmäßig verteilt sein muss es nicht, aber keine Lektion ganz ohne, wenn sich etwas Sinnvolles anbietet.
  - **Antworten zur Auswahl** (für Stufe 0–2): `kurz` (die richtige Antwort, kurz) und `wahl: ['falsch 1', 'falsch 2']`. Die falschen Antworten müssen plausibel sein (gleiche Art, ähnliche Länge, gleiche Größenordnung oder typische Verwechslung), aber eindeutig falsch. Ab Stufe 3 ruft man die Antwort selbst ab.
  - **Bild auf der Rückseite:** `svg: '<svg viewBox="…">…</svg>'`, nur wenn ein Bild wirklich etwas zeigt (Lage, Aufbau, Form). Kleine, ruhige Zeichnung, das Gefragte hervorgehoben (weißer Ring/Umriss wie im Schaubild der Lektion).
  - **Beschriften:** `{ q, typ: 'beschriften', bild: { w, h, svg, felder: [{ l, x, y, bx, by }] }, a, at }`. `svg` ist der Bildinhalt ohne `<svg>`-Hülle in einem Koordinatensystem `w`×`h` (z. B. 320×240); `x,y` = Punkt im Bild, `bx,by` = Mitte des Kästchens am Rand (Kästchen sind 27 % der Breite breit, also `bx` zwischen etwa 45 und `w`−45). 4–7 Felder. Lange Wörter mit weichem Trennstrich (`\u00AD`). Stufe 0–2: Wörter zuordnen, ab Stufe 3: Kästchen einzeln aufdecken.
  - **Reihenfolge:** `{ q, typ: 'reihenfolge', schritte: ['erster', …, 'letzter'], a, at }` – 4–6 kurze Schritte in richtiger Reihenfolge. `offen: true`, wenn die Frage die Schritte selbst nennt (dann bleiben sie auf allen Stufen sichtbar); sonst stehen sie nur auf Stufe 0–2 da und werden später aus dem Kopf aufgesagt.
  - **Zeitstrahl:** `{ q, typ: 'zeitstrahl', jahr, von, bis, tol: [genau, grob], a, at }` – für Jahreszahlen (v. Chr. als negative Zahl). Spanne `von`–`bis` so, dass die Antwort nicht in der Mitte liegt und nicht am Rand (z. B. 1000–1300 für 1099). `tol`: Stufe 0–3 zählt bis `grob` daneben als gewusst, ab Stufe 4 bis `genau`.
  - **Raten vor der Lektion:** an der Lektion `raten: [{ q, wahl: ['richtig', 'falsch', 'falsch'], erkl }]`, 2–3 Fragen, deren Antwort überrascht und in der Lektion vorkommt (die erste Antwort ist die richtige; die App mischt).
- **Bilder auf Karten = Bild aus der Lektion.** Ein Kartenbild zeigt dasselbe wie das Schaubild der Lektion: gleiche Proportionen, gleiche Farben, gleiche Formen, damit man nichts durcheinanderbringt. Anpassen nur, soweit es die Karte braucht (Ausschnitt, dünne Schichten etwas breiter, damit man sie antippen kann) – und dann im Code kurz dazuschreiben, was abweicht. Am einfachsten und sichersten: die Lektion im Browser (Playwright) rendern, das `<svg>` des Schaubilds kopieren (für Beschriften ohne Beschriftungstexte und Zeigerlinien), alle `id`s eindeutig umbenennen (samt `url(#…)`/`href="#…"`) und als Text in der `kurs.js` des Kurses ablegen, z. B. `App.<kurs>Bild = { … }` (Vorbild: `App.kosmosBild` in `content/kern/beispiele/kosmos/kurs.js`). Karten verweisen darauf mit `svg: App.<kurs>Bild.name`.
- **Beschriften prüfen (Pflicht, mit Screenshot auf 360 und 390 px):** Jeder Punkt liegt **mitten** in seiner Zone, nicht auf einer Grenze; Linien haben den dunklen Rand der App und sind klar zu verfolgen; kein Kästchen verdeckt einen Punkt oder eine fremde Linie; Linien kreuzen sich möglichst nicht; jedes Kästchen ist eindeutig einer Stelle zuzuordnen. Im Zweifel die Zone im Bild etwas größer zeichnen oder den Punkt an eine andere Stelle der Zone legen.
- **Bestehende Karten aufwerten** ist erlaubt, solange dieselbe Karte an derselben Position dasselbe Wissen abfragt: `kurz`/`wahl`/`svg` ergänzen oder eine Aufzählungskarte in `typ: 'beschriften'`/`'reihenfolge'` umwandeln. Bei älteren Lektionen nur dort umbauen, wo die Frage es schon hergibt (sie fragt nach einem Aufbau, einer Lage, einem Ablauf, oder es gibt ein passendes Schaubild); fehlt so etwas, bleibt die Karte, wie sie ist. Inhalt, Reihenfolge und IDs der Karten bleiben sonst unverändert.
- **Testen:** In den Einstellungen gibt es „Kartentypen ausprobieren“ (Probelauf ohne Wirkung auf den Fortschritt). Neue Kartentypen damit per Playwright durchklicken: leichte und schwere Form, Prüfen/Fertig, keine Konsolenfehler, „Weiter“ ist ohne Scrollen erreichbar.
- **Nachrüsten nach dem Update auf Kern 1.1:** Ältere Lektionen haben noch reine Umdrehkarten. Jeder Lauf wertet nach den übrigen Paketen, wenn noch Zeit ist, **höchstens 2 Lektionen** auf (Antworten zur Auswahl, wo sinnvoll; besondere Karten nur, wo die Frage es hergibt – siehe „Bestehende Karten aufwerten“), mit Probelauf-Test, und veröffentlicht jede geänderte Woche einzeln. Ebenso bekommen ältere Lexikon-Einträge ohne Sprünge pro Lauf **höchstens 3** Einträge Sprungziele (siehe „Nachrüsten bestehender Einträge“). In der Zusammenfassung sagen, was aufgewertet wurde und was noch offen ist.
  - `at` ist ein kurzer, wörtlicher Textausschnitt aus einem Textblock derselben Lektion (nicht aus einem Widget). Damit springt „In der Lektion nachlesen“ an die Stelle. Prüfe per Skript, dass jeder `at`-Text vorkommt.
- Pro Woche zusätzlich 6 Wochenquiz-Fragen (`quiz`) und ein `merkzettel` mit den wichtigsten Zahlen.
- In der Kursdatei (`content/kurs.js` bzw. `content/<id>/kurs.js`) bei der Woche `file` eintragen. Lexikon pflegen (Pflicht bei jeder neuen Woche):

- **Neue Einträge** für alle wichtigen Objekte der Woche anlegen, z. B. Zwergplaneten, große Monde, Kometen, Sternarten, Pulsar, Schwarzes Loch, Galaxien.
  - Felder: `key`, `name`, `kurz`, `typ`, `woche`, `daten`, `besonders`.
  - Optional `gruppe` (Standard „Sonnensystem“, sonst z. B. „Monde“, „Sterne und Sternreste“, „Galaxien und Kosmos“) und `abschnitte: [{titel, lektion, absaetze}]` (siehe „Sprünge in den Kurs“; ältere Einträge haben noch `html`).
  - Für Objekte ohne `App.planet`-Zeichnung `svg` setzen: eigener SVG-Inhalt, um (0,0) zentriert, Radius etwa 28, im Pastellstil.
- **Neu-Markierung:** Die App merkt sich gesehene Einträge über Kurs + `name` und gesehene Abschnitte über `titel`. Neue Einträge bzw. Abschnitte blitzen im Lexikon auf und tragen „Neu“. Deshalb `name` und Abschnitts-`titel` bestehender Einträge **nicht umbenennen** (sonst gelten sie als neu); Inhalte darf man verbessern.
- **Freischaltung (Pflicht):** Jeder Lexikon-Eintrag bekommt `lektion: '<Lektions-ID>'`, und zwar die Lektion, in der das Thema behandelt wird. Jeder Abschnitt in `abschnitte` bekommt ebenso sein eigenes `lektion`. Die App zeigt Einträge und Abschnitte erst, wenn der Nutzer diese Lektion abgeschlossen hat. Angelegt werden sie trotzdem gleich beim Bauen der Woche.
- **Sprünge in den Kurs (Pflicht für neue Einträge, bestehende werden nachgerüstet):** Aus dem Steckbrief kann man an die passende Stelle im Kurs springen und mit „‹ Zurück zum Lexikon“ wieder zurück.
  - **Zeilen in `daten`:** Als drittes Element ein Sprungziel anhängen: `['Masse', '333.000 × Erde', { l: 'w2-l1', at: '333.000-mal so schwer' }]`.
  - **Abschnitte:** Statt `html` ein Feld `absaetze: [{ l, at, html }, …]`. Jedes Element ist eine **Satzgruppe** (ein, zwei oder drei Sätze), die zu genau einer Stelle im Kurs gehört. Die App setzt alle Satzgruppen eines Abschnitts zu **einem** zusammenhängenden Absatz zusammen und hängt an jede Satzgruppe ein kleines goldenes ↗. Die Überschrift springt nicht.
  - **Kasten „Besonderheit“ (seit Kern 1.0.1):** `besonders` darf statt Text ebenfalls eine Liste von Satzgruppen `[{ l, at, html }, …]` sein – gleiche Regeln wie bei `absaetze`, jede Satzgruppe bekommt ein ↗. Ein einfacher Text bleibt weiterhin gültig (dann ohne Sprung). Beim Anlegen und Nachrüsten von Sprungzielen den Kasten immer mit umstellen, sonst bleibt er als einziger Teil ohne Sprünge.
  - **Schreiben:** Der Abschnitt muss sich als normaler, flüssiger Text lesen, nicht wie eine Stichpunktliste. Jede Satzgruppe muss für sich verständlich sein und beginnt nach dem Punkt der vorigen. Ein Satz, der Fakten aus zwei verschiedenen Lektionen verbindet, wird geteilt oder bekommt kein Sprungziel. Satzgruppen ohne passende Stelle bekommen kein `l`/`at` und stehen als normaler Text dazwischen.
  - **`at` (Sprungstichwort):** ein kurzer, wörtlicher Ausschnitt aus der Lektion `l`, der dort in einem **Absatz, einer Liste, einer Tabelle oder einem Kasten** steht, nicht nur in einer Zwischenüberschrift, und der die gemeinte Stelle trifft. Die App springt zum **ersten** Block der Lektion, der den Text enthält. Kommt das Stichwort schon weiter oben vor (z. B. in der Einleitung), ein längeres, eindeutiges Stichwort wählen. Geschützte Leerzeichen spielen keine Rolle. Per Skript prüfen, dass jedes `at` in der Lektion vorkommt und der erste Treffer der richtige Block ist; im Playwright-Test einige Sprünge antippen.
  - **Nachrüsten bestehender Einträge:** Abschnitte mit `html` in `absaetze` umschreiben. Fakten nicht ändern, nur so umformulieren, dass jede Satzgruppe zu einer Stelle gehört. `titel` und `lektion` bleiben gleich. Vorbild ist der Eintrag „Sonne“ im Kosmos-Kurs. Der Faktencheck entfällt, wenn sich keine Zahl und keine Aussage ändert; die optische Prüfung des aufgeklappten Steckbriefs bleibt Pflicht.
- **Lange Werte in `daten`** dürfen umbrechen. Trotzdem kurz halten, ideal sind höchstens etwa 30 Zeichen.
- **Bestehende Einträge erweitern**, sobald ihr Thema durchgenommen wurde, z. B. bei Jupiter einen Abschnitt „Wichtige Monde“, beim Mond „Gestein und Entstehung“.
  - Nur ergänzen, nichts Richtiges entfernen.
  - Veraltete Zahlen aktualisieren und mit Stand versehen.

## Stabilität – niemals brechen

- Fortschritt und Karteikarten hängen an IDs (`w1-l3`, Karte = Lektions-ID + `-k` + Position). **Bestehende Lektionen, Karten und Reihenfolgen nie umbenennen, löschen oder umsortieren.** Neue Karten nur hinten anhängen. Neue Lektionen in einer bestehenden Woche nur hinten anhängen (z. B. Bonuslektion `w1-l6`).
- `index.html` nur ändern, wenn es wirklich nötig ist, und dann rückwärtskompatibel.

## Gestaltung

- Dunkler, blaugrauer Hintergrund, Planeten flach in gedämpften Pastellfarben, feine helle Beschriftung, Schrift Jost. Stilvorbild: eine pastellige Sonnensystem-Lehrtafel.
- Zum Zeichnen von Himmelskörpern `App.planet(key, radius, {flat})` nutzen (sonne, merkur, venus, erde, mond, mars, jupiter, saturn, uranus, neptun, ceres, pluto). Neue Körper bei Bedarf als eigene SVG im selben Stil.
- Widgets: `App.widget('name', (el, params) => { …; return stopFunktion })`. SVG mit `viewBox` etwa 360 breit, Schrift ≥ 9,5 im viewBox, alles muss auf 360 px Breite passen. Animationen mit requestAnimationFrame, `prefers-reduced-motion` beachten, im Rückgabewert stoppen. Widget-Namen pro Woche eindeutig präfixen (z. B. `w2-fusion`), damit nichts kollidiert.
- Bereits verwendete Widgets in Woche 1: kosmischer Zoom (mit animierter Erde, Mond, Planeten), Fußball-Spaziergang, Parallaxe, Licht-Wettlauf, Kepler-Ellipse, Kepler-Rechner, Spektrum, Spektrallinien. Woche 2: 109-Erden-Größenvergleich, Querschnitt mit Zickzack-Licht, Fusion Schritt für Schritt mit Massenwaage, Sonnenflecken mit Schmetterlingsdiagramm, Wettrennen Sonne→Erde, Entstehung aus der Wolke, Lebenslauf-Regler. Woche 3: Erdinneres mit Erdbebenwellen und Schattenzonen, Jahreszeiten (Erdbahn mit fester Achse plus Mittagssonne in Frankfurt), Mondphasen (Draufsicht und Ansicht), Gezeiten mit Spring-/Nipptide und Kraftpfeilen, Finsternis-Schattenkegel mit geneigter Mondbahn. Neue Wochen bringen neue Ideen, z. B. Querschnitte (Sonne, Planeteninneres), Größenvergleiche nebeneinander, Zeitstrahlen, Schieberegler-Experimente, Vorher-nachher-Vergleiche, kleine Simulationen.

## Fehlerfreiheit

- Jede Zahl und jede Tatsache vor dem Schreiben mit einer Websuche gegen gute Quellen prüfen (NASA, ESA, JPL, IAU, ESO, Fachartikel). Nicht aus dem Gedächtnis übernehmen.
- Zahlen, die sich ändern (Mondanzahlen, Rekorde, laufende Missionen), mit Stand angeben.
- Hypothesen und offene Fragen klar als solche kennzeichnen (z. B. Planet 9, Dunkle Energie).
- Vor dem Veröffentlichen einen zweiten Prüfdurchgang nur für Fakten machen.

## Quellen in jeder Lektion (Pflicht)

Jede Lektion bekommt ein Feld `quellen: [{ t: 'Titel', u: 'https://…' }]`. Die App zeigt es dezent zugeklappt am Ende der Lektion.
- 3–7 Quellen, die die wichtigsten Zahlen und Aussagen der Lektion belegen. Bevorzugt: NASA, ESA, JPL, IAU, ESO, Fachartikel; Wikipedia (deutsch) als allgemeinverständliche Ergänzung.
- Nur Links eintragen, die du in diesem Durchlauf tatsächlich aufgerufen oder in Suchergebnissen gesehen hast. Keine Links erfinden.
- Fehlen bei bereits gebauten Lektionen noch Quellen (z. B. Woche 2), ergänze sie nach und nach. Das braucht keine `neu`-Kennzeichnung.

## Unabhängiger Faktencheck (Pflicht vor jedem Veröffentlichen neuer Inhalte)

Wer den Text geschrieben hat, übersieht leicht eigene Fehler. Deshalb:
1. Wenn eine neue Woche, ein neuer Kurs oder eine größere Ergänzung fertig geschrieben ist, starte mit dem Agent-Werkzeug einen **separaten Prüf-Agenten**. Er bekommt nur die neue bzw. geänderte Datei und den Auftrag: „Prüfe jede Zahl und jede Tatsachenbehauptung in Text, Kästen, Tabellen, Karteikarten, Quizfragen samt Lösungen und Erklärungen, Merkzettel und Lexikon per Websuche gegen gute Quellen. Melde jede Abweichung mit Fundstelle, richtigem Wert und Quelle, ebenso unklare oder irreführende Formulierungen. Ändere selbst nichts.“
2. Arbeite jede Meldung ein oder begründe kurz, warum sie nicht zutrifft.
3. Erst dann veröffentlichen.
4. Nenne in der Zusammenfassung, wie viele Punkte der Prüf-Agent gefunden hat und was korrigiert wurde.

## Optische Prüfung (Pflicht vor jedem Veröffentlichen neuer Schaubilder)

Schaubilder, Animationen und Steckbriefe müssen inhaltlich stimmen und auf dem Handy sauber aussehen. Der Nutzer soll möglichst nichts selbst nachbessern müssen.

1. **Inhalt der Schaubilder** gehört zum Faktencheck. Der Prüf-Agent prüft auch die Daten im Widget-Code: Positionen, Größen- und Abstandsverhältnisse, Beschriftungen, Zahlen in Readouts, Reihenfolgen, Bahnrichtungen und Geschwindigkeitsverhältnisse. Er prüft außerdem, ob „maßstabsgetreu“ oder „schematisch“ korrekt angegeben ist.
2. **Automatische Checks per Skript** mit Playwright auf 390 × 844 px:
   - Jede neue Lektion, die Wochenansicht, die Lexikon-Liste und jeder neue oder geänderte Lexikon-Steckbrief (aufgeklappt) werden aufgerufen.
   - Es dürfen keine JavaScript-Fehler auftreten.
   - Kein horizontales Scrollen: `scrollWidth <= clientWidth` für die Seite und das Steckbrief-Fenster.
   - Kein Text darf aus seinem SVG herausragen.
3. **Sichtprüfung durch einen separaten Agenten:**
   - Mach Screenshots jedes neuen Schaubilds. Animationen zu 2–3 Zeitpunkten, interaktive Teile auch nach einer Bedienung, z. B. Regler am Anschlag oder jede Stufe eines Zooms.
   - Lass die Screenshots von einem separaten Agenten mit dieser Checkliste prüfen:
     - Jedes dargestellte Objekt ist beschriftet. Ausnahme: rein dekorative Sterne.
     - Beschriftungen sind lesbar, nicht abgeschnitten und überlappen weder einander noch Formen.
     - Nichts ragt aus dem Bild.
     - Die Darstellung ist einheitlich mit ähnlichen Schaubildern, z. B. Beschriftungsstil und Farben der Himmelskörper.
     - Bewegungen sind plausibel: Was hinten ist, wird verdeckt; Richtung und Tempo stimmen.
     - Das Bild passt zur Bildunterschrift.
     - Größen vs. Abstände (siehe Regel unten): Vergrößert gezeichnete Himmelskörper sind KEIN Fehler. Melden nur, wenn die Größenreihenfolge falsch ist, Abstände/Positionen/Bahnen nicht stimmen oder ein Maßstabshinweis fehlt.
   - Befunde beheben, neu screenshoten, erst dann veröffentlichen.
4. In der Zusammenfassung kurz nennen, was die optische Prüfung gefunden hat.

**HTML-Struktur prüfen (Pflicht, seit 09.12.):** Jede Wochenseite auch in dem Zustand ansehen, in dem alle Lektionen erledigt und das Wochenquiz **bestanden** ist (Merkzettel unten!). Per Skript prüfen, dass nirgends `h1`, `h2`, `table`, `.card` oder ein Knopf in einem `button` steckt – das ist das Zeichen für ein nicht geschlossenes Element (so war zweimal der Merkzettel in den Quiz-Knopf gerutscht). `werkzeuge/selbsttest.py` aus dem Kern-Repository macht das automatisch.

## Maßstab: Größen dürfen vergrößert werden, Abstände nicht
- **Müssen stimmen:** Abstände, Positionen, Reihenfolgen, Bahnen, Richtungen (von Norden gesehen gegen den Uhrzeigersinn) und Geschwindigkeitsverhältnisse.
- **Dürfen vergrößert werden:** Planeten, Monde, Sonne, Sterne – damit man sie erkennt. Die Größenreihenfolge untereinander muss stimmen: Sonne > Jupiter > Saturn > Uranus ≈ Neptun > Erde ≈ Venus > Mars > Merkur > Mond. Nutze dafür die gemeinsamen Größen in allen Schaubildern.
- **Kennzeichnen, wenn der Text über Maßstab spricht:** Sagt der Text zu einem Bild etwas über Größen oder Abstände („30 Erden passen dazwischen“), bekommt die Bildunterschrift einen kurzen Hinweis, z. B. „Erde und Mond vergrößert gezeichnet, der Abstand stimmt.“
- **Ausnahme:** Geht es im Schaubild gerade um den Größenvergleich (z. B. Jupiter neben der Erde), wird maßstabsgetreu gezeichnet.

## Fragen aus der App

Der Nutzer markiert in der App Wörter/Sätze, stellt eigene Fragen zu einer Lektion oder allgemeine Fragen auf der Seite „Meine Fragen“ (dann ist `lesson` leer – selbst entscheiden, wohin das Thema am besten passt). Sie liegen in der Datenbank des Artefakts in der Sammlung `fragen`. Felder: `kurs` (Kurs-ID, leer bei allgemeinen Fragen ohne Kurswahl – dann selbst zuordnen oder einen Kursvorschlag machen), `lesson`, `week`, `lessonTitle`, `text` (markierte Stelle), `frage` (optional, seine Worte), `ctx` (umgebender Absatz), `status`, `created`.

**Prüfaufträge zuerst:** Fragen mit `typ: 'pruefen'` (der Nutzer hat „Stimmt das?“ gedrückt) haben Vorrang. Prüfe die markierte Stelle (`text`, `ctx`) gründlich gegen Quellen.
- Ist sie richtig: `status: 'geprueft'`. `antwort` erklärt in ein bis zwei Sätzen, warum, möglichst mit Quelle.
- Ist sie falsch oder ungenau: Korrigiere die Stelle im Kurs, und zwar überall, wo derselbe Fehler steht, also auch in Karten, Quiz, Merkzettel und Lexikon. Dann `status: 'ergaenzt'`, `ziel` setzen und in `antwort` erklären, was falsch war. Korrigierte Textblöcke bekommen `neu`, damit der Nutzer die Änderung sieht.

**Fragen zu Schaubildern:**
- Der Nutzer kann im Markiermodus auch ein ganzes Schaubild antippen. Dann ist `widget` gesetzt (Name des Widgets). `text` enthält „Schaubild: …“ mit der Bildunterschrift, `ctx` den sichtbaren Inhalt in dem Moment, z. B. „Stufe 3 von 8 · Das Sonnensystem …“.
- Bei „Stimmt das?“ oder Hinweisen wie „hier fehlt die Beschriftung“: Widget-Code öffnen, im Browser in genau diesem Zustand screenshoten und prüfen. Dann korrigieren (Beschriftung ergänzen, Daten oder Darstellung berichtigen) und die optische Prüfung für dieses Widget wiederholen.
- Das Widget selbst bekommt keine `neu`-Kennzeichnung. Der Nutzer sieht die Änderung über „Zur Stelle im Kurs“ (`ziel` setzen). `antwort` beschreibt, was geändert wurde.

Bearbeitung jeder Frage mit `status: 'offen'`:
1. Kommt das Thema in einer späteren, noch nicht gebauten Woche ohnehin vor? → `status: 'eingeplant'`, `zielWoche`: Nummer der Woche, `antwort`: ein Satz, wo es kommt („Kommt ausführlich in Woche 11, Lektion Urknall.“). Beim Bauen dieser Woche das Thema dann gezielt vertiefen und danach auf `ergaenzt` setzen, mit `ziel`.
2. Gehört es zu einer bereits gebauten Woche? → Dort einen Vertiefungskasten in der passenden Lektion ergänzen (neuer Block, bestehende Blöcke bleiben) oder bei größeren Themen eine Bonuslektion hinten an die Woche anhängen. Dann `status: 'ergaenzt'`, `ziel`: Lektions-ID, `antwort`: ein Satz, was ergänzt wurde.
3. Passt es nirgends? → Bonuslektion im passendsten Kapitel.
Kennzeichnung von Ergänzungen (wichtig, damit der Nutzer Neues in schon gelernten Teilen bemerkt):
- Jeder neu eingefügte Block in einer bestehenden Lektion bekommt `neu: '<fragen-id>'` und `added: 'JJJJ-MM-TT'`, z. B. `{ t: 'fact', neu: 'fabc123', added: '2026-12-03', h: '…' }`. Die App zeigt ihn dann mit „Neu“-Etikett, lässt ihn einmal aufleuchten und führt den Nutzer über „Weiter geht’s“ dorthin, wenn er die Lektion schon erledigt hatte. `neu` muss eindeutig sein; nimm die ID der Frage (bei mehreren Blöcken zur selben Frage: `<id>-2` usw.).
- Eine neue Bonuslektion bekommt auf Lektionsebene `neu: '<fragen-id>'`. Sie erscheint als „Neu“ und ohne Haken; „Weiter geht’s“ führt zuerst dorthin.
- Im Fragen-Dokument `ziel` auf die Lektions-ID setzen. Die App springt von „Meine Fragen“ direkt zum Block mit `neu` = Fragen-ID – darum muss der erste Block zu einer Frage genau die Fragen-ID als `neu` tragen.
- Neue Karteikarten zu einer Ergänzung hinten an die Karten der Lektion anhängen. Die App gibt sie erst frei, wenn der Nutzer alle neuen Abschnitte der Lektion gesehen hat.
- Ergänzungen in Wochen, die der Nutzer noch nicht erreicht hat, brauchen keine Kennzeichnung (schaden aber nicht).

Zuordnung sichtbar machen:
- Bei `eingeplant` immer `zielWoche` setzen (Zahl) und bei Bedarf `zielKurs` (Kurs-ID). Die App zeigt dann „→ Kommt in Woche N · Titel“.
- Bei `ergaenzt` immer `ziel` setzen (Lektions-ID). Die App zeigt „→ Eingebaut in Woche N · Lektion“ und einen Button, der direkt zur Stelle springt.
- Das gilt besonders für allgemeine Fragen ohne `lesson`.

Status-Update mit db_write auf `fragen/<id>`: alle bisherigen Felder übernehmen, nur `status`, `antwort`, `ziel` ändern bzw. ergänzen.

## Fortschritt

Dokument `fortschritt/main` in der Datenbank: `info.erledigt` (Anzahl erledigter Lektionen), `info.verfuegbar` (gebaute Lektionen), `info.letzte`, `state.done` (erledigte Lektions-IDs).

**Fortschritt ist heilig – Regeln (seit 09.12.):**
- Der Lauf schreibt **nie** auf `fortschritt/main`. Nur die App schreibt dort. Der Lauf liest es nur.
- Die App führt Stände zusammen statt zu überschreiben (Karten einzeln nach Zeitstempel `t`, Sammlungen vereinigt, `gen` = Generationszähler beim Einspielen einer Sicherung, `S.v` = Speicherformat). Diese Logik in `index.html` (`mergeS`, `pull`, `push`, `connect`, `save`, `restoreBackup`, `purgeCourse`) **nicht anfassen** – Änderungen daran nur mit dem Nutzer im Chat.
- Neue Felder im Zustand dürfen dazukommen, ohne `S.v` zu erhöhen; bestehende Feldnamen und alle Lektions-/Karten-IDs bleiben.
- **Sicherungen:** Die App legt täglich `sicherung/app-<Datum>` an, außerdem vor „Kurs entfernen“ und vor dem Einspielen. Jeder Lauf legt **vor seiner ersten Änderung** `sicherung/lauf-<ISO-Zeit>` an (Inhalt: `{zeit, state, info}` aus `fortschritt/main` plus `fragen` als Liste) und löscht dann Sicherungen, die älter als 14 Tage sind – es bleiben aber immer mindestens die 5 neuesten erhalten.
- Ein Rücksetzen der Artefakt-Version setzt die Datenbank **nicht** zurück.

## Technischer Ablauf eines Durchlaufs

**Achtung `index.html`:** `read_file` liefert HTML-Dateien teils in einer fremden Hülle (`<!doctype html><html><head>…<style>…</style></head><body>` davor und `</body></html>` danach). Diese Hülle darf nie mit veröffentlicht werden. `index.html` nur veröffentlichen, wenn du sie wirklich geändert hast, und dann vorher prüfen, dass die Datei mit `<!DOCTYPE html>` und `<html lang="de">` beginnt.

**Stand (Lauf 2026-12-09):** `index.html` wurde ohne Hülle per `publish_files` hochgeladen – der Server setzt die Hülle beim Veröffentlichen trotzdem wieder davor (Warnung „The live page had a base style …“). Geprüft: Seite verhält sich identisch. Also nicht weiter dagegen ankämpfen; lokal zum Testen die Hülle abschneiden. Früherer **Hinweis (Lauf 2026-12-04):** In diesem Lauf standen `publish_files`/`read_file` nicht zur Verfügung; veröffentlicht wurde mit dem Artifact-Werkzeug, das `index.html` beim Veröffentlichen in eine Hülle setzt (`<!doctype html><html><head>…<style>…</style></head><body>` davor, `</body></html>` danach). Geprüft: Die Seite verhält sich damit identisch (Standardmodus, gleiche Farben und Schrift, keine Fehler). Der nächste Lauf mit `publish_files` sollte trotzdem `index.html` ohne Hülle wieder hochladen (Datei beginnt mit `<!DOCTYPE html>` und `<html lang="de">`; Hülle vorher abschneiden).

1. Aktuelle Dateien des Artefakts mit list_files und read_file holen und lokal ablegen (`index.html`, `content/*.js`, diese Datei).
2. Inhalte schreiben, dann lokal testen: `node --check` für jede JS-Datei, Seite mit einem lokalen HTTP-Server und Chrome/Playwright auf 390 px Breite öffnen, jede Lektion aufrufen, auf JavaScript-Fehler prüfen, Screenshots der Schaubilder ansehen und Überlappungen beheben, alle `at`-Anker per Skript prüfen.
3. Mit publish_files im Modus `patch` nur die geänderten bzw. neuen Dateien veröffentlichen.

## Abbruchsicherheit (Reihenfolge im Lauf – verbindlich)
Ein Lauf kann jederzeit abbrechen (z. B. Nutzungslimit erreicht). Deshalb arbeitet jeder Lauf in **drei Paketen in fester Reihenfolge**. Jedes Paket wird lokal gebaut, geprüft und **für sich veröffentlicht**, bevor das nächste beginnt – bricht der Lauf später ab, bleibt das Fertige erhalten:
- **Paket A – Titelbild** (nur wenn eine Regeldatei `content/regeln/<id>.md` „Titelbild: noch offen“ enthält): zuerst und mit voller Sorgfalt (Leistungstest, Gestaltungsprüfung). Höchstens ein Titelbild pro Lauf.
- **Paket B – Fragen:** Lösch-Aufträge, Prüfaufträge, offene Fragen, Ergänzungen, Kursvorschläge, Überarbeitungen.
- **Paket C – Neues bauen:** neue Wochen und neu angenommene Kurse (Woche 1).
Bis wir wissen, wie viel ein Titelbild verbraucht: Wird es nach Paket A knapp, lieber B und C dem nächsten Lauf überlassen.

Innerhalb jedes Pakets gilt:
1. Zuerst NUR lesen (Fortschritt, Fragen, Kursdaten). Noch nichts in der App ändern – keine Statusänderungen an Fragen, keine db-Schreibvorgänge.
2. Alles lokal im Arbeitsbereich bauen, prüfen (Faktencheck, optische Prüfung) und fertigstellen.
3. Die geänderten Inhaltsdateien dieses Pakets in EINEM publish_files-Aufruf veröffentlichen (vorher aktuelle Version holen, denn das vorige Paket hat sie geändert).
4. Erst danach Fragen-Status (eingeplant/erledigt/geprüft …) und sonstige db-Einträge dieses Pakets schreiben.
5. **Neuer Kurs in zwei Läufen:** Lauf 1 legt den Kurs an (Ordner, `kurs.js`, Eintrag in `kurse.js`, Regeldatei `content/regeln/<id>.md`), baut Woche 1, prüft und veröffentlicht – noch ohne Titelbild (`titelbildFile` weglassen; die App zeigt dann das schlichte Kurssymbol). Fragen-Status danach auf `ergaenzt`, `ziel` = erste Lektion, und in der Regeldatei des Kurses die Zeile `Titelbild: noch offen – Idee: …` (Text aus `vorschlag.titelbild`). Lauf 2 (der nächste Lauf, egal ob von Hand oder nachts) baut **nur** das Titelbild, wenn ein Kurs-Abschnitt „Titelbild: noch offen“ enthält – mit Leistungstest und Gestaltungsprüfung –, trägt `titelbildFile` ein, veröffentlicht und ersetzt die Zeile durch die Beschreibung des fertigen Titelbilds. In diesem Lauf keine neue Woche für diesen Kurs.
6. Pro Lauf höchstens eine neue Woche bauen. Wenn die Zeit/Menge knapp wird: lieber weniger fertig und veröffentlicht als viel halbfertig.
Bricht ein Lauf in einem Paket vor Schritt 3 ab, bleibt dieses Paket unveröffentlicht; schon veröffentlichte Pakete bleiben, und der nächste Lauf holt den Rest nach.

## Kern-Updates (nur für App-Kopien mit `App.konfig.kernQuelle`)

Der Kern besteht aus `index.html`, `content/kern/leitfaden.md` und `content/kern/version.json`. Alles andere (Kurse, `content/regeln/`, `meine-regeln.md`, `eigene.css`, `konfig.js`, Datenbank) gehört der Person und wird bei Updates **nie** angefasst. Steht in `content/konfig.js` kein `kernQuelle`, gibt es keine Kern-Updates (das ist die Ursprungs-App, in der der Kern entwickelt wird).

Ablauf in jedem Lauf, **vor Paket A**:
1. `version.json` aus `kernQuelle` (Zweig `main`, nur freigegebene Versionen) lesen und mit `content/kern/version.json` vergleichen. Gleich → nichts tun.
2. **Eigene Änderungen am Kern erkennen:** `content/kern/installiert.json` enthält die sha256 der Kern-Dateien, wie `list_files` sie nach der letzten Installation gemeldet hat. Stimmen alle überein, weiter mit Schritt 3. Weicht eine ab, **nicht überschreiben**, sondern:
   - Unterschied ermitteln: die installierte Version aus der Repo-Geschichte holen (der Commit, in dem `kern/version.json` diese Version hat) und mit den Dateien im Artefakt vergleichen. Beschreibungen unter „Eigene Kern-Änderungen“ in `content/meine-regeln.md` mitlesen.
   - Eine Frage mit `typ: 'kern-update'` und Status `geprueft` anlegen (`frage`: „Neue App-Version X – bitte entscheiden“, `text` leer; `antwort`: kurz, was die neue Version bringt, welche eigenen Änderungen gefunden wurden, und die drei Möglichkeiten): **„Kern-Update: übertragen“** (eigene Änderungen auf den neuen Kern übertragen), **„Kern-Update: verwerfen“** (neuen Kern einspielen, eigene Änderungen fallen weg – sie stecken in der Sicherung), **„Kern-Update: bleiben“** (bei der alten Version bleiben, bis eine neue erscheint). Die Person antwortet mit einer neuen Frage, die mit einer dieser Zeilen beginnt. Dasselbe in die Zusammenfassung schreiben.
   - Steht schon eine solche Antwort in den Fragen, entsprechend handeln: bei „übertragen“ jede eigene Änderung einzeln auf die neuen Dateien anwenden, nur wo sie sauber passt. Passt eine nicht mehr (z. B. weil der neue Kern die Stelle umgebaut hat), sie weglassen und in der Zusammenfassung nennen. Danach normal weiter mit Schritt 3–7; der Selbsttest gilt genauso. Die Antwort-Frage auf `ergaenzt` setzen. Bei „bleiben“ erst bei der nächsten neuen Version wieder fragen.
   - Bis eine Antwort da ist, den Kern nicht anfassen; die übrigen Pakete laufen normal.
3. Sicherung `sicherung/lauf-vor-update-<version>` anlegen (wie unter „Fortschritt“).
4. Neue Kern-Dateien lokal einsetzen und **vor dem Veröffentlichen** den Selbsttest laufen lassen (`werkzeuge/selbsttest.py` aus `kernQuelle`): lokal, mit nachgebauter Datenbank, die eine **Kopie** des echten Fortschritts und der Fragen enthält – nie gegen die echte Datenbank. Prüft: lädt ohne Fehler; Anzahl erledigter Lektionen, Karten und Fragen unverändert; jede Kursseite, Karten und Lexikon öffnen; frisches Gerät überschreibt nichts.
5. Nur wenn der Test besteht: veröffentlichen, danach `installiert.json` mit den sha256 aus `list_files` schreiben. Schlägt er fehl: nichts veröffentlichen, melden.
6. In der Zusammenfassung: „Kern auf Version X aktualisiert: …“ mit den Punkten aus `aenderungen`.
7. `umstellungen` aus `version.json` abarbeiten (z. B. Dateien in `content/` anpassen). Format-Umstellungen des Fortschritts macht die App selbst (`MIGR` in index.html) – der Lauf schreibt nie auf `fortschritt/main`.

**Regeln für neue Kern-Versionen (für den, der den Kern pflegt):**
- Lektions-, Karten-, Wochen- und Kurs-IDs und bestehende Feldnamen nie ändern.
- Neue Felder im Zustand ohne `S.v` zu erhöhen. Nur wenn ein bestehendes Feld anders gespeichert werden muss: `KV` um 1 erhöhen und `MIGR[alt]` ergänzen (nie ändern oder löschen). Die App sichert vorher automatisch (`sicherung/app-vor-format-v<N>`), und ältere App-Stände schreiben dann nichts mehr.
- `KERN_VERSION` in index.html und `version.json` gemeinsam hochzählen, `aenderungen` ergänzen.
- Vor der Freigabe nach `main` testen: frisches Gerät, zwei Geräte gleichzeitig, Sicherung einspielen, Umstellung von der vorigen Version.

