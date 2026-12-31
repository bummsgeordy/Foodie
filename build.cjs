// npm ci && npm run build
const fs=require('node:fs'),path=require('node:path'),{JSDOM}=require('jsdom'),qr=require('qrcode'),crypto=require('node:crypto');
const paths=require('./wege.json');
const recipePaths=require('./src/kueche/adressen.json');
process.chdir(__dirname);
const read=p=>fs.readFileSync(p,'utf8'),put=(p,s)=>fs.writeFileSync(p,s);
const domain=read('CNAME').trim();
if(!/^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(domain))throw Error('Ungültige Domain in CNAME');
const base=new URL(process.env.FOODIE_URL||'https://'+domain+'/');
if(!['http:','https:'].includes(base.protocol)||base.username||base.password||base.search||base.hash)throw Error('Ungültige FOODIE_URL');
if(!base.pathname.endsWith('/'))base.pathname+='/';
const publicURL=base.href;
const kitchen=require('./src/kueche/build.cjs'),labelTool=require('./src/etikett/build.cjs');
const recipeAssets=kitchen.recipes.flatMap(r=>[r.photo.file,r.photo.preview,...Object.values(r.photos).map(p=>p.file)].map(file=>recipePaths[r.id]+file));
const materia=require('./src/materia/daten.cjs');
const raw=labelTool.withDrinks(materia.anwenden(read('foodie.in'))).replace('<!-- Vertiefung -->',()=>read('src/vertiefung.in')).replace('<!-- Tagesplanung -->',()=>read('orientierung/planung.in')).replace('<!-- Kochbuch -->',()=>kitchen.html).replace('<!-- Etikett -->',()=>labelTool.html);
const answers=['einstieg','vergleich','grafiken','gesundheit'];
const answerFiles=ext=>answers.map(name=>read('src/antwort/'+name+'.'+ext)).join('\n');
// Die Buchzeichen von engert.me sind Teil der statischen Seite und
// der App. Auch offline und in Rezept-Unterordnern ist kein Abruf nötig.
const withBooks=markup=>markup.replace(/@@BOOK_(foodie|engert|atlas|materia)/g,(_,name)=>read('src/zeichen/'+name+'.svg').trim());
const css=[...raw.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(x=>x[1]).join('\n')+read('neu.css')+read('src/materia/weg.css')+read('orientierung/werkzeuge.css')+kitchen.css+read('src/kueche/parallel.css')+labelTool.css+read('src/bedarf.css')+read('src/portionen/ansicht.css')+read('src/woche/woche.css')+read('src/vertiefung.css')+read('src/app/reading.css')+'\n'+answerFiles('css')+read('src/auswahl.css')+read('src/tagesplanung.css')+read('orientierung/fuss.css')+read('orientierung/fachseiten.css');
const shell=withBooks(raw.split('<body>')[1].split('<script>')[0]);
let script=[...raw.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]).join('\n;\n')
 .replace('/* Umweltwege */',()=>read('src/materia/weg.js'))
 .replace('/* Erweiterungen */',()=>'startupPhase=4;\n'+read('src/qualitaet.js')+'\n'+read('src/profil-speicher.js')+'\n'+withBooks(read('erweiterung.js')))
 .replace("location.href.split('#')[0]+(location.hash||'#einstieg')","shareURL()")
 .replace("window.addEventListener('hashchange',route);","") // popstate und hashchange würden doppelt zeichnen
 .replaceAll("location.hash","foodLocation.hash")
 .replace("history.replaceState(null,'','#preise')","rememberURL(pageState(),urlOf('#preise'))")
 .replace("if(link.hash===hash)","if(hashOf(link)===hash)")
 .replace("function route(){","function route(){\n updateAddress();")
 .replace("return 'bilder/'","return homeURL.href+'bilder/'")
 .replace("src='portionen-'","src=homeURL.href+'portionen-'")
 .replace('src="brotzeit.webp"', 'src="${homeURL.href}brotzeit.webp"')
 .replace('src="qr-', 'src="${homeURL.href}qr-')
 .replace('if(a.hash===foodLocation.hash)','if(hashOf(a)===foodLocation.hash)');
