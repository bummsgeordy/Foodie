// Nur im Arbeitsspeicher der laufenden Seite. Das Bedarfsformular ist der
// einzige Lieferant. Ein gesperrtes Profil verwirft auch die vorigen Zahlen.
window.foodieDay=(()=>{
 const empty={valid:false,example:false,kcal:null,lo:null,hi:null,basis:'',scope:'',foodie:false,choice:null,dge:null,author:null};
 let state=Object.freeze(empty),revision=0;
 function set(result){
  const next=result?{...result,valid:true}:empty;
  if(Object.keys(empty).every(key=>state[key]===next[key]))return;
  state=Object.freeze(next);
  revision++;
  window.dispatchEvent(new Event('foodie-day'));
 }
 const ref=(lo,kind,source,hi=lo)=>({lo,hi,kind,source});
 // Der zweite Balken zeigt nur die jeweils andere Bezugsgröße.
 const proteinPlan=()=>state.author>0?(state.choice==='author'?
  ref(state.dge,'ref','DGE-Empfehlung'):ref(state.author,'ref','Autor · 1,2 g/kg')):null;
 const atlasLink='<a href="https://naehrstoffatlas.engert.me/#vergleich-protein" target="_blank" rel="noopener noreferrer">Eiweiß im Nährstoffatlas ↗</a>';
 function references(){
  const {kcal,lo,hi,basis,example,foodie}=state;
  const name=example?'Beispielprofil':'Bedarfsrechner';
  return {
   kcal:ref(kcal,'ref',foodie?'Foodie-Schätzung':name),
   protein:ref(lo,'ref',state.choice==='author'?'Richtwert des Autors':basis==='DGE'?'DGE-Empfehlung':basis||name,hi),
   carbs:ref(260,'ref','EU-Etikett'),
   fat:ref(70,'ref','EU-Etikett'),
   sat:ref(kcal==null?null:kcal/90,'max','10 % der Energie'),
   salt:ref(6,'max','DGE'),
   sugar:ref(90,'ref','EU-Etikett'),
   // DGE, DAG und DDG: freie Zucker < 10 % der Tagesenergie, 4 kcal je Gramm.
   freeSugar:ref(kcal==null?null:kcal/40,'max','DGE · freie Zucker'),
   fiber:ref(30,'min','DGE')
  };
 }
 function percent(value,reference){
  const {lo,hi}=reference||{};
  if(![value,lo,hi].every(Number.isFinite)||lo<=0||hi<lo||value<0)return '';
  const ratio=n=>value>0&&value*100<n?'<1':String(Math.round(value*100/n));
  const low=ratio(hi),high=ratio(lo);
  return (low===high?low:low+'–'+high)+' %';
 }
 // Derselbe Bezug für ein Rezept und für die Summe beliebig vieler Portionen.
 // Bei unklarer Zuckerzugabe ergeben die Zutaten eine rechnerische Spanne.
 function freeSugarView(min,max,reference){
  const limit=reference?.lo,hasLimit=Number.isFinite(limit)&&limit>0;
  const label=hasLimit?'DGE · unter '+limit.toLocaleString('de-DE',{maximumFractionDigits:2})+' g am Tag':'Tagesgrenze offen';
  const empty={amount:'offen',percent:'',label,uncertain:false,low:null,high:null};
  if(![min,max].every(Number.isFinite)||min<0||max<min)return empty;
  const uncertain=max>min;
  const fmt=n=>n.toLocaleString('de-DE',{maximumFractionDigits:1});
  const span=(a,b)=>a===0?'bis '+fmt(b):fmt(a)+'–'+fmt(b);
  // Bei Spannen nach außen runden. Für sehr kleine sichere Beiträge
  // keine Null ausgeben, wenn nur die Anzeige auf 0,0 g runden würde.
  const floor=n=>Math.floor(Number(n.toFixed(9))),ceil=n=>Math.ceil(Number(n.toFixed(9)));
  const amount=uncertain?span(floor(min*10)/10,ceil(max*10)/10):
   min>0&&min<.1?'< 0,1':fmt(min);
  const view={...empty,amount:amount+' g',uncertain};
  if(!hasLimit)return view;
  const low=min*100/limit,high=max*100/limit;
  view.percent=uncertain?span(floor(low),ceil(high))+' %':percent(min,reference);
  view.low=Math.min(100,low)+'%';
  view.high=Math.min(100,high)+'%';
  return view;
 }
 const sources=()=>`<details class="dayProof"><summary>Woher kommen die Tageswerte?</summary>
  <p>Der <a href="#bedarf">Bedarfsrechner</a> schätzt den Energieverbrauch und ordnet die Eiweißmenge ein. Eine Spanne ergibt zwei mögliche Tagesanteile. Der kleinere Anteil bezieht sich auf den höheren Tageswert.</p>
  <p>Die <a href="https://www.dge.de/wissenschaft/referenzwerte/protein/">DGE</a> empfiehlt gesunden Erwachsenen von 19 bis 64 Jahren bei Normalgewicht täglich 0,8 g Eiweiß je kg. Ab 65 Jahren gilt ein Schätzwert von 1,0 g/kg. Bei besonderen Zielen gelten die Angaben im Rechner.</p>
  <p>Für meine eigene Planung wähle ich 1,2 g/kg, den unteren Wert der <a href="https://www.realfood.gov/documents/DGA.pdf#page=3">US-Leitlinien</a>. Das ist meine persönliche Orientierung. ${atlasLink}</p>
  <p>Die Auswahl im Rechner gilt nur für gesunde Erwachsene von 19 bis 64 Jahren mit Normalgewicht. Bei Erkrankungen können andere Empfehlungen gelten. Kläre deinen Bedarf insbesondere bei <a href="https://kdigo.org/wp-content/uploads/2024/03/KDIGO-2024-CKD-Guideline.pdf#page=93">fortgeschrittener Nierenschwäche</a> mit deinem Behandlungsteam.</p>
  <p>Für Erwachsene nennt die DGE mindestens <a href="https://www.dge.de/gesunde-ernaehrung/faq/ausgewaehlte-fragen-und-antworten-zu-ballaststoffen/">30 g Ballaststoffe</a> und als Orientierung bis zu <a href="https://www.dge.de/gesunde-ernaehrung/faq/speisesalz/">6 g Salz</a> pro Tag. Für <a href="https://www.dge.de/gesunde-ernaehrung/faq/fettleitline/">gesättigte Fettsäuren</a> vergleichen wir mit 10 % der Tagesenergie, umgerechnet mit 9 kcal pro Gramm.</p>
  <p>Für Kohlenhydrate, Fett und Gesamtzucker verwenden wir die festen <a href="https://eur-lex.europa.eu/eli/reg/2011/1169/oj/deu">EU-Referenzmengen für Etiketten (Anhang XIII B)</a> bei 2.000 kcal. Sie dienen nur zum Vergleichen. Die 90 g Gesamtzucker umfassen zum Beispiel auch Milchzucker und sind kein Verzehrziel.</p>
  <p>Die <a href="https://www.dge.de/fileadmin/dok/gesunde-ernaehrung/ernaehrungsempfehlung/10-regeln/Konsensuspapier_Zucker_DAG_DDG_DGE_2018.pdf">DGE, DAG und DDG</a> empfehlen wie die <a href="https://www.who.int/news-room/fact-sheets/detail/healthy-diet">WHO</a>, freie Zucker auf weniger als 10 % der Tagesenergie zu begrenzen. Bei 4 kcal pro Gramm entspricht das z. B. unter 50 g bei 2.000 kcal. Foodie verwendet die Energieschätzung aus dem Bedarfsrechner.</p>
  <p>Freie Zucker sind zugesetzte Zucker sowie die Zucker in Honig, Sirup, Fruchtsaft und Saftkonzentrat. Zucker aus ganzem Obst und natürlicher Milchzucker zählen nur zum Gesamtzucker. Für Zutaten mit unbekanntem Anteil rechnen wir eine Spanne von null bis zum gesamten Zucker dieser Zutat. Die Schraffur zeigt diesen rechnerischen Spielraum.</p>
 </details>`;
 return Object.freeze({get:()=>state,set,references,percent,freeSugarView,sources,proteinPlan,atlasLink,revision:()=>revision});
})();
