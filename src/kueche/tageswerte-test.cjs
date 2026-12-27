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
   const clipped=await p.evaluate(()=>[...document.querySelectorAll('#kb-goal,#kb-goal button,#kb-direct,#kb-direct button,#kb-fastMetrics,#kb-fastMetrics button,#kb-modes,#kb-readout,#kb-planSingle,#kb-dayRows,#kb-dayRows span,#kb-dayLinks,.kbListShare,.kbTaskSum,.kbTask')].filter(e=>e.clientWidth>0&&e.scrollWidth>e.clientWidth+2).map(e=>[e.id,e.className,e.clientWidth,e.scrollWidth,e.innerText.slice(0,40)]));
   assert.deepEqual(clipped,[],width+'px '+JSON.stringify(clipped));
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  };
  await p.goto(new URL(paths.sesam,root).href);
  await el('#kb-goal').waitFor();
  await measure();
  assert.match(await text('#kb-scope'),/Energie je Portion.+Tageswert/);
  const all='#kb-dayRows',single='#kb-result';
  const switcher='#kb-modes [data-mode=nutrition]',direct='#kb-direct [data-direct=nutrition]';
  const state=async multi=>{
   assert.equal(await el(all).isVisible(),multi);
   assert.equal(await el(single).isVisible(),!multi);
   assert.equal(await el('#kb-metric').isVisible(),!multi);
   for(const selector of [switcher,direct]){
    assert.equal(await el(selector).getAttribute('aria-pressed'),'true');
    assert.equal(await el(selector).getAttribute('data-nutrition-view'),multi?'all':'single');
    assert.match(await el(selector).getAttribute('aria-label'),multi?/Alle Werte.+Einzelwert/:/Einzelwert.+Alle Werte/);
   }
   if(width<500){
    assert.equal(await el('#kb-fastMetrics').isVisible(),multi);
    assert.equal(await el('#kb-planSingle').isVisible(),!multi);
   }
  };
  assert.equal(await el('#kb-modes button').count(),3);
  assert.equal(await el('#kb-direct button').count(),3);
  await state(true);
  assert(!(await el('#kb-try').isVisible()));
  assert.equal(await el('#kb-dayBasis > a').evaluate(e=>e.pathname),new URL('grundlagen-eiweiss.html',root).pathname);
  const protein='#kb-dayRows [data-day-key=protein]';
  assert.match(await text(protein),/DGE-Empfehlung/);
  assert.match(await text(protein+' .kbAuthor'),/84 g.+38 %/s);
  assert.equal(await el(protein+' .kbDayBar').count(),2);
  assert.equal(await el('#kb-dayBasis .kbAuthorNote a').getAttribute('href'),'https://naehrstoffatlas.engert.me/#vergleich-protein');
  const portion=await text('#kb-dayRows [data-day-key=kcal]');
  await act('#kb-plus');assert.equal(await text('#kb-dayRows [data-day-key=kcal]'),portion);
  await act('#kb-minus');
  assert.equal(await el('#kb-dayRows button').count(),8);
  assert.equal(await el('#kb-dayRows [data-day-key=kcal] .kbDayBar').count(),1);
  assert.equal(await el('#kb-dayRows [data-day-key=fiber] .kbDayBar').count(),1);
  assert.match(await text('#kb-dayRows [data-day-key=fiber]'),/Mindestmenge.+Teil.+9,3 g.+30 g.+≈ 31 %/s);
  const dayRow=key=>all+' [data-day-key='+key+']';
  const blue=async selector=>assert.equal(await el(selector).evaluate(node=>getComputedStyle(node).backgroundColor),'rgb(40, 105, 158)');
  await blue(protein+' .kbAuthorBar b');
  for(const key of ['protein','kcal','fat','carbs'])assert.equal(await el(dayRow(key)+' .kbLimitBar').count(),0);
  for(const key of ['sat','salt']){
   assert.match(await text(dayRow(key)),/Begrenzen/);
   assert.equal(await el(dayRow(key)+' .kbLimitBar').count(),1);
  }
  assert.equal(await el(dayRow('sugar')+' .kbFreeSugar').count(),1);
  assert.match(await text(dayRow('sugar')),/Freie Zucker.+4,2 g.+unter 58 g.+7 %.+Gesamtzucker.+6,7 g/s);
  await measure();await snap('#kb-goal','alle');
  if(width<500){
   await snap('#kb-valueBar','kopf');
   await snap('#kb-fastMetrics','kurz');
   await act(direct);await state(false);
   assert.match(await text('#kb-planSingle'),/kcal.+%/);
   await act('#kb-direct [data-direct=price]');await act(direct);await state(false);
   await act(direct);await state(true);
   await act('#kb-direct [data-direct=co2]');await act(direct);await state(true);
  }
  await act('#kb-modes [data-mode=co2]');await act(switcher);await state(true);
  await act(switcher);await state(false);
  assert.match(await text(single),/% vom Tageswert/);
  await snap('#kb-goal','einzel');
  await act(switcher);await state(true);
  for(const key of ['salt','sat','sugar','fiber']){
   await act(dayRow(key));await state(false);
   if(key==='sugar'){
    assert.match(await text(single),/Freie Zucker.+4,2 g.+7 %.+Gesamtzucker.+6,7 g.+Obst und Milch.+Ahornsirup/s);
    assert.equal(await el(single+' .kbFreeSugar').count(),1);
    assert.match(await text('#kb-scope'),/Gesamtzucker.+freie Zucker/);
   }else if(key==='fiber'){
    assert.match(await text(single),/Rund 31 % der Mindestmenge.+30 g/s);
    assert.equal(await el(single+' .kbDayBar').count(),1);
   }else{
    assert.match(await text(single),/% der Tagesgrenze.+nicht ausschöpfen/s);
    assert.match(await text('#kb-scope'),/Tagesgrenze/);
    assert.equal(await el(single+' .kbLimitBar').count(),1);
   }
   await measure();await snap('#kb-goal',key);
   if(key==='salt'){
    await act('#kb-edit');
    assert.equal(await el('#kb-kind').inputValue(),'max');
    await el('#kb-limit').fill('1');await act('#kb-save');
    assert.match(await text(single),/186 % der Tagesgrenze/);
    await act('#kb-resetGoal');
    assert.match(await text(single),/31 % der Tagesgrenze/);
   }
   await act(switcher);await state(true);
  }
  await act('#kb-dayRows [data-day-key=protein]');
  await state(false);
  await act('#kb-modes [data-mode=price]');await act(switcher);await state(false);
  assert.match(await text('#kb-scope'),/Eiweiß/);
  assert(!(await el('#kb-try').isVisible()));
  await act('#kb-edit');
  assert.equal(await el('#kb-period').inputValue(),'day');
  await el('#kb-limit').fill('80');await el('#kb-other').fill('15');
  await act('#kb-save');
  assert.match(await text('#kb-result'),/Eigene Einstellung/);
  assert.equal(await el('#kb-result .kbProteinCompare').count(),0);
  assert.match(await text('#kb-result'),/Heute eingeplant/);
  await act('#kb-resetGoal');assert.doesNotMatch(await text('#kb-result'),/Eigene Einstellung/);
  await act('#kb-edit');await el('#kb-limit').fill('91');await act('#kb-save');
  await act('#kb-dayBasis > a');
  await el('#fxMass').fill('73');
  const beforeTraining=await p.evaluate(()=>window.foodieDay.get());
  await el('#fxTraining').check();
  const profile=await p.evaluate(()=>window.foodieDay.get());
  assert(profile.valid&&!profile.example);
  assert.deepEqual([profile.lo,profile.hi],[88,146]);
  assert.equal(profile.kcal,beforeTraining.kcal,'Training ist bereits im PAL enthalten');
  assert.equal(profile.scope,'Tagesmodell');
  await p.goBack();await el('#kb-result').waitFor();
  assert.doesNotMatch(await text('#kb-result'),/Eigene Einstellung/);
  assert.match(await text('#kb-result'),/–.+%/);
  assert.match(await text('#kb-node-bowl .share'),/–/);
  assert.doesNotMatch(await text('#kb-dayBasis'),/ohne Training/);
  assert.equal(await el('#kb-result .kbProteinCompare').count(),0);
  await measure();
  await snap('#kb-goal','bereich');
  await act('#kb-metric [data-metric=kcal]');
  assert.match(await text('#kb-result'),new RegExp(profile.kcal.toLocaleString('de-DE').replace('.','\\.')));
  await act('#kb-dayBasis > a');await el('#fxRisk').check();await p.goBack();
  await el('#kb-result').waitFor();
  assert.match(await text('#kb-result'),/Tageswert offen/);
  await act(switcher);await state(true);
  for(const key of ['kcal','sat','protein'])assert.equal(await el('#kb-dayRows [data-day-key='+key+'] .kbDayBar').count(),0);
  assert.equal(await el('#kb-dayRows [data-day-key=salt] .kbDayBar').count(),1);
  await p.goto(new URL('alltag-kochbuch.html',root).href);
  await act('#kb-listDay');
  // Eine Karte pro Gericht, mit je einem Tagesanteil für Energie und Eiweiß.
  assert.equal(await el('#kb-list .kbCard').count(),25);
  assert(await el('#kb-list .kbCard').evaluateAll(cards=>cards.every(a=>a.querySelectorAll('.kbListShare').length===2)));
  const card='#kb-list .kbCard[data-recipe=sesam]';
  await measure();await snap(card,'liste');
  await act('#kb-listBasis > a');await act('[data-protein-basis="author"]');
  await p.goBack();await el(card+' .kbDGE').waitFor();
  assert.match(await text(card+' .kbDGE'),/56 g.+56 %/s);
  assert.equal(await el(card+' .kbListShare > .kbAuthorBar').count(),1);
  await measure();
  await act(card);await el(protein+' .kbDGE').waitFor();
  assert.match(await text(protein),/84 g.+Richtwert des Autors.+38 %/s);
  assert.match(await text('#kb-overview'),/38 % Eiweiß.+1,2 g/s);
  assert.equal(await el(protein+' > .kbAuthorBar').count(),1);
  await blue(protein+' > .kbAuthorBar b');
  await measure();await snap('#kb-goal','autor');
  await act(protein);await state(false);
  assert.match(await text(single+' .status'),/38 % vom Tageswert/);
  assert.match(await text(single+' .kbDGE'),/56 g.+56 %/s);
  assert.equal(await el(single+' > .kbAuthorBar').count(),1);
  await act('#kb-dayBasis > a');await act('[data-protein-basis="dge"]');
  await p.goBack();await el(single+' .kbAuthor').waitFor();
  assert.match(await text(single+' .status'),/56 % vom Tageswert/);
  assert.deepEqual(errors,[]);
  console.log(engine,width,'Tagesanteile und Rechner OK');
  await p.close();
 }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
