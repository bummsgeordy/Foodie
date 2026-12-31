'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const {quelle,spalten,auswahl,anwenden,leseManifest,leseAuszug}=require('./daten.cjs');
const template=fs.readFileSync(path.join(__dirname,'../../foodie.in'),'utf8');
const raw=auswahl(template);
const env=require('./daten.cjs').umwelt(raw);
const original=require('./ifeu-2020.json'),additional=require('./klima-beispiele.json').foods;
assert.equal(Object.keys(original.foods).length,62);
assert.deepEqual(Object.keys(additional),['9','37936','38681']);
for(const [id,item] of [[9,{proxy:''}],[9,{table7:1}],[37936,{reference:'0-0'}],[Object.keys(original.foods)[0],{}]]){
 assert.throws(()=>require('./stand/umwelt.cjs').environment(original,raw,{[id]:{...additional[9],...item}}),/Klima-Näherung/);
}
assert.equal(raw.filter(f=>env.lookup(f.id)?.status==='matched').length,25);
assert.equal(raw.filter(f=>env.lookup(f.id)?.status==='proxy').length,40);
assert.equal(raw.filter(f=>!env.lookup(f.id)).length,54);
assert.equal(raw.filter(f=>env.lookup(f.id)?.table7!=null).length,27);
assert.ok(Math.abs(env.portion(41981,100)-.92)<1e-12);
assert.equal(env.portion(38575,100),.12);
assert.equal(env.portion(41008,100),null); // gekocht, kein stiller Rückgriff auf trockene Linsen
assert.equal(env.portion(1,100,'water'),null); // Räuchertofu ohne zusätzliche Zuordnung
assert.equal(env.portion(37935,100,'water'),700);
assert.equal(env.lookup(43896).c,6.9);
const vor=raw.map(f=>{
 const metrics={};
 for(const k of ['c','page','proxy','land','water','rock','prim']){
  assert.ok(!(k in f),'Keine parallelen Umweltwerte in foodie.in');
  metrics[k]=env.lookup(f.id)?.[k]??(k==='proxy'?'':null);
 }
 return {...f,...metrics};
});
const france=require('./daten.cjs').france(raw);
assert.equal(raw.filter(f=>!env.lookup(f.id)&&!france.model.get(f.id)).length,24);
assert.equal(raw.filter(f=>!env.lookup(f.id)&&!france.model.model(f.id)).length,26);
assert.equal(Object.keys(france.register).length,97);
assert.equal(Object.values(france.register).filter(r=>r.code).length,65);
assert.equal(Object.values(france.register).filter(r=>r.status==='detail').length,5);
for(const [id,key,value] of [[37936,'3-25',1],[38681,'2-10',5.5],[9,'3-22',2.5]]){
 const row=env.lookup(id);
 assert.equal(row.status,'proxy');
 assert.equal(row.reference,key);
 assert.equal(row.c,value);
 assert.ok(row.proxy.length>10);
 assert.equal(env.portion(id,1000),value);
 for(const k of ['water','land','prim','rock'])assert.equal(env.portion(id,1000,k),null);
 assert.equal(france.model.portion(id,150,'carbon'),null);
}
for(const id of [14,42704]){
 assert.equal(env.lookup(id),null);
 assert.equal(france.register[id].status,'detail');
}
for(const id of [38178,38957,41493,45117,38324,38763,21,22]){
 assert.ok(france.register[id].code);
 assert.equal(env.lookup(id),null);
}
assert.equal(Object.keys(france.overview).length,56);
assert.equal(Object.values(france.overview).filter(r=>r.code).length,51);
assert.equal(france.model.current,'4.0');
for(const [id,a] of Object.entries(france.register)){
 const row=france.model.model(+id);
 if(row){
  assert.equal(row.impacts.carbon[0],a.c);
  for(const k of ['water','mj','eut','marine'])assert.equal(row.impacts[k][0],a[k]);
  assert.equal(a.dqr,row.dqr);
 }else{
  assert.equal(a.code,null);
  for(const k of ['c','water','mj','eut','marine','dqr'])assert(!(k in a));
 }
 assert(!('ef' in a));
}
assert.deepEqual(Object.keys(france.overview).filter(id=>france.overview[id].status==='detail'),['38240','38285','46106']);
assert.throws(()=>require('./daten.cjs').france(raw.map(f=>f.id===1?{...f,n:'Anderer Tofu'}:f)));
const neu=anwenden(template);
const nach=auswahl(neu);
const {manifest,index,rechner}=quelle();
const M=vm.runInNewContext(rechner+'\n;Materia');
assert.equal(manifest.version,'0.9.1-local');
assert.equal(manifest.domains.references.version,'2026-12-31.1');
assert.equal(manifest.domains.references.catalog,manifest.references);
assert.equal(manifest.environment.version,'1.2.0');
assert.equal(manifest.references,'2026-12-28.1');
assert.equal(index.revision,'BLS 4.0 · Korrekturen 08/2026');
assert.equal(manifest.release,false);
assert.equal(manifest.review,'ausstehend');
assert.equal(manifest.version,M.version);
assert.equal(manifest.rules,'2026-12-28-prototyp-r7');
assert.throws(()=>leseManifest('{}'),/Geänderter Materia-Stand/);
assert.throws(()=>leseAuszug('{}'),/Geänderter Materia-Stand/);
assert.equal(nach.length,119);
assert.equal(Object.keys(spalten).length,38);
assert.equal(new Set(Object.values(spalten).map(([field])=>field)).size,38);
assert.throws(()=>anwenden(template.replace('"H130100"','"H210100"')),/doppelt|Zuordnung/);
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
// Unabhängige Zuordnung in der Reihenfolge von Foodies bisherigem Datenvertrag.
const keys='p e s f b ca fe fat kh sugar vd b2 fol b12 na kal mg ph zn iod epa dha vitc mono poly ala chol cys his ile leu lys met phe thr trp tyr vln'.split(' ');
const fields='PROT625 ENERCC NACL FASAT FIBT CA FE FAT CHO SUGAR VITD RIBF FOL VITB12 NA K MG P ZN ID F20:5CN3 F22:6CN3 VITC FAMS FAPU F18:3CN3 CHORL CYSTE HIS ILE LEU LYS MET PHE THR TRP TYR VAL'.split(' ');
const revisions={
 H742132:['e',129,126.4,'3.5'],H742100:['e',316,309.2,'3.5'],H742902:['e',128,125.4,'3.5'],
 H750100:['e',349,339.526,'3.5'],B491000:['e',285,284.2,'3.5'],
 H960000:['vln',0,null,''],M711100:['cys',0,null,''],H210100:['ca',84.864,254,'2'],G103100:['phe',0,null,'7.6']
};
const status={};
for(const [i,f] of nach.entries()){
 const old=vor[i],code=f.code;
 if(!code){assert.deepEqual(f,old);continue}
 // In der Vorlage verbleiben nur Foodie-Metadaten. Preise, Mengen und Umweltwerte bleiben erhalten.
 const rest={...f};
 for(const k of [...keys,'flags','revision','aaSource','omegaMethod'])delete rest[k];
 assert.deepEqual(rest,old,code);
 const sources=new Set(),flags={};
 for(const [j,key] of keys.entries()){
  const field=fields[j],c=index.component(code,field),id=code+' '+field;
  assert.equal(c.unit,spalten[key][1],id);
  assert.equal(c.basisGrams,100,id);
  assert.ok(c.source&&c.reference,id);
  status[c.status]=(status[c.status]||0)+1;
  if(j>=27)sources.add(c.source);
  const omega=key==='epa'||key==='dha';
  if(omega)assert.equal(f.omegaMethod[key==='epa'?0:1],c.source,id);
  const value=omega&&c.value!==null?Number((c.value*1000).toFixed(6)):c.value;
  assert.equal(f[key],value,id);
  if(['below-limit','trace'].includes(c.status))flags[key]=c.raw;
  if(['unquantified-sodium','pending'].includes(c.status))flags[key]=c.status;
  if(c.revision){
   assert.deepEqual([key,c.raw,c.value,c.revision.chapter],revisions[code],id);
   assert.ok(c.revision.originalSource&&c.revision.originalReference,id);
  }
 }
 assert.deepEqual(f.flags,flags,code);
 assert.deepEqual(new Set(f.aaSource.split(', ')),sources,code);
 const rev=revisions[code];
 assert.deepEqual(f.revision,rev?{[rev[0]]:rev[3]}:undefined,code);
 if(salz[code]){
  const [id,raw,na]=salz[code],c=index.component(code,'NACL');
  assert.equal(f.id,id);
  assert.equal(c.raw,raw);
  assert.equal(f.s,null);
  assert.equal(f.flags.s,'unquantified-sodium');
  assert.equal(f.flags.na,na);
  assert.equal(c.dependency.raw,na);
 }
}
assert.deepEqual(status,{value:3070,zero:469,'below-limit':61,trace:14,missing:65,'unquantified-sodium':4,pending:3});
assert.equal(M.contribution(25,index.component('H210100','CA').value),63.5);
console.log('Materia · 97 × 38 Felder, 9 betroffene Lebensmittel, 147 offene Beiträge, 22 andere Einträge unverändert.');
