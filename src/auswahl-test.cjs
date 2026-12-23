// Prüft die erzeugte Website. Keine eigenen Kopien der Auswahl- oder Summenlogik.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {JSDOM}=require('jsdom');
const paths=require('../wege.json');
const read=f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8');
const base=(process.env.FOODIE_URL||'https://'+read('CNAME').trim()).replace(/\/?$/,'/');
const browser=new JSDOM(read(paths.bedarf),{url:base+paths.bedarf,runScripts:'outside-only',pretendToBeVisual:true});
const w=browser.window,d=w.document,$=id=>d.getElementById(id);
w.HTMLElement.prototype.scrollIntoView=w.scrollTo=()=>{};
w.matchMedia=()=>({matches:true,addEventListener(){}});
const errors=[];
w.addEventListener('error',event=>errors.push(event.error));
const settle=()=>new Promise(resolve=>setImmediate(resolve));
async function go(key,fragment=''){
 w.history.pushState(null,'',base+paths[key]+fragment);
 w.dispatchEvent(new w.PopStateEvent('popstate'));
 await settle();
 assert.equal(d.querySelector('main>section:not([hidden])').id,key);
}
function options(id){
 const el=$(id);
 assert(el.classList.contains('foodProxy'),id);
 return el.closest('.choiceField')?.querySelector('.foodChoices')||el.nextElementSibling;
}
const active=el=>el.querySelector('[aria-pressed=true]');
const choose=(id,value)=>options(id).querySelector('[data-option="'+value+'"]').click();
(async()=>{
 try{
  w.eval(read('foodie.js'));
  await settle();
  for(const key of ['fxSex','fxActivity','fxGoal','fxTraining']){
   assert.equal(options(key).children.length,$(key).options.length);
   assert.equal(active(options(key)).dataset.option,$(key).value);
  }
  active(options('fxSex')).dispatchEvent(new w.KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
  assert.equal($('fxSex').value,'1');
  choose('fxActivity',2);choose('fxTraining',2);
  assert.match($('fxProtein').textContent,/2[.]970/);
  assert(!w.location.href.includes('2970'));
  await go('tausch');
  assert($('swapChoices').open);
  $('swapPresets').querySelector('button').click();
  assert($('swapChoices').open);
  const sel=$('swapSel0'),entry=sel.closest('.foodEntry'),input=entry.querySelector('input');
  const before=sel.value;
  input.value='Keine passende Zutat';
  input.dispatchEvent(new w.Event('input',{bubbles:true}));
  assert.equal(sel.value,before);
  assert.match(entry.querySelector('small').textContent,/Kein Treffer/);
  input.value='kidneybohnen gekocht';
  input.dispatchEvent(new w.Event('input',{bubbles:true}));
  entry.querySelector('.foodHits button').click();
  assert.equal(sel.value,'40096');
  assert.equal(input.value,sel.selectedOptions[0].text);
  assert(entry.querySelector('.foodHits').hidden);
  await go('vergleich');
  assert($('qaSheet-vergleich').open);
  assert(d.querySelector('.qaPlan details').open);
  await go('portionen');
  assert($('qaSheet-portionen').open);
  assert.equal($('pfMore').getAttribute('aria-expanded'),'true');
  await go('visualisierungen','#handvoll');
  assert.equal($('vxToggle').getAttribute('aria-expanded'),'true');
  $('vxFilters').querySelector('[data-option="s"]').click();
  await settle();
  assert.match($('vxWhy').textContent,/Messgrenze/);
  assert(!/k\. A\./.test($('vxLead').textContent));
  assert.equal($('vxFilters').querySelector('select[data-v=key]').value,'s');
  await go('etikett');
  assert(!$('etFull').closest('details:not([open]),[hidden]'));
  $('etTable').querySelector('[data-et-key=protein]').click();assert.equal($('etKey').value,'protein');
  await go('teller');
  const mealSearch=$('ingredient').closest('.foodEntry').querySelector('input');
  const add=$('addMeal').querySelector('button.primary');
  const search=term=>{
   mealSearch.value=term;
   mealSearch.dispatchEvent(new w.Event('input',{bubbles:true}));
  };
  const id=$('ingredient').value;
  search('xyz');
  assert(add.disabled);
  $('addMeal').querySelector('.foodCancel').click();
  assert(!add.disabled);
  assert.equal($('ingredient').value,id);
  search('Apfel');
  assert(add.disabled);
  $('addMeal').querySelector('button[data-hit]').click();
  assert(!add.disabled);
  assert.match($('ingredient').selectedOptions[0].text,/Apfel/);
  d.querySelector('#teller [data-meal=muesli]').click();
  assert.match($('sum').textContent,/Salz · Teilsumme/);
  assert.match($('sum').textContent,/Natrium unter der/);
  d.querySelector('#teller [data-meal=pfanne]').click();
  assert.doesNotMatch($('sum').textContent,/Salz · Teilsumme/);
  await go('kochbuch');
  assert.equal($('kb-filterToggle').getAttribute('aria-expanded'),'true');
  choose('kb-time',20);
  assert.equal($('kb-time').value,'20');
  const recipes=w.cookBalance();
  assert.equal(recipes.length,34);
  assert.equal(recipes.find(r=>r.id==='hafer').salt,null);
  assert(Number.isFinite(recipes.find(r=>r.id==='sesam').salt));
  const guide=$('orientation').shadowRoot;
  w.addPlanRecipe('hafer');
  assert.equal(guide.getElementById('planSalt').textContent,'offen');
  assert.match(guide.getElementById('planGaps').textContent,/Teilsumme/);
  assert.equal(guide.getElementById('planSaltIdea').hidden,true);
  await settle();
  assert.deepEqual(errors,[]);
  console.log('OK · offene Vorgaben, Direktauswahl, Tastatur, Suche, Rangfolge und Teilsummen in Rezepten und Tagesplanung');
 }finally{w.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
