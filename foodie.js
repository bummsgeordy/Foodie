(()=>{
const paths={"einstieg":"","alltag":"alltag.html","klein":"alltag-kleine-veraenderungen.html","kochbuch":"alltag-kochbuch.html","etikett":"alltag-etikett.html","gerichte":"alltag-rezepte.html","kochen":"alltag-kochen.html","budget":"alltag-budget.html","einkauf":"alltag-einkauf.html","preise":"alltag-preise.html","start":"vergleichen.html","ersatz":"vergleichen-ersatz.html","tausch":"vergleichen-austausch.html","teller":"vergleichen-mahlzeit.html","tage":"vergleichen-tage.html","visualisierungen":"vergleichen-grafiken.html","vergleich":"vergleichen-protein.html","portionen":"vergleichen-portionen.html","ernaehrung":"grundlagen.html","gesundheit":"grundlagen-gesundheit.html","wirkung":"grundlagen-wirkung.html","bedarf":"grundlagen-eiweiss.html","mix":"grundlagen-proteinqualitaet.html","fleisch":"grundlagen-fleisch-fisch.html","fragen":"grundlagen-fragen.html","leben":"grundlagen-lebenssituationen.html","beratung":"grundlagen-beratung.html","abnehmen":"abnehmen.html","muskeln":"abnehmen-muskelerhalt.html","halten":"abnehmen-gewicht-halten.html","umwelt":"umwelt.html","gesellschaft":"umwelt-gesellschaft.html","onehealth":"umwelt-one-health.html","atlas":"daten.html","quellen":"quellen.html","autor":"ueber.html"},publicURL="https://foodie.engert.me/";
// Als Einstieg funktionieren neue Verzeichnisse und frühere Hash-Links.
const homeURL=new URL('.',document.currentScript.src);
const byPath=new Map(Object.entries(paths).map(([id,path])=>[new URL(path,homeURL).pathname,id]));
function hashOf(url){
 const fragment=url.hash.slice(1);
 if(Object.hasOwn(paths,fragment.split('/')[0]))return '#'+fragment;
 const id=byPath.get(url.pathname.replace(/index\.html$/,''));
 return id?'#'+id+(fragment?'/'+fragment.replace(/^abschnitt-/,''):''):'';
}
function urlOf(hash){
 const [id,...parts]=hash.replace(/^#/,'').split('/');
 if(location.protocol==='file:')return new URL(hash.startsWith('#')?hash:'#'+hash,location.href);
 const prefix=Object.hasOwn(paths,parts[0])?'abschnitt-':'';
 return new URL((paths[id]||'')+(parts.length?'#'+prefix+parts.join('/'):'') ,homeURL);
}
const foodLocation={
 get hash(){return hashOf(location)||'#einstieg'},
 set hash(hash){visit(hash)}
};
// Geteilte Links führen direkt zur veröffentlichten Seite, auch aus einer Vorschau.
function shareURL(){
 const view=urlOf(foodLocation.hash);
 const transfer=window.foodTransfer?.();
 if(transfer)view.searchParams.set(transfer.key,transfer.values.join(','));
 if(foodLocation.hash==='#visualisierungen/belag'){
  const from=new URL(location.href).searchParams.get('von');
  if(['umwelt/wasser','alltag/rezepte'].includes(from))view.searchParams.set('von',from);
 }
 if(foodLocation.hash.startsWith('#gerichte/')||foodLocation.hash.startsWith('#klein/')){
  const params=new URL(location.href).searchParams;
  for(const key of ['portionen','tausch','variante'])if(params.has(key)&&/^\d{1,3}$/.test(params.get(key)))view.searchParams.set(key,params.get(key));
 }
 return new URL(view.href.slice(homeURL.href.length),publicURL).href;
}
// Im Verlauf selbst steht nur ein Schlüssel. Eingaben bleiben bis zum Neuladen
// im Arbeitsspeicher des Tabs, auch wenn dieselbe Adresse mehrmals vorkommt.
const readings=new Map();
let sequence=0;
const nextReading=()=>performance.timeOrigin+'-'+(++sequence);
let currentEntry=history.state?.entry||nextReading();
if(!history.state?.entry)history.replaceState({...history.state,entry:currentEntry},'',location.href);
let currentRoute=foodLocation.hash;
function rememberReading(){
 if(!currentEntry||!window.foodReading)return;
 readings.set(currentEntry,{readingY:scrollY,...window.foodReading(currentRoute)});
}
function visitURL(url,extra={},replace=false){
 if(location.href!==url.href){
  if(replace)history.replaceState({...history.state,...extra},'',url);
  else{
   const previous=location.href;
   if(!currentEntry){
    currentEntry=nextReading();
    history.replaceState({...history.state,entry:currentEntry},'',previous);
   }
   rememberReading();
   currentEntry=nextReading();
   history.pushState({entry:currentEntry,previous,previousTitle:document.title,...extra},'',url);
  }
  currentRoute=foodLocation.hash;
 }
 route();
}
function visit(hash,replace=false){
 visitURL(urlOf(hash),{},replace);
}
function updateAddress(){
 const hash=foodLocation.hash;
 if(location.protocol!=='file:'&&location.hash&&Object.hasOwn(paths,location.hash.slice(1).split('/')[0]))history.replaceState(history.state,'',urlOf(hash));
 const canonical=document.querySelector('link[rel=canonical]');
 if(canonical)canonical.href=new URL(paths[hash.slice(1).split('/')[0]],publicURL);
}
function refreshHref(a){
 const href=a.getAttribute('href');
 if(href?.startsWith('#')&&Object.hasOwn(paths,href.slice(1).split('/')[0])){
  const url=urlOf(href);
  if(a.closest('#dishFigures'))url.searchParams.set('von','alltag/rezepte');
  a.href=url;
 }
}
function upgradeLinks(root){
 if(root.nodeType!==1)return;
 if(root.tagName==='A')refreshHref(root);
 root.querySelectorAll('a[href^="#"]').forEach(refreshHref);
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a');
 if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||a.target||a.hasAttribute('download'))return;
 const url=new URL(a.href);
 if(url.origin!==location.origin||(!byPath.has(url.pathname)&&location.protocol!=='file:'))return;
 const hash=hashOf(url);
 if(hash){
  e.preventDefault();
  // Die Gerichte sind Varianten desselben Werkzeugs. Den Einstieg im Verlauf behalten.
  visitURL(url,a.closest('#dishTabs')?{list:history.state?.list||'rechner'}:{});
 }
});
if('scrollRestoration' in history)history.scrollRestoration='manual';
window.addEventListener('popstate',()=>{
 // Beim Browser-Zurück gehört die URL schon zum Ziel, die sichtbaren Felder
 // dagegen noch zur verlassenen Seite. So funktioniert auch Vorwärts.
 rememberReading();
 currentEntry=history.state?.entry;
 currentRoute=foodLocation.hash;
 const saved=readings.get(currentEntry);
 window.foodReturn=saved;
 try{
  if(saved)window.prepareReading(saved);
  route();
  if(saved)window.restoreReading(saved);
 }finally{window.foodReturn=null}
});
new MutationObserver(records=>{
 for(const item of records)if(item.type==='attributes')refreshHref(item.target);else item.addedNodes.forEach(upgradeLinks);
}).observe(document.body,{subtree:true,childList:true,attributeFilter:['href']});

document.body.innerHTML="<header id=\"foodHeader\"><div class=\"siteTop\"><a class=\"brand\" aria-label=\"Foodie – Startseite\" href=\"#einstieg\"><svg width=\"37\" height=\"37\" viewBox=\"0 0 40 40\" aria-hidden=\"true\"><rect width=\"40\" height=\"40\" rx=\"13\" fill=\"#125740\"/><path d=\"M19 30Q6 29 7 15Q20 15 19 30\" fill=\"#ebf2b0\"/><path d=\"M21 29Q17 10 33 8Q35 24 21 29\" fill=\"#b1da79\"/><path d=\"M19 31 12 21M20 31 28 15\" fill=\"none\" stroke=\"#125740\" stroke-width=\"1.6\"/></svg>Foodie</a>\n<nav id=\"topTopics\" aria-label=\"Hauptthemen\"></nav>\n<div id=\"mobileStart\"><a href=\"#einstieg\">Startseite</a></div>\n<div class=\"siteActions\">\n <button id=\"mapToggle\" aria-controls=\"siteMap\" aria-expanded=\"false\">\n  <svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" aria-hidden=\"true\"><rect x=\"2.5\" y=\"4\" width=\"19\" height=\"16\" rx=\"2\"/><path d=\"M13 4v16m3-12h3m-3 4h3m-3 4h3\"/></svg>Alle Themen</button>\n <button id=\"share\" aria-label=\"Seite teilen\" title=\"Seite teilen\"><i data-icon=\"share\"></i></button>\n</div></div></header>\n<nav id=\"smallTopics\" aria-label=\"Hauptthemen\"></nav>\n<div id=\"pageFrame\">\n<main id=\"contentStart\" tabindex=\"-1\">\n<nav id=\"pageLinks\" aria-label=\"Unterseiten\" hidden></nav>\n<section id=\"einstieg\">\n  <h1 id=\"everydayTitle\">Fragen aus dem Alltag</h1>\n  <div class=\"homeGuide\">\n   <div id=\"homePaths\" tabindex=\"-1\" role=\"region\" aria-label=\"Einstieg\">\n\n <div id=\"practice\">\n  <p class=\"oneLine\">Du kannst ein vertrautes Gericht beibehalten und nur eine Zutat verändern. Hier siehst du, wie sich ein kleiner oder vollständiger Tausch auf die Nährwerte, den Preis und die Klimabilanz pro Portion auswirkt.</p>\n  <div id=\"mealChoices\" class=\"mealChoices\" role=\"group\" aria-label=\"Gericht oder Situation wählen\"></div>\n  <div class=\"quickLayout\">\n   <div class=\"quickIntro\">\n    <h2 id=\"quickTitle\"></h2>\n    <div class=\"mealChoices\" id=\"quickLevels\" role=\"group\" aria-label=\"Wie viel möchtest du ersetzen?\">\n     <button type=\"button\" aria-pressed=\"true\">Zur Hälfte tauschen</button><button type=\"button\" aria-pressed=\"false\">Ganz tauschen</button>\n    </div>\n    <div aria-live=\"polite\" aria-atomic=\"true\" id=\"quickText\"></div>\n   </div>\n   <aside id=\"quickVisual\" aria-label=\"Zutaten im Vergleich\"></aside>\n   <div class=\"quickExtras\">\n    <details id=\"quickRecipe\"><summary>Einkaufsliste und Zubereitung</summary>\n     <div id=\"quickBasket\"></div>\n     <h3>So geht’s · <span id=\"quickTime\"></span></h3><p id=\"quickCook\"></p>\n    </details>\n    <details id=\"quickDetails\"><summary>Mengen, Nährwerte und Quellen</summary><div id=\"quickMetrics\"></div></details>\n    <div class=\"homeLinks\" id=\"quickNext\"></div>\n   </div>\n  </div>\n </div>\n<div class=\"knowledge\" id=\"learn\" hidden>\n\n<p>Eine Mahlzeit lässt sich auf viele Arten zusammenstellen. Was möchtest du genauer wissen?</p>\n<details open><summary>Was hält mich beim Frühstück länger satt?</summary>\n<p>Vollkornbrot enthält meist mehr Ballaststoffe als ein vergleichbares Weißbrot und kann länger satt halten. Wie lange es für dich reicht, hängt auch von der Portion und dem Belag ab.</p>\n<p><b>Ein Versuch für morgen</b> · Lass deinen Lieblingsbelag gleich und probier dazu Vollkornbrot. Wann bekommst du wieder Hunger?</p>\n<button class=\"toDish\" data-quick-meal=\"1\">Eine Brotzeit ansehen →</button></details>\n<details><summary>Woher bekomme ich Eiweiß?</summary><p>Linsen, Bohnen, Soja, Milchprodukte und Fisch sind mögliche Quellen. Wie viel Eiweiß eine Mahlzeit liefert, hängt auch von der Menge ab.</p>\n<p><b>Zum Vergleichen</b> · Beim halben Tausch in der Bolognese bleibt die Eiweißmenge fast gleich. Beim Curry sinkt sie. Schau dir beide Portionen an.</p>\n<button class=\"toDish\" data-quick-meal=\"0\">Zur Bolognese →</button> <button class=\"toDish\" data-quick-meal=\"3\">Zum Curry →</button></details>\n<details><summary>Welches Fett passt in meine Küche?</summary><p>Die Fettsäuren unterscheiden sich je nach Öl. Rapsöl liefert lebensnotwendige Fettsäuren und lässt sich vielseitig einsetzen. Für Salat kannst du zum Beispiel Rapsöl mit Senf und Essig verrühren.</p>\n<button class=\"toDish\" data-quick-meal=\"3\">Ein Curry mit Rapsöl ansehen →</button></details>\n<details><summary>Wie viel trinke ich an einem normalen Tag?</summary><p>Für gesunde Erwachsene nennt die DGE als Orientierung rund 1,5 Liter Getränke am Tag. Wasser und ungesüßter Tee sind einfache Möglichkeiten.</p><p><b>Eine Idee</b> · Fülle morgens eine Flasche mit 750 ml Wasser und mittags noch einmal. Das macht die Menge anschaulich.</p><a href=\"#abnehmen\">Getränke und Energiebilanz ansehen →</a></details>\n<details><summary>Kann ein Haferdrink Milch ersetzen?</summary><p>Im Müsli kann dir beides schmecken. Milch liefert unter anderem Calcium und Jod. Bei Pflanzendrinks hängt der Gehalt auch davon ab, ob der Hersteller diese Nährstoffe zusetzt.</p>\n<p><b>Beim Einkauf</b> · Vergleiche Calcium und Jod je 100 ml und sieh in der Zutatenliste nach. Bei regelmäßigem Ersatz sind auch die Vitamine B₂ und B₁₂ wichtig. Eine fehlende Angabe lässt den Gehalt offen.</p><a href=\"#ersatz/hafer\">Milch und Haferdrink vergleichen →</a></details>\n<details><summary>Wie vermeide ich Lebensmittelabfälle?</summary><p>Schau vor dem Einkauf nach, was bald aufgebraucht werden sollte. Eine halbe Paprika lässt sich zum Beispiel im Curry verwenden. Foodies Einkaufsliste zeigt, wie viel du für deine Portionen brauchst. Weitere Zutaten verändern die berechneten Werte.</p>\n<button class=\"toDish\" data-quick-meal=\"3\">Mengen fürs Curry auswählen →</button></details>\n<small>Die Beispiele orientieren sich an den <a href=\"https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/dge-empfehlungen/\">DGE-Empfehlungen für gesunde Erwachsene von 18 bis 65 Jahren mit Mischkost</a>. Die praktischen Versuche sind Vorschläge von Foodie. Stand 16.12.2026.</small>\n</div>\n <nav class=\"ways\" aria-label=\"Passend zum Thema\">\n  <a href=\"#einstieg/ausprobieren\" aria-controls=\"practice\" hidden>Schneller Vergleich →</a>\n  <a href=\"#einstieg/wissen\" aria-controls=\"learn\">Fragen aus dem Alltag →</a>\n </nav>\n</div>\n   <section id=\"fxEntry\" tabindex=\"-1\"></section>\n<section id=\"homeWhy\" tabindex=\"-1\">\n<div class=\"whyFood\">\n    <h2>Was spricht für eine pflanzenbetonte Ernährung?</h2>\n    <p>Weil du damit deine Gesundheit unterstützen und die Umwelt entlasten kannst – besonders, wenn du bisher viel Fleisch isst.</p>\n   </div>\n<div class=\"reasons\">\n<div><h2>Was bringt das für die Gesundheit?</h2><p>Eine Kost mit viel Gemüse, Obst, Vollkorn, Hülsenfrüchten und Nüssen ist in Langzeitstudien mit einem geringeren Risiko für Typ-2-Diabetes und Herz-Kreislauf-Erkrankungen verbunden.</p></div>\n<div><h2>Was bringt das für die Umwelt?</h2><p>Bohnen oder Linsen statt Rindfleisch sparen meist Treibhausgase und Fläche. Auch der Wasserverbrauch kann sinken. Das hängt von Anbauort und Bewässerung ab.</p></div>\n</div>\n<details class=\"explain\"><summary>Was sagen Studien und Empfehlungen?</summary>\n<p><b>Was bedeutet pflanzenbetont?</b> Pflanzliche Lebensmittel bilden die Basis. Fisch, Eier, Fleisch und Milchprodukte können dazugehören. Auch eine Mischkost kann also pflanzenbetont sein.</p>\n<p><b>Eine Orientierung.</b> Die <a href=\"https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/dge-empfehlungen/\">Deutsche Gesellschaft für Ernährung</a> empfiehlt eine überwiegend pflanzliche Auswahl. Die Empfehlungen hier richten sich an gesunde Erwachsene von 18 bis 65 Jahren in Deutschland, die auch tierische Lebensmittel essen.</p>\n<p><b>Die Auswahl zählt.</b> Besonders günstig schneiden Ernährungsmuster mit vielen vollwertigen pflanzlichen Lebensmitteln ab. Zuckerreiche Getränke und Weißbrot zählen ebenfalls als pflanzlich. Es kommt daher auf die Auswahl an. <a href=\"https://pubmed.ncbi.nlm.nih.gov/40789787/\">Studienübersicht zu Typ-2-Diabetes</a></p>\n<p><b>Was wurde beobachtet?</b> In acht Langzeitstudien war der rechnerische Austausch von verarbeitetem Fleisch wie Wurst durch Hülsenfrüchte mit einem geringeren Risiko für Herz-Kreislauf-Erkrankungen oder kardiovaskuläre Todesfälle verbunden. Andere Lebensgewohnheiten können das Ergebnis mit erklären. Daraus lässt sich keine Wirkung einer einzelnen Mahlzeit ableiten.</p>\n<p><a href=\"https://link.springer.com/article/10.1186/s12916-023-03093-1\">Neuenschwander und Team, 2023</a> berichten über finanzielle Unterstützung durch die Alpro Foundation. Die Geldgeber hatten laut Autorenteam keinen Einfluss auf die Auswertung.</p>\n<p><b>Warum kann die Umwelt profitieren?</b> Rinder geben bei der Verdauung Methan ab. Auch der Anbau von Futter braucht Platz. Eine <a href=\"https://pubmed.ncbi.nlm.nih.gov/37474804/\">britische Studie</a> vergleicht den Flächenbedarf und die Emissionen unterschiedlicher Ernährungsweisen.</p>\n<p><b>Was ist mit Wasser?</b> Laut einer <a href=\"https://pubmed.ncbi.nlm.nih.gov/31756252/\">weltweiten Studienübersicht</a> brauchen gesündere Ernährungsweisen im Schnitt weniger Regenwasser als die übliche Kost. Beim Wasser aus Flüssen, Seen und Grundwasser zeigte sich kein eindeutiger Unterschied. Wo Wasser knapp ist, fällt Bewässerung besonders ins Gewicht.</p>\n<p><b>Wie entsteht die Umweltbilanz?</b> Futter, Anbau, Verarbeitung und Transport spielen eine Rolle. Klima und Flächenbedarf sind zwei Aspekte. Auch Wasserknappheit, Lebensmittelabfälle und Arbeitsbedingungen gehören zur Frage, wie nachhaltig Essen ist.</p>\n<p><a href=\"https://www.umweltbundesamt.de/themen/landwirtschaft/landwirtschaft-umweltfreundlich-gestalten/fragen-antworten-zu-tierhaltung-ernaehrung\">Umweltbundesamt über Tierhaltung und Flächen</a> · <a href=\"https://www.dge.de/fileadmin/dok/gesunde-ernaehrung/faq/DGE-FAQ-pflanzenbasierte_Ernaehrung-2023.pdf#page=3\">DGE über pflanzenbetonte Ernährung</a></p>\n<small>Quellen dieser Einführung geprüft am 16.12.2026. Die Zahlen bei den Gerichten sind Modellrechnungen von Foodie.</small></details>\n</section>\n   <section id=\"homeBasics\" tabindex=\"-1\">\n    <h2>Was empfiehlt die DGE für den Alltag?</h2>\n    <p>Pflanzliche Lebensmittel bilden die Grundlage deiner Mahlzeiten. Fleisch, Fisch, Eier oder Milchprodukte können sie ergänzen.</p>\n    <dl class=\"homeList\">\n     <dt>Täglich</dt><dd>Mindestens fünf Portionen Gemüse und Obst, eine kleine Handvoll Nüsse und rund 1,5 Liter Wasser oder ungesüßten Tee.</dd>\n     <dt>Beim Kochen</dt><dd>Vollkorn und pflanzliche Öle wie Rapsöl bevorzugen. Mindestens einmal pro Woche Bohnen, Erbsen oder Linsen einplanen.</dd>\n     <dt>Wenn du Fleisch isst</dt><dd>Höchstens 300 g Fleisch und Wurst zusammen pro Woche.</dd>\n     <dt>Wenn du Fisch isst</dt><dd>Ein- bis zweimal pro Woche, möglichst aus nachhaltigen Quellen.</dd>\n     <dt>Lieber selten</dt><dd>Süßigkeiten, gesüßte Getränke und stark gesalzene Lebensmittel. Auf Alkohol am besten ganz verzichten.</dd>\n    </dl>\n    <p class=\"homeNote\">Aus den <a href=\"https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/dge-empfehlungen/\">Empfehlungen der Deutschen Gesellschaft für Ernährung</a> für gesunde Erwachsene von 18 bis 65 Jahren mit Mischkost.</p>\n    <p class=\"homeVegan\"><strong>Du isst vegan?</strong> Nimm Vitamin B12 als Präparat und achte besonders auf Jod, Calcium und Eisen. <a href=\"https://www.dge.de/gesunde-ernaehrung/faq/faqs-vegane-ernaehrung/\">Vegane Ernährung gut planen</a></p>\n    <div class=\"homeLinks\"><a href=\"#gesundheit\">Gesunde Ernährung im Alltag</a><a href=\"#ernaehrung\">Nährstoffe vergleichen</a></div>\n   </section>\n   <section id=\"homeFoods\" tabindex=\"-1\">\n    <h2>Welche Alternativen zu Fleisch gibt es?</h2>\n    <p>Auch Pflanzen liefern Eiweiß. Welche Zutat gut passt, hängt davon ab, ob du eine cremige Sauce, knusprige Würfel oder etwas mit kräftigem Biss möchtest.</p>\n    <div class=\"homeFoods\">\n     <article><div role=\"img\" aria-label=\"Rote Linsen in einer Schale\" style=\"--pos:0%\"></div>\n      <h3>Linsen</h3><p>Rote Linsen kochen weich und machen Tomatensaucen cremig. Braune Linsen behalten mehr Biss.</p>\n      <button data-info=\"38575\" aria-label=\"Nährwerte von Linsen, trocken\">Nährwerte</button></article>\n     <article><div role=\"img\" aria-label=\"Naturtofu am Stück und gewürfelt\" style=\"--pos:33.333%\"></div>\n      <h3>Tofu</h3><p>Aus geronnener Sojamilch, mild und zart. Für ein Curry trocken tupfen, würfeln und knusprig braten.</p>\n      <button data-info=\"37935\" aria-label=\"Nährwerte von Naturtofu\">Nährwerte</button></article>\n     <article><div role=\"img\" aria-label=\"Tempeh mit erkennbaren Sojabohnen\" style=\"--pos:66.667%\"></div>\n      <h3>Tempeh</h3><p>Fermentierte Sojabohnen mit nussigem Geschmack. In Scheiben braten und mit Limette und Sojasauce würzen.</p>\n      <button data-info=\"6\" aria-label=\"Nährwerte von Tempeh\">Nährwerte</button></article>\n     <article><div role=\"img\" aria-label=\"Seitan in Scheiben\" style=\"--pos:100%\"></div>\n      <h3>Seitan</h3><p>Weizeneiweiß (Gluten) mit kräftigem Biss. Mit Senf und Pfeffer marinieren und kurz heiß grillen.</p>\n      <button data-info=\"40199\" aria-label=\"Nährwerte von Seitan\">Nährwerte</button></article>\n    </div>\n    <p class=\"homeNote\">KI-generierte Abbildungen ohne Mengenbezug.</p>\n    <h3>Warum passen Linsen und Nudeln so gut zusammen?</h3>\n    <p>Eiweiß besteht aus Aminosäuren. Linsen liefern reichlich Lysin, eine Aminosäure, die in Weizen knapper ist. So ergänzen sich die beiden.</p>\n    <div class=\"homeLinks\"><a href=\"#visualisierungen/proteinmix\">Eiweißquellen kombinieren</a><a href=\"#start\">Weitere Zutaten finden</a><a href=\"#tausch\">Eine Zutat tauschen</a></div>\n   </section>\n   <section id=\"homeMeals\" tabindex=\"-1\">\n    <h2>Ein Gericht, drei Varianten</h2>\n    <p>Ein Gericht lässt sich mit Fleisch oder Fisch, vegetarisch oder vegan zubereiten. Damit du die Unterschiede siehst, zählt hier die ganze Portion samt Beilagen.</p>\n    <div id=\"homeTabs\" role=\"group\" aria-label=\"Gericht auswählen\"></div>\n<small class=\"dishNote\">Die Bilder zeigen Servierbeispiele. Die Zutaten hängen von deiner Variante ab.</small>\n    <div id=\"homeResult\" aria-live=\"polite\"></div>\n    <div class=\"homeLinks\"><a id=\"homeRecipe\" href=\"#gerichte/spaghetti\">Zum Rezept</a><a href=\"#visualisierungen/mahlzeiten\">Alle 15 Varianten vergleichen</a></div>\n   </section>\n   <section id=\"homeImpact\" tabindex=\"-1\">\n    <h2>Was bedeutet die Wahl für Mensch, Tier und Umwelt?</h2>\n    <p>Für jede Zutat brauchen wir Boden, Wasser und die Arbeit von Menschen. Bei tierischen Lebensmitteln kommt die Frage der Haltung hinzu. Was sich darüber sagen lässt, hängt von der Herkunft und der Herstellung ab.</p>\n    <label>Gericht auswählen<select id=\"impactDish\"></select></label>\n    <div id=\"homeNotes\" aria-live=\"polite\"></div>\n    <p><a href=\"#einstieg/gerichte\">Die drei Varianten vergleichen</a> · <a href=\"#einstieg/kapitel/quellen/sozialbeleg\">Arbeit und Tierwohl</a></p>\n    <div class=\"homeLinks\"><a href=\"#teller\">Eigene Mahlzeit planen</a><a href=\"#visualisierungen\">Alle Grafiken ansehen</a></div>\n   </section>\n  </div>\n</section>\n<section id=\"start\" hidden>\n<div class=\"hero\"><div><h1>Was passt auf deinen Teller?</h1><p class=\"oneLine\"><b>Das Wichtigste in einem Satz</b>Welche Zutat am besten passt, hängt von deiner Portion und deinen Zielen für Nährwerte, Klima und Preis ab.</p><div class=\"entrylinks\"><a href=\"#portionen\">Portionen vergleichen</a><a href=\"#atlas\">Lebensmitteldaten</a></div></div><div id=\"art\" aria-hidden=\"true\"></div></div>\n<div class=\"guide\">\n<div class=\"settings panel\">\n<label>Wofür suchst du etwas?<select id=\"role\"></select></label><div id=\"roleMass\" class=\"fine\"></div>\n<label style=\"margin-top:12px\">Ernährungsweise<select id=\"diet\"><option value=\"veg\">Vegetarisch</option><option value=\"plant\">Vegan</option><option value=\"all\">Alle · mit Fleisch &amp; Fisch</option></select></label>\n<div class=\"subt\">Was zählt für dich?</div><div class=\"pills\" id=\"profiles\"></div>\n<button type=\"button\" id=\"compactChoice\" aria-controls=\"picks\"></button>\n<button id=\"weightToggle\" aria-expanded=\"false\" aria-controls=\"weights\">Gewichte anpassen</button><div id=\"weights\"></div>\n<details class=\"fold\"><summary>Filter, Preise &amp; Portionen</summary>\n\n<label class=\"tick\"><input id=\"direct\" type=\"checkbox\"> Keine Klima-Ersatzwerte im Ranking</label>\n<p class=\"fine\">Passe die Mengen und Grundpreise an. Der Regler gewichtet den Preis pro Portion. <a href=\"#preise\">Schätzpreise und Quellen</a></p>\n<div id=\"costWeight\"></div><div id=\"portions\"></div><button id=\"resetM\">Mengen und alle Preise zurücksetzen</button></details>\n</div>\n<div class=\"panel picks\" id=\"picks\" tabindex=\"-1\">\n<div class=\"row\"><h2>Deine Auswahl</h2><select id=\"viewP\" aria-label=\"Umfang der Auswahl\"><option value=\"short\">Kurzliste</option><option value=\"front\">Gute Kompromisse</option><option value=\"all\">Alle im Vergleich</option></select></div>\n<div id=\"summaryP\" role=\"status\"></div><div id=\"winners\"></div>\n<div class=\"note\" id=\"trade\"></div>\n<div class=\"fine\" id=\"gaps\"></div>\n<button type=\"button\" id=\"showPortionHeat\">Meine Portionen in der Heatmap vergleichen</button>\n<details open class=\"fold\"><summary>Wie entsteht die Reihenfolge?</summary><p>Ein guter Kompromiss lässt sich in einem Punkt nur verbessern, wenn du dafür bei einem anderen etwas aufgibst. Es zählen nur deine aktiven Ziele. Die Kurzliste zeigt bis zu drei passende Portionen.</p><p>Der Name einer Zutat öffnet die Quelle. „Tausch“ setzt sie als neue Zutat ein und vergleicht sie mit der bestplatzierten anderen Portion.</p><p>„Am wenigsten Salz“ und ähnliche Hinweise beziehen sich auf alle gewerteten Portionen. Gleichstände sind möglich. Die Regler gewichten die Unterschiede zwischen der niedrigsten und der höchsten Ausprägung im Vergleich. Null schaltet das Ziel aus. Ein kleiner Unterschied kann deshalb großes Gewicht bekommen. Prüfe immer die Mengen. Die Rangfolge ist eine persönliche Abwägung und keine Gesundheitsnote.</p><p>Nur Werte für aktive Ziele sind Pflicht. Bei fehlenden Zahlen oder ausgeschlossenen Ersatzwerten bleibt die Portion außerhalb der Wertung. Arbeitsbedingungen und Tierwohl lassen sich hier nur fallweise prüfen. <a href=\"#gesellschaft\">Zum Einkaufscheck</a></p></details>\n</div></div>\n<div class=\"panel padded\">\n<div class=\"row stretch\"><div><h2>Wo liegen die Zutaten im Vergleich?</h2><p class=\"muted\" id=\"plotHint\"></p></div><label>Waagerechte Achse<select id=\"scatterAxis\"><option value=\"c\">Klima · g CO₂e</option><option value=\"e\">Energie · kcal</option><option value=\"s\">Salz · g</option><option value=\"b\">Ballaststoffe · g</option><option value=\"cost\">Preis · €</option></select></label></div>\n<div id=\"bubble\"></div>\n</div>\n<div class=\"gate\">\n<a href=\"#ernaehrung\"><span>Ernährungsgrundlagen</span><strong>Was steckt drin?</strong>Nährstoffvergleich und Eiweißkombinationen →</a>\n<a href=\"#umwelt\"><span>Umwelt</span><strong>Wo entsteht die Last?</strong>Wasser, Flächen, Energie und Saison →</a>\n<a href=\"#gesellschaft\"><span>Gesellschaft</span><strong>Wer steckt dahinter?</strong>Herkunft, Arbeit und Bezahlbarkeit →</a>\n</div></section>\n<section id=\"visualisierungen\" hidden>\n<h1>Visualisierungen</h1>\n<p class=\"oneLine\"><b>Das Wichtigste in einem Satz</b>Die 19 Grafiken zeigen, was sich ändert, wenn du Zutaten, Mengen oder Vergleichsmaßstäbe wechselst.</p>\n<div id=\"vxBrowse\">\n<p>Wähle eine Vorschau und passe die Grafik an deine Frage an.</p>\n<div class=\"vxBrowseBar\"><div id=\"vxTopics\" role=\"group\" aria-label=\"Themen filtern\"></div><span id=\"vxCount\" role=\"status\"></span></div>\n<div id=\"vxAll\"></div></div>\n<div id=\"vxDetail\" hidden>\n<div class=\"vxtop\"><a class=\"vxHome\" href=\"#visualisierungen\">← Alle Grafiken</a><div class=\"vxnav\"><a id=\"vxBack\" aria-label=\"Vorige Grafik\">←</a><select id=\"vxPick\" aria-label=\"Grafik auswählen\"></select><a id=\"vxNext\" aria-label=\"Nächste Grafik\">→</a></div></div>\n<div class=\"vxbox\">\n <div class=\"vxintro\"><div class=\"eyebrow\" id=\"vxTopic\"></div><h2 id=\"vxTitle\"></h2><p id=\"vxHint\"></p><div id=\"vxLead\" class=\"readAnswer\" role=\"status\"></div><button type=\"button\" class=\"link\" id=\"toGraph\">Zur Grafik ↓</button></div>\n <aside class=\"vxcontrols\"><button id=\"vxToggle\" aria-expanded=\"false\" aria-controls=\"vxFilters\">Auswahl und Einstellungen ＋</button><div id=\"vxFilters\"></div><a id=\"vxContinue\" hidden></a><button id=\"vxReset\">↺ Voreinstellung</button><p class=\"fine\">Die Auswahl bleibt beim Wechsel der Grafik in diesem Tab erhalten. Der Link teilt die Grafik mit ihren Startwerten.</p></aside>\n <div class=\"vxmain\"><div class=\"vxanswer\" id=\"vxWhy\"></div><div id=\"vxResult\" tabindex=\"-1\"></div><p id=\"vxReading\"></p><p class=\"fine\" id=\"vxMore\"></p><button id=\"graphTop\" type=\"button\" class=\"link\">Auswahl ändern ↑</button></div>\n</div>\n</div></section>\n<section id=\"abnehmen\" hidden>\n\n<h1>Satt essen mit weniger Energie</h1>\n<p class=\"oneLine\">Wie viele Kalorien eine Mahlzeit liefert, hängt von ihrer Größe und den Zutaten ab. Auch bei einer gleich großen Portion lässt sich die Energiemenge verändern.</p>\n<p class=\"lead\">Ob eine Gewichtsabnahme für dich sinnvoll ist, hängt auch von deiner Gesundheit und deinem Wohlbefinden ab. Die Zahl auf der Waage allein sagt darüber wenig aus.</p>\n<div class=\"wdLayout\">\n<aside class=\"wdBudget\" aria-label=\"Wochenbilanz der ausgewählten Änderungen\">\n <button id=\"wdFold\" type=\"button\" aria-expanded=\"false\" aria-controls=\"wdBudgetBody\"><span id=\"wdTinyTitle\">Deine Bilanz</span> <b id=\"wdTiny\"></b><span id=\"wdChevron\" aria-hidden=\"true\">＋</span></button>\n <div id=\"wdBudgetBody\">\n <div class=\"wdInner\">\n <div class=\"wdMode\" role=\"group\" aria-label=\"Berechnungsart\">\n <button id=\"wdAuto\" type=\"button\" aria-pressed=\"true\">Auswahl</button>\n <button id=\"wdManual\" type=\"button\" aria-pressed=\"false\">Eigener Wert</button></div>\n <div id=\"wdChecks\">\n <small>Welche Änderungen zählen?</small>\n <label><input id=\"wdUseBread\" type=\"checkbox\"><span>Brotzeit<small id=\"wdBreadLabel\"></small></span><b id=\"wdBreadSum\"></b></label>\n <label><input id=\"wdUseDrink\" type=\"checkbox\" checked><span>Getränk<small id=\"wdDrinkLabel\"></small></span><b id=\"wdDrinkSum\"></b></label>\n <label><input id=\"wdUseFiber\" type=\"checkbox\"><span>Beilage · extra Mahlzeit<small id=\"wdFiberLabel\"></small></span><b id=\"wdFiberSum\"></b></label>\n <label class=\"fxOftenWd\">An so vielen Tagen pro Woche<select id=\"fxWeek\"><option>1</option><option>2</option><option>3</option><option>4</option><option>5</option><option>6</option><option selected>7</option></select></label><small>Die Häufigkeit gilt für alle ausgewählten Änderungen. Zähle dieselbe Portion nur einmal.</small>\n </div>\n <div id=\"wdOwnPanel\" hidden><label>Weniger kcal pro Tag im Schnitt<input type=\"number\" inputmode=\"decimal\" min=\"0\" step=\"any\" id=\"wdOwn\" value=\"200\"></label><small>Dieser Wert ersetzt die Summe deiner Auswahl.</small></div>\n <div class=\"wdSum\"><div class=\"eyebrow\">Unterschied pro Tag im Wochenschnitt</div><div id=\"wdDaily\" aria-live=\"polite\"></div></div>\n <div id=\"wdTotals\" aria-live=\"polite\"></div>\n <label class=\"wdFactor\">Energie umrechnen (optional)<select id=\"wdFactor\"><option value=\"0\" selected>Nur Kilokalorien</option><option value=\"7700\">+ Fettgewebe · 7.700 kcal/kg</option><option value=\"9440\">+ reines Fett · 9.440 kcal/kg</option></select></label>\n<p class=\"wdCaution\">Hier siehst du die Änderung der Energiezufuhr. Ob ein Defizit entsteht, hängt auch von deinem Verbrauch und deiner übrigen Ernährung ab.</p>\n </div>\n </div>\n</aside>\n<div class=\"wdArticle\">\n<div class=\"wdGoal\">\n <div><h2>Wie funktioniert Abnehmen?</h2>Du nimmst ab, wenn du über längere Zeit über die Ernährung weniger Energie aufnimmst, als dein Körper verbraucht. Das nennt man <b>Energiedefizit</b>.</div>\n <div><h2>Was hilft im Alltag?</h2>Wähle Mahlzeiten, die dir schmecken, lange satt machen und dich gut versorgen. Probiere zunächst <b>eine Änderung</b>, die du gerne beibehältst.</div>\n</div>\n<h2>Was bedeutet Adipositas?</h2>\n<p class=\"wdWhy\"><b>Adipositas</b> bedeutet, dass sich übermäßig viel Körperfett angesammelt hat. Die Weltgesundheitsorganisation stuft sie als chronische Erkrankung ein. Das Fettgewebe kann in seiner Funktion gestört sein und etwa Typ-2-Diabetes begünstigen. Manche Menschen haben dabei noch keine Einschränkungen der Organfunktion oder im Alltag.</p>\n<p class=\"fine\"><b>Was zur Behandlung gehört.</b> Ernährung, Bewegung und die Arbeit an Gewohnheiten greifen ineinander. Die <a href=\"https://register.awmf.org/assets/guidelines/050-001l_S3_Praevention-Therapie-Adipositas_2024-10.pdf#page=142\">S3-Leitlinie</a> nennt im Rahmen der Adipositasbehandlung etwa 500–600 kcal Defizit pro Tag oder ein individuell bestimmtes Ziel. Plane ein persönliches Ziel gemeinsam mit einer Fachkraft.</p>\n<div class=\"wdIdeas\">\n <article><h3>Viel auf dem Teller</h3>Wasserreiches Gemüse bringt Volumen und wenig Energie. Vollkorn und Bohnen liefern sättigende Ballaststoffe.</article>\n <article><h3>Genug Protein</h3>Tofu, Quark, Linsen oder Fisch helfen, den Proteinbedarf zu decken. Zusammen mit Krafttraining unterstützt das den Muskelerhalt.</article>\n <article><h3>Vielfalt und Geschmack</h3>Buntes Gemüse und Obst liefern Vitamine und Mineralstoffe. Nüsse und Rapsöl liefern wichtige Fette. Kräuter, Zitrone und Gewürze bringen Aroma.</article>\n</div>\n<div class=\"wdBox\" data-example=\"brotzeit\">\n <div class=\"eyebrow\">Energiedichte · Kalorien pro Gramm</div>\n <h2>Was passiert, wenn Gemüse einen Teil des Brots ersetzt?</h2>\n <p>Die Energiedichte gibt an, wie viele Kalorien in einem Gramm stecken. Wasserreiches Gemüse liefert pro Gramm weniger Energie als Brot. Tausche einen Teil des Brots gegen Gemüse. Beide Brotzeiten wiegen <b>je 400 g</b>.</p>\n <div id=\"wdControls\" class=\"wdTools\">\n <label>Proteinquelle auf beiden Tellern<select id=\"wdProtein\"><option value=\"37935\">Tofu natur</option><option value=\"38681\">Körniger Frischkäse</option><option value=\"41255\">Hähnchenbrust, gekocht</option><option value=\"45895\">Kichererbsen, abgetropft</option><option value=\"38285\">Magerquark</option><option value=\"38683\">Skyr natur</option><option value=\"6\">Tempeh</option><option value=\"40199\">Seitan</option><option value=\"45370\">Kidneybohnen, abgetropft</option><option value=\"46106\">Linsen, abgetropft</option><option value=\"39798\">Rindersteak, gegrillt</option><option value=\"39702\">Schweinefilet, Pfanne</option></select></label>\n <label>Gemüse auf beiden Tellern<select id=\"wdVeg\"><option value=\"38205\">Tomaten</option><option value=\"37929\">Rote Paprika</option><option value=\"38203\">Gurke</option><option value=\"38211\">Möhren</option><option value=\"38529\">Eisbergsalat</option><option value=\"38192\">Brokkoli</option><option value=\"38433\">Spinat</option><option value=\"38256\">Champignons</option></select></label>\n <label>Brot ersetzen · <output id=\"wdG\" for=\"wdSwap\"></output><input aria-label=\"Brot ersetzen in Gramm\" id=\"wdSwap\" type=\"range\" min=\"0\" max=\"80\" step=\"5\" value=\"60\"></label>\n <button id=\"wdReset\">Zurücksetzen</button></div>\n <div class=\"wdAnswer\" id=\"wdDiff\" aria-live=\"polite\"></div>\n <p class=\"fine\">Gemüse roh gewogen, Hülsenfrüchte abgetropft, Fleisch gegart. Tempeh und Seitan wie gekauft, Zubereitung nach Packungsangabe. Zusätzliche Bratfette sind nicht eingerechnet.</p>\n <div id=\"wdCompare\"></div>\n</div>\n<div class=\"vxdrink\" data-example=\"getraenk\">\n  <div><p>Mit Wasser statt Limonade oder Saft nimmst du auch weniger freie Zucker auf. Milch liefert zusätzlich Eiweiß und Calcium. Das solltest du beim Austausch mitbedenken.</p></div>\n <div><label>Getränk auswählen<select id=\"wdDrink\"></select></label>\n <div class=\"vxinputs\">\n <label><span id=\"wdMlLabel\">ml pro Tag</span><input type=\"number\" id=\"wdMl\" value=\"330\" min=\"0\" step=\"any\" inputmode=\"decimal\"></label>\n <label>kcal je 100 ml<input id=\"wdKcal\" type=\"number\" step=\"any\" min=\"0\" max=\"900\" value=\"42\" inputmode=\"decimal\"></label></div>\n <div id=\"wdOutput\" aria-live=\"polite\"></div><small id=\"wdDrinkSource\"></small></div>\n</div>\n<div class=\"wdBox\" data-example=\"faser\">\n <div class=\"eyebrow\">Kohlenhydratqualität</div>\n <h2>Wie viele Ballaststoffe stecken in der Portion?</h2>\n  <p>Ballaststoffe sind weitgehend unverdauliche Bestandteile pflanzlicher Lebensmittel. Sie unterstützen die Verdauung und können länger satt halten. Vergleiche zwei gleich schwere Portionen.</p>\n <label>Gleiche Portionen vergleichen<select id=\"wdPair\" aria-describedby=\"wdPairInfo\"></select></label>\n  <p class=\"fine\"><strong id=\"wdPairInfo\"></strong> Ein voller Balken entspricht dem Tagesrichtwert von 30 g für Erwachsene. Die Wochenbilanz vergleicht die Energie beider Portionen.</p>\n <div id=\"wdQuality\" aria-live=\"polite\"></div>\n <p class=\"fine\">Die DGE empfiehlt Erwachsenen mindestens 30 g Ballaststoffe am Tag. Steigere die Menge langsam und trinke ausreichend.</p>\n</div>\n<div class=\"wdBox\" data-example=\"portion\">\n <div class=\"eyebrow\">Blutzucker · Lebensmittel und Portion</div>\n  <h2>Was ändert die Portionsgröße?</h2>\n  <p>Für den Blutzucker zählt auch, wie viele Kohlenhydrate deine Portion liefert. Die glykämische Last (GL) verbindet diese Menge mit einem Messwert für den Blutzuckeranstieg, dem glykämischen Index (GI). Bei halber Portion halbiert sich die berechnete Last. Sie sagt deinen Blutzucker nicht vorher und eignet sich nicht für die Insulindosierung.</p>\n <div class=\"wdGIs\">\n  <div><h3>Glykämischer Index (GI)</h3>\n <div id=\"wdIndex\"></div>\n <div class=\"wdKey\"><span>Niedrig ≤ 55</span><span>Mittel 56–69</span><span>Hoch ≥ 70</span></div></div>\n <div class=\"wdCalc\" id=\"wdLoad\"><label class=\"giPicker\">Lebensmittel<select id=\"giSelect\"></select></label><h3>Wie groß ist deine Portion?</h3>\n  <p>Wiege Reis, Nudeln und Haferflocken trocken ab. Der GI gilt für das gekochte Lebensmittel ohne Beilagen.</p>\n <label for=\"wdPortion\" id=\"wdItem\"></label>\n <input id=\"wdPortion\" type=\"range\" min=\"5\" max=\"150\" step=\"5\" value=\"75\">\n <div id=\"wdMath\" aria-live=\"polite\"></div></div>\n </div>\n  <p>Für den <b>glykämischen Index</b> wird die Blutzuckerreaktion über zwei Stunden bei gleicher Menge verwertbarer Kohlenhydrate verglichen. Glukose hat den Vergleichswert 100.</p>\n  <p class=\"wdAnswer\"><b>Was bedeutet das bei Diabetes?</b> Ein Speiseplan mit niedrigerem GI oder niedrigerer GL kann den Langzeitblutzucker (HbA1c) etwas senken. Für eine einzelne Mahlzeit lässt sich dieser Effekt nicht angeben.</p>\n <details class=\"vxdet\"><summary>Wie groß war der Effekt auf den HbA1c?</summary><p>In 22 randomisierten Vergleichen mit insgesamt 1.502 Menschen mit Diabetes, überwiegend Typ 2, lag der HbA1c im Mittel um 0,31 Prozentpunkte niedriger als bei höherem GI oder höherer GL. Das 95-%-Konfidenzintervall reichte von 0,19 bis 0,42 Prozentpunkten weniger. Die Ergebnisse unterschieden sich deutlich. Die Studien der Übersicht liefen typischerweise nur zwölf Wochen.</p>\n <p>Für die Auswahl zählen auch Ballaststoffe, Fettqualität und die gesamte Mahlzeit. Größere Änderungen bei Insulin oder Medikamenten mit Unterzuckerungsrisiko vorher mit dem Behandlungsteam besprechen.</p>\n <p><a href=\"https://www.bmj.com/content/374/bmj.n1651\">Chiavaroli und Team · HbA1c, 2021</a> · <a href=\"https://doi.org/10.1007/s00125-023-05894-8\">EASD · Ernährung bei Diabetes, 2023</a></p></details>\n <p><b>Und beim Abnehmen?</b> Ein niedriger GI sagt wenig über die Kalorien aus. Bei Übergewicht oder Adipositas führt eine Kost mit niedrigem GI oder niedriger GL im Vergleich zu anderen Ernährungsweisen wahrscheinlich zu wenig oder keinem zusätzlichen Gewichtsverlust.</p>\n <details class=\"vxdet\"><summary>Woher kommen die Werte?</summary><p>Für abgetropfte Konserven stammen die Mittelwerte aus je zwei Studien (Kichererbsen 37, Kidneybohnen 40). Atkinson et al. nennen für Kichererbsen und Kidneybohnen allgemein 28 und 24. Hier zählen die Werte für Dosenware. Sorte, Reife, Verarbeitung, Garzeit und die übrige Mahlzeit verändern die tatsächliche Wirkung. Die Grafik sagt keinen individuellen Blutzuckerwert voraus.</p>\n <p>Für die GL kombiniert Foodie diese Werte mit den verfügbaren Kohlenhydraten aus dem Bundeslebensmittelschlüssel. Getreide wird trocken abgewogen und in Wasser gegart. Die Rechnung nimmt an, dass die Kohlenhydrate dabei erhalten bleiben. Alle Gewichte beziehen sich auf den essbaren Anteil.</p>\n <p><a href=\"https://glycemicindex.com/2021/11/glycemic-load-and-diabetes/\">Universität Sydney · Berechnung der glykämischen Last</a>. <a href=\"https://pmc.ncbi.nlm.nih.gov/articles/PMC2584181/\">Atkinson et al. 2008, Tabelle 1</a> für Apfel, Vollmilch, Vollkornspaghetti, Haferbrei und weißen Reis. <a href=\"https://glycemicindex.com/2022/01/legumes/\">Universität Sydney 2022</a> für abgetropfte Konserven. <a href=\"https://glycemicindex.com/faqs/\">GI und GL</a> · <a href=\"https://pubmed.ncbi.nlm.nih.gov/34258626/\">Internationale Tabellen 2021 und Streuung der Werte</a>.</p><p><a href=\"https://www.cochrane.org/evidence/CD005105_do-low-glycaemic-index-or-low-glycaemic-load-diets-help-people-overweight-or-obesity-lose-weight\">Cochrane · GI, GL und Gewichtsabnahme</a></p></details>\n</div>\n<details data-example=\"hinweise\" class=\"vxdet\"><summary>Quellen, Grenzen und medizinische Hinweise</summary>\n<p>Für Erwachsene nennt die S3-Leitlinie als Gründe für eine Behandlung einen BMI ab 30 kg/m² oder einen BMI von 25 bis unter 30 kg/m², wenn z. B. Begleiterkrankungen, viel Bauchfett oder starker Leidensdruck hinzukommen. Entscheidend ist die persönliche Situation. Die Lancet-Kommission unterscheidet präklinische Adipositas bei erhaltener Organfunktion von klinischer Adipositas, wenn das überschüssige Fettgewebe Organe oder den Alltag erheblich beeinträchtigt.</p>\n<p>Die Umrechnung nutzt die Faustregel und den Energiegehalt von Fett nach <a href=\"https://pmc.ncbi.nlm.nih.gov/articles/PMC2376744/\">Hall 2008</a>. <a href=\"https://pubmed.ncbi.nlm.nih.gov/21872751/\">Hall et al. 2011</a> beschreiben die dynamische Anpassung des Körpergewichts. Die Getränkewerte je 100 ml sind bei der Auswahl verlinkt und im <a href=\"https://github.com/bummsgeordy/Foodie/blob/main/QUELLEN.md\">Quellenverzeichnis</a> dokumentiert.</p>\n<p>Diese Beispiele richten sich an Erwachsene, für die eine Gewichtsabnahme sinnvoll ist. Bei Schwangerschaft, Essstörungen, Nierenerkrankungen oder blutzuckersenkenden Medikamenten die Ernährung individuell mit dem Behandlungsteam abstimmen. Eine Unterzuckerung muss auch bei einem Abnehmziel behandelt werden.</p>\n<ul>\n<li><a href=\"https://register.awmf.org/assets/guidelines/050-001l_S3_Praevention-Therapie-Adipositas_2024-10.pdf#page=142\">S3-Leitlinie Adipositas · 2024, S. 132, 138 und 142 ff.</a></li>\n<li>DGE · <a href=\"https://www.dge.de/wissenschaft/fachinformationen/niedrige-energiedichte-bei-lebensmitteln/\">Energiedichte</a> · <a href=\"https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/dge-empfehlungen/am-besten-wasser-trinken/\">Getränke</a> · <a href=\"https://www.dge.de/gesunde-ernaehrung/faq/ausgewaehlte-fragen-und-antworten-zu-ballaststoffen/\">Ballaststoffe</a></li>\n<li><a href=\"https://pubmed.ncbi.nlm.nih.gov/39002131/\">Protein und Erhalt der Muskelmasse · systematische Übersicht 2024</a></li>\n<li><a href=\"https://www.who.int/news-room/fact-sheets/detail/healthy-diet\">WHO · freie Zucker und Obst</a></li>\n<li><a href=\"https://www.diabetes.org.uk/living-with-diabetes/eating/carbohydrates-and-diabetes/glycaemic-index-and-diabetes\">Diabetes UK · GI und Portionsgröße</a> · <a href=\"https://www.cochrane.org/evidence/CD005105_do-low-glycaemic-index-or-low-glycaemic-load-diets-help-people-overweight-or-obesity-lose-weight\">Cochrane · GI, GL und Gewichtsabnahme, 2023</a></li>\n<li><a href=\"https://www.who.int/health-topics/obesity\">WHO · Adipositas</a> · <a href=\"https://pubmed.ncbi.nlm.nih.gov/39824205/\">Klinische Adipositas und Organfunktion</a> · <a href=\"https://pubmed.ncbi.nlm.nih.gov/35192055/\">Funktion des Fettgewebes</a> · <a href=\"https://www.who.int/publications/i/item/9789240073593\">WHO · Qualität von Kohlenhydraten</a></li>\n<li>Redaktioneller Stand 19.12.2026 · <a href=\"#quellen\">Foodie-Nährwertdaten</a>. Die Beispiele berechnen weder individuelle Zielwerte noch eine Gewichtsprognose.</li></ul></details>\n<div data-example=\"fxCurve\" class=\"modelPane\">\n<p>Wenn das Gewicht sinkt, braucht der Körper oft weniger Energie. Deshalb verläuft eine Abnahme meist langsamer, als eine einfache Hochrechnung vermuten lässt.</p>\n<label for=\"modelInput\">Dauerhaft weniger kcal pro Tag im Beispiel</label>\n<input id=\"modelInput\" type=\"number\" step=\"any\" min=\"0\" max=\"500\" inputmode=\"decimal\" value=\"200\">\n<button type=\"button\" id=\"useWeek\">Wert aus der Wochenbilanz übernehmen</button>\n<div id=\"weightEstimate\" aria-live=\"polite\"></div>\n<details class=\"vxdet\"><summary>Wie wird das Modell berechnet?</summary>\n<p>Hall und sein Team schätzen für Erwachsene mit Übergewicht bei zuvor stabilem Gewicht langfristig etwa 1 kg Änderung je 100 kJ dauerhaft veränderter täglicher Energiezufuhr. Eine Kilokalorie entspricht 4,184 kJ. Nach einem Jahr sind im Modell etwa 50 %, nach drei Jahren etwa 95 % der langfristigen Änderung erreicht.</p>\n<p>Foodie begrenzt das Beispiel auf 0 bis 500 kcal pro Tag. Das ist eine Anzeigegrenze und kein Zielwert. Das Modell bildet weder Medikamente noch Schwangerschaft, Stillzeit oder Wachstum ab. Für ein detaillierteres Modell gibt es den <a href=\"https://www.niddk.nih.gov/health-information/weight-management/body-weight-planner/\">NIH Body Weight Planner</a>.</p></details></div>\n<div class=\"wdBox wdExamples\" data-example=\"beispiele\">\n <div class=\"eyebrow\">Vier Beispiele · jeden Tag</div>\n <h2>Was macht eine kleine Änderung aus?</h2>\n <p>Wie viel Energie du beim Tauschen einsparst, hängt von den Zutaten und den Mengen ab. Jede Zeile zeigt eine einzelne Änderung pro Tag. Die Beispiele zählen nicht zu deiner Wochenbilanz.</p>\n <p id=\"wdScale\" class=\"wdAnswer\"></p>\n <div id=\"wdScenarios\"></div>\n <details open class=\"vxdet\"><summary>Wie wird gerechnet?</summary>\n <p>Die Bilanz zieht die Energie der neuen Portion von der ursprünglichen ab. Ein Getränk wird durch Wasser ersetzt. Beim Cappuccino bleibt der Espresso. Der GI allein verändert die Kalorienmenge nicht. Den Ballaststofftausch kannst du für eine separate Mahlzeit einrechnen.</p>\n <p>Die vier Beispiele verwenden ungerundete Werte, 7 Tage pro Woche, 30 Tage pro Monat und 365 Tage pro Jahr. 100 kcal weniger am Tag ergeben in 30 Tagen 3.000 kcal. So viel Energie steckt rechnerisch in rund 0,39 kg Fettgewebe.</p>\n <p>Die klassische Faustregel rechnet mit rund 7.700 kcal je kg Fettgewebe. Dieses enthält auch Wasser und andere Bestandteile. Für reines Körperfett entsprechen 39,5 MJ/kg rund 9.440 kcal/kg. Die Auswahl im Rechner gilt auch für die vier Beispiele.</p>\n <p>Weniger Kalorien als bisher bedeuten erst dann ein Energiedefizit, wenn die Aufnahme unter dem Verbrauch liegt. Wasserhaushalt, Muskelmasse, Appetit und Energieverbrauch verändern sich. Eine lineare Hochrechnung überschätzt daher oft die langfristige Abnahme.</p></details>\n</div>\n<article data-example=\"volumen\" class=\"wdBox dayCard\" aria-labelledby=\"dayHeading\">\n <div class=\"eyebrow\">Kleine Änderungen über den Tag</div>\n <h2 id=\"dayHeading\">Gleiche Kalorien, mehr auf dem Teller</h2>\n  <p>Zwei Mahlzeiten können gleich viele Kalorien liefern und ganz unterschiedlich viel Platz auf dem Teller einnehmen. Wasserreiches Gemüse etwa bringt viel Volumen bei wenig Energie. Vergleiche die Portionen im Tagesverlauf.</p>\n <div id=\"dayNeed\"></div>\n <div id=\"dayTabs\" role=\"group\" aria-label=\"Essensvolumen vergleichen\"></div>\n <div id=\"dayFigure\" aria-live=\"polite\"></div>\n <p class=\"fine dayNote\"><b>KI-Bild mit angenäherten Portionsgrößen.</b> Die Balken zeigen das geschätzte Essensvolumen im gleichen Maßstab. Getränke zählen nur bei den Kalorien mit.</p>\n <div id=\"dayMeals\"></div>\n <p class=\"wdAnswer\"><b>Was macht den Unterschied?</b> Gemüse und Obst bringen viel Wasser und Volumen mit. Zusammen mit Ballaststoffen und Protein kann das die Sättigung unterstützen. Wie satt du wirst, lässt sich an Litern allein nicht ablesen.</p>\n <details class=\"vxdet\"><summary>Quellen und Annahmen zum Volumen</summary>\n <p>Der <a href=\"https://www.dge.de/gesunde-ernaehrung/faq/energiezufuhr/\">DGE-Schätzwert</a> für das Tagesbeispiel ergibt sich aus (0,047 × 70 − 0,01452 × 40 + 3,21) × 239 × 1,5. Diese Formel verwendet Gewicht, Alter, Geschlecht und Aktivität. Sie benötigt keine Körpergröße. Der tatsächliche Bedarf ist individuell.</p>\n <p>Wir rechnen mit dem essbaren Anteil. Nudeln, Kartoffeln und Bohnen sind gekocht gewogen. Beim Cappuccino zählt die Milch, ohne Zucker. In beiden Beispielen kann zusätzlich Wasser getrunken werden. Die Mahlzeiten liefern paarweise auf ganze kcal gerundet gleich viel Energie.</p>\n <p>Wir addieren die geschätzten Einzelvolumina einschließlich Zwischenräumen. Vor allem bei Brot, Schnittgröße und gemischten Speisen schwanken die Werte. Als Orientierung für die Bilder dienten die angegebenen Portionen, Glasschüsseln mit etwa 16 und 19 cm Durchmesser sowie Teller mit etwa 19 und 24 cm Durchmesser. Die Bilder sind keine maßstabsgetreuen Aufnahmen. Die Mengenangaben zeigen einen möglichen Tag, keine Ernährungsvorgabe.</p>\n <p><a href=\"https://www.fao.org/4/ap815e/ap815e.pdf\">FAO/INFOODS · Dichten</a> · <a href=\"https://www.dge.de/wissenschaft/fachinformationen/niedrige-energiedichte-bei-lebensmitteln/\">DGE · Energiedichte</a> · <a href=\"https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/mahlzeiten-geniessen/\">Essgeschwindigkeit und Sättigung</a> · <a href=\"https://github.com/bummsgeordy/Foodie/blob/main/QUELLEN.md#tagesvergleich\">Alle Einzelwerte und Schätzungen</a></p>\n </details>\n</article>\n</div></div>\n</section>\n\n<section id=\"ernaehrung\" hidden>\n<h1>Nährstoffe vergleichen</h1>\n<p class=\"oneLine\">Werte pro 100 g oder 100 ml helfen dir, Lebensmittel zu vergleichen. Wie viel du von einem Nährstoff aufnimmst, hängt von deiner Portion ab. Wähle die passende Menge und vergleiche die Werte in einer Spalte. Je kräftiger die Farbe, desto höher der Wert.</p>\n<div class=\"panel padded heatPanel limitValues\">\n<div class=\"fields\"><label>Auswahl<select id=\"hGroup\"></select></label><label>Nährstoffe<select id=\"hSet\"></select></label><label>Bezugsmenge<select id=\"hBase\"><option value=\"m\" id=\"hPortion\">Beispielportion</option><option value=\"100\">100 g bzw. ml</option></select></label></div>\n<p id=\"hBasis\" class=\"fine\"></p>\n<p id=\"heatExample\" class=\"readAnswer\" role=\"status\"></p><div class=\"readBar\"><strong>Nährstoffe</strong><button type=\"button\" class=\"moreValues\" data-values aria-controls=\"nutrientTable\" aria-expanded=\"false\">Alle Werte</button></div><div id=\"heatKey\"></div>\n<div class=\"flow\" id=\"nutrientTable\" tabindex=\"0\" aria-label=\"Nährstoffvergleich, seitlich scrollbar\"></div><p class=\"fine\">Die Skala jeder Spalte reicht von null bis zum höchsten Wert der Auswahl. Für die Zutatenquelle tippe auf den Namen. Hülsenfrüchte und Mais aus der Dose zählen abgetropft, Dosentomaten mit Saft und Trockenware vor dem Garen. BLS-Getränke sind gewogen.</p></div>\n<div id=\"hNote\" class=\"note\"></div><p class=\"fine\"><a href=\"#gerichte\">Fünf Hauptgerichte vergleichen</a> · <a href=\"#fleisch\">Fleisch und Fisch nach Zubereitung</a></p><div class=\"gate\"><a href=\"#mix\"><span>Aminosäuren</span><strong>Eiweiß kombinieren</strong>Probiere Bulgur mit Linsen →</a><a href=\"#tausch\"><span>Austausch</span><strong>Den Belag wechseln</strong>Welche Nährstoffe verändern sich? →</a><a href=\"#teller\"><span>Mahlzeit</span><strong>Alles zusammen</strong>Zutaten und Preise addieren →</a></div>\n<div class=\"panel padded\"><h2>Drei Entscheidungen für den Alltag</h2><div id=\"nutritionTips\"></div><p class=\"fine\"><a href=\"#gesundheit\">Gesundheit im Überblick</a> · <a href=\"#einkauf\">Etiketten und Einkauf</a> · <a href=\"#quellen\">Datenquellen</a></p></div></section>\n<section id=\"mix\" hidden><h1>Wie ergänzen sich zwei Eiweißquellen?</h1><p class=\"oneLine\">Eiweiß besteht aus Aminosäuren. Getreide und Hülsenfrüchte enthalten sie in unterschiedlichen Anteilen und können sich so ergänzen. Der kürzeste Balken zeigt, welche Aminosäure oder Gruppe im Vergleich zum Referenzmuster am knappsten ist.</p>\n<div class=\"panel padded\"><details class=\"pairExamples\" id=\"aaChoices\"><summary>Beispiel wechseln <span id=\"aaChoice\"></span></summary><div id=\"aaPresets\" class=\"pills\"></div></details>\n<div id=\"aaInputs\" class=\"two\"></div><div id=\"aaResult\" aria-live=\"polite\"></div><div id=\"aaEvidence\"></div></div>\n<div class=\"panel padded\" id=\"diaas\"></div></section>\n<section id=\"tausch\" hidden><h1>Was ändert ein Tausch?</h1><p class=\"oneLine\"><b>Das Wichtigste in einem Satz</b>Was sich beim Austausch einer Zutat ändert, hängt auch von der Menge ab. Du kannst gleiche Gewichte vergleichen oder für jede Zutat deine übliche Portion wählen. Rohe und trockene Zutaten wiegst du vor dem Garen.</p>\n<div class=\"panel padded\">\n<details class=\"pairExamples\" id=\"swapChoices\"><summary>Beispiel wechseln <span id=\"swapChoice\"></span></summary><div id=\"swapPresets\" class=\"pills\"></div></details>\n<div class=\"two\" id=\"swapInputs\"></div><button id=\"turnSwap\">⇄ Richtung wechseln</button>\n<div id=\"swapBrief\" class=\"readAnswer\" role=\"status\"></div>\n<div id=\"swapAnnual\"><h2>Wenn du regelmäßig tauschst</h2>\n<label class=\"inline\">Wie oft pro Woche? <input type=\"number\" id=\"freq\" value=\"3\" min=\"1\" max=\"21\" step=\"1\" required inputmode=\"numeric\"></label>\n<div id=\"swapResult\" role=\"status\"></div></div>\n<div id=\"swapTable\"></div><details open class=\"fold\"><summary>Weitere Nährstoffe und Umweltwerte</summary><div id=\"swapMore\"></div></details><p class=\"fine\">* ifeu-Ersatzwert. Eine Lücke bedeutet, dass der Unterschied offen bleibt. Neue Portionsgrößen können auch die Energiezufuhr verändern.</p>\n<p><a href=\"#teller\">Die ganze Mahlzeit berechnen</a> · <a href=\"#vergleich\">Bei gleicher Proteinmenge vergleichen</a></p></div></section>\n<section id=\"umwelt\" hidden><h1>Mehr als der CO₂-Fußabdruck</h1><p class=\"oneLine\"><b>Das Wichtigste in einem Satz</b>Auch bei einem kleinen CO₂-Fußabdruck kann Bewässerung in trockenen Regionen die Umwelt stark belasten.</p>\n<div class=\"panel padded\" data-impact=\"ecoInputs\">\n<details class=\"pairExamples\" id=\"ecoChoices\"><summary>Beispiel wechseln <span id=\"ecoChoice\"></span></summary><div id=\"ecoPresets\" class=\"pills\"></div></details><div class=\"two\" id=\"ecoFields\"></div><div id=\"ecoPair\" aria-live=\"polite\"></div>\n<details open class=\"fold\"><summary>Was bedeuten die fünf Werte?</summary><div id=\"ecoInfo\"></div></details>\n</div>\n<div class=\"panel padded\" data-impact=\"envAxis\"><div class=\"row stretch\"><label>Senkrechte Achse<select id=\"ecoAxis\"><option value=\"water\">Wasserknappheit</option><option value=\"land\">Fläche</option><option value=\"prim\">Energiebedarf</option><option value=\"rock\">Phosphat</option></select></label></div><p class=\"muted\">Weiter rechts steigen die Treibhausgase, weiter oben der zweite Wert. Die Kreisfläche zeigt die Kalorien der jeweiligen Beispielportion.</p><div id=\"ecoPlot\"></div></div>\n<div class=\"panel padded\" data-impact=\"chain\"><div id=\"chainModel\"></div></div>\n<div class=\"panel padded\" data-impact=\"overview\"><div id=\"tomato\"></div><p>Beim Einkauf kannst du nach der Anbauweise fragen. Die Entfernung allein sagt wenig darüber aus, ob ein Gewächshaus beheizt wurde.</p></div>\n<div class=\"panel padded\" data-impact=\"kalender\"><div id=\"calendar\" tabindex=\"-1\"><label>Monat<select id=\"month\"></select></label><div id=\"seasonView\" aria-live=\"polite\"></div></div></div>\n<div class=\"panel padded limitValues\" data-impact=\"tabelle\" id=\"allEco\"><div class=\"readBar\"><strong>Umwelt je Portion</strong><button type=\"button\" class=\"moreValues\" data-values aria-controls=\"envTable\" aria-expanded=\"false\">Alle Werte</button></div><p class=\"fine\">Die Mengen stehen unter dem Namen. Ein Stern kennzeichnet eine Näherung. „Alle Werte“ ergänzt Fläche, Primärenergie und Phosphatgestein.</p><div id=\"envTable\" class=\"flow\" tabindex=\"0\" aria-label=\"Umweltwerte je Beispielportion\"></div></div></section>\n<section id=\"gesellschaft\" hidden><h1>Wer steckt hinter dem Einkauf?</h1><p class=\"oneLine\"><b>Das Wichtigste in einem Satz</b>Das Herkunftsland allein verrät wenig darüber, wie Menschen arbeiten und Tiere gehalten werden.</p><div id=\"society\"></div></section>\n<section id=\"gesundheit\" hidden><h1>Gesunde Ernährung im Alltag</h1><p class=\"oneLine\">Für deine Gesundheit zählt, wie du dich über längere Zeit ernährst. Je nach Frage lohnt sich ein anderer Blick auf die Zutaten, etwa auf die Fettqualität für das Herz oder die Ballaststoffe für die Verdauung.</p><p class=\"fine\">Die Hinweise dienen der Orientierung für Erwachsene. Bei Erkrankungen hat die individuell vereinbarte Ernährungstherapie Vorrang.</p><div id=\"healthView\"></div></section>\n\n<section id=\"kochbuch\" hidden>\n<h1>Rezepte mit Kochmodus</h1>\n<div id=\"kitchen\">\n<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"0\" height=\"0\" aria-hidden=\"true\" focusable=\"false\" style=\"position:absolute;overflow:hidden\">\n  <defs>\n    <linearGradient id=\"m-celadon\">\n      <stop stop-color=\"#18564b\"/><stop offset=\".23\" stop-color=\"#408c75\"/>\n      <stop offset=\".53\" stop-color=\"#277561\"/><stop offset=\"1\" stop-color=\"#0d4439\"/>\n    </linearGradient>\n    <linearGradient id=\"m-crust\" x2=\".28\" y2=\"1\">\n      <stop stop-color=\"#fff0b0\"/><stop offset=\".55\" stop-color=\"#ffce72\"/><stop offset=\"1\" stop-color=\"#f2a74e\"/>\n    </linearGradient>\n    <linearGradient id=\"m-lacquer\" x2=\".2\" y2=\"1\">\n      <stop stop-color=\"#f9aa38\"/><stop offset=\".53\" stop-color=\"#db6822\"/><stop offset=\"1\" stop-color=\"#ac451e\"/>\n    </linearGradient>\n    <linearGradient id=\"m-porcelain\">\n      <stop stop-color=\"#e0e6dd\"/><stop offset=\".4\" stop-color=\"#fffdf3\"/><stop offset=\"1\" stop-color=\"#9dbaae\"/>\n    </linearGradient>\n    <linearGradient id=\"m-soy\" x2=\".2\" y2=\"1\">\n      <stop stop-color=\"#331c18\"/><stop offset=\".62\" stop-color=\"#6b291b\"/><stop offset=\"1\" stop-color=\"#a44d24\"/>\n    </linearGradient>\n    <g id=\"m-nut\" fill=\"#fff5c3\">\n      <ellipse cx=\"9\" cy=\"8\" rx=\"3.3\" ry=\"1.6\" transform=\"rotate(-27 9 8)\"/>\n      <ellipse cx=\"24\" cy=\"5\" rx=\"3.1\" ry=\"1.65\" transform=\"rotate(32 24 5)\"/>\n      <ellipse cx=\"21\" cy=\"13\" rx=\"3\" ry=\"1.5\" transform=\"rotate(-23 21 13)\"/>\n      <ellipse cx=\"32\" cy=\"11\" rx=\"2.7\" ry=\"1.5\" transform=\"rotate(-56 32 11)\"/>\n      <ellipse cx=\"13\" cy=\"27\" rx=\"2.9\" ry=\"1.45\" transform=\"rotate(60 13 27)\"/>\n    </g>\n    <!-- Die obere und die beiden gerösteten Seiten eines Würfels. -->\n    <g id=\"m-block\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n      <path d=\"M1 10Q1 8 4 7L17 1Q20 0 23 1L38 8Q40 9 40 12L39 28Q39 30 36 31L23 38Q21 39 18 38L3 31Q1 30 1 27Z\" fill=\"#bf631e\" stroke=\"#984716\" stroke-width=\"1.4\"/>\n      <path d=\"M2 11L20 19L20 37L3 29Z\" fill=\"#f3a043\"/>\n      <path d=\"M2 9Q14 2 20 1L38 9L22 18Q20 19 18 18Z\" fill=\"url(#m-crust)\"/>\n      <path d=\"M5 10L18 16L22 16L31 12M4 15L5 25\" stroke=\"#fff1ba\" fill=\"none\" stroke-width=\"2\"/>\n      <path d=\"M17 5l-4 2m9 2l4-1M8 19l2 1m5 10l-2-2m19-8l3-2m-11 13l4-2\" stroke=\"#a74917\" stroke-width=\"2\" opacity=\".58\"/>\n      <path d=\"M7 25l2 1m5-4v1m13 1l2-1m6 3l-1 1\" stroke=\"#ffc960\" stroke-width=\"2.5\"/>\n      <path d=\"M13 11h2m5-6l1-1\" stroke=\"#fff4b8\" stroke-width=\"2.3\"/>\n    </g>\n    <g id=\"m-glaze\" stroke-linejoin=\"round\" stroke-linecap=\"round\">\n      <path d=\"M1 11Q1 8 4 7L18 1Q20 0 23 1L38 8Q40 9 40 12L39 28Q39 30 36 31L23 38Q21 39 18 38L3 31Q1 30 1 27Z\" fill=\"#8f381a\" stroke=\"#692d16\" stroke-width=\"1.5\"/>\n      <path d=\"M2 11L20 19L20 37L3 29Z\" fill=\"#d87324\"/>\n      <path d=\"M2 10L18 2Q20 1 23 2L38 9L23 18L20 19Z\" fill=\"url(#m-lacquer)\"/>\n      <path d=\"M3 10Q11 17 20 18Q21 30 17 24T9 19Q3 18 3 10\" fill=\"#a33b17\"/>\n      <path d=\"M5 16v9m18-4l11-6M5 9l8-4\" stroke=\"#ffb24c\" stroke-width=\"2.7\" fill=\"none\"/>\n      <use href=\"#m-nut\"/>\n    </g>\n    <g id=\"m-rice-mound\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n      <path d=\"M0 26Q-1 20 5 17Q4 10 13 10Q15 4 21 5Q24 1 29 3Q35 -1 39 3Q45 0 48 6Q54 4 55 10Q62 10 62 16Q70 19 68 26Q64 37 34 39Q13 39 0 26Z\" fill=\"#fffcf1\" stroke=\"#c1aa7e\" stroke-width=\"1.3\"/>\n      <path d=\"M1 26Q3 21 7 28Q12 26 15 31Q17 28 24 33Q31 30 33 33L42 28Q47 15 56 13Q71 18 68 26Q59 40 33 39Q12 39 1 26\" fill=\"#eadcc0\"/>\n      <path d=\"M7 21l3-3m4 8l4 2m0-16l3-2m2 10l4 2m0 7l4-1m8-18l3 2m-9 5l-4-1m11 5l-3 3m-9-17l2 2m16 8l2-2m5 9l-3-1\" stroke=\"#e1cfaa\" stroke-width=\"2.4\"/>\n      <path d=\"M19 18l-3-1m18-6l2-2m-13 18l-2 2m10-6l3-1m10-4l-1-3M5 24l2 1\" stroke=\"#fff\" stroke-width=\"3.5\"/>\n    </g>\n    <g id=\"m-broc\" stroke-linejoin=\"round\">\n      <path d=\"M14 37L15 25L5 14L10 11L18 20L17 7L22 7L23 19L31 12L35 17L24 25L25 37Z\" fill=\"#a0c951\" stroke=\"#527c2d\" stroke-width=\"1.6\"/>\n      <path d=\"M16 35L18 26L21 23L20 36Z\" fill=\"#d9e878\"/>\n      <path d=\"M6 22Q-3 18 2 11Q2 5 9 5Q13 -2 20 2Q27 -1 30 6Q39 6 36 13Q41 21 31 22Q26 26 22 21Q12 26 6 22Z\" fill=\"#216844\" stroke=\"#205533\" stroke-width=\"1.1\"/>\n      <path d=\"M3 15Q0 8 10 7Q13 0 21 3Q28 1 29 10Q33 5 36 13Q34 18 29 16Q25 23 20 16Q16 22 11 15Q6 20 3 15\" fill=\"#5a9b39\"/>\n      <path d=\"M11 8Q16 0 23 5Q27 3 27 9L22 9Q19 14 16 10L11 12M3 13Q5 7 10 10L8 13\" fill=\"#94c747\"/>\n      <path d=\"M14 7l3-2m6 2l1-1m6 7l1-1M7 11h1m8 4h1\" fill=\"none\" stroke=\"#cde269\" stroke-width=\"2.3\" stroke-linecap=\"round\"/>\n    </g>\n    <g id=\"m-ginger\">\n      <path d=\"M6 28Q-4 18 6 14L14 12Q8 3 17 1Q28 -2 27 13L31 16Q32 5 41 9Q46 13 40 19Q53 25 43 31L32 32Q28 40 21 34L14 36Z\" fill=\"#dba050\" stroke=\"#985625\" stroke-width=\"1.8\"/>\n      <path d=\"M7 15Q19 19 17 33M30 19Q26 25 30 32M14 11Q19 13 24 10M33 16Q34 20 40 19\" fill=\"none\" stroke=\"#ae6a30\" stroke-width=\"1.5\"/>\n      <path d=\"M19 5l4 1m-4 12l4 5m13 0l6 1\" stroke=\"#ffe199\" stroke-width=\"3.2\" stroke-linecap=\"round\"/>\n      <ellipse cx=\"9\" cy=\"25\" rx=\"7.5\" ry=\"11\" transform=\"rotate(-26 9 25)\" fill=\"#ffe596\" stroke=\"#aa6529\" stroke-width=\"1.6\"/>\n      <path d=\"M5 20Q8 15 13 25L9 29\" fill=\"#fff3bf\"/>\n    </g>\n  </defs>\n\n  <symbol id=\"m-tofu\" viewBox=\"0 0 120 100\">\n    <ellipse cx=\"62\" cy=\"81\" rx=\"49\" ry=\"7\" fill=\"#7f441a\" opacity=\".12\"/>\n    <use href=\"#m-block\" transform=\"translate(36 8) rotate(-5 24 22) scale(1.25)\"/>\n    <use href=\"#m-block\" transform=\"translate(10 35) rotate(9 26 26) scale(1.32)\"/>\n    <use href=\"#m-block\" transform=\"translate(59 39) rotate(-7 23 23) scale(1.24)\"/>\n    <path d=\"M48 89l4-3 3 4m47-10 4-5 3 4M9 65l3 4-5 1M63 81l3-3 3 4\" fill=\"#ca7424\"/>\n  </symbol>\n\n  <symbol id=\"m-sauce\" viewBox=\"0 0 120 100\">\n    <ellipse cx=\"61\" cy=\"82\" rx=\"50\" ry=\"7\" fill=\"#604723\" opacity=\".12\"/>\n    <use href=\"#m-ginger\" transform=\"translate(58 5) rotate(15 26 20) scale(1.17)\"/>\n    <path d=\"M6 46C9 72 23 82 48 82C74 82 87 70 91 45Z\" fill=\"url(#m-porcelain)\" stroke=\"#527265\" stroke-width=\"2\"/>\n    <ellipse cx=\"48.5\" cy=\"45\" rx=\"42.5\" ry=\"20.5\" fill=\"#e1ece0\" stroke=\"#387464\" stroke-width=\"2\"/>\n    <ellipse cx=\"48.5\" cy=\"46.5\" rx=\"37\" ry=\"15.3\" fill=\"url(#m-soy)\"/>\n    <path d=\"M18 45Q23 36 44 36M61 58q9-1 14-5\" fill=\"none\" stroke=\"#cf7742\" stroke-width=\"2.6\" stroke-linecap=\"round\"/>\n    <use href=\"#m-nut\" transform=\"translate(35 37) scale(1.1 .75)\"/>\n    <path d=\"M13 62Q47 83 84 62\" stroke=\"#256953\" stroke-width=\"3\" fill=\"none\"/>\n    <use href=\"#m-ginger\" transform=\"translate(68 50) rotate(-8 22 20)\"/>\n  </symbol>\n\n  <symbol id=\"m-rice\" viewBox=\"0 0 120 100\">\n    <ellipse cx=\"60\" cy=\"85\" rx=\"40\" ry=\"7\" fill=\"#243f33\" opacity=\".14\"/>\n    <path d=\"M25 42Q3 30 4 41Q5 48 23 51M95 42Q117 30 116 41Q115 48 97 51\" stroke=\"#304842\" fill=\"none\" stroke-width=\"5.6\" stroke-linecap=\"round\"/>\n    <ellipse cx=\"60\" cy=\"39\" rx=\"41\" ry=\"14\" fill=\"#2b5547\" stroke=\"#22443c\" stroke-width=\"2.5\"/>\n    <use href=\"#m-rice-mound\" transform=\"translate(22 13) scale(1.11 1.03)\"/>\n    <path d=\"M19 39C28 54 92 54 101 39L99 72C98 90 22 90 21 72Z\" fill=\"url(#m-celadon)\" stroke=\"#184c41\" stroke-width=\"2.4\" stroke-linejoin=\"round\"/>\n    <path d=\"M20 40C30 55 90 55 100 40\" fill=\"none\" stroke=\"#d7e9c2\" stroke-width=\"3\" stroke-linecap=\"round\"/>\n    <path d=\"M30 56l1 14m6-11 .5 7\" fill=\"none\" stroke=\"#7ab49f\" stroke-width=\"3.1\" stroke-linecap=\"round\"/>\n    <path d=\"M25 73C37 83 84 83 95 73\" fill=\"none\" stroke=\"#174c41\" stroke-width=\"1.7\" stroke-linecap=\"round\"/>\n  </symbol>\n\n  <symbol id=\"m-side\" viewBox=\"0 0 120 100\">\n    <ellipse cx=\"60\" cy=\"79\" rx=\"44\" ry=\"7\" fill=\"#243f33\" opacity=\".12\"/>\n    <path d=\"M6 54C6 93 114 93 114 54\" fill=\"url(#m-porcelain)\" stroke=\"#6b8876\" stroke-width=\"1.8\"/>\n    <ellipse cx=\"60\" cy=\"54\" rx=\"54\" ry=\"23\" fill=\"#faf7e9\" stroke=\"#61927e\" stroke-width=\"1.8\"/>\n    <ellipse cx=\"60\" cy=\"53\" rx=\"46\" ry=\"17\" fill=\"#e8e4cb\" stroke=\"#c0cdb0\" stroke-width=\"1.5\"/>\n    <use href=\"#m-rice-mound\" transform=\"translate(13 17) scale(1.18 1.32)\"/>\n    <use href=\"#m-broc\" transform=\"translate(61 11) rotate(18 20 20) scale(1.17)\"/>\n    <use href=\"#m-broc\" transform=\"translate(77 34) rotate(39 16 16) scale(.9)\"/>\n    <use href=\"#m-broc\" transform=\"translate(55 38) rotate(-21 17 15) scale(.87)\"/>\n  </symbol>\n\n  <symbol id=\"m-pan\" viewBox=\"0 0 120 100\">\n    <ellipse cx=\"50\" cy=\"84\" rx=\"40\" ry=\"6\" fill=\"#253730\" opacity=\".13\"/>\n    <path d=\"M73 40L103 10Q110 4 116 11Q121 17 111 22L81 46Z\" fill=\"#874924\" stroke=\"#54331f\" stroke-width=\"2.1\"/>\n    <path d=\"M90 27l16-15\" stroke=\"#cc8749\" stroke-width=\"3\" stroke-linecap=\"round\"/>\n    <circle cx=\"110\" cy=\"14\" r=\"2.4\" fill=\"#f6e5c4\"/>\n    <path d=\"M70 39L86 24L97 34L80 49Z\" fill=\"#435859\"/>\n    <path d=\"M4 51Q6 85 48 85Q92 85 94 51Z\" fill=\"#283a3b\" stroke=\"#203435\" stroke-width=\"2\"/>\n    <path d=\"M15 70Q33 84 60 80\" stroke=\"#54706a\" stroke-width=\"2.7\" fill=\"none\" stroke-linecap=\"round\"/>\n    <ellipse cx=\"49\" cy=\"51\" rx=\"45\" ry=\"24\" fill=\"#17292b\" stroke=\"#5d7169\" stroke-width=\"3\"/>\n    <ellipse cx=\"49\" cy=\"54\" rx=\"39\" ry=\"18\" fill=\"url(#m-soy)\"/>\n    <use href=\"#m-glaze\" transform=\"translate(15 33) rotate(-11 13 13) scale(.69)\"/>\n    <use href=\"#m-glaze\" transform=\"translate(36 25) rotate(11 14 14) scale(.75)\"/>\n    <use href=\"#m-glaze\" transform=\"translate(61 33) rotate(-8 13 13) scale(.65)\"/>\n    <use href=\"#m-glaze\" transform=\"translate(26 45) rotate(7 14 14) scale(.69)\"/>\n    <use href=\"#m-glaze\" transform=\"translate(50 42) rotate(-11 14 14) scale(.75)\"/>\n    <path d=\"M27 27c4-7-8-7-3-16M47 18c4-7-6-7-2-13M64 24c3-4-5-8-1-11\" fill=\"none\" stroke=\"#7d9887\" stroke-width=\"2.5\" opacity=\".78\" stroke-linecap=\"round\"/>\n  </symbol>\n\n  <symbol id=\"m-bowl\" viewBox=\"0 0 120 100\">\n    <ellipse cx=\"60\" cy=\"89\" rx=\"39\" ry=\"6\" fill=\"#243f33\" opacity=\".14\"/>\n    <path d=\"M39 78L41 87Q60 94 79 87L81 78Z\" fill=\"#1d5749\" stroke=\"#174939\" stroke-width=\"2\"/>\n    <ellipse cx=\"60\" cy=\"44\" rx=\"53\" ry=\"20\" fill=\"#d5ddbc\" stroke=\"#1b6652\" stroke-width=\"3\"/>\n    <use href=\"#m-rice-mound\" transform=\"translate(14 12) scale(1.24 1.31)\"/>\n    <use href=\"#m-broc\" transform=\"translate(66 10) rotate(18 21 21) scale(1.08)\"/>\n    <use href=\"#m-broc\" transform=\"translate(80 29) rotate(30 16 15) scale(.8)\"/>\n    <use href=\"#m-glaze\" transform=\"translate(49 21) rotate(11 15 15) scale(.78)\"/>\n    <use href=\"#m-glaze\" transform=\"translate(21 31) rotate(-11 15 15) scale(.73)\"/>\n    <use href=\"#m-glaze\" transform=\"translate(64 33) rotate(-7 15 15) scale(.78)\"/>\n    <use href=\"#m-glaze\" transform=\"translate(37 34) rotate(5 16 15) scale(.82)\"/>\n    <path d=\"M7 44C18 67 102 67 113 44C111 64 92 85 60 85C28 85 10 66 7 44Z\" fill=\"url(#m-celadon)\" stroke=\"#154f41\" stroke-linejoin=\"round\" stroke-width=\"2.4\"/>\n    <path d=\"M10 48C29 68 94 67 110 48\" fill=\"none\" stroke=\"#d7e9c2\" stroke-width=\"2.4\" stroke-linecap=\"round\"/>\n    <path d=\"M24 64Q31 72 43 74\" fill=\"none\" stroke=\"#79b5a2\" stroke-width=\"3\" stroke-linecap=\"round\"/>\n  </symbol>\n<symbol id=\"m-pot\" viewBox=\"0 0 120 100\"><g stroke=\"#38514a\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path fill=\"#f3f7ef\" d=\"M22 29Q54 0 98 29L99 70Q93 95 60 94T22 70Z\"/><path fill=\"#327567\" d=\"M22 36Q60 52 98 36L95 74Q90 99 60 94T25 74Z\"/><ellipse cx=\"60\" cy=\"33\" rx=\"38\" ry=\"12\" fill=\"#e69f4e\"/><path d=\"M22 42Q-3 32 7 48L22 54M98 42Q123 32 113 48L98 54\" fill=\"none\" stroke-width=\"5\"/><path d=\"M42 25q9-8 0-19m17 18q-8-8 1-19m18 19q8-10 0-17\" stroke=\"#99b8ab\" fill=\"none\"/></g></symbol>\n<symbol id=\"m-veg\" viewBox=\"0 0 120 100\"><g stroke=\"#38514a\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path fill=\"#ea9240\" d=\"M3 88Q18 57 62 30Q95 26 88 56Q69 78 3 88Z\"/><path d=\"M79 34Q70-6 87 9L90 27Q105 1 112 18L96 34Q120 28 113 47L89 48Z\" fill=\"#68a25a\"/><path d=\"M51 40l7 11M29 60l4 7m36 1-5-8\" stroke=\"#9e5421\"/></g></symbol>\n<symbol id=\"m-salad\" viewBox=\"0 0 120 100\"><g stroke=\"#38514a\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><g fill=\"#97b965\"><path d=\"M19 54Q-3 35 15 24Q22 12 38 25Q56-8 65 29Q92 6 99 31Q119 28 100 59Z\"/><circle fill=\"#e15b3b\" cx=\"30\" cy=\"38\" r=\"13\"/><circle fill=\"#ed854f\" cx=\"72\" cy=\"42\" r=\"14\"/></g><path fill=\"#e6eee0\" d=\"M8 46H112Q101 95 60 92T8 46Z\"/><path d=\"M19 61H101\" stroke=\"#549180\"/></g></symbol>\n<symbol id=\"m-jar\" viewBox=\"0 0 120 100\"><g stroke=\"#38514a\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"28\" y=\"13\" width=\"64\" height=\"80\" rx=\"14\" fill=\"#ffeacd\"/><rect x=\"27\" y=\"8\" width=\"66\" height=\"15\" rx=\"4\" fill=\"#3b7266\"/><path d=\"M29 43Q41 35 63 42T91 43V78Q91 91 80 91H40Q30 91 29 78Z\" fill=\"#c58640\"/><path d=\"M38 31v42\" stroke=\"#fffcf2\" stroke-width=\"5\"/></g></symbol>\n<symbol id=\"m-bread\" viewBox=\"0 0 120 100\"><g stroke=\"#38514a\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M21 45C-14 3 125-9 101 42L102 81Q99 93 86 91H32Q17 91 21 75Z\" fill=\"#bc7935\"/><path d=\"M29 46C1 12 112 5 92 43V80H29Z\" fill=\"#f2d89c\"/><path d=\"M43 40l7-1m16 13 8 3m-17 9-9 4m28-35-2-4\" stroke=\"#a47137\" stroke-width=\"4\"/></g></symbol>\n<symbol id=\"m-oven\" viewBox=\"0 0 120 100\"><g stroke=\"#38514a\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"12\" y=\"7\" width=\"96\" height=\"86\" rx=\"9\" fill=\"#ecf1f0\"/><rect x=\"22\" y=\"35\" width=\"76\" height=\"48\" rx=\"5\" fill=\"#23594f\"/><path d=\"M30 71h60M29 45h62\" stroke=\"#ffd484\" stroke-width=\"4\"/><circle cx=\"29\" cy=\"21\" r=\"5\" fill=\"#d16d47\"/><circle cx=\"48\" cy=\"21\" r=\"5\" fill=\"#efb054\"/><path d=\"M75 21h19\" stroke-width=\"4\"/></g></symbol>\n<symbol id=\"m-noodles\" viewBox=\"0 0 120 100\"><g stroke=\"#38514a\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"60\" cy=\"46\" rx=\"51\" ry=\"19\" fill=\"#f8d072\"/><path d=\"M30 44q20-14 30 1t30-2M29 53q12-15 28-4t32 0\" fill=\"none\" stroke=\"#ba7326\"/><path d=\"M10 46Q61 76 110 46Q100 88 60 92T10 46Z\" fill=\"#418a78\"/><path stroke-width=\"4\" d=\"M46 23l67-17M47 25l68-6\"/><path stroke=\"#d69638\" stroke-width=\"5\" fill=\"none\" d=\"M52 24q-4 18 2 21m9-23q-6 10-1 18\"/></g></symbol>\n<symbol id=\"m-plate\" viewBox=\"0 0 120 100\"><g stroke=\"#38514a\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"60\" cy=\"61\" rx=\"55\" ry=\"30\" fill=\"#eef5ef\"/><ellipse cx=\"60\" cy=\"61\" rx=\"45\" ry=\"23\" stroke=\"#7ea69f\" fill=\"#fff\"/><path d=\"M26 56Q38 15 62 37Q100 36 94 62Q64 82 26 56Z\" fill=\"#e5b355\"/><circle cx=\"49\" cy=\"43\" r=\"12\" fill=\"#8bb756\"/><circle cx=\"74\" cy=\"53\" r=\"10\" fill=\"#d05e38\"/></g></symbol>\n<symbol id=\"m-fruit\" viewBox=\"0 0 120 100\"><g stroke=\"#38514a\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M58 31C4 2 6 95 49 90Q60 86 73 91C111 92 119 6 65 31Z\" fill=\"#e76c4c\"/><path d=\"M61 35l-8-27\" stroke-width=\"5\"/><path d=\"M60 26Q71 1 96 10Q85 31 60 26\" fill=\"#7fae57\"/><path d=\"M30 51Q32 37 40 38\" stroke=\"#ffcd9d\" stroke-width=\"6\" fill=\"none\"/></g></symbol>\n<symbol id=\"m-oil\" viewBox=\"0 0 120 100\"><g stroke=\"#38514a\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M47 15h25v18q20 13 20 24v29q0 8-11 8H38Q27 94 27 86V56Q27 46 47 33Z\" fill=\"#fff4c9\"/><rect x=\"45\" y=\"5\" width=\"29\" height=\"16\" rx=\"3\" fill=\"#387a64\"/><rect x=\"32\" y=\"55\" width=\"55\" height=\"34\" rx=\"5\" fill=\"#eabd48\"/><path d=\"M44 55v20\" stroke=\"#fffcdf\" stroke-width=\"5\"/></g></symbol>\n<symbol id=\"m-knife\" viewBox=\"0 0 120 100\"><g stroke=\"#38514a\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"8\" y=\"27\" width=\"98\" height=\"58\" rx=\"12\" fill=\"#e2bb89\"/><path d=\"M13 68l62-46 12 21Q37 88 13 68Z\" fill=\"#e5eeee\"/><path d=\"M79 29l27-19\" stroke=\"#326b5f\" stroke-width=\"15\"/></g></symbol>\n</svg>\n\n<div id=\"kb-index\">\n<p class=\"kbLead\">Wähle ein Rezept, passe die Portionen an und hake deine Zutaten ab. Der Kochmodus zeigt dir, was schon läuft, was parallel geht und was noch warten muss.</p>\n<div class=\"kbLinks\"><a href=\"#einstieg/kapitel/alltag/planen\">Mahlzeiten planen</a><a href=\"#etikett\">Etiketten verstehen</a><a href=\"#gerichte\">Einkaufslisten</a></div>\n<h2 id=\"kb-listHeading\"></h2>\n<div class=\"kbSearch\"><input type=\"search\" placeholder=\"Rezept oder Zutat suchen\" aria-label=\"Rezept oder Zutat suchen\" id=\"kb-query\"><button id=\"kb-filterToggle\" aria-expanded=\"false\" aria-controls=\"kb-filters\">Filter</button></div>\n<div class=\"kbFilter\" id=\"kb-filters\">\n<label>Mahlzeit<select id=\"kb-type\"></select></label>\n<label>Gesamtzeit<select id=\"kb-time\"><option value=\"\">Beliebig</option><option value=\"10\">Bis 10 Min.</option><option value=\"20\">Bis 20 Min.</option><option value=\"30\">Bis 30 Min.</option><option value=\"45\">Bis 45 Min.</option><option value=\"60\">Bis 60 Min.</option></select></label>\n<label>Küchengerät<select id=\"kb-device\"></select></label>\n<label>Schwerpunkt<select id=\"kb-focus\"></select></label>\n</div>\n<div class=\"graphHead\" id=\"kb-match\" hidden><strong id=\"kb-results\" role=\"status\"></strong><button id=\"kb-clear\">Filter löschen</button></div>\n<div id=\"kb-list\" role=\"region\" aria-labelledby=\"kb-listHeading\"></div>\n</div>\n<div id=\"kb-page\" hidden>\n<p id=\"kb-origin\"></p>\n<div class=\"kbTools\"><a href=\"#kochbuch\">← Alle Rezepte</a><button id=\"kb-cook\" class=\"primary\">Kochmodus starten</button></div>\n<div class=\"titlebar\"><p id=\"kb-meta\" class=\"meta\"></p>\n<div class=\"counter\" role=\"group\" aria-label=\"Portionen\"><button id=\"kb-minus\" aria-label=\"Eine Portion weniger\">−</button><span id=\"kb-serves\"></span><button id=\"kb-plus\" aria-label=\"Eine Portion mehr\">+</button></div></div>\n<p id=\"kb-transfer\" role=\"status\" hidden></p>\n<div class=\"workspace\">\n<section id=\"kb-goal\" aria-label=\"Wert und Ziel\">\n <div id=\"kb-modes\" role=\"group\" aria-label=\"Was möchtest du im Ablauf sehen?\"><button data-mode=\"nutrition\">Nährwerte</button><button data-mode=\"price\">Kosten</button><button data-mode=\"co2\">Klima</button></div>\n <div class=\"goalRow\"><select id=\"kb-metric\" aria-label=\"Wert im Ablaufdiagramm\"></select><button id=\"kb-edit\" aria-haspopup=\"dialog\">Ziel ändern ✎</button></div>\n <div id=\"kb-result\" aria-live=\"polite\" aria-atomic=\"true\"></div>\n <p id=\"kb-reason\" class=\"hint\" hidden></p>\n <button id=\"kb-try\" aria-haspopup=\"dialog\"></button>\n</section>\n<div class=\"canvas\">\n <section aria-label=\"Ablaufdiagramm\">\n <div class=\"graphHead\"><strong id=\"kb-scope\"></strong><button id=\"kb-showIngredients\">Zutatenliste ↓</button></div>\n <div id=\"kb-graph\"><svg id=\"kb-edges\" aria-hidden=\"true\"></svg></div>\n <p class=\"legend\">Tippe auf einen Schritt, um Anleitung und Zutaten zu sehen. Σ enthält die vorherigen Schritte entlang der Pfeile. Die Zutatenmengen gelten für alle Portionen, die Werte jeweils für eine.</p>\n </section>\n <section class=\"kbShopping\" aria-labelledby=\"kb-ingredientsTitle\">\n  <div class=\"graphHead\"><h2 id=\"kb-ingredientsTitle\" tabindex=\"-1\"></h2><button id=\"kb-all\" aria-haspopup=\"dialog\">Zutaten anpassen</button></div>\n  <p class=\"hint\">Hake ab, was du für dieses Rezept schon hast. Ändert sich eine Menge, wird der Haken dafür entfernt.</p>\n  <ul id=\"kb-ingredients\"></ul>\n </section>\n</div>\n<aside>\n <h2>Pro Portion <small>geschätzt</small></h2>\n <div id=\"kb-allFacts\"></div>\n <p class=\"hint\">„Teil“ bedeutet, dass Angaben fehlen. Ein Stern kennzeichnet Näherungen. Wähle einen Wert für die Aufschlüsselung.</p>\n <button type=\"button\" id=\"kb-addDay\">1 Portion zum Tagesplan hinzufügen →</button>\n <details id=\"kb-parts\"><summary id=\"kb-breakTitle\"></summary><div id=\"kb-breakdown\"></div></details>\n <div class=\"actions\"><button id=\"kb-restart\">Zurücksetzen</button><button id=\"kb-print\">Drucken</button></div>\n</aside>\n</div>\n<div class=\"below\">\n <h2>Worauf kommt es hier an?</h2><p id=\"kb-note\"></p><p id=\"kb-allergens\" class=\"footnote\"></p>\n <div class=\"kbLinks\" id=\"kb-links\"></div>\n <details id=\"kb-proof\"><summary>Quellen und Berechnung</summary>\n <p id=\"kb-template\" hidden></p>\n <p>Wir rechnen je Zutat mit dem Wert für 100 g oder 100 ml, multipliziert mit der verwendeten Menge und geteilt durch 100 und die Portionszahl. Erst die Anzeige wird gerundet. Salz aus Natrium gemäß <a href=\"https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:02011R1169-20250401\">LMIV, Anhang I</a>. „Zucker“ umfasst auch natürlich enthaltenen Zucker.</p>\n <p>Bei jedem Pfeil fließen die bisherigen Werte einmal in die Summe ein. Die Rechnung umfasst das gesamte eingesetzte Öl und die Sauce. Garverluste, Nachwürzen, Reste und ungewogene Zutaten bleiben offen. Wasser zählt vereinfacht ohne Nährwerte und Kosten. Alle Zeiten sind Schätzungen. Ein Timer hilft beim Erinnern. Prüfe Garzustand und bei Bedarf die Kerntemperatur. <a href=\"#einstieg/kapitel/quellen/kueche\">Küchenhygiene</a></p>\n <p>Die Kosten betreffen die verbrauchten Mengen. Eigene Grundpreise aus Foodie haben Vorrang. Zusätzlich eingegebene Preise in diesem Rezept gelten nur hier. Ganze Packungen, Energie und Vorräte ändern den Kassenbetrag. <a href=\"#preise\">Grundpreise prüfen</a> · <a href=\"#budget\">Einkauf planen</a></p>\n <p>Klima zeigt die Treibhausgase der Zutaten bis zum Einkauf nach dem <a href=\"https://www.ifeu.de/publikation/oekologische-fussabdruecke-von-lebensmitteln-und-gerichten-in-deutschland/\">ifeu-Modell für Deutschland</a>. Küchenenergie und Einkaufsfahrt sind ausgenommen. Bei fehlenden Werten steht eine Teilsumme, ohne Hochrechnung. Ein Stern kennzeichnet Näherungen. <a href=\"#umwelt\">Weitere Umweltwirkungen</a></p>\n <p>Eigene Ziele sind Vergleichswerte. Die Startwerte sind frei gewählte Beispiele. Beim Tagesziel zeigt die Grafik den Anteil einer Portion am Tagesziel. Die übrigen Mahlzeiten zählen nur bei der Tagesbilanz mit. Deine Änderungen bleiben bis zum Neuladen im Tab.</p>\n <p>Foodie-Rezeptvarianten, noch nicht in der Küche überprüft. Nährwerte aus dem Bundeslebensmittelschlüssel 4.0, Max Rubner-Institut 2025, <a href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a>, ergänzt durch Produktangaben. Namen gekürzt und Portionswerte berechnet. <a href=\"#atlas\">Datenbank und Belege</a></p>\n <p>Stand der Rezept- und Produktdaten vom 19.12.2026. Preise und Rezepturen können sich ändern. Prüfe bei Bedarf das aktuelle Etikett.</p><div id=\"kb-sources\"></div>\n </details>\n</div>\n</div>\n<dialog id=\"kb-sheet\" aria-labelledby=\"kb-modalTitle\">\n <div class=\"sheetbar\"><span id=\"kb-label\"></span><button id=\"kb-close\" aria-label=\"Schließen\">×</button></div>\n <form id=\"kb-form\"><div id=\"kb-contents\"></div>\n <div class=\"sheetfoot\"><div id=\"kb-delta\" hidden role=\"status\"></div><button type=\"button\" id=\"kb-cancel\">Abbrechen</button><button type=\"submit\" class=\"primary\" id=\"kb-save\">Übernehmen</button></div></form>\n</dialog>\n<dialog id=\"kb-stove\" aria-labelledby=\"kb-stoveName\">\n <div class=\"kbStoveHead\">\n  <div class=\"sheetbar\"><strong id=\"kb-stoveName\"></strong><button id=\"kb-exit\" aria-label=\"Kochmodus schließen\">×</button></div>\n  <div id=\"kb-running\" hidden></div>\n  <div id=\"kb-alert\" role=\"status\"></div>\n </div>\n <div id=\"kb-step\">\n  <div class=\"kbPlan\">\n   <div class=\"kbProgress\"><strong id=\"kb-progress\" role=\"status\"></strong><small id=\"kb-elapsed\"></small></div>\n   <div class=\"kbDots\" role=\"group\" aria-label=\"Zeitplan, Schritt auswählen\" id=\"kb-timeline\"></div>\n   <p class=\"hint\" id=\"kb-parallel\"></p>\n  </div>\n  <div id=\"kb-detail\"></div>\n </div>\n <div class=\"sheetfoot\">\n  <button id=\"kb-begin\" class=\"primary\">Beginnen</button>\n  <button id=\"kb-done\" class=\"primary\" hidden></button>\n  <button id=\"kb-next\"><small></small><span></span></button>\n </div>\n</dialog>\n</div>\n\n</section>\n<section id=\"etikett\" hidden>\n<h1>Nährwerte und Zutaten verstehen</h1>\n<div id=\"etikettenTool\">\n <p class=\"et-lead\">Wie viel Salz landet auf meinem Teller? Die Angabe für 100&nbsp;ml hilft im Laden. Zu Hause brauche ich vielleicht nur einen Löffel Sauce. Deshalb kannst du hier die Werte von der Packung auf deine Portion umrechnen.</p>\n <div class=\"et-jumps\">\n  <a href=\"#etikett/etikettVergleich\">Vergleichen</a>\n  <a href=\"#etikett/etikettTag\">Tageswerte</a>\n  <a href=\"#etikett/etikettRecht\">Regeln &amp; Quellen</a>\n </div>\n <div class=\"et-split\">\n  <div class=\"et-guide\">\n   <h2>So lese ich die Packung</h2>\n   <ol>\n    <li><strong>Zutaten der Reihe nach lesen</strong>\n    <p>Die größte Menge steht in der Regel zuerst. Es zählt das Gewicht bei der Herstellung. Wie viel genau enthalten ist, steht nur bei bestimmten Zutaten dabei.</p></li>\n    <li><strong>Gleiche Mengen vergleichen</strong>\n    <p>Lies bei ähnlichen Produkten die Werte je 100&nbsp;g oder je 100&nbsp;ml. Achte auf „trocken“ oder „zubereitet“. Wasser verändert die Werte je 100&nbsp;g.</p></li>\n    <li><strong>Auf die eigene Portion umrechnen</strong>\n    <p>Gebt ihr 30&nbsp;ml Sauce in die Pfanne und teilt das Gericht zu zweit, rechne mit 15&nbsp;ml pro Person.</p></li>\n   </ol>\n   <details class=\"et-mix\"><summary>Gleiche Zutatenliste, anderes Müsli?</summary>\n    <p>In beiden Müslis stehen Haferflocken, Sonnenblumenkerne und Rosinen in derselben Reihenfolge. Die Haferflocken könnten dabei 70 oder nur 40&nbsp;% ausmachen.</p>\n    <figure>\n     <div class=\"et-mixbar\"><span style=\"flex:70\">70</span><span style=\"flex:20\">20</span><span style=\"flex:10\">10</span></div>\n     <div class=\"et-mixbar\"><span style=\"flex:40\">40</span><span style=\"flex:35\">35</span><span style=\"flex:25\">25</span></div>\n     <figcaption>Je 100&nbsp;g von links nach rechts Haferflocken, Kerne und Rosinen in Gramm. Zwei erfundene Mischungen.</figcaption>\n    </figure>\n    <p>Bei einer hervorgehobenen Zutat wie Erdbeeren im Erdbeerjoghurt ist ihr Anteil in der Regel Pflicht. Zutaten unter 2&nbsp;% des Endprodukts dürfen am Ende untereinander anders sortiert sein. <a href=\"#etikett/etikettZutaten\">Regeln und Ausnahmen</a></p>\n   </details>\n  </div>\n  <div id=\"etikettVergleich\" class=\"et-panel\">\n   <h2>Produkte vergleichen</h2>\n   <div class=\"et-tabs\" role=\"group\" aria-label=\"Beispiel oder eigene Angaben\">\n    <button type=\"button\" data-et=\"0\">Sojasauce</button>\n    <button type=\"button\" data-et=\"1\">Sojadrink</button>\n    <button type=\"button\" data-et=\"2\">Skyr natur</button>\n    <button type=\"button\" data-et=\"3\">Eigene Werte</button>\n   </div>\n   <p id=\"etHint\"></p>\n   <div class=\"et-controls\">\n    <label>Nährwert<select id=\"etKey\"></select></label>\n    <label><span id=\"etUnit\">Portion in ml</span><input id=\"etAmount\" type=\"text\" inputmode=\"decimal\" maxlength=\"10\" autocomplete=\"off\"></label>\n   </div>\n   <div id=\"etCustom\" hidden>\n    <div class=\"et-basis\"><label>Auf der Packung<select id=\"etCustomUnit\"><option value=\"g\">Je 100 g</option><option value=\"ml\">Je 100 ml</option></select></label>\n    <button type=\"button\" id=\"etClear\">Eingaben löschen</button></div>\n    <p id=\"etPrompt\"></p>\n    <div id=\"etEntries\"></div>\n    <p class=\"et-quiet\">„=“ wechselt zu „&lt;“ für Angaben wie „unter 0,5&nbsp;g“. Leere Felder bleiben offen. Die Eingaben bleiben bis zum Neuladen in diesem Tab.</p>\n   </div>\n   <button id=\"etBasis\" type=\"button\" aria-pressed=\"false\"></button>\n   <div id=\"etResult\" role=\"status\" aria-atomic=\"true\"></div>\n   <div id=\"etFollow\"></div>\n   <details id=\"etFull\"><summary>Nährwerttabelle und Rechenweg</summary><div id=\"etTable\"></div></details>\n   <details id=\"etProof\"><summary>Zutaten und Herstellerangaben</summary><div id=\"etLabels\"></div></details>\n   <div id=\"etTransfer\">\n    <label><span id=\"etDish\"></span><select id=\"etVariant\"></select></label>\n    <a id=\"etCook\" class=\"et-action\"></a>\n   </div>\n  </div>\n </div>\n <div class=\"et-block\">\n  <h2>Was die Tabelle offenlässt</h2>\n  <div class=\"et-cols\">\n   <div><h3>„Davon“ ist schon enthalten</h3><p>12&nbsp;g Kohlenhydrate, davon 5&nbsp;g Zucker, ergeben zusammen 12&nbsp;g. Der Zucker kann zum Beispiel aus Milch, Früchten oder zugesetztem Zucker stammen. Die Aufteilung steht meist nicht dabei.</p><a href=\"#etikett/etikettTabelle\">Alle Tabellenzeilen erklärt</a></div>\n   <div><h3>Eine leere Zeile bedeutet nicht null</h3><p>Ballaststoffe, Vitamine und Mineralstoffe können fehlen, obwohl sie im Produkt stecken. Auch die Qualität von Fett und Eiweiß lässt sich nur teilweise ablesen.</p><a href=\"#mix\">Eiweißqualität verstehen</a> · <a href=\"#atlas\">Lebensmitteldaten</a></div>\n   <div><h3>Bei Allergien zählt die Packung</h3><p>Vorgeschriebene Allergene unter den Zutaten sind hervorgehoben. Ein fehlender Spurenhinweis schließt unbeabsichtigte Einträge nicht aus. Bei Unsicherheit hilft eine Nachfrage beim Hersteller.</p><a href=\"#etikett/etikettAllergene\">Allergene und Spuren</a></div>\n  </div>\n </div>\n <div id=\"etikettTag\" class=\"et-block\">\n  <h2>Was ist über den Tag sinnvoll?</h2>\n  <p>Diese Orientierung gilt für gesunde Erwachsene. Individueller Bedarf, Schwangerschaft, Stillzeit, intensiver Sport oder Erkrankungen können andere Werte erfordern. Schau auf <a href=\"https://www.dge.de/gesunde-ernaehrung/faq/referenzwerte/\">mehrere Tage</a>. Die Umrechnung mit 2.000&nbsp;kcal ist ein Beispiel.</p>\n  <div class=\"et-cols\">\n   <div><h3>Eiweiß</h3><p>Mit 19 bis 64 Jahren empfiehlt die DGE 0,8&nbsp;g je kg Normalgewicht. Bei 70&nbsp;kg sind das 56&nbsp;g am Tag. Ab 65 gilt ein Schätzwert von 1&nbsp;g/kg. Linsen, Tofu oder Skyr können eine Mahlzeit ergänzen.</p><a href=\"#bedarf\">Eiweißbedarf berechnen</a> · <a href=\"https://www.dge.de/wissenschaft/referenzwerte/protein/\">DGE</a></div>\n   <div><h3>Kohlenhydrate und Ballaststoffe</h3><p>Für eine vollwertige Mischkost nennt die DGE über die Hälfte der Energie aus Kohlenhydraten, hier mehr als 250&nbsp;g. Für mindestens 30&nbsp;g Ballaststoffe täglich helfen Vollkorn, Hülsenfrüchte, Gemüse und Obst.</p><a href=\"#einstieg/kapitel/ernaehrung/makro\">Makronährstoffe</a> · <a href=\"https://www.dge.de/wissenschaft/referenzwerte/kohlenhydrate/\">DGE</a> · <a href=\"https://www.dge.de/wissenschaft/referenzwerte/ballaststoffe/\">Ballaststoffe</a></div>\n   <div><h3>Fett</h3><p>Rund 30&nbsp;% der Energie, hier etwa 67&nbsp;g. Gesättigte Fettsäuren sollten höchstens 10&nbsp;% der Gesamtenergie ausmachen, hier rund 22&nbsp;g. Rapsöl anstelle von Butter liefert mehr ungesättigte Fettsäuren.</p><a href=\"#ernaehrung\">Nährstoffe vergleichen</a> · <a href=\"https://www.dge.de/wissenschaft/referenzwerte-tool/filter/684/635\">DGE</a> · <a href=\"https://www.who.int/news-room/fact-sheets/detail/healthy-diet\">WHO</a></div>\n   <div><h3>Salz und Natrium</h3><p>Die DGE nennt bis zu 6&nbsp;g Salz, die WHO weniger als 5&nbsp;g. Ein Gramm Salz entspricht 400&nbsp;mg Natrium. War das Mittagessen salzig, kannst du abends mit Zitrone oder Kräutern würzen und Brühe sparsamer dosieren.</p><a href=\"#visualisierungen/salz\">Salz im Rezept</a> · <a href=\"https://www.dge.de/gesunde-ernaehrung/faq/speisesalz/\">DGE</a> · <a href=\"https://www.who.int/news-room/fact-sheets/detail/healthy-diet\">WHO</a></div>\n   <div><h3>Freie Zucker</h3><p>Weniger als 10&nbsp;% der Energie, hier unter 50&nbsp;g. Dazu zählen zugesetzte Zucker sowie Zucker aus Honig, Sirup und Säften. Die Zeile „davon Zucker“ reicht dafür nicht aus. Eine Möglichkeit ist Wasser oder ungesüßter Tee statt Limonade.</p><a href=\"#abnehmen/getraenk\">Getränke vergleichen</a> · <a href=\"https://www.who.int/news-room/fact-sheets/detail/healthy-diet\">WHO</a></div>\n   <div><h3>Vitamine und Mineralstoffe</h3><p>Bei Pflanzendrinks auf Calcium, Jod, B₂ und B₁₂ achten. 120&nbsp;mg Calcium je 100&nbsp;ml ergeben 240&nbsp;mg im 200-ml-Glas. Das sind 30&nbsp;% des EU-Etikettenwerts und 24&nbsp;% der DGE-Empfehlung für Erwachsene.</p><a href=\"#einstieg/kapitel/ernaehrung/mikro\">Mikronährstoffe</a> · <a href=\"https://www.dge.de/wissenschaft/referenzwerte/calcium/\">DGE</a> · <a href=\"https://www.dge.de/gesunde-ernaehrung/faq/pflanzliche-milchalternativen/\">Pflanzendrinks</a></div>\n  </div>\n  <p class=\"et-info\"><strong>Die Prozentzahlen auf der Packung</strong> beruhen auf einheitlichen EU-Vergleichswerten. Die dort angesetzten 90&nbsp;g Gesamtzucker sind beispielsweise kein persönliches Tagesziel für freie Zucker. <a href=\"#etikett/etikettReferenz\">So werden die Prozente berechnet</a></p>\n </div>\n <div id=\"etikettRecht\" class=\"et-block\">\n  <h2>Regeln und Quellen</h2>\n  <p>Für vorverpackte Lebensmittel in Deutschland gelten vor allem die <a href=\"https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:02011R1169-20250401\">EU-Lebensmittelinformationsverordnung (LMIV)</a> und die <a href=\"https://www.gesetze-im-internet.de/lmidv/\">deutsche Durchführungsverordnung (LMIDV)</a>. Für manche Produkte gelten Sonderregeln, etwa für Nahrungsergänzungsmittel oder Säuglingsnahrung.</p>\n  <details id=\"etikettZutaten\"><summary>Zutatenliste, Reihenfolge und Prozentangaben</summary>\n<p><strong>Die Reihenfolge gilt grundsätzlich für das Gewicht beim Einsatz in der Herstellung.</strong> Das steht in <a href=\"https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:02011R1169-20250401\">Art. 18 und Anhang VII</a>. Stehen Haferflocken an erster Stelle, können daneben viele kleinere Zutaten zusammen mehr ausmachen. Selbst die größte einzelne Zutat muss also keine Mehrheit bilden. Die Reihenfolge verrät meist weder die exakten Anteile noch, welche Zutat wie viel zum Eiweiß oder Salz beiträgt. Mehrere süßende Zutaten wie Zucker und Glukosesirup können an unterschiedlichen Stellen vorkommen.</p>\n<ul>\n<li><strong>Kleine Anteile.</strong> Zutaten mit jeweils weniger als 2 % des Endprodukts dürfen hinter den übrigen Zutaten untereinander anders sortiert sein. Das ist keine allgemeine Erlaubnis, sie wegzulassen.</li>\n<li><strong>Wasser und Mischungen.</strong> Bei zugesetztem Wasser gelten eigene Regeln zum Gewichtsanteil im Endprodukt. Bei bestimmten Obst-, Gemüse-, Pilz- oder Gewürzmischungen können die Mengenverhältnisse variieren. Gehärtete pflanzliche Fette und Öle sind als ganz oder teilweise gehärtet kenntlich zu machen. Bei zusammengefassten pflanzlichen Ölen stehen die Pflanzenarten dabei.</li>\n<li><strong>Zutaten einer Zutat.</strong> Die Schokolade im Müsli kann als Ganzes einsortiert sein. Die Klammer dahinter erklärt, woraus die Schokolade besteht. Für solche Aufschlüsselungen gelten begrenzte Ausnahmen. Entscheidend für einen Vergleich ist deshalb, zu welcher Ebene eine Prozentangabe gehört.</li>\n<li><strong>Zusatzstoffe.</strong> Wo vorgeschrieben, stehen Funktion und Name oder E-Nummer zusammen, etwa bei einem Konservierungsstoff. Eine E-Nummer nennt keine Dosis. Manche bereits über eine Zutat eingebrachten Zusatzstoffe ohne Funktion im Endprodukt sowie Verarbeitungshilfsstoffe dürfen unter bestimmten Voraussetzungen fehlen. Allergene sind gesondert geregelt. <a href=\"https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:02011R1169-20250401\">Art. 19–21 und Anhang VII Teile A, C und E</a> · <a href=\"https://europa.eu/youreurope/business/product-rules-compliance/food/labelling-rules/index_de.htm\">EU-Lesehilfe</a></li>\n</ul>\n<h3>Wann ist eine Prozentangabe Pflicht?</h3>\n<p>Die mengenmäßige Zutatenkennzeichnung heißt häufig <strong>QUID</strong>. Sie greift grundsätzlich bei namensgebenden oder typischerweise damit verbundenen Zutaten, besonderer Hervorhebung durch Text oder Bild sowie Zutaten, die zur Unterscheidung des Produkts wesentlich sind. Typisches Beispiel ist der Erdbeeranteil im Erdbeerjoghurt. Der Anteil steht beim Namen oder in der Zutatenliste. Für geringe Mengen zur Geschmacksgebung und bestimmte Zutaten mit angegebenem Abtropfgewicht bestehen Ausnahmen. Ein als solcher erkennbarer Serviervorschlag allein löst diese Pflicht in der Regel nicht aus, sofern weder Produkt noch Zutaten anderweitig hervorgehoben werden. <a href=\"https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:02011R1169-20250401\">Art. 22 und Anhang VIII</a> · <a href=\"https://eur-lex.europa.eu/legal-content/DE/TXT/PDF/?uri=CELEX%3A52017XC1121%2801%29\">Auslegung und Beispiele der EU-Kommission, Abschnitte 2–4</a></p>\n<p>Gewichtsverlust beim Backen oder Trocknen kann den Nenner verändern. Werden etwa 120 g einer Zutat für 100 g fertiges Produkt eingesetzt, kann diese Menge als Gramm je 100 g Endprodukt angegeben sein. Eine solche Angabe beschreibt den Aufwand bei der Herstellung. <a href=\"https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:02011R1169-20250401\">Anhang VIII Nr. 4</a></p>\n</details>\n<details id=\"etikettAllergene\"><summary>Allergene und Spuren</summary>\n<p>Die 14 Gruppen umfassen glutenhaltiges Getreide, Krebstiere, Eier, Fisch, Erdnüsse, Soja, Milch, bestimmte Schalenfrüchte, Sellerie, Senf, Sesam, Schwefeldioxid und Sulfite, Lupinen sowie Weichtiere. Bei Schwefeldioxid und Sulfiten liegt die Kennzeichnungsschwelle bei <strong>mehr als 10 mg pro kg oder Liter</strong> als gesamtes SO₂ im verzehrfertigen Produkt. Für einzelne abgeleitete Zutaten gelten Ausnahmen. <a href=\"https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:02011R1169-20250401\">Art. 9 Abs. 1 Buchst. c, Art. 21 und Anhang II</a></p>\n<p>Kennzeichnungspflichtige Bestandteile werden im Verzeichnis hervorgehoben. Fehlt es zulässigerweise, steht in der Regel „Enthält …“ auf dem Produkt. Eine eindeutige Bezeichnung kann die zusätzliche Angabe erübrigen. Die Liste erfasst nicht alle möglichen persönlichen Allergieauslöser. Ein freiwilliger Spurenhinweis betrifft ungewollte Einträge. Sein Fehlen garantiert keine Spurenfreiheit und sein Vorliegen gibt keine genaue Menge an. Bei einer relevanten Allergie können weder eine Foodie-Schätzung noch eine generische Datenbank die Abklärung des konkreten Produkts ersetzen. <a href=\"https://www.bfr.bund.de/fragen-und-antworten/thema/allergien-die-wichtigsten-fragen-und-antworten-auf-einen-blick/\">BfR zu unbeabsichtigten Einträgen und Hinweisen</a></p>\n</details>\n<details id=\"etikettTabelle\"><summary>Nährwerttabelle und Salz aus Natrium</summary>\n<p>Im Regelfall stehen sieben Angaben in einer festen Reihenfolge zusammen. Bei ausreichend Platz stehen die Zahlen untereinander. Bei sehr kleinen Gehalten ist unter bestimmten Bedingungen ein zusammenfassender Hinweis zulässig. <a href=\"https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:02011R1169-20250401\">Art. 30, 32, 34 und Anhang XV</a> · <a href=\"https://europa.eu/youreurope/business/product-rules-compliance/food/nutrition-declaration/index_de.htm\">EU-Übersicht</a></p>\n<table>\n<thead>\n<tr>\n<th scope=\"col\">Zeile</th>\n<th scope=\"col\">Was du daraus ablesen kannst</th>\n<th scope=\"col\">Was offenbleibt</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td>Brennwert</td>\n<td>Energie in kJ und kcal</td>\n<td>Wie viel du individuell brauchst</td>\n</tr>\n<tr>\n<td>Fett</td>\n<td>Gesamtmenge</td>\n<td>Genaue Fettsäureverteilung</td>\n</tr>\n<tr>\n<td>davon gesättigte Fettsäuren</td>\n<td>Ein Teil des gesamten Fetts</td>\n<td>Exakter Gehalt an Omega-3- und Transfettsäuren</td>\n</tr>\n<tr>\n<td>Kohlenhydrate</td>\n<td>In der EU verwertbare Kohlenhydrate einschließlich mehrwertiger Alkohole</td>\n<td>Anteil aus Vollkorn, Stärke oder Zuckerarten im Einzelnen</td>\n</tr>\n<tr>\n<td>davon Zucker</td>\n<td>Enthaltene Einfach- und Zweifachzucker, auch aus Milch und Obst</td>\n<td>Trennung nach zugesetztem, freiem und sonstigem Zucker</td>\n</tr>\n<tr>\n<td>Eiweiß</td>\n<td>Proteinmenge</td>\n<td>Aminosäuremuster und Verdaulichkeit</td>\n</tr>\n<tr>\n<td>Salz</td>\n<td>Rechnerisches Salzäquivalent des gesamten Natriums</td>\n<td>Zugesetzte Kochsalzmenge und Jodgehalt</td>\n</tr>\n</tbody>\n</table>\n<p><strong>„Davon“ bedeutet Teilmenge.</strong> Bei 12 g Kohlenhydraten, davon 5 g Zucker, bleiben es insgesamt 12 g Kohlenhydrate. Mehrwertige Alkohole zählen in der EU zur Kohlenhydratzeile und nicht zur Zuckerzeile. Ballaststoffe sind separat definiert. Ziehe sie bei einer deutschen Tabelle nicht noch einmal von den Kohlenhydraten ab. <a href=\"https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:02011R1169-20250401\">Anhang I Nr. 2–12</a></p>\n<p><strong>Salz und Natrium.</strong> Ein Etikettenwert von 1 g Salz entspricht 400 mg Natrium. In Gegenrichtung ergibt Natrium in mg × 2,5 ÷ 1.000 den Salzwert in g. 320 mg Natrium ergeben damit 0,8 g Salz. Natürlich vorhandenes Natrium und Natrium aus Zusatzstoffen sind mitgezählt. Bei bereits ausgewiesenem Salz darfst du das Natrium nicht noch einmal addieren. <a href=\"https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:02011R1169-20250401\">Anhang I Nr. 11 und Art. 30 Abs. 1</a></p>\n<p><strong>Fettqualität.</strong> Die Liste nennt etwa Raps- oder Kokosöl. Die Tabellenzeile für gesättigte Fettsäuren hilft beim Vergleich. Aus „Fett minus gesättigt“ erhältst du keine exakte Omega-3-Menge. Für Transfette außer den natürlich in tierischem Fett vorkommenden gilt bei Lebensmitteln für Endverbraucher oder Einzelhandel eine EU-Höchstmenge von 2 g je 100 g <strong>Fett</strong>. Das ist eine Produktvorschrift. Der konkrete Gehalt steht üblicherweise nicht in der Tabelle. <a href=\"https://food.ec.europa.eu/food-safety/labelling-and-nutrition/trans-fat-food_en\">EU-Kommission zur Verordnung (EU) 2019/649</a></p>\n</details>\n<details id=\"etikettReferenz\"><summary>Prozentwerte, Vitamine und Mineralstoffe</summary>\n<p><strong>Zutatenprozent</strong> bezieht sich auf das Lebensmittel. <strong>Prozent der Referenzmenge</strong> vergleicht den Nährstoff einer angegebenen Menge mit einem einheitlichen Erwachsenenwert. Die EU nutzt dafür 8.400 kJ bzw. 2.000 kcal, 70 g Fett, 20 g gesättigte Fettsäuren, 260 g Kohlenhydrate, 90 g Gesamtzucker, 50 g Eiweiß und 6 g Salz. Daraus ergeben sich keine persönlichen Zielmengen. Insbesondere sind 90 g Gesamtzucker keine Empfehlung für zugesetzten oder freien Zucker. <a href=\"https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:02011R1169-20250401\">Art. 32–33 und Anhang XIII Teil B</a></p>\n<p><strong>Vitamine und Mineralstoffe</strong> haben eigene Bezugswerte (NRV). Stehen beispielsweise 120 mg Calcium je 100 ml auf einem Getränk, entsprechen sie 15 % des EU-Etikettenwerts von 800 mg. Ein Glas mit 250 ml liefert rechnerisch 300 mg bzw. 37,5 % dieses Bezugswerts. Welche Zufuhr in einer bestimmten Lebensphase sinnvoll ist, beantwortet die Tabelle allein nicht. <a href=\"https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:02011R1169-20250401\">Anhang XIII Teil A</a></p>\n<ul>\n<li>Die Tabelle darf freiwillig unter anderem um einfach und mehrfach ungesättigte Fettsäuren, mehrwertige Alkohole, Stärke und Ballaststoffe ergänzt werden.</li>\n<li>Für die freiwillige Angabe gelisteter Vitamine und Mineralstoffe zählt grundsätzlich eine signifikante Menge. Als Regel gelten 15 % des NRV je 100 g oder 100 ml, für Getränke 7,5 % je 100 ml oder 15 % in der einzigen Portion einer Einportionspackung. Angaben erfolgen grundsätzlich mit Menge und NRV-Prozent.</li>\n<li>Bei Anreicherung im Anwendungsbereich der Verordnung (EG) 1925/2006 ist die Angabe des Gesamtgehalts der betreffenden Vitamine und Mineralstoffe nach dem Zusatz Pflicht. Auch besondere Werbeangaben können eine Kennzeichnungspflicht auslösen. <a href=\"https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:02011R1169-20250401\">Art. 30, 32, 49 und 50</a> · <a href=\"https://europa.eu/youreurope/business/product-rules-compliance/food/nutrition-declaration/index_de.htm\">EU-Nährwertübersicht</a></li>\n</ul>\n</details>\n<details id=\"etikettAnalyse\"><summary>Analyse, Berechnung und Rundung</summary>\n<p>Ein Hersteller kann ein Lebensmittel analysieren, mit den mittleren Gehalten seiner Zutaten rechnen oder allgemein anerkannte Daten verwenden. Die angegebenen Werte sollen das Produkt im Durchschnitt repräsentieren. Sie sind keine Einzelmessung deiner Packung. Rohstoffe, Herstellung und Lagerung können zu Unterschieden führen. <a href=\"https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:02011R1169-20250401\">Art. 31 und Anhang I Nr. 13</a> · <a href=\"https://europa.eu/youreurope/business/product-rules-compliance/food/nutrition-declaration/index_de.htm\">EU-Übersicht der Berechnungswege</a></p>\n<ul>\n<li><strong>Eiweiß</strong> ist rechtlich über Gesamtstickstoff nach Kjeldahl × 6,25 definiert. Das erklärt den Zahlenwert, sagt aber nichts über die Verfügbarkeit einzelner Aminosäuren.</li>\n<li><strong>Energie</strong> wird mit festgelegten Faktoren berechnet. Übliche Kohlenhydrate ohne Polyole und Eiweiß liefern rechnerisch je 4 kcal/g, Fett 9, Ballaststoffe 2, Alkohol 7, organische Säuren 3 und die meisten Polyole 2,4 kcal/g. Erythrit hat den Faktor 0. Die drei Hauptzeilen allein müssen deshalb die angegebene Energie nicht exakt ergeben. Hinzu kommen Rundungen. <a href=\"https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:02011R1169-20250401\">Anhang I Nr. 10 und Anhang XIV</a></li>\n<li><strong>Verkauft oder zubereitet?</strong> Meist gilt der Verkaufszustand. Eine Angabe zum fertigen Lebensmittel ist bei entsprechend genauer Zubereitungsanweisung möglich. Wenn die Tabelle Milch bereits einrechnet, würde sie beim erneuten Addieren doppelt zählen. Für einen eigenen Drink, eine andere Milch oder weniger Wasser braucht man die jeweilige Ausgangsbasis. Eine Portion soll mengenmäßig erkennbar sein. Bei zusätzlichen Portionsangaben hilft auch die Zahl der enthaltenen Portionen. <a href=\"https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:02011R1169-20250401\">Art. 31 Abs. 3 und Art. 33</a></li>\n</ul>\n<p><strong>Beispiel mit einem Trockenmix.</strong> Ein trockener Mix von 100 g enthält 12 g Eiweiß. Mit 200 g Wasser, ohne Verluste und ohne weitere Zutaten, ergeben sich 300 g mit 4 g Eiweiß je 100 g. Wer die ganze Schüssel nimmt, bekommt weiterhin 12 g. Bei echtem Kochen kommt es auf das fertige Gewicht und darauf an, ob Kochwasser oder Zutaten zurückbleiben. Ein verlässlicher Rechner kennzeichnet daher Portionsschätzungen und lässt den Wert je 100 g fertiges Gericht ohne bekanntes Endgewicht offen.</p>\n<h3>Wie genau ist genau genug?</h3>\n<p>Der <a href=\"https://food.ec.europa.eu/system/files/2016-10/labelling_nutrition-vitamins_minerals-guidance_tolerances_1212_en.pdf\">EU-Leitfaden zu Rundung und Toleranzen, Tabellen 1 und 4</a> ist eine nicht bindende Vollzugshilfe. Die Beurteilung hängt unter anderem von Nährstoff, Größenordnung, Messunsicherheit und Werbeaussage ab. Eine pauschale Abweichung von 20 % für alle Angaben wäre falsch. Bei Zucker kann die Empfehlung zur Rundung unter den genannten Bedingungen bis einschließlich 0,5 g je 100 g oder ml die Angabe 0 g zulassen. Fehlende Angabe, gerundete Null und analytisch nicht nachweisbarer Gehalt sind folglich verschiedene Fälle. Kleine rechnerische Abstände sind kein sicherer Produktvorteil.</p>\n</details>\n<details id=\"etikettWerbung\"><summary>„High Protein“, „zuckerfrei“ und Nutri-Score</summary>\n<p>In Deutschland ist der Nutri-Score <a href=\"https://www.gesetze-im-internet.de/lmidv/__4a.html\">freiwillig nach § 4a LMIDV</a>. Die Buchstaben A bis E fassen mehrere Merkmale je 100 g oder 100 ml zusammen. Vergleiche damit zum Beispiel zwei Müslis oder mehrere Joghurts. Wie viel Salz in <strong>deiner</strong> Portion steckt oder ob der Drink mit Jod angereichert ist, prüfst du weiterhin direkt in Tabelle und Zutatenliste. Verpackungsabfall, Tierhaltung und Arbeitsbedingungen sind keine Nährwerte. <a href=\"https://www.mri.bund.de/de/themen/naehrwertkennzeichnung/\">Max Rubner-Institut · Berechnung und Vergleich</a></p>\n<h3>Was bedeutet die Werbung auf der Vorderseite?</h3>\n<p>Die <a href=\"https://food.ec.europa.eu/food-safety/labelling-and-nutrition/nutrition-and-health-claims/nutrition-claims_en\">EU-Kommission listet die Bedingungen für nährwertbezogene Angaben</a> nach dem Anhang der Verordnung (EG) 1924/2006 auf. Für typische Produkte gelten folgende Beispiele.</p>\n<table>\n<thead>\n<tr>\n<th scope=\"col\">Aussage</th>\n<th scope=\"col\">Voraussetzung in Kurzform</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td>Zuckerarm</td>\n<td>Höchstens 5 g je 100 g fester Lebensmittel bzw. 2,5 g je 100 ml Flüssigkeit</td>\n</tr>\n<tr>\n<td>Zuckerfrei</td>\n<td>Höchstens 0,5 g je 100 g oder 100 ml</td>\n</tr>\n<tr>\n<td>Ohne Zuckerzusatz</td>\n<td>Keine zugesetzten Einfach- oder Zweifachzucker und keine wegen ihrer süßenden Wirkung eingesetzten Lebensmittel. Natürlich vorhandener Zucker kann enthalten sein.</td>\n</tr>\n<tr>\n<td>Salzarm</td>\n<td>Höchstens 0,12 g Natrium bzw. 0,30 g Salz je 100 g oder 100 ml. Für Wasser gelten besondere Regeln.</td>\n</tr>\n<tr>\n<td>Salzreduziert</td>\n<td>Mindestens 25 % weniger Salz gegenüber einem vergleichbaren Produkt. Der Rest kann erheblich sein.</td>\n</tr>\n<tr>\n<td>Ballaststoffquelle</td>\n<td>Mindestens 3 g je 100 g oder 1,5 g je 100 kcal</td>\n</tr>\n<tr>\n<td>Ballaststoffreich</td>\n<td>Mindestens 6 g je 100 g oder 3 g je 100 kcal</td>\n</tr>\n<tr>\n<td>Proteinquelle bzw. hoher Proteingehalt</td>\n<td>Mindestens 12 % bzw. 20 % der Energie aus Protein</td>\n</tr>\n</tbody>\n</table>\n<p>Ein Becher mit 5 g Eiweiß und 100 kcal je 100 g erreicht rechnerisch 20 % Energie aus Eiweiß. Ein Produkt mit 10 g Eiweiß und 300 kcal je 100 g kommt auf rund 13 %. Bei gleicher Menge liefert das zweite doppelt so viel Eiweiß. Wer eine bestimmte Menge sucht, schaut also zusätzlich auf die Gramm pro Portion. Die Rechnung ist eine Lesehilfe, keine rechtliche Freigabe für eine Werbeaussage.</p>\n<p>Gesundheitsbezogene Angaben sind gesondert geregelt. Im <a href=\"https://food.ec.europa.eu/food-safety/labelling-and-nutrition/nutrition-and-health-claims/eu-register-health-claims_en\">EU-Register</a> lassen sich zugelassene Angaben, Bedingungen und abgelehnte Anträge nachschlagen. Ein Werbesatz über einen einzelnen Nährstoff bewertet nicht die gesamte Mahlzeit. Auch der <a href=\"https://www.gesetze-im-internet.de/lmidv/__4a.html\">freiwillige Nutri-Score nach § 4a LMIDV</a> gibt keine Auskunft über individuelle Portionsgrößen oder Allergierisiken.</p>\n</details>\n<details id=\"etikettPflicht\"><summary>Pflichtangaben in Deutschland und Ausnahmen</summary>\n<ul>\n<li><p><strong>Pflichtangaben auf der Packung.</strong> Zum Regelfall gehören Bezeichnung, Zutaten, Allergene, gegebenenfalls Mengen bestimmter Zutaten, Nettofüllmenge, Datum, verantwortliches Unternehmen mit Anschrift und Nährwertdeklaration. Hinzu kommen je nach Fall Lagerung, Zubereitung, Ursprung, Alkoholgehalt und Warnhinweise etwa zu Süßungsmitteln oder Koffein. Die Anschrift ist kein Herkunftsnachweis der Zutaten. Grundsätzlich gilt Deutsch. Die vorgeschriebene Mindesthöhe eines kleinen x beträgt gewöhnlich 1,2 mm, bei größter Oberfläche unter 80 cm² reichen 0,9 mm. <a href=\"https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:02011R1169-20250401\">Art. 9–10, 13, 26 und Anhang III</a> · <a href=\"https://www.gesetze-im-internet.de/lmidv/__2.html\">§ 2 LMIDV</a> · <a href=\"https://europa.eu/youreurope/business/product-rules-compliance/food/labelling-rules/index_de.htm\">EU-Übersicht</a></p></li>\n<li><p><strong>Datum.</strong> Das Mindesthaltbarkeitsdatum betrifft die Qualität bei richtiger Lagerung. Sein Ablauf allein bedeutet keinen automatischen Verderb. Ein abgelaufenes Verbrauchsdatum ist dagegen sicherheitsrelevant. Danach das Produkt nicht mehr verzehren, auch wenn Geruch und Aussehen unauffällig sind. <a href=\"https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:02011R1169-20250401\">Art. 24</a> · <a href=\"https://www.efsa.europa.eu/de/news/use-or-best-new-tool-support-food-operators\">EFSA zu den beiden Datumsangaben</a></p></li>\n<li><p><strong>Ausnahmen.</strong> Frisches, ungeschnittenes Obst oder Gemüse und eindeutig benannte Einzelzutaten können ohne Zutatenverzeichnis auskommen. Die Ausnahmen von der Nährwertpflicht sind gesondert geregelt. Beispiele sind unverarbeitete Erzeugnisse aus einer Zutat oder Zutatenklasse, Kräuter, Gewürze, Packungen mit größter Fläche unter 25 cm² und bestimmte direkt vermarktete Kleinmengen. Für Packungen unter 10 cm² größter Fläche gelten zusätzliche Ausnahmen. Das Zutatenverzeichnis muss dort auf anderem Weg oder auf Wunsch erhältlich sein. <a href=\"https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:02011R1169-20250401\">Art. 16, 19 und Anhang V</a></p></li>\n<li><p><strong>Bäckerei, Restaurant und Bedienungstheke.</strong> Bei loser Ware ist regelmäßig keine vollständige Nährwerttabelle vorgeschrieben. Zu Allergenen müssen Informationen vor dem Kauf und der Übergabe zugänglich sein. Mündliche Auskunft setzt unter anderem informiertes Personal, einen sichtbaren Hinweis und eine auf Nachfrage zugängliche schriftliche oder elektronische Dokumentation voraus. Für zum unmittelbaren Verkauf vorverpackte Selbstbedienungsware gelten weitergehende Regeln. <a href=\"https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:02011R1169-20250401\">Art. 44</a> · <a href=\"https://www.gesetze-im-internet.de/lmidv/__4.html\">§ 4 LMIDV</a></p></li>\n<li><p><strong>Onlinehandel.</strong> Beim normalen Onlinekauf vorverpackter Lebensmittel müssen die verpflichtenden Informationen grundsätzlich vor Vertragsschluss ohne Zusatzkosten verfügbar sein. Ausgenommen ist hier das Mindesthaltbarkeits- oder Verbrauchsdatum. Bei Lieferung sind sämtliche Pflichtangaben erforderlich. Auch bei loser Ware im Fernabsatz gehören die einschlägigen Allergeninformationen vor den Kauf. <a href=\"https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:02011R1169-20250401\">Art. 14</a></p></li>\n<li><p><strong>Honig als aktuelles Beispiel.</strong> Bei Mischungen aus mehreren Ländern verlangt die deutsche Honigverordnung seit 14. Juni 2026 grundsätzlich die Ursprungsländer im Hauptsichtfeld mit Gewichtsanteilen in absteigender Reihenfolge. Für zuvor nach altem Recht hergestellte und gekennzeichnete Bestände gilt eine Übergangsregel. Das ist eine Spezialregel für die Herkunft. Daraus folgt keine allgemeine Prozentpflicht für alle Zutaten. <a href=\"https://www.gesetze-im-internet.de/honigv_2004/BJNR009200004.html\">§ 3 Abs. 4–5 und § 6 HonigV</a></p></li>\n</ul>\n</details>\n<details id=\"etikettTofu\"><summary>Rechenbeispiel · Tofu oder Sauce wechseln?</summary>\n<p>Eine Pfanne für zwei enthält 200 g Tofu und 15 ml Sojasauce. Angenommen, die gesamte Sauce wird mitgegessen und beide Portionen sind gleich groß. Hier zählen nur diese beiden Zutaten. Weitere Zutaten und Beilagen kommen noch dazu.</p>\n<table>\n<thead>\n<tr>\n<th scope=\"col\">Salz pro Portion</th>\n<th scope=\"col\"><a href=\"https://www.kikkoman.de/produkte/detail/kikkoman-natuerlich-gebraute-sojasauce\">Kikkoman Original</a> mit 16,9 g je 100 ml</th>\n<th scope=\"col\"><a href=\"https://www.kikkoman.de/produkte/detail/kikkoman-natuerlich-gebraute-salzreduzierte-sojasauce\">Kikkoman salzreduziert</a> mit 9,2 g je 100 ml</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td><a href=\"https://www.taifun-tofu.de/de/produkte/raeuchertofu-klassik\">Taifun Räuchertofu Klassik</a> mit 1,70 g je 100 g</td>\n<td>2,97 g</td>\n<td>2,39 g</td>\n</tr>\n<tr>\n<td><a href=\"https://www.taifun-tofu.de/de/produkte/tofu-natur\">Taifun Tofu natur</a> mit 0,02 g je 100 g</td>\n<td>1,29 g</td>\n<td>0,71 g</td>\n</tr>\n</tbody>\n</table>\n<p>Hier verändert der Tofuwechsel den Salzgehalt stärker als der Saucenwechsel. Dabei entfallen pro Portion 4 g Eiweiß aus dem Tofu, da 100 g der beiden Produkte 19 bzw. 15 g liefern. Wenn du das Raucharoma magst, kannst du zunächst beide Sorten zu gleichen Teilen mischen. Die Unterschiede gelten für diese Rezepturen. Beim Einkauf auch auf Weizen in der Sojasauce und im Räuchertofu achten.</p>\n<p><strong>Zwei Prozentangaben, zwei Fragen.</strong> Bei der ersten Kombination liefert die Sauce je Portion rund 1,27 g Salz. Das sind 43 % des Salzes beider Zutaten, zugleich rund 21 % des DGE-Orientierungswertes von 6 g. Die gesamte Portion aus beiden Zutaten liegt bei rund 49 % dieses Wertes. Für die Rechnung erst am Schluss runden.</p>\n</details>\n<details id=\"etikettFragen\"><summary>Wo bekomme ich fehlende Informationen?</summary>\n<table>\n<thead>\n<tr>\n<th scope=\"col\">Offene Frage</th>\n<th scope=\"col\">Nächster sinnvoller Schritt</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td>Was ist genau in dieser Sorte enthalten?</td>\n<td>Packung und Chargenangabe aufbewahren. Beim verantwortlichen Unternehmen die Sorte und möglichst das Mindesthaltbarkeitsdatum nennen. Nicht jedes Rezeptdetail muss offengelegt werden.</td>\n</tr>\n<tr>\n<td>Wie viel eines nicht gelisteten Nährstoffs ist ungefähr enthalten?</td>\n<td>Der <a href=\"https://www.mri.bund.de/de/institute/ernaehrungsverhalten/forschungsbereiche/bundeslebensmittelschluessel-bls/\">Bundeslebensmittelschlüssel des Max Rubner-Instituts</a> liefert Durchschnittswerte. Passende Lebensmittelart und Zubereitung wählen. Bei angereicherten Produkten möglichst die konkrete Produktangabe nutzen.</td>\n</tr>\n<tr>\n<td>Ist die Auskunft bei meiner Allergie ausreichend?</td>\n<td>Bedarf individuell medizinisch klären. Bei Produktunsicherheit Rückfrage beim Anbieter. Auf eine fehlende Spurenwarnung allein ist kein Verlass. <a href=\"https://www.bfr.bund.de/fragen-und-antworten/thema/allergien-die-wichtigsten-fragen-und-antworten-auf-einen-blick/\">BfR</a></td>\n</tr>\n<tr>\n<td>Wer prüft möglicherweise irreführende Angaben?</td>\n<td>Für die Information ist in der Regel das Unternehmen verantwortlich, unter dessen Namen das Produkt verkauft wird, andernfalls gegebenenfalls der EU-Importeur. Die amtliche Lebensmittelüberwachung kontrolliert risikobasiert, auch anhand von Dokumenten und Proben. Bei konkretem Verdacht mit Fotos der gesamten Packung und Kaufdetails an die Lebensmittelüberwachung des Kreises oder der Stadt wenden. <a href=\"https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:02011R1169-20250401\">Art. 7–8 LMIV</a> · <a href=\"https://eur-lex.europa.eu/legal-content/DE/TXT/PDF/?uri=CELEX%3A02017R0625-20250105\">Art. 9 und 14 der Verordnung (EU) 2017/625</a> · <a href=\"https://landwirtschaft.hessen.de/verbraucherschutz/lebensmittelsicherheit/amtliche-lebensmittelueberwachung\">Behördenbeispiel Hessen</a></td>\n</tr>\n</tbody>\n</table>\n</details>\n\n  <p class=\"et-quiet\">Stand 19. Dezember 2026. Überprüfe beim Einkauf die konkrete Packung. Produkte, Empfehlungen und gesetzliche Vorgaben können sich ändern.</p>\n  <div class=\"et-jumps\"><a href=\"#etikett/etikettVergleich\">Zum Produktvergleich ↑</a><a href=\"#kochbuch\">Rezepte mit Kochmodus →</a></div>\n </div>\n</div>\n\n</section>\n<section id=\"gerichte\" hidden>\n<div class=\"eyebrow\">Fünf Hauptgerichte · 15 Varianten</div>\n<h1>Was möchtest du kochen?</h1>\n<p class=\"oneLine\"><b>Das Wichtigste in einem Satz</b>Für die Nährwerte und den Preis zählt die ganze Mahlzeit, von der Hauptzutat bis zur Beilage. Vergleiche drei Varianten pro Gericht. Die Einkaufsliste passt sich deiner Portionszahl an.</p>\n<div id=\"dishTabs\" role=\"navigation\" aria-label=\"Gericht auswählen\"></div>\n<small class=\"dishNote\">Die Bilder zeigen Servierbeispiele. Die Zutaten hängen von deiner Variante ab.</small>\n<p id=\"dishFlow\"><a href=\"#kochbuch\">Alle Rezepte mit Kochmodus →</a></p>\n<nav id=\"dishJumps\" aria-label=\"Im Rezept\">\n<button type=\"button\" data-jump=\"dishKitchen\">Zutaten</button>\n<button type=\"button\" data-jump=\"dishMethod\">Zubereitung</button>\n<button type=\"button\" data-jump=\"dishCompareHeading\">Vergleich</button>\n<button type=\"button\" data-jump=\"dishBackground\">Herkunft</button>\n</nav>\n<div class=\"panel padded\" id=\"dishKitchen\">\n<div class=\"dishTop\"><div><h2 id=\"dishTitle\"></h2><p id=\"dishTaste\"></p></div><b id=\"dishTime\"></b></div>\n<div class=\"dishSelectors\">\n<label>Variante<select id=\"dishPick\"></select></label>\n<label>Portionen<select id=\"dishPeople\"><option value=\"1\">1</option><option value=\"2\">2</option><option value=\"3\">3</option><option value=\"4\">4</option><option value=\"5\">5</option><option value=\"6\">6</option></select></label>\n<label>Pro Portion<select id=\"dishBasis\"><option value=\"portion\">Rezeptmenge</option><option value=\"600\">600 kcal zum Vergleich</option></select></label>\n</div>\n<p id=\"dishPriceLine\" role=\"status\"></p>\n<div class=\"dishActions\"><button type=\"button\" class=\"nameBtn\" id=\"dishCompare\">Drei Varianten vergleichen ↓</button><button type=\"button\" class=\"nameBtn\" id=\"allDishes\">Alle fünf Gerichte ↓</button></div>\n<div class=\"dishWork\">\n<div><h3>Einkaufsliste</h3><p class=\"fine\"><b>Schon zu Hause?</b> Hake ab, wovon du genug hast. Die Häkchen gelten für alle Rezeptlisten bis zum Neuladen. Tippe auf die Zutat für ihre Nährwerte.</p><div id=\"dishList\"></div>\n<div id=\"dishCash\" role=\"status\"></div>\n<details class=\"fold\"><summary>Packungen, Preise und Reste</summary><div id=\"dishPacks\"></div></details>\n</div>\n<div><h3 id=\"dishMethod\">So geht’s</h3><ol id=\"dishCook\"></ol><p id=\"dishSafety\" class=\"fine\"></p><div id=\"dishAdjust\"></div></div>\n</div>\n<details class=\"fold\"><summary>Grundpreise anpassen und Belege ansehen</summary><p class=\"fine\">Alle Werte in €/kg für den verwendeten Anteil. Bei Eiern ohne Schale, bei Mais und Kichererbsen abgetropft. Änderungen gelten auf der ganzen Website.</p><div id=\"dishPrices\"></div><button id=\"dishReset\">Alle Schätzpreise wiederherstellen</button><p class=\"fine\" id=\"dishEvidence\"></p></details>\n<details class=\"fold\"><summary>Hinweise zu Zutaten und Hygiene</summary><p id=\"dishHygiene\"></p></details>\n</div>\n\n<div class=\"panel padded dishPanel\">\n<h2 id=\"dishCompareHeading\" tabindex=\"-1\">Drei Varianten pro Portion</h2>\n<p id=\"dishCompareInfo\"></p><div id=\"dishDifferences\"></div>\n<div id=\"dishSummary\" aria-live=\"polite\"></div>\n<div class=\"dishActions\" id=\"dishFigures\"></div>\n<details open class=\"fold\"><summary>Weitere Nährwerte und Umweltwirkungen</summary><div id=\"dishMore\"></div></details>\n<details open class=\"fold\"><summary>Was steckt in den Zahlen?</summary><div id=\"dishScope\"></div></details>\n</div>\n<div class=\"panel padded\"><h2 id=\"dishBackground\">Woher kommen die Zutaten?</h2><div id=\"dishSociety\"></div></div>\n<div class=\"panel padded\">\n<div class=\"dishTop\"><div><h2>Alle fünf im Vergleich</h2><p id=\"dishMode\"></p></div><label>Kennzahl<select id=\"dishMetric\"><option value=\"c\">Klima · kg CO₂e*</option><option value=\"cost\">Kosten · €</option><option value=\"p\">Protein · g</option><option value=\"e\">Energie · kcal</option><option value=\"b\">Ballaststoffe · g</option><option value=\"f\">Gesättigte Fette · g</option><option value=\"s\">Salz · g</option><option value=\"animal\">Tierische Zutaten · g</option></select></label></div>\n<div id=\"dishBoard\" tabindex=\"-1\"></div></div>\n</section>\n<section id=\"fleisch\" hidden>\n<div class=\"eyebrow\">Fleisch, Geflügel, Wurst &amp; Fisch</div><h1>Roh oder gegart gewogen?</h1>\n<p class=\"oneLine\"><b>Das Wichtigste in einem Satz</b>Fleisch und Fisch verlieren beim Garen oft Wasser. Deshalb können 100 g gegartes Fleisch mehr Eiweiß enthalten als 100 g rohes. Wähle den Zustand, in dem du den essbaren Anteil gewogen hast.</p>\n<div class=\"panel padded\">\n<div class=\"cutFields\"><label>Lebensmittel<select id=\"cutFood\"></select></label><label>Gewogen als<select id=\"cutPrep\"></select></label><label>Dein Gewicht in g<input id=\"cutGrams\" type=\"number\" step=\"any\" min=\"1\" max=\"5000\" inputmode=\"decimal\" value=\"125\"></label></div>\n<div id=\"cutSizes\" class=\"pills\"></div>\n<p class=\"fine\" id=\"cutHint\"></p>\n<div id=\"cutStats\" aria-live=\"polite\"></div>\n<div id=\"cutLinks\"></div></div>\n<div class=\"panel padded limitValues\"><div class=\"readBar\"><h2>Zubereitungen je 100 g</h2><button type=\"button\" class=\"moreValues\" data-values aria-controls=\"cutCompare\" aria-expanded=\"false\">Alle Werte</button></div><div id=\"cutCompare\"></div></div>\n<div class=\"panel padded\" id=\"cutCare\"></div>\n</section>\n<section id=\"atlas\" hidden><h1>Lebensmitteldaten</h1><p class=\"oneLine\"><b>Das Wichtigste in einem Satz</b>Ein Vergleich hängt von der Menge und der Zubereitung ab. Achte zum Beispiel darauf, ob eine Zutat trocken oder gegart gewogen wurde. Hier findest du Nährwerte, Preise und Quellen für 119 Lebensmittel sowie die verfügbaren Umweltwerte.</p><div class=\"toolbar\"><div class=\"switch\" id=\"views\"><button data-view=\"table\" aria-pressed=\"true\"><i data-icon=\"table\"></i>Tabelle</button><button data-view=\"bars\"><i data-icon=\"bars\"></i>Rangliste</button><button data-view=\"plot\"><i data-icon=\"plot\"></i>Diagramm</button></div><button id=\"csv\" class=\"plain\"><i data-icon=\"download\"></i>CSV<span> exportieren</span></button></div>\n<div class=\"panel database\">\n<div class=\"filters\"><label class=\"search\"><i data-icon=\"search\"></i><input id=\"query\" type=\"search\" placeholder=\"Lebensmittel suchen …\" aria-label=\"Lebensmittel suchen\"></label>\n<select id=\"group\" aria-label=\"Lebensmittelgruppe\"><option value=\"\">Alle Gruppen</option><option value=\"plant\">Vegan</option><option value=\"veg\">Vegetarisch</option><option value=\"cuts\">Fleisch, Wurst &amp; Fisch</option><option value=\"animal\">Alle tierischen</option></select>\n<select id=\"climate\" aria-label=\"Klimadaten\"><option value=\"\">Alle Daten</option><option value=\"all\">Mit Klimadaten</option><option value=\"strict\">Ohne Ersatzwerte</option><option value=\"none\">Ohne Klimadaten</option></select>\n<select id=\"scope\" aria-label=\"Messgrößen\"><option value=\"base\">Protein &amp; Klima</option><option value=\"portion\">Pro Beispielportion</option><option value=\"price\">Preise</option><option value=\"nutri\">Weitere Nährwerte</option><option value=\"macro\">Fett &amp; Kohlenhydrate</option><option value=\"min\">Mineralstoffe</option><option value=\"vit\">Vitamine</option><option value=\"aa\">Aminosäuren</option><option value=\"earth\">Umweltwirkungen</option></select></div>\n<div class=\"meta\"><span id=\"hits\" role=\"status\"></span><button class=\"link\" id=\"reset\" hidden>Zurücksetzen</button><span id=\"key\"></span></div>\n<div id=\"table\" class=\"limitValues\"><div class=\"readBar\"><strong>Zutat öffnet Belege</strong><button type=\"button\" class=\"moreValues\" data-values aria-controls=\"atlasValues\" aria-expanded=\"false\">Alle Werte</button></div><div id=\"atlasValues\" class=\"scroll\"><table><thead id=\"head\"></thead><tbody id=\"body\"></tbody></table></div><div id=\"pages\"></div></div>\n<div id=\"bars\" hidden><div class=\"flex\"><label>Kennzahl<select id=\"rank\"></select></label><label>Anzahl<select id=\"limit\"><option>10</option><option>20</option><option value=\"999\">Alle</option></select></label></div><div id=\"ranking\"></div></div>\n<div id=\"plot\" hidden><div class=\"flex\"><label>Lebensmittel markieren<select id=\"spot\"></select></label><label>CO₂e-Achse<select id=\"scale\"><option value=\"log\">Logarithmisch</option><option value=\"lin\">Linear</option></select></label></div><div id=\"scatter\"></div><div id=\"readout\"></div><p>Rechts unten liegen Lebensmittel mit viel Protein je 100 kcal und geringen Emissionen je 100 g Protein. Nur Einträge mit beiden Kennzahlen erscheinen hier. Auf der logarithmischen Achse bedeuten gleiche Abstände gleiche Faktoren.</p></div>\n</div>\n<div class=\"fine\" id=\"footnote\"></div>\n</section>\n<section id=\"vergleich\" hidden>\n<h1>Gleich viel Eiweiß</h1>\n<p class=\"oneLine\"><b>Das Wichtigste in einem Satz</b>Je mehr Eiweiß eine Zutat pro 100 g liefert, desto weniger brauchst du davon für dein Eiweißziel. Vergleiche die Portionen und Kalorien. Die Vorgabe ist ein Rechenbeispiel, kein persönliches Tagesziel.</p>\n<p class=\"otherBasis\"><a href=\"#portionen\">Gleiche Portionsgröße vergleichen →</a></p>\n<div class=\"panel padded curvesBox\">\n<div class=\"pickTop\"><label>Beispiele aus einer Gruppe<select id=\"pickPreset\" aria-label=\"Beispielgruppe\"></select></label>\n<div class=\"pickGuide\">Tippe auf ein Symbol, um die Zutat im Diagramm und im Ergebnis ein- oder auszublenden.</div></div>\n<div id=\"triplet\"></div>\n<div class=\"targetControls\">\n <label for=\"target\" class=\"aimLabel\">Proteinziel <strong id=\"targetValue\"></strong></label>\n <input id=\"target\" aria-label=\"Proteinziel in Gramm\" type=\"range\" min=\"1\" max=\"140\" step=\"1\" value=\"20\">\n <label class=\"domainLabel\">X-Achse<select id=\"domain\"><option value=\"auto\">Automatisch</option><option value=\"30\">0 bis 30 g</option><option value=\"60\">0 bis 60 g</option><option value=\"140\">0 bis 140 g</option></select></label>\n</div>\n<div id=\"targetSummary\" class=\"readAnswer\" role=\"status\"></div>\n<div class=\"dualPlot\">\n <div><h3>Energie <small id=\"energyUnit\">kcal</small></h3><div id=\"energy\" class=\"curveArea\"></div></div>\n <div><h3>Treibhausgase <small id=\"carbonUnit\">g CO₂e</small></h3><div id=\"carbon\" class=\"curveArea\"></div></div>\n</div>\n<div id=\"curveMessage\" class=\"fine\"></div>\n<div id=\"compareResult\" aria-live=\"polite\"></div>\n<p class=\"fine\">Die Mengen sind für das gewählte Proteinziel berechnet und können deutlich über einer üblichen Portion liegen. * Klima-Näherung · ifeu, Deutschland bis zur Kasse. <a href=\"#preise\">Preise &amp; Quellen</a></p>\n</div>\n</section>\n\n<section id=\"portionen\" hidden>\n<h1>Was ändert sich bei gleicher Portion?</h1>\n<p class=\"oneLine\">Auch wenn zwei Portionen gleich viel wiegen, können sie unterschiedlich viel Eiweiß liefern. Vergleiche bei gleichem Gewicht auch den Preis und die Umweltwirkungen der beiden Zutaten.</p>\n<p class=\"otherBasis\"><a href=\"#vergleich\">Gleich viel Eiweiß vergleichen →</a></p>\n<div class=\"panel padded pfSwap\">\n <div class=\"pfConfig\">\n  <label>Lebensmittelgruppe<select id=\"pfGroup\"></select></label>\n  <div><label for=\"pfMass\">Menge pro Lebensmittel</label><select id=\"pfMass\"></select></div>\n  <div class=\"pfSwitch\" role=\"group\" aria-label=\"Messgrößen des Portionsvergleichs\">\n   <button id=\"pfAll\" aria-pressed=\"true\">Eiweiß und Preis</button><button id=\"pfEnvironment\" aria-pressed=\"false\">Umwelt</button>\n  </div>\n </div>\n <div class=\"vTitle\"><h2>Dein Vergleich</h2><b id=\"pfBase\"></b></div>\n <div class=\"pfPair\">\n <label>Bisher<select id=\"portionFirst\"></select></label>\n <button id=\"pfReverse\" aria-label=\"Auswahl umkehren\" title=\"Auswahl umkehren\">⇄</button>\n <label>Stattdessen<select id=\"pfTo\"></select></label>\n </div>\n <div id=\"pfDelta\" role=\"status\"></div>\n <div id=\"pfHint\"></div>\n <p class=\"fine\"><a id=\"pfAmounts\" href=\"#tausch\">Unterschiedliche Mengen wählen</a></p>\n</div>\n<div class=\"panel profilePanel\">\n <div class=\"readBar\"><h2>Alle Zutaten der Gruppe</h2><button type=\"button\" class=\"moreValues\" id=\"pfMore\" aria-controls=\"pfMatrix\" aria-expanded=\"false\">Alle Werte</button></div>\n <div class=\"pfReading\"><span id=\"pfHelp\"></span><span id=\"pfStatus\" role=\"status\"></span></div>\n <div id=\"pfMatrix\"></div>\n <div class=\"pfLegend\" id=\"pfLegend\"></div>\n</div>\n<div class=\"panel padded pfSources\">\n <h2>Wie die Werte entstehen</h2>\n <details open class=\"fold\"><summary>Übliche Mengen und Proteinqualität</summary>\n <p>Die <a href=\"https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/dge-ernaehrungskreis/\" target=\"_blank\" rel=\"noopener noreferrer\">Orientierungswerte der DGE</a> liefern Anhaltspunkte, etwa 120 g Fleisch oder Fisch, 25 g Nüsse und 125 g verzehrfertige Hülsenfrüchte. Wir übernehmen für ähnliche Zutaten dieselbe Masse. 120 g Tofu, Tempeh oder Seitan sind daher eine eigene Vergleichsannahme. Die Mengen dienen als Beispiele, der individuelle Bedarf kann abweichen.</p>\n <p>Der <b>Aminosäurenscore (AAS)</b> vergleicht neun Gruppen unentbehrlicher Aminosäuren pro Gramm Protein mit dem <a href=\"https://www.fao.org/4/i3124e/i3124e.pdf#page=38\" target=\"_blank\" rel=\"noopener noreferrer\">FAO-Muster für ältere Kinder, Jugendliche und Erwachsene</a>. Die niedrigste Verhältniszahl bestimmt den Wert. Bei 100 % erreichen alle Gruppen die Referenz. 150 % bedeuten deshalb nicht, dass der Körper 50 % mehr Protein aufnimmt.</p>\n <p>Der AAS beschreibt einen Aspekt der Proteinqualität. Die Verdaulichkeit ist hier unbekannt. Für einen DIAAS wären die Verdaulichkeiten der einzelnen Aminosäuren nötig. <a href=\"#mix\">Ergänzung zweier Proteinquellen ausprobieren →</a></p>\n <p>Basis sind der Bundeslebensmittelschlüssel 4.0 und die verlinkten Produkte. Für Tempeh verwenden wir durchgehend ein allgemeines Profil aus Sojabohnen. Nährwerte und Aminosäuren nach <a href=\"https://fdc.nal.usda.gov/download-datasets/\">USDA · SR Legacy, ID 174272</a>, Ballaststoffe ergänzend nach <a href=\"https://datafood.ch/de/lebensmittel/tempeh-nature/\">Schweizer Nährwertdatenbank 7.1</a>.</p></details>\n <details open class=\"fold\"><summary>Umweltgesamtwert und vier Einzelwirkungen</summary>\n <p>Der <b>EF-Gesamtwert</b> aus <a href=\"https://agribalyse.ademe.fr/\" target=\"_blank\" rel=\"noopener noreferrer\">ADEME · AGRIBALYSE® 3.2 (2024)</a> bündelt 16 normierte und gewichtete Umweltwirkungen nach der europäischen Environmental-Footprint-Methode. Ein Mikropunkt (µPt) ist ein Tausendstel Millipunkt. Die Gewichtung enthält Wertentscheidungen. Ein niedriger Wert lässt hohe Einzelbelastungen zu.</p>\n <p>„Umwelt im Detail“ zeigt vier bereits enthaltene Wirkungen. <b>Klima</b> umfasst Treibhausgase als CO₂-Äquivalente. <b>Wasser</b> ist der nach örtlicher Knappheit gewichtete Wasserverbrauch in Liter-Äquivalenten, kein direkt ablesbarer Wasserverbrauch in Litern. <b>Energie</b> beschreibt die Beanspruchung fossiler Energieressourcen. <b>Nährstoffeintrag</b> steht für das Überdüngungspotenzial von Süßwasser in Milligramm Phosphor-Äquivalenten.</p>\n <p>Die französischen Lebenszyklusmodelle bilden Lebensmittelkategorien mit eigenen Annahmen zu Herkunft, Verarbeitung und Zubereitung ab. Sie können auch Zubereitung enthalten, wenn im Nährwertvergleich die Einkaufsmenge gilt. Die <a href=\"#umwelt\">deutschen ifeu-Werte</a> auf den anderen Seiten reichen bis zur Kasse. Werte beider Modelle bleiben getrennt.</p>\n <p>Rundungen und Unterschiede in den Modellannahmen begrenzen die Aussagekraft enger Rangfolgen. Die Gewichte des EF sind fest. Zusätzliche Aspekte wie Tierwohl oder Arbeitsbedingungen findest du unter <a href=\"#gesellschaft\">Gesellschaft</a>.</p></details>\n <details class=\"fold\"><summary>Einzelbelege und Datenqualität der aktuellen Gruppe</summary><div id=\"pfEvidence\"></div></details>\n <p class=\"fine\"><a href=\"#preise\">Preise · Recherche 12.–13.12.2026</a> · <a href=\"#quellen\">Weitere Quellen</a> · <a href=\"https://github.com/bummsgeordy/Foodie/blob/main/METHODIK.md#portionsvergleich\" target=\"_blank\" rel=\"noopener noreferrer\">Rechenwege und Zuordnung</a></p>\n</div></section>\n<section id=\"teller\" hidden><h1>Deine Mahlzeit</h1><p class=\"oneLine\"><b>Das Wichtigste in einem Satz</b>Jede Zutat trägt je nach Menge zum Nährwert und zum Preis der Mahlzeit bei. Beginne mit einem Beispiel oder stelle deine eigene Mahlzeit zusammen. Du siehst auch, welchen Anteil deines Tagesziels sie abdeckt.</p>\n<div class=\"panel padded\"><div class=\"flex presets\"><b>Beispiele</b><button data-meal=\"brot\">Tofubrot</button><button data-meal=\"kaese\">Käsebrot</button><button data-meal=\"pfanne\">Linsenpfanne</button><button data-meal=\"muesli\">Apfelmüsli</button><button class=\"link\" id=\"clear\">Leeren</button></div><div class=\"readAnswer\" id=\"mealBrief\"><div id=\"mealTotal\" role=\"status\"></div><p id=\"mealSafety\" class=\"fine\" hidden>Bei bekanntem G6PD-Mangel Ackerbohnen und Produkte daraus meiden. <a href=\"https://www.kch.nhs.uk/wp-content/uploads/2023/01/pl-296.2-glucose-6-phosphate-dehydrogenase-deficiency-favism-or-g6pd-deficiency.pdf#page=4\" target=\"_blank\" rel=\"noopener\">King’s College Hospital</a></p><button type=\"button\" class=\"link\" id=\"toMeal\">Alle Werte ↓</button></div><div id=\"items\"></div>\n<form id=\"addMeal\" class=\"flex\"><label class=\"grow\">Weitere Zutat<select id=\"ingredient\"></select></label><button class=\"primary\"><i data-icon=\"plus\"></i>Hinzufügen</button></form>\n<p class=\"fine\">Die <a href=\"#preise\">geschätzten Grundpreise</a> kannst du ersetzen. <a href=\"#gerichte\">Fünf Gerichte in 15 Varianten</a> · <a href=\"#teller/tagesziel\">Tagesziel einstellen</a> · <a href=\"#tage\">Ganze Tage vergleichen</a></p>\n<div id=\"sum\" tabindex=\"-1\"></div>\n<div id=\"mealDetails\" hidden>\n<details open class=\"fold\"><summary>Weitere Nährstoffe der Mahlzeit</summary>\n<p class=\"fine\">Alle Werte gelten für die ganze Mahlzeit. Fehlt bei einer Zutat eine Zahl, bleibt die zugehörige Summe offen. Tippe auf einen Namen in der Zutatenliste, um die Quelle zu prüfen.</p>\n<div id=\"mealNutrients\"></div></details>\n<details open class=\"fold\"><summary>Aminosäuremuster der Mahlzeit</summary><div id=\"mealAA\"></div>\n<p class=\"fine\">Der Strich im Balken entspricht 100 % des FAO-Referenzmusters pro Gramm Protein. Die Werte berücksichtigen die Verdaulichkeit nicht und geben keinen Tagesbedarf an. <a href=\"#mix\">Rechenweg und Unterschied zum DIAAS</a></p></details>\n</div>\n<p class=\"fine\">Roh- und Trockengewichte gelten vor dem Garen. Rechne nur einmal, entweder trocken oder gekocht. Gewürze und Öl zählen mit, wenn du sie in der Zutatenliste siehst. Kochwasser, Abfälle, Energie im Haushalt und Einkaufsfahrt bleiben außen vor. Nutze bei Mais und Hülsenfrüchten aus der Dose den Preis nach Abtropfgewicht, bei Dosentomaten den Preis mit Saft.</p></div>\n<div class=\"panel padded\" id=\"dayTarget\" tabindex=\"-1\"><h2>Wie viel vom Tagesziel ist erreicht?</h2><p>Der Prozentwert vergleicht den Beitrag deiner Mahlzeit mit einem Ziel für den ganzen Tag. Du kannst die Werte anpassen. Die Vorgaben sind Rechenbeispiele und keine persönlichen Empfehlungen.</p><p><a href=\"#teller\">Zur Zutatenliste der Mahlzeit</a></p><div class=\"flex\"><label>Protein pro Tag (g)<input id=\"dailyP\" type=\"number\" min=\"1\" max=\"400\" value=\"80\"></label><label>Energie pro Tag (kcal)<input id=\"dailyK\" type=\"number\" min=\"500\" max=\"8000\" value=\"2000\"></label></div><div id=\"daily\"></div></div></section>\n<section id=\"preise\" hidden>\n<div class=\"eyebrow\">Preisbeispiele · Recherche vom <time datetime=\"2026-12-12\">12. Dezember 2026</time> · Tempeh vom 13. Dezember 2026</div>\n<h1>Was kosten deine Zutaten?</h1>\n<p class=\"oneLine\"><b>Das Wichtigste in einem Satz</b>Mit dem Preis pro Kilo oder Liter kannst du unterschiedlich große Packungen vergleichen. Trage den Grundpreis aus deinem Geschäft ein. Foodie verwendet ihn auch in den Rezepten und im Wochenbudget.</p>\n<div class=\"panel padded pricePanel\"><p class=\"fine\">Die Beispielpreise stammen aus einzelnen Geschäften. <a href=\"#einstieg/kapitel/quellen/preisbeleg\">So rechnet Foodie</a> · <a href=\"#budget\">Wochenbudget</a></p>\n <div class=\"priceFilter\"><label>Lebensmittel oder Markt suchen<input id=\"priceQuery\" placeholder=\"z. B. Tofu, Rinderhack, EDEKA24\" type=\"search\" autocomplete=\"off\"></label>\n <label>Preisquelle<select id=\"priceKind\"><option value=\"\">Alle Quellen</option><option value=\"e\">EDEKA24</option><option value=\"w\">Märkte über Wolt</option><option value=\"a\">EDEKA-Prospekt</option><option value=\"o\">Weitere Shops</option><option value=\"m\">SupermarktCheck</option><option value=\"g\">Aus Rohware berechnet</option><option value=\"own\">Meine Änderungen</option></select></label>\n <button id=\"priceClear\">Filter löschen</button></div>\n <div class=\"flex priceInfo\"><b id=\"priceHits\" role=\"status\"></b><span>Änderungen gelten für alle Vergleiche.</span><button class=\"link\" id=\"priceReset\">Eigene Preise löschen</button></div>\n <div id=\"priceList\"></div>\n <button id=\"priceMore\">Weitere anzeigen</button>\n <p class=\"fine\">Nach Preis sortieren unter <a href=\"#atlas/preise\">Alle Daten → Preise</a> · <a href=\"#gerichte\">Gerichte vergleichen</a> · <a href=\"https://github.com/bummsgeordy/Foodie/blob/main/QUELLEN.md#preisquellen\" target=\"_blank\" rel=\"noopener noreferrer\">Belegliste auf GitHub</a></p>\n</div>\n<div class=\"panel padded priceIntro\">\n <div><h2>Woher kommen die Preise?</h2>\n <p>Von 99 Preisbeispielen stammen 55 von Märkten bei Wolt und 23 von EDEKA24. Hinzu kommen 17 weitere Shops, drei Preismeldungen bei SupermarktCheck und ein Aktionspreis aus dem EDEKA-Prospekt der KW 46/2026.</p>\n <p><b>Einzelpreise, kein deutscher Durchschnitt.</b> Bei Wolt können Aufschläge im Preis stecken. Die Auswahl umfasst Bio-Produkte, günstige Eigenmarken und teils ähnliche Ersatzprodukte. Wir aktualisieren die Preise nicht automatisch.</p></div>\n <div class=\"priceMath\"><h2>Vom Regal auf den Teller</h2>\n <div id=\"priceExample\"></div>\n <details open class=\"fold\"><summary>Gewichte und Annahmen</summary>\n <p>Wir teilen den Preis durch die nutzbare Menge und runden den Grundpreis auf Cent. Bei Konserven zählt meist das Abtropfgewicht, bei Dosentomaten auch der Saft. Ein Ei entspricht hier 55 g ohne Schale.</p>\n <p>Für 17 gegarte Fleisch- und Fischportionen rechnen wir mit eigenen Annahmen zum Garverlust. Die Gewichte im Preisbeleg dienen der Umrechnung. Aus 100 g Trockenware werden je nach Sorte und Garzeit unterschiedlich große Portionen. Nach <a href=\"https://www.ars.usda.gov/ARSUserFiles/80400535/DATA/SR/sr28/sr28_doc.pdf#page=98\">USDA, Tabelle 22</a> rechnen wir mit etwa 210 g Kichererbsen, 240 g Kidneybohnen oder 270 g Linsen.</p>\n <p>Vergleichsprodukte liefern nur den Preis. Nährwerte und Umweltbilanz behalten ihre eigenen <a href=\"#quellen\">Quellen und Bezugsjahre</a>. Lieferung, Kochenergie und Reste sind ausgenommen.</p>\n </details></div>\n</div>\n</section>\n<section id=\"einkauf\" hidden></section><section id=\"quellen\" hidden></section>\n</main>\n<aside id=\"siteMap\" aria-labelledby=\"mapTitle\" hidden>\n <div class=\"mapHead\" id=\"mapHeading\"><h2 id=\"mapTitle\">Seitenübersicht</h2>\n  <button type=\"button\" id=\"mapClose\" aria-label=\"Übersicht schließen\" title=\"Übersicht schließen\">\n   <svg viewBox=\"0 0 24 24\" width=\"19\" height=\"19\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" aria-hidden=\"true\"><path d=\"M5 5l14 14m0-14L5 19\"/></svg>\n  </button>\n </div>\n <label class=\"fxSearch\">Thema suchen<input id=\"fxQuery\" type=\"search\" placeholder=\"z. B. Curry, 5 Minuten, Eiweiß\"></label><div id=\"fxMatches\" aria-live=\"polite\"></div><div id=\"siteLinks\"></div>\n</aside>\n</div>\n<dialog id=\"siteSheet\" aria-label=\"Seitenübersicht\"></dialog>\n\n<dialog id=\"detail\"><div id=\"content\"></div></dialog><div id=\"notice\" role=\"status\" hidden></div>";

const foods = [
{"id":37935,"n":"Tofu natur","g":"Soja & Seitan","m":120,"c":1,"page":14,"proxy":"","orig":"Tofu","code":"H861000","p":15.51,"e":115,"s":0.032,"f":0.924,"b":1.3,"ca":185,"fe":2.84,"land":0.5,"water":7000,"unit":"g","animal":false,"fat":5.63,"kh":0,"sugar":0,"vd":0,"b2":0.07,"fol":21.8,"b12":null,"na":13,"kal":135,"mg":77.7,"ph":214,"zn":1.46,"iod":6,"ala":0.477,"chol":null,"cys":0.22,"his":0.42,"ile":0.77,"leu":1.29,"lys":1,"met":0.2,"phe":0.87,"thr":0.6,"trp":0.21,"tyr":0.52,"vln":0.79,"aaSource":"Analyse","rock":3,"prim":3,"vitc":null,"mono":1.171,"poly":3.427,"epa":1.0,"dha":null,"flags":{"b12":"<LOD","vitc":"<LOD","dha":"<LOD","chol":"<LOD"},"omegaMethod":["Analyse","Analyse"]},
{"id":38575,"n":"Linsen, trocken","g":"Hülsenfrüchte","m":60,"c":1.2,"page":9,"proxy":"","orig":"Linse reif","code":"H725100","p":23.357,"e":323,"s":0.018,"f":0.24,"b":17.6,"ca":64.667,"fe":8.03,"land":null,"water":null,"unit":"g","animal":false,"fat":1.7,"kh":44.8,"sugar":1.3,"vd":0,"b2":0.265,"fol":116,"b12":0,"na":7,"kal":837,"mg":129,"ph":408,"zn":3.7,"iod":6.7,"ala":0.15,"chol":0,"cys":0.25,"his":0.71,"ile":1.19,"leu":2.11,"lys":1.89,"met":0.22,"phe":1.4,"thr":1.12,"trp":0.25,"tyr":0.84,"vln":1.39,"aaSource":"Nährstoffdatenbank","rock":null,"prim":null,"vitc":7,"mono":0.018,"poly":0.73,"epa":0,"dha":0,"flags":{},"omegaMethod":["Logische Null","Logische Null"]},
{"id":38285,"n":"Magerquark","g":"Milch & Ei","m":150,"c":2.4,"page":12,"proxy":"Magerquark, 10 % laut ifeu","orig":"Speisequark Magerstufe, Magerquark < 10 % Fett i. Tr.","code":"M713100","p":11.85,"e":66,"s":0.084,"f":0.114,"b":0,"ca":132,"fe":0.035,"land":null,"water":null,"unit":"g","animal":true,"fat":0.18,"kh":3.68,"sugar":3.68,"vd":0,"b2":0.49,"fol":21.9,"b12":0.61,"na":33.6,"kal":151,"mg":11.6,"ph":236.5,"zn":0.56,"iod":17,"ala":0.00051,"chol":4.1,"cys":0.093,"his":0.346,"ile":0.631,"leu":1.239,"lys":1.06,"met":0.346,"phe":0.613,"thr":0.507,"trp":0.181,"tyr":0.611,"vln":0.764,"aaSource":"Analyse","rock":null,"prim":null,"vitc":4.205,"mono":0.043,"poly":0.013,"epa":0,"dha":0,"flags":{},"omegaMethod":["Analyse","Analyse"]},
{"id":38618,"n":"Cheddar, mind. 50 % i. Tr.","g":"Milch & Ei","m":30,"c":6,"page":11,"proxy":"Hartkäse wie Emmentaler","orig":"Chester (Cheddar) mind. 50 % Fett i. Tr.","code":"M303700","p":22.984,"e":387,"s":1.45025,"f":19.345,"b":0,"ca":804.9,"fe":0.495,"land":null,"water":null,"unit":"g","animal":true,"fat":32.2,"kh":0.206,"sugar":0.206,"vd":0.5,"b2":0.37,"fol":26,"b12":1,"na":580.1,"kal":78,"mg":28.3,"ph":500,"zn":4.163,"iod":44,"ala":0.251,"chol":81,"cys":0.113,"his":0.747,"ile":1.227,"leu":2.363,"lys":2.004,"met":0.623,"phe":1.299,"thr":0.901,"trp":0.317,"tyr":1.411,"vln":1.554,"aaSource":"Musterberechnung","rock":null,"prim":null,"vitc":0.875,"mono":7.44,"poly":0.744,"epa":null,"dha":null,"flags":{},"omegaMethod":["-","-"]},
{"id":37914,"n":"Haferflocken","g":"Getreide & Brot","m":60,"c":0.6,"page":15,"proxy":"","orig":"Hafer Flocken","code":"C133000","p":13.22,"e":348,"s":0.00495,"f":1.34,"b":10.983,"ca":44,"fe":4.43663,"land":null,"water":null,"unit":"g","animal":false,"fat":6.65,"kh":53.3,"sugar":0.74,"vd":0,"b2":0.028,"fol":92.8,"b12":0,"na":1.98,"kal":381.927,"mg":121.305,"ph":325.01,"zn":3.64214,"iod":0.790735,"ala":0.112,"chol":0,"cys":0.39,"his":0.3,"ile":0.61,"leu":1.13,"lys":0.5,"met":0.24,"phe":0.78,"thr":0.53,"trp":0.19,"tyr":0.57,"vln":0.81,"aaSource":"Nährstoffdatenbank","rock":null,"prim":null,"vitc":null,"mono":2.359,"poly":2.682,"epa":0,"dha":0,"flags":{"vitc":"<LOD or <LOQ"},"omegaMethod":["Logische Null","Logische Null"]},
{"id":40199,"n":"Seitan","g":"Soja & Seitan","m":120,"c":2.5,"page":14,"proxy":"","orig":"Fleischersatz glutenhaltig (Seitan)","code":"C558000","p":28.4,"e":199,"s":1.6312,"f":0.651,"b":2.1,"ca":36,"fe":1.74,"land":2,"water":3000,"unit":"g","animal":false,"fat":7.2,"kh":4,"sugar":0.475,"vd":0,"b2":0.0849,"fol":14.9,"b12":0,"na":652.5,"kal":86.75,"mg":25.25,"ph":866,"zn":1.405,"iod":10,"ala":0,"chol":0,"cys":0.5,"his":0.562,"ile":0.953,"leu":1.89,"lys":0.478,"met":0.349,"phe":1.44,"thr":0.72,"trp":0.285,"tyr":0.932,"vln":1.07,"aaSource":"Nährstoffdatenbank, Rezeptberechnung","rock":200,"prim":5,"vitc":0.5,"mono":3.617,"poly":1.852,"epa":0,"dha":0,"flags":{},"omegaMethod":["Nährstoffdatenbank","Nährstoffdatenbank"]},
{"id":38236,"n":"Sojagranulat, trocken","g":"Soja & Seitan","m":40,"c":1,"page":14,"proxy":"","orig":"Sojaschnetzel/Sojagranulat, texturiert, trocken","code":"H765000","p":50.2,"e":351,"s":0.004,"f":1.048,"b":18.05,"ca":302.5,"fe":7.94,"land":2,"water":30000,"unit":"g","animal":false,"fat":6.74,"kh":13.46,"sugar":13.46,"vd":0,"b2":0.26,"fol":159.6,"b12":null,"na":1.6,"kal":2136,"mg":278,"ph":650,"zn":4.72,"iod":null,"ala":0.396,"chol":null,"cys":0.66,"his":1.525,"ile":2.67,"leu":4.56,"lys":3.535,"met":0.756,"phe":3.03,"thr":2.3,"trp":0.775,"tyr":2.125,"vln":2.655,"aaSource":"Analyse","rock":15,"prim":3,"vitc":1.6,"mono":1.59,"poly":3.64,"epa":0,"dha":0,"flags":{"b12":"<LOQ","iod":"<LOD","chol":"<LOQ"},"omegaMethod":["Analyse","Analyse"]},
{"id":38581,"n":"Sojadrink, ungesüßt","g":"Pflanzliche Alternativen","m":250,"c":0.4,"page":12,"proxy":"Sojadrink allgemein","orig":"Sojadrink ungesüßt","code":"H841100","p":3.22,"e":30,"s":0.063690872,"f":0.186,"b":1.75,"ca":14.557839,"fe":0.414427,"land":0.3,"water":3000,"unit":"g","animal":false,"fat":1.297,"kh":0.4,"sugar":0.389,"vd":0,"b2":0.01749,"fol":10.11,"b12":null,"na":25.476349,"kal":131.985068,"mg":16.35172,"ph":42.451211,"zn":0.28473,"iod":0.74423,"ala":0.0877,"chol":0,"cys":0.03312,"his":0.07792,"ile":0.14607,"leu":0.22366,"lys":0.18656,"met":0.03084,"phe":0.15779,"thr":0.11003,"trp":0.04841,"tyr":0.12122,"vln":0.14059,"aaSource":"Analyse","rock":8,"prim":1.5,"vitc":null,"mono":0.2958,"poly":0.7203,"epa":0,"dha":0,"flags":{"b12":"<LOD","vitc":"<LOD"},"omegaMethod":["Analyse","Analyse"]},
{"id":38969,"n":"Sojadrink, angereichert","g":"Pflanzliche Alternativen","m":250,"c":0.4,"page":12,"proxy":"Sojadrink allgemein","orig":"Sojadrink ungesüßt, angereichert mit Vitaminen und Calcium","code":"H841400","p":3.22,"e":30,"s":0.063690872,"f":0.187,"b":1.75,"ca":120,"fe":0.414427,"land":0.3,"water":3000,"unit":"g","animal":false,"fat":1.297,"kh":0.4,"sugar":0.389,"vd":0.75,"b2":0.21,"fol":10.11,"b12":0.38,"na":25.476349,"kal":131.985068,"mg":16.35172,"ph":42.451211,"zn":0.28473,"iod":0.74423,"ala":0.088,"chol":0,"cys":0.03,"his":0.08,"ile":0.15,"leu":0.22,"lys":0.19,"met":0.03,"phe":0.16,"thr":0.11,"trp":0.05,"tyr":0.12,"vln":0.14,"aaSource":"Musterberechnung","rock":8,"prim":1.5,"vitc":0,"mono":0.296,"poly":0.72,"epa":0,"dha":0,"flags":{},"omegaMethod":["Logische Null","Logische Null"]},
{"id":38136,"n":"Haferdrink, ungesüßt","g":"Pflanzliche Alternativen","m":250,"c":0.3,"page":12,"proxy":"Haferdrink allgemein","orig":"Haferdrink ungesüßt","code":"C660000","p":0.74,"e":29,"s":0.118089,"f":0.1245,"b":0.45,"ca":4.37334,"fe":0.053257,"land":0.2,"water":300,"unit":"g","animal":false,"fat":1.01,"kh":4,"sugar":3.815,"vd":0,"b2":0.0084,"fol":0.72,"b12":0,"na":47.2356,"kal":30.596523,"mg":3.691846,"ph":20.651229,"zn":0.056324,"iod":2.07519,"ala":0.0069,"chol":0.027,"cys":0.01281,"his":0.01229,"ile":0.0254,"leu":0.04579,"lys":0.0288,"met":0.01164,"phe":0.03323,"thr":0.0198,"trp":0.01151,"tyr":0.01724,"vln":0.03173,"aaSource":"Analyse","rock":8,"prim":3,"vitc":null,"mono":0.392,"poly":0.4236,"epa":0,"dha":0,"flags":{"vitc":"TR"},"omegaMethod":["Logische Null","Analyse"]},
{"id":38240,"n":"Sojajoghurt, ungesüßt","g":"Pflanzliche Alternativen","m":150,"c":0.6,"page":11,"proxy":"Sojaalternative im Becher","orig":"Soja-Joghurtalternative ungesüßt","code":"H844000","p":4.17,"e":44,"s":0.0852,"f":0.458,"b":0,"ca":17.2,"fe":0.425,"land":0.3,"water":3000,"unit":"g","animal":false,"fat":2.67,"kh":0.33,"sugar":0.16,"vd":0,"b2":null,"fol":50.1,"b12":0,"na":34.1,"kal":116.5,"mg":19,"ph":118.4,"zn":0.26,"iod":null,"ala":0.148,"chol":null,"cys":0.05,"his":0.11,"ile":0.2,"leu":0.32,"lys":0.27,"met":0.05,"phe":0.22,"thr":0.16,"trp":0.0633,"tyr":0.14,"vln":0.19,"aaSource":"Analyse","rock":1,"prim":3,"vitc":null,"mono":0.666,"poly":1.36,"epa":0,"dha":0,"flags":{"b2":"<LOD"},"omegaMethod":["Analyse","Analyse"]},
{"id":37936,"n":"Seidentofu","g":"Soja & Seitan","m":150,"c":null,"page":null,"proxy":"","orig":"Seidentofu","code":"H861100","p":4.57,"e":46,"s":0.018,"f":0.45,"b":0.6,"ca":21,"fe":0.64,"land":null,"water":null,"unit":"g","animal":false,"fat":2.9,"kh":0,"sugar":0,"vd":0,"b2":null,"fol":24.2,"b12":0,"na":7,"kal":210,"mg":64,"ph":58,"zn":0.47,"iod":null,"ala":0.18,"chol":0,"cys":0.06,"his":0.12,"ile":0.23,"leu":0.38,"lys":0.29,"met":0.06,"phe":0.26,"thr":0.18,"trp":0.06,"tyr":0.15,"vln":0.23,"aaSource":"Musterberechnung","rock":null,"prim":null,"vitc":null,"mono":0.61,"poly":1.62,"epa":0,"dha":0,"flags":{"b2":"<LOD or <LOQ","vitc":"<LOD or <LOQ","iod":"<LOD or <LOQ"},"omegaMethod":["Logische Null","Logische Null"]},
{"id":38959,"n":"Lupinenmehl","g":"Hülsenfrüchte","m":20,"c":0.4,"page":13,"proxy":"","orig":"Lupinenmehl","code":"H731400","p":37.716,"e":327,"s":0.012,"f":0.93,"b":35.1,"ca":220,"fe":4.6,"land":null,"water":null,"unit":"g","animal":false,"fat":8.8,"kh":6.6,"sugar":6,"vd":0,"b2":0.46,"fol":309,"b12":0,"na":5,"kal":1156,"mg":162,"ph":407,"zn":3.7,"iod":6.3,"ala":0.56,"chol":0,"cys":0.49,"his":0.98,"ile":1.4,"leu":2.555,"lys":1.715,"met":0.245,"phe":1.4,"thr":1.47,"trp":0.35,"tyr":1.505,"vln":1.33,"aaSource":"Literatur","rock":null,"prim":null,"vitc":8.5,"mono":3.3,"poly":2.6,"epa":0,"dha":0,"flags":{},"omegaMethod":["Logische Null","Logische Null"]},
{"id":41008,"n":"Rote Linsen, gekocht","g":"Hülsenfrüchte","m":125,"c":null,"page":null,"proxy":"","orig":"Linse rot, reif, gekocht","code":"H730032","p":8.8,"e":113,"s":0.005,"f":0.133,"b":3,"ca":13,"fe":2.13,"land":null,"water":null,"unit":"g","animal":false,"fat":0.76,"kh":16.3,"sugar":0.4,"vd":0,"b2":0.028,"fol":29,"b12":0,"na":2,"kal":169,"mg":16,"ph":101,"zn":1.1,"iod":0,"ala":0.09,"chol":0,"cys":0.1,"his":0.2,"ile":0.3,"leu":0.7,"lys":0.6,"met":0.1,"phe":0.4,"thr":0.3,"trp":0.1,"tyr":0.3,"vln":0.4,"aaSource":"Rezeptberechnung","rock":null,"prim":null,"vitc":0.4,"mono":0.17,"poly":0.4,"epa":0,"dha":0,"flags":{},"omegaMethod":["Rezeptberechnung","Rezeptberechnung"]},
{"id":46106,"n":"Linsen, Dose","g":"Hülsenfrüchte","m":125,"c":1.7,"page":9,"proxy":"Abtropfgewicht unklar","orig":"Linse reif, Konserve, abgetropft","code":"H730902","p":9.036,"e":119,"s":0.6228,"f":0.1,"b":7.433,"ca":20,"fe":1.99,"land":null,"water":null,"unit":"g","animal":false,"fat":0.7,"kh":15.4,"sugar":0.5,"vd":0,"b2":0.03,"fol":28,"b12":0,"na":249.1,"kal":176,"mg":22,"ph":103,"zn":0.9,"iod":2,"ala":0.07,"chol":0,"cys":0.097,"his":0.275,"ile":0.461,"leu":0.817,"lys":0.731,"met":0.085,"phe":0.542,"thr":0.434,"trp":0.097,"tyr":0.326,"vln":0.538,"aaSource":"Rezeptberechnung","rock":null,"prim":null,"vitc":0.387,"mono":0.006,"poly":0.3,"epa":0,"dha":0,"flags":{},"omegaMethod":["Logische Null","Logische Null"]},
{"id":38579,"n":"Kichererbsen, trocken","g":"Hülsenfrüchte","m":60,"c":null,"page":null,"proxy":"","orig":"Kichererbse reif","code":"G770400","p":18.583,"e":317,"s":0.058,"f":0.918,"b":15.51,"ca":124,"fe":4.9,"land":null,"water":null,"unit":"g","animal":false,"fat":5.915,"kh":39.6,"sugar":2.411,"vd":0,"b2":0.134,"fol":212,"b12":0,"na":23,"kal":800,"mg":79,"ph":334,"zn":2.373,"iod":6.7,"ala":0.102,"chol":0,"cys":0.28,"his":0.53,"ile":1.14,"leu":1.46,"lys":1.37,"met":0.26,"phe":0.96,"thr":0.7,"trp":0.16,"tyr":0.66,"vln":0.98,"aaSource":"Nährstoffdatenbank","rock":null,"prim":null,"vitc":5.08,"mono":1.53,"poly":3.264,"epa":0,"dha":0,"flags":{},"omegaMethod":["Logische Null","Logische Null"]},
{"id":42409,"n":"Kichererbsen, gekocht","g":"Hülsenfrüchte","m":125,"c":null,"page":null,"proxy":"","orig":"Kichererbse reif, gekocht","code":"G770432","p":8.4,"e":151,"s":0.002,"f":0.405,"b":10.6,"ca":48,"fe":1.9,"land":null,"water":null,"unit":"g","animal":false,"fat":3,"kh":17.4,"sugar":1.4,"vd":0,"b2":0.03,"fol":35,"b12":0,"na":1,"kal":281,"mg":44,"ph":141,"zn":1.13,"iod":1.3,"ala":0.045,"chol":0,"cys":0.121,"his":0.229,"ile":0.492,"leu":0.63,"lys":0.591,"met":0.112,"phe":0.414,"thr":0.302,"trp":0.069,"tyr":0.285,"vln":0.423,"aaSource":"Rezeptberechnung","rock":null,"prim":null,"vitc":1.41,"mono":0.674,"poly":1.438,"epa":0,"dha":0,"flags":{},"omegaMethod":["Rezeptberechnung","Rezeptberechnung"]},
{"id":45895,"n":"Kichererbsen, Dose","g":"Hülsenfrüchte","m":125,"c":1.3,"page":9,"proxy":"Abtropfgewicht unklar","orig":"Kichererbse reif, Konserve, abgetropft","code":"H720902","p":7.5,"e":136,"s":0.562,"f":0.363,"b":9.8,"ca":46,"fe":1.7,"land":null,"water":null,"unit":"g","animal":false,"fat":2.7,"kh":15.5,"sugar":1.2,"vd":0,"b2":0.01,"fol":52,"b12":0,"na":225,"kal":211,"mg":38,"ph":127,"zn":1.02,"iod":1,"ala":0.04,"chol":0,"cys":0.109,"his":0.205,"ile":0.441,"leu":0.565,"lys":0.53,"met":0.1,"phe":0.372,"thr":0.271,"trp":0.062,"tyr":0.255,"vln":0.379,"aaSource":"Rezeptberechnung","rock":null,"prim":null,"vitc":0.281,"mono":0.604,"poly":1.29,"epa":0,"dha":0,"flags":{},"omegaMethod":["Logische Null","Logische Null"]},
{"id":40096,"n":"Kidneybohnen, gekocht","g":"Hülsenfrüchte","m":125,"c":null,"page":null,"proxy":"","orig":"Kidneybohne reif, gekocht","code":"H742132","p":8.6,"e":129,"s":0.0012,"f":0.05,"b":11.1,"ca":38,"fe":2.26,"land":null,"water":null,"unit":"g","animal":false,"fat":1,"kh":15.2,"sugar":0.9,"vd":0,"b2":0.03,"fol":45,"b12":0,"na":null,"kal":366,"mg":40,"ph":153,"zn":0.88,"iod":4.7,"ala":null,"chol":0,"cys":0.105,"his":0.268,"ile":0.42,"leu":0.77,"lys":0.66,"met":0.145,"phe":0.52,"thr":0.405,"trp":0.114,"tyr":0.271,"vln":0.5,"aaSource":"Rezeptberechnung","rock":null,"prim":null,"vitc":null,"mono":null,"poly":0,"epa":0,"dha":0,"flags":{"vitc":"<LOQ","na":"<LOQ"},"omegaMethod":["Rezeptberechnung","Rezeptberechnung"]},
{"id":38571,"n":"Kidneybohnen, trocken","g":"Hülsenfrüchte","m":60,"c":null,"page":null,"proxy":"","orig":"Kidneybohne reif","code":"H742100","p":22.8,"e":316,"s":0.06,"f":0.12,"b":24.9,"ca":106.5,"fe":6.15,"land":null,"water":null,"unit":"g","animal":false,"fat":0.83,"kh":40.3,"sugar":2.4,"vd":0,"b2":0.219,"fol":172,"b12":0,"na":24,"kal":1640,"mg":170,"ph":407,"zn":3.05,"iod":1.772,"ala":null,"chol":0,"cys":0.256,"his":0.656,"ile":1.04,"leu":1.88,"lys":1.62,"met":0.355,"phe":1.28,"thr":0.992,"trp":0.279,"tyr":0.664,"vln":1.23,"aaSource":"Nährstoffdatenbank","rock":null,"prim":null,"vitc":4.5,"mono":null,"poly":0,"epa":0,"dha":0,"flags":{},"omegaMethod":["Logische Null","Logische Null"]},
{"id":45370,"n":"Kidneybohnen, Dose","g":"Hülsenfrüchte","m":125,"c":null,"page":null,"proxy":"","orig":"Kidneybohne reif, Konserve, abgetropft","code":"H742902","p":8.5,"e":128,"s":0.6228,"f":0.051,"b":11.23,"ca":41,"fe":2.12,"land":null,"water":null,"unit":"g","animal":false,"fat":1,"kh":15.1,"sugar":0.9,"vd":0,"b2":0.01,"fol":33,"b12":0,"na":249.1,"kal":304,"mg":39,"ph":152,"zn":0.88,"iod":5,"ala":0,"chol":0,"cys":0.105,"his":0.267,"ile":0.43,"leu":0.77,"lys":0.65,"met":0.144,"phe":0.52,"thr":0.403,"trp":0.113,"tyr":0.27,"vln":0.49,"aaSource":"Rezeptberechnung","rock":null,"prim":null,"vitc":0.01,"mono":0,"poly":0,"epa":0,"dha":0,"flags":{},"omegaMethod":["Logische Null","Logische Null"]},
{"id":38557,"n":"Erbsen, tiefgekühlt","g":"Hülsenfrüchte","m":110,"c":1.2,"page":9,"proxy":"","orig":"Erbse grün, tiefgefroren","code":"G760200","p":4.9,"e":77,"s":0.01,"f":0.145,"b":5.3,"ca":32,"fe":1.825,"land":null,"water":null,"unit":"g","animal":false,"fat":0.7,"kh":10,"sugar":5.4,"vd":0,"b2":0.08,"fol":56,"b12":0,"na":4,"kal":186,"mg":28,"ph":118,"zn":0.95,"iod":4.2,"ala":0.073,"chol":0,"cys":0.05,"his":0.108,"ile":0.217,"leu":0.384,"lys":0.38,"met":0.048,"phe":0.241,"thr":0.235,"trp":0.048,"tyr":0.15,"vln":0.255,"aaSource":"Nährstoffdatenbank","rock":null,"prim":null,"vitc":25,"mono":0.054,"poly":0.433,"epa":0,"dha":0,"flags":{},"omegaMethod":["Logische Null","Logische Null"]},
{"id":38576,"n":"Erbsen, trocken","g":"Hülsenfrüchte","m":60,"c":2.3,"page":9,"proxy":"","orig":"Erbse reif","code":"G760400","p":23.023,"e":311,"s":0.06,"f":0.26,"b":22.03,"ca":59,"fe":5.624,"land":null,"water":null,"unit":"g","animal":false,"fat":1.44,"kh":40.5,"sugar":3.3,"vd":0,"b2":0.274,"fol":19,"b12":0,"na":24,"kal":987,"mg":63,"ph":313,"zn":2.808,"iod":6,"ala":0.16,"chol":0,"cys":0.273,"his":0.586,"ile":0.983,"leu":1.68,"lys":1.77,"met":0.195,"phe":1.15,"thr":0.813,"trp":0.159,"tyr":0.518,"vln":1.04,"aaSource":"Nährstoffdatenbank","rock":null,"prim":null,"vitc":1.6,"mono":0.11,"poly":0.8,"epa":0,"dha":0,"flags":{},"omegaMethod":["Logische Null","Logische Null"]},
{"id":38960,"n":"Erbsenmehl","g":"Hülsenfrüchte","m":30,"c":null,"page":null,"proxy":"","orig":"Erbsenmehl","code":"H710400","p":20.905,"e":280,"s":0.06,"f":0.13,"b":11.367,"ca":47,"fe":4.3,"land":null,"water":null,"unit":"g","animal":false,"fat":1.3,"kh":40.5,"sugar":3.3,"vd":0,"b2":0.274,"fol":19,"b12":0,"na":24,"kal":1030,"mg":96,"ph":417,"zn":2.5,"iod":6,"ala":0.085,"chol":0,"cys":0.272,"his":0.485,"ile":0.757,"leu":1.377,"lys":1.397,"met":0.175,"phe":0.951,"thr":0.815,"trp":0.136,"tyr":0.698,"vln":0.854,"aaSource":"Literatur","rock":null,"prim":null,"vitc":1.6,"mono":0.26,"poly":0.58,"epa":0,"dha":0,"flags":{},"omegaMethod":["Logische Null","Logische Null"]},
{"id":38570,"n":"Ackerbohnen, trocken","g":"Hülsenfrüchte","m":60,"c":null,"page":null,"proxy":"","orig":"Dicke Bohne reif","code":"H750100","p":27,"e":349,"s":0.032,"f":0.241,"b":15,"ca":103,"fe":6.7,"land":null,"water":null,"unit":"g","animal":false,"fat":1.53,"kh":46.7,"sugar":4.94,"vd":0,"b2":0.333,"fol":96,"b12":0,"na":13,"kal":1060,"mg":192,"ph":421,"zn":3.14,"iod":1.772,"ala":null,"chol":0,"cys":0.334,"his":0.664,"ile":1.05,"leu":1.96,"lys":1.67,"met":0.213,"phe":1.1,"thr":0.928,"trp":0.247,"tyr":0.827,"vln":1.16,"aaSource":"Nährstoffdatenbank","rock":null,"prim":null,"vitc":1.4,"mono":null,"poly":0,"epa":0,"dha":0,"flags":{},"omegaMethod":["Logische Null","Logische Null"]},
{"id":43318,"n":"Hummus","g":"Hülsenfrüchte","m":30,"c":null,"page":null,"proxy":"","orig":"Hummus/Kichererbsenmus","code":"H960000","p":5.9,"e":324,"s":0.98,"f":3.5,"b":5.9,"ca":58,"fe":1.7,"land":null,"water":null,"unit":"g","animal":false,"fat":28.5,"kh":8,"sugar":0.7,"vd":0,"b2":0.05,"fol":28,"b12":0,"na":392,"kal":190,"mg":65,"ph":155,"zn":1.2,"iod":1,"ala":0.1,"chol":0.05,"cys":0.1,"his":0.2,"ile":0.304,"leu":0.4,"lys":0.321,"met":0.122,"phe":0.294,"thr":0.222,"trp":0.08,"tyr":0.215,"vln":0,"aaSource":"Rezeptberechnung","rock":null,"prim":null,"vitc":1.4,"mono":14,"poly":9.5,"epa":0,"dha":0,"flags":{},"omegaMethod":["Rezeptberechnung","Rezeptberechnung"]},
{"id":38437,"n":"Erdnüsse, geröstet","g":"Nüsse, Saaten & Öl","m":25,"c":null,"page":null,"proxy":"","orig":"Erdnuss geröstet","code":"H110600","p":29,"e":620,"s":0.008,"f":7.7,"b":8.4,"ca":59.2,"fe":1.528,"land":null,"water":null,"unit":"g","animal":false,"fat":49.7,"kh":9.9,"sugar":4.9,"vd":0,"b2":0.14,"fol":77.5,"b12":0,"na":3,"kal":687,"mg":165.1,"ph":336.5,"zn":3.4,"iod":0,"ala":0.025,"chol":0,"cys":0.43,"his":0.71,"ile":1.23,"leu":2.03,"lys":1.1,"met":0.31,"phe":1.54,"thr":0.85,"trp":0.32,"tyr":1.19,"vln":1.45,"aaSource":"Nährstoffdatenbank","rock":null,"prim":null,"vitc":null,"mono":26.1,"poly":9.74,"epa":0,"dha":0,"flags":{"vitc":"<LOD or <LOQ"},"omegaMethod":["Logische Null","Logische Null"]},
{"id":38563,"n":"Mandeln","g":"Nüsse, Saaten & Öl","m":25,"c":null,"page":null,"proxy":"","orig":"Mandel süß","code":"H210100","p":22.333,"e":544,"s":0.00518,"f":4.01,"b":10,"ca":84.864,"fe":3.11033,"land":null,"water":null,"unit":"g","animal":false,"fat":46.6,"kh":3.87,"sugar":3.634,"vd":0,"b2":1.22,"fol":45,"b12":0,"na":2.07,"kal":676.427,"mg":217.984,"ph":554.8,"zn":3.15574,"iod":1.07549,"ala":0.04,"chol":0,"cys":0.38,"his":0.52,"ile":0.88,"leu":1.46,"lys":0.58,"met":0.27,"phe":1.16,"thr":0.61,"trp":0.17,"tyr":0.62,"vln":1.14,"aaSource":"Nährstoffdatenbank","rock":null,"prim":null,"vitc":1,"mono":29.51,"poly":10.3,"epa":0,"dha":0,"flags":{},"omegaMethod":["Logische Null","Logische Null"]},
{"id":38435,"n":"Walnusskerne","g":"Nüsse, Saaten & Öl","m":25,"c":null,"page":null,"proxy":"","orig":"Walnuss","code":"H120100","p":16.07,"e":721,"s":0,"f":6.516,"b":4.6,"ca":87.3,"fe":2.78,"land":null,"water":null,"unit":"g","animal":false,"fat":70.6,"kh":3,"sugar":2.68,"vd":0,"b2":0.13,"fol":72.8,"b12":null,"na":null,"kal":444,"mg":140,"ph":320,"zn":2.64,"iod":3,"ala":10.06,"chol":null,"cys":0.22,"his":0.37,"ile":0.57,"leu":1.06,"lys":0.41,"met":0.26,"phe":0.65,"thr":0.49,"trp":0.19,"tyr":0.47,"vln":0.7,"aaSource":"Analyse","rock":null,"prim":null,"vitc":null,"mono":11.653,"poly":51.648,"epa":null,"dha":null,"flags":{"b12":"<LOD","vitc":"<LOD","na":"<LOD","epa":"<LOD","dha":"<LOD","chol":"<LOD"},"omegaMethod":["Analyse","Analyse"]},
{"id":38565,"n":"Pistazien","g":"Nüsse, Saaten & Öl","m":25,"c":null,"page":null,"proxy":"","orig":"Pistazie","code":"H250100","p":20.802,"e":599,"s":0.7285,"f":6.139,"b":10.61,"ca":129,"fe":6.862,"land":null,"water":null,"unit":"g","animal":false,"fat":51.6,"kh":7.6,"sugar":6.62,"vd":0,"b2":0.2,"fol":58,"b12":0,"na":291.4,"kal":5.625,"mg":182.5,"ph":500,"zn":2.88,"iod":0,"ala":0.195,"chol":0.5,"cys":0.318,"his":0.46,"ile":0.811,"leu":1.437,"lys":0.99,"met":0.314,"phe":0.986,"thr":0.632,"trp":0.304,"tyr":0.568,"vln":1.123,"aaSource":"Musterberechnung","rock":null,"prim":null,"vitc":7,"mono":34.561,"poly":7.607,"epa":0,"dha":0,"flags":{},"omegaMethod":["Logische Null","Logische Null"]},
{"id":38232,"n":"Sonnenblumenkerne","g":"Nüsse, Saaten & Öl","m":25,"c":1.5,"page":16,"proxy":"","orig":"Sonnenblumenkern","code":"H430100","p":26.11,"e":564,"s":0,"f":4.75,"b":5.8,"ca":85.7,"fe":5.72,"land":0.5,"water":7000,"unit":"g","animal":false,"fat":47.6,"kh":4.8,"sugar":3.45,"vd":0,"b2":0.26,"fol":121,"b12":null,"na":null,"kal":784,"mg":336,"ph":688,"zn":5.76,"iod":4,"ala":0.055,"chol":null,"cys":0.45,"his":0.67,"ile":1.1,"leu":1.65,"lys":0.96,"met":0.55,"phe":1.25,"thr":0.93,"trp":0.36,"tyr":0.68,"vln":1.29,"aaSource":"Analyse","rock":70,"prim":2,"vitc":null,"mono":13.44,"poly":26.7,"epa":0,"dha":0,"flags":{"b12":"<LOD","vitc":"<LOD","na":"<LOD","chol":"<LOD"},"omegaMethod":["Logische Null","Logische Null"]},
{"id":38230,"n":"Leinsamen","g":"Nüsse, Saaten & Öl","m":10,"c":1.4,"page":9,"proxy":"","orig":"Leinsamen","code":"H410100","p":22.27,"e":470,"s":0.142,"f":3.597,"b":22.7,"ca":206,"fe":6.75,"land":null,"water":null,"unit":"g","animal":false,"fat":36.5,"kh":1.7,"sugar":1.21,"vd":0,"b2":0.15,"fol":73.3,"b12":null,"na":56.8,"kal":731,"mg":323,"ph":533,"zn":4.17,"iod":2,"ala":19.97,"chol":null,"cys":0.41,"his":0.5,"ile":0.92,"leu":1.31,"lys":0.88,"met":0.43,"phe":1.07,"thr":0.84,"trp":0.38,"tyr":0.57,"vln":1.11,"aaSource":"Analyse","rock":null,"prim":null,"vitc":null,"mono":7.141,"poly":25.367,"epa":null,"dha":null,"flags":{"b12":"<LOD","vitc":"<LOD","epa":"<LOD","dha":"<LOD","chol":"<LOD"},"omegaMethod":["Analyse","Analyse"]},
{"id":38559,"n":"Erdnussmus","g":"Nüsse, Saaten & Öl","m":30,"c":2,"page":15,"proxy":"Erdnussbutter","orig":"Erdnussmus","code":"H110800","p":29,"e":620,"s":0.008,"f":7.7,"b":8.4,"ca":59.2,"fe":1.528,"land":null,"water":null,"unit":"g","animal":false,"fat":49.7,"kh":9.9,"sugar":4.9,"vd":0,"b2":0.14,"fol":77.5,"b12":0,"na":3,"kal":687,"mg":165.1,"ph":336.5,"zn":3.4,"iod":0,"ala":0,"chol":0,"cys":0.3,"his":0.7,"ile":1,"leu":1.9,"lys":1,"met":0.3,"phe":1.5,"thr":0.8,"trp":0.3,"tyr":1.2,"vln":1.1,"aaSource":"Musterberechnung","rock":null,"prim":null,"vitc":0,"mono":26,"poly":9.7,"epa":0,"dha":0,"flags":{},"omegaMethod":["Logische Null","Logische Null"]},
{"id":38221,"n":"Haselnüsse","g":"Nüsse, Saaten & Öl","m":25,"c":null,"page":null,"proxy":"","orig":"Haselnuss","code":"H130100","p":16.25,"e":667,"s":0,"f":5.267,"b":7.6,"ca":149,"fe":3.43,"land":null,"water":null,"unit":"g","animal":false,"fat":63.3,"kh":4.2,"sugar":3.85,"vd":0,"b2":0.15,"fol":89.6,"b12":null,"na":null,"kal":745,"mg":163,"ph":288,"zn":2.08,"iod":1,"ala":0.057,"chol":null,"cys":0.31,"his":0.39,"ile":0.55,"leu":1.05,"lys":0.45,"met":0.2,"phe":0.68,"thr":0.46,"trp":0.2,"tyr":0.41,"vln":0.72,"aaSource":"Analyse","rock":null,"prim":null,"vitc":null,"mono":50.604,"poly":6.319,"epa":null,"dha":null,"flags":{"b12":"<LOD","vitc":"<LOD","na":"<LOD","epa":"<LOD","dha":"<LOD","chol":"<LOD"},"omegaMethod":["Analyse","Analyse"]},
{"id":38746,"n":"Rapsöl","g":"Nüsse, Saaten & Öl","m":10,"c":3.3,"page":16,"proxy":"Einwegglas","orig":"Rapsöl/Rüböl","code":"Q180000","p":0,"e":900,"s":0.00412,"f":7.2,"b":0,"ca":0.441701,"fe":0.115572,"land":2,"water":800,"unit":"g","animal":false,"fat":100,"kh":0,"sugar":0,"vd":0,"b2":0,"fol":0,"b12":0,"na":1.65,"kal":0.678015,"mg":0.445471,"ph":1.702,"zn":0.0401098,"iod":0.01,"ala":8.47,"chol":2.055,"cys":0,"his":0,"ile":0,"leu":0,"lys":0,"met":0,"phe":0,"thr":0,"trp":0,"tyr":0,"vln":0,"aaSource":"Musterberechnung","rock":150,"prim":5,"vitc":0,"mono":57.51,"poly":27.24,"epa":0,"dha":0,"flags":{},"omegaMethod":["Logische Null","Logische Null"]},
{"id":38263,"n":"Vollmilch, 3,5 %","g":"Milch & Ei","m":250,"c":1.4,"page":11,"proxy":"ESL-Vollmilch im Karton","orig":"Vollmilch frisch, 3,5 % Fett, pasteurisiert","code":"M111300","p":3.55,"e":62,"s":0.0872,"f":2.209,"b":0,"ca":117,"fe":0.018,"land":0.5,"water":2000,"unit":"g","animal":true,"fat":3.49,"kh":4.03,"sugar":4.03,"vd":0,"b2":0.138,"fol":4.5,"b12":0.37,"na":34.9,"kal":153.5,"mg":11.2,"ph":93,"zn":0.34,"iod":14,"ala":0.023052,"chol":13.9,"cys":null,"his":0.09,"ile":0.17,"leu":0.31,"lys":0.29,"met":0.08,"phe":0.16,"thr":0.14,"trp":0.049,"tyr":0.16,"vln":0.2,"aaSource":"Analyse","rock":20,"prim":2,"vitc":0.95572,"mono":0.777,"poly":0.068,"epa":0,"dha":0,"flags":{"cys":"<LOQ"},"omegaMethod":["Musterberechnung","Musterberechnung"]},
{"id":38596,"n":"Vollmilch, laktosefrei","g":"Milch & Ei","m":250,"c":1.4,"page":11,"proxy":"ESL-Vollmilch im Karton","orig":"Vollmilch 3,5 % Fett, laktosefrei, pasteurisiert","code":"M114300","p":3.55,"e":62,"s":0.0872,"f":2.39,"b":0,"ca":117,"fe":0.018,"land":null,"water":null,"unit":"g","animal":true,"fat":3.49,"kh":4.15,"sugar":4.15,"vd":0,"b2":0.138,"fol":4.5,"b12":0.37,"na":34.9,"kal":153.5,"mg":11.2,"ph":93,"zn":0.34,"iod":11.7,"ala":0.01,"chol":13.9,"cys":0.02,"his":0.09,"ile":0.17,"leu":0.31,"lys":0.29,"met":0.08,"phe":0.16,"thr":0.14,"trp":0.05,"tyr":0.16,"vln":0.2,"aaSource":"Musterberechnung","rock":null,"prim":null,"vitc":0.95572,"mono":0.87,"poly":0.12,"epa":0,"dha":0,"flags":{},"omegaMethod":["Musterberechnung","Musterberechnung"]},
{"id":38683,"n":"Skyr natur","g":"Milch & Ei","m":150,"c":null,"page":null,"proxy":"","orig":"Skyr, Frischkäse < 10 % Fett i. Tr.","code":"M710100","p":10.35,"e":64,"s":0.0832,"f":0.47,"b":0.18,"ca":127.5,"fe":0.041,"land":null,"water":null,"unit":"g","animal":true,"fat":0.84,"kh":3.19,"sugar":3.14,"vd":0,"b2":0.27,"fol":12.5,"b12":null,"na":33.3,"kal":141.5,"mg":11.3,"ph":152.5,"zn":0.46,"iod":20.35,"ala":0,"chol":5.2,"cys":0.082,"his":0.324,"ile":0.616,"leu":1.28,"lys":0.982,"met":0.296,"phe":0.612,"thr":0.528,"trp":0.156,"tyr":0.602,"vln":0.749,"aaSource":"Analyse","rock":null,"prim":null,"vitc":null,"mono":0.27,"poly":0.057,"epa":0,"dha":0,"flags":{"b12":"<LOQ","vitc":"<LOD"},"omegaMethod":["Analyse","Analyse"]},
{"id":38681,"n":"Körniger Frischkäse","g":"Milch & Ei","m":150,"c":null,"page":null,"proxy":"","orig":"Körniger Frischkäse < 10 % Fett i. Tr.","code":"M711100","p":11.8,"e":73,"s":0.5,"f":0.771,"b":0,"ca":100,"fe":0.07,"land":null,"water":null,"unit":"g","animal":true,"fat":1.2,"kh":3,"sugar":3,"vd":0,"b2":0.23,"fol":26,"b12":0.7,"na":200,"kal":120,"mg":10,"ph":170,"zn":0.5,"iod":14,"ala":0.01,"chol":3,"cys":0,"his":0.3,"ile":0.6,"leu":1.1,"lys":0.9,"met":0.3,"phe":0.6,"thr":0.4,"trp":0.2,"tyr":0.6,"vln":0.8,"aaSource":"Musterberechnung","rock":null,"prim":null,"vitc":4.205,"mono":0.273,"poly":0.034,"epa":null,"dha":null,"flags":{},"omegaMethod":["-","-"]},
{"id":38277,"n":"Gouda, 48 % i. Tr.","g":"Milch & Ei","m":30,"c":5.7,"page":11,"proxy":"Käse im Durchschnitt","orig":"Gouda 48 % Fett i. Tr.","code":"M402600","p":22.47,"e":379,"s":2.17,"f":22.53,"b":0,"ca":862.7,"fe":0.196,"land":1.5,"water":6000,"unit":"g","animal":true,"fat":31.58,"kh":0,"sugar":0,"vd":0.35,"b2":0.202,"fol":43.6,"b12":1.78,"na":868,"kal":100.1,"mg":31.1,"ph":557.7,"zn":3.59,"iod":11.8,"ala":0.181,"chol":50.35,"cys":0.11,"his":0.73,"ile":1.2,"leu":2.31,"lys":1.96,"met":0.61,"phe":1.27,"thr":0.88,"trp":0.31,"tyr":1.38,"vln":1.52,"aaSource":"Analyse","rock":60,"prim":8,"vitc":1.06,"mono":6.806,"poly":0.661,"epa":0,"dha":0,"flags":{},"omegaMethod":["Analyse","Analyse"]},
{"id":38002,"n":"Feta","g":"Milch & Ei","m":30,"c":7,"page":11,"proxy":"","orig":"Feta mind. 45 % Fett i. Tr.","code":"M012200","p":15.68,"e":284,"s":2.392,"f":16.06,"b":null,"ca":248,"fe":0.14,"land":null,"water":null,"unit":"g","animal":true,"fat":24.09,"kh":0,"sugar":0,"vd":0,"b2":0.43,"fol":21,"b12":0.44,"na":957,"kal":57,"mg":16.8,"ph":223,"zn":1.04,"iod":78,"ala":0.181,"chol":69.3,"cys":0.09,"his":0.48,"ile":0.82,"leu":1.66,"lys":1.37,"met":0.43,"phe":0.89,"thr":0.7,"trp":0.23,"tyr":0.87,"vln":1.15,"aaSource":"Analyse","rock":null,"prim":null,"vitc":null,"mono":5.07,"poly":1.089,"epa":17.0,"dha":12.0,"flags":{"b":"<LOD","vitc":"<LOD"},"omegaMethod":["Analyse","Analyse"]},
{"id":38141,"n":"Hühnerei, roh","g":"Milch & Ei","m":120,"c":3,"page":11,"proxy":"Ei, Schalenanteil unberücksichtigt","orig":"Hühnerei roh","code":"E111100","p":13.175,"e":135,"s":0.385,"f":2.437,"b":0,"ca":52,"fe":1.8,"land":3,"water":900,"unit":"g","animal":true,"fat":9,"kh":0.34,"sugar":0.34,"vd":1.8,"b2":0.5,"fol":76,"b12":2.7,"na":154,"kal":138,"mg":13,"ph":210,"zn":1.28,"iod":43.5,"ala":0.046,"chol":350,"cys":0.316,"his":0.3,"ile":0.774,"leu":1.128,"lys":0.847,"met":0.436,"phe":0.758,"thr":0.619,"trp":0.202,"tyr":0.53,"vln":0.954,"aaSource":"Aggregation","rock":10,"prim":6,"vitc":null,"mono":3.425,"poly":1.415,"epa":0,"dha":59.0,"flags":{"vitc":"<LOD or <LOQ"},"omegaMethod":["Literatur","Literatur"]},
{"id":38606,"n":"Joghurt, laktosefrei","g":"Milch & Ei","m":150,"c":1.7,"page":11,"proxy":"Naturjoghurt im Becher","orig":"Joghurt mind. 3,5 % Fett, laktosefrei","code":"M1E3300","p":3.98,"e":68,"s":0.1,"f":2.27,"b":0,"ca":110.5,"fe":0.022,"land":null,"water":null,"unit":"g","animal":true,"fat":3.46,"kh":4.36,"sugar":4.36,"vd":0,"b2":0.186,"fol":6.4,"b12":0.208,"na":40,"kal":172.5,"mg":11.2,"ph":106.4,"zn":0.39,"iod":3.5,"ala":0.02,"chol":8.98,"cys":0.03,"his":0.11,"ile":0.21,"leu":0.39,"lys":0.34,"met":0.1,"phe":0.19,"thr":0.17,"trp":0.06,"tyr":0.18,"vln":0.25,"aaSource":"Musterberechnung","rock":null,"prim":null,"vitc":0,"mono":0.87,"poly":0.11,"epa":0,"dha":0,"flags":{},"omegaMethod":["Musterberechnung","Musterberechnung"]},
{"id":38605,"n":"Joghurt mit Magermilchpulver","g":"Milch & Ei","m":150,"c":1.7,"page":11,"proxy":"Naturjoghurt im Becher","orig":"Joghurt mind. 3,5 % Fett, mit Magermilchpulverzusatz","code":"M148300","p":4.2,"e":74,"s":0.15,"f":1.8,"b":0,"ca":160,"fe":0.06,"land":null,"water":null,"unit":"g","animal":true,"fat":3.5,"kh":5.8,"sugar":5.8,"vd":0.07,"b2":0.22,"fol":13,"b12":0.6,"na":60,"kal":200,"mg":15,"ph":130,"zn":0.46,"iod":9.5,"ala":null,"chol":13,"cys":0.035,"his":0.118,"ile":0.26,"leu":0.41,"lys":0.32,"met":0.11,"phe":0.204,"thr":0.21,"trp":0.06,"tyr":0.194,"vln":0.26,"aaSource":"Musterberechnung, Nährstoffdatenbank","rock":null,"prim":null,"vitc":1,"mono":1.1,"poly":0.14,"epa":null,"dha":null,"flags":{},"omegaMethod":["-","-"]},
{"id":38917,"n":"Bulgur, trocken","g":"Getreide & Brot","m":75,"c":0.6,"page":15,"proxy":"","orig":"Bulgur (Hartweizen) roh","code":"C119100","p":12.4,"e":353,"s":0.028,"f":0.28,"b":6.7,"ca":32,"fe":1.1,"land":null,"water":null,"unit":"g","animal":false,"fat":2,"kh":68,"sugar":1.9,"vd":0,"b2":0.09,"fol":27,"b12":0,"na":11,"kal":382,"mg":124,"ph":291,"zn":1.38,"iod":null,"ala":0.05,"chol":0,"cys":0.285,"his":0.285,"ile":0.455,"leu":0.83,"lys":0.339,"met":0.19,"phe":0.58,"thr":0.354,"trp":0.19,"tyr":0.358,"vln":0.554,"aaSource":"Nährstoffdatenbank","rock":null,"prim":null,"vitc":0,"mono":0.27,"poly":0.86,"epa":0,"dha":0,"flags":{},"omegaMethod":["Logische Null","Logische Null"]},
{"id":38110,"n":"Roggenvollkornbrot","g":"Getreide & Brot","m":60,"c":0.6,"page":15,"proxy":"Mischbrot","orig":"Roggenvollkornbrot","code":"B121000","p":6.04,"e":193,"s":1.1012,"f":0.187,"b":9.62,"ca":25.5,"fe":1.61,"land":0.3,"water":600,"unit":"g","animal":false,"fat":1.81,"kh":32.49,"sugar":4.58,"vd":0,"b2":0.082,"fol":16.7,"b12":null,"na":440.5,"kal":255.5,"mg":55.7,"ph":257.5,"zn":1.35,"iod":null,"ala":0.111,"chol":null,"cys":0.12,"his":0.12,"ile":0.18,"leu":0.32,"lys":0.17,"met":0.08,"phe":0.25,"thr":0.18,"trp":0.0562,"tyr":0.11,"vln":0.25,"aaSource":"Analyse","rock":30,"prim":2,"vitc":null,"mono":0.552,"poly":0.564,"epa":0,"dha":1.2,"flags":{"b12":"<LOQ","vitc":"<LOD","chol":"TR"},"omegaMethod":["Analyse","Analyse"]},
{"id":37922,"n":"Vollkornnudeln, trocken","g":"Getreide & Brot","m":75,"c":0.7,"page":15,"proxy":"Nudeln allgemein","orig":"Vollkornteigwaren eifrei, roh","code":"E510000","p":14.3,"e":356,"s":0.01,"f":0.429,"b":10.2,"ca":36,"fe":3.4,"land":0.4,"water":600,"unit":"g","animal":false,"fat":2.93,"kh":62.9,"sugar":2.8,"vd":0,"b2":0.14,"fol":50,"b12":0,"na":4,"kal":453,"mg":116,"ph":360,"zn":2.9,"iod":null,"ala":0.07,"chol":0,"cys":0.3,"his":0.3,"ile":0.5,"leu":1,"lys":0.3,"met":0.2,"phe":0.7,"thr":0.4,"trp":0.192,"tyr":0.4,"vln":0.6,"aaSource":"Musterberechnung, Nährstoffdatenbank","rock":40,"prim":2,"vitc":0,"mono":0.268,"poly":1.13,"epa":0,"dha":0,"flags":{},"omegaMethod":["Logische Null","Logische Null"]},
{"id":37919,"n":"Reis, weiß, trocken","g":"Getreide & Brot","m":75,"c":3.1,"page":16,"proxy":"","orig":"Reis poliert, roh","code":"C352000","p":7.931,"e":351,"s":0.03942,"f":0.13,"b":2.5,"ca":5,"fe":0.29149,"land":0.7,"water":60000,"unit":"g","animal":false,"fat":0.62,"kh":77.1,"sugar":0.28,"vd":0,"b2":0.005,"fol":11.3,"b12":0,"na":15.77,"kal":106.62,"mg":40.48,"ph":113.52,"zn":3.03311,"iod":6.19,"ala":0.012,"chol":0,"cys":0.11,"his":0.17,"ile":0.34,"leu":0.66,"lys":0.29,"met":0.17,"phe":0.39,"thr":0.28,"trp":0.09,"tyr":0.26,"vln":0.49,"aaSource":"Nährstoffdatenbank","rock":30,"prim":5,"vitc":null,"mono":0.225,"poly":0.232,"epa":0,"dha":0,"flags":{"vitc":"<LOD or <LOQ"},"omegaMethod":["Logische Null","Logische Null"]},
{"id":39608,"n":"Dinkelvollkornbrötchen","g":"Getreide & Brot","m":60,"c":null,"page":null,"proxy":"","orig":"Dinkelvollkornbrötchen","code":"B491000","p":10.8,"e":285,"s":1.47,"f":0.937,"b":8.16,"ca":45,"fe":2.8,"land":null,"water":null,"unit":"g","animal":false,"fat":3.63,"kh":48,"sugar":1.6,"vd":0,"b2":0.1,"fol":27,"b12":0,"na":588,"kal":204,"mg":85,"ph":260,"zn":2.5,"iod":1,"ala":0.099,"chol":0,"cys":0.2,"his":0.3,"ile":0.4,"leu":0.7,"lys":0.3,"met":0.173,"phe":0.5,"thr":0.3,"trp":0.135,"tyr":0.3,"vln":0.4,"aaSource":"Reskalierung","rock":null,"prim":null,"vitc":0.005,"mono":1.125,"poly":1.017,"epa":0,"dha":0,"flags":{},"omegaMethod":["Reskalierung","Reskalierung"]},
{"id":38433,"n":"Spinat","g":"Obst & Gemüse","m":110,"c":0.2,"page":10,"proxy":"","orig":"Spinat roh","code":"G211100","p":2.067,"e":18,"s":0.125,"f":0.03,"b":1.8,"ca":81,"fe":2.1,"land":null,"water":null,"unit":"g","animal":false,"fat":0.3,"kh":0.93,"sugar":0.75,"vd":0,"b2":0.135,"fol":152,"b12":0,"na":50,"kal":573,"mg":68,"ph":45.769,"zn":0.72,"iod":4,"ala":0.134,"chol":0,"cys":0.038,"his":0.053,"ile":0.12,"leu":0.19,"lys":0.16,"met":0.043,"phe":0.11,"thr":0.11,"trp":0.041,"tyr":0.08,"vln":0.14,"aaSource":"Nährstoffdatenbank","rock":null,"prim":null,"vitc":56.988,"mono":0.015,"poly":0.162,"epa":0,"dha":0,"flags":{},"omegaMethod":["Logische Null","Logische Null"]},
{"id":38256,"n":"Champignons","g":"Obst & Gemüse","m":110,"c":1.3,"page":9,"proxy":"","orig":"Champignon roh","code":"K701100","p":3.66,"e":28,"s":0.10332,"f":0.0482,"b":1.9,"ca":6,"fe":1.3,"land":null,"water":null,"unit":"g","animal":false,"fat":0.274,"kh":2.9,"sugar":0.2,"vd":0.4,"b2":0.284,"fol":27,"b12":null,"na":41.33,"kal":245,"mg":13,"ph":88.31,"zn":0.51,"iod":6.79,"ala":null,"chol":0,"cys":0.014,"his":0.057,"ile":0.11,"leu":0.12,"lys":0.17,"met":0.023,"phe":0.074,"thr":0.087,"trp":0.024,"tyr":0.066,"vln":0.09,"aaSource":"Nährstoffdatenbank","rock":null,"prim":null,"vitc":1,"mono":0.00606,"poly":0.13702,"epa":0,"dha":0,"flags":{},"omegaMethod":["Logische Null","Logische Null"]},
{"id":38147,"n":"Apfel","g":"Obst & Gemüse","m":150,"c":0.3,"page":8,"proxy":"","orig":"Apfel roh","code":"F110100","p":0.424,"e":58,"s":0.002,"f":0.201,"b":2.275,"ca":5,"fe":0.1,"land":0.1,"water":1500,"unit":"g","animal":false,"fat":0.5,"kh":11.7,"sugar":10.487,"vd":0,"b2":0.04,"fol":5,"b12":0,"na":1,"kal":111,"mg":5,"ph":10.53,"zn":0.03,"iod":2,"ala":0.044,"chol":0,"cys":0.001,"his":0.006,"ile":0.01,"leu":0.016,"lys":0.015,"met":0.003,"phe":0.009,"thr":0.008,"trp":0.002,"tyr":0.005,"vln":0.012,"aaSource":"Nährstoffdatenbank","rock":1,"prim":0.8,"vitc":10.16,"mono":0.022,"poly":0.244,"epa":0,"dha":0,"flags":{},"omegaMethod":["Logische Null","Logische Null"]},
{"id":38192,"n":"Brokkoli","g":"Obst & Gemüse","m":110,"c":0.3,"page":9,"proxy":"","orig":"Broccoli roh","code":"G312100","p":3.622,"e":35,"s":0.065,"f":0.1189,"b":3,"ca":43,"fe":0.978,"land":null,"water":null,"unit":"g","animal":false,"fat":0.5967,"kh":2.3,"sugar":1.38,"vd":0,"b2":0.12,"fol":89,"b12":0,"na":26,"kal":396,"mg":27,"ph":45.31,"zn":0.66,"iod":2,"ala":0.1774,"chol":0,"cys":null,"his":0.063,"ile":0.13,"leu":0.16,"lys":0.15,"met":0.05,"phe":0.12,"thr":0.12,"trp":0.037,"tyr":null,"vln":0.17,"aaSource":"-, Nährstoffdatenbank","rock":null,"prim":null,"vitc":80.95,"mono":0.0375,"poly":0.2588,"epa":0,"dha":0,"flags":{},"omegaMethod":["Logische Null","Logische Null"]},
{"id":38211,"n":"Möhren","g":"Obst & Gemüse","m":110,"c":0.1,"page":9,"proxy":"","orig":"Karotte/Möhre, roh","code":"G620100","p":0.84,"e":40,"s":0.0568,"f":0.093,"b":2.9,"ca":21.1,"fe":0.3553,"land":null,"water":null,"unit":"g","animal":false,"fat":0.4,"kh":6.471,"sugar":6.37,"vd":0,"b2":0.014,"fol":22,"b12":0,"na":22.7,"kal":355.1,"mg":12,"ph":35.9,"zn":0.25581,"iod":3.1,"ala":0.00517,"chol":0,"cys":0.013,"his":0.015,"ile":0.043,"leu":0.042,"lys":0.047,"met":0.008,"phe":0.031,"thr":0.036,"trp":0.01,"tyr":0.016,"vln":0.04,"aaSource":"Nährstoffdatenbank","rock":null,"prim":null,"vitc":3.22,"mono":0.1037,"poly":0.0749,"epa":0,"dha":0,"flags":{},"omegaMethod":["Literatur","Literatur"]},
{"id":37929,"n":"Paprika, rot","g":"Obst & Gemüse","m":110,"c":0.6,"page":9,"proxy":"","orig":"Gemüsepaprika rot, roh","code":"G543100","p":1.025,"e":36,"s":0.00312,"f":0.0323,"b":2.2,"ca":8,"fe":0.377,"land":null,"water":null,"unit":"g","animal":false,"fat":0.2,"kh":6.19,"sugar":6.19,"vd":0,"b2":0.06,"fol":54,"b12":0,"na":1.25,"kal":211,"mg":14.12,"ph":22.93,"zn":0.187,"iod":3,"ala":0.0244,"chol":0,"cys":0.021,"his":0.022,"ile":0.036,"leu":0.058,"lys":0.049,"met":0.013,"phe":0.034,"thr":0.041,"trp":0.014,"tyr":0.023,"vln":0.046,"aaSource":"Musterberechnung","rock":null,"prim":null,"vitc":159.81,"mono":0.0025,"poly":0.1065,"epa":0,"dha":0,"flags":{},"omegaMethod":["Logische Null","Logische Null"]},
{"id":38587,"n":"Kartoffeln, mit Schale","g":"Obst & Gemüse","m":250,"c":0.2,"page":9,"proxy":"","orig":"Kartoffel ungeschält, roh","code":"K120100","p":2.05,"e":86,"s":0.02,"f":0.034,"b":1.42,"ca":4,"fe":0.55,"land":0.1,"water":100,"unit":"g","animal":false,"fat":0.1,"kh":18.46,"sugar":1.46,"vd":0,"b2":0.0066,"fol":14,"b12":0,"na":10,"kal":463,"mg":18,"ph":31.3,"zn":0.2,"iod":3.4,"ala":0.003,"chol":0,"cys":0.024,"his":0.035,"ile":0.066,"leu":0.098,"lys":0.107,"met":0.032,"phe":0.081,"thr":0.067,"trp":0.021,"tyr":0.048,"vln":0.103,"aaSource":"Nährstoffdatenbank","rock":6,"prim":2,"vitc":18.76,"mono":0.016,"poly":0.013,"epa":0,"dha":0,"flags":{},"omegaMethod":["Logische Null","Logische Null"]},
{"id":38205,"n":"Tomaten","g":"Obst & Gemüse","m":110,"c":0.8,"page":10,"proxy":"","orig":"Tomate roh","code":"G561100","p":0.95,"e":22,"s":0.01,"f":0.0216,"b":1.3,"ca":10,"fe":0.2,"land":0.1,"water":1000,"unit":"g","animal":false,"fat":0.11,"kh":3.25,"sugar":3.25,"vd":0,"b2":0.015,"fol":26,"b12":0,"na":4,"kal":239,"mg":12,"ph":21.721,"zn":0.14,"iod":2,"ala":0.00819,"chol":0,"cys":0.001,"his":0.013,"ile":0.023,"leu":0.03,"lys":0.029,"met":0.007,"phe":0.024,"thr":0.023,"trp":0.006,"tyr":0.012,"vln":0.023,"aaSource":"Nährstoffdatenbank","rock":2,"prim":1.5,"vitc":24.76,"mono":0.0106,"poly":0.0441,"epa":0,"dha":0,"flags":{},"omegaMethod":["Logische Null","Logische Null"]},
{"id":1,"n":"Taifun Räuchertofu Klassik","g":"Soja & Seitan","m":120,"p":19,"e":163,"s":1.7,"f":1.4,"b":null,"url":"https://www.taifun-tofu.de/de/produkte/raeuchertofu-klassik","c":1,"page":14,"proxy":"Tofu allgemein","ca":null,"fe":null,"land":null,"water":null,"unit":"g","animal":false,"rock":null,"prim":null,"fat":8.7,"kh":1.8},
{"id":2,"n":"Billie Green Salami Baguette-Style","g":"Aufschnitt","m":30,"p":32,"e":258,"s":3,"f":8.7,"b":2,"url":"https://billie-green.com/de/produkte/vegane-salami-baguette-style","c":null,"page":null,"proxy":"","ca":null,"fe":null,"land":null,"water":null,"unit":"g","animal":false,"rock":null,"prim":null,"fat":10,"kh":8.5,"sugar":3.4},
{"id":3,"n":"EDEKA Bio Linsenwaffeln","g":"Snacks","m":25,"p":25,"e":378,"s":0.52,"f":0.4,"b":null,"url":"https://www.edeka.de/sortiment/4311501004920/","c":null,"page":null,"proxy":"","ca":null,"fe":null,"land":null,"water":null,"unit":"g","animal":false,"rock":null,"prim":null,"fat":2.2,"kh":59,"sugar":2.4},
{"id":4,"n":"Seeberger Fava-Mix","g":"Snacks","m":25,"p":25,"e":487,"s":1.1,"f":2.7,"b":null,"url":"https://www.rewe.de/shop/p/seeberger-crunchy-fava-snack-gesalzen-vegan-125g/8888910","c":null,"page":null,"proxy":"","ca":null,"fe":null,"land":null,"water":null,"unit":"g","animal":false,"rock":null,"prim":null,"fat":27,"kh":30,"sugar":2.6},
{"id":5,"n":"KoRo Favabohnen Jalapeño","g":"Snacks","m":25,"p":23,"e":467,"s":1.3,"f":1.8,"b":11,"url":"https://www.korodrogerie.de/geroestete-favabohnen-jalapeno-500-g","c":null,"page":null,"proxy":"","ca":null,"fe":null,"land":null,"water":null,"unit":"g","animal":false,"rock":null,"prim":null,"fat":22,"kh":50,"sugar":4},
{"id":6,"n":"Tempeh","g":"Soja & Seitan","m":120,"p":20.29,"e":192,"s":0.0225,"f":2.539,"b":6.2,"url":"https://fdc.nal.usda.gov/download-datasets/","c":0.7,"page":14,"proxy":"","ca":111,"fe":2.7,"land":null,"water":null,"unit":"g","animal":false,"rock":null,"prim":null,"orig":"Tempeh aus Sojabohnen, natur","fat":10.8,"kh":null,"sugar":null,"vd":0,"b2":0.358,"fol":24,"b12":0.08,"na":9,"kal":412,"mg":81,"ph":266,"zn":1.14,"iod":null,"ala":null,"chol":0,"his":0.466,"ile":0.88,"leu":1.43,"lys":0.908,"met":0.175,"cys":0.193,"phe":0.893,"tyr":0.664,"thr":0.796,"trp":0.194,"vln":0.92,"aaSource":"USDA SR Legacy 174272 · Cystin im Feld Cystein","vitc":0,"mono":3.205,"poly":4.3,"epa":null,"dha":null},
{"id":7,"n":"Taifun Tofu natur","g":"Soja & Seitan","m":120,"p":15,"e":131,"s":0.02,"f":1.4,"b":null,"url":"https://www.taifun-tofu.de/de/produkte/tofu-natur","c":1,"page":14,"proxy":"Tofu allgemein","ca":null,"fe":null,"land":null,"water":null,"unit":"g","animal":false,"rock":null,"prim":null,"fat":7.6},
{"id":8,"n":"Linsenpasta · dmBio, trocken","g":"Getreide & Brot","m":75,"p":26,"e":334,"s":null,"f":0.4,"b":6.5,"url":"https://www.dm.de/p/d/1517830/dmbio-nudeln-fusilli-aus-roten-linsen","c":null,"page":null,"proxy":"","ca":null,"fe":null,"land":null,"water":null,"unit":"g","animal":false,"rock":null,"prim":null,"fat":1.7,"kh":50,"sugar":2.3},
{"id":9,"n":"Seitanaufschnitt · Wheaty Seitami","g":"Aufschnitt","m":30,"p":30,"e":250,"s":1.9,"f":1.2,"b":4.7,"url":"https://www.wheaty.de/produkt/vegane-salami/","c":null,"page":null,"proxy":"","ca":null,"fe":null,"land":null,"water":null,"unit":"g","animal":false,"rock":null,"prim":null,"fat":11,"kh":5.4,"sugar":2.2},
{"id":10,"n":"KoRo Kichererbsen, geröstet","g":"Snacks","m":25,"p":19,"e":428,"s":1.5,"f":1.9,"b":16,"url":"https://www.korodrogerie.de/kichererbsen-geroestet-und-gesalzen-1-kg","c":null,"page":null,"proxy":"","ca":null,"fe":null,"land":null,"water":null,"unit":"g","animal":false,"rock":null,"prim":null,"fat":16,"kh":44,"sugar":3.7},
{"id":11,"n":"KoRo schwarze Sojabohnen, geröstet","g":"Snacks","m":25,"p":47,"e":419,"s":1.3,"f":2,"b":10,"url":"https://www.korodrogerie.de/geroestete-und-gesalzene-schwarze-sojabohnen-750-g","c":null,"page":null,"proxy":"","ca":null,"fe":null,"land":null,"water":null,"unit":"g","animal":false,"rock":null,"prim":null,"fat":14,"kh":22,"sugar":1},
{"id":12,"n":"Bohnenaufstrich · Nabio Bayerische Art","g":"Hülsenfrüchte","m":30,"p":4.1,"e":177,"s":1.6,"f":1.6,"b":3.9,"url":"https://www.rewe.de/shop/p/nabio-bio-aufstrich-bayerische-art-vegan-135g/9963469","c":null,"page":null,"proxy":"","ca":null,"fe":null,"land":null,"water":null,"unit":"g","animal":false,"rock":null,"prim":null,"fat":13,"kh":7.7,"sugar":1.8},
{"id":13,"n":"Erbsendrink · vly Ungesüsst","g":"Pflanzliche Alternativen","m":250,"p":2.4,"e":37,"s":0.14,"f":0.3,"b":2.1,"url":"https://www.vlyfoods.com/products/ungesuesst","c":null,"page":null,"proxy":"","ca":120,"fe":null,"land":null,"water":null,"unit":"ml","animal":false,"rock":null,"prim":null,"fat":2.5,"kh":0.2,"sugar":0,"mono":1.4,"poly":0.8,"vd":1.5,"b12":1.5},
{"id":14,"n":"Alpro Skyr-Alternative ohne Zucker","g":"Pflanzliche Alternativen","m":150,"p":5.8,"e":60,"s":0.33,"f":0.6,"b":1.3,"url":"https://www.alpro.com/de-de/products/plant-based-alternative-to-yogurt/skyr-style-unsweetened-400g","c":null,"page":null,"proxy":"","ca":120,"fe":null,"land":null,"water":null,"unit":"g","animal":false,"rock":null,"prim":null,"fat":3.4,"kh":0,"sugar":0},
{"id":15,"n":"Violife Würzig, Kokosölbasis","g":"Pflanzliche Alternativen","m":30,"p":5.2,"e":332,"s":2.7,"f":22,"b":null,"url":"https://www.violife.com/de-de/unsere-produkte/wuerzig-scheiben","c":2,"page":11,"proxy":"Käsealternative auf Kokosfettbasis","ca":510,"fe":null,"land":null,"water":null,"unit":"g","animal":false,"rock":null,"prim":null,"fat":26,"kh":18,"sugar":1.8,"b12":2.5},
{"id":16,"n":"Erbsenproteinisolat · nu3","g":"Proteinpulver","m":25,"p":79.2,"e":410,"s":2.7,"f":2,"b":1.3,"url":"https://www.shop-apotheke.com/fitness/8101157/nu3-premium-vegan-protein-erbse.htm","c":null,"page":null,"proxy":"","ca":null,"fe":null,"land":null,"water":null,"unit":"g","animal":false,"rock":null,"prim":null,"fat":9.9,"kh":0.5,"sugar":0.5},
{"id":17,"n":"Sojaproteinisolat · Bulk, aromatisiert","g":"Proteinpulver","m":25,"p":84,"e":357,"s":2.75,"f":0.3,"b":2.4,"url":"https://www.bulk.com/de/products/soja-protein-isolat-90-de/bpb-spi9-0000?o=MTc5LTI1LDE3OC02OTI%3D","c":null,"page":null,"proxy":"","ca":null,"fe":null,"land":null,"water":null,"unit":"g","animal":false,"rock":null,"prim":null,"fat":0.8,"kh":2.6,"sugar":0.7},
{"id":18,"n":"Molkenprotein · Naduria, neutral","g":"Proteinpulver","m":25,"p":76,"e":382,"s":0.33,"f":3.2,"b":null,"url":"https://naduria.de/products/bio-whey-protein-neutral-300g","c":null,"page":null,"proxy":"","ca":545,"fe":null,"land":null,"water":null,"unit":"g","animal":true,"rock":null,"prim":null,"fat":5.2,"kh":7.9,"sugar":7.9,"aaSource":"Naduria · Bio Whey Protein Neutral, 300 g","his":1.3,"ile":4.6,"leu":8.1,"lys":7.1,"met":1.6,"cys":1.8,"phe":2.5,"tyr":2.2,"thr":4.9,"trp":1.4,"vln":4.3},
{"id":19,"n":"Dinkelvollkornbrot · Mestemacher","g":"Getreide & Brot","m":60,"p":7.8,"e":191,"s":0.83,"f":0.3,"b":8.7,"url":"https://www.mestemacher-gmbh.com/product/bio-dinkel-brot/","c":0.6,"page":15,"proxy":"Mischbrot","ca":null,"fe":null,"land":0.3,"water":600,"unit":"g","animal":false,"rock":30,"prim":2,"fat":1.5,"kh":32.1,"sugar":1.5},
{"id":20,"n":"Frischkäse · Almette Natur","g":"Milch & Ei","m":30,"p":5.6,"e":263,"s":0.68,"f":17,"b":null,"url":"https://www.almette.de/produkt/almette-natur/","c":5.5,"page":11,"proxy":"Frischkäse allgemein","ca":null,"fe":null,"land":null,"water":null,"unit":"g","animal":true,"rock":null,"prim":null,"fat":25,"kh":3,"sugar":3},
{"id":21,"n":"Weiße Bohnen · d’aucy, Dose","g":"Hülsenfrüchte","m":125,"p":6.2,"e":90,"s":0.45,"f":0.1,"b":5.5,"url":"https://daucy.de/sortiment/weisse-bohnen","c":null,"page":null,"proxy":"","ca":null,"fe":null,"land":null,"water":null,"unit":"g","animal":false,"rock":null,"prim":null,"fat":0.7,"kh":12,"sugar":0.6},
{"id":41981,"orig":"Rind Hackfleisch, roh","code":"U010100","e":224,"p":19.102,"fat":16.39,"kh":0,"b":0,"vd":0.59,"b2":0.22,"fol":2,"b12":4.3,"s":0.145,"na":58,"kal":305,"ca":25.6,"mg":18.8,"ph":157,"fe":1.85,"zn":4.167,"iod":4.273,"sugar":0,"f":7.395,"ala":0.015932,"chol":61,"cys":0.244,"his":0.708,"ile":1.065,"leu":1.674,"lys":1.975,"met":0.57,"phe":0.905,"thr":0.991,"trp":0.248,"tyr":0.763,"vln":1.131,"aaSource":"Rezeptberechnung","n":"Rinderhack, roh","g":"Fleisch","m":120,"c":9.2,"page":13,"proxy":"","land":5,"water":15000,"unit":"g","animal":true,"rock":50,"prim":6,"cut":0,"prep":"Roh","vitc":0,"mono":7.657,"poly":0.396,"epa":null,"dha":null,"flags":{},"omegaMethod":["-","-"]},
{"id":45117,"orig":"Rind Hackfleisch, gebraten ohne Fett (Pfanne)","code":"U010182","e":303,"p":26.577,"fat":21.853,"kh":0,"b":0,"vd":0.6,"b2":0.287,"fol":2,"b12":4.4,"s":0.148,"na":59,"kal":309,"ca":33.4,"mg":20.4,"ph":177,"fe":2.628,"zn":6.039,"iod":4.025,"sugar":0,"f":9.86,"ala":0.021243,"chol":88,"cys":0.339,"his":0.985,"ile":1.482,"leu":2.329,"lys":2.748,"met":0.793,"phe":1.259,"thr":1.379,"trp":0.345,"tyr":1.062,"vln":1.574,"aaSource":"Rezeptberechnung","n":"Rinderhack · Pfanne","g":"Fleisch","m":90,"c":null,"page":null,"proxy":"","land":null,"water":null,"unit":"g","animal":true,"rock":null,"prim":null,"cut":0,"prep":"Pfanne","vitc":0,"mono":10.209,"poly":0.528,"epa":null,"dha":null,"flags":{},"omegaMethod":["-","-"]},
{"id":44480,"orig":"Rind Hackfleisch, gegrillt","code":"U011172","e":303,"p":26.197,"fat":22.009,"kh":0,"b":0,"vd":0.65,"b2":0.299,"fol":2,"b12":4.9,"s":0.175,"na":70,"kal":370,"ca":36.6,"mg":22.8,"ph":202,"fe":2.511,"zn":5.953,"iod":4.883,"sugar":0,"f":9.931,"ala":0.021394,"chol":87,"cys":0.335,"his":0.971,"ile":1.461,"leu":2.296,"lys":2.709,"met":0.782,"phe":1.241,"thr":1.359,"trp":0.34,"tyr":1.046,"vln":1.551,"aaSource":"Rezeptberechnung","n":"Rinderhack · Grill","g":"Fleisch","m":95,"c":null,"page":null,"proxy":"","land":null,"water":null,"unit":"g","animal":true,"rock":null,"prim":null,"cut":0,"prep":"Grill","vitc":0,"mono":10.282,"poly":0.532,"epa":null,"dha":null,"flags":{},"omegaMethod":["-","-"]},
{"id":43896,"orig":"Rind/Schwein, Hackfleisch gemischt, roh","code":"U050100","e":236,"p":18.8,"fat":17.83,"kh":0,"b":0,"vd":0.56,"b2":0.2,"fol":2,"b12":3.3,"s":0.142,"na":57,"kal":303,"ca":20.2,"mg":18.5,"ph":154,"fe":1.53,"zn":3.576,"iod":3.205,"sugar":0,"f":7.392,"ala":0.045,"chol":60,"cys":0.238,"his":0.721,"ile":1.019,"leu":1.62,"lys":1.873,"met":0.565,"phe":0.871,"thr":0.972,"trp":0.242,"tyr":0.744,"vln":1.081,"aaSource":"Rezeptberechnung","n":"Hackfleisch, Rind & Schwein, roh","g":"Fleisch","m":120,"c":6.9,"page":13,"proxy":"Modell aus 50 % Rinderhack und 50 % Schweinefleisch","land":null,"water":null,"unit":"g","animal":true,"rock":null,"prim":null,"cut":1,"prep":"Roh","vitc":0,"mono":7.842,"poly":0.911,"epa":7.7,"dha":0.7,"flags":{},"omegaMethod":["Rezeptberechnung","Rezeptberechnung"]},
{"id":46093,"orig":"Rind/Schwein, Hackfleisch gemischt, gebraten ohne Fett (Pfanne)","code":"U050182","e":333,"p":27.09,"fat":24.91,"kh":0,"b":0,"vd":0.74,"b2":0.28,"fol":2,"b12":4.4,"s":0.188,"na":75,"kal":379,"ca":29.7,"mg":27.2,"ph":215,"fe":2.25,"zn":5.259,"iod":3.771,"sugar":0,"f":10.328,"ala":0.063,"chol":88,"cys":0.343,"his":1.039,"ile":1.469,"leu":2.335,"lys":2.699,"met":0.814,"phe":1.255,"thr":1.401,"trp":0.349,"tyr":1.072,"vln":1.558,"aaSource":"Rezeptberechnung","n":"Hackfleisch, Rind & Schwein · Pfanne","g":"Fleisch","m":90,"c":null,"page":null,"proxy":"","land":null,"water":null,"unit":"g","animal":true,"rock":null,"prim":null,"cut":1,"prep":"Pfanne","vitc":0,"mono":10.956,"poly":1.272,"epa":10.8,"dha":1.0,"flags":{},"omegaMethod":["Rezeptberechnung","Rezeptberechnung"]},
{"id":39213,"orig":"Rind Steak (Rücken) roh","code":"U131100","e":130,"p":22.45,"fat":4.45,"kh":0,"b":0,"vd":0.4,"b2":0.16,"fol":10,"b12":2.84,"s":0.138,"na":55,"kal":356.12,"ca":3.191,"mg":23.03,"ph":157,"fe":1.992,"zn":4.081,"iod":2.7,"sugar":0,"f":2.003,"ala":0.043,"chol":48.5,"cys":0.301,"his":0.86,"ile":1.291,"leu":2.099,"lys":2.171,"met":0.64,"phe":1.06,"thr":1.17,"trp":0.29,"tyr":0.86,"vln":1.41,"aaSource":"Musterberechnung","n":"Rindersteak, Rücken, roh","g":"Fleisch","m":120,"c":13.6,"page":13,"proxy":"Rindfleisch im Durchschnitt, kein spezieller Rückenwert","land":7,"water":20000,"unit":"g","animal":true,"rock":70,"prim":8,"cut":2,"prep":"Roh","vitc":0,"mono":1.937,"poly":0.205,"epa":null,"dha":null,"flags":{},"omegaMethod":["-","-"]},
{"id":41307,"orig":"Rind Steak (Rücken) gebraten ohne Fett (Pfanne)","code":"U131182","e":166,"p":29.124,"fat":5.532,"kh":0,"b":0,"vd":0.378,"b2":0.195,"fol":11,"b12":3.07,"s":0.158,"na":63,"kal":409.06,"ca":4.312,"mg":26.45,"ph":191,"fe":2.557,"zn":5.515,"iod":2.9,"sugar":0,"f":2.49,"ala":0.053,"chol":65.5,"cys":0.39,"his":1.116,"ile":1.675,"leu":2.723,"lys":2.816,"met":0.83,"phe":1.375,"thr":1.518,"trp":0.376,"tyr":1.116,"vln":1.829,"aaSource":"Rezeptberechnung","n":"Rindersteak, Rücken · Pfanne","g":"Fleisch","m":150,"c":null,"page":null,"proxy":"","land":null,"water":null,"unit":"g","animal":true,"rock":null,"prim":null,"cut":2,"prep":"Pfanne","vitc":0,"mono":2.408,"poly":0.255,"epa":null,"dha":null,"flags":{},"omegaMethod":["-","-"]},
{"id":39798,"orig":"Rind Steak (Rücken) gegrillt","code":"U131172","e":151,"p":26.283,"fat":5.101,"kh":0,"b":0,"vd":0.376,"b2":0.176,"fol":10,"b12":2.77,"s":0.142,"na":57,"kal":369.15,"ca":3.891,"mg":23.87,"ph":172,"fe":2.308,"zn":4.977,"iod":2.6,"sugar":0,"f":2.297,"ala":0.049,"chol":59.1,"cys":0.352,"his":1.007,"ile":1.511,"leu":2.457,"lys":2.542,"met":0.749,"phe":1.241,"thr":1.37,"trp":0.34,"tyr":1.007,"vln":1.651,"aaSource":"Rezeptberechnung","n":"Rindersteak, Rücken · Grill","g":"Fleisch","m":160,"c":null,"page":null,"proxy":"","land":null,"water":null,"unit":"g","animal":true,"rock":null,"prim":null,"cut":2,"prep":"Grill","vitc":0,"mono":2.22,"poly":0.234,"epa":null,"dha":null,"flags":{},"omegaMethod":["-","-"]},
{"id":42627,"orig":"Rind Steak (Rücken) gebraten ohne Fett (Ofen)","code":"U131162","e":162,"p":29.523,"fat":4.877,"kh":0,"b":0,"vd":0.384,"b2":0.208,"fol":13,"b12":2.72,"s":0.16,"na":64,"kal":390.27,"ca":3.934,"mg":26.82,"ph":183,"fe":2.729,"zn":5.59,"iod":2.8,"sugar":0,"f":2.196,"ala":0.047,"chol":66.4,"cys":0.396,"his":1.131,"ile":1.698,"leu":2.76,"lys":2.855,"met":0.842,"phe":1.394,"thr":1.539,"trp":0.381,"tyr":1.131,"vln":1.854,"aaSource":"Rezeptberechnung","n":"Rindersteak, Rücken · Ofen","g":"Fleisch","m":150,"c":null,"page":null,"proxy":"","land":null,"water":null,"unit":"g","animal":true,"rock":null,"prim":null,"cut":2,"prep":"Ofen","vitc":0,"mono":2.122,"poly":0.224,"epa":null,"dha":null,"flags":{},"omegaMethod":["-","-"]},
{"id":38867,"orig":"Hähnchen Brustfilet, roh","code":"V416100","e":109,"p":23.25,"fat":1.81,"kh":0,"b":0,"vd":0.15,"b2":0.10138,"fol":8.2,"b12":0.1,"s":0.128,"na":51.2,"kal":429.3,"ca":4.5,"mg":31.5,"ph":235.9,"fe":0.6195,"zn":0.623,"iod":null,"sugar":0,"f":0.41,"ala":0.0197,"chol":68,"cys":0.29758,"his":0.79572,"ile":1.10398,"leu":1.8087,"lys":2.07177,"met":0.6626,"phe":0.92646,"thr":1.94107,"trp":0.2847,"tyr":0.9461,"vln":1.16385,"aaSource":"Analyse","n":"Hähnchenbrustfilet, roh","g":"Geflügel","m":120,"c":5.5,"page":13,"proxy":"Hähnchen im Durchschnitt, kein einzelnes Teilstück","land":4,"water":20000,"unit":"g","animal":true,"rock":60,"prim":10,"cut":3,"prep":"Roh","vitc":2.5,"mono":0.525,"poly":0.353,"epa":3.66,"dha":4.11,"flags":{},"omegaMethod":["Analyse","Analyse"]},
{"id":42636,"orig":"Hähnchen Brustfilet, gebraten ohne Fett (Pfanne)","code":"V416182","e":137,"p":30.79,"fat":1.59,"kh":0,"b":0,"vd":0.15,"b2":0.137,"fol":5.5,"b12":0.09,"s":0.147,"na":58.8,"kal":522.1,"ca":6.1,"mg":34.1,"ph":271,"fe":0.7953,"zn":0.8419,"iod":null,"sugar":0,"f":0.36,"ala":0.0173,"chol":91.9,"cys":0.39409,"his":1.05379,"ile":1.46203,"leu":2.39531,"lys":2.7437,"met":0.8775,"phe":1.22693,"thr":2.57061,"trp":0.37704,"tyr":1.25294,"vln":1.54131,"aaSource":"Rezeptberechnung","n":"Hähnchenbrustfilet · Pfanne","g":"Geflügel","m":115,"c":null,"page":null,"proxy":"","land":null,"water":null,"unit":"g","animal":true,"rock":null,"prim":null,"cut":3,"prep":"Pfanne","vitc":2.703,"mono":0.461,"poly":0.311,"epa":3.21,"dha":3.61,"flags":{},"omegaMethod":["Rezeptberechnung","Rezeptberechnung"]},
{"id":41675,"orig":"Hähnchen Brustfilet, gegrillt","code":"V416172","e":140,"p":30.29,"fat":2.05,"kh":0,"b":0,"vd":0.16,"b2":0.12006,"fol":6.5,"b12":0.09,"s":0.1348,"na":53.9,"kal":451.9,"ca":5.6,"mg":31.1,"ph":248.3,"fe":0.7336,"zn":0.8197,"iod":null,"sugar":0,"f":0.465,"ala":0.0223,"chol":89.5,"cys":0.38764,"his":1.03653,"ile":1.43808,"leu":2.35607,"lys":2.69875,"met":0.86312,"phe":1.20684,"thr":2.5285,"trp":0.37086,"tyr":1.23242,"vln":1.51607,"aaSource":"Rezeptberechnung","n":"Hähnchenbrustfilet · Grill","g":"Geflügel","m":115,"c":null,"page":null,"proxy":"","land":null,"water":null,"unit":"g","animal":true,"rock":null,"prim":null,"cut":3,"prep":"Grill","vitc":2.632,"mono":0.594,"poly":0.4,"epa":4.14,"dha":4.65,"flags":{},"omegaMethod":["Rezeptberechnung","Rezeptberechnung"]},
{"id":41493,"orig":"Hähnchen Brustfilet, gebraten ohne Fett (Ofen)","code":"V416162","e":144,"p":31.85,"fat":1.86,"kh":0,"b":0,"vd":0.15,"b2":0.13193,"fol":6.7,"b12":0.09,"s":0.1438,"na":57.5,"kal":411.7,"ca":6,"mg":33.7,"ph":258.5,"fe":0.7807,"zn":0.8534,"iod":null,"sugar":0,"f":0.421,"ala":0.0202,"chol":93.2,"cys":0.40764,"his":1.09003,"ile":1.5123,"leu":2.47767,"lys":2.83804,"met":0.90767,"phe":1.26912,"thr":2.659,"trp":0.39,"tyr":1.29603,"vln":1.59432,"aaSource":"Rezeptberechnung","n":"Hähnchenbrustfilet · Ofen","g":"Geflügel","m":110,"c":null,"page":null,"proxy":"","land":null,"water":null,"unit":"g","animal":true,"rock":null,"prim":null,"cut":3,"prep":"Ofen","vitc":2.74,"mono":0.539,"poly":0.363,"epa":3.76,"dha":4.22,"flags":{},"omegaMethod":["Rezeptberechnung","Rezeptberechnung"]},
{"id":41255,"orig":"Hähnchen Brustfilet, gekocht","code":"V416132","e":116,"p":26.16,"fat":1.24,"kh":0,"b":0,"vd":0.1,"b2":0.12039,"fol":5.1,"b12":0.06,"s":0.064,"na":25.6,"kal":214.6,"ca":4.8,"mg":27.6,"ph":206.4,"fe":0.6195,"zn":0.7788,"iod":null,"sugar":0,"f":0.282,"ala":0.0135,"chol":85,"cys":0.33478,"his":0.89518,"ile":1.24198,"leu":2.03479,"lys":2.33074,"met":0.74542,"phe":1.04227,"thr":2.1837,"trp":0.32029,"tyr":1.06436,"vln":1.30933,"aaSource":"Rezeptberechnung","n":"Hähnchenbrustfilet · Gekocht","g":"Geflügel","m":135,"c":null,"page":null,"proxy":"","land":null,"water":null,"unit":"g","animal":true,"rock":null,"prim":null,"cut":3,"prep":"Gekocht","vitc":2.5,"mono":0.361,"poly":0.243,"epa":2.52,"dha":2.83,"flags":{},"omegaMethod":["Rezeptberechnung","Rezeptberechnung"]},
{"id":39116,"orig":"Hähnchen Oberschenkel, mit Haut, roh","code":"V4A5100","e":212,"p":17.17,"fat":15.96,"kh":0,"b":0,"vd":0.35,"b2":0.17035,"fol":7.3,"b12":0.14,"s":0.19,"na":76,"kal":311.9,"ca":5.2,"mg":20.6,"ph":168.6,"fe":0.6741,"zn":1.3056,"iod":null,"sugar":0,"f":3.534,"ala":0.2143,"chol":97.8,"cys":0.22978,"his":0.55157,"ile":0.83295,"leu":1.38071,"lys":1.52223,"met":0.47647,"phe":0.70099,"thr":1.16091,"trp":0.18439,"tyr":0.72184,"vln":0.86214,"aaSource":"Analyse","n":"Hähnchenoberkeule mit Haut, roh","g":"Geflügel","m":120,"c":5.5,"page":13,"proxy":"Hähnchen im Durchschnitt, Knochenanteil offen","land":4,"water":20000,"unit":"g","animal":true,"rock":60,"prim":10,"cut":4,"prep":"Roh","vitc":0,"mono":5.377,"poly":2.666,"epa":3.8,"dha":5.4,"flags":{},"omegaMethod":["Analyse","Analyse"]},
{"id":42020,"orig":"Hähnchen Oberschenkel, mit Haut, gebraten ohne Fett (Ofen)","code":"V4A5162","e":256,"p":24.88,"fat":17.35,"kh":0,"b":0,"vd":0.38,"b2":0.23454,"fol":6.3,"b12":0.13,"s":0.2258,"na":90.3,"kal":316.4,"ca":7.4,"mg":23.3,"ph":195.5,"fe":0.8988,"zn":1.8922,"iod":null,"sugar":0,"f":3.841,"ala":0.2329,"chol":141.7,"cys":0.33301,"his":0.79938,"ile":1.20717,"leu":2.00103,"lys":2.20613,"met":0.69054,"phe":1.01593,"thr":1.68248,"trp":0.26723,"tyr":1.04614,"vln":1.24948,"aaSource":"Rezeptberechnung","n":"Hähnchenoberkeule mit Haut · Ofen","g":"Geflügel","m":105,"c":null,"page":null,"proxy":"","land":null,"water":null,"unit":"g","animal":true,"rock":null,"prim":null,"cut":4,"prep":"Ofen","vitc":0,"mono":5.844,"poly":2.897,"epa":4.1,"dha":5.9,"flags":{},"omegaMethod":["Rezeptberechnung","Rezeptberechnung"]},
{"id":39114,"orig":"Pute Brust, ohne Haut, roh","code":"V486100","e":105,"p":24.1,"fat":0.99,"kh":0,"b":0,"vd":0.15,"b2":0.06,"fol":7,"b12":0.52,"s":0.115,"na":46,"kal":333,"ca":4.5,"mg":20,"ph":235.9,"fe":0.5,"zn":1.08,"iod":null,"sugar":0,"f":0.36,"ala":null,"chol":44,"cys":0.26,"his":0.84,"ile":1.22,"leu":1.85,"lys":2.11,"met":0.63,"phe":0.88,"thr":0.97,"trp":0.22,"tyr":0.36,"vln":1.24,"aaSource":"Nährstoffdatenbank","n":"Putenbrust ohne Haut, roh","g":"Geflügel","m":120,"c":5.5,"page":13,"proxy":"Hähnchen als grobe Geflügel-Näherung für Pute","land":4,"water":20000,"unit":"g","animal":true,"rock":60,"prim":10,"cut":5,"prep":"Roh","vitc":2.5,"mono":0.223,"poly":0.235,"epa":null,"dha":null,"flags":{},"omegaMethod":["-","-"]},
{"id":42372,"orig":"Pute Brust, ohne Haut, gebraten ohne Fett (Pfanne)","code":"V486182","e":148,"p":33.74,"fat":1.414,"kh":0,"b":0,"vd":0.16,"b2":0.086,"fol":5,"b12":0.48,"s":0.14,"na":56,"kal":428,"ca":6.4,"mg":23,"ph":286.4,"fe":0.679,"zn":1.543,"iod":null,"sugar":0,"f":0.515,"ala":null,"chol":63,"cys":0.364,"his":1.176,"ile":1.708,"leu":2.59,"lys":2.954,"met":0.882,"phe":1.232,"thr":1.358,"trp":0.308,"tyr":0.504,"vln":1.736,"aaSource":"Rezeptberechnung","n":"Putenbrust ohne Haut · Pfanne","g":"Geflügel","m":110,"c":null,"page":null,"proxy":"","land":null,"water":null,"unit":"g","animal":true,"rock":null,"prim":null,"cut":5,"prep":"Pfanne","vitc":2.857,"mono":0.319,"poly":0.336,"epa":null,"dha":null,"flags":{},"omegaMethod":["-","-"]},
{"id":38825,"orig":"Schwein Filetmedaillon, roh","code":"U511100","e":102,"p":22.7,"fat":1.2,"kh":0,"b":0,"vd":0,"b2":0.28,"fol":1.7,"b12":0.5,"s":0.1225,"na":49,"kal":425.6,"ca":4.9,"mg":26.1,"ph":210.8,"fe":0.98,"zn":1.7,"iod":1.1,"sugar":0,"f":0.3,"ala":0,"chol":58.63,"cys":0.3,"his":1,"ile":1.2,"leu":2,"lys":2.1,"met":0.8,"phe":1,"thr":1.3,"trp":0.3,"tyr":0.9,"vln":1.2,"aaSource":"Musterberechnung","n":"Schweinefilet, Medaillon, roh","g":"Fleisch","m":120,"c":4.6,"page":13,"proxy":"Schweinefleisch im Durchschnitt","land":null,"water":null,"unit":"g","animal":true,"rock":null,"prim":null,"cut":6,"prep":"Roh","vitc":0,"mono":0.3,"poly":0.1,"epa":0,"dha":0,"flags":{},"omegaMethod":["Musterberechnung","Musterberechnung"]},
{"id":39702,"orig":"Schwein Filetmedaillon, gebraten ohne Fett (Pfanne)","code":"U511182","e":144,"p":28.87,"fat":3.17,"kh":0,"b":0,"vd":0,"b2":0.29,"fol":1.9,"b12":0.27,"s":0.1388,"na":55.5,"kal":340.5,"ca":5.9,"mg":29.6,"ph":238.9,"fe":1.184,"zn":2.3908,"iod":1.17,"sugar":0,"f":0.97,"ala":0.0133,"chol":78.17,"cys":0.3673,"his":1.28341,"ile":1.53713,"leu":2.5082,"lys":2.6732,"met":0.9583,"phe":1.3136,"thr":1.61679,"trp":0.38679,"tyr":1.20707,"vln":1.57801,"aaSource":"Rezeptberechnung","n":"Schweinefilet, Medaillon · Pfanne","g":"Fleisch","m":95,"c":null,"page":null,"proxy":"","land":null,"water":null,"unit":"g","animal":true,"rock":null,"prim":null,"cut":6,"prep":"Pfanne","vitc":0,"mono":1.047,"poly":0.314,"epa":0.95,"dha":0.32,"flags":{},"omegaMethod":["Rezeptberechnung","Rezeptberechnung"]},
{"id":39343,"orig":"Schwein Filetmedaillon, gegrillt","code":"U511172","e":128,"p":28.7,"fat":1.5,"kh":0,"b":0,"vd":0,"b2":0.37,"fol":1.9,"b12":0.6,"s":0.145,"na":58,"kal":476,"ca":4.8,"mg":32.6,"ph":249.6,"fe":1.03,"zn":2.2,"iod":1.16,"sugar":0,"f":0.3,"ala":0,"chol":77.14,"cys":0.4,"his":1.3,"ile":1.5,"leu":2.5,"lys":2.7,"met":1,"phe":1.3,"thr":1.6,"trp":0.4,"tyr":1.1,"vln":1.5,"aaSource":"Rezeptberechnung","n":"Schweinefilet, Medaillon · Grill","g":"Fleisch","m":95,"c":null,"page":null,"proxy":"","land":null,"water":null,"unit":"g","animal":true,"rock":null,"prim":null,"cut":6,"prep":"Grill","vitc":0,"mono":0.4,"poly":0.1,"epa":0,"dha":0,"flags":{},"omegaMethod":["Rezeptberechnung","Rezeptberechnung"]},
{"id":38440,"orig":"Lachs roh","code":"T410100","e":180,"p":19.9,"fat":11.2,"kh":0,"b":null,"vd":3.8,"b2":0.3,"fol":53.6,"b12":3.9,"s":0.0798,"na":31.9,"kal":396,"ca":11,"mg":23.3,"ph":232,"fe":0.24,"zn":0.32,"iod":5,"sugar":0,"f":2.398,"ala":0.248,"chol":58.3,"cys":0.23,"his":0.51,"ile":0.92,"leu":1.54,"lys":1.8,"met":0.6,"phe":0.8,"thr":0.91,"trp":0.26,"tyr":0.66,"vln":1.07,"aaSource":"Analyse","n":"Lachs, roh","g":"Fisch","m":120,"c":5.1,"page":13,"proxy":"Fisch aus Aquakultur im Durchschnitt, hier als Zuchtlachs gerechnet","land":3,"water":15000,"unit":"g","animal":true,"rock":20,"prim":15,"cut":7,"prep":"Roh","vitc":null,"mono":3.553,"poly":3.462,"epa":697.0,"dha":1115.0,"flags":{"b":"<LOD","vitc":"<LOD"},"omegaMethod":["Analyse","Analyse"]},
{"id":41398,"orig":"Lachs gebraten ohne Fett (Ofen)","code":"T410062","e":198,"p":22.777,"fat":11.875,"kh":0,"b":0,"vd":3.9,"b2":0.325,"fol":51.7,"b12":4.2,"s":0.0818,"na":32.7,"kal":406,"ca":13,"mg":25.3,"ph":252,"fe":0.246,"zn":0.39,"iod":6,"sugar":0,"f":2.542,"ala":0.263,"chol":70.2,"cys":0.263,"his":0.584,"ile":1.053,"leu":1.763,"lys":2.06,"met":0.687,"phe":0.916,"thr":1.042,"trp":0.298,"tyr":0.755,"vln":1.225,"aaSource":"Rezeptberechnung","n":"Lachs · Ofen","g":"Fisch","m":110,"c":null,"page":null,"proxy":"","land":null,"water":null,"unit":"g","animal":true,"rock":null,"prim":null,"cut":7,"prep":"Ofen","vitc":0,"mono":3.766,"poly":3.67,"epa":739.0,"dha":1182.0,"flags":{},"omegaMethod":["Rezeptberechnung","Rezeptberechnung"]},
{"id":42704,"orig":"Lachs gedünstet","code":"T410052","e":163,"p":17.355,"fat":10.419,"kh":0,"b":0,"vd":3.5,"b2":0.244,"fol":43.6,"b12":3.6,"s":0.0788,"na":31.5,"kal":345,"ca":13,"mg":23,"ph":229,"fe":0.223,"zn":0.37,"iod":5,"sugar":0,"f":2.232,"ala":0.231,"chol":67.8,"cys":0.201,"his":0.445,"ile":0.802,"leu":1.343,"lys":1.57,"met":0.523,"phe":0.698,"thr":0.794,"trp":0.227,"tyr":0.576,"vln":0.933,"aaSource":"Rezeptberechnung","n":"Lachs · Gedünstet","g":"Fisch","m":115,"c":null,"page":null,"proxy":"","land":null,"water":null,"unit":"g","animal":true,"rock":null,"prim":null,"cut":7,"prep":"Gedünstet","vitc":0,"mono":3.305,"poly":3.221,"epa":648.0,"dha":1037.0,"flags":{},"omegaMethod":["Rezeptberechnung","Rezeptberechnung"]},
{"id":43119,"orig":"Bratwurst mittelgrob","code":"W222100","e":292,"p":15.2,"fat":25.6,"kh":0.08,"b":0.05,"vd":0.27,"b2":0.154,"fol":0.28,"b12":0.22,"s":1.935,"na":774,"kal":178,"ca":15,"mg":14,"ph":155,"fe":0.83,"zn":2.11,"iod":0,"sugar":0,"f":6.5,"ala":0.14,"chol":63.97,"cys":0.228,"his":0.64691,"ile":0.75572,"leu":1.28118,"lys":0.77949,"met":0.65142,"phe":1.17431,"thr":0.77199,"trp":0.16176,"tyr":0.71021,"vln":0.82833,"aaSource":"Rezeptberechnung","n":"Bratwurst, mittelgrob","g":"Wurst & Schinken","m":120,"c":2.9,"page":14,"proxy":"Thüringer Rostbratwurst als Beispiel","land":null,"water":null,"unit":"g","animal":true,"rock":null,"prim":null,"cut":8,"prep":"Packung","vitc":0,"mono":5.85,"poly":2.03,"epa":0,"dha":0,"flags":{},"omegaMethod":["Rezeptberechnung","Rezeptberechnung"]},
{"id":46038,"orig":"Bratwurst mittelgrob, gegrillt","code":"W222172","e":325,"p":17.1,"fat":28.509,"kh":0.09,"b":0.06,"vd":0.29,"b2":0.154,"fol":0.19,"b12":0.2,"s":1.869,"na":747.6,"kal":182,"ca":16,"mg":14,"ph":150,"fe":0.773,"zn":2.11,"iod":0,"sugar":0,"f":7.22,"ala":0.16,"chol":72.69,"cys":0.2565,"his":0.72777,"ile":0.85018,"leu":1.44133,"lys":0.87693,"met":0.73285,"phe":1.3211,"thr":0.86849,"trp":0.18198,"tyr":0.79899,"vln":0.93187,"aaSource":"Rezeptberechnung","n":"Bratwurst, mittelgrob · Grill","g":"Wurst & Schinken","m":90,"c":null,"page":null,"proxy":"","land":null,"water":null,"unit":"g","animal":true,"rock":null,"prim":null,"cut":8,"prep":"Grill","vitc":0,"mono":6.51,"poly":2.26,"epa":0,"dha":0,"flags":{},"omegaMethod":["Rezeptberechnung","Rezeptberechnung"]},
{"id":38903,"orig":"Schwein Kochschinken, Kochpökelware","code":"W424000","e":130,"p":22.5,"fat":3.7,"kh":0.74,"b":0,"vd":0,"b2":0.06,"fol":5.1,"b12":0.59,"s":2.26,"na":904,"kal":340.24,"ca":8.82,"mg":15.75,"ph":282.74,"fe":0.83267,"zn":2.46901,"iod":21.41,"sugar":0.74,"f":1.328,"ala":0.042,"chol":60,"cys":0.325,"his":0.977,"ile":1.23,"leu":2.05,"lys":2.32,"met":0.61,"phe":0.988,"thr":1.13,"trp":0.294,"tyr":0.946,"vln":1.39,"aaSource":"Nährstoffdatenbank","n":"Kochschinken","g":"Wurst & Schinken","m":30,"c":null,"page":null,"proxy":"","land":null,"water":null,"unit":"g","animal":true,"rock":null,"prim":null,"cut":9,"prep":"Packung","vitc":36.9,"mono":1.699,"poly":0.344,"epa":null,"dha":null,"flags":{},"omegaMethod":["-","-"]},
{"id":43597,"orig":"Rindersalami","code":"W145000","e":395,"p":21.63,"fat":34.14,"kh":0.18,"b":0.1,"vd":0.5,"b2":0.253,"fol":3,"b12":4.9,"s":3.8,"na":1500,"kal":357,"ca":31.8,"mg":22.6,"ph":183,"fe":2.27,"zn":4.81,"iod":5.092,"sugar":0,"f":16.061,"ala":0.1328,"chol":84,"cys":0.275,"his":0.819,"ile":1.215,"leu":1.902,"lys":2.249,"met":0.638,"phe":1.033,"thr":1.123,"trp":0.284,"tyr":0.866,"vln":1.287,"aaSource":"Rezeptberechnung","n":"Rindersalami","g":"Wurst & Schinken","m":30,"c":7.9,"page":14,"proxy":"Wurstaufschnitt vom Rind","land":4,"water":10000,"unit":"g","animal":true,"rock":60,"prim":6,"cut":10,"prep":"Packung","vitc":0,"mono":13.98,"poly":1.067,"epa":0,"dha":0,"flags":{},"omegaMethod":["Rezeptberechnung","Rezeptberechnung"]},
{"id":38648,"orig":"Halloumi Grillkäse","code":"M524500","e":315,"p":21.46,"fat":25.06,"kh":0.1,"b":0,"vd":0,"b2":0.28,"fol":20,"b12":1.75,"s":1.5662,"na":626.5,"kal":66.2,"ca":659.5,"mg":25.1,"ph":419.5,"fe":0.12,"zn":2.82,"iod":47,"sugar":0,"f":14.79,"ala":0.15,"chol":74.8,"cys":0.1,"his":0.67,"ile":1.08,"leu":2.09,"lys":1.8,"met":0.63,"phe":1.17,"thr":0.82,"trp":0.3,"tyr":1.22,"vln":1.38,"aaSource":"Musterberechnung","n":"Halloumi, Grillkäse","g":"Milch & Ei","m":120,"c":5.7,"page":11,"proxy":"Käse im Durchschnitt","land":1.5,"water":6000,"unit":"g","animal":true,"rock":60,"prim":8,"vitc":1,"mono":5.11,"poly":0.84,"epa":null,"dha":null,"flags":{},"omegaMethod":["-","-"]},
{"id":38113,"orig":"Weizenbrötchen","code":"B511000","e":280,"p":10.09,"fat":1.81,"kh":53.97,"b":3.6,"vd":0,"b2":0.08,"fol":44.4,"b12":null,"s":1.828,"na":731,"kal":163,"ca":48.5,"mg":22.2,"ph":139,"fe":0.97,"zn":0.8,"iod":10,"sugar":3.07,"f":0.3866,"ala":0.0972,"chol":null,"cys":0.23,"his":0.22,"ile":0.36,"leu":0.69,"lys":0.21,"met":0.14,"phe":0.49,"thr":0.27,"trp":0.11,"tyr":0.3,"vln":0.43,"aaSource":"Analyse","n":"Weizenbrötchen","g":"Getreide & Brot","m":60,"c":0.7,"page":15,"proxy":"","land":null,"water":null,"unit":"g","animal":false,"rock":null,"prim":null,"vitc":null,"mono":0.612,"poly":0.7569,"epa":0.2,"dha":null,"flags":{"b12":"<LOD","vitc":"<LOD","dha":"<LOD","chol":"<LOD"},"omegaMethod":["Analyse","Analyse"]},
{"id":38201,"orig":"Speisezwiebel roh","code":"G480100","e":34,"p":1.156,"fat":0.15,"kh":6.01,"b":1.4,"vd":0,"b2":0.02,"fol":15,"b12":0,"s":0.022,"na":9,"kal":174,"ca":25,"mg":10,"ph":33.332,"fe":0.685,"zn":0.21,"iod":2,"sugar":6.01,"f":0.025,"ala":0.0027,"chol":0,"cys":null,"his":0.013,"ile":0.019,"leu":0.033,"lys":0.057,"met":0.012,"phe":0.035,"thr":0.02,"trp":0.019,"tyr":0.041,"vln":0.028,"aaSource":"-, Nährstoffdatenbank","n":"Zwiebel","g":"Obst & Gemüse","m":40,"c":0.2,"page":10,"proxy":"","land":null,"water":null,"unit":"g","animal":false,"rock":null,"prim":null,"vitc":7.4,"mono":0.0151,"poly":0.0519,"epa":0,"dha":0,"flags":{},"omegaMethod":["Logische Null","Logische Null"]},
{"id":38529,"orig":"Eisbergsalat roh","code":"G103100","e":15,"p":0.8,"fat":0.2,"kh":1.62,"b":1.8,"vd":0,"b2":0.015,"fol":38,"b12":0,"s":0.022,"na":9,"kal":175,"ca":19,"mg":7,"ph":26,"fe":0.35,"zn":0.16,"iod":null,"sugar":1.62,"f":0.05,"ala":0.03,"chol":0,"cys":0,"his":0,"ile":0,"leu":0,"lys":0,"met":0,"phe":0,"thr":0,"trp":0,"tyr":0,"vln":0,"aaSource":"Musterberechnung","n":"Eisbergsalat","g":"Obst & Gemüse","m":110,"c":0.4,"page":10,"proxy":"Gewaschene Salatmischung","land":null,"water":null,"unit":"g","animal":false,"rock":null,"prim":null,"vitc":4.3,"mono":0.03,"poly":0.07,"epa":0,"dha":0,"flags":{"iod":"<LOD"},"omegaMethod":["Logische Null","Logische Null"]},
{"id":38763,"orig":"Speisesalz jodiert/Jodsalz","code":"R114000","e":0,"p":0,"fat":0,"kh":0,"b":0,"vd":0,"b2":0,"fol":0,"b12":0,"s":95.3625,"na":38145,"kal":140,"ca":51.9,"mg":4.825,"ph":6.695,"fe":null,"zn":0.086,"iod":2020,"sugar":0,"f":0,"ala":0,"chol":0,"cys":0,"his":0,"ile":0,"leu":0,"lys":0,"met":0,"phe":0,"thr":0,"trp":0,"tyr":0,"vln":0,"aaSource":"Musterberechnung","n":"Jodsalz","g":"Würzen","m":1,"c":null,"page":null,"proxy":"","land":null,"water":null,"unit":"g","animal":false,"rock":null,"prim":null,"vitc":0,"mono":0,"poly":0,"epa":0,"dha":0,"flags":{},"omegaMethod":["Logische Null","Logische Null"]},
{"id":38318,"orig":"Senf mittelscharf","code":"R132000","e":111,"p":5.51,"fat":6.96,"kh":2.94,"b":4.5,"vd":0,"b2":0.307,"fol":11.7,"b12":null,"s":3.275,"na":1310,"kal":162,"ca":98.3,"mg":62.2,"ph":158.5,"fe":1.635,"zn":0.81,"iod":null,"sugar":2.76,"f":0.496,"ala":0.904,"chol":null,"cys":0.104,"his":0.15,"ile":0.214,"leu":0.372,"lys":0.327,"met":0.075,"phe":0.212,"thr":0.223,"trp":0.0321,"tyr":0.147,"vln":0.258,"aaSource":"Analyse","n":"Senf, mittelscharf","g":"Würzen","m":10,"c":null,"page":null,"proxy":"","land":null,"water":null,"unit":"g","animal":false,"rock":null,"prim":null,"vitc":null,"mono":3.97,"poly":2.21,"epa":0,"dha":0,"flags":{"b12":"<LOD","vitc":"<LOD","chol":"TR"},"omegaMethod":["Analyse","Analyse"]},
{"id":38324,"orig":"Pfeffer schwarz, getrocknet","code":"R258100","e":304,"p":10.92,"fat":2.77,"kh":46.07,"b":25.5,"vd":0,"b2":0.317,"fol":23.3,"b12":null,"s":0.032,"na":12.8,"kal":1620.8,"ca":405.9,"mg":178.3,"ph":null,"fe":11.3,"zn":0.94,"iod":null,"sugar":0.67,"f":0.781,"ala":0.0303,"chol":null,"cys":null,"his":null,"ile":null,"leu":null,"lys":null,"met":null,"phe":null,"thr":null,"trp":null,"tyr":null,"vln":null,"aaSource":"Spuren","n":"Pfeffer, schwarz","g":"Würzen","m":0.5,"c":null,"page":null,"proxy":"","land":null,"water":null,"unit":"g","animal":false,"rock":null,"prim":null,"vitc":null,"mono":0.608,"poly":0.551,"epa":0,"dha":0,"flags":{"b12":"<LOD","vitc":"<LOD","chol":"<LOD","cys":"TR","his":"TR","ile":"TR","leu":"TR","lys":"TR","met":"TR","phe":"TR","thr":"TR","trp":"TR","tyr":"TR","vln":"TR"},"omegaMethod":["Analyse","Analyse"]},
{"id":38957,"orig":"Ingwer/Ingwerwurzel, roh","code":"R211200","e":48,"p":1.92,"fat":0.75,"kh":6.8,"b":1.9,"vd":0,"b2":0.052,"fol":16,"b12":0,"s":0.03,"na":12,"kal":372,"ca":16,"mg":33,"ph":34,"fe":0.9,"zn":0.33,"iod":0.4,"sugar":0.53,"f":0.2,"ala":0.034,"chol":0,"cys":0.008,"his":0.03,"ile":0.051,"leu":0.074,"lys":0.057,"met":0.013,"phe":0.045,"thr":0.036,"trp":0.012,"tyr":0.02,"vln":0.073,"aaSource":"Nährstoffdatenbank","n":"Ingwer","g":"Würzen","m":5,"c":null,"page":null,"proxy":"","land":null,"water":null,"unit":"g","animal":false,"rock":null,"prim":null,"vitc":4,"mono":0.147,"poly":0.15,"epa":0,"dha":0,"flags":{},"omegaMethod":["Logische Null","Logische Null"]},
{"id":38203,"orig":"Gurke roh","code":"G520100","e":16,"p":1.062,"fat":0.2,"kh":1.97,"b":0.9,"vd":0,"b2":0.02,"fol":13,"b12":0,"s":0.008,"na":3,"kal":181,"ca":19,"mg":12,"ph":15.485,"fe":0.228,"zn":0.12,"iod":2,"sugar":1.97,"f":0.067,"ala":0.042,"chol":0,"cys":null,"his":0.008,"ile":0.019,"leu":0.025,"lys":0.026,"met":0.006,"phe":0.014,"thr":0.016,"trp":0.004,"tyr":null,"vln":0.021,"aaSource":"-, Nährstoffdatenbank","n":"Gurke","g":"Obst & Gemüse","m":110,"c":0.4,"page":10,"proxy":"Salatgurke ohne Folie","land":null,"water":null,"unit":"g","animal":false,"rock":null,"prim":null,"vitc":8,"mono":0.005,"poly":0.088,"epa":0,"dha":0,"flags":{},"omegaMethod":["Logische Null","Logische Null"]},
{"id":46102,"orig":"Tomate Konserve","code":"G560900","e":19,"p":1.15,"fat":0.2,"kh":2.536,"b":0.93,"vd":0,"b2":0.029,"fol":15,"b12":0,"s":0.215,"na":86,"kal":186,"ca":27,"mg":12.846,"ph":11,"fe":0.542,"zn":0.23,"iod":1,"sugar":2.498,"f":0.021,"ala":0.008,"chol":0,"cys":0.001,"his":0.016,"ile":0.034,"leu":0.047,"lys":0.048,"met":0.007,"phe":0.03,"thr":0.038,"trp":0.01,"tyr":0.017,"vln":0.028,"aaSource":"Nährstoffdatenbank","n":"Tomaten, Konserve","g":"Obst & Gemüse","m":150,"c":1.8,"page":10,"proxy":"Passierte Tomaten in der Dose","land":null,"water":null,"unit":"g","animal":false,"rock":null,"prim":null,"vitc":16.5,"mono":0.01,"poly":0.042,"epa":0,"dha":0,"flags":{},"omegaMethod":["Logische Null","Logische Null"]},
{"id":38207,"orig":"Zuckermais Konserve, abgetropft","code":"G570902","e":79,"p":2.71,"fat":1.94,"kh":10.84,"b":3.59,"vd":0,"b2":0.11,"fol":55.1,"b12":0,"s":0.3725,"na":149,"kal":188,"ca":2.9,"mg":18,"ph":56.4,"fe":0.26,"zn":0.3,"iod":null,"sugar":6.22,"f":0.384,"ala":0.0164,"chol":0,"cys":0.038,"his":0.063,"ile":0.084,"leu":0.303,"lys":0.08,"met":0.075,"phe":0.119,"thr":0.098,"trp":0.022,"tyr":0.11,"vln":0.129,"aaSource":"Analyse","n":"Zuckermais, Dose","g":"Obst & Gemüse","m":110,"c":1.2,"page":9,"proxy":"Abtropfgewicht unklar","land":null,"water":null,"unit":"g","animal":false,"rock":null,"prim":null,"vitc":null,"mono":0.676,"poly":0.696,"epa":0,"dha":0,"flags":{"vitc":"<LOD","iod":"<LOD"},"omegaMethod":["Analyse","Analyse"]},
{"id":38178,"orig":"Basilikum roh","code":"G061000","e":23,"p":3.15,"fat":0.64,"kh":0.31,"b":1.6,"vd":0,"b2":0.076,"fol":68,"b12":0,"s":0.01,"na":4,"kal":295,"ca":177,"mg":64,"ph":56,"fe":3.17,"zn":0.81,"iod":null,"sugar":0.31,"f":0.041,"ala":null,"chol":0,"cys":0.028,"his":0.051,"ile":0.104,"leu":0.191,"lys":0.11,"met":0.036,"phe":0.13,"thr":0.104,"trp":0.039,"tyr":0.077,"vln":0.127,"aaSource":"Nährstoffdatenbank","n":"Basilikum, frisch","g":"Würzen","m":5,"c":null,"page":null,"proxy":"","land":null,"water":null,"unit":"g","animal":false,"rock":null,"prim":null,"vitc":18,"mono":0,"poly":0,"epa":0,"dha":0,"flags":{},"omegaMethod":["Nährstoffdatenbank","Nährstoffdatenbank"]},
{"id":22,"n":"BIO Curry mild, Gewürzmischung","g":"Würzen","m":3,"c":null,"page":null,"proxy":"","e":332.6,"p":14.9,"s":3,"f":1.2,"b":null,"ca":null,"fe":null,"unit":"g","animal":false,"rock":null,"prim":null,"land":null,"water":null,"url":"https://foodieandfriends.de/products/currymild","fat":11.4,"kh":33.1,"sugar":28.9}
];

;


const icons={share:'M12 16V3m-5 5 5-5 5 5M5 11H3v10h18V11h-2',table:'M3 4H21V20H3ZM3 10H21M3 15H21M10 4V20',bars:'M4 20V4m0 3h16M4 12h12M4 17h8',plot:'M3 3v18h18M8 15h.1M9 10h.1M14 13h.1M17 6h.1M19 11h.1',download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',leaf:'M5 17C0 5 14 7 20 3C21 19 11 22 5 17ZM3 21l11-11',plus:'M5 12h14M12 5v14',close:'M6 6l12 12M6 18 18 6',sort:'M8 5v14m-3-3 3 3 3-3M16 19V5m-3 3 3-3 3 3',up:'M6 15l6-6 6 6',down:'M6 9l6 6 6-6',info:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 11v5m0-9v.5',next:'M9 6l6 6-6 6',prev:'M15 6l-6 6 6 6'};
function icon(k){return '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(k==='plot'?3:1.8)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'}
document.querySelectorAll('i[data-icon]').forEach(x=>x.outerHTML=icon(x.dataset.icon));
const art=document.getElementById('art');
let seed=839;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
function leaf(x,y,r,z,c='#39794c'){return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${z})"><path d="M0 0Q-48-61 0-122Q57-55 0 0" fill="${c}"/><path d="M0 4Q-4-48 0-113M0-23l-19-24M0-37l20-25M0-50l-17-23M0-66l17-19" fill="none" stroke="#deed9c" stroke-opacity=".7" stroke-width="2"/></g>`}
function cube(x,y,r,s){return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path fill="#fff3cd" d="M0 0 60-27 116-5 58 25Z"/><path fill="#eaba73" d="M58 25 116-5V44L58 75Z"/><path fill="#f7d995" d="M0 0 58 25V75L0 49Z"/>${many(48,i=>{let a=rnd(),b=rnd();return '<circle cx="'+(i<25?58*a:58+57*a)+'" cy="'+(i<25?25*a+47*b:25-30*a+48*b)+'" r="'+(.4+1.6*rnd())+'" fill="#b77b35" opacity=".34"/>'})}</g>`}
function bean(x,y,r,s,c='#a74027'){return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path fill="${c}" d="M-23 0C-22-21 25-16 22 5C20 16 6 16 1 9C-8 0-22 19-23 0"/><path d="M-12-5Q-1-11 7-6" fill="none" stroke="#fff1cd" stroke-width="3" opacity=".5" stroke-linecap="round"/></g>`}
function lentils(n){return many(n,()=>{let a=rnd()*Math.PI*2,d=Math.sqrt(rnd()),x=219+98*d*Math.cos(a),y=144+42*d*Math.sin(a);return '<ellipse rx="7.5" ry="5.7" fill="'+['#ffb742','#ea712b','#ff9141','#fecc65','#c95222'][Math.floor(rnd()*5)]+'" transform="translate('+x+' '+y+') rotate('+(rnd()*90-45)+')" stroke="#b85121" stroke-width="0.7"/>'})}
const bowl=`<path fill="#16543e" d="M107 151C111 251 177 256 216 256C291 256 324 206 331 151"/><ellipse fill="#fffae9" cx="219" cy="151" rx="112" ry="53"/><ellipse fill="#964827" cx="219" cy="151" rx="103" ry="45"/>${lentils(254)}<path d="M113 178Q133 233 184 241Q158 229 144 197Z" fill="#287259"/><path d="M168 251Q212 266 264 249" stroke="#103f33" fill="none" stroke-width="6"/>`;
art.innerHTML=`<svg viewBox="0 0 520 285" aria-hidden="true"><defs><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".57" numOctaves="3" stitchTiles="stitch"/></filter></defs>
<ellipse cx="288" cy="238" rx="208" ry="29" fill="#cdddb6"/>
${leaf(222,144,-55,1.14,'#347f4a')}${leaf(217,150,-23,1.12,'#8eb74d')}${leaf(242,144,14,1.06,'#235b40')}${leaf(302,165,47,1.38,'#639a38')}${leaf(297,171,76,1.13,'#337853')}
<g transform="translate(80 131) rotate(-32)"><path d="M0 0Q-23-54 32-89Q27-44 0 0" fill="#588d36"/><path d="M0 0Q0-44 32-89" fill="#afcf5c"/>${many(4,i=>'<circle fill="#bcd967" stroke="#7ea448" stroke-width="1" cx="'+(1+i*i*2.35)+'" cy="'+(-19-i*18)+'" r="9"/>')}</g>
${cube(319,125,-8,.98)}${cube(371,161,7,.99)}${cube(322,156,11,1.02)}${bowl}
<g transform="translate(108 208) rotate(-12)"><path d="M-52-5C-49-48-18-48 0-42C27-53 53-32 52-4C52 29 22 48-5 43C-40 41-55 20-52-5" fill="#e94928"/><path d="M-45 3Q-42 34-7 37Q36 39 46 7Q28 52-9 43Q-46 37-45 3" fill="#ba391f"/><ellipse cx="-29" cy="-16" rx="12" ry="5" transform="rotate(-27 -29 -16)" fill="#ff9364"/><path d="M-7-39-29-49-9-46-13-61-2-45 19-53 6-40 32-31 6-32-3-18-5-32-29-31Z" fill="#215537"/></g>
${bean(334,233,22,.86)}${bean(298,253,-25,.7,'#762d2d')}${bean(370,252,11,.62)}${bean(56,247,36,.57,'#923334')}${leaf(404,252,49,.55,'#8fb843')}${leaf(401,250,81,.57)}
${many(18,()=>'<circle cx="'+(98+rnd()*94)+'" cy="'+(255+rnd()*17)+'" r="3.5" fill="#ed8736"/>')}
<path d="M80 167l-13-9m18-3-3-12M448 95l10-17m3 25 15-6" stroke="#517e3a" stroke-width="4" stroke-linecap="round"/>
<rect width="100%" height="100%" filter="url(#grain)" opacity=".055" style="mix-blend-mode:multiply"/></svg>`;
function thumb(f){
let k=f.n.toLowerCase(),s=f.g==='Fisch'?'<path fill="#d86c4e" d="M5 28Q21 5 41 23L52 15V41L41 33Q21 51 5 28"/><circle fill="#472f31" cx="16" cy="27" r="2"/><path fill="none" stroke="#ffe0bd" stroke-width="2.5" d="M24 19Q31 28 24 37M33 21Q39 28 33 35"/>':f.cut!=null?'<path fill="#e2b9a2" d="M6 22Q14 5 35 10Q54 15 51 37Q48 53 24 46Q-3 40 6 22"/><path fill="'+(f.g==='Geflügel'?'#d89357':'#ad4e3b')+'" d="M8 22Q15 8 34 12Q50 15 48 32Q46 46 25 41Q2 36 8 22"/><path stroke="#843e29" stroke-width="3" stroke-linecap="round" d="M23 16 15 29M32 17 21 35M40 20 30 37"/>':k.includes('tofu')?cube(6,19,-7,.42):/linse|erbs|bohn|fava/.test(k)?many(5,i=>bean(16+i%2*22+(i===4?12:0),13+Math.floor(i/2)*15,i%2?25:-25,.42,/linse/.test(k)?'#e27929':'#a5402c')):/cheddar|gouda|feta|halloumi|violife/.test(k)?'<path fill="#efad37" d="M5 27 38 9 52 21 51 44 5 47Z"/><path fill="#ffd46a" d="M5 27 38 9Q49 12 52 21Z"/><g fill="#c88122"><circle cx="18" cy="37" r="4"/><circle cx="38" cy="32" r="5"/><circle cx="44" cy="42" r="2"/></g>':/quark|joghurt|skyr|frischkäse|hummus/.test(k)?'<path fill="#62979b" d="M4 22Q7 48 28 48Q49 48 52 22"/><ellipse cx="28" cy="22" rx="24" ry="10" fill="#fffdf3" stroke="#619393" stroke-width="2"/><path d="M10 21Q19 22 31 8Q44 13 44 23" fill="#fff"/><path d="M14 24Q22 27 36 18" stroke="#9ebbbe" stroke-width="2" fill="none"/>':/milch|drink/.test(k)?'<path fill="#77a8b7" d="M19 7H36L43 17V51H13V17Z"/><path fill="#fdfcf1" d="M13 18H33V51H13ZM13 18 19 7 33 18Z"/><circle cx="23" cy="33" r="6" fill="#74a764"/>':/hafer|getreide|bulgur|reis|granulat|mehl|pulver|isolat/.test(k)?many(9,i=>'<ellipse fill="'+(i%2?'#e1ae55':'#f0d384')+'" stroke="#b8873e" cx="'+(14+i%3*14)+'" cy="'+(13+Math.floor(i/3)*14)+'" rx="6" ry="8" transform="rotate(32 28 28)"/>'):/gemüse/i.test(f.g)?leaf(23,49,-18,.32)+leaf(23,49,32,.39,'#769f41'):/seitan|brot|tempeh|salami/.test(k)?'<path d="M8 24Q-2 8 25 7Q47 6 48 21L44 46 12 49Z" fill="#b8733c"/><path d="M13 22Q8 10 26 11Q44 10 43 23L40 42 17 44Z" fill="#dfae70"/><path d="M19 22l6-4m-2 18 5-4m4-8 6-4" stroke="#96582d" stroke-width="3"/>':bean(26,35,25,.75,'#ad7331')+leaf(24,22,32,.18);
return '<svg class="thumb" viewBox="0 0 56 56" aria-hidden="true">'+s+'</svg>'}



;


'use strict';
const $=id=>document.getElementById(id), F=(n,d=1)=>n==null||!Number.isFinite(n)?'–':n.toLocaleString('de-DE',{maximumFractionDigits:d,minimumFractionDigits:d}), find=id=>foods.find(x=>x.id===+id), link=(url,t)=>`<a href="${url}" rel="noreferrer noopener" target="_blank">${t}</a>`, I='https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf', pdf=p=>I+'#page='+p, src=f=>f.url||'https://blsdb.de/food?foodId='+f.id, alpha=(a,b)=>a.n.localeCompare(b.n,'de'), options=rows=>[...rows].sort(alpha).map(f=>`<option value="${f.id}">${f.n}</option>`).join(''), groups=[...new Set(foods.map(f=>f.g))].sort(), colors=['#156449','#ad4a21','#445ba0'], color=f=>f.animal?'#a95b2b':'#237957';
const portionGroups = {
  "haupt":{"label":"Hauptzutaten","m":120,"sizes":[100,120,150,180,200],"hint":"Jeweils vor dem Braten wiegen, bei Fleisch und Fisch roh, bei Tofu, Tempeh und Seitan wie gekauft. Beim Ei zählt der Anteil ohne Schale.","ids":[37935,6,40199,38867,41981,39213,38440,39114,38825,38141],"pair":[41981,37935]},
  "brot":{"label":"Brotbelag","m":30,"sizes":[20,25,30,40,50],"hint":"Ein Belag pro Scheibe. Die Werte gelten für den Belag allein, ohne Brot oder Butter.","ids":[38618,38277,38002,38903,43318,38559,1],"pair":[38618,1]},
  "huelsen":{"label":"Hülsenfrüchte · gegart","m":125,"sizes":[100,125,150,175,200],"hint":"Essfertig gewogen, selbst gekocht oder aus der Dose abgetropft. Trockene Ware hat eine eigene Gruppe.","ids":[41008,42409,40096,46106,45895,45370],"pair":[41008,46106]},
  "knabb":{"label":"Nüsse & Kerne","m":25,"sizes":[15,20,25,30,35],"hint":"Eine kleine Handvoll ohne Schale. Die 100-g-Spalte zeigt die Zusammensetzung. Für den Verzehr gilt die kleinere Vergleichsportion.","ids":[38563,38435,38437,38565,38221,38232],"pair":[38563,38437]},
  "bowl":{"label":"Joghurt, Quark & Skyr","m":150,"sizes":[100,125,150,200,250],"hint":"Ein Becher oder eine kleine Schale, jeweils pur und ohne Toppings.","ids":[38285,38683,38605,38606,38240,38681],"pair":[38285,38240]},
  "getr":{"label":"Milch & Pflanzendrinks","m":250,"sizes":[150,200,250,300],"hint":"Gleiche Getränkemasse für alle Sorten. 250 g entsprechen ungefähr einem Glas. Alle Nährwerte beziehen sich hier auf Gramm.","ids":[38263,38596,38581,38969,38136],"pair":[38263,38581]},
  "beil":{"label":"Reis, Nudeln & Bulgur","m":75,"sizes":[60,75,90,100,120],"hint":"Alle Beilagen werden trocken abgewogen. Je nach Wasseraufnahme unterscheiden sich die gekochten Mengen.","ids":[37919,37922,38917],"pair":[37919,38917]},
  "trocken":{"label":"Hülsenfrüchte · trocken","m":60,"sizes":[40,50,60,75,90],"hint":"Getrocknete Hülsenfrüchte vor Einweichen und Kochen. Im Vergleich „Hülsenfrüchte · gegart“ gilt das Gewicht nach dem Kochen.","ids":[38575,38579,38571,38576,38570],"pair":[38579,38575]},
  "gruen":{"label":"Gemüse","m":110,"sizes":[80,100,110,150,200],"hint":"Essbarer Anteil vor dem Garen. Gemüse dient hier als Beilage. Auch ein gutes Verhältnis pro 100 kcal kann mit wenig Protein je Portion einhergehen.","ids":[38192,38211,38205,38433,37929,38203,38529,38557],"pair":[38192,38433]}
};
function isSpreadPair(id1,id2){
 return (id1===38277&&id2===43318)||(id1===43318&&id2===38277);
}
const frenchURL=code=>'https://agribalyse.ademe.fr/app/aliments/'+code;
const footprintFR = {
  "1":{"name":"Räuchertofu","code":"20912","label":"Tofu fumé, préemballé","prep":"Poêle","dqr":2.01,"ef":0.206,"c":2.13,"water":1.11,"eut":0.000517,"mj":30.8,"note":"Räuchertofu allgemein, kein Markenprofil"},
  "6":{"name":"Tempeh","code":"20917","label":"Tempeh","prep":"Pas de préparation","dqr":2.78,"ef":0.2,"c":2.37,"water":1.18,"eut":0.000387,"mj":35.6,"note":"Soja-Tempeh, allgemeines Aminosäuremuster und Umweltmodell"},
  "37919":{"name":"Weißer Reis","code":"9100","label":"Riz blanc, cru","prep":"Pas de préparation","dqr":3.85,"ef":0.428,"c":2.01,"water":14.3,"eut":0.000247,"mj":11.3},
  "37922":{"name":"Vollkornnudeln","code":"9870","label":"Pâtes sèches, au blé complet, crues","prep":"Pas de préparation","dqr":3.14,"ef":0.244,"c":1.87,"water":0.932,"eut":0.000681,"mj":22.1},
  "37929":{"name":"Rote Paprika","code":"20087","label":"Poivron rouge, cru","prep":"Pas de préparation","dqr":3.11,"ef":0.0803,"c":0.715,"water":0.294,"eut":9.15e-05,"mj":17.1},
  "37935":{"name":"Tofu natur","code":"20904","label":"Tofu, nature","prep":"Micro-onde","dqr":2.04,"ef":0.11,"c":1,"water":0.258,"eut":0.000176,"mj":27.5},
  "38002":{"name":"Feta","code":"12061","label":"Feta de brebis","prep":"Pas de préparation","dqr":2.38,"ef":0.795,"c":6.37,"water":0.585,"eut":0.000568,"mj":36.7,"note":"Schafmilch"},
  "38136":{"name":"Haferdrink","code":"18905","label":"Boisson à base d'avoine, nature","prep":"Pas de préparation","dqr":2.09,"ef":0.0763,"c":0.566,"water":0.382,"eut":0.000216,"mj":9.58},
  "38141":{"name":"Ei ohne Schale","code":"22000","label":"Oeuf, cru","prep":"Pas de préparation","dqr":2.44,"ef":0.26,"c":1.88,"water":0.783,"eut":0.00052,"mj":16.6},
  "38192":{"name":"Brokkoli","code":"20057","label":"Brocoli, cru","prep":"Pas de préparation","dqr":3.27,"ef":0.0944,"c":0.951,"water":1.01,"eut":0.000124,"mj":10.9},
  "38203":{"name":"Gurke","code":"20019","label":"Concombre, pulpe et peau, cru","prep":"Pas de préparation","dqr":2.64,"ef":0.0498,"c":0.512,"water":0.333,"eut":5.8e-05,"mj":7.85},
  "38205":{"name":"Tomaten","code":"20047_1","label":"Tomate, crue","prep":"Pas de préparation","dqr":2.77,"ef":0.0854,"c":0.75,"water":1.27,"eut":0.000111,"mj":10.2},
  "38211":{"name":"Möhren","code":"20009","label":"Carotte, crue","prep":"Pas de préparation","dqr":2.24,"ef":0.0453,"c":0.396,"water":0.362,"eut":5.73e-05,"mj":5.53},
  "38221":{"name":"Haselnüsse","code":"15004","label":"Noisette","prep":"Pas de préparation","dqr":3.71,"ef":0.877,"c":4.81,"water":11.7,"eut":0.00138,"mj":34.2},
  "38232":{"name":"Sonnenblumenkerne","code":"15011","label":"Tournesol, graine","prep":"Pas de préparation","dqr":2.57,"ef":0.368,"c":2.91,"water":1.04,"eut":0.00133,"mj":23.8},
  "38240":{"name":"Sojajoghurt","code":"19693","label":"Dessert au soja, nature, rayon frais","prep":"Pas de préparation","dqr":1.72,"ef":0.126,"c":1.21,"water":0.491,"eut":0.000199,"mj":26.5,"note":"Sojadessert natur, gekühlt"},
  "38263":{"name":"Vollmilch","code":"19024","label":"Lait entier, pasteurisé","prep":"Pas de préparation","dqr":1.2,"ef":0.137,"c":1.46,"water":0.174,"eut":0.000124,"mj":8.58},
  "38277":{"name":"Gouda","code":"12736","label":"Gouda","prep":"Pas de préparation","dqr":2.21,"ef":0.645,"c":6.37,"water":0.861,"eut":0.000673,"mj":37.7},
  "38285":{"name":"Magerquark","code":"19644","label":"Fromage blanc nature, 0% MG","prep":"Pas de préparation","dqr":1.55,"ef":0.183,"c":1.81,"water":0.282,"eut":0.000292,"mj":17.5,"note":"Fromage blanc, fettfrei"},
  "38433":{"name":"Spinat","code":"20059","label":"Épinard, cru","prep":"Pas de préparation","dqr":2.58,"ef":0.0464,"c":0.423,"water":0.259,"eut":5.23e-05,"mj":7.56},
  "38435":{"name":"Walnüsse","code":"15005","label":"Noix, séchée, cerneaux","prep":"Pas de préparation","dqr":2.84,"ef":0.562,"c":4.11,"water":9.09,"eut":0.000595,"mj":48},
  "38437":{"name":"Erdnüsse","code":"15037","label":"Cacahuète, grillée","prep":"Pas de préparation","dqr":3.46,"ef":0.638,"c":4.18,"water":14.6,"eut":0.00123,"mj":21.2},
  "38440":{"name":"Lachs","code":"26036","label":"Saumon, cru, élevage","prep":"Pas de préparation","dqr":2.52,"ef":0.745,"c":5.55,"water":1.12,"eut":0.00126,"mj":69.8,"note":"Zuchtlachs"},
  "38529":{"name":"Eisbergsalat","code":"20200","label":"Laitue iceberg, crue","prep":"Pas de préparation","dqr":2.33,"ef":0.0905,"c":0.957,"water":0.678,"eut":0.000137,"mj":14.4},
  "38557":{"name":"Erbsen · TK","code":"20084","label":"Petits pois, surgelés, crus","prep":"Pas de préparation","dqr":1.76,"ef":0.119,"c":0.81,"water":0.66,"eut":0.000173,"mj":20.1},
  "38559":{"name":"Erdnussmus","code":"15202","label":"Beurre de cacahuète ou Pâte d'arachide","prep":"Pas de préparation","dqr":3.13,"ef":0.558,"c":4.06,"water":9.27,"eut":0.000932,"mj":53.2,"note":"Erdnusspaste oder -butter"},
  "38563":{"name":"Mandeln","code":"15000","label":"Amande (avec peau)","prep":"Pas de préparation","dqr":3.1,"ef":0.746,"c":2.63,"water":30.9,"eut":0.000899,"mj":25.3},
  "38565":{"name":"Pistazien","code":"15044","label":"Pistache, grillée","prep":"Pas de préparation","dqr":4.23,"ef":0.679,"c":7.22,"water":15.1,"eut":0.0013,"mj":29.7,"note":"Geröstete Kerne"},
  "38570":{"name":"Ackerbohnen","code":"20518","label":"Fève, sèche","prep":"Pas de préparation","dqr":3.13,"ef":0.101,"c":0.858,"water":0.15,"eut":0.000253,"mj":13.7},
  "38571":{"name":"Kidneybohnen","code":"20525","label":"Haricot rouge, sec","prep":"Pas de préparation","dqr":3.27,"ef":0.101,"c":0.858,"water":0.15,"eut":0.000253,"mj":13.7},
  "38575":{"name":"Linsen","code":"20504","label":"Lentille, sèche","prep":"Pas de préparation","dqr":2.55,"ef":0.152,"c":0.581,"water":0.13,"eut":0.000469,"mj":13.1},
  "38576":{"name":"Erbsen","code":"20515","label":"Pois cassé, sec","prep":"Pas de préparation","dqr":3.5,"ef":0.109,"c":0.75,"water":0.247,"eut":0.000373,"mj":12.6,"note":"Schälerbsen"},
  "38579":{"name":"Kichererbsen","code":"20516","label":"Pois chiche, sec","prep":"Pas de préparation","dqr":3.68,"ef":0.127,"c":0.899,"water":0.254,"eut":0.000382,"mj":14.5},
  "38581":{"name":"Sojadrink","code":"18900","label":"Boisson au soja, nature","prep":"Pas de préparation","dqr":2.06,"ef":0.039,"c":0.427,"water":0.0786,"eut":7.96e-05,"mj":6.58},
  "38596":{"name":"Milch · laktosefrei","code":"19024","label":"Lait entier, pasteurisé","prep":"Pas de préparation","dqr":1.2,"ef":0.137,"c":1.46,"water":0.174,"eut":0.000124,"mj":8.58,"note":"Vollmilch, Behandlung der Laktose nicht modelliert"},
  "38605":{"name":"Naturjoghurt","code":"19593","label":"Yaourt, lait fermenté ou spécialité laitière, nature","prep":"Pas de préparation","dqr":1.22,"ef":0.19,"c":1.89,"water":0.342,"eut":0.000211,"mj":25.1,"note":"Naturjoghurt allgemein"},
  "38606":{"name":"Joghurt · laktosefrei","code":"19593","label":"Yaourt, lait fermenté ou spécialité laitière, nature","prep":"Pas de préparation","dqr":1.22,"ef":0.19,"c":1.89,"water":0.342,"eut":0.000211,"mj":25.1,"note":"Naturjoghurt allgemein, Behandlung der Laktose nicht modelliert"},
  "38618":{"name":"Cheddar","code":"12726","label":"Cheddar","prep":"Pas de préparation","dqr":1.79,"ef":0.672,"c":6.65,"water":0.888,"eut":0.000678,"mj":37.6},
  "38681":{"name":"Körniger Frischkäse","code":null},
  "38683":{"name":"Skyr","code":null},
  "38825":{"name":"Schweinefilet","code":"28204","label":"Porc, filet mignon, cru","prep":"Pas de préparation","dqr":2.85,"ef":0.819,"c":6.58,"water":2.16,"eut":0.000882,"mj":56.5},
  "38867":{"name":"Hähnchenbrust","code":"36017","label":"Poulet, filet, sans peau, cru","prep":"Pas de préparation","dqr":2.09,"ef":0.941,"c":5.58,"water":2.49,"eut":0.00102,"mj":52.9},
  "38903":{"name":"Kochschinken","code":"28900","label":"Jambon cuit, supérieur","prep":"Pas de préparation","dqr":2.97,"ef":0.972,"c":7.65,"water":2.48,"eut":0.00113,"mj":77.4},
  "38917":{"name":"Bulgur","code":"9690","label":"Boulgour de blé, cru","prep":"Pas de préparation","dqr":3.27,"ef":0.112,"c":0.949,"water":0.496,"eut":0.000264,"mj":8.18},
  "38969":{"name":"Soja · angereichert","code":"18901","label":"Boisson au soja, nature, enrichie en calcium","prep":"Réfrigéré chez le consommateur","dqr":2.11,"ef":0.0419,"c":0.435,"water":0.0815,"eut":8.27e-05,"mj":7.59,"note":"Mit Calcium angereichert"},
  "39114":{"name":"Putenbrust","code":"36304","label":"Dinde, escalope, crue","prep":"Pas de préparation","dqr":2.13,"ef":0.941,"c":5.58,"water":2.49,"eut":0.00102,"mj":52.9,"note":"Putenschnitzel"},
  "39213":{"name":"Rindersteak","code":"6111","label":"Boeuf, faux-filet, cru","prep":"Pas de préparation","dqr":2.85,"ef":2.7,"c":28.9,"water":2.39,"eut":0.00119,"mj":61,"note":"Rücken, im Modell Roastbeef"},
  "40096":{"name":"Kidneybohnen","code":"20503","label":"Haricot rouge, cuit","prep":"Micro-onde","dqr":3.13,"ef":0.0668,"c":0.585,"water":0.116,"eut":0.00015,"mj":12},
  "40199":{"name":"Seitan","code":"25598","label":"Seitan, préemballé","prep":"Poêle","dqr":2.17,"ef":0.205,"c":1.82,"water":0.455,"eut":0.000389,"mj":37.9},
  "41008":{"name":"Rote Linsen","code":"20589","label":"Lentille corail, cuite","prep":"Micro-onde","dqr":3.01,"ef":0.0887,"c":0.466,"water":0.107,"eut":0.000243,"mj":11.7},
  "41981":{"name":"Rinderhack","code":"6254","label":"Bœuf, steak haché 15% MG, cru","prep":"Pas de préparation","dqr":2.89,"ef":3.35,"c":35.7,"water":2.98,"eut":0.00154,"mj":89.8,"note":"Modell mit 15 % Fett"},
  "42409":{"name":"Kichererbsen","code":"20507","label":"Pois chiche, cuit","prep":"Pas de préparation","dqr":2.71,"ef":0.0781,"c":0.603,"water":0.161,"eut":0.000206,"mj":12.3},
  "43318":{"name":"Hummus","code":"25621","label":"Houmous","prep":"Pas de préparation","dqr":1.89,"ef":0.194,"c":1.11,"water":1.27,"eut":0.000318,"mj":25.5},
  "45370":{"name":"Kidneybohnen · Dose","code":"20524","label":"Haricot rouge, appertisé, égoutté","prep":"Micro-onde","dqr":2.99,"ef":0.149,"c":1.45,"water":0.285,"eut":0.000401,"mj":21.5},
  "45895":{"name":"Kichererbsen · Dose","code":"20532","label":"Pois chiche, appertisé, égoutté","prep":"Pas de préparation","dqr":3.35,"ef":0.264,"c":2.2,"water":0.529,"eut":0.000838,"mj":24.7},
  "46106":{"name":"Linsen · Dose","code":"20510","label":"Lentille, cuisinée, appertisée, égouttée","prep":"Micro-onde","dqr":2.67,"ef":0.195,"c":1.13,"water":0.252,"eut":0.000601,"mj":19.9,"note":"Gegarte Linsenkonserve"}
};
const priceBook = {
  "1":{"type":"o","cents":309,"grams":200,"product":"Taifun Räuchertofu Klassik, 200 g","source":"erdreich-bio.de","url":"https://shop.erdreich-bio.de/produkte/detail/2338/raeuchertofu-klassik-200g"},
  "2":{"type":"w","cents":219,"grams":70,"product":"Billie Green Baguette-Style, 70 g","source":"EDEKA Baumschulenstraße","url":"https://wolt.com/de/deu/berlin/venue/edeka-baumschulenstrae/items/kase-wurstalternativen-103"},
  "3":{"type":"e","cents":179,"grams":90,"product":"EDEKA Bio Linsenwaffeln, 90 g","source":"EDEKA24","url":"https://edeka24.de/Lebensmittel/Suess-Salzig/Chips-Knabbereien/EDEKA-Bio-Linsenwaffeln-90G.html"},
  "4":{"type":"w","cents":399,"grams":125,"product":"Seeberger Crunchy Fava-Snack, 125 g","source":"EDEKA Essberg","url":"https://wolt.com/de/deu/hanover/venue/edeka-essberg23/items/gewurzte-nusse-202"},
  "5":{"type":"o","cents":950,"grams":500,"product":"KoRo Favabohnen Jalapeño, 500 g","source":"korodrogerie.de","url":"https://www.korodrogerie.de/geroestete-favabohnen-jalapeno-500-g"},
  "6":{"type":"o","cents":399,"grams":200,"product":"Tempeh Soja Natur, 200 g","source":"Biohof Scharf","url":"https://www.biohof-scharf.de/p/tempeh-soja-natur-28600","date":"13.12.2026"},
  "7":{"type":"o","cents":199,"grams":200,"product":"Taifun Tofu natur, 200 g","source":"plantful.de","url":"https://plantful.de/Taifun-Tofu-Natur-Bio-200-g"},
  "8":{"type":"o","cents":185,"grams":300,"product":"dmBio Linsenfusilli, 300 g","source":"dm.de","url":"https://www.dm.de/p/d/1517830/dmbio-nudeln-fusilli-aus-roten-linsen"},
  "9":{"type":"o","cents":299,"grams":100,"product":"Wheaty Seitami, 100 g","source":"gut-wilhelmsdorf.de","url":"https://www.gut-wilhelmsdorf.de/p/wheaty-veganer-aufschnitt-seitami-37144"},
  "10":{"type":"o","cents":1200,"grams":1000,"product":"KoRo geröstete Kichererbsen, 1 kg","source":"korodrogerie.de","url":"https://www.korodrogerie.de/kichererbsen-geroestet-und-gesalzen-1-kg"},
  "11":{"type":"o","cents":1400,"grams":750,"product":"KoRo schwarze Sojabohnen, 750 g","source":"korodrogerie.de","url":"https://www.korodrogerie.de/geroestete-und-gesalzene-schwarze-sojabohnen-750-g"},
  "12":{"type":"o","cents":269,"grams":135,"product":"Nabio Bayerische Art, 135 g","source":"taleoo.de","url":"https://taleoo.de/nabio/","note":"Regulärer Vergleichspreis"},
  "13":{"type":"w","cents":299,"grams":1000,"product":"vly ungesüßt, 1 l","source":"EDEKA Dörfer","url":"https://wolt.com/de/deu/dortmund/venue/edeka-doerfer/items/milch-sahnealternativen-67"},
  "14":{"type":"w","cents":219,"grams":400,"product":"Alpro Skyr-Alternative ohne Zucker, 400 g","source":"EDEKA Gelver","url":"https://wolt.com/de/deu/berlin/venue/edeka-gelver/items/joghurt-dessertalternativen-74"},
  "15":{"type":"w","cents":249,"grams":140,"product":"Violife Cheddargeschmack, 140 g","source":"EDEKA Turgut","url":"https://wolt.com/de/deu/munich/venue/edeka-turgut/items/wurst-kasealternativen-60","note":"Ähnliche Sorte als Preisbeispiel"},
  "16":{"type":"o","cents":699,"grams":170,"product":"nu3 Bio-Erbsenprotein, 170 g","source":"shop-apotheke.com","url":"https://www.shop-apotheke.com/fitness/8101157/nu3-premium-vegan-protein-erbse.htm","note":"UVP statt Aktionspreis"},
  "17":{"type":"o","cents":2499,"grams":1000,"product":"Bulk Sojaprotein-Isolat","source":"bulk.com","url":"https://www.bulk.com/de/products/soja-protein-isolat-90-de/bpb-spi9-0000","note":"Regulärer Preis, 1-kg-Auswahl angenommen"},
  "18":{"type":"o","cents":1195,"grams":300,"product":"Naduria Whey neutral, 300 g","source":"dm.de","url":"https://www.dm.de/p/d/1562887/naduria-whey-proteinpulver-geschmacksneutral-ungesuesst"},
  "19":{"type":"m","cents":219,"grams":500,"product":"Mestemacher Dinkel & Grünkern, 500 g","source":"SupermarktCheck","url":"https://www.supermarktcheck.de/edeka-center/sortiment/dinkelbrot/","note":"Ähnliches Brot, gemeldeter EDEKA-Center-Preis"},
  "20":{"type":"w","cents":199,"grams":150,"product":"Almette Natur, 150 g","source":"EDEKA Große","url":"https://wolt.com/de/deu/osnabruck/venue/edeka-grosse/items/frischkase-78"},
  "21":{"type":"m","cents":89,"grams":250,"product":"d’aucy Weiße Bohnen, Preis je Dose","source":"SupermarktCheck","url":"https://www.supermarktcheck.de/kaufland/sortiment/hersteller/daucy/","note":"Kaufland-Meldung, 250 g abgetropft angenommen"},
  "22":{"type":"m","cents":229,"grams":50,"product":"Rinatura Curry mild, 50 g","source":"SupermarktCheck","url":"https://www.supermarktcheck.de/product/28890-rinatura-bio-curry","note":"Ähnliche Mischung, gemeldeter Marktkauf-Preis"},
  "37914":{"type":"e","cents":89,"grams":500,"product":"Bio-Haferflocken zart, 500 g","source":"EDEKA24","url":"https://edeka24.de/Lebensmittel/Fruehstueck-Snacks/Getreideflocken/EDEKA-Bio-Haferflocken-zart-500G.html"},
  "37919":{"type":"e","cents":329,"grams":1000,"product":"Alnatura Langkornreis, 1 kg","source":"EDEKA24","url":"https://edeka24.de/Lebensmittel/Beilagen/Reis/Alnatura-Bio-Langkorn-Reis-parboiled-1KG.html","note":"Parboiled als Vergleichspreis"},
  "37922":{"type":"w","cents":119,"grams":500,"product":"Bio-Vollkornpenne, 500 g","source":"EDEKA Weiß","url":"https://wolt.com/de/deu/berlin/venue/edeka-wei/items/vorratsschrank-225","note":"Auch für Vollkornspaghetti angesetzt"},
  "37929":{"type":"w","cents":269,"grams":500,"product":"GUT&GÜNSTIG rote Paprika, 500 g","source":"EDEKA Weiß","url":"https://wolt.com/de/deu/berlin/venue/edeka-wei/items/tomaten-gurke-paprika-29"},
  "37935":{"type":"w","cents":299,"grams":400,"product":"Bio-Tofu natur, 2 × 200 g","source":"EDEKA Weiß","url":"https://wolt.com/de/deu/berlin/venue/edeka-wei/items/tofu-fleischalternativen-100"},
  "37936":{"type":"o","cents":319,"grams":400,"product":"Seidentofu, 400 g","source":"abokiste.de","url":"https://www.abokiste.de/produkte/detail/1954/seidentofu"},
  "38002":{"type":"w","cents":329,"grams":200,"product":"GUT&GÜNSTIG Feta, 200 g","source":"EDEKA Weiß","url":"https://wolt.com/de/deu/berlin/venue/edeka-wei/items/mozzarella-feta-79"},
  "38110":{"type":"w","cents":259,"grams":500,"product":"Harry Roggenvollkornbrot, 500 g","source":"EDEKA Weiß","url":"https://wolt.com/de/deu/berlin/venue/edeka-wei/items/geschnittenes-brot-toast-39"},
  "38113":{"type":"w","cents":109,"grams":220,"product":"GUT&GÜNSTIG Kaiserbrötchen, 4 Stück à 55 g","source":"EDEKA Weiß","url":"https://wolt.com/de/deu/berlin/venue/edeka-wei/items/backwaren-37"},
  "38136":{"type":"w","cents":299,"grams":1000,"product":"Alpro Hafer ohne Zucker, 1 l","source":"EDEKA Weiß","url":"https://wolt.com/de/deu/berlin/venue/edeka-wei/items/milch-sahnealternativen-67","note":"1 l ≈ 1 kg"},
  "38141":{"type":"w","cents":369,"grams":550,"product":"Herzstücke Freilandeier, 10 Stück","source":"EDEKA Rauch","url":"https://wolt.com/de/deu/hanover/venue/edeka-rauch/items/eier-63","note":"10 × 55 g ohne Schale angenommen"},
  "38147":{"type":"w","cents":339,"grams":2000,"product":"Äpfel Elstar, 2 kg","source":"EDEKA Weiß","url":"https://wolt.com/de/deu/berlin/venue/edeka-wei/items/obst-19"},
  "38178":{"type":"w","cents":159,"grams":25,"product":"Basilikum, 25 g","source":"EDEKA Weiß","url":"https://wolt.com/de/deu/berlin/venue/edeka-wei/items/krauter-sprossen-35"},
  "38192":{"type":"w","cents":199,"grams":500,"product":"Brokkoli, 500 g","source":"EDEKA Weiß","url":"https://wolt.com/de/deu/berlin/venue/edeka-wei/items/kohl-staudengemuse-30"},
  "38201":{"type":"w","cents":239,"grams":2000,"product":"Zwiebeln, 2 kg","source":"EDEKA Weiß","url":"https://wolt.com/de/deu/berlin/venue/edeka-wei/items/zwiebeln-lauch-knoblauch-32"},
  "38203":{"type":"w","cents":149,"grams":400,"product":"Bio-Salatgurke, 1 Stück","source":"EDEKA Weiß","url":"https://wolt.com/de/deu/berlin/venue/edeka-wei/items/tomaten-gurke-paprika-29","note":"400 g angenommen"},
  "38205":{"type":"w","cents":219,"grams":500,"product":"Tomaten, 500 g","source":"EDEKA Weiß","url":"https://wolt.com/de/deu/berlin/venue/edeka-wei/items/tomaten-gurke-paprika-29"},
  "38207":{"type":"e","cents":119,"grams":140,"product":"Herzstücke Gemüsemais, 150-g-Dose","source":"EDEKA24","url":"https://www.edeka24.de/Lebensmittel/Konserven/EDEKA-Herzstuecke-Gemuesemais-150G.html","note":"140 g abgetropft"},
  "38211":{"type":"w","cents":239,"grams":1000,"product":"Möhren, 1 kg","source":"EDEKA Weiß","url":"https://wolt.com/de/deu/berlin/venue/edeka-wei/items/gemuse-27"},
  "38221":{"type":"e","cents":379,"grams":200,"product":"GUT&GÜNSTIG Haselnusskerne, 200 g","source":"EDEKA24","url":"https://edeka24.de/Lebensmittel/Backen-Desserts/Nuesse-mehr/GUT-GUeNSTIG-Haselnusskerne-ganz-200-g.html"},
  "38230":{"type":"e","cents":219,"grams":500,"product":"Alnatura Leinsamen, 500 g","source":"EDEKA24","url":"https://www.edeka24.de/Lebensmittel/Beilagen/Samen-Saaten/Alnatura-Bio-Leinsamen-500G.html"},
  "38232":{"type":"e","cents":209,"grams":500,"product":"Alnatura Sonnenblumenkerne, 500 g","source":"EDEKA24","url":"https://www.edeka24.de/Lebensmittel/Beilagen/Samen-Saaten/Alnatura-Bio-Sonnenblumenkerne-500G.html"},
  "38236":{"type":"e","cents":199,"grams":150,"product":"Bio-Sojaschnetzel, 150 g","source":"EDEKA24","url":"https://www.edeka24.de/EDEKA-Bio-My-Veggie-Sojaschnetzel-150G.html","note":"Vergleichspreis für feines Granulat"},
  "38240":{"type":"w","cents":289,"grams":400,"product":"Alpro Soja ohne Zucker, 400 g","source":"EDEKA Weiß","url":"https://wolt.com/de/deu/berlin/venue/edeka-wei/items/joghurt-dessertalternativen-74"},
  "38256":{"type":"w","cents":239,"grams":400,"product":"Weiße Champignons, 400 g","source":"EDEKA Weiß","url":"https://wolt.com/de/deu/berlin/venue/edeka-wei/items/pilze-33"},
  "38263":{"type":"w","cents":129,"grams":1000,"product":"GUT&GÜNSTIG frische Vollmilch, 1 l","source":"EDEKA Weiß","url":"https://wolt.com/de/deu/berlin/venue/edeka-wei/items/milch-64","note":"1 l ≈ 1 kg"},
  "38277":{"type":"w","cents":459,"grams":450,"product":"GUT&GÜNSTIG Gouda jung, 450 g","source":"EDEKA Weiß","url":"https://wolt.com/de/deu/berlin/venue/edeka-wei/items/stuck-reibekase-77"},
  "38285":{"type":"w","cents":169,"grams":500,"product":"GUT&GÜNSTIG Magerquark, 500 g","source":"EDEKA Weiß","url":"https://wolt.com/de/deu/berlin/venue/edeka-wei/items/skyr-quark-71"},
  "38318":{"type":"w","cents":119,"grams":200,"product":"Born Senf mittelscharf, 200 ml","source":"EDEKA Weiß","url":"https://wolt.com/de/deu/berlin/venue/edeka-wei/items/senf-grillsaucen-250","note":"200 ml ≈ 200 g"},
  "38324":{"type":"w","cents":619,"grams":100,"product":"Ostmann Pfeffer schwarz gemahlen, 100 g","source":"EDEKA Weiß","url":"https://wolt.com/de/deu/berlin/venue/edeka-wei/items/salz-pfeffer-255"},
  "38433":{"type":"w","cents":299,"grams":500,"product":"Blattspinat, 500 g","source":"EDEKA Weiß","url":"https://wolt.com/de/deu/berlin/venue/edeka-wei/items/salat-grunes-34"},
  "38435":{"type":"e","cents":259,"grams":200,"product":"GUT&GÜNSTIG Walnusskerne, 200 g","source":"EDEKA24","url":"https://www.edeka24.de/Gut-Guenstig-Walnusskerne-200G.html"},
  "38437":{"type":"e","cents":149,"grams":200,"product":"GUT&GÜNSTIG geröstete Erdnüsse, 200 g","source":"EDEKA24","url":"https://www.edeka24.de/Lebensmittel/Suess-Salzig/Gut-Guenstig-Erdnuesse-geroestet-gesalzen-200G.html","note":"Gesalzene Variante als Preisbeispiel"},
  "38440":{"type":"w","cents":649,"grams":250,"product":"GUT&GÜNSTIG Lachsportionen, 2 × 125 g","source":"EDEKA Weiß","url":"https://wolt.com/de/deu/berlin/venue/edeka-wei/items/tiefkuhl-fisch-meeresfruchte-211","note":"Tiefgekühlte Ware als Preisbeispiel"},
  "38529":{"type":"w","cents":149,"grams":500,"product":"Eisbergsalat, 1 Stück","source":"EDEKA Weiß","url":"https://wolt.com/de/deu/berlin/venue/edeka-wei/items/salat-grunes-34","note":"500 g essbarer Anteil angenommen"},
  "38557":{"type":"w","cents":269,"grams":450,"product":"Herzstücke junge Erbsen, 450 g","source":"Nah & Gut Mund","url":"https://wolt.com/de/deu/berlin/venue/nah-gut-mund-1/items/tiefkuhl-gemuse-krauter-220"},
  "38559":{"type":"e","cents":289,"grams":250,"product":"Alnatura Erdnussmus, 250 g","source":"EDEKA24","url":"https://www.edeka24.de/Bio-Produkte/Fruehstuecksartikel-von-Alnatura/Alnatura-Bio-Erdnussmus-ohne-Salz-250G.html"},
  "38563":{"type":"e","cents":259,"grams":200,"product":"GUT&GÜNSTIG ganze Mandeln, 200 g","source":"EDEKA24","url":"https://www.edeka24.de/Gut-Guenstig-Mandeln-200G.html"},
  "38565":{"type":"e","cents":439,"grams":50,"product":"Herzstücke Pistazienkerne, 50 g","source":"EDEKA24","url":"https://www.edeka24.de/EDEKA-Herzstuecke-Pistazienkerne-gruen-geschaelt-50G.html","note":"Kleine Packung geschälter Kerne"},
  "38570":{"type":"o","cents":599,"grams":800,"product":"Garrido Dicke Bohnen mit Schale, 800 g","source":"topkar.de","url":"https://www.topkar.de/collections/alle-produkte/products/garrido-dicke-bohnen-getrocknet-mit-schale-19366"},
  "38571":{"type":"e","cents":249,"grams":500,"product":"Müller’s Mühle rote Kidneybohnen, 500 g","source":"EDEKA24","url":"https://edeka24.de/Lebensmittel/Beilagen/Huelsenfruechte/Mueller-s-Muehle-Red-Kidney-Bohnen-500-g.html"},
  "38575":{"type":"e","cents":149,"grams":500,"product":"Bio-Rotlinsen, geölt, 500 g","source":"EDEKA24","url":"https://www.edeka24.de/Lebensmittel/Beilagen/Huelsenfruechte/EDEKA-Bio-Rote-Linsen-geoelt-500G.html","note":"Rote Linsen als Vergleichspreis"},
  "38576":{"type":"e","cents":169,"grams":500,"product":"Müller’s Mühle grüne Schälerbsen, 500 g","source":"EDEKA24","url":"https://edeka24.de/Lebensmittel/Beilagen/Huelsenfruechte/Mueller-s-Muehle-Gruene-Schaelerbsen-halb-500-g.html"},
  "38579":{"type":"e","cents":149,"grams":500,"product":"Bio-Kichererbsen, 500 g","source":"EDEKA24","url":"https://edeka24.de/Lebensmittel/Beilagen/Huelsenfruechte/EDEKA-Bio-Kichererbsen-500G.html"},
  "38581":{"type":"e","cents":115,"grams":1000,"product":"Bio-Sojadrink ohne Zucker, 1 l","source":"EDEKA24","url":"https://www.edeka24.de/Bio-Produkte/Bio-Marken/EDEKA-Bio/EDEKA-Bio-Soja-Natur-ohne-Zucker-1L.html","note":"1 l ≈ 1 kg"},
  "38587":{"type":"w","cents":299,"grams":2500,"product":"Kartoffeln, 2,5 kg","source":"EDEKA Weiß","url":"https://wolt.com/de/deu/berlin/venue/edeka-wei/items/gemuse-27"},
  "38596":{"type":"w","cents":169,"grams":1000,"product":"Herzstücke laktosefreie H-Vollmilch, 1 l","source":"EDEKA Weiß","url":"https://wolt.com/de/deu/berlin/venue/edeka-wei/items/milch-64","note":"1 l ≈ 1 kg"},
  "38605":{"type":"w","cents":119,"grams":500,"product":"GUT&GÜNSTIG Joghurt mild 3,5 %, 500 g","source":"EDEKA Weiß","url":"https://wolt.com/de/deu/berlin/venue/edeka-wei/items/joghurt-desserts-68","note":"Ähnliche Fettstufe, Rezeptur kann abweichen"},
  "38606":{"type":"w","cents":119,"grams":500,"product":"Herzstücke laktosefreier Naturjoghurt 3,8 %, 500 g","source":"EDEKA Weiß","url":"https://wolt.com/de/deu/berlin/venue/edeka-wei/items/joghurt-desserts-68"},
  "38618":{"type":"w","cents":269,"grams":175,"product":"Herzstücke Cheddar 50 % i. Tr., 175 g","source":"EDEKA Weiß","url":"https://wolt.com/de/deu/berlin/venue/edeka-wei/items/kase-75"},
  "38648":{"type":"w","cents":389,"grams":225,"product":"Dodoni Halloumi natur, 225 g","source":"EDEKA Pfersee","url":"https://wolt.com/de/deu/augsburg/venue/edeka-pfersee/items/kasespezialitaten-81"},
  "38681":{"type":"w","cents":139,"grams":150,"product":"Bio-Körniger Frischkäse, 150 g","source":"EDEKA Weiß","url":"https://wolt.com/de/deu/berlin/venue/edeka-wei/items/frischkase-78"},
  "38683":{"type":"w","cents":179,"grams":500,"product":"GUT&GÜNSTIG Skyr natur, 500 g","source":"EDEKA Weiß","url":"https://wolt.com/de/deu/berlin/venue/edeka-wei/items/joghurt-desserts-68"},
  "38746":{"type":"w","cents":189,"grams":460,"product":"Bio-Rapsöl, 500 ml","source":"EDEKA Weiß","url":"https://wolt.com/de/deu/berlin/venue/edeka-wei/items/saucen-ole-gewurze-247","note":"500 ml ≈ 460 g"},
  "38763":{"type":"e","cents":89,"grams":500,"product":"Bad Reichenhaller Jodsalz, 500 g","source":"EDEKA24","url":"https://www.edeka24.de/Lebensmittel/Wuerzmittel-Bruehen/Salz/Bad-Reichenhaller-Jodsalz-500G.html"},
  "38825":{"type":"w","cents":2099,"grams":1000,"product":"Schweinefilet lang, Kilopreis","source":"EDEKA Schatz Miraustraße","url":"https://wolt.com/de/deu/berlin/venue/edeka-schatz-miraustrae/items/schwein-52"},
  "38867":{"type":"w","cents":679,"grams":600,"product":"GUT&GÜNSTIG Brustfilet, 600 g","source":"EDEKA Georg","url":"https://wolt.com/de/deu/frankfurt/venue/edeka-georg/items/fleisch-fisch-51"},
  "38903":{"type":"w","cents":199,"grams":200,"product":"GUT&GÜNSTIG Hinterkochschinken, 200 g","source":"EDEKA Weiß","url":"https://wolt.com/de/deu/berlin/venue/edeka-wei/items/schinken-speck-56"},
  "38917":{"type":"w","cents":179,"grams":500,"product":"EDEKA Bulgur, 500 g","source":"EDEKA Große","url":"https://wolt.com/de/deu/osnabruck/venue/edeka-grosse/items/getreide-hulsenfruchte-228"},
  "38957":{"type":"w","cents":589,"grams":1000,"product":"Bio-Ingwer lose, Kilopreis","source":"EDEKA Weiß","url":"https://wolt.com/de/deu/berlin/venue/edeka-wei/items/gemuse-27"},
  "38959":{"type":"o","cents":399,"grams":250,"product":"Lupinenmehl, 250 g","source":"oekobox-online.de","url":"https://oekobox-online.de/v3/shop/gemuesegaertner/s2/C5.0.243C/item.jsp?id=30572"},
  "38960":{"type":"o","cents":650,"grams":1000,"product":"Gelbes Erbsenmehl, 1 kg","source":"wagnermuehle.shop","url":"https://www.wagnermuehle.shop/p/erbsenmehl-gelb-1-kg"},
  "38969":{"type":"w","cents":299,"grams":1000,"product":"Alpro Soja ohne Zucker, 1 l","source":"EDEKA Weiß","url":"https://wolt.com/de/deu/berlin/venue/edeka-wei/items/milch-sahnealternativen-67","note":"Preismodell für angereicherte Sorte · 1 l ≈ 1 kg"},
  "39114":{"type":"w","cents":969,"grams":1000,"product":"GUT&GÜNSTIG Putenbrustfilet, 1 kg","source":"EDEKA Am Treff","url":"https://wolt.com/de/deu/halle-saale/venue/edeka-am-treff/items/fleisch-fisch-45"},
  "39116":{"type":"a","cents":79,"grams":100,"product":"Pollo Fino mit Haut ohne Knochen, 100 g","source":"EDEKA Sonnenburg","url":"https://www.edekasonnenburg.de/wp-content/uploads/2026/11/EDEKA-Sonnenburg-Prospekt-KW46-2026.pdf#page=5","note":"Angebot EDEKA Sonnenburg, KW 46/2026"},
  "39213":{"type":"w","cents":1390,"grams":300,"product":"Maredo Rumpsteak, 300 g","source":"EDEKA Shariat","url":"https://wolt.com/de/deu/dusseldorf/venue/edeka-shariat-1/items/rind-kalb-95","note":"Markensteak aus dem Rücken"},
  "39343":{"type":"g","base":38825,"raw":120,"cooked":95},
  "39608":{"type":"w","cents":88,"grams":70,"product":"Dinkel-Rosenbrötchen, 70 g","source":"EDEKA Haas","url":"https://wolt.com/de/deu/villingen-schwenningen/venue/edeka-haas-9b159c/items/brotchen-baguette-ciabatta-29","note":"Ersatz für Dinkelvollkorn"},
  "39702":{"type":"g","base":38825,"raw":120,"cooked":95},
  "39798":{"type":"g","base":39213,"raw":200,"cooked":160},
  "40096":{"type":"g","base":38571,"raw":100,"cooked":240},
  "40199":{"type":"o","cents":399,"grams":200,"product":"Seitan natur, 200 g","source":"regionalwert-frischekiste.de","url":"https://www.regionalwert-frischekiste.de/p/seitan-natur-10570"},
  "41008":{"type":"g","base":38575,"raw":100,"cooked":270},
  "41255":{"type":"g","base":38867,"raw":150,"cooked":135},
  "41307":{"type":"g","base":39213,"raw":200,"cooked":150},
  "41398":{"type":"g","base":38440,"raw":125,"cooked":110},
  "41493":{"type":"g","base":38867,"raw":150,"cooked":110},
  "41675":{"type":"g","base":38867,"raw":150,"cooked":115},
  "41981":{"type":"w","cents":629,"grams":500,"product":"GUT&GÜNSTIG Rinderhack, 500 g","source":"EDEKA Dörflinger","url":"https://wolt.com/de/deu/ulm/venue/edeka-doerflinger/items/rind-kalb-47"},
  "42020":{"type":"g","base":39116,"raw":150,"cooked":105},
  "42372":{"type":"g","base":39114,"raw":150,"cooked":110},
  "42409":{"type":"g","base":38579,"raw":100,"cooked":210},
  "42627":{"type":"g","base":39213,"raw":200,"cooked":150},
  "42636":{"type":"g","base":38867,"raw":150,"cooked":115},
  "42704":{"type":"g","base":38440,"raw":125,"cooked":115},
  "43119":{"type":"w","cents":449,"grams":400,"product":"GUT&GÜNSTIG Bratwurst, 400 g","source":"EDEKA Weiß","url":"https://wolt.com/de/deu/berlin/venue/edeka-wei/items/wurstchen-49"},
  "43318":{"type":"w","cents":189,"grams":180,"product":"Bio-Hummus natur, 180 g","source":"EDEKA Weiß","url":"https://wolt.com/de/deu/berlin/venue/edeka-wei/items/frische-aufstriche-92"},
  "43597":{"type":"w","cents":419,"grams":80,"product":"Bio Lust Rindersalami, 80 g","source":"EDEKA Weiß","url":"https://wolt.com/de/deu/berlin/venue/edeka-wei/items/aufschnitt-53","note":"Bio-Aufschnitt als Preisbeispiel"},
  "43896":{"type":"w","cents":519,"grams":500,"product":"GUT&GÜNSTIG Hackfleisch gemischt, 500 g","source":"EDEKA Rauch","url":"https://wolt.com/de/deu/hanover/venue/edeka-rauch/items/rind-kalb-48"},
  "44480":{"type":"g","base":41981,"raw":125,"cooked":95},
  "45117":{"type":"g","base":41981,"raw":125,"cooked":90},
  "45370":{"type":"e","cents":199,"grams":250,"product":"Bonduelle Kidneybohnen, 400-g-Dose","source":"EDEKA24","url":"https://www.edeka24.de/Lebensmittel/Konserven/Gemuesekonserven/Bonduelle-Kidney-Bohnen-400G.html","note":"250 g abgetropft"},
  "45895":{"type":"e","cents":189,"grams":240,"product":"Bio Gourmet Kichererbsen, 400-g-Dose","source":"EDEKA24","url":"https://www.edeka24.de/Bio-Gourmet-Kichererbsen-400G.html","note":"240 g abgetropft"},
  "46038":{"type":"g","base":43119,"raw":100,"cooked":90},
  "46093":{"type":"g","base":43896,"raw":125,"cooked":90},
  "46102":{"type":"e","cents":99,"grams":400,"product":"Bio-Tomaten in Stücken, 400 g mit Saft","source":"EDEKA24","url":"https://edeka24.de/EDEKA-Bio-Tomaten-in-Stuecken-400-g.html"},
  "46106":{"type":"e","cents":125,"grams":265,"product":"Bio-Linsen, 400-g-Dose","source":"EDEKA24","url":"https://www.edeka24.de/EDEKA-Bio-Linsen-400G.html","note":"265 g abgetropft"}
};
// Preisbelege sind vom Nährwertdatensatz getrennt. Nur der Preis wird übertragen.
const priceDate='12.12.2026';
// Nur explizit freigegebene, validierte Eingaben übernehmen. Keine Gesundheits- oder Zielwerte.
const memoryKey='Foodie.preferences.v1';
let prices={},custom={},memoryOn=false,memoryError='',savedMeal=null,storedPairs={},memoryReady=false;
const inRange=(x,a,b)=>Number.isFinite(x)&&x>=a&&x<=b;
function readPreferences(store){
 const raw=store.getItem(memoryKey);
 if(!raw)return null;
 const data=JSON.parse(raw);
 if(!data||data.version!==1)throw Error('Format');
 const rates={};
 for(const f of foods)if(inRange(data.prices?.[f.id],0,9999))rates[f.id]=data.prices[f.id];
 const items=data.meal;
 const valid=Array.isArray(items)&&items.length<=2*foods.length&&items.every(x=>Array.isArray(x)&&Number.isInteger(x[0])&&find(x[0])&&inRange(x[1],.1,20000));
 return {prices:rates,meal:valid?items:null,amounts:data.amounts||{},pairs:data.pairs||{}}
}
let remembered;
try{
 remembered=readPreferences(window.localStorage);
 if(remembered){memoryOn=true;prices=remembered.prices;savedMeal=remembered.meal}
}catch{memoryError='Gespeicherte Eingaben konnten nicht geladen werden.'}
function memoryUI(){
 document.querySelectorAll('[data-remember]').forEach(input=>input.checked=memoryOn);
 document.querySelectorAll('[data-memory-state]').forEach(el=>el.textContent=memoryError||(memoryOn?'Aktiv · Ausschalten löscht die gespeicherte Kopie.':'Aus · Eingaben gelten bis zum Neuladen.'));
}
function persist(first=false){
 if(!memoryOn||!memoryReady)return;
 try{
  const store=window.localStorage;
  // Ein anderer Tab kann die Einwilligung inzwischen widerrufen haben.
  const previous=first?null:store.getItem(memoryKey);
  if(!first&&!previous){memoryOn=false;memoryUI();return}
  if(mealTouched&&meal.every(x=>inRange(+x.m,.1,20000)))savedMeal=meal.map(x=>[x.id,+x.m]);
  const next=JSON.stringify({version:1,prices,amounts:custom,meal:savedMeal,pairs:storedPairs});
  if(previous!==next)store.setItem(memoryKey,next);
  if(memoryError){memoryError='';memoryUI()}
 }catch{
  memoryError='Speichern nicht möglich. Die bisherigen Werte im Browser können abweichen.';
  if(first)memoryOn=false;
  memoryUI()
 }
}
function toggleMemory(on){
 memoryError='';
 if(on){memoryOn=true;persist(true)}
 else{
  try{window.localStorage.removeItem(memoryKey);memoryOn=false;savedMeal=null}
  catch{memoryError='Löschen fehlgeschlagen. Prüfe die Website-Daten im Browser.'}
 }
 memoryUI()
}
window.addEventListener('storage',e=>{
 if(e.key===null||e.key===memoryKey){
  memoryOn=false;memoryError=e.newValue?'Anderer Tab geändert. Zum Übernehmen neu laden.':'Speicherung ausgeschaltet.';memoryUI()
 }
});
const originOf=id=>priceBook[priceBook[id].base??id];
const priceUnit=f=>f.unit==='ml'?'€/l':'€/kg';
const personal=id=>prices[id]!=null||prices[priceBook[id].base]!=null;
const vendor=id=>{const p=originOf(id);return p.source+(p.type==='w'?' über Wolt':p.type==='a'?' · Prospekt':'')};
function rateOf(id,own=true){
 const p=priceBook[id];
 if(own&&prices[id]!=null)return prices[id];
 if(!p.base)return Math.round(p.cents*1000/p.grams)/100;
 const rawCents=own&&prices[p.base]!=null?prices[p.base]*100:Math.round(rateOf(p.base,false)*100);
 return Math.round(rawCents*p.raw/p.cooked)/100;
}
const costBase=Object.fromEntries(foods.map(f=>[f.id,rateOf(f.id,false)]));
function priceNote(id){
 const p=priceBook[id],src=originOf(id);
 return [src.note,p.base?(p.raw+' g '+(find(p.base).cut==null?'trocken':'roh')+' ≈ '+p.cooked+' g gegart (Annahme)'):''].filter(Boolean).join(' · ');
}
function priceDetails(f,m){
 const id=f.id,p=originOf(id),rate=rateOf(id);
 return `<div class="priceBrief"><b>${personal(id)?'Eigener Preis':'Schätzpreis'} · ${amount(m*rate/1000,2)} € für ${F(m,Number.isInteger(m)?0:2)} ${f.unit}</b><br>
 ${F(rate,2)} ${priceUnit(f)}${f.p?' · '+amount(rate/f.p,2)+' € je 10 g Protein':''}
 <small>Preisbeispiel · Abruf am ${p.date||priceDate} · ${link(p.url,vendor(id))} · ${p.product} für ${F(p.cents/100,2)} €${priceNote(id)?' · '+priceNote(id):''}</small>
 <a href="#preise/${id}" onclick="$('detail').close()">Preis &amp; Quelle →</a></div>`;
}
function updatePriceMetrics(){
 for(const f of foods){
  const k=rateOf(f.id);
  Object.assign(f,{priceKg:k,pricePortion:k*f.m/1000,priceProtein:f.p?k/f.p:null})
 }
}
updatePriceMetrics();
function refreshMealPrices(){
 for(const x of meal)x.price=rateOf(x.id);
 renderMeal();
}
function updatePriceInput(el,id){
 if(el.validity.valid&&el.value!=='')prices[id]=+el.value;
 else if(!el.value&&!el.validity.badInput)delete prices[id];
 else {el.value=rateOf(id);notice('Bitte einen gültigen Grundpreis eingeben.');return false}
 el.value=rateOf(id);persist();
 return true;
}

const metrics={n:['Lebensmittel',''],p:['Protein','g / 100 g',1],e:['Energie','kcal / 100 g',0],d:['Proteindichte','g / 100 kcal',1],cp:['CO₂e','kg / 100 g Protein',2],c:['CO₂e','kg / kg',1],ce:['CO₂e','kg / 1.000 kcal',2],s:['Salz','g / 100 g',2],f:['Gesättigte Fette','g / 100 g',1],b:['Ballaststoffe','g / 100 g',1],ca:['Calcium','mg / 100 g',0],fe:['Eisen','mg / 100 g',2],land:['Fläche','m²·a-Äq. / kg',1],water:['Wasser','l Äq. / kg',0],m:['Portion','g bzw. ml',0],pm:['Protein','g / Portion',1],em:['Energie','kcal / Portion',0],cm:['CO₂e','g / Portion',0],bm:['Ballaststoffe','g / Portion',1],sm:['Salz','g / Portion',2]};
const cols={base:['n','p','e','d','cp','c'],portion:['n','m','pm','em','cm','bm','sm'],nutri:['n','s','f','b','ca','fe'],earth:['n','c','cp','ce','land','water']};
for(const f of foods)Object.assign(f,{d:f.e?100*f.p/f.e:null,cp:f.c&&f.p?10*f.c/f.p:null,ce:f.c==null||!f.e?null:100*f.c/f.e,pm:f.m*f.p/100,em:f.m*f.e/100,cm:f.c==null?null:f.m*f.c,bm:f.b==null?null:f.m*f.b/100,sm:f.s==null?null:f.m*f.s/100});

const nutrients={fat:['Fett','g',2],kh:['Kohlenhydrate verfügbar','g',1],sugar:['Zucker gesamt','g',1],vd:['Vitamin D','µg',2],b2:['Vitamin B₂','mg',2],fol:['Folat-Äquiv.','µg',1],b12:['Vitamin B₁₂','µg',2],na:['Natrium','mg',0],kal:['Kalium','mg',0],mg:['Magnesium','mg',0],ph:['Phosphor','mg',0],zn:['Zink','mg',2],iod:['Iodid','µg',1],epa:['EPA','mg',1],dha:['DHA','mg',1],vitc:['Vitamin C','mg',1],mono:['Einfach ungesättigt','g',2],poly:['Mehrfach ungesättigt','g',2],ala:['α-Linolensäure','g',3],chol:['Cholesterin','mg',1]};
const aminos={cys:'Cystein',his:'Histidin',ile:'Isoleucin',leu:'Leucin',lys:'Lysin',met:'Methionin',phe:'Phenylalanin',thr:'Threonin',trp:'Tryptophan',tyr:'Tyrosin',vln:'Valin'};
for(const [k,n] of Object.entries(aminos))nutrients[k]=[n,'g',3];
for(const [k,[n,u,d]] of Object.entries(nutrients))metrics[k]=[n,u+' / 100 g',d];
metrics.rock=['Phosphatgestein','g Äq. / kg',0];metrics.prim=['Primärenergie','kWh Äq. / kg',1];
Object.assign(cols,{macro:['n','e','p','kh','sugar','fat','f','mono','poly','ala','epa','dha','chol'],min:['n','ca','fe','mg','kal','na','ph','zn','iod'],vit:['n','b2','b12','fol','vd','vitc'],aa:['n','p',...Object.keys(aminos)]});
cols.earth.push('rock','prim');
Object.assign(metrics,{priceKg:['Grundpreis','€/kg bzw. €/l',2],pricePortion:['Kosten','€ / Portion',2],priceProtein:['Proteinkosten','€ / 10 g Protein',2]});
cols.price=['n','m','priceKg','pricePortion','pm','priceProtein'];
function extrasDetail(f){
 if(!f.code&&f.id!==6){
  const values=Object.keys(nutrients).filter(k=>Number.isFinite(f[k]));
  const note={1:'Zucker unter 0,5 g.',7:'Kohlenhydrate und Zucker jeweils unter 0,5 g.',8:'Salz unter 0,01 g.',9:'Ballaststoffe nach '+link('https://www.gruener-bote.de/Produkte/?showProduct=WHE13','Grüner Bote')+'.',13:'Laut 1-Liter-Packung je 100 ml. Jod 11,7 µg. Die Tabelle erfasst separat Iodid.',18:'Bio Whey Protein Neutral, unzubereitet. Die Werte beziehen sich auf das Pulver vor dem Anrühren.'};
  return values.map(k=>'<div class="kv"><span>'+nutrients[k][0]+' <small>je 100 '+f.unit+'</small></span><b>'+val(f,k)+' '+nutrients[k][1]+'</b></div>').join('')+'<p class="fine">'+(note[f.id]||'')+' Dieses Produkt hat eine eigene Nährwerttabelle. Fehlende Angaben bleiben offen.</p>';
 }
 return `<details open class="fold"><summary>Weitere Nährstoffe und Aminosäuren</summary>${Object.keys(nutrients).map(k=>`<div class="kv"><span>${nutrients[k][0]}</span><b>${f.flags?.[k]?({'<LOD':'unter Nachweisgrenze','<LOQ':'unter Bestimmungsgrenze','TR':'Spuren'}[f.flags[k]]||'unter Messgrenze'):f[k]==null?'keine Angabe':val(f,k)+' '+nutrients[k][1]}</b></div>`).join('')}<p class="fine">Je 100 g · ${f.id===6?'Ballaststoffe nach '+link("https://datafood.ch/de/lebensmittel/tempeh-nature/","BLV 7.1")+" · ":"BLS 4.0 · "}  ${f.aaSource}. ${f.omegaMethod?'EPA / DHA · '+f.omegaMethod.join(' / '):''}</p></details>`;
}


const cuts = [{"name":"Rinderhack","ids":[41981,45117,44480],"weights":[100,125,150],"sizes":"100 g für eine Sauce, 125 g für ein Patty oder 150 g für ein großes Patty.","advice":"Für Bolognese locker krümelig anbraten. Beim Burger das Patty erst kurz vorm Braten formen und gut durchgaren."},{"name":"Hackfleisch, Rind & Schwein","ids":[43896,46093],"weights":[100,125,150],"sizes":"100 g pro Portion Bolognese oder 125–150 g Hack für Frikadellen.","advice":"Paniermehl, Ei und Zwiebel bei Frikadellen getrennt rechnen. Der Mischanteil variiert je nach Packung."},{"name":"Rindersteak, Rücken","ids":[39213,41307,39798,42627],"weights":[150,200,250],"sizes":"150 g kleines Steak, 200 g als Hauptstück oder 250 g als großes Steak.","advice":"Pfanne oder Grill geben Röstaromen. Kräuterbutter, Marinade und Beilagen kommen zur Fleischportion hinzu."},{"name":"Hähnchenbrustfilet","ids":[38867,42636,41675,41493,41255],"weights":[120,150,200],"sizes":"120 g für ein Curry, 150 g für die Pfanne oder 200 g als großes Filet.","advice":"Für Curry würfeln und in der Sauce durchgaren. Beim Ofenfilet Öl und Marinade nach der tatsächlich mitgegessenen Menge ergänzen."},{"name":"Hähnchenoberkeule mit Haut","ids":[39116,42020],"weights":[100,150,200],"sizes":"100–200 g essbarer Anteil mit Haut. Den Knochen vor dem Wiegen abziehen.","advice":"Mit Haut im Ofen garen. Die Werte passen nur, wenn du die Haut mitisst. Die Packungsmasse mit Knochen kann deutlich höher liegen."},{"name":"Putenbrust ohne Haut","ids":[39114,42372],"weights":[100,150,200],"sizes":"100 g Streifen im Salat, 150 g als Schnitzel ohne Panade, 200 g als großes Filet.","advice":"In Streifen in der Pfanne durchgaren. Panade und Bratfett bei einem panierten Schnitzel einzeln ergänzen."},{"name":"Schweinefilet, Medaillon","ids":[38825,39702,39343],"weights":[60,120,180],"sizes":"Ein, zwei oder drei kleine Medaillons zu je 60 g.","advice":"Gleich dick schneiden und braten oder grillen. Speckmantel oder Sauce gesondert berechnen."},{"name":"Lachs","ids":[38440,41398,42704],"weights":[100,125,180],"sizes":"100 g in einer Bowl, 125 g als halbe 250-g-Packung oder 180 g großes Filet.","advice":"Gräten entfernen. Im Ofen garen oder dünsten. Für Wildfang gilt der Umweltwert dieses Modells nicht."},{"name":"Bratwurst, mittelgrob","ids":[43119,46038],"weights":[80,100,150],"sizes":"Eine kleine Wurst à 80 g, eine à 100 g oder zwei à 75 g.","advice":"Für den Grill möglichst die Packungsmasse pro Wurst ermitteln. Die Rezeptur variiert je nach Metzgerei."},{"name":"Kochschinken","ids":[38903],"weights":[20,40,60],"sizes":"Eine bis drei Scheiben à 20 g.","advice":"Verzehrfertig als Brotbelag. Für gepökelten Kochschinken fehlt hier ein passender Klimafaktor."},{"name":"Rindersalami","ids":[43597],"weights":[10,20,40],"sizes":"Eine, zwei oder vier Scheiben à 10 g.","advice":"Aufschnitt direkt wiegen. Beim Vergleich von Belägen die Salzmenge der tatsächlich belegten Brote beachten."}];
const prot=foods.filter(f=>f.p>0),isC=k=>['c','cp','ce','cm','land','water','rock','prim'].includes(k),mark=(f,k='c')=>isC(k)&&f.proxy&&f[k]!=null?'*':'',amount=(n,d)=>n>0&&n<.5*10**-d?'&lt; '+F(10**-d,d):F(n,d),label=k=>metrics[k].slice(0,2).join(' · '),val=(f,k)=>amount(f[k],metrics[k][2])+mark(f,k);
let tab='table',sort='',desc=false,page=1,spot=37935,rows=[],meal=[],noticeTimer;
$('group').insertAdjacentHTML('beforeend',groups.map(g=>'<option>'+g+'</option>').join(''));
$('rank').innerHTML=Object.keys(metrics).filter(k=>!['n','m'].includes(k)).map(k=>`<option value="${k}">${label(k)}</option>`).join('');$('rank').value='d';
function notice(t){$('notice').hidden=false;$('notice').textContent=t;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').hidden=true,3200)}
// Kopfzeile, Unterseiten und Wegweiser nutzen dieselben Seitennamen und Ziele.
const sitePages=[
 [
  "einstieg",
  "Startseite",
  "Fragen und erste Schritte",
  "M3 11 12 3l9 8M5 10v11h5v-7h4v7h5V10"
 ],
 [
  "alltag",
  "Alltag",
  "Essen unterwegs und bei der Arbeit",
  "M2 10h20c-1 6-5 9-10 9S3 16 2 10ZM8 21h8M8 7c2-2-2-2 0-5m5 5c2-2-2-2 0-5m5 5c2-2-2-2 0-5",
  [
   [
    "klein",
    "Kleine Veränderungen",
    "Schrittweise tauschen"
   ],
   ["kochbuch","Rezepte mit Kochmodus","Zutaten, Nährwerte, Kosten und Klima im Ablauf"],
   ["etikett","Nährwerte und Zutaten verstehen","Lebensmittel im Regal vergleichen"],
   [
    "gerichte",
    "Rezeptideen",
    "5 Gerichte in 15 Varianten"
   ],
   [
    "kochen",
    "Zutatenküche",
    "Tofu, Tempeh und Hülsenfrüchte"
   ],
   [
    "budget",
    "Wochenbudget",
    "Einkauf, Verbrauch und Reste"
   ],
   [
    "einkauf",
    "Einkauf",
    "Herkunft und Kennzeichnung"
   ],
   [
    "preise",
    "Preise",
    "Eigene Preise eintragen"
   ]
  ]
 ],
 [
  "start",
  "Vergleichen",
  "Zutaten finden",
  "M16 16l5 5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z",
  [
   [
    "ersatz",
    "Was fehlt beim Tausch?",
    "Nährstoffe ergänzen"
   ],
   [
    "tausch",
    "Austausch",
    "Zwei Zutaten vergleichen"
   ],
   [
    "teller",
    "Mahlzeit",
    "Eigenen Teller planen"
   ],
   [
    "tage",
    "Ganze Tage",
    "Vom Frühstück bis zum Abend"
   ],
   [
    "visualisierungen",
    "Visualisierungen",
    "19 interaktive Grafiken"
   ],
   [
    "vergleich",
    "Proteinvergleich",
    "Gleich viel Eiweiß"
   ],
   [
    "portionen",
    "Portionsvergleich",
    "Gleiche Portion"
   ]
  ]
 ],
 [
  "ernaehrung",
  "Grundlagen",
  "Nährstoffe im Überblick",
  "M4 20 15 9M6 18C0 5 13 6 21 3c-1 10-1 20-15 15ZM10 14v-4m3 1h4",
  [
   [
    "wirkung",
    "Ernährung bei KHK und Blutdruck",
    "Effekt und Evidenz"
   ],
   [
    "bedarf",
    "Eiweißbedarf",
    "Orientierung für Erwachsene"
   ],
   [
    "mix",
    "Proteinqualität",
    "Eiweiß kombinieren"
   ],
   [
    "fleisch",
    "Fleisch & Fisch",
    "Roh oder gegart"
   ],
   [
    "fragen",
    "Häufige Fragen",
    "Mythen einordnen"
   ],
   [
    "leben",
    "Lebenssituationen",
    "Alter, Sport, Schwangerschaft und mehr"
   ]
  ]
 ],
 [
  "gesundheit",
  "Ernährung & Gesundheit",
  "Gesunde Ernährung im Alltag",
  "M12 21 3 12C-3 5 6-1 12 6 18-1 27 5 21 12ZM4 12h5l2-4 3 8 2-4h4",
  [
   [
    "abnehmen",
    "Abnehmen",
    "Sättigung und Energiebilanz"
   ],
   [
    "muskeln",
    "Muskelerhalt",
    "Abnehmen und GLP-1"
   ],
   [
    "halten",
    "Gewicht halten",
    "Hunger und Gewohnheiten"
   ],
   [
    "beratung",
    "Beratung",
    "Druckbare Kurzinfos"
   ]
  ]
 ],
 [
  "umwelt",
  "Umwelt & Gesellschaft",
  "Klima, Wasser und Saison",
  "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20Z",
  [
   [
    "gesellschaft",
    "Tierwohl & Arbeit",
    "Haltung und Lieferketten"
   ],
   [
    "onehealth",
    "One Health",
    "Gemeinsame Gesundheit"
   ]
  ]
 ]
];
const referencePages=[["atlas", "Lebensmitteldaten", "119 Lebensmittel", "M3 4h18v16H3zM3 9h18M3 14h18M10 9v11"], ["quellen", "Daten und Rechenwege", "Belege und Methoden", "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"], ["autor", "Über Foodie", "Autor und Arbeitsweise", "M11 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0ZM1 20v-1a6.5 5 0 0 1 13 0v1M15 5a3.5 3.5 0 0 1 0 7m2 2q6 0 6 6"]];
const sectionsByPage={
 einstieg:[['ausprobieren','Schneller Vergleich','homePaths'],['wissen','Fragen aus dem Alltag','homePaths'],['warum','Was spricht für eine pflanzenbetonte Ernährung?','homeWhy'],['grundlagen','Gesunde Ernährung','homeBasics'],['zutaten','Alternativen zu Fleisch','homeFoods'],['gerichte','Gerichte vergleichen','homeMeals'],['folgen','Auswirkungen','homeImpact'],['ideen','Ideen für den Alltag','fxEntry']],
 teller:[['tagesziel','Tagesziel','dayTarget']],
 umwelt:[['kalender','Saisonkalender','calendar']]
};
const sectionLabels={alltag:'Unterwegs',ernaehrung:'Nährstoffe',start:'Zutaten finden',umwelt:'Umweltbilanz',gesundheit:'Überblick'};
const pageIndex=new Map();
for(const group of [...sitePages,...referencePages]){
 pageIndex.set(group[0],{page:group,group});
 for(const sub of group[4]||[])pageIndex.set(sub[0],{page:sub,group});
}
function siteLink([id,name]){
 return `<a href="#${id}">${name}</a>`
}
function mapLink([id,name,hint,path]){
 const symbol=path?`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`:'';
 return `<a href="#${id}" class="${path?'mapMain':'mapChild'}">${symbol}<span>${name}</span><small>${hint}</small></a>`
}
$('topTopics').innerHTML=sitePages.map(siteLink).join('');
$('smallTopics').innerHTML=sitePages.slice(1).map(siteLink).join('');
$('siteLinks').innerHTML=sitePages.map(group=>`<div>${mapLink(group)}${(group[4]||[]).map(mapLink).join('')}</div>`).join('')+
 `<div class="mapRefs">${referencePages.map(mapLink).join('')}</div>`;

const mapPanel=$('siteMap'), mapDialog=$('siteSheet'), mapButton=$('mapToggle');
const wideMap=window.matchMedia?.('(min-width:1220px)');
let mapPinned=false;
function refreshMap(){
 const wide=!!wideMap?.matches,open=wide?mapPinned:!!mapDialog.open;
 if(wide&&mapDialog.open)mapDialog.close();
 const target=wide?$('pageFrame'):mapDialog;
 if(mapPanel.parentNode!==target)target.append?.(mapPanel);
 mapPanel.hidden=wide&&!open;
 mapButton.setAttribute('aria-expanded',String(open));
 mapButton.setAttribute('aria-controls',wide?'siteMap':'siteSheet');
 const label=open?'Alle Themen ausblenden':'Alle Themen anzeigen';
 mapButton.setAttribute('aria-label',label);
 mapButton.title=label;
}
function revealMapLocation(){
 const a=mapPanel.querySelector('a[aria-current="page"]');
 if(!a?.getBoundingClientRect||!mapPanel.clientHeight)return;
 const box=mapPanel.getBoundingClientRect(),at=a.getBoundingClientRect();
 const top=box.top+$('mapHeading').offsetHeight;
 if(a.hash==='#einstieg')mapPanel.scrollTop=0;
 else if(at.top<top||at.bottom>box.bottom)mapPanel.scrollTop+=at.top-top-45;
}
function toggleMap(show){
 if(wideMap?.matches)mapPinned=show;
 else if(show&&!mapDialog.open)mapDialog.showModal();
 else if(!show&&mapDialog.open)mapDialog.close();
 refreshMap();
 if(show)revealMapLocation();
 if(wideMap?.matches&&window.pageReady)window.redrawFood?.(foodLocation.hash.slice(1).split('/')[0]);
}
mapButton.onclick=()=>toggleMap(!(wideMap?.matches?mapPinned:mapDialog.open));
$('mapClose').onclick=()=>{toggleMap(false);mapButton.focus?.()};
mapDialog.addEventListener('close',refreshMap);
mapDialog.addEventListener('click',e=>{if(e.target===mapDialog)toggleMap(false)});
wideMap?.addEventListener('change',()=>{refreshMap();revealMapLocation()});
refreshMap();

function markLocation(root,hash,kind){
 $(root).querySelectorAll('a').forEach(link=>{
  if(hashOf(link)===hash)link.setAttribute('aria-current',kind);
  else link.removeAttribute('aria-current');
 });
}
function route(){
 updateAddress();
 let [id,part]=foodLocation.hash.slice(1).split('/');
 if(!pageIndex.has(id))id='einstieg';
 const {page,group}=pageIndex.get(id),parent=group[0];
 const anchor=sectionsByPage[id]?.find(item=>item[0]===part);
 const target=anchor?$(anchor[2]):null;
 const links=referencePages.includes(group)?referencePages:group[4]?
   [[parent,sectionLabels[parent]],...group[4],...(sectionsByPage[id]||[]).map(([key,title])=>[id+'/'+key,title])]:
   [...(sectionLabels[id]?[[id,sectionLabels[id]]]:[]),...(sectionsByPage[id]||[]).map(([key,title])=>[id+'/'+key,title])];
 if(mapDialog.open)mapDialog.close();
 document.querySelectorAll('main>section').forEach(n=>n.hidden=n.id!==id);
 const sub=$('pageLinks');
 sub.hidden=!links.length;sub.setAttribute('data-owner',parent);
 sub.innerHTML=links.map(siteLink).join('');
 sub.setAttribute('aria-label',referencePages.includes(group)?'Nachschlagen':'Bereiche · '+group[1]);
 for(const root of ['topTopics','smallTopics','mobileStart'])markLocation(root,'#'+parent,id===parent?'page':'true');
 markLocation('pageLinks',anchor?foodLocation.hash:'#'+id,anchor?'location':'page');
 markLocation('siteLinks','#'+id,'page');
 if(window.pageReady)window.pageReady(id);
 if(window.foodVisit)window.foodVisit(id,part);
 const title=id==='gerichte'&&window.pageReady?page[1]+' · '+$('dishTitle').textContent:page[1];
 document.title=id==='einstieg'?'Foodie · Ernährung verstehen. Bewusst entscheiden. Genussvoll essen.':title+' · Foodie';
 if(window.showFoodie?.(id,part))return;
 if(target){
  target.focus?.({preventScroll:true});target.scrollIntoView?.({block:'start'});
 }else{
  window.scrollTo(0,0);
  if(window.pageReady&&foodLocation.hash)$('contentStart').focus?.({preventScroll:true});
 }
 revealMapLocation();
}
// Auch ein zweiter Klick auf das aktuelle Ziel führt zum Seitenanfang.
for(const root of ['foodHeader','smallTopics','pageLinks','siteMap','einstieg'])$(root).addEventListener('click',e=>{
 const a=e.target.closest('a');
 if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!a.hash)return;
 if(mapDialog.open)mapDialog.close();
 if(hashOf(a)===foodLocation.hash){e.preventDefault();route()}
});


$('share').onclick=async()=>{if(location.protocol==='file:'){notice('Offline-Version · Zum Teilen die veröffentlichte Website öffnen.');return}const url=shareURL();try{if(navigator.share){await navigator.share({title:document.title,url});return}await navigator.clipboard.writeText(url);notice('Link zur Ansicht kopiert. Eingaben bleiben privat.')}catch(err){if(err.name!=='AbortError')window.prompt('Link kopieren',url)}};
const order=(arr,k,down)=>!k?arr:[...arr].sort((a,b)=>a[k]==null?(b[k]==null?0:1):b[k]==null?-1:(k==='n'?alpha(a,b):a[k]-b[k])*(down?-1:1)),downFirst=k=>['p','pm','d','b','bm','ca','fe','b2','b12','fol','vd','ala','iod','kal','mg','ph','zn',...Object.keys(aminos)].includes(k);
function filter(){let q=$('query').value.toLowerCase().trim(),g=$('group').value,c=$('climate').value;
return foods.filter(f=>[f.n,f.orig,f.code,f.g,f.cut!=null?(f.g==='Fisch'?'fisch':'fleisch')+' '+(f.prep==='Grill'?'grillen':f.prep==='Pfanne'?'braten':''):'',[38618,38277,38002,15].includes(f.id)?'käse':null,f.id===1?'räucher tofu':null,f.id===38570?'fava':null,f.id===2?'weizen':null].join(' ').toLowerCase().includes(q)&&(!g||(g==='plant'?!f.animal:g==='animal'?f.animal:g==='veg'?f.cut==null:g==='cuts'?f.cut!=null:f.g===g))&&(!c||(c==='none'?f.c==null:c==='strict'?f.c!=null&&!f.proxy:f.c!=null)))}
function switchTab(t){tab=t;document.querySelectorAll('[data-view]').forEach(x=>{x.setAttribute('aria-pressed',String(x.dataset.view===t));$(x.dataset.view).hidden=x.dataset.view!==t});$('scope').hidden=t!=='table';refresh()}
function refresh(){rows=order(filter(),sort,desc);$('hits').textContent=rows.length+' von '+foods.length+' Lebensmitteln · '+rows.filter(f=>f.c!=null).length+' mit ifeu-Klimawert';$('reset').hidden=!(sort||$('query').value||$('group').value||$('climate').value||$('scope').value!=='base');
$('key').textContent=tab==='table'?'* Ersatzwert  ·  – keine Angabe':'Grün = pflanzlich · Braun = tierisch · * Ersatzwert';
$('footnote').innerHTML=({price:'Preisbeispiele vom 12. und 13. Dezember 2026 pro Kilogramm, für vly pro Liter. Heutige Angebote können abweichen. Kosten der Beispielportion und je 10 g Protein. Eigene Preise fließen auch in den CSV-Export ein. <a href="#preise">Quellen und Stand</a>.',base:'Je 100 g essbarer Anteil, beim vly-Drink je 100 ml. Die Balken zeigen den Wert im Verhältnis zum Spaltenmaximum aller Lebensmittel. Öffne eine Zeile für Portionen und Quellen.',portion:'Die Portionen sind Rechenbeispiele. Vergleiche <a href="#portionen">gleiche Mengen je Gruppe</a> oder stelle eigene Mengen unter <a href="#teller">Mahlzeit</a> ein.',nutri:'Je 100 g essbarer Anteil, beim vly-Drink je 100 ml. Die Spalte „Gesättigte Fette“ gibt die Menge gesättigter Fettsäuren an.',macro:'Fett und verfügbare Kohlenhydrate je 100 g, bei vly je 100 ml. Gesamtzucker enthält auch natürlich vorkommende Zucker. Die α-Linolensäure ist in Gramm angegeben.',min:'Mineralstoffe je 100 g, bei vly je 100 ml. Iodid ist in Mikrogramm angegeben, die übrigen Mineralstoffe in Milligramm. Bei Tofu variiert Calcium je nach Gerinnungsmittel. Ein Strich steht für einen fehlenden Zahlenwert.',vit:'B₂ in Milligramm, B₁₂, Folat-Äquivalente und Vitamin D in Mikrogramm je 100 g, bei vly je 100 ml. Prüfe Zusätze auf dem Etikett. Tempeh ist keine zuverlässige B₁₂-Quelle.',aa:'Gramm je 100 g essbarer Anteil. Für die Kombination zweier Lebensmittel öffne den <a href="#mix">Aminosäurevergleich</a>. Die Tabellenwerte berücksichtigen keine Verdaulichkeit.',earth:'Jeweils die Einheit im Spaltenkopf beachten. Wasser ist nach lokaler Knappheit gewichtet. Für die fünf Umweltwirkungen je Portion öffne den <a href="#umwelt">Umweltvergleich</a>.'}[$('scope').value]);
if(tab!=='table')$('footnote').innerHTML='Fehlende Kennzahlen bleiben aus der Auswertung heraus. Bei vly gilt die Nährwertbasis 100 ml. ';
$('footnote').innerHTML+=' Klimawerte nach ifeu für Deutschland 2019, bis zur Supermarktkasse. <a href="#quellen">Methodik</a>';if(tab==='table')table();else if(tab==='bars')bars();else scatter();if(tab==='table')$('footnote').innerHTML+=dayKey(cols[$('scope').value].map(k=>({bm:'b',sm:'s'})[k]||k))}
function meter(v,m,c){return `<span class="meter" aria-hidden="true"><i style="width:${100*v/m}%;${c?'background:'+c:''}"></i></span>`}
function wrapName(t){return t.replace(/Hähnchen(?=brust|oberkeule)|Sonnenblumen(?=kerne)|Roggen(?=vollkornbrot)|Dinkel(?=vollkornbrot)|Vollkorn(?=nudeln)/gi,'$&<wbr>')}
function foodBtn(f,row){return `<button class="food" data-info="${f.id}"${row==null?'':' data-item="'+row+'"'}>${thumb(f)}<span>${wrapName(f.n)}<small>${f.g}${f.unit==='ml'?' · je 100 ml':''}</small></span></button>`}
const maxima=Object.fromEntries(Object.keys(metrics).map(k=>[k,Math.max(...foods.map(f=>f[k]||0))]));
function table(){
 const scope=$('scope').value,keys=cols[scope],pages=Math.ceil(rows.length/12);
 const main={base:['p','c'],earth:['c','water'],portion:['pm','cm'],price:['pricePortion','priceKg']};
 const focus=['n',...(main[scope]||keys.slice(1,3))];
 const column=k=>focus.includes(k)?'':' class="detailColumn"';
 $('head').innerHTML='<tr>'+keys.map(k=>`<th${column(k)} scope="col" aria-sort="${sort===k?(desc?'descending':'ascending'):'none'}"><button data-sort="${k}"><span>${metrics[k][0]}<small>${metrics[k][1]}</small></span>${icon(sort===k?(desc?'down':'up'):'sort')}</button></th>`).join('')+'<th aria-label="Details"></th></tr>';
$('body').innerHTML=rows.slice((page-1)*12,page*12).map(f=>`<tr data-row="${f.id}">${keys.map(k=>'<td'+column(k)+'>'+(k==='n'?foodBtn(f)+(keys.includes('m')?'<small class="briefMass">'+f.m+' '+f.unit+'</small>':''):['p','pm','cp','cm'].includes(k)&&f[k]!=null?`<span class="pair ${isC(k)?'co':'pro'}"><span class="val">${val(f,k)}</span>${meter(f[k],maxima[k])}</span>`:val(f,k)+(k==='m'?' '+f.unit:'')+dailyPart(({bm:'b',sm:'s'})[k]||k,f[k]))+'</td>').join('')}<td>${icon('next')}</td></tr>`).join('')||`<tr><td colspan="${keys.length+1}">Keine Treffer. Ändere die Filter.</td></tr>`;
$('pages').innerHTML=pages>1?`<button aria-label="Vorige Seite" data-step="-1" ${page===1?'disabled':''}>${icon('prev')}</button>Seite ${page} von ${pages}<button aria-label="Nächste Seite" data-step="1" ${page>=pages?'disabled':''}>${icon('next')}</button>`:'Ende der Auswahl'}
$('head').onclick=e=>{let k=e.target.closest('button')?.dataset.sort;if(!k)return;desc=sort===k?!desc:downFirst(k);sort=k;page=1;refresh();$('head').querySelector('[data-sort="'+k+'"]').focus({preventScroll:true})};
$('pages').onclick=e=>{let step=e.target.closest('button')?.dataset.step;if(step){page+=+step;table();document.querySelector('.filters').scrollIntoView()}};
$('views').onclick=e=>{const t=e.target.closest('button')?.dataset.view;if(t)switchTab(t)};
for(let id of ['query','group','climate','scope'])$(id).addEventListener(id==='query'?'input':'change',()=>{if(id==='scope')sort='';page=1;refresh()});
$('reset').onclick=()=>{for(const id of ['query','group','climate'])$(id).value='';$('scope').value='base';sort='';page=1;refresh()};
function bars(){let k=$('rank').value,arr=order(rows.filter(f=>f[k]!=null),k,downFirst(k)).slice(0,+$('limit').value),max=Math.max(.001,...arr.map(f=>f[k]));$('ranking').innerHTML=arr.map(f=>`<button class="barrow" data-info="${f.id}"><span>${f.n}</span>${meter(f[k],max,color(f))}<b>${val(f,k)}</b></button>`).join('')||'Keine Werte für diese Auswahl.'}
$('rank').onchange=$('limit').onchange=bars;
const svg=(w,h,s,alt)=>`<svg viewBox="0 0 ${w} ${h}" aria-label="${alt}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`,txt=(x,y,t,a='middle')=>`<text x="${x}" y="${y}" text-anchor="${a}" fill="#485e54" font-size="14">${t}</text>`,line=(x,y,x2,y2,c='#dce6de',w=1,more='')=>`<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" ${more}/>`;
function scatter(){const arr=rows.filter(f=>f.cp!=null);$('spot').innerHTML=options(arr);if(!arr.length){$('scatter').innerHTML='Keine vergleichbaren Klimadaten.';$('readout').innerHTML='';return}if(!arr.some(f=>f.id===spot))spot=arr[0].id;$('spot').value=spot;let log=$('scale').value==='log',w=innerWidth<620?360:800,H=390,L=50,R=w-20,B=330,T=38,maxX=Math.max(16,Math.ceil(Math.max(...arr.map(f=>f.d))/4)*4),mx=Math.max(...arr.map(f=>f.cp)),min=log?Math.floor(Math.log10(Math.min(...arr.map(f=>f.cp)))):0,max=log?Math.max(min+1,Math.ceil(Math.log10(mx))):mx*1.1,X=x=>L+(R-L)*x/maxX,Y=y=>B-(B-T)*((log?Math.log10(y):y)-min)/(max-min);let s=txt(L,17,'kg CO₂e / 100 g Protein','start')+txt((R+L)/2,H-8,'g Protein / 100 kcal');
for(let i=0;i<5;i++){let x=i*maxX/4;s+=line(X(x),T,X(x),B)+txt(X(x),B+21,x)}
for(let i=0;i<=(log?max-min:4);i++){let y=log?10**(min+i):i*max/4;s+=line(L,Y(y),R,Y(y))+txt(L-8,Y(y)+5,F(y,log?(y<1?1:0):mx<1?2:1),'end')}
for(let f of [...arr].sort((a,b)=>(a.id===spot)-(b.id===spot)))s+=`<circle data-spot="${f.id}" cx="${X(f.d)}" cy="${Y(f.cp)}" r="${f.id===spot?9:5}" fill="${f.proxy?'white':color(f)}" stroke="${f.id===spot?'#131c30':color(f)}" stroke-width="2.5"><title>${f.n}</title></circle>`;
$('scatter').innerHTML=svg(w,H,s,'Protein und Treibhausgase');let f=find(spot);$('readout').innerHTML=`<button class="link" data-info="${spot}">${f.n}</button>${val(f,'d')} g Protein / 100 kcal · ${val(f,'cp')} kg CO₂e / 100 g Protein. Offene Kreise zeigen Ersatzwerte.`}
$('spot').onchange=()=>{spot=+$('spot').value;scatter()};$('scale').onchange=scatter;$('scatter').onclick=e=>{if(e.target.dataset.spot){spot=+e.target.dataset.spot;scatter()}};
$('csv').onclick=()=>{const keys=Object.keys(metrics).slice(1),fields=['Lebensmittel','Gruppe','Bezugsmenge',...keys.map(k=>label(k).replace('/ 100 g','/ 100 g').replace(/g \/ 100 g$/,'g / Basis').replace(/mg \/ 100 g$/,'mg / Basis').replace(/kcal \/ 100 g$/,'kcal / Basis')),'Klima-Ersatzwert','Nährwertquelle','Originalbezeichnung','Klimaquelle','Umweltquelle','Datenhinweis','Preisbasis','Stand Schätzpreis','Preisbeispiel','Markt','Preis-URL','Preishinweis'];let csv=[fields,...rows.map(f=>[f.n,f.g,'100 '+f.unit,...keys.map(k=>f[k]==null?'':String(+f[k].toFixed(5)).replace('.',',')),f.proxy,src(f),f.orig||f.n,f.c?pdf(f.page):'',f.land?pdf([37935,40199,38236,37919,38232,38205,38746,41981,39213,43597].includes(f.id)?20:19):'',f.id===6?'USDA · SR Legacy, ID 174272 · Ballaststoffe BLV 7.1 https://datafood.ch/de/lebensmittel/tempeh-nature/':f.url?'Produktangabe':'Max Rubner-Institut 2025, BLS 4.0, CC BY 4.0, bearbeitet · '+f.code,personal(f.id)?'Eigener Preis':'Schätzpreis',originOf(f.id).date||priceDate,originOf(f.id).product+' · '+F(originOf(f.id).cents/100,2)+' €',vendor(f.id),originOf(f.id).url,priceNote(f.id)])].map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(';')).join('\r\n');let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));a.download='protein-klima.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};

// Das obere Ende der Achse hängt vom Wert am rechten Plotrand ab.
// Bei einer festen x-Achse bleibt die y-Achse beim Verschieben des Ziels stabil.
const curveSigns=['●','■','▲'],curveDashes=['','10 5','2 5'],curveOn=[true,true,true];
const curveNames=['Kreis','Quadrat','Dreieck'];
const curveXMax=(domain,t)=>domain==='auto'?[5,10,15,20,25,30,40,50,60,80,100,120,140,160].find(n=>n>=t*1.12):+domain;
function curveScale(peak){
 if(!(peak>0))return {top:1,step:.25,n:4};
 const need=peak*1.075,base=10**Math.floor(Math.log10(need/5));
 const choices=[1,1.25,1.5,2,2.5,3,4,5,6,8,10,12.5,15,20].map(v=>{
  const step=v*base,n=Math.ceil(need/step-1e-10);
  return {top:step*n,step,n,penalty:step*n/need+Math.abs(n-5)*.045}
 }).filter(v=>v.n>=4&&v.n<=6);
 return choices.sort((a,b)=>a.penalty-b.penalty)[0]
}
const curveNum=(v,d=0)=>F(v,d).replace(/(,\d*?)0+$/,'$1').replace(/,$/,'');
const curveDigits=step=>[0,1,2,3,4,5].find(d=>Math.abs(step*10**d-Math.round(step*10**d))<1e-7)??6;
const curveSlope=(f,k)=>k==='energy'?f.e/f.p:f.c==null?null:100*f.c/f.p;
function curveGeometry(arr,k,visible,t,max,width){
 const slopes=arr.map((f,i)=>visible[i]?curveSlope(f,k):null);
 const peak=Math.max(0,...slopes.filter(n=>n!=null))*max;
 const kg=k==='carbon'&&peak>=1000,scale=kg?1000:1;
 const axis=curveScale(peak/scale),d=curveDigits(axis.step);
 const w=Math.min(680,Math.max(300,Math.round(width||460))),h=w<400?239:264;
 const left=Math.max(35,curveNum(axis.top,d).length*8+13),right=w-18,bottom=h-42,top=30;
 const x=a=>left+(right-left)*a/max,y=v=>bottom-(bottom-top)*(v/scale)/axis.top;
 const points=slopes.map((slope,i)=>slope==null?null:{i,slope,end:y(max*slope),ty:y(t*slope)}).filter(Boolean);
 return {points,axis,w,h,left,right,top,bottom,tx:x(t),x,y,scale,d,unit:k==='energy'?'kcal':kg?'kg CO₂e':'g CO₂e'}
}
function curveSymbol(i,x,y){
 const shape=[`<circle cx="${x}" cy="${y}" r="5.6"/>`,`<rect x="${x-5.3}" y="${y-5.3}" width="10.6" height="10.6" rx="1"/>`,`<path d="M${x} ${y-7}l6.5 12h-13Z"/>`][i];
 return `<g fill="${colors[i]}" stroke="#fff" stroke-width="1.7">${shape}</g>`
}
const curveFrames={};
let heldDomain=null;
function drawCurve(arr,k,t,max){
 const el=$(k),g=curveGeometry(arr,k,curveOn,t,max,el.clientWidth);
 const {points,axis,w,h,left,right,top,bottom,tx,x,scale,d,unit}=g;
 curveFrames[k]=g;$(k+'Unit').textContent=unit;
 if(!points.length){
  el.innerHTML='<div class="blankPlot">Für die eingeblendeten Lebensmittel fehlen Klimadaten. Die Energie lässt sich trotzdem vergleichen.</div>';
  return
 }
 const title=k==='energy'?'Energie':'Treibhausgase';
 const tick=(x,y,n,anchor='middle')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" fill="#425b51" font-size="12.5">${n}</text>`;
 let plot='';
 for(let i=0;i<=axis.n;i++){
  const y=bottom-(bottom-top)*i/axis.n;
  plot+=line(left,y,right,y,i?'#dce5df':'#8ca49b')+tick(left-7,y+4,curveNum(i*axis.step,d),'end')
 }
 const ticks=max%5===0&&max%4!==0?5:max%4===0?4:5;
 for(let i=0;i<=ticks;i++){
  const v=max*i/ticks;
  plot+=line(x(v),bottom,x(v),bottom+4,'#90a79c')+tick(x(v),bottom+19,v);
 }
 plot+=tick((left+right)/2,h-3,'Protein (g)');
 const px=Math.max(left+15,Math.min(right-13,tx));
 plot+=line(tx,top-5,tx,bottom,'#536c60',1.45,'stroke-dasharray="4 3"')+`<rect x="${px-24}" y="0" rx="7" width="48" height="22" fill="#163f34"/><text x="${px}" y="15.3" text-anchor="middle" fill="#fff" font-size="12.5" font-weight="650">${t} g</text>`;
 for(const {i,end} of points){
  plot+=line(left,bottom,right,end,colors[i],2.7,`stroke-linecap="round" ${curveDashes[i]?'stroke-dasharray="'+curveDashes[i]+'"':''}`)
 }
 for(const {i,ty} of points)plot+=curveSymbol(i,tx,ty);
 const alt=title+' bei '+t+' g Protein · '+points.map(({i,slope})=>arr[i].n+' '+F(slope*t/scale,scale===1000?2:0)+' '+unit).join(', ');
 const values=arr.map((f,i)=>{
  const slope=curveSlope(f,k);
  const label=!curveOn[i]?'aus':slope==null?'–':amount(slope*t/scale,scale===1000?2:0)+(k==='carbon'?mark(f):'');
  return `<span style="--series:${colors[i]}" aria-label="${f.n} · ${curveOn[i]&&slope==null?'kein deutscher ifeu-Wert':label}"><i>${curveSigns[i]}</i>${label}</span>`
 }).join('');
 el.innerHTML=`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${alt}">${plot}</svg><div class="curveReadings">${values}</div>`
}
function compare(){
 const domain=$('domain').value||'auto',upper=domain==='auto'?140:+domain;
 $('target').max=upper;
 const t=Math.max(1,Math.min(upper,+$('target').value||20)),max=heldDomain??curveXMax(domain,t);
 $('target').value=t;$('targetValue').textContent=t+' g';$('target').setAttribute('aria-valuetext',t+' Gramm Protein');
 const arr=[0,1,2].map(i=>find($('pick'+i).value));
 for(const k of ['energy','carbon'])drawCurve(arr,k,t,max);
 const shown=arr.filter((f,i)=>curveOn[i]),notices=[];
 window.foodResultLink?.('vergleich',shown.map(f=>f.n).join(' und ')+' · je '+t+' g Eiweiß');
 $('targetSummary').innerHTML='<strong>Für '+t+' g Eiweiß</strong>'+shown.map(f=>'<span>'+f.n+' · <b>'+amount(100*t/f.p,0)+' '+f.unit+'</b> · '+amount(t*f.e/f.p,0)+' kcal</span>').join('')+'<small>Rechenmengen, teils deutlich größer als übliche Portionen.</small>';
 if(shown.some(f=>f.c==null))notices.push('Ohne deutschen ifeu-Wert in der Kurve · '+shown.filter(f=>f.c==null).map(f=>f.n).join(', ')+'.');
 if(shown.some(f=>f.id===43318)&&shown.some(f=>f.c!=null))notices.push('Für Hummus stammt der Klimawert aus AGRIBALYSE. Vergleiche ihn nur mit Werten aus demselben Modell.');
 if(['energy','carbon'].some(k=>{const v=shown.map(f=>curveSlope(f,k)).filter(x=>x!=null);return v.length!==new Set(v).size}))notices.push('Identische Werte liegen übereinander. Die Symbole unter der Grafik zeigen die Einzelwerte.');
 $('curveMessage').textContent=notices.join(' ');$('curveMessage').hidden=!notices.length;
 $('compareResult').innerHTML=arr.map((f,i)=>{
  if(!curveOn[i])return '';
  const m=100*t/f.p;
  return `<div class="curveCard" style="--series:${colors[i]}">
   <button class="nameBtn" data-info="${f.id}" ${m<=20000?'data-portion="'+m.toFixed(5)+'"':''}><i>${curveSigns[i]}</i>${f.n}</button>
   <div><strong>${F(m,0)} ${f.unit}</strong> · ${F(t*f.e/f.p,0)} kcal</div>
   <div>${f.id===43318?F(m*footprintFR[f.id].c,0)+' g CO₂e (AGRIBALYSE, FR)':f.c==null?'Klimawert fehlt':F(100*t*f.c/f.p,0)+' g CO₂e'+mark(f)+' (ifeu, DE)'} · ca. ${amount(rateOf(f.id)*m/1000,2)} €</div>
   <small>Salz ${f.s==null?'–':F(t*f.s/f.p,2)+' g'} · gesättigte Fettsäuren ${f.f==null?'–':F(t*f.f/f.p,1)+' g'}</small>
   ${m>20000?'<small>Rechenmenge über 20 kg. Die Detailansicht zeigt die Beispielportion.</small>':''}</div>`
 }).join('');
 arr.forEach((f,i)=>{
  $('lineToggle'+i).setAttribute('aria-label','Linie '+(i+1)+' · '+f.n+' · '+curveNames[i]);
  $('lineToggle'+i).setAttribute('aria-pressed',String(curveOn[i]))
 })
}
$('triplet').innerHTML=colors.map((c,i)=>`<div class="curveChoice" style="--series:${c}"><button type="button" class="curveSwitch" id="lineToggle${i}" title="Linie ein- oder ausblenden"><i>${curveSigns[i]}</i></button><select id="pick${i}" aria-label="Lebensmittel ${i+1}">${options(prot)}</select></div>`).join('');
$('pickPreset').innerHTML=Object.entries(portionGroups).map(([id,g])=>`<option value="${id}">${g.label}</option>`).join('')+'<option value="custom" disabled>Eigene Auswahl</option>';
function preset(ids,group='custom'){
 $('pickPreset').value=group;
 ids.forEach((id,i)=>{$('pick'+i).value=id;curveOn[i]=true});
 compare()
}
function groupTrio(key,first){
 const g=portionGroups[key],trio=key==='haupt'?[37935,6,38867]:g.pair;
 const ids=[...new Set([first,...trio,...g.ids].filter(Boolean))].slice(0,3);
 preset(ids,first?'custom':key)
}
function compareSingle(id){
 const key=Object.keys(portionGroups).find(k=>portionGroups[k].ids.includes(id));
 if(key)groupTrio(key,id);
 else preset([...new Set([id,...prot.filter(f=>f.g===find(id).g&&f.unit===find(id).unit).map(f=>f.id),37935,38867])].slice(0,3))
}
$('pickPreset').onchange=()=>groupTrio($('pickPreset').value);
for(let i=0;i<3;i++){
 $('pick'+i).onchange=()=>{$('pickPreset').value='custom';curveOn[i]=true;compare()};
 $('lineToggle'+i).onclick=()=>{
  if(curveOn[i]&&curveOn.filter(Boolean).length===1){notice('Mindestens eine Linie bleibt eingeblendet.');return}
  curveOn[i]=!curveOn[i];compare()
 }
}
$('target').oninput=$('domain').onchange=compare;
for(const k of ['energy','carbon']){
 const el=$(k);
 function targetAt(ev){
  const g=curveFrames[k],box=el.querySelector('svg')?.getBoundingClientRect();
  if(!box||!box.width)return;
  const frac=((ev.clientX-box.left)*g.w/box.width-g.left)/(g.right-g.left);
  $('target').value=Math.max(1,Math.min(140,Math.round(frac*el.dragMax)));
  compare()
 }
 el.onpointerdown=e=>{
  if(e.button!==0||!e.target.closest('svg'))return;
  el.setPointerCapture(e.pointerId);
  heldDomain=el.dragMax=curveXMax($('domain').value,+$('target').value);
  targetAt(e)
 };
 el.onpointermove=e=>{if(el.hasPointerCapture(e.pointerId))targetAt(e)};
 el.onlostpointercapture=()=>{heldDomain=null;compare()};
}


const examples={brot:[[19,112],[1,50],[38205,100]],kaese:[[19,112],[38618,30],[38205,100]],pfanne:[[38575,70],[38917,55],[38192,150],[38211,100],[38746,10]],muesli:[[37914,60],[38969,200],[38147,150],[38232,15]]};
function loadMeal(k){meal=examples[k].map(([id,m])=>({id,m,price:rateOf(id)}));renderMeal()}
function add(id,m){let item=meal.find(x=>x.id===id);if(item)item.m=+item.m+m;else meal.push({id,m,price:rateOf(id)});renderMeal()}
$('ingredient').innerHTML=options(foods);$('ingredient').value=37935;$('addMeal').onsubmit=e=>{e.preventDefault();mealTouched=true;let f=find($('ingredient').value);add(f.id,f.m);notice(f.n+' hinzugefügt')};$('clear').onclick=()=>{mealTouched=true;meal=[];renderMeal()};
function renderMeal(){$('items').innerHTML=meal.map(({id,m,price},i)=>{let f=find(id);return `<div class="item">${foodBtn(f,i)}<label>Menge (${f.unit})<input data-i="${i}" data-field="m" type="number" step="any" min="0.1" max="20000" required value="${m}"></label><label>€ pro ${f.unit==='ml'?'Liter':'kg'}<input data-i="${i}" data-field="price" type="number" step="any" min="0" max="9999" inputmode="decimal" value="${price}"></label><button class="square" data-delete="${i}" aria-label="${f.n} entfernen">${icon('close')}</button></div>`}).join('');totals()}
$('items').oninput=e=>{
 const el=e.target,key=el.dataset.field;
 if(!key)return;
 const item=meal[+el.dataset.i];mealTouched=true;item[key]=el.value;
 if(key==='price'&&el.validity.valid){
  if(el.value==='')delete prices[item.id];else prices[item.id]=+el.value;
  for(const other of $('items').querySelectorAll('[data-field="price"]')){
   const x=meal[+other.dataset.i];
   if(other!==el&&priceBook[x.id].base===item.id)other.value=x.price=rateOf(x.id)
  }
 }
 totals()
};
$('items').onchange=e=>{
 const el=e.target;
 if(el.dataset.field==='price'){
  const item=meal[+el.dataset.i];
  updatePriceInput(el,item.id);item.price=rateOf(item.id);totals()
 }
};
function sum(k){if(meal.some(x=>k==='price'?x.price==='':find(x.id)[k]==null))return null;return meal.reduce((v,x)=>v+x.m*(k==='price'?x.price/1000:k==='c'?find(x.id).c:find(x.id)[k]/100),0)}
// Für gesättigte Fettsäuren hängt die Vergleichsmenge von der Tagesenergie ab.
function dayEnergy(){
 const n=+$('dailyK').value;
 return Number.isFinite(n)&&n>=500&&n<=8000&&$('dailyK').validity.valid?n:2000
}
function dailyPart(k,v,partial=false){
 const base={b:30,s:6,f:dayEnergy()/90}[k];
 if(!base||!Number.isFinite(v))return '';
 const pct=v*100/base,shown=pct>0&&pct<1?'&lt;1':F(pct,0);
 const what=k==='b'?'des Tagesrichtwerts':'der Tagesgrenze';
 return `<small class="dailyPart ${k==='b'?'enough':'limit'}" aria-label="${partial?'Teilsumme · ':''}${shown} % ${what}">${partial?'≈ ':''}${shown} %</small>`
}
function dayKey(keys=['b','s','f'],dialog=false){
 const n=dayEnergy();
 const labels={b:'Ballaststoffe mind. 30 g',s:'Salz bis 6 g',f:`gesättigte Fette bis ${F(n/90)} g (10 % von ${F(n,0)} kcal)`};
 const list=Object.keys(labels).filter(k=>keys.includes(k));
 return list.length?`<p class="dailyKey"><b>% pro Tag</b> · ${list.map(k=>labels[k]).join(' · ')}${list.includes('f')?` · <a href="#teller/tagesziel"${dialog?` onclick="$('detail').close()"`:''}>Tagesenergie ändern</a>`:''}</p>`:''
}
function fishTag(f){
 return f.g==='Fisch'?`<small class="fishTag">EPA und DHA · ${F(f.epa+f.dha,0)} mg / 100 g</small>`:''
}
function totals(){const valid=meal.length&&[...$('items').querySelectorAll('input')].every(x=>x.validity.valid);let el=$('sum');if(!valid)el.innerHTML='<p class="fine">'+(meal.length?'Prüfe Mengen (0,1 bis 20.000) und Preise (0 bis 9.999).':'Füge eine Zutat hinzu.')+'</p>';else{
const missing=meal.filter(x=>find(x.id).c==null).map(x=>find(x.id).n),proxy=meal.filter(x=>find(x.id).proxy).map(x=>find(x.id).n);el.innerHTML='<div class="summary">'+[['p','Protein','g',1],['e','Energie','kcal',0],['c','Klima · ifeu','g CO₂e',0],['b','Ballaststoffe','g',1],['s','Salz','g',2],['f','Gesättigte Fette','g',1],['ca','Calcium','mg',0],['fe','Eisen','mg',1],['price','Kosten','€',2]].map(([k,name,u,d])=>`<div><small>${name}</small><b>${sum(k)==null?'–':amount(sum(k),d)+' '+u+(k==='c'&&proxy.length?'*':'')}</b>${dailyPart(k,sum(k))}</div>`).join('')+'</div>'+dayKey()+'<p class="fine">– bedeutet, dass mindestens eine Angabe fehlt.</p>'+(missing.length?'<p class="warn">Keine Gesamtemission im deutschen Modell berechenbar. Ohne ifeu-Wert · '+missing.join(', ')+'. '+(meal.some(x=>x.id===43318)?'Hummus separat nach AGRIBALYSE (Frankreich) · '+F(meal.filter(x=>x.id===43318).reduce((v,x)=>v+x.m*footprintFR[x.id].c,0),1)+' g CO₂e. ':'')+(meal.some(x=>find(x.id).c!=null)?'Teilsumme der erfassten Zutaten · '+F(meal.filter(x=>find(x.id).c!=null).reduce((s,x)=>s+x.m*find(x.id).c,0),0)+' g CO₂e.':'')+'</p>':'')+(proxy.length?'<p class="fine">* Ersatzwerte für '+proxy.join(', ')+'.</p>':'')}
$('toMeal').hidden=!valid;
for(const b of document.querySelectorAll('#teller [data-meal]')){
 const example=examples[b.dataset.meal];
 b.setAttribute('aria-pressed',String(meal.length===example.length&&example.every(([id,m],i)=>meal[i].id===id&&+meal[i].m===m)));
}
$('mealTotal').innerHTML=valid?'<strong>Ganze Mahlzeit</strong><span>'+[['price','€',2],['p','g Eiweiß',1],['e','kcal',0]].map(([k,unit,precision])=>sum(k)==null?'keine Angabe ('+unit+')':amount(sum(k),precision)+' '+unit).join(' · ')+'</span>':el.textContent;
if(valid||!meal.length)persist();
if(window.reportMeal)window.reportMeal(valid);
let p=+$('dailyP').value,e=+$('dailyK').value;$('daily').innerHTML=p>0&&e>0&&4*p<=e&&$('dailyP').validity.valid&&$('dailyK').validity.valid?`<p>Im Tagesmittel brauchst du dafür <b>${F(100*p/e)} g Protein pro 100 kcal</b>. Das entspricht etwa ${F(400*p/e)} % der Energie.</p>${valid?'<p>Die Mahlzeit liefert '+F(100*sum('p')/p,0)+' % des Proteinziels und '+F(100*sum('e')/e,0)+' % des Energieziels. Ihre Proteindichte beträgt '+F(sum('e')?100*sum('p')/sum('e'):null)+' g pro 100 kcal.</p>':''}`:'Bitte prüfe die Zielwerte. Protein allein liefert rund 4 kcal je Gramm.'}
$('toMeal').onclick=()=>{
 $('sum').focus({preventScroll:true});
 $('sum').scrollIntoView({block:'start'});
};
$('dailyP').oninput=$('dailyK').oninput=totals;
const tempehHint='Tempeh ist keine verlässliche B₁₂-Quelle.';
const tofuHint='Bei Tofu variiert der Calciumgehalt je nach Gerinnungsmittel.';
const foodHint=id=>id===6?tempehHint+' Bei veganer Ernährung ist ein B₁₂-Präparat nötig.':[1,7,37935].includes(id)?tofuHint+(id===37935?' Mit Calciumsulfat kann er höher sein.':' Für dieses Produkt fehlt die Angabe.'):[39114,42372].includes(id)?'Der deutsche ifeu-Klimawert für Pute ist besonders unsicher. Er stammt von Hähnchen.':'';
// Das Modell der Ausgangsansicht steht zuerst. Beide Werte gelten für
// dieselbe Menge. Eine fehlende Zuordnung bleibt im jeweiligen Modell offen.
function climateDetail(f,m,origin,example){
 const profile=foodLocation.hash.split('/')[0]==='#portionen';
 const fr=footprintFR[f.id];
 const frenchFirst=profile||origin||f.id===43318;
 if(!fr||(!frenchFirst&&!fr.code))return null;
 const frenchName='AGRIBALYSE 3.2 <span>Frankreich</span>',germanName='ifeu <span>Deutschland</span>';
 const grams=F(m,Number.isInteger(m)?0:origin==='grafik'?1:2)+' '+f.unit;
 const carbon=fr.code&&fr.c!=null?fr.c*m:null;
 const digits=profile||origin==='tausch'?0:origin==='flaechen'?2:1;
 const frenchValue=carbon==null?'Keine Zuordnung':amount(carbon,digits)+' g CO₂e';
 const germanValue=f.c==null?'Keine Zuordnung':amount(f.c*m,digits)+' g CO₂e'+mark(f);
 const explanation=carbon!=null&&f.c!=null?'Die Modelle rechnen mit unterschiedlichen Annahmen. Vergleiche Lebensmittel jeweils im selben Modell.':'';
 const french=`<div><span>${fr.code?link(frenchURL(fr.code),frenchName):frenchName}</span><b>${frenchValue}</b></div>`;
 const german=`<div><span>${f.c!=null?link(pdf(f.page),germanName):germanName}</span><b>${germanValue}</b></div>`;
 const html=`<div class="detailClimate">
  <strong>Klima für ${example?'die Beispielportion · ':''}${grams}</strong>
  ${frenchFirst?french+german:german+french}
  ${explanation?'<small>'+explanation+'</small>':''}
  ${fr.dqr>=3?'<small>AGRIBALYSE · Erhöhte Modellunsicherheit (DQR '+F(fr.dqr,2)+').</small>':''}
  ${f.proxy&&f.c!=null?'<small>* ifeu · Ersatzwert für „'+f.proxy+'“.</small>':''}
 </div>`;
 return {html,summary:frenchFirst?frenchValue+' · AGRIBALYSE, Frankreich':germanValue+' · ifeu, Deutschland'};
}
function detail(f,portion,origin){
 const given=Number.isFinite(+portion)&&+portion>=.1&&+portion<=20000;
 const selected=given?+portion:f.m;
 const picked={...f,m:selected,pm:selected*f.p/100,em:selected*f.e/100,cm:f.c==null?null:selected*f.c};
 const spread=f.id===43318?footprintFR[f.id]:null;
 const climate=climateDetail(f,selected,origin,!given);
 const climateSummary=climate?.summary||(f.c==null?'Kein Klimawert bei ifeu':val(picked,'cm')+' g CO₂e · ifeu, Deutschland');
 let per='100 '+f.unit,cl=spread?link(frenchURL(spread.code),'AGRIBALYSE 3.2 · Frankreich')+' · '+F(spread.c,2)+' kg CO₂e/kg. Separat vom deutschen ifeu-Modell ausgewiesen.':f.c==null?'Keine passende ifeu-Kategorie.':(f.proxy?'Ersatzwert für „'+f.proxy+'“. ':'Passende Lebensmittelgruppe. ')+link(pdf(f.page),'ifeu S. '+f.page);let note=({4:'Mischung mit 33 % Ackerbohnen, Mandeln und Kichererbsen.',8:'Salz unter 0,01 g pro 100 g.',11:'KoRo nennt China als Herkunft und die Niederlande als Verarbeitungsland.',10:'KoRo nennt die USA als Herkunft und Spanien als Verarbeitungsland.',38002:'Ballaststoffgehalt unter der Nachweisgrenze.',12:'Der Aufstrich enthält 23 % weiße Bohnen.',38969:'Calcium und Vitamine zugesetzt. Prüfe die Anreicherung auf der Packung.'})[f.id]||'';
$('content').innerHTML=`<div class="row"><strong>${f.g}</strong><button class="square" aria-label="Schließen" data-close>${icon('close')}</button></div><h2>${f.n}</h2>${climate?.html||''}<p class="muted">${f.orig||'Produktbeispiel'} · Nährwerte je ${per}${f.n.includes('Dose')?', abgetropft':''}</p>
${fishTag(f)}${foodHint(f.id)?'<p class="fine">'+foodHint(f.id)+'</p>':''}${window.pfNote?.(f,selected)||''}${priceDetails(f,selected)}
${[...cols.base.slice(1),...cols.nutri.slice(1),'ce','land','water','rock','prim'].map(k=>`<div class="kv"><span>${metrics[k][0]}${isC(k)?' · ifeu':''} <small>${metrics[k][1].replace(/\/ 100 g$/,'/ '+per)}</small></span><b>${val(f,k)}${dailyPart(k,f[k])}</b></div>`).join('')}
${dayKey(undefined,true)}${f.cut!=null?`<a href="#fleisch/${f.id}" onclick="$('detail').close()">Portionsgrößen und Zubereitungen ansehen →</a><p class="fine">${cuts[f.cut].sizes} ${cuts[f.cut].ids[0]!==f.id?'Umweltwerte beziehen sich auf das Einkaufsgewicht.':''}</p>`:''}${extrasDetail(f)}<p class="fine">${note} ${[4,5,38570].includes(f.id)?'<b>Bei G6PD-Mangel Ackerbohnen meiden.</b>':''}</p><p class="fine">${link(src(f),f.id===6?'USDA · SR Legacy, ID 174272':f.code?'BLS 4.0 · '+f.code:'Produktangaben')} · ${cl} ${f.land?link(pdf(f.id===37935||f.id===40199||f.id===38236||f.id===37919||f.id===38232||f.id===38205||[38746,41981,39213,43597].includes(f.id)?20:19),'Weitere Umweltwerte'):''}</p>
<div class="tip">${given?'Gewählte Menge':'Beispielportion'} <b>${F(selected,Number.isInteger(selected)?0:2)} ${f.unit}</b> · ${val(picked,'pm')} g Protein · ${val(picked,'em')} kcal<br>${climateSummary}</div>
<div class="flex"><button class="primary" data-add="${f.id}" data-portion="${selected}">${foodLocation.hash.split('/')[0]==='#teller'&&meal.some(x=>x.id===f.id)?'Menge erneut hinzufügen':'Zur Mahlzeit'}</button>${f.p?'<button data-compare="'+f.id+'">Vergleichen</button>':''}</div>`;$('detail').showModal();$('detail').scrollTop=0}
document.addEventListener('click',e=>{let b=e.target.closest('button,[data-row]');if(!b)return;let d=b.dataset;
if(d.info||d.row)detail(find(d.info||d.row),d.item==null?d.portion:meal[+d.item]?.m,d.model);if('close' in d)$('detail').close();
if(d.compare){$('detail').close();compareSingle(+d.compare);foodLocation.hash='vergleich'}
if(d.add){
 const f=find(d.add),m=+d.portion;
 if(!Number.isFinite(m)||m<.1||m>20000)return;
 $('detail').close();
 if(!mealTouched&&foodLocation.hash.split('/')[0]!=='#teller')meal=[];
 mealTouched=true;add(f.id,m);foodLocation.hash='teller';
 notice(F(m,Number.isInteger(m)?0:2)+' '+f.unit+' '+f.n+' hinzugefügt')
}
if('delete' in d){mealTouched=true;meal.splice(+d.delete,1);renderMeal()}
if(d.meal){mealTouched=true;loadMeal(d.meal);foodLocation.hash='teller'}
if(d.preset){preset(d.preset.split(',').map(Number));foodLocation.hash='vergleich'}});
$('detail').onclick=e=>{if(e.target===$('detail'))$('detail').close()};

const refs={"nuss":"https://www.destatis.de/DE/Themen/Querschnitt/Weihnachten/Advent/_inhalt2025.html","ilo":"https://www.ilo.org/projects-and-partnerships/projects/elimination-worst-forms-child-labour-seasonal-agriculture-hazelnut-0","saison":"https://www.destatis.de/DE/Themen/Branchen-Unternehmen/Landwirtschaft-Forstwirtschaft-Fischerei/Landwirtschaftliche-Betriebe/Tabellen/arbeitskraefte-bundeslaender.html","taifun":"https://www.taifun-tofu.de/de/magazin/partner-statt-lieferanten","bvl":"https://www.verbraucherzentrale.de/wissen/lebensmittel/lebensmittelproduktion/rund-um-die-milch-was-sie-ueber-erzeugung-verarbeitung-und-angebote-wissen-sollten-12775","bio":"https://agriculture.ec.europa.eu/farming/organic-farming/organic-logo_de","fair":"https://www.fairtrade.net/de-de/Was-ist-Fairtrade/der-fairtrade-ansatz/fairtrade-standards/Mindestpreis-und-Fairtrade-Praemie.html","koro":"https://www.korodrogerie.de/kichererbsen-geroestet-und-gesalzen-1-kg","koro2":"https://www.korodrogerie.de/geroestete-und-gesalzene-schwarze-sojabohnen-750-g","dge":"https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/dge-empfehlungen/","vegan":"https://www.dge.de/presse/meldungen/2024/positionspapier-zu-veganer-ernaehrung/","soja":"https://www.dge.de/wissenschaft/stellungnahmen-und-positionspapiere/positionen/dge-positionspapier-milch-milchalternativen/","protein":"https://www.dge.de/fileadmin/dok/gesunde-ernaehrung/faq/DGE-FAQ-Protein-2021.pdf#page=7","fav":"https://www.kch.nhs.uk/wp-content/uploads/2023/01/pl-296.2-glucose-6-phosphate-dehydrogenase-deficiency-favism-or-g6pd-deficiency.pdf#page=4","lab2":"https://v-cert.org/de/ingredients/rennet/","fuenf":"https://www.dge.de/gesunde-ernaehrung/faq/lebensmittelbezogene-ernaehrungsempfehlungen-dge/","protein2":"https://www.dge.de/wissenschaft/referenzwerte/protein/","preis":"https://www.verbraucherzentrale.de/wissen/vertraege-reklamation/kundenrechte/pflicht-zur-angabe-des-grundpreises-ermoeglicht-direkten-preisvergleich-10621"}, ref=(k,t)=>link(refs[k],t);
$('einkauf').innerHTML=`<div class="article"><h1>Bewusst einkaufen</h1><p class="oneLine"><b>Das Wichtigste in einem Satz</b>Vergleiche beim Einkauf Zutaten, die in deiner Lieblingsmahlzeit dieselbe Aufgabe erfüllen.</p>
<div class="panel padded"><h2>Was verrät das Etikett?</h2><p>Vergleiche zuerst die Angaben je 100 g. Für deine Mahlzeit zählt dann, wie viel du tatsächlich verwendest. <a href="#preise">Grundpreis prüfen</a> · <a href="#budget">Wochenbudget planen</a></p>
<div class="double"><div><h3>Was kommt aufs Brot?</h3>30 g Cheddar liefern rund 6,9 g Protein, 5,8 g gesättigte Fettsäuren und 0,44 g Salz. Bei 50 g Taifun Räuchertofu sind es 9,5 g Protein, 0,7 g gesättigte Fettsäuren und 0,85 g Salz. Für diese Mengen liegen die Emissionen im deutschen ifeu-Modell bis zur Kasse rund 130 g CO₂e niedriger. Beide Faktoren sind Näherungen. <a href="#visualisierungen/belag">Beläge bei gleichem Gewicht vergleichen</a><button data-meal="brot">Tofubrot ausprobieren</button></div>
<div><h3>Wie viel Salz steckt im Belag?</h3>Je 100 g liefert <a href="https://www.taifun-tofu.de/de/produkte/tofu-natur">Taifun Tofu natur</a> 0,02 g Salz, die <a href="https://www.taifun-tofu.de/de/produkte/raeuchertofu-klassik">geräucherte Variante</a> 1,7 g. Für mehr Geschmack kannst du Naturtofu mit Zitronensaft, Kräutern und Paprikapulver würzen. Vergleiche beim Aufschnitt die Salzmenge für die Scheiben, die du tatsächlich isst.<button data-preset="7,1,2">Beläge vergleichen</button></div></div>
<h3>Was passt ins Müsli?</h3><p>Im BLS enthalten 200 g ungesüßter Sojadrink mit und ohne Anreicherung jeweils 6,4 g Protein. Beim Calcium liegen sie mit 240 und rund 29 mg weit auseinander. Prüfe bei regelmäßigem Milchersatz auf dem Etikett zusätzlich Jod, Vitamin B₂ und B₁₂. Die Rezepturen unterscheiden sich.</p><p>${ref('soja','DGE zu Milchalternativen')} · ${link(src(find(38969)),'BLS angereichert')} · ${link(src(find(38581)),'BLS ohne Zusatz')}</p><button data-meal="muesli">Apfelmüsli anpassen</button></div>
<div class="panel padded"><h2>Was kommt in die Pfanne?</h2><p>Für vier Portionen Bolognese kannst du 440 g Rinderhack, 180 g trockene Linsen mit 80 g Gouda oder 180 g trockenes Sojagranulat einplanen. Vergleiche Zutaten und Kosten für deinen Haushalt im <a href="#gerichte/spaghetti">Spaghetti-Vergleich</a>.</p></div><div class="panel padded"><h2>Den ganzen Tag im Blick</h2><p>Für gesunde Erwachsene von 18 bis 65 Jahren dienen die allgemeinen Empfehlungen der DGE als Rahmen. Beim Einkauf von Fleisch auch Herkunft, Haltung und Verarbeitung beachten. <a href="#fleisch">Portionen und Zubereitungen ansehen</a>.</p>
<ul><li><b>Vielfalt planen.</b> Mindestens fünf Portionen Obst und Gemüse am Tag, täglich eine kleine Handvoll Nüsse und mindestens einmal pro Woche Hülsenfrüchte. Bevorzuge Vollkorn und pflanzliche Öle wie Rapsöl. Trink vor allem Wasser.</li>
<li><b>Eiweißquellen abwechseln.</b> Linsen und Bulgur oder Bohnen und Vollkornbrot ergänzen sich im Aminosäuremuster. Eine hohe Proteindichte sagt wenig über die gesamte Mahlzeit aus. Öl liefert beispielsweise kein Protein und kann dennoch gut hineinpassen.</li>
<li><b>Nährstoffe mitplanen.</b> Achte bei überwiegend pflanzlicher Kost besonders auf Calcium, Jod, Eisen, Omega-3-Fettsäuren und B₁₂. Bei rein veganer Ernährung ist ein Vitamin-B₁₂-Präparat erforderlich. Mit Käse und Molke bei Bedarf die Labquelle prüfen.</li>
<li><b>Individuelle Grenzen beachten.</b> Bei bekanntem G6PD-Mangel Favabohnen (Ackerbohnen) und daraus hergestellte Snacks meiden. Die Liste prüft keine Allergene. Für spezielle Ernährungsbedürfnisse ist eine individuelle Beurteilung nötig.</li></ul>
<p class="fine">${ref('dge','DGE-Empfehlungen')} · ${ref('fuenf','Portionsangaben')} · ${ref('protein','Proteinqualität')} · ${ref('vegan','Vegane Ernährung')} · ${ref('lab2','Lab')} · ${ref('fav','G6PD-Mangel, NHS')}</p><button data-meal="pfanne">Linsenpfanne zusammenstellen</button></div>
<div class="panel padded"><h2>Vom Anbau bis zum Teller</h2><p>Wähle im Laden eine Zutat und versuche, ihre Herkunft nachzuvollziehen. Hier siehst du, an welchen Stellen sich Nachfragen lohnen. <a href="#gerichte">Die Lieferketten von 15 Rezeptvarianten ansehen</a>.</p>
<h3>Anbau, Futter und Ernte</h3><p>Frage bei Soja nach dem Anbaugebiet, bei Milch auch nach der Herkunft des Futters. ${ref('taifun','Taifun')} nennt für seine Tofu-Sojabohnen Vertragsbetriebe in Deutschland, Österreich und Frankreich. Das sagt nichts über jede Zutat eines gewürzten Produkts aus.</p>
<p>Wie stark die Anbaumethode zählt, zeigen Tomaten. In der ${link(pdf(10),'ifeu-Studie')} liegen saisonale deutsche Tomaten bei 0,3 kg CO₂e/kg, südeuropäische Freilandtomaten bei 0,4 und deutsche Wintertomaten aus beheizten Gewächshäusern bei 2,9. Prüfe Jahreszeit und Anbauweise gemeinsam.</p>
<h3>Wer arbeitet unter welchen Bedingungen?</h3><p>2024 stammten ${ref('nuss','71 % der deutschen Haselnussimporte')} aus der Türkei. Die ${ref('ilo','Internationale Arbeitsorganisation')} dokumentiert dort Projekte gegen Kinderarbeit in der saisonalen Haselnussernte. Das ist ein Anlass, nach rückverfolgbaren Betrieben und konkreter Abhilfe bei Verstößen zu fragen. Das Herkunftsland allein erlaubt kein Urteil über eine Packung.</p><p>Auch hierzulande ist die Ernte auf Saisonkräfte angewiesen. ${ref('saison','Destatis')} zählte 2023 rund 242.800 Saisonkräfte unter 875.900 Arbeitskräften in der Landwirtschaft, einschließlich mitarbeitender Familienangehöriger. Frag beim Direktkauf nach Bezahlung, Arbeitszeiten und Unterbringung.</p>
<h3>Verarbeitung und Transport</h3><p>KoRo nennt bei ${ref('koro','gerösteten Kichererbsen')} die USA als Herkunft und Spanien für die Verarbeitung. Bei ${ref('koro2','gerösteten schwarzen Sojabohnen')} sind es China und die Niederlande. Beide Produkte werden in Deutschland angeboten. Die genauen Routen, Transportmittel, Zwischenlager und Arbeitsbedingungen gehen daraus nicht hervor. Deshalb gibt es hier keinen geschätzten Transportaufschlag.</p>
<h3>Verpackung und Handel</h3><p>Das ovale ${ref('bvl','Identitätskennzeichen')} auf Milchprodukten benennt den zugelassenen Betrieb. Ein „DE“ belegt keine deutsche Rohmilch. Neben dem ${ref('bio','EU-Bio-Logo')} findest du Kontrollstelle und landwirtschaftliche Herkunft, teils nur als EU- oder Nicht-EU-Angabe. Für die Bezahlung der Erzeuger sind andere Informationen nötig. ${ref('fair','Fairtrade')} legt für viele Erzeugnisse Mindestpreise und Prämien fest. Daraus lässt sich kein individueller Lohn ablesen.</p>
<h3>Preis, Heimweg und Küche</h3><p>Vergleiche <a href="#preise">Schätzpreise und Quellen</a> oder nutze den ${ref('preis','Grundpreis')} und vergleiche die Kosten pro verzehrter Portion. Eine günstige Großpackung lohnt sich nur, wenn du sie aufbrauchst. Plane für angebrochene Packungen eine zweite Mahlzeit. Bündle Einkaufsfahrten, koche mehrere Portionen zusammen und berücksichtige Kühlung sowie Reste. Bei knapper Zeit können Konserven gut passen. Trockene und abgetropfte Ware brauchen unterschiedliche Portionsgewichte.</p>
<p class="tip"><b>Eine Frage an den Hersteller</b><br>Aus welchen Regionen stammen die Hauptzutaten meiner Charge, wo werden sie verarbeitet und wie überprüfen Sie Bezahlung, Arbeitsschutz und Beschwerdemöglichkeiten bei Ihren Lieferanten?</p></div></div>`;
$('quellen').innerHTML=`<h1>Daten und Rechenwege</h1><p class="oneLine"><b>Das Wichtigste in einem Satz</b>Vergleiche zuerst dieselbe Menge und denselben Zustand, etwa 100 g gekochte Linsen mit 100 g gekochten Bohnen. Für eine Mahlzeit zählt anschließend deine Portion.</p><p class="fine">Nährwertabgleich am 19. Dezember 2026 · Preisbeispiele vom 12. und 13. Dezember. Die Nährwerte und die Umweltbilanzen stammen aus unterschiedlichen Erhebungen. Eine einzelne Zahl kann weder eine gesunde Ernährung noch faire Arbeit abbilden.</p>
<div class="article">
<div class="panel padded"><h2>Belege nachschlagen</h2><p><a href="#atlas">Lebensmitteldaten</a> · <a href="#einstieg/kapitel/quellen">Quellen zu den vier Kapiteln</a></p><p>Auf GitHub findest du zu jedem Lebensmittel die Nährwertquelle und, soweit vorhanden, die genaue Tabellenzeile der Umweltstudie. Dort kannst du auch die Rechnung für eine ganze Mahlzeit nachvollziehen.</p><p><a href="https://github.com/bummsgeordy/Foodie/blob/main/LEBENSMITTEL.md" target="_blank" rel="noopener noreferrer">Alle 119 Lebensmittel</a> · <a href="https://github.com/bummsgeordy/Foodie/blob/main/METHODIK.md" target="_blank" rel="noopener noreferrer">Rechenbeispiele und Annahmen</a> · <a href="https://github.com/bummsgeordy/Foodie/blob/main/QUELLEN.md" target="_blank" rel="noopener noreferrer">Studien, Empfehlungen und Preisbelege</a></p></div>
<div class="panel padded"><h2>Was wurde geprüft?</h2><p>Für 97 Lebensmittel wurden je 38 Nährwertfelder mit der Originaltabelle des Bundeslebensmittelschlüssels abgeglichen. Dazu kommen ein US-Datensatz für Tempeh und 21 Produktbeispiele. Stand des Abgleichs ist der 19. Dezember 2026. Öffne in den <a href="#atlas">Lebensmitteldaten</a> den Namen einer Zutat für den Einzelnachweis.</p>
<p>Beispielsweise wurde für Naturtofu der gerundete Ansatz von 15 g Protein und 145 kcal durch 15,51 g und 115 kcal je 100 g aus dem ${link(src(find(37935)),'BLS')} ersetzt. Bei Cheddar gilt eine definierte Fettstufe. Aus pauschalen Schätzungen für Pulver, Snacks und Aufstriche wurden Produktbeispiele. Statt eines unbestimmten Sojaquarks ist eine Sojaalternative nach Skyr-Art ohne Klimawert enthalten. Die Beispiele sind keine Markenempfehlung.</p>
<div class="summary"><div><b>25</b><small>passende Klimakategorien</small></div><div><b>37</b><small>Klima-Ersatzwerte *</small></div><div><b>57</b><small>ohne ifeu-Klimawert</small></div></div>
<details open><summary>Nährwerte und Bezugsmenge</summary><p>Max Rubner-Institut (2025), ${link('https://blsdb.de/download','Bundeslebensmittelschlüssel (BLS), Version 4.0')}, Deutsche Nährstoffdatenbank, Karlsruhe. ${link('https://doi.org/10.25826/Data20251217-134202-0','DOI')}. ${link('https://creativecommons.org/licenses/by/4.0/deed.de','CC BY 4.0')}. Auswahl, Kurzbezeichnungen, Rundung, Verknüpfungen und abgeleitete Kennzahlen wurden für diese Seite erstellt. Falls ein Direktlink ausfällt, suche im BLS nach dem angegebenen Code. Bei Produkten gelten die Angaben der jeweiligen Packung. Die Rezeptur kann sich ändern.</p>
<p>Für Tempeh verwenden wir durchgehend ein allgemeines Profil aus Sojabohnen. Nährwerte und Aminosäuren nach <a href="https://fdc.nal.usda.gov/download-datasets/">USDA · SR Legacy, ID 174272</a>, Ballaststoffe ergänzend nach <a href="https://datafood.ch/de/lebensmittel/tempeh-nature/">Schweizer Nährwertdatenbank 7.1</a>. Der USDA-Gesamtwert für Kohlenhydrate enthält Ballaststoffe. Verfügbare Kohlenhydrate bleiben deshalb offen. Tempeh ist keine verlässliche B₁₂-Quelle. Beim Tofu hängt der Calciumgehalt unter anderem vom Gerinnungsmittel ab. <a href="https://www.dge.de/gesunde-ernaehrung/faq/faqs-vegane-ernaehrung/">DGE · vegane Ernährung</a></p><p>Bezugsmenge sind 100 g essbarer Anteil, auch bei BLS-Getränken. Nur vly ist je 100 ml angegeben und hat keinen CO₂e-Wert. Obst und Gemüse sind roh, sofern nichts anderes angegeben ist. Mais und Hülsenfrüchte aus der Dose werden abgetropft gewogen, Tomaten mit Saft. Bei Konserven ist die Bezugsmasse im Klimamodell unsicher. Bei Ei, Schalen, Strünken und anderen nicht verzehrten Anteilen kann das Einkaufsgewicht höher liegen. Packungsangaben haben bei konkreten Produkten Vorrang.</p>
<p>Werte unter der Nachweisgrenze und fehlende Angaben bleiben offen. Bei Wheaty ergänzt ${link('https://www.gruener-bote.de/Produkte/?showProduct=WHE13','der Händler')} die Ballaststoffangabe. Bei der Linsenpasta nennt dm weniger als 0,01 g Salz. Kleine Rundungsunterschiede sind möglich.</p></details>
<details><summary>Warum gibt es für Hummus einen französischen Klimawert?</summary><p>In der deutschen Tabelle hat Hummus keine passende Kategorie. Für den Vergleich der Brotbeläge nutzen wir daher zwei Datensätze von ADEME aus AGRIBALYSE 3.2. ${link('https://agribalyse.ademe.fr/app/aliments/25621','Hummus')} kommt auf ${F(footprintFR[43318].c,2)} kg CO₂e/kg, ${link('https://agribalyse.ademe.fr/app/aliments/12736','Gouda')} auf ${F(footprintFR[38277].c,2)} kg CO₂e/kg. Beides sind französische Durchschnittswerte. Sie bleiben von den deutschen Summen getrennt.</p></details>
<details open><summary>Klimabilanz bis zur deutschen Supermarktkasse</summary><p>Reinhardt, Gärtner und Wagner (ifeu, 2020), ${link(pdf(1),'Ökologische Fußabdrücke von Lebensmitteln und Gerichten in Deutschland')}. Bezugsjahr 2019. Tabellen 1 bis 4, Seiten 8–16. <b>Von 119 Lebensmitteln haben 25 eine passende Klimakategorie, 37 einen Ersatzwert und 57 keinen ifeu-Klimawert.</b> Für Pute übernehmen wir den Hähnchenwert. Das ist besonders unsicher. CO₂e fasst die Klimawirkung verschiedener Treibhausgase als CO₂-Äquivalente zusammen.</p><p>Das Modell umfasst landwirtschaftliche Vorleistungen, Produktion, Verarbeitung, Verpackung einschließlich ihrer Entsorgung und Vertrieb bis zum Verkauf. Die Durchschnittswerte berücksichtigen unter anderem Importmix, Anbauverfahren und Transporte. Einkaufsfahrt, häusliche Kühlung, Zubereitung, Spülen und persönliche Verluste bleiben außen vor. Eine Mahlzeit hier summiert nur die Einkaufswerte der Zutaten.</p><p>* markiert eine angenäherte Kategorie, etwa Hartkäse wie Emmentaler für Cheddar, Mischbrot für Dinkelvollkornbrot oder Tofu für Räuchertofu. Auch eine passende Kategorie ist ein Modellwert. Es gibt keine chargenspezifischen Produktbilanzen. Kleine Unterschiede sind kein verlässlicher Rangabstand. Der Filter „Ohne Ersatzwerte“ zeigt nur Einträge mit passender Klimakategorie.</p></details>
<details open><summary>Wasser, Flächen und soziale Bedingungen</summary><p>Die ${link(pdf(19),'ifeu-Tabelle 7, S. 19–20')} enthält für eine Teilmenge zusätzliche Indikatoren. Liter Wasser-Äquivalente gewichten den Verbrauch nach der Wasserknappheit im jeweiligen Land. Sie entsprechen keiner am Wasserzähler ablesbaren Menge. Fläche bezeichnet hier Quadratmeter-Jahre an Naturflächenbelegung, umgerechnet auf eine vollständig versiegelte Referenzfläche. Die Werte bilden Biodiversität, Tierwohl, Arbeitsrechte und Einkommen nicht umfassend ab. Unter <a href="#einkauf">Einkauf</a> findest du dazu konkrete Prüffragen und Belege. Ein Gesamtscore würde eine subjektive Gewichtung voraussetzen.</p></details>
<details open><summary>Formeln und Tagesziel</summary><p>P steht für Gramm Protein, E für kcal je 100 g, C für kg CO₂e pro kg, T für Gramm Zielprotein und M für Gramm Lebensmittel.</p>
<ul><li>Protein je 100 kcal = 100 × P / E</li><li>kg CO₂e je 100 g Protein = 10 × C / P</li><li>kg CO₂e je 1.000 kcal = 100 × C / E</li><li>Menge für T = 100 × T / P</li><li>kcal für T = T × E / P</li><li>g CO₂e für T = 100 × T × C / P</li><li>g CO₂e je Portion = M × C. Preis je Portion = M × Grundpreis / 1.000.</li></ul><p>Bei vly gilt die Volumenbasis in ml und der Preis pro Liter. Ohne Protein entfällt der Vergleich bei gleicher Proteinmenge. Der Tagesanteil verwendet rund 4 kcal je Gramm Protein. Die App bestimmt keinen persönlichen Bedarf. ${ref('protein2','DGE-Referenzwerte')} und ${ref('protein','Hinweise zur Proteinqualität')} geben Kontext. Die Berechnung gewichtet weder Verdaulichkeit noch Aminosäurenprofil.</p></details>
<details><summary>Alle Produktquellen</summary><ul>${foods.filter(f=>f.url).sort(alpha).map(f=>'<li>'+link(src(f),f.n)+'</li>').join('')}</ul></details>
<details><summary>Teilen und Datenschutz</summary><p>Die Seite rechnet lokal im Browser. Nur auf Wunsch merkt sich dieser Browser eigene Grundpreise, Portionsgrößen im Finder, deine Mahlzeit und die Zutatenpaare mit Mengen in Proteinqualität, Austausch und Umwelt. Ausschalten löscht die gespeicherte Kopie. Auf gemeinsam genutzten Geräten können andere Personen im selben Browserprofil diese Daten sehen. Tagesziele und Angaben zum Abnehmen werden nicht gespeichert. Geteilte Links enthalten keine eigenen Eingaben. Der CSV-Export enthält auch deine angepassten Preise. Beim Seitenaufruf verarbeitet der Hostingdienst Verbindungsdaten. Externe Quellen öffnen sich erst beim Anklicken. Der CSV-Export enthält die gefilterte Lebensmittelliste mit Quellen.</p></details></div></div>`;
groupTrio("haupt");let mealTouched=savedMeal!==null;
if(mealTouched){meal=savedMeal.map(([id,m])=>({id,m,price:rateOf(id)}));renderMeal()}
else loadMeal('pfanne');
route();refresh();




;

;(()=>{
'use strict';
const L={"bpi":"https://www.frontiersin.org/journals/sustainable-food-systems/articles/10.3389/fsufs.2026.1677796/full","diaas":"https://pmc.ncbi.nlm.nih.gov/articles/PMC11252030/","calc":"https://www.diaas-calculator.com/protein-diaas-and-carbon-footprint-calculator","fao":"https://www.fao.org/4/i3124e/i3124e.pdf#page=38","study":"https://www.mdpi.com/2223-7747/10/10/1999","uba":"https://www.umweltbundesamt.de/system/files/medien/11850/publikationen/2026-11/164_2026_TEXTE.pdf","agT":"https://agribalyse.ademe.fr/app/aliments/20047_1","agL":"https://agribalyse.ademe.fr/app/aliments/20587","month":"https://www.ndr.de/ratgeber/verbraucher/Saisonkalender-fuer-heimisches-Gemuese-Obst-und-Salat,saisonkalender106.html","bz":"https://www.bzfe.de/fileadmin/user_upload/Schule_und_Kita/Infografiken/Saisonkalender_Gemuese_Infografik_fuer_den_Unterricht_A4hoch.pdf","eu":"https://ec.europa.eu/eurostat/en/web/products-eurostat-news/w/ddn-20261007-2","egg":"https://www.bzfe.de/kueche-und-alltag/vom-acker-bis-zum-teller/eier/eier-vom-einkauf-in-die-kueche","waste":"https://www.umweltbundesamt.de/presse/pressemitteilungen/lebensmittelabfaelle-haushalte-warfen-2024-deutlich","docs":"https://github.com/bummsgeordy/Foodie/blob/main/","fiber":"https://www.dge.de/gesunde-ernaehrung/faq/ausgewaehlte-fragen-und-antworten-zu-ballaststoffen/","heart":"https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/pflanzliche-oele","dm":"https://www.diabinfo.de/leben/typ-2-diabetes/behandlung/ernaehrung.html","ckd":"https://kdigo.org/wp-content/uploads/2017/02/KDIGO-2024-CKD-Guideline-Executive-Summary.pdf#page=10","iod":"https://www.dge.de/presse/meldungen/2025/neue-referenzwerte-fuer-die-jodzufuhr/","bones":"https://www.gesundheitsinformation.de/osteoporose.html","upf":"https://www.dge.de/presse/meldungen/2025/hochverarbeitete-lebensmittel-dge-beleuchtet-kontroverses-thema/","older":"https://www.dge.de/gesunde-ernaehrung/gezielte-ernaehrung/aeltere-menschen/koerperzusammensetzung-und-kritische-naehrstoffe-im-alter/","density":"https://www.dge.de/wissenschaft/fachinformationen/niedrige-energiedichte-bei-lebensmitteln/","veganfaq":"https://www.dge.de/gesunde-ernaehrung/faq/faqs-vegane-ernaehrung"};

const by=(sel,root=document)=>Array.from(root.querySelectorAll(sel));
const opt=(values,sel)=>Object.entries(values).map(([v,n])=>`<option value="${v}" ${String(sel)===v?'selected':''}>${n}</option>`).join('');
const choose=(sel,fn,ev='change')=>by(sel).forEach(n=>n.addEventListener(ev,fn));
const markup=(el,html)=>{$(el).innerHTML=html};
const use=(k,n)=>link(L[k]||refs[k],n);
const specs={p:['Protein','g',1],b:['Ballaststoffe','g',1],s:['Salz','g',2],f:['Gesättigte Fette','g',2],e:['Energie','kcal',0],c:['Klima','g CO₂e',0],ca:['Calcium','mg',0],fe:['Eisen','mg',2],land:['Fläche','m²·a Äq.',3],water:['Wasserknappheit','l Äq.',1],prim:['Primärenergie','kWh Äq.',2],rock:['Phosphatgestein','g Äq.',2],cost:['Preis','€',2],...nutrients};
const ecoKeys=['c','water','land','prim','rock'];
const calc=(f,k,m=f.m)=>k==='cost'?(f.cost??null):f[k]==null?null:f[k]*m/(k==='c'?1:ecoKeys.includes(k)?1000:100);
const num=(v,k)=>v==null?'–':k==='rock'&&v!==0?'≈ '+F(v,Math.max(0,1-Math.floor(Math.log10(Math.abs(v))))):amount(v,specs[k][2]);
const value=(f,k,m=f.m,unit=true)=>calc(f,k,m)==null?'–':num(calc(f,k,m),k)+(unit?' '+specs[k][1]:'')+(ecoKeys.includes(k)&&f.proxy?'*':'');
const qty=f=>f.m+' '+f.unit;
const names={38618:'Cheddar',38277:'Gouda',1:'Taifun Räuchertofu',7:'Taifun Naturtofu',38581:'Sojadrink natur',38969:'Sojadrink angereichert',38236:'Sojagranulat, trocken',38587:'Kartoffeln',38136:'Haferdrink',6:'Tempeh',38605:'Joghurt mit Milchpulver',19:'Dinkelvollkornbrot',38240:'Sojajoghurt',37922:'Vollkornnudeln, trocken'};
const short=f=>names[f.id]||f.n;
const chip=(f,title=short(f),m=f.m,fr=false)=>`<button class="nameBtn" data-info="${f.id}" data-portion="${m}"${fr?' data-model="tausch"':''}>${title}</button>`;
// Gleiche Vergleichsmengen je Verwendung. Freie Eingaben ändern nur die gewählte Verwendung.
const extraPortions={
 haupt:[1,7,38648,43896,39116,43119],brot:[7,38141,38681,2,9,12,15,20,43597],
 huelsen:[21],bowl:[37936,14],getr:[13],beil:[8],knabb:[38559,3,4,5,10,11],gruen:[38256,38207,38587],trocken:[38236]
};
const portions=Object.fromEntries(Object.entries(portionGroups).map(([k,g])=>[k,[g.label,[...g.ids,...(extraPortions[k]||[])]]]));
portions.baecker=['Brot & Brötchen',[38110,39608,19,38113]];
portions.topping=['Saaten als Topping',[38230,38232]];
const defaults=(role,f)=>portionGroups[role]?.m??(role==='topping'?10:role==='baecker'?60:f.m);
for(const [r,[,ids]] of Object.entries(portions))for(const id of ids){
 const n=remembered?.amounts[r+id];
 if(Number.isInteger(n)&&inRange(n,1,1000))custom[r+id]=n;
}
const listRole=r=>portions[r][1].map(id=>{const f=find(id),m=custom[r+id]??defaults(r,f);return {...f,m,cost:rateOf(id)*m/1000}});
const roleNames=Object.fromEntries(Object.entries(portions).map(([k,a])=>[k,a[0]]));
const goals=['p','c','b','s','f','cost'],directions=[1,-1,1,-1,-1,-1],profile={'Balance':[4,4,3,2,2,1],'Protein':[8,2,1,1,0,0],'Klima':[2,9,1,1,0,0],'Herz & Blutdruck':[2,1,4,4,4,0],'Protein + Klima':[5,5,0,0,0,0],'Nur Nährwerte':[4,0,3,1,1,0],'Preis':[0,0,0,0,0,1]};
$('weightToggle').onclick=()=>{let b=$('weightToggle');b.setAttribute('aria-expanded',String(b.getAttribute('aria-expanded')!=='true'))};
const wkeys=['Mehr Protein','Weniger CO₂e','Mehr Ballaststoffe','Weniger Salz','Weniger gesättigte Fette','Günstiger pro Portion'];
markup('role',opt(roleNames));markup('profiles',Object.keys(profile).map(p=>`<button>${p}</button>`).join(''));
const weightField=i=>`<label class="rng"><span>${wkeys[i]}<output id="wt${i}"></output></span><input id="w${i}" type="range" min="0" max="10" value="0" aria-label="${wkeys[i]}"></label>`;
markup('weights',goals.slice(0,5).map((k,i)=>weightField(i)).join(''));markup('costWeight',weightField(5));
function setW(p){profile[p].forEach((w,i)=>$('w'+i).value=w);rankP()}
function portionInputs(){
 const r=$('role').value;
 const n=defaults(r,find(portions[r][1][0])),own=selectedPortions().some(f=>f.m!==n);
 markup('roleMass',own?'Eigene Portionsgrößen aktiv.':('Je '+n+' g'+(r==='getr'?' · bei vly ml':'')+' vor eigenen Änderungen.'));
 markup('portions',selectedPortions().map(f=>`<div class="port"><b>${short(f)}${fishTag(f)}</b><label>${f.unit}<input data-m="${f.id}" type="number" step="1" min="1" max="1000" inputmode="numeric" value="${f.m}"></label><label>€/${f.unit==='ml'?'l':'kg'}<input data-price="${f.id}" type="number" min="0" step="any" max="9999" placeholder="–" inputmode="decimal" value="${rateOf(f.id)}"></label></div>`).join(''));
 choose('#portions input',ev=>{
   const el=ev.target,id=el.dataset.m||el.dataset.price,key=r+id;
   if(el.dataset.price){
    if(!updatePriceInput(el,id))return;
    by('#portions [data-price]').forEach(n=>n.value=rateOf(n.dataset.price))
   }else if(el.value&&el.validity.valid)custom[key]=+el.value;
   else{el.value=custom[key]??defaults(r,find(id));notice('Bitte eine gültige Menge eintragen.');return}
   persist();
   if(!el.dataset.price)$('roleMass').textContent=selectedPortions().some(f=>f.m!==n)?'Eigene Portionsgrößen aktiv.':'Je '+n+' g'+(r==='getr'?' · bei vly ml':'')+' vor eigenen Änderungen.';
   rankP();
 });
}
const benefit=(a,b)=>a>b+1e-10;
function pareto(list,weights,direct){
 const active=goals.map((k,i)=>i).filter(i=>weights[i]>0);
 const all=list.map(f=>{let v=goals.map((k,i)=>calc(f,k)==null?null:directions[i]*calc(f,k));
  const missing=active.filter(i=>v[i]==null).map(i=>specs[goals[i]][0]);
  if(active.includes(1)&&direct&&f.proxy)missing.push('Ersatzwert');
  return {f,v,missing,score:0,front:false}
 });
 const valid=all.filter(x=>!x.missing.length);
 const ranges=active.map(i=>{let a=valid.map(x=>x.v[i]);return [i,Math.min(...a),Math.max(...a)]});
 for(const x of valid){
   x.by=valid.find(y=>active.every(i=>!benefit(x.v[i],y.v[i]))&&active.some(i=>benefit(y.v[i],x.v[i])))?.f;
   x.front=!x.by;
   x.contrib=ranges.filter(([i,lo,hi])=>benefit(hi,lo)).map(([i,lo,hi])=>[i,weights[i]*(x.v[i]-lo)/(hi-lo)]);
   x.score=x.contrib.reduce((a,t)=>a+t[1],0)
 }
 valid.sort((x,y)=>y.score-x.score||alpha(x.f,y.f));
 return {valid,front:valid.filter(x=>x.front),missing:all.filter(x=>x.missing.length),active};
}


let selectedP,board;
const selectedPortions=()=>listRole($('role').value).filter(f=>$('diet').value==='plant'?!f.animal:$('diet').value==='veg'?f.cut==null:true);
$('compactChoice').onclick=()=>{$('picks').focus({preventScroll:true});$('picks').scrollIntoView({block:'start'})};
$('showPortionHeat').onclick=()=>{
 $('hGroup').value='mine';$('hSet').value='base';$('hBase').value='m';heat();foodLocation.hash='ernaehrung'
};
function quickResult(win,error,ws,ties){
 const el=$('compactChoice');
 el.className=error?'warnChoice':'';
 if(error){
    el.innerHTML=`<strong>Auswahl prüfen</strong><small>${error}</small>`;return
 }
 const f=win.f;
 const second=ws[5]?'cost':ws[1]?'c':ws[2]?'b':ws[3]?'s':ws[4]?'f':'e';
 const reading=value(f,second)+(second==='b'?' Ballaststoffe':second==='s'?' Salz':second==='f'?' gesättigte Fette':'');
 el.innerHTML=`<span class="compactLabel"><span>${ties>1?ties+' gleichauf':'Vorn nach Gewichtung'}</span><span>Zum Vergleich</span></span><strong>${short(f)} · ${qty(f)}</strong><small>${value(f,'p')} Protein · ${reading}${second==='c'&&f.proxy?' (Näherung)':''}</small>`
}
// Vergleich der angezeigten Werte. Die Gewichtung bestimmt die Reihenfolge, nicht die Hinweise.
function highlights(valid,active){
 const labels=['Das meiste Protein','Niedrigster CO₂e-Wert','Die meisten Ballaststoffe','Am wenigsten Salz','Am wenigsten gesättigte Fette','Niedrigster Preis'];
 const best=active.flatMap(j=>{
  const k=goals[j],unit=10**specs[k][2];
  const visible=f=>directions[j]*Math.round(calc(f,k)*unit);
  const values=valid.map(x=>visible(x.f));
  const top=Math.max(...values);
  return top>Math.min(...values)?[{j,top,visible}]:[];
 });
 return f=>best.filter(x=>x.visible(f)===x.top).map(x=>labels[x.j]).join(' · ');
}
function rankP(){
 const role=$('role').value,ws=goals.map((k,i)=>+$('w'+i).value),total=ws.reduce((a,x)=>a+x,0);
 by('#profiles button').forEach(el=>el.setAttribute('aria-pressed',String(profile[el.textContent].join()==ws.join())));
 ws.forEach((v,i)=>$('wt'+i).textContent=v?F(v/total*100,0)+' %':'aus');
 const choices=selectedPortions();
 board=pareto(choices,ws,$('direct').checked);
 const {valid,front,missing,active}=board;
 const mode=$('viewP').value,shown=mode==='short'?front.slice(0,3):mode==='front'?front:valid,win=front[0];
 let error=!total?'Aktiviere mindestens ein Ziel.':valid.length<2?(ws[5]?'Wähle mindestens zwei passende Zutaten oder ändere die Filter.':'Für diese Ziele haben weniger als zwei Portionen alle Werte. Versuche „Nur Nährwerte“ oder ändere die Filter.'):'';
 const ties=front.filter(x=>Math.abs(x.score-win.score)<1e-10).length;
 quickResult(win,error,ws,ties);
 markup('summaryP',error||`<b>${front.length} ${front.length===1?'guter Kompromiss':'gute Kompromisse'}</b> aus ${valid.length} vergleichbaren Portionen · ${missing.length} ohne Wertung${dayKey()}`);
 const keys=['p','c','e','cost','b','s','f'];
 const highlight=highlights(valid,active);
 markup('winners',error?'':shown.map(({f,by},i)=>{
 const allWorse=by&&active.every(j=>benefit(directions[j]*calc(by,goals[j]),directions[j]*calc(f,goals[j])));
 const desc=by?(allWorse?'In allen gewählten Punkten schwächer als '+short(by):short(by)+' ist in mindestens einem Punkt besser und in keinem schlechter.'):highlight(f);
  return `<div class="winner ${i===0?'topPick':''}"><div class="wtitle">${thumb(f)}<div><small>${i<ties?(ties>1?'Gleichauf nach Gewichtung':'Vorn nach Gewichtung'):by?'Weitere Option':'Guter Kompromiss'}</small>${chip(f,short(f)+' · '+qty(f))}${fishTag(f)}</div><button class="toSwap" data-target="${f.id}" aria-label="${f.n} als Alternative im Austausch testen">Tausch</button></div><div class="snaps">${keys.map(k=>`<div><small>${specs[k][0]}</small><b>${value(f,k)}</b>${dailyPart(k,calc(f,k))}</div>`).join('')}</div>${desc?`<small>${desc}</small>`:''}</div>`
 }).join(''));
 let notes='';
 if(!error){
 const alt=front[1]||valid[1],j=active.find(i=>benefit(alt.v[i],win.v[i])),k=goals[j];
 notes=k?`<b>Abwägen</b> · Bei „${wkeys[j]}“ liegt ${short(alt.f)} vor ${short(win.f)} (${value(alt.f,k)} gegenüber ${value(win.f,k)}).`:
 front.length>1?'Bei den gewählten Zielen liegen mehrere Portionen gleichauf.':'Diese Portion ist bei allen aktiven Zielen mindestens so gut wie die übrigen vergleichbaren Portionen.';
 }
 $('trade').hidden=!!error;markup('trade',notes);
 markup('gaps',`Klima · ifeu, Deutschland 2019. * Ersatzwert. <a href="#preise">Preisbeispiele vom 12.–13.12.2026</a> oder eigene Eingaben. ${shown.some(x=>x.f.id===6)?'Tempeh · Nährwerte aus den USA, Ballaststoffe aus der Schweiz, Klimawert aus Deutschland. ':''}${shown.some(x=>[39114,42372].includes(x.f.id))?'Für Pute dient Hähnchen als grobe Näherung. ':''} ${ws[5]?'Preisgewicht aktiv · '+F(ws[5]/total*100,0)+' %. ':''}${missing.length?`<details open class="fold"><summary>${missing.length} ohne Wertung</summary>${missing.map(x=>`<div>${chip(x.f)} · ${x.missing.join(', ')}${fishTag(x.f)}</div>`).join('')}<p>Bei aktiven Zielen fehlen Zahlen oder ein Filter schließt den Ersatzwert aus.</p></details>`:''}${choices.some(f=>[4,5,38570].includes(f.id))?'Bei G6PD-Mangel Ackerbohnen und Fava-Snacks meiden. ':''}<a href="#atlas">Alle 119 Lebensmittel öffnen →</a>`);
 if(error){board.front=[];board.valid=[]}
 selectedP=win?.f.id;drawHome();
}
$('role').onchange=()=>{portionInputs();rankP()};
$('resetM').onclick=()=>{custom={};prices={};persist();portionInputs();rankP()};
choose('#profiles button',e=>setW(e.currentTarget.textContent),'click');
choose('#weights input,#costWeight input',rankP,'input');choose('#direct,#viewP',rankP);$('diet').onchange=()=>{portionInputs();rankP()};
$('scatterAxis').onchange=drawHome;
$('winners').onclick=e=>{
 const b=e.target.closest('[data-target]');if(!b)return;
 const fi=board.valid.map(x=>x.f),to=fi.find(f=>f.id===+b.dataset.target),from=fi.find(x=>x.id!==to.id);
 loadPair('swap',from.id,from.m,to.id,to.m);foodLocation.hash='tausch';
};
const envRows=foods.filter(f=>f.rock!=null);
let selectedE=37935;
function bubbles(id,source,xk,yk,zk,selected,change,front){
 const data=source.filter(f=>[xk,yk,zk].every(k=>calc(f,k)!=null));
 if(!data.length){markup(id,'<p class="fine">Für diese Kombination gibt es keine vollständigen Werte. Wähle eine andere Achse oder ändere die Ziele.</p>');return}
 if(!data.some(f=>f.id===selected))selected=data[0].id;
 const el=$(id),W=Math.max(302,Math.min(750,el.clientWidth||620)),H=W<470?290:340,left=W<470?48:68,dx=W-left-32,dy=H-82;
 const mx=k=>Math.max(0.001,...data.map(f=>calc(f,k))),M=k=>{const target=mx(k)*1.12,unit=10**Math.floor(Math.log10(target));return Math.ceil(target/unit*2)*unit/2};
 const xmax=M(xk),ymax=M(yk),zmax=mx(zk);
 const fmt=(v,m)=>v>=10000?F(v/1000,1)+'k':F(v,v===0?0:Math.min(5,Math.max(0,2-Math.floor(Math.log10(m))))).replace(/,0+$/,'').replace(/(,\d*?[1-9])0+$/,'$1');
 let dots=data.map(f=>({f,c:front?(front.has(f.id)?'#127354':'#889795'):color(f),x:left+dx*calc(f,xk)/xmax,y:36+dy*(1-calc(f,yk)/ymax),r:(W<470?14:20)*Math.sqrt(calc(f,zk)/zmax)})).sort((a,b)=>b.r-a.r);
 const axis=(k)=>specs[k][0]+' · '+specs[k][1], active=dots.find(o=>o.f.id===selected);
 let plot=`<text x="3" y="13" font-weight="650">↑ ${axis(yk)}</text><text x="${W-1}" text-anchor="end" y="${H-1}" font-weight="650">${axis(xk)} →</text>`;
 for(let i=0;i<5;i++){
  const t=i/4,x=left+dx*t,y=36+dy*(1-t);
  plot+=`<path d="M${left},${y}h${dx} M${x},36v${dy}" stroke="#dce6e1" stroke-dasharray="3 3"/><text x="${left-7}" y="${y+4}" text-anchor="end">${fmt(ymax*t,ymax)}</text><text x="${x}" y="${H-23}" text-anchor="middle">${fmt(xmax*t,xmax)}</text>`;
 }
 plot+=`<path d="M${left},36v${dy}h${dx}" stroke="#88a198" fill="none"/>`;
 const occupied=[];
 for(const a of [active,...dots.filter(p=>p!==active&&(!front||front.has(p.f.id)))]){
   if(occupied.length>=(W<470?3:6))break;
   const name=short(a.f).split(/,| · /)[0].replace('Taifun ','').slice(0,19),w=name.length*6.9+6;
   const choices=[[a.x-w/2,a.y-a.r-21],[a.x-w/2,a.y+a.r+4],[a.x+a.r+5,a.y-8],[a.x-a.r-w-5,a.y-8]];
   const box=choices.find(([x,y])=>x>=left-2&&x+w<W&&y>=16&&y+16<H-37&&!occupied.some(([u,v,z])=>x<u+z&&x+w>u&&y<v+17&&y+17>v)&&!dots.some(d=>d.x+d.r>x&&d.x-d.r<x+w&&d.y+d.r>y&&d.y-d.r<y+16));
   if(box){occupied.push([...box,w]);plot+=`<text x="${box[0]+w/2}" text-anchor="middle" y="${box[1]+12}" font-weight="600" font-size="12" stroke="white" stroke-width="4" paint-order="stroke">${name}</text>`}
 }
 for(const {x,y,r,f,c} of dots){
   const info=[f.n,qty(f),...([xk,yk,zk].map(k=>specs[k][0]+' '+value(f,k)))].join(' · ');
   plot+=`<g role="button" aria-label="${info}" tabindex="0" data-dot="${f.id}" transform="translate(${x},${y})"><title>${info}</title><circle r="${Math.max(10,r)}" fill="transparent"/><circle r="${r||3}" fill="${r?c:'white'}" fill-opacity=".72" stroke="${c}" stroke-width="1.2"/><circle class="ring" r="${r+3}" stroke="#142f28" stroke-width="2" fill="none" opacity="${f.id===selected?1:0}"/></g>`;
 }
 const legend=front?'Grün · gute Kompromisse &nbsp; Grau · weitere Optionen':'Grün · pflanzlich &nbsp; Rost · tierisch';
 markup(id,`<div class="chart"><svg viewBox="0 0 ${W} ${H}" aria-label="${axis(yk)} nach ${axis(xk)}" role="group">${plot}</svg><div class="plotAside"><b>Jede Blase ist eine Portion.</b><p>Die Fläche zeigt ${specs[zk][0]} (${specs[zk][1]}).${dots.some(a=>a.r===0)?' Leerer Punkt = null.':''} ${legend}.</p><label>Portion auswählen<select aria-label="Punkt auswählen">${options(data)}</select></label><div class="dotValue" aria-live="polite"></div><small>${data.length} von ${source.length} mit Achsenwerten · Blasen können sich überdecken. * Ersatzwert</small></div></div>`);
 const select=el.querySelector('select');
 function focusPoint(fid){
   const f=data.find(f=>f.id===+fid);if(!f)return;
   change(f.id);select.value=f.id;
   by('[data-dot]',el).forEach(n=>{const on=+n.dataset.dot===f.id;n.querySelector('.ring').setAttribute('opacity',on?'1':'0');n.setAttribute('aria-pressed',on)});
   el.querySelector('.dotValue').innerHTML=chip(f,short(f)+' · '+qty(f))+[yk,xk,zk].map(k=>`<div class="row"><span>${specs[k][0]}</span><b>${value(f,k)}</b></div>`).join('')+(front?`<small>${front.has(f.id)?'Guter Kompromiss':'Weitere Option'} · alle aktiven Ziele</small>`:'');
 }
 select.onchange=()=>focusPoint(select.value);
 by('[data-dot]',el).forEach(n=>{n.onclick=n.onfocus=n.onmouseenter=()=>focusPoint(n.dataset.dot);n.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();focusPoint(n.dataset.dot)}}});
 focusPoint(selected);
}
function drawHome(){
 const x=$('scatterAxis').value;
 const horizontal={b:'mehr Ballaststoffe',e:'weniger Kalorien',s:'weniger Salz',cost:'einen niedrigeren Preis',c:'weniger Treibhausgase'};
 markup('plotHint','Je höher ein Punkt liegt, desto mehr Eiweiß liefert die Portion. '+(x==='b'?'Weiter rechts':'Weiter links')+' bedeutet '+horizontal[x]+'. Für die grünen Punkte zählen alle aktiven Ziele.');
 bubbles('bubble',board.valid.map(x=>x.f),x,'p',x==='e'?'b':'e',selectedP,v=>selectedP=v,new Set(board.front.map(x=>x.f.id)))
}
function drawEco(){bubbles('ecoPlot',envRows,'c',$('ecoAxis').value,'e',selectedE,v=>selectedE=v)}
$('ecoAxis').onchange=drawEco;


const hSets={base:['Überblick',['p','b','ca','s','f','e','fe','b12','iod']],cardio:['Herz & Stoffwechsel',['s','f','b','ala','fat','chol','sugar']],minerals:['Mineralstoffe',['ca','kal','mg','ph','na','fe','zn','iod']],vit:['Vitamine',['vitc','b2','fol','b12','vd']],energy:['Energie & Kohlenhydrate',['e','p','kh','sugar','b','fat']],amino:['Aminosäuren',Object.keys(aminos)]};
markup('hSet',opt(Object.fromEntries(Object.entries(hSets).map(([v,d])=>[v,d[0]]))));
markup('hGroup',opt({start:'Hauptzutaten · 8 Beispiele',health:'Gesundheit · 12 Beispiele',mine:'Meine Portionen',cuts:'Fleisch, Wurst & Fisch',...roleNames,allbls:'Alle 97 BLS-Lebensmittel',all:'Alle 119 Lebensmittel'}));
// Die Mengenfarbe kodiert den Vergleich innerhalb einer Spalte. Prozentwerte nutzen dagegen einen festen Tagesbezug.
const heatTone=k=>['s','f','na'].includes(k)?'less':['p','b','ca'].includes(k)?'more':'neutral';
const heatColors={
 more:['#f3faf6','#d6efdd','#a9dbc0','#75c3a1','#237653','#134d39'],
 less:['#fff8f4','#ffe5d4','#ffc6a5','#f39971','#b54b24','#81351e'],
 neutral:['#fafbfa','#f1f3f2','#e8ecea','#dee4e2','#d4ddda','#c7d4d0']
};
function heatKey(keys){
 const tones={more:'Eiweiß, Ballaststoffe, Calcium',less:'Salz, Natrium, gesättigte Fette',neutral:'Weitere Nährstoffe'};
 return '<div class="keyline">'+Object.keys(tones).filter(t=>keys.some(k=>heatTone(k)===t)).map(t=>`<span><i aria-hidden="true" style="background:linear-gradient(to right,${heatColors[t].join(',')})"></i>${tones[t]}</span>`).join('')+'<span>– keine Angabe</span></div>'+dayKey(keys)
}
function grid(arr,keys,port=true,heat=true){
 let max=keys.map(k=>Math.max(0,...arr.map(f=>calc(f,k,port?f.m:100)??0)));
 return `<table class="matrix"><thead><tr><th>Lebensmittel<small>Menge</small></th>${keys.map(k=>`<th data-nutrient="${k}">${specs[k][0]}<small>${specs[k][1]}</small></th>`).join('')}</tr></thead><tbody>${arr.map(f=>{
 let m=port?f.m:100;
 return `<tr><th scope="row">${chip(f,wrapName(short(f)),m)}<small>${m} ${f.unit}</small>${fishTag(f)}</th>${keys.map((k,i)=>{
 const v=calc(f,k,m),t=max[i]&&v!=null?v/max[i]:0,tone=heatTone(k);
 const step=Math.round(5*t),bg=v==null?'#fafafa':heatColors[tone][step];
 return `<td ${heat?`style="background:${bg};color:${step>=4&&tone!=='neutral'?'white':'#142723'}"`:''}>${value(f,k,m,false)}${dailyPart(k,v)}</td>`
 }).join('')}</tr>`}).join('')}</tbody></table>`;
}
const healthExampleIds=[38110,38113,37914,45370,41008,37929,38263,38581,38969,38141,38746,38435];
function healthExamples(set){
 // Beim Wechsel der Nährstoffgruppe stehen die passenden Beispiele vor den übrigen Zutaten.
 const pair={vit:[37929,41008],minerals:[38969,38581],amino:[38141,45370]}[set]||[];
 return [...new Set([...pair,...healthExampleIds])].map(find);
}
const heatExampleIds=[37935,6,40199,38141,41981,39213,38867,38440];
function heat(){
 const group=$('hGroup').value,set=$('hSet').value,normal=$('hBase').value==='m';
 $('hPortion').textContent=group==='mine'?'Eigene Portion':'Beispielportion';
 const list=group==='mine'?selectedPortions():group==='cuts'?foods.filter(f=>f.cut!=null):group==='start'?heatExampleIds.map(find):group==='health'?healthExamples(set):group.startsWith('all')?foods.filter(f=>group==='all'||f.code).sort(alpha):portions[group][1].map(id=>({...find(id),m:defaults(group,find(id))}));
 markup('nutrientTable',grid(list,hSets[set][1],normal));
 const first=hSets[set][1][0];
 const pair=list.filter(f=>f[first]!=null).slice(0,2);
 $('heatExample').hidden=!pair.length;
 markup('heatExample','<strong>'+specs[first][0]+' im Beispiel</strong> '+pair.map(f=>{
  const m=normal?f.m:100;
  const amount=value(f,first,m);
  return '<span>'+m+' '+f.unit+' '+short(f)+' · <b>'+amount+'</b></span>';
 }).join(''));
 markup('heatKey','<div class="briefKey">'+dayKey(hSets[set][1].slice(0,2))+'</div>'+heatKey(hSets[set][1]));
 const column=hSets[set][1].indexOf('s');
 $('nutrientTable').scrollLeft=0;
 if(column>0){
  $('heatKey').insertAdjacentHTML('beforeend','<div class="heatJump"><button type="button" class="link" data-column="0">← Zum Anfang</button><button type="button" class="link" data-column="1">Salz &amp; gesättigte Fette →</button></div>');
  choose('#heatKey [data-column]',e=>{
   const box=$('nutrientTable'),head=box.querySelector('thead tr').cells;
   box.scrollLeft=e.target.dataset.column==='0'?0:head[column+1].offsetLeft-head[1].offsetLeft;
   box.focus({preventScroll:true})
  },'click')
 }

 const sameMass=list.length&&list.every(f=>f.m===list[0].m&&f.unit===list[0].unit);
 markup('hBasis',(!normal?'Je 100 g bzw. 100 ml.':sameMass?'Je '+list[0].m+' '+list[0].unit+'.':'Die Mengen stehen unter dem Namen und können unterschiedlich sein.')+' Ein Strich bedeutet, dass ein Wert fehlt.');
 const note={base:'Achte auch auf die Zubereitung. Trocken gewogene und gekochte Lebensmittel enthalten unterschiedlich viel Wasser.',cardio:'Vergleiche bei Brotbelag zuerst Salz und gesättigte Fettsäuren. Der Gesamtzucker enthält auch natürlich vorkommende Zucker.',minerals:'Iodid ist die im BLS ausgewiesene Größe. Die Werte hängen u. a. von Fütterung und Anreicherung ab. Mineralstoffgehalt und Aufnahme können sich unterscheiden.',vit:'B₂ und B₁₂ können bei Pflanzendrinks zugesetzt sein. Prüfe das konkrete Etikett. Eine fehlende Zahl lässt keinen Rückschluss auf die Versorgung zu.',energy:'Kohlenhydrate sind hier die verfügbaren Kohlenhydrate. Ballaststoffe sind separat ausgewiesen. Eine Blutzuckerkurve lässt sich daraus nicht ableiten.',amino:'Die Tabelle zeigt Gramm. Für die Einordnung je Gramm Protein nutze den <a href="#mix">Aminosäurevergleich</a>.'};
 const hint=group==='mine'?`<b>${roleNames[$('role').value]} · ${list.length} Zutaten</b><br>${normal?'Die Mengen aus der Zutatensuche gelten auch hier.':'Alle Mengen sind auf 100 g bzw. 100 ml umgerechnet.'} Auch Zutaten ohne Wertung bleiben sichtbar. <a href="#start">Portionen ändern</a>`:note[set];
 const keys=hSets[set][1];
 const hints=[keys.includes('ca')&&list.some(f=>[1,7,37935].includes(f.id))&&tofuHint,keys.includes('b12')&&list.some(f=>f.id===6)&&tempehHint].filter(Boolean);
 markup('hNote',hint+(hints.length?'<div class="fine">'+hints.join(' ')+'</div>':''));
}
choose('#hGroup,#hSet,#hBase',heat);
markup('nutritionTips',`<div class="steps">${[
 ['Linsen in die Pfanne','Kombiniere sie mit Bulgur und Brokkoli. Die Zutaten ergänzen sich bei Protein und Ballaststoffen.','<button data-meal="pfanne">Zutaten anpassen</button>'],
 ['Milch im Müsli ersetzen','Prüfe bei Pflanzendrinks Protein, Calcium, Jod, B₂ und B₁₂ auf dem Etikett. Produkte unterscheiden sich deutlich.',use('soja','DGE · Pflanzendrinks')],
 ['Das ganze Brot betrachten','Rechne Brot, Belag und Gemüse zusammen. Probiere einen weniger salzigen Belag mit frischen Kräutern.','<a href="#tausch">Belag austauschen</a>']
].map(([n,t,u])=>`<div><h3>${n}</h3><p>${t}</p>${u}</div>`).join('')}</div>`);
const nutrientAA=[['Histidin',['his'],16],['Isoleucin',['ile'],30],['Leucin',['leu'],61],['Lysin',['lys'],48],['Met + Cys',['met','cys'],23],['Phe + Tyr',['phe','tyr'],41],['Threonin',['thr'],25],['Tryptophan',['trp'],6.6],['Valin',['vln'],40]];
const hasAminoData=f=>Object.keys(aminos).every(k=>Number.isFinite(f[k]));
const aaRows=foods.filter(f=>f.p>0&&hasAminoData(f));
const clean=(input)=>input.validity.valid&&input.value!==''?+input.value:null;
function savePair(key,remember=true){
 const values=[0,1].flatMap(i=>[+$(key+'Sel'+i).value,clean($(key+'M'+i))]);
 let active;
 for(const button of document.querySelectorAll('#'+key+'Presets button')){
  const match=values.join(',')===button.dataset.pair;
  button.setAttribute('aria-pressed',String(match));
  if(match)active=button;
 }
 $(key+'Choice').textContent=active?.textContent||'Eigene Auswahl';
 if(remember&&values[1]!=null&&values[3]!=null){storedPairs[key]=values;persist()}
}
function makePair(key,rows,labels,presets,cb){
 markup(key+'Presets',Object.entries(presets).map(([name,values])=>`<button data-pair="${values.join(',')}">${name}</button>`).join(''));
 markup(key+(key==='eco'?'Fields':'Inputs'),labels.map((n,i)=>`<div class="portionBlock"><label>${n}<select id="${key}Sel${i}">${options(rows)}</select></label><label><span id="${key}U${i}">Gramm</span><input id="${key}M${i}" type="number" step="1" inputmode="numeric" min="${key==='aa'?0:1}" max="1000" required></label></div>`).join(''));
 choose('#'+key+'Presets button',e=>{
  loadPair(key,...presets[e.currentTarget.textContent]);
  $(key+'Choices').open=false;
  $(key+'Choices').querySelector('summary').focus();
 },'click');
 for(let i=0;i<2;i++){
  const sel=$(key+'Sel'+i),m=$(key+'M'+i);
  sel.onchange=()=>{let f=find(sel.value);m.value=f.m;$(key+'U'+i).textContent=f.unit;cb();savePair(key)};
  m.oninput=()=>{cb();savePair(key)};
 }
 const saved=remembered?.pairs[key];
 const ok=Array.isArray(saved)&&saved.length===4&&[0,2].every(i=>rows.some(f=>f.id===saved[i])&&Number.isInteger(saved[i+1])&&inRange(saved[i+1],key==='aa'?0:1,1000));
 loadPair(key,...(ok?saved:Object.values(presets)[0]));
}
function loadPair(key,a,x,b,y,remember=true){
 [a,b].forEach((id,i)=>{$(key+'Sel'+i).value=id;$(key+'M'+i).value=[x,y][i];$(key+'U'+i).textContent=find(id).unit});
 ({aa:mix,swap:swap,eco:eco})[key]();savePair(key,remember);
}
const pair=key=>[0,1].map(i=>({...find($(key+'Sel'+i).value),m:clean($(key+'M'+i))}));
const bad='Bitte gültige ganze Mengen bis 1.000 eingeben.';
const totalOf=(fs,k)=>fs.some(f=>f.m>0&&calc(f,k)==null)?null:fs.reduce((t,f)=>t+(f.m===0?0:calc(f,k)),0);
function amino(fs){
 const protein=totalOf(fs,'p');
 if(!protein||fs.some(f=>f.m>0&&!hasAminoData(f)))return null;
 const ratios=nutrientAA.map(([n,keys,ref])=>1000*keys.reduce((s,k)=>s+totalOf(fs,k),0)/protein/ref*100),score=Math.min(...ratios);
 return {ratios,score,lim:nutrientAA[ratios.indexOf(score)][0],protein}
}
// Unterhalb der Referenz darf ein gerundeter Prozentwert keine Deckung vortäuschen.
const aaPercent=(v,d=0)=>v<100&&F(v,d)===F(100,d)?'&lt;100':F(v,d);
function aaChart(ratios,score,max=Math.max(150,...ratios)*1.02){
 return `<div class="barsAA">${ratios.map((v,i)=>`<div class="aaLine"><span>${nutrientAA[i][0]}</span><div class="track"><i style="width:${100*v/max}%;background:${v===score?'#a24921':'#267d67'}"></i><em style="left:${10000/max}%"></em></div><b>${aaPercent(v)} %</b></div>`).join('')}</div>`
}
const extraGroups=[
 ['Fett und Kohlenhydrate',['fat','ala','chol','kh','sugar']],
 ['Mineralstoffe',['na','kal','mg','ph','zn','iod']],
 ['Vitamine',['b2','b12','fol','vd']],
 ['Aminosäuren',Object.keys(aminos)]
];
function nutrientLine(fs,k){
 const total=totalOf(fs,k);
 const missing=total==null?fs.filter(f=>f.m>0&&f[k]==null).map(short):[];
 return `<div><dt>${specs[k][0]}</dt><dd>${total==null?'–':num(total,k)+' '+specs[k][1]}</dd>${missing.length?`<dd class="absent">Fehlt für ${missing.join(' · ')}</dd>`:''}</div>`
}
function mealProfile(fs){
 const missing=fs.filter(f=>f.m>0&&!hasAminoData(f));
 if(missing.length)return `<p class="note"><b>Kein vollständiges Aminosäuremuster.</b> Für ${missing.map(short).join(' · ')} fehlen Angaben. Einzelne Aminosäuren mit vollständigen Daten findest du unter „Weitere Nährstoffe“. Das Apfelmüsli ist ein Beispiel mit vollständigem Muster.</p>`;
 const a=amino(fs);
 if(!a)return '<p class="note">Diese Auswahl enthält kein Protein.</p>';
 return `<p class="note"><b>${a.lim} · ${aaPercent(a.score,1)} % des Referenzmusters</b><br>Das ist der niedrigste Wert der neun Gruppen, bezogen auf die ${F(a.protein,1)} g Protein der ganzen Mahlzeit.</p>${aaChart(a.ratios,a.score)}`
}
window.reportMeal=valid=>{
 $('mealDetails').hidden=!valid;
 $('mealSafety').hidden=!meal.some(({id,m})=>[4,5,38570].includes(+id)&&+m>0);
 if(!valid){markup('mealNutrients','');markup('mealAA','');return}
 const fs=meal.map(({id,m})=>({...find(id),m:+m}));
 markup('mealNutrients',extraGroups.map(([name,keys])=>`<div><h3>${name}</h3><dl>${keys.map(k=>nutrientLine(fs,k)).join('')}</dl></div>`).join(''));
 markup('mealAA',mealProfile(fs))
};
window.reportMeal(meal.length>0);
function mix(){
 const fs=pair('aa'),{score,lim,protein,ratios}=amino(fs)||{};
 window.foodResultLink?.('mix',pairLabel(fs));
 const showCalculation=$('aaResult').querySelector?.('details[open]');
 if(fs.some(f=>f.m==null)||!ratios){markup('aaResult',bad+' Mindestens eine Menge muss positiv sein.');return}
 const co=totalOf(fs,'c');
 const single=fs.map(f=>amino([f]));
 markup('aaResult',`<div class="note"><b>${lim} · ${aaPercent(score)} % des FAO-Musters für ältere Kinder bis Erwachsene</b> je Gramm Protein. ${score<100?'Diese Gruppe liegt am weitesten unter der Referenz.':'Alle neun Gruppen erreichen rechnerisch die Referenz.'} Der Score beschreibt die Zusammensetzung. Die Verdaulichkeit bleibt offen.</div>
 <p class="fine">Die Linie zeigt das FAO-Vergleichsmuster je Gramm Eiweiß. 100 % beziehen sich hier auf das Muster. Den Tagesbedarf kannst du im <a href="#bedarf">Eiweißrechner</a> einordnen.</p>
 <div class="readStats">${[['Protein',F(protein)+' g'],['Leucin',F(totalOf(fs,'leu'),2)+' g'],['Klima · ifeu',co==null?'–':F(co,0)+' g CO₂e'+(fs.some(f=>f.m&&f.proxy)?'*':'')]].map(([n,v])=>`<div>${n}<strong>${v}</strong></div>`).join('')}</div>
 <p class="muted">Niedrigster Wert der Einzelzutaten · ${fs.map((f,i)=>`${f.m?chip(f):short(f)} ${single[i]?aaPercent(single[i].score)+' % ('+single[i].lim+')':'–'}`).join(' · ')}</p>
 ${aaChart(ratios,score)}
 <p class="fine">Strich im Balken = 100 % des FAO-Musters je Gramm Protein. Dieser Wert beschreibt weder den Anteil am Tagesbedarf noch die Aufnahme im Darm. Klima für beide Mengen zusammen · ifeu, Deutschland, bis zur Kasse. * Ersatzwert. Bei 0 g entfällt die Zutat.</p>
 ${fs.some(f=>f.id===38570&&f.m)?'<p>Bei G6PD-Mangel Ackerbohnen meiden. '+use('fav','Hinweise des King’s College Hospital')+'</p>':''}
 <details class="fold" ${showCalculation?'open':''}><summary>Mengen und Rechenweg für diese Mischung</summary>
 <p>So wird aus Milligramm ein Prozentwert am Beispiel der knappsten Gruppe <b>${lim}</b>.</p>
 <p>${nutrientAA.filter(([name])=>name===lim).map(([,keys,ref])=>{
  const mg=1000*keys.reduce((sum,key)=>sum+totalOf(fs,key),0);
  return `${F(mg,2)} mg ÷ ${F(protein,3)} g Eiweiß ≈ ${F(mg/protein,2)} mg/g. Bezogen auf ${F(ref,Number.isInteger(ref)?0:1)} mg/g im FAO-Muster ergibt das ${aaPercent(score,1)} %.`;
 }).join('')}</p><p class="fine">Foodie rechnet mit den ungerundeten Werten. Ändert sich nur die Gesamtmenge bei gleichem Mischverhältnis, bleibt das Muster gleich.</p></details>`);
}
markup('aaEvidence',`<details open class="fold"><summary>Referenzmuster, Quellen und Grenzen</summary><p>Für ${aaRows.length} Lebensmittel liegen Zahlen zu allen elf benötigten Aminosäuren sowie Protein vor. Tempeh stammt aus der USDA-Datenbank (Cystin im Feld Cystein), das Molkenpulver von ${link(src(find(18)),"Naduria")} und die übrigen Profile aus dem BLS 4.0. Einige sind berechnet oder übernommen. Auch bei Trockenware rechnen wir mit dem ausgewiesenen Zustand. Erhitzen und Verarbeitung können Verdaulichkeit und verfügbares Lysin verändern.</p>
<p>${use('fao','FAO 2013, Tabelle 5')} · Muster für ältere Kinder, Jugendliche und Erwachsene in mg je g Protein. Methionin und Cystein sowie Phenylalanin und Tyrosin werden jeweils addiert.</p>
<p>${nutrientAA.map(([n,keys,v])=>n+' '+F(v,Number.isInteger(v)?0:1)).join(' · ')}</p>
<p>Für jede Gruppe teilen wir die Summe der Milligramm durch die gesamte Proteinmenge in Gramm und den FAO-Wert. Das kleinste Verhältnis mal 100 ergibt den Score. Die Scores der Einzelzutaten zu mitteln wäre falsch.</p></details>`);
const miniBars=(items,max,unit='')=>`<div class="barsAA">${items.map(([n,v],i)=>`<div class="aaLine"><span>${n}</span><div class="track"><i style="width:${v*100/max}%;background:${['#397665','#c67b3a','#38638b'][i%3]}"></i></div><b>${F(v,Number.isInteger(v)?0:1)}${unit}</b></div>`).join('')}</div>`;
markup('diaas',`<h2>Was der DIAAS ergänzt</h2><p>Der DIAAS berücksichtigt für jede unentbehrliche Aminosäure, wie viel bis zum Ende des Dünndarms verdaut wird. Die dafür nötigen Koeffizienten fehlen im BLS. Ein Beispiel aus einer Studie zeigt, warum das Verhältnis der Zutaten zählt.</p>
<h3>Gekochte Hirse und Mungbohnen · DIAAS</h3>${miniBars([['Hirse',22],['Mischung',66],['Mungbohnen',93]],100)}
<p>Mit 32 % Mungbohnen und 68 % Hirse steigt der Wert gegenüber Hirse allein. Er bleibt unter dem Wert der Bohnen. Das Ergebnis gilt für diese Versuchsmischung. Die Forschenden trockneten und vermahlten die gekochten Zutaten. Sie bestimmten die Verdaulichkeit an wachsenden Schweinen. Hier sind die Ergebnisse für das Referenzmuster von älteren Kindern, Jugendlichen und Erwachsenen dargestellt. ${use('study','Originalarbeit · Tabellen und Methoden')}</p>
<details open class="fold"><summary>Warum kein CO₂-Ranking pro „verwertbarem Gramm“?</summary><p>Ein DIAAS von 66 bedeutet nicht, dass pauschal 34 % des Proteins verloren gehen. Eine einzelne Aminosäure kann die Bewertung begrenzen. Auch Werte über 100 sind möglich. Eine zweite Zutat kann eine knappe Aminosäure ergänzen. Deshalb bleiben Klima, Menge und Muster getrennt.</p><p>${use('diaas','Moughan & Lim 2024')} erklären die Berechnung mit verdaulichen Aminosäuren. Der ${use('calc','externe DIAAS-Rechner')} bietet weitere Mischungen und kennzeichnet DIAAS- und PDCAAS-Daten. Er verwendet teils französische Umweltwerte. Wir übernehmen daraus keine Produktwerte.</p></details>`);
const diff=(a,b,k)=>{let x=calc(a,k),y=calc(b,k);return x==null||y==null?null:y-x};
const sign=(d,k)=>d==null?'–':k==='cost'&&Math.abs(d)>1e-10&&Math.abs(d)<.01?tradeChange(d,'€',2):(d>1e-10?'+':d<-1e-10?'−':'')+num(Math.abs(d)<1e-10?0:Math.abs(d),k);
// Differenzen mit kleinen Beträgen bleiben lesbar, auch unterhalb der Rundungsgrenze.
function tradeChange(d,unit,digits=1){
 if(d==null)return 'offen';
 const n=Math.abs(d);
 if(n<1e-10)return 'unverändert';
 if(unit==='€'&&n<.01)return 'unter 1 Cent '+(d<0?'günstiger':'teurer');
 const text=n<.5*10**-digits?'unter '+F(10**-digits,digits):F(n,digits);
 return text+' '+unit+' '+(d<0?'weniger':'mehr');
}
function pairLabel(rows,joiner=' + '){
 return rows.every(f=>f.m!=null)?rows.map(f=>F(f.m,Number.isInteger(f.m)?0:2)+' '+f.unit+' '+f.n).join(joiner):'Mengen prüfen';
}
function swap(){
 const [a,b]=pair('swap'),freq=clean($('freq'));
 window.foodResultLink?.('tausch',pairLabel([a,b],' → '));
 markup('swapMore','');
 $('swapAnnual').hidden=!a.m||!b.m;
 if(!a.m||!b.m){
  markup('swapBrief',bad);
  markup('swapResult','');markup('swapTable','');return;
 }
 for(const x of [a,b])x.cost=rateOf(x.id)*x.m/1000;
 const fr=isSpreadPair(a.id,b.id);
 // pair() liefert lokale Kopien, die deutschen Stammdaten bleiben unverändert.
 if(fr)for(const x of [a,b]){
  const model=footprintFR[x.id];
  x.c=model.c;
  x.water=model.water*1000; // m³ depriv. je kg in Liter-Äquivalente je kg
 }
 const c=diff(a,b,'c'),cost=diff(a,b,'cost');
 const source=fr?'AGRIBALYSE 3.2, Frankreich':'ifeu, Deutschland · bis zur Supermarktkasse'+(a.proxy||b.proxy?' · mit Ersatzwerten':'');
 const note=c==null?'Für diesen Vergleich fehlen gemeinsame Klimawerte.':'Klima · '+source;
 markup('swapBrief',`<strong>Pro Tausch</strong><span>${qty(b)} ${short(b)} statt ${qty(a)} ${short(a)}</span>
 <dl class="changes"><dt>Eiweiß</dt><dd>${tradeChange(diff(a,b,'p'),'g')}</dd>
 <dt>Zutatenpreis</dt><dd>${tradeChange(cost,'€',2)}</dd>
 <dt>Klima</dt><dd>${tradeChange(c,'g CO₂e')}</dd></dl>
 <small>${note} · <a href="#einstieg/kapitel/quellen/${fr?'wasserbeleg':'rezeptdaten'}">Datenbasis</a></small>`);
 const year=freq*52;
 markup('swapResult',freq?`<div class="readAnswer"><strong>Pro Jahr · ${year} Wechsel in 52 Wochen</strong>
 <dl class="changes"><dt>Zutatenpreis</dt><dd>${tradeChange(cost*year,'€',2)}</dd>
 <dt>Klima</dt><dd>${c==null?'offen':tradeChange(c*year/1000,'kg CO₂e')}</dd></dl>
 <small>${note}</small></div>`:'Bitte wähle eine ganze Zahl von 1 bis 21.');
 const table=ks=>`<div class="flow"><table class="swapT"><thead><tr><th>Pro Tausch</th><th>Bisher</th><th>Neu</th><th>Differenz</th></tr></thead><tbody>${ks.map(k=>`<tr><th scope="row">${specs[k][0]}<small>${specs[k][1]}</small></th><td>${value(fr&&(k==='c'||k==='water')?{...a,proxy:''}:a,k,a.m,false)}${dailyPart(k,calc(a,k))}</td><td>${value(fr&&(k==='c'||k==='water')?{...b,proxy:''}:b,k,b.m,false)}${dailyPart(k,calc(b,k))}</td><td><b>${sign(diff(a,b,k),k)}</b></td></tr>`).join('')}</tbody></table></div>`;
 markup('swapTable',`<h2>Werte pro Tausch</h2>
 <p class="fine">${chip(a,short(a)+' · '+qty(a),a.m,fr)} → ${chip(b,short(b)+' · '+qty(b),b.m,fr)} · Neu minus bisher${[a,b].some(f=>[4,5,38570].includes(f.id))?' · Bei G6PD-Mangel Ackerbohnen meiden.':''}</p>
 ${dayKey()}${table(['p','e','c','cost','s','f','b','ca'])}<p class="fine"><a href="#preise">Schätzpreise und eigene Eingaben</a></p>`);
 const basis=fr?'Klima und Wasserknappheit aus AGRIBALYSE, Frankreich. Für Fläche, Phosphatgestein und Primärenergie zeigt Foodie die verfügbaren deutschen ifeu-Werte separat.':'Umweltwerte aus ifeu, Deutschland, bis zur Kasse.';
 markup('swapMore',`<p class="fine">${basis} Wasser ist nach Knappheit gewichtet. Die Primärenergie umfasst nicht erneuerbare Quellen.</p>`+table(['fe','b12','b2','iod','kal','ph','kh','leu','ala','fat','mg','zn','water','land','rock','prim']));
}
$('freq').oninput=swap;$('turnSwap').onclick=()=>{const [a,b]=pair('swap');if(a.m&&b.m)loadPair('swap',b.id,b.m,a.id,a.m)};


function eco(){
 const [a,b]=pair('eco');
 if(!a.m||!b.m){markup('ecoPair',bad);return}
 const left=ecoKeys.filter(k=>calc(a,k)<calc(b,k)-1e-10),right=ecoKeys.filter(k=>calc(a,k)>calc(b,k)+1e-10);
 const describe=ks=>ks.map(k=>specs[k][0]).join(', ');
 const note=left.length&&right.length?`Niedriger bei ${short(a)} · ${describe(left)}. Niedriger bei ${short(b)} · ${describe(right)}.`:left.length||right.length?`Niedriger bei ${short(left.length?a:b)} · ${describe(left.length?left:right)}.`:'Die Werte stimmen überein.';
 markup('ecoPair',`<div class="readAnswer"><strong>Für die gewählten Mengen</strong><span>${note}</span><small>ifeu · Deutschland · bis zur Supermarktkasse · ${link(pdf(7),'Was ist erfasst?')}</small></div><div class="ecoLegend"><div><i></i>A · ${chip(a)} · ${qty(a)}</div><div><i></i>B · ${chip(b)} · ${qty(b)}</div></div>${ecoKeys.map(k=>{
 const max=Math.max(calc(a,k),calc(b,k));
 return `<div class="ecoLine"><b>${specs[k][0]}</b><div>${[a,b].map((f,i)=>`<div class="econ"><div class="track"><i style="width:${max?100*calc(f,k)/max:0}%;background:${i?'#b75126':'#1c7660'}"></i></div><span><span class="impactSide">${i?'B':'A'} · </span>${value(f,k)}</span></div>`).join('')}</div></div>`;
 }).join('')}<p class="fine">Je Zeile entspricht der längste Balken dem höheren Wert. Die Umweltwerte sind grobe Schätzungen. * Näherung aus ähnlicher Kategorie. ${envRows.length} von 119 Einträgen lassen sich in allen fünf Dimensionen vergleichen. ${link(pdf(19),'ifeu 2020, Tab. 7')} · Bezugsjahr 2019, bis zur Kasse in Deutschland.</p>`);
}
markup('ecoInfo',`<div class="steps">${[
 ['Klima','Gramm CO₂-Äquivalente bündeln die Wirkung verschiedener Treibhausgase. Veränderte Landnutzung, Energie und Landwirtschaft fließen in die Bilanz ein.'],
 ['Wasserknappheit','ifeu gewichtet den Verbrauch nach der Wasserknappheit des jeweiligen Landes. Liter-Äquivalente zeigen die Belastung. Wie viel Wasser an einem bestimmten Ort entnommen wurde, bleibt offen.'],
 ['Fläche','Naturflächenbelegung als Quadratmeter-Jahre gegenüber einer versiegelten Referenzfläche. Das ist kein direktes Maß für Artenverlust.'],
 ['Primärenergie','ifeu zählt die nicht erneuerbare Primärenergie bis zur Supermarktkasse. Das Kochen zu Hause bleibt außen vor.'],
 ['Phosphat','Gramm Phosphatgestein-Äquivalente zeigen den Ressourcenbedarf. Phosphor in Lebensmitteln und die Überdüngung von Gewässern sind andere Größen.']
].map(([n,t])=>`<div><h3>${n}</h3>${t}</div>`).join('')}</div>`);
markup('envTable',grid(envRows,ecoKeys,true,false));
const phases=['Pflanzenbau inkl. Futter','Tierhaltung und Fischfang','Verarbeitung','Handel','Konsum'];
const chainData={
 climate:['Treibhausgase','kg CO₂e',[936,848,147,132,804],'Pflanzenbau einschließlich Futteranbau, Tierhaltung und Fischfang verursachen im Modell zusammen rund 62 % der Treibhausgase. Der Rest verteilt sich auf Verarbeitung, Handel und Konsum. Ein möglicher Schritt ist, öfter Hülsenfrüchte statt Fleisch zu wählen.'],
 water:['Wasserknappheit','m³ Welt-Äq.',[1216,18,2.7,2.5,10],'Im Modell dominiert der Anbau. Prüfe bei bewässerten Kulturen Herkunft und Wasserknappheit in der Anbauregion.'],
 energy:['Energieaufwand','MJ Äq.',[8782,3336,2234,2522,15114],'Fast die Hälfte entsteht beim Konsum. Mengen passend kochen und Geräte effizient nutzen sind mögliche Ansatzpunkte.'],
 marine:['Überdüngung der Meere','kg N-Äq.',[7.1,3.5,.11,.10,.66],'Im Modell entfallen die meisten Stickstoffeinträge auf Pflanzenbau, Tierhaltung und Fischfang. Die Transportentfernung allein sagt darüber wenig.'],
 fresh:['Überdüngung im Süßwasser','kg P-Äq.',[.32,.12,.07,.15,.84],'Anders als beim Klima fällt in diesem Modell mehr als die Hälfte in die Konsumphase.'],
 bio:['Biodiversität','BVI × m²',[1950,182,null,null,null],'Der Indikator beschreibt modellierte Auswirkungen auf die biologische Vielfalt. Dafür wurden nur die ersten beiden Phasen bewertet, also Pflanzenbau sowie Tierhaltung und Fischfang.'],
 land:['Landnutzung','m²',[1373,421,null,null,null],'Anbau einschließlich Futter belegt den größten Teil der erfassten Fläche. Diese Flächen sind anders definiert als im Portionsvergleich.']
};
const phaseColors=['#17624f','#bd542a','#6e6295','#85661f','#33749b','#52714d'];
function stageDiagram(labels,vals,unit,sharesOnly=false){
 let total=vals.reduce((s,v)=>s+(v??0),0),digits=unit==='kg N-Äq.'||unit==='kg P-Äq.'?2:unit==='m³ Welt-Äq.'?1:0;
 const share=v=>100*v/total;
 return `<div class="stack" aria-hidden="true">${vals.map((v,i)=>v?`<i style="width:${share(v)}%;background:${phaseColors[i]}">${share(v)>=16?F(share(v),0)+' %':''}</i>`:'').join('')}</div>`+
 labels.map((n,i)=>`<div class="phase"><i style="background:${phaseColors[i]}"></i><span>${n}</span><span>${vals[i]==null?'nicht erfasst':sharesOnly?'':F(vals[i],digits)+' '+unit}</span><b>${vals[i]==null?'–':amount(share(vals[i]),1)+' %'}</b></div>`).join('');
}
markup('chainModel',`
<div class="fields"><label>Umweltwirkung<select id="chainPick">${opt(Object.fromEntries(Object.entries(chainData).map(([k,a])=>[k,a[0]])))}</select></label></div>
<div id="stages" aria-live="polite"></div><p class="fine">${link(L.uba+'#page=112','UBA Texte 164/2026, S. 112, Tab. 22')} · Status quo ohne Verpackung, Warenkorb überwiegend auf Basis von Mehrjahresmitteln 2019–2022. Anteile aus den gerundeten Phasenwerten. Sie gelten für die gesamte Ernährung. Die ifeu-Werte für einzelne Portionen haben eine andere Bilanzgrenze und enthalten Verpackungen. Die beiden Modelle dürfen nicht addiert werden.</p>
<details open class="fold"><summary>Was steckt in den fünf Phasen?</summary><div class="steps">${[
 ['Anbau','Ertrag, Düngung, Bewässerung, Flächennutzung und Futter zählen. Bei Milch beginnt die Kette auch auf dem Futteracker.'],['Tierhaltung','Fütterung, Verdauung und Wirtschaftsdünger beeinflussen die Emissionen. Der Flächenbedarf des Futters steckt bereits im Anbau.'],['Verarbeitung','Mahlen, Trocknen oder Erhitzen benötigt Energie. Trockenprodukte benötigen oft zusätzliche Energie in der Küche.'],['Handel','Transport, Lagerung und Kühlung gehören zur Lieferkette. Der Handelsanteil ist keine isolierte Zahl für alle Transporte.'],['Konsum','Von 804 kg CO₂e entfallen im Modell etwa 25 % auf Einkaufsfahrten und knapp 75 % auf Kochen, Kühlen und Spülen. Fahrten bündeln und den Topf abdecken sind praktische Ansatzpunkte. '+link(L.uba+'#page=115','S. 115–116')],['Reste','2024 fielen in deutschen Haushalten rund 56,7 kg Lebensmittelabfälle pro Kopf an, einschließlich nicht essbarer Teile. Plane vor dem Einkauf eine Restemahlzeit ein. '+use('waste','UBA')+' · '+link('https://ec.europa.eu/eurostat/web/products-eurostat-news/w/ddn-20260929-1','Eurostat · Definition')]
].map(([n,t])=>`<div><h3>${n}</h3>${t}</div>`).join('')}</div></details>
<details open class="fold"><summary>Wie viel macht der Transport bei Tomaten und Linsen aus?</summary><p>Für dasselbe Lebensmittel kann der Transport beim Klima stärker ins Gewicht fallen als im Umweltgesamtwert. Wechsle zwischen beiden Ansichten. Die Beispiele stammen aus dem französischen Modell AGRIBALYSE 3.2.</p>
<div class="fields"><label>Beispiel<select id="frCase"><option value="0">Tomate, roh</option><option value="1">Grüne Linsen, gekocht</option></select></label><label>Umweltwirkung<select id="frImpact"><option value="ef">Umweltgesamtwert (16 Wirkungen)</option><option value="climate">Klima (Treibhausgase)</option></select></label></div><div id="frChart" aria-live="polite"></div></details>
<p class="fine"><a href="#gesellschaft">Zu den Menschen entlang der Lieferkette →</a></p>`);
function chain(){
 let [n,u,vals,t]=chainData[$('chainPick').value],total=vals.reduce((a,b)=>a+(b??0),0);
 markup('stages',`<div class="note"><b>${F(total,u==='kg N-Äq.'||u==='kg P-Äq.'?2:u==='m³ Welt-Äq.'?1:0)} ${u}</b> pro Person und Jahr in Deutschland · ${t}</div>${stageDiagram(phases,vals,u)}`)
}
function french(){
 const l=+$('frCase').value,climate=$('frImpact').value==='climate';
 // ADEME, AGRIBALYSE 3.2, Code AGB 20587 und 20047_1. Je kg und Phase in mPt bzw. kg CO₂e.
 const ef=l?[.0419,.000208,.0128,.0101,.0081,.0156]:[.0533,0,0,.0246,.00426,.00329];
 const ghg=l?[.0606,.000686,.125,.11,.0287,.141]:[.325,0,0,.319,.025,.0806];
 const share=row=>F(100*row[3]/row.reduce((x,y)=>x+y),1)+' %';
 const first=climate?ghg:ef,second=climate?ef:ghg;
 const title=climate?'der Treibhausgase':'des Umweltgesamtwerts';
 const other=climate?'Umweltgesamtwert':'Klimawert';
 const summary=`<p>Auf den Transport entfallen <b>${share(first)} ${title}</b>. Beim ${other} sind es ${share(second)}.</p>`;
 markup('frChart',summary+stageDiagram(['Anbau','Verarbeitung','Verpackung','Transport','Vertrieb','Konsum'],first,'',true)+`<p class="fine">${use(l?'agL':'agT','ADEME · AGRIBALYSE 3.2')} · Anteile aus den sechs veröffentlichten Phasenwerten. Rundungen können die Summe leicht verändern. Null gilt hier nur im Modell. ${link('https://data.ademe.fr/data-fair/api/v1/datasets/agribalyse-31-detail-par-etape/raw','Phasenwerte (CSV)')}</p>`)
}
$('chainPick').onchange=chain;$('frCase').onchange=$('frImpact').onchange=french;
markup('tomato',`<p>Bei 150 g Tomaten liegt der Klimawert für das beheizte deutsche Wintergewächshaus deutlich über dem für Freilandware aus Südeuropa.</p>${miniBars([['DE · Saison',45],['Südeuropa¹',60],['DE · Winter²',435]],435,' g')}<p class="fine">g CO₂e je 150 g · ¹ Freiland · ² beheiztes Gewächshaus. ${link(pdf(10),'ifeu, Tab. 1')} · drei Szenarien, keine Vorhersage für deine Tomate.</p>`);
const months='Januar Februar März April Mai Juni Juli August September Oktober November Dezember'.split(' ');
// NDR-Angebotsmonate, Start und Ende einschließlich. Winterintervalle laufen über den Jahreswechsel.
const calendar=[
 ['Blumenkohl',4,11],['Bohnen',7,11],['Brokkoli',5,11],['Champignons',1,12],
 ['Chinakohl',1,12],['Feldsalat',12,3],['Frische Erbsen',6,10],['Grünkohl',10,3],
 ['Gurken',4,10],['Kartoffeln',1,12],['Knollenfenchel',6,11],['Knollensellerie',1,12],
 ['Kohlrabi',5,11],['Kürbis',9,3],['Lauchzwiebeln',4,11],['Mangold',6,10],
 ['Möhren',1,12],['Pastinaken',9,4],['Radieschen',4,11],['Rettich',1,12],
 ['Rhabarber',4,7],['Rosenkohl',9,2],['Rote Bete',1,12],['Rotkohl',1,12],
 ['Spargel',4,6],['Spinat',4,11],['Spitzkohl',5,2],['Staudensellerie',5,11],
 ['Tomaten',5,10],['Weißkohl',1,12],['Wirsingkohl',1,12],['Zucchini',6,10],
 ['Zuckermais',8,10],['Zwiebeln',1,12]
];
const inSeason=([,a,b],month)=>a<=b?month>=a&&month<=b:month>=a||month<=b;
markup('month',opt(months,new Date().getMonth()));
function season(){
 const m=+$('month').value,match=(d,idx)=>inSeason(d,idx+1);
 const available=calendar.filter(d=>match(d,m)).map(a=>a[0]);
 markup('seasonView',`<div class="note"><b>${months[m]} · ${available.length} Sorten aus Deutschland</b><br>${available.join(', ')}</div>
 <p class="fine">Das Angebot umfasst auch Lagerware und geschützten Anbau. ${available.includes('Tomaten')?'Bei Tomaten macht es viel aus, ob das Gewächshaus beheizt wird. Frag nach der Anbauweise.':''}</p>
 <div class="flow"><table class="seas" aria-label="Alle ${calendar.length} Sorten im Jahresvergleich"><thead><tr><th scope="col">Gemüse</th>${months.map((n,i)=>`<th scope="col" aria-label="${n}" class="${m===i?'now':''}"><span>${n.slice(0,3)}</span></th>`).join('')}</tr></thead><tbody>${calendar.map(d=>`<tr><th scope="row">${d[0]}</th>${months.map((n,i)=>`<td class="${m===i?'now':''} ${match(d,i)?'yes':''}">${match(d,i)?'●':'–'}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="fine">● Typischer Angebotsmonat in Deutschland. Region und Wetter verschieben die Zeiträume. Monatswerte nach ${use('month','NDR')}. Weitere Sorten und Angebotsstärken im ${link('https://www.bzfe.de/kueche-und-alltag/einkaufen/der-saisonkalender','BZfE-Saisonkalender')}.</p>`);
}
$('month').onchange=season;


markup('society',`<div class="panel padded" data-impact="overview"><h2>Was die Zahlen aussagen</h2>
<div class="steps facts">${[
 ['27,7 %','Saisonarbeit in Deutschland','2023 waren 242.800 von 875.900 Arbeitskräften in der Landwirtschaft Saisonkräfte. Auf sie entfielen 11,9 % der Arbeitsleistung.','saison','Destatis · Betriebe'],
 ['71 %','Herkunft von Haselnüssen','Dieser Anteil der deutschen Haselnussimporte kam 2024 aus der Türkei. Die ILO arbeitet dort gegen Kinderarbeit in der Saisonernte. Der Anteil beschreibt Importe, keine Verstoßquote.','nuss','Destatis · Importe'],
 ['8,5 %','Bezahlbarkeit in der EU','2025 konnten sich so viele Menschen in der EU nicht jeden zweiten Tag eine Mahlzeit mit Fleisch, Fisch oder einer vegetarischen Entsprechung leisten. Ein EU-Wert, keine Deutschlandquote.','eu','Eurostat · EU-SILC']
].map(([v,n,t,k,u])=>`<div><strong>${v}</strong><h3>${n}</h3><p>${t}</p>${use(k,u)}${k==='nuss'?' · '+use('ilo','ILO-Projekt'):''}</div>`).join('')}</div>
<p class="fine">Diese Statistiken haben unterschiedliche Bezugsgruppen. Es gibt keinen gemeinsamen Nenner für einen Vergleich der drei Prozentwerte.</p></div>
<div class="panel padded" data-impact="overview" id="journeyPanel">
<label>Produkt<select id="journey"></select></label><div id="journeyText" aria-live="polite"></div><p class="fine">Die Pfeile zeigen typische Schritte. Die Angaben zu Marken stammen vom Anbieter. Die genaue Route deiner Packung bleibt offen.</p>
<details open class="fold"><summary>Woran erkenne ich belastbare Nachweise?</summary><p>Suche nach Anbaubetrieb oder Kooperative, Vertragsbedingungen, unabhängigen Kontrollen und einem Beschwerdeweg. Frage, was bei einem Verstoß nachweislich behoben wurde. Ein Ländername reicht dafür nicht aus.</p>
<p>Bei ${use('fair','Fairtrade')} gibt es je nach Rohstoff Mindestpreise und Prämien. Ein existenzsichernder Lohn je Arbeitskraft lässt sich daraus allein nicht ableiten. Die Herkunft beim ${use('bio','EU-Bio-Logo')} kann mehrere Länder zusammenfassen. Das ovale ${use('bvl','Identitätskennzeichen')} auf Milchprodukten benennt den zugelassenen Betrieb und belegt keine deutsche Rohmilch.</p></details>
<details open class="fold"><summary>Was verraten Eiercode und Zutatenliste?</summary><p>Beim Ei steht die erste Ziffer des Erzeugercodes für die Haltung. Die Null kennzeichnet ökologische Erzeugung. Schaue direkt auf das Ei. Der Code beschreibt die Haltungsform, die tatsächliche Tiergesundheit lässt sich daraus nicht ablesen. ${use('egg','BZfE · Eier')}</p><p>Bei Käse und Molke ist für eine vegetarische Auswahl auch die Labquelle relevant. Frage bei unklarer Angabe nach mikrobiellem oder tierischem Lab. ${use('lab2','V-Label · Lab')}</p></details></div>
<div class="panel padded" data-impact="budgetInputs">
<div class="two" id="budgetFields"></div><div id="budgetResult" class="note" role="status"></div>
<p class="fine">Bei Trockenware kommen Zeit und Energie fürs Kochen hinzu. Bei Mais und Hülsenfrüchten aus der Dose zählt das Abtropfgewicht, bei Dosentomaten auch der Saft. <a href="#preise">Grundpreise prüfen</a> · <a href="#start">Zutaten finden</a> · <a href="#teller">Eine Mahlzeit kalkulieren</a> · ${use('preis','Grundpreise verstehen')}</p></div>`);
// Je ein essbarer Anteil vor dem Garen. Keine Schalen oder nicht verzehrten Garflüssigkeiten.
function dishImage(slug){
 return 'bilder/'+(slug==='spaghetti'?'bolognese':slug)+'.webp';
}
const menus=[
{
 slug:'burger',name:'Burger',title:'Burger mit Kartoffelspalten',time:'35–40 Min.',
 base:[[38113,70],[38587,160],[38205,45],[38529,25],[38201,20],[38318,10],[38746,8],[38763,.5],[38324,.3]],
 taste:'Knusprige Kartoffeln, ein geröstetes Brötchen und scharfer Senf. Die kräftige Kruste verbindet alle drei Pattys.',
 cook:'Kartoffeln waschen, in Spalten schneiden und mit etwas Öl bei 200 °C Ober-/Unterhitze etwa 30 Minuten goldgelb backen. Zwischendurch wenden.',
 common:'Bei Salat und Tomaten zählen auch die Bedingungen der Saisonarbeit. Frage nach Erntebetrieb und Unterkünften.',
 variants:[
 ['Kichererbse & Gouda',[[45895,100],[37914,15],[38277,25]],'Kichererbsen zerdrücken, mit feinen Flocken und etwas Wasser binden. Patty braten und Gouda darauf schmelzen.','Milchviehhaltung und Futter für den Gouda prüfen. Die Hülsenfrüchte liefern Biss und binden das Patty.','dairy'],
 ['Soja-Hafer-Patty',[[38236,35],[37914,20],[38559,10]],'Granulat in heißem Wasser quellen lassen und ausdrücken. Mit Flocken und Erdnussmus verkneten, flach drücken und kross braten.','Anbaugebiet und Rückverfolgbarkeit der Sojabohnen prüfen. Das Erdnussmus bindet, ist aber für Allergiker relevant.','soy'],
 ['Rindfleisch-Patty',[[41981,125]],'Hack locker formen, würzen und in der heißen Pfanne beidseitig bräunen. Vollständig durchgaren.','Aufzucht und Schlachtung sind getrennte Arbeitsschritte. Neben der Haltung zählen Arbeitsschutz und Beschäftigungsbedingungen im Schlachthof.','labour']
 ]},
{
 slug:'spaghetti',name:'Spaghetti',title:'Spaghetti Bolognese',time:'30–40 Min.',
 base:[[37922,85],[46102,180],[38211,60],[38201,40],[38256,60],[38746,8],[38763,.6],[38178,4]],
 taste:'Eine langsam eingekochte Tomatensauce mit gebräunten Pilzen und einer fein krümeligen Einlage.',
 cook:'Zwiebel, Möhre und Pilze fein würfeln und in Öl bräunen. Dosentomaten zugeben. Die Sauce etwa 15 Minuten einkochen lassen. Inzwischen die Nudeln nach Packungsangabe kochen.',
 common:'Bei Dosentomaten können Anbau und Verarbeitung in verschiedenen Ländern liegen. Nach der Herkunft der Früchte und Schutz für Erntekräfte fragen.',
 variants:[
 ['Linsen & Gouda',[[38575,45],[38277,20]],'Linsen separat nach Packungsangabe gar kochen, in der Sauce ziehen lassen und Käse fein darüberreiben.','Bei Linsen nach dem Anbaugebiet fragen. Für das Topping sind Milchviehhaltung und die Herkunft der Milch relevant.','dairy'],
 ['Sojabolognese',[[38236,45]],'Feines Granulat einweichen, abgießen, gut anrösten und in der Sauce mitköcheln.','Trockengranulat ist lange lagerfähig. Eine Adresse der Abfüllfirma allein klärt die Arbeitsbedingungen im Sojaanbau nicht.','soy'],
 ['Rinderhack',[[41981,110]],'Hack separat krümelig und vollständig durchbraten. In der Sauce mitköcheln lassen.','Für Hack die Herkunftsangaben der Packung prüfen. Zusätzlich nach Beschäftigung und Arbeitsschutz in der Verarbeitung fragen.','labour']
 ]},
{
 slug:'curry',name:'Curry',title:'Tomaten-Spinat-Curry mit Reis',time:'25–35 Min.',
 base:[[37919,70],[46102,140],[38433,80],[38201,40],[38957,6],[22,3],[38559,15],[38746,6],[38763,.6]],
 taste:'Ingwer und Curry im Öl anrösten. Erdnussmus macht die Tomatensauce sämig und verbindet sie mit Reis und Spinat.',
 cook:'Reis garen. Zwiebel, Ingwer und Curry anschwitzen. Tomaten, Erdnussmus und etwas Wasser einrühren. Spinat zum Schluss zusammenfallen lassen.',
 common:'Bei Gewürzen und Reis geben Produzentengruppen und überprüfbare Handelsbedingungen mehr Aufschluss als der Abfüllort.',
 variants:[
 ['Eiercurry',[[38141,110]],'Zwei Eier hart kochen, pellen, halbieren und in der würzigen Sauce erwärmen.','Der Stempel auf dem Ei informiert über Haltungsform und Herkunft. Die tatsächliche Tiergesundheit bleibt offen.','eggs'],
 ['Tofucurry',[[37935,160]],'Tofu trocken tupfen, würfeln, goldbraun anbraten und in der Sauce ziehen lassen.','Bei Tofu kann ein Hersteller die Anbaubetriebe nennen. Herkunft, Vertragsdauer und Entlohnung getrennt prüfen.','soy'],
 ['Hähnchencurry',[[38867,150]],'Brustfilet separat würfeln, anbraten und in der Sauce vollständig durchgaren.','Haltungsform, Futter und Schlachtbetrieb prüfen. Eine Haltungsstufe gibt keinen Aufschluss über die Löhne in der Zerlegung.','welfare']
 ]},
{
 slug:'grill',name:'Grillteller',title:'Grillteller mit Pfefferpilzen',time:'35–45 Min.',
 base:[[38587,250],[38192,150],[38256,100],[38201,30],[38324,.8],[38318,8],[38746,10],[38763,.4]],
 taste:'Dunkle Grillstreifen, viel schwarzer Pfeffer und eine kräftige Pilzsauce. Halloumi ist salziger und elastischer als Steak.',
 cook:'Kartoffeln waschen, klein schneiden und mit etwas Öl bei 200 °C Ober-/Unterhitze in etwa 30 Minuten goldgelb backen. Brokkoli in Röschen dämpfen. Zwiebel und Pilze anbraten, mit etwas Wasser ablöschen und Senf und Pfeffer einrühren.',
 common:'Auch beim Gemüseanbau zählen Arbeitszeit, Erntelohn und Schutzmaßnahmen. Der Preis am Regal zeigt die Verteilung der Erlöse nicht.',
 variants:[
 ['Halloumi',[[38648,90]],'In dicke Scheiben schneiden, auf beiden Seiten grillen und gleich servieren. Beim Nachsalzen die Käsewürze beachten.','Für Milch von Schaf, Ziege oder Kuh sind Haltung und Weidezugang relevant. Für vegetarischen Halloumi auf mikrobielles Lab achten.','dairy'],
 ['Seitansteak',[[40199,125]],'Seitan einschneiden, mit etwas vom Öl einreiben, kurz kräftig grillen und mit den Pilzen servieren.','Beim Weizeneiweiß Anbau und Verarbeitung getrennt betrachten. Die Stärkeproduktion kann weitere Erzeugnisse liefern. Seitan enthält Gluten.','grain'],
 ['Rindersteak',[[39213,180]],'Steak trocken tupfen, von beiden Seiten grillen, durchgaren und vor dem Aufschneiden ruhen lassen.','Haltung, Futterherkunft und Schlachtweg prüfen. Der Preis für ein Rückenstück sagt wenig über die Arbeitsbedingungen im Betrieb.','welfare']
 ]},
{
 slug:'bowl',name:'Reis-Bowl',title:'Reis-Bowl mit Ingwer und Erdnuss',time:'25–30 Min.',
 base:[[37919,65],[38203,90],[38211,60],[38557,60],[38207,40],[38957,5],[38559,15],[38746,5],[38763,.6]],
 taste:'Warmer Reis, knackige Gurke und Möhre, süßer Mais und ein nussiges Dressing. Die Einlage bekommt eine goldbraune Oberfläche.',
 cook:'Reis und Erbsen garen. Gurke und Möhre in Streifen schneiden, Mais abtropfen lassen. Ingwer, Erdnussmus und warmes Wasser zu einer Sauce rühren.',
 common:'Für den Reis nach dem Anbaugebiet fragen. Bewässerung und lokale Wasserknappheit betreffen auch die Menschen vor Ort.',
 variants:[
 ['Omelettstreifen',[[38141,110]],'Zwei Eier aufschlagen, verquirlen, als dünnes Omelett durchstocken lassen und in Streifen schneiden.','Herkunft und Haltungsform am Erzeugercode ablesen. Einblicke in Tiergesundheit und Arbeitszeiten erfordern weitere Informationen.','eggs'],
 ['Knuspertofu',[[37935,140]],'Tofu trocken pressen, in Würfel schneiden und in der Pfanne rundum knusprig braten.','Transparent ausgewiesene Anbaubetriebe erleichtern Rückfragen zu Arbeitsbedingungen. Die Verpackungsadresse allein reicht dafür nicht.','soy'],
 ['Ofenlachs',[[38440,125]],'Lachs mit dem Öl bestreichen, bei 180 °C Ober-/Unterhitze je nach Dicke etwa 15–20 Minuten vollständig durchgaren und in grobe Stücke teilen.','Bei Zuchtlachs sind Aquakulturbetrieb, Besatz und Futter relevant. Zusätzlich nach Arbeitsbedingungen in der Verarbeitung fragen.','fish']
 ]}
];
const stylesOfDiet=['Vegetarisch','Vegan','Omnivor'];
const supply={
 welfare:['Haltungsform und Tierwohl','https://www.verbraucherzentrale.de/wissen/lebensmittel/lebensmittelproduktion/von-haltungsform-bis-tierwohl-alles-zur-tierhaltungskennzeichnung-25484'],
 labour:['BMAS · Arbeitsschutz in der Fleischindustrie','https://www.bmas.de/DE/Service/Gesetze-und-Gesetzesvorhaben/arbeitsschutzkontrollgesetz.html'],
 fish:['Fischerei und Aquakultur','https://www.verbraucherzentrale.de/wissen/umwelt-haushalt/nachhaltigkeit/nachhaltigen-fisch-kaufen-nicht-nur-auf-die-fischart-kommt-es-an-69647'],
 eggs:['Herkunft und Erzeugercode','https://www.verbraucherzentrale.de/wissen/lebensmittel/kennzeichnung-und-inhaltsstoffe/herkunft-von-lebensmitteln-woher-kommen-fleisch-eier-obst-5431'],
 dairy:['Milch und Haltung','https://www.verbraucherzentrale.de/wissen/lebensmittel/lebensmittelproduktion/von-haltungsform-bis-tierwohl-alles-zur-tierhaltungskennzeichnung-25484'],
 soy:['Sojaanbau am Beispiel Taifun',refs.taifun],grain:['Arbeit in der Landwirtschaft',refs.saison],
 meat:['DGE · Fleisch und Wurst','https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/dge-empfehlungen/fleisch-und-wurst/'],
 safe:['BfR · Küchenhygiene','https://www.bfr.bund.de/fragen-und-antworten/thema/lebensmittelinfektionen-im-privathaushalt-quellen-erkennen-risiken-vermeiden'],
 fiberGoal:['DGE · Ballaststoffe','https://www.dge.de/fileadmin/dok/gesunde-ernaehrung/faq/DGE-FAQ-Ballaststoffe-2021.pdf#page=4'],
 saltGoal:['DGE · Salz','https://www.dge.de/gesunde-ernaehrung/faq/speisesalz/']
};
const cite=k=>link(supply[k][1],supply[k][0]);
const safety=()=>`Rohes Fleisch und Fisch von Salat und verzehrfertigen Zutaten trennen. Besonders Hack und Geflügel vollständig durchgaren. Das BfR empfiehlt beim Erhitzen mindestens 70 °C für zwei Minuten an allen Stellen. ${cite('safe')}`;


Object.assign(L,{cutWork:supply.labour[1],cutFish:supply.fish[1],cutMeat:supply.meat[1],cutCare:supply.safe[1]});
const chains=[
 ['Fleisch · Hack, Steak, Geflügel','Aufzucht & Futter','Schlachtung & Zerlegung','cutWork','Das Arbeitsschutzkontrollgesetz betrifft unter anderem die Fleischwirtschaft. Prüfe, wie Schichtzeiten, Unterbringung und Arbeitsschutz im konkreten Betrieb geregelt sind.'],
 ['Lachs · Aquakultur','Zucht & Futter','Verarbeitung & Kühlung','cutFish','Bei Lachs aus Aquakultur nach der Zuchtregion, dem Futter und den Haltungsbedingungen fragen. Das Herkunftsland allein belegt keine Arbeitsstandards.'],
 ['Tofu · Taifun','Deutschland, Österreich, Frankreich','Vertragsanbau von Sojabohnen','taifun','Taifun nennt die Anbauländer der Sojabohnen. Offen bleiben die einzelne Charge, weitere Zutaten und die Entlohnung.'],
 ['Geröstete Kichererbsen · KoRo','USA','Spanien · Verarbeitung','koro','Die Produktseite nennt Herkunft und Verarbeitung. Verkehrsmittel, Zwischenlager und Arbeitsbedingungen sind damit nicht belegt.'],
 ['Geröstete schwarze Sojabohnen · KoRo','China','Niederlande · Verarbeitung','koro2','Die Röstung und die Ernte können in verschiedenen Ländern erfolgen. Es fehlen eine nachvollziehbare Route und betriebliche Sozialdaten.'],
 ['Haselnüsse · Importstatistik','Türkei · 71 % der deutschen Importe 2024','Betrieb und Verarbeitung offen','ilo','Die ILO dokumentiert ein regionales Risiko und Gegenmaßnahmen. Bei einer konkreten Packung helfen Rückverfolgbarkeit und Nachweise über Abhilfe.']
];
markup('journey',opt(chains.map(c=>c[0]),0));
function journey(){
 const [n,a,b,k,t]=chains[$('journey').value];
 markup('journeyText',`<div class="journey">${[a,b,'Deutschland · Markt'].map(x=>`<b>${x}</b>`).join('<span>→</span>')}</div><p>${t} ${k==='ilo'?use('nuss','Destatis 2024')+' · ':''}${use(k,k==='ilo'?'ILO-Projekt':k==='cutWork'?'BMAS':k==='cutFish'?'Verbraucherzentrale':'Angabe des Unternehmens')}</p>`)
}
$('journey').onchange=journey;
markup('budgetFields',[0,1].map(i=>`<div class="portionBlock"><label>Zutat ${i+1}<select id="budget${i}">${options(foods)}</select></label><label><span id="bu${i}">€/kg</span><input id="eur${i}" type="number" step="any" min="0" max="9999" placeholder="Preis" inputmode="decimal"></label></div>`).join(''));
function budget(){
 const res=[0,1].map(i=>{
 const f=find($('budget'+i).value),price=clean($('eur'+i));$('bu'+i).textContent=f.unit==='ml'?'€/l':'€/kg';
 return `<div><b>${short(f)} · ${qty(f)}</b> · ${price==null?'Gültigen Grundpreis von 0 bis 9.999 € eingeben':F(price*f.m/1000,2)+' € pro Portion'+(f.p>0?' · '+F(price/f.p,2)+' € je 10 g Eiweiß':' · Kein Eiweißpreis berechenbar')}</div>`});
 markup('budgetResult',res.join('')+'<p class="fine">Für 10 g Eiweiß teilen wir den Grundpreis je kg oder Liter durch die Gramm Eiweiß je 100 g oder 100 ml. Das Ergebnis ist ein rechnerischer Preis. Die Portionen können unterschiedlich groß sein.</p>');
}
[38575,37935].forEach((id,i)=>{
 const sel=$('budget'+i),el=$('eur'+i);sel.value=id;
 sel.onchange=()=>{el.value=rateOf(sel.value);budget()};
 el.oninput=()=>{
  const v=clean(el),j=1-i;
  if(v!=null)prices[sel.value]=v;else if(!el.value&&!el.validity.badInput)delete prices[sel.value];
  persist();
  $('eur'+j).value=rateOf($('budget'+j).value);budget()
 };
 el.onchange=()=>{updatePriceInput(el,sel.value);budget()};
});
const topics=[
 ['Gewicht & Sättigung','Ergänze eine Proteinquelle mit reichlich Gemüse und prüfe die Energie der ganzen Portion. Sättigung ist individuell.','abnehmen/volumen','Tagesmenüs vergleichen','density','DGE · Energiedichte'],
 ['Typ-2-Diabetes','Wasser statt Limo zum Essen? Schau auch auf die Kohlenhydratmenge der Portion. Bei Insulin oder Medikamenten mit Unterzuckerungsrisiko größere Änderungen vorher absprechen.','abnehmen/portion','Portionsgröße vergleichen','dm','diabinfo'],
 ['Herz & Gefäße','Vergleiche Salz und gesättigte Fettsäuren pro Belag. Wähle zum Kochen öfter Rapsöl und ergänze Vollkorn.','visualisierungen/belag','Beläge vergleichen','heart','DGE · Öle'],
 ['Fleisch & Wurst','Für gesunde Erwachsene von 18 bis 65 Jahren empfiehlt die DGE bei Mischkost höchstens 300 g Fleisch und Wurst pro Woche. Vergleiche bei Aufschnitt auch Salz und gesättigte Fettsäuren.','fleisch','Portionen ansehen','cutMeat','DGE · Fleisch und Wurst'],
 ['Küchenhygiene','Rohes Fleisch von Salat trennen. Hackfleisch und Geflügel an allen Stellen mindestens zwei Minuten auf 70 °C erhitzen.','gerichte','Hauptgerichte ansehen','cutCare','BfR · Lebensmittelinfektionen'],
 ['Muskeln im Alter','Plane auch morgens und mittags eine Eiweißquelle ein. Kombiniere bei pflanzlicher Kost z. B. Getreide und Hülsenfrüchte. Krafttraining gehört dazu.','mix','Proteinqualität prüfen','older','DGE · Alter'],
 ['Knochen & Osteoporose','Prüfe bei Milchersatz den Calciumzusatz. Beachte auch ausreichend Protein, Vitamin D und regelmäßige Bewegung.','minerals','Calcium vergleichen','bones','IQWiG · Osteoporose'],
 ['Schilddrüse','Salze sparsam und nimm dafür Jodsalz. Prüfe bei Pflanzendrinks den Jodzusatz. Für Selen enthält die Tabelle keine Werte.','minerals','Iodid nachsehen','iod','DGE · Jod'],
 ['Vegetarisch & vegan','Variiere die Eiweißquellen. Achte besonders auf B₁₂, Jod, Eisen, Calcium und Omega-3. Wer vegan isst, braucht ein B₁₂-Präparat.','vit','Vitamine ansehen','veganfaq','DGE · Fragen & Antworten'],
 ['Chronische Nierenkrankheit','Stimme Protein, Kalium, Phosphor und Natrium mit dem Behandlungsteam ab. Stadium, Laborwerte und Therapie entscheiden. Nutze die Tabelle als Gesprächshilfe.','minerals','Mineralstoffe ansehen','ckd','KDIGO · Leitlinie'],
 ['Darm & Ballaststoffe','Wechsle zwischen Vollkorn, Hülsenfrüchten, Gemüse und Obst. Erhöhe die Menge schrittweise und trinke ausreichend.','base','Ballaststoffe vergleichen','fiber','DGE · Ballaststoffe'],
 ['Verarbeitungsgrad','NOVA beschreibt die Verarbeitung. Prüfe zusätzlich Zutatenliste, Salz, Zucker, gesättigte Fette, Ballaststoffe und die tatsächliche Portion.','cardio','Zusammensetzung prüfen','upf','DGE · Einordnung']
];
markup('healthView',`<div class="note">Für gesunde Erwachsene von 18 bis 65 Jahren mit Mischkost · mindestens fünf Portionen Obst und Gemüse täglich, regelmäßig Vollkorn, täglich eine kleine Handvoll Nüsse und mindestens einmal pro Woche Hülsenfrüchte. ${use('dge','DGE-Empfehlungen')}</div><div class="healthGrid">${topics.map(([title,t,route,name,key,src],i)=>`<article class="panel"><h2>${title}</h2><p>${t}</p><div><a href="#${hSets[route]?'ernaehrung':route}" ${hSets[route]?`data-heat="${route}"`:''}>${name} →</a> · ${use(key,src)}</div></article>`).join('')}</div><p class="fine">Bei einem bekannten Mangel am Enzym G6PD können Ackerbohnen (Favabohnen) die roten Blutkörperchen schädigen. Meide dann diese Bohnen und daraus hergestellte Snacks. ${use('fav','King’s College Hospital')} · ${use('veganfaq','DGE zu Selen und weiteren Nährstoffen')}</p>`);
choose('[data-heat]',e=>{$('hSet').value=e.currentTarget.dataset.heat;$('hGroup').value='start';$('hBase').value='m';heat()},'click');
$('quellen').insertAdjacentHTML('beforeend',`<div class="panel padded extraRefs"><h2>Daten für die Vergleiche</h2><p>Das ${use('bpi','BPI-Perspektivpapier von Macdonald (2026)')} verknüpft ökologische, ernährungsbezogene und praktische Kriterien für 20 proteinreiche Produkte. Wir übernehmen die Fragestellung. Die Portionsgrößen, Gewichtungen und Kriterien für gute Kompromisse haben wir für Foodie festgelegt. Die britischen Preise und die Punkte des BPI fließen nicht ein.</p>
<p><b>Orientierung pro Tag</b> · ${cite('fiberGoal')} · ${cite('saltGoal')} · <a href="https://www.dge.de/wissenschaft/referenzwerte-tool/filter/684/635">DGE · Gesättigte Fettsäuren</a>. 10 % der Tagesenergie geteilt durch 9 kcal je Gramm ergeben bei 2.000 kcal rund 22,2 g. Für die Prozentwerte zählt der ungerundete Wert.</p>
<p><a href="https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/dge-empfehlungen/fisch/">Fisch und langkettige Omega-3-Fettsäuren</a> · <a href="https://www.dge.de/gesunde-ernaehrung/faq/alkohol/">Alkohol</a></p>
<p><a href="#mix">Aminosäuren</a> · ${use('fao','FAO-Muster')} · ${use('diaas','DIAAS-Review')} · ${use('study','Mischungen')} · ${use('calc','DIAAS-Rechner')}</p>
<p><a href="#umwelt">Lieferkette</a> · ${link(L.uba+'#page=112','UBA, Tab. 22')} · ${use('agT','AGRIBALYSE')} · ${use('bz','BZfE-Kalender')} · ${use('eu','Eurostat')}</p>
<p>${link(L.docs+'METHODIK.md','Alle Annahmen und Formeln')} · ${link(L.docs+'QUELLEN.md','Belege und Grenzen')} · ${link(L.docs+'daten.csv','Vollständige Daten')}</p></div>`);
makePair('swap',foods,['Bisher','Stattdessen'],{'Brotbelag':[38618,30,1,30],'Weniger Salz':[1,50,7,50],'Im Müsli':[38263,250,38969,250],'Beilage':[37919,75,38917,75],'Pfanne':[40199,120,37935,120],'Hack & Tofu':[41981,120,37935,120],'Hähnchen & Tofu':[38867,120,37935,120],'Schinken & Gouda':[38903,30,38277,30]},swap);
makePair('aa',aaRows,['Zutat 1','Zutat 2'],{'Bulgur + Linsen':[38917,55,38575,70],'Brot + Hummus':[38110,100,43318,50],'Seitan + Tofu':[40199,60,37935,100],'Hähnchen + Reis':[38867,150,37919,70],'Tempeh + Reis (trocken)':[6,120,37919,75],'Hack + Pasta':[41981,110,37922,85]},mix);
const defaultEcoPair=[40199,120,37935,120];
makePair('eco',envRows,['A · bisher','B · Alternative'],{'Seitan & Tofu':defaultEcoPair,'Milch & Soja':[38263,250,38969,250],'Reis & Kartoffeln':[37919,75,38587,250],'Gouda & Tofu':[38277,30,37935,30],'Steak & Seitan':[39213,120,40199,120],'Hack & Tofu':[41981,120,37935,120],'Hähnchen & Tofu':[38867,120,37935,120],'Lachs & Ei':[38440,120,38141,120]},eco);
function redraw(id){if(id==='vergleich')compare();if(id==='umwelt')drawEco();if(id==='start')drawHome()}
let dishIndex=0;
// Packungen beziehen sich auf die nutzbare Menge (z. B. das Abtropfgewicht).
function packageLine(id,m){
 const pack=priceBook[id],size=pack.grams;
 const packs=Math.ceil(m/size-1e-10);
 const price=personal(id)?rateOf(id)*size/1000:pack.cents/100;
 return {packs,size,cash:packs*price,rest:Math.max(0,packs*size-m),used:m*price/size};
}
// Ein Häkchen bedeutet ausreichend Vorrat. Es ändert nur den Einkauf, nie den Zutatenwert.
const pantry=new Set(),basketRoots=[];
function connectBasket(root){
 basketRoots.push(root);
 root.addEventListener('change',e=>{
  const id=Number(e.target.dataset.pantry||e.target.dataset.food);
  if(!id)return;
  if(e.target.checked)pantry.add(id);else pantry.delete(id);
  for(const list of basketRoots){
   for(const box of list.querySelectorAll('input[data-pantry="'+id+'"],input[data-food="'+id+'"]'))box.checked=pantry.has(id);
  }
  if(!$('gerichte').hidden)kitchenBill();
 });
}
let carriedDish=null;
const dishVariant=(d,i)=>i===3&&carriedDish?carriedDish:d.variants[i];
function kitchenBill(){
 const count=+$('dishPeople').value||1;
 const d=menus[dishIndex],v=dishVariant(d,+$('dishPick').value||0);
 const items=plan(d,v,dishScale()).fs.filter(f=>!pantry.has(f.id));
 let total=0;
 const lines=items.map(f=>{
  const {cash,rest,packs,size}=packageLine(f.id,f.m*count);
  total+=cash;
  return `<li><a href="#preise/${f.id}">${short(f)}</a> · ${F(cash,2)} €<br>${packs} × ${size} g · Rest ${F(rest,rest%1?1:0)} g${personal(f.id)?' · eigener Preis':''}</li>`;
 });
 markup('dishCash',`<b>Noch einzukaufen · ca. ${F(total,2)} €</b><br>Ganze Beispielpackungen für die offenen Zutaten.`);
 markup('dishPacks','<ul>'+lines.join('')+'</ul><p class="fine">Die Packungsgrößen sind Beispiele, auch bei eigenen Grundpreisen. Gewichte beziehen sich auf den essbaren Anteil. Lose Ware kann günstiger sein. <a href="#einstieg/kapitel/quellen/preisbeleg">Preisquellen</a></p>');
}
function kitchenView(d,plans){
 const count=+$('dishPeople').value||1,idx=+$('dishPick').value||0;
 const {v,fs,parts}=idx===3?plan(d,carriedDish,dishScale()):plans[idx];
 const mass=m=>F(m,Number.isInteger(m)?0:m<2?2:1)+' g';
 const plural=count===1?'1 Portion':count+' Portionen';
 const scaled=dishScale();
 window.cookLinks?.(d.slug,idx,count,scaled);
 $('dishTime').textContent='ca. '+d.time;
 markup('dishPriceLine',`<b>${F(parts.cost,2)} € pro Portion</b>${count>1?' · '+F(parts.cost*count,2)+' € für '+plural:''} · ${F(parts.e,0)} kcal je Portion<br><small>Verbrauchte Zutaten · ${fs.some(f=>personal(f.id))?'mit eigenen Preisen':'Schätzpreise'}${scaled?' · Einkaufsliste auf 600 kcal je Portion umgerechnet, auch Bruchteile von Eiern oder Brötchen':''}</small>`);
 const names={38141:'Ei ohne Schale',45895:'Kichererbsen, abgetropft',38207:'Mais, abgetropft',46102:'Dosentomaten mit Saft',37922:'Vollkornnudeln, trocken',37919:'Reis, trocken',38575:'Linsen, trocken',38236:'Sojagranulat, trocken',22:'Currypulver'};
 markup('dishList',fs.map(f=>{
  const g=f.m*count,name=names[f.id]||f.n;
  return `<div class="dishItem"><label><input type="checkbox" autocomplete="off" aria-label="${name} vorrätig" data-pantry="${f.id}" ${pantry.has(f.id)?'checked':''}></label>${chip(f,name,+g.toFixed(4))}<b>${mass(g)}<small>${F(g*dishRate(f.id)/1000,2)} €</small></b></div>`;
 }).join(''));
 let step=v[2].replace('Zwei Eier',scaled?'Die abgewogene Eimenge für das Omelett':(2*count)+' Eier');
 if(v[0]==='Eiercurry'&&scaled)step='Eier hart kochen, pellen und die berechnete Menge in Stücken in der Sauce erwärmen.';
 const finish={
  burger:'Brötchen rösten, mit Senf bestreichen und mit Salat, Tomate, Zwiebel und Patty belegen. Die Spalten dazu servieren.',
  spaghetti:'Sauce abschmecken und mit Spaghetti und Basilikum anrichten.',
  curry:'Die Sauce mit dem Reis servieren. Knusprige Stücke erst zum Schluss dazugeben.',
  grill:'Kartoffeln und Brokkoli mit den Pfefferpilzen und der gegrillten Beilage anrichten.',
  bowl:'Alles auf dem warmen Reis anrichten und das Dressing darüberträufeln.'
 };
 const order=[d.cook,step,finish[d.slug]];
 markup('dishCook',order.map(x=>'<li>'+x+'</li>').join(''));
 const advice=[];
 if(idx===2||idx===3&&fs.some(f=>[38867,41981].includes(f.id)))advice.push('Rohes Fleisch oder Fisch mit getrennten Utensilien vorbereiten. Beim Garen überall mindestens 70 °C für zwei Minuten erreichen.');
 if(['bowl','curry'].includes(d.slug))advice.push('Reisreste möglichst innerhalb einer Stunde abkühlen, im Kühlschrank aufbewahren und innerhalb von 24 Stunden essen.');
 if(fs.some(f=>f.id===38559))advice.push('Enthält Erdnüsse.');
 if(fs.some(f=>[38277,38648].includes(f.id)))advice.push('Für die vegetarische Variante Käse mit mikrobiellem Lab wählen.');
 markup('dishSafety',advice.join(' ')+' Bei Allergien alle Zutaten und Packungshinweise prüfen. <a href="#einstieg/kapitel/quellen/kueche">Sicher zubereiten und aufbewahren</a>');
 markup('dishAdjust',`<button class="adopt" data-take="${idx}">Eine Portion anpassen</button><p class="fine">Ersetzt die bisherige Auswahl in <a href="#teller">Deine Mahlzeit</a> durch eine Portion samt Grundpreisen.</p>`);
 markup('dishCompareInfo',(idx===3?'Deine Mengen stehen oben. Hier siehst du die drei Standardrezepte. ':'')+d.name+' · '+(scaled?'je 600 kcal':'je eine Rezeptportion')+'. Alle Varianten enthalten die Beilagen. Die Balken kannst du innerhalb einer Zeile vergleichen.');
 markup('dishDifferences','<h3>Was ändert sich bei den Zutaten?</h3><div class="dishChoices">'+plans.map(({v,fs,parts},i)=>`<button data-variant="${i}" aria-pressed="${i===idx}"><b>${v[0]}</b><span>${fs.slice(d.base.length).map(f=>mass(f.m)+' '+(names[f.id]||f.n)+' · '+F(f.m*dishRate(f.id)/1000,2)+' €').join('<br>')}</span><strong>Mit Beilagen ${F(parts.cost,2)} €</strong></button>`).join('')+'</div><p class="fine">Wähle eine Variante, um ihre Einkaufsliste und Zubereitung zu sehen.</p>');
 markup('dishFigures',(idx===3?'<p class="fine">Die Grafiken zeigen die Standardrezepte. Als Ausgangspunkt ist „'+d.variants[carriedDish.standard][0]+'“ ausgewählt.</p>':'')+`<a href="#visualisierungen/mahlzeiten">Alle 15 Varianten als Grafik</a><a href="#visualisierungen/rezeptwechsel">Zwei Varianten vergleichen</a><a href="#visualisierungen/salz">Salz je Zutat</a>`);
 kitchenBill();
}
const dishRate=id=>rateOf(id);
const dishScale=()=>$('dishBasis').value==='600';
const dishKeys=['p','b','f','s','e','ca','fe','b12','fat','kh','zn','c','land','water','rock','prim'];
// Teilsummen bleiben explizit als solche erhalten. Nie die fehlenden Faktoren durch Null ersetzen.
function plan(d,v,normalize=false){
 const list=[...d.base,...v[1]].map(([id,m])=>({...find(id),m}));
 const factor=normalize?600/totalOf(list,'e'):1;
 const fs=list.map(f=>({...f,m:f.m*factor}));
 const mass=xs=>xs.reduce((s,f)=>s+f.m,0);
 const parts={},miss={},coverage={};
 for(const k of dishKeys){
  const known=fs.filter(f=>f[k]!=null);
  miss[k]=fs.filter(f=>f[k]==null);
  coverage[k]=mass(known)/mass(fs);
  parts[k]=known.length?known.reduce((s,f)=>s+calc(f,k),0):null;
 }
 if(parts.c!=null)parts.c/=1000;
 parts.cost=fs.reduce((s,f)=>s+f.m*dishRate(f.id)/1000,0);
 parts.d=100*parts.p/parts.e;
 parts.animal=mass(fs.filter(f=>f.animal));
 parts.mass=mass(fs);
 return {fs,parts,miss,coverage,factor,v}
}
const plansFor=d=>d.variants.map(v=>plan(d,v,dishScale()));
const rowLabels={
 c:['Klima*','kg CO₂e',2],cost:['Kosten','€',2],e:['Energie','kcal',0],d:['Protein','g / 100 kcal',1],
 b:['Ballaststoffe','g',1],f:['Gesättigte Fette','g',1],animal:['Tierische Zutaten','g',0],mass:['Zutaten','g',0],
 land:['Fläche*','m²·a-Äq.',2],water:['Wasser*','l Äq.',0],rock:['Phosphat*','g Äq.',1],prim:['Primärenergie*','kWh Äq.',2],
 kh:['Verfügbare KH','g',1],fat:['Fett','g',1]
};
const unitD=k=>rowLabels[k]||specs[k];
const dietHeading=(x,a)=>`<thead><tr><th scope="col">${x}</th>${stylesOfDiet.map((n,i)=>`<th scope="col">${n}${a?`<small>${a[i].v[0].replace(/(Hähnchen|Soja|Seitan|Omelett|Knusper|Rinder)(?=[a-z])/g,'$1<wbr>')}</small>`:''}</th>`).join('')}</tr></thead>`;
function dishRow(a,k,label){
 const [title,u,d]=unitD(k),mx=Math.max(...a.map(o=>o.parts[k]));
 return `<tr><th scope="row">${label||title+' <small>'+u+'</small>'}</th>${a.map((o,i)=>{
  const v=o.parts[k],gap=o.miss[k]?.length&&!ecoKeys.includes(k),width=mx>0&&v!=null?100*v/mx:0;
  return `<td>${v==null?'–':(gap?'≈ ':'')+F(v,d)}${dailyPart(k,v,gap)}<span class="dtrack" aria-hidden="true"><i style="--stripe:var(--d${i});width:${width}%"></i></span></td>`
 }).join('')}</tr>`;
}
const dishTable=(a,keys,caption)=>`<table class="dtable" aria-label="${caption}">${dietHeading(dishScale()?'600 kcal':'Pro Person',a)}<tbody>${keys.map(k=>dishRow(a,k)).join('')}</tbody></table>`;
const unlisted=(list,k)=>[...new Set(list.flatMap(p=>p.miss[k].map(short)))].join(', ');
const percentRange=(a,k)=>{
 const v=a.map(o=>o.coverage[k]*100),lo=Math.floor(Math.min(...v)),hi=Math.floor(Math.max(...v));
 return (lo===hi?lo:lo+'–'+hi)+' %'
};
function matchingGaps(plans,k){
 return new Set(plans.map(o=>o.miss[k].map(f=>f.id+':'+f.m).sort().join('|'))).size===1;
}
function climateWater(a){
 // Jede Paarung prüfen, auch wenn sie in der Gesamtreihung nicht vorne liegt.
 const pairs=[];
 for(const x of a)for(const y of a){
  if(![x.parts.c,y.parts.c,x.parts.water,y.parts.water].every(Number.isFinite))continue;
  if(Math.round(x.parts.c*100)>=Math.round(y.parts.c*100)||Math.round(x.parts.water)<=Math.round(y.parts.water))continue;
  // Fehlende Werte gemeinsamer Zutaten heben sich nur bei gleichen Mengen auf.
  const incomplete=['water','c'].some(key=>!matchingGaps([x,y],key));
  const result=incomplete?'Die Teilsummen laufen auseinander. Für geänderte Zutaten fehlen Werte. Ob hier weniger Treibhausgase mit höherer Wasserbelastung einhergehen, bleibt offen.':'Bei den erfassten Zutaten sinkt der CO₂-Fußabdruck, der Wasserfußabdruck steigt.';
  pairs.push(`<b>${x.v[0]}</b> statt <b>${y.v[0]}</b> · ${result}`)
 }
 if(!pairs.length)return '';
 return `<div class="tradeWater">${pairs.join(' ')} <small>Der Wasserwert gewichtet den Verbrauch nach der Knappheit im jeweiligen Land. Erfasst sind je nach Variante nur ${percentRange(a,'water')} der Zutatenmasse. Für das ganze Gericht bleibt die Reihenfolge offen.</small></div>`
}
function overviewDishes(){
 const k=$('dishMetric').value||'c',rows=menus.map(d=>plansFor(d));
 markup('dishMode',dishScale()?'Auf je 600 kcal umgerechnet.':'Je eine übliche Portion. Die Mengen unterscheiden sich je Rezept.');
 markup('dishBoard',dayKey([k])+`<table class="dtable" aria-label="Alle Gerichte nach ${unitD(k)[0]}">${dietHeading(unitD(k)[1])}<tbody>${menus.map((d,i)=>dishRow(rows[i],k,`<a href="#gerichte/${d.slug}">${d.name}</a>`)).join('')}</tbody></table><p class="fine">Balken je Zeile im Verhältnis zum größten Wert. ${k==='c'?'* Bekannte Zutaten bis zur Kasse, einschließlich Ersatzwerten. Details je Gericht oben.':k==='b'?'≈ Teilsumme. Beim Curry fehlt die Gewürzmischung, bei der Lachs-Bowl liegt der Lachs unter der Nachweisgrenze.':k==='cost'?'Anteilige Zutatenkosten zu deinen Beispielpreisen.':k==='animal'?'Gramm essbare Zutaten tierischer Herkunft vor dem Garen. Daraus lässt sich keine Tierwohlbewertung ableiten.':''}</p>`);
}
function dishResults(){
 const d=menus[dishIndex],a=plansFor(d);
 const cheapest=a.reduce((n,o,i)=>o.parts.cost<a[n].parts.cost?i:n,0);
 const richest=a.reduce((n,o,i)=>o.parts.p>a[n].parts.p?i:n,0);
 const comparable=matchingGaps(a,'c');
 const light=a.reduce((n,o,i)=>o.parts.c<a[n].parts.c?i:n,0);
 const lower=100*(1-a[light].parts.c/a[2].parts.c);
 const quality=[
  'Die beiden Pattys mit Hülsenfrüchten liefern mehr Ballaststoffe als die Rindfleischvariante. Beim vegetarischen Burger fallen Gouda, Senf und Brötchen beim Salz ins Gewicht.',
  'Vollkornnudeln und Gemüse liefern in allen Varianten Ballaststoffe. Die Sojavariante kombiniert viel Protein mit wenig gesättigtem Fett.',
  'Tofu trägt hier Ballaststoffe bei. Der Beitrag des Currypulvers ist unbekannt. Alle drei Currys enthalten Erdnussmus.',
  'Seitan liefert weniger gesättigte Fettsäuren als Steak und Halloumi, aber am meisten Salz. Bei Seitan und Grillkäse lohnt sich der Blick aufs Etikett.',
  'Tofu steuert Ballaststoffe bei. Für Lachs fehlt der Ballaststoffwert in der Datenbank. Die Omega-3-Fettsäuren EPA und DHA findest du in den Details zum Lachs.'
 ][dishIndex];
 const detail=!comparable?'Für unterschiedlich große Zutatenmengen fehlen Klimawerte. Die Teilsummen erlauben keine Rangfolge der ganzen Gerichte.':lower>.5?`Mit ${a[light].v[0]} fallen bei den erfassten Zutaten rund <b>${F(lower,0)} % weniger CO₂e</b> an als mit ${a[2].v[0]}.`:`Die omnivore Variante hat hier den niedrigsten erfassten Klimawert.`;
 markup('dishSummary',`<p class="fine">${dishScale()?'Alle Varianten für je 600 kcal · Rechenbeispiel zum Vergleich':'Je eine Rezeptportion · die Energiemenge kann sich unterscheiden'}.</p>`+dayKey()+dishTable(a,['cost','c','e','p','b','f','s','animal'],'Kosten, Klima und Ernährungsqualität')+
 `<div class="note">${quality}<br>${detail} Das meiste Protein liefert die Variante mit <b>${a[richest].v[0]}</b>. Der niedrigste Zutatenpreis liegt bei <b>${F(a[cheapest].parts.cost,2)} €</b> (${a[cheapest].v[0]}).</div>
 ${climateWater(a)}
 <p class="fine">* Teilbilanz bis zur Kasse mit Näherungen. Erfasst sind ${percentRange(a,'c')} der Zutatenmasse. Ohne ${unlisted(a,'c')}. ${unlisted(a,'b')?'≈ Ballaststoffe nur aus bezifferten Zutaten. Offen für '+unlisted(a,'b')+'. ':''}Kosten mit <a href="#preise">Schätzpreisen vom Dezember 2026</a> oder eigenen Eingaben. Die Balken zeigen das Verhältnis innerhalb einer Zeile.</p>`);
 const known=unlisted(a,'c');
 const gaps=['fe','b12','ca','fat','kh','zn'].filter(k=>unlisted(a,k));
 markup('dishMore',dishTable(a,['d','kh','fat','ca','fe','zn','b12','mass'],'Weitere Nährwerte')+
 `<p class="fine">≈ Summe bekannter Beiträge. Werte fehlen je nach Variante für ${gaps.map(k=>unitD(k)[0]+' ('+unlisted(a,k)+')').join(' · ')}. Ein Strich steht für keine Zahlen. Nährstoffgehalt und Aufnahme können sich unterscheiden.</p>
 <h3>Umweltwerte mit geringerer Datenabdeckung</h3>${dishTable(a,['land','water','rock','prim'],'Teilbilanz weiterer Umweltwirkungen')}
 <p class="fine">* Nur Zutaten mit Daten aus Tabelle 7. Fläche in m²·Jahren, Wasser nach Knappheit im jeweiligen Land gewichtet, Phosphat als Phosphatgestein und nicht erneuerbare Primärenergie jeweils in Äquivalenten. Bei unterschiedlicher Abdeckung lässt sich hieraus keine Rangfolge für ganze Gerichte ableiten.</p>
 ${a.map((o,i)=>`<p class="fine"><b>${stylesOfDiet[i]} · ${F(100*o.coverage.land,0)} % der Masse</b> · Erfasst sind ${o.fs.filter(f=>f.land!=null).map(short).join(', ')}.</p>`).join('')}`);
 const proxy=[...new Set(a.flatMap(o=>o.fs.filter(f=>f.proxy).map(f=>short(f)+' → '+f.proxy)))];
 markup('dishScope',`<p><b>Ernährungsqualität.</b> Ballaststoffe, Protein, gesättigte Fettsäuren und Salz gemeinsam betrachten. Als Tagesorientierung für gesunde Erwachsene gelten mindestens 30 g Ballaststoffe und bis zu 6 g Salz. Für gesättigte Fette gelten <a href="https://www.dge.de/wissenschaft/referenzwerte-tool/filter/684/635">höchstens 10 % der Tagesenergie</a>. ${cite('fiberGoal')} · ${cite('saltGoal')}.</p>
 <p><b>Rechengrundlage.</b> Pro Person, Gewichte vor dem Garen, Reis und Pasta trocken. Wasser zum Kochen, Einweichen oder Verdünnen bleibt außen vor. Mitgegessenes Öl und Salz zählen mit. Garverluste einzelner Nährstoffe sind nicht modelliert. Die 600-kcal-Ansicht skaliert alle Zutaten proportional und dient dem Vergleich. Geschmack und Sättigung sind individuell.</p>
 <p><b>Klima.</b> Nährwerte aus dem BLS 4.0 und einer Gewürzdeklaration. Umweltfaktoren aus ${link(pdf(8),'ifeu 2020, Tab. 1–4')} und ${link(pdf(19),'Tab. 7')}, Deutschland 2019. Ohne Fahrt, Kühlung und Kochen zu Hause. Die erfasste Gewichtsquote sagt nichts über den Anteil an den Emissionen aus. Ohne Klimafaktor bleiben ${known}.</p>
 <p><b>Ersatzkategorien.</b> ${proxy.join(' · ')}.</p><p><a href="#quellen">Quellen und Formeln</a> · ${link(L.docs+'LEBENSMITTEL.md','Belege je Zutat')}</p>`);
 kitchenView(d,a);
 markup('dishSociety',`<p>${d.common}</p><div class="dishGrid">${a.map(({v,parts},i)=>`<article><div><small>${stylesOfDiet[i]}</small><h3>${v[0]}</h3></div><p>${v[3]}</p><div><b>${F(parts.animal,0)} g tierische Zutaten</b><small>je Person · ${cite(v[4])}</small></div></article>`).join('')}</div>
 <p class="fine">Die Mengen zeigen, wo tierische Erzeugung beteiligt ist. Löhne, Arbeitsrechte und Tiergesundheit sind für diese Beispielrezepte unbekannt. Die Hinweise zeigen, was du beim Einkauf prüfen kannst. <a href="#gesellschaft">Arbeitsbedingungen und Bezahlbarkeit</a></p>`);
 overviewDishes();
}
function dishEditor(){
 const d=menus[dishIndex],ids=[...new Set([...d.variants.flatMap(v=>v[1]),...d.base].map(pair=>pair[0]))];
 markup('dishPrices',ids.map(id=>`<label>${short(find(id))}<input data-rate="${id}" type="number" step="any" min="0" max="9999" required inputmode="decimal" aria-label="${short(find(id))} in Euro je kg" value="${dishRate(id)}"></label>`).join(''));
}
function ongoingDish(){
 const name=foodLocation.hash.split('/')[1];
 dishIndex=Math.max(0,menus.findIndex(d=>d.slug===name));
 const d=menus[dishIndex];
 markup('dishTabs',menus.map((v,i)=>{
  const short=({spaghetti:'Pasta',grill:'Grill',bowl:'Bowl'})[v.slug];
  const label=short?`<span class="dishFull">${v.name}</span><span class="dishShort">${short}</span>`:v.name;
  return `<a href="#gerichte/${v.slug}" aria-label="${short==='Pasta'?'Pasta · ':''}${v.title}" ${i===dishIndex?'aria-current="page"':''}><img alt="" src="${dishImage(v.slug)}">${label}</a>`;
 }).join(''));
 $('dishTitle').textContent=d.title;
 $('dishTaste').textContent=d.taste;
 const entry=window.foodRecipe?.(d);
 carriedDish=entry?.extra||null;
 const variant=entry?.variant??Math.min(2,+$('dishPick').value||0);
 if(entry){
  $('dishPeople').value=String(entry.people);
  $('dishBasis').value=entry.basis||'portion';
 }
 const choices=d.variants.map(([name],i)=>[i,name+' · '+stylesOfDiet[i]]);
 if(carriedDish)choices.push([3,carriedDish[0]]);
 markup('dishPick',opt(Object.fromEntries(choices),variant));
 $('dishPick').value=String(variant);
 dishEditor();dishResults();
}
function adoptDish(index){
 const d=menus[dishIndex],v=dishVariant(d,index);
 if(!v)return;
 meal=plan(d,v,dishScale()).fs.map(f=>({id:f.id,m:+f.m.toFixed(2),price:dishRate(f.id)}));
 mealTouched=true;renderMeal();foodLocation.hash='teller';
}
connectBasket($('dishList'));
$('dishJumps').onclick=e=>{
 const id=e.target.closest('[data-jump]')?.dataset.jump;
 if(!id)return;
 const target=$(id);
 target.tabIndex=-1;
 target.focus({preventScroll:true});
 target.scrollIntoView({block:'start'});
};
$('dishCompare').onclick=()=>{$('dishCompareHeading').focus({preventScroll:true});$('dishCompareHeading').scrollIntoView({block:'start'})};
$('dishDifferences').onclick=e=>{
 const b=e.target.closest('[data-variant]');
 if(!b)return;
 $('dishPick').value=b.dataset.variant;dishResults();
 $('dishPick').focus({preventScroll:true});
 $('dishPick').scrollIntoView({block:'center'});
};
$('dishFigures').addEventListener('click',e=>{
 const target=e.target.closest('a')?.hash.slice(1).split('/').pop();
 const n={salz:11,rezeptwechsel:12,mahlzeiten:7}[target];
 if(!n||e.ctrlKey||e.metaKey||e.shiftKey)return;
 const selected=+$('dishPick').value;
 const variant=selected===3?carriedDish.standard:selected;
 explorer.cfg[n]={basis:$('dishBasis').value,dish:String(dishIndex),variant:String(variant),a:String(variant),b:variant===1?'2':'1'};
});
$('dishPick').onchange=dishResults;
$('dishAdjust').onclick=e=>{const b=e.target.closest('[data-take]');if(b)adoptDish(+b.dataset.take)};
$('dishPrices').onchange=e=>{
 const el=e.target,id=el.dataset.rate;
 if(!id)return;
 if(updatePriceInput(el,id))dishResults();};
$('dishReset').onclick=()=>{prices={};persist();dishEditor();dishResults()};
$('dishPeople').onchange=$('dishBasis').onchange=dishResults;
$('dishMetric').onchange=overviewDishes;
$('allDishes').onclick=()=>{$('dishMetric').focus({preventScroll:true});$('dishMetric').scrollIntoView({block:'center'})};
markup('dishEvidence','<a href="#preise">Alle Preisquellen und Rechenwege</a> · Beispielpreise vom 12. und 13. Dezember 2026. Über den Namen einer Zutat öffnest du den jeweiligen Preisbeleg.');
markup('dishHygiene','Brötchen, Vollkornspaghetti, Senf und Seitan ohne tierische Zusätze wählen. Für die vegetarischen Rezepte Käse mit mikrobiellem Lab verwenden. Die Rezepte können Allergene enthalten, unter anderem Erdnüsse, Weizen, Senf und Soja. '+safety());

markup('cutFood',opt(cuts.map(c=>c.name),0));
const pickedCut=()=>cuts[+$('cutFood').value||0];
function cutSelect(idx=0,amount){
 const c=pickedCut(),f=find(c.ids[idx]);
 markup('cutPrep',c.ids.map(id=>`<option value="${id}">${find(id).prep}</option>`).join(''));
 $('cutPrep').value=f.id;
 $('cutGrams').value=amount||f.m;
 cutDraw();
}
function cutDraw(){
 const c=pickedCut(),raw=find(c.ids[0]),f=find($('cutPrep').value),cooked=f.id!==raw.id,m=clean($('cutGrams'));
 const opts=cooked?[75,f.m,150]:[...c.weights,f.m];
 markup('cutSizes',[...new Set(opts)].sort((a,b)=>a-b).map(w=>`<button data-size="${w}" aria-pressed="${m===w}">${w} g</button>`).join(''));
 $('cutHint').textContent=(cooked?'Gargewicht auf dem Teller. Zum Einkauf als Orientierung · ':'Beispiele für den Einkauf · ')+c.sizes;
 markup('cutCompare',`<p>Je 100 g im angegebenen Zustand. Für weitere Nährstoffe und die BLS-Quelle den Namen wählen. Ein Strich steht für einen fehlenden Wert.</p>
 ${dayKey(['s','f'])}<div class="flow" tabindex="0" aria-label="Nährwerte je 100 Gramm">${grid(c.ids.map(find),['p','e','fat','f','s','fe','b12','zn'],false,false)}</div>
 <p class="fine">${c.advice} ${c.ids.length>1?'100 g gegart und 100 g roh sind unterschiedliche Mengen Ausgangsware. Beim <a href="https://www.ars.usda.gov/ARSUserFiles/80400525/Data/retn/USDA_CookingYields_MeatPoultry02.pdf#page=5">Garen von Fleisch</a> können Wasser und Fett verloren gehen. Die Werte stammen aus getrennten BLS-Einträgen. Pfanne und Ofen sind ohne zusätzliches Fett gerechnet.':'Die Angaben beziehen sich auf das verzehrfertige Produkt.'}</p>`);
 markup('cutLinks','');
 if(m==null||m<1||m>5000){markup('cutStats','<p class="warn">Bitte 1 bis 5.000 g eingeben.</p>');return}
 markup('cutStats',`<h3>${chip(f,f.n,m)} · ${F(m,Number.isInteger(m)?0:1)} g</h3><div class="summary">${['p','e','fat','f','s','fe','b12','zn','b'].map(k=>`<div><small>${specs[k][0]}</small><b>${value(f,k,m)}</b></div>`).join('')}</div>
 <p>Je 100 kcal · <b>${F(f.d)} g Protein</b> · ${link(src(f),'BLS '+f.code)}</p>
 ${cooked?`<div class="weigh"><label>Rohgewicht (g)<input id="beforeCook" type="number" step="any" min="1" max="10000" inputmode="decimal" placeholder="gewogen"></label><div id="weightResult" aria-live="polite"></div></div>`:'<div id="weightResult"></div>'}`);
 function climateWeight(){
  const initial=cooked?clean($('beforeCook')):m;
  if(initial==null||initial<1||initial>10000){
   markup('weightResult',(personal(f.id)?'Eigener Preis · ':'Schätzpreis · ')+amount(rateOf(f.id)*m/1000,2)+' € für die gegarte Portion. <a href="#preise/'+f.id+'">Preis und Umrechnung</a>. Für die Umweltbilanz das Gewicht derselben Portion vor dem Garen eintragen. Das Gargewicht allein reicht dafür nicht aus.');return
  }
  markup('weightResult',`<p><b>${amount(rateOf(raw.id)*initial/1000,2)} €</b> · <a href="#preise/${raw.id}">${personal(raw.id)?'eigener Preis':'Schätzpreis'} für ${F(initial,Number.isInteger(initial)?0:1)} g Einkaufsmenge</a></p><p>${cooked?'Die gegarte Portion wiegt '+F(m/initial*100,0)+' % des Ausgangsgewichts. ':''}<b>${raw.c==null?'Klimawert offen':value(raw,'c',initial)+' bis zur Kasse'}</b></p>
  ${raw.land!=null?`<p class="fine">${['land','water','prim','rock'].map(k=>specs[k][0]+' '+value(raw,k,initial)).join(' · ')}</p>`:''}
  <p class="fine">${raw.proxy?'* Näherung über '+raw.proxy+'. ':''}${raw.c==null?'Für dieses Produkt fehlt eine passende Kategorie.':link(pdf(raw.page),'ifeu · '+F(initial,Number.isInteger(initial)?0:1)+' g Einkaufsmenge')+' · ohne Kochen zu Hause.'}</p>`)
 }
 if(cooked)$('beforeCook').oninput=climateWeight;
 climateWeight();
 markup('cutLinks',`<button data-info="${f.id}" data-portion="${m}">Alle Werte &amp; Quellen</button><button data-add="${f.id}" data-portion="${m}">Zur Mahlzeit</button><button data-preset="${f.id},37935,40199">Mit Tofu und Seitan vergleichen</button><a href="#gerichte">Ganze Gerichte</a>`)
}
$('cutFood').onchange=()=>cutSelect();
$('cutPrep').onchange=()=>{$('cutGrams').value=find($('cutPrep').value).m;cutDraw()};
$('cutGrams').oninput=cutDraw;
$('cutSizes').onclick=e=>{if(e.target.dataset.size){$('cutGrams').value=+e.target.dataset.size;cutDraw()}};
function openCut(){
 const form=window.foodReturn?.form;
 if(form){
  cutSelect(pickedCut().ids.indexOf(+form.cutPrep),form.cutGrams);
  if(!form.cutGrams){$('cutGrams').value='';cutDraw()}
  return;
 }
 const id=+foodLocation.hash.split('/')[1],f=find(id);
 if(f?.cut!=null){
  $('cutFood').value=f.cut;cutSelect(pickedCut().ids.indexOf(id));
 }else if(!$('cutPrep').value)cutSelect();
}
markup('cutCare',`<h2>Vom Einkauf bis zur Küche</h2><p>Die Portionsgrößen sind Rechenbeispiele. Für gesunde Erwachsene zwischen 18 und 65 Jahren empfiehlt die DGE bei Mischkost höchstens 300 g Fleisch und Wurst pro Woche. Die DGE empfiehlt außerdem ein- bis zweimal pro Woche Fisch. Fettreiche Arten liefern langkettige Omega-3-Fettsäuren, Seefisch liefert Jod. ${cite('meat')} · ${use('dge','DGE · Ernährungsempfehlungen')}.</p><p><a href="#ersatz/lachs">Lachs und Tofu bei gleichem Gewicht vergleichen</a></p>
<p>${safety()}</p><p>Beim Einkauf kannst du nach Haltungsbedingungen, Futter, Schlachtung und Arbeitsbedingungen fragen. Bei Lachs auch Zuchtgebiet und Produktionsweise ansehen. ${cite('welfare')} · ${cite('labour')} · ${cite('fish')}.</p>
<p><a href="#tausch">Eine Zutat austauschen</a> · <a href="#umwelt">Umweltwerte vergleichen</a> · <a href="#gesellschaft">Arbeitsbedingungen und Kosten</a></p>`);
$('quellen').insertAdjacentHTML('beforeend',`<div class="panel padded article"><h2><a href="#portionen">Portionsvergleich</a></h2><p>Grundlage ist das französische Modell <a href="https://www.data.gouv.fr/datasets/agribalyse-synthese">AGRIBALYSE® 3.2</a>. Für die Berechnungen nutzen wir eine <a href="https://github.com/bummsgeordy/Foodie/blob/main/QUELLEN.md#portionsvergleich">archivierte Kopie</a> dieser Version. Unter „Einzelbelege“ stehen Zuordnungen und Datenqualität für jede Gruppe.</p><h2>Fleisch, Fisch und Hauptgerichte</h2><p>28 Einträge im BLS zu Fleisch, Geflügel, Wurst und Fisch. Die Portionsgrößen und 15 Rezepte sind Küchenbeispiele. Für gegarte Ware werden nur die Nährwerte der gewählten Zubereitung verwendet. Klima und Ressourcen werden auf die Einkaufsmenge bezogen.</p><p>${cite('meat')} · ${cite('safe')} · ${cite('fiberGoal')} · ${cite('saltGoal')} · ${cite('labour')} · ${cite('welfare')} · ${cite('fish')} · ${cite('eggs')}</p><h3><a href="#preise">Preise &amp; Quellen →</a></h3><p>Recherche vom 12.–13. Dezember 2026 · 99 Preisbeispiele und 20 Schätzungen für gegarte Lebensmittel. Dort findest du Packungsgrößen, Umrechnungen und Links zum Handel.</p></div>`);

// Kurze Quellenansicht mit einem teilbaren Link je Lebensmittel.
let priceLimit=6,priceSingle;
const normalPriceText=s=>s.toLocaleLowerCase('de').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss');
function priceRows(){
 const kind=$('priceKind').value;
 const words=normalPriceText($('priceQuery').value.trim()).split(/\s+/);
 const featured=[41981,37935,38575,38618,38867,39213];
 return [...featured.map(find),...foods.filter(f=>!featured.includes(f.id)).sort(alpha)].filter(f=>{
  const id=f.id,p=priceBook[id],src=originOf(id);
  if(priceSingle)return priceSingle===id;
  if(kind==='own'&&prices[id]==null)return false;
  if(kind&&kind!=='own'&&kind!==p.type)return false;
  const hay=normalPriceText([f.n,short(f),f.g,src.product,vendor(id),priceNote(id)].join(' '));
  return words.every(w=>hay.includes(w))
 })
}
const priceInputName=f=>(prices[f.id]!=null?'Eigene':personal(f.id)?'Abgeleitete':'Preis in')+' '+priceUnit(f);
function priceCostText(f){
 const rate=rateOf(f.id);
 return `<b>${amount(rate*f.m/1000,2)} €</b>für ${F(f.m,Number.isInteger(f.m)?0:1)} ${f.unit}
    ${f.p?'<small>'+amount(rate/f.p,2)+' € je 10 g Protein</small>':''}`
}
function showPrices(changed){
 const rows=priceRows(),changes=Object.keys(prices).length;
 $('priceHits').textContent=rows.length+' von '+foods.length+' · '+changes+' geändert';
 $('priceMore').hidden=rows.length<=priceLimit;
 $('priceReset').hidden=!changes;
 $('priceClear').disabled=!priceSingle&&!$('priceQuery').value&&!$('priceKind').value;
 // Beim Wechsel zwischen Eingaben bleiben die Felder und ihr Fokus erhalten.
 if(changed&&($('priceKind').value!=='own'||prices[changed]!=null)){
  by('#priceList [data-quote]').forEach(input=>{
   const id=input.dataset.quote;
   if(id!==changed&&priceBook[id].base!==+changed)return;
   const line=input.closest('.priceLine'),f=find(id);
   input.value=rateOf(id);input.dataset.own=String(personal(id));
   line.querySelector('.priceCost').innerHTML=priceCostText(f);
   line.querySelector('label span').textContent=priceInputName(f);
   line.querySelector('[data-original]').hidden=prices[id]==null
  });
  return
 }
 markup('priceList',rows.slice(0,priceLimit).map(f=>{
  const id=f.id,p=originOf(id),rate=rateOf(id),unit=priceUnit(f);
  return `<div class="priceLine"><div>${chip(f,f.n)}
   <span>${p.product} · ${F(p.cents/100,2)}&nbsp;€</span>
   <small>${link(p.url,vendor(id)+' ↗')}${priceNote(id)?' · '+priceNote(id):''}</small>
   <small>Schätzwert · ${F(costBase[id],2)} ${unit}${priceBook[id].base?' · <a href="#preise/'+priceBook[id].base+'">Ausgangsprodukt</a>':''}</small></div>
   <div class="priceCost">${priceCostText(f)}</div>
   <div><label><span>${priceInputName(f)}</span><input aria-label="Grundpreis für ${f.n} in ${unit}" type="number" step="any" min="0" max="9999" inputmode="decimal" value="${rate}" data-own="${personal(id)}" data-quote="${id}"></label>
   <button class="link" data-original="${id}" ${prices[id]==null?'hidden':''}>Zurücksetzen</button></div>
  </div>`
 }).join('')||'<p class="note">Keine Treffer. Versuche einen anderen Suchbegriff oder wähle „Filter löschen“.</p>')
}
function applyPriceFilter(){
 priceLimit=6;priceSingle=undefined;
 if(foodLocation.hash!=='#preise'){history.replaceState(history.state,'',urlOf('#preise'));showPriceExample()}
 showPrices()
}
function openPrices(){
 priceSingle=find(foodLocation.hash.split('/')[1])?.id;
 if(priceSingle&&!window.foodReturn){$('priceQuery').value='';$('priceKind').value=''}
 priceLimit=window.foodReturn?.limit||6;showPriceExample(priceSingle);showPrices()
}
$('priceKind').onchange=$('priceQuery').oninput=applyPriceFilter;
$('priceClear').onclick=()=>{$('priceQuery').value='';$('priceKind').value='';applyPriceFilter()};
$('priceMore').onclick=()=>{priceLimit+=12;showPrices()};
$('priceReset').onclick=()=>{prices={};persist();showPrices();notice('Schätzpreise wiederhergestellt.')};
$('priceList').onchange=e=>{
 const el=e.target,id=el.dataset.quote;
 if(!id||!updatePriceInput(el,id))return;
 showPrices(id)
};
$('priceList').onclick=e=>{
 const id=e.target.dataset.original;
 if(id){delete prices[id];persist();showPrices()}
};
function showPriceExample(id=41981){
 const f=find(id),p=originOf(id);
 markup('priceExample',`<p>${p.product} für ${F(p.cents/100,2)}&nbsp;€<br>
 <b>${F(costBase[id],2)}&nbsp;${priceUnit(f)} · ${amount(costBase[id]*f.m/1000,2)} € pro ${F(f.m,Number.isInteger(f.m)?0:1)}&nbsp;${f.unit}</b></p>
 <p class="fine">${priceNote(id)?priceNote(id)+'<br>':''}Beispiel von ${link(p.url,vendor(id))} · Abruf am ${p.date||priceDate}</p>`)
}

// Einheitliche Mengen pro Gruppe. Die französischen Ökobilanzen bleiben vom ifeu-Modell getrennt.
const pfFields={
 protein:['Eiweiß','Eiweiß','g / Portion','g',1,'#15604a',1],
 quality:['Aminosäuren','AAS','AAS in %','%',0,'#70549c',1],
 p:['Protein','Protein','g / 100 g','g',1,'#15604a',1],
 d:['Protein','Protein','g / 100 kcal','g',1,'#087975',1],
 cost:['Preis','Preis','€ / Portion','€',2,'#9b521e',-1],
 ef:['Umwelt gesamt','Umwelt','µPt / Portion','µPt',1,'#295d91',-1],
 carbon:['Klima','CO₂e','g CO₂e','g CO₂e',0,'#366782',-1],
 water:['Wasserknappheit','Wasser','l-Äq.','l-Äq.',1,'#10679b',-1],
 mj:['Energie','Energie','MJ fossil','MJ',2,'#91581f',-1],
 eut:['Nährstoffeintrag','Süßw.','mg P-Äq.','mg P-Äq.',1,'#785886',-1]
};
const pfOverview=['quality','p','d','cost','ef'],pfImpacts=['ef','carbon','water','mj','eut'];
const pfPrep={'Pas de préparation':'ohne weitere Zubereitung','Micro-onde':'Mikrowelle','Poêle':'Pfanne','Réfrigéré chez le consommateur':'zu Hause gekühlt'};
function pfData(id,m){
 const f=find(id),a=footprintFR[id],aa=amino([{...f,m:100}]);
 const q=a.code!=null;
 return {id,f,m,a,name:a.name,lim:aa?.lim,quality:aa?.score??null,p:f.p,d:f.d,protein:f.p*m/100,cost:rateOf(id)*m/1000,
  ef:q?a.ef*m:null,carbon:q?a.c*m:null,water:q?a.water*m:null,mj:q?a.mj*m/1000:null,eut:q?a.eut*m*1000:null}
}
function pfFormat(v,key){
 if(v==null)return '–';
 const n=pfFields[key][4];
 if(key==='quality')return aaPercent(v,n);
 return amount(v,Math.abs(v)>=100&&n===1?0:n)
}
const pfGroup=()=>portionGroups[$('pfGroup').value],pfWeight=()=>+$('pfMass').value;
let pfEco=false,pfFull=false,pfSort='protein',pfDirection=-1;
const pfColumns=()=>pfFull?(pfEco?pfImpacts:pfOverview):pfEco?['carbon','water']:['protein','cost'];
function pfOrder(rows,k,direction){
 return [...rows].sort((a,b)=>{
  const x=a[k],y=b[k];
  if(x==null||y==null)return (x==null)-(y==null);
  return (k==='name'?x.localeCompare(y,'de'):x-y)*direction
 })
}
const pfCaution=r=>r.a.dqr>=3?'†':'';
function pfUnit(k){return pfFields[k][3]}
function pfCell(r,k,max){
 const v=r[k],isEF=pfImpacts.includes(k);
 if(v==null)return '<td class="pfEmpty" aria-label="Angabe fehlt">–</td>';
 const pos=Math.max(0,Math.min(100,100*v/max)),symbol=isEF?pfCaution(r):k==='quality'&&r.id===6?'*':'';
 const title=(k==='quality'?('Niedrigste Gruppe · '+r.lim):isEF?'AGRIBALYSE, DQR '+F(r.a.dqr,2):k==='cost'?(personal(r.id)?'Eigener Preis':'Schätzpreis'):pfFields[k][2]);
 return `<td style="--inkBar:${pfFields[k][5]}" title="${title}">
 <span class="pfNumber">${pfFormat(v,k)}<sup>${symbol}</sup></span>
 <span class="pfTrack" aria-hidden="true"><i style="width:${pos.toFixed(3)}%"></i>${k==='quality'?'<em style="left:'+(10000/max)+'%"></em>':''}</span></td>`
}
function pfHead(k){
 const [long,small,sub]=k==='name'?['Lebensmittel','Zutat','Name']:pfFields[k];
 const active=pfSort===k,dir=active?pfDirection:k==='name'?1:-pfFields[k][6];
 const order=active?(dir>0?'ascending':'descending'):'none';
 return `<th scope="col" aria-sort="${order}"><button data-pfsort="${k}" aria-label="Nach ${long} sortieren"><span><span class="pfLong">${long}</span><span class="pfShort">${small}</span> <b>${active?dir>0?'↑':'↓':'↕'}</b></span><small>${sub}</small></button></th>`
}
function renderProfile(){
 const g=pfGroup(),m=pfWeight(),rows=pfOrder(g.ids.map(id=>pfData(id,m)),pfSort,pfDirection);
 const fields=pfColumns(),hasMissing=rows.some(r=>fields.some(k=>r[k]==null));
 const maxima=Object.fromEntries(fields.map(k=>[k,Math.max(k==='quality'?105:.00001,...rows.map(r=>r[k]??0))]));
 $('pfAll').setAttribute('aria-pressed',String(!pfEco));
 $('pfEnvironment').setAttribute('aria-pressed',String(pfEco));
 markup('pfHint',`<b>Je ${m} g</b><span>${g.hint}${g.ids.includes(38570)?' Bei G6PD-Mangel Ackerbohnen meiden.':''}</span>`);
 const what=pfSort==='name'?'Name':pfFields[pfSort][0]+(pfSort==='p'?' / 100 g':pfSort==='d'?' / 100 kcal':'');
 $('pfStatus').textContent=what+(pfDirection===1?' ↑':' ↓')+' · '+g.ids.length+' Lebensmittel';
 $('pfHelp').textContent='Je '+m+' g'+(pfEco||pfFull?' · Umweltwerte aus AGRIBALYSE 3.2, Frankreich':'')+' · Spaltentitel zum Sortieren antippen.';
 $('pfMore').textContent=pfFull?'Kurzvergleich':'Alle Werte';
 $('pfMore').setAttribute('aria-expanded',String(pfFull));
 markup('pfMatrix',`<table class="pfTable ${pfFull?'isFull':'isBrief'} ${pfEco?'isEnv':''}" aria-label="${g.label}, jeweils ${m} g, ${pfEco?'Umweltwirkungen':'Protein, Preise und Umwelt'}">
 <thead><tr>${['name',...fields].map(pfHead).join('')}</tr></thead>
 <tbody>${rows.map(r=>`<tr><th scope="row">${chip(r.f,r.name,r.m)}${pfFull?'<small>'+F(r.protein,1)+' g Protein</small>':''}</th>
 ${fields.map(k=>pfCell(r,k,maxima[k])).join('')}</tr>`).join('')}</tbody></table>`);
 const flags=[hasMissing?'– Angabe fehlt.':'',rows.some(r=>r.a.dqr>=3)?'† Erhöhte Modellunsicherheit (DQR ab 3).':'',!pfEco&&g.ids.includes(6)?'* Tempeh nach allgemeinem USDA-Profil.':''].filter(Boolean).join(' ');
 if(!pfFull)markup('pfLegend','<p>'+(pfEco?'Wasser ist nach regionaler Knappheit gewichtet. AGRIBALYSE, Frankreich. '+flags:'Preise je Portion, geschätzt oder selbst eingetragen.')+' Jede Spalte hat eine eigene Skala. Unter „Alle Werte“ findest du '+(pfEco?'drei weitere Umweltkennzahlen.':'auch die Eiweißqualität und den Umweltwert.')+'</p>');
 else markup('pfLegend',`<p>${pfEco?'<b>Wasser</b> ist knappheitsgewichtet. <b>Süßwasser</b> zeigt das Überdüngungspotenzial. Die vier Einzelwirkungen sind im Gesamtwert enthalten.':'<span class="pfKey" aria-hidden="true"></span> Die Marke bei <b>100 % AAS</b> zeigt das FAO-Muster. Der Score berücksichtigt keine Verdaulichkeit. <a href="#preise">Preise</a> sind Schätzungen oder eigene Eingaben.'}</p>
 <p><b>Umwelt · Frankreich</b> · EF-Gesamtwert in Mikropunkten (µPt) aus 16 Wirkungen, kleiner ist günstiger. ADEME · AGRIBALYSE® 3.2 (2024). Auch der Tausch von Gouda gegen Hummus nutzt AGRIBALYSE. Im deutschen Zutatenvergleich gelten die ifeu-Werte bis zur Kasse. ${flags}</p>
 <p>Jede Spalte beginnt bei null und hat eine eigene Skala. Balken nur innerhalb derselben Spalte und Gruppe vergleichen.</p>`);
 $('pfBase').textContent='Je '+m+' g';
 renderPfPair();renderPfEvidence(rows)
}
function renderPfEvidence(rows){
 markup('pfEvidence',`<p>Umweltwerte geprüft am 19. Dezember 2026. Die Zuordnungen betreffen vergleichbare Lebensmittelkategorien. Die Art der Zubereitung beschreibt das Umweltmodell. DQR bezeichnet die Datenqualität bei AGRIBALYSE. Kleinere Werte stehen für bessere Datenqualität. Die Markierung ab 3 ist eine Lesehilfe von Foodie.</p>
 ${rows.map(r=>`<div class="pfRef"><div><b>${r.name}</b> · ${link(src(r.f),r.id===6?'USDA · SR Legacy, ID 174272':r.f.code?'BLS '+r.f.code:'Etikett')} · <a href="#preise/${r.id}">Preis</a>
 <small>${r.quality==null?'Aminosäuremuster fehlt':'AAS '+aaPercent(r.quality,0)+' % · niedrigste Gruppe '+r.lim+' · '+(r.id===6?link('https://fdc.nal.usda.gov/download-datasets/','USDA · SR Legacy, ID 174272'):r.f.aaSource)}</small></div>
 <div>${r.a.code?link(frenchURL(r.a.code),r.a.label)+' · '+pfPrep[r.a.prep]+'<small>EF '+curveNum(r.a.ef,5)+' mPt/kg · DQR '+F(r.a.dqr,2)+pfCaution(r)+' · AGRIBALYSE '+r.a.code+'</small>':'Keine hinreichend passende Zuordnung in diesem Modell.'}
 ${r.a.note?'<small>'+r.a.note+'</small>':''}</div></div>`).join('')}`)
}
window.pfNote=(f,m)=>{
 if(foodLocation.hash.split('/')[0]!=='#portionen'||!footprintFR[f.id])return '';
 const r=pfData(f.id,m);
 return `<div class="priceBrief"><b>Portionsvergleich · ${m} g</b><br>
 ${r.quality!=null?'Aminosäurenscore '+aaPercent(r.quality,0)+' % · niedrigste Gruppe '+r.lim+(r.id===6?' (USDA, Tempeh allgemein)':''):'Aminosäuremuster fehlt'}<br>
 ${r.a.code?link(frenchURL(r.a.code),'Frankreich · AGRIBALYSE 3.2')+' · '+pfFormat(r.ef,'ef')+' µPt'+pfCaution(r)+'<br>'+pfFormat(r.water,'water')+' l Wasser-Äq. · '+pfFormat(r.mj,'mj')+' MJ fossil · '+pfFormat(r.eut,'eut')+' mg P-Äq.':'Umweltmodell für Frankreich fehlt.'}
 </div>`
};
function renderPfPair(){
 const m=pfWeight(),a=pfData(+$('portionFirst').value,m),b=pfData(+$('pfTo').value,m);
 window.foodResultLink?.('portionen',a.name+' und '+b.name+' · je '+m+' g');
 for(const link of document.querySelectorAll('#portionen .otherBasis a,#portionen .pageTry a'))
  link.href=transferURL('vergleich','paar',a.id===b.id?null:[a.id,b.id]);
 $('pfAmounts').href=transferURL('tausch','paar',a.id===b.id?null:[a.id,b.id,m]);
 if(a.id===b.id){markup('pfDelta','Zum Vergleichen bitte zwei verschiedene Zutaten wählen.');return}
 const specs=pfEco?[['ef','Umwelt gesamt','µPt'],['carbon','Klima','g CO₂e'],['water','Wasser','l-Äq.'],['mj','Energie','MJ'],['eut','Süßwasser','mg P-Äq.']]:
  [['protein','Protein','g'],['quality','AAS','%-Punkte'],['cost','Preis','€'],['ef','Umwelt gesamt','µPt']];
 const first=pfEco?['carbon','water']:['protein','cost'];
 const deltas=keys=>specs.filter(([k])=>keys.includes(k)).map(([k,n,unit])=>{
  const d=a[k]==null||b[k]==null?null:b[k]-a[k],fmt=k==='protein'?'p':k;
  const signed=d==null?'–':(d>1e-8?'+':d<-1e-8?'−':'')+pfFormat(Math.abs(d)<1e-8?0:Math.abs(d),fmt);
  return `<div><small>${n}</small><b>${signed}${d==null?'':' '+unit}</b></div>`
 }).join('');
 const caution=a.a.dqr>=3||b.a.dqr>=3;
 const message=a.ef==null||b.ef==null?'Für eine der Zutaten fehlt der EF-Gesamtwert.':(Math.abs(b.ef-a.ef)<1e-8?'Der modellierte EF-Gesamtwert bleibt gleich.':`Der EF-Gesamtwert liegt mit ${b.name} rund <b>${amount(100*Math.abs(1-b.ef/a.ef),0)} % ${b.ef<a.ef?'niedriger':'höher'}</b> als mit ${a.name}.`);
 const changes=first.map(k=>{
  const label={carbon:'Treibhausgase',water:'Wasserknappheit',protein:'Eiweiß',cost:'Zutatenpreis'}[k];
  if(a[k]==null||b[k]==null)return '<div><small>'+label+'</small><b>Angabe fehlt</b></div>';
  const diff=b[k]-a[k],rounded=Number(Math.abs(diff).toFixed(pfFields[k][4]));
  const result=!rounded?'etwa gleich':pfFormat(Math.abs(diff),k)+' '+pfUnit(k)+' '+(diff>0?'mehr':'weniger');
  return '<div><small>'+label+'</small><b>'+result+'</b></div>';
 }).join('');
 const more=specs.map(([k])=>k).filter(k=>!first.includes(k));
 const basis=pfEco?'AGRIBALYSE 3.2, Frankreich · Wasser nach regionaler Knappheit gewichtet.':'Zutatenpreise je Portion, geschätzt oder selbst eingetragen.';
 markup('pfDelta',`<p><b>${b.name}</b> statt ${a.name} · je ${m} g</p><div class="pfChanges">${changes}</div>
 <p class="fine">${basis}${pfEco&&caution?' Die Umweltdaten sind hier besonders unsicher.':''}</p>
 <details class="fold"><summary>${pfEco?'Weitere Umweltwerte':'Eiweißqualität und Umweltwert'}</summary>
 <div class="pfChanges">${deltas(more)}</div><p>${message}${caution?' † Die Umweltdaten sind hier besonders unsicher.':''}</p>
 <p class="fine">Änderung gegenüber „Bisher“. ${pfEco?'':'AAS vergleicht das Aminosäuremuster mit einem Referenzmuster. '}Der EF-Gesamtwert aus AGRIBALYSE 3.2, Frankreich, fasst 16 Umweltwirkungen zusammen. Die Rechenwege stehen unter „Wie die Werte entstehen“.</p></details>`)
}
function openProfile(){
 const saved=window.foodReturn?.profile;
 const key=foodLocation.hash.split('/')[1];
 const next=Object.hasOwn(portionGroups,key)?key:'haupt';
 if(saved||$('pfGroup').value!==next||!$('pfMass').value){
  $('pfGroup').value=next;
  const g=pfGroup();
  markup('pfMass',g.sizes.map(m=>`<option value="${m}">${m} g${m===g.m?' · übliche Menge':''}</option>`).join(''));
  $('pfMass').value=g.m;
  const items=g.ids.map(i=>`<option value="${i}">${footprintFR[i].name}</option>`).join('');
  markup('portionFirst',items);markup('pfTo',items);
  $('portionFirst').value=g.pair[0];$('pfTo').value=g.pair[1]
 }
 if(saved){
  ({pfEco,pfFull,pfSort,pfDirection}=saved);
  for(const field of ['pfMass','portionFirst','pfTo'])$(field).value=window.foodReturn.form[field];
 }
 renderProfile()
}
markup('pfGroup',Object.entries(portionGroups).map(([k,g])=>`<option value="${k}">${g.label}</option>`).join(''));
$('pfGroup').onchange=()=>{
 const id=$('pfGroup').value;
 // Bis zum Seitenwechsel gehören Menge und Zutaten noch zur bisherigen Gruppe.
 const old=foodLocation.hash.split('/')[1];
 $('pfGroup').value=Object.hasOwn(portionGroups,old)?old:'haupt';
 foodLocation.hash='portionen/'+id
};
$('pfMass').onchange=renderProfile;
$('portionFirst').onchange=$('pfTo').onchange=renderPfPair;
$('pfReverse').onclick=()=>{
 const a=$('portionFirst').value;$('portionFirst').value=$('pfTo').value;$('pfTo').value=a;renderPfPair()
};
function changePfView(env){
 pfEco=env;
 if(!pfColumns().includes(pfSort)){
  pfSort=pfFull?'ef':env?'carbon':'protein';pfDirection=pfSort==='protein'?-1:1;
 }
 renderProfile()
}
$('pfMore').onclick=()=>{pfFull=!pfFull;changePfView(pfEco)};
$('pfAll').onclick=()=>changePfView(false);
$('pfEnvironment').onclick=()=>changePfView(true);
$('pfMatrix').onclick=e=>{
 const k=e.target.closest('[data-pfsort]')?.dataset.pfsort;
 if(!k)return;
 pfDirection=pfSort===k?-pfDirection:k==='name'?1:-pfFields[k][6];pfSort=k;
 renderProfile();
 $('pfMatrix').querySelector('[data-pfsort="'+k+'"]').focus({preventScroll:true})
};



// Übergaben enthalten nur Lebensmittel und die Bezugsgröße der konkreten Auswahl.
function transferURL(path,key,values){
 if(typeof urlOf!=='function')return '#'+path;
 const url=urlOf('#'+path);
 if(values)url.searchParams.set(key,values.join(','));
 return url.href;
}
window.foodTransfer=()=>{
 if(!location.search)return;
 const [id,group,extra]=foodLocation.hash.slice(1).split('/');
 const key={mix:'mischung',portionen:'vergleich',vergleich:'paar',tausch:'paar'}[id];
 if(!key||extra||group&&id!=='portionen')return;
 const params=new URLSearchParams(location.search).getAll(key);
 if(params.length!==1)return;
 const parts=params[0].split(',');
 const read=items=>items.every(v=>/^\d{1,5}$/.test(v));
 if(id==='mix'){
  if(parts.length!==4||!read(parts))return;
  const [a,x,b,y]=parts.map(Number);
  if(x+y!==100||!portionGroups.beil.ids.includes(a)||!portionGroups.trocken.ids.includes(b))return;
  if([a,b].every(i=>aaRows.some(f=>f.id===i)))return {key,values:[a,x,b,y]};
  return;
 }
 const mode=id==='portionen'?parts.pop():null;
 if(!read(parts))return;
 const [a,b,m]=parts.map(Number);
 const g=id==='portionen'?portionGroups[group]:Object.values(portionGroups).find(t=>t.ids.includes(a));
 if(!g?.ids?.includes(a)||!g.ids.includes(b)||a===b)return;
 if(id==='vergleich'){
  if(parts.length!==2&&!(parts.length===3&&m>=5&&m<=40&&m%5===0))return;
  return {key,values:parts.map(Number)};
 }
 if(parts.length!==3||!g.sizes.includes(m))return;
 if(id==='tausch')return {key,values:[a,b,m]};
 if(mode==='werte'||mode==='umwelt')return {key,values:[a,b,m,mode]};
};
function applyTransfer(id){
 const transfer=window.foodTransfer();
 if(!transfer)return;
 const [a,b,m,mode]=transfer.values;
 if(id==='mix')loadPair('aa',...transfer.values,false);
 else if(id==='tausch')loadPair('swap',a,m,b,m,false);
 else if(id==='portionen'){
  $('portionFirst').value=a;$('pfTo').value=b;$('pfMass').value=m;
  pfFull=false;pfEco=mode==='umwelt';pfSort=pfEco?'carbon':'protein';pfDirection=pfEco?1:-1;
  renderProfile();
 }else if(id==='vergleich'){
  const group=Object.values(portionGroups).find(g=>g.ids.includes(a));
  const third=group.ids.find(i=>i!==a&&i!==b);
  $('domain').value='auto';$('target').max=140;$('target').value=m??20;
  $('pickPreset').value='custom';
  [a,b,third].forEach((value,i)=>{$('pick'+i).value=value;curveOn[i]=i<2});
  compare();
 }
}

// Visualisierungen und Gewichtsabnahme nutzen dieselben Eingabedaten wie die Fachseiten.
const explorer=(()=>{
const titles={1:'Was liefert mehr Eiweiß?',3:'Viel Protein für wenig Geld',5:'Protein auf dem Brot',6:'Eine Zutat tauschen',7:'Fünf Gerichte, drei Wege',11:'Das Salz steckt schon drin',12:'Wie unterscheiden sich zwei Rezeptvarianten?',13:'Wann ergänzen sich die Proteine?',15:'Welcher Eiweißbaustein ist am knappsten?',16:'Wie unterscheiden sich Milch und Pflanzendrinks?',18:'Welche Nährstoffe stecken in den Portionen?',19:'Was steckt im Umweltwert?',21:'In welcher Phase entsteht was?',23:'Wie groß ist der Abstand?',27:'Was kosten 10 g Protein?',33:'Was ändert der Brotbelag?',40:'Eine Handvoll im Vergleich',42:'Was ist dir wichtig?',48:'Wie sicher sind die Umweltdaten?'};
// Die Grundidee steht vor den Mengen. Beim Verstellen liest der Status nur das Ergebnis vor.
const principles={
 1:'Die Reihenfolge kann sich ändern, wenn du Eiweiß pro 100 kcal statt pro 100 g vergleichst.',
 3:'Wie viel Eiweiß du für dein Geld bekommst, hängt vom Eiweißgehalt und vom Preis ab. Hier wiegen alle Portionen gleich viel.',
 5:'Dicke oder dünne Scheiben machen einen Unterschied. Hier vergleichst du Beläge bei gleichem Gewicht.',
 6:'Tauschst du eine Zutat, ändern sich oft mehrere Werte zugleich, etwa Eiweißgehalt und Preis.',
 7:'Portionen können unterschiedlich viele Kalorien liefern. Für jedes Gericht kannst du drei Varianten auch bei gleicher Energie vergleichen.',
 11:'Zum Salz im Gericht zählt auch das, was in den Zutaten steckt. Ändere die Menge einer Zutat und beobachte den Gesamtwert.',
 12:'Im selben Gericht kann eine andere Hauptzutat den Preis und die Nährwerte verändern. Vergleiche zwei Varianten.',
 13:'Eiweiß besteht aus Aminosäuren. Getreide und Hülsenfrüchte liefern diese Bausteine in unterschiedlichen Anteilen und können sich so ergänzen.',
 15:'Aminosäuren sind die Bausteine von Eiweiß. Wir vergleichen ihre Anteile pro Gramm Eiweiß.',
 16:'Pflanzendrinks können zugesetztes Calcium enthalten. Vergleiche auch den Eiweißgehalt.',
 18:'Zwei Portionen mit ähnlich viel Eiweiß können sich beim Ballaststoffgehalt deutlich unterscheiden. Wähle zwei Nährstoffe für den Vergleich.',
 19:'Ein Lebensmittel kann das Klima weniger belasten und zugleich knappe Wasservorräte stärker beanspruchen.',
 21:'Beim Anbau, in der Tierhaltung und in der Küche entstehen unterschiedliche Umweltbelastungen. Welche Phase trägt am meisten bei?',
 23:'Je nach Umweltwirkung kann die Reihenfolge der Lebensmittel wechseln. Größere Quadrate bedeuten eine höhere Belastung.',
 27:'Je mehr Eiweiß eine Zutat pro 100 g liefert, desto kleiner ist die Portion für dasselbe Eiweißziel.',
 33:'Zwei gleich schwere Beläge können unterschiedlich viel Eiweiß liefern. Du kannst das Gewicht oder die Eiweißmenge gleich halten.',
 40:'Eine Handvoll fällt bei jedem anders aus. Für den Vergleich wiegen alle Portionen gleich viel.',
 42:'Je nach Ziel kann eine andere Zutat vorn liegen. Was zählt für dich – Eiweiß, Preis oder Umwelt?',
 48:'Umweltwerte beruhen auf Modellrechnungen. Die Kennzahl DQR beschreibt die Qualität der verwendeten Daten.'
};
const topics=[['Vergleichen',[1,3,6,27,42]],['Brot & Snacks',[5,33,40]],['Gerichte',[7,11,12]],['Nährstoffe',[13,15,16,18]],['Umwelt',[19,21,23,48]]];
const order=topics.flatMap(t=>t[1]);
const colors=['#096858','#bf542b','#5262a0','#8b5e91'],dyes=['#7155a3','#007862','#ba4a22'];
const cfg={},fixed={5:'brot',16:'getr',33:'brot',40:'knabb'},groups=portionGroups;
const entries=o=>Object.entries(o),opts=a=>Object.fromEntries(a.map(([k,v])=>[k,v])),sum=a=>a.reduce((s,n)=>s+n,0);
const names=ids=>opts(ids.map(i=>[i,footprintFR[i]?.name||find(i).n]));
const forDish=i=>Object.fromEntries(menus[i].variants.map(([v],j)=>[j,stylesOfDiet[j]+' · '+v]));
const dims={protein:['Protein','g',1],p:['Protein / 100 g','g',1],d:['Protein / 100 kcal','g',1],e:['Energie','kcal',0],b:['Ballaststoffe','g',1],s:['Salz','g',2],ca:['Calcium','mg',1],f:['Gesättigte Fette','g',1],cost:['Preis','€',2],quality:['Aminosäurenscore','%',0],ef:['Umwelt gesamt','µPt',1],carbon:['Klima','g CO₂e',1],water:['Wasserknappheit','l-Äq.',1],mj:['Fossile Energie','MJ',2],eut:['Süßwasser','mg P-Äq.',1],c:['Klima · ifeu','g CO₂e',0],co:['Klima · Teilsumme','kg CO₂e',2],fat:['Fett','g',1],kh:['Kohlenhydrate','g',1]};
const metrics=keys=>opts(keys.split(' ').map(k=>[k,dims[k][0]]));
const fmt=(n,d=1)=>n==null?'–':n>0&&n<.5*10**-d?'&lt; '+F(10**-d,d):F(n,d);
const value=(n,k,d=dims[k][2])=>n==null?'k. A.':fmt(n,d)+' '+dims[k][1];
const delta=(n,d=1)=>n==null?'k. A.':(n>0?'+':n<0?'−':'')+fmt(Math.abs(n),d);
const bar=(x,max,c=colors[0])=>`<div class="vxbar"><i style="width:${max>0&&x!=null?100*x/max:0}%;background:${c}"></i></div>`;
const tag=(s,c=colors[0])=>`<span class="vxtag" style="--vc:${c}">${s}</span>`;
const cells=(a,fn)=>a.map(fn).join('');
const stat=(a,b,c='')=>`<div class="vxstat"><small>${a}</small><strong>${b}</strong>${c}</div>`;
const grid=(a,n=3)=>`<div class="vxstats" style="--cols:${n}">${a}</div>`;
const tbl=(h,rows)=>`<div class="vxscroll"><table class="vxt"><thead><tr>${cells(h,n=>'<th scope="col">'+n+'</th>')}</tr></thead><tbody>${cells(rows,r=>'<tr>'+cells(r,(v,i)=>i?'<td>'+v+'</td>':'<th scope="row">'+v+'</th>')+'</tr>')}</tbody></table></div>`;
const hasFrenchModel=(n,q)=>[6,19,23,33,42,48].includes(n)||n===40&&q.key==='ef';
const point=(r,m=r.m)=>`<button class="vxlink" data-vfood="${r.id}" data-vmass="${m}">${r.name}</button>`;
const linkTo=(id,t)=>`<a href="#${id}">${t} →</a>`;
const detailBox=(title,body,opened=true)=>`<details class="vxdet"${opened?' open':''}><summary>${title}</summary>${body}</details>`;
const svg=(w,h,html,title)=>`<svg role="img" aria-label="${title}" viewBox="0 0 ${w} ${h}" class="vxsvg">${html}</svg>`;
const txt=(x,y,t,a='middle',c='#213e37',sz=14)=>`<text x="${x}" y="${y}" fill="${c}" font-size="${sz}" text-anchor="${a}" font-weight="600">${t}</text>`;
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="white" stroke-width="1.5"/>`;
const line=(x,y,X,Y,c='#cddcd6',sw=1,dash='')=>`<line x1="${x}" y1="${y}" x2="${X}" y2="${Y}" stroke="${c}" stroke-width="${sw}" stroke-dasharray="${dash}"/>`;
const scale=x=>{let base=10**Math.floor(Math.log10(x||1));return Math.ceil((x||1)/base*2)/2*base};
const data=(id,m)=>{const {f:food,...r}=pfData(id,m);for(const k of ['e','b','s','ca','f','c','fat','kh'])r[k]=calc(food,k,m);return r};
const dominates=(a,b)=>a.cost<=b.cost&&a.protein>=b.protein&&(a.cost<b.cost||a.protein>b.protein);
const frontier=rs=>rs.filter(r=>!rs.some(t=>dominates(t,r))).sort((a,b)=>a.cost-b.cost);
const scoreFood=(id,m)=>({...find(id),m});
const aaNote='AAS nach FAO für ältere Kinder, Jugendliche und Erwachsene. 100 % bedeutet, dass alle neun Gruppen das Muster erreichen. Verdaulichkeit bleibt unberücksichtigt. Für Tempeh gilt das USDA-Profil 174272.';
const recipe=(i,j,b)=>plan(menus[i],menus[i].variants[j],b==='600');
const dishVal=(r,k)=>k==='co'?r.parts.c:r.parts[k==='protein'?'p':k];
const gap=(r,k)=>{let a=r.miss[k==='co'?'c':k==='protein'?'p':k];return a?.length?'*':''};
let active=1;
function choose(k,v){
 let q=cfg[active];
 if(k==='group'){cfg[active]={group:v};return}
 if(k==='dish'||k==='variant'){delete q.ing;delete q.factor}
 if(['a','b'].includes(k)&&q[k==='a'?'b':'a']==v)q[k==='a'?'b':'a']=q[k];
 if(['first','second'].includes(k)&&q[k==='first'?'second':'first']==v)q[k==='first'?'second':'first']=q[k];
 q[k]=v
}
function draw(n){
 // Die Lesehilfe verwendet die gerade gezeigten Daten, einschließlich eigener Preise.
 let answer='';
 const versus=(a,b,k)=>'<span>'+dims[k][0]+' · '+[a,b].map(r=>r.name+' <b>'+(r[k]==null?'keine Angabe':value(r[k],k))+'</b>').join(', ')+'</span>';
 const example=(r,k)=>r.name+' · <b>'+value(r[k],k)+'</b> '+dims[k][0];
 const climateAndWater=(a,b)=>{
  if([a,b].some(r=>r.carbon==null||r.water==null))return versus(a,b,'carbon')+versus(a,b,'water');
  const direction=k=>Number((b[k]-a[k]).toFixed(1));
  const climate=direction('carbon'),water=direction('water');
  if(!climate||!water)return versus(a,b,'carbon')+versus(a,b,'water');
  const lower=climate<0?b:a,other=climate<0?a:b;
  const difference=value(Math.abs(climate),'carbon');
  return 'Für '+lower.name+' ergibt das Modell <b>'+difference+' weniger</b> als für '+other.name+'. Die Belastung durch Wasserknappheit ist bei '+lower.name+' <b>'+(Math.sign(water)===Math.sign(climate)?'ebenfalls niedriger':'höher')+'</b>.';
 };
 const q=cfg[n]??={};let controls='',out='',why='',more='',src='',hint='',next=null;
 function continueWith(path,key,values,label){
  next={url:transferURL(path,key,values),label};
  src=`<a href="${next.url}">${label} →</a>`;
 }
 const select=(k,label,options,def)=>{
  if(!Object.hasOwn(options,q[k]))q[k]=String(def??Object.keys(options)[0]);
  controls+=`<label>${label}<select data-v="${k}">${cells(entries(options),([v,t])=>`<option value="${v}"${q[k]==v?' selected':''}>${t}</option>`)}</select></label>`;
  return q[k]
 };
 const range=(k,label,min,max,step,v,u='')=>{
  let x=+(q[k]??=v);
  controls+=`<label>${label} <output data-read="${k}">${x}${u}</output><input data-v="${k}" type="range" min="${min}" max="${max}" step="${step}" value="${x}" aria-label="${label}"></label>`;return x
 };
 const single=[7,11,12,13,21].includes(n);
 let gkey=fixed[n]||([18].includes(n)?'huelsen':'haupt');
 if(!single&&!fixed[n])gkey=select('group','Vergleichsgruppe',opts(entries(groups).map(([k,g])=>[k,g.label])),gkey);
 const g=groups[gkey],m=single||[1,15,27,48].includes(n)?g.m:+select('m',n===33?'Menge links':fixed[n]?g.label+' · je Portion':'Je Portion',opts(g.sizes.map(m=>[m,m+' g'])),n===42&&gkey==='haupt'?100:g.m);
 const rows=g.ids.map(i=>data(i,m));

 const selectId=(k,label,i)=>select(k,label,names(g.ids),g.ids[i]);
 function pair(i,j){let a=selectId('a',n===33?'Belag links':'Ausgangsprodukt',i),b=selectId('b',n===33?'Belag rechts':'Vergleichsprodukt',j);return [a,b].map(id=>rows.find(r=>r.id==id))}
 if(!single){hint=[1,15,27,48].includes(n)?g.label:g.label+' · je '+m+' g';more=g.hint}
 const portions=(a,b,env=false,label='Mit diesen Portionen weiterrechnen',inline=true)=>{
  if(a&&b&&a.id!==b.id){
   continueWith('portionen/'+gkey,'vergleich',[a.id,b.id,m,env?'umwelt':'werte'],label);
   if(!inline)next=null;
  }
 };
 const price='Kosten für die verwendete Menge mit Schätzpreisen oder deinen eigenen Preisen. '+linkTo('preise','Preise anpassen');
 const env='AGRIBALYSE 3.2 · französische Modellwerte. Der EF-Gesamtwert gewichtet 16 Wirkungen. Fehlende Zuordnungen bleiben offen.';
 const twoCols=(a,b,ks,mirror=false)=>tbl([a.name,'Kennzahl',b.name],ks.map(k=>{
  const max=Math.max(a[k]||0,b[k]||0),fmtSide=(r,i)=>value(r[k],k)+dailyPart(k,r[k])+(mirror&&a[k]!=null&&b[k]!=null?bar(r[k],max,colors[i]):'');
  return ['<div class="vxleft">'+fmtSide(a,0)+'</div>',dims[k][0],fmtSide(b,1)]
 }));
 if(n===1){
  const [a,b]=pair(gkey==='haupt'?2:0,gkey==='haupt'?3:1);
  portions(a,b,false,'Portionen vergleichen · je '+m+' g');
  const k=select('key','Zweite Einheit',{d:'Protein / 100 kcal',protein:'Protein / '+m+' g'},'d');
  const list=[a,b];hint=g.label+' · je 100 g und je '+(k==='d'?'100 kcal':m+' g');
  answer=versus(a,b,k);
  let slope=[0,1].map(i=>list.map(r=>r[i?k:'p']));
  let eq=slope.map(([x,y])=>Math.abs(x-y)<1e-8);
  const y=(s,i)=>eq[s]?88+i*76:slope[s][i]>slope[s][1-i]?65:190;
  out=svg(540,237,txt(8,21,'Je 100 g','start','#213e37',18)+txt(532,21,k==='d'?'Je 100 kcal':'Je '+m+' g','end','#213e37',18)+
   cells(list,(r,i)=>line(165,y(0,i),375,y(1,i),colors[i],4,i?'8 4':'')+cells([0,1],s=>{
     let x=s?375:165,t=s?'end':'start',edge=s?532:8;
     return dot(x,y(s,i),7,colors[i])+txt(edge,y(s,i)-5,r.name,t,colors[i],Math.min(19,246/r.name.length))+txt(edge,y(s,i)+19,F(slope[s][i],2)+' g',t,colors[i],21)
   })),'Proteinrang')+tbl(['Zutat','Je 100 g','Je 100 kcal','Je '+m+' g'],list.map(r=>[point(r),...['p','d','protein'].map(k=>value(r[k],k,2))]));
  why=eq.some(Boolean)?'Bei Gleichstand die Zahlen beachten. Die Linien sind zur Lesbarkeit versetzt.':(y(0,0)!==y(1,0)?'Die Reihenfolge dreht sich um. ':'Die Reihenfolge bleibt gleich. ')+ 'Oben steht jeweils der höhere Wert. Die Höhe zeigt nur den Rang.';
 }else if(n===3){
  let id=selectId('focus','Punkt hervorheben',gkey==='haupt'?3:0),r=rows.find(x=>x.id==id),front=frontier(rows),better=rows.filter(t=>dominates(t,r));
  portions(r,rows.find(x=>x!==r),false,'Mit einer zweiten Zutat vergleichen',false);
  answer=r.name+' liefert <b>'+value(r.protein,'protein')+'</b> Eiweiß für <b>'+value(r.cost,'cost')+'</b>.';
  let mx=scale(Math.max(...rows.map(t=>t.cost))*1.06),my=scale(Math.max(...rows.map(t=>t.protein))*1.06),X=t=>58+462*t.cost/mx,Y=t=>278-232*t.protein/my;
  let chart=txt(10,22,'Protein in g ↑','start')+txt(525,330,'Preis in € →','end');
  for(let i=0;i<=4;i++)chart+=line(58,278-58*i,520,278-58*i)+txt(49,283-58*i,F(my*i/4,my<10?2:1),'end')+txt(58+115.5*i,302,F(mx*i/4,mx<.1?3:2));
  chart+=cells(front,(t,i)=>i?line(X(front[i-1]),Y(front[i-1]),X(t),Y(t),colors[0],2.5,'5 4'):'');
  chart+=cells([...rows.filter(t=>t!==r),r],t=>`<g data-vdot="${t.id}" style="cursor:pointer"><title>${t.name} · ${value(t.cost,'cost')} · ${value(t.protein,'protein')}</title>${t===r?dot(X(t),Y(t),14,'#173a35'):''}${dot(X(t),Y(t),8,front.includes(t)?colors[0]:colors[1])}</g>`);
  let lx=X(r)<275?X(r)+19:X(r)-19,ly=Y(r)<88?Y(r)+34:Y(r)-18;
  chart+=txt(lx,ly,r.name,X(r)<275?'start':'end','#143930',17).replace('<text ','<text style="paint-order:stroke;stroke:white;stroke-width:5" ');
  out=svg(550,340,chart,'Preis und Protein je Portion')+tag('Gute Kompromisse')+' '+tag('Weitere Zutaten',colors[1])+' '+tag('Ring · '+r.name,'#213936')+detailBox('Alle Punkte als Zahlen',tbl(['Zutat','Preis','Protein','Guter Kompromiss'],rows.map(t=>[point(t),value(t.cost,'cost'),value(t.protein,'protein'),front.includes(t)?'Ja':'–'])));
  why=better.length?'Günstiger bei mindestens so viel Eiweiß oder mehr Eiweiß zum gleichen Preis · '+better.map(t=>t.name).join(', ')+'.':'Keine andere Zutat liefert mehr Eiweiß zum gleichen Preis oder mindestens genauso viel für weniger Geld.';
  more+=' Tippe auf einen Punkt. Die gestrichelte Linie verbindet die besten Kombinationen aus Preis und Protein. Punkte können sich überdecken. '+price;
 }else if(n===5){
  const ks=['protein','e','cost'],k=select('key','Sortieren nach', {protein:'Viel Eiweiß zuerst',e:'Wenig kcal zuerst',cost:'Günstigste zuerst'},'protein');
  const list=rows.slice().sort((a,b)=>k==='protein'?b[k]-a[k]:a[k]-b[k]);
  portions(list[0],list[1],false,'Die ersten beiden Beläge vergleichen',false);
  answer=versus(list[0],list[1],k);
  const maxima=ks.map(key=>Math.max(...list.map(r=>r[key])));
  out=cells(list,r=>{
   const units=cells(Array.from({length:Math.ceil(maxima[0])}),(_,i)=>`<i style="--part:${Math.min(1,Math.max(0,r.protein-i))*100}%"></i>`);
   const lines=cells(ks,(key,i)=>`<div class="vxSpreadLine"><span>${dims[key][0]}</span><div aria-hidden="true">${i?bar(r[key],maxima[i],colors[i]):'<div class="vxunits">'+units+'</div>'}</div><b>${value(r[key],key,i?dims[key][2]:2)}</b></div>`);
   return `<article class="vxSpread"><div>${point(r)}<small>${m} g Belag</small></div><div>${lines}</div></article>`
  });
  why='Ein ganzes grünes Feld steht für 1 g Protein. Vergleiche die orangefarbenen Energiebalken und die blauen Preisbalken jeweils untereinander.';
  more+=' Jede Kennzahl hat für alle Beläge dieselbe Skala ab null. Tippe auf einen Belag für die Nährwerte. '+price;
 }else if(n===6){
  const [a,b]=pair(gkey==='haupt'?4:0,gkey==='haupt'?0:1);
  portions(a,b);
  const ks=['protein','e','cost','b','s','quality','ef'];
  answer=versus(a,b,'protein')+versus(a,b,'cost');
  const change=k=>{
   const x=a[k],y=b[k];
   if(x==null||y==null)return '<span class="vxDiff">k. A.</span>';
   const diff=y-x;
   if(Math.abs(diff)<1e-10)return '<span class="vxDiff">gleich</span>';
   const better=['protein','b','quality'].includes(k)?y>x:y<x;
   const intensity=Math.abs(diff)/Math.max(x,y);
   const unit=k==='quality'?'Pp.':dims[k][1];
   const shade=better?`hsl(150 53% ${95-35*intensity}%)`:'hsl(30 94% 93%)';
   return `<span class="vxDiff" data-effect="${better?'better':'worse'}" style="background:${shade}"><b>${delta(diff,dims[k][2])} ${unit}</b><small>${better?'günstiger':'ungünstiger'}</small></span>`
  };
  out=`<div class="vxSwapTop"><b>${a.name} → ${b.name}</b><button data-vswap>⇄ Tausch umkehren</button></div>
   <div class="vxSwapNote"><span>Günstiger</span><i aria-hidden="true"></i><span>Deutlich günstiger</span></div>
   <div class="vxSwapTable">`+tbl(['Je '+m+' g',point(a),point(b),'Änderung'],ks.map(k=>[k==='ef'?'Umwelt (EF)':k==='quality'?'Amino&shy;säuren&shy;score':k==='b'?'Ballast&shy;stoffe':dims[k][0],value(a[k],k)+dailyPart(k,a[k]),value(b[k],k)+dailyPart(k,b[k]),change(k)]))+'</div>'+dayKey(ks);
  why='Grün markiert mehr Protein oder Ballaststoffe, einen höheren Aminosäurenscore sowie weniger Kalorien, Kosten, Salz oder Umweltbelastung. Orange zeigt die Gegenrichtung.';
  more+=' Die Grünstärke zeigt die Differenz im Verhältnis zum größeren der beiden Werte. Die Unterschiede sind vor dem Runden berechnet. Jedes Merkmal zählt für sich. Grau bedeutet Gleichstand oder fehlende Daten (k. A.). Pp. = Prozentpunkte. '+price+' '+env+' '+aaNote;
 }
 else if([7,11,12].includes(n)){
  const basis=select('basis','Bezugsgröße',{portion:'Eine Rezeptportion',600:'Je 600 kcal'},'portion');
  hint=basis==='600'?'Je 600 kcal':'Je Rezeptportion';
  const dish=n===7?0:+select('dish','Gericht',opts(menus.map((d,i)=>[i,d.name])),n===11?3:1),d=menus[dish];
  src=linkTo('gerichte'+(n===7?'':'/'+d.slug),'Rezepte & Mengen');
  const get=j=>recipe(dish,j,basis);
  if(n===7){
   const extra=select('metric','Zusätzliche Zeile',{none:'Keine',...metrics('b s f co')},'none');
   const keys=['cost','e','protein'];if(extra!=='none')keys.push(extra);
   const sets=menus.map((d,i)=>d.variants.map((v,j)=>recipe(i,j,basis)));
   const costs=sets.flat().map(r=>dishVal(r,'cost'));
   answer='Die Zutaten der 15 Varianten kosten zwischen <b>'+value(Math.min(...costs),'cost')+'</b> und <b>'+value(Math.max(...costs),'cost')+'</b>.';
   const maxima=Object.fromEntries(keys.map(k=>[k,scale(Math.max(...sets.flat().map(r=>dishVal(r,k))))]));
   const symbols=['◆','●','■'];
   const dishLine=(set,k)=>{
    const xs=set.map(r=>100*dishVal(r,k)/maxima[k]),lo=Math.min(...xs),hi=Math.max(...xs);
    const marks=cells(xs,(x,j)=>`<i style="left:${x}%;color:${dyes[j]};top:${j*11}px">${symbols[j]}</i>`);
    const labels=cells(set,(r,j)=>`<b style="color:${dyes[j]}"><span aria-hidden="true">${symbols[j]}</span> ${k==='co'?fmt(dishVal(r,k),2):value(dishVal(r,k),k)}${gap(r,k)}</b>`);
    return `<div class="vxDishLine"><span>${k==='co'?'Klima · ifeu<br>kg CO₂e':dims[k][0]}</span>
      <div class="vxRail" aria-hidden="true"><em style="left:${lo}%;width:${hi-lo}%"></em>${marks}</div>
      <div class="vxAmounts">${labels}</div></div>`
   };
   out=cells(sets,(set,i)=>`<article class="vxTrio">
    <div class="vxTrioHead"><a href="#gerichte/${menus[i].slug}">${menus[i].name} ↗</a>
    <div class="vxAmounts">${cells(stylesOfDiet,(t,j)=>`<b style="color:${dyes[j]}">${symbols[j]} ${t}</b>`)}</div></div>
    ${cells(keys,k=>dishLine(set,k))}
   </article>`);
   why='Gleiche Skala je Kennzahl für alle fünf Gerichte. Je weiter rechts der Punkt liegt, desto höher der Wert. '+keys.map(k=>dims[k][0]+' bis '+value(maxima[k],k)).join(' · ')+'.';
   more=price+(extra!=='none'&&sets.flat().some(r=>gap(r,extra))?' * Teilsumme. Mindestens eine Zutat hat keine Daten. Die Rezeptseite zeigt die Lücken.':'');
  }else if(n===11){
   const j=+select('variant','Rezept',forDish(dish),1),r=get(j);
   const sorted=r.fs.map(f=>({...f,v:calc(f,'s')})).sort((a,b)=>b.v-a.v);
   const idx=+select('ing','Zutat anpassen',opts(sorted.map((f,i)=>[i,f.n])),0),f=sorted[idx];
   const p=range('factor','Menge in Prozent',0,200,5,100,' %');
   const list=sorted.map((t,i)=>[t.n,t.v*(i===idx?p/100:1),i===idx]);
   const total=sum(list.map(t=>t[1]));
   answer='Von insgesamt <b>'+F(total,2)+' g Salz</b> entfallen <b>'+fmt(f.v*p/100,2)+' g</b> auf '+f.n+'.';
   let before=0;
   out='<div class="vxwater">'+cells(list,([name,v,selected])=>{
    let left=before;before+=v;
    return `<div><span>${selected?'● ':''}${name}</span><div class="vxstep"><i style="margin-left:${100*left/total}%;width:${100*v/total}%;background:${selected?colors[1]:colors[0]}"></i></div><b>${v>=.005?'+':''}${fmt(v,2)} g</b></div>`
   })+'<div><strong>Salz gesamt</strong>'+bar(total,total,'#193d38')+'<b>'+F(total,2)+' g</b></div></div>';
   why=F(f.m*p/100,2)+' g '+f.n+' liefern '+fmt(f.v*p/100,2)+' g Salz. Insgesamt sind es '+F(total,2)+' g ('+F(total/6*100,0)+' % des DGE-Orientierungswerts von bis zu 6 g für den ganzen Tag). Im Original stecken '+F(r.parts.s,2)+' g Salz.';
   more='Alle Beiträge in Gramm Salz. Die Stufen setzen an der bisherigen Summe an. Natrium wird nicht zusätzlich gezählt. Die Änderung gilt nur hier und kann die Energie der Ausgangsportion verändern.';
  }else{
   const i=+select('a','Ausgangsrezept',forDish(dish),2),j=+select('b','Neue Variante',forDish(dish),1);
   const pct=select('mode','Unterschied',{pct:'In Prozent',abs:'In Originaleinheiten'},'pct')==='pct';
   const a=get(i),b=get(j),ks=['protein','b','f','s','e','cost'];
   answer='Zutatenpreis · '+a.v[0]+' <b>'+value(dishVal(a,'cost'),'cost')+'</b>, '+b.v[0]+' <b>'+value(dishVal(b,'cost'),'cost')+'</b>.';
   const dif=ks.map(k=>{let x=dishVal(a,k),y=dishVal(b,k);return (gap(a,k)||gap(b,k))&&(pct||!matchingGaps([a,b],k))||x==null||y==null||pct&&x<.01?null:pct?100*(y-x)/x:y-x});
   const max=Math.max(...dif.map(Math.abs),1);
   out='<div class="vxvals"><small>← weniger</small><b>0</b><small>mehr →</small></div>'+cells(ks,(k,i)=>{
    let v=dif[i],w=50*Math.abs(v)/(pct?max:Math.max(dishVal(a,k),dishVal(b,k),.001));
    return `<div class="vxchange"><b>${dims[k][0]}</b><span>${v==null?'k. A.':delta(v,pct?1:dims[k][2])+(pct?' %':' '+dims[k][1])}</span><div><i style="left:${50-(v<0?w:0)}%;width:${w}%;background:${colors[v<0?0:1]}"></i></div></div>`
   })+detailBox('Beide Ausgangswerte',tbl(['Kennzahl',stylesOfDiet[i],stylesOfDiet[j]],ks.map(k=>[dims[k][0],... [a,b].map(r=>value(dishVal(r,k),k)+gap(r,k))])));
   why=a.v[0]+' → '+b.v[0]+'. '+(pct?'Alle Zeilen haben dieselbe Prozentskala.':'Jede Zeile hat eine eigene Skala bis zum größeren Ausgangswert.');
   more='Die Richtung sagt allein nichts über die Qualität. * Teilsumme. Bei gleichen Lücken lässt sich der absolute Unterschied berechnen. Prozentwerte brauchen vollständige Daten und einen Ausgangswert ab 0,01. '+price;
  }
 }else if(n===13){
  const first=+select('first','Getreide',names(groups.beil.ids),38917),second=+select('second','Hülsenfrucht',names(groups.trocken.ids),38575);
  const x=range('x','Getreideanteil',0,100,1,44,' g'),a=find(first),b=find(second);
  const result=amino([{...a,m:x},{...b,m:100-x}]);
  hint='100 g Trockengewicht · Rechenbeispiel';
  answer='<b>'+F(result.protein,1)+' g Eiweiß</b> aus '+x+' g '+a.n+' und '+(100-x)+' g '+b.n+'.';
  out=grid(stat(a.n,x+' g')+stat(b.n,(100-x)+' g')+stat('Protein',F(result.protein)+' g'))+aaChart(result.ratios,result.score);
  why='Im Verhältnis zum Referenzmuster ist '+result.lim+' am knappsten. Das ergibt einen Aminosäurenscore (AAS) von '+aaPercent(result.score,1)+' %.';
  more='Der Proteinbeitrag jeder Zutat bestimmt ihr Gewicht in der Rechnung. Met + Cys steht für Methionin und Cystein, Phe + Tyr für Phenylalanin und Tyrosin. '+aaNote;
  continueWith('mix','mischung',[first,x,second,100-x],'Mit dieser Mischung weiterrechnen');
 }else if(n===15){
  const sorted=rows.slice().sort((a,b)=>(b.quality??-1)-(a.quality??-1)),max=Math.max(110,...sorted.map(r=>r.quality));
  const style=select('sort','Reihenfolge',{best:'Höchster AAS zuerst',low:'Niedrigster AAS zuerst'},'best');
  let scored=sorted.filter(r=>r.quality!=null);
  if(style==='low')scored.reverse();
  answer=scored.length?'Bei '+scored[0].name+' ist der Anteil von <b>'+scored[0].lim+'</b> im Verhältnis zum Referenzmuster am niedrigsten.':'Für diese Auswahl liegt kein Aminosäuremuster vor.';
  const profiles=scored.map(r=>({r,aa:amino([scoreFood(r.id,100)])}));
  const aaMax=Math.max(150,...profiles.flatMap(({aa})=>aa.ratios))*1.02;
  out=cells(scored,r=>`<div class="vxAASRank"><span>${r.name}<small>${r.lim}</small></span><div class="vxref">${bar(r.quality,max)}<u style="left:${10000/max}%"></u></div><b>${aaPercent(r.quality,1)} %</b></div>`)
   +cells(sorted.filter(r=>r.quality==null),r=>'<p>'+r.name+' · Profil unvollständig</p>');
  if(profiles.length)out+=detailBox('Alle neun Aminosäuregruppen im Vergleich',
   '<div class="vxProfiles">'+cells(profiles,({r,aa})=>`<article>${point(r)}${aaChart(aa.ratios,aa.score,aaMax)}</article>`)+'</div>');
  why='Der niedrigste der neun Werte bestimmt den Aminosäurenscore (AAS). Die Linie markiert 100 % des Referenzmusters. Orange zeigt im Profil die jeweils knappste Gruppe.';
  more=aaNote+' Ein eingetragener Nullwert kann auch an der Analytik liegen. Ein fehlendes Profil erhält keinen Rang.';src=linkTo('mix','Aminosäuren & Quellen');
 }else if(n===16){
  const k=select('key','Füllhöhe',metrics('ca protein'),'ca'),max=Math.max(...rows.map(r=>r[k]));
  const second=rows.find(r=>r.id===38969)||rows[1];
  answer=versus(rows[0],second,k);
  portions(rows[0],second,false,'Portionen und Preise vergleichen',false);
  out='<div class="vxglasses">'+cells(rows,r=>`<div><b>${value(r[k],k)}</b><div class="vxglass"><i style="height:${100*r[k]/max}%"></i></div>${point(r)}</div>`)+'</div>';
  why='Für jedes Getränk rechnen wir mit '+m+' g. Die volle Farbfläche entspricht '+value(max,k)+' '+dims[k][0]+'.';
  more='Schau auf dem Etikett nach dem Calciumgehalt. Die Namen öffnen die Datensätze. Gramm sind hier keine exakte Milliliterangabe.';
  src+=' · '+link('https://www.dge.de/gesunde-ernaehrung/faq/pflanzliche-milchalternativen/','DGE · Pflanzendrinks');
 }else if(n===18){
  const opts=metrics('protein b fat kh s f'),a=select('first','Erster Balken',opts,'protein'),b=select('second','Zweiter Balken',opts,'b');
  portions(rows[0],rows[1],false,'Portionen und Preise vergleichen',false);
  answer=example(rows[0],a)+(a===b?'':' und <b>'+value(rows[0][b],b)+'</b> '+dims[b][0])+'.';
  const max=Math.max(...rows.flatMap(r=>[r[a],r[b]]));
  out=tag(dims[a][0])+' '+tag(dims[b][0],colors[1])+cells(rows,r=>`<div class="vxdish">${point(r)}<div>${cells([a,b],(k,i)=>`<div class="vxline">${bar(r[k],max,colors[i])}<b>${value(r[k],k,2)}${dailyPart(k,r[k])}</b></div>`)}</div></div>`)+dayKey([a,b]);
  why='Beide Balken starten bei null und nutzen dieselbe Skala in Gramm. Die Reihenfolge entspricht der Legende.';
  more+=' Die Datensätze können verschiedene Zubereitungen abbilden. „k. A.“ steht für fehlende Werte.';
 }else if(n===19){
  const [a,b]=pair(0,gkey==='haupt'?2:1);
  portions(a,b,true);
  answer=climateAndWater(a,b);
  out=grid(stat(point(a),value(a.ef,'ef'))+stat(point(b),value(b.ef,'ef')),2)+twoCols(a,b,['carbon','water','mj','eut'],true);
  why=[a,b].some(r=>r.ef==null)?'Kein vollständiger Vergleich. Für '+[a,b].filter(r=>r.ef==null).map(r=>r.name).join(' und ')+' fehlt ein passendes Modell. Wähle eine andere Zutat.':'Je Zeile steht der längere Balken für die höhere Belastung. Jede Zeile hat eine eigene Einheit.';
  more=env+' Wasser berücksichtigt regionale Knappheit. Süßwasser zeigt das Potenzial zur Überdüngung in Phosphor-Äquivalenten. '+[a,b].filter(r=>r.a.code).map(r=>link(frenchURL(r.a.code),r.name+' · DQR '+F(r.a.dqr,2))).join(' · ');
 }else if(n===21){
  const which=select('impact','Wirkung im Detail',opts(entries(chainData).map(([k,a])=>[k,a[0]])),'climate'),mode=select('mode','Zellbeschriftung',{rel:'Anteil in Prozent',abs:'Wert und Zeileneinheit'},'rel');
  const [name,u,values,story]=chainData[which];
  hint='Deutschland · Ernährung pro Person und Jahr';
  out='<div class="vxmatrix">'+cells(entries(chainData),([k,[title,unit,vs]])=>{
   let total=sum(vs.map(x=>x??0));return `<div class="${k===which?'vxsel':''}"><b>${title}${mode==='abs'?' · '+unit:''}</b>${cells(vs,(v,j)=>`<button data-vphase="${k}" data-cell="${j}" aria-pressed="${which===k&&(q.cell??0)===j}" aria-label="${phases[j]} · ${title} · ${v==null?'keine Angabe':F(v,2)+' '+unit}" style="background:${v==null?'#eee':'rgba(0,104,85,'+(.055+.92*v/total)+')'};color:${v/total>.62?'white':'#152b24'}"><small>${['Anbau','Tier/Fisch','Verarb.','Handel','Konsum'][j]}</small>${v==null?'–':mode==='rel'?fmt(100*v/total,1)+' %':fmt(v,v>=100?0:2)}</button>`)}</div>`
  })+'</div>'+tbl([name,u,'Anteil'],phases.map((p,j)=>[p,values[j]==null?'–':F(values[j],2),values[j]==null?'–':fmt(100*values[j]/sum(values),2)+' %']));
  const cell=q.cell??0;
  answer=name+' · '+phases[cell]+' · <b>'+(values[cell]==null?'nicht bewertet':fmt(100*values[cell]/sum(values),1)+' %')+'</b>.';
  out='<div class="vxanswer">'+phases[cell]+' · '+name+' · '+(values[cell]==null?'nicht bewertet':F(values[cell],2)+' '+u+' im Jahr')+'</div>'+out;
  why=story;more='Das Modell umfasst Lebensmittel und Getränke ohne Verpackung. Die Anteile beziehen sich auf die erfassten Phasen. „–“ bedeutet nicht bewertet.';src=linkTo('umwelt/chain','Deutsches Modell')+' · '+link(L.uba+'#page=112','Umweltbundesamt · Tabelle 22');
 }

 else if(n===23){
  let k=select('key','Gezeigte Umweltwirkung',metrics('ef carbon water mj eut'),'ef');
  const list=rows.filter(r=>r[k]!=null).sort((a,b)=>a[k]-b[k]),max=list.at(-1)?.[k];
  const count=select('count','Auswahl',{four:'Vier Beispiele',all:'Alle mit Daten'},'four');
  let show=count==='all'||list.length<=4?list:[list[0],list[Math.round((list.length-1)/3)],list[Math.round((list.length-1)*2/3)],list.at(-1)];
  portions(show[0],show.at(-1),true,'Kleinsten und größten Wert vergleichen');
  answer=versus(show[0],show.at(-1),k);
  out='<div class="vxsquares">'+cells(show,r=>`<div><div><i style="width:${100*Math.sqrt(r[k]/max)}%"></i></div>${point(r)}<b>${value(r[k],k,2)}</b></div>`)+'</div>'+detailBox('Alle als Balken vergleichen',cells(list,r=>`<p>${r.name} · ${value(r[k],k,2)}</p>${bar(r[k],max)}`));
  why='Die Fläche zeigt '+dims[k][0]+'. '+(list[0][k]>0?'Der größte Wert ist '+F(max/list[0][k])+'-mal so groß wie der kleinste.':'Die kleinste Fläche hat den Wert null.');
  more=env+' Die Seitenlänge ist proportional zur Quadratwurzel. Gezeigt werden '+show.length+' von '+list.length+' zugeordneten Zutaten. In der Gruppe fehlen '+(rows.length-list.length)+' Zuordnungen.';
 }else if(n===27){
  const grams=range('grams','Proteinziel',5,40,5,10,' g');
  const list=rows.filter(r=>r.p>0).map(r=>data(r.id,grams*100/r.p)).sort((a,b)=>a.cost-b.cost);
  if(list.length>1)continueWith('vergleich','paar',[list[0].id,list[1].id,grams],'Die zwei günstigsten für '+grams+' g Eiweiß vergleichen');
  answer='Für '+grams+' g Eiweiß · '+list.slice(0,2).map(r=>r.name+' <b>'+value(r.cost,'cost')+'</b>').join(', ')+'.';
  hint=g.label+' · gleiches Proteinziel';
  out=cells(list,r=>`<div class="vxprice">${point(r)}<b>${value(r.cost,'cost')}</b>${bar(r.cost,list.at(-1).cost)}<small>${F(r.m,0)} g · ${value(r.e,'e')}${r.m>g.sizes.at(-1)?' · über der größten Auswahlmenge':''}</small></div>`);
  why='Für '+grams+' g Eiweiß kann die nötige Menge deutlich größer sein als die Beispielportion von '+g.m+' g.';
  more='Der Preis berücksichtigt weder Aminosäureprofil noch Packungsreste. '+price;
 }else if(n===33){

  const [a,t]=pair(0,6),same=select('unit','Vergleichsbasis',{mass:'Gleiches Gewicht',protein:'Gleich viel Protein'},'mass');
  const b=same==='mass'?t:data(t.id,a.protein*100/t.p);
  const waterExample=[a.id,b.id].includes(38277)&&[a.id,b.id].includes(43318);
  answer=waterExample?climateAndWater(a,b):versus(a,b,'protein')+versus(a,b,'carbon');
  const sameMass=same==='mass';
  portions(a,b,true,sameMass?'Umweltwerte der Beläge vergleichen':'Zu gleichem Gewicht wechseln · je '+m+' g');
  const basis=sameMass?'Je '+fmt(a.m,0)+' g Belag':'Je '+F(a.protein)+' g Eiweiß';
  const missing=[a,b].filter(r=>r.c==null);
  const scope=missing.length===2?' · beide Werte fehlen':missing.length?' · ohne Wert für '+missing[0].name:'';
  hint=(sameMass?'Gleiches Gewicht':'Gleich viel Eiweiß')+' · ohne Brot · '+fmt(a.m,0)+' g '+a.name+' und '+F(b.m,Number.isInteger(b.m)?0:1)+' g '+b.name;
  why=sameMass?'Beide Mengen gelten nur für den Belag.':'Für so viel Eiweiß wie in '+F(a.m)+' g '+a.name+' brauchst du rechnerisch '+F(b.m)+' g '+b.name+'.';
  out=`<div class="modelBasis"><strong>${basis} · ohne Brot</strong>
   ${sameMass?'':'<span>'+why+'</span>'}
   <small>Klima und Wasserknappheit · AGRIBALYSE 3.2, Frankreich</small></div>`+
   grid(stat(point(a),F(a.m)+' g')+stat(point(b),F(b.m)+' g'),2)+twoCols(a,b,['protein','e','cost','s','f','carbon','water'],true)+dayKey(['s','f']);
  out+='<p class="fine">Die Liter-Äquivalente berücksichtigen die Knappheit am Anbauort. Daten für '+[a,b].map(r=>link(frenchURL(r.a.code),r.name)).join(' und ')+'.</p>';
  more=price;
  if(!sameMass)why='Die Mengen dienen dem Vergleich bei gleichem Eiweißgehalt. Sie sind keine Portionsvorgabe.';
  out+=detailBox('Anderes Klimamodell · Deutschland'+scope,
   '<p>ifeu 2020 · bis zur Supermarktkasse, einschließlich Verpackung. Die Werte stammen aus einer anderen Bilanz als die französischen Werte oben. '+
   (missing.length?'„k. A.“ heißt, dass die Zuordnung im deutschen Modell fehlt. Ein Vergleich ist hier deshalb nicht möglich. ':'')+
   [a,b].filter(r=>r.c!=null&&find(r.id).proxy).map(r=>r.name+' als Näherung über '+find(r.id).proxy+'.').join(' ')+'</p>'+twoCols(a,b,['c']),false);
 }else if(n===40){
  const k=select('key','Je Handvoll',metrics('protein b cost e s ef'),'protein');
  const a=rows.slice().sort((a,b)=>['cost','e','s','ef'].includes(k)?a[k]-b[k]:b[k]-a[k]);
  q.pins??=[];a.sort((a,b)=>Number(q.pins.includes(b.id))-Number(q.pins.includes(a.id)));
  portions(a[0],a[1],k==='ef','Die ersten beiden Portionen vergleichen',q.pins.length>=2);
  answer=versus(a[0],a[1],k);
  out=grid(cells(a,r=>stat(point(r),value(r[k],k),`<button data-vpin="${r.id}" aria-pressed="${q.pins.includes(r.id)}">${q.pins.includes(r.id)?'✓ Lösen':'+ Fixieren'}</button>`)));
  why='Die nicht fixierten Sorten sind nach '+dims[k][0]+(['cost','e','s','ef'].includes(k)?' aufsteigend':' absteigend')+' sortiert.';
  more+=' Erdnüsse sind botanisch Hülsenfrüchte. '+(k==='ef'?env:k==='cost'?price:'');
 }else if(n===42){
  const goals={protein:'Viel Protein',cost:'Kleiner Preis',ef:'Niedriger EF-Wert',e:'Wenig Energie',d:'Viel Protein je 100 kcal'};
  const k=select('key','Rangliste',goals,'protein');
  const higher=key=>key==='protein'||key==='d';
  const sorted=key=>rows.filter(r=>r[key]!=null).sort((a,b)=>higher(key)?b[key]-a[key]:a[key]-b[key]);
  const basis=key=>key==='d'?'je 100 kcal':'je '+m+' g';
   const list=sorted(k),max=Math.max(0,...list.map(r=>r[k]));
  const firstRank=list[0];
  portions(list[0],list[1],k==='ef','Die ersten beiden Portionen vergleichen',false);
  answer=firstRank?goals[k]+' · '+firstRank.name+' <b>'+value(firstRank[k],k)+'</b> '+basis(k)+'.':'Keine vergleichbaren Angaben.';
  hint=g.label+' · je '+m+' g und je 100 kcal';
  out='<div class="vxGoals">'+cells(entries(goals),([key,goal])=>{
   const ranked=sorted(key),f=ranked[0];
   const name=ranked.filter(r=>r[key]===f[key]).map(r=>r.name).join(' · ');
   return `<button data-vgoal="${key}" class="vxstat" aria-pressed="${key===k}" ${f?'':'disabled'}><small>${key==='d'?'Viel Protein':goal} <br><span>${basis(key)}</span></small><strong>${f?value(f[key],key):'k. A.'}</strong><b>${name}</b></button>`
  })+'</div>';
  out+=`<h3 class="vxRankTitle">${k==='d'?'Protein':k==='ef'?'Umweltbelastung (EF)':dims[k][0]} ${basis(k)}</h3>`+
    cells(list,r=>`<div class="vxRank">${point(r)}${bar(r[k],max)}<b>${value(r[k],k)}</b></div>`);
  if(list.length<rows.length)out+='<p class="fine">Ohne Daten für diese Kennzahl · '+rows.filter(r=>r[k]==null).map(r=>r.name).join(', ')+'</p>';
  why='Die ersten vier Karten vergleichen je '+m+' g. Die letzte Karte vergleicht den Eiweißgehalt bei gleicher Energie (100 kcal).';
  more=g.hint+' '+env+' Je weniger Umweltpunkte (µPt), desto geringer die modellierte Belastung. '+price;
 }else if(n===48){
  portions(...g.pair.map(id=>rows.find(r=>r.id===id)),true,'Umweltwerte der ganzen Gruppe ansehen',false);
  const mode=select('scope','Datensätze',{all:'Alle',high:'Nur DQR unter 3',warn:'DQR ab 3 oder fehlend'},'all');
  const list=rows.filter(r=>mode==='all'||(mode==='high'?r.a.dqr!=null&&r.a.dqr<3:r.a.dqr==null||r.a.dqr>=3)).sort((a,b)=>(a.a.dqr??6)-(b.a.dqr??6));
  const assessed=list.filter(r=>r.a.dqr!=null);
  answer=list.length?'<b>'+assessed.length+' von '+list.length+'</b> angezeigten Lebensmitteln haben eine Bewertung der Datenqualität.':'Kein Datensatz passt zum Filter.';
  out=cells(list,r=>{let a=r.a;return detailBox(r.name+' · '+(a.dqr==null?'kein Modell':'DQR '+F(a.dqr,2))+(a.dqr==null?'':`<div class="vxref">${bar(a.dqr-1,4,colors[a.dqr>=3?1:0])}<u style="left:50%"></u></div>`),a.code?`<p>${link(frenchURL(a.code),a.label)} · ${a.code}</p><p>${a.note||'Allgemeines Modell für '+r.name} · Zubereitung im Modell · ${a.prep||'offen'}</p>`:'Kein hinreichend passender AGRIBALYSE-Eintrag.',false)})||'<p>Für diesen Filter gibt es in der Gruppe keine Einträge.</p>';
  why='Die beste Note ist 1, die schlechteste 5. Die Linie bei 3 dient hier als Orientierung.';
  more='Die Bewertung gilt für den französischen Datensatz. Wie gut er zur konkreten Ware passt, ist eine zweite Frage. Der DQR ist kein Fehlerintervall.';
 }
 if(n===11)src+=' · '+cite('saltGoal');
 if(n===13||n===15)src+=' · '+use('fao','FAO · Referenzmuster, Tabelle 5');
 if(n===13)src+=' · '+link('https://www.dge.de/gesunde-ernaehrung/faq/ausgewaehlte-fragen-und-antworten-zu-protein-und-unentbehrlichen-aminosaeuren/','DGE · Eiweißquellen kombinieren');
 if([19,23,33,48].includes(n))src+=' · '+link('https://doc.agribalyse.fr/documentation/les-donnees/methodologie-acv','AGRIBALYSE · Methodik');
 if([19,23,48].includes(n))out='<div class="modelBasis"><strong>'+hint+'</strong><small>Umweltmodell · AGRIBALYSE 3.2, Frankreich</small></div>'+out;
 // Die Kurzantwort steht mobil oft eine Bildschirmhöhe vor der Grafik.
 if(hasFrenchModel(n,q))hint+=' · Umweltwerte aus AGRIBALYSE 3.2, Frankreich';
 if(n===7&&q.metric==='co')hint+=' · Klima nach ifeu, Deutschland';
 if(gkey==='trocken'||(n===13&&+q.second===38570))more+=' Bei G6PD-Mangel Ackerbohnen meiden.';
 return {controls,out,why,more,src,hint,answer,next}
}
function display(onlyChart=false){
 const n=active,view=draw(n),i=order.indexOf(n);
 if(!onlyChart){
  $('vxPick').value=String(n);
  $('vxTitle').textContent=titles[n];$('vxTopic').textContent=topics.find(([,ids])=>ids.includes(n))[0];
  $('vxBack').href=url(order[(i+order.length-1)%order.length]);$('vxNext').href=url(order[(i+1)%order.length]);
  markup('vxFilters',view.controls);
 }
 if(n===27)$('vxTitle').textContent='Was kosten '+cfg[n].grams+' g Eiweiß?';
 const next=$('vxContinue');
 next.hidden=!view.next;
 if(view.next){
  next.href=view.next.url;
  next.textContent=view.next.label+' →';
 }
 markup('vxLead',view.answer);
 markup('vxHint',principles[n]+'<span class="vxBasis">'+view.hint+'</span>');markup('vxResult',view.out);markup('vxWhy',view.why);markup('vxMore',view.more+' '+view.src);
 window.foodChart?.(previews[n][0]);
}
// Vorschaubilder für die Startbeispiele. Zahlen stehen in den geöffneten Grafiken.
const previews={
 1:['proteinrang','Protein nach Gewicht und Kalorien'],
 3:['preis-protein','Welche Zutaten lohnen sich?'],
 6:['tausch','Was verbessert sich beim Tausch?'],
 27:['proteinpreis','Kosten für dasselbe Proteinziel'],
 42:['prioritaeten','Fünf Ziele im Vergleich'],
 5:['brot','Protein, Kalorien und Preis je Belag'],
 33:['belag','Cheddar und Räuchertofu'],
 40:['handvoll','Nüsse und Kerne pro Portion'],
 7:['mahlzeiten','Preis, Kalorien und Protein je Rezept'],
 11:['salz','Salzbeitrag jeder Zutat'],
 12:['rezeptwechsel','Soja- und Rinderbolognese'],
 13:['proteinmix','Bulgur und Linsen mischen'],
 15:['aminosaeuren','Limitierende Aminosäuren'],
 16:['calcium','Milch und Pflanzendrinks'],
 18:['ballaststoffe','Gegarte Hülsenfrüchte'],
 19:['umweltwert','Vier Umweltwirkungen im Vergleich'],
 21:['phasen','Vom Anbau bis zum Konsum'],
 23:['flaechen','Umweltbelastung als Fläche'],
 48:['datenqualitaet','Qualität der Umweltmodelle']
};
const url=n=>'#visualisierungen/'+previews[n][0];
const readChart=part=>order.find(n=>previews[n][0]===part||String(n)===part||String(n).padStart(2,'0')===part);
function thumbnails(){
 const [green,rust,blue]=colors,ink='#19453f',pale='#dbe8e2',lime='#87b958';
 const rect=(x,y,w,h,c,r=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
 const repeat=(n,fn)=>cells(Array.from({length:n}),(_,i)=>fn(i));
 const group=k=>groups[k].ids.map(id=>data(id,groups[k].m));
 const main=group('haupt'),bread=group('brot'),drinks=group('getr'),nuts=group('knabb');
 const peak=(rs,k)=>Math.max(...rs.map(r=>r[k]));
 const ranked=(rs,k)=>rs.slice().sort((a,b)=>a[k]-b[k]);
 const preview={};
 preview[1]=cells([green,rust],(c,i)=>{
  let y=17+i*40;
  return line(17,y,99,74-y,c,3.8,i?'6 4':'')+dot(17,y,6,c)+dot(99,74-y,6,c)
 });
 const xx=r=>10+92*r.cost/(peak(main,'cost')||1),yy=r=>64-54*r.protein/peak(main,'protein'),front=frontier(main);
 preview[3]=line(8,7,8,66,'#95b3a8')+line(8,66,108,66,'#95b3a8')+cells(front,(r,i)=>i?line(xx(front[i-1]),yy(front[i-1]),xx(r),yy(r),green,2,'4 2'):'')+cells(main,r=>dot(xx(r),yy(r),4.4,front.includes(r)?green:rust));
 preview[6]=txt(24,18,'A','middle',green,13)+txt(92,18,'B','middle',rust,13)+txt(58,19,'→','middle',ink,18)+cells(['protein','b','cost'],(k,i)=>{
  const left=main[4][k],right=main[0][k],max=Math.max(left,right);
  return cells([left,right],(v,j)=>rect(6+68*j,26+i*14,36,8,pale)+rect(6+68*j,26+i*14,36*v/max,8,colors[j]))+rect(47,24+i*14,22,12,(k==='cost'?right<left:right>left)?'#a4e7be':'#ffdfc5')+txt(58,34+i*14,right>left?'+':'−','middle',ink,13)
 });
 const costs=main.map(r=>r.cost/r.protein).sort((a,b)=>a-b);
 preview[27]=txt(16,43,'€','middle',ink,22)+cells([0,2,5,7,9],(j,i)=>rect(32,9+12*i,74*costs[j]/(costs[9]||1),8,i===0?rust:green));
 preview[42]=cells(['P','€','EF','kcal','P/kcal'],(t,i)=>{
  const x=i<3?5+36*i:23+36*(i-3),y=i<3?6:39;
  return rect(x,y,33,29,i===0?'#c7e7d2':'#e1ece7',4)+txt(x+16.5,y+15,t,'middle',ink,i===4?10:12)+rect(x+7,y+20,19,3,green)
 });
 preview[5]=cells(ranked(bread,'protein').reverse().slice(0,3),(r,i)=>cells(['protein','e','cost'],(k,j)=>{
  let w=97*r[k]/(peak(bread,k)||1),y=5+23*i+6*j;
  return rect(9,y,97,4,pale)+rect(9,y,w,4,colors[j])
 }));
 const mirror=(rs,keys)=>line(58,5,58,69,'#9bbab0',1.5)+cells(keys,(k,i)=>cells(rs,(r,j)=>{
  let w=peak(rs,k)>0?45*r[k]/peak(rs,k):0;
  return rect(j?62:54-w,10+i*15,w,9,colors[j])
 }));
 preview[33]=mirror([bread[0],bread[6]],['protein','e','cost','carbon']);
 preview[40]=cells(ranked(nuts,'protein').reverse(),(r,i)=>{
  const x=6+36*(i%3),y=8+32*Math.floor(i/3);
  return rect(x,y,31,26,'#dcebdc',4)+rect(x+5,y+18,21*r.protein/peak(nuts,'protein'),4,green)+`<ellipse cx="${x+15}" cy="${y+9}" rx="7" ry="4" fill="#b87936" transform="rotate(-28 ${x+15} ${y+9})"/>`
 });
 const meals=menus.map((d,i)=>d.variants.map((v,j)=>recipe(i,j,'portion')));
 preview[7]=cells(meals.slice(0,2),(set,i)=>cells(['cost','e','protein'],(k,z)=>{
  const max=Math.max(...meals.flat().map(r=>dishVal(r,k)))||1;
  let xs=set.map(r=>8+96*dishVal(r,k)/max),y=8+36*i+11*z;
  return line(7,y,109,y,'#ceded5')+line(Math.min(...xs),y,Math.max(...xs),y,ink,1.8)+cells(xs,(x,j)=>dot(x,y+(j-1)*2.8,3.8,dyes[j]))
 }));
 const salt=recipe(3,1,'portion').fs.map(f=>calc(f,'s')).sort((a,b)=>b-a),total=sum(salt);
 let h=0;
 preview[11]=cells([...salt.slice(0,3),sum(salt.slice(3))],(s,i)=>{
  let v=52*s/total;h+=v;
  return rect(6+i*21,64-h,15,v,i?green:rust,1)+line(21+21*i,64-h,27+21*i,64-h,ink,1,'2 1')
 })+rect(90,12,18,52,ink);
 const [base,alt]=[2,1].map(j=>recipe(1,j,'portion').parts),diffs=['p','b','f','s','cost'].map(k=>base[k]>0?alt[k]/base[k]-1:0);
 preview[12]=line(58,4,58,70,ink,1.5)+cells(diffs,(d,i)=>{
  const w=Math.abs(d)*48/Math.max(...diffs.map(Math.abs));return rect(d<0?58-w:58,8+i*12,w,8,d<0?green:rust)
 });
 const mix=amino([scoreFood(38917,44),scoreFood(38575,56)]);
 preview[13]=cells(mix.ratios,(v,i)=>rect(5+i*12,65-v/4,9,v/4,mix.score===v?rust:green))+line(4,40,112,40,ink,1.6,'4 3');
 preview[15]=cells(ranked(main,'quality').reverse().filter((r,i)=>i%2===0||i===9),(r,i)=>rect(7,6+i*11,102,7,pale)+rect(7,6+i*11,r.quality*.61,7,r.quality<100?rust:green))+line(68,3,68,71,ink,1.6,'3 2');
 preview[16]=cells(drinks,(r,i)=>{
  let x=5+i*22,h=48*r.ca/peak(drinks,'ca');
  return rect(x+1,60-h,15,h,'#29968c',1)+`<path d="M${x} 10 v47 q0 5 5 5 h7 q5 0 5 -5 V10" stroke="${ink}" stroke-width="2" fill="none"/>`
 });
 const pulses=group('huelsen').slice(0,3),maxG=Math.max(peak(pulses,'protein'),peak(pulses,'b'));
 preview[18]=cells(pulses,(r,i)=>cells(['protein','b'],(k,j)=>rect(8+j*53,12+i*20,47,10,pale)+rect(8+j*53,12+i*20,47*r[k]/maxG,10,colors[j])));
 preview[19]=mirror([main[0],main[2]],['carbon','water','mj','eut']);
 preview[21]=cells(Object.values(chainData),([,,vs],i)=>cells(vs,(v,j)=>rect(7+j*21,4+i*9.6,18,7.3,v==null?'#e1e3e3':'rgba(0,105,82,'+(.10+.9*v/sum(vs))+')',1)));
 const impact=ranked(main,'ef');
 preview[23]=cells([0,3,6,9],(j,i)=>{
  let size=44*Math.sqrt(impact[j].ef/impact[9].ef);return rect([4,21,41,68][i],60-size,size,size,green,1)
 })+line(3,62,113,62,ink);
 preview[48]=cells(main.slice(0,5),(r,i)=>rect(7,8+12*i,102,8,pale)+rect(7,8+12*i,(r.a.dqr-1)*25.5,8,green))+line(58,5,58,67,ink,2,'4 2');
 return preview
}

let currentTopic='Alle';
function gallery(){
 const mini=thumbnails();
 const shown=currentTopic==='Alle'?order:topics.find(([name])=>name===currentTopic)[1];
 markup('vxAll',cells(shown,n=>`<a href="${url(n)}"><svg aria-hidden="true" focusable="false" viewBox="0 0 116 74">${mini[n]}</svg><span><b>${titles[n]}</b><small>${previews[n][1]}</small></span></a>`));
 $('vxTopics').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.value===currentTopic)));
 $('vxCount').textContent=shown.length+' Grafiken';
}
markup('vxTopics',cells(['Alle',...topics.map(([name])=>name)],name=>`<button value="${name}">${name}</button>`));
$('vxTopics').onclick=e=>{let b=e.target.closest('button');if(b){currentTopic=b.value;gallery()}};
function open(){
 const n=readChart(foodLocation.hash.split('/')[1]);
 $('vxDetail').hidden=!n;
 $('vxBrowse').hidden=!!n;
 if(!n){gallery();return}
 active=n;
 if(n===33)window.foodBread?.(cfg);
 const saved=window.foodReturn?.chart;
 if(saved?.n===n)cfg[n]=JSON.parse(JSON.stringify(saved.values));
 // In den Alltagsvergleichen sind alle Einstellungen direkt zugänglich.
 const visible=[5,6,7,11,12,33,42].includes(n);
 $('vxToggle').hidden=visible;
 toggle(visible||!!saved?.expanded);
 display()
}

markup('vxPick',cells(topics,([t,arr])=>`<optgroup label="${t}">${cells(arr,n=>`<option value="${n}">${titles[n]}</option>`)}</optgroup>`));
$('vxPick').onchange=e=>foodLocation.hash=url(+e.target.value);
$('vxReset').onclick=()=>{delete cfg[active];if(active===33)window.foodBread?.(cfg,true);display()};
$('graphTop').onclick=()=>{
 const first=$('vxFilters').querySelector('.vxPrimary select,.vxPrimary input')||$('vxFilters').querySelector('select,input');
 (first||$('vxToggle')).focus({preventScroll:true});
 window.scrollTo(0,0);
};
$('toGraph').onclick=()=>{
 $('vxResult').focus({preventScroll:true});
 $('vxResult').scrollIntoView({block:'start'});
};
$('vxFilters').onchange=e=>{
 const el=e.target;if(el.type==='range')return;
 choose(el.dataset.v,el.value);display();$('vxFilters').querySelector('[data-v="'+el.dataset.v+'"]')?.focus({preventScroll:true})
};
$('vxFilters').oninput=e=>{
 const el=e.target;if(el.type!=='range')return;
 const k=el.dataset.v;choose(k,+el.value);el.parentNode.querySelector('output').textContent=el.value+(k==='factor'?' %':' g');display(true)
};
$('vxResult').onclick=e=>{
 const el=e.target.closest('button,[data-vdot]');if(!el)return;
 const d=el.dataset,q=cfg[active];
 if(d.vfood)return detail(find(d.vfood),+d.vmass,hasFrenchModel(active,q)?(active===23?'flaechen':'grafik'):null);
 if(d.vdot)q.focus=d.vdot;
 if(d.vgoal)q.key=d.vgoal;
 if(d.vphase){q.impact=d.vphase;q.cell=+d.cell}
 if(d.vpin)q.pins=q.pins.includes(+d.vpin)?q.pins.filter(i=>i!==+d.vpin):[...q.pins.slice(-1),+d.vpin];
 if('vswap' in d)[q.a,q.b]=[q.b,q.a];
 display();
 if(d.vphase){$('vxResult').querySelector('[data-vphase="'+d.vphase+'"][data-cell="'+d.cell+'"]')?.focus({preventScroll:true});return}
 if(el.tagName==='BUTTON'){let key=el.getAttributeNames().find(k=>k.startsWith('data-v'));if(key)$('vxResult').querySelector('['+key+'="'+el.getAttribute(key)+'"]')?.focus({preventScroll:true})}
};
function toggle(open){
 $('vxToggle').setAttribute('aria-expanded',String(open));
 $('vxToggle').textContent=open?'Einstellungen schließen −':'Auswahl und Einstellungen ＋';
}
$('vxToggle').onclick=()=>toggle($('vxToggle').getAttribute('aria-expanded')!=='true');

function thumbs(){
 const mini=thumbnails();
 return Object.fromEntries(order.map(n=>[previews[n][0],'<svg aria-hidden="true" viewBox="0 0 116 74">'+mini[n]+'</svg>']));
}
function snapshot(){
 // Auswahl inklusive veränderlicher Listen (z. B. Markierungen) pro Besuch kopieren.
 return {n:active,values:JSON.parse(JSON.stringify(cfg[active]||{})),expanded:$('vxToggle').getAttribute('aria-expanded')==='true'};
}
return {open,draw,cfg,order,frontier,data,choose,recipe,thumbs,snapshot};
})();

const weightPage=(()=>{
 function plate(p,v,x){
  const foods=[[p,120],[38110,120-x],[v,150+x],[38746,10]].map(([id,m])=>({...find(id),m}));
  const e=totalOf(foods,'e'),protein=totalOf(foods,'p');
  return {foods,e,protein,density:e/400,ratio:100*protein/e,b:totalOf(foods,'b')}
 }
 const bar=(value,max,color)=>`<span class="wdTrack" aria-hidden="true"><i style="width:${100*value/max}%;background:${color}"></i></span>`;
 function compare(){
  const p=+$('wdProtein').value,v=+$('wdVeg').value,x=+$('wdSwap').value;
  const a=plate(p,v,0),b=plate(p,v,x),veg=v===37929?'rote Paprika':find(v).n;
  $('wdG').textContent=x+' g';
  const colors=['#287562','#b06b2d','#91bd59','#f0c14d'];
  markup('wdCompare',`<div class="wdPair">${[a,b].map(r=>`<div class="wdMeal">
    <h3>${r.foods[1].m} g Brot <br>+ ${r.foods[2].m} g ${veg}</h3>
    <div class="wdStack" aria-hidden="true">${[1,2,0,3].map(i=>`<i style="background:${colors[i]};width:${r.foods[i].m/4}%"></i>`).join('')}</div>
    ${[1,2,0,3].map(i=>`<div class="wdFood"><i style="background:${colors[i]}"></i><span>${r.foods[i].m} g ${r.foods[i].n.replace('Roggenvollkornbrot','Roggen&shy;vollkorn&shy;brot').replace('Hähnchenbrustfilet · Gekocht','Hähnchen&shy;brust, gekocht')}</span></div>`).join('')}
    <strong>${F(r.e,0)} kcal</strong>${bar(r.e,a.e,'#195b46')}<b>${F(r.density,2)} kcal/g</b>
    <div>${F(r.protein)} g Protein</div><div>${F(r.b)} g Ballaststoffe</div>
    <small>${F(r.ratio)} g Protein je 100 kcal</small>
    </div>`).join('')}</div>`);
  measure('Bread',a.e-b.e,x+' g Brot → '+veg);balance();
  markup('wdDiff',x?`<b>${x} g Brot durch ${x} g Gemüse ersetzt</b> · ${F(a.e-b.e,0)} kcal weniger bei gleichem Gewicht. Weil Vollkornbrot mehr Ballaststoffe pro Gramm liefert, sind es auch ${F(a.b-b.b)} g Ballaststoffe weniger. Die Proteinmenge pro 100 kcal ${b.ratio>=a.ratio?'steigt':'sinkt'}.`:'Beide Brotzeiten sind gleich. Bewege den Regler, um Brot durch Gemüse zu ersetzen.');
 }
 // Mengen und Voreinstellungen sind Beispiele, keine individuellen Ziele.
 const drinks={
  cola:['Coca-Cola Original Taste',42,330,'Coca-Cola','https://www.coca-cola.com/de/de/brands/brand-coca-cola'],
  milk:['Vollmilch 3,5 %',66,200,'Schwarzwaldmilch','https://www.schwarzwaldmilch.de/produkt/heimat-linie/haltbare-heimat-milch-35-1l-packung/'],
  mate:['Club-Mate Original',20,500,'Club-Mate','https://www.club-mate.de/produkte/'],
  orange:['Orangensaft',43,200,'Valensina Orange','https://www.valensina.de/produkt?id=11'],
  apple:['Apfelsaft',46,200,'Rauch Happy Day Apfel','https://www.rauch.cc/de/brands/happy-day/happy-day-100-apfel-68235'],
  beer:['Bier · Pils',40,500,'Bitburger Premium Pils','https://www.bitburger-international.com/en/our-brands/bitburger/our-products/bitburger-premium-pils'],
  coffee:['Cappuccino → Espresso',66,100],
  custom:['Eigenes Getränk',0,250]
 };
 const fiberPairs=[
  [60,38113,39608,'Weizen- und Dinkelvollkornbrötchen','Weizen- und Vollkornbrötchen'],
  [75,37919,37922,'Reis und Vollkornnudeln · trocken'],
  [75,37919,38917,'Reis und Bulgur · trocken'],
  [60,38113,38110,'Weizenbrötchen und Roggenvollkornbrot','Brötchen und Roggenbrot'],
  [125,46106,45895,'Linsen und Kichererbsen · abgetropft'],
  [125,45895,45370,'Kichererbsen und Kidneybohnen · abgetropft'],
  [125,41008,40096,'Rote Linsen und Kidneybohnen · gekocht'],
  [25,38435,38563,'Walnüsse und Mandeln'],
  [25,38221,38565,'Haselnüsse und Pistazien'],
  [150,38203,38211,'Gurke und Möhren · roh'],
  [150,38205,38192,'Tomaten und Brokkoli · roh']
 ];
 const measures=['Bread','Drink','Fiber'],savings={};
 let manual=false,expanded=false;
 const factor=()=>+$('wdFactor').value;
 const readNumber=el=>el.value===''||!el.validity.valid||!Number.isFinite(+el.value*3650)||+el.value<0?null:+el.value;
 const kcalText=n=>n===0?'0':Math.abs(n)<.5?'&lt; 1':F(Math.abs(n),0);
 const kg=(n,days)=>{if(!factor())return '';const v=Math.abs(n)*days/factor();return v===0?'0':v<.005?'&lt; 0,01':F(v,v>=1?1:2)};
 const diffText=n=>n===0?'gleich viele kcal':kcalText(n)+' kcal '+(n>0?'weniger':'mehr');
 function measure(key,n,label){
  savings[key]=n;
  $('wd'+key+'Label').textContent=label;
  markup('wd'+key+'Sum',n==null?'Eingabe?':(n!==0&&Math.abs(n)<.05?'&lt; 0,1':F(Math.abs(n),Number.isInteger(n)?0:1))+' kcal'+(n<0?'<br>mehr':''));
 }
 function balance(){
  const amounts=measures.filter(k=>$('wdUse'+k).checked).map(k=>savings[k]);
  const freq=+$('fxWeek').value||7;
  const daily=manual?readNumber($('wdOwn')):amounts.some(x=>x==null)?null:amounts.reduce((a,b)=>a+b,0)*(freq/7);
  if(window.foodBalance)window.foodBalance(daily);
  const title=daily==null?'Eingabe prüfen':daily===0?'0 kcal Änderung':diffText(daily);
  markup('wdDaily',title);markup('wdTiny',daily==null?title:title+' / Tag'+(factor()?`<small>Energieäquivalent · 30 Tage ≈ ${kg(daily,30)} kg ${factor()===7700?'Fettgewebe':'reines Fett'}</small>`:''));
  if(daily==null){
   markup('wdTotals','<p>Bitte gib einen gültigen, nicht negativen Wert ein.</p>');return
  }
  const heading=daily<0?'Zusätzliche Energie':daily>0?'Ersparnis':'Keine Änderung';
  const showKg=!!factor();
  markup('wdTotals',`<div class="wdHead">${heading} im Zeitraum</div>
    <div class="wdLedger${showKg?'':' kcalOnly'}"><span>Zeitraum</span><span>kcal</span>${showKg?'<span>≈ kg*</span>':''}
    ${[['Woche',7],['Monat',30],['Jahr',365]].map(([label,days])=>`<span>${label} <small>${days} T.</small></span><b>${kcalText(daily*days)}</b>${showKg?`<b>${kg(daily,days)}</b>`:''}`).join('')}</div>
    ${showKg?'<small>* Energieäquivalent in kg '+(factor()===7700?'Fettgewebe':'reines Fett')+'. Reiner Energievergleich, keine Gewichtsprognose.</small>':''}`);
 }
 function mode(own){
  manual=own;
  $('wdTinyTitle').textContent=own?'Eigener Wert':'Deine Bilanz';
  $('wdChecks').hidden=own;$('wdOwnPanel').hidden=!own;
  $('wdManual').setAttribute('aria-pressed',String(own));$('wdAuto').setAttribute('aria-pressed',String(!own));
  balance()
 }
 markup('wdDrink',Object.entries(drinks).map(([k,[name]])=>`<option value="${k}">${name}</option>`).join(''));
 markup('wdPair',fiberPairs.map(([,,,name,label],i)=>`<option value="${i}">${label||name.split(' · ')[0]}</option>`).join(''));
 function drink(){
  const key=$('wdDrink').value||'cola',[name,ref]=drinks[key],coffee=key==='coffee';
  const [,standard,,maker,url]=coffee?drinks.milk:drinks[key];
  const k=readNumber($('wdKcal')),m=readNumber($('wdMl')),n=k==null||k>900||m==null?null:m*k/100;
  const desc=coffee?'Milch':key==='custom'?'Getränk':name;
  $('wdMlLabel').textContent=coffee?'ml Milch pro Tag':'ml pro Tag';
  markup('wdOutput',n==null?'Prüfe die Menge und den Energiegehalt (0 bis 900 kcal je 100 ml).':`<strong>${kcalText(n)} kcal weniger pro Tag</strong>${F(m,Number.isInteger(m)?0:1)} ml ${desc} ${coffee?'weniger im Kaffee':'durch Wasser ersetzt'} · ${kcalText(n*7)} kcal weniger in sieben Tagen, wenn du täglich tauschst`);
  markup('wdDrinkSource',url?`Vorgabe · ${link(url,maker)} · ${standard} kcal je 100 ml. ${k!==ref?'Du rechnest mit einem eigenen Wert.':'Menge und Etikettwert sind anpassbar.'}`:'Trage den Energiegehalt vom Etikett ein.');
  measure('Drink',n,n==null?desc:F(m,Number.isInteger(m)?0:1)+' ml '+(coffee?'Milch im Kaffee':desc));balance()
 }
 function quality(){
  const [m,a,b,name]=fiberPairs[+$('wdPair').value||0];
  $('wdPairInfo').textContent=`${name} · je ${m} g.`;
  const pair=[find(a),find(b)],fiber=pair.map(f=>m*f.b/100),max=30;
  const diff=(pair[0].e-pair[1].e)*m/100;
  const shortName=f=>f.n.split(',')[0];
  const gain=fiber[1]-fiber[0],change=gain===0?'gleich viele Ballaststoffe':F(Math.abs(gain))+' g '+(gain>0?'mehr':'weniger')+' Ballaststoffe';
  markup('wdQuality',`<div class="wdPair">${pair.map((f,i)=>`<div class="wdMeal"><h3>${m} g ${f.n.replace('Dinkelvollkornbrötchen','Dinkel&shy;vollkorn&shy;brötchen').replace('Vollkornnudeln','Vollkorn&shy;nudeln')}</h3>
  <div><strong>${F(fiber[i])} g</strong> Ballaststoffe</div>
  ${bar(fiber[i],max,'#287562')}
  <div>${F(m*f.kh/100)} g verwertbare Kohlenhydrate</div><div>${F(m*f.e/100,0)} kcal</div></div>`).join('')}</div>
  <div class="wdAnswer"><b>${change}</b> und ${diffText(diff)} beim Wechsel von „${shortName(pair[0])}“ zu „${shortName(pair[1])}“. Die zweite Portion liefert ${F(fiber[1]/max*100,0)} % des Tagesrichtwerts.</div>`);
  measure('Fiber',diff,shortName(pair[0])+' → '+shortName(pair[1]));balance()
 }
 function examples(){
  const icons={
   bread:'<path fill="#d39851" d="M7 39V20C-5 3 48 3 36 20v19Z"/><path fill="#ffe1ad" d="M11 35V19C1 8 42 8 32 19v16Z"/><circle cx="34" cy="31" r="11" fill="#ca5433"/><path d="m34 25-7-5 7 1 4-6v6l6 1Z" fill="#246449"/>',
   coffee:'<path d="M32 19q17-3 7 9l-8 2" stroke="#996130" fill="none" stroke-width="3"/><path d="M6 17h30q1 20-15 20T6 17" fill="#cd874d"/><ellipse cx="21" cy="17" rx="15" ry="5" fill="#784730"/><ellipse cx="21" cy="17" rx="9" ry="3" fill="#fff1d2"/><path d="M5 38h34M16 10q5-3 1-7m8 7q4-3 0-7" fill="none" stroke-linecap="round" stroke="#35715f" stroke-width="2.4"/>',
   cola:'<path d="M9 5h30l-4 38H13Z" fill="#c6e0e0"/><path d="M12 14h24l-3 26H15Z" fill="#743b29"/><path d="m15 13 7-2 2 7-7 2zm11 4 6 1-1 6-6-1Z" fill="#d6b092"/><circle cx="20" cy="28" r="2" fill="#f3c796"/><circle cx="28" cy="33" r="1.6" fill="#f3c796"/>'
  };
  const milk=drinks.milk[1],cola=drinks.cola[1];
  const cases=[
   ['bread',1,'Halbe Brotmenge','60 g Roggenvollkornbrot durch 60 g Tomaten ersetzen',(find(38110).e-find(38205).e)*.6],
   ['coffee',1,'Ein Cappuccino weniger','Espresso statt Cappuccino mit 100 ml Vollmilch',milk],
   ['coffee',2,'Zwei Cappuccinos weniger','Je 100 ml Vollmilch weglassen, ohne Zucker gerechnet',2*milk],
   ['cola',2,'Zwei Gläser Cola weniger','Je 200 ml Coca-Cola durch Wasser ersetzen',4*cola]
  ];
  const max=Math.max(...cases.map(c=>c[4]));
  const equivalent=(n,days)=>factor()?`≈ ${kg(n,days)} kg`:`${kcalText(n*days)} kcal`;
  markup('wdScenarios',cases.map(([icon,count,label,detail,n])=>`<div class="wdScenario">
    <div class="wdSceneTitle"><div aria-hidden="true">${(`<svg viewBox="0 0 48 48">${icons[icon]}</svg>`).repeat(count)}</div>
    <div><b>${label}</b><small>${detail}</small></div></div>
    <div class="wdSceneBar"><b>${kcalText(n)} kcal weniger pro Tag</b>${bar(n,max,'#23745b')}<div><span>30 Tage <b>${equivalent(n,30)}</b></span><span>Jahr <b>${equivalent(n,365)}</b></span></div></div>
   </div>`).join(''));
  markup('wdScale',factor()?`<b>Die kg sind keine Abnehmprognose.</b> Sie zeigen, wie viel ${factor()===7700?'Fettgewebe':'reines Fett'} rechnerisch dieselbe Energie enthält. Der Körper passt seinen Verbrauch an.`:'Die Balken vergleichen die tägliche Energiedifferenz. In der Wochenbilanz kannst du die Anzeige ändern.')
 }
 // GI-Mittelwerte aus Atkinson 2008 und Sydney 2022. Portionen in Gramm für die BLS-Rechnung.
 const items=[
  [38147,36,'Apfel · roh',150,'essbarer Anteil'],
  [45895,37,'Kichererbsen · Dose',125,'abgetropft'],
  [38263,39,'Vollmilch',250,'gewogen'],
  [45370,40,'Kidneybohnen · Dose',125,'abgetropft'],
  [37922,48,'Vollkornspaghetti · gekocht',75,'Nudeln trocken'],
  [37914,55,'Haferbrei · aus Flocken',60,'Flocken trocken'],
  [37919,73,'Weißer Reis · gekocht',75,'Reis trocken']
 ];
 let selected=items.length-1;
 const portion=$('wdPortion');
 function load(){
  const [id,gi,name,,kind]=items[selected],g=+portion.value,kh=find(id).kh*g/100,gl=gi*kh/100,maxGL=100;
  $('wdItem').textContent=g+' g '+(kind.endsWith('trocken')?kind:name.split(' · ')[0]+' · '+kind);
  portion.setAttribute('aria-valuetext',g+' Gramm '+kind);
  markup('wdMath',`<div class="wdResult"><b>GI ${gi}</b><strong>GL ≈ ${F(gl)}</strong></div>
   <div>${F(kh,2)} g verwertbare Kohlenhydrate × GI ${gi} ÷ 100</div>
   <div class="wdDose"><span>${g} g</span>${bar(gl,maxGL,'#287562')}<b>GL ${F(gl)}</b>
   <span>${F(g/2,g%2?1:0)} g</span>${bar(gl/2,maxGL,'#287562')}<b>GL ${F(gl/2)}</b></div>
   <p>Die halbe Portion hat rechnerisch die halbe GL. Der GI bleibt gleich.</p>
   <small>Alle GL-Balken zeigen dieselbe Skala von 0 bis ${maxGL}. Das Skalenende ist kein Zielwert. Beim Lebensmittelwechsel startet der Regler mit einer Beispielportion.</small>
   <small>Gerechnet mit ${F(find(id).kh,2)} g Kohlenhydraten pro 100 g · ${link(src(find(id)),find(id).n)}. Gerundete Anzeige.</small>`);
 }
 function chooseGI(i){
  selected=i;$('giSelect').value=i;
  items.forEach((_,j)=>$('wdIndex'+j).setAttribute('aria-pressed',String(i===j)));
  portion.max=2*items[i][3];portion.value=items[i][3];load()
 }
 markup('giSelect',items.map(([,gi,name],i)=>`<option value="${i}">${name} · GI ${gi}</option>`).join(''));
 $('giSelect').onchange=()=>chooseGI(+$('giSelect').value);
 markup('wdIndex',items.map(([,gi,name],i)=>`<button id="wdIndex${i}" type="button"><span>${name}</span>${bar(gi,100,gi<=55?'#23745b':gi<70?'#ad7517':'#aa472c')}<b>${gi}</b></button>`).join(''));
 items.forEach((_,i)=>$('wdIndex'+i).onclick=()=>chooseGI(i));
 chooseGI(selected);
 $('wdReset').onclick=()=>{$('wdProtein').value=37935;$('wdVeg').value=38205;$('wdSwap').value=60;compare()};
 $('wdControls').oninput=compare;portion.oninput=load;$('wdPair').onchange=quality;
 $('wdDrink').onchange=()=>{
  const [,k,m]=drinks[$('wdDrink').value];
  $('wdMl').value=m;$('wdKcal').value=k;drink()
 };
 $('wdKcal').oninput=$('wdMl').oninput=drink;
 $('wdManual').onclick=()=>mode(true);$('wdAuto').onclick=()=>mode(false);
 $('wdFactor').onchange=()=>{balance();examples()};
 $('wdOwn').oninput=balance;$('fxWeek').onchange=balance;
 measures.forEach(key=>$('wdUse'+key).onchange=balance);
 $('wdBudgetBody').onkeydown=event=>{
  if(event.key==='Escape'&&expanded){$('wdFold').click();$('wdFold').focus()}
 };
 $('wdFold').onclick=()=>{
  expanded=!expanded;
  $('wdFold').setAttribute('aria-expanded',String(expanded));
  $('wdChevron').textContent=expanded?'−':'＋'
 };
 // Alle Zutaten für je eine Person. Gramm pro Milliliter als Näherung für das Küchenvolumen.
 const dayFoods={
  white:['Weißbrot',.42,272],butter:['Butter',.911,747],gouda:['Gouda',1,find(38277).e],
  pasta:['Nudeln',.55,146],pesto:['Pesto',1,542],choc:['Vollmilchschokolade',1.3,555],
  salami:['Rindersalami',1,find(43597).e],oats:['Haferflocken',.34,find(37914).e],skyr:['Skyr',1,find(38683).e],
  banana:['Banane',150/240,79],almond:['Mandeln',.46,find(38563).e],apple:['Apfel',109/240,find(38147).e],
  potato:['Kartoffeln',.59,71],beans:['Kidneybohnen',.79,find(40096).e],pepper:['Paprika',.51,find(37929).e],
  oil:['Rapsöl',.92,find(38746).e],curd:['Magerquark',1,find(38285).e],rye:['Roggenvollkornbrot',1/1.7,find(38110).e],carrot:['Möhren',.54,find(38211).e]
 };
 const dailyNeed=(.047*70-.01452*40+3.21)*239*1.5;
 const dayNames=['Frühstück','Mittag','Snack','Abend'];
 function portionDay(parts,drink=0,drinkName=''){
  let grams=0,ml=0,food=0;
  const labels=Object.entries(parts).map(([key,m])=>{
   const [label,density,kcal100]=dayFoods[key];
   grams+=m;ml+=m/density;food+=m*kcal100/100;
   return m+' g '+label
  });
  return {grams,ml,food,drink,kcal:food+drink,labels:labels.join(', '),drinkName}
 }
 const days=[
  [portionDay({white:105,butter:10,gouda:30},drinks.milk[1],'Cappuccino mit 100 ml Vollmilch'),
   portionDay({pasta:245,pesto:40},drinks.cola[1]*3.3,'330 ml Cola'),
   portionDay({choc:40}),portionDay({white:110,salami:45,gouda:35,butter:5})],
  [portionDay({oats:70,skyr:175,banana:130,almond:15},0,'Wasser'),
   portionDay({potato:310,beans:150,pepper:130,oil:20,curd:110},0,'Wasser'),
   portionDay({apple:120,almond:28}),portionDay({rye:160,curd:180,carrot:130,pepper:90,oil:15})]
 ];
 const dayTotals=days.map(side=>Object.fromEntries(['grams','ml','food','drink','kcal'].map(key=>[key,side.reduce((n,r)=>n+r[key],0)])));
 const dayPhotos=[
  ['tag','Links Käse- und Salamibrote, Pestonudeln und Schokolade. Rechts Hafer mit Banane, Kartoffeln mit Bohnen, Quarkbrote mit Gemüse, Apfel und Mandeln.'],
  ['fruehstueck','Zwei Glasschüsseln mit Käsebrot links und Haferflocken, Skyr, Banane und Mandeln rechts.'],
  ['mittag','Links eine teilweise mit Pestonudeln gefüllte Glasschüssel. Rechts eine volle Schüssel mit Kartoffeln, Kidneybohnen, Paprika und Quark.'],
  ['snack','Links ein Stück Vollmilchschokolade, rechts ein Apfel mit Mandeln auf gleich großen Tellern.'],
  ['abend','Zwei Weißbrote mit Salami und Käse links, drei Vollkornbrote mit Quark, Möhren und Paprika rechts.']
 ];
 function dayView(index){
  const rows=index===0?dayTotals:days.map(side=>side[index-1]);
  const titles=[['Weißbrot & Co.','Vollkorn & Gemüse'],['Käsebrot','Hafer & Skyr'],['Nudeln & Pesto','Kartoffeln & Bohnen'],['Schokolade','Apfel & Mandeln'],['Salamibrot','Quark & Gemüse']][index];
  const unit=v=>v<1000?F(Math.round(v/10)*10,0)+' ml':F(v/1000)+' l';
  const pair=fn=>'<div class="daySides">'+rows.map(fn).join('')+'</div>';
  for(let j=0;j<=4;j++)$('dayView'+j).setAttribute('aria-pressed',String(index===j));
  const [file,alt]=dayPhotos[index],src=homeURL.href+'portionen-'+file+'.webp';
  const maxMl=Math.max(...rows.map(r=>r.ml));
  markup('dayFigure',`<div class="dayClaim"><b>Je ${F(rows[0].kcal,0)} kcal</b> · rechts etwa <b>${F(rows[1].ml/rows[0].ml)}-mal</b> so viel Volumen</div>`+
   pair((r,j)=>`<div><span>${titles[j]}</span></div>`)+
   `<a class="dayPhoto" href="${src}" target="_blank" rel="noopener" title="Bild in voller Größe öffnen">
     <img src="${src}" alt="${alt}" width="1536" height="1024" loading="lazy" decoding="async" onerror="this.parentElement.hidden=true">
     <span>Vergrößern ↗</span></a>`+
   pair(r=>`<div><strong>≈ ${unit(r.ml)}</strong>
    <span class="dayGauge" aria-hidden="true"><i style="width:${100*r.ml/maxMl}%"></i></span>
    <b>${F(r.grams,0)} g Essen</b><small>${F(r.food/r.grams,2)} kcal/g</small><small>${F(r.drink,0)} kcal aus Getränken</small></div>`));
  markup('dayMeals',dayNames.map((name,i)=>index && index!==i+1 ? '' : `<div class="dayLabel">${name} · je ${F(days[0][i].kcal,0)} kcal</div><div class="dayPair">${days.map(side=>`<div>${side[i].labels}${side[i].drinkName?'<b>+ '+side[i].drinkName+'</b>':''}</div>`).join('')}</div>`).join(''));
 }
 markup('dayNeed',`<b>Beispiel für eine Frau mit 70 kg · rund ${F(dailyNeed,0)} kcal am Tag</b><br>40 Jahre, überwiegend sitzend · ${F(dailyNeed/1.5,0)} kcal in Ruhe × Aktivitätsfaktor 1,5. Beide Beispiele decken diesen geschätzten Tagesbedarf.`);
 markup('dayTabs',['Ganzer Tag',...dayNames].map((name,i)=>`<button type="button" id="dayView${i}">${name}</button>`).join(''));
 for(let i=0;i<=4;i++)$('dayView'+i).onclick=()=>dayView(i);
 dayView(0);
 function snapshot(){
  return {manual,expanded,day:[0,1,2,3,4].find(i=>$('dayView'+i).getAttribute('aria-pressed')==='true')};
 }
 function open(){
  const saved=window.foodReturn?.weight;
  if(saved){
   chooseGI(+$('giSelect').value);
   portion.value=window.foodReturn.form.wdPortion;
   mode(saved.manual);
   if(saved.expanded!==expanded)$('wdFold').click();
   dayView(saved.day??0);
  }
  compare();drink();quality();load();examples();
 }
 return {open,snapshot,plate,drinks,fiberPairs,days,dayTotals,dailyNeed}

})();

$('quellen').insertAdjacentHTML('beforeend','<div class="panel padded article"><h2>Weitere Rechenbeispiele</h2><p>Die <a href="#visualisierungen">Visualisierungen</a> nutzen die Portions-, Rezept- und Umweltdaten dieser Website. Auf der <a href="#abnehmen">Seite zur Gewichtsabnahme</a> findest du die Leitlinie und Übersichtsarbeiten.</p></div>');


// Der Einstieg nutzt dieselben Portionen und aktuellen Preise wie die Rezeptansicht.
const homeDishes={
 spaghetti:{
  base:'Vollkornspaghetti mit Tomaten, Möhren und Pilzen. Röste die Pilze kräftig an und lass die Sauce langsam einkochen.',
  foods:['Rinderhack','Linsen (trocken)|Gouda','Sojagranulat (trocken)'],
  finding:'Mit Sojagranulat enthält die Bolognese ähnlich viel Eiweiß wie mit Rinderhack und deutlich mehr Ballaststoffe.',
  care:'Für Gouda braucht es Milchvieh. Mit Sojagranulat und ohne Käse kommt die Bolognese ganz ohne tierische Zutaten aus.',
  work:'Bei Dosentomaten können Anbau und Verarbeitung in verschiedenen Ländern liegen. Der Abfüllort sagt wenig über die Löhne der Erntekräfte aus.',
  idea:'Probiere beim nächsten Mal eine Linsenbolognese mit gebratenen Pilzen und frischem Basilikum.'
 },
 curry:{
  base:'Reis mit Tomaten und Spinat. Röste Ingwer und Curry kurz in Öl an. Erdnussmus macht die Sauce cremig.',
  foods:['Hähnchenbrust','Ei (ca. 2 Eier)','Naturtofu'],
  finding:'Das Hähnchencurry liefert am meisten Eiweiß. Pro Rezeptportion kommen mit dem Tofu gut 2 g Ballaststoffe hinzu. Für das Currypulver fehlt der Wert in allen drei Varianten.',
  care:'Beim Eiercurry verrät der Stempel auf dem Ei, wo und wie die Hennen gehalten wurden. Über ihre Gesundheit sagt er wenig aus.',
  work:'Beim Reis können Angaben zur Erzeugergemeinschaft und zu den vereinbarten Preisen helfen, die Bedingungen vor Ort einzuschätzen.',
  idea:'Gib knusprig gebratene Tofuwürfel erst kurz vor dem Servieren ins Curry.'
 },
 burger:{
  base:'Geröstetes Brötchen, Salat, Tomaten, Zwiebeln, Senf und knusprige Kartoffelspalten. Brate den Bratling kräftig an.',
  foods:['Rinderhack','Kichererbsen|Haferflocken|Gouda','Sojagranulat (trocken)|Haferflocken|Erdnussmus'],
  finding:'Der Soja-Hafer-Burger liefert fast so viel Eiweiß wie der Rindfleischburger. Die meisten Ballaststoffe enthält der Kichererbsenburger.',
  care:'Der Kichererbsenburger enthält noch Käse. Wer auch auf Milchprodukte verzichten möchte, kann den Soja-Hafer-Bratling probieren.',
  work:'Bei Salat und Tomaten zählen auch Lohn und Unterkunft der Saisonkräfte. Der Ladenpreis verrät beides nicht.',
  idea:'Zerdrücke Kichererbsen mit Haferflocken und etwas Wasser. Forme einen flachen Bratling und brate ihn knusprig.'
 },
 grill:{
  base:'Ofenkartoffeln und Brokkoli mit Pfefferpilzen. Brate die Pilze mit Zwiebeln an und würze die Sauce mit Senf und frisch gemahlenem Pfeffer.',
  foods:['Rindersteak','Halloumi','Seitan'],
  finding:'Der Grillteller mit Seitan liefert fast so viel Eiweiß wie der mit Rind. Er enthält hier auch am meisten Salz.',
  care:'Für Halloumi werden Schafe, Ziegen oder Kühe gehalten. Beim Einkauf lohnt sich die Frage nach Weidegang und Haltung.',
  work:'Auch bei heimischem Gemüse zählen Erntelohn, Arbeitszeiten und Arbeitsschutz. Die Herkunft allein gibt darüber keine Auskunft.',
  idea:'Grille dünne Scheiben Seitan kurz bei starker Hitze. Serviere sie mit Pfefferpilzen und knusprigen Kartoffeln.'
 },
 bowl:{
  base:'Reis, Gurke, Möhre, Mais und Erbsen. Rühre aus Erdnussmus, frischem Ingwer und warmem Wasser ein cremiges Dressing an.',
  foods:['Lachs','Ei (ca. 2 Eier)','Tofu'],
  finding:'Mit Tofu liefert die Reisschale fast so viel Eiweiß wie mit Lachs. Der Vergleich zeigt die langkettigen Omega-3-Fettsäuren des Lachses nicht.',
  care:'Bei Zuchtlachs spielen Besatzdichte und Fischgesundheit eine Rolle, beim Omelett die Haltung der Legehennen.',
  work:'Wo Wasser knapp ist, kann die Bewässerung von Reisfeldern die Wasserversorgung der Menschen vor Ort beeinträchtigen.',
  idea:'Kombiniere warmen Reis mit kross gebratenem Tofu, knackiger Gurke und Ingwer-Erdnuss-Dressing.'
 }
};
let homeChoice='spaghetti';
function showHomeDish(slug){
 const d=menus.find(x=>x.slug===slug), tips=homeDishes[slug];
 const portions=[2,0,1].map(i=>plan(d,d.variants[i]));
 const diets=[slug==='bowl'?'Mit Fisch':'Mit Fleisch','Vegetarisch','Vegan'];
 const custom=portions.some(o=>o.fs.some(f=>personal(f.id)));
 homeChoice=slug;
 $('homeTabs').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.dish===slug)));
 const columns=portions.map(({v},i)=>{
  const labels=tips.foods[i].split('|');
  const amounts=v[1].map(([,g],j)=>`${g} g ${labels[j]}`).join(', ');
  return `<th scope="col" id="homeDiet${i}">${diets[i]}<span>${amounts}</span></th>`
 }).join('');
 const rows=[['cost','Zutatenpreis',2,' €'],['p','Eiweiß',1,' g'],['b','Ballaststoffe',1,' g'],['s','Salz',2,' g'],['f','Gesättigte Fette',1,' g'],['c','Treibhausgase · kg CO₂e (Teilbilanz)',2,'']].map(([key,title,n,unit])=>{
  const max=Math.max(...portions.map(o=>o.parts[key]));
  return `<tbody><tr><th id="homeMetric${key}" scope="rowgroup" colspan="3">${title}</th></tr><tr>${portions.map((o,i)=>{
   const value=o.parts[key];
   return `<td headers="homeMetric${key} homeDiet${i}">${o.miss[key]?.length&&key!=='c'?'≈ ':''}${F(value,n)}${unit}${dailyPart(key,value,o.miss[key]?.length)}<span aria-hidden="true"><i style="width:${max?100*value/max:0}%"></i></span></td>`
  }).join('')}</tr></tbody>`
 }).join('');
 const gapNames=k=>new Intl.ListFormat('de').format([...new Set(portions.flatMap(o=>o.miss[k].map(f=>f.id===22?'Currypulver':short(f).split(',')[0])))]);
 const missing=gapNames('b');
 const cents=portions.map(o=>Math.round(o.parts.cost*100));
 const cheapest=diets.filter((_,i)=>cents[i]===Math.min(...cents));
 const savings=Math.max(...cents)-Math.min(...cents);
 const costText=!savings?'Alle drei Varianten kosten gleich viel.':`Am günstigsten${cheapest.length===1?' ist die Variante „'+cheapest[0]+'“':' sind die Varianten „'+cheapest.join('“ und „')+'“'}. Der Preisunterschied zur teuersten Variante beträgt ${F(savings/100,2)} €.`;
 markup('homeResult',`<h3>${d.title}</h3><p>${tips.base}</p>
  <table class="homeTable" aria-label="${d.title} pro Portion"><thead><tr>${columns}</tr></thead>${rows}</table>${dayKey()}
  <p class="homeFinding">${tips.finding} ${costText}</p>
  <p class="homeNote">Oben stehen die Zutaten, die sich ändern. Die Balken lassen sich zeilenweise vergleichen.<br>
  ${custom?'Deine Preise und Schätzwerte':'Geschätzte Preise'} für Deutschland (Dezember 2026). ${['grill','burger','spaghetti'].includes(slug)?'Für die vegetarische Variante Käse mit mikrobiellem Lab wählen. ':''}
  Treibhausgase bis zur Supermarktkasse, teils geschätzt. Ohne ${gapNames('c')}. ${missing?'Bei den Ballaststoffen fehlen Angaben zu '+missing+'. ':''}<a href="#quellen">Quellen und Rechenwege</a></p>`);
 $('homeRecipe').href='#gerichte/'+d.slug;
 $('homeRecipe').textContent='Rezept und Mengen für '+d.name;
 const reduction=100*(1-portions[2].parts.c/portions[0].parts.c);
 const comparable=matchingGaps([portions[2],portions[0]],'c');
 markup('homeNotes',`<h3>${d.title}</h3>
  <dl class="homeList">
   <dt><a href="#einstieg/kapitel/umwelt">Umwelt</a></dt><dd>${comparable?`Bei den erfassten Zutaten verursacht die vegane Variante rund ${F(Math.abs(reduction),0)} % ${reduction>=0?'weniger':'mehr'} Treibhausgase als die mit ${slug==='bowl'?'Fisch':'Fleisch'}.`:'Für den Tausch fehlen Klimawerte.'} ${gapNames('c')?'In der Klimabilanz fehlen '+gapNames('c')+'.':''} ${climateWater(portions)||'Bei den erfassten Zutaten gibt es hier keinen gegenläufigen Unterschied beim Wasserfußabdruck.'} <a href="#gerichte/${slug}">Umweltwerte zum Rezept</a></dd>
   <dt><a href="#gesellschaft">Tierwohl</a></dt><dd>${tips.care}</dd>
   <dt><a href="#gesellschaft">Arbeit und Herkunft</a></dt><dd>${tips.work}</dd>
   <dt><a href="#preise">Einkauf</a></dt><dd>Die Rechnung berücksichtigt nur die verwendeten Mengen. Mit dem Preis pro Kilo oder Liter kannst du die Kosten an deinen Einkauf anpassen.</dd>
  </dl><p class="homeVegan"><strong>Zum Ausprobieren</strong> · ${tips.idea}</p>`);
}
markup('impactDish',opt(Object.fromEntries(menus.map(m=>[m.slug,m.name])),homeChoice));
$('impactDish').onchange=()=>showHomeDish($('impactDish').value);
markup('homeTabs',Object.keys(homeDishes).map(key=>`<button type="button" data-dish="${key}" aria-controls="homeResult homeNotes">${menus.find(d=>d.slug===key).name}</button>`).join(''));
$('homeTabs').onclick=e=>{if(e.target.dataset.dish)showHomeDish(e.target.dataset.dish)};



window.pageReady=id=>{
 if(id==='einstieg'){showHomeDish(homeChoice);return}
 if(id==='visualisierungen')explorer.open();if(id==='abnehmen')weightPage.open();
 if(id==='preise')openPrices();
 if(id==='teller')refreshMealPrices();
 if(id==='start'){portionInputs();rankP()}
 if(id==='atlas'){
   updatePriceMetrics();
   if(window.foodReturn?.atlas){
    ({sort,desc,page,spot}=window.foodReturn.atlas);
    switchTab(window.foodReturn.atlas.tab)
   }else if(foodLocation.hash==='#atlas/preise'){$('scope').value='price';sort='priceProtein';desc=false;page=1;switchTab('table')}
   else refresh()
 }
 if(id==='portionen')openProfile();
 if(id==='tausch')swap();
 if(window.foodReturn){
  const key=({mix:'aa',tausch:'swap',umwelt:'eco'})[id];
  if(key){
   for(let i=0;i<2;i++)$(key+'U'+i).textContent=find($(key+'Sel'+i).value).unit;
   savePair(key,false);
  }
  if(id==='mix')mix();
  if(id==='umwelt'){eco();chain();french();season()}
  if(id==='gesellschaft')journey();
 }
 if(!window.foodReturn&&['mix','tausch','portionen','vergleich'].includes(id))applyTransfer(id);
 if(id==='gerichte')ongoingDish();if(id==='fleisch')openCut();
 if(id==='ernaehrung'){
  const preset=location.search&&new URLSearchParams(location.search).get('von')==='gesundheit/grundlagen';
  const values=preset&&!window.foodReturn?['health','base','100']:null;
  if(values)['hGroup','hSet','hBase'].forEach((key,i)=>$(key).value=values[i]);
  heat();
 }
 if(id==='gesellschaft'){[0,1].forEach(i=>$('eur'+i).value=rateOf($('budget'+i).value));budget()}redraw(id)};
window.redrawFood=redraw;
let resizeTimer;
window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>redraw(foodLocation.hash.slice(1).split('/')[0]||'einstieg'),120)});
const tryNext={
 kochbuch:['Zwei Sojasaucen können ähnlich aussehen. Wie groß ist der Unterschied auf deinem Teller?','Etiketten vergleichen','#etikett'],
 etikett:['Vergleiche beim Sesam-Ingwer-Tofu, wie viel Salz die Sauce zur ganzen Mahlzeit beiträgt.','Zum Rezept','#kochbuch/sesam'],
 start:['Wechsle von „Balance“ zu „Herz & Blutdruck“. Welche Zutat rückt nach vorn?','Profile vergleichen','@profiles'],
 abnehmen:['Wähle ein Getränk und trage deine übliche Menge ein. Wie viel ändert sich durch den Wechsel zu Wasser?','Getränk auswählen','#abnehmen/getraenk'],
 visualisierungen:['Welche Zutaten liefern viel Eiweiß für wenig Geld? Ändere die Portionsgröße und beobachte die Preise.','Preis und Eiweiß vergleichen','#visualisierungen/preis-protein'],
 ernaehrung:['Vergleiche zwei Brotbeläge. Wie viel Salz und gesättigte Fette liefert jeder davon?','Brotbeläge vergleichen','#visualisierungen/belag'],
 mix:['Verschiebe das Verhältnis von Bulgur und Linsen. Wann ist der kürzeste Balken am längsten?','Mischung ändern','#visualisierungen/proteinmix'],
 tausch:['Teste „Hack & Tofu“ mit derselben Menge auf beiden Seiten. Was passiert mit Preis und Klimabilanz?','Tausch auswählen','@swapChoices'],
 umwelt:['Welches Gemüse wird in diesem Monat aus Deutschland angeboten?','Saisonkalender öffnen','#umwelt/kalender'],
 gesellschaft:['Vergleiche zwei Zutaten nach ihren Kosten pro Portion und pro 10 g Eiweiß.','Preise vergleichen','#gesellschaft/budgetInputs'],
 gesundheit:['Wie viel Salz steckt schon im Gericht, bevor du nachsalzt? Verändere die Menge einer Zutat.','Salzquellen entdecken','#visualisierungen/salz'],
 gerichte:['Stelle die Bezugsmenge auf 600 kcal. Welche Variante liefert dann am meisten Eiweiß?','Bezugsmenge wählen','@dishBasis'],
 fleisch:['Wähle Lachs und vergleiche die Angaben für 100 g roh und 100 g gegart.','Zubereitung wählen','@cutFood'],
 atlas:['Suche „Tofu“ und öffne einen Eintrag. Wie viel Calcium ist für dieses Produkt angegeben?','Lebensmittel suchen','@query'],
 vergleich:['Stelle den Regler auf 25 g Eiweiß. Wie groß fallen die drei Portionen aus?','Proteinziel ändern','@target'],
 portionen:['Vergleiche die Hauptzutaten erst pro Portion und dann bei gleicher Eiweißmenge.','Gleich viel Eiweiß vergleichen','#vergleich'],
 teller:['Halbiere die Menge einer Zutat. Wie ändern sich Preis, Eiweiß und Salz?','Mahlzeit anpassen','@items'],
 preise:['Suche eine Zutat und trage den Grundpreis deiner Packung ein. Was kostet jetzt eine Portion?','Preis nachschlagen','@priceQuery'],
 einkauf:['Vergleiche eine Tomate aus dem Freiland mit einer aus dem beheizten Gewächshaus.','Anbau und Saison ansehen','#umwelt/kalender'],
 quellen:['Suche ein Lebensmittel und öffne seinen Namen. Woher stammen die Nährwerte und der Klimawert?','Belege nachschlagen','#atlas']
};
for(const [id,[prompt,label,to]] of Object.entries(tryNext)){
 const control=to.startsWith('@')?`<button type="button" class="link" data-jump="${to.slice(1)}">${label} ↑</button>`:`<a href="${to}">${label} →</a>`;
 $(id).insertAdjacentHTML('beforeend',`<div class="pageTry"><div><h2>Zum Ausprobieren</h2><p>${prompt}</p></div>${control}</div>`)
}
choose('[data-jump]',e=>{
 const target=$(e.currentTarget.dataset.jump);
 const control=target.matches('input,select,button')?target:target.querySelector('input')||target.querySelector('select,button')||$('ingredient');
 control.focus({preventScroll:true});control.scrollIntoView({block:'center'})
},'click');
const memoryMarkup=`<div class="rememberBox"><label><input type="checkbox" autocomplete="off" data-remember> Mengen und Preise in diesem Browser merken</label>
 <small>Für eigene Preise, Portionen im Finder, deine Mahlzeit und Zutatenpaare. <span data-memory-state role="status"></span></small></div>`;
for(const id of ['portions','items','priceList','dishPrices','budgetResult','ecoFields','swapInputs','aaInputs']){
 if(id==='aaInputs')$('aaResult').insertAdjacentHTML('afterend',memoryMarkup);
 else if(id==='items')$('addMeal').insertAdjacentHTML('afterend',memoryMarkup);
 else if(id==='priceList')$('priceMore').insertAdjacentHTML('afterend',memoryMarkup);
 else if(id==='swapInputs')$('swapAnnual').insertAdjacentHTML('afterend',memoryMarkup);
 else if(id==='ecoFields'||id==='budgetResult')$(id==='ecoFields'?'ecoPair':'budgetResult').insertAdjacentHTML('afterend',memoryMarkup);
 else $(id).insertAdjacentHTML('beforebegin',memoryMarkup)
}
choose('[data-remember]',e=>toggleMemory(e.target.checked));
memoryReady=true;memoryUI();
{
const external={
 labelEU:['EU · Zutatenliste und Zuckerangabe (Art. 18, 32 und Anhang I)','https://eur-lex.europa.eu/legal-content/DE/TXT/PDF/?uri=CELEX%3A32011R1169'],
 position:['DGE · Einordnung der US-Empfehlungen (2026)', 'https://www.dge.de/presse/meldungen/2026/neue-ernaehrungsempfehlungen-der-usa-einordnung-der-dge/'],
 usreview:['USA · Bewertung der Studienlage, Kapitel Protein', 'https://www.realfood.gov/documents/Scientific%20Report_508.pdf#page=57'],
 heartreview:['DGE · Übersichtsarbeit zu Herz-Kreislauf-Erkrankungen (2025)', 'https://pubmed.ncbi.nlm.nih.gov/40802072/'],
 efsa:['EFSA · Mittlerer Bedarf und Referenzwert','https://www.efsa.europa.eu/en/efsajournal/pub/2557'],
 dri:['USA und Kanada · Referenzwerte (EAR und RDA)','https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/dietary-reference-intakes/tables/reference-values-macronutrients.html'],
 usbase:['USA · Wissenschaftlicher Hintergrund zur Leitlinie','https://www.realfood.gov/documents/Scientific%20Report%20Appendices_FINAL_1.28.26.pdf#page=349'],
 nordic:['Nordische Empfehlungen · Protein, Tabelle 11 (2023)','https://pub.norden.org/nord2023-003/recommendations.html'],
 ahrq:['AHRQ · Systematische Übersicht zum Bedarf (2024)','https://www.ncbi.nlm.nih.gov/books/NBK614621/'],
 methods:['Metaanalyse · Zwei Messmethoden im Vergleich (2025)','https://pubmed.ncbi.nlm.nih.gov/40914512/'],
 isotope:['Stoffwechselstudie · Junge Erwachsene (2026)','https://pubmed.ncbi.nlm.nih.gov/42727777/'],
 muscle:['Metaanalyse · Fettfreie Masse mit und ohne Training oder Diät','https://pmc.ncbi.nlm.nih.gov/articles/PMC7231581/'],
 lifting:['Metaanalyse · Protein und Krafttraining','https://pubmed.ncbi.nlm.nih.gov/28698222/'],
 hunger:['Metaanalyse · Kurzfristige und längerfristige Sättigung','https://pubmed.ncbi.nlm.nih.gov/32768415/'],
 dge:['DGE · Empfehlungen für Erwachsene','https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/dge-empfehlungen/'],
 mri:['MRI · BLS 4.0, Lebensmittelwerte (2025, CC BY 4.0)','https://blsdb.de/download'],
 milk:['DGE · Pflanzliche Milchalternativen','https://www.dge.de/gesunde-ernaehrung/faq/pflanzliche-milchalternativen/'],
 vegan:['DGE · Vegane Ernährung und Nährstoffe','https://www.dge.de/gesunde-ernaehrung/faq/faqs-vegane-ernaehrung/'],
 hygiene:['BfR · Lebensmittel kühlen','https://www.bfr.bund.de/fragen-und-antworten/thema/korrektes-kuehlen-von-lebensmitteln-im-privathaushalt/'],
 protein:['DGE · Protein, Fragen 5–7','https://www.dge.de/gesunde-ernaehrung/faq/ausgewaehlte-fragen-und-antworten-zu-protein-und-unentbehrlichen-aminosaeuren/'],
 sport:['DGE · Protein im Sport','https://www.dge.de/presse/meldungen/2020/positionspapier-zur-proteinzufuhr-im-sport/'],
 us:['US-Ernährungsempfehlungen 2025–2030, S. 3','https://www.realfood.gov/documents/DGA.pdf#page=3'],
 glp:['US-Fachgesellschaften · GLP-1 und Ernährung (2025)','https://pmc.ncbi.nlm.nih.gov/articles/PMC12612741/'],
 espen:['ESPEN · Adipositasmedikation, Tabelle und Fußnote (2026)','https://www.espen.org/images/files/ESPEN-Fact-Sheets/ESPEN-Fact-Sheet-Nutritional-risk-OMM.pdf'],
 study:['Metaanalyse · Protein bei Energiereduktion (2026)','https://pubmed.ncbi.nlm.nih.gov/43119536/'],
 exercise:['Metaanalyse · Krafttraining und Abnehmen (2025)','https://pubmed.ncbi.nlm.nih.gov/40909191/'],
 kidney:['KDIGO · Nierenkrankheit, Kap. 3.3 (2024)','https://kdigo.org/wp-content/uploads/2024/03/KDIGO-2024-CKD-Guideline.pdf'],
 water:['DGE · Wasser und Getränke','https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/dge-empfehlungen/am-besten-wasser-trinken/'],
 sugar:['WHO · Freie Zucker','https://www.who.int/news-room/fact-sheets/detail/healthy-diet'],
 obesity:['AWMF · S3-Leitlinie Adipositas, S. 142','https://register.awmf.org/assets/guidelines/050-001l_S3_Praevention-Therapie-Adipositas_2024-10.pdf#page=142'],
 cordio:['CORDIOPREV · Randomisierte Studie bei KHK (2022)','https://pubmed.ncbi.nlm.nih.gov/35525255/'],
 salts:['DGE · Speisesalz','https://www.dge.de/gesunde-ernaehrung/faq/speisesalz/'],
 hypo:['diabinfo · Unterzuckerung','https://www.diabinfo.de/leben/info-ecke/haeufige-fragen/im-notfall.html'],
 maintenance:['Übersichtsarbeit · Hunger nach Gewichtsabnahme','https://pubmed.ncbi.nlm.nih.gov/24070803/'],
 emaGlp:['EMA · Warnhinweise am Beispiel von Semaglutid','https://www.ema.europa.eu/en/documents/product-information/wegovy-epar-product-information_en.pdf'],
 giValues:['GI-Tabelle · Atkinson et al. (2008)','https://pmc.ncbi.nlm.nih.gov/articles/PMC2584181/'],
 giMath:['Universität Sydney · GI und GL','https://glycemicindex.com/faqs/'],
 giCans:['Universität Sydney · Hülsenfrüchte','https://glycemicindex.com/2022/01/legumes/'],
 fiberGoal:['DGE · Ballaststoffe','https://www.dge.de/gesunde-ernaehrung/faq/ausgewaehlte-fragen-und-antworten-zu-ballaststoffen/'],
 density:['DGE · Energiedichte','https://www.dge.de/wissenschaft/fachinformationen/niedrige-energiedichte-bei-lebensmitteln/'],
 energyNeed:['DGE · Energiebedarf','https://www.dge.de/gesunde-ernaehrung/faq/energiezufuhr/'],
 tissue:['Hall · Energiegehalt und Gewichtsänderung (2008)','https://pmc.ncbi.nlm.nih.gov/articles/PMC2376744/'],
 hall:['Hall et al. · Gewichtsdynamik, Lancet (2011)','https://pubmed.ncbi.nlm.nih.gov/21872751/'],
 nih:['NIH · Body Weight Planner','https://www.niddk.nih.gov/health-information/weight-management/body-weight-planner/'],
 salt:['Cochrane · Salz und Blutdruck, 34 Studien','https://www.cochrane.org/evidence/CD004937_modest-salt-reduction-lowers-blood-pressure-all-ethnic-groups-all-levels-blood-pressure-without'],
 eatingWindow:['Cochrane · Intervallfasten bei Übergewicht oder Adipositas (2026)','https://pubmed.ncbi.nlm.nih.gov/41692034/'],
 menus:['Dicken et al. · Zwei Speisepläne im Alltag (2025)','https://www.nature.com/articles/s41591-025-03842-0'],
 folic:['Gesund ins Leben · Folsäure, Jod, DHA und Eisen','https://www.gesund-ins-leben.de/fuer-familien/fit-durch-die-schwangerschaft/folsaeure-jod-und-co'],
 geriatrics:['Deutsche Gesellschaft für Geriatrie · Mangelernährung','https://www.dggeriatrie.de/images/Dokumente/251209-dgg-mangelernaehrung.pdf'],
 soya:['Metaanalyse · Soja und Hormone bei Männern','https://pubmed.ncbi.nlm.nih.gov/33383165/'],
 time:['Liu et al. · Essenszeitfenster (2022)','https://pubmed.ncbi.nlm.nih.gov/35443107/'],
 process:['Hall et al. · Verarbeitungsgrad (2019)','https://pubmed.ncbi.nlm.nih.gov/31105044/'],
 sweet:['WHO · Süßungsmittel (2023)','https://www.who.int/news/item/15-05-2023-who-advises-not-to-use-non-sugar-sweeteners-for-weight-control-in-newly-released-guideline'],
 gluten:['DGE · Zöliakie','https://www.dge.de/presse/meldungen/2024/essen-und-trinken-bei-zoeliakie/'],
 pregnancy:['DGE · Schwangerschaft und Stillzeit','https://www.dge.de/gesunde-ernaehrung/gezielte-ernaehrung/ernaehrung-in-schwangerschaft-und-stillzeit/'],
 child:['Gesund ins Leben · Hunger und Sättigung','https://www.gesund-ins-leben.de/fuer-fachkreise/ernaehrung-und-bewegung-fuer-kleinkinder/handlungsempfehlungen/essen-lernen/beachtung-von-hunger-und-saettigung/'],
 diabetes:['diabinfo · Ernährung bei Typ-2-Diabetes','https://www.diabinfo.de/leben/typ-2-diabetes/behandlung/ernaehrung.html'],
 liver:['EASL, EASD und EASO · Leitlinie zur metabolischen Fettleber (2024)','https://easlcampus.eu/sites/default/files/2024-08/EASL_CPGs_management_of_MASLD.pdf#page=37'],
 fatQuality:['IQWiG · Herz, LDL und Fettqualität','https://www.gesundheitsinformation.de/was-kann-ich-selbst-fuer-herz-und-gefaesse-tun.html'],
 wbae:['WBAE · Nachhaltigere Ernährung (2020)','https://doi.org/10.12767/buel.vi230.308'],
 cows:['EFSA · Wohlergehen von Milchkühen (2023)','https://www.efsa.europa.eu/de/plain-language-summary/welfare-dairy-cows'],
 amr:['WHO · Antibiotikaresistenzen','https://www.who.int/news-room/fact-sheets/detail/antimicrobial-resistance'],
 health:['WHO · One Health (2026)','https://www.who.int/news-room/fact-sheets/detail/one-health'],
 ifeu:['ifeu · Umweltbilanz, Deutschland (2020)','https://www.ifeu.de/publikation/oekologische-fussabdruecke-von-lebensmitteln-und-gerichtenin-deutschland'],
 fr:['ADEME · AGRIBALYSE, Frankreich','https://agribalyse.ademe.fr/'],
 project:['Foodie · Belege und Rechenwege','https://github.com/bummsgeordy/Foodie/blob/main/QUELLEN.md']
};
const renderers={},sourceList={}, intro={}, norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ß','ss');
const fxLink=(id,t)=>`<a href="#${id}">${t} <span aria-hidden="true">→</span></a>`;
const grid=(cards)=>`<div class="fxGrid">${cards.map(([h,p])=>`<article class="fxCard"><h3>${h}</h3><p>${p}</p></article>`).join('')}</div>`;
const optsFx=(id,title,items,sel=0)=>`<label>${title}<select id="${id}">${items.map((s,i)=>`<option value="${i}" ${sel===i?'selected':''}>${s}</option>`).join('')}</select></label>`;
const inputFx=(id,title,v,min,max,step=1)=>`<label>${title}<input type="number" id="${id}" value="${v}" min="${min}" max="${max}" step="${step}" inputmode="${step===1?'numeric':'decimal'}" autocomplete="off"></label>`;
const ix=id=>+$(id).value;
const money=x=>F(x,2)+' €', fmt=x=>F(x,Number.isInteger(x)?0:1);
const nameFx=([id,m])=>`${fmt(m)} ${find(id).unit} ${find(id).n}`;
const totalFx=(list,k)=>list.some(([id])=>find(id)[k]==null&&k!=='cost')?null:list.reduce((s,[id,m])=>s+m*(k==='cost'?rateOf(id)/1000:find(id)[k]/100),0);
const foodLine=l=>l.map(nameFx).join(' · ');
const stats=l=>['e','p','b','cost'].map((k,i)=>{let v=totalFx(l,k);return v==null?'offen':F(v,[0,1,1,2][i])+[' kcal',' g Eiweiß',' g Ballaststoffe',' €'][i]}).join(' · ');
const matrix=(headers,rows)=>`<div class="fxScroll" tabindex="0" role="region" aria-label="Vergleichstabelle"><table class="fxTable"><thead><tr>${headers.map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map((x,i)=>i?`<td data-label="${headers[i]}">${x}</td>`:`<th scope="row">${x}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const pageFx=(id,title,answer,content,src,next,draw)=>{
 const el=document.createElement('section');el.id=id;el.hidden=true;el.className='fxPage';
 $('contentStart').append(el);
 intro[id]=answer;sourceList[id]=src;
 el.innerHTML=`<div class="eyebrow">${pageIndex.get(id).group[1]}</div><h1>${title}</h1><p class="oneLine">${answer}</p>${content}<div class="pageTry"><h2>Zum Ausprobieren</h2>${fxLink(...next)}</div>`;
 if(draw){renderers[id]=draw;el.addEventListener('input',e=>{if(!e.target.closest('#swapBasket'))draw()})}
};
const outFx=id=>`<div id="${id}" class="fxOut" aria-live="polite"></div>`;
const directions=[['alltag','Was kann ich jetzt schnell essen?','Unterwegs, bei der Arbeit oder zu Hause'],['einstieg/kapitel/ernaehrung','Grundlagen der Ernährung','Grundlagen für den Alltag'],['klein/bolognese','Wie esse ich weniger Fleisch?','Mit der halben Menge anfangen'],['abnehmen','Wie bleibe ich beim Abnehmen satt?','Mehr Volumen auf dem Teller'],['bedarf','Bekomme ich genug Eiweiß?','Orientierung für deine Situation'],['budget','Wie geht es günstiger?','Vom Kassenbon bis zum Rest'],['umwelt','Was entlastet die Umwelt?','Klima, Wasser und Fläche'],['wirkung','Was ist gut belegt?','Studien und ihre Aussagekraft']];
$('fxEntry').innerHTML=`<h2>Was möchtest du heute verändern?</h2><div class="fxChoices">${directions.map(([id,label,desc],i)=>`<a href="#${id}" class="fxChoice"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="${[sitePages[1][3],'M3 19h6v-6h6V7h6M16 3h5v5','M4 8h16l-4-4M20 16H4l4 4',sitePages[4][3],'M4 20V9m8 11V4m8 16v-7','M21 7H3v13h18ZM3 7l14-4v4M21 12h-6v4h6',sitePages[5][3],sitePages[2][3]][i]}"/></svg><strong>${label}</strong><small>${desc} →</small></a>`).join('')}</div><div class="fxQuick">${fxLink('start','Zutaten finden')}${fxLink('gerichte','Rezeptideen')}${fxLink('visualisierungen','Visualisierungen')}</div><p class="fine">Im Zutatenfinder startet „Balance“ mit mehreren Kriterien. Ein Schwerpunkt verändert die Reihenfolge. Was dir bei Gesundheit, Umwelt, Genuss und Preis wichtig ist, entscheidest du.</p>`;
const scenes=['Arbeit ohne Kühlschrank','Tankstelle','Bahnhof & Bäckerei','Supermarkt ohne Küche','Büro mit Kühlschrank','Kantine','Lieferdienst','Keine Lust zu kochen','Nur fünf Minuten'];
const plate=[
 ['Brotzeit mit Erdnussmus',[[38110,120],[38559,30],[38147,150],[38211,100]],'Brot zu Hause mit Erdnussmus bestreichen und zusammenklappen. Apfel und Möhre gründlich waschen und im Ganzen mitnehmen. Beachte die Lagerhinweise zum Erdnussmus.',[0,2,3,7,8],true,true,5],
 ['Knusprig und handlich',[[39608,80],[38563,25],[38147,150]],'Dazu Wasser. Falls es kein Vollkornbrötchen gibt, nimm ein einfaches Brötchen. Die Werte ändern sich dann.',[0,1,2,3,5,8],true,true,2],
 ['Kleine Pause',[[38113,65],[38435,25],[38147,130]],'Brötchen, eine kleine Handvoll Walnüsse und ein Apfel. Für mehr Hunger eine zweite Portion Brot dazunehmen.',[0,1,2,3,8],true,true,2],
 ['Brötchen und Skyr',[[39608,80],[38683,200],[38147,150]],'Skyr gekühlt kaufen und direkt essen. An einen Löffel denken.',[1,2,3,4,8],false,false,3],
 ['Bunte Pause',[[45895,125],[38205,150],[39608,80],[38435,20]],'Tomaten gründlich waschen. Kleine Dose mit Ringverschluss erst vor Ort öffnen, abgießen und mit den Tomaten essen. Gabel und ggf. Schüssel einpacken.',[0,3,4,7,8],true,false,5],
 ['Hummusbrötchen',[[39608,90],[43318,50],[38203,100],[37929,75]],'Hummus aus der Kühlung direkt aufstreichen. Gurke und Paprika gründlich waschen und dazu essen.',[2,3,4,5,6,7,8],false,false,5],
 ['Hafer, Soja und Apfel',[[37914,60],[38240,200],[38147,120],[38435,20]],'Joghurtalternative bis zum Essen kühlen, Haferflocken einrühren. Den Apfel dazu essen.',[3,4,7,8],false,false,4],
 ['Kartoffeln, Quark und Rohkost',[[38587,300],[38285,180],[38203,120],[37929,100],[38746,8]],'Pellkartoffeln und Quark wählen. Die Kartoffelmenge gilt vor dem Garen. Ein Teil der Beilage kann auch Gemüse sein.',[5,6],false,false,2],
 ['Linsen und Reis',[[41008,180],[37919,65],[38205,120],[38433,100],[38746,10]],'Dal mit Reis und Gemüse bestellen. Der Reis ist hier vor dem Kochen gewogen. Saucen und Öl verändern die Bilanz.',[5,6,7],false,false,15],
 ['Reis-Bowl mit Tofu',[[37919,75],[37935,130],[38211,100],[38203,100],[38559,20]],'Reis mit Gemüse und Tofu bestellen, Erdnusssauce dazu. Reisgewicht trocken. Nach tierischen Zutaten in der Sauce fragen.',[5,6],false,false,2],
 ['Schnelle Gemüsepfanne',[[37935,150],[38557,150],[38211,80],[38746,10],[38110,80]],'Tofu anbraten. TK-Erbsen und Möhren nach Packungshinweis durchgaren. Brot dazu essen.',[7],false,false,15],
 ['Soja, Brot und Obst',[[38581,200],[38110,100],[38147,150],[38563,20]],'Eine ungekühlt haltbare Einzelpackung Sojadrink erst zum Essen öffnen. Brot, Apfel und Mandeln dazu.',[0,1,2,3,4,7,8],true,true,2]
];
const conditions=['Ohne Kühlung','Ohne Besteck','Bis 5 Minuten'];
pageFx('alltag','Was kann ich jetzt essen?','Für eine Mahlzeit unterwegs ist oft entscheidend, wie viel Zeit du hast und ob du etwas kühlen kannst. Wähle deine Situation und sieh dir Ideen mit Mengen und Preisen an.',`
<div class="scenePicker">${optsFx('fxScene','Was passt gerade?',scenes)}
<details id="sceneSettings" open><summary id="sceneSummary">Ernährungsweise und Filter</summary>
${optsFx('fxDiet','Ernährungsweise',['Alle','Vegetarisch','Vegan'])}
<div class="fxCheck">${conditions.map((t,i)=>`<label><input id="fxCheck${i}" type="checkbox"> ${t}</label>`).join('')}</div>
<button id="fxClear" type="button">Filter zurücksetzen</button></details></div>
${outFx('fxPlates')}
<p class="fine">Die Minuten meinen die Handgriffe, ohne Warte- oder Lieferzeit. Schätzpreise für verbrauchte Zutaten im Supermarkt. Vor Ort können Preise abweichen. Beispiele für Erwachsene. Prüfe Allergene, Zutaten und Kühlung auf der Packung. Brot und Brötchen können tierische Zutaten enthalten. Restaurantportionen sind Modellrezepte.</p>
<figure id="sceneArt"><img src="${homeURL.href}brotzeit.webp" loading="lazy" width="1050" height="700" alt="Brot mit Erdnussmus, Apfel, Möhre und Wasser am Schreibtisch"><figcaption>Brotzeit für die Arbeit · KI-Illustration</figcaption></figure>`,'dge hygiene mri',['klein','Ein vertrautes Gericht verändern'],()=>{
 const s=ix('fxScene'),diet=ix('fxDiet'),checked=conditions.map((_,i)=>$('fxCheck'+i).checked);
 const available=plate.filter(([,l,,at])=>at.includes(s)&&(!diet||l.every(([id])=>!find(id).animal||diet===1&&[38683,38285].includes(id))));
 const supports=([,,,,cold,tools,min])=>[cold,tools,min<=5];
 const compatible=row=>supports(row).every((v,i)=>!checked[i]||v);
 const chosen=available.filter(item=>compatible(item));
 const labels=conditions.filter((_,i)=>checked[i]);
 if(diet)labels.unshift($('fxDiet').selectedOptions[0].textContent);
 $('sceneSummary').textContent=labels.length?'Filter · '+labels.join(' · '):'Ernährungsweise und Filter';
 $('sceneArt').hidden=!chosen.includes(plate[0]);
 const cards=items=>grid(items.map(([t,l,how])=>[t,`${foodLine(l)}<br><br>${how}<strong class="fxResult">${stats(l)} · Schätzpreis</strong>${fxLink('preise/'+l[0][0],'Preisbeispiel zur ersten Zutat')}`]));
 if(chosen.length){
  $('fxPlates').innerHTML=cards(chosen.slice(0,3))+(chosen.length>3?`<details><summary>Weitere Ideen (${chosen.length-3})</summary>${cards(chosen.slice(3))}</details>`:'');
 }else{
  const blocked=conditions.map((name,i)=>({name,i})).filter(({i})=>checked[i]&&available.every(row=>!supports(row)[i]));
  $('fxPlates').innerHTML=`<div class="fxNotice"><p>Für „${scenes[s]}“ fehlt eine Idee mit ${blocked.map(o=>'„'+o.name+'“').join(' und ')}. Ändere einen Filter oder wähle eine andere Situation.</p><div class="fxControls">${blocked.map(({name,i})=>`<button data-remove-filter="${i}">„${name}“ entfernen</button>`).join('')}</div></div>`;
 }
});
$('fxPlates').onclick=e=>{
 const i=e.target.dataset.removeFilter;
 if(i==null)return;
 $('fxCheck'+i).checked=false;renderers.alltag();$('sceneSummary').focus();
};
$('fxClear').onclick=()=>{$('fxDiet').value=0;for(let i=0;i<3;i++)$('fxCheck'+i).checked=false;renderers.alltag()};
const unitFx={e:['Energie','kcal',0],p:['Eiweiß','g',1],b:['Ballaststoffe','g',1],s:['Salz','g',2],f:['Gesättigte Fette','g',1],cost:['Zutatenpreis','€',2],c:['Klimaanteil','kg CO₂e',2],ca:['Calcium','mg',0],b12:['Vitamin B₁₂','µg',2],b2:['Vitamin B₂','mg',2],iod:['Iodid','µg',1],fe:['Eisen','mg',2],zn:['Zink','mg',1],epa:['EPA','mg',1],dha:['DHA','mg',1],ala:['ALA','g',3],vd:['Vitamin D','µg',1]};
// Der kurze Blick und die vollständige Tabelle greifen auf dieselben Zellen zu.
const expandedComparisons=new Set();
document.addEventListener('click',event=>{
 const button=event.target.closest('button[data-values]');
 if(!button)return;
 const box=button.closest('.limitValues');
 const expanded=button.getAttribute('aria-expanded')!=='true';
 button.setAttribute('aria-expanded',String(expanded));
 button.textContent=expanded?'Kurzvergleich':'Alle Werte';
 const key=button.dataset.values;
 if(key)expanded?expandedComparisons.add(key):expandedComparisons.delete(key);
 const scroller=box.querySelector('.flow,.scroll');
 if(scroller)scroller.scrollLeft=0;
 if(box.id==='table'&&!expanded&&box.querySelector('th.detailColumn[aria-sort]:not([aria-sort="none"])')){
  sort='';page=1;refresh();
 }
});
function fxCompare(a,b,keys,id,basis="Je Portion",focus=['p','b','cost']){
 const expanded=expandedComparisons.has(id);
 const visible=keys.filter(k=>focus.includes(k));
 const quick=visible.length>=2?visible:keys.slice(0,3);
 return `<div class="limitValues"><div class="readBar"><strong>${basis}</strong><button type="button" class="moreValues" data-values="${id}" aria-controls="${id}" aria-expanded="${expanded}">${expanded?'Kurzvergleich':'Alle Werte'}</button></div><div class="fxRows" id="${id}"><div><b>Wert</b><b>Bisher</b><b>Variante</b><b>Änderung</b></div>${keys.map(k=>{
 const [title,u,d]=unitFx[k], x=a[k],y=b[k], valid=x!=null&&y!=null,delta=valid?+(y-x).toFixed(d):0;
 const tone=delta?'fxDifference':'';
 const cell=n=>n==null?'offen':n>0&&n<.5*10**-d?'&lt; '+F(10**-d,d):F(n,d);
 return `<div class="${quick.includes(k)?'':'detailRow'}"><span>${title}<small>${u}</small></span>${[x,y].map(n=>`<span>${cell(n)}<i style="width:${valid&&Math.max(x,y)>0?100*n/Math.max(x,y):0}%"></i></span>`).join('')}<b class="${tone}">${valid?(delta>0?'+':'')+F(delta,d):'–'}</b></div>`}).join('')}</div><small>Balken gelten je Zeile. Plus heißt mehr, Minus heißt weniger. Foodie berechnet die Differenz vor dem Runden. Ob eine Menge zu dir passt, hängt von deinem Bedarf ab.</small></div>`
}
const little=[
 ['Spaghetti Bolognese',menus.find(x=>x.slug==='spaghetti').base,[41981,110],[38236,45]],
 ['Brotbelag wechseln',[[38110,100],[38203,70]],[38277,30],[43318,30]],
 ['Reis und Linsen',[[37929,150],[38201,40],[38746,8]],[37919,80],[38575,80]],
 ['Tofu im Curry',menus.find(x=>x.slug==='curry').base,[38867,120],[37935,120]]
];
// Startseite und Tauschregler verwenden dieselbe Mischung und dieselben Preise.
const swapSlugs=['bolognese','brot','reis','curry'];
const gram=m=>m.toLocaleString('de-DE',{maximumFractionDigits:2})+' g';
const product=id=>({22:'Currypulver',37922:'Vollkornspaghetti, trocken',38277:'Gouda',38867:'Hähnchenbrust, roh',46102:'Dosentomaten'})[id]||find(id).n;
const swapNames={38236:'trockenes Sojagranulat',41981:'Rinderhack',38867:'Hähnchenbrust',37935:'Naturtofu',38575:'trockene Linsen',37919:'trockener Reis'};
const amounts=rows=>rows.map(([id,m])=>gram(m)+' '+(swapNames[id]||product(id))).join(' und ');
const changeText=(delta,unit)=>{
 const size=Math.abs(delta);
 if(size<1e-9)return 'unverändert';
 if(size<.005)return unit==='€'?'Preisunterschied unter 1 Cent':'Unterschied unter 0,01 '+unit;
 return F(size,2)+' '+unit+' '+(delta<0?(unit==='€'?'gespart':'weniger'):'mehr');
};
function mixture(i,t){
 const [,base,a,b]=little[i];
 const changed=[[a[0],+(a[1]*(1-t)).toFixed(2)],[b[0],+(b[1]*t).toFixed(2)]].filter(([,m])=>m>0);
 const prev=[a,...base],now=[...changed,...base];
 // Beim Brotbelag stammen beide Faktoren aus derselben französischen Bilanz.
 const fr=isSpreadPair(a[0],b[0]);
 const env=[a,b].map(([id])=>fr?footprintFR[id]:find(id));
 const missing=[a,b].filter((_,j)=>t>0&&env[j]?.c==null).map(([id])=>product(id));
 const emissions=[a,b].map(([,g],j)=>env[j]?.c==null?null:g*env[j].c/1000);
 // Identische Zutaten fallen aus der Differenz heraus.
 const climate=!t?0:missing.length?null:t*(emissions[1]-emissions[0]);
 const parts=rows=>Object.fromEntries(['p','e','b','f','s','ca','cost'].map(k=>[k,totalFx(rows,k)]));
 return {prev,now,changed,missing,climate,fr,env,emissions,x:parts(prev),y:parts(now)};
}
function climateNote(m,w=1){
 if(m.climate==null)return 'Für '+m.missing.join(' und ')+' fehlt ein Klimawert. Ob der Tausch Emissionen spart, bleibt offen.';
 return 'Klimamodell für den Tausch · '+changeText(m.climate*w,'kg CO₂e')+(m.fr?' (AGRIBALYSE, Frankreich)':' (ifeu, Deutschland)');
}
function climateSource(m){
 if(!m.fr)return 'ifeu · Klimawerte bis zur Supermarktkasse, teils mit Ersatzwerten.';
 return 'ADEME · AGRIBALYSE 3.2, Frankreich. '+m.env.map(a=>`<a href="https://agribalyse.ademe.fr/app/aliments/${a.code}">${a.name}</a> ${F(a.c,2)} kg CO₂e/kg`).join(' · ')+'. Der Wasserwert gewichtet den Verbrauch nach der örtlichen Wasserknappheit. Er lässt sich nicht als Literzahl ablesen.';
}
// Nur die Küchenmengen ins Linkziel übernehmen, auch beim Öffnen in einem neuen Tab.
function kitchenURL(key,people,t){
 const url=urlOf('#'+key);
 url.searchParams.set('portionen',people);
 if(t!=null)url.searchParams.set('tausch',Math.round(t*100));
 return url.href;
}
const kitchenCount=()=>{
 const count=new URL(location.href).searchParams.get('portionen');
 return /^[1-6]$/.test(count)?Number(count):null;
};
// Der Vergleich behält seine 15 Standardrezepte.
window.foodRecipe=d=>{
 const entry=window.foodReturn?.recipe||{people:kitchenCount()};
 const variant=new URL(location.href).searchParams.get('variante');
 if(!window.foodReturn?.recipe&&entry.people&&/^[012]$/.test(variant))return {...entry,variant:Number(variant),basis:'portion'};
 const value=new URL(location.href).searchParams.get('tausch');
 if(!entry.people||!['curry','spaghetti'].includes(d.slug)||!/^\d{1,3}$/.test(value)||+value>100||+value%5)return window.foodReturn?.recipe;
 const t=Number(value)/100;
 const i=d.slug==='curry'?3:0;
 if(!i&&(t===0||t===1))return {...entry,variant:entry.variant??(t?1:2)};
 const rows=mixture(i,t).changed;
 const step=[t<1?d.variants[2][2]:'',t>0?d.variants[1][2]:''].filter(Boolean).join(' ');
 const label=rows.map(([id,m])=>F(m,2).replace(/,00$/,'')+' g '+({38867:'Hähnchen',37935:'Tofu',41981:'Hack',38236:'Sojagranulat'})[id]).join(' + ');
 const extra=['Deine Wahl · '+label,rows,step];
 extra.standard=t>=.5?1:2;
 return {...entry,variant:entry.variant??3,extra};
};
const spreads=new Map();
let previousSpread;
window.foodBread=(cfg,reset)=>{
 const from=new URL(location.href).searchParams.get('von');
 const preset=from==='umwelt/wasser'||from==='alltag/rezepte';
 if(cfg[33])spreads.set(previousSpread,cfg[33]);
 previousSpread=preset;
 const saved=spreads.get(preset);
 if(!reset&&saved)cfg[33]={...saved};
 else if(preset)cfg[33]={a:'38277',b:'43318',m:'30',unit:'mass'};
 else delete cfg[33];
};
function setupBasket(root,id){
 root.innerHTML=`<div class="basketHead"><h3>Einkaufsliste</h3><select id="${id}" aria-label="Anzahl der Portionen">${[1,2,3,4,5,6].map(n=>`<option value="${n}">${n} ${n===1?'Portion':'Portionen'}</option>`).join('')}</select></div><p class="fine"><b>Schon zu Hause?</b> Hake ab, wovon du genug hast. Die Häkchen gelten für alle Rezeptlisten bis zum Neuladen.</p><div class="basketRows"></div>`;
 const select=$(id),list=root.querySelector('.basketRows');
 connectBasket(list);
 let rows,lastCount;
 function update(){
  const n=Number(select.value);
  const next=$(id==='swapCount'?'klein':'quickNext').querySelector(id==='swapCount'?'.pageTry a':'a');
  if(next?.hasAttribute('href')){
   const url=new URL(next.href);
   if(url.searchParams.has('portionen')){url.searchParams.set('portionen',n);next.href=url.href}
  }
  lastCount=n;
  list.innerHTML=rows.map(([food,m])=>`<label><input type="checkbox" autocomplete="off" data-food="${food}" ${pantry.has(food)?'checked':''}><span>${product(food)}</span><b>${gram(m*n)}</b></label>`).join('');
 }
 select.onchange=update;
 return data=>{
  const same=JSON.stringify(data)===JSON.stringify(rows);
  rows=data;
  if(!same||lastCount!==Number(select.value))update();
 };
}
const quickList=setupBasket($('quickBasket'),'quickCount');
const choices=[[0,'Bolognese','30–40 Min.'],[3,'Curry','25–35 Min.'],[1,'Brotzeit','Ohne Kochen'],[4,'Unterwegs','5 Min.']];
let quickIndex=0,quickRatio=.5;
$('mealChoices').innerHTML=choices.map(([i,label])=>`<button type="button" data-choice="${i}">${label}</button>`).join('');
function selectPath(learn){
 const part=learn?'wissen':'ausprobieren';
 if(foodLocation.hash==='#einstieg/'+part)showPath(learn);
 else foodLocation.hash='einstieg/'+part;
}
function showPath(learn){
 $('learn').hidden=!learn;
 $('practice').hidden=learn;
 for(const a of document.querySelectorAll('.ways a'))a.hidden=a.getAttribute('aria-controls')===(learn?'learn':'practice');
}
function cookTip(i,t){
 const original=t<1,plant=t>0;
 return [
  [plant?'Sojagranulat nach Packungsangabe einweichen, abgießen und anrösten.':'',original?'Hack vollständig durchbraten, mindestens zwei Minuten bei mindestens 70 °C an allen Stellen.':'','Zwiebel, Möhre und Pilze klein würfeln und mitbraten. Mit Tomaten einkochen, salzen und mit Spaghetti und Basilikum servieren.'],
  [plant?'Hummus auf das Brot streichen.':'',original?'Mit Gouda belegen.':'','Gurkenscheiben darauflegen und nach Geschmack pfeffern.'],
  [plant&&original?'Reis und Linsen je nach Garzeit getrennt kochen.':plant?'Linsen nach Packungsangabe garen.':'Reis kochen.','Zwiebel und Paprika in Öl anbraten und untermischen.'],
  ['Reis kochen.',plant?'Tofu trocken tupfen, grob zupfen und knusprig braten.':'',original?'Hähnchen separat vorbereiten und überall mindestens zwei Minuten auf mindestens 70 °C erhitzen.':'','Zwiebel, Ingwer und Curry in Öl anschwitzen. Tomaten, Erdnussmus und Spinat zugeben und garen.',original?'Hähnchen unterheben.':'',plant?'Tofu zum Schluss dazugeben.':'']
 ][i].filter(Boolean).join(' ');
}
// Alle Balken einer Zeile haben denselben Nullpunkt und Maßstab.
// Die unveränderten Zutaten sind hier wie bei der Klimadifferenz ausgeklammert.
function swapChart(i,m,ratio){
 const [,,a,b]=little[i], steps=[0,.5,1], labels=['Bisher','Hälfte','Ganz'];
 const cell=(t,html)=>`<span class="${t===ratio?'chosen':''}">${html}</span>`;
 function row(key,label,values,environment=false){
  if(values.some(v=>v==null))return '';
  const [x,y]=values,max=Math.max(x,y);
  const bars=steps.map(t=>{
   const value=x*(1-t)+y*t;
   return cell(t,`<i><b style="width:${max?100*value/max:0}%"></b></i>`);
  }).join('');
  const trend=y>x?'mehr als bisher':y<x?'weniger als bisher':'gleich viel wie bisher';
  return `<div class="swapLine${environment?' eco':''}" data-metric="${key}" role="img" aria-label="${label} · Bei halbem und ganzem Tausch ${trend}."><span>${label}</span>${bars}</div>`;
 }
 const keys=i===0?['b','p','f']:i===3?['b','p','ca','f']:['b','p','f','ca'];
 return `<h3>Was verändert sich?</h3>
  <div class="swapLine swapHeader"><span>Nährstoffe</span>${steps.map((t,j)=>cell(t,labels[j])).join('')}</div>
  ${keys.map(k=>row(k,unitFx[k][0],[totalFx([a],k),totalFx([b],k)])).join('')}
  <div class="ecoHeader">Umwelt</div>
  ${row('climate','Treibhausgase',m.emissions,true)}
  ${m.fr?row('water','Wasserknappheit',[a,b].map(([,g],j)=>g*m.env[j].water/1000),true):''}
  <p class="chartKey">Nur die getauschten Zutaten zählen. Innerhalb einer Zeile bedeutet ein längerer Balken mehr vom jeweiligen Nährstoff oder eine höhere Umweltbelastung.</p>`;
}
const swapIdeas={
 0:['das Rinderhack','des Rinderhacks','Sojagranulat','Die Sauce liefert mehr Ballaststoffe und weniger gesättigte Fette. Der Eiweißgehalt bleibt fast gleich.'],
 3:['die Hähnchenbrust','der Hähnchenbrust','Naturtofu','Dieser Tofu liefert Ballaststoffe und mehr Calcium, aber weniger Eiweiß als Hähnchen. Auch die Menge an gesättigten Fetten steigt leicht.'],
 1:['den Gouda','des Goudas','Hummus','Hummus liefert mehr Ballaststoffe, aber weniger gesättigte Fette, Calcium und Eiweiß.']
};
function quickDraw(){
 const i=quickIndex,travel=i===4;
 for(const b of $('mealChoices').children)b.setAttribute('aria-pressed',String(+b.dataset.choice===i));
 $('quickLevels').hidden=travel;
 $('quickVisual').hidden=travel;
 Array.from($('quickLevels').children).forEach((btn,j)=>btn.setAttribute('aria-pressed',String(quickRatio===(j+1)/2)));
 $('quickTime').textContent=choices.find(([id])=>id===i)[2];
 $('quickTitle').textContent=travel?'Brotzeit zum Mitnehmen':['Spaghetti Bolognese','Gurkenbrot mit Hummus','','Tomaten-Spinat-Curry'][i];
 if(travel){
  $('quickVisual').replaceChildren();
  const [,rows,tip]=plate[0];
  $('quickText').innerHTML='<p>Vollkornbrot mit Erdnussmus, Apfel und Möhren. Für unterwegs eignet sich ein Mus, das laut Etikett ungekühlt haltbar ist.</p><p class="fxNotice">In fünf Minuten eingepackt. Bei einer Erdnussallergie ist dieses Beispiel ungeeignet.</p>';
  $('quickCook').textContent=tip;
  const climate=rows.every(([id])=>find(id).c!=null)?F(rows.reduce((v,[id,m])=>v+find(id).c*m/1000,0),2)+' kg CO₂e':'offen';
  $('quickMetrics').innerHTML=stats(rows)+'<p>Klima bis zur Kasse · '+climate+' (Modell mit Ersatzwerten).</p>';
  $('quickNext').innerHTML=fxLink('alltag','Weitere Ideen für unterwegs');
  quickList(rows);
  return;
 }
 const m=mixture(i,quickRatio),{prev,changed,x,y}=m;
 const [whole,part,substitute,nutrients]=swapIdeas[i];
 const effect=m.climate==null?climateNote(m):m.climate>=0?'Die Emissionen sinken bei diesem Tausch nicht.':m.fr?'Im französischen Modell sinken die Emissionen, während die Belastung knapper Wasservorräte steigt.':'Bei der Herstellung entstehen weniger Treibhausgase.';
 $('quickText').innerHTML=`<p>Ersetze <strong>${quickRatio===1?whole+' komplett':'die Hälfte '+part}</strong> durch <strong>${substitute}</strong>.</p><p>${nutrients} ${effect}</p>`;
 $('quickVisual').innerHTML=swapChart(i,m,quickRatio);
 $('quickCook').textContent=cookTip(i,quickRatio);
 $('quickMetrics').innerHTML=`<p>Pro Portion verwendest du statt ${amounts(prev.slice(0,1))} <strong>${amounts(changed)}</strong>. Die Tabelle zeigt das ganze Gericht.</p>`+fxCompare(x,y,['p','b','s','f','ca','e'],'quickValues')+`<p>${climateNote(m)}</p><small>${climateSource(m)} Nur veränderte Zutaten zählen für die Differenz. ${y.b==null?'Für Currypulver fehlen Ballaststoffangaben. Die Menge bleibt gleich, deshalb lässt sich der Unterschied trotzdem zeigen. ':''}Differenzen aus ungerundeten Werten. ${fxLink('quellen','Quellen und Rechenwege')}</small>`;
 $('quickNext').innerHTML='<a>Anteil genauer einstellen →</a>';
 $('quickNext').firstChild.href=kitchenURL('klein/'+swapSlugs[i]+(quickRatio===1?'-ganz':''),$('quickCount').value);
 quickList(m.now);
}
function chooseQuick(i){
 quickIndex=i;
 $('quickDetails').open=false;
 $('quickRecipe').open=false;
 quickDraw();
}
$('mealChoices').onclick=e=>{if(e.target.dataset.choice!=null)chooseQuick(+e.target.dataset.choice)};
Array.from($('quickLevels').children).forEach((btn,j)=>btn.onclick=()=>{quickRatio=(j+1)/2;quickDraw()});
for(const btn of document.querySelectorAll('.toDish'))btn.onclick=()=>{
 selectPath(false);quickRatio=.5;chooseQuick(+btn.dataset.quickMeal);
 $('mealChoices').querySelector('[aria-pressed=true]').focus({preventScroll:true});
};
renderers.einstieg=quickDraw;
const swapNext=[
 ['gerichte/spaghetti','Bolognese mit meinen Mengen kochen'],
 ['ersatz/hummus','Gouda und Hummus im Nährstoffvergleich'],
 ['kochen','Tipps zum Garen von Linsen'],
 ['gerichte/curry','Curry mit meinen Mengen kochen']
];
pageFx('klein','Wie viel bringt ein kleiner Tausch?','Schon der Tausch einer Zutat kann Nährwerte, Preis und Klimabilanz einer Mahlzeit verändern. Wähle ein Gericht und entscheide, wie viel du ersetzen möchtest.',`<div class="fxCard">${optsFx('fxRecipe','Gericht',little.map(x=>x[0]))}<label><span id="fxSwapLabel"></span> · <output id="fxPct" for="fxBlend"></output><input type="range" min="0" max="100" step="5" value="50" id="fxBlend"></label><div class="fxBetween"><span>Wie bisher</span><span>Ganz tauschen</span></div></div><div id="fxMix"><div id="mixPortion" role="status"></div><div class="mixWeek">${optsFx('fxOften','Wie viele Portionen pro Woche?',['1','2','3','4','5','6','7'])}<div id="mixWeekResult" role="status"></div></div><div id="mixDetail"></div></div><div class="fxCard" id="swapBasket"></div><p class="fine">Das Gewicht nach dem Kochen kann variieren. Die Wochenrechnung setzt voraus, dass sich sonst nichts ändert.</p>`,'mri ifeu fr',['gerichte/spaghetti','Drei ganze Rezepte vergleichen'],()=>{
 const i=ix('fxRecipe'),[,base,a]=little[i],t=ix('fxBlend')/100,w=ix('fxOften')+1;
 const m=mixture(i,t);
 $('fxPct').textContent=F(t*100,0)+' %';
 $('fxSwapLabel').textContent=['Hack durch Sojagranulat','Gouda durch Hummus','Reis durch Linsen','Hähnchen durch Tofu'][i]+' ersetzen';
 const note=m.fr?'AGRIBALYSE, Frankreich':'ifeu, Deutschland · bis zur Supermarktkasse';
 const changes=n=>`<dl class="changes"><dt>Eiweiß</dt><dd>${tradeChange((m.y.p-m.x.p)*n,'g')}</dd>
 <dt>Zutatenpreis</dt><dd>${tradeChange((m.y.cost-m.x.cost)*n,'€',2)}</dd>
 <dt>Klima</dt><dd>${m.climate==null?'offen':tradeChange(m.climate*n,'kg CO₂e',2)}</dd></dl>`;
 $('mixPortion').innerHTML=`<div class="readAnswer"><strong>Pro Portion</strong>
 ${i===0&&t===.5?'<p>Mit halb so viel Hack und 22,5 g trockenem Sojagranulat liefert die Bolognese fast gleich viel Eiweiß und rund 4 g mehr Ballaststoffe.</p>':''}
 ${t?changes(1)+'<small>'+(m.climate==null?climateNote(m):'Klima der getauschten Zutaten · '+note)+'</small>':'Unverändert. Du hast noch nichts getauscht.'}</div>`;
 $('mixWeekResult').innerHTML=t?`<div class="readAnswer"><strong>Pro Woche · ${w} ${w===1?'Portion':'Portionen'}</strong>${changes(w)}</div>`:'';
 $('mixDetail').innerHTML=`<h2>Zutaten für eine Portion</h2>`+grid([['Bisher',nameFx(a)],['Deine Variante',amounts(m.changed)]])+`<p><b>In beiden Portionen</b> · ${foodLine(base)}</p><p>${cookTip(i,t)}</p>${i===3?'<p class="fine">Im Regler bleibt die Einlage bei 120 g. Im Rezeptvergleich ändern sich auch die Portionsmengen.</p>':''}`+fxCompare(m.x,m.y,['p','b','f','s','e','cost'],'mixValues')+`<p class="fine">Bei fehlenden Nährwerten bleibt der Vergleich offen. Für die Klimadifferenz zählen nur die Zutaten, deren Menge sich ändert. Eine Klimasumme für die gesamte Mahlzeit wird hier nicht berechnet. ${climateSource(m)}</p>`;
 swapList(m.now);
 const next=$('klein').querySelector('.pageTry');
 next.innerHTML='<h2>Zum Ausprobieren</h2>'+fxLink(...swapNext[i]);
 if(i===0||i===3)next.querySelector('a').href=kitchenURL(swapNext[i][0],$('swapCount').value,t);
});
const swapList=setupBasket($('swapBasket'),'swapCount');
const replacements=[
 ['Milch → angereicherter Sojadrink',38263,38969,200,'ca iod b2 b12','Die Anreicherung kann die Calciumzufuhr erhalten. Vergleiche Calcium, Jod, B₂ und B₁₂ einzeln auf der Packung.'],
 ['Milch → Sojadrink ohne Anreicherung',38263,38581,200,'ca iod b2 b12','Für Calcium helfen z. B. angereicherte Drinks oder calciumreiches Mineralwasser. Für Jod auf weitere Quellen achten.'],
 ['Milch → Haferdrink',38263,38136,200,'ca iod b2 b12','Der Haferdrink liefert hier weniger Eiweiß als Milch. Probiere einen angereicherten Sojadrink oder ergänze das Frühstück mit einer Eiweißquelle.'],
 ['Lachs → Tofu',38440,37935,120,'epa dha ala iod vd b12','Lachs liefert langkettige Omega-3-Fettsäuren. Bei dauerhaft fischfreier Ernährung kommen EPA und DHA aus Mikroalgenöl infrage. ALA lässt sich nur begrenzt und variabel umwandeln.'],
 ['Rinderhack → Tofu',41981,37935,120,'fe zn b12','Eisen aus Pflanzen ist anders verfügbar. Paprika oder Zitrone liefern Vitamin C und können die Aufnahme verbessern. B₁₂ im Blick behalten.'],
 ['Gouda → Hummus',38277,43318,30,'ca b12','Für den Rest des Tages eine Calciumquelle vorsehen, z. B. angereicherten Sojadrink. Prüfe den Salzgehalt deines Aufstrichs.'],
 ['Joghurt → Sojajoghurt',38605,38240,150,'ca b12 b2 iod','Je nach Rezeptur unterscheiden sich Anreicherung und Eiweiß. Vergleiche ungesüßte Sorten auf derselben Bezugsmenge.'],
 ['Ei → Tofu',38141,37935,100,'ca b12 iod vd','Verglichen werden die Zutaten vor dem Garen, Ei ohne Schale. Das Calcium im Tofu hängt vom Herstellungsverfahren ab. Für Rührtofu mit Kurkuma und Schnittlauch würzen.'],
 ['Haferdrink → angereicherter Sojadrink',38136,38969,200,'ca iod b2 b12','Beide Drinks sind ungesüßt. Der Sojadrink liefert mehr Eiweiß. Die Anreicherung kann je nach Marke anders ausfallen.']
];
pageFx('ersatz','Was ändert sich beim Austausch?','Bei gleichem Gewicht können zwei Lebensmittel ganz unterschiedliche Mengen an Eiweiß, Vitaminen oder Mineralstoffen liefern. Wähle ein Paar und stelle deine Portion ein.',`<div class="fxCard"><div class="exchangeSelect">${optsFx('fxReplace','Austausch wählen',replacements.map(x=>x[0]),3)}<span aria-hidden="true" id="exchangeLabel"></span></div><label>Menge je Lebensmittel · <output id="fxAmount"></output><input id="fxEqual" type="range" min="50" max="200" value="100" step="10"></label><button id="fxResetPair">Übliche Portion</button></div>${outFx('fxNutrients')}<h2>Wenn du dauerhaft umstellst</h2>`+grid([['Vitamin B₁₂','Bei veganer Ernährung ist ein Vitamin-B₁₂-Präparat erforderlich. Die passende Versorgung und Kontrolle individuell klären.'],['Jod','Jodsalz anstelle von gewöhnlichem Salz verwenden, ohne die Salzmenge zu erhöhen. Jod in Pflanzendrinks gezielt prüfen.'],['Omega-3','Walnüsse, Leinsamen und Rapsöl liefern ALA. EPA und DHA werden getrennt ausgewiesen. Bei regelmäßigem Verzicht auf Fisch die Versorgung mitbedenken.'],['Was „offen“ bedeutet','Fehlende Angaben, Spuren und Werte unter der Messgrenze ergeben keine belastbare Differenz. Details stehen beim jeweiligen Lebensmittel.']]),'milk vegan mri',['tausch','Andere Zutaten selbst vergleichen'],()=>{
 const [title,a,b,m,ks,hint]=replacements[ix('fxReplace')],g=m*ix('fxEqual')/100;
 $('exchangeLabel').textContent=title;
 $('fxAmount').textContent=fmt(g)+' g';
 $('fxEqual').setAttribute('aria-valuetext',fmt(g)+' Gramm je Lebensmittel');
 const keys=('p b f s '+ks).split(' '), vals=id=>Object.fromEntries(keys.map(k=>[k,totalFx([[id,g]],k)]));
 $('fxNutrients').innerHTML=grid([['Bisher',nameFx([a,g])],['Variante',nameFx([b,g])]])+`<p class="fxNotice">${hint}</p>`+fxCompare(vals(a),vals(b),keys,'exchangeValues','Je '+fmt(g)+' g',['p',...ks.split(' ').slice(0,2)])+`<p class="fine">${m===200?'Auch Getränke sind hier gewogen. 200 g entsprechen ungefähr einem kleinen Glas. ':''}Die Werte stammen aus dem Bundeslebensmittelschlüssel und können je nach Marke abweichen. Eine Portion allein zeigt noch nicht, ob du ausreichend versorgt bist.</p>`;
});
$('fxResetPair').onclick=()=>{$('fxEqual').value=100;renderers.ersatz()};
$('fxReplace').oninput=()=>{$('fxEqual').value=100};
pageFx('kochen','Wie wird das richtig lecker?','Magst du es eher knusprig oder cremig? Wie du eine Zutat schneidest, garst und würzt, prägt ihren Geschmack und ihren Biss. Hier findest du Ideen für die Pfanne, für Saucen und Eintöpfe.',grid([
 ['Tofu · knusprig','Festen Naturtofu trocken tupfen, grob zerreißen und mit etwas Stärke mischen. Mit wenig Öl in einer großen Pfanne anbraten. Erst zum Schluss würzen. Wird er weich? Kleinere Mengen auf einmal braten.'],
 ['Tempeh · nussig','In dünne Scheiben schneiden, nach Packungsangabe durchgaren und mit Ingwer und Limette glasieren. Bei bitterem Geschmack vor dem Braten kurz dämpfen.'],
 ['Seitan · bissfest','Gegarten Seitan quer zur Faser dünn schneiden, scharf anbraten und erst am Schluss in die Sauce geben. Zu langes Braten trocknet ihn aus. Enthält Gluten.'],
 ['Rote Linsen · cremig','Abspülen, nach Packung kochen und in Tomatensauce einrühren. Für eine stückige Sauce Berglinsen vollständig garen und erst zum Schluss untermischen.'],
 ['Bohnen · herzhaft','Vorgegarte Dosenbohnen abspülen, mit Kreuzkümmel und Zitrone erwärmen. Für einen cremigen Eintopf einen Teil zerdrücken. Getrocknete Kidneybohnen 6–12 Stunden einweichen. In frischem Wasser bei 100 °C mindestens 30 Minuten und bis zum Weichwerden kochen. <a href="#einstieg/kapitel/quellen/kueche">Warum das wichtig ist</a>.'],
 ['Sojagranulat · krümelig','Nach Packung quellen lassen, abgießen und ausdrücken. Mit Pilzen und Tomatenmark bräunen. Bei wässriger Sauce erst die Flüssigkeit in der Pfanne verdampfen lassen.']
]),'dge hygiene gluten',['klein','Das Sojagranulat in der Bolognese testen']);


const proteinRefs={
 'Empfehlungen und Essensplanung':'protein efsa dri us nordic',
 'Wie DGE und USA die Forschung bewerten':'position usreview usbase heartreview',
 'Wie der Bedarf geschätzt wird':'ahrq methods isotope',
 'Sättigung, Muskelmasse und Training':'hunger muscle lifting sport study',
 'Besondere Situationen und Lebensmitteldaten':'glp espen kidney mri'
};
function proteinBoard(w,age,strength){
 const older=age>=65;
 const scale=(name,caption,from,to=from)=>{
  const left=from/1.8*100,width=(to-from)/1.8*100;
  const grams=F(w*from,0)+(from===to?'':'–'+F(w*to,0))+' g';
  return `<div class="prLine"><div><b>${name}</b> <b>${grams}</b></div><small>${caption}</small><div class="prTrack" aria-hidden="true"><i style="left:${left}%;width:${width}%"></i></div></div>`;
 };
 const insight=strength?'Beim Krafttraining kann zusätzliches Eiweiß den Muskelaufbau etwas unterstützen. Wie viel es bringt, hängt auch von deiner bisherigen Zufuhr ab.':older?'Im höheren Alter zählen auch Kraft, Appetit und eine ausreichende Energiezufuhr. Bei nachlassender Kraft lohnt eine individuelle Beratung.':'Der Referenzwert enthält bereits einen Zuschlag für individuelle Unterschiede. Dein genauer Bedarf kann davon abweichen.';
 return `<div class="fxCard prBoard"><div class="prAnswer"><span>Eiweiß pro Tag bei ${fmt(w)} kg</span><strong>${F(w*(older?1:.8),0)} g</strong><small>${older?'DGE-Schätzwert ab 65 Jahren · 1,0':'DGE-Empfehlung · 0,8'} g/kg × ${fmt(w)} kg</small></div><p>${insight}</p>
  <details class="prComparison" ${$('fxProtein').querySelector('.prComparison[open]')?'open':''}><summary>Deutschland, Europa und USA vergleichen</summary><p>Die EFSA gibt einen Referenzwert für fast alle gesunden Erwachsenen an. Ab 65 Jahren arbeitet die DGE wegen begrenzter Daten mit einem Schätzwert. Das US-Planungsziel hat einen anderen Zweck. Ein höherer Wert bedeutet hier keinen nachgewiesenen Mehrbedarf.</p>`+
  scale('Deutschland · DGE',older?'Schätzwert ab 65 Jahren · 1,0 g/kg':'Empfohlene Zufuhr · 0,8 g/kg',older?1:.8)+
  scale('Europa · EFSA','Referenzwert für Erwachsene · 0,83 g/kg',.83)+
  scale('USA · Ernährungsleitlinien','Planungsziel 2025–2030 · 1,2–1,6 g/kg',1.2,1.6)+
  `<small>Alle Zeilen beginnen bei null. Der Punkt zeigt einen Einzelwert, die Linie einen Bereich. Die US-Spanne richtet sich auch nach dem Energiebedarf. Das obere Ende ist kein Pflichtziel.</small><p class="fine">${link(external.protein[1],'DGE')} · ${link(external.efsa[1],'EFSA')} · ${link(external.us[1],'USA, S. 3')}</p></details>${fxLink('muskeln','Kraft und Versorgung erhalten')}</div>`;
}
function moreProtein(){
 const oat=find(38136),soy=find(38969);
 return `<h2>Wie sieht das im Alltag aus?</h2>`+grid([
 ['Beim Frühstück tauschen',`Ein Beispiel fürs Müsli mit jeweils 200 g ungesüßtem Pflanzendrink.</p>
 <div class="prSwap"><span>Haferdrink</span><b>${F(oat.p*2,1)} g Eiweiß</b><span>${F(oat.e*2,0)} kcal</span>
 <span>Sojadrink, angereichert</span><b>${F(soy.p*2,1)} g Eiweiß</b><span>${F(soy.e*2,0)} kcal</span></div>
 <p><b>Rund ${F((soy.p-oat.p)*2,0)} g mehr Eiweiß</b> bei fast gleicher Energie. Prüfe auf der Packung auch Calcium, Jod und Vitamin B₁₂.</p><p>${fxLink('ersatz/drinks','Beide Drinks vergleichen')}`],
 ['Wie viel Eiweiß entspricht 15 % der Tagesenergie?',`<strong>Eigenständiges Rechenbeispiel</strong> · Hier zählt nur die Tagesenergie am Regler. Deine Angaben oben fließen nicht ein.</p>
 <p>Die ${link(external.nordic[1],'nordischen Empfehlungen')} verwenden für die Essensplanung bei Erwachsenen einen Eiweißanteil von 15 %. Ein Gramm Eiweiß liefert rund 4 kcal.</p>
 <label>Tagesenergie · <output id="prEnergy" for="proteinEnergyRange"></output><input id="proteinEnergyRange" type="range" min="2000" max="3400" step="100" value="2000"></label>
 <p id="prExample" aria-live="polite"></p><small>Rechenbeispiel für gesunde Erwachsene. Bei geringer Energiezufuhr oder im höheren Alter kann ein größerer Anteil sinnvoll sein.</small><p>${fxLink('tage','Ganze Tagesmenüs vergleichen')}`]
 ])+`<h2>Warum unterscheiden sich die Zahlen?</h2>`+grid([
 ['Den Bedarf decken','Die Europäische Behörde für Lebensmittelsicherheit (EFSA) schätzt den durchschnittlichen Bedarf auf 0,66 g/kg. Ihr Referenzwert von 0,83 g/kg soll fast alle gesunden Erwachsenen abdecken. Die DGE nennt ab 65 Jahren einen Schätzwert von 1,0 g/kg.'],
 ['Mahlzeiten planen','Auch in den USA liegt der klassische Referenzwert (RDA) bei 0,8 g/kg. Die US-Ernährungsleitlinien 2025–2030 setzen für die Lebensmittelauswahl ein höheres Ziel. Sie gewichten mögliche Vorteile für den Muskelerhalt stärker. Ein genereller Vorteil von dauerhaft mehr Eiweiß ist für gesunde Erwachsene laut DGE nicht belegt.'],
 ['Was neuere Messungen zeigen','Eine Metaanalyse fand bei Menschen, die in den Studien nicht als Sportler eingestuft waren, einen mittleren Bedarf von 0,64 g/kg mit der klassischen Stickstoffbilanz und 0,88 g/kg mit einer Methode, die den Abbau markierter Aminosäuren misst. Solche Kurzzeitmessungen lassen offen, welche Menge langfristig am gesündesten ist.'],
 ['Was du davon merkst','Bei gleicher Energie kann mehr Eiweiß kurzfristig besser sättigen. Ob das dauerhaft anhält, ist offen. Ohne Kaloriendefizit und ohne Krafttraining zeigte sich in kontrollierten Studien kein klarer Zusatznutzen für die fettfreie Körpermasse.'],
 ['Krafttraining und Abnehmen','Beim Krafttraining kann mehr Eiweiß den Muskelaufbau unterstützen. Bei einer energiereduzierten Ernährung kann es Menschen mit Übergewicht helfen, fettfreie Masse zu erhalten. Der durchschnittliche zusätzliche Effekt auf die fettfreie Masse ist klein und variiert zwischen den Studien. Für mehr als fünf Stunden Sport pro Woche nennt die DGE je nach Ziel und Belastung 1,2 bis 2,0 g/kg.'],
 ['Welches Gewicht zählt?','Bei Übergewicht rechnet die DGE mit einem Gewicht im Normalbereich. Für die Abnahme ist die passende Bezugsgröße nicht abschließend geklärt. Für eine ärztlich begleitete Gewichtsabnahme mit Medikamenten nennt ein ESPEN-Merkblatt 1,0 bis 1,5 g je kg angepasstem Gewicht und mindestens 60 g täglich. Das Behandlungsteam kann andere Ziele setzen. Das Merkblatt ist eine Orientierung für die Versorgung und ersetzt keine individuelle Verordnung.']
 ]);
}
pageFx('bedarf','Wie viel Eiweiß brauche ich?','Wie viel Eiweiß du am Tag brauchst, hängt unter anderem von Alter und Körpergewicht ab. Der Rechner zeigt, welche Menge dir als Orientierung dienen kann.',`<div class="fxSplit proteinCalc"><div class="fxCard"><h2>Deine Angaben</h2><p>Die Felder enthalten Beispielwerte. Deine Angaben bleiben im Browser und werden nicht gespeichert.</p><div class="fxFields">${inputFx('fxAge','Alter in Jahren',40,19,110)}${inputFx('fxHeight','Größe in cm',175,120,230)}${inputFx('fxMass','Gewicht in kg',70,30,300,0.1)}</div>${optsFx('fxGoal','Ziel',['Gewicht halten','Gewicht reduzieren','Kraft und Leistung','Abnehmen mit Adipositasmedikation'])}${optsFx('fxTraining','Sport pro Woche',['Bis einschließlich 5 Stunden','Über 5 Stunden strukturiertes Training'])}<label class="fxRisk"><input type="checkbox" id="fxRisk"> Nierenkrankheit, Schwangerschaft, Stillzeit, Essstörung, ungewollter Gewichtsverlust oder medizinische Ernährungsvorgabe</label></div>${outFx('fxProtein')}</div><p class="fine">Für gesunde Erwachsene mit Normalgewicht empfiehlt die Deutsche Gesellschaft für Ernährung (DGE) von 19 bis 64 Jahren täglich 0,8 g je kg Körpergewicht. Ab 65 Jahren gilt ein Schätzwert von 1,0 g je kg. Die Empfehlung für 19- bis 64-Jährige enthält bereits einen Zuschlag für individuelle Unterschiede. Sie ist weder Mindestmenge noch Obergrenze. Foodie zeigt bei einem BMI unter 18,5 oder über 60 und ab 65 Jahren auch bei einem BMI unter 20 vorsichtshalber keinen Wert an. Diese Grenzen sind eine Entscheidung für diesen Rechner. ${link(external.protein[1],'DGE · Referenzwerte')} · ${link(external.position[1],'Einordnung der US-Ziele')}</p>`+moreProtein(),Object.values(proteinRefs).join(' '),['tage','Eiweiß an einem ganzen Tag ansehen'],()=>{
 const kcal=ix('proteinEnergyRange'),grams=kcal*.15/4;
 $('prEnergy').textContent=F(kcal,0)+' kcal';
 $('prExample').innerHTML=`<b>15 % von ${F(kcal,0)} kcal ergeben ${fmt(grams)} g Eiweiß.</b> Bei einem festen Beispielgewicht von 70 kg sind das rund ${F(grams/70,2)} g/kg.`;
 const a=ix('fxAge'),h=ix('fxHeight')/100,w=ix('fxMass'),goal=ix('fxGoal'),sport=ix('fxTraining'),bmi=w/(h*h),adj=25*h*h+.25*(w-25*h*h),target=$('fxProtein');
 const msg=t=>target.innerHTML=`<div class="fxNotice"><b>Individuell einordnen</b><p>${t}</p></div>`;
 if($('fxRisk').checked)return msg('Hier können andere Ziele gelten. Besprich die passende Menge mit deinem Behandlungsteam.');
 if(['fxAge','fxHeight','fxMass'].some(id=>!$(id).value||!$(id).validity.valid))return msg('Prüfe Alter, Größe und Gewicht. Dieses Beispiel ist für Erwachsene ab 19 Jahren gedacht.');
 if(bmi<18.5||bmi>60||(a>=65&&bmi<20))return msg('Foodie gibt bei diesen Eingaben vorsichtshalber keinen Zahlenwert aus. Lass deinen Ernährungszustand individuell beurteilen.');
 let ref=w,r=a>=65?1:.8,lo=r*w,hi=lo,how='DGE · '+(a>=65?'Schätzwert':'empfohlene Zufuhr')+' bei Normalgewicht',coef=F(r,1);
 if(goal===3){
 if(bmi<25)return msg('Diese Rechenhilfe ist für Erwachsene mit Übergewicht oder Adipositas unter ärztlich begleiteter Adipositastherapie ausgelegt.');
 ref=adj;lo=Math.max(60,ref);hi=Math.max(60,1.5*ref);coef='1,0–1,5';
 how=`ESPEN · Gewicht bei BMI 25 (${F(25*h*h,1)} kg) plus ein Viertel des Mehrgewichts. Das ist eine Rechengröße, kein Zielgewicht. Die errechneten Grenzen werden auf mindestens 60 g angehoben. ${link(external.espen[1],'ESPEN · Tabelle und Fußnote')}`;
 }else if(goal===1){
 if(bmi<25||a>=65)return msg('Eine beabsichtigte Abnahme bei Normalgewicht oder ab 65 Jahren zuerst individuell einordnen. Kraft, Funktion und ausreichende Versorgung sind besonders wichtig.');
 if(bmi>=30)return msg('Bei Adipositas kann das aktuelle Gewicht den Bedarf überschätzen. Lege mit einer Fachkraft fest, welches Bezugsgewicht und welche Spanne zu dir passen.');
 ref=w;coef='1,2–1,6';lo=1.2*ref;hi=1.6*ref;how='Beispiel für die aktive Abnahme mit dem aktuellen Gewicht. US-Fachgesellschaften diskutieren diesen Bereich. Eine allgemeingültige Bezugsgröße ist nicht gesichert. Dies ist kein individuelles Mindestziel. '+link(external.glp[1],'Fachgesellschaften · Eiweiß beim Abnehmen');
 }else if(sport){
 if(bmi>=25||a>=65)return msg('Bei höherem BMI oder im höheren Alter spielen Muskelmasse, Trainingsumfang und Versorgung eine besondere Rolle. Lass das Bezugsgewicht und den Bereich individuell festlegen.');
 lo=w*1.2;hi=w*2;coef='1,2–2,0';how='DGE · Sport über fünf Stunden pro Woche. Die Spanne hängt vom Training ab. '+link(external.sport[1],'DGE · Protein im Sport');
 }else if(bmi>=30)return msg('Bei Adipositas ist eine individuelle Auswahl des Bezugsgewichts sinnvoll. Das tatsächliche Gewicht kann den Bedarf überschätzen.');
 else if(bmi>=25){ref=22*h*h;hi=lo=r*ref;how='Foodie rechnet hier beispielhaft mit einem Gewicht bei BMI 22. Die DGE empfiehlt bei Übergewicht, ein Gewicht im Normalbereich anzusetzen. Es ist kein Zielgewicht. Die höhere US-Spanne lässt sich hier nicht verlässlich auf dein aktuelles Gewicht übertragen.'}
 else {target.innerHTML=proteinBoard(w,a,goal===2);return}
 target.innerHTML=`<div class="fxHighlight"><span>Orientierung pro Tag</span><strong>${F(lo,0)}${hi>lo?'–'+F(hi,0):''} g</strong><p>${coef} g/kg × ${F(ref,1)} kg</p><p>${how}</p>${goal===2&&!sport?'<p>Mehr Eiweiß kann den Muskelaufbau beim Krafttraining unterstützen. Ein höheres Ziel hängt auch von deiner Körperzusammensetzung ab.</p>':''}${goal===3||goal===1?'<p>Sportbereiche werden nicht dazuaddiert.</p>':''}${fxLink('muskeln','Kraft und Versorgung erhalten')}</div>`;
});
pageFx('muskeln','Wie bleibe ich beim Abnehmen kräftig?','Beim Abnehmen kann der Körper neben Fett auch Muskelmasse verlieren. Wie du deine Muskeln beanspruchst und wie viel Eiweiß du aufnimmst, spielt dabei eine Rolle.',grid([
 ['Was kann ich heute tun?','Plane zu einer Mahlzeit eine Eiweißquelle ein, etwa Bohnen, Tofu, Joghurt oder Fisch. Überlege, wann ein Krafttraining in deine Woche passt. Fällt dir das Aufstehen vom Stuhl mit der Zeit leichter?'],
 ['Was bringt Krafttraining?','In einer <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12406911/">Übersicht randomisierter Studien</a> verloren Erwachsene mit Übergewicht oder Adipositas mit Krafttraining im Mittel weniger fettfreie Masse als mit einer Diät allein. Dazu zählen auch Muskeln. In Studien ab sechs Monaten war der Unterschied unsicher. Auf der Waage zeigte sich insgesamt kein klarer zusätzlicher Effekt.'],
 ['Was bringt mehr Eiweiß?','Eine <a href="https://pubmed.ncbi.nlm.nih.gov/43119536/">Übersicht über 33 Studien</a> mit 2.135 Menschen mit Übergewicht oder Adipositas verglich Diäten mit höherer und üblicher Eiweißzufuhr. Mit mehr Eiweiß blieben im Mittel 0,26 kg mehr fettfreie Masse erhalten (95-%-Konfidenzintervall 0,04 bis 0,48 kg). Dazu zählen auch Wasser und Organe. Wie viel Muskelkraft die einzelne Person behält, lässt sich daraus nicht ableiten.'],
 ['Wie viel brauche ich?','Beispiele für gesunde Erwachsene findest du im <a href="#bedarf">Eiweißrechner</a>. Bei Nierenerkrankungen oder einer medizinischen Ernährungstherapie kläre dein Ziel im Behandlungsteam.'],
 ['Wenig Appetit unter einem GLP-1-Medikament?','Kleinere Mahlzeiten können angenehmer sein. Probiere etwa Joghurt oder eine Sojaalternative mit Haferflocken und Obst. Achte auf Flüssigkeit, Ballaststoffe und die Nährstoffvielfalt. Bei Übelkeit langsam essen und Verträglichkeit beachten.'],
 ['Wann Hilfe holen?','Anhaltendes Erbrechen, unzureichendes Trinken, Schwindel oder zunehmende Schwäche zeitnah ärztlich abklären. Bei schwerer Austrocknung oder starken anhaltenden Bauchschmerzen sofort medizinische Hilfe holen. Medikamente mit dem Behandlungsteam abstimmen.']
])+`<p class="fxNotice">Für alle Menschen unter GLP-1-Therapie lässt sich kein einheitliches Eiweißziel pro Kilogramm ableiten. Bei Adipositas ist auch wichtig, welches Gewicht für die Rechnung verwendet wird.</p>`,'exercise study glp espen emaGlp kidney',['beratung/kraft','Eine Frage zum Muskelerhalt vorbereiten']);
pageFx('halten','Wie halte ich mein Gewicht?','Nach einer Gewichtsabnahme braucht der Körper oft weniger Energie. Gleichzeitig kann der Hunger zunehmen. Welche Gewohnheit würde dir auch in einer stressigen Woche helfen?',grid([
 ['Wenn der Hunger zurückkommt','Dass dir das Halten schwerfällt, sagt wenig über deine Willenskraft aus. Beobachte, nach welchen Mahlzeiten du dich angenehm satt fühlst.'],
 ['Pausen vorbereiten','Lege für zwei Arbeitstage eine sättigende Pausenmahlzeit fest. Plane auch eine Alternative, wenn der Termin länger dauert.'],
 ['Die Umgebung mitgestalten','Stell Wasser griffbereit hin und richte einen Snack auf einem Teller an. Iss in Ruhe und prüfe vor dem Nachnehmen, ob du noch Hunger hast.'],
 ['Schlaf und Stress','Beobachte eine Woche lang, wann Müdigkeit oder Anspannung deine Ernährung beeinflussen. Eine frühere Pause oder ein vorbereitetes Abendessen kann helfen.'],
 ['Was bleibt machbar?','Beurteile über mehrere Wochen auch Kraft, Wohlbefinden und Essverhalten. Eine einzelne Gewichtsschwankung ist wenig aussagekräftig.'],
 ['Unterstützung nutzen','Bei anhaltendem Hunger, Essanfällen oder Sorgen um das Gewicht früh Unterstützung suchen. Behandlung und Medikamente gemeinsam mit dem Behandlungsteam planen.']
]),'obesity maintenance hall',['alltag','Eine Alternative für stressige Tage finden']);
// Die Wochenbilanz und das dynamische Beispiel bleiben getrennt. Nur auf Wunsch wird ein Wert übertragen.
let weekAverage=null;
const drawModel=()=>{
 const panel=$('weightEstimate'),control=$('modelInput'),daily=control.valueAsNumber;
 if(!Number.isFinite(daily)||daily<0||daily>500){
  panel.innerHTML='<p>Bitte wähle für dieses Beispiel einen Wert zwischen 0 und 500 kcal pro Tag. Größere Änderungen bildet Foodie hier nicht ab.</p>';return;
 }
 if(!daily){panel.textContent='Bei unveränderter Energiezufuhr ergibt sich im Modell keine zusätzliche Gewichtsänderung.';return}
 // Fester Maßstab beim Ändern der Eingabe. Das größte Beispiel ergibt nach drei Jahren rund 19,9 kg.
 const kg=daily*4.184/100,scaleKg=20;
 const label=v=>v<.05?'unter 0,1':F(v,1);
 panel.innerHTML=`<h2>Modell für Erwachsene mit Übergewicht</h2><p>Angenommen, das Gewicht war zuvor stabil und die Energiezufuhr bleibt dauerhaft um ${F(daily,2)} kcal pro Tag niedriger.</p>`+
 [[1,.5],[3,.95]].map(([yrs,x])=>`<div class="fxBar">Nach ${yrs===1?'einem Jahr':'drei Jahren'} <b>ca. ${label(kg*x)} kg weniger</b><span aria-hidden="true"><i style="width:${100*kg*x/scaleKg}%"></i></span></div>`).join('')+
 `<p>Die Skala reicht von 0 bis ${scaleKg} kg. Beide Balken zeigen die Änderung gegenüber dem Ausgangsgewicht. Addiere sie nicht. Nach einem Jahr ist im Modell etwa die Hälfte der langfristigen Änderung erreicht, nach drei Jahren rund 95 %. Das ist keine persönliche Prognose.</p>`;
};
$('modelInput').oninput=drawModel;
$('useWeek').onclick=()=>{
 $('modelInput').value=weekAverage==null?'':String(Math.round(weekAverage*100)/100);
 drawModel();
 if(weekAverage==null||weekAverage<0)$('weightEstimate').textContent='Prüfe die Wochenbilanz. Das Beispiel braucht eine gleichbleibende oder geringere Energiezufuhr.';
};
drawModel();
window.foodBalance=daily=>{
 weekAverage=daily;
 const b=$('useWeek');
 b.textContent=daily==null?'Wochenbilanz prüfen':daily<0?'Wochenbilanz ergibt mehr Energie':'Aus der Wochenbilanz übernehmen · '+F(daily,1)+' kcal/Tag';
 b.disabled=daily==null||daily<0||daily>500;
 if(daily>500)b.textContent='Wochenbilanz über 500 kcal/Tag · außerhalb des Modells';
};
$('abnehmen').querySelector('.wdGoal').insertAdjacentHTML('afterend',`<div class="fxQuick">${fxLink('muskeln','Kraft und Muskeln')}${fxLink('bedarf','Eiweißbedarf')}${fxLink('halten','Gewicht halten')}</div>`);
$('dayTarget').insertAdjacentHTML('afterbegin',fxLink('bedarf','Eiweißbedarf einordnen'));


const foodDays=[
 ['Mischkost',[[37914,65],[38263,200],[38147,150],[38435,20]],[[38110,120],[38903,60],[38277,30],[38203,150]],[[37922,90],[41981,110],[46102,180],[38211,100],[38746,10]],[[38683,150],[38563,25]]],
 ['Kleine Änderungen',[[37914,65],[38263,200],[38147,150],[38435,20]],[[38110,120],[43318,55],[38277,30],[38203,150]],[[37922,90],[41981,55],[38236,22.5],[46102,180],[38211,100],[38746,10]],[[38683,150],[38563,25]]],
 ['Flexitarisch',[[37914,70],[38969,200],[38147,150],[38435,20]],[[38110,120],[43318,70],[38203,150],[37929,100]],[[38587,300],[38440,120],[38192,200],[38746,10]],[[38285,150],[38563,25]]],
 ['Vegetarisch',[[37914,70],[38683,200],[38147,150],[38435,20]],[[38110,120],[43318,70],[38203,150],[37929,100]],[[37922,90],[38575,45],[38277,25],[46102,180],[38211,100],[38746,10]],[[38263,200],[38563,25]]],
 ['Vegan',[[37914,70],[38969,200],[38147,150],[38435,20]],[[38110,120],[43318,70],[38203,150],[37929,100]],[[37919,90],[37935,160],[38192,200],[38559,20],[38746,10]],[[38240,200],[38563,25]]],
 ['Training',[[37914,85],[38683,250],[38147,150],[38435,20]],[[38110,140],[43318,70],[38203,150],[37929,100]],[[37919,100],[37935,200],[38192,200],[38559,25],[38746,10]],[[38285,200],[38563,25],[38147,150]]],
 ['Weniger Energie',[[37914,50],[38683,180],[38147,150]],[[38110,90],[43318,60],[38203,200],[37929,150]],[[38587,270],[37935,150],[38192,240],[38746,10]],[[38285,150],[38435,20]]],
 ['Preisbewusst',[[37914,70],[38581,200],[38147,150],[38559,20]],[[37919,80],[38575,65],[38211,100],[46102,140],[38746,10]],[[38587,300],[38557,150],[38285,150],[38746,10]],[[38110,80],[38559,20]]]
];
const dayLabels=['Frühstück','Mittagessen','Abendessen','Zwischendurch'];
const dayDesc=([name,...plates])=>`<h3>${name}</h3>`+plates.map((l,i)=>`<p><b>${dayLabels[i]}</b><br>${foodLine(l)}</p>`).join('');
pageFx('tage','Wie sieht ein ganzer Tag aus?','Was beim Frühstück fehlt, kann später am Tag dazukommen. Vergleiche zwei Tage mit je vier Mahlzeiten. Du siehst, wie sich Kalorien, Nährstoffe und Kosten über den Tag summieren.',`<div class="fxFields">${['Bisher','Zum Vergleich'].map((l,i)=>optsFx('fxDay'+i,l,foodDays.map(x=>x[0]),i)).join('')}</div>${outFx('fxDays')}<p class="fine">Wasser als Getränk. Getreide, Kartoffeln und frisches Gemüse vor dem Garen gewogen. Jeweils die aufgeführten Zutaten ohne weiteres Salz und Gewürze. Die Beispieltage liefern unterschiedlich viel Energie und sind nicht auf deinen Bedarf abgestimmt. Bei veganer Ernährung Vitamin B₁₂ supplementieren. Ein einzelner Tag zeigt keine langfristige Versorgung.</p>`,'mri dge vegan',['ersatz','Nährstoffunterschiede einordnen'],()=>{
 const days=['fxDay0','fxDay1'].map(id=>foodDays[ix(id)]),keys=['e','p','b','f','s','ca','iod','b12','cost'];
 const sums=days.map(d=>Object.fromEntries(keys.map(k=>[k,totalFx(d.slice(1).flat(),k)])));
 $('fxDays').innerHTML=fxCompare(...sums,keys,'dayValues','Je Tag',['e','p','cost'])+`<div class="fxGrid">${days.map(d=>`<div class="fxCard">${dayDesc(d)}</div>`).join('')}</div>`+
 days.map(d=>{const missing=d.slice(1).flat().filter(([id])=>keys.some(k=>k!=='cost'&&find(id)[k]==null));return missing.length?`<p class="fine">${d[0]} · Lücken bei ${[...new Set(missing.map(([id])=>find(id).n))].join(', ')}. Nur vollständige Nährstoffsummen werden gezeigt.</p>`:''}).join('');
});
const weekSets=[
 [['Haferbrei mit Apfel',[[37914,70],[38581,200],[38147,150],[38559,20]]],['Linsenreis',[[37919,90],[38575,70],[38211,120],[46102,150],[38746,10]]],['Pellkartoffeln und Erbsen',[[38587,320],[38557,120],[38285,135],[38746,10]]],['Brot mit Erdnussmus',[[38110,70],[38559,15]]]],
 [['Müsli',[[37914,70],[38969,200],[38147,150],[38435,25]]],['Vollkornnudeln mit Linsen',[[37922,90],[38575,60],[46102,150],[38211,100],[38746,10]]],['Tofu und Brokkoli',[[37919,80],[37935,130],[38192,200],[38746,10]]],['Rohkost und Erdnussmus',[[38211,100],[38559,30]]]],
 [['Apfelquark',[[37914,60],[38285,200],[38147,150],[38435,25]]],['Gemüsepfanne',[[37919,80],[38557,120],[37935,125],[38211,100],[38746,10]]],['Kartoffel-Linsen-Teller',[[38587,280],[46106,135],[37929,130],[38205,130],[38746,10]]],['Brot und Nüsse',[[38110,70],[38563,25]]]]
];
pageFx('budget','Was zahle ich wirklich an der Kasse?','An der Kasse zahlst du für ganze Packungen, auch wenn du nur einen Teil brauchst. Wähle einen Wochenplan und prüfe, ob dein Budget reicht und wie viel übrig bleibt.',`<div class="fxFields">${optsFx('fxBasket','Warenkorb',['Einfach','Mehr Auswahl','Abwechslungsreich'],1)}${inputFx('fxLimit','Budget für alle in €',50,1,1000,.01)}${inputFx('fxPersons','Personen',1,1,10)}</div>${outFx('fxBill')}<p class="fine">Sieben Tage mit je vier Mahlzeiten, ohne Vorräte. Das ist ein Kostenbeispiel. Die Pläne sind nicht auf deinen Nährstoffbedarf abgestimmt. Verglichen werden Lebensmittel für zu Hause, ohne Gewürze, Getränke, Anfahrt und Energie. Gewichte beziehen sich auf die Rechengröße, z. B. Abtropfgewicht. Geschätzte Preise verschiedener Geschäfte in Deutschland, Dezember 2026. Eigene Grundpreise gelten auch für die modellierte Packung.</p>`,'project',['preise','Eigene Preise eintragen'],()=>{
 if(['fxLimit','fxPersons'].some(k=>!$(k).value||!$(k).validity.valid)){$('fxBill').textContent='Bitte Budget und Personenzahl prüfen.';return}
 const sequences=[[0,0,0,0,0,0,0],[0,1,0,1,0,1,0],[0,1,2,0,1,2,1]],seq=sequences[ix('fxBasket')], quantities=new Map();
 for(const n of seq)for(const [,l] of weekSets[n])for(const [id,m] of l)quantities.set(id,(quantities.get(id)||0)+m*ix('fxPersons'));
 let cash=0,used=0;
 const rows=[...quantities].map(([id,m])=>{
 const p=priceBook[id],line=packageLine(id,m),{packs}=line;
 cash+=line.cash;used+=line.used;
 return [`${fxLink('preise/'+id,find(id).n)}<small>${p.product} · ${personal(id)?'Eigener Preis':vendor(id)}${p.url?.includes('/berlin/')?', Berlin':''}</small>`,`${packs} × ${p.grams} g`,m+' g',line.rest+' g',money(line.cash)]});
 const gap=(Math.round(ix('fxLimit')*100)-Math.round(cash*100))/100;
 $('fxBill').innerHTML=`<div class="fxHighlight"><span>An der Kasse für ${ix('fxPersons')} ${ix('fxPersons')===1?'Person':'Personen'} · 7 Tage</span><strong>${money(cash)}</strong>${Math.abs(gap)<.005?'Genau im Budget':money(Math.abs(gap))+(gap<0?' über':' unter')+' deinem Budget'}</div><p>Im Wochenplan verwendest du Zutaten für <b>${money(used)}</b>. Der Rest ist etwa <b>${money(cash-used)}</b> wert.</p><h2>Was steckt im Warenkorb?</h2>`+
 grid([...new Set(seq)].map(n=>[seq.map((v,i)=>v===n?['Mo','Di','Mi','Do','Fr','Sa','So'][i]:'').filter(Boolean).join(' · '),weekSets[n].map(([t,l])=>`<b>${t}</b><br>${foodLine(l)}`).join('<br>')]))+
 `<p>Je Person und Tag. Der einfache Warenkorb wiederholt denselben Beispieltag zur Kostenrechnung. Wechsle Gemüse, Eiweißquellen und Beilagen für mehr Vielfalt.</p>`+matrix(['Produkt','Einkauf','Verbrauch','Rest','Kasse'],rows)+`<p class="fxNotice">Tomatenreste passen in die nächste Sauce, Gemüse in eine Suppe. Teile Brot zum Einfrieren auf. Kühle geöffnete Produkte nach Packungshinweis. Haltbare Vorräte reduzieren den nächsten Einkauf.</p>`;
});
const heartRows=[['Mediterran',87,502],['Fettarm',111,500]];
const heartBars=heartRows.map(([name,count,total])=>{
 const pct=100*count/total;
 return `<div class="outcome"><span>${name}</span><b>${count} von ${total} · ${F(pct)} %</b><div aria-hidden="true"><i style="width:${pct}%"></i></div></div>`;
}).join('');
pageFx('wirkung','Was bringt eine mediterrane Ernährung bei KHK?','Zur mediterranen Ernährung gehören viel Gemüse, Hülsenfrüchte, Vollkorn und Olivenöl. In einer Studie zur koronaren Herzkrankheit (KHK) erlitten damit weniger Betroffene ein schweres Herz-Kreislauf-Ereignis als mit fettarmer Ernährung.',`
<figure id="heartStudy"><h2>Wie viele Menschen waren in sieben Jahren betroffen?</h2>${heartBars}
<figcaption>Jeder Balken steht für eine Gruppe. Der farbige Teil zeigt den Anteil der Menschen mit mindestens einem Ereignis.</figcaption></figure>
<p>In der mediterranen Gruppe waren rund fünf Menschen weniger je 100 betroffen. Gezählt wurden beispielsweise Herzinfarkte und Schlaganfälle durch einen Gefäßverschluss.</p>
<details><summary>Was wurde untersucht und wie sicher ist das Ergebnis?</summary>
<p>Der Zufall entschied, welche Ernährung die 1.002 Teilnehmenden empfohlen bekamen. Beide Gruppen erhielten Ernährungsberatung. Zum Studienergebnis zählten Herzinfarkt, ischämischer Schlaganfall, eine periphere arterielle Verschlusskrankheit, ein Eingriff zur Wiederherstellung der Durchblutung oder Tod durch eine Herz-Kreislauf-Erkrankung.</p>
<p>Die beobachteten Anteile unterscheiden sich um 4,9 Prozentpunkte. Bezogen auf die fettarme Gruppe sind das rund 22 % weniger. Beide Zahlen beschreiben denselben Unterschied. Die Studie verglich außerdem, wie häufig ein erstes Ereignis im Zeitverlauf bei den bis dahin nicht Betroffenen eintrat. Je nach statistischer Anpassung lag dieses Verhältnis (Hazard Ratio) zwischen 0,719 (95-%-Konfidenzintervall 0,541 bis 0,957) und 0,753 (0,568 bis 0,998).</p>
<p>Die <a href="${external.cordio[1]}">CORDIOPREV-Studie</a> stammt aus einem Zentrum in Spanien. Rund 83 % waren Männer. Sie verglich ganze Ernährungsweisen bei bestehender KHK. Der Vorteil lässt sich weder einer Zutat zuordnen noch als persönliches Risiko vorhersagen. Zu den Geldgebern gehörten öffentliche Stellen und Stiftungen aus dem Olivenölbereich.</p></details>
<p>Eine Idee für die Küche ist ein Bohnensalat mit Gemüse und Olivenöl. Die Ernährung ergänzt die ärztliche Behandlung.</p>
<p>${fxLink('wirkung/blutdruck','Wie wirkt weniger Salz auf den Blutdruck?')}</p>
<section id="saltStudyPanel"><h2>Was bringt weniger Salz für den Blutdruck?</h2>
<p class="oneLine">Weniger Salz kann den Blutdruck senken. Wie groß der Unterschied ausfällt, hängt auch vom Ausgangsblutdruck ab. Die Grafik vergleicht eine salzärmere Ernährung mit der üblichen Salzmenge.</p>
<figure class="pressure"><h3>Unterschied beim oberen Blutdruckwert</h3>
<strong>−4,2 mmHg im Mittel</strong>
<div class="ci" aria-hidden="true"><i></i></div><div class="ticks" aria-hidden="true"><span>−6</span><span>−4</span><span>−2</span><span>0</span></div>
<figcaption>Die Linie zeigt das 95-%-Konfidenzintervall von −5,2 bis −3,2 mmHg. Es beschreibt die Unsicherheit des Mittelwerts. Bei einzelnen Menschen kann die Wirkung anders ausfallen.</figcaption></figure>
<p>Die 34 randomisierten Studien mit 3.230 Teilnehmenden dauerten mindestens vier Wochen. Der Unterschied zwischen den Gruppen entsprach im Mittel etwa 4,4 g Salz pro Tag, geschätzt aus der Natriumausscheidung im Urin. Diese Menge ist kein Tagesziel.</p>
<details><summary>Welche Rolle spielt der Ausgangsblutdruck?</summary>
<p>In der <a href="${external.salt[1]}">Cochrane-Übersicht</a> lag der obere Wert mit weniger Salz im Mittel um folgende Beträge niedriger als mit der üblichen Menge.</p>
<ul><li>Bei Bluthochdruck um 5,4 mmHg (95-%-Konfidenzintervall 4,2 bis 6,6)</li><li>Bei normalem Blutdruck um 2,4 mmHg (1,3 bis 3,6)</li></ul>
<p>Das sind Mittelwerte aus verschiedenen Studiengruppen. Die tatsächliche Salzreduktion war nicht überall gleich. Untersucht wurde hier der Blutdruck. Wie viele Herzinfarkte vermieden wurden, lässt sich daraus nicht ablesen.</p></details>
<p>Vergleiche beim Einkauf zwei Brote oder Aufstriche je 100 g und rechne auf deine Portion um. Wie sich 0,3 g weniger Salz auf einem Brot auf deinen Blutdruck auswirken, lässt sich daraus nicht berechnen.</p>
<p>${fxLink('wirkung','Zur Studie über mediterrane Ernährung bei KHK')}</p></section>`,'cordio fatQuality salt salts dge',['visualisierungen/salz','Salz in der Mahlzeit entdecken']);
// Jede kurze Antwort hat ihren Beleg direkt bei der Aussage.
const evidenceGrid=cards=>grid(cards.map(([question,answer,keys])=>[question,
 answer+'<br><small>'+keys.split(' ').map(key=>link(external[key][1],external[key][0])).join(' · ')+'</small>']));
pageFx('fragen','Was ist dran?','Bei Ernährungstipps lohnt es sich, nach Menge, Zeitraum und Vergleich zu fragen. Hier findest du kurze Antworten zu Soja, Süßstoffen, Essenszeiten und mehr. Die Quellen stehen bei jeder Antwort.',evidenceGrid([
 ['Senkt Soja das Testosteron?','Eine Metaanalyse von 41 klinischen Studien fand bei Männern keinen statistisch belastbaren Einfluss von Soja oder Isoflavonen auf die untersuchten Testosteron- und Östrogenspiegel. Das lässt sich nicht auf jede Hormonfrage übertragen.','soya'],
 ['Ist Verarbeitung immer ungünstig?','In einer Klinik aßen 20 Erwachsene mit hochverarbeiteter Kost rund 500 kcal täglich mehr als mit unverarbeiteter Kost (je zwei Wochen). Eine zweite Studie verglich zwei Speisepläne nach britischen Ernährungsempfehlungen. Nach je acht Wochen sank das Gewicht mit beiden, mit weniger verarbeiteter Kost im Mittel stärker. Daraus lässt sich kein Urteil über einzelne Lebensmittel wie Dosenbohnen ableiten.','process menus'],
 ['Sind Süßstoffe eine Abnehmstrategie?','Beim Ersatz von Zucker lassen sich Kalorien sparen. Für langfristige Gewichtskontrolle rät die WHO bedingt von Süßstoffen als Strategie ab. Die Empfehlung nimmt Menschen mit bestehendem Diabetes aus. Wasser ist eine einfache erste Wahl.','sweet'],
 ['Muss ich Obst wegen Fruktose meiden?','Ganze Früchte gehören zu einer abwechslungsreichen Ernährung. Sie liefern Ballaststoffe und müssen gekaut werden. Zucker in Säften zählt bei der WHO zu den freien Zuckern, der in ganzen Früchten nicht. Bei Unverträglichkeit individuell anpassen.','dge sugar'],
 ['Muss ich abends aufhören zu essen?','Ein Essensfenster von 8 bis 16 Uhr brachte Erwachsenen mit Adipositas zusätzlich zum Kaloriendefizit nach zwölf Monaten keinen gesicherten Gewichtsvorteil. Auch eine Cochrane-Übersicht fand beim Abnehmen mit Intervallfasten gegenüber üblicher Ernährungsberatung wenig bis keinen Unterschied. Die Sicherheit dieser Schätzung ist gering.','time eatingWindow'],
 ['Brauche ich Eiweißpulver?','Wenn Lebensmittel den Bedarf bereits decken, ist ein Pulver dafür entbehrlich. Bei wenig Zeit kann es praktisch sein. Prüfe zunächst die ganze Tagesmenge. '+fxLink('bedarf','Eiweißbedarf einordnen'),'sport'],
 ['Ist glutenfrei für alle besser?','Bei Zöliakie ist eine strikt glutenfreie Ernährung notwendig. Ohne entsprechende Erkrankung liefert das Etikett „glutenfrei“ allein keinen Maßstab für die Ernährungsqualität.','gluten']
]),'soya process menus sweet dge sugar time eatingWindow sport gluten',['wirkung','Den Effekt einer Studie einordnen']);


pageFx('leben','Wenn sich der Bedarf verändert','Was dein Körper braucht, kann sich mit dem Alter, beim Sport oder durch eine Erkrankung ändern. Hier kannst du nachlesen, worauf es in deiner Situation ankommt und wann sich eine Beratung lohnt.',evidenceGrid([
 ['Im höheren Alter','Bei ungewolltem Gewichtsverlust, wenig Appetit oder nachlassender Kraft früh beraten lassen. Kleine energiereiche Mahlzeiten können dann hilfreicher sein als große Portionen mit wenig Energie. '+fxLink('bedarf','Referenzwerte'),'geriatrics'],
 ['Kraftsport','Belastung und Erholung zusammen planen. Eine Mahlzeit mit Kohlenhydraten und Eiweiß kann z. B. aus Reis, Tofu und Gemüse bestehen. '+fxLink('tage','Beispieltage'),'sport'],
 ['Schwangerschaft und Stillzeit','Schon bei Schwangerschaftsplanung Folsäure zusätzlich einnehmen. Wer erst kurz vor oder während der Schwangerschaft beginnt, sollte die passende Menge frühzeitig klären. Auch Jod, Eisen, die Omega-3-Fettsäure DHA und sichere Lebensmittel mit der betreuenden Praxis besprechen.','folic pregnancy'],
 ['Kinder','Biete regelmäßig verschiedene Lebensmittel an und achte auf Hunger und Sättigung. Bei Kleinkindern Konsistenz und Stückgröße anpassen. Erwachsenenrechner und Abnehmziele passen hier nicht.','child'],
 ['Vegan in besonderen Lebensphasen','In Schwangerschaft, Stillzeit, Kindheit, Jugend und im höheren Alter ist eine besonders sorgfältige Planung nötig. Die DGE empfiehlt qualifizierte Beratung. Auch hier ist ein Vitamin-B₁₂-Präparat erforderlich.','vegan'],
 ['Diabetes','Die Menge verfügbarer Kohlenhydrate, Ballaststoffe und die ganze Mahlzeit betrachten. Bei Insulin oder Medikamenten mit Unterzuckerungsrisiko größere Ernährungsänderungen mit dem Behandlungsteam planen.','diabetes'],
 ['Chronische Nierenkrankheit','Eiweißziele hängen unter anderem vom Stadium, einer Dialyse und dem Ernährungszustand ab. Kalium und Phosphat nur nach individuellem Befund begrenzen.','kidney']
]),'protein geriatrics sport folic pregnancy child vegan diabetes kidney',['beratung','Ein Thema für das nächste Gespräch wählen']);
pageFx('onehealth','Was verbindet unseren Teller mit One Health?','„One Health“ beschreibt, wie eng die Gesundheit von Menschen, Tieren, Pflanzen und ihren Lebensräumen zusammenhängt. Schon bei einer Mahlzeit lohnt deshalb ein Blick auf die Herkunft der Zutaten.',`<div class="fxHighlight"><h2>Was lässt sich an einer Bolognese erkennen?</h2>Wenn du die Hälfte des Rinderhacks durch Sojagranulat ersetzt, kannst du die Nährwerte beider Varianten vergleichen. Wie die Tiere gelebt haben, bleibt offen. ${fxLink('einstieg/kapitel/alltag/bolognese/halb','Beispiel ansehen')}</div>`+grid([
 ['Menschen','Sojagranulat bringt Ballaststoffe ins Gericht. Wie sich ein Tausch langfristig auswirkt, hängt von der übrigen Ernährung ab. '+fxLink('klein','Mengen verändern')],
 ['Tiere','Platz, Beschäftigung, Gesundheit und Transport sind verschiedene Fragen. Ein Label kann Vorgaben zur Haltung belegen. Für Aussagen über Verletzungen oder Erkrankungen braucht es zusätzliche Beobachtungen. '+fxLink('gesellschaft','Tierwohl prüfen')],
 ['Ökosysteme','Futteranbau und Tierhaltung brauchen Fläche, Wasser und Energie. Trockenheit vor Ort beeinflusst, wie schwer der Wasserbedarf wiegt. '+fxLink('umwelt','Umweltwirkungen')],
 ['Gesellschaft','Bezahlbarkeit, verfügbare Zeit und Arbeitsbedingungen in der Lieferkette prägen unsere Wahl. Ein hoher Preis verrät wenig darüber, wie viel bei den Beschäftigten ankommt. '+fxLink('budget','Kassenbon ansehen')]
])+`<h2>Ein gemeinsames Risiko</h2><p>Werden Antibiotika zu häufig oder falsch eingesetzt, können sich resistente Bakterien leichter durchsetzen. Sie können sich zwischen Menschen, Tieren und Umwelt verbreiten. Infektionen vorbeugen, Tiere gesund halten und Antibiotika gezielt einsetzen gehören deshalb zusammen. Aus einer einzelnen Portion lässt sich keine persönliche Resistenzgefahr berechnen.</p>`,'health amr cows wbae ifeu mri',['gesellschaft','Eine Lieferkette ansehen']);
// Das eingegebene Haushaltsbudget bleibt beim Wechsel des Warenkorbs gleich.
const consult=[
 ['Blutdruck','Wo steckt schon Salz drin?','Vergleiche Brot und Belag bei der tatsächlich gegessenen Menge.','Probiere einmal Hummus statt Käse. Prüfe den Salzgehalt beider Produkte.','visualisierungen/salz','salt'],
 ['LDL-Cholesterin','Welche Fettquelle nutze ich täglich?','Tausche einen Teil gesättigter Fette gegen ungesättigte.','Verwende für die Gemüsepfanne raffiniertes Rapsöl anstelle von Butter.','ernaehrung','fatQuality'],
 ['Typ-2-Diabetes','Was trinke ich zum Essen?','Getränke sind ein guter Ausgangspunkt, um Zucker und Kohlenhydratmenge zu betrachten.','Wähle zu einer Mahlzeit Wasser. Bei Insulin oder Unterzuckerungsrisiko größere Änderungen absprechen.','abnehmen/getraenk','diabetes'],
 ['Metabolische Fettleber','Was kann ich regelmäßig verändern?','Zuckerreiche Getränke, Essgewohnheiten und Bewegung gemeinsam betrachten.','Ersetze eine Limonade durch Wasser und plane nach dem Essen einen Spaziergang, wenn das zu dir passt.','halten','liver'],
 ['Adipositas','Was hält mich satt?','Volumen, Eiweiß und Ballaststoffe können die Sättigung unterstützen.','Probiere mehr Gemüse zu einer Mahlzeit. Achte danach darauf, wie lange du dich angenehm satt fühlst.','abnehmen/volumen','obesity'],
 ['Muskelerhalt','Wie erhalte ich im Alltag meine Kraft?','Eiweiß und regelmäßige Muskelbelastung zusammen denken.','Plane eine eiweißhaltige Mahlzeit und einen zu dir passenden Krafttermin.','muskeln','exercise'],
 ['Pflanzenbetonte Ernährung','Wo fange ich an?','Ein vertrautes Gericht reicht für den ersten Versuch.','Ersetze in der nächsten Bolognese die Hälfte des Hacks durch eingeweichtes Sojagranulat. Bei veganer Ernährung B₁₂ supplementieren.','klein','vegan']
];
pageFx('beratung','Was möchte ich beim nächsten Termin fragen?','Eine konkrete Frage aus deinem Alltag kann das Gespräch in der Praxis erleichtern. Wähle ein Thema. Die Karte mit einer Frage, einer Idee und Platz für Notizen kannst du ausdrucken oder als PDF speichern.',`<div class="fxControls">${optsFx('fxTalk','Gesprächsthema',consult.map(x=>x[0]))}<button id="fxPrint">Drucken oder als PDF sichern</button></div>${outFx('fxHandout')}`,'dge fatQuality diabetes hypo obesity exercise liver vegan',['tage','Eine Tagesmahlzeit besprechen'],()=>{
 const [topic,title,reason,doIt,to,src]=consult[ix('fxTalk')];
 $('fxHandout').innerHTML=`<div class="fxCard"><div class="eyebrow">Foodie · ${topic}</div><h2>${title}</h2><p>${reason}</p><p class="fxNotice"><b>Ein Versuch für diese Woche</b><br>${doIt}</p><h3>Wann passt das zu mir?</h3><div class="fxWrite"></div><h3>Was hat gut funktioniert?</h3><div class="fxWrite"></div><div class="fxBetween"><div>${fxLink(to,'Beispiel auf Foodie')}<br><small>${link(external[src][1],external[src][0])} · 19.12.2026<br>Zur Orientierung, keine individuelle Therapie.</small></div><img width="112" height="112" src="${homeURL.href}qr-${ix('fxTalk')}.svg" alt="QR-Code zum Beispiel"></div></div>`;
});
$('fxPrint').onclick=()=>{document.body.classList.add('fxPaper');window.print()};
window.addEventListener('afterprint',()=>document.body.classList.remove('fxPaper'));
pageFx('autor','Über Foodie','Foodie ist mein unabhängiges Projekt rund um Ernährung. Hier kannst du nachlesen, was gesunde Ernährung ausmacht, und selbst vergleichen, wie sich deine Wahl auf Umwelt und Kosten auswirkt.',`<div class="fxSplit"><article class="fxCard"><h2>Wie die Idee entstand</h2><p>Ich wollte herausfinden, wie ich mich gesund und umweltbewusst ernähren kann. Besonders schwer fand ich es, verlässliche Angaben zur Menge und Qualität pflanzlicher Proteine mit Umweltdaten zu vergleichen. So entstand Foodie.</p><p>Zu einer guten Ernährung gehört für mich auch der Genuss. Ich möchte mich wohlfühlen und neue Gerichte entdecken. Mich interessiert auch, unter welchen Bedingungen Menschen unsere Lebensmittel herstellen. Wie wirkt sich das auf Tiere und andere Lebewesen aus? Was bedeutet es für Böden, Wasser und Klima?</p><p>Mit kurzen Erklärungen, Grafiken und Rechnern möchte ich diese Zusammenhänge verständlich machen. An einer <a href="#einstieg/kapitel/alltag/bolognese/halb">Bolognese</a> kannst du selbst ausprobieren, wie sich Nährwerte, Kosten und Klimabilanz ändern, wenn du einen Teil des Hacks durch Soja ersetzt.</p></article><article class="fxCard"><h2>Wer dahintersteht</h2><p>Ich bin Facharzt für Innere Medizin, Diabetologie und Endokrinologie. Ich entwickle Foodie als <strong>privates Hobbyprojekt</strong> für mich und teile es öffentlich mit allen, die sich für Ernährung interessieren. Foodie ist weder ein kommerzielles Produkt noch ein journalistisches Angebot.</p><p>Konzept und Inhalte stammen von mir. Bei der Programmierung und Aufbereitung unterstützt mich Codex.</p><p><a href="https://github.com/bummsgeordy">Mein GitHub-Profil ↗</a></p><p><a href="https://github.com/bummsgeordy/Foodie/issues">Fehler melden und Ideen einreichen ↗</a></p><small>GitHub-Beiträge sind öffentlich. Bitte keine persönlichen Gesundheitsdaten posten.</small></article></div><h2>Wie die Inhalte entstehen</h2><p>Die Auswahl orientiert sich an Fachgesellschaften, systematischen Übersichten und Originaldaten. Ich unterscheide zwischen Referenzwerten, gemessenen Effekten und Rechenbeispielen. Lebensmittelwerte schwanken. Preise sind Momentaufnahmen. KI-Bilder dienen der Illustration. Foodie bietet allgemeine Informationen und ersetzt keine medizinische Beratung.</p><p>Die Rechner arbeiten im Browser. Mengen und Preise werden nur auf Wunsch auf diesem Gerät gespeichert. Der Eiweißrechner speichert deine persönlichen Angaben nicht.</p>`,'project mri',['quellen','Daten und Methoden prüfen']);
($('einkauf').querySelector('[data-meal="muesli"]')||$('einkauf').querySelector('.panel')).insertAdjacentHTML('afterend',` ${fxLink('ersatz/drinks','Drinks vergleichen')}<h3>Was bedeutet „davon Zucker“?</h3><p>Die Nährwerttabelle zählt auch natürlich enthaltenen Zucker mit. Die Zutatenliste hilft dir, zugesetzte Zuckerarten zu erkennen. Vergleiche bei Getränken die Werte je 100 ml und den Preis je Liter.</p>`);
$('start').querySelector('.hero').insertAdjacentHTML('afterend',`<p class="fxNotice">„Balance“ gewichtet mehrere Ziele. Wähle einen Schwerpunkt, um die Reihenfolge zu ändern. Wie viel Eiweiß sinnvoll ist, hängt auch von Aktivität und Alter ab. ${fxLink('bedarf','Internationale Empfehlungen vergleichen')}</p>`);
$('tausch').querySelector('.panel').insertAdjacentHTML('afterend',`<div class="fxQuick">${fxLink('ersatz','Nährstoffe bei gleicher Menge vergleichen')}${fxLink('klein','Nur einen Teil ersetzen')}</div>`);

intro.einstieg='Fragen aus dem Alltag und ein schneller Vergleich von Zutaten, Nährwerten und Umweltwirkungen.';
intro.kochbuch='Wähle ein Rezept und folge den Zutaten Schritt für Schritt. Vergleiche Nährwerte, Kosten und Klimawirkung pro Portion.';
intro.etikett='Vergleiche Zutaten und Nährwerte je 100 g oder 100 ml und rechne die Angaben für deine eigene Portion um.';
const dailySources={
 kochbuch:'rezepte',etikett:'einkaufen',
 gerichte:'rezepte',kochen:'rezepte',alltag:'rezepte',klein:'tauschen',tausch:'tauschen',portionen:'tauschen',
 tage:'planen',teller:'planen',preise:'einkaufen',einkauf:'einkaufen',budget:'einkaufen'
};
function dailyLinks(id){
 const section=dailySources[id];
 if(!section)return '';
 const links=[['einstieg/kapitel/alltag/'+section,'Zurück zum Alltagsthema']];
 if(['kochbuch','gerichte','kochen','alltag','klein','budget','tage'].includes(id))links.push(['einstieg/kapitel/quellen/kueche','Zubereitung und Hygiene']);
 if(id==='etikett')links.push(['kochbuch','Rezepte mit Kochmodus']);
 if(['kochen','gerichte','alltag'].includes(id))links.push(['kochbuch','Alle Rezepte mit Kochmodus']);
 if(id==='kochen'||id==='alltag')links.push(['gerichte','Rezepte mit Mengen']);
 if(section!=='einkaufen')links.push(['einstieg/kapitel/quellen/rezeptdaten','Nährwerte und Bezugsgrößen']);
 if(id!=='kochen')links.push(['einstieg/kapitel/quellen/preisbeleg','Preise und Mengen']);
 return '<p>Abgleich am 19.12.2026</p>'+links.map(pair=>fxLink(...pair)).join(' ');
}
const oldSources={etikett:'dge mri',kochbuch:'mri ifeu',einstieg:'dge mri ifeu fr',abnehmen:'obesity hall nih exercise',start:'mri ifeu',ernaehrung:'dge mri vegan',umwelt:'ifeu fr',gesellschaft:'wbae cows',mix:'protein mri',gesundheit:'dge obesity',gerichte:'mri ifeu',portionen:'fr mri',einkauf:'dge milk labelEU',preise:'project',quellen:'project',atlas:'mri ifeu fr',fleisch:'dge mri hygiene'};
for(const [id] of pageIndex){
 if(id==='autor'){
  $(id).querySelector('.pageTry').outerHTML='<div class="projectLinks fxSources"><a href="#einstieg/kapitel/quellen">Quellen</a><a href="#quellen">Daten und Rechenwege</a><a href="#atlas">Lebensmitteldaten</a></div>';
  continue;
 }
 const keys=(sourceList[id]||oldSources[id]||'mri ifeu').split(' ');
 const el=$(id);
 if(!intro[id])intro[id]=el.querySelector('.oneLine')?.textContent.replace('Das Wichtigste in einem Satz','')||el.querySelector('p')?.textContent||pageIndex.get(id).page[2];
 const listLinks=list=>list.map(k=>link(external[k][1],external[k][0])).join(' ');
 const sources=['fragen','leben'].includes(id)?'<p>Die Belege stehen direkt bei der jeweiligen Antwort.</p>':id==='bedarf'?Object.entries(proteinRefs).map(([h,v])=>`<h3>${h}</h3>${listLinks(v.split(' '))}`).join(''):listLinks(keys);
 el.insertAdjacentHTML('beforeend',`<div class="fxSources"><h2>Quellen und Datenstand</h2>${dailySources[id]||['atlas','start','quellen'].includes(id)?'<p>Preisbeispiele vom 12. und 13. Dezember 2026. Die Angebote können sich ändern.</p>':''}${['bedarf','mix','ernaehrung','vergleich','ersatz','fragen','leben','fleisch'].includes(id)?'<p>Quellenabgleich am 19.12.2026 · <a href="#einstieg/kapitel/quellen/belege-ernaehrung">Grundlagen der Ernährung und Quellen</a></p>':''}${['gesundheit','abnehmen','beratung','wirkung','halten','muskeln'].includes(id)?'<p>Fachlicher Abgleich am 19.12.2026 · <a href="#einstieg/kapitel/quellen/belege-gesundheit">Gesundheit und Quellen</a></p>':''}${id==='onehealth'?'<p>Abgleich am 19.12.2026 · '+fxLink('einstieg/kapitel/quellen/'+('sozialbeleg'),'Belege im Kapitel Umwelt und Gesellschaft')+'</p>':''}${dailyLinks(id)}${sources}${id!=='quellen'?fxLink('quellen','Daten und Rechenwege'):''}</div>`);
}
// Fachquellen im eigenen Abschnitt am Seitenende bündeln. Belege in Detailkarten bleiben zugänglich.
for(const id of ['abnehmen','gesundheit','ernaehrung','fleisch','einkauf']){
 const source=$(id).querySelector('.fxSources'),urls=new Set([...source.querySelectorAll('a')].map(a=>a.href));
 for(const a of $(id).querySelectorAll('p a[href^="https://"]')){
  if(a.closest('details,.fxSources,table,.pageTry')||!a.textContent.trim())continue;

  if(!urls.has(a.href)){
   const original=a.cloneNode(true);
   const text=a.textContent.trim();
   original.textContent=({'in Studien':'Lebensmitteltausch und Herz-Kreislauf-Risiko · Metaanalyse','schont meist Klima und Böden':'DGE · Pflanzliche Ernährung und Umwelt'})[text]||text;
   source.append(original);urls.add(a.href)
  }
  a.replaceWith(a.textContent);
 }
}
const terms={alltag:'tankstelle büro arbeit ungekuhlt kuhlung kühlschrank kalt bahnhof kantine bäckerei lieferdienst schnell unterwegs zeit',bedarf:'protein eiweiß eiweiss sport tagesziel rechner dge efsa usa minimum sättigung',ersatz:'epa dha omega jod b12 fisch haferdrink soja tofu',kochen:'tofu tempeh seitan linsen',muskeln:'glp-1 glp1 muskeln diät kraft',klein:'bolognese hack tauschen',fragen:'soja süßstoff gluten zucker hormone',gesellschaft:'tierwohl',beratung:'ldl blutdruck diabetes drucken fettleber',umwelt:'saisonkalender wasser co2',leben:'schwangerschaft kinder alter nieren sport diabetes',budget:'billig kosten sparen geld'};
const sceneSlugs=['arbeit','tankstelle','bahnhof','supermarkt','buero','kantine','lieferdienst','ohne-kochen','5-minuten'];
const shortcuts=[
 ['klein/bolognese','Spaghetti Bolognese','Weniger Fleisch · halb so viel Hack','Sojagranulat'],
 ['klein/brot','Brotbelag wechseln','Gouda und Hummus auf Vollkornbrot','Pausenbrot Käse'],
 ['klein/reis','Reis und Linsen','Eine Beilage schrittweise tauschen'],
 ...menus.map(d=>['gerichte/'+d.slug,d.title,'Rezeptideen · drei Varianten',d.name+' '+d.variants.map(v=>v[0]).join(' ')+' vegan vegetarisch ohne Fleisch']),
 ['klein/curry','Tofu im Curry','Hähnchen schrittweise tauschen'],
 ['budget','Wochenbudget','Günstig einkaufen und Reste einplanen','günstiger preiswert günstig essen'],
 ['ersatz/hafer','Milch und Haferdrink','Calcium und Jod vergleichen','Hafermilch'],
 ...scenes.map((scene,i)=>['alltag/'+sceneSlugs[i],scene,'Alltag · passende Mahlzeiten',['Erdnussmus Pausenbrot','','Baeckerei','Kichererbsen ohne Küche','Buero','','','ohne Kochen Gemüsepfanne','5 Minuten schnell'][i]]),
 ['einstieg/wissen','Fragen aus dem Alltag','Sättigung, Trinken und Fettqualität','Vollkorn Frühstück Öl Ballaststoffe'],
 ['einstieg/ausprobieren','Schneller Vergleich','Bolognese, Curry und Brotzeit']
];
const searchItems=[
 ...shortcuts.map(([id,name,hint,extra=''])=>({page:[id,name,hint],words:norm([name,hint,extra].join(' '))})),
 ...Array.from(pageIndex,([id,{page}])=>({page,words:norm([...page.slice(1,3),terms[id],intro[id]].join(' '))}))
];
$('fxQuery').oninput=()=>{
 const q=norm($('fxQuery').value.trim());$('siteLinks').hidden=!!q;
 const words=q.split(/\s+/),seen=new Set();
 const hits=searchItems.filter(item=>{
  const id=item.page[0];
  if(seen.has(id)||!words.every(w=>item.words.includes(w)))return false;
  seen.add(id);return true;
 });
 $('fxMatches').innerHTML=!q?'':hits.map(x=>mapLink(x.page)).join('')||'<p>Kein Treffer. Probiere einen kürzeren Begriff.</p>';
};
window.foodVisit=(id,part)=>{
 if(id==='beratung'&&!window.foodReturn){
  const topic=new URL(location.href).searchParams.get('von');
  if(topic==='gesundheit/diabetes')$('fxTalk').value=2;
  else if(part==='kraft')$('fxTalk').value=5;
 }
 if(id==='einstieg'){
  showPath(part==='wissen');
  if(part==='folgen')$('impactDish').value=homeChoice;
 }
 if(id==='ersatz'&&!window.foodReturn){
  const pair={drinks:8,hack:4,hafer:2,hummus:5,lachs:3};
  if(Object.hasOwn(pair,part)){$('fxReplace').value=pair[part];$('fxEqual').value=100}
 }
 if(id==='alltag'&&!window.foodReturn&&sceneSlugs.includes(part))$('fxScene').value=sceneSlugs.indexOf(part);
 if(id==='abnehmen'&&window.foodReturn)drawModel();
 if(id==='klein'&&part&&!window.foodReturn){
  if(kitchenCount())$('swapCount').value=kitchenCount();
  const i=swapSlugs.indexOf(part.replace(/-(ganz|bisher)$/,''));
  if(i>=0){$('fxRecipe').value=i;$('fxBlend').value=part.endsWith('-ganz')?100:part.endsWith('-bisher')?0:50}
 }
 window.cookVisit?.(id,part);
 if(id==='etikett')window.foodieEtikett?.(part);
 renderers[id]?.();
 $('fxQuery').value='';$('fxQuery').oninput();
 const summary=(id==='wirkung'&&part==='blutdruck'?$('saltStudyPanel').querySelector('.oneLine').textContent:intro[id]).trim();
 const cut=summary.slice(0,170).match(/^.{25,}[.!?](?=\s|$)/u);
 document.querySelector('meta[name=description]').content=summary.length<=170?summary:cut?.[0]||summary.slice(0,167).replace(/\s+\S*$/u,'')+'…';
};

// Eine Datenquelle für Verzeichnis, Diagramm, Kochmodus und Berechnung.
((catalog)=>{
const {recipes,more}={"recipes":[{"id":"sesam","name":"Sesam-Ingwer-Tofu","originalTitle":"Sesame Ginger Tofu","originalCredit":"Jessica Laroche (Plant Based Jess)","type":["Hauptmahlzeit","Abendessen"],"devices":["Pfanne","Topf"],"active":20,"time":25,"focus":"Salz","key":"salt","idea":"Sieh im Ablauf, wann die Sauce zum Tofu kommt und was deine Auswahl je Portion verändert.","nodes":[{"key":"rice","minute":0,"title":"Reis kochen","icon":"rice","in":[],"add":[["37919",65,"Reis, trocken"]],"text":"Reis mit der auf der Packung angegebenen Wassermenge ohne Salz aufsetzen. Für dieses Beispiel passt Reis mit etwa 20 Minuten Garzeit. Brokkoli waschen und in kleine Röschen teilen.","short":"Reis nach Packungsangabe garen.","timer":20},{"key":"tofu","minute":5,"title":"Tofu braten","icon":"tofu","in":[],"add":[["37935",120,"Naturtofu"],["starch",5,"Maisstärke"],["38746",5,"Rapsöl"]],"text":"Festen Tofu trocken tupfen, in etwa 2 cm große Würfel schneiden und in der Stärke wenden. Im heißen Rapsöl in einer Lage 8–10 Minuten rundum goldbraun braten. Die Würfel zwischendurch wenden.","short":"Würfeln, in Stärke wenden und goldbraun braten.","timer":9},{"key":"sauce","minute":10,"title":"Sauce rühren","icon":"sauce","in":[],"add":[["soy",10,"Sojasauce",["light"]],["38957",5,"Ingwer"],["oil",3,"Sesamöl"],["maple",7,"Ahornsirup"],["garlic",3,"Knoblauch"],["starch",1.5,"Maisstärke"],["water",25,"Wasser"]],"text":"Während der Tofu brät, die zweite Menge Stärke im kalten Wasser glatt rühren. Ingwer und Knoblauch fein reiben. Beides mit Sojasauce, Sesamöl und Ahornsirup einrühren. Vor dem Eingießen nochmals rühren.","short":"Stärke kalt anrühren. Mit den übrigen Zutaten mischen.","timer":0},{"key":"side","minute":15,"title":"Brokkoli dämpfen","icon":"side","in":["rice"],"add":[["38192",150,"Brokkoli"]],"text":"In den letzten 5–7 Minuten die kleinen Röschen auf den Reis legen und zugedeckt mitdämpfen, bis sie bissfest sind. Alternativ separat dämpfen. Beides bis zum Anrichten warm halten.","short":"Die Röschen auf dem Reis zugedeckt mitgaren.","timer":5},{"key":"pan","minute":18,"title":"Tofu glasieren","icon":"pan","in":["tofu","sauce"],"add":[],"text":"Hitze reduzieren. Die Sauce über die knusprigen Tofuwürfel gießen. Unter Rühren 1–2 Minuten sanft köcheln, bis die Glasur am Tofu haftet. Wird sie zu dick, esslöffelweise Wasser einrühren.","short":"Sauce zum Tofu geben und 1–2 Minuten unter Rühren einkochen.","timer":2},{"key":"bowl","minute":20,"title":"Anrichten","icon":"bowl","in":["side","pan"],"add":[["sesame",5,"Sesam"]],"text":"Reis und Brokkoli auf Schalen verteilen. Tofu mit der ganzen Sauce daraufgeben. Sesam zum Schluss darüberstreuen.","short":"Sesam zum Schluss darüberstreuen.","timer":0}],"source":"https://recipetables.com/r/2c971a75c6","original":"https://plantbasedjess.com/sesame-ginger-tofu/","allergens":"Soja, Sesam, Weizen","note":"Die Stärke macht erst den Tofu knusprig und bindet später die Sauce. Beide Mengen sind getrennt aufgeführt. Vergleiche die beiden Sojasaucen bei gleicher Menge."},{"id":"ramen","name":"Vegetarische Ramen mit Pilzen und Sesam","type":["Hauptmahlzeit","Abendessen"],"devices":["Topf","Pfanne"],"active":25,"time":30,"focus":"Salz","key":"salt","idea":"Nudeln, Miso oder Brühe – welche Zutat bringt wie viel Salz in die Schale?","source":"https://recipetables.com/r/cbc3e12bb6","original":"https://www.justonecookbook.com/vegetarian-ramen/","originalTitle":"Vegetarian Ramen","originalCredit":"Namiko Hirasawa Chen (Just One Cookbook)","note":"Diese schnelle Variante nutzt frische Pilze für die Brühe. Die Nudeln garen direkt darin. Die Rechnung umfasst die ganze Brühe. Bleibt etwas davon übrig, nimmst du auch weniger Salz auf.","allergens":"Weizen, Soja und Sesam","nodes":[{"key":"rice","title":"Gemüse schneiden","minute":0,"icon":"veg","in":[],"add":[["38211",60,"Möhre"],["38433",50,"Blattspinat"],["37935",80,"Naturtofu"]],"text":"Möhre schälen und in feine Stifte schneiden. Spinat gründlich waschen und abtropfen lassen. Den Tofu trocken tupfen und in kleine Würfel schneiden.","short":"Möhre stifteln, Spinat waschen, Tofu würfeln."},{"key":"tofu","title":"Pilze anbraten","minute":5,"icon":"pot","in":[],"add":[["38256",100,"Champignons"],["38957",5,"Ingwer"],["garlic",2,"Knoblauch"],["38746",4,"Rapsöl"],["water",250,"Wasser"]],"text":"Pilze putzen, in Scheiben schneiden und im Topf im Öl etwa 4 Minuten braten. Ingwer und Knoblauch hineinreiben, kurz mitbraten. Mit dem Wasser ablöschen und zugedeckt 8 Minuten köcheln. Den Timer nach dem Aufgießen starten.","short":"Pilze bräunen, mit Ingwer und Knoblauch köcheln.","timer":8},{"key":"sauce","title":"Miso anrühren","minute":12,"icon":"sauce","in":[],"add":[["miso",8,"Miso-Paste"],["sesame",7,"Sesam"],["38581",150,"Sojadrink, ungesüßt"]],"text":"Sesam im Mörser oder mit dem Boden eines Glases auf einem Brett zerdrücken. Mit Miso und etwas Sojadrink glatt rühren, dann den Rest unterrühren.","short":"Sesam zerdrücken und mit Miso und Sojadrink verrühren."},{"key":"side","title":"Tofu braten","minute":16,"icon":"pan","in":["rice"],"add":[["38746",3,"Rapsöl"]],"text":"Tofu in der Pfanne im heißen Öl etwa 5 Minuten braten, dabei wenden. Möhre kurz mitbraten. Zum Schluss den Spinat zugeben und zusammenfallen lassen. Warm halten.","short":"Tofu bräunen, Möhre und Spinat zugeben.","timer":5},{"key":"pan","title":"Nudeln garen","minute":22,"icon":"noodles","in":["tofu","sauce"],"add":[["ramen",65,"Ramen, trocken"]],"text":"Nudeln in die kochende Pilzbrühe geben. Nach Packungsangabe garen, bei den Beispielnudeln etwa 4–5 Minuten. Die Misomischung einrühren und die Suppe noch einmal kurz erhitzen.","short":"Ramen in der Brühe garen, Misomischung einrühren.","timer":4},{"key":"bowl","title":"Anrichten","minute":28,"icon":"bowl","in":["side","pan"],"add":[["oil",2,"Sesamöl"]],"text":"Nudeln und Brühe auf tiefe Schalen verteilen. Tofu und Gemüse daraufgeben, mit Sesamöl beträufeln und sofort servieren.","short":"Mit Tofu, Gemüse und Sesamöl servieren."}]},{"id":"rotkohl","name":"Rotkohlsteaks mit Räuchertofu und Kartoffelstampf","type":["Hauptmahlzeit","Abendessen"],"devices":["Backofen","Topf","Pfanne"],"active":35,"time":60,"focus":"Fett","key":"fat","idea":"Was tragen die Würzpaste, das Öl für die Zwiebeln und der Räuchertofu zum Fettgehalt bei?","source":"https://recipetables.com/r/6eacaf2c0b","sameTitle":"https://www.koestlich-vegetarisch.de/herbstkueche-fuer-geniesser-2026","issue":"köstlich vegetarisch 5/2026, S. 16","note":"Während der Kohl im Ofen röstet, bleibt Zeit für den Stampf und die süßsauren Zwiebeln. Das Öl steht bei jedem Schritt einzeln. Für die Rechnung zählt beim Kohl das geputzte Gewicht.","allergens":"Soja, Weizen und Senf","nodes":[{"key":"rice","title":"Kohl rösten","minute":0,"icon":"oven","in":[],"add":[["redcabbage",240,"Rotkohl"],["38746",8,"Rapsöl"],["38318",6,"Senf"],["maple",5,"Ahornsirup"],["smoked",1,"Rauchpaprika"]],"text":"Ofen auf 180 °C Umluft vorheizen. Geputzten Rotkohl quer in etwa 2 cm dicke Scheiben schneiden und auf ein Blech mit Backpapier legen. Öl, Senf, Sirup und Paprika verrühren. Kohl beidseitig bestreichen und zunächst 20 Minuten rösten.","short":"Kohlscheiben mit Senfpaste bestreichen und rösten.","timer":20},{"key":"tofu","title":"Kartoffeln kochen","minute":12,"icon":"pot","in":[],"add":[["38587",230,"Kartoffeln, mehligkochend"]],"text":"Kartoffeln mit dünner Schale gründlich abbürsten, in etwa 2 cm große Stücke schneiden und knapp mit Wasser bedecken. Aufkochen. Ab jetzt etwa 18 Minuten köcheln lassen, bis sie sich leicht zerdrücken lassen. Abgießen, etwas Kochwasser auffangen.","short":"Kartoffelstücke weich kochen und abgießen.","timer":18},{"key":"sauce","title":"Zwiebeln schmoren","minute":20,"icon":"pan","in":[],"add":[["38201",50,"Zwiebel"],["38746",3,"Rapsöl"],["berries",20,"Wildpreiselbeeren im Glas"]],"text":"Zwiebeln in dünne Halbringe schneiden. In der Pfanne im Öl bei mittlerer Hitze etwa 8 Minuten weich und goldgelb schmoren. Die Preiselbeeren unterrühren.","short":"Zwiebeln goldgelb braten und Preiselbeeren einrühren.","timer":8},{"key":"side","title":"Tofu mitrösten","minute":30,"icon":"tofu","in":["rice"],"add":[["1",100,"Räuchertofu"]],"text":"Räuchertofu in knapp 1 cm dicke Scheiben schneiden. Kohl nach den ersten 20 Minuten vorsichtig wenden. Tofu dazulegen und alles weitere 15–20 Minuten rösten. Mit einer Gabel prüfen, ob der Kohl weich ist. Den Tofu bei Bedarf früher herausnehmen.","short":"Kohl wenden und mit dem Räuchertofu fertig rösten.","timer":15},{"key":"pan","title":"Stampf zubereiten","minute":40,"icon":"plate","in":["tofu","sauce"],"add":[["38581",40,"Sojadrink, ungesüßt"],["38324",0.2,"Pfeffer"]],"text":"Sojadrink im Kartoffeltopf erwärmen und die Kartoffeln darin grob zerstampfen. Bei Bedarf etwas Kochwasser zugeben. Pfeffern und warm halten. Kurz vor dem Servieren die Zwiebeln erwärmen und auf dem Stampf verteilen.","short":"Kartoffeln mit warmem Sojadrink stampfen, Zwiebeln daraufgeben."},{"key":"bowl","title":"Anrichten","minute":52,"icon":"plate","in":["side","pan"],"add":[],"text":"Rotkohlsteaks und Räuchertofu neben dem Stampf anrichten. Lose Kohlblätter und knusprige Ränder vom Blech mit auf die Teller geben.","short":"Rotkohl und Tofu mit dem Stampf servieren."}]},{"id":"rauchtofu","name":"Sandwich mit rauchig mariniertem Tofu","type":["Abendessen","Hauptmahlzeit"],"devices":["Pfanne"],"active":20,"time":50,"focus":"Salz","key":"salt","idea":"Wie viel Salz steckt schon im Brot und wie viel bringt die Marinade dazu?","source":"https://recipetables.com/r/1ec5b76007","original":"https://plantbasedjess.com/marinated-smoky-tofu-sandwich/","originalTitle":"Marinated Smoky Tofu","originalCredit":"Jessica Laroche (Plant Based Jess)","note":"Rauchpaprika gibt dem Naturtofu sein Aroma. Die Marinade wird in der Pfanne eingekocht. Die Rechnung nimmt an, dass du sie vollständig mitisst. Die 30 Minuten zum Durchziehen zählen zur Gesamtzeit.","allergens":"Soja, Weizen, Roggen und Senf","nodes":[{"key":"rice","title":"Tofu marinieren","minute":0,"icon":"tofu","in":[],"add":[["37935",120,"Naturtofu"],["soy",6,"Sojasauce",["light"]],["maple",6,"Ahornsirup"],["38318",4,"Senf"],["smoked",1,"Rauchpaprika"],["garlic",2,"Knoblauch"],["water",8,"Wasser"]],"text":"Festen Tofu trocken tupfen und in knapp 1 cm dicke Scheiben schneiden. Knoblauch fein reiben und mit den übrigen Zutaten in einer flachen Schale verrühren. Tofu darin wenden und zugedeckt für 30 Minuten in den Kühlschrank stellen.","short":"Tofu in der rauchigen Marinade kalt stellen.","timer":30},{"key":"tofu","title":"Belag schneiden","minute":20,"icon":"salad","in":[],"add":[["38529",20,"Eisbergsalat"],["38205",45,"Tomate"],["38203",35,"Gurke"]],"text":"Salatblätter waschen und trocken tupfen. Tomate und Gurke in dünne Scheiben schneiden. Gut abtropfen lassen, damit das Brot knackig bleibt.","short":"Salat trocknen, Gurke und Tomate aufschneiden."},{"key":"sauce","title":"Senfcreme rühren","minute":25,"icon":"sauce","in":[],"add":[["38240",20,"Sojajoghurt, ungesüßt"],["38318",3,"Senf"]],"text":"Joghurt und Senf verrühren. Die Creme bis zum Belegen in den Kühlschrank stellen.","short":"Sojajoghurt und Senf verrühren."},{"key":"side","title":"Tofu anbraten","minute":35,"icon":"pan","in":["rice"],"add":[["38746",4,"Rapsöl"]],"text":"Tofu aus der Marinade heben. In der Pfanne im Öl bei mittlerer Hitze von beiden Seiten je etwa 4 Minuten braten. Den Timer beim Wenden erneut starten. Die übrige Marinade zugeben und unter Wenden kurz einkochen, bis sie an den Scheiben haftet.","short":"Beide Seiten bräunen, Marinade kurz einkochen.","timer":4},{"key":"pan","title":"Brot belegen","minute":44,"icon":"bread","in":["tofu","sauce"],"add":[["38110",100,"Roggenvollkornbrot"]],"text":"Brot dünn mit der Creme bestreichen. Salat, Gurke und Tomate auf die unteren Scheiben legen. Einige Salatblätter für den Deckel zurücklegen.","short":"Brot bestreichen und mit Gemüse belegen."},{"key":"bowl","title":"Zusammenklappen","minute":47,"icon":"bread","in":["side","pan"],"add":[],"text":"Die warmen Tofuscheiben und die übrigen Salatblätter auf das Gemüse legen. Mit den restlichen Brotscheiben abdecken, leicht andrücken und quer halbieren.","short":"Tofu auflegen, Sandwich schließen und halbieren."}]},{"id":"miso","name":"Miso-Tempeh mit Nudeln, Brokkoli und Rotkohl","type":["Hauptmahlzeit","Abendessen"],"devices":["Backofen","Topf"],"active":25,"time":60,"focus":"Eiweiß","key":"protein","idea":"Wie viel Eiweiß kommt vom Tempeh und wie viel aus den Nudeln und dem Gemüse?","source":"https://recipetables.com/r/58170185e8","original":"https://plantbasedjess.com/miso-tempeh-noodle-bowl/","originalTitle":"Miso Tempeh Noodle Bowl","originalCredit":"Jessica Laroche (Plant Based Jess)","note":"Miso würzt hier zweimal. Ein Teil haftet am gebackenen Tempeh, der andere kommt frisch über die Nudeln. Die beiden Mengen sind getrennt angegeben und zählen jeweils einmal.","allergens":"Soja, Weizen und Sesam","nodes":[{"key":"rice","title":"Tempeh marinieren","minute":0,"icon":"sauce","in":[],"add":[["blv",110,"Tempeh natur"],["miso",6,"Miso-Paste"],["soy",3,"Sojasauce",["light"]],["maple",6,"Ahornsirup"],["garlic",2,"Knoblauch"],["water",10,"Wasser"]],"text":"Tempeh in 2 cm große Würfel schneiden. Knoblauch fein reiben und mit Miso, Sojasauce, Sirup und Wasser verrühren. Tempeh darin wenden und 20 Minuten abgedeckt im Kühlschrank ziehen lassen.","short":"Tempeh würfeln und in der Misomischung ziehen lassen.","timer":20},{"key":"tofu","title":"Gemüse vorbereiten","minute":10,"icon":"veg","in":[],"add":[["38192",130,"Brokkoli"],["redcabbage",60,"Rotkohl"]],"text":"Brokkoli waschen und in kleine Röschen teilen. Den zarten Teil des Stiels schälen und in dünne Scheiben schneiden. Rotkohl sehr fein hobeln. Ofen auf 200 °C Ober- und Unterhitze vorheizen.","short":"Brokkoli zerteilen, Kohl hobeln, Ofen vorheizen."},{"key":"sauce","title":"Dressing rühren","minute":17,"icon":"jar","in":[],"add":[["miso",4,"Miso-Paste"],["38957",3,"Ingwer"],["oil",3,"Sesamöl"],["water",12,"Wasser"]],"text":"Ingwer fein reiben und mit der zweiten Menge Miso, etwas warmem Wasser und Sesamöl in einer sauberen Schale glatt rühren. Bis zum Servieren beiseitestellen.","short":"Miso mit Ingwer, Wasser und Sesamöl verrühren."},{"key":"side","title":"Tempeh backen","minute":25,"icon":"oven","in":["rice"],"add":[],"text":"Tempeh mit der gesamten Marinade auf einem Blech mit Backpapier verteilen. Etwa 15 Minuten backen, dann wenden und weitere 8–10 Minuten bräunen. Der Timer erinnert ans Wenden. Bei abweichenden Garhinweisen die Packung beachten.","short":"15 Minuten backen, wenden und weitere 8–10 Minuten bräunen.","timer":15},{"key":"pan","title":"Nudeln garen","minute":38,"icon":"noodles","in":["tofu","sauce"],"add":[["37922",70,"Vollkornnudeln, trocken"]],"text":"Nudeln in ungesalzenem Wasser nach Packungsangabe kochen. Brokkoli für die letzten 4 Minuten mitgaren und den Timer starten, sobald er im Topf ist. Beides abgießen. Noch warm mit dem Rotkohl und dem Dressing mischen.","short":"Nudeln mit Brokkoli garen, mit Kohl und Dressing mischen.","timer":4},{"key":"bowl","title":"Anrichten","minute":52,"icon":"bowl","in":["side","pan"],"add":[["sesame",4,"Sesam"]],"text":"Nudeln und Gemüse auf Schalen verteilen. Den warmen Tempeh mit der gebackenen Glasur daraufsetzen. Mit Sesam bestreuen.","short":"Mit Ofentempeh und Sesam anrichten."}]},{"id":"hoisin","name":"Hoisin-Tofu mit Paprika und Reis","type":["Hauptmahlzeit","Abendessen"],"devices":["Topf","Pfanne"],"active":20,"time":25,"focus":"Salz","key":"salt","idea":"Wie viel Salz bringen Hoisin und Sojasauce gemeinsam in die Glasur?","source":"https://recipetables.com/r/1330516635","original":"https://plantbasedjess.com/easy-hoisin-tofu/","originalTitle":"Easy Hoisin Tofu","originalCredit":"Jessica Laroche (Plant Based Jess)","note":"Die Hoisin-Sauce ist schon süß und salzig. Deshalb kommt hier nur wenig Sirup dazu. Falls du eine andere Marke verwendest, vergleiche die Angaben je 100 g und wiege die Sauce ab.","allergens":"Soja, Weizen und Sesam","nodes":[{"key":"rice","title":"Reis kochen","minute":0,"icon":"rice","in":[],"add":[["37919",60,"Reis, trocken"]],"text":"Reis ohne Salzzugabe nach Packungsangabe garen. Für den Zeitplan passt eine Sorte mit etwa 20 Minuten Garzeit. Die Wassermenge an die Reissorte anpassen.","short":"Reis ohne Salzzugabe garen.","timer":20},{"key":"tofu","title":"Tofu braten","minute":4,"icon":"tofu","in":[],"add":[["37935",140,"Naturtofu"],["38746",5,"Rapsöl"]],"text":"Festen Tofu trocken tupfen und in 2 cm große Würfel schneiden. Im heißen Öl in einer großen Pfanne etwa 10 Minuten braten, zwischendurch wenden.","short":"Tofuwürfel im Öl rundum goldbraun braten.","timer":10},{"key":"sauce","title":"Glasur rühren","minute":9,"icon":"sauce","in":[],"add":[["hoisin",18,"Hoisin-Sauce"],["soy",3,"Sojasauce",["light"]],["maple",3,"Ahornsirup"],["garlic",2,"Knoblauch"],["oil",2,"Sesamöl"],["water",15,"Wasser"]],"text":"Während der Tofu brät, den Knoblauch fein reiben. Mit Hoisin, Sojasauce, Sirup, Sesamöl und Wasser zu einer glatten, dickflüssigen Sauce verrühren.","short":"Hoisin mit Knoblauch und den übrigen Zutaten glatt rühren."},{"key":"side","title":"Paprika schneiden","minute":13,"icon":"knife","in":["rice"],"add":[["37929",130,"Paprika, rot"]],"text":"Paprika waschen, entkernen und in feine Streifen schneiden. Bis zum Anrichten beiseitelegen. Später roh auf dem Reis verteilen, damit sie knackig bleibt.","short":"Paprika in feine Streifen schneiden und zum Reis geben."},{"key":"pan","title":"Tofu glasieren","minute":18,"icon":"pan","in":["tofu","sauce"],"add":[],"text":"Hitze auf mittlere Stufe reduzieren. Die Sauce zum gebräunten Tofu geben und unter Wenden etwa 2 Minuten einkochen. Sobald sie an den Würfeln haftet, die Pfanne vom Herd nehmen.","short":"Sauce mit dem Tofu kurz einkochen.","timer":2},{"key":"bowl","title":"Anrichten","minute":21,"icon":"bowl","in":["side","pan"],"add":[["sesame",4,"Sesam"]],"text":"Reis mit der rohen Paprika anrichten. Tofu und die restliche Glasur aus der Pfanne darübergeben. Zum Schluss Sesam darüberstreuen.","short":"Mit Tofu, Glasur und Sesam servieren."}]},{"id":"ingwer","name":"Ingwer-Tofu mit Brokkoli und Reis","type":["Hauptmahlzeit","Abendessen"],"devices":["Pfanne","Topf"],"active":20,"time":30,"idea":"Wie verändern Tofu und Sauce die Salzmenge auf deinem Teller?","key":"salt","note":"Erdnussmus bindet die Sauce. Wechsle zwischen Natur- und Räuchertofu und achte darauf, wie sich das Salz im ganzen Gericht verändert.","allergens":"Soja, Erdnüsse, Weizen","focus":"Salz","nodes":[{"key":"rice","minute":0,"title":"Reis garen","icon":"rice","in":[],"add":[["37919",65,"Reis, trocken"]],"text":"Reis nach Packungsangabe ohne Salz garen. Der Timer ist für Reis mit 20 Minuten Garzeit gedacht. Bei anderen Sorten gilt die Packungsangabe.","short":"Nach Packungsangabe garen.","timer":20},{"key":"tofu","minute":5,"title":"Tofu braten","icon":"tofu","in":[],"add":[["37935",120,"Naturtofu",["1"]],["38746",5,"Rapsöl"]],"text":"Den Tofu trocken tupfen, in kleine Würfel schneiden und im heißen Öl rundherum goldbraun braten. Dabei mehrfach wenden.","short":"Würfeln und goldbraun braten.","timer":8},{"key":"sauce","minute":10,"title":"Sauce rühren","icon":"sauce","in":[],"add":[["38957",5,"Ingwer"],["38559",15,"Erdnussmus"],["soy",10,"Sojasauce",["light"]],["water",30,"Wasser"]],"text":"Ingwer fein reiben. Mit Erdnussmus, Sojasauce und warmem Wasser zu einer glatten Sauce verrühren.","short":"Mit warmem Wasser glatt rühren."},{"key":"side","minute":15,"title":"Reis lockern","icon":"rice","in":["rice"],"add":[],"text":"Sobald der Reis gar ist, vorsichtig mit einer Gabel auflockern und zugedeckt warm halten.","short":"Gegarten Reis warm halten."},{"key":"pan","minute":18,"title":"Brokkoli garen","icon":"veg","in":["tofu","sauce"],"add":[["38192",150,"Brokkoli"]],"text":"Gewaschenen Brokkoli in kleine Röschen teilen. Zum Tofu geben, mit einem Schuss Wasser zugedeckt etwa 5 Minuten bissfest dünsten. Die Erdnusssauce unterrühren und einmal aufkochen.","short":"Zum Tofu geben, dünsten und die Sauce einrühren.","timer":5},{"key":"bowl","minute":26,"title":"Anrichten","icon":"bowl","in":["side","pan"],"add":[],"text":"Reis auf Schalen verteilen und den Tofu mit Brokkoli und der ganzen Sauce daraufgeben. Erst jetzt probieren und bei Bedarf nachwürzen.","short":"Tofu und Brokkoli über den Reis geben."}]},{"id":"hafer","name":"Warmer Apfelhafer mit Walnüssen","type":["Frühstück"],"devices":["Mikrowelle"],"active":5,"time":10,"idea":"Wie viel Zucker kommt aus der Frucht, wie viel aus dem Drink?","key":"sugar","note":"Auch der Apfel enthält von Natur aus Zucker. Beim Wechsel des Drinks siehst du, wie viel sich allein durch die Produktwahl ändert.","allergens":"Hafer, Soja, Walnüsse","focus":"Zucker","nodes":[{"key":"rice","minute":0,"title":"Hafer anrühren","icon":"jar","in":[],"add":[["37914",50,"Haferflocken"],["plain",200,"Sojadrink ohne Zucker",["sweet"]]],"text":"Flocken und Sojadrink in einer großen mikrowellengeeigneten Schale verrühren. Pro Portion eine eigene Schale verwenden und bei 600 Watt zunächst 2 Minuten erhitzen.","short":"Je Schale 2 Minuten bei 600 Watt erwärmen.","timer":2},{"key":"tofu","minute":1,"title":"Apfel raspeln","icon":"fruit","in":[],"add":[["38147",120,"Apfel"]],"text":"Den Apfel waschen und entkernen. Mit oder ohne Schale grob raspeln.","short":"Den gewaschenen Apfel grob reiben."},{"key":"sauce","minute":2,"title":"Nüsse hacken","icon":"knife","in":[],"add":[["38435",15,"Walnüsse"]],"text":"Walnüsse mit dem Messer grob hacken. Ein paar größere Stückchen geben dem Frühstück Biss.","short":"Walnüsse grob hacken."},{"key":"side","minute":3,"title":"Quellen lassen","icon":"jar","in":["rice"],"add":[],"text":"Die Haferflocken umrühren. Bei Bedarf in kurzen Intervallen weiter erwärmen. Danach 2 Minuten quellen lassen. Weitere Schalen nacheinander genauso zubereiten.","short":"Durchrühren und 2 Minuten ruhen lassen.","timer":2},{"key":"pan","minute":5,"title":"Obst mischen","icon":"fruit","in":["tofu","sauce"],"add":[],"text":"Apfel und einen Teil der Walnüsse vermengen. Die übrigen Nüsse für die Oberfläche aufheben.","short":"Einige Nüsse zum Bestreuen aufheben."},{"key":"bowl","minute":8,"title":"Anrichten","icon":"plate","in":["side","pan"],"add":[],"text":"Den geraspelten Apfel mit den Nüssen unter den warmen Hafer rühren. Mit den restlichen Walnüssen bestreuen.","short":"Unter die Flocken rühren und bestreuen."}]},{"id":"tempeh","name":"Glasierter Tempeh mit Paprika und Bulgur","type":["Hauptmahlzeit","Abendessen"],"devices":["Pfanne","Topf"],"active":20,"time":30,"idea":"Wie viel Eiweiß liefern Tempeh und Bulgur jeweils?","key":"protein","note":"Für diese Variante von „Sticky Tempeh“ nach Plant Based Jess süßt geriebener Apfel die Glasur. Paprika und Bulgur ergänzen den Tempeh. Beim Eiweiß kannst du die Beiträge der drei Zutaten vergleichen.","allergens":"Soja, Weizen","source":"https://recipetables.com/r/b90086b358","original":"https://plantbasedjess.com/sticky-tempeh/","originalTitle":"Sticky Tempeh","originalCredit":"Jessica Laroche (Plant Based Jess)","focus":"Eiweiß","nodes":[{"key":"rice","minute":0,"title":"Bulgur garen","icon":"pot","in":[],"add":[["38917",60,"Bulgur, trocken"]],"text":"Den Bulgur nach Packungsangabe in Wasser ohne Salzzugabe garen und quellen lassen.","short":"Nach Packungsangabe garen."},{"key":"tofu","minute":5,"title":"Tempeh braten","icon":"pan","in":[],"add":[["blv",100,"Tempeh"],["38746",6,"Rapsöl"],["37929",150,"rote Paprika"]],"text":"Tempeh in schmale Streifen schneiden und nach Packungsangabe in Rapsöl durchbraten. Die Paprika waschen, entkernen und in Streifen schneiden. Mitbraten, bis sie noch etwas Biss hat.","short":"Tempeh durchbraten, Paprika mitbraten."},{"key":"sauce","minute":10,"title":"Glasur rühren","icon":"sauce","in":[],"add":[["38147",37.5,"Apfel"],["38957",5,"Ingwer"],["light",10,"Sojasauce, salzreduziert",["soy"]]],"text":"Diesen Teil des gewaschenen und entkernten Apfels fein reiben. Ingwer dazureiben, Sojasauce und einen Schuss Wasser einrühren.","short":"Apfel und Ingwer fein reiben, Sauce einrühren."},{"key":"side","minute":16,"title":"Bulgur lockern","icon":"pot","in":["rice"],"add":[],"text":"Den fertigen Bulgur mit einer Gabel auflockern und warm halten.","short":"Mit einer Gabel auflockern."},{"key":"pan","minute":20,"title":"Glasieren","icon":"pan","in":["tofu","sauce"],"add":[],"text":"Die Apfelglasur zu Tempeh und Paprika geben. Unter Rühren etwa 3 Minuten sanft einkochen, bis sie an den Streifen haftet.","short":"Glasur in der Pfanne einkochen.","timer":3},{"key":"bowl","minute":25,"title":"Anrichten","icon":"plate","in":["side","pan"],"add":[["38147",37.5,"Apfel"]],"text":"Die zweite Apfelmenge in feine Stifte schneiden. Tempeh und Paprika auf dem Bulgur anrichten und mit den frischen Apfelstiften bestreuen.","short":"Mit frischen Apfelstiften servieren."}]},{"id":"blech","name":"Ofenkartoffeln mit Paprika und Hummus","type":["Abendessen","Hauptmahlzeit"],"devices":["Backofen"],"active":15,"time":45,"idea":"Was tragen die einzelnen Zutaten zu den Ballaststoffen bei?","key":"fiber","note":"Kartoffeln, Paprika und Hummus liefern jeweils Ballaststoffe. Achte beim Vergleich darauf, wie viel von jeder Zutat tatsächlich auf dem Teller landet.","allergens":"Sesam, sofern im Hummus enthalten","focus":"Ballaststoffe","nodes":[{"key":"rice","minute":0,"title":"Blech belegen","icon":"oven","in":[],"add":[["38587",250,"Kartoffeln"],["37929",150,"rote Paprika"],["38746",8,"Rapsöl"]],"text":"Backofen auf 200 °C Ober- und Unterhitze vorheizen. Gewaschene Kartoffeln in dünne Spalten, entkernte Paprika in große Stücke schneiden. Mit Öl mischen, auf dem Blech verteilen und in den heißen Ofen schieben. Den Timer beim Einschieben starten. Nach 15 Minuten wenden.","short":"Bei 200 °C backen. Nach 15 Minuten wenden.","timer":15},{"key":"tofu","minute":12,"title":"Gurke würfeln","icon":"knife","in":[],"add":[["38203",70,"Gurke"]],"text":"Gurke waschen, längs in schmale Streifen und anschließend in feine Würfel schneiden.","short":"Gurke fein würfeln."},{"key":"sauce","minute":16,"title":"Hummus rühren","icon":"jar","in":[],"add":[["43318",65,"Hummus"],["38178",4,"Basilikum"]],"text":"Basilikum waschen und klein schneiden. Mit Hummus und einem Schuss Wasser cremig rühren.","short":"Mit Basilikum und Wasser glatt rühren."},{"key":"side","minute":25,"title":"Gemüse wenden","icon":"oven","in":["rice"],"add":[],"text":"Nach etwa 15 Minuten im Ofen alles wenden und etwa 15 Minuten weiterbacken. Kartoffeln mit einer Gabel prüfen. Sie sollen weich und goldgelb sein.","short":"Weitere 15 Minuten goldgelb backen.","timer":15},{"key":"pan","minute":28,"title":"Dip mischen","icon":"salad","in":["tofu","sauce"],"add":[],"text":"Gurkenwürfel unter den Hummus heben und bis zum Servieren kühl stellen.","short":"Gurkenwürfel unter den Hummus heben."},{"key":"bowl","minute":41,"title":"Anrichten","icon":"plate","in":["side","pan"],"add":[],"text":"Die heißen Kartoffelspalten und die Paprika mit dem kühlen Dip servieren.","short":"Mit dem kühlen Dip servieren."}]},{"id":"snack","name":"Knusprige Kichererbsen mit Currydip","type":["Snack"],"devices":["Airfryer"],"active":6,"time":22,"idea":"Was verändert die Wahl des Skyrs am Fettgehalt?","key":"fat","note":"Bei diesem Snack liegt der Unterschied oft im Dip. Wechsle die Skyrsorte und vergleiche den Fettgehalt pro Portion.","allergens":"Milch, Senf im Currypulver","focus":"Fett","nodes":[{"key":"rice","minute":0,"title":"Rösten","icon":"oven","in":[],"add":[["45895",100,"Kichererbsen, abgetropft"],["38746",4,"Rapsöl"]],"text":"Kichererbsen aus der Dose abgießen, abwiegen und gründlich trocken tupfen. Mit Öl mischen und in einer Lage im Airfryer bei 180 °C zunächst 7 Minuten rösten.","short":"Im Airfryer bei 180 °C rösten.","timer":7},{"key":"tofu","minute":3,"title":"Skyr rühren","icon":"jar","in":[],"add":[["skyr",70,"Skyr Natur",["cream"]]],"text":"Skyr in ein Schälchen geben und glatt rühren.","short":"Skyr glatt rühren."},{"key":"sauce","minute":4,"title":"Curry abmessen","icon":"sauce","in":[],"add":[["22",1,"Currypulver"]],"text":"Mildes Currypulver abmessen. Wer wenig Schärfe mag, kann zunächst einen Teil zurückhalten.","short":"Currypulver abmessen."},{"key":"side","minute":9,"title":"Korb schütteln","icon":"oven","in":["rice"],"add":[],"text":"Den Korb schütteln und weitere 5–9 Minuten rösten. Gegen Ende regelmäßig prüfen, ob die Kichererbsen schon knusprig sind.","short":"Noch 5–9 Minuten rösten.","timer":5},{"key":"pan","minute":11,"title":"Dip würzen","icon":"jar","in":["tofu","sauce"],"add":[],"text":"Currypulver sorgfältig mit dem Skyr verrühren. Den Dip bis zum Servieren kühl stellen.","short":"Curry unter den Skyr rühren."},{"key":"bowl","minute":19,"title":"Servieren","icon":"plate","in":["side","pan"],"add":[],"text":"Kichererbsen kurz abkühlen lassen. Den Dip separat reichen, damit die Kichererbsen knusprig bleiben.","short":"Kurz abkühlen lassen und den Dip dazu reichen."}]},{"id":"suppe","name":"Schnelle Pilzbrühe mit Vollkornnudeln","type":["Hauptmahlzeit","Abendessen"],"devices":["Topf","Pfanne"],"active":15,"time":25,"idea":"Wie viel Salz steckt in der Brühe, wenn du sie ganz mitisst?","key":"salt","note":"Für diese schnelle Alternative zu Ramen bräunst du Champignons direkt in der Pfanne. Die Salzangabe gilt für die gesamte Brühe, auch wenn am Ende etwas in der Schale bleibt.","allergens":"Weizen, Soja","focus":"Salz","nodes":[{"key":"rice","minute":0,"title":"Nudeln garen","icon":"noodles","in":[],"add":[["37922",70,"Vollkornnudeln, trocken"]],"text":"Wasser ohne Salz zum Kochen bringen und die Vollkornnudeln nach Packungsangabe bissfest garen.","short":"Nach Packungsangabe bissfest kochen."},{"key":"tofu","minute":4,"title":"Pilze braten","icon":"pan","in":[],"add":[["38256",150,"Champignons"],["37935",90,"Naturtofu"],["38746",5,"Rapsöl"],["38957",5,"Ingwer"]],"text":"Champignons putzen und in Scheiben schneiden. Tofu würfeln. Beides in einer tiefen Pfanne in Öl rundum anbraten. Ingwer fein reiben und kurz mitbraten.","short":"Pilze und Tofu bräunen, dann Ingwer zugeben."},{"key":"sauce","minute":10,"title":"Brühe mischen","icon":"sauce","in":[],"add":[["plain",130,"Sojadrink ohne Zucker"],["light",10,"Sojasauce, salzreduziert",["soy"]],["water",200,"Wasser"]],"text":"Wasser, Sojadrink und die abgemessene Sojasauce verrühren.","short":"Sojadrink, Sojasauce und Wasser verrühren."},{"key":"side","minute":14,"title":"Abgießen","icon":"noodles","in":["rice"],"add":[],"text":"Die garen Nudeln in ein Sieb abgießen und auf die Suppenschalen verteilen.","short":"Nudeln abgießen und auf Schalen verteilen."},{"key":"pan","minute":17,"title":"Aufgießen","icon":"pot","in":["tofu","sauce"],"add":[],"text":"Die Pilze und den Tofu mit der Brühe aufgießen. Aufkochen und bei kleiner Hitze etwa 3 Minuten ziehen lassen.","short":"Brühe aufgießen und kurz köcheln lassen.","timer":3},{"key":"bowl","minute":22,"title":"Suppe anrichten","icon":"noodles","in":["side","pan"],"add":[],"text":"Champignons und Tofu zu den Nudeln geben. Heiße Brühe darüber verteilen und sofort servieren.","short":"Brühe mit Pilzen und Tofu über die Nudeln geben."}]},{"id":"gurkenbrot","name":"Gurkenbrot mit Hummus oder Gouda","type":["Frühstück","Abendessen","Snack"],"devices":["Messer"],"time":5,"active":5,"key":"salt","idea":"Wie verändern 30 g Hummus oder Gouda die Salzmenge auf deinem Brot?","note":"Beim Belagwechsel bleibt das Brot gleich. So siehst du, wie viel Salz schon das Brot mitbringt und was der Belag ergänzt.","allergens":"Roggen, je nach Belag Sesam oder Milch","focus":"Salz","nodes":[{"key":"rice","minute":0,"title":"Brot schneiden","icon":"bread","in":[],"add":[["38110",100,"Roggenvollkornbrot"]],"text":"Roggenvollkornbrot in Scheiben schneiden. Wenn du es mitnehmen möchtest, eignen sich zwei gleich große Scheiben.","short":"Roggenvollkornbrot in Scheiben schneiden."},{"key":"tofu","minute":1,"title":"Gurke waschen","icon":"veg","in":[],"add":[["38203",70,"Gurke"]],"text":"Gurke waschen und die benötigte Menge abwiegen.","short":"Waschen und abwiegen."},{"key":"sauce","minute":2,"title":"Belag wählen","icon":"jar","in":[],"add":[["43318",30,"Hummus",["38277"]]],"text":"Hummus abmessen oder Gouda in dünne Scheiben schneiden. Bei vegetarischem Käse auf mikrobielles Lab achten.","short":"Hummus oder Gouda abwiegen."},{"key":"side","minute":3,"title":"Brot auslegen","icon":"bread","in":["rice"],"add":[],"text":"Die Brotscheiben auf einem Teller so verteilen, dass du alle gleichzeitig belegen kannst.","short":"Scheiben nebeneinanderlegen."},{"key":"pan","minute":3,"title":"Gurke hobeln","icon":"knife","in":["tofu","sauce"],"add":[],"text":"Gurke in dünne Scheiben schneiden und mit dem Belag bereitstellen.","short":"Gurke dünn aufschneiden."},{"key":"bowl","minute":4,"title":"Belegen","icon":"bread","in":["side","pan"],"add":[],"text":"Brot mit Hummus bestreichen oder mit Gouda belegen. Gurkenscheiben erst vor dem Servieren auflegen.","short":"Brot belegen, Gurke darauf verteilen."}]},{"id":"brotzeit","name":"Brotzeit mit Erdnussmus, Apfel und Möhre","type":["Frühstück","Snack"],"devices":["Messer"],"time":5,"active":5,"key":"fat","idea":"Wie viel Fett steuert das Erdnussmus zur Brotzeit bei?","note":"Wenn du unterwegs nur kurz Pause hast, kannst du die Brotzeit zu Hause vorbereiten. Die Menge Erdnussmus lässt sich direkt am Schritt ändern.","allergens":"Roggen, Erdnüsse","focus":"Fett","nodes":[{"key":"rice","minute":0,"title":"Brot schneiden","icon":"bread","in":[],"add":[["38110",120,"Roggenvollkornbrot"]],"text":"Das Roggenvollkornbrot in paarweise gleich große Scheiben schneiden.","short":"Brot in gleich große Scheiben schneiden."},{"key":"tofu","minute":1,"title":"Apfel waschen","icon":"fruit","in":[],"add":[["38147",150,"Apfel"]],"text":"Apfel gründlich unter fließendem Wasser abreiben. Die Menge bezieht sich auf den essbaren Teil.","short":"Den Apfel ganz lassen."},{"key":"sauce","minute":2,"title":"Möhre putzen","icon":"veg","in":[],"add":[["38211",100,"Möhren"]],"text":"Möhre gründlich waschen und die Enden entfernen.","short":"Möhre waschen und putzen."},{"key":"side","minute":3,"title":"Bestreichen","icon":"jar","in":["rice"],"add":[["38559",30,"Erdnussmus"]],"text":"Erdnussmus bei Bedarf im Glas umrühren. Auf die Brotscheiben streichen und diese zusammenklappen.","short":"Erdnussmus aufstreichen und Brot zusammenklappen."},{"key":"pan","minute":4,"title":"Abtrocknen","icon":"fruit","in":["tofu","sauce"],"add":[],"text":"Apfel und Möhre abtrocknen. Beide bleiben für den Transport ganz.","short":"Apfel und Möhre trocken tupfen."},{"key":"bowl","minute":4,"title":"Einpacken","icon":"bread","in":["side","pan"],"add":[],"text":"Das Brot neben Obst und Gemüse in eine Brotdose legen. Die Lagerhinweise zum Erdnussmus beachten.","short":"Getrennt in die Brotdose legen."}]},{"id":"gemuesepfanne","name":"Schnelle Gemüsepfanne mit Tofu und Brot","type":["Hauptmahlzeit","Abendessen"],"devices":["Pfanne"],"time":15,"active":12,"key":"protein","idea":"Wie viel Eiweiß liefern Erbsen, Tofu und Brot jeweils?","note":"Erbsen aus dem Tiefkühlfach und eine Scheibe Brot machen aus dem gebratenen Tofu eine schnelle Mahlzeit. Die Erbsen tragen auch zum Eiweiß bei.","allergens":"Roggen, Soja","focus":"Eiweiß","nodes":[{"key":"rice","minute":0,"title":"Brot schneiden","icon":"bread","in":[],"add":[["38110",80,"Roggenvollkornbrot"]],"text":"Vollkornbrot in Scheiben schneiden und beiseitelegen.","short":"Brot in Scheiben schneiden."},{"key":"tofu","minute":1,"title":"Tofu braten","icon":"tofu","in":[],"add":[["37935",150,"Naturtofu"],["38746",10,"Rapsöl"]],"text":"Tofu trocken tupfen und klein würfeln. In einer breiten Pfanne im heißen Rapsöl verteilen und unter Wenden goldbraun braten.","short":"Tofuwürfel im heißen Öl bräunen.","timer":5},{"key":"sauce","minute":3,"title":"Gemüse schneiden","icon":"veg","in":[],"add":[["38211",80,"Möhren"],["38557",150,"Erbsen, tiefgekühlt"]],"text":"Möhren waschen und in sehr dünne Stifte schneiden. TK-Erbsen abmessen und die Garzeit auf der Packung beachten.","short":"Möhren fein schneiden, Erbsen abmessen."},{"key":"side","minute":5,"title":"Brot teilen","icon":"bread","in":["rice"],"add":[],"text":"Brot in breite Streifen schneiden, damit du es gut zur Pfanne essen kannst.","short":"In breite Streifen schneiden."},{"key":"pan","minute":7,"title":"Gemüse garen","icon":"pan","in":["tofu","sauce"],"add":[],"text":"Möhren und Erbsen zum Tofu geben. Mit einem Schuss Wasser ablöschen und zugedeckt garen, bis die Erbsen nach Packungsangabe vollständig durchgegart sind. Bei Bedarf länger garen.","short":"Zum Tofu geben und vollständig durchgaren."},{"key":"bowl","minute":14,"title":"Anrichten","icon":"plate","in":["side","pan"],"add":[],"text":"Tofu, Erbsen und Möhren noch einmal gut durchschwenken, auf Teller geben und das Brot dazu reichen.","short":"Die Pfanne mit dem Brot servieren."}]},{"id":"linsenreis","name":"Linsenreis mit Paprika und Zwiebeln","type":["Hauptmahlzeit","Abendessen"],"devices":["Topf","Pfanne"],"time":35,"active":15,"key":"fiber","idea":"Was verändert sich, wenn du die Hälfte des Reises durch Linsen ersetzt?","note":"Die Mengen stammen aus der mittleren Einstellung des Reis-Linsen-Vergleichs. Beide Zutaten werden trocken gewogen und wegen ihrer Garzeiten separat gekocht.","allergens":"Packung der Linsen auf Hinweise zu Getreide prüfen","focus":"Ballaststoffe","nodes":[{"key":"rice","minute":0,"title":"Linsen garen","icon":"pot","in":[],"add":[["38575",40,"Linsen, trocken"]],"text":"Kleine Linsen wählen, die laut Packung ohne Einweichen in etwa 25 Minuten garen. Verlesen, spülen und in frischem Wasser nach Packungsangabe vollständig weich kochen.","short":"Linsen nach Packungsangabe vollständig garen.","timer":25},{"key":"tofu","minute":5,"title":"Reis aufsetzen","icon":"rice","in":[],"add":[["37919",40,"Reis, trocken"]],"text":"Den Reis separat mit der auf der Packung angegebenen Wassermenge aufsetzen und garen.","short":"In einem zweiten Topf garen."},{"key":"sauce","minute":10,"title":"Paprika braten","icon":"veg","in":[],"add":[["37929",150,"rote Paprika"],["38201",40,"Zwiebel"],["38746",8,"Rapsöl"]],"text":"Paprika waschen, entkernen und würfeln. Zwiebel schälen und klein schneiden. Zwiebel in Öl glasig anschwitzen, Paprika mitbraten, bis sie leicht gebräunt ist.","short":"Zwiebeln anschwitzen, Paprika mitbraten."},{"key":"side","minute":25,"title":"Linsen abgießen","icon":"pot","in":["rice"],"add":[],"text":"Sobald die Linsen weich sind, überschüssiges Wasser abgießen und kurz abtropfen lassen.","short":"Weiche Linsen abtropfen lassen."},{"key":"pan","minute":28,"title":"Reis schwenken","icon":"pan","in":["tofu","sauce"],"add":[],"text":"Den gegarten Reis mit einer Gabel auflockern und zu Paprika und Zwiebeln in die Pfanne geben. Kurz durchschwenken.","short":"Reis mit der Paprika mischen."},{"key":"bowl","minute":31,"title":"Linsen zugeben","icon":"plate","in":["side","pan"],"add":[],"text":"Die Linsen behutsam unterheben. Noch einmal gemeinsam erhitzen und auf Teller verteilen.","short":"Linsen unterheben und alles heiß servieren."}]},{"id":"burger-kichererbsen","name":"Kichererbsenburger mit Gouda und Kartoffelspalten","type":["Hauptmahlzeit","Abendessen"],"devices":["Backofen","Pfanne"],"time":40,"active":22,"key":"protein","idea":"Wie viel Eiweiß liefern Kichererbsen und Gouda im Burger?","note":"Die zerdrückten Kichererbsen binden das Patty zusammen mit Haferflocken. Für eine vegetarische Variante Gouda mit mikrobiellem Lab wählen.","allergens":"Weizen, Senf, Hafer, Milch","family":"burger","variant":0,"focus":"Eiweiß","nodes":[{"key":"rice","minute":0,"title":"Spalten backen","icon":"oven","in":[],"add":[["38587",160,"Kartoffeln"],["38746",4,"Rapsöl"],["38763",0.5,"Jodsalz"],["38324",0.3,"Pfeffer"]],"text":"Ofen auf 200 °C Ober- und Unterhitze vorheizen. Gewaschene Kartoffeln in dünne Spalten schneiden, mit Öl, Salz und Pfeffer mischen und auf einem Blech verteilen. Im heißen Ofen etwa 30 Minuten backen. Den Timer beim Einschieben starten. Nach der Hälfte wenden.","short":"Bei 200 °C etwa 30 Minuten backen. Zur Halbzeit wenden.","timer":15},{"key":"tofu","minute":8,"title":"Patty formen","icon":"knife","in":[],"add":[["45895",100,"Kichererbsen, abgetropft"],["37914",15,"Haferflocken"]],"text":"Kichererbsen aus der Dose abgießen, abwiegen und grob zerdrücken. Mit feinen Haferflocken und wenig Wasser verkneten. Pro Portion ein flaches Patty formen und kurz ruhen lassen.","short":"Kichererbsen zerdrücken und mit Haferflocken binden."},{"key":"sauce","minute":18,"title":"Belag richten","icon":"salad","in":[],"add":[["38113",70,"Weizenbrötchen"],["38205",45,"Tomaten"],["38529",25,"Eisbergsalat"],["38201",20,"Zwiebel"],["38318",10,"Senf"]],"text":"Salat und Tomate waschen, Salat trocken tupfen. Tomate und geschälte Zwiebel in dünne Scheiben schneiden. Brötchen aufschneiden, bei Bedarf kurz anrösten und mit Senf bestreichen.","short":"Gemüse schneiden und Brötchen mit Senf bestreichen."},{"key":"side","minute":22,"title":"Spalten wenden","icon":"oven","in":["rice"],"add":[],"text":"Nach etwa 15 Minuten Backzeit die Kartoffeln wenden. Noch etwa 15 Minuten backen, bis sie innen weich und außen goldgelb sind.","short":"Weitere 15 Minuten backen.","timer":15},{"key":"pan","minute":27,"title":"Patty braten","icon":"pan","in":["tofu","sauce"],"add":[["38746",4,"Rapsöl"],["38277",25,"Gouda"]],"text":"Pattys in der Pfanne in Öl von beiden Seiten goldbraun braten. Gouda auflegen, Pfanne abdecken und den Käse schmelzen lassen. Brötchen mit Senf und Gemüse bereitstellen.","short":"Patty beidseitig braten und Gouda darauf schmelzen."},{"key":"bowl","minute":38,"title":"Burger bauen","icon":"bread","in":["side","pan"],"add":[],"text":"Salat auf die untere Brötchenhälfte legen. Patty, Tomate und Zwiebel daraufschichten. Zuklappen und mit den heißen Kartoffelspalten servieren.","short":"Brötchen belegen und die Kartoffelspalten dazu reichen."}]},{"id":"burger-soja","name":"Soja-Hafer-Burger mit Kartoffelspalten","type":["Hauptmahlzeit","Abendessen"],"devices":["Backofen","Pfanne"],"time":40,"active":22,"key":"protein","idea":"Wie viel Eiweiß steckt in einem Patty aus Sojagranulat und Hafer?","note":"Die Granulatmenge ist das Trockengewicht. Erdnussmus und Haferflocken geben dem eingeweichten Soja Halt.","allergens":"Weizen, Senf, Soja, Hafer, Erdnüsse","family":"burger","variant":1,"focus":"Eiweiß","nodes":[{"key":"rice","minute":0,"title":"Spalten backen","icon":"oven","in":[],"add":[["38587",160,"Kartoffeln"],["38746",4,"Rapsöl"],["38763",0.5,"Jodsalz"],["38324",0.3,"Pfeffer"]],"text":"Ofen auf 200 °C Ober- und Unterhitze vorheizen. Gewaschene Kartoffeln in dünne Spalten schneiden, mit Öl, Salz und Pfeffer mischen und auf einem Blech verteilen. Im heißen Ofen etwa 30 Minuten backen. Den Timer beim Einschieben starten. Nach der Hälfte wenden.","short":"Bei 200 °C etwa 30 Minuten backen. Zur Halbzeit wenden.","timer":15},{"key":"tofu","minute":8,"title":"Patty formen","icon":"pot","in":[],"add":[["38236",35,"Sojagranulat, trocken"],["37914",20,"Haferflocken"],["38559",10,"Erdnussmus"]],"text":"Das Granulat nach Packungsangabe in heißem Wasser quellen lassen und gründlich ausdrücken. Mit feinen Haferflocken und Erdnussmus verkneten. Pro Portion ein flaches Patty formen.","short":"Eingeweichtes Granulat mit Haferflocken und Mus binden."},{"key":"sauce","minute":18,"title":"Belag richten","icon":"salad","in":[],"add":[["38113",70,"Weizenbrötchen"],["38205",45,"Tomaten"],["38529",25,"Eisbergsalat"],["38201",20,"Zwiebel"],["38318",10,"Senf"]],"text":"Salat und Tomate waschen, Salat trocken tupfen. Tomate und geschälte Zwiebel in dünne Scheiben schneiden. Brötchen aufschneiden, bei Bedarf kurz anrösten und mit Senf bestreichen.","short":"Gemüse schneiden und Brötchen mit Senf bestreichen."},{"key":"side","minute":22,"title":"Spalten wenden","icon":"oven","in":["rice"],"add":[],"text":"Nach etwa 15 Minuten Backzeit die Kartoffeln wenden. Noch etwa 15 Minuten backen, bis sie innen weich und außen goldgelb sind.","short":"Weitere 15 Minuten backen.","timer":15},{"key":"pan","minute":27,"title":"Patty braten","icon":"pan","in":["tofu","sauce"],"add":[["38746",4,"Rapsöl"]],"text":"Die Pattys in der Pfanne im heißen Öl braten, bis beide Seiten knusprig sind. Vorsichtig wenden. Brötchen mit Senf und Gemüse bereitstellen.","short":"Patty in Öl von beiden Seiten knusprig braten."},{"key":"bowl","minute":38,"title":"Burger bauen","icon":"bread","in":["side","pan"],"add":[],"text":"Salat auf die untere Brötchenhälfte legen. Patty, Tomate und Zwiebel daraufschichten. Zuklappen und mit den heißen Kartoffelspalten servieren.","short":"Brötchen belegen und die Kartoffelspalten dazu reichen."}]},{"id":"burger-rind","name":"Rindfleischburger mit Kartoffelspalten","type":["Hauptmahlzeit","Abendessen"],"devices":["Backofen","Pfanne"],"time":40,"active":22,"key":"protein","idea":"Wie viel vom Eiweiß des Burgers stammt aus dem Rinderhack?","note":"Die Kartoffelspalten und der Belag bleiben bei allen drei Burgern gleich. So kannst du die verschiedenen Pattys direkt vergleichen.","allergens":"Weizen, Senf","family":"burger","variant":2,"focus":"Eiweiß","nodes":[{"key":"rice","minute":0,"title":"Spalten backen","icon":"oven","in":[],"add":[["38587",160,"Kartoffeln"],["38746",4,"Rapsöl"],["38763",0.5,"Jodsalz"],["38324",0.3,"Pfeffer"]],"text":"Ofen auf 200 °C Ober- und Unterhitze vorheizen. Gewaschene Kartoffeln in dünne Spalten schneiden, mit Öl, Salz und Pfeffer mischen und auf einem Blech verteilen. Im heißen Ofen etwa 30 Minuten backen. Den Timer beim Einschieben starten. Nach der Hälfte wenden.","short":"Bei 200 °C etwa 30 Minuten backen. Zur Halbzeit wenden.","timer":15},{"key":"tofu","minute":14,"title":"Patty formen","icon":"knife","in":[],"add":[["41981",125,"Rinderhack"]],"text":"Das Hackfleisch getrennt vom Belag verarbeiten und pro Portion zu einem flachen Patty formen. Bis zum Braten kühl stellen. Für Rohes eigene Utensilien verwenden. Danach Hände mit Seife waschen und Geräte gründlich reinigen.","short":"Hack separat formen und bis zum Braten kühlen."},{"key":"sauce","minute":18,"title":"Belag richten","icon":"salad","in":[],"add":[["38113",70,"Weizenbrötchen"],["38205",45,"Tomaten"],["38529",25,"Eisbergsalat"],["38201",20,"Zwiebel"],["38318",10,"Senf"]],"text":"Salat und Tomate waschen, Salat trocken tupfen. Tomate und geschälte Zwiebel in dünne Scheiben schneiden. Brötchen aufschneiden, bei Bedarf kurz anrösten und mit Senf bestreichen.","short":"Gemüse schneiden und Brötchen mit Senf bestreichen."},{"key":"side","minute":22,"title":"Spalten wenden","icon":"oven","in":["rice"],"add":[],"text":"Nach etwa 15 Minuten Backzeit die Kartoffeln wenden. Noch etwa 15 Minuten backen, bis sie innen weich und außen goldgelb sind.","short":"Weitere 15 Minuten backen.","timer":15},{"key":"pan","minute":24,"title":"Patty braten","icon":"pan","in":["tofu","sauce"],"add":[["38746",4,"Rapsöl"]],"text":"Die Pattys in heißem Rapsöl beidseitig bräunen und vollständig durchgaren. Alle Stellen müssen 2 Minuten lang mindestens 70 °C erreichen. Die Temperatur im Kern prüfen. Für das fertige Fleisch einen sauberen Teller nehmen.","short":"Patty vollständig durchgaren, auch im Kern."},{"key":"bowl","minute":38,"title":"Burger bauen","icon":"bread","in":["side","pan"],"add":[],"text":"Salat auf die untere Brötchenhälfte legen. Patty, Tomate und Zwiebel daraufschichten. Zuklappen und mit den heißen Kartoffelspalten servieren.","short":"Brötchen belegen und die Kartoffelspalten dazu reichen."}]},{"id":"spaghetti-linsen","name":"Spaghetti Bolognese mit Linsen und Gouda","type":["Hauptmahlzeit","Abendessen"],"devices":["Topf","Pfanne"],"time":40,"active":22,"key":"protein","idea":"Was tragen Linsen und Vollkornspaghetti jeweils zum Eiweiß bei?","note":"Für die vegetarische Variante brauchst du Linsen, die ohne Einweichen in etwa 15 Minuten garen. Wähle Gouda mit mikrobiellem Lab.","allergens":"Weizen, Milch","family":"spaghetti","variant":0,"focus":"Eiweiß","nodes":[{"key":"rice","minute":0,"title":"Pasta planen","icon":"noodles","in":[],"add":[["37922",85,"Vollkornspaghetti, trocken"]],"text":"Nudeln abwiegen und einen Topf mit Wasser bereitstellen. Die Kochzeit auf der Packung prüfen. Die Spaghetti sollen etwa gleichzeitig mit der Sauce gar sein.","short":"Kochzeit prüfen und Wasser bereitstellen."},{"key":"tofu","minute":1,"title":"Linsen garen","icon":"pot","in":[],"add":[["38575",45,"Linsen, trocken"]],"text":"Linsen verlesen und spülen. In frischem Wasser nach Packungsangabe vollständig weich kochen und abgießen. Bei längerer Garzeit früher beginnen.","short":"Kurzkochende Linsen weich garen und abgießen."},{"key":"sauce","minute":10,"title":"Gemüse braten","icon":"veg","in":[],"add":[["38201",40,"Zwiebel"],["38211",60,"Möhren"],["38256",60,"Champignons"],["38746",8,"Rapsöl"],["46102",180,"Dosentomaten"],["38763",0.6,"Jodsalz"]],"text":"Zwiebel schälen, Möhre waschen, Pilze putzen. Alles fein würfeln und in einer tiefen Pfanne in Rapsöl bräunen. Dosentomaten samt Saft dazugeben, etwas zerkleinern und das Salz einrühren.","short":"Gemüse würfeln, bräunen und Tomaten zugeben."},{"key":"side","minute":18,"title":"Pasta garen","icon":"noodles","in":["rice"],"add":[],"text":"Wasser aufkochen. Die Spaghetti je nach Garzeit in den letzten Minuten der Saucenzubereitung ins kochende Wasser geben. Nach Packungsangabe bissfest kochen und abgießen.","short":"Spaghetti zum Ende der Saucenzeit bissfest kochen."},{"key":"pan","minute":20,"title":"Sauce köcheln","icon":"pot","in":["tofu","sauce"],"add":[],"text":"Linsen in die Sauce rühren. Etwa 15 Minuten bei niedriger Hitze köcheln lassen und gelegentlich umrühren. Bei Bedarf etwas Nudelwasser zugeben.","short":"Sauce mit der Einlage sanft einkochen.","timer":15},{"key":"bowl","minute":36,"title":"Anrichten","icon":"noodles","in":["side","pan"],"add":[["38178",4,"Basilikum"],["38277",20,"Gouda"]],"text":"Basilikum waschen und die Blätter klein zupfen. Spaghetti und Sauce auf Tellern anrichten. Den Gouda fein darüberreiben. Basilikum darübergeben.","short":"Sauce über die Pasta geben und mit Basilikum servieren."}]},{"id":"spaghetti-soja","name":"Spaghetti Bolognese mit Sojagranulat","type":["Hauptmahlzeit","Abendessen"],"devices":["Topf","Pfanne"],"time":40,"active":22,"key":"protein","idea":"Wie viel Eiweiß liefert das trockene Granulat in dieser Portion?","note":"Die Menge gilt vor dem Einweichen. Gut ausgedrücktes Granulat bräunt in der Pfanne leichter.","allergens":"Weizen, Soja","family":"spaghetti","variant":1,"focus":"Eiweiß","nodes":[{"key":"rice","minute":0,"title":"Pasta planen","icon":"noodles","in":[],"add":[["37922",85,"Vollkornspaghetti, trocken"]],"text":"Nudeln abwiegen und einen Topf mit Wasser bereitstellen. Die Kochzeit auf der Packung prüfen. Die Spaghetti sollen etwa gleichzeitig mit der Sauce gar sein.","short":"Kochzeit prüfen und Wasser bereitstellen."},{"key":"tofu","minute":2,"title":"Soja rösten","icon":"pan","in":[],"add":[["38236",45,"Sojagranulat, trocken"],["38746",3,"Rapsöl"]],"text":"Feines Sojagranulat nach Packungsangabe mit heißem Wasser übergießen. Quellen lassen, abgießen und ausdrücken. In etwas Öl kräftig anrösten.","short":"Granulat einweichen, ausdrücken und rösten."},{"key":"sauce","minute":10,"title":"Gemüse braten","icon":"veg","in":[],"add":[["38201",40,"Zwiebel"],["38211",60,"Möhren"],["38256",60,"Champignons"],["38746",5,"Rapsöl"],["46102",180,"Dosentomaten"],["38763",0.6,"Jodsalz"]],"text":"Zwiebel schälen, Möhre waschen, Pilze putzen. Alles fein würfeln und in einer tiefen Pfanne in Rapsöl bräunen. Dosentomaten samt Saft dazugeben, etwas zerkleinern und das Salz einrühren.","short":"Gemüse würfeln, bräunen und Tomaten zugeben."},{"key":"side","minute":18,"title":"Pasta garen","icon":"noodles","in":["rice"],"add":[],"text":"Wasser aufkochen. Die Spaghetti je nach Garzeit in den letzten Minuten der Saucenzubereitung ins kochende Wasser geben. Nach Packungsangabe bissfest kochen und abgießen.","short":"Spaghetti zum Ende der Saucenzeit bissfest kochen."},{"key":"pan","minute":20,"title":"Sauce köcheln","icon":"pot","in":["tofu","sauce"],"add":[],"text":"Geröstetes Granulat in die Sauce geben. Etwa 15 Minuten bei niedriger Hitze köcheln lassen und gelegentlich umrühren. Bei Bedarf etwas Nudelwasser zugeben.","short":"Sauce mit der Einlage sanft einkochen.","timer":15},{"key":"bowl","minute":36,"title":"Anrichten","icon":"noodles","in":["side","pan"],"add":[["38178",4,"Basilikum"]],"text":"Basilikum waschen und die Blätter klein zupfen. Spaghetti und Sauce auf Tellern anrichten. Basilikum darübergeben.","short":"Sauce über die Pasta geben und mit Basilikum servieren."}]},{"id":"spaghetti-rind","name":"Spaghetti Bolognese mit Rinderhack","type":["Hauptmahlzeit","Abendessen"],"devices":["Topf","Pfanne"],"time":40,"active":22,"key":"protein","idea":"Wie viel Eiweiß kommt aus dem Hack, wie viel aus der Pasta?","note":"Mit derselben Pastamenge lassen sich Soja, Linsen und Hack in der Bolognese vergleichen.","allergens":"Weizen","family":"spaghetti","variant":2,"focus":"Eiweiß","nodes":[{"key":"rice","minute":0,"title":"Pasta planen","icon":"noodles","in":[],"add":[["37922",85,"Vollkornspaghetti, trocken"]],"text":"Nudeln abwiegen und einen Topf mit Wasser bereitstellen. Die Kochzeit auf der Packung prüfen. Die Spaghetti sollen etwa gleichzeitig mit der Sauce gar sein.","short":"Kochzeit prüfen und Wasser bereitstellen."},{"key":"tofu","minute":3,"title":"Hack braten","icon":"pan","in":[],"add":[["41981",110,"Rinderhack"],["38746",3,"Rapsöl"]],"text":"Rinderhack in einer separaten Pfanne in Öl krümelig braten und vollständig durchgaren. Alle Stellen müssen 2 Minuten lang mindestens 70 °C erreichen. Die Temperatur im Kern prüfen. Für Rohes eigene Utensilien verwenden. Danach Hände mit Seife waschen und Geräte gründlich reinigen.","short":"Hack separat krümelig braten und vollständig durchgaren."},{"key":"sauce","minute":10,"title":"Gemüse braten","icon":"veg","in":[],"add":[["38201",40,"Zwiebel"],["38211",60,"Möhren"],["38256",60,"Champignons"],["38746",5,"Rapsöl"],["46102",180,"Dosentomaten"],["38763",0.6,"Jodsalz"]],"text":"Zwiebel schälen, Möhre waschen, Pilze putzen. Alles fein würfeln und in einer tiefen Pfanne in Rapsöl bräunen. Dosentomaten samt Saft dazugeben, etwas zerkleinern und das Salz einrühren.","short":"Gemüse würfeln, bräunen und Tomaten zugeben."},{"key":"side","minute":18,"title":"Pasta garen","icon":"noodles","in":["rice"],"add":[],"text":"Wasser aufkochen. Die Spaghetti je nach Garzeit in den letzten Minuten der Saucenzubereitung ins kochende Wasser geben. Nach Packungsangabe bissfest kochen und abgießen.","short":"Spaghetti zum Ende der Saucenzeit bissfest kochen."},{"key":"pan","minute":20,"title":"Sauce köcheln","icon":"pot","in":["tofu","sauce"],"add":[],"text":"Durchgegartes Hack zur Sauce geben. Etwa 15 Minuten bei niedriger Hitze köcheln lassen und gelegentlich umrühren. Bei Bedarf etwas Nudelwasser zugeben.","short":"Sauce mit der Einlage sanft einkochen.","timer":15},{"key":"bowl","minute":36,"title":"Anrichten","icon":"noodles","in":["side","pan"],"add":[["38178",4,"Basilikum"]],"text":"Basilikum waschen und die Blätter klein zupfen. Spaghetti und Sauce auf Tellern anrichten. Basilikum darübergeben.","short":"Sauce über die Pasta geben und mit Basilikum servieren."}]},{"id":"curry-ei","name":"Tomaten-Spinat-Curry mit Ei und Reis","type":["Hauptmahlzeit","Abendessen"],"devices":["Topf","Pfanne"],"time":35,"active":22,"key":"protein","idea":"Wie viel Eiweiß steuern die Eier bei?","note":"Das Eigewicht ist ohne Schale gerechnet. Für eine Standardportion brauchst du ungefähr zwei mittelgroße Eier.","allergens":"Erdnüsse, Senf im Currypulver, Ei","family":"curry","variant":0,"focus":"Eiweiß","nodes":[{"key":"rice","minute":0,"title":"Reis kochen","icon":"rice","in":[],"add":[["37919",70,"Reis, trocken"]],"text":"Reis nach Packungsangabe ohne Salz garen. Der Timer ist für Reis mit 20 Minuten Garzeit gedacht. Bei anderen Sorten gilt die Packungsangabe.","short":"Nach Packungsangabe garen.","timer":20},{"key":"tofu","minute":3,"title":"Eier kochen","icon":"pot","in":[],"add":[["38141",110,"Ei ohne Schale"]],"text":"Eier in einem zweiten Topf hart kochen, bis Eiweiß und Eigelb fest sind. Abkühlen lassen, pellen und halbieren. Nach dem Anfassen roher Eier die Hände gründlich mit Seife waschen.","short":"Eier hart kochen, pellen und halbieren."},{"key":"sauce","minute":13,"title":"Sauce kochen","icon":"pot","in":[],"add":[["38201",40,"Zwiebel"],["38957",6,"Ingwer"],["22",3,"Currypulver"],["38746",6,"Rapsöl"],["46102",140,"Dosentomaten"],["38559",15,"Erdnussmus"],["38763",0.6,"Jodsalz"]],"text":"Geschälte Zwiebel und Ingwer fein würfeln. In Öl glasig anschwitzen, Curry kurz mitrösten. Dosentomaten, Erdnussmus, Salz und einen Schuss Wasser einrühren. Etwa 5 Minuten sanft köcheln.","short":"Gewürze anrösten. Tomaten und Erdnussmus einrühren.","timer":5},{"key":"side","minute":20,"title":"Reis lockern","icon":"rice","in":["rice"],"add":[],"text":"Wenn der Reis gar ist, vorsichtig mit einer Gabel auflockern und bis zum Anrichten zugedeckt warm halten.","short":"Gegarten Reis warm halten."},{"key":"pan","minute":24,"title":"Spinat garen","icon":"veg","in":["tofu","sauce"],"add":[["38433",80,"Blattspinat"]],"text":"Den Spinat verlesen, gründlich waschen und in der heißen Tomatensauce garen, bis er zusammengefallen ist. Eihälften in der Sauce erwärmen, dabei behutsam wenden.","short":"Spinat in der Sauce garen, Einlage zugeben."},{"key":"bowl","minute":31,"title":"Servieren","icon":"plate","in":["side","pan"],"add":[],"text":"Reis auf den Tellern verteilen. Das heiße Curry mit der Tomaten-Erdnuss-Sauce daneben anrichten.","short":"Curry mit Reis servieren."}]},{"id":"curry-tofu","name":"Tomaten-Spinat-Curry mit Tofu und Reis","type":["Hauptmahlzeit","Abendessen"],"devices":["Topf","Pfanne"],"time":35,"active":22,"key":"protein","idea":"Wie viel Eiweiß kommt aus dem Tofu, wie viel aus dem Reis?","note":"Der Tofu bräunt besser, wenn du ihn vorher trocken tupfst. In der Sauce nimmt er anschließend die Gewürze auf.","allergens":"Erdnüsse, Senf im Currypulver, Soja","family":"curry","variant":1,"focus":"Eiweiß","nodes":[{"key":"rice","minute":0,"title":"Reis kochen","icon":"rice","in":[],"add":[["37919",70,"Reis, trocken"]],"text":"Reis nach Packungsangabe ohne Salz garen. Der Timer ist für Reis mit 20 Minuten Garzeit gedacht. Bei anderen Sorten gilt die Packungsangabe.","short":"Nach Packungsangabe garen.","timer":20},{"key":"tofu","minute":5,"title":"Tofu braten","icon":"tofu","in":[],"add":[["37935",160,"Naturtofu"],["38746",3,"Rapsöl"]],"text":"Tofu trocken tupfen, in kleine Würfel schneiden und in Rapsöl bei mittlerer Hitze rundherum goldbraun braten. Herausnehmen und beiseitestellen.","short":"Tofu würfeln und rundum bräunen.","timer":7},{"key":"sauce","minute":13,"title":"Sauce kochen","icon":"pot","in":[],"add":[["38201",40,"Zwiebel"],["38957",6,"Ingwer"],["22",3,"Currypulver"],["38746",3,"Rapsöl"],["46102",140,"Dosentomaten"],["38559",15,"Erdnussmus"],["38763",0.6,"Jodsalz"]],"text":"Geschälte Zwiebel und Ingwer fein würfeln. In Öl glasig anschwitzen, Curry kurz mitrösten. Dosentomaten, Erdnussmus, Salz und einen Schuss Wasser einrühren. Etwa 5 Minuten sanft köcheln.","short":"Gewürze anrösten. Tomaten und Erdnussmus einrühren.","timer":5},{"key":"side","minute":20,"title":"Reis lockern","icon":"rice","in":["rice"],"add":[],"text":"Wenn der Reis gar ist, vorsichtig mit einer Gabel auflockern und bis zum Anrichten zugedeckt warm halten.","short":"Gegarten Reis warm halten."},{"key":"pan","minute":24,"title":"Spinat garen","icon":"veg","in":["tofu","sauce"],"add":[["38433",80,"Blattspinat"]],"text":"Den Spinat verlesen, gründlich waschen und in der heißen Tomatensauce garen, bis er zusammengefallen ist. Tofuwürfel in der Sauce kurz ziehen lassen.","short":"Spinat in der Sauce garen, Einlage zugeben."},{"key":"bowl","minute":31,"title":"Servieren","icon":"plate","in":["side","pan"],"add":[],"text":"Reis auf den Tellern verteilen. Das heiße Curry mit der Tomaten-Erdnuss-Sauce daneben anrichten.","short":"Curry mit Reis servieren."}]},{"id":"curry-haehnchen","name":"Tomaten-Spinat-Curry mit Hähnchen und Reis","type":["Hauptmahlzeit","Abendessen"],"devices":["Topf","Pfanne"],"time":35,"active":22,"key":"protein","idea":"Wie verändert das Hähnchen die Eiweißmenge im Curry?","note":"Die Mengen beziehen sich auf das rohe Filet. Beim Vergleich mit dem Tofucurry unterscheiden sich auch die Portionsgewichte.","allergens":"Erdnüsse, Senf im Currypulver","family":"curry","variant":2,"focus":"Eiweiß","nodes":[{"key":"rice","minute":0,"title":"Reis kochen","icon":"rice","in":[],"add":[["37919",70,"Reis, trocken"]],"text":"Reis nach Packungsangabe ohne Salz garen. Der Timer ist für Reis mit 20 Minuten Garzeit gedacht. Bei anderen Sorten gilt die Packungsangabe.","short":"Nach Packungsangabe garen.","timer":20},{"key":"tofu","minute":5,"title":"Filet braten","icon":"pan","in":[],"add":[["38867",150,"Hähnchenbrust"],["38746",3,"Rapsöl"]],"text":"Geflügel nicht abwaschen. Auf einem eigenen Brett mit separatem Messer würfeln und im Öl vollständig durchbraten. Alle Stellen müssen 2 Minuten lang mindestens 70 °C erreichen. Die Temperatur im Kern prüfen. Für Rohes eigene Utensilien verwenden. Danach Hände mit Seife waschen und Geräte gründlich reinigen.","short":"Separat würfeln, braten und vollständig durchgaren."},{"key":"sauce","minute":13,"title":"Sauce kochen","icon":"pot","in":[],"add":[["38201",40,"Zwiebel"],["38957",6,"Ingwer"],["22",3,"Currypulver"],["38746",3,"Rapsöl"],["46102",140,"Dosentomaten"],["38559",15,"Erdnussmus"],["38763",0.6,"Jodsalz"]],"text":"Geschälte Zwiebel und Ingwer fein würfeln. In Öl glasig anschwitzen, Curry kurz mitrösten. Dosentomaten, Erdnussmus, Salz und einen Schuss Wasser einrühren. Etwa 5 Minuten sanft köcheln.","short":"Gewürze anrösten. Tomaten und Erdnussmus einrühren.","timer":5},{"key":"side","minute":20,"title":"Reis lockern","icon":"rice","in":["rice"],"add":[],"text":"Wenn der Reis gar ist, vorsichtig mit einer Gabel auflockern und bis zum Anrichten zugedeckt warm halten.","short":"Gegarten Reis warm halten."},{"key":"pan","minute":24,"title":"Spinat garen","icon":"veg","in":["tofu","sauce"],"add":[["38433",80,"Blattspinat"]],"text":"Den Spinat verlesen, gründlich waschen und in der heißen Tomatensauce garen, bis er zusammengefallen ist. Gegarte Hähnchenwürfel unterheben und alles noch einmal erhitzen.","short":"Spinat in der Sauce garen, Einlage zugeben."},{"key":"bowl","minute":31,"title":"Servieren","icon":"plate","in":["side","pan"],"add":[],"text":"Reis auf den Tellern verteilen. Das heiße Curry mit der Tomaten-Erdnuss-Sauce daneben anrichten.","short":"Curry mit Reis servieren."}]},{"id":"grill-halloumi","name":"Grillteller mit Halloumi und Pfefferpilzen","type":["Hauptmahlzeit","Abendessen"],"devices":["Backofen","Pfanne","Grillpfanne","Topf"],"time":45,"active":25,"key":"salt","idea":"Wie viel Salz steckt im Halloumi und wie viel in der Pilzsauce?","note":"Probiere den Grillkäse mit den Pilzen, bevor du nachsalzt. Für eine vegetarische Variante Halloumi mit mikrobiellem Lab wählen.","allergens":"Milch, Senf","family":"grill","variant":0,"focus":"Salz","nodes":[{"key":"rice","minute":0,"title":"Kartoffeln backen","icon":"oven","in":[],"add":[["38587",250,"Kartoffeln"],["38746",5,"Rapsöl"]],"text":"Backofen auf 200 °C Ober- und Unterhitze vorheizen. Gewaschene Kartoffeln klein schneiden, mit Öl vermischen und auf einem Blech verteilen. Im heißen Ofen etwa 30 Minuten goldgelb backen. Einmal wenden und prüfen, ob sie weich sind.","short":"Bei 200 °C etwa 30 Minuten backen und einmal wenden.","timer":30},{"key":"tofu","minute":18,"title":"Käse schneiden","icon":"knife","in":[],"add":[["38648",90,"Halloumi"],["38746",2,"Rapsöl"]],"text":"Halloumi trocken tupfen, in dicke Scheiben schneiden und mit Rapsöl einpinseln. Eine Grillpfanne bereithalten.","short":"Halloumi in Scheiben schneiden und einölen."},{"key":"sauce","minute":21,"title":"Pilze braten","icon":"pan","in":[],"add":[["38256",100,"Champignons"],["38201",30,"Zwiebel"],["38746",3,"Rapsöl"],["38318",8,"Senf"],["38324",0.8,"Pfeffer"],["38763",0.4,"Jodsalz"]],"text":"Pilze putzen und in Scheiben schneiden, Zwiebel schälen und klein würfeln. In einer Pfanne im heißen Rapsöl anbraten. Mit einem Schuss Wasser ablöschen, Senf, Salz und Pfeffer einrühren. Warm halten.","short":"Pilze und Zwiebeln braten, mit Senf und Pfeffer würzen."},{"key":"side","minute":27,"title":"Brokkoli dämpfen","icon":"veg","in":["rice"],"add":[["38192",150,"Brokkoli"]],"text":"Brokkoli waschen und in kleine Röschen teilen. Im Topf zugedeckt mit wenig Wasser etwa 5–7 Minuten bissfest dünsten. Mit den garen Kartoffeln warm halten.","short":"Röschen 5–7 Minuten bissfest garen.","timer":5},{"key":"pan","minute":29,"title":"Grillen","icon":"pan","in":["tofu","sauce"],"add":[],"text":"Halloumi auf beiden Seiten in der heißen Grillpfanne goldbraun grillen. Die heißen Pfefferpilze dazu reichen.","short":"Käse beidseitig goldbraun grillen."},{"key":"bowl","minute":42,"title":"Anrichten","icon":"plate","in":["side","pan"],"add":[],"text":"Alles mit den goldgelben Kartoffeln und den Brokkoliröschen auf Tellern anrichten.","short":"Mit Kartoffeln und Brokkoli servieren."}]},{"id":"grill-seitan","name":"Grillteller mit Seitansteak und Pfefferpilzen","type":["Hauptmahlzeit","Abendessen"],"devices":["Backofen","Pfanne","Grillpfanne","Topf"],"time":45,"active":25,"key":"salt","idea":"Wie viel Salz bringt das gewürzte Seitansteak mit?","note":"Seitanprodukte unterscheiden sich in der Würzung. Vergleiche den Salzgehalt auf deiner Packung mit dem hier verwendeten Beispiel.","allergens":"Weizen, Senf","family":"grill","variant":1,"focus":"Salz","nodes":[{"key":"rice","minute":0,"title":"Kartoffeln backen","icon":"oven","in":[],"add":[["38587",250,"Kartoffeln"],["38746",5,"Rapsöl"]],"text":"Backofen auf 200 °C Ober- und Unterhitze vorheizen. Gewaschene Kartoffeln klein schneiden, mit Öl vermischen und auf einem Blech verteilen. Im heißen Ofen etwa 30 Minuten goldgelb backen. Einmal wenden und prüfen, ob sie weich sind.","short":"Bei 200 °C etwa 30 Minuten backen und einmal wenden.","timer":30},{"key":"tofu","minute":18,"title":"Seitan einölen","icon":"knife","in":[],"add":[["40199",125,"Seitan"],["38746",2,"Rapsöl"]],"text":"Seitan in dicke Scheiben schneiden. Die Oberfläche vorsichtig rautenförmig einschneiden und mit Rapsöl bestreichen.","short":"Seitan flach einschneiden und ölen."},{"key":"sauce","minute":21,"title":"Pilze braten","icon":"pan","in":[],"add":[["38256",100,"Champignons"],["38201",30,"Zwiebel"],["38746",3,"Rapsöl"],["38318",8,"Senf"],["38324",0.8,"Pfeffer"],["38763",0.4,"Jodsalz"]],"text":"Pilze putzen und in Scheiben schneiden, Zwiebel schälen und klein würfeln. In einer Pfanne im heißen Rapsöl anbraten. Mit einem Schuss Wasser ablöschen, Senf, Salz und Pfeffer einrühren. Warm halten.","short":"Pilze und Zwiebeln braten, mit Senf und Pfeffer würzen."},{"key":"side","minute":27,"title":"Brokkoli dämpfen","icon":"veg","in":["rice"],"add":[["38192",150,"Brokkoli"]],"text":"Brokkoli waschen und in kleine Röschen teilen. Im Topf zugedeckt mit wenig Wasser etwa 5–7 Minuten bissfest dünsten. Mit den garen Kartoffeln warm halten.","short":"Röschen 5–7 Minuten bissfest garen.","timer":5},{"key":"pan","minute":29,"title":"Grillen","icon":"pan","in":["tofu","sauce"],"add":[],"text":"Seitan in der heißen Grillpfanne nach Packungsangabe erhitzen und beidseitig bräunen. Die heißen Pfefferpilze dazu reichen.","short":"Seitan kräftig grillen."},{"key":"bowl","minute":42,"title":"Anrichten","icon":"plate","in":["side","pan"],"add":[],"text":"Alles mit den goldgelben Kartoffeln und den Brokkoliröschen auf Tellern anrichten.","short":"Mit Kartoffeln und Brokkoli servieren."}]},{"id":"grill-steak","name":"Grillteller mit Rindersteak und Pfefferpilzen","type":["Hauptmahlzeit","Abendessen"],"devices":["Backofen","Pfanne","Grillpfanne","Topf"],"time":45,"active":25,"key":"salt","idea":"Wie viel Salz kommt aus den gewürzten Pilzen?","note":"Beim Salz lohnt sich neben dem Steak auch ein Blick auf Senf und Gewürze. Die Menge bezieht sich auf das Fleisch vor dem Garen.","allergens":"Senf","family":"grill","variant":2,"focus":"Salz","nodes":[{"key":"rice","minute":0,"title":"Kartoffeln backen","icon":"oven","in":[],"add":[["38587",250,"Kartoffeln"],["38746",5,"Rapsöl"]],"text":"Backofen auf 200 °C Ober- und Unterhitze vorheizen. Gewaschene Kartoffeln klein schneiden, mit Öl vermischen und auf einem Blech verteilen. Im heißen Ofen etwa 30 Minuten goldgelb backen. Einmal wenden und prüfen, ob sie weich sind.","short":"Bei 200 °C etwa 30 Minuten backen und einmal wenden.","timer":30},{"key":"tofu","minute":18,"title":"Steak richten","icon":"knife","in":[],"add":[["39213",180,"Rindersteak"],["38746",2,"Rapsöl"]],"text":"Rindfleisch ohne Abwaschen trocken tupfen und mit Rapsöl einreiben. Auf einem eigenen Teller bis zum Grillen kühl stellen. Für Rohes eigene Utensilien verwenden. Danach Hände mit Seife waschen und Geräte gründlich reinigen.","short":"Steak trocken tupfen und einölen."},{"key":"sauce","minute":21,"title":"Pilze braten","icon":"pan","in":[],"add":[["38256",100,"Champignons"],["38201",30,"Zwiebel"],["38746",3,"Rapsöl"],["38318",8,"Senf"],["38324",0.8,"Pfeffer"],["38763",0.4,"Jodsalz"]],"text":"Pilze putzen und in Scheiben schneiden, Zwiebel schälen und klein würfeln. In einer Pfanne im heißen Rapsöl anbraten. Mit einem Schuss Wasser ablöschen, Senf, Salz und Pfeffer einrühren. Warm halten.","short":"Pilze und Zwiebeln braten, mit Senf und Pfeffer würzen."},{"key":"side","minute":27,"title":"Brokkoli dämpfen","icon":"veg","in":["rice"],"add":[["38192",150,"Brokkoli"]],"text":"Brokkoli waschen und in kleine Röschen teilen. Im Topf zugedeckt mit wenig Wasser etwa 5–7 Minuten bissfest dünsten. Mit den garen Kartoffeln warm halten.","short":"Röschen 5–7 Minuten bissfest garen.","timer":5},{"key":"pan","minute":29,"title":"Grillen","icon":"pan","in":["tofu","sauce"],"add":[],"text":"Steak in der Grillpfanne von beiden Seiten anbraten und ganz durchgaren. Alle Stellen müssen 2 Minuten lang mindestens 70 °C erreichen. Die Temperatur im Kern prüfen. Für das gegarte Fleisch sauberes Besteck und einen frischen Teller verwenden. Kurz ruhen lassen. Die heißen Pfefferpilze dazu reichen.","short":"Steak vollständig durchgaren, kurz ruhen lassen."},{"key":"bowl","minute":42,"title":"Anrichten","icon":"plate","in":["side","pan"],"add":[],"text":"Alles mit den goldgelben Kartoffeln und den Brokkoliröschen auf Tellern anrichten.","short":"Mit Kartoffeln und Brokkoli servieren."}]},{"id":"bowl-ei","name":"Reis-Bowl mit Omelettstreifen und Erdnusssauce","type":["Hauptmahlzeit","Abendessen"],"devices":["Topf","Pfanne"],"time":30,"active":19,"key":"protein","idea":"Welchen Anteil am Eiweiß haben Omelett und Erbsen?","note":"Die Eier werden ohne Schalen gerechnet. In feinen Streifen verteilen sie sich gut zwischen Reis und Gemüse.","allergens":"Ei, Erdnüsse","family":"bowl","variant":0,"focus":"Eiweiß","nodes":[{"key":"rice","minute":0,"title":"Reis kochen","icon":"rice","in":[],"add":[["37919",65,"Reis, trocken"]],"text":"Reis nach Packungsangabe ohne Salz garen. Der Timer ist für Reis mit 20 Minuten Garzeit gedacht. Bei anderen Sorten gilt die Packungsangabe.","short":"Nach Packungsangabe garen.","timer":20},{"key":"tofu","minute":5,"title":"Omelett braten","icon":"pan","in":[],"add":[["38141",110,"Ei ohne Schale"],["38746",5,"Rapsöl"]],"text":"Eier aufschlagen und verquirlen. Hände mit Seife waschen. Öl in einer Pfanne erhitzen und die Eimasse dünn hineingießen. Vollständig durchgaren, bis das Omelett auch innen fest ist. Überall für mindestens 2 Minuten auf 70 °C oder mehr erhitzen. Auf einen sauberen Teller gleiten lassen.","short":"Eier verquirlen und ganz durchstocken lassen."},{"key":"sauce","minute":12,"title":"Sauce rühren","icon":"sauce","in":[],"add":[["38957",5,"Ingwer"],["38559",15,"Erdnussmus"],["38763",0.6,"Jodsalz"]],"text":"Ingwer fein reiben. Mit Erdnussmus, Jodsalz und einem Schuss warmem Wasser zu einer cremigen Sauce verrühren.","short":"Ingwer reiben, mit Erdnussmus verrühren."},{"key":"side","minute":16,"title":"Erbsen garen","icon":"veg","in":["rice"],"add":[["38557",60,"Erbsen, tiefgekühlt"]],"text":"Tiefgekühlte Erbsen in etwas Wasser nach Packungsangabe vollständig durchgaren. Abgießen, zum gegarten Reis geben und auf die Schalen verteilen.","short":"Erbsen nach Packungsangabe garen und unter den Reis mischen."},{"key":"pan","minute":21,"title":"Belag richten","icon":"knife","in":["tofu","sauce"],"add":[["38203",90,"Gurke"],["38211",60,"Möhren"],["38207",40,"Mais, abgetropft"]],"text":"Gurke und Möhre gründlich waschen und in feine Streifen schneiden. Mais abtropfen lassen. Das Omelett in dünne Streifen schneiden. Das Dressing separat bereithalten.","short":"Möhre und Gurke in Streifen schneiden, Mais abtropfen lassen."},{"key":"bowl","minute":27,"title":"Anrichten","icon":"plate","in":["side","pan"],"add":[],"text":"Gemüse und Omelettstreifen auf dem Reis mit Erbsen verteilen und mit der Ingwer-Erdnusssauce beträufeln.","short":"Auf dem Reis anrichten und Sauce darübergeben."}]},{"id":"bowl-tofu","name":"Reis-Bowl mit Knuspertofu und Erdnusssauce","type":["Hauptmahlzeit","Abendessen"],"devices":["Topf","Pfanne"],"time":30,"active":19,"key":"protein","idea":"Wie verteilt sich das Eiweiß auf Reis, Erbsen und Tofu?","note":"Die Würfel werden besonders knusprig, wenn du den Tofu trocken presst und die Sauce erst am Tisch darüber gibst.","allergens":"Soja, Erdnüsse","family":"bowl","variant":1,"focus":"Eiweiß","nodes":[{"key":"rice","minute":0,"title":"Reis kochen","icon":"rice","in":[],"add":[["37919",65,"Reis, trocken"]],"text":"Reis nach Packungsangabe ohne Salz garen. Der Timer ist für Reis mit 20 Minuten Garzeit gedacht. Bei anderen Sorten gilt die Packungsangabe.","short":"Nach Packungsangabe garen.","timer":20},{"key":"tofu","minute":5,"title":"Tofu braten","icon":"tofu","in":[],"add":[["37935",140,"Naturtofu"],["38746",5,"Rapsöl"]],"text":"Tofu zwischen Küchentüchern vorsichtig trocken pressen. In gleich große Würfel schneiden und im heißen Öl knusprig anbraten. Gelegentlich wenden.","short":"Trocken pressen, würfeln und knusprig braten.","timer":8},{"key":"sauce","minute":12,"title":"Sauce rühren","icon":"sauce","in":[],"add":[["38957",5,"Ingwer"],["38559",15,"Erdnussmus"],["38763",0.6,"Jodsalz"]],"text":"Ingwer fein reiben. Mit Erdnussmus, Jodsalz und einem Schuss warmem Wasser zu einer cremigen Sauce verrühren.","short":"Ingwer reiben, mit Erdnussmus verrühren."},{"key":"side","minute":16,"title":"Erbsen garen","icon":"veg","in":["rice"],"add":[["38557",60,"Erbsen, tiefgekühlt"]],"text":"Tiefgekühlte Erbsen in etwas Wasser nach Packungsangabe vollständig durchgaren. Abgießen, zum gegarten Reis geben und auf die Schalen verteilen.","short":"Erbsen nach Packungsangabe garen und unter den Reis mischen."},{"key":"pan","minute":21,"title":"Belag richten","icon":"knife","in":["tofu","sauce"],"add":[["38203",90,"Gurke"],["38211",60,"Möhren"],["38207",40,"Mais, abgetropft"]],"text":"Gurke und Möhre gründlich waschen und in feine Streifen schneiden. Mais abtropfen lassen. Tofuwürfel auf einem Teller bereithalten. Das Dressing separat bereithalten.","short":"Möhre und Gurke in Streifen schneiden, Mais abtropfen lassen."},{"key":"bowl","minute":27,"title":"Anrichten","icon":"bowl","in":["side","pan"],"add":[],"text":"Gemüse und Knuspertofu auf dem Reis mit Erbsen verteilen und mit der Ingwer-Erdnusssauce beträufeln.","short":"Auf dem Reis anrichten und Sauce darübergeben."}]},{"id":"bowl-lachs","name":"Reis-Bowl mit Ofenlachs und Erdnusssauce","type":["Hauptmahlzeit","Abendessen"],"devices":["Topf","Backofen"],"time":30,"active":19,"key":"protein","idea":"Wie viel Eiweiß liefert die Lachsportion in der Bowl?","note":"Die Lachsmenge ist das Rohgewicht des essbaren Filets. Die Garzeit hängt von der Dicke des Stücks ab.","allergens":"Fisch, Erdnüsse","family":"bowl","variant":2,"focus":"Eiweiß","nodes":[{"key":"rice","minute":0,"title":"Reis kochen","icon":"rice","in":[],"add":[["37919",65,"Reis, trocken"]],"text":"Den Backofen auf 180 °C Ober- und Unterhitze vorheizen. Reis nach Packungsangabe ohne Salz garen. Der Timer ist für Reis mit 20 Minuten Garzeit gedacht. Bei anderen Sorten gilt die Packungsangabe.","short":"Ofen auf 180 °C vorheizen und Reis garen.","timer":20},{"key":"tofu","minute":5,"title":"Lachs backen","icon":"oven","in":[],"add":[["38440",125,"Lachsfilet"],["38746",5,"Rapsöl"]],"text":"Das Filet getrennt vom Gemüse vorbereiten und mit Rapsöl bestreichen. Bei 180 °C Ober- und Unterhitze je nach Dicke etwa 15–20 Minuten vollständig durchgaren. Alle Stellen müssen 2 Minuten lang mindestens 70 °C erreichen. Nach 15 Minuten die Temperatur im Kern prüfen, bei Bedarf länger backen. Für Rohes eigene Utensilien verwenden. Danach Hände mit Seife waschen und Geräte gründlich reinigen.","short":"Bei 180 °C vollständig durchgaren.","timer":15},{"key":"sauce","minute":12,"title":"Sauce rühren","icon":"sauce","in":[],"add":[["38957",5,"Ingwer"],["38559",15,"Erdnussmus"],["38763",0.6,"Jodsalz"]],"text":"Ingwer fein reiben. Mit Erdnussmus, Jodsalz und einem Schuss warmem Wasser zu einer cremigen Sauce verrühren.","short":"Ingwer reiben, mit Erdnussmus verrühren."},{"key":"side","minute":16,"title":"Erbsen garen","icon":"veg","in":["rice"],"add":[["38557",60,"Erbsen, tiefgekühlt"]],"text":"Tiefgekühlte Erbsen in etwas Wasser nach Packungsangabe vollständig durchgaren. Abgießen, zum gegarten Reis geben und auf die Schalen verteilen.","short":"Erbsen nach Packungsangabe garen und unter den Reis mischen."},{"key":"pan","minute":21,"title":"Belag richten","icon":"knife","in":["tofu","sauce"],"add":[["38203",90,"Gurke"],["38211",60,"Möhren"],["38207",40,"Mais, abgetropft"]],"text":"Gurke und Möhre gründlich waschen und in feine Streifen schneiden. Mais abtropfen lassen. Den durchgegarten Lachs mit einer sauberen Gabel in grobe Stücke teilen. Das Dressing separat bereithalten.","short":"Möhre und Gurke in Streifen schneiden, Mais abtropfen lassen."},{"key":"bowl","minute":27,"title":"Anrichten","icon":"plate","in":["side","pan"],"add":[],"text":"Gemüse und Ofenlachs auf dem Reis mit Erbsen verteilen und mit der Ingwer-Erdnusssauce beträufeln.","short":"Auf dem Reis anrichten und Sauce darübergeben."}]}],"more":{"sesame":{"name":"Sesamsamen","unit":"g","kcal":565,"protein":20.896,"fat":50.4,"carbs":1.42,"sat":7.55,"sugar":1.2,"fiber":11.18,"salt":0.1125,"source":"BLS 4.0 · H420100 · Max Rubner-Institut 2025","url":"https://blsdb.de/food?foodId=38231","price":4.5,"priceUrl":"https://www.dm.de/p/d/1447541/dmbio-sesam-ungeschaelt","priceNote":"dm · dmBio Sesam, ungeschält, 500 g für 2,25 €"},"oil":{"name":"Sesamöl","unit":"g","kcal":900,"protein":0,"fat":100,"carbs":0,"sat":14.8,"sugar":0,"fiber":0,"salt":0.0025,"source":"BLS 4.0 · Q230000 · Max Rubner-Institut 2025","url":"https://blsdb.de/food?foodId=39046","price":16.13,"priceUrl":"https://www.dm.de/p/d/1714605/dmbio-sesamoel","priceNote":"dm · dmBio Sesamöl, 250 ml für 3,75 €. Die Gewichtsangabe ist geschätzt. Reines Öl mit 93 g Fett je 100 ml entspricht hier etwa 232,5 g pro Flasche."},"starch":{"name":"Maisstärke","unit":"g","kcal":348,"protein":0.431,"fat":0.08,"carbs":85.9,"sat":0.01,"sugar":0,"fiber":1,"salt":0.0075,"source":"BLS 4.0 · C446000 · Max Rubner-Institut 2025","url":"https://blsdb.de/food?foodId=37983","price":7,"priceUrl":"https://www.dm.de/p/d/1601903/dmbio-speisestaerke-reine-maisstaerke","priceNote":"dm · dmBio Speisestärke, reine Maisstärke, 250 g für 1,75 €"},"maple":{"name":"Ahornsirup","unit":"g","kcal":240,"protein":0.04,"fat":0.06,"carbs":59.9,"sat":0.007,"sugar":59.9,"fiber":null,"salt":0.03,"source":"BLS 4.0 · S151100 · Max Rubner-Institut 2025","url":"https://blsdb.de/food?foodId=39062","price":24.21,"priceUrl":"https://www.grizly.de/grizly-ahornsirup-bio-250-ml-330-g","priceNote":"Grizly · Bio-Ahornsirup, 330 g für 7,99 €"},"garlic":{"name":"Knoblauch, roh","unit":"g","kcal":97,"protein":6.05,"fat":0.42,"carbs":3,"sat":0.063,"sugar":2,"fiber":28.297,"salt":0.0196695,"source":"BLS 4.0 · G490100 · Max Rubner-Institut 2025","url":"https://blsdb.de/food?foodId=38544","price":13,"priceUrl":"https://www.gerweck.de/gemuese/zwiebeln/knoblauch-frisch.html","priceNote":"Gerweck · Knoblauch, frisch, 13,00 € je kg ohne Abzug der Schale"},"redcabbage":{"name":"Rotkohl, roh","unit":"g","kcal":28,"protein":1.563,"fat":0.18,"carbs":3.732,"salt":0.0275,"sat":0.0334,"sugar":3.66,"fiber":2.5,"source":"BLS 4.0 · G341100 · Max Rubner-Institut 2025 · Salz aus 11 mg Natrium","url":"https://blsdb.de/food?foodId=38194","price":0.99,"priceNote":"OGE Obst-Gemüse-Express · Rotkohl, 1 kg","priceUrl":"https://xn--obst-gemse-express-t6b.de/rotkohl","co2":0.2},"berries":{"name":"Schwartau Spezialitäten Wildpreiselbeeren","unit":"g","kcal":204,"protein":0.1,"fat":0.3,"carbs":49.1,"salt":0.01,"sat":0,"sugar":49,"fiber":null,"source":"Combi · Produktangaben je 100 g","url":"https://www.combi.de/schwartau_spezialitaeten_wild_preiselbeeren_4502100196.html","price":13,"priceNote":"Combi · Schwartau Wildpreiselbeeren, 330 g für 4,29 €","priceUrl":"https://www.combi.de/schwartau_spezialitaeten_wild_preiselbeeren_4502100196.html","co2":null},"miso":{"name":"dmBio Miso-Paste","unit":"g","kcal":158,"protein":12,"fat":6.1,"carbs":10,"salt":12.7,"sat":1.2,"sugar":7,"fiber":4.5,"source":"dm · dmBio Miso-Paste","url":"https://www.dm.de/p/d/3103276/dmbio-miso-paste","price":33,"priceNote":"dm · dmBio Miso-Paste, 150 g für 4,95 €","priceUrl":"https://www.dm.de/p/d/3103276/dmbio-miso-paste","co2":null},"ramen":{"name":"Bio Primo Ramen-Nudeln, trocken","unit":"g","kcal":363,"protein":12,"fat":1.2,"carbs":75,"salt":1.4,"sat":0.2,"sugar":0.9,"fiber":null,"source":"Piccantino · Bio Primo Ramen Nudeln klassik","url":"https://www.piccantino.de/bio-primo/ramen-nudeln-klassik","price":9.16,"priceNote":"Piccantino · Bio Primo Ramen Nudeln klassik, 250 g für 2,29 €","priceUrl":"https://www.piccantino.de/bio-primo/ramen-nudeln-klassik","co2":0.7,"proxy":"Nudeln, trocken"},"hoisin":{"name":"Lee Kum Kee Hoisin-Sauce","unit":"g","kcal":227,"protein":1.7,"fat":1.6,"carbs":51,"salt":6.4,"sat":0.3,"sugar":47,"fiber":null,"source":"China Markt Chemnitz · Lee Kum Kee Hoisin-Sauce","url":"https://www.chinamarkt.net/products/%E6%9D%8E%E9%94%A6%E8%AE%B0-%E6%B5%B7%E9%B2%9C%E9%85%B1-397%E5%85%8B","price":10.05,"priceNote":"China Markt Chemnitz · Lee Kum Kee Hoisin-Sauce, 397 g für 3,99 €","priceUrl":"https://www.chinamarkt.net/products/%E6%9D%8E%E9%94%A6%E8%AE%B0-%E6%B5%B7%E9%B2%9C%E9%85%B1-397%E5%85%8B","co2":null},"smoked":{"name":"Paprika, geräuchert","unit":"g","kcal":358,"protein":15,"fat":13,"carbs":35,"salt":0.02,"sat":2.1,"sugar":33,"fiber":null,"source":"Kahler Berlin · Paprika geräuchert","url":"https://www.kahler-berlin.de/paprika-geraeuchert-4085235","price":84.29,"priceNote":"Kahler Berlin · Paprika geräuchert, 70 g für 5,90 €","priceUrl":"https://www.kahler-berlin.de/paprika-geraeuchert-4085235","co2":null},"water":{"name":"Wasser","unit":"ml","protein":0,"kcal":0,"fat":0,"carbs":0,"sat":0,"sugar":0,"salt":0,"fiber":0,"price":0,"source":"Rechenannahme für Leitungswasser"},"blv":{"name":"Tempeh natur","unit":"g","kcal":157,"fat":4.7,"sat":0.6,"carbs":7.9,"sugar":0.2,"protein":17.6,"salt":0.07,"fiber":6.2,"url":"https://datafood.ch/de/lebensmittel/tempeh-nature/","source":"BLV 7.1 über datafood · 28 mg Natrium je 100 g","base":6},"soy":{"name":"Kikkoman Sojasauce","url":"https://www.kikkoman.de/produkte/detail/kikkoman-natuerlich-gebraute-sojasauce","kj":325,"kcal":77,"fat":0,"sat":0,"carbs":3.2,"sugar":0.6,"protein":10,"salt":16.9,"fiber":null,"ingredients":"Nach Wasser, Sojabohnen und Weizen steht Salz an letzter Stelle.","notes":"Wie viel Salz du damit ans Gericht gibst, zeigt erst die Tabelle zusammen mit deiner Menge.","unit":"ml","source":"Hersteller","price":20.6,"priceUrl":"https://www.combi.de/kikkoman_sojasauce_4502080509.html","priceNote":"Combi · Kikkoman Sojasauce, 150 ml für 3,09 €"},"light":{"name":"Kikkoman Sojasauce salzreduziert","url":"https://www.kikkoman.de/produkte/detail/kikkoman-natuerlich-gebraute-salzreduzierte-sojasauce","kj":377,"kcal":89,"fat":0,"sat":0,"carbs":6.4,"sugar":3.8,"protein":9.7,"salt":9.2,"fiber":null,"ingredients":"Salz steht auch hier an vierter Stelle. Danach folgen Branntweinessig und Zucker.","notes":"Bei gleicher Menge liefert diese Sauce weniger Salz und etwas mehr Zucker. Miss sie vor dem Würzen ab.","unit":"ml","source":"Hersteller","price":26.6,"priceUrl":"https://asia-foodstore.de/kikkoman-sojasauce-tischflasche-salzreduziert-150ml","priceNote":"Asia-Foodstore · Kikkoman Sojasauce salzreduziert, 150 ml für 3,99 €"},"sweet":{"name":"Alpro Sojadrink Original","url":"https://www.alpro.com/de-de/products/drinks/soya-original-1l","kj":163,"kcal":39,"fat":1.8,"sat":0.3,"carbs":2.5,"sugar":2.5,"protein":3,"salt":0.09,"fiber":0.5,"ingredients":"Auf die Sojabasis (96,8 % aus Wasser und Sojabohnen) folgt Zucker. Der Hersteller nennt 8 % Sojabohnen.","notes":"Wie viel vom Gesamtzucker zugesetzt wurde, bleibt offen. Der Drink enthält 120 mg Calcium je 100 ml.","calcium":120,"unit":"ml","source":"Hersteller","price":2.99,"priceUrl":"https://www.combi.de/alpro_sojadrink_original_mit_calcium_4503080003.html","priceNote":"Combi · Alpro Sojadrink Original, 1 l für 2,99 €","co2":0.4,"proxy":"Sojadrink, angenähert mit 1 kg je Liter"},"plain":{"name":"Alpro Sojadrink Ohne Zucker","url":"https://www.alpro.com/de-de/products/drinks/soya-unsweetened-1l","kj":138,"kcal":33,"fat":1.9,"sat":0.3,"carbs":0,"sugar":0,"protein":3.3,"salt":0.09,"fiber":0.6,"ingredients":"Die Sojabasis macht 98,8 % aus. Der Hersteller nennt 8,7 % Sojabohnen. Zucker taucht als Zutat nicht auf.","notes":"Auch hier sind 120 mg Calcium je 100 ml angegeben. In beiden Zutatenlisten findest du Calciumcarbonat sowie die Vitamine B₂, B₁₂ und D₂.","calcium":120,"unit":"ml","source":"Hersteller","price":2.99,"priceUrl":"https://www.combi.de/alpro_sojadrink_ohne_zucker_uht_vegan_4503080006.html","priceNote":"Combi · Alpro Sojadrink ohne Zucker, 1 l für 2,99 €","co2":0.4,"proxy":"Sojadrink, angenähert mit 1 kg je Liter"},"skyr":{"name":"Arla Skyr Natur Cremig","url":"https://www.arlafoods.de/produkte/arla-skyr/natur-1-kg/","kj":255,"kcal":60,"fat":0.2,"sat":0.1,"carbs":4,"sugar":4,"protein":10,"salt":0.14,"fiber":null,"ingredients":"Beim 1-kg-Becher nennt der Hersteller als einzige Zutat Skyr.","notes":"In der Tabelle stehen dennoch 4 g Zucker je 100 g. Dazu zählt auch der natürlich enthaltene Milchzucker.","unit":"g","source":"Hersteller","price":5.31,"priceUrl":"https://www.combi.de/Arla_Skyr_Natur_4503061554.html","priceNote":"Combi · Preisbeispiel für Arla Skyr Natur mit 0,2 % Fett, 450 g für 2,39 €. Die Packungsgröße weicht vom 1-kg-Becher des Etikettenvergleichs ab."},"cream":{"name":"Arla Skyr Natur Extra Cremig","url":"https://www.arlafoods.de/produkte/arla-skyr/natur-der-cremige-400-g/","kj":413,"kcal":99,"fat":5,"sat":3.2,"carbs":3.9,"sugar":3.9,"protein":9,"salt":0.13,"fiber":null,"ingredients":"Beim 400-g-Becher steht nach Skyr noch Sahne. Ihr Anteil beträgt 12 %.","notes":"Beide Sorten liefern ähnlich viel Eiweiß. Die Sorte mit Sahne enthält deutlich mehr gesättigte Fettsäuren.","unit":"g","source":"Hersteller","price":5.98,"priceUrl":"https://www.combi.de/arla_skyr_natur_extra_cremig_4503062047.html","priceNote":"Combi · Arla Skyr Natur Extra Cremig, 400 g für 2,39 €"}}};
const $=id=>document.getElementById('kb-'+id);
const clone=o=>JSON.parse(JSON.stringify(o));
const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const foods={...Object.fromEntries(catalog.map(f=>[String(f.id),{name:f.n,unit:f.unit,protein:f.p,kcal:f.e,salt:f.s,fat:f.fat,carbs:f.kh,fiber:f.b,sat:f.f,sugar:f.sugar,co2:f.c,proxy:f.proxy,base:f.id}])),...more};
for(const food of Object.values(foods))if(food.base)food.co2=find(food.base).c;
const rules={
 salt:['Salz','g',1.5,'max'],protein:['Eiweiß','g',35,'min'],kcal:['Energie','kcal',550,'max'],carbs:['Kohlenhydrate','g',55,'max'],fat:['Fett','g',20,'max'],
 sat:['Gesättigte Fette','g',6,'max'],sugar:['Zucker','g',15,'max'],fiber:['Ballaststoffe','g',10,'min'],price:['Kosten','€',3,'max'],co2:['Klima','g CO₂e',600,'max']
};
const fmt=(x,d=1)=>Number(x.toFixed(7)).toLocaleString('de-DE',{maximumFractionDigits:d});
const label=(v,k=metric)=>{
 if(!Number.isFinite(v))return 'offen';
 const places=['kcal','co2'].includes(k)?0:['price','salt'].includes(k)?2:1,step=10**(-places);
 return (v>0&&v<step?'< '+fmt(step,places):k==='price'?v.toFixed(2).replace('.',','):fmt(v,places))+' '+rules[k][1];
};
const art=key=>`<svg class="art" viewBox="0 0 120 100" aria-hidden="true"><use href="#m-${key}"/></svg>`;
const preset=()=>Object.fromEntries(Object.entries(rules).map(([k,[,,limit,kind]])=>[k,{limit,kind,day:false,other:0,example:true}]));
let metric='salt',serves=2,recipe=[],dish,goals=preset(),overrides={},session,chosenStep=0;
const sessions=new Map();
const portions=()=>serves===1?'1 Portion':serves+' Portionen';
const displayQty=([id,q])=>fmt(q*serves,3)+'\u00a0'+foods[id].unit;
const names={soy:'Sojasauce',light:'Salzreduzierte Sojasauce',plain:'Sojadrink ohne Zucker',sweet:'Sojadrink Original',skyr:'Skyr Natur Cremig',cream:'Skyr Extra Cremig'};
const titleOf=([id,,name])=>names[id]||name;
const dishKey=(rec,key)=>rec.find(n=>n.key===key);
const defaultPrice=id=>foods[id].base?rateOf(foods[id].base):foods[id].price;
const price=id=>overrides[id]??defaultPrice(id);
const contribution=([id,m],k)=>{
 const value=k==='price'?price(id):foods[id][k];
 if(!Number.isFinite(value))return null;
 return value*m/(k==='price'?1000:k==='co2'?1:100);
};
function summarize(rows,k){
 let v=0,known=0,proxy=false;
 const gaps=new Set();
 for(const row of rows){
  const n=contribution(row,k);
  if(n==null){gaps.add(titleOf(row));continue}
  v+=n;known++;
  if(k==='co2'&&foods[row[0]].proxy)proxy=true;
 }
 const incomplete=gaps.size>0;
 const value=known?v:null;
 const display=(incomplete&&known?'Teil · ':'')+label(value,k)+(proxy?'*':'');
 return {value,display,incomplete,gaps:[...gaps],proxy};
}
function totals(rec,k){
 const rows={},results={};
 for(const n of rec){
  rows[n.key]=[...n.in.flatMap(i=>rows[i]),...n.add];
  results[n.key]=summarize(rows[n.key],k);
 }
 return results;
}
const current=k=>totals(recipe,k).bowl;
// Grundrezepte und geänderte Varianten immer pro Person rechnen. Lücken sind keine Nullwerte.
function balancePortion(r){
 const portion={id:r.id,title:r.name};
 for(const k of ['protein','kcal','salt']){
  const sum=totals(r.nodes,k).bowl;
  portion[k]=sum.incomplete?null:sum.value;
 }
 return portion;
}
window.cookBalance=()=>recipes.map(balancePortion);
$('addDay').onclick=()=>{
 const changed=JSON.stringify(recipe)!==JSON.stringify(dish.nodes);
 const copy=changed?{...balancePortion({...dish,nodes:recipe}),href:urlOf(foodLocation.hash).href}:null;
 if(window.addPlanRecipe(dish.id,copy))visit('#einstieg/kapitel/alltag/rezeptbilanz');
};
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ß','ss');
const ingredients=r=>r.nodes.flatMap(n=>n.add.map(titleOf)).join(' ');
const lookup=recipes.map(r=>norm([r.name,r.type.join(' '),r.focus,r.devices.join(' '),ingredients(r)].join(' ')));
window.cookDirectory=recipes.map(({id,name})=>({id,title:name}));
window.cookTerms=recipes.map(r=>r.name).join(' ');
for(const [id,heading,key] of [['type','Alle Mahlzeiten','type'],['device','Alle Geräte','devices'],['focus','Alle Werte','focus']]){
 const choices=[...new Set(recipes.flatMap(r=>r[key]))].sort((a,b)=>a.localeCompare(b,'de'));
 $(id).innerHTML=`<option value="">${heading}</option>`+choices.map(c=>`<option>${c}</option>`).join('');
}
const filterToggle=$('filterToggle');
filterToggle.onclick=()=>{
 const open=filterToggle.getAttribute('aria-expanded')!=='true';
 filterToggle.setAttribute('aria-expanded',String(open));$('filters').classList.toggle('expanded',open);
};
function list(){
 const q=norm($('query').value.trim()),type=$('type').value,device=$('device').value,focus=$('focus').value,max=+$('time').value;
 const nFilters=[type,device,focus,max].filter(Boolean).length;
 filterToggle.textContent=nFilters?'Filter ('+nFilters+')':'Filter';
 const found=recipes.filter((r,i)=>(!max||r.time<=max)&&(!type||r.type.includes(type))&&(!device||r.devices.includes(device))&&(!focus||r.focus===focus)&&q.split(/\s+/).every(w=>lookup[i].includes(w)));
 $('match').hidden=!q&&!nFilters;
 $('listHeading').textContent=$('match').hidden?'Alle '+recipes.length+' Rezepte':'Gefilterte Rezepte';
 $('results').textContent=found.length+' von '+recipes.length+' Rezepten';
 $('list').innerHTML=found.map(r=>{
  const val=summarize(r.nodes.flatMap(n=>n.add),r.key);
  return `<a class="kbCard" href="#kochbuch/${r.id}"><span>${art(r.nodes[5].icon)}</span><span><small>${r.time} Min. · ${r.type[0]} · ${r.devices.join(' + ')}</small><strong>${r.name}</strong>
  <span>${r.idea}</span><small>Grundrezept · ${val.display} ${r.focus} je Portion</small></span><i aria-hidden="true">›</i></a>`;
 }).join('')||'<p>Für diese Kombination gibt es noch kein Rezept. Probiere einen anderen Filter.</p>';
}
for(const id of ['query','type','device','focus','time'])$(id).oninput=list;
$('clear').onclick=()=>{for(const id of ['query','type','device','focus','time'])$(id).value='';list();$('query').focus()};
const sheet=$('sheet'),stove=$('stove');
const initial=r=>({recipe:clone(r.nodes),serves:2,metric:r.key,overrides:{},checked:new Map(),done:[],timers:{},started:{},since:null,transfer:'',step:0});
function save(){
 if(session)Object.assign(session,{recipe,metric,serves,overrides,lastMetric,step:chosenStep});
}
window.cookLinks=(family,variant,count,scaled)=>{
 const r=recipes.find(r=>r.family===family&&r.variant===variant);
 const link=r&&!scaled?`<a href="#kochbuch/${r.id}/portionen/${count}">Zum Ablauf dieser Variante →</a> · `:'';
 document.getElementById('dishFlow').innerHTML=link+'<a href="#kochbuch">Alle Rezepte</a>';
};
function showOrigin(){
 const template=dish.source?`<a href="${safe(dish.source)}">RecipeTables ↗</a>`:'';
 let text='Allgemeines Rezept von Foodie nach gängigen Varianten. Eine einzelne Originalquelle ist nicht bekannt.';
 if(dish.original){
  text=`Foodie-Variante nach dem Originalrezept <a href="${safe(dish.original)}" lang="en">${safe(dish.originalTitle)} ↗</a> von ${safe(dish.originalCredit)}.`;
 }else if(template){
  text=`Foodie-Variante nach der Vorlage auf ${template}. Die Vorlage nennt keine Originalquelle.`;
  if(dish.sameTitle)text+=` Ein Rezept mit demselben Titel steht in <a href="${safe(dish.sameTitle)}">${safe(dish.issue)} ↗</a>.`;
 }
 $('origin').innerHTML='<strong>Rezeptquelle</strong> · '+text;
 $('template').hidden=!(template&&dish.original);
 $('template').innerHTML=template&&dish.original?`Die Vorlage auf ${template} verweist auf das Originalrezept. Foodie hat Mengen und Zubereitung angepasst.`:'';
}
window.cookVisit=(id,part)=>{
 save();
 if(sheet.open)sheet.close();
 if(stove.open)stove.close();
 session=null;window.cookTitle='';
 if(id!=='kochbuch')return;
 dish=recipes.find(r=>r.id===part);
 $('index').hidden=!!dish;$('page').hidden=!dish;
 if(!dish){list();return}
 window.cookTitle=dish.name;
 const [,,prod,quantity]=foodLocation.hash.slice(1).split('/');
 const addr=foodLocation.hash;
 if(!sessions.has(addr)){
  const s=initial(dish);
  if(prod==='portionen'&&/^[1-6]$/.test(quantity))s.serves=+quantity;
  if(Object.hasOwn(names,prod)&&Number.isFinite(+quantity)&&+quantity>=.1&&+quantity<=1000){
   const row=s.recipe.flatMap(n=>n.add).find(x=>[x[0],...(x[3]||[])].includes(prod));
   if(row){
    row[0]=prod;row[1]=+quantity;
    s.transfer=`Vom Etikett übernommen · ${fmt(+quantity,3)} ${foods[prod].unit} ${names[prod]} je Portion`;
   }
  }
  sessions.set(addr,s);
 }
 session=sessions.get(addr);
 ({recipe,serves,metric,overrides,step:chosenStep}=session);
 lastMetric=['co2','price'].includes(metric)?(session.lastMetric||dish.key):metric;
 $('meta').textContent=dish.time+' Min. · '+dish.active+' Min. aktiv · '+dish.devices.join(' + ');
 $('note').textContent=dish.note||dish.idea;
 $('allergens').textContent='Allergenhinweis zum Grundrezept · '+dish.allergens+'. Bei Änderungen und Allergien bitte alle Packungen prüfen.';
 $('links').innerHTML='<a href="#etikett">Etiketten vergleichen</a> <a href="#einstieg/kapitel/ernaehrung/makro">Nährwerte verstehen</a> '+
 (dish.family?`<a id="kb-shop">Einkaufsliste für das Grundrezept</a>`:'<a href="#teller">Eigene Mahlzeit berechnen</a>');
 showOrigin();
 $('parts').open=false;$('proof').open=false;
 draw();
};

const goalStatus=(v,k)=>{
 const g=goals[k],base=g.day?g.other:0,total=base+v;
 const diff=Number((total-g.limit).toFixed(8));
 const met=g.kind==='min'?diff>=0:diff<=0;
 const message=diff===0?'Ziel genau erreicht':diff>0?(g.kind==='min'?label(diff,k)+' über dem Mindestziel':label(diff,k)+' über dem Ziel'):(g.kind==='min'?label(-diff,k)+' bis zum Ziel':label(-diff,k)+' Spielraum');
 return {total,base,met,message};
};
const goalText=k=>{
 const g=goals[k];
 return (g.example?'Beispiel':'Dein Ziel')+' · '+(g.kind==='max'?'max. ':'mind. ')+label(g.limit,k)+(g.day?' am Tag':' je Portion');
};
const bar=(v,k)=>{
 const {total,base,met}=goalStatus(v,k);
 const denominator=Math.max(total,goals[k].limit);
 return `<span class="meter ${met?'':'outside'}" aria-hidden="true"><i style="width:${base/denominator*100}%"></i><b style="width:${v/denominator*100}%"></b><em style="left:calc(${goals[k].limit/denominator*100}% - 2px)"></em></span>`;
};

let swapPlan,lastMetric='salt';
$('modes').onclick=e=>{
 const mode=e.target.dataset.mode;
 if(!mode)return;
 metric=mode==='nutrition'?lastMetric:mode;
 draw();
};
function plan(){
 const candidate=clone(recipe),goal=goals[metric];
 const rows=candidate.flatMap(n=>n.add);
 let row=rows.find(([id,,,,added])=>!added&&({salt:['soy','light'],sugar:['sweet','plain'],fat:['skyr','cream']})[metric]?.includes(id));
 if(row){
  const before=displayQty(row)+' '+titleOf(row);
  row[0]=({soy:'light',light:'soy',sweet:'plain',plain:'sweet',skyr:'cream',cream:'skyr'})[row[0]];
  return {candidate,title:'Produkt wechseln',old:before,what:displayQty(row)+' '+titleOf(row)};
 }
 const main=rows.filter(r=>!r[4]&&contribution(r,metric)>0).sort((a,b)=>contribution(b,metric)-contribution(a,metric))[0];
 if(!main||main[1]<.5||main[1]>4000)return null;
 const old=displayQty(main)+' '+titleOf(main);
 main[1]=Math.round(main[1]*(goal.kind==='min'?1.25:.75)*10)/10;
 return {candidate,title:'Menge vergleichen',old,what:displayQty(main)+' '+titleOf(main)};
}
function sameGaps(a,b,k){
 const missing=rec=>rec.flatMap(n=>n.add).filter(r=>contribution(r,k)==null).map(r=>[r[0],r[1]]);
 return JSON.stringify(missing(a))===JSON.stringify(missing(b));
}
function drawGoal(){
 const sum=current(metric),g=goals[metric],v=sum.value;
 const nutrition=!['price','co2'].includes(metric);
 if(nutrition)lastMetric=metric;
 for(const b of $('modes').children)b.setAttribute('aria-pressed',String(b.dataset.mode===(nutrition?'nutrition':metric)));
 $('metric').hidden=!nutrition;
 $('goal').classList.toggle('financial',!nutrition);
 $('reason').hidden=nutrition&&metric!=='sugar';
 $('reason').textContent=metric==='sugar'?'Hier zählt der gesamte Zucker, auch der aus Obst und Milch. Das Beispielziel ist frei gewählt. Die WHO-Empfehlung bezieht sich nur auf freie Zucker.':metric==='price'?'Die Kosten zeigen, was du verbrauchst. Im Vorrat kann schon ein Teil davon liegen. Eigene Preise trägst du unter „Zutaten anpassen“ ein.':'Der Anbau und die Herstellung der Zutaten verursachen Treibhausgase. Vergleiche die Beiträge der Zutaten. Das Klimamodell erfasst nur einen Teil der Umweltwirkungen.';
 $('edit').hidden=sum.incomplete;
 if(sum.incomplete){
  $('result').innerHTML=`<div class="big"><strong>${sum.display}</strong></div><div class="ref">Je Portion · Es fehlen Werte für ${safe(sum.gaps.join(', '))}. Kein Zielvergleich möglich.</div>`;
 }else{
 const stat=goalStatus(v,metric);
 $('result').innerHTML=`<div class="big"><strong>${sum.display}</strong> je Portion</div>
 <div class="ref">${goalText(metric)}</div>
 ${bar(v,metric)}
 <div class="status ${stat.met?'':'over'}">${stat.message}</div>
 ${g.day?`<p class="daily">Heute eingeplant · ${label(stat.base)} + ${label(v)} = <b>${label(stat.total)}</b></p>`:''}`;
 }
 swapPlan=plan();
 $('try').hidden=!swapPlan;
 if(!swapPlan)return;
 const next=totals(swapPlan.candidate,metric).bowl;
 if(!sameGaps(recipe,swapPlan.candidate,metric)||v==null||next.value==null||next.value===v){$('try').hidden=true;return}
 swapPlan.change=label(Math.abs(next.value-v))+' '+(next.value>v?'mehr':'weniger');
 $('try').innerHTML=`<span>${safe(swapPlan.what)}</span><b>${swapPlan.change} →</b>`;
 $('try').setAttribute('aria-label',swapPlan.title+' · '+swapPlan.what+' · '+swapPlan.change+' je Portion. Vorschau öffnen.');
}
const ingredientsText=n=>n.add.map(row=>displayQty(row)+' '+titleOf(row)).join(' · ');
function renderFlow(){
 const values=totals(recipe,metric),g=goals[metric];
 for(const n of recipe){
  const button=$('node-'+n.key),sum=values[n.key];
  const pct=100*sum.value/g.limit;
  const share=(pct>0&&pct<1?'< 1':pct>999?'> 999':pct>100&&pct<100.5?'> 100':pct<100&&pct>=99.5?'< 100':fmt(pct,0))+' %';
  const text=ingredientsText(n)||n.short;
  const short=n.add.length>3?[displayQty(n.add[0])+' '+titleOf(n.add[0]),...n.add.slice(1).map(row=>(row[0]==='starch'?displayQty(row)+' ':'')+titleOf(row))].join(', '):text;
  button.innerHTML=`<span class="nodeArt">${art(n.icon)}</span>
  <span class="nodeMain"><span class="when">${n.minute?'Min. '+n.minute:'Start'}</span><strong>${n.title}</strong></span>
  <span class="nodeText"><span class="long">${safe(text)}</span><span class="short">${safe(short)}</span></span>
  <span class="nodeFoot"><b>${n.in.length?'Σ ':''}${sum.display}</b>${sum.incomplete||values.bowl.incomplete?'':`<span class="share${g.kind==='max'&&pct>100?' excess':''}">${share}</span>`}<span class="chev" aria-hidden="true">›</span></span>`;
  button.setAttribute('aria-label',`Minute ${n.minute} · ${n.title}. ${n.in.length?'Mit '+n.in.map(i=>dishKey(recipe,i).title).join(' und ')+'. ':''}${text}. ${rules[metric][0]} je Portion bis hierhin ${sum.display}. Schritt öffnen`);
 }
 $('scope').innerHTML=`${rules[metric][0]} je Portion <span>·</span> ${values.bowl.incomplete?'Teilsummen':'% vom '+(g.day?'Tagesziel':'Ziel')}`;
 drawEdges();
}
function drawEdges(){
 const graph=$('graph');if(!graph?.offsetWidth||!recipe.length)return;const rect=graph.getBoundingClientRect();
 const box=id=>{
  const r=$('node-'+id).getBoundingClientRect();
  return {x:r.x-rect.x+r.width/2,y:r.y-rect.y,b:r.bottom-rect.y,l:r.left-rect.x,w:r.width};
 };
 const paths=[],markers=[];
 const arrow=(x,y)=>markers.push(`<path d="M${x-4.5} ${y-6} l4.5 5 4.5 -5" />`);
 const path=d=>paths.push(`<path d="${d}"/>`);
 const join=(x,y,end,mid)=>{
  const s=Math.sign(end-x),r=Math.min(10,Math.abs(end-x),(mid-y)*.85);
  path(`M${x} ${y} V${mid-r} Q${x} ${mid} ${x+s*r} ${mid} H${end}`);
 };
 for(const n of recipe.filter(n=>n.in.length)){
  const end=box(n.key),src=n.in.map(box),y=end.y-4;
  if(src.length===1){
   const narrow=box('tofu').y>src[0].y+5,x=narrow?10:end.x;
   path(`M${x} ${src[0].b} V${y}`);arrow(x,y);
  }else{
   const first=src[0],last=src[1],cy=(Math.max(first.b,last.b)+end.y)/2-2;
   const x=Math.min(last.x-18,Math.max(first.x+18,end.x));
   for(const a of src)join(a.x,a.b,x,cy);
   path(`M${x} ${cy} V${y}`);arrow(x,y);
   markers.push(`<circle cx="${x}" cy="${cy}" r="3.1" fill="currentColor"/>`);
  }
 }
 $('edges').innerHTML=paths.join('')+markers.join('');
}

function drawIngredients(){
 // Eine Zeile pro Lebensmittel. Die Teilmengen erst nach dem Addieren runden.
 const groups=new Map();
 for(const row of recipe.flatMap(n=>n.add)){
  const [id]=row;
  if(!groups.has(id))groups.set(id,[]);
  groups.get(id).push(row);
 }
 $('ingredientsTitle').textContent='Zutaten für '+portions();
 for(const id of session.checked.keys())if(!groups.has(id))session.checked.delete(id);
 $('ingredients').innerHTML=[...groups].map(([id,rows])=>{
  const total=displayQty([id,rows.reduce((sum,row)=>sum+row[1],0)]);
  if(session.checked.get(id)!==total)session.checked.delete(id);
  const parts=rows.length>1?`<small>${rows.map(displayQty).join(' + ')}</small>`:'';
  return `<li><label><input type="checkbox" data-food="${id}" value="${total}" ${session.checked.has(id)?'checked':''}>
   <span>${safe(titleOf(rows[0]))}</span> <b>${total}</b>${parts}</label></li>`;
 }).join('');
}
$('ingredients').onchange=({target:box})=>{
 const id=box.dataset.food;
 if(box.checked)session.checked.set(id,box.value);else session.checked.delete(id);
};
$('showIngredients').onclick=()=>window.foodReveal($('ingredientsTitle'));
function sources(){
 const ids=[...new Set(recipe.flatMap(n=>n.add.map(r=>r[0])))];
 $('sources').innerHTML=ids.map(id=>{
  const f=foods[id],p=f.base?originOf(f.base):null;
  const ref=f.url?`<a href="${f.url}">${safe(f.name)} ↗</a>`:f.base?`<button type="button" class="link" data-info="${f.base}" data-portion="${recipe.flatMap(n=>n.add).filter(r=>r[0]===id).reduce((sum,r)=>sum+r[1],0)}">${f.name} ↗</button>`:safe(f.name);
  const priceRef=f.priceUrl||p?.url;
  return `<p>${ref} · ${f.source||'Foodie-Datensatz'}<br>
   ${overrides[id]!=null||f.base&&personal(f.base)?'Eigener Preis':priceRef?`<a href="${priceRef}">Preisbeispiel ↗</a>`:'Preis'} · ${label(price(id),'price')} je ${f.unit==='ml'?'l':'kg'} · Klima ${f.co2!=null?fmt(f.co2,3)+' kg CO₂e je '+(f.unit==='ml'?'l':'kg'):'offen'}${f.proxy?' · Näherung '+safe(f.proxy):''}${f.priceNote?'<br>'+safe(f.priceNote):''}</p>`;
 }).join('');
}
function draw(){
 save();
 if($('shop')){
  const link=urlOf('#gerichte/'+dish.family);link.searchParams.set('variante',dish.variant);
  link.searchParams.set('portionen',serves);$('shop').href=link.href;
 }
 $('minus').disabled=serves<=1;$('plus').disabled=serves>=6;
 $('serves').innerHTML=serves+'<span class="people">'+(serves===1?' Portion':' Portionen')+'</span>';
 $('transfer').hidden=!session.transfer;$('transfer').textContent=session.transfer;
 $('metric').value=['price','co2'].includes(metric)?lastMetric:metric;
 drawGoal();renderFlow();drawIngredients();
 $('allFacts').innerHTML=Object.entries(rules).map(([k,[name]])=>`<button data-k="${k}" aria-pressed="${k===metric}"><span>${name}</span><b>${current(k).display}</b></button>`).join('');
 $('breakTitle').textContent=rules[metric][0]+' nach Zutat';
 const rows=recipe.flatMap(n=>n.add.map(row=>({name:titleOf(row),value:contribution(row,metric),step:n.title})));
 $('breakdown').innerHTML=rows.sort((a,b)=>(b.value??-1)-(a.value??-1))
 .map(n=>`<p><span>${safe(n.name)}<small>${n.step}</small></span><b>${label(n.value)}</b></p>`).join('')+
 '<small>Je Portion. Teil bedeutet, dass mindestens eine Angabe fehlt. * Näherung im Klimamodell.</small>';
 $('cook').textContent=session.done.length===recipe.length?'Kochmodus ✓':session.since!=null||session.done.length||chosenStep||Object.keys(session.timers).length?'Weiterkochen':'Kochmodus starten';
 sources();
}
let submit;
function openSheet(title,tag,content,button,action){
 $('label').textContent=tag;$('delta').hidden=true;$('delta').innerHTML='';
 $('contents').innerHTML=`<h2 id="kb-modalTitle">${title}</h2>`+content;
 $('save').textContent=button;$('cancel').hidden=!action;
 submit=action;sheet.showModal();sheet.scrollTop=0;sheet.focus({preventScroll:true});
}
$('close').onclick=$('cancel').onclick=()=>sheet.close();
sheet.onclick=e=>{if(e.target===sheet){const r=sheet.getBoundingClientRect();if(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)sheet.close()}};
$('form').onsubmit=e=>{
 e.preventDefault();
 if(submit&&submit()===false)return;
 sheet.close();
 draw();
};
function editGoal(){
 const g=goals[metric],u=rules[metric][1];
 openSheet('Mein Ziel für '+rules[metric][0],'Eigene Nährwertziele',`
 <p>Wähle einen Vergleichswert für alle Rezepte. Die Startwerte sind frei gewählte Beispiele. Deine Einstellungen bleiben bis zum Neuladen im Tab.</p>
 <label>Zeitraum<select id="kb-period"><option value="meal">Je Portion</option><option value="day" ${g.day?'selected':''}>Für den ganzen Tag</option></select></label>
 <div class="two"><label>Richtung<select id="kb-kind"><option value="max">Höchstens</option><option value="min" ${g.kind==='min'?'selected':''}>Mindestens</option></select></label>
 <label>Ziel in ${u}<input id="kb-limit" type="number" step="any" min="0.01" max="100000" required inputmode="decimal" value="${g.limit}"></label></div>
 <label id="kb-otherField" ${g.day?'':'hidden'}>Übrige Mahlzeiten heute in ${u}<input id="kb-other" type="number" step="any" min="0" max="100000" required inputmode="decimal" value="${g.other}" ${g.day?'':'disabled'}></label>
 <p class="hint">Eine Portion zählt einmal. Die Anzahl der gekochten Portionen verändert dein Ziel nicht.</p>`,'Ziel übernehmen',()=>{
 goals[metric]={day:$('period').value==='day',limit:+$('limit').value,other:+$('other').value,kind:$('kind').value,example:false};
 });
 const limits={[g.day?'day':'meal']:g.limit};
 $('period').onchange=()=>{
  const day=$('period').value==='day';
  limits[day?'meal':'day']=$('limit').value;
  $('limit').value=limits[$('period').value]??'';
  $('otherField').hidden=$('other').disabled=!day;
 };
}

function editAmounts(key){
 const item=key?dishKey(recipe,key):null,stage=item||dishKey(recipe,'bowl');
 const draft=clone(recipe),localPrices={...overrides};
 const list=item?[dishKey(draft,key)]:draft;
 const pop=item?`<div class="explain">${art(item.icon)}<p>${item.text}</p></div>`:'<p>Die Mengen gelten für alle Portionen zusammen. Eine Zutat kann in mehreren Schritten vorkommen.</p>';
 openSheet(item?.title||'Zutaten anpassen',(item?(item.minute?'Min. '+item.minute:'Start')+' · ':'')+'Mengen für '+portions(),pop+`
 <div id="kb-quantities"></div><div id="kb-live" class="calculation"></div>
 <details id="kb-extra"><summary>Zutat hinzufügen</summary>
 <p class="hint">Nur die Rechnung ändert sich. Wähle eine passende Zutat und beachte ihre Zubereitung und mögliche Allergene.</p>
 <label>Im Schritt<select id="kb-where">${list.map(n=>`<option value="${n.key}" ${n.key===stage.key?'selected':''}>${n.title}</option>`).join('')}</select></label>
 <label>Zutat<select id="kb-food">${Object.keys(foods).sort((a,b)=>foods[a].name.localeCompare(foods[b].name,'de')).map(id=>`<option value="${id}">${safe(foods[id].name)} (${foods[id].unit})</option>`).join('')}</select></label>
 <button type="button" id="kb-add">Zur Zutatenliste hinzufügen</button></details>
 <details id="kb-pricesHost"><summary>Grundpreise im Rezept anpassen</summary><p class="hint">In Euro pro kg oder Liter. Das Feld leer lassen, um die Vorgabe zu verwenden.</p><div id="kb-prices"></div></details>
 <small>Veränderte Mengen können die Garzeit und die Konsistenz beeinflussen.</small>`,'Übernehmen',()=>{
  recipe=draft;overrides=localPrices;session.transfer='';return true;
 });
 function rows(){
  const root=$('quantities');
  root.innerHTML=list.map(n=>`${item?'':`<h3>${n.title}</h3>`}
   ${n.in.map(p=>`<div class="from"><span>${dishKey(draft,p).title} je Portion</span><b data-from="${p}"></b></div>`).join('')}
   ${n.add.map((row,j)=>{
    const [id,m,name,opts]=row,token=n.key+'-'+j,orig=dishKey(dish.nodes,n.key).add[j];
    const options=opts?.length?[orig[0],...opts]:[];
    const choice=options.length?`<select aria-label="Variante für ${safe(name)}" data-alt="${token}">${options.map(o=>`<option value="${o}" ${o===id?'selected':''}>${safe(names[o]||foods[o].name)}</option>`).join('')}</select>`:'';
    const remove=row[4]?`<button type="button" data-remove="${token}">Zutat entfernen</button>`:'';
    return `${choice}<label class="quantity"><span>${safe(titleOf(row))}<small data-portionvalue="${token}"></small></span><input data-q="${token}" type="number" step="any" inputmode="decimal" min="0.001" max="60000" value="${+(m*serves).toFixed(6)}" required><span>${foods[id].unit}</span></label>${remove}`;
   }).join('')}`).join('');
  function at(token){
   const [id,index]=token.split('-');return [dishKey(draft,id).add,+index];
  }
  for(const field of root.querySelectorAll('[data-q]'))field.oninput=()=>{
   const [a,i]=at(field.dataset.q);
   if(field.validity.valid)a[i][1]=+field.value/serves;
   update();
  };
  for(const sel of root.querySelectorAll('[data-alt]'))sel.onchange=()=>{
   const [a,i]=at(sel.dataset.alt);
   a[i][0]=sel.value;a[i][2]=names[sel.value]||foods[sel.value].name;
   sel.nextElementSibling.firstElementChild.textContent=titleOf(a[i]);pricesForm();update();
  };
  for(const btn of root.querySelectorAll('[data-remove]'))btn.onclick=()=>{
   const [a,i]=at(btn.dataset.remove);a.splice(i,1);rows();
  };
  pricesForm();update();
 }
 function pricesForm(){
  $('prices').innerHTML=[...new Set(draft.flatMap(n=>n.add.map(([id])=>id)))].map(id=>`<label class="quantity"><span>${safe(foods[id].name)} · €/${foods[id].unit==='ml'?'l':'kg'}</span><input data-kbprice="${id}" type="number" step="any" inputmode="decimal" min="0" max="9999" placeholder="${defaultPrice(id)??'offen'}" value="${localPrices[id]??''}"></label>`).join('');
  for(const field of $('prices').querySelectorAll('input'))field.oninput=()=>{
   const id=field.dataset.kbprice;
   if(!field.value)delete localPrices[id];else if(field.validity.valid)localPrices[id]=+field.value;
   update();
  };
 }
 function update(){
  const delta=$('delta');delta.hidden=false;
  if(!$('form').checkValidity()){delta.textContent='Bitte prüfe Mengen und Preise.';$('live').textContent='';return}
  const prev=overrides;overrides=localPrices;
  const vals=totals(draft,metric),v=vals.bowl,cost=totals(draft,'price').bowl,carbon=totals(draft,'co2').bowl;
  for(const el of $('quantities').querySelectorAll('[data-portionvalue]')){
   const [key,j]=el.dataset.portionvalue.split('-'),row=dishKey(draft,key).add[j];
   el.textContent=rules[metric][0]+' · '+summarize([row],metric).display+' je Portion';
  }
  overrides=prev;
  const stat=v.incomplete?null:goalStatus(v.value,metric);
  delta.innerHTML=`<span>${rules[metric][0]} je Portion <b>${v.display}</b></span><b class="${stat&&!stat.met?'over':''}">${stat?stat.message:'Daten fehlen'}</b>`;
  $('live').innerHTML=`<b>Je Portion</b>
  ${item&&key!=='bowl'?`<p>Bis zu diesem Schritt <b>${vals[key].display}</b></p>`:''}
  <p>${rules[metric][0]} der fertigen Portion <b>${v.display}</b></p>
  ${metric!=='price'?`<p>Kosten <b>${cost.display}</b></p>`:''}
  ${metric!=='co2'?`<p>Klima <b>${carbon.display}</b></p>`:''}
  <small>${stat?goalText(metric):'Es fehlen Werte für '+safe(v.gaps.join(', '))}</small>`;
  for(const el of $('quantities').querySelectorAll('[data-from]'))el.textContent=vals[el.dataset.from].display;
 }
 $('add').onclick=()=>{
  const id=$('food').value,n=dishKey(draft,$('where').value);
  if(!list.includes(n))return;
  n.add.push([id,10/serves,foods[id].name,null,true]);
  rows();$('extra').open=false;
  const field=$('quantities').querySelector('[data-q="'+n.key+'-'+(n.add.length-1)+'"]');
  field.focus();field.select();
 };
 rows();
}
function switchFood(){
 const plan=swapPlan;
 const lines=Object.entries(rules).map(([k,[name]])=>`<tr class="${k===metric?'chosen':''}"><th>${name}</th>${sameGaps(recipe,plan.candidate,k)?`<td>${current(k).display}</td><td>${totals(plan.candidate,k).bowl.display}</td>`:'<td colspan="2">Vergleich offen</td>'}</tr>`).join('');
 const before=current(metric).value,next=totals(plan.candidate,metric).bowl.value;
 openSheet(plan.title,'Vergleich für '+portions(),`<p>${safe(plan.old)} durch <b>${safe(plan.what)}</b> ersetzen. Alle übrigen Zutaten bleiben gleich.</p>
 <div class="calculation"><b>${plan.change} ${rules[metric][0]} je Portion</b>${current(metric).incomplete?'<p>Nur der Unterschied ist berechenbar. Alle Zutaten mit fehlenden Angaben bleiben gleich.</p>':`<p>${goalText(metric)}</p>
 <p>${goalStatus(before,metric).message} → <b>${goalStatus(next,metric).message}</b></p>`}</div>
 <h3>Je Portion</h3><table><thead><tr><th></th><th>Bisher</th><th>Neu</th></tr></thead><tbody>${lines}</tbody></table>
 <small>„Teil“ kennzeichnet unvollständige Angaben. * Näherung im Klimamodell. Prüfe bei Änderungen Garzeit, Konsistenz und Allergene.</small>`,'Variante übernehmen',()=>{recipe=plan.candidate;session.transfer=''});
}
$('minus').onclick=()=>{serves=Math.max(1,serves-1);draw()};
$('plus').onclick=()=>{serves=Math.min(6,serves+1);draw()};
$('metric').innerHTML=Object.entries(rules).filter(([k])=>!['co2','price'].includes(k)).map(([k,[name]])=>`<option value="${k}">${name}</option>`).join('');
$('metric').onchange=e=>{metric=e.target.value;draw()};
$('allFacts').onclick=e=>{const b=e.target.closest('button');if(b){metric=b.dataset.k;draw();($('metric').hidden?$('modes').querySelector('[aria-pressed=true]'):$('metric')).focus({preventScroll:true});$('goal').scrollIntoView({block:'nearest'})}};
$('try').onclick=switchFood;
$('edit').onclick=editGoal;
$('all').onclick=()=>editAmounts();
$('restart').onclick=()=>openSheet('Zurück zum Grundrezept?','Zurücksetzen','<p>Damit setzt du die Mengen, Haken auf der Zutatenliste, eigenen Rezeptpreise, den Kochfortschritt und die Timer dieses Rezepts sowie alle Vergleichsziele zurück.</p>','Zurücksetzen',()=>{
 Object.assign(session,initial(dish));({recipe,serves,metric,overrides,step:chosenStep}=session);lastMetric=dish.key;goals=preset();
});
$('print').onclick=()=>window.print();
for(const key of ['rice','tofu','sauce','side','pan','bowl']){
 const b=document.createElement('button');b.id='kb-node-'+key;b.className='node '+key;b.setAttribute('aria-haspopup','dialog');
 b.onclick=()=>editAmounts(key);$('graph').append(b);
}
if(window.ResizeObserver){
 const observer=new ResizeObserver(drawEdges);
 for(const el of [$('graph'),...$('graph').querySelectorAll('.node')])observer.observe(el);
}
window.addEventListener('resize',drawEdges);
window.addEventListener('beforeprint',()=>requestAnimationFrame(drawEdges));
window.addEventListener('afterprint',drawEdges);

// Timer laufen parallel. Die Pfeile in n.in berechnen Zutatensummen. Für den
// Kochmodus zählen dagegen die tatsächlich benötigten Zwischenergebnisse.
function cookPlan(){
 const group=dish.id.split('-')[0];
 const needs=[[],[],[],[0],[1,2],[3,4]],during=[];
 if(group==='sesam'){
  // Der Brokkoli gart auf dem Reis. Beide müssen vor dem Anrichten fertig sein.
  needs[3]=[];during[3]=0;needs[5].unshift(0);
 }
 if(['hoisin','grill','bowl'].includes(group)){
  // Paprika, Brokkoli und Erbsen lassen sich separat zubereiten.
  needs[3]=[];needs[5].unshift(0);
 }
 if(['curry-tofu','curry-haehnchen'].includes(dish.id))needs[2]=[1]; // dieselbe Pfanne
 if(dish.id==='bowl-lachs')during[1]=0; // Ofen beim Reis vorheizen
 if(dish.id==='miso')during[3]=1; // Ofen beim Gemüse vorheizen
 const tips={
  sesam:'Während der Reis kocht, Tofu braten und Sauce rühren. Brokkoli in den letzten 5–7 Minuten mitgaren.',
  ramen:'Während die Brühe köchelt, Miso anrühren und den Tofu in der Pfanne braten.',
  rotkohl:'Während der Kohl röstet, Kartoffeln aufsetzen und Zwiebeln schmoren.',
  rauchtofu:'Während der Tofu mariniert, Belag schneiden und Senfcreme rühren.',
  miso:'Während der Tempeh mariniert, Gemüse vorbereiten, Ofen vorheizen und Dressing rühren.',
  hoisin:'Während der Reis kocht, Tofu braten. Die Glasur und die rohe Paprika kannst du schon vorbereiten.',
  ingwer:'Während der Reis gart, Tofu braten und die Erdnusssauce anrühren.',
  hafer:'Während der Hafer warm wird und quillt, Apfel raspeln und Nüsse hacken.',
  tempeh:'Während der Bulgur gart, Tempeh braten und die Apfelglasur rühren.',
  blech:'Während das Gemüse im Ofen ist, Gurke würfeln und Hummus anrühren.',
  snack:'Während die Kichererbsen rösten, den Currydip vorbereiten.',
  suppe:'Während die Nudeln garen, Pilze und Tofu braten und die Brühe mischen.',
  gurkenbrot:'Brot, Gurke und Belag kannst du in beliebiger Reihenfolge vorbereiten.',
  brotzeit:'Das Brot und die Beilagen kannst du unabhängig voneinander vorbereiten.',
  gemuesepfanne:'Während der Tofu brät, Gemüse vorbereiten und das Brot schneiden.',
  linsenreis:'Während die Linsen garen, Reis separat aufsetzen und Paprika braten.',
  burger:'Während die Kartoffelspalten backen, Patty und Belag getrennt vorbereiten.',
  spaghetti:'Das Nudelwasser nebenbei aufkochen. Die Garzeit der Pasta auf die Sauce abstimmen.',
  curry:'Während der Reis kocht, das Curry zubereiten. Erst kurz vor dem Servieren den Spinat zugeben.',
  grill:'Während die Kartoffeln backen, Grillgut und Pilze vorbereiten. Brokkoli separat dämpfen.',
  bowl:'Während der Reis kocht, Belag und Sauce vorbereiten. Erbsen separat garen und später zum Reis geben.'
 };
 // Nach dem Abwiegen der Pasta oder dem Mischen des Dressings ist der
 // Topf zwar frei, die Nudeln sollen aber erst zum Servieren fertig sein.
 const later=needs.map((keys,i)=>!keys.length||group==='spaghetti'&&i===3||['miso','rauchtofu'].includes(group)&&i===4);
 return {needs,during,later,tip:tips[group]};
}
let pulse,workflow;
const finished=i=>session.done.includes(i);
const started=i=>!!session.started[i];
const clockText=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
const seconds=t=>t.until?Math.max(0,Math.ceil((t.until-Date.now())/1000)):t.left;
const minute=()=>session.since==null?0:Math.max(0,Math.floor((Date.now()-session.since)/60000));
function waiting(i){
 const pending=workflow.needs[i].filter(k=>!finished(k)),first=workflow.during[i];
 if(first!=null&&!started(first))pending.push(first);
 return pending;
}
function schedule(i){
 const n=recipe[i],t=session.timers[i],pending=waiting(i);
 if(finished(i))return {state:'done',label:'✓ Erledigt',rank:Infinity};
 if(pending.length){
  const before=pending.filter(k=>k!==workflow.during[i]).map(k=>k+1);
  const label=before.length?'Nach '+before.join(' + '):'Mit '+(workflow.during[i]+1);
  return {state:'wait',label,rank:Infinity};
 }
 if(t&&!seconds(t))return {state:'due',label:'Zeit um',rank:-1};
 if(started(i))return {state:'active',label:t&&!t.until?'Pausiert':'Läuft',rank:1000};
 // Der tatsächliche Reis-Timer hat Vorrang vor den Minuten im Beispielplan.
 if(dish.id==='sesam'&&i===3&&(session.timers[0]||finished(0))){
  if(finished(0))return {state:'ready',label:'Jetzt',rank:0};
  const rice=session.timers[0];
  if(!rice.until)return {state:'later',label:'Reis pausiert',rank:900};
  const delay=Math.ceil(seconds(rice)/60)-7;
  if(delay>0)return {state:'later',label:'In '+delay+' Min.',rank:delay};
  return {state:'ready',label:'Jetzt',rank:0};
 }
 const delay=n.minute-minute();
 if(delay>0&&workflow.later[i])
  return {state:'later',label:session.since==null?'Ab Min. '+n.minute:'In '+delay+' Min.',rank:delay};
 return {state:'ready',label:'Jetzt',rank:0};
}
function write(el,value){if(el.textContent!==value)el.textContent=value}
function tick(){
 if(!session||!stove.open)return;
 const due=[];
 for(const el of $('running').querySelectorAll('[data-sec]')){
  const i=+el.dataset.sec,t=session.timers[i],s=seconds(t);
  write(el,s?clockText(s):'Zeit um');
  if(!s){
   el.closest('.kbTimer').classList.add('finished');
   write(el.nextElementSibling,'Erneut');
   due.push(recipe[i].title);
  }
 }
 write($('alert'),due.length?due.join(', ')+' · Zeit um. Bitte prüfen.':'');
 const states=recipe.map((_,i)=>schedule(i));
 const all=session.done.length===recipe.length;
 write($('elapsed'),all?'Guten Appetit!':session.since==null?'Zeitplan · ca. '+dish.time+' Min.':'Seit Start · '+minute()+' Min.');
 for(const el of $('timeline').children){
  const i=+el.dataset.index,{state,label}=states[i];
  if(el.dataset.state!==state)el.dataset.state=state;
  write(el.querySelector('small'),label);
 }
 // Erst fällige Timer, dann freie Arbeiten, zuletzt schon laufende Schritte.
 const pending=waiting(chosenStep);
 const picks=states.map((s,i)=>i).filter(i=>i!==chosenStep&&Number.isFinite(states[i].rank));
 const next=picks.sort((a,b)=>states[a].rank-states[b].rank||recipe[a].minute-recipe[b].minute)[0];
 const target=pending.find(i=>Number.isFinite(states[i].rank))??next;
 const nav=$('next'),s=states[target];
 nav.dataset.target=target??'';
 const parallel=recipe.some((_,i)=>started(i)&&!finished(i));
 write(nav.firstElementChild,!s?'':pending.includes(target)?'Zuerst':s.state==='active'?'Zurück zu':s.state==='due'?'Bitte prüfen':s.state==='later'?s.label:parallel?'Parallel möglich':'Jetzt möglich');
 write(nav.lastElementChild,s?recipe[target].title+' →':'Zum Rezept');
}
function timers(){
 const active=Object.entries(session.timers);
 $('running').hidden=!active.length;
 $('running').innerHTML=active.map(([i,t])=>{
  const title=safe(recipe[i].title);
  return `<div class="kbTimer"><button data-show="${i}">${title}</button><b data-sec="${i}"></b><button data-pause="${i}">${t.until?'Pause':'Weiter'}</button><button data-stop="${i}" aria-label="Timer für ${title} entfernen">×</button></div>`;
 }).join('');
 tick();
}
function renderStep(){
 const i=chosenStep,n=recipe[i],done=finished(i),pending=waiting(i);
 $('stoveName').textContent=dish.name;
 $('progress').textContent=session.done.length+' von '+recipe.length+' erledigt';
 $('timeline').innerHTML=recipe.map((step,k)=>`<button data-index="${k}" ${k===i?'aria-current="step"':''}><span>${k+1}. ${safe(step.title)}</span><small></small></button>`).join('');
 $('parallel').textContent=workflow.tip;
 const missing=pending.map(k=>(k===workflow.during[i]?'Beginnen':'Abschließen')+' · '+recipe[k].title);
 const countdown=done||pending.length||session.timers[i]?'':`<div class="kbCountdown"><label>${n.timer?'Minuten':'Eigene Min.'}<input id="kb-duration" type="number" step="0.5" min="0.5" max="300" inputmode="decimal" value="${n.timer||''}" placeholder="Min." required></label><button id="kb-start">Timer starten</button></div>`;
 $('detail').innerHTML=`<div class="kbStepTitle">${art(n.icon)}<div><small>Schritt ${i+1} · ${portions()} · ${dish.id==='sesam'&&i===3?'Letzte 5–7 Min. Reiszeit':n.minute?'ab ca. Min. '+n.minute:'Start'}</small><h2>${safe(n.title)}</h2></div></div>
 ${pending.length?`<p class="kbWait">Vorher noch offen<br>${missing.map(safe).join('<br>')}</p>`:''}
 ${n.timer?countdown:''}
 ${n.add.length?`<ul>${n.add.map(row=>`<li><b>${displayQty(row)}</b> ${safe(titleOf(row))}</li>`).join('')}</ul>`:''}
 <p>${safe(n.text)}</p>
 ${n.timer?'':countdown}
 ${!done&&!pending.length?'<small>Startzeiten sind Vorschläge. Timer laufen im Tab weiter. Kein Alarm bei gesperrtem Bildschirm. Prüfe den Garzustand selbst.</small>':''}`;
 $('begin').hidden=started(i);
 $('begin').disabled=!!pending.length;
 $('begin').textContent=pending.length?'Vorschau':'Beginnen';
 $('done').hidden=!started(i);
 $('done').disabled=!!pending.length;
 $('done').textContent=done?'Rückgängig':'Erledigt ✓';
 $('done').classList.toggle('primary',!done);
 timers();
}
function move(i){
 chosenStep=i;session.step=i;renderStep();stove.scrollTop=0;
 $('timeline').querySelector('[aria-current]').focus({preventScroll:true});
}
function begin(duration){
 const i=chosenStep;
 if(waiting(i).length||finished(i))return;
 session.since??=Date.now();
 session.started[i]??={};
 if(duration)session.timers[i]={duration,until:Date.now()+duration};
 move(i);
}
$('begin').onclick=()=>begin();
$('detail').onclick=e=>{
 if(!e.target.closest('#kb-start'))return;
 const input=$('duration');if(input.reportValidity())begin(Number(input.value)*60000);
};
$('done').onclick=()=>{
 const i=chosenStep;
 if(!started(i)||waiting(i).length)return;
 if(finished(i)){
  // Auch abhängige Häkchen entfernen. Andere Zweige und laufende Timer bleiben erhalten.
  session.done=session.done.filter(k=>k!==i);
  const timer=session.started[i].timer;
  if(timer)session.timers[i]=timer;
  for(let k=0;k<recipe.length;k++){
   if(finished(k)&&waiting(k).length){
    session.done.splice(session.done.indexOf(k),1);
    delete session.started[k];
   }
  }
 }else{
  session.done.push(i);
  session.started[i].timer=session.timers[i];
  delete session.timers[i];
 }
 move(i);
};
$('timeline').onclick=e=>{const b=e.target.closest('[data-index]');if(b)move(+b.dataset.index)};
$('next').onclick=()=>{
 const key=$('next').dataset.target;
 if(key==='')stove.close();else move(+key);
};
$('running').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-show')){move(+b.dataset.show);return}
 if(b.hasAttribute('data-stop')){delete session.timers[b.dataset.stop];renderStep();return}
 const t=session.timers[b.dataset.pause];
 if(!seconds(t))t.until=Date.now()+t.duration;
 else if(t.until){t.left=seconds(t);t.until=null}
 else t.until=Date.now()+1000*t.left;
 timers();
 $('running').querySelector('[data-pause="'+b.dataset.pause+'"]').focus({preventScroll:true});
};
$('exit').onclick=()=>stove.close();
$('cook').onclick=()=>{
 workflow=cookPlan();$('alert').textContent='';
 stove.showModal();move(chosenStep);clearInterval(pulse);pulse=setInterval(tick,500);
};
stove.onclose=()=>{if(!stove.open){clearInterval(pulse);if(session)draw()}};
})(foods);

;;(()=>{
 'use strict';
 const root=document.getElementById('etikettenTool');
 if(!root)return;
 const $=id=>root.querySelector('#'+id);
 window.foodieEtikett=part=>{
  const detail=document.getElementById(part);
  if(detail?.tagName==='DETAILS'&&root.contains(detail))detail.open=true;
 };

 const pairs=[{"title":"Sojasauce","portion":15,"unit":"ml","focus":"salt","checked":"2026-12-19","products":[{"name":"Kikkoman Sojasauce","url":"https://www.kikkoman.de/produkte/detail/kikkoman-natuerlich-gebraute-sojasauce","kj":325,"kcal":77,"fat":0,"sat":0,"carbs":3.2,"sugar":0.6,"protein":10,"salt":16.9,"fiber":null,"ingredients":"Nach Wasser, Sojabohnen und Weizen steht Salz an letzter Stelle.","notes":"Wie viel Salz du damit ans Gericht gibst, zeigt erst die Tabelle zusammen mit deiner Menge."},{"name":"Kikkoman Sojasauce salzreduziert","url":"https://www.kikkoman.de/produkte/detail/kikkoman-natuerlich-gebraute-salzreduzierte-sojasauce","kj":377,"kcal":89,"fat":0,"sat":0,"carbs":6.4,"sugar":3.8,"protein":9.7,"salt":9.2,"fiber":null,"ingredients":"Salz steht auch hier an vierter Stelle. Danach folgen Branntweinessig und Zucker.","notes":"Bei gleicher Menge liefert diese Sauce weniger Salz und etwas mehr Zucker. Miss sie vor dem Würzen ab."}]},{"title":"Sojadrink","portion":200,"unit":"ml","focus":"sugar","checked":"2026-12-19","products":[{"name":"Alpro Sojadrink Original","url":"https://www.alpro.com/de-de/products/drinks/soya-original-1l","kj":163,"kcal":39,"fat":1.8,"sat":0.3,"carbs":2.5,"sugar":2.5,"protein":3,"salt":0.09,"fiber":0.5,"ingredients":"Auf die Sojabasis (96,8 % aus Wasser und Sojabohnen) folgt Zucker. Der Hersteller nennt 8 % Sojabohnen.","notes":"Wie viel vom Gesamtzucker zugesetzt wurde, bleibt offen. Der Drink enthält 120 mg Calcium je 100 ml.","calcium":120},{"name":"Alpro Sojadrink Ohne Zucker","url":"https://www.alpro.com/de-de/products/drinks/soya-unsweetened-1l","kj":138,"kcal":33,"fat":1.9,"sat":0.3,"carbs":0,"sugar":0,"protein":3.3,"salt":0.09,"fiber":0.6,"ingredients":"Die Sojabasis macht 98,8 % aus. Der Hersteller nennt 8,7 % Sojabohnen. Zucker taucht als Zutat nicht auf.","notes":"Auch hier sind 120 mg Calcium je 100 ml angegeben. In beiden Zutatenlisten findest du Calciumcarbonat sowie die Vitamine B₂, B₁₂ und D₂.","calcium":120}]},{"title":"Skyr natur","portion":200,"unit":"g","focus":"sat","checked":"2026-12-19","products":[{"name":"Arla Skyr Natur Cremig","url":"https://www.arlafoods.de/produkte/arla-skyr/natur-1-kg/","kj":255,"kcal":60,"fat":0.2,"sat":0.1,"carbs":4,"sugar":4,"protein":10,"salt":0.14,"fiber":null,"ingredients":"Beim 1-kg-Becher nennt der Hersteller als einzige Zutat Skyr.","notes":"In der Tabelle stehen dennoch 4 g Zucker je 100 g. Dazu zählt auch der natürlich enthaltene Milchzucker."},{"name":"Arla Skyr Natur Extra Cremig","url":"https://www.arlafoods.de/produkte/arla-skyr/natur-der-cremige-400-g/","kj":413,"kcal":99,"fat":5,"sat":3.2,"carbs":3.9,"sugar":3.9,"protein":9,"salt":0.13,"fiber":null,"ingredients":"Beim 400-g-Becher steht nach Skyr noch Sahne. Ihr Anteil beträgt 12 %.","notes":"Beide Sorten liefern ähnlich viel Eiweiß. Die Sorte mit Sahne enthält deutlich mehr gesättigte Fettsäuren."}]}];
 // Die Referenzmengen beziehen sich ausschließlich auf die EU-Kennzeichnung.
 const keys={
  salt:['Salz','g',6,'Darin steckt auch natürlich vorkommendes Natrium. Nur einmal zählen.'],
  sodium:['Natrium','mg',null,'Salz und Natrium bezeichnen hier denselben Beitrag in zwei Einheiten.'],
  sugar:['Zucker','g',90,'Das ist Gesamtzucker. Wie viel davon zugesetzt wurde, bleibt meist offen.'],
  protein:['Eiweiß','g',50,'Die Menge allein sagt wenig über die einzelnen Aminosäuren aus.'],
  kcal:['Energie','kcal',2000,'Beachte die Menge, die du tatsächlich verwendest.'],
  fat:['Fett','g',70,'Vergleiche zusätzlich die gesättigten Fettsäuren und die Fettquellen in der Liste.'],
  sat:['Gesättigte Fettsäuren','g',20,'Dieser Anteil steckt schon im Gesamtfett.'],
  carbs:['Kohlenhydrate','g',260,'Zucker ist bereits enthalten. Ballaststoffe sind in der EU getrennt ausgewiesen, falls angegeben.'],
  fiber:['Ballaststoffe','g',null,'Die Angabe ist meist freiwillig. Ohne Wert bleibt die Menge offen.'],
  calcium:['Calcium','mg',800,'Bei Pflanzendrinks lohnt der Blick auf zugesetztes Calcium und den Gehalt im ganzen Glas.'],
  kj:['Energie','kJ',8400,'Kilojoule und Kilokalorien stehen für dieselbe Energie. Du musst sie nicht addieren.']
 };
 const specs=[
  {titles:['Original','Salzreduziert'], ids:['soy','light'], recipe:'sesam', dish:'Sesam-Ingwer-Tofu',
   why:'Bei beiden Kikkoman-Saucen steht Salz an vierter Stelle. Erst die Zahlen zeigen den Unterschied.'},
  {titles:['Original','Ohne Zucker'], ids:['sweet','plain'], recipe:'hafer', dish:'Apfelhafer',
   why:'Beide Alpro-Drinks liefern gleich viel Calcium. Beim Zucker lohnt sich der zweite Blick.'},
  {titles:['Cremig','Extra cremig'], ids:['skyr','cream'], recipe:'snack', dish:'Kichererbsen mit Currydip',
   why:'Beide Arla-Sorten heißen „Natur“. Mit Sahne enthält der Skyr mehr gesättigte Fettsäuren.'},
  {titles:['Produkt A','Produkt B'],why:'Trage einen Nährwert ein, bei Bedarf auch für ein zweites Produkt. Für weitere Zeilen wähle den nächsten Nährwert.'}
 ];
 const states=pairs.map(p=>({amount:String(p.portion),unit:p.unit,key:p.focus,per100:false,variant:1}));
 states.push({amount:'100',unit:'g',key:'salt',per100:false});
 let active=0;
 const custom=()=>active===pairs.length;
 const state=()=>states[active];
 // Einheiten getrennt führen. Werte in g und ml sind ohne bekannte Dichte nicht austauschbar.
 const own={g:{},ml:{}};
 const fmt=(v,d=2)=>Number(v.toFixed(9)).toLocaleString('de-DE',{maximumFractionDigits:d});
 const desc=k=>keys[k][0]+(k==='kcal'||k==='kj'?' ('+keys[k][1]+')':'');
 const unit=k=>keys[k][1];
 const factor=k=>k==='sodium'?400:1;
 const slot=k=>k==='sodium'?'salt':k;
 const blank=()=>({value:'',less:false,source:state().key});
 function num(raw){
  const v=raw.trim().replace(',','.');
  return /^(?:\d{1,6}(?:\.\d{0,6})?|\.\d{1,6})$/.test(v)?Number(v):null;
 }
 function quantity(){
  const raw=state().amount.trim();
  const v=num(raw);
  return v!=null&&v>=0.1&&v<=1000&&/^(?:\d+([.,]\d{0,2})?|[.,]\d{1,2})$/.test(raw)?v:null;
 }
 function scale(entry,n){
  return entry&&{...entry,n:entry.n*n};
 }
 function show(entry,k){
  if(!entry)return 'offen';
  const v=entry.n,d=k==='kj'||k==='kcal'||k==='sodium'||k==='calcium'?1:2;
  const small=10**-d;
  // Grenzwerte nur nach oben runden. Aus „unter“ wird kein Punktwert.
  if(v>0&&v<small)return '&lt; '+fmt(small,d)+' '+unit(k);
  return (entry.less?'&lt; '+fmt(Math.ceil(Number((v/small).toFixed(9)))*small,d):fmt(v,d))+' '+unit(k);
 }
 function dataRow(k){
  if(!custom())return pairs[active].products.map(product=>{
   const n=product[slot(k)];
   return n==null?null:{n:n*factor(k)};
  });
  const row=own[state().unit][slot(k)]||[];
  return [0,1].map(i=>{
   const e=row[i];
   if(!e||!e.value.trim())return null;
   const v=num(e.value);
   const max=unit(e.source)==='g'?(state().unit==='g'?100:200):e.source==='sodium'?40000:100000;
   return v==null||v>max||(e.less&&v===0)?null:{n:v*factor(k)/factor(e.source),less:e.less};
  });
 }
 function result(k,q){
  const row=dataRow(k);
  return row.map(e=>scale(e,q/100));
 }
 function setBasis(){
  const s=state(), amount=quantity();
  $('etBasis').setAttribute('aria-pressed',String(s.per100));
  $('etBasis').textContent=s.per100?'Zur eigenen Portion':'Je 100 '+s.unit+' vergleichen';
  $('etAmount').setAttribute('aria-invalid',String(amount==null));
 }
 function warning(k){
  if(!custom())return '';
  const row=own[state().unit][slot(k)]||[];
  const valid=dataRow(k);
  const invalid=row.map((v,i)=>v.value.trim()&&!valid[i]);
  root.querySelectorAll('[data-et-input]').forEach((el,i)=>el.setAttribute('aria-invalid',String(!!invalid[i])));
  if(invalid.some(Boolean))return 'Bitte prüfe die Eingabe. Trage eine plausible Zahl ohne Einheit ein.';
  for(const [total,part] of [['fat','sat'],['carbs','sugar']]){
   const whole=dataRow(total),inside=dataRow(part);
   if(inside.some((v,i)=>v&&!v.less&&whole[i]&&(v.n>whole[i].n||(whole[i].less&&v.n===whole[i].n))))
    return 'Prüfe deine Tabelle. '+keys[part][0]+' können als Teilmenge höchstens so viel wie '+keys[total][0]+' ausmachen.';
  }
  return '';
 }
 function drawResult(){
  const s=state(),k=s.key,labels=specs[active].titles;
  const q=s.per100?100:quantity();
  setBasis();
  const invalid=warning(k);
  $('etFull').hidden=q==null||!!invalid;
  $('etTransfer').hidden=custom()||s.per100||q==null;
  if(invalid||q==null){
   $('etResult').textContent=invalid||'Wähle eine Portion zwischen 0,1 und 1.000 '+s.unit+' mit bis zu zwei Nachkommastellen.';
   $('etTable').textContent=$('etFollow').textContent='';
   return;
  }
  const both=result(k,q);
  const cap=keys[k][2];
  const comparable=both.every(v=>v&&!v.less);
  const delta=comparable?both[1].n-both[0].n:0;
  let context='';
  if(k==='salt'||k==='sodium'){
   const other=k==='salt'?'sodium':'salt';
   context=`<p>${keys[other][0]} je ${fmt(q)} ${s.unit} · ${result(other,q).map(v=>show(v,other)).join(' bzw. ')}</p>`;
  }
  const values=both.map((entry,i)=>`<div><span>${labels[i]}</span><strong>${show(entry,k)}</strong></div>`).join('');
  let message='';
  if(comparable){
   message=delta===0?'Bei gleicher Menge sind beide Angaben gleich.':labels[1]+' liefert '+show({n:Math.abs(delta)},k)+' '+(delta<0?'weniger':'mehr')+' '+keys[k][0]+'.';
  } else if(both.some(e=>e?.less)){
   message='„Unter“ ist eine Grenze. Der genaue Unterschied bleibt offen.';
  } else if(!both.some(Boolean))message=custom()?'Fülle mindestens ein Feld aus.':'Für diesen Wert fehlen beide Angaben.';
  else message='Für den Vergleich fehlt eine Angabe.';
  if(cap&&both.some(Boolean)){
   const shares=both.map(e=>{
    if(!e)return 'offen';
    const share=e.n*100/cap;
    if(share>0&&share<0.1)return '&lt; 0,1 %';
    return (e.less?'&lt; '+fmt(Math.ceil(share*10)/10,1):fmt(share,1))+' %';
   });
   const shareText=both.every(Boolean)?shares.join(' und '):shares[both[0]?0:1];
   context+=`<p>${shareText} der <a href="#etikett/etikettReferenz">EU-Referenz</a> von ${fmt(cap,0)} ${unit(k)}. <a href="#etikett/etikettTag">Was gilt im Alltag?</a></p>`;
  }
  const basis=fmt(q)+' '+s.unit;
  $('etResult').innerHTML=`<b>${keys[k][0]} je ${basis}</b><div class="et-values">${values}</div><b>${message}</b>`;
  $('etFollow').innerHTML=(both.some(Boolean)?context:'')+'<p>'+keys[k][3]+'</p>';
  const rows=['kj','kcal','fat','sat','carbs','sugar','fiber','protein','salt','sodium','calcium'];
  const names={sat:'davon gesättigt',sugar:'davon Zucker',sodium:'Natrium'};
  const cells=rows.map(key=>{
   const entries=result(key,q);
   if(custom()&&k!==key&&!entries.some(Boolean))return '';
   return `<tr${key===k?' class="et-chosen"':''}><th scope="row">${names[key]||keys[key][0]}</th>${entries.map(v=>'<td>'+show(v,key)+'</td>').join('')}</tr>`;
  }).join('');
  $('etTable').innerHTML=`<table><thead><tr><th scope="col">Je ${basis}</th>${labels.map(t=>'<th scope="col">'+t+'</th>').join('')}</tr></thead><tbody>${cells}</tbody></table>
  <p>Wert je 100&nbsp;${s.unit} × ${fmt(q)} ÷ 100. Erst am Ende gerundet. „Offen“ bedeutet, dass hier keine Angabe vorliegt.</p>
  <p>1&nbsp;g Salz entspricht 400&nbsp;mg Natrium. Natrium in mg geteilt durch 400 ergibt Salz in g. <a href="#etikett/etikettTabelle">Was die Tabelle zeigt</a></p>`;
  if(!custom()&&!s.per100){
   const spec=specs[active];
   $('etCook').textContent=fmt(q)+' '+s.unit+' je Portion im Rezept verwenden →';
   $('etCook').setAttribute('href','#kochbuch/'+spec.recipe+'/'+spec.ids[s.variant]+'/'+q);
  }
 }
 function manual(){
  const {key:k,unit:u}=state();
  const info=own[u][slot(k)]??=[blank(),blank()];
  $('etPrompt').textContent=keys[k][0]+' in '+unit(k)+' je 100 '+u;
  $('etEntries').innerHTML=info.map((entry,i)=>{
   const name=specs[active].titles[i];
   return `<div><label for="etRaw${i}">${name}</label><div class="et-entry">
   <button type="button" aria-label="Weniger als, ${name}" data-et-less="${i}" aria-pressed="${entry.less}">${entry.less?'&lt;':'='}</button>
   <input type="text" inputmode="decimal" autocomplete="off" maxlength="13" id="etRaw${i}" aria-describedby="etPrompt" data-et-input="${i}"></div></div>`;
  }).join('');
  info.forEach((entry,i)=>{
   const el=$('etRaw'+i), n=num(entry.value);
   el.value=n==null||entry.source===k?entry.value:String(+(n*factor(k)/factor(entry.source)).toFixed(9)).replace('.',',');
   el.oninput=()=>{
    entry.value=el.value;
    entry.source=k;
    drawResult();
   };
   const button=root.querySelector('[data-et-less="'+i+'"]');
   button.onclick=()=>{
    entry.less=!entry.less;
    button.setAttribute('aria-pressed',String(entry.less));
    button.textContent=entry.less?'<':'=';
    drawResult();
   };
  });
 }
 function choose(){
  const s=state(),spec=specs[active];
  root.querySelectorAll('[data-et]').forEach((button,i)=>button.setAttribute('aria-pressed',String(i===active)));
  $('etHint').textContent=spec.why;
  $('etUnit').textContent='Portion in '+s.unit;
  $('etAmount').value=s.amount;
  $('etKey').value=s.key;
  $('etCustom').hidden=!custom();
  $('etProof').hidden=custom();
  if(custom())manual();
  else{
   const p=pairs[active];
   $('etLabels').innerHTML=p.products.map(x=>`<p><a href="${x.url}">${x.name} ↗</a><br>${x.ingredients} ${x.notes}</p>`).join('')+
    `<p class="et-quiet">Herstellerangaben vom ${p.checked.split('-').reverse().join('.')}. Vergleiche die Packung vor Ort. ${active===1?'Bei „Ohne Zucker“ weicht der Prozentwert online ab. Die absolute Angabe von 120 mg je 100 ml entspricht 15 % des EU-Bezugswerts.':''}</p>`;
   $('etDish').textContent='Im Rezept ausprobieren · '+spec.dish;
   $('etVariant').innerHTML=p.products.map((x,i)=>`<option value="${i}">${spec.titles[i]}</option>`).join('');
   $('etVariant').value=String(s.variant);
  }
  drawResult();
 }
 if(window.matchMedia?.('(min-width:861px)').matches)root.querySelector('.et-mix').open=true;
 $('etKey').innerHTML=Object.keys(keys).map(k=>`<option value="${k}">${desc(k)}</option>`).join('');
 root.querySelectorAll('[data-et]').forEach(button=>button.onclick=()=>{
  active=Number(button.dataset.et);
  choose();
 });
 $('etKey').onchange=()=>{
  state().key=$('etKey').value;
  if(custom())manual();
  drawResult();
 };
 $('etAmount').oninput=()=>{
  state().amount=$('etAmount').value;
  state().per100=false;
  drawResult();
 };
 $('etBasis').onclick=()=>{
  state().per100=!state().per100;
  drawResult();
 };
 $('etCustomUnit').onchange=()=>{
  state().unit=$('etCustomUnit').value;
  choose();
 };
 $('etClear').onclick=()=>{
  own.g={};own.ml={};
  choose();
  $('etRaw0').focus();
 };
 $('etVariant').onchange=()=>{
  state().variant=Number($('etVariant').value);
  drawResult();
 };
 choose();
})();

;
// Die Einführungen teilen Daten, Preise, Diagramme und Verlauf mit den Fachseiten.
(()=>{
document.getElementById('staticStart')?.remove();
const host=document.createElement('div');
host.id='orientation';
document.body.prepend(host);
const shadow=host.attachShadow({mode:'open'});
shadow.innerHTML="<style>*{box-sizing:border-box}\n:host{--ink:#1c2731;--body:#28333c;--green:#10594d;--line:#e1e5e9;--muted:#53606b;--pale:#f5f7f9;--head:66px}\n:host{margin:0;background:#fff;color:var(--body);font:17px/1.53 -apple-system,BlinkMacSystemFont,\"Segoe UI\",sans-serif}\n[hidden]{display:none!important}\na{color:var(--green);text-underline-offset:.2em;text-decoration-thickness:1px}\na:hover{text-decoration:underline;text-decoration-thickness:2px}\n:focus-visible{outline:3px solid #a25429;outline-offset:3px}\nmain:focus,[tabindex=\"-1\"]:focus{outline:none}\nheader{position:sticky;top:0;background:#fff;z-index:30;border-bottom:1px solid var(--line)}\nnav,.brand,.links{display:flex;align-items:center}\nnav,main,footer{max-width:var(--food-frame);margin:auto;padding-inline:24px}\nnav{justify-content:space-between;gap:12px;min-height:var(--head)}\n.brand{gap:7px;letter-spacing:-.055em;font-size:1.42rem;font-weight:740;text-decoration:none}\n.links{gap:24px}.links a{text-decoration:none;padding:10px 0 7px;border-bottom:3px solid transparent;color:#36424f;font-weight:570;font-size:.96rem}\n.links a[aria-current]{color:var(--green);border-color:var(--green)}\nmain{padding-top:27px;padding-bottom:38px;min-height:70vh}\narticle{margin:auto}\narticle:is([data-view=\"ernaehrung\"],[data-view=\"gesundheit\"],[data-view=\"umwelt\"]){max-width:68rem}\narticle[data-view=\"quellen\"]{max-width:82ch}\nh1,h2,h3,p,figure,dl,dd{margin:0}h1,h2,h3{font-weight:680;line-height:1.19;color:var(--ink);letter-spacing:-.032em;text-wrap:balance}\nh1{font-size:clamp(1.75rem,4vw,2.24rem);margin-bottom:13px}\nh2{font-size:1.41rem;margin:30px 0 10px}\nh3{font-size:1.1rem;margin:18px 0 5px}\np{text-wrap:pretty;max-width:71ch}p+p{margin-top:11px}\nsmall,.small,.path,.ref,footer,figcaption{font-size:.91rem;line-height:1.48;color:var(--muted)}\n.path{padding:0 0 17px;display:flex;gap:.45em;flex-wrap:wrap;align-items:baseline}\n.path a{text-decoration:none}.path a:hover{text-decoration:underline}\n.welcome h1{font-weight:600;letter-spacing:-.04em;font-size:clamp(1.7rem,3.8vw,2.15rem)}\n.welcome p{max-width:61ch}\n.doors{border-top:1px solid #d3d9df}\n.door{display:grid;grid-template-columns:48px 1fr 24px;gap:16px;align-items:center;padding:17px 5px;border-bottom:1px solid var(--line);text-decoration:none}\n.door:hover{text-decoration:none;background:#f5f7f9}\n.door strong{font-size:1.19rem;line-height:1.24;letter-spacing:-.02em;color:var(--green);display:block;margin-bottom:3px}\n.door small{display:block;color:#44515c;font-size:1rem}\n.door>span:last-child{font-size:1.45rem;font-weight:400}\n.symbol{width:46px;height:46px;display:grid;place-items:center;border-radius:50%;background:#e8f2de}\n.door:nth-child(2) .symbol{background:#fae9df;color:#914129}\n.door:nth-child(3) .symbol{background:#e4f0ef;color:#22645d}\n.door:nth-child(4) .symbol{background:#faefce;color:#836015}\n.symbol svg{width:26px;height:26px;stroke:currentColor;fill:none;stroke-width:1.55;stroke-linecap:round;stroke-linejoin:round}\n.toc,.related,.switch,.jump{display:flex;align-items:center;gap:6px 18px;flex-wrap:wrap}\n.toc{margin:15px 0 22px;padding:10px 0;border-block:1px solid var(--line);font-size:.94rem}\n.related,.jump{margin-top:11px;font-size:.94rem}\n.related a,.jump a,.toc a{padding:3px 0;font-weight:570}\n.cite{font-size:.8rem;margin-left:4px;vertical-align:.12em;font-weight:620;white-space:nowrap}\ndl{margin-top:15px}dl>div{display:grid;grid-template-columns:25% 1fr;gap:14px;border-top:1px solid var(--line);padding:11px 0}\ndt{font-weight:650;color:var(--ink)}dd a{font-size:.94rem}\n.note{padding:13px 18px;background:var(--pale);border-radius:11px;margin-top:16px}\n.note h3{margin:0 0 6px}\n.box{border-top:1px solid var(--line);padding-top:20px;margin-top:23px}\n.next{display:block;margin-top:24px;border-top:1px solid #b6cbbb;padding:17px 0 0;text-decoration:none;font-weight:620}\n.next small{display:block;font-weight:430;margin-bottom:4px}\n.ref{padding:14px 0;border-top:1px solid var(--line)}\n.ref h3{font-size:1rem;margin:0 0 4px;letter-spacing:0}\n.ref p+p{margin-top:5px}\n.ref:target,.ref.focused{background:#eaf2df;box-shadow:0 0 0 8px #eaf2df}\n.ref a{display:inline-block;padding:3px 0}\nfooter{padding-block:17px 30px;border-top:1px solid var(--line)}\nfooter>a{margin-right:16px;display:inline-block;padding:6px 0}\nfooter p{margin-top:5px;font-size:.84rem}\n.switch{gap:8px;margin:17px 0}\n.switch a,.pill{min-height:43px;padding:10px 18px;line-height:1.2;font-family:inherit;font-weight:610;font-size:.96rem;text-align:center;border-radius:24px;border:1px solid #a7bdac;color:var(--green);background:#fff;text-decoration:none;cursor:pointer}\n.switch a[aria-current],.pill[aria-pressed=true]{color:white;background:var(--green);border-color:var(--green)}\n.recipe{display:grid;grid-template-columns:1fr 1.04fr;gap:24px;align-items:start}\n.recipe h3{margin-top:0}.recipe .switch{margin:12px 0}\n.recipe .switch a{padding-inline:13px}\nfigure{background:var(--pale);border-radius:14px;padding:17px 18px}\nfigcaption{margin-top:9px;font-size:.85rem}\ntable{width:100%;table-layout:fixed;border-collapse:collapse;font-size:.89rem;line-height:1.23}\nth{font-weight:630;overflow-wrap:anywhere;hyphens:auto}\ntr>*{padding:9px 5px}tr th:first-child{text-align:left;padding-left:0;width:38%;font-weight:510}\ntd i{display:block;width:100%;height:10px;background:#d9e3da;border-radius:3px;overflow:hidden}\ntd b{display:block;height:100%;background:#237454}\n.eco td b{background:#296989}\ntd:nth-child(2) b{background:#687e74}\ntbody tr.boundary{border-top:1px solid #bed3c1}\ntd.active,th.active{background:#fff;border-inline:1px solid #bfd2bd}\nth.active{border-top:2px solid #146147}\n.shop{display:grid;grid-template-columns:1fr 1.04fr;gap:24px;align-items:start}\n.shop h3{margin-top:12px}\n.cost{color:#14563c;margin-top:12px;font-size:1rem;font-weight:640}\nol{padding-left:22px;margin:8px 0}li{margin:6px 0}\nselect,input{font:inherit;color:var(--ink);background:white;border:1px solid #9ab6a7;padding:8px;border-radius:8px}\ninput[type=search]{width:100%;max-width:480px;margin:6px 0}\n.ingredients label{display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid var(--line);min-height:40px}\n.ingredients input{accent-color:var(--green);width:18px;height:18px;flex:none}\n.ingredients input:checked+span{text-decoration:line-through;color:var(--muted)}\n.ingredients b{font-size:.96rem;font-weight:590;white-space:nowrap;margin-left:auto}\n.directory a{display:block;padding:9px 0;border-bottom:1px solid var(--line);text-decoration:none}\n.directory a:hover{text-decoration:underline}\n.mini{display:flex;align-items:center;gap:3px;min-height:20px;border-radius:5px;overflow:hidden;margin:12px 0 5px}\n.mini span{height:20px}.legend{display:flex;gap:7px 16px;flex-wrap:wrap;font-size:.87rem}\n.legend i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:5px}\n@media(max-width:760px){.recipe,.shop{grid-template-columns:1fr;gap:15px}dl>div{grid-template-columns:1fr;gap:4px}.shop h3{margin-top:14px}}\n@media(max-width:570px){\n:host{--head:55px}:host{font-size:1rem;line-height:1.44}nav,main,footer{padding-inline:17px}main{padding-top:18px}\n.brand{font-size:1.15rem;gap:4px}.brand svg{width:28px;height:28px}.links{gap:14px}.links a{font-size:.88rem}\n.welcome h1{font-size:1.56rem}\n.door{grid-template-columns:35px 1fr 17px;gap:10px;padding:14px 0}\n.door strong{font-size:1.08rem}.door small{font-size:.94rem;line-height:1.38}.symbol{width:35px;height:35px}.symbol svg{width:21px;height:21px}\nh1{font-size:1.66rem}h2{font-size:1.26rem;margin-top:24px}.toc{gap:6px 14px}.switch{gap:5px}.switch a,.recipe .switch a{flex:auto;font-size:.9rem;padding-inline:9px}\nfigure{padding:12px}.note{padding:12px 14px}table{font-size:clamp(.75rem,3.6vw,.9rem)}tr>*{padding:8px 4px}\n}\n@media(max-width:360px){nav{padding-inline:12px}.links{gap:10px}.links a{font-size:.81rem}.brand svg{width:23px}.welcome h1{font-size:1.34rem}.symbol{display:none}main,footer{padding-inline:14px}}\n\n.chapters{background:#fff;border-top:1px solid #e8ebee}\n.chapters nav{min-height:0;gap:0;justify-content:space-between}\n.chapters a{display:flex;align-items:center;justify-content:center;text-align:center;padding:7px 12px;min-height:44px;line-height:1.25;color:#363f49;font-size:.96rem;font-weight:540;text-decoration:none;text-wrap:balance}\n.chapters a:hover{background:#f4f6f7}\n.chapters a[aria-current]{background:#f5f7f8;box-shadow:inset 0 -3px var(--green);font-weight:690;color:#114b35}\n.chapters a:focus-visible{outline-offset:-3px}\n.welcome{display:grid;grid-template-columns:1.18fr 1fr;gap:40px;align-items:center;margin:10px 0 28px}\n.landscape{display:block;width:100%;height:auto;mix-blend-mode:multiply;margin-bottom:12px;border-radius:11px}\n.welcome a{font-weight:600}\n.lead{display:grid;grid-template-columns:1fr 31%;align-items:center;gap:20px}\n.lead img{width:100%;height:auto;border-radius:12px}\n.lead>div{min-width:0}\n.lead.production{grid-template-columns:1fr}\n.lead.production img{width:100%;aspect-ratio:3;object-fit:cover}\n#main article #grundlagen{border:0;padding:0;margin:0 0 10px;font-size:1.13rem;line-height:1.35}\n[data-tools=\"grundlagen\"] .tools{margin:8px 0 15px;border-bottom:1px solid var(--line)}\n.photo{padding:0;background:none;margin:17px 0}\n.photo img{width:100%;height:auto;display:block;border-radius:10px}\n.photo figcaption{margin-top:5px}\n#dishes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:13px;margin:16px 0 23px}\n#dishes a{padding:0;border-radius:12px;overflow:hidden;font-size:1rem}\n#dishes img{width:100%;height:clamp(72px,15vw,120px);object-fit:cover;display:block}\n#dishes span{display:block;padding:9px 0}\n#dishes a:hover{box-shadow:0 0 0 2px var(--green)}\n#dishes a[aria-current]{box-shadow:0 0 0 1px var(--green)}\n@media(max-width:850px){.chapters a{font-size:.89rem;padding-inline:7px}.welcome{gap:26px}}\n@media(max-width:760px){\n .chapters nav{display:grid;grid-template-columns:1fr 1fr;padding-inline:8px}\n .chapters a{padding:5px 3px;min-height:40px;align-self:stretch}\n .chapters a:nth-child(-n+2){border-bottom:1px solid var(--line)}\n .welcome{display:block;margin:0 0 21px}\n .welcome p{max-width:none}\n .welcome .landscape{max-width:450px;width:100%;margin:12px auto}\n .lead{gap:13px}\n}\n@media(max-width:570px){\n .chapters a{font-size:.86rem}\n .lead{display:block}\n .lead img{object-fit:cover;aspect-ratio:2.6;margin:13px 0 0}\n #dishes{gap:7px;margin:13px 0 18px}\n #dishes a{font-size:.88rem}\n #dishes span{padding:7px 0}\n}\n@media(max-width:380px){.chapters a{font-size:.8rem}#dishes a{font-size:.8rem}}\n\n.subnav{min-height:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;padding-block:4px}\n.subnav[data-kapitel=\"gesundheit\"]{grid-template-columns:repeat(5,minmax(0,1fr))}\n.subnav a{text-align:center;text-decoration:none;padding:7px 2px;line-height:1.26;border-radius:7px;display:grid;align-content:center;align-self:stretch}\n.subnav b{font-size:.94rem;color:#253744;font-weight:625}\n.subnav span{font-size:.81rem;color:#52606b;margin-top:3px}\n.subnav a:is(:hover,[aria-current]){background:#f3f5f7;text-decoration:none}\n.subnav a[aria-current] b{text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}\n.subnav a:focus-visible{outline-offset:-2px}\n@media(max-width:760px){\n .subnav,.subnav[data-kapitel=\"gesundheit\"]{grid-template-columns:1fr 1fr;padding:3px 8px;gap:2px}\n .subnav [data-topic=\"grundlagen\"]{grid-column:1/-1;display:flex;align-items:center;justify-content:center;gap:9px;min-height:36px}\n .subnav [data-topic=\"grundlagen\"] span{margin-top:0}\n .subnav a{padding:4px 1px}\n .subnav b{font-size:.84rem}\n .subnav span{font-size:.755rem;margin-top:1px}\n}\n@media(max-width:370px){.subnav span{font-size:.69rem}.subnav b{font-size:.79rem}}\n@media(max-height:620px){.subnav span{display:none}.subnav a{min-height:34px}.subnav{gap:0}.chapters a{min-height:33px;padding-block:3px}:host{--head:46px}}\n\n.tools{display:grid;grid-template-columns:1fr 1fr;gap:0 22px;margin-top:17px}\n.tools a{border-top:1px solid var(--line);display:grid;align-items:center;grid-template-columns:64px 1fr 14px;gap:11px;padding:13px 0;text-decoration:none}\n.tools a:hover b{text-decoration:underline}\n.tools a:hover{background:#f5f7f9}\n.tools b{display:block;font-size:1rem;font-weight:640;line-height:1.24}\n.tools small{display:block;font-size:.885rem;line-height:1.39;color:#424f59;margin-top:4px}\n.tools svg,.tools img{display:block;width:100%;height:auto;border-radius:7px}\n.tools svg{background:#f5f7f9;padding:4px}\n.tools a>span:last-child{font-size:1rem;text-align:right}\n.tools+.next{margin-top:12px}\nh2[id]{border-top:1px solid var(--line);padding-top:18px}\n.guide{font-size:.92rem;margin:12px 0 0}.guide a{font-weight:550}.guide+h2[id]{margin-top:17px}\n.directory .tools{margin:0}.directory .tools a{border-bottom:0}.directory .tools a:hover{text-decoration:none}\n.filters{display:flex;flex-wrap:wrap;column-gap:18px;font-size:.95rem}.filters a{padding:7px 0}\n#recipeName{border:0;padding:0}\n.directory h3 a{padding-bottom:5px;border:none}\n.directory h3{margin-top:15px}\n@media(max-width:700px){.tools{grid-template-columns:1fr;gap:0}.tools a{padding:11px 0;grid-template-columns:59px 1fr 16px}.tools small{font-size:.86rem}.tools b{font-size:.96rem}}\n\n:host{display:contents;letter-spacing:normal}\nheader{box-shadow:0 2px 6px #17304706}\n.chapters a[aria-current]{background:white}\n.door strong{color:var(--ink)}\n.door:hover strong{color:var(--green)}\n.subnav a[aria-current] b{color:var(--green)}\n.guideBack{margin:12px auto 0;padding-inline:16px;width:min(100%,1232px);font-size:.92rem;color:var(--muted)}\nbutton{font:inherit;color:var(--green);cursor:pointer}\n#compact,#fold{display:none}\n@media(max-width:760px),(max-height:520px) and (max-width:1024px){\n /* Die volle Kopfzeile reserviert ihren Platz. Beim Wechsel verschiebt sich der Text nicht. */\n #compact{position:fixed;inset:0 0 auto;z-index:31;background:#fff;border-bottom:1px solid #dfe4e9;box-shadow:0 2px 8px #18394a0a;visibility:hidden;display:block}\n #compact .line{height:44px;display:flex;align-items:center;gap:8px;padding:0 12px}\n #compact .line>a{display:flex;align-items:center;color:var(--ink);font-weight:655;letter-spacing:-.02em;text-decoration:none;font-size:.95rem;min-height:42px}\n #compact svg{width:26px;height:26px}\n #compact button,#fold{border:none;background:none;display:flex;align-items:center;justify-content:center;gap:6px;min-height:42px;font-size:.89rem;font-weight:600;margin-left:auto;padding:0 4px}\n #compact button::before{content:\"\";width:15px;height:2px;background:currentColor;box-shadow:0 5px,0 -5px}\n #compact nav{display:flex;gap:0;min-height:0;padding:0 4px;max-width:none;flex-wrap:wrap}\n #compact nav a{flex:auto;min-width:0;min-height:40px;padding:4px;display:grid;place-items:center;font-size:clamp(.77rem,3.55vw,.9rem);font-weight:535;text-decoration:none;line-height:1.2;color:#394651;text-align:center}\n #compact nav a[aria-current]{color:var(--green);font-weight:720;box-shadow:inset 0 -3px var(--green)}\n #compact nav a:focus-visible{outline-offset:-3px}\n :host([data-small]) #compact{visibility:visible}\n :host([data-small]) header{visibility:hidden}\n #fold{display:none}\n :host([data-open]) header{box-shadow:0 8px 18px #1223391f;max-height:90dvh;overflow-y:auto}\n :host([data-open]) #fold{display:flex;margin:0 auto;width:100%;border-top:1px solid var(--line);font-size:.85rem}\n :host([data-open]) header{position:fixed;inset:0 0 auto}\n :host([data-open]) #space{height:var(--expanded)}\n}\n@media(max-width:540px){\n #compact #shortcuts:is([data-chapter=ernaehrung],[data-chapter=umwelt],[data-chapter=alltag],[data-chapter=gesundheit]){\n  display:grid;grid-template-columns:repeat(2,minmax(0,1fr))\n }\n #compact #shortcuts[data-chapter=gesundheit]{grid-template-columns:repeat(6,minmax(0,1fr))}\n #shortcuts[data-chapter=gesundheit] a{grid-column:span 2}\n #shortcuts[data-chapter=gesundheit] a:nth-last-child(-n+2){grid-column:span 3}\n #compact #shortcuts a{min-height:36px;text-align:center;hyphens:auto}\n}\n@media print{header,#compact,.guideBack{display:none!important}}\n\nfooter .sharePage{border:0;background:transparent;padding:6px 0;text-decoration:underline;text-underline-offset:.2em}\n@media(hover:hover){.links a:hover{color:var(--green);border-color:var(--green)}}\n@media(max-width:350px){#context{font-size:.87rem!important}}\n\n.footerNav,.footerInfo{display:flex;flex-wrap:wrap;column-gap:18px}\n.footerNav a{color:var(--ink);font-weight:600;display:inline-flex;align-items:center;min-height:40px;text-decoration:none}\n.footerNav a:hover,.footerInfo a:hover{text-decoration:underline}\n.footerInfo{padding-block:12px;border-block:1px solid var(--line);margin:8px 0 16px;justify-content:space-between;row-gap:12px}\n.footerInfo strong,.footerInfo a{display:block}\n.footerInfo a{padding:5px 0;text-decoration:none}\n.footerInfo strong{margin-bottom:3px;color:var(--ink)}\n@media(max-width:600px){\n .footerNav{font-size:clamp(12px,3.55vw,15px);column-gap:6px;justify-content:space-between}\n .footerInfo{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));font-size:14px;gap:14px}\n .footerInfo div:last-child{grid-column:1/-1}\n .footerInfo a{padding-block:8px}\n}\n@media print{footer{display:none}}\n\n.energyDemo{margin-top:16px;padding:clamp(12px,2vw,20px)}\n.energyModes{display:flex;gap:4px;padding:3px;border:1px solid var(--line);border-radius:11px;background:white;margin-top:12px}\n.energyModes button{background:white;border:0;flex:1;padding:7px 2px;min-height:40px;font-size:clamp(13px,3.55vw,16px);border-radius:8px;color:var(--ink);font-weight:550}\n.energyModes [aria-pressed=true]{color:white;background:#203b49}\n.energyDemo .mini{gap:0;background:#e4e9ec;margin:7px 0}\n.energyDemo h3{margin:16px 0 0;font-size:1rem}\n#main #makrobild>h3:first-child,#main #belagbild>h3:first-child{margin:0 0 10px;font-size:1.04rem}\n.energyDemo .legend{display:flex;justify-content:space-between;gap:3px 8px;font-size:clamp(12px,3.4vw,15px)}\n.energyDemo .legend b{display:block;margin-left:15px}\n.energyDemo .legend i{width:9px;height:9px;margin-right:6px}\n.energyDemo .small{margin-top:16px;color:var(--ink)}\n.energyDemo figcaption{font-size:.87rem}\n\n.footerNav a[aria-current]{color:var(--green);text-decoration:underline}\n#listBack{width:fit-content;margin:0 0 12px;font-size:.92rem}\n#listBack a{text-decoration:none}\n/* Gemeinsame Kopfzeile. Die Hauptnavigation wird in karte.css an die Breite angepasst. */\nheader.flat :is(.chapters,.subnav){display:none}\nheader>nav:first-child{min-height:54px}\nheader .brand{font-size:1.28rem}\nheader .brand svg{width:31px;height:31px}\nheader .links a{min-height:44px;display:grid;align-content:center}\n.guideBack{margin:0 auto;width:min(calc(100% - 48px),var(--food-wide));padding:0;display:flex;flex-wrap:wrap;align-items:center;gap:0 9px;font-size:14px}\n.guideBack a{padding:7px 0;color:#425460;text-decoration:none}\n.guideBack a:last-child{font-weight:650;color:var(--green)}\n.guideBack a:hover{text-decoration:underline}\n@media(max-width:700px){\n header .links{gap:15px}\n header .links a{font-size:15px}\n}\n@media(max-width:590px){\n header>nav:first-child{min-height:48px;gap:12px;padding-inline:14px}\n header .links{flex:auto;justify-content:space-between;gap:6px}\n header .links a{font-size:clamp(12px,3.55vw,15px)}\n header .brand svg{width:25px;height:25px}\n .guideBack{width:calc(100% - 28px);font-size:clamp(12px,3.5vw,14px)}\n}\n@media(max-width:485px){header .brand span{display:none}}\n@media(max-width:365px){\n header>nav:first-child{padding-inline:7px;gap:6px}\n header .brand svg{width:21px}\n .guideBack{gap:0 5px}\n}\n@media(max-width:319px){header .links{flex-wrap:wrap}}\n#explore{max-width:none;line-height:1.45}\n#explore .tabs,#explore .tabs a,#explore .result,#explore .subject>a,.endlinks{display:flex;align-items:center}\n#explore .tabs{padding-inline:0;min-height:0;justify-content:flex-start}\n#explore a{color:inherit;text-decoration:none}\n#explore #search{margin-top:16px;font-size:16px}\n#explore .subject a small{text-align:right}\n#explore h1{font-size:clamp(1.65rem,4vw,2.4rem);font-weight:720;letter-spacing:-.035em;margin:0 0 6px;line-height:1.14;color:#182831}\n#explore p{font-size:clamp(15px,2vw,17px);margin:0;color:#495a69;font-weight:400;line-height:1.45}\n#explore .tabs{gap:4px;flex-wrap:wrap;margin:18px 0 0;padding-bottom:14px;border-bottom:1px solid #dce1e4}\n#explore .tabs a{font-size:15px;gap:6px;border-radius:8px;min-height:39px;padding:5px 13px;background:#f3f5f7;font-weight:560}\n#explore .tabs a[aria-current]{background:var(--green);color:white}\n#explore .tabs small{font-size:.84em;font-weight:400}\n#explore h2{color:#152f3c;font-size:clamp(19px,2vw,24px);letter-spacing:-.025em;margin:28px 0 0}\n#explore h2 span,.result i{color:#176156;font-style:normal}\n#explore .results,#explore .subjects{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:34px}\n#explore .result{gap:16px;padding:18px 0;border-bottom:1px solid #e4e9ec}\n.sample{width:clamp(68px,23%,110px);flex:none}\n.sample svg,.tools a>svg{padding:4px;background:var(--pale)}\n.sample img,.tools a>img{aspect-ratio:1.5;object-fit:cover}\n.tools a{grid-template-columns:clamp(68px,22%,92px) minmax(0,1fr) 14px}\n.sample svg,.sample img{display:block;width:100%;height:auto;border-radius:7px}\n.copy{display:grid;gap:4px;flex:1}\n.copy small{color:#166154;font-size:13px;font-weight:570}\n.copy b{font-size:17px;font-weight:660;line-height:1.25;letter-spacing:-.018em}\n.copy span{font-size:15px;color:#4c5b68}\n.result i{font-size:21px}\n#explore .subject h3{margin:18px 0 4px;color:#165c52;font-size:17px}\n#explore .subject>a{gap:6px;justify-content:space-between;font-size:15px;min-height:42px;border-bottom:1px solid #e6eaee;padding:6px 0}\n.subject small{font-size:12px;color:#466151;flex:none}\n#explore .endlinks{gap:15px;flex-wrap:wrap;color:#175d52;font-weight:600;font-size:15px;padding:26px 0}\n#explore a:hover b,#explore .subject a:hover{text-decoration:underline}\n@media(max-width:740px){\n #explore .results,#explore .subjects{grid-template-columns:minmax(0,1fr)}\n #explore .result{gap:11px;padding:15px 0}\n #explore h2{margin-top:19px}\n #explore .tabs a{font-size:clamp(12px,3.45vw,15px);padding:4px 7px;gap:4px}\n #explore .tabs{margin-top:12px;gap:3px;padding-bottom:10px}\n .copy b{font-size:16px}.copy span{font-size:14px}\n}\n#explore .tabs small{color:inherit;opacity:.85}\n@media(max-width:550px){\n #explore .tabs{display:grid;grid-template-columns:repeat(5,auto)}\n #explore .tabs a{display:grid;line-height:1.15;justify-items:center;gap:3px;padding:6px 2px}\n #explore .tabs small{font-size:12px}\n}\n#explore #mode{float:right;padding:8px 11px;background:white;border:1px solid #c8d1d6;border-radius:8px;font-size:14px;min-height:36px;color:#195749}\n#explore .intro p{clear:both;padding-top:5px}\n#explore.compactList .results{grid-template-columns:repeat(auto-fit,minmax(min(150px,45%),1fr));gap:15px;margin-top:12px}\n#explore.compactList .result{display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-start;gap:8px;padding:12px 0}\n#explore.compactList .sample{display:flex;align-items:center;width:100%;height:78px;background:#f6f8fa;border-radius:9px}\n#explore.compactList .sample :is(img,svg){margin:auto;max-height:68px;object-fit:contain}\n#explore.compactList .sample img{height:100%;max-height:none;object-fit:cover}\n#explore.compactList .copy b{font-size:15px}\n#explore.compactList .copy span,#explore.compactList .result i{display:none}\n#explore.compactList .copy small{font-size:12px}\n@media(min-width:741px){#explore.compactList .results{grid-template-columns:repeat(4,1fr)}}\n#explore.compactList .copy small{line-height:1.3}\n.chapters .short{display:none}\n@media(max-width:760px){\n .chapters nav{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0}\n .chapters a:nth-child(-n+2){border-bottom:0}\n .chapters a{font-size:clamp(.75rem,3.5vw,.94rem);padding:4px 1px}\n .chapters a span{display:none}\n .chapters a .short{display:block}\n}\n@media(max-width:550px){\n #explore .tabs{justify-content:stretch;grid-template-columns:.7fr 1.35fr 1.5fr 1fr .9fr}\n}\n\n:host{\n --ink:var(--food-ink);--body:var(--food-body);--green:var(--food-link);\n --line:var(--food-line);--muted:var(--food-muted);--pale:var(--food-pale);\n font:var(--food-text)/1.53 var(--food-font)\n}\n:host :is(button,input,select){font-family:var(--food-font)}\n#main{padding-top:var(--food-top);padding-inline:var(--food-gutter)}\n#main article h1{font-size:var(--food-title);color:var(--ink);font-weight:680;line-height:1.19;letter-spacing:-.032em;text-wrap:pretty;margin:0 0 13px}\n#main article h2{font-size:var(--food-heading);font-weight:660;letter-spacing:-.02em;line-height:1.24}\n#main .introQuestion{margin-top:22px;font-size:1.08rem;color:var(--ink)}\n#main .topicQuestion{margin:-4px 0 10px;font-weight:575;line-height:1.35;color:var(--muted)}\n#main .projectLinks,#explore .projectIndex .subject{display:flex;flex-wrap:wrap;gap:4px 20px}\n#main .projectLinks{margin-block:20px}\n#main .projectLinks a{padding:4px 0}\n#explore .projectIndex{padding:12px 0;border-bottom:1px solid var(--line);margin-top:12px}\n#main #explore .projectIndex h2{font-size:1.08rem;margin:0;padding:0;border:none}\n#explore .projectIndex a[data-entry]{border:0;min-height:36px;color:var(--green)}\n#back{min-height:38px;justify-content:flex-start;line-height:1.3;border-top:1px solid var(--line)}\n#back .previous,#compact .previous{color:var(--green);font-weight:640;white-space:nowrap}\n#back .previous{padding-right:12px;margin-right:3px;border-right:1px solid var(--line)}\n#trail{display:flex;flex:1;align-items:center;min-width:0;flex-wrap:wrap}\n#trail a{color:var(--green);font-weight:550;min-height:36px;display:inline-flex;align-items:center}\n#trail a::after{content:\"›\";margin:0 9px;color:#7a8791}\n#trail span{color:var(--ink);font-weight:625;min-width:0;overflow-wrap:anywhere;flex:1}\n#compact .line:has(.previous:not([hidden])) a:first-child{display:none}\n#context{min-width:0;line-height:1.12}\n#compact .line .previous{font-size:.85rem}\n#compact .line button{flex-shrink:0}\n@media(max-width:760px){\n #trail:has(a+a) a:first-child{display:none}\n #trail a::after{margin:0 6px}\n #trail a:last-of-type{font-weight:650}\n #back .previous{padding-right:8px}\n #back{font-size:clamp(12px,3.3vw,14px)}\n}\n@media print{#back{display:none!important}}\n\n#main :is(.switch a,.pill){border-radius:8px}\n#main .ref.focused{background:var(--pale);box-shadow:0 0 0 8px var(--pale)}\n\n.chapterRow>.previous{display:none}\n.sourceChapters{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-block:16px}\n.sourceChapters a{display:flex;align-items:center;text-decoration:none;background:#f3f5f7;border-radius:8px;min-height:44px;padding:8px 12px;font-weight:600;line-height:1.28}\n#main #portions{\n appearance:none;min-width:74px;height:var(--food-hit);padding:0 31px 0 14px;\n font-size:16px;color:var(--ink);border:1px solid var(--food-control);border-radius:8px;\n background:white url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='9' viewBox='0 0 14 9'%3E%3Cpath d='M1 1l6 6 6-6' fill='none' stroke='%2310594d' stroke-width='2'/%3E%3C/svg%3E\") no-repeat right 12px center\n}\n.ingredients label{min-height:var(--food-hit);cursor:pointer}\n.ingredients input{width:20px;height:20px;margin:0}\n#main .ingredients input[type=checkbox]{min-height:0}\n#main .shop .stockInfo{margin:12px 0 4px;font-size:.93rem;color:var(--muted)}\n\n#explore .tabs{position:sticky;top:var(--bar);background:white;z-index:3;padding-block:6px}\n#explore .tabs a{min-height:44px}\n#explore :is(input,#directory a){scroll-margin-top:65px}\n@media(max-width:760px),(max-height:520px) and (max-width:1024px){\n #full:not(.flat) #back{display:none}\n #full:not(.flat) .chapterRow{display:flex;align-items:stretch}\n .chapterRow .chapters{flex:1;min-width:0}\n #full:not(.flat) .chapterRow>.previous{display:grid;place-items:center;min-width:42px;border:1px solid var(--line);border-width:1px 1px 0 0;text-decoration:none;font-size:0}\n .chapterRow>.previous::before{content:'←';font-size:21px}\n .chapterRow:has(.previous:not([hidden])) .chapters nav{grid-template-columns:repeat(4,auto);padding-inline:6px;min-height:40px}\n .chapterRow:has(.previous:not([hidden])) .chapters a{min-height:40px}\n #full.toolPage #trail a[data-short]{font-size:0;line-height:1.3}\n #full.toolPage #trail a[data-short]::before,#full.toolPage #trail a::after{font-size:clamp(12px,3.3vw,14px)}\n #full.toolPage #trail a[data-short]::before{content:attr(data-short)}\n #full.toolPage #trail a::after{margin-inline:4px}\n #back .previous{display:flex;align-items:center;min-height:42px}\n .sourceChapters a{font-size:14px}\n}\n/* Die zweite Zeile zeigt die Überschrift auch bei langen Werkzeugnamen vollständig. */\n@media(max-width:760px){\n #full.toolPage #trail:has(a+a+a){padding-block:1px 5px}\n #full.toolPage #trail:has(a+a+a) a{min-height:26px}\n #full.toolPage #trail:has(a+a+a) a:last-of-type::after{display:none}\n #full.toolPage #trail:has(a+a+a) span{flex-basis:100%;text-wrap:pretty}\n}\n\n/* Einstieg und weiterführende Wege */\n#main .welcome{margin:0 0 20px;gap:26px}\n#main .welcome h1{font-size:clamp(1.62rem,3.8vw,2.15rem);text-wrap:balance;line-height:1.13}\n.welcome p,.welcome .landscape{margin:0}\n@media(min-width:1000px){\n #main .welcome{gap:clamp(32px,4vw,70px);margin-bottom:26px}\n #main .welcome h1{font-size:clamp(2.15rem,2.95vw,2.85rem)}\n .welcome p{font-size:clamp(1.0625rem,1.35vw,1.1875rem)}\n .lead{grid-template-columns:minmax(0,1.75fr) minmax(0,1fr);gap:clamp(26px,4vw,60px)}\n .lead.production{grid-template-columns:1.15fr 1fr}\n .lead.production img{aspect-ratio:auto}\n}\n.doors,.dataRoutes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:28px}\n.doors .door{padding:16px 0;gap:12px;grid-template-columns:42px minmax(0,1fr) auto}\n.door .symbol{width:42px;height:42px}\n.door strong{font-size:1.06rem}\n.door small{font-size:.96rem;line-height:1.36}\n.kitchenStart,.dataRoutes a{display:flex;background:var(--pale);border-radius:12px;padding:14px 18px;text-decoration:none}\n.kitchenStart{align-items:center;gap:20px;margin-top:22px;line-height:1.35}\n.kitchenStart img{width:128px;height:auto;aspect-ratio:3/2;object-fit:cover;border-radius:8px}\n.kitchenStart strong,.dataRoutes strong{display:block;color:var(--ink);font-weight:650;margin-bottom:5px}\n.kitchenStart span span{font-size:.93rem;font-weight:580}\n.kitchenStart:hover strong,.dataRoutes a:hover strong{text-decoration:underline}\n.dataRoutes{gap:10px}\n.dataRoutes a{display:block;color:var(--muted);font-size:.95rem}\n.dataRoutes strong{color:var(--green)}\n@media(max-width:740px){\n .doors,.dataRoutes{grid-template-columns:minmax(0,1fr)}\n #main .welcome{display:block;margin-bottom:10px}\n #main .welcome h1{font-size:clamp(1.4rem,6.6vw,1.75rem);margin-bottom:9px}\n .welcome p{font-size:.97rem;line-height:1.4}\n #main .welcome .landscape{margin:10px auto 0;width:auto;max-width:100%;height:auto;max-height:clamp(72px,10vh,106px)}\n .doors .door{grid-template-columns:34px minmax(0,1fr) auto;gap:10px;padding:11px 0}\n .door .symbol{width:34px;height:34px}\n .door strong{font-size:1rem}\n .door small{font-size:.91rem;line-height:1.3}\n .kitchenStart{padding:12px;gap:12px;margin-top:16px;font-size:.95rem}\n .kitchenStart img{width:22%;aspect-ratio:1}\n}\n@media(max-width:360px){\n .doors .door{grid-template-columns:minmax(0,1fr) auto}\n}\n\n#main :is(.switch a,.pill,.energyModes button),#explore :is(.tabs a,#mode){\n min-height:var(--food-hit);border-radius:8px;font-weight:600\n}\n#main :is(.switch a,.pill),#explore #mode{\n border:1px solid var(--food-control);background:white;color:var(--green)\n}\n#main :is(.switch a[aria-current],.pill[aria-pressed=true],.energyModes [aria-pressed=true]),\n#explore .tabs a[aria-current]{background:var(--green);border-color:var(--green);color:white}\n#main :is(input,select){min-height:var(--food-hit);accent-color:var(--green);font-size:1rem}\n#main :focus-visible{outline-color:var(--food-focus)}\n@media(hover:hover){\n #main :is(.switch a,.pill,.energyModes button):hover,#explore :is(.tabs a,#mode):hover{\n  text-decoration:underline;text-underline-offset:.18em\n }\n}\n\n/* Dieselben Wege vom Beispiel zu den Werkzeugen und zum Beleg. */\n.comparePaths h2{font-size:1.2rem;margin:26px 0 8px}\n.comparePaths a{display:grid;grid-template-columns: minmax(155px,26%) 1fr 16px;gap:12px;align-items:center;padding:13px 0;border-top:1px solid var(--line);text-decoration:none}\n.comparePaths a::after{content:\"→\";grid-area:1/3/2/4}\n.comparePaths a:hover strong{text-decoration:underline}\n.comparePaths span{font-size:.95rem;color:var(--muted)}\n@media(min-width:1050px){\n .comparePaths{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));column-gap:28px}\n .comparePaths h2{grid-column:1/-1}\n .comparePaths a{grid-template-columns:1fr 18px;gap:4px 10px;align-content:start}\n .comparePaths a::after{grid-area:1/2}\n .comparePaths a span{grid-column:1/-1}\n}\n@media(min-width:1220px){\n #explore:not(.compactList) .results,#explore .subjects{grid-template-columns:repeat(3,minmax(0,1fr));column-gap:26px}\n #explore:not(.compactList) .result{gap:12px}\n}\n#main .guide{display:flex;flex-wrap:wrap;gap:0 18px;align-items:center;padding:0;width:100%;margin:12px 0;border-block:1px solid var(--line)}\n#main .guide a,.ref .return{min-height:44px;display:inline-flex;align-items:center;font-weight:590;text-decoration:none}\n#main .guide a:hover,.ref .return:hover{text-decoration:underline}\n.sourceKey{font-size:.95rem;margin-bottom:16px}\n.ref b,.sourceKey strong{color:var(--ink)}\n.ref p+p{margin-top:12px}\n#main .ref p>a:not(.return){display:inline;overflow-wrap:anywhere}\n#main .cite{display:inline-block;min-width:24px;text-align:center;line-height:24px;margin:0}\n#back #evidenceJump{border:0;border-left:1px solid var(--line);background:transparent;font:inherit;font-weight:600;color:var(--green);padding:0 0 0 9px;min-height:44px;white-space:nowrap;cursor:pointer}\n#main .figureTitle{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}\n#main .figureTitle button{padding:7px 12px;font-size:.88rem}\nfigure .reading{display:none}\nfigure.withNumbers .reading{display:block;font-size:.84rem;margin-top:4px;line-height:1.2;font-variant-numeric:tabular-nums}\nfigure.withNumbers td .reading{text-align:center}\nfigure.withNumbers th .reading{font-size:.78rem;color:var(--muted)}\n@media(max-width:600px){\n .comparePaths a{grid-template-columns:1fr 16px;gap:3px 10px}\n .comparePaths a::after{grid-area:1/2/3/3}\n .comparePaths span{grid-column:1}\n #main .guide{justify-content:space-between;font-size:clamp(.81rem,3.8vw,.94rem);column-gap:5px}\n #full.toolPage #back:has(#evidenceJump:not([hidden])) .previous{font-size:0;min-width:28px;padding:0}\n #full.toolPage #back:has(#evidenceJump:not([hidden])) .previous::before{content:'←';font-size:20px}\n #back #evidenceJump{padding-left:6px}\n}\n@media(max-width:370px){\n #main .guide{display:grid;grid-template-columns:1fr 1fr}\n #main .guide a{justify-content:center}\n figure.withNumbers td .reading{font-size:.75rem}\n}\n@media print{#main #showAmounts,#evidenceJump{display:none}#swapFigure .reading{display:block}}\n\n.ref .related{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,264px),1fr));align-items:stretch}\n.ref .related a{display:flex;align-items:center;min-height:40px}\n.refIndex{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,264px),1fr));gap:0 12px;width:100%;margin:0 0 12px;padding:0}\n.refIndex a{display:flex;align-items:center;min-height:44px;font-size:.94rem;line-height:1.32;padding:6px 0}\n#main .dataRoutes+.small{margin-top:12px}\n#main .refIndex+.small{margin:8px 0 16px}\n#main .ref.focused{padding-inline:6px}\n/* Sieben Hauptziele. Auf dem Handy teilt sich das Logo die erste Zeile mit drei Links. */\nheader .links{gap:clamp(12px,1.9vw,28px)}\nheader .links a{line-height:1.22;text-align:center}\nheader.practical .chapters{display:none}\n@media(min-width:761px) and (max-width:920px){\n header .brand span{display:none}\n header .links{flex:auto;justify-content:space-between}\n header .links a{font-size:.875rem}\n}\n@media(max-width:760px){\n header>nav:first-child{display:grid;grid-template-columns:repeat(4,auto);gap:0 6px;padding:0 12px;justify-content:space-between}\n header .brand{justify-self:center;gap:4px;font-size:1.15rem;min-height:42px}\n header .brand span{display:block}\n header .links{display:contents}\n header .links a,.footerNav a{min-height:42px;padding:5px 0 2px;font-size:clamp(13px,3.55vw,15px);font-weight:600;justify-content:center;text-align:center}\n .footerNav{display:grid;grid-template-columns:repeat(4,auto);gap:0 6px;justify-content:space-between}\n .footerNav a:first-child{grid-column:span 2}\n .chapters nav,.chapterRow:has(.previous:not([hidden])) .chapters nav{grid-template-columns:repeat(3,1fr)}\n #full.practical .chapterRow{display:none}\n #full.practical #back{display:flex}\n #full.toolPage #trail:has(a[data-short=\"Alltag\"]:first-child) a:first-child{display:inline-flex}\n #full.toolPage #trail:has(a[data-short=\"Alltag\"]:first-child) span{flex-basis:100%;padding-bottom:4px;line-height:1.2}\n #full.toolPage #trail:has(a[data-short=\"Alltag\"]:first-child) a{min-height:30px}\n #full.toolPage #trail:has(a[data-short=\"Alltag\"]:first-child) a:last-of-type::after{display:none}\n}\n@media(max-width:365px){\n header>nav:first-child{padding-inline:7px;column-gap:4px}\n header .links a,.footerNav a{font-size:.775rem}\n}\n@media(max-width:319px){\n header>nav:first-child,.footerNav{grid-template-columns:repeat(2,minmax(0,1fr))}\n}\n.startKitchen{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);gap:14px;margin-top:20px}\n.startKitchen a{display:flex;align-items:center;text-decoration:none;background:var(--pale);border-radius:12px;gap:16px;padding:14px;margin:0;line-height:1.35}\n.startKitchen img{width:clamp(75px,9vw,126px);height:auto;aspect-ratio:1.25;object-fit:cover;border-radius:8px}\n.startKitchen a strong{display:block;color:var(--ink);font-weight:650;margin-bottom:5px}\n.startKitchen a span span{font-size:.93rem;font-weight:580}\n.startKitchen a:hover strong{text-decoration:underline}\n.dailyPaths{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:22px 0}\n.dailyPaths a{display:block;padding:18px 34px 18px 16px;position:relative;background:var(--pale);border-radius:10px;text-decoration:none;line-height:1.24}\n.dailyPaths a:first-child{background:#edf5ee}\n.dailyPaths a::after{position:absolute;content:\"→\";top:18px;right:13px}\n.dailyPaths a:hover strong{text-decoration:underline}\n.dailyPaths small{display:block;margin-top:5px;line-height:1.37}\n.dailyPaths strong{font-size:1rem}\n@media(max-width:960px){.dailyPaths{grid-template-columns:repeat(2,minmax(0,1fr))}}\n@media(max-width:780px){\n .startKitchen{grid-template-columns:1fr;gap:10px}\n .startKitchen a{padding:10px;gap:13px;font-size:.95rem}\n .startKitchen img{width:22%;max-width:88px;aspect-ratio:1}\n}\n@media(max-width:540px){\n .dailyPaths{grid-template-columns:1fr;gap:0;margin:13px 0}\n .dailyPaths a{padding:10px 24px 10px 4px;border-radius:0;background:white;border-bottom:1px solid var(--line)}\n .dailyPaths a:first-child{padding-left:11px;border:0;border-radius:8px}\n .dailyPaths a::after{top:calc(50% - .6em);right:6px}\n .dailyPaths small{font-size:.85rem;margin-top:2px}\n}\n/* Kapitel und Unterthemen bilden einen Baum. Die angebotenen Ziele haben echte Links. */\n#siteMap a{text-decoration:none}\n#siteMap a:hover{text-decoration:underline}\n#mapRoot{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:0 18px;border:1px solid #d5e5dd;background:#f3f8f5;border-radius:12px;width:fit-content;margin:25px auto 0;padding:4px 20px;position:relative}\n#mapRoot a{display:flex;align-items:center;min-height:42px;font-weight:600;font-size:.94rem}\n#mapRoot::after{content:\"\";position:absolute;top:100%;left:50%;height:18px;border-left:2px solid #a6c4b8}\n#mapTree,#mapMore{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:24px;margin-top:18px}\n#mapTree section{--stem:#bad3ac;--tint:#e8f2de;--dark:#295d31;min-width:0;position:relative;padding-top:18px}\n#mapTree section:nth-child(2){--stem:#ebc2ac;--tint:#fae9df;--dark:#914129}\n#mapTree section:nth-child(3){--stem:#a7cec8;--tint:#e4f0ef;--dark:#22645d}\n#mapTree section:nth-child(4){--stem:#dfc992;--tint:#faefce;--dark:#836015}\n#mapTree section::before{content:\"\";position:absolute;top:0;left:-12px;right:-12px;height:18px;border-top:2px solid #a6c4b8}\n#mapTree section:first-child::before{left:50%;border-left:2px solid #a6c4b8;border-top-left-radius:9px}\n#mapTree section:last-child::before{right:50%;border-right:2px solid #a6c4b8;border-top-right-radius:9px}\n#mapTree section:nth-child(2)::after,#mapTree section:nth-child(3)::after{content:\"\";position:absolute;top:0;left:50%;height:18px;border-left:2px solid #a6c4b8}\n#mapTree h2{margin:0;letter-spacing:-.02em;font-size:1.06rem}\n#mapTree h2 a{display:flex;align-items:center;gap:9px;min-height:68px;padding:7px 10px;border-radius:10px;background:var(--tint);color:var(--dark)}\n#mapTree h2 .symbol{display:grid;flex:none;width:36px;height:36px;color:inherit;background:#ffffffa8}\n#mapTree .symbol svg{width:22px;height:22px}\n#siteMap details{position:relative;min-width:0}\n#mapTree details{margin-left:17px;padding:9px 0 0 17px;border-left:2px solid var(--stem)}\n#mapTree details::before{content:\"\";position:absolute;top:31px;left:-1px;width:18px;border-top:2px solid var(--stem)}\n#mapTree details:last-child{border-color:transparent}\n#mapTree details:last-child::before{left:-2px;top:0;height:30px;border:solid var(--stem);border-width:0 0 2px 2px;border-radius:0 0 0 8px}\n#siteMap summary{overflow-wrap:anywhere;hyphens:auto;display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:.95rem;font-weight:590;line-height:1.25;border:1px solid var(--line);border-radius:8px;padding:9px;min-height:46px;color:var(--ink);cursor:pointer;list-style:none}\n#siteMap summary::-webkit-details-marker{display:none}\n#siteMap summary small{font-size:.8rem;font-weight:450;margin-left:auto;white-space:nowrap}\n#siteMap summary::after{content:\"+\";font-size:1.2rem;color:var(--green)}\n#siteMap details[open] summary::after{content:\"−\"}\n#siteMap details[open] summary,#siteMap summary:hover{background:#f2f6f5}\n#siteMap details a{display:flex;align-items:center;min-height:44px;padding:7px 4px;border-bottom:1px solid var(--line);font-size:.92rem;line-height:1.3}\n#siteMap details a:first-of-type{font-weight:620}\n#mapMore{grid-template-columns:repeat(2,minmax(0,1fr));margin-top:30px;border-top:1px solid var(--line);padding-top:18px}\n@media(max-width:1080px){\n #mapTree{grid-template-columns:repeat(2,minmax(0,1fr))}\n #mapTree section{padding-top:0}\n #mapTree section::before,#mapTree section::after,#mapRoot::after{display:none}\n}\n@media(max-width:620px){\n #mapRoot{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));text-align:center;margin:14px 0 0;width:100%;gap:0 4px;padding:0 6px}\n #mapRoot a{justify-content:center;line-height:1.24}\n #mapRoot a{font-size:.85rem}\n #mapTree,#mapMore{grid-template-columns:minmax(0,1fr);gap:17px}\n #mapTree h2 a{min-height:51px}\n #mapTree details{padding-top:6px}\n #mapMore{margin-top:18px;gap:8px}\n}\n.moreTools{border-block:1px solid var(--line)}\n.moreTools summary{display:list-item;cursor:pointer;color:var(--green);font-weight:600;min-height:44px;padding:12px 0;font-size:.96rem}\n.moreTools summary:hover{text-decoration:underline}\n.moreTools .tools{margin:0}\n@media(min-width:1081px) and (max-width:1260px),(min-width:621px) and (max-width:700px){\n #mapTree details:not([data-branch=\"rezepte\"]) summary small span{display:none}\n #mapTree summary{font-size:.875rem;gap:4px;padding-inline:7px}\n}\n#compact:not([data-book]) :is(#bookList,#bookCook),#compact[data-book] :is(#context,#shortcuts){display:none}\n#compact[data-book] .line{display:flex;justify-content:space-between;gap:6px;padding-inline:10px}\n#compact[data-book] .line button{margin:0}\n#compact[data-book] .line :is(#bookList,#bookCook){font-size:.875rem;color:var(--green);font-weight:640}\n#compact[data-book] .line #bookCook::before{display:none}\n#compact[data-book] .line .previous{font-size:0;min-width:28px;justify-content:center}\n#compact[data-book] .line .previous::before{content:'←';font-size:21px}\n@media(max-width:350px){\n #compact[data-book] .line{padding-inline:6px;gap:4px}\n #compact[data-book] .line :is(#bookList,#bookCook,#expand){font-size:.8rem}\n}\n.planGrid{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;margin:16px 0;align-items:start}\n.planChoice label,.planTips summary{font-weight:620;color:var(--ink)}\n.planPick,.planControls,.planSteps{display:flex;align-items:center;gap:8px;flex-wrap:wrap}\n.planPick{margin:5px 0 7px}\n#main #planRecipe{\n appearance:none;display:block;width:100%;min-width:0;max-width:100%;flex:1 1 17rem;\n color:var(--ink);border:1px solid var(--food-control);padding:8px 32px 8px 10px;overflow:hidden;text-overflow:ellipsis;\n background:white url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='9' viewBox='0 0 14 9'%3E%3Cpath d='M1 1l6 6 6-6' fill='none' stroke='%2310594d' stroke-width='2'/%3E%3C/svg%3E\") no-repeat right 12px center\n}\n.planGrid button{border:1px solid var(--food-control);border-radius:8px;background:white;min-height:var(--food-hit);min-width:var(--food-hit);font-size:.95rem;font-weight:600}\n#planAdd{flex:1 0 auto;max-width:100%;background:var(--green);color:white;border-color:var(--green);padding:7px 12px}\n.planGrid button:hover,.planTips summary:hover{text-decoration:underline;text-underline-offset:.2em}\n.planSum{background:#edf5f1;color:var(--green);padding:12px 14px;border-radius:11px}\n.planFigures{display:grid;grid-template-columns:1fr 1.2fr 1fr;gap:6px;margin:8px 0;font-size:.92rem;color:var(--body);font-variant-numeric:tabular-nums}\n.planFigures b{display:block;color:var(--green);line-height:1.28;font-size:clamp(1rem,2vw,1.22rem)}\n#planRows{padding:0;margin:0;list-style:none}\n#planRows li{padding:10px 0;border-top:1px solid var(--line)}\n.planRowTitle{font-weight:590}\n.planControls{justify-content:space-between;margin-top:6px}\n.planSteps{font-size:.93rem;font-variant-numeric:tabular-nums;gap:6px}\n.planSteps button:disabled{opacity:.5;cursor:default}\n.planSteps span{min-width:5.7em;text-align:center}\n.planControls .planRemove{background:none;border:0;text-decoration:underline;text-underline-offset:.2em;padding:0 2px}\n.planTips summary{cursor:pointer;min-height:var(--food-hit);color:var(--green);padding:9px 0;line-height:1.35}\n.planTips details[open]{margin-bottom:13px}\n.planGrid :is(p,a,span,b){overflow-wrap:anywhere}\n@media(min-width:990px){\n .planGrid{grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);column-gap:30px}\n #planRows{grid-area:2/1}\n .planTips{grid-area:2/2}\n}\n</style><div id=\"compact\">\n<div class=\"line\"><a href=\"#start\" aria-label=\"Foodie – Startseite\"><svg width=\"37\" height=\"37\" viewBox=\"0 0 40 40\" aria-hidden=\"true\"><rect width=\"40\" height=\"40\" rx=\"13\" fill=\"#125740\"/><path d=\"M19 30Q6 29 7 15Q20 15 19 30\" fill=\"#ebf2b0\"/><path d=\"M21 29Q17 10 33 8Q35 24 21 29\" fill=\"#b1da79\"/><path d=\"M19 31 12 21M20 31 28 15\" fill=\"none\" stroke=\"#125740\" stroke-width=\"1.6\"/></svg></a><a class=\"previous\" hidden></a><a id=\"context\" href=\"#start\"></a><a data-live=\"kochbuch\" id=\"bookList\">Alle Rezepte</a><button type=\"button\" id=\"bookCook\">Kochmodus</button><button type=\"button\" aria-controls=\"full\" aria-expanded=\"false\" id=\"expand\">Menü</button></div>\n<nav id=\"shortcuts\" aria-label=\"Schnellnavigation\"></nav></div>\n<div id=\"space\"></div><header id=\"full\">\n<nav aria-label=\"Hauptnavigation\"><a class=\"brand\" href=\"#start\" aria-label=\"Foodie – Startseite\"><svg width=\"37\" height=\"37\" viewBox=\"0 0 40 40\" aria-hidden=\"true\"><rect width=\"40\" height=\"40\" rx=\"13\" fill=\"#125740\"/><path d=\"M19 30Q6 29 7 15Q20 15 19 30\" fill=\"#ebf2b0\"/><path d=\"M21 29Q17 10 33 8Q35 24 21 29\" fill=\"#b1da79\"/><path d=\"M19 31 12 21M20 31 28 15\" fill=\"none\" stroke=\"#125740\" stroke-width=\"1.6\"/></svg><span>Foodie</span></a><div class=\"links\"><a href=\"#start\">Startseite</a><a href=\"#grafiken\">Grafiken</a><a href=\"#rechner\">Rechner</a><a href=\"#alltag\">Umsetzung im Alltag</a><a href=\"#themen\">Themen</a><a href=\"#quellen\">Quellen</a><a href=\"#sitemap\">Sitemap</a></div></nav>\n<div class=\"chapterRow\"><a class=\"previous\" hidden aria-label=\"Zurück\"></a><div class=\"chapters\"><nav aria-label=\"Kapitel\"><a href=\"#ernaehrung\"><span>Grundlagen der Ernährung</span><span class=\"short\">Ernährung</span></a><a href=\"#gesundheit\">Gesundheit</a><a href=\"#umwelt\"><span>Umwelt &amp; Gesellschaft</span><span class=\"short\">Umwelt</span></a></nav></div></div>\n<nav class=\"subnav\" aria-label=\"Unterthemen\" hidden></nav>\n<button id=\"fold\" type=\"button\">Menü schließen ↑</button>\n<nav id=\"back\" aria-label=\"Seitenpfad\" class=\"guideBack\" hidden><a class=\"previous\" hidden></a><div id=\"trail\"></div><button id=\"evidenceJump\" type=\"button\" hidden>Belege ↓</button></nav></header>\n<main id=\"main\" tabindex=\"-1\">\n\n<article data-view=\"start\">\n<div class=\"welcome\"><div><h1>Wie kann ich mich gesund ernähren und die Umwelt schonen?</h1>\n<p>Aus dieser Frage ist Foodie entstanden, mein unabhängiges Projekt zur Ernährung. Hier kannst du nachlesen, was dein Körper braucht, Lebensmittel vergleichen und Rezepte anpassen.</p></div>\n<img class=\"landscape\" width=\"1600\" height=\"533\" src=\"bilder/umwelt.webp\" alt=\"Eine Frau bei der Tomatenernte, eine Biene über der Blumenwiese und eine Kuh am Fluss.\">\n</div>\n<div class=\"doors\">\n<a class=\"door\" href=\"#ernaehrung\"><span class=\"symbol\"><svg viewBox=\"0 0 24 24\"><path d=\"M5 19C0 7 11 4 21 3c0 11-2 19-16 16ZM3 22 16 9M9 16v-6m1 5h6\"/></svg></span><span><strong>Grundlagen der Ernährung</strong><small>Was braucht mein Körper und wo steckt es drin?</small></span><span aria-hidden=\"true\">→</span></a>\n<a class=\"door\" href=\"#gesundheit\"><span class=\"symbol\"><svg viewBox=\"0 0 24 24\"><path d=\"M12 21 3.8 12.6C-2 6.4 6.4-.7 12 6c5.6-6.7 14 0.4 8.2 6.6ZM4 12h4l2-4 3 8 2-4h5\"/></svg></span><span><strong>Gesundheit</strong><small>Was macht eine gesunde Ernährung aus?</small></span><span aria-hidden=\"true\">→</span></a>\n<a class=\"door\" href=\"#umwelt\"><span class=\"symbol\"><svg viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"12\" r=\"9.5\"/><path d=\"M3 9h18M3 15h18M12 2.5c-6 5-6 14 0 19 6-5 6-14 0-19Z\"/></svg></span><span><strong>Umwelt &amp; Gesellschaft</strong><small>Was bedeutet unsere Ernährung für Menschen, Tiere und Umwelt?</small></span><span aria-hidden=\"true\">→</span></a>\n<a class=\"door\" href=\"#alltag\"><span class=\"symbol\"><svg viewBox=\"0 0 24 24\"><path d=\"M2 11h20c-1 6-4 9-10 9S3 17 2 11ZM5 11c0-4 3-5 6-3 3-4 7-2 8 3M14 6 19 2M8 21h8\"/></svg></span><span><strong>Umsetzung im Alltag</strong><small>Welche Rezepte gibt es und wie plane ich meine Mahlzeiten?</small></span><span aria-hidden=\"true\">→</span></a>\n</div>\n<div class=\"startKitchen\">\n<a class=\"bookStart\" data-live=\"kochbuch\"><img src=\"bilder/curry.webp\" width=\"960\" height=\"640\" alt=\"\"><span><strong>Rezepte mit Kochmodus</strong><span>Alle <span data-book-count></span> Rezepte ansehen →</span></span></a>\n<a class=\"kitchenStart\" href=\"#alltag/bolognese/halb\"><img width=\"960\" height=\"640\" src=\"bilder/bolognese.webp\" alt=\"\"><span><strong>Was ändert sich, wenn ich in der Bolognese die Hälfte des Hacks durch Soja ersetze?</strong><span>Nährwerte, Kosten und Klima vergleichen →</span></span></a></div>\n<div class=\"comparePaths\"><h2>Was möchtest du vergleichen?</h2>\n<a data-live=\"portionen\"><strong>Gleiche Portion</strong><span>Was steckt in je 120 g Tofu und Hack?</span></a>\n<a data-live=\"vergleich\"><strong>Gleich viel Eiweiß</strong><span>Wie viel brauche ich jeweils für 20 g Eiweiß?</span></a>\n<a data-live=\"atlas\"><strong>Lebensmitteldaten</strong><span>Nährwerte, Preise und Umweltwerte für 119 Lebensmittel nachschlagen.</span></a></div>\n<p class=\"projectLinks\"><a data-live=\"autor\">Über Foodie</a><a href=\"#quellen\">Quellen</a><a data-live=\"quellen\">Daten und Rechenwege</a></p>\n</article>\n<article data-view=\"ernaehrung\" hidden>\n<h1>Grundlagen der Ernährung</h1>\n<div class=\"lead\"><div>\n<p>Dein Körper braucht Energie, sogar im Schlaf. Mit deiner Ernährung versorgst du ihn auch mit Baustoffen, etwa für neue Zellen.</p>\n<p>Kohlenhydrate, Fett und Eiweiß sind <strong>Makronährstoffe</strong>. Alle drei liefern Energie. Eiweiß liefert auch die Bausteine für deine Muskeln. <a class=\"cite\" href=\"#quellen/energie\">[1]</a> <a class=\"cite\" href=\"#quellen/eiweissquellen\">[2]</a></p>\n<p><strong>Mikronährstoffe</strong> sind Vitamine und Mineralstoffe. Du brauchst sie in kleinen Mengen, etwa Eisen für den Sauerstofftransport im Blut. <a class=\"cite\" href=\"#quellen/mikrodaten\">[3]</a></p>\n</div><img width=\"960\" height=\"640\" src=\"bilder/bolognese.webp\" alt=\"Spaghetti mit Tomatensauce, Pilzen und Möhren.\"></div>\n<p class=\"introQuestion\"><strong>Wie passt das auf einen Teller?</strong></p>\n<p>Ob als Reispfanne, belegtes Brot oder Nudelgericht – Getreide, Gemüse, eine Eiweißquelle und etwas pflanzliches Öl lassen sich vielseitig kombinieren. <a class=\"cite\" href=\"#quellen/energie\">[1]</a></p>\n<p>Bei <strong>Spaghetti Bolognese</strong> liefern die Nudeln vor allem Kohlenhydrate, das Rapsöl Fett und die Tomaten Vitamin C. Eiweiß und Eisen stecken zum Beispiel in Linsen, Sojagranulat und Rinderhack. <a class=\"cite\" href=\"#quellen/rezeptdaten\">[11]</a></p>\n<p>Vollkornnudeln liefern mehr Ballaststoffe als helle Nudeln. Auch bei der Sauce hast du die Wahl. Ersetzt du die Hälfte des Hacks durch Sojagranulat, enthält unsere Portion rund 4 g mehr Ballaststoffe und weniger gesättigte Fette bei fast gleich viel Eiweiß. <a class=\"cite\" href=\"#quellen/energie\">[1]</a> <a class=\"cite\" href=\"#quellen/rezeptdaten\">[11]</a></p>\n<div class=\"related\"><a href=\"#alltag/bolognese/halb\">Die Hälfte ersetzen</a><a data-live=\"gerichte/spaghetti\">Alle drei Rezepte vergleichen</a></div>\n<h2 id=\"makro\">Wie liefern Makronährstoffe Energie?</h2>\n<p id=\"makroPrinzip\">Ein Gramm verwertbare Kohlenhydrate oder Eiweiß liefert rund 4 kcal, ein Gramm Fett rund 9 kcal. <a class=\"cite\" href=\"#quellen/energie\">[1]</a></p>\n<figure id=\"makrobild\" aria-describedby=\"makroPrinzip\" class=\"energyDemo\">\n<h3>Wie verteilt sich die Energie?</h3>\n<div class=\"energyModes\" role=\"group\" aria-label=\"Angaben je Portion\">\n<button type=\"button\" aria-pressed=\"true\" data-basis=\"energy\">Energieanteil in %</button>\n<button type=\"button\" aria-pressed=\"false\" data-basis=\"mass\">Menge in Gramm</button>\n</div>\n<div id=\"energyRows\" aria-live=\"polite\"></div>\n<figcaption>Vergleiche Hack und Soja in derselben Bolognese. Die Prozentwerte zeigen die Verteilung der Energie aus diesen drei Nährstoffen. Sie sind keine Zielwerte. Ballaststoffe liefern ebenfalls Energie, im Mittel rund 2 kcal pro Gramm. <a class=\"cite\" href=\"#quellen/energie\">[1]</a> <a class=\"cite\" href=\"#quellen/rezeptdaten\">[11]</a></figcaption>\n<div class=\"jump\"><a href=\"#alltag/bolognese/ganz\">Rezept und Portionen vergleichen →</a></div>\n</figure>\n<dl>\n<div id=\"kohlenhydrate\"><dt>Kohlenhydrate</dt><dd>In Nudeln steckt vor allem Stärke. Bei der Verdauung wird sie zu Zuckerbausteinen zerlegt. Vollkornnudeln liefern zusätzlich mehr Ballaststoffe als helle Nudeln. <a class=\"cite\" href=\"#quellen/energie\">[1]</a> <a href=\"#gesundheit/diabetes\">Was heißt das bei Diabetes?</a></dd></div>\n<div id=\"eiweiss\"><dt>Eiweiß</dt><dd>Aus seinen Bausteinen, den Aminosäuren, bildet der Körper zum Beispiel Muskeln und Enzyme. Linsen, Tofu, Eier und Fleisch liefern alle Eiweiß, in unterschiedlichen Mengen. <a class=\"cite\" href=\"#quellen/eiweissquellen\">[2]</a> <a href=\"#ernaehrung/protein\">Pflanzliche und tierische Quellen vergleichen</a></dd></div>\n<div id=\"fette\"><dt>Fett</dt><dd>Einige Fettsäuren müssen wir mit der Nahrung aufnehmen. Für die Sauce liefern Raps- oder Olivenöl mehr ungesättigte Fettsäuren als Butter. <a class=\"cite\" href=\"#quellen/energie\">[1]</a> <a href=\"#gesundheit/khk\">Was bedeutet das fürs Herz?</a></dd></div>\n</dl>\n<div data-tools=\"makro\"></div>\n<h2 id=\"protein\">Kann ich Fleisch durch pflanzliches Eiweiß ersetzen?</h2>\n<p>Ja. Linsen, Bohnen, Tofu und andere Sojaprodukte liefern Eiweiß. Welche Menge du brauchst, hängt vom Lebensmittel ab. Bei unserer Bolognese bleibt die Eiweißmenge mit Sojagranulat fast gleich. Bei gleichem Gewicht liefert Hummus deutlich weniger Eiweiß als Gouda. <a class=\"cite\" href=\"#quellen/rezeptdaten\">[11]</a></p>\n<figure class=\"photo\"><img width=\"2172\" height=\"724\" src=\"eiweissquellen.webp\" alt=\"Vier pflanzliche Eiweißquellen nebeneinander\"><figcaption>Von links nach rechts siehst du rote Linsen, Tofu, Tempeh und Seitan.</figcaption></figure>\n<h3>Was spricht für einen Tausch?</h3>\n<p>Hülsenfrüchte liefern neben Eiweiß auch Ballaststoffe. In einer Auswertung von acht Langzeitkohorten war der rechnerische Austausch von verarbeitetem Fleisch wie Wurst durch Hülsenfrüchte mit einem geringeren Herz-Kreislauf-Risiko verbunden. Andere Lebensgewohnheiten können dabei mitwirken. Der Befund lässt sich nicht auf jeden Austausch übertragen. <a class=\"cite\" href=\"#quellen/tauschstudie\">[5]</a></p>\n<h3>Wie ergänzen sich die Lebensmittel?</h3>\n<p>Getreide und Hülsenfrüchte enthalten die unentbehrlichen Aminosäuren in unterschiedlichen Anteilen. Sie ergänzen sich gut, etwa Reis und Bohnen oder Brot und Hummus. Auch die Auswahl über den Tag zählt. <a class=\"cite\" href=\"#quellen/eiweissquellen\">[2]</a></p>\n\n<h3>Was verändert sich außerdem?</h3>\n<p>Bei einem Wechsel von Milch zu einem Pflanzendrink lohnt der Blick aufs Etikett. Sind Calcium, Jod, Vitamin B₂ und B₁₂ zugesetzt? Der Eiweißgehalt allein gibt darüber keine Auskunft. <a class=\"cite\" href=\"#quellen/mikrodaten\">[3]</a></p>\n<div data-tools=\"protein\"></div>\n<div class=\"related\"><a href=\"#ernaehrung/mikro\">Mikronährstoffe</a><a href=\"#umwelt/klima\">Klima &amp; Fläche</a><a href=\"#alltag/brot/halb\">Gouda und Hummus auf dem Brot vergleichen →</a></div>\n<h2 id=\"mikro\">Welche Aufgaben haben Mikronährstoffe?</h2>\n<p>Anders als Kohlenhydrate, Eiweiß und Fett liefern Vitamine und Mineralstoffe keine Energie. Calcium ist zum Beispiel ein Baustein der Knochen. <a class=\"cite\" href=\"#quellen/mikrodaten\">[3]</a></p>\n<p><strong>Beim Kochen</strong> · Linsen enthalten Eisen. Vitamin C in derselben Mahlzeit kann die Aufnahme von pflanzlichem Eisen verbessern. Dazu passt ein Salat mit frischer Paprika. <a class=\"cite\" href=\"#quellen/mikrodaten\">[3]</a></p>\n\n<div data-tools=\"mikro\"></div>\n<h2 id=\"formen\">Welche Ernährungsform passt zu mir?</h2>\n<dl>\n<div><dt>Mischkost</dt><dd>Wer omnivor isst, kombiniert pflanzliche und tierische Lebensmittel. Wie oft Fleisch auf den Tisch kommt, kann sehr unterschiedlich sein.</dd></div>\n<div><dt>Vegetarisch</dt><dd>Fleisch und Fisch fallen weg. Bei der ovo-lacto-vegetarischen Variante bleiben Eier und Milchprodukte dabei. Hülsenfrüchte liefern zum Beispiel Eiweiß und Eisen.</dd></div>\n<div><dt>Vegan</dt><dd>Die Ernährung kommt ganz ohne tierische Lebensmittel aus. Die DGE empfiehlt, dauerhaft ein Vitamin-B₁₂-Präparat einzunehmen und die Versorgung regelmäßig ärztlich kontrollieren zu lassen. Achte besonders auf Jod. Welche weiteren Nährstoffe wichtig sind, zeigt die <a href=\"#quellen/formenbeleg\">Übersicht zur veganen Ernährung</a>. <a class=\"cite\" href=\"#quellen/formenbeleg\">[4]</a></dd></div>\n</dl>\n<p>Bei einer <strong>pflanzenbetonten Ernährung</strong> bilden pflanzliche Lebensmittel die Grundlage. Das geht auch bei Mischkost. Gesunden Erwachsenen mit Mischkost von 18 bis 65 Jahren empfiehlt die DGE unter anderem täglich mindestens fünf Portionen Obst und Gemüse, eine kleine Handvoll Nüsse und mindestens einmal pro Woche Hülsenfrüchte. <a class=\"cite\" href=\"#quellen/energie\">[1]</a> <a class=\"cite\" href=\"#quellen/formenbeleg\">[4]</a></p>\n<p>Wer häufig Vollkorn, Gemüse, Obst und Hülsenfrüchte isst, hat in Beobachtungsstudien oft ein geringeres Risiko für Herz-Kreislauf-Erkrankungen. Pflanzliche Gerichte können auch die Umwelt entlasten. Wie viel ein Tausch bringt, hängt davon ab, welche Lebensmittel du wählst. <a class=\"cite\" href=\"#quellen/tauschstudie\">[5]</a> <a class=\"cite\" href=\"#quellen/klimabeleg\">[9]</a></p>\n<p class=\"note\"><strong>Und wie schmeckt das?</strong> Probier einmal kräftig gebräunte Pilze in der Tomatensauce. Sie geben ihr eine herzhafte Note. Linsen oder Sojagranulat bringen Biss und können die Portion günstiger machen. <a class=\"cite\" href=\"#quellen/preisbeleg\">[12]</a></p>\n<div class=\"related\"><a href=\"#gesundheit\">Gesundheit</a><a href=\"#umwelt\">Umwelt &amp; Gesellschaft</a></div>\n<div data-tools=\"formen\"></div>\n<a class=\"next\" href=\"#alltag/bolognese/halb\"><small>Umsetzung im Alltag</small>Bolognese in drei Varianten kochen und vergleichen →</a>\n</article>\n<article data-view=\"gesundheit\" hidden>\n<h1>Gesundheit</h1>\n<h2 id=\"grundlagen\">Was macht eine gesunde Ernährung aus?</h2>\n<div class=\"lead\"><div>\n<p>Eine gesunde Ernährung liefert dir genug Energie und alle wichtigen Nährstoffe. Dabei zählt vor allem, wie du die Lebensmittel über den Tag und die Woche kombinierst. <a class=\"cite\" href=\"#quellen/energie\">[1]</a></p>\n<p>Für ein stabiles Gewicht zählt die <strong>Energiebilanz</strong>. Sie ist ausgeglichen, wenn du auf Dauer etwa so viel Energie aufnimmst, wie du verbrauchst. <a class=\"cite\" href=\"#quellen/gewichtbeleg\">[6]</a></p>\n</div><img width=\"1536\" height=\"1024\" src=\"portionen-fruehstueck.webp\" alt=\"Zwei Frühstücksideen mit Käsebrot und Müsli mit Banane.\"></div>\n<h3>Woran erkenne ich gute Nährstoffquellen?</h3>\n<dl>\n<div><dt>Kohlenhydrate</dt><dd>Achte auf die Ballaststoffe. Haferflocken, Vollkornbrot und Bohnen liefern reichlich davon, Weißbrot wenig und Limonade praktisch keine. <a class=\"cite\" href=\"#quellen/energie\">[1]</a></dd></div>\n<div><dt>Eiweiß</dt><dd>Bei Eiweiß zählen die Verdaulichkeit und die Bausteine, die dein Körper nicht selbst herstellen kann. Diese Aminosäuren stecken in günstigen Anteilen in Eiern oder Milch. Bei pflanzlichen Quellen ergänzen sich etwa Reis und Bohnen. <a class=\"cite\" href=\"#quellen/eiweissquellen\">[2]</a></dd></div>\n<div><dt>Fette</dt><dd>Achte auf einen hohen Anteil ungesättigter Fettsäuren, etwa bei Rapsöl, Olivenöl und Nüssen. Butter und Kokosfett enthalten vor allem gesättigte Fettsäuren. <a class=\"cite\" href=\"#quellen/energie\">[1]</a></dd></div>\n<div><dt>Vitamine und Mineralstoffe</dt><dd>Rote Paprika liefert viel Vitamin C, Linsen liefern Eisen. Milch und Joghurt sind gute Calciumquellen. Bei Pflanzendrinks lohnt der Blick aufs Etikett. Ohne Anreicherung steckt oft deutlich weniger Calcium darin. <a class=\"cite\" href=\"#quellen/mikrodaten\">[3]</a></dd></div>\n</dl>\n<div class=\"related\"><a href=\"#ernaehrung/makro\">Mehr über Makronährstoffe</a><a href=\"#ernaehrung/mikro\">Mehr über Mikronährstoffe</a></div>\n<div data-tools=\"grundlagen\"></div>\n<p>Was ist dir gerade wichtig? Vielleicht möchtest du länger satt bleiben, abnehmen oder wissen, was bei Diabetes oder einer Herzerkrankung hilft.</p>\n<h2 id=\"wohlbefinden\">Wie bleibe ich länger satt?</h2>\n<p>Wie lange eine Mahlzeit satt hält, hängt unter anderem von ihrer Größe und ihrem Ballaststoffgehalt ab. Wenn du nach dem Frühstück schnell wieder Hunger hast, kannst du zum Beispiel Vollkornbrot mit deinem gewohnten Belag oder Haferflocken mit Obst probieren. <a class=\"cite\" href=\"#quellen/gewichtbeleg\">[6]</a></p>\n<p>Vergleiche ein Käsebrot mit Cappuccino und eine Schale Haferflocken mit Skyr, Banane und Mandeln. Beide Frühstücke liefern im Beispiel einschließlich Getränk etwa gleich viel Energie. Die Bilder zeigen, wie unterschiedlich groß die Portionen sind. <a class=\"cite\" href=\"#quellen/rezeptdaten\">[11]</a></p>\n<p>Und auf lange Sicht? Wer oft Vollkorn, Gemüse, Obst, Hülsenfrüchte und Nüsse isst, erkrankt in Beobachtungsstudien seltener an Typ-2-Diabetes und Herz-Kreislauf-Erkrankungen. Auch andere Gewohnheiten können mitwirken. <a class=\"cite\" href=\"#quellen/tauschstudie\">[5]</a></p>\n<div data-tools=\"wohlbefinden\"></div>\n<h2 id=\"gewicht\">Ich möchte abnehmen. Wo fange ich an?</h2>\n<p>Für eine Gewichtsabnahme muss der Körper über längere Zeit mehr Energie verbrauchen, als er aufnimmt. Je nach Gewohnheiten kannst du bei Getränken, Zutaten oder Portionsgrößen ansetzen. <a class=\"cite\" href=\"#quellen/gewichtbeleg\">[6]</a></p>\n<p>Trinkst du zu den Mahlzeiten oft Limo? Im Getränkerechner siehst du, wie sich die Energiezufuhr ändert, wenn du ein Glas durch Wasser ersetzt. In der Wochenbilanz kannst du auch einzelne Tage wählen.</p>\n\n<div data-tools=\"gewicht\"></div>\n<h2 id=\"diabetes\">Worauf kommt es bei Typ-2-Diabetes an?</h2>\n<p>Für den Blutzucker zählen unter anderem die Art und die Menge der Kohlenhydrate. Nudeln können weiterhin dazugehören, etwa als Vollkornnudeln mit Gemüse und Linsen. Auch die Linsen liefern Kohlenhydrate. <a class=\"cite\" href=\"#quellen/diabetesbeleg\">[7]</a></p>\n<p>Vergleiche im Rechner zum Beispiel eine ganze und eine halbe Portion Nudeln. Er zeigt, wie sich die glykämische Last ändert, eine Rechengröße für die Kohlenhydratwirkung. Deinen Blutzucker oder eine Insulindosis kann er daraus nicht berechnen. Wenn du Insulin spritzt oder Medikamente mit Unterzuckerungsrisiko nimmst, besprich größere Änderungen mit deinem Diabetesteam. <a class=\"cite\" href=\"#quellen/diabetesbeleg\">[7]</a></p>\n<div class=\"related\"><a href=\"#ernaehrung/kohlenhydrate\">Kohlenhydrate verstehen</a><a href=\"#alltag/bolognese/halb\">Ein Nudelgericht ansehen</a></div>\n<div data-tools=\"diabetes\"></div>\n<h2 id=\"khk\">Was hilft bei koronarer Herzkrankheit (KHK)?</h2>\n<p>Bei einer KHK kann der Herzmuskel zu wenig Sauerstoff bekommen. Eine mediterrane Ernährung kann die Behandlung ergänzen. Für den Anfang könntest du Gemüse in Olivenöl statt Butter anbraten und öfter Bohnen oder Linsen mitkochen. <a class=\"cite\" href=\"#quellen/herzbeleg\">[8]</a></p>\n<p>In einer Studie mit Menschen mit KHK hatten über sieben Jahre rund 17 von 100 in der mediterranen Gruppe ein schweres Herz-Kreislauf-Ereignis. In der fettarmen Gruppe waren es 22 von 100. Wie viel eine einzelne Zutat dazu beitrug, bleibt offen. <a class=\"cite\" href=\"#quellen/herzbeleg\">[8]</a></p>\n<div class=\"related\"><a href=\"#ernaehrung/fette\">Fettqualität verstehen</a></div>\n<div data-tools=\"khk\"></div><p class=\"note\">Die Beispiele dienen der Orientierung. Bei einer Erkrankung hat die mit deinem Behandlungsteam vereinbarte Ernährung Vorrang.</p>\n<a class=\"next\" href=\"#alltag/brot/halb\"><small>Umsetzung im Alltag</small>Was ändert sich, wenn ich weniger Käse aufs Brot lege? →</a>\n</article>\n<article data-view=\"umwelt\" hidden>\n<h1>Umwelt &amp; Gesellschaft</h1>\n<div class=\"lead production\"><div>\n<p>Unsere Ernährung beginnt dort, wo Menschen Getreide anbauen, Gemüse ernten oder Tiere halten. Dafür brauchen sie Boden, Wasser und Energie. Beim Anbau, in der Tierhaltung und beim Transport entstehen Treibhausgase. <a class=\"cite\" href=\"#quellen/klimabeleg\">[9]</a></p>\n<p>Mir ist auch wichtig, unter welchen Bedingungen diese Menschen arbeiten, wie es den Tieren geht und wie viel Lebensraum anderen Lebewesen bleibt. <a class=\"cite\" href=\"#quellen/sozialbeleg\">[13]</a></p>\n</div><img width=\"1600\" height=\"533\" src=\"bilder/umwelt.webp\" alt=\"Menschen bei der Tomatenernte, eine Biene über der Blumenwiese und eine Kuh am Fluss.\"></div>\n<p>Du kannst beim Einkauf auf die Herkunft achten, Reste verwerten oder einzelne Zutaten austauschen. Wie groß der Unterschied sein kann, schauen wir uns an einer Bolognese und einer Brotzeit an.</p>\n<h2 id=\"klima\">Was macht beim Klima einen Unterschied?</h2>\n<p>Um Rinder zu ernähren, braucht es Weideland oder Flächen für den Futteranbau. Bei der Verdauung setzen die Tiere außerdem Methan frei, ein Treibhausgas. In einer britischen Studie war eine Ernährung mit weniger Fleisch im Schnitt mit geringeren Treibhausgasemissionen und weniger Flächenbedarf verbunden. <a class=\"cite\" href=\"#quellen/klimabeleg\">[9]</a></p>\n<p>Du kannst die Tomatensauce zum Beispiel mit Linsen, Sojagranulat oder Rinderhack kochen. Ersetzt du in unserer Bolognese die Hälfte des Hacks durch Sojagranulat, sinkt der Klimafußabdruck im Modell um rund 0,48 kg CO₂-Äquivalente pro Portion. <a class=\"cite\" href=\"#quellen/rezeptdaten\">[11]</a></p>\n<div class=\"related\"><a href=\"#alltag/bolognese/halb\">Den halben Tausch vergleichen</a></div>\n\n<div data-tools=\"klima\"></div>\n<h2 id=\"wasser\">Warum zählt, wo Wasser verbraucht wird?</h2>\n<p id=\"wasserPrinzip\">Regen auf einem Feld und die Bewässerung mit knappem Grundwasser haben unterschiedliche Folgen. Je knapper das Wasser am Anbauort ist, desto stärker zählt der Verbrauch in der Grafik. Die Einheit „Liter-Äquivalente“ beschreibt die Belastung. Sie sagt dir also nicht, wie viele Liter aus dem Hahn fließen. <a class=\"cite\" href=\"#quellen/wasserbeleg\">[10]</a></p>\n<p>Was bedeutet das für eine Brotzeit? Als Belag kommen etwa Käse, Hummus oder Nussmus infrage. Hier vergleichen wir Gouda und Hummus. Im Modell verursacht Hummus weniger Treibhausgase, schneidet aber bei der Wasserknappheit ungünstiger ab. <a class=\"cite\" href=\"#quellen/wasserbeleg\">[10]</a></p>\n<figure id=\"belagbild\" aria-describedby=\"wasserPrinzip\" style=\"margin-top:15px\"></figure>\n<p style=\"margin-top:13px\">Je 30 g Belag entstehen im französischen Modell rund 191 g CO₂e für Gouda und 33 g für Hummus. CO₂e fasst die Wirkung verschiedener Treibhausgase zusammen. Anbauort, Bewässerung und Rezeptur können das Ergebnis verändern. <a class=\"cite\" href=\"#quellen/wasserbeleg\">[10]</a></p>\n<div class=\"related\"><a href=\"#alltag/brot/ganz\">Was ändert sich beim Belag noch?</a></div>\n<div data-tools=\"wasser\"></div>\n<h2 id=\"arbeit\">Wer stellt unsere Lebensmittel her und wie geht es den Tieren?</h2>\n<p>Eine Herkunftsangabe verrät dir wenig über die Arbeitsbedingungen. Bei einer Dose Tomaten kannst du nachfragen. Wie werden Erntekräfte bezahlt? Wer kontrolliert das? Wo können sich Beschäftigte beschweren?</p>\n<p>Bei Käse lohnt sich der Blick auf die Milchviehhaltung. Wie viel Platz haben die Kühe? Wie häufig lahmen sie? Die erste Frage betrifft den Stall, die zweite die Tiere selbst. Für faire Bedingungen tragen auch Unternehmen und Politik Verantwortung. <a class=\"cite\" href=\"#quellen/sozialbeleg\">[13]</a></p>\n<p>Wie viel Fläche der Anbau beansprucht, verrät noch nicht, wo Wildbienen Nahrung finden. Solche Fragen bleiben auch bei einem niedrigen Klimawert offen. <a href=\"#quellen/sozialbeleg\" class=\"cite\">[13]</a></p>\n\n<div data-tools=\"arbeit\"></div>\n<h2 id=\"kosten\">Kann ich mir das leisten?</h2>\n<p>In Modellrechnungen für Länder mit hohen Einkommen sind ausgewogene, stärker pflanzlich ausgerichtete Speisepläne häufig günstiger. Wie viel du tatsächlich ausgibst, hängt unter anderem von Preisen, Packungsgrößen und Resten ab. <a class=\"cite\" href=\"#quellen/preisbeleg\">[12]</a></p>\n<p>Mit den hinterlegten Schätzpreisen kostet die Sojabolognese pro Portion weniger als die Variante mit Rinderhack. Beim Wechsel von Gouda zu Hummus bleibt der Preis bei 30 g Belag fast gleich. <a class=\"cite\" href=\"#quellen/preisbeleg\">[12]</a></p>\n<div data-tools=\"kosten\"></div>\n<a class=\"next\" href=\"#alltag/bolognese/ganz\"><small>Umsetzung im Alltag</small>Was kostet eine Portion Bolognese? →</a>\n</article>\n<article data-view=\"alltag\" hidden>\n<h1>Umsetzung im Alltag</h1>\n<p>Was möchtest du heute kochen? Wähle ein Rezept oder tausche eine einzelne Zutat aus. Du siehst, wie sich Nährwerte, Preis und Klimabilanz verändern. Für den ganzen Tag kannst du mehrere Mahlzeiten zusammenstellen und deinen Einkauf planen.</p>\n<div class=\"dailyPaths\" aria-label=\"Direkt zum Angebot\" role=\"navigation\">\n<a data-live=\"kochbuch\"><strong>Rezepte mit Kochmodus</strong><small>Alle <span data-book-count></span> Rezepte, Zutaten und Kochschritte</small></a>\n<a href=\"#alltag/tauschen\"><strong>Zutaten tauschen</strong><small>Bolognese, Curry und Brotzeit im Vergleich</small></a>\n<a href=\"#alltag/rezeptbilanz\"><strong>Rezeptbilanz</strong><small>Eiweiß, Kalorien und Salz für einen Tag addieren</small></a>\n<a href=\"#alltag/einkaufen\"><strong>Einkauf</strong><small>Etiketten lesen und das Wochenbudget planen</small></a>\n</div>\n<h2 id=\"rezepte\"></h2>\n<p>Im <a data-live=\"kochbuch\">Kochbuch</a> findest du Rezepte nach Zeit, Mahlzeit und Küchengerät. Passe die Portionen an und sieh im Ablauf, welche Schritte du parallel erledigen kannst.</p>\n<div data-tools=\"rezepte\"></div>\n<h2 id=\"tauschen\">Welche Zutaten kann ich tauschen?</h2>\n<p>Wähle ein Gericht und ersetze eine Zutat zur Hälfte oder ganz. Der Vergleich zeigt dir, was sich pro Portion ändert.</p>\n<div class=\"switch\" id=\"dishes\" role=\"group\" aria-label=\"Gericht auswählen\"></div>\n<div class=\"recipe\">\n<div><h3 id=\"recipeName\"></h3>\n<p id=\"recipeLead\"></p>\n<div id=\"ratios\" role=\"group\" aria-label=\"Anteil ersetzen\" class=\"switch\"></div>\n<div aria-live=\"polite\" aria-atomic=\"true\"><p id=\"effect\"></p><p class=\"cost\" id=\"cost\"></p></div>\n<p class=\"small\" style=\"margin-top:5px\"><span id=\"basis\">Schätzpreise für die verwendeten Zutaten vom Dezember 2026.</span> Ganze Packungen können mehr kosten. <a class=\"cite\" href=\"#quellen/preisbeleg\">[12]</a></p>\n</div>\n<figure id=\"swapFigure\"><div class=\"figureTitle\"><strong>Je Portion</strong><button type=\"button\" class=\"pill\" id=\"showAmounts\" aria-pressed=\"false\" aria-controls=\"chart\">Werte anzeigen</button></div><div id=\"chart\"></div><figcaption id=\"caption\"></figcaption></figure>\n</div>\n<div class=\"shop box\"><div>\n<h3 style=\"margin-top:0\">Einkaufsliste</h3>\n<label for=\"portions\">Wie viele Portionen? </label>\n<select id=\"portions\" aria-label=\"Anzahl der Portionen\"><option>1</option><option>2</option><option>3</option><option>4</option><option>5</option><option>6</option></select>\n<p class=\"stockInfo\"><strong>Schon zu Hause?</strong> Hake ab, wovon du genug hast. Die Häkchen gelten für alle Rezeptlisten bis zum Neuladen.</p>\n<div id=\"ingredients\" class=\"ingredients\"></div><p class=\"small\">Reis, Nudeln und Sojagranulat trocken wiegen. <a data-live=\"preise\">Eigene Preise eintragen</a></p>\n</div>\n<div>\n<h3 style=\"margin-top:0\">So geht’s</h3><ol id=\"steps\"></ol>\n<p class=\"note\" id=\"flavour\"></p><p class=\"small\"><span id=\"care\"></span> <a class=\"cite\" href=\"#quellen/kueche\">Küchenhinweise [14]</a></p><div id=\"moreMeals\" class=\"related\"></div>\n<h3>Was steckt dahinter?</h3><div id=\"why\" class=\"related\"></div>\n</div></div>\n<h3 class=\"box\">Eigene Zutaten und Mengen vergleichen</h3>\n<p>Willst du nur einen Teil ersetzen? Stell den Anteil am Regler ein. Für zwei eigene Zutaten kannst du auch unterschiedliche Mengen wählen.</p><div data-tools=\"tauschen\"></div>\n<h2 id=\"planen\">Wie stelle ich Mahlzeiten zusammen?</h2>\n<h3 id=\"rezeptbilanz\">Rezeptbilanz</h3>\n<p>Was kommt bei Frühstück, Mittagessen und Abendessen zusammen? Wähle Rezepte aus dem <a data-live=\"kochbuch\">Kochbuch</a> und ändere die Mengen in halben Portionen.</p>\n<div class=\"planGrid\">\n <div class=\"planChoice\">\n  <label for=\"planRecipe\">Grundrezept auswählen</label>\n  <div class=\"planPick\">\n   <select id=\"planRecipe\" aria-describedby=\"planPreview\"></select>\n   <button id=\"planAdd\" type=\"button\">+ 1 Portion zum Plan</button>\n  </div>\n  <p class=\"small\" id=\"planPreview\"></p>\n </div>\n <div class=\"planSum\">\n  <div role=\"status\" aria-atomic=\"true\">\n   <strong id=\"planCount\">Dein Plan ist leer</strong>\n   <div class=\"planFigures\">\n    <span>Eiweiß<b id=\"planProtein\">–</b></span>\n    <span>Energie<b id=\"planKcal\">–</b></span>\n    <span>Salz<b id=\"planSalt\">–</b></span>\n   </div>\n   <p class=\"small\" id=\"planGaps\" hidden>Bei „offen“ fehlt eine Angabe in mindestens einem Rezept.</p>\n  </div>\n  <p class=\"small\">Angepasste Rezepte kannst du direkt im Kochbuch hinzufügen. Die Schätzung bleibt auf dem Stand beim Hinzufügen. Nachsalzen zählt extra. <a class=\"cite\" href=\"#quellen/rezeptdaten\">[11]</a></p>\n </div>\n <ul id=\"planRows\" aria-label=\"Gewählte Rezepte\" hidden></ul>\n <div class=\"planTips\">\n  <details>\n   <summary>Wie plane ich Eiweiß, Kalorien und Salz?</summary>\n   <p><b>Eiweiß.</b> Schau beim Planen auf den ganzen Tag. Kombiniere zum Beispiel Linsen mit Reis. Hülsenfrüchte und Getreide ergänzen sich bei den Aminosäuren. <a data-live=\"bedarf\">Eiweißbedarf einordnen</a></p>\n   <p><b>Kalorien.</b> Wie viel Energie du brauchst, hängt unter anderem davon ab, wie aktiv du bist. Denk beim Überschlagen auch an Getränke, Snacks und extra Öl.</p>\n   <p><b>Kochsalz.</b> Für gesunde Erwachsene nennt die DGE bis zu 6&nbsp;g am ganzen Tag als Orientierung. Salz aus Brot, Käse und Soßen zählt dazu. <a data-live=\"etikett\">Vergleiche etwa zwei Sojasoßen.</a></p>\n   <p id=\"planSaltIdea\" hidden></p>\n   <p class=\"small\">Deutsche Gesellschaft für Ernährung (DGE) · <a href=\"https://www.dge.de/wissenschaft/referenzwerte/protein/\" target=\"_blank\" rel=\"noopener\">Protein</a>, <a href=\"https://www.dge.de/wissenschaft/referenzwerte/energie/\" target=\"_blank\" rel=\"noopener\">Energie</a> und <a href=\"https://www.dge.de/gesunde-ernaehrung/faq/speisesalz/\" target=\"_blank\" rel=\"noopener\">Speisesalz</a> · geprüft am 19.12.2026</p>\n  </details>\n  <p class=\"small\">Dein Plan bleibt in diesem Tab bis zum Neuladen erhalten.</p>\n </div>\n</div>\n<p>Im separaten Rechner kannst du <a data-live=\"teller\">einzelne Lebensmittel zusammenstellen</a> und die Mahlzeit mit <a data-live=\"teller/tagesziel\">Tageswerten für Eiweiß und Energie</a> vergleichen.</p>\n\n<div data-tools=\"planen\"></div>\n<h2 id=\"einkaufen\">Was kostet mein Einkauf?</h2>\n<p>Im Regal sehen sich viele Produkte ähnlich. <a data-live=\"etikett\">Vergleiche die Etiketten</a> und schau nach, wie viel Salz oder Zucker deine Portion enthält.</p>\n<p>Du brauchst einen Löffel Öl, kaufst aber eine Flasche. Im Wochenbudget siehst du den Kassenpreis und den Wert der Reste getrennt. <a class=\"cite\" href=\"#quellen/preisbeleg\">[12]</a></p><div data-tools=\"einkaufen\"></div>\n\n\n<a class=\"next\" href=\"#ernaehrung\"><small>Zurück zu den Grundlagen</small>Welche Nährstoffe stecken in einer Mahlzeit? →</a>\n</article>\n<article data-view=\"themen\" id=\"explore\" hidden></article>\n<article data-view=\"sitemap\" id=\"siteMap\" hidden>\n<h1>Sitemap</h1>\n<p>Wähle ein Kapitel für den Einstieg oder öffne einen Zweig für die einzelnen Seiten, Grafiken und Rechner.</p>\n<div id=\"mapRoot\"></div>\n<div id=\"mapTree\"></div>\n<div id=\"mapMore\"></div>\n</article>\n<article data-view=\"quellen\" hidden>\n<h1>Quellen</h1>\n<p>Die Zahlen in eckigen Klammern führen direkt zum Beleg. Hier kannst du auch nach Kapitel nachschlagen.</p>\n\n<nav class=\"tabs sourceChapters\" aria-label=\"Quellen nach Kapitel\"><a href=\"#quellen/belege-ernaehrung\">Grundlagen der Ernährung</a><a href=\"#quellen/belege-gesundheit\">Gesundheit</a><a href=\"#quellen/belege-umwelt\">Umwelt &amp; Gesellschaft</a><a href=\"#quellen/belege-alltag\">Umsetzung im Alltag</a></nav>\n<p class=\"sourceKey\"><strong>Empfehlungen</strong> geben Orientierung für eine bestimmte Gruppe. <strong>Studien</strong> zeigen, was bei den untersuchten Menschen beobachtet oder getestet wurde. <strong>Modellrechnungen</strong> zeigen, was sich unter festgelegten Annahmen ändert.</p>\n<div class=\"dataRoutes\"><a data-live=\"quellen\"><strong>Daten und Rechenwege →</strong>Wie berechnet Foodie die Werte und wo liegen die Grenzen?</a><a data-live=\"atlas\"><strong>Lebensmitteldaten →</strong>Welche Werte und Quellen gibt es für eine bestimmte Zutat?</a></div>\n<p class=\"small\">Abgleich vom 19.12.2026 · <a data-live=\"autor\">Über Foodie</a></p>\n<div id=\"backref\" class=\"jump\"></div>\n\n<h2 id=\"belege-ernaehrung\">Grundlagen der Ernährung</h2><p class=\"small\"><a data-live=\"bedarf\">Eiweißrechner mit Quellen</a> · <a data-live=\"mix\">Aminosäuren im Vergleich</a> · <a data-live=\"ernaehrung\">Nährstofftabelle</a> · <a data-live=\"fragen\">Studien zu Ernährungsfragen</a> · <a data-live=\"leben\">Empfehlungen für Lebensphasen</a></p>\n<section class=\"ref\" id=\"energie\"><h3>[1] Makronährstoffe und Vollkorn</h3>\n<p>Das Bundeszentrum für Ernährung erklärt <a href=\"https://www.bzfe.de/essen-und-gesundheit/naehrstoffe/kohlenhydrate\">Kohlenhydrate</a> und <a href=\"https://www.bzfe.de/essen-und-gesundheit/naehrstoffe/fette\">Fette</a>. Die <a href=\"https://www.dge.de/gesunde-ernaehrung/faq/energiezufuhr/\">Deutsche Gesellschaft für Ernährung (DGE)</a> erklärt den Energiebedarf und die Energiegehalte. Die <a href=\"https://www.who.int/news-room/fact-sheets/detail/healthy-diet\">Weltgesundheitsorganisation (WHO)</a> beschreibt die Rolle von Vielfalt, Ballaststoffen und ungesättigten Fetten. Die <a href=\"https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/dge-empfehlungen/\">Empfehlungen zu Lebensmitteln</a> richten sich an gesunde Erwachsene von 18 bis 65 Jahren mit Mischkost.</p></section>\n<section class=\"ref\" id=\"eiweissquellen\"><h3>[2] Eiweiß und Aminosäuren</h3><p><a href=\"https://www.bzfe.de/essen-und-gesundheit/naehrstoffe/proteine\">Bundeszentrum für Ernährung · Proteine</a> und <a href=\"https://www.dge.de/gesunde-ernaehrung/faq/ausgewaehlte-fragen-und-antworten-zu-protein-und-unentbehrlichen-aminosaeuren/\">DGE · Protein und unentbehrliche Aminosäuren</a>. Eiweißmenge und Aminosäuremuster sind unterschiedliche Merkmale. Die <a href=\"https://www.fao.org/4/i3124e/i3124e.pdf#page=38\">FAO, Tabelle 5</a> gibt das Vergleichsmuster für ältere Kinder, Jugendliche und Erwachsene an. Der Rechner vergleicht Mengen je Gramm Eiweiß. Die Verdaulichkeit ist darin nicht enthalten.</p></section>\n<section class=\"ref\" id=\"mikrodaten\"><h3>[3] Vitamine und Mineralstoffe</h3><p>Bundeszentrum für Ernährung · <a href=\"https://www.bzfe.de/essen-und-gesundheit/naehrstoffe/vitamine\">Vitamine</a> und <a href=\"https://www.bzfe.de/essen-und-gesundheit/naehrstoffe/mineralstoffe\">Mineralstoffe und Aufnahme von Eisen</a>. DGE · <a href=\"https://www.dge.de/gesunde-ernaehrung/faq/vitamin-c/\">Vitamin C</a>, <a href=\"https://www.dge.de/gesunde-ernaehrung/faq/eisen/\">Eisen</a>, <a href=\"https://www.dge.de/gesunde-ernaehrung/faq/calcium/\">Calcium</a> und <a href=\"https://www.dge.de/gesunde-ernaehrung/faq/pflanzliche-milchalternativen/\">Pflanzendrinks</a>. Die Beispiele zu Paprika, Linsen, Milch und Sojadrinks findest du in der <a data-live=\"ernaehrung\" data-from=\"gesundheit/grundlagen\">Nährstofftabelle</a> und im <a data-live=\"atlas\">Lebensmittelverzeichnis</a>. Wähle „Vitamine“ für Vitamin C oder „Mineralstoffe“ für Eisen und Calcium. Anreicherung und Rezepturen variieren je nach Produkt. Vitamin C kann die Aufnahme von Nicht-Hämeisen in derselben Mahlzeit verbessern.</p></section>\n<section class=\"ref\" id=\"formenbeleg\"><h3>[4] Ernährungsformen</h3><p><a href=\"https://www.dge.de/fileadmin/dok/gesunde-ernaehrung/faq/DGE-FAQ-pflanzenbasierte_Ernaehrung-2023.pdf#page=3\">DGE · Pflanzenbetonte Ernährung</a> und <a href=\"https://www.dge.de/gesunde-ernaehrung/faq/faqs-vegane-ernaehrung/\">DGE · Vegane Ernährung und Vitamin B₁₂</a>. Die Übersicht orientiert sich an gesunden Erwachsenen. Auch bei veganer Ernährung kommt es auf eine ausgewogene Lebensmittelauswahl und eine gesicherte Versorgung mit den kritischen Nährstoffen an.</p><p><strong>Bei veganer Ernährung</strong> verdienen neben B₁₂ und Jod auch Eiweiß, langkettige Omega-3-Fettsäuren (EPA und DHA), Vitamin B₂ und D, Calcium, Eisen, Zink, Selen und eventuell Vitamin A Aufmerksamkeit. In Schwangerschaft und Stillzeit, im Kindes- und Jugendalter sowie im höheren Alter gibt die DGE wegen begrenzter Daten keine pauschale Empfehlung für oder gegen vegane Ernährung. Sie empfiehlt qualifizierte Beratung. <a data-live=\"leben\">Besondere Lebensphasen</a> · <a data-live=\"ersatz\">Nährstoffe beim Austausch vergleichen</a></p></section>\n<h2 id=\"belege-gesundheit\">Gesundheit</h2>\n<section class=\"ref\" id=\"tauschstudie\"><h3>[5] Langfristige Ernährungsweisen</h3><p><a href=\"https://www.dge.de/fileadmin/dok/gesunde-ernaehrung/faq/DGE-FAQ-pflanzenbasierte_Ernaehrung-2023.pdf#page=3\">DGE · Zusammenfassung auf Seite 3</a> und <a href=\"https://pubmed.ncbi.nlm.nih.gov/40789787/\">Übersicht zu Typ-2-Diabetes</a>. Die Auswahl der Lebensmittel ist entscheidend. <a href=\"https://link.springer.com/article/10.1186/s12916-023-03093-1\">Neuenschwander und Team, 2023</a> untersuchten unter anderem den rechnerischen Tausch von verarbeitetem Fleisch gegen Hülsenfrüchte in Beobachtungsstudien. In acht Kohorten verglichen sie rechnerisch 50 g weniger verarbeitetes Fleisch und 50 g mehr Hülsenfrüchte pro Tag. Herz-Kreislauf-Ereignisse einschließlich Todesfällen traten seltener auf (zusammengefasste Hazard Ratio 0,77, 95-%-Konfidenzintervall 0,68 bis 0,87). Das entspricht einer um 23 % niedrigeren relativen Rate. Wie viele von 100 Menschen persönlich profitieren würden, lässt sich daraus allein nicht ableiten. Die Studien zeigen Zusammenhänge. Sie können den Effekt einer einzelnen Mahlzeit nicht vorhersagen. Das Team nennt eine Finanzierung durch die Alpro Foundation.</p></section>\n<section class=\"ref\" id=\"gewichtbeleg\"><h3>[6] Sättigung und Gewicht</h3><p>Die DGE erklärt, wann die <a href=\"https://www.dge.de/gesunde-ernaehrung/faq/energiezufuhr/\">Energiebilanz</a> ausgeglichen ist und wie <a href=\"https://www.dge.de/gesunde-ernaehrung/faq/ausgewaehlte-fragen-und-antworten-zu-ballaststoffen/\">Ballaststoffe</a> und <a href=\"https://www.dge.de/wissenschaft/fachinformationen/niedrige-energiedichte-bei-lebensmitteln/\">Energiedichte</a> die Sättigung beeinflussen können. Die <a href=\"https://register.awmf.org/assets/guidelines/050-001l_S3_Praevention-Therapie-Adipositas_2024-10.pdf#page=142\">S3-Leitlinie Adipositas</a> und <a href=\"https://www.nice.org.uk/guidance/ng246/chapter/Physical-activity-and-diet\">NICE NG246, Abschnitt 1.16</a> behandeln die Gewichtsabnahme bei Erwachsenen mit Übergewicht oder Adipositas.</p><p><a href=\"https://pmc.ncbi.nlm.nih.gov/articles/PMC3880593/\">Hall und Team, 2011</a> modellieren die Anpassung des Energieverbrauchs. Aus der Energiedifferenz einer einzelnen Mahlzeit lässt sich keine Gewichtsänderung vorhersagen. <a href=\"https://pubmed.ncbi.nlm.nih.gov/40909191/\">Krafttraining</a> und <a href=\"https://pubmed.ncbi.nlm.nih.gov/43119536/\">Eiweißzufuhr</a> wurden unter anderem anhand der fettfreien Masse untersucht.</p><div class=\"related\"><a data-live=\"abnehmen/bilanz\">Wochenbilanz</a><a data-live=\"abnehmen/fxCurve\">Gewichtsmodell</a><a data-live=\"muskeln\">Muskeln erhalten</a></div></section>\n<section class=\"ref\" id=\"diabetesbeleg\"><h3>[7] Typ-2-Diabetes und Portionen</h3><p><a href=\"https://www.diabinfo.de/leben/typ-2-diabetes/behandlung/ernaehrung.html\">diabinfo</a> und die <a href=\"https://pubmed.ncbi.nlm.nih.gov/37069434/\">europäischen Ernährungsempfehlungen der EASD</a> erklären, welche Rolle die Auswahl der Kohlenhydrate spielt. <a href=\"https://www.diabetes.org.uk/living-with-diabetes/eating/carbohydrates-and-diabetes/glycaemic-index-and-diabetes\">Diabetes UK</a> erläutert die Grenzen des glykämischen Index. <a href=\"https://www.diabinfo.de/leben/info-ecke/haeufige-fragen/im-notfall.html\">diabinfo</a> erklärt das Risiko einer Unterzuckerung. Die <a href=\"https://glycemicindex.com/faqs/\">Formel für die glykämische Last</a> kombiniert einen mittleren Testwert mit der Kohlenhydratmenge einer Portion.</p><p><a href=\"https://www.bmj.com/content/374/bmj.n1651\">Chiavaroli und Team, 2021</a> verglichen ganze Speisepläne bei Diabetes. Der Langzeitblutzucker (HbA1c) lag bei niedrigerem Index oder niedrigerer Last im Mittel um 0,31 Prozentpunkte niedriger. Für das Körpergewicht fand eine <a href=\"https://www.cochrane.org/evidence/CD005105_do-low-glycaemic-index-or-low-glycaemic-load-diets-help-people-overweight-or-obesity-lose-weight\">andere Übersicht bei Übergewicht oder Adipositas</a> dagegen kaum einen Unterschied. Das sind zwei verschiedene Fragen.</p><div class=\"related\"><a data-live=\"abnehmen/portion\">Portionsrechner</a><a data-live=\"abnehmen/faser\">Ballaststoffvergleich</a></div></section>\n<section class=\"ref\" id=\"herzbeleg\"><h3>[8] Koronare Herzkrankheit</h3><p>IQWiG · <a href=\"https://www.gesundheitsinformation.de/koronare-herzkrankheit-khk.html\">Krankheitsbild</a> und <a href=\"https://www.gesundheitsinformation.de/was-kann-ich-selbst-fuer-herz-und-gefaesse-tun.html\">Ernährung und Fettqualität</a>. In der randomisierten <a href=\"https://pubmed.ncbi.nlm.nih.gov/35525255/\">CORDIOPREV-Studie, 2022</a> erreichten 87 von 502 Personen unter mediterraner Ernährung und 111 von 500 unter fettarmer Ernährung den kombinierten Endpunkt, etwa Herzinfarkt, Schlaganfall oder einen Eingriff zur Wiederherstellung der Durchblutung. Beide Gruppen wurden ernährungsfachlich betreut. Die Studie fand an einem Zentrum statt. Rund 83 % waren Männer. Sie untersuchte Menschen mit bereits bestehender KHK.</p><p>Die <a href=\"https://www.cochrane.org/evidence/CD004937_modest-salt-reduction-lowers-blood-pressure-all-ethnic-groups-all-levels-blood-pressure-without\">Cochrane-Übersicht</a> untersucht den Blutdruck. Das ist ein anderer Endpunkt als die Zahl der Menschen mit einem Herzinfarkt. Eine <a href=\"https://www.bmj.com/content/368/bmj.m315\">zweite Übersicht mit 133 Studien</a> fand ebenfalls einen niedrigeren Blutdruck bei geringerer Natriumzufuhr. Der <a href=\"https://www.dge.de/gesunde-ernaehrung/faq/speisesalz/\">DGE-Orientierungswert für Salz</a> gilt für den ganzen Tag.</p><div class=\"related\"><a data-live=\"wirkung\">Ernährung bei KHK</a><a data-live=\"wirkung/blutdruck\">Salz und Blutdruck</a><a data-live=\"visualisierungen/salz\">Salz je Zutat</a></div></section>\n<h2 id=\"belege-umwelt\">Umwelt &amp; Gesellschaft</h2>\n<section class=\"ref\" id=\"klimabeleg\"><h3>[9] Treibhausgase und Flächenbedarf</h3><p><a href=\"https://www.umweltbundesamt.de/themen/landwirtschaft/landwirtschaft-umweltfreundlich-gestalten/fragen-antworten-zu-tierhaltung-ernaehrung\">Umweltbundesamt · Tierhaltung</a> und <a href=\"https://pubmed.ncbi.nlm.nih.gov/37474804/\">Scarborough und Team, 2023</a>. Die britische Studie verknüpft Angaben von 55.504 Personen mit Ökobilanzen. Sie vergleicht Ernährungsweisen bei gleicher Energiezufuhr (2.000 kcal pro Tag). Daraus lassen sich keine exakten Einsparungen für einen einzelnen Einkauf ablesen. Für die Beispiele mit Fleisch nutzt Foodie <a href=\"https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=13\">ifeu 2020, Seiten 13–14</a> für Deutschland, Bezugsjahr 2019, bis zum Einzelhandel. Bei der Hähnchenbrust steht der Durchschnittswert für Hähnchen.</p>\n<p>Die <a href=\"https://www.umweltbundesamt.de/system/files/medien/11850/publikationen/2026-11/164_2026_TEXTE.pdf#page=112\">UBA-Studie 164/2026, Tabelle 22</a> modelliert dagegen die gesamte Ernährung pro Person und Jahr mit Getränken und Konsumphase, ohne Verpackung. Aus 936 und 848 von insgesamt 2.867 kg CO₂e ergeben sich rund 62 % für Pflanzenbau einschließlich Futteranbau, Tierhaltung und Fischfang. Eine andere Frage beantwortet <a href=\"https://www.umweltbundesamt.de/system/files/medien/11850/publikationen/2026-11/164_2026_TEXTE.pdf#page=113\">Tabelle 23</a>. Bis zum Handel und ohne Getränke entfallen 71 % der Treibhausgase der Lebensmittel auf tierische Produkte. Die beiden Prozentwerte beziehen sich auf verschiedene Gesamtsummen.</p>\n<p>Für Tomaten siehe <a href=\"https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=10\">ifeu, Tabelle 1</a>. Die <a href=\"https://www.ndr.de/ratgeber/verbraucher/Saisonkalender-fuer-heimisches-Gemuese-Obst-und-Salat,saisonkalender106.html\">Angebotsmonate</a> enthalten auch Lagerware. Fünf Kennzahlen vergleichen wir für die in Foodie abgebildeten Produkte aus <a href=\"https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=19\">Tabelle 7</a> und den zugehörigen Klimatabellen. <a href=\"https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=7\">Seite 7</a> erklärt, wie ifeu die Wasserknappheit im jeweiligen Land und den Bedarf an nicht erneuerbarer Primärenergie berücksichtigt.</p>\n<p>Wie viel davon ist Transport? Die <a href=\"https://data.ademe.fr/data-fair/api/v1/datasets/agribalyse-31-detail-par-etape/raw\">ADEME-Phasentabelle (CSV)</a> liefert dafür zwei verschiedene Antworten. Bei Tomaten und Linsen teilen wir jeweils den Transportwert durch die Summe der sechs Phasen, getrennt für Klima und Umweltgesamtwert.</p>\n<div class=\"related\"><a data-live=\"umwelt\">Tomaten</a><a data-live=\"umwelt/kalender\">Kalender</a><a data-live=\"umwelt/ecoInputs\">Portionen</a><a data-live=\"umwelt/envAxis\">Punktdiagramm</a><a data-live=\"umwelt/tabelle\">Tabelle</a><a data-live=\"umwelt/chain\">Phasen</a><a data-live=\"visualisierungen/phasen\">Alle Wirkungen</a></div></section>\n<section class=\"ref\" id=\"wasserbeleg\"><h3>[10] Wasser und Brotbelag</h3><p><a href=\"https://pubmed.ncbi.nlm.nih.gov/31756252/\">Harris und Team, 2020</a> unterscheiden Regenwasser von Oberflächen- und Grundwasser. Unsere Grafik nutzt für beide Beläge den französischen Datensatz AGRIBALYSE 3.2 der ADEME. Je kg haben <a href=\"https://agribalyse.ademe.fr/app/aliments/12736\">Gouda</a> und <a href=\"https://agribalyse.ademe.fr/app/aliments/25621\">Hummus</a> Klimawerte von 6,37 und 1,11 kg CO₂e. Der knappheitsgewichtete Wasserindikator liegt bei 0,861 und 1,27 m³ depriv. je kg. Für 30 g multiplizieren wir die Werte mit 0,03. Umgerechnet sind das 25,8 und 38,1 Liter-Äquivalente. Die Ergebnisse sind modellierte Auswirkungen, keine Messung an deiner Packung.</p>\n<p>Der <a href=\"https://data.ademe.fr/data-fair/api/v1/datasets/agribalyse-31-synthese/raw\">ADEME-Datensatz (CSV)</a> enthält 16 gewichtete Wirkungen im Gesamtwert. Vier davon zeigt Foodie einzeln. Die <a href=\"https://doc.agribalyse.fr/documentation/nous-contactez/foire-aux-questions\">Datenqualität (DQR)</a> reicht von 1 (sehr gut) bis 5 (sehr gering). Die Markierung ab 3 ist eine Lesehilfe von Foodie. Für Skyr und körnigen Frischkäse bleibt die Umweltbewertung offen.</p>\n<div class=\"related\"><a href=\"#umwelt/belagbild\">Wie unterscheiden sich zwei Brotbeläge?</a><a data-live=\"visualisierungen/belag\">Brotvergleich</a><a data-live=\"visualisierungen/umweltwert\">Vier Wirkungen</a><a data-live=\"visualisierungen/flaechen\">Quadrate</a><a data-live=\"visualisierungen/datenqualitaet\">Datenqualität</a></div></section>\n<section class=\"ref\" id=\"sozialbeleg\"><h3>[13] Gesellschaft und Tierwohl</h3><p>Das <a href=\"https://doi.org/10.12767/buel.vi230.308\">Gutachten des Wissenschaftlichen Beirats für Agrarpolitik, Ernährung und gesundheitlichen Verbraucherschutz</a> berücksichtigt soziale Mindeststandards, Gesundheit, Umwelt und Tierwohl. Die Fragen im Text sind Anregungen zur Prüfung. Es liegen keine Angaben zu den konkreten Betrieben der Beispielrezepte vor.</p>\n<p>Die <a href=\"https://www.efsa.europa.eu/de/plain-language-summary/welfare-dairy-cows\">EFSA zu Milchkühen</a> beschreibt Haltungsbedingungen und Beobachtungen am Tier, darunter Lahmheit. Die WHO erläutert <a href=\"https://www.who.int/news-room/fact-sheets/detail/one-health\">One Health</a> und <a href=\"https://www.who.int/news-room/fact-sheets/detail/antimicrobial-resistance\">Antibiotikaresistenzen</a>.</p>\n<p>Die <a href=\"https://www.destatis.de/DE/Themen/Branchen-Unternehmen/Landwirtschaft-Forstwirtschaft-Fischerei/Landwirtschaftliche-Betriebe/Tabellen/arbeitskraefte-bundeslaender.html\">Agrarstrukturerhebung 2023</a> unterscheidet Arbeitskräfte und Arbeitsleistung. Die <a href=\"https://www.destatis.de/DE/Themen/Querschnitt/Weihnachten/Advent/_inhalt2025.html\">Einfuhrstatistik für Haselnüsse 2024</a> beschreibt Warenmengen. Die <a href=\"https://www.ilo.org/projects-and-partnerships/projects/elimination-worst-forms-child-labour-seasonal-agriculture-hazelnut-0\">Internationale Arbeitsorganisation</a> dokumentiert Maßnahmen gegen Kinderarbeit bei der Haselnussernte in der Türkei. Eine Verstoßquote lässt sich aus den Importen nicht ableiten. <a href=\"https://ec.europa.eu/eurostat/en/web/products-eurostat-news/w/ddn-20261007-2\">Eurostat 2025</a> fragt nach der Bezahlbarkeit einer Mahlzeit in der EU. Die drei Anteile haben unterschiedliche Bezugsgrößen.</p><div class=\"related\"><a data-live=\"gesellschaft\">Lieferketten</a><a data-live=\"onehealth\">One Health</a></div></section>\n<h2 id=\"belege-alltag\">Umsetzung im Alltag</h2>\n\n<section class=\"ref\" id=\"rezeptdaten\"><h3>[11] Was die Grafiken vergleichen</h3><p>Max Rubner-Institut · <a href=\"https://blsdb.de/download\">Bundeslebensmittelschlüssel 4.0, 2025</a>, <a href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a>. Die Angaben je 100 g wurden für die Rezeptmengen neu berechnet. <a href=\"#ernaehrung/makrobild\">Zur Grafik</a>. <a href=\"https://github.com/bummsgeordy/Foodie/blob/main/LEBENSMITTEL.md\">Lebensmittel und Einzelnachweise</a>.</p>\n<p>Beim <a data-live=\"etikett\">Lesen der Packung</a> hilft die <a href=\"https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:02011R1169-20250401\">EU-Lebensmittelinformationsverordnung</a>. Die Zutaten stehen grundsätzlich nach Gewicht bei der Herstellung geordnet. Die Nährwerttabelle erlaubt einen Vergleich je 100 g oder 100 ml. Ihre Referenzmengen sind pauschal. Die Herstellerangaben sind beim Produkt verlinkt.</p>\n<p>Im <a data-live=\"kochbuch\">Kochbuch</a> summiert Foodie die Beiträge der Zutaten entlang der Pfeile. Die Ziele sind einstellbare Beispiele. Fehlende Angaben führen zu ausdrücklich gekennzeichneten Teilsummen. Das Klimamodell berücksichtigt die Herstellung bis zum Einkauf, ohne Energie für die eigene Küche.</p>\n<p><b>Energieanteile.</b> Jedes Gramm Kohlenhydrate oder Eiweiß zählt mit 4 kcal, jedes Gramm Fett mit 9 kcal. Foodie teilt jeden Beitrag durch die Summe dieser drei Beiträge und ordnet Rundungsreste dem größten Anteil zu. Ballaststoffe bleiben hier außen vor. Die Grafik beschreibt das Rezept. <a href=\"#quellen/energie\">Grundlagen [1]</a></p>\n<p><b>Zutatentausch.</b> Die Balken vergleichen je Portion 110 g rohes Hack mit 45 g trockenem Sojagranulat, 120 g rohe Hähnchenbrust mit 120 g Tofu oder je 30 g Belag. Beim halben Tausch in der Bolognese ersetzen 22,5 g trockenes Sojagranulat 55 g rohes Rinderhack. Die Ballaststoffe steigen um 4,1 g. Die berechnete Klimawirkung sinkt um rund 0,48 kg CO₂e je Portion. Die <a href=\"https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=13\">ifeu-Tabelle 3, Nr. 16 und 23</a> gibt 9,2 kg CO₂e je kg Rinderhack und 1,0 kg CO₂e je kg Sojagranulat an. Jede Zeile beginnt bei null und hat eine eigene Skala. Die übrigen Zutaten bleiben gleich. Für die Klimawirkung der warmen Gerichte gelten die <a href=\"#quellen/klimabeleg\">deutschen ifeu-Werte [9]</a>, beim Brot die <a href=\"#quellen/wasserbeleg\">französischen AGRIBALYSE-Werte [10]</a>.</p>\n<p><b>Frühstück.</b> Beim <a data-live=\"abnehmen/volumen\">Vergleich der Portionsgrößen</a> liefern beide Frühstücke je rund 540 kcal. Die Milch im Cappuccino zählt bei der Energie mit. Das Volumen bezieht sich nur auf die Speisen. <a href=\"https://github.com/bummsgeordy/Foodie/blob/main/QUELLEN.md#tagesvergleich\">Zutaten und Volumenschätzung</a></p>\n<p><b>Ganze Gerichte.</b> Für die 15 Varianten rechnet Foodie mit dem essbaren Anteil vor dem Kochen. Bei der 600-kcal-Ansicht wird jede Grammangabe mit 600 geteilt durch den Energiegehalt der Rezeptportion multipliziert. Das ist eine Vergleichsgröße. Beim Curry stehen hier 150 g Hähnchenbrust oder 160 g Tofu im Rezept. Der Tauschregler hält das Gewicht bei 120 g konstant. Garmengen, Garverluste und zusätzliches Würzen können die Ergebnisse verändern.</p>\n<p><b>Prozent vom Tageswert.</b> Foodie verwendet die Orientierung der DGE für gesunde Erwachsene. Pro Tag gelten mindestens <a href=\"https://www.dge.de/gesunde-ernaehrung/faq/ausgewaehlte-fragen-und-antworten-zu-ballaststoffen/\">30 g Ballaststoffe</a>, bis zu <a href=\"https://www.dge.de/gesunde-ernaehrung/faq/speisesalz\">6 g Salz</a> und höchstens <a href=\"https://www.dge.de/wissenschaft/referenzwerte-tool/filter/684/635\">10 % der Energie aus gesättigten Fettsäuren</a>. Ein Tag allein zeigt keine langfristige Versorgung.</p>\n<div class=\"related\"><a data-live=\"visualisierungen/mahlzeiten\">15 Varianten</a><a data-live=\"visualisierungen/salz\">Salz je Zutat</a><a data-live=\"visualisierungen/rezeptwechsel\">Zwei Rezepte</a><a data-live=\"klein\">Tauschregler</a><a data-live=\"tage\">Beispieltage</a></div>\n<p>Die Kochideen stehen im <a data-live=\"gerichte\">Rezeptvergleich</a>. Für den sicheren Umgang mit Geflügel siehe <a href=\"https://www.bfr.bund.de/fragen-und-antworten/thema/ausgewaehlte-fragen-und-antworten-zu-gefluegelfleisch/\">Bundesinstitut für Risikobewertung</a>.</p></section>\n<section class=\"ref\" id=\"preisbeleg\"><h3>[12] Preisbeispiele</h3><p><a href=\"https://pubmed.ncbi.nlm.nih.gov/34715058/\">Springmann und Team, 2021</a> modellierten verschiedene Speisepläne. Die Kosten unterschieden sich je nach Land und Speiseplan. Die Studie liefert keine deutschen Ladenpreise.</p><p><b>Für die Rezepte</b> verwendet Foodie eigene <a href=\"https://github.com/bummsgeordy/Foodie/blob/main/QUELLEN.md#preisquellen\">Beispielpreise vom 12. und 13. Dezember 2026</a>. Ein Link zum Geschäft kann heute einen anderen Preis zeigen. Foodie rechnet mit dem auf Cent gerundeten Grundpreis je kg bzw. Liter und rundet den Gesamtbetrag am Ende. Die Kosten umfassen nur die Zutaten. Eigene Preise im Preisrechner ersetzen die Beispielpreise für die Kostenberechnung. </p><p><b>Beim Einkauf</b> wird die benötigte Menge auf ganze Packungen aufgerundet. Beim Rezept kannst du vorrätige Zutaten abhaken. Dann entfallen ihre Packungen beim Einkauf. Der Preis pro Portion berücksichtigt weiterhin alle Zutaten. Der Wochenplan startet mit leerem Vorrat und zeigt auch den Restwert. Bei eigenen Grundpreisen bleibt die Größe der Beispielpackung gleich.</p>\n<div class=\"related\"><a data-live=\"preise\">Preisrechner</a><a data-live=\"gerichte\">Rezept und Einkauf</a><a data-live=\"gesellschaft/budgetInputs\">Preis pro Portion</a><a data-live=\"budget\">Wochenbudget</a><a data-live=\"visualisierungen/preis-protein\">Preis und Eiweiß</a><a data-live=\"visualisierungen/proteinpreis\">Eiweißpreis</a></div></section>\n<section class=\"ref\" id=\"kueche\"><h3>[14] Sicher kochen und aufbewahren</h3>\n<p>Das <a href=\"https://www.bfr.bund.de/fragen-und-antworten/thema/lebensmittelinfektionen-im-privathaushalt-quellen-erkennen-risiken-vermeiden\">Bundesinstitut für Risikobewertung</a> empfiehlt getrennte Utensilien für rohe und verzehrfertige Zutaten. Hände gründlich mit Seife waschen. Beim Durchgaren und Wiedererwärmen überall mindestens 70 °C für zwei Minuten erreichen. <a href=\"https://www.bfr.bund.de/fragen-und-antworten/thema/ausgewaehlte-fragen-und-antworten-zu-gefluegelfleisch/\">Rohes Geflügel</a> vor dem Garen nicht abwaschen.</p>\n<p>Für Reisreste folgt Foodie der britischen <a href=\"https://www.gov.uk/government/publications/home-food-fact-checker/home-food-fact-checker\">Food Standards Agency</a>. Rasch in kleinen Portionen abkühlen, möglichst innerhalb einer Stunde. Im Kühlschrank aufbewahren, innerhalb von 24 Stunden essen und höchstens einmal wieder aufwärmen.</p>\n<p><b>Getrocknete Kidneybohnen</b> 6–12 Stunden einweichen, das Wasser wechseln und in frischem Wasser bei 100 °C mindestens 30 Minuten kochen, bis sie weich sind. Falls nötig länger kochen. <a href=\"https://www.efsa.europa.eu/en/news/lectins-food-undercooked-beans-pose-health-risk-says-efsa\">EFSA zu Lektinen</a>.</p>\n<p>Bei getrockneten Hülsenfrüchten hängen Einweichzeit und Garzeit von der Sorte ab. Die Packungsangaben beachten und vollständig garen. Konserven sind bereits gegart. <a href=\"https://www.bzfe.de/kueche-und-alltag/vom-acker-bis-zum-teller/huelsenfruechte/huelsenfruechte-vom-einkauf-in-die-kueche\">Bundeszentrum für Ernährung</a>. Zeiten in den Rezepten sind Schätzungen für die Küche.</p>\n<div class=\"related\"><a data-live=\"gerichte\">Rezepte</a><a data-live=\"kochen\">Tipps zur Zubereitung</a><a data-live=\"alltag\">Unterwegs essen</a></div></section>\n</article></main>\n<slot name=\"fachseiten\"></slot>\n<footer>\n<div class=\"footerNav\" role=\"navigation\" aria-label=\"Seitennavigation\"></div>\n<div class=\"footerInfo\"><div>\n<strong>Direkt zum Beispiel</strong>\n<a data-live=\"kochbuch\">Rezepte mit Kochmodus</a>\n<a href=\"#alltag/planen\">Mahlzeiten planen</a>\n<a data-live=\"einstieg/wissen\">Fragen aus dem Alltag</a>\n<a data-live=\"einstieg/ausprobieren\">Schneller Vergleich</a>\n<a data-live=\"atlas\">Lebensmitteldaten</a>\n</div><div>\n<strong>Hintergrund</strong>\n<a data-live=\"autor\">Über Foodie</a>\n<a data-live=\"quellen\">Daten und Rechenwege</a>\n<button type=\"button\" class=\"sharePage\">Seite teilen</button>\n</div><div>\n<strong>Mitwirken</strong>\n<a href=\"https://github.com/bummsgeordy/Foodie/issues\">Fehler oder Vorschläge melden ↗</a>\n<a href=\"https://github.com/bummsgeordy/Foodie#readme\">Dokumentation auf GitHub ↗</a>\n</div></div>\n<p class=\"fxSources\">Konzept und Redaktion von <a href=\"https://github.com/bummsgeordy\">@bummsgeordy</a> · Mit Codex programmiert. Allgemeine Informationen, keine individuelle medizinische Beratung.</p>\n<p>Illustrationen und Rezeptbilder wurden mit KI erstellt. Maßgeblich sind die Mengen im Rezept.</p>\n</footer>\n";
// Ein gemeinsamer Rahmen um die Kapitel und die älteren, interaktiven Fachseiten.
const frame=document.getElementById('pageFrame');
frame.slot='fachseiten';
host.append(frame);
shadow.querySelector('.footerNav').innerHTML=shadow.querySelector('#full .links').innerHTML;
const guideURL=key=>toolURL(key==='start'?'einstieg':'einstieg/kapitel/'+key);
function toolURL(key,from){
 const url=urlOf('#'+key);
 if(from)url.searchParams.set('von',from);
 else url.searchParams.delete('von');
 return url.href;
}
function linkGuide(root){
 for(const a of root.querySelectorAll('a[href^="#"]:not([data-route])')){
  const key=a.getAttribute('href').slice(1);
  a.dataset.route=key;
  a.href=guideURL(key);
 }
}
const site=toolURL;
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

const $=id=>shadow.getElementById(id);
const titles={start:'Startseite',grafiken:'Grafiken',rechner:'Rechner',ernaehrung:'Grundlagen der Ernährung',gesundheit:'Gesundheit',umwelt:'Umwelt & Gesellschaft',alltag:'Umsetzung im Alltag',quellen:'Quellen',themen:'Themen',sitemap:'Sitemap'};
const guideKey=()=>foodLocation.hash.replace('#einstieg/kapitel/','').replace('#einstieg','start').replace(/^protein$/,'ernaehrung/protein');
const foods=Object.fromEntries([0,1,3].flatMap(i=>{
 const [,base,a,b]=little[i];
 const {env}=mixture(i,1);
 return [a,b,...base].map(([id],j)=>{
  const item=find(id);
  return [id,{...item,n:product(id),k:item.kh,c:j<2?env[j]?.c:item.c,water:env[j]?.water}];
 });
}));
function ingredients(i){
 const [,rest,[a,m],[b,n]]=little[i];
 return {a,b,m,n,rest,index:i};
}

// Das große Menü bleibt im Layout, auch wenn nur die Leseleiste zu sehen ist.
const header=$('full'), compact=$('compact');
const phone=window.matchMedia('(max-width:760px),(max-height:520px) and (max-width:1024px)');
let expanded=0,compactSize=0,visible=0,opened=false,openingY=0;
const canFold=()=>phone.matches&&(!header.classList.contains('flat')||compact.hasAttribute('data-book'));
$('bookCook').onclick=()=>document.getElementById('kb-cook').click();
function menuState(){
 const small=canFold()&&scrollY>Math.max(1,expanded-compactSize);
 if(opened&&(!small||Math.abs(openingY-scrollY)>50)){
  opened=false;
  if(shadow.activeElement?.closest('header'))shadow.activeElement.blur();
 }
 if(small&&!opened&&shadow.activeElement?.closest('header')){
  opened=true;
  openingY=scrollY;
 }
 host.toggleAttribute('data-small',small&&!opened);
 host.toggleAttribute('data-open',opened);
 $('expand').setAttribute('aria-expanded',String(opened));
 const h=small&&!opened?compactSize:expanded;
 if(visible!==h){
  visible=h;
  document.documentElement.style.setProperty('--bar',h+'px','important');
 }
}
function sizeHeader(){
 if(!opened){
  expanded=header.offsetHeight;
  host.style.setProperty('--expanded',expanded+'px');
 }
 compactSize=compact.offsetHeight;
 menuState();
}
function fold(focus=false){
 opened=false;
 if(shadow.activeElement?.closest('header'))shadow.activeElement.blur();
 host.removeAttribute('data-open');
 sizeHeader();
 if(focus)$('expand').focus({preventScroll:true});
}
$('expand').onclick=()=>{
 openingY=scrollY;
 opened=true;
 menuState();
 $('fold').focus({preventScroll:true});
};
$('fold').onclick=()=>fold(true);
document.addEventListener('keydown',e=>{if(opened&&e.key==='Escape')fold(true)});
document.addEventListener('pointerdown',e=>{if(opened&&!e.composedPath().includes(header))fold()});
document.addEventListener('focusin',e=>{
 if(opened&&!e.composedPath().includes(header))fold();
});
if(window.ResizeObserver){
 const observer=new ResizeObserver(sizeHeader);
 observer.observe(header);observer.observe(compact);
}
window.addEventListener('resize',sizeHeader);
window.addEventListener('scroll',menuState,{passive:true});
function showTabs(chapter,active){
 zeile(shadow,chapter,active);
 const strip=$('shortcuts');
 if(strip.dataset.chapter!==chapter){
  strip.dataset.chapter=chapter;
  const groups=gruppen[chapter];
  $('context').textContent=titles[chapter]||'Foodie';
  $('context').href=guideURL(chapter||'start');
  const links=groups?groups.map(([id,label])=>[id,label,label,adresse(chapter,id)]):
   Object.keys(gruppen).map((id,i)=>[id,titles[id],['Ernährung','Gesundheit','Umwelt','Alltag'][i],'#'+id]);
  strip.innerHTML=links.map(([id,label,word,url])=>'<a data-topic="'+id+'" aria-label="'+label+'" href="'+url+'">'+word+'</a>').join('');
  linkGuide(header);
  linkGuide(strip);
 }
 for(const a of strip.children){
  if(a.dataset.topic===active)a.setAttribute('aria-current','location');
  else a.removeAttribute('aria-current');
 }
}
function reveal(target,extra=0){
 const y=target.getBoundingClientRect().top+scrollY;
 const inset=canFold()&&y>expanded+12?compactSize:expanded;
 if(!target.matches('input,select,button,a'))target.tabIndex=-1;
 target.focus({preventScroll:true});
 window.scrollTo(0,Math.max(0,y-inset-12-extra));
 menuState();
}

// Auch Ziele außerhalb des Shadow DOM berücksichtigen die eingeklappte Kopfzeile.
window.foodReveal=reveal;
const num=(n,d=2)=>n.toLocaleString('de-DE',{maximumFractionDigits:d});
const eur=n=>n.toLocaleString('de-DE',{style:'currency',currency:'EUR'});
const dishes={
 bolognese:{name:'Bolognese',title:'Spaghetti Bolognese',lead:'Was wird aus deiner Sauce, wenn du Rinderhack durch Sojagranulat ersetzt?',...ingredients(0),keys:['b','p','f','c'],effect:'Mit Soja bekommst du mehr Ballaststoffe und weniger gesättigte Fette bei fast gleich viel Eiweiß. Im Modell sinken die Emissionen.',tip:'Lass die fein gehackten Champignons erst bräunen, bevor du die Tomaten dazugibst. So wird die Sauce herzhafter.',
 cook:t=>['Zwiebel, Pilze und Möhre klein würfeln. Die Spaghetti nach Packungsangabe kochen.',t?'Sojagranulat nach Packungsangabe einweichen, abgießen und in etwas Öl kräftig anrösten. Beiseitestellen.':'',t<1?'Rinderhack in der Pfanne krümelig braten und vollständig durchgaren.':'','Das Gemüse in Rapsöl anbraten. Tomaten und '+(t===1?'Sojagranulat':t?'beide Einlagen':'Hack')+' dazugeben. Etwa eine Viertelstunde einkochen lassen. Mit Salz abschmecken und mit Basilikum und Nudeln servieren.'],
 links:[['ernaehrung/protein','Eiweißquellen'],['gesundheit/diabetes','Kohlenhydrate bei Diabetes'],['umwelt/klima','Fleisch und Klima']]},
 curry:{name:'Curry',title:'Tomaten-Spinat-Curry',lead:'Wie verändert sich das Curry mit knusprigem Tofu statt Hähnchenbrust?',...ingredients(3),keys:['b','p','ca','f','c'],effect:'Der Tofu liefert Ballaststoffe und mehr Calcium, aber weniger Eiweiß. Die Menge an gesättigten Fetten steigt leicht. Im Modell sinken die Emissionen.',tip:'Röste den Ingwer und das Currypulver kurz mit den Zwiebeln an. Das Erdnussmus macht die Tomatensauce cremig.',
 cook:t=>['Reis nach Packungsangabe garen. Zwiebel und Ingwer fein würfeln.',t?'Tofu trocken tupfen, grob zupfen, in einem Teil des Öls knusprig braten und beiseitestellen.':'',t<1?'Hähnchen mit separatem Brett und Messer vorbereiten. In etwas Öl rundum anbraten und vollständig durchgaren. Hände und Geräte gründlich reinigen.':'','Zwiebel, Ingwer und Currypulver in Öl anschwitzen. Tomaten, Erdnussmus und etwas Wasser einrühren. Spinat darin garen. Mit Salz abschmecken.'+(t<1?' Hähnchen unterheben.':'')+(t?' Tofu kurz vor dem Servieren darübergeben.':'')+' Dazu den Reis reichen.'],
 links:[['ernaehrung/mikro','Calcium und Eisen'],['ernaehrung/protein','Eiweiß und Soja'],['umwelt/arbeit','Arbeit und Tierwohl']]},
 brot:{name:'Brotzeit',title:'Brotzeit mit Gurkenbrot',lead:'Wie schmeckt dir Hummus als Alternative zu Gouda?',...ingredients(1),keys:['b','p','ca','f','c','water'],effect:'Mit Hummus enthält dein Brot mehr Ballaststoffe und weniger gesättigte Fette, aber auch weniger Eiweiß und Calcium. Der Belag verursacht im Modell weniger Treibhausgase, belastet knappe Wasservorräte jedoch stärker.',tip:'Gurke in dünne Scheiben hobeln und erst kurz vor dem Essen auflegen. Wenn du magst, gib etwas Pfeffer oder frische Kresse dazu.',
 cook:t=>['Gurke waschen und in Scheiben schneiden.',(t?'Hummus auf das Brot streichen. ':'')+(t<1?'Mit Gouda belegen. ':'')+'Die Gurkenscheiben darauf verteilen.'],
 links:[['ernaehrung/mikro','Calcium'],['gesundheit/wohlbefinden','Sättigung'],['umwelt/wasser','Wasserknappheit']]}
};
const levels={bisher:0,halb:.5,ganz:1},names={bisher:'Bisher',halb:'Hälfte tauschen',ganz:'Ganz tauschen'};
const amounts=(d,t)=>mixture(d.index,t).now;
const total=(rows,key)=>rows.reduce((s,[id,m])=>s+foods[id][key]*m/100,0);
const lab={b:'Ballaststoffe',p:'Eiweiß',f:'Gesättigte Fette',ca:'Calcium',c:'Treibhausgase',water:'Wasserknappheit'};
function bars(d,active,keys=d.keys,short=false){
 const steps=short?[0,1]:[0,.5,1],words=short?['Gouda','Hummus']:['Bisher','Hälfte','Ganz'];
 const unit={ca:'mg',water:'l-Äq.',c:'g CO₂e'};
 const attr=j=>steps[j]===active?' class="active"':'';
 return '<table aria-label="Vergleich der ausgetauschten Zutaten"><thead><tr><th scope="col">'+(short?'Brotbelag':'Tausch')+'</th>'+words.map((w,j)=>'<th scope="col"'+attr(j)+'>'+w+'</th>').join('')+'</tr></thead><tbody>'+keys.map(k=>{
  if([foods[d.a][k],foods[d.b][k]].some(n=>!Number.isFinite(n)))return '<tr><th scope="row">'+lab[k]+'</th><td colspan="'+steps.length+'">Keine vollständigen Vergleichsdaten</td></tr>';
  const x=d.m*foods[d.a][k],y=d.n*foods[d.b][k],max=Math.max(x,y);
  return '<tr class="'+(k==='c'?'eco boundary':k==='water'?'eco':'')+'"><th scope="row">'+lab[k]+'<span class="reading" aria-hidden="true">'+(unit[k]||'g')+'</span></th>'+steps.map((t,j)=>{
   const z=x*(1-t)+y*t;
   // kg CO₂e/kg und m³-Äq./kg ergeben bei Gramm direkt g CO₂e und Liter-Äq.
   const value=num(k==='water'||k==='c'?z:z/100, k==='ca'?0:1);
   const detail=value+' '+(unit[k]||'g');
   const direction=!j?'Ausgangswert':z>x?'mehr als bisher':z<x?'weniger als bisher':'gleich viel';
   return '<td'+attr(j)+'><i role="img" aria-label="'+detail+' · '+direction+'"><b style="width:'+(max?100*z/max:0)+'%"></b></i><span class="reading" aria-hidden="true">'+value+'</span></td>'
  }).join('')+'</tr>'
 }).join('')+'</tbody></table>';
}
const energyParts=[['k','Kohlenhydrate',4,'#14674e'],['p','Eiweiß',4,'#a45232'],['fat','Fett',9,'#516fa3']];
const energyMasses=()=>[0,1].map(t=>energyParts.map(([k])=>total(amounts(dishes.bolognese,t),k)));
function basics(){
 const parts=energyParts;
 function renderEnergy(basis){
  const grams=basis==='mass';
  const recipes=energyMasses();
  const max=Math.max(...recipes.map(values=>values.reduce((sum,n)=>sum+n,0)));
  const rows=recipes.map((mass,i)=>{
   const values=mass.map((n,j)=>n*parts[j][2]),sum=values.reduce((a,b)=>a+b);
   const pct=values.map(n=>Math.round(100*n/sum));
   pct[pct.indexOf(Math.max(...pct))]+=100-pct.reduce((a,b)=>a+b);
   const bar=parts.map(([k,l,m,color],j)=>'<span style="background:'+color+';width:'+100*(grams?mass[j]/max:values[j]/sum)+'%"></span>').join('');
   const labels=parts.map(([k,l,m,color],j)=>'<span><i style="background:'+color+'"></i>'+l+' <b>'+(grams?num(mass[j],1)+' g':pct[j]+' %')+'</b></span>').join('');
   return '<h3>Mit '+(i?'Sojagranulat':'Rinderhack')+'</h3><div class="mini" aria-hidden="true">'+bar+'</div><div class="legend">'+labels+'</div>';
  }).join('');
  $('energyRows').innerHTML=rows+'<p class="small">'+(grams?'Die Balken zeigen die Gramm dieser drei Nährstoffe pro Portion. Wasser und Ballaststoffe sind nicht eingerechnet.':'Jeder Balken entspricht 100 % der Energie aus diesen drei Nährstoffen. In der Sojavariante entfällt ein kleinerer Anteil auf Fett.')+'</p>';
  for(const button of $('makrobild').querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.dataset.basis===basis));
 }
 for(const button of $('makrobild').querySelectorAll('button'))button.onclick=()=>renderEnergy(button.dataset.basis);
 renderEnergy('energy');
 $('belagbild').innerHTML='<h3>Wie unterscheiden sich zwei Brotbeläge?</h3>'+bars(dishes.brot,null,['c','water'],true)+'<figcaption>Je 30 g Belag. Ein längerer Balken bedeutet innerhalb einer Zeile eine höhere Belastung. Beide Werte stammen aus dem französischen Modell AGRIBALYSE. <a class="cite" href="#quellen/wasserbeleg">[10]</a></figcaption>';
}
let selected,ratio;
$('showAmounts').onclick=()=>{
 const enabled=$('swapFigure').classList.toggle('withNumbers');
 $('showAmounts').setAttribute('aria-pressed',String(enabled));
 $('showAmounts').textContent=enabled?'Werte ausblenden':'Werte anzeigen';
};
function shopping(){
 const count=Number($('portions').value);
 const rows=amounts(dishes[selected],levels[ratio]);
 const t=levels[ratio],links=$('moreMeals').children;
 links[0].href=kitchenURL('klein/'+selected+(t===1?'-ganz':!t?'-bisher':''),count);
 links[1].href=selected==='brot'?site('visualisierungen/belag','alltag/rezepte'):
  kitchenURL('gerichte/'+(selected==='curry'?'curry':'spaghetti'),count,t);
 $('ingredients').innerHTML=rows.map(([id,m])=>'<label><input type="checkbox" autocomplete="off" data-food="'+id+'" '+(pantry.has(id)?'checked':'')+'><span>'+foods[id].n+'</span><b>'+num(m*count)+' g</b></label>').join('');
 updateCost();
}
function updateCost(){
 const count=Number($('portions').value);
 const rows=amounts(dishes[selected],levels[ratio]);
 const cost=totalFx(rows,'cost');
 const own=rows.some(([id])=>personal(id));
 $('basis').textContent=own?'Mit deinen eingegebenen Preisen und sonst mit Schätzpreisen.':'Schätzpreise für die verwendeten Zutaten vom Dezember 2026.';
 $('cost').textContent=eur(cost)+' pro Portion'+(count>1?' · '+eur(cost*count)+' für '+count+' Portionen':'');
}
connectBasket($('ingredients'));
$('portions').onchange=shopping;
function cook(id,level){
 if(!Object.hasOwn(dishes,id))id='bolognese';
 if(!Object.hasOwn(levels,level))level='halb';
 if(selected===id&&ratio===level){shopping();return}
 selected=id;ratio=level;
 const d=dishes[id],t=levels[level];
 const opt=(key,label,state)=>'<a href="#alltag/'+key+'"'+(state?' aria-current="true"':'')+'>'+label+'</a>';
 $('dishes').innerHTML=Object.entries(dishes).map(([k,item])=>opt(k+'/'+level,'<img alt="" width="960" height="640" src="bilder/'+k+'.webp"><span>'+item.name+'</span>',k===id)).join('');
 $('ratios').innerHTML=Object.entries(names).map(([k,label])=>opt(id+'/'+k,label,k===level)).join('');
 $('recipeName').textContent=d.title;
 $('recipeLead').textContent=d.lead;
 $('chart').innerHTML=bars(d,t);
 $('caption').innerHTML=(id==='curry'?'Je 120 g Hähnchen oder Tofu. Im Rezeptvergleich sind es 150 g Hähnchen oder 160 g Tofu. Der Klimawert für Hähnchen ist ein Durchschnitt. ':id==='brot'?'Je 30 g Belag. ':'110 g Hack oder 45 g trockenes Sojagranulat. ')+'Nur die getauschten Zutaten. Länger bedeutet innerhalb einer Zeile mehr. <a class="cite" href="#quellen/rezeptdaten">[11]</a> '+(id==='brot'?'AGRIBALYSE · Frankreich. Liter-Äquivalente berücksichtigen die Wasserknappheit am Anbauort. <a class="cite" href="#quellen/wasserbeleg">[10]</a>':'Klima bis zur Kasse · ifeu, Deutschland. <a class="cite" href="#quellen/klimabeleg">[9]</a>');
 $('effect').textContent=t?d.effect:'Du siehst die Ausgangsportion. Wähle „Hälfte tauschen“ oder „Ganz tauschen“, um die Zutaten und Kosten zu ändern.';
 $('care').textContent=(id!=='brot'&&t<1?'Fleisch getrennt vorbereiten und überall mindestens zwei Minuten auf mindestens 70 °C erhitzen. ':'')+(id==='curry'?'Reisreste möglichst innerhalb einer Stunde abkühlen und gekühlt innerhalb von 24 Stunden verbrauchen.':'');
 $('moreMeals').innerHTML='<a>Anteil selbst einstellen</a><a>'+(id==='brot'?'Gouda und Hummus vergleichen':'Mit meinen Mengen weiterkochen')+'</a>';
 $('steps').innerHTML=d.cook(t).filter(Boolean).map(step=>'<li>'+step+'</li>').join('');
 $('flavour').innerHTML='<strong>Für den Geschmack</strong> · '+d.tip;
 $('why').innerHTML=d.links.map(([key,label])=>'<a href="#'+key+'">'+label+'</a>').join('');
 shopping();
}

const {gruppen,adresse,ziel,detail,zeile}=FoodieKapitel;
const grafiken=explorer.thumbs();
const skizzen={
 herz:'<path d="M8 22H108 M8 52H108" stroke="#dce4ea" stroke-width="14"/><path d="M8 22h17.3" stroke="#126659" stroke-width="14"/><path d="M8 52h22.2" stroke="#456389" stroke-width="14"/>',
 druck:'<path d="M8 37h100" stroke="#dce4ea" stroke-width="5"/><path d="M21 37H55" stroke="#126659" stroke-width="5"/><circle cx="38" cy="37" r="7" fill="#126659"/>',
 verlauf:'<path d="M8 22H108 M8 52H108" stroke="#dce4ea" stroke-width="14"/><path d="M8 22h50M8 52h95" stroke="#126659" stroke-width="14"/>',
 glas:'<path d="M15 12h32l-4 50H19z" fill="#e1a553"/><path d="M69 12h32l-4 50H73z" fill="#73bac5"/><path d="M15 12h32l-4 50H19zM69 12h32l-4 50H73z" fill="none" stroke="#29584a" stroke-width="3"/><path d="M51 36h13m-5-5 5 5-5 5" stroke="#29584a" fill="none" stroke-width="3"/>',
 bilanz:'<rect x="7" y="6" width="102" height="62" rx="8" fill="#dbe9df"/><path stroke="#17614f" stroke-width="5" d="M18 18h80"/><path stroke="#b17432" stroke-width="8" stroke-dasharray="8 8" d="M17 33h80M17 50h80"/>',
 regler:'<path stroke="#82ae94" stroke-width="6" stroke-linecap="round" d="M14 16h88M14 37h88M14 58h88"/><g fill="#185c48"><circle cx="34" cy="16" r="9"/><circle cx="76" cy="37" r="9"/><circle cx="48" cy="58" r="9"/></g>',
 teller:'<g stroke="#76a18b" stroke-width="2" fill="white"><circle cx="29" cy="37" r="26"/><circle cx="87" cy="37" r="26"/></g><g fill="#eab560"><circle cx="29" cy="37" r="11"/><circle cx="87" cy="37" r="20"/></g><path fill="#278269" d="M29 26a11 11 0 0 1 11 11H29zM87 17a20 20 0 0 1 20 20H87z"/>',
 lesen:'<path d="M58 19Q36 6 13 12v44q20-6 45 7 24-13 45-7V12Q80 6 58 19Z" fill="#d1e8d1" stroke="#277361" stroke-width="3"/><path d="M58 19v44M22 24l23 4M22 35l23 4M69 28l23-4M69 39l23-4" stroke="#277361" stroke-width="3"/>',
 kalender:'<rect x="14" y="9" width="88" height="56" rx="6" fill="#d4e9dc"/><path stroke="#1b644c" stroke-width="8" d="M14 18h88"/><path stroke="#469478" stroke-width="10" stroke-dasharray="10 10" d="M23 35h70M23 52h70"/><path stroke="#ce9238" stroke-width="10" d="M43 35h10"/>'
};
function icon(key){
 if(key.startsWith('@'))return grafiken[key.slice(1)];
 const bild={'abnehmen/brotzeit':'bilder/brot.webp','abnehmen/faser':'eiweissquellen.webp','abnehmen/volumen':'portionen-fruehstueck.webp','gerichte':'bilder/bolognese.webp','kochen':'bilder/curry.webp','klein':'bilder/brot.webp'}[key];
 if(bild)return '<img src="'+bild+'" alt="" width="90" height="60" style="aspect-ratio:1.5;object-fit:cover">';
 const typ={'wirkung':'herz','wirkung/blutdruck':'druck','abnehmen/fxCurve':'verlauf','abnehmen/getraenk':'glas','abnehmen/bilanz':'bilanz','abnehmen/portion':'regler','umwelt/kalender':'kalender',tage:'kalender',budget:'kalender',bedarf:'regler',tausch:'regler',preise:'bilanz',atlas:'bilanz',ersatz:'regler','ersatz/hafer':'glas',teller:'teller',portionen:'teller',vergleich:'teller',start:'regler'}[key]||'lesen';
 return '<svg aria-hidden="true" viewBox="0 0 116 74">'+skizzen[typ]+'</svg>';
}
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
  "Im deutschen Modell entfallen rund 62 % der Treibhausgase der Ernährung auf Pflanzenbau samt Futter, Tierhaltung und Fischfang.",
  "Jede Zeile zeigt eine Umweltwirkung. Je dunkler das Feld, desto größer der Anteil dieser Phase. Tippe auf ein Feld für die Zahlen.",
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
  "Vergleiche Klima, Wasserknappheit, fossile Energie und das Risiko einer Überdüngung von Süßwasser.",
  "Vergleiche die beiden Seiten immer Zeile für Zeile. Der Gesamtwert oben fasst 16 unterschiedlich gewichtete Wirkungen zusammen.",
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
  "Oben links liegen Zutaten mit viel Eiweiß und niedrigem Preis pro Portion.",
  "Jeder Punkt steht für eine Zutat. Weiter rechts wird es teurer, weiter oben nimmt der Eiweißgehalt zu.",
  "m"
 ],
 "proteinpreis": [
  "Was kosten 10 g Eiweiß?",
  "Für 10 g Eiweiß braucht man hier mehr Tofu als Putenbrust. Die Preise gelten für diese unterschiedlichen Mengen.",
  "Der Balken zeigt den Preis für dein Eiweißziel. Darunter steht, wie viel du dafür von der jeweiligen Zutat bräuchtest.",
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
  "Bei Eiweiß, Preis und Umweltwert landen unterschiedliche Lebensmittel auf dem ersten Platz.",
  "Mit den fünf Karten wechselst du zwischen den Ranglisten. Beachte die Bezugsmenge auf jeder Karte.",
  "key"
 ]
};

const chapters={ernaehrung:'Ernährung',gesundheit:'Gesundheit',umwelt:'Umwelt & Gesellschaft',alltag:'Alltag'};
const chapter=k=>'einstieg/kapitel/'+k;
const group=(k,g)=>chapter(k)+'/'+g;
const badge=key=>key==='umwelt'?'Umwelt':chapters[key];
const entries=new Map(),groups={};
const calculators=new Set('einstieg/ausprobieren bedarf mix vergleich fleisch abnehmen/fxCurve abnehmen/bilanz abnehmen/getraenk abnehmen/portion abnehmen/brotzeit abnehmen/faser kochbuch etikett gerichte budget preise klein ersatz tausch portionen teller tage'.split(' '));
const graph=new Set('kochbuch einstieg/ausprobieren wirkung wirkung/blutdruck abnehmen/fxCurve abnehmen/brotzeit abnehmen/volumen abnehmen/portion abnehmen/faser portionen mix vergleich'.split(' '));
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
 ...menus.map(m=>['rezepte','gerichte/'+m.slug,m.title,m.time+' · '+m.variants.map(v=>v[0]).join(' / '),'']),
 ['planen','einstieg/ideen','Was möchtest du heute verändern?','Häufige Fragen zur Ernährung im Alltag.',''],
 ['mikro','ersatz/drinks','Haferdrink und Sojadrink','Nährstoffe beider Drinks bei gleichem Gewicht vergleichen.',''],
 ['gewicht','beratung/kraft','Muskelerhalt besprechen','Eine Frage zum Krafttraining für den nächsten Termin.',''],
 ['einkaufen','atlas/preise','Lebensmitteldaten nach Preis','Produkte nach dem Preis für die gleiche Eiweißmenge ordnen.',''],
 ['formen','einstieg/grundlagen','Was empfiehlt die DGE für den Alltag?','Lebensmittelauswahl bei Mischkost.',''],
 ['formen','einstieg/warum','Was spricht für eine pflanzenbetonte Ernährung?','Gesundheit und Umwelt im Vergleich.',''],
 ['protein','einstieg/zutaten','Welche Alternativen zu Fleisch gibt es?','Linsen, Tofu, Tempeh und Seitan.',''],
 ['rezepte','einstieg/gerichte','Ein Gericht, drei Varianten','Rezeptvarianten pro Portion gegenüberstellen.','g'],
 ['arbeit','einstieg/folgen','Was bedeutet die Wahl für Mensch, Tier und Umwelt?','Vom Anbau bis zum Einkauf.',''],
 ['planen','start/plotAxis','Wo liegen die Zutaten im Vergleich?','Wähle die waagerechte Achse und vergleiche die Punkte der Zutatensuche.','g','plotAxis'],
 ['klima','umwelt/ecoInputs','Zwei Portionen, fünf Umweltwirkungen','Lege zwei Lebensmittel und Mengen fest und betrachte jede Wirkung einzeln.','gr','ecoInputs'],
 ['tauschen','portionen/pfFrom','Was ändert ein Tausch bei gleicher Menge?','Wechsle die Produkte und lies die Differenz im Portionsvergleich ab.','r','pfFrom'],
 ['planen',chapter('alltag')+'/rezeptbilanz','Rezeptbilanz','Mehrere Rezepte für einen Tag zusammenstellen und Eiweiß, Kalorien und Salz addieren.','r'],
 ['planen','teller/tagesziel','Wie viel vom Tagesziel ist erreicht?','Passe die Zielwerte für deinen Beispielteller an.','r','dayTarget'],
 ['makro','ernaehrung/heat','Welche Nährstoffe stecken wo?','Je kräftiger die Farbe, desto höher der Wert in derselben Spalte.','g','heat'],
 ['makro',chapter('ernaehrung')+'/makrobild','Wie verteilt sich die Energie?','Vergleiche die Anteile von Fett, Eiweiß und Kohlenhydraten in zwei Varianten einer Bolognese.','g','makrobild'],
 ['protein','bedarf/prCalories','Wie viel Eiweiß entspricht 15 % der Tagesenergie?','Ändere die Tagesenergie und lies die Eiweißmenge für den Beispielanteil ab.','r','prCalories'],
 ['gewicht','abnehmen','Satt essen mit weniger Energie','Alle Erklärungen und Rechenbeispiele zum Abnehmen.',''],
 ['gewicht','abnehmen/beispiele','Vier kleine Änderungen im Vergleich','Sieh, wie viel Energie ein einzelner Tausch über den Tag ausmacht.','g'],
 ['wasser','umwelt/envAxis','Klima und Wasser im Vergleich','Wähle die zweite Achse und vergleiche die Beispielportionen.','g','envAxis'],
 ['wasser','umwelt/tabelle','Fünf Umweltwerte pro Portion',envRows.length+' Lebensmittel mit Mengen, Einheiten und Rechenweg nachschlagen.',''],
 ['klima','umwelt/chain','Vom Acker bis zur Küche','Vergleiche die Phasen vom Anbau oder Fischfang bis zum Verzehr.','g','chain'],
 ['wasser',chapter('umwelt')+'/belagbild','Wie unterscheiden sich zwei Brotbeläge?','Vergleiche die Balken für Klima und Wasserknappheit je 30 g Belag.','g','belagbild'],
 ['kosten','gesellschaft/budgetInputs','Was kostet eine Portion?','Vergleiche zwei Grundpreise pro Portion und für je 10 g Eiweiß.','r','budgetInputs'],
 ['tauschen',chapter('alltag')+'/bolognese/halb',dishes.bolognese.title,'Vergleiche das Original mit einer halb und einer ganz getauschten Variante.','gr'],
 ['tauschen',chapter('alltag')+'/curry/halb',dishes.curry.title,'Verändere die Zutaten und vergleiche die Varianten.','gr'],
 ['tauschen',chapter('alltag')+'/brot/halb',dishes.brot.title,'Wechsle die Zusammensetzung und die Anzahl der Portionen.','gr']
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
for(const {slug} of menus)entries.get('gerichte/'+slug).img='<img alt="" src="'+dishImage(slug)+'">';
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
 pfFrom:glyph(words(58,29,'100 g',24)+'<path d="M11 45h90l-9-8m13 21H15l9 8" stroke="#ad5d31" stroke-width="4" fill="none"/>'),
 priceQuery:glyph(tag+words(62,45,'€/kg',23))
};
const motifs={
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
 teller:'<img alt="" src="portionen-mittag.webp">',
 tage:'<img alt="" src="portionen-tag.webp">',
 gerichte:'<img alt="" src="bilder/burger.webp">'
};
for(const [id,target] of Object.entries({mix:'aaChoices',vergleich:'pickPreset',preise:'priceQuery'}))entries.get(id).target=target;
for(const r of rows){
 r.img=samples[r.target]||motifs[r.dest]||r.img||icon('lesen');
 if(r.dest===chapter('alltag')+'/rezeptbilanz')r.img=glyph(rect(8,8,98,58,'#def0e9')+rect(19,20,52,6,ink)+rect(19,33,76,6,warm)+rect(19,46,36,6,ink));
 else if(r.dest.startsWith(chapter('alltag')+'/'))r.img='<img alt="" src="bilder/'+r.dest.split('/')[3]+'.webp">';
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
 "abnehmen/portion":"Blutzucker GI GL Diabetes Kohlenhydrate HbA1c Langzeitblutzucker",
 "abnehmen/fxCurve":"Gewichtsmodell Gewichtsverlauf Hall Kilogramm kg",
 "gesundheit":"Ernährung Nieren Knochen Schilddrüse Darm Diabetes Osteoporose Kalzium Jod Herz Kreislauf Vollkorn",
 "muskeln": "Muskeln beim Abnehmen erhalten GLP-1 Medikamente Krafttraining Muskelmasse",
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
 "kochbuch":"Kochbuch Rezepte Kochen Kochmodus Zubereitung Tofu Zutaten Preis Kosten Timer Ablaufdiagramm "+window.cookTerms,
 "etikett":"Etikett Zutatenliste Packung Salz Natrium Produktvergleich Lebensmittelinformation Zucker",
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
const introTerms={
 'ernaehrung/formen':'vegan vegetarisch pflanzlich pflanzenbetont omnivor mischköstlich Mischkost',
 'ernaehrung/protein':'Eiweißquellen pflanzliches Eiweiß pflanzlich tierisch',
 'gesundheit/grundlagen':'gesunde Ernährung Energiebilanz Nährstoffquellen Fettqualität Eiweißqualität hochwertige Kohlenhydrate Mikronährstoffe Faustregeln',
 'alltag/rezepte':'schnell kochen pflanzlich günstig Kochbuch',
 'alltag/planen':'Rezeptbilanz Eiweiß Kalorien Kochsalz Mahlzeiten planen Tagesbilanz',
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
 vergleich:'Wie viel Tofu oder Hähnchen liefert dieselbe Menge Eiweiß?',
 mix:'Bulgur und Linsen mischen und die Eiweißbausteine vergleichen.',
 bedarf:'Was ändert sich am Rechenbeispiel, wenn du Alter oder Gewicht änderst?',
 ersatz:'Milch und Sojadrink bei gleicher Menge auf Calcium und Jod prüfen.',
 fleisch:'Hähnchenbrust vor und nach dem Braten vergleichen.',
 'ernaehrung/heat':'Zum Beispiel Eiweiß und Ballaststoffe in Tofu und Tempeh.',
 'bedarf/prCalories':'Wie viele Gramm Eiweiß entsprechen 15 % der Tagesenergie?',
 'abnehmen/portion':'Was passiert mit der glykämischen Last, wenn du die Reismenge halbierst?',
 'abnehmen/bilanz':'Getränk, Brotzeit und Beilage für eine Woche kombinieren.',
 'abnehmen/beispiele':'Wasser statt Limo oder mehr Gemüse auf dem Brot?',
 'umwelt/ecoInputs':'Zwei Portionen bei Klima, Wasserknappheit und drei weiteren Umweltwerten vergleichen.',
 'umwelt/envAxis':'Wo liegen Tofu und Rindfleisch bei Klima und Wasserknappheit?',
 'umwelt/chain':'Wie viel trägt der Transport von Tomaten zum Klimawert bei?',
 'umwelt/kalender':'Wann gibt es Tomaten aus heimischem Anbau?',
 'gesellschaft/budgetInputs':'Was kosten zwei Zutaten pro Portion und für gleich viel Eiweiß?',
 gerichte:'Von der Bolognese bis zum Curry mit Einkaufsliste für ein bis sechs Portionen.',
 'einstieg/ausprobieren':'Hack durch Soja oder Käse durch Hummus ersetzen.',
 klein:'Wie verändern sich Kosten und Klima bei halb so viel Hack in der Bolognese?',
 tausch:'Eigene Mengen einsetzen und den Unterschied je Tausch und pro Jahr sehen.',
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
 const intro=topic?'Die Kapitel führen in die Grundlagen ein. Darunter findest du einzelne Fragen, Grafiken und Rechner.':graphic?
 'Jede Grafik erklärt einen Vergleich. Wähle ein Thema oder öffne direkt ein Beispiel, etwa zwei Brotbeläge.':
 'Die Rechner starten mit Beispielen. Wähle eine Frage und ändere etwa die Portion, den Preis oder eine Zutat.';
 function entry(r,g,content,attr=''){
  return '<a data-entry href="'+toolURL(r.dest,groups[g].k+'/'+g)+'" '+attr+'>'+content+'</a>';
 }
 function item(r){
  const g=filter?r.topics.find(g=>groups[g].k===filter):r.g;
  const type=r.graph&&r.calc?'Grafik + Rechner':view==='rechner'?'Rechner':r.card?'Interaktiv':r.dest.startsWith(chapter('alltag'))?'Rezept':'Im Beitrag';
  return entry(r,g,'<span class="sample" aria-hidden="true">'+r.img+'</span><span class="copy"><small>'+groups[g].label+' · '+type+'</small><b>'+r.title+'</b><span>'+(examples[r.dest]||r.desc)+'</span></span><i aria-hidden="true">›</i>','class="result"');
 }
 function block(g,match){
  const found=list.filter(r=>r.topics.includes(g)&&match(r,g));
  if(!found.length)return '';
  return '<div class="subject"><h3>'+A(group(groups[g].k,g),groups[g].label+' →')+'</h3>'+
   found.map(r=>entry(r,g,r.title+'<small>'+[r.graph&&'Grafik',r.calc&&'Rechner'].filter(Boolean).join(' + ')+'</small>')).join('')+'</div>';
 }
 main.classList.toggle('compactList',compactList&&!topic);
 main.innerHTML='<div class="intro">'+(!topic?'<button id="mode" type="button" aria-controls="directory">'+(compactList?'Mit Erklärung':'Kompakt')+'</button>':'')+'<h1>'+titles[view]+'</h1><p>'+intro+'</p></div><nav class="tabs" aria-label="Kapitel filtern">'+filters+'</nav>'+
 (topic?'<input id="search" aria-label="Themen durchsuchen" type="search" placeholder="Themen durchsuchen, z. B. Eiweiß">':'')+
 '<div id="directory"></div>';
 function show(){
  const words=normalize($('search')?.value||'').split(/[^a-z0-9]+/).filter(w=>w&&!['wie','das','der','und','was','kann','ich','viel','brauche','die','ist','mit'].includes(w));
  function match(r,g){
   const text=normalize([r.project?'Quellen Projekt Hintergrund':titles[groups[g].k],groups[g]?.label,r.title,r.desc,examples[r.dest],r.dest,r.graph?'Grafik Diagramm Visualisierung':'',r.calc?'Rechner':'',r.dest.startsWith('gerichte/')?'vegan vegetarisch pflanzlich Rezepte kochen':'',r.dest.startsWith('abnehmen/')?'Kalorienrechner kcal Energiebilanz':'',terms[r.dest]||''].join(' '));
   return words.every(w=>text.includes(w));
  }
  const matches=topic&&words.length?introductions.filter(([key,title,terms])=>{
   const k=key.split('/')[0];
   return (!filter||k===filter)&&words.every(w=>normalize(title+' '+terms).includes(w));
  }):[];
  const start=matches.length?'<section class="projectIndex"><h2>Zum Einstieg</h2><div class="subject">'+matches.map(([key,title])=>A(chapter(key),title+' →')).join('')+'</div></section>':'';
  const projectLinks=topic&&!filter?rows.filter(r=>r.project&&match(r,'')).map(r=>'<a data-entry href="'+site(r.dest)+'">'+r.title+'</a>').join(''):'';
  const section=projectLinks?'<section class="projectIndex"><h2>'+A(chapter('quellen'),'Quellen und Projekt →')+'</h2><div class="subject">'+projectLinks+'</div></section>':'';
  $('directory').innerHTML=start+Object.keys(chapters).filter(k=>!filter||filter===k).map(k=>{
   const html=topic?Object.keys(groups).filter(g=>groups[g].k===k).map(g=>block(g,match)).join(''):
    (filter?within(k):list.filter(r=>r.k===k)).map(item).join('');
   return html?'<section><h2>'+A(chapter(k),titles[k]+' <span>→</span>')+'</h2><div class="'+(topic?'subjects':'results')+'">'+html+'</div></section>':'';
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
calcLead.innerHTML='<p>Wasser hat keine Kalorien. Wie viel Energie du beim Wechsel sparst, hängt vom Getränk und der Menge ab. Wähle zum Beispiel Cola und gib an, wie viel du am Tag durch Wasser ersetzt. Beim Cappuccino zählt nur die Milch.</p>';
drink.prepend(calcLead);
const articleMenu=document.createElement('nav');
articleMenu.id='weightIndex';
articleMenu.setAttribute('aria-label','Direkt zu den Beispielen');
articleMenu.innerHTML='<h2>Was möchtest du vergleichen?</h2>'+
 [
  ['getraenk','Wasser statt Limo'],['brotzeit','Brot teilweise durch Gemüse ersetzen'],
  ['volumen','Zwei Tagesmenüs im Bild'],['faser','Gleich schwere Portionen'],
  ['portion','Portionsgröße verändern'],['bilanz','Änderungen kombinieren'],
  ['beispiele','Kalorien pro Tag und Jahr'],['fxCurve','Abnahme im Zeitverlauf']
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
 bilanz:['Wie verändert sich die Energiezufuhr in einer Woche?',null,'energyNeed mri density tissue'],
 beispiele:['Vier kleine Änderungen im Vergleich',null,'mri tissue'],
 volumen:['Gleiche Kalorien, mehr auf dem Teller',null,'density energyNeed'],
 fxCurve:['Wie verändert sich das Gewicht mit der Zeit?',null,'hall nih']
};
const weekIntro=document.createElement('div');
weekIntro.className='weekIntro';
weekIntro.innerHTML='<p>Für den Tagesdurchschnitt zählt auch, wie oft du etwas tauschst. Wähle die Änderungen und die Anzahl der Tage pro Woche oder gib einen eigenen Tageswert ein.</p>'+
 '<div>'+['getraenk','brotzeit','faser'].map(key=>A('abnehmen/'+key,entries.get('abnehmen/'+key).title)).join('')+'</div>';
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
 if(part==='volumen')actions.insertAdjacentHTML('afterbegin',A(chapter('gesundheit')+'/wohlbefinden','Zum Thema Wohlbefinden'));
 const lines=refs.split(' ').map(key=>link(external[key][1],external[key][0])).join(' ');
 sources.innerHTML='<h2>Quellen und Rechenweg</h2><p>Quellenabgleich am 19.12.2026</p>'+lines+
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
 umweltwert:['wasserbeleg','Die vier Umweltwerte verstehen'],
 flaechen:['wasserbeleg','Einheiten und Gewichtung'],
 datenqualitaet:['wasserbeleg','Was die Datenqualität bedeutet'],
 phasen:['klimabeleg','Deutsches Modell und Bilanzgrenzen'],
 'preis-protein':['preisbeleg','Preisquellen und Rechenweg'],
 proteinpreis:['preisbeleg','Preisquellen und Rechenweg']
};
const impactViews={
 umwelt:['Für die Klimabilanz zählt neben der Entfernung auch die Anbauweise. Vergleiche Tomaten aus dem Freiland mit solchen aus einem beheizten Gewächshaus.','klimabeleg'],
 'umwelt/ecoInputs':['Eine Portion kann beim Klima günstig abschneiden und beim Wasser weniger gut. Wähle zwei Lebensmittel und ihre Mengen. Der kürzere Balken zeigt jeweils die geringere Belastung.','klimabeleg'],
 'umwelt/envAxis':['Jeder Kreis steht für eine Portion. Unten links liegen die Portionen mit niedrigen Werten auf beiden Achsen. Tippe auf einen Kreis oder wähle eine andere Umweltwirkung.','klimabeleg'],
 'umwelt/chain':['Je nach Umweltwirkung fallen andere Schritte ins Gewicht. Wähle eine Wirkung für die Ernährung in Deutschland einschließlich der Getränke. Unten siehst du, wie viel der Transport bei Tomaten und Linsen ausmacht.','klimabeleg'],
 'umwelt/kalender':['Heimisches Gemüse gibt es auch außerhalb der Erntezeit, etwa aus dem Lager. Wähle einen Monat. Der Kalender berücksichtigt auch geschützten Anbau.','klimabeleg'],
 'umwelt/tabelle':['Die Portionsgröße beeinflusst alle fünf Werte. Vergleiche zuerst Klima und Wasserknappheit. Für alle angezeigten Lebensmittel liegen im deutschen Modell fünf Werte vor.','klimabeleg'],
 gesellschaft:['Herkunft und Verarbeitung können in verschiedenen Ländern liegen. Wähle ein Produkt und schau nach, was über Arbeit und Tierhaltung bekannt ist und was offenbleibt.','sozialbeleg'],
 'gesellschaft/budgetInputs':['Gleich teure Portionen können verschieden viel Eiweiß liefern. Vergleiche deshalb auch den Preis für je 10 g Eiweiß. Geänderte Grundpreise gelten in allen Rechnern.','preisbeleg']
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
 sources.innerHTML='<h2>Quellen und Rechenweg</h2><p>Quellenabgleich am 19.12.2026</p>'+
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
function count(view,k){
 return rows.filter(r=>!r.project&&(!k||r.topics.some(g=>groups[g].k===k))&&(view==='themen'||r[view==='grafiken'?'graph':'calc'])).length;
}
return {views,entries,groups,collection,badge,jump,weightView,toolsFor,impactView,count};
})();

// Dieselben Ziele wie in den Verzeichnissen. Ein neuer Eintrag erscheint
// automatisch in allen passenden Zweigen, auch bei mehreren Zuordnungen.
function drawSiteMap(){
 const entries=Array.from(katalog.entries.values());
 const recipes=window.cookDirectory.slice().sort((a,b)=>a.title.localeCompare(b.title,'de'));
 for(const counter of shadow.querySelectorAll('[data-book-count]'))counter.textContent=recipes.length;
 const root=$('mapRoot');
 const addLink=(parent,url,name)=>{
  const a=document.createElement('a');
  a.href=url;
  a.textContent=name;
  parent.append(a);
  return a;
 };
 const branch=(parent,name,size,unit="Links")=>{
  const section=document.createElement('details');
  const label=document.createElement('summary');
  label.textContent=name;
  const number=document.createElement('small');
  number.textContent=size;
  const word=document.createElement('span');
  word.textContent=' '+unit;
  number.append(word);
  number.setAttribute('aria-label',size+' '+unit);
  label.append(number);
  section.append(label);
  parent.append(section);
  return section;
 };
 addLink(root,guideURL('start'),titles.start);
 for(const key of ['grafiken','rechner'])addLink(root,guideURL(key),katalog.count(key)+' '+titles[key]);
 addLink(root,site('kochbuch'),recipes.length+' Rezepte');
 for(const key of ['themen','quellen'])addLink(root,guideURL(key),titles[key]);
 for(const [chapter,groups] of Object.entries(gruppen)){
  const col=document.createElement('section');
  const head=document.createElement('h2');
  const portal=addLink(head,guideURL(chapter),titles[chapter]);
  const symbol=shadow.querySelector('.door[href="#'+chapter+'"] .symbol').cloneNode(true);
  symbol.setAttribute('aria-hidden','true');
  portal.prepend(symbol);
  col.append(head);
  for(const [id,title] of groups){
   const links=entries.filter(r=>r.topics.includes(id));
   const node=branch(col,title,links.length);
   node.dataset.branch=id;
   addLink(node,guideURL(chapter+'/'+id),'Zum Abschnitt „'+title+'“');
   for(const r of links){
    const a=addLink(node,site(r.dest,chapter+'/'+id),r.title);
    a.dataset.page=r.dest;
   }
  }
  $('mapTree').append(col);
 }
 const more=$('mapMore');
 const recipeLinks=branch(more,'Alle Rezepte',recipes.length,'Rezepte');
 addLink(recipeLinks,site('kochbuch'),'Rezepte mit Kochmodus');
 for(const r of recipes)addLink(recipeLinks,site('kochbuch/'+r.id),r.title);
 const sources=branch(more,'Quellen und Projekt',Object.keys(gruppen).length+entries.filter(r=>r.project).length);
 addLink(sources,guideURL('quellen'),'Alle Quellen');
 for(const key of Object.keys(gruppen))addLink(sources,guideURL('quellen/belege-'+key),titles[key]);
 for(const r of entries.filter(r=>r.project)){
  const a=addLink(sources,site(r.dest),r.title);
  a.dataset.page=r.dest;
 }
}

function initPlanung(){
 const recipes=window.cookBalance().sort((a,b)=>a.title.localeCompare(b.title,'de'));
 const picker=$('planRecipe'),list=$('planRows'),plan=new Map();
 const metrics=['protein','kcal','salt'];
 const display=(value,key)=>{
  if(!Number.isFinite(value))return 'offen';
  const places={protein:1,kcal:0,salt:2}[key];
  const format=n=>Number(n.toFixed(7)).toLocaleString('de-DE',{maximumFractionDigits:places});
  const step=10**(-places);
  return (value>0&&value<step?'< '+format(step):format(value))+(key==='kcal'?' kcal':' g');
 };
 const amount=(r,key,n)=>Number.isFinite(r[key])?r[key]*n:null;
 const portions=n=>n===.5?'½ Portion':n.toLocaleString('de-DE')+(n===1?' Portion':' Portionen');
 const contribution=(r,n)=>[
  display(amount(r,'protein',n),'protein')+' Eiweiß',
  display(amount(r,'kcal',n),'kcal'),
  display(amount(r,'salt',n),'salt')+' Salz'
 ].join(' · ');
 function preview(){
  const r=recipes[picker.selectedIndex];
  $('planPreview').textContent=r.title+' je Portion · '+contribution(r,1);
 }
 for(const r of recipes)picker.add(new Option(r.title,r.id));
 picker.onchange=preview;
 preview();

 function totals(){
  list.hidden=!plan.size;
  const entries=[...plan.values()];
  const count=entries.reduce((n,r)=>n+r.count,0);
  $('planCount').textContent=count?'Dein Plan · '+portions(count):'Dein Plan ist leer';
  let gap=false;
  for(const key of metrics){
   let sum=0;
   for(const {recipe,count} of entries){
    const part=amount(recipe,key,count);
    if(part===null){gap=true;sum=null;break}
    sum+=part;
   }
   $('plan'+key[0].toUpperCase()+key.slice(1)).textContent=plan.size?display(sum,key):'–';
  }
  $('planGaps').hidden=!gap;
  const tip=$('planSaltIdea');
  tip.hidden=true;
  if(plan.size>1&&entries.every(r=>Number.isFinite(r.recipe.salt))){
   const salt=r=>r.count*r.recipe.salt;
   const main=entries.reduce((a,b)=>salt(a)>=salt(b)?a:b);
   if(salt(main)>0){
    tip.textContent='Möchtest du weniger Salz einplanen? Schau zuerst bei „'+main.name+'“ auf die Zutaten. Dieser Eintrag trägt '+display(salt(main),'salt')+' Salz bei.';
    tip.hidden=false;
   }
  }
 }
 function change(entry,n){
  entry.count+=n;
  entry.quantity.textContent=portions(entry.count);
  entry.minus.disabled=entry.count<=.5;
  entry.values.textContent=contribution(entry.recipe,entry.count);
  totals();
 }
 function add(id,adjusted){
  const base=recipes.find(r=>r.id===id);
  if(!base)return false;
  picker.value=id;
  preview();
  // Eine spätere Änderung im Kochbuch soll frühere Portionen nicht umrechnen.
  const key=adjusted?Symbol(id):id;
  if(plan.has(key)){change(plan.get(key),1);return true}
  const recipe=adjusted?{...adjusted}:base;
  const name=base.title+(adjusted?' (angepasst)':'');
  const row=document.createElement('li');
  row.innerHTML=`<a class="planRowTitle"></a><p class="small"></p>
   <div class="planControls"><div class="planSteps">
    <button type="button">−½</button><span></span><button type="button">+½</button>
   </div><button class="planRemove" type="button">Entfernen</button></div>`;
  const link=row.querySelector('a');
  link.textContent=name;
  const route=adjusted?.href&&hashOf(new URL(adjusted.href,location.href)).slice(1);
  link.href=site(route?.startsWith('kochbuch/'+id+'/')?route:'kochbuch/'+id);
  const [minus,plus,remove]=row.querySelectorAll('button');
  const entry={recipe,name,count:0,minus,quantity:row.querySelector('span'),values:row.querySelector('p')};
  minus.setAttribute('aria-label',name+' um eine halbe Portion verringern');
  plus.setAttribute('aria-label',name+' um eine halbe Portion erhöhen');
  remove.setAttribute('aria-label',name+' entfernen');
  minus.onclick=()=>change(entry,-.5);
  plus.onclick=()=>change(entry,.5);
  remove.onclick=()=>{
   const next=row.nextElementSibling||row.previousElementSibling;
   plan.delete(key);
   row.remove();
   totals();
   (next?.querySelector('a')||picker).focus();
  };
  list.append(row);
  plan.set(key,entry);
  change(entry,1);
  return true;
 }
 $('planAdd').onclick=()=>add(picker.value);
 window.addPlanRecipe=add;
}

function tools(k,g,items){
 return '<div class="tools">'+items.map(([key,title,desc])=>'<a href="'+detail(k,g,key)+'">'+katalog.entries.get(ziel(key)).img+'<span><b>'+katalog.entries.get(ziel(key)).title+'</b><small>'+desc+'</small></span><span aria-hidden="true">→</span></a>').join('')+'</div>';
}
for(const [chapter,groups] of Object.entries(gruppen)){
 const article=shadow.querySelector('[data-view="'+chapter+'"]');
 const overview=document.createElement('nav');
 overview.setAttribute('aria-label','In diesem Kapitel');
 overview.className='guide';
 overview.innerHTML=['themen','grafiken','rechner'].map(view=>'<a href="#'+view+'/'+chapter+'">'+katalog.count(view,chapter)+' '+titles[view]+'</a>').join('')+'<a href="#quellen/belege-'+chapter+'">Belege</a>';
 if(chapter==='alltag')article.querySelector('.next').before(overview);
 else (article.querySelector('.lead')||article.querySelector('p')).after(overview);
 for(const [id,label,,items] of groups){
  // Menü, Leseposition und Abschnitt teilen sich einen Namen. Die Leitfrage bleibt darunter.
  const heading=$(id);
  if(heading.textContent.trim()){
   const question=document.createElement('p');
   question.className='topicQuestion';
   question.textContent=heading.textContent;
   heading.after(question);
  }
  heading.textContent=label;
  const mount=shadow.querySelector('[data-tools="'+id+'"]');
  const all=katalog.toolsFor(id,items);
  const related={rezepte:'Rezeptvarianten und Küchentipps',tauschen:'Weitere Vergleiche zu Nährwerten und Umwelt',planen:'Zutatensuche und Fragen aus dem Alltag'};
  if(related[id]){
   const first=id==='planen'?2:4;
   mount.innerHTML=tools(chapter,id,all.slice(0,first))+
    '<details class="moreTools"><summary>'+related[id]+' ('+(all.length-first)+')</summary>'+tools(chapter,id,all.slice(first))+'</details>';
  }else mount.innerHTML=tools(chapter,id,all);
 }
}
let reading=[];
function trackSection(){
 if(!reading.length||!header.offsetHeight)return;
 const edge=visible+Math.min(135,innerHeight*.16);
 const last=window.scrollY>0&&window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-2;
 // Am Seitenende können mehrere Sprungziele dieselbe Scrollposition haben.
 const direct=last&&reading.find(([key,el])=>guideKey().split('/')[1]===key&&el.getBoundingClientRect().top>=visible-1);
 const current=direct||reading.filter(([,el])=>el.getBoundingClientRect().top<=edge||last).at(-1);
 const chapter=reading[0][2];
 const active=current?.[0];
 showTabs(chapter,active);
 // Den markierten Abschnitt und den Pfad beim Weiterlesen gemeinsam aktualisieren.
 if($('trail').dataset.section!==(active||'')){
  const parents=chapter==='alltag'?[]:[['themen',titles.themen]];
  if(active)parents.push([chapter,titles[chapter]]);
  const label=gruppen[chapter].find(([key])=>key===active)?.[1];
  paintPath(parents,label||titles[chapter],active);
 }
}
window.addEventListener('scroll',trackSection,{passive:true});

const normalize=s=>s.toLowerCase().replaceAll('ß','ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('eiweiss','protein').replaceAll('₂','2').replaceAll('₁','1');
const articles=[...shadow.querySelectorAll('article[data-view]')];
for(const a of shadow.querySelectorAll('[data-live]')){
 const key=a.dataset.live;
 const from=a.dataset.from||(a.closest('#wasserbeleg')&&key==='visualisierungen/belag'?'umwelt/wasser':null);
 a.href=site(key,from);
 // Freie Formulierungen im Fließtext bewahren, eigenständige Links wie im Verzeichnis benennen.
 if(a.matches('[data-view="quellen"] .related a, [data-view="quellen"] h2 + .small a')){
  a.textContent=katalog.entries.get(key).title;
 }
}
// Die Überschriften der Belege dienen zugleich als Inhaltsverzeichnis pro Kapitel.
for(const section of shadow.querySelectorAll('h2[id^="belege-"]')){
 const index=document.createElement('nav');
 index.className='refIndex';
 index.setAttribute('aria-label','Belege zu '+section.textContent);
 let cursor=section.nextElementSibling;
 while(cursor&&cursor.tagName!=='H2'){
  if(cursor.matches('.ref[id]')){
   const a=document.createElement('a');
   a.href='#quellen/'+cursor.id;
   a.textContent=cursor.querySelector('h3').textContent;
   index.append(a);
  }
  cursor=cursor.nextElementSibling;
 }
 section.after(index);
}
// Von einem Beleg direkt zum zitierten Abschnitt, auch wenn ihn mehrere Kapitel nutzen.
for(const ref of shadow.querySelectorAll('.ref[id]')){
 const heading=ref.querySelector('h3').textContent;
 const links=new Map();
 for(const a of shadow.querySelectorAll('.cite[href="#quellen/'+ref.id+'"]')){
  a.title=heading;
  a.setAttribute('aria-label','Beleg '+heading);
  const article=a.closest('article');
  const chapter=article.dataset.view;
  const section=[...article.querySelectorAll('h2[id]')].filter(el=>el.compareDocumentPosition(a)&Node.DOCUMENT_POSITION_FOLLOWING).at(-1);
  if(section)links.set(adresse(chapter,section.id),section.textContent);
  else links.set('#'+chapter,titles[chapter]);
 }
 if(!links.size)continue;
 const usage=document.createElement('p');
 usage.className='small';
 usage.append('Verwendet in ');
 for(const [href,title] of links){
  const a=document.createElement('a');
  a.href=href;
  a.textContent=title;
  if(usage.childElementCount)usage.append(' · ');
  usage.append(a);
 }
 ref.append(usage);
}
// Interne HTTPS-Ziele bleiben im selben Tab, damit Verlauf und Eingaben erhalten bleiben.
for(const a of shadow.querySelectorAll('a[href^="https://"]')){
 if(a.origin!==location.origin){a.target='_blank';a.rel='noopener'}
}

function markPrimary(view){
 for(const a of shadow.querySelectorAll('.links a,.footerNav a')){
  if(a.dataset.route===view)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 }
}
// Der Seitenpfad bleibt auch bei Direkteinstieg vollständig. Zurück folgt dem Verlauf.
function paintPath(links,title,section){
 const trail=$('trail');
 trail.dataset.section=section||'';
 trail.replaceChildren();
 for(const [key,text,tool] of links){
  const a=document.createElement('a');
  a.href=tool?site(key):guideURL(key);
  a.textContent=text;
  const short=({ernaehrung:'Ernährung',umwelt:'Umwelt',alltag:'Alltag',kochbuch:'Alle Rezepte'})[key];
  if(short){a.dataset.short=short;a.setAttribute('aria-label',text)}
  trail.append(a);
 }
 if(title){
  const leaf=document.createElement('span');
  leaf.setAttribute('aria-current','page');
  leaf.textContent=title;
  trail.append(leaf);
 }
 const {previousTitle}=history.state||{};
 const source=history.state?.previous;
 const previous=source&&new URL(source,location.href).origin===location.origin?source:null;

 for(const a of shadow.querySelectorAll('.previous')){
  a.hidden=!previous;
  if(previous){
   a.href=previous;
   a.textContent='← Zurück';
   a.setAttribute('aria-label','Zurück zu '+previousTitle);
   a.title='Zurück zu '+previousTitle;
  }else a.removeAttribute('href');
 }
 $('back').hidden=!previous&&!links.length;
}
// Der Sprung zu den Belegen bewahrt die Eingaben und die Lesestelle.
const evidence=$('evidenceJump');
let returnTo=null,proof;
function resetProof(){
 returnTo=null;
 evidence.textContent='Belege ↓';
 evidence.setAttribute('aria-label','Zu den Belegen dieser Seite');
}
function markReturn(y){
 returnTo={y};
 evidence.textContent='Zum Text ↑';
 evidence.setAttribute('aria-label','Zur vorherigen Lesestelle');
}
evidence.onclick=()=>{
 if(!proof)return;
 if(returnTo){
  const pos=returnTo;resetProof();
  evidence.focus({preventScroll:true});
  window.scrollTo(0,pos.y);
 }else{
  markReturn(scrollY);
  reveal(proof);
 }
};
const summaries={
 start:'Wie kann ich mich gesund ernähren und die Umwelt schonen? Foodie erklärt Zusammenhänge und hilft dir, Lebensmittel zu vergleichen und Rezepte anzupassen.',
 ernaehrung:'Wofür braucht dein Körper Energie, Eiweiß, Fette, Kohlenhydrate, Vitamine und Mineralstoffe? Entdecke die Grundlagen am Beispiel einer Bolognese.',
 protein:'Wie unterscheiden sich Eiweißquellen und wie kann man sie kombinieren? Vergleiche Lebensmittel und Mengen.',
 gesundheit:'Was macht eine gesunde Ernährung aus? Von der Energiebilanz und der Nährstoffqualität zu Sättigung, Gewicht, Typ-2-Diabetes und Herzgesundheit.',
 umwelt:'Wie entstehen unsere Lebensmittel? Erfahre, was Anbau und Tierhaltung für Menschen, Klima, Wasser und Tiere bedeuten.',
 alltag:'Rezepte mit Kochmodus, Zutaten tauschen, Mahlzeiten planen und den Einkauf vorbereiten.',
 sitemap:'Die Foodie-Karte bietet direkte Wege zu allen Kapiteln, Rezepten, Rechnern, Grafiken und Quellen.',
 grafiken:'Entdecke alle Grafiken zu Ernährung, Gesundheit, Umwelt und Alltag. Wähle eine Vorschau für die ausführliche Darstellung.',
 rechner:'Vergleiche Nährstoffe, Kosten und Umweltwirkungen oder berechne Portionen und Einkaufsmengen.',
 themen:'Alle Kapitel, Unterthemen, Grafiken und Rechner von Foodie im Überblick.',
 quellen:'Die Empfehlungen, Studien und Daten hinter Foodie mit Erklärungen zu den Rechenwegen.'
};
function chapterPage(key){
 let [raw,part,arg]=key.split('/');
 if(raw==='themen'&&part==='grafiken'){raw='grafiken';part=''}
 if(raw==='themen'&&part?.startsWith('liste-'))part=part.slice(6);
 const id=Object.hasOwn(titles,raw)?raw:'start';
 const prev=shadow.querySelector('article:not([hidden])')?.dataset.view;
 const dish=id==='alltag'&&Object.hasOwn(dishes,part);
 const keep=dish&&prev===id&&!!shadow.activeElement?.closest('.switch');
 const focus=keep&&shadow.activeElement?.closest('.switch')?.id;
 const browse=katalog.views.includes(id);
 for(const a of articles)a.hidden=a.dataset.view!==(browse?'themen':id);
 const list=history.state?.list;
 markPrimary(id==='alltag'?'alltag':list||(browse||!gruppen[id]?id:'themen'));
 header.classList.toggle('practical',id==='alltag');
 header.classList.remove('toolPage');
 header.classList.toggle('flat',browse||id==='quellen'||id==='sitemap');
 const chapter=id;
 for(const link of shadow.querySelectorAll('.chapters a')){
  if(link.dataset.route===chapter)link.setAttribute('aria-current','page');
  else link.removeAttribute('aria-current');
 }
 const groups=gruppen[chapter]||[];
 const active=dish?'tauschen':id==='alltag'&&part==='rezeptbilanz'?'planen':part;
 showTabs(chapter,active);
 const parents=[];
 if(groups.length){
  if(chapter!=='alltag')parents.push(['themen',titles.themen]);
  if(active)parents.push([chapter,titles[chapter]]);
 }else if(id==='quellen'&&part)parents.push(['quellen',titles.quellen]);
 else if(browse&&part)parents.push([id,titles[id]]);
 const label=groups.find(g=>g[0]===active)?.[1];
 const ref=id==='quellen'&&part&&($(part)?.matches('h2')?$(part).textContent:$(part)?.querySelector('h3')?.textContent);
 paintPath(parents,ref||(browse&&part?titles[part]:label||titles[id]),active);
 sizeHeader();
 reading=groups.map(([key])=>[key,$(key),chapter]).filter(([,el])=>el&&el.closest('article').dataset.view===id);
 if(id==='alltag'){
  const saved=window.foodReturn?.kitchen;
  if(saved)$('portions').value=saved.people;
  cook(saved?.selected||(dish?part:selected),saved?.ratio||(dish?arg:ratio));
  if(saved&&saved.numbers!==$('swapFigure').classList.contains('withNumbers'))$('showAmounts').click();
 }
 if(browse)katalog.collection(id,Object.hasOwn(gruppen,part)?part:'');
 const topic=groups.find(g=>g[0]===active);
 document.querySelector('meta[name=description]').content=summaries[active]||summaries[id];
 document.title='Foodie · '+titles[id]+(topic?' · '+topic[1]:'');
 let target=dish?$('tauschen'):!browse&&part!=='grafiken'&&part&&shadow.querySelector('article[data-view="'+id+'"]').contains($(part))?$(part):null;
 shadow.querySelectorAll('.focused').forEach(el=>el.classList.remove('focused'));
 shadow.querySelectorAll('.return').forEach(el=>el.remove());
 if(id==='quellen'&&target?.classList.contains('ref')){
  target.classList.add('focused');
  const from=history.state?.from;
  if(from){
   if(from.id!=='quellen'&&Object.hasOwn(titles,from.id)){
    const el=document.createElement('a');el.className='return';el.href=history.state.previous||guideURL(from.id);el.textContent='← Zurück zu „'+titles[from.id]+'“';target.prepend(el);
   }
  }
 }
 if(keep&&part){
  if(focus)$(focus).querySelector('[aria-current]').focus({preventScroll:true});
  if($('recipeName').getBoundingClientRect().top<visible)reveal($('dishes'));
 }else if(target){
  // Beim Direkteinstieg über „Grafiken“ gehört die kurze Erklärung zur Ansicht.
  const context=target.id==='makrobild'?$('makro'):target.id==='belagbild'?$('wasser'):target;
  reveal(context);
 }else{
  $('main').focus({preventScroll:true});window.scrollTo(0,0);
 }
 linkGuide(shadow);
 menuState();trackSection();
}


// Bei einem Werkzeug bleibt der Name aus der Übersicht die Überschrift.
// Die Leitfrage erklärt direkt darunter, was sich ausprobieren lässt.
const originalTitles=new WeakMap();
function toolTitle(heading,title,question){
 if(!originalTitles.has(heading))originalTitles.set(heading,heading.textContent);
 const lead=question||originalTitles.get(heading);
 if(heading.nextElementSibling?.matches('.toolQuestion'))heading.nextElementSibling.remove();
 heading.textContent=title;
 if(lead!==title&&lead.endsWith('?')&&!title.endsWith('?')){
  const text=document.createElement('p');
  text.className='toolQuestion';
  text.textContent=lead;
  heading.after(text);
 }
}
// Ein Wechsel der Auswahl darf nicht die alte Voreinstellung als Titel stehen lassen.
for(const [field,id] of [['fxReplace','ersatz'],['fxTalk','beratung']]){
 document.getElementById(field).addEventListener('change',()=>{
  if(!foodLocation.hash.startsWith('#'+id+'/'))return;
  const title=katalog.entries.get(id).title;
  toolTitle(document.querySelector('#'+id+' h1'),title);
  const leaf=$('trail').querySelector('span');
  leaf.textContent=title;
  document.title=title+' · Foodie';
 });
}

// Dieselben Diagramme können aus mehreren Unterthemen geöffnet werden.
const resultLinks=new Map();
for(const [id,target] of Object.entries({portionen:'pfDelta',mix:'aaResult',tausch:'swapBrief',vergleich:'targetSummary'})){
 const button=document.createElement('button');
 button.type='button';
 button.className='selectedResult';
 button.hidden=true;
 button.innerHTML='<span></span><strong>Zum Ergebnis ↓</strong>';
 button.onclick=()=>reveal(document.getElementById(target));
 document.querySelector('#'+id+' > .oneLine').after(button);
 resultLinks.set(id,button);
}
window.foodResultLink=(id,label)=>{
 resultLinks.get(id).firstElementChild.textContent=label;
};
function detailPage(id,part){
 if(resultLinks.has(id))resultLinks.get(id).hidden=!window.foodTransfer();
 reading=[];
 const key=foodLocation.hash.slice(1);
 const from=new URL(location.href).searchParams.get('von')?.split('/')[1];
 const r=katalog.entries.get(key)||katalog.entries.get(id);
 const impact=id==='umwelt'||id==='gesellschaft';
 if(impact)katalog.impactView(id,part);
 if(id==='einstieg'){
  const topic=sectionsByPage.einstieg.find(([key])=>key===part);
  for(const el of document.querySelector('.homeGuide').children)el.hidden=el.id!==(topic?.[2]||'homePaths');
  const title=r?.title||topic?.[1]||titles.start;
  document.getElementById('everydayTitle').textContent=title;
  document.title=title+' · Foodie';
 }
 const g=r?.topics.includes(from)?from:key==='einstieg/wissen'?'planen':id==='budget'?'einkaufen':r?.g;
 const chapter=katalog.groups[g]?.k;
 const list=history.state?.list;
 const view=r?.project?'quellen':chapter==='alltag'?'alltag':list||(id==='visualisierungen'?'grafiken':id==='gerichte'||r?.calc?'rechner':r?.graph?'grafiken':'themen');
 header.classList.remove('practical');
 header.classList.add('flat','toolPage');
 markPrimary(view);
 for(const a of shadow.querySelectorAll('.chapters a')){
  if(a.dataset.route===chapter)a.setAttribute('aria-current','true');
  else a.removeAttribute('aria-current');
 }
 showTabs(chapter||view,g);
 const parents=[[view,titles[view]]];
 if(chapter&&chapter!==view)parents.push([chapter,titles[chapter]]);
 if(chapter&&id!=='kochbuch')parents.push([adresse(chapter,g).slice(1),katalog.groups[g].label]);
 const heading=document.getElementById(r?.card?'dIntro':id).querySelector('h1');
 if(id==='abnehmen')katalog.weightView(part);
 if(id==='wirkung'){
  const salt=part==='blutdruck';
  document.getElementById(id).classList.toggle('saltStudy',salt);
  heading.textContent=salt?'Was bringt weniger Salz für den Blutdruck?':'Was bringt eine mediterrane Ernährung bei KHK?';
 }
 // Bei Sprüngen innerhalb einer Seite steht der Linktext über dem erreichten
 // Abschnitt. Der übergeordnete Seitentitel bleibt auch beim Zurückgehen stabil.
 const nested=['start/plotAxis','bedarf/prCalories','teller/tagesziel'].includes(key)||id==='gerichte'&&part;
 if(!impact&&id!=='einstieg'&&!r?.card&&r){
  const edited=window.foodReturn?.genericTitle;
  const title=nested||edited?katalog.entries.get(id).title:r.title;
  const question=['abnehmen','wirkung'].includes(id)?heading.textContent:null;
  toolTitle(heading,title,question);
 }
 if(id==='kochbuch'&&window.cookTitle){
  parents.push(['kochbuch',r.title,true]);
  heading.textContent=window.cookTitle;
 }
 const label=nested&&r?r.title:heading?.textContent;
 paintPath(parents,label);
 if(label)document.title=label+' · Foodie';
 sizeHeader();
 if(id==='etikett'&&part){
  const area=document.getElementById(part);
  if(area&&document.getElementById('etikettenTool').contains(area)){
   area.scrollIntoView({block:'start'});return true;
  }
 }
 if(impact||['einstieg','abnehmen','wirkung'].includes(id)){
  heading.tabIndex=-1;
  heading.focus({preventScroll:true});
  window.scrollTo(0,0);
  return true;
 }
 return key===r?.dest&&!!part&&katalog.jump(r);
}
shadow.addEventListener('click',e=>{
 const a=e.target.closest('a');
 if(!a||a.getRootNode()!==shadow||e.defaultPrevented||e.metaKey||e.shiftKey||e.altKey||e.ctrlKey||a.target||a.origin!==location.origin)return;
 e.preventDefault();
 if(a.classList.contains('previous')&&history.state?.previous){history.back();return}
 if(a.classList.contains('return')&&history.state?.from){history.back();return}
 const id=shadow.querySelector('article:not([hidden])')?.dataset.view;
 const from=a.dataset.route?.startsWith('quellen/')&&id&&id!=='quellen'?{id}:null;
 const list=a.closest('#directory')?$('explore').dataset.list:null;
 const query=a.closest('#explore .tabs')?$('search')?.value:undefined;
 visitURL(new URL(a.href),{from,list,query});
});
// Werte pro Besuch. Preise, Vorrat und die eigene Mahlzeit gehören dagegen
// zur gesamten Sitzung und sollen auch nach einem Seitenwechsel aktuell bleiben.
const field=id=>document.getElementById(id).value;
const controls='select[id],input[id]:not([type="file"],[data-remember],[data-rate],[data-quote])';
const scrollBoxes='.flow,.scroll,#pfMatrix,#nutrientTable';
function readingRoot(id){
 return document.body.classList.contains('onGuide')?shadow.querySelector('article:not([hidden])'):document.getElementById(id);
}
window.foodReading=hash=>{
 const [id,part,chapter]=hash.slice(1).split('/');
 const root=readingRoot(id);
 const state={id,part,focus:[...shadow.querySelectorAll('main a')].indexOf(shadow.activeElement)};
 if(!root)return state;
 state.details=[...root.querySelectorAll('details')].map(e=>e.open);
 state.tables=[...root.querySelectorAll('[data-values]')].map(e=>[e.dataset.values,e.getAttribute('aria-expanded')==='true']);
 state.offsets=[...root.querySelectorAll(scrollBoxes)].map(e=>e.scrollLeft);
 if(returnTo)state.returnY=returnTo.y;
 if(id==='einstieg'&&chapter==='alltag')state.kitchen={selected,ratio,people:$('portions').value,numbers:$('swapFigure').classList.contains('withNumbers')};
 if(id==='einstieg'&&chapter==='ernaehrung')state.basis=$('makrobild').querySelector('[aria-pressed=true]')?.dataset.basis;
 if(id==='visualisierungen'&&part)state.chart=explorer.snapshot();
 if(id==='gerichte')state.recipe={variant:+field('dishPick'),people:+field('dishPeople'),basis:field('dishBasis')};
 if(id==='portionen')state.profile={pfEco,pfFull,pfSort,pfDirection};
 if(id==='vergleich')state.lines=curveOn.slice();
 if(id==='atlas')state.atlas={tab,sort,desc,page,spot};
 if(id==='preise')state.limit=priceLimit;
 if(id==='abnehmen')state.weight=weightPage.snapshot();
 if(id==='umwelt')state.point=selectedE;
 if(id==='einstieg'&&part==='ausprobieren')state.quick={quickIndex,quickRatio};
 if(id==='ersatz'||id==='beratung')state.genericTitle=root.querySelector('h1').textContent===katalog.entries.get(id).title;
 if(root.id===id&&!['visualisierungen','kochbuch','etikett'].includes(id)){
  state.form=Object.fromEntries([...root.querySelectorAll(controls)].filter(e=>!['eur0','eur1'].includes(e.id))
   .map(e=>[e.id,e.type==='checkbox'?e.checked:e.value]));
 }
 return state;
};
// Felder direkt setzen. Synthetische Eingabe-Ereignisse würden Standardmengen
// laden, Benutzervorgaben speichern oder einen neuen Verlaufseintrag anlegen.
window.prepareReading=state=>{
 for(const [id,value] of Object.entries(state.form||{})){
  const input=document.getElementById(id);
  if(!input)continue;
  if(input.type==='checkbox')input.checked=value;
  else input.value=value;
 }
 for(const [key,expanded] of state.tables||[]){
  if(key)expanded?expandedComparisons.add(key):expandedComparisons.delete(key);
 }
 if(state.lines)curveOn.splice(0,curveOn.length,...state.lines);
 if(state.quick){quickIndex=state.quick.quickIndex;quickRatio=state.quick.quickRatio;quickDraw()}
 if(state.point!=null)selectedE=state.point;
};
window.restoreReading=state=>{
 const root=readingRoot(state.id);
 if(state.basis)$('makrobild').querySelector('[data-basis="'+state.basis+'"]')?.click();
 root.querySelectorAll('details').forEach((el,i)=>{
  if(state.details?.[i]!=null)el.open=state.details[i];
 });
 root.querySelectorAll('[data-values]').forEach((el,i)=>{
  const pair=state.tables?.[i];
  if(!pair||pair[0]!==el.dataset.values)return;
  el.setAttribute('aria-expanded',String(pair[1]));
  el.textContent=pair[1]?'Kurzvergleich':'Alle Werte';
 });
 root.querySelectorAll(scrollBoxes).forEach((el,i)=>el.scrollLeft=state.offsets?.[i]||0);
 if(state.returnY!=null&&proof)markReturn(state.returnY);
 sizeHeader();
 shadow.querySelectorAll('main a')[state.focus]?.focus({preventScroll:true});
 window.scrollTo(0,state.readingY);
 menuState();trackSection();
};
const sharePage=shadow.querySelector('.sharePage');
sharePage.onclick=()=>document.getElementById('share').click();

basics();
initPlanung();
drawSiteMap();
linkGuide(shadow);
document.body.classList.add('hasGuide');
window.showFoodie=(id,part)=>{
 fold();
 resetProof();
 evidence.hidden=true;
 compact.toggleAttribute('data-book',id==='kochbuch'&&!!window.cookTitle);
 const gallery=id==='visualisierungen'&&document.getElementById('vxDetail').hidden;
 const guide=gallery||id==='einstieg'&&(!part||part==='kapitel');
 document.body.classList.toggle('drinkExample',id==='abnehmen'&&part==='getraenk');
 document.body.classList.toggle('onGuide',guide);
 document.body.classList.remove('noLedger');
 $('main').hidden=!guide;

 $('back').hidden=guide;
 if(guide){
  chapterPage(gallery?'grafiken':guideKey());
  return true;
 }
 proof=id==='visualisierungen'?document.getElementById('vxMore'):document.getElementById(id)?.querySelector('.fxSources');
 evidence.hidden=!proof||['quellen','autor','fragen','leben'].includes(id);
 return detailPage(id,part);
};
})();

}

portionInputs();setW('Balance');heat();chain();french();season();journey();budget();route();

})();


upgradeLinks(document.body);
})();