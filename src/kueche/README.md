# Kochbuch

- Der [Zeitplan mit Zutaten und Pfeilen](zeitfenster.md) zeigt beim Öffnen die Energie je Portion. Die Bilanz startet daneben oder darunter mit allen acht Nährwerten. Ein Tipp auf „Nährwerte“ öffnet den Einzelwert und ein weiterer wieder alle Werte. Beim Zurückblättern im Browser wird die zuvor gewählte Kennzahl wiederhergestellt. „Start nach“ zählt ab Beginn der Zubereitung. „Dauer“ umfasst den gesamten Schritt einschließlich Wartezeit. Die Karten zeigen Anweisungen und Zutaten, soweit der Platz reicht. Die vollständige Anleitung ist in der Karte aufrufbar und zusätzlich als „Klassische Rezeptanweisung“ unter der Bilanz sichtbar.
- [Klima einordnen](klimavergleich.md) vergleicht ausgewählte Portionen mit einheitlichen Systemgrenzen. Fehlende Beiträge bleiben offen.

Unter „Ausprobieren“ stehen Rezepte und Tagesplan nebeneinander. Das Kochbuch zeigt 25 Gerichte mit 35 direkt verlinkbaren Grundrezepten. Alle Gerichte einschließlich der [Zucchinicremesuppe](zucchini.json) sind auch über „Umsetzung im Alltag“ und die Sitemap erreichbar. Jeder Ablauf bietet eine oder mehrere Varianten.

Die Alternative aus dem Vergleich erscheint einmal vor den Filtern, sofern sie zur Auswahl passt. Sonst steht dort der erste Treffer. Die Suche prüft Zutaten und Zubereitungsdauer je Variante. Eine eigene Sortierung gilt für alle Ergebnisse einschließlich der ersten Karte. Preisänderungen in einem Rezept bleiben dort. Als gemeinsame Grundlage für Rezeptliste und Gerichtevergleich gelten die Grundpreise mit den Änderungen aus der Preisliste.

## Varianten im Kochbuch

- [Gerichtgruppen](gerichtgruppen.json) ordnen einer vorhandenen `family` den gemeinsamen Titel und jeder `variant` eine Beschriftung zu. Nur Gerichte mit derselben Grundidee zusammenfassen. Die eigenständigen Rezepte behalten ihre Adressen, Mengen, Arbeitsschritte, Quellen und Geräte.
- Die Standardsortierung gruppiert jedes Gericht einmal nach der ersten Mahlzeit in `type`. Der Filter findet auch weitere passende Mahlzeiten. Bei expliziter Sortierung gilt die Reihenfolge für die ganze Liste.
- Suche und Filter greifen vor der Gruppierung. Der erste passende Treffer nach Sortierung liefert Bild und Werte der Karte. Die weiteren passenden Varianten bleiben direkte Links. Auch die Leseansicht und die strukturierten Daten enthalten alle 35 Adressen.
- [Eiweißbilder](eiweissbilder.json) verknüpfen die Zutaten-ID eines Tauschs innerhalb eines Rezepts mit dessen Bildbeschreibung. `variante-ID.webp` (1080 × 810) im jeweiligen Ordner ablegen. Die Schnellauswahl und der Vergleich verwenden dieselbe Logik in [varianten.js](varianten.js). Laufende Timer vor dem Zurücksetzen bestätigen lassen.

## Kochen, ändern und zurückkehren

