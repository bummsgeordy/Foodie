// Mobile Startbedingungen simulieren. Kein Ersatz für das eingebaute Safari mit Wipr.
const {chromium,webkit,devices}=require('playwright');
const assert=require('node:assert/strict');
const tofu=require('../kueche/adressen.json').sesam;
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
   let scripts=0,block=mode==='blocked';
   await ctx.route('**/foodie.js*',r=>{
    scripts++;
    return block?r.abort('blockedbyclient'):r.continue();
   });
   await p.addInitScript(mode=>{
    const denied=()=>{throw new DOMException('Test: blockiert','SecurityError')};
    if(mode==='storage'){
     for(const property of ['localStorage','sessionStorage'])Object.defineProperty(window,property,{get:denied});
     Object.defineProperty(navigator,'serviceWorker',{get:denied});
     Object.defineProperty(document,'currentScript',{get:()=>null});
     history.replaceState=denied;
    }
    if(mode==='nodesOnly'){
     // 12c3505 bricht unter dieser Bedingung auf der Rezeptseite mit D6-T-8794 ab.
     for(const method of ['append','replaceWith']){
      const original=Element.prototype[method];
      Element.prototype[method]=function(...args){
       if(args.some(value=>typeof value==='string'))throw new TypeError('Test: DOM-Knoten erwartet');
       return original.apply(this,args);
      };
     }
    }
    if(mode==='withoutShare'){
     const original=ShadowRoot.prototype.replaceChildren;
     ShadowRoot.prototype.replaceChildren=function(...args){
      original.apply(this,args);
      this.querySelector('.sharePage')?.remove();
     };
    }
    if(mode==='restricted'){
     Element.prototype.attachShadow=denied;
     Object.defineProperty(ShadowRoot.prototype,'innerHTML',{set:denied});
     window.MutationObserver=window.ResizeObserver=class{constructor(){denied()}};
     history.replaceState=()=>{throw new TypeError('Test: blockiert')};
     Object.defineProperty(history,'state',{get:denied});
     window.matchMedia=undefined;
     const select=document.querySelector.bind(document);
     document.querySelector=key=>key==='meta[name=description]'?null:select(key);
     const listen=window.addEventListener;
     window.addEventListener=function(key,...args){
      if(key==='beforeinstallprompt')denied();
      return listen.call(this,key,...args);
     };
    }
    if(mode==='interrupted'){
     const create=document.createElement.bind(document);
     document.createElement=(name,...args)=>name==='template'?denied():create(name,...args);
    }
   },mode);
   const visit=url=>p.goto(new URL(url,root).href,{timeout:35000});
   const l=s=>p.locator(s).first();
   const capture=async name=>{
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),mode+' '+name);
    if(process.env.FOODIE_CAPTURE)await p.screenshot({path:process.env.FOODIE_CAPTURE+engine+mode+name+'.png'});
   };
   await visit('');
   if(mode!=='noscript')assert.equal(scripts,1);
   const retry=async()=>{
    // Erst der bewusste Klick nach Ende des Ausfalls darf einen neuen
    // Skriptabruf starten. Ein laufender Block darf keine Schleife erzeugen.
    const action=l('[data-retry]');
    await action.waitFor();
    const before=scripts;
    block=false;
    await action.tap();
    await l('#altDock').waitFor();
    assert.equal(scripts,before+1);
    block=true;
   };
   if(mode==='blocked'){
    await l('#readDock').waitFor();
    await capture('home-fallback');
    await l('#readDock [data-route=vergleichen]').tap();
    await l('[id="kapitel/vergleichen"]:target').waitFor();
    await l('#readDock a[href*="alltag-kochbuch"]').tap();
    await l('#kb-list a[data-recipe=sesam]').tap();
    await l('#foodieReading #kb-directions').waitFor();
    await retry();
    await l('#kb-cook').waitFor();
    assert.equal(p.url(),new URL(tofu,root).href);
    await visit('');
    await retry();
   }
   if(mode==='noscript'||mode==='interrupted'){
    await l('#foodieReading .readStatus').waitFor();
    await capture('home');
    const code=p.locator('#foodieReading .startCode');
    if(mode==='interrupted')assert.match(await code.innerText(),/^Fehlercode H2-S(?:-\d+)?$/);
    else assert.equal(await code.count(),0);
    const dock=p.locator('#readDock a');
    assert.equal(await dock.count(),4);
    for(const a of await dock.all()){
     const box=await a.boundingBox();
     assert(box&&box.y+box.height<=821&&box.y>=740&&box.width>=44);
    }
    await l('#hybridTop [href="#readMore"]').tap();
    await l('#readMore:target').waitFor();
    await capture('more');
    await l('#readMore a[data-route=sitemap]').tap();
    await l('[id="kapitel/sitemap"]:target').waitFor();
    await l('#hybridTop [href="#readMore"]').tap();
    await l('#readMore [href="#readDock"]').tap();
    await l('#readMore').waitFor({state:'hidden'});
    for(const key of ['alltag','rechner','quellen','themen']){
     await l('#hybridTop [href="#readMore"]').tap();
     await l('#readMore [data-route='+key+']').tap();
     await l('[id="kapitel/'+key+'"]:target').waitFor();
    }
    for(const key of ['ernaehrung','gesundheit','umwelt','alltag']){
     await l((key==='alltag'?'.practiceDoors':'.doors')+' a[href="#kapitel/'+key+'"]').tap();
     await l('.readChapter:target').waitFor();
     assert.equal(await l('.readChapter:target').getAttribute('id'),'kapitel/'+key);
     await capture(key);
     const back=l('.readChapter:target .related a');
     await back.evaluate(a=>a.scrollIntoView({block:'center'}));
     await back.tap();
    }
    await l('.doors a[href="#kapitel/ernaehrung"]').tap();
    await l('.readChapter:target .cite').tap();
    await l('.readChapter:target a[href^="https://"]').waitFor();
    await l('#readDock a[href*="alltag-kochbuch"]').tap();
    await p.waitForURL(/alltag-kochbuch/);
    await l('#readDock').waitFor();
    if(mode==='interrupted'){
     await l('.startCode').waitFor();
     assert.match(await l('.startCode').innerText(),/^Fehlercode D2-S(?:-\d+)?$/);
     assert.equal(errors.length,2);
     assert.match(errors[0],/Test: blockiert/);
     errors.length=0;
    }
   }else{
    await l('#altDock').waitFor();
    await capture('home');
    await l('#altDock [data-route=wissen]').tap();
    await l('.doors a[data-route=ernaehrung]').tap();
    await l('[data-view=ernaehrung] h1').waitFor();
    await p.goBack();
    await l('.doors').waitFor();
    const beforeFinder=scripts;
    if(mode==='blocked'){
     await visit('vergleichen.html');
     await l('.readStatus').waitFor();
     await capture('finder');
     await retry();
    }else await visit('vergleichen.html');
    await l('#profiles button').waitFor();
    await p.locator('#profiles button').filter({hasText:/^Klima$/}).tap();
    assert.equal(await l('#profiles button[aria-pressed=true]').textContent(),'Klima');
    await capture('interactive');
    assert.equal(scripts,beforeFinder+(mode==='blocked'?2:1));
    if(mode==='nodesOnly'){
     await visit('alltag-kochbuch.html');
     await l('#altDock').waitFor();
     assert.equal(await p.locator('.startCode').count(),0);
     const citations=await p.locator('.ref[id]').evaluateAll(refs=>refs.map(ref=>{
      const usage=ref.querySelector('p.small:last-child');
      return {text:usage.textContent,titles:Array.from(usage.querySelectorAll('a[data-route]'),a=>a.textContent)};
     }));
     assert.equal(citations.length,14);
     assert(citations.some(ref=>ref.titles.length>1));
     for(const {text,titles} of citations){
      assert(titles.length);
      assert.equal(text,'Verwendet in '+titles.join(' · '));
     }
     await l('a[data-recipe="sesam"]').tap();
     await l('#kb-directions li').waitFor();
     await capture('recipe');
    }
    if(mode==='restricted'){
     await l('#altDock a[href*="alltag-kochbuch"]').tap();
     await l('a[data-recipe="sesam"]').tap();
     await l('#kb-directions li').waitFor();
    }
    if(mode==='blocked'){
     await visit('alltag-kochbuch.html?von=alltag#sesam');
     await retry();
     await l('#kb-directions li').waitFor();
     assert.equal(new URL(p.url()).pathname,new URL(tofu,root).pathname);
     assert.equal(new URL(p.url()).search,'');
     await visit('alltag-kochbuch.html');
     await l('a[data-recipe="sesam"]').tap();
     await retry();
     await l('#kb-directions li').waitFor();
     assert.equal(p.url(),new URL(tofu,root).href);
    }
   }
   await visit(tofu);
   if(['noscript','interrupted','blocked'].includes(mode)){
    await l('#readDock').waitFor();
    assert.match(await l('#foodieReading h1').innerText(),/Sesam-Ingwer-Tofu/);
    if(mode==='blocked'){
     await retry();
     await l('#kb-cook').waitFor();
     assert.equal(p.url(),new URL(tofu,root).href);
    }
    if(mode==='interrupted'){
     // Bei einer DOMException steht je nach Browser kein Stack zur Verfügung.
     assert.match(await l('.startCode').innerText(),/^Fehlercode D2-S(?:-\d+)?$/);
     assert.equal(errors.length,1);
     assert.match(errors[0],/Test: blockiert/);
     errors.length=0;
    }
   }else{
    await l('#altDock').waitFor();
    await l('#kb-cook').waitFor();
    assert.match(await l('#kochbuch h1').innerText(),/Sesam-Ingwer-Tofu/);
    assert.equal(await p.locator('#kb-directions li').count(),6);
   }
   await capture('direct');
   assert.deepEqual(errors,[]);
   console.log(engine,mode,width,'OK');
  }finally{await ctx.close()}
 }
 try{
  for(const [mode,width] of [['nodesOnly',390],['blocked',375],['noscript',320],['storage',390],['withoutShare',390],['restricted',390],['interrupted',375]])await test(mode,width);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
