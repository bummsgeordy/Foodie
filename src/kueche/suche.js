// Dieselben Daten für die statische Leseansicht und für Navigation im Tab.
// Einträge nur zum sichtbaren Grundrezept, ohne persönliche Änderungen.
const recipeUrl=id=>new URL(recipePaths[id],publicURL).href;
const dishImage=r=>r.photo||{file:'gericht.svg',width:1200,height:900,alt:'Illustration · '+r.name};
function dishPicture(r){
 const {file,width,height,alt}=dishImage(r);
 return `<img class="art" src="${safe(new URL(recipePaths[r.id]+file,homeURL).href)}" width="${width}" height="${height}" alt="${safe(alt)}" loading="lazy">`;
}
function structured(data){
 let script=document.getElementById('foodieSchema');
 if(!data){script?.remove();return}
 if(!script){
  script=document.createElement('script');
  script.id='foodieSchema';
  script.type='application/ld+json';
  document.head.append(script);
 }
 script.textContent=JSON.stringify({'@context':'https://schema.org',...data}).replaceAll('<','\\u003c');
}
function listMetadata(){
 const cards=[...$('list').querySelectorAll('a[data-recipe]')];
 structured(cards.length?{
  '@type':'ItemList',name:'Rezepte',numberOfItems:cards.length,
  itemListElement:cards.map((a,i)=>({'@type':'ListItem',position:i+1,url:recipeUrl(a.dataset.recipe)}))
 }:null);
}
function recipeMetadata(){
 const url=recipeUrl(dish.id);
 const nutrition={'@type':'NutritionInformation'};
 const fields={kcal:'calories',protein:'proteinContent',carbs:'carbohydrateContent',fat:'fatContent',
  sat:'saturatedFatContent',sugar:'sugarContent',fiber:'fiberContent'};
 for(const [key,property] of Object.entries(fields)){
  const {display,incomplete}=current(key);
  // Teilwerte und Angaben wie „< 0,1 g“ sind keine gemessenen Einzelwerte.
  if(!incomplete&&/^\d/.test(display))nutrition[property]=display.replaceAll('.','').replace(',','.');
 }
 const entry={
  '@type':'Recipe',url,name:dish.name,inLanguage:'de',image:url+dishImage(dish).file,
  description:dish.summary,author:{'@type':'Organization',name:'Foodie',url:publicURL},
  recipeCategory:dish.type,totalTime:'PT'+dish.time+'M',recipeYield:serves,
  recipeIngredient:ingredientGroups().flatMap(g=>Array.from(g.parts.values(),p=>
   ingredientQty(p).replaceAll('\u00a0',' ')+' '+p.name)),
  recipeInstructions:stepOrder.map(i=>({'@type':'HowToStep',name:recipe[i].title,text:stepInstruction(recipe[i])})),
  nutrition
 };
 if(dish.evidence.url)entry.isBasedOn=dish.evidence.url;
 structured(entry);
}
