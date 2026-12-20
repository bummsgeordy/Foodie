{
 // Die erste Auswahl zeigt typische Lebensmittel zum jeweiligen Thema.
 // Weitere Lebensmittel kommen ausschließlich aus der gemeinsamen Datentabelle.
 const families=[
  ['Kohlenhydrate',['kh','b','sugar'],[37914,38110,38113,37922,37919,38587,41008,38147,8,19],
   'Wie viel Vollkorn steckt darin?',
   ['Vollkornbrot, Haferflocken und Vollkornnudeln liefern Stärke und Ballaststoffe. Beim Brot verrät die Zutatenliste mehr als die Farbe. Vergleiche die ersten Zutaten und den Ballaststoffgehalt.',
    'Kartoffeln, Bohnen und Obst bringen andere Nährstoffe mit. Im ganzen Apfel stecken auch Ballaststoffe. „Zucker gesamt“ umfasst den natürlichen Zucker im Obst ebenso wie zugesetzten Zucker. Den Unterschied klärt die <a href="#etikett">Zutatenliste</a>.']],
  ['Eiweiß',['p','b','s','f'],[41008,40096,42409,37935,6,7,1,8,38285,38141,38867,38440],
   'Welche Eiweißquelle passt zur Mahlzeit?',
   ['Linsen in der Sauce, Bohnen im Salat oder Tofu in der Pfanne liefern Eiweiß. Hülsenfrüchte und Getreide ergänzen einander bei den unentbehrlichen Aminosäuren. Ein Beispiel ist Linsensuppe mit Vollkornbrot.',
    'Auch Quark, Ei, Fisch und Fleisch liefern Eiweiß. Bei Aufschnitt oder Räuchertofu lohnt sich ein Blick auf Salz und gesättigte Fette. Vergleiche erst die Portion, dann die <a href="#vergleich">gleiche Menge Eiweiß</a>.']],
  ['Fette',['fat','f','mono','poly','ala','epa','dha'],[38746,38435,38230,38232,38563,38559,38440,38277,41981,15],
   'Welche Fette überwiegen?',
   ['Welche Fette man gegeneinander austauscht, zählt. Rapsöl im Dressing oder Nüsse im Müsli bringen ungesättigte Fettsäuren mit. Käse und manche Produkte auf Kokosfettbasis liefern vergleichsweise viele gesättigte Fettsäuren.',
    'Rapsöl, Walnüsse und Leinsamen liefern die pflanzliche Omega-3-Fettsäure ALA. Lachs liefert direkt die langkettigen Omega-3-Fettsäuren EPA und DHA. Bei pflanzlicher Ernährung kommen dafür auch <a href="https://www.dge.de/gesunde-ernaehrung/faq/faqs-vegane-ernaehrung/">geeignete Algenöle</a> infrage.']],
  ['Vitamine',['vitc','fol','b2','b12','vd'],[37929,38192,38433,41008,37914,38256,38263,38581,38969,38141,38440,13],
   'Was ergänzt sich über den Tag?',
   ['<strong>Vitamin C und Folat.</strong> Paprika und Brokkoli liefern Vitamin C. Spinat und Linsen liefern Folat. Lange Lagerung und Garen können Vitamingehalte verändern.',
    '<strong>Weitere B-Vitamine.</strong> Vollkorn liefert B₁, Milch B₂, Fisch Niacin und Kartoffeln B₆. Pilze liefern Pantothensäure und Haferflocken <a href="https://www.dge.de/wissenschaft/referenzwerte/biotin/">Biotin</a>.',
    '<strong>Vitamin B₁₂.</strong> Es steckt etwa in Milch, Eiern und Fisch. Prüfe bei Pflanzendrinks, was zugesetzt ist. Bei veganer Ernährung ist ein <a href="https://www.dge.de/gesunde-ernaehrung/faq/faqs-vegane-ernaehrung/">verlässliches B₁₂-Präparat</a> notwendig.',
    '<strong>Vitamin A, D, E und K.</strong> Möhren liefern eine Vorstufe von A, Pflanzenöle und Nüsse liefern E, grünes Gemüse K. Fettfisch liefert D. Für die Versorgung mit Vitamin D ist auch die Bildung in der Haut durch Sonnenlicht entscheidend.']],
  ['Mineralstoffe',['ca','fe','mg','kal','zn','iod','na','ph'],[38263,38581,38969,13,38277,38192,41008,37914,38232,38587,38440,38763],
   'Worauf lohnt sich ein zweiter Blick?',
   ['<strong>Calcium und Phosphor.</strong> Beides steckt in Milchprodukten. Bei Pflanzendrinks gibt es große Unterschiede im Calciumgehalt. Achte auf die Angaben zur Anreicherung. Auch Brokkoli liefert Calcium.',
    '<strong>Eisen und Zink.</strong> Linsen und Vollkorn liefern beides. Vitamin C aus Paprika hilft, <a href="https://www.dge.de/wissenschaft/referenzwerte/eisen/">pflanzliches Eisen aufzunehmen</a>. Wie gut Zink verfügbar ist, hängt auch vom Phytatgehalt der Ernährung ab.',
    '<strong>Magnesium und Kalium.</strong> Haferflocken, Kerne und Nüsse liefern Magnesium. Kartoffeln, Gemüse und Hülsenfrüchte bringen Kalium mit.',
    '<strong>Jod und Natrium.</strong> Seefisch und jodiertes Speisesalz können zur Jodversorgung beitragen. Verwende Jodsalz sparsam. Auch Brot und Käse tragen zur Salzaufnahme bei. 1 g Salz entspricht rund 400 mg Natrium. <a href="#etikett">Salz auf dem Etikett einordnen</a>',
    '<strong>Was in der Tabelle fehlt.</strong> Bei <a href="https://www.dge.de/gesunde-ernaehrung/faq/selen/">Selen</a> spielt der Boden eine große Rolle. In Europa liefern Fisch und Eier verlässlichere Mengen als viele pflanzliche Lebensmittel. <a href="https://www.dge.de/wissenschaft/referenzwerte/fluorid/">Fluorid</a> steckt unter anderem in manchen Mineralwässern und in schwarzem Tee.']],
 ];
 const labels={kh:'Kohlenhydrate',fol:'Folat',ala:'ALA',iod:'Jodid',vitc:'Vitamin C'};
 const label=k=>labels[k]||specs[k][0];
 let family=0,metric='kh',uniform=false,all=false;
 const choices=(key,items,active)=>items.map(([id,text])=>`<button type="button" data-${key}="${id}" aria-pressed="${active===id}">${text}</button>`).join('');
 function foodsView(){
  const [,keys,ids,question,tips]=families[family];
  $('foodFamilies').innerHTML=choices('family',families.map(([n],i)=>[i,n]),family);
  $('foodAdvice').innerHTML='<h2>'+question+'</h2><div class="foodTips">'+tips.map(t=>'<p>'+t+'</p>').join('')+'</div>';
  $('foodMetrics').innerHTML=choices('metric',keys.map(k=>[k,label(k)]),metric);
  $('foodHeading').textContent=label(metric)+(uniform?' je 100 g oder 100 ml':' je Beispielportion');
  $('foodScales').innerHTML=choices('uniform',[[0,'Portion'],[1,'100 g / ml']],+uniform);
  const size=f=>uniform?100:f.m;
  const amount=f=>calc(f,metric,size(f));
  const others=foods.filter(f=>!ids.includes(f.id)&&amount(f)!=null);
  const rows=all?[...foods].sort((a,b)=>(amount(b)??-1)-(amount(a)??-1)):ids.map(find);
  const max=Math.max(...rows.map(f=>amount(f)??0));
  $('foodExamples').innerHTML=rows.map(f=>{
   const m=size(f),v=amount(f);
   return `<div class="foodLine">${chip(f,short(f),m)}<small>${m} ${f.unit}</small>
    <b>${v==null?'<span aria-label="Keine Angabe">–</span>':value(f,metric,m)}</b>
    <i aria-hidden="true">${max&&v!=null?'<i style="width:'+100*v/max+'%"></i>':''}</i></div>`
  }).join('');
  $('foodShow').textContent=all?'Zurück zu den Beispielen':'Alle '+foods.length+' Lebensmittel anzeigen ('+others.length+' weitere mit Wert)';
  $('foodShow').setAttribute('aria-expanded',String(all));
 }
 $('naehrstoffquellen').addEventListener('click',event=>{
  const btn=event.target.closest('button');
  if(!btn)return;
  const d=btn.dataset;
  if(d.family!=null){family=+d.family;metric=families[family][1][0];all=false}
  else if(d.metric)metric=d.metric;
  else if(d.uniform!=null)uniform=!!+d.uniform;
  else if(btn.id==='foodShow')all=!all;
  else return;
  const group=btn.parentNode,idx=[...group.children].indexOf(btn);
  foodsView();
  if(btn.id==='foodShow')window.foodReveal($('foodHeading'));
  else group.children[idx].focus({preventScroll:true});
 });

 // Alle Mengen in g je Person. Keine Mischung der Klimabilanz mit französischen Datensätzen.
 const meals=[
  ['Frühstück',[
   ['Apfelhafer mit Sojadrink und Kernen',[[37914,75],[38969,250],[38147,150],[38232,20]]],
   ['Haferflocken mit Quark, Apfel und Leinsamen',[[37914,75],[38285,150],[38147,150],[38230,10]]],
   ['Vollkornbrot mit Erdnussmus und Apfel',[[38110,120],[38559,30],[38147,150]]]
  ]],
  ['Mittagessen',[
   ['Vollkornpasta mit Linsen und Möhren',[[37922,90],[38575,50],[38211,100],[46102,150],[38201,40],[38746,10]]],
   ['Vollkornpasta mit Sojagranulat',[[37922,90],[38236,45],[38211,100],[46102,150],[38201,40],[38746,10]]],
   ['Vollkornpasta mit Rinderhack',[[37922,90],[41981,110],[38211,100],[46102,150],[38201,40],[38746,10]]]
  ]],
  ['Abendessen',[
   ['Kartoffelpfanne mit Erbsen und Spinat',[[38587,350],[38557,150],[38433,150],[38201,50],[38746,15]]],
   ['Bulgur mit Kichererbsen und Paprika',[[38917,90],[45895,150],[37929,150],[38203,100],[38746,10]]],
   ['Reis mit Tofu und Brokkoli',[[37919,90],[37935,120],[38192,200],[38746,10]]]
  ]]
 ];
 const selected=[0,0,0];
 function basketTotal(items,key){
  let total=0;
  for(const [id,m] of items){
   const part=key==='cost'?rateOf(id)*m/1000:calc(find(id),key,m);
   if(!Number.isFinite(part))return null;
   total+=part;
  }
  return total;
 }
 function footprint(items){
  const n=basketTotal(items,'c');
  return n==null?'Klima offen':F(n/1000,2)+' kg CO₂e'+(items.some(([id])=>find(id).proxy)?'*':'');
 }
 function dayView(){
  const costs=items=>F(basketTotal(items,'cost'),2)+' €';
  $('dayOptions').innerHTML=meals.map(([title,list],i)=>`<h2>${title}</h2><div class="mealVariants" role="group" aria-label="${title}">
   ${list.map(([name,items],j)=>`<button type="button" aria-pressed="${selected[i]===j}" data-daymeal="${i}" data-option="${j}"><strong>${name}</strong><span>${costs(items)} · ${footprint(items)}</span></button>`).join('')}</div>`).join('');
  updateBasket();
 }
 function updateBasket(){
  const [money,n,days]=['dayMoney','dayPersons','dayCount'].map(id=>$(id).valueAsNumber);
  const items=meals.flatMap(([,list],i)=>list[selected[i]][1]);
  const cost=basketTotal(items,'cost');
  const basket=new Map();
  for(const [id,m] of items)basket.set(id,(basket.get(id)||0)+m);
  const valid=Number.isInteger(n)&&n>=1&&n<=30&&Number.isInteger(days)&&days>=1&&days<=31;
  const gap=Math.round((money-cost)*100)/100;
  const status=!(money>=0)?'Bitte ein Budget ab 0 € eintragen.':gap===0?'Budget genau erreicht':F(Math.abs(gap),2)+' € '+(gap>0?'übrig':'über dem Budget');
  $('dayFeedback').innerHTML=`<p><b>${F(cost,2)} €</b> je Person und Tag · ${status}</p>
   <p>${footprint(items)} · ${F(basketTotal(items,'e'),0)} kcal · ${F(basketTotal(items,'p'))} g Eiweiß · ${F(basketTotal(items,'b'))} g Ballaststoffe</p>
   <p>Wähle für jede Mahlzeit eine Variante. Die Werte gelten für eine Person. ${valid?'Für die gesamte Auswahl brauchst du Zutaten im Wert von <strong>'+F(cost*n*days,2)+' €</strong>.':'Bitte 1 bis 30 Personen und 1 bis 31 Tage in ganzen Zahlen eintragen.'}</p>`;
  $('daySummary').textContent=valid?'Für deine drei Mahlzeiten pro Person und Tag · '+F(cost,2)+' € · '+footprint(items)+' · '+status:'';
  $('dayBasketTitle').textContent=valid?'Einkauf für '+n+(n===1?' Person':' Personen')+' und '+days+(days===1?' Tag':' Tage'):'Deine Einkaufsliste';
  $('dayBasket').innerHTML=valid?[...basket].map(([id,m])=>{
   const f=find(id),mass=m*n*days;
   return `<div class="foodLine">${chip(f,short(f),mass)}<span>${F(mass,0)} g</span><b>${F(rateOf(id)*mass/1000,2)} €</b></div>`
  }).join(''):'';
 }
 $('dayOptions').addEventListener('click',event=>{
  const btn=event.target.closest('[data-daymeal]');
  if(!btn)return;
  selected[+btn.dataset.daymeal]=+btn.dataset.option;
  for(const other of btn.parentNode.children)other.setAttribute('aria-pressed',String(other===btn));
  updateBasket();
 });
 $('preiswert').querySelector('.daySettings').addEventListener('input',updateBasket);
 window.guideSelection=id=>id==='preiswert'?selected.slice():{family,metric,uniform,all};
 window.updateGuideExample=id=>{
  const saved=window.foodReturn?.guideSelection;
  if(id==='preiswert'){
   if(saved)selected.splice(0,selected.length,...saved);
   dayView();
   return;
  }
  if(saved)({family,metric,uniform,all}=saved);
  else {
   family=new URL(location.href).searchParams.get('von')==='ernaehrung/mikro'?3:0;
   metric=families[family][1][0];uniform=false;all=false;
  }
  foodsView();
 };
}
