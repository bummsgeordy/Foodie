// Nur für den Build. Der Browser erhält die vorhandene Foodie-Struktur.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const manifestHash='7709372e77b35f3d50543ba62a3c1de16b35d85afe063a37e1731bcbe562606f';
const auszugHash='4dfdee009f6f5abc084a6bfa0b02c8f8025cf3e8a5c6e4be4d9ace8acbe05a77';
const rezeptHash='ee9358b960a12f5984b9d60487697ac01b2f26b94650ab9badaeb33c1e78c213';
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
function leseRezeptAuszug(bytes){
 return JSON.parse(pruefe(bytes,rezeptHash,'rezepte.json'));
}
const quelle=()=>datenAuszug('bls.json',leseAuszug);
const rezeptQuelle=()=>datenAuszug('rezepte.json',leseRezeptAuszug);
function datenAuszug(datei,lesen){
 const read=name=>fs.readFileSync(path.join(__dirname,'stand',name));
 const manifest=leseManifest(read('manifest.json'));
 const js=name=>pruefe(read(name),manifest.sha256[name],name).toString('utf8');
 const rechner=js('rechner.js');
 const db=lesen(read(datei));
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
// Separater Foodie-Auszug. Keine Vermischung mit BLS, AGRIBALYSE oder Rezeptannahmen.
function umwelt(foods=auswahl()){
 const read=name=>fs.readFileSync(path.join(__dirname,name));
 const manifest=leseManifest(read('stand/manifest.json'));
 pruefe(read('stand/umwelt.cjs'),manifest.sha256['umwelt.cjs'],'umwelt.cjs');
 const reader=require('./stand/umwelt.cjs');
 assert.equal(reader.version,manifest.environment.version);
 const data=JSON.parse(pruefe(read('ifeu-2020.json'),
  manifest.domains.environment.ifeu.sha256,'ifeu-2020.json'));
 assert.equal(data.version,manifest.domains.environment.ifeu.version);
 assert.equal(data.year,manifest.domains.environment.ifeu.year);
 assert.equal(data.permission,'LicenseRef-ifeu-Foodie-2020');
 const {examplesSha256,examplesVersion}=manifest.domains.environment.ifeu;
 const examples=JSON.parse(pruefe(read('klima-beispiele.json'),examplesSha256,'klima-beispiele.json'));
 assert.equal(examples.version,examplesVersion);
 return reader.environment(data,foods,examples.foods);
}
function lebensmittel(template=vorlage()){
 const {index,manifest}=quelle();
 const foods=auswahl(template);
 const codes=new Set(),env=umwelt(foods);
 for(const f of foods){
  const entry=env.lookup(f.id);
  for(const field of ['c','page','proxy','land','water','rock','prim'])
   f[field]=entry?.[field]??(field==='proxy'?'':null);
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
// Frankreich bleibt von der deutschen ifeu-Zuordnung getrennt. Nur dieselben
// freigegebenen, geprüften Dateien gelangen in Datenexport und Offline-App.
function france(foods=auswahl()){
 const read=name=>fs.readFileSync(path.join(__dirname,'stand',name));
 const manifest=leseManifest(read('manifest.json'));
 const checked=name=>pruefe(read(name),manifest.sha256[name],name).toString('utf8');
 checked('bereiche.cjs');
 require('./stand/bereiche.cjs').verify(manifest);
 const factory=checked('agribalyse.js');
 const table=checked('agribalyse.json'),assignment=checked('zuordnung-fr.json');
 const definition=JSON.parse(assignment),data=JSON.parse(table);
 const model=require('./stand/agribalyse.js')(data,definition,foods);
 assert.equal(model.current,manifest.domains.environment.active);
 assert.equal(definition.version,manifest.domains.environment.mapping);
 const groups=JSON.parse(vorlage().match(/const portionGroups = (\{[\s\S]*?\n\});/)[1]);
 const ids=Object.values(groups).flatMap(g=>g.ids);
 const overview=Object.fromEntries(ids.map(id=>{
  const binding=model.overview(id);
  assert.ok(binding||[38681,38683].includes(id),'Modell oder begründete Lücke für '+id);
  return [id,binding??{code:null,name:id===38681?'Körniger Frischkäse':'Skyr',status:'missing'}];
 }));
 // Die festen Portionsgruppen bleiben unverändert. Die Einzelansicht hat eine größere Auswahl.
 const register={...overview};
 for(const entry of definition.links)register[entry.food]=model.overview(entry.food);
 for(const {food} of definition.withoutModel){
  register[food]={...overview[food],status:'missing',code:null,note:model.reason(food)};
 }
 assert.equal(Object.keys(register).length,definition.links.length+definition.withoutModel.length);
 // Keine Fremdtexte in ungeschützten HTML-Fragmenten der Hauptanwendung.
 const safe=src=>src.replaceAll('<','\\u003c');
 const setup=factory+'\nconst agFR=materiaAgribalyse('+safe(table)+','+safe(assignment)+',foods);\n'+
  'const footprintFR = '+safe(JSON.stringify(overview))+';\n'+
  'const foodDomains='+JSON.stringify(Object.fromEntries(Object.entries(manifest.domains).map(([k,v])=>[k,v.version])))+';';
 return {model,overview,register,setup};
}
function anwenden(template){
 const rows=lebensmittel(template);
 return template.replace('/* Materia FR */',()=>france(rows).setup).replace(muster,()=>'const foods = [\n'+rows.map(f=>JSON.stringify(f)).join(',\n')+'\n];');
}
module.exports={france,umwelt,spalten,auswahl,anwenden,lebensmittel,quelle,rezeptQuelle,pruefe,leseManifest,leseAuszug,leseRezeptAuszug};
if(require.main===module)process.stdout.write(JSON.stringify(process.argv[2]==='--fr'?france().register:lebensmittel())+'\n');
