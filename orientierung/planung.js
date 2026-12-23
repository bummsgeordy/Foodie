function initPlanung(){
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
  display(amount(r,'salt',n),'salt')+' Salz'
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
  $('planToFigures').hidden=plan.size<2;
  $('planEmpty').hidden=!!plan.size;
  $('planFigures').hidden=$('planEstimate').hidden=!plan.size;
  const entries=[...plan.values()];
  const count=entries.reduce((n,r)=>n+r.count,0);
  $('planCount').textContent=count?'Dein Plan · '+portions(count):'Dein Plan ist leer';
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
   gaps.textContent=notes.length?notes.join(' ')+(salt.part!==null?' Teilsumme der bekannten Salzbeiträge · '+display(salt.part,'salt')+'.':''):'Bei „offen“ fehlt eine Angabe in mindestens einem Rezept.';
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
 function change(entry,n){
  entry.count+=n;
  entry.quantity.textContent=portions(entry.count);
  entry.minus.disabled=entry.count<=.5;
  entry.values.textContent=contribution(entry.recipe,entry.count);
  totals();
 }
 function add(id,adjusted,quantity=1){
  const base=recipes.find(r=>r.id===id);
  if(!base)return false;
  if(![...picker.options].some(o=>o.value===id))filter('all');
  picker.value=id;
  preview();
  // Eine spätere Änderung im Kochbuch soll frühere Portionen nicht umrechnen.
  const key=adjusted?Symbol(id):id;
  if(plan.has(key)){change(plan.get(key),quantity);return true}
  const recipe=adjusted?{...adjusted}:base;
  const name=(adjusted?.title||base.title)+(adjusted?' (angepasst)':'');
  const row=document.createElement('li');
  row.innerHTML=`<a class="planRowTitle"></a><p class="small"></p>
   <div class="planControls"><div class="planSteps">
    <button type="button">−½</button><span></span><button type="button">+½</button>
   </div><button class="planRemove" type="button">Entfernen</button></div>`;
  const link=row.querySelector('a');
  link.textContent=name;
  const route=adjusted?.href&&hashOf(new URL(adjusted.href,location.href)).slice(1);
  link.href=site(route?.startsWith('kochbuch/'+id+'/')?route:'kochbuch/'+id);
  const [minus,plus,remove]=row.querySelectorAll('button');
  const entry={recipe,name,count:0,minus,quantity:row.querySelector('span'),values:row.querySelector('p')};
  minus.setAttribute('aria-label',name+' um eine halbe Portion verringern');
  plus.setAttribute('aria-label',name+' um eine halbe Portion erhöhen');
  remove.setAttribute('aria-label',name+' entfernen');
  minus.onclick=()=>change(entry,-.5);
  plus.onclick=()=>change(entry,.5);
  remove.onclick=()=>{
   const next=row.nextElementSibling||row.previousElementSibling;
   plan.delete(key);
   row.remove();
   totals();
   (next?.querySelector('a')||$('shortRecipes').querySelector('[aria-pressed=true]')||picker).focus();
  };
  list.append(row);
  plan.set(key,entry);
  change(entry,quantity);
  return true;
 }
 $('planHalf').onclick=()=>add(picker.value,null,.5);
 $('planAdd').onclick=()=>add(picker.value);
 $('planToFigures').onclick=()=>{
  $('planCount').focus({preventScroll:true});
  reveal($('planCount'));
 };
 window.addEventListener('foodie-day',totals);
 totals();
 window.addPlanRecipe=add;
}