// In eigener Oberfläche bleiben alte Rechner, Linkziele und Benutzereingaben verfügbar.
const guideStyle=read('src/app/app.css')+read('orientierung/ansicht.css')+read('orientierung/verzeichnis.css')+read('orientierung/karte.css')+read('orientierung/planung.css')+read('orientierung/fuss.css')+read('orientierung/navigation.css')+read('orientierung/startseite.css');
// Auch die Quellenbeispiele werden aus dem geprüften Materia-Auszug berechnet.
const models=materia.france();
const frenchExamples=text=>text.replace(/@@FR_(38277|43318)_(c|water|portion|carbon)/g,(_,id,k)=>{
 if(k==='carbon')return Math.round(models.model.portion(+id,30,'carbon').total).toLocaleString('de-DE');
 const v=k==='portion'?models.model.portion(+id,30,'water').total:models.overview[id][k];
 return v.toLocaleString('de-DE',{maximumFractionDigits:k==='portion'?1:k==='water'?3:2});
});
const guideTemplate='<style>'+guideStyle+read('orientierung/kapitel.css')+read('orientierung/wege.css')+'</style>'+withBooks(frenchExamples(read('orientierung/inhalt.in'))).replace('@@APP',()=>read('src/app/app.in'));
const guide=read('orientierung/wegweiser.js')
 .replace('/* Vorlage */',()=>JSON.stringify(guideTemplate))
 .replace('/* Verzeichnis */',()=>read('orientierung/verzeichnis.js'))
 .replace('/* Karte */',()=>read('orientierung/karte.js'))
 .replace('/* Plattform */',()=>read('orientierung/vergleich.js').replace('/* Vergleichsstil */',()=>JSON.stringify(read('orientierung/vergleich.css'))))
 .replace('/* Direktzugriff */',()=>read('orientierung/direktzugriff.js')+'\n;'+read('src/app/app.js'))
 .replace('/* Planung */',()=>read('orientierung/planung.js').replace('/* Eigene Mahlzeiten */',()=>read('orientierung/mahlzeiten.js')))
 .replace('/* Kapitel */',()=>read('orientierung/kapitel.js'));
