// Expliziter lokaler Import eines geprüften Atlas-Stands. Kein Bestandteil des Builds.
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {execFileSync}=require('node:child_process');
const assert=require('node:assert/strict');
const {auswahl,pruefe,leseManifest,leseAuszug}=require('./daten.cjs');
const kochbuch=require('../kueche/bls.cjs');

function geprueft(read){
 const files={'manifest.json':read('manifest.json')};
 const manifest=leseManifest(files['manifest.json']);
 for(const [name,sha] of Object.entries(manifest.sha256))files[name]=pruefe(read(name),sha,name);
 return files;
}
function paket(dir){
 try{return geprueft(name=>fs.readFileSync(path.join(dir,name)))}
 catch(error){
  console.warn(error.message,'\nLese den festgelegten Commit aus dem lokalen Atlas.');
  const git=(...args)=>execFileSync('git',['-C',path.dirname(dir),...args],{maxBuffer:20_000_000});
  // Die exakte Manifest-Prüfsumme bindet auch vor dem ersten gemeinsamen Commit alle Dateien.
  const commit=git('log','--format=%H','--','materia/manifest.json').toString().trim().split('\n').find(ref=>{
   if(!ref)return false;
   try{leseManifest(git('show',ref+':materia/manifest.json'));return true}catch{return false}
  });
  assert.ok(commit,'Kein passender Materia-Stand im lokalen Atlas');
  return geprueft(name=>git('show',commit+':materia/'+name));
 }
}
function reduzieren(raw,codes){
 // Die Referenzen bleiben je Zelle erhalten. Nur die Indizes werden verdichtet.
 const db=JSON.parse(raw.toString().match(/^const BLS=(\{.*\});\s*$/s)[1]);
 const rows=db.rows.filter(row=>codes.has(row[0]));
 assert.equal(rows.length,codes.size);
 assert.equal(new Set(rows.map(r=>r[0])).size,codes.size);
 const ids=[...new Set(rows.flatMap(r=>r[4]))].sort((a,b)=>a-b);
 const index=new Map(ids.map((id,i)=>[id,i]));
 db.rows=rows;
 for(const r of rows)r[4]=r[4].map(id=>index.get(id));
 db.provenance=ids.map(id=>db.provenance[id]);
 return db;
}
function importieren(dir){
 const files=paket(dir);
 // Auch bei abweichendem Arbeitsbaum die Tests genau auf den geprüften Bytes ausführen.
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'foodie-materia-'));
 try{
  for(const [name,data] of Object.entries(files))fs.writeFileSync(path.join(tmp,name),data);
  execFileSync(process.execPath,['test.cjs'],{cwd:tmp,stdio:'inherit'});
 }finally{fs.rmSync(tmp,{recursive:true,force:true})}
 const codes=new Set(auswahl().filter(f=>f.code).map(f=>f.code));
 const weitere=kochbuch.codes();
 for(const code of weitere)assert.ok(!codes.has(code),code+' bereits im Hauptkatalog');
 const db=reduzieren(files['bls.js'],codes);
 const rezepte=reduzieren(files['bls.js'],weitere);
 const bytes=JSON.stringify(db)+'\n';
 const extras=JSON.stringify(rezepte)+'\n';
 // Vor dem ersten Schreibzugriff auch Auswahl und komprimierte Herkunft prüfen.
 leseAuszug(bytes);
 kochbuch.leseAuszug(extras);
 const target=path.join(__dirname,'stand');
 fs.mkdirSync(target,{recursive:true});
 for(const name of ['manifest.json','rechner.js','lebensmittel.js','umwelt.cjs','bereiche.cjs','agribalyse.js','agribalyse.json','zuordnung-fr.json'])fs.writeFileSync(path.join(target,name),files[name]);
 fs.writeFileSync(path.join(target,'bls.json'),bytes);
 fs.writeFileSync(path.join(target,'rezepte.json'),extras);
 console.log('Kochbuch ·',rezepte.rows.length,'weitere Zutaten mit',rezepte.provenance.length,'Herkunftsangaben');
 console.log('Materia ·',db.version,'·',db.rows.length,'Lebensmittel mit',db.provenance.length,'Herkunftsangaben');
}
if(require.main===module){
 assert.ok(process.argv[2],'Aufruf aus Foodie mit node src/materia/import.cjs ../Naehrstoffatlas/materia');
 importieren(path.resolve(process.argv[2]));
}
