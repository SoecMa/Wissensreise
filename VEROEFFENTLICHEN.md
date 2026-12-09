# Neue Kern-Version freigeben

Der Kern wird in der Ursprungs-App weiterentwickelt und dann hierher übertragen.

1. Änderungen nach `kern/` übernehmen (`index.html`, `leitfaden.md`). Im Leitfaden keine persönlichen Angaben – die gehören in `meine-regeln.md` der eigenen App.
2. `KERN_VERSION` in `kern/index.html` und `version` in `kern/version.json` gemeinsam erhöhen; `aenderungen` ergänzen.
3. Regeln für Kompatibilität (siehe Kern-Leitfaden, „Kern-Updates“): IDs und Feldnamen nie ändern; neue Felder ohne `S.v` zu erhöhen; Format-Umstellung nur über `KV` + neues `MIGR[n]`, nie bestehende ändern.
4. Testen: `werkzeuge/selbsttest.py` gegen eine App mit Beispielkursen und einen Probestand; zusätzlich frisches Gerät, zwei Geräte gleichzeitig, Sicherung einspielen, Umstellung von der vorigen Version.
5. Vor dem Pushen nach privaten Daten suchen (Namen, Trigger-IDs, Artefakt-Slugs, E-Mail-Adressen).
6. Auf `main` committen, dann `stabil` auf diesen Stand bringen und taggen (`v1.1.0` …).
