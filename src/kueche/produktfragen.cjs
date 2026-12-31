// Dieselben Etiketten wie im Produktvergleich. Über die Produkt-ID referenzieren,
// damit Sortieren und Ergänzen des Katalogs die Rechenbeispiele nicht ändert.
const {drinks,meat,supplements}=require('../etikett/alltag.json');
const soy=require('../etikett/paare.json').find(p=>p.title==='Sojadrink').products[0];
const cola=drinks.find(p=>p.id==='cola'),zero=drinks.find(p=>p.id==='colaZero');
const products=meat.find(m=>m.anchor==='aufschnitt').products;
const plant=products.find(p=>p.id==='spick'),sausage=products.find(p=>p.id==='aufs');
const oil=supplements.find(p=>p.id==='fish'),depot=supplements.find(p=>p.id==='depot');
const capsule=oil.portions[0][1],twice=oil.portions[1][1],tablet=depot.portions[1][1];
function num(n){
 if(!Number.isFinite(n))throw Error('Produktfragen · Etikett unvollständig');
 return n.toLocaleString('de-DE',{maximumFractionDigits:2});
}
if(plant.per100.salt!==sausage.per100.salt)throw Error('Aufschnitt · Salzvergleich redaktionell prüfen');
const slices=['etikett/aufschnitt','Eigene Portion vergleichen'];
function question(short,title,idea,limit,atlas,detail,action){
 return {anchor:'frage-'+atlas,short,title,idea,limit,atlas,detail,links:action?[action]:[]};
}
const groups=[
 ['Süßstoffe',[
  question('Cola oder Zero?', 'Was spare ich, wenn ich Cola durch Zero ersetze?',
   `Eine 500-ml-Flasche Coca-Cola Original enthält <b>${num(5*cola.sugar)} g Zucker</b>, dieselbe Menge Zero Sugar ${num(5*zero.sugar)} g. Auf deiner Flasche steht der Wert für 100 ml? Für einen halben Liter nimm ihn mal fünf.`,
   'Das sagt wenig darüber aus, wie sich dein Gewicht langfristig entwickelt. Als Durstlöscher passen Wasser und ungesüßter Tee.',
   'faq-suessstoffe','Getränke mit Süßstoff',['etikett/getraenke','Meine Trinkmenge vergleichen']),
  question('Mit Süßstoff backen?', 'Kann ich mein gesüßtes Eiweißpulver mitbacken?',
   'Schau in die Zutatenliste. Steht dort <b>Sucralose oder E 955</b>, nimm zum Backen lieber ein ungesüßtes Pulver. Das gesüßte kannst du nach dem Abkühlen in die Quarkcreme rühren.',
   'Das Bundesinstitut für Risikobewertung rät vorsorglich davon ab, Lebensmittel mit Sucralose stark zu erhitzen. Der Hinweis gilt speziell für diesen Süßstoff.',
   'suessstoffe-backen','Sucralose beim Erhitzen'),
  question('Bauchweh von Bonbons?', 'Warum vertrage ich manche zuckerfreien Bonbons schlecht?',
   'Schau nach <b>Sorbit oder Xylit</b>. Das sind Zuckeralkohole. Größere Mengen können Blähungen oder Durchfall auslösen. Auch der Kaugummi zwischendurch kann welche enthalten.',
   'Probier eine kleinere Menge. Wer auf Zuckeralkohole reagiert, muss deshalb nicht automatisch alle Süßstoffe meiden.',
   'suessstoffe-polyole','Zuckeralkohole und Verdauung')
 ]],
 ['Fleischersatz',[
  question('Welches Hack kaufen?', 'Wie vergleiche ich pflanzliches Hack mit Fleisch?',
   'Vergleiche bei beiden die Werte <b>pro 100 g im gleichen Zustand</b>. Schau zuerst nach Eiweiß, Salz und gesättigten Fettsäuren. Bei trockenem Sojagranulat zählt für den Teller die zubereitete Menge.',
   'Überleg, was dir wichtig ist. Ein Produkt kann weniger gesättigte Fettsäuren und zugleich mehr Salz enthalten. Auch die Würze in der Soße zählt mit.',
   'fleischersatz-einkauf','Einkauf und Etikett',['etikett/vergleich-hack','Hack vergleichen']),
  question('Eiweiß im Aufschnitt?', 'Bleibt das Eiweiß beim Wechsel zu veganem Aufschnitt gleich?',
   `Bei <b>30 g Schinken Spicker</b> liefert die vegane Mortadella ${num(plant.per100.protein*.3)} g Eiweiß, die Feine Schinkenwurst ${num(sausage.per100.protein*.3)} g. Beim Salz liegen beide mit jeweils ${num(plant.per100.salt*.3)} g gleichauf.`,
   'Isst du den veganen Aufschnitt gern, kannst du zum Beispiel einen Bohnensalat dazu essen. Andere Aufstriche und Aufschnitte haben wieder andere Werte.',
   'fleischersatz-eiweiss','Eiweiß beim Tausch',slices),
  question('Vegan bei Allergie?', 'Reicht „vegan“ bei einer Milchallergie?',
   'Nein. Lies auch bei veganem Fleischersatz die <b>Zutaten und Hinweise zu möglichen Spuren</b>. Bei der Herstellung können unbeabsichtigt kleine Mengen Milch ins Produkt gelangen.',
   'Ein Spurenhinweis ist freiwillig. Kläre bei Unsicherheit mit dem Hersteller und deinem Allergieteam, ob das Produkt für dich geeignet ist.',
   'fleischersatz-allergie','Allergene im Fleischersatz',['etikett/etikettAllergene','Allergene auf dem Etikett finden'])
 ]],
 ['Nahrungsergänzungsmittel',[
  question('Tagesziel verfehlt?', 'Mein Tagesplan zeigt weniger als 100 %. Brauche ich Tabletten?',
   'Ein einzelner Tag zeigt keinen Mangel. Prüfe zuerst, <b>welcher Vergleichswert</b> gemeint ist und ob zu allen Lebensmitteln Angaben vorliegen. Schau dir dann mehrere typische Tage an.',
   'Ein Präparat braucht einen konkreten Grund. Geht es um eine besondere Lebensphase, eine Ernährungsform oder einen festgestellten Mangel? Dafür gelten unterschiedliche Empfehlungen.',
   'wissen-praeparate','Wann Ergänzungen sinnvoll sind',['tagesplanung','Tagesplan ansehen']),
  question('Wie viel Omega‑3?', 'Sind 1.000 mg Fischöl auch 1.000 mg Omega-3?',
   `Lies die Zeilen <b>EPA und DHA</b>. Eine Kapsel mit ${num(capsule.oil)} mg Fischöl enthält im Beispiel ${num(capsule.epa)} mg EPA und ${num(capsule.dha)} mg DHA. Das sind zusammen ${num(capsule.epa+capsule.dha)} mg dieser beiden Omega-3-Fettsäuren.`,
   'Vergleiche Fischöl und Algenöl für die gleiche Anzahl an Kapseln oder für die jeweilige Tagesportion. Achte auch auf zugesetzte Vitamine.',
   'praeparate-omega-3','Fischöl und Algenöl',['etikett/fischoel','Fischöl pro Kapsel ansehen']),
  question('Mit Arzneimitteln?', 'Kann ich ein Präparat zusammen mit meinen Medikamenten nehmen?',
   'Fotografiere die Rückseite der Packung mit <b>Inhaltsstoffen und Tagesmenge</b>. Nimm das Foto und deine Medikamentenliste mit in die Apotheke.',
   'Zum Beispiel können Calcium und Eisen die Aufnahme bestimmter Arzneimittel verringern. Ob ein Abstand hilft und wie lang er sein sollte, hängt vom jeweiligen Medikament ab.',
   'praeparate-wechselwirkungen','Wechselwirkungen')
 ]],
 ['Mineralstoffe',[
  question('Magnesium extra?', 'Was heißt „400 mg“ auf einer Magnesiumtablette?',
   `Prüfe, wie viel Magnesium du <b>am ganzen Tag zusätzlich</b> einnimmst. Eine ganze Tablette enthält im Beispiel ${num(tablet.mg)} mg. Das BfR schlägt für Erwachsene höchstens 250 mg Magnesium am Tag aus Nahrungsergänzungsmitteln vor.`,
   'Magnesium aus normalen Lebensmitteln zählt dabei nicht mit. Hohe Zusatzmengen können Durchfall auslösen. Bei eingeschränkter Nierenfunktion die Einnahme vorher ärztlich klären.',
   'praeparate-magnesium','Magnesium ergänzen',['etikett/magnesium-depot','Magnesium je Tablette prüfen']),
  question('Eisen bei Müdigkeit?', 'Ich bin oft müde. Soll ich Eisen nehmen?',
   'Müdigkeit hat viele mögliche Ursachen. Lass anhaltende Beschwerden ärztlich abklären, bevor du Eisen einnimmst. Ein niedriger Wert im Essensplan allein belegt keinen Eisenmangel.',
   'Für den Alltag passt zum Beispiel Paprika zum Linsensalat. Ihr Vitamin C hilft, pflanzliches Eisen aufzunehmen. Einen festgestellten Mangel solltest du gezielt behandeln lassen.',
   'wissen-iron','Eisen und Versorgung',['beratung/kueche-7','Eisen in der Küche kombinieren']),
  question('Calcium im Drink?', 'Wie viel Calcium steckt in meinem Pflanzendrink?',
   `Such in der Tabelle nach <b>Calcium je 100 ml</b>. Bei ${num(soy.calcium)} mg im Beispiel liefert ein Glas mit 250 ml insgesamt ${num(soy.calcium*2.5)} mg. Auch angereicherte Lebensmittel zählen zur Versorgung.`,
   'Fehlt die Angabe, bleibt die Menge offen. Prüfe weitere Quellen wie calciumreiches Mineralwasser und kläre bei Bedarf, ob eine Ergänzung sinnvoll ist.',
   'faq-calcium','Calciumquellen',['etikett/etikettLesen','Sojadrink auf dem Etikett ansehen'])
 ]],
 ['Vitamine',[
  question('Vitamin B6 doppelt?', 'Wie erkenne ich, ob ich Vitamin B6 doppelt nehme?',
   `Schau auch bei Fischöl und Magnesium ins Kleingedruckte. <b>Zwei Fischölkapseln</b> liefern im Beispiel ${num(twice.b6)} mg Vitamin B6, eine Magnesiumtablette weitere ${num(tablet.b6)} mg. Das ergibt ${num(twice.b6+tablet.b6)} mg allein aus den Präparaten.`,
   'Die europäische Lebensmittelbehörde EFSA nennt für Erwachsene 12 mg am Tag als langfristige Obergrenze. Hier zählt auch das Vitamin B6 im Essen mit. Du musst diese Menge nicht erreichen.',
   'praeparate-mengen','Mengen und Obergrenzen',['etikett/b6-doppelt','Beide Packungen zusammenrechnen']),
  question('B12 bei veganer Ernährung?', 'Genügt ein Pflanzendrink mit B12 bei veganer Ernährung?',
   'Bei veganer Ernährung empfiehlt die DGE ein <b>Vitamin-B12-Präparat</b>. Verlass dich dafür auch bei einem angereicherten Drink nicht allein auf das Glas zum Frühstück.',
   'Lass deine Versorgung regelmäßig ärztlich prüfen und besprich, welche Menge und Einnahmehäufigkeit zu dir passen.',
   'faq-b12','Vitamin B12 bei veganer Ernährung'),
  question('Vitamin D umrechnen?', 'Wie vergleiche ich Vitamin D in Tropfen und Kapseln?',
   'Achte darauf, ob der Wert für einen Tropfen oder für mehrere gilt. <b>1.000 I.E. entsprechen 25 µg</b> Vitamin D. Teile die Zahl der Internationalen Einheiten durch 40, um Mikrogramm zu erhalten.',
   'Das Beispiel zeigt die Umrechnung. Ob du Vitamin D ergänzen solltest, hängt unter anderem davon ab, wie viel deine Haut in der Sonne bilden kann.',
   'praeparate-vitamin-d','Vitamin D ergänzen',['etikett/vitamin-d','Vitamin D in beiden Einheiten ansehen'])
 ]]
];
let n=0;
for(const [,items] of groups)for(const item of items)item.n=++n;
const labels=[cola,zero,plant,sausage,soy,oil,depot].map(p=>[p.name,p.url]);
module.exports={groups,labels};
