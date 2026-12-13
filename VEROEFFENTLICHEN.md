# Neue Kern-Version freigeben

Der Kern wird in der Ursprungs-App weiterentwickelt und dann hierher übertragen – zuerst nach `entwicklung`. Nach `main` kommt nur, was freigegeben wird.

1. Auf `entwicklung`: Änderungen nach `kern/` übernehmen (`index.html`, `leitfaden.md`). Im Leitfaden keine persönlichen Angaben – die gehören in `meine-regeln.md` der eigenen App.
2. Erst bei der Freigabe: `KERN_VERSION` in `kern/index.html` und `version` in `kern/version.json` gemeinsam erhöhen; `aenderungen` ergänzen.
3. Regeln für Kompatibilität (siehe Kern-Leitfaden, „Kern-Updates“): IDs und Feldnamen nie ändern; neue Felder ohne `S.v` zu erhöhen; Format-Umstellung nur über `KV` + neues `MIGR[n]`, nie bestehende ändern.
4. Testen: `werkzeuge/selbsttest.py` gegen eine App mit Beispielkursen und einen Probestand; zusätzlich frisches Gerät, zwei Geräte gleichzeitig, Sicherung einspielen, Umstellung von der vorigen Version.
5. Vor dem Pushen nach privaten Daten suchen (Namen, Trigger-IDs, Artefakt-Slugs, E-Mail-Adressen).
6. Freigeben: `entwicklung` nach `main` übernehmen (`git checkout main && git merge --ff-only entwicklung`), taggen (`git tag v1.1.0`) und beides pushen.

Versionsnummern: 1.0.**1** = Fehlerkorrektur, 1.**1**.0 = neue Funktion, **2**.0.0 = geändertes Speicherformat (mit Umstellung über `MIGR`).
