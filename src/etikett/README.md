# Nährwerte und Zutaten verstehen

## Portionen und Präparate

[alltag.json](alltag.json) enthält die datierten Produktbeispiele mit ihren Originalseiten. Eine geänderte Produktseite belegt keine rückwirkende Rezepturänderung. Bei einem Konflikt beide Fassungen dokumentieren und den Rechenstand im Beispiel klar ausweisen. Unbekannte Mengen bleiben leer. Die Beispiele sind keine vollständigen Nährstoffprofile für den Tagesplan.

[rechnen.cjs](rechnen.cjs) verwendet Materia für Portionsbeiträge und die Umrechnung von Vitamin D. Angaben für 1 und 5 ml bleiben getrennte Etikettwerte. Die Logik in [alltag.js](alltag.js) vergleicht direkt im Gerät. Die drei Ziele `#praeparate`, `#getraenke` und `#fleischersatz` sind auch offline nach dem ersten Laden ohne neue Datenabfrage nutzbar. Quellen und Sprünge zum Nährstoffatlas sind externe Links.

Nach `npm run build` prüft `npm test` auch die Beispiele. Mit Playwright und axe-core zusätzlich `node src/etikett/test.cjs chromium`, `node src/etikett/test.cjs webkit` sowie `node src/etikett/praxis-test.cjs` ausführen. Die fünf technischen Konfigurationen beinhalten zwei Browser und eine Ansicht mit vergrößerter Schrift. Der zweite Weg führt über die Bolognese mit 50 % Tausch zum Rezept und zum Ändern der Tagesportion. Das Ergebnis prüft die Bedienwege, keine Wahrnehmung durch Menschen.

## Lesehilfe und bestehende Vergleiche

Der Seitenbau verwendet `build.cjs`. Leitfaden und Erklärungen stehen in `inhalt.html` und `hintergrund.html`. Styles und Bedienung sind auf `#etikettenTool` beschränkt. Der Einstieg `window.foodieEtikett(part)` öffnet beim direkten Aufruf einer Detailfrage den zugehörigen Text. Die Navigation und die Bildlaufposition verwaltet Foodie.

„Etikett prüfen“ ist ein direktes Alltagsthema und der erste Praxistipp bei den Fragen unter „Wissen“. Das Musteretikett in `muster.html` erhält seine Zahlen bereits beim Seitenbau. Vier nummerierte Links führen zu den sichtbaren Erklärungen. Danach folgen Zutatenreihenfolge, Grenzen der Tabelle, Einkaufsbeispiele, Tageswerte sowie Regeln und Quellen.

Der Produktvergleich steht am Ende und ist über „Zum Vergleich“ direkt erreichbar. Er startet mit demselben Sojadrink und einem Glas von 200 ml. Die Reihenfolge der Schaltflächen bestimmt den Einstieg, die IDs bleiben fest mit den Produktpaaren und Rezeptvarianten verbunden. Die Zeilenüberschriften wechseln den Nährwert. Auf dem Handy erscheint die Erklärung direkt unter der ausgewählten Zeile. Eigene Produkte lassen sich weiterhin getrennt eingeben.

## Daten und Rechenweg

In `paare.json` stehen die sechs Herstellerbeispiele je 100 g oder 100 ml. Das Kochbuch liest dieselbe Datei. Die Reihenfolge der Paare und Produkte bestimmt die Zuordnung zu den Rezepten und Kennungen in `tool.js` und `../kueche/build.cjs`. Bei einem Wechsel auch die erklärenden Texte und das Tofu-Beispiel abgleichen.

- Nur ein ausdrücklich ausgewähltes Herstellerprodukt und die Zahl für eine Portion gehen über den Rezeptlink weiter. Eigene Produktangaben bleiben im aktuellen Tab und werden mit dem Neuladen verworfen.
- Die Umrechnung erfolgt aus dem deklarierten Wert mal Menge geteilt durch 100. Gramm und Milliliter bleiben getrennt. Unbekannte Werte, deklarierte Null und Obergrenzen werden unterschiedlich behandelt. Obergrenzen werden für die Anzeige nach oben gerundet und nicht als exakte Werte voneinander abgezogen.
- Der Vergleich verwendet die EU-Referenzmengen für erwachsene Personen. Die Einordnung anhand von DGE und WHO ist davon getrennt. Salz und Natrium werden aus einer einzigen Eingabe berechnet.
- Bei Alpro ohne Zucker nennt die auslesbare Herstellerseite 120 mg Calcium und eine abweichende Prozentzahl. Maßgeblich für die Rechnung sind die 120 mg je 100 ml und der EU-Bezugswert von 800 mg. Eine Aussage über den Aufdruck auf einer bestimmten Packung ist damit nicht möglich.

