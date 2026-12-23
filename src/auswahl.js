// Kleine Vergleichsgruppen sind direkt bedienbar. Das vorhandene Feld bleibt
// die gemeinsame Quelle für Formulare, Links, Zurück und die Leseansicht.
(()=>{
 if(!fallback)return; // Die statische Leseansicht braucht keine Eingabehilfen.
 const short=new Set(('impactDish diet viewP scatterAxis wdFiberAmount wdFactor giSelect hSet hBase ecoAxis chainPick frCase frImpact journey dishPick dishBasis dishMetric cutPrep climate limit scale domain fxScene fxDiet fxRecipe fxReplace fxSex fxGoal fxActivity fxDay0 fxDay1 fxBasket fxTalk').split(' '));
 const counts=new Set(('quickCount swapCount dishPeople fxWeek fxOften wdDrinkDays wdSnackDays wdBreadDays wdSideDays wdFiberDays').split(' '));
 const controls=new WeakMap();
 function change(select,value){
  if(select.disabled||select.value===value)return;
  select.value=value;
  for(const name of ['input','change'])select.dispatchEvent(new Event(name,{bubbles:true}));
 }
 // Lange Zutatenlisten bieten Eingabe und Systemauswahl am selben Platz.
 // Der Suchtext ist flüchtig. Nur die bestätigte Auswahl geht in die Rechnung ein.
 const listFields=/^(?:pick[0-2]|(?:swap|aa|eco)Sel[01]|budget[01]|ingredient|kb-food)$/;
 const simplify=t=>t.toLowerCase().replaceAll('ß','ss').normalize('NFD').replace(/\p{M}/gu,'');
 function mountSearch(select){
  const label=select.closest('label'),name=select.getAttribute('aria-label')||label?.firstChild?.textContent.trim()||'Zutat';
  const area=document.createElement('div'),input=document.createElement('input'),hits=document.createElement('div');
  area.className='foodLookup';
  input.type='search';input.autocomplete='off';input.spellcheck=false;
  input.setAttribute('aria-label',name+' suchen');
  input.enterKeyHint='search';
  input.placeholder=['ingredient','kb-food'].includes(select.id)?'Zutat suchen':'Nahrungsmittel suchen';
  const add=select.id==='ingredient'?select.form.querySelector('button.primary'):
   select.id==='kb-food'?document.getElementById('kb-add'):null;
  const cancel=document.createElement('button');
  cancel.type='button';
  cancel.className='foodCancel';
  cancel.textContent='Suche abbrechen';
  cancel.onclick=()=>{reset();input.focus({preventScroll:true});input.select()};
  select.setAttribute('aria-label',name+' aus der Liste wählen');
  hits.className='foodHits';
  hits.hidden=true;
  const holder=document.createElement('div');
  holder.className='foodEntry';
  if(label){
   holder.className+=' '+label.className;
   label.before(holder);
   holder.append(label);
   label.htmlFor=select.id;
  }else select.before(holder);
  area.append(input,select);
  holder.append(area,hits);
  const title=()=>select.selectedOptions[0]?.text||'';
  let confirmed;
  function reset(){
   if(add)add.disabled=false;
   hits.hidden=true;
   if(hits.childElementCount)hits.replaceChildren();
   confirmed=title();
   input.value=confirmed;
  }
  input.onfocus=()=>input.select();
  input.onclick=()=>{if(hits.hidden)input.select()};
  input.oninput=event=>{
   event.stopPropagation();
   if(add)add.disabled=true;
   const words=simplify(input.value.trim()).split(/\s+/);
   const options=Array.from(select.options).filter(o=>!o.disabled&&words.every(w=>simplify(o.text).includes(w)));
   const count=document.createElement('small');
   count.role='status';
   count.textContent=!options.length?'Kein Treffer. Die bisherige Auswahl bleibt bestehen.':options.length>6?'6 von '+options.length+' Treffern':'Bitte auswählen';
   const buttons=options.slice(0,6).map(o=>{
    const b=document.createElement('button');
    b.type='button';
    b.dataset.hit=o.value;
    b.textContent=o.text;
    b.onmousedown=e=>e.preventDefault();
    b.onclick=()=>{change(select,o.value);reset();input.focus({preventScroll:true});input.select()};
    return b;
   });
   hits.replaceChildren(count,...buttons,...(add?[cancel]:[]));
   hits.hidden=false;
  };
  holder.addEventListener('keydown',e=>{
   if(e.target===select)return;
   if(e.key==='Escape'&&!hits.hidden){
    e.preventDefault();e.stopPropagation();reset();input.focus();input.select();
   }
   if(e.target===input&&e.key==='Enter'){
    e.preventDefault();
    if(!hits.hidden){
     const choices=hits.querySelectorAll('button[data-hit]');
     if(choices.length===1)choices[0].click();
     else choices[0]?.focus();
    }
   }
   if(!hits.hidden&&['ArrowDown','ArrowUp'].includes(e.key)){
    e.preventDefault();
    const next=e.key==='ArrowDown'?(e.target===input?hits.querySelector('button'):e.target.nextElementSibling):e.target.previousElementSibling;
    if(next?.tagName==='BUTTON')next.focus();else input.focus();
   }
  });
  holder.addEventListener('focusout',e=>{
   if(!add&&!holder.contains(e.relatedTarget))setTimeout(()=>{if(!holder.contains(document.activeElement))reset()},100);
  });
  select.addEventListener('change',reset);
  reset();
  return {sync(){
   // Browser können zwischen Ereignisphasen synchronisieren. Die Suche darf
   // nur eine tatsächlich geänderte Auswahl überschreiben.
   if(confirmed!==title())reset();
   if(input.disabled!==select.disabled)input.disabled=select.disabled;
  }};
 }
 function sync(select){
  const key=select.id;
  if(listFields.test(key)){
   if(!controls.has(select))controls.set(select,mountSearch(select));
   controls.get(select).sync();
   return;
  }
  const config=select.dataset;
  if(!config.choice&&!short.has(key)&&!counts.has(key)&&!config.v)return;
  // Große Kataloge und Skalen bleiben kompakt. Bei variablen Gruppen kann
  // sich die Zahl der Einträge mit der vorherigen Auswahl ändern.
  let ui=controls.get(select);
  const items=Array.from(select.options).filter(o=>!o.hidden);
  const show=items.length>1&&(config.choice||items.length<=(config.v?7:10))&&!select.hidden;
  if(!show){
   if(ui)ui.group.hidden=true;
   select.classList.remove('foodProxy');
   return;
  }
  if(!ui){
   const label=select.closest('label');
   const group=document.createElement('div');
   group.className='foodChoices';
   group.setAttribute('role','group');
   if(counts.has(key))group.classList.add('foodNumbers');
   if(label){
    const wrapper=document.createElement('div');
    wrapper.className='choiceField'+(label.classList.contains('vxPrimary')?' vxPrimary':'');
    label.before(wrapper);
    wrapper.append(label,group);
   }else select.after(group);
   ui={group,label};
   controls.set(select,ui);
   group.addEventListener('keydown',event=>{
    const keys=['ArrowRight','ArrowDown','ArrowLeft','ArrowUp','Home','End'];
    if(!keys.includes(event.key))return;
    const buttons=Array.from(group.querySelectorAll('button:enabled'));
    const index=buttons.indexOf(event.target);
    if(index<0)return;
    const next=event.key==='Home'?0:event.key==='End'?buttons.length-1:
     (index+(keys.indexOf(event.key)<2?1:-1)+buttons.length)%buttons.length;
    event.preventDefault();
    buttons[next].focus({preventScroll:true});
    buttons[next].click();
   });
   group.addEventListener('click',event=>{
    const button=event.target.closest('button[data-option]');
    if(!button)return;
    event.stopPropagation();
    change(select,button.dataset.option);
    // Einige Vergleiche bauen die Steuerelemente für das neue Beispiel neu auf.
    const now=select.isConnected?select:select.id?document.getElementById(select.id):
     document.querySelector('#vxFilters select[data-v="'+config.v+'"]');
    if(now){
     sync(now);
     controls.get(now)?.group.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
    }
   });
  }
  const {group,label}=ui;
  const name=config.choice||select.getAttribute('aria-label')||label?.firstChild?.textContent.trim()||key;
  if(group.getAttribute('aria-label')!==name)group.setAttribute('aria-label',name);
  if(group.hidden)group.hidden=false;
  if(!select.classList.contains('foodProxy'))select.classList.add('foodProxy');
  const signature=JSON.stringify(items.map(o=>[o.value,o.text,o.disabled]));
  if(signature!==ui.signature){
   group.replaceChildren(...items.map(o=>{
    const b=document.createElement('button');
    b.type='button';
    b.dataset.option=o.value;
    b.textContent=counts.has(key)?o.text.replace(/ Portion(en)?$/,''):o.text;
    return b;
   }));
   ui.signature=signature;
  }
  items.forEach((o,i)=>{
   const b=group.children[i],active=String(o.selected);
   if(b.getAttribute('aria-pressed')!==active)b.setAttribute('aria-pressed',active);
   if(b.disabled!==(o.disabled||select.disabled))b.disabled=o.disabled||select.disabled;
  });
 }
 // Ohne DOM-Beobachter bleiben die nativen Felder erhalten, auch in Safari
 // mit strikten Inhaltsfiltern. Der Beobachter verändert keine Benutzerdaten.
 function refresh(){
  const view=document.querySelector('main>section:not([hidden])');
  if(!view)return;
  view.querySelectorAll('select').forEach(sync);
 }
 let pending=false;
 function schedule(){
  if(!pending){
   pending=true;
   queueMicrotask(()=>{pending=false;refresh()});
  }
 }
 try{
  const observer=new MutationObserver(records=>{
   for(const r of records){
    if(r.target.closest?.('.foodChoices'))continue;
    if(r.type==='childList'||r.target.matches('section,select,option')){schedule();break}
   }
  });
  observer.observe(document.querySelector('main'),{subtree:true,childList:true,attributeFilter:['hidden','disabled','selected']});
 }catch{return}
 for(const name of ['input','change','click','reset'])document.addEventListener(name,schedule,true);
 window.addEventListener('popstate',schedule);
 refresh();
})();
