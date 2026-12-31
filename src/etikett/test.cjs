const {webkit,chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {html,js,css}=require('./build.cjs');
const materia=fs.readFileSync(__dirname+'/../materia/stand/rechner.js','utf8');
const globalCSS=fs.readFileSync(__dirname+'/../../foodie.css','utf8');
const pageHTML='<!doctype html><html lang="de"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>'+globalCSS+'</style><style>'+css+'</style></head><body class="hasGuide"><div id="orientation"><div id="pageFrame"><main id="contentStart"><section id="etikett"><h1>Nährwerte und Zutaten verstehen</h1>'+html+'</section></main></div></div><script>;(()=>{'+materia+'\n'+js+'\n})();</script></body></html>';
(async()=>{
 const engine=process.argv[2]||'webkit';
 const browser=await ({webkit,chromium})[engine].launch({headless:true,...(engine==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 const page=await browser.newPage({isMobile:true,hasTouch:true,locale:'de-DE'});
 page.setDefaultTimeout(3000);
 const errors=[];
 page.on('pageerror',err=>errors.push(err.message));
 const text=async id=>page.locator(id).innerText();
 const check=async(id,re)=>assert.match(await text(id),re);
 const tap=async id=>page.locator(id).tap();
 const key=async k=>page.selectOption('#etKey',k);
 const visible=async id=>page.locator(id).isVisible();
 const link=()=>page.locator('#etCook').getAttribute('href');
 const view=width=>page.setViewportSize({width,height:width<500?844:920});
 // Das isolierte Etikett lädt das Kochbuch mit seinen öffentlichen Vorlagen nicht.
 // Prüfe die kurze Adresse und die Übergabe der Auswahl beim Antippen getrennt.
 const checkTransfer=async(recipe,product,amount,unit)=>{
  assert.equal(await link(),'#kochbuch/'+recipe);
  assert((await text('#etCook')).includes(String(amount).replace('.',',')+' '+unit+' je Portion'));
  await page.evaluate(()=>{
   window.testSelection=null;
   window.cookFromLabel=(event,...selection)=>{event.preventDefault();window.testSelection=selection};
  });
  await tap('#etCook');
  assert.deepEqual(await page.evaluate(()=>window.testSelection),[recipe,product,amount]);
 };
 const shot=async n=>{if(process.env.ET_SHOTS)await page.screenshot({path:process.env.ET_SHOTS+'/etikett-'+n+'.png'})};
 try {
  await page.setContent(pageHTML);
  for(const w of [320,360,375,390,430,480,520,600,768,860,861,1024,1130,1360,1920]){
   await view(w);
   await page.evaluate(()=>document.querySelectorAll('#etikettenTool details').forEach(el=>el.open=true));
   for(const idx of [0,1,2,3]){
    await page.locator('[data-et="'+idx+'"]').click();
    const bad=await page.evaluate(()=>[...document.querySelectorAll('#etikettenTool,#etikettenTool table,#etikettenTool details,#etikettenTool div,#etikettenTool td,#etikettenTool th,#etikettenTool button')].filter(el=>!(el.closest("thead")?.getBoundingClientRect().width===1)&&el.getBoundingClientRect().width>0&&((!el.querySelector('.et-pin')&&el.scrollWidth>el.clientWidth+2)||el.getBoundingClientRect().right>innerWidth+2)).map(el=>[el.id||el.className||el.innerText.slice(0,40),el.clientWidth,el.scrollWidth]));
    assert.deepEqual(bad,[],w+' '+idx+' '+JSON.stringify(bad));
    // Die vier Nummern ragen bewusst über den Papierrand hinaus, bleiben aber
    // inklusive der ganzen Touchfläche innerhalb der Abbildung.
    assert(await page.evaluate(()=>{
     const frame=document.querySelector('.et-packet').getBoundingClientRect();
     const pins=[...document.querySelectorAll('.et-pin')].map(a=>a.getBoundingClientRect());
     return pins.length===4&&pins.every((b,i)=>b.right<=frame.right+2&&b.left>=frame.left&&b.width>=44&&b.height>=44&&(!i||b.top>=pins[i-1].bottom))
       &&[...document.querySelectorAll('.et-sheet *')].every(e=>e.getBoundingClientRect().right<=frame.right+2)
       &&innerWidth===document.documentElement.scrollWidth;
    }),w+' Etikett mit Verweisen');
   }
  }
  for(const w of [320,390,1280]){
   await view(w);
   await page.setContent(pageHTML);
   await page.evaluate(()=>scrollTo(0,0));await shot(w+'-start');
   await page.locator('#etikettVergleich').evaluate(el=>el.scrollIntoView());
   await shot(w+'-tool');
   assert(await visible('#etTable [data-et-key=salt]'));assert(await visible('#etLabels'));assert(await visible('.et-mix figure'));
   await check('#etResult',/5 g/);assert.equal(await page.inputValue('#etAmount'),'200');
   const row=page.locator('[data-et-key=calcium]');
   await row.evaluate(el=>el.scrollIntoView({block:'center'}));
   await row.tap();
   await check('#etResult',/240 mg/);
   if(w<900){
    const detail=page.locator('#etTable .et-inline');
    assert(await detail.isVisible());
    await check('#etTable .et-inline',/Calcium/);
    const box=await detail.boundingBox();
    assert(box.y>0&&box.y+box.height<=page.viewportSize().height,w+' · Zeilenhinweis bleibt im Bild');
   }
   await tap('[data-et="0"]');
   await check('#etResult',/2,54 g/);await check('#etResult',/1,38 g/);await check('#etResult',/1,16 g/);
   await check('#etFollow',/1\.014 mg/);await checkTransfer('sesam','light',15,'ml');
   await tap('#etBasis');await check('#etResult',/16,9 g/);assert(!(await visible('#etTransfer')));
   await page.fill('#etAmount','10,5');await checkTransfer('sesam','light',10.5,'ml');
   await page.selectOption('#etVariant','0');await checkTransfer('sesam','soy',10.5,'ml');
   await page.fill('#etAmount','-3');assert(!(await visible('#etTransfer')));
   await tap('[data-et="1"]');await check('#etResult',/240 mg/);
   await tap('[data-et-key=sugar]');await check('#etResult',/5 g/);await checkTransfer('hafer','plain',200,'ml');
   await page.fill('#etAmount','85,5');await checkTransfer('hafer','plain',85.5,'ml');
   await tap('[data-et="2"]');await check('#etResult',/6,4 g/);await checkTransfer('snack','cream',200,'g');
   await page.fill('#etAmount','85,5');await checkTransfer('snack','cream',85.5,'g');
   await tap('[data-et="3"]');await key('sodium');await page.fill('#etRaw0','320');await key('salt');await check('#etResult',/0,8 g/);
   await page.fill('#etRaw1','0,5');await tap('[data-et-less="1"]');await page.fill('#etAmount','80');await check('#etResult',/< 0,4 g/);await check('#etResult',/0,64 g/);
   await page.locator('#etikettVergleich').evaluate(el=>el.scrollIntoView());await shot(w+'-custom');
   await key('protein');await check('#etResult',/offen/);await page.fill('#etRaw0','0');await check('#etResult',/0 g/);
   await page.fill('#etRaw1','101');await check('#etResult',/prüfe/);
   await page.selectOption('#etCustomUnit','ml');await check('#etResult',/offen/);
   await page.selectOption('#etCustomUnit','g');await check('#etResult',/prüfe/);
   await tap('#etClear');await check('#etResult',/offen/);
   await page.evaluate(()=>window.foodieEtikett('etikettZutaten'));assert(await page.locator('#etikettZutaten').evaluate(el=>el.open));
  }
  assert.deepEqual(errors,[]);
  console.log(engine,'Etiketten OK');
 } finally {await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