## Musteretikett geprüft am 27. Dezember 2026

- Die [EU-Lebensmittelinformationsverordnung](https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:02011R1169-20250401) legt u. a. Reihenfolge und Bezugsmenge fest (Art. 30–34, Anhänge XIII und XV). Für Zutaten und Allergene gelten insbesondere Art. 18, 21 und 22. Die [deutsche Kennzeichnungsübersicht des Bundesministeriums](https://multimedia.gsb.bund.de/BMLEH/LMgrafik/media/LM-KennzeichungDruckversion.pdf?__blob=publicationFile#page=4) erläutert die Nährwertangaben am Beispiel.
- [Alpro Sojadrink Original](https://www.alpro.com/de-de/products/drinks/soya-original-1l) liefert die deklarierten Durchschnittswerte. Das Muster zeigt einen Auszug. Gestaltung und Randnummern stammen von Foodie. Für Allergien und Rezepturänderungen zählt die aktuelle Packung. Bei einem Produktwechsel auch Zutaten, Allergene und Erläuterungen prüfen.
- 100 ml liefern laut Hersteller 39 kcal, 3 g Eiweiß, 2,5 g Zucker und 120 mg Calcium. Für ein Glas mit 200 ml ergeben sich 78 kcal, 6 g Eiweiß, 5 g Zucker und 240 mg Calcium. Das sind 30 % des EU-Etikettenbezugs von 800 mg bzw. 24 % des [DGE-Referenzwerts von 1.000 mg für Erwachsene](https://www.dge.de/wissenschaft/referenzwerte/calcium/). Der Anteil des zugesetzten Zuckers lässt sich aus dieser Angabe allein nicht ableiten.

## Quellenprüfung am 19. Dezember 2026

Fragestellung war, welche Angaben deutscher Packungen gesunde Erwachsene auf ihre Portion übertragen können und wie sich die Einordnung auf dem Etikett von den Empfehlungen für den Alltag unterscheidet. Gezielte Prüfung der Originalquellen, keine systematische Studienübersicht. Einzelne Aussagen verweisen im Tool direkt auf die jeweiligen Dokumente und Tabellen.

- EU-Lebensmittelinformationsverordnung 1169/2011 in der konsolidierten Fassung vom 1. April 2025, u. a. Art. 18, 21, 22 und 30–34, Anhänge I, II, VII, VIII, XIII–XV. Überprüft wurden insbesondere Gewichtsreihenfolge, Mengenkennzeichnung, Natrium, Referenzmengen und Brennwertfaktoren. Ergänzend LMIDV, EU-Leitfaden zu Rundung und Toleranzen, EU-Kommission zu Werbeangaben, BfR zu unbeabsichtigten Allergeneinträgen und EFSA zu Verbrauchsdatum und Mindesthaltbarkeit.
- DGE-Referenzwerte für Protein, Fett, Kohlenhydrate, Ballaststoffe und Calcium sowie FAQ zu Speisesalz und Pflanzendrinks. WHO „Healthy diet“ zu freien Zuckern, Fettqualität und Salz. Tageswerte sind allgemeine Orientierungen für gesunde Erwachsene.
- Herstellerproduktseiten von Kikkoman, Alpro, Arla und Taifun. Produktdeklarationen enthalten gerundete Durchschnittswerte. Sie können sich bei Rezepturwechseln ändern. Neu prüfen bei abweichenden Angaben auf der Packung, Rechtsänderungen oder aktualisierten Empfehlungen.

## Modulprüfung

Mit installiertem Playwright und zugehörigen Browsern aus diesem Verzeichnis `node test.cjs webkit` und `node test.cjs chromium` starten. Ein abweichender Chromium-Pfad kann über `CHROMIUM_PATH` gesetzt werden. Der Test verwendet die bestehende `foodie.css` und bettet den Modulstand separat ein. Er prüft 15 Breiten, die vier Ansichten, Umrechnung, fehlende Angaben, Grenzwerte, die drei Rezeptlinks und die Direktansicht einer Erläuterung. Die tatsächliche Navigation auf der gesamten Website ist im integrierten Build separat zu prüfen.
