# Belegregister für 119 Lebensmittel

[Zur Website](https://foodie.engert.me/) · [Anleitung](README.md) · [Methodik](METHODIK.md) · [Quellen](QUELLEN.md) · [Alle Daten als CSV](daten.csv)

**So liest du eine Zeile.** Die erste Verknüpfung führt zum BLS- oder USDA-Datensatz oder zur Produktdeklaration. Die Zahlen daneben zeigen Gramm Protein und kcal je 100 g, bei vly je 100 ml. Die Proteinwerte sind hier auf eine Nachkommastelle gerundet. Die CSV enthält die gespeicherten Werte, den vollständigen BLS-Namen und die Portionsannahmen.

**Portionsvergleich.** Für 56 Einträge nennt die CSV eine gemeinsame Menge je Gruppe. Für 51 davon stehen französische Umweltwerte aus [ADEME, AGRIBALYSE® 4.0, Dezember 2026](https://www.data.gouv.fr/datasets/agribalyse-4) in eigenen Spalten. Drei weitere Modelle erscheinen nur im Detail, zwei Lebensmittel haben keine Zuordnung. Bearbeitung umfasst Auswahl und Zuordnung. [Nutzungsbedingungen](https://doc.agribalyse.fr/documentation/utiliser-agribalyse/precautions-et-conditions-dusage). [Vergleich öffnen](https://foodie.engert.me/vergleichen-portionen.html) · [Zuordnung und Grenzen](QUELLEN.md#portionsvergleich)

**Preise.** Die [Preisseite](https://foodie.engert.me/alltag-preise.html) und die [Belegliste](QUELLEN.md#preisquellen) nennen die Preisbeispiele vom 12. und 13. Dezember 2026. Die CSV enthält Grundpreis, Kosten je Beispielportion und je 10 g Protein. Die Bezugsmenge ist in Gramm angegeben, bei vly in Millilitern. Für gegarte Zutaten steht die Ausgangsware in der Spalte Preis_Basis_ID.

**Korrekturen.** Für sieben Lebensmittel gelten die [BLS-Korrekturen vom August 2026](https://blsdb.de/bls). Fünf Energieangaben sind Näherungen aus gerundeten Werten. Bei Mandeln wurde Calcium berichtigt. Bei Eisbergsalat bleibt Phenylalanin offen. Bei Hummus (Valin) und körnigem Frischkäse (Cystein) bleiben zwei Nullangaben nach eigener Prüfung vorsorglich offen. Die [Herleitung und die Abschnitte im Original](src/materia/DATEN.md) erläutern die Änderungen.

**Neue Messgrößen.** Die zusätzlichen Nährstoffe und Aminosäuren in der CSV stammen je nach Eintrag aus BLS, USDA oder der verlinkten Produktdeklaration. Für Tempeh im USDA-Download „SR Legacy“ nach FDC-ID 174272 suchen. Dort bedeutet ug Mikrogramm. Ein leeres Feld kann auch für Spuren oder einen Wert unterhalb der Nachweis- oder Bestimmungsgrenze stehen. Der Quelllink zeigt die Methode je Messgröße. Die persönliche Portionsauswahl im Browser verändert diese Datei nicht.

**Die Nummern führen zum ifeu-PDF.** Bei Tofu bedeutet 3-25 die Tabelle 3, Nr. 25. Hinter dem Punkt steht der Klimafaktor in kg CO₂e je kg. Bei Fläche, Wasser, Phosphatgestein und Primärenergie verweist 7-32 auf Tabelle 7, Nr. 32. Falls der PDF-Betrachter die Sprungmarke ignoriert, suche nach Tabelle und Nummer.

**Passend** steht für eine passende Lebensmittelkategorie. Ein anderer Kategoriename oder ein Hinweis auf die zugrunde gelegte Verpackung, Zubereitung oder Bezugsmasse markiert einen **Ersatzwert**. **Offen** bedeutet, dass der Atlas keinen Klimafaktor ansetzt. Ein Strich steht immer für eine Lücke. Die Zuordnung gilt für den Klimafaktor, unabhängig von der Qualität der Nährwertquelle.

| Datenart | Einträge |
|---|---:|
| BLS 4.0 | 97 |
| USDA · [Ballaststoffe nach BLV 7.1, ID 14251](https://webapp.prod.blv.foodcase-services.com/de/downloads/) | 1 |
| Produkt- und Handelsseiten | 21 |
| Passende Klimakategorie | 25 |
| Klima-Ersatzwert | 37 |
| Ohne ifeu-Klimawert | 57 |
| Mit fünf Umweltwerten | 27 |

## Nach Lebensmittelgruppe

[Aufschnitt](#gruppe-1) · [Fisch](#gruppe-2) · [Fleisch](#gruppe-3) · [Geflügel](#gruppe-4) · [Getreide & Brot](#gruppe-5) · [Hülsenfrüchte](#gruppe-6) · [Milch & Ei](#gruppe-7) · [Nüsse, Saaten & Öl](#gruppe-8) · [Obst & Gemüse](#gruppe-9) · [Pflanzliche Alternativen](#gruppe-10) · [Proteinpulver](#gruppe-11) · [Snacks](#gruppe-12) · [Soja & Seitan](#gruppe-13) · [Wurst & Schinken](#gruppe-14) · [Würzen](#gruppe-15)

<a name="gruppe-1"></a>

## Aufschnitt

| Lebensmittel | Nährwerte | g / kcal | CO₂e | Weitere Umweltwerte | Zuordnung und Hinweise |
|---|---|---:|---|---|---|
| Billie Green Salami Baguette-Style | [Produkt](https://billie-green.com/de/produkte/vegane-salami-baguette-style) | 32,0 / 258 | – | – | Offen |
| Seitanaufschnitt · Wheaty Seitami | [Produkt](https://www.wheaty.de/produkt/vegane-salami/) | 30,0 / 250 | – | – | Offen. Ballaststoffe laut Grünem Boten |

<a name="gruppe-2"></a>

## Fisch

| Lebensmittel | Nährwerte | g / kcal | CO₂e | Weitere Umweltwerte | Zuordnung und Hinweise |
|---|---|---:|---|---|---|
| Lachs · Gedünstet | [T410052](https://blsdb.de/food?foodId=42704) | 17,4 / 163 | – | – | Offen. Gegart gewogen. Für die Klimarechnung das Einkaufsgewicht separat wählen. |
| Lachs · Ofen | [T410062](https://blsdb.de/food?foodId=41398) | 22,8 / 198 | – | – | Offen. Gegart gewogen. Für die Klimarechnung das Einkaufsgewicht separat wählen. |
| Lachs, roh | [T410100](https://blsdb.de/food?foodId=38440) | 19,9 / 180 | [3-5](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=13) · 5,1 | [7-8](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=19) | Fisch aus Aquakultur im Durchschnitt, hier als Zuchtlachs gerechnet. Ballaststoffe unter Nachweisgrenze. 100 g in einer Bowl, 125 g als halbe 250-g-Packung oder 180 g großes Filet. |

<a name="gruppe-3"></a>

## Fleisch

| Lebensmittel | Nährwerte | g / kcal | CO₂e | Weitere Umweltwerte | Zuordnung und Hinweise |
|---|---|---:|---|---|---|
| Hackfleisch, Rind & Schwein · Pfanne | [U050182](https://blsdb.de/food?foodId=46093) | 27,1 / 333 | – | – | Offen. Gegart gewogen. Für die Klimarechnung das Einkaufsgewicht separat wählen. |
| Hackfleisch, Rind & Schwein, roh | [U050100](https://blsdb.de/food?foodId=43896) | 18,8 / 236 | [3-16 + 3-19](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=13) · 6,9 | – | Modell aus 50 % Rinderhack und 50 % Schweinefleisch. 100 g pro Portion Bolognese oder 125–150 g Hack für Frikadellen. |
| Rinderhack · Grill | [U011172](https://blsdb.de/food?foodId=44480) | 26,2 / 303 | – | – | Offen. Gegart gewogen. Für die Klimarechnung das Einkaufsgewicht separat wählen. |
| Rinderhack · Pfanne | [U010182](https://blsdb.de/food?foodId=45117) | 26,6 / 303 | – | – | Offen. Gegart gewogen. Für die Klimarechnung das Einkaufsgewicht separat wählen. |
| Rinderhack, roh | [U010100](https://blsdb.de/food?foodId=41981) | 19,1 / 224 | [3-16](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=13) · 9,2 | [7-25](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=20) | Passend. 100 g für eine Sauce, 125 g für ein Patty oder 150 g für ein großes Patty. |
| Rindersteak, Rücken · Grill | [U131172](https://blsdb.de/food?foodId=39798) | 26,3 / 151 | – | – | Offen. Gegart gewogen. Für die Klimarechnung das Einkaufsgewicht separat wählen. |
| Rindersteak, Rücken · Ofen | [U131162](https://blsdb.de/food?foodId=42627) | 29,5 / 162 | – | – | Offen. Gegart gewogen. Für die Klimarechnung das Einkaufsgewicht separat wählen. |
| Rindersteak, Rücken · Pfanne | [U131182](https://blsdb.de/food?foodId=41307) | 29,1 / 166 | – | – | Offen. Gegart gewogen. Für die Klimarechnung das Einkaufsgewicht separat wählen. |
| Rindersteak, Rücken, roh | [U131100](https://blsdb.de/food?foodId=39213) | 22,4 / 130 | [3-14](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=13) · 13,6 | [7-26](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=20) | Rindfleisch im Durchschnitt, kein spezieller Rückenwert. 150 g kleines Steak, 200 g als Hauptstück oder 250 g als großes Steak. |
| Schweinefilet, Medaillon · Grill | [U511172](https://blsdb.de/food?foodId=39343) | 28,7 / 128 | – | – | Offen. Gegart gewogen. Für die Klimarechnung das Einkaufsgewicht separat wählen. |
| Schweinefilet, Medaillon · Pfanne | [U511182](https://blsdb.de/food?foodId=39702) | 28,9 / 144 | – | – | Offen. Gegart gewogen. Für die Klimarechnung das Einkaufsgewicht separat wählen. |
| Schweinefilet, Medaillon, roh | [U511100](https://blsdb.de/food?foodId=38825) | 22,7 / 102 | [3-19](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=13) · 4,6 | – | Schweinefleisch im Durchschnitt. Ein, zwei oder drei kleine Medaillons zu je 60 g. |

<a name="gruppe-4"></a>

## Geflügel

| Lebensmittel | Nährwerte | g / kcal | CO₂e | Weitere Umweltwerte | Zuordnung und Hinweise |
|---|---|---:|---|---|---|
| Hähnchenbrustfilet · Gekocht | [V416132](https://blsdb.de/food?foodId=41255) | 26,2 / 116 | – | – | Offen. Gegart gewogen. Für die Klimarechnung das Einkaufsgewicht separat wählen. |
| Hähnchenbrustfilet · Grill | [V416172](https://blsdb.de/food?foodId=41675) | 30,3 / 140 | – | – | Offen. Gegart gewogen. Für die Klimarechnung das Einkaufsgewicht separat wählen. |
| Hähnchenbrustfilet · Ofen | [V416162](https://blsdb.de/food?foodId=41493) | 31,9 / 144 | – | – | Offen. Gegart gewogen. Für die Klimarechnung das Einkaufsgewicht separat wählen. |
| Hähnchenbrustfilet · Pfanne | [V416182](https://blsdb.de/food?foodId=42636) | 30,8 / 137 | – | – | Offen. Gegart gewogen. Für die Klimarechnung das Einkaufsgewicht separat wählen. |
| Hähnchenbrustfilet, roh | [V416100](https://blsdb.de/food?foodId=38867) | 23,2 / 109 | [3-9](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=13) · 5,5 | [7-10](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=19) | Hähnchen im Durchschnitt, kein einzelnes Teilstück. 120 g für ein Curry, 150 g für die Pfanne oder 200 g als großes Filet. |
| Hähnchenoberkeule mit Haut · Ofen | [V4A5162](https://blsdb.de/food?foodId=42020) | 24,9 / 256 | – | – | Offen. Gegart gewogen. Für die Klimarechnung das Einkaufsgewicht separat wählen. |
| Hähnchenoberkeule mit Haut, roh | [V4A5100](https://blsdb.de/food?foodId=39116) | 17,2 / 212 | [3-9](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=13) · 5,5 | [7-10](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=19) | Hähnchen im Durchschnitt, Knochenanteil offen. 100–200 g essbarer Anteil mit Haut. Den Knochen vor dem Wiegen abziehen. |
| Putenbrust ohne Haut · Pfanne | [V486182](https://blsdb.de/food?foodId=42372) | 33,7 / 148 | – | – | Offen. Gegart gewogen. Für die Klimarechnung das Einkaufsgewicht separat wählen. |
| Putenbrust ohne Haut, roh | [V486100](https://blsdb.de/food?foodId=39114) | 24,1 / 105 | [3-9](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=13) · 5,5 | [7-10](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=19) | Hähnchen als grobe Geflügel-Näherung für Pute. 100 g Streifen im Salat, 150 g als Schnitzel ohne Panade, 200 g als großes Filet. |

<a name="gruppe-5"></a>

## Getreide & Brot

| Lebensmittel | Nährwerte | g / kcal | CO₂e | Weitere Umweltwerte | Zuordnung und Hinweise |
|---|---|---:|---|---|---|
| Bulgur, trocken | [C119100](https://blsdb.de/food?foodId=38917) | 12,4 / 353 | [4-4](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=15) · 0,6 | – | Passend |
| Dinkelvollkornbrot · Mestemacher | [Produkt](https://www.mestemacher-gmbh.com/product/bio-dinkel-brot/) | 7,8 / 191 | [4-1](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=15) · 0,6 | [7-2](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=19) | Mischbrot |
| Dinkelvollkornbrötchen | [B491000](https://blsdb.de/food?foodId=39608) | 10,8 / 284.2 | – | – | Offen. Energie neu geschätzt (BLS-Korrekturen 08/2026, Abschnitt 3.5, https://blsdb.de/bls). |
| Haferflocken | [C133000](https://blsdb.de/food?foodId=37914) | 13,2 / 348 | [4-10](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=15) · 0,6 | – | Passend |
| Linsenpasta · dmBio, trocken | [Produkt](https://www.dm.de/p/d/1517830/dmbio-nudeln-fusilli-aus-roten-linsen) | 26,0 / 334 | – | – | Offen. Salz unter 0,01 g, daher kein exakter Wert |
| Reis, weiß, trocken | [C352000](https://blsdb.de/food?foodId=37919) | 7,9 / 351 | [4-22](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=16) · 3,1 | [7-24](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=20) | Passend |
| Roggenvollkornbrot | [B121000](https://blsdb.de/food?foodId=38110) | 6,0 / 193 | [4-1](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=15) · 0,6 | [7-2](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=19) | Mischbrot |
| Vollkornnudeln, trocken | [E510000](https://blsdb.de/food?foodId=37922) | 14,3 / 356 | [4-16](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=15) · 0,7 | [7-18](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=19) | Nudeln allgemein |
| Weizenbrötchen | [B511000](https://blsdb.de/food?foodId=38113) | 10,1 / 280 | [4-3](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=15) · 0,7 | – | Passend. Vitamin B12 und Cholesterin unter der Nachweisgrenze. |

<a name="gruppe-6"></a>

## Hülsenfrüchte

| Lebensmittel | Nährwerte | g / kcal | CO₂e | Weitere Umweltwerte | Zuordnung und Hinweise |
|---|---|---:|---|---|---|
| Ackerbohnen, trocken | [H750100](https://blsdb.de/food?foodId=38570) | 27,0 / 339.526 | – | – | Offen. Ackerbohne, auch Favabohne genannt Energie neu geschätzt (BLS-Korrekturen 08/2026, Abschnitt 3.5, https://blsdb.de/bls). |
| Bohnenaufstrich · Nabio Bayerische Art | [Handel](https://www.rewe.de/shop/p/nabio-bio-aufstrich-bayerische-art-vegan-135g/9963469) | 4,1 / 177 | – | – | Offen. Aufstrich mit 23 % weißen Bohnen |
| Erbsen, tiefgekühlt | [G760200](https://blsdb.de/food?foodId=38557) | 4,9 / 77 | [1-25](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=9) · 1,2 | – | Passend |
| Erbsen, trocken | [G760400](https://blsdb.de/food?foodId=38576) | 23,0 / 311 | [1-24](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=9) · 2,3 | – | Passend |
| Erbsenmehl | [H710400](https://blsdb.de/food?foodId=38960) | 20,9 / 280 | – | – | Offen |
| Hummus | [H960000](https://blsdb.de/food?foodId=43318) | 5,9 / 324 | – | – | Ohne ifeu-Wert. [Brotbelag · AGRIBALYSE FR](https://agribalyse.ademe.fr/app/aliments/25621) · 1,2713502 kg CO₂e/kg. Valin im BLS 0 g je 100 g, eigene Plausibilitätsprüfung, Wert offen. |
| Kichererbsen, Dose | [H720902](https://blsdb.de/food?foodId=45895) | 7,5 / 136 | [1-41](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=9) · 1,3 | – | Abtropfgewicht unklar. Nährwerte abgetropft |
| Kichererbsen, gekocht | [G770432](https://blsdb.de/food?foodId=42409) | 8,4 / 151 | – | – | Offen |
| Kichererbsen, trocken | [G770400](https://blsdb.de/food?foodId=38579) | 18,6 / 317 | – | – | Offen |
| Kidneybohnen, Dose | [H742902](https://blsdb.de/food?foodId=45370) | 8,5 / 125.4 | – | – | Offen. Nährwerte abgetropft Energie neu geschätzt (BLS-Korrekturen 08/2026, Abschnitt 3.5, https://blsdb.de/bls). |
| Kidneybohnen, gekocht | [H742132](https://blsdb.de/food?foodId=40096) | 8,6 / 126.4 | – | – | Offen. Energie neu geschätzt (BLS-Korrekturen 08/2026, Abschnitt 3.5, https://blsdb.de/bls). Salz offen, da Natrium unter der Messgrenze liegt. |
| Kidneybohnen, trocken | [H742100](https://blsdb.de/food?foodId=38571) | 22,8 / 309.2 | – | – | Offen. Energie neu geschätzt (BLS-Korrekturen 08/2026, Abschnitt 3.5, https://blsdb.de/bls). |
| Linsen, Dose | [H730902](https://blsdb.de/food?foodId=46106) | 9,0 / 119 | [1-48](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=9) · 1,7 | – | Abtropfgewicht unklar. Nährwerte abgetropft |
| Linsen, trocken | [H725100](https://blsdb.de/food?foodId=38575) | 23,4 / 323 | [1-46](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=9) · 1,2 | – | Passend |
| Lupinenmehl | [H731400](https://blsdb.de/food?foodId=38959) | 37,7 / 327 | [3-13](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=13) · 0,4 | – | Passend |
| Rote Linsen, gekocht | [H730032](https://blsdb.de/food?foodId=41008) | 8,8 / 113 | – | – | Offen. Gekochte rote Linsen, kein Faktor aus Trockenware übernommen |
| Weiße Bohnen · d’aucy, Dose | [Produkt](https://daucy.de/sortiment/weisse-bohnen) | 6,2 / 90 | – | – | Offen. Abtropfgewicht |

<a name="gruppe-7"></a>

## Milch & Ei

| Lebensmittel | Nährwerte | g / kcal | CO₂e | Weitere Umweltwerte | Zuordnung und Hinweise |
|---|---|---:|---|---|---|
| Cheddar, mind. 50 % i. Tr. | [M303700](https://blsdb.de/food?foodId=38618) | 23,0 / 387 | [2-13](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=11) · 6 | – | Hartkäse wie Emmentaler |
| Feta | [M012200](https://blsdb.de/food?foodId=38002) | 15,7 / 284 | [2-12](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=11) · 7 | – | Passend. Ballaststoffe unter Nachweisgrenze |
| Frischkäse · Almette Natur | [Produkt](https://www.almette.de/produkt/almette-natur/) | 5,6 / 263 | [2-10](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=11) · 5,5 | – | Frischkäse allgemein |
| Gouda, 48 % i. Tr. | [M402600](https://blsdb.de/food?foodId=38277) | 22,5 / 379 | [2-8](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=11) · 5,7 | [7-13](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=19) | Käse im Durchschnitt. [Brotbelag · AGRIBALYSE FR](https://agribalyse.ademe.fr/app/aliments/12736) · 5,4605149 kg CO₂e/kg |
| Halloumi, Grillkäse | [M524500](https://blsdb.de/food?foodId=38648) | 21,5 / 315 | [2-8](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=11) · 5,7 | [7-13](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=19) | Käse im Durchschnitt. Für vegetarische Gerichte auf mikrobielles Lab achten. |
| Hühnerei, roh | [E111100](https://blsdb.de/food?foodId=38141) | 13,2 / 135 | [2-3](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=11) · 3 | [7-5](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=19) | Ei, Schalenanteil unberücksichtigt |
| Joghurt mit Magermilchpulver | [M148300](https://blsdb.de/food?foodId=38605) | 4,2 / 74 | [2-4](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=11) · 1,7 | – | Naturjoghurt im Becher |
| Joghurt, laktosefrei | [M1E3300](https://blsdb.de/food?foodId=38606) | 4,0 / 68 | [2-4](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=11) · 1,7 | – | Naturjoghurt im Becher |
| Körniger Frischkäse | [M711100](https://blsdb.de/food?foodId=38681) | 11,8 / 73 | – | – | Offen. Cystein im BLS 0 g je 100 g, eigene Plausibilitätsprüfung, Wert offen. |
| Magerquark | [M713100](https://blsdb.de/food?foodId=38285) | 11,8 / 66 | [2-27](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=12) · 2,4 | – | Magerquark, 10 % laut ifeu |
| Skyr natur | [M710100](https://blsdb.de/food?foodId=38683) | 10,3 / 64 | – | – | Offen |
| Vollmilch, 3,5 % | [M111300](https://blsdb.de/food?foodId=38263) | 3,5 / 62 | [2-16](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=11) · 1,4 | [7-15](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=19) | ESL-Vollmilch im Karton |
| Vollmilch, laktosefrei | [M114300](https://blsdb.de/food?foodId=38596) | 3,5 / 62 | [2-16](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=11) · 1,4 | – | ESL-Vollmilch im Karton |

<a name="gruppe-8"></a>

## Nüsse, Saaten & Öl

| Lebensmittel | Nährwerte | g / kcal | CO₂e | Weitere Umweltwerte | Zuordnung und Hinweise |
|---|---|---:|---|---|---|
| Erdnussmus | [H110800](https://blsdb.de/food?foodId=38559) | 29,0 / 620 | [4-7](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=15) · 2 | – | Erdnussbutter |
| Erdnüsse, geröstet | [H110600](https://blsdb.de/food?foodId=38437) | 29,0 / 620 | – | – | Offen. ifeu nennt Nüsse mit Schale, hier geröstete Kerne |
| Haselnüsse | [H130100](https://blsdb.de/food?foodId=38221) | 16,2 / 667 | – | – | Offen. Salz offen, da Natrium unter der Messgrenze liegt. |
| Leinsamen | [H410100](https://blsdb.de/food?foodId=38230) | 22,3 / 470 | [1-45](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=9) · 1,4 | – | Passend |
| Mandeln | [H210100](https://blsdb.de/food?foodId=38563) | 22,3 / 544 | – | – | Offen. Calcium berichtigt (BLS-Korrekturen 08/2026, Abschnitt 2, https://blsdb.de/bls). |
| Pistazien | [H250100](https://blsdb.de/food?foodId=38565) | 20,8 / 599 | – | – | Offen |
| Rapsöl | [Q180000](https://blsdb.de/food?foodId=38746) | 0,0 / 900 | [4-21](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=16) · 3,3 | [7-23](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=20) | Einwegglas |
| Sonnenblumenkerne | [H430100](https://blsdb.de/food?foodId=38232) | 26,1 / 564 | [4-24](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=16) · 1,5 | [7-30](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=20) | Passend. Salz offen, da Natrium unter der Messgrenze liegt. |
| Walnusskerne | [H120100](https://blsdb.de/food?foodId=38435) | 16,1 / 721 | – | – | Offen. ifeu nennt Nüsse mit Schale, hier nur Kerne Salz offen, da Natrium unter der Messgrenze liegt. |

<a name="gruppe-9"></a>

## Obst & Gemüse

| Lebensmittel | Nährwerte | g / kcal | CO₂e | Weitere Umweltwerte | Zuordnung und Hinweise |
|---|---|---:|---|---|---|
| Apfel | [F110100](https://blsdb.de/food?foodId=38147) | 0,4 / 58 | [1-5](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=8) · 0,3 | [7-1](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=19) | Passend |
| Brokkoli | [G312100](https://blsdb.de/food?foodId=38192) | 3,6 / 35 | [1-19](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=9) · 0,3 | – | Passend. Rohgewicht |
| Champignons | [K701100](https://blsdb.de/food?foodId=38256) | 3,7 / 28 | [1-21](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=9) · 1,3 | – | Passend |
| Eisbergsalat | [G103100](https://blsdb.de/food?foodId=38529) | 0,8 / 15 | [1-66](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=10) · 0,4 | – | Gewaschene Salatmischung. Phenylalanin in Prüfung (BLS-Korrekturen 08/2026, Abschnitt 7.6, https://blsdb.de/bls). |
| Gurke | [G520100](https://blsdb.de/food?foodId=38203) | 1,1 / 16 | [1-63](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=10) · 0,4 | – | Salatgurke ohne Folie |
| Kartoffeln, mit Schale | [K120100](https://blsdb.de/food?foodId=38587) | 2,0 / 86 | [1-38](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=9) · 0,2 | [7-12](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=19) | Passend |
| Möhren | [G620100](https://blsdb.de/food?foodId=38211) | 0,8 / 40 | [1-37](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=9) · 0,1 | – | Passend |
| Paprika, rot | [G543100](https://blsdb.de/food?foodId=37929) | 1,0 / 36 | [1-51](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=9) · 0,6 | – | Passend |
| Spinat | [G211100](https://blsdb.de/food?foodId=38433) | 2,1 / 18 | [1-69](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=10) · 0,2 | – | Passend |
| Tomaten | [G561100](https://blsdb.de/food?foodId=38205) | 0,9 / 22 | [1-71](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=10) · 0,8 | [7-33](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=20) | Passend |
| Tomaten, Konserve | [G560900](https://blsdb.de/food?foodId=46102) | 1,1 / 19 | [1-78](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=10) · 1,8 | – | Passierte Tomaten in der Dose. Mit Saft gewogen. |
| Zuckermais, Dose | [G570902](https://blsdb.de/food?foodId=38207) | 2,7 / 79 | [1-49](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=9) · 1,2 | – | Abtropfgewicht unklar. Nährwerte abgetropft. |
| Zwiebel | [G480100](https://blsdb.de/food?foodId=38201) | 1,2 / 34 | [1-86](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=10) · 0,2 | – | Passend |

<a name="gruppe-10"></a>

## Pflanzliche Alternativen

| Lebensmittel | Nährwerte | g / kcal | CO₂e | Weitere Umweltwerte | Zuordnung und Hinweise |
|---|---|---:|---|---|---|
| Alpro Skyr-Alternative ohne Zucker | [Produkt](https://www.alpro.com/de-de/products/plant-based-alternative-to-yogurt/skyr-style-unsweetened-400g) | 5,8 / 60 | – | – | Offen |
| Erbsendrink · vly Ungesüsst | [Produkt](https://www.vlyfoods.com/products/ungesuesst) | 2,4 / 37 | – | – | Offen. Je 100 ml, nicht auf Gewicht umgerechnet |
| Haferdrink, ungesüßt | [C660000](https://blsdb.de/food?foodId=38136) | 0,7 / 29 | [2-22](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=12) · 0,3 | [7-16](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=19) | Haferdrink allgemein |
| Sojadrink, angereichert | [H841400](https://blsdb.de/food?foodId=38969) | 3,2 / 30 | [2-24](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=12) · 0,4 | [7-17](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=19) | Sojadrink allgemein. Mit Vitaminen und Calcium angereichert |
| Sojadrink, ungesüßt | [H841100](https://blsdb.de/food?foodId=38581) | 3,2 / 30 | [2-24](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=12) · 0,4 | [7-17](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=19) | Sojadrink allgemein |
| Sojajoghurt, ungesüßt | [H844000](https://blsdb.de/food?foodId=38240) | 4,2 / 44 | [2-7](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=11) · 0,6 | [7-11](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=19) | Sojaalternative im Becher |
| Violife Würzig, Kokosölbasis | [Produkt](https://www.violife.com/de-de/unsere-produkte/wuerzig-scheiben) | 5,2 / 332 | [2-15](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=11) · 2 | – | Käsealternative auf Kokosfettbasis |

<a name="gruppe-11"></a>

## Proteinpulver

| Lebensmittel | Nährwerte | g / kcal | CO₂e | Weitere Umweltwerte | Zuordnung und Hinweise |
|---|---|---:|---|---|---|
| Erbsenproteinisolat · nu3 | [Handel](https://www.shop-apotheke.com/fitness/8101157/nu3-premium-vegan-protein-erbse.htm) | 79,2 / 410 | – | – | Offen |
| Molkenprotein · Naduria, neutral | [Produkt](https://naduria.de/products/bio-whey-protein-neutral-300g) | 76,0 / 382 | – | – | Offen. Pulver, unzubereitet. Aminosäuren laut Hersteller Naduria. |
| Sojaproteinisolat · Bulk, aromatisiert | [Produkt](https://www.bulk.com/de/products/soja-protein-isolat-90-de/bpb-spi9-0000?o=MTc5LTI1LDE3OC02OTI%3D) | 84,0 / 357 | – | – | Offen. Angabe für eine aromatisierte Variante |

<a name="gruppe-12"></a>

## Snacks

| Lebensmittel | Nährwerte | g / kcal | CO₂e | Weitere Umweltwerte | Zuordnung und Hinweise |
|---|---|---:|---|---|---|
| EDEKA Bio Linsenwaffeln | [Produkt](https://www.edeka.de/sortiment/4311501004920/) | 25,0 / 378 | – | – | Offen |
| KoRo Favabohnen Jalapeño | [Produkt](https://www.korodrogerie.de/geroestete-favabohnen-jalapeno-500-g) | 23,0 / 467 | – | – | Offen. Gewürzter Snack mit Ackerbohnen |
| KoRo Kichererbsen, geröstet | [Produkt](https://www.korodrogerie.de/kichererbsen-geroestet-und-gesalzen-1-kg) | 19,0 / 428 | – | – | Offen |
| KoRo schwarze Sojabohnen, geröstet | [Produkt](https://www.korodrogerie.de/geroestete-und-gesalzene-schwarze-sojabohnen-750-g) | 47,0 / 419 | – | – | Offen |
| Seeberger Fava-Mix | [Handel](https://www.rewe.de/shop/p/seeberger-crunchy-fava-snack-gesalzen-vegan-125g/8888910) | 25,0 / 487 | – | – | Offen. Mix mit 33 % Ackerbohnen, auch Mandeln und Kichererbsen |

<a name="gruppe-13"></a>

## Soja & Seitan

| Lebensmittel | Nährwerte | g / kcal | CO₂e | Weitere Umweltwerte | Zuordnung und Hinweise |
|---|---|---:|---|---|---|
| Seidentofu | [H861100](https://blsdb.de/food?foodId=37936) | 4,6 / 46 | – | – | Offen |
| Seitan | [C558000](https://blsdb.de/food?foodId=40199) | 28,4 / 199 | [3-22](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=14) · 2,5 | [7-28](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=20) | Passend |
| Sojagranulat, trocken | [H765000](https://blsdb.de/food?foodId=38236) | 50,2 / 351 | [3-23](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=14) · 1 | [7-29](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=20) | Passend |
| Taifun Räuchertofu Klassik | [Produkt](https://www.taifun-tofu.de/de/produkte/raeuchertofu-klassik) | 19,0 / 163 | [3-25](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=14) · 1 | – | Tofu allgemein. Zucker unter 0,5 g |
| Taifun Tofu natur | [Produkt](https://www.taifun-tofu.de/de/produkte/tofu-natur) | 15,0 / 131 | [3-25](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=14) · 1 | – | Tofu allgemein. Kohlenhydrate und Zucker jeweils unter 0,5 g |
| Tempeh | [USDA](https://fdc.nal.usda.gov/download-datasets/) | 20,3 / 192 | [3-24](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=14) · 0,7 | – | Passend. Ballaststoffe geschätzt · BLV 7.1, ID 14251 · https://webapp.prod.blv.foodcase-services.com/de/downloads/ · Cystin als Cystein |
| Tofu natur | [H861000](https://blsdb.de/food?foodId=37935) | 15,5 / 115 | [3-25](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=14) · 1 | [7-32](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=20) | Passend |

<a name="gruppe-14"></a>

## Wurst & Schinken

| Lebensmittel | Nährwerte | g / kcal | CO₂e | Weitere Umweltwerte | Zuordnung und Hinweise |
|---|---|---:|---|---|---|
| Bratwurst, mittelgrob | [W222100](https://blsdb.de/food?foodId=43119) | 15,2 / 292 | [3-27](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=14) · 2,9 | – | Thüringer Rostbratwurst als Beispiel. Eine kleine Wurst à 80 g, eine à 100 g oder zwei à 75 g. |
| Bratwurst, mittelgrob · Grill | [W222172](https://blsdb.de/food?foodId=46038) | 17,1 / 325 | – | – | Offen. Gegart gewogen. Für die Klimarechnung das Einkaufsgewicht separat wählen. |
| Kochschinken | [W424000](https://blsdb.de/food?foodId=38903) | 22,5 / 130 | – | – | Offen. Eine bis drei Scheiben à 20 g. |
| Rindersalami | [W145000](https://blsdb.de/food?foodId=43597) | 21,6 / 395 | [3-29](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=14) · 7,9 | [7-34](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=20) | Wurstaufschnitt vom Rind. Eine, zwei oder vier Scheiben à 10 g. |

<a name="gruppe-15"></a>

## Würzen

| Lebensmittel | Nährwerte | g / kcal | CO₂e | Weitere Umweltwerte | Zuordnung und Hinweise |
|---|---|---:|---|---|---|
| Basilikum, frisch | [G061000](https://blsdb.de/food?foodId=38178) | 3,1 / 23 | – | – | Offen |
| BIO Curry mild, Gewürzmischung | [Produkt](https://foodieandfriends.de/products/currymild) | 14,9 / 332.6 | – | – | Offen. Foodie & Friends, GTIN 4260404393283. Ballaststoffe fehlen. |
| Ingwer | [R211200](https://blsdb.de/food?foodId=38957) | 1,9 / 48 | – | – | Offen |
| Jodsalz | [R114000](https://blsdb.de/food?foodId=38763) | 0,0 / 0 | – | – | Offen. Salz aus Natrium gemäß BLS. Keine Energie, daher keine Angabe je kcal. |
| Pfeffer, schwarz | [R258100](https://blsdb.de/food?foodId=38324) | 10,9 / 304 | – | – | Offen |
| Senf, mittelscharf | [R132000](https://blsdb.de/food?foodId=38318) | 5,5 / 111 | – | – | Offen |

## Herkunft und Nutzung

Max Rubner-Institut (2025), [Bundeslebensmittelschlüssel 4.0](https://blsdb.de/download), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Namen wurden gekürzt, Werte ausgewählt, für diese Anzeige gerundet und mit Umweltangaben verknüpft. Für Produktdaten und die ifeu-Studie gelten die jeweiligen Quellenbedingungen. Der Ballaststoffwert für Wheaty stammt ergänzend vom [Grünen Boten](https://www.gruener-bote.de/Produkte/?showProduct=WHE13). Weitere Angaben zu Herkunft, Grenzen und Rechenwegen stehen unter [Quellen](QUELLEN.md) und [Methodik](METHODIK.md).
