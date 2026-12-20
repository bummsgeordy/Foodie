
## Startseite und Leseansicht

Die Startseite enthält das Programm direkt nach dem lesbaren HTML. So hängt ihr Start von keinem weiteren Skriptabruf ab. Für direkte Einstiege in die Fachseiten gibt es dieselben Bytes als gemeinsame Datei `foodie.js`. Fehlt sie, führt „Interaktive Ansicht öffnen“ zum passenden Ziel über die Startseite. Ein solcher Wechsel erfolgt erst auf Wunsch. Bei ganz abgeschaltetem JavaScript bleiben über `reading.cjs` kurze Kapiteleinführungen, Links zu weiteren Seiten und Quellen erreichbar. In der Leseansicht sind die Werte statische Beispiele.

Der Offline-Installer speichert das Programm aus der schon geprüften Startseite zusätzlich unter der gemeinsamen Skriptadresse. `src/app/build.cjs` ermittelt die Bytepositionen. Vor dem Speichern muss auch die separate Prüfsumme stimmen. Die Anwendung wird beim Aufruf nur einmal gestartet. Manuelle Änderungen an den generierten Dateien würden die Übereinstimmung aufheben.

Die komplette App wird auch beim ersten Einstieg über ein einzelnes Rezept gespeichert. Jedes Verzeichnis aus `src/kueche/adressen.json` hat einen gemeinsamen Cache-Eintrag für die Kurzadresse und `index.html`. Die zugehörigen Illustrationen gehören ebenfalls zum geprüften Paket. Beim Wechsel der Version bleiben Anfragen nach ausdrücklich anders versioniertem JavaScript und CSS dem Netzwerk überlassen.

Nach dem Build prüfen `node src/app/test.cjs webkit` und `node src/app/test.cjs chromium` den Einstieg über ein Rezept, die App-Hilfe, alle Seiten und Rezeptbilder sowie den Kochmodus. Die Tests starten einen eigenen lokalen Server und schalten ihn nach der Installation ab. Mit `FOODIE_TEST_URL` verwenden sie einen vorhandenen Server. Dann simuliert nur Chromium den Offline-Betrieb.

`node src/app/start-test.cjs webkit` und `node src/app/start-test.cjs chromium` prüfen am Testserver unter anderem einen blockierten Skriptabruf, fehlenden Zugriff auf optionale Browserfunktionen, das Entfernen der Teilen-Schaltfläche und den Ausfall von JavaScript. Diese Simulationen ersetzen keinen Test mit einem konkreten Inhaltsblocker auf dem Gerät.
