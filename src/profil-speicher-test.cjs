// Neue Browserfenster mit dem tatsächlich erzeugten Skript und dem zuletzt
// explizit gespeicherten Formular öffnen. Keine nachgebaute Bedarfsformel.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {JSDOM}=require('jsdom');
const paths=require('../wege.json'),recipe=require('./kueche/adressen.json').sesam;
const read=f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8');
const base='https://'+read('CNAME').trim()+'/',script=read('foodie.js');
const key='foodie.bedarf.v1';
const example={fxAge:'40',fxHeight:'175',fxMass:'70',fxSex:'0',fxActivity:'0',fxTraining:'0',fxGoal:'0',fxProteinBasis:'dge'};
const first={...example,fxHeight:'180',fxMass:'80'};
const legacy=JSON.stringify({...first,fxProteinBasis:undefined});
const author={...first,fxProteinBasis:'author'};
const training={...first,fxAge:'38',fxSex:'1',fxActivity:'2',fxTraining:'1',fxGoal:'0'};
const invalidChoices=[...['','DGE','other',null,1,['author']].map(fxProteinBasis=>({...first,fxProteinBasis})),
 {...training,fxProteinBasis:'author'}].map(value=>JSON.stringify(value));
const settle=()=>new Promise(resolve=>setImmediate(resolve));

