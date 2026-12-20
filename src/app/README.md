# Foodie offline

Der erste Besuch über HTTPS oder localhost lädt den öffentlichen Inhalt in den Cache des Browsers. Im Dialog unter „Mehr“ wird „Offline bereit“ erst nach erfolgreicher Installation und Bestandsprüfung angezeigt. Eine installierte App kann einen eigenen Speicher haben. Deshalb auch dort zunächst online öffnen. Externe Quellen werden beim Offline-Speichern nicht aufgerufen. Nutzereingaben und Adressparameter landen nicht im Offline-Paket. Der Browser kann Daten bei Platzmangel löschen. [Speicherschutz](https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist) ist optional und wird nur auf Wunsch angefragt.

## Installation

Der kleine Ersthinweis lässt sich schließen. Die Anleitung bleibt unter „Mehr“ erreichbar. Die Browsererkennung schlägt eine Anleitung vor. Alle Varianten sind auch von Hand wählbar. Wo der Browser einen nativen Installationsdialog anbietet, erscheint im Dialog ein eigener Knopf. Die Installation löst der Nutzer selbst aus.

- Apple beschreibt [die Installation auf dem iPhone](https://support.apple.com/de-de/guide/iphone/iphea86e5236/ios) und [das Hinzufügen zum Dock in Safari ab macOS Sonoma](https://support.apple.com/de-de/104996).
- Google dokumentiert [Chrome auf Android](https://support.google.com/chrome/answer/9658361?co=GENIE.Platform%3DAndroid&hl=de) und [Chrome am Computer](https://support.google.com/chrome/answer/9658361?hl=de). Microsoft erklärt [Web-Apps in Edge](https://support.microsoft.com/de-de/edge/install-manage-or-uninstall-apps-in-microsoft-edge).

## Pflege und Prüfung

- `npm run build` erzeugt zu allen öffentlichen Seiten, Laufzeitdaten, Bildern, Stilen und Skripten SHA-256-Prüfsummen. `sw.js` enthält genau diese Liste. Bei neuen Formaten die Liste in `build.cjs` erweitern. Apps anderer Projekte und deren Speicher bleiben unberührt.
- Die Version hängt von den Inhalten und vom Worker ab. Ein unvollständiges Update wird verworfen. Die [Aktivierung des Service Workers](https://web.dev/articles/service-worker-lifecycle) wartet, bis alle zugehörigen Tabs geschlossen sind oder jemand das Neuladen bestätigt. Offene Tabs werden nie von außen neu geladen. Timer sind tabgebunden und enden beim Neuladen.
- Steht eine neue Version bereit, zeigt Foodie einen Hinweis. Im Vordergrund wird stündlich, nach erneuter Verbindung und bei Rückkehr in den Tab nach mindestens 15 Minuten geprüft. Unter „Mehr“ kannst du die Prüfung selbst starten.
- `node src/app/icons.cjs` rendert das vorhandene Blatt aus `foodie.in` in die PNG-Dateien für das Manifest und Apple. Bei geändertem Logo vor dem Build ausführen.
- Zum Testen Playwright mit Chromium und WebKit bereitstellen, im Projektordner `python3 -m http.server 8481 --bind 127.0.0.1` starten und jeweils `node src/app/test.cjs chromium` sowie `node src/app/test.cjs webkit` ausführen. `FOODIE_TEST_URL` setzt ein anderes Ziel. Lokal nutzt WebKit einen eigenen Testserver, der nach dem Laden abgeschaltet wird. Chromium trennt die Verbindung über den Browserkontext. Die Installation auf einem echten Gerät bleibt eine eigene Prüfung.
