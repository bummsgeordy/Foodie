// Das Etikett ist ein eigenständiges Lesebeispiel. Keine Ableitung von Tageszielen oder von Rezeptzutaten.
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const data=require('./alltag.json'),build=require('./build.cjs');
const materia=vm.runInNewContext(fs.readFileSync(__dirname+'/../materia/stand/rechner.js','utf8')+'\nMateria');
const {amount,scale,compare,daily}=require('./rechnen.cjs')(materia);
const pick=(id,i=0)=>data.supplements.find(x=>x.id===id).portions[i][1];
const near=(x,y)=>assert(Math.abs(x-y)<1e-8,x+' ≠ '+y);
assert.equal(data.version,1);
assert.match(data.checked,/^\d{4}-\d\d-\d\d$/);
assert.equal(data.meat.length,7);
assert.equal(new Set(data.meat.map(x=>x.anchor)).size,7);
assert.equal(new Set(data.meat.map(x=>x.atlas[0])).size,7);
for(const {anchor,atlas:[route,question]} of data.meat){
 assert.match(anchor,/^(aufschnitt|vergleich-[a-z]+)$/);
 assert.match(route,/^fleischersatz-[a-z]+$/);
 assert.match(question,/\?$/);
 assert.ok(build.js.includes(anchor)&&build.js.includes(route));
}
assert.equal(data.supplements.length,7);
assert.equal(data.drinks.length,4);
const products=data.meat.flatMap(g=>g.products);
assert.equal(new Set(products.map(row=>row.id)).size,15);
for(const row of products.concat(data.drinks,data.sweets,data.supplements)){
 assert.equal(new URL(row.url).protocol,'https:');
 assert(build.js.includes(row.url));
}
for(const v of ['','   ','0','-1','1,1.1','1,001','3e2','10.000','1.000,00','0.001','NaN','Infinity','10000'])assert.equal(amount(v),null);
for(const v of ['2,75',' 2.75 '])assert.equal(amount(v),2.75);
const half=scale({a:5,b:null,c:0},50);
assert.deepEqual(half,{a:2.5,b:null,c:0});
assert.equal(compare(null,0),null);
assert.equal(compare(0,0),0);
for(const group of data.meat){
 const last=group.products.at(-1);
 assert.equal(last.plant,false);
 const ks=['carbs','fiber','kcal','protein','salt','sat'];
 for(const row of group.products){
  assert.equal(row.plant,row!==last);
  assert.deepEqual(Object.keys(row.per100).sort(),ks);
  assert.deepEqual(scale(row.per100,100),row.per100);
  for(const n of [group.portion,.5,150,9999.99]){
   const out=scale(row.per100,n);
   for(const k of ks){
    const val=row.per100[k];
    if(val===null){assert.equal(out[k],null);continue}
    assert(Number.isFinite(val)&&val>=0);
    near(out[k],n/100*val);
   }
  }
 }
}
const [sausage,meat]=data.meat[1].products.map(x=>scale(x.per100,30));
near(sausage.sat,.21);near(meat.sat,2.13);near(sausage.protein,.66);near(meat.protein,3.9);
near(sausage.salt,.63);near(meat.salt,.63);assert.equal(meat.fiber,null);
assert.deepEqual(data.meat[0].products.map(r=>r.per100.sat),[.1,4.9,7]);
const drink=(id,ml)=>{const {kcal,sugar}=data.drinks.find(row=>row.id===id);return scale({kcal,sugar},ml)};
assert.deepEqual(drink('cola',500),{sugar:53,kcal:210});
assert.deepEqual(drink('colaZero',500),{sugar:0,kcal:1});
assert.deepEqual(drink('water',500),{sugar:0,kcal:0});
assert.deepEqual(scale(data.sweets.per100,10),{polyol:9.3,kcal:23.4});
assert.equal(daily([pick('fish')]).long,300);
assert.equal(daily([pick('algae')]).long,265);
assert.equal(daily([{oil:1000}]).long,null);
assert.equal(daily([{oil:1000,dha:30},pick('fish')]).long,null);
assert.equal(daily([{epa:0,dha:30}]).long,30);
assert.equal(daily([pick('fish',1),pick('depot',1)]).b6,11);
assert.equal(daily([pick('fish',1),pick('depot')]).b6,8.5);
const combination=daily([pick('liquid',1),pick('d')]);
assert.equal(combination.d,45);assert.equal(combination.iu,1800);
const algaeOil=data.supplements.find(row=>row.id==='liquid');
assert.equal(new URL(algaeOil.url).hash,'#page=2');
assert.equal(new URL(algaeOil.regulation).hostname,'eur-lex.europa.eu');
assert.equal(new URL(algaeOil.portionCautions['5 ml'].url).hostname,'www.bfr.bund.de');
assert.equal(combination.long,1767);assert.equal(daily([pick('liquid')]).long,354);
assert.deepEqual(daily([pick('creatine')]),{powder:3.5,creatine:3});
for(const p of data.supplements)for(const [,row] of p.portions){
 for(const n of Object.values(row))assert(Number.isFinite(n)&&n>=0);
 if('oil' in row)assert(row.epa+row.dha<=row.oil);
}
console.log('Etiketten · 7 Produktgruppen, 15 Packungen, 4 Getränke, Süßware, 7 Präparate, Formen und Tagesportionen geprüft');
