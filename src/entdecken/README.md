# Foodie entdecken

Der Einstieg für Kinder und Jugendliche richtet sich besonders an 8- bis 14-Jährige. Die Startseite empfiehlt, bei „Wissen“ zu beginnen. Vom Körper über Lebensmittel bis zu Tieren und Klima ist der gesamte Lesetext ohne Umschalten erreichbar. Danach haben Kinder die Wahl zwischen Spielen, Ideen bei Hunger und der Pausenbox. Auch ein direkter Einstieg ist möglich. Die Ansichten haben eigene Sprungmarken und funktionieren mit „Zurück“. Eine angebrochene Pausenbox bleibt beim Wechsel im selben Dokument erhalten.

## Welche Datei macht was?

| Aufgabe | Quelle |
|---|---|
| Einstieg, Navigation, bisherige Direktlinks | `wege.in`, `wege.js`, `wege.css` |
| Körper, Lebensmittel, Klima, Quellen und 48 Bildtipps | `seite.in`, `gruppen.cjs`, `klima.in`, `wissen.js`, `design.css`, `entdecken.css` |
| Lebensmittel, Zutatensuche, Packhinweise | `lebensmittel.cjs`, `speisen.js` |
| Sechs Alltagssituationen und bebilderte Ideen | `alltag.in`, `ideen.cjs`, `hunger.js` |
| Box, Tipps, Packliste, Drucken | `alltag.in`, `boxideen.cjs`, `box.js`, `werkzeuge.css` |
| Gast und Tierplätze | `geschmack.js`, `tiere.in` |
| Garten, Paare, eigene Kombinationen | `spiele.in`, `garten.svg`, `spiele.js`, `spielideen.cjs`, `spiele.css`, `zusammen.js` |
| Geschmacksreise und Herkunft der Beispiele | `reise.cjs`, `reise.js` |
| Aufgeklappte Karte beim Drehen des Geräts in der richtigen Reihe halten | `tafeln.js` |
| Dialoge, Rückmeldungen, kurze Geräusche | `gemeinsam.js` |
| Lesetexte, Bilder und Daten einbinden | `bausteine.cjs`, `build.cjs` |

Der Build fügt die Vorlagen zusammen, holt die drei Beispiele für den Klimavergleich aus Materia und verkleinert die eingebettete Bedienlogik mit Terser. Der Lesetext und ein kleiner Grundbestand bleiben auch bei blockiertem Zusatzkatalog verfügbar. Die volle Auswahl steht in `entdecken-ideen.js`. Diese Datei und `entdecken.css` bekommen eigene Versionskennungen. Der Offline-Speicher prüft die Dateien und aktualisiert sie gemeinsam mit dem übrigen Projekt. Die früher verlinkte Wochenkarte ist nicht mehr Teil der Navigation oder der Offline-Installation. Die alte PDF-Adresse bleibt für bestehende Links erhalten.

## Lebensmittel entdecken

In `gruppen.cjs` stehen acht Küchengruppen mit 40 Untergruppen und 152 Beispielen. In `selection` wählt jede Gruppe sechs Einträge für die Leseansicht. Die Bilder und Namen sind schon im HTML sichtbar. Beim Antippen erscheinen ein kurzer Satz zu Geschmack und Nährstoffen sowie eine kleine Beobachtung oder ein Versuch. „Alle zeigen“ öffnet sämtliche Beispiele dieser Gruppe. Der Suchtext bleibt im geöffneten Dialog. Namen, gebräuchliche Alternativnamen, Untergruppen und der kurze Satz sind durchsuchbar. Die ausführliche Ansicht braucht keine weiteren Klicks auf einzelne Lebensmittel.

`pic` ist die Bildnummer im Raster aus `bausteine.cjs`. Die sechs Dateien `bilder/entdecken-atlas-*.webp` belegen 200 bis 295, jeweils vier Zeilen mit vier Motiven. Bei neuen Einträgen die Zuordnung unbedingt im Browser prüfen. `code` und `field` dienen der redaktionellen Kontrolle und gelangen nicht in den ausgelieferten Katalog.

