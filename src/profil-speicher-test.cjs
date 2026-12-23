// Neue Browserfenster mit dem tatsächlich erzeugten Skript und dem zuletzt
// explizit gespeicherten Formular öffnen. Keine nachgebaute Bedarfsformel.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {JSDOM}=require('jsdom');
const paths=require('../wege.json'),recipe=require('./kueche/adressen.json').sesam;
const read=f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8');
const base='https://'+read('CNAME').trim()+'/',script=read('foodie.js');
const key='foodie.bedarf.v1';
const example={fxAge:'40',fxHeight:'175',fxMass:'70',fxSex:'0',fxActivity:'0',fxTraining:'0',fxGoal:'0'};
const first={...example,fxHeight:'180',fxMass:'80'};
const training={...first,fxAge:'38',fxSex:'1',fxActivity:'2',fxTraining:'1',fxGoal:'2'};
const settle=()=>new Promise(resolve=>setImmediate(resolve));

async function open(url,stored,check,blocked=false){
 const dom=new JSDOM(read(url.endsWith('.html')?url:url+'index.html'),
  {url:base+url,runScripts:'outside-only',pretendToBeVisual:true});
 const w=dom.window,$=id=>w.document.getElementById(id);
 const store=w.localStorage,errors=[],writes=[];
 if(stored!=null)store.setItem(key,stored);
 store.setItem('test.einkauf','bleibt');
 const proto=w.Storage.prototype,set=proto.setItem;
 proto.setItem=function(name,value){
  writes.push(name);
  return set.call(this,name,value);
 };
 if(blocked)Object.defineProperty(w,'localStorage',{get(){throw new w.DOMException('Test','SecurityError')}});
 w.HTMLElement.prototype.scrollIntoView=w.scrollTo=()=>{};
 w.matchMedia=()=>({matches:true,addEventListener(){}});
 w.addEventListener('error',event=>errors.push(event.error));
 const fields=()=>Object.fromEntries(Object.keys(example).map(id=>[id,$(id).value]));
 const input=(id,value)=>{
  const field=$(id);
  if(field.type==='checkbox')field.checked=value;
  else field.value=value;
  for(const name of ['input','change'])field.dispatchEvent(new w.Event(name,{bubbles:true}));
 };
 try{
  w.eval(script);
  await settle();
  assert($('daySave')&&$('dayStorageStatus'),'Bedarfsrechner muss auch ohne Speicher starten');
  assert.deepEqual(writes,[],'Beim Start nichts speichern');
  assert.equal($('fxRisk').checked,false);
  await check({w,$,store,writes,fields,input});
  await settle();
  assert.equal(store.getItem('test.einkauf'),'bleibt');
  assert.equal(w.location.href,base+url,'Persönliche Angaben gehören in keine URL');
  assert.deepEqual(errors,[]);
  return store.getItem(key);
 }finally{w.close()}
}

(async()=>{
 const saved=await open(paths.bedarf,null,({w,$,input,store,writes})=>{
  input('fxHeight',180);input('fxMass',80);
  assert.deepEqual(writes,[]);
  assert.equal(store.getItem(key),null);
  assert.equal(w.foodieDay.get().kcal,2480);
  $('daySave').click();
  assert.deepEqual(JSON.parse(store.getItem(key)),first);
  assert($('dayStorageStatus').textContent.trim());
  for(const [id,value] of [['fxMass',''],['fxMass',80],['fxRisk',true]]){
   input(id,value);
   if(!w.foodieDay.get().valid)$('daySave').click();
  }
  assert.equal(w.foodieDay.get().valid,false);
  $('dayReset').click();
  assert(w.foodieDay.get().example);
  assert.deepEqual(writes,[key]);
  assert.deepEqual(JSON.parse(store.getItem(key)),first);
 });
 await open(paths.einstieg,saved,({w,$,fields})=>{
  const ui=id=>$('orientation').shadowRoot.getElementById(id);
  assert.deepEqual(fields(),first);
  assert.match(ui('dayNumbers').textContent,/2\.?480 kcal · 64 g/);
  assert.deepEqual([$('dailyK').value,$('dailyP').value,$('target').value],['2480','64','21']);
  assert(w.addPlanRecipe('sesam'));
  assert.equal(ui('planKcal').parentNode.querySelector('strong').textContent,'23 %');
  assert.equal(ui('planProtein').parentNode.querySelector('strong').textContent,'49 %');
 });
 await open(recipe,saved,({$})=>{
  assert.match($('kb-overview').textContent,/23 % Energie.*49 % Eiweiß/);
 });
 const changed=await open(paths.bedarf,saved,({$,input,store,writes})=>{
  input('fxAge',training.fxAge);
  for(const id of ['fxSex','fxActivity','fxTraining','fxGoal']){
   $(id).closest('.choiceField').querySelector('[data-option="'+training[id]+'"]').click();
  }
  assert.equal(store.getItem(key),saved);
  assert.deepEqual(writes,[]);
  $('daySave').click();
  assert.deepEqual(JSON.parse(store.getItem(key)),training);
 });
 const removed=await open(paths.bedarf,changed,({w,$,fields,store})=>{
  assert.deepEqual(fields(),training);
  for(const id of ['fxSex','fxActivity','fxTraining','fxGoal']){
   const active=$(id).closest('.choiceField').querySelector('[aria-pressed=true]');
   assert.equal(active.dataset.option,training[id]);
  }
  assert.equal($('dailyP').placeholder,'96–160');
  $('dayForget').click();
  assert.equal(store.getItem(key),null);
  assert.deepEqual(fields(),training);
  assert.equal(w.foodieDay.get().lo,96);
 });
 for(const raw of [removed,'{',JSON.stringify({...first,fxActivity:'99'}),JSON.stringify({...first,fxMass:'40'})]){
  await open(paths.bedarf,raw,({w,fields})=>{
   assert.deepEqual(fields(),example);
   assert(w.foodieDay.get().example);
  });
 }
 await open(paths.bedarf,null,({w,input})=>{
  input('fxHeight',180);input('fxMass',80);
  assert.equal(w.foodieDay.get().lo,64);
 },true);
 await open(paths.bedarf,saved,({w,$,input,store})=>{
  input('fxMass',75);
  w.Storage.prototype.setItem=()=>{throw new w.DOMException('Test','QuotaExceededError')};
  $('daySave').click();
  assert.equal(store.getItem(key),saved);
  assert.equal(w.foodieDay.get().lo,60);
  assert.match($('dayStorageStatus').textContent,/nicht|fehl|voll|gesperrt/i);
 });
 console.log('OK · Profil speichern, ändern, wiederherstellen, löschen, gesperrte Daten und Speicherfehler');
})().catch(err=>{console.error(err);process.exitCode=1});
