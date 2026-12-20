// Für Suchtreffer und offene Tabs. Kurze Überschriften, Navigationspfad
// und bestehende URLs auf der Seite bleiben gleich.
function describeTool(id,part){
 if(part){
  if(id==='kochbuch'&&window.cookTitle){
   document.title=window.cookTitle+' – Rezept mit Nährwerten · Foodie';
   describePage(window.recipeDescription(part));
  }
  return;
 }
 const titles={
  einstieg:'Gesunde Ernährung verstehen und Lebensmittel vergleichen',
  start:'Lebensmittel nach Nährwerten, Preis und Klima finden',
  vergleich:'Gleich viel Eiweiß – wie viel Tofu, Hack oder Hähnchen?',
  portionen:'Gleiche Portion – Eiweiß, Preis und Umwelt vergleichen',
  ernaehrung:'Nährstoffe vergleichen – pro Portion oder pro 100 g',
  bedarf:'Eiweiß und Kalorien – wie viel brauche ich am Tag?',
  mix:'Eiweißqualität – wie ergänzen sich Getreide und Hülsenfrüchte?',
  ersatz:'Nährstoffe beim Austausch von Fleisch, Fisch und Milch',
  tausch:'Zutaten tauschen – Nährwerte, Kosten und Klima vergleichen',
  klein:'Hackfleisch und andere Zutaten schrittweise ersetzen',
  gerichte:'Fünf Gerichte im Vergleich – mit Fleisch, vegetarisch oder vegan',
  budget:'Wochenbudget – was kostet mein Einkauf für sieben Tage?',
  teller:'Mahlzeit zusammenstellen und Nährwerte berechnen',
  tage:'Zwei Tagespläne nach Nährwerten und Kosten vergleichen',
  kochbuch:'Rezepte mit Nährwerten, Kosten und Kochmodus',
  etikett:'Nährwerttabelle und Zutatenliste lesen und Portionen berechnen',
  naehrstoffquellen:'Gute Nährstoffquellen für Eiweiß, Kohlenhydrate, Fette und Vitamine',
  preiswert:'Günstig und ausgewogen kochen – Tagesbudget berechnen',
  preise:'Eigene Lebensmittelpreise eingeben und Portionskosten prüfen',
  visualisierungen:'Grafiken zu Ernährung, Gesundheit, Kosten und Umwelt',
  fragen:'Ernährungsmythen im Faktencheck',
  fleisch:'Fleisch und Fisch – Nährwerte roh und gegart vergleichen',
  atlas:'Lebensmitteldaten – Nährwerte, Preise und Umweltwerte'
 };
 if(Object.prototype.hasOwnProperty.call(titles,id))document.title=titles[id]+' · Foodie';
 if(id==='portionen')describePage('Was kostet dieselbe Portion Tofu oder Rinderhack? Vergleiche Eiweiß, Preis und Umweltwerte und passe die Mengen an.');
 if(id==='vergleich')describePage('Wie viel Tofu liefert so viel Eiweiß wie Rinderhack? Berechne die Mengen und Kalorien für dein Eiweißziel und finde ein passendes Rezept.');
 if(id==='bedarf')describePage('Schätze deinen täglichen Eiweiß- und Energiebedarf anhand von Gewicht, Alter und Bewegung. Sieh, wie viel Eiweiß eine Mahlzeit beitragen könnte.');
}
