# Wie Foodie rechnet

[Website](https://foodie.engert.me/) · [Anleitung](README.md) · [Belegregister](LEBENSMITTEL.md) · [Quellen](QUELLEN.md) · [Datentabelle](daten.csv)

Dokumentationsstand 31. Dezember 2026 · Deutschland, ifeu 2019 · Portionsvergleich separat mit Frankreich, AGRIBALYSE 4.0

## Vier verschiedene Fragen

| Bezugsgröße | Sinnvoll für | Typische Fehlinterpretation |
|---|---|---|
| 100 g Lebensmittel | Ähnliche Produkte im selben Zustand vergleichen | Wasseraufnahme beim Kochen als Proteinverlust deuten |
| 100 kcal | Prüfen, wie viel Protein in ein Energiebudget passt | Eine große Gemüseportion als gleichwertigen Ersatz für ein proteinreiches Hauptgericht behandeln |
| Gleiche Proteinmenge | Proteinquellen bei gleicher rechnerischer Zielmenge untersuchen | Annehmen, die berechneten Mengen wären verzehrübliche Portionen oder enthielten gleich gut verfügbares Protein |
| Gegessene Portion oder ganze Mahlzeit | Konkrete Entscheidungen beim Einkauf treffen | Die Summe der Zutaten für eine vollständige Bilanz einschließlich Küche und Resten halten |

Der Atlas verknüpft drei Arten von Angaben. **Quellwerte** sind publizierte Nährwerte oder Umweltfaktoren. **Annahmen** sind die Auswahl einer vergleichbaren Kategorie, die Beispielportion und die Rezeptur. **Rechenergebnisse** entstehen erst durch Multiplikation, Division oder Summierung. Die Quellen haben die jeweiligen Kombinationen und Mahlzeiten nicht getestet.

<a name="beispiel-brot"></a>

## Eine Mahlzeit nachrechnen

In der Ansicht [Mahlzeit](https://foodie.engert.me/vergleichen-mahlzeit.html) unterscheiden sich die Beispiele „Käsebrot“ und „Tofubrot“ ausschließlich im Belag. Die Portionsgewichte sind bewusst verschieden. Die Frage lautet, was eine Änderung am tatsächlich belegten Brot bewirkt.

| Zutat | Menge | Protein je 100 g | kcal je 100 g | Salz je 100 g | kg CO₂e je kg | Zuordnung im ifeu-Bericht |
|---|---:|---:|---:|---:|---:|---|
| [Dinkelvollkornbrot](https://www.mestemacher-gmbh.com/product/bio-dinkel-brot/) | 112 g | 7,8 g | 191 | 0,83 g | 0,6 | [Tab. 4, Nr. 1](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=15) · Mischbrot als Ersatz |
| [Tomate roh](https://blsdb.de/food?foodId=38205) | 100 g | 0,95 g | 22 | 0,01 g | 0,8 | [Tab. 1, Nr. 71](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=10) · Durchschnitt |
| [Cheddar, BLS M303700](https://blsdb.de/food?foodId=38618) | 30 g | 22,984 g | 387 | 1,45025 g | 6,0 | [Tab. 2, Nr. 13](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=11) · Hartkäse wie Emmentaler als Ersatz |
| [Räuchertofu Klassik](https://www.taifun-tofu.de/de/produkte/raeuchertofu-klassik) | 50 g | 19 g | 163 | 1,7 g | 1,0 | [Tab. 3, Nr. 25](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=14) · Tofu als Ersatz |

**Gemeinsame Basis aus Brot und Tomate**

- Protein · 1,12 × 7,8 + 0,95 = 9,686 g
- Energie · 1,12 × 191 + 22 = 235,92 kcal
- Salz · 1,12 × 0,83 + 0,01 = 0,9396 g
- Klima · 112 × 0,6 + 100 × 0,8 = 147,2 g CO₂e

**Mit dem jeweiligen Belag**

| Kennzahl | Käsebrot | Tofubrot |
|---|---:|---:|
| Protein | 9,686 + 0,30 × 22,984 ≈ 16,58 g | 9,686 + 0,50 × 19 ≈ 19,19 g |
| Energie | 235,92 + 0,30 × 387 = 352,02 kcal | 235,92 + 0,50 × 163 = 317,42 kcal |
| Salz | 0,9396 + 0,30 × 1,45025 ≈ 1,375 g | 0,9396 + 0,50 × 1,7 ≈ 1,790 g |
| CO₂e | 147,2 + 30 × 6,0 = 327,2 g | 147,2 + 50 × 1,0 = 197,2 g |

**Welche Annahme beeinflusst den Schluss?** Der absolute Unterschied von 130 g CO₂e hängt nur von den beiden Belägen ab. Das identische Brot und die Tomate kürzen sich heraus. Der relative Unterschied von 130 / 327,2 ≈ 39,7 % hängt auch von der Basis ab.

Mit dem angenommenen Käsefaktor von 6,0 wäre der Klimavorteil bei einem Räuchertofufaktor von 3,6 kg CO₂e/kg rechnerisch aufgebraucht, weil 30 × 6,0 = 50 × 3,6. Das ist eine **rechnerische Schwelle**. Für diesen Räuchertofu liegt hier keine individuelle Ökobilanz vor. Der Vergleich sagt auch nichts darüber aus, ob der Verbraucher die eingesparte Energie durch weitere Lebensmittel ausgleicht.

## Formeln mit Einheiten

| Zeichen | Bedeutung |
|---|---|
| P, E | Gramm Protein und kcal je 100 g Lebensmittel |
| C | kg CO₂e je kg Lebensmittel. Der Zahlenwert entspricht g CO₂e je g Lebensmittel. |
| M, T | Gramm Lebensmittel in der Portion und Gramm gewünschtes Protein |
| N | Menge eines Nährstoffs je 100 g, in der jeweils angegebenen Einheit |
| G | Grundpreis in Euro je kg |
| Z, K | Eingegebenes Tagesziel in Gramm Protein und in kcal |

| Ergebnis | Formel | Beispiel oder Grenze |
|---|---|---|
| g Protein je 100 kcal | `100 × P / E` | [Tofu](https://blsdb.de/food?foodId=37935) mit 15,51 g bei 115 kcal ergibt 13,49 g |
| kg CO₂e je 100 g Protein | `10 × C / P` | Bei Tofu mit C = 1,0 rund 0,645 kg |
| kg CO₂e je 1.000 kcal | `100 × C / E` | Bei Tofu rund 0,870 kg |
| Menge für T g Protein | `100 × T / P` | 19 g Protein entsprechen rund 123 g Tofu |
| kcal für T g Protein | `T × E / P` | Rund 148 kcal für dasselbe Beispiel |
| g CO₂e für T g Protein | `100 × T × C / P` | Rund 129 g CO₂e für dasselbe Beispiel |
| Portion eines Nährstoffs | `M × N / 100` | Einheit bleibt g oder mg |
| Emissionen je Portion | `M × C` | Ausgabe in g CO₂e |
| Kosten je Portion | `M × G / 1.000` | 150 g bei hypothetisch 8 €/kg kosten 1,20 € |
| Mittlere Proteindichte des Tages | `100 × Z / K` | 56 g bei 2.320 kcal entsprechen rund 2,4 g je 100 kcal |
| Energieanteil aus Protein in Prozent | `400 × Z / K` | 16 % bei diesen Beispielwerten. Grundlage sind [4 kcal/g Eiweiß, Anhang XIV](https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:32011R1169). |
| Anteil einer Mahlzeit am Ziel in Prozent | `100 × Mahlzeitenwert / Tagesziel` | Getrennt nach Protein und Energie |

### Tageswerte und Portionen

Der [Bedarfsrechner](https://foodie.engert.me/grundlagen-eiweiss.html) liefert den Vergleich für Rezepte, Tagesplan und eigene Mahlzeiten. Beim ersten Aufruf steht das Beispiel eines 40-jährigen Mannes mit 70 kg, 175 cm und wenig Bewegung im Alltag (PAL 1,4). Mit der [DGE-Energieformel](https://www.dge.de/gesunde-ernaehrung/faq/energiezufuhr/) und dem [DGE-Referenzwert für Protein](https://www.dge.de/wissenschaft/referenzwerte/protein/) ergeben sich rund 2.320 kcal und 56 g Eiweiß am Tag. Foodie verwendet die im Rechner angezeigten Tageswerte. Die Energie ist eine Schätzung ohne Abzug für eine Gewichtsabnahme. Die gewählte Aktivität schließt das Training ein.

**Zwei Eiweißbalken.** Für gesunde, normalgewichtige Erwachsene von 19 bis 64 Jahren mit dem regulären DGE-Referenzwert zeigt Foodie zusätzlich den [persönlichen Richtwert des Autors](https://naehrstoffatlas.engert.me/#vergleich-protein). Der untere Rand der [US-Planungsspanne](https://www.realfood.gov/documents/DGA.pdf#page=3) ergibt bei 70 kg täglich 84 g. Die DGE-Empfehlung bleibt die Voreinstellung. Wer den Richtwert des Autors wählt, übernimmt ihn als Tageswert für Rezepte, Mahlzeiten, Eiweißvergleich und Tagesplanung. Der jeweils andere Balken dient zum Vergleich. Die Energie bleibt gleich. Bei Erkrankungen können andere Empfehlungen gelten, besonders bei [fortgeschrittener Nierenschwäche](https://kdigo.org/wp-content/uploads/2024/03/KDIGO-2024-CKD-Guideline.pdf#page=93). Bei aktivierter medizinischer Kontrollfrage entfallen beide Werte und die persönlichen Tagesanteile. Bei 31,6 g je Portion sind das rund 56 % von 56 g und 38 % von 84 g. Die Gesamtmenge an Eiweiß ist in beiden Fällen dieselbe. Bei einem eigenen Eiweißziel, fehlenden Werten oder gesonderten Rechenwegen entfällt der zusätzliche Vergleich.

Eine Portion mit 571 kcal liefert im Beispiel rund 25 % der Tagesenergie. Kocht man doppelt so viele Portionen, bleibt der Anteil einer Portion gleich. Bei einer Eiweißspanne ergibt die obere Bezugsmenge den kleineren Anteil und die untere den größeren. Die Balken enden bei 100 %, der Text zeigt auch höhere Anteile. Für unvollständige Rezeptwerte und fehlende persönliche Bezugsgrößen zeigt die Rezeptübersicht keinen Prozentwert.

- Die DGE nennt für Erwachsene mindestens [30 g Ballaststoffe](https://www.dge.de/gesunde-ernaehrung/faq/ausgewaehlte-fragen-und-antworten-zu-ballaststoffen/) und als Orientierung bis zu [6 g Speisesalz](https://www.dge.de/gesunde-ernaehrung/faq/speisesalz/) täglich. Für [gesättigte Fettsäuren](https://www.dge.de/gesunde-ernaehrung/faq/fettleitline/) vergleicht Foodie mit der oberen Orientierung von 10 % der geschätzten Tagesenergie, geteilt durch 9 kcal je Gramm.
- Bei Kohlenhydraten (260 g), Fett (70 g) und Gesamtzucker (90 g) gelten die festen [EU-Referenzmengen für die Kennzeichnung, Anhang XIII B](https://eur-lex.europa.eu/eli/reg/2011/1169/oj/deu) für 2.000 kcal. Sie dienen dem Produktvergleich. Gesamtzucker schließt natürlich vorkommende Zucker ein. Die 90 g sind kein Verzehrziel. In den Rezepten bleibt der Gesamtzucker als Grammangabe sichtbar. Einen eigenen Zahlenvergleich kann man im Einzelwert einstellen.
- **Freie Zucker** umfassen zugesetzten Zucker sowie Zucker in Honig, Sirup, Fruchtsaft und Saftkonzentrat. [DGE, DAG und DDG](https://www.dge.de/fileadmin/dok/gesunde-ernaehrung/ernaehrungsempfehlung/10-regeln/Konsensuspapier_Zucker_DAG_DDG_DGE_2018.pdf#page=5) empfehlen weniger als 10 % der Tagesenergie. Foodie setzt dazu die Schätzung aus dem Bedarfsrechner an. Bei 4 kcal je Gramm ergibt das 2.320 × 0,10 ÷ 4, also unter 58 g am Tag. Fehlt die Energieschätzung, bleibt die Grammangabe zum Rezept ohne persönlichen Prozentwert sichtbar.

**Zutaten und Unsicherheit.** Für Naturprodukte wie Obst, Gemüse und Milch rechnen wir mit einer Zubereitung ohne Zuckerzusatz. Bei verarbeiteten Produkten orientieren wir uns an der jeweiligen Zutatenliste. Beim Sesam-Ingwer-Tofu zählen 7 g Ahornsirup mit 59,9 g Zucker je 100 g als 4,193 g freie Zucker je Portion. Bei unbekannter Zugabe reicht die Spanne vom belegbaren Beitrag bis zur Summe einschließlich des gesamten Zuckers der unklaren Zutaten. Die Schraffur zeigt diesen möglichen Zusatz. Das ist eine rechnerische Grenze, keine Schätzung der wahrscheinlichsten Rezeptur. Bei unbekanntem Gesamtzucker einer unklaren Zutat bleibt die Spanne offen. Geänderte Produktrezepturen können abweichen. Die [Zuordnung](src/kueche/freie-zucker.js) und [Produktquellen](QUELLEN.md) liegen im Projekt.

**Rezept und Tagesplan.** Rezepte, Lebensmittel und eigene Mahlzeiten verwenden dieselben acht Nährwerte. Ein einzelnes Lebensmittel zählt mit der gewählten Menge in g oder ml entsprechend dem Datensatz. Bei eigenen Mahlzeiten beschreiben die Zutaten eine Portion. Die Übernahme aus dem Mahlzeitenrechner kopiert die gesamte Zutatenliste als eine Portion. Preise und lokal geänderte Vergleichsziele dieses Rechners werden nicht übertragen. Der Tagesplan übernimmt die im Bedarfsrechner gewählte Orientierung.

**Was der Tausch verändert.** Im Kochbuch vergleichen wir dieselbe Anzahl Teller vor und nach einer Änderung. Bei einer halben Portion wird jede Zutat geteilt. Wer nur den Reis halbiert, lässt Gemüse, Sauce und Eiweißquelle unverändert. „Trocken“ meint die eingewogene Menge vor dem Garen. Bei abgetropften oder bereits gegarten Zutaten gilt der im Rezept genannte Zustand. Wir rechnen das Wasser beim Kochen und den Putzverlust beim Einkauf nicht pauschal in ein neues Gewicht um. Die angezeigte Zeit ist eine Orientierung. Eine Küchenidee ist kein sensorischer Test und keine Allergenprüfung.

**Kosten im Kochbuch.** Der Betrag im Einkauf ergibt sich aus der verbrauchten Menge mal dem Preis pro Kilogramm oder Liter, geteilt durch 1.000. Gleiche Zutaten werden zusammengezählt. Verpackungsgrößen und Reste können den Kassenbetrag ändern. Häkchen helfen beim Einkauf, der Betrag für das Rezept bleibt derselbe. Ein ausdrücklich gesetzter Rezeptpreis gilt im aktuellen Rezept und in der daraus übernommenen Planzeile. Die allgemeine Preisliste und die gespeicherten Angaben aus dem Bedarfsrechner bleiben getrennt. Im Tagesplan gilt der Preis für die dort eingetragene Portionenzahl. Die Rezeptkopie behält die ursprünglich zum Kochen eingestellte Menge.

**Fehlende Beiträge.** Ein echter Nullwert zählt mit. Fehlt ein Wert, bleibt die vollständige Summe offen. Sind für ein bestimmtes Merkmal auf beiden Tellern genau dieselben Zutaten mit gleichen Mengen unbekannt, fällt ihr Beitrag bei der Differenz weg. Die Zutaten können in mehreren Schritten vorkommen. Ändert sich eine der unbekannten Mengen, bleibt auch die Differenz offen. Eine Klimanäherung bleibt als solche markiert. Jeder Wert, jeder Vergleich und jede Hälfte wird erst für die Anzeige gerundet.

Im Tagesplan kann man Mengen ändern, halbe Mahlzeiten anrechnen und Einträge entfernen. Die Zutaten bleiben bis zum Neuladen im Tab. Spätere Änderungen im Mahlzeitenrechner verändern einen vorhandenen Eintrag nicht. Erst nach der Addition wird gerundet. Spannen für freie Zucker werden nach außen gerundet. Die Balken enden bei 100 %, der Text zeigt auch höhere Anteile. Ein Endstrich kennzeichnet die obere Orientierung bei Salz, gesättigten Fettsäuren und freien Zuckern. Bei Ballaststoffen zeigt der Pfeil nach oben die Mindestmenge. Fehlen einzelne Ballaststoffwerte, bleibt die bekannte Teilsumme mit ihrem ungefähren Beitrag sichtbar. Eiweiß, Kohlenhydrate und Fett dienen dem Vergleich. Der persönliche Eiweißrichtwert des Autors ist blau gekennzeichnet. Die Wahl der Referenz ändert keine Nährstoffmenge.

**Gleiche Eiweißmenge.** Die Tabelle rechnet mit der gewählten Eiweißmenge und den Eiweißangaben je 100 g oder 100 ml. Fehlt die Bezugszahl oder ist sie null, ist dieser Vergleich für das Lebensmittel nicht möglich. Die zusätzliche Lesehilfe erscheint bei mehr als dem Doppelten der in Foodie hinterlegten Beispielportion. Das ist eine redaktionelle Hilfe zum Lesen großer Rechenmengen. Für Verzehr, Versorgung oder Verträglichkeit setzt sie keine Grenze. Einzelheiten und Quellen stehen im [Prüfvermerk zu den Küchenfragen](QUELLEN.md#küchenfragen--geprüft-am-31-dezember-2026).

Eigene Tageswerte können in der jeweiligen Ansicht erprobt werden. Änderungen am Bedarf ersetzen die davon abhängigen Vorgaben. Standardmäßig gelten die Eingaben bis zum Neuladen. Über „Auf diesem Gerät speichern“ lässt sich ein Profil im Browser hinterlegen. Links, Offline-Dateien und strukturierte Rezeptdaten enthalten keine persönlichen Eingaben. Quellen und Rechenbeispiele geprüft am 23.12.2026. Bei Änderungen des Profils, der Energieformel oder der Referenzwerte erneut prüfen.

**Freiwillig gespeicherte Angaben.** Foodie liest beim Start die sieben Formularfelder für Alter, Größe, Gewicht, Geschlecht, Ziel, Sport und Alltagsaktivität sowie die Eiweißwahl aus dem getrennten Browsereintrag `foodie.bedarf.v1`. Das Speichern und Aktualisieren erfolgt jeweils auf Knopfdruck. Die Antworten zu gesundheitlichen Besonderheiten, errechnete Ergebnisse und manuelle Rezeptziele gehören nicht in diesen Eintrag. Der Rechner prüft die Angaben bei jedem Aufruf erneut und berechnet die Werte auch beim direkten Öffnen eines Rezepts. Fehlerhafte Profile werden nicht angewendet. Ohne nutzbaren Speicher funktioniert der Rechner im aktuellen Tab. „Gespeicherte Angaben löschen“ entfernt den Eintrag. Änderungen aus anderen Tabs wirken beim Neuladen oder nach „Gespeicherte Angaben laden“. Siehe [Speicherlogik](src/profil-speicher.js) und [Integrationstest](src/profil-speicher-test.cjs).

**Profildatei.** Foodie kann die sieben aktuellen Felder und die Eiweißwahl lokal als unverschlüsseltes JSON sichern. Bei älteren Dateien und Browserprofilen ohne Eiweißwahl gilt die DGE als Ausgangspunkt. Alle Profile verwenden das neue Aktivitätsmodell. Beim Laden prüft der Rechner alle Felder und die Kombination der Werte nach denselben Regeln wie bei manuellen Eingaben. Fehler lassen die bisherige Rechnung unverändert. Eine aktivierte medizinische Sperre verhindert die Übernahme. Laden ändert die aktuelle Ansicht einschließlich der zugehörigen Tageswerte. Die Browserkopie wird erst auf Wunsch aktualisiert. Der Downloadordner und dessen mögliche Synchronisierung liegen außerhalb der App. Die Datei enthält persönliche Angaben. Bitte in einem lokalen Ordner speichern und bei Bedarf separat löschen.

**Warum 19 g je Mahlzeit?** Der [Eiweißvergleich](https://foodie.engert.me/vergleichen-protein.html) beginnt ohne gespeicherte Angaben mit demselben Beispiel wie der [Bedarfsrechner](https://foodie.engert.me/grundlagen-eiweiss.html). Für einen gesunden, normalgewichtigen Mann mit 40 Jahren und 70 kg ergeben sich aus dem [DGE-Referenzwert](https://www.dge.de/wissenschaft/referenzwerte/protein/) von 0,8 g je kg und Tag 56 g Eiweiß täglich. Für das Beispiel teilen wir diese Menge gleichmäßig auf drei Mahlzeiten auf und runden erst dann auf ganze Gramm. Die DGE gibt hier einen Tageswert an. Mit dem persönlichen Richtwert des Autors ergeben sich bei 70 kg beispielhaft 28 g je Mahlzeit. Die Verteilung ist frei wählbar. Alle Zutaten einer Mahlzeit tragen zur Summe bei. Geprüft am 20.12.2026. Bei Änderungen des DGE-Referenzwerts oder des Beispielprofils neu prüfen.

Die Kurven im Vergleich verlaufen linear, weil sich die zugrunde gelegte Zusammensetzung mit der Portionsgröße nicht ändert. Bei P = 0, etwa Rapsöl, entfällt jede Division durch P. Rapsöl kann weiterhin in einer Mahlzeit vorkommen. Für den vly-Drink sind die Bezugsgrößen 100 ml, ml und €/Liter. Die App rechnet kein Gewicht aus dem Volumen. Die BLS-Getränke sind je 100 g erfasst. Für diese muss ein Literpreis vor der Eingabe anhand der tatsächlichen Dichte in einen Kilopreis umgerechnet werden.

## Wie die Daten zusammenpassen

- **Nährwerte.** Jede Zeile nutzt eine definierte Lebensmittelvariante. Der BLS bezieht sich auf den essbaren Anteil. Die Angabe „mind. 50 % Fett i. Tr.“ bei Cheddar beschreibt den Fettanteil der Trockenmasse. Für die Rechnung gelten die Werte je 100 g des verzehrten Käses. Bei Marken kann sich die Rezeptur ändern.
- **Roh, trocken, gekocht.** 75 g trockene Linsen und 75 g gekochte Linsen sind verschiedene Mengen an Ausgangsware. Wasser verändert das Gewicht. Trockene Linsen und gekochte rote Linsen sind außerdem unterschiedliche Datenbankeinträge. Kein pauschaler Garfaktor wird unterstellt. Beim Kochen einer größeren Menge kann man beispielsweise ein Viertel der eingesetzten Trockengewichte für ein Viertel des fertigen Gerichts ansetzen, wenn die Zutaten gleichmäßig verteilt sind.
- **Konserven und Schalen.** Bei Hülsenfrüchten und Mais aus der Dose zählt die abgetropfte Ware, bei Dosentomaten auch der Saft. Die Bezugsmasse der Klimaangaben ist bei Linsen und Kichererbsen in Dosen nicht sicher harmonisiert. Beide erhalten einen Stern. Bei Eiern wird kein Schalenverlust aufgeschlagen. Für Walnusskerne fehlt der Klimawert, weil ifeu Nüsse in Schale bilanziert. Bei anderen unverarbeiteten Lebensmitteln können nicht essbare Anteile die Mengenbasis ebenfalls verändern.
- **Zuordnung.** Eine passende allgemeine Kategorie übernimmt den ifeu-Faktor. Ein Markenprodukt, eine abweichende Rezeptur oder eine nicht präzise passende Verpackung erhält gegebenenfalls einen Ersatzwert. Bei unklarer Übertragbarkeit bleibt die Zelle leer. Die Entscheidung ist eine redaktionelle Einschätzung. Auch eine passende Kategorie enthält Streuung. Die Zuordnung von Wasser- und Flächenwerten erfolgt separat. Beispielsweise wurden sie beim laktosefreien Vollmilchprodukt nicht übertragen.
- **Rundung.** Die Berechnung nutzt die gespeicherten Werte, danach rundet die Anzeige. Unterschiede aus gerundeten Anzeigewerten können um eine letzte Stelle abweichen. Mehr Nachkommastellen in der CSV bedeuten keine größere Sicherheit.
- **Unvollständige Angaben.** Ein echter Zahlenwert 0 zählt als 0. Bei fehlenden Werten ist nur die betroffene Summe offen. Bei Räuchertofu fehlt zum Beispiel eine deklarierte Ballaststoffmenge. Deshalb lässt sich für das Tofubrot kein vollständiger Ballaststoffwert ausweisen. Alle Zutaten starten mit einem Schätzpreis. Ein eigener Preis von 0 € ist möglich. Bei einer Salzauslobung unter 0,01 g wird kein exakter Nullwert unterstellt.
- **Auswahl und Rangfolge.** Die Übersicht startet mit vegetarischer Auswahl und bildet keine repräsentative Marktstichprobe. Die Reihenfolge der unfiltrierten Tabelle ist redaktionell. Die Zutatensuche startet unter „Schwerpunkte“ mit „Balance“. Diese persönliche Voreinstellung lässt sich über ein anderes Profil oder über die Regler anpassen. Fehlt eine für die Auswertung benötigte Angabe, bleibt die Zutat außerhalb der Wertung mit ihren bekannten Werten einsehbar. Die Balken der Tabelle beziehen sich auf das Maximum aller Einträge, die der Rangliste auf die gerade gezeigte Auswahl. Proteinpulver und Gemüse können die Reihenfolge stark prägen. Vergleiche bei konkreten Entscheidungen möglichst funktionell ähnliche Lebensmittel.

## Umweltbilanz und Unsicherheit

Die [ifeu-Methodik, S. 5–7](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=5) bildet das durchschnittlich in Deutschland angebotene Lebensmittel im Bezugsjahr 2019 ab. Erfasst sind Vorleistungen wie Düngemittel, Anbau oder Tierhaltung, Verarbeitung, Verpackung einschließlich Entsorgung, Transporte und Vertrieb bis zur Kasse. Importanteile, Saison und Transportarten sind modelliert. Anteile aus Landnutzungsänderungen sind enthalten. Bei den Lebensmittelwerten der App fehlen die eigene Einkaufsfahrt, heimische Lagerung und Kühlung, Kochen, Spülen und individuelle Verluste.

Die Studie ordnet einem Produkt durchschnittliche Lasten zu. Eine einzelne Kaufentscheidung führt nicht zwingend zu einer sofortigen Emissionsänderung in derselben Höhe. Die [Hinweise der Autoren auf S. 21](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=21) erläutern diese Grenze. Die Gerichte in Tabelle 6 haben eine andere Systemgrenze und fließen nicht in den Mahlzeitenrechner ein.

| Kennzahl | Was sie beschreibt | Was offen bleibt |
|---|---|---|
| CO₂e | Klimawirkung mehrerer Treibhausgase, unter anderem CO₂, Methan und Lachgas | Wasserknappheit, faire Entlohnung, Tierwohl und lokale Folgen |
| Liter Wasser-Äquivalente je kg | Verbrauch, bei ifeu gewichtet nach der Knappheit im jeweiligen Land | Tatsächlich entnommene Liter an einem konkreten Betrieb |
| m²·Jahre Naturflächenbelegung je kg | Flächennutzung nach Dauer und Veränderung gegenüber einem natürlichen Zustand, auf eine versiegelte Referenzfläche bezogen | Tatsächliche Feldgröße und lokale Artenvielfalt |

Wasser, Fläche, Primärenergie und Phosphatgestein sind nur für eine Teilmenge in [Tabelle 7](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=19) verfügbar. Die Werte stehen im Atlas je kg und im Umweltvergleich je Portion. Es gibt keine statistischen Konfidenzintervalle für die Verknüpfungen. Ein universeller Gesamtscore würde Annahmen darüber erfordern, wie Gesundheit, Klima, Wasser, Fläche und soziale Ziele gegeneinander zu gewichten sind.

## Wie die Übersicht entscheidet

**Erst die Aufgabe, dann die Auswahl.** Eine Scheibe Käse, eine Schale Quark und ein Glas Pflanzendrink werden für verschiedene Zwecke gekauft. Die sieben Vergleichsgruppen sind redaktionell gewählte Beispiele. Sie decken keine repräsentative Stichprobe des deutschen Angebots ab. Unter *Alle Daten* bleiben alle 119 Einträge frei zugänglich, auch Mehl, Öl und Isolate. Insbesondere trockene Hülsenfrüchte müssen noch zubereitet werden.

Die Grundmengen stehen in [daten.csv](daten.csv). Für die Hauptzutaten gelten je 120 g, für Brotbeläge je 30 g. Die Auswahl der Lebensmittel steht im Objekt `portions`, die Ausnahmen in `defaults` in [foodie.in](foodie.in). Geänderte Mengen gelten für den jeweiligen Verwendungszweck in der Übersicht. „Tausch“ übernimmt die beiden dort angezeigten Mengen, die gewählte Karte wird zur neuen Zutat. Die Heatmap zeigt unter „Meine Portionen“ die Mengen und die Ernährungsweise der Übersicht. Lebensmittel ohne vollständige Bewertung bleiben in dieser Ansicht sichtbar. Die anderen Gruppen nutzen Beispielportionen. Bei der Auswahl „100 g bzw. ml“ gilt die angezeigte Vergleichsmenge. Aus der Übersicht, dem Austausch, der Heatmap, den Blasendiagrammen oder dem Umwelt- und Aminosäurenvergleich übernimmt die Detailansicht die angezeigte Menge. Über „Zur Mahlzeit“ lässt sich diese Menge hinzufügen. Ist die Zutat schon enthalten, wird die zusätzliche Menge addiert. Die unveränderten Basiswerte sind weiterhin in der Tabelle abrufbar. Die Ansichten teilen sich eine Preisliste pro geöffnetem Dokument.

### Klimawerte je Portion

„Nur passende Klimakategorien“ schließt bei aktivem Klimaziel Näherungen aus. Der Filter wirkt ausschließlich auf die deutsche ifeu-Zuordnung. Bei den errechneten Klimawerten der Zutatensuche und in den Rezepten zeigt ≈ eine auf zwei signifikante Stellen gerundete Schätzung. Das Sternchen oder der Hinweis „Näherung“ bezeichnet eine Ersatzkategorie. Die Quellfaktoren und der CSV-Export bleiben unverändert.

Die veröffentlichte Spanne für konventionelles Rinderhack (7 bis 26 kg CO₂e je kg) wird für die gewählte Menge in der Detailansicht umgerechnet. Es handelt sich um eine Bandbreite verschiedener Produktionsbedingungen. Andere Lebensmittel erhalten daraus keine Unsicherheitsgrenzen. Quelle [ifeu 2020, Tab. 4, Fußnote 4](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=13), geprüft am 20.12.2026. Bei einer Aktualisierung der Quelle neu abgleichen.

### Gute Kompromisse und persönliche Reihenfolge unter „Schwerpunkte“

1. Filter und Mengen anwenden. „Vegan“ zeigt Lebensmittel ohne erfasste tierische Zutaten. Die Zuordnung ersetzt weder eine Allergenprüfung noch eine Vegan-Zertifizierung.
2. Jedes Ziel mit Gewicht größer als null wird aktiv. Die Vergleichsgruppe verlangt Zahlen für jedes aktive Ziel. Ohne Klima-Gewicht ist ein Klimawert entbehrlich. Der Schalter für Klima-Ersatzwerte schließt sie bei aktivem Klimaziel aus. Fehlen zwei vergleichbare Portionen, entfällt die Rangliste.
3. Protein und Ballaststoffe werden maximiert. CO₂e, Salz, gesättigte Fettsäuren und Portionspreis werden minimiert. Alle Größen gelten je Portion. Eine Portion ist dominiert, wenn es eine andere gibt, die bei allen aktiven Zielen mindestens gleich gut und bei mindestens einem besser ist. Andernfalls gehört sie zur Pareto-Menge. Identische Optionen können beide darin liegen.
4. Zur Sortierung wird jede Größe mit positiver Zielrichtung als `(Wert − Minimum) / (Maximum − Minimum)` auf 0 bis 1 abgebildet. Bei negativer Zielrichtung gilt `1 − dieser Anteil`. Minimum und Maximum stammen aus allen vergleichbaren Portionen, einschließlich dominierter. Konstante Größen leisten keinen Beitrag. Die gewichtete Summe ordnet die Optionen. Die Kurztexte markieren nur den jeweils günstigsten angezeigten Wert eines aktiven Ziels unter allen gewerteten Portionen. Gleichstände sind möglich. Wenn alle denselben Wert anzeigen, entfällt der Hinweis. Exakte Gleichstände werden alphabetisch geordnet.
5. Die Prozentanzeigen teilen jedes Gewicht durch die Summe aller Gewichte. Rundungen können in der Summe von 100 % abweichen. Eine Änderung positiver Gewichte ändert bei gleicher Vergleichsgruppe die Reihenfolge, die Pareto-Menge bleibt gleich. Ein Nullgewicht, eine veränderte Portion oder ein Filter kann auch die Menge verändern.

| Profil | Protein ↑ | CO₂e ↓ | Ballaststoffe ↑ | Salz ↓ | Gesättigte Fette ↓ | Preis ↓ |
|---|---:|---:|---:|---:|---:|---:|
| Balance | 4 | 4 | 3 | 2 | 2 | 1 |
| Protein | 8 | 2 | 1 | 1 | 0 | 0 |
| Klima | 2 | 9 | 1 | 1 | 0 | 0 |
| Herz & Blutdruck | 2 | 1 | 4 | 4 | 4 | 0 |
| Protein + Klima | 5 | 5 | 0 | 0 | 0 | 0 |
| Nur Nährwerte | 4 | 0 | 3 | 1 | 1 | 0 |
| Preis | 0 | 0 | 0 | 0 | 0 | 1 |

**Grenzen.** Diese Voreinstellungen sind Beispiele, keine medizinisch validierten Gewichte. Die Auswahl bleibt abhängig von der Datenlage. Ein fehlender Ballaststoffwert kann einen Belag ausschließen. Bei „Protein + Klima“ kann er wieder auftauchen. Ein sehr kleiner absoluter Unterschied kann durch die Normierung großes Gewicht erhalten. Die zugrunde liegenden Werte, besonders bei einem Stern, sind oft unsicherer als der Rang suggeriert. Soziale Risiken, Tierwohl und Ernährungsqualität als Ganzes haben keinen einheitlichen hinreichend belegten Wert pro Produkt.

**Kontrollbeispiel.** Mit vegetarischen Hauptzutaten in der Voreinstellung „Balance“ bleiben fünf bewertbare Portionen, alle fünf davon sind gute Kompromisse. Die Kurzliste zeigt die ersten drei. Tempeh steht bei 120 g nach dieser Gewichtung vorn. Durch den Wechsel zu allen Hauptzutaten samt Fleisch und Fisch verändern sich die Spannweiten und die Reihenfolge. Mit „Protein + Klima“ und „Nur passende Klimakategorien“ führt bei vegetarischen Hauptzutaten Tempeh. Mit Rinderhack als vierter Zutat liegt Seitan vorn. Die Spanne beim Klima wächst von 84–300 auf 84–1.104 g CO₂e, die Eiweißspanne bleibt gleich. Deshalb sind die Ergebnisse nur innerhalb der jeweiligen Auswahl interpretierbar. Wer auf die eigene Packung schließen möchte, prüft zuerst die Zutatenquelle.

### So liest du die Grafiken

- **Blasen.** Die Achsen sind linear, die Kreisfläche ist proportional zur angegebenen dritten Größe. Bei null kann ein leerer Mindestmarker stehen. Die Auswahlbox erreicht auch überlagerte Punkte. Grau im Übersichtsdiagramm bedeutet dominiert bei allen aktiven Kriterien zusammen. Die zwei sichtbaren Achsen allein erklären die Farbe nicht. Im Umweltbild unterscheiden die Farben die pflanzliche und tierische Zuordnung.
- **Heatmap.** Pro Spalte wird der Anteil am höchsten Wert auf die nächsten 20 Prozentpunkte gerundet und in sechs Helligkeitsstufen gezeigt. Grün mit ↑ steht für Protein, Ballaststoffe und Calcium. Rost mit ↓ steht für Salz, Natrium und gesättigte Fettsäuren. Grautöne kennzeichnen weitere Größen ohne pauschale Wertung. Ein Strich kennzeichnet fehlende Angaben. Die Farbstärke beschreibt die Auswahl, die Prozentangaben beziehen sich auf den Tag.
- **Tagesbezug.** Für Erwachsene nutzt Foodie mindestens 30 g Ballaststoffe, bis zu 6 g Salz und höchstens 10 % der Tagesenergie aus gesättigten Fettsäuren als Orientierung. Der letzte Bezugswert beträgt in Gramm Tagesenergie in kcal × 0,10 / 9. Die Tagesenergie kommt aus dem Bedarfsrechner. Ist sie offen, entfällt dieser Prozentwert. Mit ungerundeten Mengen rechnen, Anteile über 100 % beibehalten, Teilsummen mit ≈ markieren. Ein fehlender Wert bleibt offen.
- **Zielkonflikte.** Foodie prüft alle Paare der drei Rezeptvarianten auf entgegengesetzte Unterschiede bei Treibhausgasen und knappheitsgewichtetem Wasser. Die Meldung setzt vier vorhandene Zahlen und einen sichtbaren Unterschied in beiden Messgrößen voraus. Die Abdeckung gibt den Anteil der Zutatenmasse mit Wasserwert an. Unterschiede bei fehlenden Werten können die Reihenfolge verändern.
- **Austausch.** Differenz = neue Portion minus bisherige Portion. Im separaten Brotrezept mit 30 g Cheddar und 50 g Räuchertofu sind es +2,6048 g Eiweiß, +0,414925 g Salz und −130 g CO₂e. Mit drei Wechseln pro Woche ergibt das −20,28 kg CO₂e je 52 Wochen. Beide Klimawerte sind Näherungen. Es wird keine Ausgleichsmahlzeit modelliert. Liegt nur auf einer Seite eine Zahl vor, bleibt die Differenz offen.
- **Preis.** In Euro je 10 g Protein gilt Grundpreis in €/kg geteilt durch Protein in g je 100 g, analog bei Volumenbezug. Die ausgewiesene Portion kostet Grundpreis × Menge / 1.000. Ohne eigene Eingabe gilt der [Schätzpreis](QUELLEN.md#preisquellen).

## Aminosäuren und Proteinqualität

Der BLS 4.0 liefert je 100 g essbarem Anteil die Masse der Aminosäuren. Von 97 BLS-Lebensmitteln haben 89 sowohl positives Protein als auch alle erforderlichen Zahlen. Bei Vollmilch, Brokkoli, Zwiebel, Gurke, Eisbergsalat und Pfeffer fehlt mindestens eine quantitative Angabe. Rapsöl und Jodsalz liefern kein Protein. Tempeh ergänzt die 89 Profile um ein vollständiges USDA-Aminosäuremuster. Das 91. vollständige Profil stammt aus der Herstellerdeklaration von [Naduria](https://naduria.de/products/bio-whey-protein-neutral-300g) je 100 g Pulver. Keinem der 21 Produkte wird das Profil eines ähnlichen Lebensmittels zugewiesen.

| FAO 2013, Tab. 5, ältere Kinder bis Erwachsene | His | Ile | Leu | Lys | Met + Cys | Phe + Tyr | Thr | Trp | Val |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| mg/g Protein | 16 | 30 | 61 | 48 | 23 | 41 | 25 | 6,6 | 40 |

Für jede der neun Gruppen werden die Milligramm aller Zutaten addiert und durch die Proteinmenge der Mischung in Gramm geteilt. Das Ergebnis wird durch den zugehörigen Referenzwert geteilt und mit 100 multipliziert. Der kleinste Wert ist der ungekürzte Aminosäure-Score. Bei 55 g Bulgur und 70 g Linsen, jeweils trocken, ergeben sich rund 23,17 g Protein. Für Methionin und Cystein sind es zusammen 590,25 mg, somit rund 111 % des Musters. Das ist der niedrigste Wert dieser Mischung. Die 111 % beziehen sich auf das FAO-Muster für ältere Kinder, Jugendliche und Erwachsene (23 mg Methionin + Cystein je g Protein). Das Kleinkindmuster (27 mg/g) ergäbe für diese Gruppe rund 94 %. Beide Werte beschreiben die Zusammensetzung und sind kein DIAAS. Wasseraufnahme, Verarbeitung und Verdaulichkeit sind nicht modelliert.

**Ganze Mahlzeiten.** Für jede zusätzliche Größe werden die Werte pro 100 g bzw. 100 ml mit der verwendeten Menge multipliziert und durch 100 geteilt. Nur vollständige Summen erscheinen als Zahl. Fehlt bei mindestens einer Zutat der Wert, zeigt die betreffende Zeile die Zutaten mit fehlenden Angaben. Das Aminosäuremuster setzt alle elf Aminosäurewerte für jede Zutat und einen positiven Gesamtproteingehalt voraus. Eine Zutat mit ausdrücklich ausgewiesenen Nullwerten wie Rapsöl ist zulässig. Beim Apfelmüsli liegen alle benötigten Aminosäuren vor. Bei der Linsenpfanne fehlen Cystein und Tyrosin für Brokkoli, daher bleiben der Gesamtscore und die davon betroffenen Summen offen. Die Bewertung für Bulgur und Linsen allein bleibt im separaten Rechner verfügbar.

Für einen **DIAAS** bräuchte man je Aminosäure geeignete Daten zur wahren ilealen Verdaulichkeit. Für Mischungen sind die verdaulichen Mengen zu addieren, bevor das Minimum gebildet wird. Die Einzel-Scores dürfen nicht einfach gemittelt werden. Ein DIAAS ist weder der absorbierte Gesamtproteinanteil noch ein linearer Korrekturfaktor für CO₂e. Der separate Versuch mit Mungbohnen und Hirse illustriert das Prinzip mit publizierten Werten. Quellen stehen in [QUELLEN.md](QUELLEN.md).

## Umweltmodelle im Vergleich

**Produkte bis zur deutschen Kasse.** Die zusätzlichen ifeu-Faktoren aus Tabelle 7 werden mit Portionsgramm / 1.000 multipliziert. Die Primärenergie umfasst laut [ifeu, S. 7](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=7) ausschließlich nicht erneuerbare Quellen. Beispiel 150 g Tofu ergeben 150 g CO₂e, 1.050 l Wasser-Äq., 0,075 m²·a Flächen-Äq., 0,45 g Phosphatgestein-Äq. und 0,45 kWh Primärenergie-Äq. Phosphatgestein beschreibt Ressourceninanspruchnahme. Die folgenden Eutrophierungsindikatoren sind davon getrennt.

**Gesamte Ernährung in Deutschland.** Modellierter Status quo, einschließlich Getränke und Konsum, ohne Verpackungen. Die Tabelle gibt die veröffentlichten Phasenwerte aus UBA Texte 164/2026, Tabelle 22, S. 112 wieder. Die fünf Phasen gelten für die gesamte Ernährung. Die Basis bildet ein gemischter nationaler Warenkorb mit tierischen und pflanzlichen Produkten.

| Indikator pro Person und Jahr | Pflanzenbau inkl. Futter | Tierhaltung und Fischfang | Verarbeitung | Handel | Konsum |
|---|---:|---:|---:|---:|---:|
| kg CO₂e inkl. Landnutzung und -änderung | 936 | 848 | 147 | 132 | 804 |
| m³ Welt-Äq. Wasserknappheit | 1.216 | 18 | 2,7 | 2,5 | 10 |
| MJ-Äq. Energieaufwand | 8.782 | 3.336 | 2.234 | 2.522 | 15.114 |
| kg N-Äq. marine Eutrophierung | 7,1 | 3,5 | 0,11 | 0,10 | 0,66 |
| kg P-Äq. Süßwassereutrophierung | 0,32 | 0,12 | 0,07 | 0,15 | 0,84 |
| Biodiversität, BVI × m² | 1.950 | 182 | – | – | – |
| Landnutzung, m² | 1.373 | 421 | – | – | – |

Anteil je Phase = Phasenwert / Summe der erfassten Phasenwerte. Die Summen können wegen Rundung vom veröffentlichten Gesamtwert abweichen. Für nicht erfasste Phasen steht ein Strich. **Quellenkonflikt beim Klima** · Die 2.867 kg CO₂e ergeben 32,6 / 29,6 / 5,1 / 4,6 / 28,0 %. Im Begleittext auf S. 114 stehen 31 / 28 / 5 / 5 / 28 %, zusammen 97 %. Die Anwendung rechnet konsequent mit den absoluten Tabellenwerten. Bei der Konsumphase sind die rund 25 % Einkaufsfahrten ein Anteil an den 804 kg CO₂e dieser Phase, nicht am Gesamtwert.

**Neue Zuordnungen vom 31. Dezember.** [Alle 43 Entscheidungen](https://github.com/bummsgeordy/Naehrstoffatlas/blob/main/docs/Umwelt-Prioritaet-4.md) betreffen Lebensmitteldetails und Umweltmodelle. Die französische Produktionskette umfasst zusätzlich zu den 51 Vergleichen der neun Gruppen 14 weitere Lebensmittel. Gedünsteter Lachs und das Sojaprodukt nach Skyr-Art zeigen verwandte Beispiele nur im Detail. Verwendbar sind 65 deutsche und 65 französische Zuordnungen. 37 überschneiden sich. Drei [deutsche Klima-Näherungen](src/materia/klima-beispiele.json) verwenden allgemeine Kategorien für die gesamte Einkaufsmenge und erhalten keine zusätzlichen Ressourcenwerte. Der Aufschnitt mit 79 % Seitan wird als Seitan in voller Portionsgröße gerechnet. Das Mischverhältnis der weiteren Zutaten bleibt offen.

**Französische Beispiele.** Der [Versionsvergleich](https://foodie.engert.me/umwelt.html#chain) verwendet denselben Modellcode, dieselbe Menge und denselben Indikator. Für 150 g rohe Tomaten ergibt 4.0 rund 339 g CO₂e mit 44 g für den Transport, 3.2 rund 113 g mit 48 g für den Transport. Die Anteile von rund 13 und 43 % beziehen sich jeweils auf die Summe der sechs Phasen. Der größte Unterschied liegt im Anbau. Die Differenz ist keine zeitliche Entwicklung. Gegenüberstellungen mit negativen Beiträgen zeigen absolute Werte an der Nulllinie ohne Anteile. Die veröffentlichte Gesamtmenge je Indikator bleibt erhalten. Bei mehr als einem Prozent Abweichung zur Phasensumme stehen beide Zahlen im Ergebnis. Die Ursache bleibt offen. [Alle Quellen, Zuordnungen und Grenzen](https://github.com/bummsgeordy/Naehrstoffatlas/blob/main/docs/Umwelt.md).

**Saison.** Die Monatsauswahl übernimmt Gruppenintervalle und Monatsausnahmen des NDR für 34 Gemüse und Salate einschließlich Lagerware. Die Grafik des BZfE ergänzt die Angebotsstärken. Die Uhr des Browsers bestimmt die Startauswahl. „Heimisch verfügbar“ kann Lagerung und Gewächshäuser einschließen. Der Kalender verändert die Klimafaktoren nicht automatisch.


<a name="pflege"></a>

## Pflege und Reproduzierbarkeit

Die statischen Seiten, das gemeinsame Skript, CSS und die Sitemap erstellt [build.cjs](build.cjs) aus der gemeinsamen Vorlage. Die Website benötigt keine Datenbank. Die Quellen der Rechner liegen in [erweiterung.js](erweiterung.js).

### Gemeinsame Rechenbasis vom 31. Dezember 2026

Foodie bindet Materia `0.9.1-local` mit dem Regelstand `2026-12-28-prototyp-r7` lokal ein. Die technische Prüfung umfasst den Abgleich von Formular und Lebensmitteldaten. Die fachliche Freigabe der gemeinsamen Fassung steht aus. Die [Dokumentation zum Import](src/materia/DATEN.md) nennt die Prüfsummen, 97 Lebensmittel aus dem [BLS 4.0 des MRI](https://blsdb.de/download) mit je 38 übernommenen Feldern und einen zweiten Auszug mit 18 weiteren Kochbuchzutaten zu je acht Nährwerten. Alle übrigen Angaben, darunter Preise, Klima und die 22 Lebensmittel aus anderen Quellen, bleiben bei Foodie.

Bei Haselnüssen, gekochten Kidneybohnen, Sonnenblumenkernen und Walnusskernen liegt Natrium unter der Nachweis- oder Bestimmungsgrenze. Der daraus berechnete Salzgehalt bleibt offen. Bei einer tatsächlich verwendeten Menge wird die Summe der bekannten Beiträge als Teilsumme ausgewiesen. Eine Zutat mit 0 g trägt nichts bei.

### Datenfelder

| Feld in `foods` | Bedeutung |
|---|---|
| `id`, `n`, `g`, `animal` | Stabile interne Nummer, Anzeigename, Gruppe, tierische Zuordnung für den Filter. Bei BLS-Datensätzen ist die Nummer zugleich die foodId. Der BLS-Code ist der fachliche Schlüssel. |
| `code`, `orig`, `url` | BLS-Code und Originalname oder konkrete Produktseite |
| `unit`, `m` | g oder ml und frei gewählte Beispielportion in dieser Einheit |
| `p`, `e`, `s`, `f`, `b`, `ca`, `fe` | Protein, kcal, Salz, gesättigte Fettsäuren, Ballaststoffe, Calcium und Eisen je 100 Einheiten. Calcium und Eisen in mg, sonst g beziehungsweise kcal. |
| `c`, `page`, `proxy` | kg CO₂e/kg, ifeu-Seite und Grund für die Ersatzzuordnung |
| `land`, `water` | Gewichtete Fläche und gewichtetes Wasser je kg |
| `rock`, `prim` | g Phosphatgestein-Äq. und kWh Primärenergie-Äq. je kg |
| `fat` bis `vln`, `aaSource` | Die 31 zusätzlichen Nährstofffelder und ihre Einheiten stehen in `EXTRA` in [pruefen.py](pruefen.py). Die Spalte zur Herkunft der Aminosäuren nennt BLS-Methoden, USDA oder die Herstellerangabe. |
| `null` | Fehlende oder für die Berechnung ungeeignete Angabe. In der CSV bleibt die Zelle leer. |

### Änderung prüfen

1. Originalbeleg mit Version, Lebensmittelzustand, Packungsvariante und Einheit abgleichen. In `foodie.in` die Zuordnung im JSON-Array `const foods` prüfen. Alle 38 gemeinsamen Werte stammen beim Erstellen aus dem versionierten [BLS-Auszug](src/materia/DATEN.md). Andere Angaben direkt in der Vorlage pflegen. IDs bestehender Lebensmittel erhalten, damit die Beispiele gültig bleiben. Produktquellen neu prüfen, wenn sich die Rezeptur ändert.
2. Für Klimawerte in [pruefen.py](pruefen.py) die genaue Tabellenposition unter `FUNDSTELLEN` und die Referenzwerte unter `BELEGE` prüfen. Neue Annahmen unter `HINWEISE` und im Quellenverzeichnis ergänzen. Umweltstudien mit anderen Bilanzgrenzen oder Bezugsjahren getrennt ausweisen.
3. Im Projektordner mit Python 3.9 oder neuer `python3 pruefen.py --schreiben` ausführen. Das erzeugt [LEBENSMITTEL.md](LEBENSMITTEL.md) und [daten.csv](daten.csv) neu. Die CSV nutzt UTF-8 mit BOM, Semikolon als Feldtrenner und Dezimalkomma. Diese beiden Dateien nicht von Hand pflegen.
4. Mit `python3 pruefen.py` prüfen. Das Skript liest die aufbereiteten Daten über `node src/materia/daten.cjs` und benötigt keinen Internetzugang. Es prüft IDs, Basiswerte, BLS-Codes, Klimafaktoren, Tabellenzuordnung und Übereinstimmung von CSV und Register. Es rechnet die vier Rezepte separat nach. Es kontrolliert weder die Erreichbarkeit externer Seiten noch die inhaltliche Richtigkeit neuer Eingaben gegen die Originalquellen.
5. Mit `npm run build` neu bauen und mit `npm test` die Berechnung, die Oberfläche und die erzeugten Dateien prüfen. Die Tests verwenden einen vereinfachten DOM-Ersatz, kontrollieren u. a. Pareto-Gleichstände, fehlende Werte, alle Profile, Aminosäuremuster und Umrechnungen. Zusätzlich in einem Browser blättern und die Diagramme testen.
6. Zusammenfassungen in README und Website, Standdatum, Produkttexte und Rechenbeispiele mitprüfen. Im Browser die Suche nach Cheddar, einen Vergleich bei 20 g Protein, eine Mahlzeit mit und ohne vollständige Klimadaten und den CSV-Export testen. Gemeinsam veröffentlichen und anschließend die [Live-Seite](https://foodie.engert.me/) öffnen.

### Kontrollwerte für die vier Beispiele

| Beispiel | Protein | Energie | Klimawert inklusive Ersatzwerte | Salz |
|---|---:|---:|---:|---:|
| Tofubrot | 19,2 g | 317 kcal | 197 g CO₂e | 1,79 g |
| Käsebrot | 16,6 g | 352 kcal | 327 g CO₂e | 1,37 g |
| Linsenpfanne | 29,4 g | 603 kcal | 205 g CO₂e | 0,18 g |
| Apfelmüsli | 18,9 g | 440 kcal | 184 g CO₂e | 0,13 g |

Ausgangsstand vor der ausführlichen Dokumentation · [GitHub-Revision 42baadd](https://github.com/bummsgeordy/Foodie/tree/42baaddac0e51f9bf138ae5c1a0e539ec7e397e1). Die Dokumentationsfassung ergänzt die Verweise auf der Website. Sie lässt die dort verwendeten Rechenwerte unverändert.


## Fleisch, Wurst und Fisch

Elf Lebensmittel, zusammen 28 BLS-Einträge. Portionsgrößen sind nachvollziehbare Einkaufsbeispiele, keine Verzehrempfehlungen oder statistischen Mittel. Bei Fisch und Fleisch zählt das essbare Gewicht. Zusätze wie Panade, Sauce und Bratöl werden separat eingegeben. Die erste Position jeder Gruppe bezeichnet die Einkaufsware. Die übrigen Einträge entsprechen ausdrücklich dem jeweiligen Garzustand, ohne zugerechnetes Öl.

Beispiel Hähnchenbrust · 150 g roh liefern nach BLS 34,875 g Protein. Für 110 g in der Pfanne gegart ergibt der eigene BLS-Eintrag 33,869 g. Ob beide Gewichte zur selben Portion gehören, lässt sich nur durch Wiegen feststellen. Zwischen den Datenbankeinträgen wird kein Garfaktor abgeleitet. Ist das Rohgewicht im Portionsrechner bekannt, ergibt sich die Umweltbilanz aus diesem Gewicht. Beim Übernehmen einer gegarten Zutat in eine eigene Mahlzeit bleibt der direkte Umweltwert offen. Für die Rezeptvergleiche dient durchgehend das Eingangsgewicht.

- 125 g Rinderhack × 9,2 kg CO₂e je kg ergeben 1.150 g CO₂e. Laut ifeu, Tab. 3, schwankt bereits konventionelles Rinderhack stark. Für gemischtes Hack gilt das Beispielszenario 50 % Rinderhack und 50 % Schweinefleisch im Durchschnitt, also (9,2 + 4,6) / 2 = 6,9. Die BLS-Zusammensetzung wird dadurch nicht verändert.
- Bei Rindersteak, Filet vom Schwein, Hähnchenteilen und Halloumi dient die jeweilige Oberkategorie als Ersatz. Bei Pute ist Hähnchen eine besonders unsichere Näherung. Bei Zuchtlachs dient Aquakultur als Ersatz. Für Kochschinken wird kein Faktor angesetzt.
- Bei einem Energiegehalt von null, etwa Jodsalz, entfällt die Kennzahl je 100 kcal. Für die Salzmenge der Rezepte wird wie für die übrigen Zutaten das aus Natrium berechnete Salzfeld des BLS verwendet.

## Rezeptvergleich

**Einkauf und Verbrauch, geprüft am 16.12.2026.** Für offene Zutaten wird die benötigte Menge durch die nutzbare Packungsmenge geteilt und auf volle Packungen aufgerundet. Beim Rezept entfallen abgehakte Zutaten nur im Einkauf. Die Auswahl gilt bis zum Neuladen und wird nicht gespeichert. Im Wochenbudget werden zunächst alle Vorkommen derselben Zutat über sieben Tage addiert. Beide Ansichten verwenden die Packungspreise in Cent oder den eigenen Grundpreis × Packungsmenge in kg. Der Wochenplan berechnet den verbrauchten Anteil direkt aus dem Packungspreis, die Rezepte mit Grundpreisen auf Cent je Kilogramm. Dadurch können Centabweichungen entstehen.

Im Curry hält der Tauschregler die Einlage bei 120 g konstant. Im Rezeptvergleich werden 150 g Hähnchenbrust, 160 g Tofu oder 110 g Ei eingesetzt. Bei der Umrechnung auf 600 kcal unterscheiden sich auch die Mengen der gemeinsamen Zutaten. Fehlende Faktoren heben sich nur dann aus einer absoluten Differenz heraus, wenn die fehlenden Zutaten samt Mengen übereinstimmen. Eine relative Veränderung der gesamten Mahlzeit setzt einen vollständigen Ausgangswert voraus.

Die Zutatenliste kombiniert für die ausgewählte Variante die gemeinsamen Zutaten mit der jeweiligen Einlage. Alle Ausgangsmengen in `menus` in [foodie.in](foodie.in) sind Gramm je Person. Die Mengen stammen aus Küchenbeispielen mit ähnlichem Geschmacksprofil. Es gab keine sensorische Prüfung. Es werden Produkte ohne tierische Zusätze bei den pflanzlichen Komponenten und Käse mit mikrobiellem Lab für vegetarische Zutaten angenommen.

1. Je Zutat Nährwert je 100 g × Gramm / 100 rechnen und ohne vorherige Rundung addieren. Reis, Granulat, Pasta und Linsen sind trocken gewogen. Dazu kommen Öl, Sauce, Gewürze und mitverzehrtes Salz. Reines Wasser für Koch- und Einweichvorgänge wird ausgelassen. Veränderte Nährstoffgehalte beim Garen sind nicht modelliert. Für die zweite Ansicht wird jede Menge mit 600 / kcal des Rezepts multipliziert.
2. Kosten ergeben sich aus Gramm × €/kg / 1.000. Alle Gerichte verwenden dieselben [Schätzpreise](QUELLEN.md#preisquellen) oder eigenen Eingaben wie die übrigen Ansichten. Die Portionszahl multipliziert die Zutatenmengen und den Verbrauchspreis. Energiekosten, Arbeitszeit und Verluste bleiben außen vor. Die Tabelle bleibt pro Person. Der Mahlzeitenrechner erhält eine Portion inklusive ihrer Grundpreise, auf 0,01 g gerundet.
3. Je Rezept summiert die Klimazeile die bekannten kg-CO₂e-Faktoren × Gramm / 1.000. Bei einem Stern sind die Teilbilanz und die verwendeten Ersatzwerte zu beachten. Die Masse der erfassten Zutaten geteilt durch die eingesetzte Masse beschreibt die Abdeckung. Bei Fläche, knappheitsgewichtetem Wasser, Phosphatgestein und Primärenergie ist der erfasste Anteil oft kleiner. Es werden die jeweiligen berücksichtigten Zutaten genannt. Direkte Vergleiche unterschiedlich abgedeckter Teilsummen können irreführen.
4. Eine unvollständige Nährstoffsumme im Rezeptvergleich erhält „≈“ und eine Angabe der fehlenden Zutaten. Spuren und unbekannte Werte werden nicht zu gemessenen Nullen. Bei der freien Mahlzeit bleibt der vollständige Wert offen. Zutaten ohne Klimafaktor werden namentlich genannt.
5. Die Menge tierischer Zutaten enthält Fisch, Fleisch, Käse und Eier, jeweils essbarer Anteil. Sie ist weder ein Maß für Tierleid noch für faire Arbeit. Zeitbedarf, gemeinsame Lieferketten und Fragen zur Herkunft stehen bei den Rezepten. Das Projekt vergibt keine sozialen oder medizinischen Gesamtnoten.

### Kontrollrechnung für den Rindfleischburger

Aus den erfassten Zutaten ergeben sich 70 × 0,7 + 160 × 0,2 + 45 × 0,8 + 25 × 0,4 + 20 × 0,2 + 8 × 3,3 + 125 × 9,2 = 1.307,4 g CO₂e. Senf, Salz und Pfeffer gehen in die Kosten und Nährwerte ein, für das Klima fehlen die Faktoren. Der Burger mit Kartoffelspalten hat im Modell rund 718 kcal und 35,7 g Protein. Für die 600-kcal-Ansicht wird jede Zutat mit 600 / 718,062 multipliziert.


## Grundpreise und Portionskosten

Die [Preise und Quellen](https://foodie.engert.me/alltag-preise.html) mit Recherchedatum 12. Dezember 2026 (Tempeh am 13. Dezember) sind als `priceBook` in [foodie.in](foodie.in) hinterlegt. Das [Preisverzeichnis](QUELLEN.md#preisquellen) enthält die Packungsbeispiele und alle abgeleiteten Preise. Dieser Querschnitt verschiedener Produkte, Marken, Regionen und Angebotsarten kann keine Filialpreise vorhersagen.

1. 99 Belege enthalten Cent und nutzbare Gramm bzw. Milliliter. Der Grundpreis in Cent je kg oder Liter wird als `round(Cent × 1.000 / Menge)` berechnet. Beispiel Rinderhack mit 6,29 € für 500 g ergibt 12,58 €/kg, für 125 g rund 1,57 €.
2. Für Konserven gilt bei Abtropfen der essbare Anteil, bei stückigen Tomaten der gesamte Inhalt. Die Annahmen für Stückware und Dichten stehen jeweils am Produkt. Milch und ähnliche Drinks mit Nährwerten je 100 g verwenden näherungsweise 1 kg je Liter. Bei vly ist die Basis bereits 100 ml. Für 500 ml Rapsöl sind 460 g angesetzt.
3. Für 17 gegarte Einträge zu Fleisch und Fisch gilt der im Preisverzeichnis festgehaltene Gewichtsquotient. Diese Umrechnungsbeispiele sind unabhängig von der gemeinsamen Portionsmasse. Das ist eine Annahme für den Preis, keine gemessene Ausbeute. Aus 100 g Trockenware rechnen wir nach [USDA, SR28, Tab. 22](https://www.ars.usda.gov/ARSUserFiles/80400535/DATA/SR/sr28/sr28_doc.pdf#page=98) mit 210 g gekochten Kichererbsen, 240 g Kidneybohnen oder 270 g Linsen. Die Faktoren betreffen nur die Preise. `Grundpreis gegart = Grundpreis roh × Ausgangsgewicht / Gargewicht`, wiederum auf Cent gerundet. Bei einem tatsächlich eingegebenen Rohgewicht unter „Fleisch & Fisch“ gilt in der Einkaufsbilanz der Preis dieser Rohmenge. Umwelt- und Nährwertdaten bleiben unabhängig von den Preisannahmen.
4. Eine eigene Eingabe überschreibt den Preis dieser Zutat. Änderungen am Ausgangsprodukt verändern auch abgeleitete Preise, solange dafür keine eigene Eingabe vorliegt. Ein leeres Feld stellt beim Verlassen die Berechnung wieder her. Standardmäßig entfallen die Änderungen beim Neuladen. Nach ausdrücklicher Auswahl speichert Foodie eigene Grundpreise, Portionsgrößen im Finder, die aktuelle eigene Mahlzeit und drei Zutatenpaare samt Mengen im lokalen Browserspeicher. Ausschalten entfernt den Eintrag. Die optionale Speicherung im Bedarfsrechner ist davon unabhängig. Die Eingaben im Gewichtsmodell bleiben ungespeichert. Der statische Datensatz in [daten.csv](daten.csv) enthält stets die Schätzpreise. Der CSV-Export im Browser berücksichtigt und kennzeichnet eigene Werte.
5. Gerichte und Mahlzeiten summieren `Grundpreis × Menge / 1.000` ohne Zwischenrundung der Zutatenkosten. Bei einem Proteinvergleich mit Ziel T in g betragen die Kosten `G × T / (10 × P)`. Für Zutaten ohne Protein entfällt der Quotient. Sortiert wird vor der Rundung der Anzeige.

## Portionsvergleich

[Zur Ansicht](https://foodie.engert.me/vergleichen-portionen.html) · [Quellen und Zuordnungen](QUELLEN.md#portionsvergleich)

Die Vergleichsgruppe legt die Bezugsmasse fest. Nur innerhalb einer Gruppe lässt sich der Preis oder die Umweltbelastung je Portion direkt vergleichen. Die Voreinstellungen sind Beispiele, keine Verzehrempfehlungen. Bei der Auswahl orientieren wir uns unter anderem an den DGE-Orientierungswerten für gesunde Erwachsene. Die Übertragung der Portionsmengen auf verwandte Zutaten und die angebotenen Varianten sind redaktionelle Entscheidungen.

| Gruppe | Vergleichsmenge | Bezug |
|---|---:|---|
| [Hauptzutaten](https://foodie.engert.me/vergleichen-portionen.html#haupt) | 120 g | Jeweils vor dem Braten wiegen, bei Fleisch und Fisch roh, bei Tofu, Tempeh und Seitan wie gekauft. Beim Ei zählt der Anteil ohne Schale. |
| [Brotbelag](https://foodie.engert.me/vergleichen-portionen.html#brot) | 30 g | Ein Belag pro Scheibe. Die Werte gelten für den Belag allein, ohne Brot oder Butter. |
| [Hülsenfrüchte · gegart](https://foodie.engert.me/vergleichen-portionen.html#huelsen) | 125 g | Essfertig gewogen, selbst gekocht oder aus der Dose abgetropft. Trockene Ware hat eine eigene Gruppe. |
| [Nüsse & Kerne](https://foodie.engert.me/vergleichen-portionen.html#knabb) | 25 g | Eine kleine Handvoll ohne Schale. Die 100-g-Spalte zeigt die Zusammensetzung. Für den Verzehr gilt die kleinere Vergleichsportion. |
| [Joghurt, Quark & Skyr](https://foodie.engert.me/vergleichen-portionen.html#bowl) | 150 g | Ein Becher oder eine kleine Schale, jeweils pur und ohne Toppings. |
| [Milch & Pflanzendrinks](https://foodie.engert.me/vergleichen-portionen.html#getr) | 250 g | Gleiche Getränkemasse für alle Sorten. 250 g entsprechen ungefähr einem Glas. Alle Nährwerte beziehen sich hier auf Gramm. |
| [Reis, Nudeln & Bulgur](https://foodie.engert.me/vergleichen-portionen.html#beil) | 75 g | Alle Beilagen werden trocken abgewogen. Je nach Wasseraufnahme unterscheiden sich die gekochten Mengen. |
| [Hülsenfrüchte · trocken](https://foodie.engert.me/vergleichen-portionen.html#trocken) | 60 g | Getrocknete Hülsenfrüchte vor Einweichen und Kochen. Im Vergleich „Hülsenfrüchte · gegart“ gilt das Gewicht nach dem Kochen. |
| [Gemüse](https://foodie.engert.me/vergleichen-portionen.html#gruen) | 110 g | Essbarer Anteil vor dem Garen. Gemüse dient hier als Beilage. Auch ein gutes Verhältnis pro 100 kcal kann mit wenig Protein je Portion einhergehen. |

Räuchertofu kann sowohl eine Hauptzutat mit 120 g als auch ein Belag mit 30 g sein. Gleiches gilt für weitere Mehrfachverwendungen in der Übersicht. Bei der Auswahl einer Gruppe gilt deren Menge, im allgemeinen Datensatz die Beispielmenge für die primäre Verwendung. Mengen im Rezept und ausdrücklich gewählte Mengen bleiben davon unabhängig. Die 100-g- und die 100-kcal-Spalte bleiben bei einer Portionsänderung unverändert.

### Protein

Die neun Verhältnisse entsprechen dem Abschnitt zur Proteinqualität. Die dunkel markierte Linie steht für 100 %. Der AAS ist das Minimum der Verhältnisse in Prozent, ohne Kappung und ohne Korrektur der ilealen Verdaulichkeit. Für das Aminosäuremuster von Tempeh gilt USDA 174272 mit 20,29 g Protein und 0,368 g Methionin plus Cystin je 100 g. Cystin steht in der gemeinsamen Spalte für Cystein. Die schwefelhaltigen Aminosäuren erreichen rund 79 % des Referenzmusters und bilden hier das Minimum. Fehlt ein Profil, bleibt die Spalte offen. Die [Quellen zu Tempeh](QUELLEN.md) erläutern, warum im Kochbuch für die Nährwerte das Schweizer Profil mit verfügbaren Kohlenhydraten verwendet wird.

### Umwelt

Beim Umweltvergleich pro Portion stammen die 51 verwendbaren Zuordnungen aus [AGRIBALYSE® 4.0](https://www.data.gouv.fr/datasets/agribalyse-4). Die fünf Wirkungen werden getrennt angezeigt. Die übrigen elf findest du unter [Vom Acker bis zur Küche](https://foodie.engert.me/umwelt.html#chain). Ein Klima-Rang ist keine Gesamtnote. Ernährung, Arbeitsbedingungen und Tierwohl bleiben eigene Fragen. Für Skyr und körnigen Frischkäse fehlen französische Modelle. Bei Dosenlinsen, Magerquark und Sojajoghurt ist nur ein entfernt verwandtes Beispiel im Detail sichtbar. Diese drei Beispiele liefern keine Vergleichsmengen, Rangplätze oder exportierten Umweltzahlen für Frankreich.

Mit Masse M in g gelten die folgenden Umrechnungen aus dem jeweiligen Wert je kg. Alle Umrechnungen verwenden die ausgewählten Lebensmittelmodelle einschließlich ihrer Zubereitungsannahmen. Das französische Modell kann vom Rohzustand für die Nährwerte abweichen. Beispielsweise enthält die Modellkette für Tofu bereits Erwärmen in der Mikrowelle und für Seitan eine Pfannenzubereitung. Keine Addition mit ifeu, keine Aussage über eine konkrete Marke oder Küche.

| Indikator | Ausgangseinheit je kg | Wert je Portion |
|---|---|---|
| Überdüngung von Meeren | kg N-Äq. | M × Faktor in g N-Äq. |
| Treibhausgase | kg CO₂e | M × Klimafaktor in g CO₂e |
| Wasser | m³ depriv. | M × Wasserindikator in knappheitsgewichteten l-Äquivalenten |
| Nicht erneuerbare Energieressourcen | MJ | M × Faktor / 1.000 in MJ |
| Eutrophierung von Süßwasser | kg P-Äq. | M × Faktor × 1.000 in mg P-Äq. |

Beispiel für 120 g Tofu natur · rund 126 g CO₂e, 27,2 l Wasser-Äquivalente, 3,31 MJ, 23,9 mg Phosphor-Äquivalente im Süßwasser und 0,38 g Stickstoff-Äquivalente im Meer. Der direkte Tausch rechnet „stattdessen“ minus „bisher“. Prozentänderungen beziehen sich auf das erste Lebensmittel. Sortiert wird nach ungerundeten Zahlen, fehlende Werte erscheinen zuletzt. Der [DQR](QUELLEN.md#portionsvergleich) wird unabhängig von der Passung der Modellzuordnung angezeigt.

### Diagramme für gleiche Proteinmengen

Die beiden Kurvenfelder bleiben linear und starten im Ursprung. Der Energieanstieg je Gramm Protein ist E / P in kcal, der Klimaanstieg 100 × C / P in g CO₂e. Die maximale sichtbare Proteinmenge X multipliziert mit dem größten sichtbaren Anstieg bestimmt den höchsten Endpunkt. Die y-Achse lässt darüber mindestens 7,5 % Luft und rundet auf vier bis sechs passende Teilintervalle. Die Klimagrafik wechselt ab 1.000 g am höchsten Endpunkt zu kg. Beim Ausblenden eines Ausreißers ändern sich beide Skalen. Die Ergebniskarten bleiben verfügbar.

Die Automatik wählt eine zur Zielmenge passende Obergrenze. Bei festen Bereichen ist die x-Achse unabhängig vom Schieberegler. Fehlende Klimawerte erzeugen keine Linie. Die berechneten Mengen zum Erreichen eines Proteinziels können weit über typischen Portionen liegen.

## Interaktive Grafiken und Gewichtsabnahme · 13. Dezember 2026

Die 19 Grafiken verwenden dieselben Datensätze, Preisänderungen, Portionsgruppen und Rechenfunktionen wie die übrigen Seiten. Die Miniaturen illustrieren die Startbeispiele in vereinfachter Form. Die Detailansicht zeigt die genauen Werte der aktuellen Auswahl. Ein Gruppenwechsel lädt passende Mengen. Vergleiche gleicher Proteinmengen sind Rechenbeispiele. Änderungen werden vor dem Runden berechnet.

- **Vergleichen** · Beim Rangvergleich zählt die Reihenfolge. Auf der Pareto-Grenze liegt eine Zutat, wenn es in der Gruppe keine andere mit höchstens dem gleichen Preis und mindestens ebenso viel Protein gibt, die in mindestens einem Merkmal strikt besser ist. Bei Gleichstand bleiben alle gleichwertigen Optionen erhalten. „Was ist dir wichtig?“ beginnt bei Hauptzutaten mit 100 g. Protein, Preis, Klimawirkung und Energie beziehen sich auf die eingestellte Masse. Die fünfte Rangliste bezieht sich immer auf 100 kcal.
- **Eine Zutat tauschen** · Grün steht für mehr Protein, mehr Ballaststoffe, einen höheren Aminosäurenscore sowie weniger Energie, Kosten, Salz und Umweltbelastung. Die Farbintensität nimmt linear mit dem Betrag der Änderung geteilt durch den größeren der beiden Werte zu. Der Tausch in die Gegenrichtung erhält eine einheitliche orange Markierung. Gleiche oder fehlende Werte bleiben grau. Die Farbe ist eine Orientierung für das jeweilige Ziel und keine gesundheitliche Gesamtbewertung.
- **Brot und Snacks** · Pro Belag gelten standardmäßig 30 g ohne Brot. Ein gefülltes Feld steht für ein Gramm Protein. Preis und Energie haben je eine eigene Skala von null bis zum höchsten Wert aller Beläge. Die Spiegelbalken haben pro Zeile eine gemeinsame Skala. Fixierte Snacks stehen vor den übrigen sortierten Kacheln.
- **Gerichte** · Die gemeinsame Bezugsgröße ist eine Rezeptportion oder eine auf 600 kcal skalierte Menge. Jedes Gericht zeigt Preis, Energie und Protein für die drei Varianten. Pro Kennzahl gilt für alle fünf Gerichte dieselbe Skala ab null. Eine zusätzliche Zeile lässt sich einblenden. Im Wasserfall verändert der Regler danach nur den Beitrag der gewählten Zutat. Wo Angaben fehlen, werden Teilsummen markiert und Differenzen unterdrückt. Die relative Änderung beträgt 100 × (neu − alt) / alt bei einem Ausgangswert ab 0,01 in der jeweiligen Einheit.
- **Nährstoffe** · Für die Mischung werden die Aminosäuremengen der trockenen Zutaten addiert und auf ihr gemeinsames Protein bezogen. Die Getränkegläser vergleichen gleiches Gewicht. Die parallelen Balken verwenden für beide Nährstoffe dieselbe Skala in Gramm.
- **Umwelt** · Die Umweltvergleiche beruhen auf AGRIBALYSE, die Phasenmatrix separat auf dem deutschen Warenkorb des UBA. Flächen sind proportional zum Indikator. Der DQR läuft von 1 bis 5. Der Hinweis ab 3 ist eine redaktionelle Orientierung.

Bei der Brotzeit ergeben 120 g Proteinquelle, 120 g Roggenvollkornbrot, 150 g Gemüse und 10 g Rapsöl genau 400 g. Jedes entfernte Gramm Brot wird durch ein Gramm Gemüse ersetzt. Die gestapelten Balken entsprechen Gewichtsanteilen, die grünen Einzelbalken der Energie je Teller. Energiedichte = kcal / 400 g. Proteindichte = 100 × Protein in g / kcal. Das Getränk zählt separat zur Tagesbilanz. Die Beispielrechnung zum Wasserwechsel multipliziert die Etikettangabe mit der Trinkmenge und teilt durch 100. Sie erlaubt keine Prognose des Gewichtsverlaufs.

Die glykämische Last ist der glykämische Index multipliziert mit den Gramm verfügbaren Kohlenhydraten pro Portion und geteilt durch 100. Die sieben GI-Werte sind Literaturmittel für die genannte Zubereitung. Für die GL werden die verfügbaren Kohlenhydrate der zugeordneten BLS-Einträge aus der gewählten Masse geschätzt. Die Gewichte von Reis, Vollkornnudeln und Flocken gelten vor dem Kochen in Wasser, bei Konserven abgetropft. Die Schätzung setzt bei der Zubereitung gleichbleibende Kohlenhydratmengen voraus. Die GL-Balken zeigen ganze und halbe Portion auf derselben Skala für das gewählte Lebensmittel. Beim Wechsel des Lebensmittels ändert sich das Maximum. Die GI-Balken beziehen sich immer auf Glukose = 100. Der Ballaststoffvergleich nutzt je 60 g Brot oder Brötchen, 75 g trockene Beilage, 125 g gegarte oder abgetropfte Hülsenfrüchte, 25 g Nüsse oder 150 g rohes Gemüse. Die Skala beider Balken beginnt bei null. Ihr Maximum ist der größere Ballaststoffwert in Gramm, auf ganze Gramm aufgerundet und mindestens 8 g. Die verlinkten Empfehlungen und Übersichtsarbeiten stehen auf der [Seite zur Gewichtsabnahme](https://foodie.engert.me/abnehmen.html).


### Tägliche Energiebilanz

- Pro ausgewählter Maßnahme gilt die Differenz zwischen ursprünglicher und neuer Energieaufnahme. Die Brotzeit ersetzt nur Brot durch Gemüse. Auf beiden Tellern ist die Proteinquelle gleich. Getränke werden durch Wasser ersetzt, beim Cappuccino bleibt der Espresso. Beim Ballaststoffvergleich geht der Tausch vom ersten zum zweiten Lebensmittel. Zusätzliche Energie verringert die Ersparnis.
- Beim direkten Einstieg in die Wochenbilanz ist das Getränk ausgewählt. Wer zuerst eine einzelne Änderung aus einem Rechner übernimmt, startet mit dieser Änderung allein. Für jede ausgewählte Änderung multipliziert Foodie die ungerundete Differenz pro Portion mit der jeweiligen Zahl an Tagen. Die Summe geteilt durch sieben ergibt den Tagesdurchschnitt. Die gemeinsame Tageswahl setzt alle Einzelhäufigkeiten, die danach einzeln geändert werden können. Beim Übernehmen einer Änderung bleiben zuvor gesetzte Häkchen erhalten. Der Ballaststoffvergleich lässt sich für eine weitere Mahlzeit hinzufügen. Der GI liefert keinen eigenständigen Kalorieneffekt. Eine eigene Eingabe ersetzt die Summe. Die vier Szenarien sind einzeln als Ausgangspunkt für die Wochenbilanz wählbar.
- Die ungerundete Differenz pro Tag wird mit 7, 30 oder 365 multipliziert. Für die Beispiele sind das täglich 102,6 kcal bei 60 g Tomaten anstelle von 60 g Roggenvollkornbrot, 66 oder 132 kcal für 100 oder 200 ml weniger Vollmilch im Kaffee und 168 kcal für zwei Gläser Cola à 200 ml.
- Bilanz und Beispiele zeigen standardmäßig Kilokalorien und den rechnerischen Energiegegenwert in Fettgewebe (7.700 kcal/kg). Alternativ sind nur Kilokalorien oder zusätzlich das Äquivalent in reinem Fett (9.440 kcal/kg) wählbar. Bei höherer Energieaufnahme zeigt die Bilanz den Gegenwert der zusätzlichen Energie. Die Werte sind keine Vorhersage des Gewichts oder der tatsächlichen Fettabnahme. Die Aufnahme kann weiterhin über dem Bedarf liegen. Veränderte Körperzusammensetzung, Appetit, Aktivität und Energieverbrauch werden nicht modelliert.

### Was zeigen die Herz-Kreislauf-Grafiken?

Die [KHK-Grafik](https://foodie.engert.me/grundlagen-wirkung.html) zeigt 87/502 und 111/500 als Anteile auf zwei gleich langen Skalen von 0 bis 100 %. Differenz der ungerundeten Anteile rund 4,9 Prozentpunkte. Relativer Unterschied bezogen auf 111/500 rund 22 %. Die zeitabhängige Analyse aus der Veröffentlichung steht getrennt im Erklärungstext.

Die [Blutdruckgrafik](https://foodie.engert.me/grundlagen-wirkung.html#blutdruck) verwendet eine Achse von −6 bis 0 mmHg. Der Punkt beschreibt den gepoolten mittleren Unterschied. Die Linie zeigt das 95-%-Konfidenzintervall, keinen Bereich zu erwartender individueller Werte. Die [Quellen](QUELLEN.md#herz-und-gefäße) dokumentieren beide Vergleiche.

### Gleiche Kalorien, mehr auf dem Teller

Die Tagesmenüs sind ein Rechenbeispiel unabhängig von der persönlichen Bilanz. Für eine 40-jährige Frau mit 70 kg gilt nach der [DGE](https://www.dge.de/gesunde-ernaehrung/faq/energiezufuhr/) ein geschätzter Ruheenergieverbrauch von (0,047 × 70 − 0,01452 × 40 + 3,21) × 239 ≈ 1.415 kcal pro Tag. Bei überwiegend sitzender Tätigkeit ergibt sich mit PAL 1,5 aus dem ungerundeten Wert ein Tagesbedarf von rund 2.122 kcal. Dieser Wert dient dem Vergleich bei Gewichtserhalt.

Die Mahlzeiten liefern paarweise gerundet 540, 713, 222 und 647 kcal, jeweils einschließlich Getränken. Für das Mittagessen mit 150 g gekochten Kidneybohnen nutze ich nach der Energiekorrektur 325 g Kartoffeln, 120 g Paprika, 20 g Rapsöl und 105 g Magerquark. Damit stimmen gerundete Energie und Gesamtgewicht des Beispiels weiterhin. Energiedichte und Küchenvolumen beziehen sich allein auf die Speisen. Wir summieren je Zutat die Grammzahl geteilt durch die angenommene [Dichte in g/ml](QUELLEN.md#tagesvergleich). Das ergibt rund 1,15 und 2,93 Liter. Die beiden Balken nutzen dieselbe lineare Skala ab null. Die größere Portion der gewählten Ansicht entspricht der vollen Balkenlänge. Die Verhältnisse ergeben sich aus den ungerundeten Werten.

Für die KI-generierten Bilder dienten die Zutatenmengen und typische Geschirrgrößen als Orientierung. Frühstücks- und Mittagsschüsseln haben im Bildentwurf etwa 16 bzw. 19 cm Durchmesser, Snack- und Abendteller etwa 19 bzw. 24 cm. Die Tagesansicht verwendet die Einzelmotive als Vorlage. Proportionen, Stückzahlen und Füllstände können abweichen. Maßgeblich für den Vergleich sind die berechneten Werte und die Balken. Aus den Volumina lässt sich weder die Füllung des Magens noch die Dauer der Sättigung berechnen.

## Zusätzliche Daten und Vergleiche · 13. Dezember 2026

97 Lebensmittel sind über ihren eindeutigen Code mit dem [BLS 4.0](https://blsdb.de/download) verknüpft. Die Zuordnung wurde gegen die deutsche XLSX-Datei abgeglichen. Der optionale Rohdatenvergleich mit [bls.py](bls.py) benötigt openpyxl und den Pfad zur entpackten BLS-Datendatei als Argument. Mit `python3 bls.py PFAD_ZUR_DATEI.xlsx --pruefen` lassen sich alle 138 Originalfelder je Lebensmittel mit Messstatus und Herkunft gegen den Rohdatenauszug prüfen. Die [Korrekturen von August 2026](src/materia/DATEN.md) werden erst beim Auslesen angewendet. EPA und DHA werden aus F20:5CN3 bzw. F22:6CN3 mit dem Faktor 1.000 von g auf mg pro 100 g umgerechnet. 80 bzw. 78 Angaben sind numerisch. Die beiden Methodenspalten in der CSV geben die jeweilige BLS-Herkunft an. Hinzu kommen Vitamin C sowie einfach und mehrfach ungesättigte Fettsäuren. Für generisches Tempeh nutzt Foodie für diese drei Werte [USDA SR Legacy 174272](https://fdc.nal.usda.gov/download-datasets/).

**Messgrenzen.** TR steht für Spuren, LOD für die Nachweisgrenze, LOQ für die Bestimmungsgrenze. Bei diesen Zeichen oder fehlenden Angaben bleibt der Zahlenwert offen. Dies betrifft auch Jod und B₁₂. Selen und Cholin sind in dieser BLS-Fassung nicht als eigene Komponenten ausgewiesen. Werte für andere Lebensmittel oder Marken werden nicht stillschweigend übertragen. Bei 21 Handelsprodukten bleibt es bei der jeweiligen Deklaration. Fehlende Angaben wie Salz unter 0,01 g bei der Linsenpasta können als Hinweis angegeben sein. Der Angebots- und Preisbeleg kann von der Nährwertquelle abweichen.

**Balken auf der Startseite.** Pro Zeile vergleichen wir die geänderten Zutaten der Ausgangsportion, des halben und des vollständigen Tauschs. Wir multiplizieren die Zutatenmenge mit dem jeweiligen Gehalt je Gramm. Die halbe Variante liegt in der Mitte der beiden Endwerte. Jede Zeile beginnt bei null und ihr größster Wert füllt die Balkenbreite. Deshalb lassen sich nur Balken derselben Zeile miteinander vergleichen. Auch ein großer relativer Unterschied kann eine kleine absolute Menge betreffen. Die Detailtabelle bezieht sich auf das ganze Gericht. Beim Currypulver fehlt der Ballaststoffwert, deshalb bleibt die Gesamtsumme dafür offen. Das Pulver ist in beiden Rezepten gleich dosiert.

**Brotbelag.** Für den Tausch zwischen Gouda und Hummus verwenden Startseite, Schieberegler und der direkte Tausch für beide Seiten die französischen AGRIBALYSE-Daten. Der [Brotvergleich](https://foodie.engert.me/vergleichen-grafiken.html#belag) verwendet für alle sieben Beläge dieselbe französische Datenbasis. In der Einstellung „Gleich viel Protein“ ergibt sich die rechte Menge aus der linken Menge mal dem Verhältnis der Eiweißgehalte je 100 g (links geteilt durch rechts). Für beide Seiten gelten dann diese Mengen in allen Zeilen. Die deutschen ifeu-Werte bleiben separat abrufbar. Wenn auf einer Seite ein Wert fehlt, gibt es in der betroffenen Zeile keine Vergleichsbalken. Bei 30 g Belag beträgt die Änderung für den halben Tausch 0,015 kg × (1,11 − 6,37) kg CO₂e/kg = −0,0789 kg CO₂e, für den ganzen −0,1578 kg CO₂e. Der knappheitsgewichtete Wasserindikator steigt im selben Modell (0,861 auf 1,27 m³ depriv./kg). Das ist eine regionale Wirkungsabschätzung. Sie erlaubt keine Aussage über die im Haushalt verbrauchten Liter. [Datensätze und Grenzen](QUELLEN.md#einstieg-und-brotbelag)

**Mahlzeiten.** Der Tauschregler interpoliert die beiden angegebenen Einsatzmengen. Für die Hälfte werden z. B. 55 g rohes Hack und 22,5 g trockenes Sojagranulat verwendet. Die gemeinsamen Bestandteile bleiben unverändert. Auf der Startseite und unter „Kleine Veränderungen“ gilt für den Tausch die Summe der Mengenänderungen in kg multipliziert mit den jeweiligen Klimafaktoren. Bei unveränderter Menge fällt ein Beitrag aus der Differenz heraus. Fehlt bei einer geänderten Menge ein Klimafaktor, bleiben Richtung und Höhe der Klimaänderung offen. Eine vollständige Klimasumme für die Mahlzeit folgt daraus nicht. Die Liste skaliert alle Zutaten der Mischung mit der Portionszahl. Die Wochenbilanz rechnet separat mit der gewählten Häufigkeit. Kostenänderungen unter einem halben Cent werden als Unterschied unter einem Cent angezeigt. Die neuen Nährstoff- und Tagesvergleiche bilden nur vollständige Summen. Die Farbrichtung beschreibt die betrachtete Eigenschaft ohne individuelle Bedarfsprüfung. Für die Budgetrechnung werden alle Mengen einer Woche je Zutat summiert und auf die nächste ganze Packung aufgerundet. Modellpreis der Packung minus anteiliger Verbrauch ergibt den Restwert. Es handelt sich um Beispieltage ohne garantierte Nährstoffdeckung.

**Protein.** Der freiwillige Rechner trennt DGE-Referenzwerte, die Sportspanne, die Diskussion zur aktiven Gewichtsabnahme sowie die Orientierung von ESPEN unter Adipositasmedikation. Von BMI 25 bis unter 30 bleibt der allgemeine Eiweißvergleich offen. Ab BMI 30 bis einschließlich 60 zeigt Foodie wie der Atlas ein Beispiel mit [Robinson-Gewicht](https://pubmed.ncbi.nlm.nih.gov/6869387/) plus [40 % des Mehrgewichts](https://www.omnicalculator.com/health/adjusted-weight). Nur die altersabhängigen Faktoren stammen aus den [Referenzwerten](https://www.dge.de/wissenschaft/referenzwerte/protein/). Die Kombination ist eine Modellannahme. Sie geht nicht als Ziel in die Tagesplanung ein. Bei vorwiegend muskelbedingtem Mehrgewicht oder Medikamenten zur Gewichtsabnahme entfällt das Beispiel. Bei BMI unter 18,5, ab 65 Jahren unter 20 sowie über 60 pausieren persönliche Ziele. Unter 16 erfolgt ein besonderer Hinweis zum [Kostaufbau](https://www.nice.org.uk/guidance/cg32/chapter/Recommendations). Ab 65 dient die Sportspanne ausschließlich zur Einordnung. Für das ESPEN-Beispiel gilt Gewicht bei BMI 25 plus 25 % des darüberliegenden Gewichts. Die Grenzen des Rechners sind redaktionelle Einschränkungen. Der Rechner diagnostiziert keine Erkrankung. Eine aktive Auswahl medizinischer Besonderheiten unterbindet die Ausgabe. Die unterschiedlichen Fachquellen stehen unter [Eiweißbedarf](https://foodie.engert.me/grundlagen-eiweiss.html).

**Gewichtsdynamik.** Die kcal-Bilanz verwendet die ausgewählten Tage geteilt durch sieben. Eigene Tageswerte ersetzen die Maßnahmen. Das optionale Energieäquivalent ist eine lineare Umrechnung. Das Gewichtsmodell startet mit einem eigenen Beispielwert von 200 kcal pro Tag. Wer die Wochenbilanz übernimmt, setzt deren Tagesdurchschnitt ein. Der direkte Weg aus dem Getränkerechner rechnet mit einem täglichen Tausch. Spätere Änderungen der Bilanz werden erst durch erneute Übernahme wirksam. Getrennt davon verwendet Foodie die gerundeten Modellpunkte aus [Hall et al. 2011](https://pubmed.ncbi.nlm.nih.gov/21872751/), Zusammenfassung der Kernaussagen. Bei stabiler Ausgangslage entsprechen 100 kJ dauerhaft veränderter Energiezufuhr pro Tag langfristig etwa 1 kg verändertem Körpergewicht für einen durchschnittlichen Erwachsenen mit Übergewicht. Davon nach einem Jahr etwa 50 %, nach drei Jahren etwa 95 %. Beispiel bei 200 kcal weniger pro Tag ergeben sich 200 × 4,184 / 100 × 0,5 ≈ 4,2 kg nach einem Jahr. Die Anzeigegrenze von 500 kcal ist eine konservative Produktentscheidung. Es gibt keine persönliche Gewichtsprognose oder Simulation der Medikamentenwirkung. Der [NIH Body Weight Planner](https://www.niddk.nih.gov/health-information/weight-management/body-weight-planner/) bietet ein umfassenderes Modell.

## Nährstoffquellen und günstige Mahlzeiten

Die Nährstoffquellen verwenden dieselben BLS-, Produkt- und Tempeh-Daten wie der Lebensmittelvergleich. Die Auswahl der Beispiele ist redaktionell. Bei Kohlenhydraten sind stärkehaltige Beispiele nach der glykämischen Last je üblicher Portion und dann nach Ballaststoffen sortiert, bei Eiweiß nach dem Aminosäurenprofil. Die [Herleitung und Beispielwerte](src/qualitaet.md) erläutern diese Reihenfolge. Die 100-g-Ansicht verändert die Portionsangaben für GL und Kombinationen nicht. Beispiele ohne geeignete Vergleichsdaten erscheinen separat. Für andere Nährstoffe stehen beim Aufruf aller Lebensmittel höhere Gehalte der gewählten Menge zuerst, fehlende Werte zuletzt. Flüssigkeiten mit Deklaration in Millilitern bleiben als solche ausgewiesen. Für Lebensmittel mit Gewichtsangabe erfolgt keine Umrechnung von Gramm in Milliliter. Ein Balken mit voller Länge steht für das Maximum der ausgewählten Daten, nicht für den Tagesbedarf.

Die Tagesplanung kombiniert je drei Vorschläge für Frühstück, Mittag- und Abendessen. Mengen gelten für eine Person und einen Tag. Einkaufsmengen werden nach Lebensmittelnummer gebündelt und mit Personen und Tagen multipliziert. Kosten in Euro ergeben sich aus Gramm mal Grundpreis je kg geteilt durch 1.000. Die Summe wird erst nach der Multiplikation gerundet. Für den Klimawert in Gramm CO₂e wird die Zutatenmenge in Gramm mit dem ifeu-Faktor in kg CO₂e je kg multipliziert. Bei fehlendem Faktor bleibt die Gesamtsumme offen. Auch Schätzwerte mit Ersatzlebensmittel sind gekennzeichnet. Die erste Auswahl und die 6 € sind Beispiele, kein Mindestbudget, kein Warenkorb in ganzen Packungen und kein individueller Speiseplan.

## Energiebedarf und Bewegung

Nach der [DGE](https://www.dge.de/gesunde-ernaehrung/faq/energiezufuhr/) berechnet sich der Ruheenergieverbrauch für Frauen aus (0,047 × Gewicht in kg − 0,01452 × Alter in Jahren + 3,21) × 239 in kcal pro Tag. Für Männer kommen in der Klammer 1,009 dazu. Der Ruhewert wird vor dem Runden mit dem Aktivitätsfaktor 1,4, 1,6, 1,8 oder 2,1 multipliziert. Wie im Nährstoffatlas berücksichtigt die gewählte Aktivität Beruf, Wege, Freizeit und Sport zusammen. Die Wochenstunden werden nicht zusätzlich auf die Energie aufgeschlagen. Die voreingestellten 40 Jahre, 70 kg, 175 cm, männlich und überwiegend sitzend sind ein Rechenbeispiel. Die Größe dient der Gewichtseinordnung. Die Tagesenergie wird auf zehn kcal gerundet.

[Foodie](erweiterung.js) übersetzt die Referenzgruppe in die Codierung des Nährstoffatlas und verwendet das gemeinsame Materia-Tagesmodell. Bei mehr als fünf Stunden Training pro Woche zeigt Foodie für gesunde, normalgewichtige Erwachsene von 19 bis 64 Jahren den [Sportbereich der DGE](https://www.dge.de/presse/meldungen/2020/positionspapier-zur-proteinzufuhr-im-sport/) von 1,2 bis 2,0 g/kg je Tag. Genau fünf Stunden zählen noch zum normalen Bereich. Die getrennte Erfassung zusätzlicher Trainingskalorien im Atlas ist hier nicht nötig. Für ältere Profile mit früherem PAL-Zuschlag entfällt der Zuschlag. Foodie bittet um erneute Prüfung der Aktivitätswahl.

Bei Typ-2-Diabetes allein bleibt der geschätzte Verbrauch als Rechenbeispiel sichtbar. Foodie überträgt in diesem Fall keine persönlichen Ziele. Bei Schwangerschaft, Stillzeit, Nierenkrankheit, Sarkopenie, Magenverkleinerung, Magenbypass, gestörter Nährstoffaufnahme oder sonstigem besonderen Bedarf entfällt auch diese Schätzung. Das sind vorsorgliche Grenzen dieses Rechners. Sie sind keine Diagnose. Zur Einordnung bei chronischer Nierenkrankheit siehe [KDIGO 2024, Abschnitt 3.3.1](https://kdigo.org/wp-content/uploads/2024/03/KDIGO-2024-CKD-Guideline.pdf#page=93). Gesundheitsangaben werden weder exportiert noch im Browserprofil gespeichert. Geprüft am 23.12.2026. Erneut prüfen bei Änderungen an DGE-Empfehlungen, Atlas oder Materia.

Foodie und Nährstoffatlas verwenden dieselbe Energieformel in Materia. Der Atlas nimmt 19 bis 95 Jahre, 130 bis 220 cm und 35 bis 220 kg an. Foodie behält 19 bis 110 Jahre, 120 bis 230 cm und 30 bis 300 kg bei. Liegen die Angaben außerhalb des Atlas-Bereichs, weist Foodie bei der Schätzung darauf hin. Die Eingaben werden dabei unverändert verwendet. Die Schutzregeln von Foodie haben in beiden Fällen Vorrang. Die Grenzen des Formulars beschreiben den technischen Bereich der Eingabe. Über die Genauigkeit einer Schätzung im Einzelfall sagen sie nichts aus.

## Internationale Eiweißorientierung

Die gemeinsame Funktion liefert die Vergleichswerte der [DGE/ÖGE](https://www.dge.de/wissenschaft/referenzwerte/protein/) und der [EFSA](https://www.efsa.europa.eu/en/efsajournal/pub/2557). Die Auswahl des Bezugsgewichts, Ausschlüsse, die persönliche Orientierung, US-Vergleich und Einordnung bei Gewichtsabnahme, Sport oder Medikamenten liegen weiter bei Foodie.

Für gesunde normalgewichtige Erwachsene im Alltag rechnet Foodie auf derselben Skala von 0 bis 1,8 g/kg täglich. Die Punkte stehen für DGE (0,8 g/kg von 19 bis 64, Schätzwert 1,0 ab 65) und EFSA (0,83). Das Band zeigt das US-Planungsziel (1,2 bis 1,6). Nur die Anzeige rundet auf ganze Gramm. Die Grafik stellt keine Schwellen für einen Mangel oder ein individuelles Optimum dar. Für besondere Situationen gelten die getrennten Rechenwege der Seite.

Das nordische Beispiel ist unabhängig von Körperdaten und Therapieeinstellungen. 15 % der gewählten Tagesenergie geteilt durch 4 kcal/g ergeben die Eiweißmenge. 70 kg dienen nur der Veranschaulichung. Der Frühstücksvergleich nutzt je 200 g der BLS-Einträge 38136 und 38969. Für die Differenz werden ungerundete Daten verwendet.