script=script.replace('/* Alltagswerkzeuge */',()=>'startupPhase=5;\n'+kitchen.js+'\n;'+labelTool.js+'\n;'+read('src/vertiefung.js')+'\n;').replace('/* Orientierung */',()=>'startupPhase=6;\n'+guide+'\nstartupPhase=7;\n'+answerFiles('js')+'\n;'+read('src/antwort/bezugsmenge.js'));
// Die Startseite und die einzelnen Fachseiten verwenden exakt dieselbe Anwendung.
// Bei einem abgebrochenen Start bleiben die ursprünglichen Links benutzbar.
const bundle=`(()=>{
${read('src/app/start.js')}
const fallback=document.getElementById('foodieReading');
const initialStyle=document.getElementById('staticStart');
try{
 const paths=${JSON.stringify(paths)},publicURL=${JSON.stringify(publicURL)};
 ${read('router.js').replace('/* Rezeptadressen */',()=>JSON.stringify(recipePaths))}
${read('src/antwort/titel.js')}
 startupPhase=2;
 const frameTemplate=document.createElement('template');
 frameTemplate.innerHTML=${JSON.stringify(shell)};
 if(fallback)fallback.replaceWith(frameTemplate.content);
 else document.body.replaceChildren(frameTemplate.content);
 startupPhase=3;
${materia.quelle().rechner}
${read('src/tageswerte.js')}
${script}
${read('src/auswahl.js')}
 startupPhase=8;
 upgradeLinks(document.body);
 navigationReady=true;
}catch(error){
 if(fallback){
  document.body.classList.remove('hasGuide','onGuide','drinkExample');
  document.body.replaceChildren(fallback);
  if(initialStyle&&!initialStyle.isConnected)document.head.append(initialStyle);
  fallback.querySelector('.readStatus span').textContent='Der interaktive Teil konnte nicht starten.';
  reportStartError(fallback,error);
 }
 throw error;
}
})();`;
if(/<\/?script[\s/>]/i.test(bundle))throw Error('Unerwartetes Skript-Tag im Foodie-Programm');
new Function(bundle);
put('foodie.js',bundle);put('foodie.css',css);put('.nojekyll','Foodie\n');
const rev=crypto.createHash('sha256').update(bundle+css).digest('hex').slice(0,10);
const site='http://localhost:7123'+base.pathname;
const attr=value=>value.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const integrity='sha384-'+crypto.createHash('sha384').update(bundle).digest('base64');
function sharePreview(title,desc,canonical,recipe){
 const caption=canonical===publicURL?'Wie kann ich mich gesund ernähren und die Umwelt schonen?':title.replace(/^Foodie · | · Foodie$/g,'');
 const metadata={
  type:'website',locale:'de_DE',site_name:'Foodie',url:canonical,title:caption,description:desc,
  image:publicURL+'bilder/foodie-vorschau.jpg','image:type':'image/jpeg',
  'image:width':'1200','image:height':'630','image:alt':'Foodie – Wie kann ich mich gesund ernähren und die Umwelt schonen? Eine Person bereitet Gemüse zu.'
 };
 if(canonical===publicURL+familyPath)Object.assign(metadata,{
  image:publicURL+'bilder/entdecken-pause.webp','image:type':'image/webp',
  'image:width':'1774','image:height':'887','image:alt':'Zwei Freunde genießen zusammen ihre Schulpause.'
 });
 if(recipe)Object.assign(metadata,{
  image:canonical+'gericht.svg','image:type':'image/svg+xml','image:width':'1200','image:height':'900',
  'image:alt':'Illustration · '+recipe.name
 });
 if(recipe?.photo)Object.assign(metadata,{
  image:canonical+recipe.photo.file,'image:type':'image/webp','image:width':recipe.photo.width+'','image:height':recipe.photo.height+'',
  'image:alt':recipe.photo.alt
 });
 return Object.entries(metadata).map(([name,value])=>'<meta property="og:'+name+'" content="'+attr(value)+'">').join('')+
  '<meta name="twitter:card" content="summary_large_image">';
}
const commonHead=(lead,title,desc,canonical,recipe=null,schema='')=>'<!doctype html>\n<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+attr(title)+'</title><meta name="description" content="'+attr(desc)+'"><link rel="canonical" href="'+attr(canonical)+'">'+sharePreview(title,desc,canonical,recipe)+schema+'<link rel="manifest" href="'+lead+'manifest.webmanifest"><meta name="theme-color" content="#205d4b"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Foodie"><link rel="apple-touch-icon" sizes="180x180" href="'+lead+'icons/foodie-apple.png?v=buch"><link rel="icon" type="image/png" sizes="32x32" href="'+lead+'icons/foodie-32.png"><link rel="icon" type="image/png" sizes="192x192" href="'+lead+'icons/foodie-192.png?v=buch">';
const head=(lead,title,desc,canonical,recipe,schema)=>commonHead(lead,title,desc,canonical,recipe,schema)+'<link rel="stylesheet" href="'+lead+'foodie.css?v='+rev+'">'+('<script defer '+(recipe?'integrity="'+integrity+'" ':'')+'src="'+lead+'foodie.js?v='+rev+'"></script>')+'</head><body>';
const familyPath='entdecken.html';
function buildFamily(){
 const family=require('./src/entdecken/build.cjs')({read,env:materia.umwelt(),withBooks,recipes:kitchen.recipes,recipePaths});
 const opening=commonHead('','Gesunde Ernährung für Kinder und Jugendliche · Foodie',
  'Entdecke, was dein Körper braucht und wie Essen und Klima zusammenhängen. Spiel mit Freunden, finde Ideen bei Hunger und pack deine eigene Pausenbox.',publicURL+familyPath);
 const cssRev=crypto.createHash('sha256').update(family.css).digest('hex').slice(0,10);
 put('entdecken.css',family.css);
 const dataRev=crypto.createHash('sha256').update(family.extra).digest('hex').slice(0,10);
 put('entdecken-ideen.js',family.extra);
 put(familyPath,opening+'<link rel="stylesheet" href="entdecken.css?v='+cssRev+'"></head><body>\n'+family.body+'<script src="entdecken-ideen.js?v='+dataRev+'"></script><script>'+family.code+'</script></body></html>\n');
}
// Die Leseansicht bleibt bei einem blockierten oder fehlgeschlagenen Abruf
// erreichbar. Erneut laden nur auf Wunsch, an derselben Stelle inkl. Parametern.
const readingLinks=`<script>
document.addEventListener('DOMContentLoaded',()=>{
 const root=document.getElementById('foodieReading');
 if(!root)return;
 const retry=root.querySelector('[data-retry]');
 retry.hidden=false;
 retry.onclick=()=>location.reload();
 for(const link of root.querySelectorAll('a[data-open]')){
  const target=new URL(root.dataset.home||'./',location.href);
  target.hash=link.dataset.open;
  link.href=target.href;
 }
});
</script>`;
async function run(){
 // Die Leseansichten von Tagesplan und Kochbuch starten wie ein neuer Tab,
 // bevor ein Besuch im Tauschrechner eine persönliche Vorschau vorbereitet.
 const first=['einstieg','kochbuch','tagesplanung'];
 const pages=[...Object.entries(paths),...kitchen.recipes.map(r=>['kochbuch',recipePaths[r.id],r])];

 const dom=new JSDOM(head(site,'Foodie','Foodie',publicURL)+'</body></html>',{runScripts:'outside-only',url:site,pretendToBeVisual:true});
 const {window}=dom,{document,history}=window;
 try{
 const errors=[];
 window.addEventListener('error',e=>{errors.push(e.error);console.error(e.error?.stack)});
 window.HTMLElement.prototype.scrollIntoView=()=>{};
 window.scrollTo=()=>{};
 window.matchMedia=()=>({matches:true,addEventListener(){}});
 window.eval(bundle);
 // Die gedruckten QR-Codes verwenden dieselben Ziele wie die Links auf den Karten.
 const picker=document.getElementById('fxTalk');
 for(const option of picker.options){
  picker.value=option.value;
  picker.dispatchEvent(new window.Event('input',{bubbles:true}));
  await Promise.resolve(); // Die Linkumstellung im MutationObserver abwarten.
  const target=new URL(document.querySelector('#fxHandout a').href);
  if(!target.href.startsWith(site)||target.pathname===base.pathname)throw Error('Ungültiges Druckziel '+target.href);
  put('qr-'+option.value+'.svg',await qr.toString(publicURL+target.href.slice(site.length),{type:'svg',margin:4}));
 }
 picker.selectedIndex=0;
 picker.dispatchEvent(new window.Event('input',{bubbles:true}));
 const page={evaluate:async(fn,props)=>{await Promise.resolve();return fn(props)}};
 const renderOrder=[...first.map(id=>[id,paths[id]]),...pages.filter(([id,,recipe])=>recipe||!first.includes(id))];
 for(const [id,p,recipe] of renderOrder){
 if(errors.length)throw Error('Fehler beim Start');
 if(p)await page.evaluate(p=>{history.pushState(null,'',p);window.dispatchEvent(new window.PopStateEvent('popstate'))},site+p);
 const lead=recipe?'../../':'';
 const {body,title,desc,schema}=await page.evaluate(({id,site,lead})=>{
 const el=document.querySelector('main>section:not([hidden])');
 if(el?.id!==id||!el.querySelector('h1'))throw Error('Abschnitt fehlt: '+id+' / '+el?.id);
 const copy=el.cloneNode(true);
 const view=document.getElementById('orientation').shadowRoot;
 const footer=view.querySelector('footer').cloneNode(true);
 footer.querySelector('button')?.remove();
 const nav=view.querySelector('header').cloneNode(true);
 nav.querySelector('#fold').remove();
 nav.querySelector('#back').remove();
 nav.querySelector('.subnav').remove();
 const root=document.createElement('div');
 root.id='foodieReading';
 if(id==='einstieg'){
  const start=view.querySelector('[data-view="start"]').outerHTML;
  root.innerHTML=nav.outerHTML+'<main id="main">'+start+'</main>'+footer.outerHTML;
 }else{
  const controls=el.querySelectorAll('select');
  copy.querySelectorAll('select').forEach((e,i)=>e.selectedIndex=controls[i].selectedIndex);
  if(recipe)require('./src/kueche/leseansicht.cjs')(copy,paths);
  // Der Tausch einzelner Zutaten benötigt die App. Eigene Rezeptseiten bleiben verlinkt.
  copy.querySelectorAll('.kbOther[data-swap]').forEach(n=>n.remove());
  if(id==='tagesplanung'){
   // Die Leseansicht erklärt den Weg auch ohne laufenden Rechner.
   const grid=copy.querySelector('.planGrid');
   grid.replaceWith(grid.querySelector('.planBasis'),grid.querySelector('.planTips'));
  }
  copy.querySelectorAll('[hidden],.rememberBox,.prStorage,dialog,script,.foodChoices,.qaSheet,#etTableHint,#kb-skip,#kb-listDay').forEach(n=>n.remove());
  for(const e of copy.querySelectorAll('select'))e.replaceWith(' '+(e.options[e.selectedIndex]?.textContent||'')+' ');
  // Die Tageswerte samt Balken sind auch ohne die Auswahlfunktion lesbar.
  const proteinTitle=copy.querySelector('#prChoiceTitle');
  if(proteinTitle)proteinTitle.textContent='Eiweiß pro Tag im Vergleich';
  for(const button of copy.querySelectorAll('[data-protein-basis]')){
   const row=document.createElement('div');
   row.className=button.className;
   row.append(...button.childNodes);
   button.replaceWith(row);
  }
  for(const button of copy.querySelectorAll('#profiles button')){
   const tag=document.createElement('span');
   tag.textContent=button.textContent;
   button.replaceWith(tag);
  }
  copy.querySelectorAll('input,button').forEach(n=>n.replaceWith(' '+(n.tagName==='BUTTON'?n.textContent:n.value==='on'?'':n.value)+' '));
  root.innerHTML='<div class="staticNav">'+nav.querySelector('nav').outerHTML+'</div><main id="contentStart">'+copy.outerHTML+'</main><div class="staticFooter">'+footer.outerHTML+'</div>';
 }
 require('./src/app/reading.cjs')({root,view,site,paths,id});
 if(recipe){
  root.dataset.home=lead;
  // Auf tieferen Pfaden Links ausdrücklich auf das Projektverzeichnis beziehen.
  // Ein globales <base> würde lokale SVG- und Sprungziele verändern.
  for(const a of root.querySelectorAll('a[href]')){
   const href=a.getAttribute('href');
   if(!href.startsWith('#'))a.href=new URL(href,site);
  }
 }
 root.querySelector('main').insertAdjacentHTML('afterbegin','<aside class="readStatus"><strong>Leseansicht</strong> · <span>Rechner und Kochmodus sind noch nicht aktiv.</span> <button class="link" hidden type="button" data-retry>Erneut laden</button><noscript> JavaScript ist deaktiviert.</noscript></aside>');
 const body=root.outerHTML.replaceAll(site,lead||'./').replace(/[ \t]+\n/g,"\n");
 const tag=document.getElementById('foodieSchema');
 const schema=tag?.outerHTML||'';
 if((id==='kochbuch')!==!!tag)throw Error('Strukturierte Daten fehlen oder sind falsch zugeordnet: '+p);
 if(recipe&&JSON.parse(tag.textContent).url!==publicURL+p)throw Error('Rezeptadresse stimmt nicht: '+p);
 return {body,schema,title:document.title,desc:document.querySelector('meta[name=description]').content};
 },{id,site,lead});
 if(/NaN|\[object Object\]|undefined|localhost:7123/.test(body))throw Error('Ungültiger Inhalt '+id+': '+body.match(/.{0,50}(NaN|\[object Object\]|undefined|localhost:7123).{0,55}/)?.[0]);

 const opening=head(lead,title,desc,publicURL+p,recipe,schema);
 if(recipe){
  fs.mkdirSync(p,{recursive:true});
  if(!recipe.photo)put(p+'gericht.svg',require('./src/kueche/rezeptbild.cjs')(recipe));
 }
 // Die Leseansicht braucht keine Stile der interaktiven Verzeichnisse und Planer.
 const startCSS=['ansicht','fuss','navigation','startseite','wege'].map(n=>read('orientierung/'+n+'.css')).join('\n').replaceAll(':host','body');
 const pageHead=p?opening:opening.replace('</head>','<style id="staticStart">'+startCSS+'body{display:block}</style></head>');
 put(recipe?p+'index.html':p||'index.html',pageHead+'<div data-foodie-shell><template shadowrootmode="open"></template></div>'+body+readingLinks+'</body></html>\n');
 }
 if(errors.length)throw errors[0];
 }finally{window.close()}
 buildFamily();
 const indexPaths=[...pages.map(([,p])=>p),familyPath];
 put('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+indexPaths.map(p=>'<url><loc>'+publicURL+p+'</loc></url>').join('\n')+'\n</urlset>\n');
 put('robots.txt','User-agent: *\nAllow: /\n\nSitemap: '+publicURL+'sitemap.xml\n');
 // GitHub Pages bedient /pfad als /pfad/. Sofortige Weiterleitung funktioniert
 // auch bei gesperrtem JavaScript. Der Seitenkanon bleibt ohne Ansichtszustand.
 for(const [alias,[id,part,label]] of Object.entries(require('./src/app/kurzwege.cjs'))){
  if(!/^[a-z-]+(?:\/[a-z-]+)*$/.test(alias)||!Object.hasOwn(paths,id)||
     !/^[a-z0-9/-]*$/.test(part)||pages.some(([,p])=>p===alias+'/'))
    throw Error('Ungültiger Kurzweg '+alias);
  const canonical=publicURL+paths[id];
  const target=canonical+(part?'#'+part:'');
  fs.mkdirSync(alias,{recursive:true});
  put(alias+'/index.html',`<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${label} · Foodie</title>
<link rel="canonical" href="${canonical}">
<meta http-equiv="refresh" content="0;url=${target}">
</head><body><main><a href="${target}">${label} bei Foodie öffnen</a></main></body></html>\n`);
 }
 // GitHub leitet alte Links bereits um. Auch versehentlich übernommene
 // Projektpfade auf der neuen Domain erreichen nur bekannte lokale Ziele.
 put('404.html',`<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><title>Seite nicht gefunden · Foodie</title>
<link rel="stylesheet" href="${publicURL}foodie.css">
<link rel="icon" type="image/png" sizes="32x32" href="${publicURL}icons/foodie-32.png">
<meta name="theme-color" content="#205d4b">
<script>
const oldPath=location.pathname.match(/^\\/foodie(?:\\/([^/]*))?$/i);
if(oldPath){
 const file=oldPath[1]||'';
 if(${JSON.stringify([...Object.values(paths),'index.html'])}.includes(file)){
  const target=new URL(file==='index.html'?'':file,${JSON.stringify(publicURL)});
  target.search=location.search;
  target.hash=location.hash;
  location.replace(target.href);
 }
}
</script></head><body><main class="missingPage">
<a href="${publicURL}">${withBooks('@@BOOK_foodie')} Foodie</a>
<h1>Seite nicht gefunden</h1>
<p>Vielleicht hat sich die Adresse geändert. Über die Sitemap findest du alle Themen, Rechner und Rezepte.</p>
<nav><a href="${publicURL}#kapitel/sitemap">Sitemap öffnen</a>
<a href="${publicURL}">Zur Startseite</a></nav></main></body></html>\n`);
 require('./src/app/build.cjs')(paths,rev,recipePaths,[...recipeAssets,familyPath,'entdecken.css','entdecken-ideen.js']);
 console.log(indexPaths.length+' Seiten generiert, davon '+kitchen.recipes.length+' Rezepte.');
}
run().catch(e=>{console.error(e);process.exitCode=1});
