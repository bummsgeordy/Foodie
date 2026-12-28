// Die Zuordnung wird von den Einführungen und den vollständigen Werkzeugen geteilt.
const FoodieKapitel=(()=>{
const gruppen={
 "ernaehrung": [
  [
   "makro",
   "Makronährstoffe",
   "Energie & Ballaststoffe",
   [
    [
     "@ballaststoffe",
     "Ballaststoffe im Vergleich",
     "Gegarte Bohnen, Erbsen und Linsen nach Portionsgröße vergleichen."
    ],
    [
     "@handvoll",
     "Eine Handvoll Nüsse",
     "Eiweißgehalt von Nüssen und Kernen pro Portion ansehen."
    ],
    [
     "ernaehrung",
     "Nährstoffe vergleichen",
     "Portionsgrößen wählen und Nährstoffgehalte in einer farbigen Tabelle vergleichen."
    ],
    [
     "atlas",
     "Lebensmitteldaten",
     "Nährwerte einzelner Lebensmittel suchen, sortieren und nachprüfen."
    ]
   ]
  ],
  [
   "protein",
   "Eiweiß",
   "Bedarf & Eiweißquellen",
   [
    [
     "bedarf",
     "Wie viel Eiweiß/Energie brauche ich?",
     "Eiweiß und Energiebedarf abschätzen und die Empfehlungen aus Deutschland, Europa und den USA vergleichen."
    ],
    [
     "vergleich",
     "Gleich viel Eiweiß",
     "Für ein Eiweißziel Portionsgröße und Kalorien vergleichen."
    ],
    [
     "@proteinmix",
     "Bulgur und Linsen mischen",
     "Den Regler verschieben und das Aminosäuremuster beobachten."
    ],
    [
     "@aminosaeuren",
     "Welche Aminosäure ist knapp?",
     "Sieh, welcher Baustein den Vergleich mit dem Referenzmuster begrenzt."
    ],
    [
     "@proteinrang",
     "Eiweiß pro Gramm oder Kalorie",
     "Die Bezugsgröße wechseln und die Reihenfolge vergleichen."
    ],
    [
     "mix",
     "Eiweißqualität verstehen",
     "Nachlesen, wie sich verschiedene Eiweißquellen ergänzen."
    ]
   ]
  ],
  [
   "mikro",
   "Mikronährstoffe",
   "Calcium & Vitamine",
   [
    [
     "@calcium",
     "Milch und Pflanzendrinks",
     "Den Calciumgehalt für gleich große Gläser vergleichen."
    ],
    [
     "ersatz",
     "Nährstoffe beim Austausch",
     "Zwei Lebensmittel wählen und die Unterschiede pro Portion prüfen."
    ]
   ]
  ],
  [
   "formen",
   "Ernährungsformen",
   "Mischkost bis vegan",
   [
    [
     "leben",
     "Besondere Lebensphasen",
     "Fragen rund um Schwangerschaft, Kindheit und Alter nachschlagen."
    ],
    [
     "fragen",
     "Was ist dran?",
     "Aussagen zu Soja, Zucker und Verarbeitung anhand von Studien einordnen."
    ],
    [
     "fleisch",
     "Fleisch und Fisch portionieren",
     "Rohes und gegartes Gewicht auseinanderhalten."
    ],
    [
     "@rezeptwechsel",
     "Bolognese mit Hack oder Soja",
     "Vergleichen, welche Nährwerte sich beim Austausch verändern."
    ]
   ]
  ]
 ],
 "gesundheit": [
  [
   "grundlagen",
   "Grundlagen",
   "Energie & Nährstoffe",
   [
    [
     "ernaehrung",
     "Nährstoffe vergleichen",
     "Die Beispiele im Vergleich je 100 g. Wähle auch Vitamine oder Mineralstoffe."
    ],
    [
     "naehrstoffquellen",
     "Gute Nährstoffquellen",
     "Was steckt in Vollkornbrot, Hülsenfrüchten oder Joghurt? Finde passende Lebensmittel und vergleiche konkrete Portionen."
    ],
    [
     "gesundheit",
     "Gesundheitsfragen im Alltag",
     "Beispiele für Herz, Knochen und Verdauung. Zu jeder Frage findest du die passende Quelle."
    ]
   ]
  ],
  [
   "wohlbefinden",
   "Wohlbefinden",
   "Sättigung & Portionen",
   [
    [
     "abnehmen/volumen",
     "Gleiche Kalorien, andere Menge",
     "Auf Bildern zwei Tagesmenüs und ihr Essensvolumen vergleichen."
    ],
    [
     "abnehmen/faser",
     "Ballaststoffe pro Portion",
     "Frühstück, Mittagessen und Abendessen nach dem Ballaststoffgehalt vergleichen."
    ],
    [
     "beratung",
     "Für das nächste Gespräch",
     "Eine Frage auswählen und eine kurze Übersicht ausdrucken."
    ]
   ]
  ],
  [
   "gewicht",
   "Abnehmen",
   "Bilanz & Muskeln",
   [
    [
     "abnehmen/getraenk",
     "Getränkerechner",
     "Limo durch Wasser ersetzen. Wie viele Kalorien macht das bei deiner Menge aus?"
    ],
    [
     "abnehmen/bilanz",
     "Energie durch Tausch pro Woche",
     "Getränke, Süßigkeiten, Brot und Beilagen zusammenstellen und die Energieänderung für die Woche ablesen."
    ],
    [
     "abnehmen/brotzeit",
     "Brotzeit verändern",
     "Per Regler Brot durch Gemüse ersetzen und beide Teller vergleichen."
    ],
    [
     "abnehmen/volumen",
     "Gleiche Kalorien, andere Menge",
     "Zwei Tagesmenüs mit gleicher Energie auf Bildern vergleichen."
    ],
    [
     "abnehmen/fxCurve",
     "Wie verändert sich das Gewicht mit der Zeit?",
     "Sieh dir an, warum sich eine Gewichtsabnahme im Modell verlangsamt."
    ],
    [
     "muskeln",
     "Muskeln erhalten",
     "Nachlesen, welche Rolle Krafttraining und Eiweiß beim Abnehmen spielen."
    ],
    [
     "halten",
     "Gewicht halten",
     "Ideen für Gewohnheiten finden, die auch in stressigen Wochen passen."
    ]
   ]
  ],
  [
   "diabetes",
   "Typ-2-Diabetes",
   "Blutzucker & Portionen",
   [
    [
     "abnehmen/portion",
     "Glykämische Last berechnen",
     "Lebensmittel wählen und die Portion verändern. Die Rechnung sagt deinen Blutzucker nicht vorher."
    ],
    [
     "abnehmen/faser",
     "Ballaststoffe pro Portion",
     "Frühstück, Mittagessen und Abendessen nach dem Ballaststoffgehalt vergleichen."
    ],
    [
     "beratung",
     "Für das nächste Gespräch",
     "Eine Frage zu Typ-2-Diabetes vorbereiten und als Gesprächshilfe ausdrucken."
    ]
   ]
  ],
  [
   "khk",
   "Herz & Gefäße",
   "KHK & Blutdruck",
   [
    [
     "wirkung",
     "Was bringt eine mediterrane Ernährung bei KHK?",
     "Vergleiche, wie viele Menschen in beiden Gruppen ein Herz-Kreislauf-Ereignis hatten."
    ],
    [
     "@salz",
     "Wo steckt das Salz?",
     "Sieh auf einen Blick, wie viel Salz jede Zutat zum Gericht beiträgt."
    ],
    [
     "wirkung/blutdruck",
     "Salz und Blutdruck",
     "Den mittleren Effekt einer Salzreduktion und die Unsicherheit in 34 Studien verstehen."
    ],
    [
     "@belag",
     "Käse oder Räuchertofu?",
     "Unter anderem Salz und gesättigte Fette im Brotbelag vergleichen."
    ]
   ]
  ]
 ],
 "umwelt": [
  [
   "klima",
   "Klima & Fläche",
   "Anbau bis Einkauf",
   [
    [
     "@phasen",
     "Wo entsteht die Belastung?",
     "Vom Pflanzenbau bis zur Küche. Wo fallen Emissionen an, wo zählt Wasser besonders?"
    ],
    [
     "@flaechen",
     "Wie groß sind die Unterschiede?",
     "Größere Quadrate zeigen eine höhere Umweltbelastung, keine Landfläche."
    ],
    [
     "umwelt/kalender",
     "Saisonkalender",
     "Heimisches Gemüse nach Monat finden, einschließlich Lagerware und geschütztem Anbau."
    ],
    [
     "umwelt",
     "Wie wichtig ist die Herkunft bei Tomaten?",
     "Anbauweisen und Herkunft am Beispiel der Tomate vergleichen."
    ]
   ]
  ],
  [
   "wasser",
   "Wasser",
   "Knappheit & Daten",
   [
    [
     "@belag",
     "Was ändert sich auf dem Brot?",
     "Beläge bei gleichem Gewicht oder gleicher Eiweißmenge vergleichen."
    ],
    [
     "@umweltwert",
     "Fünf Umweltwirkungen",
     "Klima, Wasserknappheit, nicht erneuerbare Energie und Überdüngung in Süßwasser und Meer vergleichen."
    ],
    [
     "@datenqualitaet",
     "Wie sicher sind die Daten?",
     "Die Modellqualität für verschiedene Lebensmittel vergleichen."
    ]
   ]
  ],
  [
   "arbeit",
   "Arbeit & Tierwohl",
   "Lieferketten & Natur",
   [
    [
     "gesellschaft",
     "Herstellung und Tierwohl – worauf muss ich achten?",
     "Welche Fragen und Siegel helfen beim Einkauf?"
    ],
    [
     "onehealth",
     "Gesundheit von Menschen, Tieren, Pflanzen und Lebensräumen",
     "Wie alles zusammenhängt. Das Konzept One Health erklärt."
    ]
   ]
  ],
  [
   "kosten",
   "Kosten",
   "Preise im Vergleich",
   [
    [
     "preiswert",
     "Ausgewogen und günstig planen",
     "Stelle Mahlzeiten zusammen und vergleiche Kosten, Nährwerte und Klimabilanz mit deinem Budget."
    ],
    [
     "@preis-protein",
     "Eiweiß fürs Geld",
     "Im Punktdiagramm Preis und Eiweiß verschiedener Zutaten vergleichen."
    ],
    [
     "@proteinpreis",
     "Was kosten 10 g Eiweiß?",
     "Für dieselbe Eiweißmenge die Preise unterschiedlicher Zutaten ansehen."
    ],
    [
     "budget",
     "Was zahle ich wirklich an der Kasse?",
     "Zwischen dem Preis der Portion und dem Einkauf ganzer Packungen unterscheiden."
    ]
   ]
  ]
 ],
 "alltag": [
  [
   "packung",
   "Etikett prüfen",
   "Nährwerte & Zutaten",
   [
    [
     "etikett",
     "Etikett prüfen",
     "Lies die Nährwerttabelle und die Zutatenliste. Vergleiche danach zwei Produkte für deine Portion."
    ]
   ]
  ],
  [
   "planen",
   "Mahlzeiten planen",
   "Mahlzeitenplaner & Tagesbilanz",
   [
    [
     "tagesplanung",
     "Tagesplan",
     "Starte mit einem leeren Plan oder einer Vorlage. Eigene Mahlzeiten kannst du auf diesem Gerät speichern."
    ],
    [
     "alltag",
     "Unterwegs essen",
     "Finde etwas zum Mitnehmen, auch in fünf Minuten oder ohne Kühlschrank."
    ],
    [
     "teller",
     "Eigene Mahlzeit zusammenstellen",
     "Prüfe Aminosäuren und Kosten, bevor du die Mahlzeit in deinen Tag übernimmst."
    ],
    [
     "tage",
     "Zwei Beispieltage vergleichen",
     "Nachvollziehen, wie sich einzelne Mahlzeiten über den Tag summieren."
    ]
   ]
  ],
  [
   "rezepte",
   "Gerichte vergleichen",
   "Varianten & Einkaufsliste",
   [
    [
     "gerichte",
     "Fünf Gerichte in 15 Varianten",
     "Burger mit Rindfleisch oder Soja? Vergleiche die Varianten und passe die Einkaufsliste an."
    ],
    [
     "klein",
     "Schrittweise tauschen",
     "Den Anteil mit einem Regler selbst bestimmen."
    ],
    [
     "kochbuch",
     "Rezepte",
     "Wähle ein Rezept nach Zeit oder Küchengerät und starte den Kochmodus."
    ],
    [
     "@mahlzeiten",
     "15 Rezeptvarianten",
     "Fünf Gerichte nach Preis, Kalorien und Eiweiß vergleichen."
    ],
    [
     "@rezeptwechsel",
     "Zwei Rezeptvarianten vergleichen",
     "Lies die Unterschiede in Gramm, Euro oder Prozent ab."
    ],
    [
     "@salz",
     "Salz je Zutat",
     "Sieh auf einen Blick, wie viel Salz jede Zutat zum Gericht beiträgt."
    ],
    [
     "kochen",
     "Geschmack und Konsistenz",
     "Tipps zum Würzen und Bräunen verschiedener Zutaten nachlesen."
    ]
   ]
  ],
  [
   "tauschen",
   "Nahrungsmittel vergleichen",
   "Nährwerte, Preis & Klima",
   [
    [
     "start",
     "Nahrungsmittel finden",
     "Sortiere nach deinen Schwerpunkten, etwa Eiweiß, Preis oder Klima."
    ],
    [
     "tausch",
     "Eigene Mengen vergleichen",
     "Vergleiche Nährwerte und Kosten zweier Nahrungsmittel in deinen Portionsgrößen."
    ],
    [
     "@tausch",
     "Eine Zutat wechseln",
     "Auf einen Blick erkennen, welche Werte steigen oder sinken."
    ],
    [
     "@brot",
     "Was kommt aufs Brot?",
     "Eiweiß, Kalorien und Preis je Belag nebeneinander ansehen."
    ],
    [
     "portionen",
     "Gleiche Portion",
     "Wähle zwei Nahrungsmittel und vergleiche Nährwerte, Kosten und Umweltwirkung."
    ],
    [
     "@prioritaeten",
     "Fünf Ziele im Vergleich",
     "Wie schneiden Lebensmittel je nach Preis, Eiweiß oder Umweltwert ab?"
    ]
   ]
  ],
  [
   "einkaufen",
   "Preise schätzen",
   "Portion, Packung & Einkauf",
   [
    [
     "budget",
     "Wochenbudget planen",
     "Verbrauch, ganze Packungen und Reste gegenüberstellen."
    ],
    [
     "preise",
     "Eigene Preise eintragen",
     "Den Grundpreis deiner Packung einsetzen und den Portionspreis prüfen."
    ],
    [
     "einkauf",
     "Einkauf vorbereiten",
     "Vom Brotbelag bis zum Wocheneinkauf · Beispiele, Mengen und Kosten."
    ]
   ]
  ]
 ]
};
// Auch die beiden früheren Einstiege sind aus den passenden Kapiteln erreichbar.
const alltagsfragen=['einstieg/wissen','Fragen aus dem Alltag','Frühstück, Eiweiß, Fett, Trinken und Pflanzendrinks.'];
gruppen.ernaehrung[0][3].push(alltagsfragen);
gruppen.alltag.find(([g])=>g==='planen')[3].push(alltagsfragen);
gruppen.alltag.find(([g])=>g==='tauschen')[3].unshift(['einstieg/ausprobieren','Schneller Vergleich','Ein Gericht wählen und die Hälfte oder die ganze Zutat tauschen.']);
// Ein eigenes Alltagsthema mit genau einem Ziel öffnet direkt die Lesehilfe.
const direkt={'alltag/packung':'etikett'};
const adresse=(kapitel,thema)=>'#'+kapitel+'/'+thema;
const ziel=key=>key.startsWith('@')?'visualisierungen/'+key.slice(1):key;
const detail=(kapitel,thema,key)=>toolURL(ziel(key),kapitel+'/'+thema);
function zeile(root,kapitel,auswahl,pfad=''){
 const nav=root.querySelector('.subnav');
 const liste=gruppen[kapitel]||[];
 if(nav.dataset.kapitel!==kapitel){
  nav.dataset.kapitel=kapitel;
  nav.hidden=!liste.length;
  nav.innerHTML=liste.map(([id,name,tipp])=>'<a data-topic="'+id+'" href="'+pfad+adresse(kapitel,id)+'"><b>'+name+'</b><span>'+tipp+'</span></a>').join('');
 }
 for(const a of nav.children){
  if(a.dataset.topic===auswahl)a.setAttribute('aria-current','location');
  else a.removeAttribute('aria-current');
 }
}
return {gruppen,adresse,ziel,detail,zeile,direkt};
})();
