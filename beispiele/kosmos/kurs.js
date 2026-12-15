/* Kurs „Kosmos“: Kursplan und Lexikon.
   Neue Woche hinzufügen: Datei content/woche-NN.js anlegen (Aufbau wie woche-01.js)
   und unten bei der Woche "file" eintragen. */
{
const KOSMOS = {
  id: 'kosmos', title: 'Kosmos', sub: 'Dein Kurs über das Weltall · 12 Wochen', planet: 'saturn',
  standardGruppe: 'Sonnensystem',
  lexikonHinweis: 'Zahlen: NASA Planetary Fact Sheet, gerundet. Mondzahlen: bestätigte Monde laut JPL, Stand Herbst 2026 – sie steigen weiter.',
  weeks: [
    { n: 1, title: 'Grundlagen und Maßstäbe', sub: 'Platz im Kosmos · Entfernungen · Licht · Gravitation · Beobachten', file: 'content/kosmos/woche-01.js' },
    { n: 2, title: 'Die Sonne', sub: 'Aufbau · Kernfusion · Sonnenwind · Entstehung des Sonnensystems' },
    { n: 3, title: 'Erde und Mond', sub: 'Erdinneres · Jahreszeiten · Mond · Gezeiten · Finsternisse · Apollo' },
    { n: 4, title: 'Merkur, Venus und Mars', sub: 'Gesteinsplaneten · Leben auf dem Mars? · Asteroidengürtel' },
    { n: 5, title: 'Jupiter und Saturn', sub: 'Großer Roter Fleck · Galileische Monde · Ringe · Titan' },
    { n: 6, title: 'Am Rand des Sonnensystems', sub: 'Uranus · Neptun · Pluto · Kuipergürtel · Planet 9' },
    { n: 7, title: 'Leben und Tod der Sterne', sub: 'HR-Diagramm · Doppelsterne · Rote Riesen · Supernovae' },
    { n: 8, title: 'Extreme Objekte', sub: 'Neutronensterne · Pulsare · Schwarze Löcher · Hawking-Strahlung' },
    { n: 9, title: 'Galaxien', sub: 'Milchstraße · Andromeda · Quasare · Kosmisches Netz' },
    { n: 10, title: 'Leben im All', sub: 'Exoplaneten · Habitable Zone · Drake-Gleichung · SETI' },
    { n: 11, title: 'Kosmologie', sub: 'Urknall · Hintergrundstrahlung · Dunkle Materie · Dunkle Energie' },
    { n: 12, title: 'Das Ende und die Raumfahrt', sub: 'Big Crunch & Co. · Sputnik · Apollo · Voyager · Abschluss' }
  ]
};

/* Steckbriefe – Werte nach NASA Planetary Fact Sheet (gerundet).
   Mondzahlen: bestätigte Monde laut JPL-Liste, Stand Herbst 2026. */
KOSMOS.lexikon = [
  { key: 'sonne', lektion: 'w1-l1', name: 'Sonne', kurz: 'unser Stern', typ: 'Stern (Gelber Zwerg, Spektraltyp G2V)', woche: 2,
    daten: [['Durchmesser', '1.392.700 km (109 × Erde)', { l: 'w2-l1', at: '1,39 Millionen km' }], ['Masse', '333.000 × Erde', { l: 'w2-l1', at: '333.000-mal so schwer' }], ['Anteil an der Masse des Sonnensystems', 'rund 99,86 %', { l: 'w2-l1', at: '99,8 %' }], ['Oberflächentemperatur', 'ca. 5.500 °C', { l: 'w2-l1', at: 'ca. 5.500 °C' }], ['Temperatur im Kern', 'ca. 15 Mio. °C', { l: 'w2-l1', at: 'ca. 15 Mio. °C' }], ['Alter', 'ca. 4,6 Mrd. Jahre', { l: 'w2-l3', at: '4,6 Milliarden Jahren' }], ['Licht bis zur Erde', '8 min 19 s', { l: 'w2-l1', at: '8 Minuten und 19 Sekunden' }]],
    besonders: [{ l: 'w2-l1', at: 'würden etwa 1,3 Millionen Erden passen', html: 'In die Sonne würden rund 1,3 Millionen Erden passen.' }, { l: 'w2-l3', at: 'verschwinden rund 4 Millionen Tonnen Masse', html: 'Jede Sekunde verwandelt sie etwa 4 Millionen Tonnen Masse in Energie.' }],
    abschnitte: [
      { titel: 'Aufbau', lektion: 'w2-l2', absaetze: [
        { l: 'w2-l2', at: 'Im innersten Viertel des Radius', html: 'Ganz innen liegt der <b>Kern</b>: das innerste Viertel des Radius, ca. 15 Mio. °C heiß. Nur hier läuft die Fusion.' },
        { l: 'w2-l2', at: 'ein Lichtteilchen nach winzigen Strecken', html: 'Darüber die <b>Strahlungszone</b> bis 70 % des Radius. Die Energie torkelt dort als Licht Zehntausende bis 170.000 Jahre nach außen.' },
        { l: 'w2-l2', at: 'Diese Bewegung heißt Konvektion', html: 'In der <b>Konvektionszone</b>, den äußeren 30 %, brodelt heißes Gas auf und ab. Von außen sieht man das als Granulen.' },
        { l: 'w2-l2', at: 'Was wir als Sonnenscheibe sehen', html: 'Die <b>Photosphäre</b> ist die sichtbare Oberfläche mit ca. 5.500 °C. Darüber liegen <b>Chromosphäre</b> und <b>Korona</b> (<span class="nw">1–3 Mio. °C</span>).' } ] },
      { titel: 'Zusammensetzung und Drehung', lektion: 'w2-l1', absaetze: [
        { l: 'w2-l1', at: '73 % aus Wasserstoff', html: 'Nach Masse besteht die Sonne aus ca. 73 % Wasserstoff, 25 % Helium und 2 % schwereren Elementen.' },
        { l: 'w2-l1', at: 'Am Äquator braucht sie etwa 25 Tage', html: 'Sie dreht sich am Äquator in etwa 25 Tagen, nahe den Polen in etwa 36 Tagen.' },
        { l: 'w2-l1', at: 'Die Sonne hat den Spektraltyp G2V', html: 'Spektraltyp G2V, umgangssprachlich „Gelber Zwerg“.' } ] },
      { titel: 'Energie', lektion: 'w2-l3', absaetze: [
        { l: 'w2-l3', at: 'fehlen etwa 0,7 % der Masse', html: 'Proton-Proton-Kette: 4 Protonen werden zu einem Heliumkern, 0,7 % der Masse werden nach E = mc² zu Energie.' },
        { l: 'w2-l3', at: 'rund 600 Millionen Tonnen Wasserstoff', html: 'Pro Sekunde verschmelzen ca. 600 Mio. t Wasserstoff, die Leistung beträgt ca. 3,8 × 10²⁶ W.' },
        { l: 'w2-l3', at: 'Bei der Fusion entstehen auch Neutrinos', html: 'Dabei entstehen Neutrinos: ca. 65 Mrd. pro cm² und Sekunde an der Erde.' } ] },
      { titel: 'Aktivität', lektion: 'w2-l4', absaetze: [
        { l: 'w2-l4', at: 'dem Sonnenzyklus', html: 'Die Zahl der Sonnenflecken folgt einem Zyklus von ca. 11 Jahren.' },
        { l: 'w2-l4', at: 'Der aktuelle Zyklus trägt die Nummer 25', html: 'Zyklus 25 erreichte sein Maximum im Oktober 2024 und ist seit 2026 in der abnehmenden Phase (Stand Ende 2026).' },
        { l: 'w2-l4', at: 'Dazu kommt der Sonnenwind', html: 'Der Sonnenwind strömt mit 400–800 km/s ins All.' } ] },
      { titel: 'Entstehung und Zukunft', lektion: 'w2-l5', absaetze: [
        { l: 'w2-l5', at: 'Am Anfang stand eine kalte, dunkle Wolke', html: 'Entstanden vor ca. 4,6 Mrd. Jahren aus einer kollabierenden Gas- und Staubwolke.' },
        { l: 'w2-l5', at: 'Weil sich im Kern Helium ansammelt', html: 'Seitdem wird sie langsam heller, um ca. 1 % pro 100 Mio. Jahre.' },
        { l: 'w2-l5', at: 'In rund 5 Milliarden Jahren geht der Wasserstoff', html: 'In ca. 5 Mrd. Jahren wird sie ein Roter Riese und endet als Weißer Zwerg mit gut der Hälfte der heutigen Masse.' } ] }
    ] },
  { key: 'merkur', lektion: 'w1-l2', name: 'Merkur', kurz: '1. Planet', typ: 'Gesteinsplanet, der kleinste Planet', woche: 4,
    daten: [['Durchmesser', '4.879 km'], ['Abstand zur Sonne', '57,9 Mio. km · 0,39 AE'], ['Ein Jahr', '88 Tage'], ['Eine Drehung', '58,6 Tage'], ['Temperatur', '−180 bis +430 °C'], ['Schwerkraft', '0,38 g'], ['Monde', '0']],
    besonders: 'Ein Sonnentag (Mittag bis Mittag) dauert auf Merkur 176 Erdtage – zwei ganze Merkurjahre.' },
  { key: 'venus', lektion: 'w1-l2', name: 'Venus', kurz: '2. Planet', typ: 'Gesteinsplanet', woche: 4,
    daten: [['Durchmesser', '12.104 km'], ['Abstand zur Sonne', '108,2 Mio. km · 0,72 AE'], ['Ein Jahr', '225 Tage'], ['Eine Drehung', '243 Tage, rückwärts'], ['Temperatur', 'ca. 465 °C'], ['Luftdruck', '92 × Erde'], ['Schwerkraft', '0,90 g'], ['Monde', '0']],
    besonders: 'Der heißeste Planet, obwohl Merkur näher an der Sonne ist – schuld ist ein extremer Treibhauseffekt. Ein Venustag ist länger als ein Venusjahr.' },
  { key: 'erde', lektion: 'w1-l2', name: 'Erde', kurz: '3. Planet', typ: 'Gesteinsplanet, der größte der vier inneren', woche: 3,
    daten: [['Durchmesser', '12.756 km (Äquator)'], ['Abstand zur Sonne', '149,6 Mio. km · 1 AE'], ['Ein Jahr', '365,25 Tage'], ['Eine Drehung', '23 h 56 min'], ['Mittlere Temperatur', 'ca. 15 °C'], ['Schwerkraft', '1 g = 9,81 m/s²'], ['Monde', '1']],
    besonders: 'Der dichteste Planet des Sonnensystems und der einzige bekannte Ort mit flüssigem Wasser an der Oberfläche und Leben.',
    abschnitte: [
      { titel: 'Aufbau', lektion: 'w3-l1', html: '<p>Kruste (5–70 km), fester Mantel bis rund 2.900 km Tiefe, flüssiger äußerer Kern aus Eisen und Nickel, fester innerer Kern mit rund 1.220 km Radius und über 5.000 °C. Strömungen im äußeren Kern erzeugen das Magnetfeld. Den inneren Kern entdeckte Inge Lehmann 1936 anhand von Erdbebenwellen; dass er fest ist, zeigte sich später.</p>' },
      { titel: 'Jahreszeiten', lektion: 'w3-l2', html: '<p>Die Achse ist um 23,4° geneigt und zeigt immer in dieselbe Richtung. Darum steht die Sonne im Sommer höher und scheint länger. Sonnennächster Punkt ist Anfang Januar (~147 Mio. km), sonnenfernster Anfang Juli (~152 Mio. km).</p>' }
    ] },
  { key: 'mond', lektion: 'w1-l1', name: 'Mond', kurz: 'Erdbegleiter', typ: 'Mond der Erde', woche: 3,
    daten: [['Durchmesser', '3.475 km (ca. ¼ Erde)'], ['Abstand zur Erde', '384.400 km (Mittel)'], ['Umlauf um die Erde', '27,3 Tage'], ['Von Vollmond zu Vollmond', '29,5 Tage'], ['Schwerkraft', '0,17 g (ca. ⅙)'], ['Licht bis zur Erde', '1,3 s']],
    besonders: 'Der Mond entfernt sich jedes Jahr um etwa 3,8 cm von der Erde. Er zeigt uns immer dieselbe Seite.',
    abschnitte: [
      { titel: 'Entstehung und Gestein', lektion: 'w3-l3', html: '<p>Vermutlich entstanden aus Trümmern, nachdem ein marsgroßer Körper (Theia) vor rund 4,5 Mrd. Jahren die junge Erde traf. Helle Hochländer aus Anorthosit, dunkle Maria aus Basaltlava. Apollo brachte 1969–1972 rund 382 kg Gestein zur Erde. Gebundene Rotation: Er dreht sich einmal pro Umlauf.</p>' },
      { titel: 'Gezeiten', lektion: 'w3-l4', html: '<p>Der Mond erzeugt zwei Flutberge: auf der mondnahen Seite (Wasser stärker angezogen als die Erde) und auf der mondfernen (schwächer angezogen). Die Sonne wirkt mit knapp der Hälfte: Springtide bei Neu- und Vollmond, Nipptide bei Halbmond.</p>' },
      { titel: 'Finsternisse', lektion: 'w3-l5', html: '<p>Die Mondbahn ist um rund 5° geneigt; Finsternisse gibt es nur, wenn Neu- oder Vollmond nahe den Bahnknoten liegen – etwa zweimal im Jahr. Bei einer totalen Mondfinsternis leuchtet er kupferrot.</p>' }
    ] },
  { key: 'mars', lektion: 'w1-l2', name: 'Mars', kurz: '4. Planet', typ: 'Gesteinsplanet, „der Rote Planet“', woche: 4,
    daten: [['Durchmesser', '6.792 km (ca. ½ Erde)'], ['Abstand zur Sonne', '227,9 Mio. km · 1,52 AE'], ['Ein Jahr', '687 Tage'], ['Eine Drehung', '24 h 37 min'], ['Mittlere Temperatur', 'ca. −65 °C'], ['Schwerkraft', '0,38 g'], ['Monde', '2 (Phobos, Deimos)']],
    besonders: 'Hier steht der höchste bekannte Vulkan des Sonnensystems: Olympus Mons, rund 22 km hoch. Rot ist Mars wegen Eisenoxid – Rost – im Staub.' },
  { key: 'jupiter', lektion: 'w1-l2', name: 'Jupiter', kurz: '5. Planet', typ: 'Gasriese, der größte Planet', woche: 5,
    daten: [['Durchmesser', '142.984 km (11 × Erde)'], ['Abstand zur Sonne', '778,5 Mio. km · 5,20 AE'], ['Ein Jahr', '11,9 Jahre'], ['Eine Drehung', '9 h 56 min'], ['Masse', '318 × Erde'], ['Schwerkraft', '2,5 g'], ['Monde', '115']],
    besonders: 'Jupiter ist schwerer als alle anderen Planeten zusammen – mehr als doppelt so schwer. Sein Großer Roter Fleck ist ein Sturm, größer als die Erde.' },
  { key: 'saturn', lektion: 'w1-l2', name: 'Saturn', kurz: '6. Planet', typ: 'Gasriese mit dem auffälligsten Ringsystem', woche: 5,
    daten: [['Durchmesser', '120.536 km (9,5 × Erde)'], ['Abstand zur Sonne', '1,43 Mrd. km · 9,58 AE'], ['Ein Jahr', '29,4 Jahre'], ['Eine Drehung', '10 h 33 min'], ['Masse', '95 × Erde'], ['Dichte', '0,69 g/cm³ (weniger als Wasser)'], ['Monde', '293']],
    besonders: 'Die Hauptringe messen von Rand zu Rand rund 270.000 km, sind aber meist nur etwa 10 Meter dick. Sie bestehen fast ganz aus Wassereis.' },
  { key: 'uranus', lektion: 'w1-l2', name: 'Uranus', kurz: '7. Planet', typ: 'Eisriese', woche: 6,
    daten: [['Durchmesser', '51.118 km (4 × Erde)'], ['Abstand zur Sonne', '2,87 Mrd. km · 19,2 AE'], ['Ein Jahr', '84 Jahre'], ['Eine Drehung', '17 h 14 min, rückwärts'], ['Achsneigung', '98°'], ['Masse', '14,5 × Erde'], ['Monde', '29']],
    besonders: 'Uranus „rollt“ auf der Seite um die Sonne. Dadurch hat jeder Pol rund 42 Jahre Tag und danach 42 Jahre Nacht.' },
  { key: 'neptun', lektion: 'w1-l2', name: 'Neptun', kurz: '8. Planet', typ: 'Eisriese, der äußerste Planet', woche: 6,
    daten: [['Durchmesser', '49.528 km (3,9 × Erde)'], ['Abstand zur Sonne', '4,5 Mrd. km · 30,1 AE'], ['Ein Jahr', '165 Jahre'], ['Eine Drehung', '16 h 6 min'], ['Masse', '17 × Erde'], ['Licht von der Sonne', 'ca. 4 Stunden'], ['Monde', '16']],
    besonders: 'Neptun wurde 1846 erst auf dem Papier berechnet und dann am Himmel gefunden. Auf ihm wehen die schnellsten Winde im Sonnensystem, über 2.000 km/h.' },
  { key: 'erdkern', lektion: 'w3-l1', name: 'Erdkern', kurz: 'Eisenherz der Erde', typ: 'Innerste Schalen der Erde', woche: 3, gruppe: 'Erde und Mond',
    svg: '<circle r="28" fill="#c9805e"/><circle r="15.3" fill="#e8a65e"/><circle r="5.4" fill="#f3d27a"/><path d="M0 -28 V0 H28" fill="none" stroke="#1c2029" stroke-width="1.4" opacity=".5"/>',
    daten: [['Äußerer Kern', 'flüssig, ab ca. 2.900 km Tiefe'], ['Innerer Kern', 'fest, Radius ca. 1.220 km'], ['Stoff', 'vor allem Eisen und Nickel'], ['Temperatur innen', 'über 5.000 °C'], ['Entdeckt', '1906 (Oldham), innerer Kern 1936 (Lehmann)']],
    besonders: 'Der innere Kern ist etwa so heiß wie die Sonnenoberfläche und trotzdem fest – der Druck von über drei Millionen Atmosphären hält das Eisen zusammen.' },
  { key: 'theia', lektion: 'w3-l3', name: 'Theia', kurz: 'Mutter des Mondes?', typ: 'Hypothetischer Protoplanet', woche: 3, gruppe: 'Erde und Mond',
    svg: '<circle cx="10" cy="4" r="18" fill="#6fa3d8" opacity=".9"/><circle cx="-16" cy="-12" r="10" fill="#d98563"/><path d="M-8 -6 q6 2 10 -2 M-6 -2 q8 6 14 2" stroke="#f3c96b" stroke-width="2" fill="none"/><circle cx="-2" cy="-20" r="2" fill="#c9c5bd"/><circle cx="6" cy="-26" r="1.4" fill="#c9c5bd"/><circle cx="-12" cy="-28" r="1.6" fill="#c9c5bd"/>',
    daten: [['Größe', 'etwa wie Mars (Modellannahme)'], ['Zeitpunkt', 'vor rund 4,5 Mrd. Jahren'], ['Status', 'Hypothese, gut gestützt']],
    besonders: 'Theia wurde nie direkt beobachtet. Der Name stammt aus der griechischen Sage: Theia war die Mutter der Mondgöttin Selene. Einige Forscher vermuten Reste von Theia tief im Erdmantel.' },
  { key: 'finsternis', lektion: 'w3-l5', name: 'Finsternisse', kurz: 'Schattenspiele', typ: 'Sonnen- und Mondfinsternisse', woche: 3, gruppe: 'Erde und Mond',
    svg: '<circle r="22" fill="#f5cf6a" opacity=".35"/><circle r="17" fill="#f5cf6a"/><circle cx="3" cy="-1" r="17" fill="#1c2029"/><circle cx="3" cy="-1" r="17" fill="none" stroke="#fff" stroke-opacity=".15"/>',
    daten: [['Sonnenfinsternis', 'nur bei Neumond'], ['Mondfinsternis', 'nur bei Vollmond'], ['Mondbahn geneigt', 'ca. 5°'], ['Totalität max.', 'ca. 7,5 min'], ['Saros-Zyklus', 'ca. 18 Jahre 11 Tage'], ['Nächste totale in D', '3. September 2081']],
    besonders: 'Sonne und Mond erscheinen fast gleich groß, weil die Sonne rund 400-mal größer und rund 400-mal weiter weg ist. Ein Zufall unserer Zeit: Weil sich der Mond entfernt, wird es in ferner Zukunft nur noch ringförmige Finsternisse geben.' },
  { key: 'apollo', lektion: 'w3-l5', name: 'Apollo und Artemis', kurz: 'Menschen am Mond', typ: 'Mondprogramme der NASA', woche: 3, gruppe: 'Raumfahrt',
    svg: '<path d="M-14 10 h28 l-6 -14 h-16z" fill="#c9c5bd"/><rect x="-8" y="-14" width="16" height="10" rx="2" fill="#e2cc9b"/><path d="M-14 10 l-8 12 M14 10 l8 12 M-4 10 l-3 12 M4 10 l3 12" stroke="#a4abba" stroke-width="2"/><path d="M-30 24 q30 -8 60 0" fill="none" stroke="#7d8596" stroke-width="2"/>',
    daten: [['Erste Landung', '20. Juli 1969 (Apollo 11)'], ['Landungen', '6, bis Dezember 1972'], ['Menschen auf dem Mond', '12'], ['Mondgestein', 'rund 382 kg'], ['Artemis II', 'Mondumrundung, April 2026']],
    besonders: 'Die Spiegel, die Apollo-Astronauten aufgestellt haben, werden bis heute mit Lasern angepeilt. So weiß man, dass sich der Mond um rund 3,8 cm pro Jahr entfernt.' },
  { key: 'sonnenflecken', lektion: 'w2-l4', name: 'Sonnenflecken', kurz: 'kühle Magnetinseln', typ: 'Erscheinung auf der Sonnenoberfläche', woche: 2, gruppe: 'Sonne und Weltraumwetter',
    svg: '<circle r="28" fill="#f0bf5f"/><ellipse cx="-8" cy="-4" rx="9" ry="6.5" fill="#c98a3c"/><ellipse cx="-8" cy="-4" rx="4.5" ry="3.4" fill="#5a3a1c"/><ellipse cx="9" cy="8" rx="5.5" ry="4" fill="#c98a3c"/><ellipse cx="9" cy="8" rx="2.6" ry="2" fill="#5a3a1c"/>',
    daten: [['Temperatur', 'ca. 3.500–4.500 °C'], ['Umgebung', 'ca. 5.500 °C'], ['Größe', 'ca. 1.600 bis 160.000 km'], ['Rhythmus', 'Sonnenzyklus, ca. 11 Jahre'], ['Letztes Maximum', 'Oktober 2024 (Zyklus 25)']],
    besonders: 'Flecken sind Stellen mit sehr starkem Magnetfeld, das die Konvektion bremst. Für sich allein würde ein Fleck heller leuchten als der Vollmond – dunkel wirkt er nur neben der noch helleren Umgebung.' },
  { key: 'polarlicht', lektion: 'w2-l4', name: 'Polarlicht', kurz: 'leuchtende Luft', typ: 'Leuchterscheinung in der hohen Erdatmosphäre', woche: 2, gruppe: 'Sonne und Weltraumwetter',
    svg: '<rect x="-30" y="-24" width="60" height="48" rx="8" fill="#232834"/><path d="M-26 6 q8 -26 16 -6 q8 -26 16 -4 q8 -24 18 -6" fill="none" stroke="#94d6bf" stroke-width="5" opacity=".8"/><path d="M-24 -4 q10 -18 20 -8 q10 -18 22 -6" fill="none" stroke="#e8937a" stroke-width="3" opacity=".55"/><path d="M-30 18 q12 -6 22 0 q14 -8 38 2 v8 h-60z" fill="#3a4050"/>',
    daten: [['Höhe', 'ca. 100–300 km'], ['Grün und Rot', 'Sauerstoff'], ['Blau-Violett', 'Stickstoff'], ['Auslöser', 'Teilchen von der Sonne, v. a. nach CMEs']],
    besonders: 'Im Mai 2024 sorgte der stärkste geomagnetische Sturm seit über 20 Jahren für Polarlichter bis weit in den Süden – auch überall in Deutschland.' },
  { key: 'heliosphaere', lektion: 'w2-l4', name: 'Heliosphäre', kurz: 'Blase des Sonnenwinds', typ: 'Einflussbereich des Sonnenwinds', woche: 2, gruppe: 'Sonne und Weltraumwetter',
    svg: '<ellipse cx="4" rx="30" ry="22" fill="#8fb7e6" opacity=".18"/><ellipse cx="4" rx="30" ry="22" fill="none" stroke="#8fb7e6" stroke-dasharray="3 3"/><circle cx="-6" r="5" fill="#f3c96b"/><circle cx="-6" r="10" fill="none" stroke="#fff" stroke-opacity=".25"/><circle cx="-6" r="15" fill="none" stroke="#fff" stroke-opacity=".15"/>',
    daten: [['Sonnenwind', '400–800 km/s'], ['Rand (Heliopause)', 'ca. 120 AE'], ['Voyager 1 hinaus', '2012, bei ca. 121 AE'], ['Voyager 2 hinaus', '2018, bei ca. 119 AE']],
    besonders: 'Der Sonnenwind bläst eine riesige Blase in das Gas zwischen den Sternen. Sie schützt das Sonnensystem teilweise vor energiereicher kosmischer Strahlung.' },
  { key: 'parker', lektion: 'w2-l2', name: 'Parker Solar Probe', kurz: 'Sonde in der Korona', typ: 'Raumsonde der NASA', woche: 2, gruppe: 'Raumfahrt',
    svg: '<circle cx="-22" cy="0" r="10" fill="#f3c96b" opacity=".6"/><rect x="-8" y="-14" width="5" height="28" rx="2" fill="#eceef3"/><path d="M-3 -6 h16 l6 6 l-6 6 h-16z" fill="#a4abba"/><line x1="8" y1="-6" x2="8" y2="-18" stroke="#8fb7e6" stroke-width="2"/><line x1="8" y1="6" x2="8" y2="18" stroke="#8fb7e6" stroke-width="2"/>',
    daten: [['Start', '12. August 2018'], ['Nächster Abstand', '6,1 Mio. km von der Oberfläche'], ['Höchsttempo', 'ca. 692.000 km/h'], ['Hitzeschild', 'fast 1.000 °C'], ['Status', 'Mission bis 2029 verlängert (Stand Ende 2026)']],
    besonders: 'Am 24. Dezember 2024 flog sie so nah an der Sonne vorbei wie nichts Menschengemachtes vor ihr – und war dabei das schnellste je gebaute Objekt.' },
  { key: 'scheibe', lektion: 'w2-l5', name: 'Protoplanetare Scheibe', kurz: 'Kinderstube der Planeten', typ: 'Gas- und Staubscheibe um einen jungen Stern', woche: 2, gruppe: 'Sterne und Sternreste',
    svg: '<ellipse rx="30" ry="10" fill="#c9a27a" opacity=".35"/><ellipse rx="22" ry="7.3" fill="none" stroke="#1c2029" stroke-width="1.6" opacity=".7"/><ellipse rx="13" ry="4.3" fill="none" stroke="#1c2029" stroke-width="1.2" opacity=".6"/><circle r="4.5" fill="#f3c96b"/>',
    daten: [['Unser Sonnensystem', 'vor ca. 4,6 Mrd. Jahren'], ['Schneegrenze', 'ca. 3–5 AE'], ['Berühmtes Beispiel', 'HL Tauri (ALMA, 2014), ca. 450 Lj']],
    besonders: 'Aus solchen Scheiben entstehen Planeten. Dunkle Ringlücken in Bildern wie dem von HL Tauri zeigen vermutlich, wo junge Planeten ihre Bahn freiräumen.' }
];

App.addCourse(KOSMOS);
}
