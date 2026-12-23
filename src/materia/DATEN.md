# Woher kommen die Werte aus Materia?

Stand der technischen Prüfung vom 23. Dezember 2026. Foodie verwendet die Rechenfunktionen und den Lebensmittelindex des [gemeinsamen Projekts Materia im Nährstoffatlas](https://github.com/bummsgeordy/Naehrstoffatlas/tree/c6ecefba5ebadf5b12de0b4dae15c95dfc5cb622/materia). Der Stand `0.8.0-local` mit Regelkennung `2026-12-23-prototyp-r6` bleibt ein Entwicklungsstand mit ausstehender fachlicher Prüfung. Das [Originalmanifest](stand/manifest.json) enthält die Prüfsummen des Atlas-Pakets. Foodie übernimmt davon `rechner.js` und `lebensmittel.js` unverändert. Die Tabellen internationaler Referenzregeln sind kein Bestandteil dieses Imports.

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

**679 Vergleiche mit der bisherigen Vorlage.** 672 Werte stimmen numerisch überein. Ballaststoffe liegen bei Feta M012200 und rohem Lachs T410100 unter der Nachweisgrenze. Für Eisen in Jodsalz R114000 fehlt ein Wert.

Bei vier Zutaten ist Natrium nicht quantifiziert. Der Index liefert dann für Salz den Status `unquantified-sodium` und einen offenen Rechenwert. Die Grenzangabe bleibt bei Natrium. In den Rohdaten steht für Haselnüsse H130100, Sonnenblumenkerne H430100 und Walnusskerne H120100 jeweils 0 g Salz bei Natrium unter der Nachweisgrenze. Gekochte Kidneybohnen H742132 enthalten rechnerisch 0,0012 g Salz je 100 g bei Natrium unter der Bestimmungsgrenze. Die Rohwerte sind in der Auswahl weiter nachprüfbar.

**Weitere 3.007 Vergleiche.** Die übrigen 31 geprüften Felder bleiben in Foodie gepflegt. Dazu gehören die elf Aminosäuren in g je 100 g für die [Proteinqualität](../qualitaet.md), die Vitamine sowie EPA und DHA. Bei den beiden Fettsäuren rechnet der Test von g auf mg um und prüft die jeweilige Herkunftsmethode. Für die Aminosäuren prüft er alle in der Herkunftsspalte zusammengefassten Methoden. Nur bei Zink für V416132, V416162 und V416172 gibt es Unterschiede in der Darstellung von Gleitkommazahlen unter 10⁻¹² mg je 100 g.

## Aktualisieren und prüfen

Der reguläre Build benötigt keinen benachbarten Atlas. Der folgende Aufruf aus Foodie liest die Einzelangabe zu einer Zutat mit Herkunft und Abhängigkeit aus.

```sh
node -p "require('./src/materia/daten.cjs').quelle().index.component('H742132','NACL')"
```

Der explizite Import überprüft das gesamte Materia-Paket und führt dessen Tests in einer temporären Kopie aus. Bei abweichendem oder fehlendem Arbeitsbaum liest er den festgelegten Unterbaum `b72ad8a871a098913fd0d44939ba87871cf3fddc` aus dem lokalen Atlas-Commit. Bei abweichender Prüfsumme dieser Kopie bricht der Import ab.

```sh
node src/materia/import.cjs ../Naehrstoffatlas/materia
node src/materia/daten-test.cjs
python3 pruefen.py --schreiben
npm run build
npm test
```

Für einen neuen Datenstand zuerst Änderungen an Manifest, Komponenten, Einheiten und Rechenregeln im Atlas prüfen. Erst dann Commit und Unterbaum in [import.cjs](import.cjs) sowie die geprüfte Manifestkennung in [daten.cjs](daten.cjs) aktualisieren. Nach dem Import den Auszug und die Abweichungen prüfen, seine Prüfsumme und die begründeten Testfälle aktualisieren und die Abnahme wiederholen. Die Tests vergleichen auch die unveränderten Produktdaten und die Angaben zu Preis und Umwelt. Für eine Rückkehr alle zusammengehörigen Quellen und erzeugten Dateien desselben vorherigen Foodie-Stands verwenden.
