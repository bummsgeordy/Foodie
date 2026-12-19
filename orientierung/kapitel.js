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
   "Bedarf & Proteinmix",
   [
    [
     "bedarf",
     "Wie viel Eiweiß brauche ich?",
     "Alter, Gewicht und Aktivität eingeben und die Berechnung nachvollziehen."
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
     "vergleich",
     "Gleich viel Eiweiß",
     "Für ein Eiweißziel Portionsgröße und Kalorien vergleichen."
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
     "ersatz/hafer",
     "Was ändert sich mit Haferdrink?",
     "Unter anderem Jod, Calcium und Vitamin B₁₂ nebeneinander ansehen."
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
     "gesundheit",
     "Gesunde Ernährung im Alltag",
     "Empfehlungen für Herz, Knochen und Verdauung mit den zugehörigen Studien."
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
     "Zum Beispiel Reis und Vollkornnudeln bei gleicher Menge vergleichen."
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
     "Wochenbilanz",
     "Wähle die Änderungen und die Tage pro Woche. Vergleiche den Tagesdurchschnitt."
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
     "Den Ballaststoffgehalt verschiedener Beilagen gegenüberstellen."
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
     "Die Menge einer Zutat ändern und ihren Salzanteil am Gericht ablesen."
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
     "Die einzelnen Schritte vom Anbau bis zum Verzehr ansehen."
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
     "Vier Umweltwirkungen",
     "Wasserknappheit, Klima, fossile Energie und Überdüngung gegenüberstellen."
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
     "Wer steckt hinter dem Einkauf?",
     "Welche Fragen helfen beim Blick auf Lieferketten und Tierwohl?"
    ],
    [
     "onehealth",
     "Was verbindet unseren Teller mit One Health?",
     "An Beispielen erfahren, was „One Health“ bedeutet."
    ]
   ]
  ],
  [
   "kosten",
   "Kosten",
   "Preise im Vergleich",
   [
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
   "rezepte",
   "Rezepte",
   "Kochmodus & Zutaten",
   [
    ["kochbuch","Rezepte mit Kochmodus","Zutaten im Ablauf verfolgen, Nährwerte, Kosten und Klima pro Portion sehen und mit Timern kochen."],
    [
     "@mahlzeiten",
     "15 Rezeptvarianten",
     "Fünf Gerichte nach Preis, Kalorien und Eiweiß vergleichen."
    ],
    [
     "gerichte",
     "Rezepte und Einkaufsliste",
     "Variante und Portionen wählen, Vorräte abhaken und Einkauf berechnen."
    ],
    [
     "@rezeptwechsel",
     "Zwei Rezeptvarianten vergleichen",
     "Lies die Unterschiede in Gramm, Euro oder Prozent ab."
    ],
    [
     "@salz",
     "Salz je Zutat",
     "Verändere die Menge einer Zutat und sieh, wie viel Salz die Portion enthält."
    ],
    [
     "kochen",
     "Geschmack und Konsistenz",
     "Tipps zum Würzen und Bräunen verschiedener Zutaten nachlesen."
    ],
    [
     "alltag",
     "Unterwegs essen",
     "Eine Situation auswählen und passende Ideen finden."
    ]
   ]
  ],
  [
   "tauschen",
   "Zutaten tauschen",
   "Nährwerte, Preis & Klima",
   [
    [
     "klein",
     "Schrittweise tauschen",
     "Die Hälfte oder die ganze Zutat in vertrauten Gerichten ersetzen."
    ],
    [
     "@tausch",
     "Eine Zutat wechseln",
     "Auf einen Blick erkennen, welche Werte steigen oder sinken."
    ],
    [
     "tausch",
     "Eigene Mengen vergleichen",
     "Zwei Zutaten und ihre Portionen festlegen und die Unterschiede ablesen."
    ],
    [
     "@brot",
     "Was kommt aufs Brot?",
     "Eiweiß, Kalorien und Preis je Belag nebeneinander ansehen."
    ],
    [
     "portionen",
     "Gleiche Portion",
     "Lebensmittel nach Nährwerten und Umweltwirkung gegenüberstellen."
    ],
    [
     "@prioritaeten",
     "Fünf Ziele im Vergleich",
     "Wie schneiden Lebensmittel je nach Preis, Eiweiß oder Umweltwert ab?"
    ]
   ]
  ],
  [
   "planen",
   "Mahlzeiten planen",
   "Eiweiß, Kalorien & Salz",
   [
    [
     "teller",
     "Eigene Mahlzeit zusammenstellen",
     "Zutaten und Mengen hinzufügen und den Beitrag zum Tagesziel sehen."
    ],
    [
     "tage",
     "Zwei Tage vergleichen",
     "Nachvollziehen, wie sich einzelne Mahlzeiten über den Tag summieren."
    ],
    [
     "start",
     "Zutaten finden",
     "Lebensmittel filtern und die Reihenfolge nach deinem Ziel ändern."
    ]
   ]
  ],
  [
   "einkaufen",
   "Einkauf",
   "Etiketten & Preise",
   [
    ["etikett","Nährwerte und Zutaten verstehen","Packungen vergleichen und für deine Portion ausrechnen, was sie zu deiner Ernährung beiträgt."],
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
     "Etiketten lesen",
     "Angaben auf der Packung und Siegel einordnen."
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
return {gruppen,adresse,ziel,detail,zeile};
})();
