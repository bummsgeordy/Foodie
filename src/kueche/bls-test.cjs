'use strict';
const assert=require('node:assert/strict');
const {codes,leseAuszug,ergaenzen}=require('./bls.cjs');
const {rezeptQuelle,quelle}=require('../materia/daten.cjs');
const db=rezeptQuelle(), {index}=db;
const katalog=quelle().index;
const alle=ergaenzen(db);
const bls=Object.entries(alle).filter(([,f])=>f.code);
const spalten={kcal:'ENERCC',protein:'PROT625',fat:'FAT',carbs:'CHO',sugar:'SUGAR',sat:'FASAT',fiber:'FIBT',salt:'NACL'};
const offen=[],rundung=[],volumen=[];
assert.equal(bls.length,18);
assert.equal(Object.keys(katalog.codes).length,97);
assert.deepEqual(new Set(bls.map(([,f])=>f.code)),codes());
assert.throws(()=>leseAuszug('{}'),/rezepte\.json/);
assert.throws(()=>ergaenzen(quelle()),/Auszug/);
for(const [id,f] of bls){
 assert.ok(!Object.hasOwn(katalog.codes,f.code),id+' bereits im Hauptkatalog');
 assert.ok(f.source.includes(f.code)&&f.source.includes('CC BY 4.0'));
 if(f.unit==='ml'){
  volumen.push(id);
  assert.match(f.source,/1 ml ≈ 1 g/);
 }else assert.equal(f.unit,'g');
 for(const [k,col] of Object.entries(spalten)){
  const c=index.component(f.code,col);
  assert.equal(c.basisGrams,100);
  assert.equal(c.unit,k==='kcal'?'kcal':'g');
  assert.equal(f[k],c.value,id+' · '+k);
  if(f[k]===null)offen.push([id,k,c.status]);
  else assert.ok(Number.isFinite(f[k])&&f[k]>=0);
 }
 const ausNatrium=index.component(f.code,'NA').value/400;
 if(Math.abs(f.salt-ausNatrium)>1e-10)rundung.push(id);
}
assert.deepEqual(volumen.sort(),['lemonjuice','whipping']);
assert.deepEqual(offen.sort(),[['maple','fiber','missing'],['sweetbutter','fiber','below-limit']]);
// Bei sieben Zutaten weicht NACL vom ungerundeten Natrium-Umrechnungswert ab.
// Quinoa verwendete bereits NACL. Nur die anderen sechs ändern sich bei der Umstellung.
assert.deepEqual(rundung.sort(),['oil','olive','quinoa','redcabbage','sesame','shallot','starch']);
assert.match(alle.baguette.source,/Näherung für Baguette/);
assert.equal(alle.oil.fiber,0);
assert.ok(!alle.stock.code&&alle.stock.unit==='ml'&&alle.stock.fiber===null);
console.log('Kochbuch · 18 BLS-Zutaten, 144 Werte mit sechs Salzrundungen, zwei Lücken und zwei Volumennäherungen geprüft');
