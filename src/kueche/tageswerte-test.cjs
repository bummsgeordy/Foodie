// FOODIE_TEST_URL=http://127.0.0.1:8476/ node src/kueche/tageswerte-test.cjs webkit
const {webkit,chromium}=require('playwright');
const assert=require('node:assert/strict');
const paths=require('./adressen.json');
const root=process.env.FOODIE_TEST_URL||'http://127.0.0.1:8476/';
const engine=process.argv[2]||'webkit';
(async()=>{
 const browser=await ({webkit,chromium})[engine].launch({headless:true,...(engine==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 try{
 for(const width of [320,390,1024,1440]){
  const p=await browser.newPage({locale:'de-DE',viewport:{width,height:width<500?844:980},isMobile:width<500,hasTouch:width<500});
  p.setDefaultTimeout(5000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const el=sel=>p.locator(sel);
  const act=sel=>width<500?el(sel).tap():el(sel).click();
  const text=sel=>el(sel).innerText();
  const snap=async(sel,suffix)=>{
   if(process.env.KB_DAY_SHOTS){
    await el(sel).screenshot({path:process.env.KB_DAY_SHOTS+'/'+engine+'-'+width+'-'+suffix+'.png'});
   }
  };
  const measure=async()=>{
   const clipped=await p.evaluate(()=>[...document.querySelectorAll('#kb-goal,#kb-goal button,#kb-direct,#kb-direct button,#kb-dayRows,#kb-dayRows span,#kb-dayLinks,.kbListShare,.kbTaskSum,.kbTask')].filter(e=>e.clientWidth>0&&e.scrollWidth>e.clientWidth+2).map(e=>[e.id,e.className,e.clientWidth,e.scrollWidth,e.innerText.slice(0,40)]));
   assert.deepEqual(clipped,[],width+'px '+JSON.stringify(clipped));
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  };
  await p.goto(new URL(paths.sesam,root).href);
  await el('#kb-goal').waitFor();
  await measure();
  assert.match(await text('#kb-scope'),/Energie je Portion.+Tageswert/);
  assert.match(await text('#kb-result'),/% vom Tageswert/);
  assert(!(await el('#kb-try').isVisible()));
  assert.equal(await el('#kb-dayBasis a').evaluate(e=>e.pathname),new URL('grundlagen-eiweiss.html',root).pathname);
  const portion=await text('#kb-result');
  await act('#kb-plus');assert.equal(await text('#kb-result'),portion);
  await act('#kb-minus');
  await snap('#kb-goal','einzel');
  if(width<500)await snap('#kb-valueBar','kopf');
  await act(width<500?'#kb-quickDay':'#kb-toggleDay');
  assert.equal(await el('#kb-dayRows button').count(),8);
  assert.equal(await el('#kb-dayRows [data-day-key=kcal] .kbDayBar').count(),1);
  assert.equal(await el('#kb-dayRows [data-day-key=fiber] .kbDayBar').count(),0);
  await measure();await snap('#kb-goal','alle');
  await act('#kb-dayRows [data-day-key=protein]');
  assert.match(await text('#kb-scope'),/Eiweiß/);
  assert(!(await el('#kb-try').isVisible()));
  await act('#kb-edit');
  assert.equal(await el('#kb-period').inputValue(),'day');
  await el('#kb-limit').fill('80');await el('#kb-other').fill('15');
  await act('#kb-save');
  assert.match(await text('#kb-result'),/Eigene Einstellung/);
  assert.match(await text('#kb-result'),/Heute eingeplant/);
  await act('#kb-resetGoal');assert.doesNotMatch(await text('#kb-result'),/Eigene Einstellung/);
  await act('#kb-edit');await el('#kb-limit').fill('91');await act('#kb-save');
  await act('#kb-dayBasis a');
  await el('#fxMass').fill('73');
  await act(':is(#fxTraining + .foodChoices, .choiceField:has(#fxTraining) .foodChoices) [data-option="1"]');
  const profile=await p.evaluate(()=>window.foodieDay.get());
  assert(profile.valid&&!profile.example);
  assert(profile.hi>profile.lo);
  await p.goBack();await el('#kb-result').waitFor();
  assert.doesNotMatch(await text('#kb-result'),/Eigene Einstellung/);
  assert.match(await text('#kb-result'),/–.+%/);
  assert.match(await text('#kb-node-bowl .share'),/–/);
  assert.match(await text('#kb-dayBasis'),/ohne Training/);
  await measure();
  await snap('#kb-goal','bereich');
  await act('#kb-metric [data-metric=kcal]');
  assert.match(await text('#kb-result'),new RegExp(profile.kcal.toLocaleString('de-DE').replace('.','\\.')));
  await act('#kb-dayBasis a');await el('#fxRisk').check();await p.goBack();
  await el('#kb-result').waitFor();
  assert.match(await text('#kb-result'),/Tageswert offen/);
  await act('#kb-toggleDay');
  for(const key of ['kcal','sat','protein'])assert.equal(await el('#kb-dayRows [data-day-key='+key+'] .kbDayBar').count(),0);
  assert.equal(await el('#kb-dayRows [data-day-key=salt] .kbDayBar').count(),1);
  await p.goto(new URL('alltag-kochbuch.html',root).href);
  await act('#kb-listDay');
  assert.equal(await el('#kb-list .kbListShare').count(),68);
  await measure();await snap('#kb-list .kbCard[data-recipe=sesam]','liste');
  assert.deepEqual(errors,[]);
  console.log(engine,width,'Tagesanteile und Rechner OK');
  await p.close();
 }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
