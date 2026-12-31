;(()=>{
 'use strict';
 const root=document.getElementById('etikettenTool');
 if(!root)return;
 const $=id=>root.querySelector('#'+id);
 const data=/* Etiketten */{};
 const tools=(/* Portionsrechnung */)(Materia);
 const format=(x,n=2)=>x.toLocaleString('de-DE',{maximumFractionDigits:n});
 const show=(v,u,n=2)=>v==null?'offen':(v>0&&v<.5*10**(-n)?'unter '+format(10**(-n),n):format(v,n))+' '+u;
 const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const external=(url,caption)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(caption)} ↗</a>`;
 const source=(row,txt=row.name)=>external(row.url,txt);
 const date=new Date(data.checked+'T12:00:00Z').toLocaleDateString('de-DE',{timeZone:'UTC'});
 const pressed=(selector,selected)=>root.querySelectorAll(selector).forEach(button=>button.setAttribute('aria-pressed',String(selected(button))));
 const fieldInfo={
  oil:['Öl','mg'],omega:['Omega-3 insgesamt','mg'],epa:['EPA','mg'],dha:['DHA','mg'],d:['Vitamin D3','µg'],
  mg:['Magnesium','mg'],b6:['Vitamin B6','mg'],folic:['Folsäure','µg'],powder:['Pulver','g'],creatine:['Kreatin','g']
 };
 const packTitle=keys=>keys.split('+').map(k=>data.supplements.find(v=>v.id===k));
 const packFields=values=>Object.entries(values).map(([k,v])=>`<span>${fieldInfo[k][0]} <b>${show(v,fieldInfo[k][1])}</b></span>`).join('');
 $('etPackSets').innerHTML=data.supplements.map(row=>`<button type="button" data-packs="${row.id}">${esc(row.short)}</button>`).join('');
 let chosen,positions;
 function pick(keys,whole=false){
  chosen=packTitle(keys);
  positions=chosen.map(row=>whole||keys==='fish+depot'||keys==='liquid+d'?row.portions.length-1:0);
  pressed('[data-packs]',button=>button.dataset.packs===keys);
  $('etPackChoice').innerHTML=chosen.map((row,i)=>`<div class="et-label">
   <h3>${source(row)}</h3>
   ${row.portions.length>1?`<div class="et-chips" role="group" aria-label="Menge · ${esc(row.short)}">${row.portions.map(([title],j)=>`<button type="button" data-product="${i}" data-etportion="${j}">${esc(title)}</button>`).join('')}</div>`:`<strong>${esc(row.portions[0][0])}</strong>`}
   <div class="et-components" id="etPackDetails${i}"></div>
   <p class="et-quiet">${esc(row.note)}${row.current?' '+external(row.current,'Aktueller Produkttext'):''}${row.regulation?' · '+external(row.regulation,'EU-Tabelle'):''}</p></div>`).join('');
  $('etPackChoice').classList.toggle('et-single',chosen.length===1);
  updatePack();
 }
 function updatePack(){
  const picks=chosen.map((row,i)=>row.portions[positions[i]]);
  pressed('[data-etportion]',button=>positions[Number(button.dataset.product)]===Number(button.dataset.etportion));
  picks.forEach(([,values],i)=>{$('etPackDetails'+i).innerHTML=packFields(values)});
  const values=picks.map(a=>a[1]),s=tools.daily(values);
  const formula=k=>values.filter(v=>k in v).map(v=>format(v[k])).join(' + ');
  const link=(slug,text)=>external('https://naehrstoffatlas.engert.me/#'+slug,text);
  const lines=[];
  if('b6' in s&&chosen.length>1)lines.push(`<b>Vitamin B6 · ${formula('b6')} = ${show(s.b6,'mg')}</b> aus diesen beiden Packungen, noch vor dem Essen. Für die Obergrenze zählt auch dein Essen mit. ${link('vitamin-b6','Vitamin B6 und Nerven')}`);
  if('d' in s)lines.push(`<b>Vitamin D3 · ${chosen.length>1?formula('d')+' = ':''}${show(s.d,'µg')} (${show(s.iu,'I.E.')})</b> aus ${chosen.length===1?'dieser Packung':'beiden Packungen'}. ${link('vitamin-d','Was bedeutet die Menge?')}`);
  if('long' in s)lines.push(`<b>EPA und DHA · ${s.long==null?'Summe offen':format(s.epa)+' + '+format(s.dha)+' = '+show(s.long,'mg')}</b>${s.oil?' in '+show(s.oil,'mg')+' Öl':''}. ${link('omega-3','Omega-3 und Herzrhythmus')}`);
  if('mg' in s)lines.push(`<b>${show(s.mg,'mg')} Magnesium</b> aus dem Präparat. Hohe Mengen können Durchfall auslösen. ${link('magnesium','Welche Verbindungen zählen?')}`);
  if('creatine' in s)lines.push(`<b>Rund ${show(s.creatine,'g')} Kreatin</b> in ${show(s.powder,'g')} Pulver. ${link('faq-kreatin','Kreatin beim Training')}`);
  picks.forEach(([portion],i)=>{
   const caution=chosen[i].portionCautions?.[portion];
   if(caution)lines.push(`<b>${esc(caution.note)}</b> ${external(caution.url,'Bundesinstitut für Risikobewertung')}`);
  });
  $('etPackReading').innerHTML=lines.map(t=>'<p>'+t+'</p>').join('')+'<p class="et-quiet">Teilsumme der gezeigten Inhaltsstoffe, ohne Essen und weitere Produkte.</p>';
 }
 for(const button of root.querySelectorAll('[data-packs]'))button.onclick=()=>pick(button.dataset.packs);
 $('etPackChoice').addEventListener('click',event=>{
  const button=event.target.closest('button[data-etportion]');
  if(!button)return;
  positions[Number(button.dataset.product)]=Number(button.dataset.etportion);
  updatePack();
 });
 pick('fish');

 const askFor=u=>'Gib eine Menge von mehr als 0 und weniger als 10.000 '+u+' mit bis zu zwei Nachkommastellen ein.';
 function drawDrinks(){
  const amount=tools.amount($('etMl').value);
  $('etMl').setAttribute('aria-invalid',String(amount===null));
  pressed('[data-ml]',el=>Number(el.dataset.ml)===amount);
  $('etDrinkGrid').hidden=amount===null;
  if(amount===null){
   $('etMlMessage').textContent=askFor('ml');
   $('etDrinkGrid').replaceChildren();
   return;
  }
  const drinks=data.drinks.map(r=>({...r,...tools.scale({sugar:r.sugar,kcal:r.kcal},amount)}));
  const [sweet,zero]=drinks;
  $('etMlMessage').textContent='Bei '+show(amount,'ml')+' liefert Zero gegenüber Original '+show(tools.compare(sweet.sugar,zero.sugar),'g')+' weniger Zucker und rund '+show(tools.compare(sweet.kcal,zero.kcal),'kcal',1)+' weniger Energie.';
  $('etDrinkGrid').innerHTML=drinks.map(row=>`<div class="et-label"><h3>${source(row)}</h3>
   <div class="et-components"><b>${show(row.sugar,'g')} Zucker</b><span>${show(row.kcal,'kcal')}</span></div>
   <p class="et-quiet">${esc(row.sweet)}</p></div>`).join('');
 }
 $('etMl').oninput=drawDrinks;
 for(const el of root.querySelectorAll('[data-ml]'))el.onclick=()=>{
  $('etMl').value=el.dataset.ml;drawDrinks();
 };
 const candy=tools.scale(data.sweets.per100,10);
 $('etCandy').innerHTML=`<b>Und bei zuckerfreien Bonbons?</b> 10 g ${source(data.sweets)} liefern hier ${show(candy.polyol,'g')} Zuckeralkohole und rund ${show(candy.kcal,'kcal',0)}. Größere Mengen können abführend wirken. Bei Getränken ist die Variante mit Koffein abgebildet. Stand vom ${date}.`;
 drawDrinks();

 const dimensions=[
  ['protein','Eiweiß','g'],['sat','Gesättigtes Fett','g'],['salt','Salz','g'],
  ['fiber','Ballaststoffe','g'],['carbs','Kohlenhydrate','g'],['kcal','Energie','kcal']
 ];
 const portions=data.meat.map(x=>String(x.portion));
 let groupIndex=0,plantIndex=0;
 function drawMeat(){
  const group=data.meat[groupIndex],n=tools.amount(portions[groupIndex]);
  const a=group.products[groupIndex===0?plantIndex:0],b=group.products.at(-1);
  $('etGrams').setAttribute('aria-invalid',String(n===null));
  $('etMeatGrid').hidden=$('etMeatTip').hidden=n===null;
  $('etHundred').setAttribute('aria-pressed',String(n===100));
  $('etUsual').setAttribute('aria-pressed',String(n===group.portion));
  pressed('[data-hack]',el=>Number(el.dataset.hack)===plantIndex);
  if(n===null){
   $('etMeatGrid').replaceChildren();$('etMeatMessage').textContent=askFor('g');return;
  }
  const first=tools.scale(a.per100,n),second=tools.scale(b.per100,n);
  const delta=(key,caption)=>{
   const diff=tools.compare(first[key],second[key]);
   if(diff==null)return caption+' offen';
   if(Math.abs(diff)<1e-10)return 'gleich viel '+caption;
   return show(Math.abs(diff),'g')+(diff>0?' mehr ':' weniger ')+caption;
  };
  $('etMeatMessage').textContent=`Pflanzliche Portion (${show(n,'g')}) im Vergleich zum Fleisch · ${delta('protein','Eiweiß')}, ${delta('sat','gesättigtes Fett')}, ${delta('salt','Salz')}.`;
  $('etMeatGrid').innerHTML=`<div class="et-labGrid">${[a,b].map(row=>`<div class="et-label"><h3>${row.plant?'Pflanzlich':'Fleisch'} · ${source(row)}</h3><p class="et-quiet">${esc(row.detail)}</p></div>`).join('')}</div>
  <table class="et-portionTable"><caption>${esc(group.group)} · je ${show(n,'g')}</caption>
   <thead><tr><th scope="col">Pro Portion</th><th scope="col">Pflanzlich</th><th scope="col">Fleisch</th></tr></thead>
   <tbody>${dimensions.map(([key,title,unit])=>`<tr><th scope="row">${title}</th>${[first,second].map(col=>`<td>${show(col[key],unit,key==='kcal'?1:2)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  $('etMeatTip').textContent=group.tip;
 }
 function selectGroup(i){
  groupIndex=i;
  const {portion:gram,atlas:[route,question]}=data.meat[i];
  $('etMeatAtlas').innerHTML=external('https://naehrstoffatlas.engert.me/#'+route,'Nährstoffatlas · '+question);
  $('etGrams').value=portions[i];
  $('etHundred').hidden=gram===100;
  $('etUsual').textContent='Beispiel · '+gram+' g';
  $('etHackKind').hidden=i!==0;
  pressed('[data-meat-label]',el=>Number(el.dataset.meatLabel)===i);
  drawMeat();
 }
 $('etMeatKind').innerHTML=data.meat.map((g,i)=>`<button type="button" data-meat-label="${i}">${esc(g.group)}</button>`).join('');
 for(const el of root.querySelectorAll('[data-meat-label]'))el.onclick=()=>selectGroup(Number(el.dataset.meatLabel));
 for(const el of root.querySelectorAll('[data-hack]'))el.onclick=()=>{plantIndex=Number(el.dataset.hack);drawMeat()};
 $('etGrams').oninput=()=>{portions[groupIndex]=$('etGrams').value;drawMeat()};
 for(const id of ['etUsual','etHundred'])$(id).onclick=()=>{
  $('etGrams').value=portions[groupIndex]=String(id==='etUsual'?data.meat[groupIndex].portion:100);
  drawMeat();
 };
 selectGroup(0);
 // Der Router übergibt nur den redaktionellen Anker. Auch bei Zurück und Vorwärts bleiben eigene Portionen im Tab.
 const presetPacks=new Map([['algenoel','liquid'],['kreatin','creatine'],['fischoel','fish'],['magnesium-depot','depot'],['b6-doppelt','fish+depot'],['vitamin-d','d']]);
 root.addEventListener('etikettZiel',({detail:target})=>{
  // Nur die redaktionell verlinkten Packungen wählen. Der allgemeine
  // Einstieg „Präparate“ lässt die eigene Auswahl im Tab unverändert.
  const preset=presetPacks.get(target);
  if(preset)pick(preset,target==='magnesium-depot');
  const i=data.meat.findIndex(group=>group.anchor===target);
  // Ein Sprung zu einer tief liegenden Taste würde auf kleinen Bildschirmen die Überschrift verdecken.
  const heading=$('etMeatTitle').parentElement;
  if(i>=0&&target!=='aufschnitt')heading.id=target;
  else heading.removeAttribute('id');
  if(i>=0)selectGroup(i);
 });
})();
