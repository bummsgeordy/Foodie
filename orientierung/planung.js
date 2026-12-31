function initPlanung(catalog,templates){
 const $=id=>document.getElementById(id);
 const groups=window.cookPlanGroups().sort((a,b)=>a.title.localeCompare(b.title,'de'));
 const selected=new Map();
 let latest=null,preferred=null;
 const activeGroup=()=>preferred?.id===picker.value?preferred:groups.find(g=>g.id===picker.value);
 // Die erste angebotene Eiweißquelle ist nicht immer die des Grundrezepts.
 const chosenDish=g=>selected.get(g.id)||g.options.find(o=>o.original)||g.options[0];
 const picker=$('planRecipe'),list=$('planRows'),plan=new Map();
 const metrics=['kcal','protein','carbs','fat','sat','salt','fiber'];
 const display=(value,key)=>{
  if(!Number.isFinite(value))return 'offen';
  const places=key==='kcal'?0:key==='salt'?2:1;
  const format=n=>Number(n.toFixed(7)).toLocaleString('de-DE',{maximumFractionDigits:places});
  const step=10**(-places);
  return (value>0&&value<step?'< '+format(step):format(value))+(key==='kcal'?' kcal':' g');
 };
 const amount=(r,key,n)=>Number.isFinite(r[key])?r[key]*n:null;
 const portions=n=>n===.5?'½ Portion':n.toLocaleString('de-DE')+(n===1?' Portion':' Portionen');
 const estimate=(r,n)=>{
  const amounts=r.priceItems.map(x=>{
   const rate=rateOf(x.id);
   return Number.isFinite(rate)?rate*x.m/1000:null;
  });
  if(amounts.some(p=>p===null))return 'offen';
  const price=amounts.reduce((sum,x)=>sum+x,0)*n/r.servings;
  return price.toLocaleString('de-DE',{style:'currency',currency:'EUR'});
 };
 const contribution=(r,n)=>[
  display(amount(r,'protein',n),'protein')+' Eiweiß',
  display(amount(r,'kcal',n),'kcal'),
  r.salt==null?'Salz offen':display(amount(r,'salt',n),'salt')+' Salz'
 ].join(' · ')+(r.priceItems?' · Kosten '+estimate(r,n):r.recipeCost?' · Zutaten '+r.recipeCost(n).replace(' €','\u00a0€'):'');
 // Die vier Schaltflächen filtern nur die Vorschau. Die Bilanz bleibt dabei erhalten.
 const types={breakfast:['Frühstück'],meal:['Hauptmahlzeit','Abendessen'],snack:['Snack']};
 const matches=(r,key)=>key==='all'||r.type.some(t=>types[key].includes(t));
 function choices(box,group,current,choose){
  box.hidden=group.options.length<2;
  box.replaceChildren();
  if(box.hidden)return;
  const label=document.createElement('span'),buttons=document.createElement('div');
  label.textContent=group.label+(group.wholeRecipe?' · wechselt das ganze Rezept':'');
  buttons.setAttribute('role','group');
  buttons.setAttribute('aria-label',group.label+' · '+group.title);
  for(const option of group.options){
   const b=document.createElement('button');
   b.type='button';
   b.textContent=option.label;
   b.setAttribute('aria-pressed',String(option.key===current.key));
   b.onclick=()=>{
    if(b.getAttribute('aria-pressed')==='true')return;
    choose(option);
    box.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
   };
   buttons.append(b);
  }
  box.append(label,buttons);
  if(group.options.some(o=>o.usesRecipePrice)&&group.options.some(o=>!o.usesRecipePrice)){
   const hint=document.createElement('small');
   hint.textContent=group.wholeRecipe?'Eigene Rezeptpreise gelten für die jeweilige Variante. Beim Zurückwechseln sind sie wieder da.':
    'Dein eigener Preis gilt nur für die gewählte Zutat. Wenn du sie wieder wählst, gilt er erneut.';
   box.append(hint);
  }
 }
 function preview(){
  const group=activeGroup(),r=chosenDish(group);
  for(const b of $('shortRecipes').children)b.setAttribute('aria-pressed',String(b.value===group.id));
  $('planName').textContent=group.title;
  choices($('planOptions'),group,r,option=>{selected.set(group.id,option);preview()});
  $('planOpen').href=r.href;
  $('planOpen').onclick=r.open;
  $('planOpen').textContent=r.title+' →';
  $('planPicture').src=r.image;
  $('planTime').textContent=r.time+' Min.';
  $('planPreview').textContent='Je Portion · '+contribution(r,1).replace(/ (g|kcal)\b/g,'\u00a0$1');
 }
 function filter(key){
  const previous=picker.value||'sesam';
  const results=groups.filter(r=>matches(r,key));
  for(const button of $('planKinds').children)button.setAttribute('aria-pressed',String(button.value===key));
  picker.replaceChildren(...results.map(r=>new Option(r.title,r.id)));
  if(results.some(r=>r.id===previous))picker.value=previous;
  const choices=$('shortRecipes');
  const short=results.length<=6;
  picker.parentNode.hidden=short;
  choices.hidden=!short;
  choices.replaceChildren();
  if(short)for(const recipe of results){
   const b=document.createElement('button');
   b.type='button';b.value=recipe.id;b.textContent=recipe.title;
   b.onclick=()=>{picker.value=b.value;preview()};
   choices.append(b);
  }
  $('planMatches').textContent=results.length+(results.length===1?' Gericht':' Gerichte');
  preview();
 }
 $('planKinds').onclick=e=>{
  const button=e.target.closest('button');
  if(button)filter(button.value);
 };
 picker.onchange=preview;
 filter('all');
 for(const button of shadow.querySelectorAll('[data-swap-go]')){
  button.onclick=()=>reveal(shadow.getElementById(button.dataset.swapGo));
 }

 // Teilsummen bleiben von vollständigen Werten getrennt, auch bei halben Portionen.
 function collect(entries,key){
  let total=0,partial=false,known=false;
  for(const {recipe,count} of entries){
   const value=amount(recipe,key,count);
   if(value===null)partial=true;
   const part=value??amount(recipe,key+'Part',count);
   if(part!==null){known=true;total+=part}
  }
  return {value:known&&!partial?total:null,part:partial&&known?total:null};
 }
 function showMetric(key,{value,part},ref,day){
  const field=$('plan'+key[0].toUpperCase()+key.slice(1));
  const row=field.parentNode,share=row.querySelector('strong'),track=row.querySelector('i'),label=row.querySelector('small');
  // Für das Mindestziel lässt sich bereits der sicher bekannte Anteil zeigen.
  const lower=key==='fiber'&&part>0;
  const sum=lower?part:value;
  field.textContent=plan.size?(lower?'Teil · ':'')+display(sum,key):'–';
  const {lo,hi,source}=ref||{};
  const percent=window.foodieDay.percent(sum,ref);
  if(key==='protein'){
   const alternative=window.foodieDay.proteinPlan(),panel=$('planAuthor');
   const personal=day?.choice==='author';
   row.classList.toggle('usesAuthor',personal);
   panel.classList.toggle('usesDge',personal);
   panel.hidden=!percent||!alternative;
   if(!panel.hidden){
    panel.querySelector('span').textContent=personal?'Eiweiß · DGE-Empfehlung':'Eiweiß · Richtwert des Autors';
    panel.querySelector('strong').textContent=window.foodieDay.percent(sum,alternative);
    panel.querySelector('i').style.setProperty('--authorShare',Math.min(100,100*sum/alternative.lo)+'%');
    panel.querySelector('small').textContent='von '+display(alternative.lo,key)+(personal?' · 0,8 g/kg':' · 1,2 g/kg nach US-Leitlinien');
   }
  }
  share.textContent=lower&&percent?'≈ '+percent:percent;
  track.hidden=!percent;
  label.hidden=!percent&&!lower;
  if(!percent){
   track.removeAttribute('style');
   label.textContent=lower?'Teilsumme der bekannten Zutaten':'';
   return;
  }
  // Bei einer Spanne gehört der kleinere Prozentwert zum höheren Bezugswert.
  const fill=n=>Math.min(100,100*sum/n)+'%';
  track.style.setProperty('--planLow',fill(hi));
  track.style.setProperty('--planHigh',fill(lo));
  const prefix=ref.kind==='min'?'mind. ':ref.kind==='max'?'bis ':'von ';
  const basis=prefix+(lo===hi?display(hi,key):display(lo,key)+' bis '+display(hi,key));
  const scope=key==='kcal'&&day.scope==='Alltag ohne Training'?day.scope:'';
  label.textContent=[lower?'Teilsumme':'',basis,source,scope,key==='salt'?'Du musst die Grenze nicht ausschöpfen.':''].filter(Boolean).join(' · ');
 }
 function showSugar(entries,ref){
  const total=collect(entries,'sugar'),low=collect(entries,'freeSugar'),high=collect(entries,'freeSugarMax');
  const field=$('planFreeSugar'),row=field.parentNode,track=row.querySelector('i');
  const view=window.foodieDay.freeSugarView(low.value,high.value,ref);
  field.textContent=plan.size?view.amount:'–';
  $('planSugar').textContent=plan.size?(total.part>0?'Teil · '+display(total.part,'sugar'):display(total.value,'sugar')):'–';
  row.querySelector('strong').textContent=view.percent;
  row.querySelector('small').textContent=view.label;
  track.hidden=view.low==null||view.high==null;
  if(track.hidden)track.removeAttribute('style');
  else{
   track.style.setProperty('--planLow',view.low);
   track.style.setProperty('--planHigh',view.high);
  }
  const note=$('planRangeNote');
  note.hidden=!view.uncertain;
  note.textContent=!view.uncertain?'':track.hidden||view.low===view.high?
   ' · Rechnerische Spanne bei unklaren Zuckeranteilen.':
   ' · Schraffiert ist der mögliche Zusatz bei unklaren Zuckeranteilen.';
  return total.value===null||low.value===null||high.value===null;
 }
 function totals(){
  const day=window.foodieDay?.get();
  const refs=window.foodieDay.references();
  $('planSource').textContent=!day?.valid?'Persönliche Tageswerte bleiben offen.':
   day.example?'Vergleich mit dem Beispielprofil':'Vergleich mit deinen Tageswerten';
  $('planListTitle').hidden=list.hidden=!plan.size;
  $('planJumps').hidden=!plan.size;
  $('planEmpty').hidden=!!plan.size;
  $('planFigures').hidden=$('planEstimate').hidden=!plan.size;
  const entries=[...plan.values()];
  refreshBundle(entries.filter(e=>e.kind==='food'));
  if(mode==='food'&&!editing)$('planHow').textContent=foodHelp();
  const count=entries.reduce((n,r)=>n+r.count,0);
  const mixed=entries.some(e=>e.items);
  const summary=mixed?plan.size+(plan.size===1?' Eintrag':' Einträge'):portions(count);
  $('planCount').textContent=count?'Dein Plan · '+summary:'Dein Plan ist leer';
  $('planToFigures').setAttribute('aria-label','Zur Tagesbilanz · '+summary);
  let gap=showSugar(entries,refs.freeSugar);
  for(const key of metrics){
   const sum=collect(entries,key);
   if(sum.value===null&&!(key==='fiber'&&sum.part>0))gap=true;
   showMetric(key,sum,refs[key],day);
  }
  const quick=$('planQuickTotal');
  quick.hidden=!plan.size;
  quick.textContent=plan.size?'Bisher · '+$('planKcal').textContent+' · '+$('planProtein').textContent+' Eiweiß':'';
  const gaps=$('planGaps');
  gaps.hidden=!plan.size||!gap;
  if(!gaps.hidden){
   const salt=collect(entries,'salt');
   const notes=[...new Set(entries.map(({recipe})=>recipe.saltNote).filter(Boolean))];
   gaps.textContent=notes.length?notes.join(' ')+(salt.part!==null?' Teilsumme der bekannten Salzbeiträge · '+display(salt.part,'salt')+'.':''):'Bei „offen“ fehlt eine Angabe in mindestens einer Zutat.';
  }
  const tip=$('planSaltIdea');
  tip.hidden=true;
  if(plan.size>1&&entries.every(r=>Number.isFinite(r.recipe.salt))){
   const salt=r=>r.count*r.recipe.salt;
   const main=entries.reduce((a,b)=>salt(a)>=salt(b)?a:b);
   if(salt(main)>0){
    tip.textContent='Den größten Salzanteil hat „'+main.name+'“ mit '+display(salt(main),'salt')+'.';
    tip.hidden=false;
   }
  }
 }
 // Genau ein Eintrag pro übernommener Eigenkreation. Änderungen im Editor
 // werden erst beim Bestätigen wirksam, auch bei einer halben Portion.
 function describe(items,count=1){
  return items.map(({id,m})=>{
   const f=find(id);
   return (m*count).toLocaleString('de-DE',{maximumFractionDigits:3})+' '+f.unit+' '+f.n;
  }).join(' · ');
 }
 function change(entry,n){
  entry.count+=n;
  const {count,items,kind,row}=entry;
  entry.name=kind==='food'?describe(items):entry.recipe.title;
  const title=row.querySelector('.planRowTitle');
  title.textContent=entry.name;
  if(kind==='recipe'){
   title.href=entry.recipe.href;
   title.onclick=entry.recipe.open;
   row.querySelector('img').src=entry.recipe.image;
   const basis=row.querySelector('.planCookCount'),r=entry.recipe;
   basis.hidden=!(r.cookCount&&r.cookCount!==2||r.usesRecipePrice);
   basis.textContent=basis.hidden?'':'Einkauf im Rezept für '+portions(r.cookCount)+(r.usesRecipePrice?' · eigener Rezeptpreis':'');
  }
  if(items){
   row.querySelector('.planComponents').textContent=kind==='food'?'':describe(items,count/entry.recipe.servings);
   if(kind==='meal'){
    row.querySelector('.planStore').setAttribute('aria-label',entry.name+' auf diesem Gerät speichern');
    row.querySelector('.planInstructions').textContent=entry.recipe.method;
   }
   row.querySelector('.planEdit').setAttribute('aria-label',entry.name+' bearbeiten');
  }
  row.querySelector('.planRemove').setAttribute('aria-label',entry.name+' entfernen');
  entry.quantity.textContent=portions(count);
  entry.minus.disabled=count<=.5;
  entry.minus.setAttribute('aria-label',entry.name+' um eine halbe Portion verringern');
  entry.plus.setAttribute('aria-label',entry.name+' um eine halbe Portion erhöhen');
  entry.values.textContent=contribution(entry.recipe,count);
  totals();
  updateSuggestion();
  if(n)$('planNotice').textContent=entry.name+' · jetzt '+portions(count)+' im Tagesplan.';
 }
 function rowChoices(entry){
  const {group,row}=entry;
  choices(row.querySelector('.planOptions'),group,entry.recipe,option=>{
   entry.recipe=option;
   change(entry,0);
   rowChoices(entry);
   $('planNotice').textContent=entry.name+' · '+portions(entry.count)+' im Tagesplan. Bilanz aktualisiert.';
  });
 }
 function put(key,recipe,kind,quantity=1,items=null,group=null){
  const existed=plan.has(key);
  if(existed){
   change(plan.get(key),quantity);
  }else{
   const row=document.createElement('li');
   row.innerHTML=`${items?'<strong class="planRowTitle"></strong><p class="planComponents small"></p>':'<div class="planDish"><img width="56" height="42" alt=""><a class="planRowTitle"></a></div><div class="planOptions" hidden></div><p class="planCookCount small" hidden></p>'}
    ${kind==='meal'?'<p class="planInstructions small"></p>':''}
    <p class="planContribution small"></p>
    <div class="planControls"><div class="planSteps" ${kind==='food'?'hidden':''}>
     <button type="button">−½</button><span></span><button type="button">+½</button>
    </div>${items?'<button type="button" class="planEdit">Bearbeiten</button>':''}
    ${kind==='meal'?'<button type="button" class="planStore">Speichern</button>':''}
    <button class="planRemove" type="button">Entfernen</button></div>`;
   const [minus,plus]=row.querySelectorAll('.planSteps button');
   const entry={recipe,kind,items,group,row,count:0,minus,plus,quantity:row.querySelector('.planSteps span'),values:row.querySelector('.planContribution')};
   if(group)rowChoices(entry);
   minus.onclick=()=>change(entry,-.5);
   plus.onclick=()=>change(entry,.5);
   if(items)row.querySelector('.planEdit').onclick=()=>edit(entry);
   if(kind==='meal')row.querySelector('.planStore').onclick=()=>{
    if(storeMeal(snapshotOf(entry))){
     showNotice('„'+entry.name+'“ ist unter „Meine Mahlzeiten“ auf diesem Gerät gespeichert.');
    }
   };
   row.querySelector('.planRemove').onclick=()=>{
    if(editing===entry){
     editing=edited=null;
     if(mode===entry.kind)renderDraft();
    }
    const next=row.nextElementSibling||row.previousElementSibling;
    plan.delete(key);
    updateSuggestion();
    row.remove();
    safetyNote();
    totals();
    $('planNotice').textContent=entry.name+' entfernt.';
    (next?.querySelector('a,.planEdit')||$('planModes').querySelector('[aria-pressed=true]')||$('planSavedGo')).focus({preventScroll:true});
   };
   list.append(row);
   plan.set(key,entry);
   change(entry,quantity);
  }
  safetyNote();
  const addition=kind==='food'?'':portions(quantity)+' · ';
  if(!existed)$('planNotice').textContent=addition+plan.get(key).name+' hinzugefügt.';
  return true;
 }
 // Die Zeile hat eine feste Identität, auch wenn ihre Eiweißquelle wechselt.
 // Nur erneutes Hinzufügen derselben unveränderten Variante erhöht ihre Menge.
 function sameRecipe(entry,r){
  if(entry.kind!=='recipe'||entry.recipe.key!==r.key)return false;
  return entry.recipe.signature===r.signature&&entry.recipe.recipePrices===r.recipePrices&&entry.recipe.cookCount===r.cookCount;
 }
 function addPortion(group,r,quantity){
  const existing=[...plan].find(([,e])=>sameRecipe(e,r));
  return put(existing?.[0]??Symbol('recipe'),r,'recipe',quantity,null,group);
 }
 // Beim Wechsel in den Plan erst anbieten. Nur der Knopfdruck bucht eine Portion.
 function preselect(id,adjusted){
  const base=groups.find(g=>g.options.some(o=>o.id===id));
  if(!base)return;
  const standard=base.options.find(o=>o.key===adjusted?.key)||base.options.find(o=>o.id===id&&o.original);
  if(!standard)return;
  if(![...picker.options].some(o=>o.value===base.id))filter('all');
  const custom=adjusted&&!adjusted.preset;
  const chosen=adjusted?{...standard,...adjusted,title:adjusted.title+(custom&&!adjusted.blend?' (angepasst)':'')}:standard;
  // Die Standardliste bleibt unverändert. Persönliche Mengen behalten ihre eigene Kopie.
  const source=adjusted?.group||base;
  const options=source.options.map(o=>o.key===chosen.key?chosen:o);
  preferred={...source,options};
  picker.value=base.id;
  selected.set(base.id,chosen);
  preview();
  return chosen;
 }
 function add(id,adjusted,quantity=1){
  const chosen=preselect(id,adjusted);
  return chosen?addPortion(preferred,chosen,quantity):false;
 }
 function updateSuggestion(){
  const panel=$('planRecent'),r=latest;
  panel.hidden=!r||[...plan.values()].some(e=>sameRecipe(e,r));
  if(panel.hidden)return;
  $('planRecentImage').src=r.image;
  const link=$('planRecentOpen');
  link.href=r.href;link.onclick=r.open;link.textContent=r.title+' →';
  const base=r.blend?r.blend.label+' · ':r.preset?'':'Angepasst · ';
  $('planRecentBasis').textContent=base+'Je Portion '+display(r.kcal,'kcal')+' · '+display(r.protein,'protein')+' Eiweiß';
  $('planRecentLabel').textContent='Gerade angesehen';
 }
 window.prepareDayPlan=()=>{
  const r=window.lastKitchenChoice?.();
  if(r!==latest){
   latest=r;
   if(r)preselect(r.id,r);
  }
  updateSuggestion();
 };
 $('planRecentActions').onclick=event=>{
  const button=event.target.closest('button');
  if(!button||!latest||$('planRecent').hidden)return;
  if(add(latest.id,latest,+button.value)){
   $('planNotice').focus({preventScroll:true});
   reveal($('planNotice'));
  }
 };
 function addSelection(quantity){
  if(addPortion(activeGroup(),chosenDish(activeGroup()),quantity)&&$('planJumps').getClientRects().length){
   reveal($('planNotice'));
  }
 }
 $('planHalf').onclick=()=>addSelection(.5);
 $('planAdd').onclick=()=>addSelection(1);
 $('planNext').onclick=()=>reveal($('planModes'));
 $('planToFigures').onclick=()=>{
  $('planCount').focus({preventScroll:true});
  reveal($('planCount').closest('.planSum'));
 };
 // Entwürfe der beiden Eingabearten und übernommene Einträge sind unabhängig.
 const emptyDraft=()=>({title:'',items:[],query:'',servings:1,method:''});
 const drafts={food:emptyDraft(),meal:emptyDraft()};
 let mode='food',editing=null,edited=null;
 const draft=()=>editing?.kind===mode?edited:drafts[mode];
 const personal=()=>mode==='food'||mode==='meal';
 const search=$('planSearch'),hits=$('planHits'),nameField=$('planMealName'),save=$('planSave');
 const yieldField=$('planYield'),methodField=$('planMethod'),remember=$('planRemember');
 const examples=[38147,37914,13];
 const order=f=>examples.includes(f.id)?examples.indexOf(f.id):examples.length;
 const ordered=[...catalog].sort((a,b)=>order(a)-order(b)||alpha(a,b));
 const clean=s=>s.toLowerCase().replaceAll('ß','ss').normalize('NFD').replace(/\p{M}/gu,'');
 const activeItems=()=>draft().items;
 const valid=items=>items.length>0&&items.every(x=>inRange(Number(x.m),.1,20000));
 const copy=items=>items.map(({id,m})=>({id:find(id).id,m:Number(m)}));
 const warn=items=>items.some(({id})=>[4,5,38570].includes(id));
 const safety=document.getElementById('mealSafety').cloneNode(true);
 safety.id='planSafety';
 safety.className='small';
 $('planNotice').before(safety);
 function safetyNote(){
  safety.hidden=!(personal()&&warn(activeItems())||[...plan.values()].some(e=>e.items&&warn(e.items)));
 }
 // Bilanz der vollständigen Zutatenliste ermitteln, erst danach auf Portionen teilen.
 function portionOf({items,servings,title,method}){
  const values=balanceIngredients(items);
  for(const key of [...metrics,'sugar','freeSugar','freeSugarMax']){
   for(const k of [key,key+'Part'])if(Number.isFinite(values[k]))values[k]/=servings;
  }
  return {...values,servings,title,method,priceItems:items};
 }
 function snapshotOf({recipe,items}){
  const {title,servings,method}=recipe;
  return {title,items:copy(items),servings,method};
 }
 const validYield=n=>Number.isInteger(n)&&n>=1&&n<=50;
 function mealTitle(items){
  const names=items.slice(0,2).map(x=>find(x.id).n);
  return (names.join(' mit ')+(items.length>2?' und mehr':'')).slice(0,60);
 }
 function snapshotDraft(){
  const {title,items,servings,method}=draft();
  return {title:mode==='meal'?title.trim()||mealTitle(items):find(items[0].id).n,items:copy(items),servings,method:method.trim()};
 }
 function updateDraft(){
  const items=activeItems();
  const {servings}=draft();
  const ok=valid(items)&&validYield(servings);
  const pending=!!search.value.trim();
  const recipe=ok&&!pending?portionOf(snapshotDraft()):null;
  const share=$('planShare'),day=window.foodieDay.get();
  share.hidden=mode!=='meal'||!recipe||!day.valid;
  if(!share.hidden){
   const {percent,references}=window.foodieDay,refs=references();
   share.textContent=(day.example?'Anteil am Beispieltag':'Anteil an deinen Tageswerten')+' je Portion · '+
    percent(recipe.kcal,refs.kcal)+' Energie · '+percent(recipe.protein,refs.protein)+' Eiweiß';
  }
  $('planTemplates').hidden=!!items.length||editing?.kind===mode;
  remember.disabled=save.disabled=!ok||pending;
  yieldField.nextElementSibling.textContent=servings===1?'Portion':'Portionen';
  $('planUnits').hidden=!items.length;
  $('planPreviewOwn').textContent=!validYield(servings)?'Bitte gib eine ganze Zahl von 1 bis 50 Portionen ein.':
   !items.length?'':pending?'Wähle einen Treffer oder leere das Suchfeld.':ok?
   (mode==='meal'?'Für eine Portion · ':'')+contribution(recipe,1):
   'Bitte gib für jede Menge einen Wert von 0,1 bis 20.000 ein.';
  safetyNote();
 }
 function results(){
  const words=clean(search.value).trim().split(/\s+/);
  const items=activeItems();
  const matches=ordered.filter(f=>!items.some(x=>x.id===f.id)&&words.every(w=>clean(f.n+' '+f.g).includes(w)));
  const count=matches.length;
  const caption=!count?'Kein Treffer. Probiere einen anderen Begriff oder prüfe die gewählten Zutaten.':
    count===1?'1 Treffer':count+' Lebensmittel';
  $('planResults').textContent=caption;
  hits.hidden=!count;
  hits.replaceChildren(...matches.map(f=>{
   const b=document.createElement('button');
   b.type='button';b.dataset.food=f.id;
   const title=document.createElement('span'),size=document.createElement('small');
   title.textContent=f.n;
   size.textContent=f.m.toLocaleString('de-DE')+' '+f.unit+' +';
   b.append(title,size);
   return b;
  }));
  hits.scrollTop=0;
 }
 function foodHelp(){
  return available.length?'Füge weitere Lebensmittel hinzu. Unten im Tagesplan kannst du sie zu einer Mahlzeit verbinden.':
   'Wähle ein Lebensmittel aus und passe die Menge an.';
 }
 function renderDraft(){
  const own=mode==='meal',items=activeItems();
  $('planNaming').hidden=!own;
  nameField.value=draft().title;
  yieldField.value=draft().servings||'';
  methodField.value=draft().method;
  $('planMethodBox').hidden=!own;
  const target=editing?.kind===mode?editing:null;
  remember.hidden=!own||!!target?.row;
  remember.textContent=target?.saved?'Änderungen speichern':'Auf diesem Gerät speichern';
  save.hidden=!!target?.saved;
  $('planHow').textContent=target?.saved?'Du bearbeitest das gespeicherte Rezept. Eingeplante Portionen bleiben gleich.':
   target?.row?'Du änderst nur diesen Eintrag im Tagesplan.':
   own?'Gib die Mengen für das ganze Rezept ein. Du kannst es speichern oder eine Portion einplanen.':
   foodHelp();
  $('planFoodPicker').hidden=!own&&!!items.length;
  $('planSearchLabel').textContent=own?(items.length?'Weitere Zutat suchen':'Erste Zutat suchen'):'Lebensmittel suchen';
  search.value=draft().query;
  if(!$('planFoodPicker').hidden){
   if(items.length&&!search.value){
    hits.replaceChildren();
    hits.hidden=true;
    $('planResults').textContent='';
   }else results();
  }
  const box=$('planDraft');
  box.replaceChildren();
  for(const item of items){
   const f=find(item.id);
   const line=document.createElement('div');
   line.className='planLine';
   line.innerHTML='<label><span></span><input type="number" step="any" min="0.1" max="20000" required inputmode="decimal" autocomplete="off"><span></span></label><button type="button"></button>';
   const [label,unit]=line.querySelectorAll('span');
   label.textContent=f.n;
   unit.textContent=f.unit;
   const input=line.querySelector('input'),remove=line.querySelector('button');
   input.value=item.m;
   input.setAttribute('aria-label',f.n+' · Menge in '+f.unit);
   input.oninput=()=>{item.m=input.value;updateDraft()};
   remove.textContent=own?'Entfernen':'Wechseln';
   remove.setAttribute('aria-label',f.n+' '+remove.textContent.toLowerCase());
   remove.onclick=()=>{
    items.splice(items.indexOf(item),1);
    renderDraft();
    search.focus();
   };
   box.append(line);
  }
  save.textContent=editing?.kind===mode?'Änderungen übernehmen':own?'1 Portion einplanen':'Zum Tagesplan hinzufügen';
  $('planCancel').hidden=editing?.kind!==mode&&!items.length;
  updateDraft();
 }
 function switchMode(next){
  mode=next;
  for(const b of $('planModes').children)b.setAttribute('aria-pressed',String(b.value===mode));
  $('planBook').hidden=mode!=='recipe';
  $('planCustom').hidden=!personal();
  $('planLibrary').hidden=mode!=='saved';
  $('planSavedGo').setAttribute('aria-pressed',String(mode==='saved'));
  $('planHow').textContent=mode==='recipe'?'Wähle ein Gericht und füge eine Portion hinzu. Im Tagesplan kannst du die Menge und die Eiweißquelle direkt ändern.':'';
  $('planNotice').textContent='';
  if(personal())renderDraft();
  else safetyNote();
 }
 $('planModes').onclick=e=>{
  const button=e.target.closest('button');
  if(button)switchMode(button.value);
 };
 yieldField.oninput=()=>{draft().servings=Number(yieldField.value);updateDraft()};
 $('planTemplates').onclick=e=>{
  const button=e.target.closest('button');
  if(!button||$('planTemplates').hidden||mode!=='meal')return;
  draft().items=templates[button.value].map(([id,m])=>({id,m}));
  if(!draft().title.trim())draft().title=button.textContent;
  draft().query='';
  renderDraft();
  reveal($('planNaming'));
  $('planNaming').tabIndex=-1;
  $('planNaming').focus({preventScroll:true});
 };
 methodField.oninput=()=>{draft().method=methodField.value};
 nameField.oninput=()=>{draft().title=nameField.value};
 search.onfocus=()=>{if(hits.hidden)results()};
 search.oninput=()=>{draft().query=search.value;results();updateDraft()};
 search.onkeydown=e=>{
  if(e.key==='Enter'||e.key==='ArrowDown'){
   e.preventDefault();
   const b=hits.firstElementChild;
   if(e.key==='Enter'&&hits.childElementCount===1)b.click();
   else b?.focus();
  }
 };
 hits.onclick=e=>{
  const b=e.target.closest('[data-food]');
  if(!b)return;
  const f=find(b.dataset.food);
  activeItems().push({id:f.id,m:f.m});
  draft().query='';
  $('planNotice').textContent='';
  renderDraft();
  const input=$('planDraft').lastElementChild.querySelector('input');
  input.focus();
  input.select();
 };
 function edit(entry){
  editing=entry;
  edited={...(entry.saved?{...entry.saved,items:copy(entry.saved.items)}:snapshotOf(entry)),query:''};
  switchMode(entry.kind);
  reveal($('planModes'));
 }
 function cancel(){
  if(editing?.kind===mode)editing=edited=null;
  else drafts[mode]=emptyDraft();
  renderDraft();
 }
 $('planCancel').onclick=()=>{
  const library=editing?.kind===mode&&editing.saved;
  const back=editing?.kind===mode&&editing.row;
  cancel();
  if(library)switchMode('saved');
  else if(back)reveal(back);
  else search.focus();
 };
 function putMeal({items,title,servings=1,method=''},kind='meal'){
  const snapshot=copy(items);
  return put(Symbol(kind),portionOf({items:snapshot,title,servings,method}),kind,1,snapshot);
 }
 save.onclick=()=>{
  if(save.disabled||save.hidden)return;
  const snapshot=snapshotDraft();
  if(editing?.kind===mode){
   editing.items=snapshot.items;
   editing.recipe=portionOf(snapshot);
   change(editing,0);
   $('planNotice').textContent=editing.name+' aktualisiert.';
  }else putMeal(snapshot,mode);
  cancel();
  reveal($('planJumps').getClientRects().length?$('planNotice'):$('planModes'));
 };
 /* Eigene Mahlzeiten */
 function openPlan(){
  visit('#tagesplanung');
  if($('planJumps').getClientRects().length)reveal($('planNotice'));
 }
 document.getElementById('mealPlanAdd').onclick=()=>{
  if(!valid(meal))return;
  putMeal({items:meal,title:mealTitle(meal)});
  openPlan();
 };
 switchMode('food');
 window.refreshDayMeals=()=>{
  for(const entry of plan.values())entry.values.textContent=contribution(entry.recipe,entry.count);
  if(picker.value)preview();
  if(personal())updateDraft();
  if(library.length)renderLibrary();
 };
 window.addEventListener('foodie-day',()=>{totals();if(personal())updateDraft()});
 totals();
 window.addComparisonPortion=key=>{
  const group=groups.find(g=>g.options.some(o=>o.key===key));
  if(!group)return false;
  const r=group.options.find(o=>o.key===key);
  return add(r.id,{...r,preset:true},1);
 };
 window.planSwapMeal=(title,rows)=>{
  putMeal({title,items:rows.map(([id,m])=>({id,m}))});
  openPlan();
 };
 window.addPlanRecipe=add;
 window.openDayPlan=openPlan;
}
