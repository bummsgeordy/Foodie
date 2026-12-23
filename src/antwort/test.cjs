// Vom Suchtreffer über eine eigene Portion zum Rezept und zurück.
const assert=require('node:assert/strict');
const engines=require('playwright');
const {sesam}=require('../kueche/adressen.json');
const root=process.env.FOODIE_TEST_URL||'http://127.0.0.1:8476/';
const engine=process.argv[2]||'webkit';
const width=Number(process.argv[3]||390);
(async()=>{
 const browser=await engines[engine].launch({headless:true,...engine==='chromium'&&process.env.CHROMIUM_PATH&&{executablePath:process.env.CHROMIUM_PATH}});
 try{
  const errors=[];
  const page=await browser.newPage({viewport:{width,height:812},isMobile:width<980,hasTouch:true,locale:'de-DE',serviceWorkers:'block'});
  page.setDefaultTimeout(7500);
  page.on('pageerror',err=>errors.push(err.message));
  const loc=s=>page.locator(s);
  const tap=async s=>{await loc(s).tap();await page.waitForTimeout(100)};
  const target=async value=>{
   await loc('#qaGrams').waitFor();
   assert.equal(await loc('#qaGrams').inputValue(),String(value));
   assert((await loc('#res-vergleich .qaAsk').innerText()).includes(value+' g'));
   assert.equal(await loc('#target').inputValue(),String(value));
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  };
  await page.goto(new URL('vergleichen-protein.html',root).href);
  await target(19);
  await tap('#res-vergleich [data-shift="1"]');
  await target(20);
  assert(await loc('#qaSheet-vergleich[open] #pick0').isVisible());
  await tap('#qaSheet-vergleich summary');
  assert(!await loc('#pick0').isVisible());
  await tap('#qaSheet-vergleich summary');
  await tap('#qaSheet-vergleich .qaDone');
  await tap('#res-vergleich .qaPlan a:first-child');
  await loc('[data-meal-protein="19"]').waitFor();
  await tap('[data-meal-protein="28"]');
  await target(28);
  assert.match(await loc('#qaDayContext').innerText(),/84 g.+Autor.+DGE.+56 g/);
  assert(!page.url().includes('28'));
  await tap('#res-vergleich .qaPlan a:first-child');
  await loc('#fxMass').fill('75');
  await loc('[data-meal-protein="20"]').waitFor();
  await loc('#fxHeight').fill('180');
  await loc('#fxMass').fill('80');
  await tap('[data-meal-protein="21"]');
  await target(21);
  assert(!page.url().includes('80'));
  await tap('#res-vergleich .qaWays a');
  await loc('#kb-cook').waitFor();
  assert.equal(page.url(),new URL(sesam,root).href);
  assert.match(await loc('#kb-retrace').innerText(),/Eiweißvergleich/);
  await tap('#kb-retrace');
  await target(21);
  assert.deepEqual(errors,[]);
  console.log(engine,width,'OK · Direkteinstieg, Grammwahl, individueller Tageswert, Rezept, Rückweg');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
