
## Startseite und Leseansicht

Alle Seiten laden `foodie.js` über dieselbe versionierte Adresse mit `defer`. Die Startseite enthält weiterhin lesbares HTML, die Navigation, Kapiteleinführungen und Quellen. Bei deaktiviertem JavaScript oder blockiertem Programm bleiben die Leseansichten und das Menü nutzbar. Die Werte in dieser Ansicht sind statische Beispiele. Sobald die Programmdatei wieder verfügbar ist, lädt „Erneut laden“ die aktuelle Seite auf Wunsch mit derselben Adresse, den Parametern und dem gewählten Abschnitt. Es gibt keine automatische Wiederholung.

Der Offline-Installer speichert `foodie.js` wie die übrigen App-Dateien. Für die versionierten Programm- und Stildateien kann er den HTTP-Cache nutzen. Er vergleicht jede Datei mit der erwarteten Prüfsumme, bevor er eine neue Version freigibt. Die Absicherung der Navigation für Browsererweiterungen greift auf allen Einstiegsseiten.

Die komplette App wird auch beim ersten Einstieg über ein einzelnes Rezept gespeichert. Jedes Verzeichnis aus `src/kueche/adressen.json` hat einen gemeinsamen Cache-Eintrag für die Kurzadresse und `index.html`. Die zugehörigen Illustrationen gehören ebenfalls zum geprüften Paket. Beim Wechsel der Version bleiben Anfragen nach ausdrücklich anders versioniertem JavaScript und CSS dem Netzwerk überlassen.

Nach dem Build prüfen `node src/app/test.cjs webkit` und `node src/app/test.cjs chromium` den Einstieg über ein Rezept, die App-Hilfe, alle Seiten und Rezeptbilder sowie den Kochmodus. Die Tests starten einen eigenen lokalen Server und schalten ihn nach der Installation ab. Mit `FOODIE_TEST_URL` verwenden sie einen vorhandenen Server. Dann simuliert nur Chromium den Offline-Betrieb.

`node src/app/start-test.cjs webkit` und `node src/app/start-test.cjs chromium` prüfen am Testserver unter anderem einen blockierten Skriptabruf, fehlenden Zugriff auf optionale Browserfunktionen, das Entfernen der Teilen-Schaltfläche und den Ausfall von JavaScript. Diese Simulationen ersetzen keinen Test mit einem konkreten Inhaltsblocker auf dem Gerät.
