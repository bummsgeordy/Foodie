# Quellen, Belege und Grenzen

[Zur Website](https://bummsgeordy.github.io/Foodie/) · [Anleitung](README.md) · [Einzelnachweise aller Lebensmittel](LEBENSMITTEL.md) · [Rechenwege](METHODIK.md)

**Dokumentationsstand 12. Dezember 2026.** Die Jahreszahlen beziehen sich auf die jeweilige Datenbasis oder Veröffentlichung. Rezepturen und Bezugsregionen können sich seit der Prüfung geändert haben.

## Welche Quelle beantwortet welche Frage?

| Frage | Zuerst nachsehen | Aussagegrenze |
|---|---|---|
| Was steckt konkret in meiner Packung? | Etikett der aktuellen Variante, dann Produkt- oder Händlerseite | Rezeptur, Packungsgröße und Absatzland können abweichen. |
| Was ist für die Lebensmittelart typisch? | Bundeslebensmittelschlüssel (BLS) mit genauer Zustandsangabe | Referenzwert für das Lebensmittel. Keine Chargenmessung. |
| Welche Emissionen werden bis zum deutschen Einzelhandel zugerechnet? | ifeu-Studie, Tabellen 1–4 | Durchschnitts- oder Szenariowert von 2019. Keine Markenbilanz. |
| Wie beurteile ich ein Ernährungsmuster? | DGE-Empfehlungen und Positionspapiere | Orientierung für definierte Bevölkerungsgruppen. Ein Tagesziel aus der App ist eine Nutzereingabe. |
| Welche sozialen Risiken gibt es? | Amtliche Statistiken, ILO, Standards und Berichte der Unternehmen | Ein Risiko in einer Region belegt keinen Verstoß bei einem bestimmten Anbieter. |

## Neue Ansichten und ihre Belege

### Protein und Bewertung

| Quelle | Verwendung und Grenze |
|---|---|
| [Macdonald, Frontiers in Sustainable Food Systems 2026, 10.3389/fsufs.2026.1677796](https://www.frontiersin.org/journals/sustainable-food-systems/articles/10.3389/fsufs.2026.1677796/full) | Perspektivbeitrag zum BPI für 20 proteinreiche Produkte. Verknüpft ökologische und personenbezogene Merkmale, etwa gesättigte Fettsäuren, Natrium, Preis und Verfügbarkeit. Britische Preise, Quintile, binäre Proteinbewertung und Gesamtpunkte werden nicht übertragen. Die Regler sind eine eigenständige Entscheidungshilfe. |
| [FAO, Food and Nutrition Paper 92, 2013, Tab. 5](https://www.fao.org/4/i3124e/i3124e.pdf#page=38) | Referenzmuster der neun unentbehrlichen Aminosäuregruppen für ältere Kinder, Jugendliche und Erwachsene. Die Referenz ist je Gramm Protein definiert. |
| [Moughan und Lim, 2024, DOI 10.3389/fnut.2024.1389719](https://pmc.ncbi.nlm.nih.gov/articles/PMC11252030/) | Übersicht über DIAAS, Verdaulichkeit, verfügbares Lysin, Werte über 100 und Mischungen, besonders Abschnitt 6.7. Der BLS-Anteil der App enthält keine ilealen Verdaulichkeitskoeffizienten. |
| [Han et al., Plants 2021, 10, 1999](https://www.mdpi.com/2223-7747/10/10/1999) · [PubMed](https://pubmed.ncbi.nlm.nih.gov/34685808/) | Tab. 3 und Methoden. Gekochte, getrocknete und vermahlene Zutaten im Schweinemodell, älteres Referenzmuster. DIAAS für Hirse 22, 32 % Mungbohnen mit 68 % Hirse 66, Mungbohnen 93. Keine Schätzung für beliebige BLS-Mahlzeiten. |
| [Protein DIAAS calculator](https://www.diaas-calculator.com/protein-diaas-and-carbon-footprint-calculator) | Interaktiver Vergleich von Mischungen und Klimawerten, Muster über drei Jahre, unterschiedliche Kennzeichnung von DIAAS und PDCAAS, teils AGRIBALYSE 3.1.1. Als Bedienbeispiel und externe Vertiefung genutzt. Die Zahlen in Foodie stammen aus den jeweiligen Originalquellen. |
| [BLS 4.0, MRI](https://blsdb.de/download) · [Einzelbelege](LEBENSMITTEL.md) | Ergänzt wurden Fett, verfügbare Kohlenhydrate, Zucker, Vitamin D, B₂, Folat-Äquivalente, B₁₂, Natrium, Kalium, Magnesium, Phosphor, Zink, Iodid, α-Linolensäure, Cholesterin und elf Aminosäuren. Quellenmethoden reichen von Analyse bis Rezept- und Musterberechnung. Iodid ist die ausgewiesene BLS-Größe. Selen wird hier nicht beziffert. |

Die 97 BLS-Zeilen verweisen mit Identifikator und Code auf die jeweilige BLS-Variante. Die Zahlen beziehen sich auf den jeweiligen Zustand. Fehlende Angaben, Spuren, Werte unterhalb der Nachweisgrenze (LOD) oder Bestimmungsgrenze (LOQ) bleiben in der Anwendung leer. Eine explizite Zahl 0 bleibt erhalten, auch wenn sie im BLS rechnerisch abgeleitet ist. Einzelmethoden stehen jeweils im BLS. Die Methodenangabe in der CSV fasst die elf Aminosäurefelder zusammen.

### Umwelt und Lieferketten

| Anzeige | Primärbeleg und Bezugsrahmen |
|---|---|
| Deutsche Ernährungsbilanz | [UBA Texte 164/2026, Modellierung der ökologischen Effekte der überarbeiteten DGE-Ernährungsempfehlungen, Tab. 22](https://www.umweltbundesamt.de/system/files/medien/11850/publikationen/2026-11/164_2026_TEXTE.pdf#page=112). Das Modell der derzeitigen Ernährung beruht auf unterschiedlichen Mehrjahresmitteln, überwiegend 2019–2022, siehe [Tab. 4](https://www.umweltbundesamt.de/system/files/medien/11850/publikationen/2026-11/164_2026_TEXTE.pdf#page=67). Die Berechnung der Anteile und die Abweichung vom Erklärungstext sind in der [Methodik](METHODIK.md) festgehalten. |
| Kochen, Kühlung, Spülen und Einkaufsfahrt | [UBA, S. 115–116, Abb. 8](https://www.umweltbundesamt.de/system/files/medien/11850/publikationen/2026-11/164_2026_TEXTE.pdf#page=115). Angaben zur Konsumphase des Modells. Die Entwicklung einer individuellen Küche lässt sich daraus nicht ableiten. |
| Transport und Verpackung im Beispiel | ADEME, AGRIBALYSE 3.2, Ansichten „Impact (Score Unique PEF)“ für [rohe Tomaten, 20047_1](https://agribalyse.ademe.fr/app/aliments/20047_1) und [gekochte grüne Linsen, 20587](https://agribalyse.ademe.fr/app/aliments/20587). Anteile am französischen Umweltindikator, gerundete Prozentwerte. Die Anteile betreffen weder das Treibhauspotenzial allein noch den deutschen Einzelhandel. |
| Saisonkalender | [NDR, heimisches Angebot](https://www.ndr.de/ratgeber/verbraucher/Saisonkalender-fuer-heimisches-Gemuese-Obst-und-Salat,saisonkalender106.html) für Monatsintervalle, darunter Freiland, Lager und geschützter Anbau. [BZfE, Saisonkalender](https://www.bzfe.de/kueche-und-alltag/einkaufen/der-saisonkalender) und [Gemüse-Übersicht](https://www.bzfe.de/fileadmin/resources/Bildung/BZfE_Infografik_Saisonkalender_gemuese_A4q_web.pdf) zur Vertiefung. Die drei Tomatenwerte basieren auf ifeu, Tab. 1. |
| Abfälle | [Umweltbundesamt, Bezugsjahr 2024](https://www.umweltbundesamt.de/presse/pressemitteilungen/lebensmittelabfaelle-haushalte-warfen-2024-deutlich). 4,74 Mio. Tonnen bzw. 56,7 kg je Person in deutschen Privathaushalten. Zusammen mit unvermeidbaren Bestandteilen erfasst. |
| Bezahlbarkeit | [Eurostat, EU-SILC 2024, ilc_mdes03](https://ec.europa.eu/eurostat/web/products-eurostat-news/w/ddn-20250828-1). Selbstberichtete finanzielle Einschränkung bei einer Mahlzeit mit Fleisch, Fisch oder vegetarischer Entsprechung an jedem zweiten Tag. Die 8,5 % beziehen sich auf die EU-Bevölkerung. |
| Eier und Haltung | [BZfE, Eier vom Einkauf in die Küche](https://www.bzfe.de/kueche-und-alltag/vom-acker-bis-zum-teller/eier/eier-vom-einkauf-in-die-kueche). Die Kennzeichnung betrifft Haltungsform und Erzeugerbetrieb. Keine Aussage über die Gesundheit eines einzelnen Tieres. |

### Gesundheit in zehn Schritten

Diese Kurztexte übersetzen allgemeine Empfehlungen in praktische Entscheidungen. Die Website berechnet kein Krankheitsrisiko, keine Glukoseantwort und keine medizinischen Zielwerte.

| Thema | Vertiefung |
|---|---|
| Herz, Gefäße, Fettqualität, Salz | [DGE · Pflanzliche Öle](https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/pflanzliche-oele) und [DGE-Empfehlungen](https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/dge-empfehlungen/) |
| Typ-2-Diabetes | [diabinfo · Ernährung bei Typ-2-Diabetes](https://www.diabinfo.de/leben/typ-2-diabetes/behandlung/ernaehrung.html) |
| Gewicht, Sättigung und Energiedichte | [DGE · Energiedichte](https://www.dge.de/wissenschaft/fachinformationen/niedrige-energiedichte-bei-lebensmitteln/) |
| Muskelgesundheit im Alter | [DGE · Körperzusammensetzung und Nährstoffe](https://www.dge.de/gesunde-ernaehrung/gezielte-ernaehrung/aeltere-menschen/koerperzusammensetzung-und-kritische-naehrstoffe-im-alter/) und [Referenzwerte für Protein](https://www.dge.de/wissenschaft/referenzwerte/protein/) |
| Knochen | [gesund.bund.de · Osteoporose](https://gesund.bund.de/osteoporose) |
| Schilddrüse | [DGE · Jod](https://www.dge.de/presse/meldungen/2025/neue-referenzwerte-fuer-die-jodzufuhr/) und [Fragen zu pflanzlicher Ernährung, u. a. Selen](https://www.dge.de/gesunde-ernaehrung/faq/faqs-vegane-ernaehrung) |
| Vegetarische und vegane Kost | [DGE · Milchalternativen](https://www.dge.de/wissenschaft/stellungnahmen-und-positionspapiere/positionen/dge-positionspapier-milch-milchalternativen/) und [vegane Ernährung](https://www.dge.de/gesunde-ernaehrung/faq/faqs-vegane-ernaehrung) |
| Chronische Nierenkrankheit | [KDIGO 2024, Executive Summary, Kapitel 3.3](https://kdigo.org/wp-content/uploads/2017/02/KDIGO-2024-CKD-Guideline-Executive-Summary.pdf#page=10). Individualisierung von Natrium, Phosphor, Kalium und Protein. Keine pauschalen Verbotslisten. |
| Darm und Ballaststoffe | [DGE · Fragen und Antworten](https://www.dge.de/gesunde-ernaehrung/faq/ausgewaehlte-fragen-und-antworten-zu-ballaststoffen/) |
| Lebensmittelverarbeitung | [DGE · Einordnung hochverarbeiteter Lebensmittel](https://www.dge.de/presse/meldungen/2025/hochverarbeitete-lebensmittel-dge-beleuchtet-kontroverses-thema/). NOVA ist ein Verarbeitungssystem. Für die Auswahl werden zusätzlich Zusammensetzung und Verwendungszweck betrachtet. |

### Weitere Datenquellen für Einzelfragen

Die folgenden Angebote sind Recherchewege. Sie liefern keine stillen Ersatzwerte für Lücken in dieser Ausgabe.

| Frage | Wo nachsehen? | Warum separat? |
|---|---|---|
| Welche Nährwerte hat ein US-Lebensmittel? | [USDA FoodData Central](https://fdc.nal.usda.gov/data-documentation/) | Sorte, Anreicherung, Verarbeitung und Definition der Nährstoffe abgleichen. |
| Ist meine Packung dieselbe Variante? | [Open Food Facts](https://de.openfoodfacts.org/) | Barcode und Etikettfoto helfen bei der Identifikation. Bei Abweichungen die aktuelle Packung prüfen. |
| Wie sähe ein eigenes Prozessmodell aus? | [ProBas des Umweltbundesamts](https://www.probas.umweltbundesamt.de/) | Nur mit konsistenter Bilanzgrenze und klarer Zuordnung nutzen. Sonst droht Doppelerfassung von Energie und Transport. |
| Wo werden Rohstoffe produziert? | [FAOSTAT](https://www.fao.org/faostat/en/) | Nationale Produktionsdaten belegen keine konkrete Liefercharge. |
| Welchen Wasserstress hat eine Anbauregion? | [WRI Aqueduct](https://www.wri.org/aqueduct/help-center/water-risk-indicators) | Ohne Anbauort und Bewässerungsverfahren wäre ein produktbezogener Risikowert spekulativ. |


## Nährwerte

**Max Rubner-Institut (2025).** Bundeslebensmittelschlüssel (BLS), Version 4.0 — Deutsche Nährstoffdatenbank. Karlsruhe. [Originaldaten und Lizenz](https://blsdb.de/download) · [DOI 10.25826/Data20251217-134202-0](https://doi.org/10.25826/Data20251217-134202-0) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

97 Datensätze stammen aus dem BLS. Erfasst sind Energie, Protein, Ballaststoffe, Salz, gesättigte Fettsäuren, Calcium und Eisen je 100 g essbarer Anteil. Die BLS-Seiten nennen je Nährstoff auch die Datenherkunft, etwa Analyse, Aggregation oder Formelberechnung.

**So prüfst du eine Angabe.** Suche im [Belegregister](LEBENSMITTEL.md) nach Tofu natur. Öffne [H861000](https://blsdb.de/food?foodId=37935) und gehe zum Nährstoffgehalt je 100 g. Dort sind 15,51 g Protein und 115 kcal hinterlegt. In der prozentualen Energieverteilung steht eine andere Zahl. Beide Angaben haben unterschiedliche Nenner. Falls ein Direktlink nicht funktioniert, suche den BLS-Code in der [Datenbank](https://blsdb.de/) oder im Download der Version 4.0.

**22 Produktbeispiele.** Die Verweise im Register führen zur jeweiligen Nährwerttabelle. Bei Seeberger und Nabio dienen REWE, bei nu3 die Shop Apotheke und bei weiteren Eigen- oder Handelsmarken die verlinkten Sortimentsseiten als Beleg. Für die verwendete Packung bitte Geschmacksrichtung und Bezugsmenge prüfen. Produktbeispiele stellen keine Bewertung der Marke dar.

| Besonderheit | Beleg und Entscheidung |
|---|---|
| Räucherung und Salz | [Taifun Naturtofu](https://www.taifun-tofu.de/de/produkte/tofu-natur) nennt 0,02 g Salz, [Räuchertofu Klassik](https://www.taifun-tofu.de/de/produkte/raeuchertofu-klassik) 1,7 g je 100 g. Beide erhalten im Atlas den allgemeinen Tofu-Klimafaktor als Ersatz. Der Unterschied in der Herstellung ist damit unbekannt. |
| Calcium bei Sojadrinks | [H841100](https://blsdb.de/food?foodId=38581) und [H841400](https://blsdb.de/food?foodId=38969) enthalten jeweils 3,22 g Protein je 100 g. Der BLS führt etwa 14,56 bzw. 120 mg Calcium. 200 g liefern rechnerisch rund 29 bzw. 240 mg. Die Differenz gilt für diese Datensätze. |
| Konserve | [d’aucy Weiße Bohnen](https://daucy.de/sortiment/weisse-bohnen) deklariert Nährwerte je 100 g Abtropfgewicht. Das Nettogewicht inklusive Flüssigkeit würde zu einer anderen Rechnung führen. |
| Analysegrenzen | Bei [Feta M012200](https://blsdb.de/food?foodId=38002) liegen Ballaststoffe unter der Nachweisgrenze. Bei [dmBio Linsenpasta](https://www.dm.de/p/d/1517830/dmbio-nudeln-fusilli-aus-roten-linsen) liegt Salz unter 0,01 g. Die App lässt beide Zahlenfelder offen. |
| Gemischte Snacks | [Seeberger Fava-Mix](https://www.rewe.de/shop/p/seeberger-crunchy-fava-snack-gesalzen-vegan-125g/8888910) enthält 33 % Ackerbohnen. [KoRo Jalapeño](https://www.korodrogerie.de/geroestete-favabohnen-jalapeno-500-g) enthält 79,9 %. Die Nährwerte gelten jeweils für den gesamten Snack. |
| Ergänzende Angabe | [Wheaty Seitami](https://www.wheaty.de/produkt/vegane-salami/) liefert die Produktdaten. [Grüner Bote](https://www.gruener-bote.de/Produkte/?showProduct=WHE13) nennt zusätzlich 4,7 g Ballaststoffe je 100 g. |
| Volumenbasis | [vly Ungesüsst](https://www.vlyfoods.com/products/ungesuesst) deklariert je 100 ml. Ein Klimafaktor pro kg wurde mangels geeigneter Daten nicht zugeordnet. |

Das Projekt kürzt Bezeichnungen, wählt Datensätze und Nährstoffe aus, rechnet auf andere Mengen um und verknüpft die Angaben mit einem unabhängigen Umweltmodell. Die Lizenz des BLS erstreckt sich nicht automatisch auf Produktseiten, Umweltberichte oder die gesamte Anwendung.

## Umweltbilanz für Deutschland

**Guido Reinhardt, Sven Gärtner und Tobias Wagner (2020).** Ökologische Fußabdrücke von Lebensmitteln und Gerichten in Deutschland. ifeu, Heidelberg. [Publikationsseite des Instituts](https://www.ifeu.de/publikation/oekologische-fussabdruecke-von-lebensmitteln-und-gerichtenin-deutschland) · [Bericht beim Umweltbundesamt](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf).

| Wo im Bericht? | Verwendung in Foodie |
|---|---|
| [Kapitel 3, S. 5–7](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=5) | Bilanzgrenzen, Bezugsgröße, Importmix, Transport, Landnutzungsänderungen und Gewichtung der Umweltindikatoren |
| [Tabelle 1, S. 8–10](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=8) | Obst, Gemüse, Hülsenfrüchte, Leinsamen und unterschiedliche Verarbeitungszustände |
| [Tabelle 2, S. 11–12](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=11) | Milch, Milchprodukte, Eier und pflanzliche Alternativen |
| [Tabelle 3, S. 13–14](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=13) | Rind, Schwein, Hähnchen, Fisch aus Aquakultur, Wurst, Lupinenmehl, Seitan, Sojagranulat, Tempeh und Tofu |
| [Tabelle 4, S. 15–16](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=15) | Getreide, Öle, Sonnenblumenkerne, Erdnussbutter und Brot |
| [Tabelle 7, S. 19–20](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=19) | Fläche, knappheitsgewichtetes Wasser, Phosphatgestein und Primärenergie für 27 Einträge. |
| [Kapitel 4.3, S. 21](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=21) | Interpretation, angemessene Vergleichsgrößen und Grenzen bei Verhaltensänderungen |

**Beispiel Saison und Anbau.** [Tabelle 1, Nr. 71–76](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=10) unterscheidet 0,3 kg CO₂e/kg für saisonale deutsche Tomaten, 0,4 für südeuropäische Freilandware und 2,9 für deutsche Winterware aus beheizten Gewächshäusern. Die Datenbank verwendet für „Tomaten“ 0,8 aus Nr. 71, den Jahresdurchschnitt. Das Herkunftsland allein reicht zur Einschätzung nicht aus.

**Warum ein gemeinsamer Bericht?** Im Portionsvergleich verwendet die App eine einheitliche Bilanzgrenze. Die ältere Klimadatenbasis begrenzt die Aktualität. Ein neuer produktspezifischer Fußabdruck sollte erst nach Prüfung von Bezugsjahr, Land, Masse, Bilanzgrenzen und Einbezug von Landnutzungsänderungen als direkter Vergleich erscheinen. Internationale Hintergrundliteratur wie [Poore und Nemecek, Science 2018](https://doi.org/10.1126/science.aaq0216) liefert Kontext zur Streuung von Produktionssystemen. Die Klimafaktoren je Lebensmittel kommen ausschließlich von ifeu. Das deutsche Warenkorbmodell des UBA ist davon getrennt.

## Ernährung und Gesundheit

Die Einkaufsbeispiele übertragen ausgewählte Empfehlungen auf vegetarische Mahlzeiten. Sie sind redaktionelle Vorschläge. Die DGE hat diese Rezepte und das Tool nicht bewertet.

| Aussage | Beleg | Einordnung |
|---|---|---|
| Eine vielfältige Auswahl mit Gemüse, Obst, Vollkorn, Hülsenfrüchten, Nüssen und pflanzlichen Ölen bildet den Rahmen. | [DGE-Empfehlungen](https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/dge-empfehlungen/) und [Fragen zu den lebensmittelbezogenen Empfehlungen](https://www.dge.de/gesunde-ernaehrung/faq/lebensmittelbezogene-ernaehrungsempfehlungen-dge/) | Die allgemeine DGE-Empfehlung richtet sich an gesunde Erwachsene von 18 bis 65 Jahren mit Mischkost. Die vegetarische Auswahl ist eine Übertragung. |
| Mindestens fünf Portionen Obst und Gemüse täglich, mindestens einmal pro Woche Hülsenfrüchte und täglich eine kleine Handvoll Nüsse. | [DGE zu Obst und Gemüse](https://www.dge.de/gesunde-ernaehrung/faq/lebensmittelbezogene-ernaehrungsempfehlungen-dge/) und [Hülsenfrüchten und Nüssen](https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/dge-empfehlungen/huelsenfruechte-und-nuesse/) | Die Grammangaben im Mahlzeitenrechner sind freiwillige Rechenbeispiele. |
| Hülsenfrüchte und Getreide können sich in der Aminosäurenzusammensetzung ergänzen. | [DGE, Fragen und Antworten zu Protein, S. 7](https://www.dge.de/fileadmin/dok/gesunde-ernaehrung/faq/DGE-FAQ-Protein-2021.pdf#page=7) und [Referenzwerte](https://www.dge.de/wissenschaft/referenzwerte/protein/) | Die App summiert Gramm Protein. Sie berechnet weder Verdaulichkeit noch eine Bewertung einzelner Aminosäuren. |
| Beim Milchersatz sind unter anderem Calcium, Jod, B₂ und B₁₂ relevant. | [DGE, Kuhmilch und pflanzliche Milchalternativen](https://www.dge.de/wissenschaft/stellungnahmen-und-positionspapiere/positionen/dge-positionspapier-milch-milchalternativen/) | Von diesen Nährstoffen bildet die App nur Calcium ab, soweit vorhanden. |
| Bei rein veganer Kost ist ein B₁₂-Präparat erforderlich. Weitere potenziell kritische Nährstoffe bedürfen der Planung. | [DGE-Position zur veganen Ernährung, 2024](https://www.dge.de/presse/meldungen/2024/positionspapier-zu-veganer-ernaehrung/) | Eine vollständige Nährstoffversorgung lässt sich mit dem Rechner nicht feststellen. |
| Bei bekanntem G6PD-Mangel Favabohnen meiden. | [King’s College Hospital, NHS, S. 4](https://www.kch.nhs.uk/wp-content/uploads/2023/01/pl-296.2-glucose-6-phosphate-dehydrogenase-deficiency-favism-or-g6pd-deficiency.pdf#page=4) und [Luzzatto und Arese, NEJM 2018](https://doi.org/10.1056/NEJMra1708111) | Der Hinweis betrifft Ackerbohnen und daraus hergestellte Zutaten. Es folgt daraus kein pauschales Verbot aller Hülsenfrüchte. |
| Die Art des Labs ist für streng vegetarisch hergestellten Käse relevant. | [V-Cert zu Lab](https://v-cert.org/de/ingredients/rennet/) | Kriterien eines Zertifizierers. Die Lebensmittelgruppe allein garantiert keine bestimmte Herstellung. |
| Für den rechnerischen Anteil von Protein am Tagesenergieziel gilt 4 kcal/g. | [Verordnung (EU) 1169/2011, Anhang XIV](https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:32011R1169) | Für die Gesamtenergie eines Lebensmittels nutzt die App den jeweiligen Quellenwert. |

## Soziales und Lieferketten

Hier sind Herkunftsangaben, Risikohinweise und Prüffragen getrennt. Es liegen keine chargengenauen Transportprotokolle, vollständigen Lieferantenlisten oder unabhängigen Lohnprüfungen für die Produktbeispiele vor. Keine der folgenden Informationen wird in eine numerische Sozialnote umgewandelt.

| Stufe | Belegbare Information | Was du konkret prüfen kannst |
|---|---|---|
| Anbau von Soja | Laut [Taifun, Nachhaltigkeitsbericht 2024, S. 9](https://www.taifun-tofu.de/media/pages/unsere-standards/18ecb5ef7b-1752751934/taifun_nachhaltigkeitsbericht_2024.pdf#page=9) kamen die verarbeiteten Tofu-Sojabohnen aus Vertragsanbau in Deutschland, Österreich und Frankreich. | Welche Herkunft nennt der Hersteller heute für die Bohnen meiner Charge? Weitere Zutaten können andere Bezugswege haben. |
| Haselnussernte | Laut [Destatis, Weihnachtsstatistik 2025, Abschnitt Haselnüsse](https://www.destatis.de/DE/Themen/Querschnitt/Weihnachten/Advent/_inhalt2025.html) kamen 2024 rund 71 % der deutschen Haselnussimporte aus der Türkei. Die [ILO, Jahresbericht 2025](https://www.ilo.org/publications/elimination-worst-forms-child-labour-seasonal-agriculture-hazelnut-2) behandelt Kinderarbeit in der dortigen saisonalen Ernte. | Wie werden Zulieferbetriebe erfasst und betroffene Familien unterstützt? Die Importquote misst keinen Anteil von Kinderarbeit. |
| Saisonarbeit in Deutschland | [Destatis, Agrarstrukturerhebung 2023](https://www.destatis.de/DE/Themen/Branchen-Unternehmen/Landwirtschaft-Forstwirtschaft-Fischerei/Landwirtschaftliche-Betriebe/Tabellen/arbeitskraefte-bundeslaender.html) weist 242.800 Saisonarbeitskräfte unter 875.900 Arbeitskräften aus. | Nach Lohn, Unterbringung und Beschwerdemöglichkeiten fragen. Die Zahl zählt Personen, keine Arbeitsstunden. |
| Verarbeitung | KoRo nennt für [Kichererbsen](https://www.korodrogerie.de/kichererbsen-geroestet-und-gesalzen-1-kg) die USA und Verarbeitung in Spanien, für [schwarze Sojabohnen](https://www.korodrogerie.de/geroestete-und-gesalzene-schwarze-sojabohnen-750-g) China und Verarbeitung in den Niederlanden. | Rohstoffherkunft, Verarbeitungsort und Verkauf in Deutschland unterscheiden. Transportmittel, Routen, Zwischenlager und Lohnniveau bleiben offen. |
| Milch und Käse | Das [BVL, Identitätskennzeichen, S. 2](https://www.bvl.bund.de/SharedDocs/Flyer/nach_Themen/12_Flyer_BLtU.pdf?__blob=publicationFile&v=7#page=2) erläutert die Betriebsnummer. | Das ovale DE-Kennzeichen identifiziert einen Betrieb. Wer die Herkunft der Milch wissen will, benötigt eine eigene Herkunftsangabe. |
| Bio-Kennzeichnung | Die [Europäische Kommission](https://agriculture.ec.europa.eu/farming/organic-farming/organic-logo_de) erläutert Kontrollstellencode und landwirtschaftliche Herkunft beim EU-Bio-Logo. | Was sagt der Aufdruck über die Rohstoffe aus? Eine konkrete Lohnhöhe lässt sich daraus nicht ableiten. |
| Mindestpreise und Prämien | [Fairtrade Deutschland, Wegweiser, S. 15](https://www.fairtrade-deutschland.de/fileadmin/DE/05_fuer_unternehmen/01_aktiv_werden/03_partner_werden/Fairtrade_Wegweiser-fuer-interessierte-Unternehmen.pdf#page=15) erläutert die Preis- und Prämienregeln. | Für welche Zutat und welche Erzeugerorganisation gilt der Standard? Eine Prämie belegt kein individuelles existenzsicherndes Einkommen. |
| Einkauf und Budget | Die [Verbraucherzentrale](https://www.verbraucherzentrale.de/wissen/vertraege-reklamation/kundenrechte/pflicht-zur-angabe-des-grundpreises-ermoeglicht-direkten-preisvergleich-10621) erklärt den Grundpreis nach Gewicht oder Volumen. | Preis pro tatsächlich genutzter Menge vergleichen. Trockenware, Abtropfgewicht und verzehrfertige Ware auseinanderhalten. |

**Was darüber hinaus offen bleibt.** Der Lebensmittelwert bündelt zahlreiche Stationen bis zur deutschen Kasse. Er enthält keine hier einzeln auslesbare Transport- oder Lohnbilanz. Die Vorschläge zu kurzen Einkaufswegen, gemeinsamer Zubereitung und der Nutzung von Resten sind praktische Handlungsmöglichkeiten. Der Atlas beziffert für sie keine pauschale Einsparung.

## Wenn Quellen voneinander abweichen

1. Lebensmittel, Variante, Bezugsland und Verarbeitungszustand abgleichen. Für das aktuelle Produkt sind die Angaben der vorliegenden Packung der beste Ausgangspunkt.
2. Bezugsgröße prüfen. 100 g essbarer Anteil, 100 g Verkaufsgewicht und 100 ml können zu unterschiedlichen Ergebnissen führen.
3. Bei Umweltfaktoren die Systemgrenze prüfen. Ein Wert am Hoftor und ein Wert an der Supermarktkasse beantworten unterschiedliche Fragen.
4. Eine unklare Angabe im Zweifel offenlassen. Bei einem Fehler bitte [ein Issue mit Datum, Link und Einheit](https://github.com/bummsgeordy/Foodie/issues/new) erstellen.


## Ergänzungen für Fleisch, Fisch und Hauptgerichte

In [LEBENSMITTEL.md](LEBENSMITTEL.md) führt jede Zeile direkt zum Datensatz, darunter die Garzustände von Rinderhack, gemischtem Hack, Rindersteak, Hähnchen, Pute, Schweinefilet, Lachs und Bratwurst. Der BLS ist die Nährwertquelle. Der ifeu-Bericht beschreibt den Fußabdruck bis zur Kasse, einschließlich der vorgelagerten Produktionsschritte. Für gegarte Gewichte setzt die App keinen pauschalen Umrechnungsfaktor an. Bei Rindfleisch und Hack weist die Studie auf erhebliche Unterschiede je nach Produktionssystem hin. Die Portionsgrößen sind redaktionelle Beispiele.

[Currymischung, DATA NatuRe](https://www.datanature.de/produktdetails/bio-curry-mild-in-einer-kompostierbaren-tute-cceb73a06e67) · GTIN 4260404393283. Für Ballaststoffe fehlen Zahlen. Bei Lachs roh weist der BLS Ballaststoffe unter der Nachweisgrenze aus. Beide Fälle werden bei der Rezeptanzeige als unvollständig markiert.

### Ernährung, Hygiene, Herkunft und Arbeit

- [DGE · Fleisch und Wurst](https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/dge-empfehlungen/fleisch-und-wurst/)
- [BfR · Küchenhygiene](https://www.bfr.bund.de/fragen-und-antworten/thema/lebensmittelinfektionen-im-privathaushalt-quellen-erkennen-risiken-vermeiden)
- [DGE · Ballaststoffe](https://www.dge.de/fileadmin/dok/gesunde-ernaehrung/faq/DGE-FAQ-Ballaststoffe-2021.pdf#page=4)
- [DGE · Salz](https://www.dge.de/gesunde-ernaehrung/faq/speisesalz/)
- [BMAS · Arbeitsschutz in der Fleischindustrie](https://www.bmas.de/DE/Service/Gesetze-und-Gesetzesvorhaben/arbeitsschutzkontrollgesetz.html)
- [Haltungsform und Tierwohl](https://www.verbraucherzentrale.de/wissen/lebensmittel/lebensmittelproduktion/von-haltungsform-bis-tierwohl-alles-zur-tierhaltungskennzeichnung-25484)
- [Herkunft und Erzeugercode](https://www.verbraucherzentrale.de/wissen/lebensmittel/kennzeichnung-und-inhaltsstoffe/herkunft-von-lebensmitteln-woher-kommen-fleisch-eier-obst-5431)
- [Fischerei und Aquakultur](https://www.verbraucherzentrale.de/wissen/umwelt-haushalt/nachhaltigkeit/nachhaltigen-fisch-kaufen-nicht-nur-auf-die-fischart-kommt-es-an-69647)

Die Hinweise zu Arbeits- und Haltungsbedingungen sind Prüffragen. Die Gerichte haben keinen festgelegten Erzeuger. Es lassen sich keine tatsächlichen Löhne, Verstöße, Haltungsbedingungen oder Siegel zuschreiben.

### Zutatenpreise für die 15 Varianten

Preisbeispiele aus öffentlich zugänglichen Angebots- und Sortimentsseiten, abgerufen im Dezember 2026. Abweichungen zwischen Regionen, Aktionszeiträumen, verschiedenen Marken und Packungsgrößen sind zu erwarten. Halloumi basiert auf einer gemeldeten Preisangabe. Sojaschnetzel dienen als Preisbeispiel für trockenes Granulat, Parboiled-Reis für weißen Reis und tiefgekühlter Lachs für das Filet. 2,99 € für zehn Eier bei 55 g essbarer Masse je Ei ergeben rund 5,44 €/kg. Die Auswahl der Preisbelege ändert die Nährwertquellen der Zutaten nicht.

| Zutat und Bezug | Beispiel in €/kg | Grundlage |
|---|---:|---|
| BIO Curry mild, Gewürzmischung | 55,00 | Rechenannahme |
| Basilikum, frisch | 60,00 | Rechenannahme |
| Brokkoli | 3,50 | Rechenannahme |
| Champignons | 5,00 | Rechenannahme |
| Eisbergsalat | 3,00 | Rechenannahme |
| Erbsen, tiefgekühlt | 2,60 | Rechenannahme |
| Erdnussmus | 7,00 | [Erdnussmus · 250 g](https://www.dm.de/p/d/1446281/dmbio-erdnussmus) |
| Gouda, 48 % i. Tr. | 9,53 | [Gouda · 450 g](https://www.aldi-sued.de/produkte/kaese/hartkaese-stueckkaese/k/1588161425467088) |
| Gurke | 2,50 | Rechenannahme |
| Haferflocken | 1,55 | [Haferflocken · 1 kg](https://www.dm.de/p/d/1442821/dmbio-haferflocken-feinblatt) |
| Halloumi, Grillkäse | 11,51 | [Halloumi · 225 g, gemeldeter Preis](https://www.supermarktcheck.de/rewe/sortiment/halloumi/) |
| Hähnchenbrustfilet, roh | 11,32 | [Hähnchenbrust · 600 g](https://www.aldi-sued.de/suchergebnisse?q=h%C3%A4hnchen+brustfilet) |
| Hühnerei, roh | 5,44 | [10 Eier · à 55 g ohne Schale](https://www.aldi-sued.de/produkt/landfreude-eier-aus-freilandhaltung-10er-packung-000000000000205265) |
| Ingwer | 9,00 | Rechenannahme |
| Jodsalz | 1,20 | Rechenannahme |
| Kartoffeln, mit Schale | 1,60 | Rechenannahme |
| Kichererbsen, Dose | 3,50 | Rechenannahme |
| Lachs, roh | 19,96 | [Lachs · 250 g, TK](https://www.aldi-sued.de/produkt/golden-seafood-lachsfilets-250-g-000000000000191385) |
| Linsen, trocken | 5,70 | [Grüne Linsen · 500 g](https://www.dm.de/p/d/3145654/dmbio-gruene-linsen) |
| Möhren | 1,50 | Rechenannahme |
| Pfeffer, schwarz | 35,00 | Rechenannahme |
| Rapsöl | 2,50 | Rechenannahme |
| Reis, weiß, trocken | 2,35 | [Parboiled-Reis · 1 kg](https://www.dm.de/p/d/1454973/dmbio-langkornreis-parboiled) |
| Rinderhack, roh | 11,58 | [Rinderhack · 500 g](https://www.aldi-sued.de/produkte/fleisch-fisch/hackfleisch/k/1588161425467061) |
| Rindersteak, Rücken, roh | 26,49 | [Rumpsteak · kg-Preis](https://www.aldi-nord.de/produkt/rumpsteak-1045148.html) |
| Seitan | 19,95 | [Seitan · 200 g](https://www.regionalwert-frischekiste.de/p/seitan-natur-10570?i=19&path=%2Fn_22%2Fg_39%2Fsg_38) |
| Senf, mittelscharf | 4,00 | Rechenannahme |
| Sojagranulat, trocken | 11,67 | [Sojaschnetzel · 150 g](https://www.dm.de/p/d/1454977/dmbio-soja-schnetzel) |
| Spinat | 8,00 | Rechenannahme |
| Tofu natur | 5,73 | [Naturtofu · 400 g](https://www.aldi-sued.de/produkte/vegetarisch-vegan/tofu-falafel-gemuesebaellchen/k/1588161425467046) |
| Tomaten | 3,50 | Rechenannahme |
| Tomaten, Konserve | 1,63 | [Tomatenstücke · 400 g](https://www.dm.de/p/d/1440255/dmbio-tomatenstuecke-natur) |
| Vollkornnudeln, trocken | 1,70 | [Vollkornspaghetti · 500 g](https://www.dm.de/p/d/1439640/dmbio-nudeln-spaghetti-aus-vollkorn-no-3) |
| Weizenbrötchen | 5,00 | Rechenannahme |
| Zuckermais, Dose | 3,80 | Rechenannahme |
| Zwiebel | 1,50 | Rechenannahme |
