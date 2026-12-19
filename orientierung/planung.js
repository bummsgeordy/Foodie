function initPlanung(){
 const recipes=window.cookBalance().sort((a,b)=>a.title.localeCompare(b.title,'de'));
 const picker=$('planRecipe'),list=$('planRows'),plan=new Map();
 const metrics=['protein','kcal','salt'];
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
 function preview(){
  const r=recipes[picker.selectedIndex];
  $('planPreview').textContent=r.title+' je Portion · '+contribution(r,1);
 }
 for(const r of recipes)picker.add(new Option(r.title,r.id));
 picker.onchange=preview;
 preview();

 function totals(){
  list.hidden=!plan.size;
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
   $('plan'+key[0].toUpperCase()+key.slice(1)).textContent=plan.size?display(sum,key):'–';
  }
  $('planGaps').hidden=!gap;
  const tip=$('planSaltIdea');
  tip.hidden=true;
  if(plan.size>1&&entries.every(r=>Number.isFinite(r.recipe.salt))){
   const salt=r=>r.count*r.recipe.salt;
   const main=entries.reduce((a,b)=>salt(a)>=salt(b)?a:b);
   if(salt(main)>0){
    tip.textContent='Möchtest du weniger Salz einplanen? Schau zuerst bei „'+main.name+'“ auf die Zutaten. Dieser Eintrag trägt '+display(salt(main),'salt')+' Salz bei.';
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
 function add(id,adjusted){
  const base=recipes.find(r=>r.id===id);
  if(!base)return false;
  picker.value=id;
  preview();
  // Eine spätere Änderung im Kochbuch soll frühere Portionen nicht umrechnen.
  const key=adjusted?Symbol(id):id;
  if(plan.has(key)){change(plan.get(key),1);return true}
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
   (next?.querySelector('a')||picker).focus();
  };
  list.append(row);
  plan.set(key,entry);
  change(entry,1);
  return true;
 }
 $('planAdd').onclick=()=>add(picker.value);
 window.addPlanRecipe=add;
}
