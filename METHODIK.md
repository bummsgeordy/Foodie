# Wie Foodie rechnet

[Website](https://bummsgeordy.github.io/Foodie/) · [Anleitung](README.md) · [Belegregister](LEBENSMITTEL.md) · [Quellen](QUELLEN.md) · [Datentabelle](daten.csv)

Datenstand 12. Dezember 2026 · Deutschland · Umweltmodell für 2019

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

In der Ansicht [Mahlzeit](https://bummsgeordy.github.io/Foodie/#teller) unterscheiden sich die Beispiele „Käsebrot“ und „Tofubrot“ ausschließlich im Belag. Die Portionsgewichte sind bewusst verschieden. Die Frage lautet, was eine Änderung am tatsächlich belegten Brot bewirkt.

| Zutat | Menge | Protein je 100 g | kcal je 100 g | Salz je 100 g | kg CO₂e je kg | Zuordnung im ifeu-Bericht |
|---|---:|---:|---:|---:|---:|---|
| [Dinkelvollkornbrot](https://www.mestemacher.de/products/mestemacher-bio-dinkel-brot/) | 112 g | 7,8 g | 191 | 0,83 g | 0,6 | [Tab. 4, Nr. 1](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=15) · Mischbrot als Ersatz |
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
| Menge für T g Protein | `100 × T / P` | 20 g Protein entsprechen rund 129 g Tofu |
| kcal für T g Protein | `T × E / P` | Rund 148 kcal für dasselbe Beispiel |
| g CO₂e für T g Protein | `100 × T × C / P` | Rund 129 g CO₂e für dasselbe Beispiel |
| Portion eines Nährstoffs | `M × N / 100` | Einheit bleibt g oder mg |
| Emissionen je Portion | `M × C` | Ausgabe in g CO₂e |
| Kosten je Portion | `M × G / 1.000` | 150 g bei hypothetisch 8 €/kg kosten 1,20 € |
| Mittlere Proteindichte des Tages | `100 × Z / K` | 80 g bei 2.000 kcal entsprechen 4 g je 100 kcal |
| Energieanteil aus Protein in Prozent | `400 × Z / K` | 16 % bei diesen Beispielwerten. Grundlage sind [4 kcal/g Eiweiß, Anhang XIV](https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:32011R1169). |
| Anteil einer Mahlzeit am Ziel in Prozent | `100 × Mahlzeitenwert / Tagesziel` | Getrennt nach Protein und Energie |

Die Kurven im Vergleich verlaufen linear, weil sich die zugrunde gelegte Zusammensetzung mit der Portionsgröße nicht ändert. Bei P = 0, etwa Rapsöl, entfällt jede Division durch P. Rapsöl kann weiterhin in einer Mahlzeit vorkommen. Für den vly-Drink sind die Bezugsgrößen 100 ml, ml und €/Liter. Die App rechnet kein Gewicht aus dem Volumen. Die BLS-Getränke sind je 100 g erfasst. Für diese muss ein Literpreis vor der Eingabe anhand der tatsächlichen Dichte in einen Kilopreis umgerechnet werden.

## Wie die Daten zusammenpassen

- **Nährwerte.** Jede Zeile nutzt eine definierte Lebensmittelvariante. Der BLS bezieht sich auf den essbaren Anteil. Die Angabe „mind. 50 % Fett i. Tr.“ bei Cheddar beschreibt den Fettanteil der Trockenmasse. Für die Rechnung gelten die Werte je 100 g des verzehrten Käses. Bei Marken kann sich die Rezeptur ändern.
- **Roh, trocken, gekocht.** 75 g trockene Linsen und 75 g gekochte Linsen sind verschiedene Mengen an Ausgangsware. Wasser verändert das Gewicht. Trockene Linsen und gekochte rote Linsen sind außerdem unterschiedliche Datenbankeinträge. Kein pauschaler Garfaktor wird unterstellt. Beim Kochen einer größeren Menge kann man beispielsweise ein Viertel der eingesetzten Trockengewichte für ein Viertel des fertigen Gerichts ansetzen, wenn die Zutaten gleichmäßig verteilt sind.
- **Konserven und Schalen.** Die Nährwerte von Dosenware beziehen sich hier auf abgetropfte Ware. Die Bezugsmasse der Klimaangaben ist bei Linsen und Kichererbsen in Dosen nicht sicher harmonisiert. Beide erhalten einen Stern. Bei Eiern wird kein Schalenverlust aufgeschlagen. Für Walnusskerne fehlt der Klimawert, weil ifeu Nüsse in Schale bilanziert. Bei anderen unverarbeiteten Lebensmitteln können nicht essbare Anteile die Mengenbasis ebenfalls verändern.
- **Zuordnung.** Eine passende allgemeine Kategorie übernimmt den ifeu-Faktor. Ein Markenprodukt, eine abweichende Rezeptur oder eine nicht präzise passende Verpackung erhält gegebenenfalls einen Ersatzwert. Bei unklarer Übertragbarkeit bleibt die Zelle leer. Die Entscheidung ist eine redaktionelle Einschätzung. Auch eine passende Kategorie enthält Streuung. Die Zuordnung von Wasser- und Flächenwerten erfolgt separat. Beispielsweise wurden sie beim laktosefreien Vollmilchprodukt nicht übertragen.
- **Rundung.** Die Berechnung nutzt die gespeicherten Werte, danach rundet die Anzeige. Unterschiede aus gerundeten Anzeigewerten können um eine letzte Stelle abweichen. Mehr Nachkommastellen in der CSV bedeuten keine größere Sicherheit.
- **Unvollständige Angaben.** Ein echter Zahlenwert 0 zählt als 0. Bei fehlenden Werten ist nur die betroffene Summe offen. Bei Räuchertofu fehlt zum Beispiel eine deklarierte Ballaststoffmenge. Deshalb lässt sich für das Tofubrot kein vollständiger Ballaststoffwert ausweisen. Entsprechend bleibt der Preis offen, bis für jede Zutat ein Preis eingetragen ist. Bei einer Salzauslobung unter 0,01 g wird kein exakter Nullwert unterstellt.
- **Auswahl und Rangfolge.** Die Auswahl ist auf vegetarische Anwendungen ausgerichtet und bildet keine repräsentative Marktstichprobe. Die Reihenfolge beim Start ist redaktionell. Ranglisten lassen fehlende Werte weg. Die Balken der Tabelle beziehen sich auf das Maximum aller Einträge, die der Rangliste auf die gerade gezeigte Auswahl. Proteinpulver und Gemüse können die Reihenfolge stark prägen. Vergleiche bei konkreten Entscheidungen möglichst funktionell ähnliche Lebensmittel.

## Umweltbilanz und Unsicherheit

Die [ifeu-Methodik, S. 5–7](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=5) bildet das durchschnittlich in Deutschland angebotene Lebensmittel im Bezugsjahr 2019 ab. Erfasst sind Vorleistungen wie Düngemittel, Anbau oder Tierhaltung, Verarbeitung, Verpackung einschließlich Entsorgung, Transporte und Vertrieb bis zur Kasse. Importanteile, Saison und Transportarten sind modelliert. Anteile aus Landnutzungsänderungen sind enthalten. Bei den Lebensmittelwerten der App fehlen die eigene Einkaufsfahrt, heimische Lagerung und Kühlung, Kochen, Spülen und individuelle Verluste.

Die Studie ordnet einem Produkt durchschnittliche Lasten zu. Eine einzelne Kaufentscheidung führt nicht zwingend zu einer sofortigen Emissionsänderung in derselben Höhe. Die [Hinweise der Autoren auf S. 21](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=21) erläutern diese Grenze. Die Gerichte in Tabelle 6 haben eine andere Systemgrenze und fließen nicht in den Mahlzeitenrechner ein.

| Kennzahl | Was sie beschreibt | Was offen bleibt |
|---|---|---|
| CO₂e | Klimawirkung mehrerer Treibhausgase, unter anderem CO₂, Methan und Lachgas | Wasserknappheit, faire Entlohnung, Tierwohl und lokale Folgen |
| Liter Wasser-Äquivalente je kg | Verbrauch, gewichtet nach lokaler Knappheit | Tatsächlich entnommene Liter an einem konkreten Betrieb |
| m²·Jahre Naturflächenbelegung je kg | Flächennutzung nach Dauer und Veränderung gegenüber einem natürlichen Zustand, auf eine versiegelte Referenzfläche bezogen | Tatsächliche Feldgröße und lokale Artenvielfalt |

Wasser und Fläche sind nur für eine Teilmenge in [Tabelle 7](https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=19) verfügbar. Die Werte für diese beiden Dimensionen stehen im Atlas je kg und werden nicht als Mahlzeitensumme berechnet. Es gibt keine statistischen Konfidenzintervalle für die Verknüpfungen. Ein universeller Gesamtscore würde Annahmen darüber erfordern, wie Gesundheit, Klima, Wasser, Fläche und soziale Ziele gegeneinander zu gewichten sind.

<a name="pflege"></a>

## Pflege und Reproduzierbarkeit

Die [index.html](index.html) enthält HTML, CSS, Grafiken, Daten und Anwendungslogik. GitHub Pages veröffentlicht die Datei vom Branch `main` aus dem Stammverzeichnis. Es sind kein Buildsystem und keine Datenbank erforderlich. [GitHub-Anleitung zur Veröffentlichung](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

### Datenfelder

| Feld in `foods` | Bedeutung |
|---|---|
| `id`, `n`, `g`, `animal` | Stabile interne Nummer, Anzeigename, Gruppe, tierische Zuordnung für den Filter. Bei BLS-Datensätzen ist die Nummer zugleich die foodId. Der BLS-Code ist der fachliche Schlüssel. |
| `code`, `orig`, `url` | BLS-Code und Originalname oder konkrete Produktseite |
| `unit`, `m` | g oder ml und frei gewählte Beispielportion in dieser Einheit |
| `p`, `e`, `s`, `f`, `b`, `ca`, `fe` | Protein, kcal, Salz, gesättigte Fettsäuren, Ballaststoffe, Calcium und Eisen je 100 Einheiten. Calcium und Eisen in mg, sonst g beziehungsweise kcal. |
| `c`, `page`, `proxy` | kg CO₂e/kg, ifeu-Seite und Grund für die Ersatzzuordnung |
| `land`, `water` | Gewichtete Fläche und gewichtetes Wasser je kg |
| `null` | Fehlende oder für die Berechnung ungeeignete Angabe. In der CSV bleibt die Zelle leer. |

### Änderung prüfen

1. Originalbeleg mit Version, Lebensmittelzustand, Packungsvariante und Einheit abgleichen. Im JSON-Array `const foods` die Zeile bearbeiten. IDs bestehender Lebensmittel erhalten, damit die Beispiele gültig bleiben. Produktquellen neu prüfen, wenn sich die Rezeptur ändert.
2. Für Klimawerte in [pruefen.py](pruefen.py) die genaue Tabellenposition unter `FUNDSTELLEN` und die Referenzwerte unter `BELEGE` prüfen. Neue Annahmen unter `HINWEISE` und im Quellenverzeichnis ergänzen. Umweltstudien mit anderen Bilanzgrenzen oder Bezugsjahren getrennt ausweisen.
3. Im Projektordner mit Python 3.9 oder neuer `python3 pruefen.py --schreiben` ausführen. Das erzeugt [LEBENSMITTEL.md](LEBENSMITTEL.md) und [daten.csv](daten.csv) neu. Die CSV nutzt UTF-8 mit BOM, Semikolon als Feldtrenner und Dezimalkomma. Diese beiden Dateien nicht von Hand pflegen.
4. Mit `python3 pruefen.py` prüfen. Das Skript liest nur Text und JSON, führt kein JavaScript aus und benötigt keinen Internetzugang. Es prüft IDs, Basiswerte, BLS-Codes, Klimafaktoren, Tabellenzuordnung und Übereinstimmung von CSV und Register. Es rechnet die vier Rezepte separat nach. Es kontrolliert weder die Erreichbarkeit externer Seiten noch die inhaltliche Richtigkeit neuer Eingaben gegen die Originalquellen.
5. Zusammenfassungen in README und Website, Standdatum, Produkttexte und Rechenbeispiele mitprüfen. Im Browser die Suche nach Cheddar, einen Vergleich bei 20 g Protein, eine Mahlzeit mit und ohne vollständige Klimadaten und den CSV-Export testen. Gemeinsam veröffentlichen und anschließend die [Live-Seite](https://bummsgeordy.github.io/Foodie/) öffnen.

### Kontrollwerte für die vier Beispiele

| Beispiel | Protein | Energie | Klimawert inklusive Ersatzwerte | Salz |
|---|---:|---:|---:|---:|
| Tofubrot | 19,2 g | 317 kcal | 197 g CO₂e | 1,79 g |
| Käsebrot | 16,6 g | 352 kcal | 327 g CO₂e | 1,37 g |
| Linsenpfanne | 29,4 g | 603 kcal | 205 g CO₂e | 0,18 g |
| Apfelmüsli | 18,9 g | 440 kcal | 184 g CO₂e | 0,13 g |

Ausgangsstand vor der ausführlichen Dokumentation · [GitHub-Revision 42baadd](https://github.com/bummsgeordy/Foodie/tree/42baaddac0e51f9bf138ae5c1a0e539ec7e397e1). Die Dokumentationsfassung ergänzt die Verweise auf der Website. Sie lässt die dort verwendeten Rechenwerte unverändert.
