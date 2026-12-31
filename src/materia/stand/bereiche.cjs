// Ein Bereich ändert seinen Fingerabdruck nur durch eine eigene Quelle, Regel oder Version.
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const digest=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
function domains(manifest){
 const group=(version,files,metadata)=>{
  const sums=files.map(name=>[name,manifest.sha256[name]]);
  assert.ok(version&&sums.every(([,hash])=>/^[a-f0-9]{64}$/.test(hash)),'Unvollständiger Bereich');
  return {version,files,...metadata,sha256:digest(JSON.stringify([version,sums,metadata]))};
 };
 return {
  nutrition:group(manifest.nutritionVersion,['bls.js','lebensmittel.js','auswahl.js'],
   {source:manifest.dataVersion,correction:manifest.corrections.id,erratum:manifest.corrections.sha256}),
  // Der Rechner kann sich unabhängig vom Vergleichskatalog einer Protokolldatei ändern.
  references:group(manifest.referenceVersion,['regeln.js','referenzen.js','vergleich.js','rechner.js'],{rules:manifest.rules,catalog:manifest.references}),
  environment:group(manifest.environment.version,['umwelt.cjs','agribalyse.js','agribalyse.json','zuordnung-fr.json'],
   {editions:manifest.environment.editions,active:manifest.environment.active,mapping:manifest.environment.mapping,ifeu:manifest.environment.ifeu})
 };
}
function verify(manifest){
 assert.deepEqual(manifest.domains,domains(manifest),'Bereichskennung oder Prüfsumme falsch');
 const {ifeu}=manifest.domains.environment;
 assert.ok(ifeu.target==='Foodie'&&ifeu.version&&Number.isInteger(ifeu.year)&&/^[a-f0-9]{64}$/.test(ifeu.sha256),'Deutscher Auszug ohne Quellenstand');
 assert.ok(ifeu.examplesVersion&&/^[a-f0-9]{64}$/.test(ifeu.examplesSha256),'Eigene Klima-Näherungen ohne Prüfstand');
 assert.equal(new Set(Object.values(manifest.domains).flatMap(d=>d.files)).size,11);
}
module.exports={domains,verify};
if(require.main===module){
 const file=path.join(__dirname,'manifest.json');
 const previous=JSON.parse(fs.readFileSync(file,'utf8'));
 const manifest=structuredClone(previous);
 for(const name of Object.keys(manifest.sha256))manifest.sha256[name]=digest(fs.readFileSync(path.join(__dirname,name)));
 manifest.domains=domains(manifest);
 verify(manifest);
 if(process.argv[2]==='--write'){
  // Ein veröffentlichter Bereich darf nicht unter identischem Versionsnamen andere Inhalte tragen.
  for(const [key,old] of Object.entries(previous.domains||{})){
   const current=manifest.domains[key];
   assert.ok(current.version!==old.version||current.sha256===old.sha256,'Zuerst Bereichsversion anheben · '+key);
  }
  fs.writeFileSync(file,JSON.stringify(manifest,null,2)+'\n');
 }else assert.deepEqual(manifest,previous,'Ungeprüfte Änderungen an Materia');
 for(const [name,d] of Object.entries(manifest.domains))console.log(name,d.version,d.sha256);
}
