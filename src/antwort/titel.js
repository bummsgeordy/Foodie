// Für Suchtreffer und offene Tabs. Kurze Überschriften, Navigationspfad
// und bestehende URLs auf der Seite bleiben gleich.
function describeTool(id,part){
 if(part){
  if(id==='kochbuch'&&window.cookTitle){
   // Den vollständigen Rezeptnamen erhalten und nur den Zusatz verkürzen.
   const name=window.cookTitle;
   const suffix=[' – Rezept mit Nährwerten',' – Rezept',''].find(extra=>(name+extra+' · Foodie').length<=60);
   document.title=suffix===undefined?name:name+suffix+' · Foodie';
   describePage(window.recipeDescription(part));
  }
  return;
 }
 const titles={
  produktfragen:'Süßstoffe, Fleischersatz und Präparate im Alltag',
  beratung:'Küchenfragen – Portionen, Einkauf und Würzen',
  einstieg:'Gesunde Ernährung und Lebensmittel im Vergleich',
  start:'Nahrungsmittel finden – Nährwerte, Preis und Klima',
  vergleich:'Gleich viel Eiweiß – wie viel Tofu oder Hack?',
  portionen:'Gleiche Portion – Eiweiß, Preis und Umwelt',
  ernaehrung:'Nährstoffe vergleichen – pro Portion oder pro 100 g',
  bedarf:'Eiweiß und Kalorien – wie viel brauche ich am Tag?',
  mix:'Eiweißqualität – Getreide und Hülsenfrüchte',
  ersatz:'Fleisch, Fisch oder Milch ersetzen – Nährwerte',
  tausch:'Nahrungsmittel tauschen – Werte, Preis und Klima',
  klein:'Hackfleisch und weitere Zutaten ersetzen',
  gerichte:'Gerichte mit Fleisch, vegetarisch und vegan',
  budget:'Wochenbudget – was kostet mein Einkauf?',
  tagesplanung:'Tagesplanung – Mahlzeiten und Nährwerte berechnen',
  teller:'Mahlzeit zusammenstellen und Nährwerte berechnen',
  tage:'Tagespläne nach Nährwerten und Kosten vergleichen',
  kochbuch:'Rezepte mit Nährwerten, Kosten und Kochmodus',
  etikett:'Nährwerttabelle und Zutatenliste verstehen',
  naehrstoffquellen:'Gute Nährstoffquellen – was steckt wo?',
  preiswert:'Günstig kochen – Tagesbudget berechnen',
  preise:'Lebensmittelpreise und Portionskosten berechnen',
  visualisierungen:'Grafiken zu Ernährung, Gesundheit und Umwelt',
  fragen:'Ernährungsmythen im Faktencheck',
  fleisch:'Fleisch und Fisch – Nährwerte roh und gegart',
  onehealth:'One Health – Mensch, Tier, Pflanzen und Umwelt',
  atlas:'Lebensmittel – Nährwerte, Preise und Umweltwerte'
 };
 if(Object.prototype.hasOwnProperty.call(titles,id))document.title=titles[id]+' · Foodie';
 if(id==='portionen')describePage('Was kostet dieselbe Portion Tofu oder Rinderhack? Vergleiche Eiweiß, Preis und Umweltwerte und passe die Mengen an.');
 if(id==='vergleich')describePage('Wie viel Tofu liefert so viel Eiweiß wie Rinderhack? Berechne die Mengen und Kalorien für dein Eiweißziel und finde ein passendes Rezept.');
 if(id==='tagesplanung')describePage('Plane Lebensmittel und Rezepte für einen Tag. Stelle eigene Mahlzeiten zusammen, speichere sie lokal und vergleiche die Bilanz mit deinem Tagesbedarf.');
 if(id==='bedarf')describePage('Schätze deinen täglichen Eiweiß- und Energiebedarf anhand von Gewicht, Alter und Bewegung. Sieh, wie viel Eiweiß eine Mahlzeit beitragen könnte.');
}
