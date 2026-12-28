// Expliziter lokaler Import eines geprüften Atlas-Stands. Kein Bestandteil des Builds.
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {execFileSync}=require('node:child_process');
const assert=require('node:assert/strict');
const {auswahl,pruefe,leseManifest,leseAuszug}=require('./daten.cjs');
const commit='a064ca1e8166104e43515900285e4b0f2b1319a9';
const tree='b7625dfe32eb6fb6ad7c740a34c4cce77d282670';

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
  assert.equal(git('rev-parse',commit+':materia').toString().trim(),tree);
  return geprueft(name=>git('show',tree+':'+name));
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
 const db=reduzieren(files['bls.js'],codes);
 const bytes=JSON.stringify(db)+'\n';
 // Vor dem ersten Schreibzugriff auch Auswahl und komprimierte Herkunft prüfen.
 leseAuszug(bytes);
 const target=path.join(__dirname,'stand');
 fs.mkdirSync(target,{recursive:true});
 for(const name of ['manifest.json','rechner.js','lebensmittel.js'])fs.writeFileSync(path.join(target,name),files[name]);
 fs.writeFileSync(path.join(target,'bls.json'),bytes);
 console.log('Materia ·',db.version,'·',db.rows.length,'Lebensmittel mit',db.provenance.length,'Herkunftsangaben');
}
if(require.main===module){
 assert.ok(process.argv[2],'Aufruf aus Foodie mit node src/materia/import.cjs ../Naehrstoffatlas/materia');
 importieren(path.resolve(process.argv[2]));
}
