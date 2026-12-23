'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const {quelle,spalten,auswahl,anwenden,leseManifest}=require('./daten.cjs');
const template=fs.readFileSync(path.join(__dirname,'../../foodie.in'),'utf8');
const vor=auswahl(template);
const neu=anwenden(template);
const nach=auswahl(neu);
const {manifest,index,rechner}=quelle();
const M=vm.runInNewContext(rechner+'\n;Materia');
assert.equal(manifest.release,false);
assert.equal(manifest.review,'ausstehend');
assert.equal(manifest.version,M.version);
assert.equal(manifest.rules,'2026-12-23-prototyp-r6');
assert.throws(()=>leseManifest('{}'),/Geänderter Materia-Stand/);
assert.equal(nach.length,119);
assert.equal(new Set(nach.filter(f=>f.code).map(f=>f.code)).size,97);
assert.equal(nach.filter(f=>!f.code&&![4,6,12,16].includes(f.id)).length,18);
assert.deepEqual(nach.filter(f=>!f.code&&[4,6,12,16].includes(f.id)).map(f=>f.id).sort((a,b)=>a-b),[4,6,12,16]);
assert.equal(anwenden(neu),neu);
assert.equal(index.component('kein Code','ENERCC'),null);
assert.equal(index.component('R114000','ENERCC').status,'zero');
assert.equal(index.component('R114000','FE').status,'missing');
assert.equal(M.contribution(150,index.component('F110100','ENERCC').value),87);
assert.throws(()=>anwenden(template.replace('"H130100"','"Keine Zuordnung"')),/BLS-Zuordnung/);

const salz={
 H130100:[38221,0,'<LOD'],H742132:[40096,.0012,'<LOQ'],
 H430100:[38232,0,'<LOD'],H120100:[38435,0,'<LOD']
};
const weitere={
 fat:['FAT','g'],kh:['CHO','g'],sugar:['SUGAR','g'],vd:['VITD','µg'],
 b2:['RIBF','mg'],fol:['FOL','µg'],b12:['VITB12','µg'],na:['NA','mg'],
 kal:['K','mg'],mg:['MG','mg'],ph:['P','mg'],zn:['ZN','mg'],iod:['ID','µg'],
 epa:['F20:5CN3','g'],dha:['F22:6CN3','g'],vitc:['VITC','mg'],
 mono:['FAMS','g'],poly:['FAPU','g'],ala:['F18:3CN3','g'],chol:['CHORL','mg']
};
const amino={cys:'CYSTE',his:'HIS',ile:'ILE',leu:'LEU',lys:'LYS',met:'MET',
 phe:'PHE',thr:'THR',trp:'TRP',tyr:'TYR',vln:'VAL'};
for(const [key,field] of Object.entries(amino))weitere[key]=[field,'g'];

const offen=[],rundung=[];
let gleich=0,zusatz=0;
for(const [i,f] of nach.entries()){
 const old=vor[i],code=f.code;
 const erwartet=structuredClone(old);
 if(salz[code]){
  const [id,raw,na]=salz[code],c=index.component(code,'NACL');
  assert.equal(f.id,id);
  assert.equal(c.raw,raw);
  assert.equal(c.status,'unquantified-sodium');
  assert.equal(c.dependency.raw,na);
  assert.equal(c.dependency.field,'NA');
  assert.equal(old.s,raw);
  erwartet.s=null;
  erwartet.flags.s=c.status;
 }
 // Prüft auch Preise, Portionsmengen, nicht aus dem BLS bezogene Produkte und Klimawerte.
 assert.deepEqual(f,erwartet,f.n);
 if(!code)continue;
 for(const [key,[field,unit]] of Object.entries(spalten)){
  const c=index.component(code,field);
  assert.equal(c.unit,unit);
  assert.equal(c.value,f[key]);
  if(c.value===null)offen.push(code+' '+field+' '+c.status);
  else {assert.equal(c.value,old[key]);gleich++}
 }
 // Die folgenden Spalten werden nur überprüft und noch nicht umgestellt.
 const quellen=new Set();
 for(const [key,[field,unit]] of Object.entries(weitere)){
  const c=index.component(code,field),id=code+' '+field;
  assert.equal(c.unit,unit,id);
  assert.equal(c.basisGrams,100,id);
  assert.ok(c.source&&c.reference,id);
  assert.equal(old.flags[key],['below-limit','trace'].includes(c.status)?c.raw:undefined,id);
  if(amino[key])quellen.add(c.source);
  let wert=c.value;
  if(key==='epa'||key==='dha'){
   assert.equal(old.omegaMethod[key==='epa'?0:1],c.source,id);
   if(wert!==null)wert=Number((wert*1000).toFixed(6));
  }
  if(wert!==old[key]){
   assert.ok(Number.isFinite(wert)&&Number.isFinite(old[key])&&Math.abs(wert-old[key])<1e-12,id);
   rundung.push(id);
  }
  zusatz++;
 }
 assert.deepEqual(quellen,new Set(old.aaSource.split(', ')),code);
}
assert.equal(gleich,672);
assert.deepEqual(offen.sort(),[
 'M012200 FIBT below-limit','T410100 FIBT below-limit','R114000 FE missing',
 ...Object.keys(salz).map(c=>c+' NACL unquantified-sodium')].sort());
assert.equal(zusatz,3007);
assert.deepEqual(rundung.sort(),['V416132 ZN','V416162 ZN','V416172 ZN']);
console.log('Materia · 679 BLS-Hauptwerte, 672 numerisch identisch, 3 offen, 4 Salzwerte ohne quantifiziertes Natrium. 3.007 weitere Felder geprüft. 22 andere Einträge unverändert.');
