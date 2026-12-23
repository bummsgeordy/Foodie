// Kleine, ortsbezogene Wege von der Antwort zur Umsetzung. Die Angaben zum
// Rezept kommen aus derselben Liste wie die Suche und die Rezeptansicht.
;(()=>{
 const step=(anchor,path,title,sub,icon)=>{
  const a=document.createElement('a');
  a.href=urlOf('#'+path);
  a.className='nextFood';
  if(icon)a.innerHTML='<svg aria-hidden="true" viewBox="0 0 120 100"><use href="#m-'+icon+'"/></svg>';
  const label=document.createElement('span'),hint=document.createElement('small');
  label.textContent=title;
  hint.textContent=sub;
  label.append(hint);
  a.append(label);
  anchor.after(a);
  return a;
 };
 const shortcuts=(root,targets)=>{
  const nav=document.createElement('nav');
  nav.className='taskLinks';
  nav.setAttribute('aria-label','Weitere Möglichkeiten');
  for(const [key,text] of targets){
   const a=document.createElement('a');
   a.href=urlOf('#'+key);
   a.textContent=text+' →';
   nav.append(a);
  }
  root.append(nav);
 };
 const plan=['tagesplanung','Meinen Tag planen'],sample=['tage','Zwei Beispieltage vergleichen'],week=['abnehmen/bilanz','Energie durch Tausch pro Woche'];
 shortcuts($('tagesplanung').querySelector('.planChoice'),[sample,week]);
 shortcuts($('tage'),[plan,week]);
 shortcuts($('abnehmen').querySelector('.wdBudget'),[plan,sample]);
 shortcuts($('budgetFields').parentElement,[['visualisierungen/preis-protein','Preis pro Portion'],['visualisierungen/proteinpreis','Preis pro 10 g Eiweiß']]);
 step($('heatExample'),'naehrstoffquellen','Gute Nährstoffquellen erkennen','Was ist außer der Menge noch wichtig?');
 step($('turnSwap'),'abnehmen/bilanz','Mehrere Änderungen kombinieren','Getränke, Snacks und Beilagen für eine Woche vergleichen');
 step($('budgetFields'),'preiswert','Drei Mahlzeiten planen','Mit deinem Budget und den Preisen aus Foodie');
 step($('daySummary'),'budget','Was zahle ich an der Kasse?','Wochenbeispiel mit ganzen Packungen');
 step($('fxDays'),'bedarf','Zum eigenen Tagesbedarf','Eiweiß und Energie für dein Beispiel schätzen');
 step($('priceMore'),'gesellschaft/budgetInputs','Was kostet eine Portion?','Deine Grundpreise pro Portion und für 10 g Eiweiß');
 step($('ecoPair'),'umwelt/envAxis','Klima und Wasser im Vergleich','Wo liegen die anderen Lebensmittel?');
 step($('stages'),'visualisierungen/phasen','Die einzelnen Phasen vergleichen','Anbau, Tierhaltung, Verarbeitung und Transport');
 step($('ecoPlot'),'umwelt/ecoInputs','Zwei Portionen gegenüberstellen','Mengen ändern und fünf Umweltwerte prüfen');
 step($('seasonView'),'einstieg/kapitel/alltag/einkaufen','Den Einkauf planen','Saison, Preise und Packungen einordnen');
 step($('bubble'),'tagesplanung','Tagesplanung','Eigene Mahlzeit zusammenstellen und Portionspreis prüfen');
 const bill=$('fxBill');
 step(bill,'preiswert','Ein Tagesbudget ausprobieren','Frühstück, Mittagessen und Abendessen zusammenstellen');
 // Verweise beim Tausch folgen der tatsächlich gewählten Zutat.
 const next=step($('fxMix').querySelector('.fxCard'),'kochbuch','Rezepte','');
 const update=()=>{
  const i=+$('fxRecipe').value,original=+$('fxBlend').value===0;
  const key=(original?['spaghetti-rind','gurkenbrot','linsenreis','curry-haehnchen']:['spaghetti-soja','gurkenbrot','linsenreis','curry-tofu'])[i];
  const recipe=window.cookDirectory.find(r=>r.id===key);
  next.href=urlOf('#kochbuch/'+key);
  next.innerHTML='<svg aria-hidden="true" viewBox="0 0 120 100"><use href="#m-'+recipe.icon+'"/></svg><span>'+recipe.title+'<small>Rezeptidee · '+recipe.time+' Min. · mit Kochmodus</small></span>';
 };
 window.foodMixNext=update;
 update();
})();
