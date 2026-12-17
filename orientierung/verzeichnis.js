// Ein Eintrag je Ziel. Kapitel, Galerie und Rechner greifen auf dieselben Daten zu.
const katalog=(()=>{
const el=id=>document.getElementById(id);
const main=$('explore');
const A=(key,content,attr='')=>'<a href="'+site(key)+'" '+attr+'>'+content+'</a>';
const cards={
 "calcium": [
  "Wie viel Calcium steckt im Glas?",
  "Im Beispiel liefern Milch und angereicherter Sojadrink ähnlich viel Calcium, der Haferdrink deutlich weniger.",
  "Vergleiche gleich große Gläser. Die Milligrammangabe gilt für die gewählte Menge. Achte beim Einkauf auf die Anreicherung.",
  "m"
 ],
 "ballaststoffe": [
  "Wie unterscheiden sich Linsen und Bohnen?",
  "Rote Linsen und Kidneybohnen liefern hier ähnlich viel Eiweiß, die Bohnen mehr Ballaststoffe.",
  "Vergleiche zuerst die Balken einer Farbe. Die Legende zeigt, welche Nährstoffe du gewählt hast.",
  "m"
 ],
 "handvoll": [
  "Was liefert eine Handvoll Nüsse?",
  "Bei 25 g liegen Erdnüsse beim Eiweiß vor Mandeln und Walnüssen.",
  "Der längste Balken zeigt den höchsten Wert. Du kannst zwei Sorten oben festhalten.",
  "key"
 ],
 "proteinrang": [
  "Was liefert mehr Eiweiß?",
  "Pro 100 g liegt Seitan vorn, pro 100 kcal die Hähnchenbrust.",
  "Lies jede Seite von oben nach unten. Kreuzen sich die Linien, wechselt die Reihenfolge. Die Höhe zeigt den Platz, nicht den Abstand.",
  "key"
 ],
 "proteinmix": [
  "Wie ergänzen sich Bulgur und Linsen?",
  "Verschiebe das Mischverhältnis und beobachte den kürzesten Balken.",
  "Jeder Balken steht für einen Eiweißbaustein oder eine Gruppe. Der kürzeste bestimmt den Vergleichswert. Die Linie markiert das Referenzmuster, keinen persönlichen Tagesbedarf.",
  "x"
 ],
 "aminosaeuren": [
  "Welcher Eiweißbaustein ist am knappsten?",
  "Bei Tofu und Ei begrenzen unterschiedliche Aminosäuren den Vergleichswert.",
  "Pro Lebensmittel siehst du die Aminosäuregruppe mit dem niedrigsten Verhältnis zum Referenzmuster. Die Verdaulichkeit ist hier nicht eingerechnet.",
  "sort"
 ],
 "rezeptwechsel": [
  "Was ändert sich zwischen zwei Rezeptvarianten?",
  "Vergleiche bei einem Gericht zwei Varianten in Prozent oder in den jeweiligen Einheiten.",
  "Links von der Mitte bedeutet weniger, rechts mehr. Prüfe, welche Rezeptvariante als Ausgangspunkt dient.",
  "dish"
 ],
 "salz": [
  "Welche Zutat bringt am meisten Salz mit?",
  "Im gezeigten Gericht liefert der Seitan mehr Salz als das beim Kochen zugesetzte Salz.",
  "Jede Stufe fügt das Salz einer Zutat hinzu. Der letzte Balken zeigt die Summe. Ändere zum Beispiel die Menge einer Zutat.",
  "factor"
 ],
 "belag": [
  "Was ändert sich auf dem Brot?",
  "Der Räuchertofu im Beispiel enthält weniger gesättigte Fette, aber etwas mehr Salz als Cheddar.",
  "Wähle zwei Beläge. Vergleiche sie bei gleichem Gewicht oder bei gleicher Eiweißmenge. Jede Zeile hat eine eigene Skala.",
  "unit"
 ],
 "phasen": [
  "Wann entstehen welche Umweltwirkungen?",
  "Im deutschen Modell entfallen zusammen rund 62 % auf Anbau und Tierhaltung.",
  "Lies eine Zeile von links nach rechts. Je kräftiger die Farbe, desto größer der Anteil dieser Produktionsphase.",
  "impact"
 ],
 "flaechen": [
  "Wie weit liegen die Umweltwerte auseinander?",
  "Die Quadrate zeigen Umweltwerte. Ihre Größe entspricht keiner landwirtschaftlichen Fläche.",
  "Vergleiche die ganze Fläche der Quadrate. Ein doppelt so breites Quadrat steht für den vierfachen Wert.",
  "key"
 ],
 "umweltwert": [
  "Wie unterscheiden sich zwei Lebensmittel?",
  "Klima, Wasserknappheit, fossile Energie und Süßwasser lassen sich getrennt vergleichen.",
  "Vergleiche die beiden Seiten immer Zeile für Zeile. Der Gesamtwert oben fasst 16 unterschiedlich gewichtete Wirkungen zusammen.",
  "a"
 ],
 "datenqualitaet": [
  "Wie verlässlich sind die Umweltdaten?",
  "Die Datenqualität sagt etwas über das Modell aus. Wie hoch die Emissionen sind, ist eine andere Frage.",
  "Die Bewertung reicht von 1 bis 5. Die gestrichelte Linie bei 3 ist eine Orientierung von Foodie. Öffne eine Zeile für den verwendeten Datensatz.",
  "scope"
 ],
 "preis-protein": [
  "Wie viel Eiweiß bekomme ich für mein Geld?",
  "Oben links liegen Zutaten mit viel Eiweiß und niedrigem Preis pro Portion.",
  "Jeder Punkt steht für eine Zutat. Weiter rechts wird es teurer, weiter oben nimmt der Eiweißgehalt zu.",
  "m"
 ],
 "proteinpreis": [
  "Was kostet die gleiche Menge Eiweiß?",
  "Für 10 g Eiweiß braucht man hier mehr Tofu als Putenbrust. Die Preise beziehen sich auf diese unterschiedlichen Mengen.",
  "Der Balken zeigt den Preis für dein Eiweißziel. Darunter steht, wie viel du dafür von der jeweiligen Zutat bräuchtest.",
  "grams"
 ],
 "mahlzeiten": [
  "Wie unterscheiden sich 15 Rezeptvarianten?",
  "Fünf Gerichte mit jeweils drei Varianten. Vergleiche Preis, Energie und Eiweiß.",
  "Die drei Symbole stehen für die Rezeptvarianten. Weiter rechts bedeutet mehr. Vergleiche immer dieselbe Kennzahl.",
  "basis"
 ],
 "tausch": [
  "Was ändert ein Tausch von Hack zu Tofu?",
  "Bei gleichem Gewicht hat der Tofu im Beispiel weniger Kalorien und weniger Eiweiß.",
  "Lies von der bisherigen zur neuen Zutat. Die letzte Spalte zeigt den Unterschied. Die farbliche Bewertung richtet sich nach dem jeweils angenommenen Ziel.",
  "m"
 ],
 "brot": [
  "Wie viel steckt in einer Scheibe Belag?",
  "Schon bei 30 g unterscheiden sich Aufstriche und Käse bei Eiweiß, Energie und Preis.",
  "Vergleiche dieselbe Farbe über mehrere Beläge hinweg. Brot und Butter zählen hier nicht mit.",
  "m"
 ],
 "prioritaeten": [
  "Was passt zu meinem Ziel?",
  "Bei Eiweiß, Preis und Umweltwert landen unterschiedliche Lebensmittel auf dem ersten Platz.",
  "Wähle eine Kennzahl. Die Sortierung darunter richtet sich nach diesem Ziel. Achte auf die jeweils genannte Bezugsmenge.",
  "key"
 ]
};

const chapters={ernaehrung:'Ernährung',gesundheit:'Gesundheit',umwelt:'Umwelt & Gesellschaft',alltag:'Alltag'};
const chapter=k=>'einstieg/kapitel/'+k;
const group=(k,g)=>g==='protein'?chapter(g):chapter(k)+'/'+g;
const badge=key=>key==='umwelt'?'Umwelt':chapters[key];
const entries=new Map(),groups={};
const calc=new Set('einstieg/ausprobieren bedarf mix vergleich fleisch abnehmen/fxCurve abnehmen/bilanz abnehmen/getraenk abnehmen/portion abnehmen/brotzeit abnehmen/faser gerichte budget preise klein ersatz tausch portionen teller tage'.split(' '));
const graph=new Set('einstieg/ausprobieren wirkung wirkung/blutdruck abnehmen/fxCurve abnehmen/brotzeit abnehmen/volumen abnehmen/portion abnehmen/faser portionen mix vergleich'.split(' '));
for(const [k,list] of Object.entries(FoodieKapitel.gruppen)){
 for(const [g,label,tip,items] of list){
  groups[g]={k,label};

  items.forEach(([key,title,desc])=>{
    const dest=FoodieKapitel.ziel(key), card=cards[key.slice(1)];
    const r=entries.get(dest)||{dest,k,g,title:card?.[0]||title,desc:card?.[1]||desc,
      img:icon(key),card,calc:calc.has(dest),graph:!!card||graph.has(dest),topics:[]};
    r.topics.push(g);
    entries.set(dest,r);
  });
 }
}
const extra=[
 ...menus.map(m=>['rezepte','gerichte/'+m.slug,m.title,m.time+' · '+m.variants.map(v=>v[0]).join(' / '),'']),
 ['planen','einstieg/ideen','Was möchtest du heute verändern?','Einstiege zu häufigen Fragen rund ums Essen.',''],
 ['mikro','ersatz/drinks','Haferdrink und Sojadrink','Nährstoffe beider Drinks bei gleichem Gewicht vergleichen.',''],
 ['gewicht','beratung/kraft','Muskelerhalt besprechen','Eine Frage zum Krafttraining für den nächsten Termin.',''],
 ['einkaufen','atlas/preise','Lebensmitteldaten nach Preis','Produkte nach dem Preis für die gleiche Eiweißmenge ordnen.',''],
 ['formen','einstieg/grundlagen','Was empfiehlt die DGE für den Alltag?','Lebensmittelauswahl bei Mischkost.',''],
 ['formen','einstieg/warum','Warum pflanzenbetont essen?','Gesundheit und Umwelt im Vergleich.',''],
 ['protein','einstieg/zutaten','Welche Alternativen zu Fleisch gibt es?','Linsen, Tofu, Tempeh und Seitan.',''],
 ['rezepte','einstieg/gerichte','Ein Gericht, drei Varianten','Rezeptvarianten pro Portion gegenüberstellen.','g'],
 ['arbeit','einstieg/folgen','Was bedeutet die Wahl für Mensch, Tier und Umwelt?','Vom Anbau bis zum Einkauf.',''],
 ['planen','start/plotAxis','Wo liegen die Zutaten im Vergleich?','Wähle die waagerechte Achse und vergleiche die Punkte der Zutatensuche.','g','plotAxis'],
 ['klima','umwelt/ecoInputs','Zwei Portionen, fünf Umweltwirkungen','Lege zwei Lebensmittel und Mengen fest und betrachte jede Wirkung einzeln.','gr','ecoInputs'],
 ['tauschen','portionen/pfFrom','Was ändert ein Tausch bei gleicher Menge?','Wechsle die Produkte und lies die Differenz im Portionsvergleich ab.','r','pfFrom'],
 ['planen','teller/tagesziel','Wie viel vom Tagesziel ist erreicht?','Passe die Zielwerte für deinen Beispielteller an.','r','dayTarget'],
 ['makro','ernaehrung/heat','Welche Nährstoffe stecken wo?','Je kräftiger die Farbe, desto höher der Wert in derselben Spalte.','g','heat'],
 ['makro',chapter('ernaehrung')+'/makrobild','Wie verteilt sich die Energie?','Vergleiche die Anteile von Fett, Eiweiß und Kohlenhydraten in zwei Varianten einer Bolognese.','g','makrobild'],
 ['protein','bedarf/prCalories','Was bedeuten Energieanteile in Gramm?','Ändere die Tagesenergie und lies die Eiweißmenge für den Beispielanteil ab.','r','prCalories'],
 ['gewicht','abnehmen','Satt essen mit weniger Energie','Alle Erklärungen und Rechenbeispiele zum Abnehmen.',''],
 ['gewicht','abnehmen/beispiele','Vier kleine Änderungen im Vergleich','Sieh, wie viel Energie ein einzelner Tausch über den Tag ausmacht.','g'],
 ['wasser','umwelt/envAxis','Klima und Wasser im Vergleich','Wähle die zweite Achse und vergleiche die Beispielportionen.','g','envAxis'],
 ['wasser','umwelt/tabelle','Alle fünf Werte als Tabelle','27 Lebensmittel mit Mengen, Einheiten und Rechenweg nachschlagen.',''],
 ['klima','umwelt/chain','Vom Acker bis zur Küche','Verfolge die einzelnen Schritte der Herstellung.','g','chain'],
 ['wasser',chapter('umwelt')+'/belagbild','Wie unterscheiden sich zwei Brotbeläge?','Vergleiche die Balken für Klima und Wasserknappheit je 30 g Belag.','g','belagbild'],
 ['kosten','gesellschaft/budgetInputs','Was kostet eine Portion?','Vergleiche zwei Grundpreise pro Portion und für je 10 g Eiweiß.','r','budgetInputs'],
 ['rezepte',chapter('alltag')+'/bolognese/halb','Bolognese','Vergleiche das Original mit einer halb und einer ganz getauschten Variante.','gr'],
 ['rezepte',chapter('alltag')+'/curry/halb','Curry','Verändere die Zutaten und vergleiche die Varianten.','gr'],
 ['rezepte',chapter('alltag')+'/brot/halb','Brotzeit','Wechsle die Zusammensetzung und die Anzahl der Portionen.','gr']
];
for(const [g,dest,title,desc,kind,target] of extra){
 entries.set(dest,{dest,k:groups[g].k,g,title,desc,topics:[g],target,graph:kind.includes('g'),calc:kind.includes('r')});
}
// Auch die Hintergrundseiten sind reguläre Such- und Navigationsziele.
const project=[
 ['autor','Über Foodie','Idee, Redaktion, Unabhängigkeit und Datenschutz'],
 ['quellen','Daten und Rechenwege','Messwerte, Schätzungen, Formeln und Methoden']
];
for(const [dest,title,desc] of project)entries.set(dest,{dest,title,desc,topics:[],project:true});
const rows=[...entries.values()];
entries.get('einstieg/ausprobieren').img=icon('gerichte');
entries.get('einstieg/gerichte').img=icon('kochen');
for(const [slug,name] of [['spaghetti','bolognese'],['curry','curry']])entries.get('gerichte/'+slug).img='<img alt="" src="bilder/'+name+'.webp">';
entries.get('wirkung/blutdruck').target='saltStudyPanel';
entries.get('umwelt/kalender').graph=true;
entries.get('umwelt/kalender').target='calendar';
entries.get('portionen').target='pfMatrix';
const bars='<svg viewBox="0 0 116 74" aria-hidden="true"><path d="M12 16H76M12 58H53" stroke="#286858" stroke-width="10"/><path d="M12 37H103" stroke="#d88c47" stroke-width="10"/></svg>';
const slider=entries.get('bedarf').img;
const glyph=content=>'<svg aria-hidden="true" viewBox="0 0 116 74">'+content+'</svg>';
const cells=glyph(Array.from({length:32},(_,i)=>'<rect x="'+(4+i%8*14)+'" y="'+(7+Math.floor(i/8)*16)+'" width="12" height="14" rx="2" fill="#146758" opacity="'+[.18,.52,.9,.35,.73][i%5]+'"/>').join(''));
const samples={
 heat:cells,calendar:cells,pfMatrix:cells,
 chain:glyph('<path stroke="#aac3be" stroke-width="4" d="M15 37h89"/><g fill="#146758"><circle cx="15" cy="37" r="10"/><circle cx="57" cy="37" r="15"/><circle cx="101" cy="37" r="10"/></g>'),
 envAxis:glyph('<g fill="#116552" opacity=".8"><circle cx="22" cy="49" r="13"/><circle cx="56" cy="42" r="9"/><circle cx="92" cy="22" r="19" fill="#b45931"/><circle cx="43" cy="19" r="6"/></g>'),
 fxCurve:bars,ecoInputs:bars,
 makrobild:glyph('<path d="M4 23h108M4 49h108" stroke="#5262a0" stroke-width="15"/><path d="M4 23h76M4 49h87" stroke="#a45232" stroke-width="15"/><path d="M4 23h47M4 49h60" stroke="#14674e" stroke-width="15"/>'),
 belagbild:entries.get('visualisierungen/ballaststoffe').img
};
samples.plotAxis=samples.envAxis;
samples.aaPresets=entries.get('visualisierungen/proteinmix').img;
samples.pickPreset=glyph('<path d="M10 62L102 13M10 62L102 45" stroke="#146758" stroke-width="4"/><path d="M10 62L102 29" stroke="#a45232" stroke-width="4"/>');
for(const [id,target] of Object.entries({mix:'aaPresets',vergleich:'pickPreset',preise:'priceQuery'}))entries.get(id).target=target;
for(const r of rows){
 if(samples[r.target])r.img=samples[r.target];
 if(r.dest.startsWith(chapter('alltag')+'/'))r.img='<img alt="" src="bilder/'+r.dest.split('/')[3]+'.webp">';
}

const terms={
 "einstieg/wissen":"Alltagsfragen Frühstück Wasser Getränke Vollkorn Haferdrink Sättigung Lebensmittelabfälle",
 "einstieg/ausprobieren":"Bolognese Brotzeit Curry Soja Hummus schneller Vergleich",
 "ernaehrung": "Nährstoffe verstehen Fett Trinken Ballaststoffe Vitamine Mineralstoffe Kohlenhydrate",
 "bedarf": "Wie viel Eiweiß brauche ich? Proteinbedarf Referenzwert DGE",
 "mix": "Wie ergänzen sich Eiweißquellen? Proteinqualität Aminosäuren",
 "fleisch": "Fleisch und Fisch richtig portionieren Roh gegart Gewicht",
 "fragen": "Was ist dran an Ernährungsmythen? Soja Zucker Verarbeitung Testosteron",
 "leben": "Ernährung in besonderen Lebenssituationen Schwangerschaft Alter Diabetes",
 "abnehmen": "Sättigung und Abnehmen Hunger satt BMI Adipositas",
 "wirkung": "Herz Herzinfarkt mediterran KHK CORDIOPREV Olivenöl",
 "wirkung/blutdruck":"Hypertonie Salz Blutdruck mmHg",
 "abnehmen/bilanz":"Kalorienbilanz Energiebilanz Tagesbilanz Woche Kaloriendefizit",
 "abnehmen/portion":"Blutzucker GI GL Diabetes Kohlenhydrate",
 "abnehmen/fxCurve":"Gewichtsmodell Gewichtsverlauf Hall Kilogramm kg",
 "muskeln":"Krafttraining Muskelmasse GLP-1",
 "gesundheit":"Ernährung Nieren Knochen Schilddrüse Darm Diabetes Osteoporose Kalzium Jod Herz Kreislauf Vollkorn",
 "muskeln": "Muskeln beim Abnehmen erhalten GLP-1 Medikamente",
 "halten": "Gewicht halten Hunger Gewohnheiten",
 "beratung": "Kurzinfos zum Ausdrucken Beratung Praxis",
 "umwelt": "Klima, Wasser und Saison Umweltbilanz Klimabilanz Wasserverbrauch Wasserknappheit CO2 Treibhausgase Anbau",
 "gesellschaft": "Tierwohl und Arbeitsbedingungen Lieferketten Haselnüsse Saisonkräfte Eiercode Herkunft Fairtrade",
 "gesellschaft/budgetInputs":"Grundpreis Preis pro Portion Eiweißpreis Haushaltsbudget",
 "umwelt/kalender":"Gemüse Saison Angebot Ernte Freiland Lagerware",
 "umwelt/tabelle":"Wasserverbrauch Fläche Energie Vergleich ifeu Phosphat",
 "visualisierungen/belag":"Brotvergleich Cheddar Käse Gouda Hummus Tofu Brotbelag Salz",
 "onehealth": "Was verbindet Mensch, Tier und Umwelt? One Health",
 "alltag": "Was esse ich unterwegs? Bahnhof Büro Kantine keine Zeit",
 "gerichte": "Ein Gericht in drei Varianten Tofu Curry Bolognese Burger",
 "kochen": "Schnell kochen Zutaten zubereiten Linsen Hülsenfrüchte",
 "einkauf": "Beim Einkauf entscheiden Siegel Packung Etikett",
 "budget": "Ein Wochenbudget planen Preise günstig Geld sparen",
 "preise": "Eigene Preise eintragen Kosten Lebensmittel",
 "klein": "Eine Zutat schrittweise tauschen Hummus Gouda Brotzeit Tofu Bolognese Sojagranulat",
 "ersatz": "Welche Nährstoffe ändern sich beim Tausch? Milch ersetzen Vitamin B12 Jod Calcium Eisen",
 "tausch": "Zwei Zutaten direkt vergleichen Austausch Preis",
 "start": "Passende Zutaten finden Lebensmittel Filter Protein",
 "vergleich": "Gleich viel Eiweiß vergleichen Proteinvergleich",
 "portionen": "Gleiche Portionen vergleichen Umweltwert",
 "teller": "Eine Mahlzeit zusammenstellen Tagesziel",
 "tage": "Ganze Tage vergleichen Tagesplan",
 "visualisierungen": "Alle Grafiken entdecken Diagramme",
 "quellen": "Quellen und Rechenwege Belege Studien Methodik",
 "atlas": "Lebensmitteldaten nachschlagen Daten BLS Bohnen",
 "autor": "Über Foodie Autor"
};
// Begriffe aus dem Alltag führen auch direkt zu den Einführungen.
const introductions=[
 ['ernaehrung','Grundlagen der Ernährung','gesunde Ernährung gesund essen ausgewogen'],
 ['ernaehrung/formen','Ernährungsformen','vegan vegetarisch pflanzlich pflanzenbetont omnivor mischköstlich Mischkost'],
 ['protein','Eiweißquellen','pflanzliches Eiweiß pflanzlich tierisch'],
 ['umwelt','Umwelt und Gesellschaft','nachhaltig essen nachhaltige Ernährung Ressourcen'],
 ['alltag/rezepte','Rezepte im Alltag','schnell kochen pflanzlich günstig'],
 ['alltag/einkaufen','Einkauf planen','Geld sparen preiswert einkaufen']
];
// Die Beispiele beschreiben die Aufgabe. Die Werte berechnet erst das geöffnete Werkzeug.
const examples={
 vergleich:'Wie viel Tofu oder Hähnchen liefert dieselbe Menge Eiweiß?',
 mix:'Bulgur und Linsen mischen und die Eiweißbausteine vergleichen.',
 bedarf:'Was ändert sich am Rechenbeispiel, wenn du Alter oder Gewicht änderst?',
 ersatz:'Milch und Sojadrink bei gleicher Menge auf Calcium und Jod prüfen.',
 fleisch:'Hähnchenbrust vor und nach dem Braten vergleichen.',
 'ernaehrung/heat':'Zum Beispiel Eiweiß und Ballaststoffe in Tofu und Tempeh.',
 'bedarf/prCalories':'Wie viele Gramm Eiweiß entsprechen 15 % der Tagesenergie?',
 'abnehmen/portion':'Die Portionsgröße ändern und die berechnete glykämische Last ablesen.',
 'abnehmen/bilanz':'Getränk, Brotzeit und Beilage für eine Woche kombinieren.',
 'abnehmen/beispiele':'Wasser statt Limo oder mehr Gemüse auf dem Brot?',
 'umwelt/ecoInputs':'Zwei Portionen bei Klima, Wasserknappheit und drei weiteren Umweltwerten vergleichen.',
 'umwelt/envAxis':'Wo liegen Tofu und Rindfleisch bei Klima und Wasserknappheit?',
 'umwelt/chain':'Vom Anbau über die Verarbeitung bis zur Küche.',
 'umwelt/kalender':'Wann gibt es Tomaten aus heimischem Anbau?',
 'gesellschaft/budgetInputs':'Was kosten zwei Zutaten pro Portion und für gleich viel Eiweiß?',
 gerichte:'Von der Bolognese bis zum Curry mit Einkaufsliste für ein bis sechs Portionen.',
 'einstieg/ausprobieren':'Hack durch Soja oder Käse durch Hummus ersetzen.',
 klein:'Wie verändern sich Kosten und Klima bei halb so viel Hack in der Bolognese?',
 tausch:'Eigene Mengen einsetzen und den Unterschied je Tausch und pro Woche sehen.',
 portionen:'Zum Beispiel je 120 g Hack und Tofu nach Eiweiß, Preis und Umweltwerten vergleichen.',
 'portionen/pfFrom':'Was ändert sich, wenn Tofu das Hack ersetzt?',
 'visualisierungen/proteinmix':'Was ändert sich bei mehr Linsen und weniger Bulgur?',
 'visualisierungen/rezeptwechsel':'Rinderhack oder Sojagranulat in der Bolognese vergleichen.',
 'visualisierungen/belag':'Zwei Beläge bei gleichem Gewicht oder bei gleicher Eiweißmenge vergleichen.',
 'visualisierungen/umweltwert':'Wie unterscheiden sich Tofu und Seitan bei Klima und Wasserknappheit?',
 'visualisierungen/datenqualitaet':'Für welche Zutaten sind die Umweltangaben unsicher?',
 'visualisierungen/prioritaeten':'Sortiere dieselben Lebensmittel nach Preis, Eiweiß oder Umweltwirkung.',
 'visualisierungen/mahlzeiten':'Burger, Pasta, Curry, Grillteller und Reis-Bowl in je drei Varianten.',
 'visualisierungen/flaechen':'Wie groß sind die Umweltwirkungen von Tofu und Hack bei gleicher Menge?',
 'einstieg/kapitel/alltag/bolognese/halb':'Wie verändert Sojagranulat die Sauce und die Einkaufsliste?',
 'einstieg/kapitel/alltag/curry/halb':'Hähnchen und Tofu kombinieren und für mehrere Personen planen.',
 'einstieg/kapitel/alltag/brot/halb':'Gouda und Hummus auf einem Gurkenbrot ausprobieren.'
};
const views=['themen','grafiken','rechner'];
const active=yes=>yes?'aria-current="page"':'';
const compactViews=new Set();
function collection(view,filter){
 main.dataset.list=view;
 const compactList=compactViews.has(view);
 const topic=view==='themen', graphic=view==='grafiken';
 const list=rows.filter(r=>topic||r[graphic?'graph':'calc']);
 const within=k=>list.filter(r=>r.topics.some(g=>groups[g].k===k));
 const filters=['alle',...Object.keys(chapters)].map(k=>A(chapter(view)+(k==='alle'?'':'/'+k),
   (badge(k)||'Alle')+' <small>'+(k==='alle'?list.length:within(k).length)+'</small>',active((filter||'alle')===k))).join('');
 const intro=topic?'Vier Kapitel mit allen Unterthemen. Einige Werkzeuge passen zu mehreren Themen.':graphic?
 'Wähle ein Kapitel oder öffne eine Grafik, um selbst zu vergleichen.':
 'Wähle eine Frage und probiere eigene Mengen, Preise oder Zutaten aus.';
 function entry(r,g,content,attr=''){
  return '<a data-entry href="'+toolURL(r.dest,groups[g].k+'/'+g)+'" '+attr+'>'+content+'</a>';
 }
 function item(r){
  const g=filter?r.topics.find(g=>groups[g].k===filter):r.g;
  const type=view==='rechner'?'Rechner':r.card?'Interaktiv':r.dest.startsWith(chapter('alltag'))?'Rezept':r.graph&&r.calc?'Vergleich':'Im Beitrag';
  return entry(r,g,'<span class="sample" aria-hidden="true">'+(r.img||(r.calc?slider:bars))+'</span><span class="copy"><small>'+groups[g].label+' · '+type+'</small><b>'+r.title+'</b><span>'+(examples[r.dest]||r.desc)+'</span></span><i aria-hidden="true">›</i>','class="result"');
 }
 function block(g,match){
  const found=list.filter(r=>r.topics.includes(g)&&match(r,g));
  if(!found.length)return '';
  return '<div class="subject"><h3>'+A(group(groups[g].k,g),groups[g].label+' →')+'</h3>'+
   found.map(r=>entry(r,g,r.title+'<small>'+[r.graph&&'Grafik',r.calc&&'Rechner'].filter(Boolean).join(' + ')+'</small>')).join('')+'</div>';
 }
 main.classList.toggle('compactList',compactList&&!topic);
 main.innerHTML='<div class="intro">'+(!topic?'<button id="mode" type="button" aria-controls="directory">'+(compactList?'Mit Erklärung':'Kompakt')+'</button>':'')+'<h1>Alle '+titles[view]+'</h1><p>'+intro+'</p></div><nav class="tabs" aria-label="Kapitel filtern">'+filters+'</nav>'+
 (topic?'<input id="search" aria-label="Themen durchsuchen" type="search" placeholder="Themen durchsuchen, z. B. Eiweiß">':'')+
 '<div id="directory"></div>';
 function show(){
  const words=normalize($('search')?.value||'').split(/[^a-z0-9]+/).filter(w=>w&&!['wie','das','der','und','was','kann','ich','viel','brauche','die','ist','mit'].includes(w));
  function match(r,g){
   const text=normalize([r.project?'Quellen Projekt Hintergrund':titles[groups[g].k],groups[g]?.label,r.title,r.desc,examples[r.dest],r.dest,r.graph?'Grafik Diagramm Visualisierung':'',r.calc?'Rechner':'',r.dest.startsWith('gerichte/')?'vegan vegetarisch pflanzlich Rezepte kochen':'',r.dest.startsWith('abnehmen/')?'Kalorienrechner kcal Energiebilanz':'',terms[r.dest]||''].join(' '));
   return words.every(w=>text.includes(w));
  }
  const matches=topic&&words.length?introductions.filter(([key,title,terms])=>{
   const k=key==='protein'?'ernaehrung':key.split('/')[0];
   return (!filter||k===filter)&&words.every(w=>normalize(title+' '+terms).includes(w));
  }):[];
  const start=matches.length?'<section class="projectIndex"><h2>Zum Einstieg</h2><div class="subject">'+matches.map(([key,title])=>A(chapter(key),title+' →')).join('')+'</div></section>':'';
  const projectLinks=topic&&!filter?rows.filter(r=>r.project&&match(r,'')).map(r=>'<a data-entry href="'+site(r.dest)+'">'+r.title+'</a>').join(''):'';
  const section=projectLinks?'<section class="projectIndex"><h2>'+A(chapter('quellen'),'Quellen und Projekt →')+'</h2><div class="subject">'+projectLinks+'</div></section>':'';
  $('directory').innerHTML=start+Object.keys(chapters).filter(k=>!filter||filter===k).map(k=>{
   const html=topic?Object.keys(groups).filter(g=>groups[g].k===k).map(g=>block(g,match)).join(''):
    (filter?within(k):list.filter(r=>r.k===k)).map(item).join('');
   return html?'<section><h2>'+A(chapter(k),chapters[k]+' <span>→</span>')+'</h2><div class="'+(topic?'subjects':'results')+'">'+html+'</div></section>':'';
  }).join('')+section||'<p role="status">Kein Treffer. '+(filter?'Wähle „Alle“, um in allen Kapiteln zu suchen.':'Versuche ein Stichwort wie „Eiweiß“, „vegan“ oder „Kosten“.')+'</p>';
 }
 if(topic){
  $('search').value=history.state?.query||'';
  $('search').oninput=()=>{
   history.replaceState({...history.state,query:$('search').value},'',location.href);
   show();
  };
 }
 if(!topic)$('mode').onclick=()=>{
  const compact=main.classList.toggle('compactList');
  compact?compactViews.add(view):compactViews.delete(view);
  $('mode').textContent=compact?'Mit Erklärung':'Kompakt';
 };
 show();
}
const drink=document.querySelector('#abnehmen .vxdrink');
const calcLead=document.createElement('div');
calcLead.className='calcLead';
calcLead.innerHTML='<p>Wähle ein Getränk und gib an, wie viel davon du an einem Tag durch Wasser ersetzt. Beim Kaffee zählt nur die Milch.</p>';
drink.prepend(calcLead);
const articleMenu=document.createElement('nav');
articleMenu.id='weightIndex';
articleMenu.setAttribute('aria-label','Direkt zu den Beispielen');
articleMenu.innerHTML='<h2>Was möchtest du vergleichen?</h2>'+
 [['getraenk','Getränke','Wasser statt Limo'],['brotzeit','Brotzeit','Zwei Teller vergleichen'],['volumen','Tagesmenüs','Gleiche Kalorien im Bild'],['faser','Ballaststoffe','Beilagen vergleichen'],['portion','Portionsgröße','Glykämische Last'],['bilanz','Wochenbilanz','Änderungen kombinieren'],['beispiele','Vier Beispiele','Energie im Vergleich'],['fxCurve','Gewichtsmodell','Verlauf über die Zeit']].map(([key,title,hint])=>
 A('abnehmen/'+key,'<b>'+title+' ↘</b><span>'+hint+'</span>')).join('');
el('abnehmen').querySelector('.lead').after(articleMenu);
const weight=el('abnehmen'), heading=weight.querySelector('h1'),overviewTitle=heading.textContent;
const actions=document.createElement('nav');
actions.className='healthLinks';
actions.setAttribute('aria-label','Zum Thema und zu verwandten Beispielen');
weight.querySelector('.fxSources').before(actions);
const weightTopics={
 getraenk:['Wie viel Energie spare ich mit Wasser?','Drink','dge water sugar'],
 brotzeit:['Was ändert sich, wenn Gemüse Brot ersetzt?','Bread','density mri'],
 faser:['Wie viele Ballaststoffe stecken in der Portion?','Fiber','fiberGoal mri'],
 portion:['Wie verändert die Portion die glykämische Last?',null,'giValues giCans giMath mri diabetes hypo'],
 bilanz:['Wie viel ändert sich in einer Woche?',null,'mri density tissue'],
 beispiele:['Vier kleine Änderungen im Vergleich',null,'mri tissue'],
 volumen:['Gleiche Kalorien, mehr auf dem Teller',null,'density energyNeed'],
 fxCurve:['Wie verändert sich das Gewicht mit der Zeit?',null,'hall nih']
};
const weekIntro=document.createElement('div');
weekIntro.className='weekIntro';
weekIntro.innerHTML='<p>Wähle die Änderungen, die du kombinieren möchtest. Die Rechnung vergleicht die Energie im Essen und in Getränken mit deiner bisherigen Auswahl.</p>'+
 '<div>'+A('abnehmen/getraenk','Getränk ändern')+A('abnehmen/brotzeit','Brotzeit ändern')+A('abnehmen/faser','Beilage ändern')+'</div>';
weight.querySelector('.wdBudget').prepend(weekIntro);
weight.querySelector('.wdBudget').dataset.example='bilanz';
const sources=weight.querySelector('.fxSources');
const original=sources.innerHTML;
let weekStarted=false;
function weightView(part){
 if(part==='bilanz')weekStarted=true;
 const page=Object.hasOwn(weightTopics,part)?weightTopics[part]:null;
 const [title,measure,refs]=page||[overviewTitle,null,'obesity exercise hall'];
 weight.dataset.current=page?part:'index';
 heading.textContent=title;
 document.title=title+' · Foodie';
 for(const item of weight.querySelectorAll('[data-example]')){
  item.hidden=page?item.dataset.example!==part:item.dataset.example!=='hinweise';
 }
 actions.hidden=!page;
 actions.innerHTML='';
 sources.innerHTML=original;
 if(!page)return;
 const related=part==='bilanz'?A('abnehmen/fxCurve','Zum Gewichtsmodell →')+A('abnehmen/beispiele','Vier Beispiele vergleichen'):
  part==='portion'?A(chapter('gesundheit')+'/diabetes','Zur Ernährung bei Diabetes'):
  part==='volumen'?A('abnehmen/brotzeit','Brotzeit verändern'):A('abnehmen/bilanz','Zur Wochenbilanz');
 actions.innerHTML=related+A('abnehmen','Alle Beispiele zum Abnehmen');
 if(measure){
  const button=document.createElement('button');
  button.type='button';
  button.textContent=weekStarted?'Zur Wochenbilanz hinzufügen →':'In die Wochenbilanz übernehmen →';
  button.onclick=()=>{
   // Beim ersten Übernehmen keine weiteren Beispielwerte mitrechnen.
   if(!weekStarted)el('wdUseDrink').checked=false;
   el('wdUse'+measure).checked=true;
   el('wdAuto').click();
   visit('#abnehmen/bilanz');
  };
  actions.replaceChildren(button,actions.lastElementChild);
 }
 if(part==='faser')actions.insertAdjacentHTML('beforeend',A('abnehmen/portion','Zur glykämischen Last'));
 if(part==='portion')actions.insertAdjacentHTML('afterbegin',A('abnehmen/faser','Ballaststoffe vergleichen'));
 if(part==='volumen')actions.insertAdjacentHTML('afterbegin',A(chapter('gesundheit')+'/wohlbefinden','Zur Sättigung'));
 const lines=refs.split(' ').map(key=>link(external[key][1],external[key][0])).join(' ');
 sources.innerHTML='<h2>Quellen und Rechenweg</h2><p>Geprüft am 16.12.2026</p>'+lines+
   A(chapter('quellen')+'/'+(part==='portion'?'diabetesbeleg':'gewichtbeleg'),'Einordnung und weitere Belege')+A('quellen','Daten und Rechenwege');
}


// Dieselben Zuordnungen steuern Verzeichnis, Inhaltsseiten und Rückwege.
const graphNotes={
 mahlzeiten:['rezeptdaten','Rezeptmengen und Nährwerte'],
 rezeptwechsel:['rezeptdaten','Vergleich der Rezeptvarianten'],
 salz:['rezeptdaten','Salz und Tageswerte'],
 tausch:['rezeptdaten','Nährwerte und Mengen'],
 brot:['preisbeleg','Preisbeispiele'],
 prioritaeten:['rezeptdaten','Nährwerte und Bezugsgrößen'],
 belag:['wasserbeleg','Umweltdaten der Beläge'],
 umweltwert:['wasserbeleg','Die vier Umweltwerte verstehen'],
 flaechen:['wasserbeleg','Einheiten und Gewichtung'],
 datenqualitaet:['wasserbeleg','Was die Datenqualität bedeutet'],
 phasen:['klimabeleg','Deutsches Modell und Bilanzgrenzen'],
 'preis-protein':['preisbeleg','Preisquellen und Rechenweg'],
 proteinpreis:['preisbeleg','Preisquellen und Rechenweg']
};
const impactViews={
 umwelt:['Eine Tomate aus der Nähe oder eine aus Südeuropa? Im Winter kann die Heizung im Gewächshaus fürs Klima mehr ausmachen als der Transport.','klimabeleg'],
 'umwelt/ecoInputs':['Wähle zwei Lebensmittel und passe die Mengen an. Vergleiche die beiden Balken einer Zeile. Je kürzer der Balken, desto geringer die Belastung in diesem Vergleich.','klimabeleg'],
 'umwelt/envAxis':['Was schneidet bei beiden Werten günstig ab? Sieh dir die Kreise unten links an. Tippe auf einen Kreis, um die Portion zu sehen.','klimabeleg'],
 'umwelt/chain':['Was trägt am meisten zur Umweltbelastung bei? Wähle eine Wirkung. Die Werte gelten für die Ernährung in Deutschland pro Person und Jahr, einschließlich Getränken.','klimabeleg'],
 'umwelt/kalender':['Wähle einen Monat. Die Übersicht enthält auch Lagerware und Gemüse aus geschütztem Anbau.','klimabeleg'],
 'umwelt/tabelle':['Die Tabelle zeigt alle Lebensmittel mit Werten für Klima, Wasserknappheit, Fläche, Primärenergie und Phosphatgestein aus dem deutschen Modell.','klimabeleg'],
 gesellschaft:['Was wissen wir über den Weg eines Lebensmittels? Wähle ein Beispiel und prüfe, welche Fragen zu Arbeit und Tierhaltung offenbleiben.','sozialbeleg'],
 'gesellschaft/budgetInputs':['Vergleiche den Preis pro Portion und für die gleiche Menge Eiweiß. Wenn du einen Grundpreis änderst, gilt er auch in den anderen Rechnern.','preisbeleg']
};
const siblings={
 umwelt:['umwelt/ecoInputs','umwelt/envAxis','umwelt/chain','umwelt/kalender','umwelt/tabelle'],
 gesellschaft:['gesellschaft','gesellschaft/budgetInputs','budget','onehealth']
};
el('society').prepend(el('journeyPanel'));
for(const id of Object.keys(siblings)){
 const nav=document.createElement('nav');
 nav.className='impactLinks';
 nav.setAttribute('aria-label','Weitere Vergleiche und Erklärungen');
 el(id).querySelector('.pageTry').replaceWith(nav);
}
function impactView(id,part){
 const page=el(id);
 const key=Object.hasOwn(impactViews,id+'/'+part)?id+'/'+part:id;
 const [intro,ref]=impactViews[key];
 const current=entries.get(key);
 const title=page.querySelector('h1');
 title.textContent=current.title;
 page.querySelector('.oneLine').innerHTML=intro+' '+A(chapter('quellen')+'/'+ref,'Belege','class="impactRef"');
 for(const panel of page.querySelectorAll('[data-impact]')){
  panel.hidden=panel.dataset.impact!==(key===id?'overview':part);
 }
 const links=id==='umwelt'&&key!==id?[id,...siblings[id]]:siblings[id];
 page.querySelector('.impactLinks').innerHTML='<h2>Weiter zum Thema</h2>'+links.filter(dest=>dest!==key).map(dest=>{
  const r=entries.get(dest);
  return A(dest,'<b>'+r.title+' →</b><small>'+r.desc+'</small>');
 }).join('');
 const sources=page.querySelector('.fxSources');
 sources.innerHTML='<h2>Quellen und Rechenweg</h2><p>Geprüft am 16.12.2026</p>'+
  A(chapter('quellen')+'/'+ref,'Quellen zu '+(ref==='preisbeleg'?'den Preisen':ref==='sozialbeleg'?'Arbeit und Tierwohl':'Klima und Anbau'))+
  A('quellen','Daten und Rechenwege');
 if(id==='umwelt'&&['ecoInputs','envAxis','tabelle'].includes(part)){
  sources.insertAdjacentHTML('beforeend','<p>ifeu, Deutschland 2019, bis zur Kasse. Wert je kg × Portionsgewicht in Gramm ÷ 1.000. Für das Klima werden kg CO₂e noch in g umgerechnet. Die Wasserwerte sind nach Knappheit gewichtet.</p>'+link(pdf(19),'ifeu 2020 · Tabelle 7')+A('atlas','Lebensmitteldaten'));
 }
 if(part==='envAxis')drawEco();
 if(part==='chain')sources.insertAdjacentHTML('beforeend',link(L.uba+'#page=112','UBA · Tabelle 22')+use('agL','ADEME · Linsen')+use('agT','ADEME · Tomaten'));
 if(part==='kalender')sources.insertAdjacentHTML('beforeend',use('month','NDR · Angebotsmonate'));
 if(id==='gesellschaft'&&!part)sources.insertAdjacentHTML('beforeend',use('saison','Destatis · Landwirtschaft')+use('nuss','Destatis · Haselnüsse')+use('eu','Eurostat · EU-SILC'));
 if(part==='budgetInputs')sources.insertAdjacentHTML('beforeend',A('preise','Einzelpreise und Packungsgrößen'));
 document.querySelector('meta[name=description]').content=intro;
}
const charts=rows.filter(r=>r.card);
const pager=document.createElement('div');
pager.id='dPager';
el('vxDetail').append(pager);
const intro=document.createElement('div');
intro.id='dIntro';
document.querySelector('.vxintro').prepend(intro);
// Die Standardbeispiele in der Galerie bleiben von persönlichen Änderungen unabhängig.
window.foodChart=slug=>{
 const r=entries.get('visualisierungen/'+slug);
 if(!r)return;
 const [title,,hint,field]=r.card;
 const primary=el('vxFilters').querySelector('[data-v="'+field+'"]')?.closest('label');
 if(primary)primary.classList.add('vxPrimary');
 const changed=[...el('vxFilters').querySelectorAll('select')].some(s=>s.selectedOptions.length&&!s.selectedOptions[0].defaultSelected);
 const heading=slug==='proteinpreis'||(changed&&!graphNotes[slug])?el('vxTitle').textContent:title;
 intro.innerHTML='<h1></h1>';
 intro.firstChild.textContent=heading;
 el('vxReading').textContent=hint;
 document.title=heading+' · Foodie';
 const pos=charts.indexOf(r);
 const adjacent=step=>charts[(pos+step+charts.length)%charts.length];
 const origin=new URL(location.href).searchParams.get('von')?.split('/')[1];
 const topic=r.topics.includes(origin)?origin:r.g;
 const parent=groups[topic].k;
 pager.innerHTML=A(adjacent(-1).dest,'← '+adjacent(-1).title)+A(adjacent(1).dest,adjacent(1).title+' →')+
 '<div id="related">'+(graphNotes[slug]?A(chapter('quellen')+'/'+graphNotes[slug][0],graphNotes[slug][1]+' →'):'')+(slug==='salz'?A('wirkung/blutdruck','Salz und Blutdruck →')+A('visualisierungen/belag','Salz im Belag →'):slug==='belag'?A('wirkung','Studie zur KHK →')+A('visualisierungen/salz','Salz im Gericht →'):'')+A(group(parent,topic),'Zum Thema '+groups[topic].label+' →')+A(chapter('grafiken')+'/'+parent,'Grafiken zu '+chapters[parent]+' →')+A('quellen','Daten und Rechenwege →')+'</div>';
};
function jump(r){
 if(!r?.target)return false;
 if(r.dest==='ernaehrung/heat'||r.dest==='portionen/pfFrom'){
  const heading=el(r.dest.split('/')[0]).querySelector('h1');
  heading.tabIndex=-1;
  heading.focus({preventScroll:true});
  window.scrollTo(0,0);
  return true;
 }
 const controls={plotAxis:'scatterAxis',prCalories:'proteinEnergyRange'};
 const dest=el(controls[r.target]||r.target);
 if(!dest)return false;
 if(dest.tagName==='DETAILS')dest.open=true;
 const box=['calendar','priceQuery'].includes(dest.id)?dest:dest.hidden?el('wdFactor'):dest.closest('.panel,.fxCard,figure')||dest.closest('label')||dest;
 reveal(box);
 return true;
}
// Der direkte Weg durchs Kapitel enthält auch die vertiefenden Werkzeuge des Verzeichnisses.
function toolsFor(g,items){
 const additions=extra.filter(([topic,key])=>topic===g&&!key.startsWith(chapter(''))).map(([,key,title,desc])=>[key,title,desc]);
 return items.concat(additions);
}
return {views,entries,groups,collection,badge,jump,weightView,toolsFor,impactView};
})();
