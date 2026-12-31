// Im Normalfall gibt die Zeitplankarte die Gruppe vor. Gehören mehrere
// Arbeitsschritte zu einem Bestandteil, bleiben ihre Zutaten zusammen.
const ingredientSections={
 zucchini:[['Gemüse',0],['Kerne und Croûtons',1],['Suppenbasis',2,4],['Zum Verfeinern',3,5]],
 ramen:[['Tofu und Gemüse',0,3],['Pilzbrühe',1]],
 rotkohl:[['Kartoffelstampf',1,4]],
 rauchtofu:[['Tofu und Marinade',0,3]],
 blech:[['Gurkendip',1,2]],
 snack:[['Curry-Dip',1,2]],
 burger:[['Bratling',1,4]],
 spaghetti:[['Tomatensauce',2]],
 knuspertofu:[['Tofustifte und Panade',0,3],['Apfel-Rotkohl-Salat',1,4],['Ingwerjoghurt',2]],
 backkartoffel:[['Tomaten-Mais-Salsa',1,4]],
 linsenpaprika:[['Brotsalat',0,3],['Linsenfüllung',2]]
};
function ingredientGroups(){
 const groups=new Map();
 const rules=ingredientSections[dish.family||dish.id]||[];
 for(const i of stepOrder){
  const n=recipe[i];
  if(!n.add.length)continue;
  const [title,first]=rules.find(([, ...steps])=>steps.includes(i))||[n.title,i];
  if(!groups.has(first))groups.set(first,{title,icon:recipe[first].icon,parts:new Map()});
  const group=groups.get(first);
  for(const row of n.add){
   const [id,amount]=row;
   if(!group.parts.has(id))group.parts.set(id,{id,key:first+'-'+id,name:titleOf(row),amount:0,title});
   group.parts.get(id).amount+=amount;
  }
 }
 return [...groups.values()];
}
const ingredientQty=part=>displayQty([part.id,part.amount]);
const ingredientChecked=part=>session.checked.get(part.key)===ingredientQty(part);
function ingredientRow(parts){
 const {id,name}=parts[0];
 const amount=parts.reduce((sum,p)=>sum+p.amount,0),total=displayQty([id,amount]);
 const cost=session.shopping?`<small class="kbLineCost">${safe(label(contribution([id,amount*serves],'price'),'price'))}${overrides[id]!=null?' · eigener Rezeptpreis':''}</small>`:'';
 const split=parts.length<2?'':`<small><strong data-left hidden></strong>${parts.map(p=>ingredientQty(p)+' · '+safe(p.title)).join('<br>')}</small>`;
 return `<li><label><input type="checkbox" data-food="${id}" value="${total}">
   <span>${safe(name)}</span> <b>${total}</b>${split}${cost}</label></li>`;
}
const partLookup=new WeakMap();
function drawIngredients(){
 const groups=ingredientGroups(),byFood=new Map(),valid=new Set();
 const root=$('ingredients'),shopping=session.shopping;
 for(const group of groups)for(const part of group.parts.values()){
  if(!byFood.has(part.id))byFood.set(part.id,[]);
  byFood.get(part.id).push(part);
  if(ingredientChecked(part))valid.add(part.key);
 }
 for(const key of session.checked.keys())if(!valid.has(key))session.checked.delete(key);
 $('ingredientsTitle').textContent='Zutaten für '+portions();
 $('ingredientHint').textContent=shopping?'Hake ab, was du schon hast. Die Preise beziehen sich auf die verwendete Menge. Ganze Packungen können mehr kosten.':
  'Hake die Mengen für jeden Teil des Rezepts ab. Die Einkaufsliste zählt gleiche Zutaten zusammen.';
 for(const b of $('ingredientMode').children)b.setAttribute('aria-pressed',String(shopping===(b.dataset.ingredients==='shopping')));
 const bill=$('shoppingBill');
 bill.hidden=!shopping;
 if(shopping){
  const costs=current('price');
  bill.innerHTML=costs.incomplete?'<strong>Gesamtpreis offen</strong> '+safe(explainGaps(costs)):
   `<span>Für ${portions()} <b>${safe(label(costs.value*serves,'price'))}</b></span><span>Je Portion <b>${safe(costs.display)}</b></span>`;
  bill.innerHTML+='<button type="button" class="link" aria-haspopup="dialog">Preise anpassen</button>';
  bill.querySelector('button').onclick=()=>editAmounts(null,true);
 }
 const rows=[];
 function render(parts){rows.push(parts);return ingredientRow(parts)}
 root.innerHTML=shopping?`<ul class="kbTotals">${[...byFood.values()].map(render).join('')}</ul>`:
  groups.map(g=>`<section class="kbIngredientGroup"><h3>${art(g.icon)}${safe(g.title)}</h3>
   <ul>${[...g.parts.values()].map(p=>render([p])).join('')}</ul></section>`).join('');
 root.querySelectorAll('input').forEach((box,i)=>partLookup.set(box,rows[i]));
 updateShopping();
}
function updateShopping(){
 const items=[...$('ingredients').querySelectorAll('input')];
 let open=0;
 for(const box of items){
  const parts=partLookup.get(box);
  const missing=parts.filter(p=>!ingredientChecked(p));
  box.checked=!missing.length;
  box.indeterminate=missing.length>0&&missing.length<parts.length;
  const left=box.closest('li').querySelector('[data-left]');
  if(left){
   left.hidden=!box.indeterminate;
   left.textContent=box.indeterminate?'Noch '+displayQty([parts[0].id,missing.reduce((sum,p)=>sum+p.amount,0)])+' offen':'';
  }
  if(!box.checked)open++;
  box.closest('li').hidden=session.onlyOpen&&box.checked;
 }
 for(const group of $('ingredients').querySelectorAll('.kbIngredientGroup'))group.hidden=!group.querySelector('li:not([hidden])');
 $('openCount').textContent=open?open+' von '+items.length+' noch offen':'Alle Zutaten abgehakt';
 $('onlyOpen').setAttribute('aria-pressed',String(session.onlyOpen));
}
$('ingredientMode').onclick=({target})=>{
 if(!target.dataset.ingredients)return;
 session.shopping=target.dataset.ingredients==='shopping';
 drawIngredients();
};
$('onlyOpen').onclick=()=>{
 session.onlyOpen=!session.onlyOpen;
 updateShopping();
};
$('ingredients').onchange=({target:box})=>{
 const refocus=session.onlyOpen&&document.activeElement===box;
 const visible=()=>$('ingredients').querySelectorAll('li:not([hidden]) input');
 const index=refocus?[...visible()].indexOf(box):0;
 for(const part of partLookup.get(box)){
  if(box.checked)session.checked.set(part.key,ingredientQty(part));else session.checked.delete(part.key);
 }
 updateShopping();
 if(refocus){
  const remaining=visible();
  (remaining[index]||remaining[index-1]||$('onlyOpen')).focus({preventScroll:true});
 }
};
