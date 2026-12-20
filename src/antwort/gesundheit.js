// Vom Ergebnis zu einem passenden nächsten Schritt. Die Rechner und ihre
// Eingabefelder bleiben dieselben, auch wenn sie in die Wochenbilanz wandern.
;(()=>{
 const el=id=>document.getElementById(id);
 const weight=el('abnehmen');
 const view=key=>weight.querySelector('[data-example="'+key+'"]');

 function next(path,title,description,icon){
  const a=document.createElement('a');
  a.className='qaHealth'+(icon?' qaDish':'');
  a.href=urlOf('#'+path);
  if(icon)a.innerHTML='<svg aria-hidden="true" viewBox="0 0 120 100"><use href="#m-'+icon+'"/></svg>';
  const text=document.createElement('span'),sub=document.createElement('small');
  text.textContent=title;
  sub.textContent=description;
  text.append(sub);
  a.append(text);
  return a;
 }
 function recipe(id){
  const r=window.cookDirectory.find(item=>item.id===id);
  return r?next('kochbuch/'+r.id,r.title,'Rezeptidee · '+r.time+' Min.',r.icon):next('kochbuch','Rezepte','Zutaten und Zubereitung');
 }
 // Die Gesamtzeit und der Name folgen dem Kochbuch. Auch beim Zurückgehen
 // oder nach einer Änderung in der Wochenbilanz bleibt die Idee passend.
 function recipeFor(result,anchor,choose){
  let current,card;
  function refresh(){
   const id=choose();
   if(current===id)return;
   current=id;
   const link=recipe(id);
   if(card)card.replaceWith(link);
   else anchor.after(link);
   card=link;
  }
  refresh();
  result.addEventListener('foodie:result',refresh);
 }
 // Der obere Kurzweg nutzt dieselbe Übernahme wie das Ende des Rechners.
 // Der bestehende Wochenplan und die individuelle Häufigkeit bleiben erhalten.
 function toWeek(anchor){
  const button=document.createElement('button');
  button.type='button';
  button.className='qaHealthWeek';
  button.textContent='In die Wochenbilanz übernehmen →';
  button.addEventListener('click',()=>weight.querySelector('.healthLinks button')?.click());
  anchor.after(button);
 }

 // Wochenbilanz und Einzelvergleiche
 weight.querySelector('.oneLine').innerHTML='Größe und Zutaten bestimmen, wie viel Energie eine Mahlzeit liefert. Vergleiche in der <a href="#abnehmen/bilanz">Wochenbilanz</a>, was schon ein einzelner Tausch verändert.';
 weight.querySelector('.weekIntro p').textContent='Wähle, was du tauschen möchtest. Mengen und Tage lassen sich für jede Änderung einzeln anpassen.';
 weight.querySelector('.wdReport').append(next('tage','Ganze Tage vergleichen','Was liefern die Mahlzeiten zusammen?'));
 const drink=view('getraenk');
 drink.querySelector('p').textContent='Wähle ein Getränk. Menge und Etikettwert kannst du unten anpassen.';
 drink.prepend(el('wdOutput'));
 toWeek(el('wdOutput'));
 // Unter der eigenen Mengeneingabe bleibt die Rückmeldung auch dann
 // sichtbar, wenn das Ergebnis am Seitenanfang aus dem Bild gerutscht ist.
 const currentDrink=document.createElement('button');
 currentDrink.type='button';
 currentDrink.className='qaHealthWeek';
 function updateDrink(){
  const output=el('wdOutput');
  currentDrink.textContent='↑ '+(output.querySelector('strong')?.textContent||output.textContent);
 }
 currentDrink.addEventListener('click',()=>{
  el('wdOutput').focus({preventScroll:true});
  window.foodReveal(el('wdOutput'));
 });
 el('wdOutput').tabIndex=-1;
 drink.querySelector('.wdGlassResult').prepend(currentDrink);
 el('wdOutput').addEventListener('foodie:result',updateDrink);
 updateDrink();
 drink.querySelector('.wdGlassResult').append(next('etikett','Etikett prüfen','Werte für deine Portion umrechnen'));
 const bread=view('brotzeit');
 bread.prepend(el('wdDiff'));
 toWeek(el('wdDiff'));
 bread.querySelector('p').innerHTML='Beide Teller wiegen <b>400 g</b>. Wasserreiches Gemüse liefert pro Gramm weniger Energie als Brot. Das nennt man eine niedrigere Energiedichte.';
 el('wdCompare').after(recipe('gurkenbrot'));

 const fiber=view('faser');
 const fiberInfo=fiber.querySelector('p');
 fiberInfo.textContent='Vergleiche je eine Zutat der Mahlzeit.';
 const fiberNote=el('wdFiberDetail').querySelector('.fine');
 fiberNote.prepend('Ballaststoffe unterstützen die Verdauung und können länger satt halten. ');
 fiberNote.after(el('wdFiberIdea'));
 const fiberDishes=['gurkenbrot','spaghetti-linsen','tempeh','gurkenbrot','linsenreis','snack','linsenreis','hafer','hafer','brotzeit','ingwer'];
 recipeFor(el('wdQuality'),el('wdFiberIdea'),()=>fiberDishes[+el('wdPair').value]);
 toWeek(el('wdQuality'));

 // Kurzer Einstieg mit der medizinischen Grenze direkt bei der Portionswahl.
 const gl=view('portion'),definition=gl.querySelector('p');
 definition.textContent='Die glykämische Last (GL) verbindet die Menge an verwertbaren Kohlenhydraten mit dem glykämischen Index (GI). Sie eignet sich weder zur Vorhersage deines Blutzuckers noch zur Insulindosierung.';
 // Die dynamische Beschriftung am Regler benennt immer die Bezugsmenge
 // (z. B. „75 g Reis trocken“). Die Erklärung folgt direkt unter der Grafik.
 el('wdMath').after(el('wdLoad').querySelector('p'));
 const glExplain=gl.querySelector('.wdGIs + p');
 glExplain.after(next('naehrstoffquellen','Gute Nährstoffquellen','Kohlenhydrate und Ballaststoffe gemeinsam betrachten'));

 const examples=view('beispiele');
 examples.querySelector('p').textContent='Jedes Beispiel zeigt einen täglichen Tausch. Mit „Allein durchrechnen“ ersetzt du die bisherige Auswahl in der Wochenbilanz.';
 el('wdScenarios').nextElementSibling.textContent='Danach kannst du weitere Änderungen ergänzen.';
 const volume=view('volumen');
 volume.querySelector('p').textContent='Vergleiche zwei gleich energiereiche Portionen. Wasserreiches Gemüse bringt viel Volumen bei wenig Energie.';
 const dailyDishes=['gemuesepfanne','hafer','backkartoffel','brotzeit','gurkenbrot'];
 recipeFor(el('dayFigure'),volume.querySelector('.dayNote'),()=>dailyDishes.find((_,i)=>el('dayView'+i).getAttribute('aria-pressed')==='true'));
 const model=view('fxCurve');
 model.querySelector('p').textContent='Mit sinkendem Gewicht sinkt oft der Energiebedarf. Das Modell ist keine persönliche Prognose.';
 const daily=document.createElement('div');
 daily.className='qaHealthDaily';
 el('modelInput').after(daily);
 daily.append(model.querySelector('label[for=modelInput]'),el('modelInput'));
 el('weightEstimate').after(el('useWeek'));
 model.querySelector('details').before(next('bedarf','Energiebedarf schätzen','Wie wirken sich Alter, Gewicht und Bewegung aus?'));

 // Bei Studien bleiben Vergleichsgruppe, Zeit und Geltungsbereich sichtbar.
 const heart=el('heartStudy'),study=el('wirkung').querySelector('.oneLine');
 const context=heart.nextElementSibling;
 study.textContent='In einer Studie bei koronarer Herzkrankheit (KHK) waren mit mediterraner Ernährung rund fünf Menschen weniger je 100 von einem schweren Herz-Kreislauf-Ereignis betroffen als mit fettarmer Ernährung.';
 context.textContent='Gezählt wurden unter anderem Herzinfarkte und Schlaganfälle durch einen Gefäßverschluss. Zur mediterranen Ernährung gehören viel Gemüse, Hülsenfrüchte, Vollkorn und Olivenöl.';
 context.after(recipe('linsenpaprika'));
 const salt=el('saltStudyPanel');
 salt.querySelector('.oneLine').textContent='Weniger Salz kann den Blutdruck senken. Wie stark, hängt auch vom Ausgangsblutdruck ab. Die Grafik zeigt den Unterschied zur üblichen Salzmenge.';
 salt.querySelector('figure + p').after(next('visualisierungen/belag','Salz im Brotbelag vergleichen','Wie viel Salz steckt in deiner Portion?'));
 el('muskeln').querySelector('.fxCard').append(next('vergleich','Gleich viel Eiweiß','Wie viel Tofu oder Fleisch liefert dieselbe Eiweißmenge?'));
 el('halten').querySelector('.fxCard:nth-child(2)').append(recipe('brotzeit'));
})();
