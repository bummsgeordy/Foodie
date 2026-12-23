// Vom Ergebnis zu den Zutaten, zum zweiten Vergleich und zum Kochen.
// Auch in der offenen Auswahl bleiben die bisherigen Felder die einzige Quelle der Auswahl.
// Damit gelten Zurück, Preisänderungen und direkte Links für beide Ansichten.
(()=>{
 const glyph={
  book:'M12 6C8 3 5 4 2 4v15c3-1 6-1 10 1 4-2 7-2 10-1V4c-3 0-6-1-10 2v14',
  calc:'M5 2h14v20H5z M8 6h8 M8 10h1m3 0h1m3 0h.1M8 14h1m3 0h1m3 0h.1 M8 18h1m3 0h4',
  swap:'M3 7h17m-4-4 4 4-4 4M21 17H4m4-4-4 4 4 4',
  chev:'M9 5l7 7-7 7'
 };
 const symbol=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${glyph[k]}"/></svg>`;
 const way=(art,title,sub,path)=>`<a class="qaWay" href="#${path}"><span>${art}</span><strong>${title}<small>${sub}</small></strong>${symbol('chev')}</a>`;
 const further=way(symbol('book'),'Eiweißqualität verstehen','Wie ergänzen sich die Aminosäuren?','mix')+
   way(symbol('calc'),'Eiweißbedarf berechnen','Eiweiß und Energie pro Tag abschätzen','bedarf');
 function suggest(slot,ids){
  // Bei mehreren Treffern gewinnt das Rezept mit den meisten passenden Zutaten.
  // Das Kochbuch liefert Illustration, Dauer und Titel auch für neue Rezepte.
  const key=ids.join(',');
  if(slot.dataset.ingredients===key)return;
  slot.dataset.ingredients=key;
  let best=null,score=0;
  for(const dish of window.cookDirectory){
   const count=ids.filter(id=>dish.foodIds.includes(id)).length;
   if(count>score){best=dish;score=count}
  }
  slot.innerHTML=best?way(`<svg viewBox="0 0 120 100" aria-hidden="true"><use href="#m-${best.icon}"/></svg>`,
    best.title,`ca. ${best.time} Min. · Zum Rezept`,'kochbuch/'+best.id):
    way(symbol('book'),'Rezepte entdecken','Zeit, Zutaten und Kochmodus','kochbuch');
  upgradeLinks(slot);
 }
 function mount(id){
  const root=$(id),protein=id==='vergleich',panel=document.createElement('div');
  panel.className='qa';
  panel.id='res-'+id;
  panel.innerHTML=`<div class="qaTop">
    <div class="qaAsk"></div>
    <div class="qaCtrl">
     <label for="${protein?'qaGrams':'pfMass'}">${protein?'Eiweiß pro Mahlzeit':'Je Zutat'}</label>
     <div class="qaQty"><button type="button" data-shift="-1" aria-label="${protein?'Ein Gramm weniger Eiweiß':'Kleinere Portion'}">−</button>
     ${protein?'<input id="qaGrams" type="number" inputmode="numeric" min="1" step="1" aria-label="Eiweißziel pro Mahlzeit in Gramm"><span>g</span>':''}
     <button type="button" data-shift="1" aria-label="${protein?'Ein Gramm mehr Eiweiß':'Größere Portion'}">+</button></div>
    </div>
   </div>
   ${protein?`<div class="qaPlan">
     <a href="#bedarf">Eigenen Eiweißbedarf berechnen →</a>
     <details open><summary id="qaDayHeading">Wie hängt die Menge mit dem Tagesbedarf zusammen?</summary>
       <span id="qaDayContext"></span>
     </details>
    </div>`:''}
   <div class="qaMain"><div class="qaAnswer" aria-live="polite"></div><div class="qaWays"></div></div>
   <div class="qaLinks"></div>
   <small class="qaPairNote" hidden></small>`;
  root.querySelector('h1').after(panel);
  const pivot=root.querySelector('.otherBasis a');
  pivot.dataset.pivot='';
  pivot.className='qaPivot';
  pivot.innerHTML=symbol('swap')+(protein?'Gleiche Portion':'Gleich viel Eiweiß');
  panel.querySelector('.qaLinks').append(pivot.parentElement);
  const ask=panel.querySelector('.qaAsk'),[less,more]=panel.querySelectorAll('[data-shift]');
  const control=$(protein?'target':'pfMass');
  if(!protein){
   ask.append(root.querySelector('.pfSwitch'));
   // Die Kurzantwort übernimmt die Ansage. Weitere Kennzahlen bleiben unten.
   $('pfDelta').removeAttribute('role');
   const container=control.parentElement;
   // Der native Wähler zeigt beim Öffnen weiterhin die übliche Menge an.
   // Geschlossen passt im kompakten Mengenfeld nur die Grammzahl.
   const choice=document.createElement('div');
   choice.className='qaMass';
   choice.innerHTML='<output aria-hidden="true"></output>';
   choice.append(control);
   more.before(choice);
   container.remove();
  }
  const sheet=document.createElement('details');
  sheet.open=true;
  sheet.className='qaSheet';sheet.id='qaSheet-'+id;
  sheet.innerHTML='<summary>Lebensmittel auswählen</summary><div class="qaFields"></div><button type="button" class="qaDone">Zum Ergebnis ↑</button>';
  panel.querySelector('.qaMain').after(sheet);
  for(const sel of protein?['.pickTop','#triplet']:['.pfConfig','.pfPair']){
   const field=root.querySelector(sel);
   field.querySelectorAll('button').forEach(button=>button.type='button');
   sheet.querySelector('.qaFields').append(field);
  }
  const result=panel.querySelector('.qaAnswer');
  result.tabIndex=-1;
  sheet.querySelector('.qaDone').onclick=()=>{
   result.focus({preventScroll:true});
   result.scrollIntoView({block:'start'});
  };
  const related=document.createElement('div');
  related.className='qaMore';
  related.innerHTML='<h2>Weiter bei Foodie</h2>'+further;
  root.insertBefore(related,root.querySelector(':scope > .fxSources'));

  const grams=$('qaGrams');
  if(protein){
   // Während der Eingabe darf das Zahlenfeld kurz leer sein. Übertragen werden
   // nur ganze Gramm im Wertebereich des bisherigen Diagramms.
   grams.oninput=()=>{
    if(grams.value&&grams.validity.valid){
     control.value=grams.value;compare();
    }
   };
   grams.onblur=()=>{grams.value=control.value};
   grams.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();grams.blur()}};
   $('targetSummary').hidden=true;
  }
  for(const button of [less,more])button.onclick=()=>{
   const step=Number(button.dataset.shift);
   if(protein){
    control.value=+control.value+step;
    compare();
   }else{
    control.selectedIndex+=step;
    renderProfile();
   }
  };
  return {
   ask,pivot,answer:panel.querySelector('.qaAnswer'),note:panel.querySelector('.qaPairNote'),
   update(ids){
    less.disabled=protein?+control.value<=+control.min:control.selectedIndex===0;
    more.disabled=protein?+control.value>=+control.max:control.selectedIndex===control.options.length-1;
    if(!protein)panel.querySelector('output').value=control.value+' g';
    else{
     grams.max=control.max;
     if(grams.value!==control.value)grams.value=control.value;
    }
    suggest(panel.querySelector('.qaWays'),ids);
   }
  };
 }
 const protein=mount('vergleich'),portion=mount('portionen');
 function explainDay(){
  const d=window.foodieDay.get(),one=d.valid&&d.lo===d.hi,n=+controlTarget.value;
  const example=one?Math.round(d.lo/3):null;
  const grams=one?String(d.lo):d.lo+'–'+d.hi;
  $('qaDayHeading').textContent=one&&n===example?'Warum starten wir mit '+n+' g?':'Wie passt die Menge zum Tag?';
  $('qaDayContext').textContent=!d.valid?'Für diese Angaben bleibt der Bedarf offen. Hier kannst du frei gewählte Mengen vergleichen.':
   d.author&&n===Math.round(d.author/3)?'Ein Drittel von '+d.author+' g am Tag, dem persönlichen Richtwert des Autors (1,2 g/kg). Die DGE empfiehlt im selben Beispiel '+d.dge+' g pro Tag.':
   d.choice==='author'&&n===Math.round(d.dge/3)?'Ein Drittel der DGE-Empfehlung von '+d.dge+' g pro Tag, gerundet. Für deinen Tagesplan hast du den Richtwert des Autors von '+d.author+' g gewählt.':
   (d.example?'Beispielprofil':'Deine Berechnung')+' · '+grams+' g Eiweiß pro Tag ('+d.basis+'). '+
   (one?'Bei drei gleich großen Anteilen wären das rund '+example+' g pro Mahlzeit. Die Aufteilung ist frei wählbar.':
   'Der Rechner gibt eine Spanne an. Wähle die Menge für den Vergleich selbst.');
 }
 const controlTarget=$('target');
 function useDayTarget(){
  const d=window.foodieDay.get();
  // Ein Vergleich ist auch ohne Einzelziel möglich. Für unklare Profile
  // wird die alte persönliche Menge durch das neutrale Beispiel ersetzt.
  $('domain').value='auto';
  controlTarget.max=140;
  controlTarget.value=d.valid&&d.lo===d.hi?Math.round(d.lo/3):19;
 }
 window.addEventListener('foodie-day',()=>{useDayTarget();compare()});
 // Die Eingaben wurden vor dem Aufbau des Vergleichs wiederhergestellt.
 if(!window.foodieDay.get().example||window.foodieDay.get().choice==='author')useDayTarget();
 const row=(food,name,cells)=>`<tr><th scope="row"><span>${thumb(food)}${name}</span></th>${cells.map(text=>'<td>'+text+'</td>').join('')}</tr>`;
 const table=(labels,rows)=>`<table><thead><tr>${labels.map(name=>'<th scope="col">'+name+'</th>').join('')}</tr></thead><tbody>${rows.join('')}</tbody></table>`;
 window.answerProtein=(shown,t)=>{
  const ids=[...new Set(shown.map(f=>f.id))];
  protein.update(ids);
  explainDay();
  protein.ask.textContent=`Wie viel brauche ich für ${t} g Eiweiß?`;
  protein.answer.innerHTML=table(['Lebensmittel','Menge','Energie'],shown.map(f=>
    row(f,f.n,[`<strong>${amount(100*t/f.p,0)} ${f.unit}</strong>`,amount(t*f.e/f.p,0)+' kcal'])))+
    '<small>So viel bräuchtest du von einer Zutat allein. In der Mahlzeit zählt das Eiweiß aller Zutaten. <a href="#mix">Eiweißqualität verstehen</a></small>';
  upgradeLinks(protein.answer);
  // Der Portionsvergleich vergleicht genau zwei Lebensmittel einer Gruppe.
  // Den Übergang nur dann als direkte Übernahme anbieten, wenn er das leistet.
  const match=Object.entries(portionGroups).find(([,group])=>ids.filter(id=>group.ids.includes(id)).length>=2);
  if(match){
   const [key,group]=match;
   const [a,b]=ids.filter(id=>group.ids.includes(id));
   const same=$('pfGroup').value===key;
   const m=same&&pfWeight()?pfWeight():group.m;
   protein.pivot.href=transferURL('portionen/'+key,'vergleich',[a,b,m,same&&pfEco?'umwelt':'werte']);
   protein.note.textContent='Pro Portion vergleichen wir '+footprintFR[a].name+' und '+footprintFR[b].name+'.';
   protein.note.hidden=ids.length===2;
  }else{
   protein.pivot.href=urlOf('#portionen');
   protein.note.hidden=false;
   protein.note.textContent='Wähle im Portionsvergleich zwei Zutaten aus derselben Gruppe.';
  }
 };
 window.answerPortion=(a,b,env)=>{
  portion.update([a.id,b.id]);
  portion.pivot.parentElement.hidden=a.id===b.id;
  $('pfDelta').hidden=a.id===b.id;
  if(a.id===b.id){
   portion.answer.innerHTML='<div class="qaDelta">Wähle zwei verschiedene Zutaten für deinen Vergleich.</div>';
   return;
  }
  const kilos=env&&Math.max(a.carbon,b.carbon)>999;
  const fields=env?[['carbon','Klima',kilos?'kg CO₂e':'g CO₂e',kilos?2:0],['water','Wasser','l-Äq.',1]]:
                   [['protein','Eiweiß','g',1],['cost','Preis','€',2]];
  const value=(r,key)=>kilos&&key==='carbon'&&r[key]!=null?r[key]/1000:r[key];
  const format=(v,unit,d)=>v==null?'–':amount(v,d)+' '+unit;
  const changes=fields.map(([key,title,unit,d])=>{
   const x=value(a,key),y=value(b,key),n=Math.abs(y-x);
   const change=x==null||y==null?'Angabe fehlt':n<.5*10**(-d)?'etwa gleich':format(n,unit,d)+(y<x?' weniger':' mehr');
   return `<span><small>${title}</small><strong>${change}</strong></span>`;
  });
  const result=env?'AGRIBALYSE 3.2, Frankreich · Wasser nach regionaler Knappheit gewichtet.'+
    (a.a.dqr>=3||b.a.dqr>=3?' Erhöhte Modellunsicherheit.':'')+(a.carbon==null||b.carbon==null?' Ein Strich bedeutet fehlende Angaben.':''):
    (personal(a.id)||personal(b.id)?'Mit eigenen Preisangaben.':'Geschätzte Preise.')+' Differenz vor dem Runden berechnet.';
  portion.answer.innerHTML=`<div class="qaDelta"><b>${b.name}</b> statt ${a.name} · je ${a.m} g<div>${changes.join('')}</div></div>`+
   table(['Zutat',...fields.map(f=>f[1])],[a,b].map(r=>row(r.f,r.name,fields.map(([key,,unit,d])=>format(value(r,key),unit,d)))))+
   '<small>'+result+'</small>';
 };
})();
