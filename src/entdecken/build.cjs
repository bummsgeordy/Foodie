// Statische Seite mit eigener Bedienung. Kein Zugriff auf die Bedarfsdaten der Erwachsenen.
const assert=require('node:assert/strict');

function klimavergleich(recipes,paths,env){
 // Gramm je Portion aus dem Kochbuch. Nur die jeweils gewählte Einlage vergleichen.
 const varianten=[
  ['spaghetti-linsen',38575,'Linsen, trocken','Linsen &amp; Gouda','Die Linsen kochst du weich. Zum Schluss kommt Gouda über die Nudeln.'],
  ['spaghetti-soja',38236,'Sojagranulat, trocken','Sojagranulat','Lass das Granulat in heißem Wasser quellen. Danach könnt ihr es zusammen anbraten.'],
  ['spaghetti-rind',41981,'Rinderhack, roh','Rinderhack','Bratet das Hackfleisch gemeinsam in einer eigenen Pfanne vollständig durch.']
 ].map(([id,food,label,name,tip])=>{
  const recipe=recipes.find(r=>r.id===id);
  assert(recipe && recipe.family==='spaghetti' && paths[id],id);
  const grams=recipe.nodes.flatMap(n=>n.add).reduce((sum,[key,g])=>Number(key)===food?sum+g:sum,0)*2;
  const entry=env.lookup(food);
  assert.equal(entry?.status,'matched',label);
  const value=env.portion(food,grams)*1000;
  assert(grams>0 && Number.isFinite(value) && value>0,label);
  return {label,name,tip,grams,value,path:paths[id],photo:recipe.photo.preview,alt:recipe.photo.alt,year:entry.year};
 });
 const max=Math.max(...varianten.map(v=>v.value));
 assert(varianten.every(v=>v.year===varianten[0].year));
 const rounded=n=>Number(n.toPrecision(2)).toLocaleString('de-DE');
 return `<figure class="sosse">
 <figcaption><b>Eine Nudelsoße für zwei</b>Wie viele Treibhausgase entstehen allein für die Linsen, das Soja oder das Hackfleisch?</figcaption>
 <p>Je kürzer der Balken, desto weniger Treibhausgase. <strong>Tippe auf eine Zutat und schau dir das Gericht an.</strong></p>
 <div role="group" aria-label="Zutat für die Bolognese auswählen">
 ${varianten.map((v,i)=>`<button type="button" class="balken" aria-pressed="${i===0}" aria-controls="gericht-${i}" data-sosse="${i}"><span>${v.grams} g ${v.label}</span><b>≈ ${rounded(v.value)} g CO₂e</b><i aria-hidden="true" style="--anteil:${(v.value/max*100).toFixed(2)}%"></i></button>`).join('')}
 </div>
 <div id="varianten" aria-live="polite">
 ${varianten.map((v,i)=>`<div id="gericht-${i}" class="gericht"${i?' hidden':''}>
 <img src="./${v.path}${v.photo}" alt="${v.alt.replaceAll('&','&amp;').replaceAll('"','&quot;')}" width="96" height="96" loading="lazy">
 <div><b>${v.name}</b><p>${v.tip}</p><a class="more" href="./${v.path}" aria-label="Zum ganzen Rezept mit ${v.name}">Zum ganzen Rezept <svg class="icon" aria-hidden="true"><use href="#pfeil"/></svg></a></div></div>`).join('')}
 </div>
 <small>CO₂e bedeutet „CO₂ oder andere Gase mit derselben Klimawirkung“. So können wir sie vergleichen. Das sind grobe Schätzungen bis zur Ladenkasse, ohne Nudeln, weitere Zutaten und Kochen. <a href="./quellen.html">Foodie mit Materia</a> · ifeu, Deutschland ${varianten[0].year}</small></figure>`;
}

module.exports=function entdecken({read,env,withBooks,recipes,recipePaths}){
 const source=name=>read('src/entdecken/'+name);
 const parts=require('./bausteine.cjs');
 const text=source('seite.in')
  .replace('<!-- Gruppen -->',parts.groups)
  .replace('<!-- Klima -->',()=>source('klima.in'))
  .replace('<!-- Wege -->',()=>source('wege.in'))
  .replace('<!-- Tiere -->',()=>source('tiere.in'))
  .replace('<!-- Alltag -->',()=>source('alltag.in'))
  .replace('<!-- Spiele -->',()=>source('spiele.in'))
  .replace(/@@icon\(([a-zA-Z]+)\)/g,'<svg class="icon" aria-hidden="true"><use href="#$1"/></svg>');
 assert.equal(text.split('<!-- Klima aus Materia -->').length,2);
 const body=withBooks(text.replace('<!-- Klima aus Materia -->',()=>klimavergleich(recipes,recipePaths,env)));
 const foods=Object.values(require('./lebensmittel.cjs'));
 const foodList=foods.map(({id,img,name,group,pack})=>pack?[id,img,name,group,pack]:[id,img,name,group]);
 const facts=Object.fromEntries(foods.map(({id,info})=>[id,info]));
 const games=require('./spielideen.cjs');
 const atlas=Object.fromEntries(require('./gruppen.cjs').map(({id,selection,sections})=>[id,{
  selection,sections:sections.map(({title,notice,items})=>({title,notice,items:items.map(({pic,name,fact,tip,alias})=>({pic,name,fact,tip:tip||undefined,alias:alias||undefined}))}))
 }]));
 const catalog={atlas,ideas:require('./ideen.cjs'),journeys:require('./reise.cjs'),boxPlans:require('./boxideen.cjs'),facts,...games};
 const extra='window.FoodieIdeen='+JSON.stringify(catalog)+';\n';
 // Auch bei blockiertem Zusatzkatalog sind alle Lesetexte und die wesentlichen
 // Funktionen ohne weitere Skripte vorhanden. Keine persönlichen Daten im Katalog.
 const minimal={ideas:catalog.ideas.filter((_,i)=>i%16===0),journeys:[catalog.journeys[0]],boxPlans:{},facts:{},
  matches:games.matches.slice(0,12).map(([id])=>[id]),
  gardenCrops:Object.fromEntries(Object.entries(games.gardenCrops).map(([k,list])=>[k,list.slice(0,2)]))};
 const data='const foodList='+JSON.stringify(foodList)+';\n'+
  'const {ideas,journeys,boxPlans,facts,gardenCrops,matches}=window.FoodieIdeen||'+JSON.stringify(minimal)+';\n';
 const codeParts=['gemeinsam','speisen','geschmack','box','tafeln','hunger','spiele','zusammen','wissen','reise','wege'];
 const script='(()=>{\n"use strict";\n'+data+codeParts.map(name=>source(name+'.js')).join('\n')+'\n})();';
 const {code}=require('terser').minify_sync(script,{ecma:2022,compress:true,format:{comments:false}});
 new Function(code);
 const css=['design','wege','werkzeuge','spiele','entdecken'].map(name=>source(name+'.css')).join('\n').trimEnd()+'\n'+parts.css+
  '.landschaft{background:url("data:image/svg+xml;base64,'+Buffer.from(source('garten.svg')).toString('base64')+'") center/100% 100% no-repeat}\n';
 return {body,code,css,extra};
};
