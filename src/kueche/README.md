# Kochbuch

Die Seite „Rezepte mit Kochmodus“ wird mit der Foodie-Website gebaut. Die 31 Rezepte setzen sich aus sieben eigenständigen Varianten der geteilten Vorlagen, fünf weiteren Entwürfen aus der ersten Rezeptvorschau, vier Alltagsgerichten und 15 Varianten der bisherigen Hauptgerichte zusammen. Der glasierte Tempeh zählt nur einmal.

## Pflege

- `sesam.json` und `vorlagen.json` enthalten sechs Gerichte nach den geteilten Vorlagen. Der glasierte Tempeh sowie 24 weitere Gerichte stehen in `bekannt.json`. Herkunft und Überarbeitungen sind beim Gericht verlinkt. Die Rezeptzeiten und Ausbeuten sind Schätzungen und brauchen einen Küchentest.
- Ein Ablauf hat sechs Schritte. Drei Vorbereitungen beginnen eigenständig, anschließend werden die erste und die beiden anderen getrennt weiterverarbeitet. Beim Anrichten treffen beide Zweige zusammen. Die Schlüssel bezeichnen die Position im Diagramm. Die sichtbaren Titel, Zeiten, Bilder, Arbeitsschritte und Abhängigkeiten stehen im Datensatz. Bei mehreren Einsätzen einer Zutat sind die jeweiligen Teilmengen einzutragen.
- Pro Zutatenzeile werden die ID als Text, die Menge je Person in g oder ml, die Kurzbezeichnung und optional weitere IDs mit gleicher Einheit hinterlegt. Menüvarianten mit `family` und `variant` werden im Test gegen die bisherigen Rezeptmengen geprüft.
- Der Preis des verbrauchten Anteils nutzt die Foodie-Grundpreise und berücksichtigt eigene Eingaben. Zusätzliche Lebensmittel und Belege stehen in `zusatz.json`, `sesam-zutaten.json`, `preise.json` sowie im [Etikettenmodul](../etikett/). Die tatsächliche Packung und der aktuelle örtliche Preis können abweichen. Zum Beispiel verwendet die Schätzung für reines Sesamöl 93 g pro 100 ml nach deklarierter Fettmenge. Maßgeblich ist im Zweifel das gewogene Produkt. Für Tempeh dient der zusätzliche BLV-Datensatz als Nährwertquelle, für Preis und Klima die vorhandene Tempeh-Zuordnung.
- Klimawerte nutzen das deutsche [ifeu-Modell](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf) wie die bisherigen Hauptgerichte. Ergänzend Rotkohl, frisch (Tabelle 1, Nr. 59), Trockennudeln (Tabelle 4, Nr. 16) und Sojadrink (Tabelle 2, Nr. 24, Näherung 1 kg/l). Keine Ergänzung durch Werte mit anderen Systemgrenzen. Bei Lücken sind nur Teilsummen möglich. Eine Differenz wird nur angeboten, wenn die unbekannten Beiträge identisch sind.
- Ziele dienen dem Durchrechnen eigener Beispiele. Nicht zur Therapieplanung. Bei Änderungen der Packungen, der zugrunde liegenden Daten oder der Referenzwerte die entsprechenden Zusammenhänge erneut prüfen. Zeitpunkt der Prüfung war der 19. Dezember 2026.

## Prüfung

Nach `npm run build` und `npm test` optional mit lokal installiertem Playwright und laufendem Testserver `node src/kueche/test.cjs webkit` und `node src/kueche/test.cjs chromium` aufrufen. Standard ist http://127.0.0.1:8481/. Der Server ist über `FOODIE_TEST_URL` und ein eigener Chromium-Pfad über `CHROMIUM_PATH` wählbar. Geprüft werden sieben Breiten, die Rezeptabläufe, die Übernahme aus den Etiketten, die Einkaufsliste, Bedienelemente, zwei parallele Timer und Rückkehr im selben Tab.
