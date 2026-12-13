---
name: wissensreise-einrichten
description: Richtet die Lern-App „Wissensreise“ als eigenes Claude-Artefakt ein – mit nächtlicher Aufgabe, die aus eigenen Fragen Kurse baut. Verwenden, wenn jemand die Wissensreise / Lernapp einrichten, installieren oder neu aufsetzen möchte.
---

# Wissensreise einrichten

Die Wissensreise ist eine mobile Lern-App als Claude-Artefakt. Kurse entstehen aus den Fragen des Nutzers; eine nächtliche geplante Aufgabe baut Woche für Woche weiter, prüft Fakten und Optik. Der Kern (App, Regeln, Vorlagen) kommt aus dem Repository **https://github.com/SoecMa/Wissensreise**, Zweig **`main`**. Alles Persönliche (Kurse, Fortschritt, Fragen, eigene Regeln) bleibt im eigenen Artefakt und wird von Kern-Updates nie angefasst.

Sprache mit dem Nutzer: Deutsch, kurz und freundlich.

## Voraussetzungen prüfen
- Werkzeuge für Artefakte (`publish_files`, `declare_capabilities`, `list_files`) und für geplante Aufgaben (`create_trigger`) müssen verfügbar sein (ggf. per ToolSearch laden). Fehlt eins, dem Nutzer sagen, was fehlt, und abbrechen.
- Repository holen: `git clone --depth 1 -b main https://github.com/SoecMa/Wissensreise /tmp/wissensreise`. Klappt das nicht, die Dateien über `raw.githubusercontent.com/SoecMa/Wissensreise/main/<pfad>` laden.

## 1. Kurz nachfragen (eine Frage-Runde)
- Wie soll die App heißen? (Standard „Wissensreise“)
- Bedienhand: rechts oder links?
- Für wen / wie lernen? (z. B. Vorwissen, wie viel Zeit pro Einheit, Ton)
- Was ist dir wichtig, was magst du nicht? (optional)
- Beispielkurse übernehmen? „Kosmos“ (Weltall, Wissenskurs) und/oder „Morsen lernen“ (Übungstrainer) – beide oder keiner.
- Uhrzeit der nächtlichen Aufgabe (Standard 3:41; nicht zur vollen Stunde).

## 2. App-Ordner zusammenstellen (lokal, z. B. /tmp/app)
| Ziel im Artefakt | Quelle im Repo |
|---|---|
| `index.html` | `kern/index.html` |
| `content/kern/leitfaden.md` | `kern/leitfaden.md` |
| `content/kern/version.json` | `kern/version.json` |
| `content/kern/beispiele/…` | alles aus `beispiele/` (immer, auch ohne Beispielkurse) |
| `content/leitfaden.md` | `vorlagen/leitfaden.md` |
| `content/meine-regeln.md` | `vorlagen/meine-regeln.md` – Platzhalter mit den Antworten füllen; Bedienhand als Satz eintragen |
| `content/eigene.css` | `vorlagen/eigene.css` |
| `content/konfig.js` | `vorlagen/konfig.js` – `{{NAME}}`, `{{UHRZEIT}}` füllen, `{{TRIGGER_ID}}` vorerst leer lassen |
| `content/kurse.js` | `vorlagen/kurse.js` – `{{EINTRAEGE}}` mit den gewählten Kursen füllen, z. B. `  { id: 'kosmos', file: 'content/kosmos/kurs.js' },` und `  { id: 'morse', file: 'content/morse/kurs.js' }`; ohne Beispielkurse leer lassen |
| Kosmos (falls gewählt) | `beispiele/kosmos/kurs.js` → `content/kosmos/kurs.js`, `woche-01.js` → `content/kosmos/woche-01.js`, `regeln.md` → `content/regeln/kosmos.md` |
| Morse (falls gewählt) | `beispiele/morse/kurs.js`, `woche-01.js`, `titelbild.js` → `content/morse/…`, `regeln.md` → `content/regeln/morse.md` |

Prüfen: `index.html` beginnt mit `<!DOCTYPE html>`; jede JS-Datei außerhalb von `content/kern/beispiele/` besteht `node --check` (die Quelldateien der Vorlagen sind Bauvorlagen mit Platzhaltern).

## 3. Artefakt anlegen
1. Mit `publish_files` ein **neues** Artefakt erstellen (Titel = App-Name, Icon „book“), alle Dateien aus dem Ordner.
2. Mit `declare_capabilities` die Fähigkeiten aus `setup/faehigkeiten.json` setzen (Datenbank, Herunterladen, Start-Knopf für die nächtliche Aufgabe). Wird der `mcp`-Teil abgelehnt (Server nicht vorhanden), ohne ihn deklarieren – dann fehlt nur der Knopf „Jetzt prüfen“.
3. Slug und URL notieren.

## 4. Nächtliche Aufgabe anlegen
1. Prompt aus `setup/aufgabe.md` (unterhalb der Linie) nehmen, `{{SLUG}}`, `{{URL}}`, `{{NAME}}` ersetzen.
2. `create_trigger` mit diesem Prompt, täglicher Uhrzeit in der Zeitzone des Nutzers (`CRON_TZ=…`), Name „<App-Name>: Fragen, Wochen & Kurse“.
3. Die Trigger-ID in `content/konfig.js` eintragen und nur diese Datei erneut veröffentlichen.
4. Nach dem Veröffentlichen mit `list_files` die sha256 von `index.html`, `content/kern/leitfaden.md`, `content/kern/version.json` lesen und als `content/kern/installiert.json` (`{"version": "<aus version.json>", "dateien": {pfad: sha256}}`) veröffentlichen.

## 5. Dem Nutzer erklären (kurz)
- Link zur App; am besten auf dem Handy öffnen.
- Unter **Fragen** einfach fragen, was man lernen will – große Fragen werden zu Kursvorschlägen, die man annimmt; der nächtliche Lauf baut dann.
- **Einstellungen** (Bedienhand, Schrift) und **Sicherung** (Herunterladen/Einspielen) unten in der Kursübersicht. Ab und zu eine Sicherung herunterladen.
- Kleine Optik-Wünsche gehören in `content/eigene.css`, persönliche Regeln in `content/meine-regeln.md` – beides bleibt bei Kern-Updates erhalten. Fehler im Kern bitte an den Herausgeber des Repos melden. Wünsche, die nur über den Kern gingen, setzt Claude erst nach einer Warnung und ausdrücklicher Bestätigung um – danach kommen Kern-Updates nur noch nach Rückfrage.
- Die nächtliche Aufgabe übernimmt neue Kern-Versionen automatisch (mit Sicherung und Selbsttest) und schreibt das in ihre Zusammenfassung.

## Grenzen
- Niemals Daten eines anderen Artefakts lesen oder kopieren.
- Keine persönlichen Daten in das Repository schreiben.
