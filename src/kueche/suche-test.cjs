// Prüft die tatsächlich veröffentlichte Leseansicht, ohne App oder Netzwerk.
const fs=require('node:fs'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom');
const {recipes}=require('./build.cjs');
const paths=require('./adressen.json');
const read=f=>fs.readFileSync(f,'utf8');
const root=(process.env.FOODIE_URL||'https://'+read('CNAME').trim()).replace(/\/?$/,'/');
const text=e=>e.textContent.replace(/\s+/g,' ').trim();
const getData=doc=>{
 const nodes=doc.querySelectorAll('head script[type="application/ld+json"]');
 assert.equal(nodes.length,1,doc.URL);
 const obj=JSON.parse(nodes[0].textContent);
 assert.equal(obj['@context'],'https://schema.org');
 return obj;
};
const list=require('../../wege.json').kochbuch;
const index=new JSDOM(read(list),{url:root+list}).window;
const catalog=getData(index.document);
assert.equal(catalog['@type'],'ItemList');
assert.equal(catalog.numberOfItems,recipes.length);
assert.deepEqual(catalog.itemListElement,[...index.document.querySelectorAll('#kb-list a[data-recipe]')].map((a,i)=>({
 '@type':'ListItem',position:i+1,url:a.href
})));
assert.deepEqual(new Set(catalog.itemListElement.map(i=>i.url)),new Set(Object.values(paths).map(p=>root+p)));
for(const a of index.document.querySelectorAll('a.kbCard')){
 const img=a.querySelector('img');
 assert.equal(img.src,a.href+'vorschau.webp');
 assert.equal(img.getAttribute('loading'),'lazy');
}
assert.equal(index.document.querySelectorAll('.kbCard').length,25);
assert.equal(index.document.querySelectorAll('.kbFamily').length,5);
index.close();
const names=new Set(),titles=new Set(),pictures=new Set();
for(const r of recipes){
 const path=paths[r.id],url=root+path,raw=read(path+'index.html');
 const w=new JSDOM(raw,{url}).window,d=w.document;
 const node=s=>d.querySelector(s),all=s=>[...d.querySelectorAll(s)];
 const recipe=getData(d);
 assert.equal(recipe['@type'],'Recipe');
 assert.equal(recipe.url,url);
 assert.equal(node('link[rel=canonical]').href,url);
 assert.equal(node('meta[property="og:url"]').content,url);
 assert.equal(all('h1').length,1,r.id);
 assert.equal(text(node('h1')),r.name);
 assert.equal(recipe.name,r.name);
 assert.equal(recipe.description,text(node('#kb-intro span')));
 assert.equal(recipe.description,node('meta[name=description]').content);
 assert.equal(recipe.description,node('meta[property="og:description"]').content);
 if(r.family){
  assert.equal(node('#kb-proteins [aria-current=page]').href,url);
  assert.deepEqual(new Set([...d.querySelectorAll('#kb-proteins a')].map(a=>a.href)),new Set(recipes.filter(v=>v.family===r.family).map(v=>root+paths[v.id])));
 }
 const file=r.photo?.file||'gericht.svg';
 assert.equal(recipe.image,url+file);
 assert.equal(node('#kb-intro img').src,recipe.image);
 assert.equal(node('meta[property="og:image"]').content,recipe.image);
 const image=r.photo?fs.readFileSync(path+file):read(path+file);
 if(r.photo){
  assert.equal(image.toString('ascii',8,12),'WEBP');
  assert.equal(node('#kb-intro img').alt,r.photo.alt);
  assert.equal(node('meta[property="og:image:type"]').content,'image/webp');
 }else{
 const pic=new JSDOM(image,{contentType:'image/svg+xml'}).window,svg=pic.document.documentElement;
 assert.equal(svg.localName,'svg');
 assert(+svg.getAttribute('width')*+svg.getAttribute('height')>=50000);
 assert(!svg.querySelector('script,foreignObject,image'));
 pic.close();
 }
 assert.equal(recipe.totalTime,'PT'+r.time+'M');
 assert.equal(recipe.recipeYield,2);
 assert(text(node('#kb-textInfo')).includes(r.time+' Min.'),r.id);
 assert(text(node('#kb-ingredientsTitle')).includes(recipe.recipeYield+' Portionen'));
 const ingredients=all('#kb-ingredients li').map(el=>text(el.querySelector('b'))+' '+text(el.querySelector('span')));
 assert(ingredients.length);
 assert.deepEqual(recipe.recipeIngredient,ingredients,r.id);
 assert.equal(recipe.recipeInstructions.length,r.nodes.length);
 assert.deepEqual(recipe.recipeInstructions,all('#kb-directions li').map(el=>({
  '@type':'HowToStep',name:text(el.querySelector('h3')),text:text(el.querySelector('p:last-child'))
 })),r.id);
 if(r.id==='zucchini'){
  assert.match(recipe.recipeInstructions[0].text,/50 g zum Anbraten/);
  assert.match(recipe.recipeInstructions[4].text,/220 g rohe/);
  assert.equal(node('#kb-prepare'),null);
  assert.match(recipe.recipeInstructions[3].text,/Petersilienblätter/);
  assert.match(text(node('#kb-pantry')),/70 ml/);
  assert.equal(recipe.nutrition.calories,'331 kcal');
 }
 assert.equal(recipe.isBasedOn,r.evidence.url);
 if(recipe.isBasedOn)assert(all('a').some(a=>a.href===recipe.isBasedOn),r.id);
 const facts=Object.fromEntries(all('.readingFacts dt').map(dt=>[text(dt),text(dt.nextElementSibling)]));
 if(['hafer','linsenpaprika'].includes(r.id)){
  assert.match(facts.Salz,/^Teil/);
  assert.match(text(d.querySelector('#kb-saltNote')),/Natrium.+Bestimmungsgrenze/);
 }
 const expected={'@type':'NutritionInformation'};
 for(const [name,key] of Object.entries({Energie:'calories',Eiweiß:'proteinContent',Kohlenhydrate:'carbohydrateContent',Fett:'fatContent',
  'Gesättigte Fette':'saturatedFatContent',Zucker:'sugarContent',Ballaststoffe:'fiberContent'})){
  const value=facts[name];
  assert(value,r.id+' '+name);
  if(/^\d/.test(value))expected[key]=value.replaceAll('.','').replace(',','.');
 }
 assert.match(expected.calories,/^\d+ kcal$/);
 assert.deepEqual(recipe.nutrition,expected,r.id);
 assert(!/NaN|undefined|\[object Object\]|localhost:7123/.test(raw),r.id);
 for(const a of all('a[href],link[href],img[src],script[src]')){
  const link=new URL(a.href||a.src);
  if(link.origin!==new URL(root).origin)continue;
  assert(link.href.startsWith(root),link.href);
  const local=link.pathname.slice(new URL(root).pathname.length);
  assert(fs.existsSync(!local||local.endsWith('/')?local+'index.html':local),link.href);
 }
 pictures.add(require('node:crypto').createHash('sha256').update(image).digest('hex'));names.add(recipe.name);titles.add(d.title);
 w.close();
}
for(const set of [names,titles,pictures])assert.equal(set.size,recipes.length);
console.log('OK · '+names.size+' Rezepte, Bilder, Zutaten, Schritte, Nährwerte, Quellen, URLs und ItemList');
