// Nur für den Build. Der Browser erhält die vorhandene Foodie-Struktur.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const manifestHash='82eab6887f9282c4a00245a8adef057cf258cc1f251edb7c35f036272ad15d16';
const auszugHash='4dfdee009f6f5abc084a6bfa0b02c8f8025cf3e8a5c6e4be4d9ace8acbe05a77';
const spalten={
 p:['PROT625','g'],e:['ENERCC','kcal'],s:['NACL','g'],f:['FASAT','g'],
 b:['FIBT','g'],ca:['CA','mg'],fe:['FE','mg']
};
function pruefe(bytes,expected,datei){
 const actual=createHash('sha256').update(bytes).digest('hex');
 assert.equal(actual,expected,'Geänderter Materia-Stand in '+datei+' ('+actual+'). Quelle und Zuordnung prüfen.');
 return bytes;
}
function leseManifest(bytes){
 return JSON.parse(pruefe(bytes,manifestHash,'manifest.json'));
}
function quelle(){
 const read=name=>fs.readFileSync(path.join(__dirname,'stand',name));
 const manifest=leseManifest(read('manifest.json'));
 const js=name=>pruefe(read(name),manifest.sha256[name],name).toString('utf8');
 const rechner=js('rechner.js');
 const db=JSON.parse(pruefe(read('bls.json'),auszugHash,'bls.json'));
 assert.equal(db.version,manifest.dataVersion);
 const index=vm.runInNewContext(js('lebensmittel.js')+'\n;BLSIndex(db)',{db});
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
  for(const [key,[field,unit]] of Object.entries(spalten)){
   const c=index.component(f.code,field);
   assert.ok(c&&c.version===manifest.dataVersion&&c.basisGrams===100&&c.unit===unit&&
    c.title===f.orig&&c.source&&c.reference,'BLS-Zuordnung prüfen für '+f.code+' '+field);
   f[key]=c.value;
   delete f.flags[key];
   if(c.status==='unquantified-sodium'){
    assert.equal(c.dependency.field,'NA');
    assert.equal(c.dependency.raw,f.flags.na);
    f.flags[key]=c.status;
   }else if(c.status==='below-limit'||c.status==='trace')f.flags[key]=c.raw;
   else assert.ok(['value','zero','missing'].includes(c.status),'Unbekannter BLS-Status '+c.status);
  }
 }
 assert.equal(codes.size,Object.keys(index.codes).length,'BLS-Auswahl und Foodie-Liste abgleichen');
 return foods;
}
function anwenden(template){
 const rows=lebensmittel(template);
 return template.replace(muster,()=>'const foods = [\n'+rows.map(f=>JSON.stringify(f)).join(',\n')+'\n];');
}
module.exports={spalten,auswahl,anwenden,lebensmittel,quelle,pruefe,leseManifest};
if(require.main===module)process.stdout.write(JSON.stringify(lebensmittel())+'\n');
