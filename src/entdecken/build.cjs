// Statische Seite mit eigener Bedienung. Keine Bedarfsdaten und keine gespeicherten Profile.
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
 <small>CO₂e macht die Klimawirkung verschiedener Gase vergleichbar. Das sind grobe Schätzungen bis zur Ladenkasse, ohne Nudeln, weitere Zutaten und Kochen. <a href="./quellen.html">Foodie mit Materia</a> · ifeu, Deutschland ${varianten[0].year}</small></figure>`;
}

module.exports=function entdecken({read,env,withBooks,recipes,recipePaths}){
 const text=read('src/entdecken/seite.in');
 assert.equal(text.split('<!-- Klima aus Materia -->').length,2);
 const body=withBooks(text.replace('<!-- Klima aus Materia -->',()=>klimavergleich(recipes,recipePaths,env)));
 const code=read('src/entdecken/box.js');
 new Function(code);
 return {body,code,css:read('src/entdecken/design.css')};
};
