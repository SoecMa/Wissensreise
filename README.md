# Wissensreise

Eine mobile Lern-App als Claude-Artefakt: Du stellst Fragen, Claude macht daraus Kurse mit Lektionen, Schaubildern, Animationen, Karteikarten, Quiz und Lexikon – und baut jede Nacht weiter. Alles auf Deutsch.

## Einrichten
1. Den Skill `skill/wissensreise-einrichten/` in Claude hinzufügen (oder Claude bitten: „Richte mir die Wissensreise aus https://github.com/SoecMa/Wissensreise ein“).
2. Claude stellt ein paar Fragen (Name, Bedienhand, Beispielkurse, Uhrzeit), legt dein eigenes Artefakt und eine nächtliche Aufgabe an.
3. App auf dem Handy öffnen und unter **Fragen** loslegen.

Voraussetzung: ein Claude-Konto, in dem Artefakte mit Datenbank und geplante Aufgaben verfügbar sind.

## Was wo liegt
| Ordner | Inhalt |
|---|---|
| `kern/` | die App (`index.html`), der Kern-Leitfaden mit allen Regeln für den nächtlichen Lauf, die Versionsdatei |
| `beispiele/` | Vorlagen als Qualitätsmaßstab: Kosmos Woche 1 (Wissenskurs), Morsen Woche 1 (Übungskurs mit SVG-Titelbild), Klima-Titelbild (Canvas, mit Bauskripten) |
| `vorlagen/` | Startdateien für eine neue App (Konfiguration, eigene Regeln, eigene CSS, Kursliste) |
| `setup/` | Prompt der nächtlichen Aufgabe und die Fähigkeiten des Artefakts |
| `werkzeuge/selbsttest.py` | Selbsttest vor jedem Kern-Update (lokal, mit nachgebauter Datenbank) |
| `skill/` | der Einrichtungs-Skill |

## Deins bleibt deins
In deinem Artefakt gehören dir: alle Kurse, `content/regeln/`, `content/meine-regeln.md`, `content/eigene.css`, `content/konfig.js` und die Datenbank (Fortschritt, Fragen, Sicherungen). Kern-Updates ersetzen nur `index.html` und `content/kern/…` – mit Sicherung vorher und Selbsttest. Hast du am Kern selbst etwas geändert, fragt der Lauf nach, statt zu überschreiben.

Sicherungen: In der App unter „Sicherung …“ herunterladen und einspielen. Zusätzlich sichert die App täglich automatisch, und jeder nächtliche Lauf sichert vor seiner ersten Änderung.

## Zweige
- `main` – nur freigegebene Versionen (mit Tag `v1.0.0`, `v1.1.0` …); daraus holen sich alle App-Kopien ihre Updates.
- `entwicklung` – Arbeitsstand zum Testen. Kommt erst nach `main`, wenn es freigegeben wird.

Neue Kern-Versionen freigeben: siehe `VEROEFFENTLICHEN.md`.