- [Berechnung](rechnung.cjs) wird über `build.cjs` eingebunden. Mit `node src/kueche/rechnung-test.cjs` lässt sie sich unabhängig von den HTML-Seiten prüfen. Das Kochbuch rechnet mit ungerundeten Zutatenmengen je Portion. Die Zutatenliste und der Einkauf multiplizieren mit der Zahl der gekochten Portionen.
- [Küchenideen](kuechenwege.js) ergänzen die verfügbaren Varianten dort, wo die Zutaten und ihr Zustand passen. Erst die Bestätigung übernimmt die Änderung. Pro Rezept gibt es im Tab einen Schritt zurück. Eine geänderte Zubereitung darf laufende Timer nur nach Bestätigung zurücksetzen. Das Rückgängigmachen startet keine alten Timer.
- Der Einkauf listet Preisanteile der zusammengefassten Zutaten. Ein leerer Rezeptpreis verwendet wieder den Grundpreis. Null ist eine gültige Eingabe. Eigene Mengen und Rezeptpreise gehen mit in die Planzeile und bleiben von der gespeicherten Bedarfskopie getrennt.
- Die [Küchenfragen](fragen.js) stehen unter „Wissen → Fragen aus dem Alltag“. Beim Einstieg sind alle zwölf Antworten und die zugehörigen Anschlussfragen direkt lesbar. Bereits angepasste Rezepte werden für eine Vorführung mit Grundmengen separat geöffnet. Die Auswahl des Fachgebiets bleibt freiwillig. Öffentliche Links dürfen keine persönlichen Angaben oder privaten Schlüssel für Rezeptkopien enthalten.
- Die [Methodik](../../METHODIK.md) erklärt die Bezugsgrößen und Rechengrenzen. Mengen für die Bedienung und fachliche Hinweise in [Quellen](../../QUELLEN.md) bei Änderungen von Zutaten, Produkten und Zubereitungen erneut prüfen.

## Tagesbilanz

[Freie Zucker](freie-zucker.js) werden aus den Zutaten je Portion eingegrenzt. Neue Zutaten zunächst als unklar behandeln und die Einordnung anhand der Zutatenliste in [QUELLEN.md](../../QUELLEN.md) belegen. Bei neuen Sirupen, Säften, Honig oder Zucker den freien Anteil wie bei Ahornsirup vollständig anrechnen. Die Produktangabe „davon Zucker“, der Zeitplan und die strukturierten Rezeptdaten behalten den Gesamtzucker. [Tageswerte](../tageswerte.js) liefert den Vergleich für Rezept und Tagesplan. Der Tagesplan summiert ungerundete Beiträge über die gewählten Portionen, einschließlich Änderungen an Zutaten. Unvollständige Ballaststoffmengen tragen als erkennbare Teilsumme zum Mindestwert bei.

## Lokale Berechnung mit Materia

Die Mengenberechnung pro Zutat nutzt `Materia.contribution` mit der passenden Bezugsmenge je 100 g oder je 100 ml. Die Stammdaten der zusätzlichen Produkte und Rezepte bleiben in Foodie. Kosten und Klimafaktoren folgen weiter ihren eigenen Einheiten. Bei Natrium unter der Messgrenze bleibt der Salzbeitrag dieser Zutat offen. Die Bilanz zeigt die Teilsumme mit Grund. Die Sortierung ordnet unvollständige Werte am Ende ein und der Tagesplan erhält keinen scheinbar vollständigen Wert.

## Eine Portion im Tagesvergleich

- Die acht Nährwerte beziehen sich standardmäßig auf die Tageswerte aus [Foodies Tagesmodell](../tageswerte.js). Der Bedarfsrechner stellt Energie und Eiweiß bereit. Bei Spannen zeigt der hellere Balkenabschnitt den Bereich zwischen den zwei möglichen Anteilen. Fehlende Angaben ergeben keine Prozentzahl.
- Die Rezeptliste kann Energie- und Eiweißanteile pro Portion zeigen. Jedes neu geöffnete Rezept beginnt mit der Übersicht „Alle Werte“. Ein erneuter Druck auf „Nährwerte“ wechselt zwischen „Alle Werte“ und „Einzelwert“. Eine Zeile der Bilanz führt zum jeweiligen Einzelwert. Nach „Kosten“ oder „Klima“ stellt „Nährwerte“ die letzte Ansicht wieder her. Die Tagesanteile bleiben beim Ändern der Portionszahl gleich.
- Eigene Tagesziele bleiben im aktuellen Tab. Eigene Portionsziele und Beiträge anderer Mahlzeiten gelten nur im Einzelvergleich. Neue Rechnerwerte ersetzen eigene Vorgaben für Energie, Eiweiß und gesättigte Fette. Zum Testen mit laufendem lokalen Server `FOODIE_TEST_URL=http://127.0.0.1:8476/ node src/kueche/tageswerte-test.cjs webkit` oder `chromium` ausführen.

## Rezeptadressen und Google

