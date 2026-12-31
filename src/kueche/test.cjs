const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');

const root=process.env.FOODIE_TEST_URL||'http://127.0.0.1:8481/';
const recipePaths=require('./adressen.json');
const recipeURL=id=>new URL(recipePaths[id],root).href;
(async()=>{
 const engine=process.argv[2]||'webkit';
 const browser=await ({chromium,webkit})[engine].launch({headless:true,...(engine==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 const errors=[];
 try{
 const p=await browser.newPage({isMobile:true,hasTouch:true,locale:'de-DE'});
 p.on('pageerror',err=>errors.push(err.message));
 const pause=(n=150)=>p.waitForTimeout(n);
 const go=async path=>{await p.goto(new URL(path,root).href);await pause(170)};

 const size=async(width,height)=>p.setViewportSize({width,height});
 {

await go('alltag-kochbuch.html');
assert.equal(await p.locator('.kbCard').count(),25);
assert.deepEqual(await p.locator('.kbMealHeading').allTextContents(),['Frühstück 2','Vorspeise 1','Hauptmahlzeit 18','Abendessen 2','Snack 1']);
assert.equal(await p.locator('#kb-list .kbShown').count(),20);
assert.equal(await p.locator('#kb-list .kbOther a:not(.kbShown)').count(),27);
const views=await p.locator('#kb-list a[data-recipe]').evaluateAll(all=>all.map(a=>a.href));
assert.equal(views.length,35);
assert.deepEqual(new Set(views),new Set(Object.keys(recipePaths).map(recipeURL)));
const cycle=async w=>await p.evaluate(({views,w,sesam})=>{
 let bad=[],clipped=[],incomplete=0;
 const sel=s=>document.querySelector(s),el=id=>document.getElementById('kb-'+id);
 const act=url=>{history.pushState(null,'',url);window.dispatchEvent(new PopStateEvent('popstate'))};
 const check=(step,targets)=>{
  if(document.documentElement.scrollWidth>innerWidth+1)bad.push([location.pathname,step,innerWidth,document.documentElement.scrollWidth]);
  for(const el of document.querySelectorAll(targets)){
   if(el.clientWidth&&el.scrollWidth>el.clientWidth+2)clipped.push([location.pathname,step,el.id||el.className,el.clientWidth,el.scrollWidth]);
  }
 };
 for(const url of views){
  act(url);
  check('Rezeptkopf','.kbHead,.kbHeading,.kbHeading h1,#kb-proteins,#kb-proteins [data-protein],.kbActions,#kb-cook,#kb-meta,.kbPlanLine');
  const cover=el('intro').querySelector('img').getBoundingClientRect();
  const firstStep=el('work').getBoundingClientRect().top+scrollY;
  const launch=el('cook').getBoundingClientRect().bottom+scrollY;
  if(!cover.width||cover.width>(w<480?90:121)||cover.height>121)bad.push([url,'Rezeptfoto',cover.width,cover.height]);
  if(launch>440||firstStep>735)bad.push([url,'Langer Vorspann',launch,firstStep]);
  if(!el('heading').contains(sel('#kochbuch h1'))||!el('classic').contains(el('origin'))||
     !el(w<=980?'classic':'intro').contains(el('caption'))||
     el('goal').contains(el('overview'))!==(w<=980))bad.push([url,'Anordnung Rezeptkopf, Quelle oder Tagesbilanz']);
  const title=sel('#kochbuch h1').textContent;
  if(el('views')||el('graph')||el('clock').hidden||!title||title==='Rezepte')bad.push([url,'Zeitplan als einzige Ansicht']);
  if(el('metric').querySelector('[aria-pressed=true]').dataset.metric!=='kcal')bad.push([url,'Energie als Vorgabe']);
  if(el('dayRows').hidden||el('dayRows').querySelectorAll('[data-day-key]').length!==8||el('fastMetrics').hidden)bad.push([url,'Gesamtansicht als Vorgabe']);
  const directions=[...el('directions').children];
  const tasks=[...el('work').querySelectorAll('[data-task]')];
  if(tasks.length!==6||tasks.some(t=>!(+t.dataset.end>+t.dataset.start)))bad.push([url,'Zeitfenster']);
  const time=parseInt(el('meta').textContent);
  for(const [index,t] of tasks.entries()){
   const timing=t.querySelector('small').textContent.replace(/\s+/g,' ');
   const start=+t.dataset.start?'Start nach '+t.dataset.start+' Min.':'Sofort starten';
   if(!timing.includes(start+' Dauer '+(t.dataset.end-t.dataset.start)+' Min.'))bad.push([url,timing]);
   const line=directions[index];
   if(!line||line.dataset.step!==t.dataset.task||line.querySelector('h3').textContent!==t.querySelector('strong').textContent||
      !line.querySelector('p:last-child').textContent.trim()||
      line.querySelector('p:last-child').textContent!==t.querySelector('.kbTaskLong').textContent||+t.dataset.end>time)bad.push([url,'Textanleitung',index]);
  }
  const boxes=tasks.map(b=>b.getBoundingClientRect());
  if(boxes.some((a,i)=>boxes.slice(i+1).some(b=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top)))bad.push([url,'Überlagerung']);
  if(el('work').offsetHeight>940)bad.push([url,'Zu hoch',el('work').offsetHeight]);
  check('Zeitplan','#kb-clock,#kb-work .kbTask,#kb-work .kbTaskHead');
  for(const a of el('work').querySelectorAll('.kbTaskSpace span')){
   if(getComputedStyle(a).visibility==='visible'&&a.getBoundingClientRect().bottom>a.parentNode.getBoundingClientRect().bottom+1)bad.push([url,'Text zu lang',a.innerText]);
  }
  el('proof').open=true;
  check('Quellen','#kb-template,#kb-template li,#kb-origin,#kb-readProof');
  if(!el('template').querySelector('a[href^="https://"]'))bad.push([url,'Rezeptbeleg']);
  el('proof').open=false;
  check('Zutaten','#kb-ingredients,#kb-ingredients li,.kbIngredientGroup,.kbIngredientGroup h3,#kb-ingredientMode');
  check('Anleitung','#kb-classic,#kb-directions li,#kb-jump,#kb-jump button');
  const area=el('work').getBoundingClientRect();
  const links=[...el('edges').querySelectorAll('g[data-to]')];
  if(links.filter(g=>!g.classList.contains('kbPrep')).length!==5)bad.push([url,'Zutatenpfeile',links.length]);
  for(const g of links){
   const {from,to}=g.dataset,stem=g.firstElementChild,length=stem.getTotalLength();
   const b=tasks.find(t=>t.dataset.task===to).getBoundingClientRect();
   const end=stem.getPointAtLength(length);
   if(end.x+area.x<b.x-4||end.x+area.x>b.right+2||end.y+area.y<b.y-4||end.y+area.y>b.bottom)bad.push([url,'Pfeilziel',from,to]);
   for(let y=1;y<length;y+=4){
    const p=stem.getPointAtLength(y),x=area.x+p.x,v=area.y+p.y;
    if(boxes.some(box=>box.left+1<x&&box.right-1>x&&box.top+1<v&&box.bottom-1>v)){
     bad.push([url,'Pfeil kreuzt Karte',from,to]);break;
    }
   }
  }
  if(url===sesam&&![1,2].every(i=>links.some(g=>+g.dataset.from===i&&g.dataset.to==='4')))bad.push([url,'Beide Zutaten zum Glasieren']);
  if(/NaN|undefined|\[object Object\]/.test(el('page').innerText))bad.push([url,'NaN']);
  if(sel('[data-k="price"]').textContent.includes('Teil'))bad.push([url,'Preis']);
  if(el('allFacts').querySelector('[data-k="co2"]').textContent.includes('Teil'))incomplete++;
  check('start','#kb-work .kbTask,#kb-work .kbTaskSum,#kb-goal,#kb-scope,#kb-readout,#kb-fastMetrics,#kb-fastMetrics button,#kb-direct,#kb-modes,#kb-dayRows button');
  for(const mode of ['price','co2']){
   sel('#kb-modes [data-mode="'+mode+'"]').click();
   check(mode,'#kb-work .kbTask,#kb-work .kbTaskSum,#kb-goal');
  }
  check('Klima','#kb-climate,.kbCarbonRow,.kbTask');
  el('cook').click();
  const at=n=>sel('#kb-timeline [data-index="'+n+'"]');
  if(directions.some((line,i)=>el('timeline').children[i].dataset.index!==line.dataset.step||
    !at(+line.dataset.step).textContent.startsWith((i+1)+'. '+line.querySelector('h3').textContent)))bad.push([url,'Schrittreihenfolge']);
  if(!el('parallel').innerText||el('timeline').querySelectorAll('[data-state="later"],[data-state="ready"]').length<2)bad.push([url,'Kein Parallelstart']);
  for(let n=0;n<6;n++){
   at(n).click();
   if(!at(n).hasAttribute('aria-current')||el('begin').disabled!==(at(n).dataset.state==='wait'))bad.push([url,'Freigabe',n]);
   check('step'+n,'#kb-step,#kb-stove,.kbDots,#kb-step p,#kb-stove button');
  }
  if(w===320){
   // Zwei Arbeiten beginnen, dann die frei wählbaren in umgekehrter Reihenfolge erledigen.
   const available=()=>[5,4,3,2,1,0].filter(n=>['ready','later'].includes(at(n).dataset.state));
   const parallel=available().slice(-2);
   for(const n of parallel){at(n).click();el('begin').click()}
   if(el('timeline').querySelectorAll('[data-state="active"]').length!==2)bad.push([url,'Gleichzeitigkeit']);
   for(const n of parallel){at(n).click();el('done').click()}
   for(let count=2;count<6;count++){
    const n=available()[0];if(n==null){bad.push([url,'Blockiert',count]);break}
    if(n===5&&count!==5)bad.push([url,'Zu früh anrichten']);
    at(n).click();el('begin').click();el('done').click();
   }
   if(el('timeline').querySelectorAll('[data-state="done"]').length!==6)bad.push([url,'Unvollständig']);
   check('fertig','#kb-stove,#kb-stove button');
  }
  el('exit').click();
 }
 return {bad:bad.slice(0,4),clipped:clipped.slice(0,5),incomplete};
},{views,w,sesam:recipeURL('sesam')});
for(let w of [320,375,390,720,768,981,1280]){
 await size(w,844);await go("alltag-kochbuch.html");
 const result=await cycle(w);console.log(w,JSON.stringify(result));assert.deepEqual(result.bad,[]);assert.deepEqual(result.clipped,[]);
}
const tap=async sel=>{await p.locator(sel).first().tap();await pause(45)};
const choose=(sel,value)=>tap(sel+' + .foodChoices [data-option="'+value+'"]');
const check=async(sel,re)=>assert.match(await p.locator(sel).first().innerText(),re,sel);
const width=async sel=>assert(await p.locator(sel).evaluate(e=>e.scrollWidth<=e.clientWidth+1),sel);
for(const w of [320,390,1024]){
 await size(w,w<360?735:844);
 await go('alltag-etikett.html');
 await tap('a[href$="#etikettVergleich"]');
 await check('#etResult',/5 g/);await tap('[data-et="0"]');
 await check('#etResult',/2,54 g/);await tap('#etTable [data-et-key=sodium]');await check('#etResult',/Natrium/);
 await tap('#etTable [data-et-key=salt]');await p.fill('#etAmount','10');await check('#etResult',/0,92 g/);
 await tap('#etCook');
 assert.equal(p.url(),recipeURL('sesam')+'#light/10');
 await check('#kochbuch h1',/Sesam/);await check('#kb-dayRows [data-day-key=kcal]',/kcal/);
 await tap('#kb-dayRows [data-day-key=salt]');await check('#kb-result',/1,09 g/);await check('#kb-transfer',/10 ml/);
 await tap('#kb-plus');await check('#kb-directions [data-step="2"]',/30\s*ml/);
 await tap('#kb-try');await width('#kb-sheet');await check('#kb-contents',/1,86 g/);await tap('#kb-save');
 await check('#kb-result',/1,86 g/);
 await tap('#kb-node-tofu');await width('#kb-sheet');await p.fill('[data-q="tofu-0"]','480');await tap('#kb-save');
 await tap('#kb-metric [data-metric="protein"]');await check('#kb-result',/37,8 g/);
 await tap('#kb-edit');await choose('#kb-period','day');await p.fill('#kb-limit','80');await p.fill('#kb-other','42');await tap('#kb-save');
 await check('#kb-result',/79,8 g/);
 await tap('[data-mode="price"]');
 await check('#kb-result',/€/);
 await tap('#kb-all');await width('#kb-sheet');assert(await p.locator('#kb-food').isVisible());
 await p.fill('#kb-extra .foodLookup input','Tofu');
 assert(await p.locator('#kb-add').isDisabled());
 await tap('#kb-extra .foodHits [data-hit="37935"]');
 assert.equal(await p.locator('#kb-food').inputValue(),'37935');
 assert(await p.locator('#kb-add').isEnabled());
 await tap('#kb-add');await check('#kb-quantities',/Zutat entfernen/);await tap('#kb-quantities [data-remove]');assert(await p.locator('#kb-pricesHost').evaluate(e=>e.open));
 const panPrice=()=>p.evaluate(()=>{
  const option=window.cookPlanGroups(true).find(g=>g.id==='gemuesepfanne').options[0];
  return [option.cost,option.parts.find(p=>p.id==='37935').cost];
 });
 const beforePrice=await panPrice(),ownPrice=await p.locator('#kb-result').innerText();
 await p.fill('[data-kbprice="37935"]','20');await check('#kb-delta',/€/);await tap('#kb-save');
 assert.notEqual(await p.locator('#kb-result').innerText(),ownPrice);
 assert.deepEqual(await panPrice(),beforePrice,'Eigene Rezeptpreise bleiben beim jeweiligen Rezept');
 await tap('[data-mode="co2"]');await check('#kb-result',/Teil/);await tap('#kb-try');await check('#kb-contents',/Unterschied/);await tap('#kb-cancel');
 const step=n=>'#kb-timeline [data-index="'+n+'"]';
 await tap('#kb-cook');await width('#kb-stove');await check('#kb-start',/Mit Timer starten/);await check('#kb-begin',/Ohne Timer starten/);await tap('#kb-start');
 await check(step(0),/Läuft/);await check(step(3),/In 13 Min/);await check('#kb-next',/Tofu braten/);
 await tap('#kb-next');await tap('#kb-start');await check('#kb-progress',/0 von 6/);
 assert.equal(await p.locator('.kbTimer').count(),2);await tap('#kb-running [data-pause="0"]');await check('#kb-running',/Weiter/);await tap('#kb-exit');await check('#kb-cook',/2 Timer/);
 await tap('#kb-links a[href*="etikett"]');await p.goBack();await pause(160);
 await check('#kb-scope',/Klima/);await tap('[data-mode="nutrition"]');await check('#kb-scope',/Eiweiß/);
 await tap('#kb-cook');await check('#kb-step',/Schritt 2/);assert.equal(await p.locator('.kbTimer').count(),2);
 await check(step(3),/Reis pausiert/);await tap('#kb-running [data-pause="0"]');
 await tap(step(4));assert(await p.isDisabled('#kb-begin'));await check('#kb-detail',/Sauce rühren/);
 await tap(step(2));await tap('#kb-begin');await tap('#kb-done');await check(step(4),/Nach 2/);
 await tap('#kb-running [data-show="1"]');await tap('#kb-done');await check(step(4),/Jetzt/);
 assert.equal(await p.locator('.kbTimer').count(),1);
 await tap('#kb-done');await check(step(4),/Nach 2/);assert.equal(await p.locator('.kbTimer').count(),2);
 await tap('#kb-done');
 await tap(step(4));await tap('#kb-begin');await tap('#kb-done');await check('#kb-progress',/3 von 6/);
 await tap(step(2));await tap('#kb-done');await check('#kb-progress',/1 von 6/);await check(step(4),/Nach 3/);
 await check(step(0),/Läuft/);await tap(step(3));await tap('#kb-begin');await tap('#kb-done');
 await check(step(5),/Nach 1 \+ 5/);await tap('#kb-exit');
 await go('alltag-etikett.html#etikettReferenz');assert(await p.locator('#etikettReferenz').evaluate(e=>e.open));
 await tap('[data-et="1"]');await tap('#etCook');await check('#kb-transfer',/200 ml/);await check('#kochbuch h1',/Apfelhafer/);
 await p.goBack();await pause(100);await tap('[data-et="2"]');await tap('#etCook');await check('#kb-transfer',/Skyr/);
 await go('alltag-kochbuch.html#burger-rind');await tap('#kb-plus');await tap('#kb-shop');assert.equal(await p.inputValue('#dishPick'),'2');assert.equal(await p.inputValue('#dishPeople'),'3');
 await tap('#dishFlow a');await check('#kb-serves',/3/);await check('#kochbuch h1',/Rind/);
 await tap('#kb-page .kbTools a');await p.fill('#kb-query','Hoisin');assert.equal(await p.locator('.kbCard').count(),1);
 await tap('#kb-clear');await check('#kb-listHeading',/24 weitere Gerichte/);assert.equal(await p.locator('.kbCard').count(),25);
 console.log('Bedienung',w,'OK')
}
// Auf kleinen Handys bleiben die Wertewahl und alle Ziele im Rezept erreichbar.
// Der erste Kochschritt beginnt oberhalb der festen Navigation.
await size(320,568);
for(const key of ['sesam','grill-steak','burger-kichererbsen']){
 await go(recipePaths[key]);
 const positions=await p.evaluate(()=>{
  const rect=s=>document.querySelector(s).getBoundingClientRect();
  const dock=document.getElementById('orientation').shadowRoot.querySelector('#altDock').getBoundingClientRect();
  return [rect('#kb-cook').bottom,rect('#kb-work button strong').top,dock.y];
 });
 assert(positions[0]<positions[1]&&positions[1]<positions[2],key+' Start vor der Fußleiste '+positions);
 assert.equal(await p.locator('#kb-planQuick').count(),1);
 await tap('#kb-readout');
 assert.equal(await p.locator('#kb-pickValues button').count(),10);
 await tap('#kb-picker [data-pick="co2"]');await check('#kb-readout',/Klima/);
 await tap('#kb-jump [data-section="goal"]');
 await tap('#kb-modes [data-mode="price"]');await check('#kb-readout',/Kosten/);
 await tap('#kb-modes [data-mode="nutrition"]');await check('#kb-readout',/Energie/);
 await tap('#kb-jump [data-section="classic"]');assert(await p.locator('#kb-origin').isVisible());
}
// Schnellauswahl, Sortierung und Sprungzeile bleiben ohne horizontales Wischen erreichbar.
await size(320,800);await go('alltag-kochbuch.html');
assert(await p.locator('#kb-filters').isVisible());
await choose('#kb-time','20');await choose('#kb-type','Frühstück');
assert.equal(await p.inputValue('#kb-type'),'Frühstück');
await tap('#kb-clear');await tap('#kb-filterToggle');
for(const key of ['time','type'])await tap('#kb-quick [data-choice-filter="'+key+'"]');
await choose('#kb-sort','time');
assert.equal(await p.locator('.kbMealHeading').count(),0);
const times=await p.locator('.kbCard small:first-child').evaluateAll(all=>all.map(e=>parseInt(e.textContent,10)));
assert(times.length>1&&times.every(t=>t<=20));
assert.deepEqual(times,times.slice().sort((a,b)=>a-b));
assert.equal(await p.inputValue('#kb-type'),'Frühstück');
await tap('#kb-filterToggle');await tap('#kb-clear');await tap('#kb-filterToggle');
await choose('#kb-sort','price');
const prices=await p.locator('.kbCard small:last-child').evaluateAll(all=>all.map(e=>parseFloat(e.textContent.replace(',','.'))));
assert.equal(prices.length,25);assert(prices.every(Number.isFinite));
assert.deepEqual(prices,prices.slice().sort((a,b)=>a-b));
// Auch eine andere Sortierung ändert die Vorgabe im Rezept nicht.
await choose('#kb-sort','protein');
const topOf=locator=>locator.evaluate(el=>el.getBoundingClientRect().top);
const listCard=p.locator('#kb-list .kbCard').nth(10);
await listCard.evaluate(el=>el.scrollIntoView({block:'center'}));await pause();
const listTop=await topOf(listCard);
await listCard.tap();await pause();
await check('#kb-scope',/Energie/);
await tap('#kb-page .kbTools a');await pause();
assert.equal(await p.inputValue('#kb-sort'),'protein');
assert(Math.abs(await topOf(listCard)-listTop)<4,'Leseposition beim Zurückkehren');
await go('alltag-kochbuch.html#sesam');
assert.equal(p.url(),recipeURL('sesam'));
assert.equal(await p.locator('#kb-fastMetrics [data-metric]').count(),8);
await tap('#kb-fastMetrics [data-metric="protein"]');await check('#kb-scope',/Eiweiß/);
const sauceCard=p.locator('#kb-node-sauce');
await sauceCard.evaluate(el=>scrollBy(0,el.getBoundingClientRect().top-203));await pause();
const sauceTop=await topOf(sauceCard);
await tap('#kb-readout');await tap('#kb-picker [data-pick="salt"]');
await check('#kb-scope',/Salz/);
assert(Math.abs(await topOf(sauceCard)-sauceTop)<8,'Schritt beim Wertwechsel');
await tap('#kb-direct [data-direct="co2"]');await check('#kb-scope',/Klima/);
assert(Math.abs(await topOf(sauceCard)-sauceTop)<8,'Schritt beim Klimawechsel');
await tap('#kb-direct [data-direct="price"]');await check('#kb-scope',/Kosten/);
await go(recipePaths.sesam);
const jump=async part=>{
 const selector='#kb-jump [data-section="'+part+'"]';
 await tap(selector);
 await p.waitForSelector(selector+'[aria-current="location"]',{timeout:2400});
 const offset=await p.evaluate(part=>{
  const time=part==='steps';
  return document.getElementById('kb-'+(time?'planTitle':part)).getBoundingClientRect().top-
   document.getElementById(time?'kb-valueBar':'kb-jump').getBoundingClientRect().bottom;
 },part);
 assert(offset>=-1&&offset<40,part+' Abstand '+offset);
};
await jump('classic');await tap('#kb-toPlan');await jump('basket');await tap('#kb-ingredients input');await tap('#kb-onlyOpen');
assert.equal(await p.locator('#kb-ingredients li[hidden]').count(),1);
await check('#kb-openCount',/12 von 13/);
await tap('[data-ingredients="shopping"]');await check('#kb-openCount',/11 von 12/);
await tap('[data-ingredients="steps"]');
await jump('goal');await tap('#kb-dayRows [data-day-key=protein]');await jump('steps');await check('#kb-scope',/Eiweiß/);
await jump('choices');await jump('basket');await tap('#kb-onlyOpen');await tap('#kb-ingredients input');
await tap('#kb-cook');await tap('#kb-start');await tap('#kb-exit');await tap('#kb-page .kbTools a');
await check('#kb-resume',/Sesam-Ingwer-Tofu/);await tap('#kb-resume a');await tap('#kb-cook');
assert.equal(await p.locator('.kbTimer').count(),1);await tap('#kb-exit');
await go('alltag-etikett.html');

// Jede angebotene Variante ist erreichbar und die Vorschau verändert noch keine Mengen.
await size(320,800);await go('alltag-kochbuch.html');
const options=await p.evaluate(views=>{
 const errors=[];
 let tested=0;
 const el=id=>document.getElementById('kb-'+id);
 const bad=(ok,id)=>{if(!ok)errors.push([location.pathname,id])};
 const money=()=>el('allFacts').querySelector('[data-k="price"]').textContent;
 for(const url of views){
  history.replaceState(null,'',url);window.dispatchEvent(new PopStateEvent('popstate'));
  const opts=()=>[...el('choices').querySelectorAll('button[data-choice]:not(:disabled)')];
  bad(opts().length>0,'keine Variante');
  const facts=el('allFacts').textContent,items=el('ingredients').textContent;
  // Küchenideen sind Aktionen ohne gewählte Gegenseite, darunter auch das Teilen.
  el('split').click();
  bad(el('sheet').open&&el('contents').querySelectorAll('table').length===2,'Hälften und Gesamtmenge');
  bad(el('sheet').scrollWidth<=el('sheet').clientWidth+1,'Hälften bei 320 px');
  el('cancel').click();
  for(const id of [...el('choices').querySelectorAll('[data-trial]')].map(b=>b.dataset.trial)){
   el('choices').querySelector('[data-trial="'+id+'"]').click();
   bad(el('sheet').open&&el('contents').querySelectorAll('tbody tr').length===10,id+' beide Teller');
   bad(el('sheet').scrollWidth<=el('sheet').clientWidth+1,id+' Breite');
   bad(facts===el('allFacts').textContent&&items===el('ingredients').textContent,id+' nur Vorschau');
   el('save').click();
   bad(items!==el('ingredients').textContent&&!el('undoRow').hidden,id+' übernehmen');
   el('undo').click();
   bad(facts===el('allFacts').textContent&&items===el('ingredients').textContent&&el('undoRow').hidden,id+' rückgängig');
  }
  const selector=k=>'[data-choice="'+k+'"]';
  for(const id of opts().map(b=>b.dataset.choice)){
   const current=el('choices').querySelector(selector(id));
   const previous=current.parentNode.querySelector('[disabled]').dataset.choice;
   current.click();tested++;
   bad(el('sheet').open&&document.querySelectorAll('dialog[open]').length===1,id+' Vorschau');
   bad(el('sheet').scrollWidth<=el('sheet').clientWidth+1,id+' Dialogbreite');
   bad(el('contents').querySelectorAll('tbody tr').length===10,id+' Vergleich');
   bad(items===el('ingredients').textContent,id+' Vorschau vor Übernahme');
   if(id.includes('-')){el('cancel').click();continue}
   el('save').click();
   bad(el('choices').querySelector(selector(id)).disabled,id+' Übernahme');
   bad(items!==el('ingredients').textContent&&!money().includes('Teil'),id+' Zutaten und Kosten');
   bad(document.documentElement.scrollWidth<=innerWidth+1,id+' Breite');
   bad(!/NaN|undefined|\[object Object\]/.test(el('page').innerText),id+' Daten');
   const ends=Array.from(el('work').querySelectorAll('[data-task]'),n=>+n.dataset.end);
   bad(ends.length===6&&Math.max(...ends)===parseInt(el('meta').textContent),id+' Zeitplan');
   el('cook').click();
   bad(el('stoveName').textContent===document.querySelector('#kochbuch h1').textContent,id+' Kochmodus');
   bad([...el('directions').children].every((line,i)=>el('timeline').children[i].dataset.index===line.dataset.step),id+' Schrittfolge');
   bad(el('stove').scrollWidth<=el('stove').clientWidth+1,id+' Kochmodusbreite');
   el('exit').click();
   el('choices').querySelector(selector(previous)).click();el('save').click();
   bad(facts===el('allFacts').textContent&&items===el('ingredients').textContent,id+' zurück');
  }
 }
 return {tested,errors};
},views);
console.log('Varianten',options.tested);assert.deepEqual(options.errors,[]);
await go('alltag-kochbuch.html');
await tap('[data-device="Airfryer"]');
assert.equal(await p.locator('.kbCard').count(),4);assert.equal(await p.locator('.kbCard .kbDevice').count(),4);
await tap('[data-device="Airfryer"]');assert.equal(await p.locator('.kbCard').count(),25);
await tap('.kbSelectable:has(.kbCard[data-recipe="sesam"]) .kbOther a[href$="eiweiss/38867"]');
await check('#kochbuch h1',/Hähnchen/);
await check('#kb-directions',/Hähnchen/);
await tap('#kb-page .kbTools a');
// Suche, Geräte und Eiweißwechsel müssen zur gewählten Variante passen.
await p.fill('#kb-query','Rinderhack');
assert.equal(await p.locator('.kbCard[data-recipe="spaghetti-rind"]').count(),1);
assert.equal(await p.locator('#kb-list [data-recipe="spaghetti-soja"]').count(),0);
await tap('#kb-clear');await tap('[data-device="Backofen"]');
await tap('#kb-list [data-recipe="bowl-lachs"]');
await check('#kb-directions',/Lachs/);
await tap('#kb-plus');await tap('#kb-proteins [data-protein="bowl-tofu"]');
await check('#kb-meta',/Pfanne/);await check('#kb-serves',/3/);
await check('#kb-directions',/Tofu/);
assert.equal(p.url(),recipeURL('bowl-tofu')+'#portionen/3');
await tap('#kb-page .kbTools a');
assert.equal(await p.locator('[data-device="Backofen"]').first().getAttribute('aria-pressed'),'true');
await go(recipePaths['curry-ei']);
await tap('[data-choice="brownrice"]');await tap('#kb-save');
await tap('#kb-proteins [data-protein="curry-haehnchen"]');
await check('#kb-ingredients',/Vollkornreis/);await check('#kb-directions',/70 °C/);
await go(recipePaths.sesam);
const quickProtein=id=>'#kb-proteins [data-protein="'+id+'"]';
const before=await p.locator('#kb-overview').textContent();
await tap(quickProtein('38867'));
await check('#kb-directions',/70 °C/);
assert.notEqual(before,await p.locator('#kb-overview').textContent());
assert.match(await p.locator('#kb-intro img').getAttribute('src'),/variante-38867\.webp/);
await tap('#kb-cook');await tap('#kb-start');await tap('#kb-exit');await tap(quickProtein('37935'));
await check('#kb-save',/zurücksetzen/);await tap('#kb-cancel');
await check('#kochbuch h1',/Hähnchen/);
await tap(quickProtein('37935'));await tap('#kb-save');
assert.equal(await p.locator('#kb-overview').textContent(),before);
await go(recipePaths.hafer);
await tap('#kb-fastMetrics [data-metric="salt"]');
await check('#kb-result',/Teil/);await check('#kb-result',/Natrium/);
assert.equal(await p.locator('#kb-edit').isVisible(),false);
await go('alltag-kochbuch.html#sesam');
const swap=async id=>{await tap('[data-choice="'+id+'"]');await tap('#kb-save')};
await tap('#kb-dayRows [data-day-key=protein]');await tap('[data-choice="38867"]');
await check('#kb-contents',/40,8 g/);await tap('#kb-save');
assert.match(await p.locator('#trail span').textContent(),/Hähnchen/);await check('#kb-node-tofu',/Hähnchen/);await check('#kb-result',/40,8 g/);
await check('#kb-directions',/Hähnchen/);await check('#kb-work [data-task="1"]',/Hähnchen/);
await tap('[data-mode="co2"]');await check('[data-choice="mix"]',/Vergleich offen/);
await swap('mix');await check('#kb-ingredients',/Quinoa/);await check('#kb-result',/Teil|offen|fehlen/);
await swap('brownrice');await check('#kb-ingredients',/Vollkornreis/);await check('#kb-meta',/50 Min/);
await tap('#kb-cook');assert.equal(await p.inputValue('#kb-duration'),'40');await tap('#kb-start');
await tap('#kb-timeline [data-index="1"]');await check('#kb-detail',/70 °C/);await tap('#kb-exit');
await tap('[data-choice="37935"]');await check('#kb-save',/zurücksetzen/);await tap('#kb-cancel');
await tap('#kb-cook');assert.equal(await p.locator('.kbTimer').count(),1);await tap('#kb-exit');
await swap('37935');await tap('#kb-cook');assert.equal(await p.locator('.kbTimer').count(),0);await tap('#kb-exit');
// Wechsel im laufenden Kochbuch. Ein goto auf einen anderen Pfad würde
// das Dokument samt den nur im Tab gehaltenen Varianten neu laden.
const openFromList=async id=>{
 await tap('#kb-page .kbTools a');
 await tap('.kbCard[data-recipe="'+id+'"]');
 assert.equal(p.url(),recipeURL(id));
};
await openFromList('linsenreis');await swap('brownrice');await tap('#kb-cook');
await check('#kb-detail',/Vollkornreis garen/);assert.equal(await p.inputValue('#kb-duration'),'40');await tap('#kb-exit');
// Beim Wiederöffnen im selben Tab bleibt der zuvor gewählte Vollkornreis erhalten.
await openFromList('sesam');await check('#kb-ingredients',/Vollkornreis/);await swap('38867');
await check('#kb-dayRows [data-day-key=protein]',/41,1 g/);await tap('#kb-addDay');
await check('.planRowTitle',/Sesam-Ingwer-Hähnchen/);await check('#planProtein',/41,1 g/);
await go('alltag-kochbuch.html#burger-rind');
await tap('#kb-plus');await tap('[data-mode="price"]');await swap('burger-soja');
assert.equal(p.url(),recipeURL('burger-soja')+'#portionen/3');
await check('#kb-serves',/3/);await check('#kb-scope',/Energie/);await check('#kochbuch h1',/Soja/);
await p.goBack();await pause();await check('#kochbuch h1',/Rind/);
assert.equal(p.url(),recipeURL('burger-rind'));
// Eigene Reiszeit und ein versetzter Start. Auch abgelaufene Timer ersetzen keinen Garcheck.
await go('alltag-kochbuch.html#sesam');
const now=Date.now();
await p.clock.setFixedTime(new Date(now));
await tap('#kb-cook');await p.fill('#kb-duration','12');await tap('#kb-start');
await check('#kb-timeline [data-index="3"]',/In 5 Min/);
await p.clock.setFixedTime(new Date(now+5*60000));
await p.waitForSelector('#kb-timeline [data-index="3"][data-state="ready"]');
await tap('#kb-timeline [data-index="1"]');await tap('#kb-start');
await p.clock.setFixedTime(new Date(now+12*60000));
await p.waitForSelector('#kb-timeline [data-index="0"][data-state="due"]');
await check('#kb-running [data-sec="1"]',/2:00/);await check('#kb-progress',/0 von 6/);
await tap('#kb-running [data-pause="0"]');await check('#kb-running [data-sec="0"]',/12:00/);
await tap('#kb-running [data-stop="0"]');assert.equal(await p.locator('.kbTimer').count(),1);
await tap('#kb-exit');
 }
 // Desktop mit Maus und Tastatur, ohne Touch-Emulation.
 const desktop=await browser.newPage({viewport:{width:1344,height:968},locale:'de-DE'});
 desktop.setDefaultTimeout(5000);
 desktop.on('pageerror',err=>errors.push(err.message));
 await desktop.goto(recipeURL('sesam'),{timeout:35000});
 const sauce=desktop.locator('#kb-node-sauce'),preview=desktop.locator('#kb-preview');
 await sauce.evaluate(b=>b.scrollIntoView({block:'center'}));
 await desktop.waitForTimeout(200);
 await sauce.hover();
 await preview.waitFor();
 assert.equal(await preview.locator('li').count(),7);
 assert.match(await preview.innerText(),/3\s*g/);
 const covered=await preview.evaluate(tooltip=>{
  const r=tooltip.getBoundingClientRect();
  return [...document.querySelectorAll('#kb-work .kbTask')].some(card=>{
   const t=card.getBoundingClientRect();
   return r.right>t.left&&r.left<t.right&&r.bottom>t.top&&r.top<t.bottom;
  });
 });
 assert(!covered,'Freie Fläche neben dem Zeitplan nutzen');
 await desktop.keyboard.press('Escape');
 assert(!await preview.isVisible());
 await desktop.mouse.move(20,250);
 await desktop.locator('#kb-node-tofu').focus();
 await desktop.keyboard.press(engine==='webkit'?'Alt+Tab':'Tab');
 await preview.waitFor();
 assert.match(await preview.innerText(),/Sauce rühren/);
 await desktop.keyboard.press('Enter');
 await desktop.locator('#kb-sheet').waitFor();
 assert(!await preview.isVisible());
 // Die Fachgebiete ändern nur die Sprungliste. Jede Antwort bleibt lesbar.
 for(const [id,count] of [['beratung',12],['produktfragen',15]]){
  await desktop.goto(new URL(require('../../wege.json')[id],root).href);
  const guide=desktop.locator('#'+id+' .questionGuide');
  await guide.waitFor();
  const answers=guide.locator('article.kitchenQuestion:visible');
  const jumps=guide.locator('.questionIndex a[data-jump]:visible');
  assert.equal(await answers.count(),count);
  assert.equal(await jumps.count(),count);
  await desktop.addStyleTag({content:'html{font-size:200% !important}'});
  await desktop.evaluate(()=>document.fonts.ready);
  for(const mode of id==='beratung'?['Fragen','Fachgebiete']:['Fragen']){
   if(mode==='Fachgebiete'){
    const labels=await jumps.allInnerTexts();
    await guide.locator('#foodSubject').click();
    assert.notDeepEqual(await jumps.allInnerTexts(),labels);
    assert.equal(await jumps.count(),count);
    assert.equal(await answers.count(),count);
   }
   for(const width of [320,375,390,768,1024]){
    await desktop.setViewportSize({width,height:840});
    const clipped=await guide.locator(':is(a,button,h2,h3,h4,p)').evaluateAll(els=>
     els.filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+3).map(el=>el.textContent));
    assert.deepEqual(clipped,[],id+' · '+mode+' mit doppelter Schrift bei '+width+' px');
   }
  }
 }
 await desktop.close();
 assert.deepEqual(errors,[]);
 console.log(engine,'OK');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
