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
assert.equal(views.length,31);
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
  if(!title||title==='Rezepte mit Kochmodus'||el('edges').querySelectorAll('circle').length!==2)bad.push([url,title]);
  if(/NaN|undefined|\[object Object\]/.test(el('page').innerText))bad.push([url,'NaN']);
  if(sel('[data-k="price"]').textContent.includes('Teil'))bad.push([url,'Preis']);
  if(el('allFacts').querySelector('[data-k="co2"]').textContent.includes('Teil'))incomplete++;
  check('start','#kb-page .node,#kb-page .nodeText,#kb-page .nodeFoot,#kb-goal,#kb-scope');
  for(const mode of ['price','co2']){
   sel('#kb-modes [data-mode="'+mode+'"]').click();
   check(mode,'#kb-page .node,#kb-page .nodeFoot,#kb-goal');
  }
  el('cook').click();
  for(let n=0;n<6;n++){
   sel('#kb-step [data-index="'+n+'"]').click();
   check('step'+n,'#kb-step, #kb-stove,.kbDots,#kb-step p');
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
 await check('#kochbuch h1',/Sesam/);await check('#kb-result',/1,09 g/);await check('#kb-transfer',/10 ml/);
 await tap('#kb-plus');await check('#kb-node-sauce',/30\s*ml/);
 await tap('#kb-try');await width('#kb-sheet');await check('#kb-contents',/1,86 g/);await tap('#kb-save');
 await check('#kb-result',/1,86 g/);
 await tap('#kb-node-tofu');await width('#kb-sheet');await p.fill('[data-q="tofu-0"]','480');await tap('#kb-save');
 await p.selectOption('#kb-metric','protein');await check('#kb-result',/37,8 g/);
 await tap('#kb-edit');await p.selectOption('#kb-period','day');await p.fill('#kb-limit','80');await p.fill('#kb-other','42');await tap('#kb-save');
 await check('#kb-result',/79,8 g/);
 await tap('[data-mode="price"]');
 await check('#kb-result',/€/);
 await tap('#kb-all');await width('#kb-sheet');await tap('#kb-extra summary');await p.selectOption('#kb-food','37935');await tap('#kb-add');await check('#kb-quantities',/Zutat entfernen/);await tap('#kb-quantities [data-remove]');await tap('#kb-pricesHost summary');
 await p.fill('[data-kbprice="37935"]','20');await check('#kb-delta',/€/);await tap('#kb-save');
 await tap('[data-mode="co2"]');await check('#kb-result',/Teil/);await tap('#kb-try');await check('#kb-contents',/Unterschied/);await tap('#kb-cancel');
 await tap('#kb-cook');await width('#kb-stove');await tap('#kb-start');await tap('#kb-done');await tap('#kb-next');await tap('#kb-start');
 assert.equal(await p.locator('.kbTimer').count(),2);await tap('#kb-running [data-pause="0"]');await check('#kb-running',/Weiter/);await tap('#kb-exit');
 await tap('#kb-links a[href*="etikett"]');await p.goBack();await pause(160);
 await check('#kb-scope',/Klima/);await tap('[data-mode="nutrition"]');await check('#kb-scope',/Eiweiß/);
 await tap('#kb-cook');await check('#kb-step',/Schritt 2/);assert.equal(await p.locator('.kbTimer').count(),2);await tap('#kb-exit');
 await go('alltag-etikett.html#etikettReferenz');assert(await p.locator('#etikettReferenz').evaluate(e=>e.open));
 await tap('[data-et="1"]');await tap('#etCook');await check('#kb-transfer',/200 ml/);await check('#kochbuch h1',/Apfelhafer/);
 await p.goBack();await pause(100);await tap('[data-et="2"]');await tap('#etCook');await check('#kb-transfer',/Skyr/);
 await go('alltag-kochbuch.html#burger-rind');await tap('#kb-plus');await tap('#kb-shop');assert.equal(await p.inputValue('#dishPick'),'2');assert.equal(await p.inputValue('#dishPeople'),'3');
 await tap('#dishFlow a');await check('#kb-serves',/3/);await check('#kochbuch h1',/Rind/);
 await tap('#kb-page .kbTools a');await p.fill('#kb-query','Hoisin');assert.equal(await p.locator('.kbCard').count(),1);
 await tap('#kb-clear');await check('#kb-results',/31 von 31/);
 console.log('Bedienung',w,'OK')
}
 }
 assert.deepEqual(errors,[]);
 console.log(engine,'OK');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
