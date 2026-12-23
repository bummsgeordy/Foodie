// Eingaben, Navigation und Tagesanteile im ausgelieferten Skript prüfen.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {JSDOM}=require('jsdom');
const paths=require('../wege.json');
const read=f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8');
const base='https://'+read('CNAME').trim()+'/';
const browser=new JSDOM(read('index.html'),{url:base,runScripts:'outside-only',pretendToBeVisual:true});
const w=browser.window,$=id=>w.document.getElementById(id);
w.HTMLElement.prototype.scrollIntoView=w.scrollTo=()=>{};
w.matchMedia=()=>({matches:true,addEventListener(){}});
const errors=[];
w.addEventListener('error',event=>errors.push(event.error));
const settle=()=>new Promise(resolve=>setImmediate(resolve));
async function go(key){
 w.history.pushState(null,'',base+paths[key]);
 w.dispatchEvent(new w.PopStateEvent('popstate'));
 await settle();
}
function input(id,n){
 const field=$(id);
 if(field.type==='checkbox')field.checked=n;
 else field.value=n;
 field.dispatchEvent(new w.Event('input',{bubbles:true}));
 field.dispatchEvent(new w.Event('change',{bubbles:true}));
}
(async()=>{
 try{
  w.eval(read('foodie.js'));
  await settle();
  const ui=id=>$('orientation').shadowRoot.getElementById(id);
  const portion=id=>ui('plan'+id).parentNode.querySelector('strong').textContent;
  const shares=()=>[portion('Kcal'),portion('Protein')];
  const fields=()=>[$('dailyK').value,$('dailyP').value];
  assert.equal(w.foodieDay.get().example,true);
  assert.match(ui('dayNumbers').textContent,/2\.?320 kcal · 56 g/);
  const personal=()=>w.foodieDay.proteinPlan()?.lo??null;
  assert.equal(personal(),84);
  assert.equal(w.foodieDay.references().protein.source,'DGE-Empfehlung');
  assert.match($('fxProtein').querySelector('.prAuthor').textContent,/1,2 g.+84 g/);
  assert.equal($('fxProtein').querySelector('.prDailyCompare a').href,'https://naehrstoffatlas.engert.me/#vergleich-protein');
  assert(w.addPlanRecipe('sesam'));
  assert.equal(ui('planAuthor').querySelector('strong').textContent,'38 %');
  assert.equal(ui('planAuthor').hidden,false);
  assert.deepEqual(shares(),['25 %','56 %']);
  await go('bedarf');
  input('fxAge',65);
  assert.equal(personal(),null);
  assert.equal(ui('planAuthor').hidden,true);
  assert.equal(w.foodieDay.references().protein.source,'DGE · Schätzwert');
  input('fxAge',64);
  assert.equal(personal(),84);
  input('fxAge',40);
  input('fxMass',80);
  assert.equal(personal(),null);
  input('fxHeight',180);
  assert.equal(personal(),96);
  assert.equal(ui('planAuthor').querySelector('strong').textContent,'33 %');
  assert($('fxProtein').querySelector('[data-meal-protein="32"]'));
  input('fxMass',80);
  assert.equal(w.foodieDay.get().example,false);
  assert.deepEqual(fields(),['2480','64']);
  assert.deepEqual(shares(),['23 %','49 %']);
  assert.match(ui('dayNumbers').textContent,/2\.?480 kcal · 64 g/);
  assert.equal($('target').value,'21');
  await go('teller');
  input('dailyP',100);
  assert.equal($('dayFollow').hidden,false);
  assert.equal(w.foodieDay.get().lo,64);
  assert.deepEqual(shares(),['23 %','49 %']);
  $('dayFollow').click();
  assert.deepEqual(fields(),['2480','64']);
  await go('bedarf');
  input('fxTraining',1);
  assert.equal(personal(),null);
  assert.equal(ui('planAuthor').hidden,true);
  assert(!$('fxProtein').querySelector('.prAuthor'));
  assert.equal($('dailyP').placeholder,'96–160');
  assert.equal(portion('Protein'),'20–33 %');
  assert.match(ui('dayNumbers').textContent,/96–160 g/);
  for(const [id,value] of [['fxRisk',true],['fxMass','']]){
   input(id,value);
   assert.equal(w.foodieDay.get().valid,false);
   assert.equal(personal(),null);
   assert.equal(ui('planAuthor').hidden,true);
   assert.deepEqual(fields(),['','']);
   assert.deepEqual(shares(),['','']);
   assert.equal($('daily').textContent,'');
   assert.equal(ui('dayNumbers').textContent,'Angaben prüfen');
   $('dayReset').click();
   assert.deepEqual(fields(),['2320','56']);
   assert.deepEqual(shares(),['25 %','56 %']);
   assert.equal(w.foodieDay.get().example,true);
  }
  assert.deepEqual(errors,[]);
  console.log('Tageswerte · Beispiel, eigener Bedarf, Tagesplan, Mahlzeit, Spanne und Rücksetzung OK');
 }finally{w.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