async function open(url,stored,check,blocked=false){
 const dom=new JSDOM(read(url.endsWith('.html')?url:url+'index.html'),
  {url:base+url,runScripts:'outside-only',pretendToBeVisual:true});
 const w=dom.window,$=id=>w.document.getElementById(id);
 const store=w.localStorage,errors=[],writes=[],requests=[];
 // Die Eingaben dürfen das Gerät auch bei der Dateiauswahl nicht verlassen.
 w.fetch=()=>requests.push('fetch');
 w.XMLHttpRequest.prototype.send=()=>requests.push('XMLHttpRequest');
 w.navigator.sendBeacon=()=>requests.push('sendBeacon');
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
 const fields=()=>Object.fromEntries(Object.keys(example).map(id=>[id,id==='fxTraining'?String(Number($(id).checked)):$(id).value]));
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
  const sendFile=async raw=>{
   const file=typeof raw==='string'?new w.File([raw],'test.json',{type:'application/json'}):raw;
   const picker=$('dayFile');
   Object.defineProperty(picker,'files',{value:[file],configurable:true});
   for(const name of ['input','change'])picker.dispatchEvent(new w.Event(name,{bubbles:true}));
   await settle();
  };
  const exportFile=async()=>{
   let blob,download;
   w.URL.createObjectURL=value=>{blob=value;return 'blob:lokal'};
   w.URL.revokeObjectURL=()=>{};
   w.HTMLAnchorElement.prototype.click=function(){download=this};
   $('dayExport').click();
   assert.equal(download.download,'foodie-bedarf.json');
   assert.equal(download.href,'blob:lokal');
   assert.equal(blob.type,'application/json');
   return blob.text();
  };
  const choose=basis=>w.document.querySelector('[data-protein-basis="'+basis+'"]').click();
  await check({w,$,store,writes,fields,input,sendFile,exportFile,choose});
  await settle();
  assert.equal(store.getItem('test.einkauf'),'bleibt');
  assert.equal(w.location.href,base+url,'Persönliche Angaben gehören in keine URL');
  assert.deepEqual(requests,[],'Profilaktionen dürfen keine Netzwerkaufrufe auslösen');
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
  const ui=id=>$(id)||$('orientation').shadowRoot.getElementById(id);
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
 // Das Beispielgewicht bleibt als Beispiel erkennbar, auch nach Neuladen.
 await open(paths.vergleich,JSON.stringify({...example,fxProteinBasis:'author'}),({w,$})=>{
  assert(w.foodieDay.get().example);
  assert.equal($('target').value,'28');
  assert.equal($('dailyP').value,'84');
  assert(!$('dayReset').hidden);
 });
 // Nur die Eiweißwahl ändern, das alte Profil erst auf ausdrücklichen Wunsch ersetzen.
 const preferred=await open(paths.bedarf,legacy,({w,$,fields,writes,store,choose})=>{
  assert.deepEqual(fields(),first);
  assert.equal(w.foodieDay.get().lo,64);
  choose('author');
  assert.deepEqual(fields(),author);
  assert.equal(w.foodieDay.get().lo,96);
  assert.equal(w.foodieDay.get().kcal,2480);
  assert.equal(store.getItem(key),legacy);
  assert.deepEqual(writes,[]);
  $('daySave').click();
  assert.deepEqual(JSON.parse(store.getItem(key)),author);
  choose('dge');
  assert.equal(w.foodieDay.get().lo,64);
  $('dayRestore').click();
  assert.equal(w.foodieDay.get().lo,96);
  $('dayReset').click();
  assert.deepEqual(fields(),example);
  assert.equal(w.foodieDay.get().lo,56);
  assert.deepEqual(writes,[key]);
 });
 await open(recipe,preferred,({w,$,fields})=>{
  assert.deepEqual(fields(),author);
  assert.equal(w.foodieDay.get().lo,96);
  assert.match($('kb-overview').textContent,/23 % Energie.*33 % Eiweiß/);
 });
 await open(paths.einstieg,preferred,({w,$})=>{
  assert.equal($('dailyP').value,'96');
  assert(w.addPlanRecipe('sesam'));
  const ui=$('orientation').shadowRoot;
  assert.equal($('planProtein').parentNode.querySelector('strong').textContent,'33 %');
 });
 await open(paths.bedarf,preferred,async({w,$,fields,writes,store,sendFile,exportFile})=>{
  const file=await exportFile();
  assert.deepEqual(JSON.parse(file),author);
  await sendFile(legacy);
  assert.deepEqual(fields(),first);
  assert.equal(w.foodieDay.get().lo,64);
  await sendFile(file);
  assert.deepEqual(fields(),author);
  assert.equal(w.foodieDay.get().lo,96);
  assert.equal(store.getItem(key),preferred);
  assert.deepEqual(writes,[]);
 });
 await open(paths.bedarf,JSON.stringify({...first,fxTraining:'2',fxGoal:'2'}),({$,fields,writes,w})=>{
  assert.deepEqual(fields(),first);
  assert.match($('dayStorageStatus').textContent,/Sportzuschlag/);
  assert.equal(w.foodieDay.get().kcal,2480);
  assert.deepEqual(writes,[]);
 });
 const changed=await open(paths.bedarf,saved,({$,input,store,writes})=>{
  input('fxAge',training.fxAge);
  $('fxTraining').click();
  for(const id of ['fxSex','fxActivity','fxGoal']){
   $(id).closest('.choiceField').querySelector('[data-option="'+training[id]+'"]').click();
  }
  assert.equal(store.getItem(key),saved);
  assert.deepEqual(writes,[]);
  $('daySave').click();
  assert.deepEqual(JSON.parse(store.getItem(key)),training);
 });
 const oldHigherWeight={...first,fxMass:'90'};
 await open(paths.bedarf,JSON.stringify(oldHigherWeight),async({w,$,fields,sendFile,store})=>{
  assert.deepEqual(fields(),oldHigherWeight);
  assert(!w.foodieDay.get().valid);
  assert.match($('dayStorageStatus').textContent,/Tagesanteile.*offen/);
  $('dayReset').click();
  await sendFile(JSON.stringify(oldHigherWeight));
  assert.deepEqual(fields(),oldHigherWeight);
  assert.equal(w.foodieDay.get().lo,null);
  assert.match($('dayFileStatus').textContent,/Tagesanteile.*offen/);
  assert.deepEqual(JSON.parse(store.getItem(key)),oldHigherWeight);
 });
 const removed=await open(paths.bedarf,changed,({w,$,fields,store})=>{
  assert.deepEqual(fields(),training);
  for(const id of ['fxSex','fxActivity','fxGoal']){
   const active=$(id).closest('.choiceField').querySelector('[aria-pressed=true]');
   assert.equal(active.dataset.option,training[id]);
  }
  assert.equal($('dailyP').placeholder,'96–160');
  $('dayForget').click();
  assert.equal(store.getItem(key),null);
  assert.deepEqual(fields(),training);
  assert.equal(w.foodieDay.get().lo,96);
 });
 for(const raw of [removed,'{',...invalidChoices,JSON.stringify({...first,fxActivity:'99'}),JSON.stringify({...first,fxMass:'40'})]){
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
 // Einen gespeicherten Stand ohne Neuladen übernehmen, auch nach einer
 // Änderung im anderen Tab. Das laufende Beispiel erst auf Klick ersetzen.
 await open(paths.bedarf,saved,async({w,$,fields,input,writes,store})=>{
  assert(!$('dayRestore').hidden&&$('dayRestore').disabled);
  input('fxMass',75);
  assert(!$('dayRestore').disabled);
  $('dayRestore').click();
  assert.deepEqual(fields(),first);
  assert.equal(w.foodieDay.get().lo,64);
  assert.deepEqual(writes,[]);
  store.setItem(key,changed);
  w.dispatchEvent(new w.StorageEvent('storage',{key,newValue:changed}));
  assert.deepEqual(fields(),first);
  $('dayRestore').click();
  await settle();
  assert.deepEqual(fields(),training);
  assert.equal(w.foodieDay.get().lo,96);
  assert.equal($('fxGoal').closest('.choiceField').querySelector('[aria-pressed=true]').dataset.option,training.fxGoal);
  $('dayForget').click();
  assert($('dayRestore').hidden);
 });
 // Exportiert wird das aktuelle Formular, auch wenn im Browser
 // etwas anderes gespeichert ist. Datei und Browserkopie bleiben getrennt.
 let exported;
 await open(paths.bedarf,saved,async({w,$,fields,sendFile,exportFile,store,writes,input})=>{
  for(const [id,value] of Object.entries(training))if(id!=='fxProteinBasis')input(id,value);
  exported=await exportFile();
  assert.deepEqual(JSON.parse(exported),training);
  $('dayReset').click();
  assert.deepEqual(fields(),example);
  let asked=false;
  $('dayFile').click=()=>{asked=true};
  $('dayImport').click();
  assert(asked);
  await sendFile(exported);
  assert.match($('dayFileStatus').textContent,/Datei übernommen/);
  assert.deepEqual(fields(),training);
  assert.equal(w.foodieDay.get().lo,96);
  assert.equal($('dailyP').placeholder,'96–160');
  for(const id of ['fxSex','fxActivity','fxGoal']){
   const active=$(id).closest('.choiceField').querySelector('[aria-pressed=true]');
   assert.equal(active.dataset.option,training[id]);
  }
  assert.equal(store.getItem(key),saved);
  assert.deepEqual(writes,[]);
  $('dayRestore').click();
  assert.deepEqual(fields(),first);
  input('fxRisk',true);
  assert($('dayExport').disabled&&$('dayRestore').disabled&&$('dayImport').disabled);
  await sendFile(exported);
  assert($('fxRisk').checked);
  assert.deepEqual(fields(),first);
  assert(!w.foodieDay.get().valid);
  assert.deepEqual(writes,[]);
 });
 await open(paths.bedarf,null,async({w,$,sendFile,fields,writes})=>{
  assert($('dayRestore').hidden);
  assert(!$('dayImport').disabled);
  await sendFile(exported);
  assert.deepEqual(fields(),training);
  assert.equal(w.foodieDay.get().lo,96);
  assert($('daySave').disabled);
  assert.deepEqual(writes,[]);
 },true);
 await open(paths.bedarf,saved,async({w,$,input,sendFile,fields,store,writes})=>{
  input('dailyP',88);
  const old=w.foodieDay.revision();
  for(const raw of ['','{','[]','null',exported.repeat(50),...invalidChoices,...[
   {...training,fxTraining:'3'},{...training,fxDiabetes:true},{...training,fxAge:undefined},{...training,fxAge:42},{...training,fxRisk:false},
   {...training,fxMass:'80.12'},{...training,fxAge:'12'},{...training,fxGoal:'99'},
   {...first,fxMass:'40'},{...first,fxGoal:'3'}
  ].map(v=>JSON.stringify(v))]){
   await sendFile(raw);
   assert.match($('dayFileStatus').textContent,/gültige Foodie/);
   assert.deepEqual(fields(),first);
   assert.equal(w.foodieDay.revision(),old);
   assert.equal($('dailyP').value,'88');
   assert.equal(store.getItem(key),saved);
  }
  // Ein später eintreffendes Ergebnis darf Eingaben nicht überschreiben.
  let finish;
  await sendFile({size:200,text:()=>new Promise(resolve=>{finish=resolve})});
  input('fxMass',75);
  finish(exported);
  await settle();
  assert.equal($('fxMass').value,'75');
  assert.equal(w.foodieDay.get().lo,60);
  await sendFile({size:20,text:()=>Promise.reject(new Error('Datei fehlt'))});
  assert.match($('dayFileStatus').textContent,/nicht lesen/);
  assert.equal($('fxMass').value,'75');
  assert.deepEqual(writes,[]);
 });
 console.log('OK · Profil mit Eiweißwahl, alte Browserkopien und Dateien, Rezepte, Tagesplan, Eingabeschutz und Speicherfehler');
})().catch(err=>{console.error(err);process.exitCode=1});
