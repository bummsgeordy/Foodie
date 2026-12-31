// Zusätzliche Zutaten im Kochbuch. Auswahl und Maße gehören zu Foodie,
// Nährwerte und der Status jedes Einzelbeitrags kommen aus Materia.
'use strict';
const assert=require('node:assert/strict');
const {rezeptQuelle,leseRezeptAuszug,spalten}=require('../materia/daten.cjs');
const zutaten={...require('./korn.json'),...require('./sesam-zutaten.json'),
 ...require('./zusatz.json'),...require('./suppen-zutaten.json')};
const felder={kcal:'e',protein:'p',carbs:'kh',fat:'fat',sat:'f',sugar:'sugar',fiber:'b',salt:'s'};

function codes(){
 const auswahl=Object.values(zutaten).filter(f=>f.code).map(f=>f.code);
 assert.equal(auswahl.length,18,'Auswahl der Kochbuchzutaten prüfen');
 assert.equal(new Set(auswahl).size,auswahl.length,'Doppelter BLS-Code im Kochbuch');
 return new Set(auswahl);
}

function ergaenzen({index,manifest}=rezeptQuelle()){
 assert.deepEqual(new Set(Object.keys(index.codes)),codes(),'Kochbuch und Materia-Auszug abgleichen');
 return Object.fromEntries(Object.entries(zutaten).map(([id,f])=>{
  if(!f.code)return [id,{...f}];
  const {orig=f.name,gramsPerMl,note,...food}=f;
  const {code,unit}=food;
  // Nur die beiden explizit gekennzeichneten Küchen-Näherungen rechnen ml wie g.
  if(unit==='ml')assert.equal(gramsPerMl,1,id+' · Mengenbezug prüfen');
  else assert.ok(unit==='g'&&gramsPerMl===undefined,id+' · Einheit prüfen');
  const quelle=[manifest.dataVersion.split(' · ')[0],code,orig,'Max Rubner-Institut 2025','CC BY 4.0'];
  if(note)quelle.push(note);
  if(unit==='ml')quelle.push('1 ml ≈ 1 g');
  for(const [name,key] of Object.entries(felder)){
   const [field,sourceUnit]=spalten[key];
   const c=index.component(code,field);
   const label=id+' · '+code+' · '+field;
   assert.ok(!Object.hasOwn(f,name),label+' wird doppelt gepflegt');
   assert.ok(c&&c.version===manifest.dataVersion&&c.basisGrams===100&&c.unit===sourceUnit&&
    c.title===orig&&c.source&&c.reference,label+' · Zuordnung prüfen');
   assert.ok(['value','zero','missing','below-limit','trace','pending','unquantified-sodium'].includes(c.status),label);
   food[name]=c.value;
   if(c.status==='unquantified-sodium')food.sodiumLimit=true;
   if(name==='fiber'&&c.value===null)quelle.push(c.raw==='<LOD'?'Ballaststoffe unter Nachweisgrenze':'Ballaststoffe offen');
  }
  food.source=quelle.join(' · ');
  return [id,food];
 }));
}
module.exports={codes,leseAuszug:leseRezeptAuszug,ergaenzen};
