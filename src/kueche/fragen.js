// Die Reihenfolge der Fachgebiete bleibt unabhängig von der Lesereihenfolge.
// Die optionale Auswahl bleibt im aktuellen Tab.
// Mengen in den Beispielen stammen aus den jeweiligen Grundrezepten.
const kitchenQuestions=[
 ['Pneumologie','Wie teile ich einen Teller in zwei kleine Mahlzeiten?',
  'Verteile Reis, Brokkoli, Tofu und Sauce jeweils zur Hälfte. So siehst du die Zutaten, Nährwerte und Kosten pro Hälfte und für beide zusammen. Im Tagesplan kannst du zunächst eine Hälfte eintragen.',
  'Durch das Teilen ändert sich dein Tagesbedarf nicht. Wenn du länger kaum essen kannst oder ungewollt abnimmst, lass das ärztlich abklären.',
  ['kochbuch/sesam','Sesam-Ingwer-Tofu aufteilen','split'],['etikett/etikettAllergene','Bei Allergien die Packung prüfen']],
 ['Kardiologie','Wie würze ich mit weniger Salz?',
  'Ersetze beim Sesam-Ingwer-Tofu die Sojasauce durch die gleiche Menge salzreduzierte Sojasauce. Ingwer bringt Schärfe. Vergleiche den Salzgehalt je 100 ml auf der Flasche und je Teller im Rezept.',
  'Salzreduzierte Sojasauce und kaliumhaltiger Salzersatz sind verschiedene Produkte. Bei eingeschränkter Nierenfunktion oder Medikamenten, die den Kaliumwert erhöhen, Kaliumsalz erst ärztlich abklären.',
  ['kochbuch/sesam','Die beiden Sojasaucen vergleichen','sauce'],['visualisierungen/salz','Salz in der Mahlzeit finden']],
 ['Endokrinologie','Woran erkenne ich zugesetztes Jod?',
  'Schau in der Zutatenliste nach „Jodsalz“ oder „jodiertes Speisesalz“. Vergleiche das mit einer Packung, auf der nur „Salz“ steht. Im Curry steht Jodsalz ausdrücklich im Rezept.',
  'Die Salzzeile der Nährwerttabelle verrät weder die Jodmenge noch deine persönliche Versorgung.',
  ['etikett/etJod','Jod auf dem Etikett einordnen'],['kochbuch/curry-tofu','Zutaten im Spinat-Curry','basket']],
 ['Nephrologie','Kann ich die Beilage mit meiner Vorgabe vergleichen?',
  'Wähle beim Sesam-Ingwer-Tofu Reis oder Vollkornreis. Beide wiegst du trocken. Die Vorschau zeigt die Zutatenmenge und was sich auf dem ganzen Teller ändert.',
  'Für Kalium und Phosphat fehlt hier ein belastbarer Paarvergleich. Die Eiweißmenge sagt darüber nichts aus. Kläre mit deinem Behandlungsteam, welche Werte und Mengen für dich gelten.',
  ['kochbuch/sesam','Reis und Vollkornreis vergleichen','brownrice']],
 ['Gastroenterologie','Wie fange ich mit weniger Hülsenfrüchten an?',
  'Probiere im Linsenreis zunächst die halbe Linsenmenge. Du kannst im Rezept auch eine eigene Menge eintragen. Spüle die Linsen ab, gare sie separat nach Packungsangabe ganz weich und mische sie erst dann unter den Reis.',
  'Die kleinere Menge ändert auch den Eiweißgehalt der Mahlzeit. Wie gut du sie verträgst, ist individuell.',
  ['kochbuch/linsenreis','Linsenmenge vergleichen','lentils'],['kochbuch/linsenreis','Zutaten selbst anpassen','basket']],
 ['Angiologie','Wie wird meine Brotzeit zum pflanzlichen Snack für unterwegs?',
  'Streiche Hummus statt Gouda aufs Vollkornbrot. Nimm die Gurkenscheiben separat mit, damit das Brot knackig bleibt. Halte den Belag unterwegs kühl. Zeit und Zutaten findest du im Rezept, den Anteil am Preis in der Einkaufsliste.',
  'Wenn du wegen deines Blutdrucks auf Salz achtest, rechne Brot und Belag in deiner Portionsgröße zusammen. Hummus kann je nach Produkt mehr Salz als Käse enthalten. Prüfe bei Allergien auch den Hummus auf Sesam.',
  ['kochbuch/gurkenbrot','Gouda durch Hummus ersetzen','bread'],['kochbuch/gurkenbrot','Einkauf und Kosten','shopping']],
 ['Hämatologie','Was passt zu einer pflanzlichen Eisenquelle?',
  'Linsen liefern Eisen. Dazu passt rote Paprika. Wasche sie gründlich und reiche zum Beispiel ein paar Streifen frisch zum Linsenreis. Wenn du auf Rohkost verzichten sollst, gare sie wie im Rezept. Vitamin C kann die Aufnahme von pflanzlichem Eisen verbessern.',
  'Wie viel Eisen dein Körper aufnimmt, hängt auch von der übrigen Mahlzeit und deinen Eisenspeichern ab. Einen vermuteten Mangel bitte abklären lassen.',
  ['kochbuch/linsenreis','Linsenreis mit Paprika ansehen','basket'],['naehrstoffquellen','Nährstoffquellen einordnen']],
 ['Rheumatologie','Meine Hände tun weh. Wie kann ich mir Schneiden und Öffnen erleichtern?',
  'Nimm für den Sesam-Ingwer-Tofu schon zerteilte frische Brokkoliröschen. Wiege nur die verwendeten Röschen ab. Wasche und gare sie. Ein Beutel mit Aufreißlasche oder Hilfe beim Öffnen kann Arbeit sparen.',
  'Vorgeputztes Gemüse kann je Kilo mehr kosten. Unter „Preise anpassen“ kannst du den Grundpreis einsetzen. Vom ganzen Kopf bleibt beim Putzen eventuell etwas übrig.',
  ['kochbuch/sesam','Brokkoli im Einkauf nachrechnen','shopping']],
 ['Hausarztmedizin','Was koche ich günstig für heute und morgen?',
  'Koche den Linsenreis für zwei Portionen. Vergleiche in der Einkaufsliste die verbrauchten Zutaten mit dem Preis je Teller. Für ganze Packungen kann an der Kasse mehr anfallen.',
  'Die zweite Portion gleich flach abfüllen, rasch auf unter 7 °C abkühlen und bis morgen durchgehend kühl halten, auch unterwegs. Beim Aufwärmen überall mindestens 2 Minuten auf 70 °C erhitzen. Zu lange warm stehender Reis kann auch nach erneutem Erhitzen unsicher sein.',
  ['kochbuch/linsenreis','Einkauf für den Linsenreis','shopping'],['budget','Packung und Verbrauch vergleichen']],
 ['Ernährungsmedizin','Gleiche Portion oder gleich viel Eiweiß?',
  'Vergleiche zuerst gleich viele Gramm Tofu und Rinderhack. Wechsle dann zu „Gleich viel Eiweiß“. Jetzt bleibt die Eiweißmenge fest und die benötigten Gramm ändern sich.',
  'Eine Rechenmenge kann für einen Teller unpraktisch groß sein. Auch bei gleich viel Eiweiß können Energie, Aminosäuren und Verdaulichkeit verschieden sein.',
  ['portionen/haupt','Mit gleicher Portion starten'],['mix','Eiweißqualität verstehen']],
 ['Allgemeine Innere Medizin','Wie passen wenig Appetit, mein Budget und weitere Vorgaben zusammen?',
  'Vergleiche beim Linsenreis zwei Möglichkeiten. Mit einer halben Portion isst du zunächst von allem weniger. Mit halb so vielen Linsen bleiben Reis und Gemüse auf dem Teller. Prüfe jeweils Eiweiß, Energie und Kosten.',
  'Wer später die zweite Hälfte isst, verbraucht zusammen dieselbe Menge. Bei mehreren Vorgaben, etwa für Nieren oder Leber, besprich, was für dich Vorrang hat. Bei anhaltend wenig Appetit oder ungewolltem Gewichtsverlust hol dir ärztlichen Rat.',
  ['kochbuch/linsenreis','Ganze Portion aufteilen','split'],['kochbuch/linsenreis','Nur Linsen halbieren','lentils']],
 ['Diabetologie','Wie ändern sich die Kohlenhydrate, wenn ich den Reis halbiere?',
  'Halbiere beim Sesam-Ingwer-Tofu nur die trockene Reisportion. Die Sauce und alle anderen Zutaten zählen weiter mit. Vergleiche deshalb die Kohlenhydrate auf dem ganzen Teller.',
  'Aus der Kohlenhydratmenge allein lässt sich weder der Blutzuckerverlauf noch eine Insulindosis ableiten. Stimme größere Änderungen bei Unterzuckerungsrisiko mit deinem Behandlungsteam ab.',
  ['kochbuch/sesam','Nur die Beilage halbieren','grain']]
];
// Kurze Anschlussfragen stehen direkt bei der jeweiligen Küchenentscheidung.
const kitchenParts=[
 ['Portionen und Einkauf',[1,11,9,8]],
 ['Tauschen und Würzen',[2,3,6,5]],
 ['Nährstoffe im Essen',[7,10,4,12]]
];
const kitchenTips={
 9:['Was hält mich länger satt?',
  'Gib zum Linsenreis eine Portion Gemüse. So bekommt die Mahlzeit mehr Volumen. Auch Eiweiß und Ballaststoffe können zur Sättigung beitragen. Beobachte, wie lange du dich damit angenehm satt fühlst.',
  ['abnehmen/volumen','Portionen nach Volumen vergleichen']],
 8:['Welches Fett passt in die Gemüsepfanne?',
  'Mit raffiniertem Rapsöl statt Butter ersetzt du einen Teil der gesättigten durch ungesättigte Fettsäuren. Das kann helfen, das LDL-Cholesterin zu senken.',
  ['ernaehrung','Fette in der Ernährung']],
 6:['Wie ersetze ich einen Teil des Fleischs in der Bolognese?',
  'Nimm für den ersten Versuch nur die Hälfte des Hackfleischs. Weiche Sojagranulat nach Packungsangabe ein und nimm es für die andere Hälfte. Wenn du dich ganz vegan ernährst, brauchst du ein Vitamin-B₁₂-Präparat.',
  ['klein','Den halben Tausch ausprobieren']],
 10:['Was hilft mir, meine Kraft zu erhalten?',
  'Plane neben eiweißhaltigen Mahlzeiten auch regelmäßiges Krafttraining ein. Welches Gericht passt zu dir und wann hast du Zeit für die nächste Einheit?',
  ['muskeln','Muskeln erhalten']],
 12:['Was trinke ich zum Essen?',
  'Wasser statt gezuckerter Limonade spart Zucker. Bei Typ-2-Diabetes zählen die Kohlenhydrate im Getränk zur Mahlzeit dazu. Bei einer metabolischen Fettleber lohnt es sich, Getränke, Essen und Bewegung zusammen zu betrachten. Vielleicht passt nach dem Essen ein Spaziergang in deinen Tag.',
  ['abnehmen/getraenk','Getränke vergleichen'],['halten','Gewohnheiten im Alltag']]
};
const kitchenLabels=[
 'Teller aufteilen?', 'Mit weniger Salz würzen?', 'Jodsalz erkennen?', 'Beilage anpassen?',
 'Mit wenig Bohnen starten?', 'Pflanzliche Brotzeit?', 'Eisen besser aufnehmen?', 'Hände entlasten?',
 'Günstig vorkochen?', 'Portion oder Eiweiß vergleichen?', 'Wenig Appetit, kleines Budget?', 'Reis halbieren?'
];

