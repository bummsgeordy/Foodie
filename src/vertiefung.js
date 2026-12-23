{
 // Die erste Auswahl zeigt typische Lebensmittel zum jeweiligen Thema.
 // Weitere Lebensmittel kommen ausschließlich aus der gemeinsamen Datentabelle.
 const families=[
  ['Kohlenhydrate',['kh','b','sugar'],[...foodQuality.carbs.map(x=>x.id),38110,38113,38587,41008,8,19],
   'Welche Kohlenhydrate lassen den Blutzucker weniger steigen?',
   ['<strong>Auf die Struktur kommt es an.</strong> Bevorzuge ballaststoffreiche Quellen wie Vollkorn und Hülsenfrüchte. Ihre Stärke besteht aus langen Zuckerketten. Auch weißer Reis liefert diese komplexen Kohlenhydrate. Sein GI kann trotzdem hoch sein, denn Verarbeitung und Garzeit beeinflussen, wie schnell Stärke verdaut wird.',
    '<strong>Der glykämische Index (GI)</strong> vergleicht den Blutzuckeranstieg bei gleicher Menge verfügbarer Kohlenhydrate. Die glykämische Last (GL) berücksichtigt zusätzlich, wie viele davon in deiner Portion stecken.']],
  ['Eiweiß',['p','b','s','f'],[41008,40096,42409,37935,6,7,1,8,38285,38141,38867,38440,40199,38575,38917,38110],
   'Welche Eiweißquellen ergänzen sich?',
   ['<strong>Eiweiß besteht aus Aminosäuren.</strong> Neun davon müssen wir mit der Nahrung aufnehmen. Getreide liefert im Verhältnis oft wenig Lysin. Hülsenfrüchte steuern davon mehr bei. Dafür können Getreideprodukte das Muster der Hülsenfrüchte ergänzen.',
    '<strong>Probier Bulgur mit Linsen.</strong> Zusammen liefern beide die unentbehrlichen Bausteine in einem ausgewogeneren Verhältnis. Auch unterschiedliche Eiweißquellen über den Tag tragen dazu bei. Wie gut dein Körper das Eiweiß verdaut und aufnimmt, ist eine eigene Frage.']],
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
 const refs={
  oats:'https://pubmed.ncbi.nlm.nih.gov/26330200/',
  amount:'https://glycemicindex.com/faqs/',
  gl:'https://glycemicindex.com/2008/08/gi-symbol-news-with-alan-barclay-14/',
  dge:'https://www.dge.de/gesunde-ernaehrung/faq/ausgewaehlte-fragen-und-antworten-zu-protein-und-unentbehrlichen-aminosaeuren/',
  fao:'https://www.fao.org/4/i3124e/i3124e.pdf#page=38'
 };
 const carbNames={37914:'Haferbrei aus Flocken',37922:'Vollkornspaghetti',37919:'Weißer Reis',45370:'Kidneybohnen',45895:'Kichererbsen'};
 const staple=q=>!!carbNames[q?.id];
 const badges=['niedrig','mittel','hoch'];
 const byCarbs=(a,b)=>{
  const x=foodQuality.carb(a),y=foodQuality.carb(b);
  if(staple(x)!==staple(y))return staple(x)?-1:1;
  if(x&&y)return foodQuality.carbs.indexOf(x)-foodQuality.carbs.indexOf(y);
  return x?-1:y?1:short(a).localeCompare(short(b),'de');
 };
 const withQuery=(path,key,id)=>{
  const u=urlOf('#'+path);
  u.searchParams.set(key,id);
  return u.href;
 };
 const glLink=id=>withQuery('abnehmen/portion','lebensmittel',id);
 const aaLink=id=>withQuery('mix','profil',id);
 const extra=(href,text)=>`<a class="sourceJump" href="${href}">${text} <span aria-hidden="true">→</span></a>`;
 const reasoning=()=>family===0?`<p><strong>Zum Frühstück</strong> sind kernige Haferflocken oft günstiger als Instantbrei. Unser Beispiel für Haferbrei hat einen niedrigen GI von 55. Bei 60 g trockenen Flocken liegt die GL bei etwa ${F(foodQuality.carb(find(37914)).gl,0)} und damit im mittleren Bereich. Eine niedrige GL bei üblicher Portion bieten hier zum Beispiel Kidneybohnen und Kichererbsen.</p>
 ${extra(glLink(37914),'Haferportion im GL-Rechner ändern')}
 <p class="fine">Zum Nachlesen · ${link(refs.oats,'Hafer und Verarbeitung')} · ${link('https://www.who.int/news-room/fact-sheets/detail/healthy-diet','WHO zur Auswahl')} · ${link(refs.amount,'GI und GL')} · ${link(foodQuality.carb(find(37914)).source,'GI-Tabelle')} · ${link(refs.gl,'GL-Bereiche')}</p>`:
 family===1?`${extra(aaLink(38917),'Bulgur und Linsen im Profilvergleich')}
 <p class="fine"><a href="https://naehrstoffatlas.engert.me/#vergleich-protein" target="_blank" rel="noopener noreferrer">Eiweiß im Nährstoffatlas ↗</a> · ${link(refs.dge,'DGE zu Aminosäuren')} · ${link(refs.fao,'Vergleichsmuster der FAO')}</p>`:'';
 function qualityRow(f,main){
  const q=foodQuality.carb(f),p=foodQuality.protein(f);
  const served=metric==='kh'&&q?q.portion:f.m,m=uniform?100:served;
  const name=metric==='kh'&&q?carbNames[f.id]||q.name:short(f);
  const unit=m+' '+f.unit;
  const measure=uniform||!q||metric!=='kh'?unit:unit+' · '+q.kind;
  let info;
  if(metric==='kh'&&q){
   const band=foodQuality.glBand(q.gl);
   info=`<div class="qPairs"><span>${value(f,'b',served)} Ballaststoffe</span><span>GI ${q.gi}</span><strong>GL ${F(q.gl,1)} · ${badges[band]}</strong></div>
    ${extra(glLink(f.id),'Portion ändern')}`;
  }else if(metric==='p'&&p){
   const score=aaPercent(p.score,1)+' %';
   const lim=({'Met + Cys':'Methionin + Cystein','Phe + Tyr':'Phenylalanin + Tyrosin'})[p.lim]||p.lim;
   info=`<div class="qPairs"><strong>${score} des Musters</strong><span>${p.score<100?'Knappster Anteil · '+lim:'Alle neun Gruppen erreicht'}</span></div>`+
    (p.partner?extra(aaLink(f.id),'Mit '+p.partner.m+' '+p.partner.unit+' '+short(p.partner)+' · zusammen '+aaPercent(p.mixed,1)+'\u00a0%'):extra(aaLink(f.id),'Aminosäuren ansehen'));
  }else return `<div class="foodLine">${chip(f,name,m)}<small>${unit}</small><b>${main}</b></div>`;
  return `<div class="qualityRow${metric==='p'&&p?.partner?' complement':''}">
   <div>${chip(f,name,m)}<span>${measure}</span><b>${main}</b></div>
   ${uniform&&metric==='kh'?'<small>Ballaststoffe und GL für '+served+' '+f.unit+' '+q.kind+'</small>':uniform&&p?.partner?'<small>Für die Kombination · '+served+' '+f.unit+'</small>':''}
   ${info}</div>`;
 }
 const hints={
  kh:'Zuerst die stärkehaltigen Lebensmittel mit niedriger GL je üblicher Portion, dann die mit mittlerer und höherer GL. In derselben Gruppe stehen mehr Ballaststoffe vorn. Niedrig bedeutet hier eine GL bis 10, hoch ab 20.',
  p:'Sortiert nach dem Aminosäurenscore. Er vergleicht den knappsten Baustein je Gramm Eiweiß mit dem FAO-Muster. 100 % heißt, dass alle Gruppen das Muster erreichen. Ein höherer Wert bietet nicht automatisch einen weiteren Vorteil. Unter 100 % zeigen wir eine passende Ergänzung für die Beispielportionen.'
 };
 function listFood(ids){
  const size=f=>uniform?100:f.m;
  const amount=f=>calc(f,metric,size(f));
  const rows=all?[...foods]:ids.map(find);
  const quality=metric==='kh'||metric==='p';
  if(quality)rows.sort(metric==='p'?foodQuality.byProtein:byCarbs);
  else if(all)rows.sort((a,b)=>(amount(b)??-1)-(amount(a)??-1));
  const max=Math.max(...rows.map(f=>amount(f)??0));
  $('foodExamples').classList.toggle('byQuality',quality);
  const seen=new Set();
  $('foodExamples').innerHTML=rows.map(f=>{
   const m=size(f),v=amount(f);
   const main=v==null?'<span aria-label="Keine Angabe">–</span>':value(f,metric,m);
   if(quality){
    const c=foodQuality.carb(f),p=foodQuality.protein(f);
    const group=metric==='kh'?(staple(c)?'Stärkereiche Lebensmittel':c?'Weitere Beispiele mit GI':'Ohne passenden GI · nur Mengen'):p?'Mit Aminosäurenprofil':'Ohne belastbares Profil · nur Mengen';
    const title=seen.has(group)?'':`<h4>${group}</h4>`;
    seen.add(group);
    return title+qualityRow(f,main);
   }
   return `<div class="foodLine">${chip(f,short(f),m)}<small>${m} ${f.unit}</small>
    <b>${main}</b><i aria-hidden="true">${max&&v!=null?'<i style="width:'+100*v/max+'%"></i>':''}</i></div>`
  }).join('');
  $('foodContext').innerHTML=metric==='p'?'<p class="fine">Der AAS beschreibt das Aminosäuremuster. <a href="#mix">Wie berücksichtigt der DIAAS die Verdaulichkeit?</a></p>':nutrientContext([metric]);
  $('foodBasis').textContent=(quality?hints[metric]:'Längere Balken zeigen größere Mengen. Der Balken sagt nur etwas über den Gehalt aus.')+' '+(uniform?
   'Je 100 g oder 100 ml kannst du Produkte direkt vergleichen. Die Einordnung bezieht sich weiter auf die übliche Portion.':'Die Mengen entsprechen üblichen Beispielportionen und können je nach Mahlzeit variieren.');
  $('foodShow').textContent=all?'Zurück zu den Beispielen':'Alle '+foods.length+' Lebensmittel anzeigen';
  $('foodShow').setAttribute('aria-expanded',String(all));
 }
 function foodsView(){
  const [,keys,ids,question,tips]=families[family];
  $('foodFamilies').innerHTML=choices('family',families.map(([n],i)=>[i,n]),family);
  $('foodAdvice').innerHTML='<h2>'+question+'</h2><div class="foodTips">'+tips.map(t=>'<p>'+t+'</p>').join('')+'</div>'+reasoning();
  $('foodMetrics').innerHTML=choices('metric',keys.map(k=>[k,label(k)]),metric);
  $('foodHeading').textContent=label(metric)+(uniform?' je 100 g oder 100 ml':' je Portion');
  $('foodScales').innerHTML=choices('uniform',[[0,'Portion'],[1,'100 g / ml']],+uniform);
  listFood(ids);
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
