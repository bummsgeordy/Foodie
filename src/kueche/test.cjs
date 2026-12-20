const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');

const root=process.env.FOODIE_TEST_URL||'http://127.0.0.1:8481/';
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
const views=await p.locator('.kbCard').evaluateAll(all=>all.map(a=>a.href));
assert.equal(views.length,34);
const cycle=async w=>await p.evaluate(({views,w})=>{
 let bad=[],clipped=[],incomplete=0;
 const sel=s=>document.querySelector(s),el=id=>document.getElementById('kb-'+id);
 const act=url=>{history.pushState(null,'',url);window.dispatchEvent(new PopStateEvent('popstate'))};
 const check=(step,targets)=>{
  if(document.documentElement.scrollWidth>innerWidth+1)bad.push([location.hash,step,innerWidth,document.documentElement.scrollWidth]);
  for(const el of document.querySelectorAll(targets)){
   if(el.clientWidth&&el.scrollWidth>el.clientWidth+2)clipped.push([location.hash,step,el.id||el.className,el.clientWidth,el.scrollWidth]);
  }
 };
 for(const url of views){
  act(url);
  const title=sel('#kochbuch h1').textContent;
  const [flow,clock]=el('views').children;
  if(flow.dataset.clockView!=='flow'||clock.dataset.clockView!=='clock'||flow.getAttribute('aria-pressed')!=='true'||el('graph').hidden||!el('clock').hidden)bad.push([url,'Standardansicht']);
  if(el('metric').querySelector('[aria-pressed=true]').dataset.metric!=='kcal')bad.push([url,'Energie als Vorgabe']);
  const slots=[...el('graph').querySelectorAll('.kbSlot')];
  if(slots.length!==6||slots.some(s=>!s.offsetWidth||!s.offsetHeight))bad.push([url,'Zeitleisten']);
  check('Zutatenfluss','#kb-graph .node,#kb-graph .when');
  clock.click();
  if(clock.getAttribute('aria-pressed')!=='true'||el('clock').hidden||!el('graph').hidden)bad.push([url,'Zeitplan öffnen']);
  const tasks=[...el('work').querySelectorAll('[data-task]')];
  if(tasks.length!==6||tasks.some(t=>!(+t.dataset.end>+t.dataset.start)))bad.push([url,'Zeitfenster']);
  const time=parseInt(el('meta').textContent);
  for(const t of tasks){
   const slot=slots[+t.dataset.task];
   const timing=slot.parentElement.textContent.replace(/\s+/g,' ');
   const start=+t.dataset.start?'Start nach '+t.dataset.start+' Min.':'Sofort starten';
   if(!timing.includes(start+' Dauer '+(t.dataset.end-t.dataset.start)+' Min.'))bad.push([url,timing]);
   const minute=key=>Math.round(time*parseFloat(slot.style.getPropertyValue(key))/100);
   if(minute('--begin')!==+t.dataset.start||minute('--span')!==t.dataset.end-t.dataset.start)bad.push([url,'Zeitfenster stimmt nicht überein']);
  }
  const boxes=tasks.map(b=>b.getBoundingClientRect());
  if(boxes.some((a,i)=>boxes.slice(i+1).some(b=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top)))bad.push([url,'Überlagerung']);
  if(el('work').offsetHeight>940)bad.push([url,'Zu hoch',el('work').offsetHeight]);
  check('Zeitplan','#kb-clock,#kb-work .kbTask,#kb-work .kbTaskHead');
  for(const a of el('work').querySelectorAll('.kbTaskSpace small')){
   if(a.offsetHeight>a.parentNode.offsetHeight+1)bad.push([url,'Text zu lang',a.innerText]);
  }
  flow.click();
  if(!title||title==='Rezepte'||el('edges').querySelectorAll('circle').length!==2)bad.push([url,title]);
  if(/NaN|undefined|\[object Object\]/.test(el('page').innerText))bad.push([url,'NaN']);
  if(sel('[data-k="price"]').textContent.includes('Teil'))bad.push([url,'Preis']);
  if(el('allFacts').querySelector('[data-k="co2"]').textContent.includes('Teil'))incomplete++;
  check('start','#kb-page .node,#kb-page .nodeText,#kb-page .nodeFoot,#kb-goal,#kb-scope');
  for(const mode of ['price','co2']){
   sel('#kb-modes [data-mode="'+mode+'"]').click();
   check(mode,'#kb-page .node,#kb-page .nodeFoot,#kb-goal');
  }
  clock.click();
  check('Klima','#kb-climate,.kbCarbonRow,.kbTask');
  el('cook').click();
  const at=n=>sel('#kb-timeline [data-index="'+n+'"]');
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
},{views,w});
for(let w of [320,375,390,720,768,981,1280]){
 await size(w,844);await go("alltag-kochbuch.html");
 const result=await cycle(w);console.log(w,JSON.stringify(result));assert.deepEqual(result.bad,[]);assert.deepEqual(result.clipped,[]);
}
const tap=async sel=>{await p.locator(sel).first().tap();await pause(45)};
const check=async(sel,re)=>assert.match(await p.locator(sel).first().innerText(),re,sel);
const width=async sel=>assert(await p.locator(sel).evaluate(e=>e.scrollWidth<=e.clientWidth+1),sel);
for(const w of [320,390,1024]){
 await size(w,w<360?735:844);
 await go('alltag-etikett.html');
 await tap('a[href$="#etikettVergleich"]');
 await check('#etResult',/2,54 g/);await p.fill('#etAmount','10');await check('#etResult',/0,92 g/);
 await tap('#etCook');
 await check('#kochbuch h1',/Sesam/);await check('#kb-result',/kcal/);
 await tap('#kb-metric [data-metric="salt"]');await check('#kb-result',/1,09 g/);await check('#kb-transfer',/10 ml/);
 await tap('#kb-plus');await check('#kb-node-sauce',/30\s*ml/);
 await tap('#kb-try');await width('#kb-sheet');await check('#kb-contents',/1,86 g/);await tap('#kb-save');
 await check('#kb-result',/1,86 g/);
 await tap('#kb-node-tofu');await width('#kb-sheet');await p.fill('[data-q="tofu-0"]','480');await tap('#kb-save');
 await tap('#kb-metric [data-metric="protein"]');await check('#kb-result',/37,8 g/);
 await tap('#kb-edit');await p.selectOption('#kb-period','day');await p.fill('#kb-limit','80');await p.fill('#kb-other','42');await tap('#kb-save');
 await check('#kb-result',/79,8 g/);
 await tap('[data-mode="price"]');
 await check('#kb-result',/€/);
 await tap('#kb-all');await width('#kb-sheet');await tap('#kb-extra summary');await p.selectOption('#kb-food','37935');await tap('#kb-add');await check('#kb-quantities',/Zutat entfernen/);await tap('#kb-quantities [data-remove]');await tap('#kb-pricesHost summary');
 await p.fill('[data-kbprice="37935"]','20');await check('#kb-delta',/€/);await tap('#kb-save');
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
 await tap('#kb-clear');await check('#kb-listHeading',/Alle 34 Rezepte/);assert.equal(await p.locator('.kbCard').count(),34);
 console.log('Bedienung',w,'OK')
}
// Schnellauswahl, Sortierung und Sprungzeile bleiben ohne horizontales Wischen erreichbar.
await size(320,800);await go('alltag-kochbuch.html');
for(const key of ['time','type'])await tap('#kb-quick [data-choice-filter="'+key+'"]');
await p.selectOption('#kb-sort','time');
const times=await p.locator('.kbCard small:first-child').evaluateAll(all=>all.map(e=>parseInt(e.textContent,10)));
assert(times.length>1&&times.every(t=>t<=20));
assert.deepEqual(times,times.slice().sort((a,b)=>a-b));
assert.equal(await p.inputValue('#kb-type'),'Frühstück');
await tap('#kb-filterToggle');await tap('#kb-clear');await tap('#kb-filterToggle');
await p.selectOption('#kb-sort','price');
const prices=await p.locator('.kbCard small:last-child').evaluateAll(all=>all.map(e=>parseFloat(e.textContent.replace(',','.'))));
assert.equal(prices.length,34);assert(prices.every(Number.isFinite));
assert.deepEqual(prices,prices.slice().sort((a,b)=>a-b));
// Auch eine andere Sortierung ändert die Vorgabe im Rezept nicht.
await p.selectOption('#kb-sort','protein');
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
const sauceCard=p.locator('#kb-node-sauce');
await sauceCard.evaluate(el=>scrollBy(0,el.getBoundingClientRect().top-203));await pause();
const sauceTop=await topOf(sauceCard);
await tap('#kb-readout');await tap('#kb-picker [data-pick="salt"]');
await check('#kb-scope',/Salz/);
assert(Math.abs(await topOf(sauceCard)-sauceTop)<8,'Schritt beim Wertwechsel');
await tap('#kb-direct [data-direct="co2"]');await check('#kb-scope',/Klima/);
assert(Math.abs(await topOf(sauceCard)-sauceTop)<8,'Schritt beim Klimawechsel');
await tap('#kb-direct [data-direct="price"]');await check('#kb-scope',/Kosten/);
await go('alltag-kochbuch.html#sesam');
const jump=async part=>{
 const selector='#kb-jump [data-section="'+part+'"]';
 await tap(selector);
 await p.waitForSelector(selector+'[aria-current="location"]',{timeout:2400});
 const offset=await p.evaluate(part=>document.getElementById('kb-'+part).getBoundingClientRect().top-document.getElementById('kb-jump').getBoundingClientRect().bottom,part);
 assert(offset>=-1&&offset<40,part+' Abstand '+offset);
};
await jump('basket');await tap('#kb-ingredients input');await tap('#kb-onlyOpen');
assert.equal(await p.locator('#kb-ingredients li[hidden]').count(),1);
await check('#kb-openCount',/11 von 12/);
await jump('goal');await tap('#kb-metric [data-metric="protein"]');await jump('steps');await check('#kb-scope',/Eiweiß/);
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
 const bad=(ok,id)=>{if(!ok)errors.push([location.hash,id])};
 const money=()=>el('allFacts').querySelector('[data-k="price"]').textContent;
 for(const url of views){
  history.replaceState(null,'',url);window.dispatchEvent(new PopStateEvent('popstate'));
  const opts=()=>[...el('choices').querySelectorAll('button:not(:disabled)')];
  bad(opts().length>0,'keine Variante');
  const facts=el('allFacts').textContent,items=el('ingredients').textContent;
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
await tap('#kb-filterToggle');await tap('[data-device="Airfryer"]');
assert.equal(await p.locator('.kbCard').count(),4);assert.equal(await p.locator('.kbCard .kbDevice').count(),4);
await tap('[data-device="Airfryer"]');assert.equal(await p.locator('.kbCard').count(),34);
await go('alltag-kochbuch.html#sesam');
const swap=async id=>{await tap('[data-choice="'+id+'"]');await tap('#kb-save')};
await tap('#kb-metric [data-metric="protein"]');await tap('[data-choice="38867"]');
await check('#kb-contents',/40,8 g/);await tap('#kb-save');
assert.match(await p.locator('#trail span').textContent(),/Hähnchen/);await check('#kb-node-tofu',/Hähnchen/);await check('#kb-result',/40,8 g/);
await tap('[data-clock-view=clock]');await check('#kb-work [data-task="1"]',/Hähnchen/);
await tap('[data-mode="co2"]');await check('[data-choice="mix"]',/Vergleich offen/);
await swap('mix');await check('#kb-ingredients',/Quinoa/);await check('#kb-result',/Teil|offen|fehlen/);
await swap('brownrice');await check('#kb-ingredients',/Vollkornreis/);await check('#kb-meta',/50 Min/);
await tap('#kb-cook');assert.equal(await p.inputValue('#kb-duration'),'40');await tap('#kb-start');
await tap('#kb-timeline [data-index="1"]');await check('#kb-detail',/70 °C/);await tap('#kb-exit');
await tap('[data-choice="37935"]');await check('#kb-save',/zurücksetzen/);await tap('#kb-cancel');
await tap('#kb-cook');assert.equal(await p.locator('.kbTimer').count(),1);await tap('#kb-exit');
await swap('37935');await tap('#kb-cook');assert.equal(await p.locator('.kbTimer').count(),0);await tap('#kb-exit');
await go('alltag-kochbuch.html#linsenreis');await swap('brownrice');await tap('#kb-cook');
await check('#kb-detail',/Vollkornreis garen/);assert.equal(await p.inputValue('#kb-duration'),'40');await tap('#kb-exit');
// Beim Wiederöffnen im selben Tab bleibt der zuvor gewählte Vollkornreis erhalten.
await go('alltag-kochbuch.html#sesam');await check('#kb-ingredients',/Vollkornreis/);await swap('38867');
await check('#kb-allFacts [data-k="protein"]',/41,1 g/);await tap('#kb-addDay');
await check('.planRowTitle',/Sesam-Ingwer-Hähnchen/);await check('#planProtein',/41,1 g/);
await go('alltag-kochbuch.html#burger-rind');
await tap('#kb-plus');await tap('[data-mode="price"]');await swap('burger-soja');
await check('#kb-serves',/3/);await check('#kb-scope',/Energie/);await check('#kochbuch h1',/Soja/);
await p.goBack();await pause();await check('#kochbuch h1',/Rind/);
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
 assert.deepEqual(errors,[]);
 console.log(engine,'OK');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
