// Mobile Startbedingungen simulieren. Kein Ersatz für das eingebaute Safari mit Wipr.
const {chromium,webkit,devices}=require('playwright');
const assert=require('node:assert/strict');
const root=process.env.FOODIE_TEST_URL||'http://127.0.0.1:8481/';
const engine=process.argv[2]||'webkit';
(async()=>{
 const browser=await ({chromium,webkit})[engine].launch({headless:true,...(engine==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 async function test(mode,width){
  const ctx=await browser.newContext({...devices['iPhone 13'],locale:'de-DE',viewport:{width,height:820},deviceScaleFactor:1,javaScriptEnabled:mode!=='noscript',serviceWorkers:'block'});
  try{
   const p=await ctx.newPage(),errors=[];
   p.setDefaultTimeout(7500);
   p.on('pageerror',err=>errors.push(err.message));
   let scripts=0;
   await ctx.route('**/foodie.js*',r=>{
    scripts++;
    return mode==='blocked'?r.abort('blockedbyclient'):r.continue();
   });
   await p.addInitScript(mode=>{
    const denied=()=>{throw new DOMException('Test: blockiert','SecurityError')};
    if(mode==='storage'){
     for(const property of ['localStorage','sessionStorage'])Object.defineProperty(window,property,{get:denied});
     Object.defineProperty(navigator,'serviceWorker',{get:denied});
     Object.defineProperty(document,'currentScript',{get:()=>null});
     history.replaceState=denied;
    }
    if(mode==='withoutShare'){
     const original=Object.getOwnPropertyDescriptor(ShadowRoot.prototype,'innerHTML');
     Object.defineProperty(ShadowRoot.prototype,'innerHTML',{...original,set(value){
      original.set.call(this,value);
      this.querySelector('.sharePage')?.remove();
     }});
    }
    if(mode==='interrupted')Element.prototype.attachShadow=denied;
   },mode);
   const visit=url=>p.goto(new URL(url,root).href,{timeout:35000});
   const l=s=>p.locator(s).first();
   const capture=async name=>{
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),mode+' '+name);
    if(process.env.FOODIE_CAPTURE)await p.screenshot({path:process.env.FOODIE_CAPTURE+engine+mode+name+'.png'});
   };
   await visit('');
   assert.equal(scripts,0);
   if(mode==='noscript'||mode==='interrupted'){
    await l('#foodieReading .readStatus').waitFor();
    await capture('home');
    for(const key of ['ernaehrung','gesundheit','umwelt','alltag']){
     await l('.doors a[href="#kapitel/'+key+'"]').tap();
     await l('.readChapter:target').waitFor();
     assert.equal(await l('.readChapter:target').getAttribute('id'),'kapitel/'+key);
     await capture(key);
     await l('.readChapter:target .related a').tap();
    }
    await l('.doors a[href="#kapitel/ernaehrung"]').tap();
    await l('.readChapter:target .cite').tap();
    await l('.readChapter:target a[href^="https://"]').waitFor();
    if(mode==='interrupted'){
     assert.equal(errors.length,1);
     assert.match(errors[0],/Test: blockiert/);
     errors.length=0;
    }
   }else{
    await l('#altDock').waitFor();
    await capture('home');
    await l('.doors a[data-route=ernaehrung]').tap();
    await l('[data-view=ernaehrung] h1').waitFor();
    await p.goBack();
    await l('.doors').waitFor();
    if(mode==='blocked'){
     await visit('vergleichen.html');
     await l('.readStatus').waitFor();
     await capture('finder');
     await l('.readStatus a').tap();
    }else await visit('vergleichen.html');
    await l('#profiles button').waitFor();
    await p.locator('#profiles button').filter({hasText:/^Klima$/}).tap();
    assert.equal(await l('#profiles button[aria-pressed=true]').textContent(),'Klima');
    await capture('interactive');
    assert.equal(scripts,1);
    if(mode==='blocked'){
     await visit('alltag-kochbuch.html?von=alltag#sesam');
     await l('.readStatus a').tap();
     await l('#kb-directions li').waitFor();
     assert.equal(new URL(p.url()).hash,'#sesam');
     assert.equal(new URL(p.url()).search,'?von=alltag');
     await visit('alltag-kochbuch.html');
     await l('a[data-recipe="sesam"]').tap();
     await l('#kb-directions li').waitFor();
     assert.equal(new URL(p.url()).hash,'#sesam');
    }
   }
   assert.deepEqual(errors,[]);
   console.log(engine,mode,width,'OK');
  }finally{await ctx.close()}
 }
 try{
  for(const [mode,width] of [['blocked',375],['noscript',320],['storage',390],['withoutShare',390],['interrupted',375]])await test(mode,width);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
