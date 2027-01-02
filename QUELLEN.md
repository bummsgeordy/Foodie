# Quellen, Belege und Grenzen

[Zur Website](https://foodie.engert.me/) · [Anleitung](README.md) · [Einzelnachweise aller Lebensmittel](LEBENSMITTEL.md) · [Rechenwege](METHODIK.md)

**Dokumentationsstand 2. Januar 2027.** Die Jahreszahlen beziehen sich auf die jeweilige Datenbasis oder Veröffentlichung. Rezepturen und Bezugsregionen können sich seit der Prüfung geändert haben.

## Was lässt sich aus einem Tausch ableiten? · geprüft am 2. Januar 2027

**[Herz und Gefäße](https://foodie.engert.me/#kapitel/gesundheit/khk).** Der [Kommentar von Astrup et al. (2026)](https://doi.org/10.1038/s43016-026-01473-3) erläutert, warum beim Vergleich auch das gesamte Lebensmittel und die gewählte Alternative zählen. Er liefert keine eigenen Versuchsergebnisse. Ein Autor gibt Vortragshonorare an. Für die Küchenpraxis gelten weiterhin die [DGE-Empfehlungen zu pflanzlichen Ölen](https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/pflanzliche-oele) und die [WHO-Leitlinie zum Fettaustausch](https://www.who.int/publications/i/item/9789240073630).

- [Brassard et al. (2017), Abbildung 1 und Ergebnisteil](https://didierbrassard.github.io/files/Brassard_et_al_AJCN2017.pdf#page=4). Von 103 randomisierten Erwachsenen mit erhöhtem Bauchumfang und relativ niedrigem HDL beendeten 92 mindestens eine und 64 alle fünf vierwöchigen Phasen. Gleiche Energie in allen Phasen, vergleichbare Mengen gesättigter Fettsäuren in den Käse- und Butterphasen. HDL war der primäre Endpunkt. Das mittlere LDL lag mit Käse niedriger als mit Butter und höher als in den Phasen mit mehr ungesättigten Fetten. Die Milchwirtschaft war an der Förderung beteiligt.
- [Pradeilles et al. (2023)](https://pmc.ncbi.nlm.nih.gov/articles/PMC10721513/) schließen diesen Versuch ein. Sieben randomisierte Vergleiche ergaben für Käse gegenüber Butter eine mittlere LDL-Differenz von −0,19 mmol/l (95-%-Konfidenzintervall −0,27 bis −0,12). Kurze Dauer, hohe Testmengen und methodische Vorbehalte begrenzen die Übertragung auf den Alltag. Der [Atlas](https://naehrstoffatlas.engert.me/#fettsaeuren) erklärt die Mengen und die Lebensmittelstruktur.
- [Steen et al. (2026)](https://pubmed.ncbi.nlm.nih.gov/41397264/) betrachten in 17 randomisierten Studien auch klinische Ereignisse. Über fünf Jahre ist der mögliche absolute Nutzen bei hohem Ausgangsrisiko größer. Die Schätzungen sind unsicher und die Ersatznährstoffe unterschiedlich. Kein persönliches Risiko aus einem Tagesbalken oder einer Zutat ableiten.

**[Klima und Fläche](https://foodie.engert.me/#kapitel/umwelt/klima).** [Verstraeten et al. (2026)](https://doi.org/10.1038/s43016-026-01463-5) ordnen 125 Arbeiten nach Methoden und Themen. Die Suche fand im Februar 2022 statt. Eine formale Qualitätsbewertung der Einzelarbeiten fehlt. Die Häufigkeiten sind keine Gewichte für eine Rangliste. [Schäfer et al. (2026)](https://doi.org/10.29219/fnr.v70.13758) erproben 42 Modellvarianten mit Gesundheit, Umwelt und Nähe zum üblichen Verzehr. Diese Nähe ist nur eine Annäherung an Akzeptanz. Bezahlbarkeit und konkrete Lieferketten bleiben offen.

Die Klimadifferenz stammt weiterhin aus den unten dokumentierten ifeu-Werten. Der [Einkaufslink](https://foodie.engert.me/alltag-rezepte.html#spaghetti;portionen=1&tausch=50&ziel=einkauf) übernimmt genau eine Portion mit 55 g rohem Hack und 22,5 g trockenem Sojagranulat. Preis der verwendeten Menge, Einkauf ganzer Packungen und Reste sind getrennte Größen. Bei neuen Endpunktstudien, Änderungen der Ernährungsempfehlungen, Rezeptmengen oder Bilanzgrenzen erneut prüfen.

## Produktfragen · geprüft am 31. Dezember 2026

Die [15 Alltagsfragen](https://foodie.engert.me/produktfragen.html) richten sich an Erwachsene. Jede Antwort verweist auf die zugehörige Einzelseite im Nährstoffatlas. Die [Beispiele](src/kueche/produktfragen.cjs) verwenden dieselben [Produktetiketten](src/etikett/alltag.json) und dasselbe [Sojadrink-Beispiel](src/etikett/paare.json) wie der Foodie-Vergleich. Rezepturänderungen, neue Höchstmengen und geänderte Atlas-Adressen sind Anlass für einen neuen Abgleich.

| Thema | Einordnung und Fundstellen |
|---|---|
| Süßstoffe | Der Vergleich für 500 ml gilt für die beiden gezeigten Colas. Keine Gewichtsprognose aus der eingesparten Zuckermenge. Siehe [WHO zur Gewichtskontrolle](https://www.who.int/news/item/15-05-2023-who-advises-not-to-use-non-sugar-sweeteners-for-weight-control-in-newly-released-guideline), [DGE zu Getränken](https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/dge-empfehlungen/am-besten-wasser-trinken/), [BfR zu Sucralose bei hoher Temperatur](https://www.bfr.bund.de/mitteilung/sucralose-beim-erhitzen-ueber-120-grad-koennen-sich-gesundheitsschaedliche-stoffe-bilden/) und [Verbraucherzentrale zu Zuckeralkoholen](https://www.lebensmittelklarheit.de/fragen-antworten/wie-gesund-sind-mehrwertige-alkohole). |
| Fleischersatz | [Deutscher Produktvergleich](https://pubmed.ncbi.nlm.nih.gov/37764648/) zu deklarierten Nährwerten. Die Werte für 30 g Aufschnitt beschreiben nur die beiden Produkte. [Hinweise auf Milchspuren bei veganen Produkten](https://www.lebensmittelklarheit.de/fragen-antworten/spuren-von-ei-und-milch-veganem-lebkuchen). |
| Nahrungsergänzung | [BfR zu Präparaten](https://www.bfr.bund.de/veroeffentlichung/fragen-und-antworten-zu-nahrungsergaenzungsmitteln/) und [NHS zum Beispiel Levothyroxin](https://www.nhs.uk/medicines/levothyroxine/). Die Summe von EPA und DHA bezeichnet zwei Fettsäuren im Öl. Eine Packungsangabe oder ein einzelner Tag im Tagesplan begründet keine Einnahme. |
| Mineralstoffe | Die [250 mg Magnesium des BfR](https://www.bfr.bund.de/presseinformation/bfr-bewertet-tageshoechstmenge-fuer-magnesium-in-nahrungsergaenzungsmitteln/) beziehen sich auf die tägliche Ergänzung. [NIH zu Nierenfunktion und Risiken](https://ods.od.nih.gov/factsheets/Magnesium-HealthProfessional/). [BfR zu Eisen](https://www.bfr.bund.de/veroeffentlichung/fragen-und-antworten-zu-eisen-in-lebensmitteln/) und [DGE zu Eisen und Vitamin C](https://www.dge.de/gesunde-ernaehrung/faq/eisen/). Beim Calcium zählt der Wert auf dem jeweiligen Drink. |
| Vitamine | [EFSA zu Vitamin B6, 2023](https://pubmed.ncbi.nlm.nih.gov/37207271/). Die Obergrenze für Erwachsene schließt Lebensmittel ein. Das Beispiel zweier Präparate ist eine Teilmenge. [DGE zu veganer Ernährung und B12](https://www.dge.de/gesunde-ernaehrung/faq/faqs-vegane-ernaehrung/) und [DGE zu Vitamin D](https://www.dge.de/gesunde-ernaehrung/faq/vitamin-d/). 1 µg Vitamin D entspricht 40 I.E. |

## Küchenfragen · geprüft am 31. Dezember 2026

**Wer hier verglichen wird.** Alle Änderungen beziehen sich auf die eingegebenen Zutaten eines Gerichts. Die [DGE-Empfehlungen](https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/dge-empfehlungen/) vom März 2024 betreffen laut [DGE, Fragen zum Geltungsbereich](https://www.dge.de/gesunde-ernaehrung/faq/lebensmittelbezogene-ernaehrungsempfehlungen-dge/) gesunde Erwachsene von 18 bis 65 Jahren in Deutschland mit Mischkost. Eine Rechenportion kann auch in einem Gespräch bei einer Erkrankung nützlich sein. Aus ihr ergibt sich keine passende Ernährungstherapie.

| Frage | Fundstelle und Entscheidung | Grenze und Anlass für eine neue Prüfung |
|---|---|---|
| Einen Teller in zwei Mahlzeiten teilen | [DGEM, S3 Ernährung im Alter, 073-019](https://register.awmf.org/assets/guidelines/073-019l_S3_Klinische-Ernaehrung-Hydrierung-im-Alter_2025-09.pdf#page=20), [Version 2.1, gültig bis 02.02.2030](https://www.awmf.org/aktuelles/awmf-aktuell/klinische-ernaehrung-und-hydrierung-im-alter), PDF S. 20–21, Mahlzeiten und Zwischenmahlzeiten bei Mangelernährung oder Risiko im Alter. [gesund.bund.de, Appetit und Durst](https://gesund.bund.de/ernaehrung-und-bewegung-im-alter). Ein halber Teller ist hier ein Rechenbeispiel. | Keine optimale Portionsgröße für alle und kein Zuschlag wegen einer Diagnose. Vor einer Empfehlung zu Bedarf, Gewichtsverlust oder Organerkrankungen Frage und Person einzeln prüfen. |
| Was bleibt nach einem Tausch bei Allergien zu beachten? | [gesund.bund.de, Diagnose und Behandlung](https://gesund.bund.de/nahrungsmittelallergie), [EAACI zur Diagnostik, 2023](https://pubmed.ncbi.nlm.nih.gov/37815205/) und [Umgang bei bestätigter Allergie](https://eaaci.org/guidelines-position-papers/eaaci-guidelines-on-the-management-of-ige-mediated-food-allergy/). Verpackung und Zutaten prüfen. Bei der Sojasauce bleiben Soja und Weizen in beiden Beispielprodukten, Sesam bleibt in der Mahlzeit. | Ein Zutatenvergleich prüft weder Kreuzkontakte noch eine persönliche Allergie. Bei jeder Rezepturänderung neu nachsehen. Keine Freigabe über eine Zutatenliste. |
| Was ändert weniger salzige Würze? | [Kikkoman, regulär](https://www.kikkoman.de/produkte/detail/kikkoman-natuerlich-gebraute-sojasauce) und [salzreduziert](https://www.kikkoman.de/produkte/detail/kikkoman-natuerlich-gebraute-salzreduzierte-sojasauce), deutsche Zutaten- und Nährwerttabellen je 100 ml, 16,9 bzw. 9,2 g Salz. Bei jeweils 10 ml Sauce beträgt die Differenz 0,77 g pro Teller. [NVL Hypertonie, Abschnitt 6.2](https://www.leitlinien.de/themen/hypertonie/version-1/kapitel-6) gibt den Kontext. [WHO 2025, Geltungsbereich](https://www.ncbi.nlm.nih.gov/books/NBK612027/) betrifft kaliumhaltigen Salzersatz. | Ein konkretes Etikett geht vor. Die WHO-Empfehlung zu Salzersatz schließt u. a. Schwangerschaft, Kinder sowie Nierenfunktionsstörungen oder beeinträchtigte Kaliumausscheidung aus. Sie begründet keinen Produktwechsel. Keine Blutdruckwirkung errechnen. |
| Wo steht Jod? | [BfR, Abschnitt 3.4 zum Begriff Jodsalz](https://www.bfr.bund.de/stellungnahme/salz-mit-kalium-oder-natriumjodat-die-vereinfachte-angabe-jodsalz-ist-aus-gesundheitlicher-sicht-ausreichend/) und [LMIV 1169/2011](https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX%3A02011R1169-20250401), konsolidiert zum 01.04.2025, Art. 18, 30, Anhang I Nr. 11 und XIII. Jodiertes Salz ist ein Zutatenhinweis. Die Salzzeile rechnet alles Natrium × 2,5. | Jod in µg nur bei eigener Mengenangabe mit passender Bezugsgröße ablesen. Keine Rückrechnung aus Salz oder individuelle Versorgungsbilanz. Bei neuen Kennzeichnungsregeln und Packungsänderungen prüfen. |
| Was lässt sich bei vereinbarten Vorgaben vergleichen? | [DEGAM, S3 053-048, November 2024](https://www.degam.de/leitlinie-s3-053-048), [Langfassung, PDF S. 86–92](https://register.awmf.org/assets/guidelines/2025-02_053-048l_S3_Versorgung-PatientInnen-chronische-nicht-nierenersatz-therpapiepflichtige-Nierenkrankheit-Hausarztpraxis_01.pdf#page=86) zur nicht dialysepflichtigen Nierenkrankheit. [KDIGO 2024, Practice Point 3.3.2](https://kdigo.org/wp-content/uploads/2024/03/KDIGO-2024-CKD-Guideline.pdf#page=42) berücksichtigt Begleiterkrankungen und Schweregrad. | Bei den beiden Reissorten sind Trockenmengen und belegte Felder vergleichbar. Aus Eiweiß oder einer Umweltkennzahl zu Phosphatgestein folgt kein Gehalt an Kalium oder Phosphor. Bei neuen Daten oder Aktualisierung von Kapitel 3 neu prüfen. |
| Welche Garzeit braucht der Tausch? | Zubereitung auf den Beispielpackungen von [Vollkornreis](https://www.dm.de/p/d/1454785/dmbio-langkornreis-vollkorn) mit rund 40 Minuten und [Quinoa](https://www.dm.de/p/d/1570746/dmbio-quinoa) mit heißem Abspülen, rund 20 Minuten Garzeit und 5 Minuten Quellen. [Beispiel für Quinoa mit weißem Reis](https://www.chwctorr.org/uploads/1/4/4/8/144811580/quinoa_and_white_rice.pdf). Bei der Hähnchenvariante gelten die [BfR-Hinweise zu Geflügel](https://www.bfr.bund.de/fragen-und-antworten/thema/ausgewaehlte-fragen-und-antworten-zu-gefluegelfleisch/) zum hygienischen Umgang und Durchgaren. | Die Zeitplanung ist eine Küchenhilfe. Bei unterschiedlichen Garzeiten getrennt nach Packung zubereiten. Geflügel roh nicht abwaschen und an allen Stellen mindestens zwei Minuten auf mindestens 70 °C bringen. Bei Wechsel von Sorte, Produkt, Garzustand oder Zubereitungsart neu prüfen. |
| Wie mit Hülsenfrüchten beginnen? | [DGE, FAQ Ballaststoffe](https://www.dge.de/fileadmin/dok/gesunde-ernaehrung/faq/DGE-FAQ-Ballaststoffe-2021.pdf#page=6), 2021, S. 6 zur schrittweisen Steigerung und [DGE, Hülsenfrüchte](https://www.dge.de/fileadmin/dok/leichte-sprache/Huelsenfruechte-LS.pdf#page=4), S. 4 zur Packungsangabe. Die halbe Menge ist frei gewählt. | Keine allgemeine Verträglichkeitsgrenze und kein Ausschlussverfahren. Wechsel zwischen trockener und vorgegarter Ware erfordert eine neue Mengenbasis. |
| Was passt zu Linsen? | [DGE, Eisen](https://www.dge.de/gesunde-ernaehrung/faq/eisen/), Abschnitte Lebensmittel und Bioverfügbarkeit, [Vitamin C](https://www.dge.de/wissenschaft/referenzwerte/vitamin-c/), Paprika. [Collings et al. 2013, systematische Übersicht](https://doi.org/10.3945/ajcn.112.050609) über 19 Studien zur gesamten Ernährung. Die Aufnahme hängt unter anderem von Eisenspeichern und Mahlzeit ab. | [Cook und Reddy 2001](https://doi.org/10.1093/ajcn/73.1.93) fanden über drei Ernährungsphasen trotz verschiedener Vitamin-C-Zufuhr keinen signifikanten Unterschied der mittleren Eisenaufnahme. Für beide Arbeiten wurden hier die Abstracts ausgewertet. Das Beispiel verspricht keine Aufnahmequote oder Therapie. Neu prüfen vor einer quantitativen Angabe oder verändertem Garzustand. |
| Was hilft unterwegs und beim Aufheben? | [BfR, Speisen abkühlen, lagern und aufwärmen](https://www.bfr.bund.de/fragen-und-antworten/thema/lebensmittelinfektionen-im-privathaushalt-quellen-erkennen-risiken-vermeiden), [BfR, Bacillus cereus und Reis](https://www.bfr.bund.de/lebensmittel-und-futtermittelsicherheit/bewertung-mikrobieller-risiken-von-lebensmitteln/gesundheitliche-bewertung-von-bakterien/bacillus-cereus/). Kleine flache Portionen rasch innerhalb weniger Stunden unter 7 °C bringen, kalt transportieren, an allen Stellen mindestens zwei Minuten auf mindestens 70 °C erhitzen. | Das Beispiel gilt für Reste bis zum Folgetag bei durchgehender Kühlung. Hitzestabile Gifte können nach falscher Lagerung bleiben. Keine Zeitgarantie für ungekühlten Transport. Bei anderen Zutaten oder neuen BfR-Hinweisen prüfen. |
| Warum sind gleiche Eiweißmengen keine gleichen Mahlzeiten? | [FAO, Bericht 92, 2013](https://www.fao.org/4/i3124e/i3124e.pdf#page=14), Zusammenfassung und Abschnitte 4.1–4.2 zu unentbehrlichen Aminosäuren und Verdaulichkeit. [Methodische Grenzen des DIAAS](https://pubmed.ncbi.nlm.nih.gov/33409931/), Übersicht, Abstract. | Vergleich anhand Gramm Eiweiß. Keine Korrektur der Verdaulichkeit einer individuellen Mahlzeit. Zwei Beispielportionen sind nur eine Lesehilfe. Bei neuen Portionsdaten oder einer anderen Rechenbasis neu prüfen. |
| Was ändert weniger Reis? | [DDG, Patienteninformation zur Ernährung bei Typ-2-Diabetes](https://www.ddg.info/fileadmin/user_upload/05_Behandlung/01_Leitlinien/Patientenleitlinien/260430_Patienten_Empfehlungen_Ernaehrung_Typ_2_Diabetes_final.pdf#page=10), S. 10–11 zur Therapie mit Insulin und [diabinfo zum Einfluss von Fett und Eiweiß](https://www.diabinfo.de/leben/typ-1-diabetes/diabetes-im-alltag/ernaehrung.html), Typ 1. Diese Quellen betreffen unterschiedliche Gruppen. | Die Rezeptrechnung summiert die Kohlenhydrate der genutzten Zutaten. Aus Zucker oder der Beilagenmenge allein ergeben sich weder der Verlauf des Blutzuckers noch Insulineinheiten. Bei Änderungen der Therapiehinweise, Produkte oder Kohlenhydratdefinition prüfen. |

**Ergänzende Antworten im Alltag.** Die Beispiele sind kleine Veränderungen, die man beim Kochen ausprobieren kann. Die Studien beziehen sich auf Ernährungsweisen oder Training über einen Zeitraum. Sie erlauben keine Aussage darüber, wie sich ein bestimmtes Gericht bei einer einzelnen Person auswirkt.

- **Salz und Blutdruck.** Im [DASH-Sodium-Versuch](https://biolincc.nhlbi.nih.gov/studies/dashsodium/) wurde die Natriumzufuhr der gesamten Ernährung bei Erwachsenen variiert. Beim belegten Brot bestimmen Portionsgröße und Produkt den Salzgehalt. Hummus kann je nach Rezeptur mehr oder weniger Salz enthalten als Käse.
- **Fettqualität.** [DGE, Öle in der Küche](https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/pflanzliche-oele) und [IQWiG, LDL und Fettsäuren](https://www.gesundheitsinformation.de/was-kann-ich-selbst-fuer-herz-und-gefaesse-tun.html). Das Beispiel ersetzt Butter beim Braten durch raffiniertes Rapsöl. Die Größe einer LDL-Veränderung bleibt offen.
- **Getränke.** [diabinfo, Typ-2-Diabetes](https://www.diabinfo.de/leben/typ-2-diabetes/behandlung/ernaehrung.html) und [Unterzuckerungen](https://www.diabinfo.de/leben/info-ecke/haeufige-fragen/im-notfall.html) ergänzen die DDG-Information oben. Der Wechsel zu Wasser ist eine Idee für den Alltag. Die Behandlung einer akuten Unterzuckerung ist ein anderer Fall. Zur metabolischen Fettleber siehe unten.
- **Sättigung.** [DGE, Ballaststoffe](https://www.dge.de/fileadmin/dok/gesunde-ernaehrung/faq/DGE-FAQ-Ballaststoffe-2021.pdf#page=6) und [Kohanmoo et al., 2020](https://pubmed.ncbi.nlm.nih.gov/32768415/). Die Übersicht zu Eiweiß fand bei gesunden Erwachsenen vor allem kurzfristige Effekte. Ob und wie lange eine Mahlzeit sättigt, bleibt individuell.
- **Muskeln.** [gesund.bund.de, Muskelkräftigung](https://gesund.bund.de/gesund-durch-bewegung) und [Meta-Analyse zum Krafttraining während einer Gewichtsreduktion, 2025](https://pmc.ncbi.nlm.nih.gov/articles/PMC12406911/). Die untersuchten Erwachsenen hatten Übergewicht oder Adipositas. Das Küchenbeispiel gibt weder einen festen Trainingszeitpunkt noch eine Eiweißdosis vor.
- **Pflanzliche Alternative.** Beim halben Tausch in der Bolognese gelten die im Rechner angegebenen Trockenmengen und die jeweilige Packungsanleitung. Die [DGE-Angaben zu Vitamin B₁₂](https://www.dge.de/gesunde-ernaehrung/faq/faqs-vegane-ernaehrung/) betreffen eine vollständig vegane Ernährung. Ein einzelner Tausch begründet keinen Supplementbedarf.

**Küchenpraxis und Kosten.** Ingwer zum Würzen, Gurke separat mitnehmen, Brokkoliröschen mit Aufreißlasche und Linsen separat garen sind Vorschläge der Redaktion. Geeignete Arbeitshilfen und Geschmack hängen von der Person ab. Zeitangaben und die Variante mit Vollkornreis sind Schätzungen. Vorbereitete Ware nach dem essbaren Anteil vergleichen und ihren Preis bei Bedarf selbst eintragen. Grundlage sind [die Zuordnungen der Küchenbeispiele](src/kueche/quellen-alltag.json), [die Rezeptvorlagen](src/kueche/quellen-vorlagen.json), [Grundvarianten](src/kueche/quellen-gruppen.json), [Zutatenpreise](src/kueche/preise.json) und [Lebensmitteldaten](LEBENSMITTEL.md). Bei anderen Produkten, Packungsgrößen und Zubereitungen neu prüfen. Weder ein Kochversuch noch eine Untersuchung von Krankheitsverläufen wurde dafür durchgeführt.

## Was steckt in einer Portion? · geprüft am 31. Dezember 2026

Die [neuen Etiketten](https://foodie.engert.me/alltag-etikett.html#praeparate) und ihre [einzelnen Quellen](src/etikett/alltag.json) betreffen den deutschen Handel. Ich verwende die jeweils bezeichnete Packung und die auf der Produkt- oder Händlerseite deklarierten Mengen. Eine heutige Packung kann davon abweichen. Die Auswahl ist weder ein Markttest noch eine Qualitätsrangfolge.

| Frage | Was die Angabe belegt | Was offen bleibt |
|---|---|---|
| Was liefern sieben Präparate? | Ausgewählte deklarierte Inhaltsstoffe je angegebener Portion. Für die Beispiele mit zwei Packungen addiere ich die jeweils gezeigten Mengen. | Fehlende Stoffe, tatsächliche Einnahme, Reinheit, medizinischer Nutzen und Wechselwirkungen lassen sich aus einem Etikett allein nicht bestimmen. |
| Was ändert sich bei einem anderen Getränk? | Vier Varianten bei gleicher Trinkmenge. Getrennt davon ein Beispiel zu Zuckeralkoholen in Bonbons. | Aus der Reihenfolge oder Zahl der Süßstoffe folgt keine Dosis. Kleine deklarierte Mengen und Rundungen können abweichen. |
| Was verändert sich bei einem Fleischersatz? | Hack, Aufschnitt, Burger, Schnitzel, Bratwurst, Geschnetzeltes und Steak. 15 Beispiele mit gleicher Grammmenge und Hinweis zu roh oder gegart. | Packungsgewicht und Garverlust sind verschieden. Aus der Tabelle folgen weder Proteinqualität noch die Versorgung mit Eisen, Jod oder Vitamin B12. |

**Wie viel steckt im Algenöl und wofür stehen 450 mg?** Im [Rechenbeispiel](https://foodie.engert.me/alltag-etikett.html#algenoel) liefert 1 ml laut [Produktdatenblatt vom Januar 2024, Seite 2](https://www.norsan.de/wp-content/uploads/2021/10/LMIV_Produktdatenblaetter_NORSAN_Vegan.pdf#page=2) 122 mg Eicosapentaensäure (EPA) und 232 mg Docosahexaensäure (DHA), zusammen 354 mg. Die [Produktseite](https://norsan.de/shop/omega-3-vegan/) erwähnt für Schwangerschaft und Stillzeit 450 mg und 1 ml im selben Satz. Laut [EU-Verordnung 2022/1365, Anhang, Tabelle 1](https://eur-lex.europa.eu/legal-content/DE/TXT/PDF/?uri=CELEX%3A02022R1365-20250820#page=3) sind 450 mg pro Tag der Höchstgehalt für die Summe aus DHA und EPA in Präparaten mit diesem DHA- und EPA-reichen Öl aus der Mikroalge *Schizochytrium* sp. für Schwangere und Stillende. Daraus lassen sich weder der Gehalt pro Milliliter noch der persönliche Bedarf ableiten. Für die Rechnung zählt das datierte Etikett. Prüfe deine Packung.

Bei 5 ml ergeben die separat gerundeten Angaben des Datenblatts 609 mg EPA und 1.158 mg DHA. Das liegt über dem [vorsorglichen Richtwert des Bundesinstituts für Risikobewertung, Seite 6](https://www.bfr.bund.de/assets/01_Ver%C3%B6ffentlichungen/FAQ_deutsch/fragen-und-antworten-omega-3-fettsaeuren-wichtig-aber-in-ma%C3%9Fen.pdf#page=6) von 1.500 mg aus allen Quellen pro Tag. Er bezieht sich auf eine andere Frage als die europäische Vorgabe für einzelne Produkte. [Wie ordne ich das Herzrisiko ein?](https://naehrstoffatlas.engert.me/#omega-3)

Die gesundheitliche Einordnung mit den Originalquellen findest du im Nährstoffatlas unter [Nahrungsergänzungsmitteln](https://naehrstoffatlas.engert.me/#wissen-praeparate), [Kreatin](https://naehrstoffatlas.engert.me/#faq-kreatin), [Süßstoffen](https://naehrstoffatlas.engert.me/#faq-suessstoffe) und [Fleischalternativen](https://naehrstoffatlas.engert.me/#faq-fleischersatz). Ich übertrage beim Öffnen keine persönlichen Angaben.

**Fleischersatz · Stand 31.12.2026** · [Aufschnitt](https://foodie.engert.me/alltag-etikett.html#aufschnitt) vergleicht zwei fertige Produkte zu je 30 g. Beim [Steak](https://foodie.engert.me/alltag-etikett.html#vergleich-steak) entsprechen 180 g einem ganzen gewürzten Pflanzensteak und einer gleich schweren rohen, ungewürzten Teilportion Rind. Das sagt wenig über die Salzmenge auf dem fertigen Teller aus. [Alle sieben Verbindungen zu den Antworten](src/etikett/README.md) und die [Originaletiketten](src/etikett/alltag.json) sind hier im Projekt hinterlegt.

## Von der Startseite zum Rezept · geprüft am 27. Dezember 2026

- Die [DGE-Empfehlungen für gesunde Erwachsene mit Mischkost](https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/dge-empfehlungen/) begründen die Auswahl von Gemüse, Vollkorn und Hülsenfrüchten. Aus der Zusammensetzung einer Portion lässt sich keine individuelle Gesundheitswirkung ableiten.
- Bei den Gerichten zählt jede Zutat je Portion. „Lebensmittel“ übernimmt bei einem einzelnen Tausch die tatsächlichen Mengen, etwa 110 g rohes Rinderhack und 45 g trockenes Sojagranulat. Das Beispiel zur Klimawirkung nutzt die [ifeu-Faktoren bis zum Einkauf](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=5). Bei unterschiedlichen Datenlücken bleibt die Differenz offen. Die Wasseräquivalente in [Tabelle 7](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=19) gewichten die örtliche Knappheit.
- Die gewählte Alltagsaktivität umfasst den Sport. Das Kästchen für mehr als fünf Trainingsstunden pro Woche beeinflusst bei gesunden normalgewichtigen Erwachsenen unter 65 den [Eiweißbereich nach DGE](https://www.dge.de/presse/meldungen/2020/positionspapier-zur-proteinzufuhr-im-sport/). Die [Energieschätzung](https://www.dge.de/gesunde-ernaehrung/faq/energiezufuhr/) bleibt bei gleichem Aktivitätsfaktor gleich. Bei Änderungen der Referenzwerte oder des Modells diese Übergaben erneut prüfen.

## Kapitel, Rechenbeispiele und Vertiefungen · 20. Dezember 2026

[Gute Nährstoffquellen](src/qualitaet.md) führt die Studien zu Hafer und glykämischem Index, Portionsbeispiele, das Aminosäurenmuster der FAO und Grenzen der Vergleichbarkeit zusammen.

- Die [DGE-Referenzwerte](https://www.dge.de/wissenschaft/referenzwerte/) und die [WHO](https://www.who.int/news-room/fact-sheets/detail/healthy-diet) geben Orientierung für die Lebensmittelauswahl. Für die Beispiele zu den Vitaminen und Mineralstoffen dienen die [Übersicht der Verbraucherzentrale](https://www.verbraucherzentrale.de/wissen/lebensmittel/gesund-ernaehren/vitamine-und-mineralstoffe-von-az-5949) und die DGE zu [Biotin](https://www.dge.de/wissenschaft/referenzwerte/biotin/), [Eisen](https://www.dge.de/wissenschaft/referenzwerte/eisen/), [Selen](https://www.dge.de/gesunde-ernaehrung/faq/selen/) und [Fluorid](https://www.dge.de/wissenschaft/referenzwerte/fluorid/). Die Portionswerte selbst kommen aus den unten dokumentierten Lebensmitteldaten.
- Die Gleichungen für Ruheenergie und die Beispiele zur Bewegung stehen in den [DGE-Fragen 6 bis 9](https://www.dge.de/gesunde-ernaehrung/faq/energiezufuhr/). Die Hervorhebung der US-Planungsspanne drückt eine persönliche Präferenz aus, keine Überlegenheit gegenüber DGE oder EFSA.
- Die [Deutsche Diabetes-Hilfe](https://www.diabetesde.org/ernaehre-mich-diabetes) und [diabinfo](https://www.diabinfo.de/leben/typ-2-diabetes/behandlung/ernaehrung.html) bieten vertiefende Informationen zur Ernährung bei Diabetes.
- Der [IPCC-Synthesebericht](https://www.ipcc.ch/site/assets/uploads/2023/03/Doc4_Approved_AR6_SYR_SPM.pdf#page=5) behandelt Ursachen und Folgen der Erderwärmung. Der [Sonderbericht über Landnutzung, B.6.2](https://www.ipcc.ch/srccl/chapter/summary-for-policymakers/) erläutert den Beitrag der Ernährung. Die deutschen Phasenwerte und das DGE-Basisszenario stammen aus [UBA Texte 164/2026](https://www.umweltbundesamt.de/system/files/medien/11850/publikationen/2026-11/164_2026_TEXTE.pdf) auf S. 112 und 5. Der Futteranteil des Pflanzenbaus wird dort in Tabelle 22 nicht separat ausgewiesen.
- [Scarborough et al., Nature Food 2023](https://www.nature.com/articles/s43016-023-00795-w) verknüpften Angaben von 55.504 Personen im Vereinigten Königreich mit Umweltmodellen. Die Schätzung für vegane Ernährung lag bei 25,1 % der Treibhausgase der Gruppe ab 100 g Fleisch täglich (95-%-Unsicherheitsintervall 15,1–37,0 %). Die britischen Gruppen sind kein persönlicher Vorher-nachher-Vergleich.
- Bei neuen DGE-, EFSA- oder US-Empfehlungen die Bezugsgruppen überprüfen. Bei Aktualisierungen von UBA, ifeu oder Lebensmitteldaten die Beispiele, Einheiten, Erfassungsgrenzen und Referenztests gemeinsam nachziehen. Getränkeangaben bei Rezeptur- oder Packungswechsel prüfen.

## Ernährungsgrundlagen und Rechner

Stand 19. Dezember 2026. Gezielter Abgleich der Aussagen und Modellannahmen mit Fachgesellschaften, Leitlinien und ausgewählten Studien. Für einzelne Studien war nur die Zusammenfassung zugänglich. Die Prüfung umfasst keine systematische Literaturrecherche und keine individuelle Bedarfsberechnung.

- **Energie im Bolognese-Beispiel.** Foodie rechnet mit 4 kcal je Gramm verwertbarer Kohlenhydrate und Eiweiß sowie 9 kcal je Gramm Fett. Der Nenner umfasst nur diese drei Beiträge. Auch Ballaststoffe liefern Energie, deshalb kann die Summe vom Energiegehalt der Portion abweichen. [DGE zur Energiezufuhr](https://www.dge.de/gesunde-ernaehrung/faq/energiezufuhr/)
- **Eiweiß.** Für gesunde Erwachsene gelten die altersbezogenen [DGE-Referenzwerte](https://www.dge.de/gesunde-ernaehrung/faq/ausgewaehlte-fragen-und-antworten-zu-protein-und-unentbehrlichen-aminosaeuren/). Die [EFSA](https://www.efsa.europa.eu/en/efsajournal/pub/2557) unterscheidet den mittleren Bedarf vom Referenzwert für die Bevölkerung. Die [DGE ordnet das US-Planungsziel gesondert ein](https://www.dge.de/presse/meldungen/2026/neue-ernaehrungsempfehlungen-der-usa-einordnung-der-dge/). Das [FAO-Muster in Tabelle 5](https://www.fao.org/4/i3124e/i3124e.pdf#page=38) dient dem Vergleich von Aminosäuren je Gramm Protein. Für einen DIAAS wären zusätzlich Daten zur Verdaulichkeit einzelner Aminosäuren nötig.
- **Lebensmittelauswahl.** Die DGE erläutert die Versorgung mit [Vitamin B12 bei veganer Ernährung](https://www.dge.de/gesunde-ernaehrung/faq/faqs-vegane-ernaehrung/), die [Eisenaufnahme](https://www.dge.de/gesunde-ernaehrung/faq/eisen/) und die Unterschiede zwischen [Pflanzendrinks](https://www.dge.de/gesunde-ernaehrung/faq/pflanzliche-milchalternativen/). Die [Metaanalyse zu Lebensmittelwechseln](https://link.springer.com/article/10.1186/s12916-023-03093-1) untersucht langfristige Zusammenhänge in Beobachtungsstudien. Aus einer veränderten Portion lässt sich keine persönliche Risikosenkung berechnen.

- **Essenszeiten und Gewicht.** [Liu et al. 2022](https://pubmed.ncbi.nlm.nih.gov/35443107/) untersuchten eine Essenszeit von 8 bis 16 Uhr zusätzlich zum Energiedefizit bei Erwachsenen mit Adipositas. Der Unterschied der Gewichtsveränderung nach zwölf Monaten betrug −1,8 kg (95-%-Konfidenzintervall −4,0 bis 0,4). Die [Cochrane-Übersicht 2026](https://pubmed.ncbi.nlm.nih.gov/41692034/) bündelte für Intervallfasten gegenüber üblicher Ernährungsberatung 21 Studien mit 1.430 Erwachsenen mit Übergewicht oder Adipositas. Der Unterschied betrug −0,33 Prozentpunkte des Ausgangsgewichts (95-%-Konfidenzintervall −0,92 bis 0,26). Die Aussagesicherheit war gering. Beide Arbeiten wurden anhand der Originalabstracts geprüft.
- **Verarbeitung und Speiseplan.** [Hall et al. 2019](https://pubmed.ncbi.nlm.nih.gov/31105044/) untersuchten 20 Erwachsene stationär über zweimal zwei Wochen. Im Mittel lag die Energieaufnahme mit dem hochverarbeiteten Speiseplan um 508 kcal pro Tag höher. Bei [Dicken et al. 2025](https://www.nature.com/articles/s41591-025-03842-0) erfüllten beide Speisepläne britische Empfehlungen. Der primäre Endpunkt war die relative Gewichtsänderung nach jeweils acht Wochen. Der Unterschied zugunsten geringer Verarbeitung lag bei −1,01 Prozentpunkten (95-%-Konfidenzintervall −1,87 bis −0,14). Der kurze Beobachtungszeitraum und der Vergleich vollständiger Speisepläne begrenzen die Übertragung auf einzelne Produkte und dauerhafte Veränderungen.
- **Lebensphasen.** [Gesund ins Leben zu Folsäure, Jod, DHA und Eisen](https://www.gesund-ins-leben.de/fuer-familien/fit-durch-die-schwangerschaft/folsaeure-jod-und-co), [DGE zur veganen Ernährung, Abschnitte 3 und 4](https://www.dge.de/gesunde-ernaehrung/faq/faqs-vegane-ernaehrung/) und [Deutsche Gesellschaft für Geriatrie zum Risiko für Mangelernährung](https://www.dggeriatrie.de/images/Dokumente/251209-dgg-mangelernaehrung.pdf). Die Grenzen für die Ausgabe von Zahlen im Eiweißrechner sind redaktionelle Vorsichtsmaßnahmen. Sie haben keine diagnostische Bedeutung.

Bei geänderten Referenzwerten, Leitlinien, Rezepturen oder Nährwertdaten die jeweiligen Texte, Beispiele, Verweise und Rechentests gemeinsam prüfen.

## Vom Grundprinzip zum Beispiel · 19. Dezember 2026

- Die [WHO](https://www.who.int/news-room/fact-sheets/detail/healthy-diet) beschreibt eine abwechslungsreiche Ernährung mit angemessener Energie- und Nährstoffzufuhr. Für die Orientierung zur Gewichtserhaltung im Erwachsenenalter siehe [DGE, Energiezufuhr, Fragen 5 bis 8](https://www.dge.de/gesunde-ernaehrung/faq/energiezufuhr/). Die Energiebilanz allein ist kein Maß für die Qualität der Ernährung.
- [DGE, Protein](https://www.dge.de/gesunde-ernaehrung/faq/ausgewaehlte-fragen-und-antworten-zu-protein-und-unentbehrlichen-aminosaeuren/), [Eisen](https://www.dge.de/gesunde-ernaehrung/faq/eisen/), [Vitamin C](https://www.dge.de/gesunde-ernaehrung/faq/vitamin-c/) und [Calcium](https://www.dge.de/gesunde-ernaehrung/faq/calcium/) erläutern die Lebensmittelauswahl. Die Tabelle im Kapitel Gesundheit verwendet zwölf konkrete Beispiele aus dem BLS. Maßgeblich sind Zustand und Menge des jeweiligen Lebensmittels. Die Angaben ersetzen keine individuelle Bedarfsrechnung.
- Die halbe Bolognese-Variante verwendet 55 g weniger rohes Rinderhack (U010100) und 22,5 g mehr trockenes Sojagranulat (H765000). Aus 18,05 g Ballaststoffen je 100 g Granulat ergeben sich 4,06 g zusätzlich je Portion. Die Differenz von 0,4835 kg CO₂e folgt aus den Mengen und den beiden deutschen Durchschnittswerten 9,2 und 1,0 kg CO₂e pro kg in [ifeu, Tabelle 3, Zeilen 16 und 23](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=13). Sie gilt bis zur Kasse. Zubereitung und individuelle Lieferketten sind darin nicht abgebildet.
- Arbeitsbedingungen und Tierwohl als eigene Fragen zu betrachten, ist eine persönliche Entscheidung des Autors. Sie entspricht den vier Zieldimensionen im [WBAE-Gutachten, Abbildung ZF-1](https://www.buel.bmel.de/index.php/buel/article/view/308). Ein Klimavergleich liefert darüber keine Auskunft.

## Fachseiten, Grafiken und Rechner · 19. Dezember 2026

- **Gleiche Portion oder gleiche Eiweißmenge?** [Gleiches Gewicht](https://foodie.engert.me/vergleichen-portionen.html) zeigt die Unterschiede zwischen zwei gleich schweren Portionen. Bei [gleicher Eiweißmenge](https://foodie.engert.me/vergleichen-protein.html) variieren Portionsgröße und Energie. Die Werte hängen vom Zustand beim Wiegen ab. Die [USDA-Tabellen](https://www.ars.usda.gov/ARSUserFiles/80400525/Data/retn/USDA_CookingYields_MeatPoultry02.pdf#page=5) beschreiben den Einfluss des Garens auf Wasser- und Fettgehalt von Fleisch. Für die Rechnung gelten die getrennten Einträge im [Bundeslebensmittelschlüssel](LEBENSMITTEL.md).
- **Portion und Sättigung.** Die DGE beschreibt [Energiedichte](https://www.dge.de/wissenschaft/fachinformationen/niedrige-energiedichte-bei-lebensmitteln/) und [Ballaststoffe](https://www.dge.de/wissenschaft/referenzwerte/ballaststoffe). Aus Gewicht, Volumen oder Energie allein lässt sich die persönliche Sättigung nicht ableiten.
- **Glykämische Last.** Grundlage der [Beispielrechnung](https://foodie.engert.me/abnehmen.html#portion) ist der [Rechenweg der Universität Sydney](https://glycemicindex.com/2021/11/glycemic-load-and-diabetes/). Bei gleichem Lebensmittel bleibt der Index im Modell konstant. Die Last ändert sich proportional zur Menge verwertbarer Kohlenhydrate. [Diabetes UK](https://www.diabetes.org.uk/living-with-diabetes/eating/carbohydrates-and-diabetes/glycaemic-index-and-diabetes) erläutert, wie sich Portionsgröße und Zusammensetzung einer Mahlzeit auf den Blutzucker auswirken können. Die Rechnung eignet sich nicht zur Insulindosierung.
- **Zutaten und Zucker auf dem Etikett.** Die [EU-Verordnung 1169/2011](https://eur-lex.europa.eu/legal-content/DE/TXT/PDF/?uri=CELEX%3A32011R1169) regelt die Zutatenliste, den Mengenbezug und die Definition von Zucker in Artikel 18, Artikel 32 und Anhang I.
- **Umweltwirkungen nach Produktionsphase.** Im [deutschen Modell](https://www.umweltbundesamt.de/system/files/medien/11850/publikationen/2026-11/164_2026_TEXTE.pdf#page=112) umfasst die zweite Phase Tierhaltung und Fischfang. Der Anteil der ersten beiden Phasen an den Treibhausgasen ergibt sich aus (936 + 848) / 2.867. Die [Methodik](METHODIK.md) dokumentiert die Grenzen der Zuordnung.

## Einstieg und Brotbelag

Geprüft am 16. Dezember 2026. Bei einer Aktualisierung der DGE-Empfehlungen oder des verwendeten Umweltmodells erneut prüfen.

- **Gesundheit.** Die [DGE zu pflanzenbasierter Ernährung, S. 3](https://www.dge.de/fileadmin/dok/gesunde-ernaehrung/faq/DGE-FAQ-pflanzenbasierte_Ernaehrung-2023.pdf#page=3) fasst Beobachtungen zu Herz-Kreislauf-Erkrankungen und Typ-2-Diabetes zusammen. Die [Metaanalyse zu Typ-2-Diabetes von 2025](https://pubmed.ncbi.nlm.nih.gov/40789787/) unterscheidet nach der Qualität der pflanzlichen Auswahl. Diese Befunde beziehen sich auf Ernährungsweisen. Eine konkrete Risikoreduktion für ein Rezept lässt sich daraus nicht ableiten.
- **Umwelt.** [Scarborough und Team, 2023](https://pubmed.ncbi.nlm.nih.gov/37474804/) verknüpfen britische Ernährungsdaten mit Ökobilanzen. [Harris und Team, 2020](https://pubmed.ncbi.nlm.nih.gov/31756252/) vergleichen gesündere mit üblichen Ernährungsweisen. Beim Regenwasser ergab sich ein niedrigerer Fußabdruck, beim Oberflächen- und Grundwasser kein eindeutiger Unterschied. Der Vergleich gilt für Ernährungsmuster und lässt sich nicht pauschal auf jeden Austausch übertragen.
- **Brotbelag.** Die [ADEME-Tabelle 4.0](https://data.ademe.fr/data-fair/api/v1/datasets/agribalyse-4-synthese/raw) ergibt für [Gouda 12736](https://agribalyse.ademe.fr/app/aliments/12736) und [Hummus 25621](https://agribalyse.ademe.fr/app/aliments/25621) je 30 g rund 164 bzw. 38 g CO₂e. Der knappheitsgewichtete Wasserindikator liegt bei rund 19 bzw. 95 Liter-Äquivalenten. Die Rezeptur und der Anbauort deines Produkts können abweichen.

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
| [Han et al., Plants 2021, 10, 1999](https://www.mdpi.com/2223-7747/10/10/1999) · [Volltext bei PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC8541063/) · [PubMed](https://pubmed.ncbi.nlm.nih.gov/34685808/) | Tab. 3 und Methoden. Gekochte, getrocknete und vermahlene Zutaten im Schweinemodell, Referenzmuster für ältere Kinder, Jugendliche und Erwachsene. DIAAS für Hirse 22, 32 % Mungbohnen mit 68 % Hirse 66, Mungbohnen 93. Keine Schätzung für beliebige BLS-Mahlzeiten. |
| [Protein DIAAS calculator](https://www.diaas-calculator.com/protein-diaas-and-carbon-footprint-calculator) | Interaktiver Vergleich von Mischungen und Klimawerten, Muster über drei Jahre, unterschiedliche Kennzeichnung von DIAAS und PDCAAS, teils AGRIBALYSE 3.1.1. Als Bedienbeispiel und externe Vertiefung genutzt. Die Zahlen in Foodie stammen aus den jeweiligen Originalquellen. |
| [BLS 4.0, MRI](https://blsdb.de/download) · [Einzelbelege](LEBENSMITTEL.md) | Ergänzt wurden Fett, verfügbare Kohlenhydrate, Zucker, Vitamin D, B₂, Folat-Äquivalente, B₁₂, Natrium, Kalium, Magnesium, Phosphor, Zink, Iodid, α-Linolensäure, Cholesterin und elf Aminosäuren. Quellenmethoden reichen von Analyse bis Rezept- und Musterberechnung. Iodid ist die ausgewiesene BLS-Größe. Selen wird hier nicht beziffert. |

**Gehalt und Aufnahme.** Die BLS-Werte für 120 g Tofu natur und rohes Rinderhack ergeben 3,41 und 2,22 mg Eisen. Die [DGE](https://www.dge.de/gesunde-ernaehrung/faq/eisen/) und die [NIH](https://ods.od.nih.gov/factsheets/Iron-HealthProfessional/) erklären, wie Eisenform, Vitamin C, Phytat und Eisenstatus die Aufnahme beeinflussen. Es gibt hier keine individuelle Absorptionsrechnung.

**Eiweißqualität.** Der Mengenvergleich und die Gewichtung im Portionsvergleich rechnen mit Gramm Eiweiß. Der AAS vergleicht davon getrennt das Aminosäuremuster. Für den DIAAS fehlen lebensmittelspezifische Daten zur Verdaulichkeit der einzelnen unentbehrlichen Aminosäuren am Ende des Dünndarms. Siehe [FAO 2013](https://www.fao.org/4/i3124e/i3124e.pdf#page=14) und [DGE zu Protein und Aminosäuren](https://www.dge.de/gesunde-ernaehrung/faq/ausgewaehlte-fragen-und-antworten-zu-protein-und-unentbehrlichen-aminosaeuren/).

Die 97 BLS-Zeilen verweisen mit Identifikator und Code auf die jeweilige BLS-Variante. Die Zahlen beziehen sich auf den jeweiligen Zustand. Fehlende Angaben, Spuren, Werte unterhalb der Nachweisgrenze (LOD) oder Bestimmungsgrenze (LOQ) bleiben in der Anwendung leer. Eine explizite Zahl 0 bleibt erhalten, auch wenn sie im BLS rechnerisch abgeleitet ist. Einzelmethoden stehen jeweils im BLS. Die Methodenangabe in der CSV fasst die elf Aminosäurefelder zusammen.

### Umwelt und Lieferketten

**Fachlicher Abgleich am 28. Dezember 2026.** Die [Umweltzuordnungen](#portionsvergleich) unterscheiden reguläre Modelle, erkennbare Beispiele, reine Detailhinweise und fehlende Zuordnungen. Der [Data Quality Ratio](https://doc.agribalyse.fr/documentation/les-donnees/methodologie-acv) bewertet die Datengrundlage. Ob sie zur konkreten Ware passt, beurteile ich separat.

Die [EFSA zu Milchkühen](https://www.efsa.europa.eu/de/plain-language-summary/welfare-dairy-cows) unterscheidet Haltungsbedingungen von Merkmalen am Tier. [WBAE 2020](https://www.buel.bmel.de/index.php/buel/article/view/308), [WHO zu One Health](https://www.who.int/news-room/fact-sheets/detail/one-health) und [WHO zu Antibiotikaresistenzen](https://www.who.int/news-room/fact-sheets/detail/antimicrobial-resistance) stützen die Einordnung. Angaben einzelner Unternehmen sind Selbstauskünfte. Bei einer neuen Modellversion, geänderten Produktangaben oder neuen amtlichen Erhebungen erneut prüfen.

| Anzeige | Primärbeleg und Bezugsrahmen |
|---|---|
| Deutsche Ernährungsbilanz | [UBA Texte 164/2026, Modellierung der ökologischen Effekte der überarbeiteten DGE-Ernährungsempfehlungen, Tab. 22](https://www.umweltbundesamt.de/system/files/medien/11850/publikationen/2026-11/164_2026_TEXTE.pdf#page=112). Das Modell der derzeitigen Ernährung beruht auf unterschiedlichen Mehrjahresmitteln, überwiegend 2019–2022, siehe [Tab. 4](https://www.umweltbundesamt.de/system/files/medien/11850/publikationen/2026-11/164_2026_TEXTE.pdf#page=67). Für Lebensmittel ohne Getränke bis einschließlich Handel entfallen laut S. 111 rund 71 % der Treibhausgasemissionen auf tierische Erzeugnisse. Die Berechnung der Anteile und die Abweichung vom Erklärungstext sind in der [Methodik](METHODIK.md) festgehalten. |
| Kochen, Kühlung, Spülen und Einkaufsfahrt | [UBA, S. 115–116, Abb. 8](https://www.umweltbundesamt.de/system/files/medien/11850/publikationen/2026-11/164_2026_TEXTE.pdf#page=115). Angaben zur Konsumphase des Modells. Die Entwicklung einer individuellen Küche lässt sich daraus nicht ableiten. |
| Sechs Schritte bis zum Verzehr | ADEME · [4.0, Dezember 2026](https://www.data.gouv.fr/datasets/agribalyse-4) und [3.2, 2024](https://www.data.gouv.fr/datasets/agribalyse-synthese). Die vier [Originaldateien mit Prüfsummen](src/materia/stand/agribalyse.json) enthalten Gesamtwerte und Phasen je kg. Zum Nachrechnen dienen [Tomaten](https://foodie.engert.me/umwelt.html#chain) und [gekochte grüne Linsen](https://foodie.engert.me/umwelt.html#chain;modell=agb-20587&wirkung=carbon&gramm=150&vergleich=1). |
| Saisonkalender | [NDR, heimisches Angebot](https://www.ndr.de/ratgeber/verbraucher/Saisonkalender-fuer-heimisches-Gemuese-Obst-und-Salat,saisonkalender106.html) für Monatsintervalle, darunter Freiland, Lager und geschützter Anbau. [BZfE, Saisonkalender](https://www.bzfe.de/kueche-und-alltag/einkaufen/der-saisonkalender) und [Gemüse-Übersicht](https://www.bzfe.de/fileadmin/user_upload/Schule_und_Kita/Infografiken/Saisonkalender_Gemuese_Infografik_fuer_den_Unterricht_A4hoch.pdf) zur Vertiefung. Die drei Tomatenwerte basieren auf ifeu, Tab. 1. |
| Abfälle | [Umweltbundesamt, Bezugsjahr 2024](https://www.umweltbundesamt.de/presse/pressemitteilungen/lebensmittelabfaelle-haushalte-warfen-2024-deutlich). 4,74 Mio. Tonnen bzw. 56,7 kg je Person in deutschen Privathaushalten. Die [EU-Statistik](https://ec.europa.eu/eurostat/web/products-eurostat-news/w/ddn-20260929-1) umfasst essbare und nicht essbare Anteile. |
| Bezahlbarkeit | [Eurostat, EU-SILC 2025, Veröffentlichung vom 7. Oktober 2026](https://ec.europa.eu/eurostat/en/web/products-eurostat-news/w/ddn-20261007-2). Selbstberichtete finanzielle Einschränkung bei einer Mahlzeit mit Fleisch, Fisch oder vegetarischer Entsprechung an jedem zweiten Tag. Die 8,5 % beziehen sich auf die EU-Bevölkerung. |
| Eier und Haltung | [BZfE, Eier vom Einkauf in die Küche](https://www.bzfe.de/kueche-und-alltag/vom-acker-bis-zum-teller/eier/eier-vom-einkauf-in-die-kueche). Die Kennzeichnung betrifft Haltungsform und Erzeugerbetrieb. Keine Aussage über die Gesundheit eines einzelnen Tieres. |

### Gesundheit in zehn Schritten

Diese Kurztexte übersetzen allgemeine Empfehlungen in praktische Entscheidungen. Die Website berechnet kein Krankheitsrisiko, keine Glukoseantwort und keine medizinischen Zielwerte.

| Thema | Vertiefung |
|---|---|
| Herz, Gefäße, Fettqualität, Salz | [DGE · Pflanzliche Öle](https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/pflanzliche-oele) und [DGE-Empfehlungen](https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/dge-empfehlungen/) |
| Typ-2-Diabetes | [diabinfo · Ernährung bei Typ-2-Diabetes](https://www.diabinfo.de/leben/typ-2-diabetes/behandlung/ernaehrung.html) |
| Gewicht, Sättigung und Energiedichte | [DGE · Energiedichte](https://www.dge.de/wissenschaft/fachinformationen/niedrige-energiedichte-bei-lebensmitteln/) |
| Muskelgesundheit im Alter | [DGE · Körperzusammensetzung und Nährstoffe](https://www.dge.de/gesunde-ernaehrung/gezielte-ernaehrung/aeltere-menschen/koerperzusammensetzung-und-kritische-naehrstoffe-im-alter/) und [Referenzwerte für Protein](https://www.dge.de/wissenschaft/referenzwerte/protein/) |
| Knochen | [IQWiG · Osteoporose](https://www.gesundheitsinformation.de/osteoporose.html) |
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

**Abgleich am 19.12.2026.** Für alle 97 BLS-Zeilen wurden je 38 numerische Felder bzw. fehlende Werte gegen die deutsche XLSX-Datei abgeglichen. Die Werte zu Tempeh stehen im [USDA-Archiv SR Legacy, April 2018](https://fdc.nal.usda.gov/download-datasets/) unter FDC-ID 174272, in den Dateien food.csv und food_nutrient.csv. Die separate Schweizer Angabe für Ballaststoffe ist kein Messwert derselben Probe.

**21 Produktbeispiele.** Die Verweise im Register führen zur jeweiligen Nährwerttabelle. Bei Seeberger und Nabio dienen REWE, bei nu3 die Shop Apotheke und bei weiteren Eigen- oder Handelsmarken die verlinkten Sortimentsseiten als Beleg. Für die verwendete Packung bitte Geschmacksrichtung und Bezugsmenge prüfen. Produktbeispiele stellen keine Bewertung der Marke dar.

| Besonderheit | Beleg und Entscheidung |
|---|---|
| Räucherung und Salz | [Taifun Naturtofu](https://www.taifun-tofu.de/de/produkte/tofu-natur) nennt 0,02 g Salz, [Räuchertofu Klassik](https://www.taifun-tofu.de/de/produkte/raeuchertofu-klassik) 1,7 g je 100 g. Beide erhalten im Atlas den allgemeinen Tofu-Klimafaktor als Ersatz. Der Unterschied in der Herstellung ist damit unbekannt. |
| Calcium bei Sojadrinks | [H841100](https://blsdb.de/food?foodId=38581) und [H841400](https://blsdb.de/food?foodId=38969) enthalten jeweils 3,22 g Protein je 100 g. Der BLS führt etwa 14,56 bzw. 120 mg Calcium. 200 g liefern rechnerisch rund 29 bzw. 240 mg. Die Differenz gilt für diese Datensätze. |
| Konserve | [d’aucy Weiße Bohnen](https://daucy.de/sortiment/weisse-bohnen) deklariert Nährwerte je 100 g Abtropfgewicht. Das Nettogewicht inklusive Flüssigkeit würde zu einer anderen Rechnung führen. |
| Analysegrenzen | Bei [Feta M012200](https://blsdb.de/food?foodId=38002) liegen Ballaststoffe unter der Nachweisgrenze. Bei [dmBio Linsenpasta](https://www.dm.de/p/d/1517830/dmbio-nudeln-fusilli-aus-roten-linsen) liegt Salz unter 0,01 g. Die App lässt beide Zahlenfelder offen. |
| Gemischte Snacks | [Seeberger Fava-Mix](https://www.rewe.de/shop/p/seeberger-crunchy-fava-snack-gesalzen-vegan-125g/8888910) enthält 33 % Ackerbohnen. [KoRo Jalapeño](https://www.korodrogerie.de/geroestete-favabohnen-jalapeno-500-g) enthält 79,9 %. Die Nährwerte gelten jeweils für den gesamten Snack. |
| Pulver oder fertiger Drink | [Naduria, Bio Whey Protein Neutral](https://naduria.de/products/bio-whey-protein-neutral-300g), GTIN 4260390241629. Die Nährwerte und elf Aminosäuren stammen aus der Pulverspalte des Herstellers. Die Darstellung bei dm verteilt Angaben auf zwei Spalten. dm dient nur als Preisbeispiel. |
| Calcium | Für [Alpro](https://www.alpro.com/de-de/products/plant-based-alternative-to-yogurt/skyr-style-unsweetened-400g) und [Violife](https://www.violife.com/de-de/unsere-produkte/wuerzig-scheiben) gelten die deklarierten 120 bzw. 510 mg je 100 g. Bei vly gilt der Wert je 100 ml der 1-l-Packung. |
| Ergänzende Angabe | [Wheaty Seitami](https://www.wheaty.de/produkt/vegane-salami/) liefert die Produktdaten. [Grüner Bote](https://www.gruener-bote.de/Produkte/?showProduct=WHE13) nennt zusätzlich 4,7 g Ballaststoffe je 100 g. |
| Volumenbasis | [vly Ungesüsst](https://www.vlyfoods.com/products/ungesuesst) deklariert je 100 ml. Ein Klimafaktor pro kg wurde mangels geeigneter Daten nicht zugeordnet. |

Das Projekt kürzt Bezeichnungen, wählt Datensätze und Nährstoffe aus, rechnet auf andere Mengen um und verknüpft die Angaben mit einem unabhängigen Umweltmodell. Die Lizenz des BLS erstreckt sich nicht automatisch auf Produktseiten, Umweltberichte oder die gesamte Anwendung.

## Umweltbilanz für Deutschland

**Guido Reinhardt, Sven Gärtner und Tobias Wagner (2020).** Ökologische Fußabdrücke von Lebensmitteln und Gerichten in Deutschland. ifeu, Heidelberg. [Originalbericht des Instituts](https://www.ifeu.de/fileadmin/uploads/Reinhardt-Gaertner-Wagner-2020-Oekologische-Fu%C3%9Fabdruecke-von-Lebensmitteln-und-Gerichten-in-Deutschland-ifeu-2020.pdf) · [Bericht beim Umweltbundesamt](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf).

| Wo im Bericht? | Verwendung in Foodie |
|---|---|
| [Kapitel 3, S. 5–7](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=5) | Bilanzgrenzen, Bezugsgröße, Importmix, Transport, Landnutzungsänderungen und Gewichtung der Umweltindikatoren |
| [Tabelle 1, S. 8–10](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=8) | Obst, Gemüse, Hülsenfrüchte, Leinsamen und unterschiedliche Verarbeitungszustände |
| [Tabelle 2, S. 11–12](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=11) | Milch, Milchprodukte, Eier und pflanzliche Alternativen |
| [Tabelle 3, S. 13–14](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=13) | Rind, Schwein, Hähnchen, Fisch aus Aquakultur, Wurst, Lupinenmehl, Seitan, Sojagranulat, Tempeh und Tofu |
| [Tabelle 4, S. 15–16](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=15) | Getreide, Öle, Sonnenblumenkerne, Erdnussbutter und Brot |
| [Tabelle 7, S. 19–20](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=19) | Fläche, knappheitsgewichtetes Wasser, Phosphatgestein und nicht erneuerbare Primärenergie für 27 Einträge. |
| [Kapitel 4.3, S. 21](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=21) | Interpretation, angemessene Vergleichsgrößen und Grenzen bei Verhaltensänderungen |

**Beispiel Saison und Anbau.** [Tabelle 1, Nr. 71–76](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=10) unterscheidet 0,3 kg CO₂e/kg für saisonale deutsche Tomaten, 0,4 für südeuropäische Freilandware und 2,9 für deutsche Winterware aus beheizten Gewächshäusern. Die Datenbank verwendet für „Tomaten“ 0,8 aus Nr. 71, den Jahresdurchschnitt. Das Herkunftsland allein reicht zur Einschätzung nicht aus.

**Warum ein gemeinsamer Bericht?** Im Portionsvergleich verwendet die App eine einheitliche Bilanzgrenze. Die ältere Klimadatenbasis begrenzt die Aktualität. Ein neuer produktspezifischer Fußabdruck sollte erst nach Prüfung von Bezugsjahr, Land, Masse, Bilanzgrenzen und Einbezug von Landnutzungsänderungen als direkter Vergleich erscheinen. Internationale Hintergrundliteratur wie [Poore und Nemecek, Science 2018](https://doi.org/10.1126/science.aaq0216) liefert Kontext zur Streuung von Produktionssystemen. Die Klimafaktoren je Lebensmittel kommen ausschließlich von ifeu. Das deutsche Warenkorbmodell des UBA ist davon getrennt.

## Ernährung und Gesundheit

Die Einkaufsbeispiele übertragen ausgewählte Empfehlungen auf vegetarische Mahlzeiten. Sie sind redaktionelle Vorschläge. Die DGE hat diese Rezepte und das Tool nicht bewertet.

| Aussage | Beleg | Einordnung |
|---|---|---|
| Tagesbezug für Erwachsene | [DGE · Ballaststoffe](https://www.dge.de/gesunde-ernaehrung/faq/ausgewaehlte-fragen-und-antworten-zu-ballaststoffen/), [Speisesalz](https://www.dge.de/gesunde-ernaehrung/faq/speisesalz/), [Gesättigte Fettsäuren](https://www.dge.de/wissenschaft/referenzwerte-tool/filter/684/635) | Mindestens 30 g Ballaststoffe, bis zu 6 g Salz, höchstens 10 % der Energie aus gesättigten Fettsäuren. 2.000 kcal sind ein Rechenbeispiel. |
| Fisch und Omega-3 | [DGE · Fisch jede Woche](https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/dge-empfehlungen/fisch/) | Ein- bis zweimal pro Woche. Lachs liefert langkettige Omega-3-Fettsäuren. EPA und DHA werden in Foodie nicht bewertet. |
| Süßes, Salziges und Getränke | [DGE-Empfehlungen](https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/dge-empfehlungen/), [FAQ Alkohol](https://www.dge.de/gesunde-ernaehrung/faq/alkohol/) | Süßes, stark Gesalzenes und gezuckerte Getränke möglichst selten, auf Alkohol am besten verzichten. |
| Eine pflanzenbetonte Ernährung belastet die Umwelt meist weniger als eine fleischreiche. | [DGE, Fragen und Antworten zur pflanzenbasierten Ernährung, S. 3](https://www.dge.de/fileadmin/dok/gesunde-ernaehrung/faq/DGE-FAQ-pflanzenbasierte_Ernaehrung-2023.pdf#page=3) | Richtschnur für die gesamte Ernährung. Anbau, Verarbeitung und Transport spielen ebenfalls eine Rolle. |
| Wer verarbeitetes Fleisch wie Wurst durch Hülsenfrüchte ersetzt, hat in Studien ein geringeres Risiko für Herz-Kreislauf-Erkrankungen. | [Neuenschwander et al., BMC Medicine, 2023](https://pubmed.ncbi.nlm.nih.gov/37968628/) | Für diesen Vergleich wurden acht Kohorten ausgewertet. Die Beobachtungsdaten zeigen einen Zusammenhang und können die Ursache nicht abschließend klären. |
| Eine vielfältige Auswahl mit Gemüse, Obst, Vollkorn, Hülsenfrüchten, Nüssen und pflanzlichen Ölen bildet den Rahmen. | [DGE-Empfehlungen](https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/dge-empfehlungen/) und [Fragen zu den lebensmittelbezogenen Empfehlungen](https://www.dge.de/gesunde-ernaehrung/faq/lebensmittelbezogene-ernaehrungsempfehlungen-dge/) | Die allgemeine DGE-Empfehlung richtet sich an gesunde Erwachsene von 18 bis 65 Jahren mit Mischkost. Die vegetarische Auswahl ist eine Übertragung. |
| Mindestens fünf Portionen Obst und Gemüse täglich, mindestens einmal pro Woche Hülsenfrüchte und täglich eine kleine Handvoll Nüsse. | [DGE zu Obst und Gemüse](https://www.dge.de/gesunde-ernaehrung/faq/lebensmittelbezogene-ernaehrungsempfehlungen-dge/) und [Hülsenfrüchten und Nüssen](https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/dge-empfehlungen/huelsenfruechte-und-nuesse/) | Die Grammangaben im Mahlzeitenrechner sind freiwillige Rechenbeispiele. |
| Hülsenfrüchte und Getreide können sich in der Aminosäurenzusammensetzung ergänzen. | [DGE, Fragen und Antworten zu Protein, S. 7](https://www.dge.de/fileadmin/dok/gesunde-ernaehrung/faq/DGE-FAQ-Protein-2021.pdf#page=7) und [Referenzwerte](https://www.dge.de/wissenschaft/referenzwerte/protein/) | Bei vollständigen Angaben berechnet die App einen Aminosäuren-Score (AAS) aus neun Gruppen. Die Verdaulichkeit bleibt offen. |
| Beim Milchersatz sind unter anderem Calcium, Jod, B₂ und B₁₂ relevant. | [DGE, Kuhmilch und pflanzliche Milchalternativen](https://www.dge.de/wissenschaft/stellungnahmen-und-positionspapiere/positionen/dge-positionspapier-milch-milchalternativen/) | Die Nährstoffansicht zeigt alle vier, sofern Werte vorliegen. Jod ist als Iodid angegeben. |
| Bei rein veganer Kost ist ein B₁₂-Präparat erforderlich. Weitere potenziell kritische Nährstoffe bedürfen der Planung. | [DGE-Position zur veganen Ernährung, 2024](https://www.dge.de/presse/meldungen/2024/positionspapier-zu-veganer-ernaehrung/) | Tempeh ist keine verlässliche [B₁₂-Quelle](https://www.dge.de/gesunde-ernaehrung/faq/vitamin-b12/). Der Calciumgehalt von Tofu hängt vom [Gerinnungsmittel](https://www.dge.de/gesunde-ernaehrung/faq/faqs-vegane-ernaehrung/) ab. |
| Bei bekanntem G6PD-Mangel Favabohnen meiden. | [King’s College Hospital, NHS, S. 4](https://www.kch.nhs.uk/wp-content/uploads/2023/01/pl-296.2-glucose-6-phosphate-dehydrogenase-deficiency-favism-or-g6pd-deficiency.pdf#page=4) und [Luzzatto und Arese, NEJM 2018](https://doi.org/10.1056/NEJMra1708111) | Der Hinweis betrifft Ackerbohnen und daraus hergestellte Zutaten. Es folgt daraus kein pauschales Verbot aller Hülsenfrüchte. |
| Die Art des Labs ist für streng vegetarisch hergestellten Käse relevant. | [V-Cert zu Lab](https://v-cert.org/de/ingredients/rennet/) | Kriterien eines Zertifizierers. Die Lebensmittelgruppe allein garantiert keine bestimmte Herstellung. |
| Für den rechnerischen Anteil von Protein am Tagesenergieziel gilt 4 kcal/g. | [Verordnung (EU) 1169/2011, Anhang XIV](https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:32011R1169) | Für die Gesamtenergie eines Lebensmittels nutzt die App den jeweiligen Quellenwert. |

## Soziales und Lieferketten

Hier sind Herkunftsangaben, Risikohinweise und Prüffragen getrennt. Es liegen keine chargengenauen Transportprotokolle, vollständigen Lieferantenlisten oder unabhängigen Lohnprüfungen für die Produktbeispiele vor. Keine der folgenden Informationen wird in eine numerische Sozialnote umgewandelt.

| Stufe | Belegbare Information | Was du konkret prüfen kannst |
|---|---|---|
| Anbau von Soja | Laut [Taifun, Partner statt Lieferanten](https://www.taifun-tofu.de/de/magazin/partner-statt-lieferanten) kamen die verarbeiteten Tofu-Sojabohnen aus Vertragsanbau in Deutschland, Österreich und Frankreich. | Welche Herkunft nennt der Hersteller heute für die Bohnen meiner Charge? Weitere Zutaten können andere Bezugswege haben. |
| Haselnussernte | Laut [Destatis, Weihnachtsstatistik 2025, Abschnitt Haselnüsse](https://www.destatis.de/DE/Themen/Querschnitt/Weihnachten/Advent/_inhalt2025.html) kamen 2024 rund 71 % der deutschen Haselnussimporte aus der Türkei. Das [Projekt der ILO](https://www.ilo.org/projects-and-partnerships/projects/elimination-worst-forms-child-labour-seasonal-agriculture-hazelnut-0) behandelt Kinderarbeit in der dortigen saisonalen Ernte. | Wie werden Zulieferbetriebe erfasst und betroffene Familien unterstützt? Die Importquote misst keinen Anteil von Kinderarbeit. |
| Saisonarbeit in Deutschland | [Destatis, Agrarstrukturerhebung 2023](https://www.destatis.de/DE/Themen/Branchen-Unternehmen/Landwirtschaft-Forstwirtschaft-Fischerei/Landwirtschaftliche-Betriebe/Tabellen/arbeitskraefte-bundeslaender.html) weist 242.800 Saisonarbeitskräfte unter 875.900 Arbeitskräften aus. | Nach Lohn, Unterbringung und Beschwerdemöglichkeiten fragen. Das entspricht 27,7 % der Personen und rund 11,9 % der Arbeitsleistung (54.400 von 457.200 Arbeitskrafteinheiten). |
| Verarbeitung | KoRo nennt für [Kichererbsen](https://www.korodrogerie.de/kichererbsen-geroestet-und-gesalzen-1-kg) die USA und Verarbeitung in Spanien, für [schwarze Sojabohnen](https://www.korodrogerie.de/geroestete-und-gesalzene-schwarze-sojabohnen-750-g) China und Verarbeitung in den Niederlanden. | Rohstoffherkunft, Verarbeitungsort und Verkauf in Deutschland unterscheiden. Transportmittel, Routen, Zwischenlager und Lohnniveau bleiben offen. |
| Milch und Käse | Die [Verbraucherzentrale, Milch und Identitätskennzeichen](https://www.verbraucherzentrale.de/wissen/lebensmittel/lebensmittelproduktion/rund-um-die-milch-was-sie-ueber-erzeugung-verarbeitung-und-angebote-wissen-sollten-12775) erläutert die Betriebsnummer. | Das ovale DE-Kennzeichen identifiziert einen Betrieb. Wer die Herkunft der Milch wissen will, benötigt eine eigene Herkunftsangabe. |
| Bio-Kennzeichnung | Die [Europäische Kommission](https://agriculture.ec.europa.eu/farming/organic-farming/organic-logo_de) erläutert Kontrollstellencode und landwirtschaftliche Herkunft beim EU-Bio-Logo. | Was sagt der Aufdruck über die Rohstoffe aus? Eine konkrete Lohnhöhe lässt sich daraus nicht ableiten. |
| Mindestpreise und Prämien | [Fairtrade Deutschland, Mindestpreise und Prämien](https://www.fairtrade.net/de-de/Was-ist-Fairtrade/der-fairtrade-ansatz/fairtrade-standards/Mindestpreis-und-Fairtrade-Praemie.html) erläutert die Preis- und Prämienregeln. | Für welche Zutat und welche Erzeugerorganisation gilt der Standard? Eine Prämie belegt kein individuelles existenzsicherndes Einkommen. |
| Einkauf und Budget | Die [Verbraucherzentrale](https://www.verbraucherzentrale.de/wissen/vertraege-reklamation/kundenrechte/pflicht-zur-angabe-des-grundpreises-ermoeglicht-direkten-preisvergleich-10621) erklärt den Grundpreis nach Gewicht oder Volumen. | Preis pro tatsächlich genutzter Menge vergleichen. Trockenware, Abtropfgewicht und verzehrfertige Ware auseinanderhalten. |

**Was darüber hinaus offen bleibt.** Der Lebensmittelwert bündelt zahlreiche Stationen bis zur deutschen Kasse. Er enthält keine hier einzeln auslesbare Transport- oder Lohnbilanz. Die Vorschläge zu kurzen Einkaufswegen, gemeinsamer Zubereitung und der Nutzung von Resten sind praktische Handlungsmöglichkeiten. Der Atlas beziffert für sie keine pauschale Einsparung.

## Wenn Quellen voneinander abweichen

1. Lebensmittel, Variante, Bezugsland und Verarbeitungszustand abgleichen. Für das aktuelle Produkt sind die Angaben der vorliegenden Packung der beste Ausgangspunkt.
2. Bezugsgröße prüfen. 100 g essbarer Anteil, 100 g Verkaufsgewicht und 100 ml können zu unterschiedlichen Ergebnissen führen.
3. Bei Umweltfaktoren die Systemgrenze prüfen. Ein Wert am Hoftor und ein Wert an der Supermarktkasse beantworten unterschiedliche Fragen.
4. Eine unklare Angabe im Zweifel offenlassen. Bei einem Fehler bitte [ein Issue mit Datum, Link und Einheit](https://github.com/bummsgeordy/Foodie/issues/new) erstellen.


## Umsetzung im Alltag · Prüfung vom 16. Dezember 2026

- [BfR zur Küchenhygiene](https://www.bfr.bund.de/presse/infografiken/kuechenhygiene) und [Hinweise zu Geflügel](https://www.bfr.bund.de/fragen-und-antworten/thema/ausgewaehlte-fragen-und-antworten-zu-gefluegelfleisch/) für getrennte Vorbereitung und vollständiges Durchgaren. Zeitangaben in den Rezepten sind Küchenschätzungen und ersetzen keine Kerntemperaturprüfung.
- Für Reisreste folgt Foodie der speziellen Empfehlung der britischen [Food Standards Agency](https://www.gov.uk/government/publications/home-food-fact-checker/home-food-fact-checker). Die kurze Aufbewahrung gilt hier für gekochten Reis. [BZfE zu Hülsenfrüchten](https://www.bzfe.de/kueche-und-alltag/vom-acker-bis-zum-teller/huelsenfruechte/huelsenfruechte-vom-einkauf-in-die-kueche) erklärt Sorten, Garzeiten und Konserven.
- [BLS 4.0](https://blsdb.de/download) mit Stichproben H861000, H765000, U010100 und V416100 für die beiden warmen Tauschbeispiele. Vergleich der Klimafaktoren mit ifeu 2020, Tabelle 3. Beim Einkauf stammen Produktwerte von [Taifun Natur](https://www.taifun-tofu.de/de/produkte/tofu-natur) und [Räuchertofu Klassik](https://www.taifun-tofu.de/de/produkte/raeuchertofu-klassik).
- Orientierungswerte für gesunde Erwachsene nach der DGE für [Ballaststoffe](https://www.dge.de/gesunde-ernaehrung/faq/ausgewaehlte-fragen-und-antworten-zu-ballaststoffen/), [Speisesalz](https://www.dge.de/gesunde-ernaehrung/faq/speisesalz) und [gesättigte Fettsäuren](https://www.dge.de/wissenschaft/referenzwerte-tool/filter/684/635). Die Tagespläne und Warenkörbe sind Rechenbeispiele. Die Preise haben weiterhin den unten ausgewiesenen Erhebungsstand.

## Fleisch und Darmkrebs · Vegane Ernährung in besonderen Lebensphasen · 20. Dezember 2026

- Die [IARC, Fragen und Antworten zu Band 114, S. 1–4](https://www.iarc.who.int/wp-content/uploads/2018/07/Monographs-QA_Vol114.pdf) bewertet die Belegstärke. Verarbeitetes Fleisch (Gruppe 1) umfasst auch z. B. Geflügelsalami. Unverarbeitetes rotes Fleisch gehört zu Gruppe 2A. Unverarbeitetes Geflügel wurde hier nicht beurteilt. Die Gruppen erlauben keinen Vergleich der Risikohöhe.
- [Chan et al., 2011](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0020456) fanden in prospektiven Beobachtungsstudien je 50 g mehr verarbeitetem Fleisch pro Tag ein relatives Darmkrebsrisiko von 1,18 (95-%-Konfidenzintervall 1,10–1,28). Andere Einflussfaktoren können mitwirken. Der World Cancer Research Fund International förderte die Arbeit. Die 50 und 59 Fälle je 1.000 im gleichen Zeitraum sind ein Rechenbeispiel mit frei gewähltem Ausgangsrisiko (5 % × 1,18 = 5,9 %).
- [DGE, Position 2024](https://www.dge.de/wissenschaft/stellungnahmen-und-positionspapiere/positionen/neubewertung-der-position-zu-veganer-ernaehrung/), [FAQ vegane Ernährung](https://www.dge.de/gesunde-ernaehrung/faq/faqs-vegane-ernaehrung/) und [FAQ Vitamin B₁₂](https://www.dge.de/gesunde-ernaehrung/faq/vitamin-b12/). Für gesunde Erwachsene kann eine ausgewogene vegane Ernährung mit dauerhafter B₁₂-Supplementierung und gesicherter Nährstoffversorgung gesundheitsfördernd sein. In Schwangerschaft, Stillzeit, Kindheit, Jugend und im höheren Alter begrenzte Datenlage und mögliche bleibende Folgen einer Fehlversorgung. Die DGE rät dringend zu qualifizierter Beratung.
- [ESPGHAN, Stellungnahme auf Basis einer systematischen Übersicht, 2025, Empfehlungen auf PDF-Seite 25](https://www.espghan.org/dam/jcr%3A26b7ea1d-f994-4636-852b-97a8d5b11bab/JPN3-81-1318.pdf#page=25). Für Kinder und Jugendliche ist die Evidenz zum Wachstum begrenzt. Regelmäßige Beratung und Kontrollen, täglich altersgerechtes B₁₂-Präparat, B₁₂-Labordiagnostik besonders bei raschem Wachstum oder fraglicher Zufuhr. Einzelne Beteiligte berichten Beziehungen zur Industrie.

## Ergänzungen für Fleisch, Fisch und Hauptgerichte

In [LEBENSMITTEL.md](LEBENSMITTEL.md) führt jede Zeile direkt zum Datensatz, darunter die Garzustände von Rinderhack, gemischtem Hack, Rindersteak, Hähnchen, Pute, Schweinefilet, Lachs und Bratwurst. Der BLS ist die Nährwertquelle. Der ifeu-Bericht beschreibt den Fußabdruck bis zur Kasse, einschließlich der vorgelagerten Produktionsschritte. Für gegarte Gewichte setzt die App keinen pauschalen Umrechnungsfaktor an. Bei Rindfleisch und Hack weist die Studie auf erhebliche Unterschiede je nach Produktionssystem hin. Die Portionsgrößen sind redaktionelle Beispiele.

[Currymischung, Foodie & Friends](https://foodieandfriends.de/products/currymild) · GTIN 4260404393283. Für Ballaststoffe fehlen Zahlen. Bei Lachs roh weist der BLS Ballaststoffe unter der Nachweisgrenze aus. Beide Fälle werden bei der Rezeptanzeige als unvollständig markiert.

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

## Portionsvergleich

**Zuordnung geprüft am 28. Dezember 2026.** [Interaktive Ansicht](https://foodie.engert.me/vergleichen-portionen.html) · [Berechnung](METHODIK.md#portionsvergleich) · [Maschinenlesbare Zuordnung](daten.csv)

- [DGE-Ernährungskreis, Tabelle der Orientierungswerte](https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/dge-ernaehrungskreis/) für Portionsbeispiele. Die gleiche Masse für austauschbare Hauptzutaten ist eine Annahme dieser Website.
- [FAO 2013, Tabelle 5](https://www.fao.org/4/i3124e/i3124e.pdf#page=38) und die [BLS-Einzelbelege](LEBENSMITTEL.md) für das Aminosäuremuster. Der Lebensmittelvergleich nutzt für Tempeh das allgemeine Profil [USDA FoodData Central 174272](https://fdc.nal.usda.gov/download-datasets/) aus SR Legacy ([Tabelle](https://whatyoueat.io/foods/174272-tempeh)). Stand 13. Dezember 2026. Die 9 mg Natrium entsprechen rechnerisch 0,0225 g Salz. Nur die Ballaststoffe stammen aus dem separaten generischen Datensatz [Tempeh, nature · Schweizer Nährwertdatenbank BLV 7.1](https://webapp.prod.blv.foodcase-services.com/de/downloads/) mit geschätzten 6,2 g je 100 g (ID 14251). Die USDA-Kohlenhydrate enthalten Ballaststoffe. Aus unterschiedlichen Datensätzen wird hier keine Differenz für verwertbare Kohlenhydrate gebildet.
- **Tempeh im Kochbuch.** Für Miso-Tempeh und glasierten Tempeh verwenden wir das vollständige [Schweizer Nährwertprofil 7.1](https://webapp.prod.blv.foodcase-services.com/de/downloads/) mit Angaben zu verfügbaren Kohlenhydraten. Im Tabellenblatt „Generische Lebensmittel“ ist „Tempeh, nature“ unter ID 14251 zu finden. Je 100 g sind 157 kcal, 17,6 g Eiweiß, 7,9 g verfügbare Kohlenhydrate, 4,7 g Fett und 28 mg Natrium angegeben. Das entspricht rechnerisch 0,07 g Salz. Die Nahrungsfasern sind im BLV als Schätzung mit Quelle 2277 (Anses, Ciqual 2020) gekennzeichnet. Die Angaben zum Gericht bleiben bei der Übernahme in die Tagesplanung erhalten. Abgleich am 27. Dezember 2026.
- **Französische Umweltagentur ADEME · AGRIBALYSE®** · [4.0, Dezember 2026](https://www.data.gouv.fr/datasets/agribalyse-4) für die Rechner und [3.2, 2024](https://www.data.gouv.fr/datasets/agribalyse-synthese) für den direkten Rückblick. Die [Nutzungsbedingungen](https://doc.agribalyse.fr/documentation/utiliser-agribalyse/precautions-et-conditions-dusage) gelten für die offenen Ergebnisdaten. Foodie verwendet einen Auszug, übersetzte Erläuterungen und Umrechnungen je Portion. Die [Methodik der Lebenszyklusanalyse](https://doc.agribalyse.fr/documentation/les-donnees/methodologie-acv) erläutert die 16 Einzelwirkungen.
- **Visualisierung.** Ausgerichtete Balken mit gemeinsamer Basis je Messgröße nach [Cleveland & McGill 1984](https://doi.org/10.1080/01621459.1984.10478080). Die [ONS-Hinweise zu Achsen und Gittern](https://service-manual.ons.gov.uk/data-visualisation/guidance/axes-and-gridlines) und [W3C zur Farbkodierung](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color) begründen Nullpunkte, lesbare Teilstriche und zusätzliche Symbole. Zur Bedeutung der Gewichtung siehe [JRC, Composite Indicators Toolkit](https://knowledge-for-policy.ec.europa.eu/composite-indicators/toolkit_en/navigation-page/10-step-guide_en/step-6-weighting_en).

[Zuordnungsschlüssel](src/materia/stand/zuordnung-fr.json) · [Erste Zuordnungen](https://github.com/bummsgeordy/Naehrstoffatlas/blob/main/docs/Umwelt.md) · [Prüfung der 43 Lücken](https://github.com/bummsgeordy/Naehrstoffatlas/blob/main/docs/Umwelt-Prioritaet-4.md)

Die Modellnummer führt zum jeweiligen ADEME-Eintrag. Der DQR (Data Quality Ratio) reicht von 1 bis 5. Kleinere Werte stehen für bessere Daten. Ab 3 weist Foodie vorsorglich auf erhöhte Unsicherheit hin. Bei „Nur im Detail“ bleibt das Zahlenfeld leer, weil der französische Eintrag ein anderes Produkt oder eine besondere Zubereitung abbildet. Für Skyr und körnigen Frischkäse bleibt die Zuordnung offen.

<!-- materia-fr:start -->
| Gruppe | Lebensmittel | Gramm | Modell 4.0 | DQR | Einordnung |
|---|---|---:|---|---:|---|
| Einzelprüfung | Alpro Skyr-Alternative ohne Zucker | – | – | – | Nur im Detail · Sojadessert natur, gekühlt · Das Dessert bildet weder die Konzentration von 15,7 % Sojabohnen noch die Herstellung der Skyr-Alternative verlässlich ab. |
| Einzelprüfung | BIO Curry mild, Gewürzmischung | – | [11005](https://agribalyse.ademe.fr/app/aliments/11005) | 3,13 | Näherung · Currypulver, allgemein · Mischungsverhältnis und Bio-Anbau sind im Modell nicht ausgewiesen. Das Beispiel beschreibt keine bestimmte Marke. |
| Einzelprüfung | Basilikum, frisch | – | [11033](https://agribalyse.ademe.fr/app/aliments/11033) | 2,32 | Modell · Basilikum, frisch |
| Einzelprüfung | Billie Green Salami Baguette-Style | – | – | – | offen · Der Aufschnitt aus Weizengluten, Pflanzenprotein und Kokosfett lässt sich weder mit reiner Weizenwurst noch mit Fleischsalami abbilden. |
| Einzelprüfung | Bohnenaufstrich · Nabio Bayerische Art | – | – | – | offen · Der Aufstrich enthält nur 23 % weiße Bohnen. Öl, Kerne und Verarbeitung fehlen im Bohnenmodell. |
| Einzelprüfung | Bratwurst, mittelgrob · Grill | – | – | – | offen · Die mittlere Körnung und das Grillen sind nicht gemeinsam erfasst. Eine im Ofen erhitzte französische Wurst ist dafür kein passender Ersatz. |
| Einzelprüfung | Dinkelvollkornbrötchen | – | – | – | offen · Vollkornbrot aus Weizen bildet weder das Dinkelmehl noch die Brötchenform verlässlich ab. |
| Einzelprüfung | EDEKA Bio Linsenwaffeln | – | – | – | offen · Für die Verarbeitung der Linsen zu Waffeln fehlt ein Modell. Die Bilanz trockener Linsen reicht dafür nicht aus. |
| Einzelprüfung | Erbsendrink · vly Ungesüsst | – | – | – | offen · Ein ungesüßter Drink aus Erbsenprotein hat eine andere Rezeptur als Sojadrink. Für die Menge in Millilitern fehlt zudem eine belastbare Umrechnung. |
| Einzelprüfung | Erbsenmehl | – | – | – | offen · Für das Mahlen der Erbsen und die Ausbeute fehlt ein passendes Modell. Kichererbsenmehl ist ein anderes Produkt. |
| Einzelprüfung | Erbsenproteinisolat · nu3 | – | – | – | offen · Für die Gewinnung und Trocknung des isolierten Erbsenproteins fehlt ein passendes Modell. |
| Einzelprüfung | Hackfleisch, Rind & Schwein · Pfanne | – | – | – | offen · Die französischen Hacksteaks bestehen aus Rind. Für gebratenes gemischtes Hack fehlen die passende Mischung und die Garverluste. |
| Einzelprüfung | Hähnchenbrustfilet · Gekocht | – | – | – | offen · Das Modell für gegartes Brustfilet rechnet mit dem Ofen. Für Kochen in Wasser fehlt ein passender Wert. |
| Einzelprüfung | Hähnchenbrustfilet · Grill | – | – | – | offen · Das Modell für gegartes Brustfilet rechnet mit dem Ofen. Der Grill ist damit nicht erfasst. |
| Einzelprüfung | Hähnchenbrustfilet · Ofen | – | [36018](https://agribalyse.ademe.fr/app/aliments/36018) | 1,54 | Modell · Hähnchenbrustfilet ohne Haut, Ofen |
| Einzelprüfung | Hähnchenbrustfilet · Pfanne | – | – | – | offen · Das Modell für gegartes Brustfilet rechnet mit dem Ofen. Die Zubereitung in der Pfanne ist damit nicht erfasst. |
| Einzelprüfung | Hähnchenoberkeule mit Haut · Ofen | – | [36004](https://agribalyse.ademe.fr/app/aliments/36004) | 1,65 | Näherung · Hähnchenkeule mit Haut, Ofen · Für den Oberschenkel dient die ganze Keule mit Haut als Beispiel. Wiege den gegarten essbaren Teil ohne Knochen. |
| Einzelprüfung | Ingwer | – | [11074](https://agribalyse.ademe.fr/app/aliments/11074) | 3,11 | Modell · Ingwerwurzel, roh |
| Einzelprüfung | Jodsalz | – | [11058](https://agribalyse.ademe.fr/app/aliments/11058) | 2,00 | Näherung · Jodsalz ohne Fluoridzusatz · Das Modell gilt für weißes Speisesalz mit Jod. Weitere Zusätze sind im deutschen Eintrag nicht spezifiziert. |
| Einzelprüfung | KoRo Favabohnen Jalapeño | – | – | – | offen · Das Modell für getrocknete Ackerbohnen erfasst die Verarbeitung mit Öl und Gewürzen nicht. |
| Einzelprüfung | KoRo Kichererbsen, geröstet | – | – | – | offen · Rösten und Salzen des Snacks fehlen im Modell für trockene Kichererbsen. |
| Einzelprüfung | KoRo schwarze Sojabohnen, geröstet | – | – | – | offen · Das Modell für ganze Sojabohnen bildet die schwarze Sorte und das Rösten mit Salz nicht gesondert ab. |
| Einzelprüfung | Lachs · Gedünstet | – | – | – | Nur im Detail · Lachs, gedämpft laut Produktname · Die Berechnung verwendet einen Ofen. Auch Dünsten und Dämpfen unterscheiden sich. Für gedünsteten Lachs bleibt der Wert offen. |
| Einzelprüfung | Lachs · Ofen | – | [26230](https://agribalyse.ademe.fr/app/aliments/26230) | 1,20 | Näherung · Zuchtlachs, Ofen · Das Modell gilt für Zuchtlachs. Für Wildlachs ist die Umweltwirkung hier offen. |
| Einzelprüfung | Linsenpasta · dmBio, trocken | – | – | – | offen · Das Modell für Weizennudeln passt nicht zu Linsenpasta. Trockene Linsen erfassen die Verarbeitung zur Nudel ebenfalls nicht. |
| Einzelprüfung | Molkenprotein · Naduria, neutral | – | – | – | offen · Für die Gewinnung, Aufkonzentrierung und Trocknung des Molkenproteins fehlt ein passendes Modell. |
| Einzelprüfung | Pfeffer, schwarz | – | [11015](https://agribalyse.ademe.fr/app/aliments/11015) | 2,37 | Näherung · Schwarzer Pfeffer, gemahlen · Der deutsche Eintrag bezeichnet getrockneten Pfeffer und lässt den Mahlgrad offen. |
| Einzelprüfung | Putenbrust ohne Haut · Pfanne | – | [36306](https://agribalyse.ademe.fr/app/aliments/36306) | 1,49 | Näherung · Putenschnitzel, Pfanne · Das unpanierte Schnitzel dient als Beispiel für die gegarte Brust. Der genaue Zuschnitt bleibt offen. Der englische Modellname nennt Salz. |
| Einzelprüfung | Rinderhack · Grill | – | – | – | offen · Alle vier gegarten Hacksteaks im Modell werden in der Pfanne zubereitet. Grillen ist nicht gesondert erfasst. |
| Einzelprüfung | Rinderhack · Pfanne | – | [6255](https://agribalyse.ademe.fr/app/aliments/6255) | 2,28 | Näherung · Rinderhacksteak, 15 % Fett, Pfanne · Die 15 % bezeichnen die Fettstufe des Modells. Die rund 22 g Fett je 100 g in Foodie beziehen sich auf das gebratene Hack. In 4.0 haben alle vier Fettstufen dieselben Umweltwerte für das fertige Hacksteak. |
| Einzelprüfung | Rindersteak, Rücken · Grill | – | – | – | offen · Die Modelle nennen Grillen, rechnen beim Faux-filet aber mit der Pfanne und beim Rumpsteak mit dem Ofen. |
| Einzelprüfung | Rindersteak, Rücken · Ofen | – | [6105](https://agribalyse.ademe.fr/app/aliments/6105) | 2,28 | Näherung · Rückensteak vom Rind, Ofen · Das französische Faux-filet ist ein Beispiel für den Rückenzuschnitt. Die Portion wird nach dem Garen gewogen. |
| Einzelprüfung | Rindersteak, Rücken · Pfanne | – | [6110](https://agribalyse.ademe.fr/app/aliments/6110) | 2,28 | Näherung · Rückensteak vom Rind, Pfanne · Das französische Faux-filet ist ein Beispiel für den Rückenzuschnitt. Im Namen steht auch Grillen, für die Rechnung gilt die Pfanne. |
| Einzelprüfung | Schweinefilet, Medaillon · Grill | – | – | – | offen · Das Modell für gegartes Schweinefilet rechnet mit dem Ofen. Für ein gegrilltes Medaillon fehlt der Wert. |
| Einzelprüfung | Schweinefilet, Medaillon · Pfanne | – | – | – | offen · Das Modell für gegartes Schweinefilet rechnet mit dem Ofen. Für ein Medaillon aus der Pfanne fehlt der Wert. |
| Einzelprüfung | Seeberger Fava-Mix | – | – | – | offen · Für den gerösteten Mix aus Ackerbohnen, Mandeln und Kichererbsen fehlt eine passende Bilanz der Mischung und Verarbeitung. |
| Einzelprüfung | Seidentofu | – | – | – | offen · Das französische Modell beschreibt Naturtofu aus der Mikrowelle. Wassergehalt und Ausbeute bei Seidentofu können abweichen. |
| Einzelprüfung | Seitanaufschnitt · Wheaty Seitami | – | – | – | offen · Das französische Modell beschreibt Seitan aus der Pfanne. Es erfasst die Rezeptur des kalten Aufschnitts mit 79 % Seitan nicht. |
| Einzelprüfung | Senf, mittelscharf | – | [11013](https://agribalyse.ademe.fr/app/aliments/11013) | 2,80 | Näherung · Senf, allgemein · Die genaue Rezeptur und der Schärfegrad sind im Modell offen. |
| Einzelprüfung | Sojaproteinisolat · Bulk, aromatisiert | – | – | – | offen · Texturiertes Sojaprotein ist ein anderes Produkt als aromatisiertes Isolat. Für dessen Herstellung fehlt ein Modell. |
| Einzelprüfung | Weiße Bohnen · d’aucy, Dose | – | [20511](https://agribalyse.ademe.fr/app/aliments/20511) | 2,26 | Näherung · Weiße Bohnen aus der Dose, abgetropft und erwärmt · Das Modell rechnet mit Erwärmen in der Mikrowelle. Es gilt für die abgetropfte Portion und beschreibt keine bestimmte Marke. |
| Brotbelag | Cheddar, mind. 50 % i. Tr. | 30 | [12726](https://agribalyse.ademe.fr/app/aliments/12726) | 1,76 | Modell · Cheddar, mind. 50 % i. Tr. |
| Brotbelag | Erdnussmus | 30 | [15202](https://agribalyse.ademe.fr/app/aliments/15202) | 2,01 | Modell · Erdnussmus · Erdnusspaste oder -butter |
| Brotbelag | Feta | 30 | [12061](https://agribalyse.ademe.fr/app/aliments/12061) | 2,04 | Näherung · Feta aus Schafmilch · Der deutsche Eintrag legt die Milchart nicht fest. |
| Brotbelag | Gouda, 48 % i. Tr. | 30 | [12736](https://agribalyse.ademe.fr/app/aliments/12736) | 1,79 | Modell · Gouda, 48 % i. Tr. |
| Brotbelag | Hummus | 30 | [25621](https://agribalyse.ademe.fr/app/aliments/25621) | 1,92 | Modell · Hummus |
| Brotbelag | Kochschinken | 30 | [28900](https://agribalyse.ademe.fr/app/aliments/28900) | 1,88 | Modell · Kochschinken |
| Brotbelag | Taifun Räuchertofu Klassik | 30 | [20912](https://agribalyse.ademe.fr/app/aliments/20912) | 2,88 | Näherung · Räuchertofu aus der Pfanne · Allgemeines Modell für Räuchertofu. Es beschreibt keine bestimmte Marke. |
| Gemüse | Brokkoli | 110 | [20057](https://agribalyse.ademe.fr/app/aliments/20057) | 2,60 | Modell · Brokkoli |
| Gemüse | Eisbergsalat | 110 | [20200](https://agribalyse.ademe.fr/app/aliments/20200) | 2,15 | Modell · Eisbergsalat |
| Gemüse | Erbsen, tiefgekühlt | 110 | [20084](https://agribalyse.ademe.fr/app/aliments/20084) | 1,44 | Modell · Erbsen, tiefgekühlt |
| Gemüse | Gurke | 110 | [20019](https://agribalyse.ademe.fr/app/aliments/20019) | 1,53 | Modell · Gurke |
| Gemüse | Möhren | 110 | [20009](https://agribalyse.ademe.fr/app/aliments/20009) | 1,78 | Modell · Möhren |
| Gemüse | Paprika, rot | 110 | [20087](https://agribalyse.ademe.fr/app/aliments/20087) | 3,64 | Modell · Paprika, rot |
| Gemüse | Spinat | 110 | [20059](https://agribalyse.ademe.fr/app/aliments/20059) | 2,40 | Modell · Spinat |
| Gemüse | Tomaten | 110 | [20047_1](https://agribalyse.ademe.fr/app/aliments/20047_1) | 1,55 | Modell · Tomaten |
| Hauptzutaten | Hähnchenbrustfilet, roh | 120 | [36017](https://agribalyse.ademe.fr/app/aliments/36017) | 1,46 | Modell · Hähnchenbrustfilet, roh |
| Hauptzutaten | Hühnerei, roh | 120 | [22000](https://agribalyse.ademe.fr/app/aliments/22000) | 1,42 | Modell · Hühnerei, roh |
| Hauptzutaten | Lachs, roh | 120 | [26036](https://agribalyse.ademe.fr/app/aliments/26036) | 1,13 | Näherung · Zuchtlachs, roh · Das Beispiel gilt nur für Zuchtlachs. |
| Hauptzutaten | Putenbrust ohne Haut, roh | 120 | [36304](https://agribalyse.ademe.fr/app/aliments/36304) | 1,46 | Modell · Putenbrust ohne Haut, roh · Putenschnitzel |
| Hauptzutaten | Rinderhack, roh | 120 | [6254](https://agribalyse.ademe.fr/app/aliments/6254) | 2,27 | Näherung · Rinderhack mit 15 % Fett, roh · Das Nährwertprofil enthält rund 16 % Fett. Das Umweltmodell mit 15 % ist eine Näherung. |
| Hauptzutaten | Rindersteak, Rücken, roh | 120 | [6111](https://agribalyse.ademe.fr/app/aliments/6111) | 2,28 | Näherung · Rückensteak, roh · Das Modell verwendet den französischen Zuschnitt Faux-filet. |
| Hauptzutaten | Schweinefilet, Medaillon, roh | 120 | [28204](https://agribalyse.ademe.fr/app/aliments/28204) | 1,75 | Modell · Schweinefilet, Medaillon, roh |
| Hauptzutaten | Seitan | 120 | [25598](https://agribalyse.ademe.fr/app/aliments/25598) | 1,92 | Modell · Seitan |
| Hauptzutaten | Tempeh | 120 | [20917](https://agribalyse.ademe.fr/app/aliments/20917) | 2,60 | Modell · Tempeh · Soja-Tempeh, allgemeines Aminosäuremuster und Umweltmodell |
| Hauptzutaten | Tofu natur | 120 | [20904](https://agribalyse.ademe.fr/app/aliments/20904) | 2,36 | Modell · Tofu natur |
| Hülsenfrüchte · gegart | Kichererbsen, Dose | 125 | [20532](https://agribalyse.ademe.fr/app/aliments/20532) | 2,53 | Modell · Kichererbsen, Dose |
| Hülsenfrüchte · gegart | Kichererbsen, gekocht | 125 | [20507](https://agribalyse.ademe.fr/app/aliments/20507) | 2,16 | Modell · Kichererbsen, gekocht |
| Hülsenfrüchte · gegart | Kidneybohnen, Dose | 125 | [20524](https://agribalyse.ademe.fr/app/aliments/20524) | 3,31 | Modell · Kidneybohnen, Dose |
| Hülsenfrüchte · gegart | Kidneybohnen, gekocht | 125 | [20503](https://agribalyse.ademe.fr/app/aliments/20503) | 3,49 | Modell · Kidneybohnen, gekocht |
| Hülsenfrüchte · gegart | Linsen, Dose | 125 | – | – | Nur im Detail · Dosenlinsen, gewürzt und erwärmt · Die Modelllinsen sind gewürzt, abgetropft und in der Mikrowelle erwärmt. Das lässt sich nicht auf jede Dose übertragen. |
| Hülsenfrüchte · gegart | Rote Linsen, gekocht | 125 | [20589](https://agribalyse.ademe.fr/app/aliments/20589) | 2,11 | Modell · Rote Linsen, gekocht |
| Hülsenfrüchte · trocken | Ackerbohnen, trocken | 60 | [20518](https://agribalyse.ademe.fr/app/aliments/20518) | 2,68 | Modell · Ackerbohnen, trocken |
| Hülsenfrüchte · trocken | Erbsen, trocken | 60 | [20515](https://agribalyse.ademe.fr/app/aliments/20515) | 1,70 | Näherung · Schälerbsen, trocken · Das Modell gilt für geschälte Erbsen. |
| Hülsenfrüchte · trocken | Kichererbsen, trocken | 60 | [20516](https://agribalyse.ademe.fr/app/aliments/20516) | 2,48 | Modell · Kichererbsen, trocken |
| Hülsenfrüchte · trocken | Kidneybohnen, trocken | 60 | [20525](https://agribalyse.ademe.fr/app/aliments/20525) | 3,71 | Modell · Kidneybohnen, trocken |
| Hülsenfrüchte · trocken | Linsen, trocken | 60 | [20504](https://agribalyse.ademe.fr/app/aliments/20504) | 1,42 | Modell · Linsen, trocken |
| Joghurt, Quark & Skyr | Joghurt mit Magermilchpulver | 150 | [19593](https://agribalyse.ademe.fr/app/aliments/19593) | 1,55 | Näherung · Naturjoghurt · Ein möglicher Mehraufwand für Magermilchpulver ist nicht getrennt erfasst. |
| Joghurt, Quark & Skyr | Joghurt, laktosefrei | 150 | [19593](https://agribalyse.ademe.fr/app/aliments/19593) | 1,55 | Näherung · Naturjoghurt · Die Laktosespaltung ist nicht getrennt erfasst. Beide Joghurts teilen ein Modell. |
| Joghurt, Quark & Skyr | Körniger Frischkäse | 150 | – | – | offen · Für die körnige Variante mit wenig Fett fehlt ein französisches Modell mit vergleichbarer Herstellung. |
| Joghurt, Quark & Skyr | Magerquark | 150 | – | – | Nur im Detail · Fromage blanc, fettfrei · Herstellung und Eiweißkonzentration können von deutschem Magerquark abweichen. |
| Joghurt, Quark & Skyr | Skyr natur | 150 | – | – | offen · Wie viel Milch für den konzentrierten Skyr nötig ist, bleibt im Modell für Fromage blanc offen. |
| Joghurt, Quark & Skyr | Sojajoghurt, ungesüßt | 150 | – | – | Nur im Detail · Sojadessert natur, gekühlt · Fermentation und ungesüßte Rezeptur sind offen. |
| Milch & Pflanzendrinks | Haferdrink, ungesüßt | 250 | [18905](https://agribalyse.ademe.fr/app/aliments/18905) | 1,48 | Näherung · Haferdrink natur · Das Modell bildet die ungesüßte Rezeptur nicht gesondert ab. |
| Milch & Pflanzendrinks | Sojadrink, angereichert | 250 | [18901](https://agribalyse.ademe.fr/app/aliments/18901) | 1,83 | Näherung · Sojadrink mit Calcium · Vitaminzusätze und die ungesüßte Rezeptur sind nicht gesondert abgebildet. |
| Milch & Pflanzendrinks | Sojadrink, ungesüßt | 250 | [18900](https://agribalyse.ademe.fr/app/aliments/18900) | 1,75 | Näherung · Sojadrink natur · Das Modell bildet die ungesüßte Rezeptur nicht gesondert ab. |
| Milch & Pflanzendrinks | Vollmilch, 3,5 % | 250 | [19024](https://agribalyse.ademe.fr/app/aliments/19024) | 1,92 | Modell · Vollmilch, 3,5 % |
| Milch & Pflanzendrinks | Vollmilch, laktosefrei | 250 | [19024](https://agribalyse.ademe.fr/app/aliments/19024) | 1,92 | Näherung · Vollmilch, pasteurisiert · Die Laktosespaltung ist nicht getrennt erfasst. Beide Milchvarianten teilen ein Modell. |
| Nüsse & Kerne | Erdnüsse, geröstet | 25 | [15037](https://agribalyse.ademe.fr/app/aliments/15037) | 1,88 | Modell · Erdnüsse, geröstet |
| Nüsse & Kerne | Haselnüsse | 25 | [15004](https://agribalyse.ademe.fr/app/aliments/15004) | 1,76 | Modell · Haselnüsse |
| Nüsse & Kerne | Mandeln | 25 | [15000](https://agribalyse.ademe.fr/app/aliments/15000) | 1,57 | Modell · Mandeln |
| Nüsse & Kerne | Pistazien | 25 | [15044](https://agribalyse.ademe.fr/app/aliments/15044) | 1,88 | Näherung · Pistazien, geröstet · Das Modell setzt geröstete Kerne voraus. |
| Nüsse & Kerne | Sonnenblumenkerne | 25 | [15011](https://agribalyse.ademe.fr/app/aliments/15011) | 1,33 | Modell · Sonnenblumenkerne |
| Nüsse & Kerne | Walnusskerne | 25 | [15005](https://agribalyse.ademe.fr/app/aliments/15005) | 1,75 | Modell · Walnusskerne |
| Reis, Nudeln & Bulgur | Bulgur, trocken | 75 | [9690](https://agribalyse.ademe.fr/app/aliments/9690) | 1,61 | Modell · Bulgur, trocken |
| Reis, Nudeln & Bulgur | Reis, weiß, trocken | 75 | [9100](https://agribalyse.ademe.fr/app/aliments/9100) | 2,92 | Modell · Reis, weiß, trocken |
| Reis, Nudeln & Bulgur | Vollkornnudeln, trocken | 75 | [9870](https://agribalyse.ademe.fr/app/aliments/9870) | 1,89 | Modell · Vollkornnudeln, trocken |
<!-- materia-fr:end -->

## Preisquellen

[Preise durchsuchen und ändern](https://foodie.engert.me/alltag-preise.html) · [Kosten je Portion und je 10 g Protein sortieren](https://foodie.engert.me/daten.html#abschnitt-preise)

**Recherche am 12. Dezember 2026 für Deutschland, Tempeh am 13. Dezember 2026.** Für 99 Produkte sind öffentlich sichtbare Einzelbeispiele hinterlegt. Der Abruf umfasst auch indexierte Shopseiten. Preise, Verfügbarkeit und Rezepturen können sich seit der Erfassung geändert haben. Die Zahlen sind Schätzungen für einen Einkauf und keine repräsentative Stichprobe oder verbindliche Filialpreise. Wer seinen Laden kennt, kann alle Grundpreise im Browser ersetzen.

- EDEKA24 liefert 23 Packungsbeispiele. 55 weitere stammen von Märkten bei Wolt, darunter ein Nah & Gut. Bei Lieferdiensten können Aufschläge in den Produktpreisen enthalten sein. Links führen teils in das jeweilige Sortiment, wo sich der Artikel unter seinem Namen finden lässt.
- Die Oberkeule nutzt einen zurückliegenden Prospektpreis von EDEKA Sonnenburg aus der KW 46/2026. Die drei Nutzermeldungen bei SupermarktCheck sind zeitlich weniger belastbar. Für 17 weitere Produkte, etwa Spezialitäten, dienen ergänzende Shops und Hersteller als Orientierung.
- Die Tabelle zeigt den ausgewiesenen Preis für die genannte Packung oder Bezugsmenge. Bei abweichendem Produkt ist nur der Preis eine Näherung. Für Nährwerte gelten die [Einzelnachweise](LEBENSMITTEL.md).
- 20 weitere Datensätze werden aus den 99 Preisbeispielen abgeleitet. Grundpreise je kg gelten für den nutzbaren Anteil. Bei vly gilt der Literpreis. Die Berechnung verwendet auf Cent gerundete Grundpreise. Versand, Kochenergie, Arbeitszeit und unverbrauchte Reste sind ausgenommen.

### EDEKA24

| Lebensmittel | Preisbeispiel | Betrag | Grundpreis | Quelle | Annahme |
|---|---|---:|---:|---|---|
| [EDEKA Bio Linsenwaffeln](https://foodie.engert.me/alltag-preise.html#3) | EDEKA Bio Linsenwaffeln, 90 g | 1,79 € | 19,89 €/kg | [EDEKA24](https://edeka24.de/Lebensmittel/Suess-Salzig/Chips-Knabbereien/EDEKA-Bio-Linsenwaffeln-90G.html) | – |
| [Erbsen, trocken](https://foodie.engert.me/alltag-preise.html#38576) | Müller’s Mühle grüne Schälerbsen, 500 g | 1,69 € | 3,38 €/kg | [EDEKA24](https://edeka24.de/Lebensmittel/Beilagen/Huelsenfruechte/Mueller-s-Muehle-Gruene-Schaelerbsen-halb-500-g.html) | – |
| [Erdnussmus](https://foodie.engert.me/alltag-preise.html#38559) | Alnatura Erdnussmus, 250 g | 2,89 € | 11,56 €/kg | [EDEKA24](https://www.edeka24.de/Bio-Produkte/Fruehstuecksartikel-von-Alnatura/Alnatura-Bio-Erdnussmus-ohne-Salz-250G.html) | – |
| [Erdnüsse, geröstet](https://foodie.engert.me/alltag-preise.html#38437) | GUT&GÜNSTIG geröstete Erdnüsse, 200 g | 1,49 € | 7,45 €/kg | [EDEKA24](https://www.edeka24.de/Lebensmittel/Suess-Salzig/Gut-Guenstig-Erdnuesse-geroestet-gesalzen-200G.html) | Gesalzene Variante als Preisbeispiel |
| [Haferflocken](https://foodie.engert.me/alltag-preise.html#37914) | Bio-Haferflocken zart, 500 g | 0,89 € | 1,78 €/kg | [EDEKA24](https://edeka24.de/Lebensmittel/Fruehstueck-Snacks/Getreideflocken/EDEKA-Bio-Haferflocken-zart-500G.html) | – |
| [Haselnüsse](https://foodie.engert.me/alltag-preise.html#38221) | GUT&GÜNSTIG Haselnusskerne, 200 g | 3,79 € | 18,95 €/kg | [EDEKA24](https://edeka24.de/Lebensmittel/Backen-Desserts/Nuesse-mehr/GUT-GUeNSTIG-Haselnusskerne-ganz-200-g.html) | – |
| [Jodsalz](https://foodie.engert.me/alltag-preise.html#38763) | Bad Reichenhaller Jodsalz, 500 g | 0,89 € | 1,78 €/kg | [EDEKA24](https://www.edeka24.de/Lebensmittel/Wuerzmittel-Bruehen/Salz/Bad-Reichenhaller-Jodsalz-500G.html) | – |
| [Kichererbsen, Dose](https://foodie.engert.me/alltag-preise.html#45895) | Bio Gourmet Kichererbsen, 400-g-Dose | 1,89 € | 7,88 €/kg | [EDEKA24](https://www.edeka24.de/Bio-Gourmet-Kichererbsen-400G.html) | 240 g abgetropft |
| [Kichererbsen, trocken](https://foodie.engert.me/alltag-preise.html#38579) | Bio-Kichererbsen, 500 g | 1,49 € | 2,98 €/kg | [EDEKA24](https://edeka24.de/Lebensmittel/Beilagen/Huelsenfruechte/EDEKA-Bio-Kichererbsen-500G.html) | – |
| [Kidneybohnen, Dose](https://foodie.engert.me/alltag-preise.html#45370) | Bonduelle Kidneybohnen, 400-g-Dose | 1,99 € | 7,96 €/kg | [EDEKA24](https://www.edeka24.de/Lebensmittel/Konserven/Gemuesekonserven/Bonduelle-Kidney-Bohnen-400G.html) | 250 g abgetropft |
| [Kidneybohnen, trocken](https://foodie.engert.me/alltag-preise.html#38571) | Müller’s Mühle rote Kidneybohnen, 500 g | 2,49 € | 4,98 €/kg | [EDEKA24](https://edeka24.de/Lebensmittel/Beilagen/Huelsenfruechte/Mueller-s-Muehle-Red-Kidney-Bohnen-500-g.html) | – |
| [Leinsamen](https://foodie.engert.me/alltag-preise.html#38230) | Alnatura Leinsamen, 500 g | 2,19 € | 4,38 €/kg | [EDEKA24](https://www.edeka24.de/Lebensmittel/Beilagen/Samen-Saaten/Alnatura-Bio-Leinsamen-500G.html) | – |
| [Linsen, Dose](https://foodie.engert.me/alltag-preise.html#46106) | Bio-Linsen, 400-g-Dose | 1,25 € | 4,72 €/kg | [EDEKA24](https://www.edeka24.de/EDEKA-Bio-Linsen-400G.html) | 265 g abgetropft |
| [Linsen, trocken](https://foodie.engert.me/alltag-preise.html#38575) | Bio-Rotlinsen, geölt, 500 g | 1,49 € | 2,98 €/kg | [EDEKA24](https://www.edeka24.de/Lebensmittel/Beilagen/Huelsenfruechte/EDEKA-Bio-Rote-Linsen-geoelt-500G.html) | Rote Linsen als Vergleichspreis |
| [Mandeln](https://foodie.engert.me/alltag-preise.html#38563) | GUT&GÜNSTIG ganze Mandeln, 200 g | 2,59 € | 12,95 €/kg | [EDEKA24](https://www.edeka24.de/Gut-Guenstig-Mandeln-200G.html) | – |
| [Pistazien](https://foodie.engert.me/alltag-preise.html#38565) | Herzstücke Pistazienkerne, 50 g | 4,39 € | 87,80 €/kg | [EDEKA24](https://www.edeka24.de/EDEKA-Herzstuecke-Pistazienkerne-gruen-geschaelt-50G.html) | Kleine Packung geschälter Kerne |
| [Reis, weiß, trocken](https://foodie.engert.me/alltag-preise.html#37919) | Alnatura Langkornreis, 1 kg | 3,29 € | 3,29 €/kg | [EDEKA24](https://edeka24.de/Lebensmittel/Beilagen/Reis/Alnatura-Bio-Langkorn-Reis-parboiled-1KG.html) | Parboiled als Vergleichspreis |
| [Sojadrink, ungesüßt](https://foodie.engert.me/alltag-preise.html#38581) | Bio-Sojadrink ohne Zucker, 1 l | 1,15 € | 1,15 €/kg | [EDEKA24](https://www.edeka24.de/Bio-Produkte/Bio-Marken/EDEKA-Bio/EDEKA-Bio-Soja-Natur-ohne-Zucker-1L.html) | 1 l ≈ 1 kg |
| [Sojagranulat, trocken](https://foodie.engert.me/alltag-preise.html#38236) | Bio-Sojaschnetzel, 150 g | 1,99 € | 13,27 €/kg | [EDEKA24](https://www.edeka24.de/EDEKA-Bio-My-Veggie-Sojaschnetzel-150G.html) | Vergleichspreis für feines Granulat |
| [Sonnenblumenkerne](https://foodie.engert.me/alltag-preise.html#38232) | Alnatura Sonnenblumenkerne, 500 g | 2,09 € | 4,18 €/kg | [EDEKA24](https://www.edeka24.de/Lebensmittel/Beilagen/Samen-Saaten/Alnatura-Bio-Sonnenblumenkerne-500G.html) | – |
| [Tomaten, Konserve](https://foodie.engert.me/alltag-preise.html#46102) | Bio-Tomaten in Stücken, 400 g mit Saft | 0,99 € | 2,48 €/kg | [EDEKA24](https://edeka24.de/EDEKA-Bio-Tomaten-in-Stuecken-400-g.html) | – |
| [Walnusskerne](https://foodie.engert.me/alltag-preise.html#38435) | GUT&GÜNSTIG Walnusskerne, 200 g | 2,59 € | 12,95 €/kg | [EDEKA24](https://www.edeka24.de/Gut-Guenstig-Walnusskerne-200G.html) | – |
| [Zuckermais, Dose](https://foodie.engert.me/alltag-preise.html#38207) | Herzstücke Gemüsemais, 150-g-Dose | 1,19 € | 8,50 €/kg | [EDEKA24](https://www.edeka24.de/Lebensmittel/Konserven/EDEKA-Herzstuecke-Gemuesemais-150G.html) | 140 g abgetropft |

### Märkte über Wolt

| Lebensmittel | Preisbeispiel | Betrag | Grundpreis | Quelle | Annahme |
|---|---|---:|---:|---|---|
| [Alpro Skyr-Alternative ohne Zucker](https://foodie.engert.me/alltag-preise.html#14) | Alpro Skyr-Alternative ohne Zucker, 400 g | 2,19 € | 5,48 €/kg | [EDEKA Gelver](https://wolt.com/de/deu/berlin/venue/edeka-gelver/items/joghurt-dessertalternativen-74) | – |
| [Apfel](https://foodie.engert.me/alltag-preise.html#38147) | Äpfel Elstar, 2 kg | 3,39 € | 1,70 €/kg | [EDEKA Weiß](https://wolt.com/de/deu/berlin/venue/edeka-wei/items/obst-19) | – |
| [Basilikum, frisch](https://foodie.engert.me/alltag-preise.html#38178) | Basilikum, 25 g | 1,59 € | 63,60 €/kg | [EDEKA Weiß](https://wolt.com/de/deu/berlin/venue/edeka-wei/items/krauter-sprossen-35) | – |
| [Billie Green Salami Baguette-Style](https://foodie.engert.me/alltag-preise.html#2) | Billie Green Baguette-Style, 70 g | 2,19 € | 31,29 €/kg | [EDEKA Baumschulenstraße](https://wolt.com/de/deu/berlin/venue/edeka-baumschulenstrae/items/kase-wurstalternativen-103) | – |
| [Bratwurst, mittelgrob](https://foodie.engert.me/alltag-preise.html#43119) | GUT&GÜNSTIG Bratwurst, 400 g | 4,49 € | 11,23 €/kg | [EDEKA Weiß](https://wolt.com/de/deu/berlin/venue/edeka-wei/items/wurstchen-49) | – |
| [Brokkoli](https://foodie.engert.me/alltag-preise.html#38192) | Brokkoli, 500 g | 1,99 € | 3,98 €/kg | [EDEKA Weiß](https://wolt.com/de/deu/berlin/venue/edeka-wei/items/kohl-staudengemuse-30) | – |
| [Bulgur, trocken](https://foodie.engert.me/alltag-preise.html#38917) | EDEKA Bulgur, 500 g | 1,79 € | 3,58 €/kg | [EDEKA Große](https://wolt.com/de/deu/osnabruck/venue/edeka-grosse/items/getreide-hulsenfruchte-228) | – |
| [Champignons](https://foodie.engert.me/alltag-preise.html#38256) | Weiße Champignons, 400 g | 2,39 € | 5,98 €/kg | [EDEKA Weiß](https://wolt.com/de/deu/berlin/venue/edeka-wei/items/pilze-33) | – |
| [Cheddar, mind. 50 % i. Tr.](https://foodie.engert.me/alltag-preise.html#38618) | Herzstücke Cheddar 50 % i. Tr., 175 g | 2,69 € | 15,37 €/kg | [EDEKA Weiß](https://wolt.com/de/deu/berlin/venue/edeka-wei/items/kase-75) | – |
| [Dinkelvollkornbrötchen](https://foodie.engert.me/alltag-preise.html#39608) | Dinkel-Rosenbrötchen, 70 g | 0,88 € | 12,57 €/kg | [EDEKA Haas](https://wolt.com/de/deu/villingen-schwenningen/venue/edeka-haas-9b159c/items/brotchen-baguette-ciabatta-29) | Ersatz für Dinkelvollkorn |
| [Eisbergsalat](https://foodie.engert.me/alltag-preise.html#38529) | Eisbergsalat, 1 Stück | 1,49 € | 2,98 €/kg | [EDEKA Weiß](https://wolt.com/de/deu/berlin/venue/edeka-wei/items/salat-grunes-34) | 500 g essbarer Anteil angenommen |
| [Erbsen, tiefgekühlt](https://foodie.engert.me/alltag-preise.html#38557) | Herzstücke junge Erbsen, 450 g | 2,69 € | 5,98 €/kg | [Nah & Gut Mund](https://wolt.com/de/deu/berlin/venue/nah-gut-mund-1/items/tiefkuhl-gemuse-krauter-220) | – |
| [Erbsendrink · vly Ungesüsst](https://foodie.engert.me/alltag-preise.html#13) | vly ungesüßt, 1 l | 2,99 € | 2,99 €/l | [EDEKA Dörfer](https://wolt.com/de/deu/dortmund/venue/edeka-doerfer/items/milch-sahnealternativen-67) | – |
| [Feta](https://foodie.engert.me/alltag-preise.html#38002) | GUT&GÜNSTIG Feta, 200 g | 3,29 € | 16,45 €/kg | [EDEKA Weiß](https://wolt.com/de/deu/berlin/venue/edeka-wei/items/mozzarella-feta-79) | – |
| [Frischkäse · Almette Natur](https://foodie.engert.me/alltag-preise.html#20) | Almette Natur, 150 g | 1,99 € | 13,27 €/kg | [EDEKA Große](https://wolt.com/de/deu/osnabruck/venue/edeka-grosse/items/frischkase-78) | – |
| [Gouda, 48 % i. Tr.](https://foodie.engert.me/alltag-preise.html#38277) | GUT&GÜNSTIG Gouda jung, 450 g | 4,59 € | 10,20 €/kg | [EDEKA Weiß](https://wolt.com/de/deu/berlin/venue/edeka-wei/items/stuck-reibekase-77) | – |
| [Gurke](https://foodie.engert.me/alltag-preise.html#38203) | Bio-Salatgurke, 1 Stück | 1,49 € | 3,73 €/kg | [EDEKA Weiß](https://wolt.com/de/deu/berlin/venue/edeka-wei/items/tomaten-gurke-paprika-29) | 400 g angenommen |
| [Hackfleisch, Rind & Schwein, roh](https://foodie.engert.me/alltag-preise.html#43896) | GUT&GÜNSTIG Hackfleisch gemischt, 500 g | 5,19 € | 10,38 €/kg | [EDEKA Rauch](https://wolt.com/de/deu/hanover/venue/edeka-rauch/items/rind-kalb-48) | – |
| [Haferdrink, ungesüßt](https://foodie.engert.me/alltag-preise.html#38136) | Alpro Hafer ohne Zucker, 1 l | 2,99 € | 2,99 €/kg | [EDEKA Weiß](https://wolt.com/de/deu/berlin/venue/edeka-wei/items/milch-sahnealternativen-67) | 1 l ≈ 1 kg |
| [Halloumi, Grillkäse](https://foodie.engert.me/alltag-preise.html#38648) | Dodoni Halloumi natur, 225 g | 3,89 € | 17,29 €/kg | [EDEKA Pfersee](https://wolt.com/de/deu/augsburg/venue/edeka-pfersee/items/kasespezialitaten-81) | – |
| [Hummus](https://foodie.engert.me/alltag-preise.html#43318) | Bio-Hummus natur, 180 g | 1,89 € | 10,50 €/kg | [EDEKA Weiß](https://wolt.com/de/deu/berlin/venue/edeka-wei/items/frische-aufstriche-92) | – |
| [Hähnchenbrustfilet, roh](https://foodie.engert.me/alltag-preise.html#38867) | GUT&GÜNSTIG Brustfilet, 600 g | 6,79 € | 11,32 €/kg | [EDEKA Georg](https://wolt.com/de/deu/frankfurt/venue/edeka-georg/items/fleisch-fisch-51) | – |
| [Hühnerei, roh](https://foodie.engert.me/alltag-preise.html#38141) | Herzstücke Freilandeier, 10 Stück | 3,69 € | 6,71 €/kg | [EDEKA Rauch](https://wolt.com/de/deu/hanover/venue/edeka-rauch/items/eier-63) | 10 × 55 g ohne Schale angenommen |
| [Ingwer](https://foodie.engert.me/alltag-preise.html#38957) | Bio-Ingwer lose, Kilopreis | 5,89 € | 5,89 €/kg | [EDEKA Weiß](https://wolt.com/de/deu/berlin/venue/edeka-wei/items/gemuse-27) | – |
| [Joghurt mit Magermilchpulver](https://foodie.engert.me/alltag-preise.html#38605) | GUT&GÜNSTIG Joghurt mild 3,5 %, 500 g | 1,19 € | 2,38 €/kg | [EDEKA Weiß](https://wolt.com/de/deu/berlin/venue/edeka-wei/items/joghurt-desserts-68) | Ähnliche Fettstufe, Rezeptur kann abweichen |
| [Joghurt, laktosefrei](https://foodie.engert.me/alltag-preise.html#38606) | Herzstücke laktosefreier Naturjoghurt 3,8 %, 500 g | 1,19 € | 2,38 €/kg | [EDEKA Weiß](https://wolt.com/de/deu/berlin/venue/edeka-wei/items/joghurt-desserts-68) | – |
| [Kartoffeln, mit Schale](https://foodie.engert.me/alltag-preise.html#38587) | Kartoffeln, 2,5 kg | 2,99 € | 1,20 €/kg | [EDEKA Weiß](https://wolt.com/de/deu/berlin/venue/edeka-wei/items/gemuse-27) | – |
| [Kochschinken](https://foodie.engert.me/alltag-preise.html#38903) | GUT&GÜNSTIG Hinterkochschinken, 200 g | 1,99 € | 9,95 €/kg | [EDEKA Weiß](https://wolt.com/de/deu/berlin/venue/edeka-wei/items/schinken-speck-56) | – |
| [Körniger Frischkäse](https://foodie.engert.me/alltag-preise.html#38681) | Bio-Körniger Frischkäse, 150 g | 1,39 € | 9,27 €/kg | [EDEKA Weiß](https://wolt.com/de/deu/berlin/venue/edeka-wei/items/frischkase-78) | – |
| [Lachs, roh](https://foodie.engert.me/alltag-preise.html#38440) | GUT&GÜNSTIG Lachsportionen, 2 × 125 g | 6,49 € | 25,96 €/kg | [EDEKA Weiß](https://wolt.com/de/deu/berlin/venue/edeka-wei/items/tiefkuhl-fisch-meeresfruchte-211) | Tiefgekühlte Ware als Preisbeispiel |
| [Magerquark](https://foodie.engert.me/alltag-preise.html#38285) | GUT&GÜNSTIG Magerquark, 500 g | 1,69 € | 3,38 €/kg | [EDEKA Weiß](https://wolt.com/de/deu/berlin/venue/edeka-wei/items/skyr-quark-71) | – |
| [Möhren](https://foodie.engert.me/alltag-preise.html#38211) | Möhren, 1 kg | 2,39 € | 2,39 €/kg | [EDEKA Weiß](https://wolt.com/de/deu/berlin/venue/edeka-wei/items/gemuse-27) | – |
| [Paprika, rot](https://foodie.engert.me/alltag-preise.html#37929) | GUT&GÜNSTIG rote Paprika, 500 g | 2,69 € | 5,38 €/kg | [EDEKA Weiß](https://wolt.com/de/deu/berlin/venue/edeka-wei/items/tomaten-gurke-paprika-29) | – |
| [Pfeffer, schwarz](https://foodie.engert.me/alltag-preise.html#38324) | Ostmann Pfeffer schwarz gemahlen, 100 g | 6,19 € | 61,90 €/kg | [EDEKA Weiß](https://wolt.com/de/deu/berlin/venue/edeka-wei/items/salz-pfeffer-255) | – |
| [Putenbrust ohne Haut, roh](https://foodie.engert.me/alltag-preise.html#39114) | GUT&GÜNSTIG Putenbrustfilet, 1 kg | 9,69 € | 9,69 €/kg | [EDEKA Am Treff](https://wolt.com/de/deu/halle-saale/venue/edeka-am-treff/items/fleisch-fisch-45) | – |
| [Rapsöl](https://foodie.engert.me/alltag-preise.html#38746) | Bio-Rapsöl, 500 ml | 1,89 € | 4,11 €/kg | [EDEKA Weiß](https://wolt.com/de/deu/berlin/venue/edeka-wei/items/saucen-ole-gewurze-247) | 500 ml ≈ 460 g |
| [Rinderhack, roh](https://foodie.engert.me/alltag-preise.html#41981) | GUT&GÜNSTIG Rinderhack, 500 g | 6,29 € | 12,58 €/kg | [EDEKA Dörflinger](https://wolt.com/de/deu/ulm/venue/edeka-doerflinger/items/rind-kalb-47) | – |
| [Rindersalami](https://foodie.engert.me/alltag-preise.html#43597) | Bio Lust Rindersalami, 80 g | 4,19 € | 52,38 €/kg | [EDEKA Weiß](https://wolt.com/de/deu/berlin/venue/edeka-wei/items/aufschnitt-53) | Bio-Aufschnitt als Preisbeispiel |
| [Rindersteak, Rücken, roh](https://foodie.engert.me/alltag-preise.html#39213) | Maredo Rumpsteak, 300 g | 13,90 € | 46,33 €/kg | [EDEKA Shariat](https://wolt.com/de/deu/dusseldorf/venue/edeka-shariat-1/items/rind-kalb-95) | Markensteak aus dem Rücken |
| [Roggenvollkornbrot](https://foodie.engert.me/alltag-preise.html#38110) | Harry Roggenvollkornbrot, 500 g | 2,59 € | 5,18 €/kg | [EDEKA Weiß](https://wolt.com/de/deu/berlin/venue/edeka-wei/items/geschnittenes-brot-toast-39) | – |
| [Schweinefilet, Medaillon, roh](https://foodie.engert.me/alltag-preise.html#38825) | Schweinefilet lang, Kilopreis | 20,99 € | 20,99 €/kg | [EDEKA Schatz Miraustraße](https://wolt.com/de/deu/berlin/venue/edeka-schatz-miraustrae/items/schwein-52) | – |
| [Seeberger Fava-Mix](https://foodie.engert.me/alltag-preise.html#4) | Seeberger Crunchy Fava-Snack, 125 g | 3,99 € | 31,92 €/kg | [EDEKA Essberg](https://wolt.com/de/deu/hanover/venue/edeka-essberg23/items/gewurzte-nusse-202) | – |
| [Senf, mittelscharf](https://foodie.engert.me/alltag-preise.html#38318) | Born Senf mittelscharf, 200 ml | 1,19 € | 5,95 €/kg | [EDEKA Weiß](https://wolt.com/de/deu/berlin/venue/edeka-wei/items/senf-grillsaucen-250) | 200 ml ≈ 200 g |
| [Skyr natur](https://foodie.engert.me/alltag-preise.html#38683) | GUT&GÜNSTIG Skyr natur, 500 g | 1,79 € | 3,58 €/kg | [EDEKA Weiß](https://wolt.com/de/deu/berlin/venue/edeka-wei/items/joghurt-desserts-68) | – |
| [Sojadrink, angereichert](https://foodie.engert.me/alltag-preise.html#38969) | Alpro Soja ohne Zucker, 1 l | 2,99 € | 2,99 €/kg | [EDEKA Weiß](https://wolt.com/de/deu/berlin/venue/edeka-wei/items/milch-sahnealternativen-67) | Preismodell für angereicherte Sorte · 1 l ≈ 1 kg |
| [Sojajoghurt, ungesüßt](https://foodie.engert.me/alltag-preise.html#38240) | Alpro Soja ohne Zucker, 400 g | 2,89 € | 7,23 €/kg | [EDEKA Weiß](https://wolt.com/de/deu/berlin/venue/edeka-wei/items/joghurt-dessertalternativen-74) | – |
| [Spinat](https://foodie.engert.me/alltag-preise.html#38433) | Blattspinat, 500 g | 2,99 € | 5,98 €/kg | [EDEKA Weiß](https://wolt.com/de/deu/berlin/venue/edeka-wei/items/salat-grunes-34) | – |
| [Tofu natur](https://foodie.engert.me/alltag-preise.html#37935) | Bio-Tofu natur, 2 × 200 g | 2,99 € | 7,48 €/kg | [EDEKA Weiß](https://wolt.com/de/deu/berlin/venue/edeka-wei/items/tofu-fleischalternativen-100) | – |
| [Tomaten](https://foodie.engert.me/alltag-preise.html#38205) | Tomaten, 500 g | 2,19 € | 4,38 €/kg | [EDEKA Weiß](https://wolt.com/de/deu/berlin/venue/edeka-wei/items/tomaten-gurke-paprika-29) | – |
| [Violife Würzig, Kokosölbasis](https://foodie.engert.me/alltag-preise.html#15) | Violife Cheddargeschmack, 140 g | 2,49 € | 17,79 €/kg | [EDEKA Turgut](https://wolt.com/de/deu/munich/venue/edeka-turgut/items/wurst-kasealternativen-60) | Ähnliche Sorte als Preisbeispiel |
| [Vollkornnudeln, trocken](https://foodie.engert.me/alltag-preise.html#37922) | Bio-Vollkornpenne, 500 g | 1,19 € | 2,38 €/kg | [EDEKA Weiß](https://wolt.com/de/deu/berlin/venue/edeka-wei/items/vorratsschrank-225) | Auch für Vollkornspaghetti angesetzt |
| [Vollmilch, 3,5 %](https://foodie.engert.me/alltag-preise.html#38263) | GUT&GÜNSTIG frische Vollmilch, 1 l | 1,29 € | 1,29 €/kg | [EDEKA Weiß](https://wolt.com/de/deu/berlin/venue/edeka-wei/items/milch-64) | 1 l ≈ 1 kg |
| [Vollmilch, laktosefrei](https://foodie.engert.me/alltag-preise.html#38596) | Herzstücke laktosefreie H-Vollmilch, 1 l | 1,69 € | 1,69 €/kg | [EDEKA Weiß](https://wolt.com/de/deu/berlin/venue/edeka-wei/items/milch-64) | 1 l ≈ 1 kg |
| [Weizenbrötchen](https://foodie.engert.me/alltag-preise.html#38113) | GUT&GÜNSTIG Kaiserbrötchen, 4 Stück à 55 g | 1,09 € | 4,95 €/kg | [EDEKA Weiß](https://wolt.com/de/deu/berlin/venue/edeka-wei/items/backwaren-37) | – |
| [Zwiebel](https://foodie.engert.me/alltag-preise.html#38201) | Zwiebeln, 2 kg | 2,39 € | 1,20 €/kg | [EDEKA Weiß](https://wolt.com/de/deu/berlin/venue/edeka-wei/items/zwiebeln-lauch-knoblauch-32) | – |

### EDEKA-Prospekt

| Lebensmittel | Preisbeispiel | Betrag | Grundpreis | Quelle | Annahme |
|---|---|---:|---:|---|---|
| [Hähnchenoberkeule mit Haut, roh](https://foodie.engert.me/alltag-preise.html#39116) | Pollo Fino mit Haut ohne Knochen, 100 g | 0,79 € | 7,90 €/kg | [EDEKA Sonnenburg](https://www.edekasonnenburg.de/wp-content/uploads/2026/11/EDEKA-Sonnenburg-Prospekt-KW46-2026.pdf#page=5) | Angebot EDEKA Sonnenburg, KW 46/2026 |

### Weitere Shops

| Lebensmittel | Preisbeispiel | Betrag | Grundpreis | Quelle | Annahme |
|---|---|---:|---:|---|---|
| [Ackerbohnen, trocken](https://foodie.engert.me/alltag-preise.html#38570) | Garrido Dicke Bohnen mit Schale, 800 g | 5,99 € | 7,49 €/kg | [topkar.de](https://www.topkar.de/collections/alle-produkte/products/garrido-dicke-bohnen-getrocknet-mit-schale-19366) | – |
| [Bohnenaufstrich · Nabio Bayerische Art](https://foodie.engert.me/alltag-preise.html#12) | Nabio Bayerische Art, 135 g | 2,69 € | 19,93 €/kg | [taleoo.de](https://taleoo.de/nabio/) | Regulärer Vergleichspreis |
| [Erbsenmehl](https://foodie.engert.me/alltag-preise.html#38960) | Gelbes Erbsenmehl, 1 kg | 6,50 € | 6,50 €/kg | [wagnermuehle.shop](https://www.wagnermuehle.shop/p/erbsenmehl-gelb-1-kg) | – |
| [Erbsenproteinisolat · nu3](https://foodie.engert.me/alltag-preise.html#16) | nu3 Bio-Erbsenprotein, 170 g | 6,99 € | 41,12 €/kg | [shop-apotheke.com](https://www.shop-apotheke.com/fitness/8101157/nu3-premium-vegan-protein-erbse.htm) | UVP statt Aktionspreis |
| [KoRo Favabohnen Jalapeño](https://foodie.engert.me/alltag-preise.html#5) | KoRo Favabohnen Jalapeño, 500 g | 9,50 € | 19,00 €/kg | [korodrogerie.de](https://www.korodrogerie.de/geroestete-favabohnen-jalapeno-500-g) | – |
| [KoRo Kichererbsen, geröstet](https://foodie.engert.me/alltag-preise.html#10) | KoRo geröstete Kichererbsen, 1 kg | 12,00 € | 12,00 €/kg | [korodrogerie.de](https://www.korodrogerie.de/kichererbsen-geroestet-und-gesalzen-1-kg) | – |
| [KoRo schwarze Sojabohnen, geröstet](https://foodie.engert.me/alltag-preise.html#11) | KoRo schwarze Sojabohnen, 750 g | 14,00 € | 18,67 €/kg | [korodrogerie.de](https://www.korodrogerie.de/geroestete-und-gesalzene-schwarze-sojabohnen-750-g) | – |
| [Linsenpasta · dmBio, trocken](https://foodie.engert.me/alltag-preise.html#8) | dmBio Linsenfusilli, 300 g | 1,85 € | 6,17 €/kg | [dm.de](https://www.dm.de/p/d/1517830/dmbio-nudeln-fusilli-aus-roten-linsen) | – |
| [Lupinenmehl](https://foodie.engert.me/alltag-preise.html#38959) | Lupinenmehl, 250 g | 3,99 € | 15,96 €/kg | [oekobox-online.de](https://oekobox-online.de/v3/shop/gemuesegaertner/s2/C5.0.243C/item.jsp?id=30572) | – |
| [Molkenprotein · Naduria, neutral](https://foodie.engert.me/alltag-preise.html#18) | Naduria Whey neutral, 300 g | 11,95 € | 39,83 €/kg | [dm.de](https://www.dm.de/p/d/1562887/naduria-whey-proteinpulver-geschmacksneutral-ungesuesst) | – |
| [Seidentofu](https://foodie.engert.me/alltag-preise.html#37936) | Seidentofu, 400 g | 3,19 € | 7,98 €/kg | [abokiste.de](https://www.abokiste.de/produkte/detail/1954/seidentofu) | – |
| [Seitan](https://foodie.engert.me/alltag-preise.html#40199) | Seitan natur, 200 g | 3,99 € | 19,95 €/kg | [regionalwert-frischekiste.de](https://www.regionalwert-frischekiste.de/p/seitan-natur-10570) | – |
| [Seitanaufschnitt · Wheaty Seitami](https://foodie.engert.me/alltag-preise.html#9) | Wheaty Seitami, 100 g | 2,99 € | 29,90 €/kg | [gut-wilhelmsdorf.de](https://www.gut-wilhelmsdorf.de/p/wheaty-veganer-aufschnitt-seitami-37144) | – |
| [Sojaproteinisolat · Bulk, aromatisiert](https://foodie.engert.me/alltag-preise.html#17) | Bulk Sojaprotein-Isolat | 24,99 € | 24,99 €/kg | [bulk.com](https://www.bulk.com/de/products/soja-protein-isolat-90-de/bpb-spi9-0000) | Regulärer Preis, 1-kg-Auswahl angenommen |
| [Taifun Räuchertofu Klassik](https://foodie.engert.me/alltag-preise.html#1) | Taifun Räuchertofu Klassik, 200 g | 3,09 € | 15,45 €/kg | [erdreich-bio.de](https://shop.erdreich-bio.de/produkte/detail/2338/raeuchertofu-klassik-200g) | – |
| [Taifun Tofu natur](https://foodie.engert.me/alltag-preise.html#7) | Taifun Tofu natur, 200 g | 1,99 € | 9,95 €/kg | [plantful.de](https://plantful.de/Taifun-Tofu-Natur-Bio-200-g) | – |
| [Tempeh](https://foodie.engert.me/alltag-preise.html#6) | Tempeh Soja Natur, 200 g | 3,99 € | 19,95 €/kg | [Biohof Scharf](https://www.biohof-scharf.de/p/tempeh-soja-natur-28600) | Preisbeispiel vom 13.12.2026 |

### SupermarktCheck

| Lebensmittel | Preisbeispiel | Betrag | Grundpreis | Quelle | Annahme |
|---|---|---:|---:|---|---|
| [BIO Curry mild, Gewürzmischung](https://foodie.engert.me/alltag-preise.html#22) | Rinatura Curry mild, 50 g | 2,29 € | 45,80 €/kg | [SupermarktCheck](https://www.supermarktcheck.de/product/28890-rinatura-bio-curry) | Ähnliche Mischung, gemeldeter Marktkauf-Preis |
| [Dinkelvollkornbrot · Mestemacher](https://foodie.engert.me/alltag-preise.html#19) | Mestemacher Dinkel & Grünkern, 500 g | 2,19 € | 4,38 €/kg | [SupermarktCheck](https://www.supermarktcheck.de/edeka-center/sortiment/dinkelbrot/) | Ähnliches Brot, gemeldeter EDEKA-Center-Preis |
| [Weiße Bohnen · d’aucy, Dose](https://foodie.engert.me/alltag-preise.html#21) | d’aucy Weiße Bohnen, Preis je Dose | 0,89 € | 3,56 €/kg | [SupermarktCheck](https://www.supermarktcheck.de/kaufland/sortiment/hersteller/daucy/) | Kaufland-Meldung, 250 g abgetropft angenommen |

### Aus dem Einkaufspreis abgeleitete Schätzungen

Bei Fleisch und Fisch ist die Zuordnung der Beispielportionen eine Küchenannahme für die Preisrechnung. Für die drei Hülsenfrüchte verwenden wir die Gewichtsfaktoren der [USDA, SR28, Tabelle 22](https://www.ars.usda.gov/ARSUserFiles/80400535/DATA/SR/sr28/sr28_doc.pdf#page=98). Für rote Linsen dient der allgemeine Linsenwert als Näherung. Der tatsächliche Garverlust bzw. die Wasseraufnahme hängen von Produkt und Zubereitung ab.

| Gegartes Lebensmittel | Preisbasis | Eingesetzt | Gegart | Grundpreis gegart |
|---|---|---:|---:|---:|
| [Rinderhack · Pfanne](https://foodie.engert.me/alltag-preise.html#45117) | [Rinderhack, roh](https://foodie.engert.me/alltag-preise.html#41981) | 125 g | 90 g | 17,47 €/kg |
| [Rinderhack · Grill](https://foodie.engert.me/alltag-preise.html#44480) | [Rinderhack, roh](https://foodie.engert.me/alltag-preise.html#41981) | 125 g | 95 g | 16,55 €/kg |
| [Hackfleisch, Rind & Schwein · Pfanne](https://foodie.engert.me/alltag-preise.html#46093) | [Hackfleisch, Rind & Schwein, roh](https://foodie.engert.me/alltag-preise.html#43896) | 125 g | 90 g | 14,42 €/kg |
| [Rindersteak, Rücken · Pfanne](https://foodie.engert.me/alltag-preise.html#41307) | [Rindersteak, Rücken, roh](https://foodie.engert.me/alltag-preise.html#39213) | 200 g | 150 g | 61,77 €/kg |
| [Rindersteak, Rücken · Grill](https://foodie.engert.me/alltag-preise.html#39798) | [Rindersteak, Rücken, roh](https://foodie.engert.me/alltag-preise.html#39213) | 200 g | 160 g | 57,91 €/kg |
| [Rindersteak, Rücken · Ofen](https://foodie.engert.me/alltag-preise.html#42627) | [Rindersteak, Rücken, roh](https://foodie.engert.me/alltag-preise.html#39213) | 200 g | 150 g | 61,77 €/kg |
| [Hähnchenbrustfilet · Pfanne](https://foodie.engert.me/alltag-preise.html#42636) | [Hähnchenbrustfilet, roh](https://foodie.engert.me/alltag-preise.html#38867) | 150 g | 115 g | 14,77 €/kg |
| [Hähnchenbrustfilet · Grill](https://foodie.engert.me/alltag-preise.html#41675) | [Hähnchenbrustfilet, roh](https://foodie.engert.me/alltag-preise.html#38867) | 150 g | 115 g | 14,77 €/kg |
| [Hähnchenbrustfilet · Ofen](https://foodie.engert.me/alltag-preise.html#41493) | [Hähnchenbrustfilet, roh](https://foodie.engert.me/alltag-preise.html#38867) | 150 g | 110 g | 15,44 €/kg |
| [Hähnchenbrustfilet · Gekocht](https://foodie.engert.me/alltag-preise.html#41255) | [Hähnchenbrustfilet, roh](https://foodie.engert.me/alltag-preise.html#38867) | 150 g | 135 g | 12,58 €/kg |
| [Hähnchenoberkeule mit Haut · Ofen](https://foodie.engert.me/alltag-preise.html#42020) | [Hähnchenoberkeule mit Haut, roh](https://foodie.engert.me/alltag-preise.html#39116) | 150 g | 105 g | 11,29 €/kg |
| [Putenbrust ohne Haut · Pfanne](https://foodie.engert.me/alltag-preise.html#42372) | [Putenbrust ohne Haut, roh](https://foodie.engert.me/alltag-preise.html#39114) | 150 g | 110 g | 13,21 €/kg |
| [Schweinefilet, Medaillon · Pfanne](https://foodie.engert.me/alltag-preise.html#39702) | [Schweinefilet, Medaillon, roh](https://foodie.engert.me/alltag-preise.html#38825) | 120 g | 95 g | 26,51 €/kg |
| [Schweinefilet, Medaillon · Grill](https://foodie.engert.me/alltag-preise.html#39343) | [Schweinefilet, Medaillon, roh](https://foodie.engert.me/alltag-preise.html#38825) | 120 g | 95 g | 26,51 €/kg |
| [Lachs · Ofen](https://foodie.engert.me/alltag-preise.html#41398) | [Lachs, roh](https://foodie.engert.me/alltag-preise.html#38440) | 125 g | 110 g | 29,50 €/kg |
| [Lachs · Gedünstet](https://foodie.engert.me/alltag-preise.html#42704) | [Lachs, roh](https://foodie.engert.me/alltag-preise.html#38440) | 125 g | 115 g | 28,22 €/kg |
| [Bratwurst, mittelgrob · Grill](https://foodie.engert.me/alltag-preise.html#46038) | [Bratwurst, mittelgrob](https://foodie.engert.me/alltag-preise.html#43119) | 100 g | 90 g | 12,48 €/kg |
| [Rote Linsen, gekocht](https://foodie.engert.me/alltag-preise.html#41008) | [Linsen, trocken](https://foodie.engert.me/alltag-preise.html#38575) | 100 g | 270 g | 1,10 €/kg |
| [Kichererbsen, gekocht](https://foodie.engert.me/alltag-preise.html#42409) | [Kichererbsen, trocken](https://foodie.engert.me/alltag-preise.html#38579) | 100 g | 210 g | 1,42 €/kg |
| [Kidneybohnen, gekocht](https://foodie.engert.me/alltag-preise.html#40096) | [Kidneybohnen, trocken](https://foodie.engert.me/alltag-preise.html#38571) | 100 g | 240 g | 2,08 €/kg |

## Gesundheit · Quellenabgleich vom 19. Dezember 2026

[Kapitel](https://foodie.engert.me/#kapitel/gesundheit) · [Grafiken](https://foodie.engert.me/#kapitel/grafiken/gesundheit) · [Rechner](https://foodie.engert.me/#kapitel/rechner/gesundheit)

Welche Aussagen tragen die jeweiligen Studien für Erwachsene mit Übergewicht, Typ-2-Diabetes oder bestehender koronarer Herzkrankheit? Welche Zahlen ergeben sich allein aus den gewählten Portionen? Gezielte Suche bei AWMF, DGE, EASD, Cochrane, PubMed und in den Originalpublikationen. Suchbegriffe umfassten „Energiedefizit“, „energy imbalance Hall“, „glycemic load“, „resistance exercise dietary weight loss“, „CORDIOPREV“ und „sodium reduction blood pressure“. Keine systematische Übersichtsarbeit. Bei neuen Empfehlungen, Korrekturen der Primärstudien, Änderungen der Produktwerte oder der Berechnungen erneut prüfen.

### Herz und Gefäße

- [CORDIOPREV, Lancet 2022](https://pubmed.ncbi.nlm.nih.gov/35525255/) · Randomisierte Studie mit 1.002 Personen mit KHK, ein spanisches Zentrum, 82,5 % Männer. Nach sieben Jahren erreichten 87/502 in der mediterranen und 111/500 in der fettarmen Gruppe den kombinierten Endpunkt aus Herzinfarkt, Revaskularisation, ischämischem Schlaganfall, peripherer arterieller Erkrankung oder kardiovaskulärem Tod. Die Grafik zeigt rohe Anteile. Die adjustierten Hazard Ratios reichen je nach Modell von 0,719 (95-%-KI 0,541 bis 0,957) bis 0,753 (0,568 bis 0,998). Beide Gruppen erhielten Beratung. Teilnehmende kannten die zugewiesene Ernährung. Öffentliche Förderung sowie Mittel aus Stiftungen mit Bezug zu Olivenöl. Geprüft anhand des Abstracts. Keine Hochrechnung auf Menschen ohne KHK oder auf einzelne Zutaten.
- [Cochrane CD004937](https://www.cochrane.org/evidence/CD004937_modest-salt-reduction-lowers-blood-pressure-all-ethnic-groups-all-levels-blood-pressure-without) · 34 randomisierte Studien, 3.230 Personen, mindestens vier Wochen. Der Unterschied der 24-Stunden-Natriumausscheidung entspricht rund 4,4 g Salz täglich. Der obere Blutdruckwert lag im Mittel um 4,18 mmHg niedriger (95-%-KI −5,18 bis −3,18, I² 75 %). Die Grafik rundet auf eine Nachkommastelle. Der [Abgleich mit Huang et al., BMJ 2020](https://www.bmj.com/content/368/bmj.m315) zeigt eine vergleichbare Richtung bei anderer Studienauswahl und Natriumdifferenz. Die Übersichten können dieselben Studien enthalten. Ein persönlicher Effekt pro Gramm Salz lässt sich daraus nicht berechnen. In den Untergruppen der Cochrane-Übersicht lag der systolische Wert bei Hypertonie im Mittel um 5,39 mmHg niedriger (95-%-KI 4,15 bis 6,62 niedriger), bei normalem Blutdruck um 2,42 mmHg (1,29 bis 3,56 niedriger). Verschiedene Populationen und unterschiedliche Mengenänderungen begrenzen den direkten Vergleich.

### Typ-2-Diabetes und Beratung

- [Europäische Empfehlungen der EASD](https://pubmed.ncbi.nlm.nih.gov/37069434/) und [diabinfo](https://www.diabinfo.de/leben/typ-2-diabetes/behandlung/ernaehrung.html) zur Lebensmittelauswahl. [Diabetes UK](https://www.diabetes.org.uk/living-with-diabetes/eating/carbohydrates-and-diabetes/glycaemic-index-and-diabetes) zur Bedeutung der Portion. Der [Portionsrechner](https://foodie.engert.me/abnehmen.html#portion) modelliert weder Blutzucker noch Medikamente. Für die Ernährungstherapie gilt der vereinbarte Behandlungsplan. [Informationen zur Unterzuckerung](https://www.diabinfo.de/leben/info-ecke/haeufige-fragen/im-notfall.html).
- [Chiavaroli et al., BMJ 2021](https://www.bmj.com/content/374/bmj.n1651) · Von insgesamt 29 randomisierten Vergleichen lieferten 22 Daten zum HbA1c (1.502 Teilnehmende, davon 1.319 in reinen Typ-2-Studien). Kost mit niedrigerem gegenüber höherem GI oder GL ging im Mittel mit −0,31 Prozentpunkten beim HbA1c einher (95-%-KI −0,42 bis −0,19, I² 75 %). Die mediane Studiendauer der Übersicht betrug zwölf Wochen. Untersucht wurden Ernährungsweisen, keine Einzelportionen oder Langzeitkomplikationen. Die Diabetes and Nutrition Study Group der EASD beauftragte die Übersicht. Einige Forschende berichten Verbindungen zur Lebensmittelindustrie. Die [EASD-Empfehlungen](https://doi.org/10.1007/s00125-023-05894-8) zitieren diese Übersicht und setzen voraus, dass die gesamte Ernährung ausgewogen bleibt.
- Bei [metabolischer Fettleber](https://easlcampus.eu/sites/default/files/2024-08/EASL_CPGs_management_of_MASLD.pdf#page=21) empfehlen EASL, EASD und EASO 2024 Erwachsenen, zuckergesüßte Getränke zu meiden und sich entsprechend ihren Möglichkeiten zu bewegen. Der Spaziergang nach dem Essen ist ein Alltagsbeispiel von Foodie. Die Leitlinie legt dafür keine Tageszeit fest.

### Kraft, Appetit und Gewicht

- Die [Übersicht zu Krafttraining, 2025](https://bmjopensem.bmj.com/content/11/3/e002363) vergleicht eine Gewichtsreduktion mit und ohne begleitendes Krafttraining. Die fettfreie Masse blieb mit Krafttraining im Mittel besser erhalten ([Abb. 5 im Volltext](https://pmc.ncbi.nlm.nih.gov/articles/PMC12406911/), 18 Studien, standardisierte Mittelwertdifferenz 0,40, 95-%-Konfidenzintervall 0,18 bis 0,61, I² 59 %, moderate Evidenzsicherheit). Der Wert ist in Standardabweichungen angegeben. Er lässt sich hieraus allein weder in Kilogramm noch in eine Veränderung der Muskelkraft übersetzen. Die Veränderung des Körpergewichts unterschied sich nicht klar.
- Die [Metaanalyse zur Eiweißzufuhr, 2026](https://pubmed.ncbi.nlm.nih.gov/43119536/) umfasst 33 Studien mit 2.135 Teilnehmenden. Mittlere Differenz der fettfreien Masse 0,26 kg (95-%-KI 0,04 bis 0,48, I² 61 %). Einzelne Autoren geben Beziehungen zur Lebensmittelindustrie an. Die Zahlen wurden am [Volltext der Publikation](https://www.sciencedirect.com/science/article/pii/S0002916526003515/pdf) geprüft. Die Ergebnisse begründen keine allgemeine Dosierung und lassen keine direkte Aussage über einen individuellen Muskelzuwachs zu.
- [Appetit nach Gewichtsabnahme](https://pubmed.ncbi.nlm.nih.gov/24070803/) · Physiologische Anpassungen können das Halten erschweren. Bei geringer Nahrungsaufnahme unter Medikamenten sind die [gemeinsamen Empfehlungen zu GLP-1](https://pmc.ncbi.nlm.nih.gov/articles/PMC12612741/), das [ESPEN-Merkblatt](https://www.espen.org/images/files/ESPEN-Fact-Sheets/ESPEN-Fact-Sheet-Nutritional-risk-OMM.pdf) und die [EMA-Produktinformation zu Semaglutid](https://www.ema.europa.eu/en/documents/product-information/wegovy-epar-product-information_en.pdf) herangezogen worden. Die Warnhinweise des eigenen Präparats sind maßgeblich.

## Abnehmen · Abgleich vom 19. Dezember 2026

[S3-Leitlinie Adipositas 2024](https://register.awmf.org/assets/guidelines/050-001l_S3_Praevention-Therapie-Adipositas_2024-10.pdf#page=132) · Einordnung der DEGAM auf S. 25, Behandlungsgründe auf S. 132, Basistherapie auf S. 138 und individuelles Energiedefizit auf S. 142.

[Interaktive Beispiele und medizinische Hinweise](https://foodie.engert.me/abnehmen.html) · [WHO zur Adipositas](https://www.who.int/health-topics/obesity) · [Klinische Einordnung](https://pubmed.ncbi.nlm.nih.gov/39824205/) · [Funktion des Fettgewebes](https://pubmed.ncbi.nlm.nih.gov/35192055/) · [WHO zur Kohlenhydratqualität](https://www.who.int/publications/i/item/9789240073593) · [DGE zu Ballaststoffen](https://www.dge.de/gesunde-ernaehrung/faq/ausgewaehlte-fragen-und-antworten-zu-ballaststoffen/)

| Zubereitung | GI, Glukose = 100 | BLS für die GL | Startportion | GI-Quelle |
|---|---:|---|---|---|
| Apfel, roh | 36 | 38147 | 150 g essbar | Atkinson |
| Kichererbsen, Dose | 37 | 45895 | 125 g abgetropft | Sydney |
| Vollmilch | 39 | 38263 | 250 g | Atkinson |
| Kidneybohnen, Dose | 40 | 45370 | 125 g abgetropft | Sydney |
| Vollkornspaghetti, gekocht | 48 | 37922 | 75 g Vollkornnudeln trocken | Atkinson |
| Haferbrei aus Flocken | 55 | 37914 | 60 g Flocken trocken | Atkinson |
| Weißer Reis, gekocht | 73 | 37919 | 75 g trocken | Atkinson |

[Atkinson et al. 2008, Tabelle 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC2584181/) und [Universität Sydney 2022](https://glycemicindex.com/2022/01/legumes/) liefern Gruppenmittelwerte. Die Werte für abgetropfte Konserven in Sydney beruhen auf je zwei Studien. Atkinson nennt für Kichererbsen 28 ± 9 und Kidneybohnen 24 ± 4 (Mittelwert ± Standardfehler). Das sind Vergleichswerte für die Gruppen allgemein, keine Unsicherheitsbereiche für die Dosenwerte. Die BLS-Zuordnung dient der Portionsrechnung. Der GI wurde nicht an den konkreten BLS-Proben bestimmt. Für die sieben Modell-Lebensmittel bleibt die GL-Skala beim Wechsel konstant (0 bis 100). Der Wert 100 ist nur das Ende der Skala. Bei der Ballaststoffgrafik entsprechen 100 % dem DGE-Tagesrichtwert von 30 g für Erwachsene. [Definitionen](https://glycemicindex.com/faqs/) · [Streuung und Datenqualität 2021](https://pubmed.ncbi.nlm.nih.gov/34258626/) · [Cochrane zu GI, GL und Gewichtsabnahme 2023](https://www.cochrane.org/evidence/CD005105_do-low-glycaemic-index-or-low-glycaemic-load-diets-help-people-overweight-or-obesity-lose-weight).

### Wochenbilanz · 20. Dezember 2026

Die [Wochenbilanz](https://foodie.engert.me/abnehmen.html#bilanz) vergleicht den Energiegehalt zweier Portionen. Die [DGE zur Energiedichte](https://www.dge.de/presse/meldungen/2026/genussvoll-kalorien-sparen-wie-die-energiedichte-hilft/), [DGE zu Getränken](https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/dge-empfehlungen/am-besten-wasser-trinken/), [NHS zu Snacks](https://www.nhs.uk/healthier-families/food-facts/healthier-food-swaps/) und [CDC zu Gemüse in Beilagen](https://www.cdc.gov/healthy-weight-growth/healthy-eating/fruits-vegetables.html) liefern die Ideen. Produkte und Beispielportionen hat Foodie zur Veranschaulichung ausgewählt.

| Produkt und Etikett | kcal je 100 g | Beispiel für einen Tausch |
| --- | ---: | --- |
| [kinder Schokolade](https://www.kinder.com/de/de/kinder-schokolade) | 566 | 25 g durch 150 g Apfel ersetzen, wahlweise nur die Hälfte tauschen |
| [HARIBO Goldbären](https://www.haribo.com/de-de/produkte/haribo/goldbaeren) | 343 | Statt 40 g Fruchtgummi 150 g Apfel |
| [LEIBNIZ Original Butterkeks](https://www.leibniz.com/de/original-butterkeks) | 435 | Statt 40 g Keksen 150 g ungesüßter Sojajoghurt und 100 g Apfel |
| [funny-frisch Chipsfrisch ungarisch](https://www.funny-frisch.de/produkte/chipsfrisch/chipsfrisch-ungarisch.html) | 533 | Statt 40 g Chips 110 g Möhren und 30 g Hummus |

Für alle übrigen Zutaten dieser Snack- und Beilagenbeispiele gelten die [BLS-Werte](LEBENSMITTEL.md). Reis und Nudeln werden trocken, Obst und Gemüse als essbarer Rohanteil gewogen. Je Gruppe wird die Energiedifferenz pro Portion mit den gewählten Tagen multipliziert. Erst die Anzeige wird gerundet. Andere Mahlzeiten und Änderungen der Sättigung sind nicht abgebildet. Aus der Bilanz lässt sich keine individuelle Gewichtsänderung ableiten. Bei Rezeptur- oder Etikettänderungen sind die Energieangaben erneut zu prüfen.

### Energie und Getränke · 16. Dezember 2026

[Hall 2008](https://pmc.ncbi.nlm.nih.gov/articles/PMC2376744/) unterscheidet die klassische Näherung von 32,2 MJ pro kg bei angenommenem Verlust von Fettgewebe und 39,5 MJ pro kg reiner Fettmasse. Bei 4,184 kJ pro kcal ergibt das gerundet 7.700 und 9.440 kcal pro kg. [Hall et al. 2011](https://pubmed.ncbi.nlm.nih.gov/21872751/) erklären, weshalb sich die Gewichtsabnahme langfristig nicht linear aus einer Änderung der Energieaufnahme ableiten lässt. Die Faustregel für Erwachsene mit Übergewicht bei anfangs stabilem Gewicht setzt je 100 kJ dauerhaft veränderter Tageszufuhr langfristig rund 1 kg Änderung an. Nach einem Jahr etwa 50 %, nach drei Jahren etwa 95 % davon. Die Grafik stellt beide Änderungen gegenüber dem Ausgangsgewicht auf derselben Skala von 0 bis 20 kg dar. Bei der größten Eingabe von 500 kcal pro Tag beträgt der Modellwert nach drei Jahren 19,874 kg. Keine Zielvorgabe oder individuelle Vorhersage.

| Getränk und Etikettbeispiel | kcal je 100 ml | Startmenge |
|---|---:|---:|
| [Coca-Cola Original Taste](https://www.coca-cola.com/de/de/brands/brand-coca-cola) | 42 | 330 ml |
| [Vollmilch 3,5 % · Schwarzwaldmilch](https://www.schwarzwaldmilch.de/produkt/heimat-linie/haltbare-heimat-milch-35-1l-packung/) | 66 | 200 ml |
| [Coca-Cola Zero Sugar](https://www.coca-cola.com/de/de/brands/coca-cola-zero-sugar) | 0,2 | 330 ml |
| [Club-Mate Zero](https://www.club-mate.de/produkte/) | 1 | 500 ml |
| [Club-Mate Original](https://www.club-mate.de/produkte/) | 20 | 500 ml |
| [Orangensaft · Valensina](https://www.valensina.de/produkt?id=11) | 43 | 200 ml |
| [Apfelsaft · Rauch Happy Day](https://www.rauch.cc/de/brands/happy-day/happy-day-100-apfel-68235) | 46 | 200 ml |
| [Bier · Bitburger Premium Pils](https://www.bitburger-international.com/en/our-brands/bitburger/our-products/bitburger-premium-pils) | 40 | 500 ml |

Für Vollmilch dient die 1-Liter-Packung mit 275 kJ und 66 kcal pro 100 ml als Beleg. Die vorherige Produktseite nannte 298 kJ und 66 kcal, zwei rechnerisch unvereinbare Angaben. Die Mengen sind Rechenbeispiele. Abweichende Etikettwerte und Trinkmengen kann man eingeben. Beim Cappuccino wird nur der entfallende Milchanteil mit 100 ml Vollmilch pro Tasse angesetzt. Die Milch im Getränkerechner verwendet die Herstellerangabe pro 100 ml. Der Lebensmittelatlas und die GI-Portionsrechnung beziehen sich auf BLS-Werte pro 100 g.

### Tagesvergleich

Stand 13. Dezember 2026 · [Rechenweg](METHODIK.md#gleiche-kalorien-mehr-auf-dem-teller) · DGE zu [Ruheenergie und Aktivitätsfaktor](https://www.dge.de/gesunde-ernaehrung/faq/energiezufuhr/), [Energiedichte](https://www.dge.de/wissenschaft/fachinformationen/niedrige-energiedichte-bei-lebensmitteln/) und [langsamem Essen](https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/mahlzeiten-geniessen/).

Für die Speisen gelten die [Lebensmitteldaten](LEBENSMITTEL.md) und folgende Ergänzungen aus dem Bundeslebensmittelschlüssel in kcal je 100 g. Die Getränke stehen in der Tabelle darüber.

- [Weißbrot](https://blsdb.de/food?foodId=38111) 272, [Butter](https://blsdb.de/food?foodId=38752) 747, [Nudeln ohne Ei, gekocht](https://blsdb.de/food?foodId=40866) 146, [grünes Pesto](https://blsdb.de/food?foodId=42977) 542
- [Vollmilchschokolade](https://blsdb.de/food?foodId=38789) 555, [Banane](https://blsdb.de/food?foodId=38158) 79, [Pellkartoffeln](https://blsdb.de/food?foodId=42682) 71

**Volumen der Speisen.** Diese Küchenwerte enthalten je nach Zutat auch Luft zwischen Stücken. Schnitt, Brotsorte und Zubereitung beeinflussen den Platzbedarf. Beim Vermischen füllen kleinere Zutaten teils die Zwischenräume.

- [FAO/INFOODS Density Database](https://www.fao.org/4/ap815e/ap815e.pdf), in g/ml für vergleichbare Lebensmittel und Zubereitungen. Weißbrot 0,42, Butter 0,911, kurze gekochte Nudeln 0,55, Haferflocken 0,34 (Mitte von 0,30 bis 0,38), Mandeln 0,46, gekochte Kartoffeln 0,59, gekochte Kidneybohnen 0,79, gewürfelte Paprika 0,51, Rapsöl 0,92 und geschnittene Möhren 0,54.
- [USDA SR27, Obst](https://www.ars.usda.gov/ARSUserFiles/80400525/Data/SR27/reports/sr27fg09.pdf) liefert 109 g Apfelscheiben (09003) und 150 g Bananenscheiben (09040) je Cup. Hier entspricht ein Cup näherungsweise 240 ml.
- Für Roggenvollkornbrot nehmen wir 170 ml je 100 g als Beispiel innerhalb des [Bereichs untersuchter Roggenbrote](https://pmc.ncbi.nlm.nih.gov/articles/PMC6722811/) an. Für Vollmilchschokolade verwenden wir näherungsweise 1,30 g/ml in Anlehnung an [feste Schokoladenkuvertüre](https://iifiir.org/fr/fridoc/determination-experimentale-de-la-chaleur-massique-et-de-la-masse-113130).
- Für Gouda, Rindersalami, Pesto, Skyr und Magerquark setzen wir vereinfachend je 1 g/ml an. Diese fünf Werte sind eigene Schätzungen.


## Ergänzungen vom 13. Dezember 2026

Medizinische und umweltbezogene Belege sind mit den jeweiligen Themen im [Quellenregister der Seiten](erweiterung.js) verbunden. Modelle und Abgrenzungen stehen in der [Methodik](METHODIK.md). Die Koch- und Einkaufsbeispiele sind redaktionelle Vorschläge. Es handelt sich nicht um Verfügbarkeits- oder Preiszusagen. Das Bürobild ist eine KI-Illustration ohne Mengenbezug.

- [DGE · Empfehlungen für Erwachsene](https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/dge-empfehlungen/)
- [MRI · BLS 4.0, Lebensmittelwerte (2025, CC BY 4.0)](https://blsdb.de/download)
- [DGE · Pflanzliche Milchalternativen](https://www.dge.de/gesunde-ernaehrung/faq/pflanzliche-milchalternativen/)
- [DGE · Vegane Ernährung und Nährstoffe](https://www.dge.de/gesunde-ernaehrung/faq/faqs-vegane-ernaehrung/)
- [BfR · Lebensmittel kühlen](https://www.bfr.bund.de/fragen-und-antworten/thema/korrektes-kuehlen-von-lebensmitteln-im-privathaushalt/)
- [DGE · Protein, Fragen 5–7](https://www.dge.de/gesunde-ernaehrung/faq/ausgewaehlte-fragen-und-antworten-zu-protein-und-unentbehrlichen-aminosaeuren/)
- [DGE · Protein im Sport](https://www.dge.de/presse/meldungen/2020/positionspapier-zur-proteinzufuhr-im-sport/)
- [US-Ernährungsempfehlungen 2025–2030, S. 3](https://www.realfood.gov/documents/DGA.pdf#page=3)
- [US-Fachgesellschaften · GLP-1 und Ernährung (2025)](https://pmc.ncbi.nlm.nih.gov/articles/PMC12125019/)
- [ESPEN · Adipositasmedikation, Tabelle und Fußnote (2026)](https://www.espen.org/images/files/ESPEN-Fact-Sheets/ESPEN-Fact-Sheet-Nutritional-risk-OMM.pdf)
- [Metaanalyse · Protein bei Energiereduktion (2026)](https://pubmed.ncbi.nlm.nih.gov/43119536/)
- [Metaanalyse · Krafttraining und Abnehmen (2025)](https://pubmed.ncbi.nlm.nih.gov/40909191/)
- [KDIGO · Nierenkrankheit, Kap. 3.3 (2024)](https://kdigo.org/wp-content/uploads/2024/03/KDIGO-2024-CKD-Guideline.pdf#page=93) · Empfehlung 3.3.1.1 und Praxishinweise. Bei chronischer Nierenkrankheit müssen Stadium, Behandlung und Ernährungszustand berücksichtigt werden. Der Bedarfsrechner gibt dafür kein Therapieziel vor. Geprüft am 23.12.2026.
- [AWMF · S3-Leitlinie Adipositas](https://register.awmf.org/de/leitlinien/detail/050-001)
- [Hall et al. · Gewichtsdynamik, Lancet (2011)](https://pubmed.ncbi.nlm.nih.gov/21872751/)
- [NIH · Body Weight Planner](https://www.niddk.nih.gov/health-information/weight-management/body-weight-planner/)
- [Cochrane · Salz und Blutdruck, 34 Studien](https://www.cochrane.org/evidence/CD004937_modest-salt-reduction-lowers-blood-pressure-all-ethnic-groups-all-levels-blood-pressure-without)
- [Metaanalyse · Soja und Hormone bei Männern](https://pubmed.ncbi.nlm.nih.gov/33383165/)
- [Liu et al. · Essenszeitfenster (2022)](https://pubmed.ncbi.nlm.nih.gov/35443107/)
- [Hall et al. · Verarbeitungsgrad (2019)](https://pubmed.ncbi.nlm.nih.gov/31105044/)
- [WHO · Süßungsmittel (2023)](https://www.who.int/news/item/15-05-2023-who-advises-not-to-use-non-sugar-sweeteners-for-weight-control-in-newly-released-guideline)
- [DGE · Zöliakie](https://www.dge.de/presse/meldungen/2024/essen-und-trinken-bei-zoeliakie/)
- [DGE · Schwangerschaft und Stillzeit](https://www.dge.de/gesunde-ernaehrung/gezielte-ernaehrung/ernaehrung-in-schwangerschaft-und-stillzeit/)
- [Gesund ins Leben · Hunger und Sättigung](https://www.gesund-ins-leben.de/fuer-fachkreise/ernaehrung-und-bewegung-fuer-kleinkinder/handlungsempfehlungen/essen-lernen/beachtung-von-hunger-und-saettigung/)
- [diabinfo · Essen bei Diabetes](https://www.diabinfo.de/leben/diabetes-im-alltag/ernaehrungsformen.html)
- [EASL · Fettleber, S. 20](https://easl.eu/wp-content/uploads/2022/04/nafld-nash-patientguideline_web.pdf#page=20)
- [WHO · One Health (2026)](https://www.who.int/news-room/fact-sheets/detail/one-health)
- [ifeu · Umweltbilanz, Deutschland (2020)](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf)
- [ADEME · AGRIBALYSE, Frankreich](https://agribalyse.ademe.fr/)

## Nährwerte in Rezept und Tagesplanung · geprüft am 23. Dezember 2026

Für Erwachsene nennt die [DGE bei Speisesalz](https://www.dge.de/gesunde-ernaehrung/faq/speisesalz/) bis zu 6 g pro Tag als Orientierung. Bei [gesättigten Fettsäuren](https://www.dge.de/gesunde-ernaehrung/faq/fettleitline/) bildet Foodie die obere Marke bei 10 % der Tagesenergie ab. Die [WHO](https://www.who.int/news-room/fact-sheets/detail/healthy-diet) empfiehlt, freie Zucker auf weniger als 10 % der Tagesenergie zu begrenzen. Aus dem Gesamtzucker eines Rezepts lässt sich diese Menge nicht ableiten. Die [EU-Referenz für Gesamtzucker, Anhang XIII B](https://eur-lex.europa.eu/legal-content/DE/TXT/PDF/?from=EN&uri=CELEX%3A32011R1169#page=44) dient dem Etikettenvergleich. Bei geänderten Leitlinien oder neuen Angaben zu freien Zuckern erneut prüfen.

Die [DGE zu Ballaststoffen](https://www.dge.de/gesunde-ernaehrung/faq/ausgewaehlte-fragen-und-antworten-zu-ballaststoffen/) nennt mindestens 30 g am Tag für Erwachsene. Die [deutsche Konsensusempfehlung zu freien Zuckern von DAG, DDG und DGE](https://www.dge.de/fileadmin/dok/gesunde-ernaehrung/ernaehrungsempfehlung/10-regeln/Konsensuspapier_Zucker_DAG_DDG_DGE_2018.pdf#page=5) beschreibt auf Seite 5 die Abgrenzung und die Obergrenze von unter 10 % der Energiezufuhr. Umrechnung gemäß [LMIV, Anhang XIV](https://eur-lex.europa.eu/eli/reg/2011/1169/oj/deu) mit 4 kcal je Gramm.

- [BLS 4.0, Ahornsirup S151100](https://blsdb.de/food?foodId=39062) liefert 59,9 g Zucker je 100 g. Hier ist der ganze Zucker frei.
- Beispielhafte Zutatenlisten ohne Zuckerzusatz sind [Kikkoman Sojasauce](https://www.kikkoman.de/produkte/detail/kikkoman-natuerlich-gebraute-sojasauce), [dmBio Miso](https://www.dm.de/p/d/3103276/dmbio-miso-paste), [Alpro Soja ohne Zucker](https://www.alpro.com/de-de/products/drinks/soya-unsweetened-1l), [Bio Primo Ramen](https://www.mueller.de/p/bio-primo-bio-ramen-nudeln-IPN2872187/), [Räuchertofu](https://www.taifun-tofu.de/de/produkte/raeuchertofu-klassik) und [Mestemacher Bio Dinkelbrot](https://www.mestemacher-gmbh.com/product/bio-dinkel-brot/).
- Bei [salzreduzierter Sojasauce](https://www.kikkoman.de/produkte/detail/kikkoman-natuerlich-gebraute-salzreduzierte-sojasauce), [Sojadrink Original](https://www.alpro.com/de-de/products/drinks/soya-original-1l), [Preiselbeeren und Hoisin-Sauce](src/kueche/zusatz.json) ist die genaue zugesetzte Menge unklar. Die Angabe „davon Zucker“ begrenzt den möglichen Beitrag nach oben. Weitere Quellen stehen bei den [Etiketten](src/etikett/paare.json) und [Lebensmitteln](LEBENSMITTEL.md). Bei Änderungen der Rezeptur ist die Zuordnung erneut zu prüfen.

## Eiweiß im Alltag · ergänzend geprüft am 23. Dezember 2026

Die [DGE-Tabelle mit Fußnoten](https://www.dge.de/wissenschaft/referenzwerte/protein/) nennt für gesunde, normalgewichtige Erwachsene von 19 bis 64 Jahren 0,8 g/kg täglich und ab 65 Jahren einen Schätzwert von 1,0 g/kg. Die wählbare Alternative mit 1,2 g/kg zeigt die [persönliche Einordnung des Autors](https://naehrstoffatlas.engert.me/#vergleich-protein) am unteren Rand der US-Planungsspanne von 1,2 bis 1,6 g/kg. Die nordamerikanische RDA für Erwachsene liegt weiterhin bei 0,8 g/kg. Laut [Einordnung der DGE](https://www.dge.de/presse/meldungen/2026/neue-ernaehrungsempfehlungen-der-usa-einordnung-der-dge/) ist ein allgemeiner zusätzlicher Gesundheitsnutzen einer dauerhaft höheren Zufuhr nicht belegt. Bei einer Änderung der Referenzwerte oder Ernährungsleitlinien erneut prüfen.

Die [US-Ernährungsleitlinien 2025–2030](https://www.realfood.gov/documents/DGA.pdf#page=3) nennen ein Planungsziel. Der [deutsche Referenzwert](https://www.dge.de/gesunde-ernaehrung/faq/ausgewaehlte-fragen-und-antworten-zu-protein-und-unentbehrlichen-aminosaeuren/) enthält bereits einen Zuschlag zum durchschnittlichen Bedarf.

- [EFSA · Mittlerer Bedarf und Referenzwert](https://www.efsa.europa.eu/sites/default/files/2017_09_DRVs_summary_report.pdf#page=19)
- [USA und Kanada · Referenzwerte (EAR und RDA)](https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/dietary-reference-intakes/tables/reference-values-macronutrients.html)
- [USA · Wissenschaftlicher Hintergrund zur Leitlinie](https://www.realfood.gov/documents/Scientific%20Report%20Appendices_FINAL_1.28.26.pdf#page=349)
- [Nordische Empfehlungen · Protein, Tabelle 11 (2023)](https://pub.norden.org/nord2023-003/recommendations.html)
- [AHRQ · Systematische Übersicht zum Bedarf (November 2024)](https://www.ncbi.nlm.nih.gov/books/NBK614621/)
- [Metaanalyse · Zwei Messmethoden im Vergleich (2025)](https://pubmed.ncbi.nlm.nih.gov/40914512/)
- [Stoffwechselstudie · Junge Erwachsene (2026)](https://pubmed.ncbi.nlm.nih.gov/42727777/)
- [Metaanalyse · Fettfreie Masse mit und ohne Training oder Diät](https://pubmed.ncbi.nlm.nih.gov/31794597/)
- [Metaanalyse · Protein und Krafttraining](https://pubmed.ncbi.nlm.nih.gov/28698222/)
- [Metaanalyse · Kurzfristige und längerfristige Sättigung](https://pubmed.ncbi.nlm.nih.gov/32768415/)
- [DGE · Einordnung der US-Empfehlungen (2026)](https://www.dge.de/presse/meldungen/2026/neue-ernaehrungsempfehlungen-der-usa-einordnung-der-dge/)
- [USA · Bewertung der Studienlage, Kapitel Protein](https://www.realfood.gov/documents/Scientific%20Report_508.pdf#page=57)
- [DGE · Übersichtsarbeit zu Herz-Kreislauf-Erkrankungen (2025)](https://pubmed.ncbi.nlm.nih.gov/40802072/)

## Weihnachtliche Zucchinicremesuppe · 24. Dezember 2026

Die private Vorlage „Weihnachtliche Zucchinicremesuppe für zwei“ ist die Rezeptquelle. Die Nährwertschätzung rechnet mit dem halben Ansatz einschließlich Reserve je Portion. Optionales Petersilienöl, zusätzlich angegossener Fond und Gewürze nach Geschmack sind nicht enthalten.

- [Zutaten und Preisbeispiele](src/kueche/suppen-zutaten.json) nach [BLS 4.0, Max Rubner-Institut 2025, CC BY 4.0](https://doi.org/10.25826/Data20251217-134202-0). Salz in Gramm aus Natrium in Milligramm mal 0,0025. Für Baguette dient Weizenweißbrot als Näherung. Butter liegt bei den Ballaststoffen unter der Nachweisgrenze. Der [Gemüsefond von Fuchs](https://fuchsgruppe.shop/fuchs/bio-gemuese-fond-0.4-liter-glas/) enthält laut Hersteller 0,98 g Salz je 100 ml und hat keine Ballaststoffangabe.
- Für freie Zucker zählt der Saft vollständig. Bei unverarbeiteten Zutaten, ungesüßter Sahne, Öl und Butter wird kein Zusatz angenommen. Beim Brot und dem verarbeiteten Fond bleibt der mögliche freie Anteil offen.
- [ifeu 2020](https://www.ifeu.de/fileadmin/uploads/Reinhardt-Gaertner-Wagner-2020-Oekologische-Fu%C3%9Fabdruecke-von-Lebensmitteln-und-Gerichten-in-Deutschland-ifeu-2020.pdf), Tabellen 1, 2 und 4. Zucchini, Kartoffeln und Butter direkt, Schalotten über Zwiebeln, Baguette über Mischbrot, Olivenöl über Einweg-Glas und Sahne mit angenähertem Litergewicht. Fehlende Beiträge bleiben offen.