- Jedes Grundrezept hat eine stabile Adresse aus [adressen.json](adressen.json), etwa [Sesam-Ingwer-Tofu](https://foodie.engert.me/rezepte/sesam-ingwer-tofu/). Die Rezept-ID bleibt für bisherige Links und den Kochmodus erhalten. Bei einem neuen Namen die Adresse beibehalten. Mengen oder Etikettenwerte können als Fragment hinter der Adresse stehen. Persönliche Änderungen erhalten keinen eigenen Sitemap-Eintrag.
- Bei neuen Rezepten einen Eintrag in [kurztexte.json](kurztexte.json) und eine Bildbeschreibung in [bilder.json](bilder.json) ergänzen. Im jeweiligen Rezeptordner liegen `gericht.webp` (1448 × 1086 Pixel) für die Rezeptseite und die Suchdaten sowie `vorschau.webp` (256 × 192 Pixel) für die Übersicht. Beide werden offline gespeichert. Grundrezepte werden mit ihrer Standardmenge ausgegeben. Angaben zur Herkunft bleiben direkt beim Gericht sichtbar.
- [suche.js](suche.js) erstellt die [strukturierten Daten für Rezepte](https://developers.google.com/search/docs/appearance/structured-data/recipe?hl=de) aus den sichtbaren Angaben. Die Reihenfolge der Schritte entspricht der klassischen Anleitung. Die Gesamtzeit berücksichtigt parallele Abläufe. Die aktive Zeit ist keine gesonderte Vorbereitungszeit. Nur vollständige Nährwerte je Portion werden übernommen. Salz wird nicht als Natrium gemeldet. Die Rezeptübersicht verlinkt alle Grundrezepte und enthält eine `ItemList`.
- Mit `npm run build` und `npm test` die Website einschließlich XML-Sitemap und JSON-LD prüfen. Bei laufendem Testserver und verfügbarem Playwright prüft z. B. `FOODIE_TEST_URL=http://127.0.0.1:8481/ node src/kueche/adressen-test.cjs webkit 390` die einzelnen Adressen mit und ohne JavaScript.

## Was ist belegt?

Unter „Rezeptquelle“ führt „Quellenabgleich“ zur Herkunft und zu den Unterschieden bei Mengen, Zubereitung oder Zeiten. Die Angaben betreffen das Grundrezept. Die Zeiten der Foodie-Fassungen sind Planwerte. Ein praktischer Kochtest steht aus.

- [Zehn Vorlagen](quellen-vorlagen.json) umfassen neun zugeordnete Originalrezepte und die Rotkohlsteaks nach RecipeTables. Bei den Rotkohlsteaks ist die Erstveröffentlichung offen.
- [15 Vergleichsrezepte](quellen-gruppen.json) und [zehn weitere Foodie-Gerichte](quellen-alltag.json) sind eigene Kombinationen. Die Links belegen einzelne Methoden oder dienen dem Vergleich. Sie sind keine Urheberangaben für das gesamte Gericht.
- Beim Ergänzen das Feld `kind` mit `original`, `vorlage` oder `eigen` angeben, die Abweichungen unter `note` erklären und den konkreten Abgleich unter `check` festhalten. Quellen zur Einordnung stehen in `refs`. Der Build verlangt für jedes Rezept einen Eintrag. Neue Links und ihre inhaltliche Aussage müssen redaktionell geprüft werden.

## Finden, einkaufen und weiterkochen

- Die Suche und die Mahlzeit-, Zeit-, Geräte- und Nährwertfilter bilden eine gemeinsame Auswahl. Alle Filter und die Sortierung sind direkt sichtbar. Die Trefferzahl führt zur Liste. Wer die Filter einklappt, behält auf kleinen Bildschirmen eine Schnellauswahl. Die Sortierung nutzt die Mengen und Beispielpreise der Grundrezepte je Portion. Fehlende Werte landen am Ende. „Alle Rezepte“ stellt beim Rückweg aus einem Rezept Filter, Sortierung und Leseposition wieder her.
- Auf schmalen Bildschirmen wechselt die Sprungzeile zwischen Zeitplan, Varianten, Zutaten, Bilanz und Anleitung. Über dem Zeitplan siehst du die acht Mengen je Portion. „Nährwerte“ schaltet auch dort zur Einzelansicht und zurück. Die Zeile direkt darunter öffnet beim Scrollen die Auswahl des Werts im Zeitplan. „Bilanz“ führt zu den Tagesanteilen mit Balken. Im Rezept gelten die eingestellten Mengen und Preise. Die Einkaufsliste summiert gleiche Zutaten, zeigt auf Wunsch nur offene Positionen und entfernt einen Haken, sobald sich die benötigte Menge ändert.
- Der Kochmodus zeigt zuerst Zutaten und Anleitung. Ein Schritt kann auch ohne Timer beginnen. Der Timer zählt nur die dafür vorgesehene Zeit. Laufende Zubereitungen erscheinen im selben Tab über der Rezeptsuche. Bei einem Wechsel auf eine andere Website oder beim Neuladen können Auswahl und Timer verloren gehen.

### Zutaten nach Zubereitung und Einkauf

- Unter „Nach Zubereitung“ steht die Menge je Bestandteil. „Einkaufsliste“ bündelt die Mengen nach Lebensmittel und zeigt bei gemeinsam genutzten Zutaten die Aufteilung und gegebenenfalls den offenen Rest. Beide Ansichten teilen sich die Haken. Ändert sich eine Teilmenge, wird sie erneut als offen behandelt.
- `zutaten.js` folgt der Reihenfolge des Zeitplans. `ingredientSections` verbindet bei Bedarf mehrere Schritte eines Rezeptes zu einer Gruppe. Ein geänderter Zeitplan oder eine neue Variante muss die Zuordnung der Zutaten beibehalten.
- Im Zeitplan öffnen Maus und Tastaturfokus eine Vorschau für den jeweiligen Arbeitsschritt. Escape schließt sie. Klick, Enter und Fingertipp führen direkt zur ausführlichen Anleitung mit anpassbaren Mengen.

## Varianten und Vergleich

- In `varianten.js` stehen die Alternativen pro Rezept und die Änderungen an Anleitung, Garzeit und Allergenen. Gruppen beziehen sich auf die ursprünglichen Zutaten im selben Schritt. Separat hinzugefügte Lebensmittel bleiben unverändert. Ein einzelner Tausch behält das aktuelle Gewicht pro Portion bei. Der Reis-Quinoa-Mix teilt die Trockenmenge beim Wechsel je zur Hälfte auf.
- Beim Wechsel des ganzen Rezepts gelten die dortigen Zutaten und Zubereitungsschritte. Die Vorschau stellt die Portionen beider Rezepte gegenüber. Nur bei identischen Lücken ist eine Differenz der Teilsummen möglich. Für den gewählten Wert steht sie direkt an der Variante. Ein * kennzeichnet Näherungen.
- `korn.json` ergänzt die Rohwerte für Vollkornreis und weiße Quinoa aus dem [Bundeslebensmittelschlüssel 4.0](https://blsdb.de/) mit Preisbeispielen. Für Vollkornreis gilt der allgemeine ifeu-Faktor für Reis als Näherung. Für Quinoa fehlt ein vergleichbarer Wert. Garzeiten nach Packungsangabe, [Reis mit Quinoa](https://www.chwctorr.org/uploads/1/4/4/8/144811580/quinoa_and_white_rice.pdf) als Anregung. Geflügelhinweise nach [BfR](https://www.bfr.bund.de/fragen-und-antworten/thema/ausgewaehlte-fragen-und-antworten-zu-gefluegelfleisch/).
- `airfryer.json` enthält die Foodie-Fassungen nach [Christina Kynigos](https://www.independent.co.uk/life-style/food-and-drink/recipes/air-fryer-recipe-peanut-tofu-fingers-zingy-slaw-b2658494.html), [Jamie Oliver](https://www.jamieoliver.com/recipes/potato/air-fryer-jacket-potato/) und [Health and Wellbeing Queensland](https://hw.qld.gov.au/healthy-recipes/air-fryer-stuffed-capsicums/). Die Zeitansätze gelten für eine Lage im Korb. Mengen, Beilagen und Abläufe wurden angepasst. Die Schätzungen ersetzen keinen Küchentest.

## Pflege

- `sesam.json` und `vorlagen.json` enthalten sechs Gerichte nach den geteilten Vorlagen. Der glasierte Tempeh sowie 24 weitere Gerichte stehen in `bekannt.json`. Herkunft und Überarbeitungen sind beim Gericht verlinkt. Die Rezeptzeiten und Ausbeuten sind Schätzungen und brauchen einen Küchentest.
- Ein Ablauf hat sechs Schritte. Die Schlüssel bezeichnen die Position im Diagramm. Die Zutatenflüsse in `in` bestimmen die Nährwertsummen. Bei mehreren Einsätzen einer Zutat die Teilmengen einzeln eintragen. Die Einkaufsliste summiert für die gewählte Portionszahl je Zutaten-ID. Ändert sich die Gesamtmenge, wird der Haken entfernt. Diese Liste gilt pro Rezept, getrennt vom Vorrat im Packungsrechner.
- `cookPlan` in `kochbuch.js` legt die zeitliche Reihenfolge fest. Bei neuen Gerichten den Gruppennamen, den Hinweis zur parallelen Vorbereitung sowie `needs` (abgeschlossen), `during` (begonnen) und `later` (Startvorschlag) prüfen. Laufende Timer bleiben getrennt. Das Ende eines Timers ist ein Hinweis zum Prüfen, die Bestätigung erfolgt von Hand.
- Belegte Originale mit `original`, `originalTitle` und `originalCredit` eintragen, geteilte Vorlagen separat mit `source` dokumentieren. Auf gleiche Titel ohne bestätigte Herkunft ausdrücklich hinweisen.
- `window.cookDirectory` liefert die Rezeptziele für die Sitemap. Die Tagesplanung nutzt `window.cookPlanGroups()` für die 25 Gerichte und die zugehörigen Varianten. `window.cookBalance()` liefert weiter die 35 einzelnen Grundrezepte. Die Vorschau verändert die Bilanz erst beim Hinzufügen. In der Planzeile gilt die Auswahl sofort für alle dort eingeplanten Portionen. Eigene Anpassungen bleiben als Kopie im Tab. Im Kochbuch werden die ungerundeten Portionswerte der aktuell gewählten Zutaten übernommen. Eine Lücke bleibt auch in der Summe offen.
- Pro Zutatenzeile werden die ID als Text, die Menge je Person in g oder ml, die Kurzbezeichnung und optional weitere IDs mit gleicher Einheit hinterlegt. Menüvarianten mit `family` und `variant` werden im Test gegen die bisherigen Rezeptmengen geprüft.
- Der Preis des verbrauchten Anteils nutzt die Foodie-Grundpreise und berücksichtigt eigene Eingaben. Zusätzliche Lebensmittel und Belege stehen in `zusatz.json`, `sesam-zutaten.json`, `preise.json` sowie im [Etikettenmodul](../etikett/). Die tatsächliche Packung und der aktuelle örtliche Preis können abweichen. Zum Beispiel verwendet die Schätzung für reines Sesamöl 93 g pro 100 ml nach deklarierter Fettmenge. Maßgeblich ist im Zweifel das gewogene Produkt. Für Tempeh dient der zusätzliche BLV-Datensatz als Nährwertquelle, für Preis und Klima die vorhandene Tempeh-Zuordnung.
- Klimawerte nutzen das deutsche [ifeu-Modell](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf) wie die bisherigen Hauptgerichte. Ergänzend Rotkohl, frisch (Tabelle 1, Nr. 59), Trockennudeln (Tabelle 4, Nr. 16) und Sojadrink (Tabelle 2, Nr. 24, Näherung 1 kg/l). Keine Ergänzung durch Werte mit anderen Systemgrenzen. Bei Lücken sind nur Teilsummen möglich. Eine Differenz wird nur angeboten, wenn die unbekannten Beiträge identisch sind.
- Ziele dienen dem Durchrechnen eigener Beispiele. Nicht zur Therapieplanung. Bei Änderungen der Packungen, der zugrunde liegenden Daten oder der Referenzwerte die entsprechenden Zusammenhänge erneut prüfen. Zeitpunkt der Prüfung war der 19. Dezember 2026.

## Prüfung

Nach `npm run build` und `npm test` optional mit lokal installiertem Playwright und laufendem Testserver `node src/kueche/test.cjs webkit` und `node src/kueche/test.cjs chromium` aufrufen. Standard ist http://127.0.0.1:8481/. Der Server ist über `FOODIE_TEST_URL` und ein eigener Chromium-Pfad über `CHROMIUM_PATH` wählbar. Geprüft werden sieben Breiten, die Rezeptabläufe, alle Varianten in der Vorschau, der Rückwechsel einzelner Zutaten, die Übernahme aus den Etiketten, Gerätefilter, Einkaufsliste, zwei parallele Timer, die Übergabe an die Tagesplanung und die Rückkehr im selben Tab.
