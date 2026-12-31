// Optional nach npm run build. Nur veröffentlichte Dateien, isolierter Browser und lokaler Testserver.
// NODE_PATH muss playwright und axe-core enthalten, Ausgabe von Bildern nur mit MATERIA_SHOTS.
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const pw=require('playwright');
const root=path.resolve(__dirname,'../..');
const read=f=>fs.readFileSync(path.join(root,f));
const release=JSON.parse(read('sw.js').toString().match(/const release=(.+);/)[1]);
const published=new Set([...release.entries.map(r=>r[0]),'sw.js']);
const types={html:'text/html; charset=utf-8',js:'application/javascript',css:'text/css',json:'application/json',webmanifest:'application/manifest+json',webp:'image/webp',png:'image/png',svg:'image/svg+xml'};
const server=http.createServer((req,res)=>{
 let file=decodeURIComponent(new URL(req.url,'http://localhost').pathname.slice(1));
 if(file.endsWith('/')||!file)file+='index.html';
 if(!published.has(file)){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':types[file.split('.').at(-1)]||'application/octet-stream','Cache-Control':'no-cache'});
 res.end(read(file));
});
async function check(browserName,base){
 const browser=await pw[browserName].launch({headless:true});
 const issues=[];
 try{
  const c=await browser.newContext({locale:'de-DE',viewport:{width:1280,height:940}});
  await c.addInitScript(()=>localStorage.setItem('foodie-app-intro-v1','1'));
  const p=await c.newPage();
  p.setDefaultTimeout(7500);
  p.on('pageerror',e=>issues.push(e.message));
  p.on('request',req=>{if(/^https?:/.test(req.url())&&!req.url().startsWith(base))issues.push('Externer Abruf '+req.url())});
  const route=base+'umwelt.html#chain';
  const shot=async label=>{
   if(process.env.MATERIA_SHOTS)await p.screenshot({path:path.join(process.env.MATERIA_SHOTS,browserName+label+'.png')});
  };
  const measure=async tag=>{
   const overflow=await p.evaluate(()=>{
    const r=document.querySelector('#frExplorer');
    return [document.documentElement,r,...r.querySelectorAll('button,.frLine,.frValue,.frVal,.frPct,.frTotals,.frMode,.frPlot li')].filter(e=>e.clientWidth&&e.scrollWidth-e.clientWidth>2).map(e=>[e.tagName,e.id,e.className,e.scrollWidth-e.clientWidth]);
   });
   if(overflow.length)issues.push([tag,overflow.slice(0,6)]);
  };
  const audit=async tag=>{
   if(!await p.evaluate(()=>!!window.axe))await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
   const problems=await p.evaluate(async()=>{
    const check=await axe.run(document.querySelector('[data-impact=chain]'),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});
    return check.violations.map(v=>[v.id,v.nodes.slice(0,3).map(n=>n.target+' '+n.failureSummary)]);
   });
   if(problems.length)issues.push([tag,problems]);
  };
  await p.goto(route);
  const chart=p.locator('#frChart');
  await chart.waitFor({state:'visible'});
  assert.match(await chart.innerText(),/150 g.*339 g CO₂e/s);
  await p.locator('#frCompare').focus();
  await p.keyboard.press('Space');
  assert.equal(await chart.locator('.frLine').count(),12);
  await p.evaluate(()=>scrollTo(0,0));await shot('Desktop');
  await audit('Standardvergleich');
  await p.locator('#frFind').fill('Schafmilch');
  await p.keyboard.press('Enter');
  assert.match(await chart.innerText(),/Feta aus Schafmilch.*Milchart/s);
  await p.locator('#frGrams').fill('100');
  assert.match(await chart.innerText(),/100 g/);
  await p.locator('#frExplorer [data-fr-food="37935"]').click();
  await p.locator('#frExplorer [data-fr-key="land"]').click();
  assert.equal(await chart.locator('.frBar i').count(),12);
  await p.locator('#frOther').click();
  await p.locator('#frExplorer .frSource summary').click();
  await p.locator('#frAll').click();
  assert.equal(await p.locator('#frHits button').count(),66);
  await audit('Suche und Quellen');
  await p.locator('#frAll').click();
  for(const width of [320,375,390,768,1280]){
   await p.setViewportSize({width,height:840});
   for(const size of [100,150]){
    await p.evaluate(zoom=>{document.documentElement.style.fontSize=zoom+'%'},size);
    for(const key of ['carbon','land','water','ozone','other','dust']){
     await p.locator('#frExplorer [data-fr-key="'+key+'"]').click();
     await measure(width+' / '+size+' / '+key);
    }
   }
  }
  await p.evaluate(()=>{document.documentElement.style.fontSize=''});
  await p.setViewportSize({width:390,height:844});
  await p.goto(route+';modell=38205&gramm=150&wirkung=carbon&vergleich=1');
  await p.waitForFunction(()=>/Tomaten/.test(document.querySelector('#frChart h2')?.textContent));
  await p.goBack();
  await p.waitForFunction(()=>/Tofu natur/.test(document.querySelector('#frChart h2')?.textContent));
  assert.equal(await p.locator('#frGrams').inputValue(),'100');
  await p.goForward();
  await p.waitForFunction(()=>/Tomaten/.test(document.querySelector('#frChart h2')?.textContent));
  await p.evaluate(()=>scrollTo(0,0));
  await shot('Mobil');
  await p.locator('#frChart').evaluate(e=>e.scrollIntoView());
  await shot('Balken');
  await audit('Mobil');
  await p.locator('#frFind').fill('Pfeffer');
  await p.keyboard.press('Enter');
  await p.locator('#frExplorer .frServing').click();
  assert.match(await chart.innerText(),/Schwarzer Pfeffer.*0,5 g.*3,73 g CO₂e/s);
  await p.locator('#frGrams').fill('0,5');
  assert.equal(await p.evaluate(()=>window.frSelection().gramm),'0.5');
  await measure('Pfeffer');
  await p.locator('#frFind').fill('Seidentofu');
  assert.equal(await p.locator('#frHits button').count(),0);
  assert.match(await p.locator('#frHits').innerText(),/deutschen Klimawert.*Ausgewählt bleibt.*Pfeffer/s);
  await measure('Modellgrenze');
  await p.goto(route+';modell=38324&gramm=0.5&wirkung=carbon&vergleich=1');
  await p.reload();
  await chart.waitFor({state:'visible'});
  assert.match(await chart.innerText(),/Schwarzer Pfeffer.*0,5 g.*3,73 g CO₂e/s);
  await p.locator('#frChart').evaluate(e=>e.scrollIntoView());
  await shot('Pfeffer');
  await p.goto(base+'vergleichen-portionen.html#haupt');
  await p.locator('#pfMatrix [data-info="40199"]').click();
  await p.locator('#detail [data-fr-jump]').click();
  await p.waitForFunction(()=>/Seitan/.test(document.querySelector('#frChart h2')?.textContent));
  assert.equal(await p.locator('#frGrams').inputValue(),'120');
  assert.equal(await p.locator('#detail').isVisible(),false);
  assert.match(p.url(),/chain;modell=40199&gramm=120&wirkung=carbon/);
  await p.goBack();
  await p.locator('#pfMatrix').waitFor({state:'visible'});
  await p.goto(route+';modell=38205&gramm=150&wirkung=carbon&vergleich=1');
  await chart.waitFor({state:'visible'});
  if(browserName==='chromium'){
   await p.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:35000});
   assert.equal(await p.evaluate(async()=>{let name=(await caches.keys()).find(n=>n.startsWith('foodie-offline'));return (await (await caches.open(name)).keys()).length}),release.entries.length);
   await c.setOffline(true);
   await p.reload();
   await chart.waitFor({state:'visible'});
   assert.equal(await chart.locator('.frLine').count(),12);
   await p.locator('#frExplorer [data-fr-food="agb-20587"]').click();
   assert.match(await chart.innerText(),/Grüne Linsen.*91 g CO₂e/s);
   await p.goto(route+';modell=38324&gramm=0.5&wirkung=carbon&vergleich=1');
   await p.reload();
   await chart.waitFor({state:'visible'});
   assert.match(await chart.innerText(),/Schwarzer Pfeffer.*0,5 g.*3,73 g CO₂e/s);
   console.log('Offline · '+release.entries.length+' Dateien, Vergleich und Wechsel auf Linsen');
  }
  assert.deepEqual(issues,[]);
  console.log(browserName+' · Tastatur, 320 bis 1280 px, 100 und 150 % Schrift, Quellendetails, sechs Skalen und axe-core geprüft');
 }finally{await browser.close()}
}
server.listen(0,'127.0.0.1',async()=>{
 try{for(const name of ['chromium','webkit'])await check(name,'http://127.0.0.1:'+server.address().port+'/')}
 catch(error){console.error(error);process.exitCode=1}
 finally{server.close()}
});
