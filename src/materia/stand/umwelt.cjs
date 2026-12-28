// Materia · optionales Umweltmodul für den lokalen Build. Keine Datentabelle im Atlas.
// Der Schlüssel ist eine konkrete Zuordnung im freigegebenen Projekt, nie ein Namensvergleich.
'use strict';
const assert=require('node:assert/strict');
const version='1.0.0';
const quantities=['land','water','rock','prim'];
const valid=x=>Number.isFinite(x)&&x>=0;
function environment(data,foods){
 const rows=new Map(),used=new Set();
 for(const food of foods){
  const {id,n,code,unit}=food;
  assert.ok(Number.isSafeInteger(id)&&!rows.has(id),'Doppelte oder ungültige Lebensmittel-ID '+id);
  const item=data.foods[id];
  if(!item)continue;
  assert.ok(n===item.name&&(code??null)===item.code&&unit==='g','Umweltzuordnung prüfen für '+id);
  const entry=data.climate[item.reference];
  assert.ok(entry&&valid(entry.kgCO2e)&&entry.name&&Number.isInteger(entry.page),'Klimafaktor prüfen für '+id);
  const {shares}=entry;
  if(shares){
   const parts=Object.entries(shares);
   assert.ok(item.proxy&&parts.length>1&&parts.every(([key,x])=>x>0&&valid(x)&&valid(data.climate[key]?.kgCO2e)&&!data.climate[key].shares),'Mischung prüfen');
   const total=parts.reduce((s,[key,x])=>s+x*data.climate[key].kgCO2e,0);
   assert.ok(Math.abs(total-entry.kgCO2e)<1e-10&&Math.abs(parts.reduce((s,[,x])=>s+x,0)-1)<1e-10,'Mischungsverhältnis prüfen');
  }
  const r=item.table7===null?null:data.resources[item.table7];
  assert.ok(item.table7===null||quantities.every(k=>valid(r?.[k])),'Ressourcen prüfen für '+id);
  const factors={c:entry.kgCO2e};
  for(const key of quantities)factors[key]=r?.[key]??null;
  rows.set(id,Object.freeze({id,source:data.id,year:data.year,reference:item.reference,table7:item.table7,
   page:entry.page,proxy:item.proxy,status:item.proxy?'proxy':'matched',...factors}));
  used.add(String(id));
 }
 assert.equal(used.size,Object.keys(data.foods).length,'Umweltzuordnung ohne Lebensmittel');
 function lookup(id){return rows.get(id)??null}
 // Alle Faktoren gelten je kg Einkaufsgewicht. Gekochte Ware braucht eine eigene Zuordnung.
 function portion(id,grams,key='c'){
  assert.ok(valid(grams)&&['c',...quantities].includes(key),'Einkaufsgewicht in Gramm und Umweltgröße prüfen');
  const factor=lookup(id)?.[key];
  return factor==null?null:grams*factor/1000;
 }
 return Object.freeze({lookup,portion});
}
module.exports={environment,version};
