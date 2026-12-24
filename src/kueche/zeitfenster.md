# Zubereitung im Zeitverlauf

Ein Zeitfenster reicht vom empfohlenen Start bis zum Ende eines Arbeitsschritts. Es enthält auch Rüst-, Gar- und Ruhezeiten. Deshalb können mehrere Fenster gleichzeitig laufen und ihre Summe kann größer als die Gesamtdauer sein. Die Zeiten sind Planungshilfen für die Beispielmengen. Sie beruhen auf den Anleitungen im Kochbuch und wurden nicht durch Probekochen gemessen. Portionszahl, Gerät, Packungsangaben und tatsächlicher Garzustand können den Ablauf ändern.

Beim Sesam-Ingwer-Tofu kocht der Reis etwa 20 Minuten. Währenddessen ist ab Minute 5 Zeit für den Tofu und ab Minute 10 für die Sauce. Die letzten fünf Minuten dämpft der Brokkoli mit. Das Glasieren dauert zum Schluss etwa zwei Minuten. Die Schalen werden ab Minute 20 angerichtet.

Der Timer deckt oft nur einen Teil des Fensters ab. Beim Tofu sind von 13 Minuten einschließlich Schneiden und Wenden neun Minuten für den Brattimer vorgesehen. Das Ende eines Zeitfensters bestätigt weder einen Garzustand noch erledigt es einen Schritt im Kochmodus.

## Pflege

`recipeWindows(dish, recipe, workflow)` liest die sechs Knoten der gewählten Variante und den Ablauf von `cookPlan()`. In `recipeDurations` steht für die ersten fünf Knoten die jeweilige Dauer oder ein Paar aus korrigiertem Beginn und Dauer. Für das Anrichten bleiben die Minuten bis zur ausgewiesenen Gesamtzeit. Gleiche Abläufe können ihren Eintrag über `family` teilen. Beim Austausch der Beilage oder der Eiweißquelle gelten die angepassten Zeiten der Variante.

Die Einträge liefern `start`, `end` und `duration` in Minuten. `finish` kennzeichnet das Anrichten und Schritte, die bei dessen Beginn fertig werden. `parallel` enthält die Indizes der zeitlich überlappenden Schritte. Durchgezogene Pfeile führen die Zutaten in `in` genau einmal weiter. `cookPlan` verwendet diese Verbindungen auch für die abgeschlossenen Vorarbeiten in `needs`. Gestrichelte Pfeile ergänzen Abhängigkeiten durch gemeinsam benutzte Geräte und bereits begonnene Schritte in `during`. So dämpft der Brokkoli über dem noch garenden Reis. Die beiden Zutaten werden erst beim Anrichten zusammengezählt.

`drawPlan` sortiert die Karten und die klassische Rezeptanweisung nach dem tatsächlichen Beginn der gewählten Variante. Die Reihenfolge in den Rezeptdaten bleibt für Abhängigkeiten, Timer und Bearbeitung erhalten. Bei einer Größenänderung berechnet `fitPlan` den Platz für die kurze oder vollständige Anweisung und die Zutatenliste neu. Die Pfeile werden von den sichtbaren Kartenrändern aus gezeichnet. `planColumns` verteilt die sechs Schritte auf zwei oder drei Spuren. Neue Abläufe, die eine andere Gruppierung brauchen, erfordern eine Anpassung dieser Funktion und einen Test auf Überschneidungen.

Bei Änderungen an Anleitungen, Zutatenvarianten oder Timern die Fenster erneut prüfen. Für die bisherigen 34 Rezepte mit 93 Kombinationen aus Grundrezept und Zutatenvarianten wurde kontrolliert, dass alle Fenster den Timer aufnehmen, den Ablauf aus `needs` und `during` erfüllen und von Minute null bis zum Rezeptende höchstens drei Schritte gleichzeitig laufen.

Die Zucchinicremesuppe nutzt zwei Spuren. Die Gemüsewürfel warten bis nach den Croûtons auf die Pfanne. Während die Kartoffel gart, lässt sich die Garnitur vorbereiten. Bei längeren Rezepten ab 60 Minuten sind die Mindesthöhen der Zeitkarten verkürzt. Die Uhrzeiten für Transport und Wiedererwärmen sind ein gesondertes Beispiel und zählen nicht zur direkten Zubereitung.
