// Playwright. Auf einem lokalen HTTP-Server oder nach Veröffentlichung mit FOODIE_TEST_URL.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const recipes=require('../kueche/adressen.json');
const release=JSON.parse(fs.readFileSync(path.join(__dirname,'../../sw.js'),'utf8').match(/^const release=(.+);$/m)[1]);
const files=new Set(release.entries.map(([name])=>name));
assert.equal(files.size,release.entries.length);
const images=Object.fromEntries(require('../kueche/build.cjs').recipes.map(r=>[recipes[r.id],[r.photo.file,r.photo.preview,...Object.values(r.photos).map(p=>p.file)]]));
for(const dir of Object.values(recipes)){
 assert(files.has(dir+'index.html'),dir);
 for(const file of images[dir])assert(files.has(dir+file),dir+file);
}
assert(files.has('bilder/kueche.svg'));
for(const name of ['entdecken.css','bilder/entdecken-auswahl.webp','bilder/entdecken-wege.webp'])assert(files.has(name),name);
const app=JSON.parse(fs.readFileSync(path.join(__dirname,'../../manifest.webmanifest'),'utf8'));
for(const icon of app.icons){
 const file=icon.src.split('?')[0];
 assert(files.has(file),file);
 const png=fs.readFileSync(path.join(__dirname,'../..',file));
 assert.equal(icon.sizes,png.readUInt32BE(16)+'x'+png.readUInt32BE(20));
}
for(const shortcut of app.shortcuts)assert(files.has(shortcut.url.split('#')[0].slice(2)||'index.html'));
let root=process.env.FOODIE_TEST_URL;
const engine=process.argv[2]||'chromium';
(async()=>{
 // Playwrights WebKit sperrt mit setOffline auch Anfragen an den Worker.
 // Für den Offline-Test daher einen eigenen HTTP-Server nach dem Laden abschalten.
 let fixture;
 if(!root){
  const types={'.pdf':'application/pdf','.html':'text/html; charset=utf-8','.webp':'image/webp','.svg':'image/svg+xml','.jpg':'image/jpeg','.js':'text/javascript','.css':'text/css','.png':'image/png','.webmanifest':'application/manifest+json'};
  fixture=require('node:http').createServer((req,res)=>{
   const name=new URL(req.url,'http://localhost').pathname.replace(/\/$/,'/index.html').slice(1);
   if(name!=='sw.js'&&!files.has(name)){res.writeHead(404);res.end();return}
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
  // Auch wer über ein Rezept einsteigt, erhält eine App für die ganze Website.
  await p.goto(new URL(recipes.sesam,root).href,{timeout:35000});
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
  assert.equal(count,files.size);
  assert.equal(await p.evaluate(async()=>(await navigator.serviceWorker.ready).scope),root);
  await l('#appClose').tap();
  // Nach dem einmaligen Hinweis am Seitenende ist der Kopf auf dem Handy kompakt.
  if(!await l('#allPages').isVisible())await l('#expand').tap();
  await l('#allPages').tap();await l('#appMenu').tap();await l('#appDialog').waitFor();
  await l('#appClose').tap();
  await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
  if(fixture){fixture.close();fixture.closeAllConnections()}
  if(engine==='chromium')await context.setOffline(true);
  await p.reload({timeout:15000});
  await l('#kb-cook').waitFor();
  assert(!await l('#appOffer').isVisible());
  await p.goto(root,{timeout:15000});
  assert(await l('.fieldArt img').first().evaluate(e=>e.naturalWidth>0));
  // Das Familiendokument hat eigene Links und bleibt ohne Server bedienbar.
  await l('.familyDoor').tap();
  await l('#frage').waitFor();
  assert.equal(await l('.wege').evaluate(e=>getComputedStyle(e).display),'grid');
  assert.equal(p.url(),new URL('entdecken.html',root).href);
  assert(await l('.heroArt').evaluate(e=>e.naturalWidth>0));
  await l('header nav [href="#wissen"]').tap();
  await l('#wissenNav [href="#vielfalt"]').tap();
  for(const anchor of ['koerper','vielfalt','klima'])assert(await l('#wissen #'+anchor).isVisible());
  assert.equal(await l('[data-wusstest]').count(),48);
  await l('[data-gruppe=wasser] button').first().tap();
  assert.match(await l('[data-gruppe=wasser] .zumProbieren').textContent(),/Minzblätter/);
  assert.match(await l('[data-gruppe=wasser]').textContent(),/ungesüßter Tee/);
  await l('[data-katalog=gemuese]').tap();
  assert(await l('.familie li').count()>=30);
  await l('#sortenSuche').fill('Mangold');
  assert.equal(await l('.familie li:visible').count(),1);
  assert.match(await l('.familie li:visible').textContent(),/Kalium/);
  await l('#schliessen').tap();
  await l('header nav [href="#spiele"]').tap();
  await l('#spiele [href="#reise"]').tap();
  assert.equal(await l('[data-land]').count(),16);
  await l('[data-land=mexiko]').tap();
  assert.match(await l('#reiseIdee').textContent(),/Mexiko/);
  await l('header nav [href="#wissen"]').tap();
  await l('#wissenNav [href="#klima"]').tap();
  await l('[data-luft=mehr]').tap();
  assert.match(await l('#luftText').textContent(),/Wärme/);
  assert.equal(await l('.i98').first().evaluate(e=>getComputedStyle(e).backgroundSize),'300% 200%');
  await l('[data-sosse="1"]').tap();
  await l('#gericht-1').scrollIntoViewIfNeeded();
  await l('#gericht-1 img').evaluate(img=>img.decode());
  assert.equal(await l('#gericht-1 a').evaluate(a=>a.href),root+recipes['spaghetti-soja']);
  await l('header nav [href="#spiele"]').tap();
  await l('#spiele [href="#garten"]').tap();
  await l('#garten').waitFor({state:'visible'});
  assert.equal(await l('#runde').textContent(),'Runde 1 von 6');
  assert.equal(await l('#ernteStand').textContent(),'0 Sterne');
  await l('header nav [href="#spiele"]').tap();
  await l('#spiele [href="#paare"]').tap();
  for(const size of [3,4,5]){
   await l('[data-groesse="'+size+'"]').tap();
   assert.equal(await l('#karten > *').count(),size*size);
   assert.equal(await l('#paarStand').textContent(),'0 von '+Math.floor(size*size/2)+' Sternen');
  }
  await l('#karten button').first().tap();
  assert.equal(await l('#karten .gedreht .motiv .art').count(),1);
  await l('header nav [href="#hunger"]').tap();
  assert(!await l('#kleineAuswahl').isVisible());
  for(const id of ['gleich','selbst','kochen','sport','weg','schule']){
   await l('[data-lust='+id+']').tap();
   assert(await l('[data-karte]').count()>=15);
  }
  await l('[data-karte]').first().tap();
  assert(await l('#mitnehmen').isVisible());
  await l('header nav [href="#box"]').tap();
  assert.equal(await l('[data-plan]').count(),15);
  await l('[data-slot="1"]').tap();
  await l('[data-wahl=kaese]').tap();
  await l('[data-start=wrap]').tap();
  await l('#packen').tap();
  assert.match(await l('#liste').textContent(),/Vollkornwrap.*Käse.*Gurke/);
  await l('[data-start=hafer]').tap();
  assert.match(await l('#liste').textContent(),/Hafer.*Löffel/);
  // Die persönliche Box ist kein Teil des Offline-Pakets. Sie kann nur im
  // Browser, freiwillig und getrennt vom Gast gespeichert und gelöscht werden.
  const key='foodie-entdecken-1-eule';
  const readPlace=()=>p.evaluate(name=>localStorage.getItem(name),key);
  await l('#merken').tap();assert.equal(await readPlace(),null);
  await l('#merkHinweis a').tap();
  await l('[data-platz=eule]').tap();assert.equal(await readPlace(),null);
  await l('#los').tap();
  assert.equal(JSON.parse(await readPlace()).stars[0].mode,'hafer');
  await p.reload({timeout:15000});
  await l('.platzLink').tap();
  await l('#wechsel').waitFor();
  assert.equal(await l('[data-laden]').count(),0);
  await l('#wechsel').tap();await l('[data-platz=eule]').tap();
  await l('[data-laden]').first().tap();
  await l('#boxTitle').waitFor();
  assert.equal(await l('[data-start=hafer]').getAttribute('aria-pressed'),'true');
  await l('.platzLink').tap();
  await l('#platzLoeschen').tap();await l('#los').tap();
  assert.equal(await readPlace(),null);
  await l('.zumStart').tap();
  await l('#ways').waitFor();
  assert.equal(p.url(),root);
  // Auch ohne Server eine Mahlzeit speichern und nach einem Neustart einplanen.
  await p.goto(new URL(require('../../wege.json').tagesplanung,root).href,{timeout:15000});
  await l('#planModes [value=meal]').tap();
  await l('#planMealName').fill('Apfel mit Haferflocken');
  await l('#planYield').fill('2');
  for(const [name,id,m] of [['Apfel',38147,100],['Haferflocken',37914,50]]){
   await l('#planSearch').fill(name);
   await l('#planHits [data-food="'+id+'"]').tap();
   await l('#planDraft input').last().fill(String(m));
  }
  await l('#planRemember').tap();
  await l('#planSaved button').first().tap();
  assert.equal(await l('#planKcal').innerText(),'116 kcal');
  await p.reload({timeout:15000});
  await l('#planSavedGo').tap();
  assert.equal(await l('#planRows li').count(),0);
  assert.equal(await l('#planSaved h3').innerText(),'Apfel mit Haferflocken');
  await l('#planSaved button').first().tap();
  assert.equal(await l('#planKcal').innerText(),'116 kcal');
  // Offline zwischen den Eiweißquellen wechseln. Die gespeicherte Mahlzeit bleibt erhalten.
  await l('#planModes [value=recipe]').tap();
  await l('#planRecipe').selectOption({value:'sesam'});
  await l('#planAdd').tap();
  const originalDay=await l('#planFigures').textContent();
  await l('#planRows .planOptions button').last().tap();
  assert.notEqual(await l('#planFigures').textContent(),originalDay);
  await l('#planRows .planDish img').evaluate(img=>img.decode());
  await l('#planRows .planOptions button').first().tap();
  assert.equal(await l('#planFigures').textContent(),originalDay);
  const tests=['alltag-kochbuch.html?von=alltag#sesam','vergleichen.html','alltag-etikett.html','alltag-kochbuch.html#bowl-lachs',recipes.ramen+'index.html',recipes.rotkohl+'?von=alltag','index.html#kapitel/alltag'];
  for(const path of tests){
   const response=await p.goto(new URL(path,root).href,{timeout:20000});
   assert(response.ok()&&(engine==='webkit'||response.fromServiceWorker()),path);
   await l('#altDock').waitFor();
   if(path.startsWith('alltag-kochbuch')||path.startsWith('rezepte/')){
    assert.equal(await l('#kb-directions li').count(),6);
    await l('#kb-readProof').tap();
    assert(await l('#kb-template').isVisible());
    assert(await l('#kb-template a[href^="https://"]').count()>0);
    await capture(new URL(p.url()).pathname.split('/').filter(Boolean).pop());
    await l('#kb-proof summary').tap();
    await l('#kb-plus').tap();
    assert.match(await l('#kb-serves').textContent(),/3/);
    await l('#kb-cook').tap();await l('#kb-stove').waitFor();await l('#kb-exit').tap();
   }
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  }
  const offline=await p.evaluate(async({pages,recipes,images})=>{
   const missing=[];
   for(const name of [...pages,...recipes]){
    const res=await fetch(name||'./');
    if(!res.ok||!(await res.text()).includes('foodie.js?v='))missing.push(name);
   }
   for(const dir of recipes)for(const file of images[dir]){
    const img=new Image();
    img.src=dir+file;
    try{await img.decode()}catch{missing.push(img.src)}
   }
   return missing;
  },{pages:Object.values(require('../../wege.json')),recipes:Object.values(recipes),images});
  assert.deepEqual(offline,[]);
  assert.deepEqual(errors,[]);
  console.log(engine,count,'Dateien',fixture||engine==='chromium'?'offline':'live mit Worker','Installationshilfe, Bilder,',Object.keys(recipes).length,'Rezepte, Kochmodus und gespeicherte Mahlzeiten OK');
 }finally{if(fixture?.listening)fixture.close();await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
