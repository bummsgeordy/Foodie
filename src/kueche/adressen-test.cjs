// Direkteinstiege wie aus einem Suchergebnis, unabhängig von der Startseite.
const assert=require('node:assert/strict');
const playwright=require('playwright');
const addresses=require('./adressen.json');
const root=process.env.FOODIE_TEST_URL||'http://127.0.0.1:8476/';
const engine=process.argv[2]||'webkit',width=Number(process.argv[3]||390);
const paths=require('../../wege.json');
const publicURL=(process.env.FOODIE_URL||'https://'+require('node:fs').readFileSync('CNAME','utf8').trim()).replace(/\/?$/,'/');
(async()=>{
 const browser=await playwright[engine].launch({headless:true,...engine==='chromium'&&process.env.CHROMIUM_PATH&&{executablePath:process.env.CHROMIUM_PATH}});
 try{
  for(const enabled of [true,false]){
   const page=await browser.newPage({viewport:{width,height:844},isMobile:width<980,hasTouch:true,locale:'de-DE',serviceWorkers:'block',javaScriptEnabled:enabled});
   page.setDefaultTimeout(7500);
   const failures=[];
   page.on('pageerror',err=>failures.push(err.message));
   page.on('response',resp=>{if(resp.status()>=400&&resp.url().startsWith(root))failures.push(resp.status()+' '+resp.url())});
   let count=0;
   for(const [id,path] of Object.entries(addresses)){
    const url=new URL(path,root).href;
    const response=await page.goto(url);
    assert.equal(response.status(),200,url);
    await page.locator(enabled?'#kb-cook':'#foodieReading #kb-directions').waitFor();
    await page.locator('#kb-intro img').evaluate(img=>img.decode());
    const state=await page.evaluate(()=>{
     const find=s=>document.querySelector(s);
     const data=JSON.parse(find('script[type="application/ld+json"]').textContent);
     return {title:find('#kochbuch h1').textContent,name:data.name,count:find('#kb-directions').children.length,
      url:data.url,canonical:find('[rel=canonical]').href,all:[...document.querySelectorAll('#kochbuch a')].find(a=>a.textContent.includes('Alle Rezepte'))?.href,
      overflow:document.documentElement.scrollWidth-innerWidth,amount:find('#kb-ingredientsTitle').textContent,
      self:!!find('#kb-intro img').naturalWidth};
    });
    assert.equal(state.name,state.title,id);
    assert.equal(state.count,6,id);
    assert.equal(state.canonical,publicURL+path,id);
    assert.equal(state.url,state.canonical);
    assert.equal(state.all,new URL(paths.kochbuch,root).href);
    assert(state.self);
    assert.match(state.amount,/2 Portionen/);
    if(state.overflow>1)failures.push([id,'Breite',state.overflow]);
    if(process.env.FOODIE_SCREENSHOTS&&['sesam','linsenpaprika'].includes(id))
     await page.screenshot({path:'/tmp/rezepte-'+[engine,width,id,enabled].join('-')+'.png'});
    if(enabled&&id==='sesam'){
     await page.locator('#kb-plus').tap();
     assert.match(await page.locator('#kb-serves').textContent(),/3 Portionen/);
     await page.locator('#kb-minus').tap();
     await page.locator('#kb-cook').tap();
     await page.locator('#kb-stove[open]').waitFor();
     await page.keyboard.press('Escape');
     await page.locator('#kb-page a').filter({hasText:'Alle Rezepte'}).first().tap();
     await page.locator('#kb-list').waitFor();
     assert.equal(await page.locator('#kb-list a[data-recipe]').count(),Object.keys(addresses).length);
     assert.equal(await page.locator('script[type="application/ld+json"]').evaluate(n=>JSON.parse(n.textContent)['@type']),'ItemList');
     if(process.env.FOODIE_SCREENSHOTS)await page.screenshot({path:'/tmp/rezepte-liste-'+engine+'-'+width+'.png'});
     await page.goBack();
     await page.locator('#kb-cook').waitFor();
     assert.equal(page.url(),url);
    }
    count++;
   }
   console.log(engine,width,enabled?'interaktiv':'statisch',count,'Direkteinstiege',failures.slice(0,4));
   assert.deepEqual(failures,[]);
   await page.close();
  }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
