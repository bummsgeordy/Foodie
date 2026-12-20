# Zubereitung im Zeitverlauf

Ein Zeitfenster reicht vom empfohlenen Start bis zum Ende eines Arbeitsschritts. Es enthält auch Rüst-, Gar- und Ruhezeiten. Deshalb können mehrere Fenster gleichzeitig laufen und ihre Summe kann größer als die Gesamtdauer sein. Die Zeiten sind Planungshilfen für die Beispielmengen. Sie beruhen auf den Anleitungen im Kochbuch und wurden nicht durch Probekochen gemessen. Portionszahl, Gerät, Packungsangaben und tatsächlicher Garzustand können den Ablauf ändern.

Beim Sesam-Ingwer-Tofu kocht der Reis etwa 20 Minuten. Währenddessen ist ab Minute 5 Zeit für den Tofu und ab Minute 10 für die Sauce. Die letzten fünf Minuten dämpft der Brokkoli mit. Das Glasieren dauert zum Schluss etwa zwei Minuten. Die Schalen werden ab Minute 20 angerichtet.

Der Timer deckt oft nur einen Teil des Fensters ab. Beim Tofu sind von 13 Minuten einschließlich Schneiden und Wenden neun Minuten für den Brattimer vorgesehen. Das Ende eines Zeitfensters bestätigt weder einen Garzustand noch erledigt es einen Schritt im Kochmodus.

## Pflege

`recipeWindows(dish, recipe, workflow)` liest die sechs Knoten der gewählten Variante und den Ablauf von `cookPlan()`. In `recipeDurations` steht für die ersten fünf Knoten die jeweilige Dauer oder ein Paar aus korrigiertem Beginn und Dauer. Für das Anrichten bleiben die Minuten bis zur ausgewiesenen Gesamtzeit. Gleiche Abläufe können ihren Eintrag über `family` teilen. Beim Austausch der Beilage oder der Eiweißquelle gelten die angepassten Zeiten der Variante.

Die Einträge liefern `start`, `end` und `duration` in Minuten. `finish` kennzeichnet das Anrichten und Schritte, die bei dessen Beginn fertig werden. `parallel` enthält die Indizes der zeitlich überlappenden Schritte. Die Verbindungen der Zutaten im Rezept eignen sich nicht zur Bestimmung der Abhängigkeiten. So dämpft der Brokkoli bereits auf dem noch garenden Reis.

Bei Änderungen an Anleitungen, Zutatenvarianten oder Timern die Fenster erneut prüfen. Für die aktuellen 34 Rezepte mit 93 Kombinationen aus Grundrezept und Zutatenvarianten wurde kontrolliert, dass alle Fenster den Timer aufnehmen, den Ablauf aus `needs` und `during` erfüllen und von Minute null bis zum Rezeptende höchstens drei Schritte gleichzeitig laufen.
