// Das Kochbuch teilt sich Zutaten, persönliche Preise und Produktetiketten mit den übrigen Rechnern.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
const sesam=require('./sesam.json');
Object.assign(sesam,{source:'https://recipetables.com/r/2c971a75c6',original:'https://plantbasedjess.com/sesame-ginger-tofu/',allergens:'Soja, Sesam, Weizen',
 note:'Die Stärke macht erst den Tofu knusprig und bindet später die Sauce. Beide Mengen sind getrennt aufgeführt. Vergleiche die beiden Sojasaucen bei gleicher Menge.'});
sesam.nodes[2].add[0][3]=['light'];
sesam.nodes.forEach((n,i)=>n.timer=[20,9,0,5,2,0][i]);
const recipes=[sesam,...require('./vorlagen.json'),...require('./bekannt.json'),...require('./airfryer.json'),require('./zucchini.json')];
const evidence={...require('./quellen-vorlagen.json'),...require('./quellen-gruppen.json'),...require('./quellen-alltag.json')};
assert.deepEqual(Object.keys(evidence).sort(),recipes.map(r=>r.id).sort());
const photos=require('./bilder.json'),variants=require('./eiweissbilder.json'),families=require('./gerichtgruppen.json');
for(const [family,{title,choices}] of Object.entries(families)){
 assert(title&&choices.every(Boolean));
 assert.deepEqual(recipes.filter(r=>r.family===family).map(r=>r.variant),choices.map((_,i)=>i),family);
}
assert.deepEqual(Object.keys(photos).sort(),recipes.map(r=>r.id).sort());
const addresses=require('./adressen.json'),shortTexts=require('./kurztexte.json');
assert.deepEqual(Object.keys(addresses).sort(),recipes.map(r=>r.id).sort());
assert.deepEqual(Object.keys(shortTexts).sort(),Object.keys(addresses).sort());
assert.equal(new Set(Object.values(addresses)).size,recipes.length);
for(const r of recipes){
 assert(/^rezepte\/[a-z0-9-]+\/$/.test(addresses[r.id]),r.id);
 assert(shortTexts[r.id]?.trim(),r.id);
 if(r.family)assert(families[r.family]?.choices[r.variant],r.id);
 r.photos=Object.fromEntries(Object.entries(variants[r.id]||{}).map(([id,alt])=>[id,{file:'variante-'+id+'.webp',width:1080,height:810,alt}]));
 r.summary=shortTexts[r.id];
 assert(photos[r.id]?.trim(),r.id);
 r.photo={file:'gericht.webp',preview:'vorschau.webp',width:1448,height:1086,alt:photos[r.id]};
}
const more={...require('./bls.cjs').ergaenzen(),
 water:{name:'Wasser',unit:'ml',protein:0,kcal:0,fat:0,carbs:0,sat:0,sugar:0,salt:0,fiber:0,price:0,source:'Rechenannahme für Leitungswasser'},
 blv:{name:'Tempeh natur',unit:'g',kcal:157,fat:4.7,sat:0.6,carbs:7.9,sugar:0.2,protein:17.6,salt:28*2.5/1000,fiber:6.2,url:'https://webapp.prod.blv.foodcase-services.com/de/downloads/',source:'BLV 7.1 · Tempeh, nature (ID 14251) · 28 mg Natrium je 100 g',base:6}};
for(const [i,pair] of require('../etikett/paare.json').entries())
 pair.products.forEach((p,j)=>more[['soy','light','sweet','plain','skyr','cream'][i*2+j]]={...p,unit:pair.unit,source:'Hersteller'});
for(const [id,rate] of Object.entries(require('./preise.json'))){
 assert(Object.keys(rate).every(k=>['price','priceUrl','priceNote'].includes(k)),id+' · nur Preisangaben erlaubt');
 Object.assign(more[id],rate);
}
more.redcabbage.co2=.2;more.ramen.co2=.7;more.ramen.proxy='Nudeln, trocken';
for(const id of ['sweet','plain'])Object.assign(more[id],{co2:.4,proxy:'Sojadrink, angenähert mit 1 kg je Liter'});
const art=read('motive.svg').replace('</svg>',read('mehr.svg')+'</svg>');
const ids=new Set();
for(const r of recipes){
 const e=r.evidence=evidence[r.id];
 assert(['eigen','original','vorlage'].includes(e.kind)&&e.note&&e.check,r.id);
 if(e.kind==='eigen')assert(e.refs?.length&&!r.original&&!r.source,r.id);
 else{
  assert(e.author&&e.title&&e.url,r.id);
  assert.equal(e.url,e.kind==='original'?r.original:r.source,r.id);
 }
 for(const ref of [...(e.refs||[]),...(e.url?[e]:[])]){
  assert(ref.title&&new URL(ref.url).protocol==='https:',r.id);
 }
 if(r.source)assert.equal(new URL(r.source).hostname,'recipetables.com');
 assert(!ids.has(r.id)&&/^[a-z0-9-]+$/.test(r.id),r.id);ids.add(r.id);
 const seen=new Set();
 assert.deepEqual(r.nodes.map(n=>n.key),['rice','tofu','sauce','side','pan','bowl'],r.id);
 for(const n of r.nodes){
  assert(n.in.every(k=>seen.has(k))&&!seen.has(n.key),r.id);
  assert(art.includes('id="m-'+n.icon+'"'),r.id+' '+n.icon);
  assert(n.title&&n.text&&n.minute>=0&&n.minute<=r.time,r.id+' '+n.title);
  for(const [id,m,name,opts=[]] of n.add){
   assert(m>0&&name&&Number.isFinite(m),r.id);
   for(const food of [id,...opts])assert(more[food]||/^\d+$/.test(food),food);
  }
  seen.add(n.key);
 }
 // Beim Zusammenführen weder ganze Zweige vergessen noch Zutaten zweimal zählen.
 assert.deepEqual(r.nodes.flatMap(n=>n.in).sort(),[...seen].filter(k=>k!=='bowl').sort(),r.id);
}
// Diese Wechsel werden samt Anleitung an der Rezeptübersicht angeboten.
for(const recipe of recipes){
 for(const row of recipe.nodes.flatMap(n=>n.add)){
  if(['37935','43318'].includes(row[0]))row.splice(3);
 }
}
const data=JSON.stringify({recipes,more,families}).replaceAll('<','\\u003c');
module.exports={recipes,html:read('inhalt.in').replace('@@ART',()=>art),js:read('kochbuch.js').replace('/*Rechnung*/',()=>require('./rechnung.cjs').toString()).replace('/*Tausch*/',()=>read('tausch.js')).replace('/*FreieZucker*/',()=>read('freie-zucker.js')).replace('/*Tageswerte*/',()=>read('tageswerte.js')).replace('/*Suche*/',()=>read('suche.js')).replace('/*Varianten*/',()=>read('kuechenwege.js')+'\n'+read('varianten.js')).replace('/*Zeitplan*/',()=>read('zeitfenster.js')+'\n'+read('zeitplan.js')).replace('/*Zutaten*/',()=>read('zutaten.js')).replace('/*Klima*/',()=>read('klimavergleich.js')).replace('/*DATEN*/',()=>data),css:read('kochbuch.css')+read('tageswerte.css')+read('varianten.css')+read('zeitplan.css')+read('klimavergleich.css')+read('rezeptkopf.css')};
