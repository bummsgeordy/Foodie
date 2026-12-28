# Woher kommen die Werte aus Materia?

Stand der technischen Prüfung vom 28. Dezember 2026. Foodie verwendet die Rechenfunktionen und den Lebensmittelindex des [gemeinsamen Projekts Materia im Nährstoffatlas](https://github.com/bummsgeordy/Naehrstoffatlas/tree/77dfcc83e5062771229dac55ff7235432a82ce3a/materia). Der Stand `0.8.3-local` mit Regelkennung `2026-12-28-prototyp-r7` bleibt ein Entwicklungsstand mit ausstehender fachlicher Prüfung. Die [gemeinsame Prüfung](https://github.com/bummsgeordy/Naehrstoffatlas/blob/77dfcc83e5062771229dac55ff7235432a82ce3a/docs/Materia-Fachpruefung.md) erklärt die Entscheidungen und offenen Fragen. Das [Originalmanifest](stand/manifest.json) enthält die Prüfsummen des Atlas-Pakets. Foodie übernimmt davon `rechner.js` und `lebensmittel.js` unverändert. Der Import prüft den vollständigen Katalog `2026-12-28.1`, einschließlich Natrium und Mangan. Foodie übernimmt die Versionskennung und Prüfsumme. Die Vergleichstabelle und die persönlichen Zuordnungen bleiben im Atlas. SHA-256 des Manifests `5627190770a2109bd7414d17740b3c763867456809c5f1e581e10fa43ba5b252`.

**Datenquelle**

Max Rubner-Institut (2025), [Bundeslebensmittelschlüssel 4.0](https://blsdb.de/download), Karlsruhe. [DOI 10.25826/Data20251217-134202-0](https://doi.org/10.25826/Data20251217-134202-0). Für die BLS-Daten gilt [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Der Atlas hat die Tabelle in JavaScript umgewandelt und wiederholte Herkunftsangaben zusammengefasst. Foodie wählt 97 Lebensmittel aus 7.140 Einträgen aus und verwendet im Alltag kürzere Bezeichnungen. Für diese Lebensmittel bleiben alle 138 Spalten mit Rohwerten, Einheiten, Quellen und Fundstellen in [bls.json](stand/bls.json) erhalten. Nur die Verweise auf die 487 verwendeten Herkunftsangaben sind neu nummeriert. Die Prüfsumme innerhalb von `bls.json` bezeichnet die Ausgangstabelle. Der Auszug selbst hat SHA-256 `4dfdee009f6f5abc084a6bfa0b02c8f8025cf3e8a5c6e4be4d9ace8acbe05a77`.

## Was ändert sich?

[Beim Erstellen der Website](daten.cjs) sind der BLS-Code, der Originaltitel und die Einheit maßgeblich. Eine Portion bezieht sich bei diesen Lebensmitteln auf den essbaren Anteil in Gramm. Die [CSV](../../daten.csv) ist ein Export der Lebensmittel in Foodie. Für die Auswahl werden die Codes direkt aus der zugrunde liegenden Liste in `foodie.in` gelesen. Nur die für Foodie aufbereiteten Werte gelangen in die Anwendung. Die übrigen 22 Einträge behalten ihre Herkunft aus 18 Produktangaben, drei Handelsangaben und einem USDA-Eintrag.

| Übernommene Werte je 100 g | BLS-Kürzel | Einheit |
| --- | --- | --- |
| Protein | PROT625 | g |
| Energie | ENERCC | kcal |
| Salz | NACL, abhängig von NA | g Salz aus Natrium in mg |
| Gesättigte Fettsäuren | FASAT | g |
| Ballaststoffe | FIBT | g |
| Calcium, Eisen | CA, FE | mg |
| Fett, verfügbare Kohlenhydrate, Zucker, einfach und mehrfach ungesättigte Fettsäuren, Alpha-Linolensäure | FAT, CHO, SUGAR, FAMS, FAPU, F18:3CN3 | g |
| Vitamine B2 und C | RIBF, VITC | mg |
| Vitamin D, Folat, Vitamin B12 und Iodid | VITD, FOL, VITB12, ID | µg |
| Natrium, Kalium, Magnesium, Phosphor, Zink und Cholesterin | NA, K, MG, P, ZN, CHORL | mg |
| Eicosapentaensäure und Docosahexaensäure | F20:5CN3, F22:6CN3 | g × 1.000 → mg |
| Elf Aminosäuren | CYSTE, HIS, ILE, LEU, LYS, MET, PHE, THR, TRP, TYR, VAL | g |

Alle 3.686 Felder stammen jetzt aus einer Quelle. In `foodie.in` stehen bei BLS-Zutaten nur noch Zuordnungen und Foodie-eigene Angaben. Das umfasst zum Beispiel Portion, Preisbezug und Umweltwerte. Jede Mengenberechnung nutzt den ausgewerteten Wert. Das lokale [Prüfprogramm](../../bls.py) vergleicht davon unabhängig die 13.386 Originalfelder einschließlich der Herkunft mit der Arbeitsmappe. Die Herkunft der Aminosäuren und beider Omega-3-Fettsäuren wird aus den einzelnen Zellen übernommen.

## Welche Werte weichen vom bisherigen Foodie ab?

Der Auszug bleibt bytegleich. Die [Berichtigungen des Max Rubner-Instituts vom August 2026](https://blsdb.de/bls) gelten beim Auslesen. [Herleitung und Grenzen](https://github.com/bummsgeordy/Naehrstoffatlas/blob/a064ca1e8166104e43515900285e4b0f2b1319a9/docs/BLS-Korrekturen.md). Die Energie ist aus bereits gerundeten Angaben neu geschätzt. Die doppelte Berücksichtigung bestimmter Kohlenhydrate entfällt. Die folgenden Beträge gelten je 100 g vor der Rundung in der Anzeige.

| Lebensmittel | Feld | Bisher | Jetzt | Abschnitt |
|---|---|---:|---:|---|
| Dinkelvollkornbrötchen B491000 | kcal | 285 | 284,2 | 3.5 |
| Kidneybohnen, trocken H742100 | kcal | 316 | 309,2 | 3.5 |
| Kidneybohnen, gekocht H742132 | kcal | 129 | 126,4 | 3.5 |
| Kidneybohnen, Dose H742902 | kcal | 128 | 125,4 | 3.5 |
| Ackerbohnen, trocken H750100 | kcal | 349 | 339,526 | 3.5 |
| Mandeln H210100 | Calcium in mg | 84,864 | 254 | 2 |
| Eisbergsalat G103100 | Phenylalanin in g | 0 | offen | 7.6 |
| Hummus H960000 | Valin in g | 0 | offen | Eigene Plausibilitätsprüfung |
| Körniger Frischkäse M711100 | Cystein in g | 0 | offen | Eigene Plausibilitätsprüfung |

In der gemeinsamen Basis ändern sich auch die fünf Werte in Kilojoule. Die Summe der neun unentbehrlichen Aminosäuren bleibt bei Eisbergsalat und Hummus offen. Bei schwarzem Pfeffer bleibt der Summenrohwert mit einem Prüfhinweis erhalten. Foodie verwendet für den Vergleich ausschließlich die Einzelwerte. Die drei technisch leicht abweichenden Darstellungen von Zink bei Hähnchenbrust unterscheiden sich um weniger als 10⁻¹² mg. Im CSV-Register bleiben die ursprünglichen Dezimalangaben erhalten.

**Welche Beiträge fehlen?** Von 3.686 Werten sind 3.070 positiv und 469 bezifferte Nullen. Die 147 offenen Beiträge umfassen 61 unter einer Messgrenze, 14 Spuren, 65 fehlende Werte, vier aus nicht bezifferbarem Natrium abgeleitete Salzwerte und drei ungeklärte Angaben für Phenylalanin, Valin bzw. Cystein. Für Haselnüsse, Sonnenblumenkerne, Walnüsse und gekochte Kidneybohnen bleibt Salz offen. Jodsalz hat null Kilokalorien und keinen gesicherten Eisenwert. Bei einer positiven Menge Eisbergsalat, Hummus oder körnigem Frischkäse bleibt das Aminosäuremuster der Mahlzeit offen. Eine Zutat mit 0 g erzeugt keine Lücke.

## Aktualisieren und prüfen

Der reguläre Build benötigt keinen benachbarten Atlas. Der folgende Aufruf aus Foodie liest die Einzelangabe zu einer Zutat mit Herkunft und Abhängigkeit aus.

```sh
node -p "require('./src/materia/daten.cjs').quelle().index.component('H742132','NACL')"
```

Der explizite Import überprüft das gesamte Materia-Paket und führt dessen Tests in einer temporären Kopie aus. Bei abweichendem oder fehlendem Arbeitsbaum sucht er in der lokalen Atlas-Historie das exakt passende Manifest und validiert jede darin genannte Datei erneut. Bei abweichender Prüfsumme dieser Kopie bricht der Import ab. Auch der erzeugte Rohdatenauszug wird vor dem ersten Schreibzugriff geprüft.

```sh
node src/materia/import.cjs ../Naehrstoffatlas/materia
node src/materia/daten-test.cjs
python3 pruefen.py --schreiben
npm run build
npm test
# Anschließend im Nährstoffatlas nach dessen Build
node ../Naehrstoffatlas/abgleich-foodie.cjs .
```

Für einen neuen Datenstand zuerst Änderungen an Manifest, Komponenten, Einheiten und Rechenregeln im Atlas prüfen. Erst dann die geprüfte Manifestkennung in [daten.cjs](daten.cjs) aktualisieren. Nach dem Import den Auszug und die Abweichungen prüfen, seine Prüfsumme und die begründeten Testfälle aktualisieren und die Abnahme wiederholen. Die Tests vergleichen auch die unveränderten Produktdaten und die Angaben zu Preis und Umwelt. Für eine Rückkehr alle zusammengehörigen Quellen und erzeugten Dateien desselben vorherigen Foodie-Stands verwenden.