// Eine Reihenfolge für die Sprungliste und den Lesetext. Die Adressen hängen
// am Inhalt, damit eine andere Reihenfolge alte Lesezeichen nicht verändert.
function questionGuide({id,route,index,groups,fields=false}){
 const all=groups.flatMap(([,items])=>items);
 const number=q=>`<span class="questionNumber" aria-hidden="true">${all.indexOf(q)+1}</span>`;
 const start=q=>`<a href="#${route}/${q.anchor}" data-jump="${q.anchor}">${number(q)}<span>${q.short}</span></a>`;
 const example=([url,label,step])=>`<a href="#${url}"${step?` data-kitchen-step="${step}"`:''}><span>${label}</span> <span aria-hidden="true">→</span></a>`;
 function article(q){
  const [why,tip,...more]=q.tip||[];
  return `<article class="kitchenQuestion" data-question="${q.n}">
   <h3 id="${q.anchor}">${number(q)}<span>${q.title}</span></h3>
   <p>${q.idea}</p><p class="kitchenLimit">${q.limit}</p>
   <div class="questionLinks">${q.links.map(example).join('')}${q.atlas?`<a class="atlasLink" href="https://naehrstoffatlas.engert.me/#${q.atlas}" target="_blank" rel="noopener noreferrer"><span>Nährstoffatlas · ${q.detail}</span> <span aria-hidden="true">↗</span></a>`:''}</div>
   ${tip?`<section class="kitchenTip"><h4>${why}</h4><p>${tip}</p><div class="questionLinks">${more.map(example).join('')}</div></section>`:''}
   <a class="questionUp" data-up href="#${route}/${index}"><span aria-hidden="true">↑</span> Alle Fragen</a>
  </article>`;
 }
 return `<div id="${id}" class="questionGuide">
 <nav class="questionIndex" aria-label="Direkt zur Antwort">
  <div class="questionBar"><h2 id="${index}">Alle Fragen</h2>${fields?'<button type="button" id="foodSubject" aria-pressed="false">Nach Fachgebiet</button>':''}</div>
  <div class="questionList">${all.map(start).join('')}</div>
 </nav>
 ${groups.map(([label,items],i)=>`<section class="kitchenPart" aria-labelledby="${index}-teil-${i}">
  <h2 id="${index}-teil-${i}">${label}</h2><div>${items.map(article).join('')}</div>
 </section>`).join('')}
 </div>`;
}
function kitchenAdvice(){
 const groups=kitchenParts.map(([label,ids])=>[label,ids.map(n=>{
  const [,title,idea,limit,...links]=kitchenQuestions[n-1];
  return {n,anchor:'kueche-'+n,short:kitchenLabels[n-1],title,idea,limit,links,tip:kitchenTips[n]};
 })]);
 return questionGuide({id:'foodQuestions',route:'beratung',index:'kitchenIndex',groups,fields:true});
}
function setupKitchenAdvice(){
 const root=$('foodQuestions'),subject=$('foodSubject');
 const links=[...root.querySelectorAll('a[data-jump]')];
 function showFields(on){
  subject.setAttribute('aria-pressed',String(on));
  for(const a of links){
   const n=Number($(a.dataset.jump).closest('article').dataset.question);
   a.lastElementChild.textContent=on?kitchenQuestions[n-1][0]:kitchenLabels[n-1];
  }
 }
 const snapshot=()=>({fields:subject.getAttribute('aria-pressed')==='true'});
 subject.onclick=()=>showFields(!snapshot().fields);
 root.addEventListener('click',event=>{
  const link=event.target.closest('a[data-kitchen-step]');
  if(!link||event.defaultPrevented||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button>0)return;
  window.cookExample?.(event,link);
 });
 return {snapshot,enter(state){if(state)showFields(!!state.fields)}};
}

const productData=/* Produktdaten */{};
function productAdvice(){
 return questionGuide({id:'productQuestions',route:'produktfragen',index:'produktIndex',groups:productData.groups});
}