Prüfstand 31.12.2026 für allgemeine Lebensmittelkunde. 150 Beispiele sind mit dem [Bundeslebensmittelschlüssel 4.0](https://www.mri.bund.de/de/institute/ernaehrungsverhalten/forschungsbereiche/bundeslebensmittelschluessel-bls/) des Max Rubner-Instituts (2025) abgeglichen. Der BLS beschreibt typische Lebensmittel und teilweise Obergruppen wie gekochte Linsen. Bei [Tempeh](https://www.bzfe.de/presse/pressemeldungen-archiv-2024-und-frueher/tempeh-in-der-kueche) und [Lupinen](https://www.bzfe.de/kueche-und-alltag/vom-acker-bis-zum-teller/huelsenfruechte/huelsenfruechte-gesundheit-und-umwelt) dient das Bundeszentrum für Ernährung als Beleg. Die Geschmackseindrücke sind Beispiele. Aus den Angaben folgt keine Aussage über den persönlichen Bedarf oder die Nährstoffaufnahme. Bei einer Änderung von Sorte, Garzustand, Datenbestand oder Sicherheitshinweisen den Bezug neu prüfen.

## Spiele und Sterne

- „Wo wächst was?“ mischt je zwei Aufgaben aus Baum, Beet und Boden. Pro Ernte gibt es einen Stern, auch mit Tipp. Derselbe Fund zählt nur einmal. Die Anzeige bleibt bis zum Weitertippen in der beantworteten Runde.
- „Küchenpaare“ verwendet 3 × 3, 4 × 4 oder 5 × 5 Felder. Bei ungerader Größe bleibt die Mitte frei. Sie zählt nicht mit. Jedes Bildpaar bringt einen gemeinsamen Stern. Zwei verschiedene aufgedeckte Karten zählen als ein Zug. Antippen derselben Stufe behält die Runde. Eine andere Stufe oder „Neu mischen“ beginnt bei null.
- Der frühere Direktlink `#raetsel` führt zur Spieleübersicht. Für offene Geschmacksfragen gibt es weiterhin „Was passt zusammen?“ ohne Pflichtlösung.

## Regeln für neue Ideen

- Erst die Lebensmittel in `lebensmittel.cjs` prüfen. Jeder Eintrag braucht eine passende Abbildung und einen verständlichen Hinweis. Bei Bedarf verzehrfertige Zutaten, gekochte Hülsenfrüchte oder Kühlung angeben. Hinweise und Zubereitung müssen zur gewählten Form passen.
- In `ideen.cjs` alle tatsächlich benötigten Lebensmittel und passende Situationen angeben. Eine Idee darf für mehrere Situationen passen. Den Namen, die Zeit und die Abbildung prüfen. Eine warme Zubereitung gehört zu „Mit Erwachsenen“. In die Box werden kalte Ideen übernommen. Bei gleicher Zutatenfolge bleiben Name und Zubereitung erhalten.
- Mindestens 15 verschiedene Vorschläge je Situation und Boxart vor den eigenen Ausschlüssen. Bei `boxideen.cjs` sind die Fächer, der Name und die eigene Anleitung aufeinander abgestimmt. Die Tests erkennen doppelte Zusammenstellungen auch in anderer Reihenfolge. Die Abbildungen der Box setzen sich aus den jeweils ausgewählten Zutaten zusammen.
- Vorlieben ordnen passende Ideen. „Lieber nicht“ lässt die angegebene Zutat weg. Es gibt keine automatische Erkennung enthaltener Allergene. Ein Wechsel zu einem ähnlichen Lebensmittel ist freiwillig. Kinder bekommen weder Noten noch Kalorienvorgaben. Wissen und Spiele zeigen auch Lebensmittel, die man selbst nicht essen möchte.
- Geschmack, knusprige oder weiche Konsistenz und Abwechslung sind ebenso wichtig wie ein Nährstoff. Keine Vorhersage, wann ein Kind wieder Hunger haben wird. Zu fachlichen Änderungen die Quellen direkt im Abschnitt für Erwachsene in `seite.in` nachführen.
- Bei der Geschmacksreise ein bestimmtes Gericht und seinen kulturellen Zusammenhang belegen. Den Versuch als eigene Anregung formulieren. Keine pauschalen Aussagen über ein Land.

## Auf einem geteilten Gerät

Ohne ausdrückliches Einrichten eines Platzes bleiben alle Änderungen im offenen Dokument. Gespeichert werden die Vorlieben und die bewusst gemerkten Boxen, getrennt unter `foodie-entdecken-1-<tier>` im Browser. Beim neuen Laden startet die Seite als Gast. Die sechs Tierbilder sind keine Zugangssperre. Wer den Browser benutzt, kann jedes Tier wählen. Gelöscht wird ausschließlich der bestätigte Platz.

Es werden weder Namen noch Geburtsdaten abgefragt. Spielstände, Klangschalter, eine noch nicht gemerkte Box und Suchanfragen bleiben flüchtig. Bei gesperrtem Speicher ist der Gastmodus weiterhin nutzbar. Änderungen aus einem weiteren Fenster dürfen beim nächsten Speicherversuch nicht überschrieben werden. Die Vorlieben gehören weder in Links noch in die Offline-Dateien.

## Prüfen

Im Projektordner `npm ci` bei geänderten Abhängigkeiten, dann `npm run build` und `npm test`. `test.cjs` und `wege-test.cjs` prüfen die erzeugte Seite. Die Browserprüfung in `src/app/test.cjs` schließt die Offline-Nutzung ein. In WebKit und Chromium auch Wechsel der Ausrichtung, große Schrift, reduzierte Bewegung, Tastatur, Druck, blockierten Speicher und den Wechsel zwischen Gast und Tierplätzen prüfen.

## Fachlicher Rahmen

Am 31.12.2026 für allgemeine Ideen im Schulalter geprüft. [DGE zur Zwischenverpflegung](https://www.schuleplusessen.de/fileadmin/user_upload/medien/Flyer_Zwischenverpflegung_barrierefrei.pdf), [DGE zu Eisen](https://www.dge.de/gesunde-ernaehrung/faq/eisen/), [BfR zur Kühlung](https://www.bfr.bund.de/fragen-und-antworten/thema/korrektes-kuehlen-von-lebensmitteln-im-privathaushalt/), [Allergieinformationsdienst](https://www.allergieinformationsdienst.de/vorbeugung-und-schutz/ernaehrung) und [AAP zum Trinken](https://www.healthychildren.org/English/healthy-living/nutrition/Pages/Choose-Water-for-Healthy-Hydration.aspx). Die weiteren Quellen stehen bei „Wissen“. Empfehlungen erneut prüfen, wenn sich Zutaten, Situationen, Altersgruppe oder die fachlichen Grundlagen ändern.

Bei Fragen zu Verträglichkeit orientiert sich die Seite am [Positionspapier der ESPGHAN](https://pubmed.ncbi.nlm.nih.gov/35706093/) und an einer [kontrollierten Studie zu Kindern mit Bauchschmerzen](https://pubmed.ncbi.nlm.nih.gov/41929915/). Der Tausch einer Zutat ist ein Beispiel. Die Auswahl ist weder ein Allergiefilter noch ein Programm zur Einschränkung von FODMAP. Für die Klimagrafik siehe [Umweltbundesamt zum Treibhauseffekt](https://www.umweltbundesamt.de/service/uba-fragen/wie-funktioniert-der-treibhauseffekt) und [Methan aus der Landwirtschaft](https://www.umweltbundesamt.de/themen/landwirtschaft/umweltbelastungen-der-landwirtschaft/lachgas-methan). Die Pfeile sind schematisch. Der Rezeptvergleich nutzt die ifeu-Werte für die drei genannten Zutaten, jeweils für zwei Portionen.
