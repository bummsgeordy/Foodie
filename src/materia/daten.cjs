// Nur für den Build. Der Browser erhält die vorhandene Foodie-Struktur.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const manifestHash='5627190770a2109bd7414d17740b3c763867456809c5f1e581e10fa43ba5b252';
const auszugHash='4dfdee009f6f5abc084a6bfa0b02c8f8025cf3e8a5c6e4be4d9ace8acbe05a77';
const amino={cys:'CYSTE',his:'HIS',ile:'ILE',leu:'LEU',lys:'LYS',met:'MET',
 phe:'PHE',thr:'THR',trp:'TRP',tyr:'TYR',vln:'VAL'};
// BLS-Kürzel, Quelleneinheit und optionaler Faktor für die Ausgabe je 100 g.
const spalten={
 p:['PROT625','g'],e:['ENERCC','kcal'],s:['NACL','g'],f:['FASAT','g'],
 b:['FIBT','g'],ca:['CA','mg'],fe:['FE','mg'],
 fat:['FAT','g'],kh:['CHO','g'],sugar:['SUGAR','g'],vd:['VITD','µg'],
 b2:['RIBF','mg'],fol:['FOL','µg'],b12:['VITB12','µg'],na:['NA','mg'],
 kal:['K','mg'],mg:['MG','mg'],ph:['P','mg'],zn:['ZN','mg'],iod:['ID','µg'],
 epa:['F20:5CN3','g',1000],dha:['F22:6CN3','g',1000],vitc:['VITC','mg'],
 mono:['FAMS','g'],poly:['FAPU','g'],ala:['F18:3CN3','g'],chol:['CHORL','mg'],
 ...Object.fromEntries(Object.entries(amino).map(([k,field])=>[k,[field,'g']]))
};
function pruefe(bytes,expected,datei){
 const actual=createHash('sha256').update(bytes).digest('hex');
 assert.equal(actual,expected,'Geänderter Materia-Stand in '+datei+' ('+actual+'). Quelle und Zuordnung prüfen.');
 return bytes;
}
function leseManifest(bytes){
 return JSON.parse(pruefe(bytes,manifestHash,'manifest.json'));
}
function leseAuszug(bytes){
 return JSON.parse(pruefe(bytes,auszugHash,'bls.json'));
}
function quelle(){
 const read=name=>fs.readFileSync(path.join(__dirname,'stand',name));
 const manifest=leseManifest(read('manifest.json'));
 const js=name=>pruefe(read(name),manifest.sha256[name],name).toString('utf8');
 const rechner=js('rechner.js');
 const db=leseAuszug(read('bls.json'));
 assert.equal(db.version,manifest.dataVersion);
 const index=vm.runInNewContext(js('lebensmittel.js')+'\n;BLSIndex(db)',{db});
 assert.equal(index.revision,manifest.corrections.id);
 return {manifest,index,rechner};
}
// Die CSV entsteht aus derselben Liste. Keine Abhängigkeit vom vorherigen Export.
const vorlage=()=>fs.readFileSync(path.join(__dirname,'../../foodie.in'),'utf8');
const muster=/const foods = (\[\r?\n[\s\S]*?\r?\n\]);/;
function auswahl(template=vorlage()){
 const match=template.match(muster);
 assert.ok(match,'Lebensmittelliste in foodie.in fehlt');
 return JSON.parse(match[1]);
}
function lebensmittel(template=vorlage()){
 const {index,manifest}=quelle();
 const foods=auswahl(template);
 const codes=new Set();
 for(const f of foods){
  if(!f.code)continue;
  assert.ok(!codes.has(f.code),'BLS-Code doppelt '+f.code);
  codes.add(f.code);
  assert.equal(f.unit,'g',f.code);
  const methods=new Set(),revision={};
  f.flags={};
  f.omegaMethod=[];
  delete f.revision;
  for(const [key,[field,unit,factor]] of Object.entries(spalten)){
   const c=index.component(f.code,field);
   assert.ok(c&&c.version===manifest.dataVersion&&c.basisGrams===100&&c.unit===unit&&
    c.title===f.orig&&c.source&&c.reference,'BLS-Zuordnung prüfen für '+f.code+' '+field);
   if(amino[key])methods.add(c.source);
   if(factor)f.omegaMethod.push(c.source);
   f[key]=factor&&c.value!==null?Number((c.value*factor).toFixed(6)):c.value;
   if(c.revision)revision[key]=c.revision.chapter;
   if(c.status==='unquantified-sodium'){
    assert.equal(c.dependency.field,'NA');
    f.flags[key]=c.status;
   }else if(c.status==='below-limit'||c.status==='trace')f.flags[key]=c.revision?.flag??c.raw;
   else if(c.status==='pending')f.flags[key]='pending';
   else assert.ok(['value','zero','missing'].includes(c.status),'Unbekannter BLS-Status '+c.status);
  }
  f.aaSource=[...methods].sort().join(', ');
  if(Object.keys(revision).length)f.revision=revision;
  if(f.flags.s==='unquantified-sodium')assert.ok(['<LOD','<LOQ','TR'].includes(f.flags.na));
 }
 assert.equal(codes.size,Object.keys(index.codes).length,'BLS-Auswahl und Foodie-Liste abgleichen');
 return foods;
}
function anwenden(template){
 const rows=lebensmittel(template);
 return template.replace(muster,()=>'const foods = [\n'+rows.map(f=>JSON.stringify(f)).join(',\n')+'\n];');
}
module.exports={spalten,auswahl,anwenden,lebensmittel,quelle,pruefe,leseManifest,leseAuszug};
if(require.main===module)process.stdout.write(JSON.stringify(lebensmittel())+'\n');
