const assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom'),paths=require('./wege.json');
const root=(process.env.FOODIE_URL||'https://'+fs.readFileSync('CNAME','utf8').trim()).replace(/\/?$/,'/');
const vm=require('node:vm');
const read=p=>fs.readFileSync(p,'utf8');
const errors=[], seen=new Set();
const recipePaths=require('./src/kueche/adressen.json');
const recipeURLs=Object.values(recipePaths).map(p=>root+p);
const family='entdecken.html';
const pages=[...Object.values(paths),...Object.values(recipePaths),family];
const urls=pages.map(p=>root+p);
assert.equal(recipeURLs.length,35);
assert.equal(new Set(urls).size,urls.length);
const sitemap=new JSDOM(read('sitemap.xml'),{contentType:'text/xml'});
assert.deepEqual([...sitemap.window.document.querySelectorAll('loc')].map(e=>e.textContent),urls);
sitemap.window.close();
assert(read('robots.txt').includes('Sitemap: '+root+'sitemap.xml'));
const shortRoutes=require('./src/app/kurzwege.cjs');
for(const alias of ["wohlbefinden","berlin","belagbild","diabetes","rezeptbilanz","curry/halb","brot/halb","bolognese/halb","portionen","makrobild"]){
 const [id,part]=shortRoutes[alias],canonical=root+paths[id];
 const dest=canonical+(part?'#'+part:'');
 const page=new JSDOM(read(alias+'/index.html'),{url:root+alias+'/'});
 const doc=page.window.document;
 assert(urls.includes(canonical)&&!urls.includes(root+alias+'/'),alias);
 assert.equal(doc.querySelector('link[rel="canonical"]').href,canonical);
 assert.equal(doc.querySelector('meta[http-equiv="refresh"]').content,'0;url='+dest);
 assert.equal(doc.querySelector('a').href,dest);
 page.window.close();
}
// Abschnitts- und Parameternamen als Segmente bilden, nicht als Pfad-Literale.
assert.doesNotMatch(read('foodie.js'),/['"]\/[a-z][a-z-]+(?:\/[a-z-]*)*['"]/);
const fallback=new JSDOM(read('404.html'),{url:root+'404.html'});
const redirect=fallback.window.document.querySelector('script').textContent;
assert.equal(fallback.window.document.querySelector('a').href,root);
fallback.window.close();
function moved(path){
 let next;
 const location=new URL(path,root);
 location.replace=url=>{next=url};
 vm.runInNewContext(redirect,{location,URL});
 return next;
}
assert.equal(moved('/Foodie/#start'),root+'#start');
assert.equal(moved('/Foodie/index.html'),root);
assert.equal(moved('/Foodie/grundlagen-eiweiss.html?test=1#bedarf'),root+'grundlagen-eiweiss.html?test=1#bedarf');
for(const unknown of ['/Foodie/xyz','/Foodie//example.org','/missing','/Foodie/unknown.html'])assert.equal(moved(unknown),undefined);
for(const file of ['foodie.js','sitemap.xml','robots.txt','404.html','README.md','QUELLEN.md','METHODIK.md','LEBENSMITTEL.md']){
 assert(!read(file).includes('bummsgeordy.github.io/'),file);
}
for(const file of ['README.md','QUELLEN.md','METHODIK.md','LEBENSMITTEL.md']){
 const primary='https://'+read('CNAME').trim()+'/';
 for(const match of read(file).matchAll(/https:\/\/[^\s)<>*]+/g)){
  if(match[0].startsWith(primary))assert(pages.includes(match[0].slice(primary.length).split('#')[0]),match[0]);
 }
}
// Eigene Obergrenzen für die vollständig ausgelieferten Dokumente. Die
// Rezepte zählen genauso wie die Fachseiten, auch wenn ein Scan sie auslässt.
for(const path of pages){
 const file=!path||path.endsWith('/')?path+'index.html':path;
 const raw=read(file);
 assert(Buffer.byteLength(raw,'utf8')<=125000,file+' · HTML zu groß');
 const w=new JSDOM(raw,{url:root+path}).window;
 const d=w.document;
 assert.deepEqual([...d.querySelectorAll('link[rel~=canonical]')].map(a=>a.href),[root+path],file);
 assert(!d.querySelector('meta:is([name=robots],[name=googlebot])[content*="noindex" i]'),file);
 for(const a of d.querySelectorAll('a[href]')){
  if(a.href.startsWith(root))assert(urls.includes(a.href.split('#')[0]),file+' → '+a.href);
 }
 for(const [rel,size] of [['icon',32],['icon',192],['apple-touch-icon',180]]){
  const href=d.querySelector('link[rel="'+rel+'"][sizes="'+size+'x'+size+'"]').href;
  const file=new URL(href);
  assert.equal(file.origin,new URL(root).origin);
  const bytes=fs.readFileSync(file.pathname.slice(new URL(root).pathname.length));
  assert.equal(bytes.readUInt32BE(16),size);
  assert.equal(bytes.readUInt32BE(20),size);
 }
 assert.equal(d.querySelector('meta[name="theme-color"]').content,JSON.parse(read('manifest.webmanifest')).theme_color);
 const footer=d.querySelector('footer');
 if(path===family){
  require('./src/entdecken/test.cjs')(raw,root+family);
  assert.equal(d.querySelectorAll('h1').length,1);
  assert.equal(d.querySelector('.zumStart').href,root);
  assert(!d.querySelector('a[download],#woche,[href="#woche"],.probiert'));
  assert.equal(d.querySelector('[property="og:url"]').content,root+family);
  assert.equal(d.querySelector('[property="og:image"]').content,root+'bilder/entdecken-pause.webp');
  assert.equal(d.querySelectorAll('[data-gruppe]').length,8);
  assert.equal(d.querySelectorAll('#wissen .produkte li').length,48);
  for(const id of ['koerper','vielfalt','klima'])assert(d.querySelector('#wissen #'+id));
  assert.equal(d.querySelectorAll('[data-luft]').length,2);
  assert.equal(d.querySelectorAll('[data-lust]').length,6);
  assert.equal(d.querySelectorAll('[data-start]').length,6);
  const catalog='entdecken-ideen.js';
  const rev=require('node:crypto').createHash('sha256').update(read(catalog)).digest('hex').slice(0,10);
  assert.deepEqual([...d.querySelectorAll('script[src]')].map(s=>s.src),[root+catalog+'?v='+rev]);
  assert.deepEqual([...d.querySelectorAll('header nav a')].map(a=>a.textContent.trim()),['Start','Wissen','Spiele','Hunger','Pausenbox']);
  assert.match(d.querySelector('.sosse').textContent,/90 g Linsen.*110 g CO₂e.*90 g Sojagranulat.*90 g CO₂e.*220 g Rinderhack.*2.000 g CO₂e/s);
  for(const a of d.querySelectorAll('a[href^="#"]'))assert(d.getElementById(a.hash.slice(1)),a.href);
  assert.equal(footer.querySelector('.credit a').href,root);
 }else{
 assert.equal(footer.querySelector('.footProjects a[data-live="autor"]').href,new URL(paths.autor,root).href,file);
 assert.equal(footer.querySelectorAll('.footProjects a svg[aria-hidden="true"]').length,2,file);
 assert.equal(footer.querySelector('.footProjects a[href="https://engert.me/"]').textContent.trim(),'engert.me',file);
 assert.match(footer.querySelector('p.fxSources').textContent,/Mit Unterstützung von Codex programmiert/,file);
 assert.match(footer.querySelector('.footImages').textContent,/Mengen im Rezept/,file);
 assert(footer.querySelector('.footContact a[href="https://github.com/bummsgeordy/Foodie/issues"]'),file);
 }
 if(!path)assert.equal(d.querySelector('.familyDoor').href,root+family);
 if(path===paths.autor)assert(d.querySelector('#autor h1 svg[aria-hidden="true"]'),file);
 assert(!raw.includes('@@BOOK_'),file);
 assert.doesNotMatch(footer.textContent,/@|Konzept und Redaktion/,file);
 assert(Array.from(d.title).length<=60&&d.title.trim(),file+' · '+d.title);
 assert.equal(d.querySelectorAll('title:not(svg title)').length,1,file);
 for(const img of d.images)assert(img.alt.trim(),file+' · Bildbeschreibung fehlt für '+img.src);
 w.close();
}
async function run(){
const readingIds=new Map(),readingLinks=[];
for(const [id,p] of Object.entries(paths)){
 const raw=read(p||'index.html');
 const {window:w}=new JSDOM(raw,{url:root+p}),d=w.document;
 assert.equal(d.querySelectorAll('h1').length,1,id);
 assert(!raw.includes('bummsgeordy.github.io/'),id);
 assert.equal(d.querySelector('link[rel=canonical]').href,root+p);
 const og=key=>d.head.querySelector('meta[property="og:'+key+'"]').content;
 assert.equal(og('url'),root+p);
 assert.equal(og('site_name'),'Foodie');
 assert(og('title').trim()&&!og('title').includes('Startseite'),id);
 assert.equal(og('description'),d.querySelector('meta[name=description]').content);
 assert.equal(og('image'),root+'bilder/foodie-vorschau.jpg');
 assert(fs.existsSync(og('image').slice(root.length)),id);
 assert.equal(og('image:type'),'image/jpeg');
 assert(Number(og('image:width'))>=900&&Number(og('image:height'))>0,id);
 assert(og('image:alt').includes('Foodie'),id);
 assert(d.querySelector('meta[name=description]').content.length>15,id);
 assert.match(d.querySelector('meta[name=description]').content,/[.!?…]$/,id+' · vollständige Beschreibung');
 assert(!seen.has(d.title),id);seen.add(d.title);
 assert(d.querySelector('.fxSources'),id);
 assert.equal(d.querySelectorAll('script[src]').length,1,id);
 if(id==='einstieg'){
  const first=d.querySelector('#wissen .knowList a:first-child');
  assert.match(first.textContent,/Praxistipp.*Nährwertangaben/);
  assert.equal(new URL(first.getAttribute('href'),root).href,root+paths.etikett);
  const links=[...first.closest('.knowList').querySelectorAll('a[href]')].map(a=>new URL(a.getAttribute('href'),root).href);
  for(const id of ['beratung','produktfragen'])assert(links.includes(root+paths[id]),id);
  const sections=[...d.querySelectorAll('.chapterLinks a')];
  assert.equal(sections.length,13);
  for(const a of sections){
   assert.equal(a.hash,'#kapitel/'+a.dataset.route);
   assert.equal(d.getElementById(a.hash.slice(1)).querySelector('h2').textContent,a.textContent);
  }
  assert.equal(d.querySelectorAll('#wissen details').length,6);
 }
 const app=d.querySelector('script[src]');
 assert.equal(app.defer,true,id);
 assert.equal(new URL(app.src).pathname,new URL('foodie.js',root).pathname,id);
 assert(new URL(app.src).searchParams.has('v'),id);
 assert(!/undefined|NaN|localhost|\[object Object\]/.test(d.getElementById('foodieReading').innerHTML),id);
 const reading=d.getElementById('foodieReading');
 if(id==='kochbuch'){
  const links=new Set([...reading.querySelectorAll('a[href]')].map(a=>a.href));
  for(const url of recipeURLs)assert(links.has(url),'Rezeptlink in der Leseansicht fehlt: '+url);
 }
 assert(d.querySelector('[data-foodie-shell] template[shadowrootmode=open]'),id);
 assert.equal(reading.querySelectorAll('#readDock > a[href]').length,4,id);
 assert(reading.querySelector('#hybridTop [href="#readMore"]'),id);
 assert(reading.querySelector('#readMore [href="#readDock"]'),id);
 readingIds.set(root+p,new Set([...reading.querySelectorAll('[id]')].map(e=>e.id)));
 for(const a of reading.querySelectorAll('a[data-open]'))assert(Object.hasOwn(paths,a.dataset.open.split('/')[0]),a.dataset.open);
 for(const a of reading.querySelectorAll('a[href]')){
  if(a.href.startsWith(root)&&a.hash)readingLinks.push([p,a.href.split('#')[0],decodeURIComponent(a.hash.slice(1))]);
 }
 for(const a of d.querySelectorAll('a, img, script, link')){
 const url=a.href||a.src;
 if(!url?.startsWith(root))continue;
 const local=url.slice(root.length).split(/[?#]/)[0];
 assert(fs.existsSync(!local||local.endsWith('/')?local+'index.html':local),id+' → '+url);
 }
 w.close()
}
for(const [from,path,fragment] of readingLinks)assert(readingIds.get(path)?.has(fragment),from+' → '+path+'#'+fragment);
function openSite(url){
 const dom=new JSDOM(read('index.html'),{url,runScripts:'outside-only',pretendToBeVisual:true});
 const w=dom.window;
 w.addEventListener('error',e=>errors.push(e.error));
 w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};
 w.matchMedia=()=>({matches:true,addEventListener(){}});
 w.eval(read('foodie.js'));
 return w;
}
// Das Wissenskapitel und das Vergleichswerkzeug tragen intern dieselbe Kennung.
{
 const w=openSite(root+'#kapitel/vergleichen'),n=w.document.getElementById('orientation').shadowRoot;
 const target=()=>n.querySelector('#altDock .way[aria-current]').textContent.trim();
 const links=[...n.querySelectorAll('.moreComparisons a')];
 assert.equal(links.length,4);
 for(const a of links){
  a.click();
  assert.equal(target(),'Vergleichen',a.href);
  assert.equal(w.location.pathname,new URL(a.href).pathname,a.href);
  n.querySelector('#altDock [data-route="vergleichen"]').click();
 }
 n.querySelector('#altDock [data-route="wissen"]').click();
 n.querySelector('article[data-view="wissen"] [data-route="ernaehrung"]').click();
 assert.equal(target(),'Wissen');
 w.close();
}
// Das gewählte Gericht bleibt bei der Übergabe an Lebensmittel und Rezepte erhalten.
{
 const visit=openSite(root+'#kapitel/vergleichen'),doc=visit.document;
 const by=id=>doc.getElementById(id),nav=by('orientation').shadowRoot;
 const pair=nav.querySelector('#exampleFull > div').shadowRoot;
 const presetPairs={
  gemuesepfanne:[38867,150,37935,150],backkartoffel:[38285,125,38240,125],
  linsenpaprika:[38002,35,37935,35],spaghetti:[41981,110,38236,45],curry:[38867,150,37935,160]
 };
 for(const [id,[a,m,b,n]] of Object.entries(presetPairs)){
  pair.querySelector('.strip [data-pair="'+id+'"]').click();
  for(const reversed of [false,true]){
   if(reversed)pair.querySelector('[data-reverse]').click();
   const description=pair.querySelector('.pairText').textContent;
   const jump=pair.querySelector('[data-food-pair]'),tab=nav.querySelector('#areaBar a:last-child');
   assert.equal(jump.href,tab.href,id);
   (reversed?jump:tab).click();
   const fields=by('portionen').hidden?['swapSel0','swapM0','swapSel1','swapM1']:['portionFirst','pfMass','pfTo','pfMass'];
   assert.deepEqual(fields.map(k=>+by(k).value),reversed?[b,n,a,m]:[a,m,b,n],id);
   assert.equal(nav.querySelector('#areaBar a[aria-current]').href,visit.location.href);
   nav.querySelector('#areaBar a:first-child').click();
   assert.equal(pair.querySelector('.pairText').textContent,description);
  }
 }
 const first=()=>by('kb-fromCompare').querySelector('.kbCard');
 pair.querySelector('.strip [data-pair="gemuesepfanne"]').click();
 // Auch die Grundvariante ohne Kennung in der Adresse ist eine echte Auswahl.
 nav.querySelector('#altDock [data-live="kochbuch"]').click();
 assert.equal(by('kb-firstTitle').textContent,'Dein Vergleich');
 assert.match(first().textContent,/Gemüsepfanne mit Tofu/);
 nav.querySelector('#altDock [data-route="vergleichen"]').click();
 pair.querySelector('[data-reverse]').click();
 nav.querySelector('#altDock [data-live="kochbuch"]').click();
 assert.equal(by('kb-firstTitle').textContent,'Dein Vergleich');
 assert.match(first().href,/eiweiss\/38867$/);
 assert.match(first().textContent,/Hähnchen/);
 assert.equal(by('kb-list').querySelectorAll('a.kbCard').length,25);
 const filter=(id,val)=>{by(id).value=val;by(id).dispatchEvent(new visit.Event('input',{bubbles:true}))};
 filter('kb-query','Haehnchen');
 assert.match(first().textContent,/Hähnchen/);
 filter('kb-time','20');
 assert.match(first().textContent,/20 Min/);
 filter('kb-time','30');
 // Das Ingwergericht braucht mit Tofu 30 Minuten, mit Hähnchen 35.
 assert.equal(doc.querySelectorAll('#kb-list .kbCard[data-recipe="ingwer"]').length,0);
 assert.equal(doc.querySelectorAll('#kb-list .kbCard[data-recipe="sesam"]').length,1);
 filter('kb-time','');
 filter('kb-query','Tofu Hähnchen');
 assert.equal(first(),null);
 filter('kb-query','Tofu');
 assert.notEqual(by('kb-firstTitle').textContent,'Dein Vergleich');
 assert.equal(by('kb-first').hidden,false);
 visit.close();
 for(const params of ['41981,38236,0,45','41981,38236,110,1001','41981,41981,110,45','41981,99999,110,45']){
  const invalid=openSite(root+paths.tausch+'#paar='+params);
  assert.equal(invalid.foodTransfer(),undefined,params);
  invalid.close();
 }
}
// Ein halber Tausch ist ein Rezept, eine halbe Portion die tatsächlich eingeplante Menge.
{
 const visit=openSite(root+'#kapitel/vergleichen'),doc=visit.document;
 const by=id=>doc.getElementById(id),nav=by('orientation').shadowRoot;
 const pair=nav.querySelector('#exampleFull > div').shadowRoot;
 const tap=sel=>nav.querySelector(sel).click();
 const half=()=>by('planRecentActions').querySelector('[value="0.5"]').click();
 const step=sel=>by('planRows').querySelector(sel).click();
 pair.querySelector('[data-pair=spaghetti]').click();
 pair.querySelector('[data-half-swap]').click();
 assert.equal(nav.querySelector('#trail a:last-of-type').textContent,'Gerichte vergleichen');
 tap('#servingChoice [value="2"]');
 assert.match(nav.getElementById('shopTotal').textContent,/4,96\s€ für 2 Portionen/);
 assert.match(nav.getElementById('ingredients').textContent,/110\s*g.*45\s*g.*170\s*g/);
 tap('#altDock [data-live=kochbuch]');
 const picked=by('kb-fromCompare').querySelector('.kbCard');
 assert.equal(picked.hash,'#anteil/50/2');
 picked.click();
 assert.match(by('kb-directions').textContent,/Sojagranulat.*Rinderhack.*70 °C/s);
 assert.equal(parseInt(by('kb-serves').textContent),2);
 assert.match(by('kb-overview').textContent,/666 kcal/);
 assert(nav.getElementById('areaBar').hidden);
 assert(!nav.getElementById('bookPlan').hidden);
 tap('#bookPlan');
 assert.match(by('planCount').textContent,/leer/);
 assert.match(by('planRecent').textContent,/Hack und Soja/);
 half();
 assert.equal(by('planKcal').textContent,'333 kcal');
 assert(by('planRecent').hidden);
 step('.planSteps button:last-child');
 assert.equal(by('planKcal').textContent,'666 kcal');
 assert.match(by('planNotice').textContent,/jetzt 1 Portion/);
 step('.planOptions button:last-child');
 assert.equal(by('planKcal').textContent,'622 kcal');
 assert.match(by('planNotice').textContent,/Sojagranulat/);
 step('.planOptions button:first-child');
 assert.equal(by('planKcal').textContent,'666 kcal');
 step('.planRemove');
 assert(!by('planRecent').hidden);
 assert.match(by('planNotice').textContent,/entfernt/);
 assert.match(by('planCount').textContent,/leer/);
 // Unzulässige Anteile und falsche Grundrezepte erzeugen keine neue Variante.
 for(const fragment of ['anteil/101/2','anteil/-5/3','anteil/47/1','anteil/50/0','anteil/50/12']){
  const invalid=openSite(root+recipePaths['spaghetti-soja']+'#'+fragment);
  assert(!invalid.lastKitchenChoice().blend,fragment);
  invalid.close();
 }
 visit.close();
}
// Derselbe Rundweg muss in der App und im statischen HTML funktionieren.
function checkGuide(doc,id,indexId,count){
 const panel=doc.querySelector('#'+id+' .questionGuide');
 const index=panel.querySelector('nav.questionIndex');
 const jumps=[...index.querySelectorAll('a[data-jump]')];
 const cards=[...panel.querySelectorAll('article.kitchenQuestion')];
 assert(index.querySelector('h2#'+indexId));
 assert.equal(panel.querySelector('details,summary'),null);
 assert.equal(cards.length,count);
 assert.equal(jumps.length,count);
 assert.equal(index.querySelector('button,select,[role=button]'),null);
 for(const jump of jumps)assert.match(jump.textContent.trim(),/\?$/);
 assert.equal(new Set(jumps.map(a=>a.dataset.jump)).size,count);
 for(const card of cards){
  const title=card.querySelector('h3[id]');
  assert(title.textContent.trim()&&!title.closest('[hidden]'));
  assert([...card.querySelectorAll('p')].some(p=>p.textContent.trim()&&!p.closest('[hidden]')));
  const jump=jumps.find(a=>a.dataset.jump===title.id);
  assert(jump&&jump.textContent.trim()&&!jump.closest('[hidden]'),title.id);
  assert.equal(jump.href,root+paths[id]+'#'+title.id);
  assert.equal(card.querySelector('a[data-up]').href,root+paths[id]+'#'+indexId);
  if(id==='produktfragen')assert.match(card.querySelector('a.atlasLink').href,/^https:\/\/naehrstoffatlas\.engert\.me\/#[-a-z0-9]+$/);
 }
 return cards;
}
// Die Küchenfragen benutzen dasselbe Rezept wie die öffentliche Suche.
// Dialogverhalten, Rückweg und Fokus werden zusätzlich im echten Browser geprüft.
{
 const visit=openSite(root+paths.beratung),doc=visit.document;
 const by=id=>doc.getElementById(id),one=s=>doc.querySelector(s),click=s=>one(s).click();
 const text=id=>by(id).textContent.replace(/\s+/g,' ');
 const sheet=by('kb-sheet');
 sheet.showModal??=function(){this.open=true};
 sheet.close??=function(){this.open=false};
 visit.scrollBy=()=>{};
 const edit=(s,v)=>{
  const field=one(s);
  field.value=v;
  field.dispatchEvent(new visit.Event('input',{bubbles:true}));
 };
 const questions=checkGuide(doc,'beratung','kitchenIndex',12).sort((a,b)=>a.dataset.question-b.dataset.question);
 assert(questions.every((q,i)=>Number(q.dataset.question)===i+1));
 assert.equal(by('beratung').querySelector('h1').textContent,'Küchenfragen');
 assert.equal(by('foodQuestions').querySelectorAll('.kitchenTip').length,5);
 assert.equal(one('#fxHandout,#fxTalk,#fxPrint,.adviceTabs'),null);
 assert.equal(doc.querySelector('meta[name=referrer]').content,'no-referrer');
 for(const q of questions)for(const a of q.querySelectorAll('a'))assert(urls.includes(a.href.split('#')[0]),a.href);
 const originals=JSON.stringify(visit.cookPlanGroups(true));
 questions[1].querySelector('a').click();
 assert(sheet.open);
 assert.equal(visit.location.href,root+recipePaths.sesam);
 assert.match(text('kb-contents'),/1,86 g → 1,09 g/);
 assert.match(text('kb-contents'),/Sesam bleibt enthalten/);
 const initial=text('kb-ingredients');
 click('#kb-cancel');
 assert.equal(text('kb-ingredients'),initial);
 click('#kb-choices [data-trial="grain"]');
 assert.match(text('kb-contents'),/65 g → 32,5 g/);
 assert.match(text('kb-contents'),/64,2 g → 39,1 g/);
 click('#kb-save');assert.notEqual(text('kb-ingredients'),initial);
 click('#kb-undo');assert.equal(text('kb-ingredients'),initial);
 click('#kb-choices [data-trial="sauce"]');click('#kb-save');
 click('[data-ingredients="shopping"]');
 // 10 g Sesam für zwei zu 4,50 €/kg sind 4,5 Cent Verbrauch.
 assert.match(text('kb-ingredients'),/Sesam\s*10 g\s*0,05 €/);
 click('#kb-plus');click('#kb-all');
 edit('[data-q="rice-0"]','97,5');
 by('kb-pricesHost').open=true;edit('input[data-kbprice="37935"]','4,0');
 click('#kb-save');assert(!sheet.open);
 assert.match(text('kb-shoppingBill'),/5,47 €/);
 assert.match(text('kb-shoppingBill'),/1,82 €/);
 assert.match(text('kb-ingredients'),/Salzreduzierte Sojasauce/);
 assert.equal(JSON.stringify(visit.cookPlanGroups(true)),originals);
 click('#kb-split');
 assert.match(text('kb-contents'),/0,91 €/);click('#kb-save');
 assert.match(text('planRows'),/0,91 €/);
 click('#planRows .planSteps button:last-child');assert.match(text('planRows'),/1,82 €/);
 click('#planRows .planRowTitle');click('#kb-plus');click('#kb-addDay');
 assert.equal(by('planRows').querySelectorAll('.planRowTitle').length,2);
 click('#planRows .planRowTitle');
 assert.equal(parseInt(text('kb-serves')),3);
 assert.match(text('kb-overview'),/1,82 €/);
 assert.doesNotMatch(visit.location.href+JSON.stringify(visit.history.state),/97[.,]5|planSession|\/plan\/|recipePrices/);
 visit.close();
}
// Dieselbe Alltagssituation führt aus der Suche und beim direkten Aufruf zum gleichen Ort.
{
 const visit=openSite(root+'#kapitel/themen'),doc=visit.document;
 const by=id=>doc.getElementById(id),nav=by('orientation').shadowRoot;
 const search=nav.getElementById('search');
 const fill=q=>{search.value=q;search.dispatchEvent(new visit.Event('input'))};
 fill('Hunger nach dem Frühstück');
 assert.match(nav.getElementById('directory').textContent,/Wohlbefinden/);
 for(const q of ['ohne Kühlung','kein Kühlschrank','mitnehmen','5 Min','fünf Minuten ohne Kühlschrank']){
  fill(q);
  const hits=nav.querySelectorAll('#directory a[href*="alltag.html"]');
  assert.equal(hits.length,1,q);
  assert.match(hits[0].textContent,/Unterwegs essen/);
 }
 const link=nav.querySelector('.bestResult a');
 const direct=openSite(link.href);
 assert(!link.href.includes('Kühlschrank'));
 link.click();
 for(const target of [visit,direct]){
  const el=id=>target.document.getElementById(id),bar=el('orientation').shadowRoot;
  assert.equal(bar.querySelector('#altDock [aria-current]').textContent.trim(),'Ausprobieren');
  assert.match(bar.getElementById('trail').textContent,/Mahlzeiten planen.*Unterwegs essen/);
  assert(el('fxCheck0').checked&&el('fxCheck2').checked);
  assert(!el('fxCheck1').checked);
  assert(el('fxPlates').querySelector('.pauseRecipe'));
 }
 by('fxPlates').querySelector('.pausePlan').click();
 assert.equal(by('planKcal').textContent,'545 kcal');
 direct.close();visit.close();
}
// Nur die vollständige App kennt die öffentlichen Rezeptvorlagen.
// Frei eingegebene Mengen kommen im Rezept an und bleiben aus der Adresse heraus.
// Das Etikett startet in beiden Fällen bei 200. Der Dip nutzt im Rezept nur 70 g Skyr.
for(const [kind,id,product,preset,unit,name] of [
 [1,'hafer','plain','200','ml','Sojadrink ohne Zucker'],
 [2,'snack','cream','70','g','Skyr Extra Cremig']
]){
 for(const amount of new Set(['200',preset,'85,5'])){
  const visit=openSite(root+paths.etikett+'#etikettVergleich'),doc=visit.document;
  doc.querySelector('[data-et="'+kind+'"]').click();
  const input=doc.getElementById('etAmount'),link=doc.getElementById('etCook');
  assert.equal(input.value,'200');
  if(amount!=='200'){
   input.value=amount;
   input.dispatchEvent(new visit.Event('input',{bubbles:true}));
  }
  await Promise.resolve();
  const url=root+recipePaths[id]+(amount===preset?'#'+product+'/'+preset:'');
  assert.equal(link.href,url);
  link.click();
  assert.equal(visit.location.href,url);
  const transfer=doc.getElementById('kb-transfer').textContent.replace(/\s+/g,' ');
  assert(transfer.includes(amount+' '+unit+' '+name),transfer);
  visit.close();
 }
}
const w=openSite(root+'#einstieg/gerichte'),d=w.document,$=id=>d.getElementById(id);
const current=()=>d.querySelector('main>section:not([hidden])').id;
const go=(path,id,canonical=paths[id])=>{
 w.history.pushState(null,'',root+path);
 w.dispatchEvent(new w.PopStateEvent('popstate'));
 assert.equal(current(),id,path);
 assert.equal(d.querySelector('link[rel=canonical]').href,root+canonical,path);
};
const input=(id,v)=>{if(v!==undefined)$(id).value=v;$(id).dispatchEvent(new w.Event('input',{bubbles:true}));};
const check=id=>assert(!/NaN|undefined|Infinity|\[object Object\]/.test($(id).innerHTML),id);
assert.equal(current(),'einstieg');assert.equal(w.location.hash,'#abschnitt-gerichte');
function checkInternalLinks(doc){
 for(const scope of [doc,doc.getElementById('orientation').shadowRoot]){
  for(const a of scope.querySelectorAll('a[href*="?"]')){
   if(a.href.startsWith(root))assert.equal(a.search,'',a.href);
  }
 }
}
for(const [id,p] of Object.entries(paths)){go(p,id);check(id);checkInternalLinks(d)}
for(const suffix of ['?lebensmittel=38263','?lebensmittel=38263#portion','#portion;lebensmittel=38263']){
 go(paths.abnehmen+suffix,'abnehmen');
 assert.equal(w.location.href,root+paths.abnehmen+'#portion;lebensmittel=38263');
 assert.equal($('giSelect').value,'2');
}
go(paths.ernaehrung+'?von=ernaehrung/makro','ernaehrung');
assert.equal(w.location.href,root+paths.ernaehrung);
assert.equal(w.history.state.originTopic,'ernaehrung/makro');
for(const [hash,id] of Object.entries({'#einstieg/gerichte':'einstieg','#start':'start','#umwelt/kalender':'umwelt','#gerichte/spaghetti':'gerichte','#teller/tagesziel':'teller','#visualisierungen/proteinmix':'visualisierungen','#atlas/preise':'atlas'})){
 go(hash,id);assert.equal(w.location.pathname,new URL(root+paths[id]).pathname)
}
// Orientierung, Nährstoffquellen und Budget nutzen die konkreten Daten der Website.
{
 const shadow=$('orientation').shadowRoot;
 go('#kapitel/ernaehrung/mikro','einstieg');
 shadow.querySelector('[data-live="naehrstoffquellen"][data-from="ernaehrung/mikro"]').click();
 assert.equal(current(),'naehrstoffquellen');
 assert.equal($('foodFamilies').querySelector('[aria-pressed=true]').textContent,'Vitamine');
 $('foodMetrics').querySelector('[data-metric="b12"]').click();
 assert.match($('foodHeading').textContent,/B₁₂/);
 $('foodFamilies').querySelector('[data-family="4"]').click();
 const calcium=()=>$('foodExamples').querySelector('[data-info="38969"]').parentNode;
 assert.match(calcium().textContent,/300 mg/);
 $('foodScales').querySelector('[data-uniform="1"]').click();
 assert.match(calcium().textContent,/120 mg/);
 $('foodShow').click();
 assert.equal($('foodExamples').children.length,119);
 assert($('foodExamples').querySelector('[aria-label="Keine Angabe"]'));
 for(const family of [...$('foodFamilies').children].map(el=>el.dataset.family)){
  $('foodFamilies').querySelector('[data-family="'+family+'"]').click();
  for(const metric of [...$('foodMetrics').children].map(el=>el.dataset.metric)){
   $('foodMetrics').querySelector('[data-metric="'+metric+'"]').click();
   assert($('foodExamples').children.length>=9);
   if(['p','kh'].includes(metric)){
    assert($('foodExamples').querySelector('.qualityRow a'));
    assert(!$('foodExamples').querySelector('i i'));
   }else assert($('foodExamples').querySelector('i i'));
   check('foodExamples');
  }
 }
 $('foodFamilies').querySelector('[data-family="0"]').click();
 const ex=$('foodExamples');
 assert.deepEqual([...ex.querySelectorAll('.qualityRow [data-info]')].slice(0,5).map(b=>+b.dataset.info),[45370,45895,37914,37922,37919]);
 assert.match(ex.querySelector('[data-info="37914"]').closest('.qualityRow').textContent,/GL 17,6/);
 ex.querySelector('.sourceJump[href*="37914"]').click();
 assert.equal(w.location.search,'');
 assert.equal(w.location.hash,'#portion;lebensmittel=37914');
 assert.equal($('giSelect').value,'5');
 $('wdIndex6').click();
 go(paths.naehrstoffquellen,'naehrstoffquellen');
 $('foodFamilies').querySelector('[data-family="1"]').click();
 ex.querySelector('.sourceJump[href*="38917"]').click();
 assert.equal($('aaSel0').value,'38917');
 assert.equal($('aaSel1').value,'38575');
 go(paths.preiswert,'preiswert');
 assert.equal($('dayOptions').querySelectorAll('button').length,9);
 assert.equal($('dayOptions').querySelectorAll('[aria-pressed=true]').length,3);
 assert.match($('dayFeedback').textContent,/4,62 €.*1,38 € übrig.*1,00 kg CO₂e/s);
 const selectMeal=(slot,item)=>$('dayOptions').querySelector('[data-daymeal="'+slot+'"][data-option="'+item+'"]').click();
 selectMeal(1,2);
 input('dayPersons',4);input('dayCount',3);input('dayMoney',2);
 assert.match($('dayFeedback').textContent,/5,85 €.*3,85 € über dem Budget.*1,96 kg CO₂e.*70,24 €/s);
 assert.equal($('dayBasket').querySelector('[data-info="41981"]').dataset.portion,'1320');
 assert.equal($('dayBasket').querySelectorAll('[data-info="38746"]').length,1);
 assert.equal($('dayBasket').querySelector('[data-info="38746"]').dataset.portion,'300');
 input('dayCount',0);
 assert.equal($('dayBasket').children.length,0);
 input('dayCount',1);input('dayMoney',6);input('dayPersons',1);
 for(let i=0;i<3;i++)for(let j=0;j<3;j++)for(let k=0;k<3;k++){
  selectMeal(0,i);selectMeal(1,j);selectMeal(2,k);
  assert.doesNotMatch($('dayFeedback').textContent,/–|offen|undefined|NaN|Infinity/);
 }
 for(let i=0;i<3;i++)selectMeal(i,0);
 go('#kapitel/umwelt/wasser','einstieg');
 assert.match(shadow.getElementById('pastaWasser').textContent,/1\.650.*1\.350/s);
}
// Die Produktmenge bezieht sich auf eine Portion, auch wenn gemeinsam gekocht wird.
go(paths.etikett,'etikett');
const labelRoot=$('etikettenTool');
assert.equal(new Set([...labelRoot.querySelectorAll('[id]')].map(e=>e.id)).size,labelRoot.querySelectorAll('[id]').length);
assert.equal(labelRoot.lastElementChild.id,'etikettVergleich');
assert.deepEqual([...labelRoot.querySelectorAll('.et-print tbody th')].map(e=>e.textContent),
 ['Energie','Fett','davon gesättigte Fettsäuren','Kohlenhydrate','davon Zucker','Ballaststoffe','Eiweiß','Salz','Calcium']);
assert.equal(labelRoot.querySelector('[data-et][aria-pressed=true]').textContent,'Sojadrink');
assert.equal($('etAmount').value,'200');
assert.match($('etResult').textContent,/5 g/);
assert.match($('etPortion').textContent,/78\s*kcal und 6\s*g Eiweiß/);
for(const [i,target] of ['etPortion','etDavon','etProzent','etListe'].entries()){
 const a=labelRoot.querySelectorAll('.et-pin')[i];
 assert.equal(a.href,root+paths.etikett+'#'+target);
 a.click();
 assert.equal(w.location.hash,'#'+target);
 assert($(target).classList.contains('is-reading'));
 assert.equal(a.getAttribute('aria-current'),'location');
}
labelRoot.querySelector('[data-et="0"]').click();
input('etAmount','10');
await Promise.resolve();
assert.equal($('etCook').href,root+recipePaths.sesam+'#light/10');
$('etCook').click();assert.equal(current(),'kochbuch');
assert.equal(w.location.href,root+recipePaths.sesam+'#light/10');
assert.equal(d.querySelector('link[rel=canonical]').href,root+recipePaths.sesam);
assert.match($('kb-dayRows').querySelector('[data-day-key=kcal]').textContent,/kcal/);
$('kb-dayRows').querySelector('[data-day-key=salt]').click();
assert.match($('kb-result').textContent,/1,09 g/);
assert.match($('kb-node-sauce').textContent,/20\s*ml/);
$('kb-plus').click();assert.match($('kb-node-sauce').textContent,/30\s*ml/);
assert.match($('kb-result').textContent,/1,09 g/);
go('','einstieg');
const guideBook=$('orientation').shadowRoot;
const recipeLink=guideBook.querySelector('#altDock [data-live="kochbuch"]');
assert.equal(recipeLink.href,root+paths.kochbuch);
for(const a of ['.bookStart','.dailyBook[data-live="kochbuch"]','.footerNav [data-live="kochbuch"]','#mapTree [data-page="kochbuch"]','#kueche [data-live="kochbuch"]']){
 assert.equal(guideBook.querySelector(a).href,recipeLink.href,a);
}
// Der alte Anker führt zum Vergleich. Die Rezeptliste hat überall dasselbe Ziel.
go('#kapitel/alltag/rezepte','einstieg');
assert.equal(guideBook.querySelector('article:not([hidden])').dataset.task,'rezepte');

const dailyTasks=[...guideBook.querySelectorAll('.dailyPaths a')];
assert.deepEqual(dailyTasks.map(a=>a.href),[...guideBook.querySelectorAll('.subnav [data-topic]')].map(a=>a.href));
assert.deepEqual(dailyTasks.map(a=>a.querySelector('strong').textContent),['Etikett prüfen','Mahlzeiten planen','Gerichte vergleichen','Nahrungsmittel vergleichen','Preise schätzen']);
const compareSection=guideBook.querySelector('[data-tools="rezepte"]');
const [variations,allRecipes]=compareSection.querySelectorAll(':scope > .tools > a');
assert.equal(guideBook.getElementById('rezepte').textContent,'Gerichte vergleichen');
assert.equal(guideBook.querySelector('#trail span').textContent,'Gerichte vergleichen');
assert.equal(variations.querySelector('b').textContent,'Fünf Gerichte in 15 Varianten');
assert.equal(allRecipes.querySelector('b').textContent,'Rezepte');
assert.equal(allRecipes.href,recipeLink.href);
variations.click();
assert.equal(current(),'gerichte');
assert.equal(guideBook.querySelector('#trail a:last-of-type').hash,'#kapitel/alltag/rezepte');
assert.equal(guideBook.querySelector('#trail a:last-of-type').textContent,'Gerichte vergleichen');
guideBook.querySelector('#trail a:last-of-type').click();
allRecipes.click();
assert.equal(w.location.href,recipeLink.href);
assert.equal(guideBook.querySelector('#back .previous').hash,'#kapitel/alltag/rezepte');
// Die zuletzt verglichene Einkaufsmenge ist beim Wechsel ins Kochbuch direkt aufrufbar.
const carriedCard=$('kb-fromCompare').querySelector('.kbCard');
assert.equal(carriedCard.hash,'#portionen/'+$('dishPeople').value);
carriedCard.click();
assert.equal(parseInt($('kb-serves').textContent),+$('dishPeople').value);
// Für die Vollständigkeitsprüfung die Grundansicht ohne bevorzugte Reihenfolge wählen.
$('kb-sort').value='name';
go('','einstieg');
recipeLink.click();
assert.equal(current(),'kochbuch');
assert.equal(recipeLink.getAttribute('aria-current'),'page');
assert.equal(guideBook.querySelector('#trail a').href,root);
assert.equal(guideBook.querySelector('#trail span').textContent,'Rezepte');
const airFilter=$('kb-device').querySelector('[data-device="Airfryer"]');
airFilter.click();
assert.equal($('kb-list').querySelectorAll('a.kbCard').length,4);
for(const card of $('kb-list').querySelectorAll('a.kbCard'))assert.equal(card.querySelector('.kbDevices').textContent,'Airfryer');
airFilter.click();
await Promise.resolve();
assert.equal($('kb-list').querySelectorAll('a.kbCard').length,25);
const dishes=[...$('kb-list').querySelectorAll('a[data-recipe]')];
assert.equal(dishes.length,35);
assert.deepEqual(new Set(dishes.map(a=>a.href)),new Set(recipeURLs));
assert.equal($('kb-listHeading').textContent,'24 weitere Gerichte');
assert.equal($('kb-first').querySelectorAll('a.kbCard').length,1);
assert.equal($('kb-grid').querySelectorAll('a.kbCard').length,24);
assert.equal(guideBook.querySelector('#context').textContent,'Rezepte');
$('kb-sort').value='';
assert(dishes.filter(card=>card.matches('.kbCard')).every(card=>card.textContent.includes('kcal')));
let originals=0,foodCount=0,ingredientParts=0;
const ingredientMode=mode=>$('kb-ingredientMode').querySelector('[data-ingredients="'+mode+'"]').click();
for(const a of dishes){
 const path=recipePaths[a.dataset.recipe];
 assert.equal(a.href,root+path);
 go(path,'kochbuch',path);
 assert.equal(w.location.href,a.href);
 assert.equal($('kochbuch').querySelector('h1').textContent,a.getAttribute('aria-label'));
 assert.equal($('kb-views'),null);
 assert(!$('kb-clock').hidden);
 assert.equal($('kb-directions').children.length,6);
 assert.equal($('kb-dayRows').hidden,false);
 assert.equal($('kb-dayRows').querySelectorAll('[data-day-key]').length,8);
 assert.equal($('kb-modes').querySelectorAll('button').length,3);
 assert.equal($('kb-metric').querySelector('[aria-pressed=true]').dataset.metric,'kcal');
 assert.match($('kb-scope').textContent,/Energie je Portion/);
 const tasks=[...$('kb-work').querySelectorAll('[data-task]')];
 assert.equal(tasks.length,6);
 assert(tasks.every(t=>+t.dataset.end>+t.dataset.start));
 assert.equal(+tasks.at(-1).dataset.end,parseInt($('kb-meta').textContent));
 assert.equal($('kb-climateProof').querySelectorAll('.kbCarbonRow').length,4);
 assert.equal(guideBook.querySelector('#altDock [aria-current]'),recipeLink);
 assert.equal(guideBook.querySelector('.footerNav [aria-current]').href,recipeLink.href);
 assert.deepEqual([...guideBook.querySelectorAll('#trail a')].map(e=>[e.textContent,e.href]),[['Rezepte',recipeLink.href]]);
 assert.equal(guideBook.querySelector('#trail span').textContent,$('kochbuch').querySelector('h1').textContent);
 assert($('kb-meta').querySelector('.kbDevice svg'),a.href);
 if(a.matches('.kbCard'))assert.equal($('kb-meta').querySelector('.kbDevices').textContent,a.querySelector('.kbDevices').textContent);
 else assert.equal($('kb-proteins').querySelector('[aria-current]').href,a.href);
 assert.match($('kb-origin').textContent,/Rezeptquelle/);
 if($('kb-origin').querySelector('a[lang="en"]'))originals++;
 $('kb-readProof').click();
 assert($('kb-proof').open);
 assert(!$('kb-template').hidden);
 assert($('kb-template').querySelectorAll('a[href^="https://"]').length,a.href);
 assert.match($('kb-template').textContent,/Abgleich des Grundrezepts/);
 $('kb-proof').open=false;
 assert(!$('kb-ingredients').closest('details,[hidden]'));
 const groups=[...$('kb-ingredients').querySelectorAll('.kbIngredientGroup')];
 assert(groups.length>1&&groups.every(g=>g.querySelector('h3').textContent.trim()&&g.querySelector('li')),a.href);
 ingredientParts+=$('kb-ingredients').querySelectorAll('input[data-food]').length;
 ingredientMode('shopping');
 const items=[...$('kb-ingredients').querySelectorAll('input[data-food]')];
 assert(items.length&&new Set(items.map(i=>i.dataset.food)).size===items.length);
 foodCount+=items.length;
 ingredientMode('steps');
 assert.equal($('kb-allFacts').children.length,10);
 assert.match($('kb-allFacts').querySelector('[data-k="price"]').textContent,/€/);
 assert(!/NaN|undefined|Infinity/.test($('kb-page').textContent));
}
assert.equal(originals,9);
assert.equal(foodCount,315);
assert.equal(ingredientParts,343);
go(recipePaths.zucchini,'kochbuch',recipePaths.zucchini);
assert.match($('kb-pantry').textContent,/⅓ kleiner Knoblauchzehe/);
$('kb-plus').click();
assert.match($('kb-directions').textContent,/75 g zum Anbraten/);
assert.match($('kb-directions').textContent,/330 g rohe Zucchini/);
assert.match($('kb-pantry').textContent,/105 ml/);
assert.doesNotMatch($('kb-pantry').textContent,/⅓ kleiner/);
$('kb-minus').click();
ingredientMode('shopping');
const shoppingQty=id=>$('kb-ingredients').querySelector('[data-food="'+id+'"]').value.replace(/\s/g,'');
assert.equal(shoppingQty('sweetbutter'),'20g');
assert.equal(shoppingQty('whipping'),'60ml');
assert.equal(shoppingQty('stock'),'200ml');
assert.equal(shoppingQty('courgette'),'270g');
ingredientMode('steps');
go(paths.kochbuch+'#sesam','kochbuch',recipePaths.sesam);
assert.deepEqual([...$('kb-work').querySelectorAll('[data-task]')].map(t=>[+t.dataset.start,+t.dataset.end]),[[0,20],[5,18],[10,14],[15,20],[18,20],[20,25]]);
assert.match($('kb-node-tofu').textContent.replace(/\s+/g,' '),/Start nach 5 Min\. Dauer 13 Min\./);
assert.match($('kb-node-sauce').textContent.replace(/\s+/g,' '),/Start nach 10 Min\. Dauer 4 Min\./);
assert.match($('kb-directions').textContent,/Maisstärke/);
assert.match($('kb-directions').textContent,/ohne Salz/);
assert.match($('kb-classicTitle').textContent,/Klassische Rezeptanweisung/);
$('kb-modes').querySelector('[data-mode=co2]').click();
assert(!$('kb-climate').hidden);
const climateExamples=[...$('kb-climate').querySelectorAll('.kbCarbonRow')];
assert(climateExamples[0].classList.contains('kbCarbonPart'));
assert.deepEqual(climateExamples.slice(1).map(r=>r.querySelector('b').textContent),['≈ 260*','≈ 420*','≈ 1.400*']);
$('kb-modes').querySelector('[data-mode=nutrition]').click();
assert($('kb-climate').hidden);
assert(!$('kb-dayRows').hidden);
$('kb-modes').querySelector('[data-mode=nutrition]').click();
assert(!$('kb-metric').hidden);
const nutrients=[...$('kb-metric').querySelectorAll('button[data-metric]')];
assert.deepEqual(nutrients.map(b=>b.textContent),['Energie','Eiweiß','Kohlenhydrate','Fett','Gesättigte Fette','Salz','Zucker','Ballaststoffe']);
assert.deepEqual([...$('kb-allFacts').children].slice(0,8).map(b=>b.dataset.k),nutrients.map(b=>b.dataset.metric));
for(const nutrient of nutrients){
 nutrient.click();
 assert.equal($('kb-metric').querySelector('[aria-pressed=true]'),nutrient);
 assert.equal($('kb-allFacts').querySelector('[aria-pressed=true]').dataset.k,nutrient.dataset.metric);
}
$('kb-modes').querySelector('[data-mode="price"]').click();
assert($('kb-metric').hidden);
$('kb-modes').querySelector('[data-mode="nutrition"]').click();
assert(!$('kb-metric').hidden);
assert.equal($('kb-metric').querySelector('[aria-pressed=true]'),nutrients.at(-1));
nutrients[0].click();
const starchBox=()=>$('kb-ingredients').querySelector('[data-food="starch"]');
const starchParts=()=>[...$('kb-ingredients').querySelectorAll('[data-food="starch"]')];
assert.deepEqual(starchParts().map(b=>b.value.replace(/\s/g,'')),['10g','3g']);
assert.deepEqual(starchParts().map(b=>b.closest('section').querySelector('h3').textContent),['Tofu braten','Sauce rühren']);
starchBox().click();
assert(!starchParts()[1].checked);
ingredientMode('shopping');
assert(starchBox().indeterminate);
assert.match(starchBox().closest('li').textContent,/Noch 3\s*g offen/);
assert.match(starchBox().value,/^13\s*g$/);
starchBox().click();
assert(starchBox().checked);
ingredientMode('steps');
assert(starchParts().every(b=>b.checked));
ingredientMode('shopping');
$('kb-plus').click();
assert.match(starchBox().value,/^19,5\s*g$/);
assert(!starchBox().checked);
ingredientMode('steps');
assert(starchParts().every(b=>!b.checked));
$('kb-minus').click();
$('kb-addDay').click();
const planEl=id=>w.document.getElementById(id);
assert.equal(w.location.href,root+paths.tagesplanung);
assert.equal(planEl('planRecipe').options.length,25);
assert.equal(planEl('planSalt').textContent,'1,86 g');
assert.match(planEl('planSalt').parentNode.textContent,/Begrenzen.+31 %.+nicht ausschöpfen/s);
assert.equal(planEl('planKcal').textContent,'571 kcal');
assert.equal(planEl('planProtein').textContent,'31,6 g');
planEl('planRows').querySelector('.planSteps button').click();
assert.equal(planEl('planSalt').textContent,'0,93 g');
assert.equal(planEl('planFreeSugar').textContent,'2,1 g');
assert.equal(planEl('planSugar').textContent,'3,3 g');
assert.equal(planEl('planRangeNote').hidden,true);
planEl('planAdd').click();
assert.equal(planEl('planSalt').textContent,'2,79 g');
assert.equal(planEl('planFreeSugar').textContent,'6,3 g');
go(paths.kochbuch+'#sesam/light/10','kochbuch',recipePaths.sesam);
assert.equal(w.location.href,root+recipePaths.sesam+'#light/10');
$('kb-addDay').click();
assert.match(planEl('planRows').lastElementChild.textContent,/angepasst/);
assert.equal(planEl('planRows').lastElementChild.querySelector('a').href,root+recipePaths.sesam+'#light/10');
assert(!planEl('planSaltIdea').hidden);
planEl('planRows').querySelector('.planRemove').click();
assert.equal(planEl('planSalt').textContent,'1,09 g');
assert.equal(planEl('planRangeNote').hidden,false);
assert.equal(planEl('planFreeSugar').textContent,'4,1–4,6 g');
assert.match(planEl('planRangeNote').textContent,/Schraffiert/);
planEl('planRows').querySelector('.planRemove').click();
assert(planEl('planRows').hidden);
const planFilter=value=>planEl('planKinds').querySelector('[value="'+value+'"]').click();
planFilter('breakfast');
assert.equal(planEl('planRecipe').options.length,3);
planEl('planHalf').click();
assert.match(planEl('planCount').textContent,/½ Portion/);
assert.match(planEl('planNotice').textContent,/½ Portion.*hinzugefügt/);
assert.equal(planEl('planQuickTotal').textContent,'Bisher · '+planEl('planKcal').textContent+' · '+planEl('planProtein').textContent+' Eiweiß');
planFilter('meal');
assert.equal(planEl('planRows').children.length,1);
planEl('planRows').querySelector('.planRemove').click();
assert.equal(planEl('planQuickTotal').textContent,'');
planFilter('all');
assert.equal(planEl('planRecipe').options.length,25);
// Eine Karte je Gericht. Vorschau, Wiederholung, Mengenwechsel und Entfernen getrennt prüfen.
const groups=w.cookPlanGroups();
assert.equal(groups.length,25);
assert.equal(groups.flatMap(g=>g.options).length,52);
assert.equal(new Set(groups.flatMap(g=>g.options.map(o=>o.key))).size,52);
for(const recipe of w.cookBalance()){
 const options=groups.flatMap(g=>g.options).filter(o=>o.id===recipe.id&&o.original);
 assert.equal(options.length,1,recipe.title);
 assert.equal(options[0].href,root+recipePaths[recipe.id]);
 assert.equal(options[0].protein,recipe.protein);
 assert.equal(options[0].kcal,recipe.kcal);
 assert(w.addPlanRecipe(recipe.id));
 const row=planEl('planRows').firstElementChild;
 assert.equal(row.querySelector('a').href,options[0].href);
 row.querySelector('.planRemove').click();
}
const selectDish=id=>{
 planEl('planRecipe').value=id;
 planEl('planRecipe').dispatchEvent(new w.Event('change'));
};
const planOptions=root=>[...root.querySelectorAll('.planOptions button')];
const planned=()=>planEl('planRows').firstElementChild;
for(const group of groups){
 selectDish(group.id);
 const buttons=()=>planOptions(planEl('planBook'));
 const options=group.options;
 if(group.id==='rotkohl')assert.equal(planEl('planOpen').href,root+recipePaths.rotkohl);
 assert.equal(buttons().length,options.length===1?0:options.length);
 planEl('planHalf').click();
 for(const [i,option] of options.entries()){
  const kcal=planEl('planKcal').textContent;
  buttons()[i]?.click();
  assert.equal(planEl('planKcal').textContent,kcal);
  assert.equal(planEl('planOpen').href,option.href);
  planOptions(planned())[i]?.click();
  assert.equal(planned().querySelector('a').href,option.href);
  assert.equal(planned().querySelector('img').src,option.image);
  assert.match(planEl('planCount').textContent,/½ Portion/);
  assert.equal(planEl('planQuickTotal').textContent,'Bisher · '+planEl('planKcal').textContent+' · '+planEl('planProtein').textContent+' Eiweiß');
  for(const key of ['kcal','protein','carbs','fat','sat','salt','sugar','fiber']){
   const value=option[key]??option[key+'Part'];
   const field=planEl('plan'+key[0].toUpperCase()+key.slice(1)).textContent;
   if(option[key]==null&&field==='offen')continue;
   const places=key==='kcal'?0:key==='salt'?2:1;
   const observed=Number(field.replace(/[^0-9,]/g,'').replace(',','.'));
   assert(Math.abs(observed-value/2)<=10**(-places)+1e-6,option.title+' '+key+' '+field);
  }
 }
 planEl('planAdd').click();
 assert.equal(planEl('planRows').children.length,1);
 assert.match(planEl('planCount').textContent,/1,5/);
 planned().querySelector('.planRemove').click();
}
selectDish('sesam');
const planProteinChoice=(root,i)=>planOptions(root)[i].click();
planProteinChoice(planEl('planBook'),0);
planEl('planAdd').click();
planProteinChoice(planned(),1);
assert.equal(planEl('planProtein').textContent,'40,8 g');
planEl('planHalf').click();
assert.equal(planEl('planRows').children.length,2);
assert.equal(planEl('planProtein').textContent,'56,6 g');
planned().querySelector('.planRemove').click();
assert.equal(planEl('planProtein').textContent,'15,8 g');
planned().querySelector('.planRemove').click();
planEl('planModes').querySelector('[value=meal]').click();
for(const [key,n] of Object.entries({brot:3,kaese:3,muesli:4,pfanne:5})){
 const templates=planEl('planTemplates');
 assert(!templates.hidden);
 templates.querySelector('[value='+key+']').click();
 assert(templates.hidden);
 assert.equal(planEl('planDraft').children.length,n);
 assert.match(planEl('planPreviewOwn').textContent,/€/);
 assert.match(planEl('planShare').textContent,/% Energie .*% Eiweiß/);
 planEl('planCancel').click();
}
planEl('planModes').querySelector('[value=food]').click();
go(paths.kochbuch+'#burger-rind','kochbuch',recipePaths['burger-rind']);
assert.equal(w.location.href,root+recipePaths['burger-rind']);
$('kb-plus').click();$('kb-shop').click();
assert.equal(current(),'gerichte');
assert.equal($('dishPeople').value,'3');assert.equal($('dishPick').value,'2');
go(paths.kochbuch+'#sesam','kochbuch',recipePaths.sesam);
$('kb-modes').querySelector('[data-mode="co2"]').click();
assert.match($('kb-result').textContent,/Teil/);
assert($('kb-edit').hidden);
assert(!$('kb-try').hidden);
go(paths.etikett+'#etikettZutaten','etikett');
assert($('etikettZutaten').open);
go('','einstieg');
let shared;
w.navigator.share=async({url})=>{shared=url};
// Auch alte Lesezeichen führen zum Gericht. Beim Teilen bleibt die Variante
// erhalten, während der kanonische Link stets zum Grundrezept führt.
for(const [id,path] of Object.entries(recipePaths)){
 go(paths.kochbuch+'#'+id,'kochbuch',path);
 assert.equal(w.location.href,root+path);
 assert.equal($('kochbuch').querySelector('h1').textContent,dishes.find(a=>a.dataset.recipe===id).getAttribute('aria-label'));
}
go('#kochbuch/sesam/light/10','kochbuch',recipePaths.sesam);
await $('share').onclick();
assert.equal(shared,root+recipePaths.sesam+'#light/10');
go(paths.visualisierungen+'?utm_source=old#salz','visualisierungen');
await $('share').onclick();
assert.equal(shared,root+paths.visualisierungen+'#salz');
go('','einstieg');
const guide=$('orientation').shadowRoot;
const navLinks=selector=>[...guide.querySelectorAll(selector)].map(a=>[a.textContent,a.href]);
for(const [id,path] of Object.entries(paths)){
 go(path,id);
 assert.equal(guide.querySelectorAll('footer').length,1,id);
 assert.equal(d.querySelectorAll('footer').length,0,id);
 assert.deepEqual(navLinks('footer .footerNav a').sort(),navLinks('#panel .tiles a').sort(),id);
 assert.equal(guide.querySelectorAll('#panel .tiles a[aria-current]').length,1,id);
 if(!d.body.classList.contains('onGuide'))assert(guide.querySelector('#back a[href]'),id);
}
for(const [key,tab] of [['wissen','Wissen'],['ausprobieren','Vergleichen']]){
 guide.querySelector('footer [data-live="einstieg/'+key+'"]').click();
 assert.equal(current(),'einstieg');
 assert.equal(w.location.hash,'#'+key);
 assert.equal(guide.querySelector('#altDock a[aria-current]').textContent.trim(),tab);
 go('#kapitel/themen','einstieg');
 assert([...guide.querySelectorAll('#directory [data-entry]')].some(a=>a.hash==='#'+key),key);
}
go('#kapitel/ernaehrung','einstieg');
guide.querySelector('[data-basis="mass"]').click();
assert.match(guide.querySelector('#energyRows b').textContent,/ g$/);
guide.querySelector('[data-basis="energy"]').click();
assert.equal(guide.querySelectorAll('#energyRows .legend').length,2);
for(const row of guide.querySelectorAll('#energyRows .legend')){
 assert.equal([...row.querySelectorAll('b')].reduce((n,b)=>n+parseInt(b.textContent),0),100);
}
go('','einstieg');
assert(d.body.classList.contains('onGuide'));
assert.match(guide.querySelector('[data-view="start"] h1').textContent,/Wie kann ich mich gesund ernähren und die Umwelt schonen/);
assert.equal(guide.querySelectorAll('.door').length,4);
const portals=[...guide.querySelectorAll('.homeTop .door, .homeTop .graphDoor')];
assert.deepEqual(portals.map(a=>a.dataset.route),['ernaehrung','gesundheit','umwelt','grafiken']);
assert.deepEqual([...guide.querySelectorAll('#shortcuts a')].map(a=>a.hash),portals.map(a=>a.hash));
assert(!guide.querySelector('.doors .graphDoor'));
assert.equal(guide.querySelectorAll('.chapterLinks a').length,13);
assert.doesNotMatch(guide.querySelector('.learn').textContent,/Mehr entdecken/);
assert.deepEqual([...guide.querySelectorAll('.learnTools a')].map(a=>a.dataset.live),['bedarf','budget']);
assert.equal(guide.querySelector('.homeSteps [data-route=sitemap]').hash,'#kapitel/sitemap');
const homeLink=selector=>guide.querySelector('.home '+selector).href;
assert.equal(homeLink('.homeSteps .dayStart'),root+paths.bedarf);
assert.equal(homeLink('.homeSteps a[data-live="tagesplanung"]'),root+paths.tagesplanung);
assert.equal(homeLink('.homeProjects h3 a'),'https://naehrstoffatlas.engert.me/');
assert.equal(homeLink('.homeProjects div:nth-child(2) h3 a'),root);
assert.equal(homeLink('.homeShared a'),'https://naehrstoffatlas.engert.me/#materia');
assert.equal(homeLink('.homeShared [data-live="quellen"]'),root+paths.quellen);
assert.deepEqual([...d.querySelectorAll('#quellen .klimaStand b')].map(e=>Number(e.textContent)),[25,40,54]);
assert.match($('materiaTitel').parentNode.textContent,/65 von 119.*27 davon.*ifeu, Heidelberg.*2019/s);
assert.equal(homeLink('.homeExamples a'),root+recipePaths.sesam);
assert.equal(guide.querySelector('.homeTop [data-route=grafiken]').href,root+'#kapitel/grafiken');
assert.equal(homeLink('.homeSteps [data-route=rechner]'),root+'#kapitel/rechner');
assert.equal(guide.querySelectorAll('.homePair svg[aria-hidden=true]').length,3);
assert.equal(guide.querySelector('.homeSteps [data-book-count]').textContent,String(recipeURLs.length));
assert.equal(guide.querySelector('.familyDoor').href,root+family);
assert.equal(guide.querySelector('#mapRoot [target="_self"]').href,root+family);
assert.deepEqual([...guide.querySelectorAll('#ways a')].map(a=>a.href),[...guide.querySelectorAll('#altDock a')].slice(1).map(a=>a.href));
{
 const pair=guide.querySelector('#exampleStart > div').shadowRoot;
 const difference=()=>pair.querySelector('[data-result=carbon] strong').textContent;
 assert.equal(difference(),'−0,68 kg');
 pair.querySelector('[data-expand=carbon]').click();
 assert.match(pair.querySelector('.parts').textContent,/Naturtofu/);
 pair.querySelector('[data-go=hideParts]').click();
 assert.equal(pair.querySelector('.parts'),null);
 for(const group of w.cookPlanGroups(true))for(const o of group.options){
  for(const key of ['kcal','protein','fiber','fat','carbs','salt','cost','co2']){
   const values=o.parts.map(p=>p[key]);
   const missing=values.some(x=>x==null);
   const sum=values.reduce((n,x)=>n+(x??0),0);
   if(key==='co2'){
    assert.equal(o.carbon.incomplete,missing,o.key);
    if(o.carbon.value!==null)assert.equal(o.carbon.value,sum,o.key);
   }else assert.equal(o[key],missing?null:sum,o.key+' '+key);
  }
 }
 pair.querySelector('[data-reverse]').click();
 assert.equal(difference(),'+0,68 kg');
 pair.querySelector('[data-reverse]').click();
}
assert.match(guide.querySelector('.practiceDoors .door small').textContent,/\?$/);
for(const link of guide.querySelectorAll('.learnJumps a')){
 go('#kapitel/wissen','einstieg');
 link.click();
 assert.equal(w.location.hash,link.hash);
 assert.equal(guide.activeElement.id,link.dataset.route.split('/')[1]);
}
guide.querySelector('.graphDoor').click();
assert.equal(w.location.hash,'#kapitel/grafiken');
assert.equal(Number(guide.getElementById('graphCount').textContent),guide.querySelectorAll('#directory [data-entry]').length);
assert.equal(guide.querySelector('.kitchenStart').hash,'#kapitel/alltag/bolognese/halb');
assert.match($('autor').textContent,/Böden, Wasser und Klima/);
assert($('autor').querySelector('.aboutHome[href="https://engert.me/"]'));
assert($('autor').querySelector('.aboutFeedback a[href="https://github.com/bummsgeordy/Foodie/issues"]'));
assert.match($('autor').textContent,/Codex/);
assert.doesNotMatch($('autor').textContent,/@bummsgeordy/);
// Auch ein direkter Link aus der Galerie beginnt mit der Erklärung zur Grafik.
for(const [chapter,figure,section] of [['ernaehrung','makrobild','makro'],['umwelt','belagbild','wasser']]){
 go('#kapitel/'+chapter+'/'+figure,'einstieg');
 assert.equal(guide.activeElement,guide.getElementById(section));
 const el=guide.getElementById(figure);
 assert(guide.getElementById(el.getAttribute('aria-describedby')).textContent.trim());
}
const textOf=key=>guide.querySelector('[data-view="'+key+'"]').textContent;
assert.match(textOf('ernaehrung'),/Energie.*Makronährstoffe.*Mikronährstoffe.*Reispfanne.*Spaghetti Bolognese.*4 g mehr Ballaststoffe/s);
assert.match(textOf('gesundheit'),/Energiebilanz.*Kohlenhydrate.*Eiweiß.*Fette.*Vitamine und Mineralstoffe.*länger satt/s);
assert.match(textOf('umwelt'),/Getreide.*Boden, Wasser und Energie.*Tieren.*Bolognese.*Gouda und Hummus/s);
// Der Einkauf übernimmt genau den halben Tausch aus der Klimarechnung.
{
 const ref=(id,url)=>assert(guide.getElementById(id).querySelector('a[href="'+url+'"]'),url);
 ref('herzbeleg','https://doi.org/10.1038/s43016-026-01473-3');
 ref('herzbeleg','https://pubmed.ncbi.nlm.nih.gov/28251937/');
 ref('sozialbeleg','https://doi.org/10.1038/s43016-026-01463-5');
 assert.match(textOf('gesundheit'),/LDL-Cholesterin nach vier Wochen.*Herzinfarkte.*nicht untersucht/s);
 assert.match(textOf('umwelt'),/55 g rohes Hack.*22,5 g trockenes Granulat.*0,48 kg CO₂/s);
 go('#kapitel/umwelt/klima','einstieg');
 $('dishPacks').closest('details').open=false;
 guide.getElementById('climateBasket').click();
 assert.equal(current(),'gerichte');
 assert.equal(d.activeElement,$('dishCash'));
 assert($('dishPacks').closest('details').open);
 assert.match($('dishCash').textContent,/eine Portion/);
 assert.equal($('dishPeople').value,'1');
 assert.equal($('dishPick').value,'3');
 assert.match($('dishPick').selectedOptions[0].textContent,/55 g Hack.*22,50 g Sojagranulat/);
 assert.match($('dishPacks').textContent,/Rest /);
}
// Derselbe Name in Menü, Leseleiste, Überschrift und Pfad, auch bei alten Lesezeichen.
for(const [chapter,names] of Object.entries({
 ernaehrung:['Makronährstoffe','Eiweiß','Mikronährstoffe','Ernährungsformen'],
 gesundheit:['Grundlagen','Wohlbefinden','Abnehmen','Typ-2-Diabetes','Herz & Gefäße'],
 umwelt:['Klima & Fläche','Wasser','Arbeit & Tierwohl','Kosten'],
 alltag:['Etikett prüfen','Mahlzeiten planen','Gerichte vergleichen','Nahrungsmittel vergleichen','Preise schätzen']
})){
 go('#kapitel/'+chapter,'einstieg');
 const article=guide.querySelector('article:not([hidden])');
 const title=guide.querySelector('.door[data-route="'+chapter+'"] strong').textContent;
 assert.equal(article.querySelector('h1').textContent,title);
 if(chapter==='alltag'){
  assert(!article.querySelector('[data-tools],.recipe,.shop'));
  assert.equal(article.querySelectorAll('.dailyPaths a').length,5);
 }else assert.deepEqual([...article.querySelectorAll('h2')].map(h=>h.textContent),names);
 const options=[...guide.querySelectorAll('.subnav [data-topic]')];
 assert.deepEqual(options.map(a=>a.querySelector('b').textContent),names);
 if(chapter!=='alltag'){
  const card=guide.querySelector('.chapterCard[data-chapter="'+chapter+'"]');
  assert.equal(card.querySelector('.chapterCount').textContent,names.length+' Unterthemen');
  const jumps=[...card.querySelectorAll('.chapterLinks a')];
  assert.deepEqual(jumps.map(a=>a.textContent),names);
  assert.deepEqual(jumps.map(a=>a.href),options.map(a=>a.href));
 }
 for(const [i,link] of options.entries()){
  const id=link.dataset.topic;
  const quick=guide.querySelector('#shortcuts [data-topic="'+id+'"]');
  assert.equal(quick.textContent,names[i]);
  assert.equal(quick.href,link.href);
  (i%2?quick:link).click();
  if(chapter==='alltag'&&id==='packung'){
   assert.equal(current(),'etikett');
   assert.equal(w.location.href,root+paths.etikett);
   assert.equal(guide.querySelector('#trail span').textContent,names[i]);
   assert(!guide.querySelector('#trail').textContent.includes('Preise'));
   go('#kapitel/alltag','einstieg');
   continue;
  }
  assert.equal(w.location.hash,'#kapitel/'+chapter+'/'+id);
  assert.equal(guide.getElementById(id).textContent,names[i]);
  if(chapter==='alltag'){
   const shown=guide.querySelectorAll('article:not([hidden])');
   assert.equal(shown.length,1);
   assert.equal(shown[0].dataset.task,id);
   assert.equal(shown[0].querySelector('h1').textContent,names[i]);
   assert.equal(shown[0].querySelector('[data-tools]').dataset.tools,id);
   assert(!shown[0].querySelector('#dishes'));
   assert.equal(shown[0].querySelector('.next').hash,'#kapitel/alltag');
  }
  assert.equal(guide.querySelector('#trail a:last-of-type').textContent,title);
  assert.equal(guide.querySelector('#trail span').textContent,names[i]);
  for(const a of [link,quick])assert.equal(a.getAttribute('aria-current'),'location');
 }
}
for(const a of guide.querySelectorAll('.chapterLinks a')){
 go('#kapitel/wissen','einstieg');
 a.click();
 assert.equal(w.location.href,a.href);
 assert.equal(guide.activeElement.id,a.dataset.route.split('/')[1]);
 assert.equal(guide.querySelector('#trail a').hash,'#kapitel/wissen');
 assert.equal(guide.querySelector('.subnav [aria-current]').href,a.href);
}
go('#kapitel/protein','einstieg');
assert.equal(guide.querySelector('article:not([hidden])').dataset.view,'ernaehrung');
assert.equal(guide.querySelector('#trail span').textContent,'Eiweiß');
go('#kapitel/gesundheit/grundlagen','einstieg');
assert.deepEqual([...guide.querySelectorAll('.subnav a')].map(a=>a.dataset.topic),['grundlagen','wohlbefinden','gewicht','diabetes','khk']);
assert.equal(guide.querySelector('#shortcuts [aria-current]').dataset.topic,'grundlagen');
guide.querySelector('[data-tools="grundlagen"] a').click();
assert.equal(current(),'ernaehrung');
assert.equal($('hGroup').value,'health');
assert.equal($('hBase').value,'100');
assert.equal($('nutrientTable').querySelectorAll('table').length,6);
assert.equal($('nutrientTable').querySelector('table').querySelectorAll('tbody tr').length,12);
$('hComplete').click();
assert.equal(guide.querySelector('#trail a:last-of-type').hash,'#kapitel/gesundheit/grundlagen');
$('hSet').value='vit';$('hSet').dispatchEvent(new w.Event('change',{bubbles:true}));
assert.match($('nutrientTable').textContent,/Vitamin C/);
assert.match($('nutrientTable').textContent,/Paprika/);
assert.match($('heatExample').textContent,/Vitamin C.*Paprika.*159,8.*Linsen.*0,4/s);
$('hSet').value='minerals';$('hSet').dispatchEvent(new w.Event('change',{bubbles:true}));
assert.match($('heatExample').textContent,/Calcium.*120 mg.*15 mg/s);
go('#kapitel/gesundheit/grundlagen','einstieg');
guide.querySelector('[data-tools="grundlagen"] a:last-child').click();
assert.equal(current(),'gesundheit');
assert.equal(guide.querySelector('#trail a:last-of-type').hash,'#kapitel/gesundheit/grundlagen');
go('#kapitel/gesundheit/gewicht','einstieg');
assert.equal(guide.querySelector('.subnav [aria-current]').dataset.topic,'gewicht');
// Die Kapitelauswahl ist kürzer als der Gesamtkatalog und behält ihre Reihenfolge.
const routeFragment=a=>a.hash.replace(/;.*$/,'').replace(/^#[^=]*=.*$/,'');
const chapterTargets=key=>[...guide.querySelectorAll('[data-tools="'+key+'"] a')].map(a=>a.pathname.slice(new URL(root).pathname.length)+routeFragment(a));
assert.deepEqual(chapterTargets('makro'),[paths.ernaehrung,paths.atlas]);
assert.deepEqual(chapterTargets('mikro'),[paths.visualisierungen+'#calcium']);
assert.deepEqual(chapterTargets('protein'),[paths.bedarf,paths.vergleich,paths.visualisierungen+'#proteinrang','#zutaten']);
assert(!chapterTargets('formen').includes(paths.fleisch));
assert.deepEqual(chapterTargets('gewicht'),[paths.abnehmen,paths.abnehmen+'#beispiele',paths.abnehmen+'#bilanz',paths.muskeln,paths.halten]);
assert.deepEqual(chapterTargets('wohlbefinden'),[paths.abnehmen+'#volumen',paths.abnehmen+'#faser']);
assert.deepEqual(chapterTargets('diabetes'),[paths.abnehmen+'#portion',paths.abnehmen+'#faser']);
assert.deepEqual(chapterTargets('khk'),[paths.wirkung,paths.wirkung+'#blutdruck',paths.visualisierungen+'#salz']);
assert.deepEqual(chapterTargets('klima').slice(0,2),[paths.umwelt+'#chain',paths.visualisierungen+'#phasen']);
assert.deepEqual(chapterTargets('arbeit'),['#folgen',paths.gesellschaft,paths.onehealth]);
assert(chapterTargets('kosten').includes(paths.preiswert));
for(const a of guide.querySelectorAll('[data-tools] a')){
 assert.equal(a.origin,w.location.origin);
 assert.equal(a.target,'',a.href);
}
guide.querySelector('[data-tools="gewicht"] a').click();
assert.equal(current(),'abnehmen');
assert.equal($('abnehmen').querySelector('h1').textContent,'Satt essen mit weniger Energie');
$('weightIndex').querySelector('a').click();
assert.equal(w.location.hash,'#beispiele');
assert.equal($('wdScenarios').querySelectorAll('[data-wd-example]').length,4);
go(paths.abnehmen+'#getraenk','abnehmen');
assert.equal(w.location.hash,'#getraenk');
assert.equal($('abnehmen').querySelector('h1').textContent,'Getränkerechner');
assert.equal(guide.querySelector('#trail span').textContent,'Getränkerechner');
assert.match($('abnehmen').querySelector('h1 + .toolQuestion').textContent,/Wasser/);
assert.match($('wdDaily').textContent,/139/);
assert.equal(guide.querySelector('#shortcuts [aria-current]').dataset.topic,'gewicht');
guide.querySelector('#shortcuts [data-topic="gewicht"]').click();
assert.equal(w.location.hash,'#kapitel/gesundheit/gewicht');
go('#kapitel/themen/grafiken','einstieg');
const menu=()=>[...guide.querySelectorAll('#panel .tiles a')];
assert.deepEqual(menu().map(a=>a.textContent),['Sitemap','Startseite','Wissen','Vergleichen','Ausprobieren · Rezepte','Tagesplan','Alle Themen und Suche','Umsetzung im Alltag','Rechner','Grafiken','Quellen']);
const dock=guide.querySelector('#altDock');
assert.deepEqual([...dock.children].map(a=>a.dataset.route||a.dataset.live||a.textContent),['start','wissen','vergleichen','kochbuch']);
assert.equal(guide.querySelectorAll('#panel .tree a').length,22);
assert.equal(guide.querySelector('#panel .tree a[href$="alltag-etikett.html"]').textContent,'Etikett prüfen');
const readingTip=guide.querySelector('.knowList a:first-of-type');
assert.equal(readingTip.href,root+paths.etikett);
const dailyQuestions=guide.querySelector('[data-view="wissen"] .knowList [data-live="beratung"]');
assert.equal(dailyQuestions.href,root+paths.beratung);
assert.equal(dailyQuestions.closest('.knowList').previousElementSibling.textContent,'Fragen aus dem Alltag');
assert.match(dailyQuestions.textContent,/Küchenfragen/);
const productQuestions=dailyQuestions.closest('.knowList').querySelector('[data-live="produktfragen"]');
assert.equal(productQuestions.href,root+paths.produktfragen);
assert.match(productQuestions.textContent,/Produktfragen/);
assert.equal(readingTip.querySelector('.tipBadge').textContent,'Praxistipp');
assert.equal(readingTip.querySelector('strong').textContent,'Wie lese ich die Nährwertangaben auf dem Etikett?');
for(const a of dock.querySelectorAll('a'))assert(menu().find(m=>m.href===a.href),a.href);
const entries=()=>[...guide.querySelectorAll('#directory [data-entry]')];
for(const key of ['themen','rechner','grafiken']){
 go('#kapitel/'+key+'/alltag','einstieg');
 const recipe=entries().find(a=>a.pathname===recipeLink.pathname);
 assert.equal(recipe.href,recipeLink.href,key);
}
go('#kapitel/themen/grafiken','einstieg');
for(const key of ['aa','swap','eco']){
 const presets=$(key+'Presets');
 if(key==='aa'){
  assert.doesNotMatch(presets.textContent,/Hummus|Körniger Frischkäse/);
  assert.match(presets.textContent,/Kichererbsen/);
 }
 const selected=()=>presets.querySelectorAll('[aria-pressed=true]');
 const first=presets.firstElementChild,next=first.nextElementSibling;
 next.click();
 assert.equal(selected().length,1);
 assert.equal(selected()[0],next);
 const grams=$(key+'M0').value;
 input(key+'M0',+grams+1);
 assert.equal(selected().length,0);
 input(key+'M0',grams);
 assert.equal(selected()[0],next);
 first.click();
 assert.equal(selected()[0],first);
}
const itemKeys=()=>entries().map(a=>a.pathname+routeFragment(a));
function checkPreviews(){
 const samples=entries().map(a=>{
  const sample=a.querySelector('.sample');
  assert.equal(sample.querySelectorAll('svg,img').length,1,a.href);
  assert.doesNotMatch(sample.innerHTML,/NaN|Infinity|undefined/);
  const img=sample.querySelector('img');
  if(img)assert(img.src.startsWith(root)&&fs.existsSync(img.src.slice(root.length)),img.src);
  return sample.innerHTML;
 });
 assert.equal(new Set(samples).size,samples.length,'Eigene Vorschau je Eintrag im Verzeichnis');
}
assert.equal(entries().length,44);
checkPreviews();
assert.equal(new Set(itemKeys()).size,44);
const graphics=itemKeys();
const actionsOf=()=>new Map(entries().map(a=>[a.href,a.dataset.action]));
const graphicActions=actionsOf();
assert(entries().every(a=>a.dataset.action&&!a.textContent.includes('undefined')));
const onlyGraphs=entries().filter(a=>!a.hasAttribute('data-shared')).map(a=>a.pathname+routeFragment(a));
assert.equal(onlyGraphs.length,30);
guide.getElementById('extraGraphs').click();
assert.deepEqual(itemKeys(),onlyGraphs);
guide.getElementById('extraGraphs').click();
assert.deepEqual(itemKeys(),graphics);
go(paths.visualisierungen,'visualisierungen');
assert.deepEqual(itemKeys(),graphics);
const standalone=[...$('vxAll').querySelectorAll('a')];
assert.equal(standalone.length,19);
for(const a of standalone){
 const url=new URL(a.getAttribute('href'),root);
 assert(graphics.some(key=>key.includes(paths.visualisierungen)&&key.replace('#abschnitt-','#').endsWith('#'+url.hash.split('/').pop().replace(/^#(abschnitt-)?/,''))),a.href);
}
const allAreas=guide.getElementById('panel');
allAreas.showModal??=function(){this.open=true};
allAreas.close??=function(){this.open=false;this.dispatchEvent(new w.Event('close'))};
guide.querySelector('#allPages').click();
assert(allAreas.open);
menu()[1].click();
assert(!allAreas.open);
assert.equal(w.location.href,root);
assert.equal(menu()[1].getAttribute('aria-current'),'page');
menu().find(a=>a.dataset.route==='grafiken').click();
assert.deepEqual(itemKeys(),graphics);
guide.querySelector('#mode').click();
assert(guide.querySelector('#explore.compactList'));
guide.querySelector('#mode').click();
guide.querySelector('#explore a[href$="proteinmix"]').click();
assert.equal(current(),'visualisierungen');
assert.match($('dIntro').textContent,/Bulgur und Linsen/);
assert.equal($('vxFilters').querySelector('.vxPrimary [data-v]').dataset.v,'x');
const legume=$('vxFilters').querySelector('[data-v="second"]');
legume.value=[...legume.options].find(o=>o.value!==legume.value).value;
legume.dispatchEvent(new w.Event('change',{bubbles:true}));
assert.match($('dIntro').textContent,/Getreide und Hülsenfrüchte/);
assert.equal(guide.querySelector('#trail span').textContent,$('dIntro').textContent);
$('vxReset').click();
assert.match($('dIntro').textContent,/Bulgur und Linsen/);
assert.equal(guide.querySelector('#trail a').textContent,'Grafiken');
menu().find(a=>a.dataset.route==='rechner').click();
assert.equal(entries().length,29);
checkPreviews();
assert.equal(new Set(itemKeys()).size,29);
const calculators=itemKeys();
assert(!guide.querySelector('#directory [href*="pfFrom"],#directory [href*="tagesziel"],#directory [href*="vergleichen-mahlzeit"],#directory [href*="vergleichen-austausch"]'));
const recommended=()=>[...guide.querySelectorAll('#directory .picked [data-entry]')];
assert.deepEqual(recommended().map(a=>a.querySelector('b').textContent),['Wie viel Eiweiß/Energie brauche ich?','Tagesplan','Nährstoffe vergleichen','Energie durch Tausch pro Woche','Rezepte']);
assert.equal(recommended()[0].querySelector('small').textContent,'Tagesbedarf berechnen');
assert(entries().every(a=>a.dataset.action&&!a.textContent.includes('undefined')));
assert.equal(entries().filter(a=>a.hasAttribute('data-shared')).length,14);
for(const a of entries())if(a.hasAttribute('data-shared'))assert.equal(a.dataset.action,graphicActions.get(a.href),a.href);
assert(!onlyGraphs.some(key=>calculators.includes(key)));
assert.match(guide.querySelector('#explore .intro a').hash,/kapitel\/grafiken$/);
guide.querySelector('#explore .tabs [href$="/gesundheit"]').click();
assert(recommended().some(a=>a.textContent.includes('Energie durch Tausch pro Woche')));
assert.equal(entries().length,new Set(itemKeys()).size);
guide.querySelector('#explore .intro a').click();
assert.equal(w.location.hash,'#kapitel/grafiken/gesundheit');
guide.querySelector('#explore .intro a').click();
assert.equal(w.location.hash,'#kapitel/rechner/gesundheit');
guide.querySelector('#explore .tabs a').click();
assert.deepEqual(itemKeys(),calculators);
guide.querySelector('#mode').click();
assert(guide.querySelector('#explore.compactList'));
assert.deepEqual(itemKeys(),calculators);
guide.querySelector('#mode').click();
menu().find(a=>a.dataset.route==='themen').click();
const topics=new Set(itemKeys());
assert.equal(topics.size,92);
assert(topics.has(new URL(paths.produktfragen,root).pathname));
for(const key of [...graphics,...calculators])assert(topics.has(key),key);
// Ein Detailziel muss ohne Kenntnis eines Footer-Links auffindbar sein.
const routeKey=a=>a.pathname+routeFragment(a);
const mapPages=[...guide.querySelectorAll('#siteMap [data-page]')];
assert.deepEqual(new Set(mapPages.map(routeKey)),topics);
const recipeMap=[...guide.querySelectorAll('#mapMore a')].filter(a=>a.href.startsWith(root+'rezepte/'));
assert.deepEqual(new Set(recipeMap.map(routeKey)),new Set(dishes.map(routeKey)));
assert.equal(guide.querySelectorAll('#mapTree details').length,17);
assert.equal(guide.querySelector('#mapTree a[data-page="etikett"]').href,root+paths.etikett);
assert.equal(guide.querySelectorAll('#mapTree a[data-page="etikett"]').length,1);
menu().find(a=>a.dataset.route==='sitemap').click();
assert.equal(guide.querySelector('article:not([hidden]) h1').textContent,'Sitemap');
assert.equal(guide.querySelector('#panel .tiles [aria-current]').dataset.route,'sitemap');
recipeMap.find(a=>a.href===root+recipePaths.sesam).click();
assert.equal(w.location.href,root+recipePaths.sesam);
assert.equal(current(),'kochbuch');
assert.equal(guide.querySelector('#trail a').href,recipeLink.href);
assert.equal(guide.querySelector('#back .previous').hash,'#kapitel/sitemap');
guide.querySelector('#trail a:last-of-type').click();
assert(!$('kb-index').hidden);
assert.equal(guide.querySelector('#trail span').textContent,'Rezepte');
menu().find(a=>a.dataset.route==='themen').click();
for(const [id,path] of Object.entries(paths)){
 if(id==='einstieg'||id==='visualisierungen')continue; // Startseite und die Grafikübersicht sind Hauptmenüpunkte.
 assert(topics.has(routeKey(new URL(path,root))),id);
}
for(const a of guide.querySelectorAll('footer [data-live],[data-tools] a')){
 assert(topics.has(routeKey(a)),a.href);
}
for(const id of ['autor','quellen','atlas']){
 const link=guide.querySelector('[data-view="quellen"] [data-live="'+id+'"]');
 assert(link&&topics.has(routeKey(link)),id);
}
for(const wording of ['Praxistipp','Was steht auf dem Etikett?','Wie soll ich die Nährwertangaben bei Lebensmitteln lesen?',readingTip.querySelector('strong').textContent]){
 const search=guide.querySelector('#search');
 search.value=wording;
 search.dispatchEvent(new w.Event('input'));
 assert.equal(entries().filter(el=>el.href===root+paths.etikett).length,1,wording);
}
for(const id of ['autor','quellen']){
 const search=guide.querySelector('#search');
 search.value=$(id).querySelector('h1').textContent;
 search.dispatchEvent(new w.Event('input'));
 const a=entries().find(el=>el.pathname===new URL(paths[id],root).pathname);
 assert(a,id);
 const origin=w.location.href;
 a.click();
 assert.equal(current(),id);
 assert.equal(guide.querySelector('#back .previous').href,origin);
 assert.equal(guide.querySelector('#trail a').hash,'#kapitel/quellen');
 assert.equal(guide.querySelector('#trail span').textContent,search.value);
 go('#kapitel/themen','einstieg');
}
for(const key of ['ausprobieren','wissen','ideen','warum','grundlagen','zutaten','gerichte','folgen']){
 const target=entries().find(a=>a.hash==='#'+(key==='gerichte'?'abschnitt-':'')+key);
 assert(target,key);
 const label=target.firstChild.textContent;
 target.click();
 assert.equal($('everydayTitle').textContent,label,key);
 assert.equal(d.querySelectorAll('.homeGuide>:not([hidden])').length,1,key);
 assert.equal(guide.querySelector('#trail a:last-of-type').hash.split('/').at(-1),key==='wissen'?'alltagsfragen':target.dataset.from.split('/')[1]);
 go('#kapitel/themen','einstieg');
}
// Die Suche findet Einstiege und behält die Eingabe beim Kapitelwechsel.
for(const word of ['vegan','vegetarisch','pflanzlich','gesunde Ernährung','nachhaltig','schnell kochen','Geld sparen']){
 const search=guide.querySelector('#search');
 search.value=word;search.dispatchEvent(new w.Event('input'));
 assert(guide.querySelector('#directory a'),word);
 if(word==='vegan'){
  assert(guide.querySelector('#directory a[href$="/formen"]'));
  assert(guide.querySelector('#directory a[href$="#curry"]'));
  for(const tab of ['last','first']){
   guide.querySelector('#explore .tabs a:'+tab+'-child').click();
   assert.equal(guide.querySelector('#search').value,word);
  }
 }
}
guide.querySelector('#search').value='Getränkerechner';
guide.querySelector('#search').dispatchEvent(new w.Event('input'));
assert.equal(entries().length,1);
entries()[0].click();
assert.equal(w.location.hash,'#getraenk');
assert(d.body.classList.contains('drinkExample'));
menu().find(a=>a.dataset.route==='quellen').click();
assert.equal(w.location.hash,'#kapitel/quellen');
const sourceIndex=guide.querySelectorAll('.refIndex a');
assert.equal(sourceIndex.length,14);
assert(guide.querySelector('#eiweissquellen a[href$="#kapitel/ernaehrung/protein"]'));
assert(guide.querySelector('#eiweissquellen a[href$="#kapitel/ernaehrung/makro"]'));
for(const a of sourceIndex)assert.equal(guide.getElementById(a.hash.split('/').pop()).querySelector('h3').textContent,a.textContent);
assert.equal(guide.querySelectorAll('.comparePaths [data-live]').length,3);
for(const a of guide.querySelectorAll('.guide a'))assert(a.hash.includes('kapitel/'));
const linksToSources=guide.querySelectorAll('.sourceChapters a');
assert.equal(linksToSources.length,4);
for(const a of linksToSources){
 a.click();
 assert.equal(guide.activeElement,guide.getElementById(a.hash.split('/').pop()));
}
for(const ref of guide.querySelectorAll('.ref[id]'))assert(ref.querySelector('.small a[data-route]'),ref.id);
guide.querySelector('#full .brand').click();
assert.equal(w.location.href,root);
go(paths.abnehmen,'abnehmen');
assert($('abnehmen').querySelector('.wdGoal').nextElementSibling===$('weightIndex'));
assert.equal($('weightIndex').querySelectorAll('a').length,2);
const breakfast=$('abnehmen').querySelector('.wdArticle > .wdBreakfast');
assert(breakfast && !breakfast.closest('details,[hidden],[data-example]'));
assert.match(breakfast.querySelector('.wdBreakfastText').textContent,/120 junge.*ohne Übergewicht.*Vortag.*blieb offen/s);
assert(!breakfast.querySelector('details').open);
for(const doi of ['2025.01.015','2025.04.010','2025.04.011'])assert(breakfast.querySelector('details a[href="https://doi.org/10.1016/j.cmet.'+doi+'"]'));
breakfast.querySelector('.wdPortionLink').click();
assert.equal($('abnehmen').dataset.current,'portion');
go(paths.abnehmen,'abnehmen');
assert.equal($('abnehmen').dataset.current,'index');
go(paths.abnehmen+'#brotzeit','abnehmen');
$('abnehmen').querySelector('.healthLinks button').click();
assert.equal(w.location.hash,'#bilanz');
assert.equal($('wdUseDrink').checked,false);
assert.equal($('wdUseBread').checked,true);
assert.match($('wdDaily').textContent,/103 kcal/);
assert.equal($('wdFactor').value,'7700');
assert.match($('wdTotals').textContent,/ kg/);
go(paths.abnehmen+'#portion','abnehmen');
assert.equal($('giSelect').value,'6');
$('giSelect').value='0';$('giSelect').onchange();
assert.equal($('wdIndex0').getAttribute('aria-pressed'),'true');
assert.match($('wdItem').textContent,/150 g.*Apfel/);
const glWidth=()=>parseFloat($('wdMath').querySelector('.wdTrack i').style.width);
const apple=glWidth();
$('wdIndex6').click();
assert(glWidth()>apple);
assert(Math.abs(glWidth()-42.2)<.1);
assert.equal($('giSelect').value,'6');
assert.match($('wdMath').textContent,/GL ≈ 42,2/);
go(paths.abnehmen+'#getraenk','abnehmen');
$('abnehmen').querySelector('.healthLinks button').click();
assert.equal(w.location.hash,'#bilanz');
assert.match($('wdDaily').textContent,/241 kcal/);
$('fxWeek').value='3';$('fxWeek').onchange();
assert.match($('wdTotals').textContent,/724/);
assert($('wdDrinkInline').contains($('wdDrinkSettings')));
assert($('wdBreadInline').contains($('wdControls')));
assert(!$('wdEditDrink').hidden&&!$('wdEditBread').hidden&&$('wdEditFiber').hidden);
$('wdDrinkDays').value='1';$('wdDrinkDays').onchange();
assert.equal($('fxWeek').value,'');
assert.match($('wdWeekly').textContent,/446 kcal weniger/); // 138,6 + 3 × 102,6
assert.match($('wdTotals').textContent,/0,06.*Fettgewebe/s);
$('wdToModel').click();
assert.equal(w.location.hash,'#fxCurve');
assert(Math.abs(+$('modelInput').value-446.4/7)<.00001);
go(paths.abnehmen+'#bilanz','abnehmen');
$('fxWeek').value='3';$('fxWeek').onchange();
go(paths.abnehmen+'#fxCurve','abnehmen');
$('useWeek').click();
assert(Math.abs(+$('modelInput').value-241.2*3/7)<.005);
assert.match($('weightEstimate').textContent,/2,2 kg/);
for(const value of [-1,501,'']){input('modelInput',value);assert.equal($('weightEstimate').querySelectorAll('.fxBar').length,0);}
input('modelInput',0);assert.match($('weightEstimate').textContent,/keine zusätzliche/);
input('modelInput',200);
const widthKg=()=>parseFloat($('weightEstimate').querySelector('.fxBar i').style.width);
const scale200=widthKg();
input('modelInput',100);
assert(Math.abs(widthKg()*2-scale200)<.001);
input('modelInput',200);
go(paths.wirkung+'#blutdruck','wirkung');
assert($('wirkung').classList.contains('saltStudy'));
assert.match($('saltStudyPanel').textContent,/−4,2 mmHg/);
go(paths.wirkung,'wirkung');
assert(!$('wirkung').classList.contains('saltStudy'));
assert.match($('heartStudy').textContent,/87 von 502 · 17,3 %/);
assert.match($('heartStudy').textContent,/111 von 500 · 22,2 %/);
go(paths.beratung+'?von=gesundheit/diabetes','beratung');
checkGuide(d,'beratung','kitchenIndex',12);
assert.equal(guide.querySelector('#trail span').textContent,'Küchenfragen');
go(paths.abnehmen+'#bilanz','abnehmen');
$('wdFactor').value='7700';$('wdFactor').onchange();
go('#kapitel/alltag/bolognese/halb','einstieg');
assert.match(guide.getElementById('cost').textContent,/2,48/);
assert.equal(guide.querySelectorAll('#dishes a').length,3);
// Preise im Rezept folgen denselben Eingaben wie die Fachseiten.
go(paths.preise+'#41981','preise');
const quote=d.querySelector('[data-quote="41981"]');
quote.value='25';
quote.dispatchEvent(new w.Event('change',{bubbles:true}));
go('#kapitel/alltag/bolognese/halb','einstieg');
assert.match(guide.getElementById('basis').textContent,/deinen eingegebenen/);
assert.doesNotMatch(guide.getElementById('cost').textContent,/2,48/);
go(paths.preise+'#41981','preise');
d.querySelector('[data-original="41981"]').click();
go('#kapitel/alltag/bolognese/halb','einstieg');
assert.match(guide.getElementById('cost').textContent,/2,48/);
go('#wissen','einstieg');
assert(!d.body.classList.contains('onGuide'));
assert.equal($('einstieg').querySelector('h1').textContent,'6 kurze Antworten zum Alltag');
assert.equal($('learn').querySelectorAll('details').length,6);
assert.equal($('quickTitle').textContent,'Spaghetti Bolognese');
assert.match(d.querySelector('.whyFood p').textContent,/Gesundheit.*Umwelt/);
assert.match(d.querySelector('.reasons').textContent,/Typ-2-Diabetes.*Herz-Kreislauf.*Treibhausgase.*Wasserverbrauch/s);
assert.match($('quickText').textContent,/Hälfte des Rinderhacks.*Sojagranulat/);
assert.match($('quickMetrics').textContent,/0,48 kg CO₂e weniger/);
const bars=key=>[...$('quickVisual').querySelectorAll(`[data-metric="${key}"] b`)].map(el=>parseFloat(el.style.width));
assert.deepEqual(bars('b'),[0,50,100]);
assert($('quickRecipe').open&&$('quickDetails').open);
const count=(id,v)=>{$(id).value=v;$(id).dispatchEvent(new w.Event('change',{bubbles:true}))};
count('quickCount',2);
assert.match($('quickBasket').textContent,/110\s*g/);assert.match($('quickBasket').textContent,/45\s*g/);
$('quickLevels').lastElementChild.click();
assert.match($('quickBasket').textContent,/90\s*g/);assert.doesNotMatch($('quickBasket').textContent,/Rinderhack/);
for(const button of d.querySelectorAll('.toDish')){
 d.querySelector('[aria-controls="learn"]').click();assert(!$('learn').hidden);
 button.click();assert(!$('practice').hidden);check('practice');assert.equal(current(),'einstieg');
}
for(const btn of $('mealChoices').children){
 btn.click();
 for(const level of $('quickLevels').hidden?[]:$('quickLevels').children){
  level.click();check('practice');
  assert.doesNotMatch($('quickText').textContent+$('quickVisual').textContent,/\d|€|Preis|offen|fehlt/);
  assert.match($('quickBasket').querySelector('.basketPrice').textContent,/€ für 2 Portionen/);
  assert.doesNotMatch($('quickBasket').querySelector('.basketRows').textContent,/€|Preis|Kosten/);
  assert.deepEqual(bars('b'),[0,50,100]);
  const [before,half,full]=bars('climate');
  assert.equal(before,100);assert(half>full&&full>0&&Math.abs(half-(before+full)/2)<.001);
  const selected=$('quickVisual').querySelector('.swapHeader .chosen').textContent;
  assert.equal(selected,level===$('quickLevels').lastElementChild?'Ganz':'Hälfte');
  if(btn.dataset.choice==='1'){
   assert.match($('quickMetrics').textContent,selected==='Ganz'?/0,13 kg CO₂e weniger/:/0,06 kg CO₂e weniger/);
   assert.match($('quickMetrics').textContent,/Gouda 5,46.*Hummus 1,27/);
   assert.equal($('quickMetrics').querySelectorAll('a[href*="agribalyse.ademe.fr/app/aliments/"]').length,2);
   assert(Math.abs(full-100*1.2713502/5.4605149)<.001);
   assert(Math.abs(bars('water')[0]-100*.62078869/3.1747106)<.001);
   assert(bars('ca')[2]<bars('ca')[0]);
  }else assert.deepEqual(bars('water'),[]);
  if(btn.dataset.choice==='3')assert(bars('ca')[2]>bars('ca')[0]&&bars('p')[2]<bars('p')[0]);
 }
}
d.querySelector('#mealChoices [data-choice="3"]').click();await Promise.resolve();
$('quickNext').querySelector('a').click();
assert.equal(current(),'klein');assert.equal($('fxRecipe').value,'3');assert.equal($('fxBlend').value,'100');
assert.equal($('swapCount').value,'2');assert.match($('swapBasket').textContent,/240\s*g/);
input('fxBlend',50);assert.equal(($('swapBasket').textContent.match(/120\s*g/g)||[]).length,2);
assert.equal(routeFragment($('klein').querySelector('.pageTry a')),'#curry');
go('','einstieg');
go(paths.ersatz,'ersatz');assert.match($('fxNutrients').textContent,/836,4/);
go('','einstieg');
for(const [query,target] of [['Curry','gerichte/curry'],['Burger','gerichte/burger'],['Spaghetti','klein/bolognese'],['weniger Fleisch','klein/bolognese'],['Brot','klein/brot'],['Hummus','klein/brot'],['5 Minuten','alltag/5-minuten'],['ohne Kochen','alltag/ohne-kochen'],['günstig','budget'],['Hafermilch','ersatz/hafer'],['Kantine','alltag/kantine']]){
 input('fxQuery',query);await Promise.resolve();
 const [id,part]=target.split('/');
 const link=$('fxMatches').querySelector('a');
 assert.equal(link?.href,root+paths[id]+(part?'#'+part:''),query);
 link.click();assert.equal(current(),id);
 if(id==='klein')assert.equal($('fxRecipe').value,part==='brot'?'1':'0');
 if(query==='5 Minuten')assert.equal($('fxScene').value,'8');
 if(query==='Curry')assert.match($('dishTitle').textContent,/Curry/);
 go('','einstieg');
}
go('#wissen','einstieg');assert(!$('learn').hidden);
go('#ausprobieren','einstieg');assert(!$('practice').hidden);
d.querySelector('#fxEntry a').click();assert.equal(current(),'alltag');
const ideas=new Set();let gaps=0;
for(let i=0;i<9;i++)for(let j=0;j<3;j++)for(let mask=0;mask<8;mask++){
 $('fxScene').value=i;$('fxDiet').value=j;
 for(let bit=0;bit<3;bit++)$('fxCheck'+bit).checked=!!(mask&(1<<bit));
 input('fxScene');check('fxPlates');
 const cards=Array.from($('fxPlates').querySelectorAll('.fxCard h2'));
 for(const title of cards)ideas.add(title.textContent);
 if(i===6&&(mask&3)){
  gaps++;assert.equal(cards.length,0);
  $('fxPlates').querySelector('[data-remove-filter]').click();assert.equal($('fxDiet').value,String(j));
  assert.equal($('fxCheck2').checked,!!(mask&4));
 }else assert(cards.length>0);
}
assert.equal(gaps,18);assert.equal(ideas.size,12);assert(ideas.has('Schnelle Gemüsepfanne'));
$('fxClear').click();
go(paths.klein+'#bolognese','klein');assert.match($('mixPortion').textContent,/0,39 € weniger/);
assert.match($('fxMix').textContent,/0,48 kg CO₂e weniger/);
input('fxRecipe',1);
assert.match($('mixPortion').textContent,/unter 1 Cent/);
for(let i=0;i<4;i++)for(let j=0;j<=100;j+=5){
 input('fxRecipe',i);input('fxBlend',j);check('fxMix');check('swapBasket');
 const currentMix=w.lastKitchenChoice();
 if(i===2){
  assert.equal(currentMix,null);
  assert(!$('swapActions').querySelector('a'));
 }else{
  const products=JSON.parse(currentMix.signature).flat();
  const ids=[[41981,38236],[38277,43318],null,[38867,37935]][i];
  const amounts=[[110,45],[30,30],null,[120,120]][i];
  const used=ids.map(id=>products.filter(([key])=>+key===id).reduce((sum,[,m])=>sum+m,0));
  assert.deepEqual(used,[amounts[0]*(100-j)/100,amounts[1]*j/100]);
  assert.equal($('swapActions').querySelector('a').href,currentMix.href);
  for(const item of currentMix.group.options)assert(fs.existsSync(new URL(item.image).pathname.slice(1)),item.image);
  if(j>0&&j<100){
   assert.equal(currentMix.blend.percent,j);
   assert.equal(currentMix.group.options.length,3);
  }
 }
 if(j===0)assert.match($('fxMix').textContent,/Unverändert/);
 if(i===1&&j>0){
  assert.match($('mixPortion').textContent,/kg CO₂e weniger.*AGRIBALYSE/s);
  assert.doesNotMatch($('fxMix').textContent,/fehlt ein Klimawert|0,00 € mehr/);
  assert.match($('swapBasket').querySelector('.basketPrice').textContent,/€ für 2 Portionen/);
  assert.doesNotMatch($('swapBasket').querySelector('.basketRows').textContent,/€|Preis/);
 }
}
input('fxRecipe',1);input('fxBlend',50);input('fxOften',2);
assert.match($('fxMix').textContent,/0,19 kg CO₂e weniger/);
go(paths.tausch,'tausch');
// Beispiele starten offen und die Eingaben bleiben davon unabhängig.
for(const key of ['aa','swap','eco']){
 const choices=$(key+'Choices');
 assert(choices.open);
 assert(!choices.contains($(key+'Sel0')));
 assert($(key+'Choice').textContent);
}
assert($('swapBrief').compareDocumentPosition($('swapInputs')) & w.Node.DOCUMENT_POSITION_FOLLOWING);
assert($('swapBrief').compareDocumentPosition($('freq')) & w.Node.DOCUMENT_POSITION_FOLLOWING);
assert.match($('swapBrief').textContent,/unter 1 Cent/);
for(const [j,id] of [38277,43318].entries())$('swapSel'+j).value=id;
$('swapM0').value=$('swapM1').value=30;
input('freq',1);
assert.match($('swapResult').textContent,/6,5 kg CO₂e weniger.*AGRIBALYSE 4.0/s);
const perSwap=$('swapBrief').textContent;
assert.match(perSwap,/125,7 g CO₂e weniger/);
assert.match($('swapMore').textContent,/Wasserknappheit.*18,6.*95,2.*76,6/s);
assert.equal($('swapBrief').querySelectorAll('dd').length,3);
input('freq',3);assert.match($('swapResult').textContent,/156 Wechsel/);
input('freq','');assert.match($('swapResult').textContent,/1 bis 21/);
assert.equal($('swapBrief').textContent,perSwap);
input('freq',1);
$('turnSwap').click();
assert.match($('swapResult').textContent,/6,5 kg CO₂e mehr.*AGRIBALYSE 4.0/s);
go(paths.ersatz,'ersatz');assert.equal($('fxReplace').value,'2');
for(let i=0;i<9;i++){input('fxReplace',i);check('fxNutrients');assert.equal($('exchangeLabel').textContent,$('fxReplace').selectedOptions[0].textContent)}
go(paths.tage,'tage');for(let i=0;i<8;i++)for(let j=0;j<8;j++){input('fxDay0',i);input('fxDay1',j);check('fxDays')}
go('#folgen','einstieg');
for(const slug of ['burger','spaghetti','grill','curry','bowl']){
 $('impactDish').value=slug;
 $('impactDish').dispatchEvent(new w.Event('change',{bubbles:true}));
 await Promise.resolve(); // Die Linknormalisierung läuft im MutationObserver.
 assert($('homeNotes').querySelector('a[href$="#'+slug+'"]'),slug);
 if(slug==='burger')assert.match($('homeNotes').textContent,/fehlen Werte/);
}
go('#kapitel/umwelt/wasser','einstieg');
guide.querySelector('[data-tools="wasser"] a[href*="#belag"]').click();
assert.equal(guide.querySelector('#trail a:last-of-type').hash,'#kapitel/umwelt/wasser');
assert($('related').querySelector('a[href$="#kapitel/umwelt/wasser"]'));
const breadChoices=()=>['a','b','m','unit'].map(k=>$('vxFilters').querySelector('[data-v="'+k+'"]').value);
assert.deepEqual(breadChoices(),['38277','43318','30','mass']);
assert.equal(guide.querySelector('#trail span').textContent,'Was ändert sich auf dem Brot?');
$('vxReset').click();
assert.deepEqual(breadChoices(),['38277','43318','30','mass']);
go(paths.visualisierungen+'#belag','visualisierungen');
assert.deepEqual(breadChoices(),['38618','1','30','mass']);
for(const fragment of ['fxCurve','blutdruck','prCalories','heat','plotAxis','pfFrom'])assert.equal($(fragment),null,'Sprung ins Ergebnis bei #'+fragment);
go(paths.umwelt+'#chain','umwelt');
{
 const result=()=>$('frChart').textContent;
 const choose=s=>$('frExplorer').querySelector(s).click();
 const amounts=()=>[...$('frChart').querySelectorAll('.frTotals strong')].map(e=>e.textContent);
 const lines=()=>$('frChart').querySelectorAll('.frLine').length;
 assert.match(result(),/Tomaten.*150 g.*339 g CO₂e.*82,5 %.*13,0 %/s);
 assert.equal(lines(),6);
 assert.equal($('frExplorer').querySelectorAll('[data-fr-key]').length,16);
 $('frCompare').click();
 assert.deepEqual(amounts(),['≈ 339 g CO₂e','≈ 113 g CO₂e']);
 assert.match(result(),/4.0 abzüglich 3.2.*keine gemessene Veränderung/);
 assert.equal(lines(),12);
 choose('[data-fr-food="agb-20587"]');
 assert.match(result(),/Grüne Linsen.*91 g CO₂e.*15,6 %/s);
 input('frGrams',300);
 assert.equal(amounts()[0],'≈ 182 g CO₂e');
 for(const g of ['','0','-1','0.001','0,09','0.501','-0.1','1e2','5000.01','5001']){
  input('frGrams',g);
  assert($('frError').textContent);
  assert.equal(lines(),0);
 }
 choose('[data-fr-g="150"]');
 choose('[data-fr-food="37935"]'); choose('[data-fr-key="land"]');
 assert.match(result(),/Bodenpunkte.*Nulllinie/s);
 assert.equal($('frChart').querySelectorAll('.frPct').length,0);
 assert.equal($('frChart').querySelectorAll('.frBar i').length,12);
 choose('[data-fr-food="38596"]');
 assert.match(result(),/Laktosespaltung.*ungekühlt.*gekühlt/);
 $('frAll').click();
 const choices=[...$('frHits').querySelectorAll('button')].map(b=>b.dataset.frFood);
 assert.equal(choices.length,66);
 for(const id of ['38285','46106','38240','38681','38683','42704','14','39798','37936','9'])assert(!choices.includes(id));
 for(const id of ['21','22','38324','38178','41493','38763','38957','45117'])assert(choices.includes(id));
 input('frFind','Pfeffer');
 choose('#frHits button');
 choose('.frServing');
 assert.match(result(),/Schwarzer Pfeffer.*0,5 g.*Boden/s);
 choose('[data-fr-key="carbon"]');
 assert.match(result(),/Schwarzer Pfeffer.*0,5 g.*3,73 g CO₂e/s);
 for(const g of ['0.5','0,5','0.50','0,50']){
  input('frGrams',g);
  assert.equal(amounts()[0],'≈ 3,73 g CO₂e');
  assert.match(result(),/0,5 g/);
 }
 input('frGrams','0,25');
 assert.equal(amounts()[0],'≈ 1,86 g CO₂e');
 input('frFind','Seidentofu');
 assert.match($('frHits').textContent,/kein französischer Vergleich.*Wassergehalt.*deutschen Klimawert/);
 assert.equal($('frHits').querySelectorAll('button').length,0);
 input('frFind','gedünstet');
 assert.match($('frHits').textContent,/kein französischer Vergleich.*Ofen/);
 input('frGrams',150);
 input('frFind','Schafmilch');
 assert.equal($('frHits').childElementCount,1);
 choose('#frHits button');
 assert.match(result(),/Feta aus Schafmilch.*Milchart/s);
 assert($('frHits').hidden);
 for(const btn of $('frExplorer').querySelectorAll('[data-fr-key]')){
  btn.click();
  assert.equal(lines(),12);
  assert.doesNotMatch(result()+$('frMethod').textContent,/NaN|undefined|Infinity|µPt|EF-Gesamtwert/);
 }
 choose('[data-fr-key="carbon"]');
 choose('[data-fr-food="38205"]');
 choose('[data-fr-key="water"]');
 input('frFind','Haferdrink');
 choose('#frHits button');
 assert.match(result(),/In 3.2 ergeben.*Ursache der Abweichung ist offen/);
 choose('[data-fr-key="carbon"]');
 choose('[data-fr-food="38205"]');
 $('frCompare').click();
 assert.equal(lines(),6);
}
// Jedes Umweltwerkzeug startet mit eigener Überschrift und direktem Quellenweg.
for(const [part,control] of [['ecoInputs','ecoM0'],['envAxis','ecoAxis'],['chain','chainPick'],['kalender','month'],['tabelle','envTable']]){
 go(paths.umwelt+'#'+part,'umwelt');
 const panel=$('umwelt').querySelector('[data-impact]:not([hidden])');
 assert.equal(panel.dataset.impact,part);
 assert(panel.contains($(control)));
 assert.equal($('umwelt').querySelectorAll('[data-impact]:not([hidden])').length,1);
 assert.equal(guide.querySelector('#trail span').textContent,$('umwelt').querySelector('h1').textContent);
 assert.equal($('umwelt').querySelector('.impactRef').hash,'#kapitel/quellen/klimabeleg');
 check('umwelt');
}
go(paths.gesellschaft+'#budgetInputs','gesellschaft');
assert.equal($('journeyPanel').hidden,true);
assert.equal($('budgetFields').closest('[data-impact]').hidden,false);
go(paths.gesellschaft,'gesellschaft');
assert.equal($('journeyPanel').hidden,false);
assert.equal($('budgetFields').closest('[data-impact]').hidden,true);
for(const slug of ['belag','phasen','belag']){
 go(paths.visualisierungen+'#'+slug,'visualisierungen');
 assert($('vxToggle').hidden);
 assert.equal($('vxToggle').getAttribute('aria-expanded'),'true');
 if(slug==='phasen'){
  assert.equal($('vxFilters').querySelectorAll('select').length,0);
  const impacts=()=>$('vxFilters').querySelectorAll('[data-vpick]');
  assert.equal(impacts().length,7);
  assert.match($('vxResult').textContent,/2\.867 kg CO₂e.*32,6 %.*936 kg CO₂e/s);
  impacts()[1].click();
  assert.match($('vxResult').textContent,/Wasserknappheit/);
  assert.equal(impacts()[1].getAttribute('aria-pressed'),'true');
  const phase=$('vxResult').querySelector('[data-cell="1"]');
  phase.click();
  assert.equal(phase.getAttribute('aria-pressed'),'true');
  assert.equal($('phaseNote1').hidden,false);
  assert.equal($('phaseNote0').hidden,true);
  $('vxReset').click();
 }
 if(slug==='belag'){
  assert.equal($('vxFilters').querySelectorAll('select').length,4);
  $('vxReset').click();
  assert($('vxToggle').hidden);
 }
}
go(paths.budget,'budget');for(let i=0;i<3;i++){input('fxBasket',i);check('fxBill');assert($('fxBill').querySelectorAll('tbody tr').length>5)}
// Mengen und Mischung überstehen auch das Öffnen des Links ohne Verlauf.
for(const [dish,level,grams,foods] of [
 ['curry','ganz',[600],[37935]],['curry','halb',[300,300],[38867,37935]],
 ['curry','bisher',[600],[38867]],['bolognese','halb',[275,112.5],[41981,38236]],
 ['bolognese','ganz',[225],[38236]],['bolognese','bisher',[550],[41981]]
]){
 go('#kapitel/alltag/'+dish+'/'+level,'einstieg');
 const people=guide.getElementById('portions');
 people.value='5';people.dispatchEvent(new w.Event('change'));
 const recipe=guide.querySelector('#moreMeals a:last-child');
 go(recipe.href.slice(root.length),'gerichte');
 assert.equal($('dishPeople').value,'5');
 for(const [i,id] of foods.entries()){
  const row=$('dishList').querySelector('[data-pantry="'+id+'"]').closest('.dishItem');
  assert(row.textContent.includes(String(grams[i]).replace('.',',')+' g'),row.textContent);
 }
 check('dishCash');check('dishPriceLine');check('dishCook');
 assert.equal($('dishDifferences').querySelectorAll('[data-variant]').length,3);
}
go('#kapitel/alltag/brot/halb','einstieg');
const readings=()=>[...guide.querySelectorAll('#chart .eco td .reading')].map(e=>e.textContent);
const show=guide.getElementById('showAmounts');
assert.equal(show.getAttribute('aria-pressed'),'false');
show.click();
assert.deepEqual(readings(),['163,8','101','38,1','18,6','56,9','95,2']);
assert(guide.getElementById('swapFigure').classList.contains('withNumbers'));
show.click();
go(paths.bedarf,'bedarf');
const jump=guide.getElementById('evidenceJump');
assert(!jump.hidden);
jump.click();
assert.equal(d.activeElement,$('bedarf').querySelector('.fxSources'));
jump.click();
assert.equal(guide.activeElement,jump);
// Der Vorrat gehört zur Zutat und gilt in der Einführung, am Regler und im Vollrezept.
go('#kapitel/alltag/curry/halb','einstieg');
const stockBox=()=>guide.querySelector('#ingredients input[data-food="37919"]');
stockBox().click();
const continueRecipe=()=>guide.querySelector('#moreMeals a:last-child').click();
continueRecipe();
const pantryRice=()=>$('dishList').querySelector('[data-pantry="37919"]');
assert(pantryRice().checked);
const usedPrice=$('dishPriceLine').textContent,withoutRice=$('dishCash').textContent;
pantryRice().click();
assert.notEqual($('dishCash').textContent,withoutRice);
assert.equal($('dishPriceLine').textContent,usedPrice);
assert(!stockBox().checked);
go(paths.klein+'#curry','klein');
$('swapBasket').querySelector('[data-food="37919"]').click();
go('#kapitel/alltag/curry/ganz','einstieg');
assert(stockBox().checked);
stockBox().click();
assert(!pantryRice().checked);
guide.querySelector('#moreMeals a:first-child').click();
assert.equal($('swapCount').value,'5');
input('fxBlend',25);count('swapCount',4);
$('klein').querySelector('.pageTry a').click();
assert.equal($('dishPeople').value,'4');
assert.match($('dishList').textContent,/360 g/);
assert.match($('dishList').textContent,/120 g/);
assert.match($('dishSafety').textContent,/70 °C/);
for(const btn of $('dishJumps').querySelectorAll('button')){
 btn.click();assert.equal(d.activeElement.id,btn.dataset.jump);
}
// Rezept, Vorräte und Grafiken benutzen dieselbe Auswahl.
go(paths.gerichte+'#curry','gerichte');
count('dishPick',0);count('dishPeople',5);
assert.match($('dishCook').textContent,/10 Eier/);
assert.match($('dishList').textContent,/550 g/);
assert.match($('dishSafety').textContent,/24 Stunden/);
const beforeCash=$('dishCash').textContent,consumed=$('dishPriceLine').textContent;
$('dishList').querySelector('[data-pantry="38141"]').click();
assert.notEqual($('dishCash').textContent,beforeCash);
assert.equal($('dishPriceLine').textContent,consumed);
for(const el of $('dishList').querySelectorAll('input:not(:checked)'))el.click();
assert.match($('dishCash').textContent,/0,00 €/);
for(const el of $('dishList').querySelectorAll('input:checked'))el.click();
assert.equal($('dishCash').textContent,beforeCash);
count('dishPick',1);
assert.doesNotMatch($('dishCook').textContent,/Eier/);
assert.match($('dishList').textContent,/800 g/);
await Promise.resolve();
$('dishFigures').querySelector('a[href$="#salz"]').click();
assert.equal(current(),'visualisierungen');
assert.equal($('vxFilters').querySelector('[data-v=dish]').value,'2');
assert.equal($('vxFilters').querySelector('[data-v=variant]').value,'1');
assert($('vxToggle').hidden);
// Im veganen Curry getrennt Jodsalz und Tomaten verändern. Der Variantenwechsel beginnt wieder mit dem Rezept.
const pickGraph=(key,value)=>$('vxFilters').querySelector('[data-vpick="'+key+'"][value="'+value+'"]').click();
const saltAmount=()=>d.querySelector('.vxSaltSummary b').textContent;
const saltChange=key=>d.querySelector('[data-vamount="'+key+'"]').click();
assert.equal($('vxFilters').querySelectorAll('select').length,0);
assert.equal($('vxFilters').querySelectorAll('[data-vpick=dish]').length,5);
assert.equal($('vxFilters').querySelectorAll('[data-vpick=variant]').length,3);
assert.equal(saltAmount(),'1,15 g');
assert.match(d.querySelector('[data-vsalt="0"]').textContent,/Jodsalz.*0,57 g/s);
saltChange('zero');assert.equal(saltAmount(),'0,58 g');
assert(d.querySelector('[data-vamount=minus]').disabled);
d.querySelector('[data-vsalt="1"]').click();
assert.match(d.querySelector('[data-vsalt="1"]').textContent,/Tomaten/);
saltChange('minus');assert.equal(saltAmount(),'0,57 g');
saltChange('plus');assert.equal(saltAmount(),'0,58 g');
saltChange('zero');assert.equal(saltAmount(),'0,28 g');
d.querySelector('[data-vsalt="0"]').click();
saltChange('base');assert.equal(saltAmount(),'0,85 g');
pickGraph('variant',0);pickGraph('variant',1);
assert.equal(saltAmount(),'1,15 g');
go(paths.visualisierungen+'#rezeptwechsel','visualisierungen');
$('vxReset').click();
assert.match(d.querySelector('.vxSwapTitle').textContent,/Spaghetti.*Omnivor → Vegan/);
assert.match($('vxResult').textContent,/Omnivor 711 kcal.*Vegan 622 kcal/s);
pickGraph('a',1);
assert.match(d.querySelector('.vxSwapTitle').textContent,/Vegan → Omnivor/);
$('vxReset').click();
for(const slug of ['burger','spaghetti','curry','grill','bowl']){
 go(paths.gerichte+'#'+slug,'gerichte');
 const pictures=[...$('dishTabs').querySelectorAll('a img')];
 assert.equal(new Set(pictures.map(img=>img.src)).size,5);
 for(const img of pictures)assert(img.src.startsWith(root)&&fs.existsSync(img.src.slice(root.length)),img.src);
 assert($('dishTabs').querySelector('[aria-current=page] img').src.endsWith('/'+(slug==='spaghetti'?'bolognese':slug)+'.webp'));
 for(const basis of ['600','portion'])for(let i=0;i<3;i++){
  count('dishBasis',basis);count('dishPick',i);
  if(basis==='600'){
   assert.match($('dishFlow').textContent,/Im Kochbuch gilt die Rezeptportion/);
   assert.equal(w.lastKitchenChoice(),null);
  }
  for(const id of ['dishPriceLine','dishList','dishCash','dishPacks','dishCook','dishDifferences'])check(id);
  assert.equal($('dishCook').children.length,3);
  assert.equal($('dishPacks').querySelectorAll('li').length,$('dishList').children.length);
  assert.equal($('dishDifferences').querySelector('[aria-pressed=true]').dataset.variant,String(i));
  if(basis==='600')assert.match($('dishSummary').textContent,/keine Rangfolge/);
 }
}
count('dishPeople',1);
go(paths.tage,'tage');assert.match($('fxDays').textContent,/Je Tag/);
go(paths.budget,'budget');input('fxLimit','50.82');input('fxBasket',1);assert.match($('fxCash').textContent,/Genau im Budget/);
input('fxPersons','0');assert.match($('fxBill').textContent,/prüfen/);input('fxPersons',1);
go(paths.beratung,'beratung');
// Die sieben Praxishinweise bleiben samt ihren Zielen ohne Umschalten erreichbar.
const openAnswers=$('foodQuestions');
const examples=[...openAnswers.querySelectorAll('article.kitchenQuestion a')].map(a=>a.href);
for(const p of ['vergleichen-grafiken.html#salz','grundlagen.html','abnehmen.html#getraenk','abnehmen-gewicht-halten.html','abnehmen.html#volumen','abnehmen-muskelerhalt.html','alltag-kleine-veraenderungen.html']){
 assert.ok(examples.includes(root+p),'Küchenbeispiel fehlt '+p);
}
for(const word of ['Blutdruck','LDL-Cholesterin','Typ-2-Diabetes','Fettleber','Sättigung','Krafttraining','Sojagranulat']){
 assert.ok(openAnswers.textContent.includes(word),word);
}
go(paths.produktfragen,'produktfragen');
const productCards=checkGuide(d,'produktfragen','produktIndex',15);
assert.equal(new Set(productCards.map(a=>a.querySelector('.atlasLink').hash)).size,15);
for(const [target,key,result] of [
 ['fischoel','fish',/180 \+ 120 = 300 mg/],['magnesium-depot','depot',/400 mg/],
 ['b6-doppelt','fish+depot',/6 \+ 5 = 11 mg/],['vitamin-d','d',/25 µg.*1\.000 I\.E\./]
]){
 const link=d.querySelector('#productQuestions a[href$="#'+target+'"]');
 assert(link,target);
 link.click();
 assert.equal(d.querySelector('#etikettenTool [data-packs][aria-pressed=true]').dataset.packs,key);
 assert.match($('etPackReading').textContent.replaceAll('\u00a0',' '),result);
 go(paths.produktfragen,'produktfragen');
}
for(const [id,index,count] of [['beratung','kitchenIndex',12],['produktfragen','produktIndex',15]]){
 const reading=new JSDOM(read(paths[id]),{url:root+paths[id]}).window;
 checkGuide(reading.document,id,index,count);
 assert.equal(reading.document.querySelector('#foodSubject'),null);
 assert.doesNotMatch(reading.document.body.textContent,/Gesprächskarte|Für das nächste Gespräch/);
 reading.close();
}
go(paths.bedarf,'bedarf');assert.match($('fxProtein').textContent,/56 g/);
const proteinValues=()=>Array.from($('fxProtein').querySelectorAll('.prLine b:last-child'),el=>el.textContent);
assert.deepEqual(proteinValues(),['56 g','58 g','84–112 g']);
assert.deepEqual(['fxAge','fxHeight','fxMass','fxSex','fxActivity'].map(k=>$(k).value),['40','175','70','0','0']);
assert.equal($('prCompareTitle').textContent,'Empfehlungen aus Deutschland, Europa und USA vergleichen');
assert(!$('prCompareTitle').closest('details,[hidden]'));
assert.match($('fxProtein').querySelector('.prPreferred').textContent,/USA.*84–112 g/);
assert.match($('fxProtein').querySelector('.prOpinion').textContent,/persönliche Orientierung/);
const checkEnergy=(pal,kcal)=>{
 assert.equal($('prPal').textContent,'PAL '+pal);
 assert.equal($('prDaily').textContent,'ca. '+kcal+' kcal');
 assert.deepEqual(proteinValues(),['56 g','58 g','84–112 g']);
};
checkEnergy('1,4','2.320');
input('fxSex',1);checkEnergy('1,4','1.980');
input('fxActivity',2);checkEnergy('1,8','2.550');
$('fxTraining').click();checkEnergy('1,8','2.550');
assert.match($('fxProtein').textContent,/84–140 g/);
input('fxActivity',3);checkEnergy('2,1','2.970');
input('fxSex',0);checkEnergy('2,1','3.480');
input('fxActivity',0);$('fxTraining').click();checkEnergy('1,4','2.320');
assert.equal($('bedarf').querySelectorAll('.fxSources h3').length,5);
const independent=$('prExample').textContent;
assert.match($('prExample').closest('article').textContent,/Deine Angaben oben fließen nicht ein/);
input('fxMass',75);
assert.match($('fxProtein').textContent,/60 g/);
assert.equal($('prExample').textContent,independent);
input('fxMass',70);
assert.match($('prExample').textContent,/75 g/);input('proteinEnergyRange',2400);assert.match($('prExample').textContent,/90 g/);
assert.match($('bedarf').querySelector('.prSwap').textContent,/6,4 g/);
go(paths.ersatz+'#hack','ersatz');assert.equal($('fxReplace').value,'4');
assert.match($('fxNutrients').textContent,/Eisenform/);
assert.match($('fxNutrients').textContent,/3,41/);assert.match($('fxNutrients').textContent,/2,22/);
go(paths.ersatz+'#drinks','ersatz');assert.equal($('fxReplace').value,'8');assert.match($('fxNutrients').textContent,/Hafer/);
go(paths.bedarf,'bedarf');
input('fxHeight',180);input('fxMass',80);assert.deepEqual(proteinValues(),['64 g','66 g','96–128 g']);
assert($('prSpecialGoal').hidden);
$('fxTraining').click();assert.match($('fxProtein').textContent,/96–160 g/);
$('fxTraining').click();input('fxGoal',0);input('fxMass',90);assert.equal(proteinValues().length,0);
input('fxMass',70);input('fxHeight',175);
$('fxRisk').checked=true;input('fxRisk');assert.equal(proteinValues().length,0);assert(!$('prDaily'));
$('fxRisk').checked=false;input('fxRisk');
input('fxAge',65);assert.match($('fxProtein').textContent,/70 g/);
input('fxAge',40);input('fxHeight',170);input('fxMass',110);input('fxGoal',3);assert.match($('fxProtein').textContent,/82–123 g/);
$('fxRisk').checked=true;input('fxRisk');assert.doesNotMatch($('fxProtein').textContent,/123 g/);
go(paths.abnehmen,'abnehmen');$('wdManual').click();input('wdOwn',200);assert.match($('weightEstimate').textContent,/4,2 kg/);assert.match($('weightEstimate').textContent,/7,9 kg/);assert.match($('wdTotals').textContent,/9,5/);
$('wdUseBread').checked=true;$('wdAuto').click();$('fxWeek').value='1';$('fxWeek').onchange();assert.match($('wdDaily').textContent,/34 kcal/);
$('wdFactor').value='0';$('wdFactor').onchange();assert.doesNotMatch($('wdTotals').textContent,/ kg/);
// Dieselben Eingaben gelten in der Einzelansicht und in der bearbeitbaren Wochenbilanz.
go(paths.abnehmen+'#getraenk','abnehmen');
for(const [drink,ml,kcal] of [['mateZero',500,'5'],['colaZero',330,'0,66'],['cola',330,'139'],['mate',500,'100']]){
 const card=d.querySelector('[data-wd-drink="'+drink+'"]');
 card.click();assert.equal(card.getAttribute('aria-pressed'),'true');
 assert.equal(+$('wdMl').value,ml);
 assert.equal($('wdOutput').querySelector('strong').textContent,kcal+' kcal weniger pro Tag');
 assert($('wdDrinkSource').querySelector('a[href^="https:"]'));
}
d.querySelector('[data-wd-ml="330"]').click();
assert.match($('wdOutput').textContent,/66 kcal weniger pro Tag/);
$('wdDrinkModel').click();
assert.equal(w.location.hash,'#fxCurve');assert.equal(+$('modelInput').value,66);
go(paths.abnehmen+'#beispiele','abnehmen');
d.querySelector('[data-wd-example="2"]').click();
assert.equal(w.location.hash,'#bilanz');
assert.equal($('wdDrink').value,'coffee');assert.equal(+$('wdMl').value,200);
assert.match($('wdWeekly').textContent,/924 kcal weniger/);
assert.equal($('wdUseBread').checked,false);
$('wdUseDrink').click();$('wdUseBread').click();
input('wdSwap',30);assert.match($('wdWeekly').textContent,/359 kcal weniger/);
$('wdUseBread').click();
assert($('wdToModel').disabled);
d.querySelector('#abnehmen .healthLinks a[href$="#faser"]').click();
assert.equal(w.location.hash,'#faser');
assert.equal(d.querySelectorAll('[data-fiber-pair]').length,11);
assert.equal($('wdMeals').querySelectorAll('button svg').length,3);
d.querySelector('[data-fiber-pair="1"]').click();
d.querySelector('#wdFiberSize [data-scale="2"]').click();
assert.match($('wdQuality').textContent,/8,7 g mehr Ballaststoffe.*6 kcal mehr/);
d.querySelector('#abnehmen .healthLinks button').click();
assert.equal(w.location.hash,'#bilanz');
assert(!$('wdEditFiber').hidden&&$('wdToModel').disabled);
assert.equal($('wdFiberAmount').value,'1.5');
assert.match($('wdFiberLabel').textContent,/112,5 g Reis/);
assert.match($('wdWeekly').textContent,/39 kcal mehr/); // 7 × 5,625 kcal, erst am Ende runden.
count('wdFiberAmount','0.5');
assert.match($('wdWeekly').textContent,/13 kcal mehr/);
go(paths.abnehmen+'#faser','abnehmen');
assert.match($('wdPairInfo').textContent,/37,5 g/);
go(paths.abnehmen+'#bilanz','abnehmen');
count('wdFiberPick',0);
assert.equal($('wdPairScale').value,'1');
assert.match($('wdWeekly').textContent,/18 kcal mehr/);
// Jede Auswahl nutzt die tatsächlich neue Portion, bei Teiltausch auch die Restmenge.
$('wdUseFiber').click();
$('wdUseSnack').click();
const option=(category,i)=>$('wd'+category+'Options').querySelector('[data-option="'+i+'"]').click();
count('wdSnackDays','3');
for(const [i,n] of [[0,164],[1,151],[2,150],[3,216],[4,82]]){
 option('Snack',i);
 assert.equal($('wdWeekly').textContent,n+' kcal weniger');
 assert($('wdSnackSources').querySelector('a[href^="https:"]'));
}
option('Snack',3);
$('wdUseSide').click();
count('wdSideDays','2');
assert.equal($('wdWeekly').textContent,'357 kcal weniger');
assert.equal($('wdBreakdown').children.length,2);
option('Side',1);
assert.equal($('wdWeekly').textContent,'322 kcal weniger');
input('wdSideG1',75);
assert.equal($('wdWeekly').textContent,'144 kcal weniger');
input('wdSideG1','');
assert.match($('wdWeekly').textContent,/prüfen/);
assert($('wdToModel').disabled);
input('wdSideG1',50);
$('wdManual').click();
assert($('wdBreakdown').hidden);
$('wdAuto').click();
assert.equal($('wdWeekly').textContent,'322 kcal weniger');
$('wdUseSnack').click();
$('wdUseSide').click();
assert.equal($('wdWeekly').textContent,'Wähle mindestens eine Änderung');
d.querySelector('#abnehmen .healthLinks a[href$="#volumen"]').click();
assert.equal(w.location.hash,'#volumen');
assert(d.querySelector('#abnehmen .healthLinks a[href$="#bilanz"]'));
// Schwerpunkte sind direkt erreichbar. Maßgeblich sind nur die aktiven Kriterien.
go(paths.start,'start');
const selectedProfile=()=>$('profiles').querySelector('[aria-pressed=true]')?.textContent;
const pickProfile=name=>[...$('profiles').children].find(b=>b.textContent===name).click();
assert.equal(selectedProfile(),'Balance');
assert.match($('focusHint').textContent,/meine Voreinstellung/);
assert.equal(d.querySelector('#start #ownLimits, #start #choiceMode, #start #byLimits, #start #byWeights'),null);
assert.doesNotMatch($('start').textContent,/Eigene Ziele/);
assert.match($('winners').querySelector('.nameBtn').textContent,/Tempeh/);
$('direct').click();
assert.match($('noRating').textContent,/Nur Näherung/);
pickProfile('Protein + Klima');
count('diet','all');
assert.match($('winners').querySelector('.nameBtn').textContent,/Seitan/);
count('diet','veg');
assert.match($('winners').querySelector('.nameBtn').textContent,/Tempeh/);
$('direct').click();
count('role','brot');
assert.match($('noRating').querySelector('[data-portion-id="43318"]').textContent,/Hummus.*1,8 g.*offen.*Klima fehlt/s);
pickProfile('Preis');
assert.equal($('noRating').textContent,'');
input('w0',3);
assert.equal(selectedProfile(),undefined);
count('role','haupt');
pickProfile('Balance');
assert.equal(selectedProfile(),'Balance');
go(paths.start+'#plotAxis','start');
for(const option of $('scatterAxis').options){
 $('scatterAxis').value=option.value;
 $('scatterAxis').dispatchEvent(new w.Event('change',{bubbles:true}));
 assert.match($('plotHint').textContent,/mehr Eiweiß/);
 check('plotHint');
}
// Jeweils dieselbe Auswahl in der kurzen und der vollständigen Darstellung.
for(const a of standalone){
 const url=new URL(a.getAttribute('href'),root);
 go(paths.visualisierungen+url.hash,'visualisierungen');
 const principle=$('vxHint').firstChild;
 assert.equal(principle.nodeType,w.Node.TEXT_NODE,url.hash);
 assert.match(principle.textContent,/[.?]$/,url.hash);
 assert($('vxHint').querySelector('.vxBasis').textContent.trim(),url.hash);
 assert($('vxHint').compareDocumentPosition($('vxLead')) & w.Node.DOCUMENT_POSITION_FOLLOWING);
 assert($('vxLead').textContent.trim(),url.hash);
 assert($('vxMore').querySelector('a[href]'),url.hash);
 check('vxHint');check('vxLead');
}
go(paths.visualisierungen+'?von=umwelt%2Fwasser#belag','visualisierungen');
assert.match($('vxLead').textContent,/Gouda/);
assert.match($('vxLead').textContent,/Hummus.*weniger.*Wasserknappheit.*höher/);
const modelHeader=()=>$('vxResult').querySelector('.modelBasis').textContent;
assert.match(modelHeader(),/Je 30 g Belag.*AGRIBALYSE/s);
assert.match($('vxResult').querySelector('summary').textContent,/Deutschland.*ohne Wert für Hummus/);
assert.match($('vxResult').textContent,/Zuordnung im deutschen Modell fehlt/);
const basisSelect=$('vxFilters').querySelector('[data-v="unit"]');
basisSelect.value='protein';basisSelect.dispatchEvent(new w.Event('change',{bubbles:true}));
assert.match(modelHeader(),/Je 6,7 g Eiweiß.*114,3 g Hummus/s);
const equalWeight=$('vxFilters').querySelector('[data-v="unit"]');
equalWeight.value='mass';equalWeight.dispatchEvent(new w.Event('change',{bubbles:true}));
const beforeLead=$('vxLead').textContent;
const mass=$('vxFilters').querySelector('[data-v="m"]');
mass.value='50';mass.dispatchEvent(new w.Event('change',{bubbles:true}));
assert.notEqual($('vxLead').textContent,beforeLead);
$('toGraph').click();assert.equal(d.activeElement.id,'vxResult');
go(paths.portionen,'portionen');
count('pfMass',120);
for(const tab of ['pfAll','pfEnvironment']){
 $(tab).click();
 const columns=()=>$('pfMatrix').querySelectorAll('tr:first-child th[scope="col"]').length;
 assert.equal(columns(),6);
 const old=$('pfDelta').textContent;
 $('pfMore').click();assert.equal(columns(),3);
 assert.equal($('pfDelta').textContent,old);
 $('pfMore').click();assert.equal(columns(),6);
}
go(paths.gesundheit,'gesundheit');
$('healthView').querySelector('a[href$="#vit"]').click();
assert.equal(d.activeElement.textContent,'Vitamine');
assert.equal($('nutrientTable').querySelectorAll('table').length,6);
assert.equal($('hJumps').querySelectorAll('[data-block]').length,6);
assert.equal($('nutrientTable').querySelectorAll('[data-filters]').length,6);
go(paths.ernaehrung+'#heat','ernaehrung');
// Der alte #heat-Link öffnet denselben Vergleich. Auch bei einer vorigen Auswahl zeigt er alle Werte.
const columnsOf=el=>[...el.querySelectorAll('th[data-nutrient]')].map(h=>h.dataset.nutrient);
const overview=['kh','p','fat','e','b','s'];
const heatButton=$('hComplete');
assert.equal($('hSet').value,'base');
assert.equal(heatButton.textContent,'Reduzierte Übersicht');
assert.equal(heatButton.getAttribute('aria-expanded'),'true');
assert.equal($('nutrientTable').querySelectorAll('table').length,6);
heatButton.click();
assert.deepEqual(columnsOf($('nutrientTable')),overview);
assert.equal(heatButton.textContent,'Alles anzeigen');
const rowKeys=table=>[...table.querySelectorAll('tbody [data-info]')].map(b=>b.dataset.info);
const rowIds=rowKeys($('nutrientTable'));
assert(rowIds.length>1);
heatButton.click();assert.equal(heatButton.getAttribute('aria-expanded'),'true');
const blocks=[...$('nutrientTable').querySelectorAll('table')];
assert.equal($('nutrientTable').querySelectorAll('.nutrientContext a').length,2);
assert.match($('nutrientTable').textContent,/mehr aufnimmst/);
assert.equal(blocks.length,6);
assert.deepEqual(columnsOf(blocks[0]),overview);
for(const block of blocks)assert.deepEqual(rowKeys(block),rowIds);
const complete=columnsOf($('nutrientTable'));
assert.equal(new Set(complete).size,complete.length);
for(const k of ['kh','p','fat','e','f','s','sugar','b','fe','b12','c','water','cost'])assert(complete.includes(k),k);
heatButton.click();
count('hSet','minerals');assert.match($('heatKey').textContent,/mehr aufnimmst/);
count('hSet','vit');assert.match($('heatExample').textContent,/Vitamin/);
assert.equal($('heatKey').querySelector('.nutrientContext'),null);
assert.equal(heatButton.getAttribute('aria-expanded'),'false');
assert.deepEqual(columnsOf($('nutrientTable')),['vitc','b2','fol','b12','vd']);
heatButton.click();heatButton.click();
assert.deepEqual(columnsOf($('nutrientTable')),['vitc','b2','fol','b12','vd']);
count('hSet','cardio');assert.deepEqual(columnsOf($('nutrientTable')),['s','f','b','ala','fat','chol','sugar']);
count('hSet','energy');assert.deepEqual(columnsOf($('nutrientTable')),['p','kh','sugar','fat','b','e']);
go(paths.atlas+'#abschnitt-preise','atlas');
assert.equal($('scope').value,'price');
go(paths.atlas,'atlas');
assert.equal($('scope').value,'all');
const atlasKeys=[...$('head').querySelectorAll('[data-sort]')].map(b=>b.dataset.sort);
assert.equal(atlasKeys.length,56);
assert.match($('hits').textContent,/25 passend, 40 angenähert, 54 offen/);
count('climate','proxy');assert.match($('hits').textContent,/^40 von/);
count('climate','strict');assert.match($('hits').textContent,/^25 von/);
count('climate','none');assert.match($('hits').textContent,/^54 von/);
count('climate','');d.querySelector('#views [data-view="bars"]').click();
count('rank','cm');assert.equal($('unlistedBars').querySelectorAll('[data-info]').length,54);
count('rank','p');assert.equal($('unlistedBars').textContent,'');
d.querySelector('#views [data-view="table"]').click();
assert.equal($('atlasContext').querySelectorAll('a').length,2);
assert.match($('atlasContext').textContent,/Verdaulichkeit/);
assert.deepEqual(atlasKeys.slice(1,7),overview);
assert(!d.querySelector('#atlas .moreValues'));
go(paths.umwelt+'#tabelle','umwelt');
assert.deepEqual(columnsOf($('envTable')),['c','water','land','prim','rock']);
assert(!d.querySelector('#allEco .moreValues'));
go(paths.klein+'#curry','klein');
assert.equal($('fxMix').querySelector('[data-values]').getAttribute('aria-expanded'),'true');
$('fxMix').querySelector('[data-values]').click();
input('fxBlend',25);
assert.equal($('fxMix').querySelector('[data-values]').getAttribute('aria-expanded'),'false');
assert.equal($('mixValues').children.length,7);
go(paths.teller,'teller');
d.querySelector('[data-meal="brot"]').click();
assert.match($('mealTotal').textContent,/g Eiweiß/);
$('toMeal').click();assert.equal(d.activeElement.id,'sum');
input('fxQuery','Tankstelle');assert.match($('fxMatches').textContent,/Alltag/);
w.close();
// Ein frischer Einstieg vermeidet, dass frühere Eingaben die Beispielfragen ändern.
const firstVisit=openSite(root+'#kapitel/themen');
const doc=firstVisit.document,nav=doc.getElementById('orientation').shadowRoot;
const targets=[...nav.querySelectorAll('#directory [data-entry]')];
assert.deepEqual(new Set(targets.map(routeKey)),topics); // Auch Mehrfachzuordnungen prüfen.
for(const a of targets){
 const label=a.firstChild.textContent.trim();
 assert.equal(a.search,'',a.href);
 // Eine Seite kann in mehreren Themen verlinkt sein. Der Pfad bleibt
 // am Hauptort, außer ein Link öffnet eine eigene fachliche Voreinstellung.
 const topic=a.dataset.from?'#kapitel/'+a.dataset.from:null;
 firstVisit.history.replaceState({originTopic:a.dataset.from},'',a.href);
 firstVisit.dispatchEvent(new firstVisit.PopStateEvent('popstate'));
 checkInternalLinks(doc);
 const onGuide=doc.body.classList.contains('onGuide');
 const page=onGuide?nav.querySelector('article:not([hidden])'):doc.querySelector('main>section:not([hidden])');
 const headings=[...page.querySelectorAll('h1,h2,h3')].filter(el=>!el.closest('[hidden]'));
 assert(headings.some(el=>el.textContent.trim()===label),label+' · '+a.href);
 if(onGuide)continue;
 assert.equal(nav.querySelector('#trail span').textContent,label,a.href);
 if(a.pathname.endsWith(paths.kochbuch))assert.equal(nav.querySelector('#trail a:last-of-type').href,root,a.href);
 else if(a.pathname.endsWith(paths.tagesplanung))assert.equal(nav.querySelector('#trail a:last-of-type').href,root+paths.kochbuch,a.href);
 else if(a.pathname.endsWith(paths.beratung)||a.pathname.endsWith(paths.produktfragen)||a.hash==='#wissen'){
  assert.equal(nav.querySelector('#trail a').hash,'#kapitel/wissen');
  assert.equal(nav.querySelector('#trail a:last-of-type').hash,'#kapitel/wissen/alltagsfragen');
 }
 else if(a.pathname.endsWith(paths.abnehmen)&&['#volumen','#getraenk','#brotzeit'].includes(a.hash)){
  const trail=[...nav.querySelectorAll('#trail a')];
  assert.equal(trail.at(-2).hash,topic,a.href);
  assert.equal(trail.at(-1).pathname,a.pathname,a.href);
  assert.equal(trail.at(-1).hash,'#bilanz',a.href);
 }else if(a.pathname.endsWith(paths.start)&&a.hash==='#plotAxis'){
  const trail=[...nav.querySelectorAll('#trail a')];
  assert.equal(trail.at(-2).hash,topic,a.href);
  assert.equal(trail.at(-1).pathname,a.pathname,a.href);
  assert.equal(trail.at(-1).hash,'',a.href);
 }else if(a.pathname.endsWith(paths.etikett)){
  assert.equal(topic,'#kapitel/alltag/packung');
  assert.equal(nav.querySelector('#trail a:last-of-type').hash,'#kapitel/alltag');
 }else if(topic)assert.equal(nav.querySelector('#trail a:last-of-type').hash,topic,a.href);
}
firstVisit.close();
// Echte Verlaufseinträge statt direkter Hashwechsel. Auch zwei Besuche
// in derselben Ansicht müssen unabhängig voneinander erhalten bleiben.
{
 const visit=openSite(root+paths.ersatz+'#drinks'),doc=visit.document;
 const by=id=>doc.getElementById(id),one=selector=>doc.querySelector(selector);
 const jump=by('orientation').shadowRoot.getElementById('evidenceJump');
 const enter=path=>{
  const a=doc.createElement('a');
  a.href=root+path;doc.body.append(a);a.click();a.remove();
 };
 const change=(selector,value,type='change')=>{
  const el=one(selector);
  el.value=value;
  el.dispatchEvent(new visit.Event(type,{bubbles:true}));
 };
 const fields=(...ids)=>ids.map(id=>by(id).value);
 const travel=direction=>new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(new Error('Kein popstate für '+direction)),2000);
  visit.addEventListener('popstate',()=>{clearTimeout(timer);resolve()},{once:true});
  visit.history[direction]();
 });
 change('#fxReplace',1,'input');change('#fxEqual',150,'input');
 one('#fxNutrients [data-values]').click();jump.click();
 one('#ersatz .fxSources a[href*="quellen.html"]').click();
 assert(!by('quellen').hidden);
 await travel('back');
 assert.deepEqual(fields('fxReplace','fxEqual'),['1','150']);
 assert.equal(by('fxAmount').textContent,'300 g');
 assert.equal(one('#fxNutrients [data-values]').getAttribute('aria-expanded'),'false');
 assert.match(jump.textContent,/Zum Text/);
 assert(!('form' in visit.history.state));
 enter(paths.portionen);
 change('#pfMass',180);change('#portionFirst',38867);change('#pfTo',37935);
 by('pfEnvironment').click();one('#pfMatrix [data-pfsort=water]').click();
 const sortBefore=by('pfStatus').textContent;
 change('#pfGroup','brot');change('#pfMass',50);change('#portionFirst',38277);change('#pfTo',43318);
 by('pfAll').click();
 const portions=()=>fields('pfGroup','pfMass','portionFirst','pfTo');
 await travel('back');
 assert.deepEqual(portions(),['haupt','180','38867','37935']);
 assert.equal(by('pfStatus').textContent,sortBefore);
 assert.equal(by('pfEnvironment').getAttribute('aria-pressed'),'true');
 await travel('forward');
 assert.deepEqual(portions(),['brot','50','38277','43318']);
 one('#portionen [data-basis=vergleich]').click();
 assert.deepEqual(fields('pick0','pick1','target'),['38277','43318','19']);
 assert.equal(by('compareResult').children.length,2);
 by('lineToggle2').click();
 assert.equal(by('compareResult').children.length,3);
 by('lineToggle2').click();
 assert.equal(by('compareResult').children.length,2);
 await travel('back');
 one('#portionen [data-basis=tausch]').click();
 assert.deepEqual(fields('swapSel0','swapM0','swapSel1','swapM1'),['38277','50','43318','50']);
 change('#swapM1',75,'input');
 one('#tausch [data-basis=vergleich]').click();
 one('#vergleich [data-basis=portionen]').click();
 assert.deepEqual(portions(),['brot','50','38277','43318']);
 one('#portionen [data-basis=tausch]').click();
 assert.deepEqual(fields('swapM0','swapM1'),['50','75']);
 enter(paths.portionen+'#pfFrom');
 assert.equal(visit.location.hash,'');
 enter(paths.visualisierungen+'#proteinmix');
 assert.equal(by('vxToggle').getAttribute('aria-expanded'),'true');
 change('#vxFilters [data-v=first]',37919);change('#vxFilters [data-v=x]',70,'input');
 assert.equal(by('vxContinue').href,one('#vxMore a[href*="proteinqualitaet"]').href);
 by('vxContinue').click();
 const mix=()=>fields('aaSel0','aaM0','aaSel1','aaM1');
 assert.deepEqual(mix(),['37919','70','38575','30']);
 change('#aaM0',83,'input');
 const summary=one('#mix .selectedResult');
 assert(!summary.hidden);assert.match(summary.textContent,/83 g.*trocken.*30 g.*trocken/);
 summary.click();assert.equal(doc.activeElement.id,'aaResult');
 await travel('back');
 assert.equal(by('vxToggle').getAttribute('aria-expanded'),'true');
 assert.equal(one('#vxFilters [data-v=x]').value,'70');
 await travel('forward');
 assert.deepEqual(mix(),['37919','83','38575','30']);
 await travel('back');
 by('vxContinue').click();
 assert.deepEqual(mix(),['37919','70','38575','30']);
 enter(paths.visualisierungen+'#umweltwert');
 assert.equal(by('vxToggle').getAttribute('aria-expanded'),'true');
 change('#vxFilters [data-v=m]',100);
 by('detail').showModal??=function(){this.open=true};
 by('detail').close??=function(){this.open=false};
 one('#vxResult [data-vfood="40199"]').click();
 assert.match(one('#detail .detailClimate').textContent,/100 g.*AGRIBALYSE 4.0.*182,5 g CO₂e.*ifeu.*≈ 250 g CO₂e/s);
 const deep=new URL(one('#detail [data-fr-jump]').href);
 assert.match(deep.hash,/chain;modell=40199&gramm=100&wirkung=carbon/);
 one('#content [data-close]').click();
 assert.equal(one('#vxFilters [data-v=m]').value,'100');
 by('vxContinue').click();
 assert.deepEqual(portions(),['haupt','100','37935','40199']);
 assert.equal(by('pfEnvironment').getAttribute('aria-pressed'),'true');
 enter(paths.vergleich+'?paar=37935,40199');
 one('#compareResult [data-info="40199"]').click();
 assert.match(one('#detail .detailClimate').textContent,/ifeu.*Deutschland.*AGRIBALYSE.*Frankreich/s);
 one('#content [data-close]').click();
 enter(paths.mix+'?mischung=37919,100,38575,0');
 assert.deepEqual(mix(),['37919','100','38575','0']);
 // Auswahl und Mengen beim Wechsel zwischen Grafik, Tabelle und Rechner behalten.
 change('#aaM0',83,'input');change('#aaM1',70,'input');
 by('aaChartLink').click();
 assert.equal(one('#vxFilters [data-v=x]').max,'153');
 change('#vxFilters [data-v=x]',65,'input');by('vxContinue').click();
 assert.deepEqual(mix(),['37919','65','38575','88']);
 for(const [from,to] of [['preis-protein','proteinpreis'],['proteinrang','aminosaeuren']]){
  enter(paths.visualisierungen+'#'+from);
  change('#vxFilters [data-v=group]','brot');one('#chartWays a:not([aria-current])').click();
  assert.equal(visit.location.search,'');
  assert.equal(visit.location.hash.split(';')[0],'#'+to);
  assert.equal(one('#vxFilters [data-v=group]').value,'brot');
 }
 enter(paths.umwelt+'#ecoInputs');change('#ecoM0',175,'input');
 one('#ecoViews a[href$="tabelle"]').click();
 assert.equal(doc.querySelectorAll('#envTable .ecoMarked').length,2);
 assert.match(one('#envTable tbody tr').textContent,/175 g/);
 one('#ecoViews a[href$="ecoInputs"]').click();
 assert.equal(by('ecoM0').value,'175');
 enter(paths.einkauf);one('#einkauf a[href$="eigene"]').click();
 assert(!by('etCustom').hidden);
 change('#etAmount',125,'input');
 change('#etPackages [data-pack=price]','2,30','input');
 change('#etPackages [data-pack=size]',500,'input');
 assert.match(one('#etPackages output').textContent,/4,60.*kg.*0,58.*125 g/);
 change('#etCustomUnit','ml');
 assert.equal(one('#etPackages output').textContent,'');
 change('#etCustomUnit','g');
 assert.match(one('#etPackages output').textContent,/4,60.*kg/);

 // Ein neuer Besuch beginnt mit allen Werten. Zurück stellt dagegen die frühere Wertgruppe und alle Tabellen wieder her.
 enter(paths.ernaehrung);
 by('hComplete').click();change('#hSet','vit');by('hComplete').click();
 assert.equal(by('hComplete').getAttribute('aria-expanded'),'true');
 enter(paths.atlas);enter(paths.ernaehrung);
 assert.deepEqual(fields('hSet'),['base']);
 assert.equal(by('hComplete').getAttribute('aria-expanded'),'true');
 await travel('back');await travel('back');
 assert.deepEqual(fields('hSet'),['vit']);
 assert.equal(by('hComplete').getAttribute('aria-expanded'),'true');
 assert.equal(by('nutrientTable').querySelectorAll('table').length,6);
 visit.close();
 const invalid=openSite(root+paths.mix+'?mischung=99999,70,38575,30');
 assert(invalid.document.querySelector('#mix .selectedResult').hidden);
 assert.deepEqual(['aaM0','aaM1'].map(id=>invalid.document.getElementById(id).value),['55','70']);
 invalid.close();
}

if(errors.length)throw errors[0];
console.log('OK · '+Object.keys(paths).length+' Seiten, Foodie für Kinder und Jugendliche, '+recipeURLs.length+' eigene Rezeptadressen, 17 Themenzweige und ein direkter Praxistipp, '+targets.length+' Themenlinks mit passender Überschrift, interne Links, alte Adressen, Startseite, Themensuche, Einkaufslisten, 216 Filterkombinationen, 84 Tauschstufen, 64 Tagespaare, 12 Küchenfragen mit 7 Praxishinweisen, 15 Produktfragen mit Atlas-Links, Rechner, Verlauf, Modellangaben und Übergaben.');
}
run().catch(error=>{console.error(error);process.exitCode=1});
