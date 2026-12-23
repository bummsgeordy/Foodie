function initPlanung(){
 const recipes=window.cookBalance().sort((a,b)=>a.title.localeCompare(b.title,'de'));
 const picker=$('planRecipe'),list=$('planRows'),plan=new Map();
 const metrics=['kcal','protein','salt'];
 const display=(value,key)=>{
  if(!Number.isFinite(value))return 'offen';
  const places={protein:1,kcal:0,salt:2}[key];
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

 function showMetric(key,sum,ref,day){
  const field=$('plan'+key[0].toUpperCase()+key.slice(1));
  const row=field.parentNode,share=row.querySelector('strong'),track=row.querySelector('i'),label=row.querySelector('small');
  field.textContent=plan.size?display(sum,key):'–';
  const {lo,hi,source}=ref||{};
  const complete=plan.size&&Number.isFinite(sum)&&Number.isFinite(lo)&&Number.isFinite(hi)&&lo>0&&hi>=lo;
  const percent=complete?window.foodieDay.percent(sum,ref):'';
  if(key==='protein'){
   const alternative=window.foodieDay.proteinPlan(),panel=$('planAuthor');
   const personal=day?.choice==='author';
   row.classList.toggle('usesAuthor',personal);
   panel.classList.toggle('usesDge',personal);
   panel.hidden=!complete||!alternative;
   if(!panel.hidden){
    panel.querySelector('span').textContent=personal?'Eiweiß · DGE-Empfehlung':'Eiweiß · Richtwert des Autors';
    panel.querySelector('strong').textContent=window.foodieDay.percent(sum,alternative);
    panel.querySelector('i').style.setProperty('--authorShare',Math.min(100,100*sum/alternative.lo)+'%');
    panel.querySelector('small').textContent='von '+display(alternative.lo,key)+(personal?' · 0,8 g/kg':' · 1,2 g/kg nach US-Leitlinien');
   }
  }
  share.textContent=percent;
  track.hidden=!percent;
  label.hidden=!percent;
  if(!percent){
   track.removeAttribute('style');
   label.textContent='';
   return;
  }
  // Bei einer Spanne gehört der kleinere Prozentwert zum höheren Bezugswert.
  const fill=n=>Math.min(100,100*sum/n)+'%';
  track.style.setProperty('--planLow',fill(hi));
  track.style.setProperty('--planHigh',fill(lo));
  const basis=(key==='salt'?'bis ':'von ')+(lo===hi?display(hi,key):display(lo,key)+' bis '+display(hi,key));
  const scope=key==='kcal'&&day.scope==='Alltag ohne Training'?day.scope:'';
  label.textContent=[basis,source,scope,key==='salt'?'Du musst die Grenze nicht ausschöpfen.':''].filter(Boolean).join(' · ');
 }
 function totals(){
  const day=window.foodieDay?.get();
  const refs=day?.valid?window.foodieDay.references():null;
  $('planSource').textContent=!day?.valid?'Für diese Angaben bleibt der Tagesvergleich offen.':
   day.example?'Vergleich mit dem Beispielprofil':'Vergleich mit deinen Tageswerten';
  list.hidden=!plan.size;
  $('planEmpty').hidden=!!plan.size;
  $('planFigures').hidden=$('planEstimate').hidden=!plan.size;
  const entries=[...plan.values()];
  const count=entries.reduce((n,r)=>n+r.count,0);
  $('planCount').textContent=count?'Dein Plan · '+portions(count):'Dein Plan ist leer';
  let gap=false;
  for(const key of metrics){
   let sum=0;
   for(const {recipe,count} of entries){
    const part=amount(recipe,key,count);
    if(part===null){gap=true;sum=null;break}
    sum+=part;
   }
   showMetric(key,sum,refs?.[key],day);
  }
  const gaps=$('planGaps');
  gaps.hidden=!gap;
  if(gap){
   const parts=entries.map(({recipe,count})=>amount(recipe,'salt',count)??amount(recipe,'saltPart',count)).filter(Number.isFinite);
   const notes=[...new Set(entries.map(({recipe})=>recipe.saltNote).filter(Boolean))];
   gaps.textContent=notes.length?notes.join(' ')+(parts.length?' Teilsumme der bekannten Salzbeiträge · '+display(parts.reduce((a,b)=>a+b,0),'salt')+'.':''):'Bei „offen“ fehlt eine Angabe in mindestens einem Rezept.';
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
 window.addEventListener('foodie-day',totals);
 totals();
 window.addPlanRecipe=add;
}
