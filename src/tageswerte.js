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
 const sources=()=>`<details class="dayProof"><summary>Woher kommen die Tageswerte?</summary>
  <p>Der <a href="#bedarf">Bedarfsrechner</a> schätzt den Energieverbrauch und ordnet die Eiweißmenge ein. Eine Spanne ergibt zwei mögliche Tagesanteile. Der kleinere Anteil bezieht sich auf den höheren Tageswert.</p>
  <p>Die <a href="https://www.dge.de/wissenschaft/referenzwerte/protein/">DGE</a> empfiehlt gesunden Erwachsenen von 19 bis 64 Jahren bei Normalgewicht täglich 0,8 g Eiweiß je kg. Ab 65 Jahren gilt ein Schätzwert von 1,0 g/kg. Bei besonderen Zielen gelten die Angaben im Rechner.</p>
  <p>Für meine eigene Planung wähle ich 1,2 g/kg, den unteren Wert der <a href="https://www.realfood.gov/documents/DGA.pdf#page=3">US-Leitlinien</a>. Das ist meine persönliche Orientierung. ${atlasLink}</p>
  <p>Die Auswahl im Rechner gilt nur für gesunde Erwachsene von 19 bis 64 Jahren mit Normalgewicht. Bei Erkrankungen können andere Empfehlungen gelten. Kläre deinen Bedarf insbesondere bei <a href="https://kdigo.org/wp-content/uploads/2024/03/KDIGO-2024-CKD-Guideline.pdf#page=93">fortgeschrittener Nierenschwäche</a> mit deinem Behandlungsteam.</p>
  <p>Für Erwachsene nennt die DGE mindestens <a href="https://www.dge.de/gesunde-ernaehrung/faq/ausgewaehlte-fragen-und-antworten-zu-ballaststoffen/">30 g Ballaststoffe</a> und als Orientierung bis zu <a href="https://www.dge.de/gesunde-ernaehrung/faq/speisesalz/">6 g Salz</a> pro Tag. Für <a href="https://www.dge.de/gesunde-ernaehrung/faq/fettleitline/">gesättigte Fettsäuren</a> vergleichen wir mit 10 % der Tagesenergie, umgerechnet mit 9 kcal pro Gramm.</p>
  <p>Für Kohlenhydrate, Fett und Gesamtzucker verwenden wir die festen <a href="https://eur-lex.europa.eu/eli/reg/2011/1169/oj/deu">EU-Referenzmengen für Etiketten (Anhang XIII B)</a> bei 2.000 kcal. Sie dienen nur zum Vergleichen. Die 90 g Gesamtzucker umfassen zum Beispiel auch Milchzucker und sind kein Verzehrziel.</p>
  <p>Die <a href="https://www.who.int/news-room/fact-sheets/detail/healthy-diet">WHO</a> empfiehlt, freie Zucker auf weniger als 10 % der Tagesenergie zu begrenzen. Dazu zählen zugesetzte Zucker und die Zucker in Honig, Sirup, Fruchtsaft und Saftkonzentrat. Aus dem Gesamtzucker lässt sich dieser Anteil nicht bestimmen.</p>
 </details>`;
 return Object.freeze({get:()=>state,set,references,percent,sources,proteinPlan,atlasLink,revision:()=>revision});
})();
