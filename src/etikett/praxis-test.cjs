// Technische Aufgaben mit frischem Kontext. Kein Nachweis eines Tests mit Personen oder mit VoiceOver.
// Aufruf nach dem Build mit Playwright und axe-core. Die lokale Vorschau gibt nur den App-Bestand frei.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const dir=path.resolve(__dirname,'../..');
const data=require('./alltag.json');
const release=JSON.parse(fs.readFileSync(path.join(dir,'sw.js'),'utf8').match(/^const release=(.+);$/m)[1]);
const names=new Set(release.entries.map(([name])=>name));
const types={'.pdf':'application/pdf','.html':'text/html; charset=utf-8','.webp':'image/webp','.svg':'image/svg+xml','.jpg':'image/jpeg','.js':'text/javascript','.css':'text/css','.png':'image/png','.webmanifest':'application/manifest+json'};
async function fixture(){
 const server=require('node:http').createServer((req,res)=>{
  const name=new URL(req.url,'http://localhost').pathname.replace(/\/$/,'/index.html').slice(1);
  if(name!=='sw.js'&&!names.has(name)){res.writeHead(404);res.end();return}
  res.writeHead(200,{'Content-Type':types[path.extname(name)]||'text/plain','Cache-Control':'no-store'});
  fs.createReadStream(path.resolve(dir,name)).pipe(res);
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 return server;
}
async function workflow(engine,kind,root,width,large=false){
 const browser=await ({chromium,webkit})[engine].launch({headless:true,...(engine==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 const issues=[];
 try{
 const context=await browser.newContext({serviceWorkers:'block',viewport:{width,height:width<600?844:920},isMobile:width<600,hasTouch:width<600,locale:'de-DE'});
 const p=await context.newPage();
 const external=[];
 await p.route('**/*',route=>{
  const u=route.request().url();
  if(u.startsWith(root)||u.startsWith('data:'))return route.continue();
  external.push(u);return route.abort();
 });
 p.on('pageerror',err=>issues.push(err.message));
 p.setDefaultTimeout(7500);
 const l=selector=>p.locator(selector).first();
 const settle=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r)))));
 const enter=async selector=>{
  const node=l(selector);
  await node.waitFor({state:'visible'});
  if(width<600)await node.tap();
  else{await node.focus();await p.keyboard.press('Enter')}
  await settle();
 };
 const text=async selector=>(await l(selector).innerText()).replace(/\s+/g,' ');
 const shot=async n=>{
  if(process.env.FOODIE_CAPTURE)await p.screenshot({path:path.join(process.env.FOODIE_CAPTURE,engine+'-'+width+(large?'-gross':'')+'-'+n+'.png')});
 };
 const scanWidth=async title=>{
  const layout=await p.evaluate(()=>{
   const bad=[...document.querySelectorAll('#etikettenTool .et-lab, #etikettenTool .et-lab :is(div,button,label,input,a,tr,td,th)')].filter(el=>el.clientWidth>0&&(el.scrollWidth>el.clientWidth+3||el.getBoundingClientRect().right>innerWidth+2||el.getBoundingClientRect().left< -2));
   return [document.documentElement.scrollWidth-innerWidth,bad.map(el=>[el.id||el.className||el.innerText.slice(0,40),el.clientWidth,el.scrollWidth])];
  });
  assert(layout[0]<3&&layout[1].length===0,title+' · '+JSON.stringify(layout));
 };
 const audit=async id=>{
  await scanWidth(id);
  const violations=await p.evaluate(async id=>{
   const result=await axe.run(document.getElementById(id),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']},resultTypes:['violations']});
   return result.violations.map(v=>[v.id,v.nodes.map(n=>[n.target.join(' '),n.failureSummary])]);
  },id);
  if(violations.length)issues.push([id,violations]);
 };
 const ready=async url=>{
  await p.goto(root+url);
  await l('#altDock').waitFor({state:'attached'});
  if(large)await p.addStyleTag({content:'html {font-size:200% !important}'});
  await settle();
 };
 try{
 if(kind==='labels'){
  const direct=async part=>{
   await ready('alltag-etikett.html#'+part);
   const title=part.startsWith('vergleich-')?'#etMeatTitle':'#'+part+' h2';
   await l(title).waitFor({state:'visible'});
   await settle();
   const position=await l(title).boundingBox();
   assert(position.y>=0&&position.y<430,part+' · Zielüberschrift '+position.y);
   if(!await p.evaluate(()=>!!window.axe))await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
   await shot(part);
  };
  await direct('praeparate');
  assert.match(await text('#etPackReading'),/180 \+ 120 = 300 mg/);
  await enter('[data-packs="fish+depot"]');
  assert.match(await text('#etPackReading'),/6 \+ 5 = 11 mg/);
  await audit('praeparate');await shot('b6');
  await enter('[data-product="1"][data-etportion="0"]');
  assert.match(await text('#etPackReading'),/8,5 mg/);
  await enter('[data-packs="liquid+d"]');
  assert.match(await text('#etPackReading'),/45 µg.*1\.800 I\.E\./);
  assert.match(await text('#etPackChoice'),/450 mg.*EU-Höchstgehalt/);
  assert.match(await text('#etPackReading'),/1\.500 mg EPA und DHA/);
  assert.equal(await l('#etPackChoice a[href*="eur-lex"]').count(),1);
  assert.equal(await l('#etPackReading a[href*="bfr.bund.de"]').count(),1);
  await audit('praeparate');
  await enter('[data-product="0"][data-etportion="0"]');
  assert.match(await text('#etPackReading'),/29 µg.*354 mg/);
  assert.doesNotMatch(await text('#etPackReading'),/1\.500 mg/);
  await direct('algenoel');
  assert.match(await text('#etPackReading'),/122 \+ 232 = 354 mg/);
  assert.match(await l('#etPackChoice h3 a').getAttribute('href'),/#page=2$/);
  await audit('praeparate');
  for(const item of data.supplements){
   await enter('[data-packs="'+item.id+'"]');
   assert.equal(await l('#etPackChoice h3 a').getAttribute('href'),item.url);
   await scanWidth(item.id);
  }
  assert.match(await text('#etPackReading'),/3 g Kreatin.*3,5 g Pulver/);
  await direct('kreatin');
  assert.match(await text('#etPackReading'),/3 g Kreatin.*3,5 g Pulver/);
  assert.equal(await l('#etPackReading a').getAttribute('href'),'https://naehrstoffatlas.engert.me/#faq-kreatin');
  await direct('getraenke');
  assert.match(await text('#etMlMessage'),/53 g weniger Zucker.*209 kcal/);
  await enter('[data-ml="330"]');
  assert.match(await text('#etMlMessage'),/34,98 g/);
  await l('#etMl').fill('12,5');assert.match(await text('#etMlMessage'),/12,5 ml/);
  await l('#etMl').fill('');assert(await l('#etDrinkGrid').isHidden());
  await enter('[data-ml="500"]');await audit('getraenke');
  // Der Atlas übergibt nur den Anker. Lesetext und Produktgruppe passen auch bei Verlauf und Tastatur zusammen.
  const checkMeat=async(i,group)=>{
   assert.equal(await l('[data-meat-label="'+i+'"]').getAttribute('aria-pressed'),'true');
   assert.equal(await p.locator('[data-meat-label][aria-pressed="true"]').count(),1);
   const answer=l('#etMeatAtlas a');
   assert.equal(await answer.getAttribute('href'),'https://naehrstoffatlas.engert.me/#'+group.atlas[0]);
   assert.equal(await answer.getAttribute('rel'),'noopener noreferrer');
   assert((await text('#etMeatAtlas')).includes(group.atlas[1]));
  };
  for(const [i,group] of data.meat.entries()){
   await direct(group.anchor);
   await checkMeat(i,group);
   assert.equal(await l('#etGrams').inputValue(),String(group.portion));
   assert.match(await text('#etMeatGrid'),new RegExp(group.group));
  }
  await p.goBack();await settle();await checkMeat(5,data.meat[5]);
  await p.goForward();await settle();await checkMeat(6,data.meat[6]);
  await direct('aufschnitt');
  assert.equal(await l('#etGrams').inputValue(),'30');
  assert.match(await text('#etMeatGrid'),/0,21 g.*2,13 g.*offen/);
  await direct('fleischersatz');
  for(const [i,group] of data.meat.entries()){
   await enter('[data-meat-label="'+i+'"]');
   await checkMeat(i,group);
   assert.equal(await l('#etGrams').inputValue(),String(group.portion));
   assert.match(await text('#etMeatGrid'),new RegExp(group.group));
   assert.equal(await p.locator('#etMeatGrid tbody tr').count(),6);
   // Überschrift und Zahlen teilen sich jeweils dieselbe Spalte, auch bei großer Schrift.
   assert(await l('#etMeatGrid table').evaluate(el=>{
    const f=el.querySelector('thead tr').cells,h=el.querySelector('tbody tr').cells;
    return getComputedStyle(el).display==='table'&&[0,1,2].every(j=>Math.abs(f[j].getBoundingClientRect().right-h[j].getBoundingClientRect().right)<1);
   }));
   await scanWidth(group.group);
   if(i===0){
    await enter('[data-hack="1"]');assert.match(await text('#etMeatGrid'),/4,9 g/);
    await audit('fleischersatz');
   }
   if(i===1){
    assert.match(await text('#etMeatGrid'),/0,21 g.*2,13 g.*offen/);
    assert.match(await text('#etMeatMessage'),/gleich viel Salz/);
    await shot('aufschnitt');
    await enter('#etHundred');
    assert.match(await text('#etMeatGrid'),/2,2 g.*13 g/);
    await l('#etGrams').fill('0');assert(await l('#etMeatGrid').isHidden());
    await checkMeat(i,group);
    await l('#etGrams').fill('37,5');assert.match(await text('#etMeatGrid'),/37,5 g/);
    await checkMeat(i,group);
    assert.equal(new URL(p.url()).hash,'#fleischersatz');
   }
  }
  await enter('[data-meat-label="1"]');assert.equal(await l('#etGrams').inputValue(),'37,5');
  await enter('#etUsual');assert.equal(await l('#etGrams').inputValue(),'30');
  await enter('#etikettenTool .et-top a[href$="#praeparate"]');assert.match(p.url(),/#praeparate$/);
  await p.goBack();await settle();assert.match(p.url(),/#fleischersatz$/);
 }else{
  await ready('#kapitel/vergleichen');
  await enter('#exampleFull [data-pair=spaghetti]');
  await enter('#exampleFull [data-half-swap]');
  await enter('#servingChoice [value="2"]');
  assert.match(await text('#ingredients'),/110\s*g.*45\s*g.*170\s*g/);
  await shot('rezept');
  if(width<600){
   await enter('#altDock [data-live=kochbuch]');
   assert.match(await l('#kb-fromCompare .kbCard').getAttribute('href'),/#anteil\/50\/2$/);
   await enter('#kb-fromCompare .kbCard');
  }else{
   assert.match(await l('#swapCook').getAttribute('href'),/#anteil\/50\/2$/);
   await enter('#swapCook');
  }
  assert.match(await text('#kb-directions'),/Sojagranulat.*Rinderhack.*70 °C/);
  assert.match(await text('#kb-overview'),/666 kcal/);
  assert.equal(parseInt(await text('#kb-serves')),2);
  await enter('#bookPlan');
  assert.match(await text('#planRecent'),/Hack und Soja/);
  await enter('#planRecentActions [value="0.5"]');
  assert.equal(await text('#planKcal'),'333 kcal');
  await shot('plan');
  await enter('#planRows .planSteps button:last-child');
  assert.equal(await text('#planKcal'),'666 kcal');
  await enter('#planRows .planOptions button:last-child');
  assert.equal(await text('#planKcal'),'622 kcal');
  await enter('#planRows .planOptions button:first-child');
  await enter('#planRows .planRemove');
  assert.match(await text('#planCount'),/leer/);
 }
 assert.deepEqual(external,[]);
 assert.deepEqual(issues,[]);
 console.log(engine,width,large?'200 %':'100 %',kind,'OK');
 }catch(e){await shot(kind+'-fehler');console.error(engine,width,p.url(),issues.length?JSON.stringify(issues).slice(0,1900):'');throw e}
 }finally{await browser.close()}
}
(async()=>{
 const server=await fixture(),root='http://127.0.0.1:'+server.address().port+'/';
 try{
  for(const kind of process.argv.slice(2).length?process.argv.slice(2):['labels','day']){
   for(const [engine,width,large] of [['chromium',390],['webkit',320],['webkit',430],['chromium',1280],['chromium',1280,true]])await workflow(engine,kind,root,width,large);
  }
 }finally{server.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
