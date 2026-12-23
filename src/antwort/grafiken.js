// Eine kurze Antwort, der Sprung zur Grafik und genau ein nächster Schritt.
// Vorhandene Übergaben (Lebensmittel, Menge, Umweltansicht) haben Vorrang.
;(()=>{
 const jump=$('toGraph'),next=$('vxContinue');
 const links=document.createElement('div');
 links.className='vxActions';
 jump.before(links);
 links.append(jump,next);
 const recipe=document.createElement('a');
 recipe.className='vxRecipe';
 recipe.hidden=true;
 $('vxMore').before(recipe);
 const needs=document.createElement('a');
 needs.className='vxNeed';
 needs.hidden=true;
 needs.href=urlOf('#bedarf');
 needs.textContent='Eiweißbedarf berechnen →';
 $('vxFilters').after(needs);

 // Ziele ohne Mengenübergabe. Beim Rezept wird die gewählte Variante geöffnet.
 // Veränderte Salzmengen gelten nur in der Grafik, daher „Originalrezept“.
 const tasks={
  'preis-protein':['preise','Eigene Preise eintragen'],
  mahlzeiten:['visualisierungen/rezeptwechsel','Zwei Varianten vergleichen'],
  aminosaeuren:['mix','Eiweißquellen kombinieren'],
  calcium:['etikett','Etikett prüfen'],
  phasen:['umwelt/chain','Vom Acker bis zur Küche'],
  prioritaeten:['start','Nach eigenen Schwerpunkten suchen'],
  datenqualitaet:['einstieg/kapitel/quellen/wasserbeleg','Umweltdaten verstehen']
 };
 function practical(slug,q){
  if(!next.hidden)return;
  if(slug==='salz'||slug==='rezeptwechsel'){
   const url=urlOf('#gerichte/'+menus[q.dish].slug);
   url.searchParams.set('portionen','1');
   url.searchParams.set('variante',slug==='salz'?q.variant:q.b);
   next.href=url;
   next.textContent=slug==='salz'?'Originalrezept öffnen →':'Neue Variante zubereiten →';
  }else if(tasks[slug]){
   const [key,title]=tasks[slug];
   next.href=urlOf('#'+key);
   next.textContent=title+' →';
  }else return;
  next.hidden=false;
 }
 // Die Idee zum Kochen folgt der aktuellen Auswahl, auch bei zurückgesetzten
 // Eingaben, eigenen Preisen oder einem Sprung aus dem Browserverlauf.
 function suggest(slug,q){
  let ids=Array.from($('vxLead').querySelectorAll('[data-vingredient]'),row=>Number(row.dataset.vingredient));
  if(slug==='preis-protein')ids=[+q.focus];
  if(slug==='proteinmix')ids=[+q.x>0&&+q.first,+q.x<(q.total||100)&&+q.second].filter(Boolean);
  if(slug==='belag'||slug==='umweltwert')ids=[+q.a,+q.b];
  let best,score=0;
  if(ids.length)for(const dish of window.cookDirectory){
   const matched=ids.filter(id=>dish.foodIds.includes(id)).length;
   if(matched>score){best=dish;score=matched}
  }
  recipe.hidden=!best;
  if(!best||recipe.dataset.dish===best.id)return;
  recipe.dataset.dish=best.id;
  recipe.href=urlOf('#kochbuch/'+best.id);
  recipe.innerHTML='<svg aria-hidden="true" viewBox="0 0 120 100"><use href="#m-'+best.icon+'"/></svg>'+
   '<span><small>Rezeptidee · '+best.time+' Min.</small><strong></strong></span><b aria-hidden="true">→</b>';
  recipe.querySelector('strong').textContent=best.title;
 }
 window.foodChartAction=(slug,q)=>{
  needs.hidden=slug!=='proteinpreis';
  if(slug==='proteinmix'&&q.total)$('vxReading').textContent='Die beiden Mengen ergeben zusammen '+q.total+' g. Die Balken zeigen das Aminosäuremuster je Gramm Eiweiß.';
  practical(slug,q);
  suggest(slug,q);
 };
})();
