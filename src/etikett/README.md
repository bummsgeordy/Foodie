# Nährwerte und Zutaten verstehen

Der Seitenbau verwendet `build.cjs`. Leitfaden und Erklärungen stehen in `inhalt.html` und `hintergrund.html`. Styles und Bedienung sind auf `#etikettenTool` beschränkt. Der Einstieg `window.foodieEtikett(part)` öffnet beim direkten Aufruf einer Detailfrage den zugehörigen Text. Die Navigation und die Bildlaufposition verwaltet Foodie.

Die Produkttabelle ist sofort sichtbar. Ihre Zeilenüberschriften wechseln den Nährwert für den Vergleich. Für eigene Angaben bleiben alle Eingabemöglichkeiten zur Auswahl. Die Erläuterung zur Zutatenreihenfolge und die verwendeten Zutaten sind auch auf kleinen Bildschirmen von Anfang an lesbar. Die ausführlichen Regeltexte stehen im Abschnitt „Regeln und Quellen“.

## Daten und Rechenweg

In `paare.json` stehen die sechs Herstellerbeispiele je 100 g oder 100 ml. Das Kochbuch liest dieselbe Datei. Die Reihenfolge der Paare und Produkte bestimmt die Zuordnung zu den Rezepten und Kennungen in `tool.js` und `../kueche/build.cjs`. Bei einem Wechsel auch die erklärenden Texte und das Tofu-Beispiel abgleichen.

- Nur ein ausdrücklich ausgewähltes Herstellerprodukt und die Zahl für eine Portion gehen über den Rezeptlink weiter. Eigene Produktangaben bleiben im aktuellen Tab und werden mit dem Neuladen verworfen.
- Die Umrechnung erfolgt aus dem deklarierten Wert mal Menge geteilt durch 100. Gramm und Milliliter bleiben getrennt. Unbekannte Werte, deklarierte Null und Obergrenzen werden unterschiedlich behandelt. Obergrenzen werden für die Anzeige nach oben gerundet und nicht als exakte Werte voneinander abgezogen.
- Der Vergleich verwendet die EU-Referenzmengen für erwachsene Personen. Die Einordnung anhand von DGE und WHO ist davon getrennt. Salz und Natrium werden aus einer einzigen Eingabe berechnet.
- Bei Alpro ohne Zucker nennt die auslesbare Herstellerseite 120 mg Calcium und eine abweichende Prozentzahl. Maßgeblich für die Rechnung sind die 120 mg je 100 ml und der EU-Bezugswert von 800 mg. Eine Aussage über den Aufdruck auf einer bestimmten Packung ist damit nicht möglich.

## Quellenprüfung am 19. Dezember 2026

Fragestellung war, welche Angaben deutscher Packungen gesunde Erwachsene auf ihre Portion übertragen können und wie sich die Einordnung auf dem Etikett von den Empfehlungen für den Alltag unterscheidet. Gezielte Prüfung der Originalquellen, keine systematische Studienübersicht. Einzelne Aussagen verweisen im Tool direkt auf die jeweiligen Dokumente und Tabellen.

- EU-Lebensmittelinformationsverordnung 1169/2011 in der konsolidierten Fassung vom 1. April 2025, u. a. Art. 18, 21, 22 und 30–34, Anhänge I, II, VII, VIII, XIII–XV. Überprüft wurden insbesondere Gewichtsreihenfolge, Mengenkennzeichnung, Natrium, Referenzmengen und Brennwertfaktoren. Ergänzend LMIDV, EU-Leitfaden zu Rundung und Toleranzen, EU-Kommission zu Werbeangaben, BfR zu unbeabsichtigten Allergeneinträgen und EFSA zu Verbrauchsdatum und Mindesthaltbarkeit.
- DGE-Referenzwerte für Protein, Fett, Kohlenhydrate, Ballaststoffe und Calcium sowie FAQ zu Speisesalz und Pflanzendrinks. WHO „Healthy diet“ zu freien Zuckern, Fettqualität und Salz. Tageswerte sind allgemeine Orientierungen für gesunde Erwachsene.
- Herstellerproduktseiten von Kikkoman, Alpro, Arla und Taifun. Produktdeklarationen enthalten gerundete Durchschnittswerte. Sie können sich bei Rezepturwechseln ändern. Neu prüfen bei abweichenden Angaben auf der Packung, Rechtsänderungen oder aktualisierten Empfehlungen.

## Modulprüfung

Mit installiertem Playwright und zugehörigen Browsern aus diesem Verzeichnis `node test.cjs webkit` und `node test.cjs chromium` starten. Ein abweichender Chromium-Pfad kann über `CHROMIUM_PATH` gesetzt werden. Der Test verwendet die bestehende `foodie.css` und bettet den Modulstand separat ein. Er prüft 15 Breiten, die vier Ansichten, Umrechnung, fehlende Angaben, Grenzwerte, die drei Rezeptlinks und die Direktansicht einer Erläuterung. Die tatsächliche Navigation auf der gesamten Website ist im integrierten Build separat zu prüfen.
