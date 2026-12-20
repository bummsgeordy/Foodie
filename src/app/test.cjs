// Playwright. Auf einem lokalen HTTP-Server oder nach Veröffentlichung mit FOODIE_TEST_URL.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
let root=process.env.FOODIE_TEST_URL||'http://127.0.0.1:8481/';
const engine=process.argv[2]||'chromium';
(async()=>{
 // Playwrights WebKit sperrt mit setOffline auch Anfragen an den Worker.
 // Für den Offline-Test daher einen eigenen HTTP-Server nach dem Laden abschalten.
 let fixture;
 if(engine==='webkit'&&!process.env.FOODIE_TEST_URL){
  const fs=require('node:fs'),path=require('node:path');
  const types={'.html':'text/html; charset=utf-8','.webp':'image/webp','.svg':'image/svg+xml','.js':'text/javascript','.css':'text/css','.png':'image/png','.webmanifest':'application/manifest+json'};
  const files=new Set([...Object.values(require('../../wege.json')),'sw.js','index.html','404.html','foodie.js','foodie.css','sitemap.xml','robots.txt','daten.csv','manifest.webmanifest']);
  fixture=require('node:http').createServer((req,res)=>{
   const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';
   if(!files.has(name)&&!(/^(?:(?:bilder\/)?[a-z-]+\.webp|qr-\d+\.svg|icons\/foodie-[a-z0-9]+\.png)$/.test(name))){res.writeHead(404);res.end();return}
   res.writeHead(200,{'Content-Type':types[path.extname(name)]||'text/plain','Cache-Control':'no-store'});
   res.end(fs.readFileSync(name));
  });
  await new Promise(resolve=>fixture.listen(0,'127.0.0.1',resolve));
  root='http://127.0.0.1:'+fixture.address().port+'/';
 }
 const browser=await ({chromium,webkit})[engine].launch({headless:true,...(engine==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 try{
  const context=await browser.newContext({viewport:{width:320,height:680},isMobile:true,hasTouch:true,locale:'de-DE',
   userAgent:engine==='webkit'?'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1':'Mozilla/5.0 (Linux; Android 15; Pixel) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36'});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',err=>{errors.push(err.message);console.error(err.message)});
  p.setDefaultTimeout(7500);
  await p.goto(root,{timeout:35000});
  const l=sel=>p.locator(sel);
  const capture=async name=>{if(process.env.FOODIE_CAPTURE)await p.screenshot({path:process.env.FOODIE_CAPTURE+engine+name+'.png'})};
  await l('#appOpen').waitFor();
  await capture('entry');
  await l('#appOpen').tap();
  assert.equal(await l('#appPlatform').inputValue(),engine==='webkit'?'ios':'android');
  await capture('help');
  for(const key of ['mac','chrome','ios','android','firefox','edge','other']){
   await l('#appPlatform').selectOption(key);
   assert(await l('#appSteps li').count()>=2);
   assert(await l('#appDialog').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }
  await p.waitForFunction(()=>document.getElementById('orientation').shadowRoot.querySelector('#appState').textContent.startsWith('Offline bereit'),null,{timeout:45000});
  const count=await p.evaluate(async()=>{
   const key=(await caches.keys()).find(k=>k.startsWith('foodie-offline-'));
   return (await (await caches.open(key)).keys()).length;
  });
  assert(count>60);
  await l('#appClose').tap();
  await l('#altDock button').tap();await l('#appMenu').tap();await l('#appDialog').waitFor();
  await l('#appClose').tap();
  await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
  if(fixture){fixture.close();fixture.closeAllConnections()}
  if(engine==='chromium')await context.setOffline(true);
  await p.reload({timeout:15000});
  assert(!await l('#appOffer').isVisible());
  assert(await l('img.landscape').first().evaluate(e=>e.naturalWidth>0));
  const tests=['alltag-kochbuch.html?von=alltag#sesam','vergleichen.html','alltag-etikett.html','alltag-kochbuch.html#bowl-lachs','index.html#kapitel/alltag'];
  for(const path of tests){
   const response=await p.goto(new URL(path,root).href,{timeout:20000});
   assert(response.ok()&&(engine==='webkit'||response.fromServiceWorker()),path);
   await l('#altDock').waitFor();
   if(path.startsWith('alltag-kochbuch')){
    assert.equal(await l('#kb-directions li').count(),6);
    await l('#kb-readProof').tap();
    assert(await l('#kb-template').isVisible());
    assert(await l('#kb-template a[href^="https://"]').count()>0);
    await capture(path.endsWith('sesam')?'tofu':'bowl');
    await l('#kb-proof summary').tap();
    await l('#kb-plus').tap();
    assert.match(await l('#kb-serves').textContent(),/3/);
    await l('#kb-cook').tap();await l('#kb-stove').waitFor();await l('#kb-exit').tap();
   }
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  }
  const offline=await p.evaluate(async(paths)=>{
   const missing=[];
   for(const name of paths){
    const res=await fetch(name||'./');
    if(!res.ok||!(await res.text()).includes(name?'foodie.js?v=':'<script id="foodieApp">'))missing.push(name);
   }
   return missing;
  },Object.values(require('../../wege.json')));
  assert.deepEqual(offline,[]);
  assert.deepEqual(errors,[]);
  console.log(engine,count,'Dateien',fixture||engine==='chromium'?'offline':'live mit Worker','Installationshilfe, Bilder, Rezepte und Kochmodus OK');
 }finally{if(fixture?.listening)fixture.close();await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
