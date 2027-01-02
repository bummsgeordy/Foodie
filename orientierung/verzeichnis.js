// Ein Eintrag je Ziel. Kapitel, Galerie und Rechner greifen auf dieselben Daten zu.
const katalog=(()=>{
const el=id=>document.getElementById(id);
const main=$('explore');
const A=(key,content,attr='')=>'<a href="'+site(key)+'" '+attr+'>'+content+'</a>';
const cards={
 "calcium": [
  "Wie viel Calcium steckt im Glas?",
  "Im Beispiel liefern Milch und angereicherter Sojadrink ähnlich viel Calcium, der Haferdrink deutlich weniger.",
  "Die Füllhöhe zeigt den gewählten Nährstoff bei gleichem Getränkegewicht. Zugesetztes Calcium steht in der Zutatenliste.",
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
  "Mit „Fixieren“ bleiben bis zu zwei Sorten vorn. So kannst du zum Beispiel erst ihr Eiweiß und dann ihren Preis vergleichen.",
  "key"
 ],
 "proteinrang": [
  "Was liefert mehr Eiweiß?",
  "Im Vergleich mit Hähnchenbrust liefert Seitan pro 100 g mehr Eiweiß, pro 100 kcal ist es umgekehrt.",
  "Kreuzen sich die Linien, wechselt die Reihenfolge. Die Höhe zeigt den Platz. Wie groß der Unterschied ist, siehst du an den Zahlen.",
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
  "Wähle ein Gericht und eine Variante. Tippe auf eine Zutat und verändere ihre Menge. Die Balken zeigen, woher das Salz kommt.",
  "dish"
 ],
 "belag": [
  "Was ändert sich auf dem Brot?",
  "Der Räuchertofu im Beispiel enthält weniger gesättigte Fette, aber etwas mehr Salz als Cheddar.",
  "Wähle zwei Beläge. Vergleiche sie bei gleichem Gewicht oder bei gleicher Eiweißmenge. Jede Zeile hat eine eigene Skala.",
  "unit"
 ],
 "phasen": [
  "Wann entstehen welche Umweltwirkungen?",
  "Im deutschen Modell entfallen rund 62 % der Treibhausgase der Ernährung auf Pflanzenbau samt Futter, Tierhaltung und Fischfang.",
  "Wähle eine Umweltwirkung. Jeder Balken zeigt den Anteil einer Phase an der Jahressumme. Tippe auf eine Phase, um sie einzuordnen.",
  "impact"
 ],
 "flaechen": [
  "Wie weit liegen die Umweltwerte auseinander?",
  "Die Quadrate zeigen Umweltwerte. Ihre Größe entspricht keiner landwirtschaftlichen Fläche.",
  "Vergleiche die Fläche der Quadrate. Ein doppelt so breites Quadrat steht für den vierfachen Wert.",
  "key"
 ],
 "umweltwert": [
  "Wie unterscheiden sich zwei Lebensmittel?",
  "Vergleiche Klima, Wasserknappheit, nicht erneuerbare Energie und die mögliche Überdüngung von Süßwasser und Meeren.",
  "AGRIBALYSE 4.0 · Frankreich · gleiche Menge in Gramm. Vergleiche die fünf Werte jeweils innerhalb einer Zeile.",
  "a"
 ],
 "datenqualitaet": [
  "Wie verlässlich sind die Umweltdaten?",
  "Die Datenqualität sagt etwas über das Modell aus. Wie hoch die Emissionen sind, ist eine andere Frage.",
  "Öffne eine Zeile, um das verwendete Lebensmittelmodell und die Quelle zu prüfen.",
  "scope"
 ],
 "preis-protein": [
  "Wie viel Eiweiß bekomme ich für mein Geld?",
  "Alle Portionen wiegen gleich viel. Eine günstige Portion kann wenig Eiweiß enthalten und dadurch pro 10 g Eiweiß teurer sein.",
  "Alle Portionen wiegen gleich viel. Oben links liegen Zutaten mit viel Eiweiß zu einem niedrigen Portionspreis.",
  "m"
 ],
 "proteinpreis": [
  "Was kosten 10 g Eiweiß?",
  "Für 10 g Eiweiß braucht man hier mehr Tofu als Putenbrust. Die Preise gelten für diese unterschiedlichen Mengen.",
  "Die Eiweißmenge bleibt gleich. Der Balken zeigt, was die dafür nötige Portion kostet. So kann eine andere Zutat günstiger sein.",
  "grams"
 ],
 "mahlzeiten": [
  "Wie unterscheiden sich 15 Rezeptvarianten?",
  "Fünf Gerichte mit jeweils drei Varianten. Vergleiche Preis, Energie und Eiweiß.",
  "Die Symbole zeigen die drei Rezeptvarianten. Vergleiche die Positionen für jeweils eine Kennzahl.",
  "basis"
 ],
 "tausch": [
  "Was ändert sich, wenn ich eine Zutat austausche?",
  "Tofu statt Rinderhack liefert im Beispiel bei gleichem Gewicht weniger Kalorien und weniger Eiweiß.",
  "Lies von der bisherigen zur neuen Zutat. Die letzte Spalte zeigt den Unterschied. Die farbliche Bewertung richtet sich nach dem jeweils angenommenen Ziel.",
  "m"
 ],
 "brot": [
  "Was liefert eine Portion Brotbelag?",
  "Schon bei 30 g unterscheiden sich Aufstriche und Käse bei Eiweiß, Energie und Preis.",
  "Vergleiche dieselbe Farbe über mehrere Beläge hinweg. Brot und Butter zählen hier nicht mit.",
  "m"
 ],
 "prioritaeten": [
  "Was passt zu meinem Ziel?",
  "Bei Eiweiß, Preis und Klimawert landen unterschiedliche Lebensmittel auf dem ersten Platz.",
  "Mit den fünf Karten wechselst du zwischen den Ranglisten. Beachte die Bezugsmenge auf jeder Karte.",
  "key"
 ]
};

const chapters={ernaehrung:'Ernährung',gesundheit:'Gesundheit',umwelt:'Umwelt & Gesellschaft',alltag:'Alltag'};
const chapter=k=>'einstieg/kapitel/'+k;
const group=(k,g)=>chapter(k)+'/'+g;
const badge=key=>key==='umwelt'?'Umwelt':chapters[key];
const entries=new Map(),groups={};
const calculators=new Set('start tagesplanung preiswert ernaehrung einstieg/ausprobieren bedarf mix vergleich fleisch abnehmen/fxCurve abnehmen/bilanz abnehmen/getraenk abnehmen/portion abnehmen/brotzeit abnehmen/faser kochbuch etikett gerichte budget preise klein ersatz portionen tage'.split(' '));
const graph=new Set('ernaehrung kochbuch einstieg/ausprobieren wirkung wirkung/blutdruck abnehmen/fxCurve abnehmen/brotzeit abnehmen/volumen abnehmen/portion abnehmen/faser portionen mix vergleich'.split(' '));
for(const [k,list] of Object.entries(FoodieKapitel.gruppen)){
 for(const [g,label,tip,items] of list){
  groups[g]={k,label};

  items.forEach(([key,title,desc])=>{
    const dest=FoodieKapitel.ziel(key), card=cards[key.slice(1)];
    const r=entries.get(dest)||{dest,k,g,title:card?.[0]||title,desc:card?.[1]||desc,
      img:icon(key),card,calc:calculators.has(dest),graph:!!card||graph.has(dest),topics:[]};
    r.topics.push(g);
    entries.set(dest,r);
  });
 }
}
const extra=[
 ...menus.map(m=>['rezepte','gerichte/'+m.slug,m.title,'Drei Varianten vergleichen · '+m.time+' · '+m.variants.map(v=>v[0]).join(' / '),'']),
 ['planen','einstieg/ideen','Was möchtest du heute verändern?','Häufige Fragen zur Ernährung im Alltag.',''],
 ['einkaufen','produktfragen','Produktfragen','Süßstoffe, Fleischersatz, Vitamine und Mineralstoffe im Alltag.',''],
 ['einkaufen','atlas/preise','Lebensmitteldaten nach Preis','Produkte nach dem Preis für die gleiche Eiweißmenge ordnen.',''],
 ['formen','einstieg/grundlagen','Was empfiehlt die DGE für den Alltag?','Lebensmittelauswahl bei Mischkost.',''],
 ['formen','einstieg/warum','Was spricht für eine pflanzenbetonte Ernährung?','Gesundheit und Umwelt im Vergleich.',''],
 ['protein','einstieg/zutaten','Welche Alternativen zu Fleisch gibt es?','Linsen, Tofu, Tempeh und Seitan.',''],
 ['rezepte','einstieg/gerichte','Ein Gericht, drei Varianten','Rezeptvarianten pro Portion gegenüberstellen.','g'],
 ['arbeit','einstieg/folgen','Ernährung und ihre Bedeutung für Mensch, Tier und Umwelt','Vom Anbau bis zum Einkauf.',''],
 ['tauschen','start/plotAxis','Wo liegen die Nahrungsmittel im Vergleich?','Wähle die waagerechte Achse und vergleiche die Punkte im Diagramm.','g','plotAxis'],
 ['klima','umwelt/ecoInputs','Zwei Portionen, fünf Umweltwirkungen','Lege zwei Lebensmittel und Mengen fest und betrachte jede Wirkung einzeln.','gr','ecoInputs'],

 ['planen','teller/tagesziel','Welchen Teil des Tages deckt die Mahlzeit ab?','Vergleiche Eiweiß und Energie mit den Tageswerten aus dem Bedarfsrechner.','r','dayTarget'],
 ['makro',group('ernaehrung','makrobild'),'Wie verteilt sich die Energie?','Vergleiche die Anteile von Fett, Eiweiß und Kohlenhydraten in zwei Varianten einer Bolognese.','g','makrobild'],
 ['gewicht','abnehmen','Satt essen mit weniger Energie','Alle Erklärungen und Rechenbeispiele zum Abnehmen.',''],
 ['gewicht','abnehmen/beispiele','Vier kleine Änderungen im Vergleich','Sieh, wie viel Energie ein einzelner Tausch über den Tag ausmacht.','g'],
 ['wasser','umwelt/envAxis','Klima und Wasser im Vergleich','Wähle die zweite Achse und vergleiche die Beispielportionen.','g','envAxis'],
 ['wasser','umwelt/tabelle','Fünf Umweltwerte pro Portion',envRows.length+' Lebensmittel mit Mengen, Einheiten und Rechenweg nachschlagen.',''],
 ['klima','umwelt/chain','Vom Acker bis zur Küche','Wähle deine Portion und vergleiche die sechs Schritte in AGRIBALYSE 4.0 und 3.2.','g','chain'],
 ['wasser',group('umwelt','belagbild'),'Wie unterscheiden sich zwei Brotbeläge?','Vergleiche die Balken für Klima und Wasserknappheit je 30 g Belag.','g','belagbild'],
 ['kosten','gesellschaft/budgetInputs','Was kostet eine Portion?','Vergleiche zwei Grundpreise pro Portion und für je 10 g Eiweiß.','r','budgetInputs'],
 ['rezepte',group('alltag','bolognese/halb'),dishes.bolognese.title,'Vergleiche das Original mit einer halb und einer ganz getauschten Variante.','gr'],
 ['rezepte',group('alltag','curry/halb'),dishes.curry.title,'Verändere die Zutaten und vergleiche die Varianten.','gr'],
 ['rezepte',group('alltag','brot/halb'),dishes.brot.title,'Wechsle die Zusammensetzung und die Anzahl der Portionen.','gr']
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
// Der Hauptort ist unabhängig von der Reihenfolge im Verzeichnis.
for(const [dest,g] of [['einstieg/wissen','planen'],['budget','einkaufen']]){
 const r=entries.get(dest);
 r.g=g;r.k=groups[g].k;
}
entries.get('gesellschaft/budgetInputs').topics.push('einkaufen');
entries.get('naehrstoffquellen').topics.push('mikro');
// Der alte Sprung zum Tagesziel bleibt erreichbar, hat aber keinen eigenen Listeneintrag.
entries.get('teller/tagesziel').nested=true;
const rows=[...entries.values()].filter(r=>!r.nested);
for(const r of rows){
 if(r.dest==='start/plotAxis')r.purpose='Diagramm in „Nahrungsmittel finden“';
 if(r.dest==='atlas/preise')r.purpose='Preistabelle in „Lebensmitteldaten“';
 if(r.dest==='produktfragen')r.purpose='Fragen aus dem Alltag zu Süßstoffen, Fleischersatz und Nahrungsergänzungsmitteln';
 if(r.dest==='beratung')r.purpose='Küchenfragen mit Beispielen zum Ausprobieren';
 if(r.dest==='gesundheit')r.purpose='Beispiele mit Belegen';
 if(r.dest==='kochbuch')r.purpose='Rezept kochen';
 if(r.dest==='gerichte'||r.dest.startsWith('gerichte/'))r.purpose='Varianten vergleichen';
 if(r.dest.split('/').at(-1)==='halb')r.purpose='Halben Tausch vergleichen';
}
entries.get('einstieg/ausprobieren').img=icon('gerichte');
entries.get('einstieg/gerichte').img=icon('kochen');
for(const {slug} of menus)entries.get('gerichte/'+slug).img=previewImage(dishImage(slug));
entries.get('wirkung/blutdruck').target='saltStudyPanel';
entries.get('umwelt/kalender').graph=true;
entries.get('umwelt/kalender').target='calendar';
entries.get('portionen').target='pfMatrix';
// Die Vorschauen verwenden dieselbe Grundauswahl wie die Beispiele.
// Eingaben auf den Detailseiten ändern das Motiv im Verzeichnis nicht.
const glyph=content=>'<svg aria-hidden="true" viewBox="0 0 116 74">'+content+'</svg>';
const ink='#10594d',warm='#b45c2f',pale='#dbe7e5';
const rect=(x,y,w,h,fill)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${fill}"/>`;
const words=(x,y,str,size=20,color=ink)=>`<text x="${x}" y="${y}" fill="${color}" text-anchor="middle" font-size="${size}" font-weight="650">${str}</text>`;
const plate='<circle cx="35" cy="37" r="30" fill="white" stroke="#90b5ad" stroke-width="3"/><circle cx="35" cy="37" r="21" fill="#d5e7db"/><path d="M35 16a21 21 0 0 1 0 42" fill="#ebb459"/>';
function paired(values){
 const pitch=64/values.length,h=pitch*.32;
 return glyph(values.map((pair,i)=>pair.map((v,j)=>{
  const y=5+pitch*j*.4+pitch*i;
  return rect(7,y,102,h,pale)+rect(7,y,102*v/Math.max(...pair),h,j?warm:ink);
 }).join('')).join(''));
}
function energyPreview(){
 return glyph(energyMasses().map((row,i)=>{
  const kcal=row.map((m,j)=>m*energyParts[j][2]),sum=kcal.reduce((a,b)=>a+b);
  let x=4;
  return kcal.map((v,j)=>{
   const w=108*v/sum;
   const band=rect(x,13+i*29,w,19,energyParts[j][3]);
   x+=w;
   return band;
  }).join('');
 }).join(''));
}
function heatPreview(){
 const foods=heatExampleIds.map(find);
 return glyph(hSets.base[1].slice(0,5).map((k,j)=>{
  const column=foods.map(f=>calc(f,k)),max=Math.max(...column);
  return column.map((v,i)=>rect(5+j*22,2+i*9,19,7,heatColors[heatTone(k)][max?Math.round(v/max*5):0])).join('');
 }).join(''));
}
function scatterPreview(source,xKey,yKey){
 const dots=source.map(f=>[calc(f,xKey),calc(f,yKey)]).filter(pair=>pair.every(Number.isFinite));
 const maxX=Math.max(...dots.map(pair=>pair[0])),maxY=Math.max(...dots.map(pair=>pair[1]));
 return glyph('<path fill="none" stroke="#92aca9" stroke-width="3" d="M7 5v61h105"/>'+dots.map(([x,y])=>
  `<circle cx="${14+88*x/maxX}" cy="${59-48*y/maxY}" r="5" fill="${ink}" opacity=".72"/>`
 ).join(''));
}
const tag='<path d="M5 24 31 5h60l19 32-19 32H31L5 50Z" fill="#fbe3c2"/><circle cx="24" cy="37" r="5" fill="#fff"/>';
const basket='<path d="M28 34 48 9m40 25L68 9" stroke="#bc743f" stroke-width="7" stroke-linecap="round"/><path d="M6 28h104L99 67H17Z" fill="#d1e8df" stroke="#226552" stroke-width="4"/>';
const bread=dishes.brot;
const samples={
 heat:heatPreview(),calendar:icon('tage'),makrobild:energyPreview(),
 belagbild:paired(['c','water'].map(k=>[foods[bread.a][k]*bread.m,foods[bread.b][k]*bread.n])),
 chain:glyph('<path stroke="#aac3be" stroke-width="4" d="M15 37h89"/><g fill="#146758"><circle cx="15" cy="37" r="10"/><circle cx="57" cy="37" r="15"/><circle cx="101" cy="37" r="10"/></g>'),
 envAxis:scatterPreview(envRows,'c','water'),
 ecoInputs:paired(ecoKeys.map(k=>[0,2].map(i=>calc(find(defaultEcoPair[i]),k,defaultEcoPair[i+1])))),
 plotAxis:scatterPreview(portionGroups.haupt.ids.map(find),'c','p'),
 aaPresets:glyph('<path stroke="#c48641" stroke-linecap="round" stroke-width="8" d="M12 28l7-7m8 15 7-7M10 48l6-6m20 11 5-5"/>'+words(58,45,'+',26)+'<g fill="#b65c31"><circle cx="87" cy="21" r="7"/><circle cx="80" cy="39" r="7"/><circle cx="100" cy="36" r="7"/><circle cx="93" cy="54" r="7"/></g>'),
 pickPreset:glyph('<path d="M10 62L102 13M10 62L102 45" stroke="#146758" stroke-width="4"/><path d="M10 62L102 29" stroke="#a45232" stroke-width="4"/>'),
 prCalories:glyph(words(30,44,'kcal',21)+words(67,45,'→',24,warm)+words(96,44,'g',27)),
 dayTarget:glyph(plate+words(89,46,'%',29)),
 budgetInputs:glyph(plate+words(89,46,'€',32)),

 priceQuery:glyph(tag+words(62,45,'€/kg',23))
};
const motifs={
 start:glyph([70,46,87].map((w,i)=>rect(12,10+20*i,92,10,pale)+rect(12,10+20*i,w,10,i===0?ink:warm)).join('')),
 naehrstoffquellen:previewImage(homeURL.href+'eiweissquellen.webp'),
 ernaehrung:samples.heat,preiswert:glyph('<circle cx="40" cy="37" r="31" fill="#d9eae1"/><circle cx="40" cy="37" r="22" fill="#448371"/><path d="M40 15v22h22a22 22 0 0 0-22-22" fill="#ecb65c"/><circle cx="84" cy="46" r="22" fill="#f8eaca"/>'+words(84,54,'€',25)),
 kochbuch:glyph('<path d="M22 18v18h36m36-18v18H58v22" stroke="#296858" stroke-width="4" fill="none"/>'+rect(4,3,36,19,warm)+rect(76,3,36,19,ink)+rect(36,49,44,21,ink)),
 etikett:glyph(tag+words(67,44,'100 g',19)),
 bedarf:glyph('<rect x="9" y="6" width="70" height="62" rx="10" fill="#cfe5df"/><path d="M22 23q22-16 44 0L55 37H33Z" fill="white"/><path stroke="#b65c31" stroke-width="4" d="M44 36l8-16"/>'+words(44,59,'kg')+words(98,44,'g',25)),
 fleisch:glyph('<path d="M6 20h70a35 35 0 0 1-70 0" fill="#526b74"/><path d="M74 24l34-13" stroke="#354d53" stroke-width="9" stroke-linecap="round"/><path d="M21 17q-7-6 0-13m17 13q-7-6 0-13m17 13q-7-6 0-13" stroke="#b25e34" stroke-width="4" fill="none"/>'+words(85,59,'g',24)),
 ersatz:glyph('<path d="M6 22 17 7h23l10 15v43H6Z" fill="#c6d6ee"/><path d="M66 22 77 7h23l10 15v43H66Z" fill="#c6e4d7"/><path d="M6 22h44m16 0h44" stroke="#536873" stroke-width="3"/>'+words(28,52,'Ca',22)+words(88,52,'Jod',21)),
 klein:glyph([0,.5,1].map((t,i)=>rect(4+i*38,17,31,40,'#e5ad5b')+rect(4+i*38,17,31*t,40,ink)).join('')),
 portionen:glyph('<g transform="translate(0 11) scale(.7)">'+plate+'</g><g transform="translate(66 11) scale(.7)">'+plate+'</g>'+words(58,45,'=',22)),
 'abnehmen/portion':icon('teller'),
 'abnehmen/beispiele':glyph(words(58,28,'kcal',24)+[0,1,2,3].map(i=>rect(5+i*28,41,23,23,pale)+words(17+i*28,59,i+1,17)).join('')),
 budget:glyph(basket+words(58,58,'€',29)),
 tausch:glyph('<path d="M11 23h90l-14-14m18 42H15l14 14" stroke="#10594d" stroke-width="7" stroke-linejoin="round" fill="none"/>'),
 teller:previewImage(homeURL.href+'portionen-mittag.webp'),
 tage:previewImage(homeURL.href+'portionen-tag.webp'),
 gerichte:previewImage(homeURL.href+'bilder/burger.webp')
};
for(const [id,target] of Object.entries({mix:'aaChoices',vergleich:'pickPreset',preise:'priceQuery'}))entries.get(id).target=target;
for(const r of rows){
 r.img=samples[r.target]||motifs[r.dest]||r.img||icon('lesen');
 if(r.dest==='tagesplanung')r.img=glyph(rect(8,8,98,58,'#def0e9')+rect(19,20,52,6,ink)+rect(19,33,76,6,warm)+rect(19,46,36,6,ink));
 else if(r.dest.startsWith(chapter('alltag')+'/'))r.img=previewImage(homeURL.href+'bilder/'+r.dest.split('/')[3]+'.webp');
}

const terms={
 "einstieg/wissen":"Alltagsfragen Frühstück Wasser Getränke Vollkorn Haferdrink Sättigung Lebensmittelabfälle",
 "einstieg/ausprobieren":"Bolognese Brotzeit Curry Soja Hummus schneller Vergleich",
 "ernaehrung": "Nährstoffe verstehen Fett Trinken Ballaststoffe Vitamine Mineralstoffe Kohlenhydrate",
 "bedarf": "Wie viel Eiweiß brauche ich? Energiebedarf kcal Kalorien Proteinbedarf Referenzwert DGE",
 "mix": "Wie ergänzen sich Eiweißquellen? Proteinqualität Aminosäuren",
 "fleisch": "Fleisch und Fisch richtig portionieren Roh gegart Gewicht verarbeitetes rotes Fleisch Darmkrebs Risiko Salami Geflügel IARC",
 "fragen": "Was ist dran an Ernährungsmythen? Soja Zucker Verarbeitung Testosteron",
 "leben": "Ernährung in besonderen Lebenssituationen Schwangerschaft Alter Diabetes vegan Kinder Jugendliche Vitamin B12",
 "abnehmen": "Sättigung und Abnehmen Hunger satt BMI Adipositas",
 "wirkung": "Herz Herzinfarkt mediterran KHK CORDIOPREV Olivenöl",
 "wirkung/blutdruck":"Hypertonie Salz Blutdruck mmHg",
 "abnehmen/bilanz":"Kalorienbilanz Energiebilanz Tagesbilanz Woche Kaloriendefizit",
 "abnehmen/portion":"Blutzucker GI GL Diabetes Kohlenhydrate HbA1c Langzeitblutzucker",
 "abnehmen/fxCurve":"Gewichtsmodell Gewichtsverlauf Hall Kilogramm kg",
 "gesundheit":"Ernährung Nieren Knochen Schilddrüse Darm Diabetes Osteoporose Kalzium Jod Herz Kreislauf Vollkorn",
 "muskeln": "Muskeln beim Abnehmen erhalten GLP-1 Medikamente Krafttraining Muskelmasse",
 "halten": "Gewicht halten Hunger Gewohnheiten",
 "produktfragen": "Produktfragen Fragen aus dem Alltag Süßstoffe Süßungsmittel Sucralose Xylit Sorbit Zero Fleischersatzprodukte Aufschnitt Nahrungsergänzungsmittel Präparate Vitamine B6 B12 Vitamin D Mineralien Mineralstoffe Eisen Calcium Magnesium Omega-3 Fischöl Allergie Wechselwirkungen",
 "beratung": "Küchenfragen Fragen aus dem Alltag Zutaten tauschen Teller teilen Salz Jod Budget Appetit Linsen Fett LDL Getränke Blutdruck Diabetes Leber Eiweiß Muskelerhalt",
 "umwelt": "Klima, Wasser und Saison Umweltbilanz Klimabilanz Wasserverbrauch Wasserknappheit CO2 Treibhausgase Anbau",
 "gesellschaft": "Tierwohl und Arbeitsbedingungen Lieferketten Haselnüsse Saisonkräfte Eiercode Herkunft Fairtrade",
 "gesellschaft/budgetInputs":"Grundpreis Preis pro Portion Eiweißpreis Haushaltsbudget",
 "umwelt/kalender":"Gemüse Saison Angebot Ernte Freiland Lagerware",
 "umwelt/tabelle":"Wasserverbrauch Fläche Energie Vergleich ifeu Phosphat",
 "visualisierungen/belag":"Brotvergleich Cheddar Käse Gouda Hummus Tofu Brotbelag Salz",
 "onehealth": "Was verbindet Mensch, Tier und Umwelt? One Health",
 "alltag": "Was esse ich unterwegs? Bahnhof Büro Arbeit Kantine Tankstelle Supermarkt Brotdose Pausenbrot Brotzeit Snack Snacks Pause heute Frühstück Mittag Mittagessen Arbeit Arbeitspause Essen unterwegs Büro Zeit kürzeste Zeit schnell etwas mitnehmen zum Mitnehmen einpacken Lunchbox 5 Minuten ohne Kühlschrank ohne Kühlung ungekühlt haltbar ohne Besteck ohne Kochen essen kalt unterwegs Erdnussmus Alltag Mittagspause fertig vegan vegetarisch",
 "einstieg/kapitel/alltag/bolognese/halb": "Spaghetti Bolognese weniger Fleisch Hack Hackfleisch reduzieren ersetzen die Hälfte halb tauschen Soja Sojagranulat halbieren austauschen",
 "einstieg/kapitel/alltag/curry/halb": "Curry halb tauschen die Hälfte Hähnchen mit Tofu ersetzen",
 "einstieg/kapitel/alltag/brot/halb": "Brotzeit Belag Gouda durch Hummus ersetzen",
 "kochbuch":"Kochbuch Rezepte Kochen Kochmodus Zubereitung Tofu Zutaten Preis Kosten Timer Ablaufdiagramm "+window.cookTerms,
 "etikett":"Wie lese ich die Nährwertangaben auf dem Etikett? Wie soll ich die Nährwertangaben bei Lebensmitteln lesen? Was steht auf dem Etikett? Zutaten Zutatenliste Nährwerttabelle Nährwertkennzeichnung verstehen Lebensmittel Packung Verpackung Salz Natrium Produktvergleich Praxistipp Zucker davon Allergene Nahrungsergänzung Präparate Kreatin Fischöl Algenöl EPA DHA Omega-3 Magnesium Vitamin B6 Vitamin D Süßstoffe Süßungsmittel Aspartam Getränke Light Cola Zero Zuckeralkohole Fleischersatz pflanzliches Hack Schnitzel Aufschnitt",
 "gerichte": "Ein Gericht in drei Varianten Tofu Curry Bolognese Burger",
 "kochen": "Schnell kochen Zutaten zubereiten Linsen Hülsenfrüchte",
 "einkauf": "Beim Einkauf entscheiden Siegel Packung Etikett",
 "budget": "Ein Wochenbudget planen Preise günstig Geld sparen",
 "preise": "Eigene Preise eintragen Kosten Lebensmittel",
 "klein": "Eine Zutat schrittweise tauschen Hummus Gouda Brotzeit Tofu Bolognese Sojagranulat",
 "ersatz": "Welche Nährstoffe ändern sich beim Tausch? Milch ersetzen Vitamin B12 Jod Calcium Eisen",
 "tausch": "Zwei Zutaten direkt vergleichen Austausch Preis",
 "start": "Diagramm Zutaten finden Passende Nahrungsmittel finden Lebensmittel Filter Protein Eiweiß Klima Ziel Preis Gewichten Rangliste Balance Schwerpunkte",
 "vergleich": "Gleich viel Eiweiß vergleichen Proteinvergleich",
 "portionen": "Gleiche Portionen vergleichen Umweltwert",
 "tagesplanung":"Tagesplanung Tagesplan Mahlzeiten planen Apfel Frühstück Lebensmittel speichern eigenes Rezept Kalorien Tagesbilanz Nährwerte",
 "teller": "Eine Mahlzeit zusammenstellen Tagesziel",
 "tage": "Ganze Tage vergleichen Tagesplan",
 "visualisierungen": "Alle Grafiken entdecken Diagramme",
 "quellen": "Quellen und Rechenwege Belege Studien Methodik",
 "atlas": "Lebensmitteldaten nachschlagen Daten BLS Bohnen",
 "autor": "Über Foodie Autor"
};
// Begriffe aus dem Alltag führen auch direkt zu den Einführungen.
const introTerms={
 'ernaehrung/formen':'vegan vegetarisch pflanzlich pflanzenbetont omnivor mischköstlich Mischkost',
 'ernaehrung/protein':'Eiweißquellen pflanzliches Eiweiß pflanzlich tierisch',
 'gesundheit/wohlbefinden':'Wie bleibe ich länger satt bleiben Sättigung sättigendes Frühstück morgens schnell wieder Hunger Haferflocken Obst',
 'gesundheit/grundlagen':'gesunde Ernährung Energiebilanz Nährstoffquellen Fettqualität Eiweißqualität hochwertige Kohlenhydrate Mikronährstoffe Faustregeln',
 'alltag/tauschen':'Zutaten tauschen Nahrungsmittel austauschen vergleichen',
 'alltag/rezepte':'Hauptgerichte vergleichen günstig pflanzlich Varianten Einkaufsliste',
 'alltag/planen':'Rezeptbilanz Tagesplanung Lebensmittel eigene Mahlzeiten Eiweiß Kalorien Kochsalz Kohlenhydrate Fett gesättigte Fettsäuren freie Zucker Ballaststoffe Mahlzeiten planen Tagesbilanz',
 'alltag/einkaufen':'Geld sparen preiswert einkaufen Einkauf planen'
};
const introductions=[
 ['ernaehrung',titles.ernaehrung,'gesunde Ernährung gesund essen ausgewogen'],
 ['umwelt',titles.umwelt,'nachhaltig essen nachhaltige Ernährung Ressourcen'],
 ...Object.entries(gruppen).flatMap(([k,topics])=>topics.map(([id,label,hint])=>{
  const key=k+'/'+id;
  return [key,label,[hint,introTerms[key]].join(' ')];
 }))
];
// Die Beispiele beschreiben die Aufgabe. Die Werte berechnet erst das geöffnete Werkzeug.
const examples={
 vergleich:'Wie viel Tofu, Rinderhack oder Hähnchen liefert gleich viel Eiweiß?',
 mix:'Bulgur und Linsen mischen und die Eiweißbausteine vergleichen.',
 bedarf:'Deine Angaben bestimmen die Tageswerte für Energie und Eiweiß in Rezepten und Tagesplanung.',
 start:'Sortiere nach deinen Schwerpunkten und prüfe das Ergebnis im Diagramm.',
 tage:'Vergleiche zwei Beispielmenüs. Dein Tagesplan bleibt unverändert.',
 tagesplanung:'Vom Apfel bis zum Rezept · welche Mengen und Nährwerte kommen in deinem Tagesplan zusammen?',
 kochbuch:'Wähle ein Rezept, starte den Kochmodus oder füge eine Portion zum Tagesplan hinzu.',
 ersatz:'Milch und Sojadrink bei gleicher Menge auf Calcium und Jod prüfen.',
 fleisch:'Hähnchenbrust vor und nach dem Braten vergleichen.',
 'ernaehrung':'Vergleiche zwei Lebensmittel direkt, etwa Haferflocken und Müsli pro 100 g.',
 'abnehmen/portion':'Was passiert mit der glykämischen Last, wenn du die Reismenge halbierst?',
 'abnehmen/bilanz':'Wochenbilanz · Wie viele kcal ändern sich, wenn du mehrmals pro Woche Limo durch Wasser ersetzt?',
 'abnehmen/beispiele':'Wasser statt Limo oder mehr Gemüse auf dem Brot?',
 'umwelt/ecoInputs':'ifeu · Deutschland. Passe zwei Portionsgrößen an und vergleiche sie auch in der Tabelle.',
 'umwelt/envAxis':'Wo liegen Tofu und Rindfleisch bei Klima und Wasserknappheit?',
 'umwelt/chain':'Wie viel trägt der Transport von Tomaten zum Klimawert bei?',
 'umwelt/kalender':'Wann gibt es Tomaten aus heimischem Anbau?',
 'gesellschaft/budgetInputs':'Was kosten zwei Nahrungsmittel pro Portion und pro 10 g Eiweiß?',
 'visualisierungen/preis-protein':'Gleich schwere Portionen · Was kosten sie und wie viel Eiweiß enthalten sie?',
 'visualisierungen/proteinpreis':'Gleich viel Eiweiß · Wie viel kostet die dafür nötige Menge?',
 budget:'Pro Packung · Was kostet der Wocheneinkauf und was bleibt übrig?',
 preiswert:'Pro Tag · Stelle drei Mahlzeiten für ein Tagesbudget zusammen.',
 gerichte:'Von der Bolognese bis zum Curry mit Einkaufsliste für ein bis sechs Portionen.',
 'einstieg/ausprobieren':'Hack durch Soja oder Käse durch Hummus ersetzen.',
 klein:'Wie verändern sich Kosten und Klima bei halb so viel Hack in der Bolognese?',
 tausch:'Eigene Mengen einsetzen und den Unterschied je Tausch und pro Jahr sehen.',
 portionen:'Wechsle zu gleich viel Eiweiß oder eigenen Mengen. Dort siehst du auch die Veränderung pro Jahr.',

 'visualisierungen/proteinmix':'Was ändert sich bei mehr Linsen und weniger Bulgur?',
 'visualisierungen/rezeptwechsel':'Rinderhack oder Sojagranulat in der Bolognese vergleichen.',
 'visualisierungen/belag':'Zwei Beläge bei gleichem Gewicht oder bei gleicher Eiweißmenge vergleichen.',
 'visualisierungen/umweltwert':'AGRIBALYSE 4.0 · Frankreich. Vergleiche Tofu und Seitan bei gleichem Gewicht.',
 'visualisierungen/datenqualitaet':'Für welche Zutaten sind die Umweltangaben unsicher?',
 'visualisierungen/prioritaeten':'Sortiere dieselben Lebensmittel nach Preis, Eiweiß oder Umweltwirkung.',
 'visualisierungen/mahlzeiten':'Burger, Pasta, Curry, Grillteller und Reis-Bowl in je drei Varianten.',
 'visualisierungen/flaechen':'Wie groß sind die Umweltwirkungen von Tofu und Hack bei gleicher Menge?',
 'einstieg/kapitel/alltag/bolognese/halb':'Wie verändert Sojagranulat die Sauce und die Einkaufsliste?',
 'einstieg/kapitel/alltag/curry/halb':'Hähnchen und Tofu kombinieren und für mehrere Personen planen.',
 'einstieg/kapitel/alltag/brot/halb':'Gouda und Hummus auf einem Gurkenbrot ausprobieren.'
};
// Eine Aktion pro Ziel, unabhängig davon, über welche Liste man einsteigt.
const entryActions={
 ernaehrung:'Nahrungsmittel auswählen',bedarf:'Tagesbedarf berechnen',vergleich:'Eiweißmenge festlegen',
 mix:'Mischung ändern',ersatz:'Getränke austauschen',fleisch:'Rohgewicht umrechnen',
 'abnehmen/volumen':'Portionen ansehen','abnehmen/faser':'Portionen anpassen',
 'abnehmen/getraenk':'Getränke ersetzen','abnehmen/bilanz':'Tausch zusammenstellen',
 'abnehmen/brotzeit':'Belag wechseln','abnehmen/fxCurve':'Verlauf abschätzen','abnehmen/portion':'Menge ändern',
 wirkung:'Studienergebnisse lesen','wirkung/blutdruck':'Blutdruckwerte einordnen',
 'umwelt/kalender':'Saison nachschlagen',preiswert:'Tagesbudget festlegen',budget:'Packungen berechnen',
 gerichte:'Varianten auswählen',kochbuch:'Kochmodus starten','einstieg/ausprobieren':'Anteil tauschen',
 klein:'Anteil einstellen',portionen:'Mengen vergleichen',tagesplanung:'Mahlzeiten eintragen',
 tage:'Tageswerte vergleichen',start:'Schwerpunkte setzen',etikett:'Nährwerte lesen und vergleichen',preise:'Preise ändern',
 'einstieg/gerichte':'Varianten ansehen','start/plotAxis':'Achse wechseln','umwelt/ecoInputs':'Portionen ändern',
 'einstieg/kapitel/ernaehrung/makrobild':'Varianten wechseln','abnehmen/beispiele':'Beispiele ansehen',
 'umwelt/envAxis':'Umweltwerte auswählen','umwelt/chain':'Produkt auswählen',
 'einstieg/kapitel/umwelt/belagbild':'Wasser und Klima einordnen','gesellschaft/budgetInputs':'Portionspreis berechnen',
 ...Object.fromEntries(Object.keys(dishes).map(id=>[group('alltag',[id,'halb'].join('/')),'Anteil tauschen'])),
 ...Object.fromEntries(Object.entries({
  ballaststoffe:'Hülsenfrüchte vergleichen',handvoll:'Nüsse vergleichen',proteinmix:'Mischung ändern',
  aminosaeuren:'Aminosäuren vergleichen',proteinrang:'Rangfolge vergleichen',calcium:'Getränke vergleichen',
  rezeptwechsel:'Varianten auswählen',salz:'Mengen anpassen',belag:'Beläge auswählen',
  phasen:'Umweltwirkung auswählen',flaechen:'Größen einordnen',umweltwert:'Nahrungsmittel auswählen',
  datenqualitaet:'Datenquellen prüfen','preis-protein':'Preise ablesen',proteinpreis:'Kosten vergleichen',
  mahlzeiten:'Kennzahl wechseln',tausch:'Unterschiede ablesen',brot:'Beläge vergleichen',prioritaeten:'Ziel wechseln'
 }).map(([id,label])=>['visualisierungen/'+id,label]))
};
const views=['themen','grafiken','rechner'];
const active=yes=>yes?'aria-current="page"':'';
const compactViews=new Set();
function collection(view,filter){
 main.dataset.list=view;
 const compactList=compactViews.has(view);
 const topic=view==='themen', graphic=view==='grafiken';
 const extraOnly=graphic&&!!pageState()?.extraGraphs;
 const all=rows.filter(r=>topic||r[graphic?'graph':'calc']);
 const list=extraOnly?all.filter(r=>!r.calc):all;
 const within=k=>list.filter(r=>r.topics.some(g=>groups[g].k===k));
 const filters=['alle',...Object.keys(chapters)].map(k=>A(chapter(view)+(k==='alle'?'':'/'+k),
   (badge(k)||'Alle')+' <small>'+(k==='alle'?list.length:within(k).length)+'</small>',active((filter||'alle')===k))).join('');
 const other=graphic?'rechner':'grafiken';
 const cross=A(chapter(other)+(filter?'/'+filter:''),titles[other]);
 const intro=topic?'Suche nach einer Frage oder wähle ein Thema. Hier findest du Erklärungen, Grafiken und Rechner.':graphic?
 'Erkunde Schaubilder und Beispiele. „Grafik + Rechner“ führt zum selben Werkzeug wie in der Liste '+cross+'.':
 'Rechne mit eigenen Angaben. Unter '+cross+' findest du alle Einträge mit „Grafik + Rechner“ und weitere Erklärungen in Bildern.';
 function entry(r,g,content,attr=''){
  const dest=r.dest==='alltag'&&topic&&travel?travel:r.dest;
  if(!presetOrigin('#'+dest,groups[g].k+'/'+g))g=r.g;
  return '<a data-entry data-from="'+groups[g].k+'/'+g+'" href="'+toolURL(dest,groups[g].k+'/'+g)+'" '+attr+'>'+content+'</a>';
 }
 function item(r){
  const g=filter?r.topics.find(g=>groups[g].k===filter):r.g;
  const shared=r.graph&&r.calc;
  const type=(shared?'Grafik + Rechner · ':'')+entryActions[r.dest];
  return entry(r,g,'<span class="sample" aria-hidden="true">'+r.img+'</span><span class="copy"><small>'+type+'</small><b>'+r.title+'</b><span>'+(examples[r.dest]||r.desc)+'</span></span><i aria-hidden="true">›</i>','class="result" data-action="'+entryActions[r.dest]+'"'+(shared?' data-shared':''));
 }
 let travel='';
 function block(g,match){
  const found=list.filter(r=>r.topics.includes(g)&&match(r,g));
  if(!found.length)return '';
  if(FoodieKapitel.direkt[groups[g].k+'/'+g]){
   const r=found[0];
   return '<div class="subject directSubject"><h3>'+entry(r,g,r.title+'<span aria-hidden="true"> →</span><small>'+r.desc+'</small>')+'</h3></div>';
  }
  return '<div class="subject"><h3>'+A(group(groups[g].k,g),groups[g].label+' →')+'</h3>'+
   found.map(r=>entry(r,g,r.title+'<small>'+(r.purpose||[r.graph&&'Grafik',r.calc&&'Rechner'].filter(Boolean).join(' + '))+'</small>')).join('')+'</div>';
 }
 main.classList.toggle('compactList',compactList&&!topic);
 const options=topic?'':'<div class="listOptions">'+
  '<button id="mode" type="button" aria-controls="directory" aria-pressed="'+compactList+'">Kompakt</button>'+
  '<span>Bild, Titel und Aktion ohne Beispieltext</span></div>';
 const unique=graphic?'<label class="onlyGraphs"><input type="checkbox" id="extraGraphs" aria-controls="directory" '+(extraOnly?'checked':'')+'>Nur zusätzliche Grafiken zeigen ('+all.filter(r=>!r.calc&&(!filter||r.topics.some(g=>groups[g].k===filter))).length+')</label>':'';
 main.innerHTML='<div class="intro"><h1>'+titles[view]+'</h1><p>'+intro+'</p>'+unique+'</div>'+
 (topic?'<input id="search" aria-label="Themen durchsuchen" type="search" enterkeyhint="search" placeholder="Suchen, z. B. „ohne Kühlschrank“">':'')+
 '<nav class="tabs" aria-label="Kapitel filtern">'+filters+'</nav>'+options+
 '<div id="directory"></div>';
 function show(){
  // Häufige Formulierungen sollen dieselbe bereits vorhandene Antwort finden.
  // Nur bekannte Auswahlwerte in Links übernehmen, nie den Suchtext.
  const plain=plainFoodSearch;
  const {query,words,cold,quick,travel:destination,onTheGo}=mealSearch($('search')?.value||'');
  travel=destination;
  // Die Zahlen der Themenübersicht gelten für das gesamte Verzeichnis.
  if(topic)main.querySelectorAll('.tabs a small').forEach(el=>el.hidden=words.length>0);
  const half=group('alltag','bolognese/halb');
  const featuredDest=/bolognese|weniger fleisch|hackfleisch/.test(query)?half:onTheGo?'alltag':'';
  const taken=new Set();
  function match(r,g){
   const text=plain([r.project?'Quellen Projekt Hintergrund':titles[groups[g].k],groups[g]?.label,r.title,r.desc,r.purpose,entryActions[r.dest],examples[r.dest],r.dest,r.graph?'Grafik Diagramm Visualisierung':'',r.calc?'Rechner':'',r.dest.startsWith('gerichte/')?'vegan vegetarisch pflanzlich Rezepte kochen':'',r.dest.startsWith('abnehmen/')?'Kalorienrechner kcal Energiebilanz':'',terms[r.dest]||''].join(' '));
   return words.every(w=>text.includes(w));
  }
  function uniqueMatch(r,g){
   if(!words.length)return true;
   if(taken.has(r.dest)||!match(r,g))return false;
   taken.add(r.dest);
   return true;
  }
  const mainResult=topic&&words.length&&entries.get(featuredDest);
  const mainGroup=mainResult&&mainResult.g;
  const direct=mainGroup&&(!filter||groups[mainGroup].k===filter)&&uniqueMatch(mainResult,mainGroup)?
   '<section class="projectIndex bestResult"><h2>Passend zu deiner Frage</h2><div class="subject">'+entry(mainResult,mainGroup,mainResult.title+'<small>'+
   (featuredDest===half?'Hack durch Soja ersetzen · Anteil und Einkaufsliste wählen':(cold?'Ohne Kühlung · ':'')+(quick?'Bis 5 Minuten · ':'')+'Ideen zum Mitnehmen')+'&nbsp;→</small>')+'</div></section>':'';
  const matches=topic&&words.length?introductions.filter(([key,title,terms])=>{
   const k=key.split('/')[0];
   return (!filter||k===filter)&&words.every(w=>plain(title+' '+terms).includes(w));
  }):[];
  const start=matches.length?'<section class="projectIndex"><h2>Zum Einstieg</h2><div class="subject">'+matches.map(([key,title])=>A(chapter(key),title+' →')).join('')+'</div></section>':'';
  const projectLinks=topic&&!filter?rows.filter(r=>r.project&&match(r,'')).map(r=>'<a data-entry href="'+site(r.dest)+'">'+r.title+'</a>').join(''):'';
  const section=projectLinks?'<section class="projectIndex"><h2>'+A(chapter('quellen'),'Quellen und Projekt →')+'</h2><div class="subject">'+projectLinks+'</div></section>':'';
  // Empfehlungen innerhalb des aktiven Filters, jedes Ziel nur einmal.
  const picks=view==='rechner'?['bedarf','tagesplanung','ernaehrung','abnehmen/bilanz','kochbuch']
   .map(key=>entries.get(key)).filter(r=>r?.calc&&(!filter||r.topics.some(g=>groups[g].k===filter))):[];
  const featured=picks.length?'<section class="picked" aria-labelledby="pickTitle"><h2 id="pickTitle">Meine Empfehlungen</h2><div class="results">'+picks.map(item).join('')+'</div></section>':'';
  $('directory').innerHTML=direct+start+featured+Object.keys(chapters).filter(k=>!filter||filter===k).map(k=>{
   const html=topic?Object.keys(groups).filter(g=>groups[g].k===k).map(g=>block(g,uniqueMatch)).join(''):
    (filter?within(k):list.filter(r=>r.k===k)).filter(r=>!picks.includes(r)).map(item).join('');
   return html?'<section><h2>'+A(chapter(k),titles[k]+' <span>→</span>')+'</h2><div class="'+(topic?'subjects':'results')+'">'+html+'</div></section>':'';
  }).join('')+section||'<p role="status">Kein Treffer. '+(filter?'Wähle „Alle“, um in allen Kapiteln zu suchen.':'Versuche ein Stichwort wie „Eiweiß“, „vegan“ oder „Kosten“.')+'</p>';
 }
 if(topic){
  $('search').value=pageState()?.query||'';
  $('search').onkeydown=event=>{
   if(event.key!=='Enter'||event.isComposing)return;
   event.preventDefault();
   const first=$('directory').querySelector('.bestResult a');
   if(first)window.foodReveal(first);
   else $('search').blur();
  };
  $('search').oninput=()=>{
   rememberURL({...pageState(),query:$('search').value},location.href);
   show();
  };
 }
 if(!topic)$('mode').onclick=()=>{
  const compact=main.classList.toggle('compactList');
  compact?compactViews.add(view):compactViews.delete(view);
  $('mode').setAttribute('aria-pressed',String(compact));
 };
 if(graphic)$('extraGraphs').onchange=()=>{
  rememberURL({...pageState(),extraGraphs:$('extraGraphs').checked},location.href);
  collection(view,filter);
  $('extraGraphs').focus({preventScroll:true});
 };
 show();
}
const articleMenu=document.createElement('nav');
articleMenu.id='weightIndex';
articleMenu.setAttribute('aria-label','Direkt zu den Beispielen');
articleMenu.innerHTML='<h2>Was möchtest du vergleichen?</h2>'+
 [
  ['beispiele','Vier kleine Änderungen bei Getränken und Brot vergleichen.'],
  ['bilanz','Süßigkeiten, Getränke, Brot und Beilagen tauschen und die Woche berechnen.']
 ].map(([key,hint])=>
 A('abnehmen/'+key,'<b>'+entries.get('abnehmen/'+key).title+' ↘</b><span>'+hint+'</span>')).join('');
el('abnehmen').querySelector('.wdGoal').after(articleMenu);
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
 bilanz:['Energie durch Tausch pro Woche',null,'dge water mri density tissue hall'],
 beispiele:['Vier kleine Änderungen im Vergleich',null,'mri tissue'],
 volumen:['Gleiche Kalorien, mehr auf dem Teller',null,'density energyNeed'],
 fxCurve:['Wie verändert sich das Gewicht mit der Zeit?',null,'hall nih']
};
const weekIntro=document.createElement('div');
weekIntro.className='weekIntro';
weekIntro.innerHTML='<p>Wie viel ändert sich, wenn du zum Beispiel Cola durch Wasser ersetzt? Wähle einen oder mehrere Vorschläge und passe Mengen und Tage an.</p>';
weight.querySelector('.wdBudget').prepend(weekIntro);
weight.querySelector('.wdBudget').dataset.example='bilanz';
const sources=weight.querySelector('.fxSources');
const original=sources.innerHTML;
let weekStarted=false;
function weightView(part){
 if(part==='bilanz')weekStarted=true;
 // Ein einziges Bedienelement pro Eingabe, egal ob Wochenübersicht oder Detailseite.
 const form=part==='bilanz'?'Inline':'Details';
 el('wdDrink'+form).append(el('wdDrinkSettings'));
 el('wdBread'+form).append(el('wdControls'));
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
 const related=part==='bilanz'?['getraenk','brotzeit','faser','volumen','beispiele','fxCurve'].map(key=>A('abnehmen/'+key,entries.get('abnehmen/'+key).title)).join(''):
  part==='portion'?A(group('gesundheit','diabetes'),'Zur Ernährung bei Diabetes'):
  part==='volumen'?A('abnehmen/bilanz','Zur Wochenbilanz')+A('abnehmen/brotzeit','Brotzeit verändern'):A('abnehmen/bilanz','Zur Wochenbilanz');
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
  if(part==='getraenk')actions.insertAdjacentHTML('beforeend',A('abnehmen/fxCurve','Zum Gewichtsmodell →'));
 }
 if(part==='faser')actions.insertAdjacentHTML('beforeend',A('abnehmen/portion','Zur glykämischen Last'));
 if(part==='portion')actions.insertAdjacentHTML('afterbegin',A('abnehmen/faser','Ballaststoffe vergleichen'));
 if(part==='volumen')actions.insertAdjacentHTML('afterbegin',A(group('gesundheit','wohlbefinden'),'Zum Thema Wohlbefinden'));
 const lines=refs.split(' ').map(key=>link(external[key][1],external[key][0])).join(' ');
 const reviewed=part==='getraenk'||part==='bilanz'||part==='beispiele'?'Getränkewerte und Energiebilanz geprüft am 20.12.2026':'Quellenabgleich am 19.12.2026';
 sources.innerHTML='<h2>Quellen und Rechenweg</h2><p>'+reviewed+'</p>'+lines+
   A(chapter('quellen')+'/'+(part==='portion'?'diabetesbeleg':'gewichtbeleg'),'Einordnung und weitere Belege')+A('quellen','Daten und Rechenwege');
}
// Dieselben Zuordnungen steuern Verzeichnis, Inhaltsseiten und Rückwege.
const graphNotes={
 calcium:['mikrodaten','Calcium und Pflanzendrinks'],
 ballaststoffe:['energie','Kohlenhydrate und Ballaststoffe'],
 handvoll:['rezeptdaten','Nährwerte und Portionsmengen'],
 proteinrang:['eiweissquellen','Eiweißgehalt und Qualität'],
 proteinmix:['eiweissquellen','Das Vergleichsmuster für Eiweiß'],
 aminosaeuren:['eiweissquellen','Aminosäuren und Referenzwerte'],
 mahlzeiten:['rezeptdaten','Rezeptmengen und Nährwerte'],
 rezeptwechsel:['rezeptdaten','Vergleich der Rezeptvarianten'],
 salz:['rezeptdaten','Salz und Tageswerte'],
 tausch:['rezeptdaten','Nährwerte und Mengen'],
 brot:['preisbeleg','Preisbeispiele'],
 prioritaeten:['rezeptdaten','Nährwerte und Bezugsgrößen'],
 belag:['wasserbeleg','Umweltdaten der Beläge'],
 umweltwert:['wasserbeleg','Die fünf Umweltwerte verstehen'],
 flaechen:['wasserbeleg','Einheiten und Gewichtung'],
 datenqualitaet:['wasserbeleg','Was die Datenqualität bedeutet'],
 phasen:['klimabeleg','Deutsches Modell und Bilanzgrenzen'],
 'preis-protein':['preisbeleg','Preisquellen und Rechenweg'],
 proteinpreis:['preisbeleg','Preisquellen und Rechenweg']
};
const impactViews={
 umwelt:['Für die Klimabilanz zählt neben der Entfernung auch die Anbauweise. Vergleiche Tomaten aus dem Freiland mit solchen aus einem beheizten Gewächshaus.','klimabeleg'],
 'umwelt/ecoInputs':['Welche Portion belastet Klima oder Wasser weniger? ifeu · Deutschland bis zur Kasse · g CO₂e und Liter-Äquivalente je Portion. Kürzere Balken bedeuten niedrigere Werte.','klimabeleg'],
 'umwelt/envAxis':['Unten links liegen Portionen mit niedrigen Werten auf beiden Achsen. Tippe auf einen Kreis, um die Werte zu sehen.','klimabeleg'],
 'umwelt/chain':['Vergleiche die Schritte bis zum Verzehr in Frankreich. Unten folgt die Jahresbilanz für Deutschland.','klimabeleg'],
 'umwelt/kalender':['Heimisches Gemüse gibt es auch außerhalb der Erntezeit, etwa aus dem Lager. Wähle einen Monat. Der Kalender berücksichtigt auch geschützten Anbau.','klimabeleg'],
 'umwelt/tabelle':['ifeu · Deutschland bis zur Kasse. A und B zeigen deine Mengen, die übrigen Zeilen Beispielportionen.','klimabeleg'],
 gesellschaft:['Herkunft und Verarbeitung können in verschiedenen Ländern liegen. Wähle ein Produkt und schau nach, was über Arbeit und Tierhaltung bekannt ist und was offenbleibt.','sozialbeleg'],
 'gesellschaft/budgetInputs':['Vergleiche den Preis pro Portion und für die gleiche Menge Eiweiß. Eigene Grundpreise gelten in allen Rechnern.','preisbeleg']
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
 if(id==='umwelt'){
  const nav=el('ecoViews');
  nav.hidden=!['ecoInputs','tabelle'].includes(part);
  for(const a of nav.children){
   if(a.hash==='#'+part||a.hash==='#umwelt/'+part)a.setAttribute('aria-current','page');
   else a.removeAttribute('aria-current');
  }
 }
 const title=page.querySelector('h1');
 title.textContent=current.title;
 page.querySelector('.oneLine').innerHTML=intro+' '+A(chapter('quellen')+'/'+ref,'Belege','class="impactRef"');
 for(const panel of page.querySelectorAll('[data-impact]')){
  panel.hidden=panel.dataset.impact!==(key===id?'overview':part);
 }
 const links=id==='umwelt'&&key!==id?[id,...siblings[id]]:siblings[id];
 page.querySelector('.impactLinks').innerHTML='<h2>Weiter zum Thema</h2>'+links.filter(dest=>dest!==key&&!(id==='umwelt'&&!el('ecoViews').hidden&&['umwelt/ecoInputs','umwelt/tabelle'].includes(dest))).map(dest=>{
  const r=entries.get(dest);
  return A(dest,'<b>'+r.title+' →</b><small>'+r.desc+'</small>');
 }).join('');
 const sources=page.querySelector('.fxSources');
 sources.innerHTML='<h2>Quellen und Rechenweg</h2><p>Quellenabgleich am '+(part==='chain'?'28.12.2026':'19.12.2026')+'</p>'+
  A(chapter('quellen')+'/'+ref,'Quellen zu '+(ref==='preisbeleg'?'den Preisen':ref==='sozialbeleg'?'Arbeit und Tierwohl':'Klima und Anbau'))+
  A('quellen','Daten und Rechenwege');
 if(id==='umwelt'&&['ecoInputs','envAxis','tabelle'].includes(part)){
  sources.insertAdjacentHTML('beforeend','<p>ifeu, Deutschland 2019, bis zur Kasse. Wert je kg × Portionsgewicht in Gramm ÷ 1.000. Für das Klima werden kg CO₂e noch in g umgerechnet. Die Wasserwerte sind nach Knappheit gewichtet.</p>'+link(pdf(19),'ifeu 2020 · Tabelle 7')+A('atlas','Lebensmitteldaten'));
 }
 if(part==='envAxis')drawEco();
 if(part==='chain')sources.insertAdjacentHTML('beforeend',link(L.uba+'#page=112','UBA · Tabelle 22')+link('https://www.data.gouv.fr/datasets/agribalyse-4','ADEME · AGRIBALYSE 4.0')+link('https://www.data.gouv.fr/datasets/agribalyse-synthese','ADEME · AGRIBALYSE 3.2'));
 if(part==='kalender')sources.insertAdjacentHTML('beforeend',use('month','NDR · Angebotsmonate'));
 if(id==='gesellschaft'&&!part)sources.insertAdjacentHTML('beforeend',use('saison','Destatis · Landwirtschaft')+use('nuss','Destatis · Haselnüsse')+use('eu','Eurostat · EU-SILC'));
 if(part==='budgetInputs')sources.insertAdjacentHTML('beforeend',A('preise','Einzelpreise und Packungsgrößen'));
 describePage(intro);
}
const charts=rows.filter(r=>r.card);
const pager=document.createElement('div');
pager.id='dPager';
el('vxDetail').append(pager);
const intro=document.createElement('div');
intro.id='dIntro';
const chartHeading=document.createElement('h1');
intro.append(chartHeading);
document.querySelector('.vxintro').prepend(intro);
// Die Standardbeispiele in der Galerie bleiben von persönlichen Änderungen unabhängig.
window.foodChart=slug=>{
 const r=entries.get('visualisierungen/'+slug);
 if(!r)return;
 const [title,,hint,field]=r.card;
 const primary=el('vxFilters').querySelector('[data-v="'+field+'"]')?.closest('label');
 if(primary)primary.classList.add('vxPrimary');
 // Beim Neuzeichnen wird die aktuelle Auswahl zum HTML-Standard. Daher die
 // benannten Beispiele direkt mit den gewählten Zutaten abgleichen.
 const choice=key=>el('vxFilters').querySelector('[data-v="'+key+'"]')?.value;
 let heading=title;
 if(slug==='proteinpreis')heading=el('vxTitle').textContent;
 if(slug==='proteinmix'&&(choice('first')!=='38917'||choice('second')!=='38575'))heading='Wie ergänzen sich Getreide und Hülsenfrüchte?';
 if(slug==='ballaststoffe'&&choice('group')!=='huelsen')heading='Wie unterscheiden sich die Nährwerte?';
 if(slug==='calcium'&&choice('key')==='protein')heading='Wie viel Eiweiß steckt im Glas?';
 if(chartHeading.textContent!==heading){
  chartHeading.textContent=heading;
  // Eine neue Auswahl kann die Frage ändern, ohne dass ein Seitenwechsel erfolgt.
  const current=$('trail').querySelector('span[aria-current="page"]');
  if(current&&foodLocation.hash==='#visualisierungen/'+slug){
   current.textContent=heading;
  }
 }
 el('vxReading').textContent=hint;
 document.title=heading+' · Foodie';
 const pos=charts.indexOf(r);
 const adjacent=step=>charts[(pos+step+charts.length)%charts.length];
 const origin=topicOrigin()?.split('/')[1];
 const topic=r.topics.includes(origin)?origin:r.g;
 const parent=groups[topic].k;
 pager.innerHTML=A(adjacent(-1).dest,'← '+adjacent(-1).title)+A(adjacent(1).dest,adjacent(1).title+' →')+
 '<div id="related">'+(graphNotes[slug]?A(chapter('quellen')+'/'+graphNotes[slug][0],graphNotes[slug][1]+' →'):'')+(slug==='salz'?A('wirkung/blutdruck','Salz und Blutdruck →')+A('visualisierungen/belag','Salz im Belag →'):slug==='belag'?A('wirkung','Studie zur KHK →')+A('visualisierungen/salz','Salz im Gericht →'):'')+A(group(parent,topic),'Zum Thema '+groups[topic].label+' →')+A(chapter('grafiken')+'/'+parent,'Grafiken zu '+chapters[parent]+' →')+A('quellen','Daten und Rechenwege →')+'</div>';
};
function jump(r){
 if(!r?.target)return false;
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
 const additions=extra.filter(([,key])=>entries.get(key).topics.includes(g)&&!entries.get(key)?.nested&&!key.startsWith(chapter(''))).map(([,key,title,desc])=>[key,title,desc]);
 const options=items.concat(additions);
 // Die Kapitel zeigen eine Auswahl. Spezialvergleiche bleiben über Grafiken, Rechner und Sitemap erreichbar.
 const picks={
  grundlagen:['ernaehrung','naehrstoffquellen','gesundheit'],
  makro:['ernaehrung','atlas'],protein:['bedarf','vergleich','@proteinrang','einstieg/zutaten'],
  mikro:['@calcium'],wohlbefinden:['abnehmen/volumen','abnehmen/faser'],
  gewicht:['abnehmen','abnehmen/beispiele','abnehmen/bilanz','muskeln','halten'],
  diabetes:['abnehmen/portion','abnehmen/faser'],khk:['wirkung','wirkung/blutdruck','@salz'],
  planen:['tagesplanung','alltag','teller','tage','einstieg/wissen'],
  rezepte:['gerichte','kochbuch','klein','@rezeptwechsel','@mahlzeiten','@salz','kochen'],
  einkaufen:['gesellschaft/budgetInputs','budget','preise','einkauf','atlas/preise'],
  tauschen:['portionen','start','tausch','@tausch','@brot','@prioritaeten'],
  arbeit:['einstieg/folgen','gesellschaft','onehealth']
 };
 if(picks[g])return picks[g].map(id=>options.find(row=>row[0]===id));
 if(g==='formen')return options.filter(row=>row[0]!=='fleisch');
 if(g==='klima'){
  const order=['umwelt/chain','@phasen'];
  return [...order.map(id=>options.find(row=>row[0]===id)),...options.filter(row=>!order.includes(row[0]))];
 }
 return options;
}
function count(view,k){
 return rows.filter(r=>!r.project&&(!k||r.topics.some(g=>groups[g].k===k))&&(view==='themen'||r[view==='grafiken'?'graph':'calc'])).length;
}
return {views,entries,groups,collection,badge,jump,weightView,toolsFor,impactView,count};
})();
