function initPlanung(catalog){
 const recipes=window.cookBalance().sort((a,b)=>a.title.localeCompare(b.title,'de'));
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
 const contribution=(r,n)=>[
  display(amount(r,'protein',n),'protein')+' Eiweiß',
  display(amount(r,'kcal',n),'kcal'),
  r.salt==null?'Salz offen':display(amount(r,'salt',n),'salt')+' Salz'
 ].join(' · ');
 // Die vier Schaltflächen filtern nur die Vorschau. Die Bilanz bleibt dabei erhalten.
 const types={breakfast:['Frühstück'],meal:['Hauptmahlzeit','Abendessen'],snack:['Snack']};
 const matches=(r,key)=>key==='all'||r.type.some(t=>types[key].includes(t));
 function preview(){
  const r=recipes.find(item=>item.id===picker.value);
  for(const b of $('shortRecipes').children)b.setAttribute('aria-pressed',String(b.value===r.id));
  $('planName').textContent=r.title;
  $('planOpen').href=site('kochbuch/'+r.id);
  $('planTime').textContent=r.time+' Min.';
  $('planPreview').textContent='Je Portion · '+contribution(r,1).replace(/ (g|kcal)\b/g,'\u00a0$1');
 }
 function filter(key){
  const previous=picker.value;
  const results=recipes.filter(r=>matches(r,key));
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
  $('planMatches').textContent=results.length+(results.length===1?' Rezept':' Rezepte');
  preview();
 }
 $('planKinds').onclick=e=>{
  const button=e.target.closest('button');
  if(button)filter(button.value);
 };
 picker.onchange=preview;
 filter('all');
 for(const button of shadow.querySelectorAll('[data-swap-go]')){
  button.onclick=()=>reveal($(button.dataset.swapGo));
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
  list.hidden=!plan.size;
  $('planJumps').hidden=!plan.size;
  $('planEmpty').hidden=!!plan.size;
  $('planFigures').hidden=$('planEstimate').hidden=!plan.size;
  const entries=[...plan.values()];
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
  if(items){
   row.querySelector('.planComponents').textContent=kind==='food'?'':describe(items,count);
   row.querySelector('.planEdit').setAttribute('aria-label',entry.name+' bearbeiten');
  }
  row.querySelector('.planRemove').setAttribute('aria-label',entry.name+' entfernen');
  entry.quantity.textContent=portions(count);
  entry.minus.disabled=count<=.5;
  entry.minus.setAttribute('aria-label',entry.name+' um eine halbe Portion verringern');
  entry.plus.setAttribute('aria-label',entry.name+' um eine halbe Portion erhöhen');
  entry.values.textContent=contribution(entry.recipe,count);
  totals();
 }
 function put(key,recipe,kind,quantity=1,items=null){
  if(plan.has(key)){
   change(plan.get(key),quantity);
  }else{
   const row=document.createElement('li');
   row.innerHTML=`${items?'<strong class="planRowTitle"></strong><p class="planComponents small"></p>':'<a class="planRowTitle"></a>'}
    <p class="planContribution small"></p>
    <div class="planControls"><div class="planSteps" ${kind==='food'?'hidden':''}>
     <button type="button">−½</button><span></span><button type="button">+½</button>
    </div>${items?'<button type="button" class="planEdit">Bearbeiten</button>':''}
    <button class="planRemove" type="button">Entfernen</button></div>`;
   if(!items)row.querySelector('a').href=recipe.href;
   const [minus,plus]=row.querySelectorAll('.planSteps button');
   const entry={recipe,kind,items,row,count:0,minus,plus,quantity:row.querySelector('.planSteps span'),values:row.querySelector('.planContribution')};
   minus.onclick=()=>change(entry,-.5);
   plus.onclick=()=>change(entry,.5);
   if(items)row.querySelector('.planEdit').onclick=()=>edit(entry);
   row.querySelector('.planRemove').onclick=()=>{
    if(editing===entry){
     editing=edited=null;
     if(mode===entry.kind)renderDraft();
    }
    const next=row.nextElementSibling||row.previousElementSibling;
    plan.delete(key);
    row.remove();
    safetyNote();
    totals();
    $('planNotice').textContent=entry.name+' entfernt.';
    (next?.querySelector('a,.planEdit')||$('planModes').querySelector('[aria-pressed=true]')).focus({preventScroll:true});
   };
   list.append(row);
   plan.set(key,entry);
   change(entry,quantity);
  }
  safetyNote();
  $('planNotice').textContent=plan.get(key).name+' hinzugefügt.';
  return true;
 }
 function add(id,adjusted,quantity=1){
  const base=recipes.find(r=>r.id===id);
  if(!base)return false;
  if(![...picker.options].some(o=>o.value===id))filter('all');
  picker.value=id;
  preview();
  const route=adjusted?.href&&hashOf(new URL(adjusted.href,location.href)).slice(1);
  const href=site(route?.startsWith('kochbuch/'+id+'/')?route:'kochbuch/'+id);
  const title=(adjusted?.title||base.title)+(adjusted?' (angepasst)':'');
  return put(adjusted?Symbol(id):id,{...(adjusted||base),href,title},'recipe',quantity);
 }
 $('planHalf').onclick=()=>add(picker.value,null,.5);
 $('planAdd').onclick=()=>add(picker.value);
 $('planNext').onclick=()=>reveal($('planModes'));
 $('planToFigures').onclick=()=>{
  $('planCount').focus({preventScroll:true});
  reveal($('planCount'));
 };
 // Entwürfe der beiden Eingabearten und übernommene Einträge sind unabhängig.
 const emptyDraft=()=>({title:'',items:[],query:''});
 const drafts={food:emptyDraft(),meal:emptyDraft()};
 let mode='recipe',editing=null,edited=null;
 const draft=()=>editing?.kind===mode?edited:drafts[mode];
 const search=$('planSearch'),hits=$('planHits'),nameField=$('planMealName'),save=$('planSave');
 const ordered=[...catalog].sort(alpha);
 const clean=s=>s.toLowerCase().replaceAll('ß','ss').normalize('NFD').replace(/\p{M}/gu,'');
 const activeItems=()=>draft().items;
 const valid=items=>items.length>0&&items.every(x=>inRange(Number(x.m),.1,20000));
 const copy=items=>items.map(({id,m})=>({id,m:Number(m)}));
 const warn=items=>items.some(({id})=>[4,5,38570].includes(id));
 const safety=document.getElementById('mealSafety').cloneNode(true);
 safety.id='planSafety';
 safety.className='small';
 $('planNotice').before(safety);
 function safetyNote(){
  safety.hidden=!(mode!=='recipe'&&warn(activeItems())||[...plan.values()].some(e=>e.items&&warn(e.items)));
 }
 function updateDraft(){
  const items=activeItems();
  const ok=valid(items);
  const pending=!!search.value.trim();
  save.disabled=!ok||pending;
  $('planUnits').hidden=!items.length;
  $('planPreviewOwn').textContent=!items.length?'':pending?'Wähle einen Treffer oder leere das Suchfeld.':ok?
   (mode==='meal'?'Für eine Portion · ':'')+contribution(balanceIngredients(items),1):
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
 function renderDraft(){
  const own=mode==='meal',items=activeItems();
  $('planNaming').hidden=!own;
  nameField.value=draft().title;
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
  save.textContent=editing?.kind===mode?'Änderungen übernehmen':own?'Mahlzeit zum Tagesplan hinzufügen':'Zum Tagesplan hinzufügen';
  $('planCancel').hidden=editing?.kind!==mode&&!items.length;
  updateDraft();
 }
 function switchMode(next){
  mode=next;
  for(const b of $('planModes').children)b.setAttribute('aria-pressed',String(b.value===mode));
  $('planBook').hidden=mode!=='recipe';
  $('planCustom').hidden=mode==='recipe';
  $('planNotice').textContent='';
  if(mode!=='recipe')renderDraft();
  else safetyNote();
 }
 $('planModes').onclick=e=>{
  const button=e.target.closest('button');
  if(button)switchMode(button.value);
 };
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
  edited={items:copy(entry.items),title:entry.recipe.title,query:''};
  switchMode(entry.kind);
  reveal($('planModes'));
 }
 function cancel(){
  if(editing?.kind===mode)editing=edited=null;
  else drafts[mode]=emptyDraft();
  renderDraft();
 }
 $('planCancel').onclick=()=>{
  const back=editing?.kind===mode&&editing.row;
  cancel();
  if(back)reveal(back);
  else search.focus();
 };
 function putMeal(items,title,kind){
  const snapshot=copy(items);
  return put(Symbol(kind),{...balanceIngredients(snapshot),title},kind,1,snapshot);
 }
 save.onclick=()=>{
  const items=activeItems();
  if(!valid(items))return;
  const title=mode==='meal'?draft().title.trim()||'Eigene Mahlzeit':find(items[0].id).n;
  if(editing?.kind===mode){
   editing.items=copy(items);
   editing.recipe={...balanceIngredients(editing.items),title};
   change(editing,0);
   $('planNotice').textContent=editing.name+' aktualisiert.';
  }else putMeal(items,title,mode);
  cancel();
  reveal($('planJumps').getClientRects().length?$('planNotice'):$('planModes'));
 };
 document.getElementById('mealPlanAdd').onclick=()=>{
  if(!valid(meal))return;
  putMeal(meal,'Eigene Mahlzeit','meal');
  visit('#einstieg/kapitel/alltag/rezeptbilanz');
  if($('planJumps').getClientRects().length)reveal($('planNotice'));
 };
 window.addEventListener('foodie-day',totals);
 totals();
 window.addPlanRecipe=add;
}
