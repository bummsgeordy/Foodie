// Der Tausch ist eine Variante des Grundrezepts im aktuellen Tab.
// Prozent beziehen sich auf die Einlage, die Portionenzahl nur auf den Einkauf.
// Aus dem Link kommen ausschließlich erlaubte Anteile, nie freie Zutatenlisten.
const swapRecipes={0:'spaghetti-soja',1:'gurkenbrot',3:'curry-tofu'};
const recipeById=id=>recipes.find(r=>r.id===id);
function swapDish(index,percent){
 if(!Object.hasOwn(swapRecipes,index)||!Number.isInteger(percent)||percent%5||percent<0||percent>100)return;
 const share=percent/100;
 if(index===0&&(!share||share===1))return recipeById(share?'spaghetti-soja':'spaghetti-rind');
 const data=window.foodSwapData(index,share);
 const mixed=share>0&&share<1;
 const base=index===3&&!share?'curry-haehnchen':swapRecipes[index];
 const r=clone(recipeById(base)),nodes=r.nodes;
 const additions=data.changed.map(([id,m])=>[String(id),m,({
  38236:'Sojagranulat, trocken',41981:'Rinderhack',38867:'Hähnchenbrust, roh',
  37935:'Naturtofu',38277:'Gouda',43318:'Hummus'
 })[id]]);
 const main={0:'Hack',1:'Gouda',3:'Hähnchen'}[index];
 const label=percent===50?'Halb so viel '+main:percent===0?'Ohne Tausch':percent===100?'Ganz getauscht':percent+' % getauscht';
 r.blend={index,percent,label,slug:data.slug};
 r.summary=label+' · '+additions.map(([id,m,n])=>fmt(m,2)+' g '+n).join(' und ')+' je Portion. Bild des Grundrezepts.';
 r.idea='';r.note='Die Mengen stammen aus deinem Tausch. Mit der Portionenzahl änderst du die Einkaufsliste für das ganze Gericht.';
 if(index===1){
  nodes[2].add=additions;
  const topping=mixed?'Gouda und Hummus':share?'Hummus':'Gouda';
  r.name='Gurkenbrot mit '+topping;
  if(!share)r.photo=r.photos['38277'];
  r.allergens='Roggen'+(share<1?', Milch':'')+(share?', je nach Hummus Sesam':'');
  nodes[2].title='Belag vorbereiten';
  nodes[2].short=nodes[2].text=topping+' abwiegen.'+(share?' Hummus glatt rühren.':'');
  nodes[5].short=nodes[5].text=(mixed?'Einen Teil des Brots mit Hummus bestreichen, den anderen mit Gouda belegen.':share?'Brot mit Hummus bestreichen.':'Gouda auf das Brot legen.')+' Gurkenscheiben erst vor dem Servieren auflegen.';
 }else{
  nodes[1].add.splice(0,1,...additions);
  if(mixed){
   // Nacheinander braten, erst dann zusammenführen. Der Kochmodus
   // übernimmt die Hinweise beider Grundrezepte zur sicheren Zubereitung.
   const curry=index===3,meat=recipeById(curry?'curry-haehnchen':'spaghetti-rind');
   const extra=curry?12:14;
   r.name=curry?'Tomaten-Spinat-Curry mit Hähnchen und Tofu':'Spaghetti Bolognese mit Hack und Soja';
   r.time+=extra;r.active+=extra;
   r.blend.durations=[...recipeDurations[base]];
   r.blend.durations[1]+=extra;
   nodes[1].title=curry?'Tofu und Hähnchen braten':'Soja rösten und Hack braten';
   nodes[1].text='Das Öl zum Braten aufteilen. '+nodes[1].text+' '+meat.nodes[1].text;
   nodes[1].short=curry?'Tofu zuerst braten. Geflügel getrennt vorbereiten und vollständig durchgaren.':'Soja quellen lassen und rösten. Hack separat vollständig durchgaren.';
   delete nodes[1].timer;
   for(const node of nodes.slice(2))if(!curry||node.key!=='side')node.minute+=extra;
   nodes[4].text=curry?nodes[4].text+' Gegarte Hähnchenwürfel unterheben und alles noch einmal erhitzen.':
    nodes[4].text.replace('Geröstetes Granulat','Geröstetes Granulat und durchgegartes Hack');
   if(curry)nodes[4].short='Spinat garen. Tofu und gegartes Hähnchen in der Sauce erhitzen.';
   r.evidence.note=curry?
    'Für diese Mischung verwenden wir die Sauce des Foodie-Currys und insgesamt 120 g Hähnchen und Tofu je Portion. Die Zeiten sind für das Braten nacheinander geschätzt.':
    'Für diese Mischung kombinieren wir die beiden Foodie-Rezepte mit Rinderhack und trocken gewogenem Sojagranulat. Die Zeiten sind für das Braten nacheinander geschätzt.';
   const refs=[...(r.evidence.refs||[]),...(meat.evidence.refs||[])];
   r.evidence.refs=[...new Map(refs.map(ref=>[ref.url,ref])).values()];
  }else if(index===3)r.name+=' · 120 g '+(share?'Tofu':'Hähnchen');
 }
 return r;
}
// Nur die Einlage austauschen. Beilagen, ihre Mengen und das Bratöl gehören
// zur gewählten Portion und bleiben auch beim Wechsel im Tagesplan erhalten.
function planAlternatives(base,nodes,add){
 const {index,percent,label}=base.blend;
 const at=index===1?2:1,proteinIds=new Set(base.nodes[at].add.slice(0,percent===0||percent===100?1:2).map(([id])=>id));
 const labels=index===0?['Rinderhack','Sojagranulat']:index===1?['Gouda','Hummus']:['Hähnchen','Tofu'];
 add(base,nodes,percent===0?labels[0]:percent===100?labels[1]:label);
 for(const [i,pct] of [0,100].entries()){
  if(percent===pct)continue;
  const r=swapDish(index,pct);
  const items=clone(nodes);
  items[at].add=[r.nodes[at].add[0],...items[at].add.filter(([id])=>!proteinIds.has(id))];
  add(r,instructions(items,'',r).nodes,labels[i]);
 }
}
const ingredientsOf=list=>JSON.stringify(list.map(n=>n.add.map(([id,m])=>[id,m])));
function blendKey(r){
 return '#kochbuch/'+r.id+recipePart('anteil',r.blend.percent);
}
function swapRoute(r,count){
 return (r.blend?blendKey(r):['#kochbuch',r.id,'portionen'].join('/'))+'/'+count;
}
// Bedarfsdaten und Plan bleiben von der zuletzt besuchten Variante getrennt.
// Hier werden nur eine flüchtige Vorschau und die letzte Vergleichswahl gehalten.
let recentRecipe=null,comparisonRecipe=null;
function selectionOf(r,nodes,count,route,prices={}){
 const copy=nodes===r.nodes?nodes:clone(nodes);
 const group=planGroup(r,copy,false,count,prices);
 const g=proteinGroup(r),choice=g?pick(copy,g):null;
 const option=group.options.find(o=>o.id===r.id&&o.ingredientChoice===choice);
 const standard=!r.blend&&catalogVersions(r).find(v=>v.shown===choice);
 const signature=ingredientsOf(copy);
 const preset=!!standard&&ingredientsOf(standard.nodes)===signature;
 return {...option,href:urlOf(route||option.key).href,group,preset,signature,
  count,blend:r.blend,dish:r};
}
window.lastKitchenChoice=()=>recentRecipe;
window.rememberMeal=(rows,count)=>{
 const matched=window.kitchenMatch(rows,count);
 comparisonRecipe=recentRecipe=matched;
};
window.rememberComparison=option=>{
 const r=recipeById(option.id),g=proteinGroup(r);
 const nodes=g&&option.ingredientChoice!==pick(r.nodes,g)?withChoice(r.nodes,g,option.ingredientChoice,r):r.nodes;
 comparisonRecipe=recentRecipe=selectionOf(r,nodes,defaultServings);
};
window.swapMinutes=(i,t)=>swapDish(i,Math.round(t*100))?.time;
window.cookSwap=(i,t,count)=>{
 const r=swapDish(i,Math.round(t*100));
 if(!r){comparisonRecipe=recentRecipe=null;return null}
 const route=swapRoute(r,count);
 comparisonRecipe=recentRecipe=selectionOf(r,r.nodes,count,route);
 return recentRecipe;
};

// Nur bei gleichen Zutaten UND gleichen Mengen das Rezept anbieten.
// Die anderen Ideen bleiben eigenständige Mahlzeiten im Plan.
const mealKey=rows=>rows.map(([id,m])=>id+':'+m).sort().join(',');
window.kitchenMatch=(rows,count=defaultServings)=>{
 const key=mealKey(rows);
 const r=recipes.find(item=>mealKey(item.nodes.flatMap(n=>n.add))===key);
 return r?selectionOf(r,r.nodes,count,count!==defaultServings?swapRoute(r,count):undefined):null;
};
