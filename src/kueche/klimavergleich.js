// Aus den Klimafaktoren des Kochbuchs. Alle Mengen gelten je Portion.
// Die Referenzen bleiben fest, auch wenn jemand sein eigenes Rezept verändert.
const drawClimateContext=(()=>{
 const yogurt=[['38605',150,'Naturjoghurt']];
 const pan=recipes.find(r=>r.id==='gemuesepfanne').nodes.flatMap(n=>n.add);
 const burger=[
  ['41981',125,'Rinderhack'],['38113',70,'Weizenbrötchen'],['38205',45,'Tomate'],
  ['38529',25,'Salat'],['38201',20,'Zwiebel'],['38277',20,'Käse']
 ];
 const portions=[
  ['Naturjoghurt · 150 g',yogurt],
  ['Tofu-Gemüsepfanne',pan],
  ['Rindfleischburger',burger]
 ];
 const icons=[
  '<path fill="#f3e8b3" d="M3 16h26q-1 10-13 10T3 16Z"/><path d="M9 29h14M11 12C7 8 14 7 11 3m9 9c-4-4 3-5 0-9"/>',
  '<path fill="#cbe8ee" d="M6 9h20l-3 19H9Z"/><path fill="#fff" d="M4 5h24v4H4z"/><path fill="#90be94" d="M12 17q8-1 9-4-1 11-9 4Z"/>',
  '<path d="M21 19 30 9"/><path fill="#92bb70" d="M4 19q-2-9 7-7 0-9 7-4l4 10Z"/><path fill="#ffce78" d="m8 18 2-7 7 2-1 6Zm8-2 2-6 6 2-2 7Z"/><path fill="#accfc8" d="M2 18h23q-1 9-12 9T2 18Z"/>',
  '<path fill="#edbb73" d="M3 13Q3 4 16 4t13 9ZM3 23h26q0 5-5 5H8q-5 0-5-5Z"/><path fill="#92bb70" d="M3 13h26l2 4H1Z"/><rect x="2" y="17" width="28" height="6" rx="3" fill="#ad6944"/><path fill="#ffcf71" d="m13 17 7 4 5-4Z"/><path d="m10 9 2-1m5 1 1-1m4 2h1"/>'
 ];
 const bases=portions.map(([,rows])=>summarize(rows,'co2'));
 const beef=contribution(burger[0],'co2');
 const ingredients=rows=>rows.map(([,q,name])=>fmt(q)+' g '+safe(name)).join(', ');
 const target=$('climate'),proof=$('climateProof');
 target.innerHTML='<div></div><button type="button" aria-controls="kb-climateProof">Mengen und Belege ↓</button>';
 target.querySelector('button').onclick=()=>{
  $('proof').open=true;
  jumpTo('climateProof');
 };
 proof.innerHTML=`<h3>Wie viel ist das im Alltag?</h3>
  <div class="kbCarbonMethod"><div></div>
  <div><p>Die Beispiele geben dir ein Gefühl für die Größenordnung. Sie liefern unterschiedlich viel Energie. Einen Durchschnitt aller Mahlzeiten bilden sie nicht ab.</p>
   <p><b>Naturjoghurt</b> · 150 g im Becher</p>
   <p><b>Tofu-Gemüsepfanne</b> · ${ingredients(pan)}. <a href="${urlOf('#kochbuch/gemuesepfanne').href}">Zum Grundrezept →</a></p>
   <p><b>Rindfleischburger</b> · ${ingredients(burger)}. Ohne Beilage und Sauce.${beef!=null&&!bases[2].incomplete?' Allein auf das Hack entfallen rund '+fmt(100*beef/bases[2].value,0)+' % der Klimawirkung.':''}</p>
  </div></div>
  <p>Wir multiplizieren das Gewicht jeder Zutat mit ihrem Klimawert und addieren die Beiträge. ${bases[0].incomplete?'':'Bei Joghurt ergeben zum Beispiel 150 g × '+fmt(foods[38605].co2)+' g CO₂e je Gramm rechnerisch '+fmt(bases[0].value,0)+' g CO₂e. Das zeigen wir gerundet als „'+climateText(bases[0].value)+' g“. '}Beim Brot verwenden wir den Wert für Mischbrot, bei Salat eine Salatmischung und bei Käse den Durchschnitt. Die Faktoren stammen aus den <a href="https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf#page=8">ifeu-Tabellen 1 bis 4</a> für Deutschland, Bezugsjahr 2019. Die Portionen sind Beispiele von Foodie.</p>
  <button type="button" aria-controls="kb-goal">Zum Klimawert im Rezept ↑</button>`;
 proof.querySelector('button').onclick=()=>{
  $('modes').querySelector('[data-mode="co2"]').click();
  jumpTo('goal');
 };
 let previous='';
 return function draw(){
  target.hidden=metric!=='co2';
  const meal=current('co2');
  const key=[meal.value,meal.incomplete,meal.proxy].join('|');
  if(key===previous)return;
  previous=key;
  const entries=[meal,...bases],max=Math.max(...entries.map(s=>s.value??0));
  const bars=entries.map(({value,incomplete,proxy},i)=>{
   const known=Number.isFinite(value);
   const size=known&&max?100*value/max:0;
   const name=i?portions[i-1][0]:'Deine Portion';
   return `<div class="kbCarbonRow${incomplete?' kbCarbonPart':''}">
    <svg aria-hidden="true" viewBox="0 0 32 32" stroke="#394f49" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.55" fill="none">${icons[i]}</svg>
    <span>${name}${incomplete&&known?' · Teil':''}</span><b>${known?climateText(value)+(proxy?'*':''):'offen'}</b>
    <span class="kbCarbonTrack" aria-hidden="true"><i style="width:${size}%"></i></span>
   </div>`;
  }).join('');
  const chart=`<figure class="kbCarbon"><figcaption>Beispielportionen <span>g CO₂e · geschätzt</span></figcaption>
   ${bars}
   ${entries.some(s=>s.proxy)?'<small>* Mindestens eine Zutat nutzt einen Ersatzwert.</small>':''}
   ${entries.some(s=>s.incomplete)?'<small>Bei fehlenden Werten ist nur der bekannte Teil schraffiert. Der Gesamtwert bleibt offen.</small>':''}
  </figure>`;
  target.firstElementChild.innerHTML=chart;
  proof.querySelector('.kbCarbonMethod').firstElementChild.innerHTML=chart;
 };
})();
