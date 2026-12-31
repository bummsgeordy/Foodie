const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {JSDOM}=require('jsdom');
const {bedarf}=require('../../wege.json');
const read=f=>fs.readFileSync(path.resolve(__dirname,'../..',f),'utf8');
const root=(process.env.FOODIE_URL||'https://'+read('CNAME').trim()).replace(/\/?$/,'/');
const url=root+bedarf;
const browser=new JSDOM(read(bedarf),{url,runScripts:'outside-only',pretendToBeVisual:true});
const w=browser.window,$=id=>w.document.getElementById(id);
w.HTMLElement.prototype.scrollIntoView=w.scrollTo=()=>{};
w.matchMedia=()=>({matches:true,addEventListener(){}});
const errors=[];
w.addEventListener('error',e=>errors.push(e.error));
try{
 // Nur in dieser Testinstanz auch die ungerundeten Rückgabewerte abfragen.
 const marker='function dailyEnergy(profile){';
 w.eval(read('foodie.js').replace(marker,'window.probe={Materia,dailyEnergy};'+marker));
 const {Materia:M,dailyEnergy}=w.probe;
 const set=(id,value)=>{
  const el=$('fx'+id);
  if(el.type==='checkbox')el.checked=value;
  else el.value=value;
  el.dispatchEvent(new w.Event('input',{bubbles:true}));
 };
 const defaults={Age:40,Mass:70,Height:175,Sex:0,Activity:0,Training:0,Goal:0,Risk:false};
 const profile=changes=>{
  for(const [key,value] of Object.entries({...defaults,...changes}))set(key,value);
 };
 const output=()=>$('fxProtein').textContent;
 const extended=()=>output().includes('außerhalb des Eingabebereichs des Nährstoffatlas');
 const energy=()=>Number($('prDaily').textContent.replace(/\D/g,''));
 const exampleOnly=()=>{
  assert.equal(w.foodieDay.get().valid,false);
  assert.match(output(),/Energieverbrauch/);
  assert(!$('fxProtein').querySelector('.prLine,.prMeal,#prDaily'));
 };
 const blocked=()=>{
  assert($('fxProtein').querySelector('.fxNotice'));
  assert(!$('fxProtein').querySelector('.prAnswer,.prLine,.prMeal,[data-meal-protein],#prDaily,#prPal'));
  assert.doesNotMatch(output(),/\d+\s*(g|kcal)\b/);
 };
 assert.equal(energy(),2320);
 const independent=$('prExample').textContent;
 const base={age:40,kg:70,cm:175};
 for(const change of [{age:18},{age:111},{age:96.5},{kg:301},{cm:119},{cm:231},{age:96,sex:''},{cm:120,training:9}]){
  assert.equal(dailyEnergy({...base,sex:0,activity:0,training:0,...change}),null);
 }
 const expected=[[2320,2650,2980,3480],[1980,2260,2550,2970]];
 for(const sex of [0,1])for(const activity of [0,1,2,3]){
  const atlas=M.calculate(M.normalized({...base,sex:1-sex,activity}));
  set('Sex',sex);set('Activity',activity);
  for(const training of [0,1]){
   set('Training',!!training);
   const result=dailyEnergy({...base,sex,activity,training});
   assert(result.ok);
   assert.equal(result.raw,atlas.raw);
   assert.equal(energy(),expected[sex][activity]);
   assert.equal($('prPal').textContent,'PAL '+[1.4,1.6,1.8,2.1][activity].toFixed(1).replace('.',','));
   assert.equal(w.foodieDay.get().scope,'Tagesmodell');
   assert.equal(w.foodieDay.get().lo,training?84:56);
   assert.equal(w.foodieDay.get().hi,training?140:56);
  }
 }
 profile();set('Diabetes',true);
 assert.match(output(),/Typ-2-Diabetes.*2.320 kcal/);
 assert.equal(w.foodieDay.get().valid,false);
 assert($('daySave').disabled&&$('dayImport').disabled);
 set('Risk',true);blocked();set('Risk',false);set('Diabetes',false);
 for(const age of [19,64,65,95]){
  profile({Age:age});
  const p=M.protein(70,age);
  assert.equal(p.dge,age<65?56:70);
  assert.equal(p.efsa.toFixed(1),'58.1');
  assert.equal($('fxProtein').querySelector('.prAnswer strong').textContent,p.dge+' g');
  assert.equal($('fxProtein').querySelector('.prMeal button').dataset.mealProtein,String(Math.round(p.dge/3)));
  assert.deepEqual([...$('fxProtein').querySelectorAll('.prLine b')].map(e=>e.textContent),[p.dge+' g','58 g','84–112 g']);
  assert.equal(extended(),false);
 }
 // Exakt an den technischen Grenzen sowie im größeren Foodie-Bereich.
 for(const [Age,Height,Mass,Goal,kcal,wider] of [
  [40,130,35,0,1770,false],[40,220,220,3,4680,false],
  [96,175,70,0,2050,true],[110,120,30,0,1350,true],[40,221,105,0,2870,true],
  [40,129,34,0,1750,true],[40,210,221,3,4690,true],[40,230,300,3,5940,true]
 ]){
  profile({Age,Height,Mass,Goal});
  assert.equal(energy(),kcal);
  assert.equal(extended(),wider);
  assert.equal(w.foodieDay.get().foodie,wider);
  assert.doesNotMatch(output(),/bisherigen Foodie-Formel/);
  set('Training',true);
  assert.equal(energy(),kcal);
  assert.equal(extended(),wider);
  set('Risk',true);blocked();
  assert.equal(w.foodieDay.get().valid,false);
  assert.equal(extended(),false);
 }
 // Auch bei rein erläuternden Angaben den weiteren Bereich nennen. Keine Tagesziele weitergeben.
 profile({Age:96,Mass:85});exampleOnly();assert(extended());
 profile({Age:96});set('Diabetes',true);
 assert(extended());assert.equal(w.foodieDay.get().valid,false);
 set('Risk',true);blocked();set('Diabetes',false);
 profile({Age:96,Mass:60,Training:1});blocked();assert.equal(extended(),false);
 profile({Age:65,Training:1});
 assert.match(output(),/Schätzwert/);
 assert.match(output(),/ältere Sporttreibende/);
 assert.equal(w.foodieDay.get().lo,70);
 assert.equal(w.foodieDay.get().hi,70);
 profile({Mass:45});blocked();assert.match(output(),/zeitnah ärztlich/);
 profile({Mass:64,Height:160});exampleOnly();assert.match(output(),/25 bis unter 30/);
 profile({Mass:76.8,Height:160});exampleOnly();assert.match(output(),/Atlas-Modell.*65,3 kg.*52 g.*54 g/);
 set('SkipModel',true);assert.doesNotMatch(output(),/Atlas-Modell/);
 set('SkipModel',false);assert.match(output(),/Atlas-Modell/);
 profile({Mass:64.8,Height:180,Age:65});assert.equal(w.foodieDay.get().lo,65);
 profile({Mass:110});exampleOnly();assert.match(output(),/Atlas-Modell/);
 profile({Mass:85,Training:1});exampleOnly();assert.doesNotMatch(output(),/1,2–2,0/);
 profile({Mass:85});
 exampleOnly();assert.match(output(),/kein pauschales Bezugsgewicht/);
 assert(!$('fxProtein').querySelector('.prLine b,.prMeal'));
 set('Goal',1);assert.match(output(),/102–136 g/);
 profile({Mass:110,Height:170,Goal:3});assert.match(output(),/82–123 g/);
 set('Risk',true);blocked();
 for(const changes of [
  {Risk:true},{Age:18},{Age:111},{Age:23.5},{Height:119},{Height:231},{Mass:29.9},{Mass:300.1},
  {Mass:45},{Age:65,Mass:60},{Mass:210,Goal:3},
  {Age:65,Mass:85,Goal:1},{Mass:100,Goal:1},{Age:65,Training:1,Risk:true},
  ...Object.keys(defaults).filter(k=>!['Risk','Training','Goal'].includes(k)).map(k=>({[k]:''}))
 ]){
  profile();assert.equal(energy(),2320);
  for(const [key,value] of Object.entries(changes))set(key,value);
  blocked();
  assert.equal($('prExample').textContent,independent);
 }
 profile();assert.equal(energy(),2320);
 assert.equal(w.location.href,url);
 assert.deepEqual(errors,[]);
 console.log('OK · Materia und Foodie, 8 Atlasprofile, 16 Sportkombinationen, Bezugsgewichte, Eingabegrenzen und Risikosperren');
}finally{w.close()}
