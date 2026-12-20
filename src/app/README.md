
## Startseite und Leseansicht

Die Startseite enthält das Programm direkt nach dem lesbaren HTML. So hängt ihr Start von keinem weiteren Skriptabruf ab. Für direkte Einstiege in die Fachseiten gibt es dieselben Bytes als gemeinsame Datei `foodie.js`. Fehlt sie, führt „Interaktive Ansicht öffnen“ zum passenden Ziel über die Startseite. Ein solcher Wechsel erfolgt erst auf Wunsch. Bei ganz abgeschaltetem JavaScript bleiben über `reading.cjs` kurze Kapiteleinführungen, Links zu weiteren Seiten und Quellen erreichbar. In der Leseansicht sind die Werte statische Beispiele.

Der Offline-Installer speichert das Programm aus der schon geprüften Startseite zusätzlich unter der gemeinsamen Skriptadresse. `src/app/build.cjs` ermittelt die Bytepositionen. Vor dem Speichern muss auch die separate Prüfsumme stimmen. Die Anwendung wird beim Aufruf nur einmal gestartet. Manuelle Änderungen an den generierten Dateien würden die Übereinstimmung aufheben.

`node src/app/start-test.cjs webkit` und `node src/app/start-test.cjs chromium` prüfen am Testserver unter anderem einen blockierten Skriptabruf, fehlenden Zugriff auf optionale Browserfunktionen, das Entfernen der Teilen-Schaltfläche und den Ausfall von JavaScript. Diese Simulationen ersetzen keinen Test mit einem konkreten Inhaltsblocker auf dem Gerät.
